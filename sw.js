// Keeps the whole game on the phone so that it starts at once and works without internet.
// The two lines below are written by tools/version.js, run it before every upload.
const V = 'bd2b4018b7';
const F = ["./","stil.css","manifest.webmanifest","js/ai.js","js/bana.js","js/bilder.js","js/core.js","js/gubbe.js","js/hal.js","js/kommentator.js","js/ljud.js","js/mark.js","js/meny.js","js/net.js","js/peerjs.min.js","js/pryl.js","js/pynt.js","js/qr.js","js/repris.js","js/spara.js","js/spel.js","js/version.js","js/vy.js","font/fredoka.woff2","font/titan.woff2","img/bilder.webp","img/ikon-180.png","img/ikon-192.png","img/ikon-512.png","img/ikon-mask.png"];
const NAMN = 'tjoff-'+V;
self.addEventListener('install',e => e.waitUntil((async () => { const c = await caches.open(NAMN); await Promise.all(F.map(async f => { const r = await fetch(f,{ cache:'no-cache' }); if (!r.ok) throw Error(f); await c.put(f,r); })); await self.skipWaiting(); })()));
self.addEventListener('activate',e => e.waitUntil((async () => { for (const k of await caches.keys()) if (k.startsWith('tjoff-') && k !== NAMN) await caches.delete(k); await self.clients.claim(); })()));
self.addEventListener('fetch',e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin || !u.href.startsWith(self.registration.scope)) return;
  e.respondWith((async () => { const c = await caches.open(NAMN), r = await c.match(e.request.mode === 'navigate' ? './' : e.request,{ ignoreSearch:true }); return r || fetch(e.request); })());
});
