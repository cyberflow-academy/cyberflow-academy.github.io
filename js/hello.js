/* The homepage says hello (2026-12-28, creator): 58% of the visitors neither played nor saw the payment form. He wakes up, shows the big button, then Join, and if they only stand there the cat comes to look.
   The voice is on by default (2026-12-28, creator). Where the browser allows sound before a click he speaks at once, everywhere else his words type themselves and the first click, tap or key anywhere lets him go on out loud. The small button mutes him, and that is remembered.
   No browser plays sound before a click (tested 2026-12-28: loading, wheel and finger scroll all stay blocked), so the first click is a login (js/gate.js). Then he talks from the first second: hello, the yellow button, Join, and by himself on into the guided tour (js/drive.js). Until the tour is over the page does not scroll, "let me drive" gives it back. Every link and button works all the time, any click on one ends the show.
   And when they are about to leave (the mouse goes up to the tabs, or they come back from another tab), one last line. Nothing ever blocks the way out.
   Uses the sound of js/direct.js and the cat of js/join.js. Local preview: ?new = a visitor who never played, ?played = one who did. */
(function () {
  'use strict';
  var go = document.querySelector('.hd2-go'), join = document.querySelector('.top .btn-squad'), see = document.querySelector('.hd2-see'), snd = window.cfDirect && window.cfDirect.snd; if (!go || !join || !snd) return;
  var DEV = /^(localhost|127\.0\.0\.1)$/.test(location.hostname), Q = location.search, CALM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var L = {
    h01: 'Hey, welcome. Did you like the video? Good. Did you press the like button? Yeah, I didn\'t think so. Anyway, now it\'s your turn.',
    h02: 'So, that big yellow button hacks my laptop. It\'s free, and I only cry a little.',
    h03: 'And if you already know you want in, it\'s that one up there.',
    h09: 'And if you want to see what\'s inside first, click here and watch the video.',
    h04: 'Or just stand there. That\'s fine. My cat does that too.',
    h05: 'Oh, you saw the price and just kept walking. I do that at restaurants too. But let me show you what\'s inside before you decide. I\'ll drive.',
    h06: 'Leaving already? You didn\'t even steal anything. My laptop is right there.',
    h07: 'Oh, you came back. I told the cat you would.',
    h08: 'Okay, bye. Take the cat with you. He\'s expensive.',
    /* he drives the page, js/drive.js */
    h14: 'Okay, fine, do what you want. I was just getting to the good part.',
    h21: 'Thirty dollars a month gets you everything. This famous course costs almost nine thousand, and it lasts six days. Same money here, you\'re covered for twenty four years.',
    h22: 'You start with your first terminal command, and you end up finding bugs for companies. You break their website, and they send you money.',
    h23: 'There are eighty seven labs, and they run in your browser, so you can break everything and your computer never finds out. Look, it won\'t let me run this file. So I give myself permission, and now it does.',
    h24: 'When you get stuck, you can google it for three hours, or you can ask in the Discord and find out it was a missing space. I\'m in there every single day, with hundreds of other elite hackers, ready to help you whenever you need it.',
    h25: 'More than a hundred five star reviews. This one says it\'s better than any school they\'ve been to, and at school nobody let them hack anything.',
    h26: 'That\'s everything. Now please join, because I already told my landlord you would.',
    h27: 'And if you\'re not sure yet, hack my laptop first. It\'s free, and it takes about five minutes, which says a lot about my laptop.'
  };
  /* when every word starts, measured by missions/music/voice_times.py */
  var TM = { h09: [0,0.16,0.28,0.38,0.5,0.6,0.7,0.88,1.14,2.02,2.12,2.36,2.76,2.92,3.06,3.24], h27: [0,0.16,0.28,0.38,0.5,0.7,1.5,1.56,1.74,2.02,2.86,3.1,3.66,3.9,4.04,4.18,4.42,4.6,5,5.18,5.5,5.7,5.92,6.12,6.28,6.46], h26: [0,0.24,1.1,1.12,1.34,2.1,2.36,2.48,2.72,2.94,3.1,3.42,3.62,3.8], h25: [0,0.22,0.4,0.5,0.78,1.08,1.34,2.36,2.6,2.78,3.08,3.36,3.54,3.74,4.04,4.38,4.62,4.76,5.24,5.44,5.56,5.92,6.38,6.74,6.92,7.12,7.36], h24: [0,0.12,0.22,0.34,0.8,0.82,0.96,1.12,1.34,1.46,1.68,2.22,2.52,3.02,3.16,3.36,3.5,3.62,3.94,4.2,4.34,4.52,4.62,4.7,4.8,4.96,5.98,6.22,6.3,6.44,6.78,7.12,7.86,8.08,8.38,8.6,8.78,9.04,9.7,9.96,10.18,10.34,10.52,10.74,11.02,11.16,11.3], h23: [0,0.14,0.26,0.46,0.78,1.52,1.54,1.68,1.84,1.96,2.1,2.62,2.82,2.98,3.12,3.3,3.66,4.1,4.3,4.62,4.84,5.18,6.04,6.48,6.64,6.8,6.96,7.04,7.18,7.34,8.02,8.18,8.26,8.36,8.62,9.48,9.76,9.9,10,10.12], h22: [0,0.14,0.32,0.48,0.62,0.84,1.14,2.04,2.2,2.32,2.42,2.58,2.86,3.22,3.58,4.56,4.74,4.96,5.12,5.8,5.9,6.02,6.18,6.32,6.44], h21: [0,0.22,0.46,0.66,0.82,1.04,1.2,2.02,2.12,2.36,2.7,2.98,3.3,3.58,4.24,4.42,4.56,4.8,5.16,6.02,6.24,6.42,6.96,7.2,7.46,7.76,8.04,8.36,8.6], h14: [0,0.58,1.1,1.22,1.3,1.4,2.12,2.14,2.28,2.54,2.78,2.98,3.06,3.18,3.36], h05: [0,0.28,0.36,0.52,0.66,0.9,1.16,1.34,1.5,2.58,2.58,2.7,2.84,2.92,3.22,4.08,4.16,4.26,4.36,4.5,4.66,4.84,5.22,5.68,5.82,6.66,6.84,7.04], h01: [0,0.26,0.88,0.94,1.04,1.16,1.28,2.06,2.74,2.8,2.88,3,3.14,3.26,3.98,4.16,4.22,4.4,4.48,5.18,5.72,5.84,6,6.08,6.24], h02: [0,0.5,0.66,0.98,1.22,1.56,1.98,2.16,2.88,3.06,3.72,3.92,4.14,4.28,4.5,4.64,4.74], h03: [0,0.12,0.24,0.34,0.64,0.86,1.04,1.22,1.84,2.06,2.2,2.34,2.46,2.62], h04: [0,0.12,0.26,0.5,1.06,1.3,2.02,2.1,2.26,2.42,2.58,2.76], h06: [0,0.32,1.24,1.42,1.58,1.72,2,3.06,3.26,3.6,3.84,4,4.2], h07: [0,0.4,0.52,0.68,1.46,1.62,1.76,1.92,2.1,2.28,2.46], h08: [0,0.44,1.16,1.4,1.56,1.74,1.88,2.76,2.9,3.14] };
  /* lines that follow each other without a pause (2027-01-01, creator). TM ends .15 s after the last word */
  var FLOW = { h01: 0, h02: 0, h03: 0 };
  var CUES = { h02: [[3, 'big']], h03: [[0, 'toJoin'], [9, 'join']], h09: [[0, 'toSee'], [10, 'see']], h04: [[7, 'cat']], h27: [[6, 'big']], h06: [[8, 'big']] };
  var ls = function (k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) {} return null; }, ss = function (k, v) { try { if (v === undefined) return sessionStorage.getItem(k); sessionStorage.setItem(k, v); } catch (e) {} return null; };
  var ev = function (n) { try { if (window.pulse) window.pulse('hack', 'hi_' + n); else if (document.readyState !== 'complete') window.addEventListener('load', function () { if (window.pulse) window.pulse('hack', 'hi_' + n); }); } catch (e) {} }, log = function (o) { if (DEV) { o.t = performance.now(); (window.hiLog = window.hiLog || []).push(o); } };
  var has = function () { return window.cfJoin && cfJoin.earned ? cfJoin.earned() : Date.now() - (+ls('cf-reward') || 0) < 7 * 864e5; }, NEW = DEV && /[?&]new\b/.test(Q);
  var played = DEV && /[?&]played\b/.test(Q) || has(), today = new Date().toDateString(), seen = !NEW && !(window.cfGate && cfGate.on), seenBye = !NEW && !(DEV && /[?&]played\b/.test(Q)) && ls('cf-bye') === today, told = {}, here = ss('cf-here') === '1'; ss('cf-here', '1');
  var cur = null, box = null, over = false, T = [], voice = !snd.muted() && ls('cf-hi-mute') !== '1', woken = false, self = false, held = false, door = false, cat = null, card = null, born = Date.now(), old = document.title, away = 0;
  /* the game or the payment page is on screen: then this one is silent */
  function taken() { var c = document.querySelector('.cfj:not(.cfj-inline)'), m = document.getElementById('hcModal'); return document.documentElement.classList.contains('cfv-on') || document.documentElement.classList.contains('hmh-dark') || !!document.querySelector('.hm') || document.documentElement.classList.contains('dr-on') || c && !c.hidden || m && !m.hidden; }
  function later(f, ms) { T.push(setTimeout(f, ms)); }

  function build() {
    if (box) return; box = document.createElement('div'); box.className = 'hl-say'; box.innerHTML = '<p aria-hidden="true"><u>&gt;</u><span></span><i></i></p><em role="status"></em><button type="button" class="hl-voice"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5v5h3.6L12.5 19V5L7.6 9.5z"/><path class="wv" d="M16 8.8a4.6 4.6 0 0 1 0 6.4M18.8 6a8.6 8.6 0 0 1 0 12"/></svg><b>turn my voice on</b></button>';
    document.body.appendChild(box); var b = box.querySelector('button');
    b.addEventListener('click', function (e) {
      e.stopPropagation();
      if (voice && snd.on()) { voice = false; ls('cf-hi-mute', '1'); if (cur && cur.n) stop(cur); ev('voice_off'); }
      else { voice = true; ls('cf-hi-mute', '0'); wake(); if (snd.muted()) snd.up(); ev('voice'); join_in(); }
      label(); log({ voice: voice });
    });
    label();
    window.addEventListener('scroll', place, { passive: true }); place();
  }
  /* voice switched on in the middle of a line: he goes on from the word that is being typed */
  function join_in() { var me = cur; if (!me || me.n || !voice || !snd.on()) return; Promise.resolve(snd.load(me.id)).then(function () { var at = (Date.now() - me.t0) / 1000; if (cur === me && voice && !me.n && at < me.d / 1000 - .4) me.n = snd.fx(me.id, 1, 1, at); }); }
  /* starts the sound. Before a click the browser may leave it asleep, then `label` says so and the next click tries again */
  function wake() { snd.unlock(); if (woken) return; woken = true; snd.change(function () { log({ sound: snd.on() }); label(); join_in(); }); Object.keys(L).concat('glitch2', 'chime', 'd01', 'd06').forEach(snd.load); }   // with the first two lines of the payment page, so Join never waits for them
  function label() { if (!box) return; var on = voice && snd.on(), b = box.querySelector('.hl-voice'); b.querySelector('b').textContent = on ? 'voice is on' : voice ? (matchMedia('(pointer: coarse)').matches ? 'tap' : 'click') + ' anywhere to hear me' : 'turn my voice on'; b.classList.toggle('yes', on); b.classList.toggle('ask', voice && !on); b.setAttribute('aria-pressed', on ? 'true' : 'false'); }
  function touch(e) { if (!voice || snd.on() || e.target.closest && e.target.closest('.hl-voice')) return; wake(); }
  function place() { if (box) box.classList.toggle('low', scrollY > 24); }
  function stop(me) { try { me.n.g.gain.setTargetAtTime(0, me.n.g.context.currentTime, .03); me.n.s.stop(me.n.g.context.currentTime + .15); } catch (e) {} me.n = null; }
  function hush() { if (cur) cur.end(true); }
  function chunks(t) { var o = []; (t.match(/[^.?]+[.?]+/g) || [t]).forEach(function (s) { s = s.trim(); if (o.length && o[o.length - 1].length + s.length < 44) o[o.length - 1] += ' ' + s; else o.push(s); });
    /* a long sentence is shown in two halves, cut at a comma, so it never needs more than three lines on a phone */
    return o.reduce(function (r, s) { if (s.length < 85) return r.concat(s); var p = ['']; s.match(/[^,]+,?/g).forEach(function (x) { x = x.trim(); var l = p.length - 1; if (p[l] && p[l].length + x.length > 71) p.push(x); else p[l] += (p[l] ? ' ' : '') + x; }); return r.concat(p); }, []); }
  function typed(c, w) {
    clearInterval(box.typing); if (!c) return; var o = box.querySelector('span'), t0 = Date.now(), W = c.split(' '); box.querySelector('em').textContent = c; o.textContent = '';
    var draw = function () { var t = (Date.now() - t0) / 1000 + .05, n = 0, i; for (i = 0; i < W.length; i++) { var at = w ? w[i] - w[0] : n * .045; if (at > t) break; n += (i ? 1 : 0) + Math.min(W[i].length, Math.ceil((t - at) / .032)); } o.textContent = c.slice(0, n); if (n >= c.length) clearInterval(box.typing); }; box.typing = setInterval(draw, 30); draw();
  }
  function say(id, done) {
    build(); hush(); var me = cur = {}, t = [], text = L[id], n = text.split(' ').length, tm = TM[id] && TM[id].length === n + 1 ? TM[id] : null, d = (tm ? tm[n] + .15 : text.length * .06 + .5) * 1000, wi = 0; me.id = id; me.t0 = Date.now(); me.d = d; told[id] = true; log({ say: id }); ev(id);
    me.end = function (cut) { if (me.done) return; me.done = true; if (cut && Date.now() - me.t0 < d * .75) delete told[id];   // cut off early = he may say it again
      unpoint(); if (cur === me) [go, join, see].forEach(function (b) { if (b) b.classList.remove('hl-hot'); });
      t.forEach(clearTimeout); if (cur === me) { cur = null; clearInterval(box.typing); box.classList.remove('on'); } if (cut && me.n) stop(me); if (!cut && done) done(); };
    box.classList.add('on'); join_in();
    chunks(text).forEach(function (c) { var k = c.split(' ').length, w = tm && tm.slice(wi, wi + k), at = w ? Math.max(0, w[0] - .05) * 1000 : d * wi / n; t.push(setTimeout(function () { if (cur === me) typed(c, w); }, at)); wi += k; });
    (CUES[id] || []).forEach(function (g) { t.push(setTimeout(function () { log({ cue: g[1] }); CUE[g[1]](); }, tm ? tm[g[0]] * 1000 : d * g[0] / n)); });
    t.push(setTimeout(function () { me.end(false); }, d + (me.n || voice && snd.on() ? FLOW[id] === undefined ? 700 : FLOW[id] : 1500)));   // reading takes a little longer than listening
  }
  /* a hand-drawn arrow that runs to the button he is talking about (2027-01-01, creator). It is there from his first word and leaves when he has said it */
  var arrow = null;
  function unpoint() { var a = arrow; arrow = null; if (!a) return; a.classList.add('out'); setTimeout(function () { window.removeEventListener('scroll', a.go); window.removeEventListener('resize', a.go); a.remove(); }, 950); }   // it runs out through its own tip
  function point(b, up) {
    unpoint(); if (!b || !b.offsetWidth) return; var W = document.documentElement.clientWidth, NS = 'http://www.w3.org/2000/svg', a = arrow = document.createElementNS(NS, 'svg'), line = document.createElementNS(NS, 'path'), head = document.createElementNS(NS, 'path');
    a.setAttribute('class', 'hl-arrow'); a.setAttribute('aria-hidden', 'true'); [line, head].forEach(function (p) { p.setAttribute('pathLength', '1'); a.appendChild(p); }); document.body.appendChild(a);
    a.go = function () {
      var r = b.getBoundingClientRect(), n = function (x) { return Math.round(x * 10) / 10; }, sx, sy, ex, ey, c1, c2, room;
      if (up) { ex = W < 700 ? Math.min(r.right - 14, W - 30) : r.left + r.width * .62; ey = r.bottom + 15; sx = Math.min(r.right + 6, W - 14); sy = ey + (W < 700 ? 150 : 185); c1 = [sx + (W < 700 ? 4 : 46), sy - (sy - ey) * .55]; c2 = [ex + (W < 700 ? 1 : 6), ey + (sy - ey) * .42]; }
      else { room = Math.min(210, r.left - 20); ex = r.left - 13; ey = r.top + r.height / 2; sx = ex - room + 14; sy = ey - (room < 90 ? 104 : 92); c1 = room < 90 ? [sx - 8, ey - 20] : [sx + room * .12, ey - 6]; c2 = [ex - room * .42, ey + (room < 90 ? 2 : 12)]; }
      line.setAttribute('d', 'M' + [sx, sy].map(n) + 'C' + c1.map(n) + ' ' + c2.map(n) + ' ' + [ex, ey].map(n)); var t = Math.atan2(ey - c2[1], ex - c2[0]), L = W < 700 ? 15 : 20, w = function (k) { return [ex - L * Math.cos(t + k), ey - L * Math.sin(t + k)].map(n); }; head.setAttribute('d', 'M' + w(.55) + 'L' + [ex, ey].map(n) + 'L' + w(-.55));
    };
    a.go(); window.addEventListener('scroll', a.go, { passive: true }); window.addEventListener('resize', a.go); a.getBoundingClientRect(); a.classList.add('on');
  }
  function hot(b, ms) { b.classList.add('hl-hot'); setTimeout(function () { b.classList.remove('hl-hot'); }, ms); }
  /* the yellow button breaks for a moment: two torn copies with wrong letters slide over it. The real button and its name never change */
  function glitch() {
    if (CALM) return; unglitch(); var X = '#$%&/<>01{}[]*+=?', word = '> HACK MY LAPTOP', n = 0;
    for (var i = 0; i < 3; i++) { var s = document.createElement('span'); s.className = 'hl-gl hl-gl' + i; s.setAttribute('aria-hidden', 'true'); go.appendChild(s); }
    go.classList.add('hl-glitch'); var G = go.querySelectorAll('.hl-gl'), mess = function () { [].forEach.call(G, function (s) { s.textContent = word.split('').map(function (c, k) { return k > 1 && c !== ' ' && Math.random() < (n < 9 ? .45 : .2) ? X[Math.random() * X.length | 0] : c; }).join(''); }); n++; };
    mess(); go.gl = setInterval(mess, 45); go.glEnd = setTimeout(unglitch, 720);
  }
  function unglitch() { clearInterval(go.gl); clearTimeout(go.glEnd); go.classList.remove('hl-glitch'); [].forEach.call(go.querySelectorAll('.hl-gl'), function (s) { s.remove(); }); }
  var CUE = {
    /* each button has its own sound (2026-12-28, creator): the yellow one glitches like the game behind it, Join rings like a door chime. Only while he is really heard */
    big: function () { hot(go, 5200); glitch(); if (cur && cur.n) snd.fx('glitch2'); }, join: function () { hot(join, 5200); if (cur && cur.n) snd.fx('chime'); },
    toJoin: function () { point(join, true); }, toSee: function () { point(see); },
    see: function () { if (!see) return; hot(see, 5200); if (cur && cur.n) snd.fx('click', .9, 1.25); },
    cat: function () { if (cat || !window.cfJoin || !cfJoin.catSvg) return; cat = document.createElement('span'); cat.className = 'hl-cat'; cat.setAttribute('aria-hidden', 'true'); cat.innerHTML = cfJoin.catSvg.replace(/cfjCat/g, 'hlCat'); go.parentNode.appendChild(cat); cat.offsetWidth; cat.classList.add('on'); }
  };
  /* he said "I'll drive": the page moves as soon as their own scrolling has stopped for a moment. If they go on by themselves for 15 s, he leaves them alone */
  function drive() {
    if (!window.cfDrive) return; rolling = true; var t0 = Date.now();
    (function look() { if (!rolling || taken() || card || document.hidden) { rolling = false; free(); return; } if (Date.now() - moved > 450) { rolling = false; told.h01 = true; ls('cf-hello', today); cfDrive.open(); } else if (Date.now() - t0 < 15000) setTimeout(look, 80); else { rolling = false; free(); } })();
  }
  function finish(cut) { if (cut) rolling = false; if (cut) self = false; if (over) return; over = true; self = !cut; T.forEach(clearTimeout); T = []; if (cut) { unglitch(); hush(); free(); } [go, join, see].forEach(function (b) { if (cut && b) b.classList.remove('hl-hot'); }); }

  /* ---------- hello ---------- */
  function hello() { if (over || taken()) return finish(true); start(); }
  function start() { ls('cf-hello', today); ev('start'); say('h01', next); }
  /* logged in: the sound first, so the very first word is heard, then the door opens */
  if (window.cfGate && cfGate.on) { door = true; ev('gate'); ['in', 'h01', 'unlock', 'enter', 'key1', 'key2', 'key3', 'key4', 'paper', 'click'].forEach(snd.load); cfGate.skip = function () { door = false; over = true; guide = music = false; ev('door_self'); }; cfGate.open = function (go) {
    door = false; away = 0; born = Date.now();    ev('login'); log({ cue: 'login' }); wake(); ['unlock', 'enter', 'paper', 'click', 'key1', 'key2', 'key3', 'key4'].forEach(snd.load); var t0 = Date.now(), ok = false; Promise.resolve(snd.load('h01')).then(function () { ok = true; });
    (function look() { if (voice && !(ok && snd.on()) && Date.now() - t0 < 2500) return setTimeout(look, 30); go(hello); })();
  };
    /* very slow internet: this file came after the page had already opened without it (js/gate.js waits 4 s). Then he starts now, or stays quiet if nobody clicked */
    if (cfGate.went && !document.querySelector('.gt')) setTimeout(function () { if (cfGate.went === 'self') cfGate.skip(); else cfGate.open(function (f) { f(); }); }, 0); }
  /* the page is his: from the end of the price table until the tour is over */
  function hold() { held = true; if (window.cfDrive) cfDrive.hold(); }
  function free() { if (!held) return; held = false; if (window.cfDrive) cfDrive.free(); }
  /* what he hasn't said yet, in order. Also after an interruption */
  function next() {
    var q = [['h02', 380], ['h03', 430], ['h09', 380], ['h04', 10000]].filter(function (x) { return !told[x[0]] && (x[0] !== 'h09' || see && !(window.cfJoin && cfJoin.filmSeen && cfJoin.filmSeen())); })[0]; if (held && (!q || q[0] === 'h04')) { scr = true; finish(); return drive(); } if (!q) return finish(); if (played && q[0] === 'h02') { told.h02 = true; return next(); }
    var go = function () { if (over) return; if (document.hidden) { later(go, 800); return; } if (taken()) return finish(true); if (past()) return scrolled(); if (scrollY > 200) { later(go, 600); return; } say(q[0], next); }; later(go, q[1]);
  }
  /* they were somewhere else (payment page, game, another tab, another page) and the homepage is on screen again */
  function back(from) {
    if (document.hidden || taken() || card) return; var idle = over; snd.unlock(); if (voice) wake(); T.forEach(clearTimeout); T = []; if (cur) return; if (has()) played = true; over = false; log({ cue: 'back:' + from });
    setTimeout(function () {
      if (document.hidden || taken() || cur || over) return;
      if (!told.h01 && !seen && !played && voice && snd.on()) return start();
      if (from === 'modal' || from === 'blink') return idle ? finish() : next();
      ss('cf-back', String(Date.now())); ev('back'); say('h07', function () { if (from === 'tab' && idle || seen && !told.h01) finish(); else next(); });
    }, 500);
  }
  var was = '';
  setInterval(function () {
    var c = document.querySelector('.cfj:not(.cfj-inline)');
    if (taken()) { if (document.querySelector('.hm') || document.documentElement.classList.contains('hmh-dark')) { was = 'game'; told.h02 = true; } else if (c && !c.hidden) { if (was !== 'game') was = 'join'; if (c.classList.contains('cfj-is-done')) was = 'paid'; } else was = was || 'modal'; return; }
    if (!was) return; var w = was; was = ''; if (w !== 'paid') back(w);
  }, 300);
  /* the tour waits for them the whole visit. "Leaving already?", a click on a button or Escape make him quiet, they never cancel the tour (2026-12-29, the creator lost it that way). Only a link to a part of this page does: then they know where they want to go */
  var scr = false, rolling = false, moved = 0, guide = !!(window.cfGate && cfGate.on), music = guide;
/* the guide waits (2026-12-28, creator): the page is about Hack My Laptop, Join and the prices, so up to the end of the price table they scroll as they like. Only when that table is behind them and "Explore the courses" comes up, the page stops: "move over, I'll drive" */
  var next_up = document.getElementById('courses');
  function past() { return !!next_up && next_up.getBoundingClientRect().top < innerHeight * .6; }
  function scrolled() {
    if (over && !self && !guide || scr || Date.now() - born < 1500) return; if (taken()) return finish(true);
    scr = true; over = false; T.forEach(clearTimeout); T = []; shut(); log({ cue: 'past the prices' }); ev('past'); hold();
    (function go() { if (!held || over || taken() || told.h05) return; if (cur && cur.id === 'h01' && Date.now() - cur.t0 < 900) return later(go, 200); told.h01 = told.h02 = told.h03 = told.h09 = true; say('h05', function () { finish(); drive(); }); })();
  }

  /* ---------- the quiet loop under the page (2026-12-29, creator: "make it feel alive"): missions/music/make_night.py, 45.7 s, D minor. It starts with the click on the welcome page (or before it where the browser allows sound), steps back while he talks, and is silent in the game, on the payment page, in another tab and when his voice is muted ---------- */
  var bed = null, LOOP = 45.7143; if (music) setTimeout(function () { snd.load('night'); }, 3000);   // after his first lines, so it never makes him wait
  setInterval(function () {
    var c = document.querySelector('.cfj:not(.cfj-inline)'), m = document.getElementById('hcModal'), busy = document.documentElement.classList.contains('cfv-on') || document.documentElement.classList.contains('hmh-dark') || document.querySelector('.hm') || c && !c.hidden || m && !m.hidden;
    var want = voice && snd.on() && !document.hidden && !busy && music, vol = cur && cur.n ? .18 : .48;
    if (want && !bed) { bed = snd.fx('night', 0, 1, .5); if (!bed) return; bed.s.loop = true; bed.s.loopStart = .5; bed.s.loopEnd = .5 + LOOP; bed.v = 0; log({ bed: 'on' }); }
    if (!bed) return; var g = bed.g.gain, at = bed.g.context.currentTime;
    if (!want) { var b = bed; bed = null; g.setTargetAtTime(0, at, .18); setTimeout(function () { try { b.s.stop(); } catch (e) {} }, 1200); log({ bed: 'off' }); return; }
    if (vol !== bed.v) { g.setTargetAtTime(vol * .5, at, bed.v === 0 ? .9 : vol < bed.v ? .12 : .7); bed.v = vol; }
  }, 200);

  /* ---------- goodbye ---------- */
  function shut() { var c = card; card = null; if (!c) return; c.classList.remove('on'); setTimeout(function () { c.remove(); }, 350); }
  function bye(x) {
    if (door || held || seenBye || cur && cur.id === 'h07' || taken() || Date.now() - born < 3500 || ss('cf-bye') && !NEW) return; seenBye = true; ls('cf-bye', today); ss('cf-bye', '1'); finish(true); ev('leaving'); if (has()) played = true; var id = played ? 'h08' : 'h06';
    card = document.createElement('div'); card.className = 'hl-bye'; card.setAttribute('role', 'note');
    card.innerHTML = '<div class="hl-cat on" aria-hidden="true">' + (window.cfJoin && cfJoin.catSvg ? cfJoin.catSvg.replace(/cfjCat/g, 'hlCat2') : '') + '</div><div class="w"><b><i></i><i></i><i></i>' + (played ? 'free_cat.txt' : 'your_loot.txt') + '</b><button type="button" class="x" aria-label="Close">×</button>' +
      (played ? '<p>name <s>nmap</s></p><p>eats <s>credit cards</s></p><p>price <s>please take him</s></p><a href="join/" data-t="bye_join" data-cfj-reward>Use my 50% first</a>' : '<p>passwords <s>0</s></p><p>secrets <s>0</s></p><p>cat photos <s>0</s></p><small>embarrassing.</small><a href="hackme/" data-t="bye_hack">&gt; steal something</a>') + '</div>';
    document.body.appendChild(card); var w = card.offsetWidth; card.style.left = Math.max(12, Math.min(document.documentElement.clientWidth - w - 12, x - w / 2)) + 'px'; card.offsetWidth; card.classList.add('on');
    var a = card.querySelector('a'); a.addEventListener('click', function (e) { shut(); hush(); if (!played && !(e.metaKey || e.ctrlKey || e.shiftKey || e.altKey)) { e.preventDefault(); go.click(); } }); card.querySelector('.x').addEventListener('click', function () { shut(); hush(); });
    say(id); setTimeout(shut, 14000);
  }
  if (matchMedia('(hover: hover) and (pointer: fine)').matches) document.addEventListener('mouseout', function (e) { if (!e.relatedTarget && e.clientY <= 2) bye(e.clientX); });
  document.addEventListener('visibilitychange', function () {
    if (door) return;   // still at the login
    if (document.hidden) { away = Date.now(); if (!taken()) document.title = 'the cat misses you'; hush(); return; }
    document.title = old; if (!away || taken() || Date.now() - born < 3000) return; var long = Date.now() - away > 4000 && Date.now() - (+ss('cf-back') || 0) > 20000; away = 0; if (long) { shut(); back('tab'); } else if (!over) back('blink');
  });
  window.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !door) { hush(); shut(); finish(true); } });

  /* any click on something real ends the show. Clicking his voice button doesn't. */
  document.addEventListener('click', function (e) { var a = e.target.closest && e.target.closest('a, button'); if (!a || a.classList.contains('hl-voice') || a.closest('.hl-bye') || a.closest('.dr-stop, .gt')) return; if (/^#./.test(a.getAttribute('href') || '')) guide = false; finish(true); hush(); shut(); }, true);
  window.addEventListener('scroll', function () { moved = Date.now(); if (!held && !scr && (!over || self || guide) && past()) scrolled(); }, { passive: true });
  if (voice) wake();
  ['pointerdown', 'pointerup', 'click', 'keydown'].forEach(function (n) { window.addEventListener(n, touch, true); });
  if (!(window.cfGate && cfGate.on)) over = true;   // no door this time (seen this week, a link to a section, another page of the site): then he only answers
  /* home again from another page of the site: a short hello, at most once a minute. The browser's own back button brings the page back as it was */
  var again = false; try { again = performance.getEntriesByType('navigation')[0].type === 'back_forward'; } catch (e) {}
  if (over && here && !location.hash && (again || document.referrer.indexOf(location.origin) === 0) && Date.now() - (+ss('cf-back') || 0) > 60000) setTimeout(function () { back('page'); }, 1200);
  window.addEventListener('pageshow', function (e) { if (e.persisted) back('page'); });
  window.cfHello = { held: function () { return held; }, quit: function () { finish(true); }, freed: function () { held = false; }, bye: bye, say: say, hush: hush, busy: function () { return !!cur || taken(); }, heard: function () { return voice && snd.on(); }, line: function (id) { var n = L[id].split(' ').length; return { text: L[id], time: TM[id] && TM[id].length === n + 1 ? TM[id] : L[id].split(' ').concat('').map(function (w, i) { return i * (L[id].length * .06 + .5) / n; }) }; } };
})();
