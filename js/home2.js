/* Home page, two doors (2026-12-22): the catalog filtered by the 6 steps of the path. */
(function () {
  'use strict';
  var bar = document.querySelector('.c2-steps'), grid = document.getElementById('c2grid');
  if (!bar || !grid) return;
  var btns = [].slice.call(bar.querySelectorAll('button')), cards = [].slice.call(grid.children), start = document.querySelector('.c2-start');
  function pick(step, focus) {
    btns.forEach(function (b) { var on = b.getAttribute('data-step') === step; b.setAttribute('aria-selected', on ? 'true' : 'false'); b.tabIndex = on ? 0 : -1; if (on && focus) b.focus(); });
    cards.forEach(function (c) {
      var show = step === 'all' ? c.hasAttribute('data-feat') : (' ' + c.getAttribute('data-steps') + ' ').indexOf(' ' + step + ' ') >= 0;
      c.hidden = !show;
    });
    if (start) start.hidden = step !== '1';
  }
  btns.forEach(function (b, i) {
    b.addEventListener('click', function () {
      pick(b.getAttribute('data-step'));
      try { if (typeof window.pulse === 'function') window.pulse('step', 'cat_' + b.getAttribute('data-step')); } catch (e) {}
    });
    b.addEventListener('keydown', function (e) {
      var n = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: btns.length - 1 }[e.key];
      if (n !== undefined && btns[n]) { e.preventDefault(); pick(btns[n].getAttribute('data-step'), true); }
    });
  });
  pick('all');
})();
