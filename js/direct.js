/* Joining without the game (2026-12-28, creator). Somebody who presses Join straight away gets the payment page on the spot, over the page they are on, so his voice may play.
   After the game he begs (js/hackme.js). Here somebody says yes at once and he isn't ready for it. Four lines and one when they're in, each once, and he is quiet while they type.
   js/join.js opens the form and calls cfDirect.open() inside the same click. People who already earned the 50% have played: they get the form without any of this. */
(function () {
  'use strict';
  var ME = document.currentScript.src, ROOT = ME.replace(/js\/direct\.js.*$/, ''), A = ROOT + 'assets/hackme/a/', VER = "?v=15", DEV = /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
  /* 2027-01-01, creator: d01 was picked by the creator: same relaxed tone as the homepage, no speech. The card box glows before "see you inside", then he leaves them alone, then the video and the old jokes, word for word */
  var L = {
    d01: 'Okay, you have great taste. Welcome to the family. I\'m gonna teach you everything I know, even the stuff I probably shouldn\'t. See you inside.',
    d06: 'Here, I made you a video. Everything you get, in sixty seconds. Okay, more like two minutes. I talk a lot.',
    d02: 'Take your time. I\'m just gonna clean up a little before you come in.',
    d03: 'My cat was supposed to dance for you, but you didn\'t need convincing. So he\'s got the day off.',
    d04: 'Not sure anymore? Go hack my laptop first. I left it open.',
    d05: 'You actually joined. Okay. I\'m telling my mom.'
  };
  /* when every word starts, measured by missions/music/voice_times.py */
  var TM = { d06: [0,0.34,0.38,0.5,0.62,0.7,1.46,1.64,1.86,2.42,2.6,2.84,3.76,4.24,4.34,4.5,4.66,5.44,5.56,5.72,5.86,6], d01: [0,0.5,0.62,0.78,1,1.64,1.7,1.88,1.98,2.72,2.82,2.92,3.12,3.36,3.66,3.9,4.32,4.46,4.62,4.82,5.04,5.34,6.08,6.24,6.34,6.54], d02: [0,0.16,0.32,1.28,1.46,1.56,1.7,1.94,2.12,2.24,2.48,2.86,3.02,3.16,3.32], d03: [0,0.18,0.38,0.52,0.78,0.96,1.14,1.34,1.84,2.08,2.32,2.48,2.64,3.68,3.86,4.02,4.16,4.28,4.4,4.56], d04: [0,0.18,0.42,1.34,1.46,1.68,1.82,2.06,3.02,3.18,3.34,3.46,3.62], d05: [0,0.18,0.54,1.44,2.26,2.52,2.72,2.92,3.1] };
  /* [word number, what happens, its sound, volume, speed] */
  var GAGS = { d01: [[22, 'here', '', 0, 1, -.3]], d06: [[0, 'film', 'paper', .45, 1.3]],
    d02: [[6, 'clean', 'enter', .5, 1.1], [9, 'laundry', 'enter', .5, 1.2], [13, 'nothing']],
    d04: [[4, 'way', 'click', .5, 1.5]],
    d05: [[2, 'wake', 'unlock', .8, 1]]
  };
  var TRIM = { glitch2: .55, chime: .32, paper: .55, click: .65, enter: .57, unlock: .36, close: .57 }, AC = window.AudioContext || window.webkitAudioContext, ctx = null, out = null, raw = {}, buf = {}, cur = null, D = null, told = {};
  var ls = function (k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) {} return null; }, ss = function (k, v) { try { if (v === undefined) return sessionStorage.getItem(k); sessionStorage.setItem(k, v); } catch (e) {} return null; };
  var ev = function (n, v) { try { if (window.pulse) window.pulse('co', 'dj_' + n, v); } catch (e) {} }, log = function (o) { if (DEV) { o.t = performance.now(); (window.djLog = window.djLog || []).push(o); } };
  var css = document.createElement('link'); css.rel = 'stylesheet'; css.href = ROOT + 'css/direct.css' + VER; document.head.appendChild(css);

  /* ---------- sound: the same volume as the game (cf-vol), so muting one mutes both ---------- */
  var VOL = function () { var v = parseFloat(ls('cf-vol')); return v >= 0 && v <= 1 ? v : .34; }();
  function gain() { return Math.pow(VOL / .7, 2); }
  function unlock() {
    if (!AC) return;
    if (!ctx) { try { ctx = new AC(); } catch (e) { return; } out = ctx.createGain(); out.gain.value = gain(); var lim = ctx.createDynamicsCompressor(); lim.threshold.value = -4; lim.knee.value = 3; lim.ratio.value = 18; lim.attack.value = .002; lim.release.value = .12; out.connect(lim); lim.connect(ctx.destination); Object.keys(raw).forEach(decode); }
    if (ctx.state !== 'running') ctx.resume();
  }
  function decode(n) { return raw[n].then(function (b) { if (!b || !ctx || buf[n]) return; return new Promise(function (ok) { ctx.decodeAudioData(b.slice(0), function (x) { buf[n] = x; ok(); }, ok); }); }); }
  /* a bad connection gets two more tries */
  function grab(n, left) { return fetch(A + n + '.mp3' + VER).then(function (r) { if (!r.ok) throw 0; return r.arrayBuffer(); }).catch(function (e) { if (left < 2) throw e; return new Promise(function (ok) { setTimeout(ok, 350); }).then(function () { return grab(n, left - 1); }); }); }
  function load(n) { if (!raw[n]) raw[n] = grab(n, 3).catch(function () { delete raw[n]; return null; }); return ctx ? decode(n) : raw[n]; }
  function fx(n, vol, rate, from) { log({ fx: n, from: from || 0 }); if (!ctx || !buf[n]) { load(n); return null; } var s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = buf[n]; s.playbackRate.value = rate || 1; g.gain.value = (vol === undefined ? 1 : vol) * (/^[dh]\d\d$/.test(n) ? .7 : TRIM[n] || .5); s.connect(g); g.connect(out); s.start(0, from || 0); return { s: s, g: g }; }
  function warm() { ['d01', 'd06', 'paper', 'close'].forEach(load); }
  function rest() { ['d02', 'd03', 'd04', 'd05', 'enter', 'click', 'unlock'].forEach(load); }

  /* ---------- his voice, typed at the top while he says it ---------- */
  function hush() { if (cur) cur.end(true); }
  function chunks(t) { var o = []; (t.match(/[^.?]+[.?]+/g) || [t]).forEach(function (s) { s = s.trim(); if (o.length && o[o.length - 1].length + s.length < 44) o[o.length - 1] += ' ' + s; else o.push(s); }); return o; }
  function typed(c, w) {
    var b = D && D.say; if (!b) return; clearInterval(b.typing); b.classList.toggle('on', !!c); if (!c) return; var o = b.querySelector('span'), t0 = Date.now(), W = c.split(' '); b.lastChild.textContent = c; o.textContent = '';
    var draw = function () { var t = (Date.now() - t0) / 1000 + .05, n = 0, i; for (i = 0; i < W.length; i++) { var at = w ? w[i] - w[0] : n * .03; if (at > t) break; n += (i ? 1 : 0) + Math.min(W[i].length, Math.ceil((t - at) / .032)); } o.textContent = c.slice(0, n); if (n >= c.length) clearInterval(b.typing); }; b.typing = setInterval(draw, 30); draw();
  }
  function say(id, done) {
    if (!D) return; hush(); var me = cur = {}, T = [], text = L[id], d0 = D; log({ say: id }); ev(id);
    me.end = function (cut) { if (me.done) return; me.done = true; T.forEach(clearTimeout); if (cur === me) { cur = null; typed(''); } if (cut && me.n) { try { me.n.g.gain.setTargetAtTime(0, ctx.currentTime, .03); me.n.s.stop(ctx.currentTime + .15); } catch (e) {} } if (d0 === D) { if (cut || id !== 'd01') gag('tidy'); if (!cut && done) done(); } };
    var go = function () {
      if (me.done || me.on || d0 !== D) return; me.on = true; var b = buf[id], tm = b && TM[id].length === text.split(' ').length + 1 ? TM[id] : null, d = (b ? b.duration - .1 : text.length * .058 + .5) * 1000, n = text.split(' ').length, wi = 0; if (b) me.n = fx(id); else { var t1 = Date.now(); Promise.resolve(load(id)).then(function () { var at = (Date.now() - t1) / 1000; if (buf[id] && cur === me && !me.done && !me.n && at < buf[id].duration - .5) me.n = fx(id, 1, 1, at); }); }   // the sound came late: he joins in where the text is
      chunks(text).forEach(function (c) { var k = c.split(' ').length, w = tm && tm.slice(wi, wi + k), at = w ? Math.max(0, w[0] - .05) * 1000 : d * wi / n; T.push(setTimeout(function () { if (cur === me) typed(c, w); }, at)); wi += k; });
      (GAGS[id] || []).forEach(function (g) { T.push(setTimeout(function () { gag(g[1]); if (g[2]) fx(g[2], g[3], g[4]); }, tm ? (tm[g[0]] + (g[5] || 0)) * 1000 : d * g[0] / n)); });
      T.push(setTimeout(function () { me.end(false); }, d + 1100));
    };
    if (buf[id]) go(); else { T.push(setTimeout(go, 1500)); Promise.resolve(load(id)).then(go); }
  }
  /* most of the pictures live in js/join.js next to the ones of the game. Showing the way to the game is only here. */
  function gag(k) {
    if (k === 'way') { if (!D) return; var a = D.root.querySelector('.cfj-try'), p = D.way = document.createElement('a'); p.className = 'cfd-way'; p.href = a.href; p.setAttribute('data-t', 'join_try_first'); p.innerHTML = '<b>Hack my laptop first</b> <span aria-hidden="true">→</span>'; D.root.appendChild(p); a.classList.add('hot'); p.offsetWidth; p.classList.add('on'); D.later.push(setTimeout(unway, 11000)); return; }
    if (window.cfJoin && cfJoin.gag) cfJoin.gag(k); if (k === 'crumple') setTimeout(function () { if (D) fx('paper', .5, 1.7); }, 830);
  }
  function unway() { if (!D) return; D.root.querySelector('.cfj-try').classList.remove('hot'); var p = D.way; D.way = null; if (p) { p.classList.remove('on'); setTimeout(function () { p.remove(); }, 300); } }

  function volume() {
    var w = document.createElement('div'), t = 0; w.className = 'cfd-vol'; w.setAttribute('role', 'group'); w.setAttribute('aria-label', 'Volume');
    w.innerHTML = '<button type="button" aria-label="Sound on or off"><svg viewBox="0 0 24 24"><path d="M4 9.5v5h3.6L12.5 19V5L7.6 9.5z"/><path class="wv" d="M16 8.8a4.6 4.6 0 0 1 0 6.4M18.8 6a8.6 8.6 0 0 1 0 12"/><path class="off" d="M16.5 9.5l5 5M21.5 9.5l-5 5"/></svg></button><input type="range" min="0" max="100" step="1" aria-label="Volume">';
    var r = w.querySelector('input'), b = w.querySelector('button'), last = VOL || .34, small = function () { return matchMedia('(max-width: 900px)').matches; };
    var set = function (v, keep) { VOL = v; if (v) last = v; if (keep) ls('cf-vol', String(Math.round(v * 100) / 100)); if (out) out.gain.setTargetAtTime(gain(), ctx.currentTime, .04); w.classList.toggle('mute', !v); w.style.setProperty('--v', v * 100 + '%'); r.value = v * 100; b.setAttribute('aria-pressed', v ? 'false' : 'true'); };
    var open = function (ms) { if (small()) return; w.classList.add('open'); clearTimeout(t); t = setTimeout(function () { if (!w.matches(':hover')) w.classList.remove('open'); }, ms || 2600); };
    r.addEventListener('input', function () { unlock(); set(r.value / 100, true); open(); }); b.addEventListener('click', function () { unlock(); if (!small() && !w.classList.contains('open')) return open(4000); set(VOL ? 0 : last, true); ev(VOL ? 'unmute' : 'mute'); open(); });
    w.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') open(); }); w.addEventListener('pointerleave', function () { open(900); }); set(VOL); open(5000); return w;
  }
  function confetti() {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return; var c = document.createElement('div'), C = ['#ffd23f', '#e5304c', '#5be08a', '#6ea0f5', '#fff'], h = ''; c.className = 'cfd-conf'; c.setAttribute('aria-hidden', 'true');
    for (var i = 0; i < 70; i++) h += '<i style="left:' + (Math.random() * 100).toFixed(1) + '%;background:' + C[i % 5] + ';--x:' + (Math.random() * 180 - 90 | 0) + 'px;--r:' + (Math.random() * 1400 - 700 | 0) + 'deg;animation-duration:' + (2.2 + Math.random() * 1.8).toFixed(2) + 's;animation-delay:' + (Math.random() * .7).toFixed(2) + 's"></i>';
    c.innerHTML = h; D.root.appendChild(c); setTimeout(function () { c.remove(); }, 5200);
  }

  /* ---------- the calm piece from the payment page after the game (2027-01-01, creator: "why did the music stop?"). Same two layers, same levels, same loop as js/hackme.js. It steps back while he talks and is silent during the video, in another tab and when he is muted ---------- */
  var bed = null, LOFI = 60 / 66 * 96, seen = false;
  function layer(n, v) { var s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = buf[n]; s.loop = true; s.loopStart = .5; s.loopEnd = .5 + LOFI; g.gain.value = v * .46; s.connect(g); g.connect(bed.g); s.start(0, .5 + (ctx.currentTime - bed.t) % LOFI); bed[n] = s; }
  function calm(want) {
    want = want && !!ctx && ctx.state === 'running' && VOL > 0 && !document.hidden && !seen;
    if (!want) { var b = bed; bed = null; if (b) { b.g.gain.setTargetAtTime(0, ctx.currentTime, .22); setTimeout(function () { ['lofi', 'lofi2'].forEach(function (n) { try { b[n].stop(); } catch (e) {} }); b.g.disconnect(); }, 1500); log({ bed: 'off' }); } return; }
    if (!buf.lofi) { load('lofi'); return; } if (!buf.lofi2) load('lofi2');
    if (!bed) { bed = { g: ctx.createGain(), t: ctx.currentTime, v: 0 }; bed.g.gain.value = 0; bed.g.connect(out); layer('lofi', .85); log({ bed: 'on' }); }
    if (!bed.lofi2 && buf.lofi2) layer('lofi2', .2);
    var v = cur && cur.n ? .38 : 1; if (v !== bed.v) { bed.g.gain.setTargetAtTime(v, ctx.currentTime, bed.v === 0 ? .8 : v < bed.v ? .12 : .6); bed.v = v; log({ bed: v }); }
  }

  /* ---------- the payment page is open ---------- */
  function open(root) {
    if (D || !window.cfJoin) return; unlock(); warm(); rest(); var J = window.cfJoin, d = D = { root: root, later: [], t0: Date.now(), touch: false }, nth = (+ss('cf-dj') || 0) + 1, spoke = 0, wrote = 0, click = 0, ua = navigator.userActivation; ss('cf-dj', String(nth)); var film = !J.filmSeen || !J.filmSeen(), first = nth % 2 ? 'd01' : 'd04'; delete told[first]; delete told.d06;   // every opening gets its line: the first time the speech, the second time "Not sure anymore?", then again from the start
    [].forEach.call(document.querySelectorAll('video, audio'), function (v) { if (!v.paused && !v.muted) v.pause(); });
    root.classList.add('cfj-direct'); var s = d.say = document.createElement('div'); s.className = 'cfd-say'; s.innerHTML = '<p aria-hidden="true"><u>&gt;</u><span></span><i></i></p><em role="status"></em>'; document.body.appendChild(s); document.body.appendChild(d.vol = volume());
    var lead = first === 'd01' ? 0 : -2000, add = lead + (film ? 16000 : 0);   // his welcome is 8 s, then about 10 s of quiet, then the video, then the jokes. "Hack my laptop first" is short, so all of it comes sooner
    J.film = function (on, ms) { if (D !== d) return; seen = !!on; if (on) { hush(); calm(false); } else d.t0 += ms; }; var when = function (id, ms) { later(function () { if (told[id] || d.paid) return; if (J.watching && J.watching() || Date.now() - d.t0 < ms) { when(id, ms); return; } line(id); }, Math.max(300, ms - (Date.now() - d.t0))); };   // the time they spend watching doesn't count
    var later = function (f, ms) { d.later.push(setTimeout(function () { if (D === d) f(); }, ms)); }, over = function () { return d.paid || J.paying && J.paying(); };
    var line = function (id, now, n) {
      if (told[id] || over() || (n || 0) > 900) return;
      if (cur || document.hidden || J.bank && J.bank() || !now && (Date.now() - spoke < 4000 || d.touch && Date.now() - wrote < 4000)) { later(function () { line(id, now, (n || 0) + 1); }, 700); return; }
      told[id] = true; say(id, id === first && id !== 'd01' ? function () { gag('here'); } : null);   // then the card box glows and he leaves them alone for a while
    };
    var form = function () { setTimeout(function () { var a = document.activeElement; if (D !== d || !a || a.tagName !== 'IFRAME' || !root.contains(a)) return; click = Date.now(); if (!d.touch) { d.touch = true; ev('form'); } }, 0); };
    seen = false; d.bed = setInterval(function () { calm(true); }, 150);
    d.beat = setInterval(function () { if (cur) spoke = Date.now(); if (ua ? ua.isActive : Date.now() - click < 9000) wrote = Date.now(); if (over() && d.way) unway(); }, 300); window.addEventListener('blur', form);
    J.nap = true;
    {
      J.cat = function () { line('d03', true); return buf.d03 && TM.d03.length > 2 ? TM.d03[1] * 1000 : 0; };
      J.hold = function () { return !d.paid && (!!cur || Date.now() - d.t0 < 35000 + add || !told.d02 || Date.now() - spoke < 2500 || d.touch && Date.now() - wrote < 4000); };
      later(function () { line(first, true); }, 450); if (film) when('d06', 19500 + lead); when('d02', 21000 + add); when('d04', 53000 + add);
    }
    var eye = new MutationObserver(function () {
      if (D !== d) return;
      if (root.classList.contains('cfj-is-done') && !d.paid) { d.paid = true; hush(); unway(); later(function () { confetti(); say('d05'); }, 500); }
      if (root.hidden || !root.classList.contains('cfj-in')) end();
    });
    var end = function () { if (D !== d) return; hush(); unway(); D = null; d.later.forEach(clearTimeout); clearInterval(d.beat); clearInterval(d.bed); calm(false); eye.disconnect(); window.removeEventListener('blur', form); s.remove(); d.vol.remove(); root.classList.remove('cfj-direct'); J.cat = J.hold = J.film = null; J.nap = false; };
    requestAnimationFrame(function () { requestAnimationFrame(function () { if (D === d) eye.observe(root, { attributes: true, attributeFilter: ['class', 'hidden'] }); }); });
  }
  /* opened without a click (refresh, link to #join): with sound right away if the browser allows it, else at the first click or key */
  function soon(root) {
    unlock(); setTimeout(function () { var E = ['pointerup', 'keydown'], go = function () { E.forEach(function (n) { window.removeEventListener(n, go, true); }); setTimeout(function () { if (!root.hidden && root.classList.contains('cfj-in')) open(root); }, 30); }; if (ctx && ctx.state === 'running') go(); else E.forEach(function (n) { window.addEventListener(n, go, true); }); }, 250);
  }
  window.cfDirect = { open: open, soon: soon, warm: warm, snd: { unlock: unlock, load: load, fx: fx, on: function () { return !!ctx && ctx.state === 'running' && VOL > 0; }, muted: function () { return !VOL; }, change: function (f) { if (ctx) ctx.addEventListener('statechange', f); }, up: function () { if (!VOL) { VOL = .34; ls('cf-vol', '.34'); } if (out) out.gain.value = gain(); } } };   // js/hello.js speaks through the same sound
})();
