// Soft background field for homepage sections: a warm glow and a few dots follow the pointer.
// Touch screens get a slow ambient drift instead; reduced-motion users get nothing.
(function () {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var secs = document.querySelectorAll('.fx-sec');
  if (!secs.length) return;
  secs.forEach(function (s) {
    var d = document.createElement('div');
    d.className = 'bg-fx';
    d.setAttribute('aria-hidden', 'true');
    d.appendChild(document.createElement('i'));
    s.insertBefore(d, s.firstChild);
  });

  // only animate what is on screen
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) { e.target.classList.toggle('fx-in', e.isIntersecting); });
  });
  secs.forEach(function (s) { io.observe(s); });

  if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;

  var cur = null, cx = 0, cy = 0, tx = 0, ty = 0, x = 0, y = 0, raf = 0;
  function aim() {
    if (!cur) return;
    var b = cur.getBoundingClientRect();
    tx = cx - b.left; ty = cy - b.top;
    if (!raf) raf = requestAnimationFrame(tick);
  }
  function tick() {
    x += (tx - x) * 0.12; y += (ty - y) * 0.12;
    cur.style.setProperty('--fx-x', x.toFixed(1) + 'px');
    cur.style.setProperty('--fx-y', y.toFixed(1) + 'px');
    raf = (Math.abs(tx - x) > 0.4 || Math.abs(ty - y) > 0.4) ? requestAnimationFrame(tick) : 0;
  }
  secs.forEach(function (s) {
    s.addEventListener('pointerenter', function (e) {
      if (e.pointerType !== 'mouse') return;
      if (raf) { cancelAnimationFrame(raf); raf = 0; }
      cur = s; cx = e.clientX; cy = e.clientY;
      var b = s.getBoundingClientRect();
      x = tx = cx - b.left; y = ty = cy - b.top;
      s.style.setProperty('--fx-x', x + 'px'); s.style.setProperty('--fx-y', y + 'px');
      s.classList.add('fx-on');
    });
    s.addEventListener('pointermove', function (e) {
      if (e.pointerType !== 'mouse' || cur !== s) return;
      cx = e.clientX; cy = e.clientY; aim();
    });
    s.addEventListener('pointerleave', function () {
      s.classList.remove('fx-on');
      if (cur === s) cur = null;
    });
  });
  window.addEventListener('scroll', aim, { passive: true });
})();
