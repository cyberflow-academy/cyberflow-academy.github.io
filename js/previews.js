// Preview clips: play (muted) while on screen, pause when scrolled away. Nothing loads until a clip is near the viewport.
(function () {
  var vids = document.querySelectorAll('video.pv');
  if (!vids.length || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches)) return;
  if (!('IntersectionObserver' in window)) { vids.forEach(function (v) { v.preload = 'metadata'; }); return; }
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (en) {
      var v = en.target;
      if (en.isIntersecting && en.intersectionRatio > 0.35) { var p = v.play(); if (p && p.catch) p.catch(function () {}); }
      else if (!v.paused) v.pause();
    });
  }, { threshold: [0, 0.35, 0.6] });
  vids.forEach(function (v) { io.observe(v); });
})();
