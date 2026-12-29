/* The figures count up like a meter the first time each one is seen, slow down and stop on the real figure. Used on every page.
   The page always holds the real figure: each digit stays in its place, unseen, and the turning digit is drawn over it by the
   stylesheet. So nothing moves while it counts, and when it stops the page's own text is put back exactly as it was.
   Years, dates, step numbers and picture counts stay still. For reduced motion, and without this file, all figures simply stand. */
(function () {
  var calm = matchMedia('(prefers-reduced-motion: reduce)');
  if (calm.matches || !window.IntersectionObserver) return;
  var FIGURES = '.tally bdi,.sums bdi,.goals bdi,.goals dd span,.mini bdi,.kpis bdi,.facts dt,.wall .sum strong,[data-count]';
  var meters = [], due = 0;
  function show(m, v) {
    // whole units of the last place, so 19.99 counts as 1999; at least one digit before the point, blanks before that
    var n = String(Math.round(v * m.end)), first;
    while (n.length <= m.places) n = '0' + n;
    first = m.digits.length - n.length;
    m.digits.forEach(function (d, i) { d.setAttribute('data-n', n.charAt(i - first)); });
    m.commas.forEach(function (c) { c.el.style.visibility = c.after > first ? '' : 'hidden'; });   // no comma before there are thousands
  }
  function settle(m) {
    var home = m.el.parentNode;
    m.done = true; seen.unobserve(m.el);
    home.replaceChild(document.createTextNode(m.text), m.el); home.normalize();
  }
  function run(m) {
    var from = Math.max(performance.now(), due), span = m.end < 10 ? 800 : 1300;
    m.on = true; seen.unobserve(m.el);
    due = from + 80;   // figures that arrive together start one after the other
    requestAnimationFrame(function step(t) {
      if (m.done) return;
      var k = Math.max(0, Math.min(1, (t - from) / span));
      if (k === 1) return settle(m);
      show(m, 1 - Math.pow(1 - k, 3));
      requestAnimationFrame(step);
    });
  }
  var seen = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (e.isIntersecting) meters.forEach(function (m) { if (m.el === e.target && !m.on && !m.done) run(m); });
    });
  }, { rootMargin: '0px 0px -6% 0px', threshold: .6 });

  function prepare(node) {
    var parts = node.data.split(/(\d+(?:[.,]\d+)*)/), bits = document.createDocumentFragment(), found = false;
    parts.forEach(function (text, i) {
      if (!(i % 2) || /^(19|20)\d\d$/.test(text) || !+text.replace(/\D/g, '')) { bits.appendChild(document.createTextNode(text)); return; }
      var el = document.createElement('bdi'), point = text.match(/\.(\d+)$/), count = 0;
      var m = { el: el, text: text, end: +text.replace(/\D/g, ''), places: point ? point[1].length : 0, digits: [], commas: [] };
      el.dir = 'ltr'; el.className = 'counting';
      text.split('').forEach(function (ch) {
        var s = document.createElement('i'), digit = /\d/.test(ch);
        s.textContent = ch; el.appendChild(s);
        if (digit) { s.className = 'digit'; m.digits.push(s); count++; }   // until its turn the place stays empty: a waiting zero reads as a result
        else if (ch === ',') { s.style.visibility = 'hidden'; m.commas.push({ el: s, after: count }); }
      });
      bits.appendChild(el); meters.push(m); found = true;
    });
    if (found) node.parentNode.replaceChild(bits, node);
  }
  var nodes = [];
  [].forEach.call(document.querySelectorAll(FIGURES), function (host) {
    var walk = document.createTreeWalker(host, NodeFilter.SHOW_TEXT), n;
    while ((n = walk.nextNode())) if (/\d/.test(n.data) && nodes.indexOf(n) < 0) nodes.push(n);
  });
  nodes.forEach(prepare);
  meters.forEach(function (m) { seen.observe(m.el); });

  function finish() { meters.forEach(function (m) { if (!m.done) settle(m); }); }
  addEventListener('beforeprint', finish);
  calm.addEventListener('change', finish);
})();
