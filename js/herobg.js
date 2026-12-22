/* ============================================================
   Hero background options for the creator to pick from (2026-12-22, PREVIEW ONLY).
   ?bg=a  his real hacking: a muted, darkened montage of lesson moments (assets/hero/hack-bg.mp4, 1.3 MB)
   ?bg=b  his Tokyo Night desktop: the wallpaper, dimmed, with one frosted terminal faintly typing behind the headline
   ?bg=c  a slow-drifting wall of real lesson thumbnails, dimmed and tilted
   ?bg=d  quiet but alive: a dot-grid spotlight that follows the cursor, a yellow/red aurora at the top edges,
          a frosted-glass CyberFlow mark that tilts toward the cursor, and a giant faint wordmark sliding behind it
   ?bg=e  everything points to the button: a faint field of short dashes that all aim at HACK SOMETHING (the top-right corner
          aims at Join the family), a slow yellow pulse running inward along them, and the cursor lighting the way
   No parameter = today's hero, untouched. Phones and reduced-motion visitors get a still version of each.
   Look only: the terminal in B is fake text, nothing here connects anywhere.
   ============================================================ */
(function () {
  var v = (new URLSearchParams(location.search).get('bg') || '').toLowerCase();
  if (!/^[abcde]$/.test(v)) return;
  var hero = document.querySelector('.hero'); if (!hero) return;
  var RM = matchMedia('(prefers-reduced-motion: reduce)').matches,
      SMALL = matchMedia('(max-width: 760px)').matches,
      SAVE = !!(navigator.connection && navigator.connection.saveData);
  document.documentElement.setAttribute('data-herobg', v);
  var bg = document.createElement('div'); bg.className = 'hbg hbg-' + v; bg.setAttribute('aria-hidden', 'true');
  hero.insertBefore(bg, hero.firstChild);
  function el(tag, cls, parent) { var e = document.createElement(tag); if (cls) e.className = cls; if (parent) parent.appendChild(e); return e; }
  function onScreen(node, fn) {   /* pause work while the hero is scrolled away */
    if (!('IntersectionObserver' in window)) return fn(true);
    new IntersectionObserver(function (es) { fn(es[es.length - 1].isIntersecting); }).observe(node);
  }

  /* ---------- A: his real hacking ---------- */
  function buildA() {
    var img = el('img', 'hbg-m', bg); img.alt = ''; img.decoding = 'async';
    img.src = 'assets/hero/' + (SMALL ? 'hack-bg-phone.webp' : 'hack-bg.webp');   /* phones: a portrait still of the Metasploit root shell */
    if (!RM && !SMALL && !SAVE) {
      var vd = el('video', 'hbg-m', bg); vd.muted = true; vd.defaultMuted = true; vd.loop = true; vd.playsInline = true;
      vd.setAttribute('playsinline', ''); vd.setAttribute('muted', ''); vd.preload = 'auto';
      vd.src = 'assets/hero/hack-bg.mp4';
      vd.addEventListener('playing', function () { vd.classList.add('on'); });
      onScreen(bg, function (on) { if (on) { var p = vd.play(); if (p && p.catch) p.catch(function () {}); } else vd.pause(); });
    }
    el('i', 'hbg-scrim', bg);
  }

  /* ---------- B: his Tokyo Night desktop ---------- */
  var PS = '<span class="pm">┌──(</span><b class="pu">cyberflow</b><span class="pa">㉿</span><b class="pu">kali</b><span class="pm">)-[</span><b class="pp">~</b><span class="pm">]</span>\n<span class="pm">└─</span><b class="pd">$</b> ';
  var SCENES = [
    [['c', 'nmap -sV 10.0.2.15'], ['o', 'Starting Nmap 7.94 ( https://nmap.org )\nNmap scan report for 10.0.2.15\nHost is up (0.00041s latency).\n\nPORT     STATE SERVICE     VERSION\n21/tcp   open  ftp         vsftpd 2.3.4\n22/tcp   open  ssh         OpenSSH 4.7p1 Debian 8ubuntu1\n80/tcp   open  http        Apache httpd 2.2.8\n139/tcp  open  netbios-ssn Samba smbd 3.X - 4.X\n3306/tcp open  mysql       MySQL 5.0.51a-3ubuntu5']],
    [['c', 'msfconsole -q'], ['o', '<span class="dim">msf6 &gt;</span> use exploit/unix/ftp/vsftpd_234_backdoor\n<span class="dim">msf6 exploit(vsftpd_234_backdoor) &gt;</span> set RHOSTS 10.0.2.15\nRHOSTS =&gt; 10.0.2.15\n<span class="dim">msf6 exploit(vsftpd_234_backdoor) &gt;</span> run\n[*] 10.0.2.15:21 - Banner: 220 (vsFTPd 2.3.4)\n[*] 10.0.2.15:21 - USER: 331 Please specify the password.\n<span class="ok">[+] 10.0.2.15:21 - Backdoor service has been spawned, handling...</span>\n<span class="ok">[*] Command shell session 1 opened</span>\nwhoami\n<span class="ok">root</span>']],
    [['c', 'tshark -r cafe.pcap -Y urlencoded-form -V | grep -A2 Form'], ['o', 'HTML Form URL Encoded: application/x-www-form-urlencoded\n    Form item: "user" = "maya"\n    Form item: "pass" = "<span class="tok">sunflower88</span>"']],
    [['c', 'python3 crack.py hashes.txt rockyou.txt'], ['o', '[*] loaded 3 hashes, 14344392 words\n<span class="ok">[+] 5f4dcc3b5aa765d61d8327deb882cf99 : password</span>\n<span class="ok">[+] e10adc3949ba59abbe56e057f20f883e : 123456</span>\n[*] 2 of 3 cracked in 0.8 s']]
  ];
  function buildB() {
    el('i', 'hbg-wall', bg); el('i', 'hbg-scrim', bg);
    var t = el('div', 'hbg-term', bg);
    t.innerHTML = '<div class="hbg-bar"><span>cyberflow@kali: ~</span></div>';
    var pre = el('pre', 'hbg-tx', t);
    if (RM) { pre.innerHTML = PS + SCENES[0][0][1] + '\n' + SCENES[0][1][1] + '\n' + PS; return; }
    var si = 0, live = true, timer = 0;
    onScreen(bg, function (on) { live = on; if (on && !timer) step(); });
    function wait(ms, fn) { timer = setTimeout(function () { timer = 0; if (live) fn(); }, ms); }
    function scene() {
      var sc = SCENES[si % SCENES.length], i = 0; si++;
      pre.innerHTML = '';
      (function next() {
        if (i >= sc.length) { pre.innerHTML += PS; return wait(2600, scene); }
        var part = sc[i++];
        if (part[0] === 'c') {
          pre.innerHTML += PS; var n = 0, txt = part[1];
          (function type() {
            if (n < txt.length) { pre.innerHTML += txt.charAt(n++).replace('<', '&lt;').replace('>', '&gt;'); return wait(45 + Math.random() * 70, type); }
            pre.innerHTML += '\n'; wait(420, next);
          })();
        } else {
          var lines = part[1].split('\n'), k = 0;
          (function out() { if (k < lines.length) { pre.innerHTML += lines[k++] + '\n'; return wait(70, out); } wait(500, next); })();
        }
      })();
    }
    function step() { scene(); }
  }

  /* ---------- C: a wall of real lessons ---------- */
  var TH = {"slugs": ["advanced-ethical-hacking", "android-hacking", "bug-bounty", "c-for-hackers", "full-ethical-hacking-3-0", "networking", "osint", "python-for-hackers", "reverse-engineering", "staying-safe-101", "the-1-000-hacker-playbook", "website-hacking"], "t": ["0:c2-4", "1:c4-5", "2:c6-3", "3:c3-4", "4:c6-5", "5:c5-1", "6:c7-2", "7:c2-3", "8:c1-3", "9:c3-1", "10:c6-2", "11:c6-3", "0:c4-3", "1:c3-1", "2:c1-2", "3:c1-5", "4:c7-1", "5:c12-3", "6:c5-3", "7:c3-4", "8:c1-5", "9:c4-2", "10:c5-5", "11:c7-1", "0:c1-1", "1:c2-4", "2:c4-6", "3:c4-2", "4:c3-5", "5:c12-2", "6:c7-3", "7:c3-3", "8:c6-2", "9:c3-2", "10:c6-3", "11:c11-3", "0:c6-1", "1:c2-1", "2:c9-1", "3:c1-7", "4:c8-2", "5:c12-10", "6:c1-3", "7:c1-1", "8:c2-3", "9:c4-1", "10:c3-2", "11:c7-5", "0:c4-2", "1:c3-3", "2:c8-5", "3:c4-5", "4:c10-1", "5:c10-6", "6:c1-4", "7:c8-2", "8:c5-5", "9:c2-3", "10:c3-4", "11:c4-1", "0:c2-1", "1:c2-5", "2:c7-2", "3:c1-4", "4:c8-3", "5:c12-5", "6:c5-1", "7:c8-3", "8:c2-5", "9:c1-2", "10:c5-2", "11:c7-2", "0:c7-2", "1:c5-1", "2:c8-4", "3:c1-2", "4:c6-2", "5:c1-9", "6:c7-4", "7:c7-1", "8:c4-3", "9:c1-3", "10:c4-3", "11:c5-2", "0:c10-3", "1:c4-2", "2:c2-1", "3:c4-4", "4:c2-2", "5:c7-2", "6:c2-3", "7:c4-4", "8:c6-4", "9:c1-1", "10:c3-5", "11:c5-4"]};
  function buildC() {
    var rows = SMALL ? 6 : 7, per = SMALL ? 8 : 13, w = el('div', 'hbg-wallc', bg), k = 0;
    for (var r = 0; r < rows; r++) {
      var row = el('div', 'hbg-row', w), html = '';
      for (var c = 0; c < per; c++, k++) {
        var p = TH.t[k % TH.t.length].split(':');
        html += '<img src="try/media/' + TH.slugs[+p[0]] + '/' + p[1] + '.t.webp?v=8" alt="" width="240" height="135" decoding="async">';
      }
      row.innerHTML = html + html;   /* twice, so the drift loops without a seam */
      row.style.animationDuration = (SMALL ? 80 : 120) + r * 9 + 's';
    }
    if (!RM) onScreen(bg, function (on) { w.classList.toggle('paused', !on); });
    el('i', 'hbg-scrim', bg);
  }

  /* ---------- D: quiet but alive (2026-12-22) ----------
     Back to front: aurora (top edges) > dot grid, only lit around the cursor > giant faint wordmark (lower half)
     > the glass mark (below "Already sure?", dissolving into the fold) > grain (kills gradient banding).
     One rAF loop drives everything through CSS variables; it stops while the hero is off screen or the tab is hidden. */
  var D_FACE = 'M22 0H150A150 150 0 0 1 150 300H22A22 22 0 0 1 0 278V22A22 22 0 0 1 22 0Z';   /* the outer arc of the mark, as a slab */
  function arcs(rs, x0) { return rs.map(function (r) { return '<path d="M' + x0 + ' ' + (150 - r) + 'H150A' + r + ' ' + r + ' 0 0 1 150 ' + (150 + r) + 'H' + x0 + '"/>'; }).join(''); }
  function buildD() {
    var TOUCH = matchMedia('(hover: none), (pointer: coarse)').matches;
    el('i', 'd-aur d-aur1', bg); el('i', 'd-aur d-aur2', bg);
    var spot = el('i', 'd-spot', bg);
    var word = el('div', 'd-word', bg); word.innerHTML = '<span>CYBERFLOW</span><span>CYBERFLOW</span>';
    var wrap = el('div', 'd-objw', bg), glass = null;
    function cssMark() {   /* fallback when WebGL is missing: the same mark faked with SVG layers + CSS 3D */
    var obj = el('div', 'd-obj', wrap);
    bg.style.setProperty('--dmask', 'url("data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 300"><path d="' + D_FACE + '"/></svg>') + '")');
    var G = '<defs><linearGradient id="dRim" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff4d0"/><stop offset=".28" stop-color="#ffd36a"/><stop offset=".62" stop-color="#ff7a45"/><stop offset="1" stop-color="#e0243a"/></linearGradient>' +
            '<linearGradient id="dSpec" x1="0" y1="0" x2="1" y2=".7"><stop offset="0" stop-color="#fff" stop-opacity=".95"/><stop offset=".34" stop-color="#fff" stop-opacity=".35"/><stop offset=".55" stop-color="#fff" stop-opacity="0"/></linearGradient>' +
            '<linearGradient id="dArc" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffe08a"/><stop offset=".5" stop-color="#ff8a4a"/><stop offset="1" stop-color="#e0243a"/></linearGradient></defs>';
    var h = '<i class="d-glow"></i>' +
            '<svg class="d-back" viewBox="-4 -4 308 308">' + G + '<path d="' + D_FACE + '"/></svg>';   /* the far edge, seen through the glass */
    for (var z = 7; z >= 1; z--) h += '<svg class="d-side" viewBox="-4 -4 308 308" style="--z:' + (-z * 3.4) + 'px"><path d="' + D_FACE + '"/></svg>';
    h += '<svg class="d-arcs d-arcs-in" viewBox="0 0 300 300">' + arcs([118, 88, 58, 28], 34) + '</svg>' +   /* the mark, set inside the glass */
         '<i class="d-face"></i>' +
         '<svg class="d-arcs d-arcs-top" viewBox="0 0 300 300">' + arcs([118, 88, 58, 28], 34) + '</svg>' +
         '<svg class="d-rim" viewBox="-4 -4 308 308"><path d="' + D_FACE + '"/><path class="d-spec" d="' + D_FACE + '"/></svg>' +
         '<i class="d-sheen"></i>';
    obj.innerHTML = h; wrap.classList.add('on');
    }
    var cv = el('canvas', 'd-gl', wrap);
    var gs = document.createElement('script'); gs.src = 'js/glassmark.js?v=11';
    gs.onload = function () {
      glass = window.cfGlassMark && window.cfGlassMark(cv);
      if (!glass) { cv.remove(); cssMark(); return; }
      wrap.classList.add('gl'); glass.size(); place(); put((performance.now() - t0) / 1000);
      requestAnimationFrame(function () { wrap.classList.add('on'); });
    };
    gs.onerror = function () { cv.remove(); cssMark(); };
    document.head.appendChild(gs);
    el('i', 'd-fade', bg); el('i', 'd-grain', bg);

    var sure = document.querySelector('.hd2-sure'), W = 0, H = 0, oy = 0;
    function place() {   /* the mark floats just under the "Already sure?" line, whatever the screen */
      var hr = bg.getBoundingClientRect(), sr = sure ? sure.getBoundingClientRect() : { bottom: hr.top + hr.height * .74 };
      W = hr.width; H = hr.height; oy = sr.bottom - hr.top + (SMALL ? 34 : 46);
      bg.style.setProperty('--oy', oy + 'px');
      if (glass) { var cr = cv.getBoundingClientRect(); glass.clip(cr.height ? (hr.bottom - cr.top) / cr.height : 1); }
    }
    place(); addEventListener('resize', function () { place(); if (glass) { glass.size(); put((performance.now() - t0) / 1000); } });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(place);

    var tx = W * .5, ty = H * .4, sx = tx, sy = ty, rx = 0, ry = 0, trx = 0, tr_y = 0, t0 = performance.now(), raf = 0, on = true;
    function put(t) {
      bg.style.setProperty('--sx', sx.toFixed(1) + 'px'); bg.style.setProperty('--sy', sy.toFixed(1) + 'px');
      bg.style.setProperty('--bx', (((320 - sx) % 24 + 24) % 24).toFixed(1) + 'px'); bg.style.setProperty('--by', (((320 - sy) % 24 + 24) % 24).toFixed(1) + 'px');
      bg.style.setProperty('--rx', rx.toFixed(2) + 'deg'); bg.style.setProperty('--ry', ry.toFixed(2) + 'deg');
      var bob = RM ? 0 : Math.sin(t * 1.05) * 6;
      bg.style.setProperty('--bob', bob.toFixed(2) + 'px');
      odd = !odd;
      if (glass && (RM || TOUCH || odd || performance.now() - moved < 1500)) glass.draw(-rx, ry, bob);
      bg.style.setProperty('--hx', (50 + ry * 3).toFixed(1) + '%'); bg.style.setProperty('--hy', (32 - rx * 3).toFixed(1) + '%');
    }
    if (RM) { sx = W * .5; sy = oy + 90; rx = -3; ry = 4; put(0); return; }   /* still version */
    if (!TOUCH) addEventListener('pointermove', function (e) {
      var r = bg.getBoundingClientRect(); tx = e.clientX - r.left; ty = e.clientY - r.top;
      moved = performance.now();
      tr_y = (e.clientX / innerWidth - .5) * 24; trx = -(e.clientY / innerHeight - .5) * 24;   /* max 12 degrees each way */
    }, { passive: true });
    var last = 0, lastF = 0, slow = 0, moved = 0, odd = false;
    function frame(now) {
      raf = 0; if (!on) return;
      var t = (now - t0) / 1000;
      if (TOUCH) {   /* no cursor: the light and the tilt drift on their own, slowly */
        if (now - last < 32) { raf = requestAnimationFrame(frame); return; } last = now;
        tx = W * (.5 + .34 * Math.sin(t * .21)); ty = H * (.46 + .26 * Math.sin(t * .29 + 1.3));
        trx = 7 * Math.sin(t * .37); tr_y = 9 * Math.sin(t * .26 + .6);
      }
      if (glass && !TOUCH) {
        var dt = now - lastF; lastF = now;
        if (dt > 0 && dt < 200) { slow = slow * .95 + (dt > 26 ? .05 : 0); if (slow > .5 && glass.lower()) slow = 0; }
      }
      sx += (tx - sx) * .07; sy += (ty - sy) * .07; rx += (trx - rx) * .06; ry += (tr_y - ry) * .06;
      put(t); raf = requestAnimationFrame(frame);
    }
    function go() { if (!raf && on && !document.hidden) raf = requestAnimationFrame(frame); }
    onScreen(bg, function (v) { on = v; bg.classList.toggle('paused', !v); go(); });
    document.addEventListener('visibilitychange', go);
    put(0); go();
  }

  /* ---------- E: everything points to the button (2026-12-22) ----------
     The creator's note on D: the glass mark became the thing to play with, so nobody saw the buttons.
     E fills the empty hero without giving the eye anything to land on except the buttons:
     - a very faint field of short dashes; every dash aims at HACK SOMETHING (leading lines), the top-right corner bends to Join the family
     - every few seconds a soft yellow pulse runs inward along the field into the button
     - around the cursor the dashes light up a little, so wherever you move, the light shows the way to the button
     - the dashes fade out around every line of text, so the copy stays clean
     One small 2D canvas, 30 fps, paused off screen. Reduced motion: the same field, still. */
  function buildE() {
    var TOUCH = matchMedia('(hover: none), (pointer: coarse)').matches;
    el('i', 'e-glow e-glow-sq', bg);   /* a faint red light behind Join the family; the button already glows on its own */
    var cv = el('canvas', 'e-field', bg), cx = cv.getContext('2d');
    el('i', 'e-vig', bg); el('i', 'd-grain', bg);
    if (!cx) return;
    /* the field is a fingerprint whose core is the button: dashed ridges loop around HACK SOMETHING (2026-12-22, the creator's idea) */
    /* colour of the print: default warm white with a gold pulse; preview takes with red: ?fp=ember (red rim cooling to
       white at the core, pulse red at the edge turning gold at the button), ?fp=red (red ridges, gold pulse) */
    var FP = (location.search.match(/[?&]fp=(ember|red)\b/) || [])[1] || '', NC = FP === 'ember' ? 7 : 1;
    var CALM = !/[?&]calm=0\b/.test(location.search);
    function mix(a, b, u) { return [0, 1, 2].map(function (i) { return Math.round(a[i] + (b[i] - a[i]) * u); }); }
    function ss(e0, e1, u) { u = Math.max(0, Math.min(1, (u - e0) / (e1 - e0))); return u * u * (3 - 2 * u); }
    var WHITE = [236, 232, 226], GOLD = [245, 194, 15], RED = [255, 70, 90], BASE = [], PULSE = [], BOOST = [];
    for (var ci = 0; ci < NC; ci++) {
      var cu = NC > 1 ? ci / (NC - 1) : 1;
      if (FP === 'ember') { BASE.push(mix(WHITE, RED, ss(.15, .8, cu))); PULSE.push(mix(GOLD, RED, ss(.25, .9, cu))); BOOST.push(1 + .85 * ss(.15, .8, cu)); }
      else if (FP === 'red') { BASE.push(RED); PULSE.push(GOLD); BOOST.push(1.85); }
      else { BASE.push(WHITE); PULSE.push(GOLD); BOOST.push(1); }
    }
    BASE = BASE.map(function (c) { return 'rgba(' + c.join(',') + ','; }); PULSE = PULSE.map(function (c) { return 'rgba(' + c.join(',') + ','; });
    var LAM = SMALL ? 17 : 22, O = { x: 0, y: 0, a: 1, t: 1, b: 1 }, pts = [], W = 0, H = 0, dpr = 1, M = { x: 0, y: 0 }, clear = [];
    var TEXT = ['.hc-l1', '.hc-h1 em', '.hd2-sub', '.hd2-go', '.hd2-note span', '.hd2-under', '.hd2-sure', '.hd2-proof', '.hd2-tools', 'a.brand', '.btn-squad'], FY = 1e9;
    function rect(sel, pad) {
      var e = document.querySelector(sel); if (!e) return null;
      var r = e.getBoundingClientRect(), h = bg.getBoundingClientRect();
      if (!r.width) return null;
      return { l: r.left - h.left - pad, t: r.top - h.top - pad, r: r.right - h.left + pad, b: r.bottom - h.top + pad };
    }
    function rnd(seed) { return function () { seed |= 0; seed = seed + 0x6D2B79F5 | 0; var t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
    var SC = SMALL ? .62 : 1;
    function F(x, y) {   /* "distance" from the core, warped so the ridges look like a finger, not a target */
      var qx = (x - M.x) / SC, qy = (y - M.y) / SC, ex = qx / 1.34, ey = qy < 0 ? qy * 1.04 : qy / 1.1;
      var r = Math.sqrt(ex * ex + ey * ey), th = Math.atan2(qy, qx);
      return (r + 12 * Math.sin(qx * .011 + 1.3) * Math.cos(qy * .016 - .4) + 7 * Math.sin((qx + qy) * .019)
                + Math.min(1, r / 240) * 15 * Math.sin(2 * th + .7) + Math.min(1, r / 400) * 9 * Math.sin(3 * th - 1.1)) * SC;
    }
    function textVis(x, y) {
      var dmin = 1e9;
      for (var i = 0; i < clear.length; i++) { var c = clear[i], dx = Math.max(c.l - x, 0, x - c.r), dy = Math.max(c.t - y, 0, y - c.b); dmin = Math.min(dmin, Math.sqrt(dx * dx + dy * dy)); }
      var ex = (x - O.x) / O.a, ey = (y - O.y) / (y < O.y ? O.t : O.b), e = Math.sqrt(ex * ex + ey * ey);
      return Math.min(1, Math.max(0, (dmin - 14) / 70)) * Math.max(0, Math.min(1, y / 40, (H - y) / 80, (1.02 - e) / .24, (FY - y) / 160));   /* gone before the lesson shot */
    }
    function layout() {
      var h = bg.getBoundingClientRect(); W = h.width; H = h.height;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      var g = rect('.hd2-go', 0); if (g) { M.x = (g.l + g.r) / 2; M.y = (g.t + g.b) / 2; }
      /* the fingertip: an oval around the core, rounder on top, running off the bottom like a finger */
      O.x = M.x; O.y = M.y - H * .02; O.a = SMALL ? W * .66 : Math.max(420, Math.min(780, W * .44));
      O.t = Math.max(O.a * 1.05, M.y * .94); O.b = Math.max(O.a * 1.35, (H - M.y) * 1.15);
      clear = TEXT.map(function (s) { return rect(s, 6); }).filter(Boolean);
      var sh = rect('.hd2-shot .shot-win', 0); FY = sh ? sh.t + 30 : 1e9;
      pts = [];
      var R = rnd(7), PAD = 30, ST = 5;
      function out(x, y) { return x < -PAD || y < -PAD || x > W + PAD || y > H + PAD; }
      function grad(x, y) { return [(F(x + 1, y) - F(x - 1, y)) / 2, (F(x, y + 1) - F(x, y - 1)) / 2]; }
      var fmax = Math.max(F(0, 0), F(W, 0), F(0, H), F(W, H), F(M.x, 0), F(M.x, H), F(0, M.y), F(W, M.y)) + LAM;
      for (var L = LAM * 2.5; L < fmax; L += LAM) {
        var done = [];
        for (var a = 0; a < 16; a++) {
          var th = a / 16 * Math.PI * 2, cxs = Math.cos(th), sns = Math.sin(th), lo = 0, hi = 3000;
          for (var k = 0; k < 40; k++) { var mid = (lo + hi) / 2; if (F(M.x + cxs * mid, M.y + sns * mid) < L) lo = mid; else hi = mid; }
          var sx0 = M.x + cxs * lo, sy0 = M.y + sns * lo;
          if (out(sx0, sy0)) continue;
          var seen = false;
          for (var d = 0; d < done.length && !seen; d += 2) if (Math.abs(done[d] - sx0) < 9 && Math.abs(done[d + 1] - sy0) < 9) seen = true;
          if (seen) continue;
          /* walk the ridge both ways from the start point, staying on the level line */
          var line = [];
          for (var dir = -1; dir <= 1; dir += 2) {
            var x = sx0, y = sy0, part = [], gr = grad(x, y);
            for (var st = 0; st < 2400; st++) {
              var gl = Math.sqrt(gr[0] * gr[0] + gr[1] * gr[1]) || 1;
              x += -gr[1] / gl * ST * dir; y += gr[0] / gl * ST * dir;
              gr = grad(x, y);
              var e = F(x, y) - L, gg = gr[0] * gr[0] + gr[1] * gr[1] || 1;
              x -= gr[0] * e / gg; y -= gr[1] * e / gg;
              part.push(x, y);
              if (out(x, y)) break;
              if (st > 12 && Math.abs(x - sx0) < ST && Math.abs(y - sy0) < ST) { dir = 2; break; }   /* came all the way round */
            }
            if (dir === -1) { for (var q = part.length - 2; q >= 0; q -= 2) line.push(part[q], part[q + 1]); line.push(sx0, sy0); }
            else for (var q2 = 0; q2 < part.length; q2++) line.push(part[q2]);
          }
          for (var d2 = 0; d2 < line.length; d2 += 6) done.push(line[d2], line[d2 + 1]);
          /* broken arcs along the ridge, like a fingerprint icon: long pieces, short breaks (ridge endings) */
          var seg = R() < .8, left = seg ? R() * 120 : R() * 18;
          for (var n = 2; n < line.length; n += 2) {
            var x1 = line[n - 2], y1 = line[n - 1], x2 = line[n], y2 = line[n + 1], sl = Math.hypot(x2 - x1, y2 - y1);
            left -= sl;
            if (left <= 0) { seg = !seg; left = seg ? 28 + R() * (SMALL ? 90 : 150) : 7 + R() * 20; }
            if (!seg) continue;                    /* one piece per 5 px step: pieces just touch, so the arc is solid */
            var v = textVis(x2, y2); if (v <= 0) continue;
            var oex = (x2 - O.x) / O.a, oey = (y2 - O.y) / (y2 < O.y ? O.t : O.b);
            pts.push({ x: x2, y: y2, ux: (x2 - x1) / (sl || 1), uy: (y2 - y1) / (sl || 1), f: L, vis: v,
                       u: Math.min(1.1, Math.sqrt(oex * oex + oey * oey)),
                       c: Math.min(NC - 1, Math.round(Math.min(1, Math.sqrt(oex * oex + oey * oey)) * (NC - 1))) });
          }
        }
      }
    }
    var ready = false;
    function start() {
      layout(); ready = true; bg.setAttribute('data-n', pts.length); if (CALM) { cv.classList.add('calm'); calmStart(); } else draw(tnow());
      requestAnimationFrame(function () { cv.classList.add('on'); });
    }
    (window.requestIdleCallback || function (f) { setTimeout(f, 200); })(start, { timeout: 900 });
    addEventListener('resize', function () { if (ready) { layout(); paint(); } });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { if (ready) { layout(); paint(); } });
    function paint() { if (CALM) { calmKick(true); } else draw(tnow()); }

    var mxp = -1e4, myp = -1e4, sx = -1e4, sy = -1e4, t0 = performance.now(), raf = 0, on = true, last = 0;
    function tnow() { return (performance.now() - t0) / 1000; }
    var LAMBDA = 520, SPEED = 95;            /* one soft ring every ~5.5 s, drifting inward */
    function wave(d, t) {
      if (RM) return 0;
      var ph = ((d + t * SPEED) % LAMBDA) / LAMBDA;                         /* 0..1, peak moves toward the target */
      var x = Math.abs(ph - .5) * 2;                                        /* 1 at the edges of the cycle, 0 in its middle */
      return Math.pow(Math.max(0, 1 - x * 4.2), 2) * Math.min(1, d / 180);  /* a narrow band, gone right at the button */
    }
    var BUCKETS = 14;
    function draw(t) {
      cx.setTransform(dpr, 0, 0, dpr, 0, 0); cx.clearRect(0, 0, W, H);
      cx.lineCap = 'round'; cx.lineJoin = 'round'; cx.lineWidth = SMALL ? 1.4 : 1.3;
      var lists = [[], []], i, k, c;            /* lists[pulse][colour][alpha bucket] */
      for (k = 0; k < 2; k++) for (c = 0; c < NC; c++) { lists[k].push([]); for (i = 0; i < BUCKETS; i++) lists[k][c].push([]); }
      var R2 = SMALL ? 170 : 210;
      for (i = 0; i < pts.length; i++) {
        var p = pts[i];
        var pw = wave(p.f, t);
        var ddx = p.x - sx, ddy = p.y - sy, cur = Math.exp(-(ddx * ddx + ddy * ddy) / (R2 * R2));
        var a = ((SMALL ? .075 : .055) + cur * .24 + pw * .2) * p.vis * BOOST[p.c];
        if (a < .012) continue;
        var L = 2.7;
        var b = Math.min(BUCKETS - 1, Math.floor(a / .5 * BUCKETS));
        lists[pw > .3 ? 1 : 0][p.c][b].push(p.x - p.ux * L, p.y - p.uy * L, p.x + p.ux * L, p.y + p.uy * L);
      }
      for (k = 0; k < 2; k++) for (c = 0; c < NC; c++) for (var q = 0; q < BUCKETS; q++) {
        var Lq = lists[k][c][q]; if (!Lq.length) continue;
        cx.strokeStyle = (k ? PULSE : BASE)[c] + ((q + .5) / BUCKETS * .5).toFixed(3) + ')'; cx.beginPath();
        for (var j = 0; j < Lq.length; j += 4) { cx.moveTo(Lq[j], Lq[j + 1]); cx.lineTo(Lq[j + 2], Lq[j + 3]); }
        cx.stroke();
      }
    }

    /* ---- calm mode (2026-12-22): the print is scenery, the button is the thing ----
       - it draws itself in ONCE, rim to core, landing on the button
       - then it lives on its own: wide, soft swells of light drift slowly inward through the ridges toward the button,
         forever, at a pace the eye gets used to (broad + slow + continuous = ambient; narrow, fast or sudden = attention)
       - nothing follows the visitor: no cursor light, no hover ripple (the creator: motion "I'm not controlled over")
       - no gold in the print: gold belongs to the button alone; soft focus (css) pushes it back in depth
       - ?react=1 brings back the near-button warmth + hover ripple from the first calm pass */
    var REACT = /[?&]react=1\b/.test(location.search);
    var REVD = 2.1, PULD = 1.7, revT = -1, pulT = -1, prox = 0, proxT = 0, lastPul = -9;
    var SWELL_T = 15, SWELL_K = 1.15, SWELL_A = .34;   /* one swell every 15 s, ~1.15 swells across the print */
    var HOT = BASE.map(function (c) {
      var m = c.match(/\d+/g).map(Number); return 'rgba(' + mix(m, [255, 246, 236], .55).join(',') + ',';
    });
    function eo(u) { return 1 - Math.pow(1 - u, 3); }
    function calmStart() {
      revT = tnow() + .1; calmKick();
      if (RM || !REACT) return;
      var go2 = document.querySelector('.hd2-go');
      if (go2) ['pointerenter', 'focus'].forEach(function (ev) { go2.addEventListener(ev, function () { ripple(); }); });
      if (!TOUCH) addEventListener('pointermove', function (e) {
        var g = go2 && go2.getBoundingClientRect(); if (!g) return;
        var dx = Math.max(g.left - e.clientX, 0, e.clientX - g.right), dy = Math.max(g.top - e.clientY, 0, e.clientY - g.bottom);
        proxT = Math.max(0, 1 - Math.sqrt(dx * dx + dy * dy) / 340); proxT *= proxT; calmKick();
      }, { passive: true });
    }
    function ripple() { var t = tnow(); if (t - lastPul < 2.4 || RM) return; lastPul = t; pulT = t; calmKick(); }
    function drawCalm(t) {
      cx.setTransform(dpr, 0, 0, dpr, 0, 0); cx.clearRect(0, 0, W, H);
      cx.lineCap = 'round'; cx.lineJoin = 'round'; cx.lineWidth = SMALL ? 1.4 : 1.3;
      var R = RM || revT < 0 ? 1 : Math.max(0, Math.min(1, (t - revT) / REVD)), front = 1.12 - eo(R) * 1.3;
      var pf = -9; if (pulT >= 0 && t - pulT <= PULD) pf = 1.08 - eo((t - pulT) / PULD) * 1.2;
      /* the swells fade in after the draw-in instead of starting mid-swing */
      var sa = RM || revT < 0 ? 0 : SWELL_A * ss(REVD, REVD + 3, t - revT), ph = (revT < 0 ? 0 : t - revT) / SWELL_T;
      var lists = [[], []], i, k, c;
      for (k = 0; k < 2; k++) for (c = 0; c < NC; c++) { lists[k].push([]); for (i = 0; i < BUCKETS; i++) lists[k][c].push([]); }
      var BA = SMALL ? .066 : .05;
      for (i = 0; i < pts.length; i++) {
        var p = pts[i], u = p.u;
        var rv = R >= 1 ? 1 : ss(front, front + .16, u);
        if (rv <= 0) continue;
        var sw = R < 1 ? Math.exp(-Math.pow((u - front - .08) / .07, 2)) : 0;
        var pl = pf > -9 ? Math.exp(-Math.pow((u - pf) / .065, 2)) * Math.min(1, u / .3) : 0;
        var core = Math.max(0, 1 - u * 1.1);
        /* swell: a broad sine travelling inward (phase u*K + t/T), quieter right around the button */
        var swell = sa ? 1 + sa * Math.sin(6.2832 * (u * SWELL_K + ph)) * Math.min(1, u / .35) : 1;
        var lift = sw * .9 + pl;
        var a = (BA * rv * swell * (1 + prox * 1.1 * core) + lift * .13) * p.vis * (1 + (BOOST[p.c] - 1) * .55);
        if (a < .01) continue;
        var b = Math.min(BUCKETS - 1, Math.floor(a / .5 * BUCKETS));
        lists[lift > .45 ? 1 : 0][p.c][b].push(p.x - p.ux * 2.7, p.y - p.uy * 2.7, p.x + p.ux * 2.7, p.y + p.uy * 2.7);
      }
      for (k = 0; k < 2; k++) for (c = 0; c < NC; c++) for (var q = 0; q < BUCKETS; q++) {
        var Lq = lists[k][c][q]; if (!Lq.length) continue;
        cx.strokeStyle = (k ? HOT : BASE)[c] + ((q + .5) / BUCKETS * .5).toFixed(3) + ')'; cx.beginPath();
        for (var j = 0; j < Lq.length; j += 4) { cx.moveTo(Lq[j], Lq[j + 1]); cx.lineTo(Lq[j + 2], Lq[j + 3]); }
        cx.stroke();
      }
      return true;   /* the swells never stop (except reduced motion, handled in calmKick) */
    }
    var craf = 0, clast = 0;
    function calmFrame(now) {
      craf = 0; if (!on || document.hidden) return;
      if (now - clast >= 40) {                    /* 25 fps is plenty for motion this slow */
        clast = now;
        prox += (proxT - prox) * .12; if (Math.abs(proxT - prox) < .004) prox = proxT;
        drawCalm(tnow());
      }
      craf = requestAnimationFrame(calmFrame);
    }
    function calmKick(now) {
      if (!ready) return;
      if (RM) { drawCalm(tnow()); return; }
      if (now) drawCalm(tnow());
      if (!craf && on && !document.hidden) craf = requestAnimationFrame(calmFrame);
    }
    if (CALM) {
      onScreen(bg, function (v) { on = v; if (v) calmKick(); });
      document.addEventListener('visibilitychange', function () { calmKick(); });
      return;
    }
    if (RM) { draw(0); return; }
    if (!TOUCH) addEventListener('pointermove', function (e) { var r = bg.getBoundingClientRect(); mxp = e.clientX - r.left; myp = e.clientY - r.top; if (sx < -1e3) { sx = mxp; sy = myp; } }, { passive: true });
    function frame(now) {
      raf = 0; if (!on) return;
      if (now - last >= 32) {
        last = now; var t = tnow();
        if (TOUCH) { mxp = W * (.5 + .38 * Math.sin(t * .19)); myp = H * (.42 + .3 * Math.sin(t * .27 + 1.1)); if (sx < -1e3) { sx = mxp; sy = myp; } }
        sx += (mxp - sx) * .14; sy += (myp - sy) * .14;
        draw(t);
      }
      raf = requestAnimationFrame(frame);
    }
    function go() { if (!raf && on && !document.hidden) raf = requestAnimationFrame(frame); }
    onScreen(bg, function (v) { on = v; go(); });
    document.addEventListener('visibilitychange', go);
    draw(0); go();
  }

  ({ a: buildA, b: buildB, c: buildC, d: buildD, e: buildE })[v]();
})();
