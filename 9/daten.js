/* Dossier 9 «Umgang mit Daten»: gemeinsame Helfer und SVG-Modelle (nach gemeinsam/basis.js laden). */
(function(){
'use strict';
var MB = window.MB;
var seq = 0;
function uid(){ seq++; return 'd9m_' + seq; }
function r1(v){ return Math.round(v * 10) / 10; }
function clean(x){ return Math.round(x * 1e6) / 1e6; }
function fmt(x){ return MB.fmt(clean(x)); }

function H(html, text){
  return { html: html, text: text != null ? String(text) : String(html).replace(/<[^>]+>/g, '') };
}
function wort(t){ return H('<span class="wort">' + t + '</span>', t); }
function zTok(v){ var c = clean(v); return H(MB.z(c), MB.fmt(c)); }

function shuffle(arr){
  var a = arr.slice();
  for (var i = a.length - 1; i > 0; i--){
    var j = Math.floor(Math.random() * (i + 1));
    var t = a[i]; a[i] = a[j]; a[j] = t;
  }
  return a;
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

/* 1. Strichliste in Fuenferbuendeln */
function strichSvg(n, opts){
  opts = opts || {};
  var maxS = Math.max(n, opts.kapazitaet || 5);
  var bundles = Math.ceil(maxS / 5);
  var bw = 28, gap = 8, x0 = 6, Htot = 30;
  var W = Math.max(60, x0 * 2 + bundles * bw + (bundles - 1) * gap);
  var apLast = opts.animLast != null ? Math.max(0.05, Math.min(1, opts.animLast)) : 1;
  var o = [];
  for (var i = 0; i < n; i++){
    var b = Math.floor(i / 5), k = i % 5;
    var bx = x0 + b * (bw + gap);
    var last = (i === n - 1 && opts.animLast != null);
    var p = last ? apLast : 1;
    var farbe = last ? 'var(--mk)' : '#1d2b2e';
    if (k < 4){
      var sx = bx + k * 6.5;
      var yEnd = 5 + 20 * p;
      o.push('<line x1="' + sx.toFixed(1) + '" y1="5" x2="' + sx.toFixed(1) + '" y2="' + yEnd.toFixed(1) + '" stroke="' + farbe + '" stroke-width="2.3" stroke-linecap="round"/>');
    } else {
      var x2 = (bx - 2.5) + 24.5 * p;
      var y2 = 22 - 14 * p;
      o.push('<line x1="' + (bx - 2.5).toFixed(1) + '" y1="22" x2="' + x2.toFixed(1) + '" y2="' + y2.toFixed(1) + '" stroke="' + farbe + '" stroke-width="2.3" stroke-linecap="round"/>');
    }
  }
  return '<svg viewBox="0 0 ' + W + ' ' + Htot + '" role="img" aria-label="Strichliste mit ' + n + ' Strichen">' + o.join('') + '</svg>';
}

/* 2. Anteil-Streifen (10, 20 oder 50 Kaestchen als 100 %-Streifen) */
function anteilStreifenSvg(teile, total, opts){
  opts = opts || {};
  var W = 280, x0 = 10, bw = 260, y = 16, h = 24;
  var ap = opts.animProg != null ? Math.max(0, Math.min(1, opts.animProg)) : 1;
  var pid = uid();
  var o = ['<defs><pattern id="' + pid + '" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="6" height="6" fill="#fff"/><line x1="0" y1="0" x2="0" y2="6" stroke="#2a4470" stroke-width="1.8"/></pattern></defs>'];
  o.push('<rect x="' + x0 + '" y="' + y + '" width="' + bw + '" height="' + h + '" rx="3" fill="#fff" stroke="#333" stroke-width="1.3"/>');

  var fills = ['var(--a)', 'var(--af)', 'url(#' + pid + ')', '#d7dfec'];
  var tcol = ['#fff', '#111', '#111', '#111'];
  var curX = x0;
  teile.forEach(function(t, idx){
    var targetW = (t.anz / (total || 1)) * bw;
    var w = targetW * ap;
    if (w > 0.5){
      o.push('<rect x="' + curX.toFixed(1) + '" y="' + y + '" width="' + w.toFixed(1) + '" height="' + h + '" fill="' + fills[idx % fills.length] + '" stroke="#333" stroke-width="1"/>');
      if (w >= 34){
        o.push('<text x="' + (curX + w / 2).toFixed(1) + '" y="' + (y + 16) + '" text-anchor="middle" font-size="11.5" font-weight="800" fill="' + tcol[idx % tcol.length] + '" opacity="' + ap.toFixed(2) + '">' + Math.round(t.anz / total * 100) + ' %</text>');
      }
      curX += w;
    }
  });
  var stepDiv = total <= 25 ? total : 10;
  for (var d = 1; d < stepDiv; d++){
    var dx = x0 + (d / stepDiv) * bw;
    o.push('<line x1="' + dx.toFixed(1) + '" y1="' + y + '" x2="' + dx.toFixed(1) + '" y2="' + (y + h) + '" stroke="#333" stroke-width="' + (d % 5 === 0 ? '1.1' : '0.45') + '" opacity="0.5"/>');
  }
  o.push('<text x="' + x0 + '" y="11" font-size="10" font-weight="700" fill="#555">0 %</text>');
  o.push('<text x="' + (x0 + bw) + '" y="11" text-anchor="end" font-size="10" font-weight="700" fill="#555">100 % (' + total + ')</text>');

  var lx = x0, ly = y + h + 15;
  teile.forEach(function(t, idx){
    var txt = t.lab + ': ' + fmt(t.anz);
    if (lx > W - 75){ lx = x0; ly += 15; }
    o.push('<rect x="' + lx + '" y="' + (ly - 8) + '" width="10" height="10" rx="2" fill="' + fills[idx % fills.length] + '" stroke="#333" stroke-width="0.9"/>');
    o.push('<text x="' + (lx + 14) + '" y="' + ly + '" font-size="11" font-weight="700" fill="#222">' + txt + '</text>');
    lx += Math.max(66, txt.length * 7 + 22);
  });
  return '<svg viewBox="0 0 ' + W + ' ' + (ly + 6) + '" role="img" aria-label="Anteil-Streifen">' + o.join('') + '</svg>';
}

/* 3. Saeulendiagramm mit Achse ab minY, optional animierten Saeulen + Hilfslinie */
function saeulenSvg(daten, opts){
  opts = opts || {};
  var W = 286, x0 = 40, x1 = 274, yTop = opts.titel ? 34 : 22, yBot = 138;
  var Htot = 160;
  var minY = opts.minY != null ? opts.minY : 0;
  var step = opts.step || 10;
  var maxVal = Math.max.apply(null, daten.map(function(d){ return d.val; }).concat([minY + step]));
  var maxY = opts.maxY != null ? opts.maxY : Math.ceil(maxVal / step) * step;
  var span = Math.max(1e-6, maxY - minY);
  var Y = function(v){ return yBot - ((v - minY) / span) * (yBot - yTop); };
  var ap = opts.animProg != null ? Math.max(0, Math.min(1, opts.animProg)) : 1;
  var hp = opts.hlProg != null ? Math.max(0, Math.min(1, opts.hlProg)) : 1;
  var o = [];
  if (opts.titel){
    o.push('<text x="' + x0 + '" y="13" font-size="11.5" font-weight="800" fill="var(--a-dunkel)">' + opts.titel + (opts.einheit ? ' (' + opts.einheit + ')' : '') + '</text>');
  }
  for (var v = minY; v <= maxY + 1e-6; v += step){
    var yy = Y(v);
    var istMin = Math.abs(v - minY) < 1e-6;
    o.push('<line x1="' + x0 + '" y1="' + yy.toFixed(1) + '" x2="' + x1 + '" y2="' + yy.toFixed(1) + '" stroke="' + (istMin ? '#333' : '#cfd5e0') + '" stroke-width="' + (istMin ? '1.5' : '0.8') + '"/>');
    var warnCol = (istMin && minY > 0 && opts.warnBruch) ? 'var(--mk)' : '#333';
    o.push('<text x="' + (x0 - 6) + '" y="' + (yy + 3.5).toFixed(1) + '" text-anchor="end" font-size="' + (istMin && minY > 0 && opts.warnBruch ? '11.5' : '10.5') + '" font-weight="' + (istMin && minY > 0 && opts.warnBruch ? '800' : '600') + '" fill="' + warnCol + '">' + fmt(v) + '</text>');
  }
  if (minY > 0 && opts.warnBruch){
    o.push('<rect x="' + (x0 - 30) + '" y="' + (yBot - 8) + '" width="26" height="15" rx="3" fill="var(--mk)" fill-opacity="0.14" stroke="var(--mk)" stroke-width="1"/>');
    o.push('<path d="M' + (x0 - 4) + ' ' + (yBot + 2) + ' l4 -3 l-4 -3 l4 -3" fill="none" stroke="var(--mk)" stroke-width="1.6"/>');
  }
  o.push('<line x1="' + x0 + '" y1="' + (yTop - 4) + '" x2="' + x0 + '" y2="' + yBot + '" stroke="#333" stroke-width="1.5"/>');

  var n = daten.length, slot = (x1 - x0) / n;
  var bw = Math.min(34, slot * 0.6);
  daten.forEach(function(d, idx){
    var cx = x0 + (idx + 0.5) * slot;
    var bx = cx - bw / 2;
    var rawH = Math.max(0, yBot - Y(d.val));
    var bh = rawH * ap;
    var by = yBot - bh;
    var aktiv = opts.hlIdx === idx;
    var fill = aktiv ? 'var(--a)' : 'var(--af)';
    var cls = opts.klickbar ? ' class="d9-hit" style="cursor:pointer" data-idx="' + idx + '"' : '';
    o.push('<g' + cls + '>');
    if (opts.klickbar){
      o.push('<rect x="' + (cx - slot / 2 + 2).toFixed(1) + '" y="' + yTop + '" width="' + (slot - 4).toFixed(1) + '" height="' + (yBot - yTop + 18) + '" fill="transparent"/>');
    }
    o.push('<rect x="' + bx.toFixed(1) + '" y="' + by.toFixed(1) + '" width="' + bw.toFixed(1) + '" height="' + bh.toFixed(1) + '" rx="2" fill="' + fill + '" stroke="' + (aktiv ? 'var(--mk)' : '#22334d') + '" stroke-width="' + (aktiv ? '2' : '1.2') + '"/>');
    if (opts.zeigWerte){
      o.push('<text x="' + cx.toFixed(1) + '" y="' + (by - 5).toFixed(1) + '" text-anchor="middle" font-size="11" font-weight="800" fill="#111">' + fmt(d.val) + '</text>');
    }
    o.push('<text x="' + cx.toFixed(1) + '" y="' + (yBot + 14) + '" text-anchor="middle" font-size="11" font-weight="' + (aktiv ? '800' : '600') + '" fill="' + (aktiv ? 'var(--a-dunkel)' : '#222') + '">' + d.lab + '</text>');
    o.push('</g>');
  });

  if (opts.hlIdx != null && daten[opts.hlIdx]){
    var hd = daten[opts.hlIdx];
    var hcx = x0 + (opts.hlIdx + 0.5) * slot;
    var hy = Y(hd.val);
    var hxCur = hcx - (hcx - x0) * hp;
    o.push('<line x1="' + hcx.toFixed(1) + '" y1="' + hy.toFixed(1) + '" x2="' + hxCur.toFixed(1) + '" y2="' + hy.toFixed(1) + '" stroke="var(--mk)" stroke-width="2" stroke-dasharray="4 3"/>');
    if (hp > 0.85){
      o.push('<circle cx="' + x0 + '" cy="' + hy.toFixed(1) + '" r="4.2" fill="var(--mk)" stroke="#fff" stroke-width="1.2"/>');
    }
  }
  return '<svg viewBox="0 0 ' + W + ' ' + Htot + '" role="img" aria-label="Säulendiagramm">' + o.join('') + '</svg>';
}

/* 4. Balkendiagramm (liegend) mit x-Achse und optionaler Hilfslinie */
function balkenSvg(daten, opts){
  opts = opts || {};
  var W = 286, x0 = 64, x1 = 272, yTop = opts.titel ? 24 : 12, yBot = 128;
  var Htot = 152;
  var minX = opts.minX != null ? opts.minX : 0;
  var step = opts.step || 5;
  var maxVal = Math.max.apply(null, daten.map(function(d){ return d.val; }).concat([minX + step]));
  var maxX = opts.maxX != null ? opts.maxX : Math.ceil(maxVal / step) * step;
  var span = Math.max(1e-6, maxX - minX);
  var X = function(v){ return x0 + ((v - minX) / span) * (x1 - x0); };
  var ap = opts.animProg != null ? Math.max(0, Math.min(1, opts.animProg)) : 1;
  var hp = opts.hlProg != null ? Math.max(0, Math.min(1, opts.hlProg)) : 1;
  var o = [];
  if (opts.titel){
    o.push('<text x="' + x0 + '" y="14" font-size="11.5" font-weight="800" fill="var(--a-dunkel)">' + opts.titel + (opts.einheit ? ' (' + opts.einheit + ')' : '') + '</text>');
  }
  for (var v = minX; v <= maxX + 1e-6; v += step){
    var xx = X(v);
    var istMin = Math.abs(v - minX) < 1e-6;
    o.push('<line x1="' + xx.toFixed(1) + '" y1="' + yTop + '" x2="' + xx.toFixed(1) + '" y2="' + yBot + '" stroke="' + (istMin ? '#333' : '#cfd5e0') + '" stroke-width="' + (istMin ? '1.5' : '0.8') + '"/>');
    o.push('<text x="' + xx.toFixed(1) + '" y="' + (yBot + 14) + '" text-anchor="middle" font-size="10.5" font-weight="600" fill="#333">' + fmt(v) + '</text>');
  }
  o.push('<line x1="' + x0 + '" y1="' + yBot + '" x2="' + (x1 + 4) + '" y2="' + yBot + '" stroke="#333" stroke-width="1.5"/>');

  var n = daten.length, slot = (yBot - yTop) / n;
  var bh = Math.min(22, slot * 0.62);
  daten.forEach(function(d, idx){
    var cy = yTop + (idx + 0.5) * slot;
    var by = cy - bh / 2;
    var bw = Math.max(0, X(d.val) - x0) * ap;
    var aktiv = opts.hlIdx === idx;
    var cls = opts.klickbar ? ' style="cursor:pointer" data-idx="' + idx + '"' : '';
    o.push('<g' + cls + '>');
    if (opts.klickbar){
      o.push('<rect x="4" y="' + (cy - slot / 2 + 2).toFixed(1) + '" width="' + (x1 - 4) + '" height="' + (slot - 4).toFixed(1) + '" fill="transparent"/>');
    }
    o.push('<text x="' + (x0 - 6) + '" y="' + (cy + 4).toFixed(1) + '" text-anchor="end" font-size="11" font-weight="' + (aktiv ? '800' : '600') + '" fill="' + (aktiv ? 'var(--a-dunkel)' : '#222') + '">' + d.lab + '</text>');
    o.push('<rect x="' + x0 + '" y="' + by.toFixed(1) + '" width="' + bw.toFixed(1) + '" height="' + bh.toFixed(1) + '" rx="2" fill="' + (aktiv ? 'var(--a)' : 'var(--af)') + '" stroke="' + (aktiv ? 'var(--mk)' : '#22334d') + '" stroke-width="' + (aktiv ? '2' : '1.2') + '"/>');
    o.push('</g>');
  });

  if (opts.hlIdx != null && daten[opts.hlIdx]){
    var hd = daten[opts.hlIdx];
    var hcy = yTop + (opts.hlIdx + 0.5) * slot;
    var hx = X(hd.val);
    var hyCur = hcy + (yBot - hcy) * hp;
    o.push('<line x1="' + hx.toFixed(1) + '" y1="' + hcy.toFixed(1) + '" x2="' + hx.toFixed(1) + '" y2="' + hyCur.toFixed(1) + '" stroke="var(--mk)" stroke-width="2" stroke-dasharray="4 3"/>');
    if (hp > 0.85){
      o.push('<circle cx="' + hx.toFixed(1) + '" cy="' + yBot + '" r="4.2" fill="var(--mk)" stroke="#fff" stroke-width="1.2"/>');
    }
  }
  return '<svg viewBox="0 0 ' + W + ' ' + Htot + '" role="img" aria-label="Balkendiagramm">' + o.join('') + '</svg>';
}

/* 5. Liniendiagramm (Verlauf ueber die Zeit) */
function linieSvg(daten, opts){
  opts = opts || {};
  var W = 286, x0 = 40, x1 = 272, yTop = opts.titel ? 24 : 14, yBot = 136;
  var Htot = 158;
  var minY = opts.minY != null ? opts.minY : 0;
  var step = opts.step || 2;
  var maxVal = Math.max.apply(null, daten.map(function(d){ return d.val; }).concat([minY + step]));
  var maxY = opts.maxY != null ? opts.maxY : Math.ceil(maxVal / step) * step;
  var span = Math.max(1e-6, maxY - minY);
  var Y = function(v){ return yBot - ((v - minY) / span) * (yBot - yTop); };
  var ap = opts.animProg != null ? Math.max(0, Math.min(1, opts.animProg)) : 1;
  var hp = opts.hlProg != null ? Math.max(0, Math.min(1, opts.hlProg)) : 1;
  var o = [];
  if (opts.titel){
    o.push('<text x="' + x0 + '" y="13" font-size="11.5" font-weight="800" fill="var(--a-dunkel)">' + opts.titel + (opts.einheit ? ' (' + opts.einheit + ')' : '') + '</text>');
  }
  for (var v = minY; v <= maxY + 1e-6; v += step){
    var yy = Y(v);
    var istMin = Math.abs(v - minY) < 1e-6;
    o.push('<line x1="' + x0 + '" y1="' + yy.toFixed(1) + '" x2="' + x1 + '" y2="' + yy.toFixed(1) + '" stroke="' + (istMin ? '#333' : '#cfd5e0') + '" stroke-width="' + (istMin ? '1.5' : '0.8') + '"/>');
    var warnCol = (istMin && minY > 0 && opts.warnBruch) ? 'var(--mk)' : '#333';
    o.push('<text x="' + (x0 - 6) + '" y="' + (yy + 3.5).toFixed(1) + '" text-anchor="end" font-size="10.5" font-weight="' + (istMin && minY > 0 && opts.warnBruch ? '800' : '600') + '" fill="' + warnCol + '">' + fmt(v) + '</text>');
  }
  if (minY > 0 && opts.warnBruch){
    o.push('<rect x="' + (x0 - 30) + '" y="' + (yBot - 8) + '" width="26" height="15" rx="3" fill="var(--mk)" fill-opacity="0.14" stroke="var(--mk)" stroke-width="1"/>');
  }
  o.push('<line x1="' + x0 + '" y1="' + (yTop - 4) + '" x2="' + x0 + '" y2="' + yBot + '" stroke="#333" stroke-width="1.5"/>');

  var n = daten.length, padX = 16;
  var px = function(i){ return n === 1 ? (x0 + x1) / 2 : x0 + padX + (i / (n - 1)) * (x1 - x0 - 2 * padX); };
  var pts = daten.map(function(d, idx){ return { x: px(idx), y: Y(d.val), val: d.val, lab: d.lab }; });
  if (pts.length > 1){
    var maxSeg = (pts.length - 1) * ap;
    var segs = ['M' + pts[0].x.toFixed(1) + ' ' + pts[0].y.toFixed(1)];
    for (var s = 0; s < pts.length - 1; s++){
      var f = Math.max(0, Math.min(1, maxSeg - s));
      if (f <= 0) break;
      var nx = pts[s].x + (pts[s + 1].x - pts[s].x) * f;
      var ny = pts[s].y + (pts[s + 1].y - pts[s].y) * f;
      segs.push('L' + nx.toFixed(1) + ' ' + ny.toFixed(1));
    }
    o.push('<path d="' + segs.join(' ') + '" fill="none" stroke="var(--a)" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>');
  }
  pts.forEach(function(p, idx){
    var aktiv = opts.hlIdx === idx;
    var vis = idx <= (pts.length - 1) * ap + 0.05;
    var cls = opts.klickbar ? ' style="cursor:pointer" data-idx="' + idx + '"' : '';
    o.push('<g' + cls + '>');
    if (opts.klickbar){
      o.push('<circle cx="' + p.x.toFixed(1) + '" cy="' + p.y.toFixed(1) + '" r="16" fill="transparent"/>');
    }
    if (vis){
      o.push('<circle cx="' + p.x.toFixed(1) + '" cy="' + p.y.toFixed(1) + '" r="' + (aktiv ? '5.5' : '4') + '" fill="' + (aktiv ? 'var(--mk)' : 'var(--a)') + '" stroke="#fff" stroke-width="1.5"/>');
      if (opts.zeigWerte){
        o.push('<text x="' + p.x.toFixed(1) + '" y="' + (p.y - 8).toFixed(1) + '" text-anchor="middle" font-size="10.5" font-weight="800" fill="#111">' + fmt(p.val) + '</text>');
      }
    }
    o.push('<text x="' + p.x.toFixed(1) + '" y="' + (yBot + 14) + '" text-anchor="middle" font-size="10.5" font-weight="' + (aktiv ? '800' : '600') + '" fill="' + (aktiv ? 'var(--a-dunkel)' : '#222') + '">' + p.lab + '</text>');
    o.push('</g>');
  });

  if (opts.hlIdx != null && pts[opts.hlIdx]){
    var hpPt = pts[opts.hlIdx];
    var hxCur = hpPt.x - (hpPt.x - x0) * hp;
    o.push('<line x1="' + hpPt.x.toFixed(1) + '" y1="' + hpPt.y.toFixed(1) + '" x2="' + hxCur.toFixed(1) + '" y2="' + hpPt.y.toFixed(1) + '" stroke="var(--mk)" stroke-width="2" stroke-dasharray="4 3"/>');
    if (hp > 0.85){
      o.push('<circle cx="' + x0 + '" cy="' + hpPt.y.toFixed(1) + '" r="4.2" fill="var(--mk)" stroke="#fff" stroke-width="1.2"/>');
    }
  }
  return '<svg viewBox="0 0 ' + W + ' ' + Htot + '" role="img" aria-label="Liniendiagramm">' + o.join('') + '</svg>';
}

/* 6. Kreisdiagramm (Haelften und Viertel, ohne Winkelangaben) */
function kreisSvg(teile, opts){
  opts = opts || {};
  var W = 280, Htot = 178, cx = 92, cy = 90, R = 68;
  var pid = uid();
  var o = ['<defs><pattern id="' + pid + '" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="6" height="6" fill="#fff"/><line x1="0" y1="0" x2="0" y2="6" stroke="#2a4470" stroke-width="1.8"/></pattern></defs>'];
  var fills = ['var(--a)', 'var(--af)', 'url(#' + pid + ')', '#fff'];
  var txtCol = ['#fff', '#111', '#111', '#111'];
  var sumPct = 0, labs = [];
  teile.forEach(function(t, idx){
    var p0 = sumPct, p1 = sumPct + t.pct;
    sumPct = p1;
    var a0 = (-90 + 3.6 * p0) * Math.PI / 180;
    var a1 = (-90 + 3.6 * p1) * Math.PI / 180;
    var am = (-90 + 1.8 * (p0 + p1)) * Math.PI / 180;
    var aktiv = opts.hlIdx === idx;
    var pop = aktiv && opts.hlPop != null ? 8 * opts.hlPop : 0;
    var ox = pop * Math.cos(am), oy = pop * Math.sin(am);
    var d;
    if (t.pct >= 99.9){
      d = 'M' + (cx - R) + ' ' + cy + ' A' + R + ' ' + R + ' 0 1 1 ' + (cx + R) + ' ' + cy + ' A' + R + ' ' + R + ' 0 1 1 ' + (cx - R) + ' ' + cy + ' Z';
    } else {
      d = 'M' + cx + ' ' + cy + ' L' + (cx + R * Math.cos(a0)).toFixed(1) + ' ' + (cy + R * Math.sin(a0)).toFixed(1)
        + ' A' + R + ' ' + R + ' 0 ' + (t.pct > 50 ? 1 : 0) + ' 1 ' + (cx + R * Math.cos(a1)).toFixed(1) + ' ' + (cy + R * Math.sin(a1)).toFixed(1) + ' Z';
    }
    var cls = opts.klickbar ? ' style="cursor:pointer" data-idx="' + idx + '"' : '';
    o.push('<g' + cls + ' transform="translate(' + ox.toFixed(1) + ',' + oy.toFixed(1) + ')">');
    o.push('<path d="' + d + '" fill="' + fills[idx % fills.length] + '" stroke="' + (aktiv ? 'var(--mk)' : '#22334d') + '" stroke-width="' + (aktiv ? '2.4' : '1.4') + '"/>');
    var lr = R * 0.56;
    var lx = cx + lr * Math.cos(am), ly = cy + lr * Math.sin(am);
    if (opts.zeigProzent){
      labs.push('<g transform="translate(' + ox.toFixed(1) + ',' + oy.toFixed(1) + ')" pointer-events="none">'
        + '<rect x="' + (lx - 17).toFixed(1) + '" y="' + (ly - 8).toFixed(1) + '" width="34" height="15" rx="3" fill="' + (idx === 0 ? 'rgba(29,49,82,0.88)' : 'rgba(255,255,255,0.92)') + '"/>'
        + '<text x="' + lx.toFixed(1) + '" y="' + (ly + 3.5).toFixed(1) + '" text-anchor="middle" font-size="11" font-weight="800" fill="' + txtCol[idx % txtCol.length] + '">' + t.pct + ' %</text></g>');
    }
    o.push('</g>');
  });

  if (opts.viertelLinien){
    var vop = Number(opts.viertelLinien).toFixed(2);
    o.push('<g opacity="' + vop + '" stroke="var(--mk)" stroke-width="1.6" stroke-dasharray="4 3" pointer-events="none">');
    o.push('<line x1="' + cx + '" y1="' + (cy - R - 6) + '" x2="' + cx + '" y2="' + (cy + R + 6) + '"/>');
    o.push('<line x1="' + (cx - R - 6) + '" y1="' + cy + '" x2="' + (cx + R + 6) + '" y2="' + cy + '"/>');
    o.push('</g>');
  }
  if (labs.length) o.push(labs.join(''));

  /* Legende rechts neben dem Kreis */
  var lx0 = 176, ly0 = 38;
  teile.forEach(function(t, idx){
    var y = ly0 + idx * 32;
    var aktiv = opts.hlIdx === idx;
    var cls = opts.klickbar ? ' style="cursor:pointer" data-idx="' + idx + '"' : '';
    o.push('<g' + cls + '>');
    o.push('<rect x="' + lx0 + '" y="' + (y - 10) + '" width="13" height="13" rx="2.5" fill="' + fills[idx % fills.length] + '" stroke="' + (aktiv ? 'var(--mk)' : '#333') + '" stroke-width="' + (aktiv ? '2' : '1') + '"/>');
    o.push('<text x="' + (lx0 + 18) + '" y="' + y + '" font-size="11.5" font-weight="' + (aktiv ? '800' : '700') + '" fill="' + (aktiv ? 'var(--a-dunkel)' : '#222') + '">' + t.lab + '</text>');
    if (opts.zeigWerte && t.val != null){
      o.push('<text x="' + (lx0 + 18) + '" y="' + (y + 13) + '" font-size="10.5" font-weight="600" fill="#555">' + t.pct + ' % = ' + fmt(t.val) + '</text>');
    }
    o.push('</g>');
  });
  if (opts.total != null){
    o.push('<text x="' + cx + '" y="' + (cy + R + 18) + '" text-anchor="middle" font-size="11" font-weight="800" fill="var(--a-dunkel)">Total = ' + fmt(opts.total) + ' (100 %)</text>');
  }
  return '<svg viewBox="0 0 ' + W + ' ' + Htot + '" role="img" aria-label="Kreisdiagramm">' + o.join('') + '</svg>';
}

/* 7. Saeulen ausgleichen (Durchschnitt als Kasten-Wanderung) */
function ausgleichSvg(werte, opts){
  opts = opts || {};
  var n = werte.length;
  var sum = werte.reduce(function(a, b){ return a + b; }, 0);
  var avg = n ? sum / n : 0;
  var maxW = Math.max.apply(null, werte.concat([Math.ceil(avg), 4]));
  var maxH = Math.max(maxW, opts.maxH || 0);
  var prog = opts.prog != null ? Math.max(0, Math.min(1, opts.prog)) : 0;
  var W = 310, x0 = 32, x1 = 252, yBot = 136, yTop = 16, Htot = 158;
  var slot = (x1 - x0) / n;
  var bw = Math.min(36, slot * 0.58);
  var unitH = (yBot - yTop) / maxH;
  var cx = function(col){ return x0 + (col + 0.5) * slot; };
  var yVal = function(v){ return yBot - v * unitH; };

  /* Scheiben berechnen: feste Basis bis min(w, avg), Ueberschuss-Stuecke wandern in Defizit-Spalten */
  var pieces = [], sources = [], deficits = [];
  for (var i = 0; i < n; i++){
    var keep = Math.min(werte[i], avg);
    var fullKeep = Math.floor(keep + 1e-9);
    for (var k = 0; k < fullKeep; k++){
      pieces.push({ c0: i, h0: k, h1: k + 1, cDest: i, d0: k, d1: k + 1, moved: false });
    }
    if (keep - fullKeep > 1e-6){
      pieces.push({ c0: i, h0: fullKeep, h1: keep, cDest: i, d0: fullKeep, d1: keep, moved: false });
    }
    if (werte[i] > avg + 1e-6){
      var cur = keep;
      while (cur < werte[i] - 1e-6){
        var nextGrid = Math.min(werte[i], Math.floor(cur + 1e-9) + 1);
        sources.push({ c: i, h0: cur, h1: nextGrid });
        cur = nextGrid;
      }
    } else if (werte[i] < avg - 1e-6){
      var curD = werte[i];
      while (curD < avg - 1e-6){
        var nextGridD = Math.min(avg, Math.floor(curD + 1e-9) + 1);
        deficits.push({ c: i, d0: curD, d1: nextGridD });
        curD = nextGridD;
      }
    }
  }
  /* Ueberschuss und Defizit exakt verknuepfen */
  var si = 0, di = 0;
  while (si < sources.length && di < deficits.length){
    var s = sources[si], d = deficits[di];
    var lenS = s.h1 - s.h0, lenD = d.d1 - d.d0;
    var take = Math.min(lenS, lenD);
    pieces.push({
      c0: s.c, h0: s.h0, h1: s.h0 + take,
      cDest: d.c, d0: d.d0, d1: d.d0 + take,
      moved: true
    });
    s.h0 += take; d.d0 += take;
    if (s.h1 - s.h0 < 1e-6) si++;
    if (d.d1 - d.d0 < 1e-6) di++;
  }

  var o = [];
  for (var g = 0; g <= maxH; g += (maxH > 8 ? 2 : 1)){
    var yg = yVal(g);
    o.push('<line x1="' + x0 + '" y1="' + yg.toFixed(1) + '" x2="' + x1 + '" y2="' + yg.toFixed(1) + '" stroke="' + (g === 0 ? '#333' : '#d5dce7') + '" stroke-width="' + (g === 0 ? '1.5' : '0.8') + '"/>');
    o.push('<text x="' + (x0 - 6) + '" y="' + (yg + 3.5).toFixed(1) + '" text-anchor="end" font-size="10.5" font-weight="600" fill="#333">' + g + '</text>');
  }
  o.push('<line x1="' + x0 + '" y1="' + (yTop - 4) + '" x2="' + x0 + '" y2="' + yBot + '" stroke="#333" stroke-width="1.5"/>');

  var movedList = pieces.filter(function(p){ return p.moved; });
  pieces.forEach(function(p){
    if (p.moved) return;
    var px = cx(p.c0) - bw / 2;
    var py = yVal(p.h1), ph = (p.h1 - p.h0) * unitH;
    o.push('<rect x="' + px.toFixed(1) + '" y="' + py.toFixed(1) + '" width="' + bw.toFixed(1) + '" height="' + Math.max(2, ph - 1).toFixed(1) + '" rx="2" fill="var(--af)" stroke="#22334d" stroke-width="1"/>');
  });
  movedList.forEach(function(p, idx){
    var tLoc = movedList.length > 1
      ? Math.max(0, Math.min(1, (prog - idx * 0.08) / (1 - (movedList.length - 1) * 0.08 * 0.6)))
      : prog;
    var e = tLoc < 0.5 ? 2 * tLoc * tLoc : 1 - Math.pow(-2 * tLoc + 2, 2) / 2;
    var xStart = cx(p.c0) - bw / 2, xEnd = cx(p.cDest) - bw / 2;
    var yStart = yVal(p.h1), yEnd = yVal(p.d1);
    var xCur = xStart + (xEnd - xStart) * e;
    var yArc = Math.sin(Math.PI * e) * 14;
    var yCur = yStart + (yEnd - yStart) * e - yArc;
    var ph = (p.h1 - p.h0) * unitH;
    o.push('<rect x="' + xCur.toFixed(1) + '" y="' + yCur.toFixed(1) + '" width="' + bw.toFixed(1) + '" height="' + Math.max(2, ph - 1).toFixed(1) + '" rx="2" fill="' + (e > 0.05 && e < 0.95 ? 'var(--mk)' : 'var(--a)') + '" stroke="#1d3152" stroke-width="1.1"/>');
  });

  if (opts.showAvgLine){
    var ya = yVal(avg);
    o.push('<line x1="' + (x0 - 2) + '" y1="' + ya.toFixed(1) + '" x2="' + (x1 + 2) + '" y2="' + ya.toFixed(1) + '" stroke="var(--mk)" stroke-width="2" stroke-dasharray="5 3"/>');
    o.push('<rect x="' + (x1 + 4) + '" y="' + (ya - 8).toFixed(1) + '" width="48" height="16" rx="3" fill="var(--mk)"/>');
    o.push('<text x="' + (x1 + 28) + '" y="' + (ya + 4).toFixed(1) + '" text-anchor="middle" font-size="10.5" font-weight="800" fill="#fff">Ø ' + fmt(clean(avg)) + '</text>');
  }

  for (var j = 0; j < n; j++){
    var lab = opts.labels && opts.labels[j] ? opts.labels[j] : String(j + 1);
    o.push('<text x="' + cx(j).toFixed(1) + '" y="' + (yBot + 14) + '" text-anchor="middle" font-size="10.5" font-weight="700" fill="#222">' + lab + ' (' + werte[j] + ')</text>');
  }
  return '<svg viewBox="0 0 ' + W + ' ' + Htot + '" role="img" aria-label="Säulen ausgleichen für Durchschnitt">' + o.join('') + '</svg>';
}

/* Ziffern-Blatt von unten (keine Systemtastatur) */
function openBlatt(opts){
  if (typeof document === 'undefined' || !document.createElement) return;
  var val = String(opts.start != null ? opts.start : '').replace('.', ',');
  var komma = opts.komma === true;
  var hg = document.createElement('div');
  hg.className = 'blatt-hg';
  hg.innerHTML =
    '<div class="blatt" role="dialog" aria-modal="true" aria-label="' + (opts.titel || 'Zahl eingeben') + '">'
    + '<div class="bkopf"><span>' + (opts.titel || 'Zahl eingeben') + '</span><button type="button" class="x" aria-label="Schliessen"><svg viewBox="0 0 24 24" stroke="#111" stroke-width="2.5" stroke-linecap="round"><path d="M5 5l14 14M19 5L5 19"/></svg></button></div>'
    + '<div class="bwert" id="d9-bw">' + (val || '0') + '</div>'
    + '<p class="bhin" id="d9-bh">' + (opts.hinweis || '') + '</p>'
    + '<div class="tasten">'
      + ['1','2','3','4','5','6','7','8','9', komma ? ',' : 'zur','0', komma ? 'zur' : 'ok'].map(function(k){
          if (k === 'zur') return '<button type="button" class="leise" data-k="zur" aria-label="Löschen">⌫</button>';
          if (k === 'ok') return '<button type="button" class="ok" data-k="ok">OK</button>';
          if (k === ',') return '<button type="button" class="zeichen" data-k=",">,</button>';
          return '<button type="button" data-k="' + k + '">' + k + '</button>';
        }).join('')
    + '</div>'
    + (komma ? '<div class="unter"><button type="button" class="btn prim" id="d9-ok" style="flex:1">Übernehmen</button></div>' : '')
    + '</div>';
  document.body.appendChild(hg);
  var bw = hg.querySelector('#d9-bw');
  var bh = hg.querySelector('#d9-bh');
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
  var okBtn = hg.querySelector('#d9-ok');
  if (okBtn) okBtn.addEventListener('click', commit);
}

MB.d9 = {
  r1: r1,
  clean: clean,
  fmt: fmt,
  H: H,
  wort: wort,
  zTok: zTok,
  shuffle: shuffle,
  r: MB.zufall,
  wahl: MB.wahl,
  anim: anim,
  strichSvg: strichSvg,
  anteilStreifenSvg: anteilStreifenSvg,
  saeulenSvg: saeulenSvg,
  balkenSvg: balkenSvg,
  linieSvg: linieSvg,
  kreisSvg: kreisSvg,
  ausgleichSvg: ausgleichSvg,
  openBlatt: openBlatt
};
})();
