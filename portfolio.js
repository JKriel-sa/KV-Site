/* The record rack on /portfolio/.
   Everything is read from the genre lists in the page: to add a photograph,
   add an <li> there and the rack picks it up. */
(function () {
  'use strict';

  var links = Array.prototype.slice.call(document.querySelectorAll('.lp__link[data-w]'));
  var stage = document.getElementById('stage');
  if (!links.length || !stage) return;

  var shop = document.getElementById('shop');
  var stop = document.getElementById('stop');
  var calm = matchMedia('(prefers-reduced-motion: reduce)');

  var records = links.map(function (a) {
    a.style.setProperty('--label', a.dataset.label);
    var img = a.querySelector('img');
    return {
      full: a.getAttribute('href'), small: a.dataset.small,
      w: +a.dataset.w, h: +a.dataset.h, label: a.dataset.label,
      art: img.getAttribute('src'), alt: img.alt
    };
  });

  /* --- Build the rack ----------------------------------------------------- */
  function el(cls, parent) {
    var n = document.createElement('div');
    n.className = cls;
    parent.appendChild(n);
    return n;
  }

  var rack = el('rack', stage);
  var benchFront = el('bench bench--front', rack);
  var benchTop = el('bench bench--top', rack);
  var PLIES = 4;                        /* stacked discs: the rack's metal base */
  var plies = [el('disc disc--shadow', rack)];
  for (var p = 0; p < PLIES; p++) plies.push(el('disc disc--ply', rack));
  var turn = el('rack__turn', rack);
  var platter = el('disc disc--platter', turn);

  /* Whole sets only, so the same picture never sits next to itself. */
  var COUNT = records.length * Math.max(1, Math.round(36 / records.length));
  var STEP = 360 / COUNT;
  var sleeves = [];
  for (var i = 0; i < COUNT; i++) {
    var rec = records[i % records.length];
    var node = el('sleeve', turn);
    node.dataset.i = i % records.length;
    node.style.setProperty('--label', rec.label);
    var lift = el('sleeve__lift', node);
    el('sleeve__disc', lift);
    var pic = new Image();
    pic.src = rec.art; pic.alt = ''; pic.draggable = false;
    lift.appendChild(pic);
    sleeves.push({ node: node, back: null });
  }

  /* --- Size it to the window ---------------------------------------------- */
  var inner = 0;
  function measure() {
    var W = shop.clientWidth, H = shop.clientHeight;
    var narrow = W < 700;
    var r = narrow ? Math.min(W * 0.46, H * 0.34) : Math.min(W * 0.32, H * 0.47);
    var tilt = narrow ? 30 : 23;
    var s = r * 0.46;
    inner = r * 0.47;
    stage.style.setProperty('--persp', Math.round(r * 3.4) + 'px');
    rack.style.setProperty('--tilt', -tilt + 'deg');
    rack.style.setProperty('--r', r + 'px');
    rack.style.setProperty('--s', s + 'px');
    rack.style.setProperty('--cy', narrow ? '57%' : '56.5%');
    /* The bench is two flat pictures: 2.8 x 2.36 radii of planks seen from
       above, and the front seen square on, standing at the near edge. */
    var ply = r * 0.014, deck = ply * (PLIES + 1);
    plies.forEach(function (d, k) {     /* k = 0 is the shadow on the planks */
      d.style.transform = 'translateY(' + (k === 0 ? deck - 1 : ply * k) + 'px) rotateX(90deg)';
    });
    benchTop.style.transform = 'translateY(' + deck + 'px) rotateX(90deg)';
    benchFront.style.transform = 'translateY(' + (deck - r * 0.25) + 'px) translateZ(' + r * 1.18 + 'px)';
    platter.style.transform = 'translateY(-1px) rotateX(90deg)';
    draw(true);
  }

  /* --- Turn it ------------------------------------------------------------ */
  var CRUISE = calm.matches ? 0 : 9;    /* degrees a second */
  var angle = -20, speed = CRUISE, stopped = calm.matches;
  var fan = calm.matches ? 1 : 0;       /* 0: one stack, 1: spread round the rack */
  var hot = null, drag = null, raf = 0, last = 0, seen = true;

  function draw(place) {
    turn.style.transform = 'rotateY(' + angle + 'deg)';
    var e = 1 - Math.pow(1 - fan, 3);
    for (var k = 0; k < COUNT; k++) {
      var a = k * STEP * e, it = sleeves[k];
      if (place) it.node.style.transform = 'rotateY(' + a + 'deg) translateX(' + inner + 'px)';
      var back = Math.cos((a + angle) * Math.PI / 180) < 0;
      if (back !== it.back) { it.back = back; it.node.classList.toggle('is-back', back); }
    }
  }

  function frame(t) {
    raf = 0;
    var dt = Math.min(0.05, (t - (last || t)) / 1000);
    last = t;
    var opening = fan < 1;
    if (opening) fan = Math.min(1, fan + dt / 1.5);
    if (!drag) {
      var want = stopped || hot ? 0 : CRUISE;
      speed += (want - speed) * Math.min(1, dt * (hot ? 9 : 2.2));
      if (Math.abs(speed) < 0.02 && want === 0) speed = 0;
      angle = (angle + speed * dt) % 360;
    }
    draw(opening);
    if (opening || drag || speed || !(stopped || hot)) wake();
  }
  function wake() {
    if (!raf && seen && !document.hidden) raf = requestAnimationFrame(frame);
  }
  function nudge() { if (!raf) last = 0; wake(); }

  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (es) {
      seen = es[es.length - 1].isIntersecting;
      nudge();
    }).observe(shop);
  }
  document.addEventListener('visibilitychange', nudge);

  stop.hidden = false;
  function setStopped(v) {
    stopped = v;
    if (!v) CRUISE = 9;
    stop.textContent = v ? 'Spin the rack' : 'Stop the rack';
    nudge();
  }
  stop.addEventListener('click', function () { setStopped(!stopped); });
  setStopped(stopped);

  /* --- Hover, drag, pull --------------------------------------------------- */
  function setHot(n) {
    if (n === hot) return;
    if (hot) hot.classList.remove('is-up');
    hot = n;
    if (n) n.classList.add('is-up');
    nudge();
  }
  function sleeveAt(e) {
    return e.target.closest ? e.target.closest('.sleeve') : null;
  }

  stage.addEventListener('pointerdown', function (e) {
    if (e.button) return;
    drag = { id: e.pointerId, x: e.clientX, from: e.clientX, t: e.timeStamp, moved: false, on: sleeveAt(e) };
    nudge();
  });
  stage.addEventListener('pointermove', function (e) {
    if (!drag) {
      if (e.pointerType === 'mouse') setHot(sleeveAt(e));
      return;
    }
    if (e.pointerId !== drag.id) return;
    if (!drag.moved) {
      if (Math.abs(e.clientX - drag.from) < 6) return;
      drag.moved = true;
      drag.x = e.clientX;
      setHot(null);
      stage.setPointerCapture(e.pointerId);
      stage.classList.add('is-dragging');
    }
    var by = (e.clientX - drag.x) * 200 / shop.clientWidth * (shop.clientWidth < 700 ? 0.8 : 1);
    var dt = Math.max(1, e.timeStamp - drag.t) / 1000;
    angle += by;
    speed = speed * 0.6 + Math.max(-420, Math.min(420, by / dt)) * 0.4;
    drag.x = e.clientX; drag.t = e.timeStamp;
  });
  function release(e) {
    if (!drag || e.pointerId !== drag.id) return;
    var d = drag;
    drag = null;
    stage.classList.remove('is-dragging');
    if (d.moved && e.timeStamp - d.t > 90) speed = 0; /* held still, then let go */
    if (!d.moved && e.type === 'pointerup' && d.on) open(+d.on.dataset.i);
    nudge();
  }
  stage.addEventListener('pointerup', release);
  stage.addEventListener('pointercancel', release);
  stage.addEventListener('pointerleave', function () { if (!drag) setHot(null); });

  /* --- One record, out of its sleeve --------------------------------------- */
  var deck = document.getElementById('deck');
  var pull = document.getElementById('pull');
  var big  = document.getElementById('deck-img');
  var at = 0;

  function fit() {
    var rec = records[at];
    var W = pull.clientWidth, H = pull.clientHeight, m = Math.min(W, H) * 0.05;
    var out = 0.36;                     /* how much of the disc shows */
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
    pull.style.setProperty('--label', rec.label);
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
    setHot(null);
    deck.showModal();
    show(i);
  }

  links.forEach(function (a, i) {
    a.addEventListener('click', function (e) {
      if (e.metaKey || e.ctrlKey || e.shiftKey) return;
      e.preventDefault();
      open(i);
    });
  });
  document.getElementById('prev').addEventListener('click', function () { show(at - 1); });
  document.getElementById('next').addEventListener('click', function () { show(at + 1); });
  document.getElementById('shut').addEventListener('click', function () { deck.close(); });
  pull.addEventListener('click', function (e) { if (e.target === pull) deck.close(); });
  deck.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowLeft') show(at - 1);
    if (e.key === 'ArrowRight') show(at + 1);
  });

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

  addEventListener('resize', function () { measure(); if (deck.open) fit(); });
  measure();
  nudge();
})();
