/* The front door (2026-12-29, creator: "this is it exactly"): no browser plays sound before a click, so the site opens with one click people WANT to make. One flat dark page, one red, thin lines: CYBER, a hooded man in dots, FLOW. The button is the only solid thing on it. The click fills the screen with lines, they fall apart, the homepage is behind them and he talks (js/hello.js).
   Rules from the creator: everything in the centre, one obvious thing to click, nothing that glows (it hurt his eyes), nobody may be confused or leave here. Never "log in", never a password field. Any click works, a scroll shakes the button, and after 15 s without a click it opens by itself, quietly.
   (Rejected the same day: a hooded man made of characters, his open laptop, "part 2" of a video, a phone call, an old pixel computer with "This website is locked", a plain black lock screen, big pixel letters with dithered squares in gold and in red and blue, letters of Japanese characters over falling code, his wallpaper behind it. "Sometimes simplicity is key.")
   Loaded right after <body>, not deferred, so the homepage never flashes first. Shown once a week, only to people who land on the homepage: not after another page of the site, not with a #link, not to members with a reward, not to search engines.
   Local preview: ?new = always, ?nogate = never. */
(function () {
  'use strict';
  var Q = location.search, DEV = /^(localhost|127\.0\.0\.1)$/.test(location.hostname), NEW = DEV && /[?&](new|played)\b/.test(Q), ls = function (k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) {} return null; };
  var G = window.cfGate = { on: false, open: null };
  var again = false; try { again = performance.getEntriesByType('navigation')[0].type === 'back_forward'; } catch (e) {}
  if (DEV && /[?&]nogate\b/.test(Q) || /bot|crawl|spider|slurp|lighthouse|facebookexternalhit|preview/i.test(navigator.userAgent) || again || /[?&]cfj=/.test(Q) || !NEW && (Date.now() - (+ls('cf-gate') || 0) < 7 * 864e5 || Date.now() - (+ls('cf-reward') || 0) < 7 * 864e5 || location.hash && location.hash !== '#top' || document.referrer.indexOf(location.origin + '/') === 0)) return;
  G.on = true; var CALM = matchMedia('(prefers-reduced-motion: reduce)').matches, root = document.documentElement, done = false;
  var g = document.createElement('div'); g.className = 'gt'; g.tabIndex = -1; g.setAttribute('role', 'dialog'); g.setAttribute('aria-modal', 'true'); g.setAttribute('aria-label', 'CyberFlow');
  var TAP = matchMedia('(hover: none)').matches;
  g.innerHTML = '<div class="gt-c"><p class="gt-p">From YouTube? You\'re in the right place.</p><canvas class="gt-l" role="img" aria-label="CyberFlow"></canvas><h2>The best hacking community on the internet</h2>' +
    '<button type="button" class="gt-y" data-t="gate_in"><i aria-hidden="true"><b>&gt;</b><b>&gt;</b><b>&gt;</b></i><span>' + (TAP ? 'Tap' : 'Click') + ' to enter</span><i aria-hidden="true"><b>&lt;</b><b>&lt;</b><b>&lt;</b></i></button><p class="gt-s">12&nbsp;courses, 87&nbsp;labs, 464&nbsp;lessons</p></div>';
  document.body.appendChild(g); root.classList.add('gt-on'); try { g.focus({ preventScroll: true }); } catch (e) {}
  var $ = function (q) { return g.querySelector(q); }, yes = $('.gt-y');

  /* ---------- the drawing: every line is a / or a _, the man is made of dots. Drawn, not typed, so it looks the same on every phone ---------- */
  var A = { C: ['####', '#...', '#...', '#...', '####'], Y: ['#..#', '#..#', '####', '.##.', '.##.'], B: ['####', '#..#', '###.', '#..#', '####'], E: ['####', '#...', '###.', '#...', '####'], R: ['####', '#..#', '###.', '#..#', '#..#'],
    F: ['#####', '#....', '####.', '#....', '#....'], L: ['#....', '#....', '#....', '#....', '#####'], O: ['#####', '#...#', '#...#', '#...#', '#####'], W: ['#...#', '#...#', '#.#.#', '#.#.#', '#####'] }, MAN = [
    "                 ..::''::..",
    "               .:'        ':.",
    "             .:'            ':.",
    "            .:                :.",
    "            :      .::::.      :.",
    "           :     :'      ':     :",
    "           :    :          :    :",
    "          ::   ::          ::   ::",
    "          :    :            :    :",
    "          :    :            :    :",
    "          ::   :            :   ::",
    "           :   ::          ::   :",
    "          ::    :          :    ::",
    "         :: :    :        :'   : ::",
    "     ..:'   ':   ':      :'   :'   ':..",
    "   ::        ':    :.  .:    ::        ::",
    "  :'          ':     ''     :'           :",
    " :             ':          :'             :",
    "::               :.      .:               ::",
    ":                 ':.  .:'                 :",
    ":                   '::'                   :",
    ":                                          :"];
  var RED = '#e0393e', SIGN = '/\\_|#$@%&<>*+=', any = function () { return SIGN[Math.random() * SIGN.length | 0]; };
  var logo = $('.gt-l'), lx = logo.getContext('2d'), seg = [], fill = [], dot = [], AW = 0, AH = 0, box = null, mouse = null, dpr = 1, face = null, look = { x: 0, y: 0 }, lid = 1, blink = 2600, no = -9e9, torn = { at: 5200, from: 0, to: 0 }, u = 6, uh = 12, dw = 5, dh = 9;
  /* one word: x, y = where it starts, w = how wide. Both words are 82 signs wide and 10 high. from = the side next to the man, it draws itself from there */
  function word(t, x, y, w, from) {
    u = w / 82; uh = u * 1.95; var x0 = 0, gap = t === 'CYBER' ? 3 : 4, late = function (X) { var k = X / 82; return 180 + (from === 'right' ? 1 - k : k) * 560 + Math.random() * 160; };
    t.split('').forEach(function (k) { var a = A[k], n = a[0].length, on = function (r, c) { return r >= 0 && r < 10 && c >= 0 && c < n && a[r >> 1][c] === '#'; };
      for (var r = -1; r < 10; r++) for (var c = 0; c <= n; c++) { var X = x0 + 9 - r + c * 3;
        if (on(r, c)) fill.push({ x: x + X * u, y: y + r * uh, t: late(X) + 160 });
        if (r >= 0 && on(r, c) !== on(r, c - 1)) seg.push({ x: x + X * u, y: y + r * uh, s: 1, t: late(X) });
        if (c < n && on(r, c) !== on(r + 1, c)) for (var i = 0; i < 3; i++) seg.push({ x: x + (X + i) * u, y: y + r * uh, s: 0, t: late(X + i) }); }
      x0 += n * 3 + gap; });
  }
  function man(x, y, w) { dw = w / 44; dh = dw * 1.72; face = { x: x + 22 * dw, y: y + 9.4 * dh }; MAN.forEach(function (l, r) { for (var c = 0; c < l.length; c++) { var k = l[c], t = 60 + r * 24 + Math.random() * 120; if (k === '.' || k === ':') dot.push({ x: x + (c + .5) * dw, y: y + (r + .76) * dh, r: r, t: t }); if (k === "'" || k === ':') dot.push({ x: x + (c + .5) * dw, y: y + (r + .26) * dh, r: r, t: t }); } }); }
  function size() {
    var W = root.clientWidth || innerWidth, H = innerHeight, m = MAN.length / 44 * 1.72, two = W < 700 && H > W, w, k; seg = []; fill = []; dot = [];
    if (two) { w = Math.min(W * .88, 460, H * .47 / (.58 * m + .238 * 2 + .09)); k = w * .58; AW = w; AH = k * m + w * .566; man((w - k) / 2, 0, k); word('CYBER', 0, k * m + w * .05, w, 'right'); word('FLOW', 0, k * m + w * .328, w, 'left'); }
    else { AW = Math.min(W * .92, 2300, H * .33 / (.2 * m)); k = AW * .2; w = AW * .37; AH = k * m; var y = (AH - w * .238) * .56; word('CYBER', 0, y, w, 'right'); man((AW - k) / 2, 0, k); word('FLOW', AW - w, y, w, 'left'); }
    dpr = Math.min(3, window.devicePixelRatio || 1); logo.width = Math.ceil(AW * dpr); logo.height = Math.ceil((AH + 2) * dpr); logo.style.width = AW + 'px'; logo.style.height = AH + 2 + 'px'; box = null; draw(1e5);
  }
  /* it draws itself from the man outwards, then it rests: only a light walks through it now and then, and it wakes up under the mouse */
  function draw(age) {
    var c = lx, now = CALM ? 1e5 : age, sw = CALM || age < 2200 ? -1e4 : ((age - 2200) % 6500) / 6500 * AW * 3.2 - AW * .2; c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, AW + 2, AH + 4); if (!box) box = logo.getBoundingClientRect(); var mx = mouse ? mouse.x - box.left : -1e4, my = mouse ? mouse.y - box.top : -1e4;
    var hot = function (x, y) { return Math.max(0, 1 - Math.abs(x + y * .5 - sw) / (AW * .05), 1 - Math.hypot(x - mx, y - my) / (AW * .07)); };
    var cell = function (f) { c.moveTo(f.x + u, f.y); c.lineTo(f.x + u * 4 + .3, f.y); c.lineTo(f.x + u * 3 + .3, f.y + uh + .3); c.lineTo(f.x, f.y + uh + .3); c.closePath(); };
    c.fillStyle = RED; c.globalAlpha = .22; c.beginPath(); fill.forEach(function (f) { if (now - f.t >= 260) cell(f); }); c.fill();
    fill.forEach(function (f) { var k = Math.min(1, (now - f.t) / 260), a = k < 1 ? k * .22 : hot(f.x, f.y) * .3; if (a <= .01) return; c.globalAlpha = a; c.beginPath(); cell(f); c.fill(); });
    c.lineWidth = Math.max(1.15, u * .24); c.lineCap = 'butt'; c.font = '700 ' + uh * .8 + 'px "JetBrains Mono",monospace'; c.textAlign = 'center'; c.textBaseline = 'middle';
    if (!CALM && age < 9e4 && age > torn.at) { if (age > torn.at + 230) { torn.at = age + 3800 + Math.random() * 4200; torn.from = Math.random() * AW * .9; torn.to = torn.from + AW * (.05 + Math.random() * .09); } }
    var rip = !CALM && age < 9e4 && age > torn.at && torn.to;
    seg.forEach(function (s) {
      if (rip && s.x > torn.from && s.x < torn.to) { c.fillStyle = Math.random() < .3 ? '#ffb4b1' : RED; c.globalAlpha = 1; if (Math.random() < .75) c.fillText(any(), s.x + u / 2 + (Math.random() - .5) * u * 2, s.y + uh / 2); return; }
      if (now < s.t) { if (now > s.t - 260 && Math.random() < .5) { c.globalAlpha = .6; c.fillText(any(), s.x + u / 2, s.y + uh / 2); } return; }
      c.globalAlpha = 1; c.strokeStyle = hot(s.x, s.y) > .35 ? '#ff9a97' : RED; c.beginPath(); if (s.s) { c.moveTo(s.x + u * .06, s.y + uh * .95); c.lineTo(s.x + u * .94, s.y + uh * .05); } else { c.moveTo(s.x + u * .07, s.y + uh); c.lineTo(s.x + u * .93, s.y + uh); } c.stroke();
    });
    /* he is alive: he breathes, blinks, follows the mouse with his eyes and looks down at the button in between. A scroll instead of a click: he shakes his head */
    var still = CALM || age > 9e4, air = still ? 0 : Math.sin(age / 950) * dw * .42, sh = (age - no) / 620, shake = !still && sh >= 0 && sh < 1 ? Math.sin(sh * Math.PI * 5) * (1 - sh) * dw * 1.9 : 0;
    var d = Math.max(1.3, dw * .3); dot.forEach(function (o) { if (now < o.t) return; var h = o.r < 13; c.globalAlpha = 1; c.fillStyle = hot(o.x, o.y) > .35 ? '#ff9a97' : RED; c.fillRect(o.x - d / 2 + (h ? shake : 0), o.y - d / 2 + (h ? air * .55 : air), d, d); });
    if (now > 950) {
      var gx = 0, gy = 1, beat = age % 7600; if (still) gy = 0; else if (mouse && Date.now() - mouse.t < 2600) { var ax = mx - face.x, ay = my - face.y, al = Math.hypot(ax, ay) || 1, near = Math.min(1, al / (dw * 14)); gx = ax / al * near; gy = ay / al * near; } else if (beat > 5200) { gx = beat < 6400 ? -.95 : .95; gy = .1; } else if (beat < 1500) gy = 0;
      look.x += (gx - look.x) * .28; look.y += (gy - look.y) * .28; if (!still && age > blink) { if (age > blink + 150) blink = age + 1800 + Math.random() * 3600; lid = .12; } else lid += (1 - lid) * .5;
      var k = d * 1.35, st = Math.max(k * 1.25, dw * .85); c.fillStyle = '#ffb4b1'; c.globalAlpha = Math.min(1, (now - 950) / 300); [-1, 1].forEach(function (side) { for (var q = -1; q <= 1; q++) for (var v = 0; v < 2; v++) { if (v && lid < .6) continue; c.fillRect(face.x + side * dw * 3.5 + look.x * dw * 1.5 + q * st - k / 2 + shake, face.y + look.y * dh * .95 + (v ? st : lid < .6 ? st / 2 : 0) + air * .55 - k / 2, k, k); } });
    } c.globalAlpha = 1;
  }
  size(); addEventListener('resize', size); g.addEventListener('pointermove', function (e) { if (!CALM && e.pointerType !== 'touch') mouse = { x: e.clientX, y: e.clientY, t: Date.now() }; }); root.addEventListener('mouseleave', function () { mouse = null; }); g.classList.add('lit'); try { document.fonts.ready.then(function () { box = null; }); } catch (e) {}
  var last = 0, t0 = performance.now(); if (!CALM) requestAnimationFrame(function fr(t) { if (!g.isConnected) { removeEventListener('resize', size); return; } requestAnimationFrame(fr); if (t - last < 45) return; last = t; draw(t - t0); });

  /* ---------- the click: lines run out of the button until the screen is full ---------- */
  var bg = null, bx = null, p = 18, nx = 0, ny = 0, wave = null, seen = [];
  function flood() { p = innerWidth < 700 ? 15 : Math.max(17, Math.min(28, Math.round(innerWidth / 80))); nx = Math.ceil(innerWidth / p); ny = Math.ceil(innerHeight / p); var d = Math.min(2, window.devicePixelRatio || 1); bg = document.createElement('canvas'); bg.className = 'gt-bg'; bg.width = nx * p * d; bg.height = ny * p * d; bg.style.width = nx * p + 'px'; bg.style.height = ny * p + 'px'; bx = bg.getContext('2d'); bx.setTransform(d, 0, 0, d, 0, 0); bx.font = '700 ' + p * .86 + 'px "JetBrains Mono",monospace'; bx.textAlign = 'center'; bx.textBaseline = 'middle'; g.appendChild(bg); }
  function spread() { for (var y = 0; y < ny; y++) for (var x = 0; x < nx; x++) { var i = y * nx + x, e = wave.r - Math.hypot((x + .5) * p - wave.x, (y + .5) * p - wave.y); if (e <= 0 || seen[i] === 2) continue; var edge = e < p * 2.5; if (!edge) seen[i] = 2; bx.fillStyle = '#111'; bx.fillRect(x * p, y * p, p, p); bx.fillStyle = edge ? '#f0eeea' : RED; bx.globalAlpha = edge ? 1 : .35 + Math.random() * .65; bx.fillText(Math.random() < .7 ? '/' : any(), (x + .5) * p, (y + .54) * p); bx.globalAlpha = 1; } }

  /* ---------- in ---------- */
  function enter(e) {
    if (e) e.preventDefault(); if (done) return; done = true; G.went = e ? 'click' : 'self'; clearTimeout(idle); ls('cf-gate', String(Date.now())); g.classList.add('in');
    var opened = false, cb = null, ready = false, full = false, open = function () { if (opened || !ready || !full) return; opened = true; reveal(cb); };
    if (G.open && e) G.open(function (f) { cb = f || null; ready = true; open(); }); else if (e) (function wait(t) { if (G.open) return G.open(function (f) { cb = f || null; ready = true; open(); }); if (t > 4000) { ready = true; return open(); } setTimeout(function () { wait(t + 40); }, 40); })(0); else { if (G.skip) G.skip(); ready = true; }   // js/hello.js switches the sound on inside this very click
    yes.classList.add('down'); (function hit(n) { var s = window.cfDirect && cfDirect.snd; if (s && s.on()) { s.fx('in', 1.1); return; } if (n < 6) setTimeout(function () { hit(n + 1); }, 30); })(0); if (CALM) { full = true; return open(); }
    flood(); var b = yes.getBoundingClientRect(), s = performance.now(), far = Math.hypot(innerWidth, innerHeight); wave = { x: b.left + b.width / 2, y: b.top + b.height / 2, r: 0 };
    (function grow() { var k = (performance.now() - s) / 640; wave.r = Math.pow(k, 1.7) * far + (k >= 1 ? p * 4 : 0); spread(); if (k < 1) return setTimeout(grow, 16); full = true; open(); })();
  }
  /* the screen is full of code, then it falls apart, piece by piece, and the homepage is behind it */
  function reveal(cb) {
    var end = function () { root.classList.remove('gt-on'); g.remove(); }; if (CALM) { g.classList.add('out'); setTimeout(end, 420); if (cb) cb(); return; }
    var cv = document.createElement('canvas'), c = cv.getContext('2d'), z = bg.width / (nx * p), m = p * 2, mx = Math.ceil(nx / 2), my = Math.ceil(ny / 2), L = []; cv.className = 'gt-px'; cv.width = bg.width; cv.height = bg.height; cv.style.width = bg.style.width; cv.style.height = bg.style.height; c.drawImage(bg, 0, 0);
    for (var y = 0; y < my; y++) for (var x = 0; x < mx; x++) L.push([Math.hypot((x - mx / 2) / mx, (y - my / 2) / my) * .75 + Math.random() * .5, x, y]); L.sort(function (a, b) { return a[0] - b[0]; });
    document.body.appendChild(cv); end(); if (cb) cb(); var t = performance.now(), i = 0; (function fr(now) { var to = Math.min(L.length, Math.floor(L.length * Math.pow(Math.max(0, now - t) / 520, 1.3))); for (; i < to; i++) c.clearRect(Math.floor(L[i][1] * m * z), Math.floor(L[i][2] * m * z), Math.ceil(m * z), Math.ceil(m * z)); if (i < L.length) requestAnimationFrame(fr); else cv.remove(); })(t);
  }
  /* they do nothing: nobody gets stuck here, it opens without the show (the browser would keep him silent anyway) */
  var idle = 0, left = 15; (function count() { idle = setTimeout(function () { if (done) return; if (!document.hidden) left--; if (left > 0) return count(); enter(null); }, 1000); })();
  var wig = 0; function wiggle() { left = Math.max(left, 6); if (done || Date.now() - wig < 900) return; wig = Date.now(); no = performance.now() - t0; yes.classList.remove('hey'); yes.offsetWidth; yes.classList.add('hey'); }
  g.addEventListener('click', enter);
  window.addEventListener('keydown', function (e) {
    if (!g.isConnected) return; if (e.key === 'Tab') { e.preventDefault(); yes.focus(); return; } if (/^(Enter| )$/.test(e.key)) { if (e.repeat) return e.preventDefault(); enter(e); return; }
    if (/^(Arrow(Up|Down)|Page(Up|Down)|Home|End|Escape)$/.test(e.key)) { e.preventDefault(); wiggle(); }
  }, true);
  ['wheel', 'touchmove'].forEach(function (n) { g.addEventListener(n, function (e) { if (e.ctrlKey || e.touches && e.touches.length > 1) return; if (e.cancelable) e.preventDefault(); wiggle(); }, { passive: false }); });
})();
