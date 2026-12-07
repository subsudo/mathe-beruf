/* Rechenstrich: plus und minus in Schritten (Ausprobieren, Heft S. 4 und 6).
   Bildmodell wie im Heft (huepfer in werkzeuge/d1_visual.py): leerer Strich, Abstände ungefähr massstäblich,
   kleine Sprünge mit Mindestbreite, Bogen über dem Strich, Beschriftung «+ 20» im Akzent, Start und Ziel fett.
   Startmodus aus <body data-start="plus|minus">. */
(function(){
'use strict';
var M = MB.M, fmt = MB.fmt;
function op(d){ return (d < 0 ? M : '+') + ' ' + fmt(Math.abs(d)); }
var DUR = MB.reduziert ? 0 : 650;
var AKZENT = '#c8553d';

var WEGE = {
  plus:  [['zerlegen', 'Zerlegen'], ['zehner', 'Auf den Zehner'], ['selbst', 'Selbst']],
  minus: [['schritte', 'Schritte'], ['ergaenzen', 'Ergänzen'], ['verschieben', 'Verschieben'], ['selbst', 'Selbst']]
};
var START = { plus: [48, 27], minus: [75, 28] };
var mode = document.body.getAttribute('data-start') === 'minus' ? 'minus' : 'plus';
var st = { mode: mode, a: START[mode][0], b: START[mode][1], weg: WEGE[mode][0][0], shown: 0, eigen: [], busy: false };

var $ = function(id){ return document.getElementById(id); };
var stage = $('stage');

function teile(b){
  var h = Math.floor(b / 100) * 100, t = Math.floor((b % 100) / 10) * 10, e = b % 10;
  return [h, t, e].filter(function(x){ return x > 0; });
}
function teileText(b){
  var w = [];
  if (b >= 100) w.push('die Hunderter'); if (b % 100 >= 10) w.push('die Zehner'); if (b % 10) w.push('die Einer');
  if (w.length < 2) return 'Die Zahl ist schon rund: ein einziger Sprung genügt.';
  return 'Zuerst ' + w[0] + (w.length === 3 ? ', dann ' + w[1] + ', dann ' + w[2] : ', dann ' + w[1]) + '.';
}
function schiebung(b){ if (b % 10 === 0) return 0; return b % 100 >= 90 ? Math.ceil(b / 100) * 100 - b : Math.ceil(b / 10) * 10 - b; }

/* Plan: Bögen (von, nach), sichtbare Punkte, Ziel. */
function plan(){
  var a = st.a, b = st.b, p = { from: a, jumps: [], target: 0, zielZeigen: false, kopf: '', regel: '', erg: false, vs: false };
  if (st.mode === 'plus'){
    p.target = a + b;
    p.frage = fmt(a) + ' + ' + fmt(b) + ' = <b>?</b>';
    if (st.weg === 'zerlegen'){
      p.jumps = teile(b);
      p.kopf = fmt(a) + ' + ' + fmt(b) + ' = ' + fmt(a) + ' ' + p.jumps.map(op).join(' ');
      p.regel = '<b>Zerlegen.</b> ' + teileText(b);
    } else if (st.weg === 'zehner'){
      var g = (10 - a % 10) % 10;
      if (g === 0){ p.jumps = [b]; p.regel = '<b>Auf den Zehner ergänzen.</b> ' + fmt(a) + ' ist schon ein runder Zehner. Sie können direkt springen.'; }
      else if (b <= g){ p.jumps = [b]; p.regel = '<b>Auf den Zehner ergänzen.</b> ' + fmt(a) + ' braucht ' + g + ' bis zur ' + fmt(a + g) + '. Die Zahl ist kleiner: ein Sprung genügt.'; }
      else { p.jumps = [g, b - g]; p.regel = '<b>Auf den Zehner ergänzen.</b> ' + fmt(a) + ' braucht ' + g + ' bis zur ' + fmt(a + g) + '. Die ' + g + ' nimmt man von der ' + fmt(b) + '.'; }
      p.kopf = fmt(a) + ' + ' + fmt(b) + ' = ' + fmt(a) + ' ' + p.jumps.map(op).join(' ');
    } else {
      p.jumps = st.eigen.slice(); p.zielZeigen = true;
      p.regel = '<b>Selbst springen.</b> Springen Sie so, wie Sie im Kopf rechnen würden. Geht es mit wenigen Sprüngen?';
    }
  } else {
    p.frage = fmt(a) + ' ' + M + ' ' + fmt(b) + ' = <b>?</b>';
    p.target = a - b;
    if (st.weg === 'schritte'){
      p.jumps = teile(b).map(function(x){ return -x; });
      p.kopf = fmt(a) + ' ' + M + ' ' + fmt(b) + ' = ' + fmt(a) + ' ' + p.jumps.map(op).join(' ');
      p.regel = '<b>In Schritten abziehen.</b> ' + teileText(b) + ' Rückwärts springen: nach links.';
    } else if (st.weg === 'ergaenzen'){
      p.erg = true; p.from = b; p.target = a; p.zielZeigen = true;
      var c = b, d = a - b;
      [10, 100].forEach(function(u){ var n = Math.ceil(c / u) * u; if (n > c && n < a){ p.jumps.push(n - c); c = n; } });
      if (a > c) p.jumps.push(a - c);
      if (d === 0) p.jumps = [];
      p.kopf = 'Von ' + fmt(b) + ' bis ' + fmt(a) + '?';
      p.regel = '<b>Ergänzen.</b> Von der kleineren Zahl bis zur grösseren hochzählen, wie beim Rückgeld an der Kasse. Die Sprünge zusammen sind das Resultat.';
    } else if (st.weg === 'verschieben'){
      var s = schiebung(b);
      p.vs = true; p.s = s;
      p.jumps = s ? [s, s] : [];
      p.kopf = s ? fmt(a) + ' ' + M + ' ' + fmt(b) + ' = ' + fmt(a + s) + ' ' + M + ' ' + fmt(b + s) : p.frage;
      p.regel = s ? '<b>Gleich verschieben.</b> Beide Zahlen um ' + s + ' grösser, bis die zweite rund ist. Der Abstand bleibt gleich.'
                  : '<b>Gleich verschieben.</b> ' + fmt(b) + ' ist schon rund. Sie können direkt rechnen.';
    } else {
      p.zielZeigen = true;
      p.jumps = st.eigen.slice();
      p.regel = '<b>Selbst springen.</b> Nach links springen, so wie Sie im Kopf rechnen würden. Geht es mit wenigen Sprüngen?';
    }
  }
  if (!p.vs && !p.erg && p.jumps.length < 2) p.kopf = '';
  if (p.vs){
    p.arcs = p.s ? [[b, b + p.s], [a, a + p.s]] : [];
    p.pts = [b, a];
  } else {
    p.pts = [p.from];
    p.jumps.forEach(function(d){ p.pts.push(p.pts[p.pts.length - 1] + d); });
    p.arcs = p.jumps.map(function(d, j){ return [p.pts[j], p.pts[j + 1]]; });
  }
  return p;
}

/* Leerer Rechenstrich: Abstände ungefähr massstäblich, kleine Sprünge aber mindestens minW breit. */
function layout(values, W){
  var stops = values.filter(function(v, i, s){ return s.indexOf(v) === i; }).sort(function(x, y){ return x - y; });
  var pad = W < 500 ? 30 : 44, inner = W - 2 * pad, pos = {};
  if (stops.length === 1){ pos[stops[0]] = W / 2; return pos; }
  var span = stops[stops.length - 1] - stops[0], minW = W < 500 ? 54 : 70;
  var ws = [], sum = 0;
  for (var i = 1; i < stops.length; i++){ var w = Math.max(minW, (stops[i] - stops[i - 1]) / span * inner); ws.push(w); sum += w; }
  var k = inner / sum, x = pad;
  pos[stops[0]] = x;
  for (var j = 1; j < stops.length; j++){ x += ws[j - 1] * k; pos[stops[j]] = x; }
  return pos;
}

var BASE = 140;
function arcGeom(x1, x2){
  var s = x2 > x1 ? 1 : -1, dx = Math.abs(x2 - x1);
  var y0 = BASE - 9, hh = Math.min(80, 16 + dx * .3);
  return { x1: x1 + s * 4, x2: x2 - s * 4, y0: y0, cx: (x1 + x2) / 2, cy: y0 - 2 * hh, top: y0 - hh, dx: dx };
}
function partial(g, t){
  var q0x = g.x1 + t * (g.cx - g.x1), q0y = g.y0 + t * (g.cy - g.y0);
  var q1x = g.cx + t * (g.x2 - g.cx), q1y = g.cy + t * (g.y0 - g.cy);
  var bx = q0x + t * (q1x - q0x), by = q0y + t * (q1y - q0y);
  return 'M' + g.x1.toFixed(1) + ' ' + g.y0.toFixed(1) + ' Q' + q0x.toFixed(1) + ' ' + q0y.toFixed(1) + ' ' + bx.toFixed(1) + ' ' + by.toFixed(1);
}
function klammer(x1, x2, y, text, farbe, cls){
  return '<g' + (cls || '') + '><path d="M' + x1.toFixed(1) + ' ' + (y - 6) + 'V' + y + 'H' + x2.toFixed(1) + 'V' + (y - 6) + '" fill="none" stroke="' + farbe + '" stroke-width="2"/>' +
    '<text x="' + ((x1 + x2) / 2).toFixed(1) + '" y="' + (y + 20) + '" text-anchor="middle" font-size="16" font-weight="700" fill="' + farbe + '">' + text + '</text></g>';
}

var P;
function zeichne(animIdx, nArcs){
  P = plan();
  if (nArcs == null) nArcs = P.vs ? (st.shown >= 1 ? P.arcs.length : 0) : Math.min(st.shown, P.arcs.length);
  var W = Math.max(300, Math.round(stage.clientWidth)), H = P.vs ? 262 : 200;
  var vals = P.pts.slice(); vals.push(P.target);
  P.arcs.forEach(function(ar){ vals.push(ar[1]); });
  var pos = layout(vals, W), X = function(v){ return pos[v]; };
  var o = ['<svg viewBox="0 0 ' + W + ' ' + H + '" width="' + W + '" height="' + H + '" role="img">',
    '<defs><marker id="pf" viewBox="0 0 10 10" refX="7.5" refY="5" markerWidth="4.4" markerHeight="4.4" orient="auto"><path d="M0 .5L10 5L0 9.5z" fill="' + AKZENT + '"/></marker></defs>',
    '<line x1="8" y1="' + BASE + '" x2="' + (W - 8) + '" y2="' + BASE + '" stroke="#333" stroke-width="2"/>'];
  // Marken
  var marks = [];
  if (P.vs){
    P.pts.forEach(function(v){ marks.push({ v: v, fett: true, i: 0 }); });
    if (nArcs >= 1) marks.push({ v: P.arcs[0][1], fett: true, i: 1 });
    if (nArcs >= 2) marks.push({ v: P.arcs[1][1], fett: true, i: 2 });
  } else {
    P.pts.slice(0, st.shown + 1).forEach(function(v, i){ marks.push({ v: v, i: i, fett: i === 0 || v === P.target }); });
    if (P.zielZeigen && P.pts.slice(0, st.shown + 1).indexOf(P.target) < 0) marks.push({ v: P.target, i: -1, fett: true, ziel: true });
  }
  var letzteX = -999;
  marks.sort(function(m1, m2){ return X(m1.v) - X(m2.v); }).forEach(function(m){
    var x = X(m.v), neu = animIdx >= 0 && m.i === animIdx + 1;
    o.push('<g' + (neu ? ' class="fade" opacity="0" data-land="1"' : '') + '><line x1="' + x.toFixed(1) + '" y1="' + (BASE - 8) + '" x2="' + x.toFixed(1) + '" y2="' + (BASE + 8) + '" stroke="#333" stroke-width="2"/>');
    if (x - letzteX > 30 || m.fett){
      var grau = P.vs && st.shown >= 2 && m.i === 0;
      o.push('<text x="' + x.toFixed(1) + '" y="' + (BASE + 31) + '" text-anchor="middle" font-size="20" font-weight="' + (m.fett ? 800 : 500) + '" fill="' + (grau ? '#999' : '#111') + '">' + fmt(m.v) + '</text>');
      if (!P.vs && (m.ziel || (P.zielZeigen && m.v === P.target))) o.push('<text x="' + x.toFixed(1) + '" y="' + (BASE + 52) + '" text-anchor="middle" font-size="14" font-weight="700" fill="#666">Ziel</text>');
      letzteX = x;
    }
    o.push('</g>');
  });
  // Abstand (nur Verschieben)
  if (P.vs){
    var y1 = BASE + 46;
    o.push(klammer(X(st.b), X(st.a), y1, st.shown >= 2 || !P.s ? 'Abstand ' + fmt(st.a - st.b) : 'Abstand ?', st.shown >= 2 ? '#999' : '#333'));
    if (st.shown >= 2) o.push(klammer(X(st.b + P.s), X(st.a + P.s), y1 + 40, 'Abstand ' + fmt(st.a - st.b), AKZENT, st.vsNeu ? ' class="fade" opacity="0" data-neu="1"' : ''));
  }
  // Bögen
  for (var j = 0; j < nArcs; j++){
    var g = arcGeom(X(P.arcs[j][0]), X(P.arcs[j][1])), anim = j === animIdx;
    o.push('<path id="arc' + j + '" d="' + partial(g, anim ? 0.001 : 1) + '" fill="none" stroke="' + AKZENT + '" stroke-width="2.8" stroke-linecap="round" marker-end="url(#pf)"/>');
    if (g.dx >= 30) o.push('<text' + (anim ? ' class="fade" opacity="0" id="lab' + j + '"' : '') + ' x="' + g.cx.toFixed(1) + '" y="' + (g.top - 10).toFixed(1) + '" text-anchor="middle" font-size="19" font-weight="800" fill="' + AKZENT + '">' + op(P.arcs[j][1] - P.arcs[j][0]) + '</text>');
  }
  o.push('</svg>');
  stage.innerHTML = o.join('');
  stage.firstChild.setAttribute('aria-label', beschreibung());
  var neuEl = stage.querySelector('[data-neu]');
  if (neuEl){ st.vsNeu = false; void neuEl.getBoundingClientRect(); setTimeout(function(){ neuEl.setAttribute('opacity', '1'); }, 30); }
  if (animIdx >= 0 && animIdx < P.arcs.length) return animiere(animIdx, arcGeom(X(P.arcs[animIdx][0]), X(P.arcs[animIdx][1])));
  return Promise.resolve();
}
function beschreibung(){
  var t = 'Rechenstrich.';
  for (var j = 0; j < st.shown && j < P.arcs.length; j++) t += ' Sprung von ' + fmt(P.arcs[j][0]) + ' ' + op(P.arcs[j][1] - P.arcs[j][0]) + ' bis ' + fmt(P.arcs[j][1]) + '.';
  return t;
}
function animiere(j, g){
  return new Promise(function(fertig){
    var path = document.getElementById('arc' + j), lab = document.getElementById('lab' + j);
    var land = stage.querySelectorAll('[data-land]');
    var t0 = null, ende = false;
    // Sicherung: Läuft die Seite im Hintergrund (keine Animationsbilder), wird der Sprung trotzdem fertig.
    setTimeout(function(){ if (!ende) schritt(null); }, DUR + 200);
    function schritt(ts){
      if (ende) return;
      if (ts === null) t0 = -1e9; else if (t0 === null) t0 = ts;
      var t = DUR && ts !== null ? Math.min(1, (ts - t0) / DUR) : 1;
      if (t >= 1) ende = true;
      var e = t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
      path.setAttribute('d', partial(g, Math.max(e, .001)));
      if (lab && t > .35) lab.setAttribute('opacity', '1');
      if (t < 1) requestAnimationFrame(schritt);
      else { land.forEach(function(l){ l.setAttribute('opacity', '1'); }); if (lab) lab.setAttribute('opacity', '1'); setTimeout(fertig, DUR ? 260 : 0); }
    }
    if (DUR) requestAnimationFrame(schritt); else schritt(null);
  });
}

/* Anzeige: Aufgabe oben, Regel, Schritte, Resultat, Knopfleiste */
function chip(f){ return '<button type="button" class="chip" data-edit="' + f + '" aria-label="' + (f === 'a' ? 'Erste Zahl ändern: ' : 'Zweite Zahl ändern: ') + fmt(st[f]) + '">' + fmt(st[f]) + '</button>'; }
function texte(){
  var p = P, li = [], plus = st.mode === 'plus';
  var gl = plus ? fmt(st.a) + ' + ' + fmt(st.b) : fmt(st.a) + ' ' + M + ' ' + fmt(st.b);
  var res = plus ? st.a + st.b : st.a - st.b;
  var fertig = st.shown >= p.jumps.length && (p.vs || p.pts[p.pts.length - 1] === p.target);
  $('gl').innerHTML = chip('a') + '<span class="op">' + (plus ? '+' : M) + '</span>' + chip('b') + '<span class="op">=</span>' +
    (fertig ? '<span class="erg">' + fmt(res) + '</span>' : '<span class="erg offen">?</span>');
  var kopf = '';
  if (p.erg) kopf = 'Von ' + fmt(st.b) + ' bis ' + fmt(st.a) + '?';
  else if (p.vs && p.s) kopf = '= ' + fmt(st.a + p.s) + ' ' + M + ' ' + fmt(st.b + p.s);
  else if (st.weg !== 'selbst' && p.jumps.length > 1) kopf = '= ' + fmt(p.from) + ' ' + p.jumps.map(op).join(' ');
  $('kopf').innerHTML = kopf;
  $('regel').innerHTML = p.regel.replace(/^<b>[^<]*<\/b>\s*/, '');
  if (p.vs){
    if (st.shown >= 1) li.push('<li data-n="1">Beide + ' + p.s + ': ' + fmt(st.a) + ' → ' + fmt(st.a + p.s) + ', ' + fmt(st.b) + ' → ' + fmt(st.b + p.s) + '</li>');
    if (st.shown >= 2) li.push('<li data-n="2">' + fmt(st.a + p.s) + ' ' + M + ' ' + fmt(st.b + p.s) + ' = <b>' + fmt(res) + '</b></li>');
  } else {
    for (var j = 0; j < st.shown && j < p.jumps.length; j++){
      var letzt = j + 1 === p.jumps.length && !p.erg && p.pts[j + 1] === p.target;
      li.push('<li data-n="' + (j + 1) + '">' + fmt(p.pts[j]) + ' ' + op(p.jumps[j]) + ' = ' + (letzt ? '<b>' + fmt(p.pts[j + 1]) + '</b>' : fmt(p.pts[j + 1])) + '</li>');
    }
  }
  $('schritte').innerHTML = li.join('');
  var r = $('resultat'), t;
  if (fertig){
    if (p.erg) t = p.jumps.length ? 'Gesprungen: ' + p.jumps.map(fmt).join(' + ') + ' = <b>' + fmt(res) + '</b>' : 'Die Zahlen sind gleich. Der Abstand ist <b>0</b>.';
    else if (p.vs) t = p.s ? gl + ' = ' + fmt(st.a + p.s) + ' ' + M + ' ' + fmt(st.b + p.s) + ' = <b>' + fmt(res) + '</b>' : gl + ' = <b>' + fmt(res) + '</b>';
    else {
      t = gl + ' = <b>' + fmt(res) + '</b>';
      if (st.weg === 'selbst') t += '<br>Geschafft in ' + p.jumps.length + (p.jumps.length === 1 ? ' Sprung.' : ' Sprüngen.') + (p.jumps.length > Math.max(2, teile(st.b).length) ? ' Mit grösseren Sprüngen geht es schneller.' : ' Sehr gut!');
    }
    r.innerHTML = t; r.classList.remove('hidden');
  } else r.classList.add('hidden');
  var selbst = st.weg === 'selbst';
  $('normal').classList.toggle('hidden', selbst);
  $('sprungwahl').classList.toggle('hidden', !selbst);
  var ende = st.shown >= p.jumps.length;
  $('weiter').disabled = st.busy || ende;
  $('alle').disabled = st.busy || ende;
  $('weiter').textContent = ende ? 'Fertig' : p.vs ? (st.shown === 0 ? 'Verschieben' : 'Abstand zeigen') : st.shown === 0 ? 'Erster Sprung' : 'Nächster Sprung';
  $('weiter').classList.toggle('hidden', ende);
  $('alle').classList.toggle('hidden', ende);
  $('nochmals').classList.toggle('prim', ende);
  if (selbst){
    var rest = Math.abs(p.target - p.pts[p.pts.length - 1]), sg = plus ? 1 : -1;
    $('noch').innerHTML = rest ? 'Noch <span>' + fmt(rest) + '</span> bis ' + fmt(p.target) : 'Ziel erreicht!';
    $('noch').classList.toggle('gut', !rest);
    st.rest = rest; st.sg = sg;
    $('spr').innerHTML = '<button type="button" class="btn prim" id="eingabe"' + (!rest || st.busy || st.eigen.length >= 15 ? ' disabled' : '') + '>' + (st.eigen.length ? 'Nächster Sprung' : 'Sprung eingeben') + '</button>' +
      '<button type="button" class="btn zur" id="zurueck" aria-label="Letzten Sprung löschen"' + (st.busy || !st.eigen.length ? ' disabled' : '') + '>' + MB.ICON.back + '</button>';
  }
}

function neu(){ st.shown = 0; st.eigen = []; zeichne(-1); texte(); }
function sprung(){
  if (st.busy || st.shown >= P.jumps.length) return Promise.resolve();
  st.busy = true; st.shown++; texte();
  var idx = st.shown - 1, fertig = function(){ st.busy = false; texte(); };
  if (P.vs && idx === 0) return zeichne(0, 1).then(function(){ return zeichne(1, 2); }).then(fertig);
  if (P.vs){ st.vsNeu = true; zeichne(-1); return new Promise(function(r){ setTimeout(r, DUR ? 450 : 0); }).then(fertig); }
  return zeichne(idx).then(fertig);
}

/* Zahl ändern: Blatt mit eigener Ziffern-Tastatur */
var blatt = { f: null, wert: '', frisch: true };
function grenze(f){
  if (f === 'sprung') return [1, st.rest];
  if (st.mode === 'plus') return f === 'a' ? [0, 999] : [1, 999];
  return f === 'a' ? [1, 999] : [1, st.a];
}
function blattAuf(f){
  if (st.busy) return;
  blatt.f = f; blatt.wert = f === 'sprung' ? '' : String(st[f]); blatt.frisch = f !== 'sprung';
  var g = grenze(f);
  $('bt').textContent = f === 'sprung' ? (st.sg > 0 ? 'Wie weit nach rechts springen?' : 'Wie weit nach links springen?') : f === 'a' ? (st.mode === 'plus' || st.weg !== 'ergaenzen' ? 'Startzahl' : 'Grössere Zahl') : (st.mode === 'plus' ? 'Zahl dazu' : 'Zahl weg');
  $('bhin').textContent = f === 'sprung' ? 'Noch ' + fmt(st.rest) + ' bis zum Ziel' : 'Zahl von ' + g[0] + ' bis ' + fmt(g[1]);
  $('bhin').classList.remove('fehler');
  blattZeigen();
  $('blatt').classList.remove('hidden');
  document.body.style.overflow = 'hidden';
  $('bok').focus({ preventScroll: true });
}
function blattZu(){ $('blatt').classList.add('hidden'); document.body.style.overflow = ''; blatt.f = null; }
function blattZeigen(){ var w = $('bwert'); w.textContent = blatt.wert === '' ? '' : fmt(Number(blatt.wert)); w.classList.toggle('frisch', blatt.frisch); }
function blattTaste(k){
  if (k === 'zur'){ blatt.wert = blatt.frisch ? '' : blatt.wert.slice(0, -1); blatt.frisch = false; }
  else if (k === 'ok'){
    var g = grenze(blatt.f), v = Number(blatt.wert);
    if (blatt.wert === '' || v < g[0] || v > g[1]){
      var h = $('bhin'); h.classList.add('fehler'); h.classList.remove('wackeln'); void h.offsetWidth; h.classList.add('wackeln'); return;
    }
    if (blatt.f === 'sprung'){ blattZu(); eigenerSprung(st.sg * v); return; }
    st[blatt.f] = v; if (st.mode === 'minus' && st.b > st.a) st.b = st.a;
    blattZu(); neu(); return;
  } else {
    if (blatt.frisch){ blatt.wert = ''; blatt.frisch = false; }
    if (blatt.wert.length < 3) blatt.wert = (blatt.wert === '0' ? '' : blatt.wert) + k;
  }
  $('bhin').classList.remove('fehler');
  blattZeigen();
}
$('btasten').addEventListener('click', function(e){ var b = e.target.closest('[data-k]'); if (b) blattTaste(b.dataset.k); });
$('bzu').addEventListener('click', blattZu);
$('blatt').addEventListener('click', function(e){ if (e.target === $('blatt')) blattZu(); });
document.addEventListener('keydown', function(e){
  if (!blatt.f || e.ctrlKey || e.metaKey || e.altKey) return;
  if (/^[0-9]$/.test(e.key)) blattTaste(e.key);
  else if (e.key === 'Backspace') blattTaste('zur');
  else if (e.key === 'Enter') blattTaste('ok');
  else if (e.key === 'Escape') blattZu();
  else return;
  e.preventDefault();
});
$('gl').addEventListener('click', function(e){ var b = e.target.closest('[data-edit]'); if (b) blattAuf(b.dataset.edit); });

function wegeKnoepfe(){
  $('wege').innerHTML = WEGE[st.mode].map(function(w){
    return '<button type="button" data-weg="' + w[0] + '" aria-pressed="' + (w[0] === st.weg) + '">' + w[1] + '</button>';
  }).join('');
}
$('wege').addEventListener('click', function(e){
  var b = e.target.closest('[data-weg]'); if (!b || st.busy) return;
  st.weg = b.dataset.weg; wegeKnoepfe(); neu();
});
$('weiter').addEventListener('click', sprung);
$('alle').addEventListener('click', function lauf(){
  if (st.shown >= P.jumps.length) return;
  sprung().then(function(){ if (st.shown < P.jumps.length) setTimeout(lauf, DUR ? 120 : 0); });
});
$('nochmals').addEventListener('click', function(){ if (!st.busy) neu(); });
$('neustart').addEventListener('click', function(){ if (!st.busy) neu(); });
$('spr').addEventListener('click', function(e){
  var b = e.target.closest('button'); if (!b || b.disabled || st.busy) return;
  if (b.id === 'zurueck'){ st.eigen.pop(); st.shown = st.eigen.length; zeichne(-1); texte(); return; }
  if (b.id === 'eingabe') blattAuf('sprung');
});
function eigenerSprung(d){
  st.eigen.push(d); st.busy = true; st.shown = st.eigen.length; P = plan(); texte();
  zeichne(st.shown - 1).then(function(){ st.busy = false; texte(); });
}
$('zufall').addEventListener('click', function(){
  if (st.busy) return;
  var r = MB.zufall;
  if (st.mode === 'plus'){ st.a = r(12, 89); do { st.b = r(11, 69); } while (st.b % 10 === 0); }
  else if (st.weg === 'ergaenzen'){ var R = MB.wahl([50, 100, 100, 200, 300]); st.a = R + r(1, 14); st.b = R - r(2, 9); }
  else if (st.weg === 'verschieben'){ st.b = MB.wahl([r(2, 9) * 10 - r(1, 2), r(1, 4) * 100 - r(1, 3)]); st.a = Math.min(999, st.b + r(20, 400)); }
  else { st.a = r(41, 99); do { st.b = r(12, st.a - 6); } while (st.b % 10 === 0); }
  neu();
});
var rt;
window.addEventListener('resize', function(){ clearTimeout(rt); rt = setTimeout(function(){ if (!st.busy) zeichne(-1); }, 120); });

wegeKnoepfe(); neu();
})();
