/* mudabusters offline helper: always tries the network first, and uses the saved copy only with no signal. */
const C = 'mb-1';
const CORE = ['/build-your-board.html', '/waste-walk.html', '/standard-work.html', '/problem-solver.html', '/process-map.html', '/idea-board.html', '/5s-starter-kit.html', '/daily-huddle.html', '/take.js', '/start.js', '/start-here.html', '/search.json', '/muda.js', '/fonts/permanent-marker.woff2'];
const key = (u) => { const p = new URL(u, self.location.origin).pathname.replace(/\.html$/, ''); return self.location.origin + (p === '/' ? '/index' : p); };
const clean = async (r) => new Response(await r.blob(), { status: 200, headers: r.headers });
self.addEventListener('install', (e) => { self.skipWaiting(); e.waitUntil(caches.open(C).then((c) => Promise.all(CORE.map(async (u) => { try { const r = await fetch(u); if (r.ok) await c.put(key(u), await clean(r)); } catch (x) {} })))); });
self.addEventListener('activate', (e) => { e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== C).map((k) => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', (e) => {
  const r = e.request; if (r.method !== 'GET' || new URL(r.url).origin !== self.location.origin || r.headers.has('range')) return;
  e.respondWith(fetch(r).then((res) => { if (res.ok && res.type === 'basic') { const save = res.clone(); e.waitUntil(caches.open(C).then(async (c) => c.put(key(r.url), await clean(save))).catch(() => 0)); } return res; })
    .catch(async () => (await (await caches.open(C)).match(key(r.url))) || Response.error()));
});
