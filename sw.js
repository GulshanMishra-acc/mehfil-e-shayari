/* ClassConnect service worker
   Network-first: online hone par hamesha latest site milti hai (GitHub push -> Vercel deploy -> app update).
   Offline hone par last dekhi hui pages cache se khulte hain. PDFs cache nahi hote (badi files). */
const CACHE = 'classconnect-v1';

const CORE = ['./', 'index.html', 'about.html', 'resources.html', 'style.css', 'app.js', 'data.js', 'assets/bg_img.png'];

self.addEventListener('install', event => {
  // Pehli baar install par main pages cache me rakh lo (best effort), taaki offline bhi khulein
  event.waitUntil(
    caches.open(CACHE)
      .then(c => Promise.allSettled(CORE.map(u => c.add(u))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', event => {
  const req = event.request;
  const url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== location.origin) return;   // sirf apni site
  if (url.pathname.toLowerCase().endsWith('.pdf')) return;              // PDFs seedhe network se

  event.respondWith(
    fetch(req)
      .then(res => {
        if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
        return res;
      })
      .catch(() => caches.match(req, { ignoreSearch: req.mode === 'navigate' }))
  );
});
