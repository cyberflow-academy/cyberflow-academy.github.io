/* Start Here page, the top: the owl is alive (js/world.js draws him) and three files get moved every time he blinks. Plus the confetti with its sound. */
(function () {
  'use strict';
  var CALM = matchMedia('(prefers-reduced-motion: reduce)').matches, box = document.getElementById('owlbox'), card = document.querySelector('.f-m');
  function ls(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } }

  /* ---------- the owl ---------- */
  if (box && window.World && World.Owl) {
    var cv = box.querySelector('canvas'), say = box.querySelector('p span'), eye = null, F = [].slice.call(box.querySelectorAll('.ow-f')), n = 0, real = 0, on = false, typing = 0, busy = 0;
    /* places around him, in % of the box. 0 to 5; a file always jumps to a free one */
    var AT = [[13, 17], [87, 20], [10, 47], [90, 50], [15, 78], [85, 80]], where = [0, 3, 4];
    var put = function (i) { F[i].style.left = 'clamp(56px, ' + AT[where[i]][0] + '%, calc(100% - 56px))'; F[i].style.top = AT[where[i]][1] + '%'; };
    F.forEach(function (f, i) { put(i); });
    var type = function (t) { clearInterval(typing); if (CALM) { say.textContent = t; return; } var k = 0; say.textContent = ''; typing = setInterval(function () { say.textContent = t.slice(0, ++k); if (k >= t.length) clearInterval(typing); }, 52); };
    /* he looks where the mouse is. When there is no mouse, or it rests, he looks at what he is about to touch */
    var glance = function (e) { var r = e.getBoundingClientRect(); window.dispatchEvent(new PointerEvent('pointermove', { clientX: r.left + r.width / 2, clientY: r.top + r.height / 2, pointerType: 'owl' })); };
    window.addEventListener('pointermove', function (e) { if (e.pointerType !== 'owl') real = Date.now(); }, { passive: true });
    var SAY = ['i did not touch that.', 'it was like that.', 'must be the wind.', 'ask the cat.', 'i remember you.'];
    var last = 0, move = function (line, now) {
      if (!on || document.hidden || !eye || eye.grow < 1 || !now && Date.now() - last < 2600) return; last = Date.now(); var i = n++ % F.length, f = F[i], free = [0, 1, 2, 3, 4, 5].filter(function (a) { return where.indexOf(a) < 0; });
      var idle = Date.now() - real > 2200; if (idle) glance(f);
      setTimeout(function () {
        if (!eye) return; eye.shut = true;   // he may have scrolled out of view meanwhile
        setTimeout(function () {
          var g = f.cloneNode(true); g.className = 'ow-g'; box.appendChild(g); setTimeout(function () { g.remove(); }, 1500);   // an empty outline where it was a second ago
          where[i] = free[Math.random() * free.length | 0]; put(i); f.classList.remove('hop'); void f.offsetWidth; f.classList.add('hop');
          if (idle) glance(card.querySelector('.btn'));
        }, 130);
        setTimeout(function () { if (eye) eye.shut = false; if (!busy) type(line || SAY[(n - 1) % SAY.length]); }, 330);
      }, idle ? 700 : 0);
    };
    new IntersectionObserver(function (es) {
      on = es[0].isIntersecting; if (on && !eye) { eye = World.Owl(cv, { cols: 54, grow: CALM ? 1 : 0 }); setTimeout(function () { type('i remember you.'); }, 900); }
      if (!on && eye) { eye.stop(); eye = null; }
    }, { threshold: .15 }).observe(box);
    if (!CALM) setInterval(function () { move(); }, 3400);
    window.cfOwl = { move: function (line) { if (!CALM) move(line, true); } };   // js/guide.js: a file moves exactly when he says so
    var btn = card.querySelector('.btn');
    btn.addEventListener('pointerenter', function (e) { if (e.pointerType !== 'mouse') return; busy = 1; if (eye) eye.lean = .16; box.classList.add('mad'); type('do not press that.'); });
    btn.addEventListener('pointerleave', function () { busy = 0; if (eye) eye.lean = 0; box.classList.remove('mad'); });
  }

  /* ---------- the confetti ---------- */
  /* It never flies in silence (creator, 2026-12-29). The sound goes through the same engine as his voice, so both have the same volume and a phone allows both with one tap */
  var G = window.cfGuide, cry = document.getElementById('party'), up = false;
  function party() { if (G) G.sound('party', 1.15); confetti(); }
  window.cfParty = party;
  function confetti() {
    if (CALM || up) return; up = true;
    var c = document.createElement('canvas'), x = c.getContext('2d'), W = innerWidth, H = Math.min(innerHeight, 1100), R = Math.min(2, devicePixelRatio || 1), G = '#%@{}<>/$*+;=01'.split(''), C = ['#ffd36a', '#f5c20f', '#ff3b52', '#e0243c', '#ffffff', '#6fb6ff', '#3ddc84'], P = [], t0 = 0, last = 0, i, left, a;
    c.className = 'hi-conf'; c.setAttribute('aria-hidden', 'true'); c.width = W * R; c.height = H * R; c.style.height = H + 'px'; x.scale(R, R); document.body.appendChild(c);
    for (i = 0; i < (W < 600 ? 170 : 340); i++) {
      left = i % 2 === 0; a = (left ? 1 : -1) * (.2 + Math.random() * .8);
      P.push({ x: left ? -10 : W + 10, y: H * (.6 + Math.random() * .2), vx: Math.sin(a) * Math.max(W, 420) * (.5 + Math.random() * .8), vy: -Math.cos(a) * H * (1 + Math.random() * .8), r: Math.random() * 6, w: (Math.random() - .5) * 10, s: (W < 600 ? 13 : 16) + Math.random() * 16, g: i % 3 ? G[i % G.length] : '', c: C[i % C.length], d: left ? Math.random() * .06 : .16 + Math.random() * .06 });
    }
    x.textAlign = 'center'; x.textBaseline = 'middle';
    requestAnimationFrame(function step(now) {
      if (!t0) t0 = last = now; var t = (now - t0) / 1000, dt = Math.min(.04, (now - last) / 1000); last = now; x.clearRect(0, 0, W, H);
      P.forEach(function (p) {
        if (t < p.d) return; p.vy += H * 1.5 * dt; p.vx *= 1 - 1.3 * dt; if (p.vy > H * .36) p.vy = H * .36; p.x += (p.vx + Math.sin(t * 3 + p.r) * 26) * dt; p.y += p.vy * dt; p.r += p.w * dt;
        x.save(); x.globalAlpha = Math.max(0, Math.min(1, (4 - t) / .9)); x.translate(p.x, p.y); x.rotate(p.r); x.scale(1, .3 + .7 * Math.abs(Math.cos(p.r * 1.7))); x.fillStyle = p.c;
        if (p.g) { x.font = '800 ' + p.s + 'px "JetBrains Mono", monospace'; x.fillText(p.g, 0, 0); } else x.fillRect(-p.s * .28, -p.s * .5, p.s * .56, p.s); x.restore();
      });
      if (t < 4) requestAnimationFrame(step); else { c.remove(); up = false; }
    });
  }
  /* The first visit: confetti, and then he shows them around (js/guide.js). Browsers can keep a page silent until the first click: then the button asks for it, and the first click that isn't a link does the same */
  function first(e) {
    if (e.target.closest && e.target.closest('a, #party, #tourGo')) return; off(); if (!G) return confetti(); G.wake(); party(); setTimeout(function () { G.start('click'); }, 1100);
  }
  /* Safari on a phone sends no click for a tap on plain text, so the finger itself counts too, unless it was scrolling */
  var tx = 0, ty = 0;
  function down(e) { var t = e.touches[0]; tx = t.clientX; ty = t.clientY; }
  function tap(e) { var t = e.changedTouches[0]; if (Math.abs(t.clientX - tx) + Math.abs(t.clientY - ty) < 12 && !(e.target.closest && e.target.closest('a, button'))) first(e); }
  function listen() { addEventListener('click', first, true); addEventListener('touchstart', down, { passive: true }); addEventListener('touchend', tap, { passive: true }); }
  function off() { removeEventListener('click', first, true); removeEventListener('touchstart', down); removeEventListener('touchend', tap); }
  if (cry) cry.addEventListener('click', function () { if (G) G.wake(); party(); try { if (window.pulse) window.pulse('click', 'w_party'); } catch (e) {} });
  if (!G) setTimeout(confetti, 450); else if (!G.seen()) setTimeout(function () {
    G.wake(); setTimeout(function () { if (G.state) return; if (!G.heard()) { listen(); return G.ask(); } party(); setTimeout(function () { G.start('auto'); }, 1900); }, 250);
  }, 450);
})();
