/* Course pages (two doors, 2026-12-22): the membership card's Monthly/Yearly switch, the 30-second highlight player, and "See it in action" on kit pages. */
(function () {
  'use strict';
  var card = document.querySelector('.mem2');
  if (card) {
    var tabs = [].slice.call(card.querySelectorAll('.mem2-tog [data-mp]'));
    var set = function (k, focus) {
      tabs.forEach(function (t) { var on = t.getAttribute('data-mp') === k; t.setAttribute('aria-selected', on); t.tabIndex = on ? 0 : -1; if (on && focus) t.focus(); });
      [].forEach.call(card.querySelectorAll('.mem2-p[data-mp], .mem2-btn[data-mp]'), function (el) { el.hidden = el.getAttribute('data-mp') !== k; });
      try { if (typeof window.pulse === 'function') window.pulse('co', 'card_' + k); } catch (e) {}
    };
    tabs.forEach(function (t) {
      t.addEventListener('click', function () { set(t.getAttribute('data-mp')); });
      t.addEventListener('keydown', function (e) { if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); set(t.getAttribute('data-mp') === 'month' ? 'year' : 'month', true); } });
    });
  }
  /* The 30-second highlight (2026-12-22 v6, creator: "we need some sort of a player, so they can pause, go back").
     It loops muted as a teaser. The first tap turns my voice on at half volume, restarts the clip and hands over
     real controls (play, back 10 s, seek, sound, full screen). At the end: the full lesson, free, or replay. */
  var hp = document.querySelector('.hp');
  if (hp) (function () {
    var q = function (s) { return hp.querySelector(s); };
    var v = q('video'), snd = q('.pv-snd'), pp = q('.hp-pp'), back = q('.hp-back'), seek = q('.hp-seek'), cur = q('.hp-cur'),
        dur = q('.hp-dur'), mute = q('.hp-mute'), vol = q('.hp-vol'), fs = q('.hp-fs'), end = q('.hp-end'), replay = q('.hp-replay'), big = q('.hp-big');
    var live = false, hideT = 0, dragging = false, volSet = false;
    var fsEl = function () { return document.fullscreenElement || document.webkitFullscreenElement; };
    var ping = function (k) { try { if (typeof window.pulse === 'function') window.pulse('co', k); } catch (e) {} };
    var fmt = function (s) { s = Math.max(0, Math.floor((s || 0) + 0.05));   /* floor, like the caption, so 34.5 s reads 0:34 */ return Math.floor(s / 60) + ':' + ('0' + s % 60).slice(-2); };
    var play = function () { var p = v.play(); if (p && p.catch) p.catch(function () { sync(); }); };
    var sync = function () {
      var on = !v.muted && v.volume > 0;
      hp.classList.toggle('live', live); hp.classList.toggle('paused', v.paused); hp.classList.toggle('snd', on);
      pp.setAttribute('aria-label', v.paused ? 'Play' : 'Pause');
      big.setAttribute('aria-label', live ? 'Play' : 'Play with sound');
      mute.setAttribute('aria-label', on ? 'Mute' : 'Turn on the sound'); mute.setAttribute('aria-pressed', on ? 'true' : 'false');
      if (snd) snd.setAttribute('aria-pressed', on ? 'true' : 'false');
      if (!volSet) vol.value = on ? Math.round(v.volume * 100) : 0;
    };
    var tick = function () {
      var d = v.duration || 0, t = v.currentTime || 0;
      cur.textContent = fmt(t); if (d) dur.textContent = fmt(d);
      if (!dragging && d) seek.value = Math.round(t / d * 1000);
      seek.style.setProperty('--p', (d ? (dragging ? seek.value / 10 : t / d * 100) : 0) + '%');
    };
    var ui = function () {
      hp.classList.add('ui'); clearTimeout(hideT);
      if (!v.paused) hideT = setTimeout(function () { if (!hp.querySelector('.hp-bar').contains(document.activeElement)) hp.classList.remove('ui'); }, 2600);
    };
    /* live = the visitor chose to watch: no more loop, controls stay reachable, the end card shows at the end */
    var goLive = function (restart, sound) {
      if (!live) { live = true; v.loop = false; if (restart) { try { v.currentTime = 0; } catch (e) {} } }
      if (sound) { v.muted = false; if (!volSet || v.volume === 0) v.volume = 0.5; }   /* half volume (creator, 22 Dec) */
      end.hidden = true; play(); sync(); ui();
    };
    var still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (still) { v.removeAttribute('autoplay'); v.pause(); }
    /* own class (hp-v), so previews.js (play once, no loop) leaves it alone. The teaser only runs while it is on screen;
       a clip someone started pauses when they scroll away and waits for them. */
    if ('IntersectionObserver' in window) new IntersectionObserver(function (es) {
      var seen = es[0].isIntersecting && es[0].intersectionRatio > 0.35;
      if (seen && !live && !still && v.paused) play();
      else if (!seen && !v.paused && !fsEl()) v.pause();
    }, { threshold: [0, 0.35, 0.6] }).observe(v);
    if (snd) snd.addEventListener('click', function () { if (!live || v.muted) { goLive(!live, true); ping('hl_sound'); } else { v.muted = true; sync(); } });
    big.addEventListener('click', function () { goLive(!live, !live || !v.muted); ping('hl_play'); });
    v.addEventListener('click', function () {
      if (!live) { goLive(true, true); ping('hl_sound'); return; }
      if (matchMedia('(hover: none)').matches && !hp.classList.contains('ui')) { ui(); return; }   /* first tap on a phone shows the controls */
      if (v.paused) play(); else v.pause(); ui();
    });
    pp.addEventListener('click', function () { if (!live) { live = true; v.loop = false; } if (v.paused) { end.hidden = true; play(); } else v.pause(); sync(); ui(); });
    back.addEventListener('click', function () { if (!live) goLive(false, false); v.currentTime = Math.max(0, v.currentTime - 10); end.hidden = true; if (v.paused) play(); ui(); ping('hl_back'); });
    seek.addEventListener('input', function () {
      dragging = true; if (!live) { live = true; v.loop = false; sync(); }
      var d = v.duration || 0; if (d) v.currentTime = seek.value / 1000 * d; end.hidden = true; tick(); ui();
    });
    seek.addEventListener('change', function () { dragging = false; tick(); });
    mute.addEventListener('click', function () {
      if (!live) { goLive(true, true); ping('hl_sound'); return; }
      if (v.muted || v.volume === 0) { v.muted = false; if (v.volume === 0) v.volume = 0.5; } else v.muted = true; sync(); ui();
    });
    vol.addEventListener('input', function () { volSet = true; v.volume = vol.value / 100; v.muted = +vol.value === 0; if (!live && !v.muted) goLive(true, false); sync(); ui(); });
    fs.addEventListener('click', function () {
      if (fsEl()) { (document.exitFullscreen || document.webkitExitFullscreen).call(document); return; }
      var r = hp.requestFullscreen || hp.webkitRequestFullscreen;
      if (r) { var p = r.call(hp); if (p && p.catch) p.catch(function () {}); }
      else if (v.webkitEnterFullscreen) v.webkitEnterFullscreen();   /* iPhone: only the video itself can go full screen */
      if (!live) goLive(true, true); ping('hl_fullscreen');
    });
    var fsSync = function () { var on = fsEl() === hp; hp.classList.toggle('fs', on); fs.setAttribute('aria-label', on ? 'Exit full screen' : 'Full screen'); };
    document.addEventListener('fullscreenchange', fsSync); document.addEventListener('webkitfullscreenchange', fsSync);
    replay.addEventListener('click', function () { end.hidden = true; v.currentTime = 0; play(); ui(); ping('hl_replay'); });
    v.addEventListener('ended', function () { if (live) { end.hidden = false; hp.classList.add('ui'); ping('hl_end'); } });
    ['play', 'pause', 'volumechange'].forEach(function (e) { v.addEventListener(e, sync); });
    ['timeupdate', 'loadedmetadata', 'seeked'].forEach(function (e) { v.addEventListener(e, tick); });
    v.addEventListener('pause', function () { hp.classList.add('ui'); clearTimeout(hideT); });
    v.addEventListener('play', function () { if (live) ui(); });   /* the muted teaser stays clean: no bar unless you hover */
    hp.addEventListener('pointermove', function (e) { if (e.pointerType === 'mouse') ui(); });
    hp.addEventListener('focusin', ui);
    hp.addEventListener('mouseleave', function () { if (!v.paused && live) { clearTimeout(hideT); hideT = setTimeout(function () { hp.classList.remove('ui'); }, 600); } });
    /* keys while the player has focus (not on the sliders, which use the arrows themselves) */
    hp.addEventListener('keydown', function (e) {
      var t = e.target; if (t.tagName === 'INPUT' || t.tagName === 'A' || (t.tagName === 'BUTTON' && (e.key === ' ' || e.key === 'Enter'))) return;
      var k = e.key.toLowerCase();
      if (k === ' ' || k === 'k') { e.preventDefault(); pp.click(); }
      else if (k === 'arrowleft' || k === 'j') { e.preventDefault(); back.click(); }
      else if (k === 'arrowright' || k === 'l') { e.preventDefault(); if (!live) goLive(false, false); v.currentTime = Math.min(v.duration || 0, v.currentTime + 10); ui(); }
      else if (k === 'm') { e.preventDefault(); mute.click(); }
      else if (k === 'f') { e.preventDefault(); fs.click(); }
    });
    sync(); tick();
  })();
  var go = document.querySelector('[data-play-preview]');
  if (go) go.addEventListener('click', function (e) {
    var v = document.querySelector('#preview video'); if (!v) return;
    e.preventDefault();
    v.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'center' });
    var p = v.play(); if (p && p.catch) p.catch(function () {});
  });
})();
