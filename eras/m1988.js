/* ErrorOS era m1988 ("Mono 1988"): dresses the shared desktop like the 1-bit black-and-white
   desktop of 1988: grey dither, a white menu bar, pinstriped windows, zoom rectangles and
   pull-down menus. Every icon here is original 1-bit pixel art drawn in code. */
(() => {
'use strict';
const ID = 'm1988';
const on = () => document.body.classList.contains('era-' + ID);
let A = null; // window.ErrorOS
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];

/* =====================================================================
   1-BIT PIXEL KIT: 32 x 32 grids of ' ' (clear), 'w' (white) and 'k' (black)
   ===================================================================== */
const N = 32;
const G = () => Array.from({ length: N }, () => Array(N).fill(' '));
const put = (g, x, y, c = 'k') => { if (x >= 0 && y >= 0 && x < N && y < N) g[y][x] = c; };
const line = (g, x0, y0, x1, y1, c = 'k') => {
  const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1; let e = dx + dy;
  for (;;) { put(g, x0, y0, c); if (x0 === x1 && y0 === y1) break; const e2 = 2 * e; if (e2 >= dy) { e += dy; x0 += sx; } if (e2 <= dx) { e += dx; y0 += sy; } }
};
const poly = (g, pts, c = 'k') => pts.forEach((p, i) => { const q = pts[(i + 1) % pts.length]; line(g, p[0], p[1], q[0], q[1], c); });
const rect = (g, x, y, w, h, c = 'k') => { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) put(g, i, j, c); };
const box = (g, x, y, w, h, fill = 'w') => { line(g, x, y, x + w - 1, y); line(g, x, y + h - 1, x + w - 1, y + h - 1); line(g, x, y, x, y + h - 1); line(g, x + w - 1, y, x + w - 1, y + h - 1); if (fill) rect(g, x + 1, y + 1, w - 2, h - 2, fill); };
const flood = (g, x, y, c = 'w') => {
  const st = [[x, y]];
  while (st.length) { const [i, j] = st.pop(); if (i < 0 || j < 0 || i >= N || j >= N || g[j][i] !== ' ') continue; g[j][i] = c; st.push([i + 1, j], [i - 1, j], [i, j + 1], [i, j - 1]); }
};
const inE = (x, y, cx, cy, rx, ry) => ((x + .5 - cx) / rx) ** 2 + ((y + .5 - cy) / ry) ** 2 <= 1;
const ell = (g, cx, cy, rx, ry, fill = 'w', edge = 'k') => {
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (inE(x, y, cx, cy, rx, ry)) {
    const isEdge = edge && (!inE(x - 1, y, cx, cy, rx, ry) || !inE(x + 1, y, cx, cy, rx, ry) || !inE(x, y - 1, cx, cy, rx, ry) || !inE(x, y + 1, cx, cy, rx, ry));
    put(g, x, y, isEdge ? edge : fill);
  }
};
const art = (g, rows, dx, dy) => rows.forEach((r, j) => [...r].forEach((ch, i) => { if (ch === '#') put(g, i + dx, j + dy, 'k'); else if (ch === 'o') put(g, i + dx, j + dy, 'w'); }));
const toSvg = (g, cls = '') => {
  const n = g.length, paths = { k: [], w: [] };
  g.forEach((row, y) => { let x = 0; while (x < n) { const c = row[x]; let e = x + 1; while (e < n && row[e] === c) e++; if (paths[c]) paths[c].push(`M${x} ${y}h${e - x}v1h-${e - x}z`); x = e; } });
  return `<svg class="m88-ic ${cls}" viewBox="0 0 ${n} ${n}" width="${n}" height="${n}" shape-rendering="crispEdges" aria-hidden="true">` +
    `<path class="pw" fill="#fff" d="${paths.w.join('')}"/><path class="pk" fill="#000" d="${paths.k.join('')}"/></svg>`;
};
/* 16 x 16 versions for "by Small Icon" and list views: each 2 x 2 block keeps its ink */
const small = g => {
  const s = Array.from({ length: 16 }, () => Array(16).fill(' '));
  for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
    const b = [g[2 * y][2 * x], g[2 * y][2 * x + 1], g[2 * y + 1][2 * x], g[2 * y + 1][2 * x + 1]];
    const k = b.filter(c => c === 'k').length, m = b.filter(c => c !== ' ').length;
    s[y][x] = k >= 1 && m >= 2 ? 'k' : m >= 2 ? 'w' : ' ';
  }
  return s;
};

/* ---------- the icons (original drawings) ---------- */
const DRAW = {
  disk() { // a flat external hard disk seen from slightly above
    const g = G();
    poly(g, [[6, 8], [30, 8], [26, 12], [2, 12]]);
    box(g, 2, 12, 25, 13, null);
    line(g, 30, 8, 30, 20); line(g, 30, 20, 26, 24);
    flood(g, 12, 10); flood(g, 12, 18); flood(g, 28, 15);
    rect(g, 5, 21, 3, 2); line(g, 15, 21, 23, 21); line(g, 15, 22, 23, 22, 'k');
    line(g, 3, 23, 25, 23, 'w');
    return g;
  },
  trash() {
    const g = G();
    box(g, 12, 3, 8, 4); box(g, 6, 6, 20, 3);
    poly(g, [[8, 9], [23, 9], [22, 29], [9, 29]]); flood(g, 15, 15);
    [12, 15, 16, 19].forEach(x => line(g, x, 11, x, 27));
    return g;
  },
  folder() {
    const g = G();
    poly(g, [[1, 9], [3, 7], [11, 7], [13, 9], [30, 9], [30, 27], [1, 27]]); line(g, 1, 9, 13, 9);
    flood(g, 10, 15); flood(g, 7, 8);
    line(g, 2, 11, 29, 11);
    return g;
  },
  doc(lines = true) {
    const g = G();
    poly(g, [[6, 1], [20, 1], [26, 7], [26, 30], [6, 30]]); line(g, 20, 1, 20, 7); line(g, 20, 7, 26, 7);
    flood(g, 10, 10); flood(g, 21, 5);
    if (lines) [[11, 20], [14, 22], [17, 18], [20, 22], [23, 16], [26, 21]].forEach(([y, x1]) => line(g, 9, y, x1, y));
    return g;
  },
  pic() {
    const g = DRAW.doc(false);
    box(g, 9, 11, 15, 15);
    poly(g, [[10, 23], [14, 17], [17, 21], [19, 19], [22, 23]]); line(g, 10, 24, 22, 24);
    ell(g, 19.5, 14.5, 1.6, 1.6, 'k', 'k');
    return g;
  },
  app() { // generic application: a diamond with a pencil
    const g = G();
    poly(g, [[16, 1], [30, 15], [16, 29], [2, 15]]); line(g, 16, 2, 29, 15); line(g, 16, 28, 29, 15); flood(g, 16, 15);
    poly(g, [[11, 18], [19, 10], [22, 13], [14, 21]]); line(g, 12, 18, 19, 11, 'w'); line(g, 13, 19, 20, 12, 'w');
    poly(g, [[11, 18], [14, 21], [9, 23]]); put(g, 11, 20); put(g, 10, 22);
    line(g, 18, 11, 21, 14);
    return g;
  },
  sysfolder() {
    const g = DRAW.folder();
    box(g, 11, 14, 10, 8, 'k'); rect(g, 15, 17, 2, 2, 'w'); rect(g, 14, 22, 4, 1); rect(g, 12, 23, 8, 1);
    return g;
  },
  about() { // the ErrorOS mark at icon size
    const g = G();
    poly(g, [[5, 5], [26, 5], [28, 7], [28, 21], [26, 23], [5, 23], [3, 21], [3, 7]]);
    poly(g, [[5, 6], [26, 6], [27, 7], [27, 21], [26, 22], [5, 22], [4, 21], [4, 7]]);
    flood(g, 10, 10);
    ell(g, 16, 14, 3.6, 3.6, 'k', 'k');
    box(g, 13, 24, 6, 3); box(g, 8, 27, 16, 3);
    return g;
  },
  calc() {
    const g = G();
    box(g, 6, 1, 20, 30); box(g, 8, 3, 16, 6); art(g, ['.##.', '#..#', '#..#', '.##.'], 18, 4);
    for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) box(g, 8 + c * 4, 12 + r * 4, 4, 4, r === 3 && c === 3 ? 'k' : 'w');
    rect(g, 8, 27, 16, 2, 'w');
    return g;
  },
  notepad() {
    const g = G();
    box(g, 5, 4, 22, 27); rect(g, 6, 5, 20, 3, 'k');
    [8, 12, 16, 20, 24].forEach(x => box(g, x - 1, 2, 3, 5, 'w'));
    [11, 14, 17, 20, 23, 26].forEach((y, i) => line(g, 8, y, i % 2 ? 20 : 23, y));
    return g;
  },
  clock() {
    const g = G();
    ell(g, 8, 7, 4, 4, 'k', 'k'); ell(g, 24, 7, 4, 4, 'k', 'k');
    line(g, 9, 25, 6, 29); line(g, 10, 25, 7, 29); line(g, 23, 25, 26, 29); line(g, 22, 25, 25, 29);
    ell(g, 16, 17, 11, 11);
    ell(g, 16, 17, 9, 9, 'w', 'k');
    line(g, 16, 17, 16, 11); line(g, 16, 17, 20, 17); put(g, 16, 9); put(g, 16, 25); put(g, 8, 17); put(g, 24, 17);
    box(g, 14, 2, 4, 3, 'k');
    return g;
  },
  paint() { // a paintbrush with a drip of paint
    const g = G();
    poly(g, [[26, 2], [29, 5], [16, 18], [13, 15]]); flood(g, 21, 10);
    poly(g, [[13, 15], [16, 18], [13, 21], [10, 18]]); flood(g, 13, 18, 'k');
    poly(g, [[10, 18], [13, 21], [6, 29], [2, 29], [2, 26]]); flood(g, 7, 23, 'k'); flood(g, 4, 27, 'k');
    ell(g, 24, 25, 2.5, 3.2, 'k', 'k'); line(g, 24, 20, 24, 22);
    return g;
  },
  mines() {
    const g = G();
    ell(g, 14, 19, 10, 10, 'k', 'k');
    rect(g, 9, 14, 2, 2, 'w'); put(g, 11, 13, 'w');
    box(g, 20, 8, 5, 5, 'k');
    line(g, 24, 8, 27, 4);
    [[28, 1], [28, 2], [30, 3], [31, 3], [29, 6], [30, 7], [25, 2], [26, 1]].forEach(([x, y]) => put(g, x, y));
    return g;
  },
  settings() { // control panel with three sliders
    const g = G();
    box(g, 2, 5, 28, 22);
    [9, 16, 23].forEach((x, i) => { line(g, x, 9, x, 23); box(g, x - 3, [13, 18, 10][i], 7, 4); });
    return g;
  },
  terminal() {
    const g = G();
    box(g, 2, 3, 28, 21); box(g, 4, 5, 24, 17, 'k');
    art(g, ['#...', '.#..', '..#.', '.#..', '#...'], 7, 8); rect(g, 12, 13, 5, 1, 'w');
    art(g, ['#', '#', '#', '#', '#'], 7, 8); g.slice(8, 13).forEach(r => r.forEach((c, x) => { if (x >= 7 && x <= 10 && c === 'k') r[x] = 'w'; }));
    box(g, 11, 24, 10, 3); box(g, 6, 26, 20, 4);
    return g;
  },
  browser() { // a globe
    const g = G();
    ell(g, 16, 16, 13, 13);
    ell(g, 16, 16, 5, 13, 'w', 'k');
    line(g, 3, 16, 28, 16); line(g, 5, 10, 26, 10); line(g, 5, 22, 26, 22); line(g, 16, 3, 16, 28);
    return g;
  },
  music() {
    const g = G();
    line(g, 12, 7, 12, 24); line(g, 13, 7, 13, 24); line(g, 25, 4, 25, 21); line(g, 26, 4, 26, 21);
    for (let i = 0; i < 3; i++) line(g, 12, 7 + i, 26, 4 + i);
    ell(g, 9, 25, 4.5, 3.3, 'k', 'k'); ell(g, 22, 22, 4.5, 3.3, 'k', 'k');
    return g;
  },
};
const GRID = {};
const ic = name => (GRID[name] = GRID[name] || (DRAW[name] || DRAW.app)());
const ICONS = {}; // name -> svg (32), name + ':s' -> svg (16)
const icon = (name, sm) => { const k = name + (sm ? ':s' : ''); return ICONS[k] = ICONS[k] || toSvg(sm ? small(ic(name)) : ic(name), sm ? 'sm' : ''); };
const pair = name => icon(name) + icon(name, true);

/* which drawing stands for which app */
const APP_ART = { calc: 'calc', notepad: 'notepad', clock: 'clock', paint: 'paint', mines: 'mines', settings: 'settings', terminal: 'terminal', about: 'about',
  browser: 'browser', music: 'music', files: 'folder', computer: 'disk', trash: 'trash', photos: 'pic' };
/* names as the 1988 desk showed them */
const DA_NAME = { clock: 'Alarm Clock', calc: 'Calculator', settings: 'Control Panel', notepad: 'Note Pad', mines: 'Mines', paint: 'Paint', about: 'About ErrorOS' };

/* MultiFinder: the frontmost application's small icon at the right end of the menu bar;
   clicking it lists the open applications so you can switch between them */
function multiFinder(api) {
  const bar = $('#menubar');
  if (!bar) return;
  let b = $('#m88-mf');
  if (!b) {
    b = api.h('button', { id: 'm88-mf', class: 'mb-item m88-mf', type: 'button', 'aria-label': 'Applications', 'data-menu-host': '' });
    bar.append(b);
    b.addEventListener('click', e => {
      e.stopPropagation();
      if (b.classList.contains('menu-open')) { api.Menu.closeAll(); return; }
      const ws = [...api.Desk.wins.values()].filter(w => w.el.isConnected);
      const top = topWin();
      const apps = [];
      ws.forEach(w => { if (w.app !== 'files' && w.app !== 'computer' && w.app !== 'trash' && !apps.some(x => x.app === w.app)) apps.push(w); });
      const items = [
        { label: 'Hide Others', disabled: true }, { label: 'Show All', disabled: true }, { sep: true },
        { label: 'Finder', icon: icon('about', true), check: !top || !apps.some(w => w.app === top.app), act: () => { const f = ws.find(w => ['files', 'computer', 'trash'].includes(w.app)); if (f) bring(f); } },
        ...apps.map(w => ({ label: DA_NAME[w.app] || w.title.textContent, icon: icon(APP_ART[w.app] || 'app', true), check: top && top.app === w.app, act: () => bring(w) })),
      ];
      const r = b.getBoundingClientRect();
      api.Menu.open(items, r.left, r.bottom, { from: b, cls: 'mac-menu' });
    });
  }
  const upd = () => {
    if (!on()) return;
    const top = topWin();
    const art = top && !['files', 'computer', 'trash'].includes(top.app) ? (APP_ART[top.app] || 'app') : 'about';
    if (b.dataset.art !== art) { b.dataset.art = art; b.innerHTML = icon(art, true); }
  };
  upd();
  if (!window.__m88mf) {
    window.__m88mf = true;
    new MutationObserver(() => { const x = $('#m88-mf'); if (x && on()) x.__upd && x.__upd(); }).observe($('#windows'), { subtree: true, attributes: true, attributeFilter: ['class'], childList: true });
  }
  b.__upd = upd;
}

/* =====================================================================
   HELPERS
   ===================================================================== */
const winOf = el => { const w = el && el.closest('.window'); return w && [...A.Desk.wins.values()].find(x => x.el === w); };
const topWin = () => [...A.Desk.wins.values()].filter(w => !w.min).sort((a, b) => b.el.style.zIndex - a.el.style.zIndex)[0];
const fmtK = n => n.toLocaleString('en-US') + 'K';
const closeWin = w => { const b = w && $('.wbtn.close', w.el); if (b) b.click(); };
const reduced = () => (A && A.reduced && A.reduced()) || document.body.classList.contains('no-motion');
/* an icon whose window is already open brings that window to the front instead of opening a second one */
const titleOf = w => (($('.titlebar .title', w.el) || {}).textContent || '');
const findWin = (app, title) => [...A.Desk.wins.values()].find(w => w.app === app && (!title || titleOf(w) === title));
function bring(w) { if (!w) return false; if (w.min) A.Desk.restore(w.id); A.Desk.focus(w.id); return true; }
const DATE88 = 'Fri, Dec 9, 1988';
const today = () => new Date().toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' });

/* Zoom rectangles: the dotted outlines that grow from an icon into a window (and back) */
let lastSrc = null, lastEl = null; // rect and element of the icon the user last opened
function zoomRects(from, to, done) {
  if (reduced() || !from || !to) { if (done) done(); return; }
  const layer = document.createElement('div');
  layer.className = 'm88-zoom';
  document.body.append(layer);
  const steps = 12, trail = 4, boxes = [];
  for (let i = 0; i < trail; i++) { const b = document.createElement('i'); layer.append(b); boxes.push(b); }
  let f = 0;
  const lerp = (a, b, t) => a + (b - a) * t;
  const at = t => ({ l: lerp(from.left, to.left, t), t: lerp(from.top, to.top, t), w: lerp(from.width, to.width, t), h: lerp(from.height, to.height, t) });
  const tick = () => {
    boxes.forEach((b, i) => {
      const s = f - i;
      if (s < 0 || s > steps) { b.style.display = 'none'; return; }
      const r = at(1 - Math.pow(1 - s / steps, 1.6));
      Object.assign(b.style, { display: 'block', left: Math.round(r.l) + 'px', top: Math.round(r.t) + 'px', width: Math.round(r.w) + 'px', height: Math.round(r.h) + 'px' });
    });
    if (++f <= steps + trail) requestAnimationFrame(tick); else { layer.remove(); if (done) done(); }
  };
  tick();
}
const rectOf = el => { const r = el.getBoundingClientRect(); return { left: r.left, top: r.top, width: r.width, height: r.height }; };

/* =====================================================================
   MENU BAR: the logo menu and the four Finder menus
   ===================================================================== */
function selection() { return $('.window.active .file.sel') || $('.d-icon.selected'); }
function openSel(s = selection()) { if (s) s.dispatchEvent(new MouseEvent('dblclick', { bubbles: true })); }
function notepadAct(w, label) { const b = [...$$('.notepad .toolbar .btn', w.el)].find(x => x.textContent === label); if (b) b.click(); }
function shutDown() {
  A.Desk.menu(false); A.Desk.closeFlyouts(); A.Menu.closeAll(); A.Desk.closeAll();
  setTimeout(() => { if (!on()) return; $('#desktop').hidden = true; $('#shutdown').hidden = false; }, reduced() ? 0 : 260);
}
const fileName = f => ($('span:not(.m88-col)', f) || f).textContent;
function sortFiles(el, mode) {
  const grid = $('.files', el); if (!grid) return;
  const items = $$('.file', grid), byName = (x, y) => fileName(x).localeCompare(fileName(y));
  const cmp = { size: (x, y) => (+y.dataset.kb || 0) - (+x.dataset.kb || 0) || byName(x, y), kind: (x, y) => (x.dataset.kind || '').localeCompare(y.dataset.kind || '') || byName(x, y),
    date: (x, y) => (+y.dataset.date || 0) - (+x.dataset.date || 0) || byName(x, y) }[mode] || byName;
  const sorted = items.slice().sort(cmp);
  if (sorted.some((f, i) => f !== items[i])) grid.append(...sorted);
}
function setView(w, mode) {
  if (!w || !w.el.classList.contains('m88-finder')) return;
  w.el.dataset.view = mode;
  if (['name', 'date', 'size', 'kind'].includes(mode)) sortFiles(w.el, mode);
  $$('.m88-cols span', w.el).forEach(c => c.classList.toggle('on', c.dataset.k === mode));
  const fm = $('.files', w.el); if (fm) fm.scrollTop = 0;
  updateBars(w.el);
}
function cleanUp(w) {
  if (w && w.el.classList.contains('m88-finder')) { sortFiles(w.el, 'name'); const fm = $('.files', w.el); if (fm) fm.scrollTop = 0; updateBars(w.el); return; }
  A.store.set('m88.icons', {});
  $$('#icons .d-icon').forEach(d => { d.style.left = d.style.top = d.style.right = d.style.bottom = ''; });
}
let daNote = false, infoFor = null; // the next notepad window is the Note Pad desk accessory / the next about window is a Get Info window
function getInfo(sel) { if (!sel) return; infoFor = sel; A.Desk.open('about'); }
function menuItems(name, onDesk) {
  const tw = onDesk ? null : topWin(), D = A.Desk;
  const sel = selection();
  if (name === 'logo') return [{ label: 'About ErrorOS...', act: () => D.open('about') }, { sep: true },
    ...['clock', 'calc', 'settings', 'mines', 'notepad', 'paint'].map(id => ({ label: DA_NAME[id], act: () => {
      if (id === 'notepad') { if (bring([...D.wins.values()].find(w => w.el.classList.contains('m88-notepad')))) return; daNote = true; }
      D.open(id);
    } }))];
  if (name === 'File') {
    if (tw && tw.app === 'notepad' && !tw.el.classList.contains('m88-notepad')) return [{ label: 'New', key: '⌘N', act: () => notepadAct(tw, 'New') }, { label: 'Open...', key: '⌘O', act: () => D.open('files') }, { label: 'Close', key: '⌘W', act: () => closeWin(tw) },
      { label: 'Save', key: '⌘S', act: () => notepadAct(tw, 'Save') }, { label: 'Save As...', act: () => notepadAct(tw, 'Save') }, { sep: true },
      { label: 'Page Setup...', disabled: true }, { label: 'Print...', key: '⌘P', disabled: true }, { sep: true }, { label: 'Download', act: () => notepadAct(tw, 'Download') }];
    return [{ label: 'New Folder', key: '⌘N', disabled: true }, { label: 'Open', key: '⌘O', act: () => openSel(sel), disabled: !sel }, { label: 'Print', disabled: true }, { label: 'Close', key: '⌘W', act: () => closeWin(tw), disabled: !tw }, { sep: true },
      { label: 'Get Info', key: '⌘I', act: () => getInfo(sel), disabled: !sel }, { label: 'Duplicate', key: '⌘D', disabled: true }, { label: 'Put Away', disabled: true }, { sep: true },
      { label: 'Page Setup...', disabled: true }, { label: 'Print Directory...', disabled: true }, { sep: true }, { label: 'Eject', key: '⌘E', disabled: true }];
  }
  if (name === 'Edit') {
    // greyed out unless a text field (and a selection in it) makes the command valid
    const ae = document.activeElement, isField = el => el && el.isConnected && el.matches && el.matches('textarea, input:not([type=checkbox]):not([type=range])');
    const ta = isField(ae) ? ae : isField(lastField) && lastField.closest('.window.active') ? lastField : null;
    const has = !!(ta && ta.selectionEnd > ta.selectionStart);
    const ex = c => () => { if (ta) ta.focus(); document.execCommand(c); };
    const paste = () => { if (!ta) return; ta.focus(); try { navigator.clipboard.readText().then(t => { ta.focus(); document.execCommand('insertText', false, t); }).catch(() => A.toast('The Clipboard is not available.')); } catch { A.toast('The Clipboard is not available.'); } };
    return [{ label: 'Undo', key: '⌘Z', act: ex('undo'), disabled: !ta }, { sep: true }, { label: 'Cut', key: '⌘X', act: ex('cut'), disabled: !has }, { label: 'Copy', key: '⌘C', act: ex('copy'), disabled: !has },
      { label: 'Paste', key: '⌘V', act: paste, disabled: !ta }, { label: 'Clear', act: ex('delete'), disabled: !has }, { label: 'Select All', key: '⌘A', act: ex('selectAll'), disabled: !ta }, { sep: true }, { label: 'Show Clipboard', disabled: true }];
  }
  if (name === 'View') {
    const fw = tw && tw.el.classList.contains('m88-finder') ? tw : null;
    const v = fw ? fw.el.dataset.view || 'icon' : 'icon';
    return [['small', 'by Small Icon'], ['icon', 'by Icon'], ['name', 'by Name'], ['date', 'by Date'], ['size', 'by Size'], ['kind', 'by Kind'], ['color', 'by Color']].map(([k, label]) =>
      ({ label, check: v === k, disabled: !fw || k === 'color', act: () => setView(fw, k) }));
  }
  if (name === 'Special') return [{ label: tw && tw.el.classList.contains('m88-finder') ? 'Clean Up Window' : 'Clean Up Desktop', act: () => cleanUp(tw) },
    // the shared file store has no trash, so the Trash is always empty and the command is dimmed, as it was then
    { label: 'Empty Trash', disabled: true }, { sep: true }, { label: 'Erase Disk...', disabled: true }, { label: 'Set Startup...', disabled: true }, { sep: true },
    { label: 'Restart', act: () => A.start(ID) }, { label: 'Shut Down', act: shutDown }, { sep: true }, { label: 'Change Era...', act: () => A.showPicker() }];
  return [];
}
function openMenu(name, btn) {
  $$('#menubar .menu-open').forEach(b => b !== btn && b.classList.remove('menu-open'));
  const r = btn.getBoundingClientRect();
  const m = A.Menu.open(menuItems(name), r.left, r.bottom, { from: btn, cls: 'mac-menu m88-menu' });
  return m;
}
/* Press on a title: the menu shows while the button is held; slide across titles to switch menus;
   release on an item to choose it. A quick click on a title leaves its menu open (easier on touch screens). */
let track = null, lastField = null;
function hostName(el) { return el && (el.id === 'mb-logo' ? 'logo' : el.dataset.m88menu); }
function titleDown(e, btn) {
  if (!on() || e.button > 0) return;
  e.preventDefault(); e.stopPropagation();
  A.Desk.closeFlyouts();
  if (btn.classList.contains('menu-open') && !track) { A.Menu.closeAll(); return; }
  openMenu(hostName(btn), btn);
  if (e.pointerType === 'mouse') track = { host: btn, start: btn, t: performance.now() };
}
function trackMove(e) {
  if (!track || !on()) return;
  const t = document.elementFromPoint(e.clientX, e.clientY);
  const host = t && t.closest('#menubar .mb-item, #mb-logo');
  if (host && host !== track.host) { track.host = host; openMenu(hostName(host), host); }
  const it = t && t.closest('.menu-list .menu-item');
  $$('.menu-item.m88-hot').forEach(m => m !== it && m.classList.remove('m88-hot'));
  if (it && !it.disabled) it.classList.add('m88-hot');
}
function trackUp(e) {
  if (!track) return;
  const tr = track; track = null;
  if (!on()) return;
  const t = document.elementFromPoint(e.clientX, e.clientY);
  const it = t && t.closest('.menu-list .menu-item');
  $$('.menu-item.m88-hot').forEach(m => m.classList.remove('m88-hot'));
  if (it) { if (!it.disabled) it.click(); return; }
  const host = t && t.closest('#menubar .mb-item, #mb-logo');
  if (host && host === tr.start && host === tr.host && performance.now() - tr.t < 400) return; // a click: keep it open
  A.Menu.closeAll();
}
function buildMenubar() {
  $('#mb-menus').replaceChildren(...['File', 'Edit', 'View', 'Special'].map(name => A.h('button', {
    class: 'mb-item', type: 'button', 'data-menu-host': '', 'data-m88menu': name,
    onpointerdown: e => titleDown(e, e.currentTarget),
    onclick: e => { if (e.detail === 0) openMenu(name, e.currentTarget); }, // keyboard
    onpointerenter: e => { if (on() && !track && A.Menu.isOpen && !e.currentTarget.classList.contains('menu-open')) openMenu(name, e.currentTarget); },
  }, name)));
}

/* =====================================================================
   WINDOWS: scroll bars, grow box, the Finder header, desk accessories
   ===================================================================== */
const scroller = el => $('.files', el) || $('.notepad textarea', el) || $('.term', el) || $('.body', el);
function sbar(dir) {
  const h = A.h;
  const [a, b] = dir === 'v' ? ['up', 'down'] : ['left', 'right'];
  return h('div', { class: 'm88-sb m88-' + dir, 'aria-hidden': 'true' },
    h('i', { class: 'sb-arrow sb-' + a, 'data-d': -1 }), h('i', { class: 'sb-track' }, h('b', { class: 'sb-thumb' })), h('i', { class: 'sb-arrow sb-' + b, 'data-d': 1 }));
}
function updateBars(el) {
  const s = scroller(el); if (!s) return;
  ['v', 'h'].forEach(d => {
    const bar = $('.m88-' + d, el); if (!bar) return;
    const track = $('.sb-track', bar), th = $('.sb-thumb', bar);
    const max = d === 'v' ? s.scrollHeight - s.clientHeight : s.scrollWidth - s.clientWidth;
    const pos = d === 'v' ? s.scrollTop : s.scrollLeft;
    const len = (d === 'v' ? track.clientHeight : track.clientWidth) - 15;
    bar.classList.toggle('idle', max <= 1);
    const p = max > 1 ? Math.round(len * pos / max) : 0;
    th.style.transform = d === 'v' ? `translateY(${p}px)` : `translateX(${p}px)`;
  });
}
function wireBars(el) {
  const s = scroller(el); if (!s) return;
  const upd = () => updateBars(el);
  s.addEventListener('scroll', upd, { passive: true });
  new ResizeObserver(upd).observe(el);
  new MutationObserver(upd).observe(s, { childList: true, subtree: true, characterData: true });
  s.addEventListener('input', upd);
  $$('.m88-sb', el).forEach(bar => {
    const v = bar.classList.contains('m88-v');
    const by = (n) => v ? s.scrollBy(0, n) : s.scrollBy(n, 0);
    $$('.sb-arrow', bar).forEach(a => a.addEventListener('pointerdown', e => {
      e.preventDefault(); e.stopPropagation(); a.classList.add('on');
      const d = +a.dataset.d * 16; by(d);
      let t = setTimeout(function rep() { by(d); t = setTimeout(rep, 50); }, 300);
      const up = () => { clearTimeout(t); a.classList.remove('on'); removeEventListener('pointerup', up); removeEventListener('pointercancel', up); };
      addEventListener('pointerup', up); addEventListener('pointercancel', up);
    }));
    const track = $('.sb-track', bar), th = $('.sb-thumb', bar);
    track.addEventListener('pointerdown', e => {
      e.preventDefault(); e.stopPropagation();
      const tr = track.getBoundingClientRect();
      const max = v ? s.scrollHeight - s.clientHeight : s.scrollWidth - s.clientWidth; if (max <= 1) return;
      if (e.target === th) { // drag the thumb (an outline follows the pointer, like the real one)
        const start = v ? e.clientY : e.clientX, from = v ? s.scrollTop : s.scrollLeft, len = (v ? tr.height : tr.width) - 15;
        th.setPointerCapture(e.pointerId);
        const mv = ev => { const d = (v ? ev.clientY : ev.clientX) - start; const val = from + d / len * max; v ? (s.scrollTop = val) : (s.scrollLeft = val); };
        const up = () => { th.removeEventListener('pointermove', mv); th.removeEventListener('pointerup', up); };
        th.addEventListener('pointermove', mv); th.addEventListener('pointerup', up);
        return;
      }
      const thr = th.getBoundingClientRect();
      const page = (v ? s.clientHeight : s.clientWidth) - 16;
      by((v ? e.clientY < thr.top : e.clientX < thr.left) ? -page : page);
    });
  });
  requestAnimationFrame(upd);
}
function finderHeader(el) {
  const info = A.h('div', { class: 'm88-info' }, A.h('span', { class: 'm88-n' }), A.h('span', { class: 'm88-used' }), A.h('span', { class: 'm88-free' }));
  const used = 1384 + Math.ceil(JSON.stringify(A.FS.all()).length / 1024) * 4;
  $('.m88-used', info).textContent = fmtK(used) + ' in disk';
  $('.m88-free', info).textContent = fmtK(20480 - used) + ' available';
  $('.titlebar', el).after(info);
  const count = () => { const n = $$('.files .file', el).filter(f => !f.hidden).length; $('.m88-n', info).textContent = n + (n === 1 ? ' item' : ' items'); };
  count();
  new MutationObserver(count).observe($('.files', el), { childList: true });
}
let NORM = null; // the shared icons as the browser serialises them
const ICON_KEY = b => {
  if (!A) return null;
  if (!NORM) { NORM = {}; const t = document.createElement('div'); for (const k in A.ICON) { t.innerHTML = A.ICON[k]; NORM[k] = t.innerHTML; } }
  const s = b.querySelector('svg:not(.m88-ic)'); if (!s) return null;
  const o = s.outerHTML; for (const k in NORM) if (NORM[k] === o) return k; return null;
};
const FOLDERS = { Documents: () => A.Desk.open('files'), Applications: () => A.Desk.open('files', 'apps'), Pictures: () => A.Desk.open('photos'), Music: () => A.Desk.open('music'), 'System Folder': () => A.Desk.open('settings') };
const FOLDER_WIN = { Documents: ['files', 'Documents'], Applications: ['files', 'Applications'], Pictures: ['photos'], Music: ['music'], 'System Folder': ['settings'] };
function dressFile(b, place) {
  if (b.dataset.m88) return;
  b.dataset.m88 = '1';
  const label = b.title, k = ICON_KEY(b);
  let art = 'doc';
  if (place === 'computer' && FOLDERS[label]) art = label === 'System Folder' ? 'sysfolder' : 'folder';
  else if (place === 'apps') art = APP_ART[k] || 'app';
  else if (k === 'pic') art = 'pic';
  else if (k === 'folder') art = 'folder';
  else if (k === 'disk') art = 'disk';
  const old = b.querySelector('svg'); if (old) old.remove();
  b.insertAdjacentHTML('afterbegin', pair(art));
  const name = b.querySelector('span:not(.m88-ic)');
  if (place === 'apps' && name && DA_NAME[k] && k !== 'about') name.textContent = DA_NAME[k];
  // list-view columns
  if (!b.querySelector('.m88-col')) {
    const kind = art === 'folder' || art === 'sysfolder' ? 'folder' : place === 'apps' ? 'application' : 'document';
    const kb = kind === 'folder' ? 0 : kind === 'application' ? 24 + (label.length * 7) % 90 : 1 + Math.ceil(((A.FS.all()[label] || {}).data || '').length / 1024);
    const date = place === 'docs' ? today() : DATE88;
    b.dataset.kb = kb; b.dataset.kind = kind; b.dataset.date = Date.parse(date) || 0;
    b.append(A.h('span', { class: 'm88-col m88-size' }, kb ? fmtK(kb) : '—'), A.h('span', { class: 'm88-col m88-kind' }, kind), A.h('span', { class: 'm88-col m88-date' }, date));
  }
  if (place === 'computer' && FOLDERS[label]) {
    const go = () => { if (bring(findWin(...FOLDER_WIN[label]))) return; lastSrc = rectOf(b.querySelector('.m88-ic')); lastEl = b; FOLDERS[label](); };
    b.ondblclick = go;
    b._m88go = go;
  }
  if (place === 'docs') b.addEventListener('dblclick', e => {
    const ex = [...A.Desk.wins.values()].find(w => (w.app === 'notepad' || w.app === 'paint') && w.el._m88src === b);
    if (bring(ex)) { e.stopImmediatePropagation(); return; }
    lastSrc = rectOf(b.querySelector('.m88-ic')); lastEl = b;
  }, true);
  if (place === 'computer' && k === 'disk') b.hidden = true; // the Hard Disk window does not contain itself
}
function dressFinder(el, place) {
  el.classList.add('m88-finder', 'm88-sbars');
  el.dataset.view = el.dataset.view || 'icon';
  el.dataset.place = place;
  const grid = $('.files', el);
  if (place === 'computer' && !$$('.file', grid).some(f => f.title === 'System Folder')) {
    const sys = A.h('button', { class: 'file', type: 'button', title: 'System Folder', html: A.ICON.folder + '<span>System Folder</span>' });
    sys.addEventListener('click', () => { $$('.file.sel', grid).forEach(f => f.classList.remove('sel')); sys.classList.add('sel'); });
    grid.prepend(sys);
  }
  const dress = () => {
    $$('.file', grid).forEach(f => dressFile(f, place));
    // alphabetical by the names this desk uses, or by the list view's key
    const v = el.dataset.view;
    if (place === 'apps' || ['date', 'size', 'kind'].includes(v)) sortFiles(el, ['date', 'size', 'kind'].includes(v) ? v : 'name');
  };
  dress();
  new MutationObserver(dress).observe(grid, { childList: true });
  // touch: one tap opens, and folders open their own windows (the base would browse in place)
  grid.addEventListener('click', e => {
    const f = e.target.closest('.file');
    if (!f || !f._m88go || !e.pointerType || e.pointerType === 'mouse') return;
    e.stopPropagation(); $$('.file.sel', grid).forEach(x => x.classList.remove('sel')); f.classList.add('sel'); f._m88go();
  }, true);
  finderHeader(el);
  $('.m88-info', el).after(A.h('div', { class: 'm88-cols' }, A.h('span', { 'data-k': 'name' }, 'Name'), A.h('span', { 'data-k': 'size' }, 'Size'), A.h('span', { 'data-k': 'kind' }, 'Kind'), A.h('span', { 'data-k': 'date' }, 'Last Modified')));
  $$('.m88-cols span', el).forEach(c => c.addEventListener('click', () => setView(winOf(el), c.dataset.k)));
  const title = { computer: 'Hard Disk', docs: 'Documents', apps: 'Applications', trash: 'Trash' }[place];
  if (title) $('.titlebar .title', el).textContent = title;
}
function dressWindow({ app, el, id }) {
  if (!on() || el.dataset.m88) return;
  el.dataset.m88 = '1';
  const w = A.Desk.wins.get(id);
  const vw = $('#windows').clientWidth, vh = $('#windows').clientHeight;
  const size = (W, H) => { el.style.width = Math.min(W, vw - 12) + 'px'; el.style.height = Math.min(H, vh - 12) + 'px';
    el.style.left = Math.max(6, Math.min(parseFloat(el.style.left), vw - parseFloat(el.style.width) - 6)) + 'px';
    el.style.top = Math.max(6, Math.min(parseFloat(el.style.top), vh - parseFloat(el.style.height) - 6)) + 'px'; };
  // which kind of window this is
  const fx = $('.explorer', el);
  if (fx) {
    const place = app === 'computer' ? 'computer' : app === 'trash' ? 'trash' : ($('.fx-path', el) || {}).textContent === 'Applications' ? 'apps' : 'docs';
    dressFinder(el, place);
    size(place === 'trash' ? 300 : 440, place === 'trash' ? 200 : 270);
  } else if (app === 'notepad' && daNote) {
    daNote = false;
    dressNotePad(el); size(216, 170);
  } else if (app === 'notepad') {
    el.classList.add('m88-sbars', 'm88-doc');
    size(420, 300);
  } else if (app === 'calc') {
    el.classList.add('m88-da', 'm88-calc'); size(130, 174);
    dressCalc(el);
    setTimeout(() => { const bd = $('.body', el); if (bd && el.isConnected) bd.focus({ preventScroll: true }); }, 60);
  } else if (app === 'clock') {
    el.classList.add('m88-da', 'm88-clock'); size(190, 64);
    // the time as the 1988 accessory showed it: 3:30:17 PM
    const t = A.h('div', { class: 'm88-time' });
    $('.body', el).append(t);
    const tick = () => { if (!el.isConnected) return; const d = new Date(), hh = d.getHours() % 12 || 12;
      t.textContent = `${hh}:${A.pad(d.getMinutes())}:${A.pad(d.getSeconds())} ${d.getHours() < 12 ? 'AM' : 'PM'}`; setTimeout(tick, 1000 - d.getMilliseconds()); };
    tick();
  } else if (app === 'about' && infoFor) {
    const sel = infoFor; infoFor = null;
    el.classList.add('m88-da', 'm88-info-win'); size(260, 250);
    dressInfo(el, sel);
  } else if (app === 'about') {
    el.classList.add('m88-da', 'm88-about'); size(360, 200);
  } else if (app === 'mines') {
    el.classList.add('m88-da', 'm88-mines'); size(250, 330);
    dressMines(el);
  } else if (app === 'settings') {
    el.classList.add('m88-sbars', 'm88-cp');
  } else if (app === 'terminal') {
    el.classList.add('m88-sbars', 'm88-doc');
  } else if (app === 'paint') {
    el.classList.add('m88-paint');
    dressPaint(el);
  } else {
    el.classList.add('m88-app');
  }
  if (DA_NAME[app] && app !== 'notepad' && !el.classList.contains('m88-info-win')) $('.titlebar .title', el).textContent = DA_NAME[app];
  // window titles drop the " - Notepad" style suffix, like a document window of the time
  const t = $('.titlebar .title', el);
  const fixed = el.classList.contains('m88-notepad') ? 'Note Pad' : el.classList.contains('m88-info-win') ? t.textContent : null;
  const tidy = () => { const s = fixed || t.textContent.replace(/ - Notepad$/, ''); if (s !== t.textContent) t.textContent = s; };
  tidy(); new MutationObserver(tidy).observe(t, { childList: true, characterData: true, subtree: true });
  // the zoom box replaces maximise, the close box sits at the left; there is no minimise
  const max = $('.wbtn[data-act="max"]', el); if (max) max.setAttribute('aria-label', 'Zoom');
  if (el.classList.contains('m88-sbars')) {
    el.append(sbar('v'), sbar('h'));
    wireBars(el);
  }
  // zoom rectangles from the icon that opened it
  if (lastEl) { lastEl.classList.add('m88-opened'); el._m88src = lastEl; lastEl = null; }
  if (lastSrc && !reduced()) {
    el.style.visibility = 'hidden'; const src = lastSrc; lastSrc = null;
    requestAnimationFrame(() => zoomRects(src, rectOf(el), () => { el.style.visibility = ''; updateBars(el); }));
  } else lastSrc = null;
  el.style.setProperty('--m88-h', el.style.height); el.style.setProperty('--m88-w', el.style.width);
  if (app === 'about') { const h2 = $('.about h2', el); if (h2 && !$('.m88-ic', h2)) h2.insertAdjacentHTML('afterbegin', icon('about')); }
  void w;
}

/* ---------- desk accessories ---------- */
function dressNotePad(el) { // a small fixed page with a turned-down corner and a page number; it remembers its text
  el.classList.add('m88-da', 'm88-notepad');
  const ta = $('.notepad textarea', el); if (!ta) return;
  ta.value = A.store.get('m88.notepad', '');
  ta.addEventListener('input', () => A.store.set('m88.notepad', ta.value));
  $('.notepad', el).append(A.h('span', { class: 'm88-page', 'aria-hidden': 'true' }, '1'));
}
function dressCalc(el) { // the 1988 accessory: C E = *, and E clears the entry only
  const keys = $$('.calc-keys .btn', el), scr = $('.calc-screen', el);
  const lab = { '×': '*', '÷': '/', '−': '-', '±': 'E' };
  keys.forEach(k => { if (lab[k.textContent]) k.textContent = lab[k.textContent]; k.dataset.k = k.textContent; });
  let cur = '0', prev = null, op = null, fresh = true;
  const f = { '+': (a, b) => a + b, '-': (a, b) => a - b, '*': (a, b) => a * b, '/': (a, b) => b === 0 ? NaN : a / b };
  const show = () => { if (cur === 'NaN' || cur === 'Infinity' || cur === '-Infinity') cur = 'Error'; scr.textContent = cur.length > 12 ? Number(cur).toPrecision(7) : cur; };
  const press = k => {
    if (cur === 'Error' && k !== 'C') return;
    if (/^\d$/.test(k)) { cur = fresh || cur === '0' ? k : cur.length < 12 ? cur + k : cur; fresh = false; }
    else if (k === '.') { if (fresh) { cur = '0.'; fresh = false; } else if (!cur.includes('.')) cur += '.'; }
    else if (k === 'C') { cur = '0'; prev = op = null; fresh = true; }
    else if (k === 'E') { cur = '0'; fresh = true; }
    else if (k === '=') { if (op) { cur = String(+f[op](prev, +cur).toPrecision(12)); prev = op = null; fresh = true; } }
    else if (f[k]) { if (op && !fresh) cur = String(+f[op](prev, +cur).toPrecision(12)); prev = +cur; op = k; fresh = true; }
    show();
  };
  $('.calc-keys', el).addEventListener('click', e => { const b = e.target.closest('.btn'); if (!b) return; e.stopPropagation(); press(b.dataset.k); }, true);
  el.addEventListener('keydown', e => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    const map = { Enter: '=', '=': '=', Escape: 'C', Clear: 'C', Backspace: 'E', Delete: 'E', '*': '*', x: '*', '/': '/', '-': '-', '+': '+', '.': '.', ',': '.', c: 'C', e: 'E' };
    const k = /^\d$/.test(e.key) ? e.key : map[e.key];
    if (!k) return;
    e.preventDefault(); e.stopPropagation(); press(k);
    const b = keys.find(x => x.dataset.k === k); if (b) { b.classList.add('m88-down'); setTimeout(() => b.classList.remove('m88-down'), 90); }
  }, true);
}
function dressMines(el) { // the face and the flags/mines as 1-bit pictures instead of colour emoji
  const face = $('.mines-bar .btn', el), grid = $('.mines-grid', el);
  const sync = () => {
    if (face) face.dataset.face = /😵/.test(face.textContent) ? 'dead' : /😎/.test(face.textContent) ? 'won' : 'ok';
    if (grid) $$('.cell', grid).forEach(c => { const t = c.textContent; c.dataset.m = /🚩/.test(t) ? 'flag' : /💣/.test(t) ? 'mine' : ''; });
  };
  sync();
  new MutationObserver(sync).observe(el, { childList: true, subtree: true, characterData: true });
  const fb = $$('.mines > .btn', el).pop(); if (fb) fb.classList.add('m88-flagbtn');
}
/* Paint: a tool palette on the left and a row of 1-bit fill patterns along the bottom */
const PATS = [['black', '#000'], ['white', '#fff'], ['grey', 'p:1010/0101'], ['light', 'p:1000/0000/0010/0000'], ['dark', 'p:0111/1111/1101/1111'],
  ['lines', 'p:1111/0000'], ['bars', 'p:1010/1010'], ['diag', 'p:1000/0100/0010/0001'], ['bricks', 'p:11111111/10000000/10000000/10000000/11111111/00001000/00001000/00001000'],
  ['dots', 'p:1000/0000'], ['weave', 'p:1100/0110/0011/1001']];
const patCanvas = def => {
  const rows = def.slice(2).split('/'), c = document.createElement('canvas');
  c.width = rows[0].length; c.height = rows.length; const g = c.getContext('2d');
  g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.fillStyle = '#000';
  rows.forEach((r, y) => [...r].forEach((b, x) => { if (b === '1') g.fillRect(x, y, 1, 1); }));
  return c;
};
const TOOL_ART = {
  brush: '<path d="M11 2h2v2h-1v1h-1v1h-1v1h-1v1h-1v1h-1v-1h-1v-1h1v-1h1v-1h1v-1h1v-1h1zM5 9h2v2h-1v1h-1v1h-3v-1h1v-2h1v-1h1z"/>',
  eraser: '<path d="M2 6h9v1h-9zM2 6h1v6h-1zM2 11h9v1h-9zM10 6h1v6h-1zM11 5h1v1h-1zM12 4h1v6h-1zM11 10h1v1h-1zM3 4h10v1h-10z"/>',
  clear: '<path d="M3 2h7v1h-7zM3 2h1v12h-1zM3 13h10v1h-10zM12 5h1v9h-1zM10 2h1v1h-1zM11 3h1v1h-1zM12 4h1v1h-1zM10 3h1v2h2v1h-3z"/>',
  save: '<path d="M2 2h12v12h-12zM3 3v10h10v-10z M5 3h6v4h-6zM9 4v2h1v-2z M4 9h8v4h-8zM5 10v2h6v-2z"/>',
};
function dressPaint(el) {
  const p = $('.paint', el), bar = p && $('.toolbar', p), canvas = p && $('canvas', p);
  if (!bar || !canvas) return;
  const g = canvas.getContext('2d');
  const sw = $$('.swatch', bar), sizeIn = $('input[type=range]', bar);
  const btn = label => $$('.btn', bar).find(b => b.textContent === label);
  const black = sw[0], white = sw[1];
  let pat = null, tool = 'brush';
  // tools (left)
  const tools = A.h('div', { class: 'm88-tools' });
  const setTool = t => { tool = t; $$('.m88-tool', tools).forEach(b => b.classList.toggle('on', b.dataset.t === t)); (t === 'eraser' ? white : $('.m88-pat.on', p) && $('.m88-pat.on', p).dataset.p === 'white' ? white : black).click(); };
  [['brush', 'Brush'], ['eraser', 'Eraser'], ['clear', 'Clear'], ['save', 'Save']].forEach(([t, name]) => tools.append(A.h('button', {
    class: 'm88-tool' + (t === 'brush' ? ' on' : ''), type: 'button', 'data-t': t, title: name, 'aria-label': name,
    html: `<svg viewBox="0 0 16 16" width="16" height="16" shape-rendering="crispEdges"><path fill="#000" d="${TOOL_ART[t].match(/d="([^"]+)"/g).map(x => x.slice(3, -1)).join('')}"/></svg>`,
    onclick: () => { if (t === 'clear') return btn('Clear').click(); if (t === 'save') return btn('Save').click(); setTool(t); } })));
  [1, 2, 4, 8].forEach(n => tools.append(A.h('button', { class: 'm88-tool m88-width' + (n === 4 ? ' on' : ''), type: 'button', title: 'Line ' + n, 'aria-label': 'Line width ' + n,
    onclick: e => { sizeIn.value = n; sizeIn.dispatchEvent(new Event('input', { bubbles: true })); $$('.m88-width', tools).forEach(b => b.classList.toggle('on', b === e.currentTarget)); } }, A.h('i', { style: { height: n + 'px' } }))));
  if (sizeIn) { sizeIn.value = 4; sizeIn.dispatchEvent(new Event('input', { bubbles: true })); }
  // patterns (bottom)
  const pats = A.h('div', { class: 'm88-pats' }, PATS.map(([name, def]) => {
    const b = A.h('button', { class: 'm88-pat' + (name === 'black' ? ' on' : ''), type: 'button', 'data-p': name, 'aria-label': 'Pattern ' + name, title: name });
    if (def[0] === '#') b.style.background = def; else b.style.background = `url(${patCanvas(def).toDataURL()}) 0 0 / ${def.slice(2).split('/')[0].length}px auto repeat`;
    b.onclick = () => {
      $$('.m88-pat', pats).forEach(x => x.classList.toggle('on', x === b));
      pats.style.setProperty('--m88-pat', b.style.background);
      pat = def[0] === '#' ? null : g.createPattern(patCanvas(def), 'repeat');
      if (tool === 'eraser') setTool('brush'); else (name === 'white' ? white : black).click();
    };
    return b;
  }));
  p.append(tools, pats);
  // drawing with a pattern: the shared brush only knows plain colours
  let last = null;
  const pos = e => { const r = canvas.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  const seg = (a, b) => { g.save(); g.strokeStyle = pat; g.lineWidth = +sizeIn.value || 4; g.lineCap = g.lineJoin = 'round'; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); g.restore(); };
  canvas.addEventListener('pointerdown', e => { if (!pat || tool !== 'brush') return; e.stopImmediatePropagation(); canvas.setPointerCapture(e.pointerId); last = pos(e); seg(last, last); }, true);
  canvas.addEventListener('pointermove', e => { if (!last) return; e.stopImmediatePropagation(); const q = pos(e); seg(last, q); last = q; }, true);
  const end = e => { if (!last) return; e.stopImmediatePropagation(); last = null; };
  canvas.addEventListener('pointerup', end, true); canvas.addEventListener('pointercancel', end, true);
}
/* Get Info: an info window for the selected item */
function dressInfo(el, sel) {
  const d = sel.classList.contains('d-icon');
  const name = d ? $('.di-label', sel).textContent : fileName(sel);
  const app = d ? sel.dataset.app : '';
  const kind = d ? (app === 'trash' ? 'trash' : app === 'computer' ? 'disk' : 'application') : sel.dataset.kind || 'document';
  const used = 1384 + Math.ceil(JSON.stringify(A.FS.all()).length / 1024) * 4;
  const kb = app === 'computer' ? used : app === 'trash' ? 0 : +sel.dataset.kb || 0;
  const where = d ? (app === 'computer' ? 'internal drive' : 'on the desktop') : 'Hard Disk';
  const date = d ? DATE88 : $('.m88-date', sel) ? $('.m88-date', sel).textContent : DATE88;
  const art = $('.m88-ic:not(.sm)', sel);
  $('.titlebar .title', el).textContent = name;
  const row = (k, v) => [A.h('b', {}, k), A.h('span', {}, v)];
  const body = $('.body', el);
  body.replaceChildren(A.h('div', { class: 'm88-getinfo' },
    A.h('div', { class: 'gi-head', html: art ? art.outerHTML : '' }, A.h('b', {}, name)),
    A.h('div', { class: 'gi-rows' }, ...row('Kind:', kind), ...row('Size:', kb ? fmtK(kb) + ' on disk (' + (kb * 1024).toLocaleString('en-US') + ' bytes used)' : app === 'trash' ? 'zero K' : '—'),
      ...row('Where:', where), ...row('Created:', date + ', 9:41 AM'), ...row('Modified:', date + ', 9:41 AM')),
    A.h('label', { class: 'gi-lock' }, A.h('input', { type: 'checkbox', disabled: d || null }), 'Locked'),
    A.h('textarea', { class: 'gi-note', 'aria-label': 'Comments', spellcheck: 'false' })));
  const ta = $('.gi-note', body), key = 'm88.info.' + name;
  ta.value = A.store.get(key, ''); ta.addEventListener('input', () => A.store.set(key, ta.value));
}

/* outline dragging: the window stays put while a dotted frame follows the pointer */
function outlineDrag(e) {
  const bar = e.target.closest('.titlebar');
  if (!bar || e.target.closest('.wbtn') || e.button > 0 || innerWidth <= 700) return;
  const w = winOf(bar); if (!w) return;
  e.stopPropagation(); e.preventDefault();
  A.Menu.closeAll(); A.Desk.closeFlyouts();
  A.Desk.focus(w.id);
  const el = w.el, layer = $('#windows').getBoundingClientRect();
  if (el.classList.contains('maximized')) return;
  const r = el.getBoundingClientRect();
  const sx = e.clientX, sy = e.clientY;
  const ghost = A.h('div', { class: 'm88-ghost', style: { left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px' } });
  let moved = false, dx = 0, dy = 0;
  bar.setPointerCapture(e.pointerId);
  const mv = ev => {
    dx = ev.clientX - sx; dy = ev.clientY - sy;
    if (!moved && Math.abs(dx) + Math.abs(dy) < 3) return;
    if (!moved) { moved = true; document.body.append(ghost); }
    const top = Math.max(layer.top, Math.min(innerHeight - 20, r.top + dy));
    ghost.style.transform = `translate(${dx}px, ${top - r.top}px)`;
    dy = top - r.top;
  };
  const up = () => {
    bar.removeEventListener('pointermove', mv); bar.removeEventListener('pointerup', up); bar.removeEventListener('pointercancel', up);
    if (moved) { ghost.remove(); el.style.left = (parseFloat(el.style.left) + dx) + 'px'; el.style.top = Math.max(0, parseFloat(el.style.top) + dy) + 'px'; }
  };
  bar.addEventListener('pointermove', mv); bar.addEventListener('pointerup', up); bar.addEventListener('pointercancel', up);
}

/* =====================================================================
   DESKTOP
   ===================================================================== */
function dressDesk() {
  // desktop icons: original 1-bit drawings, labels on white
  $$('#icons .d-icon').forEach(d => {
    const art = d.dataset.icon === 'disk' ? 'disk' : d.dataset.app === 'trash' ? 'trash' : APP_ART[d.dataset.app] || 'app';
    $('.di-ic', d).innerHTML = icon(art);
    d.classList.add('m88-' + d.dataset.app);
    if (!d.dataset.m88) {
      d.dataset.m88 = '1';
      d.addEventListener('dblclick', e => {
        if (!on()) return;
        if (bring(findWin(d.dataset.app))) { e.stopImmediatePropagation(); return; }
        lastSrc = rectOf($('.di-ic', d)); lastEl = d;
      }, true);
      d.addEventListener('keydown', e => { if (on() && e.key === 'Enter' && bring(findWin(d.dataset.app))) e.stopImmediatePropagation(); }, true);
    }
  });
  placeIcons();
  buildMenubar();
}
function placeIcons() {
  const pos = A.store.get('m88.icons', {}), box = $('#icons');
  $$('#icons .d-icon').forEach(d => {
    const p = pos[d.dataset.app];
    if (p && box.clientWidth) Object.assign(d.style, { left: Math.max(0, Math.min(p[0], box.clientWidth - d.offsetWidth)) + 'px', top: Math.max(0, Math.min(p[1], box.clientHeight - d.offsetHeight)) + 'px', right: 'auto', bottom: 'auto' });
    else d.style.left = d.style.top = d.style.right = d.style.bottom = '';
  });
}
/* desktop icons drag anywhere; a dotted outline of the icon and its name follows the pointer */
function iconDrag(e) {
  const d = e.target.closest('#icons .d-icon');
  if (!d || e.button > 0 || e.pointerType !== 'mouse') return;
  const ic = $('.di-ic', d), lb = $('.di-label', d), box = $('#icons').getBoundingClientRect();
  const r = d.getBoundingClientRect(), ri = ic.getBoundingClientRect(), rl = lb.getBoundingClientRect();
  const sx = e.clientX, sy = e.clientY;
  let ghost = null, dx = 0, dy = 0;
  const mv = ev => {
    dx = ev.clientX - sx; dy = ev.clientY - sy;
    if (!ghost && Math.abs(dx) + Math.abs(dy) < 3) return;
    if (!ghost) {
      ghost = A.h('div', { class: 'm88-ghost m88-icghost', style: { left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px', border: 0 } },
        A.h('i', { style: { left: ri.left - r.left + 'px', top: ri.top - r.top + 'px', width: ri.width + 'px', height: ri.height + 'px' } }),
        A.h('i', { style: { left: rl.left - r.left + 'px', top: rl.top - r.top + 'px', width: rl.width + 'px', height: rl.height + 'px' } }));
      document.body.append(ghost);
    }
    ghost.style.transform = `translate(${dx}px, ${dy}px)`;
  };
  const up = () => {
    removeEventListener('pointermove', mv, true); removeEventListener('pointerup', up, true); removeEventListener('pointercancel', up, true);
    if (!ghost) return;
    ghost.remove();
    const x = Math.round(Math.max(0, Math.min(box.width - r.width, r.left - box.left + dx))), y = Math.round(Math.max(0, Math.min(box.height - r.height, r.top - box.top + dy)));
    Object.assign(d.style, { left: x + 'px', top: y + 'px', right: 'auto', bottom: 'auto' });
    const pos = A.store.get('m88.icons', {}); pos[d.dataset.app] = [x, y]; A.store.set('m88.icons', pos);
  };
  addEventListener('pointermove', mv, true); addEventListener('pointerup', up, true); addEventListener('pointercancel', up, true);
}
/* the grow box: a dotted outline of the new size, and the window changes size when the button is let go */
function growDrag(e) {
  const grip = e.target.closest('.window .resize');
  if (!grip || e.button > 0 || innerWidth <= 700) return;
  const w = winOf(grip); if (!w) return;
  e.stopPropagation(); e.preventDefault();
  A.Desk.focus(w.id);
  const el = w.el, r = el.getBoundingClientRect(), sx = e.clientX, sy = e.clientY;
  const ghost = A.h('div', { class: 'm88-ghost', style: { left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px' } });
  document.body.append(ghost);
  let W = r.width, H = r.height;
  grip.setPointerCapture(e.pointerId);
  const mv = ev => { W = Math.max(100, Math.min(innerWidth - r.left - 2, r.width + ev.clientX - sx)); H = Math.max(60, Math.min(innerHeight - r.top - 2, r.height + ev.clientY - sy)); ghost.style.width = W + 'px'; ghost.style.height = H + 'px'; };
  const up = () => {
    grip.removeEventListener('pointermove', mv); grip.removeEventListener('pointerup', up); grip.removeEventListener('pointercancel', up);
    ghost.remove();
    el.style.width = Math.round(W - 2) + 'px'; el.style.height = Math.round(H - 2) + 'px';
    if (el.classList.contains('m88-sbars')) updateBars(el);
  };
  grip.addEventListener('pointermove', mv); grip.addEventListener('pointerup', up); grip.addEventListener('pointercancel', up);
}
/* the Control Panel and Calendar panels are drawn as desk-accessory windows: a real close box, and they drag */
function dressFlyouts() {
  // the General control panel also showed the clock and the date, each in a small box
  const qs = $('#qs-panel');
  if (qs && !$('.m88-td', qs)) {
    qs.append(A.h('div', { class: 'm88-td' },
      A.h('div', { class: 'm88-tdr' }, A.h('b', {}, 'Time'), A.h('span', { class: 'm88-tv m88-time' })),
      A.h('div', { class: 'm88-tdr' }, A.h('b', {}, 'Date'), A.h('span', { class: 'm88-tv m88-date' }))));
  }
  const tick = () => {
    const box = $('#qs-panel .m88-td'); if (!box || !on() || !box.offsetParent) return;
    const n = new Date();
    $('.m88-time', box).textContent = n.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', second: '2-digit' });
    $('.m88-date', box).textContent = `${n.getMonth() + 1}/${n.getDate()}/${String(n.getFullYear()).slice(2)}`;
  };
  if (!window.__m88tick) window.__m88tick = setInterval(() => tick(), 1000);
  setTimeout(tick);
  if (qs && !qs.__m88t) { qs.__m88t = true; new MutationObserver(tick).observe(qs, { attributes: true, attributeFilter: ['class', 'hidden'] }); }
  ['#qs-panel', '#cal-panel'].forEach(sel => {
    const f = $(sel); if (!f || $('.m88-flyclose', f)) return;
    f.prepend(A.h('button', { class: 'm88-flyclose', type: 'button', 'aria-label': 'Close', onclick: e => { e.stopPropagation(); A.Desk.closeFlyouts(); } }));
    f.addEventListener('pointerdown', e => {
      if (!on() || e.button > 0 || innerWidth <= 700 || e.target.closest('.m88-flyclose')) return;
      const r = f.getBoundingClientRect(); if (e.clientY - r.top > 19) return;
      e.preventDefault();
      const ghost = A.h('div', { class: 'm88-ghost', style: { left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px' } });
      const sx = e.clientX, sy = e.clientY; let dx = 0, dy = 0, moved = false;
      f.setPointerCapture(e.pointerId);
      const mv = ev => { dx = ev.clientX - sx; dy = Math.max(20 - r.top, ev.clientY - sy); if (!moved && Math.abs(dx) + Math.abs(dy) < 3) return; if (!moved) { moved = true; document.body.append(ghost); } ghost.style.transform = `translate(${dx}px, ${dy}px)`; };
      const up = () => {
        f.removeEventListener('pointermove', mv); f.removeEventListener('pointerup', up); f.removeEventListener('pointercancel', up);
        if (!moved) return; ghost.remove();
        const pr = f.offsetParent.getBoundingClientRect();
        f.style.setProperty('--m88-fx', r.left - pr.left + dx + 'px'); f.style.setProperty('--m88-fy', r.top - pr.top + dy + 'px'); f.classList.add('m88-moved');
      };
      f.addEventListener('pointermove', mv); f.addEventListener('pointerup', up); f.addEventListener('pointercancel', up);
    });
  });
}

function once() {
  if (window.__era_m1988) return;
  window.__era_m1988 = true;
  document.addEventListener('deskera:window', e => { if (on()) dressWindow(e.detail); });
  // the grey pattern for opened icons
  document.body.insertAdjacentHTML('beforeend', '<svg class="m88-defs" aria-hidden="true"><defs><pattern id="m88-grey" width="2" height="2" patternUnits="userSpaceOnUse"><rect width="2" height="2" fill="#fff"/><rect width="1" height="1" fill="#000"/><rect x="1" y="1" width="1" height="1" fill="#000"/></pattern></defs></svg>');
  // when a window goes away, its icon is no longer drawn as opened
  new MutationObserver(ms => ms.forEach(m => m.removedNodes.forEach(n => { if (n._m88src && ![...A.Desk.wins.values()].some(w => w.el._m88src === n._m88src)) n._m88src.classList.remove('m88-opened'); })))
    .observe($('#windows'), { childList: true });
  // the logo menu holds the desk accessories (replaces the shared list for this era)
  document.addEventListener('click', e => {
    if (!on()) return;
    const logo = e.target.closest && e.target.closest('#mb-logo');
    if (logo) { e.stopPropagation(); e.preventDefault(); if (e.detail === 0) openMenu('logo', logo); }
  }, true);
  document.addEventListener('pointerdown', e => {
    const logo = on() && e.target.closest && e.target.closest('#mb-logo');
    if (logo) titleDown(e, logo);
  }, true);
  document.addEventListener('pointerenter', e => {
    if (!on() || e.target.id !== 'mb-logo') return;
    e.stopPropagation();
    if (!track && A.Menu.isOpen && !e.target.classList.contains('menu-open')) openMenu('logo', e.target);
  }, true);
  // the menu bar never takes the keyboard focus away from the text being edited
  document.addEventListener('mousedown', e => { if (on() && e.target.closest && e.target.closest('#menubar button, .menu-list')) e.preventDefault(); }, true);
  document.addEventListener('focusin', e => { if (e.target.matches && e.target.matches('textarea, input')) lastField = e.target; });
  document.addEventListener('pointermove', trackMove, true);
  document.addEventListener('pointerup', trackUp, true);
  document.addEventListener('pointercancel', () => { track = null; }, true);
  // a one-button mouse: the desktop offers the Special menu where the context menu would be
  document.addEventListener('contextmenu', e => {
    if (!on() || $('#desktop').hidden) return;
    if (e.target.closest('.window, .menubar, input, textarea, .flyout')) return;
    e.preventDefault(); e.stopPropagation();
    A.Desk.closeFlyouts();
    // the 1988 mouse had one button, so there is no real context menu: a right-click just offers the Special menu
    A.Menu.open(menuItems('Special', true), e.clientX, e.clientY, { cls: 'ctx m88-menu' });
  }, true);
  // outline dragging and the close-box zoom back to where the window came from
  document.addEventListener('pointerdown', e => { if (on() && e.target.closest && e.target.closest('.window .titlebar')) outlineDrag(e); }, true);
  document.addEventListener('pointerdown', e => { if (on() && e.target.closest && e.target.closest('.window .resize')) growDrag(e); }, true);
  document.addEventListener('pointerdown', e => { if (on() && e.target.closest && e.target.closest('#icons .d-icon')) iconDrag(e); }, true);
  addEventListener('resize', () => { if (on()) placeIcons(); });
  // a double click on the title bar did nothing in 1988 (the zoom box zooms)
  document.addEventListener('dblclick', e => { if (on() && e.target.closest && e.target.closest('.window .titlebar')) e.stopPropagation(); }, true);
  document.addEventListener('click', e => {
    if (!on()) return;
    const c = e.target.closest && e.target.closest('.window .wbtn.close');
    if (!c) return;
    const el = c.closest('.window');
    const app = el.dataset.app;
    const ico = $(`#icons .d-icon[data-app="${app === 'files' ? 'computer' : app}"] .di-ic`);
    el.style.visibility = 'hidden';
    if (ico) zoomRects(rectOf(el), rectOf(ico));
  }, true);
  // keyboard: Command/Ctrl + W closes, + O opens the selection
  document.addEventListener('keydown', e => {
    if (!on() || !(e.metaKey || e.ctrlKey) || $('#desktop').hidden) return;
    const k = e.key.toLowerCase(), tw = topWin();
    if (k === 'w' && tw) { e.preventDefault(); closeWin(tw); }
    if (k === 'o' && !e.target.closest('textarea, input')) { e.preventDefault(); openSel(); }
  });
}

(window.DeskEraHooks = window.DeskEraHooks || {})[ID] = {
  boot(api) {
    A = api;
    const t = $('#boot .boot-text'); if (t) t.textContent = 'Welcome to ErrorOS.';
  },
  desk(api) {
    A = api;
    once();
    // there is no minimise in 1988 and nowhere to minimise to: keep windows on screen
    const D = api.Desk;
    if (!D.__m88) {
      D.__m88 = true;
      const m = D.minimize, sd = D.showDesktop;
      D.minimize = (...a) => on() ? undefined : m.apply(D, a);
      D.showDesktop = (...a) => on() ? undefined : sd.apply(D, a);
    }
    dressDesk();
    dressFlyouts();
    multiFinder(api);
    // the disk window is open at start-up, as the desk always remembered it
    const hd = $('#icons .d-icon[data-app="computer"]');
    if (hd) { lastSrc = rectOf($('.di-ic', hd)); lastEl = hd; }
    const w = api.Desk.open('computer');
    if (w && innerWidth > 700) {
      const vw = $('#windows').clientWidth;
      const x = Math.max(10, Math.min(Math.round(vw * .08), vw - 460)), y = 34;
      w.el.style.left = x + 'px'; w.el.style.top = y + 'px';
    }
  },
};
})();
