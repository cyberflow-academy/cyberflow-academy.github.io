// Preview clips. Nothing loads until a clip is near the viewport; clips pause when scrolled away.
// Every preview autoplays muted and plays ONCE (no loop): when it ends it stays on its last frame and is not restarted.
// The course page preview has controls and a Peter voiceover: anyone who wants the sound can unmute or replay it there
// (sound plays at half volume).
(function () {
  var vids = document.querySelectorAll('video.pv');
  if (!vids.length || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches)) return;
  vids.forEach(function (v) {
    v.muted = true; v.loop = false; v.volume = 0.5;
    v.addEventListener('ended', function () { v.dataset.done = '1'; });
  });
  if (!('IntersectionObserver' in window)) { vids.forEach(function (v) { v.preload = 'metadata'; }); return; }
  var play = function (v) { var p = v.play(); if (p && p.catch) p.catch(function () {}); };
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (en) {
      var v = en.target;
      if (en.isIntersecting && en.intersectionRatio > 0.35) { if (!v.dataset.done) play(v); }
      else if (!v.paused) v.pause();
    });
  }, { threshold: [0, 0.35, 0.6] });
  vids.forEach(function (v) { io.observe(v); });
})();
