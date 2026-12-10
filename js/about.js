/* About: a conversation. Fills in the answers from content.json and turns the portrait as they scroll past. */
(function () {
  'use strict';
  var P = window.PIB, el = P.el, $ = function (s) { return document.querySelector(s); }, calm = matchMedia('(prefers-reduced-motion: reduce)');
  var talk = $('[data-talk]');

  /* ---------- what the answers say ---------- */
  function fill(c) {
    var a = c.about || {}, loves = (a.interests || []).filter(Boolean), steps = (c.timeline || []).filter(function (t) { return t && t.title && t.published !== false; });
    if (a.bio) { var bio = $('[data-bio]'); bio.replaceChildren.apply(bio, P.paras(a.bio).map(function (t) { return el('p', t.split(/\s+/).length > 45 ? 'qa__say qa__say--long' : 'qa__say', t); })); $('#story').removeAttribute('data-sample'); }
    if (loves.length) { $('[data-loves]').textContent = loves.join(', ') + ' and everything in between.'; $('#love').removeAttribute('data-sample'); }
    if (steps.length) {
      var ol = $('[data-path]'); ol.replaceChildren.apply(ol, steps.map(function (t) { var li = el('li'), d = el('div'); d.append(el('h3', null, t.title)); if (t.description) d.append(el('p', null, t.description)); li.append(el('p', 'path__when', t.date || ''), d); return li; }));
      $('#timeline').removeAttribute('data-sample');
    }
    if (/^\S+@\S+\.\S+$/.test(c.contactEmail || '')) { $('[data-mail]').hidden = false; $('[data-mail-note]').remove(); }
    (c.profiles || []).forEach(function (p) { if (P.safe(p.url)) $('[data-links]').append(P.out(el('a', null, p.platform), p.url)); });
    if (P.safe(c.resumeUrl)) $('[data-links]').append(P.out(el('a', null, 'Résumé'), c.resumeUrl));
  }

  /* ---------- the portrait ---------- */
  // Drawings that hold the place of real photographs while the site is a draft.
  function draw(key) {
    var ns = 'http://www.w3.org/2000/svg', s = document.createElementNS(ns, 'svg'); s.setAttribute('viewBox', '0 0 400 500'); s.setAttribute('preserveAspectRatio', 'xMidYMid slice'); s.setAttribute('class', 'pict');
    function r(c, x, y, w, h) { return ['rect', { class: c, x: x, y: y, width: w, height: h }]; } function o(c, x, y, q) { return ['circle', { class: c, cx: x, cy: y, r: q }]; } function d(c, p, t) { return ['path', { class: c, d: p, transform: t || '' }]; }
    var art = {
      hello: [r('p1', 0, 0, 400, 500), o('p0', 200, 205, 118), d('p3', 'M40 500C40 380 110 322 200 322S360 380 360 500Z'), o('p2', 200, 205, 82)],
      who: [r('p3', 0, 0, 200, 250), r('p1', 200, 0, 200, 250), r('p0', 0, 250, 200, 250), r('p2', 200, 250, 200, 250)].concat([60, 100, 140].map(function (x, i) { return r('p0', x - 12, 170 - i * 34, 24, 34 + i * 34); }), [o('p3', 285, 125, 54), r('p0', 285, 110, 70, 70), d('ln', 'M40 420C70 300 110 320 100 380S140 440 165 330'), o('p0', 300, 345, 22), o('p0', 268, 375, 22), o('p0', 332, 375, 22), o('p0', 300, 405, 22), o('p3', 300, 375, 20)]),
      between: [r('p0', 0, 0, 400, 500), o('p1', 200, 178, 130), o('p2', 200, 322, 130), d('p3', 'M91.8 250A130 130 0 0 1 308.2 250A130 130 0 0 1 91.8 250Z')],
      story: [r('p0', 0, 0, 400, 500), o('p2', 270, 140, 58), d('p1', 'M0 270C80 190 160 210 220 250S340 250 400 200V500H0Z'), d('p2', 'M0 360C90 300 200 330 400 290V500H0Z'), d('lp', 'M110 500C260 440 60 400 200 370S300 330 262 306')],
      love: [r('p2', 0, 0, 400, 500)].concat([0, 45, 90, 135, 180, 225, 270, 315].map(function (t) { return d('p0', 'M200 225C160 170 165 105 200 80C235 105 240 170 200 225', 'rotate(' + t + ' 200 225)'); }), [o('p3', 200, 225, 40), d('ln', 'M200 372V500M200 450C235 440 255 420 262 392')]),
      timeline: [r('p1', 0, 0, 400, 500), d('p3', 'M0 440H80V370H160V300H240V230H320V160H400V500H0Z'), o('p0', 40, 408, 22), o('p0', 120, 338, 22), o('p0', 200, 268, 22), o('p0', 280, 198, 22), o('p0', 360, 128, 22)],
      mind: [r('p2', 0, 0, 400, 500), d('p0', 'M200 170C150 130 90 130 40 150V370C90 350 150 350 200 390C250 350 310 350 360 370V150C310 130 250 130 200 170Z'), d('p1', 'M200 170C250 130 310 130 360 150V370C310 350 250 350 200 390Z'), d('ln', 'M76 200C110 190 140 194 166 208M76 246C110 236 140 240 166 254M76 292C110 282 140 286 166 300'), o('p3', 282, 250, 40)],
      contact: [r('p3', 0, 0, 400, 500), o('p1', 0, 250, 150), o('p2', 400, 250, 150), o('p0', 200, 250, 36)]
    }[key];
    (art || []).forEach(function (x) { var n = document.createElementNS(ns, x[0]); Object.keys(x[1]).forEach(function (k) { if (x[1][k] !== '') n.setAttribute(k, x[1][k]); }); s.append(n); }); return s;
  }
  var KEYS = ['hello', 'who', 'story', 'timeline', 'love', 'between', 'mind', 'contact'];
  function portrait(c) {
    var box = $('[data-slats]'), pool = [(c.home || {}).portrait].concat((c.about || {}).photos || []).filter(function (m) { return m && m.src; }), slats = [], shown = null, side = 0;
    if (!pool.length && !P.draft) { $('[data-face]').remove(); talk.classList.add('talk--bare'); return function () {}; }
    function which(key) { var i = KEYS.indexOf(key); return pool.length > 1 || !P.draft ? pool[i % pool.length] : i === 0 ? pool[0] : null; }
    if (pool[0] && pool[0].alt) box.setAttribute('aria-label', pool[0].alt);
    for (var i = 0; i < 4; i++) { var s = el('div', 'slat'), t = el('div', 'slat__turn'); s.style.setProperty('--i', i); t.append(el('div', 'slat__side'), el('div', 'slat__side')); s.append(t); box.append(s); slats.push(t); }
    return function (key) {
      var m = which(key), id = m ? m.src : key; if (id === shown) return; var first = shown === null; shown = id;
      if (!first) side++;
      slats.forEach(function (t) { var face = t.children[side % 2], n = m ? P.img(m) : draw(key); if (m) n.alt = ''; face.replaceChildren(n); t.style.setProperty('--turn', side * 180 + 'deg'); });
      var note = $('.slats__note'); if (note) note.hidden = !!m;
    };
  }

  /* ---------- data or design? ---------- */
  function tug() {
    var range = $('[data-tug] input'), out = $('[data-out]'), says = ['In between.', 'Still in between.', 'Always in between.'], n = 0, anim;
    range.addEventListener('input', function () { cancelAnimationFrame(anim); out.textContent = +range.value < 0 ? 'A little more data…' : +range.value > 0 ? 'A little more design…' : ''; });
    range.addEventListener('change', function () {
      var from = +range.value, t0 = null; if (!from) return; out.textContent = says[Math.min(n++, 2)]; cancelAnimationFrame(anim);
      if (calm.matches) { range.value = 0; return; }
      anim = requestAnimationFrame(function go(t) { t0 = t0 || t; var k = Math.min(1, (t - t0) / 900); range.value = from * Math.cos(k * 9) * Math.pow(1 - k, 2.4); if (k < 1) anim = requestAnimationFrame(go); else range.value = 0; });
    });
  }

  /* ---------- the portrait turns as the answers scroll past ---------- */
  function start(c) {
    var face = portrait(c), to = location.hash && document.getElementById(location.hash.slice(1));
    face('hello');
    if (to) to.scrollIntoView({ behavior: 'instant' }); // the page has just been filled in, so find the place again
    var eye = new IntersectionObserver(function (seen) { seen.forEach(function (e) { if (e.isIntersecting) face(e.target.dataset.turn); }); }, { rootMargin: '-48% 0px -48% 0px' });
    document.querySelectorAll('[data-turn]').forEach(function (n) { eye.observe(n); });
  }

  var got = P.content.then(function (c) { return c; }, function () { return {}; });
  got.then(fill); tug();
  document.addEventListener('content-ready', function () { got.then(start); });
})();
