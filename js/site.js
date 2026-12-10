/* Menu, plus content from content/content.json. Text is always set as text, never as markup. */
(function () {
  'use strict';
  var root = document.documentElement;
  var me = document.currentScript, base = me.dataset.root; // path from this page to the project folder
  root.classList.add('js');

  var btn = document.querySelector('.mast__menu'), nav = document.querySelector('.mast__nav');
  function setMenu(open) { nav.classList.toggle('is-open', open); btn.setAttribute('aria-expanded', open); btn.textContent = open ? 'Close' : 'Menu'; }
  btn.addEventListener('click', function () { setMenu(btn.getAttribute('aria-expanded') !== 'true'); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && btn.getAttribute('aria-expanded') === 'true') { setMenu(false); btn.focus(); } });

  function el(tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; }
  function safe(url) { return /^https?:\/\//.test(url || '') ? url : null; }
  function img(m) { var i = el('img', 'photo'); i.src = /^https?:/.test(m.src) ? m.src : base + m.src; i.alt = m.alt || ''; if (m.width && m.height) { i.width = m.width; i.height = m.height; } return i; }
  function out(a, url) { a.href = url; a.target = '_blank'; a.rel = 'noopener noreferrer'; a.append(el('span', 'pib-sr', ' (opens in a new tab)')); return a; }

  // Words that light up one at a time as they scroll by.
  function words(box) {
    box.querySelectorAll('p').forEach(function (p) {
      var all = p.textContent.trim().split(/\s+/), step = 26 / all.length; p.replaceChildren();
      all.forEach(function (w, i) { var s = el('span', null, w); s.style.setProperty('--from', (25 + i * step).toFixed(1) + '%'); s.style.setProperty('--to', (31 + i * step).toFixed(1) + '%'); p.append(s, ' '); });
    });
  }
  function slug(t) { return String(t || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''); }
  function live(items) { return (items || []).filter(function (p) { return p.published && p.slug && p.title; }); }
  function paras(t) { return (Array.isArray(t) ? t : String(t || '').split(/\n\s*\n/)).map(function (x) { return x.trim(); }).filter(Boolean); }
  // Filter buttons for a list whose items carry data-cat. Call start() once the list is filled; also(item) can rule items out too.
  function filter(box, list, count, noun, also, empty) {
    var chips = [].slice.call(box.querySelectorAll('[data-filter]')), current = 'all';
    function show(key, user) {
      var n = 0, name = ''; current = key;
      chips.forEach(function (b) { var on = b.dataset.filter === key; b.setAttribute('aria-pressed', on); if (on) name = b.textContent; });
      [].forEach.call(list.children, function (li) { li.hidden = (key !== 'all' && li.dataset.cat !== key) || (also ? !also(li) : false); if (!li.hidden) n++; });
      if (empty) empty.hidden = n > 0;
      if (!user) return;
      count.textContent = n + ' ' + noun + (n === 1 ? '' : 's') + (key === 'all' ? '' : ' in ' + name);
      history.replaceState(null, '', key === 'all' ? location.pathname + location.search : '#' + key);
    }
    chips.forEach(function (b) { b.addEventListener('click', function () {
      show(b.dataset.filter, true);
      list.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    }); });
    return {
      again: function () { show(current, true); },
      start: function () {
        var used = chips.filter(function (b) { var on = b.dataset.filter === 'all' || list.querySelector('[data-cat="' + b.dataset.filter + '"]'); b.hidden = !on; return on; });
        if (used.length < 3) box.hidden = true; // one kind needs no filters
        var key = location.hash.slice(1); if (used.some(function (b) { return b.dataset.filter === key; })) show(key);
      }
    };
  }

  function fill(c) {
    document.querySelectorAll('[data-text]').forEach(function (n) { if (c[n.dataset.text]) n.textContent = c[n.dataset.text]; });

    var home = c.home || {};
    document.querySelectorAll('[data-photo]').forEach(function (n) { var m = home[n.dataset.photo]; if (m && m.src) n.replaceChildren(img(m)); });

    // The envelope opens the Letters to the Moon collection.
    var letter = document.querySelector('[data-letter]'), star = live(c.collections).find(function (x) { return x.slug === 'letters-to-the-moon' || x.featured; });
    if (letter && star) { letter.href = 'studio/collection.html?collection=' + encodeURIComponent(star.slug); letter.querySelector('[data-letter-name]').textContent = star.title; letter.removeAttribute('data-sample'); }

    var now = document.querySelector('[data-currently]');
    if (now && c.currently) {
      var keys = ['reading', 'listening', 'learning', 'creating'].filter(function (k) { return c.currently[k]; });
      if (keys.length) {
        now.querySelector('dl').replaceChildren.apply(now.querySelector('dl'), keys.map(function (k) {
          var d = el('div'); d.append(el('dt', 'pib-caption', k[0].toUpperCase() + k.slice(1)), el('dd', null, c.currently[k])); return d;
        }));
        now.removeAttribute('data-sample');
      }
    }

    var links = document.querySelector('[data-profiles]');
    if (links) (c.profiles || []).forEach(function (p) { if (safe(p.url)) { var li = el('li'); li.append(out(el('a', null, p.platform), p.url)); links.append(li); } });

    var mail = document.querySelector('[data-contact]');
    if (mail && /^\S+@\S+\.\S+$/.test(c.contactEmail || '')) mail.href = 'mailto:' + c.contactEmail;
  }

  var content = fetch(base + (me.dataset.content || 'content/content.json')).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); });
  window.PIB = { base: base, el: el, safe: safe, img: img, out: out, words: words, slug: slug, live: live, paras: paras, filter: filter, content: content, draft: root.hasAttribute('data-draft') };

  content.then(fill)
    .catch(function (e) { console.warn('content.json did not load, showing the built-in text.', e); })
    .then(function () { return new Promise(function (ok) { document.readyState === 'complete' ? ok() : addEventListener('load', ok); }); })
    .then(function () {
      // Live site: nothing unfilled shows. Empty photo slots go too.
      if (!root.hasAttribute('data-draft')) document.querySelectorAll('[data-sample],[data-photo]:not(:has(img))').forEach(function (n) { n.remove(); });
      document.dispatchEvent(new Event('content-ready'));
    });
})();
