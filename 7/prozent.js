/* Dossier 5 «Prozentrechnen» (Gemini Neo): gemeinsame Helfer für alle D7-Seiten
   (nach gemeinsam/basis.js einbinden). */
(function(){
'use strict';
var MB = window.MB;
var NS = 'http://www.w3.org/2000/svg';

MB.ggt = function(a, b){ a = Math.abs(a); b = Math.abs(b); while (b){ var t = a % b; a = b; b = t; } return a; };

/* Exakte 5-Rappen-Rundung fuer Geldbetraege (wie Schweizer Kassenrundung) */
MB.runde5 = function(v){ return Math.round(Math.round(v * 1000) / 50) * 5 / 100; };

/* Kompakte Dreisatz-Tabelle als SVG fuer Trainer-Seiten (passt ueber .frage auf 375x667) */
MB.dreisatzSVG = function(sp1, sp2, zeilen, pfeilL, pfeilR){
  var W = 252, H = 92, tx = 44, tw = 164, mx = 122, ty = 4, hh = 20, rh = 22;
  var o = ['<svg width="242" height="88" viewBox="0 0 ' + W + ' ' + H + '" style="display:block;max-width:100%;height:auto" role="img" aria-label="Dreisatz-Tabelle">'];
  o.push('<defs><marker id="ds_pf" viewBox="0 0 10 10" refX="7.5" refY="5" markerWidth="4.2" markerHeight="4.2" orient="auto"><path d="M0 .5L10 5L0 9.5z" fill="#5e4a8c"/></marker></defs>');
  o.push('<rect x="' + tx + '" y="' + ty + '" width="' + tw + '" height="' + (hh + 3 * rh) + '" rx="5" fill="#fff" stroke="#333" stroke-width="1.4"/>');
  o.push('<path d="M' + (tx + 4) + ' ' + ty + ' H' + (tx + tw - 4) + ' Q' + (tx + tw) + ' ' + ty + ' ' + (tx + tw) + ' ' + (ty + 4) + ' V' + (ty + hh) + ' H' + tx + ' V' + (ty + 4) + ' Q' + tx + ' ' + ty + ' ' + (tx + 4) + ' ' + ty + 'Z" fill="#ebe7f3"/>');
  o.push('<line x1="' + mx + '" y1="' + ty + '" x2="' + mx + '" y2="' + (ty + hh + 3 * rh) + '" stroke="#333" stroke-width="1.2"/>');
  o.push('<line x1="' + tx + '" y1="' + (ty + hh) + '" x2="' + (tx + tw) + '" y2="' + (ty + hh) + '" stroke="#333" stroke-width="1.2"/>');
  o.push('<line x1="' + tx + '" y1="' + (ty + hh + rh) + '" x2="' + (tx + tw) + '" y2="' + (ty + hh + rh) + '" stroke="#ccc" stroke-width="1"/>');
  o.push('<line x1="' + tx + '" y1="' + (ty + hh + 2 * rh) + '" x2="' + (tx + tw) + '" y2="' + (ty + hh + 2 * rh) + '" stroke="#ccc" stroke-width="1"/>');
  o.push('<text x="' + ((tx + mx) / 2) + '" y="' + (ty + 14) + '" text-anchor="middle" font-size="11" font-weight="800" fill="#333">' + sp1 + '</text>');
  o.push('<text x="' + ((mx + tx + tw) / 2) + '" y="' + (ty + 14) + '" text-anchor="middle" font-size="11" font-weight="800" fill="#333">' + sp2 + '</text>');
  for (var i = 0; i < 3; i++){
    var ry = ty + hh + i * rh;
    var zL = zeilen[i][0], zR = zeilen[i][1];
    if (i === 2) o.push('<rect x="' + (tx + 1) + '" y="' + (ry + 1) + '" width="' + (tw - 2) + '" height="' + (rh - 2) + '" rx="3" fill="#ebe7f3" opacity=".65"/>');
    var cL = i === 0 ? '#111' : '#493870';
    var cR = zR === '?' ? '#5e4a8c' : i === 0 ? '#111' : '#493870';
    o.push('<text x="' + ((tx + mx) / 2) + '" y="' + (ry + 15) + '" text-anchor="middle" font-size="11.5" font-weight="800" fill="' + cL + '">' + zL + '</text>');
    o.push('<text x="' + ((mx + tx + tw) / 2) + '" y="' + (ry + 15) + '" text-anchor="middle" font-size="11.5" font-weight="800" fill="' + cR + '">' + zR + '</text>');
  }
  var y1 = ty + hh + rh * 0.45, y2a = ty + hh + rh * 1.38, y2b = ty + hh + rh * 1.62, y3 = ty + hh + rh * 2.55;
  if (pfeilL){
    if (pfeilL[0]){
      o.push('<path d="M' + (tx - 4) + ' ' + y1 + ' C' + (tx - 22) + ' ' + y1 + ',' + (tx - 22) + ' ' + y2a + ',' + (tx - 5) + ' ' + y2a + '" fill="none" stroke="#5e4a8c" stroke-width="1.5" marker-end="url(#ds_pf)"/>');
      o.push('<text x="' + (tx - 22) + '" y="' + ((y1 + y2a) / 2 + 3.5) + '" text-anchor="end" font-size="10" font-weight="800" fill="#493870">' + pfeilL[0] + '</text>');
    }
    if (pfeilL[1]){
      o.push('<path d="M' + (tx - 4) + ' ' + y2b + ' C' + (tx - 22) + ' ' + y2b + ',' + (tx - 22) + ' ' + y3 + ',' + (tx - 5) + ' ' + y3 + '" fill="none" stroke="#5e4a8c" stroke-width="1.5" marker-end="url(#ds_pf)"/>');
      o.push('<text x="' + (tx - 22) + '" y="' + ((y2b + y3) / 2 + 3.5) + '" text-anchor="end" font-size="10" font-weight="800" fill="#493870">' + pfeilL[1] + '</text>');
    }
  }
  if (pfeilR){
    if (pfeilR[0]){
      o.push('<path d="M' + (tx + tw + 4) + ' ' + y1 + ' C' + (tx + tw + 22) + ' ' + y1 + ',' + (tx + tw + 22) + ' ' + y2a + ',' + (tx + tw + 5) + ' ' + y2a + '" fill="none" stroke="#5e4a8c" stroke-width="1.5" marker-end="url(#ds_pf)"/>');
      o.push('<text x="' + (tx + tw + 22) + '" y="' + ((y1 + y2a) / 2 + 3.5) + '" font-size="10" font-weight="800" fill="#493870">' + pfeilR[0] + '</text>');
    }
    if (pfeilR[1]){
      o.push('<path d="M' + (tx + tw + 4) + ' ' + y2b + ' C' + (tx + tw + 22) + ' ' + y2b + ',' + (tx + tw + 22) + ' ' + y3 + ',' + (tx + tw + 5) + ' ' + y3 + '" fill="none" stroke="#5e4a8c" stroke-width="1.5" marker-end="url(#ds_pf)"/>');
      o.push('<text x="' + (tx + tw + 22) + '" y="' + ((y2b + y3) / 2 + 3.5) + '" font-size="10" font-weight="800" fill="#493870">' + pfeilR[1] + '</text>');
    }
  }
  o.push('</svg>');
  return o.join('');
};

/* Stapelbruch als HTML (identisch zu D2) */
MB.fr = function(z, n, cls){
  return '<span class="fr' + (cls ? ' ' + cls : '') + '" role="img" aria-label="' + z + ' durch ' + n + '">'
    + '<span class="fz">' + MB.fmt(z) + '</span><span class="fn">' + MB.fmt(n) + '</span></span>';
};

/* Schweizer Geldformat: ganze Beträge mit .–, sonst zwei Dezimalstellen mit Punkt (CHF 7.20) */
MB.chf = function(v){
  var neg = v < 0; v = Math.abs(Math.round(v * 100) / 100);
  var r = Math.round(v * 100);
  var ganz = Math.floor(r / 100), rap = r % 100;
  var gs = String(ganz);
  if (ganz >= 10000) gs = gs.replace(/\B(?=(\d{3})+(?!\d))/g, '\u202f');
  var s = rap === 0 ? gs + '.–' : gs + '.' + ('0' + rap).slice(-2);
  return (neg ? MB.M : '') + 'CHF\u00a0' + s;
};

MB.svg = function(tag, attrs, text){
  var e = document.createElementNS(NS, tag);
  if (attrs) for (var k in attrs) e.setAttribute(k, attrs[k]);
  if (text != null) e.textContent = text;
  return e;
};

/* Hunderterfeld als kompaktes SVG (10x10 Felder, p Felder gefärbt in Violett hell, 5x5-Kreuz betont) */
MB.hunderterSVG = function(p, opts){
  opts = opts || {};
  var n = Math.max(0, Math.min(100, Math.round(p)));
  var S = 110, pad = 2, cell = (S - 2 * pad) / 10;
  var w = opts.px || 132;
  var fill = opts.rot ? '#f9e3e1' : 'var(--af)';
  var stroke = opts.rot ? '#b3261e' : '#333';
  var out = ['<svg width="' + w + '" height="' + w + '" viewBox="0 0 ' + S + ' ' + S + '" role="img" aria-label="Hunderterfeld, ' + n + ' von 100 Feldern gefärbt">'];
  out.push('<rect x="' + pad + '" y="' + pad + '" width="' + (S - 2 * pad) + '" height="' + (S - 2 * pad) + '" fill="#fff"/>');
  for (var i = 0; i < n; i++){
    var r = Math.floor(i / 10), c = i % 10;
    out.push('<rect x="' + (pad + c * cell).toFixed(2) + '" y="' + (pad + r * cell).toFixed(2) + '" width="' + cell.toFixed(2) + '" height="' + cell.toFixed(2) + '" fill="' + fill + '"/>');
  }
  for (var g = 1; g < 10; g++){
    var pos = (pad + g * cell).toFixed(2);
    var dick = g === 5;
    out.push('<line x1="' + pos + '" y1="' + pad + '" x2="' + pos + '" y2="' + (S - pad) + '" stroke="' + (dick ? '#493870' : '#bbb') + '" stroke-width="' + (dick ? 1.5 : 0.7) + '"/>');
    out.push('<line x1="' + pad + '" y1="' + pos + '" x2="' + (S - pad) + '" y2="' + pos + '" stroke="' + (dick ? '#493870' : '#bbb') + '" stroke-width="' + (dick ? 1.5 : 0.7) + '"/>');
  }
  out.push('<rect x="' + pad + '" y="' + pad + '" width="' + (S - 2 * pad) + '" height="' + (S - 2 * pad) + '" fill="none" stroke="' + stroke + '" stroke-width="1.8"/>');
  out.push('</svg>');
  return out.join('');
};

/* Komma-Sprung-SVG für Lösungswege: zeigt 2 Stellen nach links (p : 100 = 0,xx) */
MB.kommaSprungSVG = function(p){
  var dec = Math.round(p * 1000) / 100000;
  var pTxt = MB.fmt(p) + ' %';
  var dTxt = MB.fmt(dec);
  return '<svg viewBox="0 0 260 62" style="max-width:250px;display:block;margin:6px auto 2px" role="img" aria-label="' + pTxt + ' entspricht ' + MB.fmt(p) + ' geteilt durch 100 gleich ' + dTxt + '">'
    + '<text x="46" y="38" text-anchor="middle" font-size="16" font-weight="800" fill="#111">' + pTxt + '</text>'
    + '<path d="M84 33 Q130 18 176 33" fill="none" stroke="#5e4a8c" stroke-width="2" stroke-linecap="round"/>'
    + '<polygon points="178,34 170,28 172,36" fill="#5e4a8c"/>'
    + '<rect x="96" y="1" width="68" height="17" rx="4" fill="#ebe7f3"/>'
    + '<text x="130" y="13.5" text-anchor="middle" font-size="12" font-weight="800" fill="#493870">' + MB.fmt(p) + ' : 100</text>'
    + '<text x="130" y="55" text-anchor="middle" font-size="11.5" font-weight="700" fill="#555">Komma 2 Stellen links</text>'
    + '<text x="214" y="38" text-anchor="middle" font-size="16" font-weight="800" fill="#493870">' + dTxt + '</text>'
    + '</svg>';
};

MB.r1 = function(x){ return Math.round(x * 10) / 10; };

MB.anim = function(von, ziel, dauer, onFrame, onDone){
  if (MB.reduziert || Math.abs(ziel - von) < 0.001){
    onFrame(ziel, 1);
    if (onDone) onDone();
    return { stop: function(){} };
  }
  var id = null, t0 = null;
  function step(t){
    if (t0 === null) t0 = t;
    var x = Math.min(1, (t - t0) / dauer);
    var e = x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2;
    onFrame(von + (ziel - von) * e, x);
    if (x < 1) id = requestAnimationFrame(step);
    else { id = null; onFrame(ziel, 1); if (onDone) onDone(); }
  }
  id = requestAnimationFrame(step);
  return { stop: function(){ if (id !== null){ cancelAnimationFrame(id); id = null; } } };
};
})();
