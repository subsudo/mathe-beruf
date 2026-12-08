/* Gemeinsame Bildmodelle und Helfer für Dossier 6 «Geometrie».
   Verwendet dieselben Bildmodelle und Farben wie werkzeuge/d8_modelle.py:
   Kobalt (--a, --af, --am, --t) und Hilfsfarbe Orange (--mk).
   Rechte Winkel immer als Quadrat-Zeichen mit Punkt/Ecke (nie Halbkreis). */
(function(){
'use strict';
var MB = window.MB;
var idSeq = 1;
function clean(n){ return Math.round(n * 1e6) / 1e6; }
function fmt(n){ return MB.fmt(clean(n)); }
function tok(n){ var c = clean(n); return { html: MB.z(c), text: MB.fmt(c) }; }
function wort(t){ return { html: '<span class="wort">' + t + '</span>', text: t }; }
function H(html, text){ return { html: html, text: text || html.replace(/<[^>]+>/g, '') }; }
function shuffle(arr){
  var a = arr.slice();
  for (var i = a.length - 1; i > 0; i--){
    var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t;
  }
  return a;
}

function pfeilDefs(color){
  var i = idSeq++;
  var st = color ? 'fill="' + color + '"' : 'style="fill:var(--mk)"';
  return {
    id: 'm8p' + i,
    defs: '<defs><marker id="m8p' + i + '" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto">' +
          '<path d="M0 .5L10 5L0 9.5z" ' + st + '/></marker></defs>'
  };
}

function schraffurDefs(col){
  var i = idSeq++;
  return {
    id: 'h8s' + i,
    defs: '<defs><pattern id="h8s' + i + '" patternUnits="userSpaceOnUse" width="5" height="5" patternTransform="rotate(45)">' +
          '<rect width="5" height="5" fill="#fff"/><line x1="0" y1="0" x2="0" y2="5" stroke="' + (col || '#9a9a9a') + '" stroke-width="1.3"/></pattern></defs>'
  };
}

function svgBox(parts, x0, y0, x1, y1, aria, maxH){
  var st = maxH ? ' style="max-height:' + maxH + 'px"' : '';
  return '<svg viewBox="' + x0.toFixed(1) + ' ' + y0.toFixed(1) + ' ' + (x1 - x0).toFixed(1) + ' ' + (y1 - y0).toFixed(1) + '"' + st +
         ' role="img" aria-label="' + aria + '">' + parts.join('') + '</svg>';
}

function tx(x, y, s, opts){
  opts = opts || {};
  var fs = opts.fs || 12;
  var anc = opts.anc || 'middle';
  var w = opts.w || 700;
  var st = opts.acc ? 'style="fill:var(--mk)"' : opts.kobalt ? 'style="fill:var(--a-dunkel)"' : 'fill="' + (opts.col || '#111') + '"';
  return '<text x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" text-anchor="' + anc + '" font-size="' + fs + '" font-weight="' + w + '" ' + st + '>' + s + '</text>';
}

function tw(s, fs){
  var sum = 0;
  for (var i = 0; i < s.length; i++){
    var c = s.charAt(i);
    sum += 'iIl.,:;·|! ()'.indexOf(c) >= 0 ? 0.36 : ('mMwW'.indexOf(c) >= 0 ? 0.78 : 0.57);
  }
  return sum * fs;
}

function tp(x, y, s, opts){
  opts = opts || {};
  var fs = opts.fs || 12;
  var anc = opts.anc || 'middle';
  var b = tw(String(s), fs) + 6;
  var rx = anc === 'middle' ? x - b / 2 : (anc === 'start' ? x - 3 : x - b + 3);
  return '<rect x="' + rx.toFixed(1) + '" y="' + (y - fs * 0.85).toFixed(1) + '" width="' + b.toFixed(1) + '" height="' + (fs * 1.15).toFixed(1) + '" rx="3" fill="#fff" fill-opacity=".92"/>' +
         tx(x, y, s, opts);
}

/* Rechter Winkel immer als rechtwinklige Ecke */
function ra(x, y, ux1, uy1, ux2, uy2, r){
  r = r || 8;
  var p1 = (x + ux1 * r).toFixed(1) + ',' + (y + uy1 * r).toFixed(1);
  var pc = (x + (ux1 + ux2) * r).toFixed(1) + ',' + (y + (uy1 + uy2) * r).toFixed(1);
  var p2 = (x + ux2 * r).toFixed(1) + ',' + (y + uy2 * r).toFixed(1);
  return '<polyline points="' + p1 + ' ' + pc + ' ' + p2 + '" fill="none" stroke="#222" stroke-width="1.4" stroke-linejoin="round"/>';
}

/* ==================================================================
   1. Rechteck & Quadrat (S. 4–5)
   ================================================================== */
function rechteckSvg(a, b, opts){
  opts = opts || {};
  var mode = opts.mode || 'kopf'; // 'kopf' | 'rand' | 'flaeche' | 'quadrat' | 'aufg'
  var einh = opts.einh || 'm';
  var maxPxW = 200, maxPxH = 120;
  var u = Math.min(maxPxW / Math.max(a, 1), maxPxH / Math.max(b, 1), 32);
  var W = a * u, H_ = b * u;
  var o = [], r, c;
  var fr = (mode === 'flaeche' && opts.flaecheReihen != null) ? Math.max(0, Math.min(b, opts.flaecheReihen)) : null;
  if (mode !== 'rand'){
    if (opts.grid === false && mode !== 'flaeche'){
      o.push('<rect x="0" y="0" width="' + W.toFixed(1) + '" height="' + H_.toFixed(1) + '" style="fill:var(--af)" stroke="#222" stroke-width="1.7"/>');
    } else if (fr !== null){
      o.push('<rect x="0" y="0" width="' + W.toFixed(1) + '" height="' + H_.toFixed(1) + '" fill="#edf3fa"/>');
      if (fr > 0.01){
        o.push('<rect x="0" y="0" width="' + W.toFixed(1) + '" height="' + (fr * u).toFixed(1) + '" style="fill:var(--af)"/>');
      }
      for (r = 0; r < b; r++){
        for (c = 0; c < a; c++){
          var st = r < fr - 0.05 ? 'stroke="#fff" stroke-width="1.4"' : 'stroke="#8fa6c7" stroke-width="1.1"';
          o.push('<rect x="' + (c * u).toFixed(1) + '" y="' + (r * u).toFixed(1) + '" width="' + u.toFixed(1) + '" height="' + u.toFixed(1) + '" fill="none" ' + st + '/>');
        }
      }
      o.push('<rect x="0" y="0" width="' + W.toFixed(1) + '" height="' + H_.toFixed(1) + '" fill="none" stroke="#222" stroke-width="1.7"/>');
    } else {
      for (r = 0; r < b; r++){
        for (c = 0; c < a; c++){
          var hl = (mode === 'flaeche' && r === 0);
          var cellStyle = (mode !== 'flaeche' || hl)
            ? 'style="fill:var(--af)" stroke="#fff" stroke-width="1.4"'
            : 'fill="#edf3fa" stroke="#8fa6c7" stroke-width="1.1"';
          o.push('<rect x="' + (c * u).toFixed(1) + '" y="' + (r * u).toFixed(1) + '" width="' + u.toFixed(1) + '" height="' + u.toFixed(1) + '" ' + cellStyle + '/>');
        }
      }
      o.push('<rect x="0" y="0" width="' + W.toFixed(1) + '" height="' + H_.toFixed(1) + '" fill="none" stroke="#222" stroke-width="1.7"/>');
    }
  } else {
    o.push('<rect x="0" y="0" width="' + W.toFixed(1) + '" height="' + H_.toFixed(1) + '" fill="#fff" stroke="#ddd" stroke-width="1"/>');
  }
  if (mode === 'kopf' || mode === 'rand'){
    var pf = pfeilDefs(); o.push(pf.defs);
    var g = 8;
    var arrows = [
      [W * 0.25, -g, W * 0.75, -g],
      [W + g, H_ * 0.22, W + g, H_ * 0.78],
      [W * 0.75, H_ + g, W * 0.25, H_ + g],
      [-g, H_ * 0.78, -g, H_ * 0.22]
    ];
    if (opts.randProg != null){
      var rp = Math.max(0, Math.min(4, opts.randProg));
      var ptsEdge = [[0, 0], [W, 0], [W, H_], [0, H_], [0, 0]];
      o.push('<rect x="0" y="0" width="' + W.toFixed(1) + '" height="' + H_.toFixed(1) + '" fill="none" stroke="#cbd5e1" stroke-width="1.8"/>');
      var segPoly = [ptsEdge[0][0].toFixed(1) + ',' + ptsEdge[0][1].toFixed(1)];
      var dotX = 0, dotY = 0;
      for (var s = 0; s < 4; s++){
        var p0 = ptsEdge[s], p1 = ptsEdge[s + 1];
        if (rp >= s + 1){
          segPoly.push(p1[0].toFixed(1) + ',' + p1[1].toFixed(1));
          dotX = p1[0]; dotY = p1[1];
        } else if (rp > s){
          var f = rp - s;
          dotX = p0[0] + (p1[0] - p0[0]) * f;
          dotY = p0[1] + (p1[1] - p0[1]) * f;
          segPoly.push(dotX.toFixed(1) + ',' + dotY.toFixed(1));
          break;
        }
      }
      if (segPoly.length > 1){
        o.push('<polyline points="' + segPoly.join(' ') + '" fill="none" style="stroke:var(--mk)" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>');
      }
      for (var sa = 0; sa < 4; sa++){
        if (rp > sa + 0.35){
          var ar = arrows[sa];
          o.push('<line x1="' + ar[0].toFixed(1) + '" y1="' + ar[1].toFixed(1) + '" x2="' + ar[2].toFixed(1) + '" y2="' + ar[3].toFixed(1) + '" style="stroke:var(--mk)" stroke-width="1.8" marker-end="url(#' + pf.id + ')"/>');
        }
      }
      o.push('<circle cx="' + dotX.toFixed(1) + '" cy="' + dotY.toFixed(1) + '" r="5" style="fill:var(--mk)" stroke="#fff" stroke-width="1.4"/>');
    } else {
      o.push('<rect x="0" y="0" width="' + W.toFixed(1) + '" height="' + H_.toFixed(1) + '" fill="none" style="stroke:var(--mk)" stroke-width="2.6"/>');
      var segs = opts.randSchritte != null ? opts.randSchritte : 4;
      for (var s = 0; s < Math.min(segs, 4); s++){
        var ar = arrows[s];
        o.push('<line x1="' + ar[0].toFixed(1) + '" y1="' + ar[1].toFixed(1) + '" x2="' + ar[2].toFixed(1) + '" y2="' + ar[3].toFixed(1) + '" style="stroke:var(--mk)" stroke-width="1.8" marker-end="url(#' + pf.id + ')"/>');
      }
      o.push('<circle cx="0" cy="0" r="4" style="fill:var(--mk)"/>');
    }
  }
  if (mode === 'flaeche'){
    var rA = opts.realA != null ? opts.realA : a;
    var rB = opts.realB != null ? opts.realB : b;
    for (c = 0; c < a; c++){
      if (u >= 18) o.push(tx(c * u + u / 2, u / 2 + 4.5, String(c + 1), { fs: 12.5, w: 800 }));
    }
    o.push(tx(W / 2, -10, fmt(rA) + ' Felder pro Reihe', { fs: 13.5, acc: true }));
    var bx = W + 7;
    var bh = fr !== null ? Math.max(u * 0.4, fr * u) : H_;
    var dispR = fr !== null ? Math.max(1, Math.min(b, Math.round(fr))) : rB;
    o.push('<polyline points="' + bx.toFixed(1) + ',2 ' + (bx + 5).toFixed(1) + ',2 ' + (bx + 5).toFixed(1) + ',' + (bh - 2).toFixed(1) + ' ' + bx.toFixed(1) + ',' + (bh - 2).toFixed(1) + '" fill="none" style="stroke:var(--mk)" stroke-width="1.8"/>');
    o.push(tx(bx + 10, bh / 2 + 4.5, fmt(dispR) + (dispR === 1 ? ' Reihe' : ' Reihen'), { fs: 13.5, anc: 'start', acc: true }));
  }
  var lblA = opts.aLbl != null ? opts.aLbl : (a + ' ' + einh);
  var lblB = opts.bLbl != null ? opts.bLbl : (mode === 'quadrat' ? lblA : (b + ' ' + einh));
  if (mode === 'kopf' || mode === 'rand' || mode === 'aufg' || mode === 'quadrat'){
    o.push(tx(W / 2, H_ + 20, lblA, { fs: 14.5, w: 800, acc: mode === 'rand' }));
    o.push(tx(W + 12, H_ / 2 + 5, lblB, { fs: 14.5, w: 800, anc: 'start', acc: mode === 'rand' }));
    if (mode === 'kopf' || mode === 'rand'){
      o.push(tx(W / 2, -13, lblA, { fs: 13.5, acc: mode === 'rand' }));
      o.push(tx(-12, H_ / 2 + 4, lblB, { fs: 13.5, anc: 'end', acc: mode === 'rand' }));
    }
  }
  if (mode === 'kopf' && u >= 22){
    o.push(tp(u / 2, u / 2 + 4, '1 ' + einh + '²', { fs: 10 }));
  }
  var vx0 = (mode === 'kopf' || mode === 'rand') ? -56 : -10;
  var vy0 = (mode === 'kopf' || mode === 'rand') ? -28 : (mode === 'flaeche' ? -26 : -8);
  var vx1 = mode === 'flaeche' ? W + 86 : (mode === 'aufg' || mode === 'quadrat' ? W + 66 : W + 58);
  var vy1 = mode === 'flaeche' ? H_ + 10 : H_ + 28;
  return svgBox(o, vx0, vy0, vx1, vy1, 'Rechteck ' + lblA + ' mal ' + lblB);
}

/* ==================================================================
   2. Zusammengesetzte Flächen: L-Form & Aussparung (S. 6–7)
   ================================================================== */
function lFormSvg(W, H_, cutW, cutH, opts){
  opts = opts || {};
  var mode = opts.mode || 'aufg'; // 'aufg' | 'masse' | 'zerlegen_h' | 'zerlegen_v' | 'ergaenzen'
  var einh = opts.einh || 'm';
  var u = Math.min(200 / W, 128 / H_, 28);
  var topW = W - cutW, rightH = H_ - cutH;
  var pts = [[0, 0], [topW * u, 0], [topW * u, cutH * u], [W * u, cutH * u], [W * u, H_ * u], [0, H_ * u]];
  var ptStr = pts.map(function(p){ return p[0].toFixed(1) + ',' + p[1].toFixed(1); }).join(' ');
  var o = [], sc = schraffurDefs('#888');
  var sep = opts.sep != null ? Math.max(0, Math.min(1, opts.sep)) : 0;
  var ep = opts.ergProg != null ? Math.max(0, Math.min(1, opts.ergProg)) : 1;
  var hasAnim = opts.sep != null || opts.ergProg != null;
  function rectGrid(gx, gy, gw, gh){
    if (opts.grid === false) return;
    for (var ix = gx + 1; ix < gx + gw; ix++){
      o.push('<line x1="' + (ix * u).toFixed(1) + '" y1="' + (gy * u).toFixed(1) + '" x2="' + (ix * u).toFixed(1) + '" y2="' + ((gy + gh) * u).toFixed(1) + '" stroke="#fff" stroke-width="1.1"/>');
    }
    for (var iy = gy + 1; iy < gy + gh; iy++){
      o.push('<line x1="' + (gx * u).toFixed(1) + '" y1="' + (iy * u).toFixed(1) + '" x2="' + ((gx + gw) * u).toFixed(1) + '" y2="' + (iy * u).toFixed(1) + '" stroke="#fff" stroke-width="1.1"/>');
    }
  }
  if (mode === 'ergaenzen'){
    o.push(sc.defs);
    var ex = 40 * (1 - ep), ey = -22 * (1 - ep);
    o.push('<g transform="translate(' + ex.toFixed(1) + ',' + ey.toFixed(1) + ')" opacity="' + (0.35 + 0.65 * ep).toFixed(2) + '">');
    o.push('<rect x="' + (topW * u).toFixed(1) + '" y="0" width="' + (cutW * u).toFixed(1) + '" height="' + (cutH * u).toFixed(1) + '" fill="url(#' + sc.id + ')" style="stroke:var(--mk)" stroke-width="1.8" stroke-dasharray="5 3"/>');
    o.push(tp((topW + cutW / 2) * u, cutH * u / 2 + 4, '−' + (cutW * cutH) + ' ' + einh + '²', { fs: 11.5, acc: true }));
    o.push('</g>');
  }
  if (mode === 'zerlegen_h'){
    var dy1 = -14 * sep, dy2 = 14 * sep;
    o.push('<g transform="translate(0,' + dy1.toFixed(1) + ')">');
    o.push('<rect x="0" y="0" width="' + (topW * u).toFixed(1) + '" height="' + (cutH * u).toFixed(1) + '" style="fill:var(--af)"/>');
    rectGrid(0, 0, topW, cutH);
    o.push('<rect x="0" y="0" width="' + (topW * u).toFixed(1) + '" height="' + (cutH * u).toFixed(1) + '" fill="none" stroke="#222" stroke-width="' + (sep > 0.02 ? '1.7' : '0') + '"/>');
    o.push(tx(topW * u / 2, -8, topW + ' ' + einh, { fs: 14, w: 800 }));
    o.push(tp(topW * u / 2, cutH * u / 2 + 4, 'A₁ = ' + (topW * cutH) + ' ' + einh + '²', { fs: 11.5 }));
    o.push('</g>');
    o.push('<g transform="translate(0,' + dy2.toFixed(1) + ')">');
    o.push('<rect x="0" y="' + (cutH * u).toFixed(1) + '" width="' + (W * u).toFixed(1) + '" height="' + (rightH * u).toFixed(1) + '" style="fill:#dbe6f4"/>');
    rectGrid(0, cutH, W, rightH);
    o.push('<rect x="0" y="' + (cutH * u).toFixed(1) + '" width="' + (W * u).toFixed(1) + '" height="' + (rightH * u).toFixed(1) + '" fill="none" stroke="#222" stroke-width="' + (sep > 0.02 ? '1.7' : '0') + '"/>');
    o.push(tx(W * u / 2, H_ * u + 19, W + ' ' + einh, { fs: 14, w: 800 }));
    o.push(tx(W * u + 8, (cutH + rightH / 2) * u + 4, rightH + ' ' + einh, { fs: 14, w: 800, anc: 'start' }));
    o.push(tp(W * u / 2, (cutH + rightH / 2) * u + 4, 'A₂ = ' + (W * rightH) + ' ' + einh + '²', { fs: 11.5 }));
    o.push('</g>');
    if (sep < 0.02){
      o.push('<polygon points="' + ptStr + '" fill="none" stroke="#222" stroke-width="1.8" stroke-linejoin="round"/>');
      o.push('<line x1="0" y1="' + (cutH * u).toFixed(1) + '" x2="' + (topW * u).toFixed(1) + '" y2="' + (cutH * u).toFixed(1) + '" style="stroke:var(--mk)" stroke-width="2.4" stroke-dasharray="5 3"/>');
    }
    o.push(tx(-8, H_ * u / 2 + 4, H_ + ' ' + einh, { fs: 14, w: 800, anc: 'end' }));
  } else if (mode === 'zerlegen_v'){
    var dx1 = -16 * sep, dx2 = 16 * sep;
    o.push('<g transform="translate(' + dx1.toFixed(1) + ',0)">');
    o.push('<rect x="0" y="0" width="' + (topW * u).toFixed(1) + '" height="' + (H_ * u).toFixed(1) + '" style="fill:var(--af)"/>');
    rectGrid(0, 0, topW, H_);
    o.push('<rect x="0" y="0" width="' + (topW * u).toFixed(1) + '" height="' + (H_ * u).toFixed(1) + '" fill="none" stroke="#222" stroke-width="' + (sep > 0.02 ? '1.7' : '0') + '"/>');
    o.push(tx(topW * u / 2, -8, topW + ' ' + einh, { fs: 14, w: 800 }));
    o.push(tx(-8, H_ * u / 2 + 4, H_ + ' ' + einh, { fs: 14, w: 800, anc: 'end' }));
    o.push(tp(topW * u / 2, H_ * u / 2 + 4, 'A₁ = ' + (topW * H_) + ' ' + einh + '²', { fs: 11.5 }));
    o.push('</g>');
    o.push('<g transform="translate(' + dx2.toFixed(1) + ',0)">');
    o.push('<rect x="' + (topW * u).toFixed(1) + '" y="' + (cutH * u).toFixed(1) + '" width="' + (cutW * u).toFixed(1) + '" height="' + (rightH * u).toFixed(1) + '" style="fill:#dbe6f4"/>');
    rectGrid(topW, cutH, cutW, rightH);
    o.push('<rect x="' + (topW * u).toFixed(1) + '" y="' + (cutH * u).toFixed(1) + '" width="' + (cutW * u).toFixed(1) + '" height="' + (rightH * u).toFixed(1) + '" fill="none" stroke="#222" stroke-width="' + (sep > 0.02 ? '1.7' : '0') + '"/>');
    o.push(tx(W * u + 8, (cutH + rightH / 2) * u + 4, rightH + ' ' + einh, { fs: 14, w: 800, anc: 'start' }));
    o.push(tp((topW + cutW / 2) * u, (cutH + rightH / 2) * u + 4, 'A₂ = ' + (cutW * rightH) + ' ' + einh + '²', { fs: 11.5 }));
    o.push('</g>');
    if (sep < 0.02){
      o.push('<polygon points="' + ptStr + '" fill="none" stroke="#222" stroke-width="1.8" stroke-linejoin="round"/>');
      o.push('<line x1="' + (topW * u).toFixed(1) + '" y1="' + (cutH * u).toFixed(1) + '" x2="' + (topW * u).toFixed(1) + '" y2="' + (H_ * u).toFixed(1) + '" style="stroke:var(--mk)" stroke-width="2.4" stroke-dasharray="5 3"/>');
    }
    o.push(tx(W * u / 2, H_ * u + 19, W + ' ' + einh, { fs: 14, w: 800 }));
  } else {
    o.push('<polygon points="' + ptStr + '" style="fill:var(--af)"/>');
    if (opts.grid !== false){
      for (var x = 1; x < W; x++){
        var yt = x <= topW ? 0 : cutH;
        o.push('<line x1="' + (x * u).toFixed(1) + '" y1="' + (yt * u).toFixed(1) + '" x2="' + (x * u).toFixed(1) + '" y2="' + (H_ * u).toFixed(1) + '" stroke="#fff" stroke-width="1.1"/>');
      }
      for (var y = 1; y < H_; y++){
        var xr = y < cutH ? topW : W;
        o.push('<line x1="0" y1="' + (y * u).toFixed(1) + '" x2="' + (xr * u).toFixed(1) + '" y2="' + (y * u).toFixed(1) + '" stroke="#fff" stroke-width="1.1"/>');
      }
    }
    o.push('<polygon points="' + ptStr + '" fill="none" stroke="#222" stroke-width="1.8" stroke-linejoin="round"/>');
    if (mode === 'ergaenzen' && ep > 0.65){
      o.push(tp(W * u * 0.42, H_ * u * 0.72, 'Gross = ' + (W * H_) + ' ' + einh + '²', { fs: 11.5 }));
    }
    o.push(tx(topW * u / 2, -8, topW + ' ' + einh, { fs: 14, w: 800 }));
    o.push(tx(-8, H_ * u / 2 + 4, H_ + ' ' + einh, { fs: 14, w: 800, anc: 'end' }));
    o.push(tx(W * u / 2, H_ * u + 19, W + ' ' + einh, { fs: 14, w: 800 }));
    o.push(tx(W * u + 8, (cutH + rightH / 2) * u + 4, rightH + ' ' + einh, { fs: 14, w: 800, anc: 'start' }));
  }

  if (mode === 'masse'){
    o.push('<line x1="' + (topW * u).toFixed(1) + '" y1="0" x2="' + (topW * u).toFixed(1) + '" y2="' + (cutH * u).toFixed(1) + '" style="stroke:var(--mk)" stroke-width="2.6"/>');
    o.push('<line x1="' + (topW * u).toFixed(1) + '" y1="' + (cutH * u).toFixed(1) + '" x2="' + (W * u).toFixed(1) + '" y2="' + (cutH * u).toFixed(1) + '" style="stroke:var(--mk)" stroke-width="2.6"/>');
    var qV = opts.reveal ? cutH + ' ' + einh : '?';
    var qH = opts.reveal ? cutW + ' ' + einh : '?';
    o.push(tx(topW * u + 7, cutH * u / 2 + 5, qV, { fs: 15.5, anc: 'start', w: 800, acc: true }));
    o.push(tx((topW + cutW / 2) * u, cutH * u - 7, qH, { fs: 15.5, w: 800, acc: true }));
  }
  var lx0 = hasAnim ? -60 : -42, ly0 = hasAnim ? -36 : -24;
  var lx1 = W * u + (hasAnim ? 62 : 44), ly1 = H_ * u + (hasAnim ? 38 : 26);
  return svgBox(o, lx0, ly0, lx1, ly1, 'L-Form ' + W + ' mal ' + H_ + ' ohne Ecke ' + cutW + ' mal ' + cutH);
}

function aussparungSvg(W, H_, w2, h2, opts){
  opts = opts || {};
  var einh = opts.einh || 'm';
  var sc = schraffurDefs('#999');
  var s = Math.min(200 / W, 118 / H_, 28);
  var pw = W * s, ph = H_ * s, ix = (W - w2) * s / 2, iy = (H_ - h2) * s / 2;
  var iw = w2 * s, ih = h2 * s;
  var o = [sc.defs];
  o.push('<rect x="0" y="0" width="' + pw.toFixed(1) + '" height="' + ph.toFixed(1) + '" style="fill:var(--af)" stroke="#222" stroke-width="1.7"/>');
  o.push('<rect x="' + ix.toFixed(1) + '" y="' + iy.toFixed(1) + '" width="' + iw.toFixed(1) + '" height="' + ih.toFixed(1) + '" fill="url(#' + sc.id + ')" stroke="#222" stroke-width="1.5"/>');
  o.push(tp(ix + iw / 2, iy + ih / 2 + 4.5, w2 + '×' + h2, { fs: 13, acc: true }));
  o.push(tx(pw / 2, ph + 19, W + ' ' + einh, { fs: 14, w: 800 }));
  o.push(tx(-8, ph / 2 + 4.5, H_ + ' ' + einh, { fs: 14, w: 800, anc: 'end' }));
  return svgBox(o, -40, -8, pw + 18, ph + 26, 'Wand ' + W + ' mal ' + H_ + ' mit Aussparung ' + w2 + ' mal ' + h2);
}

/* ==================================================================
   3. Dreieck (S. 8–9)
   ================================================================== */
function dreieckSvg(g, h, opts){
  opts = opts || {};
  var mode = opts.mode || 'aufg'; // 'aufg' | 'rechteck' | 'haelfte' | 'hoehe' | 'umfang'
  var einh = opts.einh || 'm';
  var apexFrac = opts.apexFrac != null ? opts.apexFrac : 0.5;
  var u = Math.min(200 / g, 120 / h, 28);
  var W = g * u, H_ = h * u;
  var A = [0, H_], B = [W, H_], C = [W * apexFrac, 0], F = [W * apexFrac, H_];
  var gLbl = opts.gLbl || ('g = ' + fmt(g) + ' ' + einh);
  var hLbl = opts.hLbl || ('h = ' + fmt(h) + ' ' + einh);
  var sc = schraffurDefs('#888');
  var o = [sc.defs];
  var fold = opts.fold != null ? Math.max(0, Math.min(1, opts.fold)) : null;
  if (mode === 'rechteck'){
    o.push('<rect x="0" y="0" width="' + W.toFixed(1) + '" height="' + H_.toFixed(1) + '" style="fill:var(--t)" stroke="#8fa6c7" stroke-width="1" stroke-dasharray="4 3"/>');
  }
  if (mode === 'haelfte'){
    if (fold === null){
      o.push('<polygon points="0,0 ' + C[0].toFixed(1) + ',0 0,' + H_.toFixed(1) + '" fill="url(#' + sc.id + ')"/>');
      o.push('<polygon points="' + W.toFixed(1) + ',0 ' + C[0].toFixed(1) + ',0 ' + W.toFixed(1) + ',' + H_.toFixed(1) + '" fill="url(#' + sc.id + ')"/>');
    } else {
      o.push('<rect x="0" y="0" width="' + W.toFixed(1) + '" height="' + H_.toFixed(1) + '" fill="none" stroke="#94a3b8" stroke-width="1.2" stroke-dasharray="4 3"/>');
    }
  }
  o.push('<polygon points="' + A[0] + ',' + A[1].toFixed(1) + ' ' + B[0].toFixed(1) + ',' + B[1].toFixed(1) + ' ' + C[0].toFixed(1) + ',0" style="fill:var(--af)" stroke="#222" stroke-width="1.8" stroke-linejoin="round"/>');
  if (fold !== null && fold > 0.005){
    var angL = -180 * fold, angR = 180 * fold;
    if (C[0] > 1){
      var mLx = C[0] / 2, mLy = H_ / 2;
      o.push('<g transform="rotate(' + angL.toFixed(1) + ' ' + mLx.toFixed(1) + ' ' + mLy.toFixed(1) + ')">');
      o.push('<polygon points="0,' + H_.toFixed(1) + ' ' + C[0].toFixed(1) + ',' + H_.toFixed(1) + ' ' + C[0].toFixed(1) + ',0" style="fill:var(--t)" opacity="0.88" stroke="#222" stroke-width="1.3" stroke-dasharray="3 2"/>');
      o.push('</g>');
    }
    if (W - C[0] > 1){
      var mRx = (W + C[0]) / 2, mRy = H_ / 2;
      o.push('<g transform="rotate(' + angR.toFixed(1) + ' ' + mRx.toFixed(1) + ' ' + mRy.toFixed(1) + ')">');
      o.push('<polygon points="' + C[0].toFixed(1) + ',' + H_.toFixed(1) + ' ' + W.toFixed(1) + ',' + H_.toFixed(1) + ' ' + C[0].toFixed(1) + ',0" style="fill:var(--t)" opacity="0.88" stroke="#222" stroke-width="1.3" stroke-dasharray="3 2"/>');
      o.push('</g>');
    }
  }
  if (mode === 'rechteck' || mode === 'haelfte'){
    o.push('<rect x="0" y="0" width="' + W.toFixed(1) + '" height="' + H_.toFixed(1) + '" fill="none" ' +
           (mode === 'rechteck' ? 'style="stroke:var(--mk)" stroke-width="2.4"' : 'stroke="#777" stroke-width="1.2" stroke-dasharray="4 3"') + '/>');
  }
  if (mode !== 'umfang'){
    o.push('<line x1="' + C[0].toFixed(1) + '" y1="0" x2="' + F[0].toFixed(1) + '" y2="' + F[1].toFixed(1) + '" style="stroke:var(--mk)" stroke-width="2.2" stroke-dasharray="5 3"/>');
    var raDir = apexFrac > 0.85 ? -1 : 1;
    o.push(ra(F[0], F[1], raDir, 0, 0, -1, 8));
    if (mode !== 'rechteck'){
      var hAnc = apexFrac > 0.55 ? 'end' : 'start';
      var hDx = hAnc === 'start' ? 8 : -8;
      o.push(tp(C[0] + hDx, H_ * 0.52, hLbl, { fs: 13.5, anc: hAnc, acc: true }));
    }
  }
  o.push(tx(W / 2, H_ + 20, (mode === 'umfang' ? (opts.cLbl || fmt(g) + ' ' + einh) : gLbl), { fs: 14, w: 800 }));
  if (mode === 'rechteck'){
    o.push(tx(W + 10, H_ / 2 + 4.5, hLbl, { fs: 14, w: 800, anc: 'start', acc: true }));
    o.push(tx(W / 2, -10, 'Rechteck: ' + fmt(g) + ' · ' + fmt(h) + ' = ' + fmt(clean(g * h)) + ' ' + einh + '²', { fs: 13.5, w: 800 }));
  }
  if (mode === 'hoehe' || mode === 'umfang'){
    var mx1 = C[0] / 2, my1 = H_ / 2;
    var mx2 = (W + C[0]) / 2, my2 = H_ / 2;
    var s1 = opts.aLbl || (clean(Math.hypot(C[0] / u, h)).toFixed(1).replace('.', ',') + ' ' + einh);
    var s2 = opts.bLbl || (clean(Math.hypot((W - C[0]) / u, h)).toFixed(1).replace('.', ',') + ' ' + einh);
    if (opts.aLbl !== '') o.push(tx(mx1 - 8, my1, s1, { fs: 13.5, anc: 'end', col: mode === 'hoehe' ? '#666' : '#111' }));
    if (mode === 'umfang' && opts.bLbl !== '') o.push(tx(mx2 + 8, my2, s2, { fs: 13.5, anc: 'start' }));
  }
  if (mode === 'haelfte'){
    o.push(tx(W / 2, -10, 'Fläche: A = ' + fmt(g * h / 2) + ' ' + einh + '²', { fs: 14, w: 800, kobalt: true }));
  }
  var dx0 = (mode === 'hoehe' || mode === 'umfang') ? -46 : (fold !== null ? -Math.max(24, H_ * 0.35) : -14);
  var dy0 = fold !== null ? -Math.max(38, H_ * 0.45) : ((mode === 'rechteck' || mode === 'haelfte') ? -28 : -10);
  var dx1 = W + ((mode === 'rechteck' || mode === 'umfang') ? 66 : (fold !== null ? Math.max(24, H_ * 0.35) : 16));
  var dy1 = H_ + (fold !== null ? 30 : 28);
  return svgBox(o, dx0, dy0, dx1, dy1, 'Dreieck Grundlinie ' + g + ' und Höhe ' + h);
}

/* ==================================================================
   4. Satz des Pythagoras (S. 10–11)
   ================================================================== */
function pythagorasSvg(a, b, c, opts){
  opts = opts || {};
  var mode = opts.mode || 'aufg'; // 'aufg' | 'seite' | 'klein' | 'gross' | 'alle'
  var einh = opts.einh || 'm';
  var mitQuad = (mode === 'klein' || mode === 'gross' || mode === 'alle');
  var u = mitQuad ? Math.min(18, 125 / (a + b)) : Math.min(26, 130 / Math.max(a, b));
  function P(X, Y){ return [X * u, -Y * u]; }
  var O = [0, 0], A = [a, 0], B = [0, b];
  var o = [];
  function quad(pts4, n, fill, lab, lpos, acc){
    var spts = pts4.map(function(p){ var q = P(p[0], p[1]); return q[0].toFixed(1) + ',' + q[1].toFixed(1); }).join(' ');
    o.push('<polygon points="' + spts + '" ' + fill + ' stroke="' + (acc ? 'var(--mk)' : '#222') + '" stroke-width="1.3"/>');
    var p0 = pts4[0], p1 = pts4[1], p2 = pts4[2], p3 = pts4[3];
    if (n <= 10){
      for (var k = 1; k < n; k++){
        var f = k / n;
        var a1 = P(p0[0] + (p1[0] - p0[0]) * f, p0[1] + (p1[1] - p0[1]) * f);
        var a2 = P(p3[0] + (p2[0] - p3[0]) * f, p3[1] + (p2[1] - p3[1]) * f);
        o.push('<line x1="' + a1[0].toFixed(1) + '" y1="' + a1[1].toFixed(1) + '" x2="' + a2[0].toFixed(1) + '" y2="' + a2[1].toFixed(1) + '" stroke="#fff" stroke-width="1"/>');
        var b1 = P(p0[0] + (p3[0] - p0[0]) * f, p0[1] + (p3[1] - p0[1]) * f);
        var b2 = P(p1[0] + (p2[0] - p1[0]) * f, p1[1] + (p2[1] - p1[1]) * f);
        o.push('<line x1="' + b1[0].toFixed(1) + '" y1="' + b1[1].toFixed(1) + '" x2="' + b2[0].toFixed(1) + '" y2="' + b2[1].toFixed(1) + '" stroke="#fff" stroke-width="1"/>');
      }
    }
    o.push('<polygon points="' + spts + '" fill="none" ' + (acc ? 'style="stroke:var(--mk)" stroke-width="1.8"' : 'stroke="#222" stroke-width="1.3"') + '/>');
    var lp = P(lpos[0], lpos[1]);
    o.push(tp(lp[0], lp[1] + 4.5, lab, { fs: 13, w: 800, acc: acc }));
  }
  if (mode === 'klein' || mode === 'alle'){
    quad([[0,0], [a,0], [a,-a], [0,-a]], a, 'style="fill:var(--t)"', fmt(clean(a * a)), [a / 2, -a / 2], false);
    quad([[0,0], [0,b], [-b,b], [-b,0]], b, 'style="fill:var(--t)"', fmt(clean(b * b)), [-b / 2, b / 2], false);
  }
  if (mode === 'gross' || mode === 'alle'){
    quad([[a,0], [0,b], [b, a + b], [a + b, a]], Math.round(c), 'style="fill:var(--af)"', fmt(clean(c * c)), [(a + b) / 2, (a + b) / 2], true);
  }
  var pO = P(0, 0), pA = P(a, 0), pB = P(0, b);
  o.push('<polygon points="' + pO[0].toFixed(1) + ',' + pO[1].toFixed(1) + ' ' + pA[0].toFixed(1) + ',' + pA[1].toFixed(1) + ' ' + pB[0].toFixed(1) + ',' + pB[1].toFixed(1) + '" fill="#fff" stroke="#222" stroke-width="1.7" stroke-linejoin="round"/>');
  o.push('<line x1="' + pA[0].toFixed(1) + '" y1="' + pA[1].toFixed(1) + '" x2="' + pB[0].toFixed(1) + '" y2="' + pB[1].toFixed(1) + '" ' +
         (opts.gesucht === 'b' || opts.gesucht === 'a' ? 'stroke="#222" stroke-width="2"' : 'style="stroke:var(--mk)" stroke-width="2.6"') + '/>');
  if (opts.gesucht === 'b') o.push('<line x1="' + pO[0].toFixed(1) + '" y1="' + pO[1].toFixed(1) + '" x2="' + pB[0].toFixed(1) + '" y2="' + pB[1].toFixed(1) + '" style="stroke:var(--mk)" stroke-width="2.8"/>');
  o.push(ra(pO[0], pO[1], 1, 0, 0, -1, Math.min(9, u * 0.6)));

  if (!mitQuad || mode === 'gross'){
    var la = opts.aLbl != null ? opts.aLbl : ('a = ' + fmt(a) + ' ' + einh);
    var lb = opts.bLbl != null ? opts.bLbl : ('b = ' + fmt(b) + ' ' + einh);
    var lc = opts.cLbl != null ? opts.cLbl : (mode === 'seite' ? 'c = ?' : 'c = ' + fmt(c) + ' ' + einh);
    o.push(tx(pA[0] / 2, 18, la, { fs: 14, w: 800, acc: opts.gesucht === 'a' }));
    o.push(tx(-8, pB[1] / 2 + 4.5, lb, { fs: 14, w: 800, anc: 'end', acc: opts.gesucht === 'b' }));
    if (mode !== 'gross'){
      o.push(tx((pA[0] + pB[0]) / 2 + 8, (pA[1] + pB[1]) / 2 - 4, lc, { fs: 14, w: 800, anc: 'start', acc: opts.gesucht !== 'b' && opts.gesucht !== 'a' }));
    }
  }
  var minX = (mode === 'klein' || mode === 'alle') ? -b * u - 10 : -64;
  var maxX = (mode === 'gross' || mode === 'alle') ? (a + b) * u + 10 : a * u + 66;
  var minY = (mode === 'gross' || mode === 'alle') ? -(a + b) * u - 10 : -b * u - 12;
  var maxY = (mode === 'klein' || mode === 'alle') ? a * u + 10 : 25;
  return svgBox(o, minX, minY, maxX, maxY, 'Rechtwinkliges Dreieck Pythagoras');
}

/* ==================================================================
   5. Winkel & Winkelsumme (S. 12)
   ================================================================== */
function bogenPath(cx, cy, r, a1, a2){
  var x1 = cx + r * Math.cos(a1 * Math.PI / 180), y1 = cy - r * Math.sin(a1 * Math.PI / 180);
  var x2 = cx + r * Math.cos(a2 * Math.PI / 180), y2 = cy - r * Math.sin(a2 * Math.PI / 180);
  var large = ((a2 - a1 + 360) % 360) > 180 ? 1 : 0;
  return 'M' + cx.toFixed(1) + ' ' + cy.toFixed(1) + 'L' + x1.toFixed(1) + ' ' + y1.toFixed(1) + 'A' + r.toFixed(1) + ' ' + r.toFixed(1) + ' 0 ' + large + ' 0 ' + x2.toFixed(1) + ' ' + y2.toFixed(1) + 'Z';
}

function winkelSvg(deg, opts){
  opts = opts || {};
  var L = 76, cx = (opts.fixedPivot || deg > 90) ? 96 : 36, cy = 96;
  var o = [];
  if (deg > 0) o.push('<path d="' + bogenPath(cx, cy, 34, 0, deg) + '" style="fill:var(--af)"/>');
  if (opts.ref90 !== false && deg !== 90){
    o.push('<line x1="' + cx + '" y1="' + cy + '" x2="' + cx + '" y2="' + (cy - L * 0.9) + '" stroke="#999" stroke-width="1.3" stroke-dasharray="4 3"/>');
  }
  o.push('<line x1="' + cx + '" y1="' + cy + '" x2="' + (cx + L) + '" y2="' + cy + '" stroke="#222" stroke-width="2.2" stroke-linecap="round"/>');
  var ex = cx + L * Math.cos(deg * Math.PI / 180), ey = cy - L * Math.sin(deg * Math.PI / 180);
  o.push('<line x1="' + cx + '" y1="' + cy + '" x2="' + ex.toFixed(1) + '" y2="' + ey.toFixed(1) + '" style="stroke:var(--mk)" stroke-width="2.4" stroke-linecap="round"/>');
  if (Math.abs(deg - 90) < 0.5) o.push(ra(cx, cy, 1, 0, 0, -1, 11));
  o.push('<circle cx="' + cx + '" cy="' + cy + '" r="3" fill="#222"/>');
  var rl = deg < 40 ? 50 : 46;
  var lx = cx + rl * Math.cos(deg * Math.PI / 360), ly = cy - rl * Math.sin(deg * Math.PI / 360) + 4;
  o.push(tp(lx, ly, Math.round(deg) + '°', { fs: 13.5, acc: true }));
  return svgBox(o, 8, 8, Math.max(cx + L + 14, 186), cy + 18, 'Winkel ' + Math.round(deg) + ' Grad');
}

function dreieckWinkelSvg(al, be, opts){
  opts = opts || {};
  var ga = 180 - al - be;
  var o = [];
  if (opts.t != null){
    var t = Math.max(0, Math.min(1, opts.t));
    var c = 148;
    var bSide = c * Math.sin(be * Math.PI / 180) / Math.sin(ga * Math.PI / 180);
    var A = [24, 102], B = [24 + c, 102];
    var C = [24 + bSide * Math.cos(al * Math.PI / 180), 102 - bSide * Math.sin(al * Math.PI / 180)];
    if (C[1] < 14){
      var scale = 78 / (102 - C[1]);
      c *= scale; bSide *= scale;
      B = [24 + c, 102];
      C = [24 + bSide * Math.cos(al * Math.PI / 180), 102 - bSide * Math.sin(al * Math.PI / 180)];
    }
    var tx0 = 110, ty0 = 88;
    var triOp = Math.max(0, 1 - t * 1.35);
    if (triOp > 0.02){
      o.push('<polygon points="' + A[0] + ',' + A[1] + ' ' + B[0].toFixed(1) + ',' + B[1] + ' ' + C[0].toFixed(1) + ',' + C[1].toFixed(1) + '" fill="none" stroke="#222" stroke-width="1.8" stroke-linejoin="round" opacity="' + triOp.toFixed(2) + '"/>');
    }
    if (t > 0.4){
      var lOp = Math.min(1, (t - 0.4) / 0.45);
      o.push('<line x1="' + (tx0 - 62) + '" y1="' + ty0 + '" x2="' + (tx0 + 62) + '" y2="' + ty0 + '" style="stroke:var(--mk)" stroke-width="2.2" opacity="' + lOp.toFixed(2) + '"/>');
    }
    var lerp = function(u0, u1){ return u0 + (u1 - u0) * t; };
    var rad = lerp(24, 48);
    var angCA = Math.atan2(-(A[1] - C[1]), A[0] - C[0]) * 180 / Math.PI;
    var gShift = be - angCA; while (gShift > 180) gShift -= 360; while (gShift < -180) gShift += 360;
    var secs = [
      { cx: lerp(B[0], tx0), cy: lerp(B[1], ty0), a0: lerp(180 - be, 0), span: be, fill: 'style="fill:var(--a)" fill-opacity="' + lerp(0.55, 1).toFixed(2) + '"', lbl: be + '°' },
      { cx: lerp(C[0], tx0), cy: lerp(C[1], ty0), a0: angCA + gShift * t, span: ga, fill: 'fill="#d8dde6"', lbl: ga + '°' },
      { cx: lerp(A[0], tx0), cy: lerp(A[1], ty0), a0: lerp(0, be + ga), span: al, fill: 'style="fill:var(--af)"', lbl: al + '°' }
    ];
    secs.forEach(function(sc){
      o.push('<path d="' + bogenPath(sc.cx, sc.cy, rad, sc.a0, sc.a0 + sc.span) + '" ' + sc.fill + ' stroke="#222" stroke-width="1.1"/>');
      var m = (sc.a0 + sc.span / 2) * Math.PI / 180;
      o.push(tp(sc.cx + rad * 0.62 * Math.cos(m), sc.cy - rad * 0.62 * Math.sin(m) + 4, sc.lbl, { fs: 11.2 }));
    });
    if (t > 0.7){
      o.push('<circle cx="' + tx0 + '" cy="' + ty0 + '" r="3" fill="#222"/>');
      o.push(tx(tx0, ty0 + 18, 'gerade Linie = 180°', { fs: 12.5, acc: true }));
    }
    return svgBox(o, 6, 12, 198, 118, 'Winkelsumme im Dreieck');
  }
  if (opts.zusammen){
    var cx = 110, cy = 88, r = 56, a0 = 0;
    var items = [[be, 'style="fill:var(--a)"'], [ga, 'fill="#d8dde6"'], [al, 'style="fill:var(--af)"']];
    items.forEach(function(it){
      o.push('<path d="' + bogenPath(cx, cy, r, a0, a0 + it[0]) + '" ' + it[1] + ' stroke="#222" stroke-width="1.1"/>');
      var m = (a0 + it[0] / 2) * Math.PI / 180;
      o.push(tp(cx + r * 0.6 * Math.cos(m), cy - r * 0.6 * Math.sin(m) + 4, it[0] + '°', { fs: 11.5 }));
      a0 += it[0];
    });
    o.push('<line x1="' + (cx - r - 14) + '" y1="' + cy + '" x2="' + (cx + r + 14) + '" y2="' + cy + '" style="stroke:var(--mk)" stroke-width="2.2"/>');
    o.push('<circle cx="' + cx + '" cy="' + cy + '" r="3" fill="#222"/>');
    o.push(tx(cx, cy + 18, 'gerade Linie = 180°', { fs: 12.5, acc: true }));
    return svgBox(o, 26, 20, 194, 114, 'Winkel auf einer Geraden ergeben 180 Grad');
  }
  var c = 148;
  var bSide = c * Math.sin(be * Math.PI / 180) / Math.sin(ga * Math.PI / 180);
  var A = [24, 102], B = [24 + c, 102];
  var C = [24 + bSide * Math.cos(al * Math.PI / 180), 102 - bSide * Math.sin(al * Math.PI / 180)];
  var minY = Math.min(C[1], 16);
  if (C[1] < 14){
    var scale = 78 / (102 - C[1]);
    c *= scale; bSide *= scale;
    B = [24 + c, 102];
    C = [24 + bSide * Math.cos(al * Math.PI / 180), 102 - bSide * Math.sin(al * Math.PI / 180)];
  }
  var ry = 24;
  o.push('<path d="' + bogenPath(A[0], A[1], ry, 0, al) + '" style="fill:var(--af)" stroke="#222" stroke-width="1"/>');
  o.push('<path d="' + bogenPath(B[0], B[1], ry, 180 - be, 180) + '" style="fill:var(--a)" fill-opacity=".45" stroke="#222" stroke-width="1"/>');
  var angCA = Math.atan2(-(A[1] - C[1]), A[0] - C[0]) * 180 / Math.PI;
  var angCB = Math.atan2(-(B[1] - C[1]), B[0] - C[0]) * 180 / Math.PI;
  o.push('<path d="' + bogenPath(C[0], C[1], ry, angCA, angCB) + '" fill="' + (opts.gesucht ? '#fff' : '#d8dde6') + '" stroke="#222" stroke-width="1"/>');
  o.push('<polygon points="' + A[0] + ',' + A[1] + ' ' + B[0].toFixed(1) + ',' + B[1] + ' ' + C[0].toFixed(1) + ',' + C[1].toFixed(1) + '" fill="none" stroke="#222" stroke-width="1.8" stroke-linejoin="round"/>');
  o.push(tx(A[0] + 34, A[1] - 7, al + '°', { fs: 11.5 }));
  o.push(tx(B[0] - 34, B[1] - 7, be + '°', { fs: 11.5 }));
  o.push(tx(C[0], C[1] + 38, opts.gesucht ? '?' : ga + '°', { fs: opts.gesucht ? 14 : 11.5, w: 800, acc: !!opts.gesucht }));
  return svgBox(o, 6, C[1] - 12, B[0] + 20, 118, 'Dreieck mit den Winkeln ' + al + ', ' + be + ' und ' + ga + ' Grad');
}

/* ==================================================================
   6. Kreis: Umfang abrollen & Fläche r² (S. 14–15)
   ================================================================== */
function kreisSvg(dVal, opts){
  opts = opts || {};
  var mode = opts.mode || 'aufg'; // 'aufg' | 'rd' | 'abrollen' | 'flaeche'
  var einh = opts.einh || 'cm';
  var rVal = clean(dVal / 2);
  var o = [];
  if (mode === 'flaeche'){
    var R = 48, D = 96, cx = 56, cy = 62;
    o.push('<rect x="' + cx + '" y="' + (cy - R) + '" width="' + R + '" height="' + R + '" style="fill:var(--af)"/>');
    o.push('<rect x="' + (cx - R) + '" y="' + (cy - R) + '" width="' + D + '" height="' + D + '" fill="none" stroke="#888" stroke-width="1.2"/>');
    o.push('<line x1="' + cx + '" y1="' + (cy - R) + '" x2="' + cx + '" y2="' + (cy + R) + '" stroke="#888" stroke-width="1.2"/>');
    o.push('<line x1="' + (cx - R) + '" y1="' + cy + '" x2="' + (cx + R) + '" y2="' + cy + '" stroke="#888" stroke-width="1.2"/>');
    o.push('<circle cx="' + cx + '" cy="' + cy + '" r="' + R + '" style="fill:var(--a)" fill-opacity=".18" stroke="none"/>');
    o.push('<circle cx="' + cx + '" cy="' + cy + '" r="' + R + '" fill="none" style="stroke:var(--mk)" stroke-width="2.2"/>');
    o.push(tp(cx + R / 2, cy - R / 2 + 4, 'r · r', { fs: 12 }));
    o.push(tx(cx + R / 2, cy - R - 7, 'r = ' + fmt(rVal) + ' ' + einh, { fs: 11.5, acc: true }));
    o.push(tx(cx + R + 8, cy - R / 2 + 4, 'r', { fs: 12, anc: 'start', acc: true }));
    o.push(tx(cx + R + 16, cy + 12, '4 Quadrate r·r', { fs: 11.5, anc: 'start', col: '#555' }));
    o.push(tx(cx + R + 16, cy + 28, 'Kreis ≈ 3,14 · r · r', { fs: 12, anc: 'start', acc: true }));
    return svgBox(o, 2, 0, 240, 122, 'Kreis in 4 Quadraten r mal r');
  }
  if (mode === 'abrollen'){
    /* Rollen ohne Rutschen: Weg s · d heisst Drehung um 2 · s (Bogenmass), eine ganze Drehung bei s = 3,14.
       Der Rand ist «angemalt»: Was schon abgerollt ist, liegt als rote Strecke am Boden (Review 2026-12-07). */
    var schritt = opts.schritt != null ? opts.schritt : 3.14; // 0..3.14
    var Dc = 48, Rc = 24, xStart = 32, yBase = 66;
    var rollX = xStart + schritt * Dc, cyR = yBase - Rc;
    var dreh = 2 * schritt;                       // gedrehter Winkel (rad), im Uhrzeigersinn
    var aPunkt = Math.PI / 2 + dreh;              // Startpunkt (unten) dreht mit
    function rand(a){ return [rollX + Rc * Math.cos(a), cyR + Rc * Math.sin(a)]; }
    // Bodenlinie
    o.push('<line x1="' + xStart + '" y1="' + yBase + '" x2="' + (xStart + 3.14 * Dc).toFixed(1) + '" y2="' + yBase + '" stroke="#ccc" stroke-width="3"/>');
    if (schritt > 0){
      o.push('<line x1="' + xStart + '" y1="' + yBase + '" x2="' + rollX.toFixed(1) + '" y2="' + yBase + '" style="stroke:var(--mk)" stroke-width="3.6" stroke-linecap="round"/>');
    }
    for (var k = 0; k <= 3; k++){
      var tk = xStart + k * Dc;
      o.push('<line x1="' + tk + '" y1="' + (yBase - 6) + '" x2="' + tk + '" y2="' + (yBase + 6) + '" stroke="#222" stroke-width="1.3"/>');
      if (k < 3) o.push(tx(tk + Dc / 2, yBase + 18, (k + 1) + ' d', { fs: 11.5 }));
    }
    var tEnd = xStart + 3.14 * Dc;
    o.push('<line x1="' + tEnd.toFixed(1) + '" y1="' + (yBase - 6) + '" x2="' + tEnd.toFixed(1) + '" y2="' + (yBase + 6) + '" style="stroke:var(--mk)" stroke-width="1.8"/>');
    o.push(tx(tEnd, yBase + 18, '3,14 d', { fs: 11.5, acc: true }));
    // Kreis: Fläche und grauer Rand
    o.push('<circle cx="' + rollX.toFixed(1) + '" cy="' + cyR + '" r="' + Rc + '" style="fill:var(--af)" stroke="#bbb" stroke-width="2.2"/>');
    // Noch nicht abgerollter Rand (rot): vom Startpunkt im Uhrzeigersinn bis zum Auflagepunkt unten
    var rest = 2 * Math.PI - dreh;
    if (rest > 0.02){
      // in zwei Hälften, sonst fällt ein ganzer Kreis (Anfang = Ende) weg
      var p0 = rand(aPunkt), pm = rand(aPunkt + rest / 2), p1 = rand(Math.PI / 2 + 2 * Math.PI);
      o.push('<path d="M' + p0[0].toFixed(2) + ' ' + p0[1].toFixed(2) + ' A' + Rc + ' ' + Rc + ' 0 0 1 ' + pm[0].toFixed(2) + ' ' + pm[1].toFixed(2) +
             ' A' + Rc + ' ' + Rc + ' 0 0 1 ' + p1[0].toFixed(2) + ' ' + p1[1].toFixed(2) + '" fill="none" style="stroke:var(--mk)" stroke-width="2.6" stroke-linecap="round"/>');
    }
    // Durchmesser dreht mit (zeigt die Drehung)
    var q0 = rand(aPunkt), q1 = rand(aPunkt + Math.PI);
    o.push('<line x1="' + q0[0].toFixed(1) + '" y1="' + q0[1].toFixed(1) + '" x2="' + q1[0].toFixed(1) + '" y2="' + q1[1].toFixed(1) + '" stroke="#222" stroke-width="1.2" stroke-dasharray="3 2"/>');
    o.push('<circle cx="' + rollX.toFixed(1) + '" cy="' + cyR + '" r="1.8" fill="#222"/>');
    o.push('<circle cx="' + q0[0].toFixed(1) + '" cy="' + q0[1].toFixed(1) + '" r="4" style="fill:var(--mk)" stroke="#fff" stroke-width="1.2"/>');
    o.push(tx(rollX, yBase - Dc - 6, 'd = ' + fmt(dVal) + ' ' + einh, { fs: 11.5 }));
    return svgBox(o, 4, 4, 212, 92, 'Kreis abrollen ergibt Umfang 3,14 mal d');
  }
  // Standard / rd / aufg
  var R0 = 40, cx0 = 56, cy0 = 48;
  o.push('<circle cx="' + cx0 + '" cy="' + cy0 + '" r="' + R0 + '" style="fill:var(--af)" stroke="#222" stroke-width="1.8"/>');
  if (opts.showD !== false){
    o.push('<line x1="' + (cx0 - R0) + '" y1="' + cy0 + '" x2="' + (cx0 + R0) + '" y2="' + cy0 + '" stroke="#222" stroke-width="1.6" stroke-dasharray="4 3"/>');
    o.push(tp(cx0, cy0 + 18, 'd = ' + fmt(dVal) + ' ' + einh, { fs: 13.5, w: 800 }));
  }
  if (opts.showR || mode === 'rd'){
    var ax = cx0 + R0 * Math.cos(-0.65), ay = cy0 + R0 * Math.sin(-0.65);
    o.push('<line x1="' + cx0 + '" y1="' + cy0 + '" x2="' + ax.toFixed(1) + '" y2="' + ay.toFixed(1) + '" style="stroke:var(--mk)" stroke-width="2.4"/>');
    o.push(tp(cx0 + R0 * 0.55, cy0 - 14, 'r = ' + fmt(rVal) + ' ' + einh, { fs: 13.5, w: 800, acc: true }));
  }
  o.push('<circle cx="' + cx0 + '" cy="' + cy0 + '" r="3" fill="#222"/>');
  return svgBox(o, cx0 - R0 - 10, 4, cx0 + R0 + 36, 94, 'Kreis mit Masse');
}

/* ==================================================================
   7. Quader & Würfelnetz + Zylinder (S. 16–18)
   ================================================================== */
function obl(X, Y, Z, u){
  var c = Math.cos(Math.PI / 6) * 0.5, s = Math.sin(Math.PI / 6) * 0.5;
  return [(X + Y * c) * u, -(Z + Y * s) * u];
}

function wuerfel3d(o, X, Y, Z, u, fills, sw){
  function polyPts(pts){
    return pts.map(function(p){ var q = obl(p[0], p[1], p[2], u); return q[0].toFixed(1) + ',' + q[1].toFixed(1); }).join(' ');
  }
  var faces = [
    [[[X,Y,Z], [X+1,Y,Z], [X+1,Y,Z+1], [X,Y,Z+1]], fills[0]],
    [[[X,Y,Z+1], [X+1,Y,Z+1], [X+1,Y+1,Z+1], [X,Y+1,Z+1]], fills[1]],
    [[[X+1,Y,Z], [X+1,Y+1,Z], [X+1,Y+1,Z+1], [X+1,Y,Z+1]], fills[2]]
  ];
  faces.forEach(function(f){
    o.push('<polygon points="' + polyPts(f[0]) + '" ' + f[1] + ' stroke="#222" stroke-width="' + (sw || 1) + '" stroke-linejoin="round"/>');
  });
}

function quaderSvg(l, b, h, opts){
  opts = opts || {};
  var einh = opts.einh || 'dm';
  var mode = opts.mode || 'aufg'; // 'aufg' | 'schichten' | 'einfach'
  var lagen = opts.lagen != null ? Math.min(h, Math.max(1, opts.lagen)) : h;
  var u = Math.min(26, 130 / Math.max(l + b * 0.45, h + b * 0.25));
  var o = [];
  if (mode === 'einfach'){
    // Glatter Quader ohne Einzelwürfel (für grössere Zahlen im Trainer)
    var p = function(X, Y, Z){ return obl(X, Y, Z, u); };
    var pStr = function(pts){ return pts.map(function(pt){ var q = p(pt[0], pt[1], pt[2]); return q[0].toFixed(1) + ',' + q[1].toFixed(1); }).join(' '); };
    o.push('<polygon points="' + pStr([[0,0,0],[l,0,0],[l,0,h],[0,0,h]]) + '" style="fill:var(--af)" stroke="#222" stroke-width="1.4" stroke-linejoin="round"/>');
    o.push('<polygon points="' + pStr([[0,0,h],[l,0,h],[l,b,h],[0,b,h]]) + '" style="fill:var(--t)" stroke="#222" stroke-width="1.4" stroke-linejoin="round"/>');
    o.push('<polygon points="' + pStr([[l,0,0],[l,b,0],[l,b,h],[l,0,h]]) + '" style="fill:var(--am)" stroke="#222" stroke-width="1.4" stroke-linejoin="round"/>');
  } else {
    var F1 = ['style="fill:var(--af)"', 'style="fill:var(--t)"', 'style="fill:var(--am)"'];
    var F2 = ['fill="#fff"', 'fill="#f1f1f1"', 'fill="#d8d8d8"'];
    var dp = opts.dropProg != null ? Math.max(0, Math.min(1, opts.dropProg)) : 1;
    var zLift = (1 - dp) * 1.15;
    for (var Z = 0; Z < lagen; Z++){
      var isDropping = (dp < 1 && Z === lagen - 1);
      if (isDropping) o.push('<g opacity="' + (0.28 + 0.72 * dp).toFixed(2) + '">');
      for (var Y = b - 1; Y >= 0; Y--){
        for (var X = 0; X < l; X++){
          wuerfel3d(o, X, Y, Z + (isDropping ? zLift : 0), u, (mode === 'schichten' && Z % 2 === 1) ? F2 : F1, 0.9);
        }
      }
      if (isDropping) o.push('</g>');
    }
    if (lagen < h){
      var P = function(X, Y, Z){ return obl(X, Y, Z, u); };
      var segs = [[[0,0,h],[l,0,h]], [[0,0,lagen],[0,0,h]], [[l,0,lagen],[l,0,h]], [[l,0,h],[l,b,h]], [[l,b,lagen],[l,b,h]], [[0,0,h],[0,b,h]], [[0,b,h],[l,b,h]]];
      segs.forEach(function(sg){
        var a1 = P(sg[0][0], sg[0][1], sg[0][2]), a2 = P(sg[1][0], sg[1][1], sg[1][2]);
        o.push('<line x1="' + a1[0].toFixed(1) + '" y1="' + a1[1].toFixed(1) + '" x2="' + a2[0].toFixed(1) + '" y2="' + a2[1].toFixed(1) + '" stroke="#888" stroke-width="1.2" stroke-dasharray="4 3"/>');
      });
    }
  }
  var pL = obl(l / 2, 0, 0, u), pB = obl(l, b / 2, 0, u), pH = obl(0, 0, h / 2, u);
  o.push(tx(pL[0], pL[1] + 17, (opts.lLbl || l + ' ' + einh), { fs: 13.5, w: 800 }));
  o.push(tx(pB[0] + 6, pB[1] + 6, (opts.bLbl || b + ' ' + einh), { fs: 13.5, w: 800, anc: 'start' }));
  o.push(tx(pH[0] - 6, pH[1] + 4.5, (opts.hLbl || h + ' ' + einh), { fs: 13.5, w: 800, anc: 'end' }));
  var x0 = obl(0, 0, 0, u)[0] - 48, x1 = obl(l, b, 0, u)[0] + 50;
  var y0 = obl(0, b, h, u)[1] - (opts.dropProg != null ? u * 1.25 + 8 : 8), y1 = obl(0, 0, 0, u)[1] + 24;
  return svgBox(o, x0, y0, x1, y1, 'Quader ' + l + ' mal ' + b + ' mal ' + h);
}

function quaderNetzSvg(l, b, h, einh){
  einh = einh || 'dm';
  var u = Math.min(18, 180 / (2 * h + l), 150 / (2 * h + 2 * b));
  var faces = [
    [h, 0, l, h, l * h, 'fill="#fff"'],
    [0, h, h, b, h * b, 'fill="#f1f1f1"'],
    [h, h, l, b, l * b, 'style="fill:var(--af)"'],
    [h + l, h, h, b, h * b, 'fill="#f1f1f1"'],
    [h, h + b, l, h, l * h, 'fill="#fff"'],
    [h, h + b + h, l, b, l * b, 'style="fill:var(--af)"']
  ];
  var o = [];
  faces.forEach(function(fc){
    var x = fc[0] * u, y = fc[1] * u, w = fc[2] * u, hh = fc[3] * u;
    o.push('<rect x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + w.toFixed(1) + '" height="' + hh.toFixed(1) + '" ' + fc[5] + ' stroke="#222" stroke-width="1.3"/>');
    o.push(tp(x + w / 2, y + hh / 2 + 4, String(fc[4]), { fs: 11, w: 800 }));
  });
  var W = (2 * h + l) * u, H_ = (2 * h + 2 * b) * u;
  return svgBox(o, -6, -6, W + 6, H_ + 6, 'Quadernetz mit sechs Flächen in ' + einh + '²');
}

function zylinderSvg(rLbl, hLbl, opts){
  opts = opts || {};
  var mode = opts.mode || 'aufg'; // 'aufg' | 'stapel'
  var rx = 38, ry = 13, H_ = 74, cx = 64, top = 26, bot = top + H_;
  var o = [];
  var pf = pfeilDefs(); o.push(pf.defs);
  o.push('<path d="M' + (cx - rx) + ' ' + top + 'V' + bot + 'A' + rx + ' ' + ry + ' 0 0 0 ' + (cx + rx) + ' ' + bot + 'V' + top + '" fill="#fff" stroke="none"/>');
  o.push('<ellipse cx="' + cx + '" cy="' + bot + '" rx="' + rx + '" ry="' + ry + '" style="fill:var(--af)" stroke="#222" stroke-width="1.3"/>');
  if (mode === 'stapel'){
    for (var k = 1; k < 5; k++){
      var y = bot - H_ * k / 5;
      o.push('<path d="M' + (cx - rx) + ' ' + y.toFixed(1) + 'A' + rx + ' ' + ry + ' 0 0 0 ' + (cx + rx) + ' ' + y.toFixed(1) + '" fill="none" style="stroke:var(--mk)" stroke-width="1.2"/>');
    }
  }
  o.push('<path d="M' + (cx - rx) + ' ' + top + 'V' + bot + 'A' + rx + ' ' + ry + ' 0 0 0 ' + (cx + rx) + ' ' + bot + 'V' + top + '" fill="none" stroke="#222" stroke-width="1.6"/>');
  o.push('<path d="M' + (cx - rx) + ' ' + bot + 'A' + rx + ' ' + ry + ' 0 0 1 ' + (cx + rx) + ' ' + bot + '" fill="none" stroke="#222" stroke-width="1" stroke-dasharray="3 2"/>');
  o.push('<ellipse cx="' + cx + '" cy="' + top + '" rx="' + rx + '" ry="' + ry + '" fill="#fff" stroke="#222" stroke-width="1.5"/>');
  if (opts.dLbl){
    o.push('<line x1="' + (cx - rx) + '" y1="' + top + '" x2="' + (cx + rx) + '" y2="' + top + '" style="stroke:var(--mk)" stroke-width="2"/>');
    o.push(tx(cx, top - ry - 6, opts.dLbl, { fs: 13.5, w: 800, acc: true }));
  } else {
    o.push('<line x1="' + cx + '" y1="' + top + '" x2="' + (cx + rx) + '" y2="' + top + '" style="stroke:var(--mk)" stroke-width="2"/>');
    o.push(tx(cx + rx / 2, top - ry - 6, rLbl, { fs: 13.5, w: 800, acc: true }));
  }
  o.push('<circle cx="' + cx + '" cy="' + top + '" r="2.6" fill="#222"/>');
  var hx = cx + rx + 10;
  o.push('<line x1="' + hx + '" y1="' + (bot - 2) + '" x2="' + hx + '" y2="' + (top + 2) + '" style="stroke:var(--mk)" stroke-width="1.6" marker-end="url(#' + pf.id + ')"/>');
  o.push(tx(hx + 7, (top + bot) / 2 + 4.5, hLbl, { fs: 13.5, w: 800, anc: 'start', acc: true }));
  o.push(tp(cx, bot + 3, 'G', { fs: 12.5 }));
  return svgBox(o, 16, 0, 170, bot + ry + 10, 'Zylinder ' + (opts.dLbl || rLbl) + ' Höhe ' + hLbl);
}

/* ==================================================================
   8. Würfelgebäude, Ansichten & Würfelnetz-BFS (S. 19)
   ================================================================== */
function gebaeudeSvg(geb, mode){
  /* geb = { 'x,y': h } für x,y in 0..1 */
  mode = mode || 'kopf'; // 'kopf' | 'vorne' | 'rechts' | 'oben'
  var u = 22, o = [], pf = pfeilDefs(); o.push(pf.defs);
  var cubes = [];
  Object.keys(geb).forEach(function(k){
    var xy = k.split(',').map(Number), h = geb[k];
    for (var z = 0; z < h; z++) cubes.push([xy[0], xy[1], z]);
  });
  cubes.sort(function(a, b){ return (b[1] - a[1]) || (a[2] - b[2]) || (a[0] - b[0]); });
  cubes.forEach(function(c){
    var f = ['fill="#fff"', 'fill="#f1f1f1"', 'fill="#dcdcdc"'];
    if (mode === 'vorne') f[0] = 'style="fill:var(--af)"';
    if (mode === 'oben') f[1] = 'style="fill:var(--af)"';
    if (mode === 'rechts') f[2] = 'style="fill:var(--af)"';
    if (mode === 'kopf') f = ['style="fill:var(--af)"', 'style="fill:var(--t)"', 'style="fill:var(--am)"'];
    wuerfel3d(o, c[0], c[1], c[2], u, f, 1.1);
  });
  var pFront0 = obl(1, -2.5, 0.5, u), pFront1 = obl(1, -0.3, 0.5, u);
  var pRight = obl(2, 1, 0.5, u), pTop = obl(0.5, 1.5, 2, u);
  if (mode === 'kopf' || mode === 'vorne'){
    o.push('<line x1="' + pFront0[0].toFixed(1) + '" y1="' + pFront0[1].toFixed(1) + '" x2="' + pFront1[0].toFixed(1) + '" y2="' + pFront1[1].toFixed(1) + '" style="stroke:var(--mk)" stroke-width="1.8" marker-end="url(#' + pf.id + ')"/>');
    o.push(tx(pFront0[0] - 4, pFront0[1] + 12, 'vorne', { fs: 11, anc: 'end', acc: true }));
  }
  if (mode === 'kopf' || mode === 'rechts'){
    o.push('<line x1="' + (pRight[0] + 28).toFixed(1) + '" y1="' + pRight[1].toFixed(1) + '" x2="' + (pRight[0] + 8).toFixed(1) + '" y2="' + pRight[1].toFixed(1) + '" style="stroke:var(--mk)" stroke-width="1.8" marker-end="url(#' + pf.id + ')"/>');
    o.push(tx(pRight[0] + 30, pRight[1] - 6, 'rechts', { fs: 11, anc: 'start', acc: true }));
  }
  if (mode === 'kopf' || mode === 'oben'){
    o.push('<line x1="' + pTop[0].toFixed(1) + '" y1="' + (pTop[1] - 26).toFixed(1) + '" x2="' + pTop[0].toFixed(1) + '" y2="' + (pTop[1] - 8).toFixed(1) + '" style="stroke:var(--mk)" stroke-width="1.8" marker-end="url(#' + pf.id + ')"/>');
    o.push(tx(pTop[0], pTop[1] - 31, 'oben', { fs: 11, acc: true }));
  }
  // 2D-Ansicht rechts daneben berechnen
  if (mode !== 'kopf'){
    var gx = 104, gy = 16;
    var vorne = [0, 1].map(function(x){ return Math.max(geb[x + ',0'] || 0, geb[x + ',1'] || 0); });
    var rechts = [0, 1].map(function(y){ return Math.max(geb['0,' + y] || 0, geb['1,' + y] || 0); });
    var cells = [];
    if (mode === 'vorne'){
      vorne.forEach(function(hh, c){ for (var z = 0; z < hh; z++) cells.push([c, 2 - 1 - z]); });
    } else if (mode === 'rechts'){
      rechts.forEach(function(hh, c){ for (var z = 0; z < hh; z++) cells.push([c, 2 - 1 - z]); });
    } else {
      for (var y = 0; y < 2; y++) for (var x = 0; x < 2; x++) if (geb[x + ',' + y]) cells.push([x, 1 - y]);
      gy = -22;
    }
    cells.forEach(function(rc){
      o.push('<rect x="' + (gx + rc[0] * u) + '" y="' + (gy + rc[1] * u - 44) + '" width="' + u + '" height="' + u + '" style="fill:var(--af)" stroke="#222" stroke-width="1.3"/>');
    });
    o.push(tx(gx + u, 30, 'Ansicht ' + mode, { fs: 11.5, acc: true }));
  }
  return svgBox(o, -32, -88, mode === 'kopf' ? 136 : 168, 42, 'Würfelgebäude Ansicht ' + mode);
}

/* Exakte 3D-Faltprüfung für 6 Quadrate */
function isValidCubeNet(cells){
  /* cells: Array von [r, c] */
  if (cells.length !== 6) return { valid: false, connected: false, reason: 'Genau 6 Felder wählen (aktuell ' + cells.length + ').', overlaps: [] };
  var key = function(r, c){ return r + ',' + c; };
  var cset = {}; cells.forEach(function(rc){ cset[key(rc[0], rc[1])] = true; });
  var start = cells[0], visited = {}, q = [start];
  visited[key(start[0], start[1])] = { n: [0,0,1], u: [1,0,0], v: [0,1,0] };
  function neg(a){ return [-a[0], -a[1], -a[2]]; }
  while (q.length){
    var cur = q.shift(), r = cur[0], c = cur[1], st = visited[key(r, c)];
    var moves = [
      [0, 1, st.u, neg(st.n), st.v],
      [0, -1, neg(st.u), st.n, st.v],
      [1, 0, st.v, st.u, neg(st.n)],
      [-1, 0, neg(st.v), st.u, st.n]
    ];
    moves.forEach(function(m){
      var nr = r + m[0], nc = c + m[1], nk = key(nr, nc);
      if (cset[nk] && !visited[nk]){
        visited[nk] = { n: m[2], u: m[3], v: m[4] };
        q.push([nr, nc]);
      }
    });
  }
  var visKeys = Object.keys(visited);
  if (visKeys.length !== 6){
    return { valid: false, connected: false, reason: 'Alle 6 Felder müssen an Kanten zusammenhängen.', overlaps: [] };
  }
  var byNormal = {}, overlaps = [], faceMap = {};
  visKeys.forEach(function(k){
    var nk = visited[k].n.join(',');
    if (!byNormal[nk]) byNormal[nk] = [];
    byNormal[nk].push(k);
    faceMap[k] = nk;
  });
  Object.keys(byNormal).forEach(function(nk){
    if (byNormal[nk].length > 1) byNormal[nk].forEach(function(k){ overlaps.push(k); });
  });
  var valid = Object.keys(byNormal).length === 6;
  return {
    valid: valid,
    connected: true,
    faceMap: faceMap,
    overlaps: overlaps,
    reason: valid ? 'Gültiges Würfelnetz! Alle 6 Seiten schliessen sich lückenlos.' : 'Ungültig: Rot markierte Felder fallen auf dieselbe Würfelseite!'
  };
}

/* ==================================================================
   9. Ziffern-Blatt von unten
   ================================================================== */
function blatt(opts){
  var bg = document.createElement('div');
  bg.className = 'blatt-hg';
  var frisch = true;
  var val = opts.wert != null ? String(opts.wert).replace('.', ',') : '';
  var mitKomma = opts.komma !== false;
  var tHtml = ['1','2','3','4','5','6','7','8','9', mitKomma ? ',' : 'zur', '0', mitKomma ? 'zur' : 'ok']
    .map(function(k){
      if (k === 'zur') return '<button type="button" class="leise" data-k="zur" aria-label="Löschen">' + MB.ICON.back + '</button>';
      if (k === 'ok') return '<button type="button" class="ok" data-k="ok">OK</button>';
      if (k === ',') return '<button type="button" class="zeichen" data-k="," aria-label="Komma">,</button>';
      return '<button type="button" data-k="' + k + '">' + k + '</button>';
    }).join('');
  bg.innerHTML =
    '<div class="blatt" role="dialog" aria-modal="true" aria-label="' + opts.titel + '">' +
    ' <div class="bkopf"><span>' + opts.titel + '</span><button type="button" class="x" aria-label="Schliessen">' + MB.ICON.x + '</button></div>' +
    ' <div class="bwert frisch" id="bw">' + (val || '0') + '</div>' +
    ' <p class="bhin" id="bh">' + (opts.hinweis || '') + '</p>' +
    ' <div class="tasten">' + tHtml + '</div>' +
    (mitKomma ? '<div class="unter"><button type="button" class="btn prim voll" id="bok">Übernehmen</button></div>' : '') +
    '</div>';
  document.body.appendChild(bg);
  var bw = bg.querySelector('#bw'), bh = bg.querySelector('#bh');
  function zeichne(){ bw.textContent = val || '0'; bw.classList.toggle('frisch', frisch); bh.classList.remove('fehler'); }
  function zu(){ document.body.removeChild(bg); }
  function ok(){
    var n = Number((val || '0').replace(',', '.'));
    if (!Number.isFinite(n) || (opts.min != null && n < opts.min) || (opts.max != null && n > opts.max)){
      bh.classList.add('fehler');
      bh.textContent = 'Bitte zwischen ' + fmt(opts.min || 0) + ' und ' + fmt(opts.max || 9999) + ' wählen.';
      return;
    }
    zu();
    opts.onOk(n, val || '0');
  }
  function tipp(k){
    if (k === 'ok') return ok();
    if (k === 'zur'){ val = frisch ? '' : val.slice(0, -1); frisch = false; zeichne(); return; }
    if (frisch){ val = ''; frisch = false; }
    if (k === ','){ if (val.indexOf(',') < 0 && val.length < 6) val = (val || '0') + ','; zeichne(); return; }
    if (val.length < 7) val = (val === '0' ? '' : val) + k;
    zeichne();
  }
  bg.addEventListener('click', function(e){
    if (e.target === bg || e.target.closest('.x')) return zu();
    var b = e.target.closest('[data-k]'); if (b) tipp(b.dataset.k);
  });
  var bok = bg.querySelector('#bok');
  if (bok) bok.addEventListener('click', ok);
}

function kreisFlaecheAnimSvg(dVal, opts){
  opts = opts || {};
  var n = Math.max(8, opts.n || 16);
  if (n % 2 === 1) n += 1;
  var m = n / 2;
  var t = Math.max(0, Math.min(1, opts.t != null ? opts.t : 0));
  var ease = function(v){ return v < 0.5 ? 2 * v * v : 1 - Math.pow(-2 * v + 2, 2) / 2; };
  var pOpen = ease(Math.max(0, Math.min(1, t / 0.55)));
  var pJoin = ease(Math.max(0, Math.min(1, (t - 0.45) / 0.55)));
  var R = 48;
  var dA = 2 * Math.PI / n, h = dA / 2;
  var w = 2 * R * Math.sin(h), Hw = R * Math.cos(h);
  var cx = 148, cy = 78;
  var totalW = (m + 0.5) * w;
  var x0 = cx - totalW / 2 + 0.5 * w;
  var y0 = cy - Hw / 2;
  var o = [];
  if (t > 0.85){
    var opR = Math.min(1, (t - 0.85) / 0.15);
    o.push('<rect x="' + (x0 - 0.5 * w).toFixed(1) + '" y="' + y0.toFixed(1) + '" width="' + (m * w).toFixed(1) + '" height="' + Hw.toFixed(1) + '" fill="none" style="stroke:var(--mk)" stroke-width="1.6" stroke-dasharray="4 3" opacity="' + opR.toFixed(2) + '"/>');
  }
  function wedge(tipX, tipY, th, fill){
    var x1 = tipX + R * Math.cos(th - h), y1 = tipY + R * Math.sin(th - h);
    var x2 = tipX + R * Math.cos(th + h), y2 = tipY + R * Math.sin(th + h);
    var path = 'M ' + tipX.toFixed(1) + ' ' + tipY.toFixed(1) + ' L ' + x1.toFixed(1) + ' ' + y1.toFixed(1) +
               ' A ' + R + ' ' + R + ' 0 0 1 ' + x2.toFixed(1) + ' ' + y2.toFixed(1) + ' Z';
    o.push('<path d="' + path + '" ' + fill + ' stroke="#fff" stroke-width="1.1" stroke-linejoin="round"/>');
  }
  var gap = 16 * pOpen * (1 - pJoin);
  for (var i = 0; i < m; i++){
    var startThT = -Math.PI + (i + 0.5) * dA;
    var thT = startThT + (-Math.PI / 2 - startThT) * pOpen;
    var tipXT = cx + (x0 + i * w - cx) * pOpen;
    var tipYT = cy + (y0 + Hw - gap - cy) * pOpen;
    wedge(tipXT, tipYT, thT, i % 2 === 0 ? 'style="fill:var(--af)"' : 'fill="#6a95cb"');
  }
  for (var j = 0; j < m; j++){
    var startThB = Math.PI - (j + 0.5) * dA;
    var thB = startThB + (Math.PI / 2 - startThB) * pOpen;
    var tipXB = cx + (x0 + (j + 0.5) * w - cx) * pOpen;
    var tipYB = cy + (y0 + gap - cy) * pOpen;
    wedge(tipXB, tipYB, thB, j % 2 === 0 ? 'fill="#f1cfb8"' : 'fill="#e5b393"');
  }
  var rVal = dVal / 2;
  var uHalf = clean(Math.round(3.14 * rVal * 100) / 100);
  if (t < 0.25){
    var opC = 1 - t / 0.25;
    o.push('<line x1="' + cx + '" y1="' + cy + '" x2="' + (cx + R) + '" y2="' + cy + '" style="stroke:var(--mk)" stroke-width="2" opacity="' + opC.toFixed(2) + '"/>');
    o.push(tx(cx + R / 2, cy - 6, 'r = ' + fmt(rVal) + ' cm', { fs: 12, acc: true }));
  }
  if (t > 0.78){
    var opL = Math.min(1, (t - 0.78) / 0.22);
    o.push('<g opacity="' + opL.toFixed(2) + '">');
    o.push(tx(cx, y0 + Hw + 18, 'halber Umfang ≈ 3,14 · r = ' + fmt(uHalf) + ' cm', { fs: 12.5, w: 800, acc: true }));
    o.push(tx(x0 + (m + 0.5) * w + 6, y0 + Hw / 2 + 4, 'r = ' + fmt(rVal), { fs: 12, w: 800, anc: 'start', kobalt: true }));
    o.push('</g>');
  }
  return svgBox(o, 18, 12, 290, 152, 'Kreisfläche in ' + n + ' Tortenstücke zerlegt');
}

function pythagorasDissectSvg(a, b, c, opts){
  opts = opts || {};
  var t = Math.max(0, Math.min(1, opts.t != null ? opts.t : 0));
  var ease = function(v){ return v < 0.5 ? 2 * v * v : 1 - Math.pow(-2 * v + 2, 2) / 2; };
  var pMove = ease(Math.max(0, Math.min(1, (t - 0.08) / 0.92)));
  var u = Math.min(18, 125 / (a + b));
  function P(X, Y){ return [X * u, -Y * u]; }
  function clipPoly(poly, px, py, nx, ny){
    var out = [], len = poly.length;
    for (var i = 0; i < len; i++){
      var pA = poly[i], pB = poly[(i + 1) % len];
      var da = (pA[0] - px) * nx + (pA[1] - py) * ny;
      var db = (pB[0] - px) * nx + (pB[1] - py) * ny;
      if (da >= -1e-7){
        out.push(pA);
        if (db < -1e-7){
          var fr = da / (da - db);
          out.push([pA[0] + fr * (pB[0] - pA[0]), pA[1] + fr * (pB[1] - pA[1])]);
        }
      } else if (db >= -1e-7){
        var fr2 = da / (da - db);
        out.push([pA[0] + fr2 * (pB[0] - pA[0]), pA[1] + fr2 * (pB[1] - pA[1])]);
      }
    }
    return out;
  }
  function polyStr(pts, dx, dy){
    return pts.map(function(pt){ var q = P(pt[0] + dx, pt[1] + dy); return q[0].toFixed(1) + ',' + q[1].toFixed(1); }).join(' ');
  }
  var o = [];
  o.push('<polygon points="' + polyStr([[0,0],[a,0],[a,-a],[0,-a]], 0, 0) + '" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1.1"/>');
  o.push('<polygon points="' + polyStr([[0,0],[0,b],[-b,b],[-b,0]], 0, 0) + '" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1.1"/>');
  o.push('<polygon points="' + polyStr([[a,0],[0,b],[b,a+b],[a+b,a]], 0, 0) + '" fill="#f8fafc" style="stroke:var(--mk)" stroke-width="1.6" stroke-dasharray="5 3"/>');

  var e1x = -a / c, e1y = b / c;
  var e2x = b / c, e2y = a / c;
  var MbX = -b / 2, MbY = b / 2;
  var sqB = [[-b, 0], [0, 0], [0, b], [-b, b]];
  var corners = [[a, 0, 1, 1], [0, b, -1, 1], [b, a + b, -1, -1], [a + b, a, 1, -1]];
  var bCols = ['#b8cce6', '#9ab8df', '#d0dff2', '#7da3d5'];
  corners.forEach(function(cn, idx){
    var pl = clipPoly(sqB, MbX, MbY, cn[2] * e1x, cn[2] * e1y);
    pl = clipPoly(pl, MbX, MbY, cn[3] * e2x, cn[3] * e2y);
    var dx = (cn[0] - MbX) * pMove, dy = (cn[1] - MbY) * pMove;
    o.push('<polygon points="' + polyStr(pl, dx, dy) + '" fill="' + bCols[idx] + '" stroke="#334155" stroke-width="1.2" stroke-linejoin="round"/>');
  });

  var sqA = [[0, 0], [a, 0], [a, -a], [0, -a]];
  var adx = (b / 2) * pMove, ady = (a + b / 2) * pMove;
  o.push('<polygon points="' + polyStr(sqA, adx, ady) + '" fill="#f3d8c4" stroke="#334155" stroke-width="1.2" stroke-linejoin="round"/>');

  var pO = P(0, 0), pA = P(a, 0), pB = P(0, b);
  o.push('<polygon points="' + pO[0].toFixed(1) + ',' + pO[1].toFixed(1) + ' ' + pA[0].toFixed(1) + ',' + pA[1].toFixed(1) + ' ' + pB[0].toFixed(1) + ',' + pB[1].toFixed(1) + '" fill="#fff" stroke="#222" stroke-width="1.7" stroke-linejoin="round"/>');
  o.push('<line x1="' + pA[0].toFixed(1) + '" y1="' + pA[1].toFixed(1) + '" x2="' + pB[0].toFixed(1) + '" y2="' + pB[1].toFixed(1) + '" style="stroke:var(--mk)" stroke-width="2.6"/>');
  o.push(ra(pO[0], pO[1], 1, 0, 0, -1, Math.min(9, u * 0.6)));

  if (t < 0.25){
    var lpA = P(a / 2, -a / 2), lpB = P(-b / 2, b / 2);
    o.push(tp(lpA[0], lpA[1] + 4.5, fmt(clean(a * a)), { fs: 13, w: 800 }));
    o.push(tp(lpB[0], lpB[1] + 4.5, fmt(clean(b * b)), { fs: 13, w: 800 }));
  }
  if (t > 0.78){
    var lpC = P((a + b) / 2, (a + b) / 2);
    o.push(tp(lpC[0], lpC[1] + 4.5, fmt(clean(c * c)), { fs: 14, w: 800, acc: true }));
  }
  return svgBox(o, -b * u - 10, -(a + b) * u - 10, (a + b) * u + 10, a * u + 10, 'Pythagoras Zerlegung');
}

function cubeNetFoldSvg(cells, angleDeg, opts){
  opts = opts || {};
  if (!cells || !cells.length) return svgBox([], 0, 0, 120, 90, 'Leeres Netz');
  var ang = Math.max(0, Math.min(90, angleDeg != null ? angleDeg : 90)) * Math.PI / 180;
  var yaw = (opts.yaw != null ? opts.yaw : -34) * Math.PI / 180;
  var pitch = (opts.pitch != null ? opts.pitch : 28) * Math.PI / 180;
  var map = {};
  cells.forEach(function(rc, i){ map[rc[0] + ',' + rc[1]] = { r: rc[0], c: rc[1], idx: i }; });
  var rootIdx = 0, bestScore = -1, sr = 0, sc_ = 0;
  cells.forEach(function(rc){ sr += rc[0]; sc_ += rc[1]; });
  var mr = sr / cells.length, mc = sc_ / cells.length;
  cells.forEach(function(rc, i){
    var deg = [[1,0],[-1,0],[0,1],[0,-1]].reduce(function(acc, d){ return acc + (map[(rc[0]+d[0])+','+(rc[1]+d[1])] ? 1 : 0); }, 0);
    var dist = Math.hypot(rc[0] - mr, rc[1] - mc);
    var score = deg * 10 - dist;
    if (score > bestScore){ bestScore = score; rootIdx = i; }
  });
  var add = function(a, b, s){ return [a[0] + b[0] * (s != null ? s : 1), a[1] + b[1] * (s != null ? s : 1), a[2] + b[2] * (s != null ? s : 1)]; };
  var frames = new Array(cells.length);
  var visited = {};
  var rc0 = cells[rootIdx];
  frames[rootIdx] = { C: [0, 0, 0], u: [1, 0, 0], v: [0, 1, 0], n: [0, 0, 1], r: rc0[0], c: rc0[1], idx: rootIdx };
  visited[rc0[0] + ',' + rc0[1]] = true;
  var q = [rootIdx];
  while (q.length){
    var pid = q.shift();
    var p = frames[pid];
    [[0,1],[0,-1],[-1,0],[1,0]].forEach(function(d){
      var nr = p.r + d[0], nc = p.c + d[1], key = nr + ',' + nc;
      var nb = map[key];
      if (!nb || visited[key]) return;
      visited[key] = true;
      var dr = d[0], dc = d[1];
      var step = dc !== 0 ? [p.u[0] * dc, p.u[1] * dc, p.u[2] * dc] : [p.v[0] * (-dr), p.v[1] * (-dr), p.v[2] * (-dr)];
      var cosA = Math.cos(ang), sinA = Math.sin(ang);
      var cStep = [step[0]*cosA + p.n[0]*sinA, step[1]*cosA + p.n[1]*sinA, step[2]*cosA + p.n[2]*sinA];
      var cn    = [-step[0]*sinA + p.n[0]*cosA, -step[1]*sinA + p.n[1]*cosA, -step[2]*sinA + p.n[2]*cosA];
      var cu = dc !== 0 ? [cStep[0]*dc, cStep[1]*dc, cStep[2]*dc] : p.u;
      var cv = dr !== 0 ? [cStep[0]*(-dr), cStep[1]*(-dr), cStep[2]*(-dr)] : p.v;
      var H_ = add(p.C, step, 0.5);
      var cC = add(H_, cStep, 0.5);
      frames[nb.idx] = { C: cC, u: cu, v: cv, n: cn, r: nr, c: nc, idx: nb.idx };
      q.push(nb.idx);
    });
  }
  var collided = {}, hasCol = false;
  if (ang > 0.44){
    for (var i = 0; i < frames.length; i++){
      for (var j = i + 1; j < frames.length; j++){
        if (!frames[i] || !frames[j]) continue;
        var distC = Math.hypot(frames[i].C[0] - frames[j].C[0], frames[i].C[1] - frames[j].C[1], frames[i].C[2] - frames[j].C[2]);
        if (distC < 0.25){ collided[i] = true; collided[j] = true; hasCol = true; }
      }
    }
  }
  var cY = Math.cos(yaw), sY = Math.sin(yaw), cP = Math.cos(pitch), sP = Math.sin(pitch);
  var cxMid = 0, cyMid = 0, czMid = 0, cnt = 0;
  frames.forEach(function(f){ if (f){ cxMid += f.C[0]; cyMid += f.C[1]; czMid += f.C[2]; cnt++; } });
  if (cnt){ cxMid /= cnt; cyMid /= cnt; czMid /= cnt; }
  var scale = cnt > 0 ? Math.min(48, 175 / Math.max(3.6, cnt > 1 ? 4.2 : 2)) : 44;
  function proj(pt){
    var x = pt[0] - cxMid, y = pt[1] - cyMid, z = pt[2] - czMid;
    var x1 = x * cY - y * sY, y1 = x * sY + y * cY;
    var sy = -(z * cP - y1 * sP);
    var depth = y1 * cP + z * sP;
    return [x1 * scale, sy * scale, depth];
  }
  var faces = [];
  var pairFill = { p1: '#7da3d5', p2: '#b8cce6', p3: '#dce7f5' };
  frames.forEach(function(f){
    if (!f) return;
    var corners = [
      add(add(f.C, f.u, -0.5), f.v, 0.5),
      add(add(f.C, f.u, 0.5), f.v, 0.5),
      add(add(f.C, f.u, 0.5), f.v, -0.5),
      add(add(f.C, f.u, -0.5), f.v, -0.5)
    ].map(proj);
    var cp = proj(f.C);
    var cls = opts.pairCls && opts.pairCls[f.idx] ? opts.pairCls[f.idx] : '';
    var fill = collided[f.idx] ? '#fca5a5' : (pairFill[cls] || 'var(--af)');
    var st = collided[f.idx] ? 'stroke="#dc2626" stroke-width="2.2"' : 'stroke="#222" stroke-width="1.4"';
    faces.push({ pts: corners, c2d: cp, depth: cp[2], fill: fill, st: st, num: f.idx + 1, col: !!collided[f.idx] });
  });
  faces.sort(function(f1, f2){ return (f2.depth - f1.depth) || ((f1.col ? 1 : 0) - (f2.col ? 1 : 0)); });
  var minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
  var o = [];
  faces.forEach(function(fc){
    var pstr = fc.pts.map(function(pt){
      if (pt[0] < minX) minX = pt[0]; if (pt[0] > maxX) maxX = pt[0];
      if (pt[1] < minY) minY = pt[1]; if (pt[1] > maxY) maxY = pt[1];
      return pt[0].toFixed(1) + ',' + pt[1].toFixed(1);
    }).join(' ');
    var fop = hasCol ? (fc.col ? '0.86' : '0.68') : (ang > 0.3 ? '0.92' : '1');
    o.push('<polygon points="' + pstr + '" fill="' + fc.fill + '" fill-opacity="' + fop + '" ' + fc.st + ' stroke-linejoin="round"/>');
    o.push(tp(fc.c2d[0], fc.c2d[1] + 4, String(fc.num), { fs: 12.5, w: 800, acc: fc.col }));
  });
  if (minX === Infinity){ minX = -60; maxX = 60; minY = -60; maxY = 60; }
  var padW = Math.max(0, (190 - (maxX - minX)) / 2), padH = Math.max(0, (145 - (maxY - minY)) / 2);
  return svgBox(o, minX - 18 - padW, minY - 16 - padH, maxX + 18 + padW, maxY + 16 + padH, 'Würfelnetz gefaltet ' + Math.round(angleDeg || 0) + ' Grad');
}

MB.d8 = {
  clean: clean, fmt: fmt, tok: tok, wort: wort, H: H, shuffle: shuffle, blatt: blatt,
  ra: ra, tp: tp, tx: tx, bogenPath: bogenPath,
  rechteckSvg: rechteckSvg, lFormSvg: lFormSvg, aussparungSvg: aussparungSvg,
  dreieckSvg: dreieckSvg, pythagorasSvg: pythagorasSvg, pythagorasDissectSvg: pythagorasDissectSvg,
  winkelSvg: winkelSvg, dreieckWinkelSvg: dreieckWinkelSvg,
  kreisSvg: kreisSvg, kreisFlaecheAnimSvg: kreisFlaecheAnimSvg,
  quaderSvg: quaderSvg, quaderNetzSvg: quaderNetzSvg, cubeNetFoldSvg: cubeNetFoldSvg,
  zylinderSvg: zylinderSvg, gebaeudeSvg: gebaeudeSvg, isValidCubeNet: isValidCubeNet
};
})();
