/* The door of Hack Me (2026-12-31, creator: "as cool as possible ... it glitches and takes you directly to the game"). The welcome screen's hooded man (js/gate.js), now in 3D:
   1. he is worked out as a real solid body on a tiny picture, one point per character (shader ONE)
   2. every point becomes a character, and the slanted letters stand in front of him (shader TWO). All the tearing happens there, so he and the letters break together
   The click: everything tears, the camera flies into his hood, through a tunnel of code, and stops in the black where the game begins ("So you clicked it.").
   Same rules as the welcome screen: one red, everything in the middle, one obvious thing to click, nothing glows, no white flashes. No WebGL or reduced motion: a still picture, and the game opens at once.
   Local preview: ?still = the picture, ?cat = his other face, ?at=0.8 = the flight stopped at 0.8 s. */
(function () {
  'use strict';
  var d = document.getElementById('hmDoor'), b = document.getElementById('hmGo'), note = document.getElementById('hmNote'), manBox = d.querySelector('.dk-man'), tBox = d.querySelector('.dk-t'), cv = document.getElementById('hmMan');
  var DEV = /^(localhost|127\.0\.0\.1)$/.test(location.hostname), Q = new URLSearchParams(location.search), CALM = matchMedia('(prefers-reduced-motion: reduce)').matches || DEV && Q.has('still'), HM = window.HackMe, STOP = DEV && Q.has('at') ? +Q.get('at') : 0;
  if (HM) HM.preload();

  /* ---------- the letters, drawn with / and _ like CYBER FLOW ---------- */
  var A = { N: ['####', '#..#', '#..#', '#..#', '#..#'], O: ['####', '#..#', '#..#', '#..#', '####'], W: ['#...#', '#...#', '#.#.#', '#.#.#', '#####'], H: ['#..#', '#..#', '####', '#..#', '#..#'], A: ['####', '#..#', '####', '#..#', '#..#'], C: ['####', '#...', '#...', '#...', '####'], K: ['#..#', '#..#', '###.', '#..#', '#..#'], M: ['#####', '#.#.#', '#.#.#', '#...#', '#...#'], E: ['####', '#...', '###.', '#...', '####'] };
  var RED = '#e0393e', FILL = RED, LINE = '#ff8d89', tc = document.createElement('canvas'), tx = tc.getContext('2d'), T = null;
  function wide(t) { var w = 9; t.split('').forEach(function (k) { w += k === ' ' ? 9 : A[k][0].length * 3 + 3; }); return w - 3; }
  function letters(t, x, y, u) {
    var uh = u * 1.95, x0 = 0; tx.lineWidth = Math.max(1.3, u * .26);
    t.split('').forEach(function (k) { if (k === ' ') { x0 += 9; return; } var a = A[k], n = a[0].length, on = function (r, c) { return r >= 0 && r < 10 && c >= 0 && c < n && a[r >> 1][c] === '#'; }, r, c, i, X;
      tx.fillStyle = FILL; tx.beginPath(); for (r = 0; r < 10; r++) for (c = 0; c < n; c++) if (on(r, c)) { X = x + (x0 + 9 - r + c * 3) * u; var Y = y + r * uh; tx.moveTo(X + u, Y); tx.lineTo(X + u * 4 + .4, Y); tx.lineTo(X + u * 3 + .4, Y + uh + .4); tx.lineTo(X, Y + uh + .4); tx.closePath(); } tx.fill();
      tx.strokeStyle = LINE; tx.beginPath(); for (r = -1; r < 10; r++) for (c = 0; c <= n; c++) { X = x + (x0 + 9 - r + c * 3) * u; var y1 = y + r * uh;
        if (r >= 0 && on(r, c) !== on(r, c - 1)) { tx.moveTo(X + u * .06, y1 + uh * .95); tx.lineTo(X + u * .94, y1 + uh * .05); }
        if (c < n && on(r, c) !== on(r + 1, c)) for (i = 0; i < 3; i++) { tx.moveTo(X + (i + .07) * u, y1 + uh); tx.lineTo(X + (i + .93) * u, y1 + uh); } } tx.stroke(); x0 += n * 3 + 3; });
  }
  var W = 0, H = 0, dpr = 1;
  function title() {
    W = d.clientWidth; H = d.clientHeight; dpr = Math.min(2, window.devicePixelRatio || 1);
    var two = W < 700 && H > W, L = two ? ['NOW', 'HACK ME'] : ['NOW HACK ME'], big = wide(L[L.length - 1]), u = two ? Math.min(W * .88, 480, H * .5) / big : Math.min(W * .74, 1700, H * .19 / 19.5 * big) / big, h = u * 19.5, gap = h * .22, all = L.length * h + (L.length - 1) * gap;
    tBox.style.height = all + 4 + 'px'; var r = tBox.getBoundingClientRect(); tc.width = Math.round(W * dpr); tc.height = Math.round((all + 8) * dpr); tx.setTransform(dpr, 0, 0, dpr, 0, 0); tx.clearRect(0, 0, W, all + 8);
    L.forEach(function (l, i) { letters(l, (W - wide(l) * u) / 2 - u * .5, 3 + i * (h + gap), u); }); T = { y: r.top - 1, h: tc.height / dpr };
  }

  /* ---------- the two shaders ---------- */
  var VS = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
  var ONE = 'precision highp float;uniform vec2 R,C,L;uniform float S,Z,T,B,Cat,Tun,Cell;' +
    'mat2 r2(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}' +
    'float el(vec3 p,vec3 r){float k=length(p/r);return k*(k-1.)/max(length(p/(r*r)),1e-4);}' +
    'float mn(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*k*.25;}' +
    'float mx(float a,float b,float k){return -mn(-a,-b,k);}' +
    'float cap(vec3 p,vec3 a,vec3 b,float r){vec3 q=p-a,e=b-a;return length(q-e*clamp(dot(q,e)/dot(e,e),0.,1.))-r;}' +
    'vec3 hd(vec3 p){p.y+=.55;p.xz=r2(L.x)*p.xz;p.yz=r2(L.y)*p.yz;p.y-=.55;return p;}' +
    /* the hood: a drop with a soft point at the back, hollow, open in front, with a thick hem */
    'float hood(vec3 p){vec3 q=hd(p);float a=atan(q.x,q.z);q.x*=1.+(Cat>.5?0.:.34)*smoothstep(-.05,.95,q.y);if(Cat>.5)q.y*=1.22;' +
      'float o=mn(el(q-vec3(0.,.02,-.06),vec3(.66,.86,.7)),el(q-vec3(0.,.42,-.34),vec3(.36,.5,.5)),.3);o=mn(o,el(q-vec3(0.,-.62,-.05),vec3(.6,.42,.6)),.32);' +
      'float fo=sin(abs(a)*9.-q.y*6.+sin(q.y*4.)*1.2);o+=.03*fo*fo*fo*smoothstep(.62,.1,q.z)+.016*sin(q.y*15.+abs(q.x)*11.)*smoothstep(.1,-.5,q.y)*smoothstep(.5,.1,q.z);' +
      'float op=el(q-vec3(0.,-.1,.62),vec3(.44,.64,.74));float in_=el(q-vec3(0.,-.04,.02),vec3(.55,.72,.6));' +
      'float h=mx(o,-op,.09);h=mx(h,-in_,.04);' +
      'if(Cat>.5){vec3 e=vec3(abs(q.x)-.43,q.y-.82,q.z-.05+(q.y-.82)*.25);e.x-=.2*e.y;h=min(h,max(dot(vec2(abs(e.x),e.y),vec2(.86,.45))-.16,max(abs(e.z)-.07,-e.y-.4))*.7);}return h;}' +
    'float bd(vec3 p){p.y-=B*.018;p.xz=r2(L.x*.22)*p.xz;float ax=abs(p.x);' +
      'float s=cap(vec3(ax,p.yz),vec3(.2,-1.02,-.1),vec3(1.12,-1.42,-.1),.36);s=mn(s,el(p-vec3(0.,-2.1,-.06),vec3(1.25,1.25,.62)),.35);s=mn(s,cap(vec3(ax,p.yz),vec3(1.2,-1.5,-.08),vec3(1.42,-2.9,.1),.33),.22);' +
      'float fo=sin(ax*7.-p.y*8.+sin(p.y*3.+p.x)*1.6);s+=.045*fo*fo*fo*smoothstep(-.95,-1.3,p.y)+.012*sin(ax*19.+p.y*7.);s+=.05*smoothstep(.035,0.,abs(p.x))*step(0.,p.z);' +
      'float c=length(vec2(length(p.xz*vec2(1.,1.12)-vec2(0.,.06))-.47,(p.y+1.+.3*p.z)*.75))-.15;s=mn(s,c+.012*sin(atan(p.x,p.z)*8.+p.y*7.),.16);' +
      's=min(s,cap(vec3(ax,p.yz),vec3(.17,-1.08,.5),vec3(.2,-1.78+.05*sign(p.x),.6),.026));return s;}' +
    'float map(vec3 p){return mn(hood(p),bd(p),.1);}' +
    'float hs(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}' +
    'void main(){vec2 f=gl_FragCoord.xy,px=vec2(f.x,R.y-f.y)*vec2(1.,Cell);' +
      'if(Tun>0.){vec2 q=(px-C)/max(R.x,R.y*Cell);float r=length(q)+1e-3,a=atan(q.y,q.x)/6.2832;float z=.42/r+T*2.6;float ring=hs(vec2(floor(a*46.),floor(z*2.)));float l=step(.42,ring)*(.25+.75*ring)*smoothstep(.015,.34,r);gl_FragColor=vec4(l*Tun,.5,0.,1.);return;}' +
      'vec2 uv=(px-C)/S;uv.y=-uv.y;vec3 ro=vec3(0.,0.,Z),rd=normalize(vec3(uv,-6.));float t=max(0.,Z-1.6),h=1.;bool hit=false;' +
      'for(int i=0;i<64;i++){h=map(ro+rd*t);if(h<.004){hit=true;break;}t+=h*.82;if(t>Z+2.5)break;}' +
      'float l=0.,e=0.,k=.5;vec3 p=ro+rd*t;' +
      /* his eyes float in the dark, a little inside the opening */
      'vec3 o2=hd(ro),d2=hd(ro+rd)-o2;float te=(.3-o2.z)/d2.z;vec3 q=o2+d2*te;float eye=0.;if(te>0.&&(!hit||te<t+.02)){vec2 g=vec2(abs(q.x+L.x*.1)-.18,q.y-.02-L.y*.12);g.y-=g.x*.22*step(.03,E_);eye=Cat>.5?max(step(length(g*vec2(1.,1.25)),.1)*step(.02,abs(g.x)),step(.06,g.x)*step(g.x,.27)*step(min(abs(g.y+.27-g.x*.25),min(abs(g.y+.34),abs(g.y+.41+g.x*.25))),.014)):step(abs(g.x),.078)*step(abs(g.y),E_);}' +
      'if(hit){vec2 n=vec2(.004,0.);vec3 N=normalize(vec3(map(p+n.xyy)-map(p-n.xyy),map(p+n.yxy)-map(p-n.yxy),map(p+n.yyx)-map(p-n.yyx)));vec3 qh=hd(p);' +
        'bool in_=el(qh-vec3(0.,-.04,.02),vec3(.56,.73,.61))<0.&&hood(p)<.02;' +
        'float key=max(dot(N,normalize(vec3(-.65,.75,.7))),0.),rim=pow(1.-max(dot(N,-rd),0.),2.4),side=max(dot(N,normalize(vec3(.95,.15,-.1))),0.);' +
        'float ao=clamp(map(p+N*.16)/.16,0.,1.)*.6+.4;l=(.09+.95*key*key+.5*rim+.3*side)*(ao*ao);if(in_)l*=smoothstep(.15,.62,qh.z)*.55;k=.5+.5*N.x;e=1.;}' +
      'gl_FragColor=vec4(clamp(l,0.,1.),k,eye,e);}';
  var TWO = 'precision highp float;uniform sampler2D M,G,X;uniform vec2 R,N,P,TT;uniform vec3 K;uniform float D,T,In,Gl,Fade,Tz,Low,Bk;' +
    'float hs(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}' +
    'vec4 tl(vec2 p){p=(p-R*.5)/Tz+R*.5;vec2 u=vec2(p.x/R.x,(p.y-TT.x)/TT.y);if(u.x<0.||u.x>1.||u.y<0.||u.y>1.)return vec4(0.);return texture2D(X,u);}' +
    'void main(){vec2 p=vec2(gl_FragCoord.x,R.y*D-gl_FragCoord.y)/D;float tk=floor(T*12.);' +
      /* the tear: bands of rows jump sideways */
      'float band=floor(p.y/(P.y*(1.+floor(hs(vec2(tk,3.))*4.)))),n=hs(vec2(band,tk)),off=0.;if(n<Gl*.75){off=floor((hs(vec2(band,tk+9.))-.5)*Gl*34.)*P.x;}vec2 g=p;g.x+=off;' +
      'vec2 c=floor(g/P),in_=fract(g/P);vec4 m=texture2D(M,vec2((c.x+.5)/N.x,1.-(c.y+.5)/N.y));float r=hs(c),rt=hs(c+floor(T*12.)*.37);' +
      'float l=m.r;l*=mix(1.,(1.-.8*smoothstep(TT.x-P.y*3.,TT.x+P.y*2.,g.y))*smoothstep(Low,Low-TT.y*.5,g.y),Bk);float md=length((c+.5)*P-K.xy);' +
      /* he puts himself together from the middle outwards */
      'float w=In*1.9-length(((c+.5)*P-R*vec2(.5,.36))/R.y)*.8-r*.5;float on=step(0.,w),fr=on*step(w,.16);' +
      'float a=l*on,id=0.;' +
      'if(l>.025){float q=clamp(pow(l,.8)+(r-.5)*.1,0.,.999);id=1.+floor(q*11.);if(l>.2&&l<.62&&r<.5)id=m.g<.4?13.:m.g>.6?12.:id;}' +
      'float near=K.z*smoothstep(P.y*9.,0.,md);if(near>.02&&rt<near*.75){id=12.+floor(rt*37.*4.)-floor(floor(rt*37.*4.)/12.)*12.;a=max(a,near*.42);}' +
      'if(fr>.5&&l>.02||(rt<Gl*.3&&l>.02)){id=12.+floor(rt*11.99);a=max(a,.7)*on;}' +
      'vec3 col=mix(vec3(.45,.12,.13),vec3(.93,.25,.27),smoothstep(0.,.62,a));col=mix(col,vec3(1.,.63,.61),smoothstep(.72,1.,a)*.85);' +
      'if(m.b>.5&&In>.75){id=24.;col=vec3(.94,.93,.918);a=1.;}' +
      'float s=texture2D(G,vec2((id+in_.x)/25.,in_.y)).a*step(.5,id)*step(.02,a);vec3 o=mix(vec3(.0667),col,s);' +
      'if(n<Gl*.12&&off!=0.&&l>.05)o=mix(vec3(.88,.224,.243),vec3(.0667),s);' +
      'vec4 t=tl(g);float tw=In*2.4-.55-abs(g.x/R.x-.5)*1.3-hs(floor(g/P*vec2(1.,1.))+4.)*.35;if(tw<0.)t*=0.;else if(tw<.12&&t.a>.1){t.rgb=mix(vec3(.0667),vec3(.94,.6,.58),texture2D(G,vec2((12.+floor(rt*11.99)+in_.x)/25.,in_.y)).a);}' +
      'o=mix(o,t.rgb/max(t.a,.001),t.a);if(Gl>.05&&off!=0.){vec4 t2=tl(g-vec2(off*.6,0.));o=mix(o,vec3(.94,.93,.918),t2.a*.0+step(.5,t2.r)*.5*(1.-t.a));}' +
      'gl_FragColor=vec4(o*(1.-Fade),1.);}';
  ONE = ONE.replace('uniform float S', 'uniform float E_,S');

  var gl = null, P1, P2, U1 = {}, U2 = {}, fb, mt, at, xt, nx = 0, ny = 0, cw = 8, ch = 14, mult = 1, SIGN = ' .\'`:-~+=*x#/\\_|<>$%&@?{\u25a0';
  function prog(fs, u) { var p = gl.createProgram(); [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, fs]].forEach(function (s) { var o = gl.createShader(s[0]); gl.shaderSource(o, s[1]); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(o)); gl.attachShader(p, o); }); gl.bindAttribLocation(p, 0, 'p'); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw Error('link'); for (var i = 0, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i < n; i++) { var q = gl.getActiveUniform(p, i).name; u[q] = gl.getUniformLocation(p, q); } return p; }
  function tex(f) { var t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); [[gl.TEXTURE_MIN_FILTER, f], [gl.TEXTURE_MAG_FILTER, f], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]].forEach(function (x) { gl.texParameteri(gl.TEXTURE_2D, x[0], x[1]); }); return t; }
  function atlas() {
    var c = document.createElement('canvas'), x = c.getContext('2d'), w = Math.ceil(cw * mult * dpr), h = Math.ceil(ch * mult * dpr); c.width = w * 25; c.height = h; x.font = '700 ' + h * .86 + 'px "JetBrains Mono",ui-monospace,Consolas,monospace'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#fff';
    SIGN.split('').forEach(function (s, i) { if (i === 24) { x.fillRect(i * w + w * .1, h * .22, w * .8, h * .56); return; } x.save(); x.beginPath(); x.rect(i * w, 0, w, h); x.clip(); x.fillText(s, (i + .5) * w, h * .53); x.restore(); });
    gl.bindTexture(gl.TEXTURE_2D, at); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c);
  }
  function grid(m) { mult = m; nx = Math.ceil(W / (cw * m)); ny = Math.ceil(H / (ch * m)); gl.bindTexture(gl.TEXTURE_2D, mt); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, nx, ny, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); atlas(); }
  var man = { x: 0, y: 0, s: 0 };
  function size() {
    title(); if (!gl) return; cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); cw = W < 700 ? 4 : Math.max(5, Math.min(9, W / 280)); ch = cw * 1.72;
    var r = manBox.getBoundingClientRect(), room = T.y - r.top; man.s = Math.min(room / 2.02, W * (W < 700 ? .47 : .36)); man.x = W / 2; man.y = r.top + man.s * 1.0 + Math.max(0, room - man.s * 2.02) * .6; grid(1);
    gl.bindTexture(gl.TEXTURE_2D, xt); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, tc);
  }
  function still() { d.classList.add('still'); cv.remove(); title(); tc.style.cssText = 'height:' + T.h + 'px'; tBox.style.position = 'relative'; tBox.style.margin = '0 -20px'; tBox.appendChild(tc); }
  try {
    if (CALM) throw 0; gl = cv.getContext('webgl', { alpha: false, antialias: false, powerPreference: 'high-performance', preserveDrawingBuffer: DEV }); if (!gl) throw 0; P1 = prog(ONE, U1); P2 = prog(TWO, U2);
    var q = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, q); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    mt = tex(gl.NEAREST); at = tex(gl.LINEAR); xt = tex(gl.LINEAR); fb = gl.createFramebuffer(); size(); gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, mt, 0);
  } catch (e) { if (e && DEV) console.error(e); gl = null; still(); }
  addEventListener('resize', function () { if (!going) size(); }); try { document.fonts.ready.then(function () { if (!going) size(); }); } catch (e) {}

  /* ---------- he is alive ---------- */
  var t0 = performance.now(), mouse = null, look = { x: 0, y: 0 }, lid = 1, blink = 2400, near = 0, hover = 0, torn = { at: 4200, n: 0 }, going = 0, last = 0, dead = false, cat = DEV && Q.has('cat');
  d.addEventListener('pointermove', function (e) { mouse = { x: e.clientX, y: e.clientY, t: performance.now(), touch: e.pointerType === 'touch' }; }); document.documentElement.addEventListener('mouseleave', function () { mouse = null; });
  function ease(k) { k = Math.max(0, Math.min(1, k)); return k * k * (3 - 2 * k); }
  function draw(now) {
    var age = now - t0, s = going ? (STOP || (now - going) / 1000) : 0, gx = 0, gy = 0, G = 0, z = 6, tun = 0, fade = 0, tz = 1, m = 1, isCat = cat;
    if (mouse && now - mouse.t < 3000) { gx = Math.max(-1, Math.min(1, (mouse.x - man.x) / (W * .42))); gy = Math.max(-.7, Math.min(1, (mouse.y - man.y) / (H * .6))); } else { var k = age % 9000; gx = k < 2600 ? 0 : k < 4600 ? -.62 : k < 6800 ? .62 : 0; gy = k < 2600 || k > 6800 ? .45 : .15; }
    if (hover) gy = .75; if (going) gx = gy = 0; var sp = going ? .35 : .11; look.x += (gx - look.x) * sp; look.y += (gy - look.y) * sp;
    if (age > blink) { if (age > blink + 130) blink = age + 1700 + Math.random() * 3600; else lid = .5; } else lid += (1 - lid) * .5;
    near += ((mouse && !mouse.touch && !going && now - mouse.t < 700 ? 1 : 0) - near) * .16;
    /* a small tear now and then. Every third time you see who he really is */
    if (!going && age > torn.at) { G = .55; if (torn.n % 3 === 1 && age > torn.at + 60) isCat = true; if (age > torn.at + (torn.n % 3 === 1 ? 420 : 200)) { torn.n++; torn.at = age + 2600 + Math.random() * 2800; } }
    if (hover && !going) G = Math.max(G, .16);
    if (going) { G = s < .5 ? .5 + s : s < 1.12 ? .85 - (s - .5) * .8 : s < 1.62 ? .25 : 1; var dive = Math.pow(ease((s - .3) / .82), 1.7); z = 6 - 5.85 * dive; tz = 1 + 9 * Math.pow(ease((s - .26) / .6), 2); lid = 1.7; if (s > 1.12) { tun = Math.min(1, (s - 1.12) / .12); m = 1; } if (s > .52) m = 2; if (s > .86) m = 3; if (s > 1.12) m = 2; if (s > 1.36) m = 3; if (s > 1.62) fade = Math.min(1, (s - 1.62) / .16); }
    if (m !== mult) grid(m); var c = ease((s - .3) / .5), cx = man.x, cy = man.y + (H / 2 - man.y) * c + (isCat ? man.s * .12 : 0);
    gl.useProgram(P1); gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.viewport(0, 0, nx, ny); var CW = cw * mult, CH = ch * mult;
    gl.uniform2f(U1.R, nx, ny); gl.uniform1f(U1.Cell, CH / CW); gl.uniform2f(U1.C, going ? cx / CW : Math.round(cx / CW), cy / CW); gl.uniform1f(U1.S, man.s / CW); gl.uniform1f(U1.Z, z); gl.uniform1f(U1.T, age / 1000); gl.uniform1f(U1.B, Math.sin(age / 1050)); gl.uniform1f(U1.Cat, isCat ? 1 : 0); gl.uniform1f(U1.Tun, tun); gl.uniform1f(U1.E_, .042 * lid); gl.uniform2f(U1.L, look.x * .52, look.y * .24 + Math.sin(age / 1050) * .008); gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.useProgram(P2); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, cv.width, cv.height); [mt, at, xt].forEach(function (t, i) { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t); }); gl.activeTexture(gl.TEXTURE0);
    gl.uniform1i(U2.M, 0); gl.uniform1i(U2.G, 1); gl.uniform1i(U2.X, 2); gl.uniform2f(U2.R, W, H); gl.uniform2f(U2.N, nx, ny); gl.uniform2f(U2.P, CW, CH); gl.uniform2f(U2.TT, T.y, T.h); gl.uniform3f(U2.K, mouse ? mouse.x : -999, mouse ? mouse.y : -999, near); gl.uniform1f(U2.D, dpr); gl.uniform1f(U2.T, age / 1000 % 600); gl.uniform1f(U2.In, Math.min(1, age / 1300)); gl.uniform1f(U2.Gl, G); gl.uniform1f(U2.Fade, fade); gl.uniform1f(U2.Tz, tz); gl.uniform1f(U2.Low, T.y + T.h * 1.15); gl.uniform1f(U2.Bk, 1 - c); gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  if (gl) { cv.addEventListener('webglcontextlost', function (e) { e.preventDefault(); if (!going) location.reload(); }); requestAnimationFrame(function fr(t) { if (dead) return; requestAnimationFrame(fr); if (!going && t - last < 30) return; last = t; draw(performance.now()); }); }

  /* ---------- in ---------- */
  function play() {
    if (dead) return; dead = true; d.classList.add('black'); document.documentElement.style.background = document.body.style.background = '#000'; HM.start({ onLeave: function () { location.href = '../'; } });
    setTimeout(function () { if (gl) { var x = gl.getExtension('WEBGL_lose_context'); if (x) x.loseContext(); } d.hidden = true; }, 600);
  }
  function enter() {
    if (going || dead) return; if (!HM) { location.reload(); return; } going = performance.now(); HM.unlock(); clearTimeout(tm); d.classList.add('go'); HM.load('l01'); if (window.pulse) try { window.pulse('hack', 'hm_door'); } catch (e) {}
    if (!gl) return setTimeout(play, 60); HM.fx('glitch', .75); [[330, 'glitch2', .7], [470, 'in', .95], [1610, 'down', .55]].forEach(function (x) { setTimeout(function () { if (!STOP) HM.fx(x[1], x[2]); }, x[0]); }); if (!STOP) setTimeout(play, 1790);
  }
  d.addEventListener('click', function (e) { if (!(e.target.closest && e.target.closest('a'))) enter(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Enter' && !e.repeat && !going && !(HM && HM.state) && document.activeElement !== b && !/^(A|INPUT|BUTTON)$/.test(document.activeElement.tagName)) { e.preventDefault(); enter(); } });
  addEventListener('pageshow', function (e) { if (e.persisted && dead && !(HM && HM.state)) location.reload(); });

  /* ---------- the door talks back, and Nmap gets impatient ---------- */
  var base = note.textContent, tm = 0; function say(x, ms) { clearTimeout(tm); if (going) return; note.textContent = x; if (ms) tm = setTimeout(function () { note.textContent = base; }, ms); }
  b.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') { hover = 1; say('Please don\'t. My whole life is on there.'); } });
  b.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse') { hover = 0; say('That\'s what I thought.', 2400); } });
  [9000, 28000].forEach(function (ms) { setTimeout(function () { if (going || CALM || !window.World || !World.cat) return; World.cat(d, b, { stay: 3200, tap: function () { b.classList.add('tap'); setTimeout(function () { b.classList.remove('tap'); }, 170); say('He wants you to do it.', 3600); } }); }, ms); });
  if (DEV) window.door = { at: function (s) { STOP = s; going = going || performance.now(); }, enter: enter };
})();
