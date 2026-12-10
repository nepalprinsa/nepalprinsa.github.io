/* Case study: project.html?project=slug, filled from content.json. With no project it shows the labeled sample in draft. */
(function () {
  'use strict';
  var P = window.PIB, W = P.work, el = P.el, page = document.querySelector('[data-case]');
  var slug = new URLSearchParams(location.search).get('project');
  function missing() { page.remove(); document.querySelector('[data-missing]').hidden = false; document.title = 'Not found · PRINSA in between'; }

  function fill(p, all) {
    document.title = p.title + ' · PRINSA in between';
    page.querySelectorAll('[data-p]').forEach(function (n) {
      var v = W.list(p[n.dataset.p]);
      if (v) n.textContent = v; else (n.tagName === 'DD' ? n.parentNode : n).remove();
    });
    if (!page.querySelector('.facts div')) page.querySelector('.facts').remove();
    var media = (p.media || []).filter(function (m) { return m && m.src; }), open = media.length ? P.lightbox(media) : null, used = 1;
    function pic(i) {
      var f = el('figure', 'pib-figure'), b = el('button', 'pib-photo'), im = P.img(media[i]); im.className = ''; b.type = 'button';
      b.append(im, el('span', 'pib-sr', ' View larger')); b.addEventListener('click', function () { open(i); }); f.append(b);
      if (media[i].caption) f.append(el('figcaption', 'pib-caption', media[i].caption)); return f;
    }
    var cover = page.querySelector('[data-cover]');
    if (media[0]) cover.replaceChildren(P.img(media[0])); else cover.remove();
    // Each part of the story gets the next picture; any left over go in the gallery.
    ['context', 'problem', 'process', 'outcome'].forEach(function (k) {
      var room = document.getElementById(k); if (!p[k]) return room.remove();
      var b = room.querySelector('[data-body]'), paras = Array.isArray(p[k]) ? p[k] : String(p[k]).split(/\n\s*\n/);
      b.replaceChildren.apply(b, paras.map(function (t) { return el('p', null, t); }));
      var frame = room.querySelector('[data-pic]');
      if (media[used]) frame.replaceChildren(pic(used++)); else frame.remove();
    });
    if (used >= media.length) document.getElementById('gallery').remove();
    else { var g = page.querySelector('[data-gallery]'); g.replaceChildren.apply(g, media.slice(used).map(function (m, i) { return pic(used + i); })); }
    var next = page.querySelector('[data-next]'), after = all[(all.indexOf(p) + 1) % all.length];
    if (after === p) next.remove(); else { next.href = W.href(after); next.textContent = 'Next: ' + after.title; }
  }

  P.content.then(function (c) {
    var all = W.projects(c), p = all.find(function (o) { return o.slug === slug; });
    if (p) fill(p, all); else if (slug || !P.draft) missing();
  }).catch(function () { if (slug || !P.draft) missing(); });
})();
