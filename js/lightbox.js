/* PIB.lightbox(images): returns open(index). Arrow keys move, Escape closes, focus returns to the opener. */
(function () {
  'use strict';
  var P = window.PIB, el = P.el;
  P.lightbox = function (images) {
    var box = el('dialog', 'pib-lightbox'), bar = el('div', 'pib-lightbox__bar'), stage = el('div', 'pib-lightbox__stage'), foot = el('div', 'pib-lightbox__foot');
    var where = el('p', 'pib-caption'), cap = el('p', 'pib-caption'), moves = el('div'), i = 0;
    function btn(text, fn) { var b = el('button', 'pib-btn pib-btn--outline', text); b.type = 'button'; b.addEventListener('click', fn); return b; }
    var close = btn('Close', function () { box.close(); });
    where.setAttribute('role', 'status'); moves.style.cssText = 'display:flex;gap:8px';
    moves.append(btn('Previous', function () { go(i - 1); }), btn('Next', function () { go(i + 1); }));
    box.setAttribute('aria-label', 'Image viewer');
    bar.append(where, close); foot.append(cap); if (images.length > 1) foot.append(moves);
    box.append(bar, stage, foot); document.body.append(box);
    function go(n) {
      i = (n + images.length) % images.length;
      var im = P.img(images[i]); im.className = ''; stage.replaceChildren(im);
      where.textContent = 'Image ' + (i + 1) + ' of ' + images.length; cap.textContent = images[i].caption || '';
    }
    box.addEventListener('keydown', function (e) { if (e.key === 'ArrowRight') go(i + 1); if (e.key === 'ArrowLeft') go(i - 1); });
    return function (n) { go(n); box.showModal(); close.focus(); };
  };
})();
