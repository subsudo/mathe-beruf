/* Dossier 5 «Zuordnungen und Dreisatz»: gemeinsame Helfer und SVGs (nach gemeinsam/basis.js laden). */
(function(){
'use strict';
var MB = window.MB;

function clean(x){
  return Math.round(x * 1e6) / 1e6;
}

function fmt(x){
  return MB.fmt(clean(x));
}

function chf(x){
  /* Geld nach Schweizer Standard (ENTSCHEIDE.md): 3.60, 20.– */
  var r = Math.round(Math.abs(x) * 100), g = Math.floor(r / 100), rp = r % 100;
  return (x < 0 ? '−' : '') + MB.fmt(g) + (rp ? '.' + (rp < 10 ? '0' : '') + rp : '.–');
}

function geld(x){
  /* Geld in einer Rechnung: 6.40 : 8 = …, ganze Beträge ohne .– */
  var r = Math.round(Math.abs(x) * 100), g = Math.floor(r / 100), rp = r % 100;
  return (x < 0 ? '−' : '') + MB.fmt(g) + (rp ? '.' + (rp < 10 ? '0' : '') + rp : '');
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

function cubicSubPath(x0, y0, c1x, c1y, c2x, c2y, x1, y1, t){
  t = Math.max(0, Math.min(1, t));
  var q0x = x0 + (c1x - x0) * t, q0y = y0 + (c1y - y0) * t;
  var q1x = c1x + (c2x - c1x) * t, q1y = c1y + (c2y - c1y) * t;
  var q2x = c2x + (x1 - c2x) * t, q2y = c2y + (y1 - c2y) * t;
  var r0x = q0x + (q1x - q0x) * t, r0y = q0y + (q1y - q0y) * t;
  var r1x = q1x + (q2x - q1x) * t, r1y = q1y + (q2y - q1y) * t;
  var sx = r0x + (r1x - r0x) * t, sy = r0y + (r1y - r0y) * t;
  return {
    d: 'M' + x0.toFixed(1) + ' ' + y0.toFixed(1) + ' C' + q0x.toFixed(1) + ' ' + q0y.toFixed(1) + ',' + r0x.toFixed(1) + ' ' + r0y.toFixed(1) + ',' + sx.toFixed(1) + ' ' + sy.toFixed(1),
    x: sx, y: sy
  };
}

/* Kompakte Dreisatz-Tabelle als SVG (2 oder 3 Zeilen; Beere-Farben, optionale Pfeile). */
function dsSvg(sp1, sp2, zeilen, pfeilL, pfeilR, opts){
  opts = opts || {};
  var n = zeilen.length;
  var hh = 21, rh = 22, ty = 4, tx = 48, tw = 168, mx = tx + tw / 2;
  var Htot = ty + hh + n * rh + 6;
  var Wtot = 264;
  var umg = !!opts.umgekehrt;
  var hasAnim = opts.animProg != null;
  var p = hasAnim ? Math.max(0, Math.min(1, opts.animProg)) : 1;
  var animRow = opts.animRow != null ? opts.animRow : n - 1;
  var o = ['<svg viewBox="0 0 ' + Wtot + ' ' + Htot + '" role="img" aria-label="Dreisatz-Tabelle">'];
  o.push('<defs>');
  o.push('<marker id="d6p_l" viewBox="0 0 10 10" refX="7.5" refY="5" markerWidth="4.2" markerHeight="4.2" orient="auto"><path d="M0 .5L10 5L0 9.5z" fill="#ad3a5b"/></marker>');
  o.push('<marker id="d6p_r" viewBox="0 0 10 10" refX="7.5" refY="5" markerWidth="4.2" markerHeight="4.2" orient="auto"><path d="M0 .5L10 5L0 9.5z" fill="' + (umg ? '#1b65a6' : '#ad3a5b') + '"/></marker>');
  o.push('</defs>');
  o.push('<rect x="' + tx + '" y="' + ty + '" width="' + tw + '" height="' + (hh + n * rh) + '" rx="5" fill="#fff" stroke="#333" stroke-width="1.4"/>');
  o.push('<path d="M' + (tx + 4) + ' ' + ty + ' H' + (tx + tw - 4) + ' Q' + (tx + tw) + ' ' + ty + ' ' + (tx + tw) + ' ' + (ty + 4) + ' V' + (ty + hh) + ' H' + tx + ' V' + (ty + 4) + ' Q' + tx + ' ' + ty + ' ' + (tx + 4) + ' ' + ty + 'Z" fill="#f7e4ea"/>');
  o.push('<line x1="' + mx + '" y1="' + ty + '" x2="' + mx + '" y2="' + (ty + hh + n * rh) + '" stroke="#333" stroke-width="1.2"/>');
  o.push('<line x1="' + tx + '" y1="' + (ty + hh) + '" x2="' + (tx + tw) + '" y2="' + (ty + hh) + '" stroke="#333" stroke-width="1.2"/>');
  for (var r = 1; r < n; r++){
    o.push('<line x1="' + tx + '" y1="' + (ty + hh + r * rh) + '" x2="' + (tx + tw) + '" y2="' + (ty + hh + r * rh) + '" stroke="#d4d4d4" stroke-width="1"/>');
  }
  o.push('<text x="' + ((tx + mx) / 2) + '" y="' + (ty + 14.5) + '" text-anchor="middle" font-size="11" font-weight="800" fill="#822540">' + sp1 + '</text>');
  o.push('<text x="' + ((mx + tx + tw) / 2) + '" y="' + (ty + 14.5) + '" text-anchor="middle" font-size="11" font-weight="800" fill="#822540">' + sp2 + '</text>');

  for (var i = 0; i < n; i++){
    var ry = ty + hh + i * rh;
    var zL = zeilen[i][0], zR = zeilen[i][1];
    var isTarget = hasAnim && i === animRow;
    if (isTarget){
      o.push('<g opacity="' + (0.15 + 0.85 * p).toFixed(2) + '" transform="translate(0,' + (-6 * (1 - p)).toFixed(1) + ')">');
    }
    if (i === n - 1) o.push('<rect x="' + (tx + 1) + '" y="' + (ry + 1) + '" width="' + (tw - 2) + '" height="' + (rh - 2) + '" rx="3" fill="#f7e4ea" opacity=".75"/>');
    var cL = i === 0 ? '#111' : '#822540';
    var cR = zR === '?' ? '#ad3a5b' : i === 0 ? '#111' : (umg ? '#1b65a6' : '#822540');
    o.push('<text x="' + ((tx + mx) / 2) + '" y="' + (ry + 15) + '" text-anchor="middle" font-size="11.5" font-weight="800" fill="' + cL + '">' + zL + '</text>');
    o.push('<text x="' + ((mx + tx + tw) / 2) + '" y="' + (ry + 15) + '" text-anchor="middle" font-size="11.5" font-weight="800" fill="' + cR + '">' + zR + '</text>');
    if (isTarget) o.push('</g>');
  }

  function pfeil(seite, idx0, idx1, label){
    if (!label) return;
    var yA = ty + hh + idx0 * rh + rh * 0.55;
    var yB = ty + hh + idx1 * rh + rh * 0.45;
    if (n === 3 && idx0 === 0 && idx1 === 1) yB = ty + hh + rh * 1.36;
    if (n === 3 && idx0 === 1 && idx1 === 2){ yA = ty + hh + rh * 1.64; yB = ty + hh + rh * 2.52; }
    var col = seite === 'L' ? '#ad3a5b' : (umg ? '#1b65a6' : '#ad3a5b');
    var colTxt = seite === 'L' ? '#822540' : (umg ? '#1b65a6' : '#822540');
    var mk = seite === 'L' ? 'url(#d6p_l)' : 'url(#d6p_r)';
    var animArrow = hasAnim && idx1 === animRow && p < 0.98;
    if (seite === 'L'){
      var fullD = 'M' + (tx - 4) + ' ' + yA + ' C' + (tx - 20) + ' ' + yA + ',' + (tx - 20) + ' ' + yB + ',' + (tx - 5) + ' ' + yB;
      if (animArrow){
        o.push('<path d="' + fullD + '" fill="none" stroke="' + col + '" stroke-width="1.2" opacity="0.22"/>');
        if (p > 0.01){
          var sL = cubicSubPath(tx - 4, yA, tx - 20, yA, tx - 20, yB, tx - 5, yB, p);
          o.push('<path d="' + sL.d + '" fill="none" stroke="' + col + '" stroke-width="1.8" stroke-linecap="round"/>');
          o.push('<circle cx="' + sL.x.toFixed(1) + '" cy="' + sL.y.toFixed(1) + '" r="3.2" fill="' + col + '"/>');
        }
        if (p > 0.35){
          o.push('<text x="' + (tx - 22) + '" y="' + ((yA + yB) / 2 + 3.5) + '" text-anchor="end" font-size="10.5" font-weight="800" fill="' + colTxt + '" opacity="' + Math.min(1, (p - 0.35) / 0.4).toFixed(2) + '">' + label + '</text>');
        }
      } else {
        o.push('<path d="' + fullD + '" fill="none" stroke="' + col + '" stroke-width="1.5" marker-end="' + mk + '"/>');
        o.push('<text x="' + (tx - 22) + '" y="' + ((yA + yB) / 2 + 3.5) + '" text-anchor="end" font-size="10.5" font-weight="800" fill="' + colTxt + '">' + label + '</text>');
      }
    } else {
      var rx = tx + tw;
      var fullDR = 'M' + (rx + 4) + ' ' + yA + ' C' + (rx + 20) + ' ' + yA + ',' + (rx + 20) + ' ' + yB + ',' + (rx + 5) + ' ' + yB;
      if (animArrow){
        o.push('<path d="' + fullDR + '" fill="none" stroke="' + col + '" stroke-width="1.2" opacity="0.22"/>');
        if (p > 0.01){
          var sR = cubicSubPath(rx + 4, yA, rx + 20, yA, rx + 20, yB, rx + 5, yB, p);
          o.push('<path d="' + sR.d + '" fill="none" stroke="' + col + '" stroke-width="1.8" stroke-linecap="round"/>');
          o.push('<circle cx="' + sR.x.toFixed(1) + '" cy="' + sR.y.toFixed(1) + '" r="3.2" fill="' + col + '"/>');
        }
        if (p > 0.35){
          o.push('<text x="' + (rx + 22) + '" y="' + ((yA + yB) / 2 + 3.5) + '" text-anchor="start" font-size="10.5" font-weight="800" fill="' + colTxt + '" opacity="' + Math.min(1, (p - 0.35) / 0.4).toFixed(2) + '">' + label + '</text>');
        }
      } else {
        o.push('<path d="' + fullDR + '" fill="none" stroke="' + col + '" stroke-width="1.5" marker-end="' + mk + '"/>');
        o.push('<text x="' + (rx + 22) + '" y="' + ((yA + yB) / 2 + 3.5) + '" text-anchor="start" font-size="10.5" font-weight="800" fill="' + colTxt + '">' + label + '</text>');
      }
    }
  }

  if (pfeilL){
    if (n === 2) pfeil('L', 0, 1, pfeilL[0]);
    else { pfeil('L', 0, 1, pfeilL[0]); pfeil('L', 1, 2, pfeilL[1]); }
  }
  if (pfeilR){
    if (n === 2) pfeil('R', 0, 1, pfeilR[0]);
    else { pfeil('R', 0, 1, pfeilR[0]); pfeil('R', 1, 2, pfeilR[1]); }
  }
  o.push('</svg>');
  return o.join('');
}

/* Waagrechte Wertetabelle als kompaktes SVG */
function wtabSvg(sp1, sp2, spalten){
  var lw = 76, cw = 42, pad = 6, hh = 24, rh = 24;
  var W = lw + spalten.length * cw + 2 * pad;
  var Htot = hh + rh + 10;
  var o = ['<svg viewBox="0 0 ' + W + ' ' + Htot + '" role="img" aria-label="Wertetabelle">'];
  o.push('<rect x="' + pad + '" y="4" width="' + (W - 2 * pad) + '" height="' + (hh + rh) + '" rx="5" fill="#fff" stroke="#333" stroke-width="1.3"/>');
  o.push('<rect x="' + (pad + 1) + '" y="5" width="' + (lw - 1) + '" height="' + (hh + rh - 2) + '" rx="4" fill="#f7e4ea"/>');
  o.push('<line x1="' + pad + '" y1="' + (4 + hh) + '" x2="' + (W - pad) + '" y2="' + (4 + hh) + '" stroke="#333" stroke-width="1.1"/>');
  o.push('<text x="' + (pad + lw / 2) + '" y="20" text-anchor="middle" font-size="11" font-weight="800" fill="#822540">' + sp1 + '</text>');
  o.push('<text x="' + (pad + lw / 2) + '" y="44" text-anchor="middle" font-size="11" font-weight="800" fill="#822540">' + sp2 + '</text>');
  for (var i = 0; i < spalten.length; i++){
    var x = pad + lw + i * cw;
    o.push('<line x1="' + x + '" y1="4" x2="' + x + '" y2="' + (4 + hh + rh) + '" stroke="#999" stroke-width="1"/>');
    var a = spalten[i][0], b = spalten[i][1];
    var isQ = b === '?' || a === '?';
    if (isQ) o.push('<rect x="' + (x + 1) + '" y="' + (4 + hh + 1) + '" width="' + (cw - 2) + '" height="' + (rh - 2) + '" fill="#f7e4ea"/>');
    o.push('<text x="' + (x + cw / 2) + '" y="20" text-anchor="middle" font-size="11.5" font-weight="800" fill="' + (a === '?' ? '#ad3a5b' : '#111') + '">' + a + '</text>');
    o.push('<text x="' + (x + cw / 2) + '" y="44" text-anchor="middle" font-size="11.5" font-weight="800" fill="' + (b === '?' ? '#ad3a5b' : '#111') + '">' + b + '</text>');
  }
  o.push('</svg>');
  return o.join('');
}

/* Doppel-Balken-SVG für Einheit/Proportionalität/Mischung */
function balkenSvg(obenTxt, untenTxt, anteil){
  var W = 276, Htot = 66, bx = 14, bw = 248, p = Math.max(0.08, Math.min(1, anteil || 1));
  var fillW = bw * p;
  var o = ['<svg viewBox="0 0 ' + W + ' ' + Htot + '" role="img" aria-label="Balkenmodell">'];
  o.push('<text x="' + bx + '" y="14" font-size="11.5" font-weight="700" fill="#333">' + obenTxt + '</text>');
  o.push('<rect x="' + bx + '" y="20" width="' + bw + '" height="18" rx="4" fill="#fff" stroke="#333" stroke-width="1.3"/>');
  o.push('<rect x="' + bx + '" y="20" width="' + fillW.toFixed(1) + '" height="18" rx="4" fill="#eac1cf" stroke="#ad3a5b" stroke-width="1.3"/>');
  o.push('<text x="' + bx + '" y="56" font-size="12" font-weight="800" fill="#822540">' + untenTxt + '</text>');
  o.push('</svg>');
  return o.join('');
}

/* Koordinatendiagramm (1. Quadrant) für Punkte & Kurven */
function diagrammSvg(xLab, yLab, punkte, opts){
  opts = opts || {};
  var W = 260, Htot = 116, ox = 38, oy = 90, pw = 200, ph = 72;
  var xMax = opts.xMax || 10, yMax = opts.yMax || 100;
  var mapX = function(x){ return ox + (x / xMax) * pw; };
  var mapY = function(y){ return oy - (y / yMax) * ph; };
  var o = ['<svg viewBox="0 0 ' + W + ' ' + Htot + '" role="img" aria-label="Zuordnungsdiagramm">'];
  for (var gx = 1; gx <= 5; gx++){
    var px = ox + (gx / 5) * pw;
    o.push('<line x1="' + px.toFixed(1) + '" y1="' + (oy - ph) + '" x2="' + px.toFixed(1) + '" y2="' + oy + '" stroke="#eee" stroke-width="1"/>');
  }
  for (var gy = 1; gy <= 4; gy++){
    var py = oy - (gy / 4) * ph;
    o.push('<line x1="' + ox + '" y1="' + py.toFixed(1) + '" x2="' + (ox + pw) + '" y2="' + py.toFixed(1) + '" stroke="#eee" stroke-width="1"/>');
  }
  o.push('<line x1="' + ox + '" y1="' + oy + '" x2="' + (ox + pw + 8) + '" y2="' + oy + '" stroke="#333" stroke-width="1.5"/>');
  o.push('<line x1="' + ox + '" y1="' + oy + '" x2="' + ox + '" y2="' + (oy - ph - 8) + '" stroke="#333" stroke-width="1.5"/>');
  if (opts.linie && punkte.length >= 2){
    var p0 = opts.ursprung ? [0, 0] : punkte[0];
    var pN = punkte[punkte.length - 1];
    o.push('<line x1="' + mapX(p0[0]).toFixed(1) + '" y1="' + mapY(p0[1]).toFixed(1) + '" x2="' + mapX(pN[0]).toFixed(1) + '" y2="' + mapY(pN[1]).toFixed(1) + '" stroke="#eac1cf" stroke-width="2.5"/>');
  }
  punkte.forEach(function(pt){
    var cx = mapX(pt[0]), cy = mapY(pt[1]);
    var q = pt[2] === '?';
    o.push('<circle cx="' + cx.toFixed(1) + '" cy="' + cy.toFixed(1) + '" r="' + (q ? 5.5 : 4.2) + '" fill="' + (q ? '#fff' : '#ad3a5b') + '" stroke="' + (q ? '#1b65a6' : '#822540') + '" stroke-width="2"/>');
    if (pt[2]){
      o.push('<text x="' + (cx + 6).toFixed(1) + '" y="' + (cy - 6).toFixed(1) + '" font-size="10" font-weight="800" fill="' + (q ? '#1b65a6' : '#822540') + '">' + pt[2] + '</text>');
    }
  });
  o.push('<text x="' + (ox + pw / 2) + '" y="109" text-anchor="middle" font-size="10.5" font-weight="700" fill="#555">' + xLab + '</text>');
  o.push('<text x="12" y="' + (oy - ph / 2) + '" text-anchor="middle" font-size="10.5" font-weight="700" fill="#555" transform="rotate(-90 12 ' + (oy - ph / 2) + ')">' + yLab + '</text>');
  o.push('</svg>');
  return o.join('');
}

/* Schieberegler ersetzen (Entscheid 2026-12-07): Jeder input.d6-range wird zu grossen − / + Knöpfen
   (mindestens 48 px). Das Eingabefeld bleibt unsichtbar als Datenquelle; die Seite hört weiter auf «input». */
function stufenknoepfe(inp){
  /* min, max und step werden bei jedem Klick neu gelesen (die Seite darf sie ändern) */
  function g(k, d){ var v = Number(inp.getAttribute(k)); return isNaN(v) ? d : v; }
  var name = inp.getAttribute('aria-label') || '';
  var box = document.createElement('div');
  box.className = 'stepper';
  box.innerHTML = '<button type="button" class="st-minus" aria-label="' + name + ': weniger">−</button>' +
                  '<button type="button" class="st-plus" aria-label="' + name + ': mehr">+</button>';
  var minus = box.firstChild, plus = box.lastChild;
  var desc = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value');
  function zustand(){
    var v = Number(desc.get.call(inp)), step = g('step', 1) || 1;
    minus.disabled = v - step < g('min', 0) - 1e-9;
    plus.disabled = v + step > g('max', 100) + 1e-9;
  }
  Object.defineProperty(inp, 'value', {
    get: function(){ return desc.get.call(inp); },
    set: function(v){ desc.set.call(inp, v); zustand(); }
  });
  function schritt(d){
    var v = Math.min(g('max', 100), Math.max(g('min', 0), Number(inp.value) + d * (g('step', 1) || 1)));
    inp.value = String(v);
    inp.dispatchEvent(new Event('input', { bubbles: true }));
    inp.dispatchEvent(new Event('change', { bubbles: true }));
  }
  minus.addEventListener('click', function(){ schritt(-1); });
  plus.addEventListener('click', function(){ schritt(1); });
  inp.classList.add('ersetzt');
  inp.setAttribute('tabindex', '-1');
  inp.setAttribute('aria-hidden', 'true');
  inp.parentNode.insertBefore(box, inp);
  zustand();
}
if (document.querySelectorAll){
  Array.prototype.forEach.call(document.querySelectorAll('input.d6-range'), stufenknoepfe);
}

function wanneAnimSvg(prod, nDisp, nTarget, opts){
  opts = opts || {};
  var cnt = Math.max(1, Math.min(8, Math.round(nTarget)));
  var nEff = Math.max(1, nDisp != null ? nDisp : cnt);
  var dauerZiel = clean(prod / cnt);
  var W = 288, H = 122, bx = 14, bw = 260, yTop = 30, maxH = 62, yBot = yTop + maxH;
  var gap = 5, wW = (bw - (cnt - 1) * gap) / cnt;
  var wH = Math.max(7, maxH * (1 / nEff));
  var ySurf = yBot - wH;
  var waveAmp = (opts.waveAmp != null && opts.waveAmp > 0.1 && wW >= 18) ? opts.waveAmp : 0;
  var ph = opts.wavePhase || 0;
  var o = ['<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + cnt + ' Wannen brauchen ' + fmt(dauerZiel) + ' Stunden">'];
  for (var i = 0; i < cnt; i++){
    var wx = bx + i * (wW + gap), cx = wx + wW / 2;
    o.push('<rect x="' + (cx - 4).toFixed(1) + '" y="4" width="8" height="16" rx="2" fill="#1b65a6"/>');
    o.push('<line x1="' + cx.toFixed(1) + '" y1="20" x2="' + cx.toFixed(1) + '" y2="' + (yTop - 2) + '" stroke="#1b65a6" stroke-width="1.8" stroke-dasharray="3 2"/>');
    o.push('<rect x="' + wx.toFixed(1) + '" y="' + yTop + '" width="' + wW.toFixed(1) + '" height="' + maxH + '" rx="4" fill="#fff" stroke="#333" stroke-width="1.4"/>');
    if (waveAmp > 0.1){
      var w1 = Math.sin(ph + i * 0.9) * waveAmp, w2 = Math.sin(ph + i * 0.9 + Math.PI) * waveAmp;
      var pWater = 'M' + (wx + 1).toFixed(1) + ' ' + ySurf.toFixed(1) +
        ' Q' + (wx + wW * 0.25).toFixed(1) + ' ' + (ySurf + w1).toFixed(1) + ' ' + (wx + wW * 0.5).toFixed(1) + ' ' + ySurf.toFixed(1) +
        ' T' + (wx + wW - 1).toFixed(1) + ' ' + (ySurf + w2 * 0.4).toFixed(1) +
        ' L' + (wx + wW - 1).toFixed(1) + ' ' + (yBot - 1) + ' L' + (wx + 1).toFixed(1) + ' ' + (yBot - 1) + ' Z';
      o.push('<path d="' + pWater + '" fill="#b6d8f2" stroke="#1b65a6" stroke-width="1"/>');
    } else {
      o.push('<rect x="' + (wx + 1).toFixed(1) + '" y="' + ySurf.toFixed(1) + '" width="' + Math.max(2, wW - 2).toFixed(1) + '" height="' + Math.max(4, wH - 1).toFixed(1) + '" rx="3" fill="#b6d8f2" stroke="#1b65a6" stroke-width="1"/>');
    }
    if (wW >= 36){
      var lblY = wH >= 18 ? ySurf + wH / 2 + 4 : ySurf - 4;
      o.push('<text x="' + cx.toFixed(1) + '" y="' + lblY.toFixed(1) + '" text-anchor="middle" font-size="10.5" font-weight="800" fill="#134572">' + fmt(dauerZiel) + ' h</text>');
    }
  }
  if (wW < 36){
    o.push('<text x="' + (W / 2) + '" y="' + (yTop + 14) + '" text-anchor="middle" font-size="11" font-weight="800" fill="#134572">je ' + fmt(dauerZiel) + ' h</text>');
  }
  o.push('<text x="' + (W / 2) + '" y="114" text-anchor="middle" font-size="12.5" font-weight="800" fill="#822540">' + cnt + (cnt === 1 ? ' Wanne' : ' Wannen') + ' × ' + fmt(dauerZiel) + ' h = ' + prod + '</text>');
  o.push('</svg>');
  return o.join('');
}

function einheitBalkenSvg(n, proBlock, z, einh, s1, opts){
  opts = opts || {};
  var sp = opts.splitProg != null ? Math.max(0, Math.min(1, opts.splitProg)) : 1;
  var mp = opts.multProg != null ? Math.max(0, Math.min(1, opts.multProg)) : 1;
  var W = 280, H = 116, bx = 10, bw = 260;
  function fs(txt, w){ return Math.max(8.5, Math.min(14.5, (w - 3) / (String(txt).length * 0.62))).toFixed(1); }
  var gap = 4 * sp;
  var u = (bw - (n - 1) * gap) / n;
  var o = ['<svg viewBox="0 0 ' + W + ' ' + H + '" style="height:auto" role="img" aria-label="Einheitsbalken mit ' + n + ' Blöcken">'];
  o.push('<text x="' + bx + '" y="14" font-size="13" font-weight="800" fill="#333">Gegeben (' + n + ' ' + einh + '):</text>');
  for (var i = 0; i < n; i++){
    var x = bx + i * (u + gap);
    var akt = i === 0 && sp > 0.1;
    var rFill = sp < 0.08 ? '#f7e4ea' : (akt ? '#ad3a5b' : '#f7e4ea');
    o.push('<rect x="' + x.toFixed(1) + '" y="22" width="' + Math.max(8, u).toFixed(1) + '" height="30" rx="' + (sp < 0.08 ? 2 : 4) + '" fill="' + rFill + '" stroke="#822540" stroke-width="1.2"/>');
    if (sp > 0.15){
      o.push('<text x="' + (x + u / 2).toFixed(1) + '" y="42" text-anchor="middle" font-size="' + fs(chf(proBlock), u) + '" font-weight="800" fill="' + (akt ? '#fff' : '#822540') + '" opacity="' + Math.min(1, (sp - 0.15) / 0.35).toFixed(2) + '">' + chf(proBlock) + '</text>');
    }
  }
  var zu = Math.min((bw - (n - 1) * 4) / n, (bw - Math.max(0, z - 1) * 3) / Math.max(z, n));
  var pDrop = Math.max(0, Math.min(1, (sp - 0.2) / 0.8));
  if (sp >= 0.99 || pDrop > 0.72){
    var opG = sp >= 0.99 ? 1 : Math.min(1, (pDrop - 0.72) / 0.28);
    o.push('<text x="' + bx + '" y="70" font-size="13" font-weight="800" fill="#822540" opacity="' + opG.toFixed(2) + '">Gesucht (' + z + ' ' + (z === 1 ? s1 : einh) + '):</text>');
  }
  if (sp < 0.99){
    var dropY = 22 + (78 - 22) * pDrop;
    var dropW = u + (zu - u) * pDrop;
    if (pDrop > 0.02){
      o.push('<rect x="' + bx + '" y="' + dropY.toFixed(1) + '" width="' + dropW.toFixed(1) + '" height="30" rx="4" fill="#ad3a5b" stroke="#822540" stroke-width="1.4" opacity="' + (0.35 + 0.65 * pDrop).toFixed(2) + '"/>');
      o.push('<text x="' + (bx + dropW / 2).toFixed(1) + '" y="' + (dropY + 20).toFixed(1) + '" text-anchor="middle" font-size="' + fs(chf(proBlock), dropW) + '" font-weight="800" fill="#fff">' + chf(proBlock) + '</text>');
    }
  } else {
    var stepX = zu + 3;
    for (var j = 0; j < z; j++){
      var targetX = bx + j * stepX;
      var x2 = j === 0 ? bx : bx + (targetX - bx) * mp;
      var op = j === 0 ? 1 : (0.18 + 0.82 * mp);
      o.push('<rect x="' + x2.toFixed(1) + '" y="78" width="' + Math.max(12, zu).toFixed(1) + '" height="30" rx="4" fill="' + (j === 0 ? '#eac1cf' : '#f3d5e0') + '" stroke="#822540" stroke-width="1.2" opacity="' + op.toFixed(2) + '"/>');
      if (zu >= 26 && (j === 0 || mp > 0.45)){
        o.push('<text x="' + (x2 + zu / 2).toFixed(1) + '" y="98" text-anchor="middle" font-size="' + fs(chf(proBlock), zu) + '" font-weight="800" fill="#822540" opacity="' + op.toFixed(2) + '">' + chf(proBlock) + '</text>');
      }
    }
  }
  o.push('</svg>');
  return o.join('');
}

function mischBalkenSvg(s, aDisp, bDisp, aTarget, bTarget, totalDisp){
  var sumDisp = Math.max(1, aDisp + bDisp);
  var sumT = Math.max(1, aTarget + bTarget);
  var pro = totalDisp / sumT;
  var W = 280, H = 90, bx = 10, bw = 260;
  var w1 = bw * (aDisp / sumDisp), w2 = bw - w1;
  var o = ['<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Mischbalken ' + aTarget + ' zu ' + bTarget + '">'];
  o.push('<rect x="' + bx + '" y="22" width="' + w1.toFixed(1) + '" height="30" rx="4" fill="#ad3a5b" stroke="#822540" stroke-width="1.3"/>');
  o.push('<rect x="' + (bx + w1).toFixed(1) + '" y="22" width="' + w2.toFixed(1) + '" height="30" rx="4" fill="#dcecf9" stroke="#1b65a6" stroke-width="1.3"/>');
  var u1 = w1 / Math.max(1, aTarget), u2 = w2 / Math.max(1, bTarget);
  for (var i = 1; i < aTarget; i++){
    o.push('<line x1="' + (bx + i * u1).toFixed(1) + '" y1="22" x2="' + (bx + i * u1).toFixed(1) + '" y2="52" stroke="#fff" stroke-width="1.2" opacity="0.75"/>');
  }
  for (var j = 1; j < bTarget; j++){
    o.push('<line x1="' + (bx + w1 + j * u2).toFixed(1) + '" y1="22" x2="' + (bx + w1 + j * u2).toFixed(1) + '" y2="52" stroke="#1b65a6" stroke-width="1" opacity="0.55"/>');
  }
  if (u1 >= 24){
    for (var k = 0; k < aTarget; k++){
      o.push('<text x="' + (bx + (k + 0.5) * u1).toFixed(1) + '" y="41" text-anchor="middle" font-size="' + (u1 >= 34 ? 13.5 : 11) + '" font-weight="800" fill="#fff">' + fmt(Math.round(pro * 100) / 100) + '</text>');
    }
  }
  if (u2 >= 24){
    for (var m = 0; m < bTarget; m++){
      o.push('<text x="' + (bx + w1 + (m + 0.5) * u2).toFixed(1) + '" y="41" text-anchor="middle" font-size="' + (u2 >= 34 ? 13.5 : 11) + '" font-weight="800" fill="#1b65a6">' + fmt(Math.round(pro * 100) / 100) + '</text>');
    }
  }
  var m1 = Math.round(aTarget * pro * 100) / 100;
  var m2 = Math.round(bTarget * pro * 100) / 100;
  o.push('<text x="' + Math.max(bx + 36, Math.min(bx + bw - 36, bx + w1 / 2)).toFixed(1) + '" y="14" text-anchor="middle" font-size="11" font-weight="800" fill="#822540">' + s.n1 + ': ' + fmt(m1) + ' ' + s.einh + '</text>');
  o.push('<text x="' + Math.max(bx + 36, Math.min(bx + bw - 36, bx + w1 + w2 / 2)).toFixed(1) + '" y="70" text-anchor="middle" font-size="11" font-weight="800" fill="#1b65a6">' + s.n2 + ': ' + fmt(m2) + ' ' + s.einh + '</text>');
  o.push('</svg>');
  return o.join('');
}

function kostenBalkenSvg(s, aDisp, bDisp, aTarget, bTarget){
  var sum = Math.max(1, aDisp + bDisp);
  var W = 280, H = 70, bx = 10, bw = 260;
  var w1 = bw * (aDisp / sum), w2 = bw - w1;
  var bet1 = Math.round((s.total * aDisp / sum) * 20) / 20;
  var bet2 = Math.round((s.total * bDisp / sum) * 20) / 20;
  return '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Kostenverteilung">'
    + '<rect x="' + bx + '" y="18" width="' + w1.toFixed(1) + '" height="28" rx="4" fill="#ad3a5b" stroke="#822540" stroke-width="1.3"/>'
    + '<rect x="' + (bx + w1).toFixed(1) + '" y="18" width="' + w2.toFixed(1) + '" height="28" rx="4" fill="#dcecf9" stroke="#1b65a6" stroke-width="1.3"/>'
    + '<text x="' + (bx + w1 / 2).toFixed(1) + '" y="36" text-anchor="middle" font-size="11.5" font-weight="800" fill="#fff">CHF ' + chf(bet1) + '</text>'
    + '<text x="' + (bx + w1 + w2 / 2).toFixed(1) + '" y="36" text-anchor="middle" font-size="11.5" font-weight="800" fill="#1b65a6">CHF ' + chf(bet2) + '</text>'
    + '<text x="' + (bx + w1 / 2).toFixed(1) + '" y="60" text-anchor="middle" font-size="10.5" font-weight="700" fill="#822540">' + s.p1 + ' (' + aTarget + ')</text>'
    + '<text x="' + (bx + w1 + w2 / 2).toFixed(1) + '" y="60" text-anchor="middle" font-size="10.5" font-weight="700" fill="#1b65a6">' + s.p2 + ' (' + bTarget + ')</text>'
    + '</svg>';
}

MB.d6 = {
  clean: clean,
  fmt: fmt,
  chf: chf,
  geld: geld,
  H: H,
  wort: wort,
  zTok: zTok,
  shuffle: shuffle,
  dsSvg: dsSvg,
  wtabSvg: wtabSvg,
  balkenSvg: balkenSvg,
  diagrammSvg: diagrammSvg,
  wanneAnimSvg: wanneAnimSvg,
  einheitBalkenSvg: einheitBalkenSvg,
  mischBalkenSvg: mischBalkenSvg,
  kostenBalkenSvg: kostenBalkenSvg
};
})();
