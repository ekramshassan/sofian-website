/* Sofian Kandil — site behaviour. No dependencies.
   The page is complete without this file; it only adds the menu and motion. */
(function () {
  var root = document.documentElement;
  var calm = window.matchMedia('(prefers-reduced-motion: reduce)');
  var clamp = function (v) { return Math.max(0, Math.min(1, v)); };
  var smooth = function (v) { v = clamp(v); return v * v * (3 - 2 * v); };

  /* ---- Header and menu ---- */
  var head = document.querySelector('.head');
  var nav = document.querySelector('.nav');
  var menu = document.querySelector('.menu');
  function setMenu(open) {
    nav.classList.toggle('open', open);
    menu.setAttribute('aria-expanded', String(open));
  }
  menu.addEventListener('click', function () { setMenu(!nav.classList.contains('open')); });
  nav.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && nav.classList.contains('open')) { setMenu(false); menu.focus(); }
  });

  /* ---- Method scene: one line goes from tangled to straight ---- */
  var scene = document.querySelector('.method');
  var stage = scene.querySelector('.stage');
  var svg = scene.querySelector('.method-line');
  var path = svg.querySelector('path');
  var list = scene.querySelector('.steps');
  var steps = [].slice.call(list.children);
  var N = 520, box = null;

  function measure() {
    var s = stage.getBoundingClientRect(), l = list.getBoundingClientRect();
    var rtl = root.dir === 'rtl', tall = window.innerWidth <= 960;
    svg.setAttribute('viewBox', '0 0 ' + s.width + ' ' + s.height);
    box = { w: s.width, h: s.height, rtl: rtl, tall: tall,
            top: l.top - s.top, bottom: l.bottom - s.top,
            start: rtl ? l.right - s.left : l.left - s.left };
  }

  function draw(p) {
    var b = box, d = '', cx, cy, rx, ry;
    var side = b.rtl ? -1 : 1;
    if (b.tall) {
      /* Phones: the knot sinks as the steps appear above it. */
      var H = b.bottom - b.top;
      cx = b.w * .5; rx = b.w * .42; cy = b.top + H * (.5 + p * .62); ry = H * .42 * (1 - p * .5);
    } else { cx = b.w * .5 + side * b.w * .235; rx = b.w * .215; cy = b.h * .42; ry = b.h * .27; }
    for (var i = 0; i <= N; i++) {
      var t = i / N, a = t * Math.PI * 2;
      var kx = cx + side * rx * (Math.cos(a * 1.7 + 2) * .58 + Math.cos(a * 8) * .34 + Math.cos(a * 4.3 + 1) * .1);
      var ky = cy + ry * (Math.sin(a * 2.3 + 2) * .48 + Math.sin(a * 8) * .42 + Math.sin(a * 5) * .12);
      var sx, sy;
      if (b.tall) { sx = b.start + side; sy = b.top + t * (b.bottom - b.top) * 1.3; }
      else { sx = b.start + side * t * (b.w * 1.08); sy = b.top; }
      var k = smooth((p * 1.45 - t) / .45);
      d += (i ? 'L' : 'M') + (kx + (sx - kx) * k).toFixed(1) + ' ' + (ky + (sy - ky) * k).toFixed(1);
    }
    path.setAttribute('d', d);
    steps.forEach(function (li, n) { li.classList.toggle('on', p >= .16 + n * .16); });
  }

  function onScroll() {
    head.classList.toggle('is-stuck', window.scrollY > 8);
    if (!root.classList.contains('motion')) return;
    var r = scene.getBoundingClientRect(), room = r.height - window.innerHeight;
    if (r.top > window.innerHeight || r.bottom < 0) return;
    draw(clamp(-r.top / room));
  }
  var queued = false;
  window.addEventListener('scroll', function () {
    if (queued) return; queued = true;
    requestAnimationFrame(function () { queued = false; onScroll(); });
  }, { passive: true });

  function setMotion() {
    /* A pinned scene needs room: screens too short for it get the static version. */
    root.classList.toggle('motion', !calm.matches);
    if (stage.scrollHeight > window.innerHeight + 1) root.classList.remove('motion');
    if (root.classList.contains('motion')) { measure(); draw(clamp(-scene.getBoundingClientRect().top / (scene.offsetHeight - window.innerHeight))); }
    onScroll();
  }
  calm.addEventListener('change', setMotion);
  window.addEventListener('resize', setMotion);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(setMotion);
  setMotion();

  /* ---- Draw small lines when they come into view ---- */
  var seen = new IntersectionObserver(function (items) {
    items.forEach(function (it) { if (it.isIntersecting) { it.target.classList.add('seen'); seen.unobserve(it.target); } });
  }, { threshold: .25 });
  document.querySelectorAll('.brief, .end-line').forEach(function (el) { seen.observe(el); });

  /* ---- Current section in the menu ---- */
  var spy = new IntersectionObserver(function (items) {
    items.forEach(function (it) {
      var link = nav.querySelector('a[href="#' + it.target.id + '"]');
      if (!link) return;
      if (it.isIntersecting) link.setAttribute('aria-current', 'true'); else link.removeAttribute('aria-current');
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  document.querySelectorAll('main section[id]').forEach(function (s) { spy.observe(s); });
})();
