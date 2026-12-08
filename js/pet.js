// Bichinho de estimação: desenho (SVG), sons (Web Audio, sem arquivos) e corações.
// Nomes globais com prefixo PET_ para não colidir no arquivo único (build-single.py).

export const PET_TIPOS = [
  ['gato', 'Gato'], ['cachorro', 'Cachorro'], ['coelho', 'Coelho'], ['cavalo', 'Cavalo'], ['passaro', 'Passarinho'],
];
export const PET_CORES = [
  ['#e8a15b', 'Caramelo'], ['#f4ead8', 'Creme'], ['#fbfbfb', 'Branco'], ['#9aa0a6', 'Cinza'],
  ['#3b3533', 'Preto'], ['#7a4b33', 'Chocolate'], ['#f2a7b8', 'Rosa'], ['#9cc6e8', 'Azul'],
];
// Pelagens especiais (só para o gato).
export const PET_GATOS = [['frajola', 'Frajola'], ['preto', 'Gato preto']];
export const PET_PADRAO = { ligado: true, tipo: 'gato', cor: '#e8a15b', nome: '', som: true, andar: true };

function petMix(hex, alvo, k) {
  const a = parseInt(hex.slice(1), 16), b = parseInt(alvo.slice(1), 16);
  const ch = (x, s) => (x >> s) & 255, m = (s) => Math.round(ch(a, s) * (1 - k) + ch(b, s) * k);
  return '#' + ((1 << 24) + (m(16) << 16) + (m(8) << 8) + m(0)).toString(16).slice(1);
}
function petLum(hex) { const n = parseInt(hex.slice(1), 16); return (0.299 * ((n >> 16) & 255) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255; }

// Desenho de frente, estilo fofinho. viewBox 120×120.
export function petPaleta(tipo, cor) {
  const frajola = tipo === 'gato' && cor === 'frajola', gatoPreto = tipo === 'gato' && cor === 'preto';
  const c = frajola ? '#2b2624' : gatoPreto ? '#1c1817' : /^#[0-9a-f]{6}$/i.test(cor || '') ? cor : PET_PADRAO.cor;
  const escuro = petLum(c) < 0.3;
  let claro = escuro ? petMix(c, '#ffffff', 0.25) : petMix(c, '#ffffff', 0.55);
  const fundo = escuro ? petMix(c, '#ffffff', 0.12) : petMix(c, '#000000', 0.28);
  const linha = escuro ? '#0d0b0a' : petMix(c, '#2a1d16', 0.75);
  let olho = escuro ? '#f3e8da' : '#2a1d16', brilho = escuro ? '#2a1d16' : '#ffffff';
  if (frajola) claro = '#fbfaf7';
  if (gatoPreto) { olho = '#d8d33c'; brilho = '#ffffff'; claro = petMix(c, '#ffffff', 0.08); }
  return { c, claro, fundo, linha, olho, brilho, frajola, gatoPreto, escuro, rosa: '#f4a3b5' };
}
export function petSVG(tipo, cor, raca) {
  if (tipo === 'cachorro' && raca && raca !== 'classico') return petCaoFrente(cor, raca);
  const frajola = tipo === 'gato' && cor === 'frajola', gatoPreto = tipo === 'gato' && cor === 'preto';
  const c = frajola ? '#2b2624' : gatoPreto ? '#1c1817' : /^#[0-9a-f]{6}$/i.test(cor || '') ? cor : PET_PADRAO.cor;
  const escuro = petLum(c) < 0.3;
  let claro = escuro ? petMix(c, '#ffffff', 0.25) : petMix(c, '#ffffff', 0.55);
  const fundo = escuro ? petMix(c, '#ffffff', 0.12) : petMix(c, '#000000', 0.28);
  const linha = escuro ? '#0d0b0a' : petMix(c, '#2a1d16', 0.75);
  let olho = escuro ? '#f3e8da' : '#2a1d16', brilho = escuro ? '#2a1d16' : '#ffffff';
  if (frajola) claro = '#fbfaf7';
  if (gatoPreto) { olho = '#d8d33c'; brilho = '#ffffff'; claro = petMix(c, '#ffffff', 0.08); }
  const rosa = '#f4a3b5';
  const olhos = (y = 60, dx = 13) => `<g class="pet-olhos">
      <ellipse cx="${60 - dx}" cy="${y}" rx="5" ry="6" fill="${olho}"/><ellipse cx="${60 + dx}" cy="${y}" rx="5" ry="6" fill="${olho}"/>
      ${gatoPreto ? `<ellipse cx="${60 - dx}" cy="${y}" rx="1.4" ry="4.6" fill="#120f0e"/><ellipse cx="${60 + dx}" cy="${y}" rx="1.4" ry="4.6" fill="#120f0e"/>` : ''}
      <circle cx="${61.5 - dx}" cy="${y - 2}" r="1.7" fill="${brilho}"/><circle cx="${61.5 + dx}" cy="${y - 2}" r="1.7" fill="${brilho}"/></g>
    <ellipse cx="${60 - dx - 7}" cy="${y + 9}" rx="5" ry="3" fill="${rosa}" opacity=".55"/><ellipse cx="${60 + dx + 7}" cy="${y + 9}" rx="5" ry="3" fill="${rosa}" opacity=".55"/>`;
  const corpo = `<g class="pet-barriga"><ellipse class="pet-corpo" cx="60" cy="96" rx="27" ry="19" fill="${c}" stroke="${linha}" stroke-width="2"/>
    <ellipse cx="60" cy="100" rx="15" ry="11" fill="${claro}"/>
    <ellipse cx="47" cy="112" rx="7" ry="4.5" fill="${frajola ? claro : c}" stroke="${linha}" stroke-width="2"/><ellipse cx="73" cy="112" rx="7" ry="4.5" fill="${frajola ? claro : c}" stroke="${linha}" stroke-width="2"/></g>`;
  let atras = '', orelhas = '', cabeca = '', rosto = '';
  const st = `stroke="${linha}" stroke-width="2" stroke-linejoin="round"`;
  if (tipo === 'cachorro') {
    atras = `<path class="pet-rabo" d="M84 96 q16 -6 14 -22" fill="none" stroke="${linha}" stroke-width="9" stroke-linecap="round"/><path class="pet-rabo" d="M84 96 q16 -6 14 -22" fill="none" stroke="${c}" stroke-width="5" stroke-linecap="round"/>`;
    cabeca = `<ellipse cx="60" cy="58" rx="31" ry="28" fill="${c}" ${st}/>`;
    orelhas = `<g class="pet-orelhas"><path d="M33 42 q-14 4 -10 28 q2 8 10 4 q4 -14 6 -26z" fill="${fundo}" ${st}/><path d="M87 42 q14 4 10 28 q-2 8 -10 4 q-4 -14 -6 -26z" fill="${fundo}" ${st}/></g>`;
    rosto = `${olhos(55)}<ellipse cx="60" cy="72" rx="13" ry="10" fill="${claro}"/><ellipse cx="60" cy="67" rx="5" ry="3.6" fill="${linha}"/>
      <path d="M60 70 v4 M54 76 q6 4 12 0" fill="none" stroke="${linha}" stroke-width="2" stroke-linecap="round"/>
      <path class="pet-lingua" d="M57 77 q3 7 6 0" fill="${rosa}" stroke="${linha}" stroke-width="1.5"/>`;
  } else if (tipo === 'coelho') {
    atras = `<circle class="pet-rabo" cx="86" cy="104" r="7" fill="${claro}" ${st}/>`;
    orelhas = `<g class="pet-orelhas"><ellipse cx="46" cy="20" rx="8" ry="22" fill="${c}" ${st} transform="rotate(-10 46 40)"/><ellipse cx="46" cy="22" rx="3.5" ry="15" fill="${rosa}" transform="rotate(-10 46 40)"/>
      <ellipse cx="74" cy="20" rx="8" ry="22" fill="${c}" ${st} transform="rotate(10 74 40)"/><ellipse cx="74" cy="22" rx="3.5" ry="15" fill="${rosa}" transform="rotate(10 74 40)"/></g>`;
    cabeca = `<ellipse cx="60" cy="62" rx="28" ry="25" fill="${c}" ${st}/>`;
    rosto = `${olhos(60, 12)}<path d="M57 69 l3 3 l3 -3z" fill="${rosa}" stroke="${linha}" stroke-width="1.2" stroke-linejoin="round"/>
      <path d="M60 72 v3 M60 75 q-4 3 -7 0 M60 75 q4 3 7 0" fill="none" stroke="${linha}" stroke-width="1.8" stroke-linecap="round"/>
      <rect x="57.5" y="76" width="5" height="4" rx="1" fill="#fff" stroke="${linha}" stroke-width="1"/>`;
  } else if (tipo === 'passaro') {
    const bico = '#f3a23a';
    return `<svg class="pet-svg" viewBox="0 0 120 124" aria-hidden="true" data-tipo="passaro">
    <g class="pet-tudo">
      <path class="pet-rabo" d="M60 96 l-12 22 l12 -6 l12 6z" fill="${fundo}" ${st}/>
      <g class="pet-asa pet-asa-e"><path d="M34 66 q-26 4 -24 26 q14 0 26 -12z" fill="${fundo}" ${st}/></g>
      <g class="pet-asa pet-asa-d"><path d="M86 66 q26 4 24 26 q-14 0 -26 -12z" fill="${fundo}" ${st}/></g>
      <g class="pet-barriga"><ellipse class="pet-corpo" cx="60" cy="70" rx="30" ry="32" fill="${c}" ${st}/>
      <ellipse cx="60" cy="82" rx="18" ry="17" fill="${claro}"/></g>
      <path d="M52 40 q2 -14 8 -10 q4 -10 8 2" fill="none" stroke="${linha}" stroke-width="2" stroke-linecap="round"/>
      <path d="M53 40 q2 -10 7 -7 q4 -7 7 2z" fill="${c}"/>
      <g class="pet-cabeca">${olhos(60, 12).replace(/cy="(\d+(?:\.\d+)?)" rx="5" ry="3"/g, 'cy="$1" rx="4" ry="2.5"')}
        <path d="M54 67 l6 9 l6 -9z" fill="${bico}" stroke="${linha}" stroke-width="1.6" stroke-linejoin="round"/></g>
      <path d="M52 101 v8 m-4 0 h8 M68 101 v8 m-4 0 h8" stroke="${bico}" stroke-width="2.4" stroke-linecap="round"/>
    </g></svg>`;
  } else if (tipo === 'cavalo') {
    atras = `<path class="pet-rabo" d="M84 92 q18 2 12 26 q-8 -6 -14 -16z" fill="${fundo}" ${st}/>`;
    orelhas = `<g class="pet-orelhas"><path d="M40 30 l2 -18 l12 14z" fill="${c}" ${st}/><path d="M80 30 l-2 -18 l-12 14z" fill="${c}" ${st}/>
      <path d="M43 26 l1 -8 l5 6z" fill="${rosa}"/><path d="M77 26 l-1 -8 l-5 6z" fill="${rosa}"/></g>`;
    cabeca = `<ellipse cx="60" cy="50" rx="25" ry="24" fill="${c}" ${st}/><ellipse cx="60" cy="74" rx="19" ry="15" fill="${claro}" ${st}/>
      <path d="M48 28 q6 -12 12 -4 q6 -10 12 4 q-6 4 -12 2 q-6 2 -12 -2z" fill="${fundo}" ${st}/>`;
    rosto = `${olhos(49, 12)}<ellipse cx="53" cy="75" rx="2.6" ry="3.2" fill="${linha}"/><ellipse cx="67" cy="75" rx="2.6" ry="3.2" fill="${linha}"/>
      <path d="M53 83 q7 4 14 0" fill="none" stroke="${linha}" stroke-width="2" stroke-linecap="round"/>`;
  } else { // gato
    atras = `<path class="pet-rabo" d="M84 100 q20 -2 16 -24 q-2 -8 -8 -6" fill="none" stroke="${linha}" stroke-width="9" stroke-linecap="round"/><path class="pet-rabo" d="M84 100 q20 -2 16 -24 q-2 -8 -8 -6" fill="none" stroke="${c}" stroke-width="5" stroke-linecap="round"/>`;
    orelhas = `<g class="pet-orelhas"><path d="M33 46 l3 -30 l22 16z" fill="${c}" ${st}/><path d="M87 46 l-3 -30 l-22 16z" fill="${c}" ${st}/>
      <path d="M38 38 l2 -14 l10 8z" fill="${rosa}"/><path d="M82 38 l-2 -14 l-10 8z" fill="${rosa}"/></g>`;
    cabeca = `<ellipse cx="60" cy="58" rx="31" ry="27" fill="${c}" ${st}/>`;
    rosto = `${frajola ? `<path d="M60 58 q-5 4 -7 9 q-12 1 -14 9 q8 8 21 8 q13 0 21 -8 q-2 -8 -14 -9 q-2 -5 -7 -9z" fill="${claro}"/>` : ''}${olhos(57)}<path d="M57 66 l3 3 l3 -3z" fill="${rosa}" stroke="${linha}" stroke-width="1.2" stroke-linejoin="round"/>
      <path d="M60 69 v2 M60 71 q-4 4 -7 0 M60 71 q4 4 7 0" fill="none" stroke="${linha}" stroke-width="1.8" stroke-linecap="round"/>
      <path d="M34 64 l-12 -2 M34 69 l-12 2 M86 64 l12 -2 M86 69 l12 2" stroke="${escuro ? '#d9d2c8' : linha}" stroke-width="1.4" stroke-linecap="round" opacity=".7"/>`;
  }
  return `<svg class="pet-svg" viewBox="0 0 120 124" aria-hidden="true" data-tipo="${tipo}">
    <g class="pet-tudo">${atras}${corpo}<g class="pet-cabeca">${orelhas}${cabeca}${rosto}</g></g></svg>`;
}

// ---------- Sons (sintetizados) ----------
let PET_ctx = null;
function petAudio() {
  const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null;
  PET_ctx = PET_ctx || new AC(); if (PET_ctx.state === 'suspended') PET_ctx.resume();
  return PET_ctx;
}
function petVoz(ctx, { t0, dur, freqs, tipo = 'sawtooth', filtro = 1200, q = 4, vol = 0.18, vib = 0, vibHz = 7 }) {
  const o = ctx.createOscillator(), g = ctx.createGain(), f = ctx.createBiquadFilter();
  o.type = tipo; f.type = 'bandpass'; f.frequency.value = filtro; f.Q.value = q;
  o.frequency.setValueAtTime(freqs[0], t0);
  freqs.slice(1).forEach((fr, i) => o.frequency.exponentialRampToValueAtTime(fr, t0 + (dur * (i + 1)) / (freqs.length - 1)));
  if (vib) { const l = ctx.createOscillator(), lg = ctx.createGain(); l.frequency.value = vibHz; lg.gain.value = vib; l.connect(lg).connect(o.frequency); l.start(t0); l.stop(t0 + dur + 0.05); }
  g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(vol, t0 + Math.min(0.04, dur / 4));
  g.gain.setValueAtTime(vol, t0 + dur * 0.7); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  o.connect(f).connect(g).connect(ctx.destination); o.start(t0); o.stop(t0 + dur + 0.05);
}
// Voz com formantes: fonte (dente de serra) passando por filtros que imitam a boca do bicho.
// pitch e cada formante são listas de pontos ao longo da duração.
function petFormante(ctx, { t0, dur, pitch, forms, vol = 0.14, vib = 0, vibHz = 6, tipo = 'sawtooth', am = 0, amHz = 24, ataque = 0.03 }) {
  const o = ctx.createOscillator(), mix = ctx.createGain(), g = ctx.createGain();
  o.type = tipo; mix.gain.value = 1;
  const rampa = (param, pts) => { param.setValueAtTime(pts[0], t0); pts.slice(1).forEach((v, i) => param.linearRampToValueAtTime(v, t0 + (dur * (i + 1)) / (pts.length - 1))); };
  rampa(o.frequency, pitch);
  for (const [fs, q, ganho] of forms) {
    const f = ctx.createBiquadFilter(), fg = ctx.createGain(); f.type = 'bandpass'; f.Q.value = q; rampa(f.frequency, fs); fg.gain.value = ganho;
    o.connect(f).connect(fg).connect(mix);
  }
  if (vib) { const l = ctx.createOscillator(), lg = ctx.createGain(); l.frequency.value = vibHz; lg.gain.value = vib; l.connect(lg).connect(o.frequency); l.start(t0); l.stop(t0 + dur + 0.05); }
  g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(vol, t0 + Math.min(ataque, dur / 3));
  g.gain.setValueAtTime(vol, t0 + dur * 0.62); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  if (am) { const l = ctx.createOscillator(), lg = ctx.createGain(), base = ctx.createGain(); l.frequency.value = amHz; lg.gain.value = am; base.gain.value = 1 - am; l.connect(lg).connect(base.gain); mix.connect(base).connect(g); l.start(t0); l.stop(t0 + dur + 0.05); }
  else mix.connect(g);
  g.connect(ctx.destination); o.start(t0); o.stop(t0 + dur + 0.05);
}
// Sopro / ruído filtrado (fungada, bufada, latido áspero, água).
function petSopro(ctx, { t0, dur, filtro = 1200, filtro2, q = 1, vol = 0.1, tipo = 'bandpass', ataque = 0.01 }) {
  const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
  s.buffer = petRuido(ctx); s.loop = true; f.type = tipo; f.Q.value = q; f.frequency.setValueAtTime(filtro, t0);
  if (filtro2) f.frequency.exponentialRampToValueAtTime(filtro2, t0 + dur);
  g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(vol, t0 + ataque); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  s.connect(f).connect(g).connect(ctx.destination); s.start(t0); s.stop(t0 + dur + 0.05);
}
const PET_rnd = (a, b) => a + Math.random() * (b - a);
// Cada bicho tem vários jeitos de "falar"; sem variante, sorteia um dos principais.
export const PET_VOZES = {
  gato: ['miau', 'miau', 'mew', 'mrrp', 'miaulongo'],
  cachorro: ['au', 'au', 'auau', 'yip', 'choro'],
  coelho: ['funga', 'guincho', 'funga', 'bate'],
  cavalo: ['relincho', 'bufa', 'relincho', 'ronco'],
  passaro: ['piu', 'trinado', 'canto', 'piu'],
};
export function petSom(tipo, variante) {
  const ctx = petAudio(); if (!ctx) return;
  const t = ctx.currentTime + 0.01, k = PET_rnd(0.9, 1.12);
  const v = variante || (PET_VOZES[tipo] || PET_VOZES.gato)[Math.floor(Math.random() * (PET_VOZES[tipo] || PET_VOZES.gato).length)];
  if (tipo === 'cachorro') {
    const latido = (t0, alto = 1) => {
      petFormante(ctx, { t0, dur: 0.16, pitch: [300 * k * alto, 470 * k * alto, 230 * k * alto], forms: [[[500, 900, 600], 3, 1], [[1200, 1700, 1100], 5, 0.6]], vol: 0.2, ataque: 0.008 });
      petSopro(ctx, { t0, dur: 0.12, filtro: 1100 * alto, q: 1.4, vol: 0.09 });
    };
    if (v === 'au') latido(t);
    else if (v === 'auau') { latido(t); latido(t + 0.24, 1.05); }
    else if (v === 'yip') { petFormante(ctx, { t0: t, dur: 0.1, pitch: [700 * k, 1100 * k, 800 * k], forms: [[[900, 1500], 4, 1], [[2200, 2600], 6, 0.5]], vol: 0.15, ataque: 0.005 }); petFormante(ctx, { t0: t + 0.16, dur: 0.1, pitch: [750 * k, 1150 * k, 820 * k], forms: [[[900, 1500], 4, 1]], vol: 0.13, ataque: 0.005 }); }
    else if (v === 'uivo') petFormante(ctx, { t0: t, dur: 1.8, pitch: [380 * k, 620 * k, 600 * k, 540 * k, 420 * k], forms: [[[450, 700, 650, 520, 420], 4, 1], [[900, 1100, 1000, 850, 800], 6, 0.5]], vol: 0.14, vib: 10, vibHz: 5, ataque: 0.25 });
    else petFormante(ctx, { t0: t, dur: 0.7, pitch: [900 * k, 1250 * k, 1050 * k], forms: [[[1100, 1500, 1200], 6, 1]], tipo: 'triangle', vol: 0.1, vib: 25, vibHz: 7, ataque: 0.1 }); // choro
  } else if (tipo === 'passaro') {
    const piu = (t0, f0, d = 0.09) => petFormante(ctx, { t0, dur: d, pitch: [f0, f0 * 1.45, f0 * 1.1], forms: [[[f0 * 1.2, f0 * 1.4], 1.2, 1]], tipo: 'sine', vol: 0.12, ataque: 0.008 });
    if (v === 'piu') [0, 0.15].forEach((d, i) => piu(t + d, 2700 * k + i * 300));
    else if (v === 'trinado') for (let i = 0; i < 9; i++) piu(t + i * 0.055, 3200 * k + Math.sin(i) * 200, 0.045);
    else { const notas = [2600, 3200, 2900, 3600, 3100, 3900]; notas.forEach((f, i) => piu(t + i * 0.13 + (i > 2 ? 0.08 : 0), f * k, 0.1 + (i === notas.length - 1 ? 0.12 : 0))); }
  } else if (tipo === 'coelho') {
    if (v === 'funga') for (let i = 0; i < 4; i++) petSopro(ctx, { t0: t + i * 0.09, dur: 0.06, filtro: 3800, q: 0.8, vol: 0.08, tipo: 'highpass' });
    else if (v === 'bate') { // pata no chão
      petFormante(ctx, { t0: t, dur: 0.16, pitch: [90, 55], forms: [[[120, 80], 1, 1]], tipo: 'sine', vol: 0.4, ataque: 0.004 });
      petSopro(ctx, { t0: t, dur: 0.08, filtro: 400, tipo: 'lowpass', vol: 0.12 });
    } else [0, 0.12].forEach((d, i) => petFormante(ctx, { t0: t + d, dur: 0.08, pitch: [1500 * k + i * 140, 2200 * k + i * 160], forms: [[[1900, 2400], 2, 1]], tipo: 'triangle', vol: 0.1, ataque: 0.01 }));
  } else if (tipo === 'cavalo') {
    if (v === 'bufa') { petSopro(ctx, { t0: t, dur: 0.6, filtro: 900, filtro2: 300, q: 0.7, vol: 0.18, tipo: 'lowpass', ataque: 0.05 }); petFormante(ctx, { t0: t, dur: 0.4, pitch: [70, 50], forms: [[[200, 150], 1, 1]], vol: 0.08, am: 0.9, amHz: 35 }); }
    else if (v === 'ronco') petFormante(ctx, { t0: t, dur: 0.7, pitch: [110 * k, 140 * k, 95 * k], forms: [[[350, 420, 300], 2, 1], [[900, 1000, 800], 4, 0.3]], vol: 0.13, am: 0.8, amHz: 18, ataque: 0.06 });
    else { // relincho: sobe tremendo e desce em degraus
      petFormante(ctx, { t0: t, dur: 1.25, pitch: [800 * k, 1350 * k, 1250 * k, 1050 * k, 800 * k, 520 * k], forms: [[[900, 1300, 1200, 1000, 750, 600], 4, 1], [[1900, 2400, 2200, 1900, 1500, 1200], 6, 0.5]], vol: 0.13, vib: 110, vibHz: 13, ataque: 0.05 });
      petSopro(ctx, { t0: t + 1.15, dur: 0.35, filtro: 700, filtro2: 250, tipo: 'lowpass', vol: 0.12 });
    }
  } else { // gato
    if (v === 'mew') petFormante(ctx, { t0: t, dur: 0.28, pitch: [700 * k, 950 * k, 820 * k], forms: [[[700, 1100, 900], 5, 1], [[2000, 2400, 1800], 7, 0.5]], vol: 0.14 });
    else if (v === 'mrrp') petFormante(ctx, { t0: t, dur: 0.32, pitch: [380 * k, 560 * k, 600 * k], forms: [[[400, 700, 800], 4, 1], [[1200, 1800, 2000], 6, 0.4]], vol: 0.15, am: 0.85, amHz: 28, ataque: 0.02 });
    else if (v === 'miaulongo') petFormante(ctx, { t0: t, dur: 1.1, pitch: [480 * k, 760 * k, 800 * k, 650 * k, 420 * k], forms: [[[350, 800, 950, 700, 400], 5, 1], [[2300, 1900, 1500, 1100, 800], 7, 0.55]], vol: 0.15, vib: 14, vibHz: 5.5 });
    else if (v === 'chiado') petSopro(ctx, { t0: t, dur: 0.5, filtro: 3000, q: 0.6, vol: 0.12, tipo: 'highpass', ataque: 0.02 });
    // "mi-a-u": formantes vão de i para a para u
    else petFormante(ctx, { t0: t, dur: 0.62, pitch: [520 * k, 820 * k, 760 * k, 470 * k], forms: [[[350, 850, 750, 420], 5, 1], [[2300, 1500, 1200, 850], 7, 0.55]], vol: 0.16, vib: 10, vibHz: 6 });
  }
}

// ---------- Corações ----------
export function petCoracoes(el, n = 7) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) n = 2;
  const r = el.getBoundingClientRect();
  for (let i = 0; i < n; i++) {
    const h = document.createElement('span');
    h.className = 'pet-coracao';
    h.innerHTML = '<svg viewBox="0 0 24 22"><path d="M12 21s-9-5.6-9-12A5 5 0 0 1 12 6a5 5 0 0 1 9 3c0 6.4-9 12-9 12z"/></svg>';
    const tam = 12 + Math.random() * 12;
    h.style.cssText = `left:${r.left + r.width / 2 - tam / 2 + (Math.random() - 0.5) * r.width * 0.6}px;top:${r.top + r.height * 0.3}px;width:${tam}px;height:${tam}px;` +
      `--dx:${Math.round((Math.random() - 0.5) * 90)}px;--sobe:${Math.round(70 + Math.random() * 70)}px;--rot:${Math.round((Math.random() - 0.5) * 50)}deg;` +
      `animation-delay:${i * 70}ms;color:${['#e85d75', '#f28aa0', '#ff6f91', '#d94f6a'][i % 4]}`;
    document.body.appendChild(h);
    setTimeout(() => h.remove(), 1700 + i * 70);
  }
}


// ---------- Raças de cachorro (desenho paramétrico, de frente e de lado) ----------
export const PET_RACAS = [
  ['classico', 'Fofinho (clássico)', {}],
  ['caramelo', 'Vira-lata caramelo', { cor: '#d9963f', orelha: 'semi', focinho: 'medio', rabo: 'curvo', marcas: ['peito'] }],
  ['fiapo', 'Fiapo de manga', { cor: '#e9c77f', orelha: 'pequena', focinho: 'curto', pelo: 'desgrenhado', tam: 0.82, pernas: 0.8, rabo: 'pluma', marcas: ['peito'] }],
  ['pitbull', 'Pitbull', { cor: '#8b8f99', orelha: 'rosa', focinho: 'largo', cabeca: 1.12, corpoL: 1.12, rabo: 'fino', marcas: ['peito', 'listra'] }],
  ['salsicha', 'Salsicha', { cor: '#9a4a2a', orelha: 'longa', focinho: 'longo', pernas: 0.45, corpoC: 1.35, rabo: 'fino', tam: 0.92 }],
  ['poodle', 'Poodle', { cor: '#f4ead8', orelha: 'pompom', focinho: 'longo', pelo: 'pompom', rabo: 'pompom' }],
  ['husky', 'Husky', { cor: '#7d8590', orelha: 'empe', focinho: 'medio', rabo: 'enrolado', marcas: ['husky'], olho: '#4f9de0' }],
  ['pug', 'Pug', { cor: '#e3c79c', orelha: 'botao', focinho: 'chato', rabo: 'enrolado', marcas: ['mascara', 'rugas'], tam: 0.85, pernas: 0.8, cabeca: 1.06 }],
  ['golden', 'Golden', { cor: '#e2a85a', orelha: 'longa', focinho: 'medio', pelo: 'fofo', rabo: 'pluma' }],
  ['labrador', 'Labrador', { cor: '#2d2826', orelha: 'caida', focinho: 'medio', rabo: 'fino' }],
  ['dalmata', 'Dálmata', { cor: '#fbfbfb', orelha: 'caida', focinho: 'medio', marcas: ['pintas'], rabo: 'fino' }],
  ['chihuahua', 'Chihuahua', { cor: '#dcb27c', orelha: 'grande', focinho: 'curto', tam: 0.72, olhoG: 1.25, rabo: 'fino', pernas: 0.9 }],
  ['pastor', 'Pastor-alemão', { cor: '#c98b4a', orelha: 'empe', focinho: 'longo', marcas: ['sela', 'focinhoEscuro'], rabo: 'pluma' }],
  ['shihtzu', 'Shih-tzu', { cor: '#f1e6d6', orelha: 'longa', focinho: 'chato', pelo: 'longo', marcas: ['manchaCab', 'laco'], tam: 0.82, pernas: 0.65 }],
  ['border', 'Border collie', { cor: '#2b2624', orelha: 'semi', focinho: 'longo', marcas: ['colar', 'listraBranca'], rabo: 'pluma' }],
  ['beagle', 'Beagle', { cor: '#c98545', orelha: 'longa', focinho: 'medio', marcas: ['sela', 'peito', 'listraBranca'], rabo: 'fino' }],
  ['bulldog', 'Buldogue francês', { cor: '#b9aea2', orelha: 'morcego', focinho: 'chato', tam: 0.82, pernas: 0.72, corpoL: 1.12, rabo: 'cotoco', marcas: ['peito'] }],
  ['lulu', 'Lulu da Pomerânia', { cor: '#e48a3a', orelha: 'pequena', focinho: 'curto', pelo: 'fofo', tam: 0.78, pernas: 0.6, rabo: 'enrolado' }],
];
export const petRaca = (r) => (PET_RACAS.find((x) => x[0] === r) || PET_RACAS[0])[2];
// Contorno felpudo: elipse com bolinhas.
function PET_fofo(cx, cy, rx, ry, n = 16, amp = 2.4, bico = false) {
  let d = '';
  for (let i = 0; i <= n; i++) {
    const a = (i / n) * Math.PI * 2, a2 = ((i + 0.5) / n) * Math.PI * 2, k = bico ? 1.12 : 1.06;
    const x = cx + Math.cos(a) * rx, y = cy + Math.sin(a) * ry, mx = cx + Math.cos(a2) * rx * k + Math.cos(a2) * amp, my = cy + Math.sin(a2) * ry * k + Math.sin(a2) * amp;
    d += i === 0 ? `M${x.toFixed(1)} ${y.toFixed(1)}` : ` Q${mx.toFixed(1)} ${my.toFixed(1)} ${x.toFixed(1)} ${y.toFixed(1)}`;
  }
  return d + 'z';
}
function PET_forma(cx, cy, rx, ry, pelo, fill, st, cls = '') {
  const c = cls ? ` class="${cls}"` : '';
  if (pelo === 'fofo' || pelo === 'longo') return `<path${c} d="${PET_fofo(cx, cy, rx, ry, 18, 2.2)}" fill="${fill}" ${st}/>`;
  if (pelo === 'desgrenhado') return `<path${c} d="${PET_fofo(cx, cy, rx, ry, 13, 3.4, true)}" fill="${fill}" ${st}/>`;
  if (pelo === 'pompom') return `<path${c} d="${PET_fofo(cx, cy, rx, ry, 22, 1.6)}" fill="${fill}" ${st}/>`;
  return `<ellipse${c} cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${fill}" ${st}/>`;
}
function petCaoCores(P, R) {
  const escuro = R.cor && P.escuro ? petMix(P.c, '#ffffff', 0.2) : petMix(P.c, '#1c1410', 0.62);
  const branco = '#fbfaf7';
  return { escuro, branco, olho: R.olho || P.olho };
}
export function petCaoFrente(cor, raca) {
  const R = petRaca(raca), P = petPaleta('cachorro', cor), { c, claro, fundo, linha, rosa, brilho } = P, K = petCaoCores(P, R);
  const st = `stroke="${linha}" stroke-width="2" stroke-linejoin="round"`, M = R.marcas || [], hw = R.cabeca || 1, bw = R.corpoL || 1, og = R.olhoG || 1;
  const sem = PET_semente(raca + cor);
  // rabo
  const rs = { curvo: ['M84 96 q16 -6 14 -22', 9, 5], fino: ['M84 98 q14 -4 12 -20', 6, 3], enrolado: ['M84 94 q14 0 12 -12 q-2 -8 -10 -4', 9, 5], pluma: ['M84 96 q18 -4 16 -24', 13, 9], pompom: ['M84 96 q12 -4 12 -18', 5, 2.5], cotoco: ['M84 98 q5 -2 6 -6', 8, 4] }[R.rabo || 'curvo'];
  let atras = `<path class="pet-rabo" d="${rs[0]}" fill="none" stroke="${linha}" stroke-width="${rs[1]}" stroke-linecap="round"/><path class="pet-rabo" d="${rs[0]}" fill="none" stroke="${R.rabo === 'pluma' ? claro : c}" stroke-width="${rs[2]}" stroke-linecap="round"/>`;
  if (R.rabo === 'pompom') atras += `<circle class="pet-rabo" cx="96" cy="77" r="7" fill="${c}" ${st}/>`;
  // corpo
  let corpo = `<g class="pet-barriga">${PET_forma(60, 96, 27 * bw, 19, R.pelo, c, st, 'pet-corpo')}`;
  if (M.includes('sela')) corpo += `<path d="M38 88 q22 -14 44 0 q-4 -8 -22 -10 q-18 2 -22 10z" fill="${K.escuro}"/>`;
  corpo += `<ellipse cx="60" cy="100" rx="${15 * bw}" ry="11" fill="${M.includes('peito') || M.includes('husky') || M.includes('colar') ? K.branco : claro}"/>`;
  if (M.includes('colar')) corpo += `<path d="M40 84 q20 10 40 0 v6 q-20 8 -40 0z" fill="${K.branco}"/>`;
  if (M.includes('pintas')) for (let i = 0; i < 7; i++) corpo += `<circle cx="${(40 + sem() * 40).toFixed(1)}" cy="${(86 + sem() * 20).toFixed(1)}" r="${(1.6 + sem() * 2.2).toFixed(1)}" fill="#1c1817"/>`;
  if (R.pelo === 'pompom') corpo += `<circle cx="44" cy="110" r="7" fill="${c}" ${st}/><circle cx="76" cy="110" r="7" fill="${c}" ${st}/>`;
  const pata = M.includes('husky') || M.includes('colar') || M.includes('listraBranca') ? K.branco : c;
  corpo += `<ellipse cx="47" cy="112" rx="7" ry="4.5" fill="${pata}" ${st}/><ellipse cx="73" cy="112" rx="7" ry="4.5" fill="${pata}" ${st}/></g>`;
  // orelhas (coordenadas da orelha esquerda; a direita é espelhada)
  const ore = {
    caida: `<path d="M33 42 q-14 4 -10 28 q2 8 10 4 q4 -14 6 -26z" fill="${fundo}" ${st}/>`,
    semi: `<path d="M34 44 l2 -26 l18 14z" fill="${c}" ${st}/><path d="M36 18 l-7 10 l8 3z" fill="${fundo}" ${st}/>`,
    empe: `<path d="M33 44 l3 -32 l20 16z" fill="${c}" ${st}/><path d="M38 36 l2 -16 l9 8z" fill="${M.includes('husky') ? K.branco : rosa}"/>`,
    pequena: `<path d="M38 38 l2 -16 l12 10z" fill="${c}" ${st}/>`,
    rosa: `<path d="M34 40 q-10 -4 -6 -14 q10 0 14 10z" fill="${fundo}" ${st}/>`,
    longa: `<path d="M32 42 q-16 6 -12 40 q4 8 12 2 q2 -24 6 -36z" fill="${fundo}" ${st}/>`,
    pompom: `<path d="${PET_fofo(26, 62, 9, 18, 12, 1.8)}" fill="${c}" ${st}/>`,
    grande: `<path d="M38 44 l-20 -30 l32 12z" fill="${c}" ${st}/><path d="M36 38 l-11 -16 l17 7z" fill="${rosa}"/>`,
    botao: `<path d="M34 34 q-10 0 -8 12 l12 -4z" fill="${K.escuro}" ${st}/>`,
    morcego: `<path d="M38 42 q-12 -28 2 -34 q12 6 10 28z" fill="${c}" ${st}/><path d="M40 36 q-6 -18 1 -22 q6 4 5 18z" fill="${rosa}"/>`,
  }[R.orelha || 'caida'];
  const orelhas = `<g class="pet-orelhas">${ore}<g style="transform-box:view-box;transform-origin:0 0" transform="translate(120 0) scale(-1 1)">${ore}</g></g>`;
  // cabeça
  const rx = 31 * hw;
  let cab = PET_forma(60, 58, rx, 28, R.pelo === 'desgrenhado' ? 'desgrenhado' : R.pelo === 'fofo' || R.pelo === 'longo' ? 'fofo' : R.pelo === 'pompom' ? '' : '', c, st);
  if (R.pelo === 'pompom') cab += `<path d="${PET_fofo(60, 32, 16, 10, 12, 1.6)}" fill="${c}" ${st}/>`;
  if (R.pelo === 'desgrenhado') cab += `<path d="M48 32 l3 -10 l4 8 l4 -11 l3 10 l5 -8 l1 11" fill="${c}" stroke="${linha}" stroke-width="1.8" stroke-linejoin="round"/>`;
  if (M.includes('husky')) cab += `<path d="M30 60 q4 -10 14 -8 q8 -2 10 8 q2 -10 6 -10 q4 0 6 10 q2 -10 10 -8 q10 -2 14 8 q-2 22 -30 24 q-28 -2 -30 -24z" fill="${K.branco}"/>`;
  if (M.includes('manchaCab')) cab += `<ellipse cx="46" cy="54" rx="10" ry="11" fill="${petMix(c, '#7a4b33', 0.75)}"/><ellipse cx="74" cy="54" rx="10" ry="11" fill="${petMix(c, '#7a4b33', 0.75)}"/>`;
  if (M.includes('listraBranca') || M.includes('listra')) cab += `<path d="M57 32 q3 -2 6 0 l${M.includes('listra') ? 0 : 3} 26 h-${M.includes('listra') ? 6 : 12}z" fill="${K.branco}"/>`;
  if (M.includes('pintas')) for (let i = 0; i < 5; i++) cab += `<circle cx="${(38 + sem() * 44).toFixed(1)}" cy="${(38 + sem() * 14).toFixed(1)}" r="${(1.4 + sem() * 1.8).toFixed(1)}" fill="#1c1817"/>`;
  if (M.includes('rugas')) cab += `<path d="M50 42 q10 -4 20 0 M52 47 q8 -3 16 0" fill="none" stroke="${linha}" stroke-width="1.4" stroke-linecap="round" opacity=".6"/>`;
  // olhos
  const oy = 55, odx = 13;
  const olhos = `<g class="pet-olhos"><ellipse cx="${60 - odx}" cy="${oy}" rx="${5 * og}" ry="${6 * og}" fill="${K.olho}"/><ellipse cx="${60 + odx}" cy="${oy}" rx="${5 * og}" ry="${6 * og}" fill="${K.olho}"/>` +
    (R.olho ? `<circle cx="${60 - odx}" cy="${oy}" r="${2.2 * og}" fill="#16120f"/><circle cx="${60 + odx}" cy="${oy}" r="${2.2 * og}" fill="#16120f"/>` : '') +
    `<circle cx="${61.5 - odx}" cy="${oy - 2}" r="${1.7 * og}" fill="${R.olho ? '#fff' : brilho}"/><circle cx="${61.5 + odx}" cy="${oy - 2}" r="${1.7 * og}" fill="${R.olho ? '#fff' : brilho}"/></g>` +
    `<ellipse cx="40" cy="64" rx="5" ry="3" fill="${rosa}" opacity=".55"/><ellipse cx="80" cy="64" rx="5" ry="3" fill="${rosa}" opacity=".55"/>`;
  // focinho
  const f = { medio: [72, 13, 10, 67, 5], longo: [74, 12, 12, 68, 5], curto: [70, 10, 7, 66, 4.2], chato: [68, 15, 9, 64, 5.6], largo: [72, 17, 11, 67, 5.6] }[R.focinho || 'medio'];
  const corFoc = M.includes('mascara') || M.includes('focinhoEscuro') ? K.escuro : M.includes('husky') || M.includes('listraBranca') ? K.branco : claro;
  let foc = `<ellipse cx="60" cy="${f[0]}" rx="${f[1]}" ry="${f[2]}" fill="${corFoc}"/>`;
  if (M.includes('mascara')) foc += `<ellipse cx="47" cy="${oy}" rx="8" ry="8" fill="${K.escuro}" opacity=".55"/><ellipse cx="73" cy="${oy}" rx="8" ry="8" fill="${K.escuro}" opacity=".55"/>`;
  foc += `<ellipse cx="60" cy="${f[3]}" rx="${f[4]}" ry="${f[4] * 0.72}" fill="${linha === '#0d0b0a' ? '#000' : linha}"/>`;
  const by = f[3] + 3;
  foc += `<path d="M60 ${by} v4 M54 ${by + 6} q6 4 12 0" fill="none" stroke="${M.includes('mascara') ? '#f3e8da' : linha}" stroke-width="2" stroke-linecap="round"/>`;
  foc += `<path class="pet-lingua" d="M57 ${by + 7} q3 7 6 0" fill="${rosa}" stroke="${linha}" stroke-width="1.5"/>`;
  if (R.focinho === 'chato') foc += `<path d="M44 62 q-3 4 0 8 M76 62 q3 4 0 8" fill="none" stroke="${linha}" stroke-width="1.3" opacity=".55"/>`;
  if (M.includes('laco')) foc += `<path d="M60 30 l-9 -6 v12z M60 30 l9 -6 v12z" fill="#f28aa0" stroke="${linha}" stroke-width="1.5" stroke-linejoin="round"/><circle cx="60" cy="30" r="2.6" fill="#e85d75" stroke="${linha}" stroke-width="1.2"/>`;
  const tam = R.tam || 1, tf = tam !== 1 ? ` style="transform-box:view-box;transform-origin:0 0" transform="translate(60 118) scale(${tam}) translate(-60 -118)"` : '';
  return `<svg class="pet-svg" viewBox="0 0 120 124" aria-hidden="true" data-tipo="cachorro" data-raca="${raca}">
    <g class="pet-tudo"><g${tf}>${atras}${corpo}<g class="pet-cabeca">${R.orelha === 'longa' || R.orelha === 'caida' || R.orelha === 'pompom' ? '' : orelhas}${cab}${R.orelha === 'longa' || R.orelha === 'caida' || R.orelha === 'pompom' ? orelhas : ''}${olhos}${foc}</g></g></g></svg>`;
}
export function petCaoLado(cor, raca) {
  const R = petRaca(raca), P = petPaleta('cachorro', cor), { c, claro, fundo, linha, rosa } = P, K = petCaoCores(P, R);
  const st = `stroke="${linha}" stroke-width="2" stroke-linejoin="round"`, M = R.marcas || [], sem = PET_semente(raca + cor + 'l');
  const L = 32 * (R.pernas || 1), bl = R.corpoC || 1, bw = R.corpoL || 1, hw = R.cabeca || 1;
  const topo = 98 - L, cy = topo - 2, rx = 32 * bl, ry = 17 * bw, cx = 66 - (bl - 1) * 8;
  const hx = cx + rx + 4, hy = cy - 20 + (bl > 1.2 ? 8 : 0), hr = 18 * hw;
  const pata = M.includes('husky') || M.includes('colar') || M.includes('listraBranca') ? K.branco : c;
  const perna = (cls, x, cor2) => `<g class="pl-perna ${cls}"><rect x="${x - 4.5}" y="${topo}" width="9" height="${L}" rx="4.5" fill="${cor2}" ${st}/><ellipse cx="${x + 1.5}" cy="${topo + L - 1}" rx="6.5" ry="3.6" fill="${cls === 'p3' || cls === 'p4' ? pata : fundo}" ${st}/></g>`;
  // rabo
  const tx = cx - rx + 6, ty = cy - 4;
  const rs = { curvo: [`M${tx} ${ty} q-14 -6 -12 -24`, 9, 5], fino: [`M${tx} ${ty} q-14 -2 -14 -18`, 6, 3], enrolado: [`M${tx} ${ty - 2} q-10 -12 -2 -18 q8 -2 6 8`, 9, 5], pluma: [`M${tx} ${ty} q-18 -2 -18 -24`, 13, 9], pompom: [`M${tx} ${ty} q-10 -4 -10 -18`, 5, 2.5], cotoco: [`M${tx} ${ty} q-5 -2 -6 -6`, 8, 4] }[R.rabo || 'curvo'];
  let s = `<path class="pl-rabo" d="${rs[0]}" fill="none" stroke="${linha}" stroke-width="${rs[1]}" stroke-linecap="round"/><path class="pl-rabo" d="${rs[0]}" fill="none" stroke="${R.rabo === 'pluma' ? claro : c}" stroke-width="${rs[2]}" stroke-linecap="round"/>`;
  if (R.rabo === 'pompom') s += `<circle class="pl-rabo" cx="${tx - 10}" cy="${ty - 19}" r="6" fill="${c}" ${st}/>`;
  s += perna('p1', cx - rx * 0.62, fundo) + perna('p2', cx + rx * 0.62, fundo);
  let corpo = PET_forma(cx, cy, rx, ry, R.pelo, c, st);
  if (M.includes('sela')) corpo += `<path d="M${cx - rx * 0.8} ${cy - 2} q${rx * 0.8} -${ry * 1.5} ${rx * 1.5} 0 q-${rx * 0.7} -${ry * 0.6} -${rx * 1.5} 0z" fill="${K.escuro}"/>`;
  corpo += `<ellipse cx="${cx + 6}" cy="${cy + ry * 0.45}" rx="${rx * 0.56}" ry="${ry * 0.4}" fill="${M.includes('peito') || M.includes('husky') || M.includes('colar') ? K.branco : claro}"/>`;
  if (M.includes('pintas')) for (let i = 0; i < 8; i++) corpo += `<circle cx="${(cx - rx * 0.7 + sem() * rx * 1.4).toFixed(1)}" cy="${(cy - ry * 0.6 + sem() * ry).toFixed(1)}" r="${(1.6 + sem() * 2.4).toFixed(1)}" fill="#1c1817"/>`;
  if (M.includes('colar')) corpo += `<path d="M${cx + rx * 0.7} ${cy - ry * 0.9} q8 ${ry} 2 ${ry * 1.8} l-8 -2 q4 -${ry * 0.8} -2 -${ry * 1.6}z" fill="${K.branco}"/>`;
  s += `<g class="pl-corpo">${corpo}</g>` + perna('p3', cx - rx * 0.37, c) + perna('p4', cx + rx * 0.87, c);
  // cabeça (coordenadas relativas ao centro dela)
  const f = { medio: [16, 7, 10, 8, 24, 3, 3.6], longo: [19, 8, 13, 7, 30, 4, 3.4], curto: [13, 6, 7, 6, 19, 3, 3], chato: [12, 5, 6, 7, 16, 2, 3.4], largo: [16, 8, 11, 10, 25, 3, 4] }[R.focinho || 'medio'];
  const corFoc = M.includes('mascara') || M.includes('focinhoEscuro') ? K.escuro : M.includes('husky') || M.includes('listraBranca') ? K.branco : claro;
  const ore = {
    caida: `<path class="pl-orelha" d="M-10 -14 q-10 2 -9 20 q2 6 8 2 q2 -10 4 -18z" fill="${fundo}" ${st}/>`,
    semi: `<path class="pl-orelha" d="M-12 -10 l4 -20 l12 12z" fill="${c}" ${st}/>`,
    empe: `<path class="pl-orelha" d="M-12 -10 l2 -24 l14 16z" fill="${c}" ${st}/>`,
    pequena: `<path class="pl-orelha" d="M-8 -12 l2 -14 l10 10z" fill="${c}" ${st}/>`,
    rosa: `<path class="pl-orelha" d="M-12 -10 q-6 -10 4 -12 q6 4 4 10z" fill="${fundo}" ${st}/>`,
    longa: `<path class="pl-orelha" d="M-10 -12 q-12 4 -10 32 q4 6 10 0 q2 -18 4 -30z" fill="${fundo}" ${st}/>`,
    pompom: `<path class="pl-orelha" d="${PET_fofo(-12, 6, 7, 15, 10, 1.6)}" fill="${c}" ${st}/>`,
    grande: `<path class="pl-orelha" d="M-12 -8 l-6 -28 l20 18z" fill="${c}" ${st}/>`,
    botao: `<path class="pl-orelha" d="M-10 -14 q-8 0 -6 10 l10 -4z" fill="${K.escuro}" ${st}/>`,
    morcego: `<path class="pl-orelha" d="M-10 -10 q-8 -24 6 -28 q8 8 4 26z" fill="${c}" ${st}/>`,
  }[R.orelha || 'caida'];
  let cab = PET_forma(0, 0, hr, hr, R.pelo === 'desgrenhado' ? 'desgrenhado' : R.pelo === 'fofo' || R.pelo === 'longo' ? 'fofo' : '', c, st);
  if (R.pelo === 'pompom') cab += `<path d="${PET_fofo(-2, -16, 12, 8, 10, 1.4)}" fill="${c}" ${st}/>`;
  if (R.pelo === 'desgrenhado') cab += `<path d="M-10 -14 l2 -9 l4 6 l3 -9 l3 8 l4 -5" fill="none" stroke="${linha}" stroke-width="1.6" stroke-linejoin="round"/>`;
  if (M.includes('husky')) cab += `<path d="M2 -2 q8 -6 14 2 q4 10 -6 16 q-10 2 -12 -8z" fill="${K.branco}"/>`;
  if (M.includes('manchaCab')) cab += `<ellipse cx="6" cy="-4" rx="8" ry="9" fill="${petMix(c, '#7a4b33', 0.75)}"/>`;
  if (M.includes('pintas')) cab += `<circle cx="-6" cy="-8" r="2.4" fill="#1c1817"/><circle cx="4" cy="-12" r="1.8" fill="#1c1817"/>`;
  cab += `<ellipse cx="${f[0]}" cy="${f[1]}" rx="${f[2]}" ry="${f[3]}" fill="${corFoc}" ${st}/><ellipse cx="${f[4]}" cy="${f[5]}" rx="${f[6]}" ry="${f[6] * 0.82}" fill="${linha}"/>`;
  cab += `<path d="${'M' + (f[0] - 1) + ' ' + (f[1] + f[3] - 2)} q4 3 8 0" fill="none" stroke="${linha}" stroke-width="1.8" stroke-linecap="round"/><path class="pet-lingua" d="M${f[0]} ${f[1] + f[3] - 1} q2 7 5 0" fill="${rosa}" stroke="${linha}" stroke-width="1.2"/>`;
  const og = R.olhoG || 1;
  cab += `<g class="pet-olhos"><ellipse cx="6" cy="-4" rx="${3.9 * og}" ry="${4.6 * og}" fill="${K.olho}"/>${R.olho ? `<circle cx="6.5" cy="-4" r="${1.8 * og}" fill="#16120f"/>` : ''}<circle cx="7.3" cy="-5.6" r="${1.5 * og}" fill="${R.olho ? '#fff' : P.brilho}"/></g><ellipse cx="6" cy="7" rx="4.5" ry="2.6" fill="${rosa}" opacity=".55"/>`;
  if (M.includes('laco')) cab += `<path d="M-2 -18 l-7 -5 v10z M-2 -18 l7 -5 v10z" fill="#f28aa0" stroke="${linha}" stroke-width="1.3"/>`;
  s += `<g class="pl-cabeca"><g style="transform-box:view-box;transform-origin:0 0" transform="translate(${hx.toFixed(1)} ${hy.toFixed(1)})">${R.orelha === 'longa' || R.orelha === 'caida' || R.orelha === 'pompom' || R.orelha === 'botao' || R.orelha === 'rosa' ? cab + ore : ore + cab}</g></g>`;
  const tam = R.tam || 1, tf = tam !== 1 ? ` style="transform-box:view-box;transform-origin:0 0" transform="translate(70 100) scale(${tam}) translate(-70 -100)"` : '';
  return `<svg class="pet-svg pl" viewBox="0 0 140 110" aria-hidden="true" data-tipo="cachorro" data-raca="${raca}"><g class="pl-tudo"><g${tf}>${s}</g></g></svg>`;
}

// ---------- De perfil (andando), virado para a direita. viewBox 140×110, patas no y≈100 ----------
// Pernas: p1 = traseira de trás, p2 = dianteira de trás, p3 = traseira da frente, p4 = dianteira da frente.
export function petLado(tipo, cor, raca) {
  if (tipo === 'cachorro' && raca && raca !== 'classico') return petCaoLado(cor, raca);
  const P = petPaleta(tipo, cor), { c, claro, fundo, linha, olho, brilho, rosa } = P;
  const st = `stroke="${linha}" stroke-width="2" stroke-linejoin="round"`;
  const pata = P.frajola ? claro : c;
  const perna = (cls, x, top, len, w, cor2, casco) => `<g class="pl-perna ${cls}"><rect x="${x - w / 2}" y="${top}" width="${w}" height="${len}" rx="${w / 2}" fill="${cor2}" ${st}/>` +
    (casco ? `<rect x="${x - w / 2 - 0.5}" y="${top + len - 6}" width="${w + 1}" height="7" rx="2" fill="${casco}" ${st}/>` : `<ellipse cx="${x + 1.5}" cy="${top + len - 1}" rx="${w / 2 + 2}" ry="3.6" fill="${cls === 'p3' || cls === 'p4' ? pata : fundo}" ${st}/>`) + '</g>';
  const olhoLado = (x, y, r = 4.6) => `<g class="pet-olhos"><ellipse cx="${x}" cy="${y}" rx="${r * 0.85}" ry="${r}" fill="${olho}"/>` +
    (P.gatoPreto ? `<ellipse cx="${x}" cy="${y}" rx="1.2" ry="${r * 0.8}" fill="#120f0e"/>` : '') + `<circle cx="${x + 1.3}" cy="${y - 1.6}" r="1.5" fill="${brilho}"/></g>`;
  const bochecha = (x, y) => `<ellipse cx="${x}" cy="${y}" rx="4.5" ry="2.6" fill="${rosa}" opacity=".55"/>`;
  let s = '';
  if (tipo === 'cachorro') {
    s = `<path class="pl-rabo" d="M38 58 q-14 -6 -12 -24" fill="none" stroke="${linha}" stroke-width="9" stroke-linecap="round"/><path class="pl-rabo" d="M38 58 q-14 -6 -12 -24" fill="none" stroke="${c}" stroke-width="5" stroke-linecap="round"/>
      ${perna('p1', 46, 66, 32, 9, fundo)}${perna('p2', 86, 66, 32, 9, fundo)}
      <g class="pl-corpo"><ellipse cx="66" cy="64" rx="32" ry="17" fill="${c}" ${st}/><ellipse cx="72" cy="72" rx="18" ry="7" fill="${claro}"/></g>
      ${perna('p3', 54, 66, 32, 9, c)}${perna('p4', 94, 66, 32, 9, c)}
      <g class="pl-cabeca"><circle cx="104" cy="44" r="18" fill="${c}" ${st}/><ellipse cx="120" cy="51" rx="10" ry="8" fill="${claro}" ${st}/><ellipse cx="128" cy="47" rx="3.6" ry="3" fill="${linha}"/>
        <path d="M119 57 q4 3 8 0" fill="none" stroke="${linha}" stroke-width="1.8" stroke-linecap="round"/><path class="pet-lingua" d="M120 58 q2 7 5 0" fill="${rosa}" stroke="${linha}" stroke-width="1.2"/>
        ${olhoLado(110, 40)}${bochecha(110, 51)}<path class="pl-orelha" d="M94 30 q-10 2 -9 20 q2 6 8 2 q2 -10 4 -18z" fill="${fundo}" ${st}/></g>`;
  } else if (tipo === 'coelho') {
    s = `<circle class="pl-rabo" cx="38" cy="70" r="8" fill="${claro}" ${st}/>
      ${perna('p2', 82, 80, 20, 8, fundo)}
      <g class="pl-perna p1"><ellipse cx="50" cy="96" rx="14" ry="4.5" fill="${fundo}" ${st}/></g>
      <g class="pl-corpo"><ellipse cx="64" cy="72" rx="28" ry="21" fill="${c}" ${st}/><ellipse cx="52" cy="84" rx="13" ry="11" fill="${c}" ${st}/><ellipse cx="72" cy="82" rx="14" ry="8" fill="${claro}"/></g>
      <g class="pl-perna p3"><ellipse cx="56" cy="98" rx="14" ry="4.5" fill="${pata}" ${st}/></g>
      ${perna('p4', 88, 80, 20, 8, c)}
      <g class="pl-cabeca"><g class="pl-orelha"><ellipse cx="84" cy="24" rx="7" ry="21" fill="${c}" ${st} transform="rotate(-18 84 44)"/><ellipse cx="84" cy="26" rx="3" ry="14" fill="${rosa}" transform="rotate(-18 84 44)"/></g>
        <circle cx="96" cy="54" r="16" fill="${c}" ${st}/><path d="M110 56 l3 2 l-3 2z" fill="${rosa}" stroke="${linha}" stroke-width="1"/>
        ${olhoLado(101, 50)}${bochecha(104, 60)}</g>`;
  } else if (tipo === 'cavalo') {
    s = `<path class="pl-rabo" d="M34 48 q-12 6 -10 36 q8 -4 12 -18 q2 -10 2 -16z" fill="${fundo}" ${st}/>
      ${perna('p1', 44, 58, 41, 8, fundo, linha)}${perna('p2', 86, 58, 41, 8, fundo, linha)}
      <g class="pl-corpo"><ellipse cx="66" cy="54" rx="34" ry="16" fill="${c}" ${st}/><ellipse cx="68" cy="62" rx="20" ry="6" fill="${claro}"/></g>
      ${perna('p3', 52, 58, 41, 8, c, linha)}${perna('p4', 94, 58, 41, 8, c, linha)}
      <g class="pl-cabeca"><path d="M84 46 l6 -26 l16 2 l-4 34z" fill="${c}" ${st}/>
        <path d="M88 44 q-2 -14 4 -28 q4 -4 8 -2 q-6 12 -4 28z" fill="${fundo}" ${st}/>
        <ellipse cx="114" cy="28" rx="17" ry="10" fill="${c}" ${st} transform="rotate(22 114 28)"/><ellipse cx="124" cy="34" rx="7" ry="6" fill="${claro}" transform="rotate(22 124 34)"/>
        <ellipse cx="127" cy="35" rx="1.8" ry="2.2" fill="${linha}"/><path d="M100 18 l-1 -12 l8 9z" fill="${c}" ${st}/>${olhoLado(110, 23, 4)}</g>`;
  } else if (tipo === 'passaro') {
    const bico = '#f3a23a';
    s = `<path class="pl-rabo" d="M48 62 l-22 -8 l4 16z" fill="${fundo}" ${st}/>
      <g class="pl-perna p1"><path d="M62 82 v16 m-4 2 h9" stroke="${bico}" stroke-width="2.4" stroke-linecap="round" fill="none"/></g>
      <g class="pl-corpo"><ellipse cx="68" cy="64" rx="24" ry="20" fill="${c}" ${st}/><ellipse cx="76" cy="72" rx="13" ry="10" fill="${claro}"/></g>
      <g class="pl-perna p3"><path d="M72 82 v16 m-4 2 h9" stroke="${bico}" stroke-width="2.4" stroke-linecap="round" fill="none"/></g>
      <g class="pl-asa"><ellipse cx="62" cy="62" rx="16" ry="10" fill="${fundo}" ${st}/></g>
      <g class="pl-cabeca"><circle cx="88" cy="44" r="14" fill="${c}" ${st}/><path d="M100 40 l12 4 l-12 5z" fill="${bico}" stroke="${linha}" stroke-width="1.5" stroke-linejoin="round"/>
        <path d="M84 31 q2 -8 7 -5" fill="none" stroke="${linha}" stroke-width="2" stroke-linecap="round"/>${olhoLado(92, 41, 4)}${bochecha(92, 50)}</g>`;
  } else { // gato
    s = `<path class="pl-rabo" d="M38 60 q-18 -4 -16 -30 q2 -8 8 -6" fill="none" stroke="${linha}" stroke-width="9" stroke-linecap="round"/><path class="pl-rabo" d="M38 60 q-18 -4 -16 -30 q2 -8 8 -6" fill="none" stroke="${c}" stroke-width="5" stroke-linecap="round"/>
      ${perna('p1', 46, 70, 30, 8, fundo)}${perna('p2', 84, 70, 30, 8, fundo)}
      <g class="pl-corpo"><ellipse cx="66" cy="66" rx="30" ry="15" fill="${c}" ${st}/><ellipse cx="72" cy="74" rx="17" ry="6" fill="${claro}"/></g>
      ${perna('p3', 54, 70, 30, 8, c)}${perna('p4', 92, 70, 30, 8, c)}
      <g class="pl-cabeca"><g class="pl-orelha"><path d="M92 38 l2 -18 l12 10z" fill="${c}" ${st}/><path d="M104 34 l6 -16 l6 14z" fill="${c}" ${st}/><path d="M95 34 l1 -9 l6 5z" fill="${rosa}"/></g>
        <circle cx="104" cy="50" r="17" fill="${c}" ${st}/>${P.frajola ? `<ellipse cx="114" cy="56" rx="9" ry="7" fill="${claro}"/>` : ''}
        <path d="M119 52 l3 2 l-3 2z" fill="${rosa}" stroke="${linha}" stroke-width="1"/><path d="M118 58 q2 2 4 0" fill="none" stroke="${linha}" stroke-width="1.4" stroke-linecap="round"/>
        <path d="M116 56 l12 -2 M116 58 l12 2" stroke="${P.escuro ? '#d9d2c8' : linha}" stroke-width="1.2" opacity=".7"/>${olhoLado(110, 46)}${bochecha(108, 57)}</g>`;
  }
  return `<svg class="pet-svg pl" viewBox="0 0 140 110" aria-hidden="true" data-tipo="${tipo}"><g class="pl-tudo">${s}</g></svg>`;
}

// ---------- Móveis, brinquedos e comidas ----------
const PET_L = '#4a3426';
const pS = (w, h, body) => `<svg viewBox="0 0 ${w} ${h}" aria-hidden="true">${body}</svg>`;
// Gerador pseudoaleatório com semente (mesmo novelo sempre igual para o mesmo item).
function PET_semente(txt) {
  let h = 2166136261; for (const ch of String(txt)) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  return () => { h = Math.imul(h ^ (h >>> 15), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909); h ^= h >>> 16; return (h >>> 0) / 4294967296; };
}
// Novelo de lã procedural: voltas de fio em ângulos sorteados, recortadas no círculo.
export function petNovelo(semente = 'novelo', cor = '#d77fb0') {
  const r = PET_semente(semente), id = 'nv' + Math.floor(r() * 1e9).toString(36);
  const claro = petMix(cor, '#ffffff', 0.4), escuro = petMix(cor, '#000000', 0.22);
  let fios = '';
  for (let i = 0; i < 13; i++) {
    const ang = Math.round(r() * 180), dy = ((r() - 0.5) * 16).toFixed(1), ry = (2.5 + r() * 9).toFixed(1);
    fios += `<ellipse cx="15" cy="${(15 + +dy).toFixed(1)}" rx="13" ry="${ry}" transform="rotate(${ang} 15 15)" fill="none" stroke="${i % 3 ? claro : escuro}" stroke-width="${(1 + r() * 0.8).toFixed(2)}" opacity=".9"/>`;
  }
  const ponta = `M22 24 q${(6 + r() * 4).toFixed(1)} 4 ${(10 + r() * 2).toFixed(1)} 2`;
  return pS(34, 30, `<defs><clipPath id="${id}"><circle cx="15" cy="15" r="12"/></clipPath></defs><circle cx="15" cy="15" r="12" fill="${cor}"/><g clip-path="url(#${id})">${fios}</g>` +
    `<circle cx="15" cy="15" r="12" fill="none" stroke="${PET_L}" stroke-width="2"/><path d="${ponta}" fill="none" stroke="${cor}" stroke-width="1.8" stroke-linecap="round"/>`);
}
export const PET_ITENS = {
  caminha: { nome: 'Caminha', grupo: 'movel', w: 110, uso: 'dormir', sobe: 10, svg: pS(110, 44, `<path d="M4 40 q0 -26 20 -26 h62 q20 0 20 26z" fill="#c9705a" stroke="${PET_L}" stroke-width="2"/><ellipse cx="55" cy="32" rx="42" ry="9" fill="#f6d9b8" stroke="${PET_L}" stroke-width="2"/><path d="M16 22 q6 -6 12 0 M82 22 q6 -6 12 0" stroke="#f6d9b8" stroke-width="2" fill="none" opacity=".7"/>`) },
  almofada: { nome: 'Almofada', grupo: 'movel', w: 80, uso: 'dormir', sobe: 12, svg: pS(80, 26, `<path d="M4 18 q0 -12 14 -12 h44 q14 0 14 12 q0 6 -14 6 h-44 q-14 0 -14 -6z" fill="#8fb3d9" stroke="${PET_L}" stroke-width="2"/><circle cx="40" cy="14" r="2.5" fill="${PET_L}"/><path d="M10 10 l6 4 M70 10 l-6 4" stroke="${PET_L}" stroke-width="1.6"/>`) },
  casinha: { nome: 'Casinha', grupo: 'movel', w: 104, uso: 'dormir', sobe: 0, frente: true, svg: pS(104, 96, `<path d="M6 44 l46 -38 l46 38z" fill="#b5523b" stroke="${PET_L}" stroke-width="2" stroke-linejoin="round"/><rect x="14" y="42" width="76" height="52" fill="#e9c38f" stroke="${PET_L}" stroke-width="2"/><path d="M38 94 v-24 q14 -16 28 0 v24z" fill="#5a3b2a" stroke="${PET_L}" stroke-width="2"/><rect x="40" y="48" width="24" height="9" rx="2" fill="#fff6e6" stroke="${PET_L}" stroke-width="1.5"/>`) },
  arranhador: { nome: 'Arranhador', grupo: 'movel', w: 70, uso: 'arranhar', svg: pS(70, 120, `<rect x="4" y="108" width="62" height="10" rx="3" fill="#a77b58" stroke="${PET_L}" stroke-width="2"/><rect x="27" y="34" width="16" height="76" fill="#d9b98c" stroke="${PET_L}" stroke-width="2"/><path d="M27 44 h16 M27 54 h16 M27 64 h16 M27 74 h16 M27 84 h16 M27 94 h16" stroke="#b58f62" stroke-width="2"/><rect x="6" y="22" width="58" height="14" rx="4" fill="#a77b58" stroke="${PET_L}" stroke-width="2"/><path d="M48 36 v18" stroke="#e85d75" stroke-width="2"/><circle cx="48" cy="58" r="5" fill="#e85d75" stroke="${PET_L}" stroke-width="1.5"/>`) },
  poleiro: { nome: 'Poleiro', grupo: 'movel', w: 70, uso: 'poleiro', sobe: 84, svg: pS(70, 110, `<rect x="31" y="20" width="8" height="84" fill="#a77b58" stroke="${PET_L}" stroke-width="2"/><rect x="6" y="16" width="58" height="7" rx="3.5" fill="#8a5f3f" stroke="${PET_L}" stroke-width="2"/><path d="M14 104 h42" stroke="${PET_L}" stroke-width="4" stroke-linecap="round"/><path d="M54 16 q8 -10 12 -2 q-6 2 -12 2z" fill="#7fb069"/>`) },
  agua: { nome: 'Pote de água', grupo: 'movel', w: 54, uso: 'beber', svg: pS(54, 24, `<path d="M4 6 h46 l-5 16 h-36z" fill="#7fa8c9" stroke="${PET_L}" stroke-width="2" stroke-linejoin="round"/><ellipse cx="27" cy="7" rx="21" ry="4" fill="#bfe3ff" stroke="${PET_L}" stroke-width="1.5"/>`) },
  planta: { nome: 'Plantinha', grupo: 'movel', w: 56, uso: 'cheirar', svg: pS(56, 90, `<path d="M28 56 q-26 -10 -18 -40 q14 10 18 40z M28 56 q26 -12 20 -44 q-16 12 -20 44z M28 58 q-4 -30 2 -54 q8 26 -2 54z" fill="#6fa55a" stroke="${PET_L}" stroke-width="1.6"/><path d="M12 58 h32 l-4 30 h-24z" fill="#c9705a" stroke="${PET_L}" stroke-width="2" stroke-linejoin="round"/>`) },
  caixa: { nome: 'Caixa de papelão', grupo: 'movel', w: 86, uso: 'caixa', toca: true,
    svg: pS(86, 60, `<path d="M8 22 l-6 -14 l22 6z M78 22 l6 -14 l-22 6z" fill="#c99a62" stroke="${PET_L}" stroke-width="2" stroke-linejoin="round"/><rect x="8" y="20" width="70" height="38" fill="#7a5532"/>`),
    frenteSvg: pS(86, 60, `<path d="M8 30 h70 v28 h-70z" fill="#d8ab72" stroke="${PET_L}" stroke-width="2" stroke-linejoin="round"/><path d="M8 30 l-8 -10 l14 0z M78 30 l8 -10 l-14 0z" fill="#e3bb85" stroke="${PET_L}" stroke-width="2" stroke-linejoin="round"/><path d="M30 44 h26" stroke="#b78a55" stroke-width="3" stroke-linecap="round"/>`) },
  tunel: { nome: 'Túnel', grupo: 'movel', w: 132, uso: 'tunel', toca: true,
    svg: pS(132, 56, `<ellipse cx="14" cy="30" rx="11" ry="25" fill="#3b2a4a"/><ellipse cx="118" cy="30" rx="11" ry="25" fill="#3b2a4a"/>`),
    frenteSvg: pS(132, 56, `<path d="M14 5 h104 q12 0 12 25 q0 25 -12 25 h-104 q-12 0 -12 -25 q0 -25 12 -25z" fill="#8f7ad6" stroke="${PET_L}" stroke-width="2"/>${[34, 54, 74, 94].map((x) => `<path d="M${x} 6 q-6 24 0 48" stroke="#b7a6f0" stroke-width="5" fill="none"/>`).join('')}<ellipse cx="14" cy="30" rx="9" ry="22" fill="#3b2a4a" stroke="${PET_L}" stroke-width="2"/><path d="M116 8 q12 4 12 22 q0 18 -12 22" fill="none" stroke="${PET_L}" stroke-width="2"/>`) },
  trampolim: { nome: 'Cama elástica', grupo: 'movel', w: 100, uso: 'pular', toca: true, sobe: 22,
    svg: pS(100, 34, `<path d="M14 22 l-6 11 M86 22 l6 11 M50 24 v9" stroke="${PET_L}" stroke-width="3" stroke-linecap="round"/><g class="mola"><ellipse cx="50" cy="16" rx="47" ry="8" fill="#5a8fd8" stroke="${PET_L}" stroke-width="2"/><ellipse class="tela" cx="50" cy="15" rx="38" ry="5" fill="#2d3a5a"/></g>`) },
  rede: { nome: 'Rede', grupo: 'movel', w: 150, uso: 'dormir', sobe: 30, toca: true,
    svg: pS(150, 96, `<path d="M8 96 v-84 M142 96 v-84" stroke="#8a5f3f" stroke-width="6" stroke-linecap="round"/><g class="pano"><path d="M12 18 q63 70 126 0" fill="none" stroke="${PET_L}" stroke-width="1.5"/><path d="M14 20 q61 58 122 0 q-61 44 -122 0z" fill="#e88f6a" stroke="${PET_L}" stroke-width="2"/><path d="M30 30 q45 30 90 0" stroke="#f6c66b" stroke-width="3" fill="none"/></g>`) },
  aquario: { nome: 'Aquário', grupo: 'movel', w: 74, uso: 'aquario', toca: true,
    svg: pS(74, 66, `<path d="M14 6 h46 q16 14 12 34 q-4 22 -35 24 q-31 -2 -35 -24 q-4 -20 12 -34z" fill="#cfe9f7" stroke="${PET_L}" stroke-width="2"/><path d="M6 24 q31 6 62 0 q2 30 -31 38 q-33 -8 -31 -38z" fill="#7fc1e4" opacity=".75"/><path d="M10 56 q27 10 54 0" stroke="#e6cf9a" stroke-width="6" fill="none"/><path d="M20 58 q-4 -14 2 -22 M24 58 q4 -10 0 -18" stroke="#5aa469" stroke-width="2.5" fill="none" stroke-linecap="round"/><g class="peixe p-a"><path d="M30 38 q8 -7 16 0 q-8 7 -16 0z M30 38 l-6 -4 v8z" fill="#f08a2c" stroke="${PET_L}" stroke-width="1.2"/><circle cx="42" cy="37" r="1.2" fill="${PET_L}"/></g><g class="peixe p-b"><path d="M42 48 q6 -5 12 0 q-6 5 -12 0z M42 48 l-5 -3 v6z" fill="#f2c94c" stroke="${PET_L}" stroke-width="1.2"/><circle cx="51" cy="47" r="1" fill="${PET_L}"/></g><g class="bolhas-aq"><circle cx="52" cy="30" r="1.8" fill="none" stroke="#fff"/><circle cx="55" cy="22" r="1.3" fill="none" stroke="#fff"/></g><path d="M16 14 q6 -4 12 -4" stroke="#fff" stroke-width="2.5" fill="none" stroke-linecap="round" opacity=".8"/>`) },
  sininho: { nome: 'Sininho', grupo: 'movel', w: 44, uso: 'sino', toca: true,
    svg: pS(44, 82, `<path d="M8 80 h28 M22 80 v-70 h14" stroke="#8a5f3f" stroke-width="4" stroke-linecap="round" fill="none"/><g class="sino"><path d="M36 10 v8" stroke="${PET_L}" stroke-width="1.6"/><path d="M28 36 q0 -18 8 -18 q8 0 8 18z" fill="#f2c94c" stroke="${PET_L}" stroke-width="2" stroke-linejoin="round" transform="translate(-4 0)"/><circle cx="32" cy="38" r="2.6" fill="#c98f1c" stroke="${PET_L}" stroke-width="1.2"/></g>`) },
  catavento: { nome: 'Cata-vento', grupo: 'movel', w: 50, uso: 'catavento', toca: true,
    svg: pS(50, 96, `<path d="M25 30 v64" stroke="#8a5f3f" stroke-width="3.5" stroke-linecap="round"/><g class="rotor">${['#e85d75', '#5a8fd8', '#f2c94c', '#7fb069'].map((c, i) => `<path d="M25 25 l0 -20 q12 6 0 20z" fill="${c}" stroke="${PET_L}" stroke-width="1.5" stroke-linejoin="round" transform="rotate(${i * 90} 25 25)"/>`).join('')}<circle cx="25" cy="25" r="3" fill="#fff" stroke="${PET_L}" stroke-width="1.5"/></g>`) },
  bola: { nome: 'Bolinha', grupo: 'brinquedo', w: 26, uso: 'brincar', svg: pS(26, 26, `<circle cx="13" cy="13" r="11" fill="#e85d5d" stroke="${PET_L}" stroke-width="2"/><path d="M4 10 q9 6 18 0" stroke="#fff" stroke-width="2.4" fill="none"/>`) },
  novelo: { nome: 'Novelo de lã', grupo: 'brinquedo', w: 30, uso: 'brincar', svg: pS(34, 30, `<circle cx="15" cy="15" r="12" fill="#d77fb0" stroke="${PET_L}" stroke-width="2"/><path d="M5 11 q10 -4 18 6 M6 18 q10 -6 18 4 M10 5 q6 10 2 22" stroke="#b85b93" stroke-width="1.6" fill="none"/><path d="M26 20 q6 4 6 8" stroke="#d77fb0" stroke-width="2" fill="none"/>`) },
  ratinho: { nome: 'Ratinho de pelúcia', grupo: 'brinquedo', w: 38, uso: 'brincar', svg: pS(40, 24, `<path d="M4 20 q-2 -14 14 -14 q12 0 18 12 q-2 4 -8 4z" fill="#9aa0a6" stroke="${PET_L}" stroke-width="2"/><circle cx="16" cy="7" r="4" fill="#f4a3b5" stroke="${PET_L}" stroke-width="1.5"/><circle cx="31" cy="15" r="1.4" fill="${PET_L}"/><path d="M4 18 q-6 2 -2 6" stroke="${PET_L}" stroke-width="1.6" fill="none"/>`) },
  osso: { nome: 'Ossinho', grupo: 'brinquedo', w: 40, uso: 'brincar', svg: pS(44, 20, `<path d="M10 6 a5 5 0 1 0 -2 8 h28 a5 5 0 1 0 -2 -8z" transform="translate(0 0)" fill="#f6ecd8" stroke="${PET_L}" stroke-width="2"/>`) },
  cenoura: { nome: 'Cenourinha', grupo: 'brinquedo', w: 36, uso: 'brincar', svg: pS(40, 22, `<path d="M8 6 q24 -2 28 5 q-4 7 -28 5z" fill="#f08a2c" stroke="${PET_L}" stroke-width="2"/><path d="M8 8 l-6 -5 M8 11 l-7 0 M8 14 l-6 5" stroke="#6fa55a" stroke-width="2.4" stroke-linecap="round"/>`) },
  praia: { nome: 'Bola de praia', grupo: 'brinquedo', w: 46, uso: 'brincar', toca: true, quica: true, rola: true,
    svg: pS(46, 46, `<circle cx="23" cy="23" r="20" fill="#fff" stroke="${PET_L}" stroke-width="2"/>${['#e85d5d', '#5a8fd8', '#f2c94c'].map((c, i) => `<path d="M23 23 L${23 + 20 * Math.cos((i * 120 - 90) * Math.PI / 180)} ${23 + 20 * Math.sin((i * 120 - 90) * Math.PI / 180)} A20 20 0 0 1 ${23 + 20 * Math.cos((i * 120 - 30) * Math.PI / 180)} ${23 + 20 * Math.sin((i * 120 - 30) * Math.PI / 180)}z" fill="${c}"/>`).join('')}<circle cx="23" cy="23" r="20" fill="none" stroke="${PET_L}" stroke-width="2"/><circle cx="23" cy="23" r="4" fill="#fff" stroke="${PET_L}" stroke-width="1.5"/><path d="M11 13 q4 -5 10 -6" stroke="#fff" stroke-width="2.5" fill="none" stroke-linecap="round" opacity=".7"/>`) },
  pena: { nome: 'Varinha de pena', grupo: 'brinquedo', w: 34, uso: 'brincar', svg: pS(36, 40, `<path d="M18 38 q2 -14 0 -22" stroke="${PET_L}" stroke-width="2" fill="none"/><path d="M18 18 q-12 -6 -6 -16 q10 4 6 16z M18 18 q12 -6 6 -16 q-10 4 -6 16z" fill="#7fc4c9" stroke="${PET_L}" stroke-width="1.5"/>`) },
};
PET_ITENS.novelo.svg = petNovelo('novelo');
export const PET_COMIDAS = [
  { k: 'racao', nome: 'Ração', cor: '#a0663f', para: ['gato', 'cachorro'] },
  { k: 'peixe', nome: 'Peixinho', cor: '#8fb3d9', para: ['gato'] },
  { k: 'cenoura', nome: 'Cenoura', cor: '#f08a2c', para: ['coelho', 'cavalo'] },
  { k: 'maca', nome: 'Maçã', cor: '#e04848', para: ['cavalo', 'coelho', 'passaro'] },
  { k: 'sementes', nome: 'Sementes', cor: '#e5c46b', para: ['passaro'] },
  { k: 'petisco', nome: 'Petisco', cor: '#c98a5a', para: ['gato', 'cachorro', 'coelho', 'cavalo', 'passaro'] },
];
export function petPote(k) {
  const f = PET_COMIDAS.find((x) => x.k === k) || PET_COMIDAS[0];
  const bolinhas = [8, 15, 22, 29, 36, 12, 19, 26, 33].map((x, i) => `<circle cx="${x + 2}" cy="${i < 5 ? 9 : 6}" r="3.6" fill="${f.cor}" stroke="${PET_L}" stroke-width="1"/>`).join('');
  return pS(48, 26, `<g class="pote-comida">${bolinhas}</g><path d="M3 10 h42 l-5 14 h-32z" fill="#e8e1d6" stroke="${PET_L}" stroke-width="2" stroke-linejoin="round"/><path d="M8 15 h32" stroke="#e85d75" stroke-width="2"/>`);
}

// ---------- Sons extras ----------
let PET_ruido = null;
function petRuido(ctx) {
  if (PET_ruido) return PET_ruido;
  const b = ctx.createBuffer(1, ctx.sampleRate * 0.3, ctx.sampleRate), d = b.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  return (PET_ruido = b);
}
export function petSomExtra(tipo) {
  const ctx = petAudio(); if (!ctx) return;
  const t = ctx.currentTime + 0.01;
  if (tipo === 'sino') { [1, 2.76, 5.4].forEach((m, i) => petVoz(ctx, { t0: t, dur: 1.4 - i * 0.35, freqs: [1150 * m, 1150 * m], tipo: 'sine', filtro: 1150 * m, q: 0.5, vol: 0.12 / (i + 1) })); return; }
  if (tipo === 'boing') { petVoz(ctx, { t0: t, dur: 0.45, freqs: [140, 420, 180], tipo: 'sine', filtro: 400, q: 0.4, vol: 0.2, vib: 30, vibHz: 18 }); return; }
  if (tipo === 'agua') { for (let i = 0; i < 4; i++) petVoz(ctx, { t0: t + i * 0.08 + Math.random() * 0.04, dur: 0.07, freqs: [500 + Math.random() * 300, 1300 + Math.random() * 400], tipo: 'sine', filtro: 1000, q: 0.5, vol: 0.08 }); return; }
  if (tipo === 'folhas') { petSopro(ctx, { t0: t, dur: 0.35, filtro: 4200, q: 0.7, vol: 0.06, tipo: 'highpass', ataque: 0.05 }); return; }
  if (tipo === 'vento') { petSopro(ctx, { t0: t, dur: 0.9, filtro: 500, filtro2: 1400, q: 1.5, vol: 0.05, ataque: 0.2 }); return; }
  if (tipo === 'espirro') { petSopro(ctx, { t0: t, dur: 0.12, filtro: 1800, filtro2: 3500, q: 0.8, vol: 0.05, ataque: 0.08 }); petSopro(ctx, { t0: t + 0.16, dur: 0.18, filtro: 4500, q: 0.6, vol: 0.16, tipo: 'highpass', ataque: 0.005 }); return; }
  if (tipo === 'pop') { petVoz(ctx, { t0: t, dur: 0.06, freqs: [900, 300], tipo: 'sine', filtro: 600, q: 0.5, vol: 0.18 }); return; }
  if (tipo === 'mastiga') {
    for (let i = 0; i < 3; i++) {
      const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(), t0 = t + i * 0.16;
      s.buffer = petRuido(ctx); f.type = 'bandpass'; f.frequency.value = 1800 + Math.random() * 900; f.Q.value = 1.2;
      g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(0.16, t0 + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.08);
      s.connect(f).connect(g).connect(ctx.destination); s.start(t0); s.stop(t0 + 0.1);
    }
  } else if (tipo === 'ronrona') {
    const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(), am = ctx.createOscillator(), amg = ctx.createGain();
    s.buffer = petRuido(ctx); s.loop = true; f.type = 'lowpass'; f.frequency.value = 260;
    am.frequency.value = 24; amg.gain.value = 0.09; g.gain.value = 0.0001;
    am.connect(amg).connect(g.gain); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.1, t + 0.25); g.gain.linearRampToValueAtTime(0.0001, t + 1.8);
    s.connect(f).connect(g).connect(ctx.destination); s.start(t); am.start(t); s.stop(t + 1.9); am.stop(t + 1.9);
  } else if (tipo === 'bolha') petVoz(ctx, { t0: t, dur: 0.08, freqs: [900, 260], tipo: 'sine', filtro: 600, q: 0.7, vol: 0.2 });
  else if (tipo === 'quica') petVoz(ctx, { t0: t, dur: 0.07, freqs: [300, 140], tipo: 'triangle', filtro: 500, q: 0.7, vol: 0.18 });
  else if (tipo === 'pega') petVoz(ctx, { t0: t, dur: 0.25, freqs: [660, 990, 1320], tipo: 'triangle', filtro: 1500, q: 0.6, vol: 0.12 });
}

// ---------- Gestos: [nome, duração ms, de lado?, som] ----------
export const PET_GESTOS = {
  comum: [['olha', 1600], ['espreguica', 1600], ['coca', 1400], ['boceja', 1600], ['espirra', 1000, 0, 'espirro'], ['sacode', 900], ['inclina', 1600], ['cochila', 2400],
    ['suspira', 1800], ['assusta', 700], ['danca', 2000], ['saltinho', 900], ['olhacima', 1600], ['olhabaixo', 1500], ['fareja', 1200], ['sorri', 1400],
    ['rebola', 1200], ['gira', 1000], ['treme', 1000], ['soluco', 900, 0, 'pop'], ['acena', 1100], ['nega', 1100], ['estica', 1300], ['agacha', 1300]],
  gato: [['amassa', 2400, 0, 'ronrona'], ['lambe', 1800], ['arqueia', 1600], ['chicote', 1400], ['orelhagira', 1200], ['piscalento', 1800], ['bunda', 1600],
    ['rola', 1400], ['espia', 1400], ['mia', 1000, 0, 'voz'], ['chia', 1000, 0, 'chiado'], ['persegue', 2000]],
  cachorro: [['abana', 1500], ['uiva', 2000, 0, 'uivo'], ['senta', 1800], ['morto', 2600], ['persegue', 1800], ['cava', 2000, 1], ['sacodeagua', 1100],
    ['late', 900, 0, 'voz'], ['rolabarriga', 2400], ['pede', 1800], ['orelhaem', 1200], ['festa', 1500]],
  coelho: [['binky', 1100], ['bate', 700, 0, 'bate'], ['lava', 2000], ['orelhacai', 1600], ['nariz', 1200, 0, 'funga'], ['pao', 2600], ['cava', 1800, 1],
    ['empe', 1600], ['orelhagira', 1200], ['mastiga', 1500], ['flop', 2400], ['funga', 900, 0, 'funga']],
  cavalo: [['empina', 1400, 0, 'relincho'], ['coice', 1000, 1], ['crina', 1200], ['casco', 1400, 1], ['relincha', 1500, 0, 'relincho'], ['rola', 2400],
    ['cochila', 2400], ['pasta', 2600, 1], ['sacodecab', 900], ['bufa', 900, 0, 'bufa'], ['orelhatras', 1200], ['trote', 1400]],
  passaro: [['canta', 1600, 0, 'canto'], ['alisa', 1800], ['estufa', 1600], ['balanca', 1000], ['pulapula', 1100], ['abreasas', 1400], ['banho', 1600, 0, 'agua'],
    ['cisca', 1400, 1], ['giracab', 1200], ['umaperna', 2200], ['bica', 1000], ['dancinha', 1800, 0, 'trinado']],
};

// ---------- Animações por situação: [nome, ms, de lado, humores, bichos/raças, eventos, som] ----------
// Humores: F feliz, A animado, S sonolento, M faminto, E entediado, C carente, G gordinho, U curioso, X assustado, K calmo, T focado.
export const PET_ANIMS = [["pulinhosFelizes", 1200, 0, "FA", "*", "cafune,petisco,oi", ""], ["rodopioAlegre", 1100, 0, "A", "*", "comando,brincar", ""], ["requebra", 1600, 0, "FA", "*", "danca", ""], ["pulaAlto", 900, 0, "A", "*", "petisco,brincar", ""], ["balancaFeliz", 1600, 0, "F", "*", "", ""], ["dancinhaRobo", 2000, 0, "FA", "*", "danca", ""], ["sorrisao", 1300, 0, "F", "*", "cafune", ""], ["peitoEstufado", 1400, 0, "FA", "*", "comando", ""], ["pulaGira", 1200, 0, "A", "*", "comando,danca", ""], ["corridaNoLugar", 1200, 0, "A", "*", "oi", ""], ["saltoEstrela", 1000, 0, "A", "*", "petisco", ""], ["festaLonga", 2400, 0, "A", "*", "oi", ""], ["vibra", 900, 0, "A", "*", "petisco", ""], ["agradece", 1400, 0, "F", "*", "petisco,comida", ""], ["olhaEncanta", 1600, 0, "FU", "*", "cafune", ""], ["boceja2", 1800, 0, "S", "*", "", ""], ["cabeceia", 2600, 0, "S", "*", "", ""], ["espreguicaLongo", 2200, 0, "S", "*", "acorda", ""], ["esfregaOlho", 1600, 0, "S", "*", "acorda", ""], ["derrete", 2600, 0, "SG", "*", "", ""], ["quaseDorme", 3000, 0, "S", "*", "", ""], ["balancaSono", 2400, 0, "S", "*", "", ""], ["suspiroSono", 2000, 0, "SK", "*", "", ""], ["enrola", 2800, 0, "S", "g,c,o", "frio", ""], ["lambeBeico", 1400, 0, "M", "c", "comida", ""], ["olhaPote", 1600, 0, "M", "*", "", ""], ["barrigaRonca", 1300, 0, "M", "*", "", ""], ["pedeComida", 1800, 0, "M", "*", "pedindo", ""], ["bateTigela", 1200, 0, "M", "*", "", ""], ["fungaComida", 1200, 0, "M", "*", "comida", ""], ["tristeFome", 2000, 0, "M", "*", "", ""], ["suspiroTedio", 2000, 0, "E", "*", "", ""], ["deitaTedio", 2800, 0, "E", "*", "", ""], ["olhaTeto", 1800, 0, "E", "*", "", ""], ["rolaTedio", 2400, 0, "E", "g,c", "tedio", ""], ["batePata", 1600, 0, "E", "*", "", ""], ["caudaLenta", 2400, 0, "E", "g,c,v", "", ""], ["viraDeCostas", 1800, 0, "E", "*", "", ""], ["pedeCarinho", 1800, 0, "C", "*", "pedindo", ""], ["olharPidao", 2000, 0, "C", "*", "pedindo", ""], ["encostaCabeca", 1600, 0, "C", "*", "cafune", ""], ["chamaAtencao", 1400, 0, "C", "*", "oi", ""], ["chorinho", 1600, 0, "C", "c,v", "pedindo", "choro"], ["barrigaBalanca", 1600, 0, "G", "*", "", ""], ["cansaGordo", 2200, 0, "G", "*", "", ""], ["coçaBarriga", 1600, 0, "G", "*", "", ""], ["puloGordo", 1200, 0, "G", "*", "comando", ""], ["sentaPesado", 1800, 0, "G", "*", "comando", ""], ["inclinaD", 1400, 0, "U", "*", "chamado", ""], ["olhaLados", 1800, 0, "U", "*", "digitar", ""], ["orelhaAtenta", 1200, 0, "U", "*", "chamado", ""], ["espiaCurioso", 1600, 0, "U", "*", "digitar", ""], ["fareja2", 1400, 0, "U", "*", "", ""], ["cutucaAr", 1400, 0, "U", "*", "digitar", ""], ["susto2", 800, 0, "X", "*", "susto,rolagem", ""], ["treme2", 1400, 0, "X", "*", "susto", ""], ["encolhe", 1600, 0, "X", "*", "susto", ""], ["pulaTras", 900, 0, "X", "*", "susto", ""], ["olhaTras", 1200, 0, "X", "*", "rolagem", ""], ["respiraFundo", 2200, 0, "K", "*", "", ""], ["piscaDupla", 900, 0, "K*", "*", "", ""], ["olhaVolta", 1800, 0, "K", "*", "", ""], ["sentaCalmo", 2400, 0, "K", "*", "", ""], ["observaTrabalho", 2400, 0, "T", "*", "cronometro", ""], ["torceTrabalho", 1600, 0, "T", "*", "cronometro", ""], ["sentaJunto", 2600, 0, "T", "*", "cronometro", ""], ["cochiloTrabalho", 3000, 0, "T", "*", "", ""], ["gatoAmassaLento", 2800, 0, "FKC", "g", "cafune", "ronrona"], ["gatoPiscaAmor", 1800, 0, "FC", "g", "cafune", ""], ["gatoCabecada", 1400, 0, "C", "g", "cafune", "mrrp"], ["gatoPescoco", 1600, 0, "F", "g", "cafune", "ronrona"], ["gatoRaboPergunta", 1600, 0, "FU", "g", "oi", "mrrp"], ["gatoBufa", 1100, 0, "X", "g", "susto,barriga", "chiado"], ["gatoTapaBarriga", 900, 0, "EKX", "g", "barriga", ""], ["gatoIgnora", 1800, 0, "EK", "g", "recusa", ""], ["gatoLambePata", 2000, 0, "K", "g", "recusa", ""], ["gatoCacaRabo", 2000, 0, "A", "g", "brincar", ""], ["gatoMiadoPidao", 1400, 0, "MC", "g", "pedindo", "miaulongo"], ["gatoAgacha", 1500, 0, "AU", "g", "brincar", ""], ["gatoEspreguicaArco", 1800, 0, "S", "g", "acorda", ""], ["gatoTrinado", 1000, 0, "U", "g", "chamado", "mrrp"], ["gatoSolaPata", 1400, 0, "C", "g", "pedindo", "mew"], ["gatoOrelhaAviao", 1400, 0, "X", "g", "rabo", ""], ["gatoRolaPoeira", 2400, 0, "F", "g", "", ""], ["gatoSentaElegante", 2200, 0, "K", "g", "comando", ""], ["gatoDormeBola", 3000, 0, "S", "g", "", "ronrona"], ["gatoCacaLuz", 1300, 0, "A", "g", "brincar", ""], ["gatoPiscaLento2", 1800, 0, "K", "g", "cafune", ""], ["gatoBocejoDente", 1600, 0, "S", "g", "", ""], ["gatoTocaAqui", 1100, 0, "FA", "g", "cmd-toca", ""], ["gatoGira", 1100, 0, "FA", "g", "cmd-gira", "mrrp"], ["gatoSentaCmd", 1800, 0, "*", "g", "cmd-senta", ""], ["gatoDeitaCmd", 2400, 0, "*", "g", "cmd-deita", ""], ["gatoFalaCmd", 1100, 0, "*", "g", "cmd-fala", "voz"], ["gatoPulaCmd", 1000, 0, "*", "g", "cmd-pula", ""], ["gatoRolaCmd", 1600, 0, "*", "g", "cmd-rola", ""], ["gatoDancaCmd", 2000, 0, "*", "g", "cmd-danca", ""], ["caoAbanaTudo", 1600, 0, "FA", "c", "oi,cafune,petisco", ""], ["caoLatidoFeliz", 1000, 0, "A", "c", "oi,brincar", "auau"], ["caoBarrigaPraCima", 2800, 0, "FC", "c", "barriga", ""], ["caoPerna", 1600, 0, "F", "c", "barriga", ""], ["caoCabecaInclinada", 1400, 0, "U", "c", "chamado,digitar", ""], ["caoUivoTriste", 2400, 0, "EC", "c", "", "uivo"], ["caoDaPata", 1300, 0, "*", "c", "cmd-pata", ""], ["caoSentaCmd", 1800, 0, "*", "c", "cmd-senta", ""], ["caoDeitaCmd", 2400, 0, "*", "c", "cmd-deita", ""], ["caoRolaCmd", 1600, 0, "*", "c", "cmd-rola", ""], ["caoFingeMorto", 3000, 0, "*", "c", "cmd-morto", ""], ["caoGiraCmd", 1100, 0, "*", "c", "cmd-gira", ""], ["caoPulaCmd", 1000, 0, "*", "c", "cmd-pula", ""], ["caoFalaCmd", 900, 0, "*", "c", "cmd-fala", "au"], ["caoTocaAqui", 1100, 0, "*", "c", "cmd-toca", ""], ["caoDancaCmd", 2000, 0, "*", "c", "cmd-danca", ""], ["caoPidao", 1800, 0, "MC", "c", "pedindo", "choro"], ["caoLambeTela", 1400, 0, "FC", "c", "cafune", ""], ["caoSacodeOrelha", 900, 0, "K", "c", "", ""], ["caoPersegueRabo", 2200, 0, "AE", "c", "brincar,tedio", ""], ["caoEscondeFocinho", 1800, 0, "X", "c", "susto", ""], ["caoRosna", 1000, 0, "X", "c", "rabo", ""], ["caoArfando", 2000, 0, "AG", "c", "", ""], ["caoRaboBaixo", 2000, 0, "EX", "c", "recusa", ""], ["caoCavaChao", 2000, 1, "EU", "c", "", ""], ["caoEspirraFeliz", 1000, 0, "F", "c", "cafune", ""], ["caoBrincaArco", 1400, 0, "A", "c", "brincar", "auau"], ["caoOlharCulpado", 2000, 0, "X", "c", "recusa", ""], ["pugRonco", 1600, 0, "SKG", "pug,bulldog", "", "ronco"], ["pugLinguinha", 1800, 0, "F", "pug,bulldog,shihtzu", "cafune", ""], ["huskyConversa", 1800, 0, "AFC", "husky", "oi,chamado", "uivo"], ["huskyDrama", 2600, 0, "EC", "husky", "recusa", "uivo"], ["salsichaTroteMini", 1200, 0, "A", "salsicha,chihuahua", "oi", "yip"], ["salsichaEsticada", 2200, 0, "S", "salsicha", "acorda", ""], ["chihuahuaTreme", 1400, 0, "XK", "chihuahua", "susto,frio", "yip"], ["chihuahuaLatido", 800, 0, "AX", "chihuahua", "oi,susto", "yip"], ["pitbullSorriso", 1600, 0, "F", "pitbull", "cafune,oi", ""], ["pitbullForca", 1400, 0, "A", "pitbull", "comando", ""], ["caramelaSabida", 1600, 0, "KU", "caramelo", "chamado", ""], ["caramelaCorre", 1300, 0, "A", "caramelo,fiapo", "oi", "auau"], ["fiapoDespenteia", 1000, 0, "FA", "fiapo,lulu,poodle", "cafune", ""], ["fiapoOlhaTorto", 1600, 0, "U", "fiapo", "chamado", ""], ["poodlePose", 1800, 0, "FK", "poodle,shihtzu", "comando", ""], ["goldenAbraco", 2000, 0, "FC", "golden,labrador", "abraco", ""], ["labradorAgua", 1100, 0, "A", "labrador,golden", "brincar", ""], ["dalmataPulo", 1000, 0, "A", "dalmata", "brincar", ""], ["pastorAlerta", 1600, 0, "UX", "pastor,husky", "susto,chamado", "au"], ["borderAgachado", 1600, 0, "AU", "border", "brincar", ""], ["beagleFaro", 1800, 1, "U", "beagle", "comida", "funga"], ["beagleUivo", 1800, 0, "EC", "beagle", "oi", "uivo"], ["lulubola", 1200, 0, "A", "lulu,bulldog", "danca", "yip"], ["bulldogDerrete", 2600, 0, "SG", "bulldog", "frio", "ronco"], ["coelhoBinkyDuplo", 1600, 0, "A", "o", "brincar,oi", ""], ["coelhoNarizRapido", 1200, 0, "U", "o", "chamado", "funga"], ["coelhoOrelhaUma", 1600, 0, "UK", "o", "", ""], ["coelhoLavaOrelha", 2200, 0, "K", "o", "", ""], ["coelhoBateZanga", 800, 0, "XE", "o", "rabo,recusa", "bate"], ["coelhoDeitaPao", 2800, 0, "SK", "o", "", ""], ["coelhoFlopFeliz", 2600, 0, "FS", "o", "cafune", ""], ["coelhoEmPeAtento", 1800, 0, "UX", "o", "susto,chamado", ""], ["coelhoMastigaFeno", 2000, 0, "MK", "o", "comida", ""], ["coelhoCirculos", 1400, 0, "A", "o", "oi,danca", ""], ["coelhoGiroBinky", 1100, 0, "A", "o", "comando", ""], ["coelhoSentaCmd", 1600, 0, "*", "o", "cmd-senta", ""], ["coelhoPulaCmd", 1000, 0, "*", "o", "cmd-pula", ""], ["coelhoGiraCmd", 1100, 0, "*", "o", "cmd-gira", ""], ["coelhoFalaCmd", 900, 0, "*", "o", "cmd-fala", "guincho"], ["coelhoDeitaCmd", 2400, 0, "*", "o", "cmd-deita", ""], ["coelhoTocaCmd", 1100, 0, "*", "o", "cmd-toca", ""], ["coelhoDancaCmd", 2000, 0, "*", "o", "cmd-danca", ""], ["coelhoOrelhaTreme", 1200, 0, "X", "o", "susto", ""], ["coelhoCarinhoTesta", 2000, 0, "FC", "o", "cafune", ""], ["coelhoEmburra", 1800, 0, "E", "o", "recusa,barriga", "bate"], ["cavaloCrinaVento", 1600, 0, "AF", "v", "oi", ""], ["cavaloBufaFeliz", 1000, 0, "FK", "v", "cafune", "bufa"], ["cavaloPataChao", 1600, 1, "ME", "v", "pedindo", ""], ["cavaloRelinchoAlto", 1600, 0, "A", "v", "oi,brincar", "relincho"], ["cavaloCochiloEmPe", 3000, 1, "SK", "v", "", ""], ["cavaloRolaGrama", 2600, 0, "F", "v", "", "ronco"], ["cavaloOrelhaTras", 1400, 0, "XE", "v", "rabo,recusa", "bufa"], ["cavaloLabio", 1400, 0, "U", "v", "chamado", ""], ["cavaloCoiceAr", 1000, 1, "AX", "v", "brincar,susto", "relincho"], ["cavaloEncosta", 1800, 0, "C", "v", "cafune,pedindo", "ronco"], ["cavaloPastaFeliz", 2600, 1, "MK", "v", "comida", ""], ["cavaloTroteNoLugar", 1600, 0, "A", "v", "danca", ""], ["cavaloSentaCmd", 1800, 0, "*", "v", "cmd-senta", ""], ["cavaloEmpinaCmd", 1400, 0, "*", "v", "cmd-pula", "relincho"], ["cavaloReverencia", 1800, 0, "*", "v", "cmd-toca,cmd-deita", ""], ["cavaloGiraCmd", 1100, 0, "*", "v", "cmd-gira", ""], ["cavaloFalaCmd", 1500, 0, "*", "v", "cmd-fala", "relincho"], ["cavaloDancaCmd", 2000, 0, "*", "v", "cmd-danca", ""], ["cavaloRolaCmd", 2000, 0, "*", "v", "cmd-rola", ""], ["passaroCantoLongo", 2400, 0, "FA", "p", "oi,cafune", "canto"], ["passaroEstufaFrio", 2400, 0, "SX", "p", "frio", ""], ["passaroBalancaCabeca", 1200, 0, "AU", "p", "chamado", "piu"], ["passaroAbanaAsas", 1200, 0, "AF", "p", "brincar,petisco", "trinado"], ["passaroAlisaAsa", 2000, 0, "K", "p", "", ""], ["passaroGiraCab", 1400, 0, "U", "p", "digitar", ""], ["passaroPulinhos", 1200, 0, "A", "p", "oi", "piu"], ["passaroBicaTela", 1000, 0, "CU", "p", "pedindo", ""], ["passaroDormeUmaPerna", 3000, 0, "S", "p", "", ""], ["passaroAsasAbertas", 1600, 0, "FA", "p", "comando", ""], ["passaroSusto", 900, 0, "X", "p", "susto", "piu"], ["passaroBanhoAr", 1600, 0, "F", "p", "", "agua"], ["passaroCiscaChao", 1600, 1, "MU", "p", "comida", ""], ["passaroFalaCmd", 1400, 0, "*", "p", "cmd-fala", "canto"], ["passaroGiraCmd", 1100, 0, "*", "p", "cmd-gira", ""], ["passaroPulaCmd", 900, 0, "*", "p", "cmd-pula", "piu"], ["passaroDancaCmd", 2000, 0, "*", "p", "cmd-danca", "trinado"], ["passaroSentaCmd", 1800, 0, "*", "p", "cmd-senta,cmd-deita", ""], ["passaroTocaCmd", 1100, 0, "*", "p", "cmd-toca", "piu"], ["cafuneOlhosFechados", 1600, 0, "*", "*", "cafune", ""], ["cafuneEmpurra", 1400, 0, "*", "*", "cafune", ""], ["barrigaRiso", 1200, 0, "FA", "*", "barriga", ""], ["barrigaNao", 1100, 0, "EKX", "*", "barriga", ""], ["raboOlha", 1200, 0, "*", "*", "rabo", ""], ["raboGira", 1200, 0, "*", "*", "rabo", ""], ["abracoAperta", 1800, 0, "*", "*", "abraco", ""], ["abracoDerrete", 2200, 0, "FC", "*", "abraco", ""], ["acordaPulo", 900, 0, "*", "*", "acorda", ""], ["acordaEspreguica", 1800, 0, "*", "*", "acorda", ""], ["oiAceno", 1300, 0, "*", "*", "oi", "voz"], ["tchauAceno", 1300, 0, "*", "*", "tchau", ""], ["cronometroAtento", 1400, 0, "*", "*", "cronometro", ""], ["cronometroComemora", 1400, 0, "*", "*", "cronometroFim", "voz"], ["digitandoOlha", 1600, 0, "*", "*", "digitar", ""], ["rolagemOlha", 1000, 0, "*", "*", "rolagem", ""], ["petiscoPega", 900, 0, "*", "*", "petisco", ""], ["comidaFeliz", 1200, 0, "*", "*", "comida", ""], ["recusaNega", 1100, 0, "*", "*", "recusa", ""], ["recusaVira", 1400, 0, "*", "*", "recusa", ""], ["chamadoOrelhas", 1100, 0, "*", "*", "chamado", ""], ["pedeOlhar", 1600, 0, "*", "*", "pedindo", ""], ["sustoPulo", 800, 0, "*", "*", "susto", ""], ["pousoAtordoado", 1400, 0, "*", "*", "pouso", ""], ["pousoSacode", 900, 0, "*", "*", "pouso", ""], ["frioTreme", 1600, 0, "*", "*", "frio", ""], ["danca1", 2000, 0, "*", "*", "danca", ""], ["danca2", 2000, 0, "*", "*", "danca", ""], ["danca3", 2000, 0, "*", "*", "danca", ""], ["brincarBote", 900, 0, "*", "*", "brincar", ""], ["brincarRodopio", 1100, 0, "*", "*", "brincar", ""], ["tedioOlha", 1800, 0, "*", "*", "tedio", ""]];
export const PET_HUMORES = { feliz: 'F', animado: 'A', sonolento: 'S', faminto: 'M', entediado: 'E', carente: 'C', gordinho: 'G', curioso: 'U', assustado: 'X', calmo: 'K', focado: 'T' };
export const PET_HUMOR_NOME = { feliz: 'Feliz', animado: 'Animado', sonolento: 'Com sono', faminto: 'Com fome', entediado: 'Entediado', carente: 'Carente', gordinho: 'Gordinho e preguiçoso', curioso: 'Curioso', assustado: 'Assustado', calmo: 'Tranquilo', focado: 'Fazendo companhia' };
const PET_LETRA = { gato: 'g', cachorro: 'c', coelho: 'o', cavalo: 'v', passaro: 'p' };
export const PET_COMANDOS = [['senta', 'Senta'], ['deita', 'Deita'], ['pata', 'Dá a pata'], ['rola', 'Rola'], ['gira', 'Gira'], ['pula', 'Pula'], ['fala', 'Fala'], ['toca', 'Toca aqui'], ['danca', 'Dança'], ['morto', 'Finge de morto']];
export function petComandosDe(tipo, raca) {
  const l = PET_LETRA[tipo];
  return PET_COMANDOS.filter(([k]) => PET_ANIMS.some((a) => a[5].split(',').includes('cmd-' + k) && (a[4] === '*' || a[4].split(',').includes(l) || (raca && a[4].split(',').includes(raca)))));
}

// ---------- Mundo do bichinho: passeios, comida, móveis, brinquedos e brincadeiras ----------
export function createPetWorld({ el, chao, salvar, aviso }) {
  const reduzir = matchMedia('(prefers-reduced-motion: reduce)');
  const agora = () => performance.now();
  let cfg = { ...PET_PADRAO }, ativo = false, raf = 0, ultimo = 0, chaveDesenho = '', chaveItens = '';
  let x = null, y = 0, dir = 1, modo = 'parado', ate = 0, alvo = null, fase = 0, v = 0, vy = 0, vx = 0, segurado = false, caindo = false, pulo = false;
  let plats = [], empurro = new Map(), salvarBrinq = 0, itensFr = new Map(), pulosTramp = 0, ultimaAcao = performance.now(), vAnt = 0, incl = 0, naRede = null, gordoAte = 0;
  const frenteEl = document.createElement('div'); frenteEl.className = 'pet-chao pet-chao-frente'; frenteEl.setAttribute('aria-hidden', 'true'); document.body.appendChild(frenteEl);
  const ocioso = () => agora() - ultimaAcao > 20000;
  // Humor: energia e alegria mudam com o que acontece; o humor escolhe posturas e animações.
  let energia = 75, alegria = 62, ultimaInteracao = agora(), sustoAte = 0, curiosoAte = 0, focado = false, humorAtual = 'calmo', humorTick = 0, digitouEm = 0, animAte = 0;
  try { const h = JSON.parse(localStorage.getItem('pet-humor') || 'null'); if (h) { const min = (Date.now() - h.t) / 60000; energia = Math.min(100, h.e + min * 0.8); alegria = Math.max(30, h.a - min * 0.3); } } catch {}
  const noite = () => { const h = new Date().getHours(); return h >= 22 || h < 6; };
  function humor() {
    const semMexer = agora() - ultimaInteracao;
    if (agora() < sustoAte) return 'assustado';
    if (agora() < curiosoAte) return 'curioso';
    if (barriga() < 25) return 'faminto';
    if (energia < 22 || (noite() && energia < 60)) return 'sonolento';
    if (focado) return 'focado';
    if (alegria > 78 && energia > 50) return 'animado';
    if (gordura() > 0.6) return 'gordinho';
    if (semMexer > 150000 && alegria < 50) return 'carente';
    if (semMexer > 60000 && alegria < 62) return 'entediado';
    if (alegria > 55) return 'feliz';
    return 'calmo';
  }
  const mais = (k, n) => { if (k === 'a') alegria = Math.max(0, Math.min(100, alegria + n)); else energia = Math.max(0, Math.min(100, energia + n)); };
  // Escolhe uma animação da tabela que combine com o bicho, a raça, o humor e o que aconteceu.
  function animar(evento, { som = true } = {}) {
    if (!ativo || segurado || caindo || reduzir.matches) return 0;
    const l = PET_LETRA[cfg.tipo], raca = cfg.tipo === 'cachorro' ? cfg.raca || 'classico' : '', H = PET_HUMORES[humorAtual] || 'K';
    const cand = [];
    for (const a of PET_ANIMS) {
      const esp = a[4].split(','), daRaca = raca && esp.includes(raca);
      if (!(a[4] === '*' || esp.includes(l) || daRaca)) continue;
      const evs = a[5] ? a[5].split(',') : [];
      if (evento ? !evs.includes(evento) : evs.some((e) => e.startsWith('cmd-'))) continue;
      const casa = a[3].includes('*') || a[3].includes(H);
      if (!evento && !casa) continue;
      cand.push([a, (casa ? 3 : 1) * (daRaca ? 4 : esp.includes(l) ? 2 : 1)]);
    }
    if (!cand.length) return 0;
    let r = Math.random() * cand.reduce((t, c) => t + c[1], 0), esc = cand[0][0];
    for (const [a, p] of cand) if ((r -= p) < 0) { esc = a; break; }
    const [nome, ms, lado, , , , sm] = esc;
    delete el.dataset.gesto; el.dataset.anim = nome; el.classList.toggle('gesto-lado', !!lado); clearTimeout(animar.t);
    animAte = agora() + ms;
    animar.t = setTimeout(() => { if (el.dataset.anim === nome) { delete el.dataset.anim; el.classList.remove('gesto-lado'); } }, ms);
    if (som && sm && cfg.som) { if (sm === 'voz') petSom(cfg.tipo); else if ((PET_VOZES[cfg.tipo] || []).includes(sm) || ['uivo', 'chiado', 'relincho', 'canto', 'trinado', 'bufa', 'funga', 'bate', 'choro', 'miaulongo', 'mrrp', 'mew', 'yip', 'auau', 'au', 'ronco', 'guincho', 'piu'].includes(sm)) petSom(cfg.tipo, sm); else petSomExtra(sm); }
    return ms;
  }
  function animarParado(evento, extra = 0) { alvo = null; v = 0; const ms = animar(evento); if (ms) setModo('parado', ms + 300 + extra); return ms; }
  const gordura = () => Math.max(0, Math.min(1, (cfg.peso || 0) - ((Date.now() - (cfg.pesoEm || Date.now())) / 3600000) * 0.03));
  const G = 2000;
  let olhar = null, gestoAte = 0, esfrega = { d: 0, t: 0, ate: 0 }, ultimoToque = 0, falaAte = 0;
  let mouse = null, jogo = null, editando = false, itensEl = new Map();
  el.innerHTML = '<span class="pet-sombra" aria-hidden="true"></span><span class="pet-frente"></span><span class="pet-lado"></span><span class="pet-zzz" aria-hidden="true"><i>z</i><i>z</i><i>Z</i></span><span class="pet-balao" aria-hidden="true"></span>';
  const $f = el.querySelector('.pet-frente'), $l = el.querySelector('.pet-lado'), $balao = el.querySelector('.pet-balao');
  const voa = () => cfg.tipo === 'passaro';
  const W = () => el.offsetWidth || 80;
  const H = () => el.offsetHeight || 80;
  const escala = () => (window.innerWidth < 640 ? 0.72 : 1);
  const chaoY = () => Math.max(0, window.innerHeight - chao.getBoundingClientRect().top);
  const maxX = () => Math.max(0, window.innerWidth - W() - 6);
  const centro = () => x + W() / 2;
  const barriga = () => (cfg.comeuEm ? Math.max(0, Math.min(100, 100 - ((Date.now() - cfg.comeuEm) / 3600000) * 9)) : 75);

  // ----- colisões -----
  // Superfícies onde ele pode subir (caminha, almofada e, para gatos, o topo do arranhador).
  function plataformas() {
    if (voa()) return [];
    const out = [];
    for (const it of cfg.itens || []) {
      const d = PET_ITENS[it.k], e = itensEl.get(it.id); if (!d || !e || d.grupo !== 'movel') continue;
      let h = 0;
      if ((d.uso === 'dormir' || d.uso === 'pular') && d.sobe) h = d.sobe * escala();
      else if (it.k === 'arranhador' && cfg.tipo === 'gato') h = e.offsetHeight - 8 * escala();
      if (!h) continue;
      const l = parseFloat(e.style.left) || 0, w = e.offsetWidth;
      const m = it.k === 'rede' ? 0.3 : 0.1;
      out.push({ l: l + w * m, r: l + w * (1 - m), h, k: it.k, id: it.id });
    }
    return out;
  }
  function platEm(cx) { let b = null; for (const p of plats) if (cx >= p.l && cx <= p.r && (!b || p.h > b.h)) b = p; return b; }
  function chaoEm(cx) { return platEm(cx)?.h || 0; }
  // Caixas de todos os móveis, para a bolinha quicar.
  function caixas() {
    const out = [];
    for (const it of cfg.itens || []) {
      const d = PET_ITENS[it.k], e = itensEl.get(it.id); if (!d || !e || d.grupo !== 'movel') continue;
      if (it.k === 'rede' || it.k === 'tunel') continue;
      const l = parseFloat(e.style.left) || 0, w = e.offsetWidth;
      out.push({ l: l + w * 0.08, r: l + w * 0.92, h: e.offsetHeight * 0.9 });
    }
    return out;
  }
  function pousar(forte) {
    el.classList.remove('pousa'); void el.offsetWidth; el.classList.add('pousa'); setTimeout(() => el.classList.remove('pousa'), 500);
    if (forte && cfg.som) petSomExtra('quica');
  }
  // Pula para subir nos móveis e cai quando sai da beirada.
  function gravidade(dt) {
    if (voa()) return;
    const g = modo === 'caixa' ? -H() * 0.42 : chaoEm(centro());
    if (!pulo && alvo && !reduzir.matches) {
      const frente = chaoEm(centro() + dir * W() * 0.42);
      if (frente > y + 4 && Math.abs(alvo.x - x) > W() * 0.22) { pulo = true; vy = Math.sqrt(2 * G * (frente - y + 16)); }
    }
    if (!pulo && y > g + 1) { pulo = true; vy = 0; }
    if (!pulo && y < g - 1 && modo !== 'caixa') y = g;
    if (pulo) {
      vy -= G * dt; y += vy * dt;
      if (vy <= 0 && y <= g) {
        const forte = vy < -420, p = platEm(centro()); y = g; pulo = false; vy = 0;
        if (p?.k === 'trampolim' && pulosTramp > 0 && modo !== 'caixa') {
          pulosTramp--; pulo = true; vy = 620 + Math.random() * 180; mexerItem(p.id, 'boing'); if (cfg.som) petSomExtra('boing');
          if (pulosTramp === 1) { el.classList.remove('truque'); void el.offsetWidth; el.classList.add('truque'); setTimeout(() => el.classList.remove('truque'), 1000); }
          if (!pulosTramp) setTimeout(() => { if (modo === 'pulando') { comemorar(); parar(2000); } }, 900);
        } else pousar(forte);
      }
    }
    el.classList.toggle('pulando', pulo);
  }
  // Brinquedos: empurrados quando ele passa, chutados, rolam e (a bola de praia) quicam.
  function estadoBrinq(it, e) {
    let s = empurro.get(it.id);
    if (!s) { s = { l: parseFloat(e.style.left) || 0, vx: 0, y: 0, vy: 0, giro: 0, mudou: false, ancora: null, enrolar: false }; empurro.set(it.id, s); }
    return s;
  }
  function chutar(id, vx, vy = 0) {
    const it = (cfg.itens || []).find((i) => i.id === id), e = itensEl.get(id); if (!it || !e) return;
    const s = estadoBrinq(it, e); s.vx = vx; if (PET_ITENS[it.k].quica) s.vy = Math.max(s.vy, vy); s.mudou = true;
    if (it.k === 'novelo' && s.ancora == null) s.ancora = s.l + e.offsetWidth / 2;
    if (cfg.som) petSomExtra(it.k === 'praia' ? 'boing' : 'quica');
  }
  function desenharFio(it, e, s) {
    let f = e._fio;
    if (s.ancora == null) { if (f) { f.remove(); e._fio = null; } e.style.setProperty('--enc', 1); return; }
    if (!f) { f = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); f.setAttribute('class', 'pet-fio'); f.innerHTML = '<path/>'; chao.appendChild(f); e._fio = f; }
    const c = s.l + e.offsetWidth / 2, a = s.ancora, n = Math.max(2, Math.round(Math.abs(c - a) / 7)), sem = it.id.length;
    let d = `M${a.toFixed(1)} 3`;
    for (let i = 1; i <= n; i++) { const xx = a + ((c - a) * i) / n, yy = 2 + Math.abs(Math.sin(i * 0.9 + sem)) * 4; d += ` L${xx.toFixed(1)} ${yy.toFixed(1)}`; }
    f.firstChild.setAttribute('d', d);
    e.style.setProperty('--enc', Math.max(0.62, 1 - Math.abs(c - a) / 1600).toFixed(3));
  }
  function brinquedos(dt) {
    let mexendo = false;
    for (const it of cfg.itens || []) {
      const d = PET_ITENS[it.k], e = itensEl.get(it.id); if (!d || !e || d.grupo !== 'brinquedo') continue;
      const w = e.offsetWidth, s = estadoBrinq(it, e);
      if (!editando && !voa() && !segurado && !caindo && y < 6 && v > 12) {
        const pl = x + W() * 0.22, pr = x + W() * 0.78;
        if (s.l < pr && s.l + w > pl && s.y < H() * 0.5) {
          const nl = dir > 0 ? pr : pl - w;
          if ((dir > 0) === (nl > s.l)) { s.l = nl; s.vx = dir * Math.max(Math.abs(s.vx), v * 1.7 + 50); if (d.quica) s.vy = Math.max(s.vy, v * 1.2); s.mudou = true; if (it.k === 'novelo' && s.ancora == null) s.ancora = s.l + w / 2; if (cfg.som && Math.random() < 0.4) petSomExtra('quica'); }
        }
      }
      if (s.enrolar && s.ancora != null) { const c = s.l + w / 2, k = Math.min(Math.abs(c - s.ancora), 900 * dt); s.ancora += Math.sign(c - s.ancora) * k; if (Math.abs(c - s.ancora) < 2) { s.ancora = null; s.enrolar = false; } }
      if (s.vx || s.vy || s.y > 0) {
        s.l += s.vx * dt; s.vx *= Math.pow(s.y > 0 ? 0.7 : d.rola || it.k === 'bola' || it.k === 'novelo' ? 0.25 : 0.08, dt);
        if (d.quica) { s.vy -= 1300 * dt; s.y += s.vy * dt; if (s.y <= 0) { s.y = 0; s.vy = Math.abs(s.vy) > 90 ? -s.vy * 0.6 : 0; if (s.vy && cfg.som) petSomExtra('quica'); } }
        const L = window.innerWidth - w;
        if (s.l < 0 || s.l > L) { s.l = Math.max(0, Math.min(L, s.l)); s.vx = -s.vx * 0.55; }
        if (Math.abs(s.vx) < 5) s.vx = 0;
        if (it.k === 'bola' || it.k === 'novelo' || d.rola) s.giro += (s.vx * dt * 360) / (Math.PI * w);
        e.style.left = `${s.l.toFixed(1)}px`; e.style.bottom = `${s.y.toFixed(1)}px`; e.style.setProperty('--giro', `${s.giro.toFixed(1)}deg`);
      }
      if (it.k === 'novelo') desenharFio(it, e, s);
      if (s.vx || s.vy || s.y > 0) mexendo = true;
    }
    // guarda as posições novas depois que tudo parou
    if (!mexendo && [...empurro.values()].some((s) => s.mudou) && agora() > salvarBrinq) {
      salvarBrinq = agora() + 1500;
      const itens = (cfg.itens || []).map((i) => {
        const s = empurro.get(i.id), e = itensEl.get(i.id); if (!s || !s.mudou || !e) return i;
        return { ...i, x: +Math.max(0, Math.min(1, s.l / Math.max(1, window.innerWidth - e.offsetWidth))).toFixed(3) };
      });
      empurro.forEach((s) => { s.mudou = false; });
      salvar({ itens });
    }
  }
  // Anima um móvel (balançar, girar, tocar...).
  function mexerItem(id, cls, ms = 1200) {
    for (const e of [itensEl.get(id), itensFr.get(id)]) { if (!e) continue; e.classList.remove(cls); void e.offsetWidth; e.classList.add(cls); clearTimeout(e['_t' + cls]); e['_t' + cls] = setTimeout(() => e.classList.remove(cls), ms); }
  }
  // Toque do usuário nos objetos.
  function tocarItem(it, ev) {
    const d = PET_ITENS[it.k], e = itensEl.get(it.id); if (!d || !e) return;
    ultimaAcao = agora();
    const r = e.getBoundingClientRect(), lado = ev.clientX < r.left + r.width / 2 ? 1 : -1;
    if (d.grupo === 'brinquedo') {
      const s = estadoBrinq(it, e);
      if (it.k === 'novelo' && s.ancora != null && Math.abs(s.l + r.width / 2 - s.ancora) > 20) { s.enrolar = true; aviso?.('Enrolando o novelo de volta.'); return; }
      chutar(it.id, lado * (300 + Math.random() * 200), 420 + Math.random() * 200);
      if (!voa() && !jogo && !segurado && Math.random() < 0.7) correrAtras(it, 3200);
      return;
    }
    const efeito = { sininho: ['toca', 'sino'], catavento: ['gira', 'vento'], aquario: ['assusta', 'agua'], trampolim: ['boing', 'boing'], rede: ['balanca', null], planta: ['balanca', 'folhas'], agua: ['ondula', 'agua'] }[it.k] || ['mexe', 'pop'];
    mexerItem(it.id, efeito[0], it.k === 'catavento' ? 3000 : 1300); if (cfg.som && efeito[1]) petSomExtra(efeito[1]);
    if (!jogo && !segurado && !caindo && Math.random() < 0.55) { gesto('olha'); setTimeout(() => { if (!alvo && !jogo && cfg.andar) visitar(it); }, 700); }
  }
  function correrAtras(it, ms) {
    const fim = agora() + ms;
    irPara(x, 0, { correr: true, dinamico: () => {
      const e = itensEl.get(it.id), s = empurro.get(it.id); if (!e || !s || agora() > fim) return null;
      if (!s.vx && Math.abs(xJunto(s.l + e.offsetWidth / 2) - x) < 6) return null;
      return { x: xJunto(s.l + e.offsetWidth / 2), y: 0 };
    } });
  }

  function setModo(m, ms) { modo = m; if (ms != null) ate = agora() + ms; }
  function parar(ms = 2500) { alvo = null; setModo('parado', ms); }
  function irPara(tx, ty, { correr = false, aoChegar = null, dinamico = null } = {}) {
    alvo = { x: Math.max(0, Math.min(maxX(), tx)), y: voa() ? Math.max(0, ty || 0) : 0, correr, aoChegar, dinamico };
    setModo(voa() && (alvo.y > 2 || y > 2) ? 'voando' : correr ? 'correndo' : 'andando');
  }
  // Para parar com a cabeça junto de um ponto (comida, brinquedo).
  function xJunto(px) { const w = W(); return px > centro() ? px - w * 0.82 : px - w * 0.18; }

  // ----- desenho -----
  function desenhar() {
    const k = cfg.tipo + cfg.cor + (cfg.raca || '');
    if (k === chaveDesenho) return;
    chaveDesenho = k; $f.innerHTML = petSVG(cfg.tipo, cfg.cor, cfg.raca); $l.innerHTML = petLado(cfg.tipo, cfg.cor, cfg.raca); el.dataset.raca = cfg.tipo === 'cachorro' ? cfg.raca || 'classico' : '';
    el.dataset.tipo = cfg.tipo;
  }
  function aplicar() {
    const lado = !segurado && !caindo && (['andando', 'correndo', 'voando', 'comendo', 'arranhando', 'cheirando', 'brincando'].includes(modo) || (voa() && y > 2) || el.classList.contains('gesto-lado'));
    el.style.setProperty('--incl', `${incl.toFixed(2)}deg`);
    if (agora() > gordoAte) { gordoAte = agora() + 2000; el.style.setProperty('--gordo', gordura().toFixed(3)); }
    el.dataset.modo = segurado ? 'segurado' : caindo ? 'caindo' : modo; el.classList.toggle('de-lado', lado); el.classList.toggle('esq', dir < 0);
    const alt = y + (modo === 'voando' && !segurado ? Math.sin(fase) * 5 : 0);
    el.style.left = `${x.toFixed(1)}px`; el.style.bottom = `${(chaoY() + alt).toFixed(1)}px`;
    const c = centro(), Wv = window.innerWidth; el.classList.toggle('borda-d', c > Wv - 130); el.classList.toggle('borda-e', c < 130);
    // sombra fica no chão e encolhe com a altura
    const k = Math.max(0.25, 1 - alt / 260);
    el.style.setProperty('--sombra-y', `${alt.toFixed(1)}px`); el.style.setProperty('--sombra-k', k.toFixed(3));
    // ritmo das patas acompanha a velocidade
    if (lado) el.style.setProperty('--ritmo', `${(modo === 'correndo' ? Math.max(0.22, Math.min(0.42, 62 / Math.max(v, 1))) : Math.max(0.38, Math.min(0.95, 34 / Math.max(v, 1)))).toFixed(3)}s`);
    // olhos e cabeça acompanham o cursor (de frente)
    if (!lado && olhar && agora() - olhar.t < 6000 && modo !== 'dormindo') {
      const r = el.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height * 0.42;
      const dx = olhar.x - cx, dy = olhar.y - cy, d = Math.hypot(dx, dy) || 1, f = Math.min(1, d / 220);
      el.style.setProperty('--ox', `${((dx / d) * 2.6 * f).toFixed(2)}px`); el.style.setProperty('--oy', `${((dy / d) * 2.2 * f).toFixed(2)}px`);
      el.style.setProperty('--rot', `${Math.max(-9, Math.min(9, dx / 40)).toFixed(1)}deg`);
    } else { el.style.setProperty('--ox', '0px'); el.style.setProperty('--oy', '0px'); el.style.setProperty('--rot', '0deg'); }
  }
  // Gestos: animações curtas que dependem do bicho.
  const LADO_G = new Set(Object.values(PET_GESTOS).flat().filter((g) => g[2]).map((g) => g[0]));
  function gesto(g, ms) {
    const def = Object.values(PET_GESTOS).flat().find((x) => x[0] === g);
    ms = ms || def?.[1] || 1600;
    el.dataset.gesto = g; el.classList.toggle('gesto-lado', LADO_G.has(g)); clearTimeout(gesto.t);
    gesto.t = setTimeout(() => { delete el.dataset.gesto; el.classList.remove('gesto-lado'); }, ms);
    const som = def?.[3];
    if (som && cfg.som) { if (som === 'voz') petSom(cfg.tipo); else if (PET_VOZES[cfg.tipo]?.includes(som) || ['uivo', 'chiado', 'relincho', 'canto', 'trinado', 'bufa', 'funga', 'bate'].includes(som)) petSom(cfg.tipo, som); else petSomExtra(som); }
    return ms;
  }
  function gestoAleatorio() {
    const lista = [...PET_GESTOS.comum, ...(PET_GESTOS[cfg.tipo] || []), ...(PET_GESTOS[cfg.tipo] || [])];
    const [g, ms] = lista[Math.floor(Math.random() * lista.length)];
    alvo = null; v = 0; setModo('parado', ms + 300); gesto(g, ms);
  }

  // ----- itens no chão -----
  function posItem(it) { const d = PET_ITENS[it.k]; const w = d.w * escala(); return { left: (window.innerWidth - w) * it.x, w }; }
  function desenharItens() {
    const lista = cfg.itens || [], k = JSON.stringify(lista) + escala() + editando;
    if (k === chaveItens) return; chaveItens = k;
    chao.innerHTML = ''; frenteEl.innerHTML = ''; itensEl.clear(); itensFr.clear(); empurro.clear();
    for (const it of lista) {
      const d = PET_ITENS[it.k]; if (!d) continue;
      const e = document.createElement('div'); e.className = `pet-item item-${it.k}${d.frente ? ' frente' : ''}`; e.dataset.id = it.id;
      const { left, w } = posItem(it); e.style.left = `${left}px`; e.style.width = `${w}px`;
      e.innerHTML = (it.k === 'novelo' ? petNovelo(it.id) : d.svg) + (editando ? '<button class="pet-item-x" aria-label="Tirar">×</button>' : '');
      e.title = d.nome;
      chao.appendChild(e); itensEl.set(it.id, e);
      if (d.frenteSvg) {
        const f = document.createElement('div'); f.className = `pet-item item-${it.k} item-frente`; f.style.left = `${left}px`; f.style.width = `${w}px`; f.innerHTML = d.frenteSvg;
        frenteEl.appendChild(f); itensFr.set(it.id, f);
      }
    }
    chao.classList.toggle('editando', editando);
  }
  // Arrastar para os lados quando estiver arrumando; fora disso, tocar mexe no objeto.
  chao.addEventListener('pointerdown', (ev) => {
    const e = ev.target.closest('.pet-item'); if (!e) return;
    const id = e.dataset.id;
    if (!editando) { const it = (cfg.itens || []).find((i) => i.id === id); if (it) tocarItem(it, ev); return; }
    if (ev.target.closest('.pet-item-x')) { salvar({ itens: (cfg.itens || []).filter((i) => i.id !== id) }); return; }
    ev.preventDefault(); e.setPointerCapture(ev.pointerId); e.classList.add('arrastando');
    const ox = ev.clientX - e.getBoundingClientRect().left, fr = itensFr.get(id);
    const mover = (m) => { const w = e.offsetWidth; e.style.left = `${Math.max(0, Math.min(window.innerWidth - w, m.clientX - ox))}px`; if (fr) fr.style.left = e.style.left; };
    const soltar = () => {
      e.removeEventListener('pointermove', mover); e.classList.remove('arrastando');
      const w = e.offsetWidth, fx = Math.max(0, Math.min(1, parseFloat(e.style.left) / Math.max(1, window.innerWidth - w)));
      salvar({ itens: (cfg.itens || []).map((i) => (i.id === id ? { ...i, x: +fx.toFixed(3) } : i)) });
    };
    e.addEventListener('pointermove', mover); e.addEventListener('pointerup', soltar, { once: true }); e.addEventListener('pointercancel', soltar, { once: true });
  });

  // ----- comportamento sozinho -----
  // Quando ninguém mexe no site por um tempo, ele fica mais ativo: visita móveis, brinca, corre.
  function escolher() {
    if (reduzir.matches) return parar(8000);
    const sorteia = (l) => l[Math.floor(Math.random() * l.length)];
    const oc = ocioso(), itens = (cfg.itens || []).filter((i) => PET_ITENS[i.k] && itensEl.get(i.id));
    const moveis = itens.filter((i) => PET_ITENS[i.k].grupo === 'movel'), brinq = itens.filter((i) => PET_ITENS[i.k].grupo === 'brinquedo');
    if (barriga() < 25 && Math.random() < 0.25) { balao('fome'); if (cfg.som) petSom(cfg.tipo); return parar(3500); }
    const ops = [
      ['gesto', oc ? 3 : 4],
      ['movel', cfg.andar && moveis.length ? (oc ? 5 : 2) : 0],
      ['brinquedo', cfg.andar && brinq.length && !voa() ? (oc ? 4 : 1.2) : 0],
      ['passear', cfg.andar ? 3 : 0],
      ['zoomies', cfg.andar && oc && !voa() && gordura() < 0.7 ? 0.8 : 0],
      ['cochilo', oc ? 1 : 0.6],
      ['parado', 1.5],
      ['pedir', humorAtual === 'carente' || humorAtual === 'entediado' ? 2.5 : 0],
    ];
    // o humor puxa o comportamento
    const peso = { sonolento: { cochilo: 5, zoomies: 0, passear: 0.5 }, animado: { zoomies: 3, brinquedo: 2.5, passear: 1.5 }, gordinho: { zoomies: 0, cochilo: 2, passear: 0.6 }, focado: { zoomies: 0, passear: 0.4, movel: 0.5, gesto: 1.3 }, entediado: { brinquedo: 2, gesto: 1.3 }, faminto: { gesto: 1.5 } }[humorAtual] || {};
    for (const o of ops) if (peso[o[0]] != null) o[1] *= peso[o[0]];
    let r = Math.random() * ops.reduce((a, o) => a + o[1], 0), op = 'parado';
    for (const [k, p] of ops) { if ((r -= p) < 0) { op = k; break; } }
    if (op === 'gesto') { if (Math.random() < 0.7 && animarParado(null)) return; return gestoAleatorio(); }
    if (op === 'pedir') { if (mouse && agora() - mouse.t < 30000) return irPara(mouse.x - W() / 2, 0, { aoChegar: () => { dir = mouse && mouse.x >= centro() ? 1 : -1; animarParado('pedindo', 1500); balao(null, sorteia(['Carinho?', 'Brinca comigo?', 'Oi! Tô aqui!', '♥']), 2600); } }); return animarParado('pedindo'); }
    if (op === 'movel') return visitar(sorteia(moveis));
    if (op === 'brinquedo') return visitar(sorteia(brinq));
    if (op === 'zoomies') return zoomies(3 + Math.floor(Math.random() * 3));
    if (op === 'passear') {
      const L = maxX(); let nx = Math.random() * L; if (Math.abs(nx - x) < 70) nx = x > L / 2 ? x - 140 : x + 140;
      return irPara(nx, voa() ? (Math.random() < 0.45 ? 0 : Math.random() * Math.max(0, window.innerHeight * 0.55)) : 0, { correr: oc && Math.random() < 0.15 });
    }
    if (op === 'cochilo') return setModo('dormindo', 9000 + Math.random() * 8000);
    parar(3000 + Math.random() * 5000);
  }
  // Corre de um lado para o outro da tela.
  function zoomies(n) {
    if (n <= 0) { gesto(cfg.tipo === 'cachorro' ? 'festa' : 'sacode'); return parar(2500); }
    const L = maxX(), nx = x > L / 2 ? Math.random() * L * 0.25 : L * (0.75 + Math.random() * 0.25);
    irPara(nx, 0, { correr: true, aoChegar: () => zoomies(n - 1) });
  }
  function visitar(it) {
    const d = PET_ITENS[it.k], e = itensEl.get(it.id); if (!d || !e) return parar(1000);
    const r = e.getBoundingClientRect(), meio = r.left + r.width / 2;
    let uso = d.uso;
    if (voa()) { // passarinho pousa em cima dos móveis e bica os brinquedos
      if (d.grupo === 'movel' && uso !== 'poleiro' && uso !== 'beber') { const h = (it.k === 'rede' ? 30 : it.k === 'tunel' ? r.height * 0.95 : r.height * 0.9); return irPara(meio - W() / 2, h, { aoChegar: () => { dir = Math.random() < 0.5 ? 1 : -1; setModo('parado', 5000); if (Math.random() < 0.5) setTimeout(gestoAleatorio, 1200); } }); }
    } else if (uso === 'poleiro') uso = 'cheirar';
    if (uso === 'arranhar' && cfg.tipo !== 'gato') uso = 'cheirar';
    if (uso === 'tunel') {
      const esq = Math.abs(r.left - centro()) < Math.abs(r.right - centro());
      const a = esq ? r.left - W() * 0.9 : r.right - W() * 0.1, b = esq ? r.right - W() * 0.1 : r.left - W() * 0.9;
      return irPara(a, 0, { aoChegar: () => irPara(b, 0, { correr: true, aoChegar: () => { if (Math.random() < 0.5) comemorar(); parar(2000); } }) });
    }
    const centrar = ['dormir', 'poleiro', 'caixa', 'pular'].includes(uso);
    const subir = uso === 'dormir' || uso === 'poleiro' ? (d.sobe || 0) * escala() : 0;
    const tx = centrar ? meio - W() / 2 : xJunto(uso === 'brincar' ? meio : r.left + (meio > centro() ? 0 : r.width));
    irPara(tx, voa() ? subir : 0, { aoChegar: () => usar(uso, it, e, meio, subir), correr: d.grupo === 'brinquedo' && ocioso() && Math.random() < 0.4 });
  }
  function usar(uso, it, e, meio, subir) {
    dir = meio >= centro() ? 1 : -1;
    if (uso === 'dormir' || uso === 'poleiro') {
      if (voa()) y = subir;
      if (it.k === 'rede' && uso === 'dormir') { naRede = it.id; el.classList.add('na-rede'); itensEl.get(it.id)?.classList.add('ocupada'); }
      return setModo(uso === 'poleiro' ? 'parado' : 'dormindo', uso === 'poleiro' ? 6000 : 14000 + Math.random() * 10000);
    }
    if (uso === 'caixa') { pulo = true; vy = 420; setModo('caixa', 7000 + Math.random() * 6000); mexerItem(it.id, 'mexe', 600); return; }
    if (uso === 'pular') { pulosTramp = 4 + Math.floor(Math.random() * 4); pulo = true; vy = 520; setModo('pulando', 9000); return; }
    if (uso === 'beber') { mexerItem(it.id, 'ondula', 3000); if (cfg.som) petSomExtra('agua'); return setModo('comendo', 3000); }
    if (uso === 'arranhar') { mexerItem(it.id, 'mexe', 3200); return setModo('arranhando', 3200); }
    if (uso === 'aquario') {
      const r = e.getBoundingClientRect(); olhar = { x: r.left + r.width / 2, y: r.top + r.height / 2, t: agora() };
      setModo('observando', 5000);
      setTimeout(() => { if (modo !== 'observando') return; gesto(cfg.tipo === 'gato' ? 'espia' : 'inclina'); mexerItem(it.id, 'assusta'); if (cfg.som) petSomExtra('agua'); }, 1800);
      return;
    }
    if (uso === 'sino') { setModo('brincando', 2000); [250, 900, 1500].forEach((t) => setTimeout(() => { mexerItem(it.id, 'toca', 900); if (cfg.som) petSomExtra('sino'); }, t)); return; }
    if (uso === 'catavento') { setModo('cheirando', 2600); setTimeout(() => { mexerItem(it.id, 'gira', 3000); if (cfg.som) petSomExtra('vento'); }, 500); return; }
    if (uso === 'brincar') {
      setModo('brincando', 1800);
      const d = PET_ITENS[it.k];
      setTimeout(() => { chutar(it.id, dir * (160 + Math.random() * 220), d.quica ? 380 + Math.random() * 200 : 0); petCoracoes(el, 2); }, 450);
      if (Math.random() < (ocioso() ? 0.6 : 0.3)) setTimeout(() => { if (modo === 'brincando' || modo === 'parado') correrAtras(it, 2600); }, 1300);
      return;
    }
    if (it.k === 'planta') { mexerItem(it.id, 'balanca', 1500); if (cfg.som) petSomExtra('folhas'); if (Math.random() < 0.4) setTimeout(() => gesto('espirra'), 2300); }
    setModo('cheirando', 2200);
  }
  function balao(tipo, texto, ms = 3200) {
    el.classList.toggle('fala', !!texto);
    if (texto) { const sp = document.createElement('span'); sp.textContent = texto; $balao.replaceChildren(sp); }
    else $balao.innerHTML = tipo === 'fome' ? petPote((PET_COMIDAS.find((f) => f.para.includes(cfg.tipo)) || PET_COMIDAS[0]).k) : '';
    el.classList.remove('com-balao'); void el.offsetWidth; el.classList.add('com-balao');
    clearTimeout(balao.t); balao.t = setTimeout(() => el.classList.remove('com-balao', 'fala'), ms);
  }

  // ----- loop -----
  function passo(t) {
    raf = requestAnimationFrame(passo);
    const dt = Math.min(0.05, (t - (ultimo || t)) / 1000); ultimo = t;
    if (!ativo || document.hidden) return;
    if (x === null) x = maxX();
    x = Math.min(x, maxX());
    fase += dt * 9;
    if (segurado) { aplicar(); return; }
    plats = plataformas();
    if (caindo) {
      // jogado: segue a direção do arremesso, bate nas bordas e cai em cima dos móveis
      vy -= G * dt; y += vy * dt; x += vx * dt; vx *= Math.pow(0.6, dt);
      if (x <= 0 || x >= maxX()) {
        x = Math.max(0, Math.min(maxX(), x));
        if (Math.abs(vx) > 60) { vx = -vx * 0.55; if (cfg.som) petSomExtra('quica'); el.classList.remove('bate'); void el.offsetWidth; el.classList.add('bate'); setTimeout(() => el.classList.remove('bate'), 400); } else vx = 0;
      }
      const teto = window.innerHeight - chaoY() - H();
      if (y > teto) { y = teto; vy = -Math.abs(vy) * 0.4; }
      if (Math.abs(vx) > 20) dir = vx > 0 ? 1 : -1;
      const g = chaoEm(centro());
      if (vy <= 0 && y <= g) { y = g; caindo = false; v = 0; vx = 0; vy = 0; pousar(true); parar(1400); sustoAte = agora() + 2500; setTimeout(() => animarParado('pouso'), 450); }
      aplicar(); return;
    }
    if (!voa()) brinquedos(dt);
    // energia gasta correndo e volta dormindo; alegria cai devagar
    mais('e', dt * (modo === 'dormindo' ? 1.4 : modo === 'correndo' ? -0.7 : modo === 'andando' || modo === 'voando' ? -0.15 : modo === 'pulando' ? -0.9 : -0.02));
    mais('a', -dt * 0.025);
    if (agora() > humorTick) {
      humorTick = agora() + 1000; const h = humor();
      if (h !== humorAtual) { humorAtual = h; el.dataset.humor = h; }
      if (Math.random() < 0.1) try { localStorage.setItem('pet-humor', JSON.stringify({ e: Math.round(energia), a: Math.round(alegria), t: Date.now() })); } catch {}
    }
    if (!voa()) { // agacha para passar dentro do túnel
      let dentro = false; const c = centro();
      for (const it of cfg.itens || []) { if (it.k !== 'tunel') continue; const e = itensEl.get(it.id); if (!e) continue; const l = parseFloat(e.style.left) || 0; if (c > l + 8 && c < l + e.offsetWidth - 8 && y < 4) dentro = true; }
      el.classList.toggle('no-tunel', dentro);
    }
    if (naRede && modo !== 'dormindo') { el.classList.remove('na-rede'); itensEl.get(naRede)?.classList.remove('ocupada'); naRede = null; }
    if (modo === 'caixa' && agora() > ate) { pulo = true; vy = 560; setModo('parado', 1500); }
    if (modo === 'pulando' && !pulo && pulosTramp <= 0) setModo('parado', 1500);
    // inclina o corpo ao acelerar e frear
    const acel = (v - vAnt) / Math.max(dt, 0.001); vAnt = v; incl += ((Math.max(-9, Math.min(9, -acel / 90)) * (alvo ? 1 : 0)) - incl) * Math.min(1, dt * 8);
    if (jogo) jogo.passo(dt, t);
    if (!alvo && modo === 'parado' && !el.dataset.gesto && !el.dataset.anim && agora() > gestoAte && !reduzir.matches && Math.random() < dt * 0.35) {
      gestoAte = agora() + 3500; if (Math.random() < 0.65 && animar(null, { som: Math.random() < 0.3 })) {} else { const l = [...PET_GESTOS.comum.slice(0, 8), ...(PET_GESTOS[cfg.tipo] || []).filter((g) => !g[2] && !g[3])]; const [g, ms] = l[Math.floor(Math.random() * l.length)]; gesto(g, ms); }
    }
    if (cfg.seguir && mouse && !jogo && agora() - mouse.t < 15000 && !['comendo', 'brincando', 'arranhando'].includes(modo)) {
      const tx = mouse.x - W() / 2, ty = voa() ? Math.max(0, window.innerHeight - mouse.y - chaoY() - H() / 2) : 0;
      const dist = voa() ? Math.hypot(tx - x, ty - y) : Math.abs(tx - x);
      if (dist > 26) irPara(tx, ty, { correr: dist > 220 });
      else if (alvo && !alvo.aoChegar) { dir = mouse.x >= centro() ? 1 : -1; parar(800); }
    }
    if (alvo) {
      if (alvo.dinamico) { const p = alvo.dinamico(); if (!p) { alvo = null; parar(1500); } else { alvo.x = Math.max(0, Math.min(maxX(), p.x)); alvo.y = voa() ? Math.max(0, p.y || 0) : 0; } }
      if (alvo) {
        const vmax = (voa() && (alvo.y > 2 || y > 2) ? (alvo.correr ? 260 : 160) : alvo.correr ? 210 : 62) * (1 - gordura() * 0.3);
        const acel = alvo.correr ? 700 : 260, frear = alvo.dinamico ? 1e9 : acel * 1.3;
        const dx = alvo.x - x, dy = voa() ? alvo.y - y : 0, dist = Math.hypot(dx, dy);
        // acelera suave, freia antes de chegar
        v = Math.min(vmax, v + acel * dt, Math.sqrt(2 * frear * dist) + 8);
        const vel = Math.max(v, 12);
        if (Math.abs(dx) > 4) dir = dx > 0 ? 1 : -1;
        if (voa()) modo = dist < 2 && alvo.y < 1 ? modo : 'voando';
        else modo = alvo.correr ? 'correndo' : 'andando';
        if (dist <= vel * dt || dist < 1.5) {
          const pousou = voa() && y > 4 && alvo.y < 1;
          x = alvo.x; if (voa()) y = alvo.y; v = 0; const cb = alvo.aoChegar, din = alvo.dinamico; alvo = null;
          if (pousou) { el.classList.remove('pousa'); void el.offsetWidth; el.classList.add('pousa'); setTimeout(() => el.classList.remove('pousa'), 500); }
          if (cb) cb(); else if (!din) parar(voa() && y > 2 ? 1500 : 2500 + Math.random() * 6000);
          else setModo('parado', 0);
        } else { x += (dx / dist) * vel * dt; if (voa()) y += (dy / dist) * vel * dt; }
      }
    } else if (agora() > ate && !jogo) {
      if (modo === 'dormindo' || modo !== 'parado') { const estava = modo; setModo('parado', 1200 + Math.random() * 2000); }
      else escolher();
    }
    if (!alvo && voa() && y > 2 && modo === 'parado' && agora() > ate) irPara(x, 0);
    gravidade(dt);
    aplicar();
  }
  // Seguir: mouse (movimento) e toque (onde tocar).
  window.addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') { mouse = { x: e.clientX, y: e.clientY, t: agora() }; olhar = mouse; } }, { passive: true });
  window.addEventListener('pointerdown', (e) => { if (e.pointerType !== 'mouse' && !e.target.closest('.pet, dialog, button, input, a')) mouse = { x: e.clientX, y: e.clientY, t: agora() }; }, { passive: true });
  document.addEventListener('mouseleave', () => { mouse = null; });
  for (const ev of ['pointerdown', 'keydown', 'wheel']) window.addEventListener(ev, () => { ultimaAcao = agora(); }, { passive: true });
  window.addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') ultimaAcao = agora(); }, { passive: true });

  // ----- interação: tocar (carinho), tocar duas vezes (truque), segurar e arrastar, esfregar -----
  function carinho(regiao = 'cafune') {
    ultimaInteracao = agora(); alvo = null; v = 0;
    const dormia = modo === 'dormindo';
    mais('a', regiao === 'rabo' ? -2 : regiao === 'abraco' ? 14 : 8);
    if (dormia) { setModo('parado', 1500); animarParado('acorda'); return; }
    if (regiao !== 'cafune' || Math.random() < 0.7) { if (animarParado(regiao, 400)) { if (regiao !== 'rabo') petCoracoes(el, regiao === 'abraco' ? 12 : 5); navigator.vibrate?.(10); if (cfg.som && Math.random() < 0.5) petSom(cfg.tipo); return; } }
    if (cfg.som) petSom(cfg.tipo);
    setModo('parado', 2600);
    el.classList.remove('feliz'); void el.offsetWidth; el.classList.add('feliz');
    clearTimeout(el._ft); el._ft = setTimeout(() => el.classList.remove('feliz'), 900);
    petCoracoes(el); navigator.vibrate?.(10);
  }
  function truque() {
    ultimaInteracao = agora(); mais('a', 6); alvo = null; v = 0; setModo('parado', 2200); delete el.dataset.anim;
    el.classList.remove('feliz', 'truque'); void el.offsetWidth; el.classList.add('truque');
    clearTimeout(el._tt); el._tt = setTimeout(() => el.classList.remove('truque'), 1100);
    if (cfg.som) { petSom(cfg.tipo); setTimeout(() => petSomExtra('pega'), 700); }
    setTimeout(() => petCoracoes(el, 9), 650);
  }
  function ronronar() {
    alvo = null; v = 0; setModo('ronronando', 2400);
    if (cfg.som) petSomExtra(cfg.tipo === 'gato' ? 'ronrona' : 'pega');
    petCoracoes(el, 4);
  }
  el.addEventListener('pointerdown', (e) => {
    if (e.button > 0) return;
    e.preventDefault();
    const sx = e.clientX, sy = e.clientY, r = el.getBoundingClientRect(), ox = sx - r.left, oy = r.bottom - sy;
    let arrastou = false, abracou = false, ult = { x: sx, y: sy, t: agora() }, vel = { x: 0, y: 0 };
    const rx = (sx - r.left) / r.width, ry = (sy - r.top) / r.height;
    const deLado = el.classList.contains('de-lado'), raboLado = deLado ? (dir > 0 ? rx < 0.25 : rx > 0.75) : ry > 0.55 && (rx > 0.78 || rx < 0.12);
    const regiao = raboLado ? 'rabo' : ry < 0.48 ? 'cafune' : 'barriga';
    const segura = setTimeout(() => { if (!arrastou) { abracou = true; carinho('abraco'); } }, 650);
    try { el.setPointerCapture(e.pointerId); } catch {}
    const mover = (m) => {
      if (!arrastou && !abracou && Math.hypot(m.clientX - sx, m.clientY - sy) > 8) {
        clearTimeout(segura); arrastou = true; segurado = true; pulo = false; pulosTramp = 0; alvo = null; v = 0; if (modo === 'caixa' || modo === 'pulando') setModo('parado'); if (jogo) fimJogo(); el.classList.add('pego');
        if (cfg.som) petSom(cfg.tipo);
      }
      if (!arrastou) return;
      const tt = agora(), d = Math.max(1, tt - ult.t);
      vel = { x: (m.clientX - ult.x) / d, y: (m.clientY - ult.y) / d }; ult = { x: m.clientX, y: m.clientY, t: tt };
      x = Math.max(0, Math.min(maxX(), m.clientX - ox));
      y = Math.max(0, Math.min(window.innerHeight - chaoY() - H(), window.innerHeight - m.clientY - oy - chaoY()));
      if (Math.abs(vel.x) > 0.05) dir = vel.x > 0 ? 1 : -1;
      el.style.setProperty('--balanco', `${Math.max(-25, Math.min(25, -vel.x * 18)).toFixed(1)}deg`);
    };
    const soltar = (u) => {
      el.removeEventListener('pointermove', mover); el.removeEventListener('pointerup', soltar); el.removeEventListener('pointercancel', soltar);
      clearTimeout(segura);
      if (!arrastou) {
        if (u.type === 'pointercancel' || abracou) return;
        if (agora() - ultimoToque < 330) { ultimoToque = 0; truque(); } else { ultimoToque = agora(); carinho(regiao); }
        return;
      }
      ultimaInteracao = agora();
      segurado = false; el.classList.remove('pego'); el.style.setProperty('--balanco', '0deg');
      if (voa()) { v = 0; irPara(x + vel.x * 260, y + 60); return; }
      vx = Math.max(-900, Math.min(900, vel.x * 1000));
      if (y > chaoEm(centro()) + 1 || Math.abs(vx) > 250) { caindo = true; pulo = false; vy = Math.max(-200, Math.min(420, -vel.y * 320)); if (y <= 1) vy = Math.max(vy, 160); } else parar(1500);
    };
    el.addEventListener('pointermove', mover); el.addEventListener('pointerup', soltar); el.addEventListener('pointercancel', soltar);
  });
  // Esfregar o cursor em cima: carinho caprichado.
  el.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse' || e.buttons || segurado) return;
    const tt = agora();
    if (tt - esfrega.t > 500) { esfrega.d = 0; esfrega.px = e.clientX; esfrega.py = e.clientY; }
    esfrega.d += Math.abs(e.clientX - (esfrega.px ?? e.clientX)) + Math.abs(e.clientY - (esfrega.py ?? e.clientY)); esfrega.px = e.clientX; esfrega.py = e.clientY; esfrega.t = tt;
    if (esfrega.d > 320 && tt > esfrega.ate) { esfrega.d = 0; esfrega.ate = tt + 3000; ronronar(); }
  });

  // ----- brincadeiras -----
  function fimJogo(msg) { if (jogo) { jogo.limpar?.(); jogo = null; } alvo = null; parar(2500); if (msg) aviso?.(msg); }
  function comemorar() { if (cfg.som) petSom(cfg.tipo); petSomExtra('pega'); el.classList.remove('feliz'); void el.offsetWidth; el.classList.add('feliz'); setTimeout(() => el.classList.remove('feliz'), 900); petCoracoes(el); }
  // Bolinha: ele corre atrás, traz de volta e espera você jogar de novo (clique ou arraste a bolinha).
  function bola(lanc) {
    const b = document.createElement('div'); b.className = 'pet-bola'; b.innerHTML = PET_ITENS.bola.svg; document.body.appendChild(b);
    const daEsq = centro() > window.innerWidth / 2;
    const o = lanc ? { x: lanc.x - 12, y: lanc.y, vx: lanc.vx, vy: lanc.vy, t0: agora(), quiques: 0 } : { x: daEsq ? -20 : window.innerWidth + 20, y: window.innerHeight * 0.35, vx: (daEsq ? 1 : -1) * (320 + Math.random() * 220), vy: 120, t0: agora(), quiques: 0 };
    let fase = 'voando', buscas = 0, esperaDesde = 0, pediu = 0;
    const boca = () => (dir > 0 ? x + W() * 0.86 : x + W() * 0.14);
    const lancar = (vx2, vy2) => { o.vx = vx2; o.vy = vy2; o.y = Math.max(o.y, 2); fase = 'voando'; o.t0 = agora(); b.classList.remove('espera'); alvo = null; ultimaInteracao = agora(); if (cfg.som) petSomExtra('pega'); };
    b.addEventListener('pointerdown', (ev) => {
      if (fase !== 'esperando') return; ev.preventDefault(); ev.stopPropagation();
      try { b.setPointerCapture(ev.pointerId); } catch {}
      let ult = { x: ev.clientX, y: ev.clientY, t: agora() }, vel = { x: 0, y: 0 }, moveu = false;
      const mv = (m) => { const t = agora(), d = Math.max(1, t - ult.t); vel = { x: (m.clientX - ult.x) / d, y: (m.clientY - ult.y) / d }; ult = { x: m.clientX, y: m.clientY, t }; if (Math.hypot(m.clientX - ev.clientX, m.clientY - ev.clientY) > 6) moveu = true; if (moveu) { o.x = m.clientX - 12; o.y = Math.max(0, window.innerHeight - m.clientY - chaoY() - 12); } };
      const up = () => {
        b.removeEventListener('pointermove', mv); b.removeEventListener('pointerup', up); b.removeEventListener('pointercancel', up);
        if (moveu && Math.hypot(vel.x, vel.y) > 0.15) lancar(Math.max(-1100, Math.min(1100, vel.x * 1000)), Math.max(150, Math.min(900, -vel.y * 1000)));
        else { const lado = o.x + 12 > centro() ? 1 : -1; lancar(lado * (380 + Math.random() * 320), 380 + Math.random() * 220); }
      };
      b.addEventListener('pointermove', mv); b.addEventListener('pointerup', up); b.addEventListener('pointercancel', up);
    });
    const entregar = () => {
      fase = 'esperando'; esperaDesde = agora(); o.y = 0; o.vx = 0; o.vy = 0; o.x = boca() - 12 + dir * 8; b.classList.add('espera');
      if (cfg.som) petSomExtra('quica'); animarParado(Math.random() < 0.5 ? 'pedindo' : 'brincar', 6000);
      if (buscas === 1) aviso?.('Clique na bolinha ou arraste para jogar de novo.');
    };
    jogo = {
      limpar: () => b.remove(),
      passo(dt) {
        if (fase === 'trazendo') { o.x = boca() - 12; o.y = y + H() * 0.3; b.style.transform = `translate(${o.x}px, ${-(chaoY() + o.y)}px)`; return; }
        if (fase === 'esperando') {
          b.style.transform = `translate(${o.x}px, ${-(chaoY() + o.y)}px)`;
          if (agora() - pediu > 4500 && modo === 'parado' && !el.dataset.anim) { pediu = agora(); animarParado(Math.random() < 0.5 ? 'pedindo' : 'brincar', 3000); }
          if (agora() - esperaDesde > 16000) { const n = buscas; fimJogo(n > 1 ? `${cfg.nome || 'Seu bichinho'} buscou a bolinha ${n} vezes!` : ''); }
          return;
        }
        const ax = o.x, ay = o.y;
        o.vy -= 1100 * dt; o.x += o.vx * dt; o.y += o.vy * dt;
        const quicar = (base) => { o.y = base; if (Math.abs(o.vy) > 80) { o.vy = -o.vy * 0.62; o.quiques++; if (cfg.som) petSomExtra('quica'); } else o.vy = 0; o.vx *= 0.86; };
        let base = 0;
        // móveis: quica em cima e bate dos lados
        for (const c of caixas()) {
          const bx = o.x + 12;
          if (bx > c.l && bx < c.r && ay >= c.h - 1 && o.y < c.h) { base = c.h; }
          else if (o.y < c.h - 4 && bx + 11 > c.l && bx - 11 < c.r) {
            const veioEsq = ax + 12 <= (c.l + c.r) / 2;
            o.x = (veioEsq ? c.l - 11 : c.r + 11) - 12; o.vx = (veioEsq ? -1 : 1) * Math.max(60, Math.abs(o.vx) * 0.7);
            if (cfg.som) petSomExtra('quica');
          }
        }
        if (o.y <= base) quicar(base);
        if (o.y === base) o.vx *= Math.pow(0.4, dt);
        // cabeçada: quica na cabeça do bichinho
        const bcx = o.x + 12;
        if (agora() > (o.cab || 0) && o.vy < 0 && bcx > x + W() * 0.12 && bcx < x + W() * 0.88 && o.y > y + H() * 0.5 && o.y < y + H() * 0.95) {
          o.y = y + H() * 0.95; o.vy = Math.abs(o.vy) * 0.7 + 280; o.vx += (bcx - centro()) * 4; o.cab = agora() + 400;
          if (cfg.som) petSomExtra('quica');
          el.classList.remove('cabecada'); void el.offsetWidth; el.classList.add('cabecada'); setTimeout(() => el.classList.remove('cabecada'), 450);
        }
        if (o.x < 4 || o.x > window.innerWidth - 30) { o.vx = -o.vx * 0.7; o.x = Math.max(4, Math.min(window.innerWidth - 30, o.x)); }
        b.style.transform = `translate(${o.x}px, ${-(chaoY() + o.y)}px) rotate(${o.x * 2}deg)`;
        const perto = Math.abs(o.x + 12 - (dir > 0 ? x + W() * 0.85 : x + W() * 0.15)) < 26 && Math.abs(o.y - y) < (voa() ? 40 : 30);
        if (perto && agora() - o.t0 > 500) {
          buscas++; mais('a', 7); mais('e', -4); fase = 'trazendo'; alvo = null; if (cfg.som) petSomExtra('pega'); petCoracoes(el, 3);
          if (voa() || energia < 15) { fimJogo(); comemorar(); return; }
          const ex = mouse && agora() - mouse.t < 30000 ? mouse.x : window.innerWidth / 2;
          irPara(ex - W() / 2 - (ex > centro() ? 50 : -50), 0, { correr: humorAtual === 'animado', aoChegar: () => { dir = ex >= centro() ? 1 : -1; entregar(); } });
          return;
        }
        if (agora() - o.t0 > 14000) { fimJogo(); return; }
        if (!alvo || !alvo.dinamico) irPara(0, 0, { correr: true, dinamico: () => (jogo ? { x: xJunto(o.x + 12), y: o.y } : null) });
      },
    };
  }
  function cacar() {
    const laser = cfg.tipo === 'gato', b = document.createElement('div');
    b.className = laser ? 'pet-laser' : 'pet-borboleta';
    if (!laser) b.innerHTML = '<svg viewBox="0 0 40 30"><g class="asa-b"><path d="M20 15 q-14 -16 -18 -6 q2 10 18 6z M20 15 q-12 12 -14 8 q0 -6 14 -8z" fill="#f2a7b8" stroke="#4a3426" stroke-width="1.5"/></g><g class="asa-b d"><path d="M20 15 q14 -16 18 -6 q-2 10 -18 6z M20 15 q12 12 14 8 q0 -6 -14 -8z" fill="#f2a7b8" stroke="#4a3426" stroke-width="1.5"/></g><path d="M20 8 v16" stroke="#4a3426" stroke-width="2.4" stroke-linecap="round"/></svg>';
    document.body.appendChild(b);
    const o = { x: centro() + dir * 120, y: laser ? 2 : 60, tx: 0, ty: 0, t0: agora(), troca: 0 };
    const novoPonto = () => { o.tx = 20 + Math.random() * (window.innerWidth - 60); o.ty = laser ? 2 : 20 + Math.random() * Math.min(260, window.innerHeight * 0.4); o.troca = agora() + 700 + Math.random() * 1300; };
    novoPonto();
    jogo = {
      limpar: () => b.remove(),
      passo(dt, t) {
        if (agora() > o.troca) novoPonto();
        const k = Math.min(1, dt * (laser ? 4.5 : 2.2)); o.x += (o.tx - o.x) * k; o.y += (o.ty - o.y) * k;
        const wob = laser ? 0 : Math.sin(t / 140) * 6;
        b.style.transform = `translate(${o.x}px, ${-(chaoY() + o.y + wob)}px)`;
        if (agora() - o.t0 > 11000) {
          const px = o.x; fimJogo(); irPara(xJunto(px), 0, { correr: true, aoChegar: () => { dir = px >= centro() ? 1 : -1; comemorar(); parar(2500); } }); return;
        }
        if (!alvo || !alvo.dinamico) irPara(0, 0, { correr: true, dinamico: () => (jogo ? { x: xJunto(o.x), y: voa() ? o.y : 0 } : null) });
      },
    };
  }
  function bolhas() {
    let estouradas = 0, criadas = 0; const els = new Set();
    const criar = () => {
      if (!jogo || criadas >= 14) return; criadas++;
      const b = document.createElement('button'); b.className = 'pet-bolha'; b.setAttribute('aria-label', 'Estourar bolha');
      const tam = 34 + Math.random() * 30, bx = 10 + Math.random() * (window.innerWidth - tam - 20);
      b.style.cssText = `left:${bx}px;bottom:${chaoY()}px;width:${tam}px;height:${tam}px;--sobe:${window.innerHeight * (0.55 + Math.random() * 0.35)}px;--dx:${(Math.random() - 0.5) * 120}px;animation-duration:${6 + Math.random() * 3}s`;
      b.onpointerdown = (ev) => { ev.stopPropagation(); estourar(b); };
      b.addEventListener('animationend', () => { b.remove(); els.delete(b); });
      document.body.appendChild(b); els.add(b);
      if (!voa() && Math.random() < 0.6) irPara(xJunto(bx), 0, { correr: true, aoChegar: () => { el.classList.remove('feliz'); void el.offsetWidth; el.classList.add('feliz'); parar(800); } });
      else if (voa()) irPara(bx - W() / 2, 120 + Math.random() * 120, { correr: true });
    };
    let doPet = 0;
    const estourar = (b, pet) => {
      if (b.classList.contains('pop')) return; b.classList.add('pop'); if (pet) doPet++; else estouradas++; if (cfg.som) petSomExtra('bolha');
      if (pet) { el.classList.remove('feliz'); void el.offsetWidth; el.classList.add('feliz'); setTimeout(() => el.classList.remove('feliz'), 700); }
      setTimeout(() => { b.remove(); els.delete(b); }, 250);
    };
    const iv = setInterval(criar, 550);
    jogo = { limpar: () => { clearInterval(iv); }, passo() {
      // bolhas que encostam nele estouram
      const r = el.getBoundingClientRect(), m = r.width * 0.18;
      for (const b of els) {
        if (b.classList.contains('pop')) continue;
        const q = b.getBoundingClientRect();
        if (q.right > r.left + m && q.left < r.right - m && q.bottom > r.top + m && q.top < r.bottom - m * 0.5) estourar(b, true);
      }
    } };
    setTimeout(() => { if (!jogo) return; const n = estouradas; fimJogo(); setTimeout(() => els.forEach((b) => b.remove()), 4000);
      const nome = cfg.nome || 'Seu bichinho', p = doPet ? ` ${nome} estourou ${doPet}.` : '';
      aviso?.(n ? `Você estourou ${n} bolha${n > 1 ? 's' : ''}!${p} ${n >= 10 ? 'Recorde de diversão!' : ''}` : doPet ? `${nome} estourou ${doPet} bolha${doPet > 1 ? 's' : ''}!` : 'As bolhas foram embora voando.'); comemorar(); }, 12000);
  }

  // ----- chão: clicar chama até ali; dois cliques jogam a bolinha -----
  const piso = document.createElement('div'); piso.className = 'pet-piso'; piso.setAttribute('aria-hidden', 'true'); document.body.appendChild(piso);
  let pisoT = 0;
  piso.addEventListener('click', (ev) => {
    const px = ev.clientX; clearTimeout(pisoT);
    if (ev.detail >= 2) { if (jogo) fimJogo(); ultimaInteracao = agora(); const lado = px > centro() ? 1 : -1; bola({ x: px, y: 160, vx: lado * (120 + Math.random() * 200), vy: 260 }); return; }
    pisoT = setTimeout(() => {
      if (jogo || segurado) return; ultimaInteracao = agora();
      const ty = voa() ? Math.max(0, window.innerHeight - ev.clientY - chaoY() - H() / 2) : 0;
      irPara(px - W() / 2, ty, { correr: Math.abs(px - centro()) > 300, aoChegar: () => { dir = px >= centro() ? 1 : -1; animarParado('chamado'); } });
    }, 260);
  });
  // ----- reage ao que você faz no site -----
  window.addEventListener('keydown', (ev) => {
    if (!ativo || !ev.target.closest?.('input, textarea')) return;
    curiosoAte = agora() + 4000;
    const r = ev.target.getBoundingClientRect(); olhar = { x: r.left + Math.min(r.width, 30 + ev.target.value.length * 8), y: r.top + r.height / 2, t: agora() };
    const nome = (cfg.nome || '').trim().toLowerCase();
    if (nome.length > 1 && ev.target.value.toLowerCase().includes(nome) && agora() - digitouEm > 8000) { digitouEm = agora(); setTimeout(() => animarParado('chamado'), 200); if (cfg.som) petSom(cfg.tipo); return; }
    if (agora() - digitouEm > 9000 && modo === 'parado' && Math.random() < 0.5) { digitouEm = agora(); animarParado('digitar'); }
  });
  let rolouEm = 0;
  window.addEventListener('wheel', (ev) => { if (!ativo || Math.abs(ev.deltaY) < 90 || agora() - rolouEm < 6000 || segurado) return; rolouEm = agora(); if (Math.random() < 0.35 && modo !== 'dormindo') animarParado('rolagem'); }, { passive: true });
  let saiuEm = 0;
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { saiuEm = Date.now(); return; }
    if (ativo && saiuEm && Date.now() - saiuEm > 180000) setTimeout(() => { animarParado('oi'); balao(null, sorteiaFala(['Você voltou!', 'Que saudade!', 'Oba, oi!']), 2600); }, 600);
  });
  const sorteiaFala = (l) => l[Math.floor(Math.random() * l.length)];
  // Treino: comandos com chance de obedecer, que sobe com o nível, o humor e petiscos.
  let ultimoCmd = 0;
  const nivel = () => Math.floor(Math.sqrt((cfg.treino?.xp || 0) / 3));
  function comando(k) {
    if (!ativo) return { ok: false };
    if (jogo) fimJogo();
    ultimaInteracao = agora(); ultimaAcao = agora();
    if (modo === 'dormindo') { setModo('parado', 1200); animarParado('acorda'); return { ok: false, msg: 'Acordou agora... tenta de novo.' }; }
    const base = { gato: 0.42, coelho: 0.5, passaro: 0.55, cavalo: 0.6, cachorro: 0.68 }[cfg.tipo] || 0.5;
    const mod = { animado: 0.15, feliz: 0.1, focado: 0.05, sonolento: -0.3, faminto: -0.2, entediado: -0.05, assustado: -0.35, gordinho: -0.1 }[humorAtual] || 0;
    const chance = Math.min(0.97, base + nivel() * 0.07 + mod + (agora() - petiscoEm < 20000 ? 0.15 : 0));
    alvo = null; v = 0; dir = mouse && mouse.x >= centro() ? 1 : dir;
    if (Math.random() < chance) {
      animarParado('cmd-' + k, 300); mais('a', 3); mais('e', -2); ultimoCmd = agora();
      const xp = (cfg.treino?.xp || 0) + 1, antes = nivel(); salvar({ treino: { ...(cfg.treino || {}), xp } });
      const depois = Math.floor(Math.sqrt(xp / 3));
      return { ok: true, msg: depois > antes ? `Subiu para o nível ${depois} de treino!` : '' };
    }
    animarParado('recusa'); balao(null, '?', 1400);
    return { ok: false, msg: humorAtual === 'sonolento' ? 'Está com sono demais para truques.' : humorAtual === 'faminto' ? 'Com fome não rola... que tal um petisco?' : cfg.tipo === 'gato' ? 'Gato é assim: hoje não.' : 'Não foi dessa vez. Tenta de novo!' };
  }
  let petiscoEm = 0;
  function petisco() {
    if (!ativo) return;
    if (jogo) fimJogo();
    ultimaInteracao = agora(); petiscoEm = agora();
    const t = document.createElement('div'); t.className = 'pet-petisco'; t.innerHTML = petPote('racao').replace(/<path[^>]*d="M3 10[\s\S]*$/, '</svg>');
    const px = centro() + dir * W() * 0.3; t.style.left = `${px - 8}px`; t.style.bottom = `${chaoY() + y + H() * 1.6}px`; document.body.appendChild(t);
    alvo = null; v = 0; setModo('parado', 1600);
    setTimeout(() => { t.remove(); animarParado('petisco'); if (cfg.som) { petSomExtra('mastiga'); } petCoracoes(el, 4); mais('a', 10); mais('e', 3);
      const nb = Math.min(100, barriga() + 6), comeuEm = Date.now() - ((100 - nb) / 9) * 3600000;
      if (agora() - ultimoCmd < 15000) salvar({ treino: { ...(cfg.treino || {}), xp: (cfg.treino?.xp || 0) + 1 }, comeuEm });
      else salvar({ comeuEm }); }, 520);
  }
  function chamar() {
    if (!ativo) return; if (jogo) fimJogo(); ultimaInteracao = agora();
    if (modo === 'dormindo') { setModo('parado', 800); }
    const ex = mouse && agora() - mouse.t < 30000 ? mouse.x : window.innerWidth / 2;
    irPara(ex - W() / 2, voa() ? 120 : 0, { correr: true, aoChegar: () => { dir = ex >= centro() ? 1 : -1; animarParado('chamado'); if (cfg.som) petSom(cfg.tipo); } });
  }

  // ----- comida -----
  function darComida(k) {
    if (jogo) fimJogo();
    const f = PET_COMIDAS.find((c) => c.k === k) || PET_COMIDAS[0];
    const p = document.createElement('div'); p.className = 'pet-pote'; p.innerHTML = petPote(f.k);
    const w = 48 * escala(); let px = centro() + dir * (130 + Math.random() * 80);
    if (px < 20 || px > window.innerWidth - w - 20) px = centro() - dir * 150;
    px = Math.max(10, Math.min(window.innerWidth - w - 10, px));
    p.style.left = `${px}px`; p.style.width = `${w}px`; chao.appendChild(p);
    const meio = px + w / 2;
    setTimeout(() => irPara(xJunto(meio), 0, { correr: true, aoChegar: () => {
      dir = meio >= centro() ? 1 : -1; setModo('comendo', 4200); p.classList.add('comendo'); ultimaInteracao = agora(); mais('a', 8); mais('e', 6);
      if (cfg.som) { petSomExtra('mastiga'); setTimeout(() => petSomExtra('mastiga'), 900); setTimeout(() => petSomExtra('mastiga'), 1900); }
      setTimeout(() => { p.classList.add('vazio'); comemorar(); salvar({ comeuEm: Date.now(), peso: +Math.min(1, gordura() + 0.18).toFixed(3), pesoEm: Date.now() }); setTimeout(() => { gordoAte = 0; }, 400); setTimeout(() => p.remove(), 900); setTimeout(() => animarParado('comida'), 300); }, 4200);
    } }), 450);
  }

  // ----- API -----
  if (!raf) raf = requestAnimationFrame(passo);
  window.addEventListener('resize', () => { chaveItens = ''; desenharItens(); });
  return {
    atualizar(novo, visivel) {
      const tipoAntes = cfg.tipo; cfg = { ...PET_PADRAO, ...novo };
      ativo = !!visivel; el.hidden = !ativo; chao.hidden = !ativo; frenteEl.hidden = !ativo; piso.hidden = !ativo;
      if (!ativo) { if (jogo) fimJogo(); return; }
      if (tipoAntes !== cfg.tipo) { y = 0; alvo = null; parar(800); }
      desenhar(); desenharItens();
    },
    barriga, darComida, gordura, comando, petisco, chamar,
    get humor() { return humorAtual; }, get energia() { return energia; }, get alegria() { return alegria; }, get nivel() { return nivel(); },
    contexto({ cronometro } = {}) { if (cronometro == null) return; const antes = focado; focado = !!cronometro; if (focado !== antes && ativo && !segurado) setTimeout(() => animarParado(focado ? 'cronometro' : 'cronometroFim'), 900); },
    animar(ev) { return animarParado(ev); },
    visitarItem(k) { const it = (cfg.itens || []).find((i) => i.k === k); if (it && ativo) visitar(it); },
    gesto(g) { if (ativo) { alvo = null; v = 0; const ms = gesto(g); setModo('parado', ms + 300); } },
    falar(texto, ms = 3600) { if (!ativo || agora() < falaAte) return; falaAte = agora() + 1200; balao(null, texto, ms); },
    reagir(tipo) {
      if (!ativo || segurado) return;
      if (tipo === 'comemora') { alvo = null; v = 0; setModo('parado', 2600); comemorar(); }
      else if (tipo === 'atento') { if (modo === 'dormindo') setModo('parado', 2000); gesto('olha'); }
    },
    brincar(k) { if (jogo) fimJogo(); ({ bola, cacar, bolhas })[k]?.(); },
    arrumar(sim) { editando = sim; chaveItens = ''; desenharItens(); },
    get editando() { return editando; },
  };
}
