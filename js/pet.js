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
  // Contorno no tom do próprio pelo (mais leve e moderno que o traço marrom); nos bichos escuros, um brilho de borda.
  const contorno = escuro ? petMix(c, '#ffffff', 0.2) : petMix(c, '#2a1830', 0.5);
  return { c, claro, fundo, linha, olho, brilho, frajola, gatoPreto, escuro, rosa: '#f4a3b5', contorno };
}

// ---------- Acabamento moderno: volume suave (degradê), contorno no tom do pelo ----------
let PET_gid = 0;
function PET_acabamento(svg, P) {
  const id = 'pv' + (++PET_gid).toString(36);
  const grad = (n, cor, luz = 0.24, sombra = 0.14) => `<linearGradient id="${id}${n}" x1=".3" y1="0" x2=".7" y2="1"><stop offset="0" stop-color="${petMix(cor, '#ffffff', luz)}"/><stop offset=".5" stop-color="${cor}"/><stop offset="1" stop-color="${petMix(cor, '#1a1024', sombra)}"/></linearGradient>`;
  const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  let defs = grad('c', P.c, P.escuro ? 0.16 : 0.24) + grad('f', P.fundo, 0.18) + grad('k', P.claro, 0.35, 0.08);
  let s = svg
    .replace(new RegExp(`stroke="${esc(P.linha)}" stroke-width="(2|1\\.8)" stroke-linejoin="round"`, 'g'), `stroke="${P.contorno}" stroke-width="1.5" stroke-linejoin="round"`)
    .replace(new RegExp(`stroke="${esc(P.linha)}" stroke-width="(\\d+(?:\\.\\d+)?)" stroke-linecap="round"`, 'g'), (m, w) => +w >= 5 ? `stroke="${P.contorno}" stroke-width="${(+w - 1.4).toFixed(1)}" stroke-linecap="round"` : m)
    .replaceAll(`fill="${P.c}"`, `fill="url(#${id}c)"`)
    .replaceAll(`fill="${P.fundo}"`, `fill="url(#${id}f)"`)
    .replaceAll(`fill="${P.claro}"`, `fill="url(#${id}k)"`);
  // brilho suave no alto da cabeça
  return s.replace(/(<svg[^>]*>)/, `$1<defs>${defs}<radialGradient id="${id}l" cx=".35" cy=".25" r=".7"><stop offset="0" stop-color="#fff" stop-opacity="${P.escuro ? .12 : .32}"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient></defs>`)
    .replaceAll('fill="url(#LUZ)"', `fill="url(#${id}l)"`);
}

// Olhos grandes e brilhantes, com pálpebra (sono/tédio), sobrancelhas (emoção), bochechas e olhos "felizes"/"fechados".
// pele = cor da pálpebra (aspas simples para não virar degradê).
function PET_olhosFrente({ y, dx, rx = 5.6, ry = 6.6, P, iris = '', fenda = false, cx = 60, bochecha = 9, bochechaY = 9 }) {
  const { olho, linha, rosa, c } = P;
  const escuroOlho = petLum(olho) < 0.4;
  const um = (x) => {
    let o = `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${olho}"/>`;
    if (iris) o += `<ellipse cx="${x}" cy="${y + 0.4}" rx="${rx * 0.78}" ry="${ry * 0.8}" fill="${iris}"/><circle cx="${x}" cy="${y + 0.6}" r="${rx * 0.42}" fill="#16120f"/>`;
    else if (escuroOlho) o += `<ellipse cx="${x}" cy="${y + ry * 0.42}" rx="${rx * 0.66}" ry="${ry * 0.38}" fill="${petMix(olho, '#9b8cc9', 0.45)}" opacity=".55"/>`;
    if (fenda) o += `<ellipse cx="${x}" cy="${y}" rx="1.3" ry="${ry * 0.78}" fill="#120f0e"/>`;
    o += `<circle cx="${(x + rx * 0.3).toFixed(1)}" cy="${(y - ry * 0.34).toFixed(1)}" r="${(rx * 0.4).toFixed(1)}" fill="#fff"/><circle cx="${(x - rx * 0.36).toFixed(1)}" cy="${(y + ry * 0.38).toFixed(1)}" r="${(rx * 0.17).toFixed(1)}" fill="#fff" opacity=".85"/>`;
    o += `<ellipse class="pet-palpebra" cx="${x}" cy="${y}" rx="${rx + 0.9}" ry="${ry + 0.9}" fill='${c}' stroke="${linha}" stroke-width="1.5" pathLength="100" stroke-dasharray="50 50"/>`;
    return o;
  };
  const xe = cx - dx, xd = cx + dx, sy = y - ry - 3.6;
  return `<g class="pet-olhos">${um(xe)}${um(xd)}</g>` +
    `<g class="pet-olhos-feliz" fill="none" stroke="${linha}" stroke-width="2.2" stroke-linecap="round"><path d="M${xe - rx} ${y + 1.5} q${rx} -${ry * 1.2} ${rx * 2} 0"/><path d="M${xd - rx} ${y + 1.5} q${rx} -${ry * 1.2} ${rx * 2} 0"/></g>` +
    `<g class="pet-olhos-fechados" fill="none" stroke="${linha}" stroke-width="2" stroke-linecap="round"><path d="M${xe - rx} ${y} q${rx} ${ry * 0.8} ${rx * 2} 0"/><path d="M${xd - rx} ${y} q${rx} ${ry * 0.8} ${rx * 2} 0"/></g>` +
    `<g class="pet-sobr" fill="none" stroke="${linha}" stroke-width="2" stroke-linecap="round"><path class="s-e" d="M${xe - 3.5} ${sy} h7"/><path class="s-d" d="M${xd - 3.5} ${sy} h7"/></g>` +
    `<g class="pet-bochechas"><ellipse cx="${xe - bochecha + 2}" cy="${y + bochechaY}" rx="5" ry="3" fill="${rosa}"/><ellipse cx="${xd + bochecha - 2}" cy="${y + bochechaY}" rx="5" ry="3" fill="${rosa}"/></g>`;
}
// Bocas extras que aparecem conforme o humor (a boca de sempre some quando uma delas aparece).
function PET_bocas(x, y, P) {
  const { linha, rosa } = P;
  return `<g class="pet-bocas"><path class="bx-sorriso" d="M${x - 5} ${y} q5 7 10 0z" fill="${petMix(linha, '#5a1f33', 0.4)}" stroke="${linha}" stroke-width="1.4" stroke-linejoin="round"/><path class="bx-sorriso" d="M${x - 2.6} ${y + 3.4} q2.6 -2.4 5.2 0 q-2.6 2.4 -5.2 0z" fill="${rosa}"/>` +
    `<ellipse class="bx-o" cx="${x}" cy="${y + 2}" rx="2.6" ry="3.2" fill="${petMix(linha, '#5a1f33', 0.4)}" stroke="${linha}" stroke-width="1.2"/>` +
    `<path class="bx-triste" d="M${x - 4} ${y + 3} q4 -3.4 8 0" fill="none" stroke="${linha}" stroke-width="1.8" stroke-linecap="round"/></g>`;
}
// Olho de perfil moderno (com pálpebra).
function PET_olhoLado(x, y, r, P, iris = '') {
  const { olho } = P;
  let o = `<g class="pet-olhos"><ellipse cx="${x}" cy="${y}" rx="${r * 0.86}" ry="${r}" fill="${olho}"/>`;
  if (iris) o += `<ellipse cx="${x + 0.4}" cy="${y + 0.3}" rx="${r * 0.62}" ry="${r * 0.74}" fill="${iris}"/><circle cx="${x + 0.6}" cy="${y + 0.4}" r="${r * 0.36}" fill="#16120f"/>`;
  if (P.gatoPreto) o += `<ellipse cx="${x}" cy="${y}" rx="1.1" ry="${r * 0.78}" fill="#120f0e"/>`;
  o += `<circle cx="${(x + r * 0.32).toFixed(1)}" cy="${(y - r * 0.36).toFixed(1)}" r="${(r * 0.36).toFixed(1)}" fill="#fff"/><circle cx="${(x - r * 0.3).toFixed(1)}" cy="${(y + r * 0.4).toFixed(1)}" r="${(r * 0.15).toFixed(1)}" fill="#fff" opacity=".8"/>`;
  o += `<ellipse class="pet-palpebra" cx="${x}" cy="${y}" rx="${r * 0.86 + 0.8}" ry="${r + 0.8}" fill='${P.c}'/></g>`;
  return o;
}

// Ícone do estado (aparece de vez em quando sobre a cabeça): fome, sono, tédio, carência etc.
export function petEstadoIcone(h) {
  const sv = (b) => `<svg viewBox="0 0 24 24" aria-hidden="true">${b}</svg>`;
  return ({
    faminto: sv('<path d="M4 12h16a8 8 0 0 1-16 0z" fill="#f2a65a"/><path d="M4 12h16" stroke="#b5652a" stroke-width="1.6" stroke-linecap="round"/><circle cx="9" cy="10" r="1.6" fill="#8a4b25"/><circle cx="13" cy="9.4" r="1.6" fill="#8a4b25"/><circle cx="15.6" cy="10.6" r="1.4" fill="#8a4b25"/><path d="M9 6c0-1.5 1.2-1.5 1.2-3M13 6c0-1.5 1.2-1.5 1.2-3" fill="none" stroke="#a99bc4" stroke-width="1.3" stroke-linecap="round"/>'),
    sonolento: sv('<text x="5" y="19" font-size="13" font-weight="800" fill="#7c6bd6" font-family="system-ui,sans-serif">z</text><text x="12" y="12" font-size="9" font-weight="800" fill="#a99be6" font-family="system-ui,sans-serif">z</text>'),
    entediado: sv('<circle cx="6" cy="12" r="1.9" fill="#8c84a0"/><circle cx="12" cy="12" r="1.9" fill="#8c84a0"/><circle cx="18" cy="12" r="1.9" fill="#8c84a0"/>'),
    carente: sv('<path d="M12 20s-7-4.4-7-9.4A3.9 3.9 0 0 1 12 8.4a3.9 3.9 0 0 1 7 2.2c0 5-7 9.4-7 9.4z" fill="none" stroke="#e0567a" stroke-width="2" stroke-linejoin="round"/>'),
    animado: sv('<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z" fill="#f2b33d"/><circle cx="19" cy="18" r="1.6" fill="#f2b33d"/>'),
    feliz: sv('<path d="M9 17.5V6.5l8-2v10" fill="none" stroke="#7c6bd6" stroke-width="1.8" stroke-linejoin="round"/><ellipse cx="7.4" cy="17.6" rx="2.4" ry="1.9" fill="#7c6bd6"/><ellipse cx="15.4" cy="14.6" rx="2.4" ry="1.9" fill="#7c6bd6"/>'),
    curioso: sv('<path d="M9 9a3 3 0 1 1 4.4 2.6c-.9.5-1.4 1.1-1.4 2.2v.6" fill="none" stroke="#5b3db0" stroke-width="2.2" stroke-linecap="round"/><circle cx="12" cy="18.4" r="1.4" fill="#5b3db0"/>'),
    assustado: sv('<path d="M12 4v10" stroke="#e0567a" stroke-width="2.6" stroke-linecap="round"/><circle cx="12" cy="19" r="1.6" fill="#e0567a"/><path d="M19 7c1.4 2 1.4 3.2 0 3.6c-1.4-.4-1.4-1.6 0-3.6z" fill="#7cc0ee"/>'),
    gordinho: sv('<path d="M7 15c-2-2-1-6 2-6.5C10 6 14 6 15 8.5c3 .5 4 4.5 2 6.5z" fill="#f6c58a"/><path d="M7 15h10" stroke="#c98a4a" stroke-width="1.6" stroke-linecap="round"/><path d="M10 11.5h.01M13 10.5h.01" stroke="#c98a4a" stroke-width="2" stroke-linecap="round"/>'),
  })[h] || '';
}
export function petSVG(tipo, cor, raca) {
  if (tipo === 'cachorro' && raca && raca !== 'classico') return petCaoFrente(cor, raca);
  const P = petPaleta(tipo, cor), { c, claro, fundo, linha, rosa, frajola, gatoPreto, escuro } = P;
  const olhos = (y = 60, dx = 13, o = {}) => PET_olhosFrente({ y, dx, P, fenda: gatoPreto, ...o });
  const corpo = `<g class="pet-barriga"><ellipse class="pet-corpo" cx="60" cy="96" rx="27" ry="19" fill="${c}" stroke="${linha}" stroke-width="2"/>
    <ellipse cx="60" cy="100" rx="15" ry="11" fill="${claro}"/>
    <ellipse class="pet-pe pe-e" cx="47" cy="112" rx="7" ry="4.5" fill="${frajola ? claro : c}" stroke="${linha}" stroke-width="2"/><ellipse class="pet-pe pe-d" cx="73" cy="112" rx="7" ry="4.5" fill="${frajola ? claro : c}" stroke="${linha}" stroke-width="2"/></g>`;
  let atras = '', orelhas = '', cabeca = '', rosto = '';
  const st = `stroke="${linha}" stroke-width="2" stroke-linejoin="round"`;
  if (tipo === 'cachorro') {
    atras = `<path class="pet-rabo" d="M84 96 q16 -6 14 -22" fill="none" stroke="${linha}" stroke-width="9" stroke-linecap="round"/><path class="pet-rabo" d="M84 96 q16 -6 14 -22" fill="none" stroke="${c}" stroke-width="5" stroke-linecap="round"/>`;
    cabeca = `<ellipse cx="60" cy="58" rx="31" ry="28" fill="${c}" ${st}/>`;
    orelhas = `<g class="pet-orelhas"><path d="M33 42 q-14 4 -10 28 q2 8 10 4 q4 -14 6 -26z" fill="${fundo}" ${st}/><path d="M87 42 q14 4 10 28 q-2 8 -10 4 q-4 -14 -6 -26z" fill="${fundo}" ${st}/></g>`;
    rosto = `${olhos(55)}<ellipse cx="60" cy="72" rx="13" ry="10" fill="${claro}"/><ellipse cx="60" cy="67" rx="5" ry="3.6" fill="${linha}"/>
      <g class="pet-boca"><path d="M60 70 v4 M54 76 q6 4 12 0" fill="none" stroke="${linha}" stroke-width="2" stroke-linecap="round"/>
      <path class="pet-lingua" d="M57 77 q3 7 6 0" fill="${rosa}" stroke="${linha}" stroke-width="1.5"/></g>${PET_bocas(60, 74, P)}`;
  } else if (tipo === 'coelho') {
    atras = `<circle class="pet-rabo" cx="86" cy="104" r="7" fill="${claro}" ${st}/>`;
    orelhas = `<g class="pet-orelhas"><ellipse cx="46" cy="20" rx="8" ry="22" fill="${c}" ${st} transform="rotate(-10 46 40)"/><ellipse cx="46" cy="22" rx="3.5" ry="15" fill="${rosa}" transform="rotate(-10 46 40)"/>
      <ellipse cx="74" cy="20" rx="8" ry="22" fill="${c}" ${st} transform="rotate(10 74 40)"/><ellipse cx="74" cy="22" rx="3.5" ry="15" fill="${rosa}" transform="rotate(10 74 40)"/></g>`;
    cabeca = `<ellipse cx="60" cy="62" rx="28" ry="25" fill="${c}" ${st}/>`;
    rosto = `${olhos(60, 12)}<path d="M57 69 l3 3 l3 -3z" fill="${rosa}" stroke="${linha}" stroke-width="1.2" stroke-linejoin="round"/>
      <g class="pet-boca"><path d="M60 72 v3 M60 75 q-4 3 -7 0 M60 75 q4 3 7 0" fill="none" stroke="${linha}" stroke-width="1.8" stroke-linecap="round"/>
      <rect x="57.5" y="76" width="5" height="4" rx="1" fill="#fff" stroke="${linha}" stroke-width="1"/></g>${PET_bocas(60, 74, P)}`;
  } else if (tipo === 'passaro') {
    const bico = '#f3a23a';
    return PET_acabamento(`<svg class="pet-svg" viewBox="0 0 120 124" aria-hidden="true" data-tipo="passaro">
    <g class="pet-tudo">
      <path class="pet-rabo" d="M60 96 l-12 22 l12 -6 l12 6z" fill="${fundo}" ${st}/>
      <g class="pet-asa pet-asa-e"><path d="M34 66 q-26 4 -24 26 q14 0 26 -12z" fill="${fundo}" ${st}/></g>
      <g class="pet-asa pet-asa-d"><path d="M86 66 q26 4 24 26 q-14 0 -26 -12z" fill="${fundo}" ${st}/></g>
      <g class="pet-barriga"><ellipse class="pet-corpo" cx="60" cy="70" rx="30" ry="32" fill="${c}" ${st}/>
      <ellipse cx="60" cy="82" rx="18" ry="17" fill="${claro}"/></g>
      <path d="M52 40 q2 -14 8 -10 q4 -10 8 2" fill="none" stroke="${linha}" stroke-width="2" stroke-linecap="round"/>
      <path d="M53 40 q2 -10 7 -7 q4 -7 7 2z" fill="${c}"/>
      <g class="pet-cabeca">${olhos(58, 12, { bochechaY: 10 })}
        <path d="M54 67 l6 9 l6 -9z" fill="${bico}" stroke="${linha}" stroke-width="1.6" stroke-linejoin="round"/></g>
      <path class="pet-pe" d="M52 101 v8 m-4 0 h8 M68 101 v8 m-4 0 h8" stroke="${bico}" stroke-width="2.4" stroke-linecap="round"/>
    </g></svg>`, P);
  } else if (tipo === 'cavalo') {
    atras = `<path class="pet-rabo" d="M84 92 q18 2 12 26 q-8 -6 -14 -16z" fill="${fundo}" ${st}/>`;
    orelhas = `<g class="pet-orelhas"><path d="M40 30 l2 -18 l12 14z" fill="${c}" ${st}/><path d="M80 30 l-2 -18 l-12 14z" fill="${c}" ${st}/>
      <path d="M43 26 l1 -8 l5 6z" fill="${rosa}"/><path d="M77 26 l-1 -8 l-5 6z" fill="${rosa}"/></g>`;
    cabeca = `<ellipse cx="60" cy="50" rx="25" ry="24" fill="${c}" ${st}/><ellipse cx="60" cy="74" rx="19" ry="15" fill="${claro}" ${st}/>
      <path d="M48 28 q6 -12 12 -4 q6 -10 12 4 q-6 4 -12 2 q-6 2 -12 -2z" fill="${fundo}" ${st}/>`;
    rosto = `${olhos(49, 12)}<ellipse cx="53" cy="75" rx="2.6" ry="3.2" fill="${linha}"/><ellipse cx="67" cy="75" rx="2.6" ry="3.2" fill="${linha}"/>
      <path class="pet-boca" d="M53 83 q7 4 14 0" fill="none" stroke="${linha}" stroke-width="2" stroke-linecap="round"/>${PET_bocas(60, 81, P)}`;
  } else { // gato
    atras = `<path class="pet-rabo" d="M84 100 q20 -2 16 -24 q-2 -8 -8 -6" fill="none" stroke="${linha}" stroke-width="9" stroke-linecap="round"/><path class="pet-rabo" d="M84 100 q20 -2 16 -24 q-2 -8 -8 -6" fill="none" stroke="${c}" stroke-width="5" stroke-linecap="round"/>`;
    orelhas = `<g class="pet-orelhas"><path d="M33 46 l3 -30 l22 16z" fill="${c}" ${st}/><path d="M87 46 l-3 -30 l-22 16z" fill="${c}" ${st}/>
      <path d="M38 38 l2 -14 l10 8z" fill="${rosa}"/><path d="M82 38 l-2 -14 l-10 8z" fill="${rosa}"/></g>`;
    cabeca = `<ellipse cx="60" cy="58" rx="31" ry="27" fill="${c}" ${st}/>`;
    rosto = `${frajola ? `<path d="M60 58 q-5 4 -7 9 q-12 1 -14 9 q8 8 21 8 q13 0 21 -8 q-2 -8 -14 -9 q-2 -5 -7 -9z" fill="${claro}"/>` : ''}${olhos(57)}<path d="M57 66 l3 3 l3 -3z" fill="${rosa}" stroke="${linha}" stroke-width="1.2" stroke-linejoin="round"/>
      <path class="pet-boca" d="M60 69 v2 M60 71 q-4 4 -7 0 M60 71 q4 4 7 0" fill="none" stroke="${linha}" stroke-width="1.8" stroke-linecap="round"/>${PET_bocas(60, 70, P)}
      <path d="M34 64 l-12 -2 M34 69 l-12 2 M86 64 l12 -2 M86 69 l12 2" stroke="${escuro ? '#d9d2c8' : linha}" stroke-width="1.4" stroke-linecap="round" opacity=".7"/>`;
  }
  const luz = `<ellipse cx="50" cy="${tipo === 'cavalo' ? 40 : 46}" rx="15" ry="9" fill="url(#LUZ)"/>`;
  return PET_acabamento(`<svg class="pet-svg" viewBox="0 0 120 124" aria-hidden="true" data-tipo="${tipo}">
    <g class="pet-tudo">${atras}${corpo}<g class="pet-cabeca">${orelhas}${cabeca}${luz}${rosto}</g></g></svg>`, P);
}

// ---------- Sons (sintetizados) ----------
let PET_ctx = null;
export function petAudio() {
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
function petFormante(ctx, { t0, dur, pitch, forms, vol = 0.14, vib = 0, vibHz = 6, tipo = 'sawtooth', am = 0, amHz = 24, ataque = 0.03, dest = null }) {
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
  g.connect(dest || ctx.destination); o.start(t0); o.stop(t0 + dur + 0.05);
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

// Uma nota cantada na voz do bicho (usada na música de Natal). freq em Hz; dest = ganho geral da música.
export function petCantar(tipo, { t0, freq, dur, vol = 0.1, dest = null }) {
  const ctx = petAudio(); if (!ctx) return;
  const d = Math.max(0.08, dur), f = freq;
  if (tipo === 'cachorro') // "au-u" uma oitava abaixo
    petFormante(ctx, { t0, dur: d, pitch: [f * 0.47, f * 0.5, f * 0.5], forms: [[[480, 820, 620], 3, 1], [[1150, 1450, 1050], 5, 0.55]], vol: vol * 1.15, ataque: 0.012, vib: 4, vibHz: 6, dest });
  else if (tipo === 'passaro') // assobio uma oitava acima
    petFormante(ctx, { t0, dur: d, pitch: [f * 1.9, f * 2, f * 2], forms: [[[f * 2.3, f * 2.4], 1.2, 1]], tipo: 'sine', vol: vol * 0.9, ataque: 0.01, vib: 18, vibHz: 9, dest });
  else if (tipo === 'coelho') // guinchinho
    petFormante(ctx, { t0, dur: d * 0.8, pitch: [f * 1.98, f * 2, f * 1.96], forms: [[[1900, 2300], 2, 1]], tipo: 'triangle', vol: vol * 0.85, ataque: 0.01, dest });
  else if (tipo === 'cavalo') // relinchinho afinado
    petFormante(ctx, { t0, dur: d, pitch: [f * 0.5, f, f * 0.98], forms: [[[700, 1150, 950], 4, 1], [[1700, 2300, 1900], 6, 0.45]], vol: vol * 0.9, vib: 26, vibHz: 12, ataque: 0.03, dest });
  else // gato: "mi-a-u" afinado
    petFormante(ctx, { t0, dur: d, pitch: [f * 0.94, f, f * 0.99], forms: [[[380, 850, 600], 5, 1], [[2200, 1450, 950], 7, 0.5]], vol, vib: 7, vibHz: 5.5, ataque: 0.02, dest });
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
  corpo += `<ellipse class="pet-pe pe-e" cx="47" cy="112" rx="7" ry="4.5" fill="${pata}" ${st}/><ellipse class="pet-pe pe-d" cx="73" cy="112" rx="7" ry="4.5" fill="${pata}" ${st}/></g>`;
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
  const olhos = PET_olhosFrente({ y: oy, dx: odx, rx: 5.6 * og, ry: 6.6 * og, P: { ...P, olho: R.olho ? '#2a2230' : K.olho }, iris: R.olho || '' });
  // focinho
  const f = { medio: [72, 13, 10, 67, 5], longo: [74, 12, 12, 68, 5], curto: [70, 10, 7, 66, 4.2], chato: [68, 15, 9, 64, 5.6], largo: [72, 17, 11, 67, 5.6] }[R.focinho || 'medio'];
  const corFoc = M.includes('mascara') || M.includes('focinhoEscuro') ? K.escuro : M.includes('husky') || M.includes('listraBranca') ? K.branco : claro;
  let foc = `<ellipse cx="60" cy="${f[0]}" rx="${f[1]}" ry="${f[2]}" fill="${corFoc}"/>`;
  if (M.includes('mascara')) foc += `<ellipse cx="47" cy="${oy}" rx="8" ry="8" fill="${K.escuro}" opacity=".55"/><ellipse cx="73" cy="${oy}" rx="8" ry="8" fill="${K.escuro}" opacity=".55"/>`;
  foc += `<ellipse cx="60" cy="${f[3]}" rx="${f[4]}" ry="${f[4] * 0.72}" fill="${linha === '#0d0b0a' ? '#000' : linha}"/>`;
  const by = f[3] + 3;
  foc += `<g class="pet-boca"><path d="M60 ${by} v4 M54 ${by + 6} q6 4 12 0" fill="none" stroke="${M.includes('mascara') ? '#f3e8da' : linha}" stroke-width="2" stroke-linecap="round"/>`;
  foc += `<path class="pet-lingua" d="M57 ${by + 7} q3 7 6 0" fill="${rosa}" stroke="${linha}" stroke-width="1.5"/></g>${PET_bocas(60, by + 4, P)}`;
  if (R.focinho === 'chato') foc += `<path d="M44 62 q-3 4 0 8 M76 62 q3 4 0 8" fill="none" stroke="${linha}" stroke-width="1.3" opacity=".55"/>`;
  if (M.includes('laco')) foc += `<path d="M60 30 l-9 -6 v12z M60 30 l9 -6 v12z" fill="#f28aa0" stroke="${linha}" stroke-width="1.5" stroke-linejoin="round"/><circle cx="60" cy="30" r="2.6" fill="#e85d75" stroke="${linha}" stroke-width="1.2"/>`;
  const tam = R.tam || 1, tf = tam !== 1 ? ` style="transform-box:view-box;transform-origin:0 0" transform="translate(60 118) scale(${tam}) translate(-60 -118)"` : '';
  return PET_acabamento(`<svg class="pet-svg" viewBox="0 0 120 124" aria-hidden="true" data-tipo="cachorro" data-raca="${raca}">
    <g class="pet-tudo"><g${tf}>${atras}${corpo}<g class="pet-cabeca">${R.orelha === 'longa' || R.orelha === 'caida' || R.orelha === 'pompom' ? '' : orelhas}${cab}${R.orelha === 'longa' || R.orelha === 'caida' || R.orelha === 'pompom' ? orelhas : ''}<ellipse cx="50" cy="44" rx="14" ry="8" fill="url(#LUZ)"/>${olhos}${foc}</g></g></g></svg>`, P);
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
  cab += PET_olhoLado(6, -4, 4.8 * og, { ...P, olho: R.olho ? '#2a2230' : K.olho }, R.olho || '') + `<ellipse cx="6" cy="7" rx="4.5" ry="2.6" fill="${rosa}" opacity=".55"/>`;
  if (M.includes('laco')) cab += `<path d="M-2 -18 l-7 -5 v10z M-2 -18 l7 -5 v10z" fill="#f28aa0" stroke="${linha}" stroke-width="1.3"/>`;
  s += `<g class="pl-cabeca"><g style="transform-box:view-box;transform-origin:0 0" transform="translate(${hx.toFixed(1)} ${hy.toFixed(1)})">${R.orelha === 'longa' || R.orelha === 'caida' || R.orelha === 'pompom' || R.orelha === 'botao' || R.orelha === 'rosa' ? cab + ore : ore + cab}</g></g>`;
  const tam = R.tam || 1, tf = tam !== 1 ? ` style="transform-box:view-box;transform-origin:0 0" transform="translate(70 100) scale(${tam}) translate(-70 -100)"` : '';
  return PET_acabamento(`<svg class="pet-svg pl" viewBox="0 0 140 110" aria-hidden="true" data-tipo="cachorro" data-raca="${raca}"><g class="pl-tudo"><g${tf}>${s}</g></g></svg>`, P);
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
  const olhoLado = (x, y, r = 4.6) => PET_olhoLado(x, y, r * 1.08, P);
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
  return PET_acabamento(`<svg class="pet-svg pl" viewBox="0 0 140 110" aria-hidden="true" data-tipo="${tipo}"><g class="pl-tudo">${s}</g></svg>`, P);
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

// ---------- Efeitos engraçados por situação (sintetizados na hora, cada vez um pouco diferente) ----------
// Camada: [tipo, início s, duração s, freq inicial, freq final, volume, extra]
// tipos: s seno, t triângulo, q quadrada, w serra, n ruído passa-faixa, h ruído agudo, l ruído grave, k batida (seno que despenca)
// extra: { v: vibrato Hz-profundidade, vf: vibrato velocidade, q: filtro, f: filtro da onda, cur: 'lin' para rampa linear }
const PET_C = (tp, t, d, f0, f1, vol, x) => [tp, t, d, f0, f1 ?? f0, vol ?? 0.1, x || {}];
const PET_seq = (n, passo, fn) => Array.from({ length: n }, (_, i) => fn(i, i * passo)).flat();
export const PET_SONS = {
  // pegar no colo
  uepa: [PET_C('t', 0, 0.16, 420, 900, 0.12), PET_C('s', 0.12, 0.12, 900, 1300, 0.08)],
  opa: [PET_C('s', 0, 0.08, 600, 600, 0.12), PET_C('s', 0.09, 0.12, 800, 820, 0.12)],
  ploc: [PET_C('s', 0, 0.05, 1200, 350, 0.18), PET_C('n', 0, 0.03, 2500, 2500, 0.05, { q: 2 })],
  surpreso: [PET_C('t', 0, 0.22, 500, 1100, 0.1, { v: 30, vf: 9 })],
  apito: [PET_C('q', 0, 0.09, 1500, 1800, 0.05, { f: 2000 }), PET_C('q', 0.1, 0.09, 1400, 1100, 0.05, { f: 2000 })],
  vuup: [PET_C('s', 0, 0.18, 200, 700, 0.14), PET_C('h', 0, 0.15, 3000, 6000, 0.03)],
  hup: [PET_C('w', 0, 0.09, 220, 330, 0.07, { f: 800 }), PET_C('n', 0, 0.06, 900, 900, 0.04, { q: 1 })],
  pluc: [PET_C('s', 0, 0.04, 300, 900, 0.16), PET_C('s', 0.04, 0.05, 900, 500, 0.08)],
  // sendo arrastado rápido
  vush: [PET_C('n', 0, 0.28, 500, 2200, 0.07, { q: 1.6 })],
  vushAgudo: [PET_C('n', 0, 0.22, 1600, 5000, 0.05, { q: 2 })],
  uiii: [PET_C('t', 0, 0.5, 900, 1300, 0.08, { v: 120, vf: 11 })],
  ventania: [PET_C('l', 0, 0.45, 300, 900, 0.08, { q: 1 }), PET_C('n', 0.05, 0.35, 1200, 600, 0.04, { q: 3 })],
  zum: [PET_C('w', 0, 0.3, 120, 260, 0.05, { f: 600 })],
  swish2: [PET_C('n', 0, 0.12, 800, 3000, 0.06, { q: 2 }), PET_C('n', 0.14, 0.12, 900, 3500, 0.06, { q: 2 })],
  apitoMole: [PET_C('s', 0, 0.45, 700, 1100, 0.08, { v: 60, vf: 6, cur: 'lin' })],
  fiu: [PET_C('s', 0, 0.2, 1800, 2600, 0.06), PET_C('s', 0.2, 0.15, 2600, 1900, 0.05)],
  // soltar / arremessar
  iupii: [PET_C('t', 0, 0.18, 600, 1200, 0.1), PET_C('t', 0.2, 0.35, 1000, 1600, 0.09, { v: 40, vf: 8 })],
  uiiii: [PET_C('s', 0, 0.7, 900, 2000, 0.08, { v: 50, vf: 7, cur: 'lin' })],
  zip: [PET_C('q', 0, 0.12, 300, 2400, 0.04, { f: 3000 })],
  estilingue: [PET_C('t', 0, 0.3, 90, 60, 0.18, { v: 25, vf: 30 }), PET_C('n', 0, 0.12, 1200, 4000, 0.05, { q: 1 })],
  catapulta: [PET_C('k', 0, 0.12, 160, 50, 0.25), PET_C('n', 0.05, 0.3, 600, 3000, 0.05, { q: 1.5 })],
  vrum: [PET_C('w', 0, 0.4, 80, 220, 0.06, { f: 500, v: 15, vf: 25 })],
  // caindo
  apitoCai: [PET_C('s', 0, 0.9, 2200, 500, 0.07, { cur: 'lin' })],
  aaaa: [PET_C('w', 0, 0.8, 520, 300, 0.06, { f: 900, q: 3, v: 18, vf: 6 })],
  bomba: [PET_C('s', 0, 1.1, 1800, 700, 0.06, { v: 8, vf: 5 })],
  despenca: [PET_C('t', 0, 0.7, 1000, 200, 0.08, { v: 70, vf: 9 })],
  fiuuu: [PET_C('s', 0, 0.6, 1500, 900, 0.07, { cur: 'lin' }), PET_C('h', 0, 0.6, 4000, 2000, 0.02)],
  escadinha: PET_seq(6, 0.07, (i, t) => [PET_C('t', t, 0.07, 1400 - i * 160, 1400 - i * 160, 0.07)]),
  teremim: [PET_C('s', 0, 0.9, 1200, 400, 0.07, { v: 90, vf: 7, cur: 'lin' })],
  uou: [PET_C('w', 0, 0.25, 300, 420, 0.06, { f: 700, q: 3 }), PET_C('w', 0.25, 0.4, 420, 250, 0.06, { f: 500, q: 3 })],
  // pouso macio
  plof: [PET_C('l', 0, 0.12, 400, 150, 0.16, { q: 0.8 }), PET_C('k', 0, 0.08, 120, 60, 0.12)],
  puf: [PET_C('n', 0, 0.14, 900, 300, 0.08, { q: 0.7 })],
  tum: [PET_C('k', 0, 0.14, 140, 55, 0.3)],
  squish: [PET_C('n', 0, 0.16, 1500, 500, 0.06, { q: 4 }), PET_C('s', 0, 0.1, 300, 180, 0.06)],
  taptap: [PET_C('k', 0, 0.05, 400, 200, 0.12), PET_C('k', 0.08, 0.05, 380, 180, 0.1)],
  almofada: [PET_C('l', 0, 0.22, 300, 120, 0.14, { q: 0.6 })],
  // pouso forte
  bonk: [PET_C('s', 0, 0.18, 700, 520, 0.18), PET_C('t', 0, 0.12, 1400, 1100, 0.06), PET_C('k', 0, 0.08, 200, 80, 0.2)],
  boingPesado: [PET_C('s', 0, 0.6, 90, 260, 0.2, { v: 40, vf: 14 })],
  crash: [PET_C('h', 0, 0.5, 5000, 3000, 0.08), PET_C('k', 0, 0.12, 150, 50, 0.25)],
  toim: [PET_C('t', 0, 0.45, 300, 300, 0.12, { v: 30, vf: 22 })],
  madeira: [PET_C('s', 0, 0.06, 900, 860, 0.2), PET_C('s', 0.07, 0.06, 700, 680, 0.16)],
  tambor: [PET_C('k', 0, 0.2, 180, 60, 0.3), PET_C('n', 0, 0.08, 1800, 1200, 0.06, { q: 1 })],
  doinnng: [PET_C('t', 0, 0.9, 180, 180, 0.12, { v: 50, vf: 16 }), PET_C('s', 0, 0.9, 360, 360, 0.04, { v: 30, vf: 16 })],
  catabum: [PET_C('k', 0, 0.25, 120, 40, 0.3), PET_C('l', 0.02, 0.4, 600, 200, 0.12, { q: 0.7 })],
  // tontura (estrelinhas)
  passarinhos: PET_seq(5, 0.13, (i, t) => [PET_C('s', t, 0.08, 2600 + (i % 2) * 500, 3200 + (i % 2) * 400, 0.05)]),
  brilhinho: PET_seq(4, 0.09, (i, t) => [PET_C('s', t, 0.25, 1800 + i * 450, 1800 + i * 450, 0.05)]),
  tonto: [PET_C('t', 0, 0.9, 500, 500, 0.07, { v: 90, vf: 4 })],
  dingding: [PET_C('s', 0, 0.4, 2100, 2100, 0.06), PET_C('s', 0.18, 0.4, 2500, 2500, 0.06)],
  // passos e corrida
  patinhas: PET_seq(4, 0.08, (i, t) => [PET_C('k', t, 0.03, 900 + (i % 2) * 120, 500, 0.05)]),
  casco: PET_seq(2, 0.16, (i, t) => [PET_C('s', t, 0.05, 700 - i * 60, 640 - i * 60, 0.12), PET_C('n', t, 0.03, 2200, 2200, 0.03, { q: 3 })]),
  tump: [PET_C('k', 0, 0.09, 160, 70, 0.18)],
  saltita: PET_seq(3, 0.1, (i, t) => [PET_C('s', t, 0.05, 1200 + i * 200, 1800 + i * 200, 0.05)]),
  galope: PET_seq(3, 0.09, (i, t) => [PET_C('k', t, 0.05, 260, 120, 0.12)]),
  correria: PET_seq(8, 0.045, (i, t) => [PET_C('k', t, 0.025, 1100 + (i % 3) * 140, 600, 0.04)]),
  nhoom: [PET_C('w', 0, 0.35, 140, 380, 0.06, { f: 900, q: 2 })],
  fium: [PET_C('n', 0, 0.3, 700, 2600, 0.06, { q: 3 }), PET_C('s', 0, 0.2, 500, 1200, 0.05)],
  largada: [PET_C('q', 0, 0.1, 880, 880, 0.04, { f: 1500 }), PET_C('q', 0.18, 0.22, 1320, 1320, 0.05, { f: 2200 })],
  // pulos
  boinguinho: [PET_C('s', 0, 0.3, 180, 520, 0.12, { v: 25, vf: 16 })],
  mola: [PET_C('t', 0, 0.35, 220, 700, 0.1, { v: 60, vf: 20 })],
  vuip: [PET_C('s', 0, 0.12, 500, 1500, 0.1)],
  trampolim: [PET_C('t', 0, 0.4, 110, 330, 0.14, { v: 35, vf: 24 }), PET_C('k', 0, 0.06, 150, 70, 0.12)],
  hop: [PET_C('s', 0, 0.06, 700, 1100, 0.1), PET_C('s', 0.06, 0.06, 1100, 900, 0.06)],
  // carinho e abraço
  brilho: PET_seq(5, 0.06, (i, t) => [PET_C('s', t, 0.3, 1500 * Math.pow(1.19, i), 1500 * Math.pow(1.19, i), 0.04)]),
  aww: [PET_C('w', 0, 0.7, 330, 280, 0.05, { f: 900, q: 4, v: 8, vf: 5 }), PET_C('w', 0, 0.7, 415, 350, 0.04, { f: 1100, q: 4, v: 8, vf: 5 })],
  sininhoDoce: [PET_C('s', 0, 0.5, 1760, 1760, 0.05), PET_C('s', 0.12, 0.5, 2217, 2217, 0.04)],
  trilo: PET_seq(6, 0.05, (i, t) => [PET_C('s', t, 0.05, i % 2 ? 1300 : 1100, i % 2 ? 1300 : 1100, 0.05)]),
  coracao: [PET_C('s', 0, 0.06, 600, 1200, 0.1), PET_C('s', 0.1, 0.25, 900, 1350, 0.07)],
  acorde: [PET_C('t', 0, 0.8, 523, 523, 0.05), PET_C('t', 0.04, 0.8, 659, 659, 0.04), PET_C('t', 0.08, 0.8, 784, 784, 0.04)],
  apertinho: [PET_C('q', 0, 0.18, 900, 1300, 0.04, { f: 1600, q: 4 }), PET_C('q', 0.2, 0.14, 1300, 900, 0.03, { f: 1600, q: 4 })],
  // puxou o rabo
  iiih: [PET_C('w', 0, 0.35, 1100, 1500, 0.05, { f: 1800, q: 5, v: 40, vf: 12 })],
  guincho: [PET_C('q', 0, 0.12, 1800, 2400, 0.04, { f: 2600, q: 3 })],
  buzina: [PET_C('w', 0, 0.25, 260, 250, 0.07, { f: 700, q: 2 }), PET_C('w', 0, 0.25, 330, 320, 0.05, { f: 900, q: 2 })],
  // comida
  croc: PET_seq(3, 0.12, (i, t) => [PET_C('n', t, 0.06, 2200 + i * 300, 1500, 0.12, { q: 1.4 })]),
  glup: [PET_C('s', 0, 0.12, 300, 120, 0.16), PET_C('s', 0.14, 0.1, 260, 100, 0.12)],
  slurp: [PET_C('n', 0, 0.35, 600, 2400, 0.06, { q: 5 })],
  hic: [PET_C('s', 0, 0.07, 500, 1100, 0.12)],
  nham: [PET_C('w', 0, 0.12, 250, 300, 0.05, { f: 700, q: 3 }), PET_C('w', 0.14, 0.14, 230, 200, 0.05, { f: 600, q: 3 })],
  crocDuplo: PET_seq(2, 0.09, (i, t) => [PET_C('n', t, 0.05, 2800, 1800, 0.13, { q: 1.2 })]),
  dingPetisco: [PET_C('s', 0, 0.35, 1568, 1568, 0.06), PET_C('s', 0.1, 0.45, 2093, 2093, 0.06)],
  // truques
  tada: [PET_C('q', 0, 0.12, 523, 523, 0.04, { f: 2000 }), PET_C('q', 0.12, 0.4, 784, 784, 0.045, { f: 2400, v: 6, vf: 6 })],
  fanfarra: PET_seq(4, 0.1, (i, t) => [PET_C('w', t, i === 3 ? 0.4 : 0.09, [523, 659, 784, 1047][i], [523, 659, 784, 1047][i], 0.035, { f: 2500 })]),
  xilofone: PET_seq(5, 0.07, (i, t) => [PET_C('s', t, 0.18, [784, 880, 988, 1175, 1568][i], [784, 880, 988, 1175, 1568][i], 0.08)]),
  tchan: [PET_C('w', 0, 0.06, 392, 392, 0.05, { f: 1500 }), PET_C('w', 0.1, 0.5, 784, 784, 0.05, { f: 2500, v: 8, vf: 6 })],
  sobe: PET_seq(6, 0.045, (i, t) => [PET_C('t', t, 0.08, 880 * Math.pow(1.12, i), 880 * Math.pow(1.12, i), 0.06)]),
  // recusa
  trombone: PET_seq(4, 0.28, (i, t) => [PET_C('w', t, i === 3 ? 0.8 : 0.26, [392, 370, 349, 330][i], i === 3 ? 300 : [392, 370, 349, 330][i], 0.05, { f: 800, q: 2, v: i === 3 ? 10 : 0, vf: 6 })]),
  nhe: [PET_C('w', 0, 0.3, 400, 280, 0.05, { f: 800, q: 3 })],
  erro: [PET_C('q', 0, 0.25, 140, 140, 0.05, { f: 600 })],
  hmpf: [PET_C('l', 0, 0.2, 700, 300, 0.1, { q: 1 }), PET_C('w', 0, 0.15, 160, 120, 0.04, { f: 400 })],
  // dormir e acordar
  ronquinho: [PET_C('l', 0, 0.7, 250, 400, 0.08, { q: 2 }), PET_C('h', 0.8, 0.5, 3000, 5000, 0.02)],
  ninar: PET_seq(4, 0.3, (i, t) => [PET_C('s', t, 0.32, [659, 587, 523, 392][i], [659, 587, 523, 392][i], 0.04)]),
  zzz: [PET_C('w', 0, 0.6, 90, 85, 0.04, { f: 300, v: 6, vf: 30 })],
  bocejo: [PET_C('w', 0, 0.9, 300, 180, 0.05, { f: 700, q: 3, v: 8, vf: 4 })],
  despertador: PET_seq(6, 0.06, (i, t) => [PET_C('q', t, 0.04, 2400, 2400, 0.025, { f: 3000 })]),
  // susto
  sustinho: [PET_C('t', 0, 0.12, 700, 1600, 0.12), PET_C('s', 0.12, 0.2, 1600, 1500, 0.06, { v: 50, vf: 14 })],
  arranhaDisco: [PET_C('n', 0, 0.2, 2000, 600, 0.08, { q: 5 }), PET_C('n', 0.2, 0.15, 600, 2500, 0.07, { q: 5 })],
  arf: [PET_C('h', 0, 0.12, 3000, 4500, 0.06)],
  // bolinha e brinquedos
  borracha: [PET_C('s', 0, 0.09, 380, 240, 0.16), PET_C('s', 0, 0.06, 1200, 800, 0.04)],
  apitoBola: [PET_C('q', 0, 0.16, 1400, 1700, 0.035, { f: 2200, q: 5 })],
  rola: [PET_C('l', 0, 0.5, 200, 160, 0.06, { q: 1, v: 30, vf: 12 })],
  pegou: [PET_C('k', 0, 0.05, 700, 400, 0.14), PET_C('s', 0.05, 0.15, 900, 1400, 0.06)],
  // dois bichinhos brincando
  rosnadinho: [PET_C('w', 0, 0.45, 110, 130, 0.05, { f: 500, q: 3, v: 10, vf: 28 })],
  pow: [PET_C('k', 0, 0.1, 300, 90, 0.22), PET_C('n', 0, 0.08, 2000, 900, 0.07, { q: 1 })],
  pegaPega: [PET_C('s', 0, 0.1, 1047, 1047, 0.08), PET_C('s', 0.12, 0.2, 1568, 1568, 0.08)],
  perseguicao: PET_seq(8, 0.08, (i, t) => [PET_C('t', t, 0.07, [523, 587, 659, 523, 659, 784, 659, 523][i], [523, 587, 659, 523, 659, 784, 659, 523][i], 0.045)]),
  boop: [PET_C('s', 0, 0.1, 500, 800, 0.12)],
  fungaFunga: PET_seq(3, 0.11, (i, t) => [PET_C('h', t, 0.07, 3500, 4200, 0.05)]),
  beijo: [PET_C('s', 0, 0.05, 1600, 800, 0.1), PET_C('n', 0, 0.04, 3500, 3500, 0.04, { q: 3 })],
  risadinha: PET_seq(5, 0.07, (i, t) => [PET_C('t', t, 0.06, 1200 - i * 40, 1350 - i * 40, 0.05)]),
  nuvemBriga: PET_seq(6, 0.1, (i, t) => [PET_C(i % 2 ? 'k' : 'n', t, 0.08, i % 2 ? 260 : 1600, i % 2 ? 90 : 700, i % 2 ? 0.16 : 0.06, { q: 1 })]),
  pulaSapo: [PET_C('s', 0, 0.25, 300, 1200, 0.1), PET_C('s', 0.28, 0.2, 1200, 400, 0.07)],
  conversa: PET_seq(3, 0.14, (i, t) => [PET_C('t', t, 0.1, 700 + i * 150, 900 + i * 100, 0.06)]),
  // curiosidade
  hmm: [PET_C('w', 0, 0.4, 200, 260, 0.04, { f: 500, q: 3 })],
  hein: [PET_C('w', 0, 0.25, 300, 520, 0.05, { f: 900, q: 3 })],
};
// Que efeitos combinam com cada situação.
export const PET_SITUACOES = {
  pegar: ['uepa', 'opa', 'ploc', 'surpreso', 'apito', 'vuup', 'hup', 'pluc'],
  arrastar: ['vush', 'vushAgudo', 'uiii', 'ventania', 'zum', 'swish2', 'apitoMole', 'fiu'],
  arremesso: ['iupii', 'uiiii', 'zip', 'estilingue', 'catapulta', 'vrum'],
  cair: ['apitoCai', 'aaaa', 'bomba', 'despenca', 'fiuuu', 'escadinha', 'teremim', 'uou'],
  pousoMacio: ['plof', 'puf', 'tum', 'squish', 'taptap', 'almofada'],
  pousoForte: ['bonk', 'boingPesado', 'crash', 'toim', 'madeira', 'tambor', 'doinnng', 'catabum'],
  tontura: ['passarinhos', 'brilhinho', 'tonto', 'dingding'],
  passos: ['patinhas', 'patinhas', 'tump', 'saltita'],
  passosCavalo: ['casco', 'galope'],
  correr: ['correria', 'nhoom', 'fium', 'largada'],
  pulo: ['boinguinho', 'mola', 'vuip', 'trampolim', 'hop'],
  carinho: ['brilho', 'sininhoDoce', 'trilo', 'coracao'],
  abraco: ['aww', 'acorde', 'apertinho'],
  rabo: ['iiih', 'guincho', 'buzina'],
  comer: ['croc', 'glup', 'slurp', 'hic', 'nham'],
  petisco: ['nham', 'crocDuplo', 'dingPetisco'],
  truque: ['tada', 'fanfarra', 'xilofone', 'tchan', 'sobe'],
  recusa: ['trombone', 'nhe', 'erro', 'hmpf'],
  dormir: ['ronquinho', 'ninar', 'zzz'],
  acordar: ['bocejo', 'despertador'],
  susto: ['sustinho', 'arranhaDisco', 'arf'],
  bola: ['borracha', 'apitoBola', 'rola', 'pegou'],
  lutinha: ['rosnadinho', 'pow', 'nuvemBriga'],
  pegaPega: ['pegaPega', 'perseguicao', 'boop'],
  amigo: ['fungaFunga', 'beijo', 'risadinha', 'pulaSapo', 'conversa', 'boop'],
  curioso: ['hmm', 'hein'],
};
let PET_ultimoEf = 0;
// Toca um efeito pelo nome, com variação de tom.
export function petTocar(nome, { tom = 1, vol = 1 } = {}) {
  const def = PET_SONS[nome], ctx = def && petAudio(); if (!ctx) return;
  const t = ctx.currentTime + 0.01, k = tom * PET_rnd(0.93, 1.08);
  for (const [tp, t0, d, f0, f1, v, x] of def) {
    const ini = t + t0, g = ctx.createGain(), fim = ini + d, vv = v * vol;
    g.gain.setValueAtTime(0.0001, ini); g.gain.exponentialRampToValueAtTime(vv, ini + Math.min(0.015, d / 4));
    g.gain.setValueAtTime(vv, ini + d * 0.55); g.gain.exponentialRampToValueAtTime(0.0001, fim);
    const rampa = (param, a, b) => { param.setValueAtTime(a, ini); if (a !== b) (x.cur === 'lin' ? param.linearRampToValueAtTime(b, fim) : param.exponentialRampToValueAtTime(b, fim)); };
    let fonte;
    if ('nhl'.includes(tp)) {
      fonte = ctx.createBufferSource(); fonte.buffer = petRuido(ctx); fonte.loop = true;
      const f = ctx.createBiquadFilter(); f.type = tp === 'h' ? 'highpass' : tp === 'l' ? 'lowpass' : 'bandpass'; f.Q.value = x.q ?? 1; rampa(f.frequency, f0 * k, f1 * k);
      fonte.connect(f).connect(g);
    } else {
      fonte = ctx.createOscillator(); fonte.type = { s: 'sine', t: 'triangle', q: 'square', w: 'sawtooth', k: 'sine' }[tp]; rampa(fonte.frequency, f0 * k, f1 * k);
      if (x.v) { const l = ctx.createOscillator(), lg = ctx.createGain(); l.frequency.value = x.vf || 8; lg.gain.value = x.v * k; l.connect(lg).connect(fonte.frequency); l.start(ini); l.stop(fim + 0.05); }
      if (x.f) { const f = ctx.createBiquadFilter(); f.type = x.q ? 'bandpass' : 'lowpass'; f.frequency.value = x.f * k; if (x.q) f.Q.value = x.q; fonte.connect(f).connect(g); } else fonte.connect(g);
    }
    g.connect(ctx.destination); fonte.start(ini); fonte.stop(fim + 0.05);
  }
}
// Sorteia um efeito da situação (e evita encavalar muitos sons de uma vez).
export function petEfeito(sit, op) {
  const l = PET_SITUACOES[sit]; if (!l) return;
  const t = performance.now(); if (t - PET_ultimoEf < 90) return; PET_ultimoEf = t;
  petTocar(l[Math.floor(Math.random() * l.length)], op);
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
// Vários bichinhos dividem o mesmo chão, os mesmos objetos e a física dos brinquedos.
const PET_MUNDOS = [];
let PET_sessao = 0;
const PET_CENA = { itensEl: new Map(), itensFr: new Map(), empurro: new Map() };
export function createPetWorld({ el, chao, salvar, aviso, segundo = false }) {
  const reduzir = matchMedia('(prefers-reduced-motion: reduce)');
  const agora = () => performance.now();
  let cfg = { ...PET_PADRAO }, ativo = false, raf = 0, ultimo = 0, chaveDesenho = '', chaveItens = '';
  let x = null, y = 0, dir = 1, modo = 'parado', ate = 0, alvo = null, fase = 0, v = 0, vy = 0, vx = 0, segurado = false, caindo = false, pulo = false;
  let plats = [], empurro = PET_CENA.empurro, salvarBrinq = 0, itensFr = PET_CENA.itensFr, pulosTramp = 0, ultimaAcao = performance.now(), vAnt = 0, incl = 0, naRede = null, gordoAte = 0;
  const frenteEl = segundo ? document.querySelector('.pet-chao-frente') || document.createElement('div') : document.createElement('div'); if (!segundo) { frenteEl.className = 'pet-chao pet-chao-frente'; frenteEl.setAttribute('aria-hidden', 'true'); document.body.appendChild(frenteEl); }
  const chaveHumor = segundo ? 'pet-humor-2' : 'pet-humor';
  const ocioso = () => agora() - ultimaAcao > 20000;
  // Humor: energia e alegria mudam com o que acontece; o humor escolhe posturas e animações.
  let energia = 75, alegria = 62, ultimaInteracao = agora(), sustoAte = 0, curiosoAte = 0, focado = false, humorAtual = 'calmo', humorTick = 0, digitouEm = 0, animAte = 0;
  try { const h = JSON.parse(localStorage.getItem(chaveHumor) || 'null'); if (h) { const min = (Date.now() - h.t) / 60000; energia = Math.min(100, h.e + min * 0.8); alegria = Math.max(30, h.a - min * 0.3); } } catch {}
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
  let mouse = null, jogo = null, editando = false, itensEl = PET_CENA.itensEl;
  let amigo = null, sobreposto = 0, bal = 0, balV = 0, arrasto = { vx: 0, vy: 0, t: 0 }, seguradoEm = 0, mexeuEm = 0, somArrasto = 0, giro = 0, girando = false, somCaiu = false, poeiraAte = 0, passoAte = 0;
  el.innerHTML = '<span class="pet-sombra" aria-hidden="true"></span><span class="pet-frente"></span><span class="pet-lado"></span><span class="pet-zzz" aria-hidden="true"><i>z</i><i>z</i><i>Z</i></span><span class="pet-balao" aria-hidden="true"></span><span class="pet-estado" aria-hidden="true"></span>';
  const $f = el.querySelector('.pet-frente'), $l = el.querySelector('.pet-lado'), $balao = el.querySelector('.pet-balao'), $estado = el.querySelector('.pet-estado');
  const voa = () => cfg.tipo === 'passaro';
  // Medidas guardadas: ler o layout a cada quadro deixava tudo mais pesado no celular.
  let medW = 0, medH = 0, chaoTop = 0, medAte = 0;
  const ow = (e) => (e._w ??= e.offsetWidth), oh = (e) => (e._h ??= e.offsetHeight);
  // Base real dos elementos fixos. No iPhone e no Android a altura da janela (innerHeight) não bate com a base
  // de position:fixed quando as barras do navegador aparecem ou somem; medir uma régua fixa evita o bichinho afundar.
  let fundoTop = 0;
  const regua = document.getElementById('petRegua') || Object.assign(document.body.appendChild(document.createElement('div')), { id: 'petRegua', ariaHidden: 'true' });
  regua.style.cssText = 'position:fixed;left:0;bottom:0;width:0;height:0;pointer-events:none;visibility:hidden';
  function medir() { medW = el.offsetWidth || medW || 80; medH = el.offsetHeight || medH || 80; fundoTop = regua.getBoundingClientRect().top || window.innerHeight;
    chaoTop = chao.getBoundingClientRect().top; if (!chaoTop) chaoTop = fundoTop; medAte = agora() + 1500; }
  const fundo = () => fundoTop || window.innerHeight;
  const W = () => medW || 80;
  const H = () => medH || 80;
  const escala = () => (window.innerWidth < 640 ? 0.72 : 1);
  const chaoY = () => Math.max(0, fundo() - chaoTop);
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
      else if (it.k === 'arranhador' && cfg.tipo === 'gato') h = oh(e) - 8 * escala();
      if (!h) continue;
      const l = parseFloat(e.style.left) || 0, w = ow(e);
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
      const l = parseFloat(e.style.left) || 0, w = ow(e);
      out.push({ l: l + w * 0.08, r: l + w * 0.92, h: oh(e) * 0.9 });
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
      if (frente > y + 4 && Math.abs(alvo.x - x) > W() * 0.22) { pulo = true; vy = Math.sqrt(2 * G * (frente - y + 16)); if (cfg.som && Math.random() < 0.6) petEfeito('pulo'); }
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
    if (it.k === 'novelo' && s.ancora == null) s.ancora = s.l + ow(e) / 2;
    if (cfg.som) petSomExtra(it.k === 'praia' ? 'boing' : 'quica');
  }
  function desenharFio(it, e, s) {
    let f = e._fio;
    if (s.ancora == null) { if (f) { f.remove(); e._fio = null; } e.style.setProperty('--enc', 1); return; }
    if (!f) { f = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); f.setAttribute('class', 'pet-fio'); f.innerHTML = '<path/>'; chao.appendChild(f); e._fio = f; }
    const c = s.l + ow(e) / 2, a = s.ancora, n = Math.max(2, Math.round(Math.abs(c - a) / 7)), sem = it.id.length;
    let d = `M${a.toFixed(1)} 3`;
    for (let i = 1; i <= n; i++) { const xx = a + ((c - a) * i) / n, yy = 2 + Math.abs(Math.sin(i * 0.9 + sem)) * 4; d += ` L${xx.toFixed(1)} ${yy.toFixed(1)}`; }
    f.firstChild.setAttribute('d', d);
    e.style.setProperty('--enc', Math.max(0.62, 1 - Math.abs(c - a) / 1600).toFixed(3));
  }
  function brinquedos(dt) {
    let mexendo = false; const empurram = [info(), ...outros().map((o) => o.info())];
    for (const it of cfg.itens || []) {
      const d = PET_ITENS[it.k], e = itensEl.get(it.id); if (!d || !e || d.grupo !== 'brinquedo') continue;
      const w = ow(e), s = estadoBrinq(it, e);
      if (!editando) for (const P of empurram) {
        if (P.voa || P.seg || P.caindo || P.y >= 6 || P.v <= 12) continue;
        const pl = P.x + P.w * 0.22, pr = P.x + P.w * 0.78;
        if (s.l < pr && s.l + w > pl && s.y < H() * 0.5) {
          const nl = P.dir > 0 ? pr : pl - w;
          if ((P.dir > 0) === (nl > s.l)) { s.l = nl; s.vx = P.dir * Math.max(Math.abs(s.vx), P.v * 1.7 + 50); if (d.quica) s.vy = Math.max(s.vy, P.v * 1.2); s.mudou = true; if (it.k === 'novelo' && s.ancora == null) s.ancora = s.l + w / 2; if (cfg.som && Math.random() < 0.4) petSomExtra('quica'); }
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
        return { ...i, x: +Math.max(0, Math.min(1, s.l / Math.max(1, window.innerWidth - ow(e)))).toFixed(3) };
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
      if (!s.vx && Math.abs(xJunto(s.l + ow(e) / 2) - x) < 6) return null;
      return { x: xJunto(s.l + ow(e) / 2), y: 0 };
    } });
  }

  function setModo(m, ms) { modo = m; if (ms != null) ate = agora() + ms; }
  function parar(ms = 2500) { alvo = null; setModo('parado', ms); }
  function irPara(tx, ty, { correr = false, aoChegar = null, dinamico = null, k = 1 } = {}) {
    alvo = { x: Math.max(0, Math.min(maxX(), tx)), y: voa() ? Math.max(0, ty || 0) : 0, correr, aoChegar, dinamico, k };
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
  // Só escreve no estilo o que mudou (cada escrita faz o navegador recalcular o bichinho).
  const estilo = new Map();
  function css(k, v) { if (estilo.get(k) === v) return; estilo.set(k, v); if (k === 'transform') el.style.transform = v; else el.style.setProperty(k, v); }
  function aplicar() {
    const lado = !segurado && !caindo && (['andando', 'correndo', 'voando', 'comendo', 'arranhando', 'cheirando', 'brincando', 'lutinha', 'fugindo'].includes(modo) || (voa() && y > 2) || el.classList.contains('gesto-lado'));
    css('--incl', `${incl.toFixed(1)}deg`);
    if (agora() > gordoAte) { gordoAte = agora() + 2000; css('--gordo', gordura().toFixed(3)); }
    const dm = segurado ? 'segurado' : caindo ? 'caindo' : modo;
    if (el.dataset.modo !== dm) el.dataset.modo = dm;
    if (el.classList.contains('de-lado') !== lado) el.classList.toggle('de-lado', lado);
    if (el.classList.contains('esq') !== dir < 0) el.classList.toggle('esq', dir < 0);
    const alt = y + (modo === 'voando' && !segurado ? Math.sin(fase) * 5 : 0), base = chaoY() + alt;
    css('transform', `translate3d(${x.toFixed(1)}px, ${(-base).toFixed(1)}px, 0)`);
    const c = centro(), Wv = window.innerWidth;
    if (el.classList.contains('borda-d') !== c > Wv - 130) el.classList.toggle('borda-d', c > Wv - 130);
    if (el.classList.contains('borda-e') !== c < 130) el.classList.toggle('borda-e', c < 130);
    // sombra fica no chão e encolhe com a altura
    const k = Math.max(0.25, 1 - alt / 260);
    css('--sombra-y', `${alt.toFixed(1)}px`); css('--sombra-k', k.toFixed(2));
    // ritmo das patas acompanha a velocidade
    if (lado) css('--ritmo', `${(modo === 'correndo' || modo === 'fugindo' ? Math.max(0.22, Math.min(0.42, 62 / Math.max(v, 1))) : Math.max(0.4, Math.min(0.95, 36 / Math.max(v, 1)))).toFixed(2)}s`);
    // olhos e cabeça acompanham o cursor (de frente)
    if (!lado && olhar && agora() - olhar.t < 6000 && modo !== 'dormindo') {
      const cx = x + W() / 2, cy = fundo() - base - H() * 0.58;
      const dx = olhar.x - cx, dy = olhar.y - cy, d = Math.hypot(dx, dy) || 1, f = Math.min(1, d / 220);
      css('--ox', `${((dx / d) * 2.6 * f).toFixed(1)}px`); css('--oy', `${((dy / d) * 2.2 * f).toFixed(1)}px`);
      css('--rot', `${Math.max(-9, Math.min(9, dx / 40)).toFixed(0)}deg`);
    } else { css('--ox', '0px'); css('--oy', '0px'); css('--rot', '0deg'); }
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
    if (segundo) return;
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
  if (!segundo) chao.addEventListener('pointerdown', (ev) => {
    const e = ev.target.closest('.pet-item'); if (!e) return;
    const id = e.dataset.id;
    if (!editando) { const it = (cfg.itens || []).find((i) => i.id === id); if (it) tocarItem(it, ev); return; }
    if (ev.target.closest('.pet-item-x')) { salvar({ itens: (cfg.itens || []).filter((i) => i.id !== id) }); return; }
    ev.preventDefault(); e.setPointerCapture(ev.pointerId); e.classList.add('arrastando');
    const ox = ev.clientX - e.getBoundingClientRect().left, fr = itensFr.get(id);
    const mover = (m) => { const w = ow(e); e.style.left = `${Math.max(0, Math.min(window.innerWidth - w, m.clientX - ox))}px`; if (fr) fr.style.left = e.style.left; };
    const soltar = () => {
      e.removeEventListener('pointermove', mover); e.classList.remove('arrastando');
      const w = ow(e), fx = Math.max(0, Math.min(1, parseFloat(e.style.left) / Math.max(1, window.innerWidth - w)));
      salvar({ itens: (cfg.itens || []).map((i) => (i.id === id ? { ...i, x: +fx.toFixed(3) } : i)) });
    };
    e.addEventListener('pointermove', mover); e.addEventListener('pointerup', soltar, { once: true }); e.addEventListener('pointercancel', soltar, { once: true });
  });

  // ----- comportamento sozinho -----
  // Quando ninguém mexe no site por um tempo, ele fica mais ativo: visita móveis, brinca, corre.
  function escolher() {
    if (reduzir.matches) return parar(8000);
    if (el.classList.contains('canta')) return setModo('parado', 1500); // cantando a música de Natal: fica no lugar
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
      ['amigo', amigoLivre() ? (oc ? 5 : 3) * (humorAtual === 'animado' ? 1.8 : humorAtual === 'sonolento' ? 0.6 : 1) : 0],
    ];
    // o humor puxa o comportamento
    const peso = { sonolento: { cochilo: 5, zoomies: 0, passear: 0.5 }, animado: { zoomies: 3, brinquedo: 2.5, passear: 1.5 }, gordinho: { zoomies: 0, cochilo: 2, passear: 0.6 }, focado: { zoomies: 0, passear: 0.4, movel: 0.5, gesto: 1.3 }, entediado: { brinquedo: 2, gesto: 1.3 }, faminto: { gesto: 1.5 } }[humorAtual] || {};
    for (const o of ops) if (peso[o[0]] != null) o[1] *= peso[o[0]];
    let r = Math.random() * ops.reduce((a, o) => a + o[1], 0), op = 'parado';
    for (const [k, p] of ops) { if ((r -= p) < 0) { op = k; break; } }
    if (op === 'gesto') { if (Math.random() < 0.7 && animarParado(null)) return; return gestoAleatorio(); }
    if (op === 'pedir') { if (mouse && agora() - mouse.t < 30000) return irPara(mouse.x - W() / 2, 0, { aoChegar: () => { dir = mouse && mouse.x >= centro() ? 1 : -1; animarParado('pedindo', 1500); balao(null, sorteia(['Carinho?', 'Brinca comigo?', 'Oi! Tô aqui!', '♥']), 2600); } }); return animarParado('pedindo'); }
    if (op === 'amigo' && brincarCom(amigoLivre())) return;
    if (op === 'movel') return visitar(sorteia(moveis));
    if (op === 'brinquedo') return visitar(sorteia(brinq));
    if (op === 'zoomies') return zoomies(3 + Math.floor(Math.random() * 3));
    if (op === 'passear') {
      const L = maxX(); let nx = Math.random() * L; if (Math.abs(nx - x) < 70) nx = x > L / 2 ? x - 140 : x + 140;
      return irPara(nx, voa() ? (Math.random() < 0.45 ? 0 : Math.random() * Math.max(0, fundo() * 0.55)) : 0, { correr: oc && Math.random() < 0.15 });
    }
    if (op === 'cochilo') { if (cfg.som && Math.random() < 0.3) petEfeito('dormir', { vol: 0.7 }); return setModo('dormindo', 9000 + Math.random() * 8000); }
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
    if (agora() > medAte) medir();
    if (x === null) x = maxX();
    x = Math.min(x, maxX());
    fase += dt * 9;
    if (segurado) { balancar(dt); aplicar(); return; }
    plats = plataformas();
    if (caindo) {
      // jogado: segue a direção do arremesso, bate nas bordas e cai em cima dos móveis
      vy -= G * dt; y += vy * dt; x += vx * dt; vx *= Math.pow(0.6, dt);
      if (x <= 0 || x >= maxX()) {
        x = Math.max(0, Math.min(maxX(), x));
        if (Math.abs(vx) > 60) { vx = -vx * 0.55; if (cfg.som) petTocar(Math.abs(vx) > 300 ? 'bonk' : 'tum'); el.classList.remove('bate'); void el.offsetWidth; el.classList.add('bate'); setTimeout(() => el.classList.remove('bate'), 400); } else vx = 0;
      }
      const teto = fundo() - chaoY() - H();
      if (y > teto) { y = teto; vy = -Math.abs(vy) * 0.4; }
      if (Math.abs(vx) > 20) dir = vx > 0 ? 1 : -1;
      const g = chaoEm(centro()), desce = vy < -60;
      if (el.classList.contains('cai-desce') !== desce) { el.classList.toggle('cai-desce', desce); el.classList.toggle('cai-sobe', !desce); }
      if (girando) { giro += vx * dt * 1.1; css('--giro', `${giro.toFixed(0)}deg`); }
      if (!somCaiu && vy < -200 && y - g > 120) { somCaiu = true; if (cfg.som) petEfeito('cair'); }
      if (vy <= 0 && y <= g) { const imp = -vy; y = g; caindo = false; v = 0; vx = 0; vy = 0; aterrissar(imp); }
      aplicar(); return;
    }
    if (!segundo) brinquedos(dt);
    // energia gasta correndo e volta dormindo; alegria cai devagar
    mais('e', dt * (modo === 'dormindo' ? 1.4 : modo === 'correndo' ? -0.7 : modo === 'andando' || modo === 'voando' ? -0.15 : modo === 'pulando' ? -0.9 : -0.02));
    mais('a', -dt * 0.025);
    if (agora() > humorTick) {
      humorTick = agora() + 1000; const h = humor();
      if (h !== humorAtual || !el.dataset.humor) { humorAtual = h; el.dataset.humor = h; $estado.innerHTML = petEstadoIcone(h); }
      if (Math.random() < 0.1) try { localStorage.setItem(chaveHumor, JSON.stringify({ e: Math.round(energia), a: Math.round(alegria), t: Date.now() })); } catch {}
    }
    if (!voa()) { // agacha para passar dentro do túnel
      let dentro = false; const c = centro();
      for (const it of cfg.itens || []) { if (it.k !== 'tunel') continue; const e = itensEl.get(it.id); if (!e) continue; const l = parseFloat(e.style.left) || 0; if (c > l + 8 && c < l + ow(e) - 8 && y < 4) dentro = true; }
      el.classList.toggle('no-tunel', dentro);
    }
    if (naRede && modo !== 'dormindo') { el.classList.remove('na-rede'); itensEl.get(naRede)?.classList.remove('ocupada'); naRede = null; }
    if (modo === 'caixa' && agora() > ate) { pulo = true; vy = 560; setModo('parado', 1500); }
    if (modo === 'pulando' && !pulo && pulosTramp <= 0) setModo('parado', 1500);
    // inclina o corpo ao acelerar e frear
    const acel = (v - vAnt) / Math.max(dt, 0.001); vAnt = v; incl += ((Math.max(-9, Math.min(9, -acel / 90)) * (alvo ? 1 : 0)) - incl) * Math.min(1, dt * 8);
    if (jogo) jogo.passo(dt, t);
    if (amigo && agora() > amigo.ate) fimAmigo();
    if (amigo?.retomar && !alvo && !pulo) amigo.retomar();
    convivio(dt);
    if ((modo === 'correndo' || modo === 'fugindo') && !pulo && y < 3 && !voa() && agora() > poeiraAte) {
      poeiraAte = agora() + 180 + Math.random() * 120; poeira(1, -dir);
      if (cfg.som && agora() > passoAte && Math.random() < 0.4) { passoAte = agora() + 900; petEfeito(cfg.tipo === 'cavalo' ? 'passosCavalo' : 'passos', { vol: 0.6 }); }
    }
    if (!alvo && modo === 'parado' && !el.dataset.gesto && !el.dataset.anim && agora() > gestoAte && !reduzir.matches && Math.random() < dt * 0.35) {
      gestoAte = agora() + 3500; if (Math.random() < 0.65 && animar(null, { som: Math.random() < 0.3 })) {} else { const l = [...PET_GESTOS.comum.slice(0, 8), ...(PET_GESTOS[cfg.tipo] || []).filter((g) => !g[2] && !g[3])]; const [g, ms] = l[Math.floor(Math.random() * l.length)]; gesto(g, ms); }
    }
    if (cfg.seguir && mouse && !jogo && agora() - mouse.t < 15000 && !['comendo', 'brincando', 'arranhando'].includes(modo)) {
      const tx = mouse.x - W() / 2, ty = voa() ? Math.max(0, fundo() - mouse.y - chaoY() - H() / 2) : 0;
      const dist = voa() ? Math.hypot(tx - x, ty - y) : Math.abs(tx - x);
      if (dist > 26) irPara(tx, ty, { correr: dist > 220 });
      else if (alvo && !alvo.aoChegar) { dir = mouse.x >= centro() ? 1 : -1; parar(800); }
    }
    if (alvo) {
      if (alvo.dinamico) { const p = alvo.dinamico(); if (!p) { alvo = null; parar(1500); } else { alvo.x = Math.max(0, Math.min(maxX(), p.x)); alvo.y = voa() ? Math.max(0, p.y || 0) : 0; } }
      if (alvo) {
        const vmax = (voa() && (alvo.y > 2 || y > 2) ? (alvo.correr ? 260 : 160) : alvo.correr ? 210 : 62) * (1 - gordura() * 0.3) * (alvo.k || 1);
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
    } else if (agora() > ate && !jogo && !amigo) {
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
    if (amigo) fimAmigo(true);
    ultimaInteracao = agora(); alvo = null; v = 0;
    const dormia = modo === 'dormindo';
    mais('a', regiao === 'rabo' ? -2 : regiao === 'abraco' ? 14 : 8);
    if (cfg.som && (regiao === 'rabo' || Math.random() < 0.55)) setTimeout(() => petEfeito(dormia ? 'acordar' : regiao === 'abraco' ? 'abraco' : regiao === 'rabo' ? 'rabo' : 'carinho', { vol: 0.8 }), 120);
    if (dormia) { setModo('parado', 1500); animarParado('acorda'); return; }
    // responde de acordo com o estado: fome pede comida, sono avisa, carência pede companhia
    const pedido = { faminto: () => balao('fome'), sonolento: () => balao('', 'Tô com soninho…', 2600), carente: () => balao('', 'Fica mais um pouquinho comigo?', 2800), entediado: () => balao('', 'Bora brincar?', 2400) }[humorAtual];
    if (pedido && regiao !== 'abraco' && Math.random() < 0.45) setTimeout(pedido, 1000);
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
        clearTimeout(segura); arrastou = true; segurado = true; pulo = false; pulosTramp = 0; alvo = null; v = 0; if (modo === 'caixa' || modo === 'pulando') setModo('parado'); if (jogo) fimJogo(); if (amigo) fimAmigo(true); el.classList.add('pego');
        seguradoEm = mexeuEm = agora(); bal = 0; balV = 0; arrasto = { vx: 0, vy: 0, t: agora() }; delete el.dataset.anim; delete el.dataset.gesto;
        if (cfg.som) { petEfeito('pegar'); if (Math.random() < 0.45) setTimeout(() => petSom(cfg.tipo), 160); }
      }
      if (!arrastou) return;
      const tt = agora(), d = Math.max(1, tt - ult.t);
      vel = { x: (m.clientX - ult.x) / d, y: (m.clientY - ult.y) / d }; ult = { x: m.clientX, y: m.clientY, t: tt };
      x = Math.max(0, Math.min(maxX(), m.clientX - ox));
      y = Math.max(0, Math.min(fundo() - chaoY() - H(), fundo() - m.clientY - oy - chaoY()));
      if (Math.abs(vel.x) > 0.05) dir = vel.x > 0 ? 1 : -1;
      arrasto = { vx: vel.x, vy: vel.y, t: tt }; if (Math.hypot(vel.x, vel.y) > 0.25) mexeuEm = tt;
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
      segurado = false; el.classList.remove('pego', 'pego-rapido', 'pego-calmo'); css('--balanco', '0deg'); css('--estica', '1');
      if (agora() - arrasto.t > 120) vel = { x: 0, y: 0 };
      const forca = Math.hypot(vel.x, vel.y);
      if (cfg.som && forca > 0.9) petEfeito('arremesso');
      if (voa()) { v = 0; irPara(x + vel.x * 260, y + 60); return; }
      vx = Math.max(-900, Math.min(900, vel.x * 1000));
      girando = Math.abs(vx) > 520; giro = 0; somCaiu = false;
      if (y > chaoEm(centro()) + 1 || Math.abs(vx) > 250) { caindo = true; pulo = false; vy = Math.max(-200, Math.min(420, -vel.y * 320)); if (y <= 1) vy = Math.max(vy, 160); el.classList.add('cai-sobe'); } else { pousar(false); parar(1500); }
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
    for (const o of outros()) o.convite('acompanhar', api);
    const b = document.createElement('div'); b.className = 'pet-bola'; b.innerHTML = PET_ITENS.bola.svg; document.body.appendChild(b);
    const daEsq = centro() > window.innerWidth / 2;
    const o = lanc ? { x: lanc.x - 12, y: lanc.y, vx: lanc.vx, vy: lanc.vy, t0: agora(), quiques: 0 } : { x: daEsq ? -20 : window.innerWidth + 20, y: fundo() * 0.35, vx: (daEsq ? 1 : -1) * (320 + Math.random() * 220), vy: 120, t0: agora(), quiques: 0 };
    let fase = 'voando', buscas = 0, esperaDesde = 0, pediu = 0;
    const boca = () => (dir > 0 ? x + W() * 0.86 : x + W() * 0.14);
    const lancar = (vx2, vy2) => { o.vx = vx2; o.vy = vy2; o.y = Math.max(o.y, 2); fase = 'voando'; o.t0 = agora(); b.classList.remove('espera'); alvo = null; ultimaInteracao = agora(); if (cfg.som) petSomExtra('pega'); };
    b.addEventListener('pointerdown', (ev) => {
      if (fase !== 'esperando') return; ev.preventDefault(); ev.stopPropagation();
      try { b.setPointerCapture(ev.pointerId); } catch {}
      let ult = { x: ev.clientX, y: ev.clientY, t: agora() }, vel = { x: 0, y: 0 }, moveu = false;
      const mv = (m) => { const t = agora(), d = Math.max(1, t - ult.t); vel = { x: (m.clientX - ult.x) / d, y: (m.clientY - ult.y) / d }; ult = { x: m.clientX, y: m.clientY, t }; if (Math.hypot(m.clientX - ev.clientX, m.clientY - ev.clientY) > 6) moveu = true; if (moveu) { o.x = m.clientX - 12; o.y = Math.max(0, fundo() - m.clientY - chaoY() - 12); } };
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
    const novoPonto = () => { o.tx = 20 + Math.random() * (window.innerWidth - 60); o.ty = laser ? 2 : 20 + Math.random() * Math.min(260, fundo() * 0.4); o.troca = agora() + 700 + Math.random() * 1300; };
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
      b.style.cssText = `left:${bx}px;bottom:${chaoY()}px;width:${tam}px;height:${tam}px;--sobe:${fundo() * (0.55 + Math.random() * 0.35)}px;--dx:${(Math.random() - 0.5) * 120}px;animation-duration:${6 + Math.random() * 3}s`;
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
  const piso = document.createElement('div'); piso.className = 'pet-piso'; piso.setAttribute('aria-hidden', 'true'); if (!segundo) document.body.appendChild(piso);
  let pisoT = 0;
  piso.addEventListener('click', (ev) => {
    const px = ev.clientX; clearTimeout(pisoT);
    if (ev.detail >= 2) { if (jogo) fimJogo(); if (amigo) fimAmigo(true); ultimaInteracao = agora(); const lado = px > centro() ? 1 : -1; bola({ x: px, y: 160, vx: lado * (120 + Math.random() * 200), vy: 260 }); return; }
    pisoT = setTimeout(() => {
      if (jogo || segurado) return; ultimaInteracao = agora();
      const ty = voa() ? Math.max(0, fundo() - ev.clientY - chaoY() - H() / 2) : 0;
      irPara(px - W() / 2, ty, { correr: Math.abs(px - centro()) > 300, aoChegar: () => { dir = px >= centro() ? 1 : -1; animarParado('chamado'); } });
      for (const o of outros()) o.convite('vem', api, px);
    }, 260);
  });
  // ----- reage ao que você faz no site -----
  window.addEventListener('keydown', (ev) => {
    if (!ativo || !ev.target.closest?.('input, textarea')) return;
    curiosoAte = agora() + 4000;
    const r = ev.target.getBoundingClientRect(); olhar = { x: r.left + Math.min(r.width, 30 + ev.target.value.length * 8), y: r.top + r.height / 2, t: agora() };
    const nome = (cfg.nome || '').trim().toLowerCase();
    if (nome.length > 1 && ev.target.value.toLowerCase().includes(nome) && agora() - digitouEm > 8000) { digitouEm = agora(); setTimeout(() => animarParado('chamado'), 200); if (cfg.som) petSom(cfg.tipo); return; }
    if (agora() - digitouEm > 9000 && modo === 'parado' && Math.random() < 0.5) { digitouEm = agora(); animarParado('digitar'); if (cfg.som && Math.random() < 0.3) petEfeito('curioso', { vol: 0.7 }); }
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
    if (jogo) fimJogo(); if (amigo) fimAmigo(true);
    ultimaInteracao = agora(); ultimaAcao = agora();
    if (modo === 'dormindo') { setModo('parado', 1200); animarParado('acorda'); return { ok: false, msg: 'Acordou agora... tenta de novo.' }; }
    const base = { gato: 0.42, coelho: 0.5, passaro: 0.55, cavalo: 0.6, cachorro: 0.68 }[cfg.tipo] || 0.5;
    const mod = { animado: 0.15, feliz: 0.1, focado: 0.05, sonolento: -0.3, faminto: -0.2, entediado: -0.05, assustado: -0.35, gordinho: -0.1 }[humorAtual] || 0;
    const chance = Math.min(0.97, base + nivel() * 0.07 + mod + (agora() - petiscoEm < 20000 ? 0.15 : 0));
    alvo = null; v = 0; dir = mouse && mouse.x >= centro() ? 1 : dir;
    if (Math.random() < chance) {
      animarParado('cmd-' + k, 300); if (cfg.som) setTimeout(() => petEfeito('truque', { vol: 0.8 }), 450); mais('a', 3); mais('e', -2); ultimoCmd = agora();
      const xp = (cfg.treino?.xp || 0) + 1, antes = nivel(); salvar({ treino: { ...(cfg.treino || {}), xp } });
      const depois = Math.floor(Math.sqrt(xp / 3));
      return { ok: true, msg: depois > antes ? `Subiu para o nível ${depois} de treino!` : '' };
    }
    animarParado('recusa'); balao(null, '?', 1400); if (cfg.som && Math.random() < 0.6) setTimeout(() => petEfeito('recusa', { vol: 0.8 }), 300);
    return { ok: false, msg: humorAtual === 'sonolento' ? 'Está com sono demais para truques.' : humorAtual === 'faminto' ? 'Com fome não rola... que tal um petisco?' : cfg.tipo === 'gato' ? 'Gato é assim: hoje não.' : 'Não foi dessa vez. Tenta de novo!' };
  }
  let petiscoEm = 0;
  function petisco() {
    if (!ativo) return;
    if (jogo) fimJogo(); if (amigo) fimAmigo(true);
    ultimaInteracao = agora(); petiscoEm = agora();
    const t = document.createElement('div'); t.className = 'pet-petisco'; t.innerHTML = petPote('racao').replace(/<path[^>]*d="M3 10[\s\S]*$/, '</svg>');
    const px = centro() + dir * W() * 0.3; t.style.left = `${px - 8}px`; t.style.bottom = `${chaoY() + y + H() * 1.6}px`; document.body.appendChild(t);
    alvo = null; v = 0; setModo('parado', 1600);
    setTimeout(() => { t.remove(); animarParado('petisco'); if (cfg.som) { petEfeito('petisco'); } petCoracoes(el, 4); mais('a', 10); mais('e', 3);
      const nb = Math.min(100, barriga() + 6), comeuEm = Date.now() - ((100 - nb) / 9) * 3600000;
      if (agora() - ultimoCmd < 15000) salvar({ treino: { ...(cfg.treino || {}), xp: (cfg.treino?.xp || 0) + 1 }, comeuEm });
      else salvar({ comeuEm }); }, 520);
  }
  function chamar() {
    if (!ativo) return; if (jogo) fimJogo(); if (amigo) fimAmigo(true); ultimaInteracao = agora();
    if (modo === 'dormindo') { setModo('parado', 800); }
    const ex = mouse && agora() - mouse.t < 30000 ? mouse.x : window.innerWidth / 2;
    irPara(ex - W() / 2, voa() ? 120 : 0, { correr: true, aoChegar: () => { dir = ex >= centro() ? 1 : -1; animarParado('chamado'); if (cfg.som) petSom(cfg.tipo); } });
  }

  // ----- comida -----
  function darComida(k) {
    if (jogo) fimJogo(); if (amigo) fimAmigo(true);
    const f = PET_COMIDAS.find((c) => c.k === k) || PET_COMIDAS[0];
    const p = document.createElement('div'); p.className = 'pet-pote'; p.innerHTML = petPote(f.k);
    const w = 48 * escala(); let px = centro() + dir * (130 + Math.random() * 80);
    if (px < 20 || px > window.innerWidth - w - 20) px = centro() - dir * 150;
    px = Math.max(10, Math.min(window.innerWidth - w - 10, px));
    p.style.left = `${px}px`; p.style.width = `${w}px`; chao.appendChild(p);
    const meio = px + w / 2;
    setTimeout(() => irPara(xJunto(meio), 0, { correr: true, aoChegar: () => {
      dir = meio >= centro() ? 1 : -1; setModo('comendo', 4200); p.classList.add('comendo'); ultimaInteracao = agora(); mais('a', 8); mais('e', 6);
      if (cfg.som) { petSomExtra('mastiga'); setTimeout(() => petEfeito('comer'), 900); setTimeout(() => petSomExtra('mastiga'), 1900); setTimeout(() => petEfeito('comer'), 3000); }
      setTimeout(() => { p.classList.add('vazio'); comemorar(); salvar({ comeuEm: Date.now(), peso: +Math.min(1, gordura() + 0.18).toFixed(3), pesoEm: Date.now() }); setTimeout(() => { gordoAte = 0; }, 400); setTimeout(() => p.remove(), 900); setTimeout(() => animarParado('comida'), 300); }, 4200);
    } }), 450);
  }

  // ----- arrastar, cair e pousar -----
  // Pendurado: balança como um pêndulo com mola, estica quando puxado e esperneia; parado no colo, relaxa.
  function balancar(dt) {
    if (agora() - arrasto.t > 70) { const k = Math.pow(0.004, dt); arrasto.vx *= k; arrasto.vy *= k; }
    const alvoB = Math.max(-38, Math.min(38, -arrasto.vx * 24));
    balV += ((alvoB - bal) * 110 - balV * 6.5) * dt; bal = Math.max(-50, Math.min(50, bal + balV * dt));
    const rap = Math.hypot(arrasto.vx, arrasto.vy);
    css('--balanco', `${bal.toFixed(1)}deg`); css('--estica', (1 + Math.min(0.24, Math.abs(arrasto.vy) * 0.14)).toFixed(3));
    const rapido = rap > 1.1, calmo = agora() - mexeuEm > 2200 && Math.abs(balV) < 10;
    if (el.classList.contains('pego-rapido') !== rapido) el.classList.toggle('pego-rapido', rapido);
    if (el.classList.contains('pego-calmo') !== calmo) el.classList.toggle('pego-calmo', calmo);
    if (rap > 1.5 && agora() > somArrasto && cfg.som) { somArrasto = agora() + 700; petEfeito('arrastar', { vol: Math.min(1.2, rap / 2) }); }
  }
  // Nuvenzinhas de poeira no chão (pouso, corrida).
  function poeira(n, lado = 0) {
    if (reduzir.matches) return;
    const base = chaoY() + y, cx = centro();
    for (let i = 0; i < n; i++) {
      const p = document.createElement('span'); p.className = 'pet-poeira';
      const sx = lado ? lado * (0.2 + Math.random() * 0.25) : (i % 2 ? 1 : -1) * (0.15 + Math.random() * 0.3);
      p.style.left = `${(cx + sx * W() - 7).toFixed(0)}px`; p.style.bottom = `${(base - 2).toFixed(0)}px`;
      p.style.setProperty('--dx', `${((lado || Math.sign(sx)) * (14 + Math.random() * 22)).toFixed(0)}px`); p.style.setProperty('--s', (0.6 + Math.random() * 0.8).toFixed(2));
      document.body.appendChild(p); setTimeout(() => p.remove(), 650);
    }
  }
  // Tontinho: estrelas girando em volta da cabeça.
  function tontear(ms = 1700) {
    let e = el.querySelector('.pet-estrelas');
    if (!e) { e = document.createElement('span'); e.className = 'pet-estrelas'; e.setAttribute('aria-hidden', 'true'); e.innerHTML = '<i>✦</i><i>★</i><i>✦</i>'; el.appendChild(e); }
    el.classList.add('tonto'); clearTimeout(tontear.t); tontear.t = setTimeout(() => el.classList.remove('tonto'), ms);
    if (cfg.som) setTimeout(() => petEfeito('tontura', { vol: 0.8 }), 260);
  }
  function aterrissar(imp) {
    el.classList.remove('cai-desce', 'cai-sobe'); girando = false; giro = 0; css('--giro', '0deg');
    const forte = imp > 880;
    pousar(false); poeira(imp > 600 ? 6 : 3); navigator.vibrate?.(forte ? 25 : 8);
    if (cfg.som) petEfeito(forte ? 'pousoForte' : 'pousoMacio');
    parar(forte ? 2600 : 1400); sustoAte = agora() + 2500;
    if (forte) { tontear(); setTimeout(() => animarParado('pouso'), 1800); } else setTimeout(() => animarParado('pouso'), 450);
    for (const o of outros()) { const I = o.info(); if (I.ativo && Math.abs(I.cx - centro()) < (W() + I.w) * 0.45 && I.y < 12) o.convite('susto', api); }
  }

  // ----- dois bichinhos -----
  const outros = () => PET_MUNDOS.filter((m) => m !== api && m.info().ativo);
  function info() {
    return { ativo, x, cx: x == null ? 0 : centro(), w: W(), y, dir, v, modo, alvo: alvo ? Math.round(alvo.x) : null, tipo: cfg.tipo, voa: voa(), seg: segurado, caindo, jogo: !!jogo, amigo: amigo?.tipo || '',
      livre: ativo && !segurado && !caindo && !jogo && !amigo && !editando && modo !== 'caixa' && modo !== 'pulando', dormindo: modo === 'dormindo' };
  }
  function amigoLivre() {
    if (!cfg.andar || jogo || amigo) return null;
    return outros().find((o) => { const I = o.info(); return I.livre || (I.dormindo && humorAtual === 'sonolento'); }) || null;
  }
  function fimAmigo(cancelado) {
    const a = amigo; amigo = null; el.classList.remove('na-briga');
    if (!a) return;
    if (a.limpar) a.limpar();
    if (a.com) a.com.convite(cancelado ? 'cancela' : 'solta', api);
    if (alvo?.dinamico) { alvo = null; parar(1500); }
  }
  const virarPara = (I) => { dir = I.cx >= centro() ? 1 : -1; };
  const perto = (I, k = 0.35) => Math.abs(I.cx - centro()) < (W() + I.w) * k;
  // Começa uma brincadeira com o outro bichinho.
  function brincarCom(o, tipo, extra = {}) {
    if (!o) return false;
    const I = o.info(); if (!I.ativo) return false;
    const sorteia = (l) => l[Math.floor(Math.random() * l.length)];
    if (!tipo) {
      if (I.dormindo || (humorAtual === 'sonolento' && I.livre)) tipo = 'soneca';
      else {
        const l = [['pega', 4], ['lutinha', 3], ['cheirar', 2.5], ['cutucar', 2], ['carinho', 2], ['pulaSapo', I.voa || voa() ? 0 : 1.6], ['conversa', 1.6]];
        if (humorAtual === 'animado') l[0][1] += 3, l[1][1] += 2; if (humorAtual === 'carente') l[4][1] += 4;
        let r = Math.random() * l.reduce((a, b) => a + b[1], 0); tipo = 'pega'; for (const [k, p] of l) if ((r -= p) < 0) { tipo = k; break; }
      }
    }
    if (tipo !== 'soneca' && !I.livre) return false;
    ultimaAcao = agora();
    if (tipo === 'pega') {
      const rodada = extra.rodada || 1;
      amigo = { tipo: 'pega', com: o, ate: agora() + 9000, rodada, desde: agora(), id: ++PET_sessao }; const sid = amigo.id;
      if (!o.convite('fugir', api, 9000)) { amigo = null; return false; }
      if (cfg.som) petEfeito('pegaPega', { vol: 0.8 });
      if (rodada === 1) balao(null, sorteia(['Tá com você!', 'Pega!', 'Vem cá!']), 1600);
      alvo = null; v = 0; setModo('parado', 700); virarPara(I);
      setTimeout(() => { if (amigo?.id === sid) irPara(x, 0, { correr: true, k: 1.15 + Math.random() * 0.1, dinamico: () => {
        if (!amigo || amigo.tipo !== 'pega') return null;
        const J = o.info(); if (!J.ativo || J.seg) { fimAmigo(true); return null; }
        if (agora() - amigo.desde > 900 && perto(J, 0.32) && J.y < 30 && (voa() ? Math.abs(J.y - y) < 40 : true)) { setTimeout(() => pegou(o, rodada), 0); return null; }
        return { x: J.cx - W() / 2 - Math.sign(J.cx - centro()) * W() * 0.25, y: voa() ? J.y : 0 };
      } }); }, 650);
      return true;
    }
    // os outros começam indo até o amigo
    const junto = (dist, aoChegar, correr = false) => {
      amigo = { tipo, com: o, ate: agora() + 12000, id: ++PET_sessao };
      if (!o.convite('espera', api, 12000)) { amigo = null; return false; }
      const sid = amigo.id, chegou = () => { if (amigo?.id === sid) aoChegar(o.info(), sid); };
      irPara(x, 0, { correr: correr || Math.abs(I.cx - centro()) > 260, aoChegar: chegou, dinamico: () => {
        if (!amigo) return null; const J = o.info(); if (!J.ativo || J.seg) { fimAmigo(true); return null; }
        const lado = J.cx >= centro() ? -1 : 1, tx = Math.max(0, Math.min(maxX(), J.cx + lado * (W() / 2 + J.w / 2) * dist - W() / 2));
        if (Math.abs(tx - x) < 3) { setTimeout(chegou, 0); return null; }
        return { x: tx, y: 0 };
      } });
      return true;
    };
    if (tipo === 'lutinha') return junto(0.62, (J0, sid) => {
      const J = o.info(); virarPara(J); amigo.ate = agora() + 3200;
      setModo('lutinha', 2900); o.convite('lutinha', api, 2900); el.classList.add('na-briga');
      const nuvem = document.createElement('div'); nuvem.className = 'pet-briga'; nuvem.setAttribute('aria-hidden', 'true');
      nuvem.innerHTML = '<i></i><i></i><i></i><i></i><b>✦</b><b>★</b><b>✦</b><b>✸</b>';
      nuvem.style.left = `${((centro() + J.cx) / 2 - 50).toFixed(0)}px`; nuvem.style.bottom = `${(chaoY() + 4).toFixed(0)}px`; document.body.appendChild(nuvem);
      if (cfg.som) { petEfeito('lutinha'); setTimeout(() => petTocar('nuvemBriga'), 500); setTimeout(() => petTocar('rosnadinho'), 1300); setTimeout(() => petTocar('pow'), 2100); }
      amigo.limpar = () => nuvem.remove();
      setTimeout(() => { nuvem.classList.add('some'); setTimeout(() => nuvem.remove(), 400); if (amigo?.id !== sid) return; amigo.limpar = null; fimAmigo();
        el.classList.remove('na-briga'); if (Math.random() < 0.5) comemorar(); else animarParado('cafune'); }, 2900);
    }, true);
    if (tipo === 'cheirar') return junto(0.5, (J0, sid) => {
      const J = o.info(); virarPara(J); setModo('cheirando', 2400); amigo.ate = agora() + 2600;
      if (cfg.som) petTocar('fungaFunga');
      o.convite('cheirado', api);
      setTimeout(() => { if (amigo?.id === sid) { fimAmigo(); if (Math.random() < 0.35) o.convite('perseguir', api, 1); } }, 2400);
    });
    if (tipo === 'cutucar') return junto(0.55, (J0, sid) => {
      const J = o.info(); virarPara(J); setModo('brincando', 1400); amigo.ate = agora() + 1600;
      setTimeout(() => { if (cfg.som) petTocar('boop'); o.convite('cutucado', api); }, 350);
      setTimeout(() => { if (amigo?.id === sid) { fimAmigo(); if (Math.random() < 0.6) o.convite('perseguir', api, 1); } }, 1400);
    });
    if (tipo === 'carinho') return junto(0.5, (J0, sid) => {
      const J = o.info(); virarPara(J); setModo('cheirando', 1800); amigo.ate = agora() + 2200;
      setTimeout(() => { if (cfg.som) petTocar('beijo'); o.convite('carinho', api); petCoracoes(el, 3); }, 700);
      setTimeout(() => { if (amigo?.id === sid) { fimAmigo(); animarParado('cafune'); } }, 1800);
    });
    if (tipo === 'conversa') return junto(1.15, (J0, sid) => {
      const J = o.info(); virarPara(J); amigo.ate = agora() + 5200; setModo('parado', 5200); o.convite('conversa', api, 5200);
      const falas = ['!', '?', '♪', '♥', '...', '!!', '?!'];
      [0, 1700, 3400].forEach((t) => setTimeout(() => { if (amigo?.id !== sid) return; balao(null, sorteia(falas), 1200); if (cfg.som) petSom(cfg.tipo); }, t));
      setTimeout(() => { if (amigo?.id === sid) fimAmigo(); }, 5000);
    });
    if (tipo === 'soneca') return junto(0.78, (J0, sid) => {
      const J = o.info(); dir = J.cx >= centro() ? 1 : -1; amigo.ate = agora() + 200;
      setTimeout(() => { fimAmigo(); setModo('dormindo', 16000 + Math.random() * 9000); petCoracoes(el, 3); if (cfg.som && Math.random() < 0.5) petEfeito('dormir', { vol: 0.6 }); if (!J.dormindo) o.convite('soneca', api); }, 0);
    });
    if (tipo === 'pulaSapo') {
      amigo = { tipo, com: o, ate: agora() + 8000, id: ++PET_sessao }; const sid = amigo.id;
      if (!o.convite('espera', api, 8000)) { amigo = null; return false; }
      const J0 = o.info(), lado = J0.cx >= centro() ? 1 : -1, fimX = Math.max(0, Math.min(maxX(), J0.cx + lado * J0.w * 1.6 - W() / 2));
      let pulou = false;
      if (cfg.som) petEfeito('pulo', { vol: 0.6 });
      const fimPulo = () => setTimeout(() => { if (amigo?.id === sid) { fimAmigo(); comemorar(); if (Math.random() < 0.5) o.convite('perseguir', api, 1); } }, pulo ? 500 : 0);
      irPara(x, 0, { correr: true, aoChegar: fimPulo, dinamico: () => {
        if (!amigo) return null; const J = o.info();
        if (!pulou && Math.abs(J.cx - centro()) < (W() + J.w) * 0.62) { pulou = true; pulo = true; vy = 700; o.convite('abaixa', api); if (cfg.som) petTocar('pulaSapo'); }
        if (Math.abs(fimX - x) < 3 && !pulo) { fimPulo(); return null; }
        return { x: fimX, y: 0 };
      } });
      return true;
    }
    return false;
  }
  // Pegou o amigo no pega-pega: festa e, às vezes, trocam de papel.
  function pegou(o, rodada) {
    if (!amigo || amigo.tipo !== 'pega') return;
    amigo = null; parar(1800); virarPara(o.info());
    if (cfg.som) petTocar(Math.random() < 0.5 ? 'pegaPega' : 'boop');
    balao(null, ['Peguei!', 'Tá com você!', 'Achei!'][Math.floor(Math.random() * 3)], 1500); petCoracoes(el, 3);
    o.convite('pego', api);
    if (rodada < 3 && Math.random() < 0.75) setTimeout(() => o.convite('perseguir', api, rodada + 1), 1100);
  }
  // Resposta quando o outro bichinho chama para brincar.
  function convite(tipo, de, arg) {
    if (el.classList.contains('canta') && tipo !== 'cancela' && tipo !== 'solta') return false;
    if (!ativo) return false;
    const I = de.info(), s0 = amigo;
    if (tipo === 'solta') { if (amigo && amigo.com === de && amigo.tipo !== 'acompanhar') { const din = alvo?.dinamico; amigo = null; el.classList.remove('na-briga'); if (din) { alvo = null; parar(1500); } } return true; }
    if (tipo === 'cancela') { if (amigo && amigo.com === de) { amigo = null; el.classList.remove('na-briga'); if (alvo?.dinamico) alvo = null; parar(1500); } return true; }
    if (tipo === 'susto') { if (segurado || caindo) return false; sustoAte = agora() + 2000; alvo = null; v = 0; gesto('assusta'); if (cfg.som) petEfeito('susto', { vol: 0.8 }); if (!voa()) { pulo = true; vy = 380; } return true; }
    if (tipo === 'vem') { if (segurado || caindo || jogo || amigo || !cfg.andar) return false; const px = arg + (Math.random() < 0.5 ? -1 : 1) * (W() * 0.9 + Math.random() * 40); setTimeout(() => irPara(px - W() / 2, 0, { correr: Math.abs(px - centro()) > 300, aoChegar: () => { virarPara(de.info()); animarParado('chamado'); } }), 250 + Math.random() * 400); return true; }
    if (tipo === 'acompanhar') {
      if (segurado || caindo || jogo || !cfg.andar) return false; if (amigo) fimAmigo(true);
      amigo = { tipo: 'acompanhar', com: de, ate: agora() + 60000, retomar: () => {
        const J = de.info(); if (!J.jogo || !J.ativo) { fimAmigo(); animarParado(null); return; }
        const tx = Math.max(0, Math.min(maxX(), J.cx - W() / 2 - (J.dir || 1) * J.w * 0.95));
        if (Math.abs(tx - x) > 40) irPara(tx, 0, { correr: Math.abs(tx - x) > 140 }); else if (modo === 'parado') dir = J.cx >= centro() ? 1 : -1;
      } };
      return true;
    }
    if (tipo === 'perseguir') { if (!info().livre) return false; return brincarCom(de, 'pega', { rodada: arg || 1 }); }
    if (tipo === 'pego') { if (amigo?.com === de) amigo = null; alvo = null; v = 0; parar(1600); virarPara(I); gesto('assusta'); if (cfg.som && Math.random() < 0.6) petSom(cfg.tipo); return true; }
    if (tipo === 'cheirado') { setTimeout(() => { if (!s0 || amigo !== s0) return; virarPara(de.info()); if (Math.random() < 0.6) gesto(cfg.tipo === 'cachorro' ? 'abana' : 'olha'); else animarParado('cafune'); }, 500); return true; }
    if (tipo === 'cutucado') { if (amigo?.com !== de) return false; virarPara(I); gesto('saltinho'); if (cfg.som && Math.random() < 0.5) petEfeito('susto', { vol: 0.6 }); setTimeout(() => { if (s0 && amigo === s0) { amigo = null; parar(1200); } }, 900); return true; }
    if (tipo === 'carinho') { virarPara(I); petCoracoes(el, 5); setTimeout(() => { if (s0 && amigo === s0) { amigo = null; } animarParado('cafune'); }, 200); mais('a', 6); return true; }
    if (tipo === 'abaixa') { gesto('agacha'); setTimeout(() => { if (s0 && amigo === s0) { amigo = null; parar(1500); virarPara(de.info()); } }, 1300); return true; }
    if (tipo === 'soneca') { if (segurado || caindo || jogo || modo === 'dormindo' || !(humorAtual === 'sonolento' || energia < 60 || Math.random() < 0.5)) return false; alvo = null; v = 0; virarPara(I); setModo('dormindo', 14000 + Math.random() * 8000); return true; }
    if (tipo === 'lutinha') { virarPara(I); alvo = null; v = 0; setModo('lutinha', arg); el.classList.add('na-briga'); setTimeout(() => { el.classList.remove('na-briga'); if (s0 && amigo === s0) amigo = null; if (Math.random() < 0.5) animarParado('cafune'); else comemorar(); }, arg); return true; }
    if (tipo === 'conversa') {
      virarPara(I); alvo = null; v = 0; setModo('parado', arg);
      [850, 2550, 4250].forEach((t) => setTimeout(() => { if (!s0 || amigo !== s0) return; balao(null, ['!', '?', '♪', '♥', 'Hm!', '!!'][Math.floor(Math.random() * 6)], 1200); if (cfg.som) petSom(cfg.tipo); }, t));
      setTimeout(() => { if (s0 && amigo === s0) amigo = null; }, arg); return true;
    }
    // fugir e espera precisam de um bichinho livre
    const I2 = info();
    if (!I2.livre && !(tipo === 'espera' && I2.dormindo)) return false;
    if (tipo === 'espera') { amigo = { tipo: 'espera', com: de, ate: agora() + arg }; alvo = null; v = 0; if (modo !== 'dormindo') setModo('parado', arg); return true; }
    if (tipo === 'fugir') {
      amigo = { tipo: 'fugir', com: de, ate: agora() + arg }; if (modo === 'dormindo') setModo('parado');
      if (cfg.som && Math.random() < 0.6) setTimeout(() => petSom(cfg.tipo), 200);
      let alvoX = null;
      irPara(x, 0, { correr: true, dinamico: () => {
        if (!amigo || amigo.tipo !== 'fugir') return null;
        const J = de.info(), L = maxX(), lado = J.cx < centro() ? 1 : -1;
        if (alvoX == null || Math.abs(alvoX - x) < 40) alvoX = lado > 0 ? L * (0.75 + Math.random() * 0.25) : L * Math.random() * 0.25;
        const encurralado = (x > L - 24 || x < 24) && Math.abs(J.cx - centro()) < W() * 1.5;
        if (encurralado && !pulo && !voa() && Math.random() < 0.5) { pulo = true; vy = 720; alvoX = lado > 0 ? J.x - W() * 1.3 : J.x + J.w * 1.3; if (cfg.som) petEfeito('pulo', { vol: 0.6 }); }
        return { x: alvoX, y: voa() ? 60 + Math.random() * 40 : 0 };
      } });
      return true;
    }
    return false;
  }
  // Os dois se olham, não ficam um em cima do outro e se assustam quando o outro é jogado.
  function convivio(dt) {
    const os = outros(); if (!os.length) return;
    for (const o of os) {
      const I = o.info();
      if (I.seg || I.caindo) { olhar = { x: I.cx, y: fundo() - chaoY() - I.y - H() * 0.5, t: agora() }; continue; }
      if (alvo || amigo || modo !== 'parado' || segurado || pulo || !I.ativo || I.amigo || I.modo !== 'parado' || PET_MUNDOS.indexOf(api) < PET_MUNDOS.indexOf(o)) continue;
      if (Math.abs(I.cx - centro()) < (W() + I.w) * 0.3 && Math.abs(I.y - y) < 20) {
        sobreposto += dt;
        if (sobreposto > 1.2 && cfg.andar) { sobreposto = 0; const lado = centro() >= I.cx ? 1 : -1; let nx = x + lado * (W() * 0.8 + Math.random() * 40); if (nx < 0 || nx > maxX()) nx = x - lado * (W() * 0.8 + 40); irPara(nx, 0); }
      } else sobreposto = 0;
    }
  }

  // ----- API -----
  if (!raf) raf = requestAnimationFrame(passo);
  window.addEventListener('resize', () => { chaveItens = ''; desenharItens(); medAte = 0; });
  window.visualViewport?.addEventListener('resize', () => { medAte = 0; });
  window.addEventListener('scroll', () => { medAte = 0; }, { passive: true });
  const api = {
    info, convite,
    brincarCom(tipo) { const o = outros()[0]; if (o && ativo) { if (amigo) fimAmigo(true); if (jogo) fimJogo(); if (amigo) fimAmigo(true); return brincarCom(o, tipo); } return false; },
    atualizar(novo, visivel) {
      const tipoAntes = cfg.tipo; cfg = { ...PET_PADRAO, ...novo };
      ativo = !!visivel; el.hidden = !ativo; if (!segundo) { chao.hidden = !ativo; frenteEl.hidden = !ativo; piso.hidden = !ativo; }
      if (!ativo) { if (jogo) fimJogo(); if (amigo) fimAmigo(true); return; }
      if (tipoAntes !== cfg.tipo) { y = 0; alvo = null; parar(800); }
      desenhar(); desenharItens(); medAte = 0;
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
    brincar(k) { if (jogo) fimJogo(); if (amigo) fimAmigo(true); ({ bola, cacar, bolhas })[k]?.(); },
    // Para no lugar e canta (Natal): fica de frente, balança e abre a boca no ritmo.
    cantar(ms) {
      if (!ativo || segurado || caindo) return false;
      if (jogo) fimJogo(); if (amigo) fimAmigo(true);
      alvo = null; v = 0; setModo('parado', ms); el.classList.add('canta'); clearTimeout(api.cantaT);
      api.cantaT = setTimeout(() => el.classList.remove('canta'), ms); return true;
    },
    letra(texto, ms = 2400) { if (ativo && !segurado) balao(null, texto, ms); },
    pararCanto() { clearTimeout(api.cantaT); el.classList.remove('canta'); if (modo === 'parado') setModo('parado', 400); },
    get el() { return el; }, get tipo() { return cfg.tipo; }, get ativo() { return ativo; },
    arrumar(sim) { editando = sim; chaveItens = ''; desenharItens(); },
    get editando() { return editando; },
  };
  PET_MUNDOS.push(api);
  return api;
}
