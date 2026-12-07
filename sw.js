/* Offline-Speicher für «Mathematik für die Berufsschule».
   Seiten: zuerst aus dem Netz (immer aktuell), ohne Netz aus dem Speicher.
   Stil, Skripte, Schriften: zuerst aus dem Speicher (schnell), im Hintergrund aktualisiert. */
var SPEICHER = 'mb-v2';
self.addEventListener('install', function(e){ self.skipWaiting(); });
self.addEventListener('activate', function(e){
  e.waitUntil(caches.keys().then(function(ks){
    return Promise.all(ks.filter(function(k){ return k !== SPEICHER; }).map(function(k){ return caches.delete(k); }));
  }).then(function(){ return self.clients.claim(); }));
});
self.addEventListener('fetch', function(e){
  var r = e.request;
  if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  var seite = r.mode === 'navigate' || (r.headers.get('accept') || '').indexOf('text/html') >= 0;
  if (seite){
    e.respondWith(fetch(r).then(function(antw){
      var kopie = antw.clone(); caches.open(SPEICHER).then(function(c){ c.put(r, kopie); });
      return antw;
    }).catch(function(){ return caches.match(r); }));
  } else {
    e.respondWith(caches.match(r).then(function(alt){
      var neu = fetch(r).then(function(antw){
        if (antw.ok){ var kopie = antw.clone(); caches.open(SPEICHER).then(function(c){ c.put(r, kopie); }); }
        return antw;
      }).catch(function(){ return alt; });
      return alt || neu;
    }));
  }
});
