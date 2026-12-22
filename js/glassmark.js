/* ============================================================
   The CyberFlow mark in thick glass (hero option D, 2026-12-22, PREVIEW).
   No library: one small WebGL shader ray-marches the four arcs of the logo as rounded glass bars,
   refracts through them, and lights them with a yellow and a red softbox, so the edges go yellow to red.
   window.cfGlassMark(canvas) -> { draw(tiltX, tiltY, bob), size() } or null when WebGL is missing.
   Pure in-page JS: nothing here loads or connects to anything.
   ============================================================ */
(function () {
  var VS = 'attribute vec2 p; varying vec2 uv; void main(){ uv = p; gl_Position = vec4(p, 0., 1.); }';
  var FS = [
    'precision highp float;',
    'varying vec2 uv; uniform vec2 res; uniform mat3 R; uniform float bob, ext, px, aa;',
    'const float HW = 10., HD = 9., RR = 5.5; const vec3 BOX = vec3(130., 130., 11.);',     /* half width, half depth and rounding of each glass bar */
    'float arcD(vec2 q, float r){',                  /* distance to one arc of the mark: a straight run on the left, a half circle on the right */
    '  q.x += 1.;',
    '  if (q.x >= 0.) return abs(length(q) - r);',
    '  float ex = -116.;',
    '  if (q.x >= ex) return abs(abs(q.y) - r);',
    '  return length(vec2(q.x - ex, abs(q.y) - r));',
    '}',
    'float bar(float d, float z){ vec2 v = abs(vec2(d, z)) - vec2(HW, HD) + RR; return length(max(v, 0.)) + min(max(v.x, v.y), 0.) - RR; }',
    'float sdf(vec3 p){',
    '  float d = bar(arcD(p.xy, 117.), p.z);',
    '  d = min(d, bar(arcD(p.xy, 85.), p.z));',
    '  d = min(d, bar(arcD(p.xy, 53.), p.z));',
    '  d = min(d, bar(arcD(p.xy, 21.), p.z));',
    '  return d;',
    '}',
    'vec3 nrm(vec3 p){ vec2 e = vec2(.35, 0.); return normalize(vec3(sdf(p+e.xyy)-sdf(p-e.xyy), sdf(p+e.yxy)-sdf(p-e.yxy), sdf(p+e.yyx)-sdf(p-e.yyx))); }',
    'vec3 env(vec3 d){',                             /* a dark studio: a warm glow behind the mark (yellow left, red right, like the logo), a soft key light up left, a fill up right, a thin strip above */
    '  vec3 c = vec3(.016, .015, .02);',
    '  c += vec3(1., .95, .88) * .3 * pow(max(dot(d, normalize(vec3(-.6, .64, .48))), 0.), 3.);',
    '  c += vec3(1., .95, .88) * 2.2 * pow(max(dot(d, normalize(vec3(-.6, .64, .48))), 0.), 20.);',
    '  c += vec3(1., .9, .9) * 1.1 * pow(max(dot(d, normalize(vec3(.66, .5, .5))), 0.), 20.);',
    '  c += vec3(1.) * 1.2 * smoothstep(.92, .995, dot(normalize(vec3(d.x * .25, d.y, d.z)), normalize(vec3(0., .94, .34))));',
    '  c += vec3(.35, .08, .07) * .25 * smoothstep(0., -.9, d.y);',
    '  float k = -d.z; c += mix(vec3(1., .8, .3), vec3(.95, .16, .26), smoothstep(-.45, .45, d.x - d.y * .4)) * .85 * exp(-pow((k - .62) / .13, 2.)) * step(0., k);',   /* a ring of light behind: lights the glass edges yellow to red */
    '  return c;',
    '}',
    'vec4 shade(vec2 uv){',
    '  vec3 ro = vec3(0., 0., 1000.), rd = normalize(vec3(uv * ext, -1000.));',
    '  ro.y -= bob;',
    '  vec3 o = ro * R, v = rd * R;',                /* into the mark\'s own space (R is a rotation, so R^T = transpose) */
    '  vec3 iv = 1. / v, t1 = (-BOX - o) * iv, t2 = (BOX - o) * iv, tn = min(t1, t2), tf = max(t1, t2);',
    '  float t0 = max(max(tn.x, tn.y), tn.z), tE = min(min(tf.x, tf.y), tf.z);',
    '  if (t0 > tE) return vec4(0.);',
    '  float t = t0, d = 0., md = 1e9; bool hit = false;',
    '  for (int i = 0; i < 96; i++) { d = sdf(o + v * t); md = min(md, d); if (d < .12) { hit = true; break; } t += d; if (t > tE) break; }',
    '  if (!hit) return vec4(0.);',
    '  vec3 p = o + v * t, n = nrm(p);',
    '  float cv = max(dot(n, -v), 0.), F = .07 + .93 * pow(1. - cv, 4.);',
    '  vec3 irid = mix(vec3(1., .86, .45), vec3(.9, .13, .22), smoothstep(.15, .95, 1. - cv));',
    '  vec3 refl = env(R * reflect(v, n));',
    /* through the glass: refract in, walk to the far side, refract out */
    '  vec3 vi = refract(v, n, 1. / 1.5), q = p - n * .6; float L = 0.;',
    '  for (int i = 0; i < 40; i++) { float e = -sdf(q); if (e < .1) break; q += vi * max(e, .25); L += max(e, .25); }',
    '  vec3 n2 = -nrm(q), vo = refract(vi, n2, 1.5); if (dot(vo, vo) < .01) vo = reflect(vi, n2);',
    '  vec3 wo = R * vo, brand = mix(vec3(1., .74, .2), vec3(.93, .14, .25), smoothstep(-95., 105., p.x - p.y * .35));',
    '  vec3 trans = (env(wo) + brand * .09 * smoothstep(-.05, -1., wo.z)) * exp(-L * vec3(.002, .004, .006)) * .75;',
    '  vec3 glow = vec3(1., .6, .28) * .045 * smoothstep(4., 30., L);',   /* soft light living inside the glass */
    '  vec3 col = trans * (1. - F) + refl * F * mix(vec3(1.), irid, .45) * 1.8 + irid * pow(1. - cv, 3.) * .75 + glow;',
    '  float a = clamp(.16 + dot(col, vec3(.3, .5, .2)) * .9, 0., .92);',
    '  return vec4(col, a);',
    '}',
    'void main(){',
    '  if (aa < .5) { gl_FragColor = shade(uv); return; }',
    '  vec2 o = vec2(.5, .25) / res;',   /* two samples on a rotated grid: smooths the thin bright edges */
    '  gl_FragColor = .5 * (shade(uv + o) + shade(uv - o));',
    '}'
  ].join('\n');

  window.cfGlassMark = function (cv) {
    var gl = cv.getContext('webgl', { premultipliedAlpha: true, alpha: true, antialias: false, powerPreference: 'low-power' });
    if (!gl) return null;
    function sh(type, src) { var s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return gl.getShaderParameter(s, gl.COMPILE_STATUS) ? s : null; }
    var vs = sh(gl.VERTEX_SHADER, VS), fs = sh(gl.FRAGMENT_SHADER, FS); if (!vs || !fs) return null;
    var pr = gl.createProgram(); gl.attachShader(pr, vs); gl.attachShader(pr, fs); gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return null;
    gl.useProgram(pr);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    var ap = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(ap); gl.vertexAttribPointer(ap, 2, gl.FLOAT, false, 0, 0);
    var U = {}; ['res', 'R', 'bob', 'ext', 'px', 'aa'].forEach(function (k) { U[k] = gl.getUniformLocation(pr, k); });
    var EXT = 186, dpr = 1, q = 1, vis = 1, aa = 1;
    function size() {
      var small = cv.clientWidth < 400; dpr = Math.max(Math.min(window.devicePixelRatio || 1, small ? 2 : 1.5), small ? 1 : 1.34) * q;
      var w = Math.round(cv.clientWidth * dpr), h = Math.round(cv.clientHeight * dpr);
      if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
      gl.viewport(0, 0, cv.width, cv.height);
      gl.enable(gl.SCISSOR_TEST); clip(vis);
      gl.uniform2f(U.res, cv.width, cv.height); gl.uniform1f(U.ext, EXT); gl.uniform1f(U.aa, aa); gl.uniform1f(U.px, 2 * EXT / cv.width);
    }
    function rot(ax, ay, az) {   /* column-major R = Rz * Ry * Rx, in radians */
      var cx = Math.cos(ax), sx = Math.sin(ax), cy = Math.cos(ay), sy = Math.sin(ay), cz = Math.cos(az), sz = Math.sin(az);
      var m = [cy, 0, -sy, sy * sx, cx, cy * sx, sy * cx, -sx, cy * cx];            /* Ry * Rx, column-major */
      var r = [];
      for (var c = 0; c < 3; c++) { var a = m[c * 3], b = m[c * 3 + 1]; r.push(cz * a - sz * b, sz * a + cz * b, m[c * 3 + 2]); }
      return r;
    }
    function clip(f) { vis = Math.max(0, Math.min(1, f)); var h = Math.ceil(cv.height * vis); gl.scissor(0, cv.height - h, cv.width, h); }
    size();
    return {
      size: size, clip: clip,
      /* drop the resolution a step if the machine struggles */
      lower: function () { if (aa) { aa = 0; size(); return true; } if (q > .6) { q = Math.round(q * 75) / 100; size(); return true; } return false; },
      /* tiltX > 0 turns the face down, tiltY > 0 turns it right (degrees); bob in CSS px */
      draw: function (tiltX, tiltY, bob) {
        var D = Math.PI / 180;
        gl.uniformMatrix3fv(U.R, false, new Float32Array(rot((-17 + tiltX) * D, (-15 + tiltY) * D, -6 * D)));
        gl.uniform1f(U.bob, bob * EXT * 2 / cv.clientWidth);
        if (vis > 0) { gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); }
      }
    };
  };
})();
