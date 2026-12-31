const V = 'studycode-v14';
const SHELL = ['./', 'index.html', 'app.css', 'manifest.webmanifest', 'js/editor.js', 'js/zelt.js', 'js/run.js', 'js/core.js', 'js/app.js', 'js/resumo.js', 'content/py.txt', 'content/js.txt', 'content/lua.txt', 'content/site.txt', 'content/zelt.txt', 'workers/js.js', 'workers/py.js', 'workers/lua.js', 'vendor/lua/fengari-web.js', 'icons/logo.svg', 'icons/js.svg', 'icons/py.svg', 'icons/lua.svg', 'icons/site.svg', 'icons/zelt.svg', 'icons/icon-192.png', 'fonts/plus-jakarta-sans-latin-400-normal.woff2', 'fonts/plus-jakarta-sans-latin-600-normal.woff2', 'fonts/plus-jakarta-sans-latin-700-normal.woff2', 'fonts/plus-jakarta-sans-latin-800-normal.woff2', 'fonts/jetbrains-mono-latin-400-normal.woff2', 'fonts/jetbrains-mono-latin-700-normal.woff2'];
const PY = 'studycode-python-314.0.8';
self.addEventListener('install', e => { e.waitUntil(caches.open(V).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V && k !== PY).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  // Python: arquivos grandes que nunca mudam → guarda e usa sempre do celular
  if (u.pathname.includes('/vendor/pyodide/')) {
    e.respondWith(caches.open(PY).then(async c => { const hit = await c.match(e.request); if (hit) return hit; const r = await fetch(e.request); if (r.ok) c.put(e.request, r.clone()); return r; }));
    return;
  }
  // resto: tenta a internet primeiro (para pegar atualizações) e cai no cache sem internet
  e.respondWith(fetch(e.request).then(r => { if (r.ok) { const cp = r.clone(); caches.open(V).then(c => c.put(e.request, cp)); } return r; }).catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || caches.match('index.html'))));
});
