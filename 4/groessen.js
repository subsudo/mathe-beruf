/* Gemeinsame Bildmodelle und Helfer für Dossier 4 «Grössen».
   Verwendet dieselben Modelle wie werkzeuge/d4_visual.py: Einheitenleiste, Komma-Schieber,
   Messbecher, Zerlege-Quadrat, 1000er-Würfel, Zeitstrahl, Massstab-Streifen. */
(function(){
'use strict';
var MB = window.MB;
var idSeq = 1;
function clean(n){ return Math.round(n * 1e6) / 1e6; }
function fmt(n){ return MB.fmt(clean(n)); }
function tok(n){ var c = clean(n); return { html: MB.z(c), text: MB.fmt(c) }; }
function wort(t){ return { html: '<span class="wort">' + t + '</span>', text: t }; }
function H(html, text){ return { html: html, text: text || html.replace(/<[^>]+>/g, '') }; }
function uz(min){ var m = ((Math.round(min) % 1440) + 1440) % 1440; return Math.floor(m / 60) + '.' + ('0' + (m % 60)).slice(-2); }
function dauer(min){ var h = Math.floor(min / 60), m = min % 60; if (h && m) return h + ' h ' + m + ' min'; return h ? h + ' h' : m + ' min'; }

function marker(){
  var i = idSeq++;
  return {
    id: i,
    defs: '<defs>' +
      '<marker id="da' + i + '" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 .5L10 5L0 9.5z" style="fill:var(--a)"/></marker>' +
      '<marker id="dg' + i + '" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 .5L10 5L0 9.5z" fill="#666"/></marker>' +
      '<marker id="dk' + i + '" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 .5L10 5L0 9.5z" style="fill:var(--a)"/></marker>' +
      '</defs>'
  };
}

/* 1. Einheitenleiste (entspricht d4_visual.leiste) */
function leisteSvg(einh, faktoren, opts){
  opts = opts || {};
  var n = einh.length, m = marker();
  var maxLen = Math.max.apply(null, einh.map(function(e){ return e.length; }));
  var bw = maxLen > 3 ? 52 : (maxLen > 2 ? 44 : 38);
  var W = Math.max(332, n * (bw + 24));
  var gap = (W - 12 - n * bw) / (n - 1);
  var x0 = 6, yb = 42, hb = 24;
  var von = opts.von != null ? opts.von : -1;
  var bis = opts.bis != null ? opts.bis : -1;
  var step = opts.step != null ? opts.step : 99;
  var dir = bis >= 0 && von >= 0 ? (bis > von ? 1 : bis < von ? -1 : 0) : 0;
  var o = [m.defs];

  for (var k = 0; k < n; k++){
    var x = x0 + k * (bw + gap);
    var aktiv = false;
    if (dir === 1 && k >= von && k <= Math.min(bis, von + step)) aktiv = true;
    else if (dir === -1 && k <= von && k >= Math.max(bis, von - step)) aktiv = true;
    else if (opts.hervor && opts.hervor.indexOf(einh[k]) >= 0) aktiv = true;
    var fill = aktiv ? 'style="fill:var(--af);stroke:var(--a)" stroke-width="1.6"' : 'fill="#d8d8d8" stroke="#bbb" stroke-width="1"';
    o.push('<rect x="' + x.toFixed(1) + '" y="' + yb + '" width="' + bw + '" height="' + hb + '" rx="4" ' + fill + '/>');
    o.push('<text x="' + (x + bw / 2).toFixed(1) + '" y="' + (yb + 16.5) + '" text-anchor="middle" font-size="13" font-weight="800" fill="#111">' + einh[k] + '</text>');
    if (opts.namen && opts.namen[k]){
      o.push('<text x="' + (x + bw / 2).toFixed(1) + '" y="' + (yb + hb + 39) + '" text-anchor="middle" font-size="9" font-weight="600" fill="#555">' + opts.namen[k] + '</text>');
    }
  }
  for (var j = 0; j < faktoren.length; j++){
    var x1 = x0 + j * (bw + gap) + bw * .56;
    var x2 = x0 + (j + 1) * (bw + gap) + bw * .44;
    var xm = (x1 + x2) / 2, yo = yb - 5, yu = yb + hb + 5;
    var hitOben = dir === 1 && j >= von && j < Math.min(bis, von + step);
    var hitUnten = dir === -1 && j < von && j >= Math.max(bis, von - step);
    var f = faktoren[j];
    o.push('<path d="M' + x1.toFixed(1) + ' ' + yo + ' Q' + xm.toFixed(1) + ' ' + (yo - 24) + ' ' + x2.toFixed(1) + ' ' + yo + '" fill="none" style="stroke:var(--a)" stroke-width="' + (hitOben ? 2.6 : 1.5) + '" opacity="' + (dir === -1 ? .32 : 1) + '" marker-end="url(#da' + m.id + ')"/>');
    o.push('<text x="' + xm.toFixed(1) + '" y="' + (yo - 16) + '" text-anchor="middle" font-size="' + (hitOben ? 13 : 11.5) + '" font-weight="800" style="fill:var(--a)" opacity="' + (dir === -1 ? .35 : 1) + '">· ' + MB.fmt(f) + '</text>');
    o.push('<path d="M' + x2.toFixed(1) + ' ' + yu + ' Q' + xm.toFixed(1) + ' ' + (yu + 24) + ' ' + x1.toFixed(1) + ' ' + yu + '" fill="none" stroke="' + (hitUnten ? '#111' : '#666') + '" stroke-width="' + (hitUnten ? 2.5 : 1.4) + '" opacity="' + (dir === 1 ? .32 : 1) + '" marker-end="url(#dg' + m.id + ')"/>');
    o.push('<text x="' + xm.toFixed(1) + '" y="' + (yu + 24) + '" text-anchor="middle" font-size="' + (hitUnten ? 12.5 : 11) + '" font-weight="700" fill="' + (hitUnten ? '#111' : '#666') + '" opacity="' + (dir === 1 ? .35 : 1) + '">: ' + MB.fmt(f) + '</text>');
  }
  var H = yb + hb + (opts.namen ? 46 : 36);
  return '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Einheitenleiste: nach rechts mal, nach links geteilt">' + o.join('') + '</svg>';
}

/* 2. Komma-Schieber (entspricht d4_visual.komma_bild) */
function kommaPath(x, y, fill){
  return '<path d="M' + (x - 3.2).toFixed(1) + ' ' + y.toFixed(1) + ' a3.2 3.2 0 1 1 6.4 0 c0 4.2 -2.4 7.6 -6.2 9.2 l-0.9 -1.6 c2 -1.2 3.2 -2.8 3.4 -4.6 a3.2 3.2 0 0 1 -2.7 -3 z" ' + fill + ' stroke="#fff" stroke-width="1.6" paint-order="stroke"/>';
}
function kommaSvg(ziffern, kommaPos, schritteGesamt, stepShown){
  /* ziffern: Ziffern ohne Komma ('235'), kommaPos: Stellen vor Komma (1 bei 2,35),
     schritteGesamt: +k rechts / -k links, stepShown: wie viele Sprünge angezeigt werden (0..|k|) */
  if (stepShown == null) stepShown = Math.abs(schritteGesamt);
  var dir = schritteGesamt >= 0 ? 1 : -1;
  var kAkt = dir * Math.min(stepShown, Math.abs(schritteGesamt));
  var minPos = Math.min(kommaPos, kommaPos + schritteGesamt);
  var maxPos = Math.max(kommaPos, kommaPos + schritteGesamt);
  var vorne = Math.max(0, 1 - minPos);
  var hinten = Math.max(0, maxPos - ziffern.length);
  var alle = new Array(vorne + 1).join('0') + ziffern + new Array(hinten + 1).join('0');
  var kAlt = kommaPos + vorne;
  var kNeu = kAlt + kAkt;
  var cw = 26, ch = 30, m = marker();
  var W = Math.max(220, alle.length * cw + 24);
  var x0 = (W - alle.length * cw) / 2, y0 = 12;
  var o = [m.defs];
  for (var j = 0; j < alle.length; j++){
    var x = x0 + j * cw;
    var istVor = j < vorne, istHinten = j >= vorne + ziffern.length;
    var sichtbar = true;
    if (istVor && j < kNeu - 1) sichtbar = true;
    var filled = (istVor || istHinten);
    var aktivFeld = filled && ((istVor && j >= kNeu - 1) || (istHinten && j < kNeu));
    var st = aktivFeld ? 'style="fill:var(--af);stroke:var(--a)"' : filled ? 'fill="#f4f4f4" stroke="#bbb"' : 'fill="#fff" stroke="#333"';
    o.push('<rect x="' + x.toFixed(1) + '" y="' + y0 + '" width="' + cw + '" height="' + ch + '" rx="3" ' + st + ' stroke-width="1.2"/>');
    var ztxt = (!filled || aktivFeld || kAkt === 0 && !filled) ? alle[j] : '';
    if (!filled || aktivFeld) o.push('<text x="' + (x + cw / 2).toFixed(1) + '" y="' + (y0 + ch / 2 + 5) + '" text-anchor="middle" font-size="16" font-weight="700" fill="#111">' + alle[j] + '</text>');
  }
  var yk = y0 + ch - 3.5;
  o.push(kommaPath(x0 + kAlt * cw, yk, 'fill="#9a9a9a"'));
  if (kAkt !== 0 && kNeu < alle.length) o.push(kommaPath(x0 + kNeu * cw, yk, 'style="fill:var(--a)"'));
  var yp = y0 + ch + 11;
  for (var s = 0; s < Math.abs(kAkt); s++){
    var a = x0 + (kAlt + dir * s) * cw, b = a + dir * cw;
    o.push('<path d="M' + (a + dir * 2.5).toFixed(1) + ' ' + yp + ' Q' + ((a + b) / 2).toFixed(1) + ' ' + (yp + 16) + ' ' + (b - dir * 2.5).toFixed(1) + ' ' + yp + '" fill="none" style="stroke:var(--a)" stroke-width="1.7" marker-end="url(#da' + m.id + ')"/>');
  }
  var H = yp + 22;
  return '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Stellenwert-Kästchen: Komma springt">' + o.join('') + '</svg>';
}

/* 3. Zeitstrahl (entspricht d4_visual.zeitstrahl) */
function zeitstrahlSvg(punkte, stepShown){
  if (stepShown == null) stepShown = punkte.length - 1;
  var m = marker(), W = 330, H = 84, y = 60, n = punkte.length;
  var xs = [];
  for (var k = 0; k < n; k++) xs.push(24 + k * (W - 48) / Math.max(1, n - 1));
  var o = [m.defs, '<line x1="10" y1="' + y + '" x2="' + (W - 10) + '" y2="' + y + '" stroke="#333" stroke-width="1.6"/>'];
  for (var i = 0; i < n; i++){
    if (i > stepShown && i !== n - 1 && i !== 0) continue;
    var fest = (i === 0 || i === n - 1);
    o.push('<line x1="' + xs[i].toFixed(1) + '" y1="' + (y - 5) + '" x2="' + xs[i].toFixed(1) + '" y2="' + (y + 5) + '" stroke="#333" stroke-width="' + (fest ? 1.8 : 1.1) + '"/>');
    o.push('<text x="' + xs[i].toFixed(1) + '" y="' + (y + 18) + '" text-anchor="middle" font-size="12" font-weight="' + (fest ? 800 : 600) + '" fill="#111">' + uz(punkte[i]) + '</text>');
  }
  for (var s = 0; s < Math.min(stepShown, n - 1); s++){
    var xa = xs[s], xb = xs[s + 1], y0 = y - 8, hh = Math.min(34, 14 + (xb - xa) * .18);
    o.push('<path d="M' + (xa + 4).toFixed(1) + ' ' + y0 + ' Q' + ((xa + xb) / 2).toFixed(1) + ' ' + (y0 - hh * 1.9).toFixed(1) + ' ' + (xb - 4).toFixed(1) + ' ' + y0 + '" fill="none" style="stroke:var(--a)" stroke-width="2" marker-end="url(#da' + m.id + ')"/>');
    o.push('<text x="' + ((xa + xb) / 2).toFixed(1) + '" y="' + (y0 - hh - 4).toFixed(1) + '" text-anchor="middle" font-size="12" font-weight="800" style="fill:var(--a)">+ ' + dauer(punkte[s + 1] - punkte[s]) + '</text>');
  }
  return '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Zeitstrahl mit Sprüngen">' + o.join('') + '</svg>';
}

/* 4. Messbecher 1 Liter (10 dl, interaktiv klickbar mit data-dl) */
function becherSvg(dl, opts){
  opts = opts || {};
  var W = 230, H = 192, x0 = 54, y0 = 14, bw = 96, bh = 162;
  var fillH = bh * Math.max(0, Math.min(10, dl)) / 10;
  var o = [
    '<rect x="' + x0 + '" y="' + (y0 + bh - fillH).toFixed(1) + '" width="' + bw + '" height="' + fillH.toFixed(1) + '" style="fill:var(--af);transition:y .25s,height .25s"/>',
    '<path d="M' + x0 + ' ' + y0 + ' L' + x0 + ' ' + (y0 + bh) + ' L' + (x0 + bw) + ' ' + (y0 + bh) + ' L' + (x0 + bw) + ' ' + y0 + '" fill="none" stroke="#222" stroke-width="2.2" stroke-linejoin="round"/>',
    '<path d="M' + (x0 + bw) + ' ' + (y0 + bh * .18).toFixed(1) + ' q34 0 34 ' + (bh * .28).toFixed(1) + ' q0 ' + (bh * .28).toFixed(1) + ' -34 ' + (bh * .28).toFixed(1) + '" fill="none" stroke="#222" stroke-width="2.2"/>'
  ];
  for (var d = 1; d <= 10; d++){
    var y = y0 + bh - bh * d / 10;
    var L = (d === 10 || d === 5) ? 38 : 20;
    o.push('<line x1="' + x0 + '" y1="' + y.toFixed(1) + '" x2="' + (x0 + L) + '" y2="' + y.toFixed(1) + '" stroke="#222" stroke-width="' + (d % 5 === 0 ? 1.5 : 1) + '"/>');
    var lbl = d === 10 ? '1 l (10 dl)' : d + ' dl';
    o.push('<text x="' + (x0 + 44) + '" y="' + (y + 4).toFixed(1) + '" font-size="' + (d % 5 === 0 ? 11.5 : 10) + '" font-weight="' + (d === dl ? 800 : 600) + '" fill="' + (d === dl ? 'var(--a-dunkel)' : '#444') + '">' + lbl + '</text>');
    if (opts.klickbar){
      o.push('<rect data-dl="' + d + '" x="' + (x0 - 8) + '" y="' + (y - bh / 20).toFixed(1) + '" width="' + (bw + 66) + '" height="' + (bh / 10).toFixed(1) + '" fill="transparent" style="cursor:pointer"/>');
    }
  }
  return '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Messbecher 1 Liter gefüllt bis ' + MB.fmt(dl) + ' Deziliter">' + o.join('') + '</svg>';
}

/* 5. Quadrat 10×10 (Flächen: 1 dm² = 100 cm² oder 1 m² = 100 dm²) */
function quadratSvg(filledCount, opts){
  opts = opts || {};
  var W = 252, H = 224, s = 18.6, x0 = 42, y0 = 14, n = 10;
  var o = [];
  for (var i = 0; i < 100; i++){
    var r = Math.floor(i / 10), c = i % 10;
    var x = x0 + c * s, y = y0 + (9 - r) * s;
    var ist = i < filledCount;
    var col = (opts.falle && i < 10) ? '#b3261e' : null;
    var fill = col ? 'fill="#fbeae8" stroke="#b3261e" stroke-width="1.2"' : ist ? 'style="fill:var(--af)" stroke="#8a6244" stroke-width=".65"' : 'fill="#fff" stroke="#ccc" stroke-width=".6"';
    o.push('<rect data-cell="' + (i + 1) + '" x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + s.toFixed(1) + '" height="' + s.toFixed(1) + '" ' + fill + ' style="' + (ist && !col ? 'fill:var(--af);' : '') + 'cursor:pointer"/>');
  }
  o.push('<rect x="' + x0 + '" y="' + y0 + '" width="' + (n * s).toFixed(1) + '" height="' + (n * s).toFixed(1) + '" fill="none" stroke="#222" stroke-width="1.6"/>');
  if (opts.falle){
    o.push('<rect x="' + x0 + '" y="' + (y0 + 9 * s).toFixed(1) + '" width="' + (n * s).toFixed(1) + '" height="' + s.toFixed(1) + '" fill="none" stroke="#b3261e" stroke-width="2.2" stroke-dasharray="4 2"/>');
  }
  o.push('<text x="' + (x0 - 8) + '" y="' + (y0 + n * s / 2 + 4) + '" text-anchor="end" font-size="12" font-weight="700" fill="#222">' + (opts.gross || '1 dm') + '</text>');
  o.push('<text x="' + (x0 + n * s / 2) + '" y="' + (y0 + n * s + 16) + '" text-anchor="middle" font-size="12" font-weight="700" fill="#222">' + (opts.gross || '1 dm') + '</text>');
  return '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Quadrat aus 10 mal 10 Teilquadraten">' + o.join('') + '</svg>';
}

/* 6. Würfel 10×10×10 (Volumen: 1 dm³ = 1000 cm³ = 1 l) */
function wuerfelSvg(schichten, falle){
  /* schichten: 0..10 (je 100 cm³). Bei schichten===0 zeigen wir 1 cm³ (oder Stange) via opts falls nötig;
     hier schichten 0 = leer mit 1 Eckwürfel, 0.1 = 1 Stange (10), 1..10 = ganze Schichten */
  var W = 250, H = 200, a = 120, d = 46, x0 = 36, y0 = 64, n = 10, s = a / n;
  var dx = d / n, dy = -d / n;
  var P = function(pts){ return pts.map(function(p){ return p[0].toFixed(1) + ',' + p[1].toFixed(1); }).join(' '); };
  var o = [];
  /* Gestrichelter Zielwürfel 1 dm³ */
  o.push('<polygon points="' + P([[x0, y0], [x0 + d, y0 - d], [x0 + a + d, y0 - d], [x0 + a + d, y0 + a - d], [x0 + a, y0 + a], [x0, y0 + a]]) + '" fill="#fff" stroke="#bbb" stroke-width="1" stroke-dasharray="4 3"/>');
  /* Gefüllter Teil */
  if (schichten > 0){
    var hh = Math.min(10, Math.ceil(schichten)) * s;
    var yb = y0 + a, yt = yb - hh;
    var fCol = falle ? '#fbeae8' : 'var(--af)';
    var tCol = falle ? '#f4c7c3' : '#ecd4bf';
    var sCol = falle ? '#e9ada8' : '#cfa684';
    var strokeC = falle ? '#b3261e' : '#333';
    if (schichten === 0.01){
      /* 1 einzelner Würfel vorne unten links */
      o.push('<polygon points="' + P([[x0, yb - s], [x0 + dx, yb - s + dy], [x0 + s + dx, yb - s + dy], [x0 + s, yb - s]]) + '" style="fill:' + tCol + '" stroke="' + strokeC + '" stroke-width="1.2"/>');
      o.push('<polygon points="' + P([[x0 + s, yb - s], [x0 + s + dx, yb - s + dy], [x0 + s + dx, yb + dy], [x0 + s, yb]]) + '" style="fill:' + sCol + '" stroke="' + strokeC + '" stroke-width="1.2"/>');
      o.push('<rect x="' + x0 + '" y="' + (yb - s) + '" width="' + s + '" height="' + s + '" style="fill:var(--a)" stroke="' + strokeC + '" stroke-width="1.2"/>');
    } else if (schichten === 0.1){
      /* 1 Stange = 10 cm³ vorne */
      o.push('<polygon points="' + P([[x0, yb - s], [x0 + dx, yb - s + dy], [x0 + a + dx, yb - s + dy], [x0 + a, yb - s]]) + '" style="fill:' + tCol + '" stroke="' + strokeC + '" stroke-width="1"/>');
      o.push('<polygon points="' + P([[x0 + a, yb - s], [x0 + a + dx, yb - s + dy], [x0 + a + dx, yb + dy], [x0 + a, yb]]) + '" style="fill:' + sCol + '" stroke="' + strokeC + '" stroke-width="1"/>');
      o.push('<rect x="' + x0 + '" y="' + (yb - s) + '" width="' + a + '" height="' + s + '" style="fill:' + fCol + '" stroke="' + strokeC + '" stroke-width="1.1"/>');
      for (var k = 1; k < 10; k++) o.push('<line x1="' + (x0 + k * s) + '" y1="' + (yb - s) + '" x2="' + (x0 + k * s) + '" y2="' + yb + '" stroke="#7a441f" stroke-width=".6"/>');
    } else {
      o.push('<polygon points="' + P([[x0, yt], [x0 + d, yt - d], [x0 + a + d, yt - d], [x0 + a, yt]]) + '" style="fill:' + tCol + '" stroke="' + strokeC + '" stroke-width="1"/>');
      o.push('<polygon points="' + P([[x0 + a, yt], [x0 + a + d, yt - d], [x0 + a + d, yb - d], [x0 + a, yb]]) + '" style="fill:' + sCol + '" stroke="' + strokeC + '" stroke-width="1"/>');
      o.push('<rect x="' + x0 + '" y="' + yt + '" width="' + a + '" height="' + hh + '" style="fill:' + fCol + '" stroke="' + strokeC + '" stroke-width="1.2"/>');
      for (var c = 1; c < 10; c++){
        o.push('<line x1="' + (x0 + c * s) + '" y1="' + yt + '" x2="' + (x0 + c * s) + '" y2="' + yb + '" stroke="#7a441f" stroke-width=".5" opacity=".45"/>');
        o.push('<line x1="' + (x0 + c * s) + '" y1="' + yt + '" x2="' + (x0 + c * s + d) + '" y2="' + (yt - d) + '" stroke="#7a441f" stroke-width=".45" opacity=".4"/>');
      }
      for (var r = 1; r < Math.round(schichten); r++){
        var yr = yb - r * s;
        o.push('<line x1="' + x0 + '" y1="' + yr + '" x2="' + (x0 + a) + '" y2="' + yr + '" stroke="#7a441f" stroke-width=".8"/>');
        o.push('<line x1="' + (x0 + a) + '" y1="' + yr + '" x2="' + (x0 + a + d) + '" y2="' + (yr - d) + '" stroke="#7a441f" stroke-width=".8"/>');
      }
    }
  }
  o.push('<text x="' + (x0 + a / 2) + '" y="' + (y0 + a + 15) + '" text-anchor="middle" font-size="11.5" font-weight="700" fill="#222">1 dm (10 cm)</text>');
  o.push('<text x="' + (x0 + a + d + 6) + '" y="' + (y0 + a - d / 2) + '" font-size="11.5" font-weight="700" fill="#222">1 dm</text>');
  return '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Würfel 1 Kubikdezimeter mit Schichten">' + o.join('') + '</svg>';
}

/* 7. Massstab-Balken (entspricht d4_visual.massstab_bild) */
function massstabSvg(planWert, faktor, labelPlan, labelReal, vergroessern){
  var m = marker(), W = 320, H = 74, x0 = 18, lang = 284;
  var kurz = vergroessern ? lang : 72;
  var realW = vergroessern ? 72 : lang;
  var o = [m.defs];
  o.push('<rect x="' + x0 + '" y="8" width="' + kurz + '" height="10" rx="2" style="fill:var(--a)"/>');
  o.push('<text x="' + (x0 + kurz + 8) + '" y="17" font-size="12" font-weight="800" fill="#111">' + labelPlan + '</text>');
  if (kurz > 200) o[o.length - 1] = '<text x="' + (x0 + kurz / 2) + '" y="30" text-anchor="middle" font-size="11.5" font-weight="800" fill="#111">' + labelPlan + '</text>';
  o.push('<path d="M' + (x0 + 36) + ' 22 L' + (x0 + 52) + ' 42" style="stroke:var(--a)" stroke-width="1.8" marker-end="url(#da' + m.id + ')"/>');
  o.push('<text x="' + (x0 + 62) + '" y="36" font-size="12" font-weight="800" style="fill:var(--a)">' + (vergroessern ? ': ' : '· ') + MB.fmt(faktor) + '</text>');
  o.push('<rect x="' + x0 + '" y="46" width="' + realW + '" height="10" rx="2" style="fill:var(--af);stroke:#333" stroke-width=".9"/>');
  o.push('<text x="' + (x0 + realW / 2) + '" y="69" text-anchor="middle" font-size="12" font-weight="800" fill="#111">' + labelReal + '</text>');
  return '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Massstab-Vergleich">' + o.join('') + '</svg>';
}

/* 8. Wiederverwendbares Ziffern-Blatt (von unten einblendend, ohne Systemtastatur) */
function blatt(opts){
  /* opts = { titel, wert, komma, min, max, hinweis, onOk(strWert) } */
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

MB.d4 = {
  clean: clean, fmt: fmt, tok: tok, wort: wort, H: H, uz: uz, dauer: dauer,
  leisteSvg: leisteSvg, kommaSvg: kommaSvg, zeitstrahlSvg: zeitstrahlSvg,
  becherSvg: becherSvg, quadratSvg: quadratSvg, wuerfelSvg: wuerfelSvg,
  massstabSvg: massstabSvg, blatt: blatt
};
})();
