/* Start Here page: he shows the new member around (2026-12-29, creator: "like the home page, you highlight, in steps, not in full courses"). Peter's voice, his words typed at the bottom, the step he talks about lit up. About a minute and a half.
   It starts by itself on the first visit when the browser allows sound, else with the first click anywhere or the yellow button. While it runs the page is his; "let me look around" or Escape gives it back. Every link works all the time.
   Word times: missions/music/guide_times.py */
(function () {
  'use strict';
  var L = {
    w01: 'You\'re in. Let me show you around real quick, and then the place is yours.',
    w02: 'This is your mission, and it comes first. Something keeps moving my files at night, and you\'re going to find out what. It\'s not the cat. I checked twice.',
    w03: 'Step one, the Discord. Say hi, and when something doesn\'t work, send a screenshot. I\'m in there every single day, and yes, a photo of your screen taken with your phone still counts.',
    w04: 'Step two is where you start hacking. You build a small lab on your own computer, and then you break into it. You\'re basically robbing yourself, and that\'s how everyone starts.',
    w05: 'Step three is how it all works underneath. Networks, and a bit of code, so you can write your own tools. And when they don\'t work, at least you know who to blame.',
    w06: 'Step four is about protecting yourself, so do this one early. You\'ll learn how people get hacked, and then you\'ll go and change your password very quietly.',
    w07: 'Step five is websites. Companies pay strangers to find what\'s broken, and this is where you become the stranger.',
    w08: 'Step six has no order. Phones, gadgets, taking programs apart. Pick the one you\'d still be doing at two in the morning.',
    w09: 'Down here is the hacking news of the week, which goes well with coffee, and tools you can use right away.',
    w10: 'And if you bring a friend, you get thirty percent of what they pay, for as long as they stay. So you can make some dough and buy them lunch with it. It\'s technically their money, but they don\'t need to know that.',
    w11: 'That\'s the whole place. Now go start the mission, because something just moved another file.'
  };
  var TM = { w01: [0,0.2,1.04,1.24,1.38,1.54,1.7,1.98,2.14,2.58,2.72,2.82,2.9,3.04,3.2,3.32], w02: [0,0.32,0.72,1,1.92,2.08,2.18,2.34,3.56,3.72,4.02,4.34,4.56,4.8,4.96,5.48,5.76,5.98,6.02,6.12,6.24,6.4,7.32,7.62,7.78,7.94,8.68,8.88,9.04,9.34], w03: [0,0.22,1,1.1,2.42,2.48,2.96,3.18,3.32,3.52,3.84,4.44,4.64,4.74,5.96,6.08,6.18,6.42,6.7,6.94,7.42,7.48,8.2,8.2,8.44,8.7,8.82,9.16,9.42,9.7,9.86,10.22,10.94,11.2], w04: [0,0.24,0.52,0.68,0.8,0.94,1.1,2.1,2.26,2.42,2.56,2.82,3.12,3.32,3.46,3.58,4.42,4.64,4.76,4.88,5.04,5.28,6.12,6.44,6.9,7.3,8,8.14,8.3,8.38,8.6,8.9], w05: [0,0.26,0.54,0.7,0.84,0.96,1.1,1.3,2.66,3,3.18,3.26,3.36,3.48,3.94,4.12,4.24,4.36,4.52,4.66,4.8,5.8,5.92,6.06,6.18,6.4,7.14,7.26,7.48,7.7,7.86,7.98,8.08,8.24], w06: [0,0.24,0.62,0.98,1.18,1.52,2.38,2.42,2.82,3,3.18,4.06,4.32,4.46,4.66,4.84,5.04,5.72,5.88,6,6.18,6.32,6.48,6.64,6.8,7.14,7.44,7.76], w07: [0,0.26,0.6,0.88,2.32,2.32,2.62,3,3.3,3.48,3.68,4.54,4.86,5.2,5.36,5.52,5.8,6.26,6.54,6.76], w08: [0,0.24,0.5,0.78,1.06,2.22,3.1,3.84,4.1,4.46,5.54,5.64,5.8,5.92,6.1,6.3,6.46,6.66,6.84,6.98,7.08,7.14,7.3], w09: [0,0.26,0.5,0.7,0.82,1.06,1.36,1.52,1.62,2.22,2.4,2.62,2.84,3,3.66,3.94,4.24,4.44,4.56,4.88,5.18,5.38], w10: [0,0.18,0.36,0.48,0.62,0.76,1.6,1.64,1.8,2.12,2.52,2.7,2.86,3.02,3.72,3.94,4.04,4.2,4.36,4.46,5.4,5.58,5.68,5.78,5.9,6.06,6.3,6.84,7.06,7.18,7.36,7.52,8.4,8.64,8.92,9.14,9.9,10.08,10.4,10.5,10.64,10.76,10.88,11.08], w11: [0,0.24,0.34,0.48,1.84,2,2.18,2.38,2.5,3.36,3.66,3.96,4.2,4.52,4.78,5.06] };
  var $ = function (q) { return document.querySelector(q); }, root = document.documentElement, CALM = matchMedia('(prefers-reduced-motion: reduce)').matches, small = function () { return innerWidth <= 900; };
  function ls(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) {} return null; }
  function ev(n) { try { if (window.pulse) window.pulse('click', 'w_tour_' + n); } catch (e) {} }

  /* ---------- sound ---------- */
  var AC = window.AudioContext || window.webkitAudioContext, ctx = null, out = null, buf = {}, V = parseFloat(ls('cf-vol')), mute = false; if (isNaN(V)) V = .34;
  function wake() { if (!AC) return; if (!ctx) { ctx = new AC(); out = ctx.createGain(); out.gain.value = mute ? 0 : Math.pow(V / .7, 2); out.connect(ctx.destination); } if (ctx.state !== 'running') ctx.resume().catch(function () {}); }
  function on() { return !!ctx && ctx.state === 'running'; }
  function load(n) { if (buf[n]) return buf[n].p; var b = buf[n] = {}; b.p = fetch('../assets/inside/' + (/^w\d/.test(n) ? 'vo/' : 'sfx/') + n + '.mp3?v=1').then(function (r) { if (!r.ok) throw 0; return r.arrayBuffer(); }).then(function (a) { b.raw = a; return dec(b); }).catch(function () { delete buf[n]; }); return b.p; }
  function dec(b) { if (!ctx || !b.raw || b.a) return b.a; var r = b.raw; b.raw = null; return new Promise(function (ok) { ctx.decodeAudioData(r, function (a) { b.a = a; ok(a); }, function () { ok(null); }); }); }
  function fx(n, vol, from) { var b = buf[n]; if (!ctx || !b || !b.a) return null; var s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = b.a; g.gain.value = vol; s.connect(g); g.connect(out); s.start(0, from || 0); return { s: s, g: g }; }
  /* every joke has its own sound (missions/music/make_guide_sfx.py), softer than his voice */
  var SFX = ['party', 'chat1', 'chat2', 'chat3', 'chat4', 'keys', 'mail', 'clock', 'till'];
  function sound(n, vol) { return ready(n).then(function () { return fx(n, vol); }); }
  function ready(n) { return Promise.resolve(load(n)).then(function () { return buf[n] && dec(buf[n]); }); }

  /* ---------- what happens at every stop. A word in quotes = when he says it ---------- */
  var STOPS = [
    { id: 'w01', top: true },
    { id: 'w02', at: '.f-m', stay: 500, do: [['files', owl(null)], ['cat.', owl('it was the cat.')]] },
    { id: 'w03', at: '#s1', stay: 700, do: [['Say', chat(1)], ['screenshot.', chat(2)], ['photo', chat(3)], ['counts.', chat(4)]] },
    { id: 'w04', at: '#s2', do: [['Step', function () { try { $('#s2 video').currentTime = 0; } catch (e) {} }]] },   // the command gets typed while he talks
    { id: 'w05', at: '#s3' },
    { id: 'w06', at: '#s4', stay: 900, do: [['password', pop('g-pw', '<b>Change password</b><p><s>password123</s></p><p>password1234</p><em>saved. nobody saw anything.</em>', 'keys')]] },
    { id: 'w07', at: '#s5', stay: 900, do: [['stranger.', pop('g-mail', '<b>Dear stranger,</b><p>nice find. We fixed it. Your bounty is on the way.</p><p>P.S. Who are you?</p>', 'mail')]] },
    { id: 'w08', at: '#s6', stay: 700, do: [['two', pop('g-clock', '<b>02:00</b><p>one more, then bed.</p>', 'clock')]] },
    { id: 'w09', at: '#s7', do: [['news', some(0, 1)], ['tools', some(1, 9)]] },
    { id: 'w10', at: '#refer', stay: 900, do: [['lunch', pop('g-bill', '<b>LUNCH FOR 2</b><p><span>your friend\'s pizza</span><i>paid</i></p><p><span>your pizza</span><i>paid</i></p><p><span>paid with</span><i>your friend\'s money</i></p>', 'till')], ['know', stamp]] },
    { id: 'w11', at: '.f-m', do: [['moved', owl(null)]] }
  ];
  function owl(t) { return function () { if (window.cfOwl) cfOwl.move(t); }; }
  function chat(n) { return function () { $('#s1').setAttribute('data-n', n); if (on()) fx('chat' + n, .3); }; }
  function some(a, b) { return function () { [].forEach.call(document.querySelectorAll('#s7 .s-app'), function (e, i) { e.classList.toggle('lit', i >= a && i < b); }); }; }
  function pop(c, h, snd) { return function () { unpop(); var e = document.createElement('div'); e.className = 'g-pop ' + c; e.setAttribute('aria-hidden', 'true'); e.innerHTML = h; var a = $('.g-lit') || document.body; (a.querySelector('.s-scr') || a).appendChild(e); e.offsetWidth; e.classList.add('on'); S.pop = e; if (on()) S.x = fx(snd, .42); }; }
  function stamp() { if (S.pop) S.pop.classList.add('hush'); }
  function unpop() { var e = S && S.pop; if (!e) return; S.pop = null; e.classList.remove('on'); setTimeout(function () { e.remove(); }, 350); }

  /* ---------- his words at the bottom ---------- */
  var S = null, bar = null, go = $('#tourGo');
  function build() {
    if (bar) return; bar = document.createElement('div'); bar.className = 'g-bar';
    bar.innerHTML = '<p aria-hidden="true"><u>&gt;</u><span></span><i></i></p><em role="status"></em><div><button type="button" class="g-mute" aria-pressed="false">voice is on</button><button type="button" class="g-free">let me look around</button></div>';
    document.body.appendChild(bar);
    bar.querySelector('.g-mute').addEventListener('click', function (e) { e.stopPropagation(); mute = !mute; if (out) out.gain.setTargetAtTime(mute ? 0 : Math.pow(V / .7, 2), ctx.currentTime, .03); this.textContent = mute ? 'voice is off' : 'voice is on'; this.setAttribute('aria-pressed', mute); ev(mute ? 'mute' : 'unmute'); });
    bar.querySelector('.g-free').addEventListener('click', function (e) { e.stopPropagation(); end('taken'); });
  }
  function chunks(t) {
    var o = []; (t.match(/[^.?]+[.?]+/g) || [t]).forEach(function (s) { s = s.trim(); if (o.length && o[o.length - 1].length + s.length < 44) o[o.length - 1] += ' ' + s; else o.push(s); });
    return o.reduce(function (r, s) { if (s.length < 85) return r.concat(s); var p = ['']; s.match(/[^,]+,?/g).forEach(function (x) { x = x.trim(); var l = p.length - 1; if (p[l] && p[l].length + x.length > 71) p.push(x); else p[l] += (p[l] ? ' ' : '') + x; }); return r.concat(p); }, []);
  }
  function typed(c, w) {
    clearInterval(bar.t); var o = bar.querySelector('span'), t0 = Date.now(), W = c.split(' '); bar.querySelector('em').textContent = c; if (CALM) { o.textContent = c; return; } o.textContent = '';
    var f = function () { var t = (Date.now() - t0) / 1000 + .05, n = 0, i; for (i = 0; i < W.length; i++) { var at = w[i] - w[0]; if (at > t) break; n += (i ? 1 : 0) + Math.min(W[i].length, Math.ceil((t - at) / .032)); } o.textContent = c.slice(0, n); if (n >= c.length) clearInterval(bar.t); }; bar.t = setInterval(f, 30); f();
  }

  /* ---------- the wheel ---------- */
  function goal(e) { var r = e.getBoundingClientRect(), b = small() ? 168 : 178, room = innerHeight - b - 16; return Math.max(0, Math.min(scrollY + r.top - 14 - Math.max(0, (room - r.height) / 2), root.scrollHeight - innerHeight)); }
  function move(e) {
    cancelAnimationFrame(S.raf); var me = S, from = scrollY, to = e ? goal(e) : 0, d = Math.max(650, Math.min(1500, 480 + Math.abs(to - from) * .5)), t0 = performance.now(); if (CALM) { window.scrollTo(0, to); return 0; }
    (function f(t) { if (S !== me) return; var k = Math.min(1, Math.max(0, (t - t0) / d)), s = k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; window.scrollTo({ top: from + ((e ? goal(e) : 0) - from) * s, behavior: 'instant' }); if (k < 1) S.raf = requestAnimationFrame(f); })(t0); return d;
  }
  function later(f, ms) { var me = S; me.T.push(setTimeout(function () { if (S === me) f(); }, ms)); }
  function unlit() { [].forEach.call(document.querySelectorAll('.g-lit, .s-app.lit'), function (e) { e.classList.remove('g-lit', 'lit'); }); }

  function play(i) {
    var me = S, s = STOPS[i]; if (!s) return end('end'); S.i = i; S.T.forEach(clearTimeout); S.T = []; unpop(); unlit(); root.classList.toggle('g-top', !!s.top); ev(String(i + 1)); if (STOPS[i + 1]) load(STOPS[i + 1].id);
    var e = s.at && $(s.at), d = move(e); if (e) e.classList.add('g-lit'); if (s.id === 'w03') e.setAttribute('data-n', 0);
    later(function () {
      ready(s.id).then(function () {
        if (S !== me || S.i !== i) return; if (S.n) return; var text = L[s.id], W = text.split(' '), tm = TM[s.id] && TM[s.id].length === W.length + 1 ? TM[s.id] : W.concat('').map(function (_, k) { return k * .34; }), wi = 0;
        S.n = on() ? fx(s.id, .7) : null;
        chunks(text).forEach(function (c) { var k = c.split(' ').length, w = tm.slice(wi, wi + k); later(function () { typed(c, w); }, Math.max(0, w[0] - .05) * 1000); wi += k; });
        (s.do || []).forEach(function (x) { var k = W.indexOf(x[0]); if (k < 0) return; later(x[1], Math.max(0, tm[k] * 1000 - 40)); });
        later(function () { S.n = null; play(i + 1); }, tm[W.length] * 1000 + (S.n ? 420 : 1300) + (s.stay || 0));
      });
    }, Math.max(260, d * .72));
  }
  function start(how) {
    if (S) return; wake(); build(); S = { T: [], i: 0 }; SFX.forEach(load); root.classList.add('g-on'); bar.offsetWidth; bar.classList.add('on'); ls('cf_welcome_tour', '1'); ev('start'); ev(how); go.classList.remove('ask'); play(0);
  }
  function hush() { if (S && S.x) { try { S.x.g.gain.setTargetAtTime(0, ctx.currentTime, .04); } catch (e) {} S.x = null; } if (S && S.n) { try { S.n.g.gain.setTargetAtTime(0, ctx.currentTime, .03); S.n.s.stop(ctx.currentTime + .15); } catch (e) {} S.n = null; } }
  function end(why) {
    if (!S) return; hush(); unpop(); unlit(); S.T.forEach(clearTimeout); cancelAnimationFrame(S.raf); clearInterval(bar.t); S = null; root.classList.remove('g-on'); bar.classList.remove('on'); $('#s1').setAttribute('data-n', 4); ev(why); go.querySelector('span').textContent = 'Show me again';
    if (why === 'end') { var b = $('.f-m .btn'); b.classList.add('g-go'); setTimeout(function () { b.classList.remove('g-go'); }, 6000); }
  }
  /* while he drives, the wheel, a finger and the scroll keys only shake the button that gives the page back */
  var y0 = 0, last = 0, NO = { passive: false };
  function shake() { if (Date.now() - last < 1000) return; last = Date.now(); var b = bar.querySelector('.g-free'); b.classList.remove('hey'); b.offsetWidth; b.classList.add('hey'); }
  addEventListener('wheel', function (e) { if (S && !e.ctrlKey) { if (e.cancelable) e.preventDefault(); shake(); } }, NO);
  addEventListener('touchstart', function (e) { y0 = e.touches[0].clientY; }, { passive: true });
  addEventListener('touchmove', function (e) { if (S && e.touches.length < 2) { if (e.cancelable) e.preventDefault(); if (Math.abs(e.touches[0].clientY - y0) > 14) shake(); } }, NO);
  addEventListener('keydown', function (e) { if (!S) return; if (e.key === 'Escape') return end('taken'); if (/^(Arrow(Up|Down)|Page(Up|Down)|Home|End)$/.test(e.key) || e.key === ' ' && !/^(BUTTON|A)$/.test(document.activeElement.tagName)) { e.preventDefault(); shake(); } });
  addEventListener('mousedown', function (e) { if (S && e.clientX >= root.clientWidth) end('taken'); }, true);
  addEventListener('resize', function () { if (S && STOPS[S.i].at) move($(STOPS[S.i].at)); });
  document.addEventListener('visibilitychange', function () { if (!S) return; if (document.hidden) { S.T.forEach(clearTimeout); hush(); } else { var i = S.i; setTimeout(function () { if (S) play(i); }, 400); } });

  var soon = 0;   // the button: confetti with its sound first, then him
  go.addEventListener('click', function (e) { e.stopPropagation(); if (S || soon) return; wake(); if (window.cfParty) window.cfParty(); soon = setTimeout(function () { soon = 0; start('button'); }, 1100); });
  ['party', 'w01', 'w02'].forEach(load);
  window.cfGuide = { start: start, wake: wake, heard: on, sound: sound, seen: function () { return ls('cf_welcome_tour') === '1' && !/[?&]party/.test(location.search); }, ask: function () { go.classList.add('ask'); }, stop: end, jump: function (i) { if (!S) start('jump'); hush(); play(i); }, get state() { return S && { i: S.i, id: STOPS[S.i].id, voice: !!S.n, text: bar.querySelector('span').textContent }; } };
})();
