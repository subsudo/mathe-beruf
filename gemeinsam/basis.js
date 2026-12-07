/* Gemeinsame Bausteine der Online-Seiten «Mathematik für die Berufsschule».
   - MB.fmt: Zahlen nach Schweizer Standard (−5, 1000, 15 000, 3,5)
   - MB.Trainer: Endlos-Trainer mit Stufen, eigener Ziffern-Tastatur, sofortiger Rückmeldung und Lösungsweg
   - Offline: registriert sw.js (Seiten bleiben nach dem ersten Besuch ohne Netz verfügbar)
   Speichert nur Rekorde im Browser (localStorage), sendet nichts. */
(function(){
'use strict';
var MINUS = '−', SCHMAL = ' ';
var MB = window.MB = {};

MB.fmt = function(n){
  var neg = n < 0; n = Math.abs(n);
  var s = String(Math.round(n * 1e6) / 1e6).split('.');
  if (n >= 10000) s[0] = s[0].replace(/\B(?=(\d{3})+(?!\d))/g, SCHMAL);
  return (neg ? MINUS : '') + s.join(',');
};
/* Zahl als HTML (bricht nie um) */
MB.z = function(n){ return '<span class="zahl">' + MB.fmt(n) + '</span>'; };
/* Negative Zahl hinter einem Rechenzeichen in Klammern: 3 − (−4) */
MB.zk = function(n){ return n < 0 ? '(' + MB.fmt(n) + ')' : MB.fmt(n); };
MB.M = MINUS;
MB.zufall = function(lo, hi){ return lo + Math.floor(Math.random() * (hi - lo + 1)); };
MB.wahl = function(liste){ return liste[Math.floor(Math.random() * liste.length)]; };
MB.reduziert = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- Offline ---------- */
(function(){
  var skript = document.currentScript && document.currentScript.src;
  if (!skript || !('serviceWorker' in navigator) || location.protocol === 'file:') return;
  var sw = new URL('../sw.js', skript);
  window.addEventListener('load', function(){ navigator.serviceWorker.register(sw.href, { scope: new URL('./', sw).href }).catch(function(){}); });
})();

/* ---------- Speicher (Rekorde) ---------- */
function lies(k){ try { return JSON.parse(localStorage.getItem('mb:' + k)); } catch (e) { return null; } }
function schreib(k, v){ try { localStorage.setItem('mb:' + k, JSON.stringify(v)); } catch (e) {} }
MB.lies = lies; MB.schreib = schreib;

var ICON = {
  x: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19" stroke="#333" stroke-width="2.4" stroke-linecap="round"/></svg>',
  back: '<svg viewBox="0 0 28 28" aria-hidden="true"><path d="M11 6h12a2 2 0 012 2v12a2 2 0 01-2 2H11l-8-8z" fill="none" stroke="#333" stroke-width="2" stroke-linejoin="round"/><path d="M13 11l6 6M19 11l-6 6" stroke="#333" stroke-width="2" stroke-linecap="round"/></svg>'
};
MB.ICON = ICON;

function el(tag, attrs, html){
  var e = document.createElement(tag);
  if (attrs) for (var k in attrs) e.setAttribute(k, attrs[k]);
  if (html != null) e.innerHTML = html;
  return e;
}
var STERNE = ['', '★', '★★', '★★★'];
MB.STERNE = STERNE;

/* ==================================================================
   Trainer
   cfg = {
     schluessel, titel, kopf (Kopfzeile), lead,
     bereiche: [{ id, name, info, gen: function(stufe) -> aufgabe }],
     gemischt: true|false, stufen: [1,2,3], runde: 10, minus: false
   }
   aufgabe = { frage: [Token …, '?'], antwort: Zahl, weg: [HTML …], regel: HTML, tipp: HTML, art: Text }
   Bruch-Antwort: antwort = { g, z, n } (gekürzt; g = Ganze, nur mit gemischt: true). Das Feld hat dann Zähler und Nenner
   (und links die Ganzen). Richtig heisst: Wert stimmt, gekürzt, mit gemischt: true als gemischte Zahl.
   diagnose(w) bekommt bei Brüchen { g, z, n, wert }. genau: true → genau dieser Bruch (Erweitern, nicht kürzen), genauHinweis: Text.
   Token: Zahl, Rechenzeichen-Text oder { html } ; '?' = Antwortfeld
   ================================================================== */
/* Wiederholungssperre: gleiche Aufgabe = gleiche Rechnung UND gleicher Text (bei Textaufgaben ist frage oft nur «? %»). */
MB.aufgabeKey = function(a){ return JSON.stringify([a.frage || a.zahlen, a.satz || '', a.antwort]); };
MB.Trainer = function(cfg){
  var app = document.getElementById('app');
  var RUNDE = cfg.runde || 10;
  var st = { bereich: null, stufe: 1, nr: 0, liste: [], aufg: null, eingabe: '', versuch: 0, serie: 0, start: 0, zuletzt: [], gesperrt: false };
  var gespeichert = lies(cfg.schluessel + ':wahl');
  if (gespeichert){ st.bereich = gespeichert.bereich; st.stufe = gespeichert.stufe || 1; }
  var bereiche = cfg.bereiche.slice();
  if (cfg.gemischt !== false) bereiche.push({ id: 'mix', name: 'Alles gemischt', info: 'von allem etwas', breit: true });
  if (!bereiche.some(function(b){ return b.id === st.bereich; })) st.bereich = bereiche[0].id;
  var stufen = cfg.stufen || [1, 2, 3];
  if (stufen.indexOf(st.stufe) < 0) st.stufe = stufen[0];

  function bereich(id){ for (var i = 0; i < bereiche.length; i++) if (bereiche[i].id === id) return bereiche[i]; }
  function rekordKey(){ return cfg.schluessel + ':rekord:' + st.bereich + ':' + st.stufe; }

  /* ---------- Start ---------- */
  function startSeite(){
    app.innerHTML = '';
    app.appendChild(el('div', { class: 'run' }, cfg.kopf));
    app.appendChild(el('h1', null, cfg.titel));
    if (cfg.lead) app.appendChild(el('p', { class: 'lead' }, cfg.lead));
    app.appendChild(el('h2', { id: 'h-was' }, 'Was möchten Sie üben?'));
    var k = el('div', { class: 'kacheln', role: 'group', 'aria-labelledby': 'h-was' });
    bereiche.forEach(function(b){
      var t = el('button', { type: 'button', class: 'kachel' + (b.breit ? ' breit' : ''), 'aria-pressed': String(b.id === st.bereich), 'data-b': b.id },
        '<b>' + b.name + '</b><span>' + b.info + '</span>');
      t.addEventListener('click', function(){ st.bereich = b.id; k.querySelectorAll('.kachel').forEach(function(x){ x.setAttribute('aria-pressed', String(x === t)); }); rekordZeigen(); });
      k.appendChild(t);
    });
    app.appendChild(k);
    if (stufen.length > 1){
      app.appendChild(el('h2', { id: 'h-stufe' }, 'Stufe'));
      var s = el('div', { class: 'seg', role: 'group', 'aria-labelledby': 'h-stufe' });
      stufen.forEach(function(n){
        var b = el('button', { type: 'button', 'aria-pressed': String(n === st.stufe), 'aria-label': 'Stufe ' + n }, '<span class="stern">' + STERNE[n] + '</span>');
        b.addEventListener('click', function(){ st.stufe = n; s.querySelectorAll('button').forEach(function(x){ x.setAttribute('aria-pressed', String(x === b)); }); rekordZeigen(); });
        s.appendChild(b);
      });
      app.appendChild(s);
    }
    var rk = el('p', { class: 'hinweis', id: 'rek' });
    app.appendChild(rk);
    var los = el('button', { type: 'button', class: 'btn prim voll', style: 'margin-top:18px' }, RUNDE + ' Aufgaben starten');
    los.addEventListener('click', starten);
    app.appendChild(los);
    if (cfg.weiter) app.appendChild(el('a', { class: 'weiter', href: cfg.weiter.url }, '<span><b>' + (cfg.weiter.art || 'Ausprobieren') + '</b><span>' + cfg.weiter.titel + '</span></span><span aria-hidden="true">›</span>'));
    app.appendChild(el('p', { class: 'fuss' }, 'Mathematik für die Berufsschule · FuturX. Diese Seite speichert nur Ihre Rekorde auf diesem Gerät und sendet nichts.'));
    rekordZeigen();
    window.scrollTo(0, 0);
  }
  function rekordZeigen(){
    var r = lies(rekordKey()), p = document.getElementById('rek');
    if (p) p.textContent = r ? 'Ihr Rekord hier: ' + r.p + ' von ' + RUNDE + ' richtig in ' + zeit(r.t) + '.' : 'Noch kein Rekord in dieser Auswahl.';
  }
  function zeit(ms){ var s = Math.round(ms / 1000); return Math.floor(s / 60) + ':' + ('0' + s % 60).slice(-2) + ' min'; }

  /* ---------- Runde ---------- */
  function starten(){
    schreib(cfg.schluessel + ':wahl', { bereich: st.bereich, stufe: st.stufe });
    st.nr = 0; st.liste = []; st.serie = 0; st.start = Date.now();
    rundeSeite(); naechste();
  }
  var dom = {};
  function rundeSeite(){
    app.innerHTML = '';
    var kopf = el('div', { class: 'tkopf' });
    var x = el('button', { type: 'button', class: 'x', 'aria-label': 'Runde beenden' }, ICON.x);
    x.addEventListener('click', startSeite);
    kopf.appendChild(x);
    dom.balken = el('div', { class: 'balken', 'aria-hidden': 'true' }, new Array(RUNDE + 1).join('<i></i>'));
    kopf.appendChild(dom.balken);
    dom.serie = el('div', { class: 'serie', 'aria-live': 'polite' });
    kopf.appendChild(dom.serie);
    app.appendChild(kopf);
    dom.aufgabe = el('div', { class: 'aufgabe' });
    app.appendChild(dom.aufgabe);
    dom.unten = el('div');
    app.appendChild(dom.unten);
  }
  function neueAufgabe(){
    var b = st.bereich === 'mix' ? MB.wahl(cfg.bereiche) : bereich(st.bereich), a, n = 0;
    do { a = b.gen(st.stufe); n++; } while (st.zuletzt.indexOf(MB.aufgabeKey(a)) >= 0 && n < 80);
    st.zuletzt.push(MB.aufgabeKey(a)); if (st.zuletzt.length > 25) st.zuletzt.shift();
    a.bereich = b; return a;
  }
  function naechste(){
    if (st.nr >= RUNDE) return endeSeite();
    st.aufg = neueAufgabe(); st.eingabe = ''; st.neg = false; st.versuch = 0; st.gesperrt = false; st.fehler = 0;
    st.vorstufeAktiv = Boolean(st.aufg.vorstufe);
    st.bruch = typeof st.aufg.antwort === 'object'; st.teile = { g: '', z: '', n: '' }; st.aktiv = 'z';
    var bs = dom.balken.children;
    for (var i = 0; i < bs.length; i++) bs[i].classList.toggle('jetzt', i === st.nr);
    dom.serie.textContent = st.serie >= 3 ? st.serie + ' in Serie' : '';
    var kopf = '<div class="art">' + (st.aufg.art || st.aufg.bereich.name) + ' · Aufgabe ' + (st.nr + 1) + ' von ' + RUNDE + '</div>';
    if (st.aufg.typ === 'ordnen') return ordnenStart(kopf);
    var frage = st.aufg.frage.map(function(t){
      if (t === '?' && st.bruch) return bruchFeldHtml();
      if (t === '?') return '<span class="antwort">' + (cfg.zeichen ? '<button type="button" class="vz" id="vz" aria-label="Vorzeichen plus, antippen zum Wechseln">+</button>' : '') + '<span class="feld leer" id="feld" aria-live="polite"></span></span>';
      if (typeof t === 'number') return MB.z(t);
      if (typeof t === 'object') return t.html;
      return '<span class="op">' + t + '</span>';
    }).join(' ');
    dom.aufgabe.innerHTML = kopf + (st.aufg.satz ? '<p class="satz">' + st.aufg.satz + '</p>' : '') +
      (st.aufg.oben ? '<div class="oben">' + st.aufg.oben + '</div>' : '') +
      '<div class="frage' + (st.vorstufeAktiv ? ' hidden' : '') + '" role="text" aria-label="' + vorlesen(st.aufg.frage) + '">' + frage + '</div><div class="rm" id="rm" aria-live="polite"></div><div class="tippzeile" id="tipp"></div>';
    var vz = document.getElementById('vz');
    if (vz) vz.addEventListener('click', function(){ taste('±'); });
    if (st.bruch) document.getElementById('feld').addEventListener('click', function(e){
      var s = e.target.closest('[data-s]'); if (!s || st.gesperrt) return; st.aktiv = s.dataset.s; bruchZeigen();
    });
    if (st.vorstufeAktiv) return vorstufeZeigen();
    tastatur();
    if (st.bruch) bruchZeigen();
  }
  function vorstufeZeigen(){
    var v = st.aufg.vorstufe;
    dom.unten.innerHTML = '';
    dom.unten.appendChild(el('p', { class: 'vs-titel' }, v.frage));
    var opts = v.mischen ? v.optionen.slice() : v.optionen;
    if (v.mischen) for (var j = opts.length - 1; j > 0; j--){ var k = Math.floor(Math.random() * (j + 1)), t = opts[j]; opts[j] = opts[k]; opts[k] = t; }
    var g = el('div', { class: 'vs-wahl', role: 'group', 'aria-label': v.frage });
    opts.forEach(function(opt){
      var b = el('button', { type: 'button', 'data-vs': opt.id }, '<b>' + opt.label + '</b>' + (opt.sub ? '<span>' + opt.sub + '</span>' : ''));
      b.addEventListener('click', function(){
        if (st.gesperrt || !st.vorstufeAktiv) return;
        var rm = document.getElementById('rm');
        if (opt.id === v.richtig){
          st.gesperrt = true;
          b.classList.add('richtig');
          rm.className = 'rm gut';
          rm.textContent = v.okText || 'Genau richtig!';
          setTimeout(function(){
            st.gesperrt = false; st.vorstufeAktiv = false;
            rm.className = 'rm'; rm.textContent = '';
            var fr = dom.aufgabe.querySelector('.frage');
            if (fr) fr.classList.remove('hidden');
            tastatur();
            if (st.bruch) bruchZeigen();
          }, MB.reduziert ? 250 : 550);
        } else {
          b.classList.add('falsch'); wackeln(b);
          rm.className = 'rm nochmal';
          rm.textContent = (v.hinweis && v.hinweis(opt.id)) || 'Noch nicht. Überlegen Sie, welche Grösse gesucht ist.';
        }
      });
      g.appendChild(b);
    });
    dom.unten.appendChild(g);
  }
  function vorlesen(fr){ return fr.map(function(t){ return t === '?' ? 'Lücke' : typeof t === 'number' ? MB.fmt(t) : typeof t === 'object' ? (t.text || '') : t; }).join(' ').replace(/"/g, ''); }

  function tastatur(){
    dom.unten.innerHTML = '';
    var komma = !st.bruch && (cfg.komma || st.aufg.komma);   /* Dezimalzahl: Komma-Taste statt Vorzeichen */
    var mitZeichen = cfg.zeichen || cfg.minus || st.bruch || komma;
    var t = el('div', { class: 'tasten', role: 'group', 'aria-label': 'Ziffern' });
    var tasten = st.bruch ? ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'wechsel', '0', 'zur'] : komma ? ['1', '2', '3', '4', '5', '6', '7', '8', '9', ',', '0', 'zur'] : mitZeichen ? ['1', '2', '3', '4', '5', '6', '7', '8', '9', '±', '0', 'zur'] : ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'zur', '0', 'ok'];
    tasten.forEach(function(k){
      var b;
      if (k === 'zur') b = el('button', { type: 'button', class: 'leise', 'data-k': 'zur', 'aria-label': 'Löschen' }, ICON.back);
      else if (k === 'ok') b = el('button', { type: 'button', class: 'ok', 'data-k': 'ok' }, 'Prüfen');
      else if (k === 'wechsel') b = el('button', { type: 'button', class: 'zeichen wechsel', 'data-k': 'wechsel', id: 'wechsel' }, '↓ Nenner');
      else if (k === ',') b = el('button', { type: 'button', class: 'zeichen', 'data-k': ',', 'aria-label': 'Komma' }, ',');
      else if (k === '±') b = el('button', { type: 'button', class: 'zeichen', 'data-k': '±', 'aria-label': 'Vorzeichen wechseln' }, '+/' + MINUS);
      else b = el('button', { type: 'button', 'data-k': k }, k);
      t.appendChild(b);
    });
    t.addEventListener('click', function(e){ var b = e.target.closest('[data-k]'); if (b) taste(b.dataset.k); });
    dom.unten.appendChild(t);
    var u = el('div', { class: 'unter' }), ok;
    if (mitZeichen){ ok = el('button', { type: 'button', class: 'btn prim', style: 'flex:2' }, 'Prüfen'); ok.addEventListener('click', function(){ taste('ok'); }); }
    var tipp = el('button', { type: 'button', class: 'btn' }, 'Tipp');
    tipp.addEventListener('click', function(){ zeigeTipp(); tipp.disabled = true; });
    var loes = el('button', { type: 'button', class: 'btn' }, mitZeichen ? 'Lösung' : 'Lösung zeigen');
    loes.addEventListener('click', function(){ if (!st.gesperrt) loesung(false); });
    u.appendChild(tipp); if (ok) u.appendChild(ok); u.appendChild(loes);
    dom.unten.appendChild(u);
  }
  function zeigeTipp(){ var t = document.getElementById('tipp'); if (t && st.aufg.tipp) t.innerHTML = st.aufg.tipp; }
  function vzZeigen(neg){
    var vz = document.getElementById('vz'); if (!vz) return;
    vz.textContent = neg ? MINUS : '+';
    vz.classList.toggle('neg', neg);
    vz.setAttribute('aria-label', 'Vorzeichen ' + (neg ? 'minus' : 'plus') + ', antippen zum Wechseln');
  }
  function feldZeigen(){
    var f = document.getElementById('feld'); if (!f) return;
    if (cfg.zeichen){ f.textContent = st.eingabe; vzZeigen(st.neg); document.getElementById('vz').classList.remove('falsch'); }
    else f.textContent = st.eingabe.replace('-', MINUS);
    f.classList.toggle('leer', st.eingabe === '');
    f.classList.remove('falsch');
  }
  function wertDerEingabe(){
    var s = st.eingabe.replace(',', '.');
    if (cfg.zeichen) return (st.neg ? -1 : 1) * Number(s) || 0;
    return Number(s);
  }
  function eingabeText(){ return MB.fmt(wertDerEingabe()); }
  function taste(k){
    if (st.gesperrt || st.aufg.typ === 'ordnen') return;
    if (st.bruch) return bruchTaste(k);
    var mitKomma = cfg.komma || st.aufg.komma;
    if (k === 'zur') st.eingabe = st.eingabe.slice(0, -1);
    else if (k === '±'){ if (cfg.zeichen) st.neg = !st.neg; else st.eingabe = st.eingabe.charAt(0) === '-' ? st.eingabe.slice(1) : '-' + st.eingabe; }
    else if (k === 'ok') return pruefen();
    else if (k === ','){ if (!mitKomma || st.eingabe.indexOf(',') >= 0) return; st.eingabe = (st.eingabe === '' ? '0' : st.eingabe === '-' ? '-0' : st.eingabe) + ','; }
    else if (st.eingabe.indexOf(',') >= 0 && st.eingabe.length < 8) st.eingabe += k;
    else if (st.eingabe.replace('-', '').length < (mitKomma ? 8 : 7)) st.eingabe = (st.eingabe === '0' ? '' : st.eingabe === '-0' ? '-' : st.eingabe) + k;
    feldZeigen();
  }
  function pruefen(){
    var f = document.getElementById('feld'), rm = document.getElementById('rm'), vz = document.getElementById('vz');
    if (st.eingabe === '' || st.eingabe === '-' || st.eingabe.slice(-1) === ','){ wackeln(f); return; }
    var wert = wertDerEingabe(), soll = st.aufg.antwort;
    var mitKomma = cfg.komma || st.aufg.komma;
    st.versuch++;
    if (wert === soll || (mitKomma && Math.abs(wert - soll) < 1e-6)){
      if (vz) vz.classList.add('richtig');
      treffer(f, rm);
    } else if (st.versuch === 1){
      var nurZeichen = (cfg.zeichen || cfg.minus) && Math.abs(wert) === Math.abs(soll) && soll !== 0;
      f.classList.add('falsch'); wackeln(f);
      if (nurZeichen && vz){ vz.classList.add('falsch'); wackeln(vz); f.classList.remove('falsch'); }
      rm.className = 'rm nochmal';
      rm.textContent = nurZeichen ? 'Die Zahl stimmt, das Zeichen nicht.' : (st.aufg.diagnose && st.aufg.diagnose(wert)) || 'Noch nicht. Bitte nochmals.';
      if (!nurZeichen) zeigeTipp();
      st.gesperrt = true;
      setTimeout(function(){ st.gesperrt = false; if (!nurZeichen){ st.eingabe = ''; st.neg = false; } feldZeigen(); }, 900);
    } else { st.hatte = eingabeText(); loesung(true); }
  }
  function treffer(f, rm){
    st.gesperrt = true;
    var erst = st.versuch === 1;
    markiere(erst ? 'ok' : 'nein');
    if (erst){ st.serie++; } else st.serie = 0;
    f.classList.add('richtig', 'hupf');
    rm.className = 'rm gut';
    rm.textContent = erst ? MB.wahl(['Richtig.', 'Genau.', 'Stimmt.', 'Sehr gut.']) : 'Jetzt stimmt es.';
    dom.serie.textContent = st.serie >= 3 ? st.serie + ' in Serie' : '';
    /* Aufgabe mit Bild (z. B. Pizza beim Erweitern): Bild zeigen, weiter erst auf Knopfdruck */
    var bild = st.aufg.bild && st.aufg.bild(null);
    if (bild){
      dom.unten.innerHTML = '';
      dom.unten.appendChild(el('div', { class: 'weg bildweg' }, bild));
      weiterKnopf();
      return;
    }
    setTimeout(function(){ st.nr++; naechste(); }, MB.reduziert ? 700 : 900);
  }
  function weiterKnopf(){
    var b = el('button', { type: 'button', class: 'btn prim voll' }, st.nr + 1 >= RUNDE ? 'Zur Auswertung' : 'Weiter');
    b.addEventListener('click', function(){ st.nr++; naechste(); });
    dom.unten.appendChild(b);
    b.focus({ preventScroll: true });
  }

  /* ---------- Bruch-Antwortfeld: [Ganze] Zähler über Nenner ---------- */
  function ggt(a, b){ while (b){ var t = a % b; a = b; b = t; } return a; }
  function bruchFeldHtml(){
    return '<span class="antwort bf" id="feld" aria-live="polite">' +
      (st.aufg.gemischt ? '<button type="button" class="feld bg" data-s="g" aria-label="Ganze"></button>' : '') +
      '<span class="bst"><button type="button" class="feld bz" data-s="z" aria-label="Zähler"></button><button type="button" class="feld bn" data-s="n" aria-label="Nenner"></button></span></span>';
  }
  function bruchFelder(){ return Array.prototype.slice.call(document.querySelectorAll('#feld .feld')); }
  function bruchZeigen(){
    bruchFelder().forEach(function(e){
      var s = e.dataset.s;
      e.textContent = st.teile[s];
      e.classList.toggle('aktiv', !st.gesperrt && st.aktiv === s);
      e.classList.remove('falsch');
    });
    var w = document.getElementById('wechsel');
    if (w) w.textContent = st.aktiv === 'n' ? '↑ Zähler' : '↓ Nenner';
  }
  function bruchTaste(k){
    var t = st.teile, a = st.aktiv;
    if (k === 'ok') return bruchPruefen();
    if (k === 'wechsel') st.aktiv = a === 'n' ? 'z' : 'n';
    else if (k === 'zur'){
      if (t[a] !== '') t[a] = t[a].slice(0, -1);
      else if (a === 'n') st.aktiv = 'z';
      else if (a === 'z' && st.aufg.gemischt) st.aktiv = 'g';
    }
    else if (/^[0-9]$/.test(k) && t[a].length < 4) t[a] = (t[a] === '0' ? '' : t[a]) + k;
    bruchZeigen();
  }
  function bruchText(g, z, n, mitBruch){ return (g ? MB.fmt(g) + (mitBruch ? ' ' : '') : '') + (mitBruch ? MB.fmt(z) + '/' + MB.fmt(n) : g ? '' : '0'); }
  function bruchHinweis(text, feld){
    var rm = document.getElementById('rm');
    rm.className = 'rm nochmal'; rm.textContent = text;
    if (feld){ st.aktiv = feld; bruchZeigen(); wackeln(document.querySelector('#feld [data-s="' + feld + '"]')); }
  }
  function bruchPruefen(){
    var t = st.teile, a = st.aufg, A = a.antwort, box = document.getElementById('feld'), rm = document.getElementById('rm');
    var G = t.g === '' ? 0 : Number(t.g), mitBruch = t.z !== '' || t.n !== '';
    if (t.g === '' && !mitBruch){ wackeln(box); return; }
    if (mitBruch && t.n === '') return bruchHinweis('Der Nenner fehlt.', 'n');
    if (mitBruch && t.z === '') return bruchHinweis('Der Zähler fehlt.', 'z');
    if (mitBruch && Number(t.n) === 0) return bruchHinweis('Der Nenner kann nicht 0 sein.', 'n');
    var Z = mitBruch ? Number(t.z) : 0, N = mitBruch ? Number(t.n) : 1;
    var sg = A.g || 0, sollZ = sg * A.n + A.z;
    if (a.genau && (G * N + Z) * A.n === sollZ * N && !(Z === A.z && N === A.n && !G)){
      if (st.versuch === 0) st.versuch = 1;
      return bruchHinweis(a.genauHinweis || 'Der Wert stimmt. Der Nenner soll aber ' + MB.fmt(A.n) + ' sein.', null);
    }
    if ((G * N + Z) * A.n === sollZ * N){
      var gekuerzt = a.genau || !mitBruch || Z === 0 || ggt(Z, N) === 1;
      var ganz = A.z === 0, echt = !mitBruch || (ganz ? N === 1 && !G : Z < N || !a.gemischt) && !(G && Z >= N);
      if (!gekuerzt || !echt){
        if (st.versuch === 0) st.versuch = 1;
        return bruchHinweis(!gekuerzt ? 'Der Wert stimmt. Kürzen Sie noch.' : ganz ? 'Stimmt. Schreiben Sie es als ganze Zahl.' : 'Stimmt. Schreiben Sie es als gemischte Zahl.', null);
      }
      st.versuch++;
      bruchFelder().forEach(function(e){ e.classList.remove('aktiv'); e.classList.add('richtig'); });
      treffer(box, rm);
      return;
    }
    st.versuch++;
    if (st.versuch === 1){
      bruchFelder().forEach(function(e){ e.classList.remove('aktiv'); e.classList.add('falsch'); });
      wackeln(box);
      rm.className = 'rm nochmal';
      rm.textContent = (a.diagnose && a.diagnose({ g: G, z: Z, n: N, wert: (G * N + Z) / N })) || 'Noch nicht. Bitte nochmals.';
      zeigeTipp();
      st.gesperrt = true;
      setTimeout(function(){ st.gesperrt = false; st.teile = { g: '', z: '', n: '' }; st.aktiv = a.gemischt ? 'g' : 'z'; bruchZeigen(); }, 900);
    } else { st.hatte = bruchText(G, Z, N, mitBruch); st.falsch = { g: G, z: Z, n: N, wert: (G * N + Z) / N }; loesung(true); }
  }

  function wackeln(f){ if (!f) return; f.classList.remove('wackeln'); void f.offsetWidth; f.classList.add('wackeln'); }
  function markiere(c){ var b = dom.balken.children[st.nr]; if (b){ b.classList.remove('jetzt'); b.classList.add(c); } }
  function loesung(nachFehler){
    st.gesperrt = true; st.serie = 0; markiere('nein');
    var f = document.getElementById('feld'), rm = document.getElementById('rm'), soll = st.aufg.antwort;
    if (st.bruch){
      st.teile = { g: soll.g ? String(soll.g) : '', z: soll.z ? String(soll.z) : '', n: soll.z ? String(soll.n) : '' };
      bruchZeigen();
      bruchFelder().forEach(function(e){ e.classList.remove('aktiv', 'falsch'); e.classList.add('loesung'); });
      if (!soll.z){ var bs = document.querySelector('#feld .bst'); if (bs) bs.style.display = 'none'; }
    }
    else if (cfg.zeichen){ f.textContent = MB.fmt(Math.abs(soll)); vzZeigen(soll < 0); document.getElementById('vz').classList.remove('falsch'); document.getElementById('vz').classList.add('loesung'); }
    else f.textContent = MB.fmt(soll);
    if (!st.bruch){ f.classList.remove('leer', 'falsch'); f.classList.add('loesung'); }
    rm.className = 'rm info'; rm.textContent = nachFehler ? 'Sie hatten ' + st.hatte + '. So geht es:' : 'Lösungsweg:';
    document.getElementById('tipp').innerHTML = '';
    dom.serie.textContent = '';
    dom.unten.innerHTML = '';
    var w = el('div', { class: 'weg' }, '<div class="titel">' + (st.aufg.wegTitel || 'Lösungsweg') + '</div><ol>' + st.aufg.weg.map(function(l){ return '<li>' + l + '</li>'; }).join('') + '</ol>' + ((st.aufg.bild && st.aufg.bild(nachFehler ? st.falsch : null)) || '') + (st.aufg.regel ? '<div class="regel">' + st.aufg.regel + '</div>' : ''));
    dom.unten.appendChild(w);
    weiterKnopf();
  }

  /* ---------- Aufgabentyp «Ordnen»: Karten von der kleinsten zur grössten antippen ---------- */
  function ordnenStart(kopf){
    var a = st.aufg; a.gelegt = [];
    dom.aufgabe.innerHTML = kopf + '<div class="zg" id="zg"></div><p class="auftrag" id="auftrag">Tippen Sie die <b>kleinste</b> Zahl an.</p><div class="rm" id="rm" aria-live="polite"></div>';
    dom.aufgabe.classList.add('ordnen');
    ordnenLinie(-1);
    dom.unten.innerHTML = '';
    var k = el('div', { class: 'karten', role: 'group', 'aria-label': 'Zahlen zum Ordnen' });
    a.zahlen.forEach(function(z, i){ k.appendChild(el('button', { type: 'button', class: 'karte', 'data-i': i }, MB.fmt(z))); });
    k.addEventListener('click', function(e){ var b = e.target.closest('.karte'); if (b) ordnenTipp(b); });
    dom.unten.appendChild(k);
    var u = el('div', { class: 'unter' });
    var tipp = el('button', { type: 'button', class: 'btn' }, 'Tipp');
    tipp.addEventListener('click', function(){ var rm = document.getElementById('rm'); rm.className = 'rm info'; rm.innerHTML = 'Negative Zahlen sind kleiner als 0. Bei negativen Zahlen ist die mit der grösseren Zahl hinter dem Minus die kleinere: ' + MINUS + '12 ist kleiner als ' + MINUS + '2.'; tipp.disabled = true; });
    u.appendChild(tipp);
    dom.unten.appendChild(u);
  }
  function ordnenLinie(neu){
    var a = st.aufg, box = document.getElementById('zg'), W = Math.max(280, box.clientWidth), H = 92, Y = 62;
    var lo = Math.min(0, Math.min.apply(null, a.zahlen)), hi = Math.max(0, Math.max.apply(null, a.zahlen));
    var pad = 24, X = function(v){ return pad + (v - lo) / ((hi - lo) || 1) * (W - 2 * pad); };
    var o = ['<svg viewBox="0 0 ' + W + ' ' + H + '" width="' + W + '" height="' + H + '" aria-hidden="true">',
      '<line x1="6" y1="' + Y + '" x2="' + (W - 6) + '" y2="' + Y + '" stroke="#333" stroke-width="2"/>',
      '<line x1="' + X(0) + '" y1="' + (Y - 7) + '" x2="' + X(0) + '" y2="' + (Y + 7) + '" stroke="#333" stroke-width="2.5"/>',
      '<text x="' + X(0) + '" y="' + (Y + 24) + '" text-anchor="middle" font-size="15" font-weight="800" fill="#333">0</text>',
      // «kleiner» / «grösser» nur, wenn die 0 nicht am Rand steht (sonst überdecken sie sich)
      X(0) > 70 ? '<text x="8" y="' + (Y + 24) + '" font-size="12" fill="#666">kleiner</text>' : '',
      X(0) < W - 70 ? '<text x="' + (W - 8) + '" y="' + (Y + 24) + '" text-anchor="end" font-size="12" fill="#666">grösser</text>' : ''];
    var letzte = [];
    a.gelegt.forEach(function(v, i){
      var x = X(v), reihe = 0;
      letzte.forEach(function(l){ if (Math.abs(l.x - x) < 44 && l.r === reihe) reihe = 1 - reihe; });
      letzte.push({ x: x, r: reihe });
      var y = reihe ? 2 : 26, bw = Math.max(36, MB.fmt(v).length * 10 + 12);
      o.push('<g' + (i === neu ? ' class="fade" opacity="0" data-neu="1"' : '') + '>' +
        '<line x1="' + x + '" y1="' + (y + 22) + '" x2="' + x + '" y2="' + (Y + 6) + '" stroke="#2e7d4f" stroke-width="2"/>' +
        '<rect x="' + (x - bw / 2) + '" y="' + y + '" width="' + bw + '" height="24" rx="5" fill="#fff" stroke="#2e7d4f" stroke-width="2"/>' +
        '<text x="' + x + '" y="' + (y + 17) + '" text-anchor="middle" font-size="15" font-weight="800" fill="#111">' + MB.fmt(v) + '</text></g>');
    });
    o.push('</svg>');
    box.innerHTML = o.join('');
    var n = box.querySelector('[data-neu]');
    if (n) setTimeout(function(){ n.setAttribute('opacity', '1'); }, 30);
  }
  function ordnenTipp(b){
    if (st.gesperrt) return;
    var a = st.aufg, v = a.zahlen[Number(b.dataset.i)], rest = a.zahlen.filter(function(z){ return a.gelegt.indexOf(z) < 0; });
    var min = Math.min.apply(null, rest), rm = document.getElementById('rm');
    if (v === min){
      a.gelegt.push(v); b.classList.add('gelegt'); b.disabled = true;
      dom.unten.querySelectorAll('.karte').forEach(function(k){ k.classList.remove('falsch', 'zeige'); });
      ordnenLinie(a.gelegt.length - 1);
      rm.className = 'rm'; rm.textContent = '';
      if (a.gelegt.length === a.zahlen.length){
        st.gesperrt = true;
        var gut = st.fehler === 0;
        markiere(gut ? 'ok' : 'nein'); if (gut) st.serie++; else st.serie = 0;
        dom.serie.textContent = st.serie >= 3 ? st.serie + ' in Serie' : '';
        rm.className = 'rm gut'; rm.textContent = gut ? 'Richtig geordnet.' : 'Geschafft. Jetzt ist alles in der richtigen Reihenfolge.';
        document.getElementById('auftrag').innerHTML = a.gelegt.map(MB.fmt).join(' &lt; ');
        setTimeout(function(){ dom.aufgabe.classList.remove('ordnen'); st.nr++; naechste(); }, gut ? 1100 : 2000);
      } else document.getElementById('auftrag').innerHTML = 'Jetzt die <b>nächstgrössere</b> Zahl.';
    } else {
      st.fehler++;
      b.classList.add('falsch'); wackeln(b);
      rm.className = 'rm nochmal';
      rm.textContent = v < 0 && min < 0 ? 'Es gibt eine kleinere Zahl. Bei negativen Zahlen gilt: je grösser die Zahl nach dem Minus, desto kleiner.' : 'Es gibt eine kleinere Zahl. Je weiter links, desto kleiner.';
      if (st.fehler >= 2){
        dom.unten.querySelectorAll('.karte').forEach(function(k){ if (a.zahlen[Number(k.dataset.i)] === min) k.classList.add('zeige'); });
      }
    }
  }

  /* ---------- Ende ---------- */
  function endeSeite(){
    var p = app.querySelectorAll('.balken i.ok').length, t = Date.now() - st.start;
    var alt = lies(rekordKey()), neu = !alt || p > alt.p || (p === alt.p && t < alt.t);
    if (neu && p > 0) schreib(rekordKey(), { p: p, t: t });
    var satz = p === RUNDE ? 'Alles richtig. Stark!' : p >= RUNDE * .8 ? 'Sehr gut.' : p >= RUNDE / 2 ? 'Gut. Mit jeder Runde geht es leichter.' : 'Schauen Sie sich die Lösungswege an und versuchen Sie es nochmals.';
    var punkte = Array.prototype.map.call(app.querySelectorAll('.balken i'), function(i){ return '<i class="' + (i.classList.contains('ok') ? 'ok' : 'nein') + '"></i>'; }).join('');
    app.innerHTML = '';
    app.appendChild(el('div', { class: 'run' }, cfg.kopf));
    var e = el('div', { class: 'ende' },
      '<div class="art">' + bereich(st.bereich).name + ' · Stufe <span class="stern">' + STERNE[st.stufe] + '</span></div>' +
      '<div class="gross" aria-label="' + p + ' von ' + RUNDE + ' richtig">' + p + '<small> / ' + RUNDE + '</small></div>' +
      '<div class="punkte" aria-hidden="true">' + punkte + '</div>' +
      '<p><b>' + satz + '</b></p><p class="hinweis">Zeit: ' + zeit(t) + '. Beim ersten Versuch richtig zählt.</p>' +
      (neu && p > 0 ? '<span class="rekord">Neuer Rekord</span>' : alt ? '<p class="hinweis">Rekord: ' + alt.p + ' von ' + RUNDE + ' in ' + zeit(alt.t) + '</p>' : ''));
    app.appendChild(e);
    var z = el('div', { class: 'zeile', style: 'margin-top:24px;flex-direction:column' });
    var noch = el('button', { type: 'button', class: 'btn prim' }, 'Nochmals ' + RUNDE + ' Aufgaben');
    noch.addEventListener('click', starten);
    z.appendChild(noch);
    if (p >= RUNDE * .8 && stufen.indexOf(st.stufe + 1) >= 0){
      var hoch = el('button', { type: 'button', class: 'btn' }, 'Schwieriger: Stufe <span class="stern">' + STERNE[st.stufe + 1] + '</span>');
      hoch.addEventListener('click', function(){ st.stufe++; starten(); });
      z.appendChild(hoch);
    }
    var and = el('button', { type: 'button', class: 'btn' }, 'Andere Auswahl');
    and.addEventListener('click', startSeite);
    z.appendChild(and);
    app.appendChild(z);
    noch.focus({ preventScroll: true });
  }

  /* Tastatur am Computer */
  document.addEventListener('keydown', function(e){
    if (!document.getElementById('feld') || e.ctrlKey || e.metaKey || e.altKey) return;
    if (/^[0-9]$/.test(e.key)) taste(e.key);
    else if (e.key === 'Backspace') taste('zur');
    else if (e.key === 'Enter'){ if (st.gesperrt) return; taste('ok'); }
    else if (e.key === '-' && (cfg.minus || cfg.zeichen)) taste('±');
    else if ((e.key === ',' || e.key === '.') && st.aufg && st.aufg.komma) taste(',');
    else if (st.bruch && (e.key === '/' || e.key === 'ArrowDown' || e.key === 'ArrowUp' || e.key === 'Tab')) taste('wechsel');
    else return;
    e.preventDefault();
  });

  startSeite();
};
})();
