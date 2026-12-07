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
export function petSVG(tipo, cor) {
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
  const corpo = `<ellipse class="pet-corpo" cx="60" cy="96" rx="27" ry="19" fill="${c}" stroke="${linha}" stroke-width="2"/>
    <ellipse cx="60" cy="100" rx="15" ry="11" fill="${claro}"/>
    <ellipse cx="47" cy="112" rx="7" ry="4.5" fill="${frajola ? claro : c}" stroke="${linha}" stroke-width="2"/><ellipse cx="73" cy="112" rx="7" ry="4.5" fill="${frajola ? claro : c}" stroke="${linha}" stroke-width="2"/>`;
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
      <ellipse class="pet-corpo" cx="60" cy="70" rx="30" ry="32" fill="${c}" ${st}/>
      <ellipse cx="60" cy="82" rx="18" ry="17" fill="${claro}"/>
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
export function petSom(tipo) {
  const ctx = petAudio(); if (!ctx) return;
  const t = ctx.currentTime + 0.01;
  if (tipo === 'cachorro') { // "au-au"
    for (const d of [0, 0.22]) {
      petVoz(ctx, { t0: t + d, dur: 0.14, freqs: [420, 520, 260], tipo: 'square', filtro: 900, q: 2, vol: 0.14 });
      petVoz(ctx, { t0: t + d, dur: 0.12, freqs: [210, 260, 140], tipo: 'sawtooth', filtro: 600, q: 1.5, vol: 0.12 });
    }
  } else if (tipo === 'passaro') { // piu-piu
    [0, 0.16, 0.3].forEach((d, i) => petVoz(ctx, { t0: t + d, dur: 0.1 + (i === 2 ? 0.06 : 0), freqs: [2600 + i * 200, 3600, 2900], tipo: 'sine', filtro: 3200, q: 0.8, vol: 0.11, vib: i === 2 ? 180 : 0, vibHz: 30 }));
  } else if (tipo === 'coelho') { // guinchinhos e fungadas
    [0, 0.11, 0.22].forEach((d, i) => petVoz(ctx, { t0: t + d, dur: 0.07, freqs: [1500 + i * 120, 2100 + i * 150], tipo: 'sine', filtro: 1900, q: 1, vol: 0.12 }));
  } else if (tipo === 'cavalo') { // relincho
    petVoz(ctx, { t0: t, dur: 1.0, freqs: [700, 1300, 1100, 600, 420], tipo: 'sawtooth', filtro: 1400, q: 3, vol: 0.13, vib: 90, vibHz: 11 });
  } else { // "miau"
    petVoz(ctx, { t0: t, dur: 0.6, freqs: [520, 820, 700, 430], tipo: 'sawtooth', filtro: 1100, q: 5, vol: 0.16, vib: 12, vibHz: 6 });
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

// ---------- Passeio pela parte de baixo da tela ----------
// O bichinho alterna entre ficar parado (respirando) e caminhar até um ponto aleatório.
export function petPasseio(el) {
  let x = null, alvo = null, ateQuando = 0, ligado = false, ultimo = 0, raf = 0, y = 0, alvoY = 0, fase = 0;
  const voa = () => el.dataset.voa === '1';
  const reduzir = matchMedia('(prefers-reduced-motion: reduce)');
  const largura = () => el.getBoundingClientRect().width || 80;
  const limite = () => Math.max(0, window.innerWidth - largura() - 10);
  function parar(ms) { alvo = null; ateQuando = performance.now() + ms; el.classList.remove('andando'); el.classList.toggle('voando', voa() && y > 4); }
  function passo(t) {
    raf = requestAnimationFrame(passo);
    const dt = Math.min(0.1, (t - (ultimo || t)) / 1000); ultimo = t;
    if (!ligado || el.hidden || document.hidden || reduzir.matches) return;
    if (x === null) x = limite();
    if (x > limite()) x = limite();
    if (alvo === null) {
      if (t < ateQuando) return;
      const L = limite(); if (L < 60) return;
      let novo = 10 + Math.random() * (L - 10);
      if (Math.abs(novo - x) < 60) novo = x > L / 2 ? x - 120 : x + 120;
      alvo = Math.max(10, Math.min(L, novo));
      // Passarinho: voa para qualquer altura; às vezes pousa de volta no chão.
      if (voa()) alvoY = Math.random() < 0.4 ? 0 : Math.random() * Math.max(0, window.innerHeight - largura() - 140);
      el.dataset.dir = alvo < x ? 'esq' : 'dir'; el.classList.add(voa() ? 'voando' : 'andando');
    }
    const vel = voa() ? 130 : 46, d = alvo - x;
    if (voa()) {
      const dist = Math.hypot(d, alvoY - y) || 1, k = Math.min(1, (vel * dt) / dist);
      x += d * k; y += (alvoY - y) * k; fase += dt * 9;
      el.style.left = `${Math.round(x)}px`; el.style.bottom = `${Math.round(16 + y + (y > 4 ? Math.sin(fase) * 6 : 0))}px`;
      if (dist < 2) { el.style.bottom = `${Math.round(16 + y)}px`; parar(y < 4 ? 2500 + Math.random() * 5000 : 1200 + Math.random() * 2500); }
      return;
    }
    const mov = Math.sign(d) * Math.min(Math.abs(d), vel * dt);
    x += mov; el.style.left = `${Math.round(x)}px`;
    if (Math.abs(alvo - x) < 1) parar(2500 + Math.random() * 6500);
  }
  return {
    ligar(sim) {
      if (sim === ligado) return; ligado = sim;
      if (sim) { el.style.right = 'auto'; if (x === null) x = limite(); el.style.left = `${Math.round(x)}px`; parar(1500); if (!raf) raf = requestAnimationFrame(passo); }
      else { parar(0); el.style.left = ''; el.style.right = ''; el.style.bottom = ''; x = null; y = 0; alvoY = 0; }
    },
    pausar(ms = 2200) { if (ligado) parar(ms); },
    // Trocou de bicho: quem não voa volta para o chão.
    pousar() { y = 0; alvoY = 0; el.style.bottom = ''; if (ligado) parar(800); },
  };
}
