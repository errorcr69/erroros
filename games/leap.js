/* Leap Quest for the ErrorOS Store: a side-scrolling platformer.
   Tamo the fox runs and leaps through six levels in two worlds to bring the Sun Shards home.
   Arrows / A D run, Space / Up / W jump (hold for higher), P or Esc pauses. Phones get on-screen buttons. */
(window.ErrorOSStoreApps = window.ErrorOSStoreApps || {}).leap = (root, kit) => {
  'use strict';
  const { h } = kit;
  const TS = 32, ROWS = 18, STEP = 1 / 120, TAU = Math.PI * 2;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const RM = !!kit.reduced();

  /* ---------- levels: one string per row, 18 rows. legend:
     # ground  B block  = one-way plank  ^ spikes  x crumbling block  L lava  o coin  G sun shard
     S spring  C checkpoint  F goal flag  P start  T sign  H heart
     w mossbug (walks)  k thornback (spiky, do not bop)  h hopling (hops)  f glowmoth (flies)
     M / m platform that slides right 4 tiles (m starts at the other end)  N / n platform that rises 4 tiles */
  const MAPS = [
    ['.134',
     '.134',
     '.134',
     '.134',
     '.134',
     '.134',
     '.134',
     '.42G.91',
     '.41===.90',
     '.82G.51',
     '.81BBB.18G.31',
     '.25ooo.13ooo.19ooo.11ooo.6ooo.12===.20ooo.7',
     '.134',
     '.6ooo.15BBB.13===.7o.8=4..=4.7B5...B5.9===.5===.14B4.7',
     '.49o.o.82',
     '.P..T.8T.8T.4w.8T..S.8o...o.C.19w.7^^.5w.6T.20w.12F...',
     '#23..#35.7#31^10#26',
     '#23..#35.7#67'],
    ['.120',
     '.120',
     '.120',
     '.120',
     '.120',
     '.120',
     '.92G.27',
     '.91BBB.26',
     '.101G.18',
     '.70ooo.27===.17',
     '.60f.59',
     '.48ooo.18B4.47',
     '.25G.39BBB.44ooo.5',
     '.5ooo.15o6.18B5.8BBB.18ooo.5ooo.28',
     '.85N.34',
     '.P..T.7w.27C...h.7h.13w.36S..w..^^.5F...',
     '#19M.6m.8#49.7#29',
     '#19.16#49.7#29'],
    ['.112',
     '.112',
     '.112',
     '.112',
     '.112',
     '.112',
     '.30ooo.7G.21oGo.47',
     '.29=5.5===.70',
     '.61B5.46',
     '.112',
     '.24=4.6===.75',
     '.78f.33',
     '.42=4.36G.29',
     '.4ooo.12=4.56o.5o.18ooo.5',
     '.48===.61',
     '.P.6h.16f.28C...S.7h.29w.10F.4',
     '#34^19#22M.6m.6#23',
     '#75.14#23'],
    ['#16.62#20.18',
     '#16.62#20.18',
     '#16.62#20.18',
     '#16.62#20.18',
     '#16.62#20.18',
     '#16.62#20.18',
     '#6.5#5.54G.7#20.18',
     '.69BBB.44',
     '.116',
     '.116',
     '.82f.7f.25',
     '.43ooo.48G.21',
     '.6ooo.15oGo.58o5.26',
     '.43BBB.47BBB.7ooo.10',
     '.65N.50',
     '.P..T.33C.T...k.6h.28^^.6^^.5H.5w.5k.4F...',
     '#19x14#27..BB.7#45',
     '#19L14#27L11#45'],
    ['.120',
     '.120',
     '.120',
     '.120',
     '.120',
     '.120',
     '.52G.67',
     '.51xxx.66',
     '.59G.60',
     '.58===.30G.28',
     '.23oo.22xxx.70',
     '.68f.51',
     '.120',
     '.4ooo.16BB.18xxx.21ooo.14N.5n.5N.11ooo.9',
     '.23BB.95',
     '.P.7h.13BB.13C.20S.5k...h.5k.4C.23w...h.7F...',
     '#16M.6BBm.8#49.18#19',
     '#16L7BBL9#49L18#19'],
    ['#14.67#22.22',
     '#14.67#22.22',
     '#14.67#22.22',
     '#14.67#22.22',
     '#14.67#22.22',
     '#14.67#22.22',
     '#14.67#22.6G.15',
     '#14.67#22.22',
     '#14.94===.14',
     '#14.32ooo.76',
     '#14.6f.7f.96',
     '#14.31=4.19f.22ooo.20B11',
     '.5ooo.117',
     '.23G.16=4.31G.10ooo..BBB..ooo.26',
     '.125',
     '.P.6k.27C.5^8..h.28C..h.5k.5h...H.4S.10k.6F.',
     '#16x4..x4..x4..#24M.6m.6M.6#46',
     '#16L18#24L21#46']].map(m => m.map(r => r.replace(/(\D)(\d+)/g, (_, c, n) => c.repeat(+n))));
  const LV = [
    { n: 'Meadow Path', w: 0, signs: ['Run with the arrow keys or A and D', 'Jump with Space, Up or W. Hold it to jump higher', 'Jump on bugs to bop them', 'Springs send you sky high', 'Spikes hurt. Use the planks to cross'] },
    { n: 'Bramble Bridges', w: 0, signs: ['Ride the sliding platforms across the gap'] },
    { n: 'Treetop Climb', w: 0, signs: [] },
    { n: 'Glow Caves', w: 1, signs: ['Cracked blocks crumble under you. Keep moving', 'Thornbacks are spiky. Jump over them, never on them'] },
    { n: 'Magma Run', w: 1, signs: [] },
    { n: 'Ember Summit', w: 1, signs: [] },
  ];
  const WORLDS = ['Sunny Meadow', 'Ember Hollow'];
  const TOUCH_SIGNS = { 'Run with the arrow keys or A and D': 'Run with the arrow buttons', 'Jump with Space, Up or W. Hold it to jump higher': 'Tap the jump button. Hold it to jump higher' };

  /* ---------- style ---------- */
  if (!document.getElementById('lq-css')) document.head.append(h('style', { id: 'lq-css' }, `
.st-app.lq { background: #0f1b2d; color: #fff; }
.lq .st-fill { background: #0f1b2d; }
.lq.lq-port .st-fill { place-items: start center; }
.lq-ui { position: absolute; inset: 0; pointer-events: none; z-index: 5; }
.lq-pause { position: absolute; top: 8px; right: 8px; width: 40px; height: 40px; border-radius: 12px; border: 1px solid rgba(255,255,255,.35); background: rgba(10,20,40,.45); color: #fff; display: none; place-items: center; cursor: pointer; pointer-events: auto; padding: 0; }
.lq-pause svg { width: 18px; height: 18px; fill: currentColor; }
.lq.lq-on .lq-pause { display: grid; }
.lq-ctl { display: none; }
.lq.lq-touch.lq-on .lq-ctl { display: block; }
.lq-pad { position: absolute; left: 12px; bottom: 14px; width: 172px; height: 84px; pointer-events: auto; touch-action: none; display: flex; gap: 12px; }
.lq-k, .lq-jump { display: grid; place-items: center; border-radius: 24px; background: rgba(255,255,255,.16); border: 2px solid rgba(255,255,255,.38); color: #fff; box-shadow: 0 4px 14px rgba(0,0,0,.25); }
.lq-k { flex: 1; } .lq-k svg, .lq-jump svg { width: 34px; height: 34px; fill: none; stroke: currentColor; stroke-width: 3.2; stroke-linecap: round; stroke-linejoin: round; }
.lq-k.on, .lq-jump.on { background: rgba(255,214,90,.5); border-color: #ffe08a; transform: scale(.95); }
.lq-jump { position: absolute; right: 14px; bottom: 14px; width: 92px; height: 92px; border-radius: 50%; pointer-events: auto; touch-action: none; }
.lq-port .lq-pad { left: 16px; bottom: 26px; width: 200px; height: 100px; }
.lq-port .lq-jump { right: 20px; bottom: 26px; width: 108px; height: 108px; }
.st-ov-card.lq-card { max-width: 480px; width: min(480px, 100%); max-height: 100%; overflow: auto; }
.lq-card .lq-sub { margin: -4px 0 2px; color: #555; font-size: 13px; }
.lq-help { margin: 0; padding: 8px 12px; border-radius: 10px; background: #f1f4f8; color: #334; font-size: 12.5px; text-align: left; line-height: 1.5; }
.lq-row { display: flex; gap: 8px; flex-wrap: wrap; justify-content: center; }
.lq-w { width: 100%; font-size: 12px; font-weight: 800; letter-spacing: .06em; text-transform: uppercase; color: #2f9e44; margin-top: 4px; }
.lq-w.w1 { color: #c2410c; }
.lq-lv { width: 128px; min-height: 78px; display: grid; gap: 2px; justify-items: center; align-content: center; border-radius: 14px; border: 2px solid #d6dde6; background: #fff; color: #1d1d1f; font: inherit; cursor: pointer; padding: 6px; }
.lq-lv:not(:disabled):hover { border-color: #2f9e44; }
.lq-lv.w1:not(:disabled):hover { border-color: #e2683c; }
.lq-lv b { font-size: 15px !important; }
.lq-lv small { font-size: 11.5px; color: #556; }
.lq-lv:disabled { opacity: .5; cursor: default; background: #f1f3f6; }
.lq-st { display: inline-flex; gap: 3px; }
.lq-st i { width: 13px; height: 13px; background: #d3d9e2; clip-path: polygon(50% 0, 100% 50%, 50% 100%, 0 50%); }
.lq-st i.on { background: #ffb81c; }
.lq-st.lq-big i { width: 30px; height: 30px; }
.lq-res { font-size: 13.5px; color: #445; font-variant-numeric: tabular-nums; }
.lq-res em { font-style: normal; color: #2f9e44; font-weight: 800; }
.st-phone .lq-lv { width: 104px; }
`));
  root.classList.add('lq');

  /* ---------- DOM ---------- */
  const fill = h('div', { class: 'st-fill' });
  const svg = d => `<svg viewBox="0 0 40 40" aria-hidden="true"><path d="${d}"/></svg>`;
  const kL = h('div', { class: 'lq-k', html: svg('M24 10 L13 20 L24 30') }), kR = h('div', { class: 'lq-k', html: svg('M16 10 L27 20 L16 30') });
  const pad = h('div', { class: 'lq-pad', 'aria-label': 'Move left or right' }, kL, kR);
  const jb = h('div', { class: 'lq-jump', 'aria-label': 'Jump', html: svg('M20 30 V12 M11 19 L20 10 L29 19') });
  const pauseBtn = h('button', { class: 'lq-pause', type: 'button', 'aria-label': 'Pause', html: '<svg viewBox="0 0 20 20"><rect x="4" y="3" width="4.2" height="14" rx="1.4"/><rect x="11.8" y="3" width="4.2" height="14" rx="1.4"/></svg>', onclick: e => { e.stopPropagation(); pause(); } });
  const ui = h('div', { class: 'lq-ui' }, pauseBtn, h('div', { class: 'lq-ctl' }, pad, jb));
  root.append(fill); fill.append(ui);
  const S = kit.stage(fill, 860, 448, () => draw());
  const g = S.g; kit.shotFrom(S.cv);
  let W = 860, H = 448;
  let touch = !!kit.phone || (window.matchMedia && matchMedia('(pointer: coarse)').matches);
  root.classList.toggle('lq-touch', touch);

  /* ---------- save data ---------- */
  const prog = Object.assign({ un: 1, gm: [0, 0, 0, 0, 0, 0], bt: [0, 0, 0, 0, 0, 0], cn: [0, 0, 0, 0, 0, 0] }, kit.load('prog', {}) || {});
  const bits = m => (m & 1) + (m >> 1 & 1) + (m >> 2 & 1);
  const totalStars = () => prog.gm.reduce((a, m) => a + bits(m), 0);
  const saveProg = () => { kit.save('prog', prog); kit.hi.set(totalStars()); };

  /* ---------- audio: tiny synthesised blips that follow the OS sound settings ---------- */
  let AC = null, master = null, noiseB = null;
  function audioOn() {
    if (AC) { if (AC.state === 'suspended') AC.resume().catch(() => {}); return; }
    const C = window.AudioContext || window.webkitAudioContext; if (!C) return;
    try {
      AC = new C(); master = AC.createGain(); master.connect(AC.destination);
      noiseB = AC.createBuffer(1, AC.sampleRate * .4 | 0, AC.sampleRate); const d = noiseB.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    } catch (_) { AC = null; }
  }
  function lvl() {
    if (!AC || AC.state !== 'running') return 0;
    const X = window.ErrorOSSfx; if (X && X.enabled === false) return 0;
    if (document.body.classList.contains('muted')) return 0;
    return .2 * clamp(+kit.store.get('vol', 60) || 0, 0, 100) / 100;
  }
  function tone(f0, f1, dur, type, gain, at = 0) {
    const L = lvl() * gain; if (!L) return;
    try {
      const t = AC.currentTime + at, o = AC.createOscillator(), gn = AC.createGain();
      o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dur);
      gn.gain.setValueAtTime(0.0001, AC.currentTime); gn.gain.setValueAtTime(L, t); gn.gain.exponentialRampToValueAtTime(.0001, t + dur);
      o.connect(gn); gn.connect(master); o.start(t); o.stop(t + dur + .03);
    } catch (_) { /* stay silent */ }
  }
  function noise(dur, f, gain) {
    const L = lvl() * gain; if (!L) return;
    try {
      const t = AC.currentTime, src = AC.createBufferSource(), fl = AC.createBiquadFilter(), gn = AC.createGain();
      src.buffer = noiseB; fl.type = 'lowpass'; fl.frequency.setValueAtTime(f, t); fl.frequency.exponentialRampToValueAtTime(80, t + dur);
      gn.gain.setValueAtTime(L, t); gn.gain.exponentialRampToValueAtTime(.0001, t + dur);
      src.connect(fl); fl.connect(gn); gn.connect(master); src.start(t); src.stop(t + dur + .03);
    } catch (_) { /* stay silent */ }
  }
  const arp = (notes, gap, type, gain, dur) => notes.forEach((f, i) => tone(f, f * 1.005, dur || .16, type, gain, i * gap));
  let lastCoin = 0, coinPitch = 0;
  const SND = {
    jump: () => tone(330, 720, .13, 'square', .22),
    coin: () => { const n = performance.now(); coinPitch = n - lastCoin < 400 ? Math.min(coinPitch + 1, 6) : 0; lastCoin = n; const f = 988 * Math.pow(1.06, coinPitch); tone(f, f, .05, 'square', .16); tone(f * 1.5, f * 1.5, .12, 'square', .14, .05); },
    gem: () => arp([784, 988, 1175, 1568], .07, 'triangle', .5, .22),
    stomp: () => { noise(.12, 1600, .7); tone(260, 90, .14, 'square', .3); },
    spring: () => tone(180, 980, .28, 'sine', .55),
    hurt: () => { tone(420, 110, .3, 'sawtooth', .3); noise(.15, 900, .4); },
    fall: () => tone(600, 80, .6, 'triangle', .5),
    check: () => arp([523, 659, 784, 1047], .08, 'triangle', .45),
    heart: () => arp([660, 880], .08, 'sine', .55),
    bump: () => tone(140, 90, .07, 'square', .25),
    crumble: () => noise(.25, 700, .5),
    clear: () => arp([523, 659, 784, 1047, 784, 1047, 1319], .11, 'square', .2, .2),
    over: () => arp([392, 330, 262, 196], .16, 'triangle', .5, .3),
    land: () => noise(.05, 500, .25),
  };
  const snd = n => SND[n]();

  /* ---------- level state ---------- */
  let L = 0, MW = 0, grid = null, shake = null, LW = 0, LH = ROWS * TS;
  let ents = [], plats = [], springs = [], checks = [], gems = [], signs = [], hearts = [], flag = null, crumbles = [];
  let coinTotal = 0, coins = 0, gemMask = 0, runT = 0, hp = 3, spawn = { x: 0, y: 0 };
  let state = 'menu', T = 0, acc = 0, banner = 0, stateT = 0, camX = 0, camY = 0, camLook = 0, quake = 0, hurtFlash = 0;
  const CODE = { '#': 1, B: 2, '=': 3, '^': 4, x: 5, L: 6, o: 7 };
  const solid = (tx, ty) => { if (tx < 0 || tx >= MW) return true; if (ty < 0 || ty >= ROWS) return false; const t = grid[ty * MW + tx]; return t === 1 || t === 2 || t === 5; };
  const tileAt = (tx, ty) => (tx < 0 || tx >= MW || ty < 0 || ty >= ROWS) ? 0 : grid[ty * MW + tx];
  const p = { x: 0, y: 0, w: 20, h: 26, vx: 0, vy: 0, ground: false, coy: 0, buf: 0, face: 1, inv: 0, run: 0, sq: 1, plat: null, boost: false, air: 0 };

  function loadLevel(i) {
    L = i; const map = MAPS[i]; MW = map[0].length; LW = MW * TS;
    grid = new Uint8Array(MW * ROWS); shake = new Uint8Array(MW * ROWS);
    ents = []; plats = []; springs = []; checks = []; gems = []; signs = []; hearts = []; crumbles = []; flag = null; coinTotal = 0;
    let si = 0, gi = 0;
    for (let y = 0; y < ROWS; y++) for (let x = 0; x < MW; x++) {
      const c = map[y][x], X = x * TS, Y = y * TS;
      if (CODE[c]) { grid[y * MW + x] = CODE[c]; if (c === 'o') coinTotal++; continue; }
      switch (c) {
        case 'P': spawn = { x: X + 6, y: Y + TS - p.h }; break;
        case 'w': case 'k': ents.push({ t: c, x: X + 3, y: Y + 12, w: 26, h: 20, vx: c === 'k' ? -55 : -45, vy: 0, dead: 0, a: Math.random() * 9 }); break;
        case 'h': ents.push({ t: c, x: X + 4, y: Y + 10, w: 24, h: 22, vx: 0, vy: 0, dead: 0, a: 0, wait: .6 + Math.random() * .6, gr: true }); break;
        case 'f': ents.push({ t: c, x: X + 4, y: Y + 6, w: 24, h: 20, x0: X + 4, y0: Y + 6, vx: 0, vy: 0, dead: 0, a: Math.random() * 6 }); break;
        case 'M': case 'm': plats.push({ v: 0, x0: X, y0: Y, x: X, y: Y, w: 96, h: 14, ph: c === 'm' ? Math.PI : 0, dx: 0, dy: 0 }); break;
        case 'N': case 'n': plats.push({ v: 1, x0: X, y0: Y, x: X, y: Y, w: 96, h: 14, ph: c === 'n' ? Math.PI : 0, dx: 0, dy: 0 }); break;
        case 'S': springs.push({ x: X, y: Y, t: 0 }); break;
        case 'C': checks.push({ x: X, y: Y, on: false, t: 0 }); break;
        case 'F': flag = { x: X, y: Y, up: 0 }; break;
        case 'G': gems.push({ x: X + 16, y: Y + 16, i: gi++, got: false }); break;
        case 'T': signs.push({ x: X, y: Y, txt: (LV[i].signs[si++] || '') }); break;
        case 'H': hearts.push({ x: X + 16, y: Y + 16, got: false }); break;
      }
    }
    signs.forEach(s => { if (touch && TOUCH_SIGNS[s.txt]) s.txt = TOUCH_SIGNS[s.txt]; });
    coins = 0; gemMask = 0; runT = 0; hp = 3; T = 0; acc = 0;
    P.reset(spawn.x, spawn.y); p.face = 1;
    platUpdate(0);
    camX = clamp(p.x - W * .35, 0, Math.max(0, LW - W)); camY = clamp(p.y - H * .55, 0, Math.max(0, LH - H)); camLook = 0;
    clearParts(); bgDirty = true; tileScale = 0;
  }
  const P = { reset(x, y) { p.x = x; p.y = y; p.vx = 0; p.vy = 0; p.ground = false; p.coy = 0; p.buf = 0; p.inv = 0; p.plat = null; p.sq = 1; p.air = 0; } };

  /* ---------- particles (fixed pool) ---------- */
  const PN = 180, PS = Array.from({ length: PN }, () => ({ l: 0, x: 0, y: 0, vx: 0, vy: 0, m: 1, c: '', s: 2, g: 0 }));
  let pi = 0;
  function part(x, y, vx, vy, life, size, c, grav) { const q = PS[pi]; pi = (pi + 1) % PN; q.x = x; q.y = y; q.vx = vx; q.vy = vy; q.l = q.m = life; q.s = size; q.c = c; q.g = grav || 0; }
  function burst(x, y, n, c, sp, grav, size) { if (RM) n = Math.ceil(n * .5); for (let i = 0; i < n; i++) { const a = Math.random() * TAU, v = sp * (.35 + Math.random() * .65); part(x, y, Math.cos(a) * v, Math.sin(a) * v - (grav ? sp * .4 : 0), .35 + Math.random() * .4, size || 3, c, grav); } }
  function clearParts() { for (const q of PS) q.l = 0; }
  const POPS = Array.from({ length: 8 }, () => ({ l: 0, x: 0, y: 0, s: '' })); let popI = 0;
  function pop(x, y, s) { const o = POPS[popI]; popI = (popI + 1) % POPS.length; o.x = x; o.y = y; o.s = s; o.l = .8; }

  /* ---------- input ---------- */
  const key = { l: false, r: false, j: false }, tch = { l: false, r: false, j: false };
  const jumpDown = () => { if (state === 'play') p.buf = .13; };
  kit.keys(e => {
    audioOn();
    const k = e.key.toLowerCase();
    if (k === 'arrowleft' || k === 'a') { key.l = true; return true; }
    if (k === 'arrowright' || k === 'd') { key.r = true; return true; }
    if (k === ' ' || k === 'arrowup' || k === 'w' || k === 'z' || k === 'k') {
      if (state !== 'play' && ov) { if (!e.repeat) primary(); return true; }
      if (!e.repeat && !key.j) jumpDown(); key.j = true; return true;
    }
    if (k === 'enter') { if (ov && !e.repeat) primary(); return true; }
    if (k === 'p' || k === 'escape') { if (state === 'play') pause(); else if (state === 'paused') resume(); return true; }
    if (k === 'arrowdown' || k === 's') return true;
  });
  const ku = e => {
    const k = e.key.toLowerCase();
    if (k === 'arrowleft' || k === 'a') key.l = false;
    if (k === 'arrowright' || k === 'd') key.r = false;
    if (k === ' ' || k === 'arrowup' || k === 'w' || k === 'z' || k === 'k') key.j = false;
  };
  document.addEventListener('keyup', ku);
  const releaseAll = () => { key.l = key.r = key.j = false; tch.l = tch.r = tch.j = false; padIds.clear(); jumpIds.clear(); kL.classList.remove('on'); kR.classList.remove('on'); jb.classList.remove('on'); };
  function primary() { const b = ov && ov.querySelector('.st-btn-pri'); if (b) b.click(); }
  // touch: the pad follows each finger so a thumb can slide from left to right
  const padIds = new Map(), jumpIds = new Set();
  function padSync() {
    let l = false, r = false; const rc = pad.getBoundingClientRect();
    padIds.forEach(x => { if (x < rc.left + rc.width / 2) l = true; else r = true; });
    tch.l = l; tch.r = r; kL.classList.toggle('on', l); kR.classList.toggle('on', r);
  }
  const usedTouch = e => { if (e.pointerType === 'touch' && !touch) { touch = true; root.classList.add('lq-touch'); } };
  pad.addEventListener('pointerdown', e => { e.preventDefault(); audioOn(); usedTouch(e); try { pad.setPointerCapture(e.pointerId); } catch (_) {} padIds.set(e.pointerId, e.clientX); padSync(); });
  pad.addEventListener('pointermove', e => { if (padIds.has(e.pointerId)) { padIds.set(e.pointerId, e.clientX); padSync(); } });
  const padUp = e => { if (padIds.delete(e.pointerId)) padSync(); };
  pad.addEventListener('pointerup', padUp); pad.addEventListener('pointercancel', padUp); pad.addEventListener('lostpointercapture', padUp);
  jb.addEventListener('pointerdown', e => { e.preventDefault(); audioOn(); usedTouch(e); try { jb.setPointerCapture(e.pointerId); } catch (_) {} if (!jumpIds.size) jumpDown(); jumpIds.add(e.pointerId); tch.j = true; jb.classList.add('on'); });
  const jUp = e => { if (jumpIds.delete(e.pointerId) && !jumpIds.size) { tch.j = false; jb.classList.remove('on'); } };
  jb.addEventListener('pointerup', jUp); jb.addEventListener('pointercancel', jUp); jb.addEventListener('lostpointercapture', jUp);
  ['contextmenu', 'selectstart'].forEach(n => { pad.addEventListener(n, e => e.preventDefault()); jb.addEventListener(n, e => e.preventDefault()); });
  fill.addEventListener('pointerdown', e => { usedTouch(e); audioOn(); });

  /* ---------- physics ---------- */
  function platUpdate(dt) {
    for (const q of plats) {
      const per = q.v ? 3.6 : 4.2, u = (1 - Math.cos(T * TAU / per + q.ph)) / 2;
      const nx = q.v ? q.x0 : q.x0 + u * 128, ny = q.v ? q.y0 - u * 128 : q.y0;
      q.dx = dt ? nx - q.x : 0; q.dy = dt ? ny - q.y : 0; q.x = nx; q.y = ny;
    }
  }
  function moveX(e, dx) {
    e.x += dx;
    const y0 = Math.floor(e.y / TS), y1 = Math.floor((e.y + e.h - .01) / TS);
    if (dx > 0) { const tx = Math.floor((e.x + e.w - .01) / TS); for (let ty = y0; ty <= y1; ty++) if (solid(tx, ty)) { e.x = tx * TS - e.w; return true; } }
    else if (dx < 0) { const tx = Math.floor(e.x / TS); for (let ty = y0; ty <= y1; ty++) if (solid(tx, ty)) { e.x = (tx + 1) * TS; return true; } }
    return false;
  }
  // returns 1 landed, -1 bonked, 0 nothing
  function moveY(e, dy, oneWay) {
    const pb = e.y + e.h; e.y += dy;
    const x0 = Math.floor(e.x / TS), x1 = Math.floor((e.x + e.w - .01) / TS);
    if (dy > 0) {
      const ty = Math.floor((e.y + e.h - .01) / TS);
      for (let tx = x0; tx <= x1; tx++) if (solid(tx, ty) || (oneWay && tileAt(tx, ty) === 3 && pb <= ty * TS + .5)) { e.y = ty * TS - e.h; return 1; }
    } else if (dy < 0) {
      const ty = Math.floor(e.y / TS);
      for (let tx = x0; tx <= x1; tx++) if (solid(tx, ty)) { e.y = (ty + 1) * TS; return -1; }
    }
    return 0;
  }
  const hit = (a, x, y, w, hh) => a.x < x + w && a.x + a.w > x && a.y < y + hh && a.y + a.h > y;

  function step(dt) {
    T += dt; runT += dt;
    platUpdate(dt);
    // carried by a platform
    if (p.plat) { moveX(p, p.plat.dx); p.y += p.plat.dy; }
    const L_ = key.l || tch.l, R_ = key.r || tch.r, J = key.j || tch.j;
    const dir = (R_ ? 1 : 0) - (L_ ? 1 : 0);
    if (dir) {
      const a = (p.ground ? 2600 : 1650) * (dir * p.vx < 0 ? 1.9 : 1);
      p.vx = clamp(p.vx + dir * a * dt, -250, 250); p.face = dir;
    } else { const d = (p.ground ? 2500 : 700) * dt; p.vx = Math.abs(p.vx) <= d ? 0 : p.vx - Math.sign(p.vx) * d; }
    if (p.ground) p.coy = .1; else p.coy -= dt;
    p.buf -= dt;
    if (p.buf > 0 && p.coy > 0) {
      p.vy = -720; p.boost = false; p.buf = 0; p.coy = 0; p.ground = false; p.plat = null; p.sq = 1.25; snd('jump');
      for (let i = 0; i < 5; i++) part(p.x + 10, p.y + p.h, (Math.random() - .5) * 120, -Math.random() * 40, .3, 3, '#ffffffaa');
    }
    if (p.vy >= 0) p.boost = false;
    const G = p.vy < 0 && !J && !p.boost ? 4600 : 2100;
    p.vy = Math.min(p.vy + G * dt, 820);
    moveX(p, p.vx * dt);
    const wasAir = !p.ground, vyBefore = p.vy;
    const pb = p.y + p.h;
    const r = moveY(p, p.vy * dt, true);
    p.ground = false; p.plat = null;
    if (r === 1) { p.ground = true; p.vy = 0; }
    else if (r === -1) { p.vy = 40; snd('bump'); }
    if (p.vy >= 0) for (const q of plats) {
      if (p.x + p.w > q.x + 2 && p.x < q.x + q.w - 2 && pb <= q.y - Math.min(0, q.dy) + 1 && p.y + p.h >= q.y) { p.y = q.y - p.h; p.vy = 0; p.ground = true; p.plat = q; break; }
    }
    if (p.ground && wasAir) {
      if (vyBefore > 380) { p.sq = .72; snd('land'); for (let i = 0; i < 6; i++) part(p.x + 10 + (i - 2.5) * 4, p.y + p.h, (i - 2.5) * 30, -20 - Math.random() * 30, .35, 3, L >= 3 ? '#8a6f9e' : '#d9c7a0'); }
      p.air = 0;
    }
    if (!p.ground) p.air += dt;
    p.sq += (1 - p.sq) * Math.min(1, dt * 14);
    p.run += Math.abs(p.vx) * dt;
    if (p.inv > 0) p.inv -= dt;
    // crumbling blocks under the feet
    if (p.ground && !p.plat) {
      const ty = Math.floor((p.y + p.h + 1) / TS), x0 = Math.floor(p.x / TS), x1 = Math.floor((p.x + p.w - .01) / TS);
      for (let tx = x0; tx <= x1; tx++) { const i = ty * MW + tx; if (tileAt(tx, ty) === 5 && !shake[i] && crumbles.length < 64) { shake[i] = 1; crumbles.push({ i, t: .42, st: 0 }); } }
    }
    for (let k = crumbles.length - 1; k >= 0; k--) {
      const c = crumbles[k]; c.t -= dt;
      if (c.t > 0) continue;
      const cx = (c.i % MW) * TS, cy = Math.floor(c.i / MW) * TS;
      if (!c.st) { grid[c.i] = 0; shake[c.i] = 0; c.st = 1; c.t = 3.2; snd('crumble'); for (let n = 0; n < 7; n++) part(cx + 4 + Math.random() * 24, cy + Math.random() * 24, (Math.random() - .5) * 60, Math.random() * 60, .7, 5, L >= 3 ? '#7a5a6a' : '#c9a27a', 900); }
      else if (hit(p, cx, cy, TS, TS)) c.t = .4;
      else { grid[c.i] = 5; crumbles.splice(k, 1); }
    }
    // pickups: coins in the grid
    {
      const x0 = Math.floor(p.x / TS), x1 = Math.floor((p.x + p.w) / TS), y0 = Math.floor(p.y / TS), y1 = Math.floor((p.y + p.h) / TS);
      for (let ty = y0; ty <= y1; ty++) for (let tx = x0; tx <= x1; tx++) if (tileAt(tx, ty) === 7) {
        const cx = tx * TS + 16, cy = ty * TS + 16;
        if (Math.abs(p.x + 10 - cx) < 20 && Math.abs(p.y + 13 - cy) < 23) { grid[ty * MW + tx] = 0; coins++; snd('coin'); burst(cx, cy, 6, '#ffe066', 120); }
      }
    }
    for (const q of gems) if (!q.got && Math.abs(p.x + 10 - q.x) < 22 && Math.abs(p.y + 13 - q.y) < 26) { q.got = true; gemMask |= 1 << q.i; snd('gem'); burst(q.x, q.y, 18, '#7ef9ff', 200); burst(q.x, q.y, 8, '#ffd23f', 140); pop(q.x, q.y - 20, 'Sun Shard!'); kit.sfx(null, 'light'); }
    for (const q of hearts) if (!q.got && Math.abs(p.x + 10 - q.x) < 22 && Math.abs(p.y + 13 - q.y) < 24) { if (hp < 3) { q.got = true; hp++; snd('heart'); burst(q.x, q.y, 10, '#ff5d7a', 140); pop(q.x, q.y - 18, '+1'); } }
    for (const c of checks) if (!c.on && hit(p, c.x + 4, c.y - 32, 24, 64)) {
      c.on = true; c.t = 0; spawn = { x: c.x + 6, y: c.y + TS - p.h }; hp = 3; snd('check'); burst(c.x + 16, c.y - 22, 14, '#ffd23f', 160); pop(c.x + 16, c.y - 44, 'Checkpoint');
    }
    for (const s of springs) {
      if (s.t > 0) s.t -= dt;
      if (p.vy >= 0 && hit(p, s.x + 6, s.y + 14, 20, 18) && (pb <= s.y + 22 || p.ground)) {
        p.y = s.y + 14 - p.h; p.vy = J ? -1180 : -1080; p.boost = true; p.ground = false; p.coy = 0; p.buf = 0; s.t = .3; p.sq = 1.35; snd('spring'); kit.sfx(null, 'light');
      }
    }
    // hazards
    {
      const x0 = Math.floor(p.x / TS), x1 = Math.floor((p.x + p.w - .01) / TS), y0 = Math.floor(p.y / TS), y1 = Math.floor((p.y + p.h - .01) / TS);
      for (let ty = y0; ty <= y1; ty++) for (let tx = x0; tx <= x1; tx++) {
        const t = tileAt(tx, ty);
        if (t === 4 && hit(p, tx * TS + 5, ty * TS + 14, 22, 18)) { hurt(tx * TS + 16, true); }
        else if (t === 6 && hit(p, tx * TS, ty * TS + 10, TS, 22)) { return fallDeath(true); }
      }
    }
    if (p.y > LH + 40) return fallDeath(false);
    // enemies
    for (const e of ents) {
      if (e.dead) { e.dead += dt; continue; }
      e.a += dt;
      if (e.t === 'f') { e.x = e.x0 + Math.sin(e.a * 1.1) * 80; e.y = e.y0 + Math.sin(e.a * 2.6) * 12; e.vx = Math.cos(e.a * 1.1); }
      else if (e.t === 'h') {
        if (e.gr) { e.vx = 0; e.wait -= dt; if (e.wait <= 0) { const dx = p.x - e.x; e.dir = Math.abs(dx) < 300 ? Math.sign(dx) || 1 : (e.dir === 1 ? -1 : 1); e.vx = e.dir * 95; e.vy = -560; e.gr = false; } }
        e.vy = Math.min(e.vy + 2100 * dt, 820);
        if (moveX(e, e.vx * dt)) e.vx = -e.vx;
        if (moveY(e, e.vy * dt, true) === 1) { if (!e.gr) { e.gr = true; e.wait = .7 + Math.random() * .6; } e.vy = 0; }
        if (e.y > LH + 60) e.dead = 9;
      } else {
        e.vy = Math.min(e.vy + 2100 * dt, 820);
        const blocked = moveX(e, e.vx * dt);
        const land = moveY(e, e.vy * dt, true) === 1; if (land) e.vy = 0;
        const fx = e.vx > 0 ? e.x + e.w + 2 : e.x - 2, fy = e.y + e.h + 4;
        const ftx = Math.floor(fx / TS), fty = Math.floor(fy / TS), ft = tileAt(ftx, fty);
        if (blocked || (land && !solid(ftx, fty) && ft !== 3 && ft !== 4)) e.vx = -e.vx;
        if (e.y > LH + 60) e.dead = 9;
      }
      if (hit(p, e.x + 2, e.y + 2, e.w - 4, e.h - 2)) {
        if (e.t !== 'k' && p.vy > 60 && pb <= e.y + 12) {
          e.dead = .001; p.vy = J ? -760 : -500; p.boost = true; p.y = e.y - p.h; p.coy = 0; snd('stomp'); kit.sfx(null, 'light');
          burst(e.x + e.w / 2, e.y + e.h / 2, 10, e.t === 'f' ? '#ffe680' : e.t === 'h' ? '#7cc4ff' : '#9be36b', 170); pop(e.x + e.w / 2, e.y - 10, 'Bop!');
          if (!RM) quake = Math.max(quake, .12);
        } else hurt(e.x + e.w / 2, false);
      }
    }
    // goal
    if (flag && p.x + p.w > flag.x + 8 && p.x < flag.x + 26 && p.y + p.h > flag.y - 100) win();
  }
  function hurt(fromX, spike) {
    if (p.inv > 0 || state !== 'play') return;
    hp--; p.inv = 1.4; snd('hurt'); kit.sfx(null, 'error');
    p.vy = spike ? -620 : -420; p.vx = (p.x + 10 < fromX ? -1 : 1) * 230; p.ground = false; p.plat = null;
    if (!RM) { quake = .25; hurtFlash = .35; }
    if (hp <= 0) die();
  }
  function fallDeath(lava) {
    if (state !== 'play') return;
    hp--; snd(lava ? 'hurt' : 'fall'); kit.sfx(null, 'error');
    if (lava) burst(p.x + 10, p.y + p.h, 16, '#ffb347', 220, 600);
    die(lava);
  }
  function die(lava) {
    state = 'dying'; stateT = 0; p.vy = lava ? -700 : -560; p.vx = 0; p.inv = 0;
    if (!RM) quake = .3;
  }
  function respawn() {
    P.reset(spawn.x, spawn.y); p.inv = 1.2;
    crumbles.forEach(c => { grid[c.i] = 5; shake[c.i] = 0; }); crumbles.length = 0;
    camX = clamp(p.x - W * .35, 0, Math.max(0, LW - W)); camY = clamp(p.y - H * .55, 0, Math.max(0, LH - H)); camLook = 0;
    state = 'play';
  }
  function win() {
    state = 'clear'; stateT = 0; p.vx = 0; snd('clear'); kit.sfx(null, 'success');
    for (let i = 0; i < (RM ? 20 : 50); i++) part(flag.x + 16 + (Math.random() - .5) * 60, flag.y - 60, (Math.random() - .5) * 320, -200 - Math.random() * 260, 1.2 + Math.random() * .6, 4, ['#ff5d7a', '#ffd23f', '#5cdb7a', '#5bc0ff', '#c58bff'][i % 5], 600);
  }

  /* ---------- tile art (cached per scale) ---------- */
  const PAL = [
    { dirt: '#8a5a2b', dirt2: '#6f4520', speck: '#a8743d', top: '#5ccf4a', top2: '#38a33a', hi: '#9af07a', blk: '#d9a441', blkHi: '#f6d272', blkLo: '#a8761f', seam: '#8a5a12', plank: '#b87a3d', plankHi: '#dca066', spike: '#d6dde6', cr: '#c9a27a', crLine: '#7a5634' },
    { dirt: '#3a2f45', dirt2: '#2a2134', speck: '#4c3e5c', top: '#ff8a3d', top2: '#c2410c', hi: '#ffc27a', blk: '#4b3a63', blkHi: '#6e5a92', blkLo: '#2c2140', seam: '#ff7a2f', plank: '#6b4a3a', plankHi: '#8f6a52', spike: '#c9b8c4', cr: '#7a5a6a', crLine: '#ff9a4a' },
  ];
  let tiles = {}, tilesG = [], tileScale = 0, bgDirty = true;
  function mk(draw) { const n = Math.ceil(TS * tileScale), c = document.createElement('canvas'); c.width = c.height = n; const x = c.getContext('2d'); x.scale(n / TS, n / TS); draw(x); return c; }
  function rrect(x, X, Y, w, hh, r) { x.beginPath(); x.moveTo(X + r, Y); x.arcTo(X + w, Y, X + w, Y + hh, r); x.arcTo(X + w, Y + hh, X, Y + hh, r); x.arcTo(X, Y + hh, X, Y, r); x.arcTo(X, Y, X + w, Y, r); x.closePath(); }
  function buildTiles() {
    tileScale = S.k * Math.min(2, devicePixelRatio || 1); tiles = {};
    const c = PAL[LV[L].w];
    tilesG = [];
    for (let v = 0; v < 16; v++) tilesG[v] = mk(x => {
      x.fillStyle = c.dirt; x.fillRect(0, 0, 32, 32);
      x.fillStyle = c.dirt2; x.fillRect(0, 24, 32, 8);
      x.fillStyle = c.speck; [[5, 14, 3], [19, 9, 2], [25, 20, 3], [11, 26, 2], [27, 3, 2]].forEach(([a, b, s]) => { x.beginPath(); x.arc(a, b, s, 0, TAU); x.fill(); });
      if (v & 2) { x.fillStyle = 'rgba(0,0,0,.22)'; x.fillRect(0, 0, 3, 32); }
      if (v & 4) { x.fillStyle = 'rgba(0,0,0,.22)'; x.fillRect(29, 0, 3, 32); }
      if (v & 8) { x.fillStyle = 'rgba(0,0,0,.3)'; x.fillRect(0, 27, 32, 5); x.fillStyle = c.dirt2; x.beginPath(); x.moveTo(6, 32); x.lineTo(10, 38); x.lineTo(14, 32); x.moveTo(20, 32); x.lineTo(23, 36); x.lineTo(26, 32); x.fill(); }
      if (v & 1) {
        x.fillStyle = c.top2; x.fillRect(0, 0, 32, 10);
        x.beginPath(); for (let i = 0; i < 4; i++) { x.moveTo(i * 8 + 8, 10); x.arc(i * 8 + 4, 10, 4, 0, Math.PI); } x.fill();
        x.fillStyle = c.top; x.fillRect(0, 0, 32, 8);
        x.fillStyle = c.hi; x.fillRect(0, 0, 32, 3);
        if (v & 2) x.clearRect(0, 0, 2, 2);
        if (v & 4) x.clearRect(30, 0, 2, 2);
      }
    });
    tiles.b = mk(x => {
      x.fillStyle = c.blkLo; rrect(x, 0, 0, 32, 32, 4); x.fill();
      x.fillStyle = c.blk; rrect(x, 1, 1, 30, 28, 4); x.fill();
      x.fillStyle = c.blkHi; x.fillRect(4, 2, 24, 3);
      x.strokeStyle = c.seam; x.lineWidth = 1.5; x.beginPath(); x.moveTo(2, 15); x.lineTo(30, 15); x.moveTo(16, 2); x.lineTo(16, 15); x.moveTo(9, 15); x.lineTo(9, 29); x.moveTo(23, 15); x.lineTo(23, 29); x.stroke();
    });
    tiles.p = mk(x => {
      x.fillStyle = 'rgba(0,0,0,.25)'; x.fillRect(5, 10, 4, 8); x.fillRect(23, 10, 4, 8);
      x.fillStyle = c.plank; rrect(x, 0, 0, 32, 11, 3); x.fill();
      x.fillStyle = c.plankHi; x.fillRect(2, 1, 28, 3);
      x.fillStyle = 'rgba(0,0,0,.35)'; x.beginPath(); x.arc(5, 7, 1.3, 0, TAU); x.arc(27, 7, 1.3, 0, TAU); x.fill();
    });
    tiles.s = mk(x => {
      x.fillStyle = '#5d6673'; x.fillRect(1, 27, 30, 5);
      for (let i = 0; i < 3; i++) {
        const X = 2 + i * 10;
        x.fillStyle = c.spike; x.beginPath(); x.moveTo(X, 28); x.lineTo(X + 5, 12); x.lineTo(X + 10, 28); x.fill();
        x.fillStyle = 'rgba(0,0,0,.22)'; x.beginPath(); x.moveTo(X + 5, 12); x.lineTo(X + 10, 28); x.lineTo(X + 5, 28); x.fill();
      }
    });
    tiles.c = mk(x => {
      x.fillStyle = c.cr; rrect(x, 0.5, 0.5, 31, 31, 3); x.fill();
      x.fillStyle = 'rgba(255,255,255,.22)'; x.fillRect(3, 2, 26, 3);
      x.fillStyle = 'rgba(0,0,0,.18)'; x.fillRect(2, 26, 28, 4);
      x.strokeStyle = c.crLine; x.lineWidth = 1.6; x.lineJoin = 'round'; x.beginPath(); x.moveTo(6, 4); x.lineTo(12, 13); x.lineTo(9, 20); x.lineTo(15, 28); x.moveTo(12, 13); x.lineTo(22, 15); x.lineTo(26, 8); x.moveTo(22, 15); x.lineTo(24, 26); x.stroke();
    });
    tiles.l = mk(x => {
      const gr = x.createLinearGradient(0, 0, 0, 32); gr.addColorStop(0, '#ff6a1f'); gr.addColorStop(1, '#b3151d'); x.fillStyle = gr; x.fillRect(0, 0, 32, 32);
      x.fillStyle = 'rgba(255,220,120,.45)'; x.beginPath(); x.arc(9, 12, 3, 0, TAU); x.arc(23, 22, 2, 0, TAU); x.fill();
    });
    bgDirty = true;
  }

  /* ---------- background ---------- */
  let skyG = null, lavaG = null;
  const CLOUDS = [[60, 60, 1], [330, 110, .8], [560, 50, 1.2], [820, 95, .9], [1090, 70, 1.1]];
  function buildBg() {
    const w = LV[L].w;
    skyG = g.createLinearGradient(0, 0, 0, H);
    if (!w) { skyG.addColorStop(0, '#4fb3ff'); skyG.addColorStop(.6, '#a6e0ff'); skyG.addColorStop(1, '#e8f8ff'); }
    else { skyG.addColorStop(0, '#120a1f'); skyG.addColorStop(.55, '#3a1530'); skyG.addColorStop(1, '#7a2a1a'); }
    lavaG = g.createLinearGradient(0, 0, 0, TS); lavaG.addColorStop(0, '#ffd166'); lavaG.addColorStop(.3, '#ff7a1f'); lavaG.addColorStop(1, '#ff6a1f');
    bgDirty = false;
  }
  function hills(par, base, amp, f1, f2, col, off) {
    const sx = camX * par, by = H - base + (LH - H - camY) * par * .5;
    g.fillStyle = col; g.beginPath(); g.moveTo(0, H);
    for (let x = 0; x <= W + 24; x += 24) { const wx = (x + sx) + off; g.lineTo(x, by - amp * (.55 + .3 * Math.sin(wx * f1) + .15 * Math.sin(wx * f2 + 1.7))); }
    g.lineTo(W, H); g.closePath(); g.fill();
  }
  function drawBg() {
    if (bgDirty || !skyG) buildBg();
    g.fillStyle = skyG; g.fillRect(0, 0, W, H);
    if (!LV[L].w) {
      g.fillStyle = 'rgba(255,245,200,.9)'; g.beginPath(); g.arc(W * .82, 70, 34, 0, TAU); g.fill();
      g.fillStyle = 'rgba(255,245,200,.25)'; g.beginPath(); g.arc(W * .82, 70, 50, 0, TAU); g.fill();
      g.fillStyle = 'rgba(255,255,255,.85)';
      for (const [cx, cy, s] of CLOUDS) {
        const x = ((cx - camX * .08 - T * 6) % (W + 300) + W + 300) % (W + 300) - 150;
        g.beginPath(); g.ellipse(x, cy, 40 * s, 14 * s, 0, 0, TAU); g.ellipse(x - 22 * s, cy + 4, 22 * s, 11 * s, 0, 0, TAU); g.ellipse(x + 18 * s, cy - 8 * s, 24 * s, 15 * s, 0, 0, TAU); g.fill();
      }
      hills(.15, 120, 110, .0062, .017, '#9bd7b0', 0);
      hills(.35, 60, 90, .009, .023, '#6cc489', 400);
      // trees on the near hills
      g.fillStyle = '#4fa86c';
      const sx = camX * .35, by = H - 60 + (LH - H - camY) * .35 * .5;
      for (let i = Math.floor(sx / 140); i < (sx + W) / 140 + 1; i++) {
        const wx = i * 140 + ((i * 53) % 70), x = wx - sx, yy = by - 90 * (.55 + .3 * Math.sin((wx + 400) * .009) + .15 * Math.sin((wx + 400) * .023 + 1.7));
        g.beginPath(); g.moveTo(x, yy - 34); g.lineTo(x + 13, yy + 4); g.lineTo(x - 13, yy + 4); g.fill();
      }
    } else {
      // far crystal spires and hanging rocks
      g.fillStyle = '#2a1430';
      const s1 = camX * .12;
      for (let i = Math.floor(s1 / 90) - 1; i < (s1 + W) / 90 + 1; i++) { const x = i * 90 - s1, hh = 40 + ((i * 37) % 50 + 50) % 50; g.beginPath(); g.moveTo(x, 0); g.lineTo(x + 45, 0); g.lineTo(x + 22, hh); g.fill(); }
      hills(.15, 110, 130, .0071, .019, '#2d1636', 0);
      g.fillStyle = 'rgba(255,120,60,.35)';
      for (let i = Math.floor(s1 / 160); i < (s1 + W) / 160 + 1; i++) { const x = i * 160 - s1 + 40, y = H - 150 + ((i * 29) % 40); g.beginPath(); g.moveTo(x, y); g.lineTo(x + 6, y - 22); g.lineTo(x + 12, y); g.fill(); }
      hills(.35, 50, 90, .011, .027, '#3e1c3a', 300);
      // drifting embers (computed, no allocation)
      g.fillStyle = 'rgba(255,170,80,.8)';
      for (let i = 0; i < 18; i++) { const x = ((i * 137 + T * (12 + i % 5 * 4) - camX * .25) % (W + 40) + W + 40) % (W + 40) - 20, y = H - ((T * (20 + i * 3) + i * 97) % (H + 40)); g.fillRect(x, y, 2, 2); }
    }
  }

  /* ---------- drawing ---------- */
  function drawTiles() {
    const x0 = Math.max(0, Math.floor(camX / TS)), x1 = Math.min(MW - 1, Math.floor((camX + W) / TS));
    const y0 = Math.max(0, Math.floor(camY / TS)), y1 = Math.min(ROWS - 1, Math.floor((camY + H) / TS));
    const coinA = Math.abs(Math.cos(T * 3.2));
    for (let ty = y0; ty <= y1; ty++) for (let tx = x0; tx <= x1; tx++) {
      const t = grid[ty * MW + tx]; if (!t) continue;
      const X = tx * TS, Y = ty * TS;
      if (t === 1) {
        const v = (solid(tx, ty - 1) || ty === 0 ? 0 : 1) | (solid(tx - 1, ty) ? 0 : 2) | (solid(tx + 1, ty) || tx === MW - 1 ? 0 : 4) | (ty < ROWS - 1 && !solid(tx, ty + 1) ? 8 : 0);
        g.drawImage(tilesG[v], X, Y, TS + .6, TS + .6);
      } else if (t === 2) g.drawImage(tiles.b, X, Y, TS, TS);
      else if (t === 3) g.drawImage(tiles.p, X, Y, TS, TS);
      else if (t === 4) g.drawImage(tiles.s, X, Y, TS, TS);
      else if (t === 5) { const s = shake[ty * MW + tx] && !RM ? Math.sin(T * 90) * 1.5 : 0; g.drawImage(tiles.c, X + s, Y, TS, TS); }
      else if (t === 6) {
        if (tileAt(tx, ty - 1) === 6) g.drawImage(tiles.l, X, Y, TS + .6, TS + .6);
        else {
          g.save(); g.translate(X, Y); g.fillStyle = lavaG; g.beginPath(); g.moveTo(-.6, 32);
          g.lineTo(-.6, 8 + Math.sin(T * 3 + tx * 3.2) * 3); for (let i = 1; i <= 3; i++) g.lineTo(i * 8, 8 + Math.sin(T * 3 + (tx * 4 + i) * .8) * 3);
          g.lineTo(32.6, 8 + Math.sin(T * 3 + (tx + 1) * 3.2) * 3); g.lineTo(32.6, 32); g.closePath(); g.fill(); g.restore();
        }
      } else if (t === 7) {
        const cx = X + 16, cy = Y + 16 + Math.sin(T * 3 + tx) * 2, rx = 9 * coinA + 1.5;
        g.fillStyle = '#c98a00'; g.beginPath(); g.ellipse(cx, cy, rx, 10, 0, 0, TAU); g.fill();
        g.fillStyle = '#ffd23f'; g.beginPath(); g.ellipse(cx, cy, Math.max(1, rx - 2), 8, 0, 0, TAU); g.fill();
        if (rx > 5) { g.fillStyle = '#fff3b0'; g.fillRect(cx - rx * .35, cy - 5, 2, 10); }
      }
    }
  }
  function gemShape(x, y, s, c1, c2) {
    g.fillStyle = c1; g.beginPath(); g.moveTo(x, y - s); g.lineTo(x + s * .8, y); g.lineTo(x, y + s); g.lineTo(x - s * .8, y); g.closePath(); g.fill();
    g.fillStyle = c2; g.beginPath(); g.moveTo(x, y - s); g.lineTo(x + s * .8, y); g.lineTo(x, y); g.closePath(); g.fill();
    g.fillStyle = 'rgba(255,255,255,.8)'; g.beginPath(); g.moveTo(x - s * .25, y - s * .45); g.lineTo(x - s * .05, y - s * .7); g.lineTo(x - s * .05, y - s * .2); g.closePath(); g.fill();
  }
  function heartShape(x, y, s, c) {
    g.fillStyle = c; g.beginPath(); g.moveTo(x, y + s * .9);
    g.bezierCurveTo(x - s * 1.4, y - s * .1, x - s * .6, y - s * 1.1, x, y - s * .35);
    g.bezierCurveTo(x + s * .6, y - s * 1.1, x + s * 1.4, y - s * .1, x, y + s * .9); g.fill();
  }
  function drawThings() {
    const vis = (x, w) => x + w > camX - 40 && x < camX + W + 40;
    for (const s of signs) if (vis(s.x, 32)) {
      g.fillStyle = '#7a4e25'; g.fillRect(s.x + 14, s.y + 12, 4, 20);
      g.fillStyle = '#c98f52'; rrect(g, s.x + 3, s.y + 2, 26, 15, 3); g.fill();
      g.fillStyle = '#7a4e25'; g.fillRect(s.x + 8, s.y + 7, 16, 2); g.fillRect(s.x + 8, s.y + 11, 11, 2);
    }
    for (const s of springs) if (vis(s.x, 32)) {
      const c = s.t > 0 ? 6 + Math.sin(s.t * 40) * 3 : 0, top = s.y + 14 + Math.max(0, c);
      g.strokeStyle = '#9aa6b5'; g.lineWidth = 3; g.beginPath();
      const n = 4, hh = s.y + 30 - top - 3;
      for (let i = 0; i <= n; i++) { const yy = s.y + 30 - i * hh / n; g.lineTo(s.x + (i % 2 ? 9 : 23), yy); }
      g.stroke();
      g.fillStyle = '#5d6673'; g.fillRect(s.x + 5, s.y + 29, 22, 3);
      g.fillStyle = '#ff4f5e'; rrect(g, s.x + 3, top - 5, 26, 7, 3); g.fill(); g.fillStyle = '#ff9aa2'; g.fillRect(s.x + 6, top - 4, 20, 2);
    }
    for (const c of checks) if (vis(c.x, 32)) {
      g.fillStyle = '#6b4a2b'; g.fillRect(c.x + 14, c.y - 30, 4, 62);
      g.fillStyle = '#4a3320'; g.fillRect(c.x + 8, c.y - 34, 16, 4);
      const lit = c.on;
      if (lit) { g.fillStyle = 'rgba(255,210,80,.25)'; g.beginPath(); g.arc(c.x + 16, c.y - 20, 20 + Math.sin(T * 5) * 2, 0, TAU); g.fill(); }
      g.fillStyle = lit ? '#ffd23f' : '#56606e'; rrect(g, c.x + 9, c.y - 30, 14, 18, 4); g.fill();
      g.fillStyle = lit ? '#fff4c0' : '#7c8796'; g.fillRect(c.x + 13, c.y - 26, 6, 10);
    }
    for (const q of hearts) if (!q.got && vis(q.x - 16, 32)) heartShape(q.x, q.y + Math.sin(T * 4) * 3, 10, '#ff4f6e');
    for (const q of gems) if (!q.got && vis(q.x - 16, 32)) {
      const y = q.y + Math.sin(T * 2.4 + q.i) * 4;
      g.fillStyle = 'rgba(255,240,150,.28)'; g.beginPath(); g.arc(q.x, y, 18 + Math.sin(T * 4) * 2, 0, TAU); g.fill();
      gemShape(q.x, y, 13, '#ffb81c', '#ffe27a');
    }
    if (flag && vis(flag.x - 20, 80)) {
      const fx = flag.x + 14, base = flag.y + 32, top = base - 128;
      g.fillStyle = '#e8edf3'; g.fillRect(fx, top, 5, 128); g.fillStyle = '#ffd23f'; g.beginPath(); g.arc(fx + 2.5, top, 6, 0, TAU); g.fill();
      g.fillStyle = '#7a8796'; g.fillRect(fx - 6, base - 6, 17, 6);
      const fy = top + 10 + (1 - flag.up) * 80, wv = Math.sin(T * 6) * 3;
      g.fillStyle = '#ff5d3a'; g.beginPath(); g.moveTo(fx + 5, fy); g.quadraticCurveTo(fx + 24, fy + wv, fx + 44, fy + 4 + wv); g.lineTo(fx + 44, fy + 26 + wv); g.quadraticCurveTo(fx + 24, fy + 22 + wv, fx + 5, fy + 26); g.fill();
      // a paw print on the banner
      g.fillStyle = '#fff3d6'; g.beginPath(); g.arc(fx + 24, fy + 16 + wv * .5, 4.5, 0, TAU); g.arc(fx + 18, fy + 9 + wv * .5, 2, 0, TAU); g.arc(fx + 24, fy + 7 + wv * .5, 2, 0, TAU); g.arc(fx + 30, fy + 9 + wv * .5, 2, 0, TAU); g.fill();
    }
    for (const q of plats) if (vis(q.x, q.w)) {
      g.fillStyle = 'rgba(0,0,0,.2)'; g.fillRect(q.x + 6, q.y + 12, q.w - 12, 4);
      g.fillStyle = q.v ? '#4f7fe8' : '#1fa89b'; rrect(g, q.x, q.y, q.w, q.h, 5); g.fill();
      g.strokeStyle = 'rgba(255,255,255,.5)'; g.lineWidth = 1; g.stroke();
      g.fillStyle = q.v ? '#a6c4ff' : '#7fe8dc'; g.fillRect(q.x + 4, q.y + 2, q.w - 8, 3);
      g.fillStyle = 'rgba(0,0,0,.25)'; for (let i = 1; i < 3; i++) g.fillRect(q.x + i * 32 - 1, q.y + 5, 2, 7);
      g.fillStyle = 'rgba(255,255,255,.6)';
      if (q.v) { g.beginPath(); g.moveTo(q.x + 48, q.y + 3); g.lineTo(q.x + 53, q.y + 10); g.lineTo(q.x + 43, q.y + 10); g.fill(); }
      else { g.beginPath(); g.moveTo(q.x + 44, q.y + 4); g.lineTo(q.x + 52, q.y + 7.5); g.lineTo(q.x + 44, q.y + 11); g.fill(); }
    }
  }
  function drawEnemy(e) {
    const cx = e.x + e.w / 2, by = e.y + e.h, f = e.vx >= 0 ? 1 : -1;
    let sqY = 1;
    if (e.dead) { if (e.dead > .45) return; sqY = Math.max(.15, 1 - e.dead * 4); g.globalAlpha = 1 - e.dead * 2; }
    g.save(); g.translate(cx, by); g.scale(f, sqY);
    if (e.t === 'w' || e.t === 'k') {
      const step = Math.sin(e.a * 14);
      g.fillStyle = '#2b2b2b'; g.fillRect(-9, -4 + (step > 0 ? -1 : 0), 4, 4); g.fillRect(5, -4 + (step > 0 ? 0 : -1), 4, 4);
      g.fillStyle = e.t === 'k' ? '#8e3fb8' : '#4caf50'; g.beginPath(); g.ellipse(0, -10, 14, 11, 0, Math.PI, 0); g.lineTo(14, -3); g.lineTo(-14, -3); g.fill();
      g.fillStyle = e.t === 'k' ? '#b86ae0' : '#7ed957'; g.beginPath(); g.ellipse(-3, -14, 7, 4, -.3, 0, TAU); g.fill();
      if (e.t === 'k') { g.fillStyle = '#f1e4ff'; for (let i = -2; i <= 2; i++) { const a = -Math.PI / 2 + i * .55, x = Math.cos(a) * 12, y = -9 + Math.sin(a) * 10; g.beginPath(); g.moveTo(x - 3, y + 2); g.lineTo(x + Math.cos(a) * 9, y + Math.sin(a) * 9); g.lineTo(x + 3, y + 2); g.fill(); } }
      else { g.fillStyle = '#2f7d32'; g.beginPath(); g.arc(4, -15, 2.5, 0, TAU); g.arc(-7, -9, 2, 0, TAU); g.fill(); }
      g.fillStyle = '#f5e6c8'; g.beginPath(); g.ellipse(11, -7, 5, 5, 0, 0, TAU); g.fill();
      g.fillStyle = '#1d1d26'; g.beginPath(); g.arc(13, -8, 1.8, 0, TAU); g.fill();
    } else if (e.t === 'h') {
      const s = e.gr ? 1 - Math.max(0, .35 - e.wait) * .9 : 1.12;
      g.scale(1 / Math.sqrt(s), s);
      g.fillStyle = '#3a8ee6'; g.beginPath(); g.ellipse(0, -11, 12, 11, 0, 0, TAU); g.fill();
      g.fillStyle = '#8cc8ff'; g.beginPath(); g.ellipse(-3, -15, 5, 3.5, -.4, 0, TAU); g.fill();
      g.strokeStyle = '#3a8ee6'; g.lineWidth = 2; g.beginPath(); g.moveTo(2, -21); g.quadraticCurveTo(6, -30, 10, -27); g.stroke();
      g.fillStyle = '#ffd23f'; g.beginPath(); g.arc(10, -27, 3, 0, TAU); g.fill();
      g.fillStyle = '#fff'; g.beginPath(); g.arc(5, -12, 4, 0, TAU); g.fill(); g.fillStyle = '#1d1d26'; g.beginPath(); g.arc(6.5, -12, 2, 0, TAU); g.fill();
    } else {
      const fl = Math.sin(T * 26) * .6;
      g.fillStyle = 'rgba(255,240,200,.55)';
      g.save(); g.translate(-2, -12); g.rotate(-.5 + fl); g.beginPath(); g.ellipse(0, -8, 6, 11, 0, 0, TAU); g.fill(); g.restore();
      g.save(); g.translate(2, -12); g.rotate(.5 - fl); g.beginPath(); g.ellipse(0, -8, 6, 11, 0, 0, TAU); g.fill(); g.restore();
      g.fillStyle = 'rgba(255,230,120,.3)'; g.beginPath(); g.arc(0, -9, 14, 0, TAU); g.fill();
      g.fillStyle = '#ffcf33'; g.beginPath(); g.ellipse(0, -9, 10, 7, 0, 0, TAU); g.fill();
      g.fillStyle = '#7a5a12'; g.fillRect(-5, -14, 2, 10); g.fillRect(0, -15, 2, 12);
      g.fillStyle = '#1d1d26'; g.beginPath(); g.arc(7, -10, 1.8, 0, TAU); g.fill();
    }
    g.restore(); g.globalAlpha = 1;
  }
  // Tamo, the fox: drawn facing right with the origin at the feet
  function drawFox(x, y, face, sq, pose, t) {
    g.save(); g.translate(x, y); g.scale(face / Math.sqrt(sq), sq);
    const run = pose === 'run', air = pose === 'jump' || pose === 'fall';
    const ph = t, bob = run ? Math.abs(Math.sin(ph)) * 2 : Math.sin(T * 2.5) * .6;
    // tail
    g.save(); g.translate(-8, -12 - bob); g.rotate(air ? (pose === 'jump' ? .5 : -.2) : -.15 + Math.sin(T * (run ? 12 : 3)) * .18);
    g.fillStyle = '#e8741c'; g.beginPath(); g.ellipse(-11, -4, 12, 6.5, -.35, 0, TAU); g.fill();
    g.fillStyle = '#fff4e0'; g.beginPath(); g.ellipse(-20, -7, 5, 4, -.35, 0, TAU); g.fill();
    g.restore();
    // legs
    g.fillStyle = '#5a2f12';
    const l1 = run ? Math.sin(ph) * 5 : air ? 3 : 0, l2 = run ? -Math.sin(ph) * 5 : air ? -3 : 0;
    g.fillRect(-7 + l1, -6, 4, 6); g.fillRect(4 + l2, -6, 4, 6);
    g.fillStyle = '#7a3e15'; g.fillRect(-4 - l1 * .6, -6, 3.5, 5); g.fillRect(6 - l2 * .6, -6, 3.5, 5);
    // body
    g.fillStyle = '#f08a24'; g.beginPath(); g.ellipse(0, -12 - bob, 11, 8, 0, 0, TAU); g.fill();
    g.fillStyle = '#fff1d6'; g.beginPath(); g.ellipse(4, -10 - bob, 6, 4.5, 0, 0, TAU); g.fill();
    // scarf
    const flap = run || air ? Math.sin(T * 18) * 2 : Math.sin(T * 3);
    g.fillStyle = '#1fb5a8'; g.beginPath(); g.moveTo(2, -19 - bob); g.lineTo(-9, -21 - bob + flap); g.lineTo(-8, -16 - bob + flap); g.lineTo(3, -15 - bob); g.fill();
    g.fillStyle = '#26d0c1'; rrect(g, 0, -20 - bob, 11, 5, 2.5); g.fill();
    // head
    const hy = -24 - bob;
    g.fillStyle = '#f08a24';
    g.beginPath(); g.moveTo(3, hy - 4); g.lineTo(4, hy - 16); g.lineTo(10, hy - 6); g.fill();
    g.beginPath(); g.moveTo(9, hy - 5); g.lineTo(13, hy - 16); g.lineTo(16, hy - 4); g.fill();
    g.fillStyle = '#3a1d0c'; g.beginPath(); g.moveTo(4, hy - 16); g.lineTo(5.6, hy - 11.5); g.lineTo(7, hy - 13); g.fill();
    g.beginPath(); g.moveTo(13, hy - 16); g.lineTo(12.6, hy - 11); g.lineTo(14.5, hy - 12); g.fill();
    g.fillStyle = '#f08a24'; g.beginPath(); g.arc(9, hy, 8.5, 0, TAU); g.fill();
    g.fillStyle = '#fff1d6'; g.beginPath(); g.moveTo(9, hy + 1); g.quadraticCurveTo(14, hy - 3, 21, hy + 2); g.quadraticCurveTo(15, hy + 8, 6, hy + 6); g.fill();
    g.fillStyle = '#1d1d26'; g.beginPath(); g.arc(21, hy + 1.5, 2, 0, TAU); g.fill();
    if (pose === 'hurt') { g.strokeStyle = '#1d1d26'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(10, hy - 5); g.lineTo(14, hy - 1); g.moveTo(14, hy - 5); g.lineTo(10, hy - 1); g.stroke(); }
    else {
      const blink = (T % 3.4) < .1;
      g.fillStyle = '#1d1d26'; g.beginPath(); g.ellipse(12, hy - 3, 2.2, blink ? .4 : 3, 0, 0, TAU); g.fill();
      if (!blink) { g.fillStyle = '#fff'; g.beginPath(); g.arc(12.8, hy - 4.3, .9, 0, TAU); g.fill(); }
    }
    g.restore();
  }
  function drawPlayer() {
    if (state === 'menu') return;
    if (p.inv > 0 && state === 'play') { if (RM) g.globalAlpha = .55; else if ((T * 14 | 0) % 2) return; }
    const pose = state === 'dying' ? 'hurt' : !p.ground ? (p.vy < 0 ? 'jump' : 'fall') : Math.abs(p.vx) > 20 ? 'run' : 'idle';
    drawFox(p.x + 10, p.y + p.h + 1, p.face, p.sq, pose, p.run / 9);
    g.globalAlpha = 1;
  }
  function drawParts(dt) {
    for (const q of PS) {
      if (q.l <= 0) continue;
      q.l -= dt; q.vy += q.g * dt; q.x += q.vx * dt; q.y += q.vy * dt;
      g.globalAlpha = Math.max(0, Math.min(1, q.l / q.m * 1.5)); g.fillStyle = q.c; g.fillRect(q.x - q.s / 2, q.y - q.s / 2, q.s, q.s);
    }
    g.globalAlpha = 1;
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '800 14px system-ui, sans-serif'; g.lineWidth = 3; g.strokeStyle = 'rgba(0,0,0,.45)';
    for (const o of POPS) {
      if (o.l <= 0) continue;
      o.l -= dt; o.y -= 30 * dt; g.globalAlpha = Math.min(1, o.l * 2.5); g.strokeText(o.s, o.x, o.y); g.fillStyle = '#fff'; g.fillText(o.s, o.x, o.y);
    }
    g.globalAlpha = 1;
  }
  function drawSign() {
    if (state !== 'play') return;
    for (const s of signs) {
      if (Math.abs(p.x + 10 - (s.x + 16)) > 96 || Math.abs(p.y - s.y) > 80 || !s.txt) continue;
      g.font = '700 14px system-ui, sans-serif'; const tw = Math.min(W - 20, g.measureText(s.txt).width + 24);
      const bx = clamp(s.x + 16 - camX - tw / 2, 10, W - tw - 10), by = s.y - camY - 48;
      g.fillStyle = 'rgba(255,255,255,.95)'; rrect(g, bx, by, tw, 30, 10); g.fill();
      g.beginPath(); g.moveTo(s.x + 16 - camX - 7, by + 29); g.lineTo(s.x + 16 - camX, by + 38); g.lineTo(s.x + 16 - camX + 7, by + 29); g.fill();
      g.fillStyle = '#28323f'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(s.txt, bx + tw / 2, by + 15, tw - 16);
    }
  }
  const fmt = s => { s = Math.max(0, s); const m = Math.floor(s / 60), r = s - m * 60; return m + ':' + (r < 10 ? '0' : '') + r.toFixed(1); };
  function drawHud() {
    if (state === 'menu') return;
    g.save();
    g.fillStyle = 'rgba(8,16,32,.38)'; rrect(g, 8, 8, 228, 34, 12); g.fill();
    for (let i = 0; i < 3; i++) heartShape(28 + i * 24, 25, 9, i < hp ? '#ff4f6e' : 'rgba(255,255,255,.25)');
    const cx = 110; g.fillStyle = '#c98a00'; g.beginPath(); g.arc(cx, 25, 8, 0, TAU); g.fill(); g.fillStyle = '#ffd23f'; g.beginPath(); g.arc(cx, 25, 6, 0, TAU); g.fill();
    g.font = '800 15px system-ui, sans-serif'; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillStyle = '#fff'; g.fillText(coins + '/' + coinTotal, cx + 13, 26);
    for (let i = 0; i < 3; i++) { const on = gemMask >> i & 1; gemShape(186 + i * 20, 25, 9, on ? '#ffb81c' : 'rgba(255,255,255,.22)', on ? '#ffe27a' : 'rgba(255,255,255,.12)'); }
    const tw = 86, tx = Math.max(244, W - tw - 56);
    g.fillStyle = 'rgba(8,16,32,.38)'; rrect(g, tx, 8, tw, 34, 12); g.fill();
    g.textAlign = 'center'; g.fillStyle = '#fff'; g.fillText(fmt(runT), tx + tw / 2, 26);
    if (banner > 0) {
      const a = Math.min(1, banner * 2, (2.6 - banner) * 3); g.globalAlpha = Math.max(0, a);
      const y = H * .3 + (RM ? 0 : (1 - Math.min(1, (2.6 - banner) * 3)) * -20);
      g.font = '800 13px system-ui, sans-serif'; g.fillStyle = 'rgba(8,16,32,.5)'; rrect(g, W / 2 - 160, y - 34, 320, 70, 18); g.fill();
      g.fillStyle = LV[L].w ? '#ffb38a' : '#b6f5c2'; g.fillText(`WORLD ${LV[L].w + 1}-${L % 3 + 1}  ·  ${WORLDS[LV[L].w].toUpperCase()}`, W / 2, y - 14);
      g.font = '800 26px system-ui, sans-serif'; g.fillStyle = '#fff'; g.fillText(LV[L].n, W / 2, y + 12);
    }
    if (hurtFlash > 0) { g.globalAlpha = hurtFlash; g.fillStyle = 'rgba(255,40,60,.35)'; g.fillRect(0, 0, W, H); }
    g.restore();
  }
  function draw(dt = 0) {
    if (!grid) return;
    if (tileScale !== S.k * Math.min(2, devicePixelRatio || 1)) buildTiles();
    drawBg();
    const sc = tileScale;
    let qx = 0, qy = 0;
    if (quake > 0 && !RM) { qx = (Math.random() - .5) * quake * 24; qy = (Math.random() - .5) * quake * 24; }
    const ox = Math.round((camX + qx) * sc) / sc, oy = Math.round((camY + qy) * sc) / sc;
    g.save(); g.translate(-ox, -oy);
    drawThings(); drawTiles();
    for (const e of ents) if (e.x + e.w > camX - 40 && e.x < camX + W + 40) drawEnemy(e);
    drawPlayer();
    drawParts(dt);
    g.restore();
    drawSign();
    drawHud();
  }

  /* ---------- main loop ---------- */
  let ov = null;
  const loop = kit.loop(ms => {
    const dt = ms / 1000;
    if (state === 'menu') {
      T += dt; platUpdate(dt);
      for (const e of ents) if (e.t === 'f') { e.a += dt; e.x = e.x0 + Math.sin(e.a * 1.1) * 80; e.y = e.y0 + Math.sin(e.a * 2.6) * 12; e.vx = Math.cos(e.a * 1.1); } else e.a += dt;
      camX = (Math.sin(T * .05) * .5 + .5) * Math.max(0, LW - W); camY = Math.max(0, LH - H);
    } else if (state === 'play') {
      acc += dt; let n = 0;
      while (acc >= STEP && n < 8 && state === 'play') { step(STEP); acc -= STEP; n++; }
      if (n >= 8) acc = 0;
      if (banner > 0) banner -= dt;
      camera(dt);
    } else if (state === 'dying') {
      stateT += dt; T += dt;
      p.vy += 1800 * dt; p.y += p.vy * dt;
      if (stateT > 1.05) { if (hp <= 0) gameOver(); else respawn(); }
    } else if (state === 'clear') {
      stateT += dt; T += dt; flag.up = Math.min(1, flag.up + dt * 1.4);
      if (stateT > .5 && p.ground) { p.vy = -380; p.ground = false; }
      if (!p.ground) { p.vy += 2100 * dt; const r = moveY(p, p.vy * dt, true); if (r === 1) { p.vy = 0; p.ground = true; } }
      if (stateT > 1.5 && !ov) clearCard();
    } else if (state === 'paused' || state === 'over') { /* frozen */ }
    if (quake > 0) quake -= dt; if (hurtFlash > 0) hurtFlash -= dt * 1.5;
    draw(state === 'paused' || state === 'over' ? 0 : dt);
    if (state === 'paused' || state === 'over') loop.stop();
  });
  function camera(dt) {
    camLook += ((p.face * 70 + p.vx * .25) - camLook) * Math.min(1, dt * 2.2);
    const tx = clamp(p.x + 10 - W * .45 + camLook, 0, Math.max(0, LW - W));
    const ty = clamp(p.y - H * .6, 0, Math.max(0, LH - H));
    camX += (tx - camX) * Math.min(1, dt * 7);
    camY += (ty - camY) * Math.min(1, dt * (p.ground ? 5 : 2.6));
    if (p.y - camY < 40) camY = clamp(p.y - 40, 0, Math.max(0, LH - H));
    if (p.y + p.h - camY > H - 40) camY = clamp(p.y + p.h - H + 40, 0, Math.max(0, LH - H));
  }

  /* ---------- screens ---------- */
  function card(o, wide) { if (ov) ov.remove(); ov = o ? kit.overlay(fill, o) : null; if (ov && wide) ov.firstChild.classList.add('lq-card'); }
  const starsEl = (m, big) => h('span', { class: 'lq-st' + (big ? ' lq-big' : ''), role: 'img', 'aria-label': `${bits(m)} of 3 sun shards` }, [0, 1, 2].map(i => h('i', { class: m >> i & 1 ? 'on' : '' })));
  function setPlaying(on) { root.classList.toggle('lq-on', on); if (!on) releaseAll(); }
  function title() {
    state = 'menu'; setPlaying(false); loadLevel(0); loop.start();
    const help = h('p', { class: 'lq-help' },
      touch ? 'Use the arrow buttons to run and the big button to jump. Hold it to jump higher.' : 'Arrows or A D to run. Space, Up or W to jump (hold for higher). P pauses.',
      h('br'), 'Bop bugs from above, grab coins and find the 3 Sun Shards hidden in every level.');
    card({ title: 'Leap Quest', text: 'The Sky Lantern went dark. Help Tamo the fox bring the Sun Shards home!', btn: 'Play', onBtn: select, extra: help }, true);
  }
  function select() {
    state = 'menu'; setPlaying(false); loop.start();
    const rows = [];
    for (let w = 0; w < 2; w++) {
      rows.push(h('div', { class: 'lq-w w' + w }, `World ${w + 1} · ${WORLDS[w]}`));
      rows.push(h('div', { class: 'lq-row' }, [0, 1, 2].map(k => {
        const i = w * 3 + k, open = i < prog.un;
        return h('button', { class: 'lq-lv w' + w, style: open && i === prog.un - 1 && !prog.bt[i] ? { borderColor: w ? '#e2683c' : '#2f9e44' } : null, type: 'button', disabled: !open, 'aria-label': `Level ${w + 1}-${k + 1} ${LV[i].n}${open ? '' : ', locked'}`, onclick: e => { e.stopPropagation(); start(i); } },
          h('b', {}, `${w + 1}-${k + 1}`), h('small', {}, open ? LV[i].n : 'Locked'), open ? starsEl(prog.gm[i]) : null, open && prog.bt[i] ? h('small', {}, 'Best ' + fmt(prog.bt[i])) : null);
      })));
    }
    const nx = Math.min(prog.un - 1, 5);
    const btns = h('div', { class: 'lq-row' }, h('button', { class: 'st-btn st-btn-pri', type: 'button', onclick: e => { e.stopPropagation(); start(nx); } }, `Play ${LV[nx].w + 1}-${nx % 3 + 1}`), kit.btn('Back', e => { e.stopPropagation(); title(); }));
    card({ title: 'Choose a level', text: `Sun Shards ${totalStars()} / 18`, extra: h('div', { style: { display: 'grid', gap: '8px', justifyItems: 'center', width: '100%' } }, rows, btns) }, true);
  }
  function start(i) {
    card(null); loadLevel(i); state = 'play'; banner = 2.6; setPlaying(true); loop.start(); kit.sfx('tap');
  }
  function pause() {
    if (state !== 'play') return;
    state = 'paused'; setPlaying(false);
    card({ title: 'Paused', text: `${LV[L].w + 1}-${L % 3 + 1} ${LV[L].n} · Coins ${coins}/${coinTotal}`, btn: 'Resume', onBtn: resume,
      extra: h('div', { class: 'lq-row' }, kit.btn('Restart', e => { e.stopPropagation(); start(L); }), kit.btn('Levels', e => { e.stopPropagation(); select(); })) });
  }
  function resume() { if (state !== 'paused') return; card(null); state = 'play'; acc = 0; setPlaying(true); loop.start(); }
  function gameOver() {
    state = 'over'; setPlaying(false); snd('over');
    card({ title: 'Out of hearts', text: 'Tamo needs a breather. Try again from the last checkpoint?', btn: 'Try again', onBtn: () => { card(null); hp = 3; respawn(); setPlaying(true); loop.start(); },
      extra: h('div', { class: 'lq-row' }, kit.btn('Restart level', e => { e.stopPropagation(); start(L); }), kit.btn('Levels', e => { e.stopPropagation(); select(); })) });
  }
  function clearCard() {
    state = 'over'; setPlaying(false);
    const newBest = !prog.bt[L] || runT < prog.bt[L];
    if (newBest) prog.bt[L] = Math.round(runT * 10) / 10;
    const before = bits(prog.gm[L]);
    prog.gm[L] |= gemMask; prog.cn[L] = Math.max(prog.cn[L] || 0, coins);
    if (prog.un < L + 2) prog.un = Math.min(6, L + 2);
    saveProg();
    const last = L === 5, gotNew = bits(prog.gm[L]) > before;
    const res = h('div', { class: 'lq-res' }, starsEl(gemMask, true), h('div', {}, `Coins ${coins}/${coinTotal} · Time ${fmt(runT)}`), newBest ? h('div', {}, h('em', {}, 'New best time!')) : h('div', {}, 'Best ' + fmt(prog.bt[L])), gotNew && bits(gemMask) < 3 ? h('div', {}, 'Shards are saved even if you missed some.') : null);
    if (last) {
      const all = totalStars();
      card({ title: 'Quest complete!', text: `The Sky Lantern shines again. You found ${all} of 18 Sun Shards${all === 18 ? '. Perfect!' : '. Can you find them all?'}`, btn: 'Levels', onBtn: select,
        extra: h('div', { style: { display: 'grid', gap: '8px', justifyItems: 'center' } }, res, h('div', { class: 'lq-row' }, kit.btn('Replay', e => { e.stopPropagation(); start(L); }))) });
    } else {
      card({ title: 'Level clear!', text: `${LV[L].n} done.${L === 2 ? ' World 2 is open!' : ''}`, btn: 'Next level', onBtn: () => start(L + 1),
        extra: h('div', { style: { display: 'grid', gap: '8px', justifyItems: 'center' } }, res, h('div', { class: 'lq-row' }, kit.btn('Replay', e => { e.stopPropagation(); start(L); }), kit.btn('Levels', e => { e.stopPropagation(); select(); }))) });
    }
    loop.start();
  }

  /* ---------- sizing: keep the view 448 high in landscape, show the whole height on tall screens ---------- */
  function sizeView() {
    const fw = fill.clientWidth, fh = fill.clientHeight; if (!fw || !fh) return;
    const port = fh > fw * .95;
    root.classList.toggle('lq-port', port);
    const avail = port && touch ? fh - 150 : fh;
    W = Math.round(clamp(448 * fw / Math.max(1, avail), 380, 1000));
    H = Math.round(clamp(W * Math.max(1, avail) / fw, 448, 576));
    S.W = W; S.H = H; S.fit(true);
    bgDirty = true; if (grid) { buildTiles(); draw(); }
  }
  const ro = new ResizeObserver(sizeView); ro.observe(fill);
  kit.on('pause', () => { releaseAll(); pause(); });
  kit.on('resume', () => { if (state !== 'paused' && state !== 'over') loop.start(); else draw(); });
  kit.on('destroy', () => { document.removeEventListener('keyup', ku); ro.disconnect(); loop.stop(); if (AC) { AC.close().catch(() => {}); AC = null; } });
  sizeView();
  title();
};
