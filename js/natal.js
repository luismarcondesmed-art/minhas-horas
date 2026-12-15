// Clima de Natal: neve, enfeites, gorrinho nos bichinhos, efeitos sonoros e "Jingle Bells" com os bichinhos cantando.
// Tudo aqui é só enfeite: não lê nem grava registros. A preferência fica no próprio aparelho (prefs.natal).
// "Jingle Bells" (James Lord Pierpont, 1857) é de domínio público; a melodia é tocada por síntese (Web Audio), sem arquivos.
import { petAudio, petCantar } from './pet.js';

// Ligado sozinho de 1º de dezembro a 6 de janeiro (Dia de Reis), a menos que a pessoa escolha ligar ou desligar.
export function natalEpoca(d = new Date()) { const m = d.getMonth(); return m === 11 || (m === 0 && d.getDate() <= 6); }
export const NATAL_PADRAO = { ligado: null, neve: true, sons: true };

// ---------- Música ----------
const N_FREQ = (n) => { // 'G4', 'F#4', 'C5'
  const m = /^([A-G])(#?)(\d)$/.exec(n); const semi = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }[m[1]] + (m[2] ? 1 : 0);
  return 440 * 2 ** ((semi + (+m[3] - 4) * 12 - 9) / 12);
};
// [nota, tempos]. Estrofe (16 compassos) e refrão (16 compassos), em sol maior.
const ESTROFE = [
  ['D4', 1], ['B4', 1], ['A4', 1], ['G4', 1], ['D4', 3], ['D4', 0.5], ['D4', 0.5], ['D4', 1], ['B4', 1], ['A4', 1], ['G4', 1], ['E4', 4],
  ['E4', 1], ['C5', 1], ['B4', 1], ['A4', 1], ['F#4', 4], ['D5', 1], ['D5', 1], ['C5', 1], ['A4', 1], ['B4', 4],
  ['D4', 1], ['B4', 1], ['A4', 1], ['G4', 1], ['D4', 4], ['D4', 1], ['B4', 1], ['A4', 1], ['G4', 1], ['E4', 3], ['E4', 1],
  ['E4', 1], ['C5', 1], ['B4', 1], ['A4', 1], ['D5', 1], ['D5', 1], ['D5', 1], ['D5', 1], ['E5', 1], ['D5', 1], ['C5', 1], ['A4', 1], ['G4', 2], ['D5', 2],
];
const REFRAO = [
  ['B4', 1], ['B4', 1], ['B4', 2], ['B4', 1], ['B4', 1], ['B4', 2], ['B4', 1], ['D5', 1], ['G4', 1.5], ['A4', 0.5], ['B4', 4],
  ['C5', 1], ['C5', 1], ['C5', 1.5], ['C5', 0.5], ['C5', 1], ['B4', 1], ['B4', 1], ['B4', 0.5], ['B4', 0.5], ['B4', 1], ['A4', 1], ['A4', 1], ['B4', 1], ['A4', 2], ['D5', 2],
  ['B4', 1], ['B4', 1], ['B4', 2], ['B4', 1], ['B4', 1], ['B4', 2], ['B4', 1], ['D5', 1], ['G4', 1.5], ['A4', 0.5], ['B4', 4],
  ['C5', 1], ['C5', 1], ['C5', 1.5], ['C5', 0.5], ['C5', 1], ['B4', 1], ['B4', 1], ['B4', 0.5], ['B4', 0.5], ['D5', 1], ['D5', 1], ['C5', 1], ['A4', 1], ['G4', 4],
];
// Acorde de cada compasso (baixo: fundamental no 1º tempo, quinta no 3º).
const ACORDES_E = 'G G G C C D D G G G G C C D D G'.split(' ');
const ACORDES_R = 'G G G G C G A D G G G G C G D G'.split(' ');
const BAIXO = { G: ['G2', 'D3'], C: ['C3', 'G2'], D: ['D3', 'A2'], A: ['A2', 'E3'] };
// Letra original (domínio público), um balão a cada dois compassos.
const LETRA_E = ['Dashing through the snow ❄️', 'in a one-horse open sleigh', "O'er the fields we go", 'laughing all the way 🎶', 'Bells on bobtail ring 🔔', 'making spirits bright ✨', 'What fun it is to ride and sing', 'a sleighing song tonight! 🎵'];
const LETRA_R = ['Jingle bells, 🔔', 'jingle bells,', 'jingle all the way! 🎶', '', 'Oh, what fun it is to ride', 'in a one-horse open sleigh, hey! 🛷', 'Jingle bells, jingle bells,', 'jingle all the way! 🎄'];

export function createNatal({ cfg, salvar, mundos, toast }) {
  const reduzir = matchMedia('(prefers-reduced-motion: reduce)');
  const ligado = () => { const c = cfg(); return c.ligado == null ? natalEpoca() : !!c.ligado; };
  let ativo = false, tocando = null, neve = null, obs = null, vigia = 0;

  // ----- som -----
  let ruido = null;
  function chiado(ctx) {
    if (ruido) return ruido;
    const b = ctx.createBuffer(1, ctx.sampleRate * 0.5, ctx.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    return (ruido = b);
  }
  // Guizo de trenó: ruído agudo bem curtinho + duas "plaquinhas" metálicas.
  function guizo(ctx, t, vol, dest) {
    const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    s.buffer = chiado(ctx); f.type = 'highpass'; f.frequency.value = 6500;
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.005); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.12);
    s.connect(f).connect(g).connect(dest); s.start(t, Math.random() * 0.3); s.stop(t + 0.15);
    for (const fr of [5200, 7300]) {
      const o = ctx.createOscillator(), og = ctx.createGain(); o.type = 'sine'; o.frequency.value = fr * (0.97 + Math.random() * 0.06);
      og.gain.setValueAtTime(0.0001, t); og.gain.exponentialRampToValueAtTime(vol * 0.25, t + 0.004); og.gain.exponentialRampToValueAtTime(0.0001, t + 0.09);
      o.connect(og).connect(dest); o.start(t); o.stop(t + 0.1);
    }
  }
  // Sininho / caixinha de música: senoide + harmônico, ataque rápido e queda longa.
  function sino(ctx, t, freq, dur, vol, dest) {
    for (const [mult, v, tp] of [[1, 1, 'sine'], [2, 0.35, 'sine'], [3.01, 0.12, 'sine'], [1, 0.25, 'triangle']]) {
      const o = ctx.createOscillator(), g = ctx.createGain(); o.type = tp; o.frequency.value = freq * mult;
      const fim = t + Math.max(0.35, dur * (mult === 1 ? 1.6 : 0.8));
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol * v, t + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, fim);
      o.connect(g).connect(dest); o.start(t); o.stop(fim + 0.02);
    }
  }
  function baixo(ctx, t, freq, dur, vol, dest) {
    const o = ctx.createOscillator(), g = ctx.createGain(), f = ctx.createBiquadFilter(); o.type = 'triangle'; o.frequency.value = freq; f.type = 'lowpass'; f.frequency.value = 600;
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(f).connect(g).connect(dest); o.start(t); o.stop(t + dur + 0.02);
  }
  const saida = (ctx, vol = 0.6) => { const g = ctx.createGain(); g.gain.value = vol; g.connect(ctx.destination); return g; };

  // Efeitos curtinhos.
  const EFEITOS = {
    guizos(ctx, t, d) { for (let i = 0; i < 6; i++) guizo(ctx, t + i * 0.07 + (i % 2) * 0.012, 0.16 - i * 0.015, d); },
    plim(ctx, t, d) { ['G5', 'B5', 'D6', 'G6'].forEach((n, i) => sino(ctx, t + i * 0.08, N_FREQ(n), 0.3, 0.09, d)); },
    ding(ctx, t, d) { sino(ctx, t, N_FREQ('E6'), 0.4, 0.1, d); sino(ctx, t + 0.12, N_FREQ('B5'), 0.6, 0.08, d); },
    salvo(ctx, t, d) { ['D5', 'G5', 'B5', 'D6'].forEach((n, i) => sino(ctx, t + i * 0.07, N_FREQ(n), 0.25, 0.08, d)); EFEITOS.guizos(ctx, t + 0.3, d); },
    hoho(ctx, t, d) { // "ho-ho-ho" grave de Papai Noel, sintetizado
      for (let i = 0; i < 3; i++) {
        const o = ctx.createOscillator(), g = ctx.createGain(), f = ctx.createBiquadFilter(); o.type = 'sawtooth';
        const t0 = t + i * 0.26; o.frequency.setValueAtTime(150, t0); o.frequency.linearRampToValueAtTime(118, t0 + 0.2);
        f.type = 'bandpass'; f.frequency.value = 520; f.Q.value = 3;
        g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(0.22, t0 + 0.03); g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.22);
        o.connect(f).connect(g).connect(d); o.start(t0); o.stop(t0 + 0.25);
      }
    },
  };
  function efeito(nome) {
    if (!ativo || !cfg().sons) return;
    const ctx = petAudio(); if (!ctx) return;
    const d = saida(ctx, 0.55); EFEITOS[nome]?.(ctx, ctx.currentTime + 0.02, d);
    setTimeout(() => d.disconnect(), 3000);
  }

  // ----- Jingle Bells -----
  const visiveis = () => mundos().filter((m) => m && m.ativo);
  function notinha(m, cor) {
    const r = m.el.getBoundingClientRect(); if (!r.width) return;
    const n = document.createElement('span'); n.className = 'natal-nota'; n.textContent = Math.random() < 0.5 ? '♪' : '♫';
    n.style.left = `${r.left + r.width * (0.3 + Math.random() * 0.4)}px`; n.style.top = `${r.top + r.height * 0.1}px`;
    n.style.setProperty('--dx', `${(Math.random() - 0.5) * 50}px`); n.style.color = cor;
    document.body.appendChild(n); setTimeout(() => n.remove(), 1800);
  }
  function tocar() {
    if (tocando) return parar();
    const ctx = petAudio(); if (!ctx) { toast?.('Este navegador não toca sons.'); return; }
    const mestre = saida(ctx, 0.6), q = 0.3, inicio = ctx.currentTime + 0.15, timers = [];
    const quando = (seg, fn) => timers.push(setTimeout(fn, Math.max(0, (inicio - ctx.currentTime + seg) * 1000)));
    let t = 0;
    // Introdução: dois compassos de guizos.
    for (let b = 0; b < 8; b++) guizo(ctx, inicio + b * q, b % 2 ? 0.07 : 0.11, mestre);
    t = 8 * q;
    const cores = ['#d8343f', '#2f8f5b', '#e0a526', '#3d7fd6'];
    const partes = [[ESTROFE, ACORDES_E, LETRA_E, 1], [REFRAO, ACORDES_R, LETRA_R, 2], [REFRAO, ACORDES_R, LETRA_R, 2]];
    const bichos = visiveis(), total = t + partes.reduce((s, [mel]) => s + mel.reduce((a, [, d]) => a + d, 0) * q, 0);
    bichos.forEach((m) => m.cantar(total * 1000 + 600));
    for (const [mel, acordes, letra, quantos] of partes) {
      const base = t;
      // acompanhamento: baixo e guizos em todos os tempos
      acordes.forEach((a, c) => {
        const [r, quinta] = BAIXO[a];
        baixo(ctx, inicio + base + c * 4 * q, N_FREQ(r), q * 1.8, 0.2, mestre);
        baixo(ctx, inicio + base + (c * 4 + 2) * q, N_FREQ(quinta), q * 1.8, 0.16, mestre);
        for (let k = 0; k < 4; k++) guizo(ctx, inicio + base + (c * 4 + k) * q, k % 2 ? 0.08 : 0.05, mestre);
      });
      letra.forEach((txt, i) => { if (txt) quando(base + i * 8 * q, () => { visiveis()[0]?.letra(txt, 8 * q * 1000 - 150); }); });
      let k = 0;
      for (const [nota, d] of mel) {
        const f = N_FREQ(nota), t0 = inicio + t, dur = d * q;
        sino(ctx, t0, f, dur, 0.1, mestre);
        bichos.forEach((m, j) => { if (j < quantos) petCantar(m.tipo, { t0: t0 + j * 0.012, freq: f, dur: dur * 0.92, vol: 0.075, dest: mestre }); });
        if (k++ % 2 === 0) { const kk = k; quando(t, () => visiveis().forEach((m, j) => { if (j < quantos) notinha(m, cores[(kk + j) % cores.length]); })); }
        t += dur;
      }
    }
    // final: "hey!" com guizos e um acorde de sinos
    ['G4', 'B4', 'D5', 'G5'].forEach((n) => sino(ctx, inicio + t, N_FREQ(n), 1.2, 0.07, mestre));
    for (let i = 0; i < 6; i++) guizo(ctx, inicio + t + i * 0.06, 0.12, mestre);
    quando(t + 0.2, () => visiveis().forEach((m, j) => { m.pararCanto(); m.reagir('comemora'); if (!j) m.letra('Feliz Natal! 🎄', 3200); }));
    quando(t + 2.2, () => parar(true));
    tocando = { mestre, timers, ctx };
    document.documentElement.classList.add('natal-tocando');
    atualizarBotao();
  }
  function parar(fim) {
    if (!tocando) return;
    const { mestre, timers, ctx } = tocando; tocando = null;
    timers.forEach(clearTimeout);
    if (!fim) { try { mestre.gain.setTargetAtTime(0, ctx.currentTime, 0.05); } catch { /* ok */ } mundos().forEach((m) => m?.pararCanto?.()); }
    setTimeout(() => mestre.disconnect(), 400);
    document.documentElement.classList.remove('natal-tocando');
    atualizarBotao();
  }
  function atualizarBotao() {
    const b = document.getElementById('btnNatal'); if (!b) return;
    b.hidden = !ativo; b.setAttribute('aria-pressed', String(!!tocando));
    b.title = tocando ? 'Parar a música' : 'Tocar Jingle Bells com os bichinhos';
    b.setAttribute('aria-label', b.title);
    document.dispatchEvent(new Event('natal:musica'));
  }

  // ----- neve -----
  function criarNeve() {
    const cv = document.createElement('canvas'); cv.className = 'natal-neve'; cv.setAttribute('aria-hidden', 'true');
    document.body.appendChild(cv);
    const c = cv.getContext('2d'); let W = 0, H = 0, dpr = 1, flocos = [], raf = 0, ult = 0;
    function medir() {
      dpr = Math.min(2, window.devicePixelRatio || 1); W = window.innerWidth; H = window.innerHeight;
      cv.width = W * dpr; cv.height = H * dpr; c.setTransform(dpr, 0, 0, dpr, 0, 0);
      const n = Math.round(Math.max(24, Math.min(90, (W * H) / 20000)));
      while (flocos.length < n) flocos.push(novo(true)); flocos.length = n;
    }
    function novo(qualquer) {
      const r = 1 + Math.random() ** 2 * 3.2;
      return { x: Math.random() * W, y: qualquer ? Math.random() * H : -8, r, vy: 18 + r * 11 + Math.random() * 10, f: Math.random() * 6.28, a: 0.45 + Math.random() * 0.5, oz: 0.6 + Math.random() * 1.4 };
    }
    function quadro(t) {
      raf = requestAnimationFrame(quadro);
      if (document.hidden) { ult = t; return; }
      const dt = Math.min(0.05, (t - (ult || t)) / 1000); ult = t;
      const escuro = document.documentElement.dataset.theme === 'dark';
      c.clearRect(0, 0, W, H);
      c.fillStyle = escuro ? '#ffffff' : '#9aa6d6';
      for (const s of flocos) {
        s.f += dt * s.oz; s.y += s.vy * dt; s.x += Math.sin(s.f) * 14 * dt + 6 * dt;
        if (s.y > H + 6 || s.x > W + 6) Object.assign(s, novo(false), { x: Math.random() * W });
        c.globalAlpha = s.a * (escuro ? 0.85 : 0.75);
        c.beginPath(); c.arc(s.x, s.y, s.r, 0, 6.283); c.fill();
      }
      c.globalAlpha = 1;
    }
    medir(); window.addEventListener('resize', medir);
    raf = requestAnimationFrame(quadro);
    return { remover() { cancelAnimationFrame(raf); window.removeEventListener('resize', medir); cv.remove(); } };
  }

  // ----- enfeites -----
  function luzes() {
    const top = document.querySelector('.top'); if (!top) return;
    let el = top.querySelector('.natal-luzes');
    if (!el) { el = document.createElement('div'); el.className = 'natal-luzes'; el.setAttribute('aria-hidden', 'true'); top.appendChild(el); }
    const W = Math.max(320, window.innerWidth), passo = W < 640 ? 44 : 56, n = Math.ceil(W / passo) + 1, cores = ['#e23b46', '#2fa36b', '#f2b630', '#4a8ff0', '#e86fb4'];
    let fio = 'M0 2', bol = '';
    for (let i = 0; i < n; i++) {
      const x0 = i * passo, xm = x0 + passo / 2, x1 = x0 + passo;
      fio += ` Q${xm} 14 ${x1} 2`;
      const by = 8 + 2;
      bol += `<g class="lz" style="--i:${i % 7};--c:${cores[i % cores.length]}"><rect x="${xm - 2.5}" y="${by - 2}" width="5" height="4" rx="1" fill="#6b5a4a"/><ellipse class="lp" cx="${xm}" cy="${by + 6}" rx="4.2" ry="6"/></g>`;
    }
    el.innerHTML = `<svg viewBox="0 0 ${W} 26" width="${W}" height="26" preserveAspectRatio="xMinYMin meet"><path d="${fio}" fill="none" stroke="#4d5a3f" stroke-width="1.6"/>${bol}</svg>`;
  }
  const GORRO_MARCA = '<svg viewBox="0 0 60 40" aria-hidden="true"><path d="M6 32 C10 14 24 4 38 6 C46 7 52 12 54 20 C48 15 42 16 38 19 C41 24 43 28 44 32 Z" fill="#d8343f" stroke="#7a1b25" stroke-width="1.6" stroke-linejoin="round"/><rect x="3" y="29" width="44" height="9" rx="4.5" fill="#fff" stroke="#c9c2d6" stroke-width="1.2"/><circle cx="55" cy="22" r="5" fill="#fff" stroke="#c9c2d6" stroke-width="1.2"/></svg>';
  const ARVORE = `<svg viewBox="0 0 100 120" aria-hidden="true">
    <ellipse cx="50" cy="114" rx="40" ry="5" fill="rgba(0,0,0,.12)"/>
    <rect x="44" y="96" width="12" height="16" rx="2" fill="#7a5233"/>
    <path d="M50 8 L80 50 H66 L88 78 H70 L94 102 H6 L30 78 H12 L34 50 H20 Z" fill="#2f8a57" stroke="#1d5e3a" stroke-width="2.4" stroke-linejoin="round"/>
    <path d="M30 50 Q50 60 70 48 M22 78 Q50 90 78 76" fill="none" stroke="#f2c94c" stroke-width="2.2" stroke-linecap="round" stroke-dasharray="1 6"/>
    <g class="bolas"><circle cx="40" cy="40" r="4" fill="#e23b46"/><circle cx="60" cy="58" r="4.2" fill="#4a8ff0"/><circle cx="36" cy="66" r="4.2" fill="#f2b630"/><circle cx="64" cy="86" r="4.6" fill="#e23b46"/><circle cx="30" cy="92" r="4.4" fill="#e86fb4"/><circle cx="52" cy="74" r="3.6" fill="#fff"/></g>
    <path class="estrela" d="M50 0 l4.2 8.6 9.4 1.4 -6.8 6.6 1.6 9.4 -8.4 -4.4 -8.4 4.4 1.6 -9.4 -6.8 -6.6 9.4 -1.4z" fill="#f6c53c" stroke="#c48a12" stroke-width="1.4" stroke-linejoin="round"/>
    <g transform="translate(72 92)"><rect width="22" height="20" rx="2" fill="#e23b46" stroke="#9c1f29" stroke-width="1.6"/><rect x="9" width="4" height="20" fill="#f6d36b"/><path d="M11 0 q-8 -8 -10 -2 q2 4 10 2 q8 -8 10 -2 q-2 4 -10 2" fill="none" stroke="#f6d36b" stroke-width="2.2"/></g>
    <g transform="translate(4 98)"><rect width="18" height="14" rx="2" fill="#4a8ff0" stroke="#24589f" stroke-width="1.6"/><rect x="7" width="4" height="14" fill="#fff"/></g>
  </svg>`;
  function enfeitar() {
    document.documentElement.classList.add('natal');
    luzes();
    const marca = document.querySelector('.brand');
    if (marca && !marca.querySelector('.natal-gorro-marca')) marca.insertAdjacentHTML('afterbegin', `<span class="natal-gorro-marca">${GORRO_MARCA}</span>`);
    if (!document.querySelector('.natal-monte')) document.body.insertAdjacentHTML('beforeend', '<div class="natal-monte" aria-hidden="true"></div>');
    if (!document.querySelector('.natal-arvore')) {
      document.body.insertAdjacentHTML('beforeend', `<button class="natal-arvore" type="button" aria-label="Árvore de Natal: toque para ouvir os sininhos" title="Feliz Natal!">${ARVORE}</button>`);
      document.querySelector('.natal-arvore').onclick = (e) => {
        const b = e.currentTarget; b.classList.remove('balanca'); void b.offsetWidth; b.classList.add('balanca');
        efeito(Math.random() < 0.25 ? 'hoho' : 'guizos'); setTimeout(() => efeito('plim'), 260);
        visiveis().forEach((m, i) => setTimeout(() => m.falar?.(['Feliz Natal! 🎄', 'Ho ho ho! 🎅', 'Cadê meu presente? 🎁', 'Que árvore linda! ✨'][Math.floor(Math.random() * 4)]), 300 + i * 500));
      };
    }
    gorros();
    obs = obs || new MutationObserver(() => { cancelAnimationFrame(vigia); vigia = requestAnimationFrame(gorros); });
    for (const id of ['pet', 'pet2']) { const p = document.getElementById(id); if (p) obs.observe(p, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] }); }
  }
  function desenfeitar() {
    document.documentElement.classList.remove('natal');
    document.querySelectorAll('.natal-luzes, .natal-gorro-marca, .natal-monte, .natal-arvore, .natal-gorro, .natal-nota').forEach((e) => e.remove());
    obs?.disconnect();
  }

  // Gorro de Papai Noel na cabeça de cada bichinho, de frente e de perfil. Ele entra dentro do grupo da cabeça,
  // então acompanha todos os movimentos. A posição sai do maior círculo/elipse da cabeça (a cabeça em si).
  function gorros() {
    if (!ativo) return;
    for (const id of ['pet', 'pet2']) {
      const p = document.getElementById(id); if (!p) continue;
      for (const svg of p.querySelectorAll('.pet-frente svg, .pet-lado svg')) {
        const cab = svg.querySelector('.pet-cabeca, .pl-cabeca'); if (!cab || cab.querySelector('.natal-gorro')) continue;
        // A cabeça é a maior forma preenchida do grupo (sem orelhas, olhos, boca e brilhos).
        // (O passarinho de frente é uma bolinha só: a "cabeça" é o próprio corpo.)
        const onde = svg.dataset.tipo === 'passaro' && !svg.classList.contains('pl') ? svg.querySelector('.pet-tudo') || cab : cab;
        let melhor = null, bb = null, area = 0;
        for (const e of onde.querySelectorAll('ellipse, circle, path')) {
          if (e.closest('.pet-orelhas, .pl-orelha, .pet-olhos, .pet-bocas, .pet-boca, .pet-sobr, .pet-asa, .pet-pe, .pet-rabo, defs, mask, clipPath, .natal-gorro')) continue;
          const f = e.getAttribute('fill') || ''; if (!f || f === 'none' || /^url\(#LUZ|l\)$/.test(f) || e.getAttribute('transform') || e.getAttribute('opacity')) continue;
          let r; try { r = e.getBBox(); } catch { continue; }
          if (r.width * r.height > area) { area = r.width * r.height; melhor = e; bb = r; }
        }
        if (!melhor || area < 150) continue; // ainda escondido (de perfil): tenta de novo quando aparecer
        const linha = melhor.getAttribute('stroke') || '#4a3426', pai = melhor.parentNode;
        const lado = svg.classList.contains('pl'), larg = Math.min(bb.width, bb.height * 1.15), k = (larg * 0.95) / 46;
        const cx = bb.x + bb.width * (lado ? 0.45 : 0.5), topo = bb.y + Math.min(bb.height, larg) * (lado ? 0.19 : 0.11);
        const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
        g.setAttribute('class', 'natal-gorro');
        g.setAttribute('style', 'transform-box:view-box;transform-origin:0 0'); // o CSS dos bichos usa fill-box em todo <g>
        g.setAttribute('transform', `translate(${cx.toFixed(1)} ${topo.toFixed(1)}) rotate(${lado ? -14 : -8}) scale(${(lado ? -k : k).toFixed(3)} ${k.toFixed(3)})`);
        g.innerHTML = `<path d="M-21 0 C-17 -20 -4 -32 11 -31 C19 -30 25 -24 27 -14 C21 -19 15 -19 10 -15 C14 -10 18 -5 20 0 Z" fill="#d8343f" stroke="${linha}" stroke-width="2" stroke-linejoin="round"/>
          <path d="M-12 -12 C-8 -20 0 -26 8 -27" fill="none" stroke="#ff8a8f" stroke-width="2.4" stroke-linecap="round" opacity=".6"/>
          <rect x="-24" y="-5" width="48" height="11" rx="5.5" fill="#fffdf8" stroke="${linha}" stroke-width="1.8"/>
          <circle cx="28" cy="-13" r="6.2" fill="#fffdf8" stroke="${linha}" stroke-width="1.8"/>`;
        pai.appendChild(g);
      }
    }
  }

  // ----- liga e desliga -----
  function aplicar() {
    const on = ligado();
    if (on && !ativo) { ativo = true; enfeitar(); }
    else if (!on && ativo) { parar(); ativo = false; desenfeitar(); }
    const querNeve = on && cfg().neve && !reduzir.matches;
    if (querNeve && !neve) neve = criarNeve();
    else if (!querNeve && neve) { neve.remover(); neve = null; }
    if (on) { luzes(); gorros(); }
    atualizarBotao();
  }
  window.addEventListener('resize', () => { if (ativo) luzes(); });
  // Sons nas ações principais: guizos ao iniciar o cronômetro, sininhos ao salvar.
  document.addEventListener('click', (e) => {
    if (!ativo) return;
    const go = e.target.closest?.('#tGo'); if (go) return efeito(go.classList.contains('stop') ? 'salvo' : 'guizos');
    if (e.target.closest?.('.dlg .btn.pri:not(.natal-tocar)')) efeito('ding');
  }, true);

  return {
    aplicar, tocar, parar, efeito, gorros,
    get ativo() { return ativo; }, get tocando() { return !!tocando; }, ligado,
    async definir(patch) { await salvar({ ...cfg(), ...patch }); aplicar(); },
  };
}
