import {
  DEFAULT_SETTINGS, toISO, parseISO, hm2min, fmtH, fmtBRL, holidayName, entryMinutes, expectedMin, expectedDow,
  turnosDoDia, spanMin, daySummary, overlaps, catById, toCSV, parseCSV, normDate, normTime,
  periodRange, shiftPeriod, rangeSummary, partesPeriodo, expandirPeriodos, horasParaMin, reivindicado, descricoesRecentes, chaveRegistro,
} from './calc.js';
import { reportPDF } from './pdf.js';
import { createNotas } from './notas.js';
import { createNatal, NATAL_PADRAO, natalEpoca } from './natal.js';
import { PET_TIPOS, PET_CORES, PET_GATOS, PET_RACAS, PET_HUMOR_NOME, petComandosDe, PET_PADRAO, PET_ITENS, PET_COMIDAS, petSVG, petSom, petCoracoes, petPote, createPetWorld, petEstadoIcone } from './pet.js';
import { createLocalStore, createCloudStore, createArtifactStore, newId, slugApelido } from './store.js';

/* ---------- Constantes ---------- */
const I = {
  left: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M15 6l-6 6 6 6"/></svg>',
  right: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M9 6l6 6-6 6"/></svg>',
  x: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>',
  sun: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4"/></svg>',
  moon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/></svg>',
  up: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M6 15l6-6 6 6"/></svg>',
  down: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M6 9l6 6 6-6"/></svg>',
  del: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M5 7h14M10 11v6M14 11v6M7 7l1 12h8l1-12M9.5 7V4.5h5V7"/></svg>',
};
const SEMANA = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
const ORDEM = [1, 2, 3, 4, 5, 6, 0];
const MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
const CORES = ['#6a4fc4', '#a8326a', '#c0563a', '#c08a2e', '#4f8a4a', '#2f8580', '#3f74a8', '#5d64b8', '#9a5ab8', '#c2508a', '#8a6f5b', '#5f5873'];
const DL = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4v11M7 10l5 5 5-5M5 20h14"/></svg>';
const PLUS = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>';
const cap = (s) => s[0].toUpperCase() + s.slice(1);
/* Ícones de linha (24×24). "f:" no início = preenchido. */
const ICP = {
  timer: '<circle cx="12" cy="13.5" r="7.5"/><path d="M12 9.5v4l2.6 1.8M9.5 2.8h5M12 2.8v3.2M18.2 6.6l1.3-1.3"/>',
  cal: '<rect x="3.5" y="5" width="17" height="15.5" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
  calRange: '<rect x="3.5" y="5" width="17" height="15.5" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4M7.5 14h5M11.5 17h5"/>',
  calCheck: '<rect x="3.5" y="5" width="17" height="15.5" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4M9 15.2l2 2 4-4"/>',
  clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
  play: 'f:<path d="M8 5.2v13.6a.8.8 0 0 0 1.2.7l10.6-6.8a.8.8 0 0 0 0-1.4L9.2 4.5A.8.8 0 0 0 8 5.2z"/>',
  stop: 'f:<rect x="6" y="6" width="12" height="12" rx="2.5"/>',
  pause: 'f:<rect x="6.5" y="5" width="4" height="14" rx="1.4"/><rect x="13.5" y="5" width="4" height="14" rx="1.4"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  pencil: '<path d="M4 20h4L19.2 8.8a2 2 0 0 0 0-2.8L18 4.8a2 2 0 0 0-2.8 0L4 16z"/><path d="M13.5 6.5l4 4"/>',
  trash: '<path d="M5 7h14M10 11v6M14 11v6M7 7l1 12h8l1-12M9.5 7V4.5h5V7"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  x: '<path d="M6 6l12 12M18 6L6 18"/>',
  search: '<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4 4"/>',
  briefcase: '<rect x="3.5" y="7.5" width="17" height="12" rx="2"/><path d="M9 7.5V5.5A1.5 1.5 0 0 1 10.5 4h3A1.5 1.5 0 0 1 15 5.5v2M3.5 12.5h17"/>',
  umbrella: '<path d="M3 12a9 9 0 0 1 18 0z"/><path d="M12 12v6.5a2 2 0 0 1-4 0"/>',
  list: '<path d="M9 6.5h11M9 12h11M9 17.5h11"/><circle cx="4.8" cy="6.5" r=".9"/><circle cx="4.8" cy="12" r=".9"/><circle cx="4.8" cy="17.5" r=".9"/>',
  bolt: '<path d="M13 3L5 13.5h6L10 21l8-10.5h-6z"/>',
  pie: '<path d="M12 3.5a8.5 8.5 0 1 0 8.5 8.5H12z"/><path d="M15 3.8A8.5 8.5 0 0 1 20.2 9H15z"/>',
  user: '<circle cx="12" cy="8.5" r="4"/><path d="M4.5 20.5a7.5 7.5 0 0 1 15 0"/>',
  coins: '<ellipse cx="12" cy="6.5" rx="7" ry="3"/><path d="M5 6.5v5c0 1.7 3.1 3 7 3s7-1.3 7-3v-5M5 11.5v5c0 1.7 3.1 3 7 3s7-1.3 7-3v-5"/>',
  tag: '<path d="M3.5 12.2V4.5a1 1 0 0 1 1-1h7.7l8.3 8.3-8.7 8.7z"/><circle cx="8.2" cy="8.2" r="1.5"/>',
  paw: 'f:<ellipse cx="7" cy="9" rx="2.2" ry="2.8"/><ellipse cx="12" cy="6.5" rx="2.2" ry="2.8"/><ellipse cx="17" cy="9" rx="2.2" ry="2.8"/><ellipse cx="4.6" cy="14" rx="1.9" ry="2.4"/><ellipse cx="19.4" cy="14" rx="1.9" ry="2.4"/><path d="M12 11.5c-3.2 0-6 4.6-6 6.6 0 1.6 1.5 2.4 3 2.1 1.1-.2 2-.7 3-.7s1.9.5 3 .7c1.5.3 3-.5 3-2.1 0-2-2.8-6.6-6-6.6z"/>',
  db: '<ellipse cx="12" cy="5.5" rx="7.5" ry="2.5"/><path d="M4.5 5.5v13c0 1.4 3.4 2.5 7.5 2.5s7.5-1.1 7.5-2.5v-13M4.5 12c0 1.4 3.4 2.5 7.5 2.5s7.5-1.1 7.5-2.5"/>',
  upload: '<path d="M12 16V4M7 9l5-5 5 5M5 20h14"/>',
  download: '<path d="M12 4v11M7 10l5 5 5-5M5 20h14"/>',
  logout: '<path d="M9.5 20H5.5A1.5 1.5 0 0 1 4 18.5v-13A1.5 1.5 0 0 1 5.5 4h4M15 16l4-4-4-4M19 12H9"/>',
  cloud: '<path d="M7 18.5h10a4 4 0 0 0 .6-8 5.6 5.6 0 0 0-10.8-1A4.5 4.5 0 0 0 7 18.5z"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4"/>',
  undo: '<path d="M9 14L4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/>',
  coffee: '<path d="M4.5 9h11v4.5a5 5 0 0 1-5 5h-1a5 5 0 0 1-5-5z"/><path d="M15.5 10.5h1.8a2.5 2.5 0 0 1 0 5h-1.8M8 3.5v2.5M11.5 3.5v2.5"/>',
  scale: '<path d="M12 4v16M8 20h8M5 7h14M5 7l-2.5 6a3 3 0 0 0 5 0zM19 7l-2.5 6a3 3 0 0 0 5 0z"/>',
  file: '<path d="M7 3.5h7l4.5 4.5v12a.5.5 0 0 1-.5.5H7a.5.5 0 0 1-.5-.5V4a.5.5 0 0 1 .5-.5z"/><path d="M13.5 3.5V8.5h5M9.5 13h5M9.5 16.5h5"/>',
  heart: 'f:<path d="M12 20.5s-8.5-5.2-8.5-11A4.8 4.8 0 0 1 12 6.6a4.8 4.8 0 0 1 8.5 2.9c0 5.8-8.5 11-8.5 11z"/>',
  flag: '<path d="M5.5 21V4M5.5 4.5h11.2a.6.6 0 0 1 .5.9L15 9l2.2 3.6a.6.6 0 0 1-.5.9H5.5"/>',
  flagCheck: '<path d="M5.5 21V4M5.5 4.5h11.2a.6.6 0 0 1 .5.9L15 9l2.2 3.6a.6.6 0 0 1-.5.9H5.5"/><path d="M8.6 9l1.8 1.8 3.4-3.4"/>',
  hourglass: '<path d="M7 3.5h10M7 20.5h10M8 3.5v3.2a4 4 0 0 0 1.6 3.2L12 12l2.4-2.1A4 4 0 0 0 16 6.7V3.5M8 20.5v-3.2a4 4 0 0 1 1.6-3.2L12 12l2.4 2.1a4 4 0 0 1 1.6 3.2v3.2"/>',
  tree: '<path d="M12 2.8l5.2 7h-2.6l4.4 6h-3l3.5 4.7H4.5L8 15.8H5l4.4-6H6.8z"/><path d="M12 20.5v2"/>',
  bell: '<path d="M6 16.5V11a6 6 0 0 1 12 0v5.5l1.5 2h-15z"/><path d="M10 20.5a2 2 0 0 0 4 0M12 3v2"/>',
  sparkle: '<path d="M12 3.5l1.8 5.2 5.2 1.8-5.2 1.8L12 17.5l-1.8-5.2L5 10.5l5.2-1.8z"/><path d="M18.5 15.5l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8z"/>',
};
const ic = (n, cls = '') => { const p = ICP[n] || ''; const f = p.startsWith('f:');
  return `<svg class="ic${cls ? ' ' + cls : ''}" viewBox="0 0 24 24" aria-hidden="true" ${f ? 'fill="currentColor"' : 'fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"'}>${f ? p.slice(2) : p}</svg>`; };
const bolha = (n, cls = '') => `<span class="bolha ${cls}">${ic(n)}</span>`;
const vazio = (msg, n = 'cal', extra = '') => `<div class="vazio">${bolha(n)}<p>${msg}</p>${extra}</div>`;

/* ---------- Estado ---------- */
const $ = (s, r = document) => r.querySelector(s);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
let prefs = {}; try { prefs = JSON.parse(localStorage.getItem('horas-casa:prefs') || '{}'); } catch { /* sem armazenamento */ }
const savePrefs = () => { try { localStorage.setItem('horas-casa:prefs', JSON.stringify(prefs)); } catch { /* ok */ } };

let store = null;
let data = { entries: [], settings: { ...DEFAULT_SETTINGS }, ponto: null, notas: [] }, brutos = [];
const VIEWS = { reg: '#vReg', hist: '#vHist', notas: '#vNotas' }; // aba -> seção da página
let tab = VIEWS[prefs.tab] ? prefs.tab : 'reg';
let per = { mode: ['semana', 'mes', 'ano'].includes(prefs.per) ? prefs.per : 'mes', ref: toISO(new Date()) };
let openId = null, draft = null, q = '', pending = false;
let filtroReiv = ['pend', 'reiv'].includes(prefs.filtroReiv) ? prefs.filtroReiv : 'todos'; // Histórico: todos | pendentes | reivindicados
let temNuvem = false, conta;
let entrada = true, novoId = null; // animação de entrada da tela; destaque do registro recém-salvo // conta: undefined = verificando, null = não entrou

const hojeISO = () => toISO(new Date());
const nowHM = (d = new Date()) => `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
const br = (iso) => iso.split('-').reverse().join('/');
const catName = (id) => catById(data.settings, id)?.nome || '';
const catColor = (id) => catById(data.settings, id)?.cor || 'var(--muted)';
const elapsedMs = (p) => Math.max(0, Date.now() - p.inicioTs - (p.pausaMs || 0) - (p.pausadoEm ? Date.now() - p.pausadoEm : 0));
const clock = (ms) => { const s = Math.floor(ms / 1000); return `${Math.floor(s / 3600)}:${String(Math.floor(s / 60) % 60).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`; };
const jornadaTxt = (iso) => holidayName(iso, data.settings) || turnosDoDia(parseISO(iso).getDay(), data.settings).map((t) => `${t.inicio}–${t.fim}`).join(', ') || 'sem expediente';
const dayLabel = (iso) => { const d = parseISO(iso), h = hojeISO(), ontem = toISO(new Date(Date.now() - 864e5));
  const base = d.toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' });
  return iso === h ? `Hoje, ${base}` : iso === ontem ? `Ontem, ${base}` : cap(base); };

/* ---------- Tema ---------- */
function aplicarTema() {
  const t = prefs.tema || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
  document.documentElement.dataset.theme = t;
  $('meta[name=theme-color]').content = t === 'dark' ? '#211d2a' : '#fcfbfe';
  $('#btnTema').innerHTML = t === 'dark' ? I.sun : I.moon;
  $('#btnTema').title = t === 'dark' ? 'Modo claro' : 'Modo escuro';
}
aplicarTema();
matchMedia('(prefers-color-scheme: dark)').addEventListener?.('change', () => { if (!prefs.tema) aplicarTema(); });

/* ---------- Natal ---------- */
// Enfeites, neve, sons e a música dos bichinhos. Preferência só deste aparelho (não sincroniza e não mexe nos registros).
const natalCfg = () => ({ ...NATAL_PADRAO, ...(prefs.natal || {}) });
const natal = createNatal({ cfg: natalCfg, salvar: (c) => { prefs.natal = c; savePrefs(); }, mundos: () => [mundo, mundo2], toast });
natal.aplicar();

/* ---------- Início ---------- */
async function boot() {
  if (typeof window.claude?.use === 'function') {
    try {
      const [db, user] = await Promise.all([window.claude.use('db'), window.claude.use('user')]);
      const uid = db && user ? await user.id() : null;
      if (db && uid) { store = createArtifactStore(db, uid); store.onError = () => toast('Não foi possível acessar seus dados agora.'); }
    } catch (e) { console.error(e); }
    if (!store) store = createLocalStore();
  } else {
    let cfg = null;
    try { cfg = (await import('./firebase-config.js')).firebaseConfig; } catch { /* sem arquivo */ }
    temNuvem = !!cfg?.apiKey;
    if (cfg?.apiKey && !prefs.forcarLocal) {
      temNuvem = true;
      try { store = await createCloudStore(cfg, { onAuth: (u) => { conta = u; entrada = true; if (u) { document.activeElement?.blur?.(); pending = false; } if (store) renderAll(); } }); }
      catch (e) { console.error(e); store = createLocalStore(); }
    } else store = createLocalStore();
  }
  window.mhLog?.('modo', { modo: store.mode || '' });
  if (store.mode === 'cloud') store.onError = (e, leitura) => toast(leitura ? 'Não foi possível ler seus dados agora. Recarregue a página.' : 'Não foi possível salvar na nuvem. Confira a internet e tente de novo.');
  bindGlobal();
  let vista = null;
  store.subscribe((d) => {
    brutos = d.entries || []; data = { ...d, entries: expandirPeriodos(brutos, d.settings) };
    if (d.loaded === false) { vista = null; esperaDesde ||= Date.now(); setTimeout(renderAll, ESPERA_MAX + 50); } else esperaDesde = 0;
    // Se só o bichinho mudou (posição, comida, treino) ou só veio a confirmação do servidor, não redesenha a página.
    const agora = JSON.stringify([d.entries, d.ponto, d.notas, { ...d.settings, pet: 0 }, d.loaded], (k, v) => (k === 'atualizadoEm' ? undefined : v));
    if (agora === vista) return renderPet(store.mode === 'cloud' && !conta);
    vista = agora; renderAll();
  });
  setInterval(tick, 1000);
  if ('serviceWorker' in navigator && location.protocol !== 'file:') navigator.serviceWorker.register('sw.js').catch(() => {});
}

// Com o botão do mouse apertado, a tela espera: redesenhar entre apertar e soltar fazia o clique se perder.
let apertando = false;
document.addEventListener('pointerdown', () => { apertando = true; }, true);
document.addEventListener('click', () => { apertando = false; }, true);
const soltar = () => setTimeout(() => { apertando = false; if (pending && !busy()) renderAll(); }, 0);
['pointerup', 'pointercancel'].forEach((ev) => document.addEventListener(ev, soltar, true));
window.addEventListener('blur', soltar);
const ESPERA_MAX = 8000; let esperaDesde = 0; // enquanto os dados da nuvem não chegam, mostra "Carregando…"
function mostrarView() { for (const k in VIEWS) $(VIEWS[k]).hidden = k !== tab; }
function busy() { const a = document.activeElement; return apertando || (a && a.matches('input, select, textarea') && a.closest('.page') && !(tab === 'notas' && notas.digitando())); }
// Desenha uma janela sem perder a rolagem nem o foco quando ela só está sendo atualizada.
function pintar(sel, chave, html) {
  const d = $(sel), mesma = d.open && d.dataset.vista === chave, topo = mesma ? $('.dlg-b', d)?.scrollTop || 0 : 0;
  const f = mesma && d.contains(document.activeElement) && document.activeElement.matches('button') ? document.activeElement : null;
  const at = f && !f.id ? [...f.attributes].find((a) => a.name.startsWith('data-') && a.value) : null;
  d.innerHTML = html; d.dataset.vista = chave;
  if (topo) $('.dlg-b', d).scrollTop = topo;
  if (f?.id) $('#' + CSS.escape(f.id), d)?.focus({ preventScroll: true });
  else if (at) $(`button[${at.name}="${CSS.escape(at.value)}"]`, d)?.focus({ preventScroll: true });
}
// Clique no fundo fecha a janela, mas só se também começou no fundo (selecionar um texto e soltar fora não fecha).
let apertouEm = null; document.addEventListener('pointerdown', (e) => { apertouEm = e.target; }, true);
const cliqueFora = (e, d) => e.target === d && apertouEm === d;
function renderAll() {
  if (!store) return;
  const login = store.mode === 'cloud' && !conta;
  document.querySelector('.tabs').hidden = login;
  renderConta(); renderPet(login || !!(esperaDesde && Date.now() - esperaDesde < ESPERA_MAX));
  if (login) { renderLogin(); return; }
  if (esperaDesde && Date.now() - esperaDesde < ESPERA_MAX) { // os dados ainda estão chegando: não mostrar "nenhum registro"
    pending = false; entrada = true; for (const k in VIEWS) $(VIEWS[k]).hidden = k !== 'reg';
    $('#vReg').innerHTML = '<p class="empty" style="text-align:center">Carregando seus registros…</p>'; return;
  }
  mostrarView();
  if (busy()) { pending = true; return; }
  pending = false;
  if (tab === 'reg') renderReg(); else if (tab === 'hist') renderHist(); else notas.render();
  animar();
}
const ultimoValor = {};
// Totais em "12h30" sobem/descem até o valor novo.
function contar(v, doZero) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  v.querySelectorAll('.stat .v').forEach((el) => {
    const m = el.textContent.trim().match(/^([+\u2212-]?)(\d+)h(\d\d)$/); if (!m) return;
    const key = (el.previousElementSibling?.textContent || '') + per.mode, alvo = +m[2] * 60 + +m[3];
    const de = doZero ? 0 : (ultimoValor[key] ?? alvo); ultimoValor[key] = alvo;
    if (de === alvo) return;
    const t0 = performance.now(), dur = 650, fmt = (x) => `${m[1]}${Math.floor(x / 60)}h${String(x % 60).padStart(2, '0')}`;
    const step = (t) => { const k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 3);
      el.textContent = fmt(Math.round(de + (alvo - de) * e)); if (k < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  });
}
function animar() {
  const v = $(VIEWS[tab]);
  contar(v, entrada);
  if (entrada) { entrada = false; v.classList.remove('enter'); void v.offsetWidth; v.classList.add('enter'); setTimeout(() => v.classList.remove('enter'), 900); }
  if (novoId) {
    // O destaque sobrevive a re-renderizações: continua de onde parou.
    if (typeof novoId === 'string') novoId = { id: novoId, t0: 0 };
    const r = v.querySelector(`.row[data-id="${CSS.escape(novoId.id)}"]`);
    if (r) {
      if (!novoId.t0) { novoId.t0 = performance.now(); r.scrollIntoView?.({ block: 'nearest', behavior: 'smooth' }); }
      const passou = performance.now() - novoId.t0;
      if (passou > 1800) novoId = null; else { r.style.animationDelay = `-${Math.round(passou)}ms`; r.classList.add('novo'); }
    }
  }
}
document.addEventListener('focusout', () => setTimeout(() => { if (pending && !busy()) renderAll(); }, 0));

// Quem está usando, na barra de cima. Clique abre Ajustes › Dados (conta, sair).
function renderConta() {
  const b = $('#btnConta'); if (!b) return;
  if (store.mode === 'cloud' && conta) {
    const nome = data?.settings?.nome || conta.nome || conta.apelido || (conta.email || '').split('@')[0] || 'Conta';
    const sub = conta.apelido ? `apelido ${conta.apelido}` : conta.email || (conta.anonimo ? 'sem conta Google' : '');
    const ini = nome.trim().charAt(0).toUpperCase() || '?';
    b.hidden = false; b.title = `${nome}${sub ? ' · ' + sub : ''} — sincronizado`;
    b.innerHTML = `${conta.foto ? `<img src="${esc(conta.foto)}" alt="" referrerpolicy="no-referrer">` : `<span class="av">${esc(ini)}</span>`}
      <span class="cn"><b>${esc(nome)}</b><small><i class="dot"></i>${esc(sub || 'sincronizado')}</small></span>`;
    b.onclick = () => abrirAjustes('dados');
  } else if (temNuvem && store.mode === 'local') {
    b.hidden = false; b.title = 'Dados só neste aparelho. Clique para entrar e sincronizar.';
    b.innerHTML = '<span class="cn"><b>Entrar</b><small>só neste aparelho</small></span>';
    b.onclick = () => { prefs.forcarLocal = false; savePrefs(); location.reload(); };
  } else { b.hidden = true; b.innerHTML = ''; }
}
// ---------- Bichinho ----------
const petCfg = () => ({ ...PET_PADRAO, ...(data.settings.pet || {}) });
// Segundo bichinho: tem bicho, cor, nome, fome e treino próprios; divide o cantinho e as opções com o primeiro.
const PET2_PADRAO = (p) => (p.tipo === 'gato' ? { tipo: 'cachorro', raca: 'caramelo', cor: '#d9963f' } : { tipo: 'gato', cor: 'frajola', raca: '' });
const petCfg2 = () => { const p = petCfg(), d = { ...PET2_PADRAO(p), ...(p.dois || {}) }; return { ...p, seguir: false, ligado: !!d.ligado, tipo: d.tipo, cor: d.cor, raca: d.raca || '', nome: d.nome || '', comeuEm: d.comeuEm, peso: d.peso || 0, pesoEm: d.pesoEm, treino: d.treino || {} }; };
async function savePet2(patch) { await store.pronto?.(); const { itens, ...resto } = patch, p = petCfg(); await store.saveSettings({ ...data.settings, pet: { ...p, ...(itens ? { itens } : {}), dois: { ...PET2_PADRAO(p), ...(p.dois || {}), ...resto } } }); }
let mundo = null, mundo2 = null;
const doisAtivo = () => !!(mundo2 && mundo2.info().ativo);
function renderPet(esconder) {
  const b = $('#pet'); if (!b) return;
  const p = petCfg();
  mundo = mundo || createPetWorld({ el: b, chao: $('#petChao'), salvar: savePet, aviso: (m) => toast(m) });
  if (location.hostname === 'localhost') window.__mundo = mundo;
  const vis = !esconder && p.ligado;
  mundo.atualizar(p, vis);
  mundo.contexto({ cronometro: !!data.ponto && !data.ponto.pausadoEm });
  const p2 = petCfg2(), b2 = $('#pet2');
  if (b2 && (p2.ligado || mundo2)) {
    mundo2 = mundo2 || createPetWorld({ el: b2, chao: $('#petChao'), salvar: savePet2, aviso: (m) => toast(m), segundo: true });
    if (location.hostname === 'localhost') window.__mundo2 = mundo2;
    mundo2.atualizar(p2, vis && p2.ligado); mundo2.contexto({ cronometro: !!data.ponto && !data.ponto.pausadoEm });
    const nm2 = PET_TIPOS.find(([k]) => k === p2.tipo)?.[1] || 'Bichinho'; b2.setAttribute('aria-label', `${p2.nome || nm2}: clique para fazer carinho`); b2.title = p2.nome || nm2;
  }
  if (vis && !renderPet.oi) { renderPet.oi = true; const n = (data.settings.nome || conta?.nome || '').trim().split(/\s+/)[0];
    setTimeout(() => mundo.falar(natal.ativo ? `${sorteia(['Feliz Natal', 'Ho ho ho', 'Boas festas'])}${n ? ', ' + n : ''}! 🎄` : `Oi${n ? ', ' + n : ''}! ${sorteia(['Que bom te ver.', 'Vamos nessa?', 'Senti sua falta!'])}`), 1400); }
  $('#btnCant').hidden = !vis;
  const nm = PET_TIPOS.find(([k]) => k === p.tipo)?.[1] || 'Bichinho';
  b.setAttribute('aria-label', `${p.nome || nm}: clique para fazer carinho`); b.title = p.nome || nm;
  if ($('#dlgCant').open) drawCant();
}
function carinho(el, tipo, som) {
  if (som) petSom(tipo);
  el.classList.remove('feliz'); void el.offsetWidth; el.classList.add('feliz');
  clearTimeout(el._ft); el._ft = setTimeout(() => el.classList.remove('feliz'), 900);
  petCoracoes(el); navigator.vibrate?.(10);
}
async function savePet(patch) { await store.pronto?.(); await store.saveSettings({ ...data.settings, pet: { ...petCfg(), ...patch } }); }

// ---------- Cantinho do bichinho ----------
const icoItem = (d) => (d.frenteSvg ? `<span class="ico-dupla">${d.svg}${d.frenteSvg}</span>` : d.svg);
let cantTab = 'comida';
// O cantinho abre como um painel pequeno no alto da tela, sem escurecer o fundo, para os bichinhos continuarem à vista.
function abrirCant(tab) { if (tab) cantTab = tab; drawCant(); const d = $('#dlgCant'); if (!d.open) d.show(); }
function drawCant() {
  const p = petCfg(), nm = p.nome || (PET_TIPOS.find(([k]) => k === p.tipo) || [, 'bichinho'])[1].toLowerCase();
  const bar = Math.round(mundo?.barriga() ?? 100);
  const T = [['comida', 'Comida'], ['brincar', 'Brincar'], ['truques', 'Truques'], ['movel', 'Móveis'], ['brinquedo', 'Brinquedos'], ['opcoes', 'Opções']];
  const card = (attrs, ico, nome, sub = '') => `<button class="cc" ${attrs}><span class="cc-i">${ico}</span><b>${esc(nome)}</b>${sub ? `<small>${esc(sub)}</small>` : ''}</button>`;
  let corpo = '';
  if (cantTab === 'comida') {
    const ord = [...PET_COMIDAS].sort((a, b) => b.para.includes(p.tipo) - a.para.includes(p.tipo));
    corpo = `<div class="ccs">${ord.map((f) => card(`data-comida="${f.k}"`, petPote(f.k), f.nome, f.para.includes(p.tipo) ? 'favorita' : '')).join('')}</div>`;
  } else if (cantTab === 'brincar') {
    const ic = (k) => PET_ITENS[k].svg;
    corpo = `<div class="ccs">${card('data-jogo="bola"', ic('bola'), 'Jogar bolinha', 'ela corre atrás')}${card('data-jogo="cacar"', p.tipo === 'gato' ? '<svg viewBox="0 0 30 30"><circle cx="15" cy="15" r="6" fill="#ff2a2a"/><circle cx="15" cy="15" r="11" fill="#ff2a2a" opacity=".25"/></svg>' : '<svg viewBox="0 0 40 30"><path d="M20 15 q-14 -16 -18 -6 q2 10 18 6z M20 15 q14 -16 18 -6 q-2 10 -18 6z M20 15 q-12 12 -14 8 q0 -6 14 -8z M20 15 q12 12 14 8 q0 -6 -14 -8z" fill="#f2a7b8" stroke="#4a3426" stroke-width="1.5"/><path d="M20 8 v16" stroke="#4a3426" stroke-width="2.4" stroke-linecap="round"/></svg>', p.tipo === 'gato' ? 'Luzinha de laser' : 'Caçar borboleta', 'por 10 segundos')}${card('data-jogo="bolhas"', '<svg viewBox="0 0 30 30"><circle cx="12" cy="16" r="9" fill="#bfe3ff" stroke="#7fa8c9" stroke-width="1.5" opacity=".9"/><circle cx="22" cy="9" r="5" fill="#bfe3ff" stroke="#7fa8c9" stroke-width="1.5"/><path d="M8 12 q2 -3 5 -3" stroke="#fff" stroke-width="1.6" fill="none"/></svg>', 'Bolhas de sabão', 'clique para estourar')}${card('data-jogo="carinho"', '<svg viewBox="0 0 24 22"><path d="M12 21s-9-5.6-9-12A5 5 0 0 1 12 6a5 5 0 0 1 9 3c0 6.4-9 12-9 12z" fill="#e85d75"/></svg>', 'Fazer carinho', 'ou clique nele')}</div>`;
    if (doisAtivo()) { const n2 = petCfg2().nome || 'o outro';
      corpo += `<h3 class="cant-sub">Os dois juntos</h3><div class="ccs">${card('data-junto="pega"', '<svg viewBox="0 0 40 30"><path d="M4 24 q8 -18 16 -6 q8 12 16 -6" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/><circle cx="36" cy="12" r="3" fill="currentColor"/></svg>', 'Pega-pega', `um corre atrás do outro`)}${card('data-junto="lutinha"', '<svg viewBox="0 0 40 30"><circle cx="14" cy="17" r="9" fill="#cbb8ea"/><circle cx="25" cy="13" r="10" fill="#cbb8ea"/><circle cx="28" cy="21" r="7" fill="#cbb8ea"/><path d="M20 6 l2 4 l4 0 l-3 3 l1 4 l-4 -2 l-4 2 l1 -4 l-3 -3 l4 0z" fill="#f4c542"/></svg>', 'Lutinha', 'de brincadeira')}${card('data-junto="pulaSapo"', '<svg viewBox="0 0 40 30"><path d="M4 26 q16 -30 32 0" fill="none" stroke="currentColor" stroke-width="3" stroke-dasharray="3 4" stroke-linecap="round"/></svg>', 'Pula-sela', 'um pula por cima')}${card('data-junto="carinho"', '<svg viewBox="0 0 40 30"><path d="M20 26 q-14 -9 -14 -16 a7 7 0 0 1 14 -2 a7 7 0 0 1 14 2 q0 7 -14 16z" fill="#ff8fb1"/></svg>', 'Carinho', `em ${esc(n2)}`)}${card('data-junto="soneca"', '<svg viewBox="0 0 40 30"><text x="8" y="22" font-size="16" font-weight="700" fill="currentColor">z</text><text x="20" y="16" font-size="12" font-weight="700" fill="currentColor">z</text></svg>', 'Soneca juntos', 'lado a lado')}</div>`; }
  } else if (cantTab === 'truques') {
    const cmds = petComandosDe(p.tipo, p.tipo === 'cachorro' ? p.raca || 'classico' : ''), nv = mundo?.nivel ?? 0, xp = p.treino?.xp || 0, prox = 3 * (nv + 1) ** 2;
    corpo = `<p class="note" style="margin-top:0">Peça um truque. Nem sempre ${esc(nm)} obedece: depende do humor, do sono e da fome. Cada acerto treina, e um petisco logo depois ajuda.</p>
      <div class="treino"><b>Nível ${nv}</b><div class="bb"><i style="width:${Math.min(100, Math.round(((xp - 3 * nv ** 2) / Math.max(1, prox - 3 * nv ** 2)) * 100))}%"></i></div><small>${xp} acerto${xp === 1 ? '' : 's'}</small></div>
      <div class="cmds">${cmds.map(([k, l]) => `<button class="chip cmd" data-cmd="${k}">${l}</button>`).join('')}</div>
      <div class="cmds" style="margin-top:12px"><button class="btn pri" id="cantPetisco">Dar petisco</button><button class="btn" id="cantChamar">Chamar ${esc(p.nome || nm)}</button></div>
      <p class="note">Dicas: clique no chão para ele ir até lá; dois cliques no chão jogam a bolinha, e ele traz de volta. Faça carinho na cabeça, na barriga ou no rabo (cada lugar tem uma reação) e segure o clique para dar um abraço.</p>`;
  } else if (cantTab === 'movel' || cantTab === 'brinquedo') {
    const itens = p.itens || [], lista = Object.entries(PET_ITENS).filter(([, d]) => d.grupo === cantTab);
    const n = (k) => itens.filter((i) => i.k === k).length;
    corpo = `<div class="ccs">${lista.map(([k, d]) => card(`data-item="${k}"`, icoItem(d), d.nome, n(k) ? `${n(k)} no cantinho` : 'colocar')).join('')}</div>
      <div class="cant-arr"><span class="note">${itens.length} de 14 itens no cantinho.</span>${itens.length ? '<button class="btn" id="cantArrumar">Arrumar o cantinho</button>' : ''}</div>
      ${itens.length ? `<div class="cant-tem"><div class="cant-tem-h"><b>No cantinho agora</b><button class="add" id="cantTudo">Tirar tudo</button></div><div class="cant-lista">${itens.filter((i) => PET_ITENS[i.k]).map((i) => `<span class="cant-chip"><span class="cc-i">${icoItem(PET_ITENS[i.k])}</span>${esc(PET_ITENS[i.k].nome)}<button data-tirar="${i.id}" aria-label="Tirar ${esc(PET_ITENS[i.k].nome)}">${I.x}</button></span>`).join('')}</div></div>` : ''}`;
  } else {
    const sw = (id, on, t, sub) => `<button class="swt" id="${id}" role="switch" aria-checked="${!!on}"><span class="swt-t"><b>${t}</b><small>${sub}</small></span><span class="swt-k" aria-hidden="true"></span></button>`;
    corpo = sw('cantSeguir', p.seguir, 'Seguir você', 'No computador segue o cursor; no celular vai até onde você tocar.') +
      sw('cantAndar', p.andar, p.tipo === 'passaro' ? 'Voar pela tela sozinho' : 'Passear sozinho', 'Anda (ou voa), visita os móveis, brinca e tira cochilos.') +
      sw('cantSom', p.som, 'Sons', 'Barulhinhos de carinho, comida e brincadeiras.') +
      '<button class="btn" id="cantTrocar" style="margin-top:14px">Trocar bicho, cor ou nome</button>';
  }
  pintar('#dlgCant', cantTab, `
    <div class="dlg-h"><h2 id="cantTit">Cantinho ${p.nome ? 'de ' + esc(p.nome) : 'do bichinho'}</h2><button class="icon" data-close aria-label="Fechar">${I.x}</button></div>
    <div class="cstat2">${mundo ? `<span class="hum"><span class="hum-ic">${petEstadoIcone(mundo.humor)}</span><b>${esc(PET_HUMOR_NOME[mundo.humor] || 'Tranquilo')}</b></span>
      <span class="mini" title="Energia: ${Math.round(mundo.energia)}%">Energia<i><b style="width:${Math.round(mundo.energia)}%"></b></i></span>
      <span class="mini" title="Alegria: ${Math.round(mundo.alegria)}%">Alegria<i><b style="width:${Math.round(mundo.alegria)}%"></b></i></span>` : ''}
      <span class="mini${bar < 30 ? ' fome' : ''}" title="Barriguinha: ${bar < 30 ? 'com fome' : bar < 70 ? 'dá para um lanchinho' : 'cheia'}">${bar < 30 ? 'Fome!' : 'Barriga'}<i><b style="width:${bar}%"></b></i></span></div>
    ${(() => { const g = mundo?.gordura() ?? 0; return g > 0.05 ? `<p class="note cant-peso">${g > 0.7 ? 'Bem gordinho! Fica mais lento e volta ao normal aos poucos sem comer.' : g > 0.35 ? 'Ficou fofinho de tanto comer.' : 'Um pouquinho mais redondo depois do lanche.'}</p>` : ''; })()}
    <div class="dlg-tabs" role="tablist">${T.map(([k, l]) => `<button role="tab" data-ct="${k}" aria-selected="${cantTab === k}">${l}</button>`).join('')}</div>
    <div class="dlg-b">${corpo}</div>`);
}
function bindCant() {
  const d = $('#dlgCant');
  document.addEventListener('pointerdown', (e) => { if (d.open && !d.contains(e.target) && !e.target.closest('#btnCant, .pet, .pet-piso, .pet-bola, .pet-bolha, .toast, dialog[open]')) d.close(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && d.open && !document.querySelector('dialog[open]:modal')) d.close(); });
  d.addEventListener('click', async (e) => {
    if (cliqueFora(e, d) || e.target.closest('[data-close]')) return d.close();
    const t = e.target.closest('[data-ct]'); if (t) { cantTab = t.dataset.ct; return drawCant(); }
    const c = e.target.closest('[data-comida]'); if (c) { d.close(); mundo.darComida(c.dataset.comida); if (doisAtivo()) { const t2 = petCfg2().tipo, f2 = PET_COMIDAS.find((f) => f.k === c.dataset.comida)?.para.includes(t2) ? c.dataset.comida : (PET_COMIDAS.find((f) => f.para.includes(t2)) || PET_COMIDAS[0]).k; setTimeout(() => mundo2.darComida(f2), 900); } return; }
    const j = e.target.closest('[data-jogo]');
    if (j) { d.close(); if (j.dataset.jogo === 'carinho') return $('#pet').click(); return mundo.brincar(j.dataset.jogo); }
    const jt = e.target.closest('[data-junto]');
    if (jt) { d.close(); if (!mundo.brincarCom(jt.dataset.junto)) toast('Um deles está ocupado agora. Tenta daqui a pouquinho.'); return; }
    const it = e.target.closest('[data-item]');
    if (it) {
      const itens = petCfg().itens || []; if (itens.length >= 14) return toast('O cantinho já tem 14 itens. Tire algum na lista abaixo.');
      const usados = itens.map((i) => i.x), x = [0.08, 0.3, 0.52, 0.74, 0.92, 0.19, 0.41, 0.63, 0.85, 0.5, 0.02, 0.97, 0.25, 0.7].find((v) => usados.every((u) => Math.abs(u - v) > 0.08)) ?? Math.random();
      await savePet({ itens: [...itens, { id: newId(), k: it.dataset.item, x }] }); toast(`${PET_ITENS[it.dataset.item].nome} no cantinho!`); return;
    }
    const tr = e.target.closest('[data-tirar]');
    if (tr) { const it = (petCfg().itens || []).find((i) => i.id === tr.dataset.tirar); await savePet({ itens: (petCfg().itens || []).filter((i) => i.id !== tr.dataset.tirar) }); if (it) toast(`${PET_ITENS[it.k]?.nome || 'Item'} saiu do cantinho.`); return; }
    if (e.target.closest('#cantTudo')) { const antes = petCfg().itens || []; await savePet({ itens: [] }); toast('Cantinho vazio.', 'Desfazer', () => savePet({ itens: antes })); return; }
    if (e.target.closest('#cantArrumar')) { d.close(); mundo.arrumar(true); $('#petEdit').hidden = false; return; }
    const cm = e.target.closest('[data-cmd]');
    if (cm) { const r = mundo.comando(cm.dataset.cmd); if (doisAtivo()) setTimeout(() => mundo2.comando(cm.dataset.cmd), 350); cm.classList.remove('ok', 'nao'); void cm.offsetWidth; cm.classList.add(r.ok ? 'ok' : 'nao'); if (r.msg) toast(r.msg); setTimeout(() => { if (d.open && cantTab === 'truques') drawCant(); }, 1200); return; }
    if (e.target.closest('#cantPetisco')) { mundo.petisco(); if (doisAtivo()) setTimeout(() => mundo2.petisco(), 300); return; }
    if (e.target.closest('#cantChamar')) { d.close(); mundo.chamar(); if (doisAtivo()) setTimeout(() => mundo2.chamar(), 250); return; }
    if (e.target.closest('#cantSeguir')) return savePet({ seguir: !petCfg().seguir });
    if (e.target.closest('#cantAndar')) return savePet({ andar: !petCfg().andar });
    if (e.target.closest('#cantSom')) return savePet({ som: !petCfg().som });
    if (e.target.closest('#cantTrocar')) { d.close(); return abrirAjustes('bichinho'); }
  });
  $('#petEditOk').onclick = () => { mundo.arrumar(false); $('#petEdit').hidden = true; };
}

function renderLogin() {
  $('#vHist').hidden = true; $('#vReg').hidden = false;
  $('#vReg').innerHTML = conta === undefined ? '<p class="empty" style="text-align:center">Carregando…</p>' : `
    <div class="login">
      <h1>Minhas Horas</h1>
      <p>Entre para ver e registrar as mesmas horas no computador e no celular.</p>
      <button class="go" id="entrar">${ic('user')}Entrar com Google</button>
      <div class="ou"><span>ou com um apelido</span></div>
      <form id="fApelido" class="apl" autocomplete="on">
        <input id="apNome" name="username" placeholder="Apelido" autocomplete="username" autocapitalize="none" spellcheck="false" required>
        <input id="apSenha" name="password" type="password" placeholder="Senha (mínimo 6 caracteres)" autocomplete="current-password" minlength="6" required>
        <div class="apl-b"><button class="go" type="submit" data-acao="entrar">${ic('check')}Entrar</button><button class="btn" type="submit" data-acao="criar">${ic('plus')}Criar apelido</button></div>
        <small class="note">Use o mesmo apelido e senha em qualquer aparelho, inclusive no PC da empresa, sem conta Google.</small>
      </form>
      <button class="btn" id="semConta">${ic('db')}Usar sem sincronizar (só neste aparelho)</button>
    </div>`;
  if (conta === undefined) return;
  $('#entrar').onclick = () => store.signIn().then(() => { if (conta) toastOk(`Login feito${conta.email ? ' como ' + conta.email : ''}. Seus registros estão sincronizados.`); }).catch((e) => {
    console.error(e);
    if (e.code === 'auth/popup-closed-by-user' || e.code === 'auth/cancelled-popup-request') return toast('A janela do Google foi fechada antes de terminar.');
    toast({
      'auth/unauthorized-domain': 'Este endereço não está autorizado no Firebase (Domínios autorizados).',
      'auth/operation-not-allowed': 'O login com Google está desligado no Firebase.',
      'auth/network-request-failed': 'Sem conexão com o Google. Verifique a internet.',
    }[e.code] || `Não foi possível entrar (${e.code || e.message}).`);
  });
  $('#fApelido').onsubmit = (ev) => {
    ev.preventDefault();
    const criar = ev.submitter?.dataset.acao === 'criar';
    const apelido = $('#apNome').value, senha = $('#apSenha').value;
    if (!slugApelido(apelido)) return toast('Escolha um apelido com letras ou números.');
    const btns = document.querySelectorAll('#fApelido button'); btns.forEach((b) => (b.disabled = true));
    store.signInApelido(apelido, senha, criar).then(() => {
      const ap = slugApelido(apelido);
      toastOk(criar ? `Conta criada! Apelido "${ap}". Use o mesmo apelido e senha nos outros aparelhos.` : `Login feito como "${ap}". Seus registros estão sincronizados.`);
    }).finally(() => btns.forEach((b) => (b.disabled = false))).catch((e) => {
      console.error(e);
      toast({
        'auth/email-already-in-use': 'Esse apelido já existe. Use "Entrar" com a senha dele, ou escolha outro.',
        'auth/invalid-credential': 'Apelido ou senha não conferem. Se é a primeira vez, use "Criar apelido".',
        'auth/wrong-password': 'Senha errada.',
        'auth/user-not-found': 'Apelido não encontrado. Use "Criar apelido".',
        'auth/weak-password': 'A senha precisa ter pelo menos 6 caracteres.',
        'auth/operation-not-allowed': 'O login por apelido ainda não foi ativado no Firebase.',
        'auth/too-many-requests': 'Muitas tentativas. Espere alguns minutos.',
      }[e.code] || 'Não foi possível entrar. Tente de novo.');
    });
  };
  $('#semConta').onclick = () => { prefs.forcarLocal = true; savePrefs(); location.reload(); };
}
function dadosLocais() {
  try { const d = JSON.parse(localStorage.getItem('horas-casa:v1') || 'null'); return d && (Object.keys(d.entries || {}).length || Object.keys(d.notas || {}).length) ? d : null; } catch { return null; }
}
function avisoMigrar() {
  if (store.mode !== 'cloud' || prefs.migrado) return '';
  const d = dadosLocais(); if (!d) return '';
  const nNotas = Object.keys(d.notas || {}).length;
  return `<div class="mig"><span>Há <b>${Object.keys(d.entries || {}).length} registros${nNotas ? ` e ${nNotas} ${nNotas === 1 ? 'anotação' : 'anotações'}` : ''}</b> salvos só neste aparelho. Enviar para a sua conta?</span>
    <button class="btn pri" id="migSim">${ic('upload')}Enviar</button><button class="btn" id="migNao">Agora não</button></div>`;
}
async function migrar() {
  const d = dadosLocais(); if (!d) return;
  const lista = Object.entries(d.entries || {}).map(([id, e]) => ({ id, ...e }));
  const ids = new Set(data.entries.map((e) => e.id));
  await store.saveMany(lista.filter((e) => !ids.has(e.id)));
  for (const [id, n] of Object.entries(d.notas || {})) if (!data.notas.some((x) => x.id === id)) await store.saveNota({ id, ...n });
  const ls = d.settings || {}, cs = data.settings;
  const cats = [...(cs.categorias || [])]; for (const c of ls.categorias || []) if (!cats.some((x) => x.id === c.id)) cats.push(c);
  await store.saveSettings({ ...ls, ...cs, nome: cs.nome || ls.nome || '', categorias: cats });
  prefs.migrado = true; savePrefs(); toast('Dados deste aparelho enviados para a sua conta');
}
function setTab(t) {
  tab = t; prefs.tab = t; savePrefs(); openId = null; draft = null; entrada = true;
  document.querySelectorAll('.tabs [data-tab]').forEach((b) => b.setAttribute('aria-selected', b.dataset.tab === t));
  notas.fecharEdicao(); mostrarView();
  renderAll(); window.scrollTo(0, 0);
}

/* ---------- Aba Registrar ---------- */
function renderReg() {
  const p = data.ponto, cats = data.settings.categorias || [], hoje = hojeISO();
  const cid = p ? p.categoriaId : prefs.catId || '';
  const doDia = data.entries.filter((e) => e.data === hoje).sort((a, b) => a.inicio.localeCompare(b.inicio));
  const dataTxt = new Date().toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' });
  $('#vReg').innerHTML = `${avisoMigrar()}
    ${data.settings.nome ? `<p class="who">${esc(data.settings.nome)}</p>` : ''}<p class="date">${esc(cap(dataTxt))}${store.mode === 'local' ? ' · salvo só neste aparelho' : ''}</p>
    <div class="clock ${p?.pausadoEm ? 'paused' : ''}" id="clock" aria-live="off">${p ? clock(elapsedMs(p)) : '0:00:00'}</div>
    ${p ? `<label class="comecou">Começou às <input type="time" id="tIni" value="${nowHM(new Date(p.inicioTs))}"></label>` : ''}
    <input class="line desc" id="tDesc" list="descs" placeholder="No que você está trabalhando?" autocomplete="off" aria-label="Descrição" value="${esc(p ? p.descricao || '' : prefs.desc || '')}">
    <div class="acts" id="tCats" role="group" aria-label="Atividade">${actChips(cid)}</div>
    <div class="actions">
      ${p ? `<button class="ghost" id="tPause">${p.pausadoEm ? ic('play') + 'Continuar' : ic('pause') + 'Pausar'}</button>` : ''}
      <button class="go ${p ? 'stop' : ''}" id="tGo">${p ? ic('stop') + 'Parar e salvar' : ic('play') + 'Iniciar cronômetro'}</button>
    </div>
    <div class="tiles2"><button class="tile" id="add">${bolha('clock')}<span><b>Adicionar horário</b><small>Esqueceu o cronômetro? Lance início e fim.</small></span></button>
      <button class="tile" id="addPer">${bolha('calRange', 'b2')}<span><b>Total de um período</b><small>Ex.: 100h de janeiro a junho.</small></span></button></div>
    <section class="today">
      <div class="today-h"><h2>${ic('sun')}Hoje</h2><span class="tot pill">${ic('clock')}<span id="totHoje"></span></span></div>
      <div class="meter" id="meter"></div><div class="meter-l" id="meterL"></div>
      <div class="rows">${doDia.map((e) => rowHTML(e)).join('')}</div>
      ${!doDia.length ? vazio('Nenhum registro hoje ainda.', 'timer', '<small>Use o cronômetro ou um dos botões acima.</small>') : ''}
    </section>`;
  diaTela = hoje;
  $('#descs').innerHTML = descricoesRecentes(brutos).map((d) => `<option value="${esc(d.descricao)}"></option>`).join('');
  if ($('#tIni')) $('#tIni').onchange = (e) => mudarInicio(e.target);
  const desc = $('#tDesc');
  desc.onkeydown = (e) => { if (e.key === 'Enter') { e.preventDefault(); desc.blur(); if (!data.ponto) iniciar(desc.value.trim()); } };
  desc.onchange = async () => { const v = desc.value.trim(), c = data.ponto ? data.ponto.categoriaId : prefs.catId; // descrição já usada antes: traz a atividade junto
    const cat = c || catDaDescricao(v);
    if (data.ponto) await store.savePonto({ ...data.ponto, descricao: v, categoriaId: cat }); else { prefs.desc = v; if (cat !== (c || '')) { prefs.catId = cat; pending = true; } savePrefs(); } };
  $('#tCats').onclick = async (e) => {
    if (e.target.closest('[data-nova]')) return abrirAtv(null, (c) => escolherCat(c.id));
    const b = e.target.closest('[data-cat]'); if (!b) return;
    const atual = data.ponto ? data.ponto.categoriaId : prefs.catId || '';
    escolherCat(b.dataset.cat === atual ? '' : b.dataset.cat);
  };
  $('#tGo').onclick = () => (data.ponto ? parar() : iniciar());
  if ($('#tPause')) $('#tPause').onclick = async () => { const q0 = data.ponto;
    await store.savePonto(q0.pausadoEm ? { ...q0, pausaMs: (q0.pausaMs || 0) + (Date.now() - q0.pausadoEm), pausadoEm: null } : { ...q0, pausadoEm: Date.now() }); };
  $('#add').onclick = () => abrirNovo(hoje);
  $('#addPer').onclick = () => abrirNovo(hoje, 'periodo');
  if ($('#migSim')) { $('#migSim').onclick = migrar; $('#migNao').onclick = () => { prefs.migrado = true; savePrefs(); renderAll(); }; }
  tick();
}
const sorteia = (l) => l[Math.floor(Math.random() * l.length)];
let pausaAvisada = 0, diaTela = hojeISO();
const catDaDescricao = (v) => { const id = v && descricoesRecentes(brutos, 200).find((d) => d.descricao.toLowerCase() === v.toLowerCase())?.categoriaId; return id && catById(data.settings, id) ? id : ''; };
// Esqueceu de ligar na hora certa: corrige o começo do cronômetro que está rodando.
async function mudarInicio(campo) {
  const p = data.ponto; if (!p || !campo.value) return;
  const d = new Date(p.inicioTs), [h, m] = campo.value.split(':').map(Number); d.setHours(h, m, 0, 0);
  if (d.getTime() > Date.now()) { campo.value = nowHM(new Date(p.inicioTs)); return toast('O começo não pode ser depois de agora.'); }
  if (Date.now() - d.getTime() <= (p.pausaMs || 0) + (p.pausadoEm ? Date.now() - p.pausadoEm : 0)) { campo.value = nowHM(new Date(p.inicioTs)); return toast('Esse começo não combina com a pausa já feita.'); }
  await store.savePonto({ ...p, inicioTs: d.getTime() });
  toast(`Começo mudado para ${campo.value}`, 'Desfazer', () => store.savePonto(p));
}
// Só mexe na tela quando o conteúdo muda (o relógio bate a cada segundo).
const por = (el, html) => { if (el && el._html !== html) { el._html = html; el.innerHTML = html; } };
function tick() {
  const p = data.ponto;
  if (diaTela !== hojeISO()) { diaTela = hojeISO(); renderAll(); } // virou o dia com a página aberta
  // A cada 2 horas de cronômetro, o bichinho lembra de fazer uma pausa.
  if (p && !p.pausadoEm) { const h = Math.floor(elapsedMs(p) / 7200000) * 2; if (h >= 2 && h > pausaAvisada) { pausaAvisada = h; mundo?.reagir('atento'); mundo?.falar(`Já são ${h}h! Que tal uma pausa e um copo d'água?`, 6000); } }
  else if (!p) pausaAvisada = 0;
  const titulo = p ? `${clock(elapsedMs(p))} · Minhas Horas` : 'Minhas Horas'; if (document.title !== titulo) document.title = titulo;
  if (tab !== 'reg' || !$('#clock')) return;
  por($('#clock'), p ? clock(elapsedMs(p)) : '0:00:00');
  const hoje = hojeISO(), ds = daySummary(data.entries, hoje, data.settings);
  const run = p && toISO(new Date(p.inicioTs)) === hoje ? Math.floor(elapsedMs(p) / 60000) : 0;
  const tot = ds.total + run, esp = ds.esperado, max = Math.max(tot, esp, 1);
  if (!data.settings.controleJornada) {
    por($('#totHoje'), `${fmtH(tot)} de horas extras`); $('#meter').hidden = true;
    por($('#meterL'), `<span class="tagd">${ic(ds.folga || holidayName(hoje, data.settings) ? 'umbrella' : 'briefcase')}${esc(holidayName(hoje, data.settings) || (ds.folga ? 'Folga' : 'Dia útil'))}</span><span></span>`); return;
  }
  $('#meter').hidden = false;
  por($('#totHoje'), `${fmtH(tot)}${esp ? ` de ${fmtH(esp)}` : ''}`);
  por($('#meter'), `<i style="width:${(Math.min(tot, esp) / max) * 100}%"></i><i class="x" style="width:${(Math.max(0, tot - esp) / max) * 100}%"></i>`);
  por($('#meterL'), `<span class="tagd">${ic('briefcase')}Jornada: ${esc(jornadaTxt(hoje))}</span><span>${tot > esp ? `<span class="xt">+${fmtH(tot - esp)} extra</span>` : esp ? `faltam ${fmtH(esp - tot)}` : ''}</span>`);
}
function actChips(sel) {
  return (data.settings.categorias || []).map((c) => `<button class="act" data-cat="${esc(c.id)}" aria-pressed="${c.id === sel}"><i style="background:${esc(c.cor)}"></i>${esc(c.nome)}</button>`).join('')
    + `<button class="act nova" data-nova>${PLUS}Nova atividade</button>`;
}
async function escolherCat(id) {
  if (data.ponto) await store.savePonto({ ...data.ponto, categoriaId: id });
  else { prefs.catId = id; savePrefs(); renderAll(); }
}
async function iniciar(desc = $('#tDesc')?.value.trim() || '', catId = prefs.catId || '') {
  prefs.desc = ''; prefs.catId = catId; savePrefs();
  await store.savePonto({ inicioTs: Date.now(), pausaMs: 0, pausadoEm: null, categoriaId: catId, descricao: desc });
  navigator.vibrate?.(15);
  mundo?.reagir('atento'); mundo?.falar(sorteia(['Começou! Vou ficar aqui torcendo.', 'Bora! Tô de olho no relógio.', 'Bom trabalho! Qualquer coisa, me chama.']));
}
let parando = false; // dois cliques seguidos não salvam duas vezes
async function parar() {
  if (parando) return; parando = true;
  try { await pararAgora(); } finally { parando = false; }
}
async function pararAgora() {
  const p = data.ponto; if (!p) return;
  // Ligado há mais de 24h = esquecido. Início e fim não guardam isso (viraria um registro curto e errado): pergunta quando terminou.
  if (Date.now() - p.inicioTs >= 864e5) {
    const ini = new Date(p.inicioTs); abrirNovo(toISO(ini));
    const m = Math.min(hm2min(nowHM(ini)) + 60, 23 * 60 + 59);
    Object.assign(nv, { inicio: nowHM(ini), fim: `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`, categoriaId: p.categoriaId || '', descricao: p.descricao || '', doCronometro: true });
    return drawNovo();
  }
  if (elapsedMs(p) < 60000) { await store.savePonto(null); toast('Menos de 1 minuto: nada foi salvo.', 'Desfazer', () => store.savePonto(p)); return; }
  const ini = new Date(p.inicioTs), pausaMs = (p.pausaMs || 0) + (p.pausadoEm ? Date.now() - p.pausadoEm : 0);
  const e = { id: newId(), data: toISO(ini), inicio: nowHM(ini), fim: nowHM(), pausaMin: Math.round(pausaMs / 60000), categoriaId: p.categoriaId, descricao: p.descricao };
  novoId = e.id; await store.saveEntry(e); await store.savePonto(null); navigator.vibrate?.(15);
  mundo?.reagir('comemora'); mundo?.falar(sorteia([`+${fmtH(entryMinutes(e))}! Mandou bem.`, `${fmtH(entryMinutes(e))} guardadinhas.`, 'Salvo! Merece um descanso.']));
  toast(`Salvo: ${fmtH(entryMinutes(e))}`, 'Desfazer', async () => { await store.deleteEntry(e.id); await store.savePonto(p); });
}

/* ---------- Linhas e edição (as duas abas) ---------- */
const brData = (iso) => iso.split('-').reverse().join('/');
const minParaTxt = (m) => (m % 60 ? `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}` : String(m / 60));
const chipReiv = (e) => `<button class="rv ${reivindicado(e) ? 'on' : ''}" data-reiv="${esc(e.origem || e.id)}" aria-pressed="${reivindicado(e)}" title="${reivindicado(e) ? `Reivindicado em ${esc(brData(e.reivindicado))}. Toque para voltar a pendente.` : 'Pendente. Toque para marcar como reivindicado.'}">${ic(reivindicado(e) ? 'flagCheck' : 'flag')}<span>${reivindicado(e) ? 'Reivindicado' : 'Pendente'}</span></button>`;
function rowHTML(e, comReiv) {
  if (e.origem) {
    const nm = catName(e.categoriaId), aberto = openId === e.id && draft;
    return `<div class="row periodo" data-id="${esc(e.id)}" tabindex="0" role="button" aria-expanded="${!!aberto}">
      <span class="rb" style="--c:${esc(nm ? catColor(e.categoriaId) : 'var(--extra)')}">${ic('calRange')}</span><span class="d"><span class="t ${e.descricao ? '' : 'none'}">${esc(e.descricao || 'Total lançado de um período')}</span>${nm ? `<span class="c"><i style="background:${esc(catColor(e.categoriaId))}"></i>${esc(nm)}</span>` : ''}</span>
      <span class="h">${ic('calRange')}${esc(brData(e.de))} a ${esc(brData(e.ate))}${e.partes > 1 ? ` · parte ${e.parte} de ${e.partes}` : ''}</span>
      <span class="m">${fmtH(entryMinutes(e))}</span>${comReiv ? chipReiv(e) : ''}
    </div>${aberto ? editPeriodoHTML(draft) : ''}`;
  }
  const nm = catName(e.categoriaId), virou = hm2min(e.fim) < hm2min(e.inicio);
  return `<div class="row" data-id="${esc(e.id)}" tabindex="0" role="button" aria-expanded="${openId === e.id}">
      <span class="rb" style="--c:${esc(nm ? catColor(e.categoriaId) : 'var(--accent)')}">${ic(e.categoriaId ? 'tag' : 'clock')}</span><span class="d"><span class="t ${e.descricao ? '' : 'none'}">${esc(e.descricao || 'Sem descrição')}</span>${nm ? `<span class="c"><i style="background:${esc(catColor(e.categoriaId))}"></i>${esc(nm)}</span>` : ''}</span>
      <span class="h">${ic('clock')}${esc(e.inicio)} – ${esc(e.fim)}${virou ? ' (+1)' : ''}${e.pausaMin ? ` · ${ic('coffee')}${fmtH(e.pausaMin)}` : ''}</span>
      <span class="m">${fmtH(entryMinutes(e))}</span>${comReiv ? chipReiv(e) : ''}
    </div>${openId === e.id && draft ? editHTML(draft, false) : ''}`;
}
function editHTML(d, isNew) {
  const cats = data.settings.categorias || [];
  const min = entryMinutes(d), conf = data.entries.filter((x) => x.id !== d.id && d.data && d.inicio && d.fim && overlaps(x, d));
  return `<div class="edit" data-edit="${isNew ? 'new' : esc(d.id)}">
    <div class="f w2"><label>Descrição</label><input class="line" aria-label="Descrição" data-k="descricao" value="${esc(d.descricao || '')}" list="descs" autocomplete="off" placeholder="Ex.: fechamento cliente X"></div>
    <div class="f w2"><label>Atividade</label><select class="line" aria-label="Atividade" data-k="categoriaId"><option value="">Sem atividade</option>${cats.map((c) => `<option value="${esc(c.id)}" ${c.id === d.categoriaId ? 'selected' : ''}>${esc(c.nome)}</option>`).join('')}</select></div>
    <div class="f"><label>Data</label><input class="line" aria-label="Data" type="date" data-k="data" value="${esc(d.data)}"></div>
    <div class="f"><label>Início</label><input class="line" aria-label="Início" type="time" data-k="inicio" value="${esc(d.inicio)}"></div>
    <div class="f"><label>Fim</label><input class="line" aria-label="Fim" type="time" data-k="fim" value="${esc(d.fim)}"></div>
    <div class="f"><label>Pausa (min)</label><input class="line" aria-label="Pausa (min)" type="number" min="0" step="5" inputmode="numeric" data-k="pausaMin" value="${esc(d.pausaMin || 0)}"></div>
    <div class="ft">
      <span class="info"><b>${fmtH(min)}</b>${conf.length ? ` · <span class="warn">sobrepõe ${conf.map((c) => `${esc(c.inicio)}–${esc(c.fim)}`).join(', ')}</span>` : ''}${isNew ? '' : ' · salvo automaticamente'}</span>
      ${isNew ? `<button class="btn" data-x="cancel">${ic('x')}Cancelar</button><button class="btn pri" data-x="save">${ic('plus')}Adicionar</button>`
        : `<button class="btn dan" data-x="del">${ic('trash')}Excluir</button><button class="btn" data-x="again">${ic('play')}Continuar agora</button><button class="btn pri" data-x="close">${ic('check')}Pronto</button>`}
    </div></div>`;
}
function editPeriodoHTML(d) {
  const cats = data.settings.categorias || [], ps = partesPeriodo(d, data.settings);
  return `<div class="edit" data-edit="${esc(d.id)}">
    <div class="f w2"><label>Descrição</label><input class="line" aria-label="Descrição" data-k="descricao" value="${esc(d.descricao || '')}" placeholder="Ex.: horas extras do 1º semestre"></div>
    <div class="f w2"><label>Atividade</label><select class="line" aria-label="Atividade" data-k="categoriaId"><option value="">Sem atividade</option>${cats.map((c) => `<option value="${esc(c.id)}" ${c.id === d.categoriaId ? 'selected' : ''}>${esc(c.nome)}</option>`).join('')}</select></div>
    <div class="f"><label>De</label><input class="line" aria-label="De" type="date" data-k="data" value="${esc(d.data)}"></div>
    <div class="f"><label>Até</label><input class="line" aria-label="Até" type="date" data-k="ate" value="${esc(d.ate)}"></div>
    <div class="f"><label>Total de horas</label><input class="line" aria-label="Total de horas" data-k="horas" inputmode="decimal" value="${esc(minParaTxt(d.minutos || 0))}" placeholder="Ex.: 100 ou 12:30"></div>
    <div class="ft">
      <span class="info"><b>${fmtH(d.minutos || 0)}</b> divididas em ${ps.length} ${ps.length === 1 ? 'mês' : 'meses'} · salvo automaticamente</span>
      <button class="btn dan" data-x="del">${ic('trash')}Excluir o lançamento</button><button class="btn pri" data-x="close">${ic('check')}Pronto</button>
    </div></div>`;
}
const fechar = () => { const a = document.activeElement; if (a?.closest?.('.edit')) a.blur(); openId = null; draft = null; renderAll(); };
// Marca/desmarca um registro (ou o lançamento de período inteiro) como reivindicado.
async function alternarReiv(id) {
  const c = brutos.find((y) => y.id === id); if (!c) return;
  const novo = { ...c, reivindicado: reivindicado(c) ? '' : hojeISO() };
  if (draft?.id === id) draft.reivindicado = novo.reivindicado;
  await store.saveEntry(novo); navigator.vibrate?.(10);
  toast(novo.reivindicado ? `Marcado como reivindicado${c.tipo === 'periodo' ? ' (o lançamento inteiro)' : ''}` : 'Voltou para pendente', 'Desfazer', () => store.saveEntry(c));
}
// Marca todos os pendentes do período aberto no Histórico de uma vez.
async function reivindicarPeriodo() {
  const [ini, fim] = periodRange(per.mode, per.ref);
  const ids = new Set(rangeSummary(data.entries, ini, fim, data.settings).list.filter((e) => !reivindicado(e)).map((e) => e.origem || e.id));
  const antes = brutos.filter((e) => ids.has(e.id)); if (!antes.length) return;
  const h = hojeISO(); await store.saveMany(antes.map((e) => ({ ...e, reivindicado: h })));
  toast(`${antes.length} ${antes.length === 1 ? 'registro reivindicado' : 'registros reivindicados'}`, 'Desfazer', () => store.saveMany(antes));
}
async function onListClick(e) {
  const rv = e.target.closest('[data-reiv]'); if (rv) { e.stopPropagation(); return alternarReiv(rv.dataset.reiv); }
  const x = e.target.closest('[data-x]');
  if (x) {
    const act = x.dataset.x;
    if (act === 'cancel' || act === 'close') return fechar();
    if (act === 'del') { const c = brutos.find((y) => y.id === draft.id); openId = null; draft = null; if (!c) return renderAll();
      await store.deleteEntry(c.id); toast('Registro excluído', 'Desfazer', () => store.saveEntry(c)); return; }
    if (act === 'again') { if (parando) return; const d = draft; openId = null; draft = null; if (data.ponto) await parar(); await iniciar(d.descricao, d.categoriaId); setTab('reg'); return; }
  }
  const nd = e.target.closest('[data-novo]'); if (nd) return abrirNovo(nd.dataset.novo);
  const row = e.target.closest('.row[data-id]');
  if (row && !e.target.closest('.edit')) {
    const id = row.dataset.id;
    const v = data.entries.find((y) => y.id === id);
    if (openId === id) { openId = null; draft = null; } else { openId = id; draft = v?.origem ? { ...brutos.find((y) => y.id === v.origem) } : { ...v }; }
    renderAll();
  }
}
function bindList(el) {
  el.addEventListener('click', onListClick);
  el.addEventListener('keydown', (e) => { if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('.row[data-id], tr[data-m]')) { e.preventDefault(); e.target.click(); }
    if (e.key === 'Escape' && openId) fechar(); });
  el.addEventListener('input', (e) => { const k = e.target.dataset.k; if (!k || !draft || !e.target.closest('.edit')) return;
    if (k === 'horas') draft.minutos = horasParaMin(e.target.value); else draft[k] = k === 'pausaMin' ? Number(e.target.value) || 0 : e.target.value;
    const b = e.target.closest('.edit').querySelector('.info b'); if (b) b.textContent = fmtH(entryMinutes(draft)); });
  el.addEventListener('change', async (e) => {
    if (!e.target.dataset.k || !draft || openId === 'new' || !e.target.closest('.edit')) return;
    if (draft.tipo === 'periodo') {
      if (!draft.data || !draft.ate || draft.ate < draft.data) return toast('A data final precisa ser depois da inicial.');
      if (!draft.minutos) return toast('Informe o total de horas, ex.: 100 ou 12:30.');
      openId = `${draft.id}~${partesPeriodo(draft, data.settings)[0]?.k}`; await store.saveEntry(draft); renderAll(); return;
    }
    if (!draft.data || !draft.inicio || !draft.fim || !entryMinutes(draft)) return toast('O fim precisa ser depois do início.');
    await store.saveEntry(draft);
  });
}

/* ---------- Aba Histórico ---------- */
function perLabel() {
  const [ini, fim] = periodRange(per.mode, per.ref), a = parseISO(ini), b = parseISO(fim);
  if (per.mode === 'ano') return String(a.getFullYear());
  if (per.mode === 'mes') return `${cap(MESES[a.getMonth()])} de ${a.getFullYear()}`;
  const f = (d) => `${d.getDate()} ${MESES[d.getMonth()].slice(0, 3)}`;
  return `${f(a)} – ${f(b)} ${b.getFullYear()}`;
}
function perCurto() {
  const a = parseISO(periodRange(per.mode, per.ref)[0]);
  return per.mode === 'ano' ? `em ${a.getFullYear()}` : per.mode === 'mes' ? `em ${MESES[a.getMonth()]}` : 'na semana';
}
function renderHist(soLista) {
  const s = data.settings, [ini, fim] = periodRange(per.mode, per.ref), r = rangeSummary(data.entries, ini, fim, s);
  const ql = q.toLowerCase();
  const nReg = r.list.length, tile = (n, v, l, cls = '', t = '') => `<div class="kp ${cls}"${t ? ` title="${esc(t)}"` : ''}>${bolha(n)}<span><b>${v}</b><small>${l}</small></span></div>`;
  const extraMini = tile('calCheck', r.diasTrabalhados, r.diasTrabalhados === 1 ? 'dia com horas' : 'dias com horas') + tile('list', nReg, nReg === 1 ? 'registro' : 'registros')
    + (s.heRemunerada && s.valorHora ? tile('coins', fmtBRL(r.valorExtra), 'valor das extras', 'din', `${s.pctHE}% em dias úteis · ${s.pctHEFolga}% em folgas`) : '');
  let corpo = '';
  const cj = !!s.controleJornada;
  const tdPend = (m) => { const p = m.extraMin - m.reivMin; return `<td class="${p ? 'pd' : 'ok'}">${!m.extraMin ? '—' : p ? fmtH(p) : ic('flagCheck')}</td>`; };
  // Reivindicação: quanto das horas extras do período já foi cobrado e quanto falta.
  const nPend = r.list.filter((e) => !reivindicado(e)).length;
  const reivBloco = r.extraMin || r.nReiv ? `<div class="reiv">
      <div class="reiv-t">${bolha('flag')}<div><b>Reivindicação das horas extras</b><small>${r.pendMin ? `${fmtH(r.pendMin)} ainda ${r.pendMin === r.extraMin ? 'pendentes' : 'pendentes de ' + fmtH(r.extraMin)}` : 'Tudo reivindicado neste período'}</small></div></div>
      <div class="reiv-bar" aria-hidden="true"><i style="width:${r.extraMin ? (r.reivMin / r.extraMin) * 100 : 0}%"></i></div>
      <div class="reiv-n"><span class="ok">${ic('flagCheck')}<b>${fmtH(r.reivMin)}</b> reivindicadas</span><span class="pd">${ic('hourglass')}<b>${fmtH(r.pendMin)}</b> pendentes</span>
      ${nPend ? `<button class="btn" id="reivTudo">${ic('flagCheck')}${nPend === 1 ? 'Marcar o pendente' : `Marcar os ${nPend} pendentes`}</button>` : ''}</div>
    </div>` : '';
  if (per.mode === 'ano' && !cj) {
    corpo = `<table class="months"><thead><tr><th>Mês</th><th>Dias</th><th class="hide-m">Dias úteis</th><th class="hide-m">Folgas</th><th>Horas extras</th><th>Pendentes</th></tr></thead><tbody>
      ${Object.entries(r.meses).map(([mk, m]) => { const mm = Number(mk.slice(5)) - 1, ds = Object.entries(r.dias).filter(([k]) => k.startsWith(mk));
        const ut = ds.filter(([, d]) => !d.folga).reduce((a, [, d]) => a + d.total, 0);
        return `<tr data-m="${mk}" tabindex="0" title="Abrir este mês" class="${m.totalMin ? '' : 'zero'}"><td>${cap(MESES[mm])}</td><td>${m.dias}</td><td class="hide-m">${fmtH(ut)}</td><td class="hide-m">${fmtH(m.totalMin - ut)}</td><td class="${m.totalMin ? 'x' : ''}">${m.totalMin ? fmtH(m.totalMin) : '—'}</td>${tdPend(m)}</tr>`; }).join('')}
      </tbody></table>`;
  } else if (per.mode === 'ano') {
    corpo = `<table class="months"><thead><tr><th>Mês</th><th class="hide-m">Dias</th><th>Horas</th><th class="hide-m">Previsto</th><th>Extra</th><th>Pendentes</th></tr></thead><tbody>
      ${Object.entries(r.meses).map(([mk, m]) => { const mm = Number(mk.slice(5)) - 1;
        return `<tr data-m="${mk}" tabindex="0" title="Abrir este mês" class="${m.totalMin ? '' : 'zero'}"><td>${cap(MESES[mm])}</td><td class="hide-m">${m.dias}</td><td>${fmtH(m.totalMin)}</td><td class="hide-m">${fmtH(m.esperadoMin)}</td><td class="${m.extraMin ? 'x' : ''}">${m.extraMin ? '+' + fmtH(m.extraMin) : '—'}</td>${tdPend(m)}</tr>`; }).join('')}
      </tbody></table>`;
  } else {
    let list = r.list;
    if (filtroReiv !== 'todos') list = list.filter((e) => reivindicado(e) === (filtroReiv === 'reiv'));
    if (ql) list = list.filter((e) => (e.descricao || '').toLowerCase().includes(ql) || catName(e.categoriaId).toLowerCase().includes(ql));
    const byDay = {}; list.forEach((e) => (byDay[e.data] ||= []).push(e));
    const dias = Object.keys(byDay).sort().reverse();
    corpo = `<div class="lbar"><label class="busca">${ic('search')}<input class="line search" id="q" type="search" placeholder="Buscar descrição ou atividade" value="${esc(q)}"></label>
      <div class="seg fr" role="group" aria-label="Mostrar">${[['todos', 'Todos', 'list'], ['pend', 'Pendentes', 'hourglass'], ['reiv', 'Reivindicados', 'flagCheck']].map(([k, l, n]) => `<button data-fr="${k}" aria-pressed="${filtroReiv === k}">${ic(n)}${l}</button>`).join('')}</div></div>`;
    const lista = (dias.length ? dias.map((iso) => { const d = r.dias[iso] || { total: 0, esperado: expectedMin(iso, s), extra: 0 };
        const falta = cj && iso < hojeISO() && d.total < d.esperado ? d.esperado - d.total : 0;
        return `<section class="day"><div class="dh"><span class="n">${esc(dayLabel(iso))}</span><span class="j">${esc(cj ? jornadaTxt(iso) : holidayName(iso, s) || '')}</span>
          ${cj && d.extra ? `<span class="x">+${fmtH(d.extra)} extra</span>` : ''}${falta ? `<span class="mi">−${fmtH(falta)}</span>` : ''}<span class="tt pill">${fmtH(d.total)}</span><button class="dadd" data-novo="${iso}" title="Adicionar horário neste dia" aria-label="Adicionar horário neste dia">${ic('plus')}</button></div>
          <div class="rows">${byDay[iso].map((e) => rowHTML(e, true)).join('')}</div></section>`; }).join('')
      : vazio(ql ? 'Nada encontrado nesta busca.' : filtroReiv === 'pend' && r.list.length ? 'Nada pendente neste período.' : filtroReiv === 'reiv' && r.list.length ? 'Nada reivindicado ainda neste período.' : 'Nenhum registro neste período.', ql ? 'search' : filtroReiv === 'todos' ? 'cal' : 'flag'));
    if (soLista) { $('#lista').innerHTML = lista; return; } // buscando: o campo não é refeito a cada letra
    corpo += `<div id="lista">${lista}</div>`;
  }
  $('#vHist').innerHTML = `
    <div class="hbar">
      <div class="seg" role="group" aria-label="Período">${[['semana', 'Semana'], ['mes', 'Mês'], ['ano', 'Ano']].map(([k, l]) => `<button data-mode="${k}" aria-pressed="${per.mode === k}">${l}</button>`).join('')}</div>
      <div class="nav"><button class="icon" id="prev" aria-label="Anterior">${I.left}</button><span class="lbl">${perLabel()}</span><button class="icon" id="next" aria-label="Próximo">${I.right}</button>${hojeISO() < ini || hojeISO() > fim ? `<button class="btn voltar" id="voltarHoje" title="Voltar para o período atual">${ic('undo')}Hoje</button>` : ''}</div>
      <div class="hact"><button class="btn pri" id="addH">${ic('plus')}Adicionar</button><button class="btn" id="exp">${ic('file')}Exportar PDF</button></div>
    </div>
    <div class="resumo">${cj ? `
      <div class="stat">${bolha('clock', 'g')}<div><div class="l">Trabalhadas ${esc(perCurto())}</div><div class="v">${fmtH(r.totalMin)}</div></div></div>
      <div class="kps">${tile('cal', fmtH(r.esperadoMin), 'previstas')}${tile('bolt', fmtH(r.extraMin), 'extras', 'xt')}${tile('scale', `${r.saldoMin > 0 ? '+' : r.saldoMin < 0 ? '−' : ''}${fmtH(Math.abs(r.saldoMin))}`, 'saldo', r.saldoMin < 0 ? 'neg' : '')}${extraMini}</div>` : `
      <div class="stat x">${bolha('bolt', 'g x')}<div><div class="l">Horas extras ${esc(perCurto())}</div><div class="v">${fmtH(r.extraMin)}</div></div></div>
      <div class="kps">${tile('briefcase', fmtH(r.extraUtilMin), 'em dias úteis')}${tile('umbrella', fmtH(r.extraFolgaMin), 'em folgas e feriados')}${extraMini}</div>`}
    </div>
    ${reivBloco}
    ${porAtividade(r)}
    ${corpo}`;
  $('#vHist').querySelectorAll('[data-mode]').forEach((b) => b.onclick = () => { entrada = true; per.mode = b.dataset.mode; prefs.per = per.mode; savePrefs(); fechar(); });
  $('#prev').onclick = () => { entrada = true; per.ref = shiftPeriod(per.mode, per.ref, -1); fechar(); };
  $('#next').onclick = () => { entrada = true; per.ref = shiftPeriod(per.mode, per.ref, 1); fechar(); };
  if ($('#voltarHoje')) $('#voltarHoje').onclick = () => { entrada = true; per.ref = hojeISO(); fechar(); };
  $('#exp').onclick = exportar;
  const rt = $('#reivTudo'); if (rt) rt.onclick = reivindicarPeriodo;
  $('#vHist').querySelectorAll('[data-fr]').forEach((b) => b.onclick = () => { filtroReiv = b.dataset.fr; prefs.filtroReiv = filtroReiv; savePrefs(); renderHist(); });
  const pd = $('#pa'); if (pd) pd.ontoggle = () => { prefs.paAberto = pd.open; savePrefs(); };
  $('#addH').onclick = () => { const [a, b] = periodRange(per.mode, per.ref), h = hojeISO(); abrirNovo(h >= a && h <= b ? h : a); };
  $('#vHist').querySelectorAll('tr[data-m]').forEach((tr) => tr.onclick = () => { per = { mode: 'mes', ref: tr.dataset.m + '-01' }; prefs.per = 'mes'; savePrefs(); renderHist(); });
  const qi = $('#q'); if (qi) qi.oninput = () => { q = qi.value; renderHist(true); };
}
function porAtividade(r) {
  if (!r.list.length) return '';
  const pa = {}; for (const e of r.list) { const k = e.categoriaId || ''; pa[k] = (pa[k] || 0) + entryMinutes(e); }
  const ord = Object.entries(pa).sort((a, b) => b[1] - a[1]), max = Math.max(...Object.values(pa)), tot = r.totalMin || 1;
  return `<details class="pa" id="pa" ${prefs.paAberto ? 'open' : ''}><summary><span>${ic('pie')}Por atividade</span><span class="pa-mix" aria-hidden="true">${ord.map(([k, m]) => `<i style="width:${(m / tot) * 100}%;background:${esc(catColor(k))}"></i>`).join('')}</span>${I.down}</summary>${ord.map(([k, m]) =>
    `<div class="pa-r"><span class="pa-n"><i style="background:${esc(catColor(k))}"></i>${esc(catName(k) || 'Sem atividade')}</span><span class="pa-b"><i style="width:${(m / max) * 100}%;background:${esc(catColor(k))}"></i></span><span class="pa-v">${fmtH(m)}</span><span class="pa-p">${Math.round((m / tot) * 100)}%</span></div>`).join('')}</details>`;
}
function exportar() {
  const [ini, fim] = periodRange(per.mode, per.ref);
  const quem = (data.settings.nome || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const nome = (quem ? quem + '-' : '') + (per.mode === 'ano' ? `relatorio-horas-${ini.slice(0, 4)}` : per.mode === 'mes' ? `relatorio-horas-${ini.slice(0, 7)}` : `relatorio-horas-semana-${ini}`);
  download(`${nome}.pdf`, reportPDF(data.entries, ini, fim, data.settings, perLabel()), 'application/pdf');
}

/* ---------- Aba Anotações (js/notas.js) ---------- */
const notas = createNotas({
  el: $('#vNotas'), dados: () => ({ notas: data.notas, settings: data.settings, brutos }), store: () => store, esc, ic, vazio, minParaTxt, toast,
  lancar: (n) => { const h = hojeISO(); abrirNovo(n.data && n.data <= h ? n.data : h, 'horario', n); },
  iniciar: async (n) => { if (data.ponto) await parar(); setTab('reg'); await iniciar(n.texto.replace(/\s+/g, ' ').slice(0, 200), n.categoriaId); },
  festejar: () => mundo?.reagir('comemora'),
});

/* ---------- Pop-up: adicionar horário ---------- */
let nv = null;
// nota: anotação de onde vieram as horas (preenche o pop-up e é marcada como feita ao salvar).
function abrirNovo(iso = hojeISO(), modo = 'horario', nota = null) {
  const ts = turnosDoDia(parseISO(iso).getDay(), data.settings);
  // Sugere começar onde o último registro do dia terminou (lançamentos de período não têm horário: ficam de fora).
  const ult = data.entries.filter((e) => e.data === iso && !e.origem && e.minutos == null).sort((a, b) => b.fim.localeCompare(a.fim))[0];
  const inicio = ult?.fim || ts[0]?.inicio || '08:00';
  let fim = iso === hojeISO() && nowHM() > inicio ? nowHM() : ts.find((t) => t.fim > inicio)?.fim || '17:00';
  // Nunca sugerir um fim antes do início (virava "20h00, termina no dia seguinte"): sugere 1 hora depois.
  if (fim <= inicio) { const m = Math.min(hm2min(inicio) + 60, 23 * 60 + 59); fim = `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`; }
  if (nota?.minutos) { const m = (hm2min(inicio) + Math.min(nota.minutos, 1439)) % 1440; fim = `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`; }
  const y = new Date().getFullYear();
  nv = { id: newId(), data: iso, inicio, fim, pausaMin: 0, categoriaId: prefs.catId || '', descricao: '', modo, pde: nv?.pde || `${y}-01-01`, pate: nv?.pate || `${y}-06-30`, horas: '' };
  if (nota) Object.assign(nv, { notaId: nota.id, descricao: nota.texto.replace(/\s+/g, ' ').slice(0, 200), categoriaId: nota.categoriaId || '', horas: nota.minutos ? minParaTxt(nota.minutos) : '' });
  drawNovo(); const d = $('#dlgNovo'); if (!d.open) d.showModal();
}
function nvInfo() {
  const min = entryMinutes(nv), conf = data.entries.filter((x) => nv.data && nv.inicio && nv.fim && overlaps(x, nv));
  return `<b>${min ? fmtH(min) : '0h00'}</b> trabalhadas${hm2min(nv.fim) < hm2min(nv.inicio) ? ' (termina no dia seguinte)' : ''}${conf.length ? `<br><span class="warn">Atenção: coincide com ${conf.map((c) => `${esc(c.inicio)}–${esc(c.fim)}`).join(', ')}</span>` : ''}`;
}
// Presets de período para o lançamento de um total de horas.
function presetsPeriodo() {
  const d = new Date(), y = d.getFullYear(), m = d.getMonth(), ult = (yy, mm) => toISO(new Date(yy, mm + 1, 0));
  const pm = new Date(y, m - 1, 1);
  return [['Este mês', toISO(new Date(y, m, 1)), ult(y, m)], ['Mês passado', toISO(pm), ult(pm.getFullYear(), pm.getMonth())],
    ['1º semestre', `${y}-01-01`, `${y}-06-30`], ['2º semestre', `${y}-07-01`, `${y}-12-31`], [`Ano de ${y}`, `${y}-01-01`, `${y}-12-31`], [`Ano de ${y - 1}`, `${y - 1}-01-01`, `${y - 1}-12-31`]];
}
function nvPeriodoInfo() {
  const min = horasParaMin(nv.horas);
  if (!nv.pde || !nv.pate || nv.pate < nv.pde) return '<span class="warn">A data final precisa ser depois da inicial.</span>';
  const ps = partesPeriodo({ data: nv.pde, ate: nv.pate, minutos: min }, data.settings);
  if (!min) return `Período com ${ps.length} ${ps.length === 1 ? 'mês' : 'meses'}. Digite o total, ex.: 100 ou 12:30.`;
  return `<b>${fmtH(min)}</b> divididas em ${ps.length} ${ps.length === 1 ? 'mês' : 'meses'}, conforme os dias úteis de cada um:<br><small>${ps.map((p) => `${MESES[Number(p.k.slice(5)) - 1].slice(0, 3)}${ps.some((q) => q.k.slice(0, 4) !== p.k.slice(0, 4)) ? '/' + p.k.slice(2, 4) : ''} ${fmtH(p.minutos)}`).join(' · ')}</small>`;
}
function drawNovo() {
  const h = hojeISO(), ontem = toISO(new Date(Date.now() - 864e5)), per = nv.modo === 'periodo';
  const modos = `<div class="seg nvmodo" role="tablist"><button data-modo="horario" aria-pressed="${!per}">${ic('clock')}Um horário</button><button data-modo="periodo" aria-pressed="${per}">${ic('calRange')}Total de um período</button></div>`;
  if (per) {
    pintar('#dlgNovo', nv.modo, `
    <div class="dlg-h"><h2 id="nvTit">Lançar horas de um período</h2><button class="icon" data-close aria-label="Fechar">${I.x}</button></div>
    <div class="dlg-b nv">${modos}
      <div class="step"><span>1</span>Qual período?</div>
      <div class="chips">${presetsPeriodo().map(([l, a, b]) => `<button class="chip" data-pp="${a}|${b}" aria-pressed="${nv.pde === a && nv.pate === b}">${l}</button>`).join('')}</div>
      <div class="times"><div class="f"><label for="nvDe">${ic('cal')}De</label><input class="line" id="nvDe" type="date" data-n="pde" value="${esc(nv.pde)}"></div>
        <div class="f"><label for="nvAte">${ic('calCheck')}Até</label><input class="line" id="nvAte" type="date" data-n="pate" value="${esc(nv.pate)}"></div></div>
      <div class="step"><span>2</span>Quantas horas no total?</div>
      <div class="times"><div class="f"><label for="nvHoras">${ic('clock')}Total de horas</label><input class="line big" id="nvHoras" data-n="horas" inputmode="decimal" value="${esc(nv.horas)}" placeholder="Ex.: 100 ou 12:30"></div></div>
      <p class="nvinfo" id="nvInfo">${nvPeriodoInfo()}</p>
      <div class="step"><span>3</span>O que foi feito?</div>
      <div class="acts" id="nvCats">${actChips(nv.categoriaId)}</div>
      <input class="line" data-n="descricao" value="${esc(nv.descricao)}" placeholder="Descrição (opcional), ex.: horas extras do 1º semestre" style="margin-top:10px">
    </div>
    <div class="dlg-f"><button class="btn" data-close>Cancelar</button><button class="btn pri" id="nvSalvar">${ic('check')}Lançar horas</button></div>`);
    return;
  }
  pintar('#dlgNovo', nv.modo, `
    <div class="dlg-h"><h2 id="nvTit">Adicionar horário</h2><button class="icon" data-close aria-label="Fechar">${I.x}</button></div>
    <div class="dlg-b nv">${modos}
      <div class="step"><span>1</span>Qual dia?</div>
      <div class="chips"><button class="chip" data-dia="${h}" aria-pressed="${nv.data === h}">${ic('sun')}Hoje</button><button class="chip" data-dia="${ontem}" aria-pressed="${nv.data === ontem}">${ic('undo')}Ontem</button>
        <input class="line dia" type="date" data-n="data" value="${esc(nv.data)}" aria-label="Outro dia"></div>
      <div class="step"><span>2</span>Que horas?</div>
      <div class="times">
        <div class="f"><label for="nvIni">${ic('play')}Começou</label><input class="line big" id="nvIni" type="time" data-n="inicio" value="${esc(nv.inicio)}"></div>
        <div class="f"><label for="nvFim">${ic('stop')}Terminou</label><input class="line big" id="nvFim" type="time" data-n="fim" value="${esc(nv.fim)}"></div>
        <div class="f"><label for="nvPau">${ic('coffee')}Pausa (min)</label><input class="line big" id="nvPau" type="number" min="0" step="5" inputmode="numeric" data-n="pausaMin" value="${esc(nv.pausaMin || 0)}"></div>
      </div>
      <p class="nvinfo" id="nvInfo">${nvInfo()}</p>
      <div class="step"><span>3</span>O que foi feito?</div>
      <div class="acts" id="nvCats">${actChips(nv.categoriaId)}</div>
      <input class="line" data-n="descricao" value="${esc(nv.descricao)}" list="descs" autocomplete="off" aria-label="Descrição" placeholder="Descrição (opcional), ex.: fechamento cliente X" style="margin-top:10px">
    </div>
    <div class="dlg-f"><button class="btn" data-close>Cancelar</button><button class="btn pri" id="nvSalvar">${ic('plus')}Adicionar horário</button></div>`);
}
function bindNovo() {
  const d = $('#dlgNovo');
  d.addEventListener('click', async (e) => {
    if (cliqueFora(e, d) || e.target.closest('[data-close]')) return d.close();
    const dia = e.target.closest('[data-dia]'); if (dia) { nv.data = dia.dataset.dia; return drawNovo(); }
    const md = e.target.closest('[data-modo]'); if (md) { nv.modo = md.dataset.modo; return drawNovo(); }
    const pp = e.target.closest('[data-pp]'); if (pp) { [nv.pde, nv.pate] = pp.dataset.pp.split('|'); return drawNovo(); }
    if (e.target.closest('[data-nova]')) return abrirAtv(null, (c) => { nv.categoriaId = c.id; drawNovo(); });
    const c = e.target.closest('[data-cat]'); if (c) { nv.categoriaId = nv.categoriaId === c.dataset.cat ? '' : c.dataset.cat; return drawNovo(); }
    if (e.target.closest('#nvSalvar') && nv.modo === 'periodo') {
      const min = horasParaMin(nv.horas);
      if (!nv.pde || !nv.pate || nv.pate < nv.pde) return toast('A data final precisa ser depois da inicial.');
      if (!min) return toast('Informe o total de horas, ex.: 100 ou 12:30.');
      const s = { id: nv.id, tipo: 'periodo', data: nv.pde, ate: nv.pate, minutos: min, inicio: '—', fim: '—', pausaMin: 0, categoriaId: nv.categoriaId, descricao: nv.descricao };
      const desligar = nv.notaId ? notas.lancada(nv.notaId, s.id) : null;
      await store.saveEntry(s); d.close(); mundo?.reagir('comemora'); mundo?.falar('Anotado!');
      toast(`Lançado: ${fmtH(min)} de ${brData(s.data)} a ${brData(s.ate)}`, 'Desfazer', () => { desligar?.(); return store.deleteEntry(s.id); }); return;
    }
    if (e.target.closest('#nvSalvar')) {
      if (!nv.data || !nv.inicio || !nv.fim || !entryMinutes(nv)) return toast('Informe quando começou e quando terminou.');
      const s = nv, desligar = s.notaId ? notas.lancada(s.notaId, s.id) : null; novoId = s.id; await store.saveEntry(s); if (s.doCronometro) await store.savePonto(null); d.close();
      mundo?.reagir('comemora'); mundo?.falar('Anotado!');
      toast(`Adicionado: ${fmtH(entryMinutes(s))}${s.data !== hojeISO() ? ` em ${br(s.data)}` : ''}`, 'Desfazer', () => { desligar?.(); return store.deleteEntry(s.id); });
    }
  });
  d.addEventListener('input', (e) => { const k = e.target.dataset.n; if (!k) return;
    nv[k] = k === 'pausaMin' ? Number(e.target.value) || 0 : e.target.value;
    if (k === 'data') d.querySelectorAll('[data-dia]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.dia === nv.data));
    if (k === 'pde' || k === 'pate') d.querySelectorAll('[data-pp]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.pp === `${nv.pde}|${nv.pate}`));
    $('#nvInfo').innerHTML = nv.modo === 'periodo' ? nvPeriodoInfo() : nvInfo(); });
  d.addEventListener('change', (e) => { if (e.target.dataset.n !== 'descricao' || nv.categoriaId) return;
    const c = catDaDescricao(nv.descricao.trim()); if (c) { nv.categoriaId = c; $('#nvCats').innerHTML = actChips(c); } });
  d.addEventListener('keydown', (e) => { if (e.key === 'Enter' && e.target.matches('input')) { e.preventDefault(); $('#nvSalvar').click(); } });
}

/* ---------- Pop-up: criar / editar atividade ---------- */
let atv = null, atvCb = null;
function abrirAtv(id, cb) {
  const c = id ? catById(data.settings, id) : null;
  atv = c ? { ...c } : { id: null, nome: '', cor: CORES[(data.settings.categorias || []).length % CORES.length] }; atvCb = cb || null;
  drawAtv(); const d = $('#dlgAtv'); if (!d.open) d.showModal(); $('#atNome').focus();
}
function drawAtv() {
  const uso = atv.id ? data.entries.filter((e) => e.categoriaId === atv.id) : [];
  pintar('#dlgAtv', 'atv', `
    <div class="dlg-h"><h2 id="atTit">${atv.id ? 'Editar atividade' : 'Nova atividade'}</h2><button class="icon" data-close aria-label="Fechar">${I.x}</button></div>
    <div class="dlg-b">
      <div class="f"><label for="atNome">Nome da atividade ou cliente</label><input class="line big" id="atNome" value="${esc(atv.nome)}" placeholder="Ex.: Folha de pagamento, Cliente Silva"></div>
      <label class="lbl2">Cor</label>
      <div class="pal">${CORES.map((c) => `<button class="sw" data-cor="${c}" style="background:${c}" aria-label="Cor ${c}" aria-pressed="${c === atv.cor}"></button>`).join('')}</div>
      <p class="note">Prévia: <span class="act" style="pointer-events:none"><i style="background:${esc(atv.cor)}"></i><span id="atPrev">${esc(atv.nome || 'Nova atividade')}</span></span>${atv.id ? ` · usada em ${uso.length} registro${uso.length === 1 ? '' : 's'}` : ''}</p>
    </div>
    <div class="dlg-f">${atv.id ? `<button class="btn dan" id="atDel" style="margin-right:auto">${ic('trash')}Excluir</button>` : ''}<button class="btn" data-close>Cancelar</button><button class="btn pri" id="atSalvar">${ic(atv.id ? 'check' : 'plus')}${atv.id ? 'Salvar' : 'Criar atividade'}</button></div>`);
}
function bindAtv() {
  const d = $('#dlgAtv');
  d.addEventListener('click', async (e) => {
    if (cliqueFora(e, d) || e.target.closest('[data-close]')) return d.close();
    const sw = e.target.closest('[data-cor]'); if (sw) { atv.nome = $('#atNome').value; atv.cor = sw.dataset.cor; drawAtv(); return; }
    if (e.target.closest('#atDel')) {
      const antes = data.settings; await store.saveSettings({ ...antes, categorias: antes.categorias.filter((c) => c.id !== atv.id) }); d.close();
      if ($('#dlgAjustes').open) drawAjustes();
      toast('Atividade excluída', 'Desfazer', async () => { await store.saveSettings(antes); if ($('#dlgAjustes').open) drawAjustes(); }); return;
    }
    if (e.target.closest('#atSalvar')) salvarAtv();
  });
  d.addEventListener('input', (e) => { if (e.target.id === 'atNome') $('#atPrev').textContent = e.target.value || 'Nova atividade'; });
  d.addEventListener('keydown', (e) => { if (e.key === 'Enter' && e.target.id === 'atNome') { e.preventDefault(); salvarAtv(); } });
  async function salvarAtv() {
    const nome = $('#atNome').value.trim(); if (!nome) { $('#atNome').focus(); return toast('Dê um nome para a atividade.'); }
    const cats = data.settings.categorias || [];
    if (cats.some((c) => c.id !== atv.id && c.nome.toLowerCase() === nome.toLowerCase())) return toast('Já existe uma atividade com esse nome.');
    let c;
    if (atv.id) { c = { ...atv, nome }; await store.saveSettings({ ...data.settings, categorias: cats.map((x) => (x.id === c.id ? c : x)) }); }
    else { c = { id: newId(), nome, cor: atv.cor }; await store.saveSettings({ ...data.settings, categorias: [...cats, c] }); }
    const editou = !!atv.id; d.close(); if ($('#dlgAjustes').open) drawAjustes();
    toast(editou ? 'Atividade atualizada' : `Atividade "${nome}" criada`); atvCb?.(c);
  }
}

/* ---------- Pop-up de ajustes ---------- */
let aj = null, ajTab = 'horario', ajPet = 1;
const petEd = () => (ajPet === 2 ? petCfg2() : petCfg()), saveEd = (patch) => (ajPet === 2 ? savePet2(patch) : savePet(patch));
function abrirAjustes(sec = data.settings.nome ? 'horario' : 'perfil') {
  const s = data.settings;
  aj = { turnos: (s.turnos || []).map((t) => ({ ...t, dias: [...(t.dias || [])] })), nome: s.nome || '', heRemunerada: !!s.heRemunerada, controleJornada: !!s.controleJornada, valorHora: s.valorHora || '',
    pctHE: s.pctHE, pctHEFolga: s.pctHEFolga, fer: (s.feriadosExtras || []).map(br).join('\n') };
  ajTab = sec; drawAjustes();
  const d = $('#dlgAjustes'); if (!d.open) d.showModal();
}
function drawAjustes() {
  const s = data.settings, T = [['perfil', 'Perfil', 'user'], ['horario', 'Jornada', 'briefcase'], ['extra', 'Hora extra', 'bolt'], ['atividades', 'Atividades', 'tag'], ['bichinho', 'Bichinho', 'paw'], ['natal', 'Natal', 'tree'], ['dados', 'Dados', 'db']];
  let corpo = '';
  if (ajTab === 'perfil') {
    corpo = `<div class="f"><label for="ajNome">Nome de quem faz as horas</label><input class="line big" id="ajNome" data-a="nome" value="${esc(aj.nome)}" placeholder="Ex.: Ana Souza" autocomplete="name"></div>
      <p class="note">Aparece no topo da tela de registro e no cabeçalho do relatório em PDF.</p>`;
  } else if (ajTab === 'natal') {
    const c = natalCfg(), on = natal.ligado(), sw = (id, v, t, sub, dis = false) => `<button class="swt" id="${id}" role="switch" aria-checked="${v}"${dis ? ' disabled' : ''}><span class="swt-t"><b>${t}</b><small>${sub}</small></span><span class="swt-k" aria-hidden="true"></span></button>`;
    corpo = `<div class="natal-aj">
        <button class="btn pri natal-tocar" id="ajNatalTocar" ${on ? '' : 'disabled'}>${ic(natal.tocando ? 'stop' : 'bell')}${natal.tocando ? 'Parar a música' : 'Tocar músicas aleatórias'}</button>
        <p class="note" style="text-align:center;margin-top:6px">Os bichinhos param e cantam juntos. Também dá para tocar pelo sino lá em cima, ou escolher uma:</p>
        <div class="natal-musicas">${natal.MUSICAS.map((m) => `<button data-musica="${m.id}" aria-pressed="${natal.musica === m.id}" ${on ? '' : 'disabled'}>${ic(natal.musica === m.id ? 'stop' : 'play')}${esc(m.nome)}</button>`).join('')}</div>
        ${sw('swNatalSeq', on && c.sequencia, 'Uma música atrás da outra', 'Depois de cada música, sorteia a próxima até você parar.', !on)}
        <div class="f" style="margin-top:12px"><label>Fantasia dos bichinhos</label><div class="seg" id="natalAces"><button data-aces="gorro" aria-pressed="${c.acessorio !== 'rena'}">🎅 Gorro</button><button data-aces="rena" aria-pressed="${c.acessorio === 'rena'}">🦌 Rena</button></div></div>
        ${sw('swNatal', on, 'Clima de Natal', c.ligado == null ? `Liga sozinho de 1º de dezembro a 6 de janeiro${natalEpoca() ? ' (ligado agora)' : ''}.` : 'Você escolheu. A escolha vale só para este aparelho.')}
        ${sw('swNatalNeve', on && c.neve, 'Neve caindo', 'Flocos leves passando pela tela, sem atrapalhar os cliques.', !on)}
        ${sw('swNatalSons', on && c.sons, 'Efeitos sonoros', 'Guizos ao iniciar o cronômetro, sininhos ao salvar, na árvore e um sininho diferente para cada bicho.', !on)}
        ${c.ligado != null ? '<button class="btn" id="ajNatalAuto" style="margin-top:8px">Voltar ao automático (pela data)</button>' : ''}
        <p class="note">Ao lado da árvore tem um presente: a cada 3 horas chega um novo com uma surpresa. Nada disso mexe nos seus registros, e a música só toca quando você aperta para tocar.</p></div>`;
  } else if (ajTab === 'bichinho') {
    const p = petEd(), p1 = petCfg(), dois = petCfg2().ligado;
    const qual = `<div class="seg petqual" id="petQual"><button data-q="1" aria-pressed="${ajPet === 1}">${esc(p1.nome || 'Bichinho 1')}</button><button data-q="2" aria-pressed="${ajPet === 2}">${dois ? esc(petCfg2().nome || 'Bichinho 2') : '+ Segundo bichinho'}</button></div>`;
    if (ajPet === 2 && !dois) corpo = `${qual}<div class="petaj"><p class="note" style="text-align:center">Com dois bichinhos, eles brincam entre si quando você deixa a tela quieta: pega-pega, lutinha de brincadeira, pula-sela, cochilo lado a lado e muito mais.</p>
        <button class="btn pri" id="swPet2" style="margin:10px auto;display:flex">${ic('heart')}Adotar o segundo bichinho</button></div>`;
    else corpo = `${qual}<div class="petaj">
        <button class="petprev" id="petPrev" aria-label="Fazer carinho">${petSVG(p.tipo, p.cor, p.raca)}</button>
        <p class="note" style="text-align:center;margin:4px 0 14px">Clique no bichinho para fazer carinho. <button class="btn" id="abrirCant" style="margin:6px 0 0 6px">${ic('paw')}Abrir o cantinho</button></p>
        <div class="f"><label>Bicho</label><div class="pettipos">${PET_TIPOS.map(([k, l]) => `<button class="pettipo" data-pt="${k}" aria-pressed="${p.tipo === k}">${petSVG(k, p.cor)}<span>${l}</span></button>`).join('')}</div></div>
        ${p.tipo === 'cachorro' ? `<div class="f"><label>Raça</label><div class="racas">${PET_RACAS.map(([k, l, r]) => `<button class="raca" data-raca="${k}" aria-pressed="${(p.raca || 'classico') === k}">${petSVG('cachorro', r.cor || p.cor, k)}<span>${l}</span></button>`).join('')}</div><small class="note">Ao escolher uma raça, a cor muda para a dela. Dá para trocar a cor depois.</small></div>` : ''}
        <div class="f"><label>Cor</label><div class="pal">${p.tipo === 'gato' ? PET_GATOS.map(([c, l]) => `<button class="sw esp ${c}" data-pc="${c}" aria-pressed="${p.cor === c}" title="${l}" aria-label="${l}"></button>`).join('') : ''}${PET_CORES.map(([c, l]) => `<button class="sw" data-pc="${c}" style="background:${c}" aria-pressed="${p.cor === c}" title="${l}" aria-label="${l}"></button>`).join('')}</div>
          ${p.tipo === 'gato' ? '<small class="note">As duas primeiras são pelagens de gato: frajola (preto e branco) e gato preto de olhos amarelos.</small>' : ''}</div>
        <div class="f"><label for="petNome">Nome do bichinho</label><input class="line" id="petNome" value="${esc(p.nome)}" placeholder="Ex.: Paçoca" maxlength="24"></div>
        ${ajPet === 2 ? `<button class="swt" id="swPet2" role="switch" aria-checked="true"><span class="swt-t"><b>Ter dois bichinhos</b><small>Desligue para ficar só com ${esc(p1.nome || 'o primeiro')}.</small></span><span class="swt-k" aria-hidden="true"></span></button></div>` : `
        <button class="swt" id="swPet" role="switch" aria-checked="${p.ligado}"><span class="swt-t"><b>Mostrar o bichinho</b><small>Fica no canto da tela.</small></span><span class="swt-k" aria-hidden="true"></span></button>
        <button class="swt" id="swPetAndar" role="switch" aria-checked="${p.andar}"><span class="swt-t"><b>Passear pela tela</b><small>${p.tipo === 'passaro' ? 'Voa pela tela e pousa de vez em quando.' : 'Anda de um lado para o outro na parte de baixo e para de vez em quando.'}</small></span><span class="swt-k" aria-hidden="true"></span></button>
        <button class="swt" id="swPetSom" role="switch" aria-checked="${p.som}"><span class="swt-t"><b>Som ao fazer carinho</b><small>Um barulhinho de ${esc((PET_TIPOS.find(([k]) => k === p.tipo) || [, ''])[1].toLowerCase())}.</small></span><span class="swt-k" aria-hidden="true"></span></button>
      </div>`}`;
  } else if (ajTab === 'horario') {
    const tmp = { ...s, turnos: aj.turnos }, sem = ORDEM.map((d) => [d, expectedDow(d, tmp)]).filter(([, m]) => m);
    const sw = `<button class="swt" id="swJor" role="switch" aria-checked="${aj.controleJornada}"><span class="swt-t"><b>Registrar também a jornada regular</b>
        <small>${aj.controleJornada ? 'Ligado: o app mostra horas previstas, saldo e calcula como extra só o que passar da jornada.' : 'Desligado: só horas adicionais. Todo tempo registrado conta como hora extra.'}</small></span><span class="swt-k" aria-hidden="true"></span></button>`;
    corpo = !aj.controleJornada ? `${sw}<p class="note" style="margin-top:14px">Sábados, domingos e feriados entram como hora extra em folga; os demais dias, como hora extra em dia útil.</p>` : `${sw}<p class="note" style="margin-top:14px">Monte os períodos de trabalho e marque os dias de cada um. O que passar do previsto no dia vira hora extra.</p>
      ${aj.turnos.map((t, i) => `<div class="per" data-i="${i}"><div class="dys">${ORDEM.map((d) => `<button class="dy" data-d="${d}" aria-pressed="${t.dias.includes(d)}">${SEMANA[d]}</button>`).join('')}</div>
        <input class="line" type="time" data-k="inicio" value="${esc(t.inicio)}" aria-label="Início"> até <input class="line" type="time" data-k="fim" value="${esc(t.fim)}" aria-label="Fim">
        <button class="icon" data-del aria-label="Remover período">${I.del}</button></div>`).join('') || '<p class="note">Nenhum período: todo tempo contará como extra.</p>'}
      <div class="chips"><button class="chip" data-pre="add">${ic('plus')}Período</button><button class="chip" data-pre="8">Seg–Sex, 8h</button><button class="chip" data-pre="6">Seg–Sex, 6h</button><button class="chip" data-pre="sab">+ Sábado manhã</button></div>
      <p class="note">${sem.length ? `<b>${fmtH(sem.reduce((a, [, m]) => a + m, 0))} por semana</b> · ${sem.map(([d, m]) => `${SEMANA[d]} ${fmtH(m)}`).join(' · ')}` : ''}</p>`;
  } else if (ajTab === 'extra') {
    corpo = `<h3>Hora extra gera valor extra?</h3>
      <div class="seg" id="rem"><button data-v="0" aria-pressed="${!aj.heRemunerada}">${ic('clock')}Não, só tempo</button><button data-v="1" aria-pressed="${aj.heRemunerada}">${ic('coins')}Sim, calcular valor</button></div>
      <div class="grid2" ${aj.heRemunerada ? '' : 'hidden'}>
        <div class="f full"><label>Valor da hora normal (R$)</label><input class="line" data-a="valorHora" type="number" min="0" step="0.01" inputmode="decimal" value="${esc(aj.valorHora)}"></div>
        <div class="f"><label>Adicional em dias úteis (%)</label><input class="line" data-a="pctHE" type="number" min="0" value="${esc(aj.pctHE)}"></div>
        <div class="f"><label>Adicional em folgas e feriados (%)</label><input class="line" data-a="pctHEFolga" type="number" min="0" value="${esc(aj.pctHEFolga)}"></div>
      </div>
      <h3>Feriados locais</h3>
      <textarea class="line" data-a="fer" rows="3" style="width:100%" placeholder="Um por linha, ex.: 08/09/2026">${esc(aj.fer)}</textarea>
      <p class="note">Feriados nacionais e Sexta-feira Santa já estão incluídos. Em feriados, todo tempo é extra.</p>`;
  } else if (ajTab === 'atividades') {
    const cats = s.categorias || [], tot = {};
    for (const e of data.entries) if (e.categoriaId) { const t = (tot[e.categoriaId] ||= { m: 0, n: 0 }); t.m += entryMinutes(e); t.n++; }
    corpo = `<p class="note" style="margin-top:0">Separe as horas por atividade ou cliente. Use as setas para pôr as mais usadas no topo; essa ordem aparece na tela de registro.</p>
      <div class="catl">${cats.map((c, i) => `<div class="catr" data-cat="${esc(c.id)}"><i class="dot" style="background:${esc(c.cor)}"></i>
        <span class="cn"><b>${esc(c.nome)}</b><small>${tot[c.id] ? `${fmtH(tot[c.id].m)} em ${tot[c.id].n} registro${tot[c.id].n === 1 ? '' : 's'}` : 'ainda sem registros'}</small></span>
        <button class="icon" data-mv="-1" ${i ? '' : 'disabled'} aria-label="Subir">${I.up}</button><button class="icon" data-mv="1" ${i < cats.length - 1 ? '' : 'disabled'} aria-label="Descer">${I.down}</button>
        <button class="btn" data-edcat>${ic('pencil')}Editar</button></div>`).join('') || '<p class="empty">Nenhuma atividade ainda.</p>'}</div>
      <button class="addbig sm" data-nova>${PLUS}<span><b>Nova atividade</b><small>Ex.: um cliente, um tipo de serviço ou uma rotina</small></span></button>`;
  } else {
    corpo = `<p class="note" style="margin-top:0">${store.mode === 'claude' ? 'Seus dados ficam salvos na sua conta do Claude; só você vê.' : store.mode === 'cloud' ? (conta?.apelido ? `Sincronizado com o apelido <b>${esc(conta.apelido)}</b>: entre com ele e a senha em qualquer aparelho.` : conta?.anonimo ? 'Entrou sem conta Google: os dados ficam na nuvem, mas só aparecem neste navegador. Ligue uma conta Google para ver os mesmos dados em outros aparelhos.' : `Sincronizado com a conta <b>${esc(conta?.email || '')}</b>: os mesmos dados em todos os aparelhos em que você entrar.`) : temNuvem ? 'Sincronização desligada neste aparelho: dados salvos só neste navegador.' : 'Dados salvos só neste navegador. Exporte de vez em quando como backup.'}</p>
      <div class="chips"><label class="chip" style="cursor:pointer">${ic('upload')}Importar planilha (CSV)<input type="file" accept=".csv,text/csv" id="imp" hidden></label>
        <button class="chip" id="expAll">${ic('download')}Backup de todos os registros (CSV)</button>${store.mode === 'cloud' && conta?.anonimo ? `<button class="chip" id="ligarGoogle">${ic('user')}Ligar conta Google</button>` : ''}${store.mode === 'cloud' ? `<button class="chip" id="sair">${ic('logout')}Sair da conta</button>` : ''}${temNuvem && store.mode === 'local' ? `<button class="chip" id="ligarSync">${ic('cloud')}Ligar sincronização</button>` : ''}</div>
      <p class="note">O relatório em PDF (por semana, mês ou ano) fica no botão <b>Exportar PDF</b> da aba Histórico.</p>`;
  }
  const temRascunho = ajTab === 'perfil' || ajTab === 'horario' || ajTab === 'extra';
  pintar('#dlgAjustes', ajTab, `
    <div class="dlg-h"><h2 id="ajTit">Ajustes</h2><button class="icon" data-close aria-label="Fechar">${I.x}</button></div>
    <div class="dlg-tabs" role="tablist">${T.map(([k, l, n]) => `<button role="tab" data-t="${k}" aria-selected="${ajTab === k}" aria-label="${l}" title="${l}">${ic(n)}<span>${l}</span></button>`).join('')}</div>
    <div class="dlg-b">${corpo}</div>
    <div class="dlg-f">${temRascunho ? `<button class="btn" data-close>Cancelar</button><button class="btn pri" id="ajSalvar">${ic('check')}Salvar</button>` : `<button class="btn pri" data-close>${ic('check')}Concluir</button>`}</div>`);
}
function bindAjustes() {
  const d = $('#dlgAjustes');
  d.addEventListener('click', async (e) => {
    if (cliqueFora(e, d)) return d.close();
    if (e.target.closest('[data-close]')) return d.close();
    const t = e.target.closest('[data-t]'); if (t) { ajTab = t.dataset.t; return drawAjustes(); }
    if (e.target.closest('#swNatal')) { const on = !natal.ligado(); await natal.definir({ ligado: on }); if (on) { natal.efeito('guizos'); setTimeout(() => natal.efeito('plim'), 300); } return drawAjustes(); }
    if (e.target.closest('#swNatalNeve')) { await natal.definir({ neve: !natalCfg().neve }); return drawAjustes(); }
    if (e.target.closest('#swNatalSons')) { await natal.definir({ sons: !natalCfg().sons }); if (natalCfg().sons) natal.efeito('ding'); return drawAjustes(); }
    if (e.target.closest('#ajNatalAuto')) { await natal.definir({ ligado: null }); return drawAjustes(); }
    if (e.target.closest('#ajNatalTocar')) { natal.tocar(); return drawAjustes(); }
    const mu = e.target.closest('[data-musica]'); if (mu) { if (natal.musica === mu.dataset.musica) natal.parar(); else natal.tocar(mu.dataset.musica); return drawAjustes(); }
    if (e.target.closest('#swNatalSeq')) { await natal.definir({ sequencia: !natalCfg().sequencia }); return drawAjustes(); }
    const ac = e.target.closest('[data-aces]'); if (ac) { await natal.definir({ acessorio: ac.dataset.aces }); return drawAjustes(); }
    const pr = e.target.closest('[data-i]');
    if (pr && e.target.closest('[data-del]')) { aj.turnos.splice(+pr.dataset.i, 1); return drawAjustes(); }
    const dy = e.target.closest('[data-d]');
    if (pr && dy) { const tt = aj.turnos[+pr.dataset.i], n = +dy.dataset.d; tt.dias = tt.dias.includes(n) ? tt.dias.filter((x) => x !== n) : [...tt.dias, n]; return drawAjustes(); }
    const pre = e.target.closest('[data-pre]');
    if (pre) { const u = [1, 2, 3, 4, 5], k = pre.dataset.pre;
      if (k === 'add') { const l = aj.turnos.at(-1); aj.turnos.push({ dias: l ? [...l.dias] : u, inicio: l?.fim || '08:00', fim: '18:00' }); }
      else if (k === '8') aj.turnos = [{ dias: [...u], inicio: '08:00', fim: '12:00' }, { dias: [...u], inicio: '13:00', fim: '17:00' }];
      else if (k === '6') aj.turnos = [{ dias: [...u], inicio: '08:00', fim: '14:00' }];
      else aj.turnos.push({ dias: [6], inicio: '08:00', fim: '12:00' });
      return drawAjustes(); }
    if (e.target.closest('#abrirCant')) { d.close(); return abrirCant(); }
    if (e.target.closest('#petPrev')) { const p = petEd(); return carinho(e.target.closest('#petPrev'), p.tipo, p.som); }
    const pq = e.target.closest('#petQual [data-q]'); if (pq) { ajPet = +pq.dataset.q; return drawAjustes(); }
    if (e.target.closest('#swPet2')) { const on = !petCfg2().ligado; await savePet2({ ligado: on }); if (on) { ajPet = 2; toast(`${petCfg2().nome || 'O novo bichinho'} chegou! Escolha o bicho e o nome.`); } else ajPet = 1; return drawAjustes(); }
    const pt = e.target.closest('[data-pt]'); if (pt) { const esp = PET_GATOS.some(([k]) => k === petEd().cor); await saveEd({ tipo: pt.dataset.pt, ...(esp && pt.dataset.pt !== 'gato' ? { cor: PET_PADRAO.cor } : {}) }); drawAjustes(); const p = petEd(); return carinho($('#petPrev'), p.tipo, p.som); }
    const rc = e.target.closest('[data-raca]'); if (rc) { const r = PET_RACAS.find(([k]) => k === rc.dataset.raca); await saveEd({ raca: rc.dataset.raca, ...(r?.[2].cor ? { cor: r[2].cor } : {}) }); drawAjustes(); return carinho($('#petPrev'), 'cachorro', petEd().som); }
    const pc = e.target.closest('[data-pc]'); if (pc) { await saveEd({ cor: pc.dataset.pc }); drawAjustes(); return carinho($('#petPrev'), petEd().tipo, false); }
    if (e.target.closest('#swPet')) { await savePet({ ligado: !petCfg().ligado }); return drawAjustes(); }
    if (e.target.closest('#swPetAndar')) { await savePet({ andar: !petCfg().andar }); return drawAjustes(); }
    if (e.target.closest('#swPetSom')) { await savePet({ som: !petCfg().som }); return drawAjustes(); }
    if (e.target.closest('#swJor')) { aj.controleJornada = !aj.controleJornada; return drawAjustes(); }
    const rb = e.target.closest('#rem [data-v]'); if (rb) { aj.heRemunerada = rb.dataset.v === '1'; return drawAjustes(); }
    if (e.target.closest('[data-nova]')) return abrirAtv(null);
    const ec = e.target.closest('[data-edcat]'); if (ec) return abrirAtv(ec.closest('[data-cat]').dataset.cat);
    const mv = e.target.closest('[data-mv]');
    if (mv) { const id = mv.closest('[data-cat]').dataset.cat, cats = [...data.settings.categorias], i = cats.findIndex((c) => c.id === id), j = i + Number(mv.dataset.mv);
      if (j < 0 || j >= cats.length) return; [cats[i], cats[j]] = [cats[j], cats[i]];
      await store.saveSettings({ ...data.settings, categorias: cats }); drawAjustes(); return; }
    if (e.target.closest('#expAll')) return download('horas-todos-os-registros.csv', toCSV([...brutos].sort((a, b) => (a.data + a.inicio).localeCompare(b.data + b.inicio)), data.settings));
    if (e.target.closest('#sair')) {
      const b = e.target.closest('#sair');
      if (conta?.anonimo && !b.dataset.ok) { b.dataset.ok = '1'; b.textContent = 'Sair mesmo? Sem conta Google os dados se perdem'; return; }
      d.close(); return store.signOut();
    }
    if (e.target.closest('#ligarGoogle')) {
      return store.linkGoogle().then(() => { toast('Conta Google ligada. Os dados agora aparecem em todos os aparelhos.'); renderAll(); })
        .catch((er) => { console.error(er); toast(er.code === 'auth/credential-already-in-use' ? 'Essa conta Google já tem dados no Minhas Horas. Exporte o backup daqui, saia e entre com ela.' : 'Não foi possível ligar a conta.'); });
    }
    if (e.target.closest('#ligarSync')) { prefs.forcarLocal = false; savePrefs(); return location.reload(); }
    if (e.target.closest('#ajSalvar')) {
      await store.saveSettings({ ...data.settings, turnos: aj.turnos.filter((x) => x.inicio && x.fim && x.dias.length && spanMin(x.inicio, x.fim) > 0),
        nome: String(aj.nome || '').trim(), controleJornada: aj.controleJornada, heRemunerada: aj.heRemunerada, valorHora: Number(aj.valorHora) || 0, pctHE: Number(aj.pctHE) || 0, pctHEFolga: Number(aj.pctHEFolga) || 0,
        feriadosExtras: String(aj.fer).split(/[\n,;]+/).map(normDate).filter(Boolean) });
      d.close(); toast('Ajustes salvos');
    }
  });
  d.addEventListener('input', (e) => { const a = e.target.dataset.a; if (a) aj[a] = e.target.value; });
  d.addEventListener('change', async (e) => {
    if (e.target.id === 'petNome') { await saveEd({ nome: e.target.value.trim() }); return; }
    const pr = e.target.closest('[data-i]');
    if (pr && e.target.dataset.k) { aj.turnos[+pr.dataset.i][e.target.dataset.k] = e.target.value; return drawAjustes(); }
    if (e.target.id === 'imp') { const arq = e.target.files[0]; e.target.value = ''; importCSV(arq); }
  });
  d.addEventListener('close', () => renderAll());
}

async function importCSV(file) {
  if (!file) return;
  const rows = parseCSV(await file.text()); if (!rows.length) return toast('Arquivo vazio');
  const head = rows[0].map((h) => h.trim().toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, ''));
  const col = (...n) => head.findIndex((h) => n.some((x) => h.startsWith(x)));
  const ix = { data: col('data', 'dia'), ini: col('inicio', 'entrada'), fim: col('fim', 'saida', 'termino'), pausa: col('pausa', 'intervalo'), cat: col('atividade', 'cliente', 'categoria'), desc: col('descricao', 'obs'), reiv: col('reivindicado'), ate: col('periodo_ate'), horas: col('horas') };
  if (ix.data < 0 || ix.ini < 0 || ix.fim < 0) return toast('A planilha precisa das colunas data, inicio e fim');
  const antes = data.settings, cats = [...(antes.categorias || [])];
  const catId = (nome) => { nome = (nome || '').trim(); if (!nome) return '';
    let c = cats.find((x) => x.nome.toLowerCase() === nome.toLowerCase());
    if (!c) { c = { id: newId(), nome, cor: CORES[cats.length % CORES.length] }; cats.push(c); } return c.id; };
  const list = []; let ruins = 0;
  for (const r of rows.slice(1)) {
    const d = normDate(r[ix.data]), i = normTime(r[ix.ini]), f = normTime(r[ix.fim]);
    const comum = { id: newId(), categoriaId: ix.cat >= 0 ? catId(r[ix.cat]) : '', descricao: ix.desc >= 0 ? r[ix.desc] : '', reivindicado: ix.reiv >= 0 ? normDate(r[ix.reiv]) || (/^(sim|s|x|1)$/i.test((r[ix.reiv] || '').trim()) ? hojeISO() : '') : '' };
    // Lançamento de um total num período (vem do próprio backup: coluna periodo_ate + horas em decimal)
    const ate = ix.ate >= 0 ? normDate(r[ix.ate]) : null, min = ix.horas >= 0 ? Math.round(Number(String(r[ix.horas] || '').replace(',', '.')) * 60) || 0 : 0;
    if (d && ate && ate >= d && min > 0) { list.push({ ...comum, tipo: 'periodo', data: d, ate, minutos: min, inicio: '—', fim: '—', pausaMin: 0 }); continue; }
    if (!d || !i || !f) { ruins++; continue; }
    list.push({ ...comum, data: d, inicio: i, fim: f, pausaMin: ix.pausa >= 0 ? Number(r[ix.pausa]) || 0 : 0 });
  }
  if (!list.length) return toast('Nenhuma linha válida encontrada');
  // Importar o mesmo backup de novo não duplica: pula o que já existe igual.
  const tenho = new Set(brutos.map(chaveRegistro)), novos = list.filter((e) => !tenho.has(chaveRegistro(e))), iguais = list.length - novos.length;
  if (!novos.length) return toast('Todos os registros da planilha já estavam aqui.');
  if (cats.length !== (antes.categorias || []).length) await store.saveSettings({ ...antes, categorias: cats });
  await store.saveMany(novos);
  toast(`${novos.length} ${novos.length === 1 ? 'registro importado' : 'registros importados'}${iguais ? `, ${iguais} já ${iguais === 1 ? 'existia' : 'existiam'}` : ''}${ruins ? ` (${ruins} ${ruins === 1 ? 'linha ignorada' : 'linhas ignoradas'})` : ''}`, 'Desfazer', async () => { await Promise.all(novos.map((e) => store.deleteEntry(e.id))); });
}

/* ---------- Ligações gerais ---------- */
function bindGlobal() {
  document.querySelectorAll('.tabs [data-tab]').forEach((b) => b.onclick = () => setTab(b.dataset.tab));
  $('#btnTema').onclick = () => { prefs.tema = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark'; savePrefs(); aplicarTema(); };
  $('#btnAjustes').onclick = () => abrirAjustes();
  $('#btnNatal').onclick = () => natal.tocar();
  document.addEventListener('natal:musica', () => { if ($('#dlgAjustes').open && ajTab === 'natal') drawAjustes(); });
  $('#btnCant').onclick = () => ($('#dlgCant').open ? $('#dlgCant').close() : abrirCant());
  bindCant();
  bindList($('#vReg')); bindList($('#vHist')); bindAjustes(); bindNovo(); bindAtv();
  ['#dlgNovo', '#dlgAtv'].forEach((k) => $(k).addEventListener('close', () => { if (!$('#dlgAjustes').open) renderAll(); }));
  setTab(tab);
}

let toastT;
function toastOk(msg) {
  toast(msg); const t = $('#toast'); t.classList.add('ok');
  t.insertAdjacentHTML('afterbegin', '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><circle cx="12" cy="12" r="11" fill="currentColor" opacity=".18"/><path d="M7 12.5l3.2 3.2L17 9" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>');
  clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('show'), 5000);
}
function toast(msg, label, action) {
  const t = $('#toast'); t.classList.remove('ok'); t.innerHTML = `<span>${esc(msg)}</span>${label ? `<button>${esc(label)}</button>` : ''}`;
  if (label) t.querySelector('button').onclick = () => { t.classList.remove('show'); action(); };
  // Com uma janela aberta, o aviso ficava escondido atrás do fundo escuro: sobe para a camada de cima.
  if (t.showPopover) {
    if (t.popover) { try { t.hidePopover(); } catch { /* já fechado */ } t.popover = null; }
    if (document.querySelector('dialog:modal')) { t.popover = 'manual'; t.showPopover(); }
  }
  t.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('show'), label ? 7000 : 2600);
}
async function download(name, content, type = 'text/csv;charset=utf-8') {
  const blob = typeof content === 'string' ? new Blob(['\ufeff' + content], { type }) : new Blob([content], { type });
  if (typeof window.claude?.use === 'function') {
    const dl = await window.claude.use('downloads').catch(() => null);
    if (dl) { try { await dl.save({ filename: name, data: blob }); } catch { toast('Download não concluído'); } return; }
  }
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob);
  a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

boot();
