/* Brick Breaker for the ErrorOS Store: 20 hand-made walls, falling power-ups, lasers and chain blasts.
   Mouse, finger drag or arrow keys move the paddle. Click, tap or Space launches. P / Esc pauses, M mutes. */
(window.ErrorOSStoreApps = window.ErrorOSStoreApps || {}).bricks = (root, kit) => {
  'use strict';
  const { h } = kit;
  const M = Math;
  const W = 420, H = 600, COLS = 12, ROWS = 14, OX = 10, TOP = 8, OY = 66, BW = (W - 2 * OX) / COLS, BH = 18;
  const PY = H - 56, PH = 12, BR = 6, MAXB = 8, PW0 = 80, PW1 = 128;

  /* ---------------------------------------------------------------- the walls
     . empty   1 2 3 hits   M metal (unbreakable)   * prize (always drops a capsule)   X blast (clears its neighbours)
     a 6 character row is mirrored into 12 columns; 12 character rows are used as they are. */
  const LV = [
    ['Warm Up', '|111111|111111|11*111|111111|111111'],
    ['Pyramid', '.....1|....11|...111|..1*11|.11111|111111|222222'],
    ['Stripes', '222222||111111|1*1111||222222|111111'],
    ['Checker', '1.1.1.1.1.1.|.2.2.2.2.2.2|1.1.1*1.1.1.|.2.2.2.2.2.2|1.1.1.1*1.1.|.2.2.2.2.2.2|1.1.1.1.1.1.'],
    ['Diamond', '.....11.....|....1221....|...123321...|..12*33*21..|...123321...|....1221....|.....11.....'],
    ['Fortress', 'MMMMMM|M22222|M21111|M21*11|M21111||111111'],
    ['Sparks', '111111|1X1111|111111|2222X2|111111|1*1X11'],
    ['Heart', '.22...|2112..|21112.|21*111|.21111|..2111|...211|....21|.....2'],
    ['Zigzag', '111111|MMMM..|222222|..MMMM|111*11|MMMM..|222222'],
    ['Crown', '1.1.1.|1*1.1.|111111|222222|3X3333|222222|MM..MM'],
    ['Columns', '3.2.1.|3.2.1.|3*2.1.|3.2.1.|3.2X1.|3.2.1.|3.2.1.'],
    ['Chain Reaction', 'XXXXXX|111111|2X22X2|111111|XXXXXX|1*1111|222222'],
    ['Cage', 'MMMMMM|M.....|M.222.|M.2*X.|M.222.|M.....|M..MMM'],
    ['Twin Arrows', '....1.|...12.|..123.|.12312|..123.|...12.|....1*'],
    ['Waves', '1..1..1..1..|.2..2..2..2.|..3..3..3..3|1..1..1..1..|.2..*..2..2.|..3..3..3..3|MM........MM'],
    ['Vault', '333333|3MMMMM|3M2*22|3M2X12|3M1111|3MM...|33....'],
    ['Hourglass', '333333|.22222|..1111|...X11|..1111|.22222|333333'],
    ['Gates', 'MM.MM.|11111*|222222|MM.MM.|333333|111111|.MM.MM'],
    ['Inferno', 'X3X3X3|3X3X3X|222222|M2*22M|111111|XX..XX|333333'],
    ['The Core', 'MMMMMM|M33333|M3XXXX|M3X*22|M3X222|M33333|MMM...||111111|222222'],
  ];
  const NL = LV.length;

  /* ---------------------------------------------------------------- colours */
  const PAL = ['#ff5d73', '#ff9f43', '#ffd23f', '#3ee8a8', '#3fc5ff', '#7b6cff', '#d66bff', '#ff7a2a'];
  const shade = (hex, f) => { const n = parseInt(hex.slice(1), 16), c = [n >> 16, (n >> 8) & 255, n & 255].map(v => M.round(f > 0 ? v + (255 - v) * f : v * (1 + f))); return `rgb(${c[0]},${c[1]},${c[2]})`; };
  const PALL = PAL.map(c => shade(c, .45)), PALD = PAL.map(c => shade(c, -.35));
  const PW = [
    { k: 'wide', c: '#3fc5ff', l: 'W', n: 'Wide paddle', w: 22 },
    { k: 'multi', c: '#ff5d73', l: '3', n: 'Multi-ball', w: 20 },
    { k: 'slow', c: '#3ee8a8', l: 'S', n: 'Slow ball', w: 16 },
    { k: 'laser', c: '#ff9f43', l: 'L', n: 'Laser', w: 16 },
    { k: 'sticky', c: '#d66bff', l: 'G', n: 'Sticky paddle', w: 16 },
    { k: 'life', c: '#ffd23f', l: '+', n: 'Extra life', w: 6 },
  ];
  const PWT = PW.reduce((s, p) => s + p.w, 0);
  const DUR = { wide: 15, slow: 10, laser: 10, sticky: 15 };
  const TK = ['wide', 'slow', 'laser', 'sticky'];
  const PWBY = {}; PW.forEach(p => { PWBY[p.k] = p; });

  /* ---------------------------------------------------------------- DOM */
  if (!document.getElementById('bb-css')) document.head.append(h('style', { id: 'bb-css' }, `
.st-app.bb { background: #090b18; color: #eef1ff; }
.bb .bb-bar { background: rgba(255,255,255,.04); border-bottom: 1px solid rgba(255,255,255,.08); min-height: 46px; padding: 6px 8px; gap: 6px; flex-wrap: nowrap; }
.bb .st-pill { background: rgba(255,255,255,.08); min-width: 50px; padding: 3px 8px; font-variant-numeric: tabular-nums; }
.bb .bb-bar .st-btn { background: rgba(255,255,255,.1); color: #fff; border: 1px solid rgba(255,255,255,.16); padding: 0 12px; }
.bb .bb-ib { width: 38px; padding: 0 !important; }
.bb .bb-ib svg { width: 18px; height: 18px; fill: none; stroke: currentColor; stroke-width: 2; stroke-linecap: round; stroke-linejoin: round; }
.bb .st-hint { color: #c9cff5; }
.bb .st-ov { background: rgba(6, 8, 20, .55); }
.bb .st-ov-card { max-width: 330px; max-height: 100%; overflow: auto; }
.bb-lvls { display: grid; grid-template-columns: repeat(5, 1fr); gap: 6px; width: 100%; margin: 2px 0 6px; }
.bb-lvls button { position: relative; height: 40px; border: 0; border-radius: 10px; background: #eceef6; color: #1d1d1f; font: 800 15px/1 system-ui, sans-serif; cursor: pointer; }
.bb-lvls button.done { background: #c2410c; color: #fff; }
.bb-lvls button.done::after { content: ""; position: absolute; right: 5px; top: 5px; width: 5px; height: 5px; border-radius: 50%; background: #ffd23f; }
.bb-lvls button.cur { box-shadow: 0 0 0 2px #fff, 0 0 0 4px #c2410c; }
.bb-lvls button:disabled { opacity: .35; cursor: default; }
.bb-lvls button:not(:disabled):active { transform: scale(.94); }
.bb-help { margin: 0 0 4px; font-size: 12px; color: #666; line-height: 1.45; }
.bb-row { display: flex; gap: 8px; justify-content: center; margin-top: 4px; }
.bb-ex { display: grid; justify-items: center; width: 100%; }
.st-phone.bb .bb-lvls button { height: 44px; }
`));
  root.classList.add('bb');
  const SV = {
    on: '<svg viewBox="0 0 24 24"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11"/></svg>',
    off: '<svg viewBox="0 0 24 24"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M16 9.5l5 5M21 9.5l-5 5"/></svg>',
  };
  const lvEl = h('b', {}, '1'), scEl = h('b', {}, '0'), biEl = h('b', {}, String(kit.hi.get()));
  const pill = (t, el) => h('span', { class: 'st-pill' }, h('small', {}, t), el);
  const sndBtn = h('button', { class: 'st-btn bb-ib', type: 'button', 'aria-label': 'Sound on or off', onclick: e => { e.currentTarget.blur(); toggleSound(); } });
  const pauseBtn = h('button', { class: 'st-btn', type: 'button', onclick: e => { e.currentTarget.blur(); if (state === 'play' || state === 'clear') pause(); else if (state === 'paused') resume(); } }, 'Pause');
  const bar = h('div', { class: 'st-bar-top bb-bar' }, pill('LEVEL', lvEl), pill('SCORE', scEl), pill('BEST', biEl), h('span', { class: 'st-grow' }), sndBtn, pauseBtn);
  const fill = h('div', { class: 'st-fill bb-fill' });
  const hint = h('div', { class: 'st-hint' }, kit.phone ? 'Drag anywhere to move · Tap to launch' : 'Mouse or arrow keys move · Click or Space launches · P pauses');
  root.append(bar, fill, hint);
  const S = kit.stage(fill, W, H, () => draw());
  const g = S.g; kit.shotFrom(S.cv);

  /* ---------------------------------------------------------------- state */
  const N = COLS * ROWS;
  const grid = new Int8Array(N), orig = new Int8Array(N), kind = new Int8Array(N), flash = new Float32Array(N);
  let remain = 0, state = 'title', prev = 'play', lvl = 1, score = 0, lives = 3, combo = 0, speed = 300, base = 300, sf = 1;
  let unlocked = M.max(1, M.min(NL, kit.load('unlocked', 1) | 0)), cleared = kit.load('cleared', 0) | 0;
  let ov = null, startBest = 0, t = 0, shakeT = 0, clearT = 0, overT = 0, stall = 0, laserCD = 0, squash = 0, kl = 0, kr = 0, drag = null, serveT = 0;
  let bannerT = 0, bannerA = '', bannerB = '', bgGrad = null, shown = -1, shownL = -1, shownB = -1;
  const T = { wide: 0, slow: 0, laser: 0, sticky: 0 };
  const paddle = { x: W / 2, w: PW0, target: W / 2 };
  const balls = Array.from({ length: MAXB }, () => ({ on: false, x: 0, y: 0, dx: 0, dy: -1, stuck: false, off: 0, st: 0, tr: new Float32Array(12), ti: 0, tn: 0 }));
  const caps = Array.from({ length: 5 }, () => ({ on: false, x: 0, y: 0, p: null, t: 0 }));
  const bolts = Array.from({ length: 14 }, () => ({ on: false, x: 0, y: 0 }));
  const pops = Array.from({ length: 12 }, () => ({ on: false, x: 0, y: 0, t: 0, s: '', c: '#fff', big: false }));
  const PN = 260, px = new Float32Array(PN), py = new Float32Array(PN), pvx = new Float32Array(PN), pvy = new Float32Array(PN), pl = new Float32Array(PN), pm = new Float32Array(PN), pc = new Array(PN).fill('#fff');
  let pi = 0;
  const EQ = 200, eqI = new Int16Array(EQ), eqT = new Float32Array(EQ); let eqN = 0;
  const gridPath = new Path2D(); for (let x = 0; x <= W; x += 30) { gridPath.moveTo(x, 0); gridPath.lineTo(x, H); } for (let y = 0; y <= H; y += 30) { gridPath.moveTo(0, y); gridPath.lineTo(W, y); }
  const demo = () => state === 'title';
  const calm = () => kit.reduced();

  /* ---------------------------------------------------------------- sound: synthesised, no files */
  const A = { on: kit.load('sound', true) !== false, c: null, out: null, nb: null, budget: 4 };
  function au() {
    if (A.c) { if (A.c.state === 'suspended') A.c.resume().catch(() => {}); return; }
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    try { A.c = new AC(); } catch (_) { A.c = null; return; }
    const c = A.c; A.out = c.createGain(); A.out.gain.value = .3;
    const comp = c.createDynamicsCompressor(); A.out.connect(comp); comp.connect(c.destination);
    const nb = c.createBuffer(1, (c.sampleRate * .5) | 0, c.sampleRate), d = nb.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = M.random() * 2 - 1;
    A.nb = nb;
  }
  const sOn = () => A.c && A.on && state !== 'title' && !(window.ErrorOSSfx && window.ErrorOSSfx.enabled === false) && A.budget-- > 0;
  function tone(f, d, o) {
    const c = A.c, t0 = c.currentTime + (o.at || 0), os = c.createOscillator(), gn = c.createGain();
    os.type = o.type || 'sine'; os.frequency.setValueAtTime(f, t0); if (o.to) os.frequency.exponentialRampToValueAtTime(o.to, t0 + d);
    gn.gain.setValueAtTime(.0001, t0); gn.gain.exponentialRampToValueAtTime(o.g || .1, t0 + .006); gn.gain.exponentialRampToValueAtTime(.0001, t0 + d);
    let n = os; if (o.lp) { const fl = c.createBiquadFilter(); fl.type = 'lowpass'; fl.frequency.value = o.lp; os.connect(fl); n = fl; }
    n.connect(gn); gn.connect(A.out); os.start(t0); os.stop(t0 + d + .03);
  }
  function nz(d, o) {
    const c = A.c, t0 = c.currentTime + (o.at || 0), s = c.createBufferSource(), fl = c.createBiquadFilter(), gn = c.createGain();
    s.buffer = A.nb; fl.type = o.type || 'lowpass'; fl.frequency.setValueAtTime(o.f || 1200, t0); if (o.to) fl.frequency.exponentialRampToValueAtTime(o.to, t0 + d);
    gn.gain.setValueAtTime(o.g || .1, t0); gn.gain.exponentialRampToValueAtTime(.0001, t0 + d);
    s.connect(fl); fl.connect(gn); gn.connect(A.out); s.start(t0); s.stop(t0 + d + .02);
  }
  const PENTA = [0, 2, 4, 7, 9];
  function snd(n, p) {
    if (!sOn()) return;
    switch (n) {
      case 'brick': { const i = M.min(p - 1, 14), f = 392 * M.pow(2, (12 * ((i / 5) | 0) + PENTA[i % 5]) / 12); tone(f, .13, { type: 'square', g: .07, lp: 2800 }); tone(f * 2, .08, { g: .05 }); break; }
      case 'crack': tone(300, .07, { type: 'triangle', g: .12, to: 220 }); nz(.05, { f: 2400, g: .06, type: 'bandpass' }); break;
      case 'metal': tone(1760, .22, { g: .05 }); tone(2637, .16, { g: .035 }); tone(880, .05, { type: 'triangle', g: .06 }); break;
      case 'paddle': tone(240, .09, { to: 150, g: .16 }); break;
      case 'wall': tone(620, .03, { type: 'triangle', g: .04 }); break;
      case 'launch': tone(420, .09, { to: 840, g: .09 }); break;
      case 'power': [0, 4, 7, 12].forEach((s, i) => tone(523 * M.pow(2, s / 12), .14, { type: 'triangle', g: .09, at: i * .055 })); break;
      case 'laser': tone(1500, .07, { type: 'sawtooth', to: 420, g: .025, lp: 3500 }); break;
      case 'blast': nz(.35, { f: 1600, to: 120, g: .3 }); tone(110, .3, { to: 40, g: .2 }); break;
      case 'lose': tone(440, .55, { type: 'triangle', to: 110, g: .14 }); tone(220, .5, { type: 'square', to: 70, g: .04, lp: 900, at: .05 }); break;
      case 'clear': [0, 4, 7, 12, 16, 19, 24].forEach((s, i) => tone(392 * M.pow(2, s / 12), .28, { type: 'triangle', g: .08, at: i * .07 })); break;
      case 'over': [7, 3, 0, -5].forEach((s, i) => tone(330 * M.pow(2, s / 12), .4, { type: 'triangle', g: .1, at: i * .16 })); break;
    }
  }
  function paintSound() { sndBtn.innerHTML = A.on ? SV.on : SV.off; sndBtn.setAttribute('aria-pressed', A.on ? 'true' : 'false'); }
  function toggleSound() { A.on = !A.on; kit.save('sound', A.on); au(); paintSound(); }
  paintSound();

  /* ---------------------------------------------------------------- level */
  function loadLevel(n) {
    grid.fill(0); orig.fill(0); kind.fill(0); flash.fill(0); remain = 0; eqN = 0;
    LV[n - 1][1].split('|').forEach((row, r) => {
      const full = row.length === 6 ? row + row.split('').reverse().join('') : row;
      for (let c = 0; c < COLS && c < full.length; c++) {
        const ch = full[c], i = r * COLS + c; let v = 0, k = 0;
        if (ch >= '1' && ch <= '3') v = +ch; else if (ch === 'M') v = 9; else if (ch === '*') { v = 1; k = 1; } else if (ch === 'X') { v = 1; k = 2; }
        grid[i] = v; orig[i] = v; kind[i] = k; if (v && v !== 9) remain++;
      }
    });
    const hue = (n * 47 + 210) % 360;
    bgGrad = g.createLinearGradient(0, 0, 0, H); bgGrad.addColorStop(0, `hsl(${hue},48%,15%)`); bgGrad.addColorStop(1, `hsl(${(hue + 50) % 360},55%,5%)`);
    base = 290 + (n - 1) * 9;
    caps.forEach(c => { c.on = false; }); bolts.forEach(b => { b.on = false; });
  }
  function serve() {
    balls.forEach(b => { b.on = false; });
    const b = balls[0]; b.on = true; b.stuck = true; b.off = 0; b.st = demo() ? .7 : Infinity; b.tn = 0; b.x = paddle.x; b.y = PY - BR - 1;
    speed = base; combo = 0; stall = 0; serveT = 0;
    TK.forEach(k => { T[k] = 0; });
  }
  function banner(a, b2, d) { bannerA = a; bannerB = b2; bannerT = d; }

  /* ---------------------------------------------------------------- effects */
  function burst(x, y, c, n, sp) {
    if (calm()) n = (n / 2) | 0;
    for (let k = 0; k < n; k++) {
      const a = M.random() * 6.283, v = (.3 + M.random()) * (sp || 150);
      px[pi] = x; py[pi] = y; pvx[pi] = M.cos(a) * v; pvy[pi] = M.sin(a) * v - 60; pm[pi] = pl[pi] = .45 + M.random() * .45; pc[pi] = c;
      pi = (pi + 1) % PN;
    }
  }
  function pop(x, y, s, c, big) {
    let p = pops[0]; for (const q of pops) { if (!q.on) { p = q; break; } if (q.t > p.t) p = q; }
    p.on = true; p.x = M.max(OX + 34, M.min(W - OX - 34, x)); p.y = M.max(TOP + 16, y); p.t = 0; p.s = s; p.c = c; p.big = !!big;
  }
  function shake(v) { if (!calm()) shakeT = M.max(shakeT, v); }
  function addScore(v) { if (!demo()) score += v; }

  /* ---------------------------------------------------------------- bricks */
  const cx0 = i => OX + (i % COLS + .5) * BW, cy0 = i => OY + (((i / COLS) | 0) + .5) * BH;
  const colorIdx = i => kind[i] === 2 ? 7 : (((i / COLS) | 0) + lvl) % 7;
  function hitBrick(i) {
    const v = grid[i]; if (!v) return;
    flash[i] = .14;
    if (v === 9) { snd('metal'); return; }
    if (v > 1) { grid[i] = v - 1; snd('crack'); burst(cx0(i), cy0(i), PALL[colorIdx(i)], 4, 90); addScore(5); return; }
    destroyBrick(i);
  }
  function destroyBrick(i) {
    if (!grid[i] || grid[i] === 9) return;
    const x = cx0(i), y = cy0(i), k = kind[i], ci = colorIdx(i);
    grid[i] = 0; remain--; combo++;
    const mult = M.min(8, 1 + ((combo - 1) / 4 | 0)), pts = (orig[i] * 10 + (k ? 20 : 0)) * mult;
    addScore(pts);
    if (!demo()) pop(x, y - 4, mult > 1 ? `+${pts} x${mult}` : `+${pts}`, mult > 1 ? '#ffd23f' : '#ffffff', mult > 3);
    burst(x, y, PAL[ci], 10); burst(x, y, PALL[ci], 4, 80);
    snd('brick', combo);
    if (!demo() && (k === 1 || M.random() < .12)) dropCap(x, y);
    if (k === 2) {
      snd('blast'); shake(.28); burst(x, y, '#ffd23f', 18, 260);
      const r = (i / COLS) | 0, c = i % COLS;
      for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) {
        const rr = r + dr, cc = c + dc; if ((!dr && !dc) || rr < 0 || rr >= ROWS || cc < 0 || cc >= COLS) continue;
        const j = rr * COLS + cc; if (grid[j] && grid[j] !== 9 && eqN < EQ) { eqI[eqN] = j; eqT[eqN] = .09; eqN++; }
      }
    }
  }
  function dropCap(x, y) {
    const c = caps.find(q => !q.on); if (!c) return;
    let r = M.random() * PWT, p = PW[0]; for (const q of PW) { if ((r -= q.w) <= 0) { p = q; break; } }
    if (p.k === 'life' && lives >= 6) p = PW[0];
    c.on = true; c.x = x; c.y = y; c.p = p; c.t = 0;
  }
  function brickAt(x, y) {
    const c0 = M.max(0, M.floor((x - BR - OX) / BW)), c1 = M.min(COLS - 1, M.floor((x + BR - OX) / BW));
    const r0 = M.max(0, M.floor((y - BR - OY) / BH)), r1 = M.min(ROWS - 1, M.floor((y + BR - OY) / BH));
    let best = -1, bd = 1e9;
    for (let r = r0; r <= r1; r++) for (let c = c0; c <= c1; c++) {
      const i = r * COLS + c; if (!grid[i]) continue;
      const d = (cx0(i) - x) ** 2 + (cy0(i) - y) ** 2; if (d < bd) { bd = d; best = i; }
    }
    return best;
  }

  /* ---------------------------------------------------------------- balls */
  function fix(b) {
    const l = M.hypot(b.dx, b.dy) || 1; b.dx /= l; b.dy /= l;
    if (M.abs(b.dy) < .3) { b.dy = (b.dy < 0 ? -1 : 1) * .3; b.dx = (b.dx < 0 ? -1 : 1) * M.sqrt(1 - .09); }
  }
  function launch(b) {
    if (!b.stuck) return;
    b.stuck = false; const a = M.max(-1, M.min(1, b.off / (paddle.w / 2))) * .55 + (M.random() - .5) * .25;
    b.dx = M.sin(a); b.dy = -M.cos(a); b.y = PY - BR - 1; snd('launch');
  }
  function launchAll() { let any = false; balls.forEach(b => { if (b.on && b.stuck) { launch(b); any = true; } }); return any; }
  function paddleHit(b) {
    const rel = M.max(-1, M.min(1, (b.x - paddle.x) / (paddle.w / 2))), a = rel * 1.05;
    b.dx = M.sin(a); b.dy = -M.cos(a); b.y = PY - BR; combo = 0; stall = 0; squash = .12;
    speed = M.min(base * 1.4, speed + 4);
    snd('paddle'); burst(b.x, PY, '#cfe6ff', 3, 70);
    if (T.sticky > 0 && !demo()) { b.stuck = true; b.off = b.x - paddle.x; b.st = 2.5; }
  }
  function moveBall(b, dt) {
    const dist = speed * sf * dt, n = M.max(1, M.ceil(dist / 4)), st = dist / n;
    for (let s = 0; s < n && b.on && !b.stuck; s++) {
      b.x += b.dx * st;
      if (b.x < OX + BR) { b.x = OX + BR; b.dx = M.abs(b.dx); snd('wall'); } else if (b.x > W - OX - BR) { b.x = W - OX - BR; b.dx = -M.abs(b.dx); snd('wall'); }
      let i = brickAt(b.x, b.y);
      if (i >= 0) { b.x -= b.dx * st; b.dx = -b.dx; if (grid[i] === 9) b.dy += (M.random() - .5) * .08; fix(b); hitBrick(i); }
      b.y += b.dy * st;
      if (b.y < TOP + BR) { b.y = TOP + BR; b.dy = M.abs(b.dy); snd('wall'); }
      i = brickAt(b.x, b.y);
      if (i >= 0) { b.y -= b.dy * st; b.dy = -b.dy; if (grid[i] === 9) b.dx += (M.random() - .5) * .08; fix(b); hitBrick(i); }
      if (b.dy > 0 && b.y + BR >= PY && b.y + BR <= PY + PH + 8 && b.x >= paddle.x - paddle.w / 2 - BR && b.x <= paddle.x + paddle.w / 2 + BR) paddleHit(b);
      if (b.y - BR > H) {
        if (demo()) { b.y = H - BR; b.dy = -M.abs(b.dy); }
        else { b.on = false; burst(b.x, H - 6, '#ffffff', 8, 120); if (!balls.some(q => q.on)) lifeLost(b.x); }
      }
    }
  }
  function split() {
    const src = balls.filter(b => b.on);
    src.forEach(b => { if (b.stuck) launch(b); });
    for (const b of src) for (const da of [-.42, .42]) {
      const nb = balls.find(q => !q.on); if (!nb) return;
      const a = M.atan2(b.dx, -b.dy) + da;
      nb.on = true; nb.stuck = false; nb.x = b.x; nb.y = b.y; nb.dx = M.sin(a); nb.dy = -M.cos(a); nb.tn = 0; fix(nb);
    }
  }
  function apply(p, x) {
    snd('power'); kit.sfx(null, 'light'); addScore(50);
    pop(x, PY - 22, p.n + '!', p.c, true);
    if (p.k === 'multi') split();
    else if (p.k === 'life') lives = M.min(6, lives + 1);
    else { T[p.k] = DUR[p.k]; if (p.k === 'laser') laserCD = 0; }
  }

  /* ---------------------------------------------------------------- game flow */
  function lifeLost(x) {
    lives--; snd('lose'); kit.sfx(null, 'error'); shake(.4); burst(x, H - 10, '#ff5d73', 22, 220);
    caps.forEach(c => { c.on = false; }); bolts.forEach(b => { b.on = false; });
    if (lives <= 0) return gameOver();
    serve(); banner(lives === 1 ? 'Last ball!' : 'Ball lost', `${lives} left`, 1.4);
  }
  function startGame(n) {
    au(); card(null); startBest = kit.hi.get(); lvl = n; score = 0; lives = 3; paddle.x = paddle.target = W / 2;
    loadLevel(n); serve(); state = 'play'; banner('Level ' + n, LV[n - 1][0], 1.8); loop.start();
  }
  function levelClear() {
    state = 'clear'; clearT = 2.4;
    const bonus = 200 + lvl * 50 + lives * 50; score += bonus;
    balls.forEach(b => { if (b.on) burst(b.x, b.y, '#ffffff', 10, 160); b.on = false; });
    caps.forEach(c => { c.on = false; }); bolts.forEach(b => { b.on = false; }); TK.forEach(k => { T[k] = 0; }); combo = 0;
    cleared |= 1 << (lvl - 1); kit.save('cleared', cleared);
    if (lvl < NL && lvl + 1 > unlocked) { unlocked = lvl + 1; kit.save('unlocked', unlocked); }
    kit.hi.set(score);
    snd('clear'); kit.sfx(null, 'success');
    banner('Level clear!', `Bonus +${bonus}`, 2.4);
    for (let k = 0; k < 5; k++) burst(60 + k * 75, 260 + (k % 2) * 40, PAL[k], 16, 220);
  }
  function nextLevel() {
    if (lvl >= NL) return win();
    lvl++; loadLevel(lvl); serve(); state = 'play'; banner('Level ' + lvl, LV[lvl - 1][0], 1.8);
  }
  function endCard(title, extraText) {
    kit.hi.set(score); const rec = score > startBest, best = kit.hi.get();
    card2(title, `Level ${lvl} · Score ${score}${rec && score ? ' · New best!' : ` · Best ${best}`}${extraText || ''}`,
      [state === 'won' ? 'Play again' : 'Try again', () => startGame(state === 'won' ? 1 : lvl)], ['Levels', () => title_()]);
  }
  function gameOver() { state = 'over'; overT = 1.2; snd('over'); endCard('Game over', lvl > 1 ? ' · Progress saved' : ''); }
  function win() { state = 'won'; overT = 3; snd('clear'); endCard('All 20 walls cleared!', ' · You beat Brick Breaker'); for (let k = 0; k < 8; k++) burst(30 + k * 52, 200 + (k % 3) * 60, PAL[k], 18, 260); }
  function title_() {
    card(null); state = 'title'; lvl = 1 + ((M.random() * M.min(unlocked, 6)) | 0); loadLevel(lvl); serve(); banner('', '', 0);
    const grid5 = h('div', { class: 'bb-lvls' });
    for (let n = 1; n <= NL; n++) {
      const open = n <= unlocked;
      grid5.append(h('button', { type: 'button', class: (cleared >> (n - 1) & 1 ? 'done' : '') + (n === unlocked ? ' cur' : ''), disabled: !open, title: open ? `Level ${n}: ${LV[n - 1][0]}` : 'Locked', 'aria-label': open ? `Level ${n}, ${LV[n - 1][0]}` : `Level ${n}, locked`, onclick: e => { e.stopPropagation(); startGame(n); } }, String(n)));
    }
    const help = h('p', { class: 'bb-help' }, kit.phone ? 'Drag anywhere to move the paddle, tap to launch. Catch the falling capsules for power-ups.' : 'Move with the mouse or the arrow keys. Click or press Space to launch. Catch the falling capsules for power-ups.');
    card2('Brick Breaker', null, [`Play level ${unlocked}`, () => startGame(unlocked)], null, h('div', {}, help, grid5));
    loop.start();
  }
  function card(o) { if (ov) ov.remove(); ov = o ? kit.overlay(fill, o) : null; }
  /* a card whose primary and secondary buttons sit side by side */
  function card2(title, txt, pri, sec, top) {
    const b1 = h('button', { class: 'st-btn st-btn-pri', type: 'button', onclick: e => { e.stopPropagation(); pri[1](); } }, pri[0]);
    const b2 = sec ? h('button', { class: 'st-btn', type: 'button', onclick: e => { e.stopPropagation(); sec[1](); } }, sec[0]) : null;
    card({ title, text: txt, extra: h('div', { class: 'bb-ex' }, top || null, h('div', { class: 'bb-row' }, b1, b2)) });
  }
  function pause() {
    if (state !== 'play' && state !== 'clear') return;
    prev = state; state = 'paused'; kl = kr = 0; drag = null; pauseBtn.textContent = 'Resume';
    card2('Paused', `Level ${lvl} · ${LV[lvl - 1][0]} · Score ${score}`, ['Resume', resume], ['Levels', () => { pauseBtn.textContent = 'Pause'; kit.hi.set(score); title_(); }]);
    draw();
  }
  function resume() { if (state !== 'paused') return; card(null); state = prev; pauseBtn.textContent = 'Pause'; au(); loop.start(); }

  /* ---------------------------------------------------------------- update */
  function update(dt) {
    t += dt; A.budget = 4;
    if (shakeT > 0) shakeT = M.max(0, shakeT - dt);
    if (bannerT > 0) bannerT -= dt;
    if (squash > 0) squash -= dt;
    for (let i = 0; i < N; i++) if (flash[i] > 0) flash[i] -= dt;
    for (let i = 0; i < PN; i++) if (pl[i] > 0) { pl[i] -= dt; pvy[i] += 520 * dt; px[i] += pvx[i] * dt; py[i] += pvy[i] * dt; }
    for (const p of pops) if (p.on) { p.t += dt; p.y -= 34 * dt; if (p.t > (p.big ? 1.2 : .7)) p.on = false; }
    if (state === 'over' || state === 'won') { overT -= dt; if (overT <= 0) { draw(); loop.stop(); } return; }
    if (state === 'clear') { clearT -= dt; if (clearT <= 0) nextLevel(); return; }
    if (state !== 'play' && state !== 'title') return;
    for (const k of TK) if (T[k] > 0) T[k] = M.max(0, T[k] - dt);
    paddle.w += ((T.wide > 0 ? PW1 : PW0) - paddle.w) * M.min(1, dt * 10);
    sf += ((T.slow > 0 ? .62 : 1) - sf) * M.min(1, dt * 4);
    // paddle
    if (demo()) {
      let tb = null; for (const b of balls) if (b.on && (!tb || (b.dy > 0 && b.y > tb.y))) tb = b;
      if (tb) paddle.target = tb.x + M.sin(t * 1.3) * paddle.w * .32;
    } else if (kl || kr) paddle.target += (kr - kl) * 640 * dt;
    const half = paddle.w / 2;
    paddle.target = M.max(OX + half, M.min(W - OX - half, paddle.target));
    paddle.x += (paddle.target - paddle.x) * M.min(1, dt * (demo() ? 9 : 28));
    // balls
    serveT += dt; stall += dt;
    if (stall > 20) { stall = 14; balls.forEach(b => { if (b.on && !b.stuck) { b.dx += (M.random() - .5) * .4; fix(b); } }); }
    for (const b of balls) {
      if (!b.on) continue;
      if (b.stuck) {
        b.x = paddle.x + M.max(-half + 4, M.min(half - 4, b.off)); b.y = PY - BR - 1;
        if (b.st !== Infinity) { b.st -= dt; if (b.st <= 0) launch(b); }
      } else moveBall(b, dt);
      if (b.on) { b.ti = (b.ti + 2) % 12; b.tr[b.ti] = b.x; b.tr[b.ti + 1] = b.y; if (b.tn < 6) b.tn++; }
    }
    // capsules
    for (const c of caps) {
      if (!c.on) continue;
      c.y += 125 * dt; c.t += dt;
      if (c.y + 7 >= PY && c.y - 7 <= PY + PH && M.abs(c.x - paddle.x) <= half + 15) { c.on = false; apply(c.p, c.x); burst(c.x, PY, c.p.c, 12, 160); }
      else if (c.y > H + 12) c.on = false;
    }
    // laser
    if (T.laser > 0 && !demo()) {
      laserCD -= dt;
      if (laserCD <= 0) {
        laserCD = .3; let shot = 0;
        for (const s of [-1, 1]) { const b = bolts.find(q => !q.on); if (b) { b.on = true; b.x = paddle.x + s * (half - 7); b.y = PY - 4; shot++; } }
        if (shot) snd('laser');
      }
    }
    for (const b of bolts) {
      if (!b.on) continue;
      b.y -= 720 * dt;
      if (b.y < TOP) { b.on = false; continue; }
      const c = M.floor((b.x - OX) / BW), r = M.floor((b.y - OY) / BH);
      if (r >= 0 && r < ROWS && c >= 0 && c < COLS && grid[r * COLS + c]) { hitBrick(r * COLS + c); b.on = false; burst(b.x, b.y, '#ffd8a8', 3, 80); }
    }
    // chain blasts
    for (let k = 0; k < eqN; k++) {
      eqT[k] -= dt;
      if (eqT[k] <= 0) { const i = eqI[k]; eqN--; eqI[k] = eqI[eqN]; eqT[k] = eqT[eqN]; k--; destroyBrick(i); }
    }
    if (remain <= 0) { if (demo()) { loadLevel(lvl); serve(); } else levelClear(); }
  }

  /* ---------------------------------------------------------------- drawing */
  function rr(x, y, w, hh, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + hh, r); g.arcTo(x + w, y + hh, x, y + hh, r); g.arcTo(x, y + hh, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
  function text(s, x, y, size, c, wt, al) { g.font = `${wt || 800} ${size}px system-ui, -apple-system, "Segoe UI", Roboto, sans-serif`; g.textAlign = al || 'center'; g.fillStyle = c; g.fillText(s, x, y); }
  function drawBricks() {
    const still = calm();
    for (let i = 0; i < N; i++) {
      const v = grid[i]; if (!v) continue;
      const c = i % COLS, r = (i / COLS) | 0, x = OX + c * BW + 1, y = OY + r * BH + 1, w = BW - 2, hh = BH - 2;
      if (v === 9) {
        g.fillStyle = '#7e889c'; g.fillRect(x, y, w, hh); g.fillStyle = '#d4dae5'; g.fillRect(x, y, w, 3); g.fillStyle = '#4c5466'; g.fillRect(x, y + hh - 3, w, 3);
        g.fillStyle = '#eef2f8'; g.fillRect(x + 3, y + 7, 2, 2); g.fillRect(x + w - 5, y + 7, 2, 2);
      } else {
        const ci = colorIdx(i);
        if (kind[i] === 2) { g.fillStyle = '#33181a'; g.fillRect(x, y, w, hh); g.fillStyle = '#6b2f24'; g.fillRect(x, y, w, 3); g.fillStyle = '#1a0a0b'; g.fillRect(x, y + hh - 3, w, 3); g.fillStyle = '#ff7a2a'; g.fillRect(x + 2, y + 6, 5, 4); g.fillRect(x + w - 7, y + 6, 5, 4); }
        else { g.fillStyle = PAL[ci]; g.fillRect(x, y, w, hh); g.fillStyle = PALL[ci]; g.fillRect(x, y, w, 4); g.fillStyle = PALD[ci]; g.fillRect(x, y + hh - 4, w, 4); }
        const o = orig[i];
        if (o > 1) {
          g.fillStyle = 'rgba(0,0,0,.22)'; g.fillRect(x + 3, y + 5, w - 6, hh - 9);
          g.fillStyle = '#fff'; for (let p = 0; p < v - 1; p++) g.fillRect(x + w / 2 - (v - 1) * 3 + p * 6 + 1, y + 7, 3, 3);
          if (v < o) { g.strokeStyle = 'rgba(20,10,30,.7)'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(x + 6, y + 2); g.lineTo(x + 11, y + 8); g.lineTo(x + 8, y + hh - 2); if (o - v > 1) { g.moveTo(x + w - 5, y + 2); g.lineTo(x + w - 12, y + 9); g.lineTo(x + w - 9, y + hh - 1); } g.stroke(); }
        }
        if (kind[i] === 1) { // prize: a gold gem
          const s = 4.5 + (still ? 0 : M.sin(t * 5 + i) * .8), mx = x + w / 2, my = y + hh / 2;
          g.fillStyle = '#fff7c2'; g.beginPath(); g.moveTo(mx, my - s); g.lineTo(mx + s, my); g.lineTo(mx, my + s); g.lineTo(mx - s, my); g.closePath(); g.fill();
          g.strokeStyle = '#a86b00'; g.lineWidth = 1; g.stroke();
        } else if (kind[i] === 2) { // blast: a fused core
          const mx = x + w / 2, my = y + hh / 2;
          g.fillStyle = '#ff5a1f'; g.beginPath(); g.arc(mx, my, 5.5, 0, 6.283); g.fill();
          g.fillStyle = still || (t * 3 + i * .37) % 2 < 1 ? '#fff3a0' : '#ffd23f'; g.beginPath(); g.arc(mx, my, 2.8, 0, 6.283); g.fill();
        }
      }
      if (flash[i] > 0 && !still) { g.fillStyle = `rgba(255,255,255,${M.min(.8, flash[i] * 6)})`; g.fillRect(x, y, w, hh); }
    }
  }
  function drawPaddle() {
    const w = paddle.w, x = paddle.x - w / 2, y = PY + (squash > 0 && !calm() ? 2 : 0);
    g.fillStyle = 'rgba(0,0,0,.35)'; rr(x + 2, y + 5, w, PH, 6); g.fill();
    g.fillStyle = '#e8eefa'; rr(x, y, w, PH, 6); g.fill();
    g.fillStyle = '#ffffff'; g.fillRect(x + 6, y + 1, w - 12, 3);
    g.fillStyle = '#8f9bb5'; g.fillRect(x + 6, y + PH - 3, w - 12, 2);
    const ec = T.laser > 0 ? '#ff9f43' : '#c2410c';
    g.fillStyle = ec; rr(x, y, 14, PH, 6); g.fill(); rr(x + w - 14, y, 14, PH, 6); g.fill();
    if (T.laser > 0) { g.fillStyle = '#ffd8a8'; g.fillRect(x + 5, y - 6, 4, 7); g.fillRect(x + w - 9, y - 6, 4, 7); }
    if (T.sticky > 0) { g.fillStyle = '#d66bff'; g.fillRect(x + 14, y - 1, w - 28, 3); }
  }
  function drawBalls() {
    for (const b of balls) {
      if (!b.on) continue;
      if (!b.stuck && b.tn > 1) {
        for (let k = 1; k < b.tn; k++) {
          const j = (b.ti - k * 2 + 12) % 12, a = (1 - k / b.tn) * .35;
          g.fillStyle = sf < .9 ? `rgba(62,232,168,${a})` : `rgba(160,210,255,${a})`;
          g.beginPath(); g.arc(b.tr[j], b.tr[j + 1], BR * (1 - k * .1), 0, 6.283); g.fill();
        }
      }
      g.fillStyle = 'rgba(255,255,255,.14)'; g.beginPath(); g.arc(b.x, b.y, BR + 4, 0, 6.283); g.fill();
      g.fillStyle = '#ffffff'; g.beginPath(); g.arc(b.x, b.y, BR, 0, 6.283); g.fill();
      g.fillStyle = '#bcd4ff'; g.beginPath(); g.arc(b.x + 1.5, b.y + 1.5, BR * .45, 0, 6.283); g.fill();
    }
  }
  function draw() {
    if (!bgGrad) return;
    g.save();
    if (shakeT > 0 && !calm()) { const m = shakeT * 14; g.translate((M.random() - .5) * m, (M.random() - .5) * m); }
    g.fillStyle = bgGrad; g.fillRect(-12, -12, W + 24, H + 24);
    g.strokeStyle = 'rgba(255,255,255,.035)'; g.lineWidth = 1; g.stroke(gridPath);
    // frame
    g.fillStyle = '#20253a'; g.fillRect(0, 0, OX, H); g.fillRect(W - OX, 0, OX, H); g.fillRect(0, 0, W, TOP);
    g.fillStyle = '#3a4262'; g.fillRect(OX - 2, TOP, 2, H); g.fillRect(W - OX, TOP, 2, H); g.fillRect(OX, TOP - 2, W - 2 * OX, 2);
    drawBricks();
    // capsules
    for (const c of caps) {
      if (!c.on) continue;
      const s = calm() ? 1 : 1 + M.sin(c.t * 9) * .06;
      g.save(); g.translate(c.x, c.y); g.scale(s, s);
      g.fillStyle = c.p.c; rr(-15, -7, 30, 14, 7); g.fill();
      g.fillStyle = 'rgba(255,255,255,.45)'; g.fillRect(-10, -6, 20, 3);
      g.restore();
      text(c.p.l, c.x, c.y + 4.5, 12, '#1a1030', 900);
    }
    // bolts
    g.fillStyle = '#ffd8a8';
    for (const b of bolts) if (b.on) { g.fillRect(b.x - 1.5, b.y - 9, 3, 12); }
    if (state !== 'over' && state !== 'won') drawPaddle();
    drawBalls();
    // particles
    for (let i = 0; i < PN; i++) { if (pl[i] <= 0) continue; g.globalAlpha = pl[i] / pm[i]; g.fillStyle = pc[i]; g.fillRect(px[i] - 1.5, py[i] - 1.5, 3, 3); }
    g.globalAlpha = 1;
    // pops
    for (const p of pops) {
      if (!p.on) continue;
      g.globalAlpha = M.max(0, 1 - p.t / (p.big ? 1.2 : .7));
      text(p.s, p.x, p.y, p.big ? 15 : 11, p.c, 800);
    }
    g.globalAlpha = 1;
    g.restore();
    if (demo()) return;
    // HUD inside the field: lives and power timers
    for (let k = 0; k < lives; k++) { g.fillStyle = '#e8eefa'; rr(OX + 8 + k * 24, H - 22, 18, 6, 3); g.fill(); g.fillStyle = '#c2410c'; g.fillRect(OX + 8 + k * 24, H - 22, 4, 6); g.fillRect(OX + 22 + k * 24, H - 22, 4, 6); }
    let tx = W - OX - 8;
    for (const k of TK) {
      if (T[k] <= 0) continue;
      const p = PWBY[k], f = T[k] / DUR[k];
      tx -= 46;
      g.fillStyle = 'rgba(255,255,255,.12)'; g.fillRect(tx, H - 22, 42, 6);
      g.fillStyle = p.c; g.fillRect(tx, H - 22, 42 * f, 6);
      text(p.l, tx + 21, H - 27, 10, p.c, 900);
    }
    if (combo >= 5 && state === 'play') text(`Combo x${M.min(8, 1 + ((combo - 1) / 4 | 0))}`, OX + 8, H - 32, 12, '#ffd23f', 800, 'left');
    // serve prompt
    if (state === 'play' && balls.some(b => b.on && b.stuck && b.st === Infinity) && bannerT <= 0) {
      g.globalAlpha = calm() ? .9 : .55 + .35 * M.sin(t * 4);
      text(kit.phone ? 'Tap to launch' : 'Click or press Space to launch', W / 2, PY - 40, 15, '#ffffff', 700);
      g.globalAlpha = 1;
    }
    if (bannerT > 0 && bannerA) {
      const a = M.min(1, bannerT * 3, (bannerT > 1.6 ? 1 : 1));
      g.globalAlpha = a;
      g.fillStyle = 'rgba(6,8,20,.55)'; g.fillRect(0, 352, W, 74);
      text(bannerA, W / 2, 390, 30, '#ffffff', 900);
      text(bannerB, W / 2, 413, 14, '#ffd23f', 700);
      g.globalAlpha = 1;
    }
  }
  function hud() {
    if (score !== shown) { shown = score; scEl.textContent = String(score); }
    if (lvl !== shownL && !demo()) { shownL = lvl; lvEl.textContent = String(lvl); }
    const b = M.max(kit.hi.get(), demo() ? 0 : score);
    if (b !== shownB) { shownB = b; biEl.textContent = String(b); }
  }
  const loop = kit.loop(dt => { update(M.min(dt, 34) / 1000); draw(); hud(); });

  /* ---------------------------------------------------------------- input */
  function tap() { if (state === 'play') launchAll(); }
  fill.addEventListener('pointerdown', e => {
    if (e.target.closest && e.target.closest('.st-ov')) return;
    au(); e.preventDefault();
    const p = S.pt(e);
    if (e.pointerType === 'mouse') { if (e.button !== 0) return; paddle.target = p.x; tap(); return; }
    drag = { id: e.pointerId, x0: p.x, p0: paddle.target, moved: 0, t0: performance.now() };
    try { fill.setPointerCapture(e.pointerId); } catch (_) { /* fine */ }
  });
  fill.addEventListener('pointermove', e => {
    if (state !== 'play' && state !== 'clear') return;
    const p = S.pt(e);
    if (e.pointerType === 'mouse') { if (!(e.target.closest && e.target.closest('.st-ov'))) paddle.target = p.x; return; }
    if (!drag || drag.id !== e.pointerId) return;
    const d = p.x - drag.x0; drag.moved = M.max(drag.moved, M.abs(d));
    paddle.target = drag.p0 + d * 1.2;
  });
  const up = e => {
    if (!drag || drag.id !== e.pointerId) return;
    if (e.type === 'pointerup' && drag.moved < 12 && performance.now() - drag.t0 < 450) tap();
    drag = null;
  };
  fill.addEventListener('pointerup', up); fill.addEventListener('pointercancel', up);
  fill.addEventListener('contextmenu', e => e.preventDefault());
  kit.keys(e => {
    const k = e.key.toLowerCase();
    if (k === 'arrowleft' || k === 'a') { kl = 1; return true; }
    if (k === 'arrowright' || k === 'd') { kr = 1; return true; }
    if (k === ' ' || k === 'arrowup' || k === 'w' || k === 'enter') {
      au();
      if (state === 'play') tap(); else if (state === 'paused') resume(); else if (state === 'title' || state === 'over' || state === 'won') { const b = ov && ov.querySelector('.st-btn-pri'); if (b) b.click(); }
      return true;
    }
    if (k === 'p' || k === 'escape') { if (state === 'play' || state === 'clear') pause(); else if (state === 'paused') resume(); return true; }
    if (k === 'm') { toggleSound(); return true; }
  });
  const keyUp = e => { const k = e.key.toLowerCase(); if (k === 'arrowleft' || k === 'a') kl = 0; if (k === 'arrowright' || k === 'd') kr = 0; };
  document.addEventListener('keyup', keyUp);
  kit.on('pause', () => { kl = kr = 0; drag = null; pause(); });
  kit.on('destroy', () => { document.removeEventListener('keyup', keyUp); loop.stop(); if (A.c) { A.c.close().catch(() => {}); A.c = null; } });

  title_();
  draw();
};
