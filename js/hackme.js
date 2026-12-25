/* ============================================================
   HACK ME (2026-12-26, preview). The visitor breaks into the creator's laptop.
   One engine, two doors: the homepage button (js/hackme-home.js calls HackMe.start) and /hackme/.
   Everything is pretend and stays on this page: no real machine, no network, nothing to misuse.
   The only real thing is the cracker: it really hashes a word list with MD5 until the hash matches.
   The reward (50% off month one) is granted only by the final button: a data-cfj-reward link, see join.js.
   Nobody can fail: time gets added, hints end in the answer.
   ============================================================ */
(function () {
  'use strict';
  if (window.HackMe) return;
  var ME = document.currentScript.src, ROOT = ME.replace(/js\/hackme\.js.*$/, ''), A = ROOT + 'assets/hackme/', VER = '?v=5';
  var DEV = /^(localhost|127\.0\.0\.1|192\.168\.)/.test(location.hostname), Q = new URLSearchParams(location.search);
  var REDUCE = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches, TOUCH = window.matchMedia && matchMedia('(pointer: coarse)').matches;
  var LOCKPW = 'nmap2019', HASH = '039ffccb0f2820c1776676a7708728bd', PID = '1337';

  /* the lines, in his voice. Captions always show, so it works without sound. */
  var L = {
    l01: 'So you clicked it.',
    l02: 'Forget the practice websites. If you really want to hack something, hack me.',
    l03: 'This is my laptop. I\'m going out for a coffee, so you have about five minutes to get in.',
    l04: 'The password is my cat, plus the year I got him. I know. I tell people not to do that.',
    l05: 'Look at the notifications. Everything you need is on that screen.',
    l06: 'Huh. You\'re actually in.',
    l07: 'Okay, look around if you want. Just don\'t open the folder called vault.',
    l08: 'You opened the vault. Of course you did.',
    l09: 'My phone just told me someone is on my laptop. So I\'m taking my mouse back.',
    l10: 'And please don\'t read the cheat sheet on my desktop. It tells you how to stop me.',
    l11: 'Did you just shut down my own program? With my own cheat sheet?',
    l12: 'Doesn\'t matter. The vault has a real password, and you won\'t guess this one.',
    l13: 'This is usually where people close the tab.',
    l14: 'Unless they notice that my lesson on cracking passwords is still open in my browser. Which it is. Great.',
    l15: 'Same file, same command. It\'s already on my laptop.',
    l16: 'Now you try. It was on the front page the whole time.',
    l17: 'That\'s everything I have. Every lesson, every lab. And you just broke into it.',
    l18: 'You know I let you in, right? Nobody leaves a laptop open like that. I wanted to see if you\'d try.',
    l19: 'Watching me do it is easy. But you guessed a password, stopped a program and cracked a vault, and you did it yourself.',
    l20: 'So here\'s the deal. You can close the laptop and go back to watching. Or you can keep the keys.',
    l21: 'Fair enough. I left a few lessons open for you.',
    l22: 'They ran out of oat milk. You got lucky. Take a few more minutes.',
    x01: 'Nope. That\'s not it.', x02: 'Still no. But I like the confidence.', x03: 'One of those is not like the others.', x04: 'Into the trash it goes.',
    x05: '97 percent. Come on. Every single time.', x06: 'Take your time. There are three people in front of me.', x07: 'Hey, don\'t read my scripts. That one isn\'t out yet.', x08: 'Welcome back. The vault is still open.',
    k01: 'Great. Now I have to change all my passwords.', k02: 'This is the one part you can\'t hack, by the way. Sorry.', k03: 'No rush. I\'m just standing here, holding your keys.',
    k04: 'You broke into my laptop, and a form scared you off? Fine. The keys stay on the desk.', k05: 'You\'re back. I\'ll pretend I wasn\'t waiting.', k06: 'And this time, you didn\'t even have to break in. Welcome to the family.'
  };
  var NAMES = ["Creating Your First Payload with Msfvenom","Generating Payloads with msfvenom","WAN Troubleshooting","What Is Password Cracking?","Separating Our Function","CIA Triad + Why Care About All This","Stored XSS","Directory Traversal Cheatsheet","Anti-Debugging Basics","The Tools","How Apps Talk to Servers","Level 4: Ivan, the CEO's email assistant","Finding Service Versions and the Aggressive Scan","Exploiting a Backdoored Service with Metasploit","Networked Devices","Scanning Multiple Targets","Now Let's Capture The Keys","Smartphone","Website Hacking Basics","OS Blind Command Injections","Rename and Retype: Make Code Readable","Facebook (zUckerBurger)","Broadcast Receivers","Man in the Middle with Ettercap","Capturing the WPA Handshake","Load Balancing","Things to Make This Work","Functions","Recognize It","Analysis Paralysis & How to Break Free","XSS CheatSheet","The PE Format: What's Inside an EXE","What is it?","Your First APK, Unpacked","Installing Kali Linux Step by Step","Preventing MITM Attacks by Encrypting Traffic","The Wide Area Network","Getting the MAC Addresses","Making Decisions","Windows","Welcome & What You'll Get From This Course","Loops and Function Calls","Search Operators pt.1","Building Your Lab","Hiding a Payload Inside a Real App","Cracking WPA and WPA2 with a Wordlist Attack","Authentication and AAA","Printing Out All the Emails","Protect Yourself","What are LFIs?","What Are Broken Access Control Vulnerabilities?","Writing a Keygen","Content Providers","Creating Moving Copying and Deleting Files","What Are Client-Side Attacks?","Technology-Based Attacks","Starting the Email Scraper","Enumerating Credentials","Online Privacy","Why Most Hackers Stay Broke: Tutorial Hell Explained","Creating a Wordlist with Crunch","What is Bug Hunting","Hex, Binary & Memory","TikTok","HTTPS and Trust","Finding the Target Operating System","Maintaining Access","CIA Triad","What You Need: Env & Libraries","Operators & Input","Malware Injection","Tools & Concepts Every Hunter Needs","Securing From Code Execution Vulnerabilities","What is OAuth 2.0?","The Windows API in Plain English","Search Operators pt.2","Decoding an App with apktool","Intercepting Traffic with ARP Spoofing","The Three Tiers","Domain Name to IP Address","References & Pointers","Phishing Emails (How They Do It and What To Look For)","Pick Your Lane & Commit","How I Hacked my University","XSS in AngularJS Application","Making Decisions: Compare and Jump","Leads","The Private Folder Up Close","Aggressive Scans and IP Ranges with WhatWeb","Meterpreter Basics","VLANs","Testing the Keylogger","Working with Files","Intro + What We Are Going To See and Do"];

  /* ---------- small tools ---------- */
  var S = null, root = null, el = {};
  var STOP = { stop: true };
  function h(html) { var t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstChild; }
  function $(q, r) { return (r || root).querySelector(q); }
  function on(e, t, f, o) { e.addEventListener(t, f, o); if (S) S.off.push(function () { e.removeEventListener(t, f, o); }); }
  function speed(ms) { return DEV && Q.get('fast') ? ms / (+Q.get('fast') || 4) : ms; }
  function sleep(ms) { var s = S; return new Promise(function (ok, no) { setTimeout(function () { s === S && s ? ok() : no(STOP); }, speed(ms)); }); }
  function ev(n, v) { try { if (typeof window.pulse === 'function') window.pulse('hack', 'hm_' + n, v); } catch (e) {} }
  function ls(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) {} return null; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function wide() { return root.clientWidth > 760; }
  function mode(m) { root.setAttribute('data-s', m); }
  function layer(n, yes) { el[n].classList.toggle('on', yes !== false); }
  function clean(s) { return String(s).toLowerCase().replace(/[\s'"]+/g, ''); }

  /* waiting for the visitor: until('unlocked') resolves when hit('unlocked') is called, even if it happened before */
  function until(n) { var s = S; return s.did[n] ? Promise.resolve(s.did[n]) : new Promise(function (ok) { (s.wait[n] = s.wait[n] || []).push(ok); }); }
  function hit(n, v) { if (!S) return; S.did[n] = v || true; (S.wait[n] || []).forEach(function (f) { f(v || true); }); S.wait[n] = []; }
  /* nudges: things that happen if the visitor does nothing for a while. Returns the off switch. */
  function nudge(list) { var ids = list.map(function (n) { return setTimeout(function () { if (S) n[1](); }, speed(n[0])); }); var f = function () { ids.forEach(clearTimeout); }; S.off.push(f); return f; }

  /* ---------- sound ---------- */
  var AC = window.AudioContext || window.webkitAudioContext, snd = { ctx: null, buf: {}, loops: {}, out: null, bed: null };
  function unlock() {
    if (!AC) return;
    if (!snd.ctx) { try { snd.ctx = new AC(); } catch (e) { return; } snd.out = snd.ctx.createGain(); var lim = snd.ctx.createDynamicsCompressor(); lim.threshold.value = -4; lim.knee.value = 3; lim.ratio.value = 18; lim.attack.value = .002; lim.release.value = .12; snd.out.connect(lim); lim.connect(snd.ctx.destination); snd.bed = snd.ctx.createGain(); snd.bed.connect(snd.out); }
    if (snd.ctx.state !== 'running') snd.ctx.resume();
  }
  function load(n) {
    if (snd.buf[n]) return snd.buf[n];
    return (snd.buf[n] = fetch(A + 'a/' + n + '.mp3' + VER).then(function (r) { if (!r.ok) throw 0; return r.arrayBuffer(); }).then(function (b) {
      unlock(); if (!snd.ctx) return null;
      return new Promise(function (ok) { snd.ctx.decodeAudioData(b, function (x) { snd.buf[n].now = x; ok(x); }, function () { ok(null); }); });
    }).catch(function () { delete snd.buf[n]; return null; }));
  }
  function ready(n) { return snd.buf[n] && snd.buf[n].now; }
  function log(o) { if (DEV) { o.t = performance.now(); (window.hmLog = window.hmLog || []).push(o); } }
  /* the mix (2026-12-25, creator: no jump scares): his voice leads, every effect sits about 8 dB or more under it, and the big ones fade in */
  var VOICE = .7, TRIM = { down: .25, hit: .3, vault: .41, wrong: .3, lid: .36, unlock: .36, glitch2: .37, glitch: .39, wake: .42, notif: .42, msg: .38, takeover: .55, tension: .47, warm: .44, enter: .57, click: .65, close: .57, crack: .6, open: .7, cards: .77, room: 1, cafe: 1 }, SOFT = { down: .06, hit: .035, vault: .05, wake: .05, takeover: .05, lid: .012, glitch: .02, glitch2: .02 };
  function trim(n) { return /^[lxk]\d\d$/.test(n) ? VOICE * ({ l18: .87, l19: .85, l20: .8 }[n] || 1) : TRIM[n] || .55; }
  function fx(n, vol, rate) {
    vol = (vol === undefined ? 1 : vol) * trim(n); log({ fx: n, v: vol, r: rate || 1, a: SOFT[n] || 0 });
    var b = ready(n); if (!b) { load(n); return null; } if (!snd.ctx) return null;
    var s = snd.ctx.createBufferSource(), g = snd.ctx.createGain(); s.buffer = b; s.playbackRate.value = rate || 1; g.gain.value = vol; if (SOFT[n]) { g.gain.setValueAtTime(0, snd.ctx.currentTime); g.gain.linearRampToValueAtTime(vol, snd.ctx.currentTime + SOFT[n]); } s.connect(g); g.connect(snd.out); s.start(); return { s: s, g: g };
  }
  function loop(n, vol, fade) {
    vol *= trim(n);
    var o = snd.loops[n] || (snd.loops[n] = { v: 0 }); o.v = vol; fade = fade || 1.2; log({ loop: n, v: vol, f: fade });
    load(n).then(function (b) {
      if (!b || !snd.ctx) return; var t = snd.ctx.currentTime;
      if (!o.s && o.v > 0) { o.s = snd.ctx.createBufferSource(); o.g = snd.ctx.createGain(); o.g.gain.value = 0; o.s.buffer = b; o.s.loop = true; o.s.loopStart = .03; o.s.loopEnd = b.duration - .03; o.s.connect(o.g); o.g.connect(snd.bed); o.s.start(0, .03); }
      if (o.g) { o.g.gain.cancelScheduledValues(t); o.g.gain.setTargetAtTime(o.v, t, fade / 3); }
      if (o.v === 0 && o.s) { var s = o.s; o.s = o.g = null; try { s.stop(t + fade * 2); } catch (e) {} }
    });
  }
  function duck(yes) { log({ duck: !!yes }); if (snd.ctx) snd.bed.gain.setTargetAtTime(yes ? .38 : 1, snd.ctx.currentTime, .12); }
  function quiet() { Object.keys(snd.loops).forEach(function (k) { loop(k, 0, .4); }); }

  /* ---------- his voice + captions ---------- */
  var cur = null;
  function chunks(t) {
    var out = []; (t.match(/[^.?]+[.?]+/g) || [t]).forEach(function (s) {
      s = s.trim(); if (s.length > 74 && s.indexOf(', ') > 20) { var i = s.lastIndexOf(', ', 74); if (i > 20) { out.push(s.slice(0, i + 1)); s = s.slice(i + 2); } }
      if (out.length && (out[out.length - 1].length + s.length < 44)) out[out.length - 1] += ' ' + s; else out.push(s);
    }); return out;
  }
  /* captions: on the screen, or as a small note from him while the payment window is open */
  function cap(c) { var b = S && S.bub; el.cap.innerHTML = c && !b ? '<span>' + esc(c) + '</span>' : ''; if (b) { if (c) b.lastChild.textContent = c; b.classList.toggle('on', !!c); } }
  function hush() { if (cur) cur.end(true); }
  function say(id, o) {
    if (!S) return new Promise(function () {});   // left the room: the story stops here
    hush(); o = o || {}; var text = L[id], parts = chunks(text), me = {}, timers = [], s = S; cur = me;
    var p = new Promise(function (ok) {
      me.end = function (cut) {
        if (me.done) return; me.done = true; timers.forEach(clearTimeout); if (cur === me) { cur = null; cap(''); duck(false); }
        if (me.n && cut) { log({ cut: id }); try { me.n.g.gain.setTargetAtTime(0, snd.ctx.currentTime, .03); me.n.s.stop(snd.ctx.currentTime + .15); } catch (e) {} } ok(!cut);
      };
      var go = function () {
        if (me.done || s !== S) return; me.on = true; var b = ready(id), d = (b ? b.duration - .1 : text.length * .058 + .5) * 1000, tot = parts.join('').length, at = 0;
        if (b && snd.ctx) { me.n = fx(id, 1); duck(true); }
        parts.forEach(function (c) { timers.push(setTimeout(function () { if (cur === me) { cap(c); } }, speed(at))); at += d * c.length / tot; });
        timers.push(setTimeout(function () { me.end(false); }, speed(d + (o.tail === undefined ? 260 : o.tail))));
      };
      if (ready(id)) go(); else { var w = setTimeout(go, 900); load(id).then(function () { clearTimeout(w); if (!me.on) go(); }); }
    });
    return p;
  }

  /* ---------- pictures ---------- */
  var I = {
    mark: '<svg class="mk" viewBox="0 0 24 24"><path d="M3.5 2.5h7.5a9.5 9.5 0 0 1 0 19H3.5z"/><path d="M7.2 6.3h3.8a5.7 5.7 0 0 1 0 11.4H7.2z"/><path d="M10.4 9.8h.6a2.2 2.2 0 0 1 0 4.4h-.6z"/></svg>',
    x: '<svg viewBox="0 0 12 12"><path d="M2 2l8 8M10 2l-8 8"/></svg>', cup: '<svg viewBox="0 0 24 24"><path d="M4 9h12v5.5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5zM16 10.5h2a2.6 2.6 0 0 1 0 5.2h-2.2M7.5 3v2.6M12 3v2.6"/></svg>',
    wifi: '<svg viewBox="0 0 24 24"><path d="M2.5 9a14 14 0 0 1 19 0M6 12.8a9 9 0 0 1 12 0M9.4 16.4a4 4 0 0 1 5.2 0"/><circle cx="12" cy="19.4" r=".7"/></svg>', bat: '<svg viewBox="0 0 24 24"><rect x="2.5" y="7.5" width="16.5" height="9.5" rx="2.6"/><path d="M21.6 11v2.6"/><path d="M5.4 10.3v4M8.6 10.3v4M11.8 10.3v4" stroke-width="2.3"/></svg>',
    snd: '<svg viewBox="0 0 24 24"><path d="M4 9.5v5h3.6L12.5 19V5L7.6 9.5z"/><path class="wv" d="M16 8.8a4.6 4.6 0 0 1 0 6.4M18.8 6a8.6 8.6 0 0 1 0 12"/><path class="off" d="M16.5 9.5l5 5M21.5 9.5l-5 5"/></svg>', out: '<svg viewBox="0 0 24 24"><path d="M12 3.5v8M7 6.6a7.6 7.6 0 1 0 10 0"/></svg>', go: '<svg viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
    ok: '<svg viewBox="0 0 24 24"><path d="M4.5 12.8l5 5L19.8 7"/></svg>', play: '<svg viewBox="0 0 24 24"><path d="M6 3.6v16.8L20 12z"/></svg>', back: '<svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg>', re: '<svg viewBox="0 0 24 24"><path d="M19.5 12a7.5 7.5 0 1 1-2.4-5.5L20 9M20 4v5h-5"/></svg>', ptr: '<svg viewBox="0 0 26 32"><path d="M3 2.2v22.6l5.6-5.2 3.9 9 4.2-1.8-3.9-8.8h7.7z"/></svg>',
    folder: '<svg viewBox="0 0 64 64"><path d="M6 17a5 5 0 0 1 5-5h12.5a5 5 0 0 1 3.7 1.7L30.6 17H53a5 5 0 0 1 5 5v5H6z" fill="#5f7bb0"/><path d="M6 24h52v24a5 5 0 0 1-5 5H11a5 5 0 0 1-5-5z" fill="url(#hmF)"/><path d="M6 24h52v1.6H6z" fill="#fff" opacity=".28"/></svg>',
    vault: '<svg viewBox="0 0 64 64"><path d="M6 17a5 5 0 0 1 5-5h12.5a5 5 0 0 1 3.7 1.7L30.6 17H53a5 5 0 0 1 5 5v5H6z" fill="#b98a12"/><path d="M6 24h52v24a5 5 0 0 1-5 5H11a5 5 0 0 1-5-5z" fill="url(#hmV)"/><path d="M6 24h52v1.6H6z" fill="#fff" opacity=".4"/><path d="M27 37v-3.4a5 5 0 0 1 10 0V37" fill="none" stroke="#3b2a02" stroke-width="2.8"/><rect x="23.5" y="36.4" width="17" height="12.4" rx="2.8" fill="#3b2a02"/><circle cx="32" cy="42" r="1.9" fill="#f7cb35"/></svg>',
    doc: '<svg viewBox="0 0 64 64"><path d="M14 9a4 4 0 0 1 4-4h20l13 13v37a4 4 0 0 1-4 4H18a4 4 0 0 1-4-4z" fill="url(#hmD)"/><path d="M38 5l13 13H41a3 3 0 0 1-3-3z" fill="#aeb9cc"/><path d="M21.5 27h22M21.5 34h22M21.5 41h22M21.5 48h13" stroke="#7d8aa3" stroke-width="2.6" stroke-linecap="round"/></svg>',
    trash: '<svg viewBox="0 0 64 64"><path d="M15 20h34l-3 35a4 4 0 0 1-4 3.7H22a4 4 0 0 1-4-3.7z" fill="url(#hmT)"/><path d="M25 27l1.2 24M32 27v24M39 27l-1.2 24" stroke="#5a667c" stroke-width="2.5" stroke-linecap="round"/><rect x="11" y="13.5" width="42" height="7" rx="3" fill="#c3cddd"/><path d="M25 13.5V10a3 3 0 0 1 3-3h8a3 3 0 0 1 3 3v3.5" fill="none" stroke="#c3cddd" stroke-width="3"/></svg>',
    term: '<svg viewBox="0 0 64 64"><rect x="4" y="4" width="56" height="56" rx="14" fill="url(#hmB)"/><rect x="4.7" y="4.7" width="54.6" height="54.6" rx="13.4" fill="none" stroke="#fff" stroke-opacity=".15" stroke-width="1.4"/><path d="M17 22l10 9-10 9" fill="none" stroke="#ff5a62" stroke-width="4.6" stroke-linecap="round" stroke-linejoin="round"/><path d="M32 42h15" stroke="#eef1f7" stroke-width="4.6" stroke-linecap="round"/></svg>',
    web: '<svg viewBox="0 0 64 64"><rect x="4" y="4" width="56" height="56" rx="14" fill="url(#hmW)"/><g fill="none" stroke="#fff" stroke-width="2.9"><circle cx="32" cy="32" r="17"/><ellipse cx="32" cy="32" rx="7.4" ry="17"/><path d="M15.6 27h32.8M15.6 37h32.8"/></g></svg>',
    files: '<svg viewBox="0 0 64 64"><rect x="4" y="4" width="56" height="56" rx="14" fill="url(#hmG)"/><path d="M15 23a3 3 0 0 1 3-3h8.6l3.4 3.6H46a3 3 0 0 1 3 3V42a3 3 0 0 1-3 3H18a3 3 0 0 1-3-3z" fill="#fff"/></svg>',
    paw: '<svg viewBox="0 0 24 24"><path d="M12 11.5c-3 0-5.4 2.8-5.4 5.2 0 2 1.7 2.8 3 2.6 1-.2 1.6-.5 2.4-.5s1.4.3 2.4.5c1.3.2 3-.6 3-2.6 0-2.4-2.4-5.2-5.4-5.2z" fill="#fff"/><circle cx="5.3" cy="10.6" r="1.5" fill="#fff"/><circle cx="9.3" cy="6.6" r="1.6" fill="#fff"/><circle cx="14.7" cy="6.6" r="1.6" fill="#fff"/><circle cx="18.7" cy="10.6" r="1.5" fill="#fff"/></svg>',
    pic: '<svg viewBox="0 0 24 24"><rect x="3.5" y="4.5" width="17" height="15" rx="2.6"/><circle cx="8.8" cy="9.6" r="1.6"/><path d="M4.5 17.5l5-4.6 3.6 3 3-2.6 3.8 3.6"/></svg>', chat: '<svg viewBox="0 0 24 24"><path d="M4 5.5h16v11H11l-4.6 3.6v-3.6H4z"/></svg>', phone: '<svg viewBox="0 0 24 24"><rect x="7" y="2.8" width="10" height="18.4" rx="2.4"/><path d="M11 18.2h2"/></svg>', bulb: '<svg viewBox="0 0 24 24"><path d="M9 17.5h6M10 20.5h4M12 3.5a6 6 0 0 0-3.6 10.8c.6.5.9 1.2.9 2h5.4c0-.8.3-1.5.9-2A6 6 0 0 0 12 3.5z"/></svg>'
  };
  var DEFS = '<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>' + [['hmF', '#9dbaf0', '#6f8cc6'], ['hmV', '#ffdc5e', '#e9ae14'], ['hmD', '#fbfcfe', '#d5dce8'], ['hmT', '#aab6ca', '#76839b'], ['hmB', '#2b3042', '#12151f'], ['hmW', '#ff8a3d', '#d6284b'], ['hmG', '#6ea0f5', '#3d63c0']].map(function (g) { return '<linearGradient id="' + g[0] + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + g[1] + '"/><stop offset="1" stop-color="' + g[2] + '"/></linearGradient>'; }).join('') + '</defs></svg>';

  /* ---------- the page ---------- */
  function build() {
    var port = innerHeight > innerWidth, o = port ? 'port' : 'land'; S.o = o;
    var vid = function (n) { return '<video class="v-' + n + '" muted playsinline preload="' + (n === 'intro' ? 'auto' : 'none') + '" src="' + A + n + '-' + o + '.mp4' + VER + '" style="background-image:url(' + A + n + '-' + o + '.webp' + VER + ')"></video>'; };
    var ic = function (id, svg, t) { return '<button type="button" class="hm-ic" data-ic="' + id + '">' + I[svg] + '<span>' + t + '</span></button>'; };
    root = h('<div class="hm" data-s="black" role="region" aria-label="Hack me, an interactive story">' + DEFS +
      '<div class="hm-l hm-film">' + vid('intro') + vid('out') + vid('lid') + '</div>' +
      '<div class="hm-l hm-os"><div class="hm-wp" style="background-image:url(' + (port ? A + 'wp-port.webp' + VER : ROOT + 'assets/desk/wallpaper.webp') + ')"></div>' +
        '<div class="hm-icons">' + ic('vault', 'vault', 'vault') + ic('sheet', 'doc', 'cheatsheet.txt') + ic('script', 'doc', 'v93_script.txt') + ic('thumbs', 'folder', 'thumbnails') + ic('trash', 'trash', 'Trash') + '</div>' +
        '<div class="hm-wins"></div>' +
        '<header class="hm-bar">' + I.mark + '<span class="act">Desktop</span><span class="hm-rem"><i></i>Remote control: phone</span><span class="ck"></span><span class="sp"></span><span class="it cof" title="Until he is back">' + I.cup + '<span>5:00</span></span><span class="it net">' + I.wifi + '</span><span class="it net">' + I.bat + '</span></header>' +
        '<div class="hm-nt"></div>' +
        '<nav class="hm-dock"><button type="button" data-dk="files" aria-label="Files">' + I.files + '<b>Files</b></button><button type="button" data-dk="web" class="run" aria-label="Browser">' + I.web + '<b>Browser</b></button><button type="button" data-dk="term" aria-label="Terminal">' + I.term + '<b>Terminal</b></button></nav>' +
      '</div>' +
      '<div class="hm-l hm-lock" style="background-image:url(' + A + 'intro-' + o + '.webp' + VER + ')"><div class="hm-lk"><div><p class="hm-ti"></p><p class="hm-da"></p></div>' +
        '<div class="hm-us"><img src="' + ROOT + 'assets/avatar-cyberflow.webp" alt="" width="76" height="76"><b>cyberflow</b><form autocomplete="off"><input type="text" name="hm-guess" placeholder="Password" aria-label="Laptop password" autocapitalize="off" autocorrect="off" autocomplete="off" spellcheck="false" enterkeyhint="go" maxlength="40" data-1p-ignore data-lpignore="true"><button aria-label="Unlock">' + I.go + '</button></form><p class="hm-er" role="status"></p></div></div><div class="hm-nt"></div></div>' +
      '<div class="hm-tear"></div><div class="hm-gh">' + I.ptr + '<b>cyberflow</b></div>' +
      '<div class="hm-l hm-wall"><div class="hm-rows"></div><div class="hm-inn"><h1>You\'re in.</h1><p></p></div></div><div class="hm-fla"></div>' +
      '<div class="hm-l hm-end"><div class="hm-ec"><p class="tm"></p><h2>You broke in.<br>Now keep the keys.</h2><ul><li>' + I.ok + 'Guessed a weak password</li><li>' + I.ok + 'Shut down a running program</li><li>' + I.ok + 'Cracked a real password hash</li></ul>' +
        '<div class="cta"><a class="hm-go" href="' + ROOT + 'join/" data-cfj-reward data-t="reward_claim_hackme">KEEP THE KEYS</a><p class="pr">$15.22 for your first month<span>Half price because you got in. Then $30.45 a month, cancel anytime.</span></p><button type="button" class="no">close the laptop</button></div></div></div>' +
      '<div class="hm-l hm-bye"><h2>The free lessons are open.</h2><a class="hm-go" href="' + ROOT + 'try/" data-t="hackme_free">Watch a free lesson</a><button type="button" class="re">open the laptop again</button></div>' +
      '<p class="hm-cap" aria-live="polite"></p>' +
      '<div class="hm-ctl"><button type="button" class="hm-hint">Hint</button><button type="button" class="hm-snd" aria-label="Sound on or off">' + I.snd + '</button><button type="button" class="hm-out" aria-label="Leave">' + I.out + '</button></div></div>');
    document.body.appendChild(root); document.documentElement.classList.add('hm-open');
    ['film', 'os', 'lock', 'wall', 'end', 'bye', 'cap', 'bar', 'icons', 'wins', 'gh', 'dock'].forEach(function (k) { el[k] = $('.hm-' + k); });
    el.nt = $('.hm-os .hm-nt'); el.lnt = $('.hm-lock .hm-nt');

    var clock = function () { var d = new Date(), t = d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false }); $('.hm-ti').textContent = t; $('.hm-da').textContent = d.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' }); $('.ck').textContent = d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }) + '   ' + t; };
    clock(); var ci = setInterval(clock, 5000); S.off.push(function () { clearInterval(ci); });

    /* the phone keyboard makes the laptop shorter instead of covering it */
    on(root, 'scroll', function (e) { if (e.target === root || e.target.classList && e.target.classList.contains('hm-l')) e.target.scrollTop = e.target.scrollLeft = 0; }, true);
    var fit = function () { var v = window.visualViewport, H = v ? v.height : innerHeight; root.style.setProperty('--hmh', H + 'px'); if (v) root.style.top = v.offsetTop + 'px'; root.classList.toggle('kb', !wide() && H < (S.full = Math.max(S.full || 0, H)) - 130); };
    fit(); on(window, 'resize', fit); if (window.visualViewport) { on(visualViewport, 'resize', fit); on(visualViewport, 'scroll', fit); }

    on(root, 'pointerdown', function (e) { unlock(); S.px = e.clientX; S.py = e.clientY - (parseFloat(root.style.top) || 0); if (e.target.closest('button, a, .hm-w, .hm-ic')) fx('click', .5); }, true);
    on(root, 'pointermove', function (e) { S.px = e.clientX; S.py = e.clientY - (parseFloat(root.style.top) || 0); }, { passive: true });
    on(root, 'keydown', function (e) { if (e.target.tagName === 'INPUT') { if (e.key === 'Enter') fx('enter', .6); else if (e.key.length === 1 || e.key === 'Backspace') fx('key' + (1 + Math.random() * 6 | 0), .5, .95 + Math.random() * .1); } });
    on(root, 'click', clicks);
    on(document, 'visibilitychange', function () { if (snd.ctx) document.hidden ? snd.ctx.suspend() : snd.ctx.resume(); });
    root.classList.toggle('mute', S.mute); if (snd.out) snd.out.gain.value = S.mute ? 0 : 1;
  }

  function clicks(e) {
    var t = e.target, b;
    if ((b = t.closest('[data-ic]'))) { if (!S.stolen) openIcon(b.getAttribute('data-ic')); return; }
    if ((b = t.closest('[data-dk]'))) { if (!S.stolen) openDock(b.getAttribute('data-dk')); return; }
    if (t.closest('.hm-tb button')) { if (!S.stolen) shut(t.closest('.hm-w').getAttribute('data-w')); return; }
    if (t.closest('.hm-snd')) { S.mute = !S.mute; root.classList.toggle('mute', S.mute); unlock(); if (snd.out) snd.out.gain.setTargetAtTime(S.mute ? 0 : 1, snd.ctx.currentTime, .05); ev(S.mute ? 'mute' : 'unmute'); return; }
    if (t.closest('.hm-out')) { ev('leave_' + S.step); leave(); return; }
    if (t.closest('.hm-hint')) { hint(); return; }
    if ((b = t.closest('.hm-w'))) top(b);
  }

  /* ---------- windows ---------- */
  function win(id, o) {
    var w = $('.hm-w[data-w="' + id + '"]:not(.shut)'); if (w) { top(w); return w; }
    w = h('<section class="hm-w ' + (o.cls || '') + '" data-w="' + id + '" aria-label="' + esc(o.title) + '"><div class="hm-tb"><span>' + esc(o.title) + '</span><button type="button" aria-label="Close">' + I.x + '</button></div><div class="hm-bd">' + o.html + '</div></section>');
    var W = el.wins.clientWidth, H = el.wins.clientHeight - (S.short = root.clientHeight < 700 ? 88 : 150), ww = Math.min(o.w, W - 150), hh = Math.min(o.h, H - 14); w.style.width = ww + 'px'; w.style.height = hh + 'px';
    w.style.left = Math.round(Math.max(134, Math.min(W - ww - 12, 134 + (W - 146 - ww) * o.x))) + 'px'; w.style.top = Math.round(8 + (H - 14 - hh) * o.y) + 'px';
    el.wins.appendChild(w); top(w); fx('open', .5);
    var tb = $('.hm-tb', w); tb.addEventListener('pointerdown', function (e) {
      if (!wide() || e.target.closest('button') || S.stolen) return; var sx = e.clientX - w.offsetLeft, sy = e.clientY - w.offsetTop; tb.setPointerCapture(e.pointerId);
      var mv = function (m) { w.style.left = Math.max(-w.offsetWidth + 90, Math.min(W - 90, m.clientX - sx)) + 'px'; w.style.top = Math.max(0, Math.min(H - 10, m.clientY - sy)) + 'px'; }, up = function () { tb.removeEventListener('pointermove', mv); tb.removeEventListener('pointerup', up); };
      tb.addEventListener('pointermove', mv); tb.addEventListener('pointerup', up);
    });
    return w;
  }
  function top(w) { S.z = (S.z || 10) + 1; w.style.zIndex = S.z; root.querySelectorAll('.hm-w.hm-top').forEach(function (x) { x.classList.remove('hm-top'); }); w.classList.add('hm-top'); $('.act').textContent = w.getAttribute('aria-label'); }
  function shut(id) { var w = $('.hm-w[data-w="' + id + '"]:not(.shut)'); if (!w) return; var v = $('video', w); if (v) v.pause(); w.classList.add('shut'); fx('close', .5); setTimeout(function () { w.remove(); }, 170); $('.act').textContent = 'Desktop'; if (id === 'term') $('[data-dk="term"]').classList.remove('run'); if (id === 'web') { hush.web = 0; duck(false); } }
  function focus(i) { if (i && !TOUCH) i.focus({ preventScroll: true }); }

  function openIcon(id) {
    S.act = Date.now();
    if (id === 'vault') return openVault();
    if (id === 'sheet') { ev('sheet'); hit('sheet'); look('sheet', 0); return win('sheet', { title: 'cheatsheet.txt', w: 560, h: 430, x: .16, y: .3, cls: 'hm-wtxt', html: '<div class="hm-tx"><span class="h">MY CHEAT SHEET</span> <span class="q">(because I forget too)</span><div class="hm-tr"><span>see everything that\'s running</span><kbd>ps</kbd><span>stop a program, using its number</span><kbd>kill 123</kbd><span>crack a password</span><kbd>python cracker.py</kbd></div><b>phone-remote</b> lets me use this laptop from my phone.\nIf it ever acts up, stop it.\n\n<span class="q">All of it goes in the terminal. The black icon at the bottom.</span></div>' }); }
    if (id === 'script') { var first = !S.did.script; hit('script'); win('script', { title: 'v93_script.txt', w: 520, h: 340, x: .6, y: .5, html: '<div class="hm-tx"><span class="h">VIDEO 93</span>\n\nOkay so <s>nice try but I am not</s> and that\'s how\n<s>going to put the real script here</s>.\n\n<span class="q">note to self: the intro is still bad</span></div>' }); if (first && !S.busy) say('x07'); return; }
    if (id === 'thumbs') return win('thumbs', { title: 'thumbnails', w: 520, h: 300, x: .5, y: .6, html: '<div class="hm-fl">' + ['final.png', 'final_2.png', 'final_FINAL.png', 'final_USE_THIS.png', 'ok_this_one.png', 'red_arrow.png'].map(function (n) { return '<div>' + I.doc + n + '</div>'; }).join('') + '</div>' });
    if (id === 'trash') return S.trash ? top(S.trash) : win('bin', { title: 'Trash', w: 420, h: 250, x: .4, y: .5, html: '<div class="hm-fl"><div>' + I.doc + 'old_password.txt</div><div>' + I.folder + 'videos_I_never_finished</div></div>' });
  }
  function openDock(id) {
    S.act = Date.now(); $('[data-dk="' + id + '"]').classList.remove('hop');
    if (id === 'term') return openTerm(); if (id === 'web') return openWeb();
    win('files', { title: 'Files', w: 560, h: 330, x: .5, y: .4, html: '<div class="hm-fl"><div>' + I.folder + 'Desktop</div><div>' + I.folder + 'Downloads</div><div>' + I.folder + 'lessons</div><div>' + I.doc + 'cracker.py</div><div>' + I.doc + 'wordlist.txt</div><div>' + I.folder + 'cat</div></div>' });
  }
  function look(id, yes) { var b = $('[data-ic="' + id + '"], [data-dk="' + id + '"]'); if (!b) return; var c = b.hasAttribute('data-dk') ? 'hop' : 'hm-look'; b.classList.remove(c); if (yes !== 0) { void b.offsetWidth; b.classList.add(c); } }

  /* ---------- notifications + hints ---------- */
  function note(box, o) {
    var n = h('<div class="hm-n ' + (o.cls || '') + '"><span class="a" style="background:' + o.bg + '">' + I[o.ic] + '</span><small>' + o.app + '</small><small>' + (o.at || 'now') + '</small><b>' + o.t + '</b>' + (o.p ? '<p>' + o.p + '</p>' : '') + (o.img ? '<img src="' + o.img + '" alt="' + (o.alt || '') + '">' : '') + '</div>');
    box.appendChild(n); if (o.snd !== 0) fx(o.snd || 'notif', .7); if (o.ms) setTimeout(function () { n.classList.add('out'); setTimeout(function () { n.remove(); }, 320); }, o.ms); return n;
  }
  function hintsNow() {
    var d = S.did;
    if (S.step === 'lock') return ['One notification has my cat\'s name. Another one has the year.', 'Write the cat\'s name, then the year, with no space.', 'It\'s <mark>nmap2019</mark>'];
    if (S.step === 'look') return ['Click the folder called vault.'];
    if (S.step === 'fight') return !d.sheet ? ['Open cheatsheet.txt on the desktop.'] : !d.ps ? ['Open the terminal, the black icon at the bottom.', 'Type <mark>ps</mark> in the terminal and press Enter.'] : ['One program is moving the mouse. Stop it with <mark>kill</mark> and its number.', 'Type <mark>kill 1337</mark> and press Enter.'];
    if (S.step === 'wall') return !d.watched ? ['The browser is still open. It\'s the orange icon at the bottom.'] : ['Open the terminal. The command is the one from the lesson.', 'Type <mark>python cracker.py</mark> and press Enter.'];
    if (S.step === 'open') return ['The cracker found the password. Type it into the vault.', 'It\'s <mark>nowyoutry</mark>'];
    return [];
  }
  function hint() {
    var a = hintsNow(), k = S.step + a[0]; if (!a.length) return; S.h = S.h || {}; var i = Math.min(S.h[k] || 0, a.length - 1); S.h[k] = i + 1; ev('hint_' + S.step, i + 1);
    var box = S.step === 'lock' ? el.lnt : el.nt; box.querySelectorAll('.hint').forEach(function (n) { n.remove(); }); note(box, { app: 'Hint', ic: 'bulb', bg: '#8a6a10', t: a[i], cls: 'hint', snd: 'msg', ms: 9000 });
  }

  /* ---------- the coffee ---------- */
  function coffee() {
    S.end = Date.now() + 300000; S.t0 = Date.now(); var c = $('.cof'), sp = $('.cof span');
    var i = setInterval(function () {
      if (S.step === 'keys') { clearInterval(i); return; } var s = Math.round((S.end - Date.now()) / 1000);
      if (s <= 30 && !cur && !S.busy) { S.end += 240000; s += 240; if (!S.did.milk) { hit('milk'); say('l22'); } note(S.step === 'lock' ? el.lnt : el.nt, { app: 'Coffee', ic: 'cup', bg: '#8a6a10', t: 'Four more minutes', p: 'They ran out of oat milk.', ms: 5000, snd: 'msg' }); }
      s = Math.max(1, s); sp.textContent = (s / 60 | 0) + ':' + ('0' + s % 60).slice(-2); c.classList.toggle('low', s < 60);
    }, 500); S.off.push(function () { clearInterval(i); });
  }

  /* ---------- film ---------- */
  function film(n, rate) {
    var v = $('.v-' + n); el.film.querySelectorAll('video').forEach(function (x) { if (x !== v) x.classList.remove('on'); }); v.muted = true; v.classList.add('on'); layer('film');
    return new Promise(function (ok) {
      var done = false, end = function () { if (!done) { done = true; ok(); } }; v.addEventListener('ended', end); setTimeout(end, speed(n === 'intro' ? 5400 : 4200));
      if (REDUCE) { try { v.currentTime = 99; } catch (e) {} setTimeout(end, speed(1200)); return; }
      v.playbackRate = (rate || 1) * (DEV && Q.get('fast') ? Math.min(4, +Q.get('fast') || 4) : 1); var p = v.play(); if (p && p.catch) p.catch(function () { setTimeout(end, 900); });
    });
  }

  /* ---------- the terminal ---------- */
  function openTerm() {
    var w = $('.hm-w[data-w="term"]:not(.shut)'); if (w) { top(w); focus($('input', w)); return w; }
    w = win('term', { title: 'Terminal', w: 680, h: 410, x: .62, y: .62, cls: 'hm-wterm', html: '<div class="hm-te"><div class="o"></div><form class="hm-in" autocomplete="off"><span class="p">$</span><input aria-label="Type a command" autocapitalize="off" autocorrect="off" autocomplete="off" spellcheck="false" enterkeyhint="go" maxlength="60"></form></div><div class="hm-chips"></div>' });
    $('[data-dk="term"]').classList.add('run'); hit('term'); ev('term'); var i = $('input', w), te = $('.hm-te', w); S.hist = S.hist || []; var hp = S.hist.length;
    print('<span class="d">Type a command and press Enter. Type help if you\'re lost.</span>');
    $('form', w).addEventListener('submit', function (e) { e.preventDefault(); if (S.stolen || S.cracking) return; var c = i.value; i.value = ''; print('<span class="p">$</span> ' + esc(c)); if (c.trim()) { S.hist.push(c); hp = S.hist.length; run(c); } });
    i.addEventListener('keydown', function (e) { if (e.key === 'ArrowUp' && hp > 0) { i.value = S.hist[--hp]; e.preventDefault(); } if (e.key === 'ArrowDown') { i.value = S.hist[++hp] || ''; hp = Math.min(hp, S.hist.length); } });
    te.addEventListener('click', function () { if (!String(getSelection())) i.focus({ preventScroll: true }); });
    $('.hm-chips', w).addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; if (b.classList.contains('go')) { $('form', w).requestSubmit(); return; } i.value = b.getAttribute('data-c'); fx('key2', .5); });
    chips(); focus(i); return w;
  }
  function chips() {
    var c = $('.hm-w[data-w="term"]:not(.shut) .hm-chips'); if (!c || !TOUCH) return; var a = S.step === 'fight' ? ['ps', 'kill '] : S.step === 'wall' ? ['python cracker.py'] : []; c.classList.toggle('on', a.length > 0);
    c.innerHTML = a.map(function (t) { return '<button type="button" data-c="' + t + '">' + t.trim() + '</button>'; }).join('') + '<button type="button" class="go">Enter</button>';
  }
  function print(html) { var o = $('.hm-w[data-w="term"]:not(.shut) .o'); if (!o) return null; var p = h('<pre></pre>'); p.innerHTML = html; o.appendChild(p); o.parentNode.scrollTop = 1e6; return p; }
  function run(raw) {
    var c = raw.trim().toLowerCase().replace(/^\$\s*/, '').replace(/\s+/g, ' ').replace(/^sudo /, ''), m;
    if (/^ps\b/.test(c)) {
      print('<span class="d">  PID   CPU   PROGRAM</span>\n  412    2%   desktop\n  873   11%   browser\n 1029    0%   music' + (S.did.killed ? '' : S.fight ? '\n<span class="hot"><span class="w"> 1337   64%   phone-remote</span></span>   <span class="r">' + (wide() ? 'moving the mouse' : 'the mouse') + '</span>' : '\n 1337    0%   phone-remote'));
      if (S.fight && !S.did.ps) { hit('ps'); ev('ps'); say('x03'); } return;
    }
    if ((m = /^(?:kill|pkill|killall|taskkill)(?: -9| \/pid| \/f)*(?: (.+))?$/.exec(c))) {
      var a = (m[1] || '').trim(); if (!a) return print('<span class="y">kill needs a number. Type ps to see them.</span>');
      if (a === PID || a === 'phone-remote' || a === '#1337') { if (S.did.killed) return print('<span class="d">Already stopped.</span>'); if (!S.fight) return print('<span class="d">phone-remote isn\'t doing anything right now.</span>'); print('<span class="g">phone-remote stopped.</span>'); ev('kill'); return hit('killed'); }
      if (a === '412') return print('<span class="y">That one draws the screen you\'re looking at. Pick another.</span>'); if (a === '873' || a === '1029') return print('<span class="y">Poor thing did nothing wrong. Which one is moving the mouse?</span>');
      return print('<span class="r">There\'s no program with the number ' + esc(a.slice(0, 20)) + '.</span> <span class="d">Type ps to see them.</span>');
    }
    if (/^(python3?|py)?\s*(\.\/|\.\\)?cracker(\.py)?$/.test(c)) return crack();
    if (/^python3?$|^py$/.test(c)) return print('<span class="y">Python needs a file to run. Try python cracker.py</span>');
    if (c === 'help' || c === '?') return print('<span class="w">ps</span>                  what\'s running\n<span class="w">kill 123</span>            stop number 123\n<span class="w">ls</span>                  list the files\n<span class="w">python cracker.py</span>   crack a password');
    if (/^(ls|dir)\b/.test(c)) return print('cheatsheet.txt   <span class="g">cracker.py</span>   thumbnails   v93_script.txt   <span class="y">vault</span>   wordlist.txt');
    if (c === 'whoami') return print('Good question. Not me.'); if (/^cat wordlist/.test(c)) return print('password\ndragon\nmonkey\n<span class="d">... 2,045 more</span>'); if (/^(cat|cd|open|unzip) .*vault/.test(c)) return print('<span class="r">vault is locked.</span>');
    if (/^cat cheat/.test(c)) { openIcon('sheet'); return; } if (/^cat cracker/.test(c)) return print('<span class="d">It\'s the file from the lesson: hash every word in the list, compare it with the target.</span>');
    if (c === 'clear' || c === 'cls') { $('.hm-w[data-w="term"]:not(.shut) .o').innerHTML = ''; return; } if (c === 'exit') return shut('term'); if (/^rm\b|format/.test(c)) return print('<span class="y">Easy. I still need this laptop.</span>');
    print('<span class="r">' + esc(c.split(' ')[0].slice(0, 24)) + ': command not found.</span> <span class="d">Type help to see what works.</span>');
  }

  /* MD5, the real thing (RFC 1321), so the cracker below is honest */
  var K = [], R = [7, 12, 17, 22, 5, 9, 14, 20, 4, 11, 16, 23, 6, 10, 15, 21]; for (var ki = 0; ki < 64; ki++) K[ki] = Math.floor(Math.abs(Math.sin(ki + 1)) * 4294967296) | 0;
  function md5(s) {
    var n = s.length, w = new Int32Array(((n + 8 >> 6) + 1) * 16), a = 1732584193, b = -271733879, c = -1732584194, d = 271733878, i, j; for (i = 0; i < n; i++) w[i >> 2] |= s.charCodeAt(i) << (i % 4) * 8; w[n >> 2] |= 128 << (n % 4) * 8; w[w.length - 2] = n * 8;
    for (j = 0; j < w.length; j += 16) { var A0 = a, B0 = b, C0 = c, D0 = d; for (i = 0; i < 64; i++) { var f, g, q = i >> 4; if (q === 0) { f = b & c | ~b & d; g = i; } else if (q === 1) { f = d & b | ~d & c; g = (5 * i + 1) % 16; } else if (q === 2) { f = b ^ c ^ d; g = (3 * i + 5) % 16; } else { f = c ^ (b | ~d); g = 7 * i % 16; } var t = a + f + K[i] + w[j + g] | 0, r = R[q * 4 + i % 4]; a = d; d = c; c = b; b = b + (t << r | t >>> 32 - r) | 0; } a = a + A0 | 0; b = b + B0 | 0; c = c + C0 | 0; d = d + D0 | 0; }
    return [a, b, c, d].map(function (x) { var o = ''; for (var y = 0; y < 4; y++) o += ('0' + (x >>> y * 8 & 255).toString(16)).slice(-2); return o; }).join('');
  }
  function words() {
    var b = 'password dragon monkey shadow master sunshine princess football iloveyou letmein welcome admin login qwerty superman batman michael jordan harley hunter ranger buster soccer hockey george andrew charlie thomas jessica pepper ginger cookie summer winter spring autumn coffee cheese pizza orange banana purple silver golden diamond matrix ninja pirate wizard knight tiger falcon eagle wolf panda rocket laser turbo guitar piano drummer hacker cyber secret'.split(' '), s = ' 1 12 123 1234 12345 01 07 007 11 21 22 23 77 88 99 100 1990 1995 1999 2000 2001 2005 2010 2015 2019 2020 2021 2022 2023 2024 2025'.split(' '), o = [];
    s.forEach(function (y) { b.forEach(function (x) { o.push(x + y); }); }); o = o.slice(0, 2047); o.splice(1702, 0, 'now' + 'you' + 'try'); return o;
  }
  function crack() {
    if (S.fight && !S.did.killed) return print('<span class="y">Can\'t. phone-remote is holding the keyboard. Stop it first.</span>'); if (S.step === 'look') return print('<span class="y">Nothing to crack yet.</span>'); if (S.did.cracked) return print('<span class="g">Found password: nowyoutry</span>');
    hush(); S.cracking = true; S.busy = 1; ev('crack'); var w = words(), i = 0, t0 = performance.now(), T = speed(4200), s = S, hitAt = -1; print('<span class="d">target     </span>' + (wide() ? HASH + '   <span class="d">the vault</span>' : HASH.slice(0, 20) + '...') + '\n<span class="d">word list  </span>' + w.length.toLocaleString('en-US') + ' words'); var p = print(' '); loop('crack', .8, .2);
    (function step() {
      if (S !== s) return; var k = Math.min(1, (performance.now() - t0) / T), to = Math.min(w.length, Math.ceil(w.length * k)), hs = ''; for (; i < to && hitAt < 0; i++) { hs = md5(w[i]); if (hs === HASH) hitAt = i; }
      var q = Math.min(i, w.length), f = Math.round(q / w.length * 100); if (hs || hitAt >= 0) p.innerHTML = '<span class="d">trying     </span>' + (w[Math.max(0, i - 1)] + '              ').slice(0, 15) + '<span class="d">' + (hs || HASH).slice(0, 12) + '...</span>\n<span class="d">           </span><span class="pb"><i style="width:' + f + '%"></i></span>  ' + q.toLocaleString('en-US'); $('.hm-w[data-w="term"]:not(.shut) .hm-te') && ($('.hm-w[data-w="term"]:not(.shut) .hm-te').scrollTop = 1e6);
      if (hitAt < 0 && i < w.length) return requestAnimationFrame(step);
      loop('crack', 0, .1); fx('unlock', .8); print('<span class="g">Found password: <b>' + w[hitAt] + '</b></span>\n<span class="d">' + (hitAt + 1).toLocaleString('en-US') + ' guesses, and your browser really hashed every one.</span>'); S.cracking = false; S.busy = 0; hit('watched'); hit('cracked');
    })();
  }

  /* ---------- the browser, with a real lesson still open ---------- */
  function openWeb() {
    var w = $('.hm-w[data-w="web"]:not(.shut)'); if (w) { top(w); return w; } ev('browser');
    w = win('web', { title: 'Browser', w: 980, h: 800, x: .5, y: .2, cls: 'hm-wweb', html: '<div class="hm-br"><div class="hm-tabs"><span>Cracking Password Hashes with Python</span><span>oat milk near me</span><span>can a cat see the terminal</span></div><div class="hm-url">' + I.back + I.re + '<div>CyberFlow Academy / Python For Hackers / Chapter 5</div></div><div class="hm-pg"><div class="hm-vd"><video playsinline preload="auto" src="' + A + 'lesson.mp4' + VER + '" poster="' + A + 'lesson.webp' + VER + '"></video><button type="button" class="pl" aria-label="Play 20 seconds of the lesson"><i>' + I.play + '</i></button><span class="ln"></span></div><div class="hm-pt"><div><h2>Cracking Password Hashes with Python</h2><p>20 seconds from a real lesson in the academy</p></div><button type="button" class="sk">Skip</button></div></div></div>' });
    var clipStop = function () { log({ clipStop: 1 }); };
    var v = $('video', w), box = $('.hm-vd', w), sk = $('.sk', w); hit('web');
    var done = function () { if (sk.classList.contains('now')) return; sk.classList.add('now'); sk.textContent = 'Open the terminal'; duck(false); hit('watched'); };
    var play = function () { hush(); if (v.ended || v.currentTime > 19) v.currentTime = 0; v.muted = S.mute; v.volume = 1; box.classList.add('play'); duck(true); ev('clip'); log({ clip: v.currentTime }); var p = v.play(); if (p && p.catch) p.catch(function () { v.muted = true; v.play(); }); };
    $('.pl', w).addEventListener('click', play); v.addEventListener('click', function () { if (v.paused) play(); else { v.pause(); box.classList.remove('play'); duck(false); } });
    v.addEventListener('timeupdate', function () { $('.ln', w).style.width = v.currentTime / (v.duration || 20) * 100 + '%'; v.muted = S ? S.mute : true; }); v.addEventListener('pause', clipStop); v.addEventListener('ended', function () { box.classList.remove('play'); done(); });
    sk.addEventListener('click', function (e) { if (sk.classList.contains('now')) { e.stopPropagation(); fx('click', .5); if (!wide()) shut('web'); openTerm(); } else { ev('clip_skip', Math.round(v.currentTime)); v.pause(); box.classList.remove('play'); done(); } }); return w;
  }

  /* ---------- his pointer ---------- */
  function at(e) { var r = e.getBoundingClientRect(), o = root.getBoundingClientRect(); return [r.left - o.left + r.width / 2, r.top - o.top + r.height / 2]; }
  function gset() { el.gh.style.transform = 'translate(' + S.gx.toFixed(1) + 'px,' + S.gy.toFixed(1) + 'px)'; if (S.carry) S.carry(S.gx, S.gy); }
  function ghost(x, y, ms) {
    x = Math.min(x, Math.max(root.clientWidth - 122, S.carry || S.exact ? x : 0));
    var s = S, x0 = S.gx, y0 = S.gy, dx = x - x0, dy = y - y0, len = Math.hypot(dx, dy) || 1, arc = Math.min(70, len * .14) * (dx > 0 ? 1 : -1), t0 = performance.now(); ms = speed(ms);
    return new Promise(function (ok, no) { (function f() { if (S !== s) return no(STOP); if (S.dead) return ok(); var k = Math.min(1, (performance.now() - t0) / ms), e = k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2, a = Math.sin(k * Math.PI) * arc; S.gx = x0 + dx * e - dy / len * a; S.gy = y0 + dy * e + dx / len * a; gset(); k < 1 ? requestAnimationFrame(f) : ok(); })(); });
  }
  function tap() { fx('click', .6); var r = h('<i class="hm-rp" style="left:' + S.gx + 'px;top:' + S.gy + 'px"></i>'); root.appendChild(r); setTimeout(function () { r.remove(); }, 420); }
  function glitch(ms) { root.classList.add('glitch'); setTimeout(function () { root && root.classList.remove('glitch'); }, ms || 420); }

  /* ============================================================ the story ============================================================ */
  async function intro() {
    S.step = 'intro'; mode('black'); ['l01', 'l02', 'l03', 'wake', 'hit', 'room', 'notif', 'l04', 'wrong', 'unlock', 'x01', 'l06', 'l07', 'click', 'enter', 'key1', 'key2', 'key3', 'key4', 'key5', 'key6'].forEach(load);
    await Promise.race([load('l01'), sleep(1500)]); await sleep(S.home ? 700 : 350); await say('l01', { tail: 650 }); await say('l02', { tail: 350 });
    mode('film'); fx('wake', .8); loop('room', .55, 2); var v = film('intro'); await sleep(900); var t = say('l03'); await v; await lock(t);
  }

  async function lock(talk) {
    S.step = 'lock'; mode('lock'); layer('lock'); await sleep(REDUCE ? 50 : 420); $('.hm-lk').classList.add('on'); layer('film', false); coffee(); ev('lock');
    var form = $('.hm-us form'), inp = $('input', form), er = $('.hm-us .hm-er'), tries = 0, told = false; focus(inp);
    var tell = function () { if (!told && !S.did.unlocked) { told = true; return say('l04'); } };
    form.addEventListener('submit', function (e) {
      e.preventDefault(); var g = clean(inp.value); if (!g || S.did.unlocked) return;
      if (g === LOCKPW) { hit('unlocked'); inp.blur(); return; }
      tries++; ev('wrong_lock', tries); fx('wrong', .8); inp.value = ''; form.classList.remove('hm-shake'); void form.offsetWidth; form.classList.add('hm-shake'); er.textContent = g === 'nmap' ? 'Close. The year is missing.' : g === '2019' ? 'Close. The cat is missing.' : 'Wrong password';
      if (g === 'nmap' || g === '2019') return; if (tries === 1) say('x01', { tail: 60 }).then(function (ok) { if (ok) tell(); }); else if (tries === 2) say('x02'); else if (tries === 4) say('l05');
    });
    if (talk) await Promise.race([talk, until('unlocked')]); await Promise.race([sleep(350), until('unlocked')]);
    var N = [{ app: 'YouTube', ic: 'chat', bg: '#c4232c', t: 'New comment on your last video', p: 'first', cls: 'joke' }, { app: 'Paws Vet', ic: 'paw', bg: '#2f7d6b', t: 'Nmap is due for his shots', p: 'Tomorrow at 4 PM. Bring the angry one.' }, { app: 'Photos', ic: 'pic', bg: '#4a63c9', t: 'On this day in 2019', p: 'You and Nmap, day one.', img: A + 'cat.webp' + VER, alt: 'A cat on a window sill at night' }];
    for (var i = 0; i < 3 && !S.did.unlocked; i++) { note(el.lnt, N[i]); await Promise.race([sleep(i === 2 ? 300 : 1000), until('unlocked')]); }
    if (!S.did.unlocked) root.classList.add('has-hint'); var stop = nudge([[4200, function () { if (!cur) tell(); }], [24000, function () { if (!cur && !S.did.unlocked) say('l05'); }]]);
    await until('unlocked'); stop(); hush(); ev('unlock', Math.round((Date.now() - S.t0) / 1000)); await desk();
  }

  async function desk() {
    root.classList.remove('has-hint'); S.step = 'look'; fx('unlock', .9); layer('os'); mode('os'); el.lock.classList.add('go'); layer('lock', false); ['l08', 'l09', 'l10', 'x03', 'x04', 'x05', 'x06', 'x07', 'open', 'close', 'takeover', 'glitch2', 'tension', 'cafe'].forEach(load);
    await sleep(500); (async function () { await say('l06', { tail: 420 }); if (S.step === 'look' && !S.did.vault) { await say('l07'); } })().catch(function () {});
    var stop = nudge([[7800, function () { look('vault'); root.classList.add('has-hint'); }], [21000, function () { if (!cur) say('x06'); look('vault'); }], [38000, function () { look('vault'); }]]);
    await until('vault'); stop(); await fight();
  }

  function openVault() {
    if ($('[data-ic="vault"]').classList.contains('gone')) return; hit('vault');
    var w = $('.hm-w[data-w="vault"]:not(.shut)'); if (w) { top(w); focus($('input', w)); return w; }
    w = win('vault', { title: 'vault', w: 430, h: 336, x: .42, y: .34, cls: 'hm-wsm', html: '<div class="hm-va">' + I.vault + '<h2>This folder is locked</h2><form class="hm-f" autocomplete="off"><input type="text" name="hm-vault" placeholder="Password" aria-label="Vault password" autocapitalize="off" autocorrect="off" autocomplete="off" spellcheck="false" enterkeyhint="go" maxlength="40" data-1p-ignore data-lpignore="true"><button>Open</button></form><p class="hm-er" role="status"></p></div>' });
    var i = $('input', w), er = $('.hm-er', w), n = 0; focus(i);
    $('form', w).addEventListener('submit', function (e) {
      e.preventDefault(); if (S.stolen) return; var g = clean(i.value).replace(/[.!]/g, ''); if (!g) return; if (g === 'nowyoutry' && (S.step === 'wall' || S.step === 'open')) { i.blur(); return hit('open'); }
      n++; fx('wrong', .8); w.classList.remove('hm-shake'); void w.offsetWidth; w.classList.add('hm-shake'); i.value = ''; er.textContent = g === LOCKPW ? 'Good try. Different password.' : 'Wrong password'; if (S.step === 'wall') { ev('wrong_vault', n); hit('tried'); }
    });
    return w;
  }

  async function fight() {
    S.step = 'fight'; S.busy = 1; root.classList.remove('has-hint'); hush(); ev('vault'); await sleep(450); await say('l08', { tail: 500 });
    S.stolen = true; S.fight = true; if (document.activeElement) document.activeElement.blur(); root.classList.add('stolen'); S.gx = Math.min(root.clientWidth - 30, S.px || root.clientWidth / 2); S.gy = Math.min(root.clientHeight - 40, S.py || root.clientHeight / 2); gset(); el.gh.classList.add('on', 'jit'); fx('takeover', .7); glitch(); loop('tension', .62, .6); loop('cafe', .5, 1); ev('takeover');
    await sleep(700); el.gh.classList.remove('jit'); el.gh.classList.add('his'); root.classList.add('taken'); var t = say('l09');
    await ghost(root.clientWidth * .5, root.clientHeight * .3, 700); await ghost(root.clientWidth * .62, root.clientHeight * .55, 600);
    var ws = [].slice.call(root.querySelectorAll('.hm-w:not(.shut)')).sort(function (a, b) { return b.style.zIndex - a.style.zIndex; });
    for (var i = 0; i < ws.length; i++) { var c = at($('.hm-tb button', ws[i])); S.exact = 1; await ghost(c[0], c[1], 520); S.exact = 0; tap(); shut(ws[i].getAttribute('data-w')); await sleep(170); }
    await t; var ic = $('[data-ic="vault"]'), bin = $('[data-ic="trash"]'), a = at(ic); S.exact = 1; await ghost(a[0], a[1], 620); S.exact = 0; tap(); ic.classList.add('drag'); S.carry = function (x, y) { ic.style.transform = 'translate(' + (x - a[0]) + 'px,' + (y - a[1]) + 'px) scale(.9)'; };
    t = say('x04'); var b = at(bin); await sleep(160); await ghost(b[0], b[1], 1050); S.carry = null; ic.classList.add('gone'); ic.classList.remove('drag'); ic.style.transform = ''; bin.classList.add('hm-look'); fx('close', .8);
    var dlg = S.trash = win('trash', { title: 'Trash', w: 380, h: 172, x: .96, y: .06, cls: 'hm-wsm hm-wlow', html: '<div class="hm-pr"><b>Emptying the trash</b><small>vault, 1 item</small><div class="bar"><i></i></div></div>' }), bar = $('.bar i', dlg), lab = $('small', dlg);
    $('.hm-tb button', dlg).style.visibility = 'hidden'; bar.style.transition = 'width ' + speed(1900) + 'ms cubic-bezier(.2,.7,.3,1)'; void bar.offsetWidth; bar.style.width = '97%'; await ghost(root.clientWidth * .72, root.clientHeight * .5, 800);
    S.stolen = false; root.classList.remove('stolen'); S.busy = 0; await sleep(900); lab.textContent = 'vault, 1 item, 97%'; root.classList.add('has-hint'); meddle();
    var stop = nudge([[15500, function () { if (!S.did.sheet) look('sheet'); }], [30000, function () { if (!S.did.sheet) look('sheet'); else if (!S.did.term) look('term'); }], [47000, function () { if (!S.did.killed && !S.did.ps) look('term'); }]]);
    until('sheet').then(function () { setTimeout(function () { if (S && S.fight && !S.did.term) look('term'); }, speed(6500)); }); until('sheet').then(chips);
    (async function () { if (!S.did.killed) { await t; await sleep(250); if (!S.did.sheet) await say('x05', { tail: 350 }); if (!S.did.sheet && !S.did.killed) { look('sheet'); await say('l10'); } } })().catch(function () {});
    ['l11', 'l12', 'l13', 'l14', 'l15', 'l16', 'crack', 'vault', 'cards', 'l17'].forEach(load); $('.v-out').preload = 'auto';
    await until('killed'); stop(); await fall(dlg, lab, bar, ic);
  }

  /* he keeps moving things around until he's stopped */
  async function meddle() {
    try {
      while (S && S.fight) {
        await sleep(3200 + Math.random() * 2600); if (!S || !S.fight) return; var w = $('.hm-w[data-w="term"]:not(.shut)');
        if (w && wide() && !S.tug) { S.tug = true; var tb = at($('.hm-tb', w)); await ghost(tb[0], tb[1], 700); if (!S.fight) return; tap(); var lx = w.offsetLeft, ly = w.offsetTop, gx = S.gx, gy = S.gy; S.carry = function (x, y) { w.style.left = lx + x - gx + 'px'; w.style.top = Math.max(0, ly + y - gy) + 'px'; }; await ghost(gx - 120, gy - 40, 520); await ghost(gx - 40, gy + 10, 420); S.carry = null; }
        else await ghost(root.clientWidth * (.42 + Math.random() * .5), root.clientHeight * (.2 + Math.random() * .5), 900);
      }
    } catch (e) { if (!e || !e.stop) throw e; }
  }

  async function fall(dlg, lab, bar, ic) {
    S.dead = true; S.fight = false; S.carry = null; S.busy = 1; hush(); root.classList.remove('has-hint'); el.gh.classList.add('jit'); fx('glitch2', .9); glitch(300); loop('tension', 0, .3); loop('cafe', 0, .6); await sleep(620); el.gh.classList.remove('jit', 'his'); root.classList.remove('taken');
    var g = el.gh.animate([{ transform: el.gh.style.transform }, { transform: 'translate(' + (S.gx + 26) + 'px,' + (root.clientHeight + 60) + 'px) rotate(70deg)' }], { duration: speed(780), easing: 'cubic-bezier(.55,0,1,.6)', fill: 'forwards' }); setTimeout(function () { el.gh && el.gh.classList.remove('on'); g.cancel(); }, speed(800));
    bar.style.transition = 'width .5s'; bar.style.width = '0'; $('b', dlg).textContent = 'Stopped'; lab.textContent = 'vault was put back'; await sleep(500); ic.classList.remove('gone'); ic.classList.add('back'); fx('msg', .8);
    var t = say('l11', { tail: 350 }); await sleep(1700); S.trash = null; shut('trash'); await t; await wall();
  }

  async function wall() {
    S.step = 'wall'; S.busy = 0; chips(); var t = say('l12', { tail: 200 }); await sleep(900); if (!wide()) shut('term'); shut('sheet'); openVault(); await t; ev('wall');
    if (!S.did.tried && !S.did.cracked) await Promise.race([until('tried'), until('cracked'), until('web'), sleep(5500)]);
    if (!S.did.cracked && !S.did.web) { await sleep(500); if (!S.did.web) await say('l13', { tail: 550 }); if (!S.did.web) { $('[data-dk="web"]').classList.add('run'); setTimeout(function () { if (S && !S.did.web) look('web'); }, speed(3300)); await say('l14'); } }
    root.classList.add('has-hint'); var stop = nudge([[9000, function () { if (!S.did.web) look('web'); }], [22000, function () { if (!S.did.web) look('web'); }], [45000, function () { look(S.did.web ? 'term' : 'web'); }]]);
    await until('watched'); if (!S.did.cracked) { say('l15'); chips(); setTimeout(function () { if (S && !S.did.cracked) look('term'); }, speed(1500)); } await until('cracked'); stop();
    S.step = 'open'; chips(); await sleep(900); t = say('l16'); ['l18', 'l19', 'l20', 'warm', 'x08'].forEach(load); await sleep(1200); shut('web'); if (!wide()) shut('term'); var w = openVault(); $('h2', w).textContent = 'Now you try'; $('.hm-er', w).textContent = ''; await until('open'); hush(); await vault(w);
  }

  async function vault(w) {
    S.step = 'keys'; S.busy = 1; S.time = S.t0 ? Date.now() - S.t0 : 0; ls('cf-hm', JSON.stringify({ ms: S.time, at: Date.now() })); ev('open', Math.round(S.time / 1000)); root.classList.remove('has-hint'); $('.hm-va', w).classList.add('ok'); $('.hm-va h2', w).textContent = 'Opening'; $('.hm-er', w).textContent = ''; fx('unlock', .9); await sleep(650);
    fx('vault', 1); fx('cards', .6); var li = h('<div class="hm-list"></div>'); $('.hm-bd', w).appendChild(li); var n = 0, s = S, iv = setInterval(function () { if (S !== s || n >= NAMES.length) return clearInterval(iv); for (var q = 0; q < 2 && n < NAMES.length; q++) li.appendChild(h('<div><i>+</i>' + esc(NAMES[n++]) + '</div>')); li.scrollTop = 1e6; }, speed(40)); tiles(); await sleep(1600); clearInterval(iv);
    el.wall.style.transition = 'none'; layer('wall'); mode('wall'); $('.hm-fla').animate([{ opacity: 0, transform: 'scale(.4)' }, { opacity: .95, transform: 'scale(1)', offset: .18 }, { opacity: 0, transform: 'scale(1.5)' }], { duration: speed(1500), easing: 'ease-out' }); burst(); setTimeout(function () { if (el.os) layer('os', false); }, 700);
    await sleep(950); el.wall.classList.add('say'); count(); await sleep(650); await say('l17', { tail: 1100 }); el.wall.style.transition = ''; await keys();
  }
  function tiles() {
    var W = root.clientWidth, H = root.clientHeight, tw = Math.round(Math.max(142, Math.min(238, W / 6.6))), th = Math.round(tw * 9 / 16), g = Math.round(tw * .07), rows = Math.ceil(H * 1.32 / (th + g)), cols = Math.ceil(W * 1.34 / (tw + g)), box = $('.hm-rows'), n = 0, html = ''; box.style.gap = g + 'px';
    for (var r = 0; r < rows; r++) { html += '<div class="hm-row" style="gap:' + g + 'px;margin-left:' + (r % 2 ? tw * .4 : 0) + 'px">'; for (var c = 0; c < cols; c++, n++) { var k = (n * 7 + r * 5) % 96; html += '<i class="hm-t" style="width:' + tw + 'px;height:' + th + 'px;background-image:url(' + A + 'wall.webp' + VER + ');background-position:' + (k % 12) / 11 * 100 + '% ' + (k / 12 | 0) / 7 * 100 + '%"></i>'; } html += '</div>'; } box.innerHTML = html;
  }
  function burst() {
    var W = root.clientWidth, H = root.clientHeight, b = $('.hm-rows'), bw = b.offsetWidth, bh = b.offsetHeight;
    [].forEach.call(b.children, function (row, r) {
      if (!REDUCE) row.animate([{ transform: 'translateX(' + (r % 2 ? 46 : -46) + 'px)' }, { transform: 'translateX(' + (r % 2 ? -46 : 46) + 'px)' }], { duration: 26000, direction: 'alternate', iterations: Infinity, easing: 'linear' });
      [].forEach.call(row.children, function (t) { var x = bw / 2 - (row.offsetLeft + t.offsetLeft + t.offsetWidth / 2), y = bh / 2 - (row.offsetTop + t.offsetHeight / 2), d = Math.hypot(x / W, y / H); if (row.offsetParent !== b) x = bw / 2 - (t.offsetLeft + t.offsetWidth / 2); t.animate([{ transform: 'translate(' + x + 'px,' + y + 'px) scale(.05) rotate(' + (Math.random() * 80 - 40) + 'deg)', opacity: 0 }, { opacity: 1, offset: .25 }, { transform: 'none', opacity: 1 }], { duration: speed(REDUCE ? 10 : 820 + d * 700), delay: speed(REDUCE ? 0 : d * 260 + Math.random() * 120), easing: 'cubic-bezier(.12,.8,.2,1)', fill: 'backwards' }); });
    });
  }
  function count() { var p = $('.hm-inn p'), t0 = performance.now(), s = S, T = speed(1500); (function f() { if (S !== s) return; var k = Math.min(1, (performance.now() - t0) / T), e = 1 - Math.pow(1 - k, 3); p.textContent = Math.round(464 * e) + ' lessons. ' + Math.round(87 * e) + ' labs. Everything I know.'; if (k < 1) requestAnimationFrame(f); })(); }

  async function keys(again) {
    S.step = 'keys'; S.busy = 1; loop('warm', .75, 3); loop('room', .5, 1); $('.v-out').preload = $('.v-lid').preload = 'auto'; ['l21', 'lid'].forEach(load); var v = film('out'), t = null; layer('wall', false); mode('film'); root.classList.add('kv');
    if (!again) { await sleep(700); t = say('l18'); } await v; if (t) await t; mode('end'); root.classList.add('up'); layer('end'); ev('end');
    var m = S.time / 1000 | 0, li = el.end.querySelectorAll('li'), all = function () { el.end.querySelectorAll('.hm-ec > *, li').forEach(function (x) { x.classList.add('on'); }); hit('shown'); }; $('.tm').textContent = m > 5 ? 'You got in. ' + (m >= 60 ? (m / 60 | 0) + ' min ' : '') + m % 60 + ' s' : 'You got in.';
    $('.hm-ec .no').addEventListener('click', function (e) { e.stopPropagation(); bye(); }); $('.hm-ec .hm-go').addEventListener('click', function () { ev('keep'); if (S) S.kept = true; hush(); all(); setTimeout(sheet, 90); }); ['k01', 'k02', 'k03', 'k04', 'k05', 'k06'].forEach(load); el.end.addEventListener('click', all);
    ['.tm', 'h2', 'ul'].forEach(function (q, i) { setTimeout(function () { if (el.end) $('.hm-ec ' + q).classList.add('on'); }, speed(i * 260)); });
    if (again) { all(); await say('x08'); return; }
    [2350, 3500, 4600].forEach(function (ms, i) { setTimeout(function () { if (S && !S.kept) { li[i].classList.add('on'); fx('msg', .45, 1 + i * .12); } }, speed(ms)); });
    await say('l19', { tail: 450 }); if (S.gone || S.kept) return; setTimeout(function () { if (S) { all(); } }, speed(3300)); await say('l20');
  }
  /* ---------- the payment window is open (js/join.js) ----------
     A few dry lines, never many: one when it opens, two if they hesitate, one if they close it, one if they come back, one when they're in.
     The second they touch the form he goes quiet and stays quiet. */
  function sheet() {
    var c = document.querySelector('.cfj:not(.cfj-inline)'), s = S; if (!s || s.sheet || !c || c.hidden) return;
    s.sheet = c; s.opens = (s.opens || 0) + 1; loop('warm', .4, 1.5); var stop = function () {}, busy = false, later = [];
    var b = s.bub = h('<div class="hm-say" role="status"><img src="' + ROOT + 'assets/avatar-cyberflow.webp" alt="" width="34" height="34"><span></span></div>'); document.body.appendChild(b);
    var line = function (id) { if (S === s && s.sheet && !busy && !s.paid && !cur) say(id, { tail: 700 }); };
    var form = function () { setTimeout(function () { var a = document.activeElement; if (S !== s || !s.sheet || busy || !a || a.tagName !== 'IFRAME' || !c.contains(a)) return; busy = true; stop(); if (!s.paid) hush(); ev('form'); }, 0); };
    var end = function () { stop(); later.forEach(clearTimeout); eye.disconnect(); window.removeEventListener('blur', form); b.remove(); if (s.bub === b) s.bub = null; s.sheet = null; };
    var eye = new MutationObserver(function () {
      if (S !== s) return end();
      if (c.classList.contains('cfj-is-done') && !s.paid) { s.paid = true; stop(); hush(); fx('unlock', .8); later.push(setTimeout(function () { if (S === s && s.sheet) say('k06', { tail: 900 }); }, speed(500))); }
      if (c.hidden) { hush(); end(); loop('warm', .75, 1.5); ev('form_closed', s.opens); if (!s.paid && s.opens === 1) setTimeout(function () { if (S === s && !s.sheet && !s.gone && !cur) say('k04', { tail: 600 }); }, speed(450)); }
    });
    eye.observe(c, { attributes: true, attributeFilter: ['class', 'hidden'] }); window.addEventListener('blur', form); s.off.push(end);
    if (s.opens < 3) later.push(setTimeout(function () { line(s.opens === 1 ? 'k01' : 'k05'); }, speed(750)));
    if (s.opens === 1) stop = nudge([[15000, function () { line('k02'); }], [36000, function () { line('k03'); }]]);
  }
  async function bye() {
    try {
      if (S.gone) return; S.gone = true; ev('close'); hush(); layer('end', false); mode('film'); root.classList.remove('up'); loop('warm', 0, 1.2); var v = film('lid'); setTimeout(function () { if (S) { fx('lid', .9); loop('room', .2, .5); } }, speed(930)); await v; mode('end'); root.classList.add('bye-on'); layer('bye'); say('l21');
      $('.hm-bye .re').onclick = function () { S.gone = false; root.classList.add('up'); root.classList.remove('bye-on'); layer('bye', false); $('.v-lid').classList.remove('on'); $('.v-out').classList.add('on'); $('.v-lid').currentTime = 0; layer('end'); el.end.querySelectorAll('.hm-ec > *, li').forEach(function (x) { x.classList.add('on'); }); loop('warm', .75, 1.5); loop('room', .5, 1); ev('reopen'); };
    } catch (e) { if (!e || !e.stop) throw e; }
  }

  /* ---------- in and out ---------- */
  function start(o) {
    if (S) return; o = o || {}; S = { did: {}, wait: {}, off: [], home: !!o.home, leave: o.onLeave, mute: false }; unlock(); build(); ev('start'); var sc = DEV && Q.get('scene'), old = null; try { old = JSON.parse(ls('cf-hm') || 'null'); } catch (e) {}
    var skip = function () { S.t0 = Date.now() - 252000; S.end = Date.now() + 48000; layer('os'); mode('os'); };
    var go = sc === 'lock' ? function () { return lock(); } : sc === 'desk' ? function () { coffee(); return desk(); } : sc === 'fight' ? function () { coffee(); skip(); hit('vault'); openVault(); return fight(); } : sc === 'wall' ? function () { coffee(); skip(); hit('killed'); return wall(); } : sc === 'vault' ? function () { coffee(); skip(); S.step = 'open'; hit('cracked'); return vault(openVault()); } : sc === 'keys' ? function () { S.time = 252000; return keys(); } : old && !o.fresh && !sc ? function () { S.time = old.ms || 0; ev('return'); return keys(true); } : intro;
    go().catch(function (e) { if (!e || !e.stop) { console.error(e); } });
  }
  function leave() {
    var f = S && S.leave; if (!S) return; hush(); quiet(); S.off.forEach(function (x) { try { x(); } catch (e) {} }); S = null; if (root) root.remove(); root = null; el = {}; document.documentElement.classList.remove('hm-open'); if (f) f(); else location.href = ROOT || '/';
  }
  function preload() { ['l01', 'l02', 'down', 'glitch', 'hit', 'key1', 'key2', 'key3', 'key4', 'wake'].forEach(function (n) { if (!snd.buf[n]) { var k = fetch(A + 'a/' + n + '.mp3' + VER); k.catch(function () {}); } }); }
  window.HackMe = { start: start, leave: leave, preload: preload, fx: function (n, v, r) { unlock(); var b = ready(n); if (b) fx(n, v, r); else load(n).then(function () { fx(n, v, r); }); }, load: load, unlock: unlock, get state() { return S; } };
})();
