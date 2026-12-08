/* Dossier 3 «Dezimalzahlen»: gemeinsame Helfer, Formate und SVG-Modelle (nach gemeinsam/basis.js laden). */
(function(){
'use strict';
var MB = window.MB;
var seq = 0;
function uid(){ seq++; return 'd3m_' + seq; }

function clean(x){
  return Math.round(x * 1e6) / 1e6;
}

function fmt(x){
  return MB.fmt(clean(x));
}

function fmt2(x){
  var rp = Math.round(Math.abs(x) * 100);
  var g = Math.floor(rp / 100), c = rp % 100;
  return (x < 0 ? '−' : '') + MB.fmt(g) + ',' + (c < 10 ? '0' : '') + c;
}

function dot2(x){
  var rp = Math.round(Math.abs(x) * 100);
  var g = Math.floor(rp / 100), c = rp % 100;
  return (x < 0 ? '-' : '') + String(g) + '.' + (c < 10 ? '0' : '') + c;
}

function chf(x){
  var rp = Math.round(Math.abs(x) * 100);
  var g = Math.floor(rp / 100), c = rp % 100;
  return (x < 0 ? '−' : '') + MB.fmt(g) + (c ? '.' + (c < 10 ? '0' : '') + c : '.–');
}

function runde5(x){
  var rp = Math.round(x * 1000) / 10; // in Rappen, erhaelt .5 Rp. exakt
  var f = Math.floor(rp / 5 + 0.5 + 1e-9) * 5;
  return clean(f / 100);
}

function rundeStelle(x, dec){
  var p = Math.pow(10, dec || 0);
  return clean(Math.floor(x * p + 0.5 + 1e-9) / p);
}

function H(html, text){
  return { html: html, text: text != null ? String(text) : String(html).replace(/<[^>]+>/g, '') };
}

function wort(t){
  return H('<span class="wort">' + t + '</span>', t);
}

function zTok(v){
  var c = clean(v);
  return H(MB.z(c), MB.fmt(c));
}

function shuffle(arr){
  var a = arr.slice();
  for (var i = a.length - 1; i > 0; i--){
    var j = Math.floor(Math.random() * (i + 1));
    var t = a[i]; a[i] = a[j]; a[j] = t;
  }
  return a;
}

function kommaPfad(x, y, s, farbe){
  return '<g transform="translate(' + x.toFixed(1) + ' ' + y.toFixed(1) + ') scale(' + s + ')"><path d="M-3.2 0 a3.2 3.2 0 1 1 6.4 0 c0 4.2 -2.4 7.6 -6.2 9.2 l-0.9 -1.6 c2 -1.2 3.2 -2.8 3.4 -4.6 a3.2 3.2 0 0 1 -2.7 -3 z" fill="' + (farbe || 'var(--a)') + '" stroke="#fff" stroke-width="1.4" paint-order="stroke"/></g>';
}

function quadSubPath(x0, y0, cx, cy, x1, y1, t){
  var q0x = x0 + t * (cx - x0), q0y = y0 + t * (cy - y0);
  var q1x = cx + t * (x1 - cx), q1y = cy + t * (y1 - cy);
  var bx = q0x + t * (q1x - q0x), by = q0y + t * (q1y - q0y);
  return 'M' + x0.toFixed(1) + ' ' + y0.toFixed(1) + ' Q' + q0x.toFixed(1) + ' ' + q0y.toFixed(1) + ' ' + bx.toFixed(1) + ' ' + by.toFixed(1);
}

function anim(dur, onFrame, onDone){
  var id = null, stop = false, t0 = null;
  if (MB.reduziert || !dur || typeof requestAnimationFrame === 'undefined'){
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
}

/* 1. Stellenwerttafel E | z | h | t mit optionalem Null-Auffuellen und Vergleichszeichen */
function stellentafelSvg(zeilen, opts){
  opts = opts || {};
  var ap = opts.animProg != null ? Math.max(0, Math.min(1, opts.animProg)) : 1;
  var spalten = opts.spalten || 'Ezh';
  var nDec = spalten.indexOf('z') >= 0 ? (spalten.length - spalten.indexOf('z')) : 0;
  var commaCol = spalten.indexOf('z'); // Komma links der Zehntelspalte
  var cw = 30, ch = 26, x0 = 2, y0 = 2;
  var einheiten = opts.einheiten !== false;
  var hk = einheiten ? 26 : 18;
  var EINH = { Z: '10 m', E: 'm', z: 'dm', h: 'cm', t: 'mm' };
  var W = x0 + spalten.length * cw + (opts.vergleich ? 24 : 4);
  var Htot = y0 + hk + zeilen.length * ch + 4;
  var o = ['<svg viewBox="0 0 ' + W + ' ' + Htot + '" role="img" aria-label="Stellenwerttafel">'];

  for (var j = 0; j < spalten.length; j++){
    var sx = x0 + j * cw;
    var chSt = spalten[j];
    o.push('<rect x="' + sx + '" y="' + y0 + '" width="' + cw + '" height="' + hk + '" fill="#eee" stroke="#999" stroke-width="1"/>');
    o.push('<text x="' + (sx + cw / 2) + '" y="' + (y0 + 12) + '" text-anchor="middle" font-size="12" font-weight="800" fill="#111">' + chSt + '</text>');
    if (einheiten){
      o.push('<text x="' + (sx + cw / 2) + '" y="' + (y0 + 22) + '" text-anchor="middle" font-size="9.5" font-weight="600" fill="#666">' + (EINH[chSt] || '') + '</text>');
    }
  }

  for (var i = 0; i < zeilen.length; i++){
    var str = typeof zeilen[i] === 'number' ? fmt(zeilen[i]) : String(zeilen[i]);
    var parts = str.replace('.', ',').split(',');
    var intPart = parts[0] || '0', decPart = parts[1] || '';
    var y = y0 + hk + i * ch;
    var intCols = commaCol;
    for (var col = 0; col < spalten.length; col++){
      var cx = x0 + col * cw;
      var val = null, neu = false;
      if (col < intCols){
        var posFromRight = intCols - 1 - col;
        var idxInt = intPart.length - 1 - posFromRight;
        if (idxInt >= 0) val = intPart[idxInt];
      } else {
        var dIdx = col - intCols;
        if (dIdx < decPart.length) val = decPart[dIdx];
        else if (opts.auffuellen){ val = '0'; neu = true; }
      }
      o.push('<rect x="' + cx + '" y="' + y + '" width="' + cw + '" height="' + ch + '" fill="' + (neu ? 'var(--af)' : '#fff') + '" fill-opacity="' + (neu ? ap.toFixed(2) : '1') + '" stroke="#999" stroke-width="1"/>');
      if (val !== null){
        o.push('<text x="' + (cx + cw / 2) + '" y="' + (y + 18) + '" text-anchor="middle" font-size="16" font-weight="' + (neu ? '800' : '700') + '" fill="' + (neu ? 'var(--a-dunkel)' : '#111') + '" opacity="' + (neu ? ap.toFixed(2) : '1') + '">' + val + '</text>');
      }
    }
    o.push(kommaPfad(x0 + commaCol * cw, y + ch - 7, 1.05, 'var(--a)'));
  }

  if (opts.hl != null){
    var hx = x0 + opts.hl * cw;
    o.push('<rect x="' + (hx + 1) + '" y="' + (y0 + hk + 1) + '" width="' + (cw - 2) + '" height="' + (zeilen.length * ch - 2) + '" rx="2" fill="none" stroke="var(--a)" stroke-width="2.5" opacity="' + ap.toFixed(2) + '"/>');
  }
  if (opts.vergleich){
    o.push('<text x="' + (x0 + spalten.length * cw + 12) + '" y="' + (y0 + hk + ch + 5) + '" text-anchor="middle" font-size="18" font-weight="800" fill="var(--a-dunkel)" opacity="' + ap.toFixed(2) + '">' + opts.vergleich + '</text>');
  }
  o.push('</svg>');
  return o.join('');
}

/* 2. Meterstab 0..1 m mit Holzleisten in exakter Laenge */
function meterstabSvg(leisten, opts){
  opts = opts || {};
  var ap = opts.animProg != null ? Math.max(0, Math.min(1, opts.animProg)) : 1;
  var x0 = 10, L = 240, U = L / 100, yr = 16, hr = 18;
  var o = [];
  for (var g = 0; g < 5; g++){
    o.push('<rect x="' + (x0 + g * 20 * U).toFixed(1) + '" y="' + yr + '" width="' + (20 * U).toFixed(1) + '" height="' + hr + '" fill="' + (g % 2 === 0 ? 'var(--af)' : '#fff') + '" stroke="#333" stroke-width="1.1"/>');
  }
  for (var c = 0; c <= 100; c++){
    if (c % 2 !== 0 && c % 5 !== 0) continue;
    var x = x0 + c * U;
    var h = c % 10 === 0 ? 7 : 4.5;
    o.push('<line x1="' + x.toFixed(1) + '" y1="' + yr + '" x2="' + x.toFixed(1) + '" y2="' + (yr + h) + '" stroke="#333" stroke-width="' + (c % 10 === 0 ? '1' : '.6') + '"/>');
    if (c % 20 === 0 && c > 0 && c < 100){
      o.push('<text x="' + x.toFixed(1) + '" y="' + (yr + hr - 2.5) + '" text-anchor="middle" font-size="8.5" font-weight="700" fill="#444">' + c + '</text>');
    }
  }
  o.push('<text x="' + x0 + '" y="12" text-anchor="middle" font-size="10.5" font-weight="800" fill="#111">0</text>');
  o.push('<text x="' + (x0 + L) + '" y="12" text-anchor="middle" font-size="10.5" font-weight="800" fill="#111">1 m</text>');
  o.push('<text x="' + (x0 + L / 2) + '" y="12" text-anchor="middle" font-size="9.5" font-weight="600" fill="#666">cm</text>');

  var y = yr + hr + 10;
  leisten.forEach(function(it){
    var mVal = typeof it.val === 'number' ? it.val : Number(String(it.val).replace(',', '.'));
    var lwFull = Math.max(4, mVal * 100 * U);
    var lw = Math.max(2, lwFull * ap);
    o.push('<line x1="' + (x0 + lw).toFixed(1) + '" y1="' + (yr + hr) + '" x2="' + (x0 + lw).toFixed(1) + '" y2="' + y + '" stroke="#888" stroke-width="0.9" stroke-dasharray="3 2"/>');
    o.push('<rect x="' + x0 + '" y="' + y + '" width="' + lw.toFixed(1) + '" height="14" rx="2" fill="var(--af)" stroke="#333" stroke-width="1.2"/>');
    o.push('<text x="' + (x0 + lw + 6).toFixed(1) + '" y="' + (y + 11) + '" text-anchor="start" font-size="11.5" font-weight="800" fill="#111" opacity="' + Math.min(1, 0.25 + 0.75 * ap).toFixed(2) + '">' + it.label + '</text>');
    y += 22;
  });
  var W = x0 + L + 76, Htot = y + 4;
  return '<svg viewBox="0 0 ' + W + ' ' + Htot + '" role="img" aria-label="Meterstab mit Holzleisten">' + o.join('') + '</svg>';
}

/* 3. Zahlenstrahl mit Lupe: oben von..von+1 (Zehntel), unten [zoom..zoom+0,1] (Hundertstel) */
function lupeSvg(von, zoom, opts){
  opts = opts || {};
  var x0 = 16, L = 248, y1 = 26, y2 = 86;
  var zv = opts.zoomView != null ? opts.zoomView : zoom;
  var zo = opts.zoomOpen != null ? Math.max(0, Math.min(1, opts.zoomOpen)) : 1;
  var X1 = function(v){ return x0 + (v - von) * L; };
  var X2 = function(v){ return x0 + ((v - zv) * 10) * L; };
  var a = X1(zv), b = X1(clean(zv + 0.1));
  var yBot = y1 + 3 + (y2 - 3 - (y1 + 3)) * zo;
  var bx0 = a + (x0 - a) * zo, bx1 = b + (x0 + L - b) * zo;
  var cid = uid();
  var o = ['<defs><clipPath id="' + cid + '"><rect x="' + (x0 - 8) + '" y="' + (y2 - 26) + '" width="' + (L + 16) + '" height="54"/></clipPath></defs>'];
  o.push('<path d="M' + a.toFixed(1) + ' ' + (y1 + 3) + ' L' + bx0.toFixed(1) + ' ' + yBot.toFixed(1) + ' H' + bx1.toFixed(1) + ' L' + b.toFixed(1) + ' ' + (y1 + 3) + ' Z" fill="var(--t)" stroke="#999" stroke-width="0.8" stroke-dasharray="3 2"/>');
  o.push('<rect x="' + a.toFixed(1) + '" y="' + (y1 - 3) + '" width="' + (b - a).toFixed(1) + '" height="6" fill="var(--af)"/>');

  function zeichneStrahlOben(y, Xfn, startVal, stp){
    o.push('<line x1="' + (x0 - 6) + '" y1="' + y + '" x2="' + (x0 + L + 6) + '" y2="' + y + '" stroke="#333" stroke-width="1.5"/>');
    for (var k = 0; k <= 10; k++){
      var v = clean(startVal + k * stp);
      var xx = Xfn(v);
      var big = (k === 0 || k === 5 || k === 10);
      var h = big ? 6 : 3.5;
      o.push('<line x1="' + xx.toFixed(1) + '" y1="' + (y - h) + '" x2="' + xx.toFixed(1) + '" y2="' + (y + h) + '" stroke="#333" stroke-width="' + (big ? '1.5' : '1') + '"/>');
      if (big){
        o.push('<text x="' + xx.toFixed(1) + '" y="' + (y + 16) + '" text-anchor="middle" font-size="11" font-weight="800" fill="#222">' + fmt(v) + '</text>');
      }
    }
  }
  zeichneStrahlOben(y1, X1, von, 0.1);

  var baseZ = Math.round(zv * 10) / 10;
  var low = ['<line x1="' + (x0 - 6) + '" y1="' + y2 + '" x2="' + (x0 + L + 6) + '" y2="' + y2 + '" stroke="#333" stroke-width="1.5"/>'];
  var kMin = opts.zoomView != null ? -10 : 0, kMax = opts.zoomView != null ? 20 : 10;
  for (var k = kMin; k <= kMax; k++){
    var v2 = clean(baseZ + k * 0.01);
    if (v2 < von - 1e-6 || v2 > von + 1 + 1e-6) continue;
    var xx2 = X2(v2);
    if (xx2 < x0 - 12 || xx2 > x0 + L + 12) continue;
    var kMod = ((k % 10) + 10) % 10;
    var big2 = (kMod === 0 || kMod === 5);
    var h2 = big2 ? 6 : 3.5;
    low.push('<line x1="' + xx2.toFixed(1) + '" y1="' + (y2 - h2) + '" x2="' + xx2.toFixed(1) + '" y2="' + (y2 + h2) + '" stroke="#333" stroke-width="' + (big2 ? '1.5' : '1') + '"/>');
    if (big2){
      low.push('<text x="' + xx2.toFixed(1) + '" y="' + (y2 + 16) + '" text-anchor="middle" font-size="11" font-weight="800" fill="#222">' + fmt(v2) + '</text>');
    }
  }

  if (opts.marker != null){
    var m = opts.marker;
    var mx1 = X1(m);
    o.push('<circle cx="' + mx1.toFixed(1) + '" cy="' + y1 + '" r="4" fill="var(--a)" stroke="#fff" stroke-width="1.2"/>');
    if (m >= zv - 0.12 && m <= zv + 0.22){
      var mx2 = X2(m);
      low.push('<circle cx="' + mx2.toFixed(1) + '" cy="' + y2 + '" r="5" fill="var(--mk)" stroke="#fff" stroke-width="1.4" opacity="' + zo.toFixed(2) + '"/>');
      low.push('<text x="' + mx2.toFixed(1) + '" y="' + (y2 - 10) + '" text-anchor="middle" font-size="12" font-weight="800" fill="var(--mk)" opacity="' + zo.toFixed(2) + '">' + fmt(m) + '</text>');
    }
  }
  o.push('<g clip-path="url(#' + cid + ')">' + low.join('') + '</g>');
  function pfeil(y, xx, lab){
    o.push('<path d="M' + xx.toFixed(1) + ' ' + (y - 4) + ' l-4 -7 h8 z" fill="var(--a)"/>');
    o.push('<line x1="' + xx.toFixed(1) + '" y1="' + (y - 10) + '" x2="' + xx.toFixed(1) + '" y2="' + (y - 16) + '" stroke="var(--a)" stroke-width="1.5"/>');
    if (lab) o.push('<text x="' + xx.toFixed(1) + '" y="' + (y - 18) + '" text-anchor="middle" font-size="10.5" font-weight="800" fill="var(--a-dunkel)">' + lab + '</text>');
  }
  if (opts.pfeilOben != null) pfeil(y1, X1(opts.pfeilOben), opts.pfeilObenLab || '?');
  if (opts.pfeilUnten != null) pfeil(y2, X2(opts.pfeilUnten), opts.pfeilUntenLab || '?');

  return '<svg viewBox="0 0 ' + (x0 + L + 16) + ' ' + (y2 + 24) + '" role="img" aria-label="Zahlenstrahl mit Lupe">' + o.join('') + '</svg>';
}

/* 4. Rappen-Regel 0..10 Rp. */
function rappenRegelSvg(aktivRp){
  var x0 = 16, U = 22, y = 42;
  var X = function(k){ return x0 + k * U; };
  var zonen = [
    { a: -0.4, b: 2.5, x0: 0, x1: 2.5, txt: '→ 0', fill: 'var(--af)', min: 0, max: 2 },
    { a: 2.5, b: 7.5, x0: 2.5, x1: 7.5, txt: '→ 5', fill: 'var(--t)', min: 3, max: 7 },
    { a: 7.5, b: 10.4, x0: 7.5, x1: 10, txt: '→ 10', fill: 'var(--af)', min: 8, max: 10 }
  ];
  var o = [];
  zonen.forEach(function(z){
    var rx = X(z.x0) - (z.a < 0 ? 6 : 0);
    var rw = X(z.x1) - X(z.x0) + (z.a < 0 ? 6 : 0) + (z.b > 10 ? 6 : 0);
    var hit = aktivRp != null && aktivRp >= z.min && aktivRp <= z.max;
    o.push('<rect x="' + rx.toFixed(1) + '" y="' + (y - 26) + '" width="' + rw.toFixed(1) + '" height="24" fill="' + z.fill + '" stroke="' + (hit ? 'var(--a)' : '#fff') + '" stroke-width="' + (hit ? '2' : '1.2') + '"/>');
    o.push('<text x="' + ((X(z.x0) + X(z.x1)) / 2).toFixed(1) + '" y="' + (y - 10) + '" text-anchor="middle" font-size="11.5" font-weight="800" fill="var(--a-dunkel)">' + z.txt + '</text>');
  });
  o.push('<line x1="' + (x0 - 6) + '" y1="' + y + '" x2="' + (X(10) + 6) + '" y2="' + y + '" stroke="#333" stroke-width="1.5"/>');
  for (var k = 0; k <= 10; k++){
    var big = (k === 0 || k === 5 || k === 10);
    var isAkt = aktivRp === k;
    o.push('<line x1="' + X(k) + '" y1="' + (y - (big ? 6 : 3.5)) + '" x2="' + X(k) + '" y2="' + (y + (big ? 6 : 3.5)) + '" stroke="#333" stroke-width="' + (big ? '1.6' : '1') + '"/>');
    if (isAkt) o.push('<circle cx="' + X(k) + '" cy="' + y + '" r="4.5" fill="var(--mk)" stroke="#fff" stroke-width="1.3"/>');
    o.push('<text x="' + X(k) + '" y="' + (y + 17) + '" text-anchor="middle" font-size="' + (isAkt ? '12.5' : '10.5') + '" font-weight="' + (big || isAkt ? '800' : '600') + '" fill="' + (isAkt ? 'var(--mk)' : '#222') + '">' + k + '</text>');
  }
  o.push('<text x="' + (X(10) + 12) + '" y="' + (y + 17) + '" text-anchor="start" font-size="10" font-weight="700" fill="#666">Rp.</text>');
  return '<svg viewBox="0 0 ' + (X(10) + 34) + ' ' + (y + 24) + '" role="img" aria-label="Rappen-Rundungsregel">' + o.join('') + '</svg>';
}

/* 5. Rundungsstrahl (Stufe 0..3) */
function rundStrahlSvg(wert, lo, schritt, ziel, opts){
  opts = opts || {};
  var stufe = opts.stufe != null ? opts.stufe : 3;
  var format = opts.format || 'dz';
  var einh = opts.einheit != null ? opts.einheit : '';
  var animSt = opts.animStufe;
  var ap = opts.animProg != null ? Math.max(0, Math.min(1, opts.animProg)) : 1;
  var pw = opts.punktWert != null ? opts.punktWert : wert;
  var fLab = function(v){ return format === 'chf' ? chf(v) : fmt(v); };
  var x0 = 26, U = 21, y = 44;
  var X = function(v){ return x0 + ((v - lo) / schritt) * U; };
  var unten = Math.floor(wert / ziel + 1e-9) * ziel;
  var oben = clean(unten + ziel);
  var naeher = clean(Math.floor(wert / ziel + 0.5 + 1e-9) * ziel);
  var mid = uid();
  var o = ['<defs><marker id="' + mid + '" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 .5L10 5L0 9.5z" fill="var(--a)"/></marker></defs>'];
  o.push('<line x1="' + (x0 - 8) + '" y1="' + y + '" x2="' + (X(lo + 10 * schritt) + 8) + '" y2="' + y + '" stroke="#333" stroke-width="1.5"/>');
  for (var k = 0; k <= 10; k++){
    var v = clean(lo + k * schritt);
    var isTarget = Math.abs(v / ziel - Math.round(v / ziel)) < 1e-5;
    var h = isTarget ? 6 : 3.5;
    o.push('<line x1="' + X(v).toFixed(1) + '" y1="' + (y - h) + '" x2="' + X(v).toFixed(1) + '" y2="' + (y + h) + '" stroke="#333" stroke-width="' + (isTarget ? '1.6' : '1') + '"/>');
    if (isTarget){
      var nb = stufe >= 1 && (Math.abs(v - unten) < 1e-6 || Math.abs(v - oben) < 1e-6);
      o.push('<text x="' + X(v).toFixed(1) + '" y="' + (y + 20) + '" text-anchor="middle" font-size="11.5" font-weight="' + (nb ? '800' : '600') + '" fill="' + (nb ? 'var(--a-dunkel)' : '#333') + '">' + fLab(v) + '</text>');
      if (nb){
        var op1 = animSt === 1 ? ap.toFixed(2) : '1';
        o.push('<rect x="' + (X(v) - 20).toFixed(1) + '" y="' + (y + 8) + '" width="40" height="16" rx="3" fill="none" stroke="var(--a)" stroke-width="1.4" opacity="' + op1 + '"/>');
      }
    }
  }
  var p2 = animSt === 2 ? ap : 1;
  if (stufe >= 2){
    var yb = y + 32;
    [[unten, wert], [wert, oben]].forEach(function(p){
      var d = Math.round(Math.abs(p[1] - p[0]) / schritt * 10) / 10;
      var xFrom = X(wert);
      var xEnd = Math.abs(p[0] - wert) < 1e-6 ? X(p[1]) : X(p[0]);
      var xCur = xFrom + (xEnd - xFrom) * p2;
      var xaK = Math.min(xFrom, xCur), xbK = Math.max(xFrom, xCur);
      if (xbK - xaK > 1){
        o.push('<path d="M' + xaK.toFixed(1) + ' ' + (yb - 4) + ' V' + yb + ' H' + xbK.toFixed(1) + ' V' + (yb - 4) + '" fill="none" stroke="#777" stroke-width="1"/>');
      }
      o.push('<text x="' + ((X(p[0]) + X(p[1])) / 2).toFixed(1) + '" y="' + (yb + 12) + '" text-anchor="middle" font-size="10.5" font-weight="700" fill="#333" opacity="' + p2.toFixed(2) + '">' + fmt(d) + (einh ? ' ' + einh : '') + '</text>');
    });
  }
  if (stufe >= 3){
    var p3 = animSt === 3 ? ap : 1;
    var xa = X(wert), xb = X(naeher);
    var sgn = xb >= xa ? 1 : -1;
    if (p3 > 0.02){
      o.push('<path d="' + quadSubPath(xa + sgn * 3, y - 22, (xa + xb) / 2, y - 38, xb - sgn * 1, y - 7, p3) + '" fill="none" stroke="var(--a)" stroke-width="1.8" marker-end="url(#' + mid + ')"/>');
    }
    if (animSt != null){
      o.push('<circle cx="' + xa.toFixed(1) + '" cy="' + y + '" r="4" fill="#fff" stroke="var(--a)" stroke-width="1.5" opacity="0.65"/>');
      var xDot = xa + (xb - xa) * p3;
      o.push('<circle cx="' + xDot.toFixed(1) + '" cy="' + y + '" r="4.8" fill="var(--mk)" stroke="#fff" stroke-width="1.2"/>');
    } else {
      o.push('<circle cx="' + X(pw).toFixed(1) + '" cy="' + y + '" r="4.5" fill="var(--a)"/>');
    }
  } else {
    o.push('<circle cx="' + X(pw).toFixed(1) + '" cy="' + y + '" r="4.5" fill="var(--a)"/>');
  }
  o.push('<text x="' + X(pw).toFixed(1) + '" y="' + (y - 9) + '" text-anchor="middle" font-size="12.5" font-weight="800" fill="var(--a-dunkel)">' + (format === 'chf' ? 'CHF ' + fLab(wert) : fLab(wert)) + '</text>');
  var W = X(lo + 10 * schritt) + 26;
  var Htot = y + (stufe >= 2 ? 48 : 28);
  return '<svg viewBox="0 0 ' + W.toFixed(1) + ' ' + Htot + '" role="img" aria-label="Rundungsstrahl">' + o.join('') + '</svg>';
}

/* 6. Rechenstrich mit Geld (Rueckgeld durch Ergaenzen) */
function rechenstrichSvg(start, ziele, opts){
  opts = opts || {};
  var pts = [start].concat(ziele);
  var stufe = opts.stufe != null ? opts.stufe : ziele.length;
  var ai = opts.animIdx;
  var ap = opts.animProg != null ? Math.max(0, Math.min(1, opts.animProg)) : 1;
  var pos = [24];
  var br = [];
  for (var i = 0; i < ziele.length; i++){
    br.push(Math.max(46, (pts[i + 1] - pts[i]) * 18));
  }
  var sumBr = br.reduce(function(a, b){ return a + b; }, 0) || 1;
  var sc = 210 / sumBr;
  for (var k = 0; k < br.length; k++) pos.push(pos[k] + br[k] * sc);
  var y = 46, mid = uid();
  var o = ['<defs><marker id="' + mid + '" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 .5L10 5L0 9.5z" fill="var(--a)"/></marker></defs>'];
  o.push('<line x1="12" y1="' + y + '" x2="' + (pos[pos.length - 1] + 12).toFixed(1) + '" y2="' + y + '" stroke="#333" stroke-width="1.6"/>');
  for (var j = 0; j < pts.length; j++){
    var visible = (j === 0 || j <= stufe || j === pts.length - 1);
    var opTick = (ai != null && j === ai + 1) ? Math.max(0, Math.min(1, (ap - 0.65) / 0.35)) : 1;
    o.push('<line x1="' + pos[j].toFixed(1) + '" y1="' + (y - 5) + '" x2="' + pos[j].toFixed(1) + '" y2="' + (y + 5) + '" stroke="#333" stroke-width="1.5"/>');
    if (visible){
      o.push('<text x="' + pos[j].toFixed(1) + '" y="' + (y + 18) + '" text-anchor="middle" font-size="11.5" font-weight="' + (j === 0 || j === pts.length - 1 ? '800' : '600') + '" fill="#111" opacity="' + (j === 0 || j === pts.length - 1 ? 1 : opTick).toFixed(2) + '">' + chf(pts[j]) + '</text>');
    }
  }
  for (var s = 0; s < Math.min(stufe, ziele.length); s++){
    var x1 = pos[s], x2 = pos[s + 1], xm = (x1 + x2) / 2;
    var ps = (ai != null && s === ai) ? ap : 1;
    var opLab = (ai != null && s === ai) ? Math.min(1, Math.max(0, (ps - 0.25) / 0.4)) : 1;
    if (ps > 0.02){
      o.push('<path d="' + quadSubPath(x1 + 3, y - 6, xm, y - 32, x2 - 3, y - 6, ps) + '" fill="none" stroke="var(--a)" stroke-width="1.8" marker-end="url(#' + mid + ')"/>');
    }
    o.push('<text x="' + xm.toFixed(1) + '" y="' + (y - 24) + '" text-anchor="middle" font-size="11.5" font-weight="800" fill="var(--a-dunkel)" opacity="' + opLab.toFixed(2) + '">+ CHF ' + chf(pts[s + 1] - pts[s]) + '</text>');
  }
  var Htot = y + 24;
  if (opts.summe && stufe >= ziele.length){
    var yb = y + 28;
    var opSum = (ai != null && ai === ziele.length - 1) ? Math.max(0, Math.min(1, (ap - 0.7) / 0.3)) : 1;
    o.push('<g opacity="' + opSum.toFixed(2) + '"><path d="M' + pos[0].toFixed(1) + ' ' + (yb - 4) + ' V' + yb + ' H' + pos[pos.length - 1].toFixed(1) + ' V' + (yb - 4) + '" fill="none" stroke="var(--a)" stroke-width="1.4"/>');
    o.push('<text x="' + ((pos[0] + pos[pos.length - 1]) / 2).toFixed(1) + '" y="' + (yb + 14) + '" text-anchor="middle" font-size="12" font-weight="800" fill="var(--a-dunkel)">Rückgeld: CHF ' + chf(pts[pts.length - 1] - pts[0]) + '</text></g>');
    Htot = yb + 20;
  }
  return '<svg viewBox="0 0 ' + (pos[pos.length - 1] + 24).toFixed(1) + ' ' + Htot + '" role="img" aria-label="Rechenstrich Rückgeld">' + o.join('') + '</svg>';
}

/* 7. Faktor-Strahl 0..2,5 + Kabelbalken (S. 8) */
function faktorStrahlSvg(aktiv){
  var x0 = 14, U = 96, y = 44;
  var X = function(v){ return x0 + v * U; };
  var o = [];
  o.push('<rect x="' + X(0) + '" y="6" width="' + (X(1) - X(0)) + '" height="30" fill="#fff" stroke="#bbb" stroke-width="1"/>');
  o.push('<rect x="' + X(1) + '" y="6" width="' + (X(2.5) - X(1)) + '" height="30" fill="var(--af)" stroke="var(--a)" stroke-width="1"/>');
  o.push('<text x="' + ((X(0) + X(1)) / 2) + '" y="19" text-anchor="middle" font-size="10.5" font-weight="800" fill="#111">mal (&lt; 1): kleiner</text>');
  o.push('<text x="' + ((X(0) + X(1)) / 2) + '" y="31" text-anchor="middle" font-size="10" font-weight="600" fill="#555">geteilt: grösser</text>');
  o.push('<text x="' + ((X(1) + X(2.5)) / 2) + '" y="19" text-anchor="middle" font-size="10.5" font-weight="800" fill="var(--a-dunkel)">mal (&gt; 1): grösser</text>');
  o.push('<text x="' + ((X(1) + X(2.5)) / 2) + '" y="31" text-anchor="middle" font-size="10" font-weight="600" fill="#444">geteilt: kleiner</text>');
  o.push('<line x1="' + (X(0) - 4) + '" y1="' + y + '" x2="' + (X(2.5) + 6) + '" y2="' + y + '" stroke="#333" stroke-width="1.6"/>');
  [0, 0.5, 1, 1.5, 2, 2.5].forEach(function(v){
    var eins = v === 1;
    o.push('<line x1="' + X(v) + '" y1="' + (y - (eins ? 8 : 4)) + '" x2="' + X(v) + '" y2="' + (y + (eins ? 6 : 4)) + '" stroke="' + (eins ? 'var(--a)' : '#333') + '" stroke-width="' + (eins ? '2.4' : '1') + '"/>');
    o.push('<text x="' + X(v) + '" y="' + (y + 16) + '" text-anchor="middle" font-size="' + (eins ? '12' : '10') + '" font-weight="' + (eins ? '800' : '600') + '" fill="' + (eins ? 'var(--a-dunkel)' : '#333') + '">' + fmt(v) + '</text>');
  });
  if (aktiv != null && aktiv <= 2.5){
    o.push('<circle cx="' + X(aktiv).toFixed(1) + '" cy="' + y + '" r="5" fill="var(--mk)" stroke="#fff" stroke-width="1.5"/>');
  }
  return '<svg viewBox="0 0 ' + (X(2.5) + 14) + ' ' + (y + 22) + '" role="img" aria-label="Faktorstrahl">' + o.join('') + '</svg>';
}

function kabelSvg(op, basis, fak, opts){
  opts = opts || {};
  var erg = op === 'mal' ? clean(basis * fak) : clean(basis / fak);
  var W = 280, Htot = 84, bx = 14;
  var o = [];
  if (op === 'mal'){
    var maxW = 190;
    var ref = Math.max(1, fak, 2);
    var u1 = Math.min(95, maxW / ref);
    var w2 = Math.max(12, fak * u1);
    o.push('<rect x="' + bx + '" y="10" width="' + u1.toFixed(1) + '" height="22" rx="3" fill="#fff" stroke="#333" stroke-width="1.3"/>');
    o.push('<text x="' + (bx + u1 + 8).toFixed(1) + '" y="25" font-size="11.5" font-weight="700" fill="#333">1 m: CHF ' + chf(basis) + '</text>');
    o.push('<rect x="' + bx + '" y="46" width="' + Math.min(248, w2).toFixed(1) + '" height="22" rx="3" fill="var(--af)" stroke="var(--a)" stroke-width="1.5"/>');
    var xLab = Math.min(200, bx + w2 + 8);
    if (bx + w2 > 180){
      o.push('<text x="' + (bx + 8) + '" y="61" font-size="11.5" font-weight="800" fill="var(--a-dunkel)">' + fmt(fak) + ' m: CHF ' + chf(erg) + '</text>');
    } else {
      o.push('<text x="' + xLab.toFixed(1) + '" y="61" font-size="11.5" font-weight="800" fill="var(--a-dunkel)">' + fmt(fak) + ' m: CHF ' + chf(erg) + '</text>');
    }
  } else {
    var totalW = 240;
    var nTeile = erg <= 40 ? Math.max(1, Math.round(erg)) : 8;
    var tw = totalW / nTeile;
    for (var i = 0; i < nTeile; i++){
      o.push('<rect x="' + (bx + i * tw).toFixed(1) + '" y="14" width="' + (tw - 2).toFixed(1) + '" height="26" rx="3" fill="var(--af)" stroke="#333" stroke-width="1"/>');
      if (tw >= 20 && i < 10){
        o.push('<text x="' + (bx + i * tw + (tw - 2) / 2).toFixed(1) + '" y="31" text-anchor="middle" font-size="10.5" font-weight="800" fill="var(--a-dunkel)">' + (i + 1) + '</text>');
      }
    }
    o.push('<text x="' + (bx + totalW / 2) + '" y="62" text-anchor="middle" font-size="12" font-weight="800" fill="var(--a-dunkel)">' + fmt(basis) + ' : ' + fmt(fak) + ' = ' + fmt(erg) + ' Stücke zu ' + fmt(fak) + '</text>');
  }
  return '<svg viewBox="0 0 ' + W + ' ' + Htot + '" role="img" aria-label="Balkenmodell">' + o.join('') + '</svg>';
}

/* 8. Komma-Sprung (S. 9) */
function kommaSprungSvg(ziffern, von, nach, lab){
  var C = 24, x0 = 10, y = 28, mid = uid();
  var o = ['<defs><marker id="' + mid + '" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 .5L10 5L0 9.5z" fill="var(--a)"/></marker></defs>'];
  for (var k = 0; k < ziffern.length; k++){
    o.push('<rect x="' + (x0 + k * C) + '" y="' + y + '" width="' + C + '" height="26" fill="#fff" stroke="#999" stroke-width="1"/>');
    o.push('<text x="' + (x0 + k * C + C / 2) + '" y="' + (y + 19) + '" text-anchor="middle" font-size="16" font-weight="700" fill="#111">' + ziffern[k] + '</text>');
  }
  var xa = x0 + von * C, xb = x0 + nach * C;
  o.push(kommaPfad(xa, y + 21, 0.9, '#c8c8c8'));
  o.push(kommaPfad(xb, y + 21, 0.95, 'var(--a)'));
  o.push('<path d="M' + (xa + (xb > xa ? 2 : -2)) + ' ' + (y - 3) + ' Q' + ((xa + xb) / 2) + ' ' + (y - 20) + ' ' + (xb + (xb > xa ? -2 : 2)) + ' ' + (y - 5) + '" fill="none" stroke="var(--a)" stroke-width="1.6" marker-end="url(#' + mid + ')"/>');
  o.push('<text x="' + ((xa + xb) / 2) + '" y="' + (y - 17) + '" text-anchor="middle" font-size="11.5" font-weight="800" fill="var(--a-dunkel)">' + lab + '</text>');
  var W = Math.max(120, x0 + ziffern.length * C + 12);
  return '<svg viewBox="0 0 ' + W + ' ' + (y + 34) + '" role="img" aria-label="Komma springt">' + o.join('') + '</svg>';
}

/* 9. Taschenrechner-SVG (S. 9) */
function rechnerSvg(anzeige, opts){
  opts = opts || {};
  var W = 124, Htot = 96;
  var o = ['<svg viewBox="0 0 ' + W + ' ' + Htot + '" role="img" aria-label="Taschenrechner zeigt ' + anzeige + '">'];
  o.push('<rect x="12" y="4" width="100" height="88" rx="8" fill="#fff" stroke="#333" stroke-width="1.6"/>');
  o.push('<rect x="19" y="11" width="86" height="24" rx="3" fill="' + (opts.status === 'falsch' ? '#fdecea' : opts.status === 'ok' ? '#e7f5ed' : '#ececec') + '" stroke="#999" stroke-width="1"/>');
  o.push('<text x="99" y="29" text-anchor="end" font-family="monospace" font-size="16.5" font-weight="800" fill="#111">' + anzeige + '</text>');
  if (opts.status === 'falsch'){
    o.push('<line x1="23" y1="30" x2="101" y2="15" stroke="var(--falsch)" stroke-width="2.2"/>');
  }
  for (var r = 0; r < 3; r++){
    for (var c = 0; c < 4; c++){
      o.push('<rect x="' + (20 + c * 21.5) + '" y="' + (42 + r * 15) + '" width="17" height="11.5" rx="2" fill="#f7f7f7" stroke="#bbb" stroke-width="0.9"/>');
    }
  }
  o.push('</svg>');
  return o.join('');
}

/* Ziffern-Blatt von unten (keine Systemtastatur) */
function openBlatt(opts){
  if (typeof document === 'undefined' || !document.createElement) return;
  var val = String(opts.start != null ? opts.start : '').replace('.', ',');
  var komma = opts.komma !== false;
  var hg = document.createElement('div');
  hg.className = 'blatt-hg';
  hg.innerHTML =
    '<div class="blatt" role="dialog" aria-modal="true" aria-label="' + (opts.titel || 'Zahl eingeben') + '">'
    + '<div class="bkopf"><span>' + (opts.titel || 'Zahl eingeben') + '</span><button type="button" class="x" aria-label="Schliessen"><svg viewBox="0 0 24 24" stroke="#111" stroke-width="2.5" stroke-linecap="round"><path d="M5 5l14 14M19 5L5 19"/></svg></button></div>'
    + '<div class="bwert" id="d3-bw">' + (val || '0') + '</div>'
    + '<p class="bhin" id="d3-bh">' + (opts.hinweis || '') + '</p>'
    + '<div class="tasten">'
      + ['1','2','3','4','5','6','7','8','9', komma ? ',' : 'zur','0', komma ? 'zur' : 'ok'].map(function(k){
          if (k === 'zur') return '<button type="button" class="leise" data-k="zur" aria-label="Löschen">⌫</button>';
          if (k === 'ok') return '<button type="button" class="ok" data-k="ok">OK</button>';
          if (k === ',') return '<button type="button" class="zeichen" data-k=",">,</button>';
          return '<button type="button" data-k="' + k + '">' + k + '</button>';
        }).join('')
    + '</div>'
    + (komma ? '<div class="unter"><button type="button" class="btn prim" id="d3-ok" style="flex:1">Übernehmen</button></div>' : '')
    + '</div>';
  document.body.appendChild(hg);
  var bw = hg.querySelector('#d3-bw');
  var bh = hg.querySelector('#d3-bh');
  function close(){ if (hg.parentNode) hg.parentNode.removeChild(hg); }
  function upd(){ bw.textContent = val === '' ? '0' : val; }
  function commit(){
    var num = Number(val.replace(',', '.'));
    if (isNaN(num) || (opts.min != null && num < opts.min) || (opts.max != null && num > opts.max)){
      bh.className = 'bhin fehler';
      bh.textContent = 'Bitte zwischen ' + fmt(opts.min || 0) + ' und ' + fmt(opts.max || 100) + ' wählen.';
      return;
    }
    close();
    if (opts.onOk) opts.onOk(clean(num));
  }
  hg.querySelector('.x').addEventListener('click', close);
  hg.addEventListener('click', function(e){ if (e.target === hg) close(); });
  hg.querySelectorAll('.tasten button').forEach(function(b){
    b.addEventListener('click', function(){
      var k = b.dataset.k;
      if (k === 'ok'){ commit(); return; }
      if (k === 'zur'){ val = val.slice(0, -1); upd(); return; }
      if (k === ','){ if (val.indexOf(',') < 0) val = (val === '' ? '0' : val) + ','; upd(); return; }
      if (val === '0') val = k;
      else if (val.length < 7) val += k;
      upd();
    });
  });
  var okBtn = hg.querySelector('#d3-ok');
  if (okBtn) okBtn.addEventListener('click', commit);
}

MB.d3 = {
  clean: clean,
  fmt: fmt,
  fmt2: fmt2,
  dot2: dot2,
  chf: chf,
  runde5: runde5,
  rundeStelle: rundeStelle,
  anim: anim,
  H: H,
  wort: wort,
  zTok: zTok,
  shuffle: shuffle,
  r: MB.zufall,
  wahl: MB.wahl,
  stellentafelSvg: stellentafelSvg,
  meterstabSvg: meterstabSvg,
  lupeSvg: lupeSvg,
  rappenRegelSvg: rappenRegelSvg,
  rundStrahlSvg: rundStrahlSvg,
  rechenstrichSvg: rechenstrichSvg,
  faktorStrahlSvg: faktorStrahlSvg,
  kabelSvg: kabelSvg,
  kommaSprungSvg: kommaSprungSvg,
  rechnerSvg: rechnerSvg,
  openBlatt: openBlatt
};
})();
