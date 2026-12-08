/* Dossier 5 «Gleichungen» (gedruckt: Dossier 8): Helfer, Gleichungs-Raster und animierte SVG-Modelle. */
(function(){
'use strict';
var MB = window.MB;
var seq = 0;
function uid(){ seq++; return 'd5m_' + seq; }

function clean(x){
  return Math.round(x * 1e6) / 1e6;
}

function fmt(x){
  return MB.fmt(clean(x));
}

function chf(x){
  var rp = Math.round(Math.abs(x) * 100);
  var g = Math.floor(rp / 100), c = rp % 100;
  return (x < 0 ? '−' : '') + MB.fmt(g) + (c ? '.' + (c < 10 ? '0' : '') + c : '.–');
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

/* ---------- Gleichungs-Raster (.glr) ---------- */
function glrHtml(zeilen, opts){
  opts = opts || {};
  var out = ['<div class="glr">'];
  zeilen.forEach(function(z, idx){
    var l = Array.isArray(z) ? z[0] : z.l;
    var r = Array.isArray(z) ? z[1] : z.r;
    var u = Array.isArray(z) ? (z[2] || '') : (z.u || '');
    var isHl = opts.hl === idx || z.hl;
    var isNeu = opts.neu === idx || z.neu;
    var cls = (isHl ? ' hl' : '') + (isNeu ? ' glr-neu' : '');
    out.push('<span class="l' + cls + '">' + l + '</span>');
    out.push('<span class="eq' + (isNeu ? ' glr-neu' : '') + '">=</span>');
    out.push('<span class="r' + cls + '">' + r + '</span>');
    out.push('<span class="u' + (u ? '' : ' leer') + (isNeu ? ' glr-neu' : '') + '">' + u + '</span>');
    if (z.notiz){
      out.push('<span class="glr-notiz">' + z.notiz + '</span>');
    }
  });
  if (opts.probe){
    out.push('<div class="glr-probe' + (opts.probeNeu ? ' glr-neu' : '') + '">Probe: ' + opts.probe + '</div>');
  }
  out.push('</div>');
  return out.join('');
}

/* ---------- Zeichen-Hilfe: Pakete (x) und Einheitswürfel / Gewichte in einer Schale ---------- */
function drawPanContents(cx, baseY, xCount, wVal, opts){
  opts = opts || {};
  var items = [];
  var i, bw = 20, bh = 18;
  for (i = 0; i < xCount; i++){
    items.push({ kind: 'x', label: opts.xLabel || 'x', faded: i >= xCount - (opts.fadeX || 0), hl: opts.hlFirst && i === 0 });
  }
  if (wVal > 0){
    if (wVal <= 12 && !opts.compactWeights){
      for (i = 0; i < wVal; i++){
        items.push({ kind: 'cube', faded: opts.removeCubes && i >= wVal - opts.removeCubes, added: opts.addCubes && i >= wVal - opts.addCubes });
      }
    } else {
      items.push({ kind: 'block', val: wVal, faded: Boolean(opts.removeCubes), added: Boolean(opts.addCubes) });
    }
  }
  var o = [];
  if (opts.groupDividers && opts.groupDividers > 1 && items.length >= opts.groupDividers){
    // Gleichmässige Gruppen nebeneinander (z. B. 3 · x = 15 | : 3)
    var k = opts.groupDividers;
    var gw = Math.min(34, Math.floor(112 / k));
    var startX = cx - (k * gw) / 2;
    for (var g = 0; g < k; g++){
      var gx = startX + g * gw;
      var dimGroup = opts.onlyFirstGroup && g > 0;
      var opAttr = dimGroup ? ' opacity="' + (opts.groupFade != null ? opts.groupFade.toFixed(2) : '0.25') + '"' : '';
      var dx = dimGroup ? (g * 6 * (1 - (opts.groupFade != null ? opts.groupFade : 1))) : 0;
      o.push('<g transform="translate(' + dx.toFixed(1) + ' 0)"' + opAttr + '>');
      if (xCount >= k){
        var px = gx + gw / 2 - bw / 2;
        var py = baseY - bh - 2;
        o.push('<rect x="' + px.toFixed(1) + '" y="' + py.toFixed(1) + '" width="' + bw + '" height="' + bh + '" rx="3" fill="' + (g === 0 && opts.onlyFirstGroup ? 'var(--af)' : '#dfe6ec') + '" stroke="var(--a)" stroke-width="1.4"/>');
        o.push('<text x="' + (gx + gw / 2).toFixed(1) + '" y="' + (py + 13).toFixed(1) + '" text-anchor="middle" font-size="11.5" font-weight="800" fill="var(--a-dunkel)">' + (opts.xLabel || 'x') + '</text>');
      } else {
        var perG = Math.round(wVal / k);
        if (perG <= 9){
          var cols = Math.min(3, perG);
          var cs = perG <= 6 ? 7 : 5.5;
          for (var cIdx = 0; cIdx < perG; cIdx++){
            var rr = Math.floor(cIdx / cols), cc = cIdx % cols;
            var rx = gx + gw / 2 - (cols * (cs + 1.5)) / 2 + cc * (cs + 1.5);
            var ry = baseY - 3 - (rr + 1) * (cs + 1.5);
            o.push('<rect x="' + rx.toFixed(1) + '" y="' + ry.toFixed(1) + '" width="' + cs + '" height="' + cs + '" rx="1.2" fill="' + (g === 0 && opts.onlyFirstGroup ? 'var(--af)' : '#ddd') + '" stroke="#555" stroke-width="0.9"/>');
          }
        } else {
          var bw2 = Math.min(28, gw - 4);
          var bx3 = gx + gw / 2 - bw2 / 2;
          o.push('<rect x="' + bx3.toFixed(1) + '" y="' + (baseY - 21) + '" width="' + bw2.toFixed(1) + '" height="19" rx="3" fill="' + (g === 0 && opts.onlyFirstGroup ? 'var(--af)' : '#e4e4e4') + '" stroke="#555" stroke-width="1"/>');
          o.push('<text x="' + (gx + gw / 2).toFixed(1) + '" y="' + (baseY - 7.5) + '" text-anchor="middle" font-size="11" font-weight="800" fill="#111">' + perG + '</text>');
        }
      }
      o.push('</g>');
      if (g > 0){
        o.push('<line x1="' + gx.toFixed(1) + '" y1="' + (baseY - 36) + '" x2="' + gx.toFixed(1) + '" y2="' + (baseY + 2) + '" stroke="var(--a)" stroke-width="1.3" stroke-dasharray="3 2"/>');
      }
    }
    return o.join('');
  }

  // Normale Anordnung: x-Pakete links in der Schale, Gewichte rechts
  var xWidth = xCount * (bw + 3);
  var wWidth = 0;
  var cubeCols = 4, cs2 = 8.5, cg = 2;
  if (wVal > 0){
    if (wVal <= 12 && !opts.compactWeights){
      wWidth = Math.min(wVal, cubeCols) * (cs2 + cg);
    } else {
      wWidth = 34;
    }
  }
  var gap = (xCount > 0 && wVal > 0) ? 6 : 0;
  var totalW = xWidth + gap + wWidth;
  var curX = cx - totalW / 2;

  for (i = 0; i < xCount; i++){
    var py2 = baseY - bh - 1;
    var opX = (i >= xCount - (opts.fadeX || 0)) ? ' opacity="0.25"' : '';
    o.push('<g' + opX + '><rect x="' + curX.toFixed(1) + '" y="' + py2 + '" width="' + bw + '" height="' + bh + '" rx="3" fill="' + (opts.xUnknown ? '#fff' : 'var(--af)') + '" stroke="var(--a)" stroke-width="1.5"/>');
    o.push('<text x="' + (curX + bw / 2).toFixed(1) + '" y="' + (py2 + 13) + '" text-anchor="middle" font-size="12" font-weight="800" fill="var(--a-dunkel)">' + (opts.xLabel || 'x') + '</text></g>');
    curX += bw + 3;
  }
  curX += gap;
  if (wVal > 0){
    if (wVal <= 12 && !opts.compactWeights){
      var remProg = opts.remProgress != null ? opts.remProgress : 0;
      var addProg = opts.addProgress != null ? opts.addProgress : 1;
      for (i = 0; i < wVal; i++){
        var col = i % cubeCols, row = Math.floor(i / cubeCols);
        var qx = curX + col * (cs2 + cg);
        var qy = baseY - 1 - (row + 1) * (cs2 + cg);
        var isRem = opts.removeCubes && i >= wVal - opts.removeCubes;
        var isAdd = opts.addCubes && i >= wVal - opts.addCubes;
        var dyOff = isRem ? -22 * remProg : isAdd ? -20 * (1 - addProg) : 0;
        var alpha = isRem ? Math.max(0, 1 - remProg * 0.85) : isAdd ? addProg : 1;
        var fill = isRem ? '#fbeae8' : isAdd ? 'var(--af)' : '#e4e4e4';
        var strk = isRem ? 'var(--falsch)' : isAdd ? 'var(--a)' : '#555';
        o.push('<g transform="translate(0 ' + dyOff.toFixed(1) + ')" opacity="' + alpha.toFixed(2) + '">');
        o.push('<rect x="' + qx.toFixed(1) + '" y="' + qy.toFixed(1) + '" width="' + cs2 + '" height="' + cs2 + '" rx="1.5" fill="' + fill + '" stroke="' + strk + '" stroke-width="1"/>');
        if (isRem && remProg < 0.75){
          o.push('<line x1="' + (qx - 1).toFixed(1) + '" y1="' + (qy + cs2 + 1).toFixed(1) + '" x2="' + (qx + cs2 + 1).toFixed(1) + '" y2="' + (qy - 1).toFixed(1) + '" stroke="var(--falsch)" stroke-width="1.4"/>');
        }
        o.push('</g>');
      }
    } else {
      var remP = opts.remProgress != null ? opts.remProgress : 0;
      var addP = opts.addProgress != null ? opts.addProgress : 1;
      var isR = Boolean(opts.removeCubes), isA = Boolean(opts.addCubes);
      var dy2 = isR ? -20 * remP : isA ? -18 * (1 - addP) : 0;
      var al2 = isR ? Math.max(0, 1 - remP * 0.85) : isA ? addP : 1;
      o.push('<g transform="translate(0 ' + dy2.toFixed(1) + ')" opacity="' + al2.toFixed(2) + '">');
      o.push('<rect x="' + curX.toFixed(1) + '" y="' + (baseY - 22) + '" width="32" height="21" rx="3" fill="#e4e4e4" stroke="#555" stroke-width="1.2"/>');
      o.push('<text x="' + (curX + 16).toFixed(1) + '" y="' + (baseY - 7.5) + '" text-anchor="middle" font-size="11.5" font-weight="800" fill="#111">' + wVal + '</text>');
      o.push('</g>');
    }
  }
  return o.join('');
}

/* ---------- Kompakte statische Balkenwaage (für S. 5 Trainer) ---------- */
function waageStaticSvg(a, b, c){
  var W = 310, Htot = 112;
  var cx = W / 2, yBeam = 78;
  var lx = cx - 92, rx = cx + 92;
  var o = ['<svg viewBox="0 0 ' + W + ' ' + Htot + '" role="img" aria-label="Balkenwaage im Gleichgewicht">'];
  o.push('<polygon points="' + cx + ',' + yBeam + ' ' + (cx - 12) + ',' + (yBeam + 20) + ' ' + (cx + 12) + ',' + (yBeam + 20) + '" fill="var(--af)" stroke="var(--a)" stroke-width="1.5"/>');
  o.push('<line x1="' + (lx - 14) + '" y1="' + yBeam + '" x2="' + (rx + 14) + '" y2="' + yBeam + '" stroke="#333" stroke-width="2.5" stroke-linecap="round"/>');
  o.push('<circle cx="' + cx + '" cy="' + yBeam + '" r="3.5" fill="var(--a)"/>');
  [lx, rx].forEach(function(px){
    o.push('<line x1="' + px + '" y1="' + yBeam + '" x2="' + px + '" y2="' + (yBeam - 14) + '" stroke="#666" stroke-width="1.5"/>');
    o.push('<path d="M' + (px - 46) + ' ' + (yBeam - 14) + ' H' + (px + 46) + ' L' + (px + 40) + ' ' + (yBeam - 8) + ' H' + (px - 40) + ' Z" fill="#fff" stroke="#444" stroke-width="1.3"/>');
  });
  o.push(drawPanContents(lx, yBeam - 15, a, b, {}));
  o.push(drawPanContents(rx, yBeam - 15, 0, c, {}));
  o.push('</svg>');
  return o.join('');
}

/* ---------- Animierte Balkenwaage (für S. 4, 6, 8) ---------- */
function createWaage(container, initOpts){
  initOpts = initOpts || {};
  var state = Object.assign({
    a: 2, b: 1, c: 0, d: 9,
    xVal: null,
    tiltDeg: 0,
    remSide: null, remCount: 0, remProgress: 0,
    addSide: null, addCount: 0, addProgress: 1,
    divideK: 0, onlyFirstGroup: false, groupFade: 1,
    subLeft: '', subRight: '',
    eqText: '', status: 'neutral'
  }, initOpts);

  var animRaf = null;
  var curDeg = state.tiltDeg || 0;

  function renderNow(){
    var W = 340, Htot = 176;
    var cx = 170, py = 128, arm = 100;
    var rad = (curDeg * Math.PI) / 180;
    var lx = cx - arm * Math.cos(rad);
    var ly = py - arm * Math.sin(rad);
    var rx = cx + arm * Math.cos(rad);
    var ry = py + arm * Math.sin(rad);
    var bal = Math.abs(curDeg) < 0.35 && state.status !== 'falsch';

    var o = ['<svg viewBox="0 0 ' + W + ' ' + Htot + '" role="img" aria-label="Balkenwaage">'];
    // Sockel + Drehpunkt
    o.push('<rect x="' + (cx - 40) + '" y="' + (py + 22) + '" width="80" height="6" rx="3" fill="var(--a)"/>');
    o.push('<polygon points="' + cx + ',' + py + ' ' + (cx - 14) + ',' + (py + 22) + ' ' + (cx + 14) + ',' + (py + 22) + '" fill="var(--af)" stroke="var(--a)" stroke-width="1.6"/>');
    // Waagebalken
    o.push('<line x1="' + (lx - 10).toFixed(1) + '" y1="' + (ly - 10 * Math.sin(rad)).toFixed(1) + '" x2="' + (rx + 10).toFixed(1) + '" y2="' + (ry + 10 * Math.sin(rad)).toFixed(1) + '" stroke="#333" stroke-width="3" stroke-linecap="round"/>');
    o.push('<circle cx="' + cx + '" cy="' + py + '" r="4.5" fill="' + (state.status === 'gut' ? 'var(--gut)' : state.status === 'falsch' ? 'var(--falsch)' : 'var(--a)') + '"/>');

    // Gleichheits-Indikator über Drehpunkt
    var eqSym = state.status === 'gut' ? '=' : state.status === 'falsch' ? '≠' : '';
    if (eqSym){
      o.push('<text x="' + cx + '" y="' + (py - 12) + '" text-anchor="middle" font-size="18" font-weight="800" fill="' + (state.status === 'gut' ? 'var(--gut)' : 'var(--falsch)') + '">' + eqSym + '</text>');
    }

    // Linke Schale (bleibt immer waagrecht!)
    var panY_L = ly - 20;
    o.push('<line x1="' + lx.toFixed(1) + '" y1="' + ly.toFixed(1) + '" x2="' + lx.toFixed(1) + '" y2="' + panY_L.toFixed(1) + '" stroke="#666" stroke-width="1.6"/>');
    o.push('<path d="M' + (lx - 54).toFixed(1) + ' ' + panY_L.toFixed(1) + ' H' + (lx + 54).toFixed(1) + ' L' + (lx + 47).toFixed(1) + ' ' + (panY_L + 7).toFixed(1) + ' H' + (lx - 47).toFixed(1) + ' Z" fill="#fff" stroke="#444" stroke-width="1.4"/>');
    o.push(drawPanContents(lx, panY_L - 1, state.a, state.b, {
      removeCubes: (state.remSide === 'links' || state.remSide === 'beide') ? state.remCount : 0,
      remProgress: state.remProgress,
      addCubes: (state.addSide === 'links' || state.addSide === 'beide') ? state.addCount : 0,
      addProgress: state.addProgress,
      groupDividers: state.divideK,
      onlyFirstGroup: state.onlyFirstGroup,
      groupFade: state.groupFade,
      xUnknown: state.xVal == null
    }));

    // Rechte Schale
    var panY_R = ry - 20;
    o.push('<line x1="' + rx.toFixed(1) + '" y1="' + ry.toFixed(1) + '" x2="' + rx.toFixed(1) + '" y2="' + panY_R.toFixed(1) + '" stroke="#666" stroke-width="1.6"/>');
    o.push('<path d="M' + (rx - 54).toFixed(1) + ' ' + panY_R.toFixed(1) + ' H' + (rx + 54).toFixed(1) + ' L' + (rx + 47).toFixed(1) + ' ' + (panY_R + 7).toFixed(1) + ' H' + (rx - 47).toFixed(1) + ' Z" fill="#fff" stroke="#444" stroke-width="1.4"/>');
    o.push(drawPanContents(rx, panY_R - 1, state.c, state.d, {
      removeCubes: (state.remSide === 'rechts' || state.remSide === 'beide') ? state.remCount : 0,
      remProgress: state.remProgress,
      addCubes: (state.addSide === 'rechts' || state.addSide === 'beide') ? state.addCount : 0,
      addProgress: state.addProgress,
      groupDividers: state.divideK,
      onlyFirstGroup: state.onlyFirstGroup,
      groupFade: state.groupFade
    }));

    // Untertitel unter Schalen
    if (state.subLeft){
      o.push('<text x="' + lx.toFixed(1) + '" y="' + (Htot - 12) + '" text-anchor="middle" font-size="12" font-weight="800" fill="' + (bal ? 'var(--gut)' : '#222') + '">' + state.subLeft + '</text>');
    }
    if (state.subRight){
      o.push('<text x="' + rx.toFixed(1) + '" y="' + (Htot - 12) + '" text-anchor="middle" font-size="12" font-weight="800" fill="' + (bal ? 'var(--gut)' : '#222') + '">' + state.subRight + '</text>');
    }
    if (state.eqText){
      o.push('<text x="' + cx + '" y="' + (Htot - 12) + '" text-anchor="middle" font-size="13" font-weight="800" fill="var(--a-dunkel)">' + state.eqText + '</text>');
    }
    o.push('</svg>');
    container.innerHTML = o.join('');
  }

  function animateTo(patch, durationMs, cb){
    if (animRaf) cancelAnimationFrame(animRaf);
    var startDeg = curDeg;
    var targetDeg = patch.tiltDeg != null ? patch.tiltDeg : curDeg;
    var keys = Object.keys(patch);
    var startVals = {};
    keys.forEach(function(k){ startVals[k] = state[k]; });
    if (MB.reduziert || !durationMs){
      Object.assign(state, patch);
      curDeg = targetDeg;
      renderNow();
      if (cb) cb();
      return;
    }
    var t0 = performance.now();
    function step(now){
      var u = Math.min(1, (now - t0) / durationMs);
      // Sanftes Ease-out mit kleinem Überschwinger bei Nullpunkt
      var ease = 1 - Math.pow(1 - u, 3);
      curDeg = startDeg + (targetDeg - startDeg) * ease;
      keys.forEach(function(k){
        if (typeof patch[k] === 'number' && typeof startVals[k] === 'number' && k !== 'tiltDeg'){
          state[k] = startVals[k] + (patch[k] - startVals[k]) * ease;
        } else if (u >= 0.999 || k === 'remSide' || k === 'addSide' || k === 'status' || k === 'subLeft' || k === 'subRight' || k === 'eqText' || k === 'onlyFirstGroup' || k === 'divideK' || k === 'remCount' || k === 'addCount'){
          state[k] = patch[k];
        }
      });
      renderNow();
      if (u < 1){
        animRaf = requestAnimationFrame(step);
      } else {
        Object.assign(state, patch);
        curDeg = targetDeg;
        renderNow();
        animRaf = null;
        if (cb) cb();
      }
    }
    animRaf = requestAnimationFrame(step);
  }

  renderNow();
  return {
    get state(){ return state; },
    get deg(){ return curDeg; },
    set: function(patch){
      if (animRaf) cancelAnimationFrame(animRaf);
      Object.assign(state, patch);
      if (patch.tiltDeg != null) curDeg = patch.tiltDeg;
      renderNow();
    },
    tiltTo: function(deg, patch, cb){
      animateTo(Object.assign({}, patch || {}, { tiltDeg: deg }), 380, cb);
    },
    animateRemove: function(side, count, targetTilt, cb){
      state.remSide = side; state.remCount = count; state.remProgress = 0;
      animateTo({ remProgress: 1, tiltDeg: targetTilt }, 520, cb);
    },
    animateAdd: function(side, count, targetTilt, cb){
      state.addSide = side; state.addCount = count; state.addProgress = 0;
      animateTo({ addProgress: 1, tiltDeg: targetTilt }, 500, cb);
    },
    animateDivide: function(k, cb){
      state.divideK = k; state.onlyFirstGroup = true; state.groupFade = 1;
      animateTo({ groupFade: 0.2 }, 550, cb);
    }
  };
}

/* ---------- Preisstreifen SVG (S. 10: Zwei Schritte) ---------- */
function preisStreifenSvg(a, b, c, phase, opts){
  opts = opts || {};
  var W = 310, Htot = 96;
  var x0 = 14, totalW = 282;
  var isMinus = b < 0;
  var bAbs = Math.abs(b);
  var o = ['<svg viewBox="0 0 ' + W + ' ' + Htot + '" role="img" aria-label="Preisstreifen">'];

  if (!isMinus){
    // a · x + b = c
    var bW = Math.max(46, Math.min(92, (bAbs / c) * totalW));
    var xSumW = totalW - bW;
    var xW = xSumW / a;
    // Obere Zeile: Total c
    o.push('<rect x="' + x0 + '" y="10" width="' + totalW + '" height="24" rx="4" fill="#efefef" stroke="#444" stroke-width="1.3"/>');
    if (phase >= 1){
      o.push('<rect x="' + (x0 + xSumW) + '" y="10" width="' + bW.toFixed(1) + '" height="24" rx="3" fill="#fbeae8" stroke="var(--falsch)" stroke-width="1.2" opacity="0.7"/>');
      o.push('<line x1="' + (x0 + xSumW + 4) + '" y1="30" x2="' + (x0 + totalW - 4) + '" y2="14" stroke="var(--falsch)" stroke-width="2"/>');
      o.push('<text x="' + (x0 + xSumW / 2).toFixed(1) + '" y="26" text-anchor="middle" font-size="13" font-weight="800" fill="var(--a-dunkel)">' + (c - bAbs) + '</text>');
    } else {
      o.push('<text x="' + (x0 + totalW / 2) + '" y="26" text-anchor="middle" font-size="13.5" font-weight="800" fill="#111">Total: ' + c + '</text>');
    }

    // Untere Zeile: a mal x + b
    for (var i = 0; i < a; i++){
      var bx = x0 + i * xW;
      var fade = phase >= 2 && i > 0;
      o.push('<g opacity="' + (fade ? '0.28' : '1') + '">');
      o.push('<rect x="' + bx.toFixed(1) + '" y="42" width="' + (xW - 2).toFixed(1) + '" height="26" rx="4" fill="' + (phase >= 2 && i === 0 ? '#e6f2ea' : 'var(--af)') + '" stroke="' + (phase >= 2 && i === 0 ? 'var(--gut)' : 'var(--a)') + '" stroke-width="1.5"/>');
      o.push('<text x="' + (bx + (xW - 2) / 2).toFixed(1) + '" y="59" text-anchor="middle" font-size="13" font-weight="800" fill="' + (phase >= 2 && i === 0 ? 'var(--gut)' : 'var(--a-dunkel)') + '">' + (phase >= 2 ? ((c - bAbs) / a) : 'x') + '</text>');
      o.push('</g>');
    }
    var bFade = phase >= 1;
    var bDx = bFade ? 10 : 0;
    o.push('<g transform="translate(' + bDx + ' 0)" opacity="' + (bFade ? '0.25' : '1') + '">');
    o.push('<rect x="' + (x0 + xSumW).toFixed(1) + '" y="42" width="' + bW.toFixed(1) + '" height="26" rx="4" fill="#fff" stroke="' + (bFade ? 'var(--falsch)' : '#555') + '" stroke-width="1.4"/>');
    o.push('<text x="' + (x0 + xSumW + bW / 2).toFixed(1) + '" y="59" text-anchor="middle" font-size="13" font-weight="800" fill="#111">' + bAbs + '</text>');
    if (bFade){
      o.push('<line x1="' + (x0 + xSumW + 5).toFixed(1) + '" y1="64" x2="' + (x0 + totalW - 5).toFixed(1) + '" y2="46" stroke="var(--falsch)" stroke-width="2.2"/>');
    }
    o.push('</g>');
  } else {
    // Minus-Variante: a · x − bAbs = c  (also a · x ist länger als c um bAbs)
    var xTot = c + bAbs;
    var cW = Math.max(120, Math.min(220, (c / xTot) * totalW));
    var gapW = totalW - cW;
    var xW2 = totalW / a;
    for (var j = 0; j < a; j++){
      var bx2 = x0 + j * xW2;
      var fade2 = phase >= 2 && j > 0;
      o.push('<g opacity="' + (fade2 ? '0.28' : '1') + '">');
      o.push('<rect x="' + bx2.toFixed(1) + '" y="10" width="' + (xW2 - 2).toFixed(1) + '" height="25" rx="4" fill="' + (phase >= 2 && j === 0 ? '#e6f2ea' : 'var(--af)') + '" stroke="' + (phase >= 2 && j === 0 ? 'var(--gut)' : 'var(--a)') + '" stroke-width="1.5"/>');
      o.push('<text x="' + (bx2 + (xW2 - 2) / 2).toFixed(1) + '" y="27" text-anchor="middle" font-size="13" font-weight="800" fill="' + (phase >= 2 && j === 0 ? 'var(--gut)' : 'var(--a-dunkel)') + '">' + (phase >= 2 ? (xTot / a) : 'x') + '</text>');
      o.push('</g>');
    }
    o.push('<rect x="' + x0 + '" y="42" width="' + cW.toFixed(1) + '" height="25" rx="4" fill="#efefef" stroke="#444" stroke-width="1.3"/>');
    o.push('<text x="' + (x0 + cW / 2).toFixed(1) + '" y="59" text-anchor="middle" font-size="13" font-weight="800" fill="#111">' + c + '</text>');
    o.push('<rect x="' + (x0 + cW + 2).toFixed(1) + '" y="42" width="' + (gapW - 2).toFixed(1) + '" height="25" rx="4" fill="' + (phase >= 1 ? 'var(--af)' : '#fff') + '" stroke="var(--a)" stroke-width="1.4" stroke-dasharray="' + (phase >= 1 ? 'none' : '4 2') + '"/>');
    o.push('<text x="' + (x0 + cW + gapW / 2).toFixed(1) + '" y="59" text-anchor="middle" font-size="12.5" font-weight="800" fill="var(--a-dunkel)">+' + bAbs + '</text>');
  }

  if (opts.note){
    o.push('<text x="' + (W / 2) + '" y="' + (Htot - 6) + '" text-anchor="middle" font-size="12" font-weight="700" fill="var(--a-dunkel)">' + opts.note + '</text>');
  }
  o.push('</svg>');
  return o.join('');
}

/* ---------- Vergleichsstreifen (S. 13: x auf beiden Seiten) ---------- */
function vergleichStreifenSvg(a, b, c, d, phase){
  // Beispiel: a · x + b = c · x + d (mit a > c; falls b === 0 links nur a · x)
  var W = 310, Htot = 96;
  var x0 = 14, totalW = 282;
  var xVal = (d - b) / (a - c);
  var totalSum = a * xVal + b;
  var pxPerUnit = totalW / totalSum;
  var xBlockW = xVal * pxPerUnit;
  var wegN = Math.min(a, c);
  var o = ['<svg viewBox="0 0 ' + W + ' ' + Htot + '" role="img" aria-label="Zwei gleich lange Streifen">'];

  function drawBar(y, xCnt, addVal, isTop){
    var cx = x0;
    for (var i = 0; i < xCnt; i++){
      var isWeg = phase >= 1 && i < wegN;
      var isKeep = phase >= 2 && isTop && i === wegN;
      var isFadeRest = phase >= 2 && isTop && i > wegN;
      var op = isWeg ? '0.22' : isFadeRest ? '0.3' : '1';
      o.push('<g opacity="' + op + '">');
      o.push('<rect x="' + cx.toFixed(1) + '" y="' + y + '" width="' + (xBlockW - 2).toFixed(1) + '" height="26" rx="4" fill="' + (isKeep ? '#e6f2ea' : 'var(--af)') + '" stroke="' + (isWeg ? 'var(--falsch)' : isKeep ? 'var(--gut)' : 'var(--a)') + '" stroke-width="1.5"/>');
      o.push('<text x="' + (cx + (xBlockW - 2) / 2).toFixed(1) + '" y="' + (y + 17) + '" text-anchor="middle" font-size="12.5" font-weight="800" fill="' + (isKeep ? 'var(--gut)' : 'var(--a-dunkel)') + '">' + (phase >= 2 ? xVal : 'x') + '</text>');
      if (isWeg){
        o.push('<line x1="' + (cx + 3).toFixed(1) + '" y1="' + (y + 22) + '" x2="' + (cx + xBlockW - 5).toFixed(1) + '" y2="' + (y + 4) + '" stroke="var(--falsch)" stroke-width="2"/>');
      }
      o.push('</g>');
      cx += xBlockW;
    }
    if (addVal > 0){
      var bw = addVal * pxPerUnit;
      o.push('<rect x="' + cx.toFixed(1) + '" y="' + y + '" width="' + bw.toFixed(1) + '" height="26" rx="4" fill="#efefef" stroke="#555" stroke-width="1.3"/>');
      o.push('<text x="' + (cx + bw / 2).toFixed(1) + '" y="' + (y + 17) + '" text-anchor="middle" font-size="12.5" font-weight="800" fill="#111">' + addVal + '</text>');
    }
  }

  drawBar(10, a, b, true);
  drawBar(44, c, d, false);
  var msg = phase === 0 ? 'Beide Streifen sind gleich lang' : phase === 1 ? ('Auf beiden Seiten ' + wegN + ' · x weggenommen') : ('x = ' + xVal + ' (beide Seiten: ' + totalSum + ')');
  o.push('<text x="' + (W / 2) + '" y="' + (Htot - 6) + '" text-anchor="middle" font-size="12" font-weight="700" fill="var(--a-dunkel)">' + msg + '</text>');
  o.push('</svg>');
  return o.join('');
}

/* ---------- Kabel-Teile SVG (S. 8 Tab Geteilt weg: x : k = teil | · k) ---------- */
function kabelMalSvg(teiler, stueck, aktivTeile){
  var W = 320, Htot = 96;
  var x0 = 14, totalW = 292;
  var sw = totalW / teiler;
  var o = ['<svg viewBox="0 0 ' + W + ' ' + Htot + '" role="img" aria-label="Kabel in ' + teiler + ' gleiche Stücke">'];
  // Klammer über ganze Rolle
  o.push('<path d="M' + x0 + ' 22 V15 H' + (x0 + totalW) + ' V22" fill="none" stroke="var(--a)" stroke-width="1.4"/>');
  o.push('<text x="' + (x0 + totalW / 2) + '" y="12" text-anchor="middle" font-size="11.5" font-weight="800" fill="var(--a-dunkel)">' + (aktivTeile >= teiler ? ('Ganze Rolle: x = ' + (teiler * stueck)) : 'Ganze Rolle: x (gesucht)') + '</text>');
  for (var i = 0; i < teiler; i++){
    var sx = x0 + i * sw;
    var da = i < aktivTeile;
    o.push('<rect x="' + sx.toFixed(1) + '" y="28" width="' + (sw - 2).toFixed(1) + '" height="34" rx="4" fill="' + (da ? 'var(--af)' : '#fff') + '" stroke="' + (da ? 'var(--a)' : '#999') + '" stroke-width="' + (da ? '1.6' : '1.2') + '" stroke-dasharray="' + (da ? 'none' : '4 2') + '"/>');
    if (da){
      o.push('<text x="' + (sx + (sw - 2) / 2).toFixed(1) + '" y="50" text-anchor="middle" font-size="' + (teiler > 7 ? '11' : '12.5') + '" font-weight="800" fill="var(--a-dunkel)">' + stueck + '</text>');
    } else {
      o.push('<text x="' + (sx + (sw - 2) / 2).toFixed(1) + '" y="50" text-anchor="middle" font-size="11" font-weight="600" fill="#888">?</text>');
    }
  }
  o.push('<text x="' + (x0 + totalW / 2) + '" y="84" text-anchor="middle" font-size="12.5" font-weight="800" fill="' + (aktivTeile >= teiler ? 'var(--gut)' : '#333') + '">' + aktivTeile + ' Stück' + (aktivTeile === 1 ? '' : 'e') + ' à ' + stueck + ' = ' + (aktivTeile * stueck) + '</text>');
  o.push('</svg>');
  return o.join('');
}

/* ---------- Formel-Visualisierungen (S. 14) ---------- */
function beetSvg(a, b, gesucht, geloest){
  var W = 300, Htot = 112;
  var rw = Math.min(180, Math.max(90, a * 18));
  var rh = Math.min(64, Math.max(36, (b || 4) * 10));
  var rx = (W - rw) / 2, ry = 18;
  var o = ['<svg viewBox="0 0 ' + W + ' ' + Htot + '" role="img" aria-label="Rechteckiges Beet">'];
  o.push('<rect x="' + rx.toFixed(1) + '" y="' + ry + '" width="' + rw.toFixed(1) + '" height="' + rh.toFixed(1) + '" rx="3" fill="var(--af)" stroke="var(--a)" stroke-width="2.2" stroke-dasharray="6 3"/>');
  o.push('<text x="' + (W / 2) + '" y="' + (ry + rh + 16) + '" text-anchor="middle" font-size="12.5" font-weight="800" fill="#111">a = ' + a + ' m</text>');
  o.push('<text x="' + (rx + rw + 8).toFixed(1) + '" y="' + (ry + rh / 2 + 4).toFixed(1) + '" font-size="12.5" font-weight="800" fill="' + (gesucht === 'b' ? 'var(--mk)' : '#111') + '">' + (gesucht === 'b' && !geloest ? 'b = ?' : 'b = ' + b + ' m') + '</text>');
  var uVal = 2 * a + 2 * b;
  o.push('<text x="' + (W / 2) + '" y="' + (ry + rh / 2 + 4).toFixed(1) + '" text-anchor="middle" font-size="12.5" font-weight="800" fill="' + (gesucht === 'u' ? 'var(--mk)' : 'var(--a-dunkel)') + '">' + (gesucht === 'u' && !geloest ? 'u = ?' : 'u = ' + uVal + ' m') + '</text>');
  o.push('</svg>');
  return o.join('');
}

function lkwWegSvg(v, t, s, progress){
  var W = 310, Htot = 96;
  var x0 = 20, x1 = 290, L = x1 - x0;
  var tx = x0 + (L - 36) * Math.max(0, Math.min(1, progress));
  var o = ['<svg viewBox="0 0 ' + W + ' ' + Htot + '" role="img" aria-label="Lastwagen fährt Strecke s">'];
  o.push('<line x1="' + x0 + '" y1="62" x2="' + x1 + '" y2="62" stroke="#555" stroke-width="3" stroke-linecap="round"/>');
  o.push('<line x1="' + x0 + '" y1="62" x2="' + (tx + 18).toFixed(1) + '" y2="62" stroke="var(--a)" stroke-width="4"/>');
  // Kleiner einfacher Lastwagen
  o.push('<g transform="translate(' + tx.toFixed(1) + ' 32)">');
  o.push('<rect x="0" y="4" width="24" height="18" rx="2" fill="var(--af)" stroke="var(--a)" stroke-width="1.5"/>');
  o.push('<rect x="24" y="10" width="12" height="12" rx="2" fill="#fff" stroke="var(--a)" stroke-width="1.5"/>');
  o.push('<circle cx="7" cy="24" r="3.5" fill="#333"/><circle cx="29" cy="24" r="3.5" fill="#333"/>');
  o.push('</g>');
  o.push('<text x="' + (W / 2) + '" y="18" text-anchor="middle" font-size="12" font-weight="800" fill="var(--a-dunkel)">v = ' + v + ' km/h · t = ' + t + ' h</text>');
  o.push('<text x="' + (W / 2) + '" y="84" text-anchor="middle" font-size="12.5" font-weight="800" fill="#111">Strecke s = ' + s + ' km</text>');
  o.push('</svg>');
  return o.join('');
}

/* ---------- Bottom-Sheet Ziffern-Tastatur ---------- */
function openBlatt(opts){
  if (typeof document === 'undefined' || !document.createElement) return;
  var val = String(opts.start != null ? opts.start : '');
  var komma = Boolean(opts.komma);
  var hg = document.createElement('div');
  hg.className = 'blatt-hg';
  hg.innerHTML =
    '<div class="blatt" role="dialog" aria-modal="true" aria-label="' + (opts.titel || 'Zahl eingeben') + '">'
    + '<div class="bkopf"><span>' + (opts.titel || 'Zahl eingeben') + '</span><button type="button" class="x" aria-label="Schliessen"><svg viewBox="0 0 24 24" stroke="#111" stroke-width="2.5" stroke-linecap="round"><path d="M5 5l14 14M19 5L5 19"/></svg></button></div>'
    + '<div class="bwert" id="d5-bw">' + (val || '0') + '</div>'
    + '<p class="bhin" id="d5-bh">' + (opts.hinweis || '') + '</p>'
    + '<div class="tasten">'
      + ['1','2','3','4','5','6','7','8','9', komma ? ',' : 'zur','0', komma ? 'zur' : 'ok'].map(function(k){
          if (k === 'zur') return '<button type="button" class="leise" data-k="zur" aria-label="Löschen">⌫</button>';
          if (k === 'ok') return '<button type="button" class="ok" data-k="ok">OK</button>';
          if (k === ',') return '<button type="button" class="zeichen" data-k=",">,</button>';
          return '<button type="button" data-k="' + k + '">' + k + '</button>';
        }).join('')
    + '</div>'
    + (komma ? '<div class="unter"><button type="button" class="btn prim" id="d5-ok" style="flex:1">Übernehmen</button></div>' : '')
    + '</div>';
  document.body.appendChild(hg);
  var bw = hg.querySelector('#d5-bw');
  var bh = hg.querySelector('#d5-bh');
  function close(){ if (hg.parentNode) hg.parentNode.removeChild(hg); }
  function upd(){ bw.textContent = val === '' ? '0' : val; }
  function commit(){
    var num = Number(val.replace(',', '.'));
    if (isNaN(num) || (opts.min != null && num < opts.min) || (opts.max != null && num > opts.max)){
      bh.className = 'bhin fehler';
      bh.textContent = 'Bitte eine ganze Zahl zwischen ' + fmt(opts.min != null ? opts.min : 1) + ' und ' + fmt(opts.max != null ? opts.max : 50) + ' wählen.';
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
      else if (val.length < 5) val += k;
      upd();
    });
  });
  var okBtn = hg.querySelector('#d5-ok');
  if (okBtn) okBtn.addEventListener('click', commit);
}

MB.d5 = {
  clean: clean,
  fmt: fmt,
  chf: chf,
  H: H,
  wort: wort,
  zTok: zTok,
  shuffle: shuffle,
  r: MB.zufall,
  wahl: MB.wahl,
  glrHtml: glrHtml,
  createWaage: createWaage,
  waageStaticSvg: waageStaticSvg,
  preisStreifenSvg: preisStreifenSvg,
  vergleichStreifenSvg: vergleichStreifenSvg,
  kabelMalSvg: kabelMalSvg,
  beetSvg: beetSvg,
  lkwWegSvg: lkwWegSvg,
  openBlatt: openBlatt
};
})();
