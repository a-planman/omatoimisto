/* OmaTietokanta – välimuisti, jonka ansiosta asennettu ohjelma toimii ilman verkkoyhteyttä.
   Kun julkaiset uuden version, päivitä VERSIO samaksi kuin OmaTietokanta.html-tiedostossa.
   Muuten tabletit eivät hae uutta versiota. */
const VERSIO = '1.2';
const CACHE = 'OmaTietokanta-' + VERSIO;
const FILES = ['./OmaTietokanta.html', './manifest.webmanifest', './icon-192.png', './icon-512.png', './icon-maskable-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k.startsWith('OmaTietokanta-') && k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  e.respondWith(
    caches.match(req, {ignoreSearch: true}).then(hit => {
      if (hit) return hit;
      return fetch(req).catch(() => req.mode === 'navigate' ? caches.match('./OmaTietokanta.html') : Response.error());
    })
  );
});
