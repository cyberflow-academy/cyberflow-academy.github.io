// Preview clips. Nothing loads until a clip is near the viewport; clips pause when scrolled away.
// All previews autoplay muted and loop. The course page preview has controls and a Peter voiceover:
// anyone who wants the sound can unmute it there (it then plays at half volume).
(function () {
  var vids = document.querySelectorAll('video.pv');
  if (!vids.length || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches)) return;
  vids.forEach(function (v) { v.muted = true; v.volume = 0.5; });
  if (!('IntersectionObserver' in window)) { vids.forEach(function (v) { v.preload = 'metadata'; }); return; }
  var play = function (v) { var p = v.play(); if (p && p.catch) p.catch(function () {}); };
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (en) {
      var v = en.target;
      if (en.isIntersecting && en.intersectionRatio > 0.35) play(v);
      else if (!v.paused) v.pause();
    });
  }, { threshold: [0, 0.35, 0.6] });
  vids.forEach(function (v) { io.observe(v); });
})();
