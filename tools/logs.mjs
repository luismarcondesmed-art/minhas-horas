// Lê os logs técnicos do site (coleção "logs" do Firestore) e imprime um relatório para achar e corrigir problemas.
//
// Uso:
//   MH_LOGS_TOKEN=<refresh token da conta de leitura> node tools/logs.mjs [--dias=7] [--json] [--apagar-ate=AAAA-MM-DD]
//
// --dias        quantos dias para trás ler (padrão 7)
// --json        imprime os eventos crus em JSON em vez do relatório
// --apagar-ate  apaga os logs com data anterior a esse dia (faxina depois de corrigir)
//
// A conta de leitura é uma conta anônima do Firebase cujo uid está nas regras (firestore.rules, match /logs).
// O token NÃO fica no repositório. Atrás de proxy, rode com NODE_USE_ENV_PROXY=1.
const PROJETO = 'minhas-horas-pa0y';
const CHAVE = 'AIzaSyDADfiBhnIH44M_01OnYL6Oz6cch_a6NDQ';
const BASE = `https://firestore.googleapis.com/v1/projects/${PROJETO}/databases/(default)/documents`;

const args = Object.fromEntries(process.argv.slice(2).map((a) => { const [k, v] = a.replace(/^--/, '').split('='); return [k, v ?? true]; }));
const dias = Number(args.dias || 7);
const refresh = process.env.MH_LOGS_TOKEN;
if (!refresh) { console.error('Defina MH_LOGS_TOKEN com o refresh token da conta de leitura.'); process.exit(2); }

async function pedir(url, opts = {}) {
  const r = await fetch(url, opts);
  const txt = await r.text();
  if (!r.ok) throw new Error(`${r.status} ${url.split('?')[0]}\n${txt.slice(0, 800)}`);
  return txt ? JSON.parse(txt) : {};
}

const tok = await pedir(`https://securetoken.googleapis.com/v1/token?key=${CHAVE}`, {
  method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
  body: new URLSearchParams({ grant_type: 'refresh_token', refresh_token: refresh }),
});
const auth = { Authorization: `Bearer ${tok.id_token}`, 'Content-Type': 'application/json' };

const valor = (f) => f == null ? null : 'stringValue' in f ? f.stringValue : 'integerValue' in f ? Number(f.integerValue) : 'timestampValue' in f ? f.timestampValue : null;

async function ler(desde, ate) {
  const docs = []; let depois = null;
  for (;;) {
    const filtros = [{ fieldFilter: { field: { fieldPath: 'ts' }, op: 'GREATER_THAN_OR_EQUAL', value: { timestampValue: desde } } }];
    if (ate) filtros.push({ fieldFilter: { field: { fieldPath: 'ts' }, op: 'LESS_THAN', value: { timestampValue: ate } } });
    const q = { from: [{ collectionId: 'logs' }], where: { compositeFilter: { op: 'AND', filters: filtros } },
      orderBy: [{ field: { fieldPath: 'ts' } }, { field: { fieldPath: '__name__' } }], limit: 500 };
    if (depois) q.startAt = { values: [{ timestampValue: depois.ts }, { referenceValue: depois.name }], before: false };
    const res = await pedir(`${BASE}:runQuery`, { method: 'POST', headers: auth, body: JSON.stringify({ structuredQuery: q }) });
    const lote = res.filter((x) => x.document).map((x) => x.document);
    docs.push(...lote);
    if (lote.length < 500) break;
    const ult = lote[lote.length - 1]; depois = { ts: ult.fields.ts.timestampValue, name: ult.name };
  }
  return docs;
}

if (args['apagar-ate']) {
  const ate = new Date(`${args['apagar-ate']}T00:00:00-03:00`).toISOString();
  const docs = await ler('2000-01-01T00:00:00Z', ate);
  for (let i = 0; i < docs.length; i += 400) {
    await pedir(`${BASE}:commit`, { method: 'POST', headers: auth, body: JSON.stringify({ writes: docs.slice(i, i + 400).map((d) => ({ delete: d.name })) }) });
  }
  console.log(`${docs.length} documentos de log apagados (anteriores a ${args['apagar-ate']}).`);
  process.exit(0);
}

const desde = new Date(Date.now() - dias * 864e5).toISOString();
const docs = await ler(desde);
const eventos = [];
for (const d of docs) {
  const f = Object.fromEntries(Object.entries(d.fields || {}).map(([k, v]) => [k, valor(v)]));
  let ev = []; try { ev = JSON.parse(f.ev || '[]'); } catch { ev = [{ tipo: 'ilegivel', msg: String(f.ev).slice(0, 200) }]; }
  for (const e of ev) eventos.push({ ...e, ts: f.ts, v: f.v, sid: f.sid, disp: f.disp });
}
if (args.json) { console.log(JSON.stringify(eventos, null, 1)); process.exit(0); }

const conta = (arr, fn) => { const m = new Map(); for (const x of arr) { const k = fn(x); m.set(k, (m.get(k) || 0) + 1); } return [...m].sort((a, b) => b[1] - a[1]); };
const visitas = new Set(eventos.map((e) => e.sid));
const linhas = [];
const p = (s = '') => linhas.push(s);
p(`# Logs do Minhas Horas: últimos ${dias} dias`);
p(`${docs.length} documentos, ${eventos.length} eventos, ${visitas.size} visitas (abas abertas).`);
p();
p('## Versões'); for (const [k, n] of conta([...new Map(eventos.map((e) => [e.sid, e])).values()], (e) => e.v)) p(`- ${k}: ${n} visitas`);
p();
p('## Aparelhos'); for (const [k, n] of conta([...new Map(eventos.map((e) => [e.sid, e])).values()], (e) => e.disp.split(' | ').slice(0, 3).join(' | '))) p(`- ${k}: ${n} visitas`);
p();
const prob = eventos.filter((e) => ['erro', 'promessa', 'console', 'recurso', 'travamento'].includes(e.tipo));
const grupos = new Map();
for (const e of prob) {
  const k = `${e.tipo}|${e.tipo === 'travamento' ? (e.onde || e.msg.replace(/[\d.]+s/, '?')) : e.msg}|${e.tipo === 'travamento' ? '' : e.onde || ''}`;
  const g = grupos.get(k) || { tipo: e.tipo, msg: e.msg, onde: e.onde, n: 0, visitas: new Set(), disp: new Set(), v: new Set(), pilha: e.pilha, ms: [], abas: new Set(), primeiro: e.ts, ultimo: e.ts };
  g.n += e.n || 1; g.visitas.add(e.sid); g.disp.add(e.disp.split(' | ').slice(0, 2).join(' ')); g.v.add(e.v);
  if (e.ms) g.ms.push(e.ms); if (e.aba) g.abas.add(e.aba);
  if (e.ts < g.primeiro) g.primeiro = e.ts; if (e.ts > g.ultimo) g.ultimo = e.ts;
  grupos.set(k, g);
}
p(`## Problemas (${grupos.size} tipos)`);
if (!grupos.size) p('Nenhum problema registrado no período.');
for (const g of [...grupos.values()].sort((a, b) => b.visitas.size - a.visitas.size || b.n - a.n)) {
  p(`### [${g.tipo}] ${g.msg}`);
  p(`- ${g.n}× em ${g.visitas.size} visita(s); versões ${[...g.v].join(', ')}; ${[...g.disp].join('; ')}`);
  p(`- de ${g.primeiro?.slice(0, 16)} até ${g.ultimo?.slice(0, 16)} (UTC)`);
  if (g.onde) p(`- onde: ${g.onde}`);
  if (g.ms.length) p(`- duração: máx ${Math.max(...g.ms)} ms, mediana ${g.ms.sort((a, b) => a - b)[g.ms.length >> 1]} ms; abas: ${[...g.abas].join(', ') || '?'}`);
  if (g.pilha) { p('```'); p(g.pilha); p('```'); }
}
p();
const res = eventos.filter((e) => e.tipo === 'resumo');
const uso = {}; let travas = 0, travaMax = 0, dur = [];
for (const r of res) { for (const [k, n] of Object.entries(r.uso || {})) uso[k] = (uso[k] || 0) + n; travas += r.travas?.n || 0; travaMax = Math.max(travaMax, r.travas?.max || 0); dur.push(r.s); }
p('## Uso');
if (dur.length) p(`- Tempo com a página aberta por visita: mediana ${Math.round(dur.sort((a, b) => a - b)[dur.length >> 1] / 60)} min`);
p(`- Quadros lentos (>400 ms) somados: ${travas}, o pior com ${travaMax} ms`);
const modos = conta(eventos.filter((e) => e.tipo === 'modo'), (e) => e.modo); if (modos.length) p(`- Modo: ${modos.map(([k, n]) => `${k} ${n}`).join(', ')}`);
const ini = eventos.filter((e) => e.tipo === 'inicio' && e.carga);
if (ini.length) { const c = ini.map((e) => e.carga).sort((a, b) => a - b); p(`- Carregamento: mediana ${c[c.length >> 1]} ms, pior ${c[c.length - 1]} ms; offline ao abrir: ${ini.filter((e) => e.online === false).length}`); }
p('- Cliques mais usados:');
for (const [k, n] of Object.entries(uso).sort((a, b) => b[1] - a[1]).slice(0, 25)) p(`  - ${k}: ${n}`);
console.log(linhas.join('\n'));
