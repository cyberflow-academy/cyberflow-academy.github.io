/* ============================================================
   CyberFlow free preview (/try/), v3 2026-12-22.
   Built to look and work like the academy's own Whop course player:
   the left rail is the real Whop menu (same steps, same order), the
   middle column lists a course's chapters and lessons, and the main
   area plays the lesson. Locked items show the Whop-style product
   block: preview videos, rating, price, one Join button, the refund
   line, a description and the FAQ.
   The creator's rules (2026-12-22): a few hand-picked lessons of every
   video course are free (the payoff moments, spread across the course,
   the best one first), plus the welcome video and HackGrid labs 1-3.
   The lock shows up right after a win (watching every free lesson of a
   course, or solving lab 3).
   Refund line wording is his, word for word (2027-01-02).
   Course data: try/courses.js (generated). Progress: js/free.js.
   Routes: #start  #<course>  #<course>-c<ch>-<n> (free or locked)
   #labs  #lab-1..6  #<locked item>   (#join belongs to join.js)
   ============================================================ */
(function () {
  /* every video here starts at half volume the first time it loads (creator, 22 Dec: full volume was too loud); the slider still goes up */
  document.addEventListener('loadedmetadata', function (e) { var v = e.target; if (v && v.tagName === 'VIDEO' && !v.__half) { v.__half = 1; v.volume = .5; } }, true);
  'use strict';
  var F = window.cfFree, HR = window.HR, D = window.CF_COURSES;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var shell = $('#ap'), rail = $('#apRail'), list = $('#apList'), main = $('#apMain'), scrim = $('#apScrim'), menuBtn = $('#apMenu');
  if (!F || !D || !shell || !rail || !list || !main) return;

  var JOIN = 'https://whop.com/c/cyberflow/month29', LABS_TOTAL = 87;
  var UNLOCK = '<span>Unlock all<span class="ap-jn"> 460+ lessons</span></span>';   /* no price in the button: the price already sits above it (creator, 2026-12-22) */   /* 460+ = the site's own count (hero line) */
  var REFUND = 'Not what you hoped for? Tell me what happened. I read every refund request myself and decide each one personally.';
  var C = D.c;
  var topJoin = $('.ap-top-join'); if (topJoin) topJoin.classList.remove('ap-glow');   /* two doors: the calm "Join the family", to /join */
  var ev = function (n, v) { try { if (typeof window.pulse === 'function') window.pulse('free', n, v); } catch (e) {} };
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var mins = function (sec) { return Math.max(1, Math.round(sec / 60)) + 'm'; };
  var plural = function (n, w) { return n + ' ' + w + (n === 1 ? '' : 's'); };
  var noEmoji = function (s) { return String(s).replace(/^[^\w$]+/, '').replace(/\s*[\u2600-\u27bf\ud83c-\udbff\udc00-\udfff\ufe0f]+\s*$/g, ''); };

  var LOCK = '<svg class="ap-lk" viewBox="0 0 16 16" width="13" height="13" aria-label="Members only" role="img"><rect x="3.4" y="7" width="9.2" height="6.6" rx="1.7" fill="none" stroke="currentColor" stroke-width="1.4"/><path d="M5.5 7V5.3a2.5 2.5 0 0 1 5 0V7" fill="none" stroke="currentColor" stroke-width="1.4"/></svg>';
  function ring(done, of) { var c = 37.7, p = Math.max(.08, done / of) * c;
    return '<svg class="ap-ring" viewBox="0 0 16 16" width="16" height="16" role="img" aria-label="' + done + ' of ' + of + ' done"><circle cx="8" cy="8" r="6"/><circle class="ap-ring-p" cx="8" cy="8" r="6" stroke-dasharray="' + p.toFixed(1) + ' ' + c + '" transform="rotate(-90 8 8)"/></svg>'; }
  var CHECK = '<svg class="ap-ck" viewBox="0 0 16 16" width="16" height="16" aria-label="Done" role="img"><circle cx="8" cy="8" r="8" fill="currentColor"/><path d="M4.6 8.3l2.2 2.2 4.6-4.8" fill="none" stroke="#0f0f10" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  var CHEV = '<svg class="ap-chev" viewBox="0 0 12 12" width="12" height="12" aria-hidden="true"><path d="M3 4.5l3 3 3-3" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>';

  /* ---------- the Whop menu, same steps and order as the real academy ---------- */
  var RAIL = [
    ['Today\'s Subject ☕', [['intel', 'Daily Intel Drops']]],
    ['Step 1: Start Here', [['start', 'Start Here: Welcome Video', 'welcome']]],
    ['Step 1.1: Join the Discord Fam', [['discord', 'Discord']]],
    ['Step 2: Ethical Hacking Core', [['feh', 'Full Ethical Hacking 3.0'], ['adv', 'Advanced Ethical Hacking 2.0']]],
    ['Step 3: Core Foundations', [['net', 'Networking+ Course', 'networking'], ['py', 'Python for Hackers 2.0', 'python'], ['cpp', 'C++ for Hackers 2.0', 'cpp']]],
    ['Step 4: Security Mindset & OPSEC (do this early)', [['safe', 'Staying Safe Online 101', 'safe'], ['firefox', 'Firefox Privacy Setup'], ['linuxpriv', 'Linux Privacy Toolkit'], ['winharden', 'Windows Hardening Scripts'], ['linuxharden', 'Linux Hardening Scripts']]],
    ['Step 5: Web & Bug Bounty Path', [['pb', 'The $1,000 Hacker Playbook', 'playbook'], ['web', 'Website Hacking', 'webhack'], ['bb', 'Bug Bounty Hunting', 'bugbounty'], ['cases', 'Bug Bounty Case Files'], ['recon', 'Recon Automation Kit']]],
    ['Step 6: Specialization Tracks (optional, advanced)', [['osint', 'OSINT Investigations', 'osint'], ['re', 'Reverse Engineering', 're'], ['and', 'Android Hacking & Security', 'android'], ['ai', 'AI for Ethical Hacking', 'ai'], ['iot', 'IoT Security', 'iot']]],
    ['Tools & Utilities', [['bountyflow', 'BountyFlow: Bounty Radar'], ['labs', 'HackGrid: Practice Labs', 'hackgrid'], ['seclab', 'SecLab: Decoder & Lab'], ['pathhound', 'PathHound'], ['scanner', 'File Threat Scanner']]],
    ['CyberDocs & Archives', [['cyberdocs', 'CyberDocs: PDF Library'], ['removed', 'Removed YouTube Videos']]]
  ];
  var NAME = {}, ICON = {};
  RAIL.forEach(function (g) { g[1].forEach(function (r) { NAME[r[0]] = r[1]; ICON[r[0]] = 'icons/' + (r[2] || r[0]) + '.webp'; }); });

  /* What each item is, in the creator's own overview words (community-sites/CyberFlow_Academy_Overview.md). */
  /* One plain line per chapter: what you can do after it (written from the real lesson titles). */
  var OUTCOME = {
    feh: ['You\'ll have Kali Linux running in VirtualBox, with networking working.', 'You\'ll move around Linux from the terminal and use sudo.', 'You\'ll find a target\'s IP, tech stack and emails with whois, WhatWeb and theHarvester.', 'You\'ll find live hosts, open ports, versions and the OS with Nmap.', 'You\'ll find known vulnerabilities with Nmap scripts, Searchsploit and Nessus.', 'You\'ll run your first exploit on Metasploitable with Metasploit and Netcat.', 'You\'ll build payloads with Msfvenom, Veil and TheFatRat.', 'You\'ll use Meterpreter on a lab machine and keep access after a reboot.', 'You\'ll run a man in the middle in your lab with Bettercap, Ettercap and Scapy.', 'You\'ll build and test an Android payload on a virtual phone.', 'You\'ll route your tools through Tor, proxychains and a VPN.'],
    adv: ['You\'ll set up a wireless adapter, change your MAC address and turn on monitor mode.', 'You\'ll find Wi-Fi networks, sniff 2.4 and 5 GHz and run a deauth attack on your own network.', 'You\'ll crack WEP on a test network with fake authentication and ARP replay.', 'You\'ll crack WPA and WPA2 through WPS, then with a captured handshake and a Crunch wordlist.', 'You\'ll map the devices on a network and fingerprint their systems with Nmap and Zenmap.', 'You\'ll intercept traffic with ARP spoofing and read it with Bettercap.', 'You\'ll spot ARP poisoning in Wireshark and stop man in the middle attacks.', 'You\'ll exploit a lab server with Metasploit and scan it with nuclei.', 'You\'ll build a payload with msfvenom, see how antivirus spots it and catch the connection.', 'You\'ll use Meterpreter on a lab machine and keep access.'],
    net: ['You\'ll explain the OSI model, topologies and network types.', 'You\'ll tell copper, fiber and the Ethernet standards apart.', 'You\'ll address and subnet IPv4, and read IPv6.', 'You\'ll know how WAN links and remote access work.', 'You\'ll know the common protocols and the ports they use.', 'You\'ll know how DHCP, DNS and NTP work.', 'You\'ll know how data center networks are laid out.', 'You\'ll know the cloud models and how networks connect to them.', 'You\'ll know how routers, switches, VLANs and ARP move traffic.', 'You\'ll know Wi-Fi standards, channels and encryption.', 'You\'ll monitor, document and keep a network running.', 'You\'ll know the main attacks and how to harden a network.', 'You\'ll troubleshoot network problems step by step.', 'You\'ll test yourself with flashcards and two Network+ practice tests.'],
    py: ['You\'ll know the Python you need for the projects.', 'You\'ll have a working port scanner in Python.', 'You\'ll turn the port scanner into a vulnerability scanner.', 'You\'ll write an ARP spoofer in Python for your lab.', 'You\'ll capture credentials from lab traffic with a Python sniffer.', 'You\'ll crack password hashes with Python.', 'You\'ll write and test a Python keylogger on your own machine.', 'You\'ll pull email addresses out of a web page.', 'You\'ll build five security projects and a final challenge on your own.'],
    cpp: ['You\'ll write, compile and run basic C++ programs.', 'You\'ll build a C++ keylogger that logs readable text.', 'You\'ll read saved credentials from Windows Credential Manager.', 'You\'ll build a multithreaded port scanner in C++.'],
    safe: ['You\'ll know the CIA triad and how people get hacked.', 'You\'ll spot phishing emails and know how to report them.', 'You\'ll recognize malware and protect yourself from it.', 'You\'ll lock down Windows, Mac and your phone.'],
    pb: ['You\'ll have the full playbook and the bug bounty report templates.', 'You\'ll have a ready-made assessment report and proposal.', 'You\'ll pick one path to earning and commit to it.', 'You\'ll know where the quick, low-effort bounties are.', 'You\'ll pick a target, run recon and write a proper report.', 'You\'ll know how to find freelance pentest clients.'],
    web: ['You\'ll know what the course covers.', 'You\'ll have a Kali lab ready for web testing.', 'You\'ll use basic Linux commands and set up Metasploitable 2.', 'You\'ll know how a website talks to its server.', 'You\'ll gather domain, server and subdomain info on a target.', 'You\'ll upload a shell through a file upload bug, then fix it.', 'You\'ll get a reverse shell through code execution, then fix it.', 'You\'ll turn a local file inclusion bug into a shell.', 'You\'ll know how remote file inclusion works.', 'You\'ll bypass a login form with SQL injection.', 'You\'ll find reflected and stored XSS.', 'You\'ll build a wordlist with Crunch.', 'Bonus: a true story from my university, and Linux server hardening.'],
    bb: ['You\'ll know how bug bounty programs work.', 'You\'ll find hidden paths and leaked info with Burp and FeroxBuster.', 'You\'ll find broken access control and IDOR bugs.', 'You\'ll read files you shouldn\'t with path traversal.', 'You\'ll find flaws in OAuth 2.0 logins.', 'You\'ll find command injection, blind ones included.', 'You\'ll find HTML injection and XSS.', 'You\'ll find DOM-based XSS in real page code.', 'You\'ll get XSS past filters.', 'You\'ll watch a full hour of live bug hunting.'],
    re: ['You\'ll watch C turn into assembly and pull clues from strings.', 'You\'ll read the assembly that matters.', 'You\'ll know what\'s inside a Windows EXE.', 'You\'ll change a running program in x64dbg and patch it.', 'You\'ll reverse a serial check in Ghidra and write a keygen.', 'You\'ll get past XOR strings, anti-debugging and UPX packing.'],
    osint: ['You\'ll set up a sock puppet account the right way.', 'You\'ll search like an investigator with search operators.', 'You\'ll find people, accounts and phone numbers in public records.', 'You\'ll verify emails and find the accounts behind them.', 'You\'ll pull metadata, matches and faces from images.', 'You\'ll place a photo on a map with Google and Bing.', 'You\'ll investigate X, Discord, Instagram, Facebook and TikTok.'],
    and: ['You\'ll unpack your first APK in your own lab.', 'You\'ll decode an app and read its code with jadx.', 'You\'ll find where apps leave data on the phone.', 'You\'ll find exposed activities, deep links and providers.', 'You\'ll watch an app\'s traffic with mitmproxy.', 'You\'ll fix the storage, door and traffic problems you found.']
  };
  var ABOUT = {
    feh: ['Starts from zero and takes you all the way to real attacks on your own lab.', ['Your own lab with VirtualBox and Kali Linux', 'Linux basics, information gathering, Nmap scanning, Nessus', 'Metasploit, payloads and post-exploitation', 'Man-in-the-middle attacks, Android hacking, anonymity', 'Videos plus downloadable notes']],
    adv: ['Goes deeper than Full Ethical Hacking, with quizzes.', ['Wi-Fi hacking: sniffing, deauthentication, WEP and WPA/WPA2 cracking', 'Man-in-the-middle attacks and network defense', 'Server-side and client-side attacks, post-exploitation']],
    net: ['A full CompTIA Network+ style course.', ['From the OSI model to cloud, wireless, security and troubleshooting', 'Anki cards and two practice tests']],
    py: ['Python basics first, then you build real tools.', ['A port scanner and a vulnerability scanner', 'An ARP spoofer and a password sniffer', 'A hash cracker, a keylogger and an email scraper', 'A final set of defensive projects']],
    cpp: ['A beginner C++ chapter, then real tools from scratch, to see how malware and hacking tools work.', ['A keylogger', 'A Windows credentials stealer', 'A multithreaded port scanner']],
    safe: ['How people really get hacked, and how to lock yourself down.', ['Phishing, social engineering and malware', 'Locking down Windows, Mac and your phone']],
    pb: ['An interactive app in three parts.', ['Book: a 56-page guide to your first bug bounty and your first paid security work', 'Course: 16 short video lessons in 4 modules', 'Templates: 42 bug bounty report templates, plus a proposal and a report for security assessments']],
    web: ['Classic web bugs, on your own lab.', ['Recon, file upload bugs, code execution', 'LFI/RFI, SQL injection, XSS, brute force', 'How to secure against each one']],
    bb: ['The bugs programs actually pay for.', ['Information disclosure, broken access control and IDOR, path traversal', 'OAuth 2.0, command injection, XSS and filter bypasses', 'Burp Suite and cheat sheets', 'A 1-hour live bug hunt at the end']],
    osint: ['Finding people and places from public information.', ['Sock puppet accounts and search operators', 'People, phone and email lookups', 'Image and EXIF analysis, maps, social media']],
    re: ['An original course with its own practice programs to crack.', ['Assembly and the Windows PE format', 'x64dbg debugging and Ghidra', 'Serial checks and keygens, XOR obfuscation, anti-debugging, packers']],
    and: ['An original course with its own safe practice apps.', ['Taking apps apart with apktool and jadx', 'Where apps leak data, and the doors between apps', 'Watching network traffic with mitmproxy', 'A final chapter on how to fix every issue']],
    cases: ['A story game that works like real bug bounty work, right in your browser.', ['10 cases against a made-up startup, for a simulated $1,000 in bounties', 'Read the scope, investigate, pin the evidence, write the report, patch the code', 'A printable certificate when you finish']],
    ai: ['An interactive kit, right in your browser.', ['Prompt Heist: trick an AI into leaking its secrets, 7 levels', 'A vault of 38 security prompts', 'The OWASP Top 10 for AI apps as flip cards', 'Running AI models locally']],
    iot: ['An interactive kit, right in your browser.', ['Smart House Heist: hack a whole smart house across 7 levels', 'A home lock-down wizard', 'A router board explorer with a quiz']],
    intel: ['Short videos on real hacks and breaches from the last few days.', ['How each hack happened', 'One free tool you can try yourself']],
    discord: ['The members\' private server.', ['New Intel Drops get posted there', 'A daily CTF challenge with a leaderboard', 'A help channel for when you\'re stuck', 'A channel for sharing wins, and I answer questions there']],
    firefox: ['A script that builds three hardened Firefox profiles: personal, research and everyday.', []],
    linuxpriv: ['One script that sets up a private Linux.', ['A firewall, encrypted DNS and a hardened browser config', 'Metadata removal, app sandboxing and system hardening', 'A privacy audit command']],
    winharden: ['Scripts that lock down Windows 11.', []],
    linuxharden: ['One script that hardens Ubuntu.', ['Firewall, Fail2Ban and ClamAV antivirus', 'Disables root login and sets up audit rules', 'AppArmor and kernel hardening']],
    recon: ['One command runs a full recon framework on a target domain.', ['Subdomain and DNS enumeration with several tools', 'Favicon analysis, Google and GitHub dorks', 'An Nmap port scan']],
    bountyflow: ['Finds bug bounty programs worth your time, from a radar of 900+ programs.', []],
    labs: ['87 hands-on practice boxes across 11 skills, with a terminal right in your browser.', []],
    seclab: ['A payload decoder, an assembly annotator, a Linux error reference and mini labs.', []],
    pathhound: ['A tool you download and run yourself.', []],
    scanner: ['Checks a file before you open it and flags warning signs, like an executable disguised as a PDF.', []],
    cyberdocs: ['A library of cheat sheets and reference PDFs.', []],
    removed: ['CyberFlow videos that YouTube took down, kept here for members.', []]
  };
  var FAQ = [
    ['I\'m a total beginner. Is this for me?', 'Yep. Step 1 starts with installing a virtual machine. If you can install a game, you can do this.'],
    ['Isn\'t all of this free on YouTube?', 'Some of it, yeah. I put it there. What\'s not free: the order, the 87 labs, the tools, and a Discord full of people who answer when you\'re stuck at 2am.'],
    ['What do I need?', 'A laptop or PC that can run VirtualBox. 8 GB of RAM makes your life easier. No fancy gear, no hoodie required.'],
    ['What does it cost?', '$30.45 a month, or $236.25 for a whole year. Whop\'s fee is already in those prices. Some countries add local tax or VAT at checkout. Cancel any time from your Whop account.'],
    ['How do I get in after paying?', 'Everything unlocks in your Whop account right away, on the website or the Whop app. You hook up the Discord from there too.'],
    ['Can I cancel?', 'Any time, from your Whop account. You keep access until the end of what you paid for.'],
    ['What if it\'s not for me?', 'Cancel anytime, in two clicks. ' + REFUND],
    ['Is this legal?', 'Yes. You practice on your own machines, on labs made for it, and on bug bounty programs that give you permission. Don\'t point this stuff at anything you\'re not allowed to test.']
  ];
  /* Real Whop reviews (same text as the home page), only trimmed. Each one answers a doubt:
     beginner, "I've tried other stuff", hard to learn, community, is it kept current. */
  var REVIEWS = [
    ['Kabir Dubey', 'aliuarjun', '1 week after purchase', 'Having this course is like I\'ve got a roadmap on the first day, and then the waypoints. It\'s like I\'m in a game or something, and it\'s beginner friendly too.'],
    ['shisu', 'shisuu', '1 week after purchase', 'Worth the money. Coming from a half finished TryHackMe course, and your course helps me connect everything together.'],
    ['Victoria S', 'lovelygems', '3 months after purchase', 'DEF WORTH IT. The way he explains allows me to grasp everything. My ADHD makes learning excruciating, but this made it a little easier.'],
    ['ox80', 'ox80', '1 day after purchase', 'The material alone is worth it, the community is really something special.'],
    ['Mashell Casey', 'pinkylee', '8 months after purchase', 'Absolutely no BS, straight to the core of every course offered. And he adds and updates very often.']
  ];
  var WALK = { src: '../assets/video/academy-walkthrough.mp4', poster: '../assets/video/academy-walkthrough.webp', vtt: '../assets/video/academy-walkthrough.vtt', label: 'A walk through the academy' };
  var LABV = { src: '../assets/previews/hacking-labs-practice.mp4', label: 'HackGrid labs' };
  var TOUR = { key: 'tour', sec: 219, src: '../assets/video/welcome-tour.mp4', poster: '../assets/video/welcome-tour.webp' };
  var LABS = [1, 2, 3, 4, 5, 6].map(function (n) {
    var L = HR && HR.labById ? HR.labById['linux-0' + n] : null;
    return { key: 'lab-' + n, n: n, free: n <= 3, L: L, t: L ? L.title : 'Lab ' + n };
  });
  var WON = { 1: 'You just made a script run that Linux refused to run.', 2: 'You just found what was eating a full disk and freed it.', 3: 'You just brought a dead web server back to life.' };

  /* ---------- course helpers ---------- */
  /* c.fr = the free lessons as [chapter, lesson, seconds], the creator's picks, best one first. */
  function vids(code) {
    var c = C[code]; if (!c || !c.fr) return [];
    return c.fr.map(function (f, i) {
      var ch = c.ch[f[0] - 1], l = ch && ch.L[f[1] - 1];
      return l ? { code: code, ci: f[0], li: f[1], i: i, t: l[0], sec: f[2], key: code + '-c' + f[0] + '-' + f[1] } : null;
    }).filter(Boolean);
  }
  function vid(code, ci, li) { return vids(code).filter(function (v) { return v.ci === ci && v.li === li; })[0] || null; }
  function total(c) { return c.ch.reduce(function (a, ch) { return a + ch.L.length; }, 0); }
  function watched(code) { return vids(code).filter(function (v) { return F.isDone(v.key); }).length; }
  function chDone(code) { var vs = vids(code); return vs.length > 0 && watched(code) === vs.length; }
  function firstOpen(code) { var vs = vids(code); return vs.filter(function (v) { return !F.isDone(v.key); })[0] || vs[0] || null; }
  function nextUp(code, after) {   /* the next unwatched free lesson after this one, in pick order */
    var vs = vids(code), i;
    for (i = after.i + 1; i < vs.length; i++) if (!F.isDone(vs[i].key)) return vs[i];
    for (i = 0; i < vs.length; i++) if (vs[i].key !== after.key && !F.isDone(vs[i].key)) return vs[i];
    return null;
  }
  function freeIn(code, ci) { return vids(code).filter(function (v) { return v.ci === ci; }).length; }
  function flat(code) { /* every lesson of a course in order: [key, ci, li] */
    var out = [];
    C[code].ch.forEach(function (ch, ci0) { ch.L.forEach(function (l, li0) { out.push([code + '-c' + (ci0 + 1) + '-' + (li0 + 1), ci0 + 1, li0 + 1]); }); });
    return out;
  }
  function lockedAfter(code, ci, li) { /* the first members-only lesson after this one ("what comes next") */
    var fl = flat(code), at = 0, i;
    for (i = 0; i < fl.length; i++) if (fl[i][1] === ci && fl[i][2] === li) { at = i; break; }
    for (i = 1; i <= fl.length; i++) { var x = fl[(at + i) % fl.length]; if (!vid(code, x[1], x[2])) return { key: x[0], ci: x[1], li: x[2] }; }
    return null;
  }
  function chLabel(i, ch) { return 'Chapter ' + i + ': ' + noEmoji(ch.t); }
  function kind(k, sec) {
    if (sec) return 'Video • ' + mins(sec);
    if (/^\d+m$/.test(k)) return 'Video • ' + k;
    return { pdf: 'PDF', read: 'Text', quiz: 'Quiz', project: 'Project' }[k] || esc(k);
  }
  var CM = window.CF_MEDIA || {};   /* per-lesson real-frame thumbs (t) and locked-lesson preview clips (p), keyed 'c<ch>-<n>' */
  function has(code, kind, ci, li) { var m = CM[code]; return !!(m && m[kind] && m[kind].indexOf('c' + ci + '-' + li) > -1); }
  function toolTag(code, ci, li) { var t = (window.CF_TOOLS || {})[code]; t = t && t[ci + '-' + li]; return t ? ' <span class="ap-tool">' + esc(t) + '</span>' : ''; }
  function lessonThumb(code, ci, li) {
    if (has(code, 't', ci, li)) return 'media/' + C[code].slug + '/c' + ci + '-' + li + '.t.webp?v=8';   /* v8 = no-slide thumbs, flat icon cards */
    return vid(code, ci, li) ? media(code, ci, li, 'webp') : null;
  }
  function lessonClip(code, ci, li) {
    if (!has(code, 'p', ci, li)) return null;
    var b = 'media/' + C[code].slug + '/c' + ci + '-' + li;
    return { src: b + '.p.mp4', poster: b + '.p.webp', label: 'Preview of this lesson', chip: 'Preview' };
  }
  function media(code, ci, li, ext) { return 'media/' + C[code].slug + '/f' + ci + '-' + li + '.' + ext; }
  function isCourse(k) { return !!C[k] && !C[k].kit && !!(C[k].fr && C[k].fr.length); }
  function railDone(k) {
    if (k === 'start') return F.isDone('tour');
    if (k === 'labs') return F.labs() >= 3;
    return isCourse(k) && chDone(k);
  }
  function railProg(k) { /* started but not finished: [done, of] */
    if (k === 'labs') { var n = F.labs(); return n > 0 && n < 3 ? [n, 3] : null; }
    if (!isCourse(k)) return null;
    var w = watched(k), of = vids(k).length; return w > 0 && w < of ? [w, of] : null;
  }
  function railLocked(k) { return k !== 'start' && k !== 'labs' && !isCourse(k); }

  /* ---------- routes ---------- */
  function parse(h) {
    h = (h || '').replace(/^#/, '');
    var m;
    if (!h) return { v: 'course', k: 'feh' };
    if (h === 'all' || h === 'start' || h === 'tour') return { v: 'start', k: 'start' };
    if (h === 'labs') return { v: 'lab', k: 'labs', n: (LABS.filter(function (l) { return l.free && !F.isDone(l.key); })[0] || LABS[0]).n };
    if ((m = /^lab-([1-6])$/.exec(h))) return { v: 'lab', k: 'labs', n: +m[1] };
    if (NAME[h] && !C[h]) return { v: 'item', k: h };
    if ((m = /^([a-z]+)(?:-(\d+)|-c(\d+)-(\d+))?$/.exec(h)) && C[m[1]]) {
      var code = m[1], c = C[code];
      if (!isCourse(code)) return { v: 'item', k: code };
      if (m[3]) {   /* (an old #<course>-<n> link lands on the course, see below) */
        var ci = +m[3], li = +m[4], ch = c.ch[ci - 1];
        if (!ch || !ch.L[li - 1]) return { v: 'course', k: code };
        return vid(code, ci, li) ? { v: 'lesson', k: code, ch: ci, n: li } : { v: 'locked', k: code, ch: ci, n: li };
      }
      return { v: 'course', k: code };
    }
    return { v: 'start', k: 'start' };
  }

  /* ---------- rail ---------- */
  var closed = {};
  function paintRail(active) {
    var les = F.lessons(), labs = F.labs();
    var prog = (les || labs || F.isDone('tour')) ? '<p class="ap-rp">' + [les ? plural(les, 'free lesson') + ' watched' : '', labs ? labs + ' of 3 labs solved' : ''].filter(Boolean).join(' · ') + (les || labs ? '' : 'Welcome video watched') + '</p>' : '';
    rail.innerHTML = '<div class="ap-rh"><img class="ap-rh-av" src="../assets/apple-touch-icon.png" width="32" height="32" alt=""><div><p class="ap-rh-n">CyberFlow Academy</p><p class="ap-rh-s">Free preview · no sign-up</p></div></div>' + prog +
      RAIL.map(function (g, gi) {
        var open = !closed[gi];
        return '<div class="ap-g' + (open ? '' : ' is-closed') + '"><button class="ap-gh" type="button" data-g="' + gi + '" aria-expanded="' + open + '"><span>' + esc(g[0]) + '</span>' + CHEV + '</button><div class="ap-gi">' +
          g[1].map(function (r) {
            var k = r[0], lk = railLocked(k), dn = !lk && railDone(k), pr = !lk && !dn && railProg(k);
            return '<a class="ap-row' + (k === active ? ' is-on' : '') + (lk ? ' is-lk' : '') + '" href="#' + k + '" data-k="' + k + '"' + (k === active ? ' aria-current="page"' : '') + '>' +
              '<img class="ap-ic" src="' + ICON[k] + '" width="20" height="20" alt="" loading="lazy"><span class="ap-row-t">' + esc(r[1]) + '</span>' + (lk ? LOCK : dn ? CHECK : pr ? ring(pr[0], pr[1]) : '') + '</a>';
          }).join('') + '</div></div>';
      }).join('') +
      '<p class="ap-rf">The best lessons of every course are free, and so are HackGrid labs 1 to 3. Anything with ' + LOCK + ' is for members.</p>';
  }
  rail.addEventListener('click', function (e) {
    var gh = e.target.closest('.ap-gh');
    if (gh) { var gi = gh.getAttribute('data-g'); closed[gi] = !closed[gi]; gh.parentNode.classList.toggle('is-closed', !!closed[gi]); gh.setAttribute('aria-expanded', !closed[gi]); return; }
    var a = e.target.closest('.ap-row');
    if (a) { ev('pick_' + a.getAttribute('data-k')); drawer(false); }
  });
  function scrollRailTo(k) {
    var a = rail.querySelector('.ap-row[data-k="' + k + '"]'); if (!a || rail.scrollHeight <= rail.clientHeight) return;
    var top = a.offsetTop - rail.offsetTop, h = rail.clientHeight;
    if (top < rail.scrollTop + 40 || top > rail.scrollTop + h - 60) rail.scrollTop = Math.max(0, top - h / 3);
  }

  /* ---------- drawer (tablet and phone) ---------- */
  function drawer(on) {
    rail.classList.toggle('is-open', on); scrim.hidden = !on; menuBtn.setAttribute('aria-expanded', on);
    document.body.classList.toggle('ap-noscroll', on);
    if (on) { var a = rail.querySelector('.is-on'); if (a) a.scrollIntoView({ block: 'center' }); }
  }
  menuBtn.addEventListener('click', function () { drawer(!rail.classList.contains('is-open')); });
  scrim.addEventListener('click', function () { drawer(false); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && rail.classList.contains('is-open')) drawer(false); });

  /* ---------- the Whop-style product block (locked items) ---------- */
  function about(k, heading) {
    var a = ABOUT[k] || ['', []];
    return '<h3 class="ap-ph">' + esc(heading) + '</h3>' + (a[0] ? '<p class="ap-pd">' + esc(a[0]) + '</p>' : '') +
      (a[1].length ? '<ul class="ap-pl">' + a[1].map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>' : '');
  }
  function product(o) {
    var dots = o.media.length > 1 ? '<div class="ap-dots">' + o.media.map(function (m, i) { return '<button type="button" data-i="' + i + '" aria-label="Preview ' + (i + 1) + ': ' + esc(m.label) + '"></button>'; }).join('') + '</div>' : '';
    return '<section class="ap-prod">' +
      '<div class="ap-car"><div class="ap-car-v"><video controls muted playsinline preload="auto"></video><span class="ap-chip" hidden></span></div>' + dots + '</div>' + (o.nav || '') +
      '<div class="ap-mem">' +
      '<p class="ap-rate"><span class="ap-stars" aria-hidden="true">★★★★★</span><b>4.8</b><span>(128 reviews on Whop)</span></p>' +
      '<h2 class="ap-pn">Unlock the whole academy</h2>' +
      '<p class="ap-pp" data-rw="&lt;b&gt;$15.22&lt;/b&gt; your first month, then $30.45 a month · cancel anytime"><b>$30.45</b> a month · cancel anytime</p>' +
      '<a class="ap-join" data-t="' + esc(o.t) + '" href="' + JOIN + '">' + UNLOCK + '</a>' +
      '<p class="ap-refund"><b>Cancel anytime, in two clicks.</b> ' + REFUND + '</p></div>' +
      '<div class="ap-revs">' + REVIEWS.slice(0, 2).map(function (r) {
        return '<figure class="ap-rev"><figcaption><img src="../assets/avatars/' + r[1] + '.webp" width="24" height="24" alt="" loading="lazy"><b>' + esc(r[0]) + '</b><span class="ap-stars" aria-label="5 stars">★★★★★</span><span>' + esc(r[2]) + '</span></figcaption>' +
          '<blockquote>' + esc(r[3]) + '</blockquote></figure>';
      }).join('') + '<a class="ap-revs-all" data-t="lock_reviews" href="https://whop.com/cyberflow/reviews/" rel="noopener">Read all 128 reviews on Whop <span aria-hidden="true">→</span></a></div>' +
      about(o.k, o.h) +
      '<p class="ap-pd ap-pinc">Members get every course, all ' + LABS_TOTAL + ' HackGrid labs, the kits, the tools and the Discord. Cancel anytime from your Whop account.</p>' +
      '<h3 class="ap-ph">Frequently asked questions</h3><div class="ap-faq">' +
      FAQ.map(function (q) { return '<details><summary>' + esc(q[0]) + '<span class="ap-plus" aria-hidden="true"></span></summary><p>' + esc(q[1]) + '</p></details>'; }).join('') + '</div>' +
      '</section>';
  }
  function startCarousel(items) {
    var root = main.querySelector('.ap-car'); if (!root) return;
    var v = root.querySelector('video'), dots = [].slice.call(root.querySelectorAll('.ap-dots button')), i = 0;
    v.muted = true;
    function go(n) {
      i = (n + items.length) % items.length;
      var it = items[i];
      [].slice.call(v.querySelectorAll('track')).forEach(function (t) { t.remove(); });
      if (it.poster) v.poster = it.poster; else v.removeAttribute('poster');
      var chip = root.querySelector('.ap-chip'); if (chip) { chip.hidden = !it.chip; chip.textContent = it.chip || ''; }
      v.src = it.src;
      if (it.vtt) { var t = document.createElement('track'); t.kind = 'captions'; t.srclang = 'en'; t.label = 'English'; t.src = it.vtt; t.default = true; v.appendChild(t); }
      var p = v.play(); if (p && p.catch) p.catch(function () {});
      dots.forEach(function (d, k) { d.classList.toggle('is-on', k === i); d.setAttribute('aria-current', k === i); });
    }
    v.addEventListener('ended', function () { if (items.length > 1) go(i + 1); });
    dots.forEach(function (d) { d.addEventListener('click', function () { go(+d.getAttribute('data-i')); }); });
    go(0);
  }
  function courseMedia(k) {
    var slug = C[k] ? C[k].slug : null, m = [];
    m.push(WALK);
    if (slug && isCourse(k)) m.unshift({ src: '../assets/previews/' + slug + '-hl.mp4?v=5', poster: '../assets/previews/' + slug + '-hl.webp?v=5', label: 'A clip from a free lesson of ' + NAME[k] });   /* payoff first: the course page's highlight, cut from the Whop copy (2026-12-22) */
    else if (slug && C[k].slug !== 'bug-bounty-case-files') m.push({ src: '../assets/previews/' + slug + '.mp4', label: 'A look inside ' + NAME[k] });
    m.push(LABV);
    return m;
  }

  /* ---------- views ---------- */
  var cur = null, autoplay = false, listFor = null;
  function setCols(withList) { shell.classList.toggle('no-list', !withList); list.hidden = !withList; if (!withList) listFor = null; }

  function showStart() {
    setCols(false); cur = 'tour';
    F.touch('tour'); ev('open_tour');
    main.innerHTML = '<article class="ap-lesson">' +
      '<div class="ap-player"><video controls playsinline preload="metadata" poster="' + TOUR.poster + '" src="' + TOUR.src + '"></video></div>' +
      '<header class="ap-hd"><p class="ap-crumb">Step 1: Start Here</p><h1 class="ap-title">Start Here: Welcome Video</h1></header>' +
      '<div class="ap-under"><span class="ap-meta">Video • 4m <i>·</i> Free</span></div>' +
      '<div class="ap-body"><p>Welcome to the free preview of CyberFlow Academy. It works like the real academy: the course menu is everything members get. I picked the best lessons of every course and opened them for you, and HackGrid labs 1 to 3 too. No account, no email.</p>' +
      '<p>Not sure where to start? Do what I tell members: Full Ethical Hacking 3.0.</p>' +
      '<p><a class="ap-btn" href="#feh">Start Full Ethical Hacking 3.0 <span aria-hidden="true">→</span></a></p></div></article>';
    wireVideo(main.querySelector('video'), 'tour', function () {});
  }

  var chOpen = {};   /* chapters someone opened or closed by hand, per course */
  list.addEventListener('click', function (e) {   /* only a person's own open/close counts, not the default */
    var sm = e.target.closest && e.target.closest('details[data-ch] > summary'); if (!sm) return;
    chOpen[sm.parentNode.getAttribute('data-ch')] = !sm.parentNode.open;
  });
  function paintCourseList(code, active) {
    var c = C[code], vs = vids(code), w = watched(code), nch = c.ch.length, done = vs.length > 0 && w === vs.length;
    var sub = done ? 'All ' + vs.length + ' free lessons watched' : w ? w + ' of ' + vs.length + ' free lessons watched' : plural(vs.length, 'free lesson') + ' · ' + plural(nch, 'chapter');
    var seg = c.ch.map(function (ch, i) {
      var f = vs.filter(function (v) { return v.ci === i + 1; }), d = f.filter(function (v) { return F.isDone(v.key); }).length;
      return '<i' + (f.length ? ' class="is-free"' : '') + '><b style="width:' + (f.length ? Math.round(d / f.length * 100) : 0) + '%"></b></i>';
    }).join('');
    var firstFree = vs.reduce(function (a, v) { return Math.min(a, v.ci); }, 99), am = /-c(\d+)-\d+$/.exec(active || ''), activeCh = am ? +am[1] : 0;
    var html = '<div class="ap-lh"><img class="ap-lh-ic" src="' + ICON[code] + '" width="36" height="36" alt=""><div><p class="ap-lh-t">' + esc(NAME[code]) + '</p><p class="ap-lh-s">' + sub + '</p></div></div>' +
      '<div class="ap-seg" role="img" aria-label="' + sub + '">' + seg + '</div>';
    html += c.ch.map(function (ch, ci0) {
      var ci = ci0 + 1, nf = freeIn(code, ci), id = code + '-' + ci;
      var open = id in chOpen ? chOpen[id] : (ci === firstFree || ci === activeCh);
      var rows = ch.L.map(function (l, li0) {
        var li = li0 + 1, v = vid(code, ci, li), key = code + '-c' + ci + '-' + li, on = key === active, dn = v && F.isDone(v.key);
        var tu = lessonThumb(code, ci, li);
        var th = tu ? '<span class="ap-th' + (v ? '' : ' is-lkt') + '"><img src="' + tu + '" width="120" height="68" alt="" loading="lazy">' + (v ? '' : LOCK) + '</span>' :
          '<span class="ap-th is-lk"><span class="ap-th-n">' + ci + '.' + li + '</span>' + LOCK + '</span>';
        return '<a class="ap-it' + (on ? ' is-on' : '') + (v ? ' is-free' : ' is-lk') + '" href="#' + key + '"' + (on ? ' aria-current="true"' : '') + '>' + th +
          '<span class="ap-it-b"><span class="ap-it-t">' + li + '. ' + esc(l[0]) + '</span><span class="ap-it-m">' + kind(l[1], v && v.sec) + (v ? ' <span class="ap-free">Free</span>' : toolTag(code, ci, li)) + '</span></span>' + (dn ? CHECK : '') + '</a>';
      }).join('');
      var oc = (OUTCOME[code] || [])[ci0];
      return '<details class="ap-ch' + (nf ? ' has-free' : ' is-lk') + '" data-ch="' + id + '"' + (open ? ' open' : '') + '><summary><span class="ap-ch-h"><span class="ap-ch-t">' + esc(chLabel(ci, ch)) + '</span>' + (oc ? '<span class="ap-ch-o">' + esc(oc) + '</span>' : '') + '</span>' +
        '<span class="ap-ch-m">' + (nf ? '<b>' + nf + ' free</b> · ' + plural(ch.L.length, 'lesson') : plural(ch.L.length, 'lesson') + ' ' + LOCK) + '</span>' + CHEV + '</summary><div class="ap-ch-l">' + rows + '</div></details>';
    }).join('');
    list.innerHTML = html;
    var on = list.querySelector('.ap-it.is-on');
    if (on && list.scrollHeight > list.clientHeight) {
      var top = on.offsetTop - list.offsetTop;
      if (top < list.scrollTop || top > list.scrollTop + list.clientHeight - 80) list.scrollTop = Math.max(0, top - 120);
    }
    listFor = code;
  }

  function showLesson(code, ci, li) {
    var c = C[code], v = vid(code, ci, li), vs = vids(code), others = total(c) - vs.length;
    setCols(true); cur = v.key; paintCourseList(code, v.key);
    F.touch(v.key); ev('open_' + v.key);
    var prev = vs[v.i - 1], next = vs[v.i + 1], lk = lockedAfter(code, ci, li), nextHref = next ? '#' + next.key : lk ? '#' + lk.key : '';
    var track = '<div class="ap-track"><span class="ap-tr-l">' + esc(NAME[code]) + ' · ' + plural(vs.length, 'free lesson') + '</span>' +
      '<ol class="ap-tr-d" aria-label="The free lessons of this course">' + vs.map(function (x) {
        var st = x.key === v.key ? 'cur' : F.isDone(x.key) ? 'ok' : '';
        return '<li class="' + st + '" data-k="' + x.key + '"><a href="#' + x.key + '" aria-label="' + esc(x.t) + (F.isDone(x.key) ? ', done' : '') + '"' + (st === 'cur' ? ' aria-current="step"' : '') + '></a></li>';
      }).join('') + (lk ? '<li class="lock"><a href="#' + lk.key + '" aria-label="The rest of the course, for members"></a></li>' : '') + '</ol>' +
      '<span class="ap-tr-n">' + (prev ? '<a class="ap-tr-b" href="#' + prev.key + '" aria-label="Previous free lesson">←</a>' : '<span class="ap-tr-b is-off" aria-hidden="true">←</span>') +
      (nextHref ? '<a class="ap-tr-b ap-tr-next' + (F.isDone(v.key) ? ' go' : '') + '" href="' + nextHref + '" aria-label="Next lesson">→</a>' : '<span class="ap-tr-b is-off" aria-hidden="true">→</span>') + '</span></div>';
    main.innerHTML = '<article class="ap-lesson">' + track +
      '<div class="ap-player"><video controls playsinline preload="metadata" poster="' + media(code, ci, li, 'webp') + '" src="' + media(code, ci, li, 'mp4') + '"></video><div class="ap-end" hidden></div><div class="ap-toast" role="status" hidden></div></div>' +
      '<header class="ap-hd"><p class="ap-crumb">' + esc(chLabel(ci, c.ch[ci - 1])) + '</p><h1 class="ap-title">' + li + '. ' + esc(v.t) + '</h1></header>' +
      '<div class="ap-under"><span class="ap-meta">Video • ' + mins(v.sec) + ' <i>·</i> Free</span><span class="ap-nav">' +
      (prev ? '<a class="ap-btn" href="#' + prev.key + '"><span aria-hidden="true">←</span> Previous</a>' : '') +
      (nextHref ? '<a class="ap-btn" href="' + nextHref + '">Next lesson <span aria-hidden="true">→</span></a>' : '') + '</span></div>' +
      '<div class="ap-body"><p>' + (v.i === 0 ? 'This is the free lesson I\'d show you first. ' : '') + 'I picked ' + plural(vs.length, 'lesson') + ' from across ' + esc(NAME[code]) + ' and made them free, no account needed. ' +
      (others ? 'The other ' + plural(others, 'lesson') + ' are for members.' : '') + '</p></div></article>';
    var video = main.querySelector('video');
    wireVideo(video, v.key, function (first, real) { if (real) lessonWin(code, v); endCard(code, v, first); if (real) secret(code); });
    if (autoplay) { autoplay = false; var p = video.play(); if (p && p.catch) p.catch(function () {}); }
  }

  function lessonWin(code, v) {   /* "Done · 2 of 5 free lessons", then the next arrow glows */
    var vs = vids(code), done = watched(code), box = main.querySelector('.ap-toast');
    var dot = main.querySelector('.ap-tr-d li[data-k="' + v.key + '"]'); if (dot) dot.classList.add('ok');
    var nx = main.querySelector('.ap-tr-next'); if (nx) nx.classList.add('go');
    if (!box) return;
    box.innerHTML = CHECK + '<span>Done <i>·</i> ' + done + ' of ' + plural(vs.length, 'free lesson') + '</span>';
    box.hidden = false; box.classList.remove('in'); void box.offsetWidth; box.classList.add('in');
    ev('win_' + v.key, done);
    clearTimeout(lessonWin.t); lessonWin.t = setTimeout(function () { box.classList.remove('in'); setTimeout(function () { box.hidden = true; }, 300); }, 4200);
  }

  function endCard(code, v, first) {
    var c = C[code], box = main.querySelector('.ap-end'); if (!box) return;
    var nx = nextUp(code, v), html;
    if (nx) {
      html = '<p class="ap-end-k">Up next, free</p><p class="ap-end-t">' + esc(nx.t) + '</p><div class="ap-end-b"><a class="ap-btn ap-btn-w" href="#' + nx.key + '" data-play>▶ Play next</a><button class="ap-btn" type="button" data-replay>Replay</button></div>';
    } else {
      var lk = lockedAfter(code, v.ci, v.li), more = total(c) - vids(code).length;
      if (first) { ev('chdone_' + code, F.lessons()); ev('lockwin_' + code, F.lessons()); }
      html = '<p class="ap-end-k">' + CHECK + ' You\'ve seen the best of it</p><p class="ap-end-t">That was every free lesson of ' + esc(NAME[code]) + '.</p>' +
        '<p class="ap-end-s">The other ' + plural(more, 'lesson') + ' are for members' + (lk ? ', starting right after this one.' : '.') + '</p>' +
        '<div class="ap-end-b"><a class="ap-join ap-join-sm" data-t="win_join_' + code + '" href="' + JOIN + '">' + UNLOCK + '</a>' +
        (lk ? '<a class="ap-btn" href="#' + lk.key + '">See what\'s next</a>' : '') + '</div>';
    }
    box.innerHTML = '<div class="ap-end-in">' + html + '</div>'; box.hidden = false;
    var pn = box.querySelector('[data-play]'); if (pn) pn.addEventListener('click', function () { autoplay = true; });
    var rp = box.querySelector('[data-replay]');
    if (rp) rp.addEventListener('click', function () { box.hidden = true; var vd = main.querySelector('video'); vd.currentTime = 0; vd.play(); });
  }

  /* a lesson counts as watched only when it was really played to near the end:
     past 90% AND at least 60% of it actually played (opening it or jumping to the end doesn't count) */
  function playedFrac(video) { var r = video.played, t = 0, i; for (i = 0; i < r.length; i++) t += r.end(i) - r.start(i); return video.duration ? t / video.duration : 0; }
  function realWatch(video) { return !!video.duration && video.currentTime / video.duration > 0.9 && playedFrac(video) >= 0.6; }

  /* ---------- the secret (2026-12-22, the creator's call) ----------
     Watching every free lesson of a course, each one played to near the end, earns the same 50% as finishing the hack.
     Nothing hints at it before. About a second after the last one ends, a window in his terminal style pops up over the
     end card, once per course (cf-secret-<code>). The reward lives only on this device (cf-reward, 7 days, Monthly only);
     someone who already has it sees how many days are left instead of a second "unlocked". */
  var REWARD_DAYS = 7, DAY = 864e5;
  function rewardLeft() {
    var t = 0; try { t = +localStorage.getItem('cf-reward') || 0; } catch (e) {}
    return t > 0 && Date.now() - t < REWARD_DAYS * DAY ? Math.max(1, Math.ceil((t + REWARD_DAYS * DAY - Date.now()) / DAY)) : 0;
  }
  function secret(code) {
    if (!chDone(code) || secret[code]) return;
    var k = 'cf-secret-' + code;
    try { if (localStorage.getItem(k)) return; localStorage.setItem(k, String(Date.now())); } catch (e) {}
    secret[code] = 1;
    var left = rewardLeft(), had = left > 0;
    if (!had) { try { localStorage.setItem('cf-reward', String(Date.now())); } catch (e) {} }
    if (window.cfJoin && cfJoin.prices) cfJoin.prices();   /* the end card's Unlock button now shows the reward price */
    var slow = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    setTimeout(function () { showSecret(code, had, left); }, slow ? 300 : 1000);
  }
  /* The secret window (v2, 2026-12-22): a centred modal in the style of the hack's "YOU EARNED IT" ticket, over the dimmed
     end card. Phones (or a player too small for it): a full-width bottom sheet over the page. One short entrance, nothing moves after. */
  var TICKET = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 8.5V6a1 1 0 0 1 1-1h16a1 1 0 0 1 1 1v2.5a2.5 2.5 0 0 0 0 5V18a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1v-4.5a2.5 2.5 0 0 0 0-5z"/><path d="M15 5v2M15 11v2M15 17v2"/></svg>';
  function showSecret(code, had, left) {
    var pl = main.querySelector('.ap-player'); if (!pl || document.querySelector('.ap-sec')) return;
    var w = document.createElement('div');
    w.className = 'ap-sec';
    w.innerHTML = '<div class="ap-sec-c" role="dialog" aria-modal="true" aria-labelledby="apSecH" aria-describedby="apSecT" tabindex="-1">' +
      '<p class="ap-sec-e">[+] ' + (had ? 'still saved' : 'secret unlocked') + '</p>' +
      '<h2 class="ap-sec-h" id="apSecH"><span>You watched</span> <span>every free lesson.</span><em>You\'re clearly into this.</em></h2>' +
      '<div class="ap-sec-t" id="apSecT">' +
        '<p class="ap-sec-k">' + TICKET + 'You earned it</p>' +
        '<p class="ap-sec-o">50% off your first month</p>' +
        '<p class="ap-sec-p"><span class="ap-sec-p1"><b>$15.22</b> <s>$30.45</s> today,</span> <span>then $30.45 a month · cancel anytime</span></p>' +
        '<p class="ap-sec-s">' + (had ? 'Your 50% is saved · ' + left + ' day' + (left === 1 ? '' : 's') + ' left' : 'Saved for 7 days') + '</p>' +
      '</div>' +
      '<a class="ap-sec-claim" href="../join/" data-cfj-reward data-t="reward_claim_secret_' + code + '">Claim it <span aria-hidden="true">→</span></a>' +
      '<button type="button" class="ap-sec-no">not now</button></div>';
    var toast = main.querySelector('.ap-toast'); if (toast) { toast.classList.remove('in'); toast.hidden = true; }
    pl.appendChild(w);
    if (matchMedia('(max-width: 640px)').matches || w.firstChild.offsetHeight > pl.clientHeight - 24) w.classList.add('fx');   /* bottom sheet / over the page */
    void w.offsetWidth; w.classList.add('in');
    ev('secret_shown_' + code + (had ? '_had' : ''));
    var close = function (why) {
      if (!w.parentNode) return;
      ev('secret_' + why + '_' + code); w.remove();
      var b = main.querySelector('.ap-end a, .ap-end button'); if (b && matchMedia('(pointer: fine)').matches) { try { b.focus({ preventScroll: true }); } catch (e) {} }
    };
    w.addEventListener('click', function (e) {
      if (e.target === w || e.target.closest('.ap-sec-no')) { close('no'); return; }   /* the dimmed area or "not now" */
      if (e.target.closest('.ap-sec-claim')) { ev('secret_claim_' + code); setTimeout(function () { close('claimed'); }, 60); }
    });
    w.addEventListener('keydown', function (e) { if (e.key === 'Escape') { e.stopPropagation(); close('no'); } });
    try { w.firstChild.focus({ preventScroll: true }); } catch (e) {}   /* the dialog itself: Tab reaches Claim, no ring on open */
  }

  function wireVideo(video, key, onEnd) {
    if (!video) return;
    var played = false, fresh = !F.isDone(key);   /* first time this one gets finished */
    function finish() {
      var real = realWatch(video), first = fresh && real;
      if (real) { fresh = false; F.mark(key); ev('end_' + key, F.lessons()); paintRail(railKey); if (listFor) paintCourseList(listFor, cur); }
      else ev('end_skipped_' + key);
      onEnd(first, real);
    }
    video.addEventListener('play', function () {
      if (!played) { played = true; ev('play_' + key); }
      var box = main.querySelector('.ap-end'); if (box) box.hidden = true;
    });
    video.addEventListener('timeupdate', function () { if (!F.isDone(key) && realWatch(video)) { F.mark(key); paintRail(railKey); if (listFor) paintCourseList(listFor, cur); var nx = main.querySelector('.ap-tr-next'); if (nx) nx.classList.add('go'); var d = main.querySelector('.ap-tr-d li[data-k="' + key + '"]'); if (d) d.classList.add('ok'); } });
    video.addEventListener('ended', finish);
  }

  function lockedHead(crumb, title, line, peek) {
    var tx = '<p class="ap-crumb">' + esc(crumb) + '</p><h1 class="ap-title">' + LOCK + ' ' + esc(title) + '</h1>' + (line ? '<p class="ap-lockline">' + line + '</p>' : '');
    if (!peek) return '<header class="ap-hd ap-hd-lk">' + tx + '</header>';
    return '<header class="ap-hd ap-hd-lk ap-hd-pk"><div class="ap-hd-tx">' + tx + '</div>' +
      '<figure class="ap-peek"><video muted loop playsinline autoplay preload="metadata" poster="' + peek.poster + '" src="' + peek.src + '" aria-label="A few seconds of this lesson"></video><figcaption>What\'s in this lesson</figcaption></figure></header>';
  }
  function showLocked(code, ci, li) {
    var c = C[code], ch = c.ch[ci - 1], l = ch.L[li - 1], key = code + '-c' + ci + '-' + li;
    setCols(true); cur = key; paintCourseList(code, key);
    ev('lock_' + code);
    var nx = firstOpen(code), nf = vids(code).length;
    var line = 'This lesson is for members.' + (nx && !chDone(code) ? ' ' + plural(nf, 'lesson') + ' of this course are free: <a href="#' + nx.key + '">watch them <span aria-hidden="true">→</span></a>' : '');
    var fl = flat(code).map(function (x) { return x[0]; }), at = fl.indexOf(key), pv = fl[at - 1], nx2 = fl[at + 1];
    var nav = '<div class="ap-under ap-under-lk"><span class="ap-meta">' + kind(l[1]) + ' <i>·</i> Members</span><span class="ap-nav">' +
      (pv ? '<a class="ap-btn" href="#' + pv + '"><span aria-hidden="true">←</span> Previous</a>' : '') +
      (nx2 ? '<a class="ap-btn" href="#' + nx2 + '">Next lesson <span aria-hidden="true">→</span></a>' : '') + '</span></div>';
    var clip = lessonClip(code, ci, li), mm = courseMedia(code);
    main.innerHTML = '<article class="ap-lesson">' + lockedHead(chLabel(ci, ch), li + '. ' + l[0], line, clip) + product({ k: code, h: 'What\'s in ' + NAME[code], media: mm, t: 'lock_join_' + code, nav: nav }) + '</article>';
    var pv = main.querySelector('.ap-peek video'); if (pv) { pv.muted = true; var pp = pv.play(); if (pp && pp.catch) pp.catch(function () {}); }
    startCarousel(mm);
  }
  function showItem(k) {
    setCols(false); cur = k;
    ev('lock_' + k);
    main.innerHTML = '<article class="ap-lesson">' + lockedHead(groupOf(k), NAME[k], 'This is for members.') + product({ k: k, h: NAME[k], media: courseMedia(k), t: 'lock_join_' + k }) + '</article>';
    startCarousel(courseMedia(k));
  }
  function groupOf(k) { for (var i = 0; i < RAIL.length; i++) for (var j = 0; j < RAIL[i][1].length; j++) if (RAIL[i][1][j][0] === k) return RAIL[i][0]; return ''; }

  /* ---------- HackGrid labs ---------- */
  function paintLabList(active) {
    var s = F.labs();
    list.innerHTML = '<div class="ap-lh"><img class="ap-lh-ic" src="' + ICON.labs + '" width="36" height="36" alt=""><div><p class="ap-lh-t">HackGrid: Practice Labs</p><p class="ap-lh-s">Labs 1 to 3 free · ' + s + ' of 3 solved</p></div></div>' +
      '<div class="ap-bar" aria-hidden="true"><i style="width:' + Math.round(s / 3 * 100) + '%"></i></div>' +
      '<details class="ap-ch" open><summary><span class="ap-ch-t">Linux</span><span class="ap-ch-m">3 free</span>' + CHEV + '</summary><div class="ap-ch-l">' +
      LABS.map(function (l) {
        var on = l.key === active, dn = l.free && F.isDone(l.key);
        return '<a class="ap-it' + (on ? ' is-on' : '') + (l.free ? '' : ' is-lk') + '" href="#' + l.key + '"' + (on ? ' aria-current="true"' : '') + '><span class="ap-th is-term' + (l.free ? '' : ' is-lk') + '">' + (l.free ? '&gt;_' : LOCK) + '</span>' +
          '<span class="ap-it-b"><span class="ap-it-t">' + l.n + '. ' + esc(l.t) + '</span><span class="ap-it-m">Lab • Linux</span></span>' + (dn ? CHECK : '') + '</a>';
      }).join('') + '</div></details>' +
      '<details class="ap-ch is-lk"><summary><span class="ap-ch-t">' + (LABS_TOTAL - 6) + ' more labs, 11 skills</span><span class="ap-ch-m">' + LOCK + '</span>' + CHEV + '</summary><div class="ap-ch-l"><p class="ap-ch-note">Networking, web, secure code review, logs and incident response, forensics, phishing, crypto, assembly and more. All for members.</p></div></details>';
    listFor = null;
  }
  function showLab(n) {
    var l = LABS[n - 1]; cur = l.key; setCols(true); paintLabList(l.key);
    var crumb = 'HackGrid · Linux · Lab ' + n + ' of ' + LABS_TOTAL;
    if (!l.free) {
      ev('lock_' + l.key);
      var nx = LABS.filter(function (x) { return x.free && !F.isDone(x.key); })[0];
      main.innerHTML = '<article class="ap-lesson">' + lockedHead(crumb, l.n + '. ' + l.t, 'This lab is for members, with the other ' + (LABS_TOTAL - 3) + '.' + (nx ? ' Labs 1 to 3 are free: <a href="#' + nx.key + '">try lab ' + nx.n + ' <span aria-hidden="true">→</span></a>' : '')) +
        product({ k: 'labs', h: 'HackGrid: Practice Labs', media: courseMedia('labs'), t: 'lock_join_' + l.key }) + '</article>';
      startCarousel(courseMedia('labs'));
      return;
    }
    F.touch(l.key); ev('open_' + l.key);
    var L = l.L;
    if (!L) { main.innerHTML = '<p class="ap-body">That lab didn\'t load. Refresh the page and try again.</p>'; return; }
    var done = F.isDone(l.key);
    main.innerHTML = '<article class="ap-lesson ap-labv"><header class="ap-hd"><p class="ap-crumb">' + crumb + ' · Free</p><h1 class="ap-title">' + n + '. ' + esc(l.t) + '</h1></header>' +
      '<p class="ap-brief">' + esc(L.brief) + '</p>' +
      '<div class="fr-lab"><div class="fr-term" id="frTerm"></div>' +
      '<div class="fr-chips" aria-label="Command ideas"><span>new to this? try</span><button type="button" data-c="ls -l">ls -l</button><button type="button" data-c="help">help</button></div></div>' +
      '<div class="fr-hints"><button type="button" class="fr-hint-btn">I\'m stuck, give me a hint</button><ol class="fr-hint-list"></ol></div>' +
      '<div class="ap-after"' + (done ? '' : ' hidden') + '>' + (done ? '<p><b>' + CHECK + ' Solved.</b> ' + esc(WON[n]) + ' Want to run it again? Go for it.</p>' + labNext(n) : '') + '</div></article>';
    var mount = main.querySelector('#frTerm');
    var api = { state: {}, onSolve: function (flag) {
      if (HR.norm(flag) !== HR.norm(L.flag)) return;
      var first = F.mark(l.key);
      ev('solved_' + l.key, F.labs());
      paintRail(railKey); paintLabList(l.key);
      var after = main.querySelector('.ap-after'), lk = LABS[n];
      if (lk && !lk.free) {
        after.innerHTML = '<div class="ap-win"><p class="ap-win-k">' + CHECK + ' Lab ' + n + ' solved</p><p class="ap-win-t">' + esc(WON[n]) + '</p>' +
          '<p class="ap-win-s">Lab ' + lk.n + ', ' + esc(lk.t) + ', is next. It\'s for members, with the other ' + (LABS_TOTAL - lk.n) + '.</p>' +
          '<div class="ap-end-b"><a class="ap-join ap-join-sm ap-glow" data-t="win_join_' + l.key + '" href="' + JOIN + '">' + UNLOCK + '</a><a class="ap-btn" href="#' + lk.key + '">See Lab ' + lk.n + '</a></div></div>';
        if (first) ev('lockwin_' + lk.key, F.labs());
      } else after.innerHTML = '<p><b>' + CHECK + ' Solved.</b> ' + esc(WON[n]) + '</p>' + labNext(n);
      after.hidden = false;
      setTimeout(function () { after.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); }, 250);
    } };
    try { HR.envs.mount(L.env.type, mount, L, api); } catch (e) { mount.textContent = 'The lab didn\'t load. Refresh and try again.'; }
    var input = mount.querySelector('input');
    main.querySelectorAll('.fr-chips button').forEach(function (b) {
      b.addEventListener('click', function () {
        if (!input) return;
        input.value = b.getAttribute('data-c');
        input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
        input.focus({ preventScroll: true });
      });
    });
    var hb = main.querySelector('.fr-hint-btn'), hl = main.querySelector('.fr-hint-list'), hn = 0;
    hb.addEventListener('click', function () {
      if (hn >= L.hints.length) return;
      var li = document.createElement('li'); li.textContent = L.hints[hn]; hl.appendChild(li); hn++;
      ev('hint_' + l.key, hn);
      hb.textContent = hn >= L.hints.length ? 'That\'s every hint. You\'ve got this.' : 'Another hint';
      if (hn >= L.hints.length) hb.disabled = true;
    });
    main.querySelector('.fr-term').addEventListener('click', function () { if (input) input.focus({ preventScroll: true }); });
  }
  function labNext(n) {
    var nx = LABS.filter(function (x) { return x.free && !F.isDone(x.key) && x.n !== n; })[0];
    return nx ? '<p><a class="ap-btn" href="#' + nx.key + '">Up next, free: Lab ' + nx.n + ', ' + esc(nx.t) + ' <span aria-hidden="true">→</span></a></p>' : '<p><a class="ap-btn" href="#feh">Watch the best lessons of a course, free <span aria-hidden="true">→</span></a></p>';
  }

  /* ---------- render ---------- */
  var railKey = null;
  function render() {
    var r = parse(location.hash);
    if (r.v === 'course') { var fo = firstOpen(r.k); history.replaceState(null, '', '#' + fo.key); r = { v: 'lesson', k: r.k, ch: fo.ci, n: fo.li }; }
    if (r.v === 'lab' && location.hash !== '#lab-' + r.n) history.replaceState(null, '', '#lab-' + r.n);
    railKey = r.k; paintRail(r.k); scrollRailTo(r.k);
    if (r.v === 'start') showStart();
    else if (r.v === 'lesson') showLesson(r.k, r.ch, r.n);
    else if (r.v === 'locked') showLocked(r.k, r.ch, r.n);
    else if (r.v === 'lab') showLab(r.n);
    else showItem(r.k);
    main.scrollTop = 0;
    if (window.matchMedia('(max-width: 899px)').matches) window.scrollTo(0, 0);
    shown = location.hash.slice(1);
  }
  var shown = null;
  window.addEventListener('hashchange', function () {
    var h = location.hash.slice(1);
    if (/^join/.test(h)) return;              /* the checkout sheet's own history entry */
    if (shown !== null && h === shown) return; /* back from the checkout: keep the lesson as it was */
    render();
  });
  render();
})();
