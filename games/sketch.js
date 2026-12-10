/* Sketchpad for the ErrorOS Store: a whiteboard with pen, highlighter, shapes, text and sticky notes.
   Pan with the hand tool, the middle mouse button, two fingers or the scroll wheel; zoom with Ctrl+wheel, a pinch or the buttons.
   Keys: V hand, P pen, H highlighter, E eraser, L line, A arrow, R rectangle, O ellipse, T text, N note; Ctrl+Z / Ctrl+Y. */
(window.ErrorOSStoreApps = window.ErrorOSStoreApps || {}).sketch = (root, kit) => {
  'use strict';
  const { h, api } = kit;
  const svg = b => `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${b}</svg>`;
  const TOOLS = [
    ['hand', 'Hand (V)', 'v', '<path d="M8 12V6.5a1.5 1.5 0 0 1 3 0V11M11 10.5V5a1.5 1.5 0 0 1 3 0v6M14 11V6.5a1.5 1.5 0 0 1 3 0V13c0 4-2.5 7-6 7-2.5 0-4-1.2-5.2-3L4 13.5a1.4 1.4 0 0 1 2.3-1.6L8 14"/>'],
    ['pen', 'Pen (P)', 'p', '<path d="M4 20l1.2-4.6L15.6 5a2 2 0 0 1 2.8 0l.6.6a2 2 0 0 1 0 2.8L8.6 18.8z"/>'],
    ['hl', 'Highlighter (H)', 'h', '<path d="M9 15l-3 3v2h5l2-2M9 15l7.5-9.5a2 2 0 0 1 2.9-.2l.3.3a2 2 0 0 1-.2 2.9L13 15.5z"/>'],
    ['eraser', 'Eraser (E)', 'e', '<path d="M8.5 19.5h11M4.5 15.5l9-9a2 2 0 0 1 2.8 0l2.2 2.2a2 2 0 0 1 0 2.8l-8 8H8.5z"/>'],
    ['line', 'Line (L)', 'l', '<path d="M5 19L19 5"/>'],
    ['arrow', 'Arrow (A)', 'a', '<path d="M5 19L19 5M11 5h8v8"/>'],
    ['rect', 'Rectangle (R)', 'r', '<rect x="4.5" y="6.5" width="15" height="11" rx="1.5"/>'],
    ['ell', 'Ellipse (O)', 'o', '<ellipse cx="12" cy="12" rx="8" ry="6"/>'],
    ['text', 'Text (T)', 't', '<path d="M5 6.5V5h14v1.5M12 5v14M9.5 19h5"/>'],
    ['note', 'Sticky note (N)', 'n', '<path d="M5 5h14v9l-5 5H5z"/><path d="M14 19v-5h5"/>'],
  ];
  const COLORS = ['#1f2330', '#5b5bf0', '#ff5d73', '#20b26b', '#ff8a1a', '#ffbf2e'];
  const NOTE = ['#ffe680', '#ffc2d6', '#bdf0c8', '#c9dcff'];
  if (!document.getElementById('sk-css')) document.head.append(h('style', { id: 'sk-css' }, `
.st-app.sk { background: #fbfbfd; }
.sk-stage { position: relative; flex: 1; min-height: 0; overflow: hidden; touch-action: none; }
.sk-stage canvas { position: absolute; inset: 0; width: 100%; height: 100%; }
.sk-bar { position: absolute; left: 50%; bottom: 12px; transform: translateX(-50%); z-index: 5; display: flex; align-items: center; gap: 2px; padding: 5px; border-radius: 14px; background: #fff; box-shadow: 0 6px 24px rgba(20,20,40,.18), 0 0 0 1px rgba(0,0,0,.06); max-width: calc(100% - 20px); overflow-x: auto; scrollbar-width: none; }
.sk-bar button { flex: none; width: 36px; height: 36px; display: grid; place-items: center; border: 0; border-radius: 9px; background: none; color: #2b2b3a; cursor: pointer; }
.sk-bar button:hover { background: #f0f0f6; } .sk-bar button.on { background: #e8e8ff; color: #4b4be0; }
.sk-bar i { flex: none; width: 1px; height: 22px; background: #e3e3ea; margin: 0 4px; }
.sk-bar .sw { width: 26px; height: 26px; border-radius: 50%; margin: 0 2px; box-shadow: inset 0 0 0 2px rgba(0,0,0,.08); }
.sk-bar .sw.on { box-shadow: 0 0 0 2px #fff, 0 0 0 4px #4b4be0; background: var(--c) !important; }
.sk-bar .wd b { display: block; border-radius: 9px; background: #2b2b3a; width: 18px; }
.sk-top { position: absolute; right: 10px; top: 10px; z-index: 5; display: flex; gap: 6px; }
.sk-top .st-btn { background: #fff; box-shadow: 0 2px 10px rgba(0,0,0,.08); min-height: 32px; padding: 0 11px; }
.sk-zoom { position: absolute; left: 10px; top: 10px; z-index: 5; display: flex; align-items: center; gap: 2px; background: #fff; border-radius: 10px; box-shadow: 0 2px 10px rgba(0,0,0,.08), 0 0 0 1px rgba(0,0,0,.05); padding: 2px; }
.sk-zoom button { border: 0; background: none; width: 30px; height: 30px; border-radius: 8px; cursor: pointer; font-size: 16px; color: #2b2b3a; }
.sk-zoom button:hover { background: #f0f0f6; } .sk-zoom span { min-width: 46px; text-align: center; font-size: 12px; font-variant-numeric: tabular-nums; cursor: pointer; }
.sk-edit { position: absolute; z-index: 6; border: 2px solid #4b4be0; border-radius: 6px; background: transparent; resize: none; outline: none; padding: 6px; font: 500 18px/1.3 -apple-system, "Segoe UI", Roboto, system-ui, sans-serif; color: #1f2330; transform-origin: 0 0; -webkit-user-select: text; user-select: text; }
.st-phone .sk-bar { bottom: 8px; } .st-phone .sk-top .st-btn span { display: none; }
`));
  root.classList.add('sk');
  let tool = 'pen', color = COLORS[0], width = 4, items = kit.load('board', null) || [], view = { x: 0, y: 0, z: 1 }, undoS = [], redoS = [], dirty = true, rq = 0, editing = null, noteC = 0;
  if (!items.length) items = [
    { k: 'note', x: 40, y: 40, w: 200, h: 150, c: NOTE[0], text: 'Welcome to Sketchpad!\n\nDraw, add notes and text. Drag the board with two fingers or the hand.' },
    { k: 'pen', c: '#5b5bf0', w: 4, pts: Array.from({ length: 40 }, (_, i) => [290 + i * 6, 120 + Math.sin(i / 4) * 22]) },
    { k: 'arrow', c: '#ff5d73', w: 4, pts: [[300, 200], [420, 260]] },
  ];
  const stage = h('div', { class: 'sk-stage' });
  const cv = h('canvas'); let g = cv.getContext('2d'); stage.append(cv);
  const tb = {}, sw = {};
  const bar = h('div', { class: 'sk-bar', role: 'toolbar', 'aria-label': 'Tools' },
    ...TOOLS.map(([k, l, , ic]) => (tb[k] = h('button', { type: 'button', title: l, 'aria-label': l, html: svg(ic), onclick: () => setTool(k) }))), h('i'),
    ...COLORS.map(c => (sw[c] = h('button', { class: 'sw', type: 'button', style: { background: c, '--c': c }, 'aria-label': 'Colour ' + c, onclick: () => setColor(c) }))), h('i'),
    ...[2, 4, 8].map(w => h('button', { class: 'wd', type: 'button', 'data-w': w, 'aria-label': 'Width ' + w, onclick: e => { width = w; [...bar.querySelectorAll('.wd')].forEach(b => b.classList.toggle('on', +b.dataset.w === w)); } }, h('b', { style: { height: w + 1 + 'px' } }))));
  const zlab = h('span', { title: 'Reset zoom', onclick: () => { view = { x: 0, y: 0, z: 1 }; mark(); } }, '100%');
  const zoomEl = h('div', { class: 'sk-zoom' }, h('button', { type: 'button', 'aria-label': 'Zoom out', onclick: () => zoomAt(stage.clientWidth / 2, stage.clientHeight / 2, 1 / 1.25) }, '−'), zlab, h('button', { type: 'button', 'aria-label': 'Zoom in', onclick: () => zoomAt(stage.clientWidth / 2, stage.clientHeight / 2, 1.25) }, '+'));
  const undoBtn = kit.btn('Undo', () => undo()), redoBtn = kit.btn('Redo', () => redo());
  const topEl = h('div', { class: 'sk-top' }, undoBtn, redoBtn, kit.btn('Clear', () => { if (!items.length) return; commit(); items = []; mark(); save(); }), kit.btn('Export', () => exportPng()));
  stage.append(bar, zoomEl, topEl);
  root.append(stage);
  [...bar.querySelectorAll('.wd')].forEach(b => b.classList.toggle('on', +b.dataset.w === width));

  const dpr = () => Math.min(2, devicePixelRatio || 1);
  new ResizeObserver(() => { cv.width = stage.clientWidth * dpr(); cv.height = stage.clientHeight * dpr(); mark(); render(); }).observe(stage);
  const toW = (sx, sy) => [(sx - view.x) / view.z, (sy - view.y) / view.z];
  const local = e => { const r = stage.getBoundingClientRect(), k = stage.offsetWidth / (r.width || 1); return [(e.clientX - r.left) * k, (e.clientY - r.top) * k]; };
  function strokePath(it) {
    const p = it.pts; g.beginPath(); if (!p.length) return;
    g.moveTo(p[0][0], p[0][1]);
    if (p.length < 3) { p.forEach(([x, y]) => g.lineTo(x, y)); if (p.length === 1) g.lineTo(p[0][0] + .1, p[0][1]); }
    else { for (let i = 1; i < p.length - 1; i++) { const mx = (p[i][0] + p[i + 1][0]) / 2, my = (p[i][1] + p[i + 1][1]) / 2; g.quadraticCurveTo(p[i][0], p[i][1], mx, my); } const l = p[p.length - 1]; g.lineTo(l[0], l[1]); }
  }
  function wrap(text, maxW) { const out = []; String(text).split('\n').forEach(par => { let line = ''; par.split(' ').forEach(w => { const t = line ? line + ' ' + w : w; if (g.measureText(t).width > maxW && line) { out.push(line); line = w; } else line = t; }); out.push(line); }); return out; }
  function drawItem(it) {
    g.lineCap = g.lineJoin = 'round'; g.strokeStyle = it.c; g.fillStyle = it.c; g.lineWidth = it.w;
    if (it.k === 'pen') { strokePath(it); g.stroke(); }
    else if (it.k === 'hl') { g.save(); g.globalAlpha = .38; g.globalCompositeOperation = 'multiply'; g.lineWidth = it.w * 4 + 8; g.lineCap = 'butt'; strokePath(it); g.stroke(); g.restore(); }
    else if (it.k === 'line' || it.k === 'arrow') {
      const [a, b] = [it.pts[0], it.pts[it.pts.length - 1]]; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke();
      if (it.k === 'arrow') { const an = Math.atan2(b[1] - a[1], b[0] - a[0]), L = 10 + it.w * 2.5; g.beginPath(); g.moveTo(b[0] - L * Math.cos(an - .45), b[1] - L * Math.sin(an - .45)); g.lineTo(b[0], b[1]); g.lineTo(b[0] - L * Math.cos(an + .45), b[1] - L * Math.sin(an + .45)); g.stroke(); }
    } else if (it.k === 'rect') { const [a, b] = [it.pts[0], it.pts[1]]; g.beginPath(); g.roundRect ? g.roundRect(Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 4) : g.rect(Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1])); g.stroke(); }
    else if (it.k === 'ell') { const [a, b] = [it.pts[0], it.pts[1]]; g.beginPath(); g.ellipse((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, Math.abs(b[0] - a[0]) / 2, Math.abs(b[1] - a[1]) / 2, 0, 0, 7); g.stroke(); }
    else if (it.k === 'note') {
      g.save(); g.shadowColor = 'rgba(0,0,0,.18)'; g.shadowBlur = 14; g.shadowOffsetY = 5; g.fillStyle = it.c; g.fillRect(it.x, it.y, it.w, it.h); g.restore();
      g.fillStyle = 'rgba(0,0,0,.05)'; g.fillRect(it.x, it.y, it.w, 18);
      if (it !== editing) { g.fillStyle = '#3d3520'; g.font = '500 15px -apple-system, "Segoe UI", Roboto, system-ui, sans-serif'; g.textBaseline = 'top'; wrap(it.text, it.w - 24).slice(0, Math.floor((it.h - 30) / 19)).forEach((l, i) => g.fillText(l, it.x + 12, it.y + 26 + i * 19)); }
    } else if (it.k === 'text' && it !== editing) { g.font = `600 ${it.s}px -apple-system, "Segoe UI", Roboto, system-ui, sans-serif`; g.textBaseline = 'top'; String(it.text).split('\n').forEach((l, i) => g.fillText(l, it.x, it.y + i * it.s * 1.25)); }
  }
  let cur = null;
  function render() {
    if (!dirty) return; dirty = false;
    const d = dpr(), W = stage.clientWidth, H = stage.clientHeight;
    g.setTransform(d, 0, 0, d, 0, 0); g.fillStyle = '#fbfbfd'; g.fillRect(0, 0, W, H);
    const step = 24 * view.z; if (step > 6) { g.fillStyle = '#d8dce6'; const ox = ((view.x % step) + step) % step, oy = ((view.y % step) + step) % step; for (let x = ox; x < W; x += step) for (let y = oy; y < H; y += step) g.fillRect(x - .8, y - .8, 1.6, 1.6); }
    g.setTransform(d * view.z, 0, 0, d * view.z, d * view.x, d * view.y);
    items.forEach(drawItem); if (cur) drawItem(cur);
    zlab.textContent = Math.round(view.z * 100) + '%';
    undoBtn.disabled = !undoS.length; redoBtn.disabled = !redoS.length;
  }
  function mark() { dirty = true; if (!rq) rq = requestAnimationFrame(() => { rq = 0; render(); }); }
  function commit() { undoS.push(JSON.stringify(items)); if (undoS.length > 80) undoS.shift(); redoS = []; mark(); }
  function undo() { finishEdit(); if (!undoS.length) return; redoS.push(JSON.stringify(items)); items = JSON.parse(undoS.pop()); mark(); save(); }
  function redo() { if (!redoS.length) return; undoS.push(JSON.stringify(items)); items = JSON.parse(redoS.pop()); mark(); save(); }
  let sT = 0; function save() { clearTimeout(sT); sT = setTimeout(() => kit.save('board', items), 500); }
  function zoomAt(sx, sy, f) { const z = Math.max(.2, Math.min(5, view.z * f)), k = z / view.z; view.x = sx - (sx - view.x) * k; view.y = sy - (sy - view.y) * k; view.z = z; mark(); }
  const near = (it, x, y, r) => {
    if (it.k === 'note') return x >= it.x && x <= it.x + it.w && y >= it.y && y <= it.y + it.h;
    if (it.k === 'text') { g.font = `600 ${it.s}px system-ui, sans-serif`; const lines = String(it.text).split('\n'); const w = Math.max(...lines.map(l => g.measureText(l).width)); return x >= it.x - r && x <= it.x + w + r && y >= it.y - r && y <= it.y + lines.length * it.s * 1.25 + r; }
    let P = it.pts; if (it.k === 'rect') { const [a, b] = P; P = [a, [b[0], a[1]], b, [a[0], b[1]], a]; } else if (it.k === 'ell') { const [a, b] = P, cx = (a[0] + b[0]) / 2, cy = (a[1] + b[1]) / 2, rx = Math.abs(b[0] - a[0]) / 2, ry = Math.abs(b[1] - a[1]) / 2; P = Array.from({ length: 25 }, (_, i) => [cx + rx * Math.cos(i / 24 * 6.283), cy + ry * Math.sin(i / 24 * 6.283)]); }
    const rr = r + (it.k === 'hl' ? it.w * 2 + 4 : it.w / 2);
    for (let i = 0; i < P.length; i++) { const a = P[i], b = P[i + 1] || a, dx = b[0] - a[0], dy = b[1] - a[1], L = dx * dx + dy * dy, t = L ? Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / L)) : 0; if (Math.hypot(x - a[0] - t * dx, y - a[1] - t * dy) < rr) return true; }
    return false;
  };
  /* pointer input: one pointer draws (or pans with the hand tool / middle button), two pointers pan and pinch */
  const ptrs = new Map(); let act = null, pinch = null;
  stage.addEventListener('pointerdown', e => {
    if (e.target !== cv) return;
    cv.setPointerCapture(e.pointerId); ptrs.set(e.pointerId, local(e));
    if (ptrs.size === 2) { if (cur) { cur = null; mark(); } act = null; const [a, b] = [...ptrs.values()]; pinch = { d: Math.hypot(a[0] - b[0], a[1] - b[1]), m: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2] }; return; }
    if (ptrs.size > 2) return;
    finishEdit();
    const [sx, sy] = local(e), [x, y] = toW(sx, sy);
    if (tool === 'hand' || e.button === 1) {
      const n = [...items].reverse().find(it => it.k === 'note' && near(it, x, y, 0));
      if (n && e.button !== 1) { commit(); act = { k: 'move', it: n, x, y }; } else act = { k: 'pan', sx, sy, vx: view.x, vy: view.y };
      return;
    }
    if (tool === 'eraser') { commit(); act = { k: 'erase' }; erase(x, y); return; }
    if (tool === 'text' || tool === 'note') {
      const hit = [...items].reverse().find(it => (it.k === 'text' || it.k === 'note') && near(it, x, y, 4));
      if (hit) return edit(hit);
      commit();
      const it = tool === 'text' ? { k: 'text', x, y, s: 14 + width * 2, c: color, text: '' } : { k: 'note', x: x - 10, y: y - 10, w: 190, h: 150, c: NOTE[noteC++ % NOTE.length], text: '' };
      items.push(it); edit(it, true); return;
    }
    cur = { k: tool, c: color, w: width, pts: [[x, y], [x, y]] }; if (tool === 'pen' || tool === 'hl') cur.pts = [[x, y]];
    act = { k: 'draw' }; mark();
  });
  stage.addEventListener('pointermove', e => {
    if (!ptrs.has(e.pointerId)) return;
    ptrs.set(e.pointerId, local(e));
    if (pinch && ptrs.size === 2) {
      const [a, b] = [...ptrs.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]), m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
      view.x += m[0] - pinch.m[0]; view.y += m[1] - pinch.m[1]; zoomAt(m[0], m[1], d / (pinch.d || d)); pinch = { d, m }; return;
    }
    if (!act) return;
    const [sx, sy] = local(e), [x, y] = toW(sx, sy);
    if (act.k === 'pan') { view.x = act.vx + sx - act.sx; view.y = act.vy + sy - act.sy; mark(); }
    else if (act.k === 'move') { act.it.x += x - act.x; act.it.y += y - act.y; act.x = x; act.y = y; mark(); }
    else if (act.k === 'erase') erase(x, y);
    else if (act.k === 'draw') {
      if (cur.k === 'pen' || cur.k === 'hl') { const l = cur.pts[cur.pts.length - 1]; if (Math.hypot(x - l[0], y - l[1]) * view.z > 1.5) cur.pts.push([x, y]); }
      else { let nx = x, ny = y; if (e.shiftKey && (cur.k === 'rect' || cur.k === 'ell')) { const s = Math.max(Math.abs(x - cur.pts[0][0]), Math.abs(y - cur.pts[0][1])); nx = cur.pts[0][0] + Math.sign(x - cur.pts[0][0]) * s; ny = cur.pts[0][1] + Math.sign(y - cur.pts[0][1]) * s; } cur.pts[1] = [nx, ny]; }
      mark();
    }
  });
  const up = e => {
    ptrs.delete(e.pointerId); if (ptrs.size < 2) pinch = null;
    if (!act) return;
    if (act.k === 'draw' && cur) { commit(); items.push(cur); cur = null; save(); }
    else if (act.k === 'move' || act.k === 'erase') save();
    act = null; mark();
  };
  stage.addEventListener('pointerup', up); stage.addEventListener('pointercancel', up);
  stage.addEventListener('wheel', e => { e.preventDefault(); const [sx, sy] = local(e); if (e.ctrlKey || e.metaKey) zoomAt(sx, sy, Math.exp(-e.deltaY * .0025)); else { view.x -= e.deltaX; view.y -= e.deltaY; mark(); } }, { passive: false });
  stage.addEventListener('dblclick', e => { if (e.target !== cv) return; const [x, y] = toW(...local(e)); const hit = [...items].reverse().find(it => (it.k === 'text' || it.k === 'note') && near(it, x, y, 4)); if (hit) edit(hit); });
  function erase(x, y) { const n = items.length; items = items.filter(it => !near(it, x, y, 6 / view.z)); if (items.length !== n) { mark(); kit.sfx('tap'); } }
  function edit(it, fresh) {
    finishEdit(); editing = it; mark();
    const ta = h('textarea', { class: 'sk-edit', 'aria-label': it.k === 'note' ? 'Note text' : 'Text', placeholder: it.k === 'note' ? 'Type a note…' : 'Type…', spellcheck: 'false' });
    ta.value = it.text;
    const pos = () => { const z = view.z; Object.assign(ta.style, { left: (it.x * z + view.x) + 'px', top: (it.y * z + view.y + (it.k === 'note' ? 18 * z : 0)) + 'px', transform: `scale(${z})`, width: (it.k === 'note' ? it.w : Math.max(160, it.text.length * it.s * .6 + 40)) + 'px', height: (it.k === 'note' ? it.h - 18 : it.s * 1.4 * Math.max(1, it.text.split('\n').length) + 16) + 'px', fontSize: (it.k === 'note' ? 15 : it.s) + 'px', color: it.k === 'note' ? '#3d3520' : it.c, background: it.k === 'note' ? it.c : 'rgba(255,255,255,.6)' }); };
    pos(); stage.append(ta); setTimeout(() => ta.focus(), 0);
    ta.addEventListener('input', () => { it.text = ta.value; if (it.k === 'text') pos(); });
    ta.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Escape' || (e.key === 'Enter' && (e.ctrlKey || e.metaKey))) finishEdit(); });
    ta.addEventListener('blur', () => setTimeout(() => { if (editing === it) finishEdit(); }, 0));
    editing._ta = ta; editing._fresh = fresh;
  }
  function finishEdit() {
    const it = editing; if (!it) return; editing = null;
    const ta = it._ta; delete it._ta; delete it._fresh; if (ta) ta.remove();
    if (!it.text.trim()) items = items.filter(x => x !== it);
    mark(); save();
  }
  function setTool(k) { finishEdit(); tool = k; Object.entries(tb).forEach(([n, b]) => b.classList.toggle('on', n === k)); cv.style.cursor = k === 'hand' ? 'grab' : k === 'text' ? 'text' : k === 'eraser' ? 'cell' : 'crosshair'; }
  function setColor(c) { color = c; Object.entries(sw).forEach(([n, b]) => b.classList.toggle('on', n === c)); if (tool === 'eraser' || tool === 'hand') setTool('pen'); }
  function exportPng() {
    finishEdit();
    if (!items.length) return kit.toast('The board is empty');
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    items.forEach(it => { const P = it.pts || [[it.x, it.y], [it.x + (it.w || 200), it.y + (it.h || it.s * 1.4 * String(it.text).split('\n').length)]]; P.forEach(([x, y]) => { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }); });
    const pad = 30, W = Math.min(4000, x1 - x0 + pad * 2), H = Math.min(4000, y1 - y0 + pad * 2), c = document.createElement('canvas'); c.width = W; c.height = H;
    const keep = g, cg = c.getContext('2d'); cg.fillStyle = '#fff'; cg.fillRect(0, 0, W, H); cg.translate(pad - x0, pad - y0);
    g = cg; try { items.forEach(drawItem); } finally { g = keep; }
    const url = c.toDataURL('image/png');
    let i = 1; const all = api.FS.all(); while (all[`Sketch ${i}.png`]) i++; api.FS.save(`Sketch ${i}.png`, 'image', url);
    const a = h('a', { href: url, download: `sketch-${i}.png` }); document.body.append(a); a.click(); a.remove();
    kit.toast(`Saved “Sketch ${i}.png” to Files`);
  }
  kit.keys(e => {
    const k = e.key.toLowerCase();
    if (e.ctrlKey || e.metaKey) { if (k === 'z' && !e.shiftKey) { undo(); return true; } if (k === 'y' || (k === 'z' && e.shiftKey)) { redo(); return true; } if (k === '=' || k === '+') { zoomAt(stage.clientWidth / 2, stage.clientHeight / 2, 1.25); return true; } if (k === '-') { zoomAt(stage.clientWidth / 2, stage.clientHeight / 2, .8); return true; } return; }
    const t = TOOLS.find(x => x[2] === k); if (t) { setTool(t[0]); return true; }
    if (k === 'delete' || k === 'backspace') return;
  }, { mods: true });
  kit.on('resume', () => mark());
  setTool('pen'); setColor(color);
  kit.shotFrom(cv);
};
