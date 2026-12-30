/* Sofian Kandil: site behaviour. No dependencies.
   The page is complete without this file; it adds the menu and the motion.
   The sections that left the home page on 30 Dec 2026 (numbers, logos, campaigns, strategy, chess, promises, client words) keep
   their code here: each part runs only where its section is on the page. */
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
     flow   steps travelled outwards: each ring grows into the place of the next, and a new one opens in the middle
     ink    opacity, the same for every ring                                              */
  function draw(cv, s, grow) {
    var w = cv.clientWidth, h = cv.clientHeight, d = Math.min(devicePixelRatio || 1, 1.5);   // hairlines look the same at 1.5, for half the work
    if (cv.width !== Math.round(w * d) || cv.height !== Math.round(h * d)) { cv.width = Math.round(w * d); cv.height = Math.round(h * d); }
    var c = cv.getContext('2d');
    c.setTransform(d, 0, 0, d, 0, 0); c.clearRect(0, 0, w, h);
    c.strokeStyle = '#6095f5'; c.lineWidth = 0.8;
    var count = w < 700 ? 14 : 20, step = s.flow - Math.floor(s.flow);
    for (var i = 0; i < count; i++) {
      var t = (i + step) / (count - 1), g = ease(grow * 1.6 - t * 0.6);
      if (g <= 0) continue;
      var a = mix(s.hole, s.reach, t) * g, b = a * s.sq, r = Math.min(a, b) * 0.3;
      c.save();
      c.translate(w * s.x + s.dx * t * s.reach, h * s.y + s.dy * t * s.reach);
      c.rotate(s.turn + s.twist * t);
      c.globalAlpha = s.ink * g * (i ? i === count - 1 ? 1 - step : 1 : step);
      c.beginPath(); c.roundRect(-a, -b, 2 * a, 2 * b, r); c.stroke();
      c.restore();
    }
  }

  /* ---- Hero, and the same squares behind the logos: both open outwards and turn with the scroll ---- */
  var hero = $('[data-rings=hero]'), logos = $('[data-rings=logos]'), born = 0, glide = scrollY, glideAt = 0, drawnAt = null, ticking = false, beat = 0;
  function drawHero(now) {
    var w = hero.clientWidth, h = hero.clientHeight, small = w < 860;
    var q = calm.matches ? 0 : now / 1000;
    draw(hero, {
      x: small ? 0.5 : (rtl ? 0.31 : 0.69), y: small ? 0.32 : 0.52,
      hole: small ? w * 0.34 : h * 0.3, reach: small ? w * 1.5 : w * 0.8, sq: 0.62,
      turn: (rtl ? 1 : -1) * (0.16 + Math.sin(q * 0.12) * 0.03 + travel() * 0.45), twist: 0, dx: 0, dy: 0, flow: travel() * 6, ink: 0.18
    }, calm.matches ? 1 : clamp((now - born) / 1700));
  }
  function travel() { return motion() ? glide / innerHeight : 0; }   // screens scrolled, a touch behind the hand
  function drawLogos() {
    if (!logos) return;
    if (drawnAt === glide) return;   // still page, nothing to redraw
    drawnAt = glide;
    var w = logos.clientWidth, small = w < 860;
    draw(logos, {
      x: 0.5, y: 0.5, hole: w * (small ? 0.12 : 0.06), reach: w * (small ? 1.5 : 0.85), sq: small ? 1 : 0.62,
      turn: (rtl ? -1 : 1) * (0.1 + travel() * 0.3), twist: 0, dx: 0, dy: 0, flow: travel() * 5, ink: 0.42
    }, 1);
  }

  /* ---- The paper airplane: it leaves his hand with the scroll, swells towards the reader, turns over, passes behind the logos and travels on down the page ----
     The model, colours, banking, sizes and timing are those of the approved reference, which was drawn on a 960px wide stage for the
     Arabic page (the layer is mirrored on the English one). Only the positions are fitted to the page: layRoute() sets them from the
     hand, the width of the screen and the wall of logos, so each language and screen gets the same flight at its own size.
     The rows of FLIGHT up to BEHIND are the hero; journey() adds the rest of the page to the same curve, so it is one airplane on one path.
     A row of FLIGHT is one moment: time, x, y, size, roll in degrees, nose towards (+) or away from (-) the reader */
  var FLIGHT = [
    [0, 343, 179, 1, 32, .08], [.065, 343, 179, 1, 32, .08], [.14, 401, 146, 1.32, 20, .30], [.23, 490, 105, 2.15, -5, .38],
    [.32, 607, 145, 3.5, -40, .45], [.41, 709, 188, 3.28, -103, .08], [.49, 750, 266, 2.40, -162, -.38], [.57, 716, 319, 1.52, -210, -.38],
    [.65, 635, 342, .88, -257, -.25]
  ];
  /* On a phone the photo stands above the words, so the same moments get a path of their own there: x and y in shares of the screen. It sweeps
     to the edge over the photo, crosses to the side where the lines of text end, and goes down there, behind the words and at the strength it has further on, to the logos. While it is free it is pinned to the
     screen, so the jumps of a finger's scroll do not shake it, and it never flies faster than the eye can follow, even after a flick */
  var SLIM = [0, 0, [.66, .165], [.72, .2], [.5, .235], [.2, .3], [.09, .38], [.08, .47], [.23, .555]];
  var OFF = .065, BEHIND = 8, CALM = .4, STAGE = 720 / 1872;   // time it leaves the hand, the row where it meets the logos, its strength once it is past them, size of the photo on the stage
  var PAPER = [   // a folded dart: corners as nose, height, wing; colour of the sheet
    { v: [[1.13, 0, 0], [-.86, .07, -.78], [-.56, 0, -.065]], c: [211, 190, 161] },
    { v: [[1.13, 0, 0], [-.56, 0, .065], [-.86, .07, .78]], c: [223, 203, 175] },
    { v: [[1.13, 0, 0], [-.56, 0, -.065], [-.70, -.29, 0]], c: [160, 140, 118] },
    { v: [[1.13, 0, 0], [-.70, -.29, 0], [-.56, 0, .065]], c: [183, 163, 138] },
    { v: [[1.13, 0, 0], [-.86, .07, -.78], [-.73, .09, -.69]], c: [197, 177, 149] },
    { v: [[1.13, 0, 0], [-.73, .09, .69], [-.86, .07, .78]], c: [204, 183, 155] },
    { v: [[-.56, 0, -.065], [-.86, .07, -.78], [-.73, .09, -.69]], c: [188, 169, 143] },
    { v: [[-.56, 0, .065], [-.73, .09, .69], [-.86, .07, .78]], c: [200, 179, 153] }
  ];
  var flight = $('.flight'), sky = $('canvas', flight), pen = sky.getContext('2d'), figure = $('.portrait'), pieces = all('.portrait img,.flight img');
  var held = $('.held', flight), shade = $('.shade', flight), thumb = $('.thumb', flight);
  var HELD = { heading: -.382, depth: -.561, roll: 56.5, x: 4, y: -8.9 };   // the pose that covers the airplane of the photo, so the exchange in his hand is not seen
  var OUT = 175;   // how far it slides, in pixels of the photo, before it is clear of his hand
  var route = null, air = 0, pace = 0, tall = 0, across = 0, flying = false, flownAt = 0, aired = false, tickAt = -1e4;

  function rise(a, b, p) { return ease((p - a) / (b - a)); }
  function dot3(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function unit3(a) { var n = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / n, a[1] / n, a[2] / n]; }
  function blend(a, s, b, t) { return [a[0] * s + b[0] * t, a[1] * s + b[1] * t, a[2] * s + b[2] * t]; }

  function sample(rows, p, drop) {   // a smooth curve through the moments. drop: how far the page runs in a unit of time, so that past the hero the height is judged on the page and not on the screen
    var i = 0;
    while (i < rows.length - 2 && p > rows[i + 1][0]) i++;
    var a = rows[i], b = rows[i + 1], before = rows[Math.max(i - 1, 0)], after = rows[Math.min(i + 2, rows.length - 1)], dt = b[0] - a[0], t = clamp((p - a[0]) / dt), tt = t * t, ttt = tt * t;
    return a.map(function (v, j) {
      var w = b[j], fall = drop && j === 2 && i >= BEHIND ? drop : 0, was = before[j] - fall * (a[0] - before[0]), then = after[j] + fall * (after[0] - a[0]);
      w += fall * dt;
      var m = i ? (w - was) / (b[0] - before[0]) * dt : 0, n = i ? (then - v) / (after[0] - a[0]) * dt : 0;
      var firm = j === 3 || j && i >= BEHIND;   // the size never swings past a moment, and past the hero nothing does: it stays inside the margins
      if (firm && (w - v) * (v - was) <= 0) m = 0;
      if (firm && (w - v) * (then - w) <= 0) n = 0;
      if (firm) { var lim = 3 * Math.abs(w - v); m = Math.max(-lim, Math.min(lim, m)); n = Math.max(-lim, Math.min(lim, n)); }
      if (a.rest) m = fall * dt;   // beside the title of the five steps it comes to rest on the screen, and leaves from rest
      if (b.rest) n = fall * dt;
      return (2 * ttt - 3 * tt + 1) * v + (ttt - 2 * tt + t) * m + (3 * tt - 2 * ttt) * w + (ttt - tt) * n - fall * dt * t;
    });
  }
  function scrolled(p) { var even = upright.matches ? .7 : .35; return even * (p - OFF) / (1 - OFF) + (1 - even) * rise(OFF, .84, p); }   // share of the scroll at a time of the flight
  function timeAt(share) {   // and back; past the hero, time runs evenly with the scroll
    if (share > route.join) return FLIGHT[BEHIND][0] + (share - route.join) * route.beat;
    var a = OFF, b = 1;
    for (var i = 0; i < 18; i++) { var m = (a + b) / 2; if (scrolled(m) < share) a = m; else b = m; }
    return b;
  }

  function layRoute() {
    route = null;
    flight.style.height = '';   // or its old height would count in the length of the page
    if (!motion()) return;
    var slim = upright.matches, W = root.clientWidth;
    if (!slim || W !== across || Math.abs(innerHeight - tall) > tall * .25) { across = W; tall = innerHeight; }   // the address bar of a phone comes and goes: the path stays
    var H = tall, up = scrollY, f = figure.getBoundingClientRect(), w = wall.getBoundingClientRect(), row = $('li', wall).offsetHeight;
    var k = f.height / 1386, g = k / STAGE, x0 = (rtl ? f.right : W - f.left) - 684 * k, y0 = f.top + up + 131 * k, top = w.top + up;
    var end = top + row * .53 - H * (slim ? .42 : .54), size = 36 * g;
    var meet = top - end * scrolled(FLIGHT[BEHIND][0]);
    var rows = FLIGHT.map(function (m, i) {
      var r = m.slice(), y = m[2];
      if (slim && r[3] > 1) r[3] = 1 + (r[3] - 1) * .34;
      if (slim && i > 1 && i < BEHIND) {
        r[1] = SLIM[i][0] * W; r[2] = Math.max(SLIM[i][1] * H, head.offsetHeight + size * r[3] * .7);
      } else if (i < BEHIND) {
        if (i > 1) r[3] = 1 + (r[3] - 1) * .62;
        r[1] = x0; r[2] = y0 + (y - 179) * (y < 179 ? g : (meet - y0) / (342 - 179));
        if (i > 1) clear(i, r, size, W, up - scrolled(m[0]) * end);
        if (i > 1) r[2] = Math.max(r[2], head.offsetHeight + size * r[3] * .88);   // clear of the bar at the top
        if (i === 3 || i === 4) { var lane = r[1] - size * r[3] * 1.1 - x0 - 75 * k; if (lane < 0) { r[3] = Math.max(i === 3 ? 1.05 : 1.4, r[3] + lane / size / 1.1); r[1] = Math.max(r[1] - lane / 2, x0 + 75 * k + size * r[3] * 1.1); } }   // where the words stand close to him it stays smaller, so it never comes back over his hand
      } else {
        r[1] = W * .46;
        r[2] = meet;
        if (!slim) clear(i, r, size, W, 0);
      }
      if (i === 2) { r[1] = x0 + Math.cos(HELD.heading) * OUT * k; r[2] = y0 + Math.sin(HELD.heading) * OUT * k; r[3] = 1.04; }   // straight out of his fingers along its nose, and only then does it grow and turn
      return r;
    });
    var t = FLIGHT[BEHIND][0], join = scrolled(t), beat = .002 / (scrolled(t + .001) - scrolled(t - .001)), last = root.scrollHeight - H, home;
    var course = rows.slice(), at8 = rows[BEHIND], c8 = course[BEHIND], unit = 1;
    home = landing(W, H, up, last, slim);
    journey(W, H, up, w, size, join * end, home, at8).forEach(function (m) {   // m: scroll, x, y on the screen, size, roll, depth
      var time = t + (m[0] / end - join) * beat;
      rows.push([time].concat(m.slice(1)));
      rows[rows.length - 1].rest = stay.length && (m[0] === stay[0] || m[0] === stay[1]);
      course.push([time, c8[1] + (m[1] - at8[1]) / unit, c8[2] + (m[2] + m[0] - at8[2] - join * end) / unit, m[3], m[4], m[5]]);   // the nose follows the path over the page
    });
    route = { rows: rows, quiet: slim ? [rows[3][0], rows[5][0]] : [rows[BEHIND + 2][0], rows[BEHIND + 3][0]], course: course, slim: slim, end: end, join: join, beat: beat, far: home.s / end, foot: foot(), stay: stay.map(function (s) { return t + (s / end - join) * beat; }), near: H * .25 / end * beat, home: [t + (home.from / end - join) * beat, t + (home.s / end - join) * beat], gulp: H * .05 / end, drop: end / beat, k: k, g: g, x: x0, y: y0, size: size, half: Math.ceil(size * 3.5 * 1.7) };
    flight.style.height = root.scrollHeight - (main.getBoundingClientRect().top + up) + 'px';
    sky.style.position = slim ? 'sticky' : '';
    route.dots = Math.min(devicePixelRatio || 1, 2);
    var side = 2 * route.half * route.dots;
    if (sky.width !== side) sky.width = sky.height = side;
    sky.style.width = sky.style.height = 2 * route.half + 'px';
  }

  /* On wide screens no word, button or figure may lie under it on the way to the logos. So it keeps to the bare ground between the photo and
     the words of the hero, goes down between the title of the numbers and the figures, and passes the title of the logos on its empty side */
  function clear(i, r, size, W, shift) {   // i: which row of FLIGHT, r: the row itself, shift: from this moment's place on the page to its place on the screen
    var edge = function (q, far) {   // where the words of an element start, or end, counted from the side he sits on
      return all(q).reduce(function (e, el) {
        var t = document.createRange(), b; t.selectNodeContents(el); b = t.getBoundingClientRect();
        return far ? Math.max(e, rtl ? b.right : W - b.left) : Math.min(e, rtl ? b.left : W - b.right);
      }, far ? 0 : W);
    };
    var six = !$('.tally');   // the six-section page: from the hero straight down between the title of What I Do and the line beside it, then behind its panels
    var words = edge('.hero h1 span,.hero h1 em,.hero .acts a,' + (six ? '.promise' : '.facts dt,.facts dd') + (i < 4 ? ',.role>span' : '')), facts = $(six ? '.hero .acts' : '.facts').getBoundingClientRect(), figures = $(six ? '.do .sec-top' : '.tally dl').getBoundingClientRect(), from = edge(six ? '.do .sec-top p' : '.tally dl', true), to = edge(six ? '.do h2' : '.tally h2'), lane = mix(from, to, six ? .5 : .56), low = six ? lane : edge('.brands h2') - size * 1.6, band = six ? wall.getBoundingClientRect().top - figures.bottom : $('.brands h2').getBoundingClientRect().top - figures.bottom;
    if (six && i === 5) { r[3] = Math.min(r[3], (to - from) * .3 / size); r[1] = lane; r[2] = mix(facts.bottom, figures.top, .7) + shift; return; }
    if (six && i === 6) { r[3] = Math.min(r[3], (to - from) * .3 / size); r[1] = lane; r[2] = mix(figures.top, figures.bottom, .3) + shift; return; }
    if (i > 4) r[3] = Math.min(r[3], (to - from) * .38 / size);
    if (i < 5) r[1] = mix(r[1], words - r[3] * size * (i < 4 ? 1.15 : 1.35), i === 2 ? .3 : 1);
    else if (i === 5) { r[1] = mix(words, lane, .55); r[2] = mix(facts.bottom, figures.top, .6) + shift; }
    else if (i === 6) { r[1] = lane; r[2] = figures.bottom + band * .2 + shift; }
    else if (i === 7) { r[3] = Math.min(r[3], .95); r[1] = mix(lane, low, .9); r[2] = figures.bottom + band * .62 + shift; }
    else r[1] = low;
  }

  /* After the hero: down behind the wall of logos, then from section to section to the end of the page. It crosses from side to side in the empty
     band above each title and comes down in the margin, so it is never in front of a word; there the layer lies under the content */
  function landing(W, H, up, last, slim) {   // the end of the way: the blue dot of the noon in his name at the foot. b: its place in the drawing. The answer is in pixels of the page
    var b = { x: 249, y: 194, width: 53, height: 53 }, q = name.getBoundingClientRect(), k = q.width / 1139, x = q.left + (b.x + b.width / 2 - 181) * k, y = q.top + up + (b.y + b.height / 2 - 171) * k;
    var above = (name.previousElementSibling.getBoundingClientRect().bottom + q.top) / 2 + up, s = Math.min(last - (slim ? 90 : 4), y - H * .42);   // a phone's address bar can take the last pixels of the scroll
    return { x: rtl ? x : W - x, y: y, size: b.width * k, above: above, s: s, from: Math.min(above - H * .8, s - H * .42) };
  }
  function perch(W, r, edge, slim) {   // where it stands while the five steps go by: on the bare wall above the title. On a phone, where the title is under his face, between the title and the edge
    var text = document.createRange(), box = $('.stage', method).getBoundingClientRect(), q;
    text.selectNodeContents($('h2', method)); q = text.getBoundingClientRect();
    var from = rtl ? q.left : W - q.right, top = q.top - box.top;
    if (slim) return { x: Math.max(edge, from / 2), y: top + q.height * .4, size: 1 };
    return { x: from + q.width / 2, y: Math.max(head.offsetHeight + r * 1.5, top - r * (track ? 2.35 : 1.9)), size: 1.25, over: orbit ? $('.round', method).getBoundingClientRect().top - box.top - r * .8 : Math.max(head.offsetHeight + r * 1.5, top - r * 2.35) };
  }
  var name = $('.sign'), CRUISE = .64, over = [0, 0], stay = [], main = hero.parentNode, stops = all('.brands ~ section,.do ~ section').concat($('.contact'));
  function journey(W, H, up, w, size, s8, home, from) {
    var slim = upright.matches, inner = $('.feats .sec-head,.sec-top').getBoundingClientRect(), room = Math.min(inner.left, W - inner.right);
    var big = Math.min(CRUISE, room * .74 / size), r = size * big;   // on a phone it shrinks to fit the margin
    var edge = Math.max(slim ? r * .66 : r * .95, room / 2), last = home.from, out = [], gaps = [], film = -1, before = w.bottom + up;
    var held = method && getComputedStyle($('.stage', method)).position === 'sticky';   // on an upright screen the five steps scroll by like any other section
    stops.forEach(function (el) {
      var title = $('h2', el).getBoundingClientRect(), box = el.getBoundingClientRect(), above = el.previousElementSibling;
      if (el.matches('.contact')) above = stops[stops.length - 2];
      var foot = (above === method ? above : above.lastElementChild).getBoundingClientRect().bottom + up, y = (el === method ? box.top : title.top) + up, g = foot < y ? (foot + y) / 2 : y - 40;
      if (g - before > H * .62 || el === method && held) { if (el === method && held) { film = gaps.length; g = y; } gaps.push(g); before = g; }
    });
    // behind the logos: a slow S from one side to the other
    var right = film % 2 === 0;   // so that beside the photo of the five steps it comes down on the side away from him
    var cols = getComputedStyle(wall).gridTemplateColumns.split(' ').length, gap = parseFloat(getComputedStyle(wall).columnGap), tile = (w.width + gap) / cols, side = right ? W - edge : edge;
    var title = $('h2', stops[0]).getBoundingClientRect().top + up, line = function (n) { return (W - w.width - gap) / 2 + tile * n; };
    // [place on the page, x, y on the screen, size, roll]: over the line between two columns and a little larger, so it shows on both sides of a logo
    [[w.top + up + w.height * .36, line(1), .655, slim ? 1.3 : 1.1, -318], [w.bottom + up - w.height * .1, line(right ? cols - 1 : 1) - (right ? 0 : tile * .2), .675, slim ? 1.3 : 1.1, -345], [title - H * .06, side, .69, big, -360]].forEach(function (q) {
      out.push([q[0] - q[2] * H, q[1], q[2] * H, q[3], q[4], -.1]);
    });
    stay = [];
    gaps.forEach(function (g, i) {
      if (i === film) {   // the photo of the five steps is pinned to the screen. It flies in over the wall, stands still by the title, nose down, for all five, then goes over the ring to the edge and on down
        var spot = perch(W, r, edge, slim), end = g + method.offsetHeight - H, far = right ? edge : W - edge;
        stay = [g, end];
        out.push([g - H * .72, W - far, H * .72 - r * .3, big, -384, .06]);
        out.push([g, spot.x, spot.y, spot.size * big, -376, .06]);
        out.push([end, spot.x, spot.y, spot.size * big, -376, .06]);
        if (!slim) out.push([end + H * .08, mix(spot.x, far, .36), spot.over - H * .08, big, -368, .1]);   // above the words of the ring
        out.push([end + H * .2, far, slim ? spot.y - H * .1 : spot.over - H * .17, big, -360, .04]);
        over = [g - H * .72, end + H * .5];   // there it flies in front
        right = !right;
        return;
      }
      var late = i && i - 1 === film ? .22 : 0;   // just out of the photo it has the whole screen to come down first
      var a = right ? W - edge : edge, b = W - a, turn = right ? 1 : -1, s1 = Math.min(g - H * (.72 - late), last), s2 = Math.min(g - H * (.3 - late * .45), last), next = i < gaps.length - 1 ? gaps[i + 1] - H * .72 : last;
      out.push([s1, a, g - s1 - r * .3, big, -360 + 24 * turn, .06]);
      out.push([(s1 + s2) / 2, W / 2, g - (s1 + s2) / 2, big * (slim ? 1.5 : 1.12), -360 - 10 * turn, .16]);
      out.push([s2, b, g - s2 + r * .3, big, -360 - 26 * turn, .06]);
      var leg = next - s2, n = Math.floor(leg / (H * .8)), into = (right ? 1 : -1) * Math.max(slim ? 0 : 3, Math.min(edge * .8, 2 * edge - r * .9 - edge));
      for (var j = 1; j <= n; j++) out.push([s2 + leg * j / (n + 1), b + (j % 2 ? into : 0), mix(H * .3, H * .72, j / (n + 1)), big, -360 + (j % 2 ? 16 : -16), .02]);
      right = !right;
    });
    // across the space above the name, then down into the dot, smaller and smaller; the dot lies over it and closes
    var x = right ? W - edge : edge, back = Math.sign(x - home.x) || 1, s1 = mix(last, home.s, .56), s2 = mix(last, home.s, .82), aim = Math.min(home.above, home.y - home.size);
    out.push([last, x, Math.min(aim, last + H * .74) - last, big, -360 + 20 * back, .06]);
    out.push([s1, home.x + back * home.size * 1.7, aim - s1, big, -360 + 14 * back, .1]);
    out.push([s2, home.x + back * home.size * .2, mix(aim, home.y, .45) - s2, big * .66, -360, 0]);
    out.push([home.s, home.x, home.y - home.s, .03, -360, 0]);
    return out.filter(function (m, i) { return !i || m[0] > out[i - 1][0] + 1; });
  }

  function layer(img, x, y, alpha) {   // a piece of the photo; all pieces share one box, with the hand's point at 96,55
    var k = route.k;
    if (alpha <= 0) return;
    pen.save(); pen.globalAlpha = alpha; pen.translate(x, y); pen.scale(-k, k);
    pen.drawImage(img, -96, -55, 196, 110); pen.restore();
  }
  function drawPlane(p, at, scroll) {
    var a = sample(route.course, p + .003), b = sample(route.course, Math.max(p - .003, 0)), size = route.size * at[3], gone = Math.hypot(at[1] - route.x, scroll + at[2] - route.y) / route.k;
    var grip = 1 - rise(.1, .17, p), k = route.k, heading = mix(Math.atan2(a[2] - b[2], a[1] - b[1]), HELD.heading, grip);
    // the nose follows the path; banking is a roll around the line from nose to tail
    var f = unit3([Math.cos(heading), Math.sin(heading), mix(at[5], HELD.depth, grip)]), s = unit3(cross([0, 0, 1], f)), n = unit3(cross(f, s)), roll = mix(at[4], HELD.roll, grip) * Math.PI / 180;
    var wing = blend(s, Math.cos(roll), n, Math.sin(roll)), normal = blend(n, Math.cos(roll), s, -Math.sin(roll)), light = unit3([-.42, -.68, 1]);
    var faces = PAPER.map(function (face) {
      var c = face.v.map(function (v) { return blend(blend(f, v[0], normal, v[1]), 1, wing, v[2]); });
      var out = unit3(cross(blend(c[1], 1, c[0], -1), blend(c[2], 1, c[0], -1))), lit = dot3(out, light) * (out[2] < 0 ? -1 : 1), tone = .79 + .19 * clamp(lit);
      return {
        at: c.map(function (v) { var q = size / (1 - v[2] * size / (900 * route.g)); return [v[0] * q + HELD.x * k * grip, v[1] * q + HELD.y * k * grip]; }),
        z: c[0][2] + c[1][2] + c[2][2],
        ink: 'rgb(' + face.c.map(function (x, i) { return Math.round(x * tone + (i === 2 ? 5 : 0)); }).join(',') + ')'
      };
    }).sort(function (a, b) { return a.z - b.z; });

    pen.setTransform(route.dots, 0, 0, route.dots, 0, 0);
    pen.clearRect(0, 0, 2 * route.half, 2 * route.half);
    pen.translate(route.half, route.half);
    layer(held, 0, 0, 1 - rise(.08, .1, p));   // the airplane of the photo, until the folded one has taken its place
    var streak = rise(.16, .24, p) * (1 - rise(.64, .74, p)) * .22;
    if (streak > .01) {   // two short, soft streaks of air on the quick turns
      pen.lineCap = 'round'; pen.lineWidth = 1.2;
      [-1, 1].forEach(function (side) {
        var dx = -Math.cos(heading) * size * .65 - Math.sin(heading) * size * .24 * side, dy = -Math.sin(heading) * size * .65 + Math.cos(heading) * size * .24 * side;
        for (var i = 1; i < 10; i++) {
          var u = sample(route.rows, p - .0013 * i, route.drop), v = sample(route.rows, p - .0013 * (i + 1), route.drop);
          pen.strokeStyle = 'rgba(217,197,168,' + (streak * (1 - i / 10)).toFixed(3) + ')';
          pen.beginPath(); pen.moveTo(u[1] - at[1] + dx, u[2] - at[2] + dy); pen.lineTo(v[1] - at[1] + dx, v[2] - at[2] + dy); pen.stroke();
        }
      });
    }
    pen.globalAlpha = rise(OFF, .082, p); pen.lineWidth = .6; pen.lineJoin = 'round';
    faces.forEach(function (face) {
      pen.beginPath(); face.at.forEach(function (c) { pen.lineTo(c[0], c[1]); }); pen.closePath();
      pen.fillStyle = pen.strokeStyle = face.ink; pen.fill(); pen.stroke();
    });
    pen.globalAlpha = 1;
    if (p < FLIGHT[2][0]) {   // the thumb stays over the airplane until it has slipped out
      var hx = route.x - at[1], hy = route.y - at[2] - scroll;
      layer(shade, hx, hy, clamp(1 - gone / 22)); layer(thumb, hx, hy, 1 - clamp((gone - 125) / 40));
    }
  }
  function chase(to, dt) {   // phones: a soft spring behind the finger, with a top speed
    var top = .62 + Math.max(0, Math.abs(to - air) - .5) * 6;   // shares a second; quicker when the reader is far ahead
    for (var n = Math.ceil(dt / .008), h = dt / n; n--;) {
      pace = Math.max(-top, Math.min(top, pace + (100 * (to - air) - 20 * pace) * h));
      air = Math.max(0, Math.min(route.far, air + pace * h));
    }
    if (Math.abs(to - air) < .0004 && Math.abs(pace) < .02) { air = to; pace = 0; }
  }
  function fly(now) {
    var ready = route && pieces.every(function (i) { return i.complete && i.naturalWidth; });
    var to = ready ? Math.max(0, Math.min(route.far, scrollY / route.end)) : 0;
    if (ready && !aired) { aired = true; if (to > 1) air = to; }   // opened further down the page: it is already there
    if (ready && route.slim) chase(to, clamp((now - flownAt) / 50) * .05 + .001);
    else air = ready ? air + (to - air) * (1 - Math.exp(-Math.min(now - flownAt, 50) / 90)) : 0;
    if (!(ready && route.slim) && Math.abs(to - air) < .0004) air = to;
    flownAt = now;
    root.classList.toggle('aloft', air > 0);
    if (ready) {
      sky.style.visibility = air < route.far ? 'visible' : 'hidden';   // it has gone into the dot
      name.style.setProperty('--gulp', (1 + .2 * Math.sin(Math.PI * clamp((air - route.far) / route.gulp + 1))).toFixed(3));   // which swells a little as it closes
    }
    var beat = clamp((now - tickAt) / 460), tick = 0;
    if (air > 0 && ready) {
      flight.classList.toggle('under', air > route.join * 1.12 && !(air * route.end > over[0] && air * route.end < over[1]));   // over the words in the hero, under everything from the logos on
      var p = timeAt(air), at = sample(route.rows, p, route.drop), scroll = air * route.end;
      sky.style.opacity = mix(1, CALM, rise(route.quiet[0], route.quiet[1], p)).toFixed(3);   // out from behind the logos, on a phone once it is past the photo, it eases back, so the reader's eye stays on the figures
      var free = route.slim ? rise(.066, .115, p) * (1 - rise(route.home[0], mix(route.home[0], route.home[1], .7), p)) : 0;   // on a phone: 0 = on the page, with his hand or at his name; 1 = on the screen
      if (route.stay.length) {   // by the title it belongs to the screen, so no scroll can shake it; each new step gives it one small tick down and back
        var by = rise(route.stay[0] - route.near, route.stay[0], p) * (1 - rise(route.stay[1], route.stay[1] + route.near * .6, p));
        free = Math.max(free, by);
        tick = by * tall * .02 * (beat < .3 ? ease(beat / .3) : 1 - ease((beat - .3) / .7));
        if (!route.slim) sky.style.position = by ? 'sticky' : '';
      }
      if (route.slim || free) { scroll = (scroll - scrollY) * (1 - free); drawPlane(p, at, scroll + scrollY); }
      else drawPlane(p, at, scroll);
      sky.style.transform = 'translate(' + (at[1] - route.half).toFixed(2) + 'px,' + (at[2] + scroll + tick - route.half).toFixed(2) + 'px)';
    }
    if ((air !== to || beat < 1) && motion()) requestAnimationFrame(fly); else flying = false;
  }
  function foot() { var c = $('.contact'); return c.offsetTop + c.offsetHeight; }
  function launch() {
    if (flying) return;
    if (route && Math.abs(foot() - route.foot) > 1) layRoute();   // the page changed length since the route was laid
    flying = true; flownAt = performance.now() - 16; requestAnimationFrame(fly);
  }

  /* ---- Method: five steps over one photo, a ring of words turns with the scroll ---- */
  var method = $('.method,.how'), track = $('.how .line'), steps = all('.steps li,.flow li'), bars = all('.bars button'), orbit = $('.orbit textPath'), words = all('.orbit tspan'), stage = -1, turnAt = 0, turning = false;
  function turn() {
    var to = through(method) * 1500;
    turnAt += (to - turnAt) * 0.14;
    if (Math.abs(to - turnAt) < 0.5) turnAt = to;
    orbit.setAttribute('startOffset', turnAt.toFixed(1));
    if (turnAt !== to && motion()) requestAnimationFrame(turn); else turning = false;
  }
  /* The five steps on one line: the scroll moves the pointer from point to point, forwards and back. It follows the hand closely and evens out the
     notches of a mouse wheel. On wide screens the page stands still meanwhile; on upright ones the list passes up the screen */
  var spot = 0, tracing = false;
  function aim() {
    if (getComputedStyle(track.closest('.stage')).position === 'sticky') return clamp((through(method) - .07) / .8);
    var a = steps[0].getBoundingClientRect(), z = steps[steps.length - 1].getBoundingClientRect(), run = z.top - a.top;
    track.style.setProperty('--run', run + 'px');
    var from = innerHeight * .74, to = Math.max(head.offsetHeight + 24, Math.min(innerHeight * .34, innerHeight - run - z.height - 24));   // where the first point is on the screen when the pointer starts, and when it has reached the last
    return clamp((from - a.top) / (from - to));
  }
  function step(now) {
    var to = aim();
    spot += (to - spot) * .2;
    if (Math.abs(to - spot) < .001) spot = to;
    track.style.setProperty('--p', spot.toFixed(4));
    var i = Math.floor(spot * (steps.length - 1) + .04);
    if (i !== stage) {
      if (stage >= 0 && route && stay.length) { tickAt = performance.now(); launch(); }
      stage = i;
      steps.forEach(function (li, k) { li.classList.toggle('on', k <= i); li.classList.toggle('here', k === i); });
    }
    if (spot !== to && motion()) requestAnimationFrame(step); else tracing = false;
  }
  function trace() { if (!tracing) { tracing = true; requestAnimationFrame(step); } }
  bars.forEach(function (b, k) {
    b.addEventListener('click', function () {
      var top = method.getBoundingClientRect().top + scrollY;
      scrollTo({ top: top + (method.offsetHeight - innerHeight) * (k + 0.25) / steps.length, behavior: calm.matches ? 'auto' : 'smooth' });
    });
  });

  /* ---- Scroll ---- */
  var wall = $('.wall,.axes'), lanes = all('.lane'), rail = $('.rail');
  function through(el) { var r = el.getBoundingClientRect(); return clamp(-r.top / Math.max(1, r.height - innerHeight)); }
  function seen(el) { if (!el) return false; var r = el.getBoundingClientRect(); return r.bottom > -50 && r.top < innerHeight + 50; }
  function motion() { return root.classList.contains('motion'); }

  function onScroll() {
    head.classList.toggle('solid', scrollY > 40);
    wake();
    if (!motion()) return;
    if (route && (air > 0 || scrollY > 0) && !(air === 1 && scrollY >= route.end)) launch();
    if (track) { if (seen(method)) trace(); }
    else if (seen(method)) {
      var p = through(method) * steps.length, i = Math.min(steps.length - 1, Math.floor(p)), f = p - i;
      bars.forEach(function (b, k) { b.style.setProperty('--p', k < i ? 1 : k === i ? clamp(f) : 0); });
      if (i !== stage) {   // the title, the label and the word on the ring change together, and the airplane ticks
        if (stage >= 0 && route) { tickAt = performance.now(); launch(); }
        stage = i;
        steps.forEach(function (li, k) { li.classList.toggle('on', k === i); });
        words.forEach(function (w, k) { w.classList.toggle('on', k % steps.length === i); });
        bars.forEach(function (b, k) { if (k === i) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current'); });
      }
      if (!turning) { turning = true; requestAnimationFrame(turn); }
    }
    if (seen(vow)) walk();
    if (seen(mind)) play();
    if (touch.matches && seen(said)) {   // the client quote in the middle of the screen straightens; offsetTop ignores the tilt
      var mid = innerHeight / 2 - said.getBoundingClientRect().top + said.offsetTop;
      quotes.forEach(function (li) { li.classList.toggle('lit', mid >= li.offsetTop && mid < li.offsetTop + li.offsetHeight); });
    }
    if (seen(wall)) {
      var r = wall.getBoundingClientRect();
      wall.style.setProperty('--wy', ((r.top + r.height / 2) / innerHeight - 0.5) * (innerWidth > 860 ? 44 : 20) + 'px');
    }
  }

  /* ---- What to expect: the line fills while the panel passes up the screen, sideways on wide screens and downwards
     on small ones. A promise lights when the line reaches its square, and the signature in the corner is written along with it ---- */
  var vow = $('.vow'), line = vow && $('ul', vow), vows = vow ? all('li', vow) : [], upright = matchMedia('(max-width: 860px)');
  function walk() {
    var r = line.getBoundingClientRect(), tall = upright.matches;
    var p = tall ? clamp((innerHeight * 0.7 - r.top) / r.height) : clamp((innerHeight * 0.88 - r.top) / (innerHeight * 0.46));
    vow.style.setProperty('--p', p.toFixed(3));
    vows.forEach(function (li, k) { li.classList.toggle('on', p > (tall ? li.offsetTop / r.height : k / vows.length) + 0.02); });
  }

  var said = $('.said ul'), quotes = said ? all('li', said) : [];

  /* ---- The Strategic Mindset: a rendered knight steps along the four blue squares, one for each capability.
     The scroll says how far it may go and the frames play at their own pace, so every move keeps its weight, forwards
     and back. The tall photo above drifts slightly with the scroll ---- */
  var mind = $('.mind'), board = mind && $('.board', mind), scene = board && $('canvas', board), skills = mind ? all('.moves li', mind) : [];
  var FRAMES = 99, FIRST = 8, MOVE = 30, TOUCH = 24, POST = [0.212, 0.408, 0.595, 0.774];   // frame of the first rest, frames in a move, frame of a move where it lands, where it rests across the picture
  var film = null, near = {}, shown = 0, goal = 0, rolling = false, clock = 0, drawn = -1;   // near: the few frames around the one on screen, unpacked
  function play() {
    var b = board.getBoundingClientRect(), v = b.top / innerHeight;
    goal = v > 0.66 ? 0 : FIRST + MOVE * (v > 0.46 ? 0 : v > 0.28 ? 1 : v > 0.1 ? 2 : 3);
    if (!film && window.createImageBitmap && b.top < innerHeight * 2.5 && b.bottom > -innerHeight) {
      board.classList.add('run');
      load(film = []);
    }
    if (!rolling && film && shown !== goal) { rolling = true; clock = performance.now(); requestAnimationFrame(roll); }
  }
  function load(reel) {   // the files stay packed; unpack() opens them a few at a time
    for (var i = 0; i < FRAMES; i++) (function (i) {
      fetch(board.dataset.frames + i + '.webp?2').then(function (r) { if (!r.ok) throw r; return r.blob(); }).then(function (file) {   // raise the number when the pictures change
        reel[i] = file;
        if (reel === film && Math.abs(i - shown) < 1) unpack(i, 1);
      }).catch(function () { reel[i] = false; if (!i && reel === film) board.classList.remove('run'); });
    })(i);
  }
  function unpack(n, way) {   // opens the next frames away from the scroll, so it never waits for a picture, and lets go of the ones left behind
    for (var k in near) if ((k - n) * way < -1 || (k - n) * way > 6) { if (near[k].pic) near[k].pic.close(); delete near[k]; }
    for (var j = 0; j < 7; j++) (function (i) {
      if (!film[i] || near[i]) return;
      var slot = near[i] = { pic: null }, reel = film;
      createImageBitmap(film[i]).then(function (pic) {
        if (near[i] !== slot) { pic.close(); return; }
        slot.pic = pic;
        if (i === Math.round(shown)) turnTo();
      }).catch(function () { reel[i] = false; });
    })(n + j * way);
  }
  function roll(now) {
    if (!motion()) { rolling = false; return; }
    var far = Math.abs(goal - shown), step = Math.min(now - clock, 60) / 1000 * (far > MOVE + 6 ? 40 : 27);
    clock = now;
    var next = goal > shown ? Math.min(goal, shown + step) : Math.max(goal, shown - step), n = Math.round(next);
    unpack(n, goal > shown ? 1 : -1);
    if (film[n] === false || near[n] && near[n].pic) { shown = next; turnTo(); }   // a frame still on its way is waited for, a missing one is passed over
    if (shown !== goal) requestAnimationFrame(roll); else rolling = false;
  }
  function turnTo() {
    var f = Math.round(shown), pic = near[f] && near[f].pic;
    skills.forEach(function (e, k) { e.classList.toggle('on', shown >= (k ? FIRST + (k - 1) * MOVE + TOUCH : 2)); });
    if (!pic || f === drawn) return;
    var d = Math.min(devicePixelRatio || 1, 2), w = Math.round(scene.clientWidth * d), h = Math.round(scene.clientHeight * d);
    if (scene.width !== w || scene.height !== h) { scene.width = w; scene.height = h; }
    var W = pic.width, H = pic.height, sw = Math.min(W, H * w / h);
    var g = Math.max(0, shown - FIRST) / MOVE, i = Math.min(2, Math.floor(g)), x = mix(POST[i], POST[i + 1], ease(g - i)) * W;
    scene.getContext('2d').drawImage(pic, Math.max(0, Math.min(W - sw, x - sw / 2)), 0, sw, H, 0, 0, w, h);
    drawn = f;
  }

  /* ---- Case studies: the arrows move one card at a time and the count follows ---- */
  var cards = all('.case'), turns = all('[data-turn]'), count = $('.turn b'), at = 0;
  function gap(card) {   // how far a card is from the starting edge, positive = still ahead
    var a = card.getBoundingClientRect(), b = rail.getBoundingClientRect(), edge = parseFloat(getComputedStyle(rail).scrollPaddingLeft) || 0;
    return rtl ? b.right - edge - a.right : a.left - b.left - edge;
  }
  function place() {
    if (!rail) return;
    var room = rail.scrollWidth - rail.clientWidth, x = Math.abs(rail.scrollLeft), best = 1e9;
    cards.forEach(function (c, i) { var d = Math.abs(gap(c)); if (d < best) { best = d; at = i; } });
    if (x > room - 4) at = cards.length - 1;
    count.textContent = at + 1;
    turns[0].disabled = x < 4; turns[1].disabled = x > room - 4;
  }
  turns.forEach(function (b) {
    b.addEventListener('click', function () {
      var to = cards[Math.max(0, Math.min(cards.length - 1, at + Number(b.dataset.turn)))];
      rail.scrollBy({ left: (rtl ? -1 : 1) * gap(to), behavior: calm.matches ? 'auto' : 'smooth' });
    });
  });
  var placing = false;
  if (rail) rail.addEventListener('scroll', function () { if (!placing) { placing = true; requestAnimationFrame(function () { placing = false; place(); }); } }, { passive: true });

  var queued = false;
  function queue() { if (!queued) { queued = true; requestAnimationFrame(function () { queued = false; onScroll(); }); } }

  /* ---- The endless lanes need a second copy of the names ---- */
  lanes.forEach(function (l) {
    var copy = l.firstElementChild.cloneNode(true); copy.setAttribute('aria-hidden', 'true'); l.appendChild(copy);
  });

  /* ---- Campaigns: a card opens its details in a dialog. The browser keeps the focus inside, closes on Escape
     and hands the focus back. Without this file, or with Ctrl held, the card is a plain link to the original post.
     The film is Facebook's own player: nothing loads from Facebook before the play button is pressed ---- */
  if (window.HTMLDialogElement) all('[data-ad]').forEach(function (a) {
    var box = document.getElementById(a.dataset.ad), shot = $('.ad-shot', box), film = $('.film', box);
    a.setAttribute('role', 'button'); a.setAttribute('aria-haspopup', 'dialog');
    function open(e) {
      if (e.ctrlKey || e.metaKey || e.shiftKey) return;
      e.preventDefault();
      root.style.setProperty('--bar', innerWidth - root.clientWidth + 'px');
      root.classList.add('held');
      box.showModal(); $('h2', box).focus(); box.scrollTop = 0;
    }
    a.addEventListener('click', open);
    a.addEventListener('keydown', function (e) { if (e.key === ' ') open(e); });
    film.addEventListener('click', function () {
      var f = document.createElement('iframe');
      f.title = film.dataset.title; f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen'; f.allowFullscreen = true;
      f.src = 'https://www.facebook.com/plugins/video.php?show_text=false&autoplay=true&href=' + encodeURIComponent(film.dataset.film);
      shot.appendChild(f); shot.classList.add('on'); f.focus();
    });
    box.addEventListener('click', function (e) { if (e.target === box || e.target.closest('[data-shut]')) box.close(); });
    box.addEventListener('close', function () {
      var f = $('iframe', shot); if (f) f.remove();   // closing stops the film
      shot.classList.remove('on'); root.classList.remove('held'); a.focus({ preventScroll: true });
    });
  });

  /* ---- Strategy: each title opens its page of the file. On small screens the pages open in place, so the title
     that was pressed is held where it is while the page above it closes ---- */
  var tabs = all('.tab button');
  tabs.forEach(function (b) {
    b.addEventListener('click', function () {
      var was = b.getBoundingClientRect().top;
      tabs.forEach(function (o) {
        o.setAttribute('aria-expanded', String(o === b));
        document.getElementById(o.getAttribute('aria-controls')).classList.toggle('on', o === b);
      });
      scrollBy({ top: b.getBoundingClientRect().top - was, behavior: 'instant' });
    });
  });

  /* ---- Viewer: an event photo, its video or a content sample opens with the other pictures of its group. They stand in one
     scrolling row, so a swipe is the browser's own; the arrows and the keys scroll the same row.
     Without this file, or with Ctrl held, the link opens the photo itself ---- */
  var viewer = $('.viewer');
  if (window.HTMLDialogElement && viewer) (function () {
    var track = $('.track', viewer), title = $('.viewer-title', viewer), post = $('.post', viewer), tally = $('.turn span', viewer), moves = all('[data-step]', viewer), here = 0, total = 0, from = null, under = null, note = null, words = [];
    function mark(i) {
      here = i; tally.textContent = (i + 1) + ' / ' + total;
      moves[0].disabled = i === 0; moves[1].disabled = i === total - 1;
      if (note) note.textContent = words[i];
      all('video', track).forEach(function (v) { if (v.parentNode !== track.children[i]) v.pause(); });
    }
    function go(i, quick) {
      i = Math.max(0, Math.min(total - 1, i));
      track.scrollTo({ left: (rtl ? -1 : 1) * i * track.clientWidth, behavior: quick || calm.matches ? 'instant' : 'smooth' });
      if (quick) mark(i);
    }
    all('.event,[data-gallery]').forEach(function (ev) {
      var shots = all('.shot,.pic', ev), link = $('.post', ev);
      shots.forEach(function (a, i) {
        a.setAttribute('role', 'button'); a.setAttribute('aria-haspopup', 'dialog');
        function open(e) {
          if (e.ctrlKey || e.metaKey || e.shiftKey) return;
          e.preventDefault();
          from = a; total = shots.length; track.textContent = ''; note = null;
          words = shots.map(function (s) { return $('img', s).alt; });
          shots.forEach(function (s) {
            var li = document.createElement('li'), pic = $('img', s).cloneNode(); pic.sizes = link ? '100vw' : 'min(100vw, ' + pic.getAttribute('width') + 'px)'; pic.loading = 'eager';
            if (s.dataset.film) {   // a video: only its poster loads here, the file itself waits for the play button
              var film = document.createElement('video');
              film.controls = true; film.preload = 'none'; film.playsInline = true; film.poster = s.dataset.film; film.src = s.href;
              film.width = pic.getAttribute('width'); film.height = pic.getAttribute('height'); film.setAttribute('aria-label', pic.alt);
              pic = film;
            }
            li.appendChild(pic); track.appendChild(li);
          });
          if (!ev.dataset.gallery) {   // an event: its name, then what the photo or video on show is
            title.innerHTML = $('h3', ev).innerHTML;
            note = title.appendChild(document.createElement('small')); note.className = 'note';
          }
          if (link) { post.href = link.href; post.setAttribute('aria-label', link.getAttribute('aria-label')); }
          if (ev.dataset.gallery) {   // content samples: the name of the brand, then the credit line
            title.textContent = ev.dataset.gallery;
            title.appendChild(document.createElement('small')).textContent = $('.credit', ev).textContent;
          }
          post.hidden = !link; under = a.closest('dialog');   // HEDEF's samples open on top of its campaign details
          viewer.classList.toggle('one', total < 2);
          if (!under) root.style.setProperty('--bar', innerWidth - root.clientWidth + 'px');
          root.classList.add('held');
          viewer.showModal(); title.focus(); go(i, true);
        }
        a.addEventListener('click', open);
        a.addEventListener('keydown', function (e) { if (e.key === ' ') open(e); });
      });
    });
    track.addEventListener('scroll', function () {
      var i = Math.round(Math.abs(track.scrollLeft) / track.clientWidth);
      if (i !== here && i < total) mark(i);
    }, { passive: true });
    addEventListener('resize', function () { if (viewer.open) go(here, true); });
    moves.forEach(function (b) { b.addEventListener('click', function () { go(here + Number(b.dataset.step)); }); });
    viewer.addEventListener('keydown', function (e) {
      var way = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
      if (way && e.target.tagName !== 'VIDEO') { e.preventDefault(); go(here + (rtl ? -way : way)); }   // inside the video the arrows move its time
    });
    viewer.addEventListener('click', function (e) { if (e.target.matches('.track li') || e.target.closest('[data-shut]')) viewer.close(); });
    viewer.addEventListener('close', function () { all('video', track).forEach(function (v) { v.pause(); }); if (!under) root.classList.remove('held'); if (from) from.focus({ preventScroll: true }); });
  })();

  /* ---- Events on touch screens: there is no mouse to light a photo, so the one in the middle of the screen lights up.
     On phones the photos sit in a row to swipe, so there it is also the one in the middle of the row ---- */
  var touch = matchMedia('(hover: none)'), narrow = matchMedia('(max-width: 600px)'), lamp;
  function light() {
    if (lamp) lamp.disconnect();
    if (!touch.matches) return;
    lamp = new IntersectionObserver(function (es) {
      es.forEach(function (e) { e.target.classList.toggle('lit', e.isIntersecting); });
    }, { rootMargin: '-38% ' + (narrow.matches ? '-49%' : '0px') });
    all('.shot').forEach(function (s) { lamp.observe(s); });
  }
  light(); touch.addEventListener('change', light); narrow.addEventListener('change', light);

  /* ---- Highlight the current section in the menu ---- */
  var links = all('.nav a[href^="#"],.head .pill');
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
  all('.tally dl div').forEach(function (el) { enter.observe(el); });

  all('.mind h2 span,.mind .tag,.mind .sub,.mind .lead-in,.mind .post').forEach(function (el, k) { el.classList.add('rise'); if (k < 6) el.style.setProperty('--wait', k * 0.05 + 's'); enter.observe(el); });

  /* ---- The logo at the foot: two squares swap places twice and part, then every letter
     starts as one square and stretches, stroke after stroke, until the name is written ---- */
  var sign = document.querySelector('.sign'), signOn = false, signFrom = 0;
  // One entry per letter, right to left: when it starts, how its square arrives, then its strokes in writing order.
  // A stroke is x, y, width, height and the side it grows from. The first one begins as a square; each next one
  // comes out of the end of the one before. The logo's own outline trims them, so the finished name is the exact logo.
  var LETTERS = [
    [.00, 'fly', [1254, 280, 66, 181, 't'], [1024, 392, 296, 69, 'r'], [1138, 280, 65, 181, 'b'], [1024, 280, 66, 181, 'b']], // seen
    [.05, 'pop', [852, 280, 71, 181, 't'], [739, 392, 300, 69, 'r', 1], [739, 280, 71, 181, 'b'], [739, 280, 184, 70, 'l']],    // fa
    [.16, 'slide', [586, 280, 65, 181, 't'], [586, 392, 160, 69, 'l']],                                                        // ya
    [.05, 'blink', [423, 171, 61, 290, 't'], [423, 392, 170, 69, 'l']],                                                        // alef
    [.06, 'pop', [311, 280, 70, 288, 't'], [181, 501, 200, 67, 'r'], [181, 280, 71, 288, 'b']],                                // noon
    [.03, 'blink', [1241, 609, 72, 179, 't'], [1030, 721, 283, 67, 'r'], [1125, 609, 73, 179, 'b'], [1125, 609, 188, 70, 'l']], // qaf
    [.14, 'pop', [970, 608, 65, 180, 't'], [870, 721, 165, 67, 'r']],                                                          // noon
    [.04, 'slide', [703, 721, 175, 67, 'l'], [808, 609, 70, 179, 'b'], [703, 609, 175, 68, 'r']],                              // dal
    [.12, 'pop', [589, 608, 66, 180, 't'], [480, 720, 175, 68, 'r']],                                                          // ya
    [.01, 'blink', [422, 501, 66, 383, 't'], [191, 822, 297, 62, 'r'], [191, 614, 70, 270, 'b']]                               // lam
  ];
  // The dots slide out of the letter they belong to: x, y, size, and how far away they start
  var DOTS = [[553, 497, 53, -96], [639, 497, 53, -96], [974, 508, 54, 106], [1170, 508, 54, 106], [1252, 508, 54, 106], [533, 824, 53, -96], [611, 824, 53, -96], [805, 194, 53, 90]];
  // Seconds: first swap ends, second swap ends, the squares have parted, length of a stroke, everything written
  var SWAP1 = .24, SWAP2 = .4, PART = .54, STROKE = .22, DONE = 1.28;
  function unit(t) { return Math.max(0, Math.min(1, t)); }
  function snap(t) { t = unit(t); return t < .5 ? Math.pow(2, 14 * t - 7) / 2 - .0039 * (1 - 2 * t) : 1 - Math.pow(2, 7 - 14 * t) / 2 + .0039 * (2 * t - 1); }
  function reach(t) { return 1 - Math.pow(1 - Math.pow(unit(t), 1.5), 4); }
  function mixn(a, b, k) { return a + (b - a) * k; }
  if (sign) {
    var NS = 'http://www.w3.org/2000/svg', whole = sign.querySelector('.whole');
    var make = function (tag, parent, fill) { var n = document.createElementNS(NS, tag); if (fill) n.setAttribute('fill', fill); parent.appendChild(n); return n; };
    var box = function (n, x, y, w, h) { n.setAttribute('x', x); n.setAttribute('y', y); n.setAttribute('width', Math.max(0, w)); n.setAttribute('height', Math.max(0, h)); };
    var clip = make('clipPath', sign), cut = make('path', clip); clip.id = 'name-cut';
    cut.setAttribute('d', whole.firstChild.getAttribute('d')); cut.setAttribute('clip-rule', 'evenodd');
    var parts = make('g', sign), drawn = make('g', parts);
    var strokes = LETTERS.map(function (l) { return l.slice(2).map(function () { return make('rect', drawn, '#f5f1ea'); }); });
    var dots = DOTS.map(function () { return make('rect', drawn, '#f5f1ea'); });
    var flyer = make('rect', parts, '#f5f1ea'), spark = make('rect', parts, '#6095f5'); spark.setAttribute('class', 'spark');
    var drawSign = function (t) {
      var end = t >= DONE;
      whole.style.display = end ? '' : 'none'; parts.style.display = end ? 'none' : '';
      if (end) return;
      // the pair, always touching at one corner: across, then up and down, then apart
      var a = snap(t / SWAP1), b = snap((t - SWAP1 + .03) / (SWAP2 - SWAP1)), c = reach((t - SWAP2) / (PART - SWAP2 + .06));
      var s = mixn(210, 112, snap(t / SWAP1 - .06)), x = 750, y = 528;
      box(spark, mixn(mixn(x, x - s, a), 249, c), mixn(mixn(y - s, y, b), 194, c), mixn(s, 53, c), mixn(s, 53, c));
      box(flyer, mixn(mixn(x - s, x, a), 1254, c), mixn(mixn(y, y - s, b), 280, c), mixn(s, 66, c), mixn(s, 66, c));
      flyer.style.display = t < PART + .06 ? '' : 'none';
      LETTERS.forEach(function (l, i) {
        var from = l[1] === 'fly' ? PART + .06 : SWAP2 + .07 + l[0], u = t - from;
        for (var n = 2; n < l.length; n++) {
          var q = l[n], r = strokes[i][n - 2], first = n === 2, k = reach((u - (first ? .07 : .07 + (n - 2) * STROKE * .58)) / STROKE);
          var up = q[4] === 't' || q[4] === 'b', least = first ? Math.min(q[2], q[3]) : 0, w = q[2], h = q[3], show = 1, dx = 0;
          if (up) h = mixn(least, h, k); else w = mixn(least, w, k);
          if (first) {
            show = u < 0 ? 0 : 1;
            if (l[1] === 'blink') show = u < 0 ? 0 : u < .03 ? 1 : u < .06 ? .25 : 1;
            if (l[1] === 'slide' && u < .09) { var e = 1 - reach(u / .09); dx = 150 * e; if (!up || h < w * 1.2) w += 130 * e; }
          }
          if (dx) r.removeAttribute('clip-path'); else r.setAttribute('clip-path', 'url(#name-cut)');
          r.style.opacity = show && (w && h ? show : 0);
          box(r, dx + (q[4] === 'r' ? q[0] + q[2] - w : q[0]), q[4] === 'b' ? q[1] + q[3] - h : q[1], w, h);
        }
      });
      DOTS.forEach(function (q, i) {
        var k = reach((t - DONE + .27 - i * .01) / .19);
        dots[i].style.opacity = k ? 1 : 0; box(dots[i], q[0], q[1] + q[3] * (1 - k), q[2], q[2]);
      });
    };
    var runSign = function (now) {
      if (!signOn || !motion()) return;
      var t = (now - signFrom) / 1000; drawSign(t);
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
    if (!motion()) { if (sign) drawSign(DONE); wall.style.removeProperty('--wy'); if (vow) vow.style.removeProperty('--p'); if (track) track.style.removeProperty('--p'); if (board) board.classList.remove('run'); film = null; near = {}; shown = 0; }
    drawn = -1; if (film) turnTo();
    place(); layRoute(); launch();
    drawnAt = null; drawHero(performance.now()); drawLogos(); onScroll();
  }
  function tick(now) {   // runs only while the squares are on screen
    var top = seen(hero), low = seen(logos);
    if (calm.matches || !top && !low) { ticking = false; return; }
    glide += (scrollY - glide) * (1 - Math.exp(-Math.min(now - glideAt, 50) / 110));
    if (Math.abs(scrollY - glide) < 0.3) glide = scrollY;
    glideAt = now;
    if (top && (glide !== scrollY || now - born < 1800 || ++beat % 3 === 0)) drawHero(now);   // on a still page the slow sway needs only every third frame
    if (low) drawLogos();
    requestAnimationFrame(tick);
  }
  function wake() {
    if (ticking || calm.matches || !seen(hero) && !seen(logos)) return;
    ticking = true; glide = scrollY; glideAt = performance.now(); requestAnimationFrame(tick);
  }
  born = performance.now();
  setup();
  /* ---- Pointer: a blue dot under the mouse and a ring that trails it. Real mouse only; decoration, never in the way of a click ---- */
  if (matchMedia('(hover: hover) and (pointer: fine)').matches) (function () {
    var add = function (c) { var e = document.createElement('i'); e.className = c; e.setAttribute('aria-hidden', 'true'); return document.body.appendChild(e); };
    var ring = add('ring'), dot = add('dot'), x = 0, y = 0, rx = 0, ry = 0, last = 0, on = false, busy = false;
    var at = function (e, a, b) { e.style.translate = a.toFixed(1) + 'px ' + b.toFixed(1) + 'px'; };
    function trail(now) {
      var k = calm.matches ? 1 : 1 - Math.exp(-Math.min(now - last, 50) / 75);
      last = now; rx = mix(rx, x, k); ry = mix(ry, y, k);
      busy = Math.abs(x - rx) + Math.abs(y - ry) > 0.2;
      if (!busy) { rx = x; ry = y; }
      at(ring, rx, ry);
      if (busy) requestAnimationFrame(trail);
    }
    function show(v) { on = v; root.classList.toggle('pointer', v); }
    addEventListener('pointermove', function (e) {
      if (e.pointerType !== 'mouse') { if (on) show(false); return; }
      x = e.clientX; y = e.clientY; at(dot, x, y);
      if (!on) { if (!x && !y) return; rx = x; ry = y; show(true); }   // some browsers report 0,0 before the mouse has moved
      if (!busy) { busy = true; last = performance.now() - 16; requestAnimationFrame(trail); }
    }, { passive: true });
    document.addEventListener('pointerover', function (e) {
      ring.classList.toggle('over', !!(e.target.closest && e.target.closest('a,button')));
    });
    root.addEventListener('mouseleave', function () { show(false); });
  })();

  addEventListener('scroll', queue, { passive: true });
  addEventListener('resize', setup);
  pieces.forEach(function (i) { if (!i.complete) i.addEventListener('load', launch); });
  var fit = new ResizeObserver(function () { layRoute(); launch(); }); fit.observe(hero.parentNode); fit.observe($('.contact'));   // the hero grows when the fonts arrive
  calm.addEventListener('change', setup);
})();
