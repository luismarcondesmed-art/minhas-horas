// Camada de dados. Dois modos com a mesma interface:
//  - Nuvem (Firebase Auth + Cloud Firestore): sincroniza entre dispositivos, funciona offline.
//  - Local (localStorage): usado enquanto o firebase-config.js não estiver preenchido.
// Estrutura no Firestore:
//   users/{uid}                 -> { settings, ponto, notas: { [id]: anotação } }
//   users/{uid}/registros/{id}  -> { data, inicio, fim, pausaMin, categoriaId, descricao, atualizadoEm }

import { DEFAULT_SETTINGS } from './calc.js';

const SDK = 'https://www.gstatic.com/firebasejs/13.4.0';
export const newId = () => (crypto.randomUUID ? crypto.randomUUID() : String(Date.now()) + Math.random().toString(16).slice(2)).replace(/[^A-Za-z0-9-]/g, '');

function clean(e) {
  return {
    data: e.data, inicio: e.inicio, fim: e.fim,
    pausaMin: Number(e.pausaMin) || 0,
    categoriaId: e.categoriaId || '',
    descricao: e.descricao || '',
    reivindicado: e.reivindicado || '', // data em que foi reivindicado; '' = pendente
    ...(e.tipo === 'periodo' ? { tipo: 'periodo', ate: e.ate || e.data, minutos: Math.max(0, Math.round(Number(e.minutos) || 0)) } : {}),
  };
}

// Anotações de horas extras (feitas e a fazer). Na nuvem ficam no documento do usuário, um campo por anotação:
// cada gravação mexe só na própria anotação, e as regras do Firestore já permitem.
function cleanNota(n) {
  return {
    texto: String(n.texto || ''), feita: !!n.feita,
    data: n.data || '', minutos: Math.max(0, Math.round(Number(n.minutos) || 0)),
    categoriaId: n.categoriaId || '',
    criadaEm: Number(n.criadaEm) || Date.now(), feitaEm: n.feitaEm || '',
    registroId: n.registroId || '', // registro criado por "Lançar horas"
  };
}
const listaNotas = (m) => Object.entries(m || {}).map(([id, n]) => ({ id, ...n }));

export function createLocalStore() {
  const K = 'horas-casa:v1';
  const load = () => {
    try { return JSON.parse(localStorage.getItem(K)) || { entries: {}, settings: {} }; }
    catch { return { entries: {}, settings: {} }; }
  };
  let db = load();
  let listener = null;
  const emit = () => listener?.({
    entries: Object.entries(db.entries).map(([id, s]) => ({ id, ...s })),
    settings: { ...DEFAULT_SETTINGS, ...db.settings },
    ponto: db.ponto || null,
    notas: listaNotas(db.notas),
  });
  const persist = () => { localStorage.setItem(K, JSON.stringify(db)); emit(); };
  window.addEventListener('storage', (e) => { if (e.key === K) { db = load(); emit(); } });
  return {
    mode: 'local',
    user: null,
    subscribe(cb) { listener = cb; emit(); return () => { listener = null; }; },
    async saveEntry(sh) { const id = sh.id || newId(); db.entries[id] = clean(sh); persist(); return id; },
    async saveMany(list) { for (const sh of list) db.entries[sh.id || newId()] = clean(sh); persist(); },
    async deleteEntry(id) { delete db.entries[id]; persist(); },
    async saveSettings(st) { db.settings = st; persist(); },
    async savePonto(p) { db.ponto = p; persist(); },
    async saveNota(n) { const id = n.id || newId(); (db.notas ||= {})[id] = cleanNota(n); persist(); return id; },
    async deleteNota(id) { delete db.notas?.[id]; persist(); },
    exportAll() { return load(); },
    async clearAll() { db = { entries: {}, settings: {} }; persist(); },
  };
}

// Modo "dentro do Claude" (artifact): dados salvos no armazenamento do próprio artifact,
// numa área privada de quem está usando (data/users/<id>). Abre igual em qualquer aparelho logado no Claude.
export function createArtifactStore(db, uid) {
  const col = db.collection('data/users/' + uid);
  let entries = [], notas = [], settings = { ...DEFAULT_SETTINGS }, ponto = null, listener = null, loaded = false, liberar;
  const carregou = new Promise((r) => (liberar = r));
  const emit = () => listener?.({ entries, settings, ponto, notas, loaded });
  const queue = new Map(); // uma escrita por vez por documento
  const write = (id, fn) => { const prev = queue.get(id) || Promise.resolve();
    const next = prev.catch(() => {}).then(fn); queue.set(id, next); return next; };
  const unsub = col.onSnapshot((snap) => {
    loaded = true; const es = [], ns = [];
    let st = {}, pt = null;
    for (const d of snap.docs) {
      const v = d.data();
      if (d.id === 'settings') st = v.settings || {};
      else if (d.id === 'ponto') pt = v.ponto || null;
      else if (d.id.startsWith('r-')) es.push({ id: d.id.slice(2), ...v });
      else if (d.id.startsWith('n-')) ns.push({ id: d.id.slice(2), ...v });
    }
    entries = es; notas = ns; settings = { ...DEFAULT_SETTINGS, ...st }; ponto = pt; liberar(); emit();
  }, (e) => { console.error(e); store.onError?.(e); });
  const store = {
    mode: 'claude',
    user: null,
    pronto: () => Promise.race([carregou, new Promise((r) => setTimeout(r, 8000))]),
    subscribe(cb) { listener = cb; emit(); return unsub; },
    async saveEntry(e) { const id = e.id || newId(); await write('r-' + id, () => col.doc('r-' + id).set(clean(e))); return id; },
    async saveMany(list) { for (const e of list) await this.saveEntry(e); },
    async deleteEntry(id) { await write('r-' + id, () => col.doc('r-' + id).delete()); },
    async saveSettings(st) { await write('settings', () => col.doc('settings').set({ settings: st })); },
    async savePonto(p) { await write('ponto', () => col.doc('ponto').set({ ponto: p })); },
    async saveNota(n) { const id = n.id || newId(); await write('n-' + id, () => col.doc('n-' + id).set(cleanNota(n))); return id; },
    async deleteNota(id) { await write('n-' + id, () => col.doc('n-' + id).delete()); },
  };
  return store;
}

export const APELIDO_DOM = 'apelido.minhas-horas.app';
export function slugApelido(a) {
  return String(a || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim()
    .replace(/\s+/g, '.').replace(/[^a-z0-9._-]/g, '').replace(/^[._-]+|[._-]+$/g, '');
}

export async function createCloudStore(config, { onAuth }) {
  const [{ initializeApp }, authMod, fs] = await Promise.all([
    import(`${SDK}/firebase-app.js`),
    import(`${SDK}/firebase-auth.js`),
    import(`${SDK}/firebase-firestore.js`),
  ]);
  const app = initializeApp(config);
  const auth = authMod.getAuth(app);
  auth.languageCode = 'pt';
  const db = fs.initializeFirestore(app, {
    ignoreUndefinedProperties: true,
    localCache: fs.persistentLocalCache({ tabManager: fs.persistentMultipleTabManager() }),
  });

  let uid = null, unsubs = [], listener = null;
  let entries = [], notas = [], settings = { ...DEFAULT_SETTINGS }, ponto = null;
  let temAjustes = false, temRegistros = false; // primeira resposta (nuvem ou cópia do aparelho) já chegou?
  const emit = () => listener?.({ entries, settings, ponto, notas, loaded: !uid || (temAjustes && temRegistros) });
  // Sem internet o Firestore grava na hora no aparelho, mas a promessa só termina quando o servidor confirma.
  // Esperar por ela travava o site offline (o cronômetro não parava, a janela não fechava). Aqui se espera no máximo um instante.
  const gravar = (p) => {
    const envio = Promise.resolve(p).catch((e) => { console.error(e); setTimeout(() => store.onError?.(e), 600); }); // depois do aviso de "salvo", para não ser coberto por ele
    return Promise.race([envio, new Promise((r) => setTimeout(r, navigator.onLine === false ? 120 : 1500))]);
  };
  const falhouLer = (e) => { console.error(e); if (uid) store.onError?.(e, true); };
  // Os ajustes só são gravados depois que os da nuvem chegaram. Sem isso, um clique logo ao abrir
  // (ou o bichinho guardando algo) gravava os ajustes padrão por cima dos verdadeiros (atividades, nome…).
  let liberar = null, carregou = new Promise((r) => (liberar = r));
  const aguardarAjustes = () => Promise.race([carregou, new Promise((r) => setTimeout(r, 8000))]);

  const attach = () => {
    unsubs.forEach((u) => u()); unsubs = [];
    if (!uid) return;
    unsubs.push(fs.onSnapshot(fs.doc(db, 'users', uid), (snap) => {
      settings = { ...DEFAULT_SETTINGS, ...(snap.data()?.settings || {}) };
      ponto = snap.data()?.ponto || null; notas = listaNotas(snap.data()?.notas); temAjustes = true; liberar?.(); emit();
    }, falhouLer));
    unsubs.push(fs.onSnapshot(fs.collection(db, 'users', uid, 'registros'), (snap) => {
      entries = snap.docs.map((d) => ({ id: d.id, ...d.data() })); temRegistros = true; emit();
    }, falhouLer));
  };

  const store = {
    mode: 'cloud',
    user: null,
    subscribe(cb) { listener = cb; emit(); return () => { listener = null; }; },
    async signIn() {
      const provider = new authMod.GoogleAuthProvider();
      try { await authMod.signInWithPopup(auth, provider); }
      catch (e) {
        if (e.code === 'auth/popup-blocked' || e.code === 'auth/operation-not-supported-in-this-environment') {
          await authMod.signInWithRedirect(auth, provider);
        } else throw e;
      }
    },
    async signInAnon() { await authMod.signInAnonymously(auth); },
    // Apelido + senha: vira um e-mail interno (não existe caixa de correio).
    async signInApelido(apelido, senha, criar) {
      const email = `${slugApelido(apelido)}@${APELIDO_DOM}`;
      if (criar) await authMod.createUserWithEmailAndPassword(auth, email, senha);
      else await authMod.signInWithEmailAndPassword(auth, email, senha);
    },
    // Conta sem Google vira conta Google mantendo os mesmos dados.
    async linkGoogle() {
      await authMod.linkWithPopup(auth.currentUser, new authMod.GoogleAuthProvider());
      await auth.currentUser.reload();
      const u = auth.currentUser;
      store.user = { nome: u.displayName, email: u.email || u.providerData[0]?.email, foto: u.photoURL, anonimo: false };
      onAuth?.(store.user);
    },
    async signOut() { unsubs.forEach((u) => u()); unsubs = []; await authMod.signOut(auth); },
    async saveEntry(sh) {
      const id = sh.id || newId();
      await gravar(fs.setDoc(fs.doc(db, 'users', uid, 'registros', id), { ...clean(sh), atualizadoEm: fs.serverTimestamp() }));
      return id;
    },
    async saveMany(list) {
      for (let i = 0; i < list.length; i += 400) {
        const batch = fs.writeBatch(db);
        for (const sh of list.slice(i, i + 400)) {
          batch.set(fs.doc(db, 'users', uid, 'registros', sh.id || newId()), { ...clean(sh), atualizadoEm: fs.serverTimestamp() });
        }
        await gravar(batch.commit());
      }
    },
    async deleteEntry(id) { await gravar(fs.deleteDoc(fs.doc(db, 'users', uid, 'registros', id))); },
    pronto: () => aguardarAjustes(),
    async saveSettings(st) { await gravar(fs.setDoc(fs.doc(db, 'users', uid), { settings: st }, { merge: true })); },
    // Cronômetro em andamento fica na nuvem: começa no celular, para no PC.
    async savePonto(p) { await gravar(fs.setDoc(fs.doc(db, 'users', uid), { ponto: p }, { merge: true })); },
    async saveNota(n) { const id = n.id || newId(); await gravar(fs.setDoc(fs.doc(db, 'users', uid), { notas: { [id]: cleanNota(n) } }, { merge: true })); return id; },
    async deleteNota(id) { await gravar(fs.setDoc(fs.doc(db, 'users', uid), { notas: { [id]: fs.deleteField() } }, { merge: true })); },
  };

  authMod.onAuthStateChanged(auth, (u) => {
    uid = u?.uid || null;
    store.user = u ? { nome: u.displayName, email: u.email, foto: u.photoURL, anonimo: u.isAnonymous, apelido: u.email?.endsWith('@' + APELIDO_DOM) ? u.email.split('@')[0] : null } : null;
    entries = []; notas = []; settings = { ...DEFAULT_SETTINGS }; ponto = null; temAjustes = temRegistros = false;
    carregou = new Promise((r) => (liberar = r));
    attach();
    emit(); // antes do onAuth: a tela já sabe que os dados desta conta ainda estão chegando
    onAuth?.(store.user);
  });
  return store;
}
