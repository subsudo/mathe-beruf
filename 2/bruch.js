/* Dossier 2 «Brüche»: gemeinsame Helfer für alle D2-Seiten (nach gemeinsam/basis.js einbinden).
   MB.ggt, MB.fr (Stapelbruch HTML), MB.name («drei Viertel»), MB.svgFr (Stapelbruch im SVG),
   MB.sektor (Kreisstück), MB.svg (Element anlegen). */
(function(){
'use strict';
var MB = window.MB;
var NS = 'http://www.w3.org/2000/svg';

MB.ggt = function(a, b){ a = Math.abs(a); b = Math.abs(b); while (b){ var t = a % b; a = b; b = t; } return a; };

/* Stapelbruch als HTML. Zahlen nach Schweizer Format. */
MB.fr = function(z, n, cls){
  return '<span class="fr' + (cls ? ' ' + cls : '') + '" role="img" aria-label="' + z + ' durch ' + n + '">'
    + '<span class="fz">' + MB.fmt(z) + '</span><span class="fn">' + MB.fmt(n) + '</span></span>';
};

var ZW = ['null', 'ein', 'zwei', 'drei', 'vier', 'fünf', 'sechs', 'sieben', 'acht', 'neun', 'zehn', 'elf', 'zwölf',
          'dreizehn', 'vierzehn', 'fünfzehn', 'sechzehn', 'siebzehn', 'achtzehn', 'neunzehn', 'zwanzig'];
var NN = { 2: 'Halb', 3: 'Drittel', 4: 'Viertel', 5: 'Fünftel', 6: 'Sechstel', 7: 'Siebtel', 8: 'Achtel', 9: 'Neuntel',
           10: 'Zehntel', 11: 'Elftel', 12: 'Zwölftel', 16: 'Sechzehntel', 20: 'Zwanzigstel', 100: 'Hundertstel' };
/* Nenner als Wort («Viertel»), null wenn es kein gebräuchliches Wort gibt. */
MB.nennerWort = function(n, z){
  if (n === 2) return z === 1 ? 'Halb' : 'Halbe';
  return NN[n] || null;
};
/* Bruch in Worten: «drei Viertel», «ein Halb», «zwei Halbe». Bei n = 1: «drei Ganze». */
MB.name = function(z, n){
  var zw = ZW[z] != null ? ZW[z] : MB.fmt(z);
  if (n === 1) return z === 1 ? 'ein Ganzes' : zw + ' Ganze';
  var w = MB.nennerWort(n, z);
  return w ? zw + ' ' + w : zw + ' von ' + MB.fmt(n);
};

MB.svg = function(tag, attrs, text){
  var e = document.createElementNS(NS, tag);
  if (attrs) for (var k in attrs) e.setAttribute(k, attrs[k]);
  if (text != null) e.textContent = text;
  return e;
};

/* Stapelbruch im SVG (wie sfr() in werkzeuge/d2_visual.py): Strich auf Höhe y. Gibt eine Gruppe zurück. */
MB.svgFr = function(x, y, z, n, fs, farbe, gewicht){
  fs = fs || 14; farbe = farbe || '#111'; gewicht = gewicht || 700;
  var g = MB.svg('g', { 'pointer-events': 'none' });
  var w = Math.max(String(z).length, String(n).length) * fs * .62 + 3;
  g.appendChild(MB.svg('text', { x: x, y: y - fs * .2, 'text-anchor': 'middle', 'font-size': fs, 'font-weight': gewicht, fill: farbe }, String(z)));
  g.appendChild(MB.svg('line', { x1: x - w / 2, y1: y, x2: x + w / 2, y2: y, stroke: farbe, 'stroke-width': Math.max(1, fs / 12) }));
  g.appendChild(MB.svg('text', { x: x, y: y + fs * .92, 'text-anchor': 'middle', 'font-size': fs, 'font-weight': gewicht, fill: farbe }, String(n)));
  return g;
};

/* Pfad für Kreisstück i von n (beginnt oben, im Uhrzeigersinn) */
MB.sektor = function(cx, cy, r, i, n){
  if (n === 1) return 'M' + (cx - r) + ' ' + cy + 'A' + r + ' ' + r + ' 0 1 1 ' + (cx + r) + ' ' + cy + 'A' + r + ' ' + r + ' 0 1 1 ' + (cx - r) + ' ' + cy + 'Z';
  var a0 = (-90 + 360 * i / n) * Math.PI / 180, a1 = (-90 + 360 * (i + 1) / n) * Math.PI / 180;
  var f = function(v){ return v.toFixed(2); };
  return 'M' + cx + ' ' + cy + 'L' + f(cx + r * Math.cos(a0)) + ' ' + f(cy + r * Math.sin(a0))
    + 'A' + r + ' ' + r + ' 0 ' + (360 / n > 180 ? 1 : 0) + ' 1 ' + f(cx + r * Math.cos(a1)) + ' ' + f(cy + r * Math.sin(a1)) + 'Z';
};

/* Pizza als SVG-Text (für Lösungswege): Anteil z/n gefärbt, Schnitte für den Nenner «grob».
   o.fein (Vielfaches von grob): zusätzliche feine Schnitte, o.art 'ein' (erscheinen) oder 'aus' (verschwinden).
   o.rot: roter Rand (Ihre Antwort). */
MB.pizza = function(z, n, o){
  o = o || {};
  var R = 40, C = 46, f = function(v){ return v.toFixed(2); }, s = '';
  var lab = MB.name(z, n);
  s += '<svg class="pizza" viewBox="0 0 92 92" role="img" aria-label="Pizza, ' + lab + ' gefärbt">';
  s += '<circle cx="46" cy="46" r="' + R + '" fill="#fff"/>';
  if (z >= n) s += '<circle cx="46" cy="46" r="' + R + '" fill="var(--af)"/>';
  else if (z > 0){
    var a1 = (-90 + 360 * z / n) * Math.PI / 180;
    s += '<path d="M46 46L46 ' + (C - R) + 'A' + R + ' ' + R + ' 0 ' + (z / n > .5 ? 1 : 0) + ' 1 ' + f(C + R * Math.cos(a1)) + ' ' + f(C + R * Math.sin(a1)) + 'Z" fill="var(--af)"/>';
  }
  function strich(i, m, cls, nr){
    var a = (-90 + 360 * i / m) * Math.PI / 180;
    return '<line' + (cls ? ' class="' + cls + '" style="--i:' + nr + '"' : '') + ' x1="46" y1="46" x2="' + f(C + R * Math.cos(a)) + '" y2="' + f(C + R * Math.sin(a)) + '"/>';
  }
  s += '<g stroke="#1d2b2e" stroke-width="' + (o.grob > 12 ? 1.2 : 2) + '" stroke-linecap="round">';
  if (o.fein){
    var k = o.fein / o.grob, nr = 0;
    for (var i = 0; i < o.fein; i++) if (i % k) s += strich(i, o.fein, o.art, nr++);
  }
  if (o.grob > 1) for (var j = 0; j < o.grob; j++) s += strich(j, o.grob);
  s += '</g><circle cx="46" cy="46" r="' + R + '" fill="none" stroke="' + (o.rot ? '#c0392b' : '#1d2b2e') + '" stroke-width="' + (o.rot ? 3 : 2) + '"/></svg>';
  return s;
};

/* Zähler/Nenner-Knöpfe: el = .st mit button[data-d="-1|1"] und output. */
MB.stell = function(el, wert, min, max, beiAenderung){
  var out = el.querySelector('output'), minus = el.querySelector('[data-d="-1"]'), plus = el.querySelector('[data-d="1"]');
  var s = { wert: wert, min: min, max: max };
  function zeigen(){ out.textContent = MB.fmt(s.wert); minus.disabled = s.wert <= s.min; plus.disabled = s.wert >= s.max; }
  [minus, plus].forEach(function(b){
    b.addEventListener('click', function(){
      var v = s.wert + Number(b.getAttribute('data-d'));
      if (v < s.min || v > s.max) return;
      s.wert = v; zeigen(); beiAenderung(v);
    });
  });
  s.setzen = function(v, lo, hi){ if (lo != null) s.min = lo; if (hi != null) s.max = hi; s.wert = Math.max(s.min, Math.min(s.max, v)); zeigen(); };
  zeigen();
  return s;
};

MB.r1 = function(v){ return Math.round(v * 10) / 10; };

MB.anim = function(dur, onFrame, onDone){
  var id = null, stop = false, t0 = null;
  if (MB.reduziert || !dur){
    onFrame(1);
    if (onDone) onDone();
    return { stop: function(){} };
  }
  function tick(ts){
    if (stop) return;
    if (t0 === null) t0 = ts;
    var p = Math.min(1, (ts - t0) / dur);
    onFrame(1 - Math.pow(1 - p, 2));
    if (p < 1) id = requestAnimationFrame(tick);
    else { id = null; onFrame(1); if (onDone) onDone(); }
  }
  id = requestAnimationFrame(tick);
  return { stop: function(){ stop = true; if (id !== null) cancelAnimationFrame(id); } };
};
})();
