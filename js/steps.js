/* Start Here page: the steps. What sits in every step (names, icons, new and removed apps) is read live from Whop, so it is never out of date.
   Whop doesn't share under which heading an app sits, so STEPS says it. An app nobody put in a step still shows, in its own card "Just added". CLIP = the short real recording of each app (step 2 = the real Kali scans of chapter 4; the Advanced course has only drawn terminals, so it has no clip here). */
(function () {
  'use strict';
  var LIVE = 'https://cyberflow-missions.cyberflow-academy.workers.dev/menu', P = '../assets/previews/', I = '../assets/inside/';
  var STEPS = {
    s2: ['exp_0aEbICEraMVblR', 'exp_oXPSlSIZpaWWL1'],
    s3: ['exp_OL6N0qxrZ514m5', 'exp_nsyBt3pibOJ6u9', 'exp_k1Ne4J0J8P74l6'],
    s4: ['exp_ySZnHoYKFgFI21', 'exp_PtaawD4DaK8Poy', 'exp_eLW9F4zB1if0wr', 'exp_xaSPeQSdIQ5rsx', 'exp_XWE42dIr5jCkVS'],
    s5: ['exp_kJQ6jGIQPa4bvT', 'exp_usfnXBFnBwvFaw', 'exp_25nhhQ6je6IJmi', 'exp_LflOKMOXSv0qT0', 'exp_hPLqYjX6ezM7WI'],
    s6: ['exp_ruxJ8wkS0pxskj', 'exp_39474dVMijtFLw', 'exp_hJp1IzczxgSOll', 'exp_EYTgSi3Z4A82gv', 'exp_VY1VqJIUlFkmgk'],
    s7: ['exp_E3piY40fWiEUOw', 'exp_SUX6Kgq38007TT', 'exp_HBRu9Am7Bos9Zg', 'exp_FgWUetE9YI1jm3', 'exp_a1re6ki6jyR6cU', 'exp_LcKdYlVV1b3oJ0', 'exp_rrdOAC77RyEuuD', 'exp_J9FtgkNafvftoT']
  };
  /* these have their own place on the page: this page itself, the missions, the Discord */
  var OWN = ['exp_WdexCvz0d7krBD', 'exp_1mxixeIsiWqik1', 'exp_7eYW8u7oDIcS1s'];
  var CLIP = {
    exp_0aEbICEraMVblR: I + 'kali', exp_OL6N0qxrZ514m5: P + 'networking-hl', exp_nsyBt3pibOJ6u9: P + 'python-for-hackers-hl', exp_k1Ne4J0J8P74l6: P + 'c-for-hackers-hl',
    exp_ySZnHoYKFgFI21: P + 'staying-safe-101-hl', exp_PtaawD4DaK8Poy: I + 'firefox', exp_eLW9F4zB1if0wr: I + 'linuxpriv', exp_xaSPeQSdIQ5rsx: I + 'winharden', exp_XWE42dIr5jCkVS: I + 'linuxharden',
    exp_kJQ6jGIQPa4bvT: P + 'the-1-000-hacker-playbook-hl', exp_usfnXBFnBwvFaw: P + 'website-hacking-hl', exp_25nhhQ6je6IJmi: P + 'bug-bounty-hl', exp_LflOKMOXSv0qT0: I + 'casefiles', exp_hPLqYjX6ezM7WI: I + 'recon',
    exp_ruxJ8wkS0pxskj: P + 'osint-hl', exp_39474dVMijtFLw: P + 'reverse-engineering-hl', exp_hJp1IzczxgSOll: P + 'android-hacking-hl', exp_EYTgSi3Z4A82gv: P + 'ai-for-ethical-hacking', exp_VY1VqJIUlFkmgk: P + 'iot-security',
    exp_E3piY40fWiEUOw: I + 'drops', exp_SUX6Kgq38007TT: I + 'bountyflow', exp_HBRu9Am7Bos9Zg: I + 'hackgrid', exp_FgWUetE9YI1jm3: I + 'seclab', exp_LcKdYlVV1b3oJ0: I + 'scanner'
  };
  var SPARE = { exp_39474dVMijtFLw: I + 'icon-re.webp' };   // for phones that can't show Whop's newer picture format
  var NEW_DAYS = 21, EACH = 5200, calm = matchMedia('(prefers-reduced-motion: reduce)').matches, shape = '', C = {};
  function el(t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }
  function face(a) {
    var s = el('span', 'in-ic', (a.name || '?').replace(/^the /i, '').charAt(0)), i;
    if (/^https:\/\//.test(a.icon || '')) { i = new Image(); i.alt = ''; i.decoding = 'async'; i.onload = function () { s.textContent = ''; s.appendChild(i); }; i.onerror = function () { i.onerror = null; if (SPARE[a.id]) i.src = SPARE[a.id]; }; i.src = a.icon; }
    return s;
  }
  function fresh(a) { return a.made && (Date.now() - new Date(a.made)) / 864e5 < NEW_DAYS; }

  /* one card = one screen that goes through the clips of what is in that step */
  function card(id) {
    var e = document.getElementById(id), v = e.querySelector('video'), me = C[id] = { e: e, v: v, L: [], n: -1, on: false, t: 0 };
    me.show = function (k) {
      if (!me.L.length) return; me.n = (k + me.L.length) % me.L.length; var a = me.L[me.n], c = CLIP[a.id]; me.t = Date.now();
      e.querySelectorAll('.s-app').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-id') === a.id); });
      if (v.getAttribute('data-c') === c) { if (me.on && !calm) v.play().catch(function () {}); return; }
      v.setAttribute('data-c', c); v.style.opacity = 0; v.parentNode.style.backgroundImage = /-hl$|\/inside\//.test(c) ? 'url("' + c + '.webp?v=1")' : ''; if (me.on) me.load();
    };
    me.load = function () { var c = v.getAttribute('data-c'); if (!c) return; v.src = c + '.mp4?v=2'; if (!calm) v.play().catch(function () {}); };
    v.addEventListener('timeupdate', function () { if (v.currentTime > 0) v.style.opacity = 1; });
    new IntersectionObserver(function (es) { me.on = es[0].isIntersecting; me.t = Date.now(); if (!me.on) v.pause(); else if (!v.getAttribute('src')) me.load(); else if (!calm) v.play().catch(function () {}); }, { threshold: .3 }).observe(v.parentNode);
    return me;
  }
  Object.keys(STEPS).forEach(card);
  if (!calm) setInterval(function () { Object.keys(C).forEach(function (k) { var c = C[k]; if (c.on && !document.hidden && c.L.length > 1 && !c.hold && Date.now() - c.t > EACH) c.show(c.n + 1); }); }, 400);

  function link(a, c) {
    var b = el('a', 's-app'); b.href = 'https://whop.com/cyberflow/' + a.id + '/app/'; b.target = '_top'; b.setAttribute('data-id', a.id); b.setAttribute('data-t', 'w_app'); b.appendChild(face(a)); b.appendChild(el('span', '', a.name)); if (fresh(a)) b.appendChild(el('i', 'in-new', 'new'));
    if (c) { var look = function () { var k = c.L.indexOf(a); if (k >= 0) { c.hold = true; c.show(k); } }; b.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') look(); }); b.addEventListener('focus', look); var go = function () { c.hold = false; c.t = Date.now(); }; b.addEventListener('pointerleave', go); b.addEventListener('blur', go); }
    return b;
  }
  function draw(m) {
    var A = (m && m.apps || []).filter(function (a) { return a && /^exp_\w+$/.test(a.id) && a.name; }); if (!A.length) return;
    var key = JSON.stringify(A.map(function (a) { return [a.id, a.name]; })); if (key === shape) return; shape = key;
    var by = {}, used = {}; A.forEach(function (a) { by[a.id] = a; }); OWN.forEach(function (i) { used[i] = 1; });
    Object.keys(STEPS).forEach(function (s) {
      var c = C[s], L = STEPS[s].map(function (i) { used[i] = 1; return by[i]; }).filter(Boolean), box = c.e.querySelector('.s-apps'); if (s !== 's7') L.sort(function (x, y) { return y.order - x.order; });
      box.textContent = ''; c.L = L.filter(function (a) { return CLIP[a.id]; }); L.forEach(function (a) { box.appendChild(link(a, c)); }); c.e.hidden = !L.length; c.show(0);
    });
    var N = A.filter(function (a) { return !used[a.id]; }), n = document.getElementById('sNew'), nb = n.querySelector('.s-apps'); nb.textContent = ''; N.forEach(function (a) { nb.appendChild(link(a)); }); n.hidden = !N.length;
  }
  /* the saved copy first (instant), then the real one from Whop */
  var q = /[?&]menu=(https:\/\/[a-z0-9-]+\.cyberflow-academy\.workers\.dev\/menu)/.exec(decodeURIComponent(location.search)), got = false;
  function get(u) { return fetch(u).then(function (r) { if (!r.ok) throw 0; return r.json(); }); }
  get('menu.json?v=1').then(function (m) { if (!got) draw(m); }).catch(function () {});
  get(q ? q[1] : LIVE).then(function (m) { if (m && m.apps && m.apps.length) { got = true; draw(m); document.documentElement.setAttribute('data-menu', 'live'); } }).catch(function () {});
})();
