/* Work: shows the projects one at a time, filters them, fills skills and experience. */
(function () {
  'use strict';
  var P = window.PIB, el = P.el, LABEL = { data: 'Data & Technology', uiux: 'UI/UX' };
  function cat(p) { return /^ui\s*\/?\s*ux$/i.test((p.category || '').trim()) ? 'uiux' : 'data'; }
  function list(v) { return Array.isArray(v) ? v.join(', ') : v || ''; }
  function projects(c) { return (c.projects || []).filter(function (p) { return p.published && p.slug && p.title; }); }
  function href(p) { return 'project.html?project=' + encodeURIComponent(p.slug); }
  P.work = { cat: cat, list: list, projects: projects, href: href };

  var hall = document.querySelector('[data-projects]'); if (!hall) return;
  var grid = hall.querySelector('[data-grid]'), filters = hall.querySelector('[data-filters]'), count = hall.querySelector('[data-count]');
  var chips = [].slice.call(filters.querySelectorAll('[data-filter]')), current = 'all';

  function hang(p) {
    var li = el('li', 'show'), text = el('div', 'show__text'), run = el('div', 'show__run'), link = el('a', 'pib-btn pib-btn--primary', 'View project'), pic = el('a', 'show__pic'), card = el('div', 'placard');
    var cover = (p.media || [])[0], ratio = 1.5, meta = [list(p.tools), p.date].filter(Boolean).join(' · ');
    if (cover && cover.width && cover.height) ratio = cover.width / cover.height;
    li.dataset.cat = cat(p); li.dataset.fit = ratio >= 1.2 ? 'grow' : 'frame'; li.style.setProperty('--r', ratio.toFixed(4));
    text.append(el('p', 'show__kind', LABEL[cat(p)]), el('h3', 'show__title', p.title));
    if (p.summary) text.append(el('p', 'show__line', p.summary));
    link.href = pic.href = href(p); link.append(el('span', 'pib-sr', ': ' + p.title)); text.append(link); li.append(text);
    if (cover && cover.src) { // no picture yet: the words stand alone
      var im = P.img(cover); im.className = 'show__img'; im.alt = '';
      card.append(el('p', 'placard__t', p.title)); if (meta) card.append(el('p', null, meta));
      pic.tabIndex = -1; pic.setAttribute('aria-hidden', 'true'); pic.append(im, card); run.append(pic); li.append(run);
    } else li.classList.add('show--words');
    return li;
  }
  // Projects alternate navy and pale, and the skills below take whichever comes next.
  function arrange() {
    var up = [].filter.call(grid.children, function (li) { return !li.hidden; }), band = document.querySelector('[data-band]');
    up.forEach(function (li, i) { li.dataset.tone = i % 2 ? 'pale' : 'deep'; });
    if (band) band.classList.toggle('is-pale', up.length % 2 === 1);
  }
  function show(key, user) {
    current = key;
    chips.forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.filter === key); });
    var n = 0; [].forEach.call(grid.children, function (li) { li.hidden = key !== 'all' && li.dataset.cat !== key; if (!li.hidden) n++; });
    arrange();
    if (!user) return;
    count.textContent = n + (n === 1 ? ' project' : ' projects') + (key === 'all' ? '' : ' in ' + LABEL[key]);
    history.replaceState(null, '', key === 'all' ? location.pathname + location.search : '#' + key);
    grid.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  }
  chips.forEach(function (b) { b.addEventListener('click', function () { if (b.dataset.filter !== current) show(b.dataset.filter, true); }); });

  P.content.then(function (c) {
    var w = c.work || {}, all = projects(c), kinds = {};
    if (all.length) { grid.replaceChildren.apply(grid, all.map(hang)); grid.removeAttribute('data-sample'); }
    else if (!P.draft) { hall.querySelector('[data-none]').hidden = false; grid.remove(); }
    all.forEach(function (p) { kinds[cat(p)] = true; });
    if (all.length && Object.keys(kinds).length < 2) filters.replaceChildren(); // one kind needs no filters

    var intro = document.querySelector('[data-work-intro]');
    if (w.intro) { intro.replaceChildren.apply(intro, P.paras(w.intro).map(function (t) { return el('p', 'pib-text', t); })); intro.removeAttribute('data-sample'); }
    var cv = document.querySelector('[data-resume]');
    if (c.resumeUrl) { cv.querySelector('[data-resume-label]').textContent = 'Read my résumé ↗'; P.out(cv, P.safe(c.resumeUrl) || P.base + String(c.resumeUrl).replace(/^[a-z]+:/i, '')); cv.removeAttribute('data-sample'); }

    var skills = document.querySelector('[data-skills]'), sets = Object.keys(w.skills || {}).filter(function (k) { return (w.skills[k] || []).length; });
    if (sets.length) {
      skills.querySelectorAll(':scope > div').forEach(function (n) { n.remove(); });
      sets.forEach(function (k) { var d = el('div'), u = el('ul', 'band__list'); w.skills[k].forEach(function (s) { u.append(el('li', null, s)); }); d.append(el('h3', 'band__label', k), u); skills.append(d); });
      skills.removeAttribute('data-sample');
    }
    var exp = document.querySelector('[data-experience]');
    if ((w.experience || []).length) {
      var ol = exp.querySelector('ol');
      ol.replaceChildren.apply(ol, w.experience.map(function (e) { var li = el('li'), d = el('div'); d.append(el('h3', 'pib-title pib-title--4', e.title)); if (e.description) d.append(el('p', 'pib-text', e.description)); li.append(el('p', 'pib-meta', e.date), d); return li; }));
      exp.removeAttribute('data-sample');
    }
    if (!P.draft && document.querySelectorAll('[data-band] [data-sample]').length === 2) document.querySelector('[data-band]').remove();
  }).catch(function () {}).then(function () {
    if (!grid.isConnected) return filters.remove();
    var key = location.hash.slice(1); if (LABEL[key] && chips[0].isConnected) show(key); else arrange();
  });
})();
