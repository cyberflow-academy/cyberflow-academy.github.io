/* ============================================================
   CyberFlow on-site checkout (Whop Elements), 2026-12-22.
   Every Join link on the site stays a real whop.com link. This file
   only takes over the click and opens Whop's own checkout form in a
   sheet on our page, with what you get, real reviews and "cancel
   anytime" next to it. If Whop's script can't load, the click goes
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
     Never say "automatic", "lifetime" or a number of days. */
  var REFUND = 'Not for you? Request a refund and you\'ll get your latest month back, no questions asked.';
  var host = null, INLINE = false;
  var me = document.currentScript && document.currentScript.src;
  var ROOT = me ? me.replace(/js\/join\.js.*$/, '') : '/';

  var REVIEWS = [
    ['J Taylor', 'spoofers', '1 week after purchase', 'Hands down the best course I\'ve been through. The analogies have changed my mindset and the tools and resources given are nuts.'],
    ['Kabir Dubey', 'aliuarjun', '1 week after purchase', 'Having this course is like I\'ve got a roadmap on the first day, and then the waypoints. It\'s like I\'m in a game or something, and it\'s beginner friendly too.'],
    ['Mashell Casey', 'pinkylee', '8 months after purchase', 'CyberFlow is the absolute best Hacker/Pentest course that is offered on here. Absolutely no BS, straight to the core of every course offered. And he adds and updates very often.']
  ];
  var INCL = [
    ['📚', 'All 12 courses + 3 hands-on kits, 460+ lessons'],
    ['🧪', '87 HackGrid labs, right in your browser'],
    ['🎯', 'BountyFlow and SecLab'],
    ['💬', 'The Discord, with me in it'],
    ['🆕', 'Every new course, free']
  ];

  var ev = function (name, val) { try { if (typeof window.pulse === 'function') window.pulse('co', name, val); } catch (e) {} };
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
  function earned() { var t = +ls('cf-reward') || 0; return t > 0 && Date.now() - t < REWARD_DAYS * 864e5; }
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
    root = h('div', 'cfj' + (INLINE ? ' cfj-inline' : ''));
    root.hidden = true;
    if (!INLINE) {
      root.setAttribute('role', 'dialog');
      root.setAttribute('aria-modal', 'true');
      root.setAttribute('aria-labelledby', 'cfjTitle');
    }
    var revs = REVIEWS.map(function (r, i) {
      return '<figure class="cfj-rev' + (i === 2 ? ' cfj-rev-3' : '') + '"><blockquote>' + esc(r[3]) + '</blockquote>' +
        '<figcaption><img src="' + ROOT + 'assets/avatars/' + r[1] + '.webp" alt="" width="28" height="28" loading="lazy"><b>' + esc(r[0]) + '</b><span>' + esc(r[2]) + '</span></figcaption></figure>';
    }).join('');
    root.innerHTML =
      (INLINE ? '' : '<div class="cfj-scrim" data-cfj-close></div>') +
      '<div class="cfj-panel" tabindex="-1">' +
        (INLINE ? '' : '<button type="button" class="cfj-x" data-cfj-close aria-label="Close checkout"><span aria-hidden="true">×</span></button>') +
        '<div class="cfj-grid">' +
          (INLINE ? '' : '<aside class="cfj-side">' +
            '<p class="cfj-kick"><img src="' + ROOT + 'assets/avatar.png" alt="" width="30" height="30">Cyberflow\'s Academy</p>' +
            '<h2 class="cfj-h" id="cfjTitle">Let\'s get you in.</h2>' +
            '<p class="cfj-sub">You pay right here. Whop handles the card, so I never see it.</p>' +
            '<ul class="cfj-incl">' + INCL.map(function (x) { return '<li><span aria-hidden="true">' + x[0] + '</span>' + esc(x[1]) + '</li>'; }).join('') + '</ul>' +
            '<div class="cfj-revs-wrap"><p class="cfj-stars"><i aria-hidden="true">★★★★★</i> <b>4.8</b> from 128 reviews on Whop</p>' + revs + '</div>' +
          '</aside>') +
          '<section class="cfj-main" aria-label="Checkout">' +
            '<div class="cfj-plans" role="tablist" aria-label="Plan">' +
              ['month', 'year'].map(function (k) {
                var p = PLANS[k];
                return '<button type="button" role="tab" class="cfj-tab" data-cfj-plan="' + k + '" aria-selected="false"><b>' + p.tab + '</b><span>' + p.price + ' ' + p.note + '</span></button>';
              }).join('') +
            '</div>' +
            '<div class="cfj-co" aria-live="polite"></div>' +
            '<ul class="cfj-trust">' +
              '<li><span aria-hidden="true">✓</span>Cancel anytime, right from your Whop account. No emails, no calls.</li>' +
              '<li><span aria-hidden="true">✓</span>You get in the second it goes through. Same Whop account, same access.</li>' +
              (REFUND && !INLINE ? '<li><span aria-hidden="true">✓</span>' + esc(REFUND) + '</li>' : '') +
            '</ul>' +
            '<p class="cfj-alt">Rather pay on whop.com? <a class="cfj-alt-a" href="#" rel="noopener">Open the same checkout there</a></p>' +
            '<div class="cfj-fail" hidden><p><b>The checkout didn\'t load here.</b> Your browser or an ad blocker may be blocking it. Same price on Whop:</p><a class="cfj-fail-a" href="#" rel="noopener">Open the checkout on Whop <span aria-hidden="true">→</span></a></div>' +
          '</section>' +
        '</div>' +
        '<div class="cfj-done" hidden>' +
          '<p class="cfj-done-ico" aria-hidden="true">🎉</p>' +
          '<h2 class="cfj-h">You\'re in. Welcome to the family.</h2>' +
          '<div class="cfj-step"><span class="cfj-step-ico" aria-hidden="true">📧</span><div><p class="cfj-step-k">One last step</p>' +
            '<p class="cfj-step-t">Sign in to Whop with <b>the same email you just paid with</b>.</p>' +
            '<p class="cfj-step-s">It\'s the one your receipt was sent to. Already signed in with a different email? Log out first, or your courses won\'t show.</p></div></div>' +
          '<div class="cfj-done-go"><a class="cfj-btn" href="https://whop.com/cyberflow/" rel="noopener">Open the academy <span aria-hidden="true">→</span></a>' +
          '<a class="cfj-link" href="' + ROOT + 'welcome/">Where do I start? Your first steps</a></div>' +
        '</div>' +
      '</div>';
    (INLINE ? host : document.body).appendChild(root);
    panel = root.querySelector('.cfj-panel');
    coBox = root.querySelector('.cfj-co');
    tabs = root.querySelectorAll('.cfj-tab');
    failBox = root.querySelector('.cfj-fail');
    doneBox = root.querySelector('.cfj-done');
    gridBox = root.querySelector('.cfj-grid');
    plansBox = root.querySelector('.cfj-plans');
    closeBtn = root.querySelector('.cfj-x');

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

  function skeleton() {
    coBox.innerHTML = '<div class="cfj-skel" aria-label="Loading the checkout"><i></i><i></i><i class="w"></i><i></i><i class="b"></i></div>';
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
    var p = PLANS[k];
    [].forEach.call(tabs, function (t) {
      var tk = t.getAttribute('data-cfj-plan'), on = tk === k;
      t.setAttribute('aria-selected', on ? 'true' : 'false'); t.tabIndex = on ? 0 : -1;
      var c = codeFor(tk);
      t.querySelector('span').textContent = !c ? PLANS[tk].price + ' ' + PLANS[tk].note : c === RCODE && PLANS[tk].rprice ? PLANS[tk].rprice + ' ' + PLANS[tk].rnote : c + ' applied';
    });
    var ec = codeFor(k), whopHref = hrefFor(k);
    root.querySelector('.cfj-alt-a').href = whopHref;
    root.querySelector('.cfj-fail-a').href = whopHref;
    failBox.hidden = true;
    if (co) { try { co.destroy(); } catch (e) {} co = null; }
    skeleton();
    clearTimeout(slowT);
    var mine = {};
    show.tok = mine;
    slowT = setTimeout(function () { if (show.tok === mine && root.classList.contains('cfj-loading')) fail('slow'); }, 15000);
    root.classList.add('cfj-loading');
    loadSdk().then(function (WE) {
      if (show.tok !== mine) return;
      if (!whop) whop = WE({ appearance: { theme: { appearance: 'dark', accentColor: 'yellow', grayColor: 'gray' }, variables: { '--radius': '10px' } } });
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
    ev('ready_' + cur, (Date.now() - openedAt) / 1000);
  }

  function fail(why) {
    root.classList.remove('cfj-loading');
    failBox.hidden = false;
    var sk = coBox.querySelector('.cfj-skel'); if (sk) sk.remove();
    ev('fail_' + why);
  }

  function paid(k, id) {
    var key = 'cfj-paid-' + (id || k);
    if (!ss(key)) { ss(key, '1'); ev('paid_' + k); try { if (window.cfFree) window.cfFree.joined(); } catch (e) {} }
    clearTimeout(slowT);
    gridBox.hidden = true;
    doneBox.hidden = false;
    root.classList.add('cfj-is-done');
    panel.scrollTop = 0;
  }

  function open(k, opts) {
    build();
    opts = opts || {};
    code = opts.code || PROMO;
    reward = !!opts.reward || (!opts.code && earned());
    if (opts.reward && !earned()) ls('cf-reward', String(Date.now()));
    if (reward && !opts.note) opts.note = rnote();
    if (INLINE) {
      var first = root.hidden;
      root.hidden = false;
      root.classList.add('cfj-in');
      if (first) openedAt = Date.now();
      /* /join opened with an earned reward (e.g. "claim it" in a new tab): the price line says so too */
      var jp = reward && document.querySelector('.jn-price');
      if (jp && !jp.classList.contains('rw')) { jp.classList.add('rw'); jp.innerHTML = '<b>' + PLANS.month.rprice + '</b> your first month<span>Your reward is on. Then ' + PLANS.month.price + ' a month, cancel anytime. Yearly stays ' + PLANS.year.price + ' a year.</span>'; }
      ev((first ? 'open_' : 'pick_') + k + '_page' + (reward ? '_reward' : ''));
      if (opts.note && !root.querySelector('.cfj-note')) { var nn = h('p', 'cfj-note' + (reward ? ' cfj-rw' : ''), opts.note); coBox.parentNode.insertBefore(nn, coBox); }
      if (k !== cur || first || !co) show(k);
      if (!first && opts.scroll !== false) { try { root.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }); } catch (e) {} }
      return;
    }
    lastFocus = document.activeElement;
    gridBox.hidden = false; doneBox.hidden = true; root.classList.remove('cfj-is-done');
    root.hidden = false;
    document.documentElement.classList.add('cfj-lock');
    requestAnimationFrame(function () { root.classList.add('cfj-in'); });
    openedAt = Date.now();
    ev('open_' + k + (reward ? '_reward' : ''));
    if (!opts.noHistory && !pushed) { try { history.pushState({ cfj: 1 }, '', '#join' + (k === 'year' ? '-year' : '')); pushed = true; } catch (e) {} }
    if (opts.note) { var n = h('p', 'cfj-note' + (reward ? ' cfj-rw' : ''), opts.note); coBox.parentNode.insertBefore(n, coBox); }
    show(k);
    panel.scrollTop = 0;
    setTimeout(function () { try { closeBtn.focus({ preventScroll: true }); } catch (e) {} }, 30);
  }

  function close(fromPop) {
    if (!root || root.hidden || INLINE) return;
    ev('close_' + (root.classList.contains('cfj-is-done') ? 'done' : cur), (Date.now() - openedAt) / 1000);
    root.classList.remove('cfj-in');
    document.documentElement.classList.remove('cfj-lock');
    var gone = function () {
      root.hidden = true;
      if (co) { try { co.destroy(); } catch (e) {} co = null; }
      coBox.innerHTML = '';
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
  });
  var warm = function (e) { var a = e.target.closest && e.target.closest('a[href]'); if (planOf(a)) loadSdk().catch(function () {}); };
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
      if (status === 'succeeded') { open(k, { noHistory: true, reward: rr }); paid(k, pay); return; }
      if (status === 'failed' || status === 'canceled') {
        ev('return_' + status);
        open(k, { noHistory: true, reward: rr, code: rc && /^[A-Za-z0-9_-]{2,40}$/.test(rc) ? rc : PROMO, note: status === 'failed' ? 'That payment didn\'t go through, so nothing was charged. Try again, or use another card.' : 'No worries, nothing was charged. It\'s still here when you want it.' });
        return;
      }
    }
    if (inl) { open(/^#(join-)?year$/.test(location.hash) ? 'year' : 'month', { noHistory: true, scroll: false }); return; }
    var m = /^#join(-year)?$/.exec(location.hash);
    if (m) open(m[1] ? 'year' : 'month', { noHistory: true });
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

  window.cfJoin = { open: open, close: close, prices: prices };
})();
