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

  /* ---- Method: five steps over one photo, a ring of words turns with the scroll ---- */
  var method = $('.method'), steps = all('.steps li'), bars = all('.bars i'), orbit = $('.orbit textPath');

  /* ---- Scroll ---- */
  var logos = $('.logos'), cols = all('.col'), lCanvas = $('[data-rings=logos]'), face = $('.who img'), path = $('.path'), marks = $('.marks'), lanes = all('.lane'), names = $('.names'), rail = $('.rail'), row = $('.cases'), rowAt = 0, rowMoving = false;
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
    if (!rowMoving && seen(rail)) { rowMoving = true; requestAnimationFrame(slide); }
  }

  /* ---- Selected work: scrolling down moves the row of cards sideways, with a soft follow ---- */
  function rowRoom() { return Math.max(0, row.offsetWidth - rail.clientWidth); }
  function slide() {
    var to = through(rail) * rowRoom();
    if (!motion()) { rowMoving = false; return; }
    rowAt += (to - rowAt) * 0.16;
    if (Math.abs(to - rowAt) < 0.4) rowAt = to;
    row.style.transform = 'translate3d(' + (rtl ? rowAt : -rowAt) + 'px,0,0)';
    if (rowAt !== to) requestAnimationFrame(slide); else rowMoving = false;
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
  all('.tally dl div,.ledger li').forEach(function (el) { enter.observe(el); });

  /* ---- The logo at the foot: two squares flip, scatter, then draw the name ---- */
  var sign = document.querySelector('.sign'), signOn = false, signFrom = 0;
  // Each stroke: x, y, width, height, the side it grows from, start and length in seconds.
  // They are cut by the logo's own outline, so the finished name is always the exact logo.
  var STROKES = [
    [1254, 280, 66, 181, 't', 0, .28], [423, 392, 897, 69, 'r', .18, .95], [1138, 280, 65, 181, 'b', .36, .26], [1024, 280, 66, 181, 'b', .48, .26],
    [852, 280, 71, 181, 'b', .62, .24], [739, 280, 184, 70, 'r', .8, .22], [739, 280, 71, 181, 't', .94, .22], [586, 280, 65, 181, 'b', .96, .26], [423, 171, 61, 290, 'b', 1.08, .34],
    [311, 280, 70, 288, 't', .1, .34], [181, 501, 200, 67, 'r', .4, .28], [181, 280, 71, 288, 'b', .62, .36],
    [1241, 609, 72, 179, 'b', .05, .26], [1125, 609, 188, 70, 'r', .27, .22], [1125, 609, 73, 179, 't', .44, .24], [703, 721, 610, 67, 'r', .5, .7], [970, 608, 65, 180, 'b', .84, .26], [808, 609, 70, 179, 'b', .96, .26], [703, 609, 175, 68, 'r', 1.16, .22],
    [589, 608, 66, 180, 't', .15, .28], [422, 720, 233, 68, 'r', .38, .28], [422, 501, 66, 287, 'b', .6, .32], [422, 720, 66, 164, 't', .62, .24], [191, 822, 297, 62, 'r', .8, .3], [191, 614, 70, 270, 'b', 1.04, .34]
  ];
  var SEEDS = [[1254, 280], [313, 280], [1247, 722], [589, 608]];
  var DOTS = [[805, 194, 53], [553, 497, 53], [639, 497, 53], [974, 508, 54], [1170, 508, 54], [1252, 508, 54], [533, 824, 53], [611, 824, 53]];
  var SPLIT = .5, DRAW = .9, DONE = 2.2, PACE = 2; // PACE 2 plays the 2.2 second score in 1.1 seconds
  function ease(t) { t = Math.max(0, Math.min(1, t)); return t * t * t * (t * (t * 6 - 15) + 10); }
  function glide(t) { return .5 - Math.cos(Math.PI * Math.max(0, Math.min(1, t))) / 2; }
  function mixn(a, b, k) { return a + (b - a) * k; }
  if (sign) {
    var NS = 'http://www.w3.org/2000/svg', whole = sign.querySelector('.whole');
    var make = function (tag, parent, fill) { var n = document.createElementNS(NS, tag); if (fill) n.setAttribute('fill', fill); parent.appendChild(n); return n; };
    var box = function (n, x, y, w, h) { n.setAttribute('x', x); n.setAttribute('y', y); n.setAttribute('width', Math.max(0, w)); n.setAttribute('height', Math.max(0, h)); };
    var clip = make('clipPath', sign), cut = make('path', clip); clip.id = 'name-cut';
    cut.setAttribute('d', whole.firstChild.getAttribute('d')); cut.setAttribute('clip-rule', 'evenodd');
    var parts = make('g', sign), drawn = make('g', parts); drawn.setAttribute('clip-path', 'url(#name-cut)');
    var bars = STROKES.map(function () { return make('rect', drawn, '#f5f1ea'); });
    var dots = DOTS.map(function () { return make('rect', parts, '#f5f1ea'); });
    var seeds = SEEDS.map(function () { return make('rect', parts, '#f5f1ea'); });
    var spark = make('rect', parts, '#6095f5');
    var drawSign = function (t) {
      var end = t >= DONE;
      whole.style.display = end ? '' : 'none'; parts.style.display = end ? 'none' : '';
      if (end) return;
      // the pair: one flowing flip while it shrinks, already leaving as it ends
      var f = ease((t - .05) / .7), s = mixn(190, 66, f), side = 1 - 2 * f, go = ease((t - SPLIT) / (DRAW - SPLIT + .1));
      var ax = 750 - s / 2 + side * s / 2, bx = 750 - s / 2 - side * s / 2;
      box(spark, mixn(bx, 249, go), mixn(528 - s, 194, go), mixn(s, 53, go), mixn(s, 53, go));
      seeds.forEach(function (n, i) {
        var k = ease((t - SPLIT - i * .02) / (DRAW - SPLIT - .02));
        n.style.display = t < DRAW + .24 ? '' : 'none';
        box(n, mixn(ax, SEEDS[i][0], k), mixn(528, SEEDS[i][1], k), s, s);
      });
      STROKES.forEach(function (q, i) {
        var up = q[4] === 't' || q[4] === 'b', k = glide((t - DRAW - q[5] * .68) / (q[6] * .74)), w = up ? q[2] : q[2] * k, h = up ? q[3] * k : q[3];
        box(bars[i], q[4] === 'r' ? q[0] + q[2] - w : q[0], q[4] === 'b' ? q[1] + q[3] - h : q[1], w, h);
      });
      DOTS.forEach(function (q, i) {
        var k = ease((t - DRAW - .62 - i * .04) / .38), d = q[2] * k;
        box(dots[i], q[0] + (q[2] - d) / 2, q[1] + (q[2] - d) / 2, d, d);
      });
    };
    var runSign = function (now) {
      if (!signOn || !motion()) return;
      var t = (now - signFrom) / 1000 * PACE; drawSign(t);
      if (t < DONE) requestAnimationFrame(runSign);
    };
    new IntersectionObserver(function (es) {
      var e = es[es.length - 1];
      if (!motion()) { signOn = false; drawSign(DONE); return; }
      if (e.intersectionRatio >= .25 && !signOn) { signOn = true; signFrom = performance.now(); requestAnimationFrame(runSign); }
      else if (!e.isIntersecting) { signOn = false; drawSign(0); }
    }, { threshold: [0, .25] }).observe(sign);
  }

  /* ---- Start ---- */
  function setup() {
    root.classList.toggle('motion', !calm.matches && innerHeight >= 480);
    if (motion()) rail.style.setProperty('--rail', innerHeight + rowRoom() + 'px'); else row.style.transform = '';
    if (!motion()) { if (sign) drawSign(DONE); cols.forEach(function (c) { c.style.transform = ''; }); path.style.removeProperty('--p'); all('li', marks).forEach(function (li) { li.style.removeProperty('--on'); }); }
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
