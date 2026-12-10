/* Merge 2048 for the ErrorOS Store. Tiles are DOM elements moved with transform transitions.
   Arrow keys / WASD, swipe on the board. U undoes the last move (once per move), N starts a new game. */
(window.ErrorOSStoreApps = window.ErrorOSStoreApps || {}).merge = (root, kit) => {
  'use strict';
  const { h } = kit;
  const COL = { 2: ['#eee4da', '#776e65'], 4: ['#ede0c8', '#776e65'], 8: ['#f2b179', '#f9f6f2'], 16: ['#f59563', '#f9f6f2'], 32: ['#f67c5f', '#f9f6f2'], 64: ['#f65e3b', '#f9f6f2'],
    128: ['#edcf72', '#f9f6f2'], 256: ['#edcc61', '#f9f6f2'], 512: ['#edc850', '#f9f6f2'], 1024: ['#edc53f', '#f9f6f2'], 2048: ['#edc22e', '#f9f6f2'] };
  const scoreEl = h('b', {}, '0'), bestEl = h('b', {}, String(kit.hi.get()));
  const undoBtn = kit.btn('Undo', () => undo());
  const top = h('div', { class: 'st-bar-top mg-top' }, h('h2', { class: 'mg-title' }, '2048'), h('span', { class: 'st-grow' }),
    h('span', { class: 'st-pill mg-pill' }, h('small', {}, 'SCORE'), scoreEl), h('span', { class: 'st-pill mg-pill' }, h('small', {}, 'BEST'), bestEl));
  const tools = h('div', { class: 'st-bar-top mg-tools' }, h('span', { class: 'mg-sub' }, 'Join the numbers to get the ', h('b', {}, '2048 tile!')), h('span', { class: 'st-grow' }), undoBtn, kit.btn('New game', () => newGame(), 'st-btn-pri mg-new'));
  const board = h('div', { class: 'mg-board', role: 'grid', 'aria-label': 'Merge 2048 board' }, Array.from({ length: 16 }, () => h('i', { class: 'mg-cell' })));
  const fill = h('div', { class: 'st-fill mg-fill' }, board);
  const hint = h('div', { class: 'st-hint' }, kit.phone ? 'Swipe to move the tiles' : 'Arrow keys or W A S D to move · U to undo');
  root.append(top, tools, fill, hint);
  root.classList.add('mg');
  if (!document.getElementById('mg-css')) document.head.append(h('style', { id: 'mg-css' }, `
.st-app.mg { background: #faf8ef; color: #776e65; }
.mg-title { margin: 0 4px; font-size: 34px; font-weight: 800; letter-spacing: -.02em; }
.mg-pill { background: #bbada0; color: #fff; } .mg-pill small { color: #eee4da; opacity: 1; }
.mg-sub { font-size: 13px; } .mg-tools { min-height: 40px; padding-top: 0; }
.mg .st-btn { background: #ede0c8; color: #776e65; border: 0; } .mg .mg-new { background: #8f7a66; color: #f9f6f2; }
.mg-board { position: relative; display: grid; grid-template-columns: repeat(4, 1fr); gap: var(--gap); padding: var(--gap); background: #bbada0; border-radius: 10px; touch-action: none; }
.mg-cell { border-radius: 6px; background: rgba(238, 228, 218, .35); width: var(--cell); height: var(--cell); }
.mg-t { position: absolute; left: 0; top: 0; width: var(--cell); height: var(--cell); transform: translate(calc(var(--gap) + var(--x) * (var(--cell) + var(--gap))), calc(var(--gap) + var(--y) * (var(--cell) + var(--gap)))); transition: transform .11s ease-in-out; z-index: 1; }
.mg-t.mg-m { z-index: 2; }
.mg-in { width: 100%; height: 100%; display: grid; place-items: center; border-radius: 6px; font-weight: 800; font-size: calc(var(--cell) * var(--fs)); background: var(--bg); color: var(--fg); box-shadow: var(--glow, none); }
body.no-motion .mg-t { transition: none; }
`));
  let grid, score, best = kit.hi.get(), prev = null, won = false, keepGoing = false, ov = null, id = 0, busy = false;
  const S = { cell: 80, gap: 10 };
  new ResizeObserver(() => fit()).observe(fill);
  function fit() {
    const r = { width: fill.clientWidth, height: fill.clientHeight }, s = Math.max(200, Math.min(r.width - 16, r.height - 16, 500));
    S.gap = Math.round(s * .028); S.cell = (s - S.gap * 5) / 4;
    board.style.setProperty('--gap', S.gap + 'px'); board.style.setProperty('--cell', S.cell + 'px');
  }
  fit();
  function tileEl(t) {
    const [bg, fg] = COL[t.v] || ['#3c3a32', '#f9f6f2'];
    const inner = h('div', { class: 'mg-in', style: { '--bg': bg, '--fg': fg, '--fs': t.v >= 1024 ? .3 : t.v >= 128 ? .36 : .45, '--glow': t.v >= 128 ? `0 0 ${Math.min(30, t.v / 40)}px rgba(243,215,116,.55)` : 'none' } }, String(t.v));
    const el = h('div', { class: 'mg-t', style: { '--x': t.x, '--y': t.y } }, inner);
    t.el = el; t.in = inner; board.append(el); return el;
  }
  function spawn(anim = true) {
    const free = []; for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) if (!grid[y][x]) free.push([x, y]);
    if (!free.length) return;
    const [x, y] = free[(Math.random() * free.length) | 0];
    const t = grid[y][x] = { v: Math.random() < .9 ? 2 : 4, x, y, id: ++id };
    tileEl(t);
    if (anim && !kit.reduced()) t.in.animate([{ transform: 'scale(0)', opacity: 0 }, { transform: 'scale(1)', opacity: 1 }], { duration: 160, delay: 90, easing: 'cubic-bezier(.3,1.3,.5,1)', fill: 'backwards' });
  }
  const snapshot = () => ({ g: grid.map(r => r.map(t => t ? t.v : 0)), s: score });
  function load(sn) {
    board.querySelectorAll('.mg-t').forEach(e => e.remove());
    grid = sn.g.map((r, y) => r.map((v, x) => v ? { v, x, y, id: ++id } : null));
    grid.flat().forEach(t => t && tileEl(t));
    score = sn.s; scoreEl.textContent = score;
  }
  function save() { kit.save('game', { ...snapshot(), won, keepGoing }); }
  function newGame() {
    card(null); grid = [[null, null, null, null], [null, null, null, null], [null, null, null, null], [null, null, null, null]];
    board.querySelectorAll('.mg-t').forEach(e => e.remove());
    score = 0; scoreEl.textContent = '0'; prev = null; won = keepGoing = false; undoBtn.disabled = true;
    spawn(); spawn(); save();
  }
  function move(dir) {
    if (busy || ov) return;
    const vec = { left: [-1, 0], right: [1, 0], up: [0, -1], down: [0, 1] }[dir];
    const before = snapshot();
    const xs = [0, 1, 2, 3], ys = [0, 1, 2, 3];
    if (vec[0] === 1) xs.reverse(); if (vec[1] === 1) ys.reverse();
    let moved = false, gained = 0; const merged = new Set(), gone = [];
    for (const y of ys) for (const x of xs) {
      const t = grid[y][x]; if (!t) continue;
      let cx = x, cy = y;
      while (true) {
        const nx = cx + vec[0], ny = cy + vec[1];
        if (nx < 0 || ny < 0 || nx > 3 || ny > 3) break;
        const o = grid[ny][nx];
        if (!o) { grid[ny][nx] = t; grid[cy][cx] = null; cx = nx; cy = ny; continue; }
        if (o.v === t.v && !merged.has(o.id) && !merged.has(t.id)) {
          grid[cy][cx] = null; o.v *= 2; merged.add(o.id); gone.push([t, o]); t.x = nx; t.y = ny; gained += o.v; cx = -1; break;
        }
        break;
      }
      if (cx >= 0) { if (cx !== t.x || cy !== t.y) moved = true; t.x = cx; t.y = cy; } else moved = true;
      t.el.style.setProperty('--x', t.x); t.el.style.setProperty('--y', t.y);
    }
    if (!moved) return;
    prev = before; undoBtn.disabled = false; busy = true;
    score += gained; scoreEl.textContent = score;
    if (score > best) { best = score; kit.hi.set(score); bestEl.textContent = best; }
    if (gained) kit.sfx('tap', 'light');
    const done = () => {
      gone.forEach(([t, o]) => {
        t.el.remove();
        const [bg, fg] = COL[o.v] || ['#3c3a32', '#f9f6f2'];
        o.in.textContent = o.v; o.in.style.setProperty('--bg', bg); o.in.style.setProperty('--fg', fg); o.in.style.setProperty('--fs', o.v >= 1024 ? .3 : o.v >= 128 ? .36 : .45);
        if (o.v >= 128) o.in.style.setProperty('--glow', `0 0 ${Math.min(30, o.v / 40)}px rgba(243,215,116,.55)`);
        if (!kit.reduced()) o.in.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.18)' }, { transform: 'scale(1)' }], { duration: 170, easing: 'ease-out' });
        if (o.v === 2048 && !won) won = true;
      });
      spawn(); busy = false; save();
      if (won && !keepGoing) card({ title: 'You made 2048!', text: `Score ${score}`, btn: 'Keep going', onBtn: () => { keepGoing = true; card(null); save(); }, extra: kit.btn('New game', newGame) });
      else if (!canMove()) { kit.sfx('error'); card({ title: 'Game over', text: `Score ${score} · Best ${best}`, btn: 'Try again', onBtn: newGame }); }
    };
    if (kit.reduced()) done(); else setTimeout(done, 115);
  }
  function canMove() {
    for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) {
      const t = grid[y][x]; if (!t) return true;
      if (x < 3 && grid[y][x + 1] && grid[y][x + 1].v === t.v) return true;
      if (y < 3 && grid[y + 1][x] && grid[y + 1][x].v === t.v) return true;
    }
    return false;
  }
  function undo() { if (!prev || busy) return; card(null); load(prev); prev = null; undoBtn.disabled = true; save(); }
  function card(o) { if (ov) ov.remove(); ov = o ? kit.overlay(fill, o) : null; }
  kit.keys(e => {
    const k = e.key.toLowerCase();
    const m = { arrowup: 'up', w: 'up', arrowdown: 'down', s: 'down', arrowleft: 'left', a: 'left', arrowright: 'right', d: 'right' }[k];
    if (m) { move(m); return true; }
    if (k === 'u') { undo(); return true; }
    if (k === 'n') { newGame(); return true; }
  });
  kit.swipe(fill, { dir: d => move(d), min: 20 });
  const saved = kit.load('game', null);
  if (saved && saved.g) { grid = [[], [], [], []]; load(saved); won = !!saved.won; keepGoing = !!saved.keepGoing; undoBtn.disabled = true; if (!canMove()) newGame(); }
  else newGame();
};
