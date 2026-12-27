/* The slideshow at the top of /adventure/. Without this script the first
   photograph simply stays up. */
(function () {
  'use strict';
  var slides = Array.prototype.slice.call(document.querySelectorAll('#slides .adv-slide'));
  var bar = document.getElementById('slide-bar');
  var stop = document.getElementById('slide-stop');
  if (slides.length < 2 || !bar) return;

  var HOLD = 5000;
  var at = 0, timer = 0, turn = 0;
  var playing = !matchMedia('(prefers-reduced-motion: reduce)').matches;

  function wrap(i) { return (i + slides.length) % slides.length; }

  /* Fetch a slide's picture; resolves either way so one bad file can't stall. */
  function load(i) {
    var img = slides[wrap(i)].querySelector('img');
    if (img.dataset.srcset) {
      img.srcset = img.dataset.srcset;
      delete img.dataset.srcset;
    }
    return img.decode ? img.decode().catch(function () {}) : Promise.resolve();
  }

  function queue() {
    clearTimeout(timer);
    if (playing && !document.hidden) timer = setTimeout(function () { show(at + 1); }, HOLD);
  }

  function show(i) {
    var mine = ++turn;                    /* a quicker press wins */
    clearTimeout(timer);
    i = wrap(i);
    load(i).then(function () {
      if (mine !== turn) return;
      slides[at].classList.remove('is-on');
      at = i;
      slides[at].classList.add('is-on');
      load(at + 1);
      queue();
    });
  }

  function label() { stop.textContent = playing ? 'Pause' : 'Play'; }

  document.getElementById('slide-prev').addEventListener('click', function () { show(at - 1); });
  document.getElementById('slide-next').addEventListener('click', function () { show(at + 1); });
  stop.addEventListener('click', function () { playing = !playing; label(); queue(); });
  document.addEventListener('visibilitychange', queue);

  label();
  bar.hidden = false;
  queue();
  addEventListener('load', function () { load(1); });
})();
