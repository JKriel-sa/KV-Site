/* The full-size photo viewer, shared by /portfolio/ and /portfolio/personal/.
   KVViewer(records) returns a function that opens record i. A record is
   { full, small, w, h, label, alt }, where w and h are the size of the full
   file. If the page's viewer holds a vinyl disc, it slides out and plays. */
window.KVViewer = function (records) {
  'use strict';

  var deck = document.getElementById('deck');
  var pull = document.getElementById('pull');
  var big  = document.getElementById('deck-img');
  var disc = pull.querySelector('.deck__disc');
  var at = 0;

  function fit() {
    var rec = records[at];
    var W = pull.clientWidth, H = pull.clientHeight, m = Math.min(W, H) * 0.05;
    var out = disc ? 0.36 : 0;          /* how much of the disc shows */
    var ar = rec.w / rec.h, w, h, dd, up = W < H;
    /* Wide windows: the disc comes out to the right. Tall ones: out of the top. */
    if (up) {
      w = Math.min(W - 2 * m, (H - 2 * m) / (1 / ar + 0.92 * out * Math.min(1, 1 / ar)));
      h = w / ar;
      dd = Math.min(w, h) * 0.92;
    } else {
      h = Math.min(H - 2 * m, (W - 2 * m) / (ar + 0.92 * out));
      w = h * ar;
      dd = Math.min(w, h) * 0.92;
    }
    var show = dd * out;
    var x = up ? (W - w) / 2 : (W - w - show) / 2;
    var y = up ? (H - h + show) / 2 : (H - h) / 2;
    var v = {
      '--x': x, '--y': y, '--w': w, '--h': h, '--dd': dd,
      '--dx': up ? x + (w - dd) / 2 : x + w + show - dd,
      '--dy': up ? y - show : y + (h - dd) / 2,
      '--ox': up ? 0 : -show - dd * 0.02,
      '--oy': up ? show + dd * 0.02 : 0
    };
    Object.keys(v).forEach(function (k) { pull.style.setProperty(k, v[k] + 'px'); });
    big.sizes = Math.round(w) + 'px';
  }

  function show(i) {
    at = (i + records.length) % records.length;
    var rec = records[at];
    deck.classList.remove('is-out');
    if (rec.label) pull.style.setProperty('--label', rec.label);
    big.removeAttribute('srcset');
    big.alt = rec.alt;
    fit();
    /* The small file is 1200 on its longest side. */
    big.srcset = rec.small + ' ' + Math.round(1200 * rec.w / Math.max(rec.w, rec.h)) + 'w, ' + rec.full + ' ' + rec.w + 'w';
    big.src = rec.small;
    void deck.offsetWidth;              /* restart the slide from in the sleeve */
    deck.classList.add('is-out');
  }
  function open(i) {
    deck.showModal();
    show(i);
  }

  document.getElementById('prev').addEventListener('click', function () { show(at - 1); });
  document.getElementById('next').addEventListener('click', function () { show(at + 1); });
  document.getElementById('shut').addEventListener('click', function () { deck.close(); });
  pull.addEventListener('click', function (e) { if (e.target === pull) deck.close(); });
  deck.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowLeft') show(at - 1);
    if (e.key === 'ArrowRight') show(at + 1);
  });

  addEventListener('resize', function () { if (deck.open) fit(); });
  return open;
};

/* Photographs hung on the page itself: each link already points at its full
   file, so without this script they simply open. */
(function () {
  'use strict';
  var links = Array.prototype.slice.call(document.querySelectorAll('.hung[data-w]'));
  if (links.length) {
    var open = window.KVViewer(links.map(function (a) {
      return {
        full: a.getAttribute('href'), small: a.dataset.small,
        w: +a.dataset.w, h: +a.dataset.h, alt: a.querySelector('img').alt
      };
    }));
    links.forEach(function (a, i) {
      a.addEventListener('click', function (e) {
        if (e.metaKey || e.ctrlKey || e.shiftKey) return;
        e.preventDefault();
        open(i);
      });
    });
  }

  /* --- Menu: a click anywhere else shuts it -------------------------------- */
  var toggle = document.getElementById('menu-toggle');
  document.addEventListener('pointerdown', function (e) {
    if (toggle.getAttribute('aria-expanded') === 'true' &&
        !e.target.closest('#site-menu, #menu-toggle')) toggle.click();
  });

  /* --- Shop clock ---------------------------------------------------------- */
  var clock = document.getElementById('clock');
  function tick() {
    clock.textContent = new Date().toLocaleTimeString('en-US',
      { timeZone: 'America/Chicago', hour: 'numeric', minute: '2-digit' }) + ' in';
  }
  tick();
  clock.hidden = false;
  setInterval(tick, 15000);
})();
