/* Shared behaviour for every page:
   1. the mobile menu
   2. the live phase portrait in the Home hero
   3. loading MathJax, but only on pages that actually contain math */
(function () {
  'use strict';

  /* ---- 1. Mobile menu ------------------------------------------------ */
  var toggle = document.querySelector('.menu-toggle');
  var menu = document.querySelector('.nav-inner');

  if (toggle && menu) {
    var setOpen = function (open) {
      menu.classList.toggle('open', open);
      toggle.setAttribute('aria-expanded', String(open));
    };

    toggle.addEventListener('click', function () {
      setOpen(!menu.classList.contains('open'));
    });

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape') setOpen(false);
    });

    // If the window is widened past the mobile breakpoint, reset the menu.
    var wide = window.matchMedia('(min-width: 851px)');
    var onChange = function (event) { if (event.matches) setOpen(false); };
    if (wide.addEventListener) wide.addEventListener('change', onChange);
  }

  /* ---- 2. Home hero: live phase portrait of a pendulum ---------------- */
  // H = p^2/2 - cos q. Points inside the separatrix (H < 1) swing back and
  // forth; points outside it (H > 1) spin over the top. Integrated with a
  // symplectic (leapfrog) step so the orbits stay on their energy curves.
  var canvas = document.querySelector('.hero-canvas');
  if (canvas && canvas.getContext) {
    var hero = canvas.parentNode;
    var ctx = canvas.getContext('2d');
    var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
    var Q = 2 * Math.PI, P = 2.7;          // q in [-Q, Q], p in [-P, P]
    var BG = '7, 14, 25';
    var SWING = '111, 179, 230', SPIN = '233, 189, 121';
    var W = 0, H = 0, dpr = 1, pts = [], running = false, visible = true;

    var seed = function () {
      // spread starting points evenly in energy, not area, so both kinds of orbit show
      var q = (Math.random() * 2 - 1) * Q;
      var p = (Math.random() * 2 - 1) * P * 0.95;
      return { q: q, p: p, life: 200 + Math.random() * 900 };
    };
    var X = function (q) { return (q + Q) / (2 * Q) * W; };
    var Y = function (p) { return H / 2 - p / P * H / 2; };
    var energy = function (o) { return 0.5 * o.p * o.p - Math.cos(o.q); };

    var resize = function () {
      var r = hero.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = r.width; H = r.height;
      canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var n = Math.round(Math.min(1400, W * H / 520));
      pts = [];
      for (var i = 0; i < n; i++) pts.push(seed());
      ctx.fillStyle = 'rgb(' + BG + ')';
      ctx.fillRect(0, 0, W, H);
    };

    var step = function (o, dt) {
      o.p -= 0.5 * dt * Math.sin(o.q);
      o.q += dt * o.p;
      o.p -= 0.5 * dt * Math.sin(o.q);
      if (o.q > Q) o.q -= 2 * Q; else if (o.q < -Q) o.q += 2 * Q;
    };

    var dot = function (o, alpha) {
      ctx.fillStyle = 'rgba(' + (energy(o) < 1 ? SWING : SPIN) + ',' + alpha + ')';
      ctx.fillRect(X(o.q) - 0.9, Y(o.p) - 0.9, 1.8, 1.8);
    };
    var seg = function (o, q0, p0, alpha) {
      ctx.strokeStyle = 'rgba(' + (energy(o) < 1 ? SWING : SPIN) + ',' + alpha + ')';
      ctx.beginPath();
      ctx.moveTo(X(q0), Y(p0));
      ctx.lineTo(X(o.q), Y(o.p));
      ctx.stroke();
    };

    var frame = function () {
      if (!running) return;
      ctx.lineWidth = 1.3;
      ctx.fillStyle = 'rgba(' + BG + ', 0.05)';
      ctx.fillRect(0, 0, W, H);
      for (var i = 0; i < pts.length; i++) {
        var o = pts[i];
        var q0 = o.q, p0 = o.p;
        step(o, 0.03);
        if (--o.life < 0 || Math.abs(o.q - q0) > Q) { pts[i] = seed(); continue; }
        seg(o, q0, p0, 0.8);
      }
      requestAnimationFrame(frame);
    };

    // Still picture for reduced motion: trace each orbit once.
    var still = function () {
      ctx.fillStyle = 'rgb(' + BG + ')';
      ctx.fillRect(0, 0, W, H);
      for (var i = 0; i < 90; i++) {
        var o = { q: 0, p: (i / 89 - 0.5) * 2 * P * 0.98, life: 0 };
        for (var k = 0; k < 900; k++) { step(o, 0.03); dot(o, 0.35); }
      }
    };

    var start = function () {
      if (reduce.matches) { running = false; still(); return; }
      if (!running && visible && !document.hidden) { running = true; requestAnimationFrame(frame); }
    };
    var stop = function () { running = false; };

    hero.classList.add('live');
    var cap = hero.querySelector('.hero-caption');
    if (cap) cap.hidden = false;
    resize();
    start();

    var t;
    window.addEventListener('resize', function () {
      clearTimeout(t);
      t = setTimeout(function () { resize(); if (reduce.matches) still(); }, 150);
    });
    document.addEventListener('visibilitychange', function () { document.hidden ? stop() : start(); });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (e) {
        visible = e[0].isIntersecting;
        visible ? start() : stop();
      }).observe(hero);
    }
    if (reduce.addEventListener) reduce.addEventListener('change', function () { stop(); start(); });
  }

  /* ---- 2b. About: show a few photographs, expand on request ----------- */
  var grid = document.getElementById('photo-grid');
  var toggle = document.querySelector('.photos-toggle');
  if (grid && toggle) {
    var SHOW = 6;
    var total = grid.children.length;
    if (total > SHOW) {
      var label = toggle.querySelector('.photos-toggle-label');
      var set = function (open) {
        grid.classList.toggle('is-collapsed', !open);
        toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
        label.textContent = open ? 'See less' : 'See more (' + (total - SHOW) + ')';
      };
      set(false);
      toggle.hidden = false;
      toggle.addEventListener('click', function () {
        var open = toggle.getAttribute('aria-expanded') !== 'true';
        set(open);
        if (open) {
          var next = grid.children[SHOW].querySelector('a');
          if (next) next.focus({ preventScroll: true });
        } else {
          var head = document.getElementById('photos-h');
          if (head && head.getBoundingClientRect().top < 0) head.scrollIntoView({ block: 'start' });
        }
      });
    }
  }

  /* ---- 2c. Short looping clips: play silently, unless motion is reduced -- */
  var reduceClips = window.matchMedia('(prefers-reduced-motion: reduce)');
  [].forEach.call(document.querySelectorAll('.story-video'), function (v) {
    if (reduceClips.matches) { v.controls = true; return; }
    var p = v.play();
    if (p && p.catch) p.catch(function () { v.controls = true; });
  });

  /* ---- 3. Math rendering (MathJax, loaded on demand) ------------------ */
  // Write inline math as \( ... \) and display math as \[ ... \].
  var main = document.querySelector('main');
  if (main && /\\\(|\\\[/.test(main.textContent)) {
    window.MathJax = {
      tex: {
        inlineMath: [['\\(', '\\)']],
        displayMath: [['\\[', '\\]']]
      }
    };
    var script = document.createElement('script');
    script.src = 'https://cdn.jsdelivr.net/npm/mathjax@3.2.2/es5/tex-chtml.js';
    script.async = true;
    document.head.appendChild(script);
  }
})();
