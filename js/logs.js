// Registro técnico do site: erros, travamentos e uso. Serve para o Claude achar e corrigir problemas.
// NÃO envia dados pessoais nem o conteúdo dos registros: só metadados técnicos (mensagem de erro,
// arquivo/linha, tipo de aparelho, tempos e contagens de cliques em botões).
// Vai para a coleção "logs" do Firestore (só escrita para o site; leitura só pela conta de leitura do Claude).
// Script clássico (não módulo), carregado antes do app para pegar até erros de carregamento.
(() => {
  'use strict';
  const VERSAO = '2026-12-21.1';
  const PROJETO = 'minhas-horas-pa0y';
  const CHAVE = 'AIzaSyDADfiBhnIH44M_01OnYL6Oz6cch_a6NDQ';
  const DESTINO = `https://firestore.googleapis.com/v1/projects/${PROJETO}/databases/(default)/documents/logs?key=${CHAVE}`;
  const MAX_EVENTOS = 60;        // por visita (aba aberta)
  const MAX_ENVIOS = 12;         // documentos por visita
  const TRAVA_MS = 400;          // quadro mais lento que isso conta como travamento
  const TRAVA_RELOGIO_MS = 2500; // relógio parado (aba visível) por mais que isso = travamento

  const noopUso = () => {};
  window.mhUso = noopUso; window.mhLog = noopUso;
  if (!/^https?:$/.test(location.protocol)) return;
  let desligado = false;
  try { desligado = localStorage.getItem('mh:logs') === 'off'; } catch { /* sem armazenamento */ }
  const local = /^(localhost|127\.|0\.0\.0\.0|\[::1\])/.test(location.hostname);
  let teste = false;
  try { teste = localStorage.getItem('mh:logs') === 'teste'; } catch { /* ok */ }
  if (desligado || (local && !teste) || navigator.webdriver && !teste) return;

  const sid = Math.random().toString(36).slice(2, 12);
  const inicio = Date.now();
  const fila = [];
  const vistos = new Map();
  const contadores = {};
  const trava = { n: 0, max: 0, total: 0 };
  let eventos = 0, envios = 0, timer = 0, resumoEnviado = 0;

  // Tira tudo o que poderia identificar alguém ou conter texto digitado.
  function limpar(s, max = 300) {
    s = String(s ?? '');
    s = s.split(location.origin).join('');
    s = s.replace(/[\w.+-]+@[\w-]+\.[\w.]+/g, '[email]')
      .replace(/\b\d{5,}\b/g, '[n]')
      .replace(/"[^"]{25,}"/g, '"[texto]"').replace(/'[^']{25,}'/g, "'[texto]'")
      .replace(/https?:\/\/\S+/g, (u) => u.split('?')[0].split('#')[0]);
    return s.length > max ? s.slice(0, max) + '…' : s;
  }
  function pilha(err) {
    const st = err && typeof err.stack === 'string' ? err.stack : '';
    return limpar(st.split('\n').slice(0, 8).join('\n'), 900);
  }

  function aparelho() {
    const ua = navigator.userAgent;
    const so = /Android/.test(ua) ? 'Android' : /iPhone|iPad|iPod/.test(ua) || (/Mac/.test(ua) && navigator.maxTouchPoints > 1) ? 'iOS'
      : /Windows/.test(ua) ? 'Windows' : /Mac/.test(ua) ? 'macOS' : /Linux|CrOS/.test(ua) ? 'Linux' : 'outro';
    const m = ua.match(/(Edg|OPR|SamsungBrowser|Firefox|FxiOS|CriOS|Chrome|Version)\/(\d+)/);
    let nav = m ? m[1] : 'outro';
    nav = { Edg: 'Edge', OPR: 'Opera', SamsungBrowser: 'Samsung', FxiOS: 'Firefox', CriOS: 'Chrome', Version: 'Safari' }[nav] || nav;
    const pwa = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
    const tela = `${screen.width}x${screen.height}@${Math.round((devicePixelRatio || 1) * 10) / 10}`;
    const toque = matchMedia('(pointer: coarse)').matches ? 'toque' : 'mouse';
    return limpar(`${so} | ${nav} ${m ? m[2] : ''} | ${toque} | ${tela} | ${pwa ? 'instalado' : 'navegador'} | ${navigator.language || ''}`, 200);
  }

  function registrar(tipo, dados = {}) {
    const chave = `${tipo}|${dados.msg || ''}|${dados.onde || ''}`;
    const ja = vistos.get(chave);
    if (ja && !ja.enviado) { ja.n++; return; }          // repetição ainda na fila: só conta
    if (eventos >= MAX_EVENTOS) return;
    eventos++;
    const ev = { tipo, s: Math.round((Date.now() - inicio) / 1000), n: 1, ...dados };
    if (ja) ev.repete = true;
    vistos.set(chave, ev); fila.push(ev);
    agendar(tipo === 'inicio' ? 15000 : 4000);
  }
  function agendar(ms) { if (!timer) timer = setTimeout(enviar, ms); }

  function enviar(saindo) {
    clearTimeout(timer); timer = 0;
    if (!fila.length || envios >= MAX_ENVIOS) return;
    const lote = fila.splice(0, 25);
    lote.forEach((e) => { e.enviado = true; });
    const ev = JSON.stringify(lote, (k, v) => (k === 'enviado' ? undefined : v));
    envios++;
    const corpo = JSON.stringify({ fields: {
      v: { stringValue: VERSAO },
      sid: { stringValue: sid },
      ts: { timestampValue: new Date().toISOString() },
      disp: { stringValue: aparelho() },
      ev: { stringValue: ev.slice(0, 19000) },
      n: { integerValue: String(lote.length) },
    } });
    try {
      fetch(DESTINO, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: corpo, keepalive: !!saindo, credentials: 'omit' })
        .catch(() => { /* sem internet: perde este lote */ });
    } catch { /* ok */ }
    if (fila.length) agendar(4000);
  }

  // Resumo de uso da visita: tempo aberto, cliques por função, travamentos leves somados.
  function resumo() {
    const dur = Math.round((Date.now() - inicio) / 1000);
    if (dur < 3 || Date.now() - resumoEnviado < 30000) return;
    resumoEnviado = Date.now();
    const c = { ...contadores };
    for (const k in contadores) delete contadores[k];
    const t = { ...trava }; trava.n = 0; trava.max = 0; trava.total = 0;
    if (!Object.keys(c).length && !t.n && eventos > 1) return;
    fila.push({ tipo: 'resumo', s: dur, n: 1, uso: c, travas: t });
  }

  /* ---------- Erros ---------- */
  addEventListener('error', (e) => {
    const alvo = e.target;
    if (alvo && alvo !== window && alvo.tagName) {
      registrar('recurso', { msg: `falhou ao carregar <${alvo.tagName.toLowerCase()}>`, onde: limpar(alvo.src || alvo.href || '', 200) });
      return;
    }
    registrar('erro', { msg: limpar(e.message), onde: limpar(`${e.filename || ''}:${e.lineno || 0}:${e.colno || 0}`, 200), pilha: pilha(e.error) });
  }, true);
  addEventListener('unhandledrejection', (e) => {
    const r = e.reason;
    registrar('promessa', { msg: limpar(r && (r.code ? `${r.code}: ${r.message}` : r.message) || String(r)), pilha: pilha(r) });
  });
  // O app usa console.error para erros que ele mesmo trata (sync, login etc.).
  const erroOriginal = console.error;
  console.error = function (...a) {
    try {
      const e = a.find((x) => x instanceof Error) || a[0];
      registrar('console', { msg: limpar(e && (e.code ? `${e.code}: ${e.message}` : e.message) || a.map(String).join(' ')), pilha: pilha(e) });
    } catch { /* ok */ }
    return erroOriginal.apply(this, a);
  };

  /* ---------- Travamentos ---------- */
  // Chrome/Edge: quadros longos com o script responsável.
  const tipos = (window.PerformanceObserver && PerformanceObserver.supportedEntryTypes) || [];
  const tipoTrava = tipos.includes('long-animation-frame') ? 'long-animation-frame' : tipos.includes('longtask') ? 'longtask' : '';
  if (tipoTrava) {
    try {
      new PerformanceObserver((lista) => {
        for (const q of lista.getEntries()) {
          const ms = Math.round(q.duration);
          if (ms < TRAVA_MS) continue;
          trava.n++; trava.total += ms; trava.max = Math.max(trava.max, ms);
          if (ms >= 1000) {
            const sc = (q.scripts || []).slice().sort((a, b) => b.duration - a.duration)[0];
            const onde = sc ? limpar(`${sc.sourceURL || ''} ${sc.sourceFunctionName || ''} (${sc.invoker || ''})`, 200) : '';
            registrar('travamento', { msg: `quadro de ${Math.round(ms / 100) / 10}s`, onde, ms, aba: document.querySelector('[aria-selected="true"][data-tab]')?.dataset.tab || '' });
          }
        }
      }).observe({ type: tipoTrava, buffered: true });
    } catch { /* navegador sem suporte */ }
  }
  // Todos os navegadores: relógio que deveria bater a cada 1 s e atrasou com a aba aberta.
  let ultimo = performance.now();
  setInterval(() => {
    const agora = performance.now(), atraso = agora - ultimo - 1000;
    ultimo = agora;
    if (document.visibilityState !== 'visible' || !document.hasFocus()) return;
    if (atraso > TRAVA_RELOGIO_MS && atraso < 60000) { // mais de 1 min = provável suspensão do aparelho
      registrar('travamento', { msg: 'página parada', ms: Math.round(atraso), aba: document.querySelector('[aria-selected="true"][data-tab]')?.dataset.tab || '' });
    }
  }, 1000);
  document.addEventListener('visibilitychange', () => { ultimo = performance.now(); });

  /* ---------- Uso ---------- */
  window.mhUso = (k) => { k = String(k).slice(0, 40); contadores[k] = (contadores[k] || 0) + 1; };
  window.mhLog = (tipo, dados = {}) => {
    const d = {};
    for (const [k, v] of Object.entries(dados)) d[k] = typeof v === 'number' || typeof v === 'boolean' ? v : limpar(v, 300);
    registrar(String(tipo).slice(0, 20), d);
  };
  // Conta cliques por botão (id ou nome do atributo data-*), nunca o texto da tela.
  document.addEventListener('click', (e) => {
    const el = e.target && e.target.closest && e.target.closest('button, a, [role="tab"], summary, input[type="checkbox"], input[type="radio"]');
    if (!el) return;
    let k = el.id ? '#' + el.id : '';
    if (!k) {
      const d = Object.keys(el.dataset || {})[0];
      if (d) { const v = el.dataset[d]; k = `${d}${/^[a-z-]{1,14}$/i.test(v) ? '=' + v : ''}`; } else k = el.tagName.toLowerCase();
    }
    const dlg = el.closest('dialog');
    window.mhUso((dlg && dlg.id ? dlg.id + ' ' : '') + k);
  }, true);
  addEventListener('load', () => {
    setTimeout(() => {
      const nav = performance.getEntriesByType?.('navigation')?.[0];
      registrar('inicio', {
        carga: nav ? Math.round(nav.loadEventEnd || nav.domContentLoadedEventEnd) : 0,
        online: navigator.onLine, sw: !!navigator.serviceWorker?.controller,
      });
    }, 0);
  });
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') { resumo(); enviar(true); } });
  addEventListener('pagehide', () => { resumo(); enviar(true); });
})();
