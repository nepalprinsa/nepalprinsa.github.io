/* Socials: a phone to unlock and flick through. Posts are chosen by hand in content.json (never a live feed). Only https links are used; videos load when clicked. */
(function () {
  'use strict';
  var P = window.PIB, el = P.el, $ = function (s) { return document.querySelector(s); }, calm = matchMedia('(prefers-reduced-motion: reduce)');
  var hold = $('[data-hold]'), phone = $('[data-phone]'), lock = $('.screen--lock'), feed = $('[data-feed]'), keys = $('[data-keys]'), prev = $('[data-prev]'), home = $('[data-home]'), next = $('[data-next]'), where = $('[data-where]');
  var NAMES = { photos: 'Photos', reels: 'Reels & vlogs', updates: 'Updates' }, posts = [], now = 'lock', at = 0, opener = null;
  function smooth() { return calm.matches ? 'auto' : 'smooth'; }
  function kind(p) { var f = P.slug(p.format); return /reel|vlog|video/.test(f) ? 'reels' : /update|code|text/.test(f) ? 'updates' : 'photos'; }
  function button(t) { var b = el('button', null, t); b.type = 'button'; return b; }

  /* ---------- drawings that hold the place of real posts while the site is a draft ---------- */
  var ART = [
    [['rect', 'a3', { x: 0, y: 0, width: 300, height: 480 }], ['circle', 'a0', { cx: 196, cy: 150, r: 74 }], ['path', 'a2', { d: 'M0 360C70 300 150 320 190 340S270 350 300 330V480H0Z' }], ['path', 'a1', { d: 'M0 420C90 380 180 410 300 390V480H0Z' }]],
    [['rect', 'a1', { x: 0, y: 0, width: 300, height: 480 }], ['circle', 'a0', { cx: 150, cy: 240, r: 122 }], ['circle', 'a3', { cx: 150, cy: 240, r: 78 }], ['circle', 'a2', { cx: 150, cy: 240, r: 60 }], ['path', 'a0', { d: 'M150 268C118 244 116 218 132 212C142 208 148 216 150 224C152 216 158 208 168 212C184 218 182 244 150 268Z' }]],
    [['rect', 'a0', { x: 0, y: 0, width: 300, height: 480 }], ['rect', 'a2', { x: 56, y: 70, width: 188, height: 270 }], ['circle', 'a0', { cx: 190, cy: 140, r: 30 }], ['path', 'a3', { d: 'M56 340V280C110 230 150 290 244 240V340Z' }], ['rect', 'a3', { x: 0, y: 400, width: 300, height: 80 }]],
    [['rect', 'a2', { x: 0, y: 0, width: 300, height: 480 }], ['path', 'a3', { d: 'M96 330H204L190 480H110Z' }], ['path', 'al', { d: 'M150 330V150' }]].concat([[-58, 170], [-58, 235], [58, 200], [58, 265], [0, 120]].map(function (q) { return ['ellipse', 'a0', { cx: 150 + q[0] * .8, cy: q[1], rx: q[0] ? 46 : 22, ry: q[0] ? 20 : 46, transform: q[0] ? 'rotate(' + (q[0] > 0 ? -28 : 28) + ' ' + (150 + q[0] * .8) + ' ' + q[1] + ')' : '' }]; })),
    [['rect', 'a3', { x: 0, y: 0, width: 300, height: 480 }], ['circle', 'a2', { cx: 150, cy: 230, r: 104 }], ['path', 'a0', { d: 'M122 176L206 230L122 284Z' }]],
    [['rect', 'a1', { x: 0, y: 0, width: 300, height: 480 }], ['path', 'a3', { d: 'M0 480L110 250H190L300 480Z' }], ['circle', 'a0', { cx: 150, cy: 176, r: 66 }], ['path', 'al', { d: 'M150 290V320M150 350V390M150 425V470' }]]
  ];
  function draw(i) {
    var ns = 'http://www.w3.org/2000/svg', s = document.createElementNS(ns, 'svg'); s.setAttribute('viewBox', '0 0 300 480'); s.setAttribute('preserveAspectRatio', 'xMidYMid slice'); s.setAttribute('class', 'art'); s.setAttribute('aria-hidden', 'true');
    ART[i].forEach(function (a) { var n = document.createElementNS(ns, a[0]); n.setAttribute('class', a[1]); Object.keys(a[2]).forEach(function (k) { if (a[2][k] !== '') n.setAttribute(k, a[2][k]); }); s.append(n); }); return s;
  }
  function samples() {
    return [['photo', 0], ['reel', 4], ['photo', 1], ['update'], ['photo', 2], ['vlog', 5], ['update'], ['photo', 3]].map(function (x) { return { format: x[0], platform: 'Platform', date: 'Date', caption: 'Sample ' + x[0], art: x[1], sample: true }; });
  }

  /* ---------- one post ---------- */
  function card(p) {
    var k = kind(p), t = typeof p.thumbnail === 'string' ? { src: p.thumbnail } : p.thumbnail, has = p.art != null || (t && t.src); if (!has) k = 'updates';
    var a = el('article', 'post post--' + k), words = el('div', 'post__words'), h = el('h3', 'post__cap'), go = el('p', 'post__go'), pic;
    if (has) { pic = el('div', 'post__pic'); if (p.art != null) pic.append(draw(p.art), el('p', null, 'Your ' + p.format + ' here')); else { var im = P.img(t); im.draggable = false; pic.append(im); } a.append(pic); }
    var from = [p.platform, p.date].filter(Boolean).join(' · '); if (from) words.append(el('p', 'post__from', from));
    if (p.sample) h.textContent = p.caption; else {
      h.append(P.out(el('a', null, p.caption || p.platform || 'Open this post'), p.originalUrl));
      if (pic && P.safe(p.embedUrl)) { var b = button('Play here'); b.append(el('span', 'pib-sr', ': ' + (p.caption || 'video'))); b.addEventListener('click', function () { var v = el('iframe'); v.src = P.safe(p.embedUrl); v.title = p.caption || 'Video'; v.allow = 'fullscreen; encrypted-media; picture-in-picture'; a.still = a.still || [].slice.call(pic.childNodes); pic.replaceChildren(v); v.focus(); }); go.append(b); }
      var see = P.out(el('a', null, 'See the post ↗'), p.originalUrl); see.append(el('span', 'pib-sr', ': ' + (p.caption || p.platform || ''))); go.append(see);
    }
    words.append(h); if (go.childNodes.length) words.append(go); a.append(words); a.dataset.kind = k; a.post = p; a.pic = pic; return a;
  }
  function quiet(a) { if (a.still) { a.pic.replaceChildren.apply(a.pic, a.still); a.still = null; } } // a video stops when it is flicked away

  /* ---------- moving between screens ---------- */
  function show(id, from, silent) {
    var was = now; now = id; phone.dataset.now = id;
    if (from) { var r = from.getBoundingClientRect(), g = $('.phone__glass').getBoundingClientRect(), s = $('[data-screen="' + id + '"]'); s.style.setProperty('--ox', (r.left + r.width / 2 - g.left) + 'px'); s.style.setProperty('--oy', (r.top + r.height / 2 - g.top) + 'px'); }
    document.querySelectorAll('[data-screen]').forEach(function (s) { s.inert = s.dataset.screen !== id; });
    keys.inert = id === 'lock'; home.textContent = id === 'home' ? 'Lock' : 'Home';
    tilt(0, 0); tone(); if (id !== 'feed') [].forEach.call(feed.children, quiet);
    if (silent) return;
    if (innerWidth <= 820) phone.scrollIntoView({ behavior: smooth(), block: 'center' });
    (id === 'lock' ? $('[data-unlock]') : id === 'feed' ? feed : id === 'home' && was !== 'lock' && opener && opener.isConnected ? opener : $('[data-screen="' + id + '"]')).focus({ preventScroll: true });
    history.replaceState(null, '', id === 'find' ? '#find' : id === 'feed' && feed.app.hash ? '#' + feed.app.hash : location.pathname + location.search);
  }
  function tone() { var p = feed.children[at]; if (now === 'feed' && p) hold.dataset.tone = p.dataset.kind; else delete hold.dataset.tone; }
  function open(app, from, silent) {
    opener = from && from.closest('[data-apps]') ? from : null;
    if (app.find) return show('find', from, silent);
    feed.app = app; feed.replaceChildren.apply(feed, app.posts.map(card)); feed.scrollTop = 0; at = 0; feed.setAttribute('aria-label', app.name); $('[data-feed-name]').textContent = app.name;
    show('feed', from, silent); count();
  }
  function count() { var n = feed.children.length; where.textContent = at + 1 + ' of ' + n; prev.disabled = at === 0; next.disabled = at === n - 1; tone(); }
  function go(i) {
    i = Math.max(0, Math.min(feed.children.length - 1, i)); if ((i === 0 && document.activeElement === prev) || (i === feed.children.length - 1 && document.activeElement === next)) feed.focus({ preventScroll: true });
    feed.scrollTo({ top: i * feed.clientHeight, behavior: smooth() });
  }
  feed.addEventListener('scroll', function () { var i = Math.round(feed.scrollTop / feed.clientHeight); if (i === at || !feed.children[i]) return; quiet(feed.children[at]); at = i; count(); }, { passive: true });
  prev.addEventListener('click', function () { go(at - 1); }); next.addEventListener('click', function () { go(at + 1); });
  home.addEventListener('click', function () { show(now === 'home' ? 'lock' : 'home'); });
  phone.addEventListener('keydown', function (e) {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (now === 'feed' && /^(ArrowDown|PageDown|ArrowUp|PageUp)$/.test(e.key)) { e.preventDefault(); go(at + (/Down/.test(e.key) ? 1 : -1)); }
    if (e.key === 'Escape' && (now === 'feed' || now === 'find')) { e.stopPropagation(); show('home'); }
  });

  // Flick with a mouse (fingers already scroll).
  (function () {
    var y0 = null, top0, t0, moved = false;
    feed.addEventListener('pointerdown', function (e) { moved = false; if (e.pointerType !== 'mouse' || e.button) return; y0 = e.clientY; top0 = feed.scrollTop; t0 = e.timeStamp; });
    addEventListener('pointermove', function (e) { if (y0 === null) return; var d = y0 - e.clientY; if (!moved && Math.abs(d) < 6) return; moved = true; feed.classList.add('is-dragging'); feed.scrollTop = top0 + d; });
    addEventListener('pointerup', function (e) {
      if (y0 === null) return; var d = y0 - e.clientY, fast = Math.abs(d) / Math.max(1, e.timeStamp - t0) > .35, i = Math.round(top0 / feed.clientHeight); y0 = null; if (!moved) return;
      go(Math.abs(d) > feed.clientHeight * .3 || fast ? i + Math.sign(d) : i); setTimeout(function () { feed.classList.remove('is-dragging'); }, calm.matches ? 0 : 480);
    });
    addEventListener('pointercancel', function () { y0 = null; feed.classList.remove('is-dragging'); });
    feed.addEventListener('click', function (e) { if (moved) { e.preventDefault(); e.stopPropagation(); } moved = false; }, true);
    feed.addEventListener('dragstart', function (e) { e.preventDefault(); });
  })();

  // Swipe up to unlock.
  (function () {
    var y0 = null, pulled = false, d = 0;
    lock.addEventListener('pointerdown', function (e) { if (e.button || lock.dataset.still) return; y0 = e.clientY; pulled = false; d = 0; });
    addEventListener('pointermove', function (e) { if (y0 === null) return; d = Math.min(0, e.clientY - y0); if (!pulled && d > -6) return; pulled = true; phone.classList.add('is-pulling'); lock.style.setProperty('--pull', d); });
    function end() { if (y0 === null) return; y0 = null; phone.classList.remove('is-pulling'); lock.style.removeProperty('--pull'); if (pulled && d < -70) show('home'); }
    addEventListener('pointerup', end); addEventListener('pointercancel', end);
    lock.addEventListener('click', function (e) { if (pulled) { e.preventDefault(); e.stopPropagation(); } pulled = false; }, true);
    $('[data-unlock]').addEventListener('click', function () { show('home'); });
  })();

  // Locked, the phone leans toward the pointer; unlocked, it holds still to be read.
  function tilt(x, y) { phone.style.setProperty('--ry', x + 'deg'); phone.style.setProperty('--rx', y + 'deg'); }
  hold.addEventListener('pointermove', function (e) { if (e.pointerType !== 'mouse' || calm.matches || now !== 'lock' || phone.classList.contains('is-pulling')) return; var r = hold.getBoundingClientRect(); tilt(((e.clientX - r.left) / r.width - .5) * 16, (.5 - (e.clientY - r.top) / r.height) * 10); });
  hold.addEventListener('pointerleave', function () { tilt(0, 0); });

  function tick() { var d = new Date(); $('[data-time]').textContent = d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }).replace(/\s?[AP]\.?M\.?/i, ''); $('[data-date]').textContent = d.toLocaleDateString('en', { weekday: 'long', month: 'long', day: 'numeric' }); }
  tick(); setInterval(tick, 15000);

  /* ---------- filling it in ---------- */
  function run(c) {
    posts = (c.socialPosts || []).filter(function (p) { return p && p.published && P.safe(p.originalUrl); });
    var people = (c.profiles || []).filter(function (p) { return p && p.platform && P.safe(p.url); }), draft = P.draft;
    if (!posts.length && draft) posts = samples();
    var apps = [], used = Object.keys(NAMES).map(function (k) { return { name: NAMES[k], hash: k, posts: posts.filter(function (p) { var t = p.thumbnail; return (p.art == null && !(t && (t.src || typeof t === 'string')) ? 'updates' : kind(p)) === k; }) }; }).filter(function (a) { return a.posts.length; });
    if (posts.length) apps.push({ name: 'All moments', hash: used.length > 1 ? 'all' : used[0].hash, posts: posts }); if (used.length > 1) apps = apps.concat(used);
    var by = {}; posts.forEach(function (p) { if (p.platform) (by[p.platform] = by[p.platform] || []).push(p); }); if (Object.keys(by).length > 1) Object.keys(by).forEach(function (k) { apps.push({ name: k, hash: P.slug(k), posts: by[k] }); });
    if (people.length || draft) apps.push({ name: 'Find me', hash: 'find', find: true, n: people.length });
    function tell(a) { return a.find ? (a.n ? a.n + (a.n === 1 ? ' place' : ' places') : 'Your profiles') : a.posts.length + (a.posts.length === 1 ? ' moment' : ' moments'); }

    $('[data-apps]').append.apply($('[data-apps]'), apps.map(function (a) { var li = el('li'), b = button(); b.append(el('b', null, a.name), el('span', null, tell(a))); b.addEventListener('click', function () { open(a, b); }); li.append(b); return li; }));
    var notes = (used.length > 1 ? used.slice(0, 2) : apps.slice(0, 1).filter(function (a) { return !a.find; })).concat(apps.filter(function (a) { return a.find; }));
    $('[data-notes]').append.apply($('[data-notes]'), notes.map(function (a, i) { var li = el('li'), b = button(); li.style.setProperty('--i', i); b.append(el('b', null, a.name), el('span', null, a.find ? 'More of me, elsewhere' : tell(a) + ' to look at')); b.addEventListener('click', function () { open(a); }); li.append(b); return li; }));
    if (!apps.length) { var li = el('li'), p = el('p'); p.append(el('b', null, 'No moments here yet'), el('span', null, 'Come back soon to look around.')); li.append(p); $('[data-notes]').append(li); $('[data-unlock]').remove(); lock.dataset.still = 1; }

    var ul = $('[data-people]');
    if (people.length) ul.append.apply(ul, people.map(function (p) { var li = el('li'), a = P.out(el('a'), p.url), d = el('span'), up = el('span', null, '↗'); up.setAttribute('aria-hidden', 'true'); d.append(el('b', null, p.platform)); if (p.handle) d.append(el('small', null, p.handle)); a.prepend(d, up); li.append(a); return li; }));
    else if (draft) ['one', 'two', 'three'].forEach(function (n) { var li = el('li'), p = el('p'), d = el('span'); d.append(el('b', null, 'Your profile ' + n), el('small', null, '@yourname')); p.append(d, el('span', null, '↗')); li.append(p); ul.append(li); });

    function linked() { var k = location.hash.slice(1), a = k && apps.find(function (x) { return x.hash === k; }); if (a) open(a, null, true); }
    linked(); addEventListener('hashchange', linked);
  }
  P.content.then(run, function () { run({}); });
})();
