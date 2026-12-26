/* Sofian Kandil: site behaviour. No dependencies.
   The page is complete without this file; it adds the menu and the motion. */
(function () {
  var root = document.documentElement;
  var rtl = root.dir === 'rtl';
  var calm = matchMedia('(prefers-reduced-motion: reduce)');
  var $ = function (q, el) { return (el || document).querySelector(q); };
  var all = function (q, el) { return [].slice.call((el || document).querySelectorAll(q)); };
  var clamp = function (v) { return Math.max(0, Math.min(1, v)); };
  var ease = function (v) { v = clamp(v); return v * v * (3 - 2 * v); };
  var mix = function (a, b, t) { return a + (b - a) * t; };

  /* ---- Menu ---- */
  var nav = $('.nav'), menu = $('.menu'), head = $('.head');
  function setMenu(open) {
    nav.classList.toggle('open', open);
    menu.setAttribute('aria-expanded', String(open));
  }
  menu.addEventListener('click', function () { setMenu(!nav.classList.contains('open')); });
  nav.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && nav.classList.contains('open')) { setMenu(false); menu.focus(); }
  });

  /* ---- Rings: one family of concentric rounded rectangles used across the page ----
     x, y   centre, as a share of the canvas      hole, reach  inner and outer half-width
     sq     height against width                  turn         rotation of the set
     twist  extra rotation, inner to outer ring   dx, dy       drift of the outer rings
     ink    opacity, the same for every ring                                              */
  function draw(cv, s, grow) {
    var w = cv.clientWidth, h = cv.clientHeight, d = Math.min(devicePixelRatio || 1, 2);
    if (cv.width !== Math.round(w * d) || cv.height !== Math.round(h * d)) { cv.width = Math.round(w * d); cv.height = Math.round(h * d); }
    var c = cv.getContext('2d');
    c.setTransform(d, 0, 0, d, 0, 0); c.clearRect(0, 0, w, h);
    c.strokeStyle = '#6095f5'; c.lineWidth = 0.8;
    var count = w < 700 ? 14 : 20;
    for (var i = 0; i < count; i++) {
      var t = i / (count - 1), g = ease(grow * 1.6 - t * 0.6);
      if (g <= 0) continue;
      var a = mix(s.hole, s.reach, t) * g, b = a * s.sq, r = Math.min(a, b) * 0.3;
      c.save();
      c.translate(w * s.x + s.dx * t * s.reach, h * s.y + s.dy * t * s.reach);
      c.rotate(s.turn + s.twist * t);
      c.globalAlpha = s.ink * g;
      c.beginPath(); c.roundRect(-a, -b, 2 * a, 2 * b, r); c.stroke();
      c.restore();
    }
  }
  function blend(a, b, t) { var o = {}; for (var k in a) o[k] = mix(a[k], b[k], t); return o; }

  /* ---- Hero ---- */
  var hero = $('[data-rings=hero]'), born = 0;
  function drawHero(now) {
    var w = hero.clientWidth, h = hero.clientHeight, small = w < 860;
    var q = calm.matches ? 0 : now / 1000;
    draw(hero, {
      x: small ? 0.5 : (rtl ? 0.31 : 0.69), y: small ? 0.32 : 0.52,
      hole: small ? w * 0.34 : h * 0.3, reach: small ? w * 1.5 : w * 0.8, sq: 0.62,
      turn: (rtl ? 1 : -1) * (0.16 + Math.sin(q * 0.12) * 0.03), twist: 0, dx: 0, dy: 0, ink: 0.26
    }, calm.matches ? 1 : clamp((now - born) / 1700));
  }

  /* ---- Method: five steps, one arrangement of the rings for each ---- */
  var method = $('.method'), mCanvas = $('[data-rings=method]'), steps = all('.steps li'), bars = all('.bars i'), orbit = $('.orbit textPath');
  function shapes(w, h) {
    var small = w < 860, H = Math.min(w * 0.4, h * 0.33), side = rtl ? 1 : -1;
    var o = function (p) { var s = { x: small ? 0.5 : 0.3, y: small ? 0.36 : 0.5, hole: H, reach: H * (small ? 2.5 : 3.4), sq: 0.62, turn: 0, twist: 0, dx: 0, dy: 0, ink: 0.36 }; for (var k in p) s[k] = p[k]; return s; };
    return [
      o({ turn: side * 0.16 }),             // objective: carries on from the hero
      o({}),                                // brief: straightens into a frame
      o({ twist: side * 0.2 }),            // team: turning together
      o({ dx: side * -0.3, reach: H * (small ? 2.3 : 3.2) }), // execution: moving forward
      o({ sq: 0.5, reach: H * (small ? 2.8 : 3.7) })        // report: wide and level
    ];
  }

  /* ---- Scroll ---- */
  var logos = $('.logos'), cols = all('.col'), lCanvas = $('[data-rings=logos]'), face = $('.who img'), path = $('.path'), marks = $('.marks'), lanes = all('.lane'), names = $('.names'), pics = all('.case-img img');
  function through(el) { var r = el.getBoundingClientRect(); return clamp(-r.top / Math.max(1, r.height - innerHeight)); }
  function seen(el) { var r = el.getBoundingClientRect(); return r.bottom > -50 && r.top < innerHeight + 50; }
  function motion() { return root.classList.contains('motion'); }

  function onScroll() {
    head.classList.toggle('solid', scrollY > 40);
    if (!motion()) return;
    if (seen(method)) {
      var p = through(method) * steps.length, i = Math.min(steps.length - 1, Math.floor(p)), f = p - i;
      steps.forEach(function (li, k) { li.classList.toggle('on', k === i); });
      bars.forEach(function (b, k) { b.style.setProperty('--p', k < i ? 1 : k === i ? clamp(f) : 0); });
      var s = shapes(mCanvas.clientWidth, mCanvas.clientHeight), n = Math.min(steps.length - 1, i + 1);
      draw(mCanvas, blend(s[i], s[n], ease((f - 0.55) / 0.45)), 1);
      orbit.setAttribute('startOffset', p * 420);
    }
    if (seen(logos)) {
      var win = $('.cols').getBoundingClientRect(), box = win.height;
      // wide screens pin the section; on small ones the columns move while they cross the screen
      var t = innerWidth > 860 ? through(logos) : clamp(((innerHeight - win.top) / (innerHeight + box) - 0.25) / 0.5);
      face.style.setProperty('--y', (0.5 - t) * 3 + '%');
      cols.forEach(function (c, k) {
        var room = Math.max(0, c.scrollHeight - box);
        c.style.transform = 'translateY(' + -(k ? 1 - t : t) * room + 'px)';
      });
      var w = lCanvas.clientWidth, h = lCanvas.clientHeight, small = w < 860;
      draw(lCanvas, { x: small ? 0.5 : (rtl ? 0.26 : 0.74), y: small ? 0.72 : 0.5, hole: small ? w * 0.3 : h * 0.16, reach: small ? w * 1.5 : Math.max(w, h) * 0.75, sq: 0.62, turn: (rtl ? 1 : -1) * (0.16 - t * 0.32), twist: 0, dx: 0, dy: 0, ink: 0.16 }, 1);
    }
    if (seen(path)) {
      var m = marks.getBoundingClientRect();
      var q = innerWidth > 860 ? clamp(through(path) * 1.12) : clamp((innerHeight * 0.72 - m.top) / m.height);
      path.style.setProperty('--p', q);
      all('li', marks).forEach(function (li, j, set) { li.style.setProperty('--on', ease((q * set.length - j + 0.35) / 0.8)); });
    }
    if (seen(names)) {
      var r = names.getBoundingClientRect(), k = (innerHeight - r.top) / (innerHeight + r.height);
      lanes.forEach(function (l, j) { l.style.setProperty('--x', (j ? -1 : 1) * (0.5 - k) * 340 + 'px'); });
    }
    pics.forEach(function (im) {
      var b = im.parentNode.getBoundingClientRect();
      if (b.bottom < 0 || b.top > innerHeight) return;
      im.style.setProperty('--y', ((b.top + b.height / 2 - innerHeight / 2) / innerHeight * -5) + '%');
    });
  }
  var queued = false;
  function queue() { if (!queued) { queued = true; requestAnimationFrame(function () { queued = false; onScroll(); }); } }

  /* ---- The endless lanes need a second copy of the names ---- */
  lanes.forEach(function (l) {
    var copy = l.firstElementChild.cloneNode(true); copy.setAttribute('aria-hidden', 'true'); l.appendChild(copy);
  });

  /* ---- Highlight the current section in the menu ---- */
  var links = all('.nav a[href^="#"]');
  var spy = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (e.isIntersecting) links.forEach(function (a) {
        if (a.getAttribute('href') === '#' + e.target.id) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
      });
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  all('section[id],footer[id]').forEach(function (s) { spy.observe(s); });

  var enter = new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); enter.unobserve(e.target); } });
  }, { rootMargin: '0px 0px -12% 0px' });
  all('.case,.ledger li,.sign').forEach(function (el) { enter.observe(el); });

  /* ---- Start ---- */
  function setup() {
    root.classList.toggle('motion', !calm.matches && innerHeight >= 480);
    if (!motion()) { cols.forEach(function (c) { c.style.transform = ''; }); path.style.removeProperty('--p'); all('li', marks).forEach(function (li) { li.style.removeProperty('--on'); }); }
    drawHero(performance.now()); onScroll();
  }
  function tick(now) {
    if (calm.matches) return;
    if (seen(hero)) drawHero(now);
    requestAnimationFrame(tick);
  }
  born = performance.now();
  setup();
  requestAnimationFrame(tick);
  addEventListener('scroll', queue, { passive: true });
  addEventListener('resize', setup);
  calm.addEventListener('change', function () { setup(); requestAnimationFrame(tick); });
})();
