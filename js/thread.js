/* Draws the logo's line through every [data-knot] and reveals it on scroll. */
(function () {
  'use strict';
  var box = document.querySelector('.thread'), svg = box.querySelector('.thread__svg'), path = svg.querySelector('path'), moon = box.querySelector('.thread__end');
  var still = matchMedia('(prefers-reduced-motion: reduce)'), len = 0, marks = [];
  // Small screens, or no portrait yet: start the line below the introduction, clear of the text.
  function build() {
    var b = box.getBoundingClientRect(), small = innerWidth <= 900 || !box.querySelector('.thread__portrait'), pts = [];
    box.querySelectorAll('[data-knot]').forEach(function (n) {
      var spec = small && n.dataset.knotSmall != null ? n.dataset.knotSmall : n.dataset.knot, r = n.getBoundingClientRect();
      spec.trim().split(/\s+/).filter(Boolean).forEach(function (s) { var f = s.split(',').map(Number); pts.push([r.left - b.left + f[0] * r.width, r.top - b.top + f[1] * r.height]); });
    });
    var d = 'M' + pts[0];
    for (var i = 0; i < pts.length - 1; i++) { // Catmull-Rom through the knots
      var a = pts[i - 1] || pts[i], p = pts[i], q = pts[i + 1], z = pts[i + 2] || q, t = 5.2;
      d += 'C' + [p[0] + (q[0] - a[0]) / t, p[1] + (q[1] - a[1]) / t] + ' ' + [q[0] - (z[0] - p[0]) / t, q[1] - (z[1] - p[1]) / t] + ' ' + q;
    }
    path.setAttribute('d', d); len = path.getTotalLength(); path.style.strokeDasharray = len + 1; marks = [];
    for (var k = 0, top = 0; k <= 240; k++) { top = Math.max(top, path.getPointAtLength(len * k / 240).y); marks.push(top); }
    var end = pts[pts.length - 1]; moon.style.left = end[0] + (end[0] < pts[pts.length - 2][0] ? -26 : 26) + 'px'; moon.style.top = end[1] + 'px';
    draw();
  }
  function draw() {
    // Follow the reader: show the line down to a point most of the way down the screen.
    var y = innerHeight * .82 - box.getBoundingClientRect().top, k = marks.findIndex(function (m) { return m > y; });
    var part = still.matches || k < 0 ? 1 : k / 240;
    path.style.strokeDashoffset = (len + 1) * (1 - part);
    moon.classList.toggle('is-on', part === 1);
  }
  addEventListener('scroll', draw, { passive: true });
  still.addEventListener('change', draw);
  new ResizeObserver(build).observe(box);
  document.addEventListener('content-ready', build);
  document.fonts.ready.then(build);
})();
