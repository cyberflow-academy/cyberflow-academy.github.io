/* NIGHTOWL WORLD: the ASCII owl, the neon city and Nmap the cat. Everything is drawn here, no images. */
(function () {
  'use strict';
  var REDUCE = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  function rng(s) { return function () { s |= 0; s = s + 0x6D2B79F5 | 0; var t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

  /* ---------- the owl: one function decides what character sits in each cell ---------- */
  var RAMP = ' .:-=+*#%@';
  function owlCell(x, y, o) {   // x -1.3..1.3, y -1..1.15
    var ax = Math.abs(x), s = x < 0 ? -1 : 1, look = o.look || [0, 0], open = o.open === undefined ? 1 : o.open;
    var ex = ax - .43, ey = y + .1, r = Math.sqrt(ex * ex + ey * ey);
    if (r < .385) {
      if (r > .325) return ['@', 3];
      if (Math.abs(ey) > .33 * open) return [ey < 0 ? '=' : '-', 1];
      var px = x - s * .43 - look[0] * .13, py = ey - look[1] * .1, p = Math.sqrt(px * px + py * py);
      if (Math.abs(px + .05) < .035 && Math.abs(py + .06) < .045) return ['@', 4];
      if (p < .125) return [' ', 0];
      if (p < .165) return ['#', 2];
      return [r > .27 ? '%' : p > .24 ? '+' : '*', 2];
    }
    if (o.eyes) return [' ', 0];
    if (ax < .13 && y > .1 && y < .1 + (.13 - ax) * 2.6) return [y < .2 ? '#' : 'V', 2];
    var brow = -.62 + (0.9 - ax) * .28; if (ax > .05 && ax < .98 && y > brow - .32 * ax && y < brow - .32 * ax + .12) return ['#', 3];
    var tuft = ax > .5 && ax < .98 && y < -.5 && y > -1 + Math.abs(ax - .84) * 2.3;
    var head = Math.pow(ax / 1.06, 2.6) + Math.pow(Math.abs(y + .02) / .82, 2.6);
    var body = y > .45 && Math.pow(ax / 1.0, 2.4) + Math.pow(Math.max(0, y - .3) / 1.0, 4) < 1;
    if (!(tuft || head < 1 || body)) return [' ', 0];
    if (y > .5) { var row = Math.floor(y * 11), col = Math.floor((ax + (row % 2) * .06) * 9); return [(row + col) % 2 ? 'v' : ' ', 1]; }
    var l = .22 + .3 * (1 - Math.min(1, r / .75)) + (head > .8 ? .22 : 0) + (o.noise ? o.noise() * .16 : 0);
    return [RAMP[Math.max(1, Math.min(9, Math.round(l * 9)))], head > .8 ? 1 : 1];
  }
  var COL = ['', '#4f86b8', '#ffc24b', '#a9ddff', '#ffffff'];
  function drawOwl(c, bx, by, bw, bh, o) {
    o = o || {}; var cols = o.cols || 58, cw = bw / cols, chh = cw * 1.9, rows = Math.floor(bh / chh), pal = o.pal || COL, g = o.grow === undefined ? 1 : o.grow;
    c.font = '700 ' + (cw * 1.62).toFixed(2) + 'px "JetBrains Mono", Consolas, monospace'; c.textBaseline = 'top'; c.textAlign = 'left';
    var byc = { 1: [], 2: [], 3: [], 4: [] }, asp = (rows * chh) / bw, H = 2.62 * asp;
    for (var j = 0; j < rows; j++) for (var i = 0; i < cols; i++) {
      var x = (i + .5) / cols * 2.62 - 1.31, y = ((j + .5) / rows - .5) * H + .06, k = owlCell(x, y, o); if (!k[1]) continue;
      if (g < 1 && ((i * 73 + j * 151) % 97) / 97 > g) { if (Math.random() > .985) byc[1].push([i, j, RAMP[1 + Math.random() * 9 | 0]]); continue; }
      byc[k[1]].push([i, j, k[0]]);
    }
    for (var n = 1; n < 5; n++) { c.fillStyle = pal[n]; for (var q = 0; q < byc[n].length; q++) { var t = byc[n][q]; c.fillText(t[2], bx + t[0] * cw, by + t[1] * chh); } }
  }
  /* a living owl on its own canvas: looks at the pointer, blinks, builds itself out of noise */
  function Owl(cv, o) {
    o = o || {}; var c = cv.getContext('2d'), look = [0, 0], want = [0, 0], blink = 0, next = 1800, t0 = performance.now(), raf = 0, me = { grow: o.grow === undefined ? 0 : o.grow, target: 1, lean: 0, stop: function () { cancelAnimationFrame(raf); removeEventListener('pointermove', mv); } };
    function mv(e) { var r = cv.getBoundingClientRect(); want = [Math.max(-1, Math.min(1, (e.clientX - r.left - r.width / 2) / (r.width * .5))), Math.max(-1, Math.min(1, (e.clientY - r.top - r.height * .45) / (r.height * .5)))]; }
    addEventListener('pointermove', mv, { passive: true });
    var last = 0;
    (function f(t) {
      raf = requestAnimationFrame(f); if (t - last < 40) return; last = t; var d = Math.min(2, devicePixelRatio || 1), W = cv.clientWidth * d | 0, H = cv.clientHeight * d | 0; if (!W || !H) return; if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
      look[0] += (want[0] - look[0]) * .16; look[1] += (want[1] - look[1]) * .16; me.grow += (me.target - me.grow) * .07; if (me.grow > .985) me.grow = 1;
      var a = t - t0; if (a > next) { blink = 1; next = a + 2200 + Math.random() * 3600; } blink = Math.max(0, blink - .16);
      var op = me.shut ? 0.02 : 1 - Math.sin(Math.min(1, blink) * Math.PI) * .98; c.clearRect(0, 0, W, H);
      var w = Math.min(W, H * 1.06) * (1 + me.lean * .5), h2 = w * 1.0;
      drawOwl(c, (W - w) / 2, (H - h2) / 2, w, h2, { cols: o.cols || 58, look: look, open: op, eyes: o.eyes, noise: REDUCE ? null : Math.random, grow: me.grow });
    })(t0);
    return me;
  }

  /* ---------- the city ---------- */
  /* the billboards: ASCII memes. [frames, ms per frame, colour, caption(s)] */
  var ADS = [
    { f: ['(•_•)', '( •_•)>⌐■-■', '(⌐■_■)', '(⌐■_■)'], ms: 1100, col: '#7dcfff', cap: ['...', '...', 'i\'m in', 'i\'m in'] },
    { f: [' /\\_/\\ \n( o.o )\n > ^ < ', ' /\\_/\\ \n( o.o )\n > ^ < ', ' /\\_/\\ \n( -.- )\n > ^ < '], ms: 900, col: '#c78bff', cap: ['i saw your', 'search history', 'all of it'] },
    { f: ['(°-°) ┬─┬', '(°□°) ┬─┬', '(╯°□°)╯ ┻━┻', '(╯°□°)╯ ┻━┻'], ms: 900, col: '#ff5d73', cap: ['it compiled', 'on the first try', 'WHY', 'WHY'] },
    { f: ['   (  )  (  \n  )  /\\_/\\ )\n (  ( o.o ) \n_)__(_u_)c[]', '  (  )  (   \n (  /\\_/\\  (\n  ) ( o.o ) \n_(__(_u_)c[]'], ms: 420, col: '#ffb454', cap: ['this is fine'] },
    { f: ['¯\\_(ツ)_/¯'], ms: 999, col: '#5ee6b5', cap: ['works on', 'my machine'], cm: 1500 },
    { f: ['[#######.] 97%', '[#######:] 97%'], ms: 600, col: '#ff7ac6', cap: ['almost done', 'since 2019'], cm: 2100 },
    { f: ['^__^        \n(oo)\\______ \n(__)\\      )\\\n    ||---w| \n    ||   || ', '^__^        \n(--)\\______ \n(__)\\      )/\n    ||---w| \n    ||   || '], ms: 1300, col: '#7aa2f7', cap: ['sudo moo'] },
    { f: ['(>^_^)>', '<(^_^<)', '(>^_^)>', '<(^_^)>'], ms: 430, col: '#ffd23f', cap: ['FREE WIFI', 'it\'s a trap'], cm: 1900 }];
  function City(cv, o) {
    o = o || {}; var c = cv.getContext('2d'), R, W, H, d, back, boards = [], drops = [], cars = [], raf = 0, t0 = performance.now(), me = { owls: 0, dim: o.dim || 0, boards: boards };
    function lay() {
      d = Math.min(1.5, devicePixelRatio || 1); W = cv.width = Math.max(2, cv.clientWidth * d | 0); H = cv.height = Math.max(2, cv.clientHeight * d | 0); R = rng(o.seed || 77); boards.length = 0;
      back = document.createElement('canvas'); back.width = W; back.height = H; var b = back.getContext('2d'), g = b.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, '#05060d'); g.addColorStop(.42, '#0d1024'); g.addColorStop(.72, '#2a1840'); g.addColorStop(.9, '#5b2350'); g.addColorStop(1, '#170d22'); b.fillStyle = g; b.fillRect(0, 0, W, H);
      var port = H > W, u = port ? W / 7 : W / 15;
      [[.40, '#141832', .55, .16, 1.0], [.54, '#0e1126', .75, .28, 1.25], [.72, '#080a16', 1, .5, 1.75]].forEach(function (L, li) {
        var x = -u * R(); while (x < W) {
          var bw = u * (.62 + R() * .8) * L[4], top = H * (L[0] - .22 + R() * .3 - (li === 0 ? .1 : 0)), bh = H - top; if (li === 2 && Math.abs(x + bw / 2 - W / 2) < W * .2) top = Math.max(top, H * .68);
          var bg = b.createLinearGradient(0, top, 0, H); bg.addColorStop(0, L[1]); bg.addColorStop(1, li === 2 ? '#0b0a18' : '#24183a'); b.fillStyle = bg; b.fillRect(x, top, bw, bh);
          if (R() > .5) { b.fillRect(x + bw * .45, top - u * .5 * R(), Math.max(1, u * .02), u * .5); }
          var s = u * .075 * L[4], gx = s * 1.75, gy = s * 2.1; for (var wy = top + s * 2; wy < H * .97; wy += gy) for (var wx = x + s; wx < x + bw - s; wx += gx) if (R() < L[3] * .42) { b.globalAlpha = (.18 + R() * .6) * L[2]; b.fillStyle = R() < .68 ? '#ffce8a' : R() < .5 ? '#8fd3ff' : '#ff8ab0'; b.fillRect(wx, wy, s * .8, s * 1.05); } b.globalAlpha = 1;
          if (R() < .3) { b.fillStyle = ['#ff4d7d', '#53c8ff', '#b07cff'][R() * 3 | 0]; b.globalAlpha = .8; b.fillRect(x + (R() < .5 ? 0 : bw - s * .3), top, s * .3, bh * .5); b.globalAlpha = .1; b.fillRect(x - s * 2, top, bw + s * 4, bh * .5); b.globalAlpha = 1; }
          x += bw + u * .04 * (R() > .7 ? 5 : 1);
        }
        var hz = b.createLinearGradient(0, H * .5, 0, H); hz.addColorStop(0, 'rgba(90,50,120,0)'); hz.addColorStop(1, li === 2 ? 'rgba(10,8,20,.5)' : 'rgba(140,60,120,.26)'); b.fillStyle = hz; b.fillRect(0, H * .5, W, H * .5);
      });
      (port ? [[.5, .25, .62], [.2, .52, .3], [.79, .5, .32], [.25, .74, .34], [.76, .72, .36]] : [[.5, .32, .25], [.13, .3, .19], [.87, .28, .19], [.34, .62, .13], [.66, .6, .13], [.115, .7, .165], [.885, .69, .165]]).forEach(function (p, i) { var bw = W * p[2]; boards.push({ x: W * p[0] - bw / 2, y: H * p[1] - bw * .47, w: bw, h: bw * .94, ad: ADS[i % ADS.length], big: i === 0 }); }); if (o.open) boards.splice(0, 1);
      boards.forEach(function (p) { b.fillStyle = '#05060c'; b.fillRect(p.x - 4 * d, p.y - 4 * d, p.w + 8 * d, p.h + 8 * d); b.fillRect(p.x + p.w * .2, p.y + p.h, 5 * d, H); b.fillRect(p.x + p.w * .8 - 5 * d, p.y + p.h, 5 * d, H); });
      drops = []; for (var i = 0; i < (REDUCE ? 0 : Math.min(330, W * H / 5200)); i++) drops.push([Math.random() * W * 1.1, Math.random() * H, .5 + Math.random()]);
      cars = []; for (i = 0; i < 9; i++) cars.push([Math.random(), .44 + R() * .3, (R() < .5 ? -1 : 1) * (.018 + R() * .04), R() < .5 ? '#ff5d73' : '#fff3cf']);
    }
    function board(p, i, t) {
      var on = i < me.owls, k = on ? Math.min(1, (t - (p.since || (p.since = t))) / 620) : 0; if (!on) p.since = 0;
      c.save(); c.beginPath(); c.rect(p.x, p.y, p.w, p.h); c.clip(); c.fillStyle = on ? '#04070f' : '#0a0b16'; c.fillRect(p.x, p.y, p.w, p.h);
      if (k < .5) { var a = p.ad, fl = on ? Math.random() : Math.sin(t / 900 + i * 2) > .985 ? .5 : 1, tt = REDUCE ? 1e7 : t + i * 700, L = a.f[(tt / a.ms | 0) % a.f.length].split('\n'), cap = a.cap[(tt / (a.cm || a.ms) | 0) % a.cap.length], n = 1, lg = 6; a.f.forEach(function (x) { x.split('\n').forEach(function (y) { n = Math.max(n, y.length); }); }); a.cap.forEach(function (x) { lg = Math.max(lg, x.length); });
        c.globalAlpha = .13 * fl; c.fillStyle = a.col; c.fillRect(p.x, p.y, p.w, p.h); c.globalAlpha = fl; c.textBaseline = 'middle'; c.shadowColor = a.col; c.shadowBlur = 9 * d;
        var fs = Math.min(p.w * .88 / (n * .602), p.h * .5 / (L.length * 1.12)), y0 = p.y + p.h * .42 - (L.length - 1) * fs * .56; c.font = '800 ' + fs + 'px "JetBrains Mono", Consolas, monospace'; if (L.length < 2) { var mw = 1; a.f.forEach(function (x) { mw = Math.max(mw, c.measureText(x).width); }); if (mw > p.w * .88) c.font = '800 ' + fs * p.w * .88 / mw + 'px "JetBrains Mono", Consolas, monospace'; } c.textAlign = L.length > 1 ? 'left' : 'center'; L.forEach(function (x, q) { c.fillText(x, L.length > 1 ? p.x + (p.w - n * fs * .6) / 2 : p.x + p.w / 2, y0 + q * fs * 1.12); });
        c.shadowBlur = 0; c.textAlign = 'center'; c.fillStyle = '#fff'; c.font = '800 ' + Math.min(p.h * .13, p.w * .86 / (lg * .56)) + 'px Gilroy, sans-serif'; c.fillText(cap, p.x + p.w / 2, p.y + p.h * .84); c.globalAlpha = 1; }
      else { var bl = Math.sin(t / 2600 + i) > .992 ? .05 : 1; drawOwl(c, p.x + p.w * .05, p.y + p.h * .02, p.w * .9, p.h * .98, { cols: p.big ? 46 : 27, look: [Math.sin(t / 1700) * .8, 0.1], open: bl, grow: (k - .5) * 2 }); }
      if (on && k < 1 || Math.random() > .995) { for (var q = 0; q < 5; q++) { c.fillStyle = 'rgba(160,220,255,.25)'; c.fillRect(p.x, p.y + Math.random() * p.h, p.w, 3 * d); } }
      c.fillStyle = 'rgba(0,0,0,.2)'; for (var y = p.y; y < p.y + p.h; y += 3 * d) c.fillRect(p.x, y, p.w, d); c.restore();
      var gl = c.createRadialGradient(p.x + p.w / 2, p.y + p.h / 2, p.w * .3, p.x + p.w / 2, p.y + p.h / 2, p.w * 1.05); gl.addColorStop(0, on ? 'rgba(90,180,255,.2)' : hex(p.ad.col, .13)); gl.addColorStop(1, 'rgba(0,0,0,0)'); c.globalCompositeOperation = 'lighter'; c.fillStyle = gl; c.fillRect(p.x - p.w, p.y - p.h, p.w * 3, p.h * 3); c.globalCompositeOperation = 'source-over';
    }
    function hex(h, a) { return 'rgba(' + parseInt(h.slice(1, 3), 16) + ',' + parseInt(h.slice(3, 5), 16) + ',' + parseInt(h.slice(5), 16) + ',' + a + ')'; }
    var last = 0;
    function f(t) {
      raf = requestAnimationFrame(f); if (me.pause || t - last < 38 || !cv.clientWidth) return; last = t; if (Math.abs(cv.clientWidth * d - W) > 2 || Math.abs(cv.clientHeight * d - H) > 2) lay();
      c.drawImage(back, 0, 0); cars.forEach(function (k) { k[0] = (k[0] + k[2] * .04 + 1) % 1; c.fillStyle = k[3]; c.globalAlpha = .85; c.fillRect(k[0] * W, k[1] * H, 3.4 * d, 1.7 * d); c.globalAlpha = .18; c.fillRect(k[0] * W - k[2] * 480 * d, k[1] * H, Math.abs(k[2]) * 480 * d, 1.5 * d); c.globalAlpha = 1; });
      for (var i = boards.length - 1; i >= 0; i--) board(boards[i], i, t);
      c.strokeStyle = 'rgba(170,200,255,.2)'; c.lineWidth = d; c.beginPath(); drops.forEach(function (p) { p[1] += 21 * d * p[2]; p[0] -= 3 * d * p[2]; if (p[1] > H) { p[1] = -20; p[0] = Math.random() * W * 1.1; } c.moveTo(p[0], p[1]); c.lineTo(p[0] - 2.4 * d * p[2], p[1] + 16 * d * p[2]); }); c.stroke();
      if (me.dim) { c.fillStyle = 'rgba(5,6,13,' + me.dim + ')'; c.fillRect(0, 0, W, H); }
    }
    d = 1; lay(); raf = requestAnimationFrame(f); me.stop = function () { cancelAnimationFrame(raf); }; return me;
  }

  /* ---------- Nmap, the help system. He never says anything, he just walks to the thing that matters. ---------- */
  var CAT = '<svg viewBox="0 0 120 80" aria-hidden="true"><path class="tl" d="M22 44C6 42 4 24 12 14" fill="none" stroke="#11131c" stroke-width="7" stroke-linecap="round"/><g class="lg" stroke="#11131c" stroke-width="8" stroke-linecap="round"><path class="l1" d="M34 52v20"/><path class="l2" d="M43 52v20"/><path class="l2 pw" d="M72 52v20"/><path class="l1" d="M81 50v22"/></g><path d="M20 46c0-14 16-19 34-18 20 0 34 3 34 18 0 11-10 15-34 15S20 58 20 46z" fill="#11131c"/><path d="M77 33 80 10l11 9h8l11-9 1 23c0 11-8 17-17 17S77 44 77 33z" fill="#11131c"/><ellipse cx="88" cy="31" rx="4" ry="5" fill="#ffd36a"/><ellipse cx="102" cy="31" rx="4" ry="5" fill="#ffd36a"/><path d="M88 27v8M102 27v8" stroke="#11131c" stroke-width="2"/><path d="M95 38l-2-2h4z" fill="#e88"/><path d="M20 46c0-14 16-19 34-18 9 0 17 .6 23 3" fill="none" stroke="#5d7bb0" stroke-width="1.6" opacity=".8"/></svg>';
  function cat(host, target, o) {   // walks in from the left, stops at target, taps it, then calls o.tap
    o = o || {}; if (!target || !host) return; var old = host.querySelector('.nm-cat'); if (old) old.remove(); var h = host.getBoundingClientRect(), r = target.getBoundingClientRect(), n = document.createElement('div'), w = Math.min(120, h.width * .2); n.className = 'nm-cat walk'; n.innerHTML = CAT; n.style.width = w + 'px';
    var x = Math.max(4, Math.min(h.width - w - 4, r.left - h.left + (o.dx || 0) + Math.min(r.width, o.max || 1e4) * (o.at === undefined ? .5 : o.at) - w * .74)), y = r.top - h.top - w * .665 + (o.dy || 0); n.style.top = y + 'px'; n.style.transform = 'translateX(' + (-w - 20) + 'px)'; host.appendChild(n); var ms = Math.max(1100, (x + w) * 3.4);
    n.offsetWidth; n.style.transition = 'transform ' + ms + 'ms linear'; n.style.transform = 'translateX(' + x + 'px)';
    setTimeout(function () { if (!n.isConnected) return; n.classList.remove('walk'); n.classList.add('tap'); setTimeout(function () { if (o.tap) o.tap(); }, 700); }, ms);
    setTimeout(function () { if (!n.isConnected) return; n.classList.remove('tap'); n.classList.add('walk'); n.style.transition = 'transform ' + 2600 + 'ms linear, opacity .5s 2.2s'; n.style.transform = 'translateX(' + (h.width + 20) + 'px)'; n.style.opacity = 0; setTimeout(function () { n.remove(); }, 2800); }, ms + (o.stay || 2600));
  }
  /* psychological help, in three steps: it moves, then it glitches, then the cat shows up. Any real try starts the clock again. */
  function nudges(list) { var ids = [], off = false, me = { again: function () { ids.forEach(clearTimeout); ids = off ? [] : list.map(function (n) { return setTimeout(function () { if (!off) n[1](); }, n[0] / (window.NM_FAST || 1)); }); }, stop: function () { off = true; ids.forEach(clearTimeout); } }; me.again(); return me; }
  function jig(e) { if (!e) return; e.classList.remove('nm-jig'); void e.offsetWidth; e.classList.add('nm-jig'); }
  window.World = { drawOwl: drawOwl, Owl: Owl, City: City, cat: cat, nudges: nudges, jig: jig, REDUCE: REDUCE };
})();
