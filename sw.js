/* Offline-Speicher für «Mathematik für die Berufsschule».
   Alles zuerst aus dem Netz (immer aktuell, Seite und Skripte passen zusammen),
   ohne Netz aus dem Speicher. Früher kamen Skripte zuerst aus dem Speicher; nach einem
   Update passten dann Seite und Skript beim ersten Besuch nicht zusammen (2026-12-07). */
var SPEICHER = 'mb-v3';
self.addEventListener('install', function(e){ self.skipWaiting(); });
self.addEventListener('activate', function(e){
  e.waitUntil(caches.keys().then(function(ks){
    return Promise.all(ks.filter(function(k){ return k !== SPEICHER; }).map(function(k){ return caches.delete(k); }));
  }).then(function(){ return self.clients.claim(); }));
});
self.addEventListener('fetch', function(e){
  var r = e.request;
  if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  e.respondWith(fetch(r).then(function(antw){
    if (antw.ok){ var kopie = antw.clone(); caches.open(SPEICHER).then(function(c){ c.put(r, kopie); }); }
    return antw;
  }).catch(function(){ return caches.match(r, { ignoreSearch: true }); }));
});
