/* ErrorOS Aurora sign-in: a full-screen sign-in drawn as a northern-lights night (original art, all procedural).
   - Sky: a WebGL fragment shader (aurora curtains made of vertical rays, stars, two ranges of snowy peaks and a
     rippling lake that mirrors them), rendered at a reduced internal size and scaled up by CSS. Without WebGL, or
     with Smooth graphics (html.perf-lite), a static canvas-2D painting is used and the moods are CSS tints.
   - Moods eased on uniforms: idle (green/teal), typing (violet + a soft pulse per key), wrong password (a short
     red/orange storm + card shake), right password (an "aurora flood" of many colours, the card bursts into
     glowing particles, then "Welcome to the sky, <name>").
   - Password: if a sign-in password is set (SHA-256 hex in localStorage deskera.signinPass), only it is right;
     otherwise any non-empty password signs in. The plain password is never stored.
   - One requestAnimationFrame loop, paused while the tab is hidden, stopped and GL freed when the overlay closes.
   - Reduced motion / body.no-motion: one static frame per mood, no shake, no particles, quick fades.
   API: window.ErrorOSAurora = { open(opts) -> Promise (resolves when signed in), close(), isOpen(), focus(), frames } */
(() => {
  if (window.ErrorOSAurora) return;
  const doc = document;
  const AVATAR = '<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="24" r="11"/><path d="M11 56c2-11 10.5-17 21-17s19 6 21 17"/></svg>';
  const EYE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/><circle cx="12" cy="12" r="3" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>';
  const EYE_OFF = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 3l18 18M10.6 6.1A9.6 9.6 0 0 1 12 6c6 0 9.5 6 9.5 6a17 17 0 0 1-2.9 3.6M6.4 7.6C3.9 9.3 2.5 12 2.5 12S6 18.5 12 18.5c1.6 0 3-.4 4.2-1M9.9 10a3 3 0 0 0 4.1 4.1" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>';

  const readLS = (k, d) => { try { const v = localStorage.getItem(k); if (v == null) return d; try { return JSON.parse(v); } catch { return v; } } catch { return d; } };
  const calm = () => doc.body.classList.contains('no-motion') || matchMedia('(prefers-reduced-motion: reduce)').matches;
  const lite = () => doc.documentElement.classList.contains('perf-lite');
  const sfx = n => { try { const S = window.ErrorOSSfx; if (S && (!S.names || S.names.includes(n))) S.play(n); } catch { /* sound is optional */ } };
  const userName = () => { const A = window.ErrorOS; const n = A && A.store ? A.store.get('userName', 'User') : readLS('deskera.userName', 'User'); return String(n || 'User').trim().slice(0, 40) || 'User'; };
  const storedHash = () => { const v = readLS('deskera.signinPass', ''); return typeof v === 'string' && /^[0-9a-f]{64}$/.test(v) ? v : ''; };
  async function sha256hex(s) { const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)); return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join(''); }
  async function check(pw) {
    if (!pw) return storedHash() ? { ok: false, msg: 'Enter your password' } : { ok: true };
    const want = storedHash();
    if (!want) return { ok: true }; // no password set
    if (!canHash()) return { ok: true, note: NOCHECK }; // a hash can only be made on secure pages: open, but say so
    return (await sha256hex(pw)) === want ? { ok: true } : { ok: false, msg: 'That password is not right' };
  }
  const canHash = () => !!(window.crypto && crypto.subtle);
  const NOCHECK = 'This page cannot check your password (it is not a secure page), so any password opens it.';
  const mk = (tag, cls, html) => { const e = doc.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };

  /* ------------------------------------------------------------------ the sky shader */
  const VS = 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
  const FS = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform vec2 uRes; uniform float uT, uHue, uStorm, uFlood, uPulse, uH, uL3;
float h11(float n){ return fract(sin(n*91.3458)*47453.5453); }
float h21(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7)))*43758.5453); }
float n11(float x){ float i=floor(x); float f=fract(x); f=f*f*(3.-2.*f); return mix(h11(i),h11(i+1.),f); }
float n21(vec2 p){ vec2 i=floor(p); vec2 f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(h21(i),h21(i+vec2(1.,0.)),f.x), mix(h21(i+vec2(0.,1.)),h21(i+vec2(1.,1.)),f.x), f.y); }
float fbm(float x){ float v=0.; float a=.5; for(int i=0;i<4;i++){ v+=a*n11(x); x=x*2.07+13.7; a*=.5; } return v; }
float ridge(float x){ float v=0.; float a=.5; for(int i=0;i<4;i++){ float n=1.-abs(n11(x)*2.-1.); v+=a*n*n; x=x*2.13+7.31; a*=.45; } return v; }
// a range of tent-shaped peaks (f per unit, seed s), taller towards the sides so the card sits in a valley.
// Returns (height, peak x, peak height)
vec3 peaks(float x, float f, float s, float lo, float hi, float hw){
  float c = floor(x*f); vec3 b = vec3(-1., 0., 0.);
  for (int k=-1;k<=1;k++){
    float j = c + float(k);
    float px = (j + .2 + .6*h11(j*1.31 + s))/f;
    float ph = mix(lo, hi, pow(h11(j*7.17 + s*3.1), 1.2)) * (.5 + .6*smoothstep(hw*.08, hw, abs(px)));
    float sl = mix(.55, 1.2, h11(j*3.77 + s));
    float y = ph - abs(x - px)*sl*(x < px ? 1. : mix(.8, 1.4, h11(j*5.9 + s)));
    if (y > b.x) b = vec3(y, px, ph);
  }
  b.x += (ridge(x*f*3.2 + s) - .32)*hi*.17;
  return b;
}
vec3 hsv(float h){ return clamp(abs(mod(h*6.+vec3(0.,4.,2.),6.)-3.)-1.,0.,1.); }
vec3 auroraCol(float hg, float x){
  vec3 lo = mix(vec3(.10,1.,.52), vec3(.60,.34,1.), uHue);
  vec3 mi = mix(vec3(.04,.78,.80), vec3(.82,.36,1.), uHue);
  vec3 hi = mix(vec3(.42,.22,1.), vec3(1.,.38,.72), uHue);
  lo = mix(lo, vec3(1.,.30,.08), uStorm); mi = mix(mi, vec3(1.,.55,.12), uStorm); hi = mix(hi, vec3(1.,.12,.28), uStorm);
  vec3 c = hg < .5 ? mix(lo, mi, hg*2.) : mix(mi, hi, hg*2.-1.);
  vec3 rb = hsv(fract(x*.085 + uT*.04 + hg*.3))*.9 + .22;
  return mix(c, rb, uFlood);
}
vec3 sky(vec2 q){
  float t = uT; float above = q.y - uH;
  vec3 col = mix(vec3(.025,.075,.115), vec3(.008,.012,.04), smoothstep(0., .5, above));
  col = mix(col, vec3(.02,.012,.05), smoothstep(.45, 1., above));
  vec2 sp = q*120.; vec2 id = floor(sp); float r = h21(id);
  vec2 o = vec2(h21(id+1.7), h21(id+9.2))-.5;
  float s = smoothstep(.1, 0., length(fract(sp)-.5-o*.6)) * step(.972, r) * (.55+.45*sin(t*1.7+r*90.));
  vec2 sp2 = q*42.; vec2 id2 = floor(sp2); float r2 = h21(id2+31.);
  float s2 = smoothstep(.075, 0., length(fract(sp2)-.5-(vec2(h21(id2+4.),h21(id2+8.))-.5)*.6)) * step(.982, r2);
  col += vec3(.82,.9,1.)*(s*.75 + s2*1.2) * smoothstep(.02, .2, above);
  vec3 au = vec3(0.);
  for (int i=0;i<3;i++){
    float fi = float(i);
    // the faint third layer can be faded out (and then skipped) on slow GPUs
    float wl = i == 2 ? uL3 : 1.;
    if (wl < .01) break;
    float x = q.x*(.7+fi*.25) + fi*5.3;
    float wv = fbm(x*1.1 + t*.03*(1.+fi*.4) + fi*2.) - .5;
    float base = uH + .1 + fi*.06 + wv*.3 - uFlood*.1;
    float d = q.y - base;
    float lower = d > 0. ? 1. : exp(d*(55. - fi*15.));
    float ht = .26 + fi*.08 + uFlood*.5 + uStorm*.08;
    float fade = exp(-max(d,0.)/ht);
    float edge = exp(-abs(d)*(d > 0. ? 14. : 60.));
    float rx = x*38. + wv*70.;
    float r1 = n11(rx + t*(.4+uStorm*2.6));
    float r2 = n11(rx*2.6 - t*(.6+uStorm*3.) + 40.);
    float rays = pow(r1*.6 + r2*.4, 2.5)*2.9 + .05;
    float band = .2 + .8*smoothstep(.25, .65, n11(x*.6 + fi*7. + t*.025));
    band = mix(band, 1., uFlood);
    float I = (lower*fade + edge*1.5)*rays*band*(1.-fi*.25)*wl;
    au += auroraCol(clamp(d/(ht*.95), 0., 1.), q.x*1.7 + fi*3.)*I;
  }
  au *= (1. + uPulse*.8 + uStorm*.9 + uFlood*.6) * 1.1;
  col += auroraCol(.05, q.x)*.13*exp(-max(above,0.)*7.)*(1.+uFlood*1.4+uStorm);
  col += au;
  col += uFlood*vec3(1.,.96,.92)*.08*exp(-max(above,0.)*5.);
  return col;
}
// one mountain range: snowy upper slopes with couloirs radiating from each summit, lit from the left
vec4 mrange(vec2 q, float base, float f, float s, float lo, float hi, float k, vec3 body, vec3 snowC, float aa, float hw){
  vec3 pk = peaks(q.x, f, s, lo, hi, hw);
  float dd = uH + base + pk.x - q.y;
  if (dd < -aa) return vec4(0.);
  float dyp = max(uH + base + pk.z - q.y, 0.);
  float dx = q.x - pk.y + (n11(dyp*f*9. + s) - .5)*dyp*.9;
  float u = dx/(dyp + .012);
  float coul = n11(u*4. + s)*.55 + n11(u*11. + s*2.)*.3 + n11(q.x*f*40. + dd*f*25.)*.15;
  float lit = mix(1., .2, smoothstep(-aa*1.5, aa*1.5, dx));
  lit = mix(lit, .72, smoothstep(.6, .85, coul)*.6);
  float snow = clamp(exp(-dyp*k*(.45 + coul*.9))*1.35 - .12, 0., 1.);
  vec3 c = mix(body, snowC*(.14 + .86*lit), snow);
  c += snowC*.16*exp(-dd*k*8.)*(.3 + lit);
  return vec4(c, smoothstep(-aa, aa, dd));
}
vec3 scene(vec2 q){
  vec3 col = sky(q);
  vec3 tint = auroraCol(.12, q.x);
  float glow = 1. + uFlood*1.4 + uStorm*.7 + uPulse*.3;
  float aa = 1.4/uRes.y;
  // portrait screens: squeeze the ranges so a few peaks still frame the card
  float ms = sqrt(max(1., 1.1*uRes.y/uRes.x)), hw = min(.8, .5*ms*uRes.x/uRes.y);
  vec2 qm = vec2(q.x*ms, q.y);
  vec3 haze = vec3(.045,.085,.13) + tint*.05*glow;
  vec4 m = mrange(qm, .0, 2.3, 3.7, .12, .3, 5., haze, vec3(.42,.5,.62) + tint*.25*glow, aa, hw);
  m.rgb = mix(m.rgb, col*.7 + vec3(.03,.05,.08), .32);
  col = mix(col, m.rgb, m.a);
  m = mrange(qm, -.006, 2.1, 9.2, .05, .23, 7., vec3(.02,.032,.055) + tint*.02*glow, vec3(.7,.77,.88) + tint*.3*glow, aa, hw);
  col = mix(col, m.rgb, m.a);
  m = mrange(qm, -.012, 3.9, 21.5, .015, .085, 16., vec3(.006,.01,.018), vec3(.46,.54,.66) + tint*.28*glow, aa, hw);
  col = mix(col, m.rgb, m.a);
  return col;
}
void main(){
  vec2 p = gl_FragCoord.xy / uRes;
  vec2 q = vec2((p.x-.5)*uRes.x/uRes.y, p.y);
  vec3 col;
  if (q.y >= uH) col = scene(q);
  else {
    float dy = uH - q.y;
    float z = 1./(dy + .03);
    float w = sin(z*2.1 + uT*1.1 + n11(q.x*2.3 + z*.25)*5.)*.6 + sin(z*3.9 - uT*.75 + q.x*3.)*.4;
    vec2 r = vec2(q.x + w*.0028*(1.+dy*6.), uH + dy + w*.012*dy*dy);
    col = scene(r);
    col *= mix(.62, .26, smoothstep(0., uH, dy)) * vec3(.76,.9,1.);
    col += vec3(.004,.014,.03);
    float sh = smoothstep(.72, 1., n21(vec2(q.x*1.3, z*2.5 + uT*.25)));
    col += auroraCol(.2, q.x)*sh*.06*(1.+uFlood*2.);
    col *= .5 + .5*smoothstep(0., .01, dy);
  }
  vec2 v = p - .5; col *= 1. - dot(v,v)*.6;
  col = 1. - exp(-col*1.3);
  col += (h21(gl_FragCoord.xy + fract(uT*7.)) - .5)/180.;
  gl_FragColor = vec4(col, 1.);
}`;

  function makeGL(cv) {
    let gl = null;
    try { gl = cv.getContext('webgl', { antialias: false, alpha: false, depth: false, stencil: false, premultipliedAlpha: false, preserveDrawingBuffer: false, powerPreference: 'low-power' }) || cv.getContext('experimental-webgl'); } catch { gl = null; }
    if (!gl) return null;
    const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) { const log = gl.getShaderInfoLog(s); gl.deleteShader(s); throw new Error(log || 'shader'); } return s; };
    let vs, fs, prog, buf;
    try {
      vs = sh(gl.VERTEX_SHADER, VS); fs = sh(gl.FRAGMENT_SHADER, FS);
      prog = gl.createProgram(); gl.attachShader(prog, vs); gl.attachShader(prog, fs); gl.linkProgram(prog);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error('link');
    } catch {
      try { const lc = gl.getExtension('WEBGL_lose_context'); if (lc) lc.loseContext(); } catch { /* ignore */ }
      return null;
    }
    gl.useProgram(prog);
    buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, 'a'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const U = {}; ['uRes', 'uT', 'uHue', 'uStorm', 'uFlood', 'uPulse', 'uH', 'uL3'].forEach(n => { U[n] = gl.getUniformLocation(prog, n); });
    return {
      draw(s) {
        gl.viewport(0, 0, cv.width, cv.height);
        gl.uniform2f(U.uRes, cv.width, cv.height); gl.uniform1f(U.uT, s.t); gl.uniform1f(U.uHue, s.hue); gl.uniform1f(U.uStorm, s.storm);
        gl.uniform1f(U.uFlood, s.flood); gl.uniform1f(U.uPulse, s.pulse); gl.uniform1f(U.uH, s.H); gl.uniform1f(U.uL3, s.l3 == null ? 1 : s.l3);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      },
      free() {
        try { gl.deleteBuffer(buf); gl.deleteProgram(prog); gl.deleteShader(vs); gl.deleteShader(fs); const lc = gl.getExtension('WEBGL_lose_context'); if (lc) lc.loseContext(); } catch { /* already gone */ }
      },
    };
  }

  /* ------------------------------------------------------------------ static 2D painting (fallback) */
  const fr = x => x - Math.floor(x);
  const h1 = n => fr(Math.sin(n * 91.3458) * 47453.5453);
  const n1 = x => { const i = Math.floor(x); let f = x - i; f = f * f * (3 - 2 * f); return h1(i) * (1 - f) + h1(i + 1) * f; };
  const fbm1 = x => { let v = 0, a = .5; for (let i = 0; i < 4; i++) { v += a * n1(x); x = x * 2.07 + 13.7; a *= .5; } return v; };
  const ridge1 = x => { let v = 0, a = .5; for (let i = 0; i < 4; i++) { const n = 1 - Math.abs(n1(x) * 2 - 1); v += a * n * n; x = x * 2.13 + 7.31; a *= .45; } return v; };
  const sstep = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  // JS twin of the shader's peaks(): tent-shaped summits, taller towards the sides
  function peaks1(x, f, sd, lo, hi, hw) {
    const c = Math.floor(x * f); let b = [-1, 0, 0];
    for (let k = -1; k <= 1; k++) {
      const j = c + k, px = (j + .2 + .6 * h1(j * 1.31 + sd)) / f;
      const ph = (lo + (hi - lo) * Math.pow(h1(j * 7.17 + sd * 3.1), 1.2)) * (.5 + .6 * sstep(hw * .08, hw, Math.abs(px)));
      const sl = .55 + .65 * h1(j * 3.77 + sd), y = ph - Math.abs(x - px) * sl * (x < px ? 1 : .8 + .6 * h1(j * 5.9 + sd));
      if (y > b[0]) b = [y, px, ph];
    }
    b[0] += (ridge1(x * f * 3.2 + sd) - .32) * hi * .17;
    return b;
  }
  function paint2D(cv, H) {
    const w = cv.width, h = cv.height, g = cv.getContext('2d'); if (!g) return;
    const hy = Math.round(h * (1 - H)), asp = w / h, X = px => (px / w - .5) * asp;
    const up = doc.createElement('canvas'); up.width = w; up.height = hy; const u = up.getContext('2d');
    let gr = u.createLinearGradient(0, 0, 0, hy); gr.addColorStop(0, '#04030f'); gr.addColorStop(.45, '#05102a'); gr.addColorStop(1, '#0a3036');
    u.fillStyle = gr; u.fillRect(0, 0, w, hy);
    let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    u.fillStyle = '#e4ecff';
    for (let i = 0, n = w * hy / 700; i < n; i++) { const x = rnd() * w, y = rnd() * hy * .85, r = rnd() * 1.1 + .3; u.globalAlpha = .25 + rnd() * .75; u.fillRect(x, y, r, r); }
    u.globalAlpha = 1; u.globalCompositeOperation = 'lighter';
    // curtains: one vertical gradient per ray column, bright at the lower edge, violet at the top
    for (let L = 0; L < 3; L++) {
      const n = Math.round(w / 2), cw = w / n;
      for (let i = 0; i < n; i++) {
        const px = i * cw, ux = X(px) * (.7 + L * .25) + L * 5.3, wv = fbm1(ux * 1.1 + L * 2) - .5;
        const base = H + .1 + L * .06 + wv * .3, band = .2 + .8 * sstep(.25, .65, n1(ux * .6 + L * 7));
        const rx = ux * 38 + wv * 70, ray = Math.pow(n1(rx) * .6 + n1(rx * 2.6 + 40) * .4, 2.5) * 2.9 + .05;
        const I = Math.min(1.4, band * ray * (1 - L * .25)); if (I < .03) continue;
        const by = h * (1 - base), len = h * (.26 + L * .08) * 2.4;
        const lg = u.createLinearGradient(0, by + h * .02, 0, by - len);
        lg.addColorStop(0, 'rgba(40,255,150,0)'); lg.addColorStop(.03, `rgba(90,255,180,${Math.min(1, .8 * I)})`); lg.addColorStop(.14, `rgba(30,235,170,${.45 * I})`);
        lg.addColorStop(.45, `rgba(20,170,200,${.2 * I})`); lg.addColorStop(.75, `rgba(100,60,240,${.12 * I})`); lg.addColorStop(1, 'rgba(120,60,255,0)');
        u.fillStyle = lg; u.fillRect(px, by - len, cw + .6, len + h * .02);
      }
    }
    gr = u.createLinearGradient(0, hy * .55, 0, hy); gr.addColorStop(0, 'rgba(30,200,150,0)'); gr.addColorStop(1, 'rgba(30,200,150,.16)');
    u.fillStyle = gr; u.fillRect(0, hy * .55, w, hy * .45);
    u.globalCompositeOperation = 'source-over';
    // three ranges of snowy peaks, far to near, each lit from the left
    const ms = Math.sqrt(Math.max(1, 1.1 / asp)), hw = Math.min(.8, .5 * ms * asp);
    const ranges = [[0, 2.3, 3.7, .12, .3, '#16283a', 'rgba(150,175,205,.9)', .5], [-.006, 2.1, 9.2, .05, .23, '#08101c', 'rgba(205,220,240,.95)', .62], [-.012, 3.9, 21.5, .015, .085, '#03060c', 'rgba(140,160,190,.85)', .7]];
    for (const [base, f, sd, lo, hi, body, snow, shade] of ranges) {
      const tops = new Map();
      u.save(); u.beginPath(); u.moveTo(0, hy + 2);
      let minY = hy;
      for (let px = 0; px <= w + 1; px += 1.5) {
        const b = peaks1(X(px) * ms, f, sd, lo, hi, hw), y = h * (1 - (H + base + b[0]));
        minY = Math.min(minY, y); u.lineTo(px, y); tops.set(b[1], b[2]);
      }
      u.lineTo(w, hy + 2); u.closePath(); u.fillStyle = body; u.fill(); u.clip();
      for (const [pxu, ph] of tops) {
        const tx = (pxu / ms / asp + .5) * w, ty = h * (1 - (H + base + ph)), depth = hy - ty;
        const sg = u.createLinearGradient(0, ty, 0, ty + depth * .9); sg.addColorStop(0, snow); sg.addColorStop(.55, snow.replace(/[\d.]+\)$/, '.25)')); sg.addColorStop(1, 'rgba(0,0,0,0)');
        u.fillStyle = sg; u.beginPath(); u.moveTo(tx, ty); u.lineTo(tx - depth * 1.4, hy + 2); u.lineTo(tx + depth * 1.4, hy + 2); u.closePath(); u.fill();
        u.fillStyle = `rgba(4,8,18,${shade})`; u.beginPath(); u.moveTo(tx, ty); u.lineTo(tx + depth * .15, hy + 2); u.lineTo(tx + depth * 1.6, hy + 2); u.closePath(); u.fill();
      }
      u.restore();
      void minY;
    }
    g.drawImage(up, 0, 0);
    g.save(); g.translate(0, hy * 2); g.scale(1, -1); g.globalAlpha = .5; g.drawImage(up, 0, 0); g.restore();
    gr = g.createLinearGradient(0, hy, 0, h); gr.addColorStop(0, 'rgba(2,8,20,.3)'); gr.addColorStop(1, 'rgba(1,4,12,.88)');
    g.fillStyle = gr; g.fillRect(0, hy, w, h - hy);
    g.fillStyle = 'rgba(160,230,255,.07)';
    for (let i = 0; i < 50; i++) { const y = hy + Math.pow(rnd(), 1.6) * (h - hy); g.fillRect(rnd() * w * .8, y, w * (.1 + rnd() * .4), 1); }
    g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(0, hy, w, Math.max(1, h * .004));
  }


  /* ------------------------------------------------------------------ particles */
  const sprites = {};
  function sprite(hue) {
    const k = Math.round(hue / 30) * 30 % 360; if (sprites[k]) return sprites[k];
    const c = doc.createElement('canvas'); c.width = c.height = 24; const g = c.getContext('2d');
    const rg = g.createRadialGradient(12, 12, 0, 12, 12, 12);
    rg.addColorStop(0, 'rgba(255,255,255,1)'); rg.addColorStop(.18, `hsla(${k},100%,82%,.95)`); rg.addColorStop(.5, `hsla(${k},100%,62%,.28)`); rg.addColorStop(1, `hsla(${k},100%,50%,0)`);
    g.fillStyle = rg; g.fillRect(0, 0, 24, 24); return (sprites[k] = c);
  }

  /* ------------------------------------------------------------------ the overlay */
  let cur = null, FR = 0;
  function open(opts = {}) {
    if (cur) return cur.promise;
    const I = {}; cur = I;
    let resolve; I.promise = new Promise(r => { resolve = r; });
    const name = userName();
    const static2D = lite() || !!opts.static2D;
    const O = mk('section', 'eos-aurora' + (opts.under ? ' aur-under' : ''));
    O.tabIndex = -1; O.setAttribute('role', 'dialog'); O.setAttribute('aria-modal', 'true'); O.setAttribute('aria-label', 'Sign in to ' + name);
    let sky = mk('canvas', 'aur-sky'); sky.setAttribute('aria-hidden', 'true');
    const fx = mk('canvas', 'aur-fx'); fx.setAttribute('aria-hidden', 'true');
    const tints = ['focus', 'storm', 'flood'].map(k => { const t = mk('div', 'aur-tint aur-t-' + k); t.setAttribute('aria-hidden', 'true'); return t; });
    const veil = mk('div', 'aur-veil'); veil.setAttribute('aria-hidden', 'true');
    const clock = mk('div', 'aur-clock'); const tm = mk('div', 'aur-time'), dt = mk('div', 'aur-date'); clock.append(tm, dt);
    const tick = () => { const n = new Date(); tm.textContent = n.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' }).replace(/\s?[AP]M$/i, ''); dt.textContent = n.toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' }); };
    tick(); const clockIv = setInterval(tick, 10000);

    const card = mk('div', 'aur-card');
    const av = mk('div', 'aur-av', AVATAR);
    const hello = mk('p', 'aur-hello'); hello.textContent = 'Welcome back';
    const nm = mk('h2', 'aur-name'); nm.textContent = name; nm.id = 'aur-name';
    const form = mk('form', 'aur-form'); form.noValidate = true;
    const field = mk('div', 'aur-field');
    const pw = mk('input', 'aur-pw'); pw.type = 'password'; pw.placeholder = storedHash() ? 'Password' : 'Any password works'; pw.autocomplete = 'off'; pw.spellcheck = false;
    pw.setAttribute('aria-label', 'Password'); pw.setAttribute('aria-describedby', 'aur-err aur-tip'); pw.maxLength = 128;
    const eye = mk('button', 'aur-eye', EYE); eye.type = 'button'; eye.setAttribute('aria-label', 'Show password'); eye.setAttribute('aria-pressed', 'false');
    eye.onclick = () => { const show = pw.type === 'password'; pw.type = show ? 'text' : 'password'; eye.innerHTML = show ? EYE_OFF : EYE; eye.setAttribute('aria-label', show ? 'Hide password' : 'Show password'); eye.setAttribute('aria-pressed', String(show)); pw.focus(); };
    field.append(pw, eye);
    const err = mk('p', 'aur-err'); err.id = 'aur-err'; err.setAttribute('aria-live', 'assertive');
    const go = mk('button', 'aur-go'); go.type = 'submit'; go.textContent = 'Sign in';
    form.append(field, err, go);
    const opt = mk('button', 'aur-opt'); opt.type = 'button'; opt.textContent = 'Sign-in options'; opt.setAttribute('aria-expanded', 'false'); opt.setAttribute('aria-controls', 'aur-tip');
    const tip = mk('p', 'aur-tip'); tip.id = 'aur-tip'; tip.hidden = true;
    opt.onclick = () => {
      const show = tip.hidden; tip.hidden = !show; opt.setAttribute('aria-expanded', String(show));
      tip.textContent = tipText();
      pw.focus();
    };
    const tipText = () => (!storedHash() ? 'No password is set yet, so any password opens the sky. Choose one in Settings, under Sign-in.' : canHash() ? 'Use the sign-in password you chose in Settings. You can change or remove it there.' : NOCHECK);
    // a password is set but cannot be checked here: say so up front instead of pretending it is enforced
    if (storedHash() && !canHash()) { tip.hidden = false; tip.textContent = NOCHECK; opt.setAttribute('aria-expanded', 'true'); }
    else if (!storedHash()) { tip.hidden = false; tip.textContent = 'This is only a simulation. Any password works, or just press Enter. Do not type a real one.'; opt.setAttribute('aria-expanded', 'true'); }
    card.append(av, hello, nm, form, opt, tip);
    const foot = mk('div', 'aur-foot'); foot.textContent = innerWidth > 700 ? 'Enter to sign in  ·  Esc to clear' : 'Northern sky';
    const wel = mk('div', 'aur-wel'); wel.setAttribute('aria-live', 'polite');
    const wh = mk('h2'), wp = mk('p'), enter = mk('button', 'aur-enter'); enter.type = 'button'; enter.textContent = 'Enter';
    wel.append(wh, wp, enter);
    /* glass: the card, the password field, Sign in and Enter are Liquid Glass (ErrorOSGlass lens + a light that follows the
       pointer or tilt, through glassfx.js), with an inner glow tinted by the sky's mood. The era's Glass effects level
       decides: Liquid (the default here), Blur = plain frost, Off = a solid card. Smooth graphics: solid, no lens (CSS). */
    const GFX = window.ErrorOSGlassFx, glassLv = GFX ? GFX.auroraLevel() : 'liquid';
    O.classList.add('aur-g-' + (glassLv === 'prism' ? 'liquid' : glassLv)); // Prism is Liquid glass with the prism lens (liquidglass.js)
    const glow = mk('span', 'aur-glow', '<i class="aur-gi aur-gi-idle"></i><i class="aur-gi aur-gi-type"></i><i class="aur-gi aur-gi-storm"></i><i class="aur-gi aur-gi-flood"></i>');
    glow.setAttribute('aria-hidden', 'true'); card.prepend(glow);
    const enterGlow = mk('span', 'aur-glow aur-glow-pill', '<i class="aur-gi aur-gi-flood"></i>'); enterGlow.setAttribute('aria-hidden', 'true'); enter.prepend(enterGlow);
    const glassEls = [card, field, go, enter];
    O.append(sky, ...tints, veil, clock, card, foot, wel, fx);
    if (static2D) O.classList.add('aur-static');
    if (opts.under) opts.under.before(O); else doc.body.append(O);
    if ((glassLv === 'liquid' || glassLv === 'prism') && GFX && !lite()) glassEls.forEach(el => GFX.glassify(el, { kind: 'aur', own: 'aurora', k: el === card ? 2 : 1.3 }));

    /* ---- sky state, eased each frame */
    const H = () => { const r = innerWidth / innerHeight; return r <= .75 && innerHeight >= 600 ? .25 : r < 1 ? .3 : .33; }; // lake height (lower on phones, see aurora.css)
    const S = { t: 7 + Math.random() * 40, hue: 0, storm: 0, flood: 0, pulse: 0, l3: 1, H: H() };
    const T = { hue: 0, storm: 0, flood: 0, l3: 1 };
    let gl = null, raf = 0, last = 0, alive = true, parts = [], fxg = null, stormTO = 0, quality = 1, dts = [], slow = 0, fadeT = 0, fadeDone = null;
    I.frames = 0;
    const baseK = dpr => { const px = innerWidth * innerHeight * dpr * dpr; return px > 2.6e6 ? .5 : px > 1.2e6 ? .6 : .7; };
    // the lowest quality adapt() may pick: the sky keeps at least a third of the device pixels across and 300 px in height
    const qMin = () => { const dpr = Math.min(1.5, devicePixelRatio || 1), k = baseK(dpr); return Math.min(1, Math.max(.5, .33 * (devicePixelRatio || 1) / (dpr * k), 300 / (innerHeight * dpr * k))); };
    const size = () => {
      const dpr = Math.min(1.5, devicePixelRatio || 1);
      const k = static2D || !gl ? .5 : baseK(dpr) * Math.max(quality, qMin());
      sky.width = Math.max(2, Math.round(innerWidth * dpr * k)); sky.height = Math.max(2, Math.round(innerHeight * dpr * k));
      const fd = Math.min(1.5, devicePixelRatio || 1); fx.width = Math.round(innerWidth * fd); fx.height = Math.round(innerHeight * fd);
      if (fxg) fxg.setTransform(fd, 0, 0, fd, 0, 0);
      S.H = H();
      if (!gl) paint2D(sky, S.H); else if (!raf) gl.draw(S);
    };
    if (!static2D) { try { gl = makeGL(sky); } catch { gl = null; } }
    if (!gl) O.classList.add('aur-static');
    fxg = fx.getContext('2d');
    /* Leaving WebGL mid-session (slow GPU, Smooth graphics switched on, lost context): the static sky is a snapshot of
       the shader's own idle frame (so the mountains do not change shape), crossfaded in over the live one; the moods
       then become CSS tints. Without a usable context the canvas-2D painting is used instead. */
    const toStatic = (fade, lost) => {
      if (!gl || !alive) return;
      const og = gl, old = sky; gl = null;
      const n = mk('canvas', 'aur-sky'); n.setAttribute('aria-hidden', 'true'); n.width = old.width; n.height = old.height;
      let snapped = false;
      if (!lost) {
        try {
          og.draw({ ...S, hue: 0, storm: 0, flood: 0, pulse: 0, l3: 1 });
          const c = n.getContext('2d'); if (c) { c.drawImage(old, 0, 0); snapped = true; }
          og.draw(S); // keep showing the current mood on the old canvas while it fades out
        } catch { snapped = false; }
      }
      if (!snapped) paint2D(n, S.H);
      sky = n; old.after(n);
      O.classList.add('aur-static'); setMood();
      if (fade && !calm()) {
        n.style.opacity = '0'; void n.offsetWidth; n.style.transition = 'opacity .7s ease'; n.style.opacity = '1';
        fadeDone = () => { fadeDone = null; clearTimeout(fadeT); old.remove(); og.free(); n.style.transition = ''; };
        fadeT = setTimeout(() => { if (fadeDone) fadeDone(); }, 750);
      } else { old.remove(); og.free(); }
    };
    sky.addEventListener('webglcontextlost', e => { e.preventDefault(); if (gl && alive) toStatic(false, true); });
    // Smooth graphics switched on while open: follow it (the card style changes with it through CSS)
    const liteObs = new MutationObserver(() => { if (lite() && gl) toStatic(true); });
    liteObs.observe(doc.documentElement, { attributes: true, attributeFilter: ['class'] });
    // keep the frame rate up on slower GPUs: first fade out the faint third curtain layer, then lower the internal
    // resolution a little (never below qMin), then crossfade to the static sky. Very slow frames go static at once.
    // Never during a storm, the flood or the particle burst, so nothing changes under an effect.
    const adapt = dt => {
      if (window.__eosAuroraFixed || calm()) return; // tests/screenshots can pin the quality
      if (T.storm || T.flood || parts.length || S.storm > .02 || S.flood > .02 || Math.abs(S.l3 - T.l3) > .02) { dts = []; return; }
      dts.push(dt); if (dts.length < 15) return;
      dts.sort((a, b) => a - b); const med = dts[7]; dts = [];
      if (med < .022) { slow = 0; return; }
      if (med > .05) return toStatic(true);
      if (T.l3) { T.l3 = 0; return; }
      const lo = qMin();
      if (quality > lo + .01) { quality = Math.max(lo, quality * .82); size(); }
      else if (++slow >= 2) toStatic(true);
    };
    size();
    let rsT = 0; const onResize = () => { clearTimeout(rsT); rsT = setTimeout(() => { if (alive) size(); }, 120); };
    addEventListener('resize', onResize);

    const covered = () => !!opts.under && opts.under.isConnected && !opts.under.classList.contains('x27-out') && !opts.under.classList.contains('x27-drag');
    // the loop idles while the 2027 lock covers the sky; it restarts when that lock starts to move or goes away
    const animating = () => (gl && !calm() && !covered()) || parts.length > 0;
    let underObs = null;
    if (opts.under) {
      underObs = new MutationObserver(() => kick());
      underObs.observe(opts.under, { attributes: true, attributeFilter: ['class'] });
      if (opts.under.parentNode) underObs.observe(opts.under.parentNode, { childList: true });
    }
    function frame(now) {
      raf = 0; if (!alive || doc.hidden) return;
      const raw = last ? (now - last) / 1000 : .016, dt = Math.min(.05, raw); last = now;
      const ease = (k, r) => { S[k] += (T[k] - S[k]) * (1 - Math.exp(-dt * r)); };
      ease('hue', 3.2); ease('storm', T.storm > S.storm ? 9 : 2.2); ease('flood', 1.6); ease('l3', 1.5);
      S.pulse *= Math.exp(-dt * 3.5);
      S.t += dt * (1 + S.storm * 2.2 + S.flood * 1.2);
      if (gl && !covered()) { gl.draw(S); if (I.frames > 8) adapt(raw); }
      if (parts.length) stepParts(dt, now);
      I.frames++; FR++;
      if (animating()) raf = requestAnimationFrame(frame); else last = 0;
    }
    const kick = () => {
      if (!alive) return;
      if (calm() && gl) { S.hue = T.hue; S.storm = T.storm; S.flood = T.flood; S.l3 = T.l3; S.pulse = 0; gl.draw(S); }
      if (!raf && !doc.hidden && animating()) { last = 0; raf = requestAnimationFrame(frame); }
    };
    const setMood = () => {
      O.classList.toggle('aur-s-focus', T.hue > .1 && !T.storm && !T.flood);
      O.classList.toggle('aur-s-type', T.hue > .9 && !T.storm && !T.flood);
      O.classList.toggle('aur-s-storm', T.storm > 0);
      O.classList.toggle('aur-s-flood', T.flood > 0);
      kick();
    };
    const onVis = () => { if (!doc.hidden) kick(); };
    doc.addEventListener('visibilitychange', onVis);
    if (gl) gl.draw(S);
    kick();

    /* ---- particles from the card */
    function burst(r) {
      const lim = innerWidth < 700 ? 520 : 1300;
      const step = Math.max(5, Math.sqrt((r.width * r.height) / lim));
      const cx = r.left + r.width / 2, cy = r.top + r.height / 2, now = performance.now();
      for (let y = r.top; y < r.bottom; y += step) for (let x = r.left; x < r.right; x += step) {
        const jx = x + Math.random() * step, jy = y + Math.random() * step;
        const a = Math.atan2(jy - cy, jx - cx), sp = 20 + Math.random() * 90;
        parts.push({ x: jx, y: jy, vx: Math.cos(a) * sp * .6 + (Math.random() - .5) * 40, vy: Math.sin(a) * sp * .4 - 40 - Math.random() * 120,
          born: now + ((jx - r.left) / r.width) * 380 + Math.random() * 120, life: 1, decay: .4 + Math.random() * .55, s: 4 + Math.random() * 8 + (Math.random() < .08 ? 10 : 0),
          hue: (140 + ((jx - r.left) / r.width) * 200 + Math.random() * 40) % 360 });
      }
      kick();
    }
    function stepParts(dt, now) {
      const g = fxg; if (!g) { parts = []; return; }
      g.clearRect(0, 0, innerWidth, innerHeight);
      g.globalCompositeOperation = 'lighter';
      const keep = [];
      for (const p of parts) {
        if (now < p.born) { keep.push(p); continue; }
        p.life -= p.decay * dt; if (p.life <= 0) continue;
        p.vy -= 30 * dt; p.vx *= 1 - dt * .6; p.x += p.vx * dt; p.y += p.vy * dt;
        g.globalAlpha = Math.min(1, p.life * 1.4);
        const s = p.s * (.6 + p.life * .6);
        g.drawImage(sprite(p.hue), p.x - s / 2, p.y - s / 2, s, s);
        keep.push(p);
      }
      g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
      parts = keep;
      if (!parts.length) g.clearRect(0, 0, innerWidth, innerHeight);
    }

    /* ---- interaction */
    let busy = false, done = false;
    const typingMood = () => { T.hue = doc.activeElement === pw ? (pw.value ? 1 : .3) : (pw.value ? .45 : 0); setMood(); };
    pw.addEventListener('focus', typingMood); pw.addEventListener('blur', typingMood);
    pw.addEventListener('input', () => {
      if (err.textContent) { err.textContent = ''; card.classList.remove('aur-bad'); }
      S.pulse = Math.min(1.2, S.pulse + .55); typingMood();
      if (pw.value) sfx('keyboard');
    });
    function bad(msg) {
      sfx('error');
      err.textContent = ''; requestAnimationFrame(() => { err.textContent = msg; });
      card.classList.add('aur-bad', 'aur-ready');
      // the storm ends on a timer (not in the frame loop), so the static sky and its CSS tint end it too
      T.storm = 1; setMood();
      clearTimeout(stormTO); stormTO = setTimeout(() => { if (alive && !done) { T.storm = 0; setMood(); } }, 1200);
      if (!calm()) { card.classList.remove('aur-shake'); void card.offsetWidth; card.classList.add('aur-shake'); }
      pw.select();
    }
    // once the entrance is over, mark the card ready so removing the shake class never replays the entrance
    card.addEventListener('animationend', e => { if (e.animationName === 'aurShake') card.classList.remove('aur-shake'); else if (e.animationName === 'aurCard') card.classList.add('aur-ready'); });
    setTimeout(() => card.classList.add('aur-ready'), 1200);
    form.addEventListener('submit', async ev => {
      ev.preventDefault(); if (busy || done) return;
      busy = true;
      let res; try { res = await check(pw.value); } catch { res = { ok: true, note: 'Your password could not be checked here, so the sky opened anyway.' }; }
      busy = false; if (!alive) return;
      if (!res.ok) return bad(res.msg);
      success(res.note);
    });
    function success(note) {
      done = true; err.textContent = '';
      sfx('unlock');
      clearTimeout(stormTO); T.storm = 0; T.hue = .5; T.flood = calm() ? .6 : 1; setMood();
      O.classList.add('aur-flooding');
      const r = card.getBoundingClientRect();
      // the fading card leaves the tab order at once; focus waits on the dialog itself until Enter appears
      card.classList.add('aur-gone'); card.setAttribute('aria-hidden', 'true'); card.inert = true;
      pw.disabled = true; go.disabled = true; eye.disabled = true; opt.disabled = true;
      O.focus({ preventScroll: true });
      if (!calm()) burst(r);
      setTimeout(() => {
        if (!alive) return;
        card.hidden = true;
        wh.textContent = 'Welcome to the sky, ' + name; wp.textContent = note || 'Everything is just where you left it.';
        T.flood = .6; kick(); // settle the flood so the welcome line stays easy to read
        wel.classList.add('aur-on'); sfx('boot');
        enter.focus({ preventScroll: true });
        autoT = setTimeout(finish, 2500);
      }, calm() ? 200 : 1150);
    }
    let autoT = 0, finishing = false;
    function finish() {
      if (finishing || !alive) return; finishing = true; clearTimeout(autoT);
      O.classList.add('aur-out');
      setTimeout(() => teardown(true), calm() ? 220 : 720);
    }
    enter.onclick = finish;
    O.addEventListener('keydown', e => {
      if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); if (!done) { pw.value = ''; err.textContent = ''; card.classList.remove('aur-bad'); typingMood(); pw.focus(); } return; }
      if (done && e.key === 'Enter' && wel.classList.contains('aur-on')) { e.preventDefault(); finish(); return; }
      if (e.key === 'Tab') {
        const f = tabbables();
        if (!f.length) { e.preventDefault(); return; }
        const i = f.indexOf(doc.activeElement);
        if (e.shiftKey && (i <= 0)) { e.preventDefault(); f[f.length - 1].focus(); } else if (!e.shiftKey && (i === f.length - 1 || i < 0)) { e.preventDefault(); f[0].focus(); }
      }
      e.stopPropagation(); // keep desktop hotkeys out while signing in
    });
    O.addEventListener('pointerdown', e => { if (!done && e.target === O) setTimeout(() => pw.focus({ preventScroll: true }), 0); });
    function tabbables() { return [...O.querySelectorAll('input, button')].filter(x => !x.disabled && x.offsetParent !== null && !x.closest('[hidden], [inert], [aria-hidden="true"]') && getComputedStyle(x).visibility !== 'hidden'); }
    // Tab with focus outside the dialog (e.g. on <body>) is pulled back in, unless the 2027 lock still covers it
    const docKey = e => {
      if (!alive || e.key !== 'Tab' || covered() || O.contains(doc.activeElement)) return;
      e.preventDefault(); e.stopPropagation();
      const f = tabbables(); (f.length ? (e.shiftKey ? f[f.length - 1] : f[0]) : O).focus({ preventScroll: true });
    };
    doc.addEventListener('keydown', docKey, true);

    function teardown(signed) {
      if (!alive) return; alive = false;
      cancelAnimationFrame(raf); raf = 0; clearInterval(clockIv); clearTimeout(autoT); clearTimeout(rsT); clearTimeout(stormTO);
      removeEventListener('resize', onResize); doc.removeEventListener('visibilitychange', onVis); doc.removeEventListener('keydown', docKey, true);
      liteObs.disconnect(); if (underObs) underObs.disconnect();
      if (fadeDone) fadeDone();
      if (gl) { gl.free(); gl = null; }
      parts = []; sky.width = sky.height = 1; fx.width = fx.height = 1;
      if (GFX) glassEls.forEach(el => GFX.unglassify(el));
      O.remove();
      if (cur === I) cur = null;
      resolve({ signedIn: !!signed });
    }
    I.close = () => teardown(false);
    I.focus = () => { if (alive && !done) setTimeout(() => pw.focus({ preventScroll: true }), 30); };
    I.el = O;
    if (!opts.deferFocus) I.focus();
    if (!opts.silent) sfx('lock');
    return I.promise;
  }

  window.ErrorOSAurora = {
    open,
    close() { if (cur) cur.close(); },
    isOpen: () => !!cur,
    focus() { if (cur) cur.focus(); },
    get frames() { return FR; }, // total sky frames drawn by the loop (for tests: it must stop growing after close)
  };
})();
