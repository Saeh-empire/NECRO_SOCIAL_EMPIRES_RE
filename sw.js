// Portal Necros: caché para abrir rápido y funcionar como app.
// Páginas: primero internet (siempre lo último); la copia guardada solo si no hay conexión.
// Imágenes: se muestran desde la copia guardada y se actualizan en segundo plano.
// Nunca se guarda: config.js, la base del gremio (Google), la música ni nada de otros sitios.
// Al instalar solo se guarda lo mínimo para abrir sin conexión; el resto de páginas se guarda al visitarlas.
// Las imágenes tienen tope: al pasarlo se borran las más antiguas (las animaciones van aparte, con tope más bajo).
const V = 'necros-v4';
const PAGINAS = 'necros-paginas-' + V, IMAGENES = 'necros-imagenes-' + V, ANIMS = 'necros-anim-' + V;
const BASE = ['./', './index.html', './404.html', './emblema.png', './icon-192.png'];
const TOPE = { [IMAGENES]: 700, [ANIMS]: 40 };   // nº de archivos guardados como máximo
const recortando = {};
function recortar(nombre) {                          // borra los más antiguos si se pasó del tope
  if (recortando[nombre]) return;
  recortando[nombre] = setTimeout(() => {
    recortando[nombre] = 0;
    caches.open(nombre).then(c => c.keys().then(ks => {
      const sobra = ks.length - TOPE[nombre];
      return sobra > 0 ? Promise.all(ks.slice(0, sobra).map(k => c.delete(k))) : null;
    })).catch(() => {});
  }, 3000);
}

self.addEventListener('install', e => {
  e.waitUntil(caches.open(PAGINAS).then(c => c.addAll(BASE)).catch(() => {}).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('necros-') && !k.endsWith(V)).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET') return;
  const u = new URL(r.url);
  if (u.origin !== location.origin) return;                 // Google (datos del gremio), fuentes, etc.: sin tocar
  if (u.pathname.endsWith('/config.js') || u.pathname.endsWith('/sw.js')) return;
  if (/\.(mp3|m4a|ogg)$/i.test(u.pathname)) return;          // la música va directo
  const esPagina = r.mode === 'navigate' || /\.html$/i.test(u.pathname) || u.pathname.endsWith('/');
  if (esPagina) {
    e.respondWith(fetch(r).then(res => {
      if (res.ok) { const cp = res.clone(); caches.open(PAGINAS).then(c => c.put(r, cp)); }
      return res;
    }).catch(() => caches.match(r, { ignoreSearch: true }).then(m => m || caches.match('./index.html'))));
    return;
  }
  if (/\.(webp|png|jpg|jpeg|svg|webmanifest)$/i.test(u.pathname)) {
    const nombre = u.pathname.includes('/anim/') ? ANIMS : IMAGENES;
    e.respondWith(caches.open(nombre).then(c => c.match(r).then(m => {
      const red = fetch(r).then(res => { if (res.ok) { c.put(r, res.clone()).then(() => recortar(nombre)).catch(() => {}); } return res; }).catch(() => m);
      return m || red;
    })));
  }
});
