/* Case study pages: the small-screen menu, the only script they need. The pages are complete without it */
(function () {
  var nav = document.querySelector('.nav'), menu = document.querySelector('.menu');
  function set(open) {
    nav.classList.toggle('open', open);
    menu.setAttribute('aria-expanded', String(open));
  }
  menu.addEventListener('click', function () { set(!nav.classList.contains('open')); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && nav.classList.contains('open')) { set(false); menu.focus(); }
  });
})();
