/* Journal: a book whose pages turn (index.html); one essay by article.html?essay=slug. In an essay, "## " starts a heading and "> " a quote. */
(function () {
  'use strict';
  var P = window.PIB, el = P.el, one = document.querySelector('[data-article]');
  function href(a) { return 'article.html?essay=' + encodeURIComponent(a.slug); }
  function mins(a) { return a.readingMinutes ? a.readingMinutes + ' min read' : ''; }
  function row(a) {
    var li = el('li'), r = el('a', 'rows__row'); r.href = href(a);
    r.append(el('p', 'rows__small', a.date), el('h3', 'rows__big', a.title), el('p', 'rows__small', mins(a))); li.append(r); return li;
  }
  function put(box, sel, items) { var u = box.querySelector(sel); u.replaceChildren.apply(u, items); box.removeAttribute('data-sample'); }
  /* ---------- the book ---------- */
  function page(id, name, bits) { var s = el('section', 'page page--' + id); s.dataset.id = id; s.dataset.name = name || ''; s.append.apply(s, bits); return s; }
  function head(t, href) { var h = el('h2', 'page__title'); h.tabIndex = -1; if (href) { var a = el('a', null, t); a.href = href; h.append(a); } else h.textContent = t; return h; }
  function link(t, to) { var a = el('a', 'pib-btn pib-btn--text', t); a.href = to; return a; }
  function thing(o, by, round) {
    var li = el('li', 'thing'), pic = el('span', 'thing__pic' + (round ? ' thing__pic--round' : '')), src = typeof o.cover === 'string' ? { src: o.cover } : o.cover, d = el('div'), h = el('h3');
    if (src && src.src) { var im = P.img(src); im.alt = ''; pic.append(im); }
    if (P.safe(o.url)) h.append(P.out(el('a', null, o.title), o.url)); else h.textContent = o.title;
    d.append(h); if (by) d.append(el('p', null, by)); if (o.notes) d.append(el('p', 'thing__note', o.notes)); li.append(pic, d); return li;
  }
  function lists(id, title, items, by, round) {
    var out = []; for (var i = 0; i < items.length; i += 3) { var ul = el('ul', 'things'); items.slice(i, i + 3).forEach(function (o) { ul.append(thing(o, o[by], round)); }); out.push(page(id, i ? '' : title, [head(title), ul])); } return out;
  }
  function pagesOf(c) {
    var up = function (x) { return x && x.title && x.published !== false; }, all = P.live(c.articles), books = (c.books || []).filter(up), music = (c.music || []).filter(up), D = P.draft;
    if (!all.length && D) all = [0, 1].map(function () { return { title: 'Sample essay', date: 'Date', readingMinutes: null, summary: 'The opening lines of your essay go here, just enough to make someone turn the page.', draft: true }; });
    if (!books.length && D) books = [0, 1, 2].map(function () { return { title: 'Sample book', author: 'Author', notes: 'What stayed with you.' }; });
    if (!music.length && D) music = [0, 1, 2].map(function () { return { title: 'Sample album', artist: 'Artist', notes: 'Why it is on repeat.' }; });
    var inner = all.map(function (a, i) {
      var to = a.draft ? 'article.html' : href(a), small = [a.date, mins(a)].filter(Boolean).join(' · '), bits = [head(a.title, to)]; if (small) bits.unshift(el('p', 'page__small', small)); if (a.summary) bits.push(el('p', 'page__lines', a.summary)); bits.push(link('Keep reading', to));
      var s = page('essay', a.title, bits); if (!i) s.dataset.anchor = 'essays'; return s;
    }).concat(lists('books', 'On my shelf', books, 'author'), lists('music', 'On repeat', music, 'artist', true));
    var first = [], end = page('end', '', [head('The rest is still being written.'), link('Back to About', '../about/index.html#mind')]);
    if (inner.length) first = [page('contents', '', [head('Inside'), el('ol', 'inside')])];
    var back = page('back', '', [el('p', null, 'PRINSA in between')]), cover = document.querySelector('[data-cover]');
    var list = [cover].concat(first, inner); if (list.length % 2) list.push(page('blank', '', [])); return list.concat(end, back).filter(Boolean);
  }
  function book(c) {
    var tome = document.querySelector('[data-tome]'), foot = document.querySelector('[data-foot]'), prev = document.querySelector('[data-prev]'), next = document.querySelector('[data-next]'), where = document.querySelector('[data-where]');
    var pages = pagesOf(c), leaves = [], at = 0, single, timers = [];
    pages.forEach(function (s, i) { s.dataset.n = i; if (i && i < pages.length - 1) s.append(el('p', 'page__n', String(i))); });
    var toc = pages[1].querySelector('.inside');
    if (toc) pages.forEach(function (s, i) { if (!s.dataset.name) return; var li = el('li'), b = el('button'); b.type = 'button'; b.append(el('span', null, s.dataset.name), el('span', null, String(i))); b.addEventListener('click', function (e) { e.stopPropagation(); open(i); var h = s.querySelector('h2'); if (h) h.focus({ preventScroll: true }); }); li.append(b); toc.append(li); });

    function spot(i) { return single ? i : Math.ceil(i / 2); }          // how many leaves are turned when page i shows
    function seen() { return single ? [at] : [at * 2 - 1, at * 2]; }
    function last() { return single ? pages.length - 1 : leaves.length; }
    function build() {
      var now = single === undefined ? 0 : Math.max(0, seen()[single ? 0 : 1] || 0); if (now >= pages.length) now = pages.length - 1;
      single = matchMedia('(max-width:820px)').matches; tome.replaceChildren(); leaves = []; tome.classList.toggle('tome--one', single);
      for (var i = 0; i < pages.length; i += single ? 1 : 2) {
        var l = el('div', 'leaf'), f = el('div', 'leaf__side'), b = el('div', 'leaf__side leaf__side--back'); f.append(pages[i]); if (!single && pages[i + 1]) b.append(pages[i + 1]); l.append(f, b); tome.append(l); leaves.push(l);
      }
      at = spot(now); rest();
    }
    function rest() {
      leaves.forEach(function (l, i) { l.classList.toggle('is-turned', i < at); l.style.zIndex = i < at ? i + 1 : leaves.length - i; l.style.transitionDelay = ''; });
      state();
    }
    function state() {
      var show = seen(), end = last(); tome.style.setProperty('--shift', single ? 0 : at === 0 ? -1 : at === end ? 1 : 0);
      pages.forEach(function (s, i) { s.inert = show.indexOf(i) < 0; });
      if (document.activeElement && (document.activeElement.closest('[inert]') || (document.activeElement === prev && !at))) next.focus({ preventScroll: true });
      prev.style.visibility = at ? '' : 'hidden'; next.textContent = at === 0 ? 'Open the journal' : at === end ? 'Close the journal' : 'Next';
      var inside = show.filter(function (i) { return i > 0 && i < pages.length - 1; });
      where.textContent = at === 0 ? 'Cover' : at === end && !inside.length ? 'Back cover' : (inside.length > 1 ? 'Pages ' + inside.join(' and ') : 'Page ' + inside[0]) + ' of ' + (pages.length - 2);
    }
    function turn(to, quick) {
      to = Math.max(0, Math.min(last(), to)); if (to === at) return; var from = at; at = to; timers.forEach(clearTimeout); timers = [];
      if (quick) { tome.classList.add('is-quick'); rest(); tome.getBoundingClientRect(); tome.classList.remove('is-quick'); return; }
      var on = to > from, n = leaves.length, moving = []; for (var i = Math.min(from, to); i < Math.max(from, to); i++) moving.push(i); if (!on) moving.reverse();
      moving.forEach(function (i, k) { var l = leaves[i]; if (!l) return; l.style.zIndex = on ? n + 1 + i : 3 * n - i; l.style.transitionDelay = k * 90 + 'ms'; l.classList.toggle('is-turned', on); });
      state(); timers.push(setTimeout(rest, 1050 + moving.length * 90));
    }
    function open(i, quick) { turn(spot(i), quick); }
    prev.addEventListener('click', function () { turn(at - 1); if (!at) next.focus(); });
    next.addEventListener('click', function () { turn(at === last() ? 0 : at + 1); });
    document.addEventListener('keydown', function (e) { if (e.metaKey || e.ctrlKey || e.altKey) return; if (e.key === 'ArrowRight') turn(at + 1); if (e.key === 'ArrowLeft') turn(at - 1); });
    var sx = null, swiped = false;
    tome.addEventListener('pointerdown', function (e) { swiped = false; sx = e.pointerType === 'touch' ? e.clientX : null; });
    tome.addEventListener('pointerup', function (e) { if (sx === null) return; var dx = e.clientX - sx; sx = null; if (Math.abs(dx) > 40) { swiped = true; turn(at + (dx < 0 ? 1 : -1)); } });
    tome.addEventListener('click', function (e) {
      if (swiped || e.target.closest('a,button') || String(getSelection())) return; var r = tome.getBoundingClientRect(), closed = at === 0, done = at === last();
      turn(closed ? 1 : done ? at - 1 : single ? at + 1 : at + (e.clientX > r.left + r.width / 2 ? 1 : -1));
    });
    function linked() { var k = location.hash.slice(1), i = k ? pages.findIndex(function (s) { return s.dataset.id === k || s.dataset.anchor === k; }) : -1; if (i > 0) open(i, true); }
    build(); foot.hidden = false; linked(); addEventListener('hashchange', linked);
    matchMedia('(max-width:820px)').addEventListener('change', build);
  }
  function essay(all) {
    var want = new URLSearchParams(location.search).get('essay'), a = all.find(function (x) { return x.slug === want; });
    if (!a) { if (want || !P.draft) { one.remove(); document.querySelector('[data-missing]').hidden = false; document.title = 'Not found · PRINSA in between'; } return; }
    document.title = a.title + ' · PRINSA in between';
    var text = { title: a.title, meta: [a.date, mins(a)].filter(Boolean).join(' · '), summary: a.summary }, body = one.querySelector('[data-body]');
    one.querySelectorAll('[data-p]').forEach(function (n) { var v = text[n.dataset.p]; if (v) n.textContent = v; else n.remove(); });
    body.replaceChildren.apply(body, P.paras(a.body).map(function (t) { return /^## /.test(t) ? el('h2', null, t.slice(3)) : /^> /.test(t) ? el('blockquote', null, t.slice(2)) : el('p', null, t); }));
    var tags = a.tags || [], more = all.filter(function (x) { return x !== a; });
    more.sort(function (x, y) { var n = function (z) { return (z.tags || []).filter(function (t) { return tags.indexOf(t) > -1; }).length; }; return n(y) - n(x); });
    var m = one.querySelector('[data-more]'); if (more.length) put(m, 'ol', more.slice(0, 3).map(row)); else m.remove();
  }
  function run(c) { if (one) essay(P.live(c.articles)); else book(c); }
  P.content.then(run, function () { run({}); });
})();
