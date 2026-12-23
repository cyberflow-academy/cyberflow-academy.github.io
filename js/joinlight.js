/* The light on the "Join the family" button in the top bar (styles: css/joinlight.css).
   Once shortly after arriving, then every 14 seconds. It stays still while someone is busy: typing, watching a video with
   the sound on, at a practice lab, or looking at a part of the page that has its own join buttons. */
(function () {
  'use strict';
  var b = document.querySelector('.top .btn-squad, .ap-top-join'); if (!b) return;
  var QUIET = '#cafe, #after, #try, #pricing, #final, .c-join';
  var mm = function (q) { return !!(window.matchMedia && matchMedia(q).matches); };
  function busy() {
    var a = document.activeElement, h = innerHeight;
    if (document.hidden || b.matches(':hover, :focus-visible') || (a && a.matches('input:not([type=checkbox]), textarea'))) return true;
    if ([].some.call(document.querySelectorAll('video'), function (v) { return !v.paused && !v.muted; })) return true;
    return [].some.call(document.querySelectorAll(QUIET), function (e) { var r = e.getBoundingClientRect(); return r.height && r.top < h * .7 && r.bottom > h * .15; });
  }
  function glint() { if (busy()) return; b.classList.remove('glint'); void b.offsetWidth; b.classList.add('glint'); }
  /* the homepage headline makes its entrance first */
  if (!mm('(prefers-reduced-motion: reduce)')) setTimeout(function () { glint(); setInterval(glint, 14000); }, document.querySelector('.hero') ? 4500 : 2200);
  /* with a mouse: the closer the cursor, the brighter the edge on that side */
  if (mm('(hover: hover) and (pointer: fine)')) {
    var pt = null;
    window.addEventListener('pointermove', function (e) {
      if (!pt) requestAnimationFrame(function () {
        var r = b.getBoundingClientRect(), x = pt.clientX - r.left, y = pt.clientY - r.top, far = Math.hypot(Math.max(-x, 0, x - r.width), Math.max(-y, 0, y - r.height)); pt = null;
        b.style.setProperty('--near', Math.max(0, 1 - far / 240).toFixed(2));
        b.style.setProperty('--rx', Math.round(Math.min(Math.max(x, 0), r.width)) + 'px'); b.style.setProperty('--ry', Math.round(Math.min(Math.max(y, 0), r.height)) + 'px');
      });
      pt = e;
    }, { passive: true });
  }
})();
