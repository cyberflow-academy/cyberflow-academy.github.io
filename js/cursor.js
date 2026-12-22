/* ============================================================
   The guide on /try/ (2026-12-22, replaces the firefly the creator turned down).
   A blinking terminal block cursor in the site's yellow. It follows the mouse
   loosely. After 2.5 s idle it glides to the next thing to click, leaving a
   short trail of faint hex and 0/1 characters, then blinks beside it and types:
     "> next_lesson"      next to Next lesson / Play next / the track's next arrow
     "> sudo let me in"   next to a Join button
     "> play"             beside the play control of a lesson not started yet
   Rules: never over a playing video (it fades out), off with
   prefers-reduced-motion, and on touch screens there is no cursor: the
   target gets a gentle glow instead.
   ============================================================ */
(function () {
  'use strict';
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var IDLE = 2500;
  var main = document.getElementById('apMain'); if (!main) return;
  var touch = window.matchMedia('(hover: none), (pointer: coarse)').matches;
  var lit = null;
  function glow(el) { if (lit === el) return; if (lit) lit.classList.remove('ap-cg-on'); lit = el; if (el) el.classList.add('ap-cg-on'); }

  function seen(el) {   /* on screen and not scrolled out of its column */
    if (!el) return null;
    var r = el.getBoundingClientRect(); if (!r.width || !r.height) return null;
    var box = el.closest('.ap-main, .ap-list'), b = box && getComputedStyle(box).overflowY !== 'visible' ? box.getBoundingClientRect() : { top: 0, bottom: innerHeight, left: 0, right: innerWidth };
    var top = Math.max(b.top, 52), bot = Math.min(b.bottom, innerHeight);
    return r.top >= top - 4 && r.bottom <= bot + 4 && r.right > 0 && r.left < innerWidth ? r : null;
  }
  function busy() {   /* checkout sheet, the phone menu or the secret window is open */
    var s = document.querySelector('.cfj'); return (s && !s.hidden) || !!document.querySelector('.ap-rail.is-open, .ap-sec');
  }
  function playing() {   /* a lesson video with sound is playing (the muted previews don't count) */
    return [].some.call(document.querySelectorAll('video'), function (v) { return !v.paused && !v.ended && v.readyState > 2 && (!v.muted || v.closest('.ap-player')); });
  }
  var started = {};
  main.addEventListener('play', function (e) { var v = e.target; if (v.closest && v.closest('.ap-player')) started[v.currentSrc || v.src] = 1; }, true);

  /* the next step */
  function pick() {
    if (busy()) return null;
    var top = document.querySelector('.ap-top-join');
    var t = main.querySelector('.ap-win .ap-join') || main.querySelector('.ap-end:not([hidden]) .ap-join') || main.querySelector('.ap-end:not([hidden]) [data-play]');
    if (t) return seen(t) ? t : top;
    if (main.querySelector('.ap-hd-lk')) { var j = main.querySelector('.ap-prod .ap-join'); return seen(j) ? j : top; }
    var v = main.querySelector('.ap-player video');
    if (v) {
      var on = document.querySelector('.ap-list .ap-it.is-on');
      if (!started[v.currentSrc || v.src] && v.currentTime < 1 && !(on && on.querySelector('.ap-ck'))) return { play: v };
      var go = main.querySelector('.ap-tr-next.go'); if (go && seen(go)) return go;
      var nx = [].filter.call(main.querySelectorAll('.ap-nav .ap-btn'), function (a) { return /Next lesson/.test(a.textContent); })[0];
      var row = nx && document.querySelector('.ap-list .ap-it[href="' + nx.getAttribute('href') + '"]');
      if (nx && row && !row.classList.contains('is-lk')) return seen(nx) ? nx : null;
      return top;   /* every free lesson is watched, or what comes next is for members */
    }
    var st = main.querySelector('.ap-body .ap-btn[href="#feh"]'); if (st) return seen(st) ? st : null;
    return null;
  }
  function say(t) {
    if (!t) return '';
    if (t.play) return '> play';
    if (t.classList.contains('ap-join') || t.classList.contains('ap-top-join')) return '> sudo let me in';
    return '> next_lesson';
  }

  /* ---------- touch screens: no cursor, a gentle glow on the next step ---------- */
  if (touch) {
    var lastT = performance.now();
    ['touchstart', 'scroll', 'keydown'].forEach(function (n) { addEventListener(n, function () { lastT = performance.now(); glow(null); }, { passive: true, capture: true }); });
    addEventListener('hashchange', function () { lastT = performance.now(); glow(null); });
    setInterval(function () {
      if (performance.now() - lastT < IDLE || playing()) return;
      var t = pick(); glow(t && !t.play ? t : null);
    }, 400);
    return;
  }

  /* ---------- mouse: the block cursor ---------- */
  var el = document.createElement('div'); el.className = 'ap-cg'; el.setAttribute('aria-hidden', 'true');
  el.innerHTML = '<span class="ap-cg-in"><span class="ap-cg-t"></span><i class="ap-cg-b"></i></span>';
  var inner = el.firstChild, txt = el.querySelector('.ap-cg-t');
  var cv = document.createElement('canvas'); cv.className = 'ap-cg-tr'; cv.setAttribute('aria-hidden', 'true');
  document.body.appendChild(cv); document.body.appendChild(el);
  var cx = cv.getContext('2d'), D = 1;
  function size() { D = Math.min(2, window.devicePixelRatio || 1); cv.width = innerWidth * D; cv.height = innerHeight * D; }
  size(); addEventListener('resize', size);

  var CH = '0123456789abcdef01010110';
  var fx = innerWidth * .55, fy = innerHeight * .42, mx = fx, my = fy, last = performance.now(), moved = false, shown = 0, trail = [];
  var label = '', typed = 0, nextKey = 0, side = 'l', arrived = false, lastDrop = 0;
  addEventListener('mousemove', function (e) { mx = e.clientX; my = e.clientY; last = performance.now(); if (!moved) { moved = true; fx = mx + 16; fy = my + 6; } }, { passive: true });
  addEventListener('hashchange', function () { last = performance.now() - IDLE + 900; });   /* a new page: settle, then guide */

  function frame(t) {
    var tx, ty, want = 1, tgt = null, lbl = '', ease = .1;
    if (t - last > IDLE) {
      tgt = pick(); ease = .05;
      if (tgt && tgt.play) {   /* not started yet: beside the play control, on the paused player */
        var pr = seen(tgt.play) || tgt.play.getBoundingClientRect(); tx = pr.left + 34; ty = pr.bottom - 42; side = 'r'; lbl = say(tgt); tgt = null;
      } else if (tgt) {
        var r = tgt.getBoundingClientRect(); side = r.left > 230 ? 'l' : 'r';
        tx = side === 'l' ? r.left - 14 : r.right + 14; ty = r.top + r.height / 2 - 11; lbl = say(tgt);
      } else if (moved) { tx = mx + 16; ty = my + 6; }
      else want = 0;
    } else if (moved) { tx = mx + 16; ty = my + 6; }
    else want = 0;
    if (playing() || busy() || document.hidden) want = 0;
    var dx = 0, dy = 0;
    if (tx !== undefined) { dx = (tx - fx) * ease; dy = (ty - fy) * ease; fx += dx; fy += dy; }
    var close = tx !== undefined && Math.hypot(tx - fx, ty - fy) < 5;
    if (!lbl || !close) { if (label) { label = ''; typed = 0; txt.textContent = ''; } arrived = false; }
    else {
      if (!arrived || lbl !== label) { arrived = true; label = lbl; typed = 0; txt.textContent = ''; nextKey = t + 160; }
      if (typed < label.length && t > nextKey) { typed++; txt.textContent = label.slice(0, typed); nextKey = t + 48 + Math.random() * 46; }
    }
    shown += (want - shown) * .1;
    el.style.opacity = shown.toFixed(3);
    el.style.transform = 'translate(' + fx.toFixed(1) + 'px,' + fy.toFixed(1) + 'px)';
    el.classList.toggle('is-l', !!lbl && side === 'l');
    el.classList.toggle('is-still', Math.hypot(dx, dy) < .3);
    glow(tgt && shown > .5 && close ? tgt : null);
    /* the trail: faint hex / 0-1 characters dropped while it glides, fading out */
    var sp = Math.hypot(dx, dy);
    if (shown > .2 && sp > 1.2 && t - lastDrop > 34) { lastDrop = t; trail.push({ x: fx + 5, y: fy + 11 + (Math.random() - .5) * 8, c: CH[(Math.random() * CH.length) | 0], l: 1 }); }
    cx.clearRect(0, 0, cv.width, cv.height);
    if (trail.length) {
      cx.font = '600 ' + (12 * D) + 'px "JetBrains Mono", ui-monospace, Consolas, monospace'; cx.textAlign = 'center'; cx.textBaseline = 'middle';
      for (var i = trail.length - 1; i >= 0; i--) {
        var p = trail[i]; p.l -= .03;
        if (p.l <= 0) { trail.splice(i, 1); continue; }
        cx.fillStyle = 'rgba(245,194,15,' + (.42 * p.l * shown).toFixed(3) + ')';
        cx.fillText(p.c, p.x * D, p.y * D);
      }
      if (trail.length > 60) trail.splice(0, trail.length - 60);
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();
