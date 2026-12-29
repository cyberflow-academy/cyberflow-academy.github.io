/* The homepage button (2026-12-26, preview): one click and the page breaks. The headline retypes itself,
   the site switches off piece by piece, and Hack Me (js/hackme.js) takes over the screen on the same page,
   so the sound is allowed to play. If the script can't load, the button is still a normal link. */
(function () {
  'use strict';
  var b = document.querySelector('.hd2-go'), h1 = document.querySelector('.hc-h1'); if (!b || !h1) return;
  var ROOT = document.currentScript.src.replace(/js\/hackme-home\.js.*$/, ''), V = '?v=56', p = null, busy = false, REDUCE = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  function get() {
    return p || (p = new Promise(function (ok, no) {
      var l = document.createElement('link'); l.rel = 'stylesheet'; l.href = ROOT + 'css/hackme.css' + V; var s = document.createElement('script'); s.src = ROOT + 'js/hackme.js' + V; var n = 0, d = function () { if (++n === 2) { window.HackMe.preload(); ok(); } };
      l.onload = d; l.onerror = s.onerror = function () { p = null; no(); }; s.onload = d; document.head.appendChild(l); document.head.appendChild(s);
    }));
  }
  function warm() { get().catch(function () {}); }
  ['pointerenter', 'focus', 'touchstart'].forEach(function (e) { b.addEventListener(e, warm, { passive: true }); });
  window.addEventListener('load', function () { setTimeout(warm, 2500); });
  var wait = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };

  async function die() {
    var H = window.HackMe, em = h1.querySelector('em'), t = em.textContent, root = document.documentElement; H.unlock(); ['glitch', 'down', 'hit', 'key1', 'key2', 'key3', 'key4', 'l01', 'l02'].forEach(H.load);
    root.classList.add('hmh-dark'); window.scrollTo(0, 0); H.fx('glitch', .7);
    var off = ['.hd2-shot', '.hd2-tools', 'body > header', '.hd2-proof', '.hd2-sure', '.hd2-under', '.hd2-note', '.hd2-sub', '.hd2-go'], els = [];
    var kill = (async function () { for (var i = 0; i < off.length; i++) { document.querySelectorAll(off[i]).forEach(function (x) { x.classList.add('hmh-off'); els.push(x); }); await wait(REDUCE ? 0 : 95 + Math.random() * 90); } document.querySelectorAll('main > *:not(.hero), body > footer, canvas').forEach(function (x) { x.classList.add('hmh-off'); els.push(x); }); })();
    await wait(260); while (em.textContent.length > 4) { em.textContent = em.textContent.slice(0, -1); H.fx('key' + (1 + Math.random() * 4 | 0), .55); await wait(REDUCE ? 0 : 48); }
    await wait(330); var to = 'Now hack me.'; for (var i = 4; i < to.length; i++) { em.textContent += to[i]; H.fx('key' + (1 + Math.random() * 4 | 0), .6); await wait(REDUCE ? 0 : 74 + Math.random() * 60); }
    H.fx('hit', .8); await kill; await wait(1050); H.fx('down', .9); h1.classList.add('hmh-off'); await wait(420);
    try { history.pushState({ hm: 1 }, '', location.pathname + location.search + '#hackme'); } catch (e) {}
    H.start({ home: true, onLeave: function () { em.textContent = t; h1.classList.remove('hmh-off'); els.forEach(function (x) { x.classList.remove('hmh-off'); }); root.classList.remove('hmh-dark'); busy = false; if (history.state && history.state.hm) history.back(); } });
  }
  b.addEventListener('click', function (e) {
    if (e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return; e.preventDefault(); if (busy) return; busy = true; var go = false, bail = function () { if (!go) location.href = b.href; };
    var t = setTimeout(bail, 4000); get().then(function () { clearTimeout(t); go = true; return die(); }).catch(bail);
  });
  window.addEventListener('popstate', function () { if (window.HackMe && HackMe.state && !(history.state && history.state.hm) && location.hash !== '#hackme') HackMe.leave(); });
  if (location.hash === '#hackme') location.replace(ROOT + 'hackme/');
})();
