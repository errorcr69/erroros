/* Hollow Manor for the ErrorOS Store: first-person survival horror in an original haunted country house.
   A small raycaster draws into a low resolution buffer that is scaled up: flashlight cone, distance fog,
   textures painted in code at startup, billboard creatures, synthesised Web Audio ambience.
   Goal: find three fuses, wake the fuse box in the hall, and escape through the gate.
   Desktop: W S or Up Down move, A D strafe, Q E or Left Right turn, drag the mouse to look, Shift runs,
   Space or a click shoots, R reloads, F or Enter uses, H drinks a tonic, Tab opens the bag, M sound, P or Esc pause.
   Touch: left stick moves, drag anywhere else to look, Shoot and Use buttons, tap the heartbeat for a tonic. */
(window.ErrorOSStoreApps = window.ErrorOSStoreApps || {}).hollow = (root, kit) => {
  'use strict';
  const { h } = kit;
  const M = Math, PI = M.PI, TAU = PI * 2;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const RED = () => kit.reduced();

  if (!document.getElementById('hm-css')) document.head.append(h('style', { id: 'hm-css' }, `
.st-app.hm { background: #000; color: #eadfd4; }
.hm .st-fill { background: #000; cursor: crosshair; touch-action: none; }
.hm .st-ov { background: rgba(3,1,2,.62); }
.hm .st-ov-card { background: linear-gradient(#1d1315, #0c0809); color: #eadfd4; border: 1px solid #4b1d1d; box-shadow: 0 20px 60px rgba(0,0,0,.8); max-width: 390px; max-height: calc(100% - 8px); overflow: auto; }
.hm .st-ov-card > b { font: 700 25px/1.15 serif; letter-spacing: .04em; color: #f3e6d6; }
.hm .st-ov-card > p { color: #c2b1a2; }
.hm .st-btn { background: rgba(255,255,255,.08); color: #eadfd4; border-color: rgba(255,255,255,.18); }
.hm .st-btn-pri { background: #8c1d1d; border-color: #b23a3a; color: #fff; }
.hm .st-seg { background: rgba(255,255,255,.08); } .hm .st-seg button { color: #d8c8b8; } .hm .st-seg button.on { background: #8c1d1d; color: #fff; box-shadow: none; }
.hm-x { display: grid; gap: 10px; justify-items: center; width: 100%; }
.hm-row { display: flex; gap: 8px; flex-wrap: wrap; justify-content: center; align-items: center; }
.hm-help { font-size: 12px; line-height: 1.6; color: #ab9888; text-align: left; margin: 0; }
.hm .hm-help b { color: #e7d4c0; font-size: 12px; font-weight: 700; letter-spacing: 0; }
.hm-note { font: italic 15px/1.55 serif; color: #e2d2bd; background: #221912; border: 1px solid #4a3828; padding: 12px 14px; border-radius: 6px; text-align: left; white-space: pre-line; max-width: 330px; }
.hm-inv { display: grid; grid-template-columns: auto 1fr; gap: 4px 12px; font-size: 13px; text-align: left; width: 100%; }
.hm-inv i { font-style: normal; color: #9a8778; } .hm-inv .no { opacity: .4; }
.hm-map { width: 224px; height: 168px; border: 1px solid #3a2626; border-radius: 6px; background: #0a0707; image-rendering: pixelated; }
.hm-stat { font-size: 13px; color: #cbb8a6; margin: 0; }
`));
  root.classList.add('hm');
  const fill = h('div', { class: 'st-fill' });
  root.append(fill);
  const S = kit.stage(fill, 860, 560, () => draw());
  const g = S.g; kit.shotFrom(S.cv);

  /* ------------------------------------------------------------------ the manor */
  const MW = 32, MH = 24;
  const MAP = [
    '#KKKKKKKKKPPPWPPPPGGGGWGGGGWGGG#',
    'K........KP......PG.........G..G',
    'K..K..K..KP......PG.........z..G',
    'K..K..K..KP......PG.........G..G',
    'K........KP......PG.........G..G',
    '####d###c####d#####c####y###c###',
    '#..............................#',
    '##v###########...##########i####',
    '#S.SG.....#..........#S........S',
    '#S.SG.....#..........#S..S..S..S',
    '#S.SG.....d..........RS........W',
    '#S.SG.....#..........#S........S',
    '#S.SGGGGGG#..........#S..S..S..S',
    '#S.S#######..........#S........S',
    '#S.S########F##X######SSSSSSSSSS',
    '#B.BBBBBBBBBBBBO################',
    'B........B....B#################',
    'B........B....B#################',
    'B..B..B..d....B#################',
    'B........B....B#################',
    'B..B..B..B....B#################',
    'B........B....B#################',
    'BBBBBBBBBBBBBBB#################',
    '################################',
  ];
  const WCH = { '#': 1, P: 2, G: 3, K: 4, S: 5, B: 6, W: 7, F: 8, R: 9, O: 10, c: 11 };
  const DCH = { d: 1, y: 2, v: 3, i: 4, z: 5, X: 6 };
  const DTEX = [0, 12, 13, 14, 15, 12, 16];
  const GATE = 14 * MW + 15, CHAPEL_DOOR = 7 * MW + 27, PANTRY_DOOR = 2 * MW + 28;
  // rooms: x0 y0 x1 y1 floor ceiling ambient powerBonus safe windows
  const ROOMS = [
    [1, 1, 8, 4, 3, 0, .03, .1, 0, 0],
    [11, 1, 16, 4, 0, 1, .1, .2, 0, 1],
    [19, 1, 27, 4, 0, 1, .05, .2, 0, 1],
    [28, 1, 30, 4, 2, 2, 0, 0, 0, 0],
    [0, 5, 31, 7, 0, 0, .05, .25, 0, 1],
    [11, 8, 20, 14, 1, 0, .07, .35, 0, 1],
    [5, 8, 10, 11, 0, 1, .28, .1, 1, 0],
    [22, 8, 30, 13, 2, 2, .04, 0, 0, 1],
    [1, 7, 3, 15, 2, 2, 0, 0, 0, 0],
    [0, 16, 14, 21, 4, 2, 0, .05, 0, 0],
  ];
  const LIGHTS = [[16.3, 1.7, 4.5, .55], [22.5, 2.5, 4.6, .5], [20.4, 10.5, 5.5, .7], [5.6, 8.6, 5, .75], [12.2, 17.4, 4.2, .5], [27.5, 13.1, 5, .55], [9.5, 6.5, 3, .22], [20.5, 6.5, 3, .22]];
  // m: creature [type, x, y, tag]  i: item [name, x, y, note]  d: decor [name, x, y]
  const SPAWN = [
    ['m', 0, 7.5, 1.6], ['m', 0, 1.5, 6.5], ['m', 0, 29.5, 2.5, 'pantry'], ['m', 1, 6.5, 17.5], ['m', 1, 12.3, 20.5],
    ['m', 0, 1.6, 21.4], ['m', 2, 27.5, 11], ['m', 1, 24.5, 12.8], ['m', 0, 15.5, 6.5, 'final'], ['m', 0, 5.5, 6.5, 'final'],
    ['i', 'note', 12.4, 3.4, 0], ['i', 'ammo', 4.5, 2.5], ['i', 'brass', 7.5, 4.3], ['i', 'note', 1.5, 1.5, 1],
    ['i', 'med', 20.5, 6.5], ['i', 'ammo', 29.5, 6.5], ['i', 'silver', 25.6, 2.5], ['i', 'med', 19.5, 4.4], ['i', 'fuse', 29.5, 4.3],
    ['i', 'ammo', 17.5, 12.5], ['i', 'ammo', 5.6, 10.4], ['i', 'med', 9.4, 8.6],
    ['i', 'fuse', 10.6, 16.6], ['i', 'iron', 4.5, 19.5], ['i', 'note', 7.5, 16.5, 2], ['i', 'ammo', 8.4, 19.5], ['i', 'ammo', 10.6, 21.4], ['i', 'med', 1.5, 19.5],
    ['i', 'ammo', 23.5, 8.5], ['i', 'med', 30.5, 8.5], ['i', 'fuse', 28.7, 13.4], ['i', 'note', 30.5, 13.5, 3],
    ['d', 'chair', 11.6, 1.6], ['d', 'lamp', 16.4, 1.6], ['d', 'clock', 16.5, 4.4], ['d', 'plant', 1.5, 4.4],
    ['d', 'table', 21.5, 2.5], ['d', 'table', 23.5, 2.5], ['d', 'clock', 27.4, 1.5], ['d', 'crate', 30.5, 1.5],
    ['d', 'clock', 11.5, 8.5], ['d', 'chair', 19.4, 8.7], ['d', 'plant', 11.5, 13.4], ['d', 'plant', 20.4, 13.4],
    ['d', 'desk', 7.5, 8.55], ['d', 'lamp', 5.5, 8.5], ['d', 'chair', 5.6, 11.4], ['d', 'splat', 2.5, 12.5],
    ['d', 'barrel', 1.5, 16.5], ['d', 'barrel', 8.5, 21.4], ['d', 'crate', 5.5, 21.4], ['d', 'boiler', 12.4, 17.2],
    ['d', 'altar', 27.5, 13.35], ['d', 'pew', 24.5, 10.6], ['d', 'pew', 29.5, 10.6],
  ];
  const NOTES = [
    ['A card on the nightstand', 'Dear guest,\nforgive the storm. When the lights fail, the gate fails with them. The fuse box in the front hall wants three fuses, and I have hidden them where the house cannot swallow them.\nKeep your lamp close. They do not like the light.\n- E. Vale'],
    ['A torn diary page', 'Day forty-one. The servants no longer answer when called. I hear them shuffling behind the panels, patient as dust.\nThe brass key opens the dining hall. Do not go in after dark.'],
    ['Boiler room log', 'Second fuse kept by the boiler, where it stays dry.\nThe last one went to the chapel. Something keeps the chapel now. It wears the old bell on its head and it never sleeps.'],
    ['Words scratched into the altar', 'The house hollows out whoever stays the night.\nIf you have the fuses, run. Do not wait for morning. Morning does not come here.'],
  ];
  const ITEM = {
    ammo: ['Revolver rounds', .3], med: ['Tonic', .32], brass: ['Brass key', .28], silver: ['Silver key', .28], iron: ['Iron key', .28],
    fuse: ['Fuse', .3], note: ['Note', .26],
  };
  const DECO = { // size, solid radius, glow
    chair: [.62, .32], lamp: [.95, .22, 0], clock: [1, .3], plant: [.62, .25], table: [.56, .45], crate: [.52, .32], desk: [.66, .42],
    splat: [.3, 0], barrel: [.56, .3], boiler: [1, .55], altar: [.62, .48], pew: [.5, .42],
  };
  const MT = [ // hp, speed, reach, damage, cooldown, windup, size, radius, sight
    { hp: 3, sp: .95, reach: .95, dmg: 20, cd: 1.3, wind: .45, size: .95, r: .3, sight: 8, hit: .34 },
    { hp: 2, sp: 1.9, reach: .8, dmg: 11, cd: .9, wind: .3, size: .55, r: .28, sight: 9, hit: .32 },
    { hp: 9, sp: 1.15, reach: 1.2, dmg: 30, cd: 1.6, wind: .6, size: 1.15, r: .42, sight: 11, hit: .46 },
  ];
  const RELOAD = 1.3, CLIP = 6;

  const grid = new Uint8Array(MW * MH), dOpen = new Float32Array(MW * MH), dTgt = new Uint8Array(MW * MH), dVert = new Uint8Array(MW * MH);
  const FL = new Uint8Array(MW * MH), CL = new Uint8Array(MW * MH), AMB = new Float32Array(MW * MH), PWB = new Float32Array(MW * MH);
  const SAFE = new Uint8Array(MW * MH), WIN = new Uint8Array(MW * MH), seen = new Uint8Array(MW * MH);
  const DOORS = [];
  for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) {
    const ch = MAP[y][x];
    if (DCH[ch]) { DOORS.push(y * MW + x); const wl = MAP[y][x - 1] !== '.', wr = MAP[y][x + 1] !== '.'; dVert[y * MW + x] = wl && wr ? 0 : 1; }
  }
  ROOMS.forEach(r => { for (let y = r[1]; y <= r[3]; y++) for (let x = r[0]; x <= r[2]; x++) { const i = y * MW + x; FL[i] = r[4]; CL[i] = r[5]; AMB[i] = r[6]; PWB[i] = r[7]; SAFE[i] = r[8] || 0; WIN[i] = r[9]; } });
  function resetGrid() {
    for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) {
      const ch = MAP[y][x], i = y * MW + x;
      grid[i] = WCH[ch] || (DCH[ch] ? 20 + DCH[ch] : 0); dOpen[i] = 0; dTgt[i] = 0;
    }
    seen.fill(0);
  }

  /* ------------------------------------------------------------------ textures, painted once */
  let seed = 1337;
  const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
  const TS = 64, tcv = document.createElement('canvas'); tcv.width = tcv.height = TS;
  const tg = tcv.getContext('2d', { willReadFrequently: true });
  function bake(paint, noise = 10, spr = false) {
    tg.setTransform(1, 0, 0, 1, 0, 0); tg.globalAlpha = 1; tg.clearRect(0, 0, TS, TS); tg.save(); paint(); tg.restore();
    const d = tg.getImageData(0, 0, TS, TS).data, out = new Uint32Array(TS * TS);
    for (let i = 0; i < TS * TS; i++) {
      const a = d[i * 4 + 3]; let r = d[i * 4], gg = d[i * 4 + 1], b = d[i * 4 + 2];
      if (spr && a < 120) continue;
      const emis = r >= 230 && b <= 90 && gg >= 60;
      if (noise && !emis) { const n = (rnd() - .5) * noise; r = clamp(r + n | 0, 0, 255); gg = clamp(gg + n | 0, 0, 255); b = clamp(b + n | 0, 0, 255); }
      out[i] = ((emis ? 254 : 255) << 24 | b << 16 | gg << 8 | r) >>> 0;
    }
    return out;
  }
  const R = (x, y, w, hh, c) => { tg.fillStyle = c; tg.fillRect(x, y, w, hh); };
  const E = (x, y, rx, ry, c, rot = 0) => { tg.fillStyle = c; tg.beginPath(); tg.ellipse(x, y, rx, ry, rot, 0, TAU); tg.fill(); };
  const PL = (c, w, ...p) => { tg.strokeStyle = c; tg.lineWidth = w; tg.lineCap = tg.lineJoin = 'round'; tg.beginPath(); for (let i = 0; i < p.length; i += 2) if (i) tg.lineTo(p[i], p[i + 1]); else tg.moveTo(p[i], p[i + 1]); tg.stroke(); };
  const PG = (c, ...p) => { tg.fillStyle = c; tg.beginPath(); for (let i = 0; i < p.length; i += 2) if (i) tg.lineTo(p[i], p[i + 1]); else tg.moveTo(p[i], p[i + 1]); tg.closePath(); tg.fill(); };
  const SR = (x, y, w, hh, c, lw = 1) => { tg.strokeStyle = c; tg.lineWidth = lw; tg.strokeRect(x, y, w, hh); };

  function woodPanel() {
    R(0, 0, 64, 64, '#3b2517');
    for (let i = 0; i < 4; i++) { R(i * 16, 0, 16, 64, `hsl(24,42%,${12 + rnd() * 6}%)`); R(i * 16, 0, 1, 64, '#1c1009'); }
    for (let k = 0; k < 34; k++) { const x = rnd() * 64; tg.strokeStyle = 'rgba(0,0,0,.2)'; tg.lineWidth = .7; tg.beginPath(); tg.moveTo(x, 0); tg.bezierCurveTo(x + rnd() * 4 - 2, 20, x + rnd() * 4 - 2, 44, x + rnd() * 3 - 1.5, 64); tg.stroke(); }
    R(0, 0, 64, 3, '#24150c'); R(0, 38, 64, 4, '#4d3020'); R(0, 38, 64, 1, '#6e4a32'); R(0, 42, 64, 1, '#160c06'); R(0, 58, 64, 6, '#22140b'); R(0, 58, 64, 1, '#5a3a26');
  }
  function wains(y) {
    R(0, y, 64, 64 - y, '#2e1c12'); SR(4.5, y + 5.5, 23, 64 - y - 12, '#170d07'); SR(36.5, y + 5.5, 23, 64 - y - 12, '#170d07');
    SR(5.5, y + 6.5, 23, 64 - y - 12, 'rgba(255,210,160,.07)'); SR(37.5, y + 6.5, 23, 64 - y - 12, 'rgba(255,210,160,.07)');
    R(0, y, 64, 3, '#5a3a26'); R(0, y + 3, 64, 1, '#140b05'); R(0, 60, 64, 4, '#1c1109');
  }
  function redPaper() {
    R(0, 0, 64, 40, '#4c1519');
    tg.fillStyle = '#62212a';
    for (let yy = -10; yy < 50; yy += 20) for (let xx = ((yy + 10) / 20 & 1) ? 0 : 16; xx < 80; xx += 32) {
      tg.beginPath(); tg.moveTo(xx, yy - 8); tg.quadraticCurveTo(xx + 7, yy, xx, yy + 8); tg.quadraticCurveTo(xx - 7, yy, xx, yy - 8); tg.fill();
      tg.fillRect(xx - 7, yy - 1, 2, 2); tg.fillRect(xx + 5, yy - 1, 2, 2);
    }
    for (let x = 0; x < 64; x += 8) R(x, 0, 1, 40, 'rgba(0,0,0,.12)');
    wains(40);
  }
  function greenPaper() {
    R(0, 0, 64, 40, '#1c2a20');
    for (let x = 0; x < 64; x += 8) { R(x + 2, 0, 3, 40, '#24372a'); R(x + 6, 0, 1, 40, '#3c3a22'); }
    for (let y = 4; y < 40; y += 10) for (let x = 4; x < 64; x += 16) R(x, y, 1, 1, '#4b4a2a');
    wains(40);
  }
  const TEX = [];
  TEX[1] = bake(woodPanel, 12);
  TEX[2] = bake(redPaper, 10);
  TEX[3] = bake(greenPaper, 10);
  TEX[4] = bake(() => {
    R(0, 0, 64, 64, '#22130a');
    const pal = ['#5a1a1a', '#1f3a2a', '#26284a', '#5a4a2a', '#3a2a1a', '#6a5a40', '#43120f', '#2f3f3f'];
    for (let s = 0; s < 4; s++) {
      const y = s * 16; R(0, y + 14, 64, 2, '#4a2c18'); let x = 2;
      while (x < 61) { const w = 2 + (rnd() * 4 | 0), hh = 8 + (rnd() * 5 | 0); R(x, y + 14 - hh, w, hh, pal[rnd() * pal.length | 0]); R(x, y + 16 - hh, w, 1, 'rgba(230,200,140,.3)'); x += w + (rnd() < .12 ? 3 : 0); }
    }
    R(0, 0, 2, 64, '#140a05'); R(62, 0, 2, 64, '#140a05');
  }, 10);
  TEX[5] = bake(() => {
    R(0, 0, 64, 64, '#1e1e22');
    for (let r = 0; r < 4; r++) { const off = r % 2 ? 16 : 0; for (let c = 0; c < 3; c++) { const x = c * 32 - off, v = 42 + (rnd() * 18 | 0); R(x + 1, r * 16 + 1, 30, 14, `rgb(${v},${v},${v + 5})`); R(x + 1, r * 16 + 1, 30, 1, 'rgba(255,255,255,.08)'); R(x + 1, r * 16 + 14, 30, 1, 'rgba(0,0,0,.25)'); } }
  }, 16);
  TEX[6] = bake(() => {
    R(0, 0, 64, 64, '#151010');
    for (let r = 0; r < 8; r++) { const off = r % 2 ? 8 : 0; for (let c = 0; c < 5; c++) R(c * 16 - off + 1, r * 8 + 1, 14, 6, `hsl(12,${30 + rnd() * 10}%,${15 + rnd() * 7}%)`); }
    const gr = tg.createLinearGradient(0, 36, 0, 64); gr.addColorStop(0, 'rgba(20,40,20,0)'); gr.addColorStop(1, 'rgba(18,34,16,.55)'); tg.fillStyle = gr; tg.fillRect(0, 36, 64, 28);
  }, 14);
  TEX[7] = bake(() => {
    R(0, 0, 64, 64, '#2b1a10');
    const gr = tg.createLinearGradient(0, 6, 0, 58); gr.addColorStop(0, '#2a3d5c'); gr.addColorStop(1, '#0b1322'); tg.fillStyle = gr; tg.fillRect(8, 6, 48, 52);
    const mg = tg.createRadialGradient(20, 16, 1, 20, 16, 20); mg.addColorStop(0, 'rgba(210,220,255,.35)'); mg.addColorStop(1, 'rgba(210,220,255,0)'); tg.fillStyle = mg; tg.fillRect(8, 6, 48, 52);
    for (let k = 0; k < 26; k++) { const x = 9 + rnd() * 46, y = 7 + rnd() * 44; PL('rgba(190,205,235,.28)', .8, x, y, x - .6, y + 3 + rnd() * 5); }
    R(31, 6, 2, 52, '#2b1a10'); R(8, 24, 48, 2, '#2b1a10'); R(8, 42, 48, 2, '#2b1a10'); R(4, 58, 56, 4, '#4a3020'); SR(7, 5, 50, 54, '#1a0f08', 2);
  }, 6);
  const FUSE = [0, 1, 2, 3].map(n => bake(() => {
    redPaper();
    R(14, 8, 36, 46, '#4a4c50'); R(16, 10, 32, 42, '#2e3034'); R(16, 10, 32, 2, '#6a6c72'); R(20, 14, 24, 6, '#8a8670');
    for (let k = 0; k < 3; k++) { const x = 20 + k * 9; R(x, 24, 6, 20, '#0c0c0e'); if (k < n) { R(x + 1, 25, 4, 18, '#9a8a60'); R(x + 2, 28, 2, 12, n === 3 ? '#ffc040' : '#6a4a20'); } }
    E(32, 48, 2.5, 2.5, n === 3 ? '#40ff60' : '#701010');
  }, 6));
  TEX[8] = FUSE[0];
  TEX[9] = bake(() => {
    R(0, 0, 64, 64, '#34302c');
    for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) R(c * 16 + (r % 2) * 8 - 8 + 1, r * 16 + 1, 14, 14, `rgb(${58 + rnd() * 14 | 0},${54 + rnd() * 12 | 0},${50 + rnd() * 10 | 0})`);
    R(0, 14, 64, 6, '#4a2c1a'); R(0, 14, 64, 1, '#7a5034');
    R(12, 26, 40, 38, '#060404'); E(32, 26, 20, 6, '#060404');
    const gr = tg.createRadialGradient(32, 60, 2, 32, 58, 22); gr.addColorStop(0, 'rgba(255,120,30,.7)'); gr.addColorStop(1, 'rgba(120,30,0,0)'); tg.fillStyle = gr; tg.fillRect(12, 30, 40, 34);
    PL('#24120a', 4, 18, 58, 44, 54); PL('#2a160c', 4, 20, 54, 46, 59);
    for (let k = 0; k < 9; k++) E(18 + rnd() * 28, 56 + rnd() * 6, 1.6 + rnd() * 2, 1.2 + rnd(), k % 2 ? '#ff7a20' : '#ffb040');
  }, 8);
  TEX[10] = bake(() => {
    const gr = tg.createLinearGradient(0, 0, 0, 64); gr.addColorStop(0, '#2a3450'); gr.addColorStop(.6, '#141a2a'); gr.addColorStop(1, '#0a0c12'); tg.fillStyle = gr; tg.fillRect(0, 0, 64, 64);
    E(46, 12, 5, 5, '#c8cce0'); E(44, 11, 5, 5, '#2a3450');
    PG('#1c1e26', 18, 64, 46, 64, 36, 40, 28, 40);
    for (let k = 0; k < 5; k++) { const x = 4 + k * 14 + rnd() * 4; PL('#05070c', 3, x, 64, x + 1, 30); PL('#05070c', 1.5, x + 1, 38, x - 6, 26); PL('#05070c', 1.5, x + 1, 34, x + 7, 22); E(x, 26, 7, 8, '#06080e'); }
  }, 4);
  TEX[11] = bake(() => {
    woodPanel(); R(14, 6, 36, 30, '#7a6024'); R(16, 8, 32, 26, '#5a4418'); R(18, 10, 28, 22, '#140e0a');
    E(32, 34, 12, 8, '#22160f'); E(32, 20, 5.5, 7, '#9e927e'); E(30, 19, 1.4, 1.8, '#070505'); E(34, 19, 1.4, 1.8, '#070505'); PL('#1a100a', 1.2, 26, 14, 28, 12, 33, 11, 38, 14);
  }, 8);
  function doorBase(c) {
    R(0, 0, 64, 64, '#160c06'); R(4, 0, 56, 64, c);
    for (const [x, y, w, hh] of [[10, 6, 18, 22], [36, 6, 18, 22], [10, 34, 18, 24], [36, 34, 18, 24]]) { SR(x + .5, y + .5, w, hh, 'rgba(0,0,0,.5)', 2); SR(x + 1.5, y + 1.5, w, hh, 'rgba(255,220,180,.08)'); }
  }
  TEX[12] = bake(() => { doorBase('#3a2214'); E(54, 34, 2.6, 2.6, '#a8843a'); }, 10);
  TEX[13] = bake(() => { doorBase('#3a2214'); R(40, 24, 18, 22, '#a8862e'); SR(41, 25, 16, 20, '#6a5016'); E(49, 31, 3, 3, '#14100a'); R(48, 32, 2, 6, '#14100a'); }, 8);
  TEX[14] = bake(() => { doorBase('#2e2a28'); R(40, 24, 18, 22, '#9aa0a8'); SR(41, 25, 16, 20, '#5a5e66'); E(49, 31, 3, 3, '#14100a'); R(48, 32, 2, 6, '#14100a'); }, 8);
  TEX[15] = bake(() => {
    R(0, 0, 64, 64, '#2c2d31');
    for (const y of [6, 29, 52]) { R(0, y, 64, 5, '#3e4045'); for (let x = 4; x < 64; x += 10) E(x, y + 2.5, 1.3, 1.3, '#6a6c72'); }
    for (let k = 0; k < 10; k++) E(rnd() * 64, rnd() * 64, 2 + rnd() * 4, 1 + rnd() * 3, 'rgba(110,50,20,.45)');
    E(50, 40, 3, 3, '#0c0c0c');
  }, 10);
  TEX[16] = bake(() => {
    R(0, 0, 64, 64, '#07080c');
    for (let x = 3; x < 64; x += 8) { R(x, 0, 3, 64, '#2a2a30'); R(x, 0, 1, 64, '#4a4a54'); }
    R(0, 8, 64, 4, '#33333a'); R(0, 50, 64, 4, '#33333a');
    for (let k = 0; k < 9; k++) { const x = 8 + k * 5.5, y = 22 + k * 2.2; tg.strokeStyle = '#5a5a60'; tg.lineWidth = 1.6; tg.beginPath(); tg.ellipse(x, y, 3, 2, .4, 0, TAU); tg.stroke(); }
    R(26, 30, 12, 12, '#5a5040'); tg.strokeStyle = '#5a5040'; tg.lineWidth = 2; tg.beginPath(); tg.arc(32, 30, 4, PI, 0); tg.stroke(); E(32, 36, 1.5, 1.5, '#111');
  }, 6);
  const FT = [
    bake(() => { R(0, 0, 64, 64, '#2e1d12'); for (let r = 0; r < 4; r++) { R(0, r * 16, 64, 16, `hsl(25,40%,${13 + rnd() * 5}%)`); R(0, r * 16, 64, 1, '#120a05'); R((r * 23) % 64, r * 16, 1, 16, '#120a05'); for (let k = 0; k < 5; k++) R(0, r * 16 + 2 + rnd() * 12, 64, .6, 'rgba(0,0,0,.18)'); } }, 12),
    bake(() => { for (let y = 0; y < 2; y++) for (let x = 0; x < 2; x++) R(x * 32, y * 32, 32, 32, (x + y) % 2 ? '#1c1a1a' : '#857d70'); for (let k = 0; k < 6; k++) PL('rgba(60,55,50,.4)', .7, rnd() * 64, rnd() * 64, rnd() * 64, rnd() * 64); }, 8),
    bake(() => { R(0, 0, 64, 64, '#1a1a1c'); for (const [x, y, w, hh] of [[1, 1, 30, 22], [33, 1, 30, 14], [33, 17, 30, 20], [1, 25, 22, 38], [25, 25, 6, 12], [25, 39, 38, 24]]) R(x, y, w, hh, `rgb(${50 + rnd() * 16 | 0},${50 + rnd() * 14 | 0},${54 + rnd() * 14 | 0})`); }, 16),
    bake(() => { R(0, 0, 64, 64, '#4a1015'); tg.fillStyle = '#5e1c1c'; for (let y = 0; y < 64; y += 16) for (let x = 0; x < 64; x += 16) { tg.beginPath(); tg.moveTo(x + 8, y + 1); tg.lineTo(x + 15, y + 8); tg.lineTo(x + 8, y + 15); tg.lineTo(x + 1, y + 8); tg.fill(); } for (let y = 0; y < 64; y += 16) for (let x = 0; x < 64; x += 16) R(x + 7, y + 7, 2, 2, '#8a6a30'); }, 12),
    bake(() => { R(0, 0, 64, 64, '#2a2622'); for (let k = 0; k < 7; k++) E(rnd() * 64, rnd() * 64, 4 + rnd() * 8, 3 + rnd() * 6, 'rgba(10,12,8,.25)'); PL('#151310', .8, 4, 10, 18, 24, 22, 40); PL('#151310', .8, 40, 60, 48, 44, 62, 38); }, 20),
  ];
  const CT = [
    bake(() => { R(0, 0, 64, 64, '#3a3430'); PL('#24201c', .7, 6, 6, 18, 20, 16, 34); PL('#24201c', .7, 44, 50, 54, 40); }, 10),
    bake(() => { R(0, 0, 64, 64, '#383028'); for (const x of [0, 32]) { R(x, 0, 12, 64, '#24160d'); R(x, 0, 1, 64, '#3a2416'); } }, 10),
    bake(() => { R(0, 0, 64, 64, '#18181a'); for (let r = 0; r < 4; r++) for (let c = 0; c < 2; c++) R(c * 32 + (r % 2) * 16 - 16 + 1, r * 16 + 1, 30, 14, `rgb(${34 + rnd() * 10 | 0},${34 + rnd() * 10 | 0},${38 + rnd() * 10 | 0})`); }, 14),
  ];

  /* sprites: creatures, items and furniture */
  function shambler(f) {
    const b = f === 1 ? 1 : 0, l = f === 1 ? 1 : -1;
    tg.fillStyle = '#26201d'; tg.beginPath(); tg.moveTo(22, 22 + b); tg.lineTo(42, 22 + b); tg.lineTo(47, 60);
    for (let x = 47; x > 18; x -= 4) tg.lineTo(x - 2, 58 + ((x >> 2) & 1) * 5); tg.lineTo(17, 60); tg.closePath(); tg.fill();
    PL('#141010', 1, 28, 26, 26, 58); PL('#141010', 1, 36, 26, 38, 58);
    R(27 + l, 58, 3, 6, '#5e5f56'); R(35 - l, 58, 3, 6, '#5e5f56');
    if (f === 2) {
      PL('#8f9184', 3, 24, 25, 12, 14, 7, 4); PL('#8f9184', 3, 40, 25, 52, 14, 57, 4);
      for (const s of [-1, 1]) { const x = s < 0 ? 7 : 57; PL('#a2a495', 1, x, 4, x - 3 * s, -1); PL('#a2a495', 1, x, 4, x, -2); PL('#a2a495', 1, x, 4, x + 3 * s, 0); }
    } else {
      PL('#8f9184', 3, 24, 25, 18, 39 + b * 2, 16 + l, 50); PL('#8f9184', 3, 40, 25, 46, 38, 48 - l, 49 - b * 2);
      PL('#a2a495', 1, 16 + l, 50, 14 + l, 55); PL('#a2a495', 1, 16 + l, 50, 17 + l, 56); PL('#a2a495', 1, 48 - l, 49, 50 - l, 54); PL('#a2a495', 1, 48 - l, 49, 47 - l, 55);
    }
    E(32, 24 + b, 12, 5, '#2e2723'); R(30, 17 + b, 4, 6, '#6d6f63');
    const hx = 32 + l * .5, hy = 13 + b;
    E(hx, hy, 6.5, 8.5, '#c9c6b6'); PL('#5a5850', .8, hx - 2, hy - 8, hx, hy - 3, hx - 1, hy + 1, hx + 2, hy + 5);
    E(hx - 2.7, hy - 1, 2, 2.6, '#050404'); E(hx + 2.7, hy - 1, 2, 2.6, '#050404'); E(hx, hy + 4.6, 1.2, f === 2 ? 3.4 : 2.2, '#120a0a');
    PL('#141010', 1, hx - 5, hy - 6, hx - 7, hy + 4); PL('#141010', 1, hx - 3, hy - 8, hx - 6, hy + 8); PL('#141010', 1, hx + 4, hy - 7, hx + 7, hy + 5);
    R((hx - 3.7) | 0, (hy - 1) | 0, 2, 2, '#ffb020'); R((hx + 1.7) | 0, (hy - 1) | 0, 2, 2, '#ffb020');
  }
  function crawler(f) {
    const a = f === 1 ? 3 : 0, up = f === 2;
    const leg = (pts) => PL('#868c80', 2.4, ...pts);
    leg([22, 50, 12 - a, up ? 30 : 40, 5, 63]); leg([42, 50, 52 + a, up ? 30 : 40, 59, 63]); leg([26, 55, 20 + a, 50, 15, 63]); leg([38, 55, 44 - a, 50, 49, 63]);
    E(32, 52, 13, 7, '#767c71'); for (let k = 0; k < 4; k++) E(26 + k * 4, 46, 1.6, 1.6, '#9aa093');
    const hy = up ? 40 : 46;
    E(32, hy, 6.5, 7, '#d2cfbf'); E(29.5, hy - 1, 1.8, 2.3, '#050404'); E(34.5, hy - 1, 1.8, 2.3, '#050404'); E(32, hy + 4, up ? 3.5 : 3, up ? 2.6 : 1.3, '#200808');
    R(28, hy - 2, 2, 2, '#ffb020'); R(34, hy - 2, 2, 2, '#ffb020');
  }
  function warden(f) {
    const b = f === 1 ? 1 : 0;
    PG('#1b191e', 14, 22, 50, 22, 60, 64, 4, 64);
    PL('#55565c', 2, 16, 30, 48, 44); PL('#55565c', 2, 48, 30, 16, 46);
    for (let k = 0; k < 6; k++) { tg.strokeStyle = '#6a6b72'; tg.lineWidth = 1.2; tg.beginPath(); tg.ellipse(18 + k * 5.6, 31 + k * 2.6, 2.2, 1.4, .4, 0, TAU); tg.stroke(); }
    if (f === 2) { PL('#1b191e', 8, 16, 26, 8, 8); PL('#1b191e', 8, 48, 26, 56, 8); E(8, 6, 5, 5, '#8a8478'); E(56, 6, 5, 5, '#8a8478'); }
    else { PL('#1b191e', 8, 16, 26, 10, 44 + b * 2); PL('#1b191e', 8, 48, 26, 54, 44 - b * 2); E(10, 48 + b * 2, 5, 5.5, '#8a8478'); E(54, 48 - b * 2, 5, 5.5, '#8a8478'); }
    PG('#45464d', 20, 24, 22, 10, 26, 3, 38, 3, 42, 10, 44, 24);
    PG('#64666e', 22, 22, 24, 10, 28, 4, 30, 4, 27, 11, 26, 22);
    R(18, 22, 28, 3, '#2e2f34'); for (let x = 21; x < 44; x += 5) E(x, 23.5, .9, .9, '#8a8c94');
    R(24, 13, 16, 2, '#ff4020'); R(31, 8, 2, 12, '#ff4020');
  }
  function corpse(c, mask) {
    E(32, 60, 24, 4, '#3a0608'); E(30, 60, 15, 2.6, '#520b0d'); E(46, 61, 6, 1.6, '#3f0709');
    E(31, 56, 14, 6, c); PL('#7e8074', 2.2, 38, 57, 50, 59);
    if (mask) { E(19, 57, 4.5, 3.4, mask); E(17.5, 56.5, 1, 1, '#000'); E(20.5, 56.5, 1, 1, '#000'); }
  }
  const SP = {
    sh: [0, 1, 2].map(f => bake(() => shambler(f), 6, true)), shd: bake(() => corpse('#26201d', '#bdb9a8'), 4, true),
    cr: [0, 1, 2].map(f => bake(() => crawler(f), 6, true)), crd: bake(() => corpse('#6a7065', '#c8c5b5'), 4, true),
    wa: [0, 1, 2].map(f => bake(() => warden(f), 6, true)), wad: bake(() => { corpse('#1b191e'); PG('#45464d', 10, 62, 12, 52, 20, 48, 26, 52, 28, 62); R(13, 54, 10, 2, '#40140c'); }, 4, true),
    ammo: bake(() => { R(10, 32, 44, 30, '#4a3a24'); R(10, 32, 44, 4, '#6a5434'); R(10, 44, 44, 8, '#7a2a20'); for (let k = 0; k < 6; k++) { E(15 + k * 7, 30, 3, 2.4, '#c9a24a'); E(15 + k * 7, 29, 1.4, 1, '#efd38a'); } }, 4, true),
    med: bake(() => { tg.fillStyle = '#2d5a3a'; tg.beginPath(); tg.roundRect ? tg.roundRect(20, 18, 24, 44, 6) : tg.rect(20, 18, 24, 44); tg.fill(); R(22, 30, 20, 30, '#46b060'); R(24, 20, 3, 40, 'rgba(255,255,255,.3)'); R(25, 8, 14, 11, '#8a6a40'); R(23, 38, 18, 12, '#d8d0b8'); E(32, 44, 3, 3, '#8a1c1c'); }, 4, true),
    note: bake(() => { tg.translate(32, 44); tg.rotate(-.2); R(-20, -14, 40, 28, '#d9ceb4'); for (let k = 0; k < 5; k++) R(-16, -9 + k * 5, 30 - (k === 4 ? 12 : 0), 1, '#6a5a48'); }, 4, true),
    fuse: bake(() => { R(16, 30, 32, 22, '#6a8a9a'); R(16, 30, 32, 4, 'rgba(255,255,255,.35)'); R(10, 28, 8, 26, '#b0a080'); R(46, 28, 8, 26, '#b0a080'); PL('#ffb020', 2, 18, 41, 24, 36, 30, 46, 36, 36, 42, 46, 46, 41); }, 4, true),
    chair: bake(() => { R(16, 6, 32, 34, '#4a1418'); R(18, 8, 28, 30, '#5a1a1e'); R(10, 34, 44, 12, '#5a1a1e'); R(8, 26, 8, 20, '#4a1418'); R(48, 26, 8, 20, '#4a1418'); R(12, 46, 4, 18, '#2a1810'); R(48, 46, 4, 18, '#2a1810'); }, 8, true),
    lamp: bake(() => { R(31, 20, 2, 40, '#2a2420'); E(32, 61, 10, 3, '#2a2420'); PG('#ffcc50', 18, 4, 46, 4, 52, 22, 12, 22); PG('#d89a30', 15, 18, 49, 18, 52, 22, 12, 22); }, 4, true),
    clock: bake(() => { R(20, 4, 24, 60, '#2a1609'); PG('#2a1609', 16, 8, 48, 8, 44, 0, 20, 0); R(22, 24, 20, 2, '#3e2414'); E(32, 14, 9, 9, '#c8bc9c'); PL('#111', 1.2, 32, 14, 32, 8); PL('#111', 1.2, 32, 14, 36, 16); R(26, 30, 12, 24, '#0c0806'); E(32, 48, 3.5, 3.5, '#a08030'); PL('#806020', 1, 32, 30, 32, 46); }, 8, true),
    plant: bake(() => { PG('#5a3020', 22, 46, 42, 46, 39, 64, 25, 64); R(20, 44, 24, 4, '#6a3a26'); PL('#3a2a16', 1.5, 32, 46, 26, 22, 16, 18); PL('#3a2a16', 1.5, 32, 46, 36, 18, 46, 26); PL('#3a2a16', 1.5, 31, 46, 31, 12); E(16, 20, 4, 2, '#3a3a1e', .8); E(46, 28, 4, 2, '#3a3a1e', -.6); E(31, 12, 3, 2, '#3a3a1e'); }, 8, true),
    table: bake(() => { PG('#cfc8b8', 2, 34, 62, 34, 62, 46, 2, 46); R(2, 46, 60, 4, '#9a9488'); R(6, 50, 5, 14, '#2a1810'); R(53, 50, 5, 14, '#2a1810'); for (const x of [18, 31, 44]) { R(x, 20, 3, 14, '#e8e0cc'); E(x + 1.5, 17, 1.6, 3, '#ffd040'); } }, 6, true),
    crate: bake(() => { R(8, 22, 48, 42, '#5a4228'); for (let y = 30; y < 64; y += 9) R(8, y, 48, 1, '#3a2a18'); PL('#3a2a18', 3, 10, 24, 54, 62); SR(9, 23, 46, 40, '#3a2a18', 2); }, 10, true),
    desk: bake(() => { R(4, 36, 56, 6, '#3a2414'); R(6, 42, 5, 22, '#2a1810'); R(53, 42, 5, 22, '#2a1810'); R(16, 22, 32, 14, '#1a1a1c'); R(12, 20, 40, 3, '#2e2e32'); R(22, 6, 20, 15, '#e0d8c4'); for (let k = 0; k < 3; k++) R(24, 9 + k * 3, 16, 1, '#7a7060'); for (let r = 0; r < 3; r++) for (let c = 0; c < 7; c++) E(19 + c * 4.3, 26 + r * 3.4, 1.2, 1.1, '#a8a498'); E(52, 30, 3, 3, '#c09030'); }, 6, true),
    splat: bake(() => { E(32, 60, 24, 3.6, '#3d0608'); E(26, 60, 12, 2.4, '#540a0c'); E(50, 61, 5, 1.6, '#3d0608'); E(10, 60, 3, 1.2, '#3d0608'); }, 4, true),
    barrel: bake(() => { R(14, 16, 36, 48, '#4a3220'); for (let x = 18; x < 50; x += 7) R(x, 16, 1, 48, '#36241a'); for (const y of [20, 38, 56]) R(13, y, 38, 4, '#2a2a2a'); E(32, 16, 18, 4, '#5a4030'); }, 10, true),
    boiler: bake(() => { R(8, 8, 48, 56, '#2d2e32'); R(8, 8, 8, 56, '#3e4046'); for (let y = 12; y < 64; y += 12) for (let x = 12; x < 56; x += 8) E(x, y, .9, .9, '#5a5c62'); R(26, 0, 6, 10, '#3a3c40'); R(40, 0, 5, 10, '#3a3c40'); E(44, 20, 6, 6, '#c0b090'); PL('#200', 1, 44, 20, 47, 17); R(20, 42, 24, 14, '#120808'); for (let k = 0; k < 6; k++) E(23 + k * 3.6, 51 + (k % 2) * 2, 1.8, 1.4, k % 2 ? '#ff6a20' : '#ffa030'); }, 8, true),
    altar: bake(() => { R(6, 34, 52, 30, '#4a4848'); R(2, 30, 60, 6, '#5a5858'); R(22, 36, 20, 26, '#3a0a10'); R(22, 36, 20, 2, '#8a6a30'); for (const x of [10, 50]) { R(x, 16, 4, 14, '#e8e0cc'); E(x + 2, 13, 1.8, 3.2, '#ffd040'); } }, 10, true),
    pew: bake(() => { R(2, 22, 60, 5, '#3a2414'); R(2, 40, 60, 6, '#3a2414'); R(4, 22, 4, 42, '#2a1810'); R(56, 22, 4, 42, '#2a1810'); R(30, 27, 4, 13, '#2a1810'); }, 10, true),
  };
  SP.brass = bake(() => keyArt('#d8aa3a', '#8a6a20'), 4, true); SP.silver = bake(() => keyArt('#c8ccd4', '#70747c'), 4, true); SP.iron = bake(() => keyArt('#6e6864', '#3a3634'), 4, true);
  function keyArt(c, d) { tg.strokeStyle = c; tg.lineWidth = 5; tg.beginPath(); tg.arc(20, 40, 9, 0, TAU); tg.stroke(); PL(c, 5, 29, 40, 56, 40); R(46, 40, 4, 10, c); R(52, 40, 3, 7, c); PL(d, 1, 30, 42, 55, 42); }

  /* ------------------------------------------------------------------ sound: all synthesised, quiet by default */
  const A = { on: kit.load('sound', true), ctx: null };
  function aInit() {
    if (A.ctx) { if (A.ctx.state === 'suspended') A.ctx.resume().catch(() => {}); return; }
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    let c; try { c = new AC(); } catch (_) { return; }
    A.ctx = c; A.out = c.createGain(); A.out.gain.value = A.on ? .45 : 0;
    const comp = c.createDynamicsCompressor(); A.out.connect(comp); comp.connect(c.destination);
    const nb = c.createBuffer(1, c.sampleRate * 2, c.sampleRate), d = nb.getChannelData(0); let last = 0;
    for (let i = 0; i < d.length; i++) { const w = M.random() * 2 - 1; d[i] = i & 1 ? w : (last = (last + .04 * w) / 1.04) * 3.5; }
    A.nb = nb;
    const rs = c.createBufferSource(); rs.buffer = nb; rs.loop = true; const rf = c.createBiquadFilter(); rf.type = 'lowpass'; rf.frequency.value = 1100;
    A.rainG = c.createGain(); A.rainG.gain.value = .05; rs.connect(rf); rf.connect(A.rainG); A.rainG.connect(A.out); rs.start();
    const dg = c.createGain(); dg.gain.value = .035; [43.65, 44.2, 65.4].forEach(f => { const o = c.createOscillator(); o.frequency.value = f; o.connect(dg); o.start(); });
    const lfo = c.createOscillator(); lfo.frequency.value = .07; const lg = c.createGain(); lg.gain.value = .02; lfo.connect(lg); lg.connect(dg.gain); lfo.start(); dg.connect(A.out);
  }
  function aOut(pan) { if (pan == null || !A.ctx.createStereoPanner) return A.out; const p = A.ctx.createStereoPanner(); p.pan.value = clamp(pan, -1, 1); p.connect(A.out); return p; }
  function env(gn, t, a, pk, dur) { gn.gain.setValueAtTime(.0001, t); gn.gain.exponentialRampToValueAtTime(M.max(.0002, pk), t + a); gn.gain.exponentialRampToValueAtTime(.0001, t + dur); }
  function tone(f, dur, o = {}) {
    if (!A.ctx || !A.on) return; const c = A.ctx, t = c.currentTime + (o.at || 0);
    const os = c.createOscillator(); os.type = o.type || 'sine'; os.frequency.setValueAtTime(f, t); if (o.to) os.frequency.exponentialRampToValueAtTime(o.to, t + dur);
    const gn = c.createGain(); env(gn, t, o.a || .005, o.g || .1, dur); let n = os;
    if (o.lp) { const fl = c.createBiquadFilter(); fl.type = 'lowpass'; fl.frequency.value = o.lp; os.connect(fl); n = fl; }
    n.connect(gn); gn.connect(aOut(o.pan)); os.start(t); os.stop(t + dur + .05);
  }
  function noise(dur, o = {}) {
    if (!A.ctx || !A.on) return; const c = A.ctx, t = c.currentTime + (o.at || 0);
    const s = c.createBufferSource(); s.buffer = A.nb; const fl = c.createBiquadFilter(); fl.type = o.ft || 'lowpass'; fl.frequency.setValueAtTime(o.f || 1000, t); fl.Q.value = o.q || 1;
    if (o.to) fl.frequency.exponentialRampToValueAtTime(o.to, t + dur);
    const gn = c.createGain(); env(gn, t, o.a || .004, o.g || .1, dur); s.connect(fl); fl.connect(gn); gn.connect(aOut(o.pan)); s.start(t, M.random()); s.stop(t + dur + .05);
  }
  const SND = {
    shot() { noise(.32, { f: 2400, to: 300, g: .55 }); tone(150, .25, { to: 40, g: .4, type: 'triangle' }); noise(1.1, { f: 500, to: 100, g: .12, a: .02, at: .03 }); },
    empty() { tone(1800, .03, { g: .08, type: 'square' }); },
    reload() { [0, .3, .6, 1.05].forEach((t, i) => tone(i === 3 ? 900 : 1500, .04, { at: t, g: .06, type: 'square' })); },
    step(hard) { noise(.08, { f: hard ? 900 : 380, g: hard ? .06 : .08 }); },
    door() { tone(70, .7, { to: 96, type: 'sawtooth', g: .05, lp: 500, a: .05 }); tone(110, .5, { to: 82, type: 'sawtooth', g: .03, lp: 900, at: .15 }); noise(.25, { f: 300, g: .1, at: .55 }); },
    grind() { tone(45, 2.2, { to: 60, type: 'sawtooth', g: .08, lp: 300, a: .2 }); noise(2.2, { f: 700, ft: 'bandpass', q: 2, g: .08, a: .2 }); },
    locked() { [0, .13].forEach(t => { noise(.07, { f: 1200, g: .14, at: t, ft: 'bandpass', q: 3 }); tone(300, .06, { at: t, g: .06, type: 'square' }); }); },
    pick() { [660, 880, 1320].forEach((f, i) => tone(f, .25, { at: i * .07, g: .06, type: 'triangle' })); },
    key() { [523, 784, 1046, 1568].forEach((f, i) => tone(f, .5, { at: i * .09, g: .06, type: 'triangle' })); },
    hurt() { tone(90, .3, { to: 50, g: .35, type: 'triangle' }); noise(.2, { f: 600, g: .15 }); },
    groan(pan, v, deep) { const f = (deep ? 50 : 80) + M.random() * 25; tone(f, 1.2, { to: f * .7, type: 'sawtooth', g: .07 * v, lp: 600, a: .15, pan }); tone(f * 1.5, .9, { to: f, type: 'sawtooth', g: .035 * v, lp: 900, a: .2, pan }); },
    screech(pan, v) { tone(900, .35, { to: 380, type: 'sawtooth', g: .05 * v, lp: 2600, pan }); noise(.3, { f: 2500, ft: 'bandpass', q: 2, g: .06 * v, pan }); },
    die(pan) { tone(160, .9, { to: 40, type: 'sawtooth', g: .08, lp: 700, pan }); noise(.6, { f: 400, to: 80, g: .12, pan }); },
    hit(pan) { noise(.1, { f: 500, g: .22, pan }); tone(110, .12, { g: .15, to: 60, pan }); },
    stinger() { [0, 1, 6, 11].forEach(s => tone(220 * 2 ** (s / 12), 1.6, { type: 'sawtooth', g: .03, lp: 1600, a: .02 })); noise(1.2, { f: 3000, to: 900, ft: 'bandpass', g: .08 }); tone(55, 1.8, { g: .22 }); },
    thunder(near) { noise(3, { f: near ? 500 : 220, to: 40, g: near ? .5 : .3, a: .04 }); noise(1.4, { f: 120, g: .3, at: .1, a: .2 }); },
    heart() { tone(62, .15, { g: .3, to: 40 }); tone(56, .15, { g: .22, to: 36, at: .22 }); },
    type() { for (let i = 0; i < 9; i++) noise(.03, { f: 2600, ft: 'highpass', g: .12, at: i * .07 + M.random() * .03 }); tone(2100, .7, { at: .72, g: .07, type: 'triangle' }); },
    buzz() { tone(60, 1.2, { type: 'sawtooth', g: .06, lp: 400 }); tone(120, 1.2, { type: 'square', g: .02, lp: 800 }); },
    power() { tone(50, 3, { to: 120, type: 'sawtooth', g: .08, lp: 600, a: .5 }); [0, 4, 7, 12].forEach((s, i) => tone(262 * 2 ** (s / 12), 1.2, { at: .6 + i * .15, g: .05, type: 'triangle' })); },
    bell() { tone(196, 3.5, { g: .16 }); tone(196 * 2.76, 2.2, { g: .05 }); tone(196 * 5.4, 1.2, { g: .03 }); },
    swing() { noise(.15, { f: 900, to: 200, g: .12, ft: 'bandpass' }); },
    slam() { noise(.7, { f: 300, to: 60, g: .55 }); tone(55, .6, { g: .4 }); },
    drink() { [0, .12, .24].forEach(t => tone(300 + M.random() * 80, .1, { at: t, g: .06, to: 200 })); tone(523, .6, { at: .4, g: .05, type: 'triangle' }); },
  };
  function setSound(on) { A.on = on; kit.save('sound', on); if (A.ctx) A.out.gain.setTargetAtTime(on ? .45 : 0, A.ctx.currentTime, .05); }

  /* ------------------------------------------------------------------ world state */
  let G = null, state = 'title', ov = null, diff = kit.load('diff', 'normal');
  const lm = new Uint8Array(MW * 4 * MH * 4), LS = 4, LW = MW * 4, LH = MH * 4;
  const lmAt = (x, y) => { const lx = (x * LS) | 0, ly = (y * LS) | 0; return lx < 0 || ly < 0 || lx >= LW || ly >= LH ? 0 : lm[ly * LW + lx]; };
  function wallAt(x, y) { const t = grid[(y | 0) * MW + (x | 0)]; return t > 0 && t < 20; }
  function lightLos(x0, y0, x1, y1) { const dx = x1 - x0, dy = y1 - y0, n = M.ceil(M.hypot(dx, dy) * 4); for (let i = 1; i < n; i++) if (wallAt(x0 + dx * i / n, y0 + dy * i / n)) return false; return true; }
  function buildLight() {
    const pw = G && G.flags.power;
    for (let ly = 0; ly < LH; ly++) for (let lx = 0; lx < LW; lx++) {
      const wx = (lx + .5) / LS, wy = (ly + .5) / LS, ci = (wy | 0) * MW + (wx | 0);
      let v = AMB[ci] + (pw ? PWB[ci] : 0);
      for (const L of LIGHTS) { const dx = wx - L[0], dy = wy - L[1], d2 = dx * dx + dy * dy; if (d2 < L[2] * L[2]) { const f = 1 - M.sqrt(d2) / L[2]; if (lightLos(L[0], L[1], wx, wy)) v += L[3] * f * f; } }
      lm[ly * LW + lx] = M.min(255, v * 255);
    }
  }
  let ents = [], mons = [];
  function newWorld(df) {
    resetGrid(); TEX[8] = FUSE[0];
    ents = SPAWN.map((s, id) => {
      if (s[0] === 'm') { const t = MT[s[1]]; return { id, k: 'm', type: s[1], x: s[2], y: s[3], sx: s[2], sy: s[3], tag: s[4] || '', hp: s[1] === 2 && df === 'easy' ? 7 : t.hp, st: s[4] ? 3 : 0, size: t.size, tex: null, hurt: 0, stun: 0, atk: 0, wind: 0, walk: 0, see: false, losT: M.random() * .3, lost: 0, lx: s[2], ly: s[3], gt: 2 + M.random() * 6, a: 0 }; }
      if (s[0] === 'i') return { id, k: 'i', name: s[1], x: s[2], y: s[3], note: s[4], size: ITEM[s[1]][1], tex: SP[s[1]], taken: false };
      const d = DECO[s[1]]; return { id, k: 'd', name: s[1], x: s[2], y: s[3], size: d[0], solid: d[1], tex: SP[s[1]], use: s[1] === 'desk' };
    });
    mons = ents.filter(e => e.k === 'm');
    mons.forEach(m => { m.tex = monTex(m); });
    G = {
      diff: df, flags: {}, ev: [], msg: '', msgT: 0, sting: 0, dark: 0, flick: 4, flickT: 0, storm: 5, flash: 0, thunder: 0, phantom: null, shake: 0, sealed: 0,
      p: { x: 13.5, y: 2.5, a: PI / 2, hp: 100, clip: CLIP, ammo: 6, med: 0, brass: 0, silver: 0, iron: 0, fuses: 0, fin: 0, notes: [], kills: 0, time: 0, saves: 0,
        cool: 0, recoil: 0, muzzle: 0, hurtT: 0, reloadT: 0, bob: 0, stepD: 0, beat: 0, dying: 0, safeT: 0 },
    };
    flowDirty = true;
    return G;
  }
  function monTex(m) { const set = m.type === 0 ? SP.sh : m.type === 1 ? SP.cr : SP.wa; if (m.st === 2) return m.type === 0 ? SP.shd : m.type === 1 ? SP.crd : SP.wad; return m.wind > 0 ? set[2] : set[(m.walk | 0) & 1]; }

  function snapshot() {
    const p = G.p;
    return {
      v: 1, diff: G.diff,
      p: { x: +p.x.toFixed(2), y: +p.y.toFixed(2), a: +p.a.toFixed(3), hp: M.ceil(p.hp), clip: p.clip, ammo: p.ammo, med: p.med, brass: p.brass, silver: p.silver, iron: p.iron, fuses: p.fuses, fin: p.fin, notes: p.notes.slice(), kills: p.kills, time: M.round(p.time), saves: p.saves },
      taken: ents.filter(e => e.k === 'i' && e.taken).map(e => e.id),
      dead: mons.filter(m => m.st === 2).map(m => [m.id, +m.x.toFixed(2), +m.y.toFixed(2)]),
      doors: DOORS.filter(i => dTgt[i] === 1 && i !== CHAPEL_DOOR || (i === CHAPEL_DOOR && (dTgt[i] === 1 || G.sealed))),
      flags: Object.assign({}, G.flags), seen: Array.from(seen).join(''),
    };
  }
  function writeSave() { kit.save('slot', snapshot()); }
  function loadSave(sv) {
    newWorld(sv.diff === 'easy' ? 'easy' : 'normal');
    const p = G.p; Object.assign(p, sv.p); p.notes = (sv.p.notes || []).slice();
    (sv.taken || []).forEach(id => { const e = ents[id]; if (e) e.taken = true; });
    (sv.dead || []).forEach(([id, x, y]) => { const m = ents[id]; if (m && m.k === 'm') { m.st = 2; m.x = x; m.y = y; m.tex = monTex(m); } });
    (sv.doors || []).forEach(i => { if (grid[i] >= 20) { dTgt[i] = 1; dOpen[i] = 1; } });
    G.flags = Object.assign({}, sv.flags || {});
    if (G.flags.pantry) { grid[PANTRY_DOOR] = 21; dTgt[PANTRY_DOOR] = dOpen[PANTRY_DOOR] = 1; mons.forEach(m => { if (m.tag === 'pantry' && m.st !== 2) { m.st = 0; m.x = m.sx; m.y = m.sy; } }); }
    TEX[8] = FUSE[clamp(p.fin, 0, 3)];
    if (G.flags.power) { dTgt[GATE] = dOpen[GATE] = 1; mons.forEach(m => { if (m.tag === 'final' && m.st !== 2) { m.st = 1; m.lx = p.x; m.ly = p.y; } }); }
    if (sv.seen && sv.seen.length === seen.length) for (let i = 0; i < seen.length; i++) seen[i] = sv.seen.charCodeAt(i) === 49 ? 1 : 0;
    mons.forEach(m => { m.tex = monTex(m); });
  }

  /* ------------------------------------------------------------------ rendering */
  let RW = 0, RH = 0, img = null, u32 = null, zbuf = null, wTop = null, wBot = null, mask = null, PLEN = .66, FOC = 1;
  const off = document.createElement('canvas'), og = off.getContext('2d');
  let qual = document.documentElement.classList.contains('perf-lite') ? .85 : 1;
  const FOG = new Uint16Array(256), ATT = new Uint16Array(256);
  for (let i = 0; i < 256; i++) { const d = i / 10; FOG[i] = 256 * M.exp(-d * .07); ATT[i] = 256 / (1 + d * d * .085) * M.min(1, .55 + d * .5); }
  let V = { x: 0, y: 0, w: 860, h: 560 }, D = null, portrait = false, touchUI = !!kit.phone, UI = 1;
  const B = {};
  const vig = document.createElement('canvas'), rvig = document.createElement('canvas');
  vig.width = vig.height = rvig.width = rvig.height = 256;
  (() => {
    for (const [cv, c0, c1] of [[vig, 'rgba(0,0,0,0)', 'rgba(0,0,0,.85)'], [rvig, 'rgba(120,0,0,0)', 'rgba(150,0,0,.75)']]) {
      const x = cv.getContext('2d'), gr = x.createRadialGradient(128, 128, 60, 128, 128, 182); gr.addColorStop(0, c0); gr.addColorStop(1, c1); x.fillStyle = gr; x.fillRect(0, 0, 256, 256);
    }
  })();

  function layout() {
    const W = S.W, H = S.H;
    portrait = H > W * 1.12;
    if (portrait) { const dk = clamp(H - W * 1.02, M.min(230, H * .45), H * .52); V = { x: 0, y: 0, w: W, h: H - dk }; D = { x: 0, y: H - dk, w: W, h: dk }; UI = clamp(W / 430, .72, 1.1); }
    else { V = { x: 0, y: 0, w: W, h: H }; D = null; UI = clamp(M.min(V.w / 760, V.h / 470), .72, 1.3); }
    let rw = M.round(clamp(V.w / (V.w < 600 ? 2 : 2.5), 150, V.w > 1000 ? 384 : 320) * qual), rh = M.round(rw * V.h / V.w);
    if (rh > 230) { rh = 230; rw = M.round(rh * V.w / V.h); }
    rw = M.max(96, rw); rh = M.max(80, rh);
    if (rw !== RW || rh !== RH) {
      RW = rw; RH = rh; off.width = RW; off.height = RH; img = og.createImageData(RW, RH); u32 = new Uint32Array(img.data.buffer);
      zbuf = new Float32Array(RW); wTop = new Int16Array(RW); wBot = new Int16Array(RW); mask = new Uint8Array(RW * RH);
      const cx = RW * .5, cy = RH * .54, rx = RW * .36, ry = M.min(RH * .5, RW * .3);
      for (let y = 0; y < RH; y++) for (let x = 0; x < RW; x++) {
        const dx = (x - cx) / rx, dy = (y - cy) / ry, d = M.sqrt(dx * dx + dy * dy);
        const v = d < 1 ? .2 + .8 * M.pow(1 - d * d, 1.3) + (d < .35 ? .15 * (1 - d / .35) : 0) : M.max(.05, .2 - (d - 1) * .2);
        mask[y * RW + x] = M.min(255, v * 230);
      }
    }
    PLEN = .66 * clamp((RW / RH) / 1.55, .72, 1.12); FOC = (RW / 2) / PLEN;
    const u = UI;
    // top-right buttons
    const br = (touchUI ? 21 : 17) * u, by = V.y + br + 10 * u;
    B.pause = { x: V.x + V.w - br - 10 * u, y: by, r: br }; B.bag = { x: B.pause.x - br * 2.4, y: by, r: br }; B.snd = { x: B.bag.x - br * 2.4, y: by, r: br };
    if (portrait) {
      const cy = D.y + 70 * u + (D.h - 70 * u) / 2;
      B.joy = { x: D.w * .24, y: cy, r: clamp(D.w * .15, 44, 70) };
      B.shoot = { x: D.w * .8, y: cy - 8 * u, r: clamp(D.w * .11, 36, 52) };
      B.use = { x: D.w * .57, y: cy + 34 * u, r: clamp(D.w * .08, 28, 40) };
    } else {
      B.joy = { x: V.x + 100 * u, y: V.y + V.h - 100 * u, r: 58 * u };
      B.shoot = { x: V.x + V.w - 82 * u, y: V.y + V.h - 112 * u, r: 44 * u };
      B.use = { x: V.x + V.w - 178 * u, y: V.y + V.h - 70 * u, r: 32 * u };
    }
  }
  const fit0 = S.fit;
  S.fit = quiet => { const w = fill.clientWidth, hh = fill.clientHeight; if (w && hh) { S.W = M.max(200, w); S.H = M.max(200, hh); } fit0(true); layout(); if (!quiet) draw(); };

  const VIS = new Array(96), VD = new Float32Array(96);
  let hor = 0, lightAdd = 0, flashI = 1;
  function render() {
    const p = G.p, cs = M.cos(p.a), sn = M.sin(p.a), plx = -sn * PLEN, ply = cs * PLEN, red = RED();
    hor = (RH >> 1) + (red ? 0 : M.round(M.sin(p.bob * 2) * RH * .01)) + (p.dying > 0 ? M.round(-p.dying * RH * .25) : 0);
    const HF = FOC * .5, fl = flashI, lt = lightAdd | 0;
    const pcell = (p.y | 0) * MW + (p.x | 0); seen[pcell] = 1;
    for (let x = 0; x < RW; x++) {
      const cam = 2 * x / RW - 1, rdx = cs + plx * cam, rdy = sn + ply * cam;
      let mx = p.x | 0, my = p.y | 0;
      const ddx = rdx === 0 ? 1e30 : M.abs(1 / rdx), ddy = rdy === 0 ? 1e30 : M.abs(1 / rdy);
      let sx, sy, sdx, sdy;
      if (rdx < 0) { sx = -1; sdx = (p.x - mx) * ddx; } else { sx = 1; sdx = (mx + 1 - p.x) * ddx; }
      if (rdy < 0) { sy = -1; sdy = (p.y - my) * ddy; } else { sy = 1; sdy = (my + 1 - p.y) * ddy; }
      let side = 0, perp = 30, wx = 0, tid = 1, steps = 0;
      while (steps++ < 80) {
        if (sdx < sdy) { sdx += ddx; mx += sx; side = 0; } else { sdy += ddy; my += sy; side = 1; }
        if (mx < 0 || my < 0 || mx >= MW || my >= MH) { perp = side ? sdy - ddy : sdx - ddx; break; }
        const ci = my * MW + mx, t = grid[ci];
        if (t === 0) { seen[ci] = 1; continue; }
        if (t >= 20) {
          const o = dOpen[ci]; seen[ci] = 1;
          if (o >= 1) continue;
          if (dVert[ci] && side === 0) { const d = sdx - ddx * .5; if (d < sdy) { const hy = p.y + d * rdy, fr = hy - M.floor(hy); if (fr >= o) { perp = d; wx = fr - o; tid = DTEX[t - 20]; break; } } }
          else if (!dVert[ci] && side === 1) { const d = sdy - ddy * .5; if (d < sdx) { const hx = p.x + d * rdx, fr = hx - M.floor(hx); if (fr >= o) { perp = d; wx = fr - o; tid = DTEX[t - 20]; side = 1; break; } } }
          continue;
        }
        seen[ci] = 1; tid = t;
        perp = side === 0 ? sdx - ddx : sdy - ddy;
        wx = side === 0 ? p.y + perp * rdy : p.x + perp * rdx; wx -= M.floor(wx);
        if ((side === 0 && rdx > 0) || (side === 1 && rdy < 0)) wx = 1 - wx;
        break;
      }
      if (perp < .02) perp = .02;
      zbuf[x] = perp;
      const lh = FOC / perp, top = hor - lh * .5, bot = hor + lh * .5;
      const ys = top < 0 ? 0 : M.ceil(top), ye = bot > RH ? RH : M.ceil(bot);
      wTop[x] = ys; wBot[x] = ye > ys ? ye : ys;
      const tex = TEX[tid]; const tx = M.min(63, (wx * 64) | 0);
      const di = perp * 10 < 255 ? (perp * 10) | 0 : 255;
      let amb = (lmAt(p.x + rdx * (perp - .04), p.y + rdy * (perp - .04)) * FOG[di] >> 8) + lt;
      if (side) amb = amb * 205 >> 8;
      if (tid === 7 || tid === 10) amb = M.max(amb, (tid === 10 ? 110 : 60) * FOG[di] >> 8) + lt;
      const fk = (fl * ATT[di] * (side ? .85 : 1)) | 0;
      const step = 64 / lh; let tp = (ys - top) * step;
      for (let y = ys, o = ys * RW + x; y < ye; y++, o += RW) {
        const c = tex[(((tp | 0) & 63) << 6) + tx]; tp += step;
        let L; if ((c >>> 24) === 254) L = 256; else { L = amb + (fk * mask[o] >> 8); if (L > 300) L = 300; }
        const r = (c & 255) * L >> 8, gg = (c >> 8 & 255) * L >> 8, b = (c >> 16 & 255) * L >> 8;
        u32[o] = 0xff000000 | (b > 255 ? 255 : b) << 16 | (gg > 255 ? 255 : gg) << 8 | (r > 255 ? 255 : r);
      }
    }
    // floor and ceiling, row by row
    const rdx0 = cs - plx, rdy0 = sn - ply, rdx1 = cs + plx, rdy1 = sn + ply;
    for (let y = 0; y < RH; y++) {
      const isF = y > hor, pd = isF ? y - hor : hor - y, row = y * RW;
      if (pd < 1) { for (let x = 0; x < RW; x++) if (y < wTop[x] || y >= wBot[x]) u32[row + x] = 0xff000000; continue; }
      const rd = HF / pd, di = rd * 10 < 255 ? (rd * 10) | 0 : 255, fogv = FOG[di], fk = (fl * ATT[di] * (isF ? 1 : .7)) | 0, cm = isF ? 256 : 170;
      let fx = p.x + rd * rdx0, fy = p.y + rd * rdy0; const stx = rd * (rdx1 - rdx0) / RW, sty = rd * (rdy1 - rdy0) / RW;
      for (let x = 0; x < RW; x++, fx += stx, fy += sty) {
        if (isF ? y < wBot[x] : y >= wTop[x]) continue;
        const cx = fx | 0, cy = fy | 0;
        if (fx < 0 || fy < 0 || cx >= MW || cy >= MH) { u32[row + x] = 0xff000000; continue; }
        const ci = cy * MW + cx, tex = isF ? FT[FL[ci]] : CT[CL[ci]];
        const c = tex[((((fy * 64) | 0) & 63) << 6) + (((fx * 64) | 0) & 63)];
        let L = (((lm[((fy * LS) | 0) * LW + ((fx * LS) | 0)] * fogv >> 8) + lt) * cm >> 8) + (fk * mask[row + x] >> 8); if (L > 300) L = 300;
        const r = (c & 255) * L >> 8, gg = (c >> 8 & 255) * L >> 8, b = (c >> 16 & 255) * L >> 8;
        u32[row + x] = 0xff000000 | (b > 255 ? 255 : b) << 16 | (gg > 255 ? 255 : gg) << 8 | (r > 255 ? 255 : r);
      }
    }
    // sprites
    let n = 0;
    const consider = e => {
      const dx = e.x - p.x, dy = e.y - p.y, depth = dx * cs + dy * sn;
      if (depth < .2 || depth > 18 || n >= 96) return;
      let i = n++; while (i > 0 && VD[i - 1] < depth) { VD[i] = VD[i - 1]; VIS[i] = VIS[i - 1]; i--; } VD[i] = depth; VIS[i] = e;
    };
    for (let k = 0; k < ents.length; k++) { const e = ents[k]; if ((e.k === 'i' && e.taken) || (e.k === 'm' && e.st === 3)) continue; consider(e); }
    if (G.phantom) consider(G.phantom);
    const now = performance.now();
    for (let k = 0; k < n; k++) {
      const e = VIS[k], depth = VD[k], dx = e.x - p.x, dy = e.y - p.y, lat = -dx * sn + dy * cs;
      const scrX = (RW / 2) * (1 + lat / (depth * PLEN)), sz = e.size * FOC / depth, bot = hor + HF / depth, top = bot - sz, x0 = scrX - sz / 2;
      const xs = M.max(0, M.ceil(x0)), xe = M.min(RW, M.ceil(x0 + sz)); if (xs >= xe) continue;
      const ys = M.max(0, M.ceil(top)), ye = M.min(RH, M.ceil(bot)); if (ys >= ye) continue;
      const di = depth * 10 < 255 ? (depth * 10) | 0 : 255, tex = e.tex, kx = 64 / sz;
      let amb = (lmAt(e.x, e.y) * FOG[di] >> 8) + lt;
      if (e.k === 'i' || e.use) amb = M.max(amb, (red ? 70 : 55 + 25 * M.sin(now / 260 + e.id))) | 0;
      if (e.ghost) amb = (e.ghost * 170) | 0;
      const fk = e.ghost ? 0 : (fl * ATT[di]) | 0, hurt = e.hurt > 0;
      for (let x = xs; x < xe; x++) {
        if (depth >= zbuf[x]) continue;
        const tx = ((x - x0) * kx) | 0; if (tx < 0 || tx > 63) continue;
        for (let y = ys, o = ys * RW + x; y < ye; y++, o += RW) {
          const c = tex[(M.min(63, ((y - top) * kx) | 0) << 6) + tx]; if (!c) continue;
          let L; if ((c >>> 24) === 254) L = 256; else { L = amb + (fk * mask[o] >> 8); if (L > 300) L = 300; }
          let r = (c & 255) * L >> 8, gg = (c >> 8 & 255) * L >> 8, b = (c >> 16 & 255) * L >> 8;
          if (hurt) { r += 110; gg += 20; }
          u32[o] = 0xff000000 | (b > 255 ? 255 : b) << 16 | (gg > 255 ? 255 : gg) << 8 | (r > 255 ? 255 : r);
        }
      }
    }
    og.putImageData(img, 0, 0);
  }

  /* ------------------------------------------------------------------ HUD */
  const font = (s, w = 600) => `${w} ${M.round(s)}px system-ui, sans-serif`;
  function rr(x, y, w, hh, r) { g.beginPath(); if (g.roundRect) g.roundRect(x, y, w, hh, r); else g.rect(x, y, w, hh); }
  function ecg(ph) {
    if (ph < .1) return 0; if (ph < .16) return M.sin((ph - .1) / .06 * PI) * .12;
    if (ph < .2) return 0; if (ph < .22) return -(ph - .2) / .02 * .2; if (ph < .25) return -.2 + (ph - .22) / .03 * 1.2;
    if (ph < .28) return 1 - (ph - .25) / .03 * 1.35; if (ph < .31) return -.35 + (ph - .28) / .03 * .35;
    if (ph < .44) return 0; if (ph < .6) return M.sin((ph - .44) / .16 * PI) * .25; return 0;
  }
  function statusBar(x, y, u, now) {
    const p = G.p, hpk = p.hp / 100, col = hpk > .66 ? '#5ee07a' : hpk > .33 ? '#f2c94c' : '#ff4d4d';
    const w = 330 * u, hh = 50 * u;
    rr(x, y, w, hh, 10 * u); g.fillStyle = 'rgba(8,4,4,.62)'; g.fill(); g.strokeStyle = 'rgba(255,220,200,.12)'; g.lineWidth = 1; g.stroke();
    // heartbeat
    const ex = x + 8 * u, ey = y + 6 * u, ew = 92 * u, eh = 26 * u;
    g.fillStyle = 'rgba(0,0,0,.45)'; g.fillRect(ex, ey, ew, eh);
    const bps = (hpk > .66 ? 68 : hpk > .33 ? 96 : 132) / 60, t = p.time * bps;
    g.strokeStyle = col; g.lineWidth = 1.6 * u; g.beginPath();
    for (let i = 0; i <= 46; i++) { const ph = ((t - (46 - i) * .028) % 1 + 1) % 1, yy = ey + eh * .62 - ecg(ph) * eh * .55; if (i) g.lineTo(ex + i / 46 * ew, yy); else g.moveTo(ex, yy); }
    g.stroke();
    g.font = font(9 * u, 800); g.fillStyle = col; g.textAlign = 'left'; g.textBaseline = 'alphabetic';
    g.fillText(hpk > .66 ? 'FINE' : hpk > .33 ? 'CAUTION' : 'DANGER', ex, y + hh - 6 * u);
    if (p.med) { g.fillStyle = '#9fe0a8'; g.textAlign = 'right'; g.fillText((touchUI ? 'TAP: ' : 'H: ') + 'TONIC x' + p.med, ex + ew, y + hh - 6 * u); }
    B.heart = { x: ex, y: ey, w: ew, h: hh - 6 * u };
    // revolver cylinder
    const cx = x + 128 * u, cy = y + hh / 2, cr = 15 * u;
    g.fillStyle = '#2a2a30'; g.beginPath(); g.arc(cx, cy, cr + 3 * u, 0, TAU); g.fill();
    for (let k = 0; k < CLIP; k++) { const a = -PI / 2 + k * TAU / CLIP; g.fillStyle = k < p.clip ? '#d8b25a' : '#0d0d10'; g.beginPath(); g.arc(cx + M.cos(a) * cr * .62, cy + M.sin(a) * cr * .62, 4.2 * u, 0, TAU); g.fill(); }
    if (p.reloadT > 0) { g.strokeStyle = '#fff'; g.lineWidth = 2 * u; g.beginPath(); g.arc(cx, cy, cr + 5 * u, -PI / 2, -PI / 2 + TAU * (1 - p.reloadT / RELOAD)); g.stroke(); }
    B.cyl = { x: cx - cr - 6 * u, y: y, w: cr * 2 + 50 * u, h: hh };
    g.font = font(15 * u, 800); g.fillStyle = p.ammo ? '#eadfd4' : '#a05050'; g.textAlign = 'left'; g.textBaseline = 'middle';
    g.fillText('+' + p.ammo, cx + cr + 8 * u, cy);
    // keys
    const kx = x + 200 * u;
    [['brass', '#d8aa3a'], ['silver', '#c8ccd4'], ['iron', '#8a8480']].forEach(([k, c], i) => {
      const xx = kx + i * 20 * u, yy = y + 16 * u; g.globalAlpha = p[k] ? 1 : .22; g.strokeStyle = c; g.lineWidth = 2.2 * u;
      g.beginPath(); g.arc(xx + 5 * u, yy, 3.6 * u, 0, TAU); g.moveTo(xx + 8.6 * u, yy); g.lineTo(xx + 16 * u, yy); g.moveTo(xx + 13.5 * u, yy); g.lineTo(xx + 13.5 * u, yy + 4 * u); g.stroke();
    });
    g.globalAlpha = 1;
    for (let i = 0; i < 3; i++) {
      const xx = kx + i * 20 * u, yy = y + 31 * u, have = i < p.fin + p.fuses, inst = i < p.fin;
      g.fillStyle = inst ? '#ffc040' : have ? '#8fb0c0' : 'rgba(255,255,255,.12)'; g.fillRect(xx + 2 * u, yy, 12 * u, 7 * u);
      g.fillStyle = have ? '#b0a080' : 'rgba(255,255,255,.08)'; g.fillRect(xx, yy - u, 3 * u, 9 * u); g.fillRect(xx + 13 * u, yy - u, 3 * u, 9 * u);
    }
    g.font = font(9 * u, 800); g.fillStyle = 'rgba(234,223,212,.6)'; g.textBaseline = 'alphabetic'; g.fillText('KEYS', kx + 62 * u, y + 19 * u); g.fillText('FUSES', kx + 62 * u, y + 40 * u);
  }
  function objective() {
    const p = G.p, f = G.flags;
    if (f.power) return 'The gate is open. Get out!';
    if (!p.notes.length && !p.fin && !p.fuses) return 'Find a way out of the house.';
    if (p.fuses && p.fin + p.fuses >= 3) return 'All fuses found. Insert them in the fuse box in the front hall.';
    return `Find the fuses: ${p.fin + p.fuses} of 3` + (p.fin ? ` (${p.fin} installed)` : '');
  }
  function circleBtn(b, fillC, label, icon) {
    g.beginPath(); g.arc(b.x, b.y, b.r, 0, TAU); g.fillStyle = fillC; g.fill(); g.strokeStyle = 'rgba(255,230,210,.35)'; g.lineWidth = 1.5; g.stroke();
    if (icon) icon(b); if (label) { g.fillStyle = '#fff'; g.font = font(b.r * .38, 800); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(label, b.x, b.y + (icon ? b.r * .42 : 0)); }
  }
  function drawHUD(now) {
    const p = G.p, u = UI, red = RED();
    // crosshair
    const cx = V.x + V.w / 2, cy = V.y + V.h / 2;
    g.fillStyle = 'rgba(255,240,220,.55)'; g.fillRect(cx - 1, cy - 1, 2, 2); g.fillRect(cx - 9 * u, cy - .5, 5 * u, 1); g.fillRect(cx + 4 * u, cy - .5, 5 * u, 1);
    // status and objective
    const sx = V.x + 10 * u, sy = portrait ? D.y + 10 * u : V.y + 10 * u;
    statusBar(sx, sy, u, now);
    g.font = font(12 * u, 600); g.textAlign = 'left'; g.textBaseline = 'top'; g.fillStyle = 'rgba(234,223,212,.78)';
    g.shadowColor = '#000'; g.shadowBlur = 4;
    const oy = sy + 58 * u;
    g.fillText(objective(), V.x + 12 * u, oy);
    // message and use prompt
    const my = V.y + V.h - (touchUI && !portrait ? 170 : 54) * u;
    if (G.msgT > 0) {
      g.globalAlpha = M.min(1, G.msgT * 2); g.font = font(15 * u, 600); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#f3e6d6';
      wrap(G.msg, cx, my, V.w * .8, 19 * u); g.globalAlpha = 1;
    }
    if (TG.kind && TG.label) {
      g.font = font(13 * u, 700); g.textAlign = 'center'; g.textBaseline = 'middle';
      const t = (touchUI ? 'USE: ' : 'F: ') + TG.label, w = g.measureText(t).width + 22 * u;
      g.shadowBlur = 0; rr(cx - w / 2, cy + 34 * u, w, 24 * u, 12 * u); g.fillStyle = 'rgba(10,5,5,.66)'; g.fill(); g.fillStyle = '#f3e6d6'; g.fillText(t, cx, cy + 46 * u);
    }
    g.shadowBlur = 0;
    // corner buttons
    circleBtn(B.pause, 'rgba(10,5,5,.55)', null, b => { g.fillStyle = '#eadfd4'; g.fillRect(b.x - b.r * .3, b.y - b.r * .35, b.r * .2, b.r * .7); g.fillRect(b.x + b.r * .1, b.y - b.r * .35, b.r * .2, b.r * .7); });
    circleBtn(B.bag, 'rgba(10,5,5,.55)', null, b => { g.strokeStyle = '#eadfd4'; g.lineWidth = 1.6; rr(b.x - b.r * .42, b.y - b.r * .18, b.r * .84, b.r * .6, 3); g.stroke(); g.beginPath(); g.arc(b.x, b.y - b.r * .18, b.r * .24, PI, 0); g.stroke(); });
    circleBtn(B.snd, 'rgba(10,5,5,.55)', null, b => {
      g.fillStyle = '#eadfd4'; g.beginPath(); g.moveTo(b.x - b.r * .45, b.y - b.r * .15); g.lineTo(b.x - b.r * .25, b.y - b.r * .15); g.lineTo(b.x, b.y - b.r * .4); g.lineTo(b.x, b.y + b.r * .4); g.lineTo(b.x - b.r * .25, b.y + b.r * .15); g.lineTo(b.x - b.r * .45, b.y + b.r * .15); g.fill();
      g.strokeStyle = '#eadfd4'; g.lineWidth = 1.6; g.beginPath();
      if (A.on) { g.arc(b.x + b.r * .05, b.y, b.r * .3, -.9, .9); g.moveTo(b.x + b.r * .25, b.y - b.r * .45); g.arc(b.x + b.r * .05, b.y, b.r * .5, -.9, .9); } else { g.moveTo(b.x + b.r * .15, b.y - b.r * .2); g.lineTo(b.x + b.r * .5, b.y + b.r * .2); g.moveTo(b.x + b.r * .5, b.y - b.r * .2); g.lineTo(b.x + b.r * .15, b.y + b.r * .2); }
      g.stroke();
    });
    if (touchUI) {
      const j = B.joy; g.beginPath(); g.arc(j.x, j.y, j.r, 0, TAU); g.fillStyle = 'rgba(0,0,0,.3)'; g.fill(); g.strokeStyle = 'rgba(255,230,210,.25)'; g.lineWidth = 2; g.stroke();
      g.beginPath(); g.arc(j.x + joy.x * j.r * .55, j.y + joy.y * j.r * .55, j.r * .42, 0, TAU); g.fillStyle = joy.id != null ? 'rgba(255,230,210,.35)' : 'rgba(255,230,210,.16)'; g.fill();
      circleBtn(B.shoot, p.clip || p.ammo ? 'rgba(140,22,22,.62)' : 'rgba(80,60,50,.62)', p.clip || p.ammo ? 'SHOOT' : 'SHOVE', b => { g.strokeStyle = 'rgba(255,255,255,.8)'; g.lineWidth = 2; g.beginPath(); g.arc(b.x, b.y - b.r * .12, b.r * .26, 0, TAU); g.moveTo(b.x - b.r * .42, b.y - b.r * .12); g.lineTo(b.x + b.r * .42, b.y - b.r * .12); g.moveTo(b.x, b.y - b.r * .54); g.lineTo(b.x, b.y + b.r * .3); g.stroke(); });
      circleBtn(B.use, TG.kind ? 'rgba(160,120,40,.7)' : 'rgba(50,40,34,.62)', 'USE');
      if (portrait && !G.turned) { g.font = font(11 * u, 600); g.fillStyle = 'rgba(234,223,212,.45)'; g.textAlign = 'center'; g.fillText('drag here or on the view to look', D.w * .7, D.y + D.h - 16 * u); }
    }
  }
  function wrap(t, x, y, mw, lh) {
    const words = t.split(' '); let line = '', lines = 0, out = [];
    for (const w of words) { const tt = line ? line + ' ' + w : w; if (g.measureText(tt).width > mw && line) { out.push(line); line = w; } else line = tt; }
    out.push(line); lines = out.length;
    out.forEach((l, i) => { const yy = y - (lines - 1 - i) * lh; g.lineWidth = 4; g.strokeStyle = 'rgba(0,0,0,.7)'; g.strokeText(l, x, yy); g.fillText(l, x, yy); });
  }
  function drawGun() {
    const p = G.p, s = M.min(V.h, V.w * .8) / 430, red = RED();
    const bx = red ? 0 : M.sin(p.bob) * 7, by = red ? 0 : M.abs(M.cos(p.bob)) * 6;
    const rl = p.reloadT > 0 ? M.sin(M.min(1, 1 - p.reloadT / RELOAD) * PI) * 90 : 0;
    g.save(); g.translate(V.x + V.w * .7 + bx * s, V.y + V.h + (by + rl + p.recoil * 14) * s); g.scale(s, s); g.rotate(p.recoil * .18 + rl * .003);
    const poly = (c, ...q) => { g.fillStyle = c; g.beginPath(); for (let i = 0; i < q.length; i += 2) if (i) g.lineTo(q[i], q[i + 1]); else g.moveTo(q[i], q[i + 1]); g.closePath(); g.fill(); };
    poly('#120d0b', 30, 30, 175, 30, 122, -42, 50, -72, 2, -40);
    poly('#241a16', 36, -48, 62, -76, 44, -88, 12, -60);
    g.fillStyle = '#4a372d'; g.beginPath(); g.ellipse(20, -82, 30, 22, -.5, 0, TAU); g.fill();
    poly('#331e11', 0, -78, 32, -84, 24, -126, -6, -120);
    poly('#222226', -12, -118, 28, -128, 20, -150, -26, -142);
    poly('#2e2e35', -30, -136, 8, -146, 4, -170, -34, -160);
    g.strokeStyle = '#151518'; g.lineWidth = 2; g.beginPath(); g.moveTo(-20, -140); g.lineTo(-24, -162); g.moveTo(-8, -143); g.lineTo(-12, -166); g.stroke();
    poly('#1c1c20', -30, -150, -24, -164, -76, -192, -82, -180);
    g.strokeStyle = '#4c4c55'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(-27, -160); g.lineTo(-78, -188); g.stroke();
    poly('#121214', -20, -132, -10, -146, -56, -170, -64, -156);
    g.fillStyle = flashI > .2 ? '#fff1c0' : '#3a3a3a'; g.beginPath(); g.ellipse(-61, -164, 4, 6.5, .5, 0, TAU); g.fill();
    g.fillStyle = '#3e2e26'; g.beginPath(); g.ellipse(-2, -96, 11, 7, -.9, 0, TAU); g.fill();
    if (p.muzzle > 0) {
      const k = red ? .45 : 1, gr = g.createRadialGradient(-86, -194, 2, -86, -194, 60 * k);
      gr.addColorStop(0, 'rgba(255,250,220,.95)'); gr.addColorStop(.35, 'rgba(255,180,70,.7)'); gr.addColorStop(1, 'rgba(255,120,30,0)');
      g.fillStyle = gr; g.beginPath(); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU, r = (i & 1 ? 22 : 66) * k; g.lineTo(-130 + M.cos(a) * r, -252 + M.sin(a) * r); } g.closePath(); g.fill();
    }
    g.restore();
  }

  function draw() {
    const W = S.W, H = S.H; g.imageSmoothingEnabled = false;
    g.fillStyle = '#000'; g.fillRect(0, 0, W, H);
    if (!G) return;
    const t0 = performance.now();
    render();
    perfAcc += performance.now() - t0;
    if (++perfN >= 60) { if (warm++ > 0 && perfAcc / perfN > 15 && qual > .55) { qual *= .85; RW = 0; layout(); } perfAcc = perfN = 0; }
    const red = RED(), sh = G.shake > 0 && !red ? G.shake * 10 * UI : 0;
    const ox = sh ? (M.random() - .5) * sh : 0, oy = sh ? (M.random() - .5) * sh : 0;
    g.drawImage(off, 0, 0, RW, RH, V.x + ox - (sh ? 4 : 0), V.y + oy - (sh ? 4 : 0), V.w + (sh ? 8 : 0), V.h + (sh ? 8 : 0));
    g.imageSmoothingEnabled = true;
    if (state !== 'title' && state !== 'won') drawGun();
    g.drawImage(vig, V.x, V.y, V.w, V.h);
    const p = G.p;
    if (state !== 'title') {
      if (p.hurtT > 0) { g.globalAlpha = clamp(p.hurtT / .5, 0, 1) * (red ? .35 : .8); g.drawImage(rvig, V.x, V.y, V.w, V.h); g.globalAlpha = 1; }
      if (p.hp < 35 && p.hp > 0) { g.globalAlpha = red ? .4 : .3 + .2 * M.sin(performance.now() / 280); g.drawImage(rvig, V.x, V.y, V.w, V.h); g.globalAlpha = 1; }
    }
    if (D) {
      const gr = g.createLinearGradient(0, D.y, 0, D.y + D.h); gr.addColorStop(0, '#140c0c'); gr.addColorStop(1, '#050303');
      g.fillStyle = gr; g.fillRect(D.x, D.y, D.w, D.h); g.fillStyle = 'rgba(160,60,50,.35)'; g.fillRect(D.x, D.y, D.w, 1);
    }
    if (state === 'play' || state === 'paused' || state === 'inv' || state === 'note' || state === 'dying') drawHUD(performance.now());
    if (state === 'dying' || state === 'dead') { g.fillStyle = `rgba(40,0,0,${state === 'dead' ? .7 : clamp(p.dying, 0, 1) * .7})`; g.fillRect(0, 0, W, H); }
  }
  let perfAcc = 0, perfN = 0, warm = 0;

  /* ------------------------------------------------------------------ simulation */
  const FD = new Uint16Array(MW * MH), FQ = new Int16Array(MW * MH);
  let flowCell = -1, flowDirty = true;
  const monBlocked = i => { const t = grid[i]; return (t > 0 && t < 20) || (t >= 20 && dOpen[i] < .9) || SAFE[i] === 1; };
  function flow() {
    const pc = (G.p.y | 0) * MW + (G.p.x | 0); if (pc === flowCell && !flowDirty) return;
    flowCell = pc; flowDirty = false; FD.fill(65535); let hd = 0, tl = 0; FD[pc] = 0; FQ[tl++] = pc;
    while (hd < tl) { const c = FQ[hd++], d = FD[c] + 1; for (const n of [c - 1, c + 1, c - MW, c + MW]) if (n >= 0 && n < FD.length && FD[n] === 65535 && !monBlocked(n)) { FD[n] = d; FQ[tl++] = n; } }
  }
  function solidAt(x, y, mon) {
    const cx = x | 0, cy = y | 0; if (x < 0 || y < 0 || cx >= MW || cy >= MH) return true;
    const i = cy * MW + cx, t = grid[i];
    if (t === 0) return mon ? SAFE[i] === 1 : false;
    if (t >= 20) return dOpen[i] < .9 || (mon && SAFE[i] === 1);
    return true;
  }
  const free = (x, y, r, mon) => !solidAt(x - r, y - r, mon) && !solidAt(x + r, y - r, mon) && !solidAt(x - r, y + r, mon) && !solidAt(x + r, y + r, mon);
  function move(o, dx, dy, r, mon) { if (free(o.x + dx, o.y, r, mon)) o.x += dx; if (free(o.x, o.y + dy, r, mon)) o.y += dy; }
  function los(x0, y0, x1, y1) { const dx = x1 - x0, dy = y1 - y0, n = M.ceil(M.hypot(dx, dy) * 4); for (let i = 1; i < n; i++) { const c = ((y0 + dy * i / n) | 0) * MW + ((x0 + dx * i / n) | 0), t = grid[c]; if (t && (t < 20 || dOpen[c] < .9)) return false; } return true; }
  function spat(e) { const p = G.p, dx = e.x - p.x, dy = e.y - p.y, d = M.hypot(dx, dy) || 1; return [(-dx * M.sin(p.a) + dy * M.cos(p.a)) / d, 1 / (1 + d * .3), d]; }
  function say(t, dur = 3.2) { G.msg = t; G.msgT = dur; }
  function ev(t, f) { G.ev.push({ t, f }); }
  function sting() { if (G.sting > 0) return; G.sting = 9; SND.stinger(); }
  function alert(m) {
    if (m.st === 1) return; m.st = 1; m.lx = G.p.x; m.ly = G.p.y; m.lost = 0;
    const [pan, v, d] = spat(m); if (d < 7) sting(); m.type === 1 ? SND.screech(pan, v) : SND.groan(pan, v, m.type === 2);
  }
  function hurtPlayer(dmg) {
    const p = G.p; if (state !== 'play') return;
    p.hp -= dmg * (G.diff === 'easy' ? .55 : 1); p.hurtT = .5; G.shake = .3; SND.hurt(); kit.sfx(null, 'heavy');
    if (p.hp <= 0) { p.hp = 0; die(); }
    else if (p.hp < 35 && p.med) say((touchUI ? 'Tap the heartbeat' : 'Press H') + ' to drink a tonic.');
  }
  function damage(m, n, kb) {
    const p = G.p, dx = m.x - p.x, dy = m.y - p.y, d = M.hypot(dx, dy) || 1;
    m.hp -= n; m.hurt = .16; m.stun = m.type === 2 ? .2 : .45; m.wind = 0; move(m, dx / d * kb, dy / d * kb, MT[m.type].r, true);
    const [pan] = spat(m); SND.hit(pan);
    if (m.hp <= 0) { m.st = 2; m.hurt = 0; m.tex = monTex(m); p.kills++; SND.die(pan); if (m.type === 2) wardenDown(); }
    else { m.st = 0; alert(m); }
  }
  function shoot() {
    const p = G.p; if (state !== 'play' || p.cool > 0 || p.reloadT > 0) return;
    if (!p.clip) { if (p.ammo > 0) return reload(); return shove(); }
    p.clip--; p.cool = .42; p.recoil = 1; p.muzzle = .07; SND.shot(); kit.sfx(null, 'medium');
    const cs = M.cos(p.a), sn = M.sin(p.a); let best = null, bd = 14;
    for (const m of mons) {
      if (m.st >= 2) continue; const dx = m.x - p.x, dy = m.y - p.y, fw = dx * cs + dy * sn; if (fw < .15 || fw > bd) continue;
      const lat = -dx * sn + dy * cs; if (M.abs(lat) < MT[m.type].hit && los(p.x, p.y, m.x, m.y)) { best = m; bd = fw; }
    }
    for (const m of mons) if (m.st === 0 && m !== best && M.hypot(m.x - p.x, m.y - p.y) < 9) alert(m);
    if (best) damage(best, 1, .22);
    if (!p.clip && p.ammo) ev(.45, reload);
  }
  function shove() {
    const p = G.p; p.cool = .7; p.recoil = .6; SND.swing();
    if (!G.shoveTold) { G.shoveTold = 1; say('Out of rounds. You can only shove them back.'); }
    const cs = M.cos(p.a), sn = M.sin(p.a);
    for (const m of mons) { if (m.st >= 2) continue; const dx = m.x - p.x, dy = m.y - p.y, d = M.hypot(dx, dy); if (d < 1.35 && (dx * cs + dy * sn) / d > .55) { damage(m, 1, .7); break; } }
  }
  function reload() {
    const p = G.p; if (state !== 'play' || p.reloadT > 0 || p.clip >= CLIP) return;
    if (!p.ammo) { SND.empty(); say('No rounds left.'); return; }
    p.reloadT = RELOAD; SND.reload();
  }
  function drink() {
    const p = G.p; if (state !== 'play') return;
    if (!p.med) { say('No tonics.'); return; } if (p.hp >= 100) { say('You feel steady. Keep the tonic for later.'); return; }
    p.med--; p.hp = M.min(100, p.hp + 45); SND.drink(); say('The bitter tonic steadies your heart.');
  }

  const TG = { kind: '', label: '', i: 0, e: null };
  const KEYNAME = { 2: 'brass', 3: 'silver', 4: 'iron' };
  function findTarget() {
    const p = G.p, cs = M.cos(p.a), sn = M.sin(p.a); TG.kind = ''; TG.label = ''; TG.e = null;
    for (let d = .25; d <= 1.5; d += .1) {
      const x = p.x + cs * d, y = p.y + sn * d, i = (y | 0) * MW + (x | 0), t = grid[i];
      if (!t) continue;
      if (t >= 20) {
        if (dOpen[i] >= .9) continue;
        const k = t - 20; TG.kind = 'door'; TG.i = i;
        TG.label = k === 1 ? 'Open door' : KEYNAME[k] ? (p[KEYNAME[k]] ? `Unlock (${KEYNAME[k]} key)` : `Locked: ${KEYNAME[k]} keyhole`) : k === 5 ? 'Pantry door' : 'The gate';
        if (i === CHAPEL_DOOR && G.sealed) TG.label = 'Sealed shut';
        return;
      }
      if (t === 8) { TG.kind = 'fuse'; TG.label = p.fuses ? 'Insert fuses' : `Fuse box (${p.fin} of 3)`; return; }
      break;
    }
    let bd = 1.6;
    for (const e of ents) {
      if (!((e.k === 'i' && !e.taken) || e.use)) continue;
      const dx = e.x - p.x, dy = e.y - p.y, d = M.hypot(dx, dy); if (d > bd || d < .01) continue;
      if ((dx * cs + dy * sn) / d < .75) continue;
      bd = d; TG.e = e; TG.kind = e.use ? 'save' : 'item'; TG.label = e.use ? 'Type your progress (save)' : 'Take ' + ITEM[e.name][0].toLowerCase();
    }
  }
  function openDoor(i) { dTgt[i] = 1; SND.door(); flowDirty = true; }
  function interact() {
    if (state !== 'play') return;
    const p = G.p; findTarget();
    if (TG.kind === 'door') {
      const i = TG.i, k = grid[i] - 20;
      if (i === CHAPEL_DOOR && G.sealed) { SND.locked(); return say('The iron door will not move. Something in here wants you to stay.'); }
      if (k === 1) return openDoor(i);
      if (KEYNAME[k]) { if (p[KEYNAME[k]]) { openDoor(i); return say(`The ${KEYNAME[k]} key turns with a dry click.`); } SND.locked(); return say(`Locked. The plate has a ${KEYNAME[k]} keyhole.`); }
      if (k === 5) { SND.locked(); return say('It will not open. Something is leaning on it from the other side.'); }
      if (k === 6) { SND.locked(); return say(G.flags.power ? 'The gate is grinding open...' : 'The gate is chained to a dead motor. The fuse box should wake it.'); }
    } else if (TG.kind === 'fuse') {
      if (!p.fuses) { SND.locked(); return say(`Three empty slots... ${p.fin} filled. Find more fuses.`); }
      p.fin += p.fuses; p.fuses = 0; TEX[8] = FUSE[M.min(3, p.fin)]; SND.buzz();
      if (p.fin >= 3) powerOn(); else say(`The fuse clicks in. ${p.fin} of 3.`);
    } else if (TG.kind === 'item') pickup(TG.e);
    else if (TG.kind === 'save') {
      p.saves++; writeSave(); SND.type(); say('You type a few lines into the ledger. Progress saved.');
    }
  }
  function pickup(e) {
    const p = G.p; e.taken = true;
    if (e.name === 'ammo') { const n = G.diff === 'easy' ? 8 : 5; p.ammo += n; SND.pick(); say(`Picked up ${n} revolver rounds.`); }
    else if (e.name === 'med') { p.med++; SND.pick(); say('Found a tonic. ' + (touchUI ? 'Tap the heartbeat' : 'Press H') + ' to drink it.'); }
    else if (e.name === 'fuse') { p.fuses++; SND.key(); say(`A glass fuse! (${p.fin + p.fuses} of 3)`); }
    else if (KEYNAME[2] === e.name || KEYNAME[3] === e.name || KEYNAME[4] === e.name) {
      p[e.name] = 1; SND.key(); say(`You found the ${e.name} key.`);
      if (e.name === 'silver' && !G.flags.pantry) pantryScare();
    } else if (e.name === 'note') { SND.pick(); if (!p.notes.includes(e.note)) p.notes.push(e.note); showNote(e.note); }
  }
  function pantryScare() {
    G.flags.pantry = 1; G.dark = 1.7; SND.slam(); sting(); G.shake = .4;
    ev(.6, () => { grid[PANTRY_DOOR] = 21; dTgt[PANTRY_DOOR] = 1; dOpen[PANTRY_DOOR] = 1; flowDirty = true; SND.door(); });
    ev(.7, () => { mons.forEach(m => { if (m.tag === 'pantry' && m.st === 3) { m.st = 0; m.x = 28.5; m.y = 2.5; alert(m); } }); });
    ev(1.8, () => say('Something was waiting in the pantry.'));
  }
  function powerOn() {
    G.flags.power = 1; buildLight(); SND.power(); say('Power hums through the walls. The lights stutter back to life.', 4);
    ev(1.8, () => { dTgt[GATE] = 1; SND.grind(); say('The gate is grinding open! Get out!', 4); });
    ev(2.6, () => { sting(); mons.forEach(m => { if (m.tag === 'final' && m.st === 3) { m.st = 0; alert(m); } }); });
  }
  function wardenDown() { ev(1, () => { G.sealed = 0; dTgt[CHAPEL_DOOR] = 1; flowDirty = true; SND.grind(); say('The bell falls silent. The iron door grinds open.'); }); }

  const held = new Set(), joy = { x: 0, y: 0, id: null };
  const ptrs = new Map();
  let lastStep = 0;
  function update(s) {
    const p = G.p, red = RED();
    p.time += s; p.cool -= s; p.recoil = M.max(0, p.recoil - s * 5); p.muzzle -= s; p.hurtT -= s;
    G.msgT -= s; G.sting -= s; G.shake = M.max(0, G.shake - s); G.dark -= s;
    if (p.reloadT > 0) { p.reloadT -= s; if (p.reloadT <= 0) { const n = M.min(CLIP - p.clip, p.ammo); p.clip += n; p.ammo -= n; } }
    // movement
    let fw = 0, st = 0, tr = 0;
    if (held.has('KeyW') || held.has('ArrowUp')) fw += 1; if (held.has('KeyS') || held.has('ArrowDown')) fw -= 1;
    if (held.has('KeyA')) st -= 1; if (held.has('KeyD')) st += 1;
    if (held.has('KeyQ') || held.has('ArrowLeft')) tr -= 1; if (held.has('KeyE') || held.has('ArrowRight')) tr += 1;
    fw -= joy.y; st += joy.x;
    p.a += tr * 2.5 * s;
    const jl = M.hypot(joy.x, joy.y), run = held.has('ShiftLeft') || held.has('ShiftRight') || jl > .92;
    let ml = M.hypot(fw, st); if (ml > 1) { fw /= ml; st /= ml; ml = 1; }
    if (ml > .05) {
      const sp = (run ? 3.1 : 2.05) * s * (p.reloadT > 0 ? .75 : 1), cs = M.cos(p.a), sn = M.sin(p.a);
      const ox = p.x, oy = p.y; move(p, (cs * fw - sn * st) * sp, (sn * fw + cs * st) * sp, .24, false);
      const moved = M.hypot(p.x - ox, p.y - oy); p.bob += moved * 3.3; p.stepD += moved;
      if (p.stepD > (run ? .9 : .75)) { p.stepD = 0; const fc = FL[(p.y | 0) * MW + (p.x | 0)]; SND.step(fc === 1 || fc === 2 || fc === 4); }
    }
    // keep out of furniture and creatures
    for (const e of ents) {
      const r = e.k === 'd' ? e.solid : e.k === 'm' && e.st < 2 ? MT[e.type].r : 0; if (!r) continue;
      const dx = p.x - e.x, dy = p.y - e.y, d = M.hypot(dx, dy), m = r + .22;
      if (d < m && d > .001) { const k = (m - d) / d; move(p, dx * k, dy * k, .24, false); }
    }
    // doors
    for (const i of DOORS) if (dOpen[i] !== dTgt[i]) {
      const sp = (i === GATE ? .45 : 2.2) * s, was = dOpen[i] >= .9;
      dOpen[i] = dTgt[i] > dOpen[i] ? M.min(1, dOpen[i] + sp) : M.max(0, dOpen[i] - sp);
      if ((dOpen[i] >= .9) !== was) flowDirty = true;
    }
    flow();
    // creatures
    const spd = G.diff === 'easy' ? .85 : 1;
    for (const m of mons) {
      if (m.st >= 2) { m.hurt = 0; continue; }
      const t = MT[m.type]; m.hurt -= s; m.atk -= s; m.stun -= s; m.gt -= s;
      const dx = p.x - m.x, dy = p.y - m.y, d = M.hypot(dx, dy);
      m.losT -= s; if (m.losT <= 0) { m.losT = .18 + M.random() * .1; m.see = d < t.sight && !SAFE[(p.y | 0) * MW + (p.x | 0)] && los(m.x, m.y, p.x, p.y); }
      if (m.st === 0) { if (m.see && (d < 5.5 || m.tag === 'final')) alert(m); else if (m.gt <= 0 && d < 10) { m.gt = 6 + M.random() * 8; const [pan, v] = spat(m); SND.groan(pan, v * .7, m.type === 2); } }
      if (m.st !== 1) { m.tex = monTex(m); continue; }
      if (m.see) { m.lx = p.x; m.ly = p.y; m.lost = 0; } else m.lost += s;
      if (m.lost > 15) { m.st = 0; m.tex = monTex(m); continue; }
      if (m.gt <= 0) { m.gt = 3 + M.random() * 4; const [pan, v] = spat(m); m.type === 1 ? SND.screech(pan, v * .8) : SND.groan(pan, v, m.type === 2); }
      if (m.stun > 0) { m.tex = monTex(m); continue; }
      if (m.wind > 0) { m.wind -= s; if (m.wind <= 0) { m.wind = 0; m.atk = t.cd; if (d < t.reach + .3 && state === 'play') hurtPlayer(t.dmg); } m.tex = m.wind > 0 ? (m.type === 0 ? SP.sh : m.type === 1 ? SP.cr : SP.wa)[2] : monTex(m); continue; }
      if (d < t.reach && m.atk <= 0 && m.see) { m.wind = t.wind; m.tex = monTex(m); continue; }
      let tx = m.lx, ty = m.ly;
      if (!(m.see && d < 2.6)) {
        const c = (m.y | 0) * MW + (m.x | 0);
        if (FD[c] < 65535) { let bn = -1, bv = FD[c]; for (const nb of [c - 1, c + 1, c - MW, c + MW]) if (FD[nb] < bv) { bv = FD[nb]; bn = nb; } if (bn >= 0) { tx = bn % MW + .5; ty = (bn / MW | 0) + .5; } }
      }
      const ax = tx - m.x, ay = ty - m.y, al = M.hypot(ax, ay);
      if (al > .05 && d > t.reach * .75) { const sp = M.min(al, t.sp * spd * s); move(m, ax / al * sp, ay / al * sp, t.r * .8, true); m.walk += sp * 2.2; }
      for (const o of mons) { if (o === m || o.st >= 2) continue; const ex = m.x - o.x, ey = m.y - o.y, ed = M.hypot(ex, ey); if (ed < .55 && ed > .001) move(m, ex / ed * .02, ey / ed * .02, t.r * .8, true); }
      m.tex = monTex(m);
    }
    // auto pick up
    for (const e of ents) if (e.k === 'i' && !e.taken && M.abs(e.x - p.x) < .5 && M.abs(e.y - p.y) < .5) pickup(e);
    if (state !== 'play') return;
    // scripts
    const pc = (p.y | 0) * MW + (p.x | 0);
    if (!G.flags.glimpse && (p.y | 0) === 6 && p.x > 12.5 && p.x < 21 && M.cos(p.a) > .9 && M.abs(M.sin(p.a)) < .3) {
      G.flags.glimpse = 1; G.phantom = { x: M.min(29.5, p.x + 8.5), y: 6.5, size: .95, tex: SP.sh[0], ghost: 1, k: 'f', id: 999 };
      if (!red) G.flash = .5; sting(); ev(.35, () => SND.thunder(true));
    }
    if (G.phantom) { G.phantom.ghost -= s * .9; if (G.phantom.ghost <= 0) G.phantom = null; }
    if (!G.chapel && p.x >= 23 && p.y >= 8 && p.y < 14 && mons.some(m => m.type === 2 && m.st !== 2)) {
      G.chapel = 1; G.sealed = 1; dTgt[CHAPEL_DOOR] = 0; flowDirty = true;
      mons.forEach(m => { if (m.st < 2 && (m.y | 0) === 7 && (m.x | 0) === 27) { m.x = 27.5; m.y = 8.5; } });
      SND.slam(); SND.bell(); G.shake = .3; say('The iron door slams shut. Something heavy stirs by the altar.', 4);
      ev(.8, () => mons.forEach(m => { if (m.type === 2 && m.st === 0) alert(m); }));
    }
    if (!G.toldSave && pc >= 0 && SAFE[pc]) { G.toldSave = 1; say('A warm, quiet room. Nothing follows you in here. The typewriter can record your progress.', 4.5); }
    if (dOpen[GATE] >= .9 && p.y > 14.2 && (p.x | 0) === 15) return win();
    // storm
    G.storm -= s;
    if (G.storm <= 0) { G.storm = 10 + M.random() * 16; if (!red) G.flash = .45; G.thunder = .4 + M.random() * 1.4; }
    if (G.thunder > 0) { G.thunder -= s; if (G.thunder <= 0) SND.thunder(WIN[pc]); }
    G.flash = M.max(0, G.flash - s);
    // flashlight flicker
    G.flick -= s; if (G.flick <= 0) { G.flick = 7 + M.random() * 12; if (!red) G.flickT = .25 + M.random() * .3; }
    G.flickT -= s;
    flashI = G.dark > 0 ? (G.dark < .25 && !red ? M.random() : 0) : G.flickT > 0 ? .35 + M.random() * .65 : 1.2;
    lightAdd = (G.flash > 0 && WIN[pc] ? (G.flash > .3 ? 90 : G.flash > .2 ? 10 : G.flash > .1 ? 70 : 0) : 0) + (p.muzzle > 0 ? (red ? 25 : 80) : 0);
    // events
    for (let i = G.ev.length - 1; i >= 0; i--) { const e = G.ev[i]; e.t -= s; if (e.t <= 0) { G.ev.splice(i, 1); e.f(); } }
    // heartbeat and muffled rain
    if (p.hp < 35) { p.beat -= s; if (p.beat <= 0) { p.beat = .8; SND.heart(); } }
    if (A.ctx) { const inside = p.y >= 7.5 && (p.x < 4 || p.y >= 15) || (p.x > 28 && p.y < 5); A.rainG.gain.setTargetAtTime(inside ? .012 : .05, A.ctx.currentTime, .5); }
    findTarget();
  }
  function lightAddIdle() { lightAdd = 0; flashI = 1.2; }

  /* ------------------------------------------------------------------ flow: title, pause, death, win */
  const loop = kit.loop(dt => {
    const s = M.min(dt, 50) / 1000;
    if (state === 'play') update(s);
    else if (state === 'dying') { G.p.dying += s * .8; G.p.hurtT -= s; if (G.p.dying >= 1.2) { state = 'dead'; showDeath(); } }
    else if (state === 'title') { G.p.a = PI / 2 + M.sin(performance.now() / 2600) * .5; }
    draw();
    if (state !== 'play' && state !== 'dying' && state !== 'title') loop.stop();
  });
  function card(o) { if (ov) ov.remove(); ov = o ? kit.overlay(fill, o) : null; if (ov) { ov.addEventListener('pointerdown', e => e.stopPropagation()); } }
  const help = () => h('p', { class: 'hm-help' }, touchUI ? [
    h('b', {}, 'Left stick'), ' moves (push far to run). ', h('b', {}, 'Drag'), ' anywhere else to look.', h('br'),
    h('b', {}, 'Shoot'), ' and ', h('b', {}, 'Use'), ' buttons. Tap the ', h('b', {}, 'heartbeat'), ' to drink a tonic, the ', h('b', {}, 'cylinder'), ' to reload.',
  ] : [
    h('b', {}, 'W S'), ' move, ', h('b', {}, 'A D'), ' strafe, ', h('b', {}, 'Q E / arrows'), ' turn, ', h('b', {}, 'drag mouse'), ' to look, ', h('b', {}, 'Shift'), ' run.', h('br'),
    h('b', {}, 'Space / click'), ' shoot, ', h('b', {}, 'R'), ' reload, ', h('b', {}, 'F / Enter'), ' use, ', h('b', {}, 'H'), ' tonic, ', h('b', {}, 'Tab'), ' bag, ', h('b', {}, 'M'), ' sound, ', h('b', {}, 'P'), ' pause.',
  ]);
  function fmt(t) { t = M.round(t); return M.floor(t / 60) + ':' + String(t % 60).padStart(2, '0'); }
  function showTitle() {
    state = 'title'; held.clear();
    newWorld(diff); buildLight(); lightAddIdle(); loop.start();
    const sv = kit.load('slot', null), best = kit.load('best', 0);
    const segBtns = {}, seg = h('div', { class: 'st-seg', role: 'group', 'aria-label': 'Difficulty' }, ['easy', 'normal'].map(k => (segBtns[k] = h('button', { type: 'button', class: k === diff ? 'on' : '', onclick: () => { diff = k; kit.save('diff', k); Object.entries(segBtns).forEach(([n, b]) => b.classList.toggle('on', n === k)); } }, k === 'easy' ? 'Easy' : 'Normal'))));
    const extra = h('div', { class: 'hm-x' },
      h('div', { class: 'hm-row' }, seg, sv ? kit.btn('New game', () => startNew()) : null),
      help(),
      best ? h('p', { class: 'hm-stat' }, `Best escape ${fmt(best)} · Top score ${kit.hi.get()}`) : null);
    card({ title: 'Hollow Manor', text: 'You wake to thunder in a sealed country house. The power is dead, and three fuses stand between you and the gate.', extra, btn: sv ? 'Continue' : 'Begin', onBtn: () => (sv ? cont() : startNew()) });
  }
  function begin() { card(null); held.clear(); state = 'play'; aInit(); lightAddIdle(); loop.start(); }
  function startNew() { newWorld(diff); buildLight(); writeSave(); begin(); say('Thunder. You are awake, alone, and the lights are dead. Look around.', 5); }
  function cont() { const sv = kit.load('slot', null); if (!sv) return startNew(); loadSave(sv); buildLight(); begin(); say('You read back over the ledger. Where were you?', 3); }
  function pause() {
    if (state !== 'play') return; state = 'paused'; held.clear(); joy.x = joy.y = 0; joy.id = null; ptrs.clear(); draw();
    if (A.ctx) A.ctx.suspend().catch(() => {});
    const sndBtn = kit.btn(A.on ? 'Sound: on' : 'Sound: off', () => { setSound(!A.on); sndBtn.textContent = A.on ? 'Sound: on' : 'Sound: off'; });
    card({ title: 'Paused', text: objective(), btn: 'Resume', onBtn: resume, extra: h('div', { class: 'hm-x' }, h('div', { class: 'hm-row' }, kit.btn('Bag', () => { state = 'play'; openInv(); }), sndBtn, kit.btn('Quit to title', () => { showTitle(); })), help()) });
  }
  function resume() { if (state !== 'paused' && state !== 'inv' && state !== 'note') return; begin(); }
  function showNote(k) {
    state = 'note'; held.clear(); joy.x = joy.y = 0; draw(); loop.stop();
    card({ title: NOTES[k][0], extra: h('div', { class: 'hm-note' }, NOTES[k][1]), btn: 'Close', onBtn: resume });
  }
  function openInv() {
    if (state !== 'play') return; state = 'inv'; held.clear(); joy.x = joy.y = 0; draw(); loop.stop();
    const p = G.p, mapC = h('canvas', { class: 'hm-map', width: MW * 7, height: MH * 7 }), mg = mapC.getContext('2d');
    mg.fillStyle = '#0a0707'; mg.fillRect(0, 0, MW * 7, MH * 7);
    for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) {
      const i = y * MW + x; if (!seen[i]) continue; const t = grid[i];
      mg.fillStyle = t === 0 ? (SAFE[i] ? '#2a3a26' : '#2a2220') : t >= 20 ? ['', '#7a5a3a', '#c9a227', '#b8bcc4', '#6a6a72', '#7a5a3a', '#8a2020'][t - 20] : t === 8 ? '#e0a020' : '#5a3a2a';
      mg.fillRect(x * 7, y * 7, 7, 7);
    }
    mg.fillStyle = '#ff5a4a'; mg.beginPath(); mg.arc(p.x * 7, p.y * 7, 3.2, 0, TAU); mg.fill();
    mg.strokeStyle = '#ff5a4a'; mg.lineWidth = 1.5; mg.beginPath(); mg.moveTo(p.x * 7, p.y * 7); mg.lineTo(p.x * 7 + M.cos(p.a) * 8, p.y * 7 + M.sin(p.a) * 8); mg.stroke();
    const row = (a, b, no) => [h('i', {}, a), h('span', { class: no ? 'no' : '' }, b)];
    const inv = h('div', { class: 'hm-inv' },
      row('Health', `${M.ceil(p.hp)}%`), row('Revolver', `${p.clip} loaded, ${p.ammo} spare`), row('Tonics', p.med ? `${p.med}` : 'none', !p.med),
      row('Keys', ['brass', 'silver', 'iron'].filter(k => p[k]).join(', ') || 'none', !(p.brass || p.silver || p.iron)),
      row('Fuses', `${p.fuses} carried, ${p.fin} of 3 installed`), row('Time', fmt(p.time)));
    const notes = h('div', { class: 'hm-row' }, p.notes.map(k => kit.btn(NOTES[k][0], () => { card(null); state = 'play'; showNote(k); })));
    card({ title: 'Bag', extra: h('div', { class: 'hm-x' }, inv, p.med && p.hp < 100 ? kit.btn('Drink a tonic', () => { state = 'play'; drink(); state = 'inv'; openInvRefresh(); }) : null, mapC, p.notes.length ? notes : null), btn: 'Back', onBtn: resume });
  }
  function openInvRefresh() { state = 'play'; openInv(); }
  function die() {
    state = 'dying'; G.p.dying = 0; held.clear(); joy.x = joy.y = 0; SND.die(0); tone(40, 2.5, { g: .3, to: 30 }); kit.sfx(null, 'error');
  }
  const DEATH = ['The house keeps you.', 'Your lamp rolls across the floorboards and goes out.', 'Another hollow face for the halls.'];
  function showDeath() {
    draw(); loop.stop();
    card({ title: 'You died', text: DEATH[M.random() * DEATH.length | 0] + ' Retry from the last time you typed at the typewriter.', btn: 'Retry from last save', onBtn: cont, extra: h('div', { class: 'hm-row' }, kit.btn('Back to title', showTitle)) });
  }
  function win() {
    state = 'won'; held.clear(); const p = G.p, t = M.round(p.time);
    const score = M.max(100, 6000 + p.kills * 150 + M.round(p.hp) * 10 - t * 3 + (G.diff === 'normal' ? 2000 : 0));
    const rec = kit.hi.set(score), best = kit.load('best', 0); if (!best || t < best) kit.save('best', t);
    kit.save('slot', null); SND.power(); kit.sfx(null, 'success');
    draw(); loop.stop();
    card({ title: 'You escaped', extra: h('div', { class: 'hm-x' },
      h('div', { class: 'hm-note' }, 'The gate shudders shut behind you. Rain thins to mist, and for the first time in hours the sky turns grey instead of black.\nBehind the windows of Hollow Manor, pale faces watch you go. They will wait for the next guest.'),
      h('p', { class: 'hm-stat' }, `${G.diff === 'easy' ? 'Easy' : 'Normal'} · Time ${fmt(t)} · Creatures put down ${p.kills} · Saves ${p.saves}`),
      h('p', { class: 'hm-stat' }, `Score ${score}${rec ? ' · New best!' : ''}`)), btn: 'Play again', onBtn: showTitle });
  }

  /* ------------------------------------------------------------------ input */
  const MOVE = new Set(['KeyW', 'KeyA', 'KeyS', 'KeyD', 'KeyQ', 'KeyE', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ShiftLeft', 'ShiftRight']);
  kit.keys(e => {
    const c = e.code;
    if (state === 'play') {
      if (MOVE.has(c)) { held.add(c); return true; }
      if (e.repeat) return c === 'Space' || c === 'Tab';
      if (c === 'Space') { shoot(); return true; }
      if (c === 'KeyF' || c === 'Enter') { interact(); return true; }
      if (c === 'KeyR') { reload(); return true; }
      if (c === 'KeyH') { drink(); return true; }
      if (c === 'Tab' || c === 'KeyI') { openInv(); return true; }
      if (c === 'KeyP' || c === 'Escape') { pause(); return true; }
      if (c === 'KeyM') { setSound(!A.on); return true; }
      return;
    }
    if (state === 'paused' && (c === 'KeyP' || c === 'Escape')) { resume(); return true; }
    if ((state === 'inv' && (c === 'Tab' || c === 'Escape' || c === 'KeyI')) || (state === 'note' && (c === 'Escape' || c === 'KeyF' || c === 'Enter' || c === 'Space'))) { resume(); return true; }
    if ((state === 'title' || state === 'dead' || state === 'won') && c === 'Enter' && ov) { const b = ov.querySelector('.st-btn-pri'); if (b) b.click(); return true; }
    if (c === 'Tab' && state === 'paused') return false;
  });
  const keyUp = e => held.delete(e.code);
  document.addEventListener('keyup', keyUp);
  const inB = (b, p, k = 1) => b && M.hypot(p.x - b.x, p.y - b.y) <= b.r * k;
  const inR = (b, p) => b && p.x >= b.x && p.y >= b.y && p.x <= b.x + b.w && p.y <= b.y + b.h;
  S.cv.addEventListener('pointerdown', e => {
    if (state !== 'play') return;
    e.preventDefault(); aInit();
    const p = S.pt(e), touch = e.pointerType !== 'mouse';
    if (touch && !touchUI) { touchUI = true; layout(); }
    if (inB(B.pause, p, 1.2)) return pause();
    if (inB(B.bag, p, 1.2)) return openInv();
    if (inB(B.snd, p, 1.2)) return setSound(!A.on);
    if (inR(B.heart, p)) return drink();
    if (inR(B.cyl, p)) return reload();
    try { S.cv.setPointerCapture(e.pointerId); } catch (_) { /* fine */ }
    if (touchUI && touch) {
      if (inB(B.shoot, p, 1.15)) { shoot(); ptrs.set(e.pointerId, { role: 'btn' }); return; }
      if (inB(B.use, p, 1.15)) { interact(); ptrs.set(e.pointerId, { role: 'btn' }); return; }
      const jz = portrait ? p.y > D.y && p.x < D.w * .45 : p.x < V.x + V.w * .4 && p.y > V.y + V.h * .4;
      if (jz && joy.id == null) { joy.id = e.pointerId; ptrs.set(e.pointerId, { role: 'joy' }); joyMove(p); return; }
      ptrs.set(e.pointerId, { role: 'turn', lx: p.x }); return;
    }
    if (e.button !== 0) return;
    ptrs.set(e.pointerId, { role: 'mouse', lx: p.x, x0: p.x, y0: p.y, t0: performance.now(), moved: 0 });
  });
  function joyMove(p) { const j = B.joy, dx = (p.x - j.x) / j.r, dy = (p.y - j.y) / j.r, l = M.hypot(dx, dy); joy.x = l > 1 ? dx / l : dx; joy.y = l > 1 ? dy / l : dy; if (M.hypot(joy.x, joy.y) < .12) joy.x = joy.y = 0; }
  S.cv.addEventListener('pointermove', e => {
    const r = ptrs.get(e.pointerId); if (!r || state !== 'play') return;
    const p = S.pt(e);
    if (r.role === 'joy') joyMove(p);
    else if (r.role === 'turn' || r.role === 'mouse') { const dx = p.x - r.lx; r.lx = p.x; if (r.role === 'mouse') r.moved += M.abs(dx) + 0; G.p.a += dx * (r.role === 'mouse' ? .0075 : .0105) / UI; if (M.abs(dx) > 2) G.turned = 1; }
  });
  const ptrEnd = e => {
    const r = ptrs.get(e.pointerId); if (!r) return; ptrs.delete(e.pointerId);
    if (r.role === 'joy') { joy.x = joy.y = 0; joy.id = null; }
    if (r.role === 'mouse' && e.type === 'pointerup' && state === 'play') { const p = S.pt(e); if (M.hypot(p.x - r.x0, p.y - r.y0) < 7 && performance.now() - r.t0 < 450) shoot(); }
  };
  S.cv.addEventListener('pointerup', ptrEnd); S.cv.addEventListener('pointercancel', ptrEnd);
  S.cv.addEventListener('contextmenu', e => e.preventDefault());

  kit.on('pause', () => { if (state === 'play') pause(); else if (state === 'dying') { /* finishes when visible again */ } held.clear(); if (A.ctx && state !== 'dying') A.ctx.suspend().catch(() => {}); });
  kit.on('resume', () => { if (state === 'title' || state === 'dying') loop.start(); });
  kit.on('destroy', () => { document.removeEventListener('keyup', keyUp); loop.stop(); if (A.ctx) { A.ctx.close().catch(() => {}); A.ctx = null; } });

  S.fit();
  showTitle();
};
