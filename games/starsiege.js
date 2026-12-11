/* Star Siege for the ErrorOS Store: a vertical space shooter.
   Hold the Lumen Reach for 20 waves against the swarm. Drag (mouse or finger) to fly, fire is automatic.
   Arrows / W A S D also fly, Space drops a bomb, P or Esc pauses. Everything is drawn and synthesised in code. */
(window.ErrorOSStoreApps = window.ErrorOSStoreApps || {}).starsiege = (root, kit) => {
  'use strict';
  const { h } = kit;
  const W = 360; let H = 620;
  const FONT = 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';
  const TAU = Math.PI * 2, rnd = (a, b) => a + Math.random() * (b - a), clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const fmt = n => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  let RM = kit.reduced();

  /* ---------- styles (scoped to .ss-) ---------- */
  if (!document.getElementById('ss-style')) {
    document.head.append(h('style', { id: 'ss-style' }, `
.st-app-starsiege { background: #04051a; color: #e9ecff; }
.ss-fill { background: radial-gradient(120% 80% at 50% 0%, #10143e 0%, #04051a 70%); touch-action: none; }
.ss-wrap { position: relative; line-height: 0; touch-action: none; cursor: grab; box-shadow: 0 0 0 1px rgba(120, 150, 255, .12); }
.ss-wrap:active { cursor: grabbing; }
.ss-wrap canvas { display: block; touch-action: none; }
.ss-pause, .ss-bomb { position: absolute; display: grid; place-items: center; border: 1px solid rgba(170, 195, 255, .35); color: #fff; background: rgba(12, 16, 48, .55); cursor: pointer; padding: 0; font: 700 11px/1 ${FONT}; -webkit-tap-highlight-color: transparent; touch-action: none; }
.ss-pause { top: 8px; right: 8px; width: 40px; height: 40px; border-radius: 12px; }
.ss-pause svg { width: 18px; height: 18px; fill: currentColor; }
.ss-bomb { right: 12px; bottom: 14px; width: 66px; height: 66px; border-radius: 50%; background: radial-gradient(circle at 50% 40%, rgba(255, 120, 90, .55), rgba(60, 12, 30, .6)); border-color: rgba(255, 170, 140, .55); box-shadow: 0 0 18px rgba(255, 90, 70, .35); }
.ss-bomb svg { width: 30px; height: 30px; }
.ss-bomb b { position: absolute; right: -2px; top: -2px; min-width: 22px; height: 22px; border-radius: 11px; display: grid; place-items: center; background: #ffd84a; color: #2a1600; font: 800 12px/1 ${FONT}; box-shadow: 0 2px 6px rgba(0, 0, 0, .4); }
.ss-bomb small { position: absolute; bottom: -15px; left: 0; right: 0; text-align: center; font-size: 9px; opacity: .6; letter-spacing: .06em; }
.ss-bomb.empty { opacity: .45; filter: grayscale(.8); }
.ss-bomb:active { transform: scale(.94); }
.st-phone .ss-bomb { width: 76px; height: 76px; right: 14px; bottom: 18px; }
.st-phone .ss-bomb small { display: none; }
.ss-pause[hidden], .ss-bomb[hidden] { display: none; }
.ss-ov { background: rgba(2, 4, 18, .38); }
.ss-ov .st-ov-card { background: rgba(12, 15, 44, .94); color: #e9ecff; border: 1px solid rgba(130, 160, 255, .3); box-shadow: 0 20px 60px rgba(0, 0, 0, .6), 0 0 40px rgba(90, 120, 255, .18); }
.ss-ov .st-ov-card p { color: #b9c2ee; }
.ss-help { font: 12.5px/1.45 ${FONT}; color: #9fa9dc; margin: 0; max-width: 270px; }
.ss-chips { display: flex; flex-wrap: wrap; gap: 6px; justify-content: center; margin: 2px 0 4px; }
.ss-chips span { display: inline-flex; align-items: center; gap: 5px; font: 600 11px/1 ${FONT}; color: #cfd6ff; }
.ss-chips i { display: grid; place-items: center; width: 18px; height: 18px; border-radius: 6px; font: 900 10px/1 ${FONT}; font-style: normal; color: #10102a; }
.ss-row { display: flex; gap: 8px; justify-content: center; flex-wrap: wrap; }
.ss-stat { font: 700 13px/1.5 ${FONT}; color: #ffe27a; margin: 0; }
.ss-ov .st-btn:not(.st-btn-pri) { background: rgba(255, 255, 255, .1); color: #e9ecff; border-color: rgba(255, 255, 255, .2); }
`));
  }

  /* ---------- DOM ---------- */
  const fill = h('div', { class: 'st-fill ss-fill' });
  root.append(fill);
  const pauseBtn = h('button', { class: 'ss-pause', type: 'button', 'aria-label': 'Pause', html: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="6" y="4" width="4" height="16" rx="1.5"/><rect x="14" y="4" width="4" height="16" rx="1.5"/></svg>' });
  const bombCount = h('b', {}, '2');
  const bombBtn = h('button', { class: 'ss-bomb', type: 'button', 'aria-label': 'Drop a bomb', html: '<svg viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="17" r="8" fill="#ffd84a"/><circle cx="16" cy="17" r="4" fill="#fff6c8"/><path d="M16 2v5M16 27v3M2 17h5M25 17h5M6 7l3.5 3.5M26 7l-3.5 3.5M6 27l3.5-3.5M26 27l-3.5-3.5" stroke="#ffb08a" stroke-width="2.2" stroke-linecap="round"/></svg>' }, bombCount, h('small', {}, 'SPACE'));
  const wrap = h('div', { class: 'ss-wrap' });
  fill.append(wrap);

  /* ---------- sprites, all drawn once into small canvases ---------- */
  const SC = 3;
  function spr(w, hh, fn, sc = SC) { const c = document.createElement('canvas'); c.width = Math.ceil(w * sc); c.height = Math.ceil(hh * sc); const x = c.getContext('2d'); x.scale(sc, sc); x.translate(w / 2, hh / 2); fn(x); return { c, w, h: hh }; }
  function white(s) { const c = document.createElement('canvas'); c.width = s.c.width; c.height = s.c.height; const x = c.getContext('2d'); x.drawImage(s.c, 0, 0); x.globalCompositeOperation = 'source-atop'; x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); return { c, w: s.w, h: s.h }; }
  const lg = (x, x0, y0, x1, y1, stops) => { const gr = x.createLinearGradient(x0, y0, x1, y1); for (let i = 0; i < stops.length; i += 2) gr.addColorStop(stops[i], stops[i + 1]); return gr; };
  const rg = (x, cx, cy, r, stops) => { const gr = x.createRadialGradient(cx, cy, 0, cx, cy, r); for (let i = 0; i < stops.length; i += 2) gr.addColorStop(stops[i], stops[i + 1]); return gr; };
  function sym(x, pts) { x.beginPath(); x.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) x.lineTo(pts[i][0], pts[i][1]); for (let i = pts.length - 1; i >= 0; i--) x.lineTo(-pts[i][0], pts[i][1]); x.closePath(); }

  const COL = ['#ffb347', '#7fe8ff', '#ff6ad5', '#ffffff', '#7dff9a', '#b28bff', '#ffd84a', '#ff5a4a'];
  const GLOW = COL.map(c => spr(32, 32, x => { x.fillStyle = rg(x, 0, 0, 16, [0, '#ffffff', .18, c, .5, c + '66', 1, c + '00']); x.fillRect(-16, -16, 32, 32); }, 1));

  const SHIP = spr(44, 50, x => {
    x.shadowColor = 'rgba(120,180,255,.6)'; x.shadowBlur = 6;
    sym(x, [[0, -23], [6, -9], [12, 0], [21, 8], [21, 15], [9, 12], [7, 19], [0, 17]]);
    x.fillStyle = lg(x, 0, -23, 0, 19, [0, '#e6eeff', .45, '#8fa6ff', 1, '#36459a']); x.fill();
    x.shadowBlur = 0; x.strokeStyle = '#f2f6ff'; x.lineWidth = .8; x.stroke();
    x.fillStyle = '#ff5a6a'; x.fillRect(17, 6, 3.5, 8); x.fillRect(-20.5, 6, 3.5, 8);
    x.fillStyle = '#1c2250'; x.fillRect(4, 12, 5, 7); x.fillRect(-9, 12, 5, 7);
    x.beginPath(); x.moveTo(0, -12); x.lineTo(3, 4); x.lineTo(-3, 4); x.closePath(); x.fillStyle = 'rgba(30,40,100,.5)'; x.fill();
    x.beginPath(); x.ellipse(0, -5, 3.4, 7, 0, 0, TAU); x.fillStyle = lg(x, 0, -12, 0, 2, [0, '#ffffff', .4, '#7fe8ff', 1, '#1b7fa8']); x.fill();
  });

  const ESPR = [
    spr(28, 28, x => { // drone
      x.fillStyle = '#7a1f14'; x.beginPath(); x.moveTo(-13, -2); x.lineTo(-6, -6); x.lineTo(-6, 4); x.closePath(); x.moveTo(13, -2); x.lineTo(6, -6); x.lineTo(6, 4); x.closePath(); x.fill();
      x.beginPath(); x.arc(0, 0, 10, 0, TAU); x.fillStyle = rg(x, -3, -4, 13, [0, '#ffc59a', .5, '#ff6a3d', 1, '#9a2614']); x.fill();
      x.strokeStyle = '#3a0c06'; x.lineWidth = 1.2; x.stroke();
      x.beginPath(); x.arc(0, 2, 4.2, 0, TAU); x.fillStyle = '#fff2a8'; x.fill(); x.beginPath(); x.arc(0, 3, 2, 0, TAU); x.fillStyle = '#2a0a04'; x.fill();
    }),
    spr(34, 32, x => { // fang
      sym(x, [[0, 14], [16, -9], [9, -13], [3, -4], [0, -6]]);
      x.fillStyle = lg(x, 0, -13, 0, 14, [0, '#ffb6ee', .5, '#ff4fc4', 1, '#7a0f5c']); x.fill(); x.strokeStyle = '#3b0430'; x.lineWidth = 1; x.stroke();
      x.beginPath(); x.arc(0, 2, 3.4, 0, TAU); x.fillStyle = '#c9fbff'; x.fill();
    }),
    spr(48, 46, x => { // brute
      x.fillStyle = '#123d24'; x.fillRect(-12, 10, 6, 12); x.fillRect(6, 10, 6, 12);
      x.beginPath(); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + Math.PI / 6; x.lineTo(Math.cos(a) * 20, Math.sin(a) * 18); } x.closePath();
      x.fillStyle = lg(x, 0, -18, 0, 18, [0, '#a8ffc6', .45, '#3fcf7a', 1, '#14582f']); x.fill(); x.strokeStyle = '#0a2c17'; x.lineWidth = 1.6; x.stroke();
      x.strokeStyle = 'rgba(10,50,25,.6)'; x.lineWidth = 1; x.beginPath(); x.moveTo(-17, 0); x.lineTo(17, 0); x.moveTo(-8, -15); x.lineTo(-8, 15); x.moveTo(8, -15); x.lineTo(8, 15); x.stroke();
      x.beginPath(); x.arc(0, 2, 5.5, 0, TAU); x.fillStyle = rg(x, 0, 2, 6, [0, '#ffffff', .4, '#ffe14d', 1, '#c47a00']); x.fill();
    }),
    spr(34, 34, x => { // orb
      x.fillStyle = '#4a2391'; for (let i = 0; i < 6; i++) { x.save(); x.rotate(i / 6 * TAU); x.beginPath(); x.moveTo(-3, -11); x.lineTo(0, -16); x.lineTo(3, -11); x.closePath(); x.fill(); x.restore(); }
      x.beginPath(); x.arc(0, 0, 12, 0, TAU); x.fillStyle = rg(x, -3, -3, 14, [0, '#e2d2ff', .5, '#9a6bff', 1, '#3b1a7a']); x.fill();
      x.beginPath(); x.arc(0, 0, 6.5, 0, TAU); x.fillStyle = '#1a0b3a'; x.fill(); x.beginPath(); x.arc(0, 0, 3.6, 0, TAU); x.fillStyle = '#ff8af0'; x.fill();
    }),
    spr(26, 30, x => { // hunter
      sym(x, [[0, 14], [10, -12], [4, -9], [0, -4]]);
      x.fillStyle = lg(x, 0, -12, 0, 14, [0, '#fff3a6', .5, '#ffcc22', 1, '#a86a00']); x.fill(); x.strokeStyle = '#4a2c00'; x.lineWidth = 1; x.stroke();
      x.fillStyle = '#ff4a3a'; x.beginPath(); x.arc(0, 5, 2.2, 0, TAU); x.fill();
    }),
    spr(40, 40, x => { // carrier
      x.shadowColor = '#ffd84a'; x.shadowBlur = 10;
      x.beginPath(); x.moveTo(0, -17); x.lineTo(16, 0); x.lineTo(0, 17); x.lineTo(-16, 0); x.closePath();
      x.fillStyle = lg(x, 0, -17, 0, 17, [0, '#fff7c2', .5, '#ffc21a', 1, '#8a5a00']); x.fill(); x.shadowBlur = 0; x.strokeStyle = '#4a3000'; x.lineWidth = 1.2; x.stroke();
      x.beginPath(); x.moveTo(0, -8); x.lineTo(7, 0); x.lineTo(0, 8); x.lineTo(-7, 0); x.closePath(); x.fillStyle = '#7fe8ff'; x.fill();
    }),
  ];
  const EWHITE = ESPR.map(white);

  const BOSSC = [['#ffd0c4', '#ff5a3d', '#5c130a'], ['#d8f7ff', '#3fc0ff', '#0b3b5c'], ['#ffe9b0', '#ff9a1a', '#5a2a00'], ['#f0d8ff', '#b05aff', '#33105a']];
  const BOSSP = [
    [[0, -30], [22, -34], [48, -22], [72, -6], [66, 10], [44, 8], [34, 26], [16, 22], [0, 36]],
    [[0, -38], [18, -24], [40, -32], [66, -12], [58, 14], [30, 16], [20, 34], [0, 26]],
    [[0, -26], [30, -36], [58, -32], [74, -8], [62, 8], [40, 2], [28, 30], [10, 40], [0, 30]],
  ];
  function bossSprite(k) {
    const c = BOSSC[k % 4], p = BOSSP[k % 3];
    return spr(160, 90, x => {
      x.shadowColor = c[1]; x.shadowBlur = 12; sym(x, p);
      x.fillStyle = lg(x, 0, -40, 0, 40, [0, c[0], .45, c[1], 1, c[2]]); x.fill(); x.shadowBlur = 0;
      x.strokeStyle = 'rgba(255,255,255,.55)'; x.lineWidth = 1.2; x.stroke();
      x.strokeStyle = 'rgba(0,0,0,.35)'; x.lineWidth = 1; x.beginPath();
      x.moveTo(-60, -2); x.lineTo(-20, -2); x.moveTo(20, -2); x.lineTo(60, -2); x.moveTo(-30, -24); x.lineTo(-22, 18); x.moveTo(30, -24); x.lineTo(22, 18); x.stroke();
      for (const s of [-1, 1]) { x.beginPath(); x.arc(s * 46, 4, 8, 0, TAU); x.fillStyle = '#1a1030'; x.fill(); x.strokeStyle = c[0]; x.lineWidth = 1.5; x.stroke(); x.fillStyle = c[2]; x.fillRect(s * 46 - 3, 8, 6, 10); }
      x.beginPath(); x.arc(0, 4, 13, 0, TAU); x.fillStyle = '#0e0820'; x.fill(); x.strokeStyle = c[0]; x.lineWidth = 2; x.stroke();
    });
  }
  const BOSS_SPR = [0, 1, 2, 3].map(bossSprite), BOSS_WHITE = BOSS_SPR.map(white);

  const PBUL = spr(8, 22, x => { x.shadowColor = '#7fe8ff'; x.shadowBlur = 5; x.fillStyle = '#7fe8ff'; x.beginPath(); x.ellipse(0, 0, 2.6, 9, 0, 0, TAU); x.fill(); x.shadowBlur = 0; x.fillStyle = '#fff'; x.beginPath(); x.ellipse(0, -1, 1.2, 6, 0, 0, TAU); x.fill(); });
  const EBUL = [['#ffb347', '#ff5a1a'], ['#ff8af0', '#b02aff'], ['#9fffd0', '#14c46a']].map(c => spr(14, 14, x => { x.fillStyle = rg(x, 0, 0, 7, [0, '#ffffff', .35, c[0], .7, c[1], 1, c[1] + '00']); x.beginPath(); x.arc(0, 0, 7, 0, TAU); x.fill(); }));

  const PU_C = ['#ff6ad5', '#ffd84a', '#7fe8ff', '#ff7a4a', '#7dff9a'], PU_L = ['S', 'R', 'O', 'B', ''];
  const PUS = PU_C.map((c, i) => spr(28, 28, x => {
    x.shadowColor = c; x.shadowBlur = 8; x.beginPath(); x.roundRect ? x.roundRect(-11, -11, 22, 22, 7) : x.rect(-11, -11, 22, 22);
    x.fillStyle = lg(x, 0, -11, 0, 11, [0, '#ffffff', .3, c, 1, '#20103a']); x.fill(); x.shadowBlur = 0; x.strokeStyle = '#fff'; x.lineWidth = 1.2; x.stroke();
    if (i === 4) { x.fillStyle = '#ff3a5a'; x.beginPath(); x.moveTo(0, 6); x.bezierCurveTo(-11, -2, -5, -10, 0, -4); x.bezierCurveTo(5, -10, 11, -2, 0, 6); x.fill(); x.strokeStyle = '#fff'; x.lineWidth = 1; x.stroke(); }
    else { x.fillStyle = '#16102e'; x.font = `900 14px ${FONT}`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(PU_L[i], 0, 1); }
  }));

  const NEB = spr(360, 420, x => {
    const blob = (cx, cy, r, c) => { x.fillStyle = rg(x, cx, cy, r, [0, c, 1, 'rgba(0,0,0,0)']); x.fillRect(cx - r, cy - r, r * 2, r * 2); };
    blob(-90, -120, 170, 'rgba(120,60,200,.35)'); blob(110, 40, 150, 'rgba(30,140,200,.26)'); blob(-40, 150, 130, 'rgba(200,60,140,.22)'); blob(140, -160, 90, 'rgba(255,170,90,.12)');
  }, 1);
  const PLANET = spr(120, 120, x => {
    x.beginPath(); x.arc(0, 0, 50, 0, TAU); x.fillStyle = rg(x, -18, -20, 70, [0, '#8fb8ff', .5, '#3a4fa8', 1, '#0b0f2e']); x.fill();
    x.strokeStyle = 'rgba(180,200,255,.35)'; x.lineWidth = 3; x.beginPath(); x.ellipse(0, 4, 62, 12, -.3, 0, TAU); x.stroke();
  }, 2);

  /* ---------- pools: fixed arrays, never grow ---------- */
  function pool(n, f) { const a = []; for (let i = 0; i < n; i++) a.push(f()); a.ix = 0; return a; }
  function grab(P) { for (let i = 0; i < P.length; i++) { P.ix = (P.ix + 1) % P.length; const o = P[P.ix]; if (!o.on) { o.on = true; return o; } } return null; }
  const PB = pool(120, () => ({ on: false, x: 0, y: 0, vx: 0, vy: 0 }));
  const EB = pool(220, () => ({ on: false, x: 0, y: 0, vx: 0, vy: 0, k: 0 }));
  const EN = pool(44, () => ({ on: false, k: 0, x: 0, y: 0, r: 10, hp: 1, t: 0, pat: 0, st: 0, a: 0, b: 0, c: 0, d: 0, f: 0, sx: 0, sy: 0, ex: 0, ey: 0, dur: 1, hold: 0, vx: 0, vy: 0, ang: 0, wait: 0, ft: 1, hit: 0, carry: false, spin: 0 }));
  const PT = pool(280, () => ({ on: false, x: 0, y: 0, vx: 0, vy: 0, l: 0, m: 1, s: 2, c: 0 }));
  const RG = pool(12, () => ({ on: false, x: 0, y: 0, r: 0, vr: 0, l: 0, m: 1, c: 0, w: 2 }));
  const PU = pool(8, () => ({ on: false, x: 0, y: 0, k: 0, t: 0 }));
  const FT = pool(12, () => ({ on: false, x: 0, y: 0, l: 0, s: '', c: '#fff', big: false }));
  const NS = 96, starX = new Float32Array(NS), starY = new Float32Array(NS);
  for (let i = 0; i < NS; i++) { starX[i] = Math.random() * W; starY[i] = Math.random() * 800; }
  const clearPool = P => { for (let i = 0; i < P.length; i++) P[i].on = false; };

  /* ---------- game state ---------- */
  const P = { x: W / 2, y: 520, tx: W / 2, ty: 520, vx: 0, bank: 0, alive: true, inv: 0, respawn: 0, spread: 0, rapid: 0, shield: false, fireT: 0, trailT: 0 };
  const B = { on: false, x: 0, y: 0, hp: 0, max: 1, t: 0, st: 0, ph: 0, ft: 0, ft2: 0, cyc: 0, ang: 0, hit: 0, bi: 0, dieT: 0, side: 1, boomT: 0 };
  const held = { l: 0, r: 0, u: 0, d: 0 };
  const drag = { id: null, ax: 0, ay: 0, sx: 0, sy: 0, lx: 0, ly: 0 };
  let state = 'menu', score = 0, scoreStr = '0', lives = 3, bombs = 2, wave = 0, combo = 0, comboT = 0, mult = 1, next1up = 40000;
  let sched = [], schedI = 0, waveT = 0, clearT = 0, overT = 0, waveHit = false, lastTpl = -1, T = 0, nEn = 0;
  let shake = 0, flash = 0, warp = 0, bannerT = 0, bannerA = '', bannerB = '', bannerC = '#fff', best = kit.hi.get(), bestWave = kit.hi.get('wave');
  let spd = 1, fm = 1, hpK = 1, ov = null, bombCD = 0, bgGrads = [], scroll = 0, kills = 0, won = false, newBest = false;
  const SECTORS = ['Outer Drift', 'Glass Belt', 'Ember Reach', 'The Siege Line'];
  const BOSSN = ['WARDEN', 'LATTICE QUEEN', 'EMBER MAW', 'SIEGE HEART'];
  const BGC = [['#070a2e', '#140a34'], ['#03141f', '#0b2a36'], ['#1a0710', '#2c1008'], ['#0c0420', '#28062c']];
  const KD = [
    { r: 11, hp: 1, val: 100, fire: 2.8, col: 0 }, // drone
    { r: 13, hp: 2, val: 150, fire: 2.5, col: 2 }, // fang
    { r: 20, hp: 9, val: 600, fire: 1.5, col: 4 }, // brute
    { r: 14, hp: 4, val: 350, fire: 2.3, col: 5 }, // orb
    { r: 11, hp: 2, val: 250, fire: 0, col: 6 }, // hunter
    { r: 16, hp: 5, val: 500, fire: 3.2, col: 6 }, // carrier
  ];

  /* ---------- stage: fixed width, height follows the host's shape ---------- */
  const S = kit.stage(fill, W, H, () => draw());
  const g = S.g; kit.shotFrom(S.cv);
  wrap.append(S.cv, pauseBtn, bombBtn);
  function makeBg() { bgGrads = BGC.map(c => { const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, c[0]); gr.addColorStop(1, c[1]); return gr; }); }
  function sizeH() {
    const w = fill.clientWidth, hh = fill.clientHeight; if (!w || !hh) return;
    const nh = Math.round(clamp(W * hh / w, 540, 780));
    if (nh !== H) { H = nh; S.H = H; P.y = clamp(P.y, 70, H - 34); P.ty = clamp(P.ty, 70, H - 34); }
    S.fit(true); makeBg(); draw();
  }
  const ro = new ResizeObserver(sizeH); ro.observe(fill);
  makeBg();

  /* ---------- audio: a few synthesised blips and booms, following the OS sound settings ---------- */
  let AC = null, master = null, noiseB = null, sndShot = 0, sndBoom = 0;
  function audioOn() {
    if (AC) { if (AC.state === 'suspended') AC.resume().catch(() => {}); return; }
    const C = window.AudioContext || window.webkitAudioContext; if (!C) return;
    try {
      AC = new C(); master = AC.createGain(); master.gain.value = 1; master.connect(AC.destination);
      noiseB = AC.createBuffer(1, AC.sampleRate * .8 | 0, AC.sampleRate); const d = noiseB.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    } catch (_) { AC = null; }
  }
  function lvl() {
    if (!AC || AC.state !== 'running') return 0;
    const X = window.ErrorOSSfx; if (X && X.enabled === false) return 0;
    if (document.body.classList.contains('muted')) return 0;
    return .22 * clamp(+kit.store.get('vol', 60) || 0, 0, 100) / 100;
  }
  function tone(f0, f1, dur, type, gain) {
    const L = lvl() * gain; if (!L) return;
    try {
      const t = AC.currentTime, o = AC.createOscillator(), gn = AC.createGain();
      o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dur);
      gn.gain.setValueAtTime(L, t); gn.gain.exponentialRampToValueAtTime(.0001, t + dur);
      o.connect(gn); gn.connect(master); o.start(t); o.stop(t + dur + .02);
    } catch (_) { /* audio hiccup: stay silent */ }
  }
  function boom(size) {
    const L = lvl() * (.5 + size * .35); if (!L || T - sndBoom < .05) return; sndBoom = T;
    try {
      const t = AC.currentTime, src = AC.createBufferSource(), f = AC.createBiquadFilter(), gn = AC.createGain(), dur = .18 + size * .3;
      src.buffer = noiseB; f.type = 'lowpass'; f.frequency.setValueAtTime(900 + size * 900, t); f.frequency.exponentialRampToValueAtTime(90, t + dur);
      gn.gain.setValueAtTime(L, t); gn.gain.exponentialRampToValueAtTime(.0001, t + dur);
      src.connect(f); f.connect(gn); gn.connect(master); src.start(t); src.stop(t + dur + .02);
    } catch (_) { /* stay silent */ }
    if (size >= 1) tone(120, 40, .3 + size * .15, 'sine', .7);
  }
  const shotSnd = () => { if (T - sndShot < .12) return; sndShot = T; tone(1300, 520, .05, 'square', .09); };

  /* ---------- effects ---------- */
  function part(x, y, vx, vy, life, size, c) { const p = grab(PT); if (!p) return; p.x = x; p.y = y; p.vx = vx; p.vy = vy; p.l = p.m = life; p.s = size; p.c = c; }
  function ring(x, y, r, vr, life, c, w) { const o = grab(RG); if (!o) return; o.x = x; o.y = y; o.r = r; o.vr = vr; o.l = o.m = life; o.c = c; o.w = w; }
  function explode(x, y, size, c) {
    const n = Math.round((8 + size * 14) * (RM ? .6 : 1));
    for (let i = 0; i < n; i++) { const a = Math.random() * TAU, v = rnd(40, 150 + size * 90); part(x, y, Math.cos(a) * v, Math.sin(a) * v, rnd(.25, .55 + size * .2), rnd(2, 4 + size), i % 3 ? c : 3); }
    for (let i = 0; i < 3 + size * 3; i++) { const a = Math.random() * TAU, v = rnd(10, 50); part(x + rnd(-6, 6) * size, y + rnd(-6, 6) * size, Math.cos(a) * v, Math.sin(a) * v, rnd(.35, .7), rnd(8, 12 + size * 6), i % 2 ? 0 : c); }
    ring(x, y, 4, 120 + size * 110, .35 + size * .1, c, 2 + size);
    boom(size);
    if (!RM) shake = Math.min(14, shake + size * 2.5);
  }
  function floater(x, y, s, c, big) { const f = grab(FT); if (!f) return; f.x = x; f.y = y; f.s = s; f.c = c; f.l = big ? 1.4 : .9; f.big = !!big; }
  function banner(a, b, c, t = 2.2) { bannerA = a; bannerB = b; bannerC = c; bannerT = t; }

  /* ---------- spawning ---------- */
  function mk(k, pat, x, y, wait) {
    const e = grab(EN); if (!e) return null; const d = KD[k];
    e.k = k; e.pat = pat; e.x = x; e.y = y; e.wait = wait || 0; e.t = 0; e.st = 0; e.r = d.r; e.hp = Math.ceil(d.hp * hpK); e.hit = 0; e.vx = 0; e.vy = 0; e.ang = 0; e.carry = k === 5; e.spin = 0;
    e.ft = d.fire ? rnd(.8, d.fire * 1.4) / fm : 99; return e;
  }
  function ebul(x, y, vx, vy, k) { const b = grab(EB); if (!b) return; b.x = x; b.y = y; b.vx = vx; b.vy = vy; b.k = k; }
  function aimed(x, y, v, n, gap, k) { const base = Math.atan2(P.y - y, P.x - x); for (let i = 0; i < n; i++) { const a = base + (i - (n - 1) / 2) * gap; ebul(x, y, Math.cos(a) * v, Math.sin(a) * v, k); } }
  function radial(x, y, v, n, off, k) { for (let i = 0; i < n; i++) { const a = off + i / n * TAU; ebul(x, y, Math.cos(a) * v, Math.sin(a) * v, k); } }

  const TPL = [
    { w: 1, f() { const x0 = rnd(70, W - 70), n = 5 + Math.min(3, wave / 4 | 0), amp = rnd(25, 60); for (let i = 0; i < n; i++) { const e = mk(0, 0, x0, -20, i * .3); if (e) { e.a = x0; e.b = amp; e.c = 2.3; e.f = i * .5; e.d = 110 * spd; } } } },
    { w: 1, f() { const L = Math.random() < .5, k = wave >= 3 ? 1 : 0; swoop(L, k, 5 + Math.min(3, wave / 5 | 0)); } },
    { w: 2, f() { const k = wave >= 4 ? 1 : 0; for (let i = 0; i < 5; i++) { const e = mk(k, 2, W / 2 + (i - 2) * 70, -30, i * .12); if (e) { e.a = e.x; e.b = -30; e.sx = W / 2 + (i - 2) * 56; e.sy = 120 - Math.abs(i - 2) * 22; e.hold = rnd(6, 10); } } } },
    { w: 3, f() { swoop(true, 0, 4); swoop(false, 0, 4); } },
    { w: 3, f() { const n = wave >= 9 ? 2 : 1 + (Math.random() < .5 ? 1 : 0); for (let i = 0; i < n; i++) { const e = mk(2, 3, n === 1 ? rnd(90, W - 90) : W * (i ? .72 : .28), -30, i * .5); if (e) { e.sy = rnd(100, 160); e.hold = 6 + Math.random() * 2; e.b = rnd(-1, 1) * 18; } } } },
    { w: 4, f() { const n = 3 + Math.min(3, wave / 6 | 0); for (let i = 0; i < n; i++) { const e = mk(4, 4, rnd(40, W - 40), -20, i * .45); if (e) e.d = rnd(150, 190) * spd; } } },
    { w: 6, f() { const n = wave >= 12 ? 3 : 2; for (let i = 0; i < n; i++) { const e = mk(3, 3, W * (i + 1) / (n + 1), -24, i * .4); if (e) { e.sy = rnd(130, 220); e.hold = 5.5; e.b = rnd(-1, 1) * 30; } } } },
    { w: 8, f() { for (let r = 0; r < 2; r++) for (let i = 0; i < 5; i++) { const e = mk(r ? 0 : 1, 2, W / 2 + (i - 2) * 80, -30 - r * 30, (r * 5 + i) * .1); if (e) { e.a = e.x; e.b = e.y; e.sx = W / 2 + (i - 2) * 54; e.sy = 90 + r * 44; e.hold = rnd(7, 12); } } } },
  ];
  function swoop(L, k, n) {
    for (let i = 0; i < n; i++) {
      const e = mk(k, 1, L ? -30 : W + 30, 70, i * .22); if (!e) continue;
      e.a = L ? -30 : W + 30; e.b = rnd(40, 90); e.c = L ? W * 1.05 : -W * .05; e.d = H * .95; e.ex = L ? W + 40 : -40; e.ey = rnd(40, 140); e.dur = 3.4 / spd;
    }
  }
  function buildWave(w) {
    sched = []; schedI = 0; waveT = 0;
    if (w % 5 === 0) { sched.push({ t: 2.3, boss: true }); return; }
    const n = 3 + Math.min(6, Math.floor(w * .75)), gap = Math.max(1.5, 3.4 - w * .11);
    let t = 1.8; const av = TPL.filter(x => x.w <= w);
    for (let i = 0; i < n; i++) {
      let p = av[Math.random() * av.length | 0]; if (av.length > 1 && p === lastTpl) p = av[(av.indexOf(p) + 1) % av.length];
      lastTpl = p; sched.push({ t, p }); t += gap + rnd(0, .8);
    }
    if (w >= 2) sched.splice(1 + (Math.random() * (n - 1) | 0), 0, { t: sched[1].t - .2, carrier: true });
    sched.sort((a, b) => a.t - b.t);
  }
  function spawn(s) {
    if (s.boss) return spawnBoss();
    if (s.carrier) { const x0 = rnd(80, W - 80), e = mk(5, 0, x0, -24, 0); if (e) { e.a = x0; e.b = 70; e.c = 1.1; e.f = 0; e.d = 62; } return; }
    s.p.f();
  }
  function startWave(n) {
    wave = n; spd = Math.min(1.8, 1 + (n - 1) * .035); fm = Math.min(2.5, .7 + n * .09); hpK = 1 + Math.floor((n - 1) / 5) * .35;
    buildWave(n); waveHit = false; clearT = 0;
    const sec = Math.floor((n - 1) / 5);
    if (n % 5 === 0) { banner('WARNING', BOSSN[(n / 5 - 1) % 4] + ' approaching', '#ff5a6a', 2.4); tone(440, 330, .35, 'square', .25); setTimeout(() => tone(440, 330, .35, 'square', .25), 420); kit.sfx(null, 'warning'); }
    else banner('WAVE ' + n, 'Sector ' + (sec % 4 + 1) + ': ' + SECTORS[sec % 4], '#9fd0ff');
    if (kit.hi.set(n, 'wave')) bestWave = n;
  }

  /* ---------- boss ---------- */
  function spawnBoss() {
    B.on = true; B.bi = (wave / 5 | 0) - 1; B.max = B.hp = Math.round(300 + 200 * B.bi); B.x = W / 2; B.y = -60; B.t = 0; B.st = 0; B.ph = 0; B.ft = 1; B.ft2 = .5; B.cyc = 0; B.ang = 0; B.hit = 0; B.dieT = 0; B.boomT = 0;
  }
  function upBoss(s) {
    B.t += s; B.hit -= s;
    if (B.st === 0) { B.y += (122 - B.y) * Math.min(1, s * 1.7); if (B.t > 2.2) { B.st = 1; B.t = 0; } return; }
    if (B.st === 2) {
      B.dieT += s; B.boomT -= s; B.y += 12 * s;
      if (B.boomT <= 0) { B.boomT = .11; explode(B.x + rnd(-60, 60), B.y + rnd(-26, 26), .8, (Math.random() * 3 | 0) ? 0 : 7); }
      if (B.dieT > 2) {
        for (let i = 0; i < 3; i++) explode(B.x + rnd(-30, 30), B.y + rnd(-15, 15), 2, i ? 0 : 3);
        ring(B.x, B.y, 10, 420, .8, 6, 5); if (!RM) flash = .6;
        B.on = false; addScore(8000 + 4000 * B.bi, B.x, B.y, true); kit.sfx('chord', 'success');
        drop(B.x - 30, B.y, 4); drop(B.x + 30, B.y, Math.random() * 4 | 0);
      }
      return;
    }
    const sp = 1 + B.bi * .14, ph = B.hp > B.max * .66 ? 0 : B.hp > B.max * .33 ? 1 : 2;
    if (ph !== B.ph) { B.ph = ph; explode(B.x, B.y, 1.2, 7); floater(B.x, B.y + 40, ph === 2 ? 'ENRAGED' : 'ARMOR CRACKED', '#ff8a7a', true); B.ft = 1; B.ft2 = 1; B.cyc = 0; }
    const mv = ph === 2 ? .95 : .6;
    B.x = W / 2 + Math.sin(B.t * mv) * (W / 2 - 86); B.y = 122 + Math.sin(B.t * 1.3) * 16;
    B.ft -= s; B.ft2 -= s;
    if (ph === 0) {
      if (B.ft <= 0) { B.ft = 1.15 / sp; aimed(B.x, B.y + 18, 165 * sp, 5, .17, 1); }
      if (B.ft2 <= 0) { B.ft2 = .5 / sp; B.side = -B.side; ebul(B.x + B.side * 46, B.y + 16, 0, 220 * sp, 0); ebul(B.x + B.side * 46, B.y + 16, B.side * 40, 210 * sp, 0); }
    } else if (ph === 1) {
      B.cyc = (B.cyc + s) % 3.6; B.ang += s * 2.7;
      if (B.cyc < 2.4 && B.ft <= 0) { B.ft = .095 / sp; for (let k = 0; k < 2; k++) { const a = B.ang + k * Math.PI; ebul(B.x, B.y + 4, Math.cos(a) * 125 * sp, Math.sin(a) * 125 * sp, 1); } }
      if (B.cyc >= 2.4 && B.ft <= 0) { B.ft = .5; aimed(B.x, B.y + 18, 190 * sp, 3, .12, 0); }
      if (B.ft2 <= 0) { B.ft2 = 7; for (let i = 0; i < 4; i++) { const x0 = i < 2 ? 50 : W - 50, e = mk(0, 0, x0, -20, (i % 2) * .35); if (e) { e.a = x0; e.b = 20; e.c = 2; e.f = 0; e.d = 120; } } }
    } else {
      B.ang += s * .9;
      if (B.ft <= 0) { B.ft = 1.4 / sp; radial(B.x, B.y + 4, 120 * sp, 14, B.ang, 1); }
      if (B.ft2 <= 0) { B.ft2 = .72 / sp; aimed(B.x, B.y + 18, 200 * sp, 3, .14, 0); }
    }
  }
  function hitBoss(x, y) {
    if (B.st !== 1) return false;
    const dx = x - B.x, dy = y - B.y - 4;
    if (dx * dx + dy * dy < 34 * 34 || ((dx - 46) * (dx - 46) + dy * dy < 22 * 22) || ((dx + 46) * (dx + 46) + dy * dy < 22 * 22)) return true;
    return false;
  }
  function damageBoss(n) {
    B.hp -= n; B.hit = .05; score += 10 * n; scoreStr = fmt(score);
    if (B.hp <= 0) { B.hp = 0; B.st = 2; B.dieT = 0; for (let i = 0; i < EB.length; i++) if (EB[i].on) { EB[i].on = false; if (i % 4 === 0) part(EB[i].x, EB[i].y, 0, -30, .5, 5, 6); } kit.sfx(null, 'heavy'); }
  }

  /* ---------- scoring, pickups ---------- */
  function addScore(v, x, y, big) {
    const pts = v * mult; score += pts; scoreStr = fmt(score); floater(x, y, '+' + fmt(pts), big ? '#ffe27a' : mult > 1 ? '#ffd84a' : '#ffffff', big);
    if (score >= next1up) { next1up = Math.round(next1up * 2.2); if (lives < 6) { lives++; floater(P.x, P.y - 30, 'EXTRA SHIP', '#7dff9a', true); kit.sfx('charge', 'success'); } }
  }
  function drop(x, y, k) { const p = grab(PU); if (!p) return; p.x = x; p.y = y; p.k = k; p.t = 0; }
  function randDrop(x, y) { const r = Math.random(); drop(x, y, r < .3 ? 0 : r < .55 ? 1 : r < .75 ? 2 : 3); }
  function collect(p) {
    const k = p.k; p.on = false; kit.sfx('charge', 'light'); ring(p.x, p.y, 6, 160, .35, [2, 6, 1, 0, 4][k], 2);
    if (k === 0) { if (P.spread < 2) { P.spread++; floater(P.x, P.y - 34, P.spread === 2 ? 'WIDE SPREAD' : 'SPREAD SHOT', '#ff8ae0', true); } else { addScore(1000, P.x, P.y - 34); } }
    else if (k === 1) { P.rapid = 12; floater(P.x, P.y - 34, 'RAPID FIRE', '#ffe27a', true); }
    else if (k === 2) { if (P.shield) addScore(500, P.x, P.y - 34); else floater(P.x, P.y - 34, 'SHIELD', '#7fe8ff', true); P.shield = true; }
    else if (k === 3) { if (bombs < 5) { bombs++; floater(P.x, P.y - 34, 'BOMB +1', '#ff9a6a', true); } else addScore(800, P.x, P.y - 34); syncBomb(); }
    else { if (lives < 6) lives++; floater(P.x, P.y - 34, 'EXTRA SHIP', '#7dff9a', true); }
  }
  function killEnemy(e) {
    const d = KD[e.k]; e.on = false; kills++;
    combo++; comboT = 2.6; const m = Math.min(8, 1 + (combo / 8 | 0));
    if (m > mult) { mult = m; floater(W / 2, 92, 'MULTIPLIER x' + m, '#ffd84a', true); kit.sfx('ding', 'light'); }
    addScore(d.val, e.x, e.y - 10, false);
    explode(e.x, e.y, e.k === 2 ? 1.3 : e.k === 5 ? 1 : .55, d.col);
    if (e.carry) drop(e.x, e.y, Math.random() * 4 | 0); else if (Math.random() < .045 + (e.k === 2 ? .12 : 0)) randDrop(e.x, e.y);
  }
  function damage(e, n, x, y) {
    e.hp -= n; e.hit = .06;
    if (e.hp <= 0) killEnemy(e); else part(x, y, rnd(-40, 40), rnd(-80, -20), .2, 3, 3);
  }

  /* ---------- player ---------- */
  function hurt() {
    if (!P.alive || P.inv > 0 || state !== 'play') return;
    waveHit = true; combo = 0; comboT = 0; mult = 1;
    if (P.shield) {
      P.shield = false; P.inv = 1.2; ring(P.x, P.y, 10, 220, .45, 1, 3); boom(.6); kit.sfx(null, 'medium');
      clearNear(P.x, P.y, 90); floater(P.x, P.y - 30, 'SHIELD BROKE', '#7fe8ff'); return;
    }
    explode(P.x, P.y, 1.8, 1); explode(P.x, P.y, 1, 3); kit.sfx('error', 'error'); if (!RM) flash = .35;
    P.alive = false; P.respawn = 1.4; lives--; P.spread = Math.max(0, P.spread - 1); P.rapid = 0;
    if (lives <= 0) { overT = 1.8; }
  }
  function clearNear(x, y, r) { for (let i = 0; i < EB.length; i++) { const b = EB[i]; if (b.on && (b.x - x) * (b.x - x) + (b.y - y) * (b.y - y) < r * r) { b.on = false; part(b.x, b.y, 0, 0, .3, 4, 1); } } }
  function bomb() {
    if (state !== 'play' || !P.alive || bombs <= 0 || bombCD > 0) { if (state === 'play' && bombs <= 0) kit.sfx('error'); return; }
    bombs--; bombCD = .6; syncBomb(); P.inv = Math.max(P.inv, 1);
    let n = 0; for (let i = 0; i < EB.length; i++) { const b = EB[i]; if (b.on) { b.on = false; if (n++ % 3 === 0) part(b.x, b.y, 0, -20, .4, 5, 6); } }
    for (let i = 0; i < EN.length; i++) { const e = EN[i]; if (e.on && e.wait <= 0 && e.y > -10) damage(e, 12, e.x, e.y); }
    if (B.on && B.st === 1) damageBoss(Math.round(B.max * .06));
    ring(P.x, P.y, 10, 700, .7, 6, 8); ring(P.x, P.y, 4, 480, .6, 3, 4);
    boom(2.2); tone(200, 40, .6, 'sawtooth', .5); kit.sfx(null, 'heavy');
    if (!RM) { flash = .5; shake = 12; }
  }
  function syncBomb() { bombCount.textContent = String(bombs); bombBtn.classList.toggle('empty', bombs <= 0); }
  function fire() {
    const L = P.spread, y = P.y - 18;
    const add = (x, vx) => { const b = grab(PB); if (!b) return; b.x = x; b.y = y; b.vx = vx; b.vy = -740; };
    add(P.x - 6, 0); add(P.x + 6, 0);
    if (L >= 1) { add(P.x - 10, -120); add(P.x + 10, 120); }
    if (L >= 2) { add(P.x - 12, -250); add(P.x + 12, 250); }
    shotSnd();
  }

  /* ---------- update ---------- */
  function update(s) {
    T += s; scroll += s; warp = Math.max(0, warp - s);
    if (bannerT > 0) bannerT -= s;
    if (shake > 0) shake = Math.max(0, shake - s * 30);
    if (flash > 0) flash = Math.max(0, flash - s * 1.6);
    const play = state === 'play';
    // particles, rings, floaters
    const dragK = Math.pow(.05, s);
    for (let i = 0; i < PT.length; i++) { const p = PT[i]; if (!p.on) continue; p.l -= s; if (p.l <= 0) { p.on = false; continue; } p.vx *= dragK; p.vy *= dragK; p.x += p.vx * s; p.y += p.vy * s; }
    for (let i = 0; i < RG.length; i++) { const o = RG[i]; if (!o.on) continue; o.l -= s; if (o.l <= 0) { o.on = false; continue; } o.r += o.vr * s; o.vr *= Math.pow(.2, s); }
    for (let i = 0; i < FT.length; i++) { const f = FT[i]; if (!f.on) continue; f.l -= s; f.y -= (f.big ? 26 : 40) * s; if (f.l <= 0) f.on = false; }
    if (state === 'menu') { menuShip(s); return; }
    if (!play && state !== 'over' && state !== 'won') return;

    // player
    bombCD -= s;
    if (play) {
      if (!P.alive) {
        P.respawn -= s;
        if (P.respawn <= 0 && lives > 0) { P.alive = true; P.x = P.tx = W / 2; P.y = P.ty = H - 90; P.inv = 2.5; clearNear(P.x, P.y, 160); drag.sx = P.x; drag.sy = P.y; drag.ax = drag.lx; drag.ay = drag.ly; }
        if (lives <= 0 && (overT -= s) <= 0) return gameOver();
      } else {
        const kx = held.r - held.l, ky = held.d - held.u;
        if (kx || ky) { const m = kx && ky ? .7071 : 1; P.tx = clamp(P.x + kx * m * 300 * s, 18, W - 18); P.ty = clamp(P.y + ky * m * 300 * s, 70, H - 30); drag.sx = P.tx; drag.sy = P.ty; drag.ax = drag.lx; drag.ay = drag.ly; }
        const ox = P.x, dx = P.tx - P.x, dy = P.ty - P.y, d = Math.hypot(dx, dy), mx = 1500 * s;
        if (d > mx) { P.x += dx / d * mx; P.y += dy / d * mx; } else { P.x = P.tx; P.y = P.ty; }
        P.vx = (P.x - ox) / s; P.bank += (clamp(P.vx / 480, -1, 1) - P.bank) * Math.min(1, s * 10);
        P.inv = Math.max(0, P.inv - s); P.rapid = Math.max(0, P.rapid - s);
        P.fireT -= s; if (P.fireT <= 0) { P.fireT += P.rapid > 0 ? .07 : .13; if (P.fireT < 0) P.fireT = 0; fire(); }
        if ((P.trailT -= s) <= 0) { P.trailT = .035; part(P.x + rnd(-5, 5), P.y + 22, rnd(-10, 10), rnd(80, 140), .25, rnd(2, 3.5), 1); }
      }
      if (comboT > 0) { comboT -= s; if (comboT <= 0) { combo = 0; mult = 1; } }
      // wave flow
      waveT += s;
      while (schedI < sched.length && sched[schedI].t <= waveT) spawn(sched[schedI++]);
    }

    // player bullets
    for (let i = 0; i < PB.length; i++) {
      const b = PB[i]; if (!b.on) continue;
      b.x += b.vx * s; b.y += b.vy * s;
      if (b.y < -20 || b.x < -20 || b.x > W + 20) { b.on = false; continue; }
      if (B.on && hitBoss(b.x, b.y)) { b.on = false; damageBoss(1); part(b.x, b.y, rnd(-50, 50), rnd(-90, -30), .2, 3, 1); continue; }
      for (let j = 0; j < EN.length; j++) {
        const e = EN[j]; if (!e.on || e.wait > 0 || e.y < -8) continue;
        const ex = b.x - e.x, ey = b.y - e.y, r = e.r + 3;
        if (ex * ex + ey * ey < r * r) { b.on = false; damage(e, 1, b.x, b.y); break; }
      }
    }

    // enemies
    nEn = 0;
    for (let i = 0; i < EN.length; i++) {
      const e = EN[i]; if (!e.on) continue; nEn++;
      if (e.wait > 0) { e.wait -= s; continue; }
      upEnemy(e, s); if (!e.on) continue;
      e.hit -= s;
      if (play && P.alive) {
        const dx = P.x - e.x, dy = P.y - e.y, r = e.r + 7;
        if (dx * dx + dy * dy < r * r) { if (P.inv <= 0) { damage(e, 4, e.x, e.y); hurt(); } }
        const d = KD[e.k];
        if (d.fire && e.y > 10 && e.y < H * .62 && (e.k !== 0 || wave >= 3) && (e.k !== 1 || wave >= 2)) {
          e.ft -= s;
          if (e.ft <= 0) {
            e.ft = d.fire * rnd(.75, 1.3) / fm; const v = 150 * Math.min(1.6, spd);
            if (e.k === 0 || e.k === 5) aimed(e.x, e.y + 8, v, 1, 0, 0);
            else if (e.k === 1) ebul(e.x, e.y + 10, 0, v * 1.15, 0);
            else if (e.k === 2) aimed(e.x, e.y + 14, v, 3, .22, 2);
            else if (e.k === 3) { e.spin += .4; radial(e.x, e.y, v * .8, 8, e.spin, 1); }
          }
        }
      }
    }
    if (B.on) { upBoss(s); if (play && P.alive && B.st === 1 && Math.abs(P.x - B.x) < 58 && Math.abs(P.y - B.y) < 26) hurt(); }

    // enemy bullets
    for (let i = 0; i < EB.length; i++) {
      const b = EB[i]; if (!b.on) continue;
      b.x += b.vx * s; b.y += b.vy * s;
      if (b.y < -20 || b.y > H + 20 || b.x < -20 || b.x > W + 20) { b.on = false; continue; }
      if (play && P.alive) { const dx = b.x - P.x, dy = b.y - P.y; if (dx * dx + dy * dy < (P.shield ? 196 : 36)) { b.on = false; hurt(); } }
    }

    // pickups
    for (let i = 0; i < PU.length; i++) {
      const p = PU[i]; if (!p.on) continue; p.t += s; p.y += 72 * s; p.x += Math.sin(p.t * 3) * 22 * s;
      if (play && P.alive) {
        const dx = P.x - p.x, dy = P.y - p.y, d = Math.hypot(dx, dy);
        if (d < 24) { collect(p); continue; }
        if (d < 90) { p.x += dx / d * 260 * s; p.y += dy / d * 260 * s; }
      }
      if (p.y > H + 20) p.on = false;
    }

    // wave clear
    if (play && lives > 0 && !clearT && schedI >= sched.length && nEn === 0 && !B.on && wave > 0) {
      clearT = 2;
      if (!waveHit) { const bonus = 1000 * Math.min(10, wave); score += bonus; scoreStr = fmt(score); floater(W / 2, H * .44, 'NO HIT BONUS +' + fmt(bonus), '#7dff9a', true); }
      banner('WAVE ' + wave + ' CLEAR', wave % 5 === 0 ? 'Sector secured' : 'Stay sharp', '#7dff9a', 1.6); warp = 1.6; kit.sfx('notify', 'success');
    }
    if (play && clearT > 0) { clearT -= s; if (clearT <= 0) { clearT = 0; if (wave === 20 && !won) return win(); startWave(wave + 1); } }
  }
  function upEnemy(e, s) {
    e.t += s; const ox = e.x, oy = e.y;
    switch (e.pat) {
      case 0: e.y += e.d * s; e.x = e.a + Math.sin(e.t * e.c + e.f) * e.b; break;
      case 1: { const u = e.t / e.dur; if (u >= 1) { e.on = false; return; } const v = 1 - u; e.x = v * v * e.a + 2 * v * u * e.c + u * u * e.ex; e.y = v * v * e.b + 2 * v * u * e.d + u * u * e.ey; break; }
      case 2:
        if (e.st === 0) { const u = Math.min(1, e.t / 1.3), q = 1 - (1 - u) * (1 - u); e.x = e.a + (e.sx - e.a) * q; e.y = e.b + (e.sy - e.b) * q; if (u >= 1) { e.st = 1; e.t = 0; } }
        else if (e.st === 1) { e.x = e.sx + Math.sin(T * .9) * 24; e.y = e.sy + Math.sin(T * 1.7 + e.sx * .05) * 5; if (e.t > e.hold || (e.t > 1.5 && Math.random() < s * .05 * fm)) { e.st = 2; e.vx = clamp((P.x - e.x) * .5, -130, 130); e.vy = 40; } }
        else { e.vy = Math.min(330 * spd, e.vy + 420 * s); e.x += e.vx * s; e.y += e.vy * s; }
        break;
      case 3:
        if (e.st === 0) { e.y += (e.sy - e.y) * Math.min(1, s * 2.2); e.x = clamp(e.x + Math.sin(e.t * .7) * e.b * s, 30, W - 30); if (e.t > e.hold) { e.st = 1; e.vy = 0; } }
        else { e.vy += 160 * s; e.y += e.vy * s; }
        break;
      case 4: e.vx += Math.sign(P.x - e.x) * 380 * s; e.vx = clamp(e.vx * Math.pow(.6, s), -150 * spd, 150 * spd); e.x += e.vx * s; e.y += e.d * s; break;
    }
    if (e.pat !== 3 && e.pat !== 0) { const dx = e.x - ox, dy = e.y - oy; if (dx || dy) { const a = Math.atan2(-dx, dy); e.ang += (a - e.ang) * Math.min(1, s * 8); } }
    if (e.t > .6 && (e.y > H + 40 || e.y < -90 || e.x < -80 || e.x > W + 80)) e.on = false;
  }
  function menuShip(s) {
    P.x = W / 2 + Math.sin(T * .8) * 60; P.y = H - 120 + Math.sin(T * 1.6) * 10; P.bank = Math.cos(T * .8) * .5; P.alive = true; P.inv = 0;
    if ((P.trailT -= s) <= 0) { P.trailT = .04; part(P.x + rnd(-5, 5), P.y + 22, rnd(-10, 10), rnd(80, 140), .25, rnd(2, 3.5), 1); }
  }

  /* ---------- drawing ---------- */
  const put = (sp, x, y) => g.drawImage(sp.c, x - sp.w / 2, y - sp.h / 2, sp.w, sp.h);
  function putRot(sp, x, y, a) { if (!a) return put(sp, x, y); g.save(); g.translate(x, y); g.rotate(a); g.drawImage(sp.c, -sp.w / 2, -sp.h / 2, sp.w, sp.h); g.restore(); }
  function draw() {
    if (!bgGrads.length) return;
    const sec = wave > 0 ? Math.floor((wave - 1) / 5) % 4 : 0;
    g.setTransform(1, 0, 0, 1, 0, 0); const k = S.cv.width / W; g.setTransform(k, 0, 0, k, 0, 0);
    g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
    g.fillStyle = bgGrads[sec]; g.fillRect(0, 0, W, H);
    if (shake > 0 && !RM) g.translate((Math.random() - .5) * shake, (Math.random() - .5) * shake);
    // nebula and a far planet scroll slowly
    const ny = (scroll * 8) % NEB.h;
    g.globalAlpha = .9; g.drawImage(NEB.c, 0, ny - NEB.h, W, NEB.h); g.drawImage(NEB.c, 0, ny, W, NEB.h); if (ny + NEB.h < H) g.drawImage(NEB.c, 0, ny + NEB.h, W, NEB.h);
    g.globalAlpha = .7; put(PLANET, W * .78, ((scroll * 4 + 140) % (H + 260)) - 130); g.globalAlpha = 1;
    // stars in three layers
    const wv = 1 + warp * 5;
    for (let i = 0; i < NS; i++) {
      const L = i % 3, sp = (L === 0 ? 14 : L === 1 ? 38 : 90) * wv; let y = (starY[i] + scroll * sp) % (H + 20) - 10;
      g.fillStyle = L === 0 ? 'rgba(160,170,255,.45)' : L === 1 ? 'rgba(210,220,255,.7)' : '#fff';
      const sz = L === 0 ? 1 : L === 1 ? 1.4 : 1.8; g.fillRect(starX[i], y, sz, L === 2 ? sz + warp * 14 : sz);
    }
    // pickups
    for (let i = 0; i < PU.length; i++) { const p = PU[i]; if (!p.on) continue; const sc = 1 + Math.sin(p.t * 6) * .08; g.drawImage(PUS[p.k].c, p.x - 14 * sc, p.y - 14 * sc, 28 * sc, 28 * sc); }
    // enemies
    for (let i = 0; i < EN.length; i++) {
      const e = EN[i]; if (!e.on || e.wait > 0) continue;
      const sp = e.hit > 0 ? EWHITE[e.k] : ESPR[e.k];
      if (e.carry) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = .5 + Math.sin(T * 8) * .2; g.drawImage(GLOW[6].c, e.x - 26, e.y - 26, 52, 52); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; }
      putRot(sp, e.x, e.y, e.k === 3 ? T * 2 : e.ang);
    }
    // boss
    if (B.on) {
      const bs = (B.hit > 0 ? BOSS_WHITE : BOSS_SPR)[B.bi % 4];
      const jit = B.st === 2 && !RM ? (Math.random() - .5) * 4 : 0;
      put(bs, B.x + jit, B.y);
      g.globalCompositeOperation = 'lighter';
      const pulse = 22 + Math.sin(T * (6 + B.ph * 4)) * 5;
      g.drawImage(GLOW[B.ph === 2 ? 7 : B.ph === 1 ? 2 : 1].c, B.x - pulse, B.y + 4 - pulse, pulse * 2, pulse * 2);
      g.globalCompositeOperation = 'source-over';
    }
    // bullets
    g.globalCompositeOperation = 'lighter';
    for (let i = 0; i < PB.length; i++) { const b = PB[i]; if (b.on) g.drawImage(PBUL.c, b.x - 4, b.y - 11, 8, 22); }
    g.globalCompositeOperation = 'source-over';
    for (let i = 0; i < EB.length; i++) { const b = EB[i]; if (b.on) g.drawImage(EBUL[b.k].c, b.x - 7, b.y - 7, 14, 14); }
    // player
    if (P.alive && state !== 'over') {
      const blink = P.inv > 0 && state === 'play' && ((P.inv * 12 | 0) % 2 === 0);
      g.globalCompositeOperation = 'lighter';
      const fl = 7 + Math.random() * 4;
      g.drawImage(GLOW[1].c, P.x - 6.5 - fl / 2, P.y + 18, fl, fl * 1.6); g.drawImage(GLOW[1].c, P.x + 6.5 - fl / 2, P.y + 18, fl, fl * 1.6);
      g.drawImage(GLOW[0].c, P.x - 9, P.y + 16, 6, 8); g.drawImage(GLOW[0].c, P.x + 3, P.y + 16, 6, 8);
      g.globalCompositeOperation = 'source-over';
      g.globalAlpha = blink ? (RM ? .5 : .25) : 1;
      g.save(); g.translate(P.x, P.y); g.scale(1 - Math.abs(P.bank) * .28, 1); g.drawImage(SHIP.c, -22, -25, 44, 50); g.restore();
      g.globalAlpha = 1;
      if (P.shield) { g.strokeStyle = 'rgba(127,232,255,' + (.55 + Math.sin(T * 6) * .2) + ')'; g.lineWidth = 2; g.beginPath(); g.arc(P.x, P.y, 26, 0, TAU); g.stroke(); g.globalAlpha = .18; g.drawImage(GLOW[1].c, P.x - 30, P.y - 30, 60, 60); g.globalAlpha = 1; }
      if (state === 'play') { g.fillStyle = '#fff'; g.beginPath(); g.arc(P.x, P.y, 2.2, 0, TAU); g.fill(); }
    }
    // particles and rings
    g.globalCompositeOperation = 'lighter';
    for (let i = 0; i < PT.length; i++) { const p = PT[i]; if (!p.on) continue; g.globalAlpha = p.l / p.m; const s2 = p.s * 2; g.drawImage(GLOW[p.c].c, p.x - s2 / 2, p.y - s2 / 2, s2, s2); }
    g.globalAlpha = 1;
    for (let i = 0; i < RG.length; i++) { const o = RG[i]; if (!o.on) continue; g.globalAlpha = o.l / o.m; g.strokeStyle = COL[o.c]; g.lineWidth = o.w; g.beginPath(); g.arc(o.x, o.y, o.r, 0, TAU); g.stroke(); }
    g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
    // floaters
    g.textAlign = 'center'; g.textBaseline = 'middle';
    for (let i = 0; i < FT.length; i++) {
      const f = FT[i]; if (!f.on) continue; g.globalAlpha = Math.min(1, f.l * 2.5);
      g.font = f.big ? `900 15px ${FONT}` : `800 11px ${FONT}`; g.lineWidth = 3; g.strokeStyle = 'rgba(0,0,0,.6)'; g.strokeText(f.s, f.x, f.y); g.fillStyle = f.c; g.fillText(f.s, f.x, f.y);
    }
    g.globalAlpha = 1;
    g.setTransform(k, 0, 0, k, 0, 0);
    if (state === 'menu') drawLogo(); else hud();
    if (flash > 0 && !RM) { g.fillStyle = 'rgba(255,255,255,' + Math.min(.7, flash) + ')'; g.fillRect(0, 0, W, H); }
  }
  let logoGrad = null;
  function drawLogo() {
    if (!logoGrad) { logoGrad = g.createLinearGradient(0, 40, 0, 96); logoGrad.addColorStop(0, '#ffffff'); logoGrad.addColorStop(.45, '#bfe9ff'); logoGrad.addColorStop(1, '#8f9cff'); }
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.font = `900 46px ${FONT}`; g.lineWidth = 8; g.strokeStyle = 'rgba(20,30,110,.8)';
    g.strokeText('STAR', W / 2, 52); g.strokeText('SIEGE', W / 2, 98); g.fillStyle = logoGrad; g.fillText('STAR', W / 2, 52); g.fillText('SIEGE', W / 2, 98);
  }
  function hud() {
    g.textBaseline = 'middle'; g.textAlign = 'left';
    g.font = `900 21px ${FONT}`; g.lineWidth = 4; g.strokeStyle = 'rgba(0,0,0,.55)'; g.strokeText(scoreStr, 12, 24); g.fillStyle = '#fff'; g.fillText(scoreStr, 12, 24);
    if (mult > 1 || combo > 0) {
      g.font = `900 14px ${FONT}`; g.fillStyle = '#ffd84a'; g.fillText('x' + mult, 12, 46);
      g.fillStyle = 'rgba(255,255,255,.15)'; g.fillRect(38, 43, 54, 5); g.fillStyle = '#ffd84a'; g.fillRect(38, 43, 54 * clamp(comboT / 2.6, 0, 1), 5);
    }
    g.textAlign = 'center'; g.font = `800 11px ${FONT}`; g.fillStyle = 'rgba(200,215,255,.8)'; g.fillText(wave ? 'WAVE ' + wave : '', W / 2, 20);
    if (lives > 4) { g.drawImage(SHIP.c, W - 92, 12, 15, 17); g.textAlign = 'left'; g.font = `900 13px ${FONT}`; g.fillStyle = '#fff'; g.fillText('x' + lives, W - 74, 21); }
    else for (let i = 0; i < lives; i++) g.drawImage(SHIP.c, W - 70 - i * 18, 12, 15, 17);
    // power-ups in use, bottom left
    let y = H - 20; g.textAlign = 'left'; g.font = `800 10px ${FONT}`;
    if (P.spread > 0) { g.fillStyle = '#ff8ae0'; g.fillText('SPREAD ' + (P.spread === 2 ? 'II' : 'I'), 12, y); y -= 16; }
    if (P.rapid > 0) { g.fillStyle = '#ffe27a'; g.fillText('RAPID', 12, y); g.fillStyle = 'rgba(255,255,255,.18)'; g.fillRect(52, y - 2.5, 50, 5); g.fillStyle = '#ffd84a'; g.fillRect(52, y - 2.5, 50 * P.rapid / 12, 5); y -= 16; }
    if (P.shield) { g.fillStyle = '#7fe8ff'; g.fillText('SHIELD', 12, y); }
    // boss bar
    if (B.on && B.st < 2) {
      const f = B.st === 0 ? Math.min(1, B.t / 2) : B.hp / B.max, x0 = 34, w = W - 68;
      g.textAlign = 'center'; g.font = `900 10px ${FONT}`; g.fillStyle = '#ffb0b8'; g.fillText(BOSSN[B.bi % 4] + (B.bi >= 4 ? ' II' : ''), W / 2, 60);
      g.fillStyle = 'rgba(0,0,0,.5)'; g.fillRect(x0 - 2, 67, w + 4, 9); g.fillStyle = 'rgba(255,255,255,.12)'; g.fillRect(x0, 69, w, 5);
      g.fillStyle = B.ph === 2 ? '#ff5a4a' : B.ph === 1 ? '#ff8ae0' : '#ffd84a'; g.fillRect(x0, 69, w * f, 5);
      g.fillStyle = 'rgba(0,0,0,.6)'; g.fillRect(x0 + w * .33, 69, 1.5, 5); g.fillRect(x0 + w * .66, 69, 1.5, 5);
    }
    // wave banner
    if (bannerT > 0) {
      const a = Math.min(1, bannerT * 2, (2.6 - bannerT) * 4), yy = H * .36;
      g.globalAlpha = clamp(a, 0, 1); g.textAlign = 'center';
      g.fillStyle = 'rgba(5,8,30,.45)'; g.fillRect(0, yy - 30, W, 58);
      g.font = `900 30px ${FONT}`; g.lineWidth = 5; g.strokeStyle = 'rgba(0,0,0,.6)'; g.strokeText(bannerA, W / 2, yy - 6); g.fillStyle = bannerC; g.fillText(bannerA, W / 2, yy - 6);
      g.font = `700 12px ${FONT}`; g.fillStyle = '#d6dcff'; g.fillText(bannerB, W / 2, yy + 17);
      g.globalAlpha = 1;
    }
  }

  /* ---------- loop and flow ---------- */
  const loop = kit.loop(dt => {
    let s = dt / 1000;
    // sub-step long frames so fast bullets never tunnel through enemies
    while (s > 0) { const st = Math.min(s, 1 / 45); update(st); s -= st; if (state === 'paused') break; }
    draw();
  });
  function card(o, cls) {
    if (ov) ov.remove(); ov = null;
    if (o) { ov = kit.overlay(fill, o); ov.classList.add('ss-ov'); if (cls) ov.classList.add(cls); }
    const inGame = state === 'play';
    pauseBtn.hidden = !inGame; bombBtn.hidden = !(inGame || state === 'paused');
  }
  const helpTxt = () => kit.phone
    ? 'Drag anywhere to fly: the ship moves with your finger but stays clear of it. Firing is automatic. Tap the bomb to clear the sky.'
    : 'Drag with the mouse or use the arrows or W A S D to fly. Firing is automatic. Space drops a bomb, P pauses.';
  function chips() {
    return h('div', { class: 'ss-chips' }, ['Spread', 'Rapid', 'Shield', 'Bomb'].map((t, i) => h('span', {}, h('i', { style: { background: PU_C[i] } }, PU_L[i]), t)));
  }
  function menu() {
    state = 'menu'; resetRun(); wave = 0;
    card({ title: 'Hold the line, pilot', text: 'The Lumen Reach is under siege. Survive 20 waves and break the four flagships.',
      extra: h('div', { style: { display: 'grid', gap: '8px', justifyItems: 'center' } }, chips(), h('p', { class: 'ss-help' }, helpTxt()),
        best ? h('p', { class: 'ss-stat' }, 'Best ' + fmt(best) + (bestWave ? '  ·  Wave ' + bestWave : '')) : null),
      btn: 'Launch', onBtn: start });
    loop.start();
  }
  function resetRun() {
    [PB, EB, EN, PU, FT].forEach(clearPool); B.on = false;
    score = 0; scoreStr = '0'; lives = 3; bombs = 2; combo = 0; comboT = 0; mult = 1; next1up = 40000; kills = 0; won = false; newBest = false;
    P.x = P.tx = W / 2; P.y = P.ty = H - 90; P.alive = true; P.inv = 0; P.spread = 0; P.rapid = 0; P.shield = false; P.fireT = .2; P.bank = 0;
    held.l = held.r = held.u = held.d = 0; drag.id = null; syncBomb();
  }
  function start() {
    audioOn(); kit.sfx('tap', 'light'); RM = kit.reduced();
    resetRun(); state = 'play'; card(null); P.inv = 2; startWave(1); loop.start();
  }
  function pause() {
    if (state !== 'play') return;
    state = 'paused'; held.l = held.r = held.u = held.d = 0; drag.id = null;
    card({ title: 'Paused', text: `Wave ${wave}  ·  Score ${scoreStr}`, extra: h('p', { class: 'ss-help' }, helpTxt()), btn: 'Resume', onBtn: resume,
    });
    const row = h('div', { class: 'ss-row' }, kit.btn('Quit to title', e => { e.stopPropagation(); menu(); }));
    ov.querySelector('.st-ov-card').append(row);
    loop.stop(); draw(); if (AC && AC.state === 'running') AC.suspend().catch(() => {});
  }
  function resume() {
    if (state !== 'paused') return;
    audioOn(); RM = kit.reduced(); state = 'play'; card(null); loop.start();
  }
  function finishScores() { newBest = kit.hi.set(score); best = kit.hi.get(); kit.save('runs', (kit.load('runs', 0) || 0) + 1); }
  function gameOver() {
    state = 'over'; finishScores();
    card({ title: 'Ship lost', text: `Score ${scoreStr}  ·  Wave ${wave}  ·  ${kills} kills`,
      extra: h('p', { class: 'ss-stat' }, newBest && score ? 'New best score!' : 'Best ' + fmt(best)), btn: 'Fly again', onBtn: start });
  }
  function win() {
    state = 'won'; won = true; finishScores(); kit.save('won', true); kit.sfx('chord', 'success');
    card({ title: 'Sector secured!', text: `All four flagships are down. Score ${scoreStr}  ·  ${kills} kills`,
      extra: h('div', { style: { display: 'grid', gap: '8px', justifyItems: 'center' } }, h('p', { class: 'ss-stat' }, newBest ? 'New best score!' : 'Best ' + fmt(best)),
        h('p', { class: 'ss-help' }, 'Keep flying into endless waves that get harder and harder, with your score and ships intact.'),
        h('div', { class: 'ss-row' }, kit.btn('New game', e => { e.stopPropagation(); start(); }))),
      btn: 'Keep going', onBtn: () => { audioOn(); state = 'play'; card(null); startWave(21); loop.start(); } });
  }
  const primary = () => { const b = ov && ov.querySelector('.st-btn-pri'); if (b) b.click(); };

  /* ---------- input ---------- */
  const SENS = kit.phone ? 1.25 : 1.1;
  wrap.addEventListener('pointerdown', e => {
    if (e.target.closest('button')) return;
    e.preventDefault(); audioOn();
    if (state !== 'play' || drag.id != null) return;
    drag.id = e.pointerId; try { wrap.setPointerCapture(e.pointerId); } catch (_) { /* fine */ }
    const p = S.pt(e); drag.ax = drag.lx = p.x; drag.ay = drag.ly = p.y; drag.sx = P.x; drag.sy = P.y; P.tx = P.x; P.ty = P.y;
  });
  wrap.addEventListener('pointermove', e => {
    if (e.pointerId !== drag.id || state !== 'play') return;
    const p = S.pt(e); drag.lx = p.x; drag.ly = p.y;
    let tx = drag.sx + (p.x - drag.ax) * SENS, ty = drag.sy + (p.y - drag.ay) * SENS;
    const cx = clamp(tx, 18, W - 18), cy = clamp(ty, 70, H - 30);
    if (cx !== tx) { drag.sx = cx; drag.ax = p.x; } if (cy !== ty) { drag.sy = cy; drag.ay = p.y; }
    P.tx = cx; P.ty = cy;
  });
  const endDrag = e => { if (e.pointerId === drag.id) drag.id = null; };
  wrap.addEventListener('pointerup', endDrag); wrap.addEventListener('pointercancel', endDrag); wrap.addEventListener('lostpointercapture', endDrag);
  bombBtn.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); bomb(); });
  pauseBtn.addEventListener('pointerdown', e => { e.stopPropagation(); });
  pauseBtn.addEventListener('click', e => { e.stopPropagation(); pause(); });
  const MOVE = { arrowleft: 'l', a: 'l', arrowright: 'r', d: 'r', arrowup: 'u', w: 'u', arrowdown: 'd', s: 'd' };
  kit.keys(e => {
    const k = e.key.toLowerCase();
    if (MOVE[k]) { if (state === 'play') held[MOVE[k]] = 1; return true; }
    if (k === ' ' || k === 'spacebar') { if (state === 'play') bomb(); else if (!e.repeat) primary(); return true; }
    if (k === 'enter') { if (state !== 'play' && !e.repeat) primary(); return true; }
    if (k === 'p' || k === 'escape') { if (state === 'play') pause(); else if (state === 'paused') resume(); return true; }
    if (k === 'b' || k === 'x') { bomb(); return true; }
  });
  const ku = e => { const m = MOVE[(e.key || '').toLowerCase()]; if (m) held[m] = 0; };
  document.addEventListener('keyup', ku);
  kit.on('pause', () => { held.l = held.r = held.u = held.d = 0; pause(); if (AC && AC.state === 'running') AC.suspend().catch(() => {}); });
  kit.on('resume', () => { RM = kit.reduced(); });
  kit.on('destroy', () => { document.removeEventListener('keyup', ku); ro.disconnect(); loop.stop(); if (AC) { AC.close().catch(() => {}); AC = null; } });

  sizeH(); menu();
};
