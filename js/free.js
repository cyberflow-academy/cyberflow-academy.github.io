/* ============================================================
   CyberFlow free preview progress, 2026-12-22 (v2).
   Free progress lives in this browser only (localStorage), no
   account and no email. Keys: 'tour', 'lab-1'..'lab-3', and
   '<course>-c<chapter>-<lesson>' for a free lesson (the hand-picked
   best lessons of every course).
   On every page except /try/ itself, someone who started the free
   preview sees a small "welcome back" pill.
   ============================================================ */
(function () {
  'use strict';
  if (window.cfFree) return;
  var KEY = 'cf-free';
  var LABS = ['lab-1', 'lab-2', 'lab-3'];
  var isLesson = function (k) { return /^[a-z]+-c\d+-\d+$/.test(k); };
  var LAB_OF = { 'linux-01': 'lab-1', 'linux-02': 'lab-2', 'linux-03': 'lab-3' };
  var me = document.currentScript && document.currentScript.src;
  var ROOT = me ? me.replace(/js\/free\.js.*$/, '') : '/';

  function read() {
    try { var s = JSON.parse(localStorage.getItem(KEY) || 'null'); if (s && s.v === 1 && s.done) return s; } catch (e) {}
    return { v: 1, done: {}, first: 0, last: '', joined: 0 };
  }
  function write(s) { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) {} }
  function labs(s) { return LABS.filter(function (k) { return s.done[k]; }).length; }
  function lessons(s) { return Object.keys(s.done).filter(isLesson).length; }
  function count(s) { return labs(s) + lessons(s) + (s.done.tour ? 1 : 0); }

  var api = {
    get: read,
    count: function () { return count(read()); },
    labs: function () { return labs(read()); },
    lessons: function () { return lessons(read()); },
    isDone: function (id) { return !!read().done[LAB_OF[id] || id]; },
    mark: function (id) {
      id = LAB_OF[id] || id;
      var s = read();
      if (!s.first) s.first = Date.now();
      s.last = id;
      if (s.done[id]) { write(s); return false; }
      s.done[id] = Date.now(); write(s); return true;
    },
    touch: function (id) { var s = read(); if (!s.first) s.first = Date.now(); s.last = id; write(s); },
    joined: function () { var s = read(); s.joined = Date.now(); write(s); }
  };
  window.cfFree = api;

  /* the home page's own lab 1 counts too */
  var won = document.getElementById('won');
  if (won && window.MutationObserver) new MutationObserver(function () { if (!won.hidden) api.mark('linux-01'); }).observe(won, { attributes: true, attributeFilter: ['hidden'] });

  /* ---------- welcome-back pill (not on /try/ itself) ---------- */
  if (/\/try\/?(index\.html)?$/.test(location.pathname)) return;
  function pill() {
    var s = read(), n = count(s);
    if (!n || s.joined) return;
    try { if (sessionStorage.getItem('cf-free-pill') === 'x') return; } catch (e) {}
    var labsN = labs(s), lesN = lessons(s);
    var what = [lesN ? lesN + ' free lesson' + (lesN === 1 ? '' : 's') + ' watched' : '', labsN ? labsN + ' of 87 labs done' : ''].filter(Boolean).join(', ') || 'You took the tour';
    var go = s.last ? '#' + s.last : '';
    var el = document.createElement('div');
    el.className = 'cf-back';
    el.innerHTML = '<a class="cf-back-a" data-t="free_pill" href="' + ROOT + 'try/' + go + '"><span class="cf-back-w" aria-hidden="true">👋</span>' +
      '<span><b>Welcome back.</b> ' + what + '.</span><span class="cf-back-go">Continue free <span aria-hidden="true">→</span></span></a>' +
      '<button type="button" class="cf-back-x" aria-label="Hide this">×</button>';
    document.body.appendChild(el);
    el.querySelector('.cf-back-x').addEventListener('click', function () {
      el.remove(); try { sessionStorage.setItem('cf-free-pill', 'x'); } catch (e) {}
    });
    requestAnimationFrame(function () { requestAnimationFrame(function () { el.classList.add('in'); }); });
    try { if (typeof window.pulse === 'function') window.pulse('free', 'pill_show', n); } catch (e) {}
  }
  var start = function () { setTimeout(pill, 1800); };
  if (document.readyState === 'complete') start(); else window.addEventListener('load', start);
})();
