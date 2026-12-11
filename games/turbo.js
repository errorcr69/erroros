/* Turbo Lanes for the ErrorOS Store: a pseudo-3D arcade racer (segment road projection with curves and hills).
   Arrows or W A S D steer, accelerate and brake. Space fires nitro. P or Esc pauses.
   Touch: steering pads on the left, gas / brake / nitro on the right. Every checkpoint adds time. */
(window.ErrorOSStoreApps = window.ErrorOSStoreApps || {}).turbo = (root, kit) => {
  'use strict';
  const { h } = kit;
  if (!document.getElementById('tl-css')) document.head.append(h('style', { id: 'tl-css' }, `
.st-app.tl { background: #06060c; color: #fff; }
.tl-fill { flex: 1; min-height: 0; position: relative; display: grid; place-items: center; overflow: hidden; background: #000; }
.tl.port .tl-fill { flex: none; }
.tl-pbtn { position: absolute; top: 8px; right: 8px; z-index: 6; width: 40px; height: 40px; border-radius: 12px; border: 1px solid rgba(255,255,255,.28); background: rgba(0,0,0,.38); color: #fff; display: grid; place-items: center; cursor: pointer; padding: 0; }
.tl-pbtn svg { width: 18px; height: 18px; fill: currentColor; }
.tl-pbtn[hidden] { display: none; }
.tl-pads { display: none; touch-action: none; }
.tl.touch .tl-pads { display: flex; justify-content: space-between; align-items: flex-end; gap: 10px; }
.tl.touch.land .tl-pads { position: absolute; left: 0; right: 0; bottom: 0; z-index: 5; padding: 10px 12px; pointer-events: none; }
.tl.touch.land .tl-pads > * { pointer-events: auto; }
.tl.port .tl-pads { flex: 1; min-height: 0; align-items: center; padding: 12px 14px calc(12px + env(safe-area-inset-bottom, 0px)); background: radial-gradient(120% 90% at 50% 0%, #1b1b2c, #07070d 70%); }
.tl-steer, .tl-right { display: flex; gap: 10px; touch-action: none; }
.tl-right { display: grid; grid-template-columns: auto auto; grid-template-rows: auto auto; gap: 10px; align-items: end; }
.tl-pad { width: 70px; height: 70px; border-radius: 20px; display: grid; place-items: center; touch-action: none; color: #fff; font: 800 12px/1 system-ui, sans-serif; letter-spacing: .06em; background: rgba(255,255,255,.12); border: 2px solid rgba(255,255,255,.3); transition: transform .08s, background-color .08s; -webkit-user-select: none; user-select: none; }
.tl.land .tl-pad { background: rgba(0,0,0,.28); border-color: rgba(255,255,255,.4); opacity: .85; }
.tl-pad svg { width: 34px; height: 34px; fill: none; stroke: currentColor; stroke-width: 3; stroke-linecap: round; stroke-linejoin: round; pointer-events: none; }
.tl-pad.on { background: rgba(255,255,255,.4); transform: scale(.94); }
.tl-gas { grid-column: 2; grid-row: 1 / span 2; height: 150px; width: 80px; background: rgba(40,200,100,.3) !important; border-color: rgba(90,255,150,.6) !important; }
.tl-brk { background: rgba(230,60,60,.28) !important; border-color: rgba(255,120,120,.6) !important; }
.tl-nit { background: rgba(50,160,255,.3) !important; border-color: rgba(120,210,255,.65) !important; }
.tl-gas.on, .tl-brk.on, .tl-nit.on { filter: brightness(1.6); }
.tl.port .tl-pad { width: 84px; height: 84px; }
.tl.port .tl-gas { width: 90px; height: 178px; }
.tl-ov .st-ov-card { max-width: 470px; width: 100%; background: rgba(14,14,24,.95); color: #fff; border: 1px solid rgba(255,255,255,.12); max-height: 100%; overflow: auto; }
.tl-ov .st-ov-card p { color: #c8c8da; }
.tl-ov .st-ov-card > b { font-size: 26px; letter-spacing: .01em; }
.tl-ov .st-btn { background: rgba(255,255,255,.1); color: #fff; border-color: rgba(255,255,255,.2); min-height: 42px; }
.tl-ov .st-btn-pri { background: linear-gradient(#ff6a4d, #d83a2c); border-color: transparent; padding: 0 26px; }
.tl-stages { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; width: 100%; }
.tl-st { border: 2px solid rgba(255,255,255,.08); border-radius: 12px; padding: 0; overflow: hidden; background: #1c1c2a; color: #fff; cursor: pointer; text-align: left; font: inherit; }
.tl-st i { display: block; height: 44px; }
.tl-st span { display: block; padding: 5px 7px 7px; font-size: 12px; font-weight: 800; line-height: 1.2; }
.tl-st small { display: block; font-weight: 600; opacity: .7; font-size: 10.5px; margin-top: 2px; }
.tl-st.on { border-color: #ffd23f; box-shadow: 0 0 0 2px rgba(255,210,63,.25); }
.tl-st:disabled { opacity: .45; cursor: default; }
.tl-row { display: flex; gap: 8px; justify-content: center; flex-wrap: wrap; width: 100%; }
.tl-help { font-size: 12px; color: #9a9ab2; margin: 0; }
.tl-ov .st-seg { background: rgba(255,255,255,.08); }
.tl-ov .st-seg button.on { background: #ffd23f; color: #1a1a1a; }
.tl-cup { font-size: 13px; font-weight: 800; letter-spacing: .08em; padding: 4px 12px; border-radius: 99px; background: rgba(255,210,63,.15); color: #ffd23f; }
.tl-cup.s { background: rgba(210,220,235,.15); color: #dfe6f2; } .tl-cup.b { background: rgba(230,150,90,.15); color: #f0a868; }
`));
  root.classList.add('tl');

  /* ---------- small helpers ---------- */
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const lerp = (a, b, t) => a + (b - a) * t;
  const easeIn = (a, b, t) => a + (b - a) * t * t;
  const easeIO = (a, b, t) => a + (b - a) * (-Math.cos(t * Math.PI) / 2 + 0.5);
  const mod = (v, m) => ((v % m) + m) % m;
  const rng = seed => () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const fmt = ms => { const t = Math.max(0, Math.round(ms / 100)), m = Math.floor(t / 600), r = t % 600, s = Math.floor(r / 10); return m + ':' + (s < 10 ? '0' : '') + s + '.' + (r % 10); };
  const ord = n => n + (n === 1 ? 'st' : n === 2 ? 'nd' : n === 3 ? 'rd' : 'th');
  const hex = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
  const mix = (a, b, t) => { const A = hex(a), B = hex(b); return 'rgb(' + A.map((v, i) => Math.round(v + (B[i] - v) * t)).join(',') + ')'; };
  const calm = () => kit.reduced();
  const FONT = 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';

  /* ---------- world constants ---------- */
  const H = 400, SEG = 200, RUMBLE = 3, ROADW = 2000, CAMH = 1000, LANES = 3;
  const CDEPTH = 1 / Math.tan(50 * Math.PI / 180), PZ = CAMH * CDEPTH;
  const MAXS = SEG * 60, ACCEL = MAXS / 3.6, BRAKE = -MAXS / 1.3, DECEL = -MAXS / 6, OFFDEC = -MAXS / 1.6, OFFLIM = MAXS / 4.5, CENTRI = 0.22;
  const PW = 0.26, LAPS = 3, FOGN = 12, START = 12;
  const MAXDRAW = kit.phone ? 140 : 200;
  let lo = false, DRAW = MAXDRAW, W = 640, HZ = H * 0.44, xs = 320, ys = H - HZ;

  const STAGES = [
    { name: 'Seabreeze Coast', when: 'Day', seed: 7, pace: 0.62, rv: [0.78, 0.93], traffic: 5,
      g: 'linear-gradient(#2a7de8, #cdeeff 52%, #64c24e 53%, #58b444)',
      sky: [[0, '#2a7de8'], [0.65, '#86c8ff'], [1, '#d6f1ff']], fog: '#d6f1ff',
      grass: ['#66c450', '#59b545'], rumble: ['#f4f4f4', '#d8392d'], road: ['#6e6f78', '#696a73'], lane: '#fafafa',
      far: '#8db3d9', near: '#4ea85a', dust: '#d8c79e', accent: '#ff5a3c',
      words: ['KELPO CAFE', 'WAVO SURF', 'BREEZY BAY', 'SUNNIX', 'DRIFTLY'],
      spec: [[50, 0, 0], [90, 2, 0], [60, 0, 20], [90, -3, 0], [50, 0, -20], [100, 3, 15], [60, 0, 0], [90, -2, -15], [50, 0, 30], [90, 4, 0], [70, 0, -30], [100, -3, 10], [60, 2, 0], [90, -4, -10], [60, 0, 0]] },
    { name: 'Ember Mesa', when: 'Sunset', seed: 23, pace: 0.7, rv: [0.82, 0.97], traffic: 6,
      g: 'linear-gradient(#2a1650, #c2477a 30%, #ffb35c 52%, #e2a65e 53%, #d89a52)',
      sky: [[0, '#21124a'], [0.35, '#7a2d74'], [0.7, '#e8566a'], [1, '#ffb066']], fog: '#ffb066',
      grass: ['#e2a65e', '#d79a51'], rumble: ['#fff1dc', '#c4402e'], road: ['#5f4d58', '#5a4853'], lane: '#ffe9c4',
      far: '#8a4876', near: '#a4513e', dust: '#e9b77a', accent: '#ff7a2a',
      words: ['MIRAJO MOTEL', 'DUSTWICK 40', 'SUNSPUR', 'RATTLE INN', 'FUEL AND PIE'],
      spec: [[50, 0, 0], [80, 3, 20], [60, -3, 0], [80, 0, -40], [90, 5, 0], [50, 0, 40], [90, -4, -20], [70, 4, 0], [60, 0, 50], [80, -5, -30], [60, 0, -20], [90, 3, 0], [70, -3, 30], [80, 5, -10], [60, 0, 0]] },
    { name: 'Voltline City', when: 'Night', seed: 37, pace: 0.78, rv: [0.86, 1], traffic: 7,
      g: 'linear-gradient(#04021a, #3b1260 52%, #191830 53%, #12121f)',
      sky: [[0, '#03021a'], [0.6, '#1d0b40'], [1, '#3c1464']], fog: '#3c1464',
      grass: ['#17162c', '#111023'], rumble: ['#ff2fd6', '#25e8ff'], road: ['#27263c', '#232238'], lane: '#25e8ff',
      far: '#251f55', near: '#120f2c', dust: '#8a7cff', accent: '#ff2fd6',
      words: ['ZIPZAP', 'ORBIT 9', 'NOODLE BYTE', 'GLOWMART', 'HOVERHUT'],
      spec: [[50, 0, 0], [70, 4, 0], [70, -4, 10], [60, 0, -10], [80, 6, 0], [50, 0, 25], [70, -6, -25], [60, 5, 0], [60, -5, 0], [90, 0, 40], [70, 4, -40], [60, -6, 0], [80, 3, 15], [70, -4, -15], [60, 6, 0], [60, 0, 0]] },
  ];

  /* ---------- saved progress ---------- */
  let best = kit.load('best', [null, null, null]); if (!Array.isArray(best)) best = [null, null, null];
  let unlocked = clamp(kit.load('unlocked', 0) | 0, 0, 2), sel = clamp(kit.load('sel', 0) | 0, 0, unlocked), autoGas = kit.load('auto', true) !== false;

  /* ---------- DOM: canvas, pause button, touch pads ---------- */
  const fill = h('div', { class: 'tl-fill' });
  const pbtn = h('button', { class: 'tl-pbtn', type: 'button', 'aria-label': 'Pause', html: '<svg viewBox="0 0 24 24"><rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/></svg>', onclick: e => { e.stopPropagation(); togglePause(); } });
  const svgA = d => `<svg viewBox="0 0 24 24"><path d="${d}"/></svg>`;
  const padL = h('div', { class: 'tl-pad', html: svgA('M15 5l-7 7 7 7') }), padR = h('div', { class: 'tl-pad', html: svgA('M9 5l7 7-7 7') });
  const steerEl = h('div', { class: 'tl-steer', 'aria-label': 'Steer' }, padL, padR);
  const nitEl = h('div', { class: 'tl-pad tl-nit' }, 'NITRO'), brkEl = h('div', { class: 'tl-pad tl-brk' }, 'BRAKE'), gasEl = h('div', { class: 'tl-pad tl-gas' }, 'GAS');
  const pads = h('div', { class: 'tl-pads' }, steerEl, h('div', { class: 'tl-right' }, nitEl, gasEl, brkEl));
  fill.append(pbtn);
  root.append(fill, pads);
  const S = kit.stage(fill, W, H, () => { adapt(); render(); });
  const g = S.g; kit.shotFrom(S.cv);

  let touch = !!(kit.phone || (window.matchMedia && matchMedia('(pointer: coarse)').matches));
  function layout() {
    const rw = root.clientWidth, rh = root.clientHeight; if (!rw || !rh) return;
    const port = touch && rh > rw * 1.05;
    root.classList.toggle('touch', touch); root.classList.toggle('port', port); root.classList.toggle('land', !port);
    fill.style.height = port ? Math.round(Math.min(rw / 1.12, rh - 230)) + 'px' : '';
  }
  const ro = new ResizeObserver(layout); ro.observe(root); layout();
  /* slow device: draw at 1 canvas pixel per CSS pixel */
  function lowRes() { const k = S.k, w = Math.round(S.W * k), hh = Math.round(H * k); if (S.cv.width !== w) { S.cv.width = w; S.cv.height = hh; g.setTransform(k, 0, 0, k, 0, 0); } }
  function adapt() {
    const w = fill.clientWidth, hh = fill.clientHeight; if (!w || !hh) return;
    const nW = Math.round(H * clamp(w / hh, 1.1, 1.9));
    if (nW !== S.W) { S.W = W = nW; S.fit(true); }
    if (lo) lowRes();
    W = S.W; xs = W / 2; HZ = Math.round(H * 0.44); ys = H - HZ;
    if (!sky || sky.lw !== W) makeSky();
  }

  /* ---------- input ---------- */
  const inp = { l: 0, r: 0, u: 0, d: 0, n: 0 }, tch = { l: 0, r: 0, g: 0, b: 0, n: 0 };
  const steerPtr = new Map();
  const markTouch = e => { if (e.pointerType === 'touch' && !touch) { touch = true; layout(); } };
  const steerSync = () => { let l = 0, r = 0; steerPtr.forEach(v => { if (v < 0) l = 1; else r = 1; }); tch.l = l; tch.r = r; padL.classList.toggle('on', !!l); padR.classList.toggle('on', !!r); };
  const sideOf = e => { const b = steerEl.getBoundingClientRect(); return e.clientX < b.left + b.width / 2 ? -1 : 1; };
  steerEl.addEventListener('pointerdown', e => { e.preventDefault(); markTouch(e); try { steerEl.setPointerCapture(e.pointerId); } catch (_) { /* fine */ } steerPtr.set(e.pointerId, sideOf(e)); steerSync(); });
  steerEl.addEventListener('pointermove', e => { if (steerPtr.has(e.pointerId)) { steerPtr.set(e.pointerId, sideOf(e)); steerSync(); } });
  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(n => steerEl.addEventListener(n, e => { if (steerPtr.delete(e.pointerId)) steerSync(); }));
  const hold = (el, k) => {
    const ids = new Set(), sync = () => { tch[k] = ids.size ? 1 : 0; el.classList.toggle('on', !!ids.size); };
    el.addEventListener('pointerdown', e => { e.preventDefault(); markTouch(e); try { el.setPointerCapture(e.pointerId); } catch (_) { /* fine */ } ids.add(e.pointerId); sync(); if (k === 'n' && state === 'race' && nitro > 0.05) kit.sfx(null, 'light'); });
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(n => el.addEventListener(n, e => { if (ids.delete(e.pointerId)) sync(); }));
    return () => { ids.clear(); sync(); };
  };
  const rel = [hold(gasEl, 'g'), hold(brkEl, 'b'), hold(nitEl, 'n')];
  pads.addEventListener('contextmenu', e => e.preventDefault());
  fill.addEventListener('pointerdown', markTouch);
  function releaseAll() { inp.l = inp.r = inp.u = inp.d = inp.n = 0; steerPtr.clear(); steerSync(); rel.forEach(f => f()); }
  const KEYMAP = { arrowleft: 'l', a: 'l', arrowright: 'r', d: 'r', arrowup: 'u', w: 'u', arrowdown: 'd', s: 'd', ' ': 'n', shift: 'n' };
  kit.keys(e => {
    const k = e.key.toLowerCase();
    if (ov) {
      if (k === 'enter' || k === ' ') { const b = ov.querySelector('.tl-go'); if (b && !e.repeat) b.click(); return true; }
      if (state === 'menu' && (k === 'arrowleft' || k === 'arrowright' || k === 'a' || k === 'd')) { pick(clamp(sel + (k === 'arrowleft' || k === 'a' ? -1 : 1), 0, unlocked)); return true; }
      if ((k === 'p' || k === 'escape') && state === 'paused') { resume(); return true; }
      return;
    }
    if (k === 'p' || k === 'escape') { togglePause(); return true; }
    const m = KEYMAP[k]; if (m) { inp[m] = 1; return true; }
  });
  const ku = e => { const m = KEYMAP[e.key.toLowerCase()]; if (m) inp[m] = 0; };
  document.addEventListener('keyup', ku);

  /* ---------- sprite art (all drawn in code, cached per stage) ---------- */
  const R = kit.phone ? 1 : 1.5;
  function mk(w, hh, f, o) {
    const c = document.createElement('canvas'); c.width = Math.ceil(w * R); c.height = Math.ceil(hh * R);
    const x = c.getContext('2d'); x.scale(R, R); f(x, w, hh);
    c.ar = hh / w; c.wu = (o && o.wu) || 0.5; c.cw = o && o.cw != null ? o.cw : 0.2; c.ax = o && o.ax != null ? o.ax : 0.5;
    return c;
  }
  const rrect = (x, a, b, w, hh, r) => { x.beginPath(); x.moveTo(a + r, b); x.arcTo(a + w, b, a + w, b + hh, r); x.arcTo(a + w, b + hh, a, b + hh, r); x.arcTo(a, b + hh, a, b, r); x.arcTo(a, b, a + w, b, r); x.closePath(); };
  const fitText = (x, t, cx, cy, maxW, size, weight) => { x.font = `${weight || 900} ${size}px ${FONT}`; const m = x.measureText(t).width; if (m > maxW) x.font = `${weight || 900} ${size * maxW / m}px ${FONT}`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(t, cx, cy); };
  const vgrad = (x, y0, y1, a, b) => { const gr = x.createLinearGradient(0, y0, 0, y1); gr.addColorStop(0, a); gr.addColorStop(1, b); return gr; };

  function palm(x, w, hh) {
    const tx = w * 0.6, ty = hh * 0.2;
    x.lineCap = 'round'; x.strokeStyle = '#7a5230'; x.lineWidth = 11;
    x.beginPath(); x.moveTo(w * 0.45, hh); x.quadraticCurveTo(w * 0.36, hh * 0.5, tx, ty); x.stroke();
    x.strokeStyle = 'rgba(40,20,5,.35)'; x.lineWidth = 2;
    for (let i = 1; i < 10; i++) { const t = i / 10, u = 1 - t, bx = u * u * w * 0.45 + 2 * u * t * w * 0.36 + t * t * tx, by = u * u * hh + 2 * u * t * hh * 0.5 + t * t * ty; x.beginPath(); x.moveTo(bx - 5, by); x.lineTo(bx + 5, by - 2); x.stroke(); }
    const leaves = [[-3.0, 0.5], [-2.45, 0.56], [-1.85, 0.42], [-1.25, 0.4], [-0.65, 0.55], [-0.1, 0.5], [0.45, 0.4], [-3.5, 0.4]];
    leaves.forEach(([a, l], i) => {
      const L = w * l, ex = tx + Math.cos(a) * L, ey = ty + Math.sin(a) * L + L * 0.45, mx = (tx + ex) / 2, my = (ty + ey) / 2 - L * 0.28;
      x.fillStyle = i % 2 ? '#2d8f3f' : '#38a94b';
      x.beginPath(); x.moveTo(tx, ty); x.quadraticCurveTo(mx, my - L * 0.13, ex, ey); x.quadraticCurveTo(mx, my + L * 0.13, tx, ty); x.fill();
      x.strokeStyle = 'rgba(200,255,170,.45)'; x.lineWidth = 1.2; x.beginPath(); x.moveTo(tx, ty); x.quadraticCurveTo(mx, my, ex, ey); x.stroke();
    });
    x.fillStyle = '#5a3a1c'; [[-5, 6], [3, 8], [-1, 12]].forEach(([a, b]) => { x.beginPath(); x.arc(tx + a, ty + b, 4.5, 0, 7); x.fill(); });
  }
  const blobs = (c1, c2, pts) => (x, w, hh) => {
    x.fillStyle = c2; pts.forEach(([a, b, r]) => { x.beginPath(); x.arc(a * w, b * hh, r * w, 0, 7); x.fill(); });
    x.fillStyle = c1; pts.forEach(([a, b, r]) => { x.beginPath(); x.arc(a * w - r * w * 0.2, b * hh - r * w * 0.25, r * w * 0.62, 0, 7); x.fill(); });
  };
  const rock = (c1, c2) => (x, w, hh) => {
    x.fillStyle = 'rgba(0,0,0,.22)'; x.beginPath(); x.ellipse(w / 2, hh - 3, w * 0.48, 5, 0, 0, 7); x.fill();
    x.fillStyle = vgrad(x, 0, hh, c1, c2); x.beginPath(); x.moveTo(4, hh - 2); x.lineTo(w * 0.12, hh * 0.45); x.lineTo(w * 0.35, hh * 0.12); x.lineTo(w * 0.62, hh * 0.05); x.lineTo(w * 0.85, hh * 0.3); x.lineTo(w - 4, hh - 2); x.closePath(); x.fill();
    x.fillStyle = 'rgba(255,255,255,.18)'; x.beginPath(); x.moveTo(w * 0.35, hh * 0.12); x.lineTo(w * 0.62, hh * 0.05); x.lineTo(w * 0.5, hh * 0.45); x.closePath(); x.fill();
  };
  const sign = (word, bg, fg, post, glow) => (x, w, hh) => {
    x.fillStyle = post; x.fillRect(w * 0.18, hh * 0.5, 9, hh * 0.5); x.fillRect(w * 0.78, hh * 0.5, 9, hh * 0.5);
    rrect(x, 4, 4, w - 8, hh * 0.58, 8); x.fillStyle = bg; x.fill();
    x.lineWidth = 4; x.strokeStyle = glow || 'rgba(255,255,255,.85)'; x.stroke();
    if (glow) { x.fillStyle = glow; x.globalAlpha = 0.25; for (let i = 3; i > 0; i--) { x.font = `900 ${hh * 0.24}px ${FONT}`; x.lineWidth = i * 4; x.strokeStyle = glow; x.textAlign = 'center'; x.textBaseline = 'middle'; x.strokeText(word, w / 2, hh * 0.32); } x.globalAlpha = 1; }
    x.fillStyle = fg; fitText(x, word, w / 2, hh * 0.32, w - 30, hh * 0.24);
  };
  const lamp = (left, night, col) => (x, w, hh) => {
    const p = left ? w * 0.18 : w * 0.82, hx = left ? w * 0.78 : w * 0.22, hy = hh * 0.13;
    if (night) { const gr = x.createRadialGradient(hx, hy + 6, 2, hx, hy + 6, w * 0.22); gr.addColorStop(0, col); gr.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = gr; x.fillRect(0, 0, w, hh * 0.4); }
    x.fillStyle = night ? '#3a3858' : '#8a8f99'; x.fillRect(p - 3.5, hh * 0.1, 7, hh * 0.9); x.fillRect(p - 7, hh - 10, 14, 10);
    x.strokeStyle = x.fillStyle; x.lineWidth = 5; x.lineCap = 'round'; x.beginPath(); x.moveTo(p, hh * 0.12); x.quadraticCurveTo(p, hh * 0.06, (p + hx) / 2, hh * 0.08); x.lineTo(hx, hy); x.stroke();
    x.fillStyle = night ? '#fff6d8' : '#e8eef6'; x.beginPath(); x.ellipse(hx, hy + 3, 12, 5, 0, 0, 7); x.fill();
  };
  const chevron = (dir, bg, fg) => (x, w, hh) => {
    x.fillStyle = '#555'; x.fillRect(w / 2 - 3, hh * 0.5, 6, hh * 0.5);
    rrect(x, 3, 3, w - 6, hh * 0.55, 6); x.fillStyle = bg; x.fill();
    x.strokeStyle = fg; x.lineWidth = 7; x.lineJoin = 'miter'; x.lineCap = 'butt';
    for (let i = 0; i < 2; i++) { const cx = w * (0.36 + i * 0.28), cy = hh * 0.3, s = hh * 0.14 * dir; x.beginPath(); x.moveTo(cx - s, cy - hh * 0.16); x.lineTo(cx + s, cy); x.lineTo(cx - s, cy + hh * 0.16); x.stroke(); }
  };
  function hut(word) {
    return (x, w, hh) => {
      x.fillStyle = 'rgba(0,0,0,.2)'; x.fillRect(4, hh - 5, w - 8, 5);
      x.fillStyle = '#e9b872'; x.fillRect(12, hh * 0.38, w - 24, hh * 0.62);
      x.strokeStyle = 'rgba(120,70,20,.35)'; x.lineWidth = 2; for (let y = hh * 0.45; y < hh; y += 9) { x.beginPath(); x.moveTo(12, y); x.lineTo(w - 12, y); x.stroke(); }
      for (let i = 0; i < 8; i++) { x.fillStyle = i % 2 ? '#fff' : '#e8453c'; x.beginPath(); const a = 4 + i * (w - 8) / 8, b = a + (w - 8) / 8; x.moveTo(a, hh * 0.38); x.lineTo(b, hh * 0.38); x.lineTo(b - 6, hh * 0.18); x.lineTo(a + 6 - (i === 0 ? 6 : 0), hh * 0.18); x.fill(); }
      x.fillStyle = '#2a6aa8'; x.fillRect(4, hh * 0.06, w - 8, hh * 0.13);
      x.fillStyle = '#fff'; fitText(x, word, w / 2, hh * 0.125, w - 20, hh * 0.1);
      x.fillStyle = '#5a3418'; x.fillRect(w * 0.42, hh * 0.6, w * 0.16, hh * 0.4);
      x.fillStyle = '#7fd0ff'; x.fillRect(w * 0.14, hh * 0.52, w * 0.2, hh * 0.18); x.fillRect(w * 0.66, hh * 0.52, w * 0.2, hh * 0.18);
    };
  }
  function cactus(x, w, hh) {
    x.lineCap = 'round'; x.strokeStyle = '#3c8a48'; x.lineWidth = w * 0.2;
    x.beginPath(); x.moveTo(w / 2, hh - 4); x.lineTo(w / 2, hh * 0.1); x.stroke();
    x.lineWidth = w * 0.13; x.beginPath(); x.moveTo(w / 2, hh * 0.58); x.lineTo(w * 0.18, hh * 0.58); x.lineTo(w * 0.18, hh * 0.3); x.stroke();
    x.beginPath(); x.moveTo(w / 2, hh * 0.45); x.lineTo(w * 0.82, hh * 0.45); x.lineTo(w * 0.82, hh * 0.2); x.stroke();
    x.strokeStyle = 'rgba(200,255,190,.35)'; x.lineWidth = 2; x.beginPath(); x.moveTo(w * 0.47, hh * 0.92); x.lineTo(w * 0.47, hh * 0.1); x.moveTo(w * 0.16, hh * 0.55); x.lineTo(w * 0.16, hh * 0.3); x.moveTo(w * 0.8, hh * 0.42); x.lineTo(w * 0.8, hh * 0.2); x.stroke();
    x.fillStyle = '#ff6fa8'; x.beginPath(); x.arc(w / 2, hh * 0.07, 5, 0, 7); x.fill();
  }
  function deadTree(seed) {
    return (x, w, hh) => {
      const r = rng(seed); x.strokeStyle = '#5b3b2a'; x.lineCap = 'round';
      const br = (a, b, ang, len, wd, d) => { const c = a + Math.cos(ang) * len, e = b + Math.sin(ang) * len; x.lineWidth = wd; x.beginPath(); x.moveTo(a, b); x.lineTo(c, e); x.stroke(); if (d > 0) { br(c, e, ang - 0.4 - r() * 0.3, len * 0.7, wd * 0.65, d - 1); br(c, e, ang + 0.4 + r() * 0.3, len * 0.68, wd * 0.65, d - 1); } };
      br(w / 2, hh, -Math.PI / 2, hh * 0.38, 9, 3);
    };
  }
  function building(hh0, seed) {
    return (x, w, hh) => {
      const r = rng(seed), body = ['#1d1a3d', '#231a40', '#1a2140'][seed % 3];
      x.fillStyle = vgrad(x, 0, hh, body, '#0b0a1c'); x.fillRect(6, 24, w - 12, hh - 24);
      x.fillStyle = '#2d2860'; x.fillRect(6, 24, w - 12, 4);
      x.strokeStyle = '#3a3470'; x.lineWidth = 3; x.beginPath(); x.moveTo(w * 0.7, 24); x.lineTo(w * 0.7, 2); x.stroke();
      x.fillStyle = '#ff3355'; x.beginPath(); x.arc(w * 0.7, 3, 3, 0, 7); x.fill();
      const cols = 5, cw = (w - 32) / cols;
      for (let y = 38; y < hh - 26; y += 22) for (let c = 0; c < cols; c++) { const v = r(); x.fillStyle = v < 0.28 ? '#ffd76a' : v < 0.38 ? '#7ef2ff' : v < 0.44 ? '#ff7ad9' : '#28264e'; x.fillRect(16 + c * cw + 2, y, cw - 6, 12); }
      x.fillStyle = ['#ff2fd6', '#25e8ff', '#ffd23f'][seed % 3]; x.fillRect(6, hh - 22, w - 12, 3);
    };
  }
  function barrier(x, w, hh) {
    x.save(); rrect(x, 2, 4, w - 4, hh - 8, 5); x.clip();
    for (let i = -2; i < 12; i++) { x.fillStyle = i % 2 ? '#141428' : '#ff2fd6'; x.beginPath(); x.moveTo(i * 16, hh); x.lineTo(i * 16 + 16, hh); x.lineTo(i * 16 + 34, 0); x.lineTo(i * 16 + 18, 0); x.fill(); }
    x.restore(); x.fillStyle = '#25e8ff'; x.fillRect(2, 2, w - 4, 3);
  }
  function gate(kind, st) {
    return (x, w, hh) => {
      x.fillStyle = '#d9dde6'; x.fillRect(16, 40, 14, hh - 40); x.fillRect(w - 30, 40, 14, hh - 40);
      x.fillStyle = 'rgba(0,0,0,.25)'; x.fillRect(26, 40, 4, hh - 40); x.fillRect(w - 20, 40, 4, hh - 40);
      if (kind === 2) {
        const q = 14; for (let i = 0; i < (w - 20) / q; i++) for (let j = 0; j < 4; j++) { x.fillStyle = (i + j) % 2 ? '#111' : '#fff'; x.fillRect(10 + i * q, 8 + j * q, q, q); }
        rrect(x, w / 2 - 110, 6, 220, 60, 10); x.fillStyle = '#111'; x.fill(); x.fillStyle = '#fff'; fitText(x, 'FINISH', w / 2, 37, 200, 40);
      } else {
        rrect(x, 8, 6, w - 16, 60, 12); x.fillStyle = vgrad(x, 6, 66, st.accent, '#2a1030'); x.fill();
        x.lineWidth = 4; x.strokeStyle = '#ffd23f'; x.stroke();
        x.fillStyle = '#fff'; fitText(x, 'CHECKPOINT', w / 2, 37, w - 60, 38);
      }
    };
  }
  function car(col, kind, stripe) {
    const dark = mix(col, '#000000', 0.38), lite = mix(col, '#ffffff', 0.3);
    if (kind === 'van') return mk(150, 128, (x, w, hh) => {
      x.fillStyle = 'rgba(0,0,0,.35)'; x.beginPath(); x.ellipse(w / 2, hh - 5, w * 0.48, 6, 0, 0, 7); x.fill();
      x.fillStyle = '#111'; rrect(x, 12, hh - 28, 26, 26, 5); x.fill(); rrect(x, w - 38, hh - 28, 26, 26, 5); x.fill();
      rrect(x, 4, 8, w - 8, hh - 26, 10); x.fillStyle = vgrad(x, 8, hh - 18, lite, dark); x.fill();
      x.fillStyle = 'rgba(0,0,0,.3)'; x.fillRect(w / 2 - 1, 16, 2, hh - 44);
      x.fillStyle = vgrad(x, 16, 46, '#6c86ab', '#1c2333'); x.fillRect(14, 16, w / 2 - 20, 30); x.fillRect(w / 2 + 6, 16, w / 2 - 20, 30);
      x.fillStyle = '#ff3030'; x.fillRect(6, 58, 8, 26); x.fillRect(w - 14, 58, 8, 26);
      x.fillStyle = '#1a1a1a'; x.fillRect(4, hh - 26, w - 8, 9); x.fillStyle = '#eee'; x.fillRect(w / 2 - 14, hh - 40, 28, 10);
    }, { wu: 0.3, cw: 0.3 });
    if (kind === 'truck') return mk(170, 168, (x, w, hh) => {
      x.fillStyle = 'rgba(0,0,0,.35)'; x.beginPath(); x.ellipse(w / 2, hh - 5, w * 0.48, 6, 0, 0, 7); x.fill();
      x.fillStyle = '#111'; rrect(x, 12, hh - 30, 34, 28, 5); x.fill(); rrect(x, w - 46, hh - 30, 34, 28, 5); x.fill();
      x.fillStyle = vgrad(x, 4, hh - 30, lite, dark); x.fillRect(4, 4, w - 8, hh - 34);
      x.fillStyle = 'rgba(255,255,255,.85)'; x.fillRect(4, hh * 0.4, w - 8, 10); x.fillStyle = 'rgba(0,0,0,.25)'; x.fillRect(w / 2 - 1, 8, 2, hh - 44);
      x.fillStyle = '#ff3030'; x.fillRect(8, hh - 48, 18, 8); x.fillRect(w - 26, hh - 48, 18, 8);
      x.fillStyle = '#222'; x.fillRect(4, hh - 34, w - 8, 8); x.fillRect(14, hh - 26, 6, 18); x.fillRect(w - 20, hh - 26, 6, 18);
    }, { wu: 0.34, cw: 0.34 });
    return mk(170, 92, (x, w, hh) => {
      x.fillStyle = 'rgba(0,0,0,.38)'; x.beginPath(); x.ellipse(w / 2, hh - 5, w * 0.48, 6, 0, 0, 7); x.fill();
      x.fillStyle = '#121212'; rrect(x, 10, 52, 32, 36, 6); x.fill(); rrect(x, w - 42, 52, 32, 36, 6); x.fill();
      x.fillStyle = vgrad(x, 36, 82, lite, dark);
      x.beginPath(); x.moveTo(6, 74); x.lineTo(8, 48); x.quadraticCurveTo(10, 37, 22, 36); x.lineTo(148, 36); x.quadraticCurveTo(160, 37, 162, 48); x.lineTo(164, 74); x.quadraticCurveTo(164, 82, 156, 82); x.lineTo(14, 82); x.quadraticCurveTo(6, 82, 6, 74); x.fill();
      x.fillStyle = dark; x.beginPath(); x.moveTo(30, 38); x.lineTo(46, 12); x.quadraticCurveTo(49, 8, 55, 8); x.lineTo(115, 8); x.quadraticCurveTo(121, 8, 124, 12); x.lineTo(140, 38); x.closePath(); x.fill();
      x.fillStyle = vgrad(x, 14, 36, '#7891b8', '#18202e'); x.beginPath(); x.moveTo(41, 35); x.lineTo(53, 14); x.lineTo(117, 14); x.lineTo(129, 35); x.closePath(); x.fill();
      x.fillStyle = 'rgba(255,255,255,.18)'; x.beginPath(); x.moveTo(56, 14); x.lineTo(70, 14); x.lineTo(56, 35); x.lineTo(44, 35); x.fill();
      if (stripe) { x.fillStyle = stripe; x.fillRect(72, 8, 8, 74); x.fillRect(90, 8, 8, 74); }
      x.fillStyle = '#161616'; x.fillRect(4, 27, w - 8, 7); x.fillRect(38, 33, 6, 6); x.fillRect(w - 44, 33, 6, 6);
      x.fillStyle = '#d4141c'; rrect(x, 14, 46, 36, 11, 3); x.fill(); rrect(x, w - 50, 46, 36, 11, 3); x.fill();
      x.fillStyle = '#ff8a8a'; x.fillRect(18, 48, 28, 3); x.fillRect(w - 46, 48, 28, 3);
      x.fillStyle = '#f2f2f2'; x.fillRect(w / 2 - 15, 60, 30, 12); x.fillStyle = 'rgba(0,0,0,.45)'; x.fillRect(10, 74, w - 20, 7);
      x.fillStyle = '#3a3a3a'; x.beginPath(); x.arc(58, 80, 4, 0, 7); x.arc(112, 80, 4, 0, 7); x.fill();
    }, { wu: PW, cw: PW });
  }
  const flame = mk(40, 60, (x, w, hh) => {
    const gr = x.createRadialGradient(w / 2, hh * 0.3, 1, w / 2, hh * 0.4, hh * 0.55); gr.addColorStop(0, '#ffffff'); gr.addColorStop(0.25, '#8ae8ff'); gr.addColorStop(0.6, 'rgba(60,120,255,.6)'); gr.addColorStop(1, 'rgba(60,80,255,0)');
    x.fillStyle = gr; x.beginPath(); x.ellipse(w / 2, hh * 0.4, w * 0.45, hh * 0.45, 0, 0, 7); x.fill();
  });
  const PLAYER = car('#e2483c', 'racer', '#ffffff');
  const CARS = { racer: ['#2e7cf6', '#ffcc29', '#27b36a', '#9b5cf6', '#ff8a1a', '#16c3c9', '#f2f2f2'].map(c => car(c, 'racer')), van: [car('#e8e3d6', 'van'), car('#5b7a9c', 'van')], truck: [car('#3a6ea5', 'truck'), car('#c0392b', 'truck')] };

  function stageArt(st, i) {
    const A = {}, night = i === 2;
    A.cpGate = mk(620, 230, gate(1, st), { wu: 2.9, cw: 0 }); A.finGate = mk(620, 230, gate(2, st), { wu: 2.9, cw: 0 });
    A.signs = st.words.map((wd, k) => night
      ? mk(230, 150, sign(wd, '#0c0a1c', '#ffffff', '#2b2846', ['#ff2fd6', '#25e8ff', '#ffd23f'][k % 3]), { wu: 0.95, cw: 0.5 })
      : mk(230, 150, sign(wd, ['#ffd23f', '#2a6aa8', '#e8453c', '#ffffff', '#27b36a'][k % 5], k % 5 === 0 || k % 5 === 3 ? '#1a1a1a' : '#ffffff', '#6b5a48'), { wu: 0.9, cw: 0.5 }));
    A.chevR = mk(100, 110, night ? chevron(1, '#0c0a1c', '#ff2fd6') : chevron(1, '#ffcf1f', '#111'), { wu: 0.3, cw: 0.1 });
    A.chevL = mk(100, 110, night ? chevron(-1, '#0c0a1c', '#ff2fd6') : chevron(-1, '#ffcf1f', '#111'), { wu: 0.3, cw: 0.1 });
    if (i === 0) {
      A.palm = mk(140, 220, palm, { wu: 0.75, cw: 0.12 });
      A.bush = mk(120, 70, blobs('#5cc15a', '#2f8a3a', [[0.25, 0.7, 0.24], [0.5, 0.52, 0.3], [0.75, 0.7, 0.22], [0.5, 0.78, 0.25]]), { wu: 0.45, cw: 0 });
      A.rock = mk(120, 70, rock('#b9b2a6', '#6f675c'), { wu: 0.4, cw: 0.32 });
      A.hut = mk(200, 150, hut('KELPO CAFE'), { wu: 1, cw: 0.8 });
      A.lampL = mk(110, 280, lamp(true, false), { wu: 0.5, cw: 0.08, ax: 0.18 }); A.lampR = mk(110, 280, lamp(false, false), { wu: 0.5, cw: 0.08, ax: 0.82 });
    } else if (i === 1) {
      A.cactus = mk(100, 180, cactus, { wu: 0.42, cw: 0.15 });
      A.rock = mk(150, 80, rock('#c8653e', '#6e2f22'), { wu: 0.6, cw: 0.45 });
      A.tree = mk(130, 180, deadTree(5), { wu: 0.55, cw: 0.08 });
      A.bush = mk(110, 50, blobs('#b9a35a', '#7b6a34', [[0.3, 0.7, 0.22], [0.55, 0.6, 0.26], [0.78, 0.72, 0.18]]), { wu: 0.4, cw: 0 });
    } else {
      A.bld = [mk(200, 380, building(380, 1), { wu: 1.2, cw: 1 }), mk(200, 300, building(300, 2), { wu: 1.15, cw: 1 }), mk(200, 440, building(440, 3), { wu: 1.25, cw: 1 })];
      A.lampL = mk(110, 280, lamp(true, true, 'rgba(255,120,240,.75)'), { wu: 0.5, cw: 0.08, ax: 0.18 }); A.lampR = mk(110, 280, lamp(false, true, 'rgba(90,230,255,.75)'), { wu: 0.5, cw: 0.08, ax: 0.82 });
      A.barrier = mk(140, 46, barrier, { wu: 0.55, cw: 0.5 });
    }
    return A;
  }

  /* ---------- background layers ---------- */
  const FW = 1024;
  let sky = null, far = null, near = null;
  function makeSky() {
    if (!st) return;
    const hh = HZ + 40, r = rng(st.seed + 5);
    sky = mk(W, hh, (x, w) => {
      const gr = x.createLinearGradient(0, 0, 0, HZ + 10); st.sky.forEach(([o, c]) => gr.addColorStop(o, c)); x.fillStyle = gr; x.fillRect(0, 0, w, hh);
      if (stI === 2 || stI === 1) for (let k = 0; k < (stI === 2 ? 90 : 30); k++) { x.fillStyle = `rgba(255,255,255,${0.25 + r() * 0.6})`; const s = r() < 0.15 ? 2 : 1.2; x.fillRect(r() * w, r() * HZ * (stI === 2 ? 0.8 : 0.35), s, s); }
      if (stI === 1) {
        const cx = w * 0.5, cy = HZ - 30, R0 = 74; const sg = x.createLinearGradient(0, cy - R0, 0, cy + R0); sg.addColorStop(0, '#fff3a6'); sg.addColorStop(1, '#ff5a7a');
        x.save(); x.beginPath(); x.arc(cx, cy, R0, 0, 7); x.clip(); x.fillStyle = sg; x.fillRect(cx - R0, cy - R0, R0 * 2, R0 * 2);
        x.fillStyle = '#e8566a'; for (let k = 0; k < 6; k++) x.fillRect(cx - R0, cy + 6 + k * 11, R0 * 2, 2 + k * 1.2); x.restore();
      }
      if (stI === 2) { x.fillStyle = '#f4ecff'; x.beginPath(); x.arc(w * 0.78, HZ * 0.3, 22, 0, 7); x.fill(); x.fillStyle = '#12072e'; x.beginPath(); x.arc(w * 0.78 + 9, HZ * 0.3 - 6, 20, 0, 7); x.fill(); }
      if (stI === 0) { const sg = x.createRadialGradient(w * 0.2, HZ * 0.25, 4, w * 0.2, HZ * 0.25, 60); sg.addColorStop(0, 'rgba(255,255,240,1)'); sg.addColorStop(0.25, 'rgba(255,250,210,.8)'); sg.addColorStop(1, 'rgba(255,250,210,0)'); x.fillStyle = sg; x.fillRect(0, 0, w, HZ); }
    });
    sky.lw = W; sky.lh = hh;
  }
  function makeLayers() {
    const r = rng(st.seed + 9), TAU = Math.PI * 2;
    const ridge = (x, hh, base, amp, fr, col, fade) => {
      x.fillStyle = col; x.beginPath(); x.moveTo(0, hh);
      for (let px = 0; px <= FW; px += 8) { let y = 0; fr.forEach(([f, a, p]) => { y += Math.sin(px / FW * TAU * f + p) * a; }); x.lineTo(px, base - amp - y); }
      x.lineTo(FW, hh); x.fill();
      if (fade) { x.fillStyle = vgrad(x, hh - 26, hh, 'rgba(0,0,0,0)', fade); x.fillRect(0, hh - 26, FW, 26); }
    };
    if (stI === 0) {
      far = mk(FW, 150, x => {
        x.fillStyle = 'rgba(255,255,255,.9)';
        for (let k = 0; k < 9; k++) { const cx = (k + r() * 0.6) * FW / 9, cy = 22 + r() * 50, s = 14 + r() * 14; [[0, 0, 1], [s, 4, 0.8], [-s, 5, 0.7], [s * 0.4, -s * 0.4, 0.75]].forEach(([a, b, m]) => { for (let o = -FW; o <= FW; o += FW) { x.beginPath(); x.arc(cx + a + o, cy + b, s * m, 0, 7); x.fill(); } }); }
        ridge(x, 150, 150, 26, [[2, 16, 1], [5, 8, 2], [9, 4, 0]], st.far, st.fog);
      });
      near = mk(FW, 80, x => ridge(x, 80, 80, 16, [[3, 9, 0.5], [7, 5, 1.7]], st.near, mix(st.fog, st.near, 0.5)));
    } else if (stI === 1) {
      far = mk(FW, 150, x => {
        x.fillStyle = st.far; x.beginPath(); x.moveTo(0, 150);
        const mesas = [[0.05, 0.16, 70], [0.3, 0.12, 52], [0.5, 0.2, 82], [0.78, 0.14, 60]];
        let px = 0; mesas.forEach(([c, wd, ht]) => { const a = c * FW, b = (c + wd) * FW; x.lineTo(a, 150); x.lineTo(a + 16, 150 - ht); x.lineTo(b - 16, 150 - ht); x.lineTo(b, 150); px = b; });
        x.lineTo(FW, 150); x.fill();
        x.fillStyle = vgrad(x, 124, 150, 'rgba(0,0,0,0)', st.fog); x.fillRect(0, 124, FW, 26);
      });
      near = mk(FW, 80, x => ridge(x, 80, 80, 14, [[2, 8, 0.2], [6, 5, 1.1], [11, 2, 0]], st.near, mix(st.fog, st.near, 0.45)));
    } else {
      const skyline = (x, hh, col, n, win, minH, maxH) => {
        for (let k = 0; k < n; k++) {
          const bw = 30 + r() * 60, bx = r() * FW, bh = minH + r() * (maxH - minH);
          for (let o = -FW; o <= FW; o += FW) {
            if (bx + o > FW || bx + bw + o < 0) continue;
            x.fillStyle = col; x.fillRect(bx + o, hh - bh, bw, bh);
            if (win) { const rs = rng(k * 31 + 7); for (let yy = hh - bh + 6; yy < hh - 8; yy += 9) for (let xx = bx + o + 4; xx < bx + o + bw - 6; xx += 8) if (rs() < 0.3) { x.fillStyle = rs() < 0.7 ? 'rgba(255,215,110,.85)' : 'rgba(120,240,255,.85)'; x.fillRect(xx, yy, 3, 4); } }
          }
        }
      };
      far = mk(FW, 150, x => { skyline(x, 150, st.far, 26, false, 40, 120); x.fillStyle = vgrad(x, 110, 150, 'rgba(0,0,0,0)', st.fog); x.fillRect(0, 110, FW, 40); });
      near = mk(FW, 110, x => { skyline(x, 110, st.near, 22, true, 30, 100); x.fillStyle = '#ff2fd6'; x.fillRect(0, 108, FW, 2); });
    }
    far.lw = FW; far.lh = far.height / R; near.lw = FW; near.lh = near.height / R;
  }

  /* ---------- track ---------- */
  const ARTS = [];
  let st = null, stI = -1, art = null, segs = [], N = 0, LEN = 1, FC = null, fogIdx = new Uint8Array(256), fogA = new Float32Array(FOGN);
  const newPt = (y, z) => ({ y, z, cz: 0, sc: 0, sx: 0, sy: 0, sw: 0 });
  function buildTrack() {
    segs = [];
    const lastY = () => (segs.length ? segs[segs.length - 1].p2.y : 0);
    const add = (curve, y) => { const n = segs.length; segs.push({ i: n, curve, p1: newPt(lastY(), n * SEG), p2: newPt(y, (n + 1) * SEG), light: Math.floor(n / RUMBLE) % 2, spr: [], clip: 0, gate: 0 }); };
    const sharp = [];
    const road = (len, curve, hill) => {
      const enter = Math.round(len / 4), leave = enter, hold = len - enter * 2, sy = lastY(), ey = sy + hill * SEG, tot = len;
      if (Math.abs(curve) >= 3) sharp.push([segs.length, curve]);
      for (let n = 0; n < enter; n++) add(easeIn(0, curve, n / enter), easeIO(sy, ey, n / tot));
      for (let n = 0; n < hold; n++) add(curve, easeIO(sy, ey, (enter + n) / tot));
      for (let n = 0; n < leave; n++) add(easeIO(curve, 0, n / leave), easeIO(sy, ey, (enter + hold + n) / tot));
    };
    st.spec.forEach(([l, c, hl]) => road(Math.round(l * 1.6), c, hl));
    road(60, 0, -lastY() / SEG);
    N = segs.length; LEN = N * SEG;
    return sharp;
  }
  function decorate(sharp) {
    const r = rng(st.seed), A = art, side = () => (r() < 0.5 ? -1 : 1);
    const put = (n, img, o) => { const s = segs[mod(n, N)]; if (s.spr.length < 4 && !s.gate) s.spr.push({ img, o }); };
    for (let k = 0; k < 3; k++) segs[(START + Math.round(k * N / 3)) % N].gate = k ? 1 : 2;
    segs[(START + 1) % N].gate = 3;
    sharp.forEach(([s0, c]) => { for (let k = 0; k < 4; k++) put(s0 + k * 6, c > 0 ? A.chevR : A.chevL, c > 0 ? -1.3 : 1.3); });
    for (let n = 6; n < N; n++) {
      if (stI === 0) {
        if (n % 9 === 0) { const sd = side(); put(n, A.palm, sd * (1.45 + r() * 1.2)); if (r() < 0.6) put(n + 4, A.palm, -sd * (1.6 + r() * 1.8)); }
        if (r() < 0.1) put(n, A.bush, side() * (1.35 + r() * 2.5));
        if (n % 70 === 35) put(n, A.signs[(n / 70 | 0) % A.signs.length], side() * 1.6);
        if (n % 130 === 70) put(n, A.hut, side() * 2.3);
        if (n % 30 === 15) put(n, n % 60 === 15 ? A.lampL : A.lampR, n % 60 === 15 ? -1.15 : 1.15);
        if (r() < 0.025) put(n, A.rock, side() * (1.3 + r() * 1.5));
      } else if (stI === 1) {
        if (n % 6 === 0 && r() < 0.6) put(n, A.cactus, side() * (1.35 + r() * 2.8));
        if (r() < 0.05) put(n, A.rock, side() * (1.45 + r() * 2.5));
        if (r() < 0.07) put(n, A.bush, side() * (1.3 + r() * 2.5));
        if (n % 45 === 20) put(n, A.tree, side() * (1.5 + r()));
        if (n % 80 === 40) put(n, A.signs[(n / 80 | 0) % A.signs.length], side() * 1.6);
      } else {
        if (n % 24 === 0) put(n, A.lampL, -1.15); else if (n % 24 === 12) put(n, A.lampR, 1.15);
        if (n % 5 === 0) put(n, A.bld[(r() * 3) | 0], -(1.85 + r() * 0.9)); else if (n % 5 === 2) put(n, A.bld[(r() * 3) | 0], 1.85 + r() * 0.9);
        if (n % 50 === 25) put(n, A.signs[(n / 50 | 0) % A.signs.length], side() * 1.6);
        if (r() < 0.035) put(n, A.barrier, side() * 1.42);
      }
    }
  }
  function fogTab(c) { const o = []; for (let i = 0; i < FOGN; i++) o.push(mix(c, st.fog, i / (FOGN - 1))); return o; }
  function setFog() {
    for (let n = 0; n < 256; n++) { const d = n / DRAW, f = 1 - Math.exp(-d * d * 3.4); fogIdx[n] = Math.min(FOGN - 1, Math.round(f * (FOGN - 1) * 1.05)); }
    for (let i = 0; i < FOGN; i++) fogA[i] = clamp(1.25 - i / (FOGN - 1) * 1.3, 0, 1);
  }
  function loadStage(i) {
    if (stI === i && segs.length) return;
    stI = i; st = STAGES[i]; art = ARTS[i] || (ARTS[i] = stageArt(st, i));
    decorate(buildTrack());
    FC = { g: [fogTab(st.grass[0]), fogTab(st.grass[1])], r: [fogTab(st.rumble[0]), fogTab(st.rumble[1])], d: [fogTab(st.road[0]), fogTab(st.road[1])], l: fogTab(st.lane) };
    setFog(); makeSky(); makeLayers();
    root.style.background = st.fog;
  }

  /* ---------- race state ---------- */
  let state = 'menu', pd = 0, pz = 0, px = 0, speed = 0, steerV = 0, nitro = 0.5, boosting = false, braking = false, off = false;
  let timeLeft = 0, raceT = 0, nextCP = 1, lap = 1, pos = 8, bonus = 10, cd = 0, wob = 0, hitCD = 0, flash = 0, skyOff = 0, t = 0, endT = 0, prevState = 'race', lastBeep = 0;
  const cars = [], P = { z: 0, x: 0, sp: 0, w: PW };
  const MSG = [0, 1, 2].map(() => ({ txt: '', t: 0, col: '#fff', big: 0 }));
  const PART = Array.from({ length: 40 }, () => ({ x: 0, y: 0, vx: 0, vy: 0, l: 0, c: '' }));
  function say(txt, col, big) { for (const o of MSG) if (o.t > 0.3 && o.txt === txt) { o.t = 1.6; return; } let m = MSG[0]; MSG.forEach(o => { if (o.t < m.t) m = o; }); m.txt = txt; m.col = col || '#fff'; m.big = big ? 1 : 0; m.t = 1.6; }
  function puff(x, y, n, col, sp) { for (let i = 0, k = 0; i < PART.length && k < n; i++) { const p = PART[i]; if (p.l > 0) continue; k++; p.x = x + (Math.random() - 0.5) * 30; p.y = y; p.vx = (Math.random() - 0.5) * sp; p.vy = -Math.random() * sp * 0.6; p.l = 0.4 + Math.random() * 0.4; p.c = col; } }
  function resetRace() {
    const r = rng(st.seed * 7 + 1);
    cars.length = 0;
    for (let j = 0; j < 7; j++) {
      const base = st.rv[0] + (st.rv[1] - st.rv[0]) * ((j * 3) % 7) / 6;
      cars.push({ rival: true, d: -2 * SEG - j * 1.3 * SEG, x: j % 2 ? 0.45 : -0.45, lane: j % 2 ? 0.45 : -0.45, base, sp: 0, img: CARS.racer[j], w: PW, z: 0, rel: 0, n: -1, go: 0.05 + r() * 0.35 });
    }
    for (let k = 0; k < st.traffic; k++) {
      const kind = r() < 0.35 ? 'truck' : 'van', ln = [-0.6, 0, 0.6][(r() * 3) | 0], img = CARS[kind][(r() * 2) | 0];
      cars.push({ rival: false, d: LEN * (k + 1) / (st.traffic + 1) + r() * SEG * 8, x: ln, lane: ln, base: 0.36 + r() * 0.14, sp: 0, img, w: img.wu, z: 0, rel: 0, n: -1, go: 0 });
    }
    pd = -2 * SEG - 7.6 * 1.3 * SEG; px = 0; speed = 0; steerV = 0; nitro = 0.5; wob = 0; hitCD = 0;
    bonus = (LEN / 3) / (MAXS * st.pace); timeLeft = bonus + 6; raceT = 0; nextCP = 1; lap = 1; pos = 8; endT = 0;
    MSG.forEach(m => { m.t = 0; }); PART.forEach(p => { p.l = 0; });
    cars.forEach(c => { c.z = mod(START * SEG + c.d, LEN); c.rel = c.d - pd; });
    pz = mod(START * SEG + pd, LEN);
  }
  const segAt = z => segs[Math.floor(mod(z, LEN) / SEG) % N];

  /* ---------- simulation ---------- */
  function tick(s) {
    t += s; hitCD -= s; if (flash > 0) flash -= s * 4;
    for (const m of MSG) if (m.t > 0) m.t -= s;
    for (const p of PART) if (p.l > 0) { p.l -= s; p.x += p.vx * s; p.y += p.vy * s; p.vy += 300 * s; }
    if (wob > 0) wob = Math.max(0, wob - s * 1.3);
    const racing = state === 'race', pseg = segAt(pz), pct = speed / MAXS;
    let steer = 0, gas = 0, brk = 0, nit = 0;
    if (racing) {
      steer = (inp.r || tch.r ? 1 : 0) - (inp.l || tch.l ? 1 : 0);
      brk = inp.d || tch.b ? 1 : 0; nit = inp.n || tch.n ? 1 : 0;
      gas = !brk && (inp.u || tch.g || (touch && autoGas)) ? 1 : 0;
    } else if (state !== 'count') {
      const target = state === 'over' ? 0 : MAXS * (state === 'done' ? 0.55 : 0.62);
      gas = speed < target ? 1 : 0; brk = state === 'over' && speed > 0 ? 1 : 0;
      steer = clamp((Math.sin(t * 0.21) * 0.35 - px) * 3 + pct * pseg.curve * CENTRI, -1, 1);
    }
    braking = !!brk && speed > 0;
    steerV += (steer - steerV) * Math.min(1, s * 11);
    const dx = s * 2.4 * pct;
    px += dx * steerV;
    px -= dx * pct * pseg.curve * CENTRI;
    boosting = !!(nit && nitro > 0.01 && speed > MAXS * 0.2 && racing);
    if (boosting) nitro = Math.max(0, nitro - s * 0.3); else if (racing) nitro = Math.min(1, nitro + s * 0.018);
    const top = boosting ? MAXS * 1.32 : MAXS;
    if (gas || boosting) speed += (boosting ? ACCEL * 1.9 : ACCEL * (1.2 - 0.6 * pct)) * s;
    else if (brk) speed += BRAKE * s; else speed += DECEL * s;
    if (speed > top) speed = Math.max(top, speed + DECEL * 1.4 * s);
    off = Math.abs(px) > 1;
    if (off && speed > OFFLIM) { speed += OFFDEC * s; if (Math.random() < 0.6) puff(W / 2 + (Math.random() - 0.5) * PW * W, H - 8, 1, st.dust, 120); }
    speed = clamp(speed, 0, MAXS * 1.32);
    px = clamp(px, -2.6, 2.6);
    if (off) for (const sp of pseg.spr) { const c = sp.img.cw; if (c && Math.abs(px - sp.o) < (PW + c) / 2) { crash(sp.o, 0.22); break; } }

    const old = pd; pd += speed * s; pz = mod(START * SEG + pd, LEN);
    skyOff += 0.0016 * pseg.curve * (pd - old) / SEG;
    P.z = pz; P.x = px; P.sp = speed;

    // other cars
    let ahead = 0;
    for (const c of cars) {
      ai(c, s);
      let r2 = c.d - pd;
      if (!c.rival) { if (r2 > LEN / 2) { c.d -= LEN; r2 -= LEN; c.rel = r2; } else if (r2 < -LEN / 2) { c.d += LEN; r2 += LEN; c.rel = r2; } }
      const over = Math.abs(c.x - px) < (c.w + PW) * 0.46;
      if (over && speed > c.sp && ((r2 >= -SEG * 0.3 && r2 <= SEG * 0.5) || (c.rel > 0 && r2 < 0))) {
        speed = c.sp * 0.82; pd = c.d - SEG * 0.5; pz = mod(START * SEG + pd, LEN); r2 = SEG * 0.5;
        px += px < c.x ? -0.1 : 0.1; crash(null, 0.55);
      } else if (over && c.sp > speed && c.rel < 0 && r2 >= -SEG * 0.3 && r2 <= SEG * 0.5) {
        c.d = pd - SEG * 0.35; c.sp = speed * 0.95; r2 = -SEG * 0.35;
      } else if (racing && c.rel > 0 && r2 <= 0) {
        if (c.rival) { nitro = Math.min(1, nitro + 0.12); say('OVERTAKE  +NITRO', '#7ef2ff'); kit.sfx('tap', 'light'); }
        else { nitro = Math.min(1, nitro + 0.05); say('PASSED', '#ffffff'); }
      }
      c.rel = r2;
      if (c.rival && c.d > pd) ahead++;
    }
    if (racing) {
      pos = ahead + 1; raceT += s * 1000; timeLeft -= s;
      while (pd >= nextCP * LEN / 3) {
        if (nextCP >= LAPS * 3) { finish(); break; }
        timeLeft += bonus; nitro = Math.min(1, nitro + 0.2); flash = calm() ? 0 : 1;
        if (nextCP % 3 === 0) { lap++; say(lap === LAPS ? 'FINAL LAP' : 'LAP ' + lap, '#ffd23f', 1); kit.sfx('charge', 'success'); }
        else kit.sfx('ding', 'light');
        say('CHECKPOINT  +' + bonus.toFixed(1) + 's', '#7dff9a', 1);
        nextCP++;
      }
      if (state === 'race') {
        if (timeLeft < 5.5 && Math.ceil(timeLeft) !== lastBeep && timeLeft > 0) { lastBeep = Math.ceil(timeLeft); kit.sfx('click'); }
        if (timeLeft <= 0) { timeLeft = 0; timeUp(); }
      }
    } else if (state === 'count') {
      const before = Math.ceil(cd); cd -= s;
      if (Math.ceil(cd) !== before && cd > 0) kit.sfx('click', 'light');
      if (cd <= 0) { state = 'race'; say('GO!', '#7dff9a', 1); kit.sfx('charge', 'medium'); }
    } else if ((state === 'over' || state === 'done') && endT > 0) {
      endT -= s; if (endT <= 0) endCard();
    }
  }
  function crash(o, k) {
    if (o !== null) { speed = Math.min(speed, MAXS * 0.12); px += px < o ? -0.18 : 0.18; }
    wob = Math.max(wob, k + 0.25);
    if (hitCD <= 0) {
      hitCD = 0.6; puff(W / 2, H - 30, 10, '#ffd27a', 260);
      if (state === 'race') { kit.sfx('error', 'heavy'); say('CRASH', '#ff6a5a'); }
    }
  }
  function ai(c, s) {
    const seg = segAt(c.z);
    if (state === 'count') return;
    if (c.go > 0 && state === 'race') { c.go -= s; return; }
    let tgt = c.base * MAXS * (1 - Math.abs(seg.curve) * 0.018);
    if (c.rival) { const gap = c.d - pd; tgt *= 1 + (lap - 1) * 0.02; if (gap < -LEN * 0.08) tgt *= 1.05; else if (gap > LEN * 0.1) tgt *= 0.92; }
    let dir = 0;
    for (let i = -1; i < cars.length; i++) {
      const o = i < 0 ? P : cars[i]; if (o === c) continue;
      const r = mod(o.z - c.z, LEN);
      if (r > 0 && r < SEG * 18 && o.sp < c.sp + 50 && Math.abs(o.x - c.x) < (o.w + c.w) * 0.62) {
        if (r < SEG * 2.5) tgt = Math.min(tgt, o.sp * 0.98);
        dir = o.x > c.x ? -1 : 1; if (c.x > 0.6) dir = -1; else if (c.x < -0.6) dir = 1;
        break;
      }
    }
    c.x = clamp(c.x + (dir ? dir * s * 1.1 * Math.max(0.35, c.sp / MAXS) : (c.lane - c.x) * Math.min(1, s * 0.5)), -0.78, 0.78);
    c.sp += (tgt - c.sp) * Math.min(1, s * (c.sp < tgt ? 0.7 : 2));
    c.d += c.sp * s; c.z = mod(START * SEG + c.d, LEN);
  }

  /* ---------- rendering ---------- */
  function project(p, cx, cy, cz, oz) {
    const z = p.z - cz + oz; p.cz = z; p.sc = CDEPTH / z;
    p.sx = Math.round(W / 2 + p.sc * -cx * xs); p.sy = Math.round(HZ - p.sc * (p.y - cy) * ys); p.sw = Math.round(p.sc * ROADW * xs);
  }
  const VS = new Array(256).fill(null), VF = new Uint8Array(256);
  function quad(c, x1, y1, x2, y2, x3, y3, x4, y4) { g.fillStyle = c; g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.lineTo(x3, y3); g.lineTo(x4, y4); g.closePath(); g.fill(); }
  function drawSeg(s, f) {
    const a = s.p1, b = s.p2, x1 = a.sx, y1 = a.sy + 1, w1 = a.sw, x2 = b.sx, y2 = b.sy, w2 = b.sw, L = s.light;
    g.fillStyle = FC.g[L][f]; g.fillRect(-8, y2, W + 16, y1 - y2 + 1);
    const r1 = w1 / 6, r2 = w2 / 6;
    quad(FC.r[L][f], x1 - w1 - r1, y1, x1 - w1, y1, x2 - w2, y2, x2 - w2 - r2, y2);
    quad(FC.r[L][f], x1 + w1 + r1, y1, x1 + w1, y1, x2 + w2, y2, x2 + w2 + r2, y2);
    if (s.gate === 2 || s.gate === 3) {
      const k = 10, o = s.gate === 3 ? 1 : 0;
      for (let i = 0; i < k; i++) quad((i + o) % 2 ? '#111' : '#f4f4f4', x1 - w1 + 2 * w1 * i / k, y1, x1 - w1 + 2 * w1 * (i + 1) / k, y1, x2 - w2 + 2 * w2 * (i + 1) / k, y2, x2 - w2 + 2 * w2 * i / k, y2);
      return;
    }
    quad(FC.d[L][f], x1 - w1, y1, x1 + w1, y1, x2 + w2, y2, x2 - w2, y2);
    if (L) {
      const l1 = w1 / 30, l2 = w2 / 30, lw1 = 2 * w1 / LANES, lw2 = 2 * w2 / LANES;
      for (let i = 1; i < LANES; i++) { const a1 = x1 - w1 + lw1 * i, a2 = x2 - w2 + lw2 * i; quad(FC.l[f], a1 - l1, y1, a1 + l1, y1, a2 + l2, y2, a2 - l2, y2); }
    }
  }
  function sprite(img, sc, sx, sy, clip, alpha) {
    const dw = img.wu * ROADW * sc * xs; if (dw < 0.8) return;
    const dh = dw * img.ar, dx = sx - dw * img.ax, dy = sy - dh;
    if (dx > W || dx + dw < 0 || dy > H) return;
    const ch = clip ? Math.max(0, dy + dh - clip) : 0; if (ch >= dh) return;
    if (alpha < 1) g.globalAlpha = alpha;
    g.drawImage(img, 0, 0, img.width, img.height - img.height * ch / dh, dx, dy, dw, dh - ch);
    if (alpha < 1) g.globalAlpha = 1;
  }
  function layer(c, off, y) { const w = c.lw; let x = -mod(off * w, w); while (x < W) { g.drawImage(c, x, y, w, c.lh); x += w; } }
  function render() {
    if (!st || !sky) return;
    const camZ = mod(pz - PZ, LEN), base = segs[Math.floor(camZ / SEG) % N], bp = (camZ % SEG) / SEG;
    const pseg = segAt(pz), pp = (mod(pz, LEN) % SEG) / SEG, py = lerp(pseg.p1.y, pseg.p2.y, pp), camY = py + CAMH;
    const shake = !calm() && wob > 0.3 && (state === 'race' || state === 'over');
    g.save();
    if (shake) g.translate((Math.random() - 0.5) * wob * 7, (Math.random() - 0.5) * wob * 5);
    g.drawImage(sky, -8, -8, W + 16, sky.lh + 8);
    const yS = clamp(py * 0.0012, -26, 26);
    layer(far, skyOff * 0.4, HZ - far.lh + 6 + yS * 0.5);
    layer(near, skyOff, HZ - near.lh + 10 + yS);
    g.fillStyle = st.fog; g.fillRect(-8, HZ + 9 + yS, W + 16, H);
    // road, front to back with hill occlusion
    let maxy = H, x = 0, dx = -(base.curve * bp), nv = 0;
    const camX = px * ROADW;
    for (let n = 0; n < DRAW; n++) {
      const s = segs[(base.i + n) % N], oz = s.i < base.i ? LEN : 0;
      project(s.p1, camX - x, camY, camZ, oz); project(s.p2, camX - x - dx, camY, camZ, oz);
      x += dx; dx += s.curve; s.clip = maxy;
      if (s.p1.cz <= CDEPTH || s.p2.sy >= s.p1.sy || s.p2.sy >= maxy) continue;
      VS[nv] = s; VF[nv++] = fogIdx[n]; maxy = s.p2.sy;
    }
    // paint far to near so each strip can overlap the next one by a pixel (no seams when scaled)
    while (nv > 0) { nv--; drawSeg(VS[nv], VF[nv]); VS[nv] = null; }
    // sprites and cars, back to front
    for (const c of cars) { const si = Math.floor(c.z / SEG) % N; c.n = (si - base.i + N) % N; }
    for (let n = DRAW - 1; n > 0; n--) {
      const s = segs[(base.i + n) % N], a = s.p1, al = fogA[fogIdx[n]];
      if (a.cz <= CDEPTH) continue;
      if (al > 0.02) {
        for (const sp of s.spr) sprite(sp.img, a.sc, a.sx + a.sc * sp.o * ROADW * xs, a.sy, s.clip, al);
        if (s.gate === 1 || s.gate === 2) sprite(s.gate === 1 ? art.cpGate : art.finGate, a.sc, a.sx, a.sy, s.clip, al);
        for (const c of cars) if (c.n === n) {
          const f = (c.z % SEG) / SEG, sc = lerp(a.sc, s.p2.sc, f);
          sprite(c.img, sc, lerp(a.sx, s.p2.sx, f) + sc * c.x * ROADW * xs, lerp(a.sy, s.p2.sy, f), s.clip, al);
        }
      }
      if (s === pseg) drawPlayer(lerp(a.sy, s.p2.sy, pp));
    }
    // particles
    for (const p of PART) if (p.l > 0) { g.globalAlpha = Math.min(1, p.l * 2); g.fillStyle = p.c; g.fillRect(p.x - 3, p.y - 3, 6, 6); }
    g.globalAlpha = 1;
    if (boosting && !calm()) speedLines();
    g.restore();
    if (flash > 0) { g.fillStyle = `rgba(255,255,255,${(flash * 0.22).toFixed(3)})`; g.fillRect(0, 0, W, H); }
    hud();
  }
  const LINES = Array.from({ length: 18 }, (_, i) => [i / 18 * Math.PI * 2 + Math.random() * 0.3, Math.random()]);
  function speedLines() {
    g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 2; g.beginPath();
    for (const [a, o] of LINES) { const p = (o + t * 2.4) % 1, r0 = 80 + p * W * 0.6, r1 = r0 + 30 + p * 60, c = Math.cos(a), sn = Math.sin(a); g.moveTo(W / 2 + c * r0, HZ + sn * r0 * 0.6); g.lineTo(W / 2 + c * r1, HZ + sn * r1 * 0.6); }
    g.stroke();
  }
  function drawPlayer(y) {
    const cw = PW * ROADW / CAMH * xs, chh = cw * PLAYER.ar, pct = speed / MAXS;
    const bounce = calm() ? 0 : (Math.random() * pct * (off ? 3 : 0.8));
    const rot = steerV * 0.05 + (wob > 0 ? Math.sin(t * 30) * wob * 0.1 : 0);
    g.save(); g.translate(W / 2 + steerV * 5, Math.min(H, y) - 2 - bounce); g.rotate(rot);
    g.drawImage(PLAYER, -cw / 2, -chh, cw, chh);
    if (boosting) { const k = cw / 170, fs = (0.8 + Math.random() * 0.5) * k * 1.6; for (const ex of [58, 112]) g.drawImage(flame, (ex - 85) * k - 14 * fs, -16 * k, 28 * fs, 40 * fs); }
    if (braking) { const k = cw / 170; g.fillStyle = 'rgba(255,40,40,.45)'; g.fillRect(-cw / 2 + 8 * k, -chh + 40 * k, 50 * k, 22 * k); g.fillRect(cw / 2 - 58 * k, -chh + 40 * k, 50 * k, 22 * k); g.fillStyle = '#ffd0d0'; g.fillRect(-cw / 2 + 16 * k, -chh + 47 * k, 34 * k, 6 * k); g.fillRect(cw / 2 - 50 * k, -chh + 47 * k, 34 * k, 6 * k); }
    g.restore();
  }

  /* ---------- HUD ---------- */
  const panel = (x, y, w, hh) => { g.fillStyle = 'rgba(6,6,16,.62)'; g.beginPath(); g.moveTo(x + 10, y); g.arcTo(x + w, y, x + w, y + hh, 10); g.arcTo(x + w, y + hh, x, y + hh, 10); g.arcTo(x, y + hh, x, y, 10); g.arcTo(x, y, x + w, y, 10); g.fill(); };
  const txt = (s, x, y, size, col, al, wt) => { g.font = `${wt || 800} ${size}px ${FONT}`; g.fillStyle = col; g.textAlign = al || 'left'; g.textBaseline = 'middle'; g.fillText(s, x, y); };
  const hc = { tl: -1, ts: '', rt: -1, rs: '', sp: -1, ss: '' };
  function hud() {
    if (state === 'menu') return;
    const tl = Math.round(timeLeft * 10);
    if (tl !== hc.tl) { hc.tl = tl; hc.ts = timeLeft < 10 ? (tl / 10).toFixed(1) : String(Math.ceil(timeLeft)); }
    const low = timeLeft < 6 && state === 'race';
    panel(10, 10, 104, 54); txt('TIME', 20, 22, 10, '#c9c9e0', 'left', 700);
    const pulse = low && !calm() ? 1 + Math.max(0, Math.sin(t * 12)) * 0.08 : 1;
    g.save(); g.translate(20, 46); g.scale(pulse, pulse); txt(hc.ts, 0, 0, 28, low ? '#ff4a3a' : '#ffffff', 'left', 900); g.restore();
    const cx = W / 2; panel(cx - 92, 10, 184, 40);
    txt('LAP', cx - 80, 30, 10, '#c9c9e0', 'left', 700); txt(Math.min(lap, LAPS) + '/' + LAPS, cx - 54, 30, 20, '#fff', 'left', 900);
    txt('POS', cx + 6, 30, 10, '#c9c9e0', 'left', 700); txt(pos + '/8', cx + 32, 30, 20, pos === 1 ? '#ffd23f' : '#fff', 'left', 900);
    // progress strip with every racer
    const bx = cx - 92, bw = 184, by = 58, race = LAPS * LEN;
    g.fillStyle = 'rgba(255,255,255,.25)'; g.fillRect(bx, by, bw, 3);
    for (const c of cars) if (c.rival) { g.fillStyle = 'rgba(255,255,255,.75)'; g.fillRect(bx + clamp(c.d / race, 0, 1) * bw - 1.5, by - 2, 3, 7); }
    g.fillStyle = st.accent; g.beginPath(); g.arc(bx + clamp(pd / race, 0, 1) * bw, by + 1.5, 5, 0, 7); g.fill();
    // race clock
    const rt = Math.floor(raceT / 100); if (rt !== hc.rt) { hc.rt = rt; hc.rs = fmt(raceT); }
    let rx = W - 52 / S.k - 100, ry = 10; if (rx < cx + 98) { rx = 10; ry = 70; }
    panel(rx, ry, 92, 40); txt('RACE', rx + 10, ry + 12, 10, '#c9c9e0', 'left', 700); txt(hc.rs, rx + 10, ry + 28, 15, '#fff', 'left', 800);
    // speedometer + nitro
    const land = touch && !root.classList.contains('port');
    const gx = land ? W - 62 : W - 64, gy = land ? 112 : H - 74, R0 = 44;
    g.fillStyle = 'rgba(6,6,16,.55)'; g.beginPath(); g.arc(gx, gy, R0 + 8, 0, 7); g.fill();
    const a0 = Math.PI * 0.75, a1 = Math.PI * 2.25, kmh = Math.round(speed / MAXS * 240);
    g.lineWidth = 5; g.lineCap = 'round'; g.strokeStyle = 'rgba(255,255,255,.18)'; g.beginPath(); g.arc(gx, gy, R0 - 4, a0, a1); g.stroke();
    g.strokeStyle = boosting ? '#7ef2ff' : kmh > 200 ? '#ff5a3c' : '#ffd23f'; g.beginPath(); g.arc(gx, gy, R0 - 4, a0, a0 + (a1 - a0) * clamp(kmh / 320, 0, 1)); g.stroke();
    g.lineCap = 'butt';
    const na = a0 + (a1 - a0) * clamp(kmh / 320, 0, 1); g.strokeStyle = '#fff'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(gx, gy); g.lineTo(gx + Math.cos(na) * (R0 - 12), gy + Math.sin(na) * (R0 - 12)); g.stroke();
    g.fillStyle = '#fff'; g.beginPath(); g.arc(gx, gy, 3.5, 0, 7); g.fill();
    if (kmh !== hc.sp) { hc.sp = kmh; hc.ss = String(kmh); }
    txt(hc.ss, gx, gy + 20, 17, '#fff', 'center', 900); txt('KM/H', gx, gy + 34, 8, '#c9c9e0', 'center', 700);
    const nx = gx - 46, ny = gy + R0 + 14; panel(nx - 4, ny - 4, 100, 16);
    const ng = boosting ? '#ffffff' : nitro > 0.99 ? '#7ef2ff' : '#39a8ff'; g.fillStyle = ng; g.fillRect(nx, ny, 92 * nitro, 8);
    txt('NITRO', nx - 6, ny + 4, 9, '#c9e8ff', 'right', 800);
    // messages
    let my = H * 0.27;
    for (const m of MSG) if (m.t > 0) {
      const k = calm() ? 1 : Math.min(1, (1.6 - m.t) * 8), a = Math.min(1, m.t * 2.5);
      g.globalAlpha = a; g.save(); g.translate(W / 2, my); g.scale(k, k);
      g.font = `900 ${m.big ? 26 : 18}px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 5; g.strokeStyle = 'rgba(0,0,0,.55)'; g.strokeText(m.txt, 0, 0); g.fillStyle = m.col; g.fillText(m.txt, 0, 0);
      g.restore(); g.globalAlpha = 1; my += m.big ? 34 : 26;
    }
    if (state === 'count') {
      const n = Math.ceil(cd), k = calm() ? 1 : 1 + (cd % 1) * 0.5;
      g.save(); g.translate(W / 2, H * 0.42); g.scale(k, k); g.font = `900 84px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 8; g.strokeStyle = 'rgba(0,0,0,.5)'; g.strokeText(String(n), 0, 0); g.fillStyle = n === 1 ? '#7dff9a' : '#ffd23f'; g.fillText(String(n), 0, 0); g.restore();
    }
    if (boosting) { const vg = g.createRadialGradient(W / 2, H / 2, H * 0.4, W / 2, H / 2, W * 0.7); vg.addColorStop(0, 'rgba(60,160,255,0)'); vg.addColorStop(1, 'rgba(60,160,255,.25)'); g.fillStyle = vg; g.fillRect(0, 0, W, H); }
  }

  /* ---------- audio: a synthesised engine note while racing ---------- */
  let AC = null, eng = null, audT = 0;
  function audioOn() {
    if (AC) { if (AC.state === 'suspended') AC.resume().catch(() => {}); return; }
    const C = window.AudioContext || window.webkitAudioContext; if (!C) return;
    try {
      AC = new C(); const o1 = AC.createOscillator(), o2 = AC.createOscillator(), lp = AC.createBiquadFilter(), gn = AC.createGain();
      o1.type = 'sawtooth'; o2.type = 'square'; o2.detune.value = -1195; lp.type = 'lowpass'; lp.frequency.value = 500; lp.Q.value = 2; gn.gain.value = 0;
      o1.connect(lp); o2.connect(lp); lp.connect(gn); gn.connect(AC.destination); o1.start(); o2.start(); eng = { o1, o2, lp, gn };
    } catch (_) { AC = null; eng = null; }
  }
  function engine(s) {
    if (!eng || (audT -= s) > 0) return; audT = 0.08;
    const S2 = window.ErrorOSSfx, on = (!S2 || S2.enabled) && !document.body.classList.contains('muted') && (state === 'race' || state === 'count' || state === 'done');
    const vol = on ? clamp(+kit.store.get('vol', 60) || 0, 0, 100) / 100 : 0, pct = speed / MAXS, now = AC.currentTime;
    const f = 42 + pct * 120 + (boosting ? 24 : 0) + (state === 'count' && (inp.u || tch.g) ? 30 : 0);
    eng.o1.frequency.setTargetAtTime(f, now, 0.08); eng.o2.frequency.setTargetAtTime(f, now, 0.08);
    eng.lp.frequency.setTargetAtTime(350 + pct * 1300, now, 0.1);
    eng.gn.gain.setTargetAtTime(vol * (0.028 + pct * 0.03), now, 0.1);
  }
  function quiet() { if (eng) eng.gn.gain.value = 0; if (AC && AC.state === 'running') AC.suspend().catch(() => {}); }

  /* ---------- flow: menu, countdown, race, pause, results ---------- */
  let ov = null;
  function card(o) { if (ov) ov.remove(); ov = null; if (o) { ov = kit.overlay(root, o); ov.classList.add('tl-ov'); } pbtn.hidden = !!o || state === 'menu'; }
  const goBtn = (label, fn) => kit.btn(label, e => { if (e) e.stopPropagation(); fn(); }, 'st-btn-pri tl-go');
  const btn2 = (label, fn) => kit.btn(label, e => { if (e) e.stopPropagation(); fn(); });
  const helpTxt = () => touch ? 'Left pads steer. Right: GAS, BRAKE and NITRO. Pause top right.' : 'Arrows or W A S D drive. Space fires nitro. P pauses.';
  function autoSeg() {
    if (!touch) return null;
    const seg = h('div', { class: 'st-seg', role: 'group', 'aria-label': 'Auto gas' });
    const sync = () => [...seg.children].forEach((b, i) => b.classList.toggle('on', (i === 0) === autoGas));
    ['Auto gas on', 'Off'].forEach((l, i) => seg.append(h('button', { type: 'button', onclick: e => { e.stopPropagation(); autoGas = i === 0; kit.save('auto', autoGas); sync(); } }, l)));
    sync(); return seg;
  }
  let tiles = [];
  function pick(i) {
    if (i > unlocked) return; sel = i; kit.save('sel', i);
    tiles.forEach((b, k) => b.classList.toggle('on', k === i));
    if (stI !== i) { loadStage(i); resetRace(); }
  }
  function menu() {
    state = 'menu'; quiet(); releaseAll(); loadStage(sel); resetRace();
    tiles = STAGES.map((s2, i) => {
      const lock = i > unlocked, b2 = best[i];
      return h('button', { class: 'tl-st' + (i === sel ? ' on' : ''), type: 'button', disabled: lock ? true : null, onclick: e => { e.stopPropagation(); pick(i); } },
        h('i', { style: { background: s2.g } }), h('span', {}, s2.name, h('small', {}, lock ? 'Locked: clear stage ' + i : b2 ? 'Best ' + fmt(b2.t) + ' · ' + ord(b2.p) : s2.when + ' · 3 laps')));
    });
    card({ title: 'Turbo Lanes', text: 'Beat the clock and pass the pack. Checkpoints add time, overtakes fill your nitro.',
      extra: h('div', { style: { display: 'grid', gap: '10px', width: '100%', justifyItems: 'center' } }, h('div', { class: 'tl-stages' }, tiles), autoSeg(), h('p', { class: 'tl-help' }, helpTxt()), h('div', { class: 'tl-row' }, goBtn('Race', startRace))) });
    loop.start();
  }
  function startRace() {
    loadStage(sel); resetRace(); releaseAll();
    state = 'count'; cd = 3; card(null); audioOn(); kit.sfx('click', 'light'); loop.start();
  }
  function togglePause() { if (state === 'race' || state === 'count') pause(); else if (state === 'paused') resume(); }
  function pause() {
    if (state !== 'race' && state !== 'count') return;
    prevState = state; state = 'paused'; releaseAll(); quiet();
    card({ title: 'Paused', text: `${st.name} · Lap ${Math.min(lap, LAPS)}/${LAPS} · ${ord(pos)} place · ${Math.ceil(timeLeft)}s left`,
      extra: h('div', { style: { display: 'grid', gap: '10px', width: '100%', justifyItems: 'center' } }, autoSeg(), h('p', { class: 'tl-help' }, helpTxt()), h('div', { class: 'tl-row' }, goBtn('Resume', resume), btn2('Restart', startRace), btn2('Stages', menu))) });
    render(); loop.stop();
  }
  function resume() { if (state !== 'paused') return; state = prevState; card(null); audioOn(); loop.start(); }
  function finish() {
    state = 'done'; endT = 1.6; pos = 1 + cars.filter(c => c.rival && c.d >= pd).length;
    say(pos === 1 ? 'VICTORY!' : 'FINISH!', '#ffd23f', 1); kit.sfx('chord', 'success');
  }
  function timeUp() { state = 'over'; endT = 1.8; say('TIME UP', '#ff5a4a', 1); kit.sfx('exclaim', 'warning'); }
  function endCard() {
    quiet();
    if (state === 'over') {
      const done = Math.round(clamp(pd / (LAPS * LEN), 0, 1) * 100);
      card({ title: 'Time up', text: `You reached lap ${Math.min(lap, LAPS)} of ${LAPS} and covered ${done}% of ${st.name}. Skip the walls and use nitro on the straights.`,
        extra: h('div', { class: 'tl-row' }, goBtn('Retry', startRace), btn2('Stages', menu)) });
      return;
    }
    const b0 = best[stI], nb = !b0 || raceT < b0.t;
    if (nb) best[stI] = { t: Math.round(raceT), p: b0 ? Math.min(b0.p, pos) : pos }; else if (pos < b0.p) b0.p = pos;
    kit.save('best', best); kit.hi.set(best.filter(Boolean).length);
    const next = stI + 1 < STAGES.length ? stI + 1 : -1;
    if (next > unlocked) { unlocked = next; kit.save('unlocked', unlocked); }
    const cup = pos === 1 ? ['Gold cup', ''] : pos <= 3 ? ['Silver cup', ' s'] : ['Bronze cup', ' b'];
    card({ title: pos === 1 ? (next < 0 ? 'Champion!' : 'Victory!') : 'Stage clear!',
      text: `${ord(pos)} of 8 in ${fmt(raceT)}${nb ? ' · New best time!' : ' · Best ' + fmt(best[stI].t)}${next > 0 && next === unlocked && nb && !b0 ? ' · ' + STAGES[next].name + ' unlocked' : ''}`,
      extra: h('div', { style: { display: 'grid', gap: '10px', width: '100%', justifyItems: 'center' } }, h('span', { class: 'tl-cup' + cup[1] }, cup[0]),
        h('div', { class: 'tl-row' }, next > 0 ? goBtn('Next stage', () => { sel = next; kit.save('sel', sel); startRace(); }) : goBtn('Race again', startRace), btn2('Retry', startRace), btn2('Stages', menu))) });
  }

  /* ---------- main loop with adaptive draw distance ---------- */
  let ema = 16, qT = 0;
  const loop = kit.loop(dt => {
    ema += (dt - ema) * 0.05; qT += dt;
    if (qT > 1000) { qT = 0; const o = DRAW; if (ema > 24 && !lo) { lo = true; lowRes(); } else if (ema > 24 && DRAW > 80) DRAW -= 20; else if (ema < 17.5 && DRAW < MAXDRAW) DRAW += 10; if (o !== DRAW) setFog(); }
    let s = dt / 1000; const steps = s > 0.025 ? 2 : 1; s /= steps;
    for (let i = 0; i < steps && state !== 'paused'; i++) tick(s);
    engine(dt / 1000);
    render();
  });
  kit.on('pause', () => { releaseAll(); if (state === 'race' || state === 'count') pause(); else quiet(); });
  kit.on('resume', () => { if (state === 'menu' || state === 'over' || state === 'done') loop.start(); });
  kit.on('destroy', () => { document.removeEventListener('keyup', ku); ro.disconnect(); loop.stop(); if (AC) AC.close().catch(() => {}); AC = eng = null; });

  adapt(); menu();
};
