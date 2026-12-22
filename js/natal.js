// Clima de Natal: neve, enfeites, gorrinho (ou chifrinhos de rena) nos bichinhos, presente surpresa, efeitos sonoros
// e músicas de Natal com os bichinhos cantando juntos.
// Tudo aqui é só enfeite: não lê nem grava registros. A preferência fica no próprio aparelho (prefs.natal).
// Todas as músicas são de domínio público (melodias e letras do séc. XIX ou tradicionais) e são tocadas por síntese
// (Web Audio), sem arquivos de áudio.
import { petAudio, petCantar } from './pet.js';

// Ligado sozinho de 1º de dezembro a 6 de janeiro (Dia de Reis), a menos que a pessoa escolha ligar ou desligar.
export function natalEpoca(d = new Date()) { const m = d.getMonth(); return m === 11 || (m === 0 && d.getDate() <= 6); }
export const NATAL_PADRAO = { ligado: null, neve: true, sons: true, sequencia: true, acessorio: 'gorro', presenteEm: 0 };
const PRESENTE_INTERVALO = 3 * 3600e3; // um presente novo a cada 3 horas

// ---------- Música ----------
const SEMI = { C: 0, 'C#': 1, D: 2, 'D#': 3, E: 4, F: 5, 'F#': 6, G: 7, 'G#': 8, A: 9, 'A#': 10, B: 11 };
const N_FREQ = (n) => { const m = /^([A-G]#?)(\d)$/.exec(n); return 440 * 2 ** ((SEMI[m[1]] + (+m[2] - 4) * 12 - 9) / 12); };
const raizHz = (pc) => { let f = 440 * 2 ** ((SEMI[pc] - 9) / 12); while (f > 165) f /= 2; while (f < 82) f *= 2; return f; };
// Acordes de cada tom (I, V, IV, vi): o baixo escolhe o primeiro que tem a nota do tempo forte.
const TONS = { G: [['G', 'G B D'], ['D', 'D F# A'], ['C', 'C E G'], ['E', 'E G B']], C: [['C', 'C E G'], ['G', 'G B D'], ['F', 'F A C'], ['A', 'A C E']], D: [['D', 'D F# A'], ['A', 'A C# E'], ['G', 'G B D'], ['B', 'B D F#']] };
const ESCALAS = { G: 'G A B C D E F#'.split(' '), C: 'C D E F G A B'.split(' '), D: 'D E F# G A B C#'.split(' ') };
const M = (s) => s.trim().split(/\s+/).map((x) => { const [n, d] = x.split(':'); return [n, +d]; });
// "Jingle Bells" (James Lord Pierpont, 1857): estrofe e refrão, em sol maior.
const JB_E = M(`D4:1 B4:1 A4:1 G4:1 D4:3 D4:.5 D4:.5 D4:1 B4:1 A4:1 G4:1 E4:4 E4:1 C5:1 B4:1 A4:1 F#4:4 D5:1 D5:1 C5:1 A4:1 B4:4
  D4:1 B4:1 A4:1 G4:1 D4:4 D4:1 B4:1 A4:1 G4:1 E4:3 E4:1 E4:1 C5:1 B4:1 A4:1 D5:1 D5:1 D5:1 D5:1 E5:1 D5:1 C5:1 A4:1 G4:2 D5:2`);
const JB_R = M(`B4:1 B4:1 B4:2 B4:1 B4:1 B4:2 B4:1 D5:1 G4:1.5 A4:.5 B4:4 C5:1 C5:1 C5:1.5 C5:.5 C5:1 B4:1 B4:1 B4:.5 B4:.5 B4:1 A4:1 A4:1 B4:1 A4:2 D5:2
  B4:1 B4:1 B4:2 B4:1 B4:1 B4:2 B4:1 D5:1 G4:1.5 A4:.5 B4:4 C5:1 C5:1 C5:1.5 C5:.5 C5:1 B4:1 B4:1 B4:.5 B4:.5 D5:1 D5:1 C5:1 A4:1 G4:4`);
const JB_LE = ['Dashing through the snow ❄️', 'in a one-horse open sleigh', "O'er the fields we go", 'laughing all the way 🎶', 'Bells on bobtail ring 🔔', 'making spirits bright ✨', 'What fun it is to ride and sing', 'a sleighing song tonight! 🎵'];
const JB_LR = ['Jingle bells, jingle bells, 🔔', '', 'jingle all the way! 🎶', '', 'Oh, what fun it is to ride', 'in a one-horse open sleigh, hey! 🛷', 'Jingle bells, jingle bells,', 'jingle all the way! 🎄'];
const linhas = (l, base, passo) => l.map((t, i) => [base + i * passo, t]).filter(([, t]) => t);
const WW = `G4:1 G4:.5 A4:.5 G4:.5 F#4:.5 E4:1 E4:1 E4:1 A4:1 A4:.5 B4:.5 A4:.5 G4:.5 F#4:1 D4:1 D4:1 B4:1 B4:.5 C5:.5 B4:.5 A4:.5 G4:1 E4:1 D4:.5 D4:.5 E4:1 A4:1 F#4:1`;
export const MUSICAS = [
  { id: 'jingle', nome: 'Jingle Bells', tom: 'G', q: 0.3, bar: 4, anac: 0, intro: 8, guizos: true, mel: [...JB_E, ...JB_R, ...JB_R],
    acordes: 'G G G C C D D G G G G C C D D G G G G G C G A D G G G G C G D G G G G G C G A D G G G G C G D G'.split(' '),
    letra: [...linhas(JB_LE, 0, 8), ...linhas(JB_LR, 64, 8), ...linhas(JB_LR, 128, 8)] },
  // tradicional inglesa (séc. XVI)
  { id: 'wewish', nome: 'We Wish You a Merry Christmas', tom: 'G', q: 0.32, bar: 3, anac: 1, intro: 6, guizos: true,
    mel: M(`D4:1 ${WW} G4:2 D4:1 ${WW} G4:3`),
    letra: [[0, 'We wish you a merry Christmas 🎄'], [6, 'we wish you a merry Christmas'], [15, 'we wish you a merry Christmas'], [21, 'and a happy New Year! 🎉'],
      [27, 'We wish you a merry Christmas ✨'], [33, 'we wish you a merry Christmas'], [42, 'we wish you a merry Christmas'], [48, 'and a happy New Year! 🥂']] },
  // galesa tradicional (melodia do séc. XVI, letra inglesa de 1862)
  { id: 'deck', nome: 'Deck the Halls', tom: 'G', q: 0.27, bar: 4, anac: 0, intro: 8, guizos: true,
    mel: M(`D5:1.5 C5:.5 B4:1 A4:1 G4:1 A4:1 B4:1 G4:1 A4:.5 B4:.5 C5:.5 A4:.5 B4:1.5 A4:.5 G4:1 F#4:1 G4:2
      D5:1.5 C5:.5 B4:1 A4:1 G4:1 A4:1 B4:1 G4:1 A4:.5 B4:.5 C5:.5 A4:.5 B4:1.5 A4:.5 G4:1 F#4:1 G4:2
      A4:1.5 B4:.5 C5:1 A4:1 B4:1.5 C5:.5 D5:1 A4:1 B4:.5 C#5:.5 D5:1 E5:.5 F#5:.5 G5:1 F#5:1 E5:1 D5:2
      D5:1.5 C5:.5 B4:1 A4:1 G4:1 A4:1 B4:1 G4:1 E5:.5 E5:.5 E5:.5 E5:.5 D5:1.5 C5:.5 B4:1 A4:1 G4:2`),
    letra: [[0, 'Deck the halls with boughs of holly 🎄'], [8, 'Fa la la la la, la la la la!'], [16, "'Tis the season to be jolly ✨"], [24, 'Fa la la la la, la la la la!'],
      [32, 'Don we now our gay apparel 🧣'], [40, 'Fa la la, la la la, la la la!'], [48, 'Troll the ancient Yuletide carol 🎶'], [56, 'Fa la la la la, la la la la!']] },
  // Lowell Mason, 1839 (letra de Isaac Watts, 1719)
  { id: 'joy', nome: 'Joy to the World', tom: 'D', q: 0.3, bar: 4, anac: 0, intro: 4, guizos: false,
    mel: M(`D5:1 C#5:.75 B4:.25 A4:1.5 G4:.5 F#4:1 E4:1 D4:1.5 A4:.5 B4:1.5 B4:.5 C#5:1.5 C#5:.5 D5:3 D5:1
      D5:.5 C#5:.5 B4:.5 A4:.5 A4:.75 G4:.25 F#4:.5 D5:.5 D5:.5 C#5:.5 B4:.5 A4:.5 A4:.75 G4:.25 F#4:.5 F#4:.5
      F#4:.5 F#4:.5 F#4:.5 F#4:.25 G4:.25 A4:1.5 G4:.25 F#4:.25 E4:.5 E4:.5 E4:.5 E4:.25 F#4:.25 G4:1.5 F#4:.25 E4:.25
      D4:.5 D5:1 B4:.5 A4:.75 G4:.25 F#4:.5 G4:.5 F#4:1 E4:1 D4:2`),
    letra: [[0, 'Joy to the world, the Lord is come! ✨'], [7.5, 'Let earth receive her King 👑'], [16, 'Let every heart prepare Him room'], [24, 'And heaven and nature sing 🎶'], [32, 'and heaven, and heaven and nature sing!']] },
  // Franz Gruber, 1818 (letra inglesa de 1859)
  { id: 'silent', nome: 'Silent Night', tom: 'C', q: 0.4, bar: 3, anac: 0, intro: 6, guizos: false,
    mel: M(`G4:1.5 A4:.5 G4:1 E4:3 G4:1.5 A4:.5 G4:1 E4:3 D5:2 D5:1 B4:3 C5:2 C5:1 G4:3
      A4:2 A4:1 C5:1.5 B4:.5 A4:1 G4:1.5 A4:.5 G4:1 E4:3 A4:2 A4:1 C5:1.5 B4:.5 A4:1 G4:1.5 A4:.5 G4:1 E4:3
      D5:2 D5:1 F5:1.5 D5:.5 B4:1 C5:3 E5:3 C5:1 G4:1 E4:1 G4:1.5 F4:.5 D4:1 C4:6`),
    letra: [[0, 'Silent night, holy night 🌙'], [12, 'All is calm, all is bright ✨'], [24, 'Round yon virgin mother and child'], [36, 'Holy infant so tender and mild'], [48, 'Sleep in heavenly peace 💤'], [60, 'sleep in heavenly peace ⭐']] },
];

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
  // Tudo passa por um compressor antes da caixa de som: segura os picos quando várias vozes tocam juntas
  // (antes o som "estourava") e deixa o volume geral mais baixo e uniforme.
  let barramento = null;
  function bus(ctx) {
    if (barramento?.context === ctx) return barramento;
    const comp = ctx.createDynamicsCompressor(), g = ctx.createGain();
    comp.threshold.value = -20; comp.knee.value = 12; comp.ratio.value = 8; comp.attack.value = 0.003; comp.release.value = 0.25;
    g.gain.value = 0.85; comp.connect(g).connect(ctx.destination);
    return (barramento = comp);
  }
  const saida = (ctx, vol = 0.4) => { const g = ctx.createGain(); g.gain.value = vol; g.connect(bus(ctx)); return g; };

  // Sininho de Natal próprio de cada bicho (toca no carinho e quando ele começa a cantar).
  function jingleBicho(tipo, ctx, t, d, v = 1) {
    const F = (n) => N_FREQ(n);
    if (tipo === 'gato') { // três sininhos agudos e delicados, como guizo de coleira
      ['E6', 'G6', 'B6'].forEach((n, i) => sino(ctx, t + i * 0.09, F(n), 0.25, 0.06 * v, d)); guizo(ctx, t + 0.3, 0.05 * v, d); guizo(ctx, t + 0.36, 0.04 * v, d);
    } else if (tipo === 'cachorro') { // "dim-dom" de sino médio com uma sacudida de guizos
      sino(ctx, t, F('G5'), 0.5, 0.08 * v, d); sino(ctx, t + 0.22, F('D5'), 0.7, 0.08 * v, d);
      for (let i = 0; i < 4; i++) guizo(ctx, t + 0.45 + i * 0.06, 0.06 * v, d);
    } else if (tipo === 'coelho') { // tilintar rápido e saltitante
      ['C6', 'E6', 'G6', 'E6', 'A6', 'G6', 'C7'].forEach((n, i) => sino(ctx, t + i * 0.055, F(n), 0.12, 0.045 * v, d));
    } else if (tipo === 'cavalo') { // guizos grandes de trenó no ritmo do galope
      for (let i = 0; i < 9; i++) guizo(ctx, t + [0, 0.1, 0.2][i % 3] + Math.floor(i / 3) * 0.36, 0.09 * v, d);
      sino(ctx, t, F('G4'), 0.8, 0.06 * v, d);
    } else { // pássaro: escadinha de glockenspiel
      ['G5', 'A5', 'B5', 'D6', 'G6'].forEach((n, i) => sino(ctx, t + i * 0.07, F(n), 0.2, 0.05 * v, d)); sino(ctx, t + 0.45, F('B6'), 0.4, 0.04 * v, d);
    }
  }
  // Efeitos curtinhos.
  const EFEITOS = {
    guizos(ctx, t, d) { for (let i = 0; i < 6; i++) guizo(ctx, t + i * 0.07 + (i % 2) * 0.012, 0.11 - i * 0.012, d); },
    plim(ctx, t, d) { ['G5', 'B5', 'D6', 'G6'].forEach((n, i) => sino(ctx, t + i * 0.08, N_FREQ(n), 0.3, 0.06, d)); },
    ding(ctx, t, d) { sino(ctx, t, N_FREQ('E6'), 0.4, 0.07, d); sino(ctx, t + 0.12, N_FREQ('B5'), 0.6, 0.055, d); },
    salvo(ctx, t, d) { ['D5', 'G5', 'B5', 'D6'].forEach((n, i) => sino(ctx, t + i * 0.07, N_FREQ(n), 0.25, 0.055, d)); EFEITOS.guizos(ctx, t + 0.3, d); },
    presente(ctx, t, d) { // tremidinha da caixa e fanfarra de sinos ao abrir
      for (let i = 0; i < 5; i++) guizo(ctx, t + i * 0.05, 0.07, d);
      ['C5', 'E5', 'G5', 'C6', 'E6', 'G6'].forEach((n, i) => sino(ctx, t + 0.35 + i * 0.07, N_FREQ(n), 0.4, 0.05, d));
      ['C5', 'E5', 'G5'].forEach((n) => sino(ctx, t + 0.85, N_FREQ(n), 1.2, 0.04, d));
    },
    estrela(ctx, t, d) { ['C7', 'B6', 'G6', 'E6', 'C6', 'G5'].forEach((n, i) => sino(ctx, t + i * 0.09, N_FREQ(n), 0.5, 0.035, d)); },
    hoho(ctx, t, d) { // "ho-ho-ho" grave de Papai Noel, sintetizado
      for (let i = 0; i < 3; i++) {
        const o = ctx.createOscillator(), g = ctx.createGain(), f = ctx.createBiquadFilter(); o.type = 'sawtooth';
        const t0 = t + i * 0.26; o.frequency.setValueAtTime(150, t0); o.frequency.linearRampToValueAtTime(118, t0 + 0.2);
        f.type = 'bandpass'; f.frequency.value = 520; f.Q.value = 3;
        g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(0.16, t0 + 0.03); g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.22);
        o.connect(f).connect(g).connect(d); o.start(t0); o.stop(t0 + 0.25);
      }
    },
  };
  function efeito(nome, tipo) {
    if (!ativo || !cfg().sons) return;
    const ctx = petAudio(); if (!ctx) return;
    const d = saida(ctx, 0.45), t = ctx.currentTime + 0.02;
    if (nome === 'bicho') jingleBicho(tipo, ctx, t, d); else EFEITOS[nome]?.(ctx, t, d);
    setTimeout(() => d.disconnect(), 3000);
  }

  // ----- Músicas (todas de domínio público) -----
  const visiveis = () => mundos().filter((m) => m && m.ativo);
  function notinha(m, cor) {
    const r = m.el.getBoundingClientRect(); if (!r.width) return;
    const n = document.createElement('span'); n.className = 'natal-nota'; n.textContent = Math.random() < 0.5 ? '♪' : '♫';
    n.style.left = `${r.left + r.width * (0.3 + Math.random() * 0.4)}px`; n.style.top = `${r.top + r.height * 0.1}px`;
    n.style.setProperty('--dx', `${(Math.random() - 0.5) * 50}px`); n.style.color = cor;
    document.body.appendChild(n); setTimeout(() => n.remove(), 1800);
  }
  let ultimaMusica = '';
  const sortear = () => { const l = MUSICAS.filter((m) => m.id !== ultimaMusica); return l[Math.floor(Math.random() * l.length)]; };
  // Toca uma música; sem id, sorteia. Tocar de novo pelo sino para tudo.
  function tocar(id) {
    if (tocando && !id) return parar();
    if (tocando) parar();
    const ctx = petAudio(); if (!ctx) { toast?.('Este navegador não toca sons.'); return; }
    tocando = { timers: [], ctx, mestre: null, musica: null };
    document.documentElement.classList.add('natal-tocando');
    musica(MUSICAS.find((m) => m.id === id) || sortear());
  }
  function musica(mus) {
    const ctx = tocando.ctx, mestre = saida(ctx, 0.32), q = mus.q, inicio = ctx.currentTime + 0.15, timers = tocando.timers;
    tocando.mestre = mestre; tocando.musica = mus.id; ultimaMusica = mus.id; atualizarBotao();
    const quando = (seg, fn) => timers.push(setTimeout(fn, Math.max(0, (inicio - ctx.currentTime + seg) * 1000)));
    const cores = ['#d8343f', '#2f8f5b', '#e0a526', '#3d7fd6'], bichos = visiveis();
    const total = mus.mel.reduce((a, [, d]) => a + d, 0), intro = mus.intro;
    const fimSeg = (intro + total) * q;
    bichos.forEach((m) => m.cantar(fimSeg * 1000 + 800));
    bichos.forEach((m) => jingleBicho(m.tipo, ctx, inicio + Math.random() * 0.1, mestre, 0.6));
    quando(0.1, () => visiveis()[0]?.letra(`🎵 ${mus.nome}`, Math.max(1400, intro * q * 1000 - 100)));
    // introdução: guizos (ou sininhos, na canção lenta) no ritmo
    for (let b = 0; b < intro; b++) {
      if (mus.guizos) guizo(ctx, inicio + b * q, b % 2 ? 0.06 : 0.09, mestre);
      else if (b % mus.bar === 0) sino(ctx, inicio + b * q, raizHz(TONS[mus.tom][0][0]) * 4, q * mus.bar, 0.05, mestre);
    }
    const t0m = intro * q;
    // baixo: um acorde por compasso (fundamental no 1º tempo, quinta no meio)
    const nBar = Math.ceil((total - mus.anac) / mus.bar);
    for (let c = 0; c < nBar; c++) {
      const beat = mus.anac + c * mus.bar, raiz = mus.acordes?.[c] || acordeEm(mus, beat), f = raizHz(raiz), tb = inicio + t0m + beat * q;
      baixo(ctx, tb, f, q * Math.min(2, mus.bar) * 0.9, 0.16, mestre);
      baixo(ctx, tb + Math.ceil(mus.bar / 2) * q, f * 1.4983, q * 1.6, 0.11, mestre);
      if (mus.guizos) for (let k = 0; k < mus.bar; k++) guizo(ctx, tb + k * q, k % 2 ? 0.05 : 0.035, mestre);
    }
    // letra: um balão por frase, alternando entre os bichinhos
    mus.letra.forEach(([beat, txt], i) => quando(t0m + beat * q, () => { const vs = visiveis(); vs[i % Math.max(1, vs.length)]?.letra(txt, Math.max(1600, ((mus.letra[i + 1]?.[0] ?? total) - beat) * q * 1000 - 150)); }));
    // melodia: sininho + os bichinhos cantando juntos (o segundo uma terça abaixo, para formar um dueto)
    let t = t0m, k = 0;
    for (const [nota, d] of mus.mel) {
      const f = N_FREQ(nota), tt = inicio + t, dur = d * q;
      sino(ctx, tt, f, dur, 0.07, mestre);
      bichos.forEach((m, j) => petCantar(m.tipo, { t0: tt + j * 0.01, freq: j ? terca(nota, mus.tom) : f, dur: dur * 0.92, vol: j ? 0.045 : 0.055, dest: mestre }));
      if (k++ % 2 === 0) { const kk = k; quando(t, () => visiveis().forEach((m, j) => notinha(m, cores[(kk + j) % cores.length]))); }
      t += dur;
    }
    // final: acorde de sinos, festa e (em sequência) a próxima música
    TONS[mus.tom][0][1].split(' ').forEach((pc) => sino(ctx, inicio + t, raizHz(pc) * 4, 1.2, 0.04, mestre));
    if (mus.guizos) for (let i = 0; i < 6; i++) guizo(ctx, inicio + t + i * 0.06, 0.08, mestre);
    quando(t + 0.2, () => visiveis().forEach((m, j) => { m.pararCanto(); m.reagir('comemora'); if (!j) m.letra(['Feliz Natal! 🎄', 'Boas festas! ✨', 'Ho ho ho! 🎅'][Math.floor(Math.random() * 3)], 2800); }));
    quando(t + 2.4, () => { if (!tocando) return; const velho = tocando.mestre; setTimeout(() => velho.disconnect(), 1500);
      if (cfg().sequencia) musica(sortear()); else parar(true); });
  }
  function acordeEm(mus, beat) {
    let t = 0, nota = mus.mel[0][0];
    for (const [n, d] of mus.mel) { if (t + d > beat + 0.001) { nota = n; break; } t += d; }
    const pc = nota.replace(/\d/, '');
    return (TONS[mus.tom].find(([, notas]) => notas.split(' ').includes(pc)) || TONS[mus.tom][0])[0];
  }
  // Terça abaixo dentro da escala (dueto simples para o segundo bichinho).
  function terca(nota, tom) {
    const escala = ESCALAS[tom], pc = nota.replace(/\d/, ''), oit = +nota.slice(-1), i = escala.indexOf(pc);
    if (i < 0) return N_FREQ(nota) / 1.26;
    const alvo = escala[(i + 5) % 7]; return N_FREQ(alvo + (SEMI[alvo] > SEMI[pc] ? oit - 1 : oit));
  }
  function parar(fim) {
    if (!tocando) return;
    const { mestre, timers, ctx } = tocando; tocando = null;
    timers.forEach(clearTimeout);
    if (mestre && !fim) { try { mestre.gain.setTargetAtTime(0, ctx.currentTime, 0.05); } catch { /* ok */ } }
    if (!fim) mundos().forEach((m) => m?.pararCanto?.());
    if (mestre) setTimeout(() => mestre.disconnect(), 400);
    document.documentElement.classList.remove('natal-tocando');
    atualizarBotao();
  }
  function atualizarBotao() {
    const b = document.getElementById('btnNatal'); if (!b) return;
    b.hidden = !ativo; b.setAttribute('aria-pressed', String(!!tocando));
    b.title = tocando ? 'Parar a música' : 'Tocar músicas de Natal com os bichinhos';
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
      if (flocos.length < n) while (flocos.length < n) flocos.push(novo(true)); else if (flocos.length > n && !medir.ok) flocos.length = n; medir.ok = true;
    }
    function novo(qualquer) {
      const r = 1 + Math.random() ** 2 * 3.2;
      return { x: Math.random() * W, y: qualquer ? Math.random() * H : -8, r, vy: 18 + r * 11 + Math.random() * 10, f: Math.random() * 6.28, a: 0.45 + Math.random() * 0.5, oz: 0.6 + Math.random() * 1.4 };
    }
    function quadro(t) {
      raf = requestAnimationFrame(quadro);
      if (document.hidden) { ult = t; return; }
      if (t - ult < 30) return; // ~30 quadros por segundo bastam para a neve e poupam bateria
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
    return {
      remover() { cancelAnimationFrame(raf); window.removeEventListener('resize', medir); cv.remove(); },
      forte(ms) { const extra = Array.from({ length: Math.min(160, flocos.length * 2) }, () => ({ ...novo(false), y: -Math.random() * H * 0.6, vy: 60 + Math.random() * 60 }));
        flocos.push(...extra); setTimeout(() => { flocos = flocos.filter((f) => !extra.includes(f)); }, ms); },
    };
  }

  // ----- enfeites -----
  function luzes() {
    const top = document.querySelector('.top'); if (!top) return;
    let el = top.querySelector('.natal-luzes');
    if (!el) { el = document.createElement('div'); el.className = 'natal-luzes'; el.setAttribute('aria-hidden', 'true'); top.appendChild(el); }
    const W = Math.max(320, window.innerWidth), passo = W < 640 ? 44 : 56, n = Math.ceil(W / passo) + 1, cores = ['var(--nl1)', 'var(--nl2)', 'var(--nl3)', 'var(--nl4)', 'var(--nl5)']; // cores no CSS, combinando com a paleta de cada tema
    let fio = 'M0 2', bol = '';
    for (let i = 0; i < n; i++) {
      const x0 = i * passo, xm = x0 + passo / 2, x1 = x0 + passo;
      fio += ` Q${xm} 14 ${x1} 2`;
      const by = 8 + 2;
      bol += `<g class="lz" style="--i:${i % 7};--c:${cores[i % cores.length]}"><rect x="${xm - 2.5}" y="${by - 2}" width="5" height="4" rx="1" fill="var(--nl-fio)"/><ellipse class="lp" cx="${xm}" cy="${by + 6}" rx="4.2" ry="6"/></g>`;
    }
    el.innerHTML = `<svg viewBox="0 0 ${W} 26" width="${W}" height="26" preserveAspectRatio="xMinYMin meet"><path d="${fio}" fill="none" stroke="var(--nl-fio)" stroke-width="1.4"/>${bol}</svg>`;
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
    if (!document.querySelector('.natal-presente')) {
      document.body.insertAdjacentHTML('beforeend', `<button class="natal-presente" type="button" aria-label="Presente de Natal: toque para abrir" title="Presente de Natal">${PRESENTE}<span class="brilho" aria-hidden="true">✨</span></button>`);
      document.querySelector('.natal-presente').onclick = (e) => abrirPresente(e.currentTarget);
    }
    atualizarPresente(); clearInterval(enfeitar.t); enfeitar.t = setInterval(atualizarPresente, 60000);
    gorros();
    obs = obs || new MutationObserver(() => { cancelAnimationFrame(vigia); vigia = requestAnimationFrame(gorros); });
    for (const id of ['pet', 'pet2']) { const p = document.getElementById(id); if (p) obs.observe(p, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] }); }
  }
  function desenfeitar() {
    document.documentElement.classList.remove('natal');
    clearInterval(enfeitar.t);
    document.querySelectorAll('.natal-luzes, .natal-gorro-marca, .natal-monte, .natal-arvore, .natal-presente, .natal-confete, .natal-estrela, .natal-gorro, .natal-nota').forEach((e) => e.remove());
    obs?.disconnect();
  }

  const GORRO = (linha) => `<path d="M-21 0 C-17 -20 -4 -32 11 -31 C19 -30 25 -24 27 -14 C21 -19 15 -19 10 -15 C14 -10 18 -5 20 0 Z" fill="#d8343f" stroke="${linha}" stroke-width="2" stroke-linejoin="round"/>
    <path d="M-12 -12 C-8 -20 0 -26 8 -27" fill="none" stroke="#ff8a8f" stroke-width="2.4" stroke-linecap="round" opacity=".6"/>
    <rect x="-24" y="-5" width="48" height="11" rx="5.5" fill="#fffdf8" stroke="${linha}" stroke-width="1.8"/>
    <circle cx="28" cy="-13" r="6.2" fill="#fffdf8" stroke="${linha}" stroke-width="1.8"/>`;
  // Chifrinhos de rena (prêmio do presente): dois galhos com tiara e um sininho.
  const RENA = (linha) => { const galho = 'M0 0 C-2 -10 -6 -18 -12 -26 M-4 -10 C-9 -12 -13 -12 -17 -10 M-8 -19 C-6 -24 -5 -28 -6 -33';
    return `<path d="M-20 2 Q0 -8 20 2" fill="none" stroke="${linha}" stroke-width="5.5" stroke-linecap="round"/><path d="M-20 2 Q0 -8 20 2" fill="none" stroke="#d8343f" stroke-width="3" stroke-linecap="round"/>
    ${[-1, 1].map((l) => `<g transform="translate(${l * 13} -2) scale(${-l} 1)"><path d="${galho}" fill="none" stroke="${linha}" stroke-width="6.5" stroke-linecap="round"/><path d="${galho}" fill="none" stroke="#a8743f" stroke-width="4" stroke-linecap="round"/></g>`).join('')}
    <circle cx="0" cy="-4" r="4.2" fill="#f2c23a" stroke="${linha}" stroke-width="1.5"/>`; };
  let acessAtual = '';
  function trocarAcessorio() { document.querySelectorAll('.natal-gorro').forEach((e) => e.remove()); acessAtual = cfg().acessorio; gorros(); }

  // Gorro de Papai Noel na cabeça de cada bichinho, de frente e de perfil. Ele entra dentro do grupo da cabeça,
  // então acompanha todos os movimentos. A posição sai do maior círculo/elipse da cabeça (a cabeça em si).
  function gorros() {
    if (!ativo) return;
    if (acessAtual && acessAtual !== cfg().acessorio) return trocarAcessorio();
    acessAtual = cfg().acessorio;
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
        g.innerHTML = cfg().acessorio === 'rena' ? RENA(linha) : GORRO(linha);
        pai.appendChild(g);
      }
    }
  }

  // ----- presente de Natal -----
  const PRESENTE = `<svg viewBox="0 0 60 60" aria-hidden="true"><ellipse cx="30" cy="57" rx="24" ry="3" fill="rgba(0,0,0,.14)"/>
    <rect x="9" y="27" width="42" height="29" rx="3" fill="#2f8a57" stroke="#1d5e3a" stroke-width="2"/><rect x="26" y="27" width="8" height="29" fill="#f2c23a"/>
    <g class="tampa"><rect x="5" y="18" width="50" height="11" rx="3" fill="#36a065" stroke="#1d5e3a" stroke-width="2"/><rect x="26" y="18" width="8" height="11" fill="#f2c23a"/>
    <path d="M30 18 C22 6 12 8 16 15 C18 18 26 18 30 18 C34 18 42 18 44 15 C48 8 38 6 30 18Z" fill="#e23b46" stroke="#9c1f29" stroke-width="1.8" stroke-linejoin="round"/></g></svg>`;
  const presentePronto = () => Date.now() - (cfg().presenteEm || 0) >= PRESENTE_INTERVALO;
  function atualizarPresente() { document.querySelector('.natal-presente')?.classList.toggle('tem', presentePronto()); }
  function confete(el) {
    const r = el.getBoundingClientRect(), cores = ['#e23b46', '#2fa36b', '#f2b630', '#4a8ff0', '#e86fb4', '#ffffff'];
    for (let i = 0; i < 26; i++) {
      const c = document.createElement('span'); c.className = 'natal-confete'; c.style.left = `${r.left + r.width / 2}px`; c.style.top = `${r.top + r.height * 0.3}px`;
      const a = -Math.PI / 2 + (Math.random() - 0.5) * 2.2, v = 60 + Math.random() * 110;
      c.style.setProperty('--dx', `${Math.cos(a) * v}px`); c.style.setProperty('--dy', `${Math.sin(a) * v}px`); c.style.setProperty('--r', `${Math.random() * 720 - 360}deg`);
      c.style.background = cores[i % cores.length]; document.body.appendChild(c); setTimeout(() => c.remove(), 1300);
    }
  }
  function estrelaCadente() {
    const e = document.createElement('span'); e.className = 'natal-estrela'; e.setAttribute('aria-hidden', 'true'); e.textContent = '⭐';
    e.style.top = `${60 + Math.random() * window.innerHeight * 0.25}px`; document.body.appendChild(e); setTimeout(() => e.remove(), 2200); efeito('estrela');
  }
  const PREMIOS = [
    ['petisco', 'Presente: biscoito de gengibre para os bichinhos! 🍪', () => visiveis().forEach((m, i) => setTimeout(() => m.petisco?.(), 300 + i * 400))],
    ['show', 'Presente: show de Natal! Os bichinhos vão cantar. 🎤', () => { if (!tocando) setTimeout(() => tocar(), 600); }],
    ['nevasca', 'Presente: nevasca mágica! ❄️', () => nevasca(20000)],
    ['rena', '', () => trocarAcessorio()],
    ['danca', 'Presente: dança de Natal! 💃', () => { efeito('guizos'); visiveis().forEach((m, i) => setTimeout(() => m.comando?.('danca'), i * 250)); }],
    ['estrela', 'Presente: uma estrela cadente! Faça um pedido. ⭐', () => estrelaCadente()],
  ];
  let ultimoPremio = '';
  function abrirPresente(b) {
    if (b.classList.contains('abrindo')) return;
    if (!presentePronto()) {
      const h = new Date((cfg().presenteEm || 0) + PRESENTE_INTERVALO).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
      b.classList.remove('balanca'); void b.offsetWidth; b.classList.add('balanca'); efeito('ding');
      return toast?.(`Você já abriu o presente. O próximo chega às ${h}. 🎁`);
    }
    const lista = PREMIOS.filter(([k]) => k !== ultimoPremio), [k, msg0, fazer] = lista[Math.floor(Math.random() * lista.length)];
    ultimoPremio = k;
    const rena = k === 'rena' ? (cfg().acessorio === 'rena' ? 'gorro' : 'rena') : null;
    const msg = k === 'rena' ? (rena === 'rena' ? 'Presente: fantasia de rena para os bichinhos! 🦌' : 'Presente: gorro novo de Papai Noel! 🎅') : msg0;
    salvar({ ...cfg(), presenteEm: Date.now(), ...(rena ? { acessorio: rena } : {}) });
    b.classList.add('abrindo'); efeito('presente'); setTimeout(() => confete(b), 380);
    setTimeout(() => { fazer(); toast?.(msg); if (k !== 'petisco' && k !== 'danca') visiveis().forEach((m) => m.reagir('comemora')); }, 900);
    setTimeout(() => { b.classList.remove('abrindo'); atualizarPresente(); }, 1800);
  }
  function nevasca(ms) {
    if (reduzir.matches) return;
    const temp = !neve; if (temp) neve = criarNeve();
    neve.forte(ms); if (temp) setTimeout(() => { if (!(ativo && cfg().neve) && neve) { neve.remover(); neve = null; } }, ms + 4000);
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
    if (e.target.closest?.('.dlg .btn.pri:not(.natal-tocar)')) return efeito('ding');
    const pe = e.target.closest?.('.pet'); if (pe) { const m = mundos().find((x) => x?.el === pe); if (m) efeito('bicho', m.tipo); }
  }, true);

  return {
    aplicar, tocar, parar, efeito, gorros, trocarAcessorio, MUSICAS,
    get musica() { return tocando?.musica || ''; },
    get ativo() { return ativo; }, get tocando() { return !!tocando; }, ligado,
    async definir(patch) { await salvar({ ...cfg(), ...patch }); aplicar(); if (patch.acessorio) trocarAcessorio(); },
  };
}
