/* ============================================================
   The 2-minute hack (two doors, 2026-12-22).
   One one-tap question (it picks the hack), then a practice target that lives entirely in this page:
   a fake terminal in plain JS. No server, no network calls, no sign-up.
   Every target is clearly a practice one and nothing here works on real systems.
   v4 (creator's notes, 2026-12-22): the second question is gone, the options got flat icons, and the first
   command that isn't found opens the join pop-up once.
   v9 (2026-12-23): embed mode. A page with <div class="hk hk-embed" id="hk" data-embed="wifi"> gets that one hack inside
   the page: no question, no top bar, no join pop-up, no reward and no "next" screen. The page around it listens for the
   window event "cf:hack" (detail.what = start | done | continue) and decides what comes after. /hack/ is unchanged.
   ============================================================ */
(function () {
  'use strict';

  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var ev = function (name, val) { try { if (typeof window.pulse === 'function') window.pulse('hack', name, val); } catch (e) {} };

  /* ---------- courses each path leads to (n = how many free lessons it has: try/courses.js fr) ---------- */
  var COURSE = {
    web: { code: 'web', slug: 'website-hacking', n: 4, t: 'Website Hacking', icon: 'webhack',
      line: 'The Website Hacking course is this on a bigger scale: info gathering, file upload bugs, SQL injection, XSS, and how to fix each one. A few of its best lessons are free.' },
    and: { code: 'and', slug: 'android-hacking', n: 4, t: 'Android Hacking', icon: 'android',
      line: 'Android Hacking goes all the way: look inside APKs with apktool and jadx, find where apps leak data and watch their traffic. A few of its best lessons are free.' },
    feh: { code: 'feh', slug: 'full-ethical-hacking-3-0', n: 5, t: 'Full Ethical Hacking 3.0', icon: 'feh',
      line: 'Full Ethical Hacking 3.0 takes this all the way: build your own lab, then scan, sniff, exploit and stay anonymous. A few of its best lessons are free.' },
    adv: { code: 'adv', slug: 'advanced-ethical-hacking', n: 4, t: 'Advanced Ethical Hacking 2.0', icon: 'adv',
      line: 'Advanced Ethical Hacking 2.0 takes this further: sniff Wi-Fi, catch the WPA handshake, crack it with a wordlist and capture passwords on a network. A few of its best lessons are free.' },
    feh0: { code: 'feh', slug: 'full-ethical-hacking-3-0', n: 5, t: 'Full Ethical Hacking 3.0', icon: 'feh',
      line: 'Full Ethical Hacking 3.0 starts right here, from zero: your own lab, Linux, then real hacking step by step. A few of its best lessons are free.' },
    osint: { code: 'osint', slug: 'osint', n: 4, t: 'OSINT', icon: 'osint',
      line: 'The OSINT course is this, everywhere: search operators, finding people, phone numbers and emails, and what images and maps give away. A few of its best lessons are free.' }
  };

  /* ---------- the question ----------
     Each option shows the real course icon (try/icons, the same ones as the course sidebar) of the course
     that pick leads to: HACKS[k].course -> COURSE[...].icon. So the icon can never point somewhere else. */
  var Q1 = [
    { k: 'web', t: 'Websites and bug bounty', reply: 'Websites. Good pick: companies pay real money for the bugs you find.' },
    { k: 'phones', t: 'Phones and apps', reply: 'Phones. Nice: you\'re about to open up an app the way mobile testers do.' },
    { k: 'wifi', t: 'Wi-Fi and networks', reply: 'Wi-Fi and networks. Everything you do online crosses one, and most people never look at what\'s inside.' },
    { k: 'osint', t: 'Finding anything online (OSINT)', reply: 'OSINT. Fun one: you\'d be shocked how much a single photo gives away.' },
    { k: 'none', t: 'No idea yet, show me', reply: 'No idea yet is totally fine. We\'ll start with the very first thing every hacker learns.' }
  ];
  /* with one question, everyone gets the same hint timing (the old "a little" level was 40 s, "brand new" 20 s) */
  var LVL = { nudge: 30000 };
  /* Mission panel v2 (creator 2026-12-22): one short "why" per step, shown under the step you're on, and the target as a chip. */
  var WHY = {
    web: ['Sites list the pages search engines should skip at /robots.txt, and anyone can read that list.', 'One line points at a page they would rather nobody saw.', 'The flag is the red CF{...} at the bottom of that page. Click it and it drops into the box.'],
    phones: ['apktool turns an app back into files you can read.', 'Apps keep their text and settings in res/values.', 'The key is the red CF{...}. Click it and it drops into the box.'],
    wifi: ['tshark is Wireshark for the terminal. -Y http keeps only the web traffic.', '-V prints everything inside the login form that was sent.', 'The password is the red CF{...}. Click it and it drops into the box.'],
    osint: ['exiftool prints the data hidden inside a photo, GPS included.', 'geo is this box\'s map helper. It names the place at those coordinates.', 'Type the city the map helper named.'],
    none: ['./ runs a script from this folder. Read what the error says.', 'Linux only runs files marked as executable. +x adds that mark.', 'Now it runs. Click the red CF{...} it prints and it drops into the box.']
  };
  var TGT = { web: ['🌐', 'shop.lab'], phones: ['📱', 'notes.apk'], wifi: ['📡', 'cafe.pcap'], osint: ['🖼️', 'holiday.jpg'], none: ['🐧', 'start.sh'] };

  /* ---------- the five practice hacks ----------
     Output lines: a string, or an array of [text, class] pieces. Classes: y (yellow), d (dim), r (red), g (green), c (blue).
     Any CF{...} in the output becomes a button that copies it into the flag box. */
  var FILES = 'ls';
  var APK_STR = ['<?xml version="1.0" encoding="utf-8"?>', '<resources>', '    <string name="app_name">Pocket Notes</string>', '    <string name="new_note">New note</string>',
    [['    <string name="backend_api_key">', 'y'], ['CF{k3ys_d0nt_b3l0ng_1n_4pps}', 'r'], ['</string>', 'y']], '</resources>'];
  var HACKS = {
    web: {
      course: 'web', tag: 'Your first target · practice site',
      title: 'Find the admin page they tried to hide',
      intro: 'Every bug hunter starts a target like this. Websites tell search engines which pages to skip, and that list is public.',
      steps: [
        { t: 'Read the site\'s list:', cmd: 'curl shop.lab/robots.txt', hint: 'Websites keep a list of pages search engines should skip, at /robots.txt. Run: curl shop.lab/robots.txt' },
        { t: 'Open the page it hides:', cmd: 'curl shop.lab/staff-7f3a', hint: 'One line says Disallow: /staff-7f3a. Open that page: curl shop.lab/staff-7f3a' },
        { t: 'Grab the flag and paste it here', hint: 'The flag is the red CF{...} at the bottom of the page. Click it and it drops into the box.' }
      ],
      flag: 'CF{r0b0ts_t0ld_m3}', answer: 'CF{r0b0ts_t0ld_m3}', place: 'CF{...}',
      win: ['Flag found. You just did recon.', 'That\'s the first thing real hunters do on every target, and it still finds hidden pages today.'],
      files: [],
      run: function (c, S) {
        var m = /^(?:curl|wget)(?:\s+-{1,2}[\w-]+(?:\s+-)?)*\s+(\S+)$/.exec(c);
        if (/^wget\b/.test(c)) return ['Both work. This box has curl handy, so: curl shop.lab/robots.txt'];
        if (m) {
          var u = m[1].replace(/^https?:\/\//, '').replace(/^www\./, '').replace(/['"]/g, '');
          if (!/^shop\.lab(\/|$)/.test(u)) return [['curl: (6) this practice box can only reach shop.lab', 'r']];
          var path = u.replace(/^shop\.lab/, '').replace(/\/+$/, '') || '/';
          if (path === '/' || path === '/index.html') return ['<h1>Shop Lab</h1>', '<p>A practice store. Nothing here is real, and it\'s all yours to poke at.</p>', '<a href="/cart">Cart</a>'];
          if (path === '/robots.txt') { S.done(0); return ['User-agent: *', 'Disallow: /cart', [['Disallow: /staff-7f3a', 'y'], ['   # don\'t show this one', 'd']]]; }
          if (path === '/staff-7f3a') { S.done(0); S.done(1); return ['<h1>Staff panel</h1>', '<p>Welcome back, admin.</p>', [['<!-- flag: ', 'd'], ['CF{r0b0ts_t0ld_m3}', 'r'], [' -->', 'd']]]; }
          if (path === '/cart') return ['<p>Your cart is empty.</p>'];
          return ['<h1>404 Not Found</h1>'];
        }
        return null;
      }
    },

    phones: {
      course: 'and', tag: 'Your first target · practice app',
      title: 'Find the secret key a practice app left inside',
      intro: 'Every app you install is a zip file full of code and settings. Developers sometimes leave secret keys in there, and anyone can open it.',
      steps: [
        { t: 'Unpack the practice app:', cmd: 'apktool d notes.apk', hint: 'apktool turns an app back into readable files. Run: apktool d notes.apk' },
        { t: 'Search its settings for keys:', cmd: 'grep -ri key notes/res/values', hint: 'Apps keep text and settings in res/values. Search them: grep -ri key notes/res/values' },
        { t: 'Grab the flag and paste it here', hint: 'The key is the red CF{...}. Click it and it drops into the box.' }
      ],
      flag: 'CF{k3ys_d0nt_b3l0ng_1n_4pps}', answer: 'CF{k3ys_d0nt_b3l0ng_1n_4pps}', place: 'CF{...}',
      win: ['Flag found. You just took an app apart.', 'Keys left inside apps are one of the first things a mobile tester looks for, and they still turn up in real apps.'],
      files: ['notes.apk'],
      run: function (c, S) {
        var STR = APK_STR;
        if (/^apktool\s+d(\s+-f)?\s+notes\.apk(\s+-f)?$/.test(c)) {
          S.st.unpacked = 1; S.files(['notes.apk', 'notes/']); S.done(0);
          return [['I: Using Apktool 2.9.3 on notes.apk', 'd'], ['I: Loading resource table...', 'd'], ['I: Decoding AndroidManifest.xml with resources...', 'd'], ['I: Decoding values */* XMLs...', 'd'], ['I: Baksmaling classes.dex...', 'd'], ['I: Copying assets and libs...', 'd'], [['done: ', 'g'], ['the app is now readable files in notes/', '']]];
        }
        if (/^apktool\b/.test(c)) return ['Almost. To unpack (decode) it: apktool d notes.apk'];
        if (/^jadx\b/.test(c)) return ['jadx works too, it\'s just slower here. Try: apktool d notes.apk'];
        var need = function () { return [['No such file or directory. Unpack the app first: apktool d notes.apk', 'r']]; };
        if (!S.st.unpacked && /^(ls|cd|cat|grep)\b.*(^|\s)notes(\/|\s|$)/.test(c)) return need();
        if (/^cat\s+notes\/res\/values\/strings\.xml$/.test(c)) { if (!S.st.unpacked) return need(); S.done(1); return STR; }
        if (/^grep\b.*(^|\s)notes(\/|\s|$)/.test(c)) {
          if (!S.st.unpacked) return need();
          if (!/key/i.test(c)) return ['(nothing printed) Search for the word key: grep -ri key notes/res/values'];
          S.done(1);
          return [[['notes/res/values/strings.xml:', 'c'], ['    <string name="backend_api_key">', 'y'], ['CF{k3ys_d0nt_b3l0ng_1n_4pps}', 'r'], ['</string>', 'y']]];
        }
        if (/^strings\s+notes\.apk/.test(c)) { S.done(0); S.done(1); return ['...', 'Pocket Notes', 'New note', 'backend_api_key', 'CF{k3ys_d0nt_b3l0ng_1n_4pps}', '...']; }
        if (/^unzip\s+notes\.apk/.test(c)) return ['unzip gets the files, but the settings come out as binary. apktool makes them readable: apktool d notes.apk'];
        return null;
      }
    },

    wifi: {
      course: 'adv', tag: 'Your first target · practice capture',   /* Advanced: its free lessons are the Wi-Fi ones */
      title: 'Catch a password flying across café Wi-Fi',
      winShown: 'That\'s the flag.',
      embed: 'The recording is a file called cafe.pcap. Press Run on each step, or type it yourself.',
      intro: 'cafe.pcap is a recording of traffic on a practice café network. Someone logged in to a site that doesn\'t use HTTPS.',
      steps: [
        { t: 'Open the capture and show the web traffic:', cmd: 'tshark -r cafe.pcap -Y http', hint: 'tshark is Wireshark for the terminal. -r reads the file, -Y http keeps only web traffic: tshark -r cafe.pcap -Y http' },
        { t: 'Look inside the login form it sent:', cmd: 'tshark -r cafe.pcap -Y urlencoded-form -V', hint: 'A POST to /login carries a form. -V prints everything inside it: tshark -r cafe.pcap -Y urlencoded-form -V' },
        { t: 'Grab the flag and paste it here', hint: 'The password is the red CF{...}. Click it and it drops into the box.' }
      ],
      flag: 'CF{pl41nt3xt_15_publ1c}', answer: 'CF{pl41nt3xt_15_publ1c}', place: 'CF{...}',
      win: ['Flag found. You just sniffed a password.', 'Anything sent over plain HTTP can be read by anyone on the same network. That\'s why every login you trust uses HTTPS.'],
      files: ['cafe.pcap'],
      run: function (c, S) {
        var LIST = [
          '  1 0.000000 10.0.0.23 → 10.0.0.1     DNS  Standard query A recipes.lab',
          '  2 0.014211 10.0.0.1  → 10.0.0.23    DNS  Standard query response A 10.0.0.80',
          '  3 0.015002 10.0.0.23 → 10.0.0.80    TCP  51544 → 80 [SYN]',
          '  4 0.016870 10.0.0.80 → 10.0.0.23    TCP  80 → 51544 [SYN, ACK]',
          [['  5 0.017115 10.0.0.23 → 10.0.0.80    HTTP POST /login HTTP/1.1  (application/x-www-form-urlencoded)', 'y']],
          '  6 0.031552 10.0.0.80 → 10.0.0.23    HTTP HTTP/1.1 302 Found',
          '  7 0.902114 10.0.0.41 → 10.0.0.77    TLS  Application Data'];
        var http = [[['  5 0.017115 10.0.0.23 → 10.0.0.80  HTTP POST /login HTTP/1.1  (application/x-www-form-urlencoded)', 'y']], '  6 0.031552 10.0.0.80 → 10.0.0.23  HTTP HTTP/1.1 302 Found'];
        var FORM = ['Frame 5: 412 bytes on wire', 'Hypertext Transfer Protocol', '    POST /login HTTP/1.1', '    Host: recipes.lab', '    Content-Type: application/x-www-form-urlencoded',
          'HTML Form URL Encoded: application/x-www-form-urlencoded', [['    Form item: "user" = "maria"', 'y']], [['    Form item: "pass" = "', 'y'], ['CF{pl41nt3xt_15_publ1c}', 'r'], ['"', 'y']]];
        var cc = c.replace(/["']/g, '');
        if (/^(tshark|wireshark|tcpdump)\b/.test(cc) && !/cafe\.pcap/.test(cc)) return ['Point it at the capture file: tshark -r cafe.pcap -Y http'];
        if (/^wireshark\b/.test(cc)) return ['No screen on this box. tshark is Wireshark for the terminal: tshark -r cafe.pcap -Y http'];
        if (/^tcpdump\b.*-r\s+cafe\.pcap/.test(cc)) {
          if (/\s-\w*A/.test(cc)) { S.done(0); S.done(1); return ['POST /login HTTP/1.1', 'Host: recipes.lab', 'Content-Type: application/x-www-form-urlencoded', '', [['user=maria&pass=', 'y'], ['CF{pl41nt3xt_15_publ1c}', 'r']]]; }
          return LIST.slice(4, 6).concat([['(add -A to print what\'s inside)', 'd']]);
        }
        if (/^tshark\b/.test(cc)) {
          var Y = /-Y\s+(\S+)/i.exec(cc), V = /(^|\s)-V(\s|$)/.test(cc), f = Y ? Y[1].toLowerCase() : '';
          if (!Y) { S.done(0); return LIST; }
          if (f === 'http' || f === 'http.request') { S.done(0); return V ? (S.done(1), FORM) : http; }
          if (f === 'urlencoded-form' || f === 'http.request.method==post') { S.done(0); if (V) { S.done(1); return FORM; } return http.slice(0, 1).concat([['(add -V to see what\'s inside)', 'd']]); }
          return [['(nothing matches that filter) Try -Y http', 'd']];
        }
        return null;
      }
    },

    osint: {
      course: 'osint', tag: 'Your first target · practice photo',
      title: 'Find where this photo was taken',
      intro: 'Someone posted holiday.jpg without cleaning it first. Photos can carry hidden data, including the exact spot they were taken.',
      steps: [
        { t: 'Read the photo\'s hidden data:', cmd: 'exiftool holiday.jpg', hint: 'exiftool prints everything hidden inside a photo. Run: exiftool holiday.jpg' },
        { t: 'Look up the GPS spot on the map:', cmd: 'geo 48.8584 2.2945', hint: 'GPS Position is 48.8584 N, 2.2945 E. This box has a map helper called geo: geo 48.8584 2.2945' },
        { t: 'Which city was it taken in? Type it here', hint: 'The map helper names the place. Type the city in the box.' }
      ],
      answer: 'Paris', place: 'the city',
      check: function (v) { return /^(cf\{)?\s*paris(,?\s*france)?\s*\}?$/i.test(v.trim()); },
      win: ['Found it. You just geolocated a photo.', 'Many phones save the exact GPS spot inside every photo. Investigators use it, and so do stalkers, which is why you strip it before you post.'],
      files: ['holiday.jpg'],
      run: function (c, S) {
        if (/^exiftool\b/.test(c) && /holiday\.jpg/.test(c)) {
          S.done(0);
          return ['File Name                       : holiday.jpg', 'File Type                       : JPEG', 'Make                            : Google', 'Camera Model Name               : Pixel 7',
            'Date/Time Original              : 2026:06:14 18:42:09', 'Image Size                      : 4032x3024',
            [['GPS Latitude                    : 48 deg 51\' 30.24" N', 'y']], [['GPS Longitude                   : 2 deg 17\' 40.20" E', 'y']], [['GPS Position                    : 48.8584 N, 2.2945 E', 'y']]];
        }
        if (/^exiftool\b/.test(c)) return ['Point it at the photo: exiftool holiday.jpg'];
        if (/^file\s+holiday\.jpg$/.test(c)) return ['holiday.jpg: JPEG image data, Exif standard, 4032x3024'];
        if (/^(open|xdg-open|display|feh)\s+holiday\.jpg$/.test(c)) return ['(a sunny street, a park, a tall iron tower in the back)', [['Nice. The useful part is hidden though: exiftool holiday.jpg', 'd']]];
        var g = /^geo\s+(.*)$/.exec(c);
        if (g) {
          var n = (g[1].match(/-?\d+(?:\.\d+)?/g) || []).map(Number);
          if (n.length < 2) return ['Usage: geo <latitude> <longitude>, for example geo 48.8584 2.2945'];
          if (Math.abs(n[0] - 48.8584) < 0.01 && Math.abs(n[1] - 2.2945) < 0.01) { S.done(0); S.done(1); return [[['📍 48.8584, 2.2945', 'g']], 'Champ de Mars, 7th arrondissement, Paris, France', [['(right next to the Eiffel Tower)', 'd']]]; }
          return [['📍 ' + n[0] + ', ' + n[1], 'g'], ['Nothing in this practice photo points there. Use the GPS Position from exiftool.', 'd']];
        }
        return null;
      }
    },

    none: {
      course: 'feh0', tag: 'Your first target · practice box',
      title: 'Make a script run that refuses to',
      intro: 'You\'re logged in to a practice Linux box. There\'s a script called start.sh, but it won\'t run. Nothing\'s broken.',
      steps: [
        { t: 'Try to run it and read the error:', cmd: './start.sh', hint: 'In Linux you run a script in this folder with ./ in front: ./start.sh' },
        { t: 'Give it permission to run:', cmd: 'chmod +x start.sh', hint: 'Linux only runs files marked as executable (the x). Add it: chmod +x start.sh' },
        { t: 'Run it again, then paste the flag here', cmd: './start.sh', hint: 'Now it has the x, so ./start.sh runs. Click the red CF{...} it prints.' }
      ],
      flag: 'CF{chm0d_4nd_g0}', answer: 'CF{chm0d_4nd_g0}', place: 'CF{...}',
      win: ['Flag found. You just fixed your first Linux problem.', 'File permissions are the first wall you hit on every Linux box, and the first thing you check once you\'re in.'],
      files: ['start.sh'],
      run: function (c, S) {
        var OUT = [[['[*] starting up...', '']], [['[+] it runs. flag: ', 'g'], ['CF{chm0d_4nd_g0}', 'r']]];
        if (/^(\.\/start\.sh|sh\s+start\.sh|bash\s+start\.sh|\.\s+start\.sh)$/.test(c)) {
          if (/^(sh|bash|\.)\s/.test(c)) { S.done(0); S.done(1); S.done(2); return OUT.concat([['(that works too. Running it with bash skips the permission check)', 'd']]); }
          if (!S.st.x) { S.done(0); return [['bash: ./start.sh: Permission denied', 'r']]; }
          S.done(0); S.done(2); return OUT;
        }
        if (/^chmod\s+(\+x|u\+x|a\+x|ug\+x|7[0-7][0-7]|5[0-7][0-7])\s+start\.sh$/.test(c)) { S.st.x = 1; S.done(0); S.done(1); return []; }
        if (/^chmod\b/.test(c)) return ['Close. Add the execute bit: chmod +x start.sh'];
        if (/^cat\s+start\.sh$/.test(c)) return ['#!/bin/bash', 'echo "[*] starting up..."', 'echo "[+] it runs. flag: $(cat /opt/.flag)"'];
        if (/^cat\s+\/opt\/\.flag$/.test(c)) return [['cat: /opt/.flag: Permission denied', 'r'], ['(only the script itself can read it)', 'd']];
        return null;
      }
    }
  };

  var EMBED = (function () { var r = $('#hk'), k = r && r.getAttribute('data-embed'); return k && HACKS[k] ? k : ''; })();
  function hook(what) { if (!EMBED) return; try { window.dispatchEvent(new CustomEvent('cf:hack', { detail: { what: what, k: S.q1, secs: S.secs, took: S.secs ? took(S.secs) : '', answer: S.usedAnswer } })); } catch (e) {} }
  /* embedded, "started" means the first thing they do in it, not that the page loaded */
  function begin() { if (!EMBED || HS.begun) return; HS.begun = 1; S.t0 = Date.now(); ev('start_' + S.q1); hook('start'); armNudge(); }

  /* ---------- state ---------- */
  var stage = $('#hkStage'), dots = [].slice.call(document.querySelectorAll('#hkDots li')), prevB = $('#hkPrev'), nextB = $('#hkNext'), skipB = $('#hkSkip'), live = $('#hkLive');
  var S = { screen: 0, reached: 0, q1: null, t0: 0, secs: 0, won: false, usedAnswer: false };
  var H = null, HS = null;   // current hack + its runtime state

  function say(t) { live.textContent = ''; setTimeout(function () { live.textContent = t; }, 30); }
  function pathCourse() { var h = S.q1 && HACKS[S.q1]; return h ? COURSE[h.course] : null; }

  function setBar() {
    if (EMBED) return;
    dots.forEach(function (d, i) { d.className = i < S.screen ? 'ok' : i === S.screen ? 'cur' : ''; });
    prevB.disabled = S.screen === 0;
    nextB.disabled = S.screen >= S.reached || S.screen === 2;
    nextB.classList.toggle('go', S.screen === 1 && S.won);
    skipB.style.visibility = S.screen === 2 ? 'hidden' : '';
  }

  function show(n, dir) {
    if (n !== 1) stopNudge();
    S.screen = n; S.reached = Math.max(S.reached, n);
    var html = n === 0 ? q1() : n === 1 ? hackHtml() : doneHtml();
    stage.innerHTML = '<div class="hk-screen hk-s' + n + (dir ? ' hk-' + dir : '') + '">' + html + '</div>';
    setBar();
    if (!EMBED) window.scrollTo(0, 0);
    if (n === 0) wireQ();
    if (n === 1) wireHack();
    if (n === 2) wireDone();
  }

  /* ---------- questions ---------- */
  function who(html) { return '<div class="hk-who"><div class="hk-av" aria-hidden="true">&gt;_</div><p>' + html + '</p></div>'; }
  function opts(list, sel) {
    return '<div class="hk-opts" role="list">' + list.map(function (o, i) {
      return '<button type="button" class="hk-opt' + (sel === o.k ? ' sel' : '') + '" data-k="' + o.k + '" role="listitem"><img class="hk-ic" src="../try/icons/' + COURSE[HACKS[o.k].course].icon + '.webp" width="40" height="40" alt=""><span class="hk-ot">' + o.t + '</span><kbd aria-hidden="true">' + (i + 1) + '</kbd></button>';
    }).join('') + '</div>';
  }
  function q1() {
    return '<div class="hk-q">' + who('Hey, it\'s me from the videos. Let\'s find you something to hack. <b>What pulls you into hacking?</b>') + opts(Q1, S.q1) + '</div>';
  }
  function wireQ() {
    [].forEach.call(stage.querySelectorAll('.hk-opt'), function (b) {
      b.addEventListener('click', function () { answer(b.getAttribute('data-k')); });
    });
  }
  var moving = false;
  function answer(k) {
    if (moving) return;
    if (!Q1.some(function (o) { return o.k === k; })) return;
    if (S.q1 !== k) { S.q1 = k; S.won = false; H = null; S.reached = 1; }
    ev('q1_' + k);
    [].forEach.call(stage.querySelectorAll('.hk-opt'), function (b) { b.classList.toggle('sel', b.getAttribute('data-k') === k); });
    moving = true;
    setTimeout(function () { moving = false; show(1, 'fwd'); }, reduce ? 60 : 340);
  }

  /* ---------- the hack ----------
     The terminal lives on his "CyberFlow Tokyo Night" desktop from the videos (2026-12-22 v2): wallpaper, frosted glass
     window, the pill bar, the cyberflow㉿kali prompt. Look only: everything is fake and nothing connects anywhere. */
  var USER = 'cyberflow', HOST = 'kali', HOME = '/home/cyberflow';
  /* the reward link points at our own /join page, never at a code in a URL. A normal click opens the checkout right here
     (join.js, data-cfj-reward); "Open in new tab" lands on /join, which reads the reward saved on this device (cf-reward). */
  var RCODE_HREF = '../join/', REWARD_DAYS = 7;
  /* "Your 50% is saved for 7 days" (approved wording); later visits say how many days are left */
  function savedLine() {
    var t = 0; try { t = +localStorage.getItem('cf-reward') || 0; } catch (e) {}
    var left = t > 0 ? Math.ceil((t + REWARD_DAYS * 864e5 - Date.now()) / 864e5) : 0;
    return left > 0 && left < REWARD_DAYS ? 'Your 50% is saved for ' + left + ' more day' + (left === 1 ? '' : 's') + '.' : 'Your 50% is saved for 7 days.';
  }
  function earnReward() {
    try { var t = +localStorage.getItem('cf-reward') || 0; if (!(t > 0 && Date.now() - t < REWARD_DAYS * 864e5)) localStorage.setItem('cf-reward', String(Date.now())); } catch (e) {}
    if (window.cfJoin && cfJoin.prices) cfJoin.prices();
  }
  var IC = {
    file: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3h8l4 4v14H6zM14 3v4h4"/><path d="M9 13h6M9 17h4"/></svg>',
    net: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="15" width="6" height="6" rx="1"/><rect x="15" y="15" width="6" height="6" rx="1"/><rect x="9" y="3" width="6" height="6" rx="1"/><path d="M6 15v-3h12v3M12 9v3"/></svg>',
    cpu: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="5" width="14" height="14" rx="2"/><path d="M9 9h6v6H9zM9 2v3M15 2v3M9 19v3M15 19v3M2 9h3M2 15h3M19 9h3M19 15h3"/></svg>',
    ram: '<svg viewBox="0 0 24 24" aria-hidden="true"><ellipse cx="12" cy="6" rx="7" ry="3"/><path d="M5 6v6c0 1.7 3.1 3 7 3s7-1.3 7-3V6M5 12v6c0 1.7 3.1 3 7 3s7-1.3 7-3v-6"/></svg>',
    clock: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>'
  };
  var MARK = '<svg class="dk-mark" viewBox="0 0 24 24" aria-hidden="true"><path d="M3.5 2.5h7.5a9.5 9.5 0 0 1 0 19H3.5z"/><path d="M7.2 6.3h3.8a5.7 5.7 0 0 1 0 11.4H7.2z"/><path d="M10.4 9.8h.6a2.2 2.2 0 0 1 0 4.4h-.6z"/></svg>';
  function hhmm() { var d = new Date(); return ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2); }
  function pretty(abs) { return abs === HOME ? '~' : abs.indexOf(HOME + '/') === 0 ? '~' + abs.slice(HOME.length) : abs; }
  function ps1(path) {
    return '<span class="pm">┌──(</span><b class="pu">' + USER + '</b><span class="pa">㉿</span><b class="pu">' + HOST + '</b><span class="pm">)-[</span><b class="pp">' + esc(path) + '</b><span class="pm">]</span>';
  }
  var PS2 = '<span class="pm">└─</span><b class="pd">$</b>';

  function curStep() { for (var i = 0; i < H.steps.length; i++) if (!HS.done[i]) return i; return H.steps.length - 1; }
  function stepState(i, cur) { return HS.done[i] ? 'done' : i === cur ? 'cur' : 'todo'; }
  function cmdHtml(c) { var sp = c.indexOf(' '); return '<b>' + esc(sp < 0 ? c : c.slice(0, sp)) + '</b>' + (sp < 0 ? '' : esc(c.slice(sp))); }
  function refreshSteps() {
    var cur = curStep();
    [].forEach.call(stage.querySelectorAll('#hkSteps > li'), function (li) {
      var st = stepState(+li.getAttribute('data-i'), cur);
      if (li.classList.contains(st)) return;
      li.classList.remove('done', 'cur', 'todo'); li.classList.add(st);
      if (st === 'cur' && matchMedia('(min-width: 901px)').matches) li.scrollIntoView({ block: 'nearest', behavior: reduce ? 'auto' : 'smooth' });
    });
  }
  function showHint(fromTerm) {
    begin(); stopNudge();
    var i = 0; while (i < H.steps.length - 1 && HS.done[i]) i++;
    if (HS.done[H.steps.length - 2] && !H.check) i = H.steps.length - 1;
    [].forEach.call(stage.querySelectorAll('.hk-hintp'), function (p) { p.hidden = true; });
    var p = stage.querySelector('#hkSteps li[data-i="' + i + '"] .hk-hintp');
    if (p) { p.textContent = H.steps[i].hint; p.hidden = false; }
    if (fromTerm && !matchMedia('(min-width: 901px)').matches) { line([['# hint: ' + H.steps[i].hint, 'y']]); scrollTerm(); }   /* phone: the steps sit under the terminal */
    ev('hint_' + S.q1, i + 1);
    armNudge();
  }

  function hackHtml() {
    if (!H || H !== HACKS[S.q1]) { H = HACKS[S.q1]; HS = { done: {}, st: {}, files: H.files.slice(), hist: [], hi: 0, out: null, cwd: HOME, old: HOME }; S.won = false; S.t0 = 0; S.usedAnswer = false; }
    var rep = Q1.filter(function (o) { return o.k === S.q1; })[0];
    var n = H.steps.length, cur = curStep(), why = WHY[S.q1] || [], tg = TGT[S.q1] || ['🎯', 'practice target'];
    var flag = '<form class="hk-flag" id="hkFlag" autocomplete="off"><label class="sr" for="hkFlagIn">Your answer</label>' +
      '<input id="hkFlagIn" type="text" spellcheck="false" autocapitalize="off" placeholder="' + esc(H.place) + '">' +
      '<button type="submit" class="hk-sub">Submit flag</button></form><p class="hk-msg" id="hkMsg" aria-live="polite"></p>';
    var steps = H.steps.map(function (s, i) {
      return '<li class="' + stepState(i, cur) + '" data-i="' + i + '"><span class="hk-n" aria-hidden="true"><b>' + (i + 1) + '</b></span><div class="hk-sb">' +
        '<p class="hk-st">' + esc(s.t.replace(/:\s*$/, '')) + '</p>' +
        (s.cmd ? '<button type="button" class="hk-cmd" data-cmd="' + esc(s.cmd) + '"><span class="hk-cp" aria-hidden="true">$</span><code>' + cmdHtml(s.cmd) + '</code><span class="hk-run" aria-hidden="true"></span><span class="sr"> (run it)</span></button>' : '') +
        (why[i] ? '<p class="hk-why">' + esc(why[i]) + '</p>' : '') +
        (i === n - 1 ? flag : '') +
        '<p class="hk-hintp" hidden></p><button type="button" class="hk-ask">Need a hint?</button>' +
      '</div></li>';
    }).join('');
    return '<div class="hk-split">' +
      '<section class="hk-head" aria-label="Your task">' +
        (rep && !EMBED ? '<div class="hk-me"><span class="hk-av sm" aria-hidden="true">&gt;_</span><p>' + esc(rep.reply) + '</p></div>' : '') +
        (EMBED ? '' : '<p class="hk-tag">' + esc(H.tag) + '</p>' +
        '<h1 class="hk-h">' + esc(H.title) + '</h1>') +
        '<p class="hk-intro">' + esc(EMBED && H.embed ? H.embed : H.intro) + '</p>' +
        '<ul class="hk-meta" aria-label="About this target"><li class="hk-tg">' + (EMBED ? IC.file : '<span class="hk-emo" aria-hidden="true">' + tg[0] + '</span>') + '' + esc(tg[1]) + '</li><li>about 2 minutes</li></ul>' +
      '</section>' +
      '<section class="hk-right hk-desk" id="hkDesk" aria-label="Practice terminal">' +
        '<div class="dk-bar" aria-hidden="true">' +
          '<div class="dk-l"><div class="dk-pill dk-ws">' + MARK + '<span class="dk-wd"><i class="on">1</i><i>2</i><i>3</i><i>4</i><i>5</i></span></div></div>' +
          '<div class="dk-pill dk-title"><span class="dk-dot"></span><span id="dkTitle">' + USER + '@' + HOST + ': ' + esc(pretty(HS.cwd)) + '</span></div>' +
          '<div class="dk-r"><div class="dk-pill dk-ip">' + IC.net + '10.0.2.15</div>' +
            '<div class="dk-pill dk-sys">' + IC.cpu + '3%<span class="dk-sep"></span>' + IC.ram + '1.3/3.8G</div>' +
            '<div class="dk-pill dk-clk">' + IC.clock + '<span id="dkClock">' + hhmm() + '</span></div></div>' +
        '</div>' +
        '<div class="dk-win">' +
          '<div class="dk-glass">' +
            '<div class="hk-term" id="hkTerm"><div id="hkOut"></div>' +
              '<form class="hk-line" id="hkLine" autocomplete="off"><div class="hk-ps1" id="hkPs1">' + ps1(pretty(HS.cwd)) + '</div>' +
              '<div class="hk-ps2"><label for="hkIn">' + PS2 + '<span class="sr">Type a command</span></label>' +
              '<input id="hkIn" type="text" spellcheck="false" autocapitalize="off" autocomplete="off" enterkeyhint="go"></div></form></div>' +
            '<div class="hk-tools"><button type="button" class="hk-t-y" id="hkSubmit">Submit flag</button><button type="button" id="hkHint">Hint</button><button type="button" id="hkAns">Show answer</button><span class="hk-nudge" id="hkNudge" hidden>Stuck? Tap Hint</span></div>' +
            (EMBED ? '' : '<div class="hk-jp" id="hkJp" role="dialog" aria-labelledby="hkJpT" hidden>' +
              '<div class="hk-jp-tb"><span class="dk-dot"></span><span id="hkJpT">join · cyberflow academy</span><button type="button" class="hk-jp-x" aria-label="Close">×</button></div>' +
              '<div class="hk-jp-b">' +
                '<p><span class="g">[+]</span> found: <b>CyberFlow Academy</b></p>' +
                '<p class="d">12 courses + 3 kits, 87 labs and the Discord</p>' +
                '<p><span class="g">[+]</span> reward unlocked: <b class="hk-jp-r">50% off your first month</b></p>' +
                '<p class="d">$15.22 today, then $30.45 a month · cancel anytime</p>' +
                '<div class="hk-jp-go"><a class="hk-jp-claim" href="' + RCODE_HREF + '" data-cfj-reward data-t="reward_claim_term">&gt; claim it</a><button type="button" class="hk-jp-no">not now</button></div>' +
              '</div>' +
            '</div>') +
          '</div>' +
          '<div class="dk-ring" aria-hidden="true"></div>' +
        '</div>' +
      '</section>' +
      '<section class="hk-task" aria-label="Steps">' +
        '<ol class="hk-steps" id="hkSteps">' + steps + '</ol>' +
      '</section>' +
    '</div>' +
    '<div class="hk-win" id="hkWin" hidden role="status"><b>' + esc(H.win[0]) + '</b><p>' + esc(H.win[1]) + '</p>' + (EMBED ? '' : '<p class="hk-win-rw">And you earned something. It\'s on the next screen.</p>') + '<button type="button" class="hk-win-go" id="hkWinGo">Continue <span aria-hidden="true">→</span></button></div>';
  }

  var outEl, inEl, termEl, busy = false, nudgeT = 0, clockT = 0;
  function stopNudge() { clearTimeout(nudgeT); var n = $('#hkNudge'); if (n) n.hidden = true; var h = $('#hkHint'); if (h) h.classList.remove('nudge'); }
  function armNudge() {
    stopNudge();
    var lvl = LVL;
    if (!lvl.nudge || S.won || (EMBED && !HS.begun)) return;
    nudgeT = setTimeout(function () { var n = $('#hkNudge'), h = $('#hkHint'); if (n && !S.won) { n.hidden = false; h.classList.add('nudge'); } }, lvl.nudge);
  }

  /* Output lines: a string, or an array of pieces; a piece is a string or [text, class].
     Classes: y yellow, d dim, r red, g green, c steel blue, b bold, j = a clickable "join", raw = trusted HTML.
     Any CF{...} becomes a button that copies it into the answer box. */
  var CLS = /^(|y|d|r|g|c|b|j|raw)$/;
  function line(spec) {
    var d = document.createElement('div');
    var parts = typeof spec === 'string' ? [[spec, '']] : (spec.length === 2 && typeof spec[0] === 'string' && typeof spec[1] === 'string' && CLS.test(spec[1]) ? [spec] : spec);
    d.innerHTML = parts.map(function (p) {
      if (typeof p === 'string') p = [p, ''];
      if (p[1] === 'raw') return p[0];
      if (p[1] === 'j') return '<button type="button" class="hk-j" data-run="join">' + esc(p[0]) + '</button>';
      var t = esc(p[0]).replace(/CF\{[^}]+\}/g, function (f) { return '<button type="button" class="hk-fl" data-flag="' + f + '" title="Copy into the answer box">' + f + '</button>'; });
      return p[1] ? '<span class="' + p[1] + '">' + t + '</span>' : t;
    }).join('') || '&nbsp;';
    outEl.appendChild(d);
    return d;
  }
  function echo(c) {
    var d = document.createElement('div'); d.className = 'hk-echo';
    d.innerHTML = '<div>' + ps1(pretty(HS.cwd)) + '</div><div>' + PS2 + ' ' + esc(c) + '</div>';
    outEl.appendChild(d);
  }
  function scrollTerm() { termEl.scrollTop = termEl.scrollHeight; }
  function setPrompt() {
    var p = $('#hkPs1'); if (p) p.innerHTML = ps1(pretty(HS.cwd));
    var t = $('#dkTitle'); if (t) t.textContent = USER + '@' + HOST + ': ' + pretty(HS.cwd);
  }
  var egg = function (n) { try { if (typeof window.pulse === 'function') window.pulse('egg', 'hack_' + n); } catch (e) {} };

  var api = {
    done: function (i) {
      if (HS.done[i]) return;
      HS.done[i] = 1;
      refreshSteps();
      armNudge();
    },
    files: function (f) { HS.files = f; },
    st: null
  };

  var STOP = {};   // a command that took over the screen itself (clear, crash, hack, join)
  function run(raw) {
    var c = String(raw || '').trim().replace(/\s+/g, ' ');
    echo(c);
    begin();
    if (!S.t0) S.t0 = Date.now();
    if (c) { HS.hist.push(c); HS.hi = HS.hist.length; if (HS.hist.length === 1) ev('cmd_' + S.q1); }
    api.st = HS.st;
    var res = null;
    if (!c) res = [];
    else if (/^CF\{/i.test(c) || /^submit\s+/i.test(c)) { $('#hkFlagIn').value = c.replace(/^submit\s+/i, ''); submit(); res = []; }
    else { res = H.run(c, api); if (res == null) res = shell(c); }
    if (res !== STOP) res.forEach(line);
    scrollTerm();
  }

  /* ---------- a small fake Linux box: files, folders and a few jokes ---------- */
  var NOTE_TOP = ['hey, it\'s me.', 'if you\'re reading this, you already did the first thing every hacker does:', 'you looked around before touching anything. good instinct.', ''];
  var NOTE_END = ['', 'type help if you get lost. have fun.', '- cyberflow'];
  var TARGET = {
    web: ['today\'s target: shop.lab, a practice store. it\'s all yours.', 'sites list the pages they want hidden in /robots.txt. funny, right?'],
    phones: ['today\'s target: notes.apk, a practice app.', 'every app is a zip of code and settings. apktool opens it up.'],
    wifi: ['today\'s target: cafe.pcap, traffic from a practice café network.', 'tshark reads it. look for anything that isn\'t HTTPS.'],
    osint: ['today\'s target: holiday.jpg. someone posted it without cleaning it first.', 'photos remember more than people think. exiftool shows you.'],
    none: ['today\'s target: start.sh. it won\'t run, and nothing is broken.', 'read the error. it tells you exactly what\'s wrong.']
  };
  var BONUS = 'CF{y0u_l00k3d_1n_th3_r1ght_pl4c3}';
  var SECRET = {
    'README.txt': { f: ['you found the secret folder.', 'most people never even type ls. you did.', 'that\'s most of the job, honestly: look where nobody looks.', '', '(there\'s one more thing in here. ls -a shows hidden files.)'] },
    'passwords.txt': { f: ['123456', 'password', 'qwerty', 'letmein', 'hunter2', '', [['(some of the most used passwords on earth. if one of these is yours, change it today.)', 'd']]] },
    'todo.txt': { f: ['[x] film the next video', '[x] answer the Discord', '[ ] sleep', '[ ] learn how to exit vim'] },
    '.bonus': { f: [[['you dug all the way down here. take this: ', 'd'], [BONUS, 'r']]] }
  };
  var BASH_H = ['sudo apt install coffee', 'nmap -sV 192.168.1.1   # my own router. always ask first.', 'git commit -m "final"', 'git commit -m "final final"', 'git commit -m "final final v3 actually final"', 'vim notes.txt', ':q', ':q!', 'how do i exit vim'];
  var ETC = {
    'passwd': { f: ['root:x:0:0:root:/root:/bin/bash', 'daemon:x:1:1:daemon:/usr/sbin:/usr/sbin/nologin', USER + ':x:1000:1000:CyberFlow:' + HOME + ':/bin/cyberflow', [['(a classic first read on a new box. the passwords moved out of here years ago, into /etc/shadow)', 'd']]] },
    'shadow': { deny: 1 },
    'hostname': { f: [HOST] },
    'os-release': { f: ['PRETTY_NAME="CyberFlow Linux"', 'NAME="CyberFlow Linux"', 'VERSION="2026.12 (practice box)"', 'ID=cyberflow', 'HOME_URL="https://cyberflow-academy.github.io/"'] },
    'motd': { f: ['welcome to the practice box. nothing here is real, so poke at anything.'] }
  };
  var CMDS = ['ls', 'cd', 'cat', 'pwd', 'whoami', 'echo', 'clear', 'history', 'help', 'man', 'exit', 'sudo', 'neofetch', 'hack', 'join', 'grep', 'file', 'id', 'uname', 'hostname', 'date'];
  if (EMBED) CMDS = CMDS.filter(function (c) { return c !== 'join'; });
  var EXTRA = {
    'notes.apk': function () { return { bin: 'notes.apk is an app package, so it prints as gibberish. Unpack it instead: apktool d notes.apk', size: 2318412 }; },
    'cafe.pcap': function () { return { bin: 'cafe.pcap is a packet capture, so it prints as gibberish. Read it with: tshark -r cafe.pcap', size: 48213 }; },
    'holiday.jpg': function () { return { bin: 'holiday.jpg is a photo, so it prints as gibberish. The interesting part is hidden: exiftool holiday.jpg', size: 3145728 }; },
    'start.sh': function () { return { f: ['#!/bin/bash', 'echo "[*] starting up..."', 'echo "[+] it runs. flag: $(cat /opt/.flag)"'], x: !!HS.st.x }; },
    'notes': function () { return { d: apkTree() }; }
  };
  function apkTree() {
    return {
      'AndroidManifest.xml': { f: ['<manifest package="lab.pocketnotes">', '    <uses-permission android:name="android.permission.INTERNET"/>', '    <application android:label="@string/app_name"/>', '</manifest>'] },
      'apktool.yml': { f: ['version: 2.9.3', 'apkFileName: notes.apk'] },
      res: { d: {
        drawable: { d: { 'icon.png': { bin: 'icon.png is the app icon, an image.', size: 5120 } } },
        layout: { d: { 'main.xml': { f: ['<LinearLayout>', '    <EditText android:hint="@string/new_note"/>', '</LinearLayout>'] } } },
        values: { d: {
          'colors.xml': { f: ['<resources>', '    <color name="accent">#e2323a</color>', '</resources>'] },
          'strings.xml': { f: APK_STR, on: function () { api.done(1); } },
          'styles.xml': { f: ['<resources>', '    <style name="AppTheme" parent="Theme.Material3.Dark"/>', '</resources>'] }
        } }
      } },
      smali: { d: { lab: { d: { pocketnotes: { d: { 'MainActivity.smali': { f: ['.class public Llab/pocketnotes/MainActivity;', '.super Landroid/app/Activity;', '# reads @string/backend_api_key at startup'] } } } } } } }
    };
  }
  function tree() {
    var hk = {
      'notes.txt': { f: NOTE_TOP.concat(TARGET[S.q1] || [], NOTE_END) },
      'secret': { d: SECRET },
      '.bash_history': { f: BASH_H },
      '.bashrc': { f: ['# cyberflow\'s .bashrc', 'export PS1="┌──(\\u㉿\\h)-[\\w]\\n└─$ "', 'alias please="sudo"', 'alias ll="ls -l"'] }
    };
    HS.files.forEach(function (n) { var dir = /\/$/.test(n); n = n.replace(/\/$/, ''); if (!hk[n]) hk[n] = EXTRA[n] ? EXTRA[n]() : dir ? { d: {} } : { f: [] }; });
    var bin = {}; CMDS.concat(['curl', 'apktool', 'tshark', 'exiftool', 'geo', 'chmod']).forEach(function (n) { bin[n] = { bin: n + ' is a program. Run it by typing its name.', x: 1, size: 142336 }; });
    return { d: {
      bin: { d: bin }, boot: { d: {} }, dev: { d: {} }, etc: { d: ETC },
      home: { d: { cyberflow: { d: hk } } },
      opt: { d: { '.flag': { deny: 1 } } }, root: { deny: 1, d: {} }, tmp: { d: {} }, usr: { d: {} }, 'var': { d: {} }
    } };
  }
  function norm(p) {
    p = String(p == null ? '' : p);
    if (p === '~' || p.indexOf('~/') === 0) p = HOME + p.slice(1);
    if (p.charAt(0) !== '/') p = HS.cwd + '/' + p;
    var out = [];
    p.split('/').forEach(function (s) { if (!s || s === '.') return; if (s === '..') out.pop(); else out.push(s); });
    return '/' + out.join('/');
  }
  function node(abs) {
    var n = tree(); if (abs === '/') return n;
    var parts = abs.slice(1).split('/');
    for (var i = 0; i < parts.length; i++) {
      if (n.deny) return { deny: 1 };
      if (!n.d || !Object.prototype.hasOwnProperty.call(n.d, parts[i])) return null;
      n = n.d[parts[i]];
    }
    return n;
  }
  var isFlag = function (a) { return a.charAt(0) === '-' && a.length > 1; };
  var notFlag = function (a) { return !isFlag(a); };
  function argv(c) { return (c.match(/"[^"]*"|'[^']*'|\S+/g) || []).map(function (a) { return a.replace(/^(["'])(.*)\1$/, '$2'); }); }
  function byName(a, b) { return a.replace(/^\./, '').toLowerCase() < b.replace(/^\./, '').toLowerCase() ? -1 : 1; }
  function nm(k, n) { return n.d ? [k + '/', 'c'] : n.x ? [k, 'g'] : n.deny ? [k, 'r'] : [k, '']; }
  function size(n) { return n.d ? 4096 : n.size || (n.f ? n.f.join('\n').length + 1 : 0); }
  function lsl(k, n) {
    var mode = n.d ? (n.deny ? 'drwx------' : 'drwxr-xr-x') : n.deny ? '-rw-------' : n.x ? '-rwxr-xr-x' : '-rw-r--r--';
    var own = n.deny ? 'root      root     ' : USER + ' ' + USER + ' ';
    return [mode + ' 1 ' + own + ('        ' + size(n)).slice(-8) + ' Dec 22 10:04 ', nm(k, n)];
  }
  function ls(args) {
    var fl = args.filter(isFlag).join(''), all = /a/.test(fl), long = /l/.test(fl);
    var ps = args.filter(notFlag); if (!ps.length) ps = ['.'];
    var out = [];
    ps.forEach(function (p, pi) {
      var n = node(norm(p));
      if (!n) { out.push([['ls: cannot access \'' + p + '\': No such file or directory', 'r']]); return; }
      if (n.deny) { out.push([['ls: cannot open directory \'' + p + '\': Permission denied', 'r']]); return; }
      if (!n.d) { out.push(long ? lsl(p, n) : [nm(p, n)]); return; }
      if (ps.length > 1) out.push((pi ? '\n' : '') + p + ':');
      var names = Object.keys(n.d).filter(function (k) { return all || k.charAt(0) !== '.'; }).sort(byName);
      if (long) { out.push('total ' + names.length * 4); names.forEach(function (k) { out.push(lsl(k, n.d[k])); }); return; }
      if (!names.length) return;
      var row = []; names.forEach(function (k, i) { if (i) row.push('  '); row.push(nm(k, n.d[k])); }); out.push(row);
    });
    return out;
  }
  function cd(args) {
    var p = args.filter(notFlag)[0];
    var abs = !p || p === '~' ? HOME : p === '-' ? HS.old : norm(p);
    var n = node(abs);
    if (!n) return [['cd: no such file or directory: ' + p, 'r']];
    if (n.deny) { egg('cd_root'); return [[['cd: permission denied: ' + p, 'r']], [['(that one belongs to root. nice try though.)', 'd']]]; }
    if (!n.d) return [['cd: not a directory: ' + p, 'r']];
    HS.old = HS.cwd; HS.cwd = abs; setPrompt();
    return [];
  }
  function cat(args) {
    var ps = args.filter(notFlag);
    if (!ps.length) return [['Give it a file to print, for example: cat notes.txt', 'd']];
    var out = [];
    ps.forEach(function (p) {
      var n = node(norm(p));
      if (!n) { out.push([['cat: ' + p + ': No such file or directory', 'r']]); return; }
      if (n.deny) { out.push([['cat: ' + p + ': Permission denied', 'r']]); return; }
      if (n.d) { out.push([['cat: ' + p + ': Is a directory', 'r']]); return; }
      if (n.bin) { out.push([['(binary) ' + n.bin, 'd']]); return; }
      if (p.indexOf('secret') >= 0 || /bash_history|passwd/.test(p)) egg('cat_' + p.replace(/[^a-z]/gi, '').slice(-16));
      if (n.on) n.on();
      out = out.concat(n.f);
    });
    return out;
  }
  function walk(n, path, cb) {
    if (n.deny) return;
    if (!n.d) { cb(path, n); return; }
    Object.keys(n.d).sort(byName).forEach(function (k) { walk(n.d[k], path.replace(/\/$/, '') + '/' + k, cb); });
  }
  function grep(args) {
    var fl = args.filter(isFlag).join(''), rest = args.filter(notFlag), pat = rest[0], ps = rest.slice(1);
    if (!pat) return ['Usage: grep [-ri] WORD [file or folder]', [['For example: grep -i flag notes.txt', 'd']]];
    if (!ps.length) return [['(grep is waiting for input. Give it a file or folder too, for example: grep -ri ' + pat + ' .)', 'd']];
    var re; try { re = new RegExp(pat.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), /i/.test(fl) ? 'i' : ''); } catch (e) { return ['grep: bad pattern']; }
    var out = [], multi = ps.length > 1 || /r/i.test(fl);
    ps.forEach(function (p) {
      var n = node(norm(p));
      if (!n) { out.push([['grep: ' + p + ': No such file or directory', 'r']]); return; }
      if (n.d && !/r/i.test(fl)) { out.push([['grep: ' + p + ': Is a directory (add -r to search inside it)', 'r']]); return; }
      walk(n, p, function (fp, f) {
        if (!f.f) return;
        var hit = false;
        f.f.forEach(function (l) {
          var txt = typeof l === 'string' ? l : l.map(function (x) { return typeof x === 'string' ? x : x[0]; }).join('');
          if (re.test(txt)) { hit = true; out.push(multi ? [[fp + ':', 'c'], txt] : [txt]); }
        });
        if (hit && f.on) f.on();
      });
    });
    return out;
  }
  function fileCmd(args) {
    return args.filter(notFlag).map(function (p) {
      var n = node(norm(p));
      if (!n) return p + ': cannot open (No such file or directory)';
      return p + ': ' + (n.d ? 'directory' : n.deny ? 'regular file, no read permission' : n.x ? 'Bourne-Again shell script, ASCII text executable' : /\.apk$/.test(p) ? 'Android package (APK), Zip archive data' : /\.pcap$/.test(p) ? 'pcap capture file, link-type EN10MB (Ethernet)' : /\.(jpe?g)$/.test(p) ? 'JPEG image data, Exif standard' : n.bin ? 'data' : 'ASCII text');
    });
  }
  function echoArgs(s) {
    var V = { USER: USER, HOME: HOME, SHELL: '/bin/cyberflow', PWD: HS.cwd, HOSTNAME: HOST, HISTSIZE: '1000' };
    return s.replace(/^(["'])(.*)\1$/, '$2').replace(/\$\{?(\w+)\}?/g, function (m, k) { return V[k] != null ? V[k] : ''; });
  }
  var MAN = {
    ls: ['list what\'s in a folder', 'ls -la   (shows hidden files and details)'],
    cd: ['move into a folder', 'cd secret   then   cd ..   to go back up'],
    cat: ['print a file', 'cat notes.txt'],
    pwd: ['print the folder you\'re in', 'pwd'],
    whoami: ['print who you\'re logged in as', 'whoami'],
    echo: ['print text back to you', 'echo hello'],
    clear: ['wipe the screen', 'clear'],
    history: ['list the commands you ran', 'history'],
    grep: ['find the lines that contain a word', 'grep -ri key notes/'],
    curl: ['fetch a web page from the terminal', 'curl shop.lab/robots.txt'],
    apktool: ['turn an Android app back into readable files', 'apktool d notes.apk'],
    tshark: ['Wireshark for the terminal: read captured traffic', 'tshark -r cafe.pcap -Y http'],
    exiftool: ['print the hidden data inside a file', 'exiftool holiday.jpg'],
    geo: ['this box\'s map helper: name the place at a GPS spot', 'geo 48.8584 2.2945'],
    chmod: ['change who can read, write or run a file', 'chmod +x start.sh'],
    sudo: ['run a command as root', 'sudo <command>   (not on this box)'],
    neofetch: ['show off your system', 'neofetch'],
    hack: ['hack like they do in the movies', 'hack'],
    join: ['open the door', 'join'],
    man: ['explain a command', 'man ls'],
    help: ['list the commands on this box', 'help']
  };
  function man(n) {
    if (EMBED && n === 'join') return ['No manual entry for join'];
    if (!n) return ['What manual page do you want?', [['For example: man ls', 'd']]];
    var m = MAN[n]; if (!m) return ['No manual entry for ' + n];
    return [[[n.toUpperCase() + '(1)', 'b']], [['NAME', 'd']], '    ' + n + ' - ' + m[0], [['EXAMPLE', 'd']], [['    ' + m[1], 'y']]];
  }
  function help() {
    var mine = [];
    H.steps.forEach(function (s) { var t = s.cmd && s.cmd.split(' ')[0]; if (t && mine.indexOf(t) < 0) mine.push(t); });
    return [
      'Commands on this box:',
      [['  the hack     ', 'd'], [mine.join('  '), 'y']],
      [['  look around  ', 'd'], 'ls  cd  cat  pwd  whoami  history  echo  clear  man'],
      [['  just for fun ', 'd'], 'neofetch  hack  sudo  exit  '].concat(EMBED ? [] : [['join', 'j']]),
      [['Tab finishes names, ↑ brings back old commands, man <command> explains one.', 'd']]
    ];
  }
  /* the join window opens by itself on the first command that isn't found, once per visit. Once it has been seen
     (or closed with "not now"), wrong commands only print the line, so it never nags. */
  function popSeen() { try { return sessionStorage.getItem('cf-hk-jp') === '1'; } catch (e) { return !!S.jp; } }
  function markPop() { S.jp = 1; try { sessionStorage.setItem('cf-hk-jp', '1'); } catch (e) {} }
  function unknown(w) {
    if (EMBED) return [[[w + ': command not found', 'r'], ['   (help lists the commands)', 'd']]];
    var line = [[w + ': command not found. ', 'r'], 'But you know what is found? → ', ['join', 'j']];
    if (!popSeen()) {
      markPop(); ev('segue_pop_' + S.q1);
      setTimeout(function () { if (!busy) openJoinPop(); else setTimeout(openJoinPop, 600); }, reduce ? 0 : 520);
      return [line];
    }
    return [line.concat([['   (help lists the commands)', 'd']])];
  }
  function sudo(args) {
    var rest = args.join(' ');
    if (/^rm\b/.test(rest)) return rm(args.slice(1));
    if (!EMBED && /^(join\b|let me in\b)/i.test(rest)) return joinCmd();
    egg('sudo');
    return [[['[sudo] password for ' + USER + ': ', ''], ['********', 'd']], [['nice try.', 'r'], [' This incident will be reported.', 'd']]];
  }
  function rm(args) {
    var fl = args.filter(isFlag).join(' '), ts = args.filter(notFlag);
    var rf = (/-\w*r/i.test(fl) || /--recursive/.test(fl)) && (/-\w*f/.test(fl) || /--force/.test(fl));
    if (!ts.length) return ['rm: missing operand'];
    if (rf && ts.some(function (t) { return /^(\/|\/\*|~|~\/|~\/\*|\*|\.|\.\.|\/home.*)$/.test(t); })) { crash(); return STOP; }
    return [['rm: cannot remove \'' + ts[0] + '\': Read-only file system', 'r'], [['(this practice box can\'t be broken. people have tried.)', 'd']]];
  }
  function shake() { var w = stage.querySelector('.dk-win'); if (!w || reduce) return; w.classList.remove('dk-shake'); void w.offsetWidth; w.classList.add('dk-shake'); }
  function shell(c) {
    var a = argv(c), cmd = a[0], args = a.slice(1);
    if (/^(sudo|please|doas)$/.test(cmd)) return sudo(args);
    switch (cmd) {
      case 'ls': case 'dir': return ls(args);
      case 'll': return ls(['-l'].concat(args));
      case 'la': return ls(['-a'].concat(args));
      case 'cd': return cd(args);
      case 'cat': case 'less': case 'more': case 'head': case 'tail': case 'bat': return cat(args);
      case 'pwd': return [HS.cwd];
      case 'whoami': return [USER];
      case 'id': return ['uid=1000(' + USER + ') gid=1000(' + USER + ') groups=1000(' + USER + ')'];
      case 'hostname': return [HOST];
      case 'uname': return [/a/.test(args.join('')) ? 'Linux kali 6.6.6-cyberflow #1 SMP PREEMPT_DYNAMIC x86_64 GNU/Linux' : 'Linux'];
      case 'date': return [new Date().toString().replace(/ \(.*\)$/, '')];
      case 'echo': return [echoArgs(c.slice(4).trim())];
      case 'clear': case 'cls': outEl.innerHTML = ''; return STOP;
      case 'history': return HS.hist.map(function (h, i) { return ('    ' + (i + 1)).slice(-5) + '  ' + h; });
      case 'help': case '?': return help();
      case 'man': return man(args[0]);
      case 'exit': case 'logout': case 'quit': case ':q': case ':q!': case ':wq': case 'shutdown': case 'poweroff':
        shake(); egg('exit'); return [['you can\'t leave that easily.', 'r']];
      case 'su': egg('sudo'); return [['su: Authentication failure', 'r'], [['nice try.', 'd']]];
      case 'rm': return rm(args);
      case 'hack': case 'hollywood': return hollywood(args.join(' '));
      case 'neofetch': case 'fastfetch': case 'screenfetch': return neofetch();
      case 'join': return EMBED ? unknown(cmd) : joinCmd();
      case 'vim': case 'vi': case 'nano': case 'emacs': egg('vim'); return [['No editors on this box.', ''], [['(and if this were vim, you\'d still be trying to get out.)', 'd']]];
      case 'grep': return grep(args);
      case 'file': return fileCmd(args);
      case 'touch': case 'mkdir': case 'mv': case 'cp': case 'chmod': case 'chown': return [[cmd + ': Read-only file system', 'r'], [['(nothing on this box needs that. type help to see what does.)', 'd']]];
    }
    return unknown(cmd);
  }

  /* timed output that stops if the screen changes under it */
  function seq(steps, gap, done) {
    var out = outEl, i = 0; busy = true;
    (function next() {
      if (out !== outEl) { busy = false; return; }
      if (i >= steps.length) { busy = false; if (done) done(); return; }
      var s = steps[i++], wait = gap;
      if (typeof s === 'function') { var r = s(); if (typeof r === 'number') wait = r; } else line(s);
      scrollTerm();
      setTimeout(next, reduce ? 0 : wait);
    })();
  }

  /* rm -rf / : the screen "crashes" and comes back */
  function crash() {
    egg('rm');
    var saved = outEl.innerHTML, desk = $('#hkDesk');
    seq([
      [['rm: it is dangerous to operate recursively on \'/\'', 'd']],
      [['rm: going ahead anyway, you asked nicely', 'd']],
      'removed \'/bin\'', 'removed \'/boot\'', 'removed \'/etc/passwd\'', 'removed \'' + HOME + '/notes.txt\'', 'removed \'' + HOME + '/secret\'',
      [['[ 238.000001] Kernel panic - not syncing: Attempted to kill init', 'r']],
      function () { if (!reduce) desk.classList.add('dk-crash'); return 650; },
      function () { desk.classList.add('dk-off'); outEl.innerHTML = ''; return 900; },
      function () { desk.classList.remove('dk-off', 'dk-crash'); return 120; },
      [['CyberFlow Linux 6.6.6 booting...', 'd']],
      [['[  ', ''], ['OK', 'g'], ['  ] Restored everything you just deleted', '']],
      [['[  ', ''], ['OK', 'g'], ['  ] Started the practice box', '']],
      [['[  ', ''], ['OK', 'g'], ['  ] Reached target: you, still hacking', '']],
      function () { return 500; }
    ], 90, function () {
      outEl.innerHTML = saved;
      HS.cwd = HOME; setPrompt();
      line([['nice try. everything\'s back. this box is fake and it forgives you.', 'd']]);
      scrollTerm();
      if (matchMedia('(pointer: fine)').matches) inEl.focus({ preventScroll: true });
    });
    return STOP;
  }

  /* hack : a short movie-style hacking scene */
  function hollywood(arg) {
    egg('hollywood');
    var target = (arg || 'the mainframe').slice(0, 40), bar = null;
    var hex = function () { var s = '0x' + Math.floor(0x7f0000 + Math.random() * 0xffff).toString(16) + '  '; for (var j = 0; j < 12; j++) s += ('0' + Math.floor(Math.random() * 256).toString(16)).slice(-2) + ' '; return [[s, 'd']]; };
    var prog = function (p) { return function () { var n = Math.round(p / 10); bar.innerHTML = '<span class="c">[' + new Array(n + 1).join('█') + new Array(11 - n).join('░') + ']</span> ' + p + '%  decrypting'; return 140; }; };
    var steps = [
      [['[*] ', 'c'], 'target: ' + target],
      [['[*] ', 'c'], 'starting the hacking engine...'],
      [['[*] ', 'c'], 'bypassing the firewall with a second firewall'],
      [['[*] ', 'c'], 'routing through 7 proxies, 3 VPNs and a smart toaster']
    ];
    for (var k = 0; k < 6; k++) steps.push(hex());
    steps.push(function () { bar = line(''); return 0; });
    [8, 23, 41, 57, 74, 92, 100].forEach(function (p) { steps.push(prog(p)); });
    steps.push([['[+] ', 'g'], 'enhance.'], [['[+] ', 'g'], 'ENHANCE.'], '',
      [['    ╔══════════════════╗', 'g']], [['    ║  ACCESS GRANTED  ║', 'g']], [['    ╚══════════════════╝', 'g']], '',
      [['(that\'s movie hacking. the real thing is the task in the steps, and it actually works.)', 'd']]);
    seq(steps, 110);
    return STOP;
  }

  /* neofetch : an original pixel girl in a cat-ear hoodie (drawn for this page) beside the box's info */
  /* 28 x 32 pixels, two pixel rows per text line. Keys: h hair, H/m dark hair, p inner ear, s skin, S neck, e lash and pupil,
     i/I iris, w highlight, b blush, c/C hoodie, l strings, . nothing */
  var ART = [
    '....h..................h....',
    '....hh................hh....',
    '....hhh..............hhh....',
    '....hphhh....hh....hhhph....',
    '....hppphhhhhhhhhhhhppph....',
    '...hppphhhhhhhhhhhhhhppph...',
    '...hhhhhhhhhhhhhhhhhhhhhh...',
    '...hhhhhhhhhhhhhhhhhhhhhh...',
    '...hhhhhhhhhhhhhhhhhhhhhh...',
    '...hhhhhhhhhhhhhhhhhhhhhh...',
    '...hhhhhhhhhhhhhhhhhhhhhh...',
    '...hhhhhsshsshhsshsshhhhh...',
    '..hhhhhhsssssssssssshhhhhh..',
    '..hhhhhheeeesssseeeehhhhhh..',
    '...hhhhhiweissssweeihhhhh...',
    '...hhhhhieeissssieeihhhhh...',
    '...hhhhhieeIssssIeeihhhhh...',
    '...HhhhssIIIssssIIIsshhhH...',
    '...HhhhsssssssssssssshhhH...',
    '...HHhhbbssssssssssbbhhHH...',
    '...HHHhhhssssHHsssshhhHHH...',
    '...HHHH.hhsssssssshh.HHHH...',
    '...HHHH...hhSSSShh...HHHH...',
    '...HHHH.cccCCCCCCccc.HHHH...',
    '...HHHHcccccCCCCcccccHHHH...',
    '...HHHHcccclcCCclccccHHHH...',
    '...HHcccccclcccclccccccHH...',
    '....ccccccclcccclccccccc....',
    '....ccccccclcccclccccccc....',
    '....cccccccccccccccccccc....',
    '...cccccccccccccccccccccc...',
    '...cccccccccccccccccccccc...'
  ];
  var ART_PAL = { H: '#ad272e', h: '#e2323a', p: '#ff6b72', s: '#f1e4dc', S: '#d6c1b8', e: '#1a1e27', i: '#7f9cc4', I: '#a3bbdc', w: '#ffffff', b: '#ff8a93', m: '#ad272e', c: '#3a4256', C: '#6b778c', l: '#e6eaf0', '.': 'transparent' };
  function neofetch() {
    egg('neofetch');
    var info = [
      [[USER, 'r'], '@', [HOST, 'r']],
      '--------------',
      [['OS', 'c'], ': CyberFlow Linux x86_64'],
      [['Host', 'c'], ': the 2-minute hack'],
      [['Kernel', 'c'], ': 6.6.6-cyberflow'],
      [['Uptime', 'c'], ': 238 videos'],
      [['Packages', 'c'], ': 460+ lessons'],
      [['Shell', 'c'], ': cyberflow'],
      [['Terminal', 'c'], ': your browser'],
      [['Theme', 'c'], ': CyberFlow Tokyo Night'],
      [['CPU', 'c'], ': coffee @ 3 cups a day'],
      [['Memory', 'c'], ': 87 labs / 87 labs'],
      '',
      [['<span class="nf-sw"><i style="background:#1a1e27"></i><i style="background:#e2323a"></i><i style="background:#8fd1aa"></i><i style="background:#e6c27a"></i><i style="background:#7f9cc4"></i><i style="background:#b8a3d6"></i><i style="background:#80c4d6"></i><i style="background:#c3cbd8"></i></span>', 'raw']]
    ];
    var art = [];
    for (var y = 0; y < ART.length; y += 2) {
      var r = '';
      for (var x = 0; x < ART[y].length; x++) r += '<i style="--t:' + ART_PAL[ART[y].charAt(x)] + ';--b:' + ART_PAL[ART[y + 1].charAt(x)] + '"></i>';
      art.push(r);
    }
    var narrow = termEl.clientWidth < 600;
    var out = [];
    if (narrow) {
      art.forEach(function (r) { out.push([['<span class="nf-art">' + r + '</span>', 'raw']]); });
      out.push('');
      info.forEach(function (r) { out.push(r); });
      return out;
    }
    var n = Math.max(art.length, info.length + 1);
    for (var i = 0; i < n; i++) {
      var left = [['<span class="nf-art">' + (art[i] || '') + '</span>   ', 'raw']];
      var r = info[i - 1];
      out.push(r == null ? left : left.concat(typeof r === 'string' ? [[r, '']] : r));
    }
    return out;
  }

  /* join : the door, with the reward */
  function joinCmd() {
    ev('join_cmd_' + S.q1);
    setTimeout(openJoinPop, reduce ? 0 : 420);
    return [[['[*] ', 'c'], 'looking for a way in...'], [['[+] ', 'g'], 'found one.']];
  }
  function openJoinPop() {
    var p = $('#hkJp'); if (!p || !p.hidden) return;
    markPop(); earnReward();
    p.hidden = false; requestAnimationFrame(function () { p.classList.add('in'); });
    try { p.querySelector('.hk-jp-claim').focus({ preventScroll: true }); } catch (e) {}
    ev('reward_shown_term');
  }
  function closeJoinPop() {
    var p = $('#hkJp'); if (!p || p.hidden) return;
    p.classList.remove('in'); p.hidden = true;
    if (matchMedia('(pointer: fine)').matches) inEl.focus({ preventScroll: true });
  }

  /* Tab: finish a command or a file name */
  function complete() {
    var v = inEl.value, m = /^(.*?)(\S*)$/.exec(v), before = m[1], word = m[2], cands;
    if (!before.trim() && word.indexOf('/') < 0) {
      var all = CMDS.slice(); H.steps.forEach(function (s) { var t = s.cmd && s.cmd.split(' ')[0]; if (t && all.indexOf(t) < 0) all.push(t); });
      cands = all.filter(function (k) { return k.indexOf(word) === 0; }).sort();
    } else {
      var sl = word.lastIndexOf('/'), dir = sl >= 0 ? word.slice(0, sl + 1) : '', base = word.slice(sl + 1);
      var n = node(norm(dir || '.'));
      if (!n || !n.d || n.deny) return;
      cands = Object.keys(n.d).filter(function (k) { return k.indexOf(base) === 0 && (base.charAt(0) === '.' || k.charAt(0) !== '.'); }).sort(byName)
        .map(function (k) { return dir + k + (n.d[k].d ? '/' : ''); });
    }
    if (!cands.length) return;
    if (cands.length === 1) { inEl.value = before + cands[0] + (/\/$/.test(cands[0]) ? '' : ' '); return; }
    var pre = cands[0];
    cands.forEach(function (c) { while (c.indexOf(pre) !== 0) pre = pre.slice(0, -1); });
    if (pre.length > word.length) { inEl.value = before + pre; return; }
    echo(v);
    line(cands.map(function (c) { return c.replace(/^.*\/(?=[^/]+\/?$)/, ''); }).join('  '));
    scrollTerm();
  }

  function typeAndRun(cmd, cb) {
    if (busy) return; busy = true;
    inEl.value = '';
    var i = 0;
    (function tick() {
      if (reduce || i >= cmd.length) { inEl.value = ''; busy = false; run(cmd); if (cb) cb(); return; }
      inEl.value = cmd.slice(0, ++i);
      setTimeout(tick, 18 + Math.random() * 18);
    })();
  }

  function submit() {
    var inp = $('#hkFlagIn'), msg = $('#hkMsg'), v = (inp.value || '').trim();
    if (!v) { msg.textContent = 'Paste the flag first. It looks like ' + (H.check ? 'the name of a city.' : 'CF{...}.'); msg.className = 'hk-msg'; inp.focus(); return; }
    if (v.toLowerCase() === BONUS.toLowerCase()) { msg.textContent = 'That\'s the bonus flag from the secret folder. Respect. The real one is still out there.'; msg.className = 'hk-msg ok'; egg('bonus_flag'); return; }
    var ok = H.check ? H.check(v) : v === H.flag;
    if (!ok && !H.check && v.toLowerCase() === H.flag.toLowerCase()) ok = true;
    if (!ok) {
      msg.textContent = H.check ? 'Not that one. Check what the map helper says.' : 'Not quite. Copy the whole CF{...} from the terminal, including the braces.';
      msg.className = 'hk-msg bad'; inp.classList.remove('shake'); void inp.offsetWidth; inp.classList.add('shake');
      ev('wrong_' + S.q1); return;
    }
    win();
  }

  function win() {
    if (S.won) return;
    S.won = true; stopNudge();
    S.secs = Math.max(1, Math.round((Date.now() - (S.t0 || Date.now())) / 1000));
    H.steps.forEach(function (s, i) { api.done(i); });
    var msg = $('#hkMsg'); msg.textContent = ''; msg.className = 'hk-msg'; $('#hkFlagIn').classList.remove('shake');
    var w = $('#hkWin'); w.hidden = false; requestAnimationFrame(function () { w.classList.add('in'); });
    $('#hkWinGo').focus({ preventScroll: true });
    S.reached = 2; setBar();
    var wt = EMBED && S.usedAnswer && H.winShown ? H.winShown : H.win[0];
    if (wt !== H.win[0]) w.querySelector('b').textContent = wt;
    say(wt);
    ev('done_' + S.q1 + (S.usedAnswer ? '_answer' : ''), S.secs);
    hook('done');
  }

  function wireHack() {
    outEl = $('#hkOut'); inEl = $('#hkIn'); termEl = $('#hkTerm');
    if (HS.out) outEl.innerHTML = HS.out;   // coming back with ←: keep what they typed
    else {
      line([['Practice box. Everything here is fake and safe, so poke at anything.', 'd']]);
      line([['Hit Run on a step, or type a command here and press Enter. Type help for the rest.', 'd']]);
      if (!EMBED) { S.t0 = Date.now(); ev('start_' + S.q1); }
    }
    clearInterval(clockT); clockT = setInterval(function () { var k = $('#dkClock'); if (k) k.textContent = hhmm(); else clearInterval(clockT); }, 15000);
    var obs = new MutationObserver(function () { HS.out = outEl.innerHTML; }); obs.observe(outEl, { childList: true, subtree: true });
    if (S.won) { $('#hkWin').hidden = false; $('#hkWin').classList.add('in'); }
    $('#hkLine').addEventListener('submit', function (e) { e.preventDefault(); if (busy) return; var v = inEl.value; inEl.value = ''; run(v); });
    inEl.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { closeJoinPop(); }
      else if (e.key === 'ArrowUp' && HS.hi > 0) { HS.hi--; inEl.value = HS.hist[HS.hi]; e.preventDefault(); }
      else if (e.key === 'ArrowDown') { HS.hi = Math.min(HS.hist.length, HS.hi + 1); inEl.value = HS.hist[HS.hi] || ''; e.preventDefault(); }
      else if (e.key === 'Tab' && !e.shiftKey && inEl.value.trim()) { e.preventDefault(); if (!busy) complete(); }
      else if (e.ctrlKey && (e.key === 'l' || e.key === 'L')) { e.preventDefault(); outEl.innerHTML = ''; }
      else if (e.ctrlKey && (e.key === 'c' || e.key === 'C') && !inEl.value.slice(inEl.selectionStart, inEl.selectionEnd)) { e.preventDefault(); echo(inEl.value + '^C'); inEl.value = ''; scrollTerm(); }
    });
    termEl.addEventListener('click', function (e) {
      var f = e.target.closest('.hk-fl');
      if (f) { var box = $('#hkFlagIn'); box.value = f.getAttribute('data-flag'); box.classList.add('filled'); setTimeout(function () { box.classList.remove('filled'); }, 700); $('#hkMsg').textContent = 'Copied into the box. Now hit Submit flag.'; $('#hkMsg').className = 'hk-msg ok'; ev('flag_click_' + S.q1); return; }
      var j = e.target.closest('.hk-j');
      if (j) { if (!busy) typeAndRun('join'); return; }
      if (!window.getSelection().toString()) inEl.focus({ preventScroll: true });
    });
    var jp = $('#hkJp');
    if (jp) jp.addEventListener('click', function (e) {
      if (e.target.closest('.hk-jp-x, .hk-jp-no')) { closeJoinPop(); return; }
      if (e.target.closest('.hk-jp-claim')) { ev('reward_click_term'); setTimeout(closeJoinPop, 60); }
    });
    if (jp) jp.addEventListener('keydown', function (e) { if (e.key === 'Escape') { e.stopPropagation(); closeJoinPop(); } });
    stage.querySelector('#hkSteps').addEventListener('click', function (e) {
      if (e.target.closest('.hk-ask')) { showHint(false); return; }
      var b = e.target.closest('.hk-cmd'); if (!b) return;
      ev('tap_' + S.q1);
      var r = termEl.getBoundingClientRect();
      if (r.top < 60 || r.bottom > window.innerHeight) termEl.scrollIntoView({ block: 'nearest', behavior: reduce ? 'auto' : 'smooth' });
      typeAndRun(b.getAttribute('data-cmd'));
    });
    $('#hkFlag').addEventListener('submit', function (e) { e.preventDefault(); submit(); });
    $('#hkSubmit').addEventListener('click', submit);
    $('#hkHint').addEventListener('click', function () { showHint(true); });
    $('#hkAns').addEventListener('click', function () {
      if (busy || S.won) return;
      begin(); S.usedAnswer = true; ev('answer_' + S.q1);
      if (HS.cwd !== HOME) { HS.cwd = HOME; setPrompt(); }
      var todo = H.steps.map(function (s, i) { return i; }).filter(function (i) { return H.steps[i].cmd && !HS.done[i]; });
      (function next() {
        if (todo.length) { var i = todo.shift(); typeAndRun(H.steps[i].cmd, function () { setTimeout(next, reduce ? 0 : 450); }); return; }
        var box = $('#hkFlagIn'); box.value = H.answer; box.classList.add('filled');
        var m = $('#hkMsg'); m.textContent = 'There it is. Hit Submit flag.'; m.className = 'hk-msg ok';
        $('#hkFlag .hk-sub').focus({ preventScroll: true });
      })();
    });
    $('#hkWinGo').addEventListener('click', function () { if (EMBED) hook('continue'); else show(2, 'fwd'); });
    armNudge();
    if (!EMBED && matchMedia('(pointer: fine)').matches && !S.won) inEl.focus({ preventScroll: true });
  }

  /* ---------- after the win: the time, the reward, the free course ---------- */
  function took(s) {
    if (s < 100) return s + ' second' + (s === 1 ? '' : 's');
    var m = Math.round(s / 60); return m + ' minute' + (m === 1 ? '' : 's');
  }
  function doneHtml() {
    var c = pathCourse() || COURSE.feh0;
    return '<div class="hk-after">' +
      '<h1 class="hk-big">That took you <em>' + took(S.secs || 0) + '.</em></h1>' +
      '<div class="hk-rw" role="note" aria-label="Your reward">' +
        '<p class="hk-rw-k"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 8.5V6a1 1 0 0 1 1-1h16a1 1 0 0 1 1 1v2.5a2.5 2.5 0 0 0 0 5V18a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1v-4.5a2.5 2.5 0 0 0 0-5z"/><path d="M15 5v2M15 11v2M15 17v2"/></svg>You earned it</p>' +
        '<p class="hk-rw-t">50% off your first month</p>' +
        '<p class="hk-rw-p"><b>$15.22</b> <s>$30.45</s> today, then $30.45 a month · cancel anytime</p>' +
        '<p class="hk-rw-s">' + savedLine() + '</p>' +
        '<a class="hk-rw-go" href="' + RCODE_HREF + '" data-cfj-reward data-t="reward_claim_done">Claim it <span aria-hidden="true">→</span></a>' +
      '</div>' +
      '<p class="hk-s">' + esc(c.line) + '</p>' +
      '<a class="hk-nextc" href="../courses/' + c.slug + '/" data-t="hack_course_' + c.code + '"><img src="../assets/covers/' + c.slug + '.webp" alt="" width="1280" height="720">' +
        '<span><b>' + esc(c.t) + ' · free lessons</b><small>' + (c.n ? c.n + ' of its best lessons' : 'the best lessons') + ' · no sign-up</small></span><span class="hk-free">FREE</span></a>' +
      '<a class="hk-go" href="../try/#' + c.code + '" data-t="keep_hacking_' + c.code + '"><span aria-hidden="true">&gt;</span> KEEP HACKING<span class="hk-cur" aria-hidden="true"></span></a>' +
      '<p class="hk-alt">or <a href="../courses/" data-t="hack_all_courses">see every course</a></p>' +
    '</div>';
  }
  function wireDone() {
    earnReward();
    ev('reward_shown_done');
    var r = stage.querySelector('.hk-rw-go'); if (r) r.addEventListener('click', function () { ev('reward_click_done'); });
    var g = stage.querySelector('.hk-go'); if (g && matchMedia('(pointer: fine)').matches) g.focus({ preventScroll: true });
  }

  if (EMBED) { S.q1 = EMBED; show(1); return; }

  /* ---------- bar ---------- */
  prevB.addEventListener('click', function () { if (S.screen > 0) show(S.screen - 1, 'back'); });
  nextB.addEventListener('click', function () { if (S.screen < S.reached && S.screen < 2) show(S.screen + 1, 'fwd'); });
  skipB.addEventListener('click', function () {
    ev('skip_' + ['q1', 'hack', 'done'][S.screen] + (S.q1 ? '_' + S.q1 : ''));
    var c = pathCourse();
    location.href = c ? '../courses/' + c.slug + '/' : '../courses/';
  });
  document.addEventListener('keydown', function (e) {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    if (S.screen === 0 && /^[1-5]$/.test(e.key)) {
      var o = Q1[+e.key - 1];
      if (o) { e.preventDefault(); answer(o.k); }
    }
  });

  show(0);
})();
