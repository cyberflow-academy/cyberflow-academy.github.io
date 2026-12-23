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
})();
