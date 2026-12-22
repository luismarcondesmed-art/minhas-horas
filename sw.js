// Service worker: deixa o app abrir sem internet (os dados sincronizam quando voltar).
const CACHE = 'minhas-horas-v30';
const FIXO = 'minhas-horas-fixo-1'; // SDK do Firebase e fontes: não mudam, então sobrevivem às atualizações do site
const SHELL = ['./', 'index.html', 'css/styles.css', 'js/app.js', 'js/calc.js', 'js/pdf.js', 'js/pet.js', 'js/natal.js', 'js/notas.js', 'js/store.js', 'js/logs.js', 'js/firebase-config.js',
  'manifest.webmanifest', 'icons/icon.svg', 'icons/icon-192.png', 'icons/icon-512.png'];
self.addEventListener('install', (e) => { e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL))); self.skipWaiting(); });
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE && k !== FIXO).map((k) => caches.delete(k)))));
  self.clients.claim();
});
self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET') return;
  // SDK do Firebase (versão fixa) e fontes: cache primeiro
  if ((url.hostname === 'www.gstatic.com' && url.pathname.startsWith('/firebasejs/')) || url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com') {
    e.respondWith(caches.match(e.request).then((r) => r || fetch(e.request).then((res) => {
      if (res.ok) { const copy = res.clone(); caches.open(FIXO).then((c) => c.put(e.request, copy)); } return res;
    })));
    return;
  }
  if (url.origin !== location.origin || url.pathname.startsWith('/__/')) return;
  // Arquivos do app: rede primeiro (pega atualizações), cache se offline
  e.respondWith(fetch(e.request).then((res) => {
    if (res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(e.request, copy)); } return res;
  }).catch(() => caches.match(e.request, { ignoreSearch: true }).then((r) => r || caches.match('index.html'))));
});
