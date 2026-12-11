/* Bastion Line for the ErrorOS Store: tower defense on three hand-made maps, 20 waves each.
   Pick a tower card (or keys 1-4), then click a free tile to build it. On touch: tap a tile to preview, tap again to build.
   Click a tower to upgrade (U), sell (S) or change its targeting (T). Space calls the next wave, F toggles x2, P or Esc pauses.
   Arrow keys move a build cursor and Enter acts on it. The best wave reached on each map is saved. */
(window.ErrorOSStoreApps = window.ErrorOSStoreApps || {}).bastion = (root, kit) => {
  'use strict';
  const { h } = kit;
  const T = 50, GC = 14, GR = 10, MW = GC * T, MH = GR * T, HUD = 44, TAU = Math.PI * 2, NW = 20, PI = Math.PI;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const rng = s => () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

  if (!document.getElementById('bl-css')) document.head.append(h('style', { id: 'bl-css' }, `
.st-app.bl { background: #17110b; color: #f5e9d4; }
.bl-fill { background: #17110b; }
.bl .st-ov { background: rgba(12,8,4,.58); }
.bl .st-ov-card { background: linear-gradient(#3b2a19, #22170d); color: #f5e9d4; border: 1px solid #7a5a30; max-width: 610px; width: 100%; max-height: 100%; overflow: auto; }
.bl .st-ov-card > b { font-size: 27px; color: #ffd27a; letter-spacing: .02em; }
.bl .st-ov-card p { color: #e0cfae; }
.bl .st-btn { background: rgba(255,255,255,.08); color: #f5e9d4; border-color: rgba(255,220,150,.3); min-height: 40px; }
.bl .st-btn-pri { background: linear-gradient(#f0b24a, #b8731d); color: #1b1006; border-color: transparent; }
.bl-maps { display: flex; gap: 10px; flex-wrap: wrap; justify-content: center; width: 100%; }
.bl .bl-map { flex: 1 1 96px; max-width: 182px; display: grid; gap: 3px; padding: 8px; border-radius: 12px; border: 1px solid rgba(255,220,150,.25); background: rgba(0,0,0,.25); color: inherit; font: inherit; cursor: pointer; text-align: left; }
.bl .bl-map:hover, .bl .bl-map:focus-visible { border-color: #f0c060; background: rgba(240,192,96,.13); outline: none; }
.bl .bl-map:active { transform: scale(.98); }
.bl .bl-map canvas { width: 100%; height: auto; aspect-ratio: 7 / 5; border-radius: 7px; display: block; }
.bl .st-ov-card .bl-map b { font-size: 15px; color: #fff3dc; letter-spacing: 0; }
.bl .bl-map small { color: #d7bd8f; font-size: 12px; }
.bl .bl-map i { font-style: normal; color: #ffd27a; }
.bl-help { font-size: 12.5px; color: #cdb48a !important; margin: 4px 0 0 !important; text-align: left; line-height: 1.45; }
.bl-row { display: flex; gap: 8px; flex-wrap: wrap; justify-content: center; }
`));
  root.classList.add('bl');
  const fill = h('div', { class: 'st-fill bl-fill' });
  root.append(fill);

  /* ---------- data ---------- */
  const MAPS = [
    { name: 'Meadow Ford', diff: 'Easy', mul: 1, gold: 250, deco: 0, path: [[-1, 2], [3, 2], [3, 7], [7, 7], [7, 2], [10, 2], [10, 6], [13, 6]],
      th: { g1: '#6fae4a', g2: '#68a645', tuft: '#4f8a33', flw: ['#ffe36b', '#ffffff', '#ff9ec4'], pe: '#6e5230', p1: '#cfab70', p2: '#b08850' } },
    { name: 'Ashen Pass', diff: 'Normal', mul: 1.2, gold: 300, deco: 1, path: [[-1, 1], [4, 1], [4, 8], [9, 8], [9, 4], [13, 4]],
      th: { g1: '#c39a63', g2: '#bb925a', tuft: '#9c7442', flw: ['#e8c98f', '#8a6a44', '#d9b27a'], pe: '#4e3a2a', p1: '#8f7a66', p2: '#776353' } },
    { name: 'Frostmere', diff: 'Hard', mul: 1.4, gold: 330, deco: 2, path: [[2, -1], [2, 5], [7, 5], [7, 8], [11, 8], [11, 2], [13, 2]],
      th: { g1: '#e4edf5', g2: '#d9e4ee', tuft: '#b6c8d9', flw: ['#ffffff', '#a9d4f0', '#c8d8ea'], pe: '#5f7389', p1: '#a6b9cb', p2: '#8fa4b8' } },
  ];
  const TT = [
    { name: 'Arrow Tower', short: 'Arrow', cost: [50, 60, 110], dmg: [10, 18, 32], rng: [2.6, 2.9, 3.3], rate: [.62, .5, .38], air: 1,
      info: ['Quick, cheap shots.', 'Hits flyers. Weak on armor.'] },
    { name: 'Cannon', short: 'Cannon', cost: [80, 95, 160], dmg: [24, 44, 80], rng: [2.3, 2.5, 2.8], rate: [1.45, 1.3, 1.15], splash: [.9, 1.05, 1.25], air: 0,
      info: ['Shells burst on a crowd.', 'Ground only. Cracks armor.'] },
    { name: 'Frost Spire', short: 'Frost', cost: [70, 75, 130], dmg: [4, 8, 14], rng: [2.2, 2.5, 2.8], rate: [.9, .8, .7], slow: [.35, .48, .6], slowT: [1.6, 2, 2.4], fz: [0, 0, .9], air: 1,
      info: ['Chills and slows foes.', 'Top level freezes a group.'] },
    { name: 'Storm Coil', short: 'Storm', cost: [120, 130, 210], dmg: [24, 38, 58], rng: [2.4, 2.7, 3], rate: [1.35, 1.2, 1.05], chain: [3, 4, 6], air: 1,
      info: ['Lightning leaps between foes.', 'Ignores armor. Hits flyers.'] },
  ];
  const ET = {
    g: { name: 'Mudling', hp: 34, spd: 1, arm: 0, gold: 5, leak: 1, r: 11, trait: 'Basic' },
    r: { name: 'Skitter', hp: 20, spd: 1.9, arm: 0, gold: 4, leak: 1, r: 9, trait: 'Fast' },
    b: { name: 'Ironback', hp: 95, spd: .68, arm: 3, gold: 10, leak: 2, r: 14, trait: 'Armored' },
    f: { name: 'Gloomwing', hp: 38, spd: 1.25, arm: 0, gold: 7, leak: 1, r: 11, fly: 1, trait: 'Flying' },
    B: { name: 'Gravemaw', hp: 470, spd: .46, arm: 5, gold: 150, leak: 10, r: 22, boss: 1, trait: 'Boss' },
  };
  const WV = ['g8:1', 'g12:.85', 'g8:.9 r6:.7', 'r12:.55 g6:.8', 'b5:1.5 g8:.8', 'f8:1 g8:.8', 'g12:.7 r10:.5', 'b8:1.2 f6:.9', 'r16:.4 g10:.6', 'g8:.7 B1:1 r6:.5',
    'f12:.7 b6:1.1', 'g16:.55 r12:.4', 'b12:1 f8:.8', 'r20:.35 f10:.7', 'B1:1 b8:1 g12:.5', 'f16:.6 r16:.35', 'b14:.9 g20:.45', 'r24:.3 f14:.6 b8:1', 'g24:.4 b14:.8 f16:.5', 'B2:7 b12:.9 r20:.3 f16:.5']
    .map(s => s.split(' ').map(x => { const [a, gap] = x.split(':'); return [a[0], +a.slice(1), +gap]; }));
  const WF = WV.map(w => w.some(x => x[0] === 'f'));
  const MODES = ['First', 'Strong', 'Close', 'Last'];
  const hpm = w => (1 + .2 * (w - 1) + .03 * (w - 1) * (w - 1)) * (1 + (MAPS[mapI].mul - 1) * w / NW);

  /* ---------- state ---------- */
  let mapI = clamp(kit.load('map', 0) | 0, 0, 2), state = 'menu', port = false, OX = 0, OY = HUD;
  let gold = 0, lives = 20, wave = 0, cleared = 0, speed = kit.load('speed', 1) === 2 ? 2 : 1, clock = 0, alive = 0, waveOn = false, bossOn = null;
  let buildType = -1, sel = null, pend = -1, hov = -1, hovBtn = '', kc = 4 * GC + 6, kb = false, uid = 0, kills = 0;
  let winT = 0, animT = 0, shakeT = 0, goldFlash = 0, lifeFlash = 0, ov = null, bgKey = '', bg = null, GP = null, FP = null, ENT = { x: 0, y: 0, a: 0 }, KEEP = { x: 0, y: 0 };
  const banner = { t: 0, a: '', b: '', col: '#ffd27a' };
  const spQ = []; let spI = 0;
  const occ = new Array(GC * GR).fill(null), blocked = new Uint8Array(GC * GR), deco = [], towers = [];
  const EN = Array.from({ length: 110 }, () => ({ on: false, k: 'g', id: 0 }));
  const PR = Array.from({ length: 160 }, () => ({ on: false }));
  const PA = Array.from({ length: 260 }, () => ({ life: 0 })); let paI = 0;
  const FT = Array.from({ length: 24 }, () => ({ life: 0 })); let ftI = 0;
  const RG = Array.from({ length: 24 }, () => ({ life: 0 })); let rgI = 0;
  const BO = Array.from({ length: 14 }, () => ({ life: 0, n: 0, x: new Float32Array(8), y: new Float32Array(8) })); let boI = 0;
  const CH = new Array(8).fill(null);
  const DASH = [6, 5], NODASH = [];

  const S = kit.stage(fill, 900, HUD + MH, () => draw());
  const g = S.g; kit.shotFrom(S.cv);
  const L = {};

  /* ---------- geometry ---------- */
  const sx = (x, y) => port ? OX + y : OX + x;
  const sy = (x, y) => port ? OY + x : OY + y;
  const sang = a => port ? PI / 2 - a : a;
  function mkPath(pts) {
    const n = pts.length, P = { n, x: new Float32Array(n), y: new Float32Array(n), cum: new Float32Array(n), ang: new Float32Array(n), len: 0 };
    for (let i = 0; i < n; i++) { P.x[i] = (pts[i][0] + .5) * T; P.y[i] = (pts[i][1] + .5) * T; if (i) { const dx = P.x[i] - P.x[i - 1], dy = P.y[i] - P.y[i - 1]; P.cum[i] = P.cum[i - 1] + Math.hypot(dx, dy); P.ang[i - 1] = Math.atan2(dy, dx); } }
    P.ang[n - 1] = P.ang[n - 2]; P.len = P.cum[n - 1]; return P;
  }
  function setupMap(i) {
    const M = MAPS[i]; GP = mkPath(M.path); const a = M.path[0], z = M.path[M.path.length - 1]; FP = mkPath([a, z]);
    ENT.a = GP.ang[0]; ENT.x = GP.x[0] + Math.cos(ENT.a) * T * .5; ENT.y = GP.y[0] + Math.sin(ENT.a) * T * .5;
    KEEP.x = GP.x[GP.n - 1]; KEEP.y = GP.y[GP.n - 1];
    blocked.fill(0); occ.fill(null); deco.length = 0;
    for (let s = 1; s < M.path.length; s++) {
      let [c0, r0] = M.path[s - 1]; const [c1, r1] = M.path[s], dc = Math.sign(c1 - c0), dr = Math.sign(r1 - r0);
      for (;;) { if (c0 >= 0 && c0 < GC && r0 >= 0 && r0 < GR) blocked[r0 * GC + c0] = 1; if (c0 === c1 && r0 === r1) break; c0 += dc; r0 += dr; }
    }
    const R = rng(i * 977 + 13); let n = 0, tries = 0;
    while (n < 11 && tries++ < 400) { const c = (R() * GC) | 0, r = (R() * GR) | 0, k = r * GC + c; if (blocked[k]) continue; blocked[k] = 2; deco.push([k, R()]); n++; }
  }

  /* ---------- layout ---------- */
  function layout() {
    const W = S.W, H = S.H;
    L.pause = { x: W - 222, y: 6, w: 40, h: 32 }; L.speed = { x: W - 176, y: 6, w: 46, h: 32 }; L.start = { x: W - 124, y: 6, w: 118, h: 32 };
    OX = 0; OY = HUD;
    if (!port) {
      L.pn = { x: MW, y: HUD, w: W - MW, h: MH };
      L.cards = [0, 1, 2, 3].map(i => ({ x: MW + 8 + (i % 2) * 96, y: HUD + 8 + (i >> 1) * 100, w: 88, h: 92 }));
      L.info = { x: MW + 10, y: HUD + 206, w: 180, h: 180 };
      L.up = { x: MW + 8, y: HUD + 392, w: 184, h: 46 }; L.sell = { x: MW + 8, y: HUD + 446, w: 89, h: 46 }; L.tgt = { x: MW + 103, y: HUD + 446, w: 89, h: 46 };
    } else {
      const y0 = HUD + MW;
      L.pn = { x: 0, y: y0, w: W, h: H - y0 };
      const gp = clamp((H - y0 - 170) / 3, 0, 18), y1 = y0 + 6 + gp, y2 = y1 + 76 + gp;
      L.cards = [0, 1, 2, 3].map(i => ({ x: 6 + i * 123, y: y1, w: 117, h: 70 }));
      L.info = { x: 10, y: y2, w: 240, h: 84 };
      L.up = { x: 258, y: y2, w: 236, h: 40 }; L.sell = { x: 258, y: y2 + 46, w: 115, h: 40 }; L.tgt = { x: 379, y: y2 + 46, w: 115, h: 40 };
    }
  }
  const inR = (r, x, y) => r && x >= r.x && y >= r.y && x < r.x + r.w && y < r.y + r.h;
  function orient() {
    const w = fill.clientWidth, hh = fill.clientHeight; if (!w || !hh) return;
    const p = hh > w * 1.12, W = p ? 500 : 900, H = p ? Math.round(clamp(500 * hh / w, HUD + MW + 170, HUD + MW + 330)) : HUD + MH;
    if (p === port && S.W === W && S.H === H) return;
    port = p; S.W = W; S.H = H; layout(); sortTowers(); S.fit();
  }
  const ro = new ResizeObserver(orient); ro.observe(fill);

  /* ---------- background (pre-rendered per map, orientation and pixel density) ---------- */
  function renderMap(c, mi, q, pt) {
    const M = MAPS[mi], th = M.th, w = pt ? MH : MW, hh = pt ? MW : MH, R = rng(mi * 31 + 5);
    const X = (x, y) => pt ? y : x, Y = (x, y) => pt ? x : y;
    c.setTransform(q, 0, 0, q, 0, 0);
    c.fillStyle = th.g1; c.fillRect(0, 0, w, hh); c.fillStyle = th.g2;
    for (let r = 0; r < GR; r++) for (let k = 0; k < GC; k++) if ((r + k) & 1) c.fillRect(X(k * T, r * T), Y(k * T, r * T), T, T);
    for (let i = 0; i < 170; i++) {
      const x = R() * w, y = R() * hh, f = R();
      if (f < .82) { c.strokeStyle = th.tuft; c.lineWidth = 1.4; c.beginPath(); c.moveTo(x - 3, y); c.lineTo(x - 1, y - 5); c.moveTo(x, y); c.lineTo(x + 1, y - 6); c.moveTo(x + 3, y); c.lineTo(x + 3.5, y - 4); c.stroke(); }
      else { c.fillStyle = th.flw[(R() * th.flw.length) | 0]; c.beginPath(); c.arc(x, y, 2.2, 0, TAU); c.fill(); }
    }
    // the road
    const pts = M.path.map(([a, b]) => [X((a + .5) * T, (b + .5) * T), Y((a + .5) * T, (b + .5) * T)]);
    const road = (col, wd) => { c.strokeStyle = col; c.lineWidth = wd; c.lineJoin = 'round'; c.lineCap = 'butt'; c.beginPath(); pts.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.stroke(); };
    road('rgba(0,0,0,.18)', T * 1.02); road(th.pe, T * .9); road(th.p1, T * .74);
    c.fillStyle = th.p2;
    for (let s = 1; s < pts.length; s++) {
      const [x0, y0] = pts[s - 1], [x1, y1] = pts[s], len = Math.hypot(x1 - x0, y1 - y0);
      for (let d = 0; d < len; d += 6) { const t = d / len, ox = (R() - .5) * T * .6, oy = (R() - .5) * T * .6; c.fillRect(x0 + (x1 - x0) * t + ox, y0 + (y1 - y0) * t + oy, 2 + R() * 2, 2); }
    }
    // scenery on blocked tiles (uses this map's own layout)
    const Rd = rng(mi * 977 + 13), seen = new Uint8Array(GC * GR), blk = new Uint8Array(GC * GR);
    for (let s = 1; s < M.path.length; s++) { let [c0, r0] = M.path[s - 1]; const [c1, r1] = M.path[s], dc = Math.sign(c1 - c0), dr = Math.sign(r1 - r0); for (;;) { if (c0 >= 0 && c0 < GC && r0 >= 0 && r0 < GR) blk[r0 * GC + c0] = 1; if (c0 === c1 && r0 === r1) break; c0 += dc; r0 += dr; } }
    let n = 0, tries = 0;
    while (n < 11 && tries++ < 400) { const k = ((Rd() * GC) | 0), r = (Rd() * GR) | 0, id = r * GC + k; if (blk[id] || seen[id]) continue; seen[id] = 1; n++; sceneryAt(c, M.deco, X((k + .5) * T, (r + .5) * T), Y((k + .5) * T, (r + .5) * T), Rd()); }
    // the keep
    const zx = pts[pts.length - 1][0], zy = pts[pts.length - 1][1];
    c.fillStyle = 'rgba(0,0,0,.28)'; c.beginPath(); c.ellipse(zx, zy + 20, 28, 8, 0, 0, TAU); c.fill();
    c.fillStyle = '#9b9283'; c.fillRect(zx - 20, zy - 14, 40, 34); c.fillStyle = '#857c6e'; c.fillRect(zx - 20, zy + 8, 40, 12);
    for (let i = 0; i < 4; i++) { c.fillStyle = '#9b9283'; c.fillRect(zx - 20 + i * 11, zy - 20, 7, 7); }
    c.fillStyle = '#b3aa9a'; c.fillRect(zx - 26, zy - 26, 12, 46); c.fillRect(zx + 14, zy - 26, 12, 46);
    c.fillStyle = '#7d7466'; for (const ox of [-26, 14]) for (let i = 0; i < 3; i++) c.fillRect(zx + ox + i * 4.5, zy - 31, 3, 5);
    c.fillStyle = '#3a2a1e'; c.beginPath(); c.moveTo(zx - 8, zy + 20); c.lineTo(zx - 8, zy + 2); c.arc(zx, zy + 2, 8, PI, 0); c.lineTo(zx + 8, zy + 20); c.fill();
    c.strokeStyle = '#5a5246'; c.lineWidth = 1; c.strokeRect(zx - 20, zy - 14, 40, 34);
    c.setTransform(1, 0, 0, 1, 0, 0);
  }
  function sceneryAt(c, kind, x, y, r) {
    c.fillStyle = 'rgba(0,0,0,.2)'; c.beginPath(); c.ellipse(x, y + 13, 16, 6, 0, 0, TAU); c.fill();
    if (kind === 0) {
      c.fillStyle = '#6b4423'; c.fillRect(x - 3, y, 6, 14);
      c.fillStyle = '#3f7d2c'; c.beginPath(); c.arc(x, y - 4, 15, 0, TAU); c.fill();
      c.fillStyle = '#4f9636'; c.beginPath(); c.arc(x - 5, y - 8, 9, 0, TAU); c.arc(x + 6, y - 6, 8, 0, TAU); c.fill();
      if (r > .6) { c.fillStyle = '#e8443a'; c.beginPath(); c.arc(x + 4, y - 2, 2.2, 0, TAU); c.arc(x - 6, y - 1, 2.2, 0, TAU); c.fill(); }
    } else if (kind === 1) {
      if (r < .55) {
        c.fillStyle = '#7d6a58'; c.beginPath(); c.moveTo(x - 16, y + 12); c.lineTo(x - 11, y - 6); c.lineTo(x + 2, y - 13); c.lineTo(x + 15, y - 2); c.lineTo(x + 16, y + 12); c.fill();
        c.fillStyle = '#958270'; c.beginPath(); c.moveTo(x - 11, y - 6); c.lineTo(x + 2, y - 13); c.lineTo(x + 2, y + 4); c.lineTo(x - 8, y + 6); c.fill();
      } else {
        c.strokeStyle = '#5b4330'; c.lineWidth = 3; c.lineCap = 'round'; c.beginPath(); c.moveTo(x, y + 12); c.lineTo(x, y - 8); c.moveTo(x, y - 1); c.lineTo(x - 9, y - 11); c.moveTo(x, y - 4); c.lineTo(x + 8, y - 14); c.moveTo(x - 5, y - 6); c.lineTo(x - 11, y - 5); c.stroke();
      }
    } else {
      c.fillStyle = '#5a4030'; c.fillRect(x - 2.5, y + 6, 5, 8);
      for (let i = 0; i < 3; i++) { const yy = y + 8 - i * 9, ww = 15 - i * 4; c.fillStyle = '#2f6450'; c.beginPath(); c.moveTo(x - ww, yy); c.lineTo(x, yy - 14); c.lineTo(x + ww, yy); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.moveTo(x - ww * .5, yy - 7); c.lineTo(x, yy - 14); c.lineTo(x + ww * .5, yy - 7); c.fill(); }
    }
  }
  function ensureBg() {
    const q = Math.max(1, Math.min(2.5, S.k * Math.min(2, devicePixelRatio || 1))), key = mapI + '|' + port + '|' + q.toFixed(2);
    if (key === bgKey) return; bgKey = key;
    const w = port ? MH : MW, hh = port ? MW : MH;
    if (!bg) bg = document.createElement('canvas');
    bg.width = Math.round(w * q); bg.height = Math.round(hh * q);
    renderMap(bg.getContext('2d'), mapI, q, port);
  }

  /* ---------- sound (synthesised, follows the OS sound setting) ---------- */
  let AC = null, master = null, noiseB = null; const lastS = {};
  function audioOn() {
    if (AC) { if (AC.state === 'suspended') AC.resume().catch(() => {}); return; }
    const C = window.AudioContext || window.webkitAudioContext; if (!C) return;
    try {
      AC = new C(); master = AC.createGain(); master.gain.value = 1; master.connect(AC.destination);
      noiseB = AC.createBuffer(1, AC.sampleRate * .6 | 0, AC.sampleRate); const d = noiseB.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    } catch (_) { AC = null; }
  }
  function lvl() {
    if (!AC || AC.state !== 'running') return 0;
    const X = window.ErrorOSSfx; if (X && X.enabled === false) return 0;
    if (document.body.classList.contains('muted')) return 0;
    return .2 * clamp(+kit.store.get('vol', 60) || 0, 0, 100) / 100;
  }
  function tone(f0, f1, dur, type, gain, dl = 0) {
    const v = lvl() * gain; if (!v) return;
    try {
      const t = AC.currentTime + dl, o = AC.createOscillator(), gn = AC.createGain();
      o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dur);
      gn.gain.setValueAtTime(.0001, AC.currentTime); gn.gain.setValueAtTime(v, t); gn.gain.exponentialRampToValueAtTime(.0001, t + dur);
      o.connect(gn); gn.connect(master); o.start(t); o.stop(t + dur + .02);
    } catch (_) { /* stay silent */ }
  }
  function hiss(dur, f0, f1, gain, type = 'lowpass') {
    const v = lvl() * gain; if (!v) return;
    try {
      const t = AC.currentTime, src = AC.createBufferSource(), f = AC.createBiquadFilter(), gn = AC.createGain();
      src.buffer = noiseB; f.type = type; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + dur);
      gn.gain.setValueAtTime(v, t); gn.gain.exponentialRampToValueAtTime(.0001, t + dur);
      src.connect(f); f.connect(gn); gn.connect(master); src.start(t); src.stop(t + dur + .02);
    } catch (_) { /* stay silent */ }
  }
  const GAPS = { arrow: .07, boom: .09, frost: .1, zap: .1, pop: .05, coin: .06 };
  function snd(n) {
    if (!AC) return; const now = AC.currentTime; if (now - (lastS[n] || -9) < (GAPS[n] || .04)) return; lastS[n] = now;
    switch (n) {
      case 'arrow': tone(1100, 520, .06, 'triangle', .22); break;
      case 'boom': hiss(.32, 1400, 90, .9); tone(130, 45, .3, 'sine', .7); break;
      case 'frost': tone(2100, 1500, .14, 'sine', .16); tone(2800, 2400, .1, 'sine', .08, .03); break;
      case 'zap': hiss(.12, 6000, 1500, .35, 'highpass'); tone(420, 1800, .09, 'sawtooth', .12); break;
      case 'pop': tone(520, 980, .06, 'square', .07); break;
      case 'coin': tone(1320, 1320, .05, 'square', .06); tone(1760, 1760, .08, 'square', .06, .05); break;
      case 'build': hiss(.15, 900, 120, .6); tone(260, 520, .12, 'triangle', .3); break;
      case 'up': [523, 659, 784, 1046].forEach((f, i) => tone(f, f, .1, 'triangle', .22, i * .06)); break;
      case 'sell': tone(880, 330, .2, 'triangle', .25); tone(1320, 1320, .05, 'square', .05, .12); break;
      case 'no': tone(220, 160, .14, 'square', .12); break;
      case 'leak': tone(240, 70, .4, 'sawtooth', .3); hiss(.3, 500, 80, .5); break;
      case 'horn': tone(196, 196, .5, 'sawtooth', .1); tone(294, 294, .5, 'sawtooth', .08, .18); break;
      case 'boss': tone(90, 55, 1.1, 'sawtooth', .3); hiss(.9, 300, 60, .6); break;
      case 'clear': [659, 784, 988].forEach((f, i) => tone(f, f, .16, 'triangle', .2, i * .09)); break;
      case 'win': [523, 659, 784, 1046, 784, 1046].forEach((f, i) => tone(f, f, .22, 'triangle', .25, i * .13)); break;
      case 'lose': [392, 330, 262, 196].forEach((f, i) => tone(f, f * .97, .32, 'sawtooth', .14, i * .2)); break;
      case 'click': tone(900, 700, .03, 'square', .06); break;
    }
  }

  /* ---------- effects ---------- */
  function burst(x, y, col, n, sp, gr = 200) {
    if (kit.reduced()) n = Math.ceil(n / 2);
    for (let i = 0; i < n; i++) {
      const p = PA[paI]; paI = (paI + 1) % PA.length; const a = Math.random() * TAU, v = sp * (.3 + Math.random() * .7);
      p.x = x; p.y = y; p.vx = Math.cos(a) * v; p.vy = Math.sin(a) * v - sp * .3; p.life = p.max = .35 + Math.random() * .4; p.col = col; p.sz = 2 + Math.random() * 2.5; p.gr = gr;
    }
  }
  function floatT(x, y, s, col, sz = 13) { const f = FT[ftI]; ftI = (ftI + 1) % FT.length; f.x = x; f.y = y; f.s = s; f.col = col; f.sz = sz; f.life = f.max = .9; }
  function ring(x, y, r0, r1, col, life = .35) { const r = RG[rgI]; rgI = (rgI + 1) % RG.length; r.x = x; r.y = y; r.r0 = r0; r.r1 = r1; r.col = col; r.life = r.max = life; }
  function showBanner(a, b, col = '#ffd27a', t = 2.3) { banner.a = a; banner.b = b; banner.col = col; banner.t = t; }
  function shake(t) { if (!kit.reduced()) shakeT = Math.max(shakeT, t); }

  /* ---------- enemies ---------- */
  function place(e) {
    const P = e.fly ? FP : GP;
    while (e.seg < P.n - 2 && e.d > P.cum[e.seg + 1]) e.seg++;
    const s = e.seg, a = P.ang[s], t = e.d - P.cum[s];
    e.x = P.x[s] + Math.cos(a) * t - Math.sin(a) * e.off; e.y = P.y[s] + Math.sin(a) * t + Math.cos(a) * e.off; e.a = a;
  }
  const PT = { x: 0, y: 0 };
  function predict(e, d) {
    const P = e.fly ? FP : GP; let s = e.seg; d = Math.min(d, P.len);
    while (s < P.n - 2 && d > P.cum[s + 1]) s++;
    const a = P.ang[s], t = d - P.cum[s]; PT.x = P.x[s] + Math.cos(a) * t - Math.sin(a) * e.off; PT.y = P.y[s] + Math.sin(a) * t + Math.cos(a) * e.off; return PT;
  }
  function spawn(k, d) {
    const e = EN.find(x => !x.on); if (!e) return null;
    const D = ET[k], m = hpm(Math.max(1, wave));
    e.on = true; e.k = k; e.id = ++uid; e.hp = e.max = Math.round(D.hp * m); e.arm = D.arm ? D.arm + wave * .3 : 0; e.spd = D.spd * (1 + wave * .012);
    e.fly = !!D.fly; e.boss = !!D.boss; e.w = wave; e.r = D.r; e.gold = Math.round(D.gold * (1 + wave * .06)); e.leak = D.leak; e.d = d; e.seg = 0;
    e.off = e.boss ? 0 : (Math.random() - .5) * T * .34; e.slowT = 0; e.slowK = 0; e.flash = 0; e.anim = Math.random() * 6; e.v = 0; e.split = .67; e.clink = 0;
    place(e); return e;
  }
  function hurt(e, dmg, pierce) {
    if (!e.on) return;
    let d = pierce ? dmg : dmg - e.arm;
    if (d < dmg * .25) { d = dmg * .25; if (e.clink <= 0) { e.clink = .25; burst(e.x, e.y - 4, '#e8e8e8', 2, 60, 0); } }
    e.hp -= d; e.flash = .07;
    if (e.boss && e.hp > 0 && e.hp < e.max * e.split) {
      e.split -= .34; showBanner('Gravemaw roars!', 'Skitters burst from its maw', '#ff8a6a', 1.6); snd('boss'); shake(.25);
      for (let i = 0; i < 3; i++) { const m = spawn('r', Math.max(0, e.d - 12 - i * 14)); if (m) { m.hp = m.max = Math.round(m.max * .8); m.w = e.w; } }
    }
    if (e.hp <= 0) kill(e);
  }
  const ECOL = { g: '#7fa23e', r: '#e6a92f', b: '#8592a3', f: '#9a6ad6', B: '#c23b3b' };
  function kill(e) {
    e.on = false; gold += e.gold; kills++;
    burst(e.x, e.y, ECOL[e.k], e.boss ? 40 : 9, e.boss ? 220 : 110); floatT(e.x, e.y - 12, '+' + e.gold, '#ffd84d', e.boss ? 20 : 12);
    snd(e.boss ? 'boom' : 'pop'); if (e.boss) { ring(e.x, e.y, 10, 120, '#ffcf6b', .6); shake(.4); showBanner('Gravemaw falls!', '+' + e.gold + ' gold', '#ffd27a', 1.8); }
  }
  function leak(e) {
    e.on = false; lives = Math.max(0, lives - e.leak); lifeFlash = .6; shake(e.boss ? .6 : .18); snd('leak'); kit.sfx(null, 'medium');
    floatT(KEEP.x, KEEP.y - 30, '-' + e.leak, '#ff6a5a', 18);
    if (lives <= 0) gameOver();
  }

  /* ---------- towers ---------- */
  const canBuild = k => k >= 0 && !blocked[k] && !occ[k];
  function sortTowers() { towers.sort((a, b) => sy(a.x, a.y) - sy(b.x, b.y)); }
  function build(k) {
    const D = TT[buildType], c = k % GC, r = (k / GC) | 0, cost = D.cost[0];
    if (!canBuild(k)) { snd('no'); return; }
    if (gold < cost) return poor(cost, (c + .5) * T, (r + .5) * T);
    gold -= cost;
    const t = { t: buildType, lv: 0, c, r, x: (c + .5) * T, y: (r + .5) * T, cd: .2, aim: -PI / 2, spent: cost, mode: 0, kick: 0, kills: 0, tg: null, tgid: 0, pop: 1 };
    towers.push(t); occ[k] = t; sortTowers(); pend = -1;
    ring(t.x, t.y, 6, 34, '#fff3c8', .35); burst(t.x, t.y + 10, '#c8b08a', 8, 80); snd('build'); kit.sfx(null, 'light');
  }
  function poor(cost, x, y) { goldFlash = .6; snd('no'); floatT(x, y - 10, 'Need ' + cost, '#ff8a7a', 13); }
  function upgrade() {
    const t = sel; if (!t || t.lv >= 2) return; const cost = TT[t.t].cost[t.lv + 1];
    if (gold < cost) return poor(cost, t.x, t.y);
    gold -= cost; t.lv++; t.spent += cost; t.pop = 1;
    ring(t.x, t.y, 8, 40, '#ffd27a', .45); burst(t.x, t.y, '#ffd27a', 14, 140); snd('up'); kit.sfx(null, 'light');
  }
  function sell() {
    const t = sel; if (!t) return; const v = Math.floor(t.spent * .7);
    gold += v; occ[t.r * GC + t.c] = null; towers.splice(towers.indexOf(t), 1); sel = null;
    floatT(t.x, t.y - 8, '+' + v, '#ffd84d', 14); burst(t.x, t.y, '#b9a27c', 12, 120); snd('sell');
  }
  function cycleMode() { if (!sel) return; sel.mode = (sel.mode + 1) % 4; snd('click'); }
  function findTarget(t) {
    const D = TT[t.t], R = D.rng[t.lv] * T, R2 = R * R; let best = null, bv = -1e9;
    for (let i = 0; i < EN.length; i++) {
      const e = EN[i]; if (!e.on || (e.fly && !D.air)) continue;
      const dx = e.x - t.x, dy = e.y - t.y, d2 = dx * dx + dy * dy; if (d2 > R2) continue;
      const pr = e.d / (e.fly ? FP.len : GP.len);
      const v = t.mode === 0 ? pr : t.mode === 1 ? e.hp + pr : t.mode === 2 ? -d2 : -pr;
      if (v > bv) { bv = v; best = e; }
    }
    return best;
  }
  function proj(kind, t, e) {
    const p = PR.find(x => !x.on); if (!p) return null;
    p.on = true; p.kind = kind; p.x = t.x; p.y = t.y; p.e = e; p.eid = e.id; p.tx = e.x; p.ty = e.y; p.lv = t.lv; p.dmg = TT[t.t].dmg[t.lv]; p.a = t.aim; p.t = 0; p.src = t;
    return p;
  }
  function fire(t, e) {
    const D = TT[t.t]; t.kick = 1;
    if (t.t === 0) { const p = proj(0, t, e); if (p) p.sp = 640; snd('arrow'); }
    else if (t.t === 1) {
      const p = proj(1, t, e); if (!p) return;
      const dist = Math.hypot(e.x - t.x, e.y - t.y); p.ft = .32 + dist / 520;
      const q = predict(e, e.d + e.v * p.ft); p.sx = t.x; p.sy = t.y; p.tx = q.x; p.ty = q.y; p.R = D.splash[t.lv] * T; p.hgt = 26 + dist * .18;
      snd('arrow');
    } else if (t.t === 2) { const p = proj(2, t, e); if (p) p.sp = 420; snd('frost'); }
    else {
      const b = BO[boI]; boI = (boI + 1) % BO.length; b.life = b.max = .2; b.n = 1; b.x[0] = t.x; b.y[0] = t.y - (port ? 0 : 14); if (port) b.x[0] = t.x - 14;
      let cur = e, dmg = D.dmg[t.lv], n = 0; const N = D.chain[t.lv];
      while (cur && n < N) {
        CH[n++] = cur; b.x[b.n] = cur.x; b.y[b.n] = cur.y; b.n++; hurt(cur, dmg, true); if (!cur.on && cur.hp <= 0) t.kills++;
        dmg *= .85; let nx = null, nd = (1.8 * T) ** 2;
        for (let i = 0; i < EN.length; i++) { const o = EN[i]; if (!o.on) continue; let used = false; for (let j = 0; j < n; j++) if (CH[j] === o) { used = true; break; } if (used) continue; const dx = o.x - cur.x, dy = o.y - cur.y, d2 = dx * dx + dy * dy; if (d2 < nd) { nd = d2; nx = o; } }
        cur = nx;
      }
      for (let j = 0; j < n; j++) CH[j] = null;
      snd('zap');
    }
  }
  function explode(p) {
    const R = p.R;
    for (let i = 0; i < EN.length; i++) { const e = EN[i]; if (!e.on || e.fly) continue; const dx = e.x - p.tx, dy = e.y - p.ty, rr2 = R + e.r * .5; if (dx * dx + dy * dy <= rr2 * rr2) { hurt(e, p.dmg, false); if (!e.on) p.src.kills++; } }
    ring(p.tx, p.ty, 6, R, 'rgba(255,190,90,.9)', .3); burst(p.tx, p.ty, '#ffb347', 10, 150); burst(p.tx, p.ty, '#6b5a48', 6, 90); snd('boom');
  }
  function frostHit(p) {
    const D = TT[2], lv = p.lv, e = p.e;
    const chill = o => { const k = D.slow[lv] * (o.boss ? .5 : 1); if (k >= o.slowK) o.slowK = k; o.slowT = Math.max(o.slowT, D.slowT[lv]); };
    if (e && e.on) { chill(e); hurt(e, p.dmg, false); if (!e.on) p.src.kills++; }
    if (D.fz[lv]) {
      const R = D.fz[lv] * T;
      for (let i = 0; i < EN.length; i++) { const o = EN[i]; if (!o.on || o === e) continue; const dx = o.x - p.tx, dy = o.y - p.ty; if (dx * dx + dy * dy <= R * R) { chill(o); hurt(o, p.dmg * .5, false); } }
      ring(p.tx, p.ty, 4, R, 'rgba(170,225,255,.9)', .35);
    }
    burst(p.tx, p.ty, '#bfe9ff', 5, 70, 0);
  }

  /* ---------- waves ---------- */
  function startWave() {
    if (state !== 'play' || wave >= NW || spI < spQ.length) return false;
    audioOn();
    if (waveOn && alive > 0) { const b = 5 + wave * 2; gold += b; floatT(ENT.x + Math.cos(ENT.a) * 40, ENT.y + Math.sin(ENT.a) * 40, 'Early +' + b, '#ffd84d', 15); }
    wave++; waveOn = true; spQ.length = 0; spI = 0;
    let t = clock + .5;
    for (const [k, n, gap] of WV[wave - 1]) { for (let j = 0; j < n; j++) { spQ.push({ at: t, k }); t += gap; } t += 1.2; }
    const boss = WV[wave - 1].some(x => x[0] === 'B');
    if (boss) { showBanner('Wave ' + wave + ' of 20', 'A Gravemaw approaches!', '#ff7a6a', 2.6); snd('boss'); shake(.3); }
    else { showBanner('Wave ' + wave + ' of 20', wave === NW ? 'The final assault' : '', '#ffd27a', 1.8); snd('horn'); }
    return true;
  }
  function step(dt) {
    clock += dt;
    while (spI < spQ.length && spQ[spI].at <= clock) { spawn(spQ[spI].k, 0); spI++; }
    alive = 0; bossOn = null; let open = spI < spQ.length ? wave : NW + 1;
    for (let i = 0; i < EN.length; i++) {
      const e = EN[i]; if (!e.on) continue;
      let sp = e.spd * T;
      if (e.slowT > 0) { e.slowT -= dt; sp *= 1 - e.slowK; if (e.slowT <= 0) e.slowK = 0; }
      e.v = sp; e.d += sp * dt; e.anim += dt * sp / 8; if (e.flash > 0) e.flash -= dt; if (e.clink > 0) e.clink -= dt;
      if (e.d >= (e.fly ? FP.len : GP.len)) { leak(e); if (state !== 'play') return; continue; }
      place(e); alive++; if (e.boss) bossOn = e; if (e.w < open) open = e.w;
    }
    /* waves called early still count as held once all of their foes are gone */
    const held = open > NW ? wave : open - 1;
    if (held > cleared && state === 'play') { cleared = held; kit.hi.set(cleared, 'm' + mapI); kit.hi.set(cleared); }
    for (let i = 0; i < towers.length; i++) {
      const t = towers[i], D = TT[t.t]; t.kick = Math.max(0, t.kick - dt * 4); t.pop = Math.max(0, t.pop - dt * 3); t.cd -= dt;
      if (t.tg && (!t.tg.on || t.tg.id !== t.tgid)) t.tg = null;
      if (t.cd <= 0) {
        const e = findTarget(t);
        if (e) { t.tg = e; t.tgid = e.id; t.aim = Math.atan2(e.y - t.y, e.x - t.x); fire(t, e); t.cd = D.rate[t.lv]; } else t.cd = .08;
      } else if (t.tg) {
        const want = Math.atan2(t.tg.y - t.y, t.tg.x - t.x), da = ((want - t.aim + PI * 3) % TAU) - PI; t.aim += da * Math.min(1, dt * 10);
      }
    }
    for (let i = 0; i < PR.length; i++) {
      const p = PR[i]; if (!p.on) continue;
      if (p.kind === 1) {
        p.t += dt; const f = p.t / p.ft;
        if (f >= 1) { p.on = false; explode(p); continue; }
        p.x = p.sx + (p.tx - p.sx) * f; p.y = p.sy + (p.ty - p.sy) * f; p.z = Math.sin(PI * f) * p.hgt; continue;
      }
      if (p.e && p.e.on && p.e.id === p.eid) { p.tx = p.e.x; p.ty = p.e.y; } else p.e = null;
      const dx = p.tx - p.x, dy = p.ty - p.y, d = Math.hypot(dx, dy), st = p.sp * dt;
      if (d <= st + 5) {
        p.on = false;
        if (p.kind === 2) frostHit(p);
        else if (p.e) { hurt(p.e, p.dmg, false); if (!p.e.on) p.src.kills++; burst(p.tx, p.ty, '#f3dfb5', 2, 50, 0); }
        continue;
      }
      p.x += dx / d * st; p.y += dy / d * st; p.a = Math.atan2(dy, dx);
    }
    for (let i = 0; i < PA.length; i++) { const p = PA[i]; if (p.life <= 0) continue; p.life -= dt; p.vy += p.gr * dt; p.x += p.vx * dt; p.y += p.vy * dt; }
    for (let i = 0; i < RG.length; i++) if (RG[i].life > 0) RG[i].life -= dt;
    for (let i = 0; i < BO.length; i++) if (BO[i].life > 0) BO[i].life -= dt;
    if (waveOn && spI >= spQ.length && alive === 0 && state === 'play') {
      waveOn = false; cleared = wave; const b = 25 + wave * 4; gold += b;
      kit.hi.set(cleared, 'm' + mapI); kit.hi.set(cleared);
      if (wave >= NW) return win();
      showBanner('Wave ' + wave + ' held!', '+' + b + ' gold bonus', '#9ff08a', 2); snd('clear'); snd('coin');
    }
  }

  /* ---------- drawing helpers ---------- */
  function rr(x, y, w, hh, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + hh, r); g.arcTo(x + w, y + hh, x, y + hh, r); g.arcTo(x, y + hh, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
  function tx(s, x, y, sz, col, wt = 700, al = 'left') { g.font = `${wt} ${sz}px system-ui, -apple-system, "Segoe UI", Roboto, sans-serif`; g.fillStyle = col; g.textAlign = al; g.fillText(s, x, y); }
  function circ(x, y, r, col) { g.fillStyle = col; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); }
  function ell(x, y, rx, ry, col) { g.fillStyle = col; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, TAU); g.fill(); }
  function heart(x, y, s, col) { g.fillStyle = col; g.beginPath(); g.moveTo(x, y + s * .9); g.bezierCurveTo(x - s * 1.4, y - s * .1, x - s * .7, y - s * 1.1, x, y - s * .35); g.bezierCurveTo(x + s * .7, y - s * 1.1, x + s * 1.4, y - s * .1, x, y + s * .9); g.fill(); }
  function coin(x, y, r) { circ(x, y, r, '#c98a12'); circ(x, y, r * .78, '#ffd34d'); g.fillStyle = '#c98a12'; g.fillRect(x - r * .12, y - r * .45, r * .24, r * .9); }

  function drawEnemy(k, X, Y, r, an, fl, left, slow) {
    const dir = left ? -1 : 1, s = r / 11;
    if (k === 'f') {
      ell(X, Y + r * 1.7, r * .8, r * .28, 'rgba(0,0,0,.22)');
      const fy = Y - Math.abs(Math.sin(an * .6)) * 3 * s, w = Math.sin(an * 1.6);
      g.fillStyle = fl ? '#fff' : '#5a2f99';
      for (const sd of [-1, 1]) { g.beginPath(); g.moveTo(X + sd * r * .3, fy - r * .2); g.lineTo(X + sd * r * 1.7, fy - r * (.2 + .8 * w)); g.lineTo(X + sd * r * 1.25, fy + r * .25); g.lineTo(X + sd * r * .9, fy + r * .05); g.lineTo(X + sd * r * .5, fy + r * .35); g.closePath(); g.fill(); }
      ell(X, fy, r * .7, r * .8, fl ? '#fff' : '#8a58d0');
      circ(X - r * .25, fy - r * .15, r * .18, '#ffe45c'); circ(X + r * .25, fy - r * .15, r * .18, '#ffe45c');
      g.fillStyle = '#5a2f99'; g.beginPath(); g.moveTo(X - r * .45, fy - r * .6); g.lineTo(X - r * .3, fy - r * 1.05); g.lineTo(X - r * .1, fy - r * .65); g.moveTo(X + r * .45, fy - r * .6); g.lineTo(X + r * .3, fy - r * 1.05); g.lineTo(X + r * .1, fy - r * .65); g.fill();
      if (slow) circ(X, fy, r * .95, 'rgba(150,215,255,.38)');
      return;
    }
    ell(X, Y + r * .85, r * .95, r * .3, 'rgba(0,0,0,.25)');
    if (k === 'g') {
      const bob = Math.abs(Math.sin(an)) * r * .14, st = Math.sin(an) * r * .3;
      ell(X - r * .45 + st, Y + r * .7, r * .3, r * .18, '#3e5220'); ell(X + r * .45 - st, Y + r * .7, r * .3, r * .18, '#3e5220');
      ell(X, Y - bob, r, r * .86, fl ? '#fff' : '#6f9135'); ell(X - dir * r * .15, Y - bob + r * .3, r * .6, r * .4, fl ? '#fff' : '#8fb04a');
      circ(X + dir * r * .1, Y - bob - r * .3, r * .24, '#fff'); circ(X + dir * r * .55, Y - bob - r * .25, r * .22, '#fff');
      circ(X + dir * r * .17, Y - bob - r * .28, r * .11, '#1a1a1a'); circ(X + dir * r * .62, Y - bob - r * .23, r * .1, '#1a1a1a');
    } else if (k === 'r') {
      g.strokeStyle = '#5a3d10'; g.lineWidth = 1.6 * s; g.beginPath();
      for (let i = -1; i <= 1; i++) { const w = Math.sin(an * 2 + i * 2) * r * .35; g.moveTo(X + i * r * .5, Y); g.lineTo(X + i * r * .5 + w, Y + r * .75); }
      g.stroke();
      ell(X, Y - r * .1, r * 1.25, r * .7, fl ? '#fff' : '#e3a52c'); ell(X - dir * r * .3, Y - r * .3, r * .6, r * .25, fl ? '#fff' : '#f4c860');
      circ(X + dir * r * .7, Y - r * .25, r * .32, '#fff'); circ(X + dir * r * .8, Y - r * .25, r * .16, '#1a1a1a');
      g.strokeStyle = '#5a3d10'; g.lineWidth = 1.2 * s; g.beginPath(); g.moveTo(X + dir * r * .8, Y - r * .6); g.lineTo(X + dir * r * 1.3, Y - r * 1.2); g.stroke();
    } else if (k === 'b') {
      const st = Math.sin(an) * r * .2;
      ell(X - r * .5 + st, Y + r * .65, r * .26, r * .2, '#3b4350'); ell(X + r * .5 - st, Y + r * .65, r * .26, r * .2, '#3b4350');
      ell(X + dir * r * .85, Y + r * .05, r * .38, r * .32, fl ? '#fff' : '#4b5563'); circ(X + dir * r * 1, Y, r * .09, '#ff5a4a');
      g.fillStyle = fl ? '#fff' : '#6f7d8c'; g.beginPath(); g.ellipse(X, Y + r * .25, r, r * .95, 0, PI, 0); g.fill();
      g.fillStyle = fl ? '#fff' : '#4f5b69'; g.fillRect(X - r, Y + r * .15, r * 2, r * .3);
      g.strokeStyle = '#3f4955'; g.lineWidth = 1.5 * s; g.beginPath(); g.moveTo(X - r * .35, Y - r * .62); g.lineTo(X - r * .35, Y + r * .15); g.moveTo(X + r * .35, Y - r * .62); g.lineTo(X + r * .35, Y + r * .15); g.stroke();
      circ(X - r * .7, Y + r * .3, r * .07, '#c8d0da'); circ(X, Y + r * .3, r * .07, '#c8d0da'); circ(X + r * .7, Y + r * .3, r * .07, '#c8d0da');
    } else if (k === 'B') {
      const pu = 1 + Math.sin(an * .5) * .03, R = r * pu, st = Math.sin(an) * r * .15;
      ell(X - r * .5 + st, Y + r * .78, r * .3, r * .18, '#4a1014'); ell(X + r * .5 - st, Y + r * .78, r * .3, r * .18, '#4a1014');
      g.fillStyle = '#6e1a1f'; for (let i = -2; i <= 2; i++) { g.beginPath(); g.moveTo(X + i * r * .3 - r * .12, Y - R * .7); g.lineTo(X + i * r * .3, Y - R * 1.15 + Math.abs(i) * r * .12); g.lineTo(X + i * r * .3 + r * .12, Y - R * .7); g.fill(); }
      circ(X, Y, R, fl ? '#fff' : '#b3262e'); ell(X, Y + R * .35, R * .75, R * .5, fl ? '#fff' : '#8a1b22');
      g.fillStyle = '#efe3c8'; for (const sd of [-1, 1]) { g.beginPath(); g.moveTo(X + sd * R * .55, Y - R * .55); g.quadraticCurveTo(X + sd * R * 1.25, Y - R * .9, X + sd * R * 1.05, Y - R * 1.45); g.quadraticCurveTo(X + sd * R * .95, Y - R * .95, X + sd * R * .3, Y - R * .75); g.fill(); }
      circ(X - R * .32, Y - R * .25, R * .16, '#ffde4a'); circ(X + R * .32, Y - R * .25, R * .16, '#ffde4a');
      circ(X - R * .32, Y - R * .25, R * .07, '#5a0a0a'); circ(X + R * .32, Y - R * .25, R * .07, '#5a0a0a');
      ell(X, Y + R * .25, R * .5, R * .22, '#2a0507'); g.fillStyle = '#fff';
      for (let i = -2; i <= 2; i++) { g.beginPath(); g.moveTo(X + i * R * .18 - R * .06, Y + R * .1); g.lineTo(X + i * R * .18, Y + R * .27); g.lineTo(X + i * R * .18 + R * .06, Y + R * .1); g.fill(); }
    }
    if (slow) { circ(X, Y, r * 1.05, 'rgba(150,215,255,.38)'); g.fillStyle = '#eaf8ff'; g.fillRect(X - r * .6, Y - r * .7, 3, 3); g.fillRect(X + r * .5, Y - r * .2, 3, 3); }
  }

  function drawTower(ti, lv, X, Y, s, ang, kick, pop) {
    const sc = s * (1 + pop * .12);
    ell(X, Y + 17 * s, 20 * s, 6 * s, 'rgba(0,0,0,.25)');
    rr(X - 18 * sc, Y - 14 * sc, 36 * sc, 32 * sc, 7 * sc); g.fillStyle = ['#8d8576', '#9c907b', '#aa9a7c'][lv]; g.fill();
    g.strokeStyle = lv === 2 ? '#f0c04a' : '#4f473c'; g.lineWidth = (lv === 2 ? 2.5 : 1.6) * s; g.stroke();
    g.fillStyle = 'rgba(0,0,0,.14)'; g.fillRect(X - 18 * sc, Y + 6 * sc, 36 * sc, 12 * sc);
    for (let i = 0; i <= lv; i++) circ(X - (lv * 4) * s + i * 8 * s, Y + 12 * sc, 2.4 * s, lv === 2 ? '#ffd45a' : '#f3e7cf');
    const cy = Y - 3 * sc;
    if (ti === 0) {
      circ(X, cy, 12 * sc, '#5e3b1a'); circ(X, cy, 10 * sc, '#8a5a2b');
      g.save(); g.translate(X, cy); g.rotate(ang); g.scale(sc, sc);
      g.strokeStyle = lv === 2 ? '#d9a63a' : '#3b2410'; g.lineWidth = 3; g.beginPath(); g.arc(-2, 0, 11, -1.15, 1.15); g.stroke();
      const pull = kick * 5; g.strokeStyle = '#efe6d0'; g.lineWidth = 1; g.beginPath(); g.moveTo(Math.cos(-1.15) * 11 - 2, Math.sin(-1.15) * 11); g.lineTo(-6 + pull * 0, 0); g.lineTo(Math.cos(1.15) * 11 - 2, Math.sin(1.15) * 11); g.stroke();
      if (kick < .6) { g.strokeStyle = '#3b2410'; g.lineWidth = 2; g.beginPath(); g.moveTo(-6, 0); g.lineTo(12, 0); g.stroke(); g.fillStyle = '#d8d8d8'; g.beginPath(); g.moveTo(15, 0); g.lineTo(10, -3); g.lineTo(10, 3); g.fill(); }
      if (lv >= 1) { g.fillStyle = '#7a4a1e'; g.fillRect(-10, -2, 6, 4); }
      g.restore();
    } else if (ti === 1) {
      circ(X, cy, 12.5 * sc, '#2b2d32'); circ(X, cy, 10.5 * sc, '#45484f');
      g.save(); g.translate(X, cy); g.rotate(ang); g.scale(sc, sc);
      const bw = 7 + lv * 1.5, back = kick * 5;
      g.fillStyle = '#25272c'; g.fillRect(-4 - back, -bw / 2, 20, bw); g.fillStyle = '#5a5e66'; g.fillRect(12 - back, -bw / 2 - 1.5, 5, bw + 3);
      g.fillStyle = lv === 2 ? '#d9a63a' : '#6b6f78'; g.fillRect(2 - back, -bw / 2, 2.5, bw);
      g.restore(); circ(X, cy, 4 * sc, '#6b6f78');
    } else if (ti === 2) {
      const gl = .25 + .15 * Math.sin(animT * 3 + X);
      circ(X, cy - 6 * sc, (15 + lv * 2) * sc, `rgba(140,215,255,${gl.toFixed(2)})`);
      const shard = (ox, oy, hgt, w) => { g.fillStyle = '#7fd0ff'; g.beginPath(); g.moveTo(X + ox, cy + oy - hgt); g.lineTo(X + ox + w, cy + oy - hgt * .35); g.lineTo(X + ox, cy + oy); g.lineTo(X + ox - w, cy + oy - hgt * .35); g.closePath(); g.fill(); g.fillStyle = '#e3f7ff'; g.beginPath(); g.moveTo(X + ox, cy + oy - hgt); g.lineTo(X + ox + w, cy + oy - hgt * .35); g.lineTo(X + ox, cy + oy - hgt * .2); g.closePath(); g.fill(); };
      if (lv >= 1) shard(-9 * sc, 4 * sc, 14 * sc, 4 * sc);
      if (lv >= 2) shard(9 * sc, 4 * sc, 14 * sc, 4 * sc);
      shard(0, 6 * sc, (24 + lv * 3) * sc, 7 * sc);
    } else {
      g.fillStyle = '#7a4a1e'; g.fillRect(X - 8 * sc, cy - 12 * sc, 16 * sc, 18 * sc);
      g.fillStyle = '#d58a3a'; for (let i = 0; i < 4; i++) g.fillRect(X - 9 * sc, cy - 11 * sc + i * 4.5 * sc, 18 * sc, 2.4 * sc);
      g.fillStyle = '#4a2c12'; g.fillRect(X - 1.5 * sc, cy - 18 * sc, 3 * sc, 6 * sc);
      const oc = kick > 0 ? 1 : .6 + .2 * Math.sin(animT * 6 + X);
      circ(X, cy - 20 * sc, (8 + lv) * sc, `rgba(140,200,255,${(oc * .35).toFixed(2)})`); circ(X, cy - 20 * sc, (5 + lv * .7) * sc, '#d9f1ff');
      if (kick > .3) { g.strokeStyle = '#e8f6ff'; g.lineWidth = 1.4 * s; g.beginPath(); for (let i = 0; i < 3; i++) { const a = Math.random() * TAU; g.moveTo(X, cy - 20 * sc); g.lineTo(X + Math.cos(a) * 12 * sc, cy - 20 * sc + Math.sin(a) * 12 * sc); } g.stroke(); }
    }
  }

  function btn(r, label, on, dis, col, id) {
    const hv = hovBtn === id && !dis;
    rr(r.x, r.y, r.w, r.h, 8); g.fillStyle = dis ? 'rgba(255,255,255,.06)' : on ? (col || '#e0a03a') : hv ? 'rgba(255,230,180,.22)' : 'rgba(255,230,180,.12)'; g.fill();
    g.strokeStyle = dis ? 'rgba(255,220,150,.12)' : on ? 'rgba(255,240,200,.6)' : 'rgba(255,220,150,.32)'; g.lineWidth = 1; g.stroke();
    if (label) tx(label, r.x + r.w / 2, r.y + r.h / 2 + 1, 14, dis ? 'rgba(245,233,212,.4)' : on ? '#1b1006' : '#f5e9d4', 700, 'center');
  }

  /* ---------- frame ---------- */
  function draw() {
    if (!GP) return;
    ensureBg();
    const W = S.W, H = S.H; g.textBaseline = 'middle';
    g.fillStyle = '#17110b'; g.fillRect(0, 0, W, H);
    g.save();
    if (shakeT > 0) g.translate((Math.random() - .5) * 8 * Math.min(1, shakeT * 3), (Math.random() - .5) * 8 * Math.min(1, shakeT * 3));
    const mw = port ? MH : MW, mh = port ? MW : MH;
    g.beginPath(); g.rect(OX, OY, mw, mh); g.save(); g.clip();
    g.drawImage(bg, OX, OY, mw, mh);
    // the portal enemies come from
    const ex = sx(ENT.x, ENT.y), ey = sy(ENT.x, ENT.y);
    circ(ex, ey, 26, 'rgba(40,10,60,.55)'); circ(ex, ey, 19, '#1c0b2b');
    g.strokeStyle = 'rgba(190,120,255,.75)'; g.lineWidth = 2.5;
    for (let i = 0; i < 3; i++) { const a = animT * 2.2 + i * 2.09; g.beginPath(); g.arc(ex, ey, 14 - i * 3, a, a + 1.8); g.stroke(); }
    // keep flag and alarm
    const kx = sx(KEEP.x, KEEP.y), ky = sy(KEEP.x, KEEP.y);
    if (lifeFlash > 0) circ(kx, ky, 36, `rgba(255,60,40,${(lifeFlash * .6).toFixed(2)})`);
    g.strokeStyle = '#3b2a1a'; g.lineWidth = 2; g.beginPath(); g.moveTo(kx + 20, ky - 26); g.lineTo(kx + 20, ky - 46); g.stroke();
    g.fillStyle = '#d8402f'; g.beginPath(); g.moveTo(kx + 21, ky - 46);
    for (let i = 0; i <= 4; i++) g.lineTo(kx + 21 + i * 4, ky - 46 + Math.sin(animT * 6 - i) * 1.6);
    for (let i = 4; i >= 0; i--) g.lineTo(kx + 21 + i * 4, ky - 37 + Math.sin(animT * 6 - i) * 1.6);
    g.fill();
    // the sky route flyers take, shown while a flying wave is near
    if (state !== 'menu' && ((wave < NW && WF[wave]) || (wave > 0 && WF[wave - 1] && waveOn))) {
      const x0 = sx(FP.x[0], FP.y[0]), y0 = sy(FP.x[0], FP.y[0]), x1 = sx(FP.x[1], FP.y[1]), y1 = sy(FP.x[1], FP.y[1]);
      g.setLineDash(DASH); g.lineDashOffset = -animT * 20; g.strokeStyle = 'rgba(200,160,255,.55)'; g.lineWidth = 2; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); g.setLineDash(NODASH); g.lineDashOffset = 0;
    }
    // build grid and ghost
    const tgtCell = kb ? kc : pend >= 0 ? pend : hov;
    if (state === 'play' && buildType >= 0) {
      g.strokeStyle = 'rgba(255,255,255,.16)'; g.lineWidth = 1; g.beginPath();
      for (let k = 0; k < GC * GR; k++) if (canBuild(k)) { const c = k % GC, r = (k / GC) | 0; g.rect(sx(c * T, r * T) + 3, sy(c * T, r * T) + 3, T - 6, T - 6); }
      g.stroke();
    }
    if (state === 'play' && sel) rangeRing(sel.x, sel.y, TT[sel.t].rng[sel.lv], 'rgba(255,235,180,.12)', 'rgba(255,235,180,.7)');
    if (state === 'play' && sel && hovBtn === 'up' && sel.lv < 2) rangeRing(sel.x, sel.y, TT[sel.t].rng[sel.lv + 1], 'rgba(0,0,0,0)', 'rgba(255,210,110,.9)');
    if (state === 'play' && tgtCell >= 0 && buildType >= 0 && !occ[tgtCell]) {
      const c = tgtCell % GC, r = (tgtCell / GC) | 0, x = (c + .5) * T, y = (r + .5) * T, ok = canBuild(tgtCell);
      if (ok) {
        const afford = gold >= TT[buildType].cost[0];
        rangeRing(x, y, TT[buildType].rng[0], afford ? 'rgba(160,255,160,.13)' : 'rgba(255,120,100,.12)', afford ? 'rgba(190,255,170,.8)' : 'rgba(255,140,120,.8)');
        g.globalAlpha = .6; drawTower(buildType, 0, sx(x, y), sy(x, y), 1, sang(-PI / 2), 0, 0); g.globalAlpha = 1;
        if (pend === tgtCell) tx('Tap again to build', sx(x, y), sy(x, y) - 34, 12, '#fff', 700, 'center');
      } else { g.strokeStyle = 'rgba(255,90,70,.85)'; g.lineWidth = 2.5; const X = sx(c * T, r * T), Y = sy(c * T, r * T); g.strokeRect(X + 4, Y + 4, T - 8, T - 8); g.beginPath(); g.moveTo(X + 14, Y + 14); g.lineTo(X + T - 14, Y + T - 14); g.moveTo(X + T - 14, Y + 14); g.lineTo(X + 14, Y + T - 14); g.stroke(); }
    }
    if (kb && state === 'play') { const c = kc % GC, r = (kc / GC) | 0; g.setLineDash(DASH); g.strokeStyle = '#fff'; g.lineWidth = 2; g.strokeRect(sx(c * T, r * T) + 2, sy(c * T, r * T) + 2, T - 4, T - 4); g.setLineDash(NODASH); }
    // towers
    for (let i = 0; i < towers.length; i++) {
      const t = towers[i], X = sx(t.x, t.y), Y = sy(t.x, t.y);
      if (t === sel) { rr(X - 22, Y - 20, 44, 42, 9); g.strokeStyle = '#ffd27a'; g.lineWidth = 2.5; g.stroke(); }
      drawTower(t.t, t.lv, X, Y, 1, sang(t.aim), t.kick, t.pop);
    }
    // ground enemies, shells, then flyers
    for (let pass = 0; pass < 2; pass++) {
      for (let i = 0; i < EN.length; i++) {
        const e = EN[i]; if (!e.on || e.fly !== (pass === 1)) continue;
        const X = sx(e.x, e.y), Y = sy(e.x, e.y), ca = Math.cos(sang(e.a));
        drawEnemy(e.k, X, Y - (e.fly ? 10 : 0), e.r, e.anim, e.flash > 0, ca < -.1, e.slowT > 0);
        if (e.hp < e.max && !e.boss) { const w = e.r * 2, by = Y - e.r - (e.fly ? 24 : 10); g.fillStyle = 'rgba(0,0,0,.6)'; g.fillRect(X - w / 2 - 1, by - 1, w + 2, 5); const f = e.hp / e.max; g.fillStyle = f > .5 ? '#5ee05a' : f > .25 ? '#f2c335' : '#f25a3a'; g.fillRect(X - w / 2, by, w * f, 3); }
      }
      if (pass === 0) for (let i = 0; i < PR.length; i++) {
        const p = PR[i]; if (!p.on) continue; const X = sx(p.x, p.y), Y = sy(p.x, p.y);
        if (p.kind === 1) { ell(X, Y + 2, 5, 2.2, 'rgba(0,0,0,.3)'); circ(X, Y - p.z, 5 + p.lv, '#24262b'); circ(X - 1.5, Y - p.z - 1.5, 1.8, '#8a8f99'); }
        else if (p.kind === 0) { const a = sang(p.a), c = Math.cos(a), s = Math.sin(a); g.strokeStyle = '#3b2410'; g.lineWidth = 2; g.beginPath(); g.moveTo(X - c * 10, Y - s * 10); g.lineTo(X + c * 4, Y + s * 4); g.stroke(); circ(X + c * 4, Y + s * 4, 1.8, '#e6e6e6'); }
        else { const a = sang(p.a), c = Math.cos(a), s = Math.sin(a); g.strokeStyle = 'rgba(170,225,255,.5)'; g.lineWidth = 4; g.beginPath(); g.moveTo(X - c * 12, Y - s * 12); g.lineTo(X, Y); g.stroke(); circ(X, Y, 4, '#dff5ff'); }
      }
    }
    // effects
    for (let i = 0; i < RG.length; i++) { const r = RG[i]; if (r.life <= 0) continue; const f = 1 - r.life / r.max; g.globalAlpha = 1 - f; g.strokeStyle = r.col; g.lineWidth = 3; g.beginPath(); g.arc(sx(r.x, r.y), sy(r.x, r.y), r.r0 + (r.r1 - r.r0) * f, 0, TAU); g.stroke(); }
    g.globalAlpha = 1;
    for (let i = 0; i < PA.length; i++) { const p = PA[i]; if (p.life <= 0) continue; g.globalAlpha = Math.min(1, p.life / p.max * 1.6); g.fillStyle = p.col; g.fillRect(sx(p.x, p.y) - p.sz / 2, sy(p.x, p.y) - p.sz / 2, p.sz, p.sz); }
    g.globalAlpha = 1;
    for (let i = 0; i < BO.length; i++) {
      const b = BO[i]; if (b.life <= 0) continue; g.globalAlpha = b.life / b.max;
      for (let pass = 0; pass < 2; pass++) {
        g.strokeStyle = pass ? '#f2fbff' : 'rgba(110,190,255,.6)'; g.lineWidth = pass ? 1.8 : 5; g.beginPath();
        for (let j = 0; j < b.n; j++) {
          const X = sx(b.x[j], b.y[j]), Y = sy(b.x[j], b.y[j]);
          if (!j) { g.moveTo(X, Y); continue; }
          const PX = sx(b.x[j - 1], b.y[j - 1]), PY = sy(b.x[j - 1], b.y[j - 1]);
          for (let m = 1; m < 3; m++) g.lineTo(PX + (X - PX) * m / 3 + (Math.random() - .5) * 12, PY + (Y - PY) * m / 3 + (Math.random() - .5) * 12);
          g.lineTo(X, Y);
        }
        g.stroke();
      }
    }
    g.globalAlpha = 1;
    for (let i = 0; i < FT.length; i++) { const f = FT[i]; if (f.life <= 0) continue; const k = f.life / f.max; g.globalAlpha = Math.min(1, k * 2); g.lineWidth = 3; g.strokeStyle = 'rgba(0,0,0,.55)'; g.font = `800 ${f.sz}px system-ui, sans-serif`; g.textAlign = 'center'; const X = sx(f.x, f.y), Y = sy(f.x, f.y) - (1 - k) * 22; g.strokeText(f.s, X, Y); g.fillStyle = f.col; g.fillText(f.s, X, Y); }
    g.globalAlpha = 1;
    // boss bar
    if (bossOn) {
      const bw = Math.min(300, mw - 40), bx = OX + (mw - bw) / 2, by = OY + 10;
      rr(bx - 4, by - 4, bw + 8, 26, 6); g.fillStyle = 'rgba(20,6,6,.75)'; g.fill();
      g.fillStyle = '#4a1014'; g.fillRect(bx, by + 10, bw, 8); g.fillStyle = '#e0383f'; g.fillRect(bx, by + 10, bw * Math.max(0, bossOn.hp / bossOn.max), 8);
      tx('GRAVEMAW', bx + bw / 2, by + 3, 10, '#ffd0c8', 800, 'center');
    }
    // banner
    if (banner.t > 0 && state !== 'menu') {
      const a = Math.min(1, banner.t * 2, (2.6 - banner.t) * 4), cx = OX + mw / 2, cy = OY + mh * .36;
      g.globalAlpha = clamp(a, 0, 1); g.textAlign = 'center';
      g.font = `900 ${port ? 34 : 40}px system-ui, sans-serif`; g.lineWidth = 6; g.strokeStyle = 'rgba(30,15,5,.75)'; g.strokeText(banner.a, cx, cy); g.fillStyle = banner.col; g.fillText(banner.a, cx, cy);
      if (banner.b) { g.font = '700 17px system-ui, sans-serif'; g.lineWidth = 4; g.strokeText(banner.b, cx, cy + 34); g.fillStyle = '#fff6e4'; g.fillText(banner.b, cx, cy + 34); }
      g.globalAlpha = 1;
    }
    g.restore(); // clip
    g.restore(); // shake
    drawHud(W); drawPanel();
  }
  function rangeRing(x, y, rg, fc, sc) {
    const X = sx(x, y), Y = sy(x, y); g.beginPath(); g.arc(X, Y, rg * T, 0, TAU); g.fillStyle = fc; g.fill();
    g.setLineDash(DASH); g.strokeStyle = sc; g.lineWidth = 2; g.stroke(); g.setLineDash(NODASH);
  }
  function drawHud(W) {
    g.fillStyle = '#1f150c'; g.fillRect(0, 0, W, HUD); g.fillStyle = '#5a3e1e'; g.fillRect(0, HUD - 2, W, 2);
    const lowL = lives <= 5;
    heart(18, 22, 9, lifeFlash > 0 && (animT * 10 | 0) % 2 ? '#fff' : '#e8463a');
    tx(String(lives), 32, 23, 18, lowL ? '#ff8a7a' : '#fff3dc', 800);
    coin(port ? 80 : 86, 22, 9);
    tx(String(gold), port ? 94 : 100, 23, 18, goldFlash > 0 ? '#ff8a7a' : '#ffd84d', 800);
    tx(port ? `W ${wave}/20` : `Wave ${wave}/20`, port ? 160 : 180, 23, port ? 15 : 17, '#f5e9d4', 700);
    if (!port) { const best = kit.hi.get('m' + mapI); tx(`${MAPS[mapI].name}  ·  ${MAPS[mapI].diff}  ·  Best ${best}/20`, 470, 23, 13, '#c9ad80', 600, 'center'); }
    btn(L.pause, '', false, state !== 'play', null, 'pause');
    g.fillStyle = '#f5e9d4'; g.fillRect(L.pause.x + 14, L.pause.y + 9, 4, 14); g.fillRect(L.pause.x + 22, L.pause.y + 9, 4, 14);
    btn(L.speed, speed === 2 ? 'x2' : 'x1', speed === 2, false, '#7fc6ff', 'speed');
    const spawning = spI < spQ.length, can = state === 'play' && wave < NW && !spawning;
    const label = wave >= NW ? 'Final wave' : spawning ? 'Incoming…' : wave === 0 ? 'Start wave' : waveOn ? 'Next wave ▸' : `Start wave ${wave + 1}`;
    const glow = can && !waveOn;
    if (glow && !kit.reduced()) { rr(L.start.x - 3, L.start.y - 3, L.start.w + 6, L.start.h + 6, 10); g.fillStyle = `rgba(255,200,90,${(.25 + .2 * Math.sin(animT * 5)).toFixed(2)})`; g.fill(); }
    btn(L.start, label, glow, !can, '#f0b24a', 'start');
  }
  function drawPanel() {
    const P = L.pn; g.fillStyle = '#2a1d11'; g.fillRect(P.x, P.y, P.w, P.h);
    g.fillStyle = 'rgba(0,0,0,.12)'; for (let y = P.y + 6; y < P.y + P.h; y += 14) g.fillRect(P.x, y, P.w, 1);
    g.fillStyle = '#5a3e1e'; if (port) g.fillRect(P.x, P.y, P.w, 2); else g.fillRect(P.x, P.y, 2, P.h);
    for (let i = 0; i < 4; i++) {
      const r = L.cards[i], D = TT[i], on = buildType === i, afford = gold >= D.cost[0], hv = hovBtn === 'c' + i;
      rr(r.x, r.y, r.w, r.h, 10); g.fillStyle = on ? '#6b4a22' : hv ? '#4a3420' : '#3a2816'; g.fill();
      g.strokeStyle = on ? '#ffd27a' : 'rgba(255,220,150,.22)'; g.lineWidth = on ? 2.5 : 1; g.stroke();
      g.globalAlpha = afford ? 1 : .45;
      if (port) {
        drawTower(i, 0, r.x + 30, r.y + r.h / 2 + 2, .78, -PI / 4, 0, 0);
        tx(D.short, r.x + 60, r.y + r.h / 2 - 10, 14, '#f5e9d4', 700);
        coin(r.x + 66, r.y + r.h / 2 + 12, 6); tx(String(D.cost[0]), r.x + 76, r.y + r.h / 2 + 13, 14, afford ? '#ffd84d' : '#ff8a7a', 800);
      } else {
        drawTower(i, 0, r.x + r.w / 2, r.y + r.h * .42, .9, -PI / 4, 0, 0);
        tx(D.short, r.x + r.w / 2, r.y + r.h - 25, 12, '#f5e9d4', 700, 'center');
        coin(r.x + r.w / 2 - 14, r.y + r.h - 10, 5.5); tx(String(D.cost[0]), r.x + r.w / 2 - 6, r.y + r.h - 9, 12, afford ? '#ffd84d' : '#ff8a7a', 800);
      }
      g.globalAlpha = 1;
      if (!kit.phone) tx(String(i + 1), r.x + 8, r.y + 11, 10, 'rgba(245,233,212,.5)', 700);
    }
    const I = L.info; let y = I.y + 10;
    const line = (s, col = '#e0cfae', sz = 13, wt = 600) => { tx(s, I.x, y, sz, col, wt); y += sz + 7; };
    if (sel) {
      const D = TT[sel.t], lv = sel.lv;
      line(port ? `${D.short}  Lv ${lv + 1}` : D.name, '#ffd27a', 16, 800); y -= 2;
      line(port ? `${sel.kills} kills  ·  ${(1 / D.rate[lv]).toFixed(1)} shots/s` : `Level ${lv + 1} of 3  ·  ${sel.kills} kills`, '#c9ad80', 12);
      line(`Damage ${D.dmg[lv]}${lv < 2 ? ' → ' + D.dmg[lv + 1] : ''}`);
      line(`Range ${D.rng[lv]}${lv < 2 ? ' → ' + D.rng[lv + 1] : ''}${port ? '' : '  ·  ' + (1 / D.rate[lv]).toFixed(1) + '/s'}`);
      if (!port) {
        if (D.splash) line(`Splash ${D.splash[lv]} · ground only`);
        if (D.slow) line(`Slow ${Math.round(D.slow[lv] * 100)}% for ${D.slowT[lv]}s`);
        if (D.chain) line(`Chains ${D.chain[lv]} · ignores armor`);
        if (sel.t === 0) line('Hits flyers');
      }
      const uc = lv < 2 ? D.cost[lv + 1] : 0;
      btn(L.up, lv < 2 ? '' : 'Max level', lv < 2 && gold >= uc, lv >= 2, '#f0b24a', 'up');
      if (lv < 2) {
        const on = gold >= uc, cx = L.up.x + L.up.w / 2, cy = L.up.y + L.up.h / 2 + 1;
        g.font = '700 14px system-ui, -apple-system, "Segoe UI", Roboto, sans-serif'; const w1 = g.measureText('Upgrade').width, w2 = g.measureText(String(uc)).width, x0 = cx - (w1 + 22 + w2) / 2;
        tx('Upgrade', x0, cy, 14, on ? '#1b1006' : '#f5e9d4'); coin(x0 + w1 + 13, cy - 1, 6); tx(String(uc), x0 + w1 + 22, cy, 14, on ? '#1b1006' : '#ff8a7a', 800);
      }
      btn(L.sell, `Sell +${Math.floor(sel.spent * .7)}`, false, false, null, 'sell');
      btn(L.tgt, MODES[sel.mode], false, false, null, 'tgt');
      tx('target', L.tgt.x + L.tgt.w / 2, L.tgt.y + L.tgt.h - 6, 9, 'rgba(245,233,212,.55)', 600, 'center');
    } else if (buildType >= 0) {
      const D = TT[buildType];
      line(D.name, '#ffd27a', 16, 800);
      if (port) { line(D.info[0]); line(`Damage ${D.dmg[0]} · Range ${D.rng[0]} · ${D.air ? 'Air + ground' : 'Ground'}`, '#c9ad80', 12); }
      else { D.info.forEach(s => line(s)); line(`Damage ${D.dmg[0]}  ·  Range ${D.rng[0]}`, '#c9ad80', 12); line(D.air ? 'Targets air and ground' : 'Targets ground only', '#c9ad80', 12); }
      if (!port) { y += 6; line(kit.phone ? 'Tap a free tile to preview,' : 'Click a free tile to build.', '#a8916c', 12); line(kit.phone ? 'tap again to build.' : 'Right click or Esc to cancel.', '#a8916c', 12); }
    } else {
      if (wave < NW) {
        line(`Next: wave ${wave + 1}`, '#ffd27a', 16, 800);
        const grp = WV[wave]; let x = I.x;
        grp.forEach(([k, n], j) => {
          if (port) { drawEnemy(k, x + 12, y + 8, k === 'B' ? 10 : 8, animT * 4, false, false, false); tx('×' + n, x + 26, y + 9, 13, '#f5e9d4', 700); x += 60; }
          else { drawEnemy(k, I.x + 12, y + 8 + j * 30, k === 'B' ? 11 : 9, animT * 4, false, false, false); tx(`${n} ${ET[k].name}`, I.x + 30, y + 3 + j * 30, 13, '#f5e9d4', 700); tx(ET[k].trait, I.x + 30, y + 17 + j * 30, 11, '#c9ad80', 600); }
        });
        y += port ? 30 : grp.length * 30 + 6;
        if (port) line(wave === 0 ? 'Build towers, then start the wave.' : 'Tap a card, then a tile to build.', '#a8916c', 12);
        else if (grp.length < 4) line(wave === 0 ? 'Build, then press Start wave.' : 'Pick a card to build.', '#a8916c', 12);
      } else line('Hold the line!', '#ffd27a', 16, 800);
    }
  }

  /* ---------- the loop ---------- */
  const loop = kit.loop(dt => {
    const real = dt / 1000; animT += real;
    if (state === 'play') { let s = real * speed; while (s > 1e-4) { const st = Math.min(s, .02); step(st); s -= st; if (state !== 'play') break; } }
    if (shakeT > 0) shakeT -= real; if (goldFlash > 0) goldFlash -= real; if (lifeFlash > 0) lifeFlash -= real; if (banner.t > 0) banner.t -= real;
    for (let i = 0; i < FT.length; i++) if (FT[i].life > 0) FT[i].life -= real;
    draw();
  });

  /* ---------- input ---------- */
  function cellAt(x, y) {
    if (x < OX || y < OY) return -1;
    const mx = port ? y - OY : x - OX, my = port ? x - OX : y - OY;
    if (mx < 0 || my < 0 || mx >= MW || my >= MH) return -1;
    return ((my / T) | 0) * GC + ((mx / T) | 0);
  }
  function btnAt(x, y) {
    if (inR(L.pause, x, y)) return 'pause'; if (inR(L.speed, x, y)) return 'speed'; if (inR(L.start, x, y)) return 'start';
    for (let i = 0; i < 4; i++) if (inR(L.cards[i], x, y)) return 'c' + i;
    if (sel) { if (inR(L.up, x, y)) return 'up'; if (inR(L.sell, x, y)) return 'sell'; if (inR(L.tgt, x, y)) return 'tgt'; }
    return '';
  }
  function pick(i) { sel = null; pend = -1; buildType = buildType === i ? -1 : i; snd('click'); kit.sfx(null, 'light'); }
  function press(id) {
    if (id === 'pause') return pause();
    if (id === 'speed') { speed = speed === 2 ? 1 : 2; kit.save('speed', speed); snd('click'); return; }
    if (id === 'start') { if (!startWave()) snd('no'); return; }
    if (id[0] === 'c') return pick(+id[1]);
    if (id === 'up') return upgrade(); if (id === 'sell') return sell(); if (id === 'tgt') return cycleMode();
  }
  function act(k, touch) {
    if (k < 0) return;
    const t = occ[k];
    if (t) { sel = sel === t ? null : t; buildType = -1; pend = -1; snd('click'); return; }
    if (buildType >= 0) {
      if (!canBuild(k)) { snd('no'); floatT((k % GC + .5) * T, (((k / GC) | 0) + .5) * T, 'Blocked', '#ff8a7a', 12); return; }
      if (touch && pend !== k) { pend = k; snd('click'); return; }
      return build(k);
    }
    sel = null; pend = -1;
  }
  S.cv.addEventListener('pointerdown', e => {
    audioOn(); if (state !== 'play') return; e.preventDefault();
    const p = S.pt(e), id = btnAt(p.x, p.y); kb = false;
    if (e.button === 2) { buildType = -1; pend = -1; sel = null; return; }
    if (id) { hovBtn = e.pointerType === 'mouse' ? id : ''; return press(id); }
    const k = cellAt(p.x, p.y); if (k >= 0) act(k, e.pointerType !== 'mouse');
  });
  S.cv.addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse') return; const p = S.pt(e);
    hovBtn = btnAt(p.x, p.y); hov = hovBtn ? -1 : cellAt(p.x, p.y); if (hov >= 0) kb = false;
    S.cv.style.cursor = hovBtn || (hov >= 0 && (occ[hov] || (buildType >= 0 && canBuild(hov)))) ? 'pointer' : 'default';
    if (!loop.on) draw();
  });
  S.cv.addEventListener('pointerleave', () => { hov = -1; hovBtn = ''; });
  S.cv.addEventListener('contextmenu', e => e.preventDefault());
  kit.keys(e => {
    const k = e.key.toLowerCase();
    if (state === 'menu') { if (k >= '1' && k <= '3') { newGame(+k - 1); return true; } return; }
    if (state === 'over' || state === 'won') { if (k === 'enter' || k === ' ') { const b = ov && ov.querySelector('.st-btn-pri'); if (b) b.click(); return true; } return; }
    if (state === 'paused') { if (k === 'p' || k === 'escape' || k === ' ' || k === 'enter') { resume(); return true; } return; }
    if (k === 'p') { pause(); return true; }
    if (k === 'escape') { if (buildType >= 0 || sel) { buildType = -1; sel = null; pend = -1; } else pause(); return true; }
    if (k >= '1' && k <= '4') { pick(+k - 1); return true; }
    if (k === ' ' || k === 'n') { if (!startWave()) snd('no'); return true; }
    if (k === 'f') { press('speed'); return true; }
    if (k === 'u') { upgrade(); return true; }
    if (k === 's' || k === 'delete' || k === 'backspace') { sell(); return true; }
    if (k === 't') { cycleMode(); return true; }
    const mv = { arrowleft: [-1, 0], arrowright: [1, 0], arrowup: [0, -1], arrowdown: [0, 1] }[k];
    if (mv) {
      let [dc, dr] = mv; if (port) [dc, dr] = [dr, dc];
      const c = clamp(kc % GC + dc, 0, GC - 1), r = clamp(((kc / GC) | 0) + dr, 0, GR - 1); kc = r * GC + c; kb = true; return true;
    }
    if (k === 'enter') { kb = true; act(kc, false); return true; }
  });

  /* ---------- game flow ---------- */
  function card(o) { if (ov) ov.remove(); ov = o ? kit.overlay(fill, o) : null; if (ov) ov.classList.add('bl-ov'); }
  function reset() {
    setupMap(mapI); towers.length = 0; sel = null; buildType = -1; pend = -1; hov = -1; kb = false;
    gold = MAPS[mapI].gold; lives = 20; wave = 0; cleared = 0; clock = 0; alive = 0; waveOn = false; bossOn = null; kills = 0;
    spQ.length = 0; spI = 0; EN.forEach(e => { e.on = false; }); PR.forEach(p => { p.on = false; });
    PA.forEach(p => { p.life = 0; }); FT.forEach(f => { f.life = 0; }); RG.forEach(r => { r.life = 0; }); BO.forEach(b => { b.life = 0; });
    shakeT = goldFlash = lifeFlash = 0; bgKey = '';
  }
  function newGame(i) {
    audioOn(); mapI = i; kit.save('map', i); reset(); card(null); state = 'play';
    showBanner(MAPS[i].name, kit.phone ? 'Tap a tower card, then a tile' : 'Pick a tower card, then a tile', '#ffd27a', 2.6);
    snd('horn'); loop.start();
  }
  function menu() {
    loop.stop(); state = 'menu'; reset(); draw();
    const maps = h('div', { class: 'bl-maps' }, MAPS.map((M, i) => {
      const cv = h('canvas', { width: 210, height: 150, 'aria-hidden': 'true' }); renderMap(cv.getContext('2d'), i, .3, false);
      const best = kit.hi.get('m' + i), st = kit.hi.get('s' + i);
      return h('button', { class: 'bl-map', type: 'button', onclick: () => newGame(i) }, cv, h('b', {}, `${i + 1}. ${M.name}`),
        h('small', {}, M.diff + ' · ', best >= NW ? h('i', {}, 'Held ' + '★'.repeat(st) + '☆'.repeat(3 - st)) : best ? `Best wave ${best}/20` : 'New'));
    }));
    const help = h('p', { class: 'bl-help' }, kit.phone
      ? 'Tap a tower card, then tap a free tile twice to build. Tap a tower to upgrade, sell or change its target. Start each wave when ready; calling it early pays a bonus.'
      : 'Pick a tower (1-4), then click a free tile. Click a tower to upgrade (U), sell (S) or retarget (T). Space starts the next wave (early calls pay a bonus), F is x2 speed, P pauses. Arrow keys and Enter work too.');
    card({ title: 'Bastion Line', text: 'Hold the road for 20 waves. Choose a map:', extra: h('div', { style: { display: 'grid', gap: '8px', width: '100%' } }, maps, help) });
  }
  function pause() {
    if (state !== 'play') return; state = 'paused'; loop.stop(); hovBtn = ''; draw();
    card({ title: 'Paused', text: `${MAPS[mapI].name} · Wave ${wave}/20 · ${lives} lives`, btn: 'Resume', onBtn: resume,
      extra: h('div', { class: 'bl-row' }, kit.btn('Restart map', () => newGame(mapI)), kit.btn('Choose map', menu)) });
  }
  function resume() { if (state !== 'paused') return; card(null); state = 'play'; loop.start(); }
  function gameOver() {
    state = 'over'; kit.hi.set(cleared, 'm' + mapI); snd('lose'); kit.sfx(null, 'error'); draw(); loop.stop();
    const best = kit.hi.get('m' + mapI);
    card({ title: 'The bastion has fallen', text: `${MAPS[mapI].name}: you held ${cleared} of 20 waves · ${kills} foes defeated · Best ${best}/20`, btn: 'Try again', onBtn: () => newGame(mapI),
      extra: kit.btn('Choose map', menu) });
  }
  function win() {
    state = 'won'; const stars = lives >= 18 ? 3 : lives >= 10 ? 2 : 1; kit.hi.set(stars, 's' + mapI); snd('win'); kit.sfx(null, 'success');
    for (let i = 0; i < 6; i++) burst(KEEP.x + (Math.random() - .5) * 200, KEEP.y - 60, ['#ffd27a', '#ff7a6a', '#9ff08a', '#7fc6ff'][i % 4], 12, 220);
    const next = mapI < 2 ? kit.btn(`Next: ${MAPS[mapI + 1].name}`, () => newGame(mapI + 1)) : null;
    winT = setTimeout(() => {
      if (state !== 'won') return; loop.stop(); draw();
      card({ title: 'Victory!', text: `${MAPS[mapI].name} held through all 20 waves with ${lives} lives left. ${'★'.repeat(stars)}${'☆'.repeat(3 - stars)}`, btn: 'Choose map', onBtn: menu,
        extra: h('div', { class: 'bl-row' }, next, kit.btn('Play again', () => newGame(mapI))) });
    }, 900);
  }

  kit.on('pause', () => { if (state === 'play') pause(); });
  kit.on('destroy', () => { ro.disconnect(); clearTimeout(winT); loop.stop(); if (AC) { try { AC.close(); } catch (_) { /* gone */ } AC = null; } });

  orient(); layout(); menu();
};
