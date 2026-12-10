/* Block Drop for the ErrorOS Store: a falling-block puzzle.
   Keys: ← → move, ↑ or X rotate, Z rotate back, ↓ soft drop, Space hard drop, C or Shift hold, P / Esc pause.
   Touch: drag sideways to move, tap to rotate, flick down to drop, flick up to hold; or use the buttons. */
(window.ErrorOSStoreApps = window.ErrorOSStoreApps || {}).blocks = (root, kit) => {
  'use strict';
  const { h } = kit;
  const COLS = 10, ROWS = 20, C = 22, BX = 12, BY = 12, W = BX + COLS * C + 12 + 92, H = BY * 2 + ROWS * C;
  const SH = {
    I: [[0, 1], [1, 1], [2, 1], [3, 1]], O: [[1, 0], [2, 0], [1, 1], [2, 1]], T: [[1, 0], [0, 1], [1, 1], [2, 1]], S: [[1, 0], [2, 0], [0, 1], [1, 1]],
    Z: [[0, 0], [1, 0], [1, 1], [2, 1]], J: [[0, 0], [0, 1], [1, 1], [2, 1]], L: [[2, 0], [0, 1], [1, 1], [2, 1]],
  };
  const COL = { I: '#5ad1ff', O: '#ffd23f', T: '#b26bff', S: '#3ee8a8', Z: '#ff5d73', J: '#4d7cff', L: '#ff9f43' };
  root.style.background = '#0d0e24'; root.style.color = '#e8e9ff';
  const pauseBtn = kit.btn('Pause', () => (state === 'play' ? pause() : state === 'paused' ? resume() : null));
  const bar = h('div', { class: 'st-bar-top' }, h('b', { style: { fontSize: '17px', letterSpacing: '.04em' } }, 'BLOCK DROP'), h('span', { class: 'st-grow' }), pauseBtn);
  const fill = h('div', { class: 'st-fill' });
  const pad = h('div', { class: 'bd-pad' }, ...[['◀', () => act('left')], ['↻', () => act('rot')], ['▶', () => act('right')], ['▼', () => act('soft')], ['⤓', () => act('drop')], ['Hold', () => act('hold')]]
    .map(([l, f]) => { const b = h('button', { class: 'st-btn', type: 'button', 'aria-label': l }, l); b.addEventListener('pointerdown', e => { e.preventDefault(); f(); rep(b, f, l); }); return b; }));
  root.append(bar, fill, pad);
  if (!document.getElementById('bd-css')) document.head.append(h('style', { id: 'bd-css' }, `
.bd-pad { flex: none; display: grid; grid-template-columns: repeat(6, 1fr); gap: 6px; padding: 6px 10px 10px; }
.bd-pad .st-btn { background: rgba(255,255,255,.1); color: #e8e9ff; border-color: rgba(255,255,255,.15); font-size: 17px; min-height: 44px; padding: 0; touch-action: none; }
.st-app:not(.st-phone) .bd-pad { display: none; }
.st-app-blocks .st-btn { background: rgba(255,255,255,.1); color: #e8e9ff; border-color: rgba(255,255,255,.18); }
`));
  function rep(b, f, l) { if (!['◀', '▶', '▼'].includes(l)) return; let t = setTimeout(function r() { f(); t = setTimeout(r, 60); }, 220); const stop = () => { clearTimeout(t); b.removeEventListener('pointerup', stop); b.removeEventListener('pointerleave', stop); }; b.addEventListener('pointerup', stop); b.addEventListener('pointerleave', stop); }
  const S = kit.stage(fill, W, H, () => draw());
  const g = S.g; kit.shotFrom(S.cv);

  let state = 'ready', well, cur, next, hold, held, bag = [], score, lines, level, dropAcc, lockT, ov = null, flash = null, best = kit.hi.get();
  const newWell = () => Array.from({ length: ROWS }, () => Array(COLS).fill(null));
  function fromBag() { if (!bag.length) { bag = Object.keys(SH); for (let i = bag.length - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; [bag[i], bag[j]] = [bag[j], bag[i]]; } } return bag.pop(); }
  const piece = t => ({ t, cells: SH[t].map(c => c.slice()), x: 3, y: t === 'I' ? -1 : 0 });
  function reset() { well = newWell(); bag = []; next = fromBag(); hold = null; held = false; score = 0; lines = 0; level = 1; dropAcc = 0; lockT = 0; spawn(); }
  function spawn() { cur = piece(next); next = fromBag(); held = false; lockT = 0; if (hit(cur, 0, 0)) over(); }
  function hit(p, dx, dy, cells = p.cells) { return cells.some(([cx, cy]) => { const x = p.x + cx + dx, y = p.y + cy + dy; return x < 0 || x >= COLS || y >= ROWS || (y >= 0 && well[y][x]); }); }
  function rotate(dir) {
    if (cur.t === 'O') return;
    const n = cur.t === 'I' ? 4 : 3;
    const rc = cur.cells.map(([x, y]) => dir > 0 ? [n - 1 - y, x] : [y, n - 1 - x]);
    for (const [kx, ky] of [[0, 0], [-1, 0], [1, 0], [-2, 0], [2, 0], [0, -1]]) if (!hit(cur, kx, ky, rc)) { cur.cells = rc; cur.x += kx; cur.y += ky; lockT = 0; kit.sfx('tap'); return; }
  }
  function move(dx) { if (!hit(cur, dx, 0)) { cur.x += dx; lockT = 0; } }
  function soft() { if (!hit(cur, 0, 1)) { cur.y++; score += 1; dropAcc = 0; } }
  function hard() { let n = 0; while (!hit(cur, 0, 1)) { cur.y++; n++; } score += n * 2; lock(); kit.sfx(null, 'medium'); }
  function doHold() { if (held) return; const t = cur.t; if (hold) { cur = piece(hold); } else spawn(); hold = t; held = true; }
  function lock() {
    cur.cells.forEach(([cx, cy]) => { const y = cur.y + cy; if (y >= 0) well[y][cur.x + cx] = cur.t; });
    if (cur.cells.some(([, cy]) => cur.y + cy < 0)) return over();
    const full = []; well.forEach((r, y) => { if (r.every(Boolean)) full.push(y); });
    if (full.length) {
      score += [0, 100, 300, 500, 800][full.length] * level; lines += full.length;
      level = 1 + Math.floor(lines / 10); kit.sfx(full.length >= 4 ? 'notify' : 'tap', 'light');
      flash = { rows: full, t: 0 };
      full.forEach(y => { well.splice(y, 1); well.unshift(Array(COLS).fill(null)); });
    }
    spawn();
  }
  const speed = () => Math.max(60, 800 * Math.pow(.82, level - 1));
  function act(a) {
    if (state === 'ready' || state === 'over') { if (a === 'rot' || a === 'drop') start(); return; }
    if (state === 'paused') { resume(); return; }
    ({ left: () => move(-1), right: () => move(1), rot: () => rotate(1), rotb: () => rotate(-1), soft, drop: hard, hold: doHold })[a]();
    draw();
  }
  const loop = kit.loop(dt => {
    if (state === 'play') {
      dropAcc += dt;
      if (hit(cur, 0, 1)) { lockT += dt; if (lockT > 480) lock(); }
      else if (dropAcc >= speed()) { dropAcc = 0; cur.y++; }
    }
    if (flash) { flash.t += dt; if (flash.t > 220) flash = null; }
    draw();
  });
  function cell(x, y, c, a = 1) {
    const px = BX + x * C, py = BY + y * C;
    g.globalAlpha = a; g.fillStyle = c; g.fillRect(px + 1, py + 1, C - 2, C - 2);
    g.fillStyle = 'rgba(255,255,255,.32)'; g.fillRect(px + 1, py + 1, C - 2, 4); g.fillStyle = 'rgba(0,0,0,.22)'; g.fillRect(px + 1, py + C - 5, C - 2, 4); g.globalAlpha = 1;
  }
  function mini(t, x, y, label) {
    g.fillStyle = '#9aa0ff'; g.font = '700 11px system-ui, sans-serif'; g.textAlign = 'left'; g.textBaseline = 'alphabetic'; g.fillText(label, x, y);
    g.fillStyle = '#17183a'; g.fillRect(x, y + 6, 80, 54);
    if (!t) return; const k = 14, cs = SH[t], w = (Math.max(...cs.map(c => c[0])) + 1) * k, hh = (Math.max(...cs.map(c => c[1])) + 1) * k;
    cs.forEach(([cx, cy]) => { g.fillStyle = COL[t]; g.fillRect(x + 40 - w / 2 + cx * k + 1, y + 33 - hh / 2 + cy * k + 1, k - 2, k - 2); });
  }
  function draw() {
    g.fillStyle = '#0d0e24'; g.fillRect(0, 0, W, H);
    g.fillStyle = '#16173a'; g.fillRect(BX, BY, COLS * C, ROWS * C);
    g.strokeStyle = 'rgba(255,255,255,.04)'; g.lineWidth = 1; g.beginPath();
    for (let x = 1; x < COLS; x++) { g.moveTo(BX + x * C + .5, BY); g.lineTo(BX + x * C + .5, BY + ROWS * C); }
    for (let y = 1; y < ROWS; y++) { g.moveTo(BX, BY + y * C + .5); g.lineTo(BX + COLS * C, BY + y * C + .5); } g.stroke();
    if (!well) return;
    well.forEach((r, y) => r.forEach((t, x) => { if (t) cell(x, y, COL[t]); }));
    if (cur && state !== 'over') {
      let gy = 0; while (!hit(cur, 0, gy + 1)) gy++;
      cur.cells.forEach(([cx, cy]) => { const y = cur.y + cy + gy; if (y >= 0) { g.strokeStyle = COL[cur.t]; g.globalAlpha = .45; g.strokeRect(BX + (cur.x + cx) * C + 2.5, BY + y * C + 2.5, C - 5, C - 5); g.globalAlpha = 1; } });
      cur.cells.forEach(([cx, cy]) => { if (cur.y + cy >= 0) cell(cur.x + cx, cur.y + cy, COL[cur.t]); });
    }
    if (flash) { g.fillStyle = `rgba(255,255,255,${.5 * (1 - flash.t / 220)})`; flash.rows.forEach(y => g.fillRect(BX, BY + y * C, COLS * C, C)); }
    const sx = BX + COLS * C + 12;
    mini(next, sx, BY + 12, 'NEXT'); mini(hold, sx, BY + 92, 'HOLD');
    [['SCORE', score], ['BEST', Math.max(best, score)], ['LINES', lines], ['LEVEL', level]].forEach(([l, v], i) => {
      const y = BY + 182 + i * 50; g.fillStyle = '#9aa0ff'; g.font = '700 11px system-ui, sans-serif'; g.textAlign = 'left'; g.fillText(l, sx, y);
      g.fillStyle = '#fff'; g.font = '800 18px system-ui, sans-serif'; g.fillText(String(v), sx, y + 22);
    });
  }
  function card(o) { if (ov) ov.remove(); ov = o ? kit.overlay(fill, o) : null; }
  function start() { reset(); state = 'play'; card(null); pauseBtn.textContent = 'Pause'; loop.start(); }
  function pause() { if (state !== 'play') return; state = 'paused'; pauseBtn.textContent = 'Resume'; card({ title: 'Paused', text: `Score ${score} · Lines ${lines}`, btn: 'Resume', onBtn: resume }); }
  function resume() { if (state !== 'paused') return; state = 'play'; pauseBtn.textContent = 'Pause'; card(null); loop.start(); }
  function over() {
    state = 'over'; kit.sfx('error', 'error');
    const rec = kit.hi.set(score); best = kit.hi.get(); draw(); setTimeout(() => loop.stop(), 300);
    card({ title: 'Game over', text: `Score ${score} · Lines ${lines}${rec && score ? ' · New best!' : ''}`, btn: 'Play again', onBtn: start });
  }
  kit.on('pause', pause);
  kit.keys(e => {
    const k = e.key.toLowerCase();
    const m = { arrowleft: 'left', a: 'left', arrowright: 'right', d: 'right', arrowup: 'rot', x: 'rot', w: 'rot', z: 'rotb', arrowdown: 'soft', s: 'soft', ' ': 'drop', c: 'hold', shift: 'hold' }[k];
    if (k === 'p' || k === 'escape') { if (state === 'play') pause(); else resume(); return true; }
    if (k === 'enter' && state !== 'play') { start(); return true; }
    if (m) { act(m); return true; }
  });
  /* touch: drag to move cell by cell, tap to rotate, flick down to drop, flick up to hold */
  (() => {
    let s = null;
    fill.addEventListener('pointerdown', e => { if (e.target.closest('.st-ov')) return; s = { x: e.clientX, y: e.clientY, t: performance.now(), mx: 0, moved: false }; });
    fill.addEventListener('pointermove', e => {
      if (!s || state !== 'play') return; const step = C * S.k, dx = e.clientX - s.x;
      while (dx - s.mx * step > step * .9) { s.mx++; move(1); s.moved = true; }
      while (dx - s.mx * step < -step * .9) { s.mx--; move(-1); s.moved = true; }
    });
    fill.addEventListener('pointerup', e => {
      if (!s) return; const dy = e.clientY - s.y, dt = performance.now() - s.t, dx = e.clientX - s.x;
      if (!s.moved && Math.abs(dy) > 50 && Math.abs(dy) > Math.abs(dx) && dt < 400) act(dy > 0 ? 'drop' : 'hold');
      else if (!s.moved && Math.hypot(dx, dy) < 12) { if (state === 'play') act('rot'); else if (state === 'paused') resume(); }
      s = null;
    });
    fill.addEventListener('pointercancel', () => { s = null; });
  })();
  reset(); state = 'ready'; draw();
  card({ title: 'Block Drop', text: kit.phone ? 'Drag to move, tap to turn, flick down to drop.' : '← → move · ↑ turn · Space drops · C holds', btn: 'Play', onBtn: start });
};
