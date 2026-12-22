// Regras de cálculo de horas. Funções puras (sem DOM), testáveis em Node.
// MODELO: registros de tempo (início/fim/pausa) por atividade ou cliente.
//  - Jornada esperada: períodos de trabalho (início–fim) em dias da semana escolhidos
//    (padrão seg–sex 08:00–12:00 e 13:00–17:00 = 8h). Feriados = 0h.
//  - Hora extra do dia = o que passar da jornada daquele dia. Em dia sem jornada (fim de semana/feriado), tudo é extra.
//  - Saldo (banco de horas) = horas trabalhadas − horas esperadas até hoje (pode ficar negativo).
//  - "Hora extra gera valor?" é opcional: se sim, valor = horas extras × valor-hora × (1 + %).
//    % separado para dias úteis e para fins de semana/feriados.

export const DEFAULT_SETTINGS = {
  // períodos de trabalho; dias: 0=dom … 6=sáb
  turnos: [
    { dias: [1, 2, 3, 4, 5], inicio: '08:00', fim: '12:00' },
    { dias: [1, 2, 3, 4, 5], inicio: '13:00', fim: '17:00' },
  ],
  // false = só horas extras (todo tempo registrado é extra); true = controla também a jornada regular
  controleJornada: false,
  nome: '', // nome de quem faz as horas (aparece na tela e no relatório)
  heRemunerada: false,
  pctHE: 50,
  pctHEFolga: 100,
  valorHora: 0,
  feriadosExtras: [],
  categorias: [],
  statusMes: {}, // { 'AAAA-MM': 'pendente' | 'paga' | 'compensada' }
};

const pad = (n) => String(n).padStart(2, '0');
export const toISO = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const parseISO = (s) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
export const hm2min = (s) => { const [h, m] = (s || '0:0').split(':').map(Number); return h * 60 + (m || 0); };
export const fmtH = (min) => {
  min = Math.round(Number(min) || 0); // arredonda antes do sinal: -0,4 min vira "0h00", não "-0h00"
  const sign = min < 0 ? '-' : '';
  min = Math.abs(min);
  return `${sign}${Math.floor(min / 60)}h${pad(min % 60)}`;
};
export const fmtBRL = (v) => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
export const monthKey = (y, m) => `${y}-${pad(m + 1)}`;

function easter(y) {
  const a = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), e = b % 4;
  const f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31), day = ((h + l - 7 * m + 114) % 31) + 1;
  return new Date(y, month - 1, day);
}
const holidayCache = new Map();
// Feriados nacionais (Lei 662/1949, Lei 6.802/1980, Lei 14.759/2023) + Sexta-feira Santa.
export function nationalHolidays(y) {
  if (holidayCache.has(y)) return holidayCache.get(y);
  const map = new Map([
    [`${y}-01-01`, 'Confraternização Universal'], [`${y}-04-21`, 'Tiradentes'], [`${y}-05-01`, 'Dia do Trabalho'],
    [`${y}-09-07`, 'Independência'], [`${y}-10-12`, 'N. Sra. Aparecida'], [`${y}-11-02`, 'Finados'],
    [`${y}-11-15`, 'Proclamação da República'], [`${y}-11-20`, 'Consciência Negra'], [`${y}-12-25`, 'Natal'],
  ]);
  const e = easter(y); const sexta = new Date(e); sexta.setDate(e.getDate() - 2);
  map.set(toISO(sexta), 'Sexta-feira Santa');
  holidayCache.set(y, map);
  return map;
}
export function holidayName(iso, settings) {
  const n = nationalHolidays(Number(iso.slice(0, 4))).get(iso);
  if (n) return n;
  if ((settings?.feriadosExtras || []).includes(iso)) return 'Feriado (configurado)';
  return null;
}

// Minutos líquidos de um registro (vira a meia-noite se fim < início; conta no dia de início).
export function entryMinutes(e) {
  if (e.minutos != null) return Math.max(0, Math.round(Number(e.minutos) || 0)); // total lançado de um período
  const ini = hm2min(e.inicio); let fim = hm2min(e.fim);
  if (fim < ini) fim += 1440; // fim igual ao início = 0 minutos
  return Math.max(0, fim - ini - (Number(e.pausaMin) || 0));
}

// Registro marcado como "reivindicado" (já cobrado/solicitado). Guarda a data da marcação (AAAA-MM-DD).
// Registros antigos não têm o campo = pendentes.
export const reivindicado = (e) => !!e?.reivindicado;

export const spanMin = (ini, fim) => { const a = hm2min(ini); let b = hm2min(fim); if (b < a) b += 1440; return b - a; };
// Períodos de trabalho previstos para um dia da semana (0=dom … 6=sáb), em ordem.
export function turnosDoDia(dow, settings = DEFAULT_SETTINGS) {
  const s = { ...DEFAULT_SETTINGS, ...settings };
  return (s.turnos || []).filter((t) => (t.dias || []).includes(dow) && t.inicio && t.fim).sort((a, b) => a.inicio.localeCompare(b.inicio));
}
export const expectedDow = (dow, settings) => turnosDoDia(dow, settings).reduce((a, t) => a + spanMin(t.inicio, t.fim), 0);
export function expectedMin(iso, settings = DEFAULT_SETTINGS) {
  if (holidayName(iso, settings)) return 0;
  return expectedDow(parseISO(iso).getDay(), settings);
}

export const catById = (settings, id) => (settings.categorias || []).find((c) => c.id === id) || null;

export function entriesInMonth(entries, y, m) {
  const pre = monthKey(y, m) + '-';
  return entries.filter((e) => e.data.startsWith(pre)).sort((a, b) => (a.data + a.inicio).localeCompare(b.data + b.inicio));
}

// Resumo de um dia.
export function daySummary(entries, iso, settings) {
  const total = entries.filter((e) => e.data === iso).reduce((a, e) => a + entryMinutes(e), 0);
  const base = expectedMin(iso, settings), esperado = settings.controleJornada ? base : 0;
  return { total, esperado, extra: Math.max(0, total - esperado), folga: base === 0 };
}

// Resumo do mês. `hoje` (ISO) limita o "esperado até hoje" para o saldo não ficar negativo por dias futuros.
export function monthSummary(entries, y, m, settings = DEFAULT_SETTINGS, hoje = toISO(new Date())) {
  const s = { ...DEFAULT_SETTINGS, ...settings };
  const list = entriesInMonth(entries, y, m);
  const nDias = new Date(y, m + 1, 0).getDate();
  const r = { totalMin: 0, esperadoMin: 0, esperadoAteHojeMin: 0, extraMin: 0, extraUtilMin: 0, extraFolgaMin: 0,
    saldoMin: 0, diasTrabalhados: 0, valorExtra: 0, porCategoria: {}, dias: {}, nRegistros: list.length };
  for (const e of list) {
    const k = e.categoriaId || '_sem';
    const pc = (r.porCategoria[k] ||= { totalMin: 0, n: 0 });
    pc.totalMin += entryMinutes(e); pc.n++;
  }
  for (let d = 1; d <= nDias; d++) {
    const iso = `${monthKey(y, m)}-${pad(d)}`;
    const ds = daySummary(list, iso, s);
    r.esperadoMin += ds.esperado;
    if (iso <= hoje) r.esperadoAteHojeMin += ds.esperado;
    if (!ds.total) continue;
    r.dias[iso] = ds; r.diasTrabalhados++;
    r.totalMin += ds.total; r.extraMin += ds.extra;
    if (ds.folga) r.extraFolgaMin += ds.extra; else r.extraUtilMin += ds.extra;
  }
  r.saldoMin = r.totalMin - r.esperadoAteHojeMin;
  if (s.heRemunerada && Number(s.valorHora) > 0) {
    const vh = Number(s.valorHora);
    r.valorExtra = (r.extraUtilMin / 60) * vh * (1 + s.pctHE / 100) + (r.extraFolgaMin / 60) * vh * (1 + s.pctHEFolga / 100);
  }
  r.status = s.statusMes?.[monthKey(y, m)] || 'pendente';
  return r;
}

// Lançamento de um total de horas num período (ex.: 100h entre janeiro e junho).
// Vira uma parte por mês, proporcional aos dias úteis de cada mês dentro do período,
// datada no primeiro dia útil daquele trecho. Sem dias úteis, divide pelos dias corridos.
export const ehUtil = (iso, settings) => { const w = parseISO(iso).getDay(); return w > 0 && w < 6 && !holidayName(iso, settings); };
export function partesPeriodo(e, settings) {
  const de = e.data, ate = e.ate && e.ate >= e.data ? e.ate : e.data, total = Math.max(0, Math.round(Number(e.minutos) || 0));
  const meses = [];
  for (let d = parseISO(de); toISO(d) <= ate; d.setDate(d.getDate() + 1)) {
    const iso = toISO(d), k = iso.slice(0, 7); let m = meses.at(-1);
    if (!m || m.k !== k) meses.push((m = { k, ini: iso, fim: iso, uteis: 0, dias: 0, primUtil: null }));
    m.fim = iso; m.dias++; if (ehUtil(iso, settings)) { m.uteis++; m.primUtil ||= iso; }
  }
  const porUtil = meses.some((m) => m.uteis), peso = (m) => (porUtil ? m.uteis : m.dias), soma = meses.reduce((a, m) => a + peso(m), 0) || 1;
  let usado = 0;
  return meses.filter((m) => peso(m) > 0).map((m, i, l) => {
    const min = i === l.length - 1 ? total - usado : Math.round((total * peso(m)) / soma); usado += min;
    return { ...m, data: (porUtil && m.primUtil) || m.ini, minutos: min };
  });
}
export function expandirPeriodos(entries, settings) {
  const out = [];
  for (const e of entries) {
    if (e.tipo !== 'periodo') { out.push(e); continue; }
    const ps = partesPeriodo(e, settings);
    ps.forEach((p, i) => out.push({ ...e, id: `${e.id}~${p.k}`, origem: e.id, de: e.data, data: p.data, minutos: p.minutos, inicio: '—', fim: '—', pausaMin: 0, parte: i + 1, partes: ps.length, trecho: [p.ini, p.fim] }));
  }
  return out;
}
// "100", "100,5", "100:30", "100h30", "2h" → minutos
export function horasParaMin(txt) {
  const t = String(txt || '').trim().toLowerCase().replace(/\s+/g, '');
  let m = t.match(/^(\d+)m(?:in)?$/); if (m) return Number(m[1]); // "90min" ou "45m" = minutos (antes virava 90 horas)
  m = t.match(/^(\d+)(?:[:h](\d{1,2})?)?(?:m(?:in)?)?$/); if (m) return Number(m[1]) * 60 + Number(m[2] || 0);
  m = t.match(/^(\d+)[.,](\d+)h?$/); if (m) return Math.round(Number(`${m[1]}.${m[2]}`) * 60);
  return 0;
}

// Descrições já usadas, da mais recente para a mais antiga, sem repetir (sugestões ao digitar).
export function descricoesRecentes(entries, max = 30) {
  const vistas = new Map();
  for (const e of [...entries].sort((a, b) => (b.data + b.inicio).localeCompare(a.data + a.inicio))) {
    const d = (e.descricao || '').trim(), k = d.toLowerCase();
    if (d && !vistas.has(k)) { vistas.set(k, { descricao: d, categoriaId: e.categoriaId || '' }); if (vistas.size >= max) break; }
  }
  return [...vistas.values()];
}
// Identifica um registro pelo conteúdo, para não importar duas vezes a mesma linha.
export const chaveRegistro = (e) => [e.data, e.tipo === 'periodo' ? `${e.ate}|${e.minutos}` : `${e.inicio}|${e.fim}|${Number(e.pausaMin) || 0}`, (e.descricao || '').trim().toLowerCase(), e.categoriaId || ''].join('|');

export function overlaps(a, b) {
  if (a.minutos != null || b.minutos != null) return false;
  const abs = (e) => { const d0 = parseISO(e.data).getTime() / 60000; const i = d0 + hm2min(e.inicio);
    let f = d0 + hm2min(e.fim); if (f < i) f += 1440; return [i, f]; };
  const [ai, af] = abs(a), [bi, bf] = abs(b);
  return ai < bf && bi < af;
}

// CSV (separador ';', abre direto no Excel em PT-BR)
export const CSV_HEADER = ['data', 'inicio', 'fim', 'pausa_min', 'atividade', 'descricao', 'horas', 'reivindicado_em', 'periodo_ate'];
export function toCSV(entries, settings) {
  const esc = (v) => { v = String(v ?? ''); return /[;"\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v; };
  const lines = [CSV_HEADER.join(';')];
  for (const e of entries) {
    lines.push([e.data.split('-').reverse().join('/'), e.inicio, e.fim, e.pausaMin || 0, catById(settings, e.categoriaId)?.nome || '',
      e.descricao || '', (entryMinutes(e) / 60).toFixed(2).replace('.', ','), e.reivindicado ? e.reivindicado.split('-').reverse().join('/') : '',
      e.tipo === 'periodo' ? (e.ate || e.data).split('-').reverse().join('/') : ''].map(esc).join(';'));
  }
  return lines.join('\r\n');
}
export function parseCSV(text) {
  const rows = []; let row = [], cur = '', q = false;
  const sep = text.split('\n')[0].includes(';') ? ';' : ',';
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) { if (c === '"' && text[i + 1] === '"') { cur += '"'; i++; } else if (c === '"') q = false; else cur += c; }
    else if (c === '"') q = true;
    else if (c === sep) { row.push(cur); cur = ''; }
    else if (c === '\n') { row.push(cur.replace(/\r$/, '')); rows.push(row); row = []; cur = ''; }
    else cur += c;
  }
  if (cur || row.length) { row.push(cur.replace(/\r$/, '')); rows.push(row); }
  return rows.filter((r) => r.some((x) => x.trim()));
}
export function normDate(s) {
  s = (s || '').trim();
  let y, mo, d;
  let m = s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{2}|\d{4})$/);
  if (m) [, d, mo, y] = m; else if ((m = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/))) [, y, mo, d] = m; else return null;
  if (y.length === 2) y = '20' + y;
  const iso = `${y}-${pad(mo)}-${pad(d)}`;
  return toISO(parseISO(iso)) === iso ? iso : null; // recusa datas que não existem (31/02, 00/13…)
}
export function normTime(s) {
  const m = (s || '').trim().match(/^(\d{1,2})[:hH](\d{2})?/);
  if (!m || +m[1] > 23 || +(m[2] || 0) > 59) return null;
  return `${pad(m[1])}:${m[2] || '00'}`;
}

// ---------- Períodos (semana / mês / ano) ----------
export const addDays = (iso, n) => { const d = parseISO(iso); d.setDate(d.getDate() + n); return toISO(d); };
// Intervalo [inicio, fim] (ISO) do período que contém `ref`. Semana começa na segunda.
export function periodRange(mode, ref) {
  const d = parseISO(ref);
  if (mode === 'semana') { const dow = (d.getDay() + 6) % 7; const ini = addDays(ref, -dow); return [ini, addDays(ini, 6)]; }
  if (mode === 'ano') return [`${d.getFullYear()}-01-01`, `${d.getFullYear()}-12-31`];
  return [toISO(new Date(d.getFullYear(), d.getMonth(), 1)), toISO(new Date(d.getFullYear(), d.getMonth() + 1, 0))];
}
export function shiftPeriod(mode, ref, dir) {
  const d = parseISO(ref);
  if (mode === 'semana') return addDays(ref, 7 * dir);
  if (mode === 'ano') return toISO(new Date(d.getFullYear() + dir, 0, 1));
  return toISO(new Date(d.getFullYear(), d.getMonth() + dir, 1));
}

// Resumo de um intervalo: totais, por dia e por mês. `hoje` limita o previsto usado no saldo.
export function rangeSummary(entries, ini, fim, settings = DEFAULT_SETTINGS, hoje = toISO(new Date())) {
  const s = { ...DEFAULT_SETTINGS, ...settings };
  // o saldo só conta a partir do primeiro registro (antes disso o app não era usado)
  const desde = entries.reduce((m, e) => (e.data < m ? e.data : m), '9999-12-31');
  const list = entries.filter((e) => e.data >= ini && e.data <= fim).sort((a, b) => (a.data + a.inicio).localeCompare(b.data + b.inicio));
  const byDay = {}; for (const e of list) (byDay[e.data] ||= []).push(e);
  const r = { list, totalMin: 0, esperadoMin: 0, esperadoAteHojeMin: 0, extraMin: 0, extraUtilMin: 0, extraFolgaMin: 0, saldoMin: 0,
    diasTrabalhados: 0, valorExtra: 0, dias: {}, meses: {}, reivMin: 0, pendMin: 0, nReiv: 0 };
  for (let iso = ini; iso <= fim; iso = addDays(iso, 1)) {
    const total = (byDay[iso] || []).reduce((a, e) => a + entryMinutes(e), 0);
    const base = expectedMin(iso, s), esperado = s.controleJornada ? base : 0, extra = Math.max(0, total - esperado);
    const mk = iso.slice(0, 7), m = (r.meses[mk] ||= { totalMin: 0, esperadoMin: 0, extraMin: 0, dias: 0, reivMin: 0 });
    r.esperadoMin += esperado; m.esperadoMin += esperado;
    if (iso <= hoje && iso >= desde) r.esperadoAteHojeMin += esperado;
    if (!total) continue;
    // parte da hora extra do dia já reivindicada = proporção do tempo dos registros marcados
    const totReiv = byDay[iso].filter(reivindicado).reduce((a, e) => a + entryMinutes(e), 0);
    const reiv = totReiv >= total ? extra : Math.round((extra * totReiv) / total);
    r.dias[iso] = { total, esperado, extra, reiv, folga: base === 0, entries: byDay[iso] };
    r.reivMin += reiv; m.reivMin += reiv;
    r.diasTrabalhados++; r.totalMin += total; r.extraMin += extra; m.totalMin += total; m.extraMin += extra; m.dias++;
    if (base === 0) r.extraFolgaMin += extra; else r.extraUtilMin += extra;
  }
  r.saldoMin = r.totalMin - r.esperadoAteHojeMin;
  r.pendMin = r.extraMin - r.reivMin; r.nReiv = list.filter(reivindicado).length;
  if (s.heRemunerada && Number(s.valorHora) > 0) {
    const vh = Number(s.valorHora);
    r.valorExtra = (r.extraUtilMin / 60) * vh * (1 + s.pctHE / 100) + (r.extraFolgaMin / 60) * vh * (1 + s.pctHEFolga / 100);
  }
  return r;
}

// Relatório para planilha: registros com início/fim, horas por dia, por mês e total do período.
export function reportCSV(entries, ini, fim, settings = DEFAULT_SETTINGS, titulo = '') {
  const s = { ...DEFAULT_SETTINGS, ...settings }, r = rangeSummary(entries, ini, fim, s, '9999-12-31');
  const esc = (v) => { v = String(v ?? ''); return /[;"\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v; };
  const hh = (m) => `${Math.floor(m / 60)}:${pad(m % 60)}`, dec = (m) => (m / 60).toFixed(2).replace('.', ',');
  const br = (iso) => iso.split('-').reverse().join('/');
  const DIAS = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];
  const MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
  const L = [], row = (...c) => L.push(c.map(esc).join(';'));
  row('Minhas Horas', titulo || `${br(ini)} a ${br(fim)}`); row('Período', `${br(ini)} a ${br(fim)}`); row('');
  row('REGISTROS'); row('Data', 'Dia', 'Início', 'Fim', 'Pausa (min)', 'Atividade', 'Descrição', 'Horas', 'Horas (decimal)');
  for (const e of r.list) { const m = entryMinutes(e);
    row(br(e.data), DIAS[parseISO(e.data).getDay()], e.inicio, e.fim, e.pausaMin || 0, catById(s, e.categoriaId)?.nome || '', e.descricao || '', hh(m), dec(m)); }
  row('');
  row('HORAS POR DIA'); row('Data', 'Dia', 'Primeiro início', 'Último fim', 'Horas', 'Previsto', 'Extra', 'Horas (decimal)');
  for (const [iso, d] of Object.entries(r.dias)) {
    const ini0 = d.entries.map((e) => e.inicio).sort()[0], fim0 = d.entries.map((e) => e.fim).sort().at(-1);
    row(br(iso), DIAS[parseISO(iso).getDay()], ini0, fim0, hh(d.total), hh(d.esperado), hh(d.extra), dec(d.total));
  }
  row('');
  row('HORAS POR MÊS'); row('Mês', 'Dias trabalhados', 'Horas', 'Previsto', 'Extra', 'Horas (decimal)');
  for (const [mk, m] of Object.entries(r.meses)) { const [y, mm] = mk.split('-').map(Number);
    row(`${MESES[mm - 1]}/${y}`, m.dias, hh(m.totalMin), hh(m.esperadoMin), hh(m.extraMin), dec(m.totalMin)); }
  row('');
  row('TOTAL DO PERÍODO'); row('Dias trabalhados', 'Horas', 'Previsto', 'Extra', 'Saldo', 'Horas (decimal)');
  row(r.diasTrabalhados, hh(r.totalMin), hh(r.esperadoMin), hh(r.extraMin), (r.totalMin - r.esperadoMin < 0 ? '-' : '') + hh(Math.abs(r.totalMin - r.esperadoMin)), dec(r.totalMin));
  if (r.valorExtra) row('Valor das horas extras', fmtBRL(r.valorExtra));
  return L.join('\r\n');
}
