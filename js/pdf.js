import { DEFAULT_SETTINGS, holidayName, parseISO, fmtH, fmtBRL, catById, entryMinutes, rangeSummary, toISO } from './calc.js';

// Gerador de PDF mínimo (sem bibliotecas): fontes Times embutidas no leitor de PDF, A4, texto e linhas.
const PW = 595.28, PH = 841.89;
const WIN = { '–': 0x96, '—': 0x97, '•': 0x95, '…': 0x85, '‘': 0x91, '’': 0x92, '“': 0x93, '”': 0x94, '€': 0x80, '−': 0x2d };
function enc(s) {
  let o = '';
  for (const ch of String(s ?? '')) {
    const c = ch.codePointAt(0);
    const b = WIN[ch] ?? (c < 128 || (c >= 160 && c < 256) ? c : 0x3f);
    const k = String.fromCharCode(b);
    o += k === '(' || k === ')' || k === '\\' ? '\\' + k : k;
  }
  return o;
}
let ctx = null;
function measure(s, size, font) {
  try {
    ctx ||= document.createElement('canvas').getContext('2d');
    ctx.font = `${font === 'B' ? 'bold ' : font === 'I' ? 'italic ' : ''}${size}px "Times New Roman", Times, "Liberation Serif", serif`;
    return ctx.measureText(String(s)).width;
  } catch { return String(s).length * size * (font === 'B' ? 0.52 : 0.47); }
}
const rgb = (h) => [1, 3, 5].map((i) => (parseInt(h.slice(i, i + 2), 16) / 255).toFixed(3)).join(' ');
const INK = '#1e1a29', MUTED = '#625a72', LINE = '#ddd6ea', ACCENT = '#5b3db0', EXTRA = '#a8326a', SOFT = '#f4f1fa';

class Doc {
  constructor() { this.pages = []; this.add(); }
  add() { this.ops = []; this.pages.push(this.ops); }
  text(x, y, s, { size = 10, font = 'R', color = INK, align = 'left', max } = {}) {
    s = String(s ?? '');
    if (max) while (s.length > 1 && measure(s, size, font) > max) s = s.slice(0, -2) + '…';
    const w = measure(s, size, font), xx = align === 'right' ? x - w : align === 'center' ? x - w / 2 : x;
    this.ops.push(`BT /F${font} ${size} Tf ${rgb(color)} rg ${xx.toFixed(2)} ${(PH - y).toFixed(2)} Td (${enc(s)}) Tj ET`);
  }
  line(x1, y1, x2, y2, { w = 0.5, color = LINE } = {}) {
    this.ops.push(`${w} w ${rgb(color)} RG ${x1.toFixed(2)} ${(PH - y1).toFixed(2)} m ${x2.toFixed(2)} ${(PH - y2).toFixed(2)} l S`);
  }
  rect(x, y, w, h, color) { this.ops.push(`${rgb(color)} rg ${x.toFixed(2)} ${(PH - y - h).toFixed(2)} ${w.toFixed(2)} ${h.toFixed(2)} re f`); }
  bytes() {
    const objs = [];
    objs[1] = '<< /Type /Catalog /Pages 2 0 R >>';
    const fonts = { R: 'Times-Roman', B: 'Times-Bold', I: 'Times-Italic' };
    let n = 3; const fref = {};
    for (const [k, f] of Object.entries(fonts)) { fref[k] = n; objs[n++] = `<< /Type /Font /Subtype /Type1 /BaseFont /${f} /Encoding /WinAnsiEncoding >>`; }
    const kids = [];
    for (const ops of this.pages) {
      const stream = ops.join('\n');
      objs[n] = `<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`;
      objs[n + 1] = `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${PW} ${PH}] /Contents ${n} 0 R /Resources << /Font << ${Object.entries(fref).map(([k, r]) => `/F${k} ${r} 0 R`).join(' ')} >> >> >>`;
      kids.push(n + 1); n += 2;
    }
    objs[2] = `<< /Type /Pages /Kids [${kids.map((k) => `${k} 0 R`).join(' ')}] /Count ${kids.length} >>`;
    let out = '%PDF-1.4\n%\xe2\xe3\xcf\xd3\n'; const off = [];
    for (let i = 1; i < objs.length; i++) { off[i] = out.length; out += `${i} 0 obj\n${objs[i]}\nendobj\n`; }
    const xref = out.length;
    out += `xref\n0 ${objs.length}\n0000000000 65535 f \n` + off.slice(1).map((o) => `${String(o).padStart(10, '0')} 00000 n \n`).join('');
    out += `trailer\n<< /Size ${objs.length} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`;
    const b = new Uint8Array(out.length); for (let i = 0; i < out.length; i++) b[i] = out.charCodeAt(i) & 255;
    return b;
  }
}

const P_MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
const P_DIAS = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'];
const pbr = (iso) => iso.split('-').reverse().join('/');
const P_OK = '#2e7a52';
const pSituacao = (e) => (e.reivindicado ? `Sim, em ${pbr(e.reivindicado).slice(0, 5)}` : 'Pendente');
const sinal = (m) => (m > 0 ? '+' : m < 0 ? '-' : '') + fmtH(Math.abs(m));

// Relatório do período em PDF: resumo, horas por mês, por atividade, por dia (com início e fim) e todos os registros.
export function reportPDF(entries, ini, fim, settings = DEFAULT_SETTINGS, titulo = '', hoje = toISO(new Date())) {
  const s = { ...DEFAULT_SETTINGS, ...settings }, r = rangeSummary(entries, ini, fim, s, hoje);
  const d = new Doc(), M = 48, R = PW - M, BOTTOM = PH - 56;
  let y = 56;
  // cabeçalho
  d.text(M, y, 'Minhas Horas', { size: 10, font: 'I', color: MUTED });
  d.text(R, y, `gerado em ${pbr(hoje)}`, { size: 9, color: MUTED, align: 'right' });
  y += 30; d.text(M, y, s.controleJornada ? 'Relatório de horas' : 'Relatório de horas extras', { size: 24, font: 'B' });
  y += 20; d.text(M, y, `${titulo || ''}  ·  ${pbr(ini)} a ${pbr(fim)}`, { size: 12, color: ACCENT });
  if (s.nome) { y += 18; d.text(M, y, 'Responsável: ', { size: 11, color: MUTED }); d.text(M + measure('Responsável: ', 11, 'R'), y, s.nome, { size: 11, font: 'B' }); }
  y += 22;
  // resumo
  const cj = !!s.controleJornada;
  const cards = !cj ? [['Horas extras', fmtH(r.extraMin), `${r.list.length} registros`], ['Em dias úteis', fmtH(r.extraUtilMin), 'segunda a sexta'],
    ['Em folgas e feriados', fmtH(r.extraFolgaMin), 'fins de semana e feriados'], ['Dias com registro', String(r.diasTrabalhados), '']] : [['Horas trabalhadas', fmtH(r.totalMin), `de ${fmtH(r.esperadoMin)} previstas`], ['Horas extras', fmtH(r.extraMin), `${fmtH(r.extraFolgaMin)} em folgas e feriados`],
    ['Saldo até hoje', sinal(r.saldoMin), 'trabalhado menos previsto'], ['Dias trabalhados', String(r.diasTrabalhados), `${r.list.length} registros`]];
  if (r.valorExtra) cards.push(['Valor das extras', fmtBRL(r.valorExtra), `${s.pctHE}% úteis · ${s.pctHEFolga}% folgas`]);
  const cw = (R - M) / cards.length;
  d.rect(M, y, R - M, 62, SOFT);
  cards.forEach(([l, v, sub], i) => { const x = M + i * cw + 12;
    if (i) d.line(M + i * cw, y + 10, M + i * cw, y + 52);
    d.text(x, y + 17, l, { size: 8.5, color: MUTED, max: cw - 18 });
    d.text(x, y + 38, v, { size: cards.length > 4 ? 15 : 18, color: i === (cj ? 1 : 0) ? EXTRA : INK, max: cw - 18 });
    d.text(x, y + 52, sub, { size: 8, color: MUTED, max: cw - 18 }); });
  y += 62;
  // reivindicação das horas extras
  if (r.extraMin || r.nReiv) {
    y += 18;
    const partes = [['reivindicadas ', fmtH(r.reivMin), P_OK], ['   ·   pendentes ', fmtH(r.pendMin), r.pendMin ? EXTRA : INK]];
    let x = M; d.text(x, y, 'Reivindicação das horas extras:  ', { size: 10, font: 'B' }); x += measure('Reivindicação das horas extras:  ', 10, 'B');
    for (const [l, v, c] of partes) { d.text(x, y, l, { size: 10, color: MUTED }); x += measure(l, 10, 'R'); d.text(x, y, v, { size: 10, font: 'B', color: c }); x += measure(v, 10, 'B'); }
  }
  y += 24;

  function section(t) { if (y > BOTTOM - 70) { d.add(); y = 56; } d.text(M, y, t, { size: 13, font: 'B' }); y += 8; }
  function table(cols, rows, { total } = {}) {
    const xs = []; let x = M; const sumW = cols.reduce((a, c) => a + c.w, 0);
    cols.forEach((c, i) => { c.ww = (c.w / sumW) * (R - M); c.pad = i && cols[i - 1].a === 'r' && c.a !== 'r' ? 12 : 2; xs.push(x); x += c.ww; });
    const head = () => { y += 14; cols.forEach((c, i) => d.text(c.a === 'r' ? xs[i] + c.ww - 2 : xs[i] + c.pad, y, c.t, { size: 8, color: MUTED, align: c.a === 'r' ? 'right' : 'left', max: c.ww - 4 }));
      y += 5; d.line(M, y, R, y, { w: 0.8, color: INK }); };
    head();
    const all = total ? [...rows, { cells: total, bold: true }] : rows;
    for (const row of all) {
      const cells = row.cells || row;
      if (y + 17 > BOTTOM) { d.add(); y = 56; head(); }
      y += 15;
      if (row.bold) { d.rect(M, y - 11, R - M, 16, SOFT); }
      cells.forEach((v, i) => { const c = cols[i];
        d.text(c.a === 'r' ? xs[i] + c.ww - 2 : xs[i] + c.pad, y, v, { size: 9.5, font: row.bold ? 'B' : 'R', color: c.color?.(v) || INK, align: c.a === 'r' ? 'right' : 'left', max: c.ww - 6 }); });
      y += 5; d.line(M, y, R, y);
    }
    y += 26;
  }
  const xcol = (v) => (v && v !== '—' ? EXTRA : MUTED);

  // por mês
  const meses = Object.entries(r.meses);
  if (meses.length && !cj) {
    section('Horas extras por mês');
    table([{ t: 'Mês', w: 3 }, { t: 'Dias', w: 1.2, a: 'r' }, { t: 'Dias úteis', w: 1.5, a: 'r' }, { t: 'Folgas e feriados', w: 1.8, a: 'r' }, { t: 'Horas extras', w: 1.6, a: 'r' }, { t: 'Pendentes', w: 1.4, a: 'r', color: xcol }],
      meses.map(([mk, m]) => { const ut = Object.entries(r.dias).filter(([k, d]) => k.startsWith(mk) && !d.folga).reduce((a, [, d]) => a + d.total, 0);
        return [`${P_MESES[Number(mk.slice(5)) - 1]} de ${mk.slice(0, 4)}`, String(m.dias), fmtH(ut), fmtH(m.totalMin - ut), fmtH(m.totalMin), m.extraMin - m.reivMin ? fmtH(m.extraMin - m.reivMin) : '—']; }),
      { total: ['Total do período', String(r.diasTrabalhados), fmtH(r.extraUtilMin), fmtH(r.extraFolgaMin), fmtH(r.extraMin), r.pendMin ? fmtH(r.pendMin) : '—'] });
  } else if (meses.length) {
    section('Horas por mês');
    table([{ t: 'Mês', w: 3 }, { t: 'Dias trab.', w: 1.3, a: 'r' }, { t: 'Horas', w: 1.5, a: 'r' }, { t: 'Previsto', w: 1.5, a: 'r' }, { t: 'Extra', w: 1.5, a: 'r', color: xcol }, { t: 'Pendentes', w: 1.4, a: 'r', color: xcol }],
      meses.map(([mk, m]) => [`${P_MESES[Number(mk.slice(5)) - 1]} de ${mk.slice(0, 4)}`, String(m.dias), fmtH(m.totalMin), fmtH(m.esperadoMin), m.extraMin ? '+' + fmtH(m.extraMin) : '—', m.extraMin - m.reivMin ? fmtH(m.extraMin - m.reivMin) : '—']),
      { total: ['Total do período', String(r.diasTrabalhados), fmtH(r.totalMin), fmtH(r.esperadoMin), r.extraMin ? '+' + fmtH(r.extraMin) : '—', r.pendMin ? fmtH(r.pendMin) : '—'] });
  }
  // por atividade
  if (r.list.length) {
    const pa = {};
    for (const e of r.list) { const k = e.categoriaId || ''; (pa[k] ||= { n: 0, m: 0 }); pa[k].n++; pa[k].m += entryMinutes(e); }
    section('Horas por atividade');
    table([{ t: 'Atividade', w: 4 }, { t: 'Registros', w: 1.3, a: 'r' }, { t: 'Horas', w: 1.5, a: 'r' }, { t: '% do período', w: 1.5, a: 'r' }],
      Object.entries(pa).sort((a, b) => b[1].m - a[1].m).map(([k, v]) => [catById(s, k)?.nome || 'Sem atividade', String(v.n), fmtH(v.m), `${Math.round((v.m / (r.totalMin || 1)) * 100)}%`]));
  }
  // por dia
  const dias = Object.entries(r.dias);
  section('Horas por dia');
  if (dias.length && !cj) {
    table([{ t: 'Data', w: 1.6 }, { t: 'Dia', w: 0.9 }, { t: 'Início', w: 1.1, a: 'r' }, { t: 'Fim', w: 1.1, a: 'r' }, { t: 'Tipo', w: 2.2 }, { t: 'Horas extras', w: 1.4, a: 'r' }],
      dias.map(([iso, v]) => { const is = v.entries.map((e) => e.inicio).sort(), fs = v.entries.map((e) => e.fim).sort();
        return [pbr(iso), P_DIAS[parseISO(iso).getDay()], is[0], fs.at(-1), holidayName(iso, s) ? `Feriado (${holidayName(iso, s)})` : v.folga ? 'Folga' : 'Dia útil', fmtH(v.total)]; }),
      { total: ['Total', '', '', '', '', fmtH(r.totalMin)] });
  } else if (dias.length) {
    table([{ t: 'Data', w: 1.6 }, { t: 'Dia', w: 0.9 }, { t: 'Início', w: 1.1, a: 'r' }, { t: 'Fim', w: 1.1, a: 'r' }, { t: 'Horas', w: 1.2, a: 'r' }, { t: 'Previsto', w: 1.2, a: 'r' }, { t: 'Extra', w: 1.2, a: 'r', color: xcol }],
      dias.map(([iso, v]) => { const is = v.entries.map((e) => e.inicio).sort(), fs = v.entries.map((e) => e.fim).sort();
        return [pbr(iso), P_DIAS[parseISO(iso).getDay()], is[0], fs.at(-1), fmtH(v.total), fmtH(v.esperado), v.extra ? '+' + fmtH(v.extra) : '—']; }),
      { total: ['Total', '', '', '', fmtH(r.totalMin), fmtH(r.esperadoMin), r.extraMin ? '+' + fmtH(r.extraMin) : '—'] });
  } else { y += 16; d.text(M, y, 'Nenhum registro neste período.', { size: 10, font: 'I', color: MUTED }); y += 26; }
  // registros
  if (r.list.length) {
    section('Registros');
    table([{ t: 'Data', w: 1.5 }, { t: 'Início', w: 0.9, a: 'r' }, { t: 'Fim', w: 0.9, a: 'r' }, { t: 'Pausa', w: 0.9, a: 'r' }, { t: 'Atividade', w: 2 }, { t: 'Descrição', w: 2.9 }, { t: 'Horas', w: 1, a: 'r' }, { t: 'Reivindicada', w: 1.9, color: (v) => (v === 'Pendente' ? EXTRA : P_OK) }],
      r.list.map((e) => [pbr(e.data), e.inicio, e.fim, e.pausaMin ? fmtH(e.pausaMin) : '—', catById(s, e.categoriaId)?.nome || '—', e.descricao || '—', fmtH(entryMinutes(e)), pSituacao(e)]));
  }
  // rodapé em todas as páginas
  const n = d.pages.length;
  d.pages.forEach((ops, i) => { d.ops = ops;
    d.line(M, PH - 38, R, PH - 38);
    d.text(M, PH - 26, `Minhas Horas · ${s.nome ? s.nome + ' · ' : ''}${titulo || `${pbr(ini)} a ${pbr(fim)}`}`, { size: 8, color: MUTED });
    d.text(R, PH - 26, `Página ${i + 1} de ${n}`, { size: 8, color: MUTED, align: 'right' }); });
  return d.bytes();
}
