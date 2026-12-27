/* The record rack on /portfolio/. The photographs come from the JSON block in
   the page, which make-portfolio.py writes from its PHOTOS table. */
(function () {
  'use strict';

  var stage = document.getElementById('stage');
  var data = document.getElementById('rack-photos');
  if (!stage || !data) return;

  var records = JSON.parse(data.textContent);
  var open = window.KVViewer(records);
  var shop = document.getElementById('shop');
  var stop = document.getElementById('stop');
  var calm = matchMedia('(prefers-reduced-motion: reduce)');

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
  /* One flat layer: the record turns inside it and the light on it does not. As
     separate layers in the 3D scene they cost four fifths of the frame rate. */
  var platter = el('disc disc--platter', rack);
  var record = el('platter__record', platter);
  el('platter__light', platter);
  var turn = el('rack__turn', rack);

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
    node.faces = [];
    el('sleeve__disc', lift);
    /* A sleeve is a thin box: the photograph on both faces, card on the edges. */
    ['front', 'rear'].forEach(function (side) {
      var pic = new Image();
      pic.className = 'sleeve__face sleeve__face--' + side;
      pic.src = rec.art; pic.alt = ''; pic.draggable = false;
      lift.appendChild(pic);
      node.faces.push(pic);
    });
    ['top', 'spine', 'mouth'].forEach(function (edge) {
      el('sleeve__edge sleeve__edge--' + edge, lift);
    });
    sleeves.push(node);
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
    platter.style.transform = 'translateY(1px) rotateX(90deg)';
    draw(true);
  }

  /* --- Turn it ------------------------------------------------------------ */
  var CRUISE = calm.matches ? 0 : 9;    /* degrees a second */
  var angle = -20, speed = CRUISE, stopped = calm.matches;
  var fan = calm.matches ? 1 : 0;       /* 0: one stack, 1: spread round the rack */
  var hot = null, drag = null, raf = 0, last = 0, seen = true;

  function draw(place) {
    turn.style.transform = 'rotateY(' + angle + 'deg)';
    record.style.transform = 'rotate(' + -angle + 'deg)';
    var e = 1 - Math.pow(1 - fan, 3);
    for (var k = 0; k < COUNT; k++) {
      var a = k * STEP * e, node = sleeves[k];
      if (place) node.style.transform = 'rotateY(' + a + 'deg) translateX(' + inner + 'px)';
      shade(node, a + angle);
    }
  }

  /* The lamps are up and to the left, so a sleeve brightens as it swings to face
     them and falls into shade as it turns away. Rounded to steps the eye can't
     see, so most frames change nothing. */
  function shade(node, yaw) {
    var facing = Math.cos((yaw + 32) * Math.PI / 180);
    for (var f = 0; f < 2; f++) {
      var lit = Math.round((0.40 + 0.66 * Math.max(0, f ? -facing : facing)) * 40) / 40;
      if (node.faces[f].lit !== lit) {
        node.faces[f].lit = lit;
        node.faces[f].style.filter = 'brightness(' + lit + ')';
      }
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
    if (!d.moved && e.type === 'pointerup' && d.on) { setHot(null); open(+d.on.dataset.i); }
    nudge();
  }
  stage.addEventListener('pointerup', release);
  stage.addEventListener('pointercancel', release);
  stage.addEventListener('pointerleave', function () { if (!drag) setHot(null); });

  addEventListener('resize', measure);
  measure();
  nudge();
})();
