/* Pixel Studio for the ErrorOS Store: a pixel-art editor.
   Tools: pencil (B), eraser (E), fill (G), line (L), rectangle (R), eyedropper (I); M toggles mirror drawing.
   Ctrl+Z / Ctrl+Y undo and redo. Saves to Files as a PNG, or downloads one. */
(window.ErrorOSStoreApps = window.ErrorOSStoreApps || {}).pixel = (root, kit) => {
  'use strict';
  const { h, api } = kit;
  const PAL = ['#000000', '#1d2b53', '#7e2553', '#008751', '#ab5236', '#5f574f', '#c2c3c7', '#fff1e8', '#ff004d', '#ffa300', '#ffec27', '#00e436', '#29adff', '#83769c', '#ff77a8', '#ffccaa', '#e43b44', '#3e8948', '#5b6ee1', '#f7c873'];
  const T = {
    pencil: ['Pencil', 'b', '<path d="M4 20l1.2-4.6L15.6 5a2 2 0 0 1 2.8 0l.6.6a2 2 0 0 1 0 2.8L8.6 18.8z"/><path d="M13.5 7l3.5 3.5"/>'],
    eraser: ['Eraser', 'e', '<path d="M8.5 19.5h11M4.5 15.5l9-9a2 2 0 0 1 2.8 0l2.2 2.2a2 2 0 0 1 0 2.8l-8 8H8.5z"/><path d="M9 11l5 5"/>'],
    fill: ['Fill', 'g', '<path d="M5 12l7-7 7 7-7 7z"/><path d="M19 15.5s1.6 2 1.6 3a1.6 1.6 0 0 1-3.2 0c0-1 1.6-3 1.6-3z"/>'],
    line: ['Line', 'l', '<path d="M5 19L19 5"/>'],
    rect: ['Rectangle', 'r', '<rect x="4.5" y="6.5" width="15" height="11" rx="1"/>'],
    pick: ['Eyedropper', 'i', '<path d="M14 6l4 4M4.5 19.5l1-3.5 9-9 2.5 2.5-9 9z"/><path d="M15.5 4.5a2.1 2.1 0 0 1 3 0l1 1a2.1 2.1 0 0 1 0 3l-1.5 1.5-4-4z"/>'],
  };
  const svg = b => `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${b}</svg>`;
  if (!document.getElementById('px-css')) document.head.append(h('style', { id: 'px-css' }, `
.st-app.px { background: #23232b; color: #e9e9f2; }
.px .st-btn { background: #34343f; color: #e9e9f2; border-color: #44444f; min-height: 32px; padding: 0 10px; font-weight: 600; }
.px .st-btn.on { background: #ff6a88; border-color: #ff6a88; color: #fff; }
.px .st-seg { background: #34343f; } .px .st-seg button.on { background: #ff6a88; color: #fff; }
.px-main { flex: 1; min-height: 0; display: flex; }
.px-tools { flex: none; display: flex; flex-direction: column; gap: 6px; padding: 8px; background: #2c2c36; overflow: auto; }
.px-tools button { width: 40px; height: 40px; display: grid; place-items: center; border-radius: 10px; border: 0; background: #3a3a48; color: #e9e9f2; cursor: pointer; }
.px-tools button.on { background: #ff6a88; color: #fff; }
.px-tools button:hover:not(.on) { background: #474757; }
.px-pal { flex: none; display: grid; grid-template-columns: repeat(2, 26px); gap: 6px; padding: 8px; background: #2c2c36; align-content: start; overflow: auto; }
.px-pal button { width: 26px; height: 26px; border-radius: 7px; border: 2px solid rgba(255,255,255,.15); cursor: pointer; padding: 0; }
.px-pal button.on { border-color: #fff; box-shadow: 0 0 0 2px #ff6a88; }
.px-pal label { grid-column: 1 / -1; display: grid; place-items: center; height: 30px; border-radius: 7px; background: #3a3a48; cursor: pointer; font-size: 11px; position: relative; overflow: hidden; }
.px-pal input { position: absolute; inset: 0; opacity: 0; cursor: pointer; }
.px-cur { grid-column: 1 / -1; height: 30px; border-radius: 8px; border: 2px solid #fff; }
.px-stage { flex: 1; min-width: 0; display: grid; place-items: center; position: relative; background: repeating-conic-gradient(#2a2a33 0 25%, #26262e 0 50%) 0 0 / 24px 24px; }
.px-stage canvas { touch-action: none; cursor: crosshair; image-rendering: pixelated; box-shadow: 0 8px 30px rgba(0,0,0,.45); }
.px-info { font-size: 12px; opacity: .7; font-variant-numeric: tabular-nums; min-width: 70px; text-align: right; }
.st-phone .px-main { flex-direction: column; }
.st-phone .px-tools { flex-direction: row; justify-content: center; order: 2; }
.st-phone .px-pal { grid-template-columns: repeat(11, 26px); justify-content: center; order: 3; }
.st-phone .px-pal label, .st-phone .px-cur { grid-column: span 2; }
`));
  root.classList.add('px');
  let N = kit.load('size', 32), tool = 'pencil', color = kit.load('color', '#ff004d'), mirror = false, data, undoS = [], redoS = [], hover = null;
  const off = document.createElement('canvas'), og = off.getContext('2d');
  const toolBtns = {}, info = h('span', { class: 'px-info' });
  const tools = h('div', { class: 'px-tools', role: 'toolbar', 'aria-label': 'Tools' }, Object.entries(T).map(([k, [l, key, ic]]) => (toolBtns[k] = h('button', { type: 'button', title: `${l} (${key.toUpperCase()})`, 'aria-label': l, html: svg(ic), onclick: () => setTool(k) }))));
  const mirrorBtn = kit.btn('Mirror', () => { mirror = !mirror; mirrorBtn.classList.toggle('on', mirror); draw(); });
  const curEl = h('div', { class: 'px-cur', title: 'Current colour' });
  const custom = h('input', { type: 'color', value: color, 'aria-label': 'Custom colour', oninput: e => setColor(e.target.value) });
  const pal = h('div', { class: 'px-pal' }, curEl, PAL.map(c => h('button', { type: 'button', style: { background: c }, 'data-c': c, 'aria-label': 'Colour ' + c, onclick: () => setColor(c) })), h('label', {}, 'Custom…', custom));
  const sizeSeg = h('div', { class: 'st-seg' }, ...[16, 32, 64].map(n => h('button', { type: 'button', 'data-n': n, onclick: () => resize(n) }, String(n))));
  const undoBtn = kit.btn('Undo', () => undo()), redoBtn = kit.btn('Redo', () => redo());
  const bar = h('div', { class: 'st-bar-top' }, undoBtn, redoBtn, mirrorBtn, sizeSeg, h('span', { class: 'st-grow' }), info,
    kit.btn('Clear', () => { commit(); data.fill(0); flush(); }), kit.btn('Save', () => saveFile(), 'st-btn-pri'), kit.btn('Download', () => download()));
  const stage = h('div', { class: 'px-stage' });
  root.append(bar, h('div', { class: 'px-main' }, tools, stage, pal));
  const cv = h('canvas'), g = cv.getContext('2d'); stage.append(cv);
  let px = 10;
  function fit() {
    const r = { width: stage.clientWidth, height: stage.clientHeight }; if (!r.width) return;
    px = Math.max(2, Math.floor(Math.min(r.width - 20, r.height - 20) / N));
    const d = Math.min(2, devicePixelRatio || 1); cv.width = N * px * d; cv.height = N * px * d; cv.style.width = cv.style.height = N * px + 'px';
    g.setTransform(d, 0, 0, d, 0, 0); draw();
  }
  new ResizeObserver(fit).observe(stage);
  const hex = c => { const n = parseInt(c.slice(1), 16); return (255 << 24 | (n & 255) << 16 | (n >> 8 & 255) << 8 | n >> 16) >>> 0; };
  const unhex = v => '#' + [v & 255, v >> 8 & 255, v >> 16 & 255].map(x => x.toString(16).padStart(2, '0')).join('');
  function flush() { off.width = N; off.height = N; const im = og.createImageData(N, N); new Uint32Array(im.data.buffer).set(data); og.putImageData(im, 0, 0); draw(); persist(); }
  let pT = 0; function persist() { clearTimeout(pT); pT = setTimeout(() => { try { kit.save('art', { n: N, url: off.toDataURL() }); } catch (_) { /* full */ } }, 400); }
  function draw() {
    const S = N * px;
    g.clearRect(0, 0, S, S);
    g.fillStyle = '#fff'; g.fillRect(0, 0, S, S); g.fillStyle = '#e6e6ec';
    const ch = Math.max(px, Math.ceil(8 / px) * px); for (let y = 0; y < S; y += ch) for (let x = (y / ch) % 2 ? ch : 0; x < S; x += ch * 2) g.fillRect(x, y, ch, ch);
    g.imageSmoothingEnabled = false; g.drawImage(off, 0, 0, S, S);
    if (px >= 8) { g.strokeStyle = 'rgba(0,0,0,.08)'; g.lineWidth = 1; g.beginPath(); for (let i = 1; i < N; i++) { g.moveTo(i * px + .5, 0); g.lineTo(i * px + .5, S); g.moveTo(0, i * px + .5); g.lineTo(S, i * px + .5); } g.stroke(); }
    if (mirror) { g.strokeStyle = 'rgba(255,106,136,.8)'; g.setLineDash([4, 4]); g.beginPath(); g.moveTo(S / 2, 0); g.lineTo(S / 2, S); g.stroke(); g.setLineDash([]); }
    if (preview) preview.forEach(([x, y]) => { g.fillStyle = tool === 'eraser' ? 'rgba(255,255,255,.7)' : color; g.fillRect(x * px, y * px, px, px); });
    if (hover && !down) { g.strokeStyle = 'rgba(0,0,0,.6)'; g.lineWidth = 1.5; g.strokeRect(hover[0] * px + .75, hover[1] * px + .75, px - 1.5, px - 1.5); }
  }
  const set = (x, y, v) => { if (x < 0 || y < 0 || x >= N || y >= N) return; data[y * N + x] = v; if (mirror) data[y * N + (N - 1 - x)] = v; };
  function commit() { undoS.push(data.slice()); if (undoS.length > 60) undoS.shift(); redoS = []; btns(); }
  function undo() { if (!undoS.length) return; redoS.push(data.slice()); data = undoS.pop(); flush(); btns(); }
  function redo() { if (!redoS.length) return; undoS.push(data.slice()); data = redoS.pop(); flush(); btns(); }
  function btns() { undoBtn.disabled = !undoS.length; redoBtn.disabled = !redoS.length; }
  const linePts = (a, b) => { const out = []; let [x0, y0] = a; const [x1, y1] = b, dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1; let e = dx + dy; for (;;) { out.push([x0, y0]); if (x0 === x1 && y0 === y1) break; const e2 = 2 * e; if (e2 >= dy) { e += dy; x0 += sx; } if (e2 <= dx) { e += dx; y0 += sy; } } return out; };
  const rectPts = (a, b) => { const out = [], [x0, x1] = [Math.min(a[0], b[0]), Math.max(a[0], b[0])], [y0, y1] = [Math.min(a[1], b[1]), Math.max(a[1], b[1])]; for (let x = x0; x <= x1; x++) out.push([x, y0], [x, y1]); for (let y = y0; y <= y1; y++) out.push([x0, y], [x1, y]); return out; };
  function flood(x, y, v) {
    const t = data[y * N + x]; if (t === v) return; const st = [[x, y]];
    while (st.length) { const [cx, cy] = st.pop(); if (cx < 0 || cy < 0 || cx >= N || cy >= N || data[cy * N + cx] !== t) continue; data[cy * N + cx] = v; st.push([cx + 1, cy], [cx - 1, cy], [cx, cy + 1], [cx, cy - 1]); }
  }
  let down = null, preview = null;
  const cell = e => { const r = cv.getBoundingClientRect(); return [Math.floor((e.clientX - r.left) / r.width * N), Math.floor((e.clientY - r.top) / r.height * N)]; };
  cv.addEventListener('pointerdown', e => {
    if (e.button === 2) return; cv.setPointerCapture(e.pointerId);
    const p = cell(e), v = tool === 'eraser' ? 0 : hex(color);
    if (tool === 'pick') { const c = data[p[1] * N + p[0]]; if (c) setColor(unhex(c)); setTool('pencil'); return; }
    commit();
    if (tool === 'fill') { flood(p[0], p[1], v); if (mirror) flood(N - 1 - p[0], p[1], v); flush(); return; }
    down = { p, last: p, v };
    if (tool === 'pencil' || tool === 'eraser') { set(p[0], p[1], v); flush(); }
    else { preview = [p]; draw(); }
  });
  cv.addEventListener('pointermove', e => {
    const p = cell(e); hover = p; info.textContent = `${Math.max(0, Math.min(N - 1, p[0]))}, ${Math.max(0, Math.min(N - 1, p[1]))}`;
    if (!down) return draw();
    if (tool === 'pencil' || tool === 'eraser') { linePts(down.last, p).forEach(([x, y]) => set(x, y, down.v)); down.last = p; flush(); }
    else { preview = tool === 'line' ? linePts(down.p, p) : rectPts(down.p, p); if (mirror) preview = preview.concat(preview.map(([x, y]) => [N - 1 - x, y])); draw(); }
  });
  const up = e => {
    if (!down) return;
    if (tool === 'line' || tool === 'rect') { (tool === 'line' ? linePts(down.p, cell(e)) : rectPts(down.p, cell(e))).forEach(([x, y]) => set(x, y, down.v)); preview = null; flush(); }
    down = null;
  };
  cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', () => { down = null; preview = null; draw(); });
  cv.addEventListener('pointerleave', () => { hover = null; if (!down) draw(); });
  cv.addEventListener('contextmenu', e => { e.preventDefault(); const p = cell(e), c = data[p[1] * N + p[0]]; if (c) setColor(unhex(c)); });
  function setTool(k) { tool = k; Object.entries(toolBtns).forEach(([n, b]) => { b.classList.toggle('on', n === k); b.setAttribute('aria-pressed', n === k); }); }
  function setColor(c) { color = c; kit.save('color', c); curEl.style.background = c; custom.value = c; [...pal.querySelectorAll('button')].forEach(b => b.classList.toggle('on', b.dataset.c === c)); if (tool === 'eraser' || tool === 'pick') setTool('pencil'); }
  function resize(n, keep) {
    if (n !== N || !data) {
      const old = data, on = N; N = n; data = new Uint32Array(N * N);
      if (old && keep !== false) for (let y = 0; y < Math.min(on, N); y++) for (let x = 0; x < Math.min(on, N); x++) data[y * N + x] = old[y * on + x];
      undoS = []; redoS = []; btns(); kit.save('size', N);
    }
    [...sizeSeg.children].forEach(b => b.classList.toggle('on', +b.dataset.n === N));
    flush(); fit();
  }
  function png(scale) { const c = document.createElement('canvas'); c.width = c.height = N * scale; const x = c.getContext('2d'); x.imageSmoothingEnabled = false; x.drawImage(off, 0, 0, N * scale, N * scale); return c.toDataURL('image/png'); }
  function saveFile() { let i = 1; const all = api.FS.all(); while (all[`Pixel art ${i}.png`]) i++; api.FS.save(`Pixel art ${i}.png`, 'image', png(Math.max(1, Math.floor(512 / N)))); kit.toast(`Saved “Pixel art ${i}.png” to Files`); }
  function download() { const a = h('a', { href: png(Math.max(1, Math.floor(512 / N))), download: 'pixel-art.png' }); document.body.append(a); a.click(); a.remove(); }
  kit.keys(e => {
    const k = e.key.toLowerCase();
    if (e.ctrlKey || e.metaKey) { if (k === 'z' && !e.shiftKey) { undo(); return true; } if (k === 'y' || (k === 'z' && e.shiftKey)) { redo(); return true; } if (k === 's') { saveFile(); return true; } return; }
    const t = Object.entries(T).find(([, v]) => v[1] === k); if (t) { setTool(t[0]); return true; }
    if (k === 'm') { mirrorBtn.click(); return true; }
  }, { mods: true });
  // start: the last drawing, or a small heart to play with
  data = new Uint32Array(N * N);
  const saved = kit.load('art', null);
  if (saved && saved.url && saved.n === N) {
    const im = new Image(); im.onload = () => { off.width = N; off.height = N; og.clearRect(0, 0, N, N); og.drawImage(im, 0, 0); const d = og.getImageData(0, 0, N, N); data = new Uint32Array(d.data.buffer.slice(0)); draw(); }; im.src = saved.url;
  } else {
    const m = ['..XX.XX..', '.XXXXXXX.', '.XXXXXXX.', '..XXXXX..', '...XXX...', '....X....'], o = Math.floor(N / 2) - 4;
    m.forEach((r, y) => [...r].forEach((c, x) => { if (c === 'X') data[(o + 1 + y) * N + o + x] = hex(y < 2 && x < 3 ? '#ff77a8' : '#e43b44'); }));
  }
  setTool('pencil'); setColor(color); resize(N); btns();
  kit.shotFrom(cv);
};
