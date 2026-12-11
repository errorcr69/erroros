/* Cue Club for the ErrorOS Store: eight-ball pool seen from above.
   Fixed-step ball physics (elastic collisions, rolling friction, cushions with angled pocket jaws), balls shaded per pixel
   so they visibly roll, a computer opponent that tests its shots in a silent copy of the physics (Hard) or eyeballs them
   (Easy), and 2 players on one device. Aim with the mouse or a finger, drag back from the cue ball (or drag the power bar)
   to shoot. Keys: Left/Right aim (Shift = fine), Up/Down power, Space shoot, P pause. The table turns upright on tall screens. */
(window.ErrorOSStoreApps = window.ErrorOSStoreApps || {}).cueclub = (root, kit) => {
  'use strict';
  const { h } = kit;
  if (!document.getElementById('cc-css')) document.head.append(h('style', { id: 'cc-css' }, `
.st-app.cc { background: radial-gradient(120% 100% at 50% 30%, #1d2622, #0a0e0c 75%); color: #eef5f0; }
.cc .st-bar-top { background: rgba(0,0,0,.28); min-height: 44px; padding: 6px 10px; gap: 6px; }
.cc .st-btn { background: rgba(255,255,255,.1); color: #fff; border-color: rgba(255,255,255,.18); min-height: 32px; padding: 0 12px; }
.cc .st-btn-pri { background: #e0b15a; color: #1c1406; border-color: transparent; font-weight: 700; }
.cc .st-seg { background: rgba(0,0,0,.35); } .cc .st-seg button { color: #d9e6de; } .cc .st-seg button.on { background: #e0b15a; color: #1c1406; }
.cc-rec { font-size: 12.5px; opacity: .85; white-space: nowrap; font-variant-numeric: tabular-nums; }
.cc .st-fill { touch-action: none; }
.cc .st-ov { background: rgba(4,10,7,.55); }
.cc .st-ov-card { background: linear-gradient(#1c3a2a, #10251a); color: #eef5f0; border: 1px solid rgba(224,177,90,.45); max-width: 360px; }
.cc .st-ov-card p { color: #b9cfc2; }
.cc-modes { display: grid; gap: 8px; width: 100%; margin: 4px 0 2px; }
.cc-modes .st-btn { min-height: 42px; width: 100%; font-weight: 700; font-size: 15px; }
.cc-help { text-align: left; font-size: 12.5px; line-height: 1.45; color: #cfe0d6; margin: 0; padding-left: 16px; }
.cc-help li { margin: 2px 0; }
.cc-help b { font-size: inherit; color: #fff; }
.cc-felt { display: flex; gap: 10px; align-items: center; justify-content: center; font-size: 12px; margin-top: 4px; }
.cc-felt button { width: 30px; height: 30px; border-radius: 50%; border: 2px solid rgba(255,255,255,.35); cursor: pointer; }
.cc-felt button.on { border-color: #e0b15a; box-shadow: 0 0 0 2px rgba(224,177,90,.4); }
.cc.st-phone .st-bar-top { padding: 5px 6px; gap: 5px; }
.cc.st-phone .st-btn { padding: 0 10px; }
.cc.st-phone .cc-rec { display: none; }
`));
  root.classList.add('cc');

  /* ================================================================ constants */
  const TW = 800, TH = 400, R = 11, D2 = 4 * R * R, DT = 1 / 240, MU = 95, KD = .42, VMIN = 40, VMAX = 1500, EB = .95, EC = .78;
  const HEADX = 200, CM = 28, SM = 23, CD = 14, RAIL = 44;
  // pockets: capture centre x, y, capture radius, drawn hole x, y, radius, aim point x, y, approach direction x, y
  const POCK = [
    [-6, -6, 19, -9, -9, 23, 3, 3, -.7071, -.7071], [400, -12, 17, 400, -16, 19, 400, 1, 0, -1], [806, -6, 19, 809, -9, 23, 797, 3, .7071, -.7071],
    [-6, 406, 19, -9, 409, 23, 3, 397, -.7071, .7071], [400, 412, 17, 400, 416, 19, 400, 399, 0, 1], [806, 406, 19, 809, 409, 23, 797, 397, .7071, .7071]];
  const COL = ['#f3efe2', '#f0b400', '#1d4fd0', '#d42a2a', '#5a2c8c', '#f06a12', '#14884a', '#7d1d2c', '#151515'];
  const RGB = COL.map(c => [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)]);
  const FELTS = [['Green', '#1f8a55', '#0f5a35'], ['Blue', '#2468b0', '#123c6c'], ['Wine', '#8a2a48', '#521527']];
  const isSolid = i => i >= 1 && i <= 7, isStripe = i => i >= 9;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;

  /* cushions: each with a nose segment and two jaws that lead into the pockets */
  const SEG = [], CUSH = [];
  function cushion(ax, ay, adx, ady, bx, by, bdx, bdy) {
    const J = 26; // jaw length (depth) used for collisions
    SEG.push(ax + adx * J, ay + ady * J, ax, ay, ax, ay, bx, by, bx, by, bx + bdx * J, by + bdy * J);
    CUSH.push([ax + adx * CD, ay + ady * CD, ax, ay, bx, by, bx + bdx * CD, by + bdy * CD]);
  }
  const CJ = 1.25, SJ = .25;
  [[0, 1], [TH, -1]].forEach(([y, s]) => {
    cushion(CM, y, -CJ, -s, 400 - SM, y, SJ, -s);
    cushion(400 + SM, y, -SJ, -s, TW - CM, y, CJ, -s);
  });
  [[0, 1], [TW, -1]].forEach(([x, s]) => cushion(x, CM, -s, -CJ, x, TH - CM, -s, CJ));
  const NSEG = SEG.length / 4;

  /* ================================================================ physics */
  const mk = () => ({ x: new Float64Array(16), y: new Float64Array(16), vx: new Float64Array(16), vy: new Float64Array(16), on: new Uint8Array(16) });
  const mkEv = () => ({ first: -1, rail: false, np: 0, pots: new Int8Array(16), live: false });
  const B = mk(), SB = mk(), ev = mkEv(), sev = mkEv();
  const copyState = (a, b) => { b.x.set(a.x); b.y.set(a.y); b.vx.set(a.vx); b.vy.set(a.vy); b.on.set(a.on); };
  const resetEv = e => { e.first = -1; e.rail = false; e.np = 0; };
  const potted = (e, i) => { for (let k = 0; k < e.np; k++) if (e.pots[k] === i) return true; return false; };

  function pot(S, e, i, p) {
    S.on[i] = 0;
    if (e.live) potFx(i, S.x[i], S.y[i], S.vx[i], S.vy[i], p);
    S.vx[i] = S.vy[i] = 0;
    e.pots[e.np++] = i;
  }
  function physStep(S, e) {
    const X = S.x, Y = S.y, VX = S.vx, VY = S.vy, ON = S.on;
    let mv = 0;
    for (let i = 0; i < 16; i++) if (ON[i]) { const s = VX[i] * VX[i] + VY[i] * VY[i]; if (s > mv) mv = s; }
    if (mv === 0) return false;
    const n = Math.min(12, Math.max(1, Math.ceil(Math.sqrt(mv) * DT / 3))), hs = DT / n;
    for (let st = 0; st < n; st++) {
      for (let i = 0; i < 16; i++) if (ON[i] && (VX[i] || VY[i])) { X[i] += VX[i] * hs; Y[i] += VY[i] * hs; }
      for (let i = 0; i < 15; i++) {
        if (!ON[i]) continue;
        for (let j = i + 1; j < 16; j++) {
          if (!ON[j]) continue;
          const dx = X[j] - X[i]; if (dx > 2 * R || dx < -2 * R) continue;
          const dy = Y[j] - Y[i]; if (dy > 2 * R || dy < -2 * R) continue;
          const d2 = dx * dx + dy * dy; if (d2 >= D2 || d2 < 1e-9) continue;
          const d = Math.sqrt(d2), nx = dx / d, ny = dy / d, ov = (2 * R - d) / 2;
          X[i] -= nx * ov; Y[i] -= ny * ov; X[j] += nx * ov; Y[j] += ny * ov;
          const rel = (VX[i] - VX[j]) * nx + (VY[i] - VY[j]) * ny;
          if (rel > 0) {
            const jm = rel * (1 + EB) / 2;
            VX[i] -= jm * nx; VY[i] -= jm * ny; VX[j] += jm * nx; VY[j] += jm * ny;
            if (i === 0) { VX[0] += jm * nx * .22; VY[0] += jm * ny * .22; if (e.first < 0) e.first = j; } // natural follow of a rolling cue ball
            if (e.live) sndClack(rel);
          }
        }
      }
      for (let i = 0; i < 16; i++) {
        if (!ON[i]) continue;
        let x = X[i], y = Y[i];
        if (x > R + 1 && x < TW - R - 1 && y > R + 1 && y < TH - R - 1) continue;
        let gone = false;
        for (let p = 0; p < 6; p++) { const P = POCK[p], dx = x - P[0], dy = y - P[1]; if (dx * dx + dy * dy < P[2] * P[2]) { pot(S, e, i, p); gone = true; break; } }
        if (gone) continue;
        for (let k = 0; k < NSEG; k++) {
          const ax = SEG[k * 4], ay = SEG[k * 4 + 1], bx = SEG[k * 4 + 2], by = SEG[k * 4 + 3];
          const ex = bx - ax, ey = by - ay, L2 = ex * ex + ey * ey;
          let t = ((x - ax) * ex + (y - ay) * ey) / L2; t = t < 0 ? 0 : t > 1 ? 1 : t;
          const qx = ax + ex * t, qy = ay + ey * t, dx = x - qx, dy = y - qy, dd = dx * dx + dy * dy;
          if (dd >= R * R || dd < 1e-9) continue;
          const d = Math.sqrt(dd), nx = dx / d, ny = dy / d;
          x = X[i] = qx + nx * R; y = Y[i] = qy + ny * R;
          const vn = VX[i] * nx + VY[i] * ny;
          if (vn < 0) {
            VX[i] -= (1 + EC) * vn * nx; VY[i] -= (1 + EC) * vn * ny;
            const tx = -ny, ty = nx, vt = VX[i] * tx + VY[i] * ty; VX[i] -= vt * .04 * tx; VY[i] -= vt * .04 * ty;
            if (e.first >= 0) e.rail = true;
            if (e.live) sndThud(-vn);
          }
        }
        if (x < -R - 2 || x > TW + R + 2 || y < -R - 2 || y > TH + R + 2) { // fail-safe: anything past the cushions is in a pocket
          let bp = 0, bd = 1e9; for (let p = 0; p < 6; p++) { const d = (x - POCK[p][0]) ** 2 + (y - POCK[p][1]) ** 2; if (d < bd) { bd = d; bp = p; } }
          pot(S, e, i, bp);
        }
      }
    }
    for (let i = 0; i < 16; i++) {
      if (!ON[i] || (!VX[i] && !VY[i])) continue;
      const sp = Math.hypot(VX[i], VY[i]), ns = sp - (MU + KD * sp) * DT;
      if (ns < 2.5) VX[i] = VY[i] = 0; else { const f = ns / sp; VX[i] *= f; VY[i] *= f; }
    }
    return true;
  }
  // distance a ball rolls while slowing from v0 to vf, and the start speed it needs to arrive with vf
  const rollDist = (v0, vf) => (v0 - vf) / KD - MU / (KD * KD) * Math.log((MU + KD * v0) / (MU + KD * vf));
  function speedFor(d, vf) { let lo = vf, hi = 4000; for (let k = 0; k < 32; k++) { const m = (lo + hi) / 2; if (rollDist(m, vf) < d) lo = m; else hi = m; } return hi; }
  const powToV = p => VMIN + (VMAX - VMIN) * Math.pow(clamp(p, 0, 1), 1.3);
  const vToPow = v => Math.pow(clamp((v - VMIN) / (VMAX - VMIN), 0, 1), 1 / 1.3);

  /* ================================================================ rules */
  const tgtOf = p => { const gp = groups[p]; if (!gp) return 'open'; for (let i = gp === 's' ? 1 : 9, e = i + 7; i < e; i++) if (B.on[i]) return gp; return '8'; };
  const legalFirst = (t, i) => t === 'open' ? i !== 8 : t === 's' ? isSolid(i) : t === 't' ? isStripe(i) : i === 8;
  function judge(e, tgt, brk, grp) {
    let foul = '';
    const cue = potted(e, 0), eight = potted(e, 8);
    if (cue) foul = 'Scratch';
    else if (e.first < 0) foul = 'No ball was hit';
    else if (!brk && !legalFirst(tgt, e.first)) foul = tgt === '8' ? 'The 8 must be hit first' : tgt === 'open' ? 'The 8 was hit first' : 'Wrong ball hit first';
    else if (!brk && !e.np && !e.rail) foul = 'No rail after contact';
    let assign = null;
    if (!brk && tgt === 'open' && !foul) for (let k = 0; k < e.np; k++) { const i = e.pots[k]; if (isSolid(i)) { assign = 's'; break; } if (isStripe(i)) { assign = 't'; break; } }
    const mine = assign || grp;
    let cont = false;
    if (!foul) for (let k = 0; k < e.np; k++) { const i = e.pots[k]; if (brk ? i !== 0 : (mine === 's' && isSolid(i)) || (mine === 't' && isStripe(i))) cont = true; }
    const end = eight && !brk ? (tgt === '8' && !foul ? 1 : -1) : 0;
    return { foul, assign, cont, end, eight, cue };
  }

  /* ================================================================ DOM */
  const MODES = [['easy', 'Easy'], ['hard', 'Hard'], ['2p', '2 Players']];
  let mode = kit.load('mode', 'easy'); if (!MODES.some(m => m[0] === mode)) mode = 'easy';
  let felt = clamp(kit.load('felt', 0) | 0, 0, 2);
  const rec = Object.assign({ easy: [0, 0], hard: [0, 0], '2p': [0, 0] }, kit.load('rec', {}));
  const recEl = h('span', { class: 'cc-rec' });
  const seg = h('div', { class: 'st-seg', role: 'group', 'aria-label': 'Opponent' },
    ...MODES.map(([k, l]) => h('button', { type: 'button', 'data-m': k, onclick: () => askMode(k) }, kit.phone && k === '2p' ? '2P' : l)));
  const pauseBtn = kit.btn('Pause', () => (state === 'paused' ? resume() : pause()));
  const bar = h('div', { class: 'st-bar-top' }, kit.btn('New', () => askMode(mode)), seg, h('span', { class: 'st-grow' }), recEl, kit.btn('?', () => help()), pauseBtn);
  const fill = h('div', { class: 'st-fill' });
  root.append(bar, fill);
  const segSync = () => [...seg.children].forEach(b => b.classList.toggle('on', b.dataset.m === mode));
  function recSync() {
    const r = rec[mode];
    recEl.textContent = mode === '2p' ? `P1 ${r[0]} · P2 ${r[1]}` : `Won ${r[0]} · Lost ${r[1]}`;
  }

  /* ================================================================ stage and layouts */
  const LAY = {
    l: { W: 1000, H: 566, tx: 60, ty: 110, rot: false, mx: 930, my: 112, mw: 40, mh: 400 },
    p: { W: 508, H: 1052, tx: 54, ty: 944, rot: true, mx: 54, my: 1000, mw: 400, mh: 40 },
  };
  let lay = LAY.l, sc = 1;
  const S = kit.stage(fill, lay.W, lay.H, () => relayout());
  kit.shotFrom(S.cv);
  const g = S.g;
  const toSx = (x, y) => lay.rot ? lay.tx + y : lay.tx + x, toSy = (x, y) => lay.rot ? lay.ty - x : lay.ty + y;
  const toTx = (sx, sy) => lay.rot ? lay.ty - sy : sx - lay.tx, toTy = (sx, sy) => lay.rot ? sx - lay.tx : sy - lay.ty;
  function tableXf() { if (lay.rot) g.setTransform(0, -sc, sc, 0, lay.tx * sc, lay.ty * sc); else g.setTransform(sc, 0, 0, sc, lay.tx * sc, lay.ty * sc); }
  const screenXf = () => g.setTransform(sc, 0, 0, sc, 0, 0);
  function relayout() {
    const w = fill.clientWidth, hh = fill.clientHeight; if (!w || !hh) return;
    const kl = Math.min(w / LAY.l.W, hh / LAY.l.H), kp = Math.min(w / LAY.p.W, hh / LAY.p.H);
    const want = kp > kl * 1.08 ? LAY.p : LAY.l;
    if (want !== lay || S.W !== want.W) { lay = want; S.W = lay.W; S.H = lay.H; S.fit(true); }
    sc = S.cv.width / S.W;
    buildBg(); buildSprites(); need = true; draw();
  }

  /* ---------- static table art, drawn once per size ---------- */
  const bg = document.createElement('canvas'), bgg = bg.getContext('2d');
  function rrect(c, x, y, w, hh, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + hh, r); c.arcTo(x + w, y + hh, x, y + hh, r); c.arcTo(x, y + hh, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
  function buildBg() {
    bg.width = S.cv.width; bg.height = S.cv.height;
    const c = bgg, F = FELTS[felt];
    c.setTransform(sc, 0, 0, sc, 0, 0);
    const rg = c.createRadialGradient(S.W / 2, S.H * .55, 40, S.W / 2, S.H * .55, Math.max(S.W, S.H) * .75);
    rg.addColorStop(0, '#26302b'); rg.addColorStop(1, '#070908'); c.fillStyle = rg; c.fillRect(0, 0, S.W, S.H);
    if (lay.rot) c.setTransform(0, -sc, sc, 0, lay.tx * sc, lay.ty * sc); else c.setTransform(sc, 0, 0, sc, lay.tx * sc, lay.ty * sc);
    // drop shadow of the whole table
    c.fillStyle = 'rgba(0,0,0,.45)'; rrect(c, -RAIL + 4, -RAIL + 10, TW + RAIL * 2, TH + RAIL * 2, 22); c.fill();
    // wooden frame
    const wg = c.createLinearGradient(0, -RAIL, 0, TH + RAIL);
    wg.addColorStop(0, '#7a4524'); wg.addColorStop(.5, '#5a2f17'); wg.addColorStop(1, '#3f1f0e');
    c.fillStyle = wg; rrect(c, -RAIL, -RAIL, TW + RAIL * 2, TH + RAIL * 2, 20); c.fill();
    c.save(); rrect(c, -RAIL, -RAIL, TW + RAIL * 2, TH + RAIL * 2, 20); c.clip();
    c.lineWidth = 1;
    for (let k = 0; k < 26; k++) { // wood grain
      const y0 = -RAIL + ((k * 37) % (TH + RAIL * 2)), a = .05 + (k % 3) * .025;
      c.strokeStyle = k % 2 ? `rgba(255,214,160,${a})` : `rgba(0,0,0,${a + .04})`;
      c.beginPath(); c.moveTo(-RAIL, y0); for (let x = -RAIL; x <= TW + RAIL; x += 60) c.lineTo(x, y0 + Math.sin(x / 90 + k) * 3); c.stroke();
    }
    c.restore();
    c.strokeStyle = 'rgba(255,220,170,.35)'; c.lineWidth = 1.5; rrect(c, -RAIL + 1.5, -RAIL + 1.5, TW + RAIL * 2 - 3, TH + RAIL * 2 - 3, 19); c.stroke();
    c.strokeStyle = 'rgba(0,0,0,.5)'; c.lineWidth = 2; c.strokeRect(-CD - 1, -CD - 1, TW + CD * 2 + 2, TH + CD * 2 + 2);
    // felt bed
    const fg = c.createRadialGradient(TW / 2, TH / 2, 30, TW / 2, TH / 2, TW * .62);
    fg.addColorStop(0, F[1]); fg.addColorStop(1, F[2]); c.fillStyle = fg; c.fillRect(-CD, -CD, TW + CD * 2, TH + CD * 2);
    // felt nap: a fixed pseudo-random speckle
    let sd = 7; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
    for (let k = 0; k < 900; k++) { c.fillStyle = k % 2 ? 'rgba(255,255,255,.035)' : 'rgba(0,0,0,.05)'; c.fillRect(rnd() * TW, rnd() * TH, 1.4, 1.4); }
    // markings: head string, head and foot spots
    c.strokeStyle = 'rgba(255,255,255,.14)'; c.lineWidth = 1; c.beginPath(); c.moveTo(HEADX, 0); c.lineTo(HEADX, TH); c.stroke();
    c.fillStyle = 'rgba(255,255,255,.3)'; [[HEADX, 200], [600, 200]].forEach(([x, y]) => { c.beginPath(); c.arc(x, y, 2.4, 0, 7); c.fill(); });
    // pockets
    POCK.forEach(P => {
      c.fillStyle = '#c9a36a'; c.beginPath(); c.arc(P[3], P[4], P[5] + 4, 0, 7); c.fill();
      const pg = c.createRadialGradient(P[3], P[4], 2, P[3], P[4], P[5]); pg.addColorStop(0, '#000'); pg.addColorStop(.8, '#0b0b0b'); pg.addColorStop(1, '#2a2a2a');
      c.fillStyle = pg; c.beginPath(); c.arc(P[3], P[4], P[5], 0, 7); c.fill();
    });
    // cushions
    CUSH.forEach(q => {
      c.fillStyle = F[2]; c.beginPath(); c.moveTo(q[0], q[1]); for (let k = 2; k < 8; k += 2) c.lineTo(q[k], q[k + 1]); c.closePath(); c.fill();
      c.strokeStyle = 'rgba(255,255,255,.16)'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(q[2], q[3]); c.lineTo(q[4], q[5]); c.stroke();
      c.strokeStyle = 'rgba(0,0,0,.35)'; c.beginPath(); c.moveTo(q[0], q[1]); c.lineTo(q[2], q[3]); c.moveTo(q[4], q[5]); c.lineTo(q[6], q[7]); c.stroke();
    });
    // diamond sights
    c.fillStyle = '#efe3c4';
    const dia = (x, y) => { c.beginPath(); c.moveTo(x, y - 3.4); c.lineTo(x + 2.4, y); c.lineTo(x, y + 3.4); c.lineTo(x - 2.4, y); c.closePath(); c.fill(); };
    [100, 200, 300, 500, 600, 700].forEach(x => { dia(x, -29); dia(x, TH + 29); });
    [100, 200, 300].forEach(y => { dia(-29, y); dia(TW + 29, y); });
  }

  /* ---------- balls: shaded per pixel into a sprite atlas so numbers and stripes roll ---------- */
  const atlas = document.createElement('canvas'), ag = atlas.getContext('2d');
  let SP = 24, img = null, rad = 11;
  const ORI = new Float64Array(16 * 9), dirty = new Uint8Array(16), lastX = new Float64Array(16), lastY = new Float64Array(16);
  const LX = -.45, LY = -.55, LZ = .70, LN = Math.hypot(LX, LY, LZ), lx = LX / LN, ly = LY / LN, lz = LZ / LN;
  const HN = Math.hypot(lx, ly, lz + 1), hx = lx / HN, hy = ly / HN, hz = (lz + 1) / HN;
  function buildSprites() {
    SP = Math.min(80, Math.ceil((2 * R + 2) * sc)); rad = R * sc;
    atlas.width = SP * 16; atlas.height = SP; img = ag.createImageData(SP, SP);
    dirty.fill(1);
  }
  function randOri(i) {
    const o = i * 9; ORI.fill(0, o, o + 9); ORI[o] = ORI[o + 4] = ORI[o + 8] = 1;
    rotBall(i, Math.random() * 2 - 1, Math.random() * 2 - 1, Math.random() * 3);
    rotBall(i, 1, 0, -1.25 + Math.random() * .3); // tilt so the number faces the viewer more often
  }
  function rotBall(i, ax, ay, ang) {
    const L = Math.hypot(ax, ay); if (L < 1e-9 || !ang) return; ax /= L; ay /= L;
    const c = Math.cos(ang), s = Math.sin(ang), t = 1 - c, o = i * 9, M = ORI;
    const r00 = c + t * ax * ax, r01 = t * ax * ay, r02 = s * ay, r10 = r01, r11 = c + t * ay * ay, r12 = -s * ax, r20 = -s * ay, r21 = s * ax, r22 = c;
    for (let k = 0; k < 3; k++) {
      const a = M[o + k], b = M[o + 3 + k], d = M[o + 6 + k];
      M[o + k] = r00 * a + r01 * b + r02 * d; M[o + 3 + k] = r10 * a + r11 * b + r12 * d; M[o + 6 + k] = r20 * a + r21 * b + r22 * d;
    }
    // keep it orthonormal (columns 0 and 1, then 2 = 0 x 1)
    let x0 = M[o], y0 = M[o + 3], z0 = M[o + 6], n = Math.hypot(x0, y0, z0); x0 /= n; y0 /= n; z0 /= n;
    let x1 = M[o + 1], y1 = M[o + 4], z1 = M[o + 7]; const dp = x0 * x1 + y0 * y1 + z0 * z1; x1 -= dp * x0; y1 -= dp * y0; z1 -= dp * z0; n = Math.hypot(x1, y1, z1); x1 /= n; y1 /= n; z1 /= n;
    M[o] = x0; M[o + 3] = y0; M[o + 6] = z0; M[o + 1] = x1; M[o + 4] = y1; M[o + 7] = z1;
    M[o + 2] = y0 * z1 - z0 * y1; M[o + 5] = z0 * x1 - x0 * z1; M[o + 8] = x0 * y1 - y0 * x1;
    dirty[i] = 1;
  }
  function renderBall(i) {
    const D = img.data, o = i * 9, M = ORI, c = SP / 2, cr = RGB[i < 9 ? i : i - 8], stripe = i >= 9, cue = i === 0;
    const m00 = M[o], m01 = M[o + 1], m02 = M[o + 2], m10 = M[o + 3], m11 = M[o + 4], m12 = M[o + 5], m20 = M[o + 6], m21 = M[o + 7], m22 = M[o + 8];
    let p = 0;
    for (let py = 0; py < SP; py++) {
      const v = (py + .5 - c) / rad;
      for (let px = 0; px < SP; px++, p += 4) {
        const u = (px + .5 - c) / rad, r2 = u * u + v * v;
        if (r2 > 1.15) { D[p + 3] = 0; continue; }
        const rr = Math.sqrt(r2), al = clamp((1 - rr) * rad + .5, 0, 1);
        const w = r2 < 1 ? Math.sqrt(1 - r2) : 0;
        const nx = lay.rot ? -v : u, ny = lay.rot ? u : v; // screen normal into table space
        const q0 = m00 * nx + m10 * ny + m20 * w, q1 = m01 * nx + m11 * ny + m21 * w, q2 = m02 * nx + m12 * ny + m22 * w;
        let R0 = cr[0], G0 = cr[1], B0 = cr[2];
        if (cue) { if (q0 > .97 || q0 < -.97 || q1 > .97 || q1 < -.97 || q2 > .97 || q2 < -.97) { R0 = 200; G0 = 40; B0 = 48; } }
        else if (q0 > .83 || q0 < -.83) { R0 = 246; G0 = 242; B0 = 230; if (q0 < .86 && q0 > -.86) { R0 = G0 = B0 = 150; } }
        else if (stripe && (q2 > .5 || q2 < -.5)) { R0 = 243; G0 = 239; B0 = 226; }
        const df = u * lx + v * ly + w * lz, dif = df > 0 ? df : 0;
        let sh = .38 + .72 * dif; sh *= .72 + .28 * w;
        const nh = u * hx + v * hy + w * hz; let spc = nh > 0 ? nh * nh : 0; spc *= spc; spc *= spc; spc *= spc; spc *= spc * 230; // ~ nh^32
        D[p] = R0 * sh + spc; D[p + 1] = G0 * sh + spc; D[p + 2] = B0 * sh + spc; D[p + 3] = al * 255;
      }
    }
    ag.putImageData(img, i * SP, 0);
    dirty[i] = 0;
  }

  /* ================================================================ sound (made in code) */
  let AC = null, master = null, nbuf = null, sndT = 0, sndN = 0;
  function audio() {
    if (AC) { if (AC.state === 'suspended') AC.resume().catch(() => {}); return; }
    const C = window.AudioContext || window.webkitAudioContext; if (!C) return;
    try {
      AC = new C(); master = AC.createGain(); master.gain.value = .5; master.connect(AC.destination);
      nbuf = AC.createBuffer(1, AC.sampleRate * .2 | 0, AC.sampleRate); const d = nbuf.getChannelData(0); for (let k = 0; k < d.length; k++) d[k] = Math.random() * 2 - 1;
    } catch (_) { AC = null; }
  }
  function sndOk() {
    if (!AC || AC.state !== 'running') return false;
    const X = window.ErrorOSSfx; if (X && X.enabled === false) return false;
    const now = AC.currentTime; if (now - sndT > .03) { sndT = now; sndN = 0; } return ++sndN <= 3;
  }
  function blip(f, dur, gain, type, f2) {
    try {
      const t = AC.currentTime, o = AC.createOscillator(), gn = AC.createGain();
      o.type = type || 'sine'; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + dur);
      gn.gain.setValueAtTime(gain, t); gn.gain.exponentialRampToValueAtTime(.0001, t + dur);
      o.connect(gn); gn.connect(master); o.start(t); o.stop(t + dur + .02);
    } catch (_) { /* stay silent */ }
  }
  function hiss(dur, f, gain, type) {
    try {
      const t = AC.currentTime, s = AC.createBufferSource(), fl = AC.createBiquadFilter(), gn = AC.createGain();
      s.buffer = nbuf; fl.type = type || 'bandpass'; fl.frequency.value = f; fl.Q.value = 1.2;
      gn.gain.setValueAtTime(gain, t); gn.gain.exponentialRampToValueAtTime(.0001, t + dur);
      s.connect(fl); fl.connect(gn); gn.connect(master); s.start(t); s.stop(t + dur + .02);
    } catch (_) { /* stay silent */ }
  }
  function sndClack(v) { if (v < 15 || !sndOk()) return; const a = Math.min(1, v / 900); blip(2600 + Math.random() * 500, .045, .35 * a + .03, 'triangle', 1900); hiss(.03, 3800, .25 * a); }
  function sndThud(v) { if (v < 25 || !sndOk()) return; const a = Math.min(1, v / 1000); blip(140, .09, .3 * a + .03, 'sine', 70); hiss(.05, 700, .12 * a, 'lowpass'); }
  function sndPot() { if (!sndOk()) return; blip(220, .18, .3, 'sine', 90); hiss(.12, 500, .2, 'lowpass'); blip(120, .25, .2, 'triangle', 60); }
  function sndCue(p) { if (!sndOk()) return; blip(900, .05, .2 + p * .3, 'square', 500); hiss(.05, 1800, .2 + p * .2); }

  /* ================================================================ game state */
  let state = 'title', overCard = null, paused0 = null, ov = null, need = true;
  let turn = 0, groups = [null, null], brk = true, bih = false, kitchen = true, shots = 0;
  let aim = 0, power = .55, drag = null, strikeT = 0, strikeV = 0, settleT = 0, rollSteps = 0, acc = 0;
  let shotTgt = 'open', shotBrk = true, msg = '', msgT = 0, pop = '', popT = 0, popC = '#fff', hoverOK = false;
  const POTS = Array.from({ length: 16 }, () => ({ on: false, i: 0, x: 0, y: 0, px: 0, py: 0, t: 0 }));
  const human = p => mode === '2p' || p === 0;
  const names = () => mode === '2p' ? ['Player 1', 'Player 2'] : ['You', 'CPU'];
  const grpName = gp => gp === 's' ? 'Solids' : 'Stripes';

  function potFx(i, x, y, vx, vy, p) {
    const s = POTS.find(q => !q.on) || POTS[0];
    s.on = true; s.i = i; s.x = x; s.y = y; s.px = POCK[p][3]; s.py = POCK[p][4]; s.t = 0;
    sndPot(); if (i !== 0) kit.sfx(null, 'light');
  }
  function say(t, sticky) { msg = t; msgT = sticky ? 1e9 : 4000; need = true; }
  function popUp(t, c) { pop = t; popC = c || '#fff'; popT = 1400; need = true; }

  function rack() {
    B.vx.fill(0); B.vy.fill(0); B.on.fill(1);
    const pool = [2, 3, 4, 5, 6, 7, 10, 11, 12, 13, 14, 15];
    for (let k = pool.length - 1; k > 0; k--) { const j = Math.random() * (k + 1) | 0; [pool[k], pool[j]] = [pool[j], pool[k]]; }
    const solidBack = Math.random() < .5, order = [];
    for (let r = 0; r < 5; r++) for (let c = 0; c <= r; c++) {
      let id;
      if (r === 0) id = 1; else if (r === 2 && c === 1) id = 8;
      else if (r === 4 && c === 0) id = solidBack ? pool.splice(pool.findIndex(isSolid), 1)[0] : pool.splice(pool.findIndex(isStripe), 1)[0];
      else if (r === 4 && c === 4) id = solidBack ? pool.splice(pool.findIndex(isStripe), 1)[0] : pool.splice(pool.findIndex(isSolid), 1)[0];
      else id = null;
      order.push([r, c, id]);
    }
    const rest = pool.slice(); // what is left fills the free spots, plus ball 9 kept for variety
    rest.push(9);
    for (let k = rest.length - 1; k > 0; k--) { const j = Math.random() * (k + 1) | 0; [rest[k], rest[j]] = [rest[j], rest[k]]; }
    order.forEach(([r, c, id]) => {
      if (id == null) id = rest.pop();
      B.x[id] = 600 + r * (Math.sqrt(3) * R + .15) + (Math.random() - .5) * .08;
      B.y[id] = 200 + (c - r / 2) * (2 * R + .2) + (Math.random() - .5) * .08;
    });
    B.x[0] = HEADX - 60; B.y[0] = 200;
    for (let i = 0; i < 16; i++) { randOri(i); lastX[i] = B.x[i]; lastY[i] = B.y[i]; }
  }
  function newGame(m) {
    if (m) { mode = m; kit.save('mode', mode); }
    segSync(); recSync(); card(null);
    turn = mode === '2p' ? 0 : (rec[mode][0] + rec[mode][1]) % 2; // vs the CPU, break in turns
    groups = [null, null]; brk = true; bih = true; kitchen = true; shots = 0; power = .9; aim = 0; drag = null;
    POTS.forEach(q => { q.on = false; });
    rack();
    say(`${names()[turn]} to break`);
    beginTurn();
    kit.save('game', null);
  }
  function beginTurn() {
    need = true; drag = null;
    if (bih) { const c = freeSpot(kitchen ? HEADX - 60 : HEADX, 200); B.x[0] = c[0]; B.y[0] = c[1]; B.on[0] = 1; B.vx[0] = B.vy[0] = 0; lastX[0] = c[0]; lastY[0] = c[1]; }
    if (human(turn)) { state = 'aim'; if (!brk) aim = aimToward(); }
    else { state = 'cpu'; cpuStart(); }
  }
  function aimToward() { // a friendly default aim: at the nearest legal ball
    const t = tgtOf(turn); let best = -1, bd = 1e9;
    for (let i = 1; i < 16; i++) if (B.on[i] && legalFirst(t, i)) { const d = (B.x[i] - B.x[0]) ** 2 + (B.y[i] - B.y[0]) ** 2; if (d < bd) { bd = d; best = i; } }
    return best < 0 ? aim : Math.atan2(B.y[best] - B.y[0], B.x[best] - B.x[0]);
  }
  function freeSpot(x, y) {
    for (let r = 0; r < 400; r += 6) for (let k = 0; k < 16; k++) {
      const a = k / 16 * Math.PI * 2, px = x + Math.cos(a) * r, py = y + Math.sin(a) * r;
      if (okSpot(px, py, kitchen && bih)) return [px, py];
      if (!r) break;
    }
    return [x, y];
  }
  function okSpot(x, y, kit0) {
    if (x < R + 1 || x > TW - R - 1 || y < R + 1 || y > TH - R - 1 || (kit0 && x > HEADX)) return false;
    for (let i = 1; i < 16; i++) if (B.on[i] && (B.x[i] - x) ** 2 + (B.y[i] - y) ** 2 < (2 * R + .6) ** 2) return false;
    return true;
  }

  function shoot(v) {
    if (state !== 'aim' && state !== 'cpu') return;
    shotTgt = tgtOf(turn); shotBrk = brk;
    strikeV = v; strikeT = 0; state = 'strike'; drag = null; need = true;
    audio();
  }
  function launch() {
    B.vx[0] = Math.cos(aim) * strikeV; B.vy[0] = Math.sin(aim) * strikeV;
    resetEv(ev); ev.live = true; rollSteps = 0; acc = 0; state = 'roll'; shots++;
    sndCue(strikeV / VMAX); kit.sfx(null, strikeV > 1000 ? 'medium' : 'light');
    bih = false;
  }
  function settle() {
    ev.live = false;
    const p = turn, nm = names(), r = judge(ev, shotTgt, shotBrk, groups[p]);
    if (r.end) return gameOver(r.end > 0 ? p : 1 - p, r.end > 0 ? 'Sank the 8!' : r.foul ? `Foul on the 8: ${r.foul.toLowerCase()}` : 'Sank the 8 too early');
    if (r.eight) { const s = spotNear(600, 200); B.x[8] = s[0]; B.y[8] = s[1]; B.on[8] = 1; B.vx[8] = B.vy[8] = 0; lastX[8] = s[0]; lastY[8] = s[1]; popUp('8 back on the spot', '#ffe08a'); }
    if (r.assign) { groups[p] = r.assign; groups[1 - p] = r.assign === 's' ? 't' : 's'; popUp(`${nm[p]}: ${grpName(r.assign)}`, '#ffe08a'); }
    kitchen = false;
    if (r.foul) {
      turn = 1 - p; bih = true; kitchen = shotBrk && r.cue;
      kit.sfx('error', 'warning'); popUp('Foul!', '#ff7a6b');
      say(`${r.foul}. ${nm[turn]} ${nm[turn] === 'You' ? 'have' : 'has'} ball in hand`);
    } else if (r.cont) {
      if (!r.assign) popUp(shotBrk ? 'Great break!' : ['Nice!', 'Clean!', 'In!', 'Lovely shot'][Math.random() * 4 | 0], '#9effc2');
      say(tgtOf(p) === '8' ? `${nm[p]}: now sink the 8` : `${nm[p]} ${nm[p] === 'You' ? 'shoot' : 'shoots'} again`);
    } else {
      turn = 1 - p; bih = false;
      say(`${nm[turn]} to shoot`);
    }
    brk = false;
    saveGame();
    beginTurn();
  }
  function spotNear(x, y) { for (let d = 0; d < 200; d += 2) { const px = x + d; if (okSpot(px, y, false) && (B.x[0] - px) ** 2 + (B.y[0] - y) ** 2 > 4 * R * R) return [px, y]; } return [x, y]; }
  function gameOver(w, why) {
    state = 'over'; drag = null; need = true;
    const nm = names(); say(why, true);
    if (mode === '2p') rec['2p'][w]++; else rec[mode][w === 0 ? 0 : 1]++;
    kit.save('rec', rec); recSync(); kit.save('game', null);
    let extra = '';
    if (mode !== '2p') {
      let st = kit.load('streak', 0); st = w === 0 ? st + 1 : 0; kit.save('streak', st);
      const best = kit.hi.set(st) && st > 1;
      extra = w === 0 ? (st > 1 ? ` Win streak: ${st}${best ? ' (best!)' : ''}.` : '') : '';
    }
    const youWin = mode === '2p' || w === 0;
    kit.sfx(youWin ? 'chord' : 'error', youWin ? 'success' : 'error');
    if (youWin) popUp(mode === '2p' ? `${nm[w]} wins!` : 'You win!', '#ffe08a');
    const t = mode === '2p' ? `${nm[w]} wins` : w === 0 ? 'You win!' : 'The CPU wins';
    overCard = { title: t, text: `${why}${extra}`, btn: 'Play again', onBtn: () => newGame() };
    setTimeout(() => { if (state === 'over' && root.isConnected) card(overCard); }, 900);
  }
  function saveGame() {
    const balls = []; for (let i = 0; i < 16; i++) balls.push(B.on[i] ? [Math.round(B.x[i] * 10) / 10, Math.round(B.y[i] * 10) / 10] : 0);
    kit.save('game', { mode, turn, groups, brk, bih, kitchen, shots, balls });
  }
  function loadGame(sv) {
    mode = sv.mode; segSync(); recSync();
    turn = sv.turn ? 1 : 0; groups = sv.groups; brk = !!sv.brk; bih = !!sv.bih; kitchen = !!sv.kitchen; shots = sv.shots | 0;
    B.vx.fill(0); B.vy.fill(0);
    for (let i = 0; i < 16; i++) { const b = sv.balls[i]; B.on[i] = b ? 1 : 0; if (b) { B.x[i] = b[0]; B.y[i] = b[1]; } randOri(i); lastX[i] = B.x[i]; lastY[i] = B.y[i]; }
    card(null); say(`${names()[turn]} to shoot`); beginTurn();
  }

  /* ================================================================ the computer player */
  let cpu = null;
  function clearPath(ax, ay, bx, by, i1, i2, S0) {
    const ex = bx - ax, ey = by - ay, L2 = ex * ex + ey * ey || 1;
    for (let k = 1; k < 16; k++) {
      if (k === i1 || k === i2 || !S0.on[k]) continue;
      let t = ((S0.x[k] - ax) * ex + (S0.y[k] - ay) * ey) / L2; if (t < 0) t = 0; else if (t > 1) t = 1;
      const dx = ax + ex * t - S0.x[k], dy = ay + ey * t - S0.y[k];
      if (dx * dx + dy * dy < D2 * .97) return false;
    }
    return true;
  }
  // every pocketable shot from (cx, cy) for a player whose target is tgt; pushes {cx, cy, a, v, s}
  function shotsFrom(cx, cy, tgt, S0, out, cap) {
    for (let i = 1; i < 16; i++) {
      if (!S0.on[i] || !legalFirst(tgt, i)) continue;
      const bx = S0.x[i], by = S0.y[i];
      for (let p = 0; p < 6; p++) {
        const P = POCK[p], px = P[6], py = P[7]; let dx = px - bx, dy = py - by; const d2 = Math.hypot(dx, dy); dx /= d2; dy /= d2;
        if (dx * P[8] + dy * P[9] < (p === 1 || p === 4 ? .5 : .55)) continue;
        const gx = bx - dx * 2 * R, gy = by - dy * 2 * R;
        if (gx < R || gx > TW - R || gy < R || gy > TH - R) continue;
        let ux = gx - cx, uy = gy - cy; const d1 = Math.hypot(ux, uy); if (d1 < 1) continue; ux /= d1; uy /= d1;
        const cut = ux * dx + uy * dy; if (cut < .25) continue;
        if (!clearPath(bx, by, px, py, i, -1, S0) || !clearPath(cx, cy, gx, gy, i, -1, S0)) continue;
        const vObj = speedFor(d2 + 12, 95), vc = speedFor(d1, vObj / (cut * .975 * .9));
        if (vc > VMAX * 1.02) continue;
        const s = cut * cut / (1 + (d1 * .5 + d2) / 500);
        out.push({ cx, cy, a: Math.atan2(uy, ux), v: Math.min(VMAX, vc), s, i });
        if (out.length >= cap) return out;
      }
    }
    return out;
  }
  function bestScoreFrom(cx, cy, tgt, S0) { const o = shotsFrom(cx, cy, tgt, S0, [], 40); let b = 0; for (const q of o) if (q.s > b) b = q.s; return b; }
  function cpuStart() {
    const hard = mode === 'hard', tgt = tgtOf(turn);
    cpu = { t: 0, phase: 'think', list: [], k: 0, best: null, bestS: -1e9, hard, tgt, from: aim, fromX: B.x[0], fromY: B.y[0] };
    say(`CPU is thinking…`, true);
    if (brk) { // the break: from the kitchen, full power into the rack
      const y = 200 + (Math.random() - .5) * 120, x = HEADX - 40 - Math.random() * 60;
      cpu.best = { cx: x, cy: y, a: Math.atan2(200 + (Math.random() - .5) * 4 - y, 600 - x), v: VMAX * (.88 + Math.random() * .12) };
      cpu.phase = 'pick'; return;
    }
    const cands = [];
    if (bih) { // pick a spot behind a ball for a straight-ish shot
      for (let i = 1; i < 16; i++) {
        if (!B.on[i] || !legalFirst(tgt, i)) continue;
        for (let p = 0; p < 6; p++) {
          const P = POCK[p]; let dx = P[6] - B.x[i], dy = P[7] - B.y[i]; const d2 = Math.hypot(dx, dy); dx /= d2; dy /= d2;
          if (dx * P[8] + dy * P[9] < .55 || !clearPath(B.x[i], B.y[i], P[6], P[7], i, -1, B)) continue;
          for (const back of [55, 110]) for (const tw of [0, .3, -.3]) {
            const c = Math.cos(tw), s = Math.sin(tw), bx = dx * c - dy * s, by = dx * s + dy * c;
            const cx = B.x[i] - dx * 2 * R - bx * back, cy = B.y[i] - dy * 2 * R - by * back;
            if (!okSpot(cx, cy, kitchen)) continue;
            shotsFrom(cx, cy, tgt, B, cands, 400);
          }
        }
      }
      if (!cands.length) { const c = freeSpot(HEADX, 200); shotsFrom(c[0], c[1], tgt, B, cands, 400); if (!cands.length) cands.push({ cx: c[0], cy: c[1], a: 0, v: 600, s: 0 }); }
    } else shotsFrom(B.x[0], B.y[0], tgt, B, cands, 400);
    cands.sort((a, b) => b.s - a.s);
    const top = cands.slice(0, hard ? 14 : 5);
    if (hard) {
      top.forEach(c => { cpu.list.push(c); cpu.list.push({ ...c, v: Math.min(VMAX, c.v * 1.4) }); cpu.list.push({ ...c, v: Math.min(VMAX, c.v * 2) }); });
    } else if (top.length) {
      cpu.best = top[Math.random() * Math.min(3, top.length) | 0]; cpu.best = { ...cpu.best, v: Math.min(VMAX, cpu.best.v * (1.15 + Math.random() * .35)) };
    }
    // safety / fallback shots: hit a legal ball fairly full at a gentle pace
    const cx = cands.length && bih ? cands[0].cx : B.x[0], cy = cands.length && bih ? cands[0].cy : B.y[0];
    let nS = 0;
    for (let i = 1; i < 16 && nS < (hard ? 10 : 4); i++) {
      if (!B.on[i] || !legalFirst(tgt, i)) continue;
      for (const off of [0, .6, -.6, 1.3, -1.3]) {
        const a = Math.atan2(B.y[i] - cy, B.x[i] - cx), d = Math.hypot(B.x[i] - cx, B.y[i] - cy), da = Math.asin(clamp(off * R / d, -1, 1));
        if (!clearPath(cx, cy, B.x[i], B.y[i], i, -1, B)) break;
        const fb = { cx, cy, a: a + da, v: clamp(speedFor(d + 160, 60), 250, 900), s: -1, safe: true };
        if (hard) cpu.list.push(fb); else if (!cpu.best) cpu.best = fb;
        nS++;
      }
    }
    if (!cpu.best && !cpu.list.length) { // boxed in: hit hard toward the nearest legal ball and hope
      let bi = 1; for (let i = 1; i < 16; i++) if (B.on[i] && legalFirst(tgt, i)) { bi = i; break; }
      cpu.best = { cx, cy, a: Math.atan2(B.y[bi] - cy, B.x[bi] - cx), v: 900 };
    }
    if (!hard) cpu.phase = 'pick';
  }
  function cpuSim(c) { // try a shot in the silent copy and score what happens
    copyState(B, SB); resetEv(sev);
    SB.x[0] = c.cx; SB.y[0] = c.cy; SB.on[0] = 1; SB.vx[0] = Math.cos(c.a) * c.v; SB.vy[0] = Math.sin(c.a) * c.v;
    for (let k = 0; k < 240 * 20; k++) if (!physStep(SB, sev)) break;
    const r = judge(sev, cpu.tgt, false, groups[turn]);
    if (r.end > 0) return 1e6; if (r.end < 0) return -1e6;
    if (r.foul) return -2000 - (r.cue ? 500 : 0);
    const mine = r.assign || groups[turn], other = mine === 's' ? 't' : mine === 't' ? 's' : 'open';
    if (r.cont) {
      let left = 0; for (let i = 1; i < 16; i++) if (SB.on[i] && (mine === 's' ? isSolid(i) : isStripe(i))) left++;
      const nt = mine ? (left ? mine : '8') : 'open';
      return 1000 + bestScoreFrom(SB.x[0], SB.y[0], nt, SB) * 600;
    }
    // no pot: leave the opponent as little as possible
    let ol = 0; for (let i = 1; i < 16; i++) if (SB.on[i] && (other === 's' ? isSolid(i) : isStripe(i))) ol++;
    return -bestScoreFrom(SB.x[0], SB.y[0], other === 'open' ? 'open' : ol ? other : '8', SB) * 500;
  }
  function cpuTick(dt) {
    const c = cpu; c.t += dt;
    if (c.phase === 'think') {
      const t0 = performance.now();
      while (c.k < c.list.length && performance.now() - t0 < 6) {
        const q = c.list[c.k++], s = cpuSim(q) + (q.safe ? -50 : 0);
        if (s > c.bestS) { c.bestS = s; c.best = q; }
      }
      if (c.k >= c.list.length) c.phase = 'pick';
      need = true;
      return;
    }
    if (c.phase === 'pick') {
      if (c.t < 500) return;
      const q = c.best, sd = c.hard ? .0035 : .03;
      c.aimTo = q.a + gauss() * sd; c.v = clamp(q.v * (c.hard ? 1 + gauss() * .03 : 1 + gauss() * .1), VMIN, VMAX);
      c.from = aim; c.fromX = B.x[0]; c.fromY = B.y[0]; c.cx = q.cx; c.cy = q.cy; c.phase = 'aim'; c.t = 0; msgT = 0;
      return;
    }
    if (c.phase === 'aim') {
      const moveT = bih ? 450 : 0, k = clamp((c.t - moveT) / 700, 0, 1), e = k * k * (3 - 2 * k);
      if (bih) { const m = clamp(c.t / moveT, 0, 1), em = m * m * (3 - 2 * m); B.x[0] = c.fromX + (c.cx - c.fromX) * em; B.y[0] = c.fromY + (c.cy - c.fromY) * em; lastX[0] = B.x[0]; lastY[0] = B.y[0]; }
      let da = c.aimTo - c.from; da = Math.atan2(Math.sin(da), Math.cos(da));
      aim = c.from + da * e; power = vToPow(c.v) * clamp((c.t - moveT - 300) / 500, 0, 1);
      need = true;
      if (c.t > moveT + 1050) { aim = c.aimTo; power = vToPow(c.v); if (bih) { B.x[0] = c.cx; B.y[0] = c.cy; } c.phase = 'done'; shoot(c.v); }
    }
  }
  function gauss() { return (Math.random() + Math.random() + Math.random() - 1.5) * 1.41; }

  /* ================================================================ input */
  const cv = S.cv;
  function tp(e) { const p = S.pt(e); return { sx: p.x, sy: p.y, x: toTx(p.x, p.y), y: toTy(p.x, p.y) }; }
  const inMeter = p => p.sx > lay.mx - 16 && p.sx < lay.mx + lay.mw + 16 && p.sy > lay.my - 16 && p.sy < lay.my + lay.mh + 16;
  const meterVal = p => lay.rot ? clamp((p.sx - lay.mx) / lay.mw, 0, 1) : clamp((p.sy - lay.my) / lay.mh, 0, 1);
  const canPlay = () => state === 'aim' && human(turn);
  function onDown(e) {
    audio();
    if (!canPlay()) return;
    const p = tp(e), dc = Math.hypot(p.x - B.x[0], p.y - B.y[0]);
    try { cv.setPointerCapture(e.pointerId); } catch (_) { /* fine */ }
    if (inMeter(p)) { drag = { m: 'meter' }; power = meterVal(p); }
    else if (bih && dc < R * (e.pointerType === 'mouse' ? 1.5 : 2.2)) drag = { m: 'move', ox: B.x[0] - p.x, oy: B.y[0] - p.y };
    else if (dc < 80) drag = { m: 'sling', x0: p.x, y0: p.y, p0: power, live: false };
    else if (e.pointerType === 'mouse') { drag = { m: 'pull', sx: p.sx, sy: p.sy, p0: power, live: false }; aim = Math.atan2(p.y - B.y[0], p.x - B.x[0]); }
    else { drag = { m: 'aim' }; aim = Math.atan2(p.y - B.y[0], p.x - B.x[0]); }
    need = true; e.preventDefault();
  }
  function onMove(e) {
    if (!canPlay()) return;
    const p = tp(e);
    if (!drag) {
      if (e.pointerType === 'mouse' && p.x > -RAIL && p.x < TW + RAIL && p.y > -RAIL && p.y < TH + RAIL && Math.hypot(p.x - B.x[0], p.y - B.y[0]) > R * 1.5) { aim = Math.atan2(p.y - B.y[0], p.x - B.x[0]); need = true; hoverOK = true; }
      return;
    }
    need = true;
    if (drag.m === 'meter') power = meterVal(p);
    else if (drag.m === 'move') {
      const x = clamp(p.x + drag.ox, R + 1, (kitchen ? HEADX : TW - R - 1)), y = clamp(p.y + drag.oy, R + 1, TH - R - 1);
      if (okSpot(x, y, kitchen)) { B.x[0] = x; B.y[0] = y; lastX[0] = x; lastY[0] = y; }
    } else if (drag.m === 'sling') {
      const vx = B.x[0] - p.x, vy = B.y[0] - p.y, d = Math.hypot(vx, vy), moved = Math.hypot(p.x - drag.x0, p.y - drag.y0);
      if (moved > 8 || drag.live) { drag.live = true; if (d > 6) aim = Math.atan2(vy, vx); power = clamp((d - 14) / 190, 0, 1); }
    } else if (drag.m === 'pull') { // only pulling back, away from the aim, adds power
      const ax = toSx(Math.cos(aim), Math.sin(aim)) - toSx(0, 0), ay = toSy(Math.cos(aim), Math.sin(aim)) - toSy(0, 0);
      const d = -((p.sx - drag.sx) * ax + (p.sy - drag.sy) * ay);
      if (d > 6 || drag.live) { drag.live = true; power = clamp((d - 6) / 190, 0, 1); }
    } else if (drag.m === 'aim') aim = Math.atan2(p.y - B.y[0], p.x - B.x[0]);
  }
  function onUp() {
    if (!drag) return;
    const m = drag.m, live = drag.live; drag = null; need = true;
    if (!canPlay()) return;
    if (m === 'meter' || ((m === 'sling' || m === 'pull') && live)) { if (power > .03) shoot(powToV(power)); else power = .5; }
  }
  cv.addEventListener('pointerdown', onDown);
  cv.addEventListener('pointermove', onMove);
  cv.addEventListener('pointerup', onUp);
  cv.addEventListener('pointercancel', () => { drag = null; need = true; });
  cv.addEventListener('contextmenu', e => e.preventDefault());
  kit.keys(e => {
    const k = e.key.toLowerCase();
    if (k === 'p' || k === 'escape') { if (drag) { drag = null; need = true; return true; } if (state === 'paused') resume(); else pause(); return true; }
    if (state === 'title' || state === 'over') {
      if (k === 'enter' || k === ' ') { if (state === 'over' && !ov) return true; const b = ov && ov.querySelector('.st-btn-pri'); if (b) b.click(); else newGame(); return true; } /* the card's main button: Continue keeps a saved rack */
      return;
    }
    if (state === 'paused') { if (k === ' ' || k === 'enter') { resume(); return true; } return; }
    if (!canPlay()) return k === ' ' || k.startsWith('arrow');
    const st = e.shiftKey ? .002 : .012;
    if (k === 'arrowleft' || k === 'a') { aim -= st; need = true; return true; }
    if (k === 'arrowright' || k === 'd') { aim += st; need = true; return true; }
    if (k === 'arrowup' || k === 'w') { power = clamp(power + .05, 0, 1); need = true; return true; }
    if (k === 'arrowdown' || k === 's') { power = clamp(power - .05, .05, 1); need = true; return true; }
    if (k === ' ' || k === 'enter') { audio(); shoot(powToV(Math.max(.05, power))); return true; }
  });

  /* ================================================================ drawing */
  const DASH = [7, 6], NODASH = [];
  let cueGrad = null;
  function rayHit(ox, oy, dx, dy) { // first ball or cushion along the aim line
    let bt = 1e9, bi = -1;
    for (let i = 1; i < 16; i++) {
      if (!B.on[i]) continue;
      const fx = ox - B.x[i], fy = oy - B.y[i], b = fx * dx + fy * dy, c = fx * fx + fy * fy - D2, disc = b * b - c;
      if (disc < 0) continue; const t = -b - Math.sqrt(disc); if (t > 0 && t < bt) { bt = t; bi = i; }
    }
    const tx = dx > 0 ? (TW - R - ox) / dx : dx < 0 ? (R - ox) / dx : 1e9, ty = dy > 0 ? (TH - R - oy) / dy : dy < 0 ? (R - oy) / dy : 1e9, tw = Math.min(tx, ty);
    if (tw < bt) return { t: Math.max(0, tw), i: -1 };
    return { t: bt, i: bi };
  }
  function drawCue(x, y, pull) {
    g.save(); g.translate(x, y); g.rotate(aim + Math.PI);
    const x0 = R + 3 + pull, L = 380;
    if (!cueGrad) {
      cueGrad = g.createLinearGradient(0, 0, L, 0);
      cueGrad.addColorStop(0, '#f2f2ee'); cueGrad.addColorStop(.03, '#f2f2ee'); cueGrad.addColorStop(.031, '#e6c48c'); cueGrad.addColorStop(.6, '#d6a865');
      cueGrad.addColorStop(.601, '#1d1d1d'); cueGrad.addColorStop(.78, '#1d1d1d'); cueGrad.addColorStop(.781, '#6b2f17'); cueGrad.addColorStop(1, '#3a1608');
    }
    g.fillStyle = 'rgba(0,0,0,.28)'; g.beginPath(); g.moveTo(x0 + 6, 5); g.lineTo(x0 + L + 6, 8.5); g.lineTo(x0 + L + 6, -1.5); g.lineTo(x0 + 6, 1.8); g.fill();
    g.translate(x0, 0);
    g.fillStyle = cueGrad; g.beginPath(); g.moveTo(0, -2.6); g.lineTo(L, -6); g.arcTo(L + 4, 0, L, 6, 5); g.lineTo(L, 6); g.lineTo(0, 2.6); g.closePath(); g.fill();
    g.fillStyle = '#4a86c8'; g.fillRect(-2, -2.6, 2.4, 5.2);
    g.fillStyle = 'rgba(255,255,255,.22)'; g.fillRect(8, -1.6, L - 20, 1.1);
    g.restore();
  }
  function drawAim() {
    const cx = B.x[0], cy = B.y[0], dx = Math.cos(aim), dy = Math.sin(aim), hit = rayHit(cx, cy, dx, dy), gx = cx + dx * hit.t, gy = cy + dy * hit.t;
    const t = tgtOf(turn), bad = hit.i > 0 && !brk && !legalFirst(t, hit.i);
    g.lineWidth = 1.4; g.setLineDash(DASH); g.strokeStyle = 'rgba(255,255,255,.55)';
    g.beginPath(); g.moveTo(cx + dx * R, cy + dy * R); g.lineTo(gx, gy); g.stroke(); g.setLineDash(NODASH);
    g.strokeStyle = bad ? 'rgba(255,110,100,.95)' : 'rgba(255,255,255,.8)'; g.lineWidth = 1.5;
    g.beginPath(); g.arc(gx, gy, R, 0, 7); g.stroke();
    if (bad) { g.beginPath(); g.moveTo(gx - 5, gy - 5); g.lineTo(gx + 5, gy + 5); g.moveTo(gx + 5, gy - 5); g.lineTo(gx - 5, gy + 5); g.stroke(); }
    if (hit.i > 0) {
      const nx = (B.x[hit.i] - gx) / (2 * R), ny = (B.y[hit.i] - gy) / (2 * R), cs = dx * nx + dy * ny;
      g.strokeStyle = bad ? 'rgba(255,110,100,.8)' : 'rgba(255,240,170,.9)'; g.lineWidth = 2;
      g.beginPath(); g.moveTo(B.x[hit.i], B.y[hit.i]); g.lineTo(B.x[hit.i] + nx * (25 + 70 * cs), B.y[hit.i] + ny * (25 + 70 * cs)); g.stroke();
      const tx = dx - cs * nx, ty = dy - cs * ny;
      g.strokeStyle = 'rgba(255,255,255,.4)'; g.lineWidth = 1.2;
      g.beginPath(); g.moveTo(gx, gy); g.lineTo(gx + tx * 55, gy + ty * 55); g.stroke();
    }
  }
  function drawBalls() {
    // shadows first, all in one path
    g.fillStyle = 'rgba(0,0,0,.32)'; g.beginPath();
    for (let i = 0; i < 16; i++) if (B.on[i]) { const x = toSx(B.x[i], B.y[i]) + 2.6, y = toSy(B.x[i], B.y[i]) + 3.4; g.moveTo(x + R, y); g.arc(x, y, R * 1.02, 0, 7); }
    g.fill();
    const half = SP / 2 / sc;
    for (let i = 0; i < 16; i++) {
      if (!B.on[i]) continue;
      if (dirty[i]) renderBall(i);
      g.drawImage(atlas, i * SP, 0, SP, SP, toSx(B.x[i], B.y[i]) - half, toSy(B.x[i], B.y[i]) - half, SP / sc, SP / sc);
    }
    // numbers on the visible spots
    g.font = `800 ${(R * .74).toFixed(1)}px -apple-system, "Segoe UI", Roboto, system-ui, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle';
    for (let i = 1; i < 16; i++) {
      if (!B.on[i]) continue;
      const o = i * 9, s0 = ORI[o], s1 = ORI[o + 3], s2 = ORI[o + 6];
      const ex = lay.rot ? s1 : s0, ey = lay.rot ? -s0 : s1, X0 = toSx(B.x[i], B.y[i]), Y0 = toSy(B.x[i], B.y[i]);
      for (let sg = 1; sg >= -1; sg -= 2) {
        const z = s2 * sg; if (z < .45) continue;
        g.globalAlpha = clamp((z - .45) * 4, 0, 1); g.fillStyle = '#161616';
        g.fillText(String(i), X0 + ex * sg * R * .98, Y0 + ey * sg * R * .98 + .5);
      }
    }
    g.globalAlpha = 1;
  }
  function drawPots(dt) {
    const half = SP / 2 / sc;
    for (const q of POTS) {
      if (!q.on) continue;
      q.t += dt / 260; if (q.t >= 1) { q.on = false; continue; }
      const k = q.t, x = q.x + (q.px - q.x) * k, y = q.y + (q.py - q.y) * k, s = 1 - k * .55;
      if (dirty[q.i]) renderBall(q.i);
      g.globalAlpha = 1 - k * k;
      g.drawImage(atlas, q.i * SP, 0, SP, SP, toSx(x, y) - half * s, toSy(x, y) - half * s, SP / sc * s, SP / sc * s);
    }
    g.globalAlpha = 1;
  }
  function miniBall(x, y, i, r, dim) {
    g.globalAlpha = dim ? .22 : 1;
    if (i >= 9) { g.fillStyle = '#f3efe2'; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.fillStyle = COL[i - 8]; g.fillRect(x - r * .8, y - r * .5, r * 1.6, r); }
    else { g.fillStyle = COL[i]; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
    g.fillStyle = 'rgba(255,255,255,.45)'; g.beginPath(); g.arc(x - r * .35, y - r * .35, r * .3, 0, 7); g.fill();
    g.globalAlpha = 1;
  }
  function panel(x, y, w, p) {
    const act = p === turn && state !== 'over' && state !== 'title', nm = names(), gp = groups[p];
    rrect(g, x, y, w, 46, 12); g.fillStyle = act ? 'rgba(224,177,90,.2)' : 'rgba(255,255,255,.06)'; g.fill();
    if (act) { g.strokeStyle = '#e0b15a'; g.lineWidth = 2; g.stroke(); }
    g.textAlign = 'left'; g.textBaseline = 'middle';
    g.fillStyle = act ? '#fff' : '#b9c9bf'; g.font = '700 15px -apple-system, "Segoe UI", Roboto, system-ui, sans-serif';
    g.fillText(nm[p] + (mode !== '2p' && p === 1 ? (mode === 'hard' ? ' · Hard' : ' · Easy') : ''), x + 12, y + 15);
    g.font = '600 11px -apple-system, "Segoe UI", Roboto, system-ui, sans-serif'; g.fillStyle = '#9fb3a7';
    const t = gp ? (tgtOf(p) === '8' ? 'On the 8' : grpName(gp)) : 'Table open';
    g.fillText(t, x + 12, y + 33);
    if (gp) {
      const ids = gp === 's' ? [1, 2, 3, 4, 5, 6, 7] : [9, 10, 11, 12, 13, 14, 15];
      const r = Math.min(7.5, (w - 90) / 17), x0 = x + w - 10 - r - 6 * r * 2.3;
      ids.forEach((id, k) => miniBall(x0 + k * r * 2.3, y + 31, id, r, !B.on[id]));
      if (tgtOf(p) === '8') miniBall(x + w - 18, y + 14, 8, r, false);
    }
    if (act && state === 'cpu') { g.fillStyle = '#e0b15a'; for (let k = 0; k < 3; k++) { g.globalAlpha = .35 + .65 * ((performance.now() / 300 + k) % 3 < 1 ? 1 : 0); g.beginPath(); g.arc(x + w - 16 - (2 - k) * 9, y + 14, 2.6, 0, 7); g.fill(); } g.globalAlpha = 1; }
  }
  function drawHud() {
    const W = S.W;
    if (!lay.rot) { panel(16, 6, 330, 0); panel(W - 16 - 330 - 80, 6, 330, 1); }
    else { panel(10, 6, 240, 0); panel(258, 6, 240, 1); }
    if (msg && msgT > 0) {
      g.font = '600 13px -apple-system, "Segoe UI", Roboto, system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#e8f1ec';
      const x = lay.rot ? W / 2 : 16 + 330 + (W - 80 - 16 - 330 - 16 - 330) / 2 + 0, y = lay.rot ? 72 : 30;
      if (!lay.rot) { // narrow middle: wrap into two lines
        const maxW = W - 80 - 16 * 2 - 330 * 2 - 16; let a = msg, b = '';
        if (g.measureText(msg).width > maxW) { const ws = msg.split(' '); a = ''; for (const wd of ws) { if (!b && g.measureText(a + wd).width < maxW) a += (a ? ' ' : '') + wd; else b += (b ? ' ' : '') + wd; } }
        g.fillText(a, x, b ? y - 8 : y); if (b) g.fillText(b, x, y + 9);
      } else g.fillText(msg, x, y);
    }
    // power meter
    const { mx, my, mw, mh } = lay;
    rrect(g, mx, my, mw, mh, 10); g.fillStyle = 'rgba(0,0,0,.45)'; g.fill(); g.strokeStyle = 'rgba(255,255,255,.18)'; g.lineWidth = 1; g.stroke();
    const showP = state === 'aim' || state === 'cpu' || state === 'strike' ? power : 0;
    if (showP > 0) {
      const col = showP < .5 ? `rgb(${80 + showP * 340 | 0},210,110)` : `rgb(250,${250 - (showP - .5) * 300 | 0},80)`;
      g.fillStyle = col;
      if (lay.rot) { rrect(g, mx + 3, my + 3, Math.max(8, (mw - 6) * showP), mh - 6, 7); } else { rrect(g, mx + 3, my + 3, mw - 6, Math.max(8, (mh - 6) * showP), 7); }
      g.fill();
    }
    g.fillStyle = 'rgba(255,255,255,.7)'; g.font = '700 10px -apple-system, "Segoe UI", Roboto, system-ui, sans-serif'; g.textAlign = 'center';
    if (lay.rot) g.fillText('POWER ' + Math.round(showP * 100) + '%', mx + mw / 2, my + mh / 2);
    else { g.fillText('POWER', mx + mw / 2, my - 12); g.fillText(Math.round(showP * 100) + '%', mx + mw / 2, my + mh + 13); }
    if (pop && popT > 0) {
      const a = clamp(popT / 400, 0, 1), rise = kit.reduced() ? 0 : (1 - popT / 1400) * 22;
      g.globalAlpha = a; g.font = '800 30px -apple-system, "Segoe UI", Roboto, system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
      const x = toSx(400, 200), y = toSy(400, 200) - rise;
      g.lineWidth = 5; g.strokeStyle = 'rgba(0,0,0,.55)'; g.strokeText(pop, x, y); g.fillStyle = popC; g.fillText(pop, x, y);
      g.globalAlpha = 1;
    }
  }
  function draw(dt = 0) {
    if (!bg.width) return;
    g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(bg, 0, 0);
    const aiming = (state === 'aim' && human(turn)) || state === 'strike' || (state === 'cpu' && cpu && cpu.phase === 'aim');
    tableXf();
    if (bih && (state === 'aim' || state === 'cpu')) {
      if (kitchen) { g.fillStyle = 'rgba(255,255,255,.05)'; g.fillRect(0, 0, HEADX, TH); }
      g.strokeStyle = 'rgba(255,240,170,.7)'; g.lineWidth = 1.5; g.setLineDash(DASH); g.beginPath(); g.arc(B.x[0], B.y[0], R * 1.9, 0, 7); g.stroke(); g.setLineDash(NODASH);
    }
    if (aiming && B.on[0] && state !== 'strike') drawAim();
    screenXf(); drawBalls(); drawPots(dt);
    if (aiming && B.on[0]) {
      tableXf();
      const pull = state === 'strike' ? Math.max(0, (1 - strikeT / 70)) * (8 + power * 60) : 8 + power * 60;
      drawCue(B.x[0], B.y[0], pull);
    }
    screenXf(); drawHud();
    if (state === 'aim' && human(turn) && !hoverOK && shots < 2 && !drag && msgT <= 0) {
      g.font = '600 12px -apple-system, "Segoe UI", Roboto, system-ui, sans-serif'; g.textAlign = 'center'; g.fillStyle = 'rgba(255,255,255,.75)';
      g.fillText(bih ? 'Drag the cue ball to place it, then pull back from it to shoot' : 'Pull back from the cue ball and let go to shoot', lay.rot ? toSx(300, 200) : toSx(400, 372), lay.rot ? toSy(300, 200) : toSy(400, 372));
    }
  }

  /* ================================================================ frame loop */
  const loop = kit.loop(dt => {
    if (msgT > 0 && msgT < 1e8) { msgT -= dt; if (msgT <= 0) need = true; }
    if (popT > 0) { popT -= dt; need = true; }
    if (POTS.some(q => q.on)) need = true;
    if (state === 'strike') { strikeT += dt; need = true; if (strikeT >= 70) launch(); }
    if (state === 'roll') {
      acc += Math.min(dt, 50) / 1000; let moving = true;
      while (acc >= DT) { acc -= DT; rollSteps++; moving = physStep(B, ev); if (!moving) break; }
      if (rollSteps > 240 * 40) { B.vx.fill(0); B.vy.fill(0); moving = false; }
      // roll the balls by how far they moved this frame
      for (let i = 0; i < 16; i++) {
        if (!B.on[i]) continue;
        const dx = B.x[i] - lastX[i], dy = B.y[i] - lastY[i];
        if (dx || dy) { rotBall(i, -dy, dx, Math.hypot(dx, dy) / R); lastX[i] = B.x[i]; lastY[i] = B.y[i]; }
      }
      need = true;
      if (!moving) { settleT += dt; if (settleT > 250) { settleT = 0; state = 'settle'; settle(); } } else settleT = 0;
    }
    if (state === 'cpu' && cpu) cpuTick(dt);
    if (need) { need = false; draw(dt); }
  });

  /* ================================================================ cards, pause, help */
  function card(o) { if (ov) ov.remove(); ov = o ? kit.overlay(fill, o) : null; }
  function modeButtons(onPick) {
    return h('div', { class: 'cc-modes' }, ...MODES.map(([k, l]) => kit.btn(k === '2p' ? '2 Players (one device)' : `vs CPU · ${l}`, () => onPick(k), k === mode ? 'st-btn-pri' : '')));
  }
  function title() {
    state = 'title'; need = true;
    const sv = kit.load('game', null);
    const extra = h('div', { class: 'cc-modes' });
    if (sv && sv.balls) extra.append(kit.btn('Continue last game', () => loadGame(sv), 'st-btn-pri'));
    extra.append(modeButtons(k => newGame(k)), kit.btn('How to play', () => help()));
    card({ title: 'Cue Club', text: 'Eight-ball pool. Sink your group, solids or stripes, then the 8.', extra });
  }
  function askMode(k) {
    const live = ['aim', 'cpu', 'roll', 'strike', 'settle'].includes(state) && shots > 0;
    if (!live) { if (state === 'paused') state = paused0 || 'aim'; return newGame(k); }
    const prev = state; if (prev !== 'paused') paused0 = prev; state = 'paused';
    const ex = h('div', { class: 'cc-modes' }, kit.btn('Keep playing', () => resume()));
    card({ title: 'Start a new game?', text: `This rack will be lost. New game: ${k === '2p' ? '2 players' : 'vs CPU, ' + (k === 'hard' ? 'Hard' : 'Easy')}.`, btn: 'New game', onBtn: () => { state = paused0; newGame(k); }, extra: ex });
  }
  function pause() {
    if (state === 'title' || state === 'over' || state === 'paused') return;
    paused0 = state; state = 'paused'; pauseBtn.textContent = 'Resume'; drag = null;
    card({ title: 'Paused', text: `${names()[turn]} to play · ${mode === '2p' ? '2 players' : 'vs CPU ' + (mode === 'hard' ? 'Hard' : 'Easy')}`, btn: 'Resume', onBtn: resume });
  }
  function resume() {
    if (state !== 'paused') return;
    state = paused0 || 'aim'; paused0 = null; pauseBtn.textContent = 'Pause'; card(null); need = true; acc = 0; loop.start();
  }
  function help() {
    const back = state;
    if (back !== 'title' && back !== 'over' && back !== 'paused') { paused0 = back; state = 'paused'; pauseBtn.textContent = 'Resume'; }
    const li = (b, t) => h('li', {}, h('b', {}, b), ' ' + t);
    const swatches = h('div', { class: 'cc-felt' }, 'Cloth:', ...FELTS.map((f, k) => h('button', {
      type: 'button', class: k === felt ? 'on' : '', 'aria-label': f[0] + ' cloth', title: f[0], style: { background: f[1] },
      onclick: ev2 => { felt = k; kit.save('felt', k); [...ev2.currentTarget.parentNode.querySelectorAll('button')].forEach((b, j) => b.classList.toggle('on', j === k)); buildBg(); need = true; draw(); },
    })));
    const extra = h('div', {}, h('ul', { class: 'cc-help' },
      li('Aim:', kit.phone ? 'touch the table where you want the cue ball to go.' : 'point with the mouse, or Left / Right (Shift for fine).'),
      li('Shoot:', 'press near the cue ball, pull back and let go. The further you pull, the harder. Or drag the power bar' + (kit.phone ? '.' : ', or use Up / Down and Space.')),
      li('Ball in hand:', 'drag the cue ball where you like (behind the line on the break).'),
      li('Rules:', 'pot all your group (solids 1 to 7 or stripes 9 to 15), then the 8. The first ball you pot after the break picks your group.'),
      li('Fouls:', 'scratching, hitting the wrong ball first, or no rail after contact. Your opponent gets ball in hand. Potting the 8 early, or with a foul, loses.')), swatches);
    card({ title: 'How to play', extra, btn: back === 'title' ? 'Back' : 'Got it', onBtn: () => { if (back === 'title') title(); else if (back === 'over') card(overCard); else resume(); } });
  }

  kit.on('pause', () => { pause(); });
  kit.on('resume', () => { need = true; });
  kit.on('destroy', () => { loop.stop(); if (AC) { AC.close().catch(() => {}); AC = null; } });

  /* ================================================================ boot */
  segSync(); recSync();
  rack(); relayout();
  loop.start();
  title();
};
