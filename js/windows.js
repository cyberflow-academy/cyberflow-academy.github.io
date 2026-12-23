/* /windows/ (video V92, 2026-12-23): the follow-along checklist and what happens after the practice café.
   Ticks are saved in this browser only. The café itself is js/hack.js in embed mode; it tells us when it starts and ends.
   The Academy part stays hidden until the hack is finished (kept for this tab, so coming back from the checkout shows it). */
(function () {
  'use strict';
  var $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  var KEY = 'cf-win-ticks', DONE = 'cf-win-cafe';
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var click = function (n, v) { try { if (typeof window.pulse === 'function') window.pulse('click', n, v); } catch (e) {} };

  /* ---------- ticks ---------- */
  var T = {};
  try { T = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { T = {}; }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(T)); } catch (e) {} }
  function count(tool) {
    var all = $$('input[data-ck]', tool), n = all.filter(function (i) { return i.checked; }).length, p = tool.querySelector('[data-prog]');
    p.hidden = !n;
    p.querySelector('b').textContent = n === all.length ? 'All done' : n + ' of ' + all.length + ' done';
    p.classList.toggle('ok', n === all.length);
    $$('.wn-g', tool).forEach(function (g) { var c = $$('input[data-ck]', g); g.classList.toggle('ok', c.every(function (i) { return i.checked; })); });
  }
  $$('.wn-tool').forEach(function (tool) {
    $$('input[data-ck]', tool).forEach(function (i) { i.checked = !!T[i.getAttribute('data-ck')]; });
    count(tool);
    tool.addEventListener('change', function (e) {
      var k = e.target.getAttribute && e.target.getAttribute('data-ck'); if (!k) return;
      if (e.target.checked) T[k] = 1; else delete T[k];
      save(); count(tool);
    });
    tool.querySelector('[data-clear]').addEventListener('click', function () {
      $$('input[data-ck]', tool).forEach(function (i) { i.checked = false; delete T[i.getAttribute('data-ck')]; });
      save(); count(tool);
      var f = tool.querySelector('input[data-ck]'); if (f) f.focus({ preventScroll: true });
    });
  });

  /* ---------- the café ---------- */
  var after = document.getElementById('after'), took = document.getElementById('wnTook');
  /* someone who pressed Show answer saw how it works, they didn't do it: they get another sentence and no time */
  function open(d, shown) {
    after.hidden = false;
    $$('[data-own]', after).forEach(function (e) { e.hidden = !!shown; });
    $$('[data-shown]', after).forEach(function (e) { e.hidden = !shown; });
    if (d && d.took && !shown) { took.textContent = 'It took you ' + d.took + '.'; took.hidden = false; }
  }
  try { var was = sessionStorage.getItem(DONE); if (was) open(null, was === 'shown'); } catch (e) {}
  window.addEventListener('cf:hack', function (e) {
    var d = e.detail || {};
    if (d.what === 'start') click('win_hack_start');
    if (d.what === 'done') {
      click('win_hack_done' + (d.answer ? '_answer' : ''), d.secs);
      try { sessionStorage.setItem(DONE, d.answer ? 'shown' : '1'); } catch (x) {}
      open(d, d.answer);
      /* on a short screen the win bar can land below the fold */
      setTimeout(function () { var w = document.getElementById('hkWin'); if (w) w.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'nearest' }); }, 60);
    }
    if (d.what === 'continue') {
      after.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
      after.focus({ preventScroll: true });
    }
  });

  /* ---------- a link straight to a part of the page (#cafe) ----------
     The fonts arrive after the browser has jumped there and push the part down, so its title can end up behind the header.
     Land on it again once they're in, unless the visitor has already moved or came back to where they were. */
  (function () {
    var t = location.hash.length > 1 && document.getElementById(location.hash.slice(1)), nav, moved = false;
    if (!t || !document.fonts || !document.fonts.ready) return;
    try { nav = performance.getEntriesByType('navigation')[0]; } catch (e) {}
    if (nav && nav.type !== 'navigate') return;
    ['wheel', 'touchstart', 'mousedown', 'keydown'].forEach(function (n) { window.addEventListener(n, function () { moved = true; }, { passive: true, once: true }); });
    window.addEventListener('load', function () {
      document.fonts.ready.then(function () { requestAnimationFrame(function () { if (!moved) t.scrollIntoView({ block: 'start' }); }); });
    });
  })();

  /* ---------- the Windows desktop (2026-12-23): taskbar clock, the open app, and the junk that leaves when its box is ticked ---------- */
  var clock = document.querySelector('[data-clock]');
  function tick() {
    var d = new Date(); clock.textContent = '';
    [d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }), d.toLocaleDateString()].forEach(function (t) { var s = document.createElement('span'); s.textContent = t; clock.appendChild(s); });
  }
  if (clock) { tick(); setInterval(tick, 15000); }

  function junk() { $$('[data-junk]').forEach(function (b) { var i = document.querySelector('[data-ck="' + b.getAttribute('data-junk') + '"]'), gone = !!(i && i.checked); b.classList.toggle('gone', gone); b.tabIndex = gone ? -1 : 0; b.setAttribute('aria-hidden', gone ? 'true' : 'false'); }); }
  junk();
  document.addEventListener('change', junk);
  $$('[data-clear]').forEach(function (b) { b.addEventListener('click', junk); });
  $$('[data-junk]').forEach(function (b) {
    b.addEventListener('click', function () {
      var i = document.querySelector('[data-ck="' + b.getAttribute('data-junk') + '"]'), row = i && i.closest('.wn-ck'); if (!row) return;
      row.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' }); i.focus({ preventScroll: true });
      row.classList.remove('look'); void row.offsetWidth; row.classList.add('look');
    });
  });

  var links = $$('.wn-jump a'), parts = links.map(function (a) { return document.getElementById(a.getAttribute('href').slice(1)); }), wall = document.querySelector('.wn-wall'), wait = 0;
  function where() {
    wait = 0;
    var line = innerHeight * .55, now = -1;
    parts.forEach(function (p, i) { if (p && p.getBoundingClientRect().top < line) now = i; });
    if (scrollY < 40) now = -1;
    links.forEach(function (a, i) { a.classList.toggle('on', i === now); if (i === now) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
    if (wall) wall.classList.toggle('dim', scrollY > 140);
  }
  window.addEventListener('scroll', function () { if (!wait) wait = requestAnimationFrame(where); }, { passive: true });
  window.addEventListener('resize', where); where();

  /* ---------- the join button in the top bar ----------
     One light round its edge shortly after arriving, then every 14 seconds. Never while they're at the lab (or past it, where
     the page has its own join button), and not while they're already on it. */
  var join = document.querySelector('.wn-top .btn-squad'), lab = document.getElementById('cafe');
  function glint() {
    if (document.hidden || join.matches(':hover, :focus-visible') || lab.getBoundingClientRect().top < innerHeight * .7) return;
    join.classList.remove('glint'); void join.offsetWidth; join.classList.add('glint');
  }
  if (join && !reduce) setTimeout(function () { glint(); setInterval(glint, 14000); }, 2200);
  /* with a mouse: the closer the cursor, the brighter the edge on that side */
  if (join && window.matchMedia && matchMedia('(hover: hover) and (pointer: fine)').matches) {
    var pt = null;
    window.addEventListener('pointermove', function (e) {
      if (!pt) requestAnimationFrame(function () {
        var r = join.getBoundingClientRect(), x = pt.clientX - r.left, y = pt.clientY - r.top; pt = null;
        var far = Math.hypot(Math.max(-x, 0, x - r.width), Math.max(-y, 0, y - r.height));
        join.style.setProperty('--near', Math.max(0, 1 - far / 240).toFixed(2));
        join.style.setProperty('--rx', Math.round(Math.min(Math.max(x, 0), r.width)) + 'px'); join.style.setProperty('--ry', Math.round(Math.min(Math.max(y, 0), r.height)) + 'px');
      });
      pt = e;
    }, { passive: true });
  }
})();
