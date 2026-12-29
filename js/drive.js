/* "Okay, you drive" (2026-12-28, creator): for the people who scroll past everything. He takes the page over and shows it himself: prices, courses, a lab he solves in front of them, the Discord, the reviews, the last button, and back up to Hack My Laptop. About a minute.
   It starts when they scroll past the price table (js/hello.js), never before: until there the page is free. While it runs the page does not scroll (2026-12-28, creator: "I want them to be forced so I can do the guided one"): the wheel, a finger and the scroll keys only shake the "let me drive" button, and that button (or Escape) gives the page back at once. Zooming and every link and button keep working, a click on one ends it.
   His voice, the words on screen and the time of every word come from js/hello.js. */
(function () {
  'use strict';
  var H = window.cfHello, snd = window.cfDirect && window.cfDirect.snd, root = document.documentElement; if (!H || !snd || !document.querySelector('.hd2-go')) return;
  var CALM = matchMedia('(prefers-reduced-motion: reduce)').matches, S = null, B = null, shook = 0;
  var $ = function (q) { return document.querySelector(q); }, $$ = function (q) { return [].slice.call(document.querySelectorAll(q)); };
  var ev = function (n) { try { if (window.pulse) window.pulse('hack', 'drive_' + n); } catch (e) {} };

  /* what happens at every stop: the line, then [number of the word, what]. Word 0 = as soon as the line starts */
  var STOPS = [
    { id: 'h21', at: '.p2:nth-child(2)', do: [[0, lit('.p2:nth-child(2)')], [7, course], [11, price], [16, days], [19, unpop]] },
    { id: 'h22', at: '#c2grid .c2-card', wide: '#c2grid', do: [[3, lit('[data-t="cat_feh"]')], [11, lit('[data-t="cat_bb"]', 1)], [16, lit('[data-t="cat_web"]', 1)]] },
    { id: 'h23', at: '#term', stay: 800, do: [[21, type('./deploy.sh')], [30, type('chmod +x deploy.sh')], [35, type('./deploy.sh')]] },
    { id: 'h24', at: '.meme.m1', wide: '.story', do: [[3, lit('.meme.m1')], [17, lit('.meme.m2', 1)]] },
    { id: 'h25', at: '#reviews', do: [[7, tom]] },
    { id: 'h26', at: '#final .btn-sudo', stay: 1500, do: [[3, lit('#final .btn-sudo')], [5, text(0)], [8, text(1)], [10, text(2)], [12, text(3)]] },
    { id: 'h27', top: true, do: [] }   // the yellow button glitches on "hack", js/hello.js
  ];
  function lit(q, go) { return function () { off(); var e = $(q); if (!e || !e.offsetParent) return; e.classList.add('dr-lit'); if (go && narrow()) move(e); }; }
  function off() { $$('.dr-lit').forEach(function (e) { e.classList.remove('dr-lit'); }); }
  function narrow() { return innerWidth <= 900; }

  /* ---------- the wheel ---------- */
  function goal(e) {
    var r = e.getBoundingClientRect(), a = narrow() ? 74 : 92, b = innerHeight < 500 ? 104 : narrow() ? 172 : 186, room = innerHeight - a - b, y = scrollY + r.top - a - Math.max(0, (room - r.height) * (narrow() && e.classList.contains('btn-sudo') ? .96 : .5));
    return Math.max(0, Math.min(y, root.scrollHeight - innerHeight));
  }
  function move(e, ms) {
    if (!S) return; cancelAnimationFrame(S.raf); var from = scrollY, t0 = performance.now(), far = Math.abs((e ? goal(e) : 0) - from), d = ms || Math.max(700, Math.min(1900, 520 + far * .55)), me = S;
    if (CALM) { put(e ? goal(e) : 0); return; }
    (function step(t) {
      if (S !== me) return; var k = Math.min(1, Math.max(0, (t - t0) / d)), s = k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; put(from + ((e ? goal(e) : 0) - from) * s); if (k < 1) S.raf = requestAnimationFrame(step);
    })(t0);
  }
  function put(y) { S.y = Math.round(y); window.scrollTo({ top: S.y, behavior: 'instant' }); S.moved = Date.now(); }

  /* ---------- things he does ---------- */
  function type(cmd) {
    return function () {
      var i = $('#termIn'), f = $('#termForm'), n = 0, me = S; if (!i || !f) return; $('#term').classList.add('dr-lit');
      (function key() { if (S !== me) { i.value = ''; return; } i.value = cmd.slice(0, ++n); if (n < cmd.length) later(key, 34 + Math.random() * 26); else later(function () { f.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true })); }, 130); })();
    };
  }
  /* Tom's review, word for word as it stands next to the join button at the top of the homepage */
  function tom() { pop('dr-tom', '<q><mark class="dr-mark">Better than any school I\'ve attended.</mark></q><b>Tom, on Whop</b>'); slap(); }
  function pop(cls, html) { unpop(); var e = document.createElement('div'); e.className = 'dr-pop ' + cls; e.setAttribute('aria-hidden', 'true'); e.innerHTML = html; document.body.appendChild(e); e.offsetWidth; e.classList.add('on'); S.pop = e; }
  function unpop() { var e = S && S.pop; if (!e) return; S.pop = null; e.classList.remove('on'); setTimeout(function () { e.remove(); }, 350); }
  /* the real page of a famous course, photographed on its own website on 2026-12-28 (assets/drive/, 6 days, $8,780). Their logo is cut off on purpose */
  function course() { pop('dr-course', '<figure><img src="assets/drive/course.webp" alt=""></figure>'); slap(); }
  function price() { if (S.pop) S.pop.insertAdjacentHTML('beforeend', '<figure class="p"><img src="assets/drive/price.webp" alt=""><svg viewBox="0 0 200 80" preserveAspectRatio="none"><path pathLength="1" d="M150 12C96 0 22 6 12 36c-8 30 66 40 116 34 46-6 66-26 52-44C168 10 120 6 84 10"/></svg></figure>'); slap(); }
  function days() { if (S.pop) S.pop.insertAdjacentHTML('beforeend', '<figure class="d"><img src="assets/drive/days.webp" alt=""><i></i></figure>'); slap(); }
  function slap() { if (H.heard()) snd.fx('paper', .5); }
  var SMS = ['Hi! Friendly reminder about the rent 🙂', 'Rent.', 'You\'re dead.', 'Best regards,<br>your landlord'];
  function text(n) { return function () { if (!S.pop) pop('dr-sms', '<header><i>L</i><b>Landlord</b></header><div></div>'); var b = document.createElement('p'); b.innerHTML = SMS[n]; S.pop.querySelector('div').appendChild(b); if (H.heard()) snd.fx('msg', .45); }; }

  /* ---------- the drive ---------- */
  function later(f, ms) { var me = S; me.T.push(setTimeout(function () { if (S === me) f(); }, ms)); }
  function open() {
    if (S) return; S = { i: -1, T: [], y: scrollY, moved: 0 }; root.classList.add('dr-on'); ev('start'); snd.load('knock'); snd.load('msg'); snd.load('paper'); ['course', 'price', 'days'].forEach(function (n) { new Image().src = 'assets/drive/' + n + '.webp'; });
    hold();
    next();
  }
  /* the page is his: no scrolling, one button to take it back */
  function hold() {
    if (B) return; root.classList.add('dr-lock'); B = document.createElement('button'); B.type = 'button'; B.className = 'dr-stop'; B.setAttribute('data-t', 'drive_mine'); B.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="2.4"/><path d="M3.4 10.6l6.4.5M20.6 10.6l-6.4.5M12 14.4V21"/></svg>let me drive';
    B.addEventListener('click', function (e) { e.stopPropagation(); let_go('button', e); }); document.body.appendChild(B); B.offsetWidth; B.classList.add('on');
  }
  function free() { if (!B) return; var b = B; B = null; root.classList.remove('dr-lock'); b.classList.remove('on'); setTimeout(function () { b.remove(); }, 350); H.freed(); }
  function shake() { if (Date.now() - shook < 1100) return; shook = Date.now(); var b = B; b.classList.remove('hey'); b.offsetWidth; b.classList.add('hey'); ev('tried'); }
  /* he is done with the lab: it is new again for them */
  function lab(s) { if (s.lab && window.cfLab) cfLab.reset(); s.lab = false; }
  function next() {
    var s = STOPS[++S.i]; if (!s) return end('end'); play(s);
  }
  function play(s) {
    off(); unpop(); S.T.forEach(clearTimeout); S.T = []; if (s.id === 'h23') { lab(S); S.lab = true; } else if (S.lab) later(function () { lab(S); }, 1500); var wait = S.i ? 260 : 420;
    if (s.top) { snd.fx && H.heard() && snd.fx('knock', .8); later(function () { move(null, 2100); }, 500); wait = 1900; } else move($(!narrow() && s.wide || s.at));
    later(function () {
      H.say(s.id, function () { if (!S) return; if (s.stay) later(next, s.stay); else next(); }); ev(String(S.i + 1)); var t = H.line(s.id).time;
      s.do.forEach(function (d) { later(function () { d[1](); }, Math.max(0, t[d[0]] * 1000 - 60)); });
    }, wait);
  }
  function end(why) {
    if (!S) return; var s = S; lab(s); unpop(); off(); s.T.forEach(clearTimeout); cancelAnimationFrame(s.raf); S = null; root.classList.remove('dr-on'); free(); var i = $('#termIn'); if (i) i.value = ''; ev(why);
  }
  /* they want the wheel back: one line, then he is quiet */
  function let_go(why, e) { if (!B) return; (window.hiLog || []).push({ cue: 'let go: ' + (typeof why === 'string' ? why : 'button') + (e && !e.isTrusted ? ' (fake)' : ''), t: performance.now() }); var last = S && S.i === STOPS.length - 1 && scrollY < 80; H.hush(); if (S) end('taken'); else { ev('taken'); H.quit(); free(); } if (!last) setTimeout(function () { if (!H.busy()) H.say('h14'); }, 250); }

  var y0 = 0, NO = { passive: false };
  window.addEventListener('wheel', function (e) { if (!B || e.ctrlKey) return; if (e.cancelable) e.preventDefault(); shake(); }, NO);
  window.addEventListener('touchstart', function (e) { y0 = e.touches[0].clientY; }, { passive: true });
  window.addEventListener('touchmove', function (e) { if (!B || e.touches.length > 1) return; if (e.cancelable) e.preventDefault(); if (Math.abs(e.touches[0].clientY - y0) > 14) shake(); }, NO);
  window.addEventListener('keydown', function (e) {
    if (!B) return; if (e.key === 'Escape') return let_go('Escape', e); var a = document.activeElement || {}, t = a.tagName;
    if (/^(INPUT|TEXTAREA|SELECT|VIDEO)$/.test(t) || e.key === ' ' && /^(BUTTON|A|SUMMARY)$/.test(t) || !/^(Arrow(Up|Down)|Page(Up|Down)|Home|End| )$/.test(e.key)) return; e.preventDefault(); shake();
  }, true);
  /* the scrollbar is grabbed: they mean it */
  window.addEventListener('mousedown', function (e) { if (B && e.clientX >= root.clientWidth) let_go('scrollbar', e); }, true);
  document.addEventListener('click', function (e) { var a = S && e.target.closest && e.target.closest('a, button, input, textarea, summary, video'); if (a && !a.closest('.dr-stop, .hl-say')) end('click'); }, true);
  /* another tab: he waits, and starts the same stop again when they are back */
  document.addEventListener('visibilitychange', function () { if (!S) return; if (document.hidden) { S.T.forEach(clearTimeout); cancelAnimationFrame(S.raf); H.hush(); } else { S.y = scrollY; var me = S; setTimeout(function () { if (S === me && !document.hidden) play(STOPS[S.i]); }, 500); } });
  if (H.held()) hold();
  window.cfDrive = { hold: hold, free: free, open: open, stop: let_go, get state() { return S && { stop: S.i + 1, y: S.y }; } };
})();
