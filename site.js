/* Shared behaviour for every page:
   1. the mobile menu
   2. loading MathJax, but only on pages that actually contain math */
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

  /* ---- 2. Math rendering (MathJax, loaded on demand) ------------------ */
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
