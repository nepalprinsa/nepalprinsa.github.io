/* Studio: the worktable (index.html), and one collection as a contact sheet (collection.html?collection=slug). */
(function () {
  'use strict';
  var P = window.PIB, el = P.el, $ = function (s) { return document.querySelector(s); };
  var one = $('[data-collection]'), root = document.documentElement, calm = matchMedia('(prefers-reduced-motion: reduce)');
  var LETTERS = 'letters-to-the-moon';
  function href(c) { return 'collection.html?collection=' + encodeURIComponent(c.slug); }
  function meta(c) { return [c.medium, c.date].filter(Boolean).join(' · '); }
  function stills(c) { return (c.media || []).filter(function (m) { return m && m.src; }); }

  /* Drawings that hold the place of real photographs while the site is a draft. */
  function draw(shapes, cls) {
    var ns = 'http://www.w3.org/2000/svg', s = document.createElementNS(ns, 'svg'); s.setAttribute('viewBox', '0 0 300 200'); s.setAttribute('preserveAspectRatio', 'xMidYMid slice'); s.setAttribute('aria-hidden', 'true'); s.setAttribute('class', cls || 'art');
    shapes.forEach(function (d) { var n = document.createElementNS(ns, d[0]); Object.keys(d[1]).forEach(function (k) { n.setAttribute(k, d[1][k]); }); s.append(n); }); return s;
  }
  function art(cat, i) {
    if (cat === 'moon') { var k = i % 6; return draw([['rect', { class: 'a', width: 300, height: 200 }], ['circle', { class: 'c', cx: 150, cy: 92, r: 54 }]].concat(k ? [['circle', { class: 'a', cx: 150 + [0, -84, -52, -26, 40, 70][k], cy: 92, r: 54 }]] : [])); }
    if (cat === 'interior-design') return draw([['path', { d: ['M60 30H240V170H60Z M60 105H140 M140 30V62 M140 140V170 M140 62A43 43 0 0 0 97 105 M176 60H222V110H176Z M76 124H120V156H76Z', 'M50 40H250V160H50Z M170 40V92 M170 132V160 M170 132A40 40 0 0 1 210 92 M66 56H130V84H66Z M98 124A16 16 0 1 0 98.1 124 M196 60H234V82H196Z', 'M70 24H230V176H70Z M70 86H118 M160 86H230 M160 86A42 42 0 0 0 118 44 M86 106H150V160H86Z M182 106H216V160H182Z'][i % 3] }]]);
    if (cat === 'handmade') return draw([
      [['path', { class: 'd', d: 'M66 122C56 62 118 38 165 60S222 122 180 152S78 172 66 122' }], ['path', { class: 'b', opacity: .6, d: 'M140 92C150 40 222 28 248 70S240 152 195 152S130 132 140 92' }], ['path', { class: 'a', opacity: .6, d: 'M108 142C130 108 182 110 192 142S160 184 134 174S98 160 108 142' }], ['circle', { class: 'b', cx: 92, cy: 44, r: 6 }], ['circle', { class: 'a', cx: 226, cy: 172, r: 4 }]],
      [['path', { d: 'M128 120C112 140 116 176 132 184H168C184 176 188 140 172 120Z M124 120H176 M150 120C150 92 146 72 150 52 M150 98C164 86 176 80 184 70 M150 106C134 94 124 86 116 76 M158 138L178 128 M154 150L182 136 M152 162L182 148 M156 172L178 162' }], ['circle', { cx: 150, cy: 40, r: 12 }], ['circle', { cx: 190, cy: 61, r: 10 }], ['circle', { cx: 110, cy: 67, r: 10 }], ['circle', { class: 'a', cx: 150, cy: 40, r: 4 }]],
      [['path', { 'stroke-dasharray': '9 6', 'stroke-width': 3, d: 'M150 88C112 60 120 18 150 18S188 60 150 88 M162 100C190 62 232 70 232 100S190 138 162 100 M150 112C188 140 180 182 150 182S112 140 150 112 M138 100C110 138 68 130 68 100S110 62 138 100' }], ['circle', { class: 'c', cx: 150, cy: 100, r: 17 }], ['path', { d: 'M144 94h.1M156 94h.1M144 106h.1M156 106h.1', 'stroke-width': 5, 'stroke-linecap': 'round', class: 'e' }]]
    ][i % 3]);
    return draw([[['rect', { class: 'b', y: 126, width: 300, height: 74 }], ['circle', { class: 'c', cx: 200, cy: 78, r: 30 }]], [['path', { class: 'b', d: 'M0 150L90 70L170 136L228 96L300 152V200H0Z' }], ['path', { class: 'a', d: 'M0 190L120 130L300 182V200H0Z' }]], [['rect', { class: 'a', x: 92, y: 30, width: 116, height: 170 }], ['rect', { class: 'c', x: 104, y: 42, width: 92, height: 158 }], ['circle', { class: 'b', cx: 150, cy: 106, r: 22 }]]][i % 3]);
  }
  function placeholder(cat, i, label) { var f = document.createDocumentFragment(); f.append(art(cat, i)); if (label) f.append(el('span', 'art__label', label)); return f; }

  /* ---------- the table ---------- */
  // A piece: {kind: photo | wide | sheet | film | letter, cat, medium, title, meta, note, href, img, i}
  function samples() {
    function s(kind, cat, medium, i) { return { kind: kind, cat: cat, medium: medium, i: i, title: 'Sample collection', meta: medium + ' · Year', note: 'Write a line here, the way you would on the back of a print.', href: 'collection.html?sample=' + cat }; }
    var I = ['interior-design', 'Interior design'], F = ['photography', 'Photography'], H = 'handmade';
    var set = [s('photo', F[0], F[1], 0), s('sheet', I[0], I[1], 0), s('wide', F[0], F[1], 1), s('sheet', I[0], I[1], 1), s('cloth', H, 'Sewing', 2), s('film', F[0], F[1], 0), s('paint', H, 'Watercolor', 0), { kind: 'letter', cat: 'letters', title: 'Letters to the Moon' }, s('sheet', I[0], I[1], 2), s('sketch', H, 'Sketches', 1)];
    return ORDER.map(function (k) { return set[k]; });
  }
  // Anything that isn't a room or a photograph is handmade: watercolors, sketches, sewing and everything in between.
  function kindOf(medium) { var k = P.slug(medium); return k === 'interior-design' || k === 'photography' ? k : 'handmade'; }
  function made(medium) { return /sew|stitch|textile|fabric|quilt|embroid|knit|crochet/i.test(medium) ? 'cloth' : /sketch|draw|pencil|ink/i.test(medium) ? 'sketch' : 'paint'; }
  function real(all, star) {
    var rest = all.filter(function (c) { return c !== star; }), each = Math.min(3, Math.max(1, Math.floor(10 / (rest.length || 1)))), list = [];
    for (var k = 0; k < each; k++) rest.forEach(function (c) {
      var pics = stills(c), m = pics[k]; if (k && !m) return;
      var cat = kindOf(c.medium), tall = m && m.width && m.height ? m.height > m.width : list.length % 2 === 0;
      list.push({ kind: cat === 'interior-design' ? 'sheet' : cat === 'handmade' ? made(c.medium) : k === 2 ? 'film' : tall ? 'photo' : 'wide', three: pics, cat: cat, medium: c.medium, title: c.title, meta: meta(c), note: (m && m.caption) || c.summary || '', href: href(c), img: m, i: k });
    });
    if (star) list.splice(Math.min(7, list.length), 0, { kind: 'letter', cat: 'letters', title: star.title });
    return list;
  }
  var WIDE = { photo: .92, wide: 1.3, sheet: 1.16, film: .66, letter: 1.3, cloth: .92, sketch: .88, paint: 1.2 };
  function pic(p, i) {
    var s = el('span', 'paper__pic');
    var m = p.kind === 'film' && p.three ? p.three[i - p.i] : p.img;
    if (m) { var im = P.img(m); im.alt = ''; im.draggable = false; if (p.kind !== 'film') im.addEventListener('load', function () { s.style.setProperty('--ar', Math.max(.7, Math.min(1.7, im.naturalWidth / im.naturalHeight)).toFixed(3)); }); s.append(im); }
    else if (P.draft) s.append(placeholder(p.cat, i, p.kind === 'film' ? null : 'Your photo here'));
    return s;
  }
  function paper(p) {
    var n = el('span', 'paper');
    if (p.kind === 'letter') {
      n.classList.add('paper--letter'); var s = draw([['path', { d: 'M0 0L150 110L300 0' }], ['circle', { class: 'a', cx: 150, cy: 104, r: 22 }]]); s.setAttribute('preserveAspectRatio', 'none'); n.append(s);
    } else if (p.kind === 'film') { n.classList.add('paper--film'); n.append(pic(p, p.i), pic(p, p.i + 1), pic(p, p.i + 2)); }
    else {
      if (p.kind !== 'photo') n.classList.add('paper--' + p.kind);
      n.append(pic(p, p.i));
      if (p.kind === 'sheet') { var c = el('span', 'paper__chips'); ['--border', '--accent', '--text', '--background'].forEach(function (v) { var i = el('i'); i.style.setProperty('--c', 'var(' + v + ')'); c.append(i); }); n.append(c); }
    }
    n.append(el('span', 'paper__name', p.kind === 'letter' || !P.draft || p.img ? p.title : p.medium)); return n;
  }

  // Places around the title: how far across, how far down, how far turned.
  // Filled in this order, so even a few pieces spread out.
  var ORDER = [0, 9, 3, 6, 4, 5, 1, 8, 2, 7];
  var SLOTS = [[.105, .25, -7], [.295, .15, 4], [.515, .11, -3], [.73, .17, 5], [.91, .27, -6], [.085, .78, 6], [.275, .87, -4], [.5, .93, 3], [.715, .86, -5], [.905, .77, 6]];

  function worktable(all) {
    var table = $('[data-table]'), ul = $('[data-pieces]'), title = $('.table__title'), box = $('[data-filters]'), chips = [].slice.call(box.querySelectorAll('button')), count = $('[data-count]');
    var star = all.find(function (c) { return c.slug === LETTERS || c.featured; }), list = all.length ? real(all, star) : P.draft ? samples() : [];
    var order = list.map(function (p, i) { return i; }), show = 'all', top = 10, tall = false;
    if (!list.length) { $('[data-none]').hidden = false; box.hidden = true; $('.table__foot').hidden = true; return; }

    list.forEach(function (p, i) {
      var li = el('li', 'piece'), b = el('button'); b.type = 'button'; b.append(paper(p)); li.append(b); ul.append(li);
      b.setAttribute('aria-label', p.kind === 'letter' ? p.title + ': turn off the lights' : 'Pick up: ' + p.title + ', ' + p.medium); b.setAttribute('aria-describedby', 'keys');
      p.li = li; p.b = b; p.paper = b.firstChild; p.tilt = 0;
      b.addEventListener('click', function (e) { if (p.moved && e.detail) return; if (p.kind === 'letter') lights(true); else pick(p); });
      b.addEventListener('keydown', function (e) { var d = { ArrowLeft: [-32, 0], ArrowRight: [32, 0], ArrowUp: [0, -32], ArrowDown: [0, 32] }[e.key]; if (d && !tall && !e.metaKey && !e.ctrlKey && !e.altKey) { e.preventDefault(); move(p, p.x + d[0], p.y + d[1]); } });
      drag(p, b);
    });

    function showing(p) { return show === 'all' || p.cat === show; }
    function put(p, x, y, r, s) { p.x = x; p.y = y; var st = p.li.style; st.setProperty('--x', x.toFixed(1) + 'px'); st.setProperty('--y', y.toFixed(1) + 'px'); st.setProperty('--r', r + 'deg'); st.setProperty('--s', s || 1); }
    function layout() {
      var W = table.clientWidth, n; tall = W < 820; table.classList.toggle('table--tall', tall); table.classList.toggle('is-sorted', show !== 'all');
      list.forEach(function (p) { var on = showing(p); p.li.hidden = tall && !on; p.li.inert = !on; p.li.classList.toggle('is-away', !on); });
      if (tall) {
        n = W < 560 ? 2 : 3; var u = W / n * .74, cols = [], k; for (k = 0; k < n; k++) cols.push(title.offsetTop + title.offsetHeight + k * 26);
        order.forEach(function (j) {
          var p = list[j]; if (!showing(p)) return; p.paper.style.setProperty('--w', Math.min(u * WIDE[p.kind], W / n * .94).toFixed(0) + 'px');
          var c = cols.indexOf(Math.min.apply(null, cols)), h = p.paper.offsetHeight, r = SLOTS[j % SLOTS.length][2] * .6 + p.tilt;
          put(p, (c + .5) * W / n, cols[c] + h / 2, r); cols[c] += h * .97 + 10;
        });
        if (!root.hasAttribute('data-night')) table.style.height = Math.max.apply(null, cols) + 110 + 'px'; return;
      }
      table.style.height = '';
      var H = table.clientHeight, T = 76, B = 70, u2 = Math.min(W * .15, (H - T - B) * .27);
      list.forEach(function (p) { p.paper.style.setProperty('--w', (u2 * WIDE[p.kind] * (list.length > 12 ? .85 : 1)).toFixed(0) + 'px'); });
      var mine = order.filter(function (j) { return showing(list[j]); }), gap = 40, room = W * .84;
      if (show !== 'all') {
        // Chosen pieces come to the middle in neat rows; everything else slides to the edges.
        var scale = 1.55, wid = function (j) { return list[j].paper.offsetWidth * scale; }, total = mine.reduce(function (t, j) { return t + wid(j) + gap; }, -gap);
        if (total > room) { scale = Math.max(.8, scale * room / total); total = mine.reduce(function (t, j) { return t + wid(j) + gap; }, -gap); }
        var rows = Math.ceil(total / room), per = Math.ceil(mine.length / rows);
        for (var r = 0; r < rows; r++) {
          var part = mine.slice(r * per, r * per + per), x = (W - part.reduce(function (t, j) { return t + wid(j) + gap; }, -gap)) / 2;
          part.forEach(function (j, i) { var w = wid(j); put(list[j], x + w / 2, H * (r + 1) / (rows + 1) + 8, [-2, 1.5, -1][i % 3], scale); x += w + gap; });
        }
        order.forEach(function (j, i) { var p = list[j]; if (showing(p)) return; var s = home(p, i, W, H, T, B), left = s[0] < W / 2; put(p, left ? -u2 * .25 : W + u2 * .25, s[1], s[2] * 2); });
      } else order.forEach(function (j, i) { var s = home(list[j], i, W, H, T, B); put(list[j], s[0], s[1], s[2]); });
    }
    function home(p, i, W, H, T, B) {
      if (p.at) return [p.at[0] * W, p.at[1] * H, p.tilt];
      var s = SLOTS[ORDER[i % ORDER.length]], lap = Math.floor(i / SLOTS.length); return [(s[0] + lap * .06 * (s[0] < .5 ? 1 : -1)) * W, T + (s[1] + lap * .1 * (s[1] < .5 ? 1 : -1)) * (H - T - B), s[2] + p.tilt];
    }
    function move(p, x, y) { var W = table.clientWidth, H = table.clientHeight; x = Math.max(20, Math.min(W - 20, x)); y = Math.max(60, Math.min(H - 60, y)); if (show === 'all') p.at = [x / W, y / H]; var st = p.li.style; p.x = x; p.y = y; st.setProperty('--x', x + 'px'); st.setProperty('--y', y + 'px'); st.zIndex = ++top; }
    function drag(p, b) {
      var from = null;
      b.addEventListener('pointerdown', function (e) { p.moved = false; if (e.button || tall) return; from = [e.clientX, e.clientY, p.x, p.y]; p.li.style.zIndex = ++top; b.setPointerCapture(e.pointerId); });
      b.addEventListener('pointermove', function (e) {
        if (!from) return; var dx = e.clientX - from[0], dy = e.clientY - from[1];
        if (!p.moved) { if (Math.hypot(dx, dy) < 6) return; p.moved = true; p.tilt = parseFloat(p.li.style.getPropertyValue('--r')) || 0; p.li.classList.add('is-held'); }
        move(p, from[2] + dx, from[3] + dy);
      });
      function drop() { from = null; p.li.classList.remove('is-held'); }
      b.addEventListener('pointerup', drop); b.addEventListener('pointercancel', drop);
      b.addEventListener('dragstart', function (e) { e.preventDefault(); });
    }

    function sort(key, user) {
      show = key; chips.forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.filter === key); }); layout();
      if (!user) return; var n = list.filter(showing).length; count.textContent = n + (n === 1 ? ' piece' : ' pieces') + ' on the table';
      history.replaceState(null, '', key === 'all' ? location.pathname + location.search : '#' + key);
    }
    var used = chips.filter(function (b) { var on = b.dataset.filter === 'all' || list.some(function (p) { return p.cat === b.dataset.filter; }); b.hidden = !on; return on; });
    if (used.length < 3) box.hidden = true;
    chips.forEach(function (b) { b.addEventListener('click', function () { sort(b.dataset.filter, true); }); });
    $('[data-mix]').addEventListener('click', function () {
      for (var i = order.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = order[i]; order[i] = order[j]; order[j] = t; }
      list.forEach(function (p) { delete p.at; p.tilt = Math.round(Math.random() * 10 - 5); }); layout(); count.textContent = 'Everything moved.';
    });

    /* lights */
    var lamp = $('[data-lights]'), night = $('[data-nightfall]');
    function lights(off) {
      root.toggleAttribute('data-night', off); night.inert = !off; lamp.textContent = off ? 'Turn on the lights' : 'Turn off the lights';
      [box, ul, $('.table__foot')].forEach(function (n) { n.inert = off; }); if (off) { scrollTo({ top: 0, behavior: calm.matches ? 'auto' : 'smooth' }); } else layout();
      lamp.focus({ preventScroll: true });
      history.replaceState(null, '', off ? '#night' : location.pathname + location.search);
    }
    lamp.addEventListener('click', function () { lights(!root.hasAttribute('data-night')); if (show !== 'all') sort('all'); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && root.hasAttribute('data-night')) lights(false); });
    if (star || P.draft) lamp.hidden = false;
    if (star) {
      night.querySelector('[data-f=title]').textContent = star.title; night.querySelector('[data-f=link]').href = href(star);
      var line = night.querySelector('[data-f=summary]'); if (star.summary) line.textContent = star.summary; else line.remove();
    }
    P.content.then(function (c) { var m = (c.home && c.home.moon) || (star && stills(star)[0]); if (m && m.src) { var im = P.img(m); im.alt = ''; $('[data-moon]').append(im); } }, function () {});

    /* picking something up */
    var hand = $('[data-hand]'), h = {}, now = null; hand.querySelectorAll('[data-h]').forEach(function (n) { h[n.dataset.h] = n; });
    function able() { return order.map(function (j) { return list[j]; }).filter(function (p) { return p.kind !== 'letter' && showing(p); }); }
    function turn(on) { h.card.classList.toggle('is-turned', on); h.turn.setAttribute('aria-pressed', on); h.front.setAttribute('aria-hidden', on); h.back.inert = !on; }
    function fit() {
      if (!now || !hand.open) return; var n = h.front.firstChild, w = Math.min(hand.clientWidth - 40, 1100), room = hand.clientHeight - 190;
      for (var i = 0; i < 4; i++) { n.style.setProperty('--w', w.toFixed(0) + 'px'); if (n.offsetHeight <= room) break; w *= room / n.offsetHeight; }
    }
    function hold(p) {
      now = p; var all = able(); turn(false); h.front.replaceChildren(p.paper.cloneNode(true));
      h.where.textContent = p.medium + ', ' + (all.indexOf(p) + 1) + ' of ' + all.length; h.title.textContent = p.title; h.meta.textContent = p.meta; h.note.textContent = p.note; h.note.hidden = !p.note; h.link.href = p.href;
      h.prev.hidden = h.next.hidden = all.length < 2; fit();
    }
    function pick(p) {
      var a = p.paper.getBoundingClientRect(); hold(p); hand.showModal(); fit(); h.turn.focus();
      if (calm.matches || !h.card.animate) return; var b = h.card.getBoundingClientRect();
      h.card.animate([{ transform: 'translate(' + (a.left + a.width / 2 - b.left - b.width / 2) + 'px,' + (a.top + a.height / 2 - b.top - b.height / 2) + 'px) scale(' + a.width / b.width + ') rotate(' + (p.li.style.getPropertyValue('--r') || '0deg') + ')' }, { transform: 'none' }], { duration: 480, easing: 'cubic-bezier(.2,.8,.2,1)' });
    }
    function go(d) { var all = able(); hold(all[(all.indexOf(now) + d + all.length) % all.length]); }
    h.prev.addEventListener('click', function () { go(-1); }); h.next.addEventListener('click', function () { go(1); });
    h.turn.addEventListener('click', function () { turn(!h.card.classList.contains('is-turned')); });
    h.card.addEventListener('click', function () { if (!String(getSelection())) turn(!h.card.classList.contains('is-turned')); });
    h.close.addEventListener('click', function () { hand.close(); });
    hand.addEventListener('close', function () { if (now) { now.li.style.zIndex = ++top; now.b.focus({ preventScroll: true }); } });
    hand.addEventListener('keydown', function (e) { if (e.key === 'ArrowLeft') go(-1); if (e.key === 'ArrowRight') go(1); });

    /* deal everything onto the table */
    var key = location.hash.slice(1); tall = table.clientWidth < 820;
    if (used.some(function (b) { return b.dataset.filter === key; })) show = key;
    sort(show);
    if (!calm.matches && !tall && show === 'all' && key !== 'night') {
      var W = table.clientWidth, H = table.clientHeight; list.forEach(function (p, i) { p.li.style.transition = 'none'; put(p, W / 2, H / 2, (i * 7) % 24 - 12, .9); });
      table.getBoundingClientRect();
      setTimeout(function () { list.forEach(function (p, i) { p.li.style.transition = ''; p.li.style.transitionDelay = i * 45 + 'ms'; }); layout(); setTimeout(function () { list.forEach(function (p) { p.li.style.transitionDelay = ''; }); }, 1400); }, 450);
    }
    if (key === 'night' && !lamp.hidden) lights(true);
    var wait; addEventListener('resize', function () { clearTimeout(wait); wait = setTimeout(function () { layout(); fit(); }, 80); });
    document.fonts.ready.then(function () { if (tall) layout(); }); addEventListener('load', function () { if (tall) layout(); });
  }

  /* ---------- one collection ---------- */
  function frame(i, pic, caption) {
    var li = el('li', 'frame'), f = el('p', 'frame__foot'); f.append(el('span', null, ('0' + (i + 1)).slice(-2))); if (caption) f.append(el('span', null, caption)); li.append(pic, f); return li;
  }
  function loupe(film) {
    if (!matchMedia('(hover:hover) and (pointer:fine)').matches) return;
    var glass = el('div', 'loupe'), seen = null, Z = 2.2; glass.hidden = true; glass.setAttribute('aria-hidden', 'true'); document.body.append(glass);
    function off() { glass.hidden = true; seen = null; }
    film.addEventListener('pointermove', function (e) {
      var pic = e.target.closest('.frame__pic'); if (!pic || pic.querySelector('iframe') || e.pointerType === 'touch') return off();
      var r = pic.getBoundingClientRect();
      if (seen !== pic) { seen = pic; var c = el('div', 'frame__pic'); pic.childNodes.forEach(function (n) { c.append(n.cloneNode(true)); }); c.style.width = r.width + 'px'; c.style.height = r.height + 'px'; glass.replaceChildren(c); glass.hidden = false; }
      glass.style.transform = 'translate(' + e.clientX + 'px,' + e.clientY + 'px)';
      glass.firstChild.style.transform = 'translate(' + (127 - (e.clientX - r.left) * Z) + 'px,' + (127 - (e.clientY - r.top) * Z) + 'px) scale(' + Z + ')';
    });
    film.addEventListener('pointerleave', off); addEventListener('scroll', off, { passive: true }); film.addEventListener('click', off);
  }
  function collection(all) {
    var q = new URLSearchParams(location.search), want = q.get('collection'), sample = P.draft && !want && q.get('sample'), c = all.find(function (x) { return x.slug === want; }), film = $('[data-film]'), k;
    function say(n, v) { n = one.querySelector('[data-p=' + n + ']'); if (v) n.textContent = v; else n.remove(); }
    if (!c) {
      if (want || !P.draft) { one.remove(); $('[data-missing]').hidden = false; document.title = 'Not found · PRINSA in between'; return; }
      var names = { photography: 'Photography', 'interior-design': 'Interior design', handmade: 'Handmade' }, cat = names[sample] ? sample : 'moon';
      if (cat === 'moon') root.setAttribute('data-night', ''); else { say('title', 'Sample collection'); say('kind', names[cat] + ' · Year'); }
      for (k = 0; k < 8; k++) { var d = el('div', 'frame__pic'); d.append(placeholder(cat, k, k === 7 ? 'Your video here' : 'Your photo here')); film.append(frame(k, d, 'Caption')); }
      loupe(film); return;
    }
    if (c.slug === LETTERS) root.setAttribute('data-night', '');
    document.title = c.title + ' · PRINSA in between'; say('title', c.title); say('kind', meta(c)); say('summary', c.summary);
    var media = (c.media || []).filter(function (m) { return m && (m.src || P.safe(m.embedUrl)); }), pics = media.filter(function (m) { return !P.safe(m.embedUrl); }), open = pics.length ? P.lightbox(pics) : null;
    media.forEach(function (m, i) {
      var b = el('button', 'frame__pic'), url = P.safe(m.embedUrl), im; b.type = 'button'; if (m.src) { im = P.img(m); b.append(im); }
      if (url) {
        b.append(el('span', 'frame__play', 'Play' + (m.caption ? ': ' + m.caption : ' video')));
        b.addEventListener('click', function () { var d = el('div', 'frame__pic'), v = el('iframe'); v.src = url; v.title = m.caption || 'Video'; v.allow = 'fullscreen; encrypted-media; picture-in-picture'; d.append(v); b.replaceWith(d); v.focus(); });
      } else { b.append(el('span', 'pib-sr', ' View larger')); b.addEventListener('click', function () { open(pics.indexOf(m)); }); }
      film.append(frame(i, b, m.caption));
    });
    if (media.length) loupe(film); else $('[data-sheet]').remove();
    var next = one.querySelector('[data-next]'), after = all[(all.indexOf(c) + 1) % all.length];
    if (after === c) next.remove(); else { next.href = href(after); next.textContent = 'Next: ' + after.title; }
  }
  function run(all) { if (one) collection(all); else worktable(all); }
  P.content.then(function (c) { return P.live(c.collections); }, function () { return []; }).then(run);
})();
