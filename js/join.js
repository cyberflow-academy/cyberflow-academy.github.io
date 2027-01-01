/* ============================================================
   CyberFlow on-site checkout (Whop Elements), 2026-12-22.
   Every Join link on the site stays a real whop.com link. This file
   only takes over the click and opens the /join page over the page they
   were on (2026-12-27, creator: "I wish that this page is the page for all
   the checkouts"): full screen, same left side, Whop's own form on the right.
   The left side is written twice, here in side() and in join/index.html:
   change both. If Whop's script can't load, the click goes
   to whop.com like before, so nobody is ever stuck.
   Deep links: any page + #join (monthly) or #join-year opens it.
   Inline mode (2026-12-22, /join): a page with [data-cfj-inline] gets the
   same checkout built into that box instead of a sheet (#year = yearly).
   Full price by default (2026-12-22 v2, the creator's call): the 50% is a
   reward now. Only links marked [data-cfj-reward] (the end of the 2-minute
   hack and the terminal's join) open it with CYBER50, on Monthly only. An
   earned reward is kept on that device for REWARD_DAYS. Those links point at
   /join, which reads it from localStorage; no URL ever turns it on.
   ============================================================ */
(function () {
  'use strict';
  if (window.cfJoin) return;

  var PROMO = '';                 // no code: full price
  var RCODE = 'CYBER50';          // the reward
  var REWARD_DAYS = 7;
  var SDK = 'https://cdn.whop.com/elements/amber/elements.js';
  var PLANS = {
    month: { plan: 'plan_B4nTARv5j8Gyt', trk: 'trk_CVO1c8yFNgsser', href: 'https://whop.com/c/cyberflow/month29',
      tab: 'Monthly', price: '$30.45', note: 'a month', rprice: '$15.22', rnote: 'first month' },
    year: { plan: 'plan_Emft794VoOtzU', trk: 'trk_cj8Fpp6VAlQlc8', href: 'https://whop.com/c/cyberflow/website-year',
      tab: 'Yearly', price: '$236.25', note: 'a year' }
  };
  /* Creator's refund rule (2026-12-22): anyone who asks gets their LATEST month back; requests are checked daily.
     Never say "automatic", "lifetime" or a number of days. The words are in side(). */
  var host = null, INLINE = false, api = { enter: null, bank: function () { return !!VID || bankOpen(); }, dancing: function () { return !!box; }, paying: function () { return !!(PAY && PAY.done) || !!root && root.classList.contains('cfj-wait'); }, dance: function () { if (!root || root.hidden || danced || box) return; FREE = true; dance(); }, gag: function (k) { if (root && !root.hidden && GAG[k]) GAG[k](); }, watch: function (from) { watch(from || 'pay'); }, watching: function () { return !!VID; }, filmSeen: function () { return filmed || seenFilm(); }, rest: function () { tidy(); unfilm(); REST = true; FREE = false; clearTimeout(joke.t); clearTimeout(dance.t); undance(true); if (root) root.querySelector('.cfj-joke').classList.remove('on'); } };
  var me = document.currentScript && document.currentScript.src;
  var ROOT = me ? me.replace(/js\/join\.js.*$/, '') : '/';

  /* the left side of /join/index.html, word for word */
  function side() {
    var i = function (n) { return '<img src="' + ROOT + 'assets/steps/' + n + '.png?v=5" alt="" width="34" height="34">'; };
    var rev = function (who, img, text) { return '<figure class="jn-rev"><blockquote>' + text + '</blockquote><figcaption><img src="' + ROOT + 'assets/avatars/' + img + '.webp" alt="" width="28" height="28"><b>' + who + '</b><span>1 week after purchase</span></figcaption></figure>'; };
    return '<section class="jn-left">' +
      '<p class="jn-kick"><img src="' + ROOT + 'assets/avatar.png" alt="" width="34" height="34">Cyberflow\'s Academy</p>' +
      '<h2 class="jn-h" id="cfjTitle">Welcome in.<br><em>Let\'s get you hacking.</em></h2>' +
      '<p class="jn-price">' + PRICE + '</p>' +
      '<ul class="jn-get" aria-label="What you get">' +
        '<li>' + i('i1') + '<div><b>All 12 courses and 3 hands-on kits</b><span>460+ lessons, from your first terminal to bug bounty</span></div></li>' +
        '<li>' + i('i2') + '<div><b>87 HackGrid labs</b><span>practice targets right in your browser</span></div></li>' +
        '<li>' + i('i4') + '<div><b>BountyFlow and SecLab</b><span>961 bug bounty programs in one place</span></div></li>' +
        '<li>' + i('i0') + '<div><b>The Discord, with me in it</b><span>stuck on a lesson? ask me there</span></div></li>' +
      '</ul>' +
      '<div class="jn-guar"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.5 4 5.6v6.1c0 4.9 3.4 8.6 8 9.8 4.6-1.2 8-4.9 8-9.8V5.6L12 2.5Z" fill="currentColor" opacity=".18"/><path d="M12 2.5 4 5.6v6.1c0 4.9 3.4 8.6 8 9.8 4.6-1.2 8-4.9 8-9.8V5.6L12 2.5Z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="m8.4 12.2 2.5 2.4 4.8-5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>' +
        '<p><b>Money-back guarantee.</b> Not for you? Request a refund and you\'ll get your latest month back, no questions asked. Cancel anytime in two clicks.</p></div>' +
      '<div class="jn-revs"><p class="jn-stars"><i aria-hidden="true">★★★★★</i> <b>4.8</b> on Whop</p>' +
        rev('Kabir Dubey', 'aliuarjun', 'Having this course is like I\'ve got a roadmap on the first day, and then the waypoints. It\'s like I\'m in a game or something, and it\'s beginner friendly too.') +
        rev('shisu', 'shisuu', 'Worth the money. Coming from a half finished TryHackMe course, and your course helps me connect everything together.') +
      '</div></section>';
  }
  var PRICE = '<b>$30.45</b> a month<span>Cancel anytime. Rather pay yearly? It\'s $236.25 a year. Switch at the top of the checkout.</span>';
  /* the price line says so when a reward is on, on the page and in the overlay */
  function priceLine() {
    var jp = (INLINE ? document : root).querySelector('.jn-price'); if (!jp || jp.classList.contains('rw') === !!reward) return;
    jp.classList.toggle('rw', !!reward);
    jp.innerHTML = reward ? '<b>' + PLANS.month.rprice + '</b> your first month<span>Your reward is on. Then ' + PLANS.month.price + ' a month, cancel anytime. Yearly stays ' + PLANS.year.price + ' a year.</span>' : PRICE;
  }
  /* the overlay wears the join page's own stylesheet */
  /* the page's own stylesheet. On a bad connection it can fail once, and then the payment page looks broken: try again, up to 5 times (2026-12-28) */
  (function css(n) {
    if (!n && document.querySelector('link[href*="joinpage.css"]')) return; var lk = document.createElement('link'); lk.rel = 'stylesheet'; lk.href = ROOT + 'css/joinpage.css?v=2' + (n ? '&again=' + n : '');
    lk.onerror = function () { lk.remove(); if (n < 5) setTimeout(css, 400 * (n + 1), n + 1); }; document.head.appendChild(lk);
  })(0);
  if (!document.querySelector('link[href*="Instrument+Serif"][href*="Caveat"]')) { var lf = document.createElement('link'); lf.rel = 'stylesheet'; lf.href = 'https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=Caveat:wght@700&display=swap'; document.head.appendChild(lf); }

  var ev = function (name, val) { try { if (typeof window.pulse === 'function') window.pulse('co', name, val); else if (document.readyState !== 'complete') window.addEventListener('load', function () { try { if (typeof window.pulse === 'function') window.pulse('co', name, val); } catch (e) {} }); } catch (e) {} };   // someone coming back from the bank's check: this runs before the counter has loaded
  var ss = function (k, v) { try { if (v === undefined) return sessionStorage.getItem(k); sessionStorage.setItem(k, v); } catch (e) {} return null; };
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Whop's script, loaded only when someone shows intent ---------- */
  var sdkP = null;
  function loadSdk() {
    if (window.WhopElements) return Promise.resolve(window.WhopElements);
    if (sdkP) return sdkP;
    sdkP = new Promise(function (res, rej) {
      var s = document.createElement('script');
      s.src = SDK; s.async = true; s.setAttribute('data-whop-elements', '');
      s.onload = function () { window.WhopElements ? res(window.WhopElements) : rej(new Error('no WhopElements')); };
      s.onerror = function () { rej(new Error('sdk')); };
      document.head.appendChild(s);
    });
    sdkP.catch(function () { sdkP = null; });
    return sdkP;
  }

  /* the link's own promo code wins (guides use PHONE50 / PROJECT50), else full price */
  function codeOf(a) {
    var m = /[?&]promoCode=([A-Za-z0-9_-]{2,40})/.exec((a && a.getAttribute && a.getAttribute('href')) || '');
    return m ? m[1].toUpperCase() : PROMO;
  }
  var code = PROMO, reward = false;
  var ls = function (k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) {} return null; };
  /* local preview only: ?new = a reward from before this moment doesn't count, and that stays so on every page of this tab. ?played ends it. */
  var FRESH = 0; if (/^(localhost|127\.0\.0\.1)$/.test(location.hostname)) try { if (/[?&]new\b/.test(location.search)) sessionStorage.setItem('cf-dev-new', String(Date.now())); if (/[?&]played\b/.test(location.search)) sessionStorage.removeItem('cf-dev-new'); FRESH = +sessionStorage.getItem('cf-dev-new') || 0; } catch (e) {}
  function earned() { var t = +ls('cf-reward') || 0; return t > FRESH && Date.now() - t < REWARD_DAYS * 864e5; }
  /* the reward only touches Monthly; Yearly stays full price */
  function codeFor(k) { return reward ? (k === 'month' ? RCODE : '') : code; }
  function hrefFor(k) { var c = codeFor(k); return PLANS[k].href + (c ? '?promoCode=' + encodeURIComponent(c) : ''); }
  /* the reward note, with the approved "Your 50% is saved for 7 days" (or the days left on a later visit) */
  function rnote() {
    var t = +ls('cf-reward') || 0, left = t > 0 ? Math.ceil((t + REWARD_DAYS * 864e5 - Date.now()) / 864e5) : REWARD_DAYS;
    return '<b>Your reward is on: 50% off your first month.</b> $15.22 today on Monthly, then $30.45 a month. ' +
      (left > 0 && left < REWARD_DAYS ? 'Your 50% is saved for ' + left + ' more day' + (left === 1 ? '' : 's') + '.' : 'Your 50% is saved for 7 days.');
  }
  function planOf(a) {
    if (!a || !a.getAttribute) return null;
    var h = a.getAttribute('href') || '';
    if (h.indexOf('whop.com/c/cyberflow/month29') >= 0) return 'month';
    if (h.indexOf('whop.com/c/cyberflow/website-year') >= 0) return 'year';
    if (window.cfDirect && !a.target && !a.hasAttribute('data-cfj-reward') && a.href.split(/[?#]/)[0] === ROOT + 'join/') return /#(join-)?year$/.test(a.href) ? 'year' : 'month';   // Join opens here instead of on /join/, so his voice may play (js/direct.js, 2026-12-28)
    if (a.hasAttribute('data-cfj-reward')) return 'month';   // reward links point at /join (new tab = same clean checkout)
    return null;
  }

  /* ---------- the sheet ---------- */
  var root, panel, coBox, tabs, failBox, doneBox, gridBox, plansBox, closeBtn;
  var whop = null, co = null, cur = null, openedAt = 0, lastFocus = null, pushed = false, readyT = 0, slowT = 0;

  function h(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  function build() {
    if (root) return;
    host = document.querySelector('[data-cfj-inline]');
    INLINE = !!host;
    root = h('div', 'cfj' + (INLINE ? ' cfj-inline' : ' cfj-page'));
    root.hidden = true;
    if (!INLINE) {
      root.setAttribute('role', 'dialog');
      root.setAttribute('aria-modal', 'true');
      root.setAttribute('aria-labelledby', 'cfjTitle');
    }
    root.innerHTML =
      '<div class="cfj-panel" tabindex="-1">' +
        (INLINE ? '' : '<header class="cfj-top"><button type="button" class="cfj-home" data-cfj-close aria-label="CyberFlow, go back"><img src="' + ROOT + 'assets/logo-wordmark-sm.png" width="549" height="124" alt=""></button><a class="jn-try cfj-try" data-t="join_try_first" href="' + ROOT + 'hackme/">Not sure yet? <b>Hack my laptop first →</b></a></header>') +
        '<div class="cfj-grid' + (INLINE ? '' : ' jn') + '">' +
          (INLINE ? '' : side() + '<div class="jn-right">') +
          '<section class="cfj-main" aria-label="Checkout">' +
            '<div class="cfj-plans" role="tablist" aria-label="Plan">' +
              ['month', 'year'].map(function (k) {
                var p = PLANS[k];
                return '<button type="button" role="tab" class="cfj-tab" data-cfj-plan="' + k + '" aria-selected="false"><b>' + p.tab + '</b><span>' + p.price + ' ' + p.note + '</span></button>';
              }).join('') +
            '</div>' +
            '<div class="cfj-spot"><div class="cfj-co" aria-live="polite"></div><svg class="cfj-fr" aria-hidden="true"><rect class="b" width="100%" height="100%" rx="16"/><rect class="w" width="100%" height="100%" rx="16" pathLength="100"/><rect class="l" width="100%" height="100%" rx="16" pathLength="100"/></svg>' +
              '<div class="cfj-joke" aria-hidden="true">' + CAT + '<span></span></div></div>' +
            '<ul class="cfj-trust">' +
              '<li><span aria-hidden="true">✓</span>Cancel anytime, right from your Whop account. No emails, no calls.</li>' +
              '<li><span aria-hidden="true">✓</span>You get in the second it goes through. Same Whop account, same access.</li>' +
            '</ul>' +
            '<p class="cfj-alt">Rather pay on whop.com? <a class="cfj-alt-a" href="#" rel="noopener">Open the same checkout there</a></p>' +
            '<div class="cfj-fail" hidden><p><b>The checkout didn\'t load here.</b> Your browser or an ad blocker may be blocking it. Same price on Whop:</p><a class="cfj-fail-a" href="#" rel="noopener">Open the checkout on Whop <span aria-hidden="true">→</span></a></div>' +
          '</section>' +
          (INLINE ? '' : '<p class="jn-fine">Prices in USD, Whop\'s fee included. Local tax or VAT may apply in some countries. Whop handles the card, so I never see it.</p></div>') +
        '</div>' +
        '<div class="cfj-done" hidden>' +
          '<p class="cfj-done-ico" aria-hidden="true">🎉</p>' +
          '<h2 class="cfj-h">You\'re in. Thank you.</h2>' +
          '<p class="cfj-ty">My landlord says thank you too. Now go enjoy it.</p>' +
          '<div class="cfj-step"><span class="cfj-step-ico" aria-hidden="true">📧</span><div><p class="cfj-step-k">One last step</p>' +
            '<p class="cfj-step-t">Sign in to Whop with <b>the same email you just paid with</b>.</p>' +
            '<p class="cfj-step-s">It\'s the one your receipt was sent to. Already signed in with a different email? Log out first, or your courses won\'t show.</p></div></div>' +
          '<div class="cfj-done-go">' + wayIn() + '</div>' +
        '</div>' +
        '<div class="cfj-done cfj-calm" hidden></div>' +
      '</div>';
    (INLINE ? host : document.body).appendChild(root);
    panel = root.querySelector('.cfj-panel');
    coBox = root.querySelector('.cfj-co');
    var sp = coBox.parentNode; sp.addEventListener('mouseenter', shut); sp.addEventListener('mouseleave', unshut);
    /* some browsers don't report the mouse going into another site's frame, only up to its edge: 26 px round the form counts as arriving, and so does heading into it fast */
    document.addEventListener('mousemove', function (e) { if (!FR || FR.lock || root.hidden) return; var r = sp.getBoundingClientRect(), x = e.clientX, y = e.clientY, q = FR.at || [x, y], at = function (x, y, m) { return x > r.left - m && x < r.right + m && y > r.top - m && y < r.bottom + m; }, on = at(x, y, 26) || at(x + 2 * (x - q[0]), y + 2 * (y - q[1]), 0); FR.at = [x, y]; if (on !== FR.near) { FR.near = on; if (on) shut(e); else unshut(); } }, { passive: true });
    tabs = root.querySelectorAll('.cfj-tab');
    failBox = root.querySelector('.cfj-fail');
    doneBox = root.querySelector('.cfj-done'); calmBox = root.querySelector('.cfj-calm');
    gridBox = root.querySelector('.cfj-grid');
    plansBox = root.querySelector('.cfj-plans');
    closeBtn = panel;   // no X (2026-12-27, creator): a full page, so the logo, Escape and the browser's back button lead back

    root.addEventListener('click', function (e) {
      if (e.target.closest('[data-cfj-close]')) { e.preventDefault(); close(); return; }
      var t = e.target.closest('[data-cfj-plan]');
      if (t) {
        var k = t.getAttribute('data-cfj-plan');
        if (k !== cur) {
          ev('switch_' + k); show(k);
          if (INLINE) { try { history.replaceState(history.state, '', location.pathname + location.search + (k === 'year' ? '#year' : '')); } catch (e2) {} }
        }
        return;
      }
      if (e.target.closest('.cfj-alt-a')) ev('alt_whop_' + cur);
      if (e.target.closest('.cfj-fail-a')) ev('fail_whop_' + cur);
    });
    plansBox.addEventListener('keydown', function (e) {
      if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
      var k = cur === 'month' ? 'year' : 'month'; show(k); root.querySelector('[data-cfj-plan="' + k + '"]').focus();
    });
    document.addEventListener('keydown', function (e) {
      if (root.hidden || INLINE || bankOpen()) return;   /* Escape during the bank's check must not close the form: it cancels the payment */
      if (e.key === 'Escape') { close(); return; }
      if (e.key === 'Tab') {
        var f = [].slice.call(panel.querySelectorAll('button, a[href], iframe')).filter(function (x) { return x.offsetParent !== null; });
        if (!f.length) return;
        if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
        else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
      }
    });
  }

  /* Whop keeps its bank check (3-D Secure) dialog in body all the time, inert until the bank needs it */
  function bankOpen() {
    return [].some.call(document.querySelectorAll('dialog[data-element-challenge]'), function (d) { return d.open && getComputedStyle(d).pointerEvents !== 'none'; });
  }

  /* the hungry cat, peeking over the edge of the card box */
  var FILL = 'pick any. my cat eats all of them.', CAT = '<svg class="ct" viewBox="0 0 76 52"><defs><clipPath id="cfjCat"><rect x="0" y="-6" width="76" height="51"/></clipPath></defs><g clip-path="url(#cfjCat)"><g class="hd"><path d="M13 30C11 18 12 7 15 4 18 2 25 8 29 13 34 11.6 42 11.6 47 13 51 8 58 2 61 4 64 7 65 18 63 30 64 42 54 50 38 50 22 50 12 42 13 30Z" fill="#59607e"/><path d="M17 17C16.6 12 17 8.6 18 8 19.4 7.6 23 11 25 14 22 14.6 19 15.6 17 17ZM59 17C59.4 12 59 8.6 58 8 56.6 7.6 53 11 51 14 54 14.6 57 15.6 59 17Z" fill="#f7a8b8"/><path d="M34 13l1.4 6M38 12.4V20M42 13l-1.4 6" stroke="#3f4560" stroke-width="2.2" stroke-linecap="round"/><ellipse cx="38" cy="39.5" rx="11" ry="7.5" fill="#eef0f7"/><g class="hy" fill="none" stroke="#14151d" stroke-width="3.4" stroke-linecap="round"><path d="M19.5 32.500q6.500-8.500 13 0M43.500 32.500q6.500-8.500 13 0"/></g><g class="ey"><circle cx="26" cy="30" r="7.4" fill="#14151d"/><circle cx="50" cy="30" r="7.4" fill="#14151d"/><g fill="#fff"><circle cx="28.4" cy="27.2" r="2.7"/><circle cx="52.4" cy="27.2" r="2.7"/><circle cx="23.6" cy="33" r="1.4"/><circle cx="47.6" cy="33" r="1.4"/></g></g><g fill="#f7a8b8" opacity=".75"><ellipse cx="18.5" cy="38.5" rx="3.4" ry="2"/><ellipse cx="57.5" cy="38.5" rx="3.4" ry="2"/></g><path d="M35.8 35.6h4.4L38 38z" fill="#f28ca2" stroke="#f28ca2" stroke-linejoin="round"/><path d="M33.4 41.6q2.3-2.6 4.6-.6 2.3-2 4.6.6" fill="none" stroke="#3a3f58" stroke-width="1.5" stroke-linecap="round"/></g></g><g class="pw" fill="#eef0f7" stroke="#1a1a1a" stroke-width="1.4"><rect x="14" y="40.5" width="13" height="10" rx="5"/><rect x="49" y="40.5" width="13" height="10" rx="5"/></g></svg>';

  /* about 20 seconds on the payment page: the cat opens a tiny terminal to the right of the payment box and dances for food, about 20 seconds, once per visit. The window can be dragged. It leaves when they really start paying, not when they only pick an option (2026-12-28). */
  var HEAD = '   /\\_/\\   ', FACE = '  ( -_- )  ', UP = [' o /\\_/\\ o ', '  \\( -_- )/ '.slice(1), '   |   |   '], P = {
    walkA: [HEAD, FACE, '   |   |\\  ', '  /|   | o ', ' o |___|~  ', '   /   |   '], walkB: [HEAD, FACE, '  /|   |   ', ' o |   |\\  ', '  ~|___| o ', '   |   \\   '],
    upL: UP.concat(['  /   /    ', ' /___/ ~   ', '  |   \\    ']), upR: UP.concat(['    \\   \\  ', '   ~ \\___\\ ', '    /   |  ']),
    back: [HEAD, '  (     )  ', '  /|   |\\  ', ' o | ( | o ', '   |_)_|   ', '   |   |   '], beg: [HEAD, '  ( O.O )  ', '  /|   |\\  ', '  \\_>o<_/  ', '   |___|~  ', '   U   U   '], point: [HEAD, '  ( -_o )  ', '  /|   |--o', ' o |   |   ', '  ~|___|   ', '   /   \\   ']
  };
  var STEPS = 'walkA walkB walkA walkB upL upR upL upR upL upR upL upR back walkA back walkB upL upL upR upR upL upR upL upR point point point point point point'.split(' '), danced = false, box = null, REST = false, FREE = false;
  /* his day off, for somebody who joined without needing him (js/direct.js) */
  var NAP = [['           ', '        z  ', '      z    ', '  /\\_/\\__  ', ' ( -.- ) \\ ', '  "-"-"--~ '], ['         z ', '       Z   ', '      z    ', '  /\\_/\\__  ', ' ( -.- ) ) ', '  "-"-"--~ ']];
  function slow(ms) { var f = /^(localhost|127\.0\.0\.1)$/.test(location.hostname) && +(/[?&]dance=(\d+)/.exec(location.search) || [])[1]; return f || ms; }
  function undance(quick) { evict(quick); clearTimeout(dance.t); clearInterval(dance.i); var b = box; box = null; if (!b) return; b.classList.remove('on'); setTimeout(function () { b.remove(); }, quick ? 200 : 500); }
  /* right of the payment box, level with the card. Too narrow for that (phones, small windows): the bottom right corner */
  function seat(me, pre) {
    var m = root.querySelector('.cfj-main').getBoundingClientRect(), room = document.documentElement.clientWidth - m.right, w = Math.min(250, Math.round(room - 20));
    if (w >= 104) { me.classList.add('side'); me.style.width = w + 'px'; if (pre) pre.style.fontSize = (w * .112).toFixed(1) + 'px'; me.style.left = Math.round(m.right + Math.min(30, (room - w) / 2)) + 'px'; me.style.top = Math.round(Math.max(128, Math.min(root.querySelector('.cfj-joke').getBoundingClientRect().top - 10, innerHeight - me.offsetHeight - 16))) + 'px'; if (w < 160) me.classList.add('sm'); }
  }
  function dance() {
    var f = coBox.querySelector('iframe'); if (danced || box || !f || REST && !FREE || PAY && PAY.done || root.hidden || root.classList.contains('cfj-is-done')) return;
    if (document.hidden || VID || bankOpen() || document.querySelector('.hm.over')) { dance.t = setTimeout(dance, 3000); return; }
    if (api.hold ? api.hold() : Date.now() - filmAt < 16000 || FR && FR.lock && navigator.userActivation && navigator.userActivation.isActive) { dance.t = setTimeout(dance, 700); return; }   // not while they are typing
    danced = true; var nap = !!api.nap; ev(nap ? 'cat_nap' : 'cat_dance', 0); var n = 0, still = matchMedia('(prefers-reduced-motion: reduce)').matches, body = STEPS.filter(function (x) { return x !== 'point'; }), all = body.concat(body, body, ['point', 'point', 'point', 'point', 'point', 'point', 'point', 'point']);
    box = h('div', 'cfj-cat', '<b><i></i><i></i><i></i>hungry_cat.sh</b><pre></pre><small>' + (nap ? 'day off' : 'will dance for food') + '</small>'); box.setAttribute('aria-hidden', 'true'); root.appendChild(box); var pre = box.querySelector('pre'), me = box; drag(me);
    var draw = function () { if (nap) { pre.textContent = NAP[(n >> 2) % 2].join('\n'); return; } var p = P[me.beg > Date.now() ? 'beg' : still ? 'point' : all[Math.min(n, all.length - 1)]]; pre.textContent = p.join('\n'); if (LORD) LORD.step(p, n); }; me.draw = draw; draw();
    seat(me, pre); unfilm();
    me.offsetWidth; var wait = api.cat && api.cat() || 0; setTimeout(function () { if (box === me) { n = 0; me.classList.add('on'); } }, wait);   // he says "here's my cat" and there it is
    dance.i = setInterval(function () { n++; if (n > all.length + 2) { if (me.held || api.stay && api.stay()) n = 0; else return undance(); } draw(); }, 300);
  }

  /* ---------- one small gag per line (2026-12-28, creator) ----------
     js/hackme.js calls these on the exact word. Nothing here covers the card fields, takes a click (except the two dancers, a tap sends them away) or outlives the line. All of it goes when they start paying. */
  var LORD = null, GLOW = null, PROP = null;
  function off(b, quick) { if (!b) return; b.classList.remove('on'); setTimeout(function () { b.remove(); }, quick ? 200 : 600); }
  function tidy(quick, all) { if (GLOW && (!GLOW.stay || quick || all)) { off(GLOW, true); GLOW = null; } off(PROP, quick); PROP = null; }   // the glow that waits for them outlives his lines
  function evict(quick) { var l = LORD; LORD = null; if (l) off(l.b, quick); }
  function prop(cls, html) { off(PROP, true); var p = PROP = h('div', 'cfj-prop ' + cls, html), l = root.querySelector('.jn-left'), q = l && l.getBoundingClientRect(); p.setAttribute('aria-hidden', 'true'); root.appendChild(p); if (q && innerWidth > 980 && q.width > 200) p.style.left = Math.round(q.left + (q.width - p.offsetWidth) * .5) + 'px'; p.offsetWidth; p.classList.add('on'); return p; }
  /* the rectangle round the card number, the date and the CVC. Same measuring as the note above: the fields start 61 px under it. */
  function glow(word, stay) {
    if (stay && GLOW && GLOW.stay) return;
    var f = coBox.querySelector('iframe'), n = root.querySelector('.cfj-joke'); if (!f || PAY && (PAY.done || PAY.other)) return; off(GLOW, true); var a = f.getBoundingClientRect(), b = n.parentNode.getBoundingClientRect(), g = GLOW = h('div', 'cfj-glow' + (stay ? ' long' : ''), word ? '<em>' + word + '</em>' : '');
    g.stay = !!stay; var put = function () { var x = coBox.querySelector('iframe'); if (!x) return; a = x.getBoundingClientRect(); b = n.parentNode.getBoundingClientRect(); var t = Math.round(a.top - b.top + 389 + wraps(a.width) + (codeFor(cur) ? 21 : 0)) + 'px', l = Math.round(a.left - b.left + 37) + 'px', w = Math.round(a.width - 74) + 'px'; if (g.style.top !== t) g.style.top = t; if (g.style.left !== l) g.style.left = l; if (g.style.width !== w) g.style.width = w; };
    g.setAttribute('aria-hidden', 'true'); put(); n.parentNode.appendChild(g); g.offsetWidth; g.classList.add('on');
    /* on a phone the card is further down: bring it into view, but only for somebody who hasn't moved the page */
    var q = g.getBoundingClientRect(), box = root; while (box && box !== document.body && !(box.scrollHeight > box.clientHeight + 4 && /auto|scroll/.test(getComputedStyle(box).overflowY))) box = box === root ? root.querySelector('.cfj-panel') : null;
    if (box && box.scrollTop < 30 && q.bottom > innerHeight - 20) box.scrollTo({ top: box.scrollTop + q.top - innerHeight * .42, behavior: CALM ? 'auto' : 'smooth' });
    var t0 = Date.now(), end = setInterval(function () {
      var x = coBox.querySelector('iframe'); if (GLOW === g && stay && !(x && document.activeElement === x) && !(PAY && (PAY.done || PAY.other))) { g.classList.toggle('on', !!x && !root.classList.contains('cfj-loading')); put(); return; }   // it stays until they click into the form (2027-01-01, creator), also after switching to yearly
      if (GLOW === g && !stay && Date.now() - t0 < 3400) return; clearInterval(end); if (GLOW === g) { off(g); GLOW = null; } }, 200);
  }
  var GAG = {
    film: function () { film(); }, card: function () { glow(''); }, thingy: function () { glow('this thingy'); }, tidy: function () { tidy(); },
    pass: function () { prop('cfj-pass', '<b><i></i><i></i><i></i>passwords.txt</b><p><s>password123</s><u>password1234</u></p><p><s>ilovemycat</s><u>ilovemycat2</u></p><small>unhackable.</small>'); setTimeout(function () { if (PROP) PROP.classList.add('one'); }, 420); },
    both: function () { if (PROP) PROP.classList.add('one', 'two'); },
    knock: function () { var m = root.querySelector('.cfj-main'); if (CALM || !m.animate) return; m.animate([{ transform: 'none' }, { transform: 'translate(-3px,2px) rotate(-.12deg)' }, { transform: 'translate(2px,-1px)' }, { transform: 'none' }], { duration: 170, easing: 'ease-out' }); },
    rent: function () { prop('cfj-rent', '<b>RENT</b><p>3 months late.<br>I know you\'re in there.<br>I can hear you talking.</p><i>- your landlord</i>'); },
    hide: function () { if (PROP) PROP.classList.add('yank'); off(PROP); PROP = null; },
    beg: function () { if (!box) return; box.beg = Date.now() + 3600; box.draw(); var t = box.querySelector('small'), o = 'will dance for food', b = box; t.textContent = 'please?'; setTimeout(function () { if (t.textContent === 'please?') t.textContent = o; }, 3600); },
    lord: function () {
      if (!box || LORD) return; var c = box.getBoundingClientRect(), side = box.classList.contains('side'), b = h('div', 'cfj-cat cfj-lord' + (side ? ' side' : '') + (box.classList.contains('sm') ? ' sm' : ''), '<b><i></i><i></i><i></i>landlord.sh</b><pre></pre><small>where is my rent</small>'), pre = b.querySelector('pre'), cp = box.querySelector('pre');
      b.setAttribute('aria-hidden', 'true'); root.appendChild(b); pre.style.fontSize = cp.style.fontSize; var L = LORD = { b: b, party: false, step: function (p, n) {
        pre.textContent = (L.party ? p.map(function (x) { return x.replace('/\\_/\\', '_[=]_').replace(/-_-|O\.O|-_o/, 'omo').replace('~', ' ').replace(/\|   \|/, '| ! |'); }) : ['   _[=]_   ', '  ( omo )  ', '  /| ! |\\  ', ' / | ! | \\ ', '   |___|   ', n % 2 ? '   |   |   ' : '   |   \\_  ']).join('\n'); } };
      L.step(P.walkA, 0); if (!side) { b.style.left = Math.max(8, Math.round(c.left - c.width - 10)) + 'px'; b.style.width = c.width + 'px'; } if (side) { b.style.width = c.width + 'px'; b.style.left = c.left + 'px'; b.style.top = Math.round(c.top - b.offsetHeight - 12 > 84 ? c.top - b.offsetHeight - 12 : Math.min(c.bottom + 12, innerHeight - b.offsetHeight - 8)) + 'px'; } drag(b, evict); b.offsetWidth; b.classList.add('on');
    },
    party: function () { if (!LORD) return; LORD.party = true; LORD.b.querySelector('small').textContent = 'ok this is fun'; if (box) box.draw(); },
    forgot: function () { if (LORD) LORD.b.querySelector('small').textContent = 'rent: forgotten'; },
    /* joining without the game */
    here: function (n) { if (root.hidden || document.activeElement === coBox.querySelector('iframe')) return; if (root.classList.contains('cfj-loading')) { if (!(n > 12)) setTimeout(function () { GAG.here((n || 0) + 1); }, 500); return; } glow('', true); },   // his line is over, now it's their turn
    speech: function () { prop('cfj-speech', '<div class="w"><b><i></i><i></i><i></i>speech_final_v7.txt</b><p>Dear future hacker,</p><p>I know you have doubts.</p><p>(wait for applause)</p><small>page 1 of 14</small></div><svg class="bin" viewBox="0 0 64 64"><g class="lid"><rect x="11" y="13.5" width="42" height="7" rx="3" fill="#c3cddd"/><path d="M25 13.5V10a3 3 0 0 1 3-3h8a3 3 0 0 1 3 3v3.5" fill="none" stroke="#c3cddd" stroke-width="3"/></g><path d="M15 20h34l-3 35a4 4 0 0 1-4 3.7H22a4 4 0 0 1-4-3.7z" fill="#8e9bb3"/><path d="M25 27l1.2 24M32 27v24M39 27l-1.2 24" stroke="#5a667c" stroke-width="2.5" stroke-linecap="round"/></svg>'); },
    crumple: function () { if (PROP) { var p = PROP; setTimeout(function () { p.classList.add('gone'); }, 750); } },
    clean: function () { prop('cfj-pass cfj-clean', '<b><i></i><i></i><i></i>clean_up.sh</b><p>$ rm -rf pizza_boxes</p><p class="r">14 boxes removed</p><p>$ mv dirty_laundry .hidden</p><p class="r">done</p><small>nothing to see here.</small>'); PROP.classList.add('one'); },
    laundry: function () { if (PROP) PROP.classList.add('two'); }, nothing: function () { if (PROP) PROP.classList.add('three'); }, wake: function () { wake(); }
  };

  /* ---------- the video (2027-01-01, creator): everything inside in two minutes, shared by the homepage and the payment page ----------
     cfJoin.watch('home' | 'pay' | ...). It only ever plays after a click, with sound (muted + captions for somebody who muted the site). While it is open nobody talks and no gag starts: api.bank() is true. On the payment page the form stays exactly as they left it underneath. */
  var VID = null, FILM = null, filmed = false, filmAt = 0, VBACK = null, V0 = ROOT + 'assets/video/inside';
  function seenFilm() { return ss('cf-film') === '1'; }
  function watch(from) {
    if (VID) return; unfilm(true); var pay = from !== 'home', last = document.activeElement, t0 = Date.now(), mark = 0, mute = ls('cf-vol') === '0', b = VID = h('div', 'cfv',
      '<div class="cfv-in"><div class="cfv-f"><video controls playsinline preload="auto" controlslist="nodownload noremoteplayback" disablepictureinpicture width="1920" height="1080" poster="' + V0 + '.webp" src="' + V0 + '.mp4"><track kind="captions" srclang="en" label="English" src="' + V0 + '.vtt"></video><p class="cfv-err" hidden>The video didn\'t load. Check your internet and <button type="button">try again</button>.</p></div>' +
      '<div class="cfv-b"><a class="cfv-go" href="' + ROOT + 'join/" data-t="vid_join">Join the family <span aria-hidden="true">→</span></a>' + (pay ? '' : '<a class="cfv-hack" href="' + ROOT + 'hackme/" data-t="vid_hack">or hack my laptop first</a>') + '</div></div><button type="button" class="cfv-x" aria-label="Close the video"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5 5 19"/></svg></button>');
    b.setAttribute('role', 'dialog'); b.setAttribute('aria-modal', 'true'); b.setAttribute('aria-label', 'Everything inside the Academy, a two minute video'); document.body.appendChild(b); document.documentElement.classList.add('cfv-on');
    var v = b.querySelector('video'), err = b.querySelector('.cfv-err'); v.volume = .6; v.muted = mute; v.textTracks[0].mode = mute ? 'showing' : 'hidden';
    v.addEventListener('volumechange', function () { if (!v.muted && v.textTracks[0].mode === 'showing' && mute) { mute = false; v.textTracks[0].mode = 'hidden'; } });
    v.addEventListener('timeupdate', function () { if (v.currentTime > 20) ss('cf-film', '1'); var q = v.currentTime / (v.duration || 144) * 4 | 0; if (q > mark && q < 4) { mark = q; ev('vid_' + from + '_' + q * 25, 0); } });
    v.addEventListener('ended', function () { ev('vid_' + from + '_end', 0); b.classList.add('end'); if (document.fullscreenElement) document.exitFullscreen().catch(function () {}); }); v.addEventListener('play', function () { b.classList.remove('end'); });
    v.addEventListener('error', function () { err.hidden = false; }); err.querySelector('button').addEventListener('click', function () { err.hidden = true; v.load(); v.play().catch(function () {}); });
    b.from = from; b.last = last; b.t0 = t0; ev('vid_' + from, 0); if (api.film) api.film(true);
    b.addEventListener('click', function (e) {
      var a = e.target.closest('a'); if (e.target === b || e.target.closest('.cfv-x')) return unwatch(); if (!a || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return; e.preventDefault(); e.stopPropagation();
      if (pay) return unwatch(function () { GAG.here(); }); var hack = a.classList.contains('cfv-hack'), href = a.href;
      unwatch(function () { var g = document.querySelector('.hd2-go'); if (hack) { if (g) g.click(); else location.href = href; return; } open('month', { reward: earned() }); if (!earned() && window.cfDirect && !root.classList.contains('cfj-wait')) window.cfDirect.open(root); });
    });
    try { history.pushState(Object.assign({}, history.state, { cfv: 1 }), ''); b.pushed = true; } catch (e) {}   // the back button of the phone closes the video, not the page
    b.offsetWidth; b.classList.add('on'); var p = v.play(); if (p && p.catch) p.catch(function () {}); try { v.focus({ preventScroll: true }); } catch (e) {}
  }
  function unwatch(then, popped) {
    var b = VID; if (!b) return; VID = null; var v = b.querySelector('video'), ms = Date.now() - b.t0; v.pause(); ev('vid_' + b.from + '_close', v.currentTime | 0); b.classList.remove('on'); document.documentElement.classList.remove('cfv-on'); setTimeout(function () { v.removeAttribute('src'); v.load(); b.remove(); }, 260);
    if (api.film) api.film(false, ms); if (b.last && b.last.isConnected && b.last.focus) try { b.last.focus({ preventScroll: true }); } catch (e) {}
    var go = function () { VBACK = null; if (then) then(); }; if (popped || !b.pushed) return go(); VBACK = go; setTimeout(function () { if (VBACK === go) go(); }, 500); try { history.back(); } catch (e) { go(); }
  }
  window.addEventListener('popstate', function (e) { if (VBACK) { e.stopImmediatePropagation(); VBACK(); } else if (VID) { e.stopImmediatePropagation(); unwatch(null, true); } }, true);
  window.addEventListener('keydown', function (e) { if (!VID) return; if (e.key === 'Escape') { e.preventDefault(); e.stopImmediatePropagation(); if (!document.fullscreenElement) unwatch(); return; } if (e.key !== 'Tab') return; var f = [].slice.call(VID.querySelectorAll('video, a, button')).filter(function (x) { return x.offsetWidth; }), i = f.indexOf(document.activeElement); if (i < 0 || i === f.length - 1 && !e.shiftKey && document.activeElement.tagName !== 'VIDEO') { e.preventDefault(); f[0].focus(); } }, true);
  document.addEventListener('click', function (e) { var a = e.target.closest && e.target.closest('[data-watch]'); if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return; e.preventDefault(); watch(a.getAttribute('data-watch')); });

  /* the first easter egg on the payment page: a small window with the video, where the cat will be later. It stays until they watch it, close it, start paying, or the cat needs the place. Once per visit, never while they type, not for somebody who has seen the video. */
  function film() {
    var f = coBox.querySelector('iframe'); clearTimeout(film.t); if (filmed || FILM || VID || box || seenFilm() || REST || !f || root.hidden || PAY && PAY.done || root.classList.contains('cfj-is-done')) return;
    if (document.hidden || bankOpen() || FR && FR.lock && navigator.userActivation && navigator.userActivation.isActive) { film.t = setTimeout(film, 700); return; }
    filmed = true; filmAt = Date.now(); ev('egg_video', 0); var b = FILM = h((INLINE ? document : root).querySelector('.jn-get') && innerWidth > 980 ? 'li' : 'div', 'cfj-cat cfj-film', '<b><i></i><i></i><i></i>inside.mp4</b><button type="button" class="pl" aria-label="Watch what\'s inside, a two minute video"><img src="' + V0 + '-sm.webp" alt="" width="480" height="270"><span aria-hidden="true"></span><em aria-hidden="true">2:23</em></button><small>watch what\'s inside</small><button type="button" class="x" aria-label="Close">×</button>');
    root.appendChild(b);
    /* on a computer: the empty space between the list and the payment box, so it covers nothing and scrolls with the page. No room or scrolled away: right of the payment box or in the corner, like the cat */
    var q = (INLINE ? document : root).querySelector('.jn-get'), l = q && q.getBoundingClientRect(), m = root.querySelector('.cfj-main').getBoundingClientRect(), x = 0, w = 0; if (l && innerWidth > 980) { [].forEach.call(q.querySelectorAll('b, span'), function (n) { var g = document.createRange(); g.selectNodeContents(n); x = Math.max(x, g.getBoundingClientRect().right); }); w = Math.min(280, m.left - x - 44); if (w < 160) w = m.left - x - 22; }
    if (w >= 118 && l.top > 60 && l.bottom < innerHeight) { q.appendChild(b); b.classList.add('in'); b.style.width = Math.round(w) + 'px'; b.style.left = Math.round(x - l.left + (m.left - x - w) / 2) + 'px'; b.style.top = Math.round((l.height - b.offsetHeight) / 2) + 'px'; } else { seat(b); if (!b.classList.contains('side')) film.t = setTimeout(function bye() { if (FILM !== b) return; if (VID) film.t = setTimeout(bye, 3000); else unfilm(); }, 15000); }   // in the corner it lies over the form: it leaves by itself, or as soon as they start on the form
    b.querySelector('.pl').addEventListener('click', function () { watch('pay'); }); b.querySelector('small').addEventListener('click', function () { watch('pay'); }); b.querySelector('.x').addEventListener('click', function () { ev('egg_video_x', 0); unfilm(); }); b.offsetWidth; b.classList.add('on');
  }
  function unfilm(quick) { clearTimeout(film.t); var b = FILM; FILM = null; off(b, quick); }

  /* they paid: the cat wakes up and dances after all */
  function wake() {
    undance(true); if (!root || root.hidden) return; var b = h('div', 'cfj-cat', '<b><i></i><i></i><i></i>hungry_cat.sh</b><pre></pre><small>new human</small>'), pre = b.querySelector('pre'), n = 0, W = ['beg', 'beg', 'beg'].concat(STEPS.slice(0, 22)), draw = function () { pre.textContent = P[CALM ? 'beg' : W[n < 3 ? n : 3 + (n - 3) % 22]].map(function (x) { return x.replace('-_-', '^_^'); }).join('\n'); };
    b.setAttribute('aria-hidden', 'true'); root.appendChild(b); draw(); box = b; drag(b); b.offsetWidth; b.classList.add('on'); dance.i = setInterval(function () { n++; if (box !== b) return; if (n > 50 && !b.held) undance(); else draw(); }, 300);
  }

  /* pick the window up and put it anywhere. A tap without moving closes it, so on a phone it is never in the way. */
  function drag(b, bye) {
    var x, y, l, t, moved = false, note = b.querySelector('small'), old = note.textContent;
    b.addEventListener('pointerdown', function (e) { if (e.button) return; e.preventDefault(); var r = b.getBoundingClientRect(); x = e.clientX; y = e.clientY; l = r.left; t = r.top; moved = false; b.held = true; try { b.setPointerCapture(e.pointerId); } catch (_) {} });
    b.addEventListener('pointermove', function (e) {
      if (!b.held) return; if (!moved) { if (Math.abs(e.clientX - x) + Math.abs(e.clientY - y) < 5) return; moved = true; b.classList.add('drag'); note.textContent = 'put me down.'; b.style.right = 'auto'; b.style.bottom = 'auto'; }
      b.style.left = Math.max(6, Math.min(document.documentElement.clientWidth - b.offsetWidth - 6, l + e.clientX - x)) + 'px'; b.style.top = Math.max(INLINE ? 76 : 6, Math.min(innerHeight - b.offsetHeight - 6, t + e.clientY - y)) + 'px';
    });
    var up = function () { if (!b.held) return; b.held = false; b.classList.remove('drag'); if (moved) { if (note.textContent === 'put me down.') note.textContent = old; } else (bye || undance)(); }; b.addEventListener('pointerup', up); b.addEventListener('pointercancel', up);
  }

  /* the handwritten note and the hungry cat on top of the payment options, for every way to pay: no arrow, it only pointed at the card (2026-12-28).
     Whop's form is a frame we can't look into, so the place is measured: the box with the options starts 20 px above this point, 16 more where the header wraps on phones, 21 more with a struck-through price. */
  function joke() {
    var n = root.querySelector('.cfj-joke'), f = coBox.querySelector('iframe'); clearTimeout(joke.t); n.classList.remove('on'); n.classList.remove('fed'); n.querySelector('span').textContent = FILL; if (!f || root.hidden) return; watchPay();
    joke.t = setTimeout(function () {
      if (root.hidden || root.classList.contains('cfj-loading') || document.activeElement === f || !f.isConnected) return;
      if (REST) return; var a = f.getBoundingClientRect(), b = n.parentNode.getBoundingClientRect(); n.style.top = Math.round(a.top - b.top + 410 + wraps(a.width) + (codeFor(cur) ? 21 : 0) - 82) + 'px'; n.style.right = Math.round(b.right - a.right + 46) + 'px'; n.classList.add('on');
    }, 900);
    var since = Date.now() - openedAt, at = function (ms) { return Math.max(700, slow(ms) - since); };
    if (!filmed) { clearTimeout(film.t); film.t = setTimeout(function () { if (!api.hold) film(); }, at(12000)); }   // where he talks (js/direct.js, js/hackme.js) the video comes on his word
    if (!danced) { clearTimeout(dance.t); dance.t = setTimeout(dance, at(21000)); }
    frame(at(55000));
  }
  /* somebody clicked into the form: the arrow and the cat leave. Safari doesn't always report the blur, so it is also checked four times a second while one of them is showing. */
  /* The frame round the whole payment form, whatever they pay with (2026-12-28). It rests as a thin quiet line. When the mouse arrives, a bright line runs both ways round the form from the point it came in and meets on the other side.
     Clicking into the form makes it snap shut: a small press, a flash, a click you can hear in the game, and the hungry cat gets fed. Whop's form is another site's page, so all this can see is the mouse coming in and the form taking the focus. */
  var FR = null, CALM = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  function frame(warmAt) {
    var f = root.querySelector('.cfj-fr'); if (FR || root.classList.contains('cfj-is-done')) return;
    FR = { f: f, l: f.querySelector('.l'), shut: false, lock: false, n: 0 }; f.classList.add('on'); FR.g = setTimeout(function () { f.classList.add('warm'); }, warmAt);
  }
  /* where on the frame a point is, 0 to 100, clockwise from the top left */
  function along(x, y) {
    var r = FR.f.getBoundingClientRect(), w = r.width, h = r.height, p = 2 * (w + h), px = Math.max(0, Math.min(w, x - r.left)), py = Math.max(0, Math.min(h, y - r.top)), d = [py, w - px, h - py, px], i = d.indexOf(Math.min.apply(0, d));
    return 100 * [px, w + py, w + h + w - px, 2 * w + h + h - py][i] / p;
  }
  function shut(e) {
    var r = FR; if (!r || r.shut) return; clearTimeout(r.t); r.shut = true; if (r.cl) r.cl.cancel(); r.f.classList.add('shut'); var b = r.f.getBoundingClientRect(), k = along(e ? e.clientX : b.right, e ? e.clientY : b.top + 420);
    if (!CALM && r.l.animate) r.cl = r.l.animate([{ strokeDasharray: '0 100', strokeDashoffset: -k }, { strokeDasharray: '100 0', strokeDashoffset: 50 - k }], { duration: 560, easing: 'cubic-bezier(.45,0,.15,1)', fill: 'forwards' });
    if (r.n++ === 0) { ev('frame_closed', 0); if (e && api.tick) setTimeout(function () { if (FR === r && r.shut && !r.lock) api.tick('close'); }, 500); }
  }
  function unshut() { var r = FR; if (!r || r.lock || !r.shut) return; clearTimeout(r.t); r.t = setTimeout(function () { if (FR === r && !r.lock) { r.shut = false; r.f.classList.remove('shut'); } }, 350); }
  function snap() {
    var r = FR; if (FILM && !FILM.classList.contains('in') && !FILM.classList.contains('side')) unfilm(); if (!r || r.lock) return; shut(); clearTimeout(r.t); r.lock = true; r.f.classList.add('lock'); if (api.tick) api.tick('lock'); if (CALM || !r.f.animate) return;
    r.f.animate([{ transform: 'scale(1.022,1.011)' }, { transform: 'scale(.99,.995)', offset: .45 }, { transform: 'none' }], { duration: 380, easing: 'cubic-bezier(.3,.7,.3,1)' }); r.f.classList.add('hit');
  }
  function unframe() { var r = FR; FR = null; if (!r) return; clearTimeout(r.t); clearTimeout(r.g); if (r.cl) r.cl.cancel(); r.f.classList.remove('on', 'shut', 'hit', 'lock', 'warm'); }
  function touched() { var a = document.activeElement; if (!root || !a || a.tagName !== 'IFRAME' || !coBox.contains(a)) return; snap(); }

  /* ---------- choosing or paying? (2026-12-28, creator: the cat stays while they pick an option and leaves when they do the real thing: type the card number, fill in the bank part, press pay) ----------
     Whop's form is another site's page, so nothing in it can be read. What does come out: Whop's own "somebody clicked in here" message, a new height when another option opens, and the browser's yes or no to "was there a click or a key in the last 5 seconds".
     The card number sits in a second, locked frame that never sends that message. So a click or key without a message = the card number. With another option open, the next click that doesn't switch the option = the bank part or the pay button.
     If Whop ever stops sending the message, the first click counts as paying: the cat leaves early and nothing breaks. */
  var PAY = null, UA = navigator.userActivation;
  function watchPay() { var f = coBox.querySelector('iframe'); PAY = f && { f: f, h: f.offsetHeight, base: 0, pd: 0, n: 0, here: Date.now(), rise: 0, a: false, other: false, moved: false, on: 0, in2: 0, sum: 0 }; }
  function started() { if (!PAY || PAY.done) return; PAY.done = true; clearTimeout(PAY.t); clearTimeout(dance.t); clearTimeout(joke.t); ev('pay_started', 0); tidy(false, true); unfilm(); undance(); feed(); }
  function feed() {
    var n = root.querySelector('.cfj-joke'); if (!n.classList.contains('on') || n.classList.contains('fed')) return;
    n.classList.add('fed'); n.querySelector('span').textContent = 'good human.'; setTimeout(function () { n.classList.remove('on'); setTimeout(function () { n.classList.remove('fed'); }, 400); }, 2600);
  }
  window.addEventListener('message', function (e) {
    var p = PAY, d = e.data; if (!p || p.done || !d || typeof d !== 'object' || e.source !== p.f.contentWindow || !/^https:\/\/([\w-]+\.)*whop\.com$/.test(e.origin)) return; var now = Date.now();
    if (d.whop === 'frame-pointerdown') {
      p.pd = now; p.n++; p.moved = false; p.was = p.h; if (!p.base) p.base = p.h; clearTimeout(p.t);
      p.t = setTimeout(function () { if (PAY !== p) return; if (p.moved) p.other = Math.abs(p.h - p.base) > 25; else if (p.other && ++p.in2 > 1) started(); }, 900);   // the second click inside the bank part, one is only looking
    } else if (d.whop === 'resize' && d.height > 200) {
      if (p.n && now - p.pd > 900 && d.height - p.h > 150 && !p.other && document.activeElement === p.f) { started(); return; }   // email filled in, then into the card: the form grows with no click reported (Edge can still be counting the email's keys then)
      p.h = d.height; if (now - p.pd < 900 && Math.abs(p.h - p.was) > 25) p.moved = true; }
  });
  ['pointerdown', 'pointerup', 'touchend', 'keydown', 'click'].forEach(function (k) { window.addEventListener(k, function () { if (PAY) PAY.here = Date.now(); }, true); });
  setInterval(function () {
    var p = PAY; if (!p || p.done || !root || root.hidden) return; var now = Date.now(), inside = document.activeElement === p.f, a = UA ? UA.isActive : inside, loud = Math.max(p.pd, p.here);
    if (inside && !p.in) p.on = now; p.in = inside; if (!a && p.a) p.fall = now; if (a && !p.a) { if (p.fall && now - p.fall < 500) p.here = now; else p.rise = now; } p.a = a;   // off and straight back on = the browser blinking, not a person
    if (!inside || !a || p.other || p.t && now - p.pd < 1000 || document.querySelector('.hm.over')) return;   // ACH open: Whop's bank part sets this signal off by itself after 5-7 s, but it reports every real click, so only those count
    /* One click is not paying (2026-12-28: he clicked the card field once to look, and the cat and the landlord never came). Measured: a single click keeps the browser's signal on for 7 s in Edge and 9 s in Safari,
       typing keeps it on until 5 s after the last key. So: 11 s without a break, or 28 s altogether (the card field sets it off by itself now and then), is somebody filling it in. */
    if (!UA) { if (now - p.on > 25000 && now - p.pd > 25000) started(); return; }
    if (now - p.pd > 9000) p.sum += 150;
    if (p.sum > 28000 || now - Math.max(loud, p.on, p.rise) > (p.n === 1 && loud === p.pd ? 20000 : 11000)) started();   // the first click is usually the email, which isn't paying yet
  }, 150);
  window.addEventListener('blur', function () { setTimeout(touched, 0); });
  setInterval(function () { if (root && !root.hidden && FR && !FR.lock) touched(); }, 250);

  /* 2027-01-01, creator: the payment icons were too small and the card logos sat on top of each other. Whop draws them, this is its own `classes` setting (docs.whop.com/elements/latest/appearance). If Whop ever renames a part, the icons just look the way they did */
  var ICONS = {
    '.whop-PaymentMethodIcon': { 'min-width': '45px', 'min-height': '28px', margin: '-5px 5px -5px 0px' },   // the row keeps its height, so the glow still fits
    '.whop-PaymentMethodIcon > span': { 'min-width': '45px', 'min-height': '28px', 'border-radius': '5px' }
  };
  /* Visa, Mastercard, Amex, Discover side by side, each one whole, until the number says which one it is. Then Whop shows that one alone, as always. Phones have less room next to the number, so they are smaller there */
  var LOGO = innerWidth >= 480 ? [20, 26] : innerWidth >= 385 ? [16, 18] : [13, 13];
  [1, 2, 3, 4].forEach(function (n) { ICONS['.whop-CardFieldInput > div > div > span[style*=translateX]:nth-of-type(' + n + ')'] = { width: LOGO[0] + 'px', height: LOGO[0] + 'px', 'margin-right': (4 - n) * (LOGO[1] - 12) + 'px' }; });
  ICONS['.whop-CardFieldInput > div > div > span[style*=translateX] > span:nth-child(2)'] = { opacity: '1' };

  /* how far the card box moves down when Whop's two lines above it wrap on a narrow phone (measured 2027-01-01 with the headline "The best hacking community on the internet. No BS."; measure again when that changes: store-video60/site/wrap.py) */
  function wraps(w) { return w < 278 ? 72 : w < 289 ? 52 : w < 329 ? 32 : w < 364 ? 16 : 0; }

  function skeleton() {
    coBox.innerHTML = '<div class="cfj-skel" aria-label="Loading the checkout"><i></i><i></i><i class="w"></i><i></i><i class="b"></i></div>';
  }

  /* people who paid on a phone get a link to the Whop app. Not inside the Whop app itself or another app's browser: those don't call themselves Safari, or say "wv". */
  function phoneApp() {
    var u = navigator.userAgent;
    if (!/Safari\//.test(u) || /; wv\)/.test(u)) return '';
    return /iPhone|iPod/.test(u) ? 'https://apps.apple.com/app/id1600181492' : /Android.*Mobile/.test(u) ? 'https://play.google.com/store/apps/details?id=com.whop.whopapp' : '';
  }
  /* the way in after paying: on a phone one button to the app, with the browser as a small way out; everywhere else the academy itself */
  function wayIn() {
    var u = phoneApp(), web = 'https://whop.com/login/?next=/cyberflow/exp_WdexCvz0d7krBD/app/';   // signed in: straight to Start Here. not signed in: Whop's sign-in first, never the locked page
    return u ? '<a class="cfj-btn" data-t="app_paid" href="' + u + '" target="_blank" rel="noopener">Open the academy in the app <span aria-hidden="true">→</span></a><a class="cfj-link" data-t="app_no" href="' + web + '" rel="noopener">Use the browser instead</a>'
      : '<a class="cfj-btn" href="' + web + '" rel="noopener">Open the academy <span aria-hidden="true">→</span></a>';
  }

  function returnUrl(k) {
    var c = codeFor(k);
    var u = location.origin + location.pathname + '?cfj=' + k + (reward ? '&cfjr=1' : c ? '&cfjc=' + encodeURIComponent(c) : '');
    return /^https:|^http:\/\/(localhost|127\.0\.0\.1)/.test(u) ? u : undefined;
  }
  function meta() {
    var src = ss('cf-pulse-src') || 'direct', sid = ss('cf-pulse-sid') || '';
    return { src: src, sid: sid };
  }

  function show(k) {
    cur = k;
    [].forEach.call(tabs, function (t) {
      var tk = t.getAttribute('data-cfj-plan'), on = tk === k;
      t.setAttribute('aria-selected', on ? 'true' : 'false'); t.tabIndex = on ? 0 : -1;
      var c = codeFor(tk);
      t.querySelector('span').textContent = !c ? PLANS[tk].price + ' ' + PLANS[tk].note : c === RCODE && PLANS[tk].rprice ? PLANS[tk].rprice + ' ' + PLANS[tk].rnote : c + ' applied';
    });
    var whopHref = hrefFor(k);
    root.querySelector('.cfj-alt-a').href = whopHref;
    root.querySelector('.cfj-fail-a').href = whopHref;
    failBox.hidden = true;
    if (coKey === k + codeFor(k)) { if (!root.classList.contains('cfj-loading')) { ev('ready_' + k, 0); joke(); } return; }   // already there
    mount(k);
  }

  var coKey = null;
  function mount(k) {
    var p = PLANS[k], ec = codeFor(k);
    if (co) { try { co.destroy(); } catch (e) {} co = null; }
    coKey = k + ec;
    skeleton(); root.querySelector('.cfj-joke').classList.remove('on'); unframe();
    clearTimeout(slowT);
    var mine = {};
    show.tok = mine;
    slowT = setTimeout(function () { if (show.tok === mine && root.classList.contains('cfj-loading')) fail('slow'); }, 15000);
    root.classList.add('cfj-loading');
    loadSdk().then(function (WE) {
      if (show.tok !== mine) return;
      if (!whop) whop = WE({ appearance: { theme: { appearance: 'dark', accentColor: 'yellow', grayColor: 'gray' }, variables: { '--radius': '10px' }, classes: ICONS } });
      var m = meta();
      co = whop.checkout.create({
        plan: p.plan,
        promoCode: ec || undefined,
        returnUrl: returnUrl(k),
        attribution: { trackingLinkId: p.trk, utmSource: 'website', utmMedium: 'onsite_checkout', utmCampaign: m.src.slice(0, 60) },
        metadata: { site_src: m.src.slice(0, 60), site_sid: m.sid || 'none', site_page: location.pathname.slice(0, 60), site_code: ec || 'none' },
        onLoadingChange: function (s) { var l = s && typeof s === 'object' ? s.loading : s; if (show.tok === mine && l === false) ready(); },
        onComplete: function (c) { paid(k, c && (c.paymentId || c.receiptId || c.sessionId)); }
      });
      var slot = h('div', 'cfj-slot');
      coBox.appendChild(slot);
      co.create('checkout').mount(slot);
      var poll = setInterval(function () {
        if (show.tok !== mine || !root.classList.contains('cfj-loading')) { clearInterval(poll); return; }
        var f = slot.querySelector('iframe'); if (f && f.offsetHeight > 300) { clearInterval(poll); setTimeout(ready, 400); }
      }, 250);
    }).catch(function () { if (show.tok === mine) fail('sdk'); });
  }

  function ready() {
    if (!root.classList.contains('cfj-loading')) return;
    root.classList.remove('cfj-loading');
    clearTimeout(slowT);
    var sk = coBox.querySelector('.cfj-skel'); if (sk) sk.remove();
    if (!root.hidden) { ev('ready_' + cur, (Date.now() - openedAt) / 1000); joke(); }
  }

  function fail(why) {
    if (root.hidden) return drop();   // nobody saw it: the click tries again
    coKey = null;
    root.classList.remove('cfj-loading');
    failBox.hidden = false;
    var sk = coBox.querySelector('.cfj-skel'); if (sk) sk.remove();
    ev('fail_' + why);
  }

  /* confetti made of code: falls once, about three and a half seconds, never catches a click */
  function confetti() {
    if (reduce || confetti.on) return; confetti.on = true;
    var c = document.createElement('canvas'), x = c.getContext('2d'), W = innerWidth, H = innerHeight, R = Math.min(2, devicePixelRatio || 1), G = '#%@{}<>/$*+;=01'.split(''), C = ['#ffd36a', '#f5c20f', '#ff3b52', '#e0243c', '#fff'], P = [], t0 = 0, last = 0, i, side, a, v;
    c.className = 'cfj-conf'; c.setAttribute('aria-hidden', 'true'); c.width = W * R; c.height = H * R; x.scale(R, R); document.body.appendChild(c);
    for (i = 0; i < (W < 600 ? 150 : 280); i++) {
      side = i % 2; a = (side ? -1 : 1) * (.25 + Math.random() * .75); v = H * (.95 + Math.random() * .75);
      P.push({ x: side ? W + 10 : -10, y: H * (.55 + Math.random() * .2), vx: Math.sin(a) * Math.max(W, 420) * (.5 + Math.random() * .7), vy: -Math.cos(a) * v, r: Math.random() * 6, w: (Math.random() - .5) * 9, s: (W < 600 ? 15 : 18) + Math.random() * 18, g: G[i % G.length], c: C[i % C.length], d: Math.random() * .45 });
    }
    x.textAlign = 'center'; x.textBaseline = 'middle';
    requestAnimationFrame(function step(now) {
      if (!t0) t0 = last = now; var t = (now - t0) / 1000, dt = Math.min(.04, (now - last) / 1000); last = now; x.clearRect(0, 0, W, H);
      P.forEach(function (p) {
        if (t < p.d) return; p.vy += H * 1.5 * dt; p.vx *= 1 - 1.3 * dt; if (p.vy > H * .42) p.vy = H * .42; p.x += p.vx * dt; p.y += p.vy * dt; p.r += p.w * dt;
        x.save(); x.globalAlpha = Math.max(0, Math.min(1, (3.6 - t) / .8)); x.translate(p.x, p.y); x.rotate(p.r); x.scale(1, .45 + .55 * Math.abs(Math.cos(p.r * 1.7))); x.font = '800 ' + p.s + 'px "JetBrains Mono", monospace'; x.fillStyle = p.c; x.fillText(p.g, 0, 0); x.restore();
      });
      if (t < 3.6) requestAnimationFrame(step); else { c.remove(); confetti.on = false; }
    });
  }

  /* ---------- nobody pays twice (2026-12-29) ----------
     A finished payment is remembered on this device for a day, so a refresh or a second click shows the way in, not the card form again.
     Whop can also send a buyer back while the bank is still checking (status=processing): that gets its own calm screen, never an empty form.
     cf-bank: the bank's check was open in this tab in the last 15 minutes, so a refresh in the middle of it says "check your email first". */
  var calmBox, bankT = 0;
  function joined() { var t = +ls('cf-joined') || 0; return t > 0 && Date.now() - t < 864e5; }
  function bankSeen() { return Date.now() - (+ss('cf-bank') || 0) < 9e5; }
  function watchBank() { clearInterval(bankT); bankT = setInterval(function () { if (!root || root.hidden) { clearInterval(bankT); return; } if (bankOpen()) ss('cf-bank', String(Date.now())); }, 700); }
  function calm(kind, k) {
    var wait = kind === 'wait';
    clearTimeout(slowT); drop();
    calmBox.innerHTML = '<p class="cfj-done-ico" aria-hidden="true">' + (wait ? '⏳' : '👋') + '</p>' +
      '<h2 class="cfj-h">' + (wait ? 'Your bank is still checking.' : 'You already joined.') + '</h2>' +
      '<p class="cfj-ty">' + (wait ? 'Please don\'t pay again. Whop emails you a receipt as soon as it goes through.' : 'Your payment went through, so there\'s nothing left to pay.') + '</p>' +
      '<div class="cfj-step"><span class="cfj-step-ico" aria-hidden="true">📧</span><div><p class="cfj-step-k">' + (wait ? 'When the receipt arrives' : 'To get in') + '</p>' +
        '<p class="cfj-step-t">Sign in to Whop with <b>the same email you just paid with</b>.</p>' +
        '<p class="cfj-step-s">It\'s the one your receipt was sent to. Already signed in with a different email? Log out first, or your courses won\'t show.</p></div></div>' +
      '<div class="cfj-done-go">' + wayIn() + '<button type="button" class="cfj-link cfj-again">' + (wait ? 'No receipt after 15 minutes? Try again' : 'Paying for someone else? Open the form') + '</button></div>';
    calmBox.querySelector('.cfj-again').addEventListener('click', function () {
      try { localStorage.removeItem('cf-joined'); sessionStorage.removeItem('cf-bank'); } catch (e) {}
      ev('pay_again'); uncalm(); watchBank(); show(k); panel.scrollTop = 0;
    });
    gridBox.hidden = true; doneBox.hidden = true; calmBox.hidden = false;
    root.classList.remove('cfj-is-done'); root.classList.add('cfj-wait'); panel.scrollTop = 0; cur = k;
    if (INLINE) { var go = function () { var t = calmBox.getBoundingClientRect().top; if (!calmBox.hidden && (t < 60 || t > innerHeight * .4)) window.scrollTo(0, Math.max(0, scrollY + t - 80)); }; go(); if (document.readyState !== 'complete') window.addEventListener('load', go); }   // on a phone the panel is further down the page
    ev(wait ? 'return_processing' : 'already_in');
  }
  function uncalm() { if (calmBox) calmBox.hidden = true; if (root) root.classList.remove('cfj-wait'); gridBox.hidden = false; }

  function paid(k, id) {
    ls('cf-joined', String(Date.now())); if (root.classList.contains('cfj-wait')) uncalm();
    var key = 'cfj-paid-' + (id || k);
    if (!ss(key)) { ss(key, '1'); ev('paid_' + k); try { if (window.cfFree) window.cfFree.joined(); } catch (e) {} }
    clearTimeout(slowT);
    gridBox.hidden = true;
    doneBox.hidden = false;
    root.classList.add('cfj-is-done');
    panel.scrollTop = 0;
    if (INLINE) { var dt = doneBox.getBoundingClientRect(); if (dt.top < 60 || dt.top > innerHeight * .4) window.scrollTo(0, Math.max(0, scrollY + dt.top - 80)); }   // on /join/ the form was further down the page
    setTimeout(confetti, 250);
  }

  /* The form is ready before the click (2026-12-27: it took 3.6 s after it). prepare() loads it into the hidden page, open() only shows it, and closing keeps it for the next time. */
  function terms(o) { code = o.code || PROMO; reward = !!o.reward || (!o.code && earned()); }
  function prepare(k, o) {
    if (INLINE || document.querySelector('[data-cfj-inline]') || !PLANS[k] || joined()) return;
    build(); if (!root.hidden || coKey) return;
    terms(o || {}); mount(k); root.classList.add('cfj-pre');
  }
  function drop() { if (co) { try { co.destroy(); } catch (e) {} } co = coKey = show.tok = null; clearTimeout(slowT); coBox.innerHTML = ''; root.classList.remove('cfj-pre', 'cfj-loading'); }

  function open(k, opts) {
    build();
    opts = opts || {};
    terms(opts);
    if (opts.reward && !earned()) ls('cf-reward', String(Date.now()));
    var has = !opts.back && joined(), only = opts.wait ? 'wait' : has ? 'in' : '';   // no card form for somebody who has just paid
    if (!only && !opts.back && !opts.note && bankSeen()) opts.note = 'Did your bank just approve it? Check your email for a receipt from Whop before you pay again.';
    if (reward && !opts.note) opts.note = rnote();
    if (!only) watchBank();
    if (INLINE) {
      var first = root.hidden;
      root.hidden = false;
      root.classList.add('cfj-in');
      if (first) openedAt = Date.now();
      priceLine();
      ev((first ? 'open_' : 'pick_') + k + '_page' + (reward ? '_reward' : ''));
      if (opts.note && !root.querySelector('.cfj-note')) { var nn = h('p', 'cfj-note' + (reward ? ' cfj-rw' : ''), opts.note); plansBox.parentNode.insertBefore(nn, coBox.parentNode); }
      if (only) calm(only, k); else if (k !== cur || first || !co) show(k);
      if (!first && opts.scroll !== false) { try { root.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }); } catch (e) {} }
      return;
    }
    lastFocus = document.activeElement; priceLine();
    gridBox.hidden = false; doneBox.hidden = true; root.classList.remove('cfj-is-done'); uncalm();
    root.hidden = false; root.classList.remove('cfj-pre');
    document.documentElement.classList.add('cfj-lock'); if (api.enter && !reduce) { try { api.enter(root, panel); } catch (e) {} }
    requestAnimationFrame(function () { root.classList.add('cfj-in'); });
    openedAt = Date.now();
    ev('open_' + k + (reward ? '_reward' : ''));
    if (!opts.noHistory && !pushed) { try { history.pushState({ cfj: 1 }, '', '#join' + (k === 'year' ? '-year' : '')); pushed = true; } catch (e) {} }
    if (opts.note) { var n = h('p', 'cfj-note' + (reward ? ' cfj-rw' : ''), opts.note); plansBox.parentNode.insertBefore(n, coBox.parentNode); }
    if (only) calm(only, k); else show(k);
    panel.scrollTop = 0;
    setTimeout(function () { try { closeBtn.focus({ preventScroll: true }); } catch (e) {} }, 30);
  }

  function close(fromPop) {
    if (!root || root.hidden || INLINE) return; PAY = null; tidy(true); unfilm(true); undance(true); unframe(); filmed = false;
    ev('close_' + (root.classList.contains('cfj-is-done') ? 'done' : cur), (Date.now() - openedAt) / 1000);
    root.classList.remove('cfj-in');
    document.documentElement.classList.remove('cfj-lock');
    var gone = function () {
      root.hidden = true;
      if (root.classList.contains('cfj-is-done') || !coKey) drop(); else root.classList.add('cfj-pre');
      var n = root.querySelector('.cfj-note'); if (n) n.remove();
    };
    reduce ? gone() : setTimeout(gone, 220);
    if (pushed && !fromPop) { pushed = false; try { history.back(); } catch (e) {} }
    else if (!pushed && /^#join/.test(location.hash)) { try { history.replaceState(history.state, '', location.pathname + location.search); } catch (e) {} }
    pushed = false;
    if (lastFocus && lastFocus.focus) { try { lastFocus.focus({ preventScroll: true }); } catch (e) {} }
  }

  window.addEventListener('popstate', function () { if (root && !root.hidden) close(true); });

  /* ---------- take over the Join clicks ---------- */
  document.addEventListener('click', function (e) {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    var a = e.target.closest && e.target.closest('a[href]');
    var k = planOf(a);
    if (!k || (root && root.contains(a))) return;
    e.preventDefault();
    var rw = a.hasAttribute('data-cfj-reward');
    open(k, { code: rw ? '' : codeOf(a), reward: rw });
    if (root.classList.contains('cfj-wait')) return;
    if (!rw && !earned() && window.cfDirect && !INLINE && !document.querySelector('.hm')) window.cfDirect.open(root);   // straight to Join, no game: his other scenario
  });
  var warm = function (e) { var a = e.target.closest && e.target.closest('a[href]'); var k = planOf(a); clearTimeout(warm.t); if (!k || root && root.contains(a)) return; loadSdk().catch(function () {}); if (window.cfDirect && !a.hasAttribute('data-cfj-reward')) window.cfDirect.warm(); if (e.pointerType === 'mouse') warm.t = setTimeout(function () { var rw = a.hasAttribute('data-cfj-reward'); api.prepare(k, { code: rw ? '' : codeOf(a), reward: rw }); }, 90); };
  document.addEventListener('pointerover', warm, { passive: true });
  document.addEventListener('focusin', warm);
  document.addEventListener('touchstart', warm, { passive: true });

  /* ---------- deep links and coming back from Whop (3-D Secure etc.) ---------- */
  function boot() {
    var q; try { q = new URLSearchParams(location.search); } catch (e) { return; }
    var inl = document.querySelector('[data-cfj-inline]');
    /* coming back from Whop: cfjr only keeps a reward this device already earned, it never grants one */
    var k = q.get('cfj'), status = q.get('status'), pay = q.get('payment'), rc = q.get('cfjc'), rr = q.get('cfjr') === '1' && earned();
    if (k && PLANS[k]) {
      q.delete('cfj'); q.delete('cfjc'); q.delete('cfjr'); q.delete('status'); q.delete('payment');
      try { history.replaceState(null, '', location.pathname + (q.toString() ? '?' + q : '') + location.hash); } catch (e) {}
      if (status === 'succeeded' || status === 'success') { open(k, { noHistory: true, reward: rr, back: true }); paid(k, pay); return; }
      if (joined() && (status || pay)) { open(k, { noHistory: true, reward: rr }); return; }   // an old "failed" link after a payment that worked
      if (status === 'failed' || status === 'canceled') {
        ev('return_' + status);
        open(k, { noHistory: true, reward: rr, code: rc && /^[A-Za-z0-9_-]{2,40}$/.test(rc) ? rc : PROMO, note: status === 'failed' ? 'That payment didn\'t go through, so nothing was charged. Try again, or use another card.' : 'No worries, nothing was charged. It\'s still here when you want it.' });
        return;
      }
      if (status || pay) { open(k, { noHistory: true, reward: rr, wait: true }); return; }   // processing, or a word Whop adds later
    }
    if (inl) { open(/^#(join-)?year$/.test(location.hash) ? 'year' : 'month', { noHistory: true, scroll: false }); return; }
    var m = /^#join(-year)?$/.exec(location.hash);
    if (m) { open(m[1] ? 'year' : 'month', { noHistory: true }); setTimeout(function () { if (window.cfDirect && !earned() && root && !root.hidden) window.cfDirect.soon(root); }, 300); }   // a refresh on the payment page: he speaks as soon as the browser lets him
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();

  /* ---------- prices follow a saved reward (2026-12-22) ----------
     While this device has an earned reward (cf-reward, 7 days), every Monthly price the visitor sees on a button or
     plan card shows the reward price instead, so the page never contradicts the reward they were just given:
       .cf-mp        a price inside a button ("$30.45/mo" becomes "$15.22 first month")
       [data-rw]     a price line; the attribute holds its reward HTML
     No saved reward: the page stays exactly as written. Yearly prices never change. */
  var RW_MP = PLANS.month.rprice + ' first month';
  function prices(scope) {
    var on = earned(); scope = scope || document;
    [].forEach.call(scope.querySelectorAll('.cf-mp'), function (el) {
      if (el.cfOrig == null) el.cfOrig = el.textContent;
      var t = on ? RW_MP : el.cfOrig; if (el.textContent !== t) el.textContent = t;
    });
    [].forEach.call(scope.querySelectorAll('[data-rw]'), function (el) {
      if (el.cfOrig == null) el.cfOrig = el.innerHTML;
      var t = on ? el.getAttribute('data-rw') : el.cfOrig; if (el.innerHTML !== t) el.innerHTML = t;
      el.classList.toggle('cf-rw-on', on);
    });
  }
  var pq = 0;
  function pricesSoon() { if (!pq) pq = requestAnimationFrame(function () { pq = 0; prices(); }); }
  function pricesBoot() {
    prices();
    if (window.MutationObserver) new MutationObserver(function (ms) {   /* pages that draw buttons later (/try/) */
      for (var i = 0; i < ms.length; i++) for (var j = 0; j < ms[i].addedNodes.length; j++) {
        var n = ms[i].addedNodes[j];
        if (n.nodeType === 1 && (n.matches('.cf-mp, [data-rw]') || n.querySelector('.cf-mp, [data-rw]'))) { pricesSoon(); return; }
      }
    }).observe(document.body, { childList: true, subtree: true });
    window.addEventListener('storage', function (e) { if (e.key === 'cf-reward') prices(); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', pricesBoot); else pricesBoot();

  api.earned = earned; api.catSvg = CAT; api.open = open; api.close = close; api.prices = prices; api.warm = function () { loadSdk().catch(function () {}); }; api.prepare = function (k, o) { try { prepare(k, o); } catch (e) {} };
  window.cfJoin = api;
})();
