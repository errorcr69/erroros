/* Sudoku for the ErrorOS Store.
   Every puzzle is generated on the device and checked to have exactly one answer; four levels are graded by the logic needed.
   Tap a cell, then a number. Keyboard: 1-9 place, Shift+1-9 or N toggles notes, arrows / WASD move, Backspace / 0 erases,
   U or Ctrl+Z undoes, H gives a hint, P / Esc pauses. The current puzzle is saved after every move. */
(window.ErrorOSStoreApps = window.ErrorOSStoreApps || {}).sudoku = (root, kit) => {
  'use strict';
  const { h } = kit;
  const FONT = '-apple-system, "Segoe UI", Roboto, system-ui, sans-serif';
  const DIFFS = [['easy', 'Easy'], ['medium', 'Medium'], ['hard', 'Hard'], ['expert', 'Expert']];
  const DNAME = Object.fromEntries(DIFFS);
  const MAXMISS = 3, HINTS = 3;

  if (!document.getElementById('sd-css')) document.head.append(h('style', { id: 'sd-css' }, `
.st-app.sd { background: linear-gradient(180deg, #f5f8ff, #e3eaf8); color: #0f172a; }
.sd .st-fill { touch-action: none; }
.sd .st-ov { background: rgba(15, 23, 42, .42); }
.sd .st-ov-card { gap: 10px; max-width: 340px; }
.sd-diffs { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; width: 100%; margin: 2px 0; }
.sd-diff { display: grid; gap: 2px; padding: 11px 8px; min-height: 54px; border-radius: 13px; border: 1px solid rgba(37, 99, 235, .2); background: #f1f5ff; color: #1e3a8a; font: inherit; font-weight: 800; font-size: 15px; cursor: pointer; transition: transform .12s, background .15s; }
.sd-diff:hover { background: #e3ebff; }
.sd-diff:active { transform: scale(.96); }
.sd-diff small { font-weight: 500; color: #64748b; font-size: 11px; }
.sd-diff.on { background: #2563eb; color: #fff; border-color: transparent; }
.sd-diff.on small { color: #dbe6ff; }
.sd-row { display: flex; align-items: center; justify-content: space-between; gap: 10px; width: 100%; font-size: 13px; color: #334155; text-align: left; }
.sd-row .st-seg button { padding: 6px 12px; }
.sd-row .st-seg button.on { background: #2563eb; color: #fff; }
.sd-links { display: flex; gap: 8px; flex-wrap: wrap; justify-content: center; width: 100%; }
.sd-links .st-btn { flex: 1; }
.sd-help { margin: 0; padding: 0; list-style: none; display: grid; gap: 6px; text-align: left; font-size: 13px; color: #334155; width: 100%; }
.sd .sd-row b, .sd .sd-help b { font-size: 13px; font-weight: 700; color: #0f172a; }
.sd-kbd { display: inline-block; min-width: 18px; padding: 0 5px; border-radius: 5px; background: #eef2f9; border: 1px solid #d5dceb; font-size: 11px; font-weight: 700; text-align: center; color: #1e293b; }
.sd-stats { display: flex; gap: 8px; width: 100%; min-width: 250px; }
.sd-stats div { flex: 1; display: grid; gap: 1px; padding: 8px 4px; border-radius: 12px; background: #f1f5ff; }
.sd-stats b { font-size: 17px; color: #1e3a8a; }
.sd-stats small { font-size: 11px; color: #64748b; }
`));
  root.classList.add('sd');
  const fill = h('div', { class: 'st-fill' });
  root.append(fill);

  /* ---------------------------------------------------------------- tables */
  const RC = new Uint8Array(81), CC = new Uint8Array(81), BC = new Uint8Array(81);
  for (let i = 0; i < 81; i++) { RC[i] = (i / 9) | 0; CC[i] = i % 9; BC[i] = ((RC[i] / 3) | 0) * 3 + ((CC[i] / 3) | 0); }
  const UNITS = [];
  for (let k = 0; k < 9; k++) {
    const r = [], c = [], b = [];
    for (let j = 0; j < 9; j++) { r.push(k * 9 + j); c.push(j * 9 + k); b.push((((k / 3) | 0) * 3 + ((j / 3) | 0)) * 9 + (k % 3) * 3 + (j % 3)); }
    UNITS[k] = r; UNITS[9 + k] = c; UNITS[18 + k] = b;
  }
  const PEERS = [];
  for (let i = 0; i < 81; i++) { const s = []; for (let j = 0; j < 81; j++) if (j !== i && (RC[j] === RC[i] || CC[j] === CC[i] || BC[j] === BC[i])) s.push(j); PEERS[i] = Uint8Array.from(s); }
  const POP = new Uint8Array(1024); for (let m = 1; m < 1024; m++) POP[m] = POP[m >> 1] + (m & 1);
  const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; const t = a[i]; a[i] = a[j]; a[j] = t; } return a; };

  /* ---------------------------------------------------------------- solver + generator */
  // backtracking search with "fewest candidates first". Counts solutions up to limit; with rand it fills g with a random solution.
  function search(g, limit, rand) {
    const r = new Uint16Array(9), c = new Uint16Array(9), b = new Uint16Array(9);
    for (let i = 0; i < 81; i++) if (g[i]) { const m = 1 << g[i]; if ((r[RC[i]] | c[CC[i]] | b[BC[i]]) & m) return 0; r[RC[i]] |= m; c[CC[i]] |= m; b[BC[i]] |= m; }
    let count = 0;
    const rec = () => {
      let best = -1, bm = 0, bn = 10;
      for (let i = 0; i < 81; i++) if (!g[i]) { const m = ~(r[RC[i]] | c[CC[i]] | b[BC[i]]) & 0x3fe, n = POP[m]; if (n < bn) { bn = n; best = i; bm = m; if (n < 2) break; } }
      if (best < 0) { count++; return count >= limit; }
      if (!bm) return false;
      const ro = RC[best], co = CC[best], bo = BC[best], ds = [];
      for (let d = 1; d <= 9; d++) if (bm & (1 << d)) ds.push(d);
      if (rand) shuffle(ds);
      for (const d of ds) {
        const m = 1 << d; g[best] = d; r[ro] |= m; c[co] |= m; b[bo] |= m;
        if (rec()) return true;
        r[ro] &= ~m; c[co] &= ~m; b[bo] &= ~m;
      }
      g[best] = 0; return false;
    };
    rec(); return count;
  }
  const unique = p => search(Int8Array.from(p), 2, false) === 1;
  // human-style solver. maxLv 1: naked + hidden singles. 2: also locked candidates and naked pairs. Returns the level needed, or 0.
  function logic(p, maxLv) {
    const g = Int8Array.from(p), cand = new Uint16Array(81);
    let left = 0, lv = 1;
    for (let i = 0; i < 81; i++) if (!g[i]) { cand[i] = 0x3fe; left++; }
    const place = (i, d) => { g[i] = d; cand[i] = 0; left--; const m = ~(1 << d), P = PEERS[i]; for (let k = 0; k < 20; k++) cand[P[k]] &= m; };
    for (let i = 0; i < 81; i++) if (g[i]) { const m = ~(1 << g[i]), P = PEERS[i]; for (let k = 0; k < 20; k++) cand[P[k]] &= m; }
    for (let guard = 0; guard < 400 && left > 0; guard++) {
      let prog = false;
      for (let i = 0; i < 81; i++) if (!g[i]) { const m = cand[i]; if (!m) return 0; if (POP[m] === 1) { place(i, 31 - Math.clz32(m)); prog = true; } }
      if (prog) continue;
      for (let u = 0; u < 27 && !prog; u++) {
        const U = UNITS[u];
        for (let d = 1; d <= 9; d++) {
          const m = 1 << d; let n = 0, at = -1, done = false;
          for (let k = 0; k < 9; k++) { const i = U[k]; if (g[i] === d) { done = true; break; } if (cand[i] & m) { n++; at = i; } }
          if (done) continue;
          if (n === 0) return 0;
          if (n === 1) { place(at, d); prog = true; }
        }
      }
      if (prog) continue;
      if (maxLv < 2) return 0;
      // locked candidates (pointing and claiming)
      for (let u = 0; u < 27 && !prog; u++) {
        const U = UNITS[u];
        for (let d = 1; d <= 9 && !prog; d++) {
          const m = 1 << d; let rr = -1, cc = -1, bb = -1, n = 0;
          for (let k = 0; k < 9; k++) { const i = U[k]; if (cand[i] & m) { n++; rr = rr === -1 || rr === RC[i] ? RC[i] : -2; cc = cc === -1 || cc === CC[i] ? CC[i] : -2; bb = bb === -1 || bb === BC[i] ? BC[i] : -2; } }
          if (n < 2) continue;
          const targets = [];
          if (u >= 18) { if (rr >= 0) targets.push(UNITS[rr]); if (cc >= 0) targets.push(UNITS[9 + cc]); } else if (bb >= 0) targets.push(UNITS[18 + bb]);
          for (const T of targets) for (let k = 0; k < 9; k++) { const i = T[k]; if ((cand[i] & m) && U.indexOf(i) < 0) { cand[i] &= ~m; prog = true; } }
        }
      }
      // naked pairs
      for (let u = 0; u < 27 && !prog; u++) {
        const U = UNITS[u];
        for (let a = 0; a < 9 && !prog; a++) {
          const ma = cand[U[a]]; if (POP[ma] !== 2) continue;
          for (let b2 = a + 1; b2 < 9; b2++) if (cand[U[b2]] === ma) {
            for (let k = 0; k < 9; k++) if (k !== a && k !== b2 && (cand[U[k]] & ma)) { cand[U[k]] &= ~ma; prog = true; }
            break;
          }
        }
      }
      if (!prog) return 0;
      lv = 2;
    }
    return left ? 0 : lv;
  }
  const SPEC = { easy: { clues: 38, lv: 1, sym: true }, medium: { clues: 31, lv: 1, sym: true }, hard: { clues: 26, lv: 2, sym: true, want: 2 }, expert: { clues: 17, lv: 9, sym: false, want: 3 } };
  function carve(sol, sp) {
    const p = Int8Array.from(sol); let clues = 81;
    const order = shuffle(Array.from({ length: 81 }, (_, i) => i));
    for (const i of order) {
      if (!p[i]) continue;
      const j = 80 - i, pair = sp.sym && j !== i && p[j];
      if (clues - (pair ? 2 : 1) < sp.clues) continue;
      const a = p[i], b = pair ? p[j] : 0;
      p[i] = 0; if (pair) p[j] = 0;
      let ok = unique(p);
      if (ok && sp.lv < 9) ok = logic(p, sp.lv) > 0;
      if (ok) clues -= pair ? 2 : 1; else { p[i] = a; if (pair) p[j] = b; }
    }
    return p;
  }
  function generate(d) {
    const sp = SPEC[d], t0 = performance.now();
    let best = null;
    for (let tries = 0; tries < 24; tries++) {
      const sol = new Int8Array(81); search(sol, 1, true);
      const p = carve(sol, sp.want ? sp : { ...sp, clues: sp.clues + ((Math.random() * 3) | 0) });
      const need = sp.want ? (logic(p, 1) ? 1 : logic(p, 2) ? 2 : 3) : 1;
      const cand = { p, sol, need };
      if (!best || (sp.want && need > best.need)) best = cand;
      if (!sp.want || need >= sp.want || performance.now() - t0 > 260) break;
    }
    return best;
  }

  /* ---------------------------------------------------------------- state */
  const giv = new Uint8Array(81), hin = new Uint8Array(81), sol = new Int8Array(81), val = new Int8Array(81), notes = new Uint16Array(81);
  const pop = new Float32Array(81), shk = new Float32Array(81), fl = new Float32Array(81).fill(1e9), ap = new Float32Array(81).fill(1e9);
  const FL = 620, AP = 260;
  let flCol = '37,99,235';
  let diff = kit.load('diff', 'medium'), check = kit.load('check', true), stats = kit.load('stats', {}) || {};
  if (!DNAME[diff]) diff = 'medium';
  let state = 'none', sel = 40, notesMode = false, mistakes = 0, hints = HINTS, secs = 0, undoS = [], dirty = true, ov = null, winWait = 0, pending = 0;
  let hover = '', pressId = '', pressT = 0;

  /* ---------------------------------------------------------------- stage + layout */
  const S = kit.stage(fill, 440, 640, () => onFit());
  const g = S.g; kit.shotFrom(S.cv);
  const BX = 13, CS = 46, BS = 414;
  let BY = 64, hudY = 8, toolY = 490, padY = 554, KW = 41.5, KH = 70, btns = [], bgGrad = null;
  function wantH() { const w = fill.clientWidth, hh = fill.clientHeight; if (!w || !hh) return S.H; return Math.round(Math.max(640, Math.min(940, 440 * hh / w))); }
  function onFit() {
    const nh = wantH();
    if (Math.abs(nh - S.H) > 1) { S.H = nh; layout(); S.fit(); return; }
    layout(); render();
  }
  function layout() {
    const e = S.H - 640;
    hudY = 8 + e * .2; BY = 64 + e * .36; toolY = BY + BS + 12 + e * .16; padY = toolY + 62 + e * .1; KH = 70 + Math.min(16, e * .1);
    KW = (BS - 8 * 5) / 9;
    btns = [
      { id: 'help', x: 300, y: hudY + 4, w: 38, h: 38 },
      { id: 'pause', x: 346, y: hudY + 4, w: 38, h: 38 },
      { id: 'menu', x: 392, y: hudY + 4, w: 38, h: 38 },
    ];
    const tw = (BS - 3 * 8) / 4;
    ['undo', 'erase', 'notes', 'hint'].forEach((id, k) => btns.push({ id, x: BX + k * (tw + 8), y: toolY, w: tw, h: 52 }));
    for (let d = 1; d <= 9; d++) btns.push({ id: 'k' + d, d, x: BX + (d - 1) * (KW + 5), y: padY, w: KW, h: KH });
    bgGrad = g.createLinearGradient(0, 0, 0, S.H); bgGrad.addColorStop(0, '#f6f9ff'); bgGrad.addColorStop(1, '#e2e9f7');
    dirty = true;
  }

  /* ---------------------------------------------------------------- drawing */
  const rr = (x, y, w, hh, r) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + hh, r); g.arcTo(x + w, y + hh, x, y + hh, r); g.arcTo(x, y + hh, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); };
  const txt = (s, x, y, size, col, wt = 600, al = 'center') => { g.font = `${wt} ${size}px ${FONT}`; g.fillStyle = col; g.textAlign = al; g.textBaseline = 'middle'; g.fillText(s, x, y); };
  const clock = s => { s = s | 0; const hh = (s / 3600) | 0, m = ((s / 60) | 0) % 60, ss = String(s % 60).padStart(2, '0'); return hh ? `${hh}:${String(m).padStart(2, '0')}:${ss}` : `${m}:${ss}`; };
  const counts = new Uint8Array(10), bad = new Uint8Array(10), conflict = new Uint8Array(81);
  function tally() {
    counts.fill(0); bad.fill(0); conflict.fill(0);
    for (let i = 0; i < 81; i++) if (val[i]) {
      const v = val[i];
      if (check ? (val[i] === sol[i]) : true) counts[v]++;
      if (giv[i] || hin[i]) continue;
      if (check) { if (v !== sol[i]) conflict[i] = 1; continue; }
      const P = PEERS[i]; for (let k = 0; k < 20; k++) if (val[P[k]] === v) { conflict[i] = 1; bad[v] = 1; break; }
    }
  }
  const hidden = () => state === 'paused' || state === 'gen';
  function render() {
    const W = S.W, H = S.H;
    g.fillStyle = bgGrad; g.fillRect(0, 0, W, H);
    tally();
    drawHud(); drawBoard(); drawTools(); drawPad(); drawParts();
  }
  function btnBg(b, on) {
    const pr = pressId === b.id && pressT > 0 && !kit.reduced();
    g.save();
    if (pr) { const cx = b.x + b.w / 2, cy = b.y + b.h / 2; g.translate(cx, cy); g.scale(.93, .93); g.translate(-cx, -cy); }
    return on;
  }
  function roundBtn(b, icon) {
    btnBg(b);
    g.fillStyle = hover === b.id ? '#e4ebfb' : '#fff'; g.beginPath(); g.arc(b.x + 19, b.y + 19, 19, 0, 7); g.fill();
    g.strokeStyle = 'rgba(30,58,138,.12)'; g.lineWidth = 1; g.stroke();
    g.strokeStyle = '#1e3a8a'; g.fillStyle = '#1e3a8a'; g.lineWidth = 2.2; g.lineCap = 'round';
    const cx = b.x + 19, cy = b.y + 19;
    if (icon === 'help') txt('?', cx, cy + 1, 19, '#1e3a8a', 800);
    else if (icon === 'pause') { g.beginPath(); g.moveTo(cx - 4, cy - 6.5); g.lineTo(cx - 4, cy + 6.5); g.moveTo(cx + 4, cy - 6.5); g.lineTo(cx + 4, cy + 6.5); g.stroke(); }
    else { g.beginPath(); for (let k = -1; k <= 1; k++) { g.moveTo(cx - 7, cy + k * 5.5); g.lineTo(cx + 7, cy + k * 5.5); } g.stroke(); }
    g.restore();
  }
  function drawHud() {
    txt(DNAME[diff], 16, hudY + 15, 17, '#0f172a', 800, 'left');
    if (check) {
      txt('Mistakes', 16, hudY + 36, 12, '#64748b', 600, 'left');
      for (let k = 0; k < MAXMISS; k++) { g.beginPath(); g.arc(78 + k * 13, hudY + 36, 4.4, 0, 7); g.fillStyle = k < mistakes ? '#e11d48' : '#d5dbe8'; g.fill(); }
    } else txt('Mistake check off', 16, hudY + 36, 12, '#64748b', 600, 'left');
    g.fillStyle = 'rgba(37,99,235,.1)'; rr(176, hudY + 6, 92, 34, 17); g.fill();
    txt(clock(secs), 222, hudY + 24, 18, '#1e3a8a', 700);
    for (const b of btns) if (b.id === 'help' || b.id === 'pause' || b.id === 'menu') roundBtn(b, b.id);
  }
  function drawBoard() {
    // soft shadow + card
    g.fillStyle = 'rgba(30,58,138,.10)'; rr(BX - 1, BY + 3, BS + 2, BS + 2, 14); g.fill();
    g.fillStyle = '#fff'; rr(BX, BY, BS, BS, 12); g.fill();
    g.save(); rr(BX, BY, BS, BS, 12); g.clip();
    const hide = hidden(), sv = sel >= 0 ? val[sel] : 0, red = !kit.reduced();
    if (!hide) for (let i = 0; i < 81; i++) {
      const x = BX + CC[i] * CS, y = BY + RC[i] * CS;
      let c = null;
      if (sel >= 0 && (RC[i] === RC[sel] || CC[i] === CC[sel] || BC[i] === BC[sel])) c = '#e9effc';
      if (sv && val[i] === sv) c = '#c8d7fd';
      if (conflict[i]) c = '#ffe1e7';
      if (i === sel) c = conflict[i] ? '#ffc2cf' : '#a9c3ff';
      if (c) { g.fillStyle = c; g.fillRect(x, y, CS, CS); }
      if (fl[i] >= 0 && fl[i] < FL) { const a = Math.sin(fl[i] / FL * Math.PI); g.fillStyle = `rgba(${flCol},${(a * .55).toFixed(3)})`; g.fillRect(x, y, CS, CS); }
    }
    // grid
    g.strokeStyle = '#d3dbea'; g.lineWidth = 1; g.beginPath();
    for (let k = 1; k < 9; k++) if (k % 3) { g.moveTo(BX + k * CS + .5, BY); g.lineTo(BX + k * CS + .5, BY + BS); g.moveTo(BX, BY + k * CS + .5); g.lineTo(BX + BS, BY + k * CS + .5); }
    g.stroke();
    g.strokeStyle = '#334155'; g.lineWidth = 2; g.beginPath();
    for (let k = 3; k < 9; k += 3) { g.moveTo(BX + k * CS, BY); g.lineTo(BX + k * CS, BY + BS); g.moveTo(BX, BY + k * CS); g.lineTo(BX + BS, BY + k * CS); }
    g.stroke();
    if (!hide) {
      g.textAlign = 'center'; g.textBaseline = 'middle';
      for (let i = 0; i < 81; i++) {
        let x = BX + CC[i] * CS + CS / 2, y = BY + RC[i] * CS + CS / 2 + 1;
        const v = val[i];
        if (ap[i] < 0) continue;
        const aA = ap[i] < AP ? ap[i] / AP : 1;
        if (v) {
          const s = 1 + (red ? pop[i] * .38 : 0);
          if (red && shk[i] > 0) x += Math.sin(shk[i] * 30) * 5 * shk[i];
          g.globalAlpha = aA;
          g.font = `${giv[i] ? 600 : 500} ${Math.round(28 * s)}px ${FONT}`;
          g.fillStyle = giv[i] ? '#1e293b' : conflict[i] ? '#e11d48' : hin[i] ? '#b45309' : '#2563eb';
          g.fillText(String(v), x, y);
          g.globalAlpha = 1;
        } else if (notes[i]) {
          for (let d = 1; d <= 9; d++) if (notes[i] & (1 << d)) {
            const nx = x + ((d - 1) % 3 - 1) * 13.5, ny = y - 1 + (((d - 1) / 3 | 0) - 1) * 13.5;
            if (d === sv) { g.fillStyle = '#2563eb'; g.beginPath(); g.arc(nx, ny, 7, 0, 7); g.fill(); g.font = `700 11px ${FONT}`; g.fillStyle = '#fff'; }
            else { g.font = `600 11px ${FONT}`; g.fillStyle = '#64748b'; }
            g.fillText(String(d), nx, ny + .5);
          }
        }
      }
    } else if (state === 'paused') {
      txt('Paused', BX + BS / 2, BY + BS / 2, 22, '#94a3b8', 700);
    }
    g.restore();
    g.strokeStyle = '#334155'; g.lineWidth = 2; rr(BX + 1, BY + 1, BS - 2, BS - 2, 11); g.stroke();
  }
  function icon(id, cx, cy, col) {
    g.strokeStyle = col; g.fillStyle = col; g.lineWidth = 2; g.lineCap = 'round'; g.lineJoin = 'round';
    g.beginPath();
    if (id === 'undo') {
      g.moveTo(cx - 6, cy - 4); g.lineTo(cx + 2, cy - 4); g.arc(cx + 2, cy + 1.5, 5.5, -Math.PI / 2, Math.PI / 2); g.lineTo(cx - 5, cy + 7);
      g.moveTo(cx - 2, cy - 8); g.lineTo(cx - 6.5, cy - 4); g.lineTo(cx - 2, cy); g.stroke();
    } else if (id === 'erase') {
      g.save(); g.translate(cx, cy - 1); g.rotate(-Math.PI / 4); rr(-9, -5, 18, 10, 2.5); g.stroke(); g.beginPath(); g.moveTo(-2, -5); g.lineTo(-2, 5); g.stroke(); g.restore();
      g.beginPath(); g.moveTo(cx - 3, cy + 9); g.lineTo(cx + 9, cy + 9); g.stroke();
    } else if (id === 'notes') {
      g.save(); g.translate(cx, cy); g.rotate(Math.PI / 4); g.beginPath(); g.rect(-3.5, -10, 7, 14); g.moveTo(-3.5, 4); g.lineTo(0, 10); g.lineTo(3.5, 4); g.moveTo(-3.5, -6); g.lineTo(3.5, -6); g.stroke(); g.restore();
    } else {
      g.arc(cx, cy - 3, 6.5, Math.PI * .8, Math.PI * 2.2); g.lineTo(cx + 3, cy + 6); g.lineTo(cx - 3, cy + 6); g.closePath(); g.stroke();
      g.beginPath(); g.moveTo(cx - 2.5, cy + 9.5); g.lineTo(cx + 2.5, cy + 9.5); g.stroke();
    }
  }
  function drawTools() {
    for (const b of btns) {
      if (!(b.id === 'undo' || b.id === 'erase' || b.id === 'notes' || b.id === 'hint')) continue;
      const on = b.id === 'notes' && notesMode, off = (b.id === 'undo' && !undoS.length) || (b.id === 'hint' && !hints);
      btnBg(b);
      g.fillStyle = on ? '#2563eb' : hover === b.id ? '#eef3ff' : '#fff'; rr(b.x, b.y, b.w, b.h, 14); g.fill();
      if (!on) { g.strokeStyle = 'rgba(30,58,138,.12)'; g.lineWidth = 1; g.stroke(); }
      g.globalAlpha = off ? .38 : 1;
      const col = on ? '#fff' : '#1e3a8a', cx = b.x + b.w / 2;
      icon(b.id, cx, b.y + 19, col);
      txt(b.id === 'notes' ? (on ? 'Notes on' : 'Notes') : b.id === 'hint' ? 'Hint' : b.id === 'undo' ? 'Undo' : 'Erase', cx, b.y + 40, 11, on ? '#fff' : '#334155', 700);
      if (b.id === 'hint') { g.fillStyle = hints ? '#f59e0b' : '#94a3b8'; g.beginPath(); g.arc(cx + 17, b.y + 11, 8, 0, 7); g.fill(); txt(String(hints), cx + 17, b.y + 11.5, 10, '#fff', 800); }
      g.globalAlpha = 1; g.restore();
    }
  }
  function drawPad() {
    const sv = sel >= 0 ? val[sel] : 0;
    for (const b of btns) {
      if (!b.d) continue;
      const d = b.d, done = !hidden() && counts[d] >= 9 && !bad[d], cur = !hidden() && sv === d;
      btnBg(b);
      g.fillStyle = cur ? '#dbe6ff' : notesMode ? '#f4f7ff' : hover === b.id ? '#eef3ff' : '#fff'; rr(b.x, b.y, b.w, b.h, 12); g.fill();
      g.strokeStyle = notesMode ? 'rgba(37,99,235,.45)' : 'rgba(30,58,138,.12)'; g.lineWidth = notesMode ? 1.5 : 1; if (notesMode) g.setLineDash([4, 3]); g.stroke(); g.setLineDash([]);
      const cx = b.x + b.w / 2;
      g.globalAlpha = done ? .28 : 1;
      if (notesMode) {
        const sx = cx + ((d - 1) % 3 - 1) * 8, sy = b.y + b.h * .42 + (((d - 1) / 3 | 0) - 1) * 8;
        g.fillStyle = 'rgba(37,99,235,.12)'; g.fillRect(cx - 12, b.y + b.h * .42 - 12, 24, 24);
        txt(String(d), sx, sy + 1, 12, '#2563eb', 800);
      } else txt(String(d), cx, b.y + b.h * .42, 28, '#2563eb', 600);
      g.globalAlpha = 1;
      if (!hidden()) txt(done ? '✓' : String(Math.max(0, 9 - counts[d])), cx, b.y + b.h - 13, 11, done ? '#16a34a' : '#94a3b8', 700);
      g.restore();
    }
  }

  /* ---------------------------------------------------------------- confetti (fixed pool) */
  const NP = 140, px = new Float32Array(NP), py = new Float32Array(NP), pvx = new Float32Array(NP), pvy = new Float32Array(NP), pl = new Float32Array(NP), pr = new Float32Array(NP), pc = new Uint8Array(NP);
  const PCOL = ['#2563eb', '#f59e0b', '#16a34a', '#e11d48', '#7c3aed', '#06b6d4'];
  let live = 0;
  function burst(x, y, n) {
    for (let k = 0, j = 0; k < NP && j < n; k++) if (pl[k] <= 0) {
      const a = Math.random() * Math.PI * 2, sp = 140 + Math.random() * 320;
      px[k] = x; py[k] = y; pvx[k] = Math.cos(a) * sp; pvy[k] = Math.sin(a) * sp - 220; pl[k] = 1.4 + Math.random() * .9; pr[k] = Math.random() * 6; pc[k] = (Math.random() * PCOL.length) | 0; j++;
    }
    live = 1;
  }
  function stepParts(s) {
    let any = 0;
    for (let k = 0; k < NP; k++) if (pl[k] > 0) { pl[k] -= s; pvy[k] += 620 * s; pvx[k] *= .992; px[k] += pvx[k] * s; py[k] += pvy[k] * s; pr[k] += s * 8; any = 1; }
    live = any; return any;
  }
  function drawParts() {
    if (!live) return;
    for (let k = 0; k < NP; k++) if (pl[k] > 0) {
      g.globalAlpha = Math.min(1, pl[k] * 1.5); g.fillStyle = PCOL[pc[k]];
      const w = 7 * Math.abs(Math.cos(pr[k])) + 1.5; g.fillRect(px[k] - w / 2, py[k] - 3.5, w, 7);
    }
    g.globalAlpha = 1;
  }

  /* ---------------------------------------------------------------- game flow */
  const editable = i => i >= 0 && !giv[i] && !hin[i];
  function setPuzzle(p, s) {
    for (let i = 0; i < 81; i++) { sol[i] = s[i]; giv[i] = p[i] ? 1 : 0; val[i] = p[i]; notes[i] = 0; hin[i] = 0; pop[i] = 0; shk[i] = 0; fl[i] = 1e9; ap[i] = 1e9; }
    undoS = []; mistakes = 0; hints = HINTS; secs = 0; notesMode = false; sel = 40; winWait = 0;
  }
  function intro() {
    if (kit.reduced()) return;
    for (let i = 0; i < 81; i++) ap[i] = -(RC[i] + CC[i]) * 22;
  }
  function newGame(d, quiet) {
    diff = d; kit.save('diff', d);
    state = 'gen'; dirty = true;
    if (!quiet) card({ title: 'Shuffling…', text: 'Building a puzzle with exactly one answer.' });
    clearTimeout(pending);
    pending = setTimeout(() => {
      pending = 0;
      const G = generate(d);
      setPuzzle(G.p, G.sol);
      state = 'play'; card(null); intro(); save(); kit.sfx('open'); dirty = true;
    }, quiet ? 0 : 60);
  }
  function restart() {
    for (let i = 0; i < 81; i++) { if (!giv[i]) val[i] = 0; notes[i] = 0; hin[i] = 0; fl[i] = 1e9; }
    undoS = []; mistakes = 0; hints = HINTS; secs = 0; notesMode = false; state = 'play'; card(null); intro(); save(); dirty = true;
  }
  function save() {
    if (state !== 'play' && state !== 'paused') return;
    const str = a => Array.prototype.join.call(a, '');
    kit.save('cur', { d: diff, p: str(Array.from(giv, (x, i) => x ? sol[i] : 0)), s: str(sol), v: str(val), hn: str(hin), n: Array.from(notes), m: mistakes, h: hints, t: Math.floor(secs), sel });
  }
  function loadSaved() {
    const o = kit.load('cur', null);
    if (!o || typeof o.s !== 'string' || typeof o.p !== 'string' || typeof o.v !== 'string' || o.s.length !== 81 || o.p.length !== 81 || o.v.length !== 81 || !DNAME[o.d]) return false;
    const p = Int8Array.from(o.p, Number), s = Int8Array.from(o.s, Number);
    if (s.some(x => x < 1 || x > 9)) return false;
    setPuzzle(p, s); diff = o.d;
    for (let i = 0; i < 81; i++) { const v = +o.v[i]; if (!giv[i] && v >= 0 && v <= 9) val[i] = v; hin[i] = o.hn && o.hn[i] === '1' ? 1 : 0; notes[i] = (Array.isArray(o.n) && o.n[i] & 0x3fe) || 0; }
    mistakes = Math.min(MAXMISS - 1, o.m | 0); hints = Math.max(0, Math.min(HINTS, o.h == null ? HINTS : o.h | 0)); secs = Math.max(0, o.t | 0); sel = o.sel >= 0 && o.sel < 81 ? o.sel : 40;
    return true;
  }
  function record(cells) {
    const e = []; for (const i of cells) e.push(i, val[i], notes[i]);
    undoS.push(e); if (undoS.length > 300) undoS.shift();
  }
  function undo() {
    if (state !== 'play') return;
    const e = undoS.pop(); if (!e) { kit.sfx('error'); return; }
    let last = -1;
    for (let k = e.length - 3; k >= 0; k -= 3) { const i = e[k]; if (giv[i] || hin[i]) continue; val[i] = e[k + 1]; notes[i] = e[k + 2]; if (k === 0) last = i; }
    if (last >= 0) { sel = last; pop[last] = .6; }
    kit.sfx('tap'); dirty = true; save();
  }
  function nudge(i) { if (i >= 0) shk[i] = 1; kit.sfx('error'); dirty = true; }
  function clearPeerNotes(i, d, cells) {
    const m = 1 << d, P = PEERS[i];
    for (let k = 0; k < 20; k++) { const j = P[k]; if (!val[j] && (notes[j] & m)) { if (cells) cells.push(j); } }
  }
  function applyPeerNotes(i, d) { const m = ~(1 << d), P = PEERS[i]; for (let k = 0; k < 20; k++) notes[P[k]] &= m; }
  function unitsDone(i) {
    const us = [RC[i], 9 + CC[i], 18 + BC[i]]; let n = 0;
    for (const u of us) {
      const U = UNITS[u]; if (U.some(j => val[j] !== sol[j])) continue;
      n++;
      if (!kit.reduced()) { const at = U.indexOf(i); U.forEach((j, k) => { const t = -Math.abs(k - at) * 45; if (fl[j] >= FL || fl[j] > t) fl[j] = t; }); }
    }
    return n;
  }
  function input(d) {
    if (state !== 'play') return;
    const i = sel; if (i < 0) return;
    if (!editable(i)) { nudge(i); return; }
    if (notesMode) {
      if (val[i]) { nudge(i); return; }
      record([i]); notes[i] ^= 1 << d; kit.sfx('click'); dirty = true; save(); return;
    }
    if (val[i] === d) return;
    const right = d === sol[i], cells = [i];
    if (!(check && !right)) clearPeerNotes(i, d, cells);
    record(cells);
    val[i] = d; notes[i] = 0;
    if (!(check && !right)) applyPeerNotes(i, d);
    pop[i] = 1; dirty = true;
    if (check && !right) {
      mistakes++; shk[i] = 1; kit.sfx('error', 'error');
      save();
      if (mistakes >= MAXMISS) lose();
      return;
    }
    flCol = '37,99,235';
    const u = right ? unitsDone(i) : 0;
    let full = 0; for (let j = 0; j < 81; j++) if (val[j] === d) full++;
    if (solved()) return win(i);
    if (u) kit.sfx('ding', 'light'); else if (full === 9 && right) kit.sfx('charge', 'light'); else kit.sfx('tap', 'select');
    if (!check && val.every(x => x)) { kit.toast('Every cell is filled, but something is not right yet.'); kit.sfx('exclaim'); }
    save();
  }
  function erase() {
    if (state !== 'play') return;
    const i = sel; if (!editable(i)) { nudge(i); return; }
    if (!val[i] && !notes[i]) return;
    record([i]); val[i] = 0; notes[i] = 0; kit.sfx('click'); dirty = true; save();
  }
  function hint() {
    if (state !== 'play') return;
    if (!hints) { kit.toast('No hints left for this puzzle.'); kit.sfx('error'); return; }
    let t = editable(sel) && val[sel] !== sol[sel] ? sel : -1;
    if (t < 0) {
      // the open cell with the fewest possibilities: the most useful nudge
      let bn = 10;
      for (let i = 0; i < 81; i++) if (editable(i) && val[i] !== sol[i]) {
        let m = 0x3fe; const P = PEERS[i]; for (let k = 0; k < 20; k++) if (val[P[k]]) m &= ~(1 << val[P[k]]);
        const n = POP[m] || 9; if (n < bn) { bn = n; t = i; }
      }
    }
    if (t < 0) return;
    hints--; sel = t; val[t] = sol[t]; notes[t] = 0; hin[t] = 1; applyPeerNotes(t, sol[t]); pop[t] = 1;
    flCol = '245,158,11'; if (!kit.reduced()) fl[t] = 0;
    dirty = true; kit.sfx('charge', 'light');
    unitsDone(t);
    if (solved()) return win(t);
    save();
  }
  const solved = () => { for (let i = 0; i < 81; i++) if (val[i] !== sol[i]) return false; return true; };
  function win(last) {
    state = 'won'; notesMode = false; sel = -1; kit.save('cur', null);
    const s = Math.floor(secs), st = stats[diff] || { w: 0, b: 0 };
    const rec = !st.b || s < st.b;
    st.w++; if (rec) st.b = s; stats[diff] = st; kit.save('stats', stats);
    const total = DIFFS.reduce((a, [k]) => a + ((stats[k] && stats[k].w) || 0), 0); kit.hi.set(total);
    kit.sfx('notify', 'success');
    const show = () => {
      card({
        title: 'Solved!', text: `${DNAME[diff]} in ${clock(s)}${rec && st.w > 1 ? ' · New best time!' : ''}`,
        extra: h('div', { class: 'sd-stats' },
          h('div', {}, h('b', {}, String(st.w)), h('small', {}, 'Solved')),
          h('div', {}, h('b', {}, clock(st.b)), h('small', {}, 'Best time')),
          h('div', {}, h('b', {}, check ? `${mistakes}/${MAXMISS}` : '-'), h('small', {}, 'Mistakes'))),
        btn: 'Next puzzle', onBtn: () => newGame(diff), alt: [['Change level', () => menuCard(false)]],
      });
    };
    dirty = true;
    if (kit.reduced()) { show(); return; }
    flCol = '245,158,11';
    for (let i = 0; i < 81; i++) fl[i] = -Math.hypot(RC[i] - RC[last], CC[i] - CC[last]) * 70;
    burst(BX + BS / 2, BY + BS * .45, 70);
    winWait = 1500; winShow = show; winBurst = 1;
  }
  let winShow = null, winBurst = 0;
  function lose() {
    state = 'lost'; kit.sfx('chord', 'warning'); dirty = true; save2Lost();
    card({
      title: 'Out of mistakes', text: `${MAXMISS} wrong numbers on this ${DNAME[diff].toLowerCase()} puzzle.`,
      btn: 'Second chance', onBtn: () => { mistakes = MAXMISS - 1; state = 'play'; card(null); save(); dirty = true; },
      alt: [['Restart', restart], ['New game', () => menuCard(false)]],
    });
  }
  function save2Lost() { const st = state; state = 'play'; mistakes = MAXMISS - 1; save(); mistakes = MAXMISS; state = st; }
  function pause() {
    if (state !== 'play') return;
    state = 'paused'; save(); dirty = true; render(); dirty = false;
    card({ title: 'Paused', text: `${DNAME[diff]} · ${clock(secs)}`, btn: 'Resume', onBtn: resume, alt: [['Restart', restart], ['New game', () => menuCard(false)]] });
  }
  function resume() { if (state !== 'paused') return; state = 'play'; card(null); dirty = true; kit.sfx('tap'); }

  /* ---------------------------------------------------------------- cards */
  function card(o) {
    if (ov) ov.remove(); ov = null;
    if (!o) return;
    let extra = o.extra || null;
    if (o.alt) {
      const links = h('div', { class: 'sd-links' }, ...o.alt.map(([t, f]) => kit.btn(t, e => { e.stopPropagation(); f(); })));
      extra = h('div', { style: { display: 'grid', gap: '10px', width: '100%' } }, extra, links);
    }
    ov = kit.overlay(fill, { title: o.title, text: o.text, extra, btn: o.btn, onBtn: o.onBtn });
  }
  const inGame = () => state === 'play' || state === 'paused';
  function menuCard(first) {
    const was = state;
    if (state === 'play') { state = 'paused'; save(); }
    dirty = true;
    const diffs = h('div', { class: 'sd-diffs' }, ...DIFFS.map(([k, n]) => {
      const st = stats[k];
      return h('button', { class: 'sd-diff' + (k === diff ? ' on' : ''), type: 'button', onclick: e => { e.stopPropagation(); kit.sfx('tap'); newGame(k); } },
        n, h('small', {}, st && st.b ? `Best ${clock(st.b)} · ${st.w} solved` : 'Not solved yet'));
    }));
    const seg = h('div', { class: 'st-seg', role: 'group', 'aria-label': 'Mistake check' }, ...[[true, 'On'], [false, 'Off']].map(([v, t]) =>
      h('button', { type: 'button', class: check === v ? 'on' : '', onclick: e => { e.stopPropagation(); check = v; kit.save('check', v); [...seg.children].forEach((b, k) => b.classList.toggle('on', (k === 0) === v)); dirty = true; } }, t)));
    const row = h('div', { class: 'sd-row' }, h('span', {}, h('b', {}, 'Mistake check'), h('br'), h('small', {}, `Wrong numbers turn red, ${MAXMISS} ends the game`)), seg);
    const alt = [['How to play', () => helpCard(() => menuCard(first))]];
    const canGo = was === 'play' || was === 'paused';
    card({
      title: first ? 'Sudoku' : 'New game',
      text: canGo ? (first ? 'Welcome back. Your puzzle is waiting.' : 'Pick a level for a fresh puzzle.') : 'Fill every row, column and box with 1 to 9. Pick a level:',
      extra: h('div', { style: { display: 'grid', gap: '12px', width: '100%' } }, diffs, row),
      btn: canGo ? `Continue ${DNAME[diff].toLowerCase()} · ${clock(secs)}` : null, onBtn: () => { state = 'paused'; resume(); },
      alt,
    });
  }
  function helpCard(back) {
    const was = state; if (state === 'play') { state = 'paused'; save(); dirty = true; }
    const K = t => h('span', { class: 'sd-kbd' }, t);
    const li = (...c) => h('li', {}, ...c);
    card({
      title: 'How to play',
      extra: h('ul', { class: 'sd-help' },
        li(h('b', {}, 'Goal: '), 'every row, column and 3x3 box holds 1 to 9 once.'),
        li(h('b', {}, 'Play: '), 'tap a cell, then a number. The pad shows how many of each are left.'),
        li(h('b', {}, 'Notes: '), 'turn on Notes (or press ', K('N'), ') to pencil in small candidates. They clear themselves when you place a number.'),
        li(h('b', {}, 'Hint: '), 'fills the selected cell, or the easiest open one. ', String(HINTS), ' per puzzle.'),
        li(h('b', {}, 'Keys: '), K('1'), '-', K('9'), ' place, ', K('Shift'), '+digit note, arrows move, ', K('Del'), ' erase, ', K('U'), ' undo, ', K('H'), ' hint, ', K('P'), ' pause.')),
      btn: back ? 'Back' : (was === 'play' || was === 'paused' ? 'Resume' : 'OK'),
      onBtn: () => { if (back) back(); else if (state === 'paused') resume(); else card(null); },
    });
  }

  /* ---------------------------------------------------------------- input */
  function hit(x, y) { for (const b of btns) if (x >= b.x && x < b.x + b.w && y >= b.y && y < b.y + b.h) return b; return null; }
  function cellAt(x, y) { if (x < BX || y < BY || x >= BX + BS || y >= BY + BS) return -1; return ((((y - BY) / CS) | 0) * 9) + (((x - BX) / CS) | 0); }
  function press(b) {
    pressId = b.id; pressT = 120; dirty = true;
    if (b.d) return input(b.d);
    if (b.id === 'undo') return undo();
    if (b.id === 'erase') return erase();
    if (b.id === 'notes') { if (state === 'play') { notesMode = !notesMode; kit.sfx('click'); } return; }
    if (b.id === 'hint') return hint();
    if (b.id === 'pause') return state === 'play' ? (kit.sfx('tap'), pause()) : null;
    if (b.id === 'menu') { kit.sfx('tap'); return menuCard(false); }
    if (b.id === 'help') { kit.sfx('tap'); return helpCard(null); }
  }
  let dragSel = false;
  const onDown = e => {
    if (ov) return;
    const p = S.pt(e), c = cellAt(p.x, p.y);
    if (c >= 0) { if (state === 'play') { if (c !== sel) kit.sfx('click'); sel = c; dragSel = true; dirty = true; } return; }
    const b = hit(p.x, p.y); if (b) press(b);
  };
  const onMove = e => {
    const p = S.pt(e);
    if (dragSel && e.buttons) { const c = cellAt(p.x, p.y); if (c >= 0 && c !== sel) { sel = c; dirty = true; } return; }
    if (e.pointerType !== 'mouse') return;
    const b = hit(p.x, p.y), id = b ? b.id : '';
    if (id !== hover) { hover = id; dirty = true; S.cv.style.cursor = b || cellAt(p.x, p.y) >= 0 ? 'pointer' : ''; }
  };
  const onUp = () => { dragSel = false; };
  const onLeave = () => { if (hover) { hover = ''; dirty = true; } };
  S.cv.addEventListener('pointerdown', onDown);
  S.cv.addEventListener('pointermove', onMove);
  S.cv.addEventListener('pointerup', onUp);
  S.cv.addEventListener('pointercancel', onUp);
  S.cv.addEventListener('pointerleave', onLeave);
  S.cv.addEventListener('contextmenu', e => e.preventDefault());

  const move = (dx, dy) => { if (state !== 'play') return; if (sel < 0) sel = 40; else sel = ((RC[sel] + dy + 9) % 9) * 9 + (CC[sel] + dx + 9) % 9; dirty = true; };
  kit.keys(e => {
    const k = e.key, lk = k.toLowerCase();
    if (ov) {
      if (k === 'Enter' || k === ' ') { const b = ov.querySelector('.st-btn-pri'); if (b) { b.click(); return true; } }
      if ((k === 'Escape' || lk === 'p') && state === 'paused') { resume(); return true; }
      return;
    }
    if ((e.ctrlKey || e.metaKey) && lk === 'z') { undo(); return true; }
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const m = /^Digit([1-9])$|^Numpad([1-9])$/.exec(e.code || '');
    const dg = m ? +(m[1] || m[2]) : (/^[1-9]$/.test(k) ? +k : 0);
    if (dg) {
      if (e.shiftKey && !notesMode) { notesMode = true; input(dg); notesMode = false; } else input(dg);
      return true;
    }
    if (k === 'ArrowUp' || lk === 'w') { move(0, -1); return true; }
    if (k === 'ArrowDown' || lk === 's') { move(0, 1); return true; }
    if (k === 'ArrowLeft' || lk === 'a') { move(-1, 0); return true; }
    if (k === 'ArrowRight' || lk === 'd') { move(1, 0); return true; }
    if (k === 'Backspace' || k === 'Delete' || k === '0' || lk === 'x') { erase(); return true; }
    if (lk === 'n' || lk === 'e') { if (state === 'play') { notesMode = !notesMode; kit.sfx('click'); dirty = true; } return true; }
    if (lk === 'u') { undo(); return true; }
    if (lk === 'h') { hint(); return true; }
    if (lk === 'p' || k === 'Escape') { pause(); return true; }
  }, { mods: true });

  /* ---------------------------------------------------------------- frame loop (draws only when something changed) */
  const loop = kit.loop(dt => {
    let anim = false;
    if (state === 'play') {
      const s0 = secs | 0; secs += dt / 1000;
      if ((secs | 0) !== s0) { dirty = true; if ((secs | 0) % 5 === 0) save(); }
    }
    for (let i = 0; i < 81; i++) {
      if (pop[i] > 0) { pop[i] = Math.max(0, pop[i] - dt / 200); anim = true; }
      if (shk[i] > 0) { shk[i] = Math.max(0, shk[i] - dt / 320); anim = true; }
      if (fl[i] < FL) { fl[i] += dt; anim = true; }
      if (ap[i] < AP) { ap[i] += dt; anim = true; }
    }
    if (pressT > 0) { pressT -= dt; anim = true; if (pressT <= 0) pressId = ''; }
    if (live) { stepParts(dt / 1000); anim = true; }
    if (winWait > 0) {
      winWait -= dt; anim = true;
      if (winBurst && winWait < 900) { winBurst = 0; burst(BX + BS * .2, BY + BS * .3, 35); burst(BX + BS * .8, BY + BS * .3, 35); }
      if (winWait <= 0 && winShow) { const f = winShow; winShow = null; f(); }
    }
    if (anim || dirty) { render(); dirty = false; }
  });

  kit.on('pause', () => { if (state === 'play') pause(); else save(); });
  kit.on('destroy', () => { save(); clearTimeout(pending); loop.stop(); });

  /* ---------------------------------------------------------------- start */
  layout();
  if (loadSaved()) { state = 'paused'; menuCard(true); }
  else {
    const G = generate(diff); setPuzzle(G.p, G.sol); state = 'none';
    menuCard(true);
  }
  onFit(); render(); loop.start();

  /* for tests: fill everything except one cell (returns that cell) */
  root._sdAlmost = () => { if (state !== 'play') return -1; let last = -1; notesMode = false; for (let i = 0; i < 81; i++) if (!giv[i] && !hin[i]) { if (last < 0) { last = i; val[i] = 0; } else val[i] = sol[i]; } sel = last; dirty = true; return sol[last]; };
  root._sdState = () => ({ state, diff, mistakes, hints, secs: secs | 0, sel, clues: giv.reduce((a, b) => a + b, 0), sol: sol[sel] });
  root._sdGen = d => { const t = performance.now(), G = generate(d); return { ms: Math.round(performance.now() - t), clues: G.p.reduce((a, b) => a + (b ? 1 : 0), 0), need: G.need, unique: unique(G.p) }; };
};
