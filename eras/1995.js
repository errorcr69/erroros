/* ErrorOS era 1995 ("Classic 1995"): dresses the shared desktop like the classic 1995 shell.
   Every icon here is original pixel art drawn in code (no copied artwork, no real logos). */
(() => {
'use strict';
const on = () => document.body.classList.contains('era-1995');
let A = null; // window.ErrorOS, set by the hooks
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const h = (...a) => A.h(...a);

/* =====================================================================
   PIXEL ART — a tiny paint kit. Each icon is a grid of palette letters.
   ===================================================================== */
const PAL = { k: '#000000', w: '#ffffff', s: '#c0c0c0', g: '#808080', d: '#dfdfdf', r: '#ff0000', m: '#800000', y: '#ffff00', o: '#808000',
  b: '#0000ff', n: '#000080', t: '#008080', c: '#00ffff', G: '#008000', l: '#00ff00', p: '#800080', f: '#ff00ff', h: '#a0522d', H: '#e0a868', e: '#ffffc0', u: '#5080ff' };
const G = n => Array.from({ length: n }, () => Array(n).fill('.'));
const put = (g, x, y, c) => { if (y >= 0 && y < g.length && x >= 0 && x < g.length) g[y][x] = c; };
const R = (g, x, y, w, hh, c) => { for (let j = y; j < y + hh; j++) for (let i = x; i < x + w; i++) put(g, i, j, c); };
const B = (g, x, y, w, hh, fill, line = 'k') => { R(g, x, y, w, hh, line); if (fill) R(g, x + 1, y + 1, w - 2, hh - 2, fill); };
const P = (g, pts, c) => pts.forEach(([x, y]) => put(g, x, y, c));
const Ln = (g, x0, y0, x1, y1, c) => {
  const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1; let e = dx + dy;
  for (;;) { put(g, x0, y0, c); if (x0 === x1 && y0 === y1) break; const e2 = 2 * e; if (e2 >= dy) { e += dy; x0 += sx; } if (e2 <= dx) { e += dx; y0 += sy; } }
};
const inE = (x, y, cx, cy, rx, ry) => ((x + .5 - cx) / rx) ** 2 + ((y + .5 - cy) / ry) ** 2 <= 1;
const E = (g, cx, cy, rx, ry, fill, line) => {
  const n = g.length;
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (inE(x, y, cx, cy, rx, ry)) {
    const edge = line && (!inE(x - 1, y, cx, cy, rx, ry) || !inE(x + 1, y, cx, cy, rx, ry) || !inE(x, y - 1, cx, cy, rx, ry) || !inE(x, y + 1, cx, cy, rx, ry));
    put(g, x, y, edge ? line : fill);
  }
};
const M = (g, rows, dx = 0, dy = 0) => rows.forEach((r, j) => [...r].forEach((ch, i) => { if (ch !== '.') put(g, i + dx, j + dy, ch); }));
const swap = (g, map) => g.map(r => r.map(c => map[c] || c));
const body = g => {
  const paths = {};
  g.forEach((row, y) => {
    let x = 0;
    while (x < row.length) { const c = row[x]; let e = x + 1; while (e < row.length && row[e] === c) e++; if (c !== '.') (paths[c] = paths[c] || []).push(`M${x} ${y}h${e - x}v1h-${e - x}z`); x = e; }
  });
  return Object.entries(paths).map(([c, d]) => `<path fill="${PAL[c]}" d="${d.join('')}"/>`).join('');
};
const one = g => `<svg class="w95-ic" viewBox="0 0 ${g.length} ${g.length}" shape-rendering="crispEdges" aria-hidden="true"><g stroke="none">${body(g)}</g></svg>`;
const dual = (big, small) => `<svg class="w95-ic dual" viewBox="0 0 32 32" shape-rendering="crispEdges" aria-hidden="true"><g class="L" stroke="none">${body(big)}</g><g class="S" stroke="none" transform="scale(2)">${body(small)}</g></svg>`;
const uri = s => 'url("data:image/svg+xml,' + encodeURIComponent(s.replace(/<svg class="w95-ic" viewBox="0 0 (\d+) \d+"/, '<svg xmlns="http://www.w3.org/2000/svg" width="$1" height="$1" viewBox="0 0 $1 $1"')) + '")';

/* ---------- 16 x 16 ---------- */
const S = {};
S.computer = (() => { const g = G(16);
  B(g, 2, 0, 12, 10, 's'); R(g, 3, 1, 10, 1, 'w'); R(g, 3, 1, 1, 8, 'w'); R(g, 4, 8, 9, 1, 'g'); R(g, 12, 2, 1, 7, 'g');
  B(g, 4, 2, 8, 6, 't'); P(g, [[5, 3], [6, 3], [5, 4]], 'c');
  R(g, 5, 10, 6, 1, 'k'); B(g, 0, 11, 16, 5, 's'); R(g, 1, 12, 14, 1, 'w'); R(g, 1, 12, 1, 2, 'w'); R(g, 2, 14, 13, 1, 'g');
  R(g, 9, 13, 5, 1, 'k'); P(g, [[3, 13]], 'l'); return g; })();
S.network = (() => { const g = G(16);
  const pc = (x, y) => { B(g, x, y, 7, 6, 's'); B(g, x + 1, y + 1, 5, 4, 't'); R(g, x + 2, y + 6, 3, 1, 'k'); B(g, x, y + 7, 7, 2, 'g'); };
  pc(0, 0); pc(9, 0); R(g, 3, 9, 1, 4, 'k'); R(g, 12, 9, 1, 4, 'k'); R(g, 1, 13, 14, 1, 'k'); R(g, 1, 14, 14, 1, 'g'); return g; })();
S.mail = (() => { const g = G(16);
  B(g, 3, 1, 11, 8, 'w'); Ln(g, 4, 2, 8, 5, 'k'); Ln(g, 12, 2, 8, 5, 'k');
  B(g, 0, 8, 16, 6, 's'); R(g, 1, 9, 14, 1, 'w'); R(g, 1, 9, 1, 3, 'w'); R(g, 2, 12, 13, 1, 'g'); R(g, 5, 10, 6, 1, 'g'); return g; })();
S.trash = (() => { const g = G(16);
  for (let y = 3; y <= 14; y++) { const xl = 2 + Math.round((y - 3) * 2 / 11), xr = 13 - Math.round((y - 3) * 2 / 11); R(g, xl, y, xr - xl + 1, 1, 's'); put(g, xl, y, 'k'); put(g, xr, y, 'k');
    for (let i = 0; i < 4; i++) { const x = Math.round(xl + (xr - xl) * (i + 1) / 5); put(g, x, y, 'g'); } }
  R(g, 4, 9, 8, 1, 'g'); R(g, 4, 15, 8, 1, 'k'); E(g, 8, 3, 6.6, 2.2, 'g', 'k'); R(g, 4, 3, 8, 1, 'k'); return g; })();
S.browser = (() => { const g = G(16);
  E(g, 8, 8, 7.2, 7.2, 'b', 'k');
  const land = ['................', '................', '.....lll........', '....GGGGG.......', '...GGGGGG..GG...', '...GGGGG..GGGG..', '....GGG...GGGGG.',
    '.....GG....GGG..', '......G.....G...', '......GG........', '.......GGG......', '........GG......', '................', '................', '................', '................'];
  land.forEach((r, y) => [...r].forEach((ch, x) => { if (ch !== '.' && g[y][x] === 'b') g[y][x] = ch === 'l' ? 'G' : 'G'; }));
  P(g, [[4, 3], [3, 4], [3, 5]], 'c'); for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) if (g[y][x] === 'b' && (x - 4.5) ** 2 + (y - 4.5) ** 2 > 90) g[y][x] = 'n'; return g; })();
S.briefcase = (() => { const g = G(16);
  B(g, 5, 1, 6, 4, null); R(g, 6, 2, 4, 2, '.'); B(g, 0, 4, 16, 11, 'h'); R(g, 1, 5, 14, 1, 'H'); R(g, 1, 9, 14, 1, 'm'); R(g, 3, 8, 2, 2, 'y'); R(g, 11, 8, 2, 2, 'y'); R(g, 1, 13, 14, 1, 'm'); return g; })();
S.folder = (() => { const g = G(16);
  B(g, 0, 2, 7, 3, 'y'); B(g, 0, 4, 16, 11, 'y'); R(g, 1, 4, 5, 1, 'y'); R(g, 1, 3, 5, 1, 'w');
  R(g, 1, 5, 14, 1, 'w'); R(g, 1, 5, 1, 9, 'w'); R(g, 2, 13, 13, 1, 'o'); R(g, 14, 6, 1, 8, 'o'); return g; })();
S.group = (() => { const g = S.folder.map(r => r.slice()); B(g, 6, 7, 9, 8, 'w'); R(g, 7, 8, 7, 2, 'n'); R(g, 8, 11, 5, 1, 'g'); R(g, 8, 13, 3, 1, 'g'); return g; })();
S.doc = (() => { const g = G(16);
  B(g, 2, 0, 12, 16, 'w'); R(g, 10, 0, 4, 4, '.'); Ln(g, 10, 0, 13, 3, 'k'); R(g, 10, 0, 1, 4, 'k'); R(g, 10, 3, 4, 1, 'k'); P(g, [[11, 2], [11, 1], [12, 2]], 'w');
  [5, 7, 9, 11].forEach(y => R(g, 4, y, 8, 1, 'g')); R(g, 4, 13, 5, 1, 'g'); return g; })();
S.pic = (() => { const g = S.doc.map(r => r.slice()); R(g, 4, 5, 8, 9, 'c'); R(g, 4, 11, 8, 3, 'G'); P(g, [[6, 10], [7, 9], [8, 10], [9, 10], [10, 11]], 'G'); R(g, 9, 6, 2, 2, 'y'); return g; })();
S.notepad = (() => { const g = G(16);
  B(g, 2, 1, 12, 15, 'w'); R(g, 3, 2, 10, 2, 'c'); R(g, 3, 3, 10, 1, 't'); P(g, [[4, 0], [6, 0], [8, 0], [10, 0], [12, 0]], 'k'); P(g, [[4, 1], [6, 1], [8, 1], [10, 1], [12, 1]], 'g');
  [6, 8, 10, 12].forEach(y => R(g, 4, y, 8, 1, 'g')); R(g, 4, 12, 5, 1, 'g'); R(g, 14, 2, 1, 14, 'g'); return g; })();
S.calc = (() => { const g = G(16);
  B(g, 2, 0, 12, 16, 's'); R(g, 3, 1, 10, 1, 'w'); R(g, 3, 1, 1, 14, 'w'); R(g, 4, 14, 9, 1, 'g'); R(g, 12, 2, 1, 13, 'g');
  B(g, 4, 2, 8, 4, 'G', 'k'); R(g, 5, 3, 6, 2, 'l'); P(g, [[9, 3], [10, 3], [10, 4]], 'G');
  for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) R(g, 4 + c * 2, 7 + r * 2, 1, 1, c === 3 ? 'r' : 'k'); return g; })();
S.paint = (() => { const g = G(16);
  E(g, 7.5, 9, 7, 6, 'w', 'k'); E(g, 5, 12, 1.6, 1.4, '.', null); put(g, 4, 11, 'k'); put(g, 5, 13, 'k'); put(g, 3, 12, 'k'); put(g, 6, 12, 'k');
  R(g, 3, 7, 2, 2, 'r'); R(g, 6, 5, 2, 2, 'y'); R(g, 9, 6, 2, 2, 'G'); R(g, 11, 9, 2, 2, 'b');
  Ln(g, 15, 0, 9, 10, 'h'); Ln(g, 14, 0, 8, 10, 'H'); R(g, 7, 10, 2, 2, 'k'); return g; })();
S.mines = (() => { const g = G(16);
  E(g, 8, 8, 4.6, 4.6, 'k', null); R(g, 7, 1, 2, 14, 'k'); R(g, 1, 7, 14, 2, 'k'); P(g, [[3, 3], [12, 3], [3, 12], [12, 12], [4, 4], [11, 4], [4, 11], [11, 11]], 'k'); R(g, 5, 5, 2, 2, 'w'); return g; })();
S.terminal = (() => { const g = G(16);
  B(g, 0, 1, 16, 14, 's'); R(g, 1, 2, 14, 2, 'n'); R(g, 12, 2, 2, 1, 's'); R(g, 2, 5, 12, 8, 'k');
  P(g, [[3, 6], [4, 7], [5, 8], [4, 9], [3, 10]], 's'); R(g, 7, 10, 4, 1, 's'); R(g, 1, 13, 14, 1, 'g'); return g; })();
S.settings = (() => { const g = G(16);
  B(g, 1, 1, 14, 14, 's'); R(g, 2, 2, 12, 1, 'w'); R(g, 2, 2, 1, 11, 'w'); R(g, 3, 13, 11, 1, 'g'); R(g, 13, 3, 1, 10, 'g');
  [4, 8, 11].forEach(x => R(g, x, 3, 1, 9, 'k')); R(g, 3, 4, 3, 2, 'r'); R(g, 7, 8, 3, 2, 'b'); R(g, 10, 6, 3, 2, 'G'); return g; })();
S.clock = (() => { const g = G(16);
  E(g, 8, 8, 7.4, 7.4, 'w', 'k'); P(g, [[8, 2], [14, 8], [8, 14], [2, 8]], 'g'); R(g, 7, 4, 2, 5, 'k'); R(g, 8, 7, 4, 2, 'k'); put(g, 8, 8, 'r'); return g; })();
S.mark = (() => { const g = G(16);
  R(g, 2, 1, 12, 1, 'k'); R(g, 2, 11, 12, 1, 'k'); R(g, 1, 2, 1, 9, 'k'); R(g, 14, 2, 1, 9, 'k');
  R(g, 2, 2, 12, 9, 'n'); R(g, 2, 2, 12, 2, 'b'); for (let x = 2; x < 14; x++) { if (x % 2 === 0) put(g, x, 4, 'b'); if (x % 2 === 1) put(g, x, 5, 'b'); }
  R(g, 7, 4, 2, 1, 'w'); R(g, 6, 5, 4, 2, 'w'); R(g, 7, 7, 2, 1, 'w'); P(g, [[9, 6], [8, 7]], 'c');
  R(g, 7, 12, 2, 1, 'k'); R(g, 4, 13, 8, 2, 'k'); R(g, 5, 13, 6, 1, 'g'); return g; })();
S.help = (() => { const g = G(16);
  B(g, 2, 0, 12, 16, 'n'); R(g, 13, 1, 1, 14, 'w'); R(g, 3, 1, 1, 14, 'u'); R(g, 12, 15, 2, 1, 'k');
  M(g, ['.yyy.', 'y...y', '....y', '...y.', '..y..', '.....', '..y..'], 5, 3); return g; })();
S.run = (() => { const g = G(16);
  B(g, 0, 1, 16, 14, 'w'); R(g, 1, 2, 14, 2, 'n'); R(g, 12, 2, 2, 1, 's'); R(g, 1, 4, 14, 1, 'k');
  R(g, 3, 9, 7, 2, 'G'); M(g, ['G...', 'GG..', 'GGG.', 'GGGG', 'GGGG', 'GGG.', 'GG..', 'G...'], 9, 6); return g; })();
S.find = (() => { const g = G(16);
  B(g, 0, 0, 10, 13, 'w'); [3, 5, 7].forEach(y => R(g, 2, y, 6, 1, 'g'));
  E(g, 9, 8, 4.6, 4.6, 'c', 'k'); P(g, [[7, 6], [8, 5]], 'w'); Ln(g, 12, 11, 15, 14, 'm'); Ln(g, 12, 12, 14, 14, 'm'); Ln(g, 13, 11, 15, 13, 'm'); return g; })();
S.printer = (() => { const g = G(16);
  B(g, 4, 0, 8, 6, 'w'); [2, 4].forEach(y => R(g, 5, y, 5, 1, 'g')); B(g, 0, 5, 16, 7, 's'); R(g, 1, 6, 14, 1, 'w'); R(g, 1, 10, 14, 1, 'g'); put(g, 12, 8, 'l');
  B(g, 3, 11, 10, 5, 'w'); R(g, 5, 13, 6, 1, 'g'); return g; })();
S.disk = (() => { const g = G(16);
  B(g, 1, 3, 14, 4, 'w'); R(g, 2, 4, 12, 2, 's'); B(g, 0, 6, 16, 7, 's'); R(g, 1, 7, 14, 1, 'w'); R(g, 1, 11, 14, 1, 'g'); R(g, 2, 9, 7, 1, 'g'); R(g, 12, 9, 2, 1, 'l'); return g; })();
S.music = (() => { const g = G(16);
  R(g, 5, 1, 9, 2, 'k'); R(g, 5, 3, 1, 8, 'k'); R(g, 13, 3, 1, 8, 'k'); E(g, 3.5, 12, 3, 2.2, 'n', 'k'); E(g, 11.5, 12, 3, 2.2, 'n', 'k'); return g; })();
S.camera = (() => { const g = G(16);
  B(g, 4, 2, 5, 3, 'g'); B(g, 0, 4, 16, 10, 'g'); R(g, 1, 5, 14, 1, 's'); R(g, 11, 6, 3, 1, 'y'); E(g, 7.5, 9.5, 3.6, 3.6, 'n', 'k'); P(g, [[6, 8], [7, 7]], 'c'); return g; })();
S.photos = (() => { const g = G(16);
  B(g, 0, 1, 16, 14, 'h'); R(g, 1, 2, 14, 1, 'H'); R(g, 2, 3, 12, 10, 'c'); R(g, 2, 10, 12, 3, 'G'); Ln(g, 2, 10, 6, 6, 'G'); Ln(g, 6, 6, 10, 10, 'G');
  for (let y = 7; y <= 10; y++) R(g, 13 - (10 - y) - 2, y, 1, 1, 'G'); R(g, 10, 4, 2, 2, 'y'); return g; })();
S.calendar = (() => { const g = G(16);
  B(g, 0, 1, 16, 15, 'w'); R(g, 1, 2, 14, 3, 'r'); P(g, [[4, 0], [11, 0]], 'k'); R(g, 4, 1, 1, 2, 's'); R(g, 11, 1, 1, 2, 's');
  for (let r = 0; r < 4; r++) for (let c = 0; c < 5; c++) put(g, 2 + c * 3, 6 + r * 2, r === 1 && c === 2 ? 'r' : 'k'); return g; })();
S.weather = (() => { const g = G(16);
  E(g, 6, 6, 3.6, 3.6, 'y', 'o'); P(g, [[6, 0], [0, 6], [1, 1], [11, 1], [1, 11]], 'o');
  E(g, 10, 11, 5, 3.4, 'w', 'k'); E(g, 7, 10, 3.2, 3.2, 'w', 'k'); R(g, 4, 10, 10, 3, 'w'); R(g, 6, 9, 3, 2, 'w'); return g; })();
S.maps = (() => { const g = G(16);
  B(g, 0, 2, 16, 12, 'w'); R(g, 5, 3, 1, 10, 'g'); R(g, 10, 3, 1, 10, 'g'); R(g, 1, 3, 4, 10, 'e'); R(g, 11, 3, 4, 10, 'e');
  R(g, 2, 5, 3, 3, 'G'); R(g, 12, 9, 3, 3, 'c'); Ln(g, 2, 11, 13, 4, 'r'); return g; })();
S.messages = (() => { const g = G(16);
  B(g, 0, 1, 16, 10, 'w'); P(g, [[0, 1], [15, 1], [0, 10], [15, 10]], '.'); M(g, ['kwk', 'kk.', 'k..'], 3, 10); [4, 6, 8].forEach(y => R(g, 3, y, 10, 1, 'g')); return g; })();
S.phone = (() => { const g = G(16);
  R(g, 1, 2, 14, 2, 'k'); R(g, 0, 3, 3, 3, 'k'); R(g, 13, 3, 3, 3, 'k'); B(g, 2, 7, 12, 8, 's'); R(g, 3, 8, 10, 1, 'w'); R(g, 5, 5, 6, 2, 'k');
  for (let r = 0; r < 2; r++) for (let c = 0; c < 3; c++) R(g, 5 + c * 2, 10 + r * 2, 1, 1, 'k'); return g; })();
S.files = (() => { const g = S.folder.map(r => r.slice()); E(g, 9.5, 9.5, 3.6, 3.6, 'c', 'k'); P(g, [[8, 8]], 'w'); Ln(g, 12, 12, 15, 15, 'k'); Ln(g, 12, 13, 14, 15, 'k'); return g; })();
S.speaker = (() => { const g = G(16);
  B(g, 2, 5, 4, 6, 'g'); for (let x = 5; x <= 10; x++) { const t = 5 - (x - 5), b2 = 10 + (x - 5); R(g, x, t, 1, b2 - t + 1, x === 5 ? 'k' : 's'); put(g, x, t, 'k'); put(g, x, b2, 'k'); }
  R(g, 10, 0, 1, 16, 'k'); R(g, 6, 5, 1, 2, 'w'); R(g, 7, 4, 1, 2, 'w'); R(g, 8, 3, 1, 2, 'w'); return g; })();
S.user = (() => { const g = G(16); E(g, 8, 5, 3.4, 3.8, 'H', 'k'); E(g, 8, 15, 6.6, 5, 'b', 'k'); return g; })();
S.power = S.computer;

/* ---------- 32 x 32 ---------- */
const L = {};
L.computer = (() => { const g = G(32);
  B(g, 4, 0, 24, 20, 's'); R(g, 5, 1, 22, 1, 'w'); R(g, 5, 1, 1, 18, 'w'); R(g, 6, 18, 21, 1, 'g'); R(g, 26, 2, 1, 17, 'g');
  R(g, 7, 3, 18, 1, 'g'); R(g, 7, 3, 1, 13, 'g'); R(g, 8, 16, 17, 1, 'w'); R(g, 24, 4, 1, 13, 'w');
  B(g, 8, 4, 16, 12, 't'); P(g, [[10, 6], [11, 6], [12, 6], [10, 7], [10, 8]], 'c'); R(g, 21, 17, 2, 1, 'l');
  B(g, 11, 20, 10, 2, 'g'); B(g, 1, 21, 30, 9, 's'); R(g, 2, 22, 28, 1, 'w'); R(g, 2, 22, 1, 6, 'w'); R(g, 3, 28, 27, 1, 'g'); R(g, 29, 23, 1, 5, 'g');
  B(g, 16, 23, 11, 4, 's'); R(g, 17, 25, 9, 1, 'k'); R(g, 17, 24, 9, 1, 'g'); R(g, 4, 25, 3, 1, 'l'); R(g, 4, 27, 8, 1, 'g'); return g; })();
L.network = (() => { const g = G(32);
  const pc = (x, y) => { B(g, x, y, 13, 11, 's'); R(g, x + 1, y + 1, 11, 1, 'w'); R(g, x + 1, y + 1, 1, 9, 'w'); B(g, x + 2, y + 2, 9, 7, 't'); put(g, x + 3, y + 3, 'c');
    R(g, x + 4, y + 11, 5, 1, 'k'); B(g, x - 1, y + 12, 15, 4, 's'); R(g, x, y + 13, 13, 1, 'w'); R(g, x + 8, y + 14, 4, 1, 'k'); };
  pc(2, 0); pc(18, 0); pc(10, 13); R(g, 1, 16, 1, 9, 'k'); R(g, 1, 24, 8, 1, 'k'); R(g, 30, 16, 1, 9, 'k'); R(g, 24, 24, 7, 1, 'k');
  R(g, 3, 30, 26, 1, 'k'); R(g, 16, 29, 1, 1, 'k'); return g; })();
L.mail = (() => { const g = G(32);
  B(g, 9, 1, 19, 13, 'w'); Ln(g, 10, 2, 18, 8, 'k'); Ln(g, 26, 2, 18, 8, 'k');
  B(g, 4, 5, 21, 14, 'w'); Ln(g, 5, 6, 14, 13, 'k'); Ln(g, 23, 6, 14, 13, 'k'); R(g, 17, 14, 5, 1, 'g'); R(g, 17, 16, 5, 1, 'g');
  B(g, 0, 17, 32, 12, 's'); R(g, 1, 18, 30, 1, 'w'); R(g, 1, 18, 1, 9, 'w'); R(g, 2, 27, 29, 1, 'g'); R(g, 30, 19, 1, 8, 'g');
  B(g, 10, 21, 12, 3, 'g'); R(g, 11, 22, 10, 1, 'k'); R(g, 2, 29, 28, 1, 'g'); return g; })();
L.trash = (() => { const g = G(32);
  for (let y = 5; y <= 29; y++) {
    const xl = 4 + Math.round((y - 5) * 4 / 24), xr = 27 - Math.round((y - 5) * 4 / 24);
    R(g, xl, y, xr - xl + 1, 1, y % 2 ? 'w' : 's'); put(g, xl, y, 'k'); put(g, xr, y, 'k');
    for (let i = 1; i < 8; i++) put(g, Math.round(xl + (xr - xl) * i / 8), y, 'g');
  }
  [12, 20].forEach(y => { const xl = 4 + Math.round((y - 5) * 4 / 24), xr = 27 - Math.round((y - 5) * 4 / 24); R(g, xl + 1, y, xr - xl - 1, 1, 'g'); });
  R(g, 9, 30, 14, 1, 'k'); E(g, 16, 5, 13, 4.2, 'g', 'k'); E(g, 16, 5.6, 10.5, 2.6, 'k', null); R(g, 6, 3, 20, 1, 's'); R(g, 4, 4, 1, 2, 'k'); R(g, 27, 4, 1, 2, 'k'); return g; })();
L.browser = (() => { const g = G(32);
  E(g, 16, 16, 14.6, 14.6, 'b', 'k');
  const land = [[10, 10, 6, 5], [8, 14, 3, 5], [21, 9, 4, 3], [20, 19, 5, 6], [24, 14, 3, 3], [12, 23, 3, 3], [14, 6, 3, 2]];
  for (let y = 0; y < 32; y++) for (let x = 0; x < 32; x++) if (g[y][x] === 'b' && land.some(([cx, cy, rx, ry]) => inE(x, y, cx, cy, rx, ry))) g[y][x] = 'G';
  for (let y = 0; y < 32; y++) for (let x = 0; x < 32; x++) {
    const v = g[y][x]; if (v === 'k' || v === '.') continue;
    const d = (x - 10) ** 2 + (y - 10) ** 2;
    if (d > 380) g[y][x] = v === 'G' ? 'o' : 'n'; else if (d < 20 && v === 'b') g[y][x] = 'u';
  }
  P(g, [[8, 7], [7, 8], [9, 7], [7, 9]], 'c'); return g; })();
L.briefcase = (() => { const g = G(32);
  B(g, 10, 3, 12, 7, null); R(g, 11, 4, 10, 1, 'h'); R(g, 11, 4, 1, 5, 'h'); R(g, 20, 4, 1, 5, 'h'); R(g, 12, 5, 8, 4, '.'); R(g, 11, 5, 1, 4, 'H');
  B(g, 1, 8, 30, 21, 'h'); R(g, 2, 9, 28, 1, 'H'); R(g, 2, 9, 1, 18, 'H'); R(g, 2, 16, 28, 1, 'm'); R(g, 2, 17, 28, 1, 'H'); R(g, 3, 27, 27, 1, 'm'); R(g, 29, 10, 1, 17, 'm');
  B(g, 6, 14, 5, 5, 'y'); B(g, 21, 14, 5, 5, 'y'); P(g, [[8, 16], [23, 16]], 'o'); return g; })();
L.folder = (() => { const g = G(32);
  B(g, 1, 4, 13, 6, 'y'); R(g, 2, 5, 11, 1, 'w'); R(g, 2, 5, 1, 4, 'w');
  B(g, 1, 8, 30, 21, 'y'); R(g, 2, 8, 11, 1, 'y'); R(g, 2, 9, 28, 2, 'o'); R(g, 2, 11, 28, 1, 'k');
  R(g, 2, 12, 27, 1, 'w'); R(g, 2, 12, 1, 15, 'w'); R(g, 3, 27, 27, 1, 'o'); R(g, 29, 13, 1, 15, 'o'); R(g, 2, 9, 1, 2, 'w'); return g; })();
L.doc = (() => { const g = G(32);
  B(g, 5, 0, 22, 32, 'w'); R(g, 19, 0, 8, 8, '.'); R(g, 19, 0, 1, 8, 'k'); R(g, 19, 7, 8, 1, 'k'); Ln(g, 19, 0, 26, 7, 'k');
  for (let y = 1; y < 7; y++) for (let x = 20; x < 20 + y; x++) put(g, x, y, 's');
  [10, 13, 16, 19, 22, 25].forEach(y => R(g, 8, y, 16, 1, 'g')); R(g, 8, 28, 9, 1, 'g'); return g; })();
L.pic = (() => { const g = L.doc.map(r => r.slice()); B(g, 7, 9, 18, 20, 'c'); R(g, 8, 23, 16, 5, 'G');
  for (let x = 8; x < 24; x++) { const y = 23 - Math.max(0, Math.round(5 * Math.sin((x - 7) / 3.2))); R(g, x, y, 1, 23 - y, 'G'); }
  E(g, 19.5, 13.5, 2.4, 2.4, 'y', null); return g; })();
L.disk = (() => { const g = G(32);
  for (let y = 9; y <= 14; y++) { const off = 14 - y; R(g, 2 + off, y, 28 - off, 1, 'w'); put(g, 2 + off, y, 'k'); put(g, 29, y, 'k'); }
  R(g, 7, 9, 23, 1, 'k'); R(g, 6, 11, 21, 2, 's'); B(g, 1, 14, 30, 11, 's'); R(g, 2, 15, 28, 1, 'w'); R(g, 2, 15, 1, 8, 'w'); R(g, 3, 23, 27, 1, 'g'); R(g, 29, 16, 1, 7, 'g');
  R(g, 5, 19, 14, 2, 'g'); R(g, 5, 19, 14, 1, 'k'); R(g, 23, 19, 3, 2, 'l'); put(g, 25, 20, 'G'); return g; })();

/* ---------- 24 x 24: the big start-menu items ---------- */
const folder24 = () => { const g = G(24);
  B(g, 0, 3, 10, 5, 'y'); R(g, 1, 4, 8, 1, 'w'); B(g, 0, 6, 23, 16, 'y'); R(g, 1, 6, 8, 1, 'y'); R(g, 1, 7, 21, 1, 'w'); R(g, 1, 7, 1, 14, 'w'); R(g, 2, 20, 20, 1, 'o'); R(g, 21, 8, 1, 13, 'o'); return g; };
const T = {};
T.programs = (() => { const g = folder24(); B(g, 8, 10, 15, 13, 'w'); R(g, 9, 11, 13, 3, 'n'); R(g, 19, 12, 2, 1, 's'); R(g, 10, 16, 9, 1, 'g'); R(g, 10, 18, 7, 1, 'g'); R(g, 10, 20, 8, 1, 'g'); R(g, 23, 11, 1, 12, 'g'); return g; })();
T.documents = (() => { const g = G(24);
  B(g, 0, 5, 10, 4, 'y'); R(g, 1, 6, 8, 1, 'w'); R(g, 0, 8, 23, 1, 'k');
  B(g, 6, 0, 14, 17, 'w'); [3, 5, 7, 9, 11].forEach(y => R(g, 8, y, 10, 1, 'g'));
  B(g, 0, 11, 23, 12, 'y'); R(g, 1, 12, 21, 1, 'w'); R(g, 1, 12, 1, 10, 'w'); R(g, 2, 21, 20, 1, 'o'); R(g, 21, 13, 1, 9, 'o'); R(g, 0, 8, 1, 4, 'k'); R(g, 1, 9, 5, 2, 'y'); R(g, 20, 9, 2, 2, 'y'); R(g, 22, 8, 1, 4, 'k'); return g; })();
T.settings = (() => { const g = folder24(); B(g, 9, 9, 15, 15, 's'); R(g, 10, 10, 13, 1, 'w'); R(g, 10, 10, 1, 12, 'w'); R(g, 11, 22, 12, 1, 'g'); R(g, 22, 11, 1, 12, 'g');
  [12, 16, 20].forEach(x => R(g, x, 12, 1, 9, 'k')); R(g, 11, 14, 3, 2, 'r'); R(g, 15, 18, 3, 2, 'b'); R(g, 19, 15, 3, 2, 'G'); return g; })();
T.find = (() => { const g = G(24);
  B(g, 1, 0, 15, 20, 'w'); [3, 5, 7, 9, 11, 13, 15].forEach(y => R(g, 3, y, 11, 1, 'g'));
  E(g, 13, 12, 6.4, 6.4, 'c', 'k'); E(g, 13, 12, 5.4, 5.4, 'c', 'g'); P(g, [[10, 9], [11, 8], [10, 10], [12, 8]], 'w');
  for (let i = 0; i < 6; i++) { R(g, 17 + i, 16 + i, 2, 2, 'm'); } P(g, [[17, 16], [18, 17]], 'k'); return g; })();
T.help = (() => { const g = G(24);
  B(g, 3, 0, 18, 24, 'n'); R(g, 4, 1, 2, 22, 'u'); R(g, 19, 1, 1, 22, 'w'); R(g, 18, 23, 3, 1, 'k'); R(g, 20, 1, 1, 23, 'k');
  M(g, ['..yyyy..', '.yy..yy.', '.yy..yy.', '.....yy.', '....yy..', '...yy...', '...yy...', '........', '...yy...', '...yy...'], 7, 5); return g; })();
T.run = (() => { const g = G(24);
  B(g, 0, 2, 24, 20, 'w'); R(g, 1, 3, 22, 3, 'n'); B(g, 18, 3, 3, 3, 's'); R(g, 1, 6, 22, 1, 'k'); R(g, 1, 20, 22, 1, 's');
  R(g, 4, 12, 10, 3, 'G'); M(g, ['G.....', 'GG....', 'GGG...', 'GGGG..', 'GGGGG.', 'GGGGGG', 'GGGGG.', 'GGGG..', 'GGG...', 'GG....', 'G.....'], 13, 8); return g; })();
T.shutdown = (() => { const g = G(24);
  B(g, 3, 0, 18, 15, 's'); R(g, 4, 1, 16, 1, 'w'); R(g, 4, 1, 1, 13, 'w'); R(g, 5, 13, 15, 1, 'g'); R(g, 19, 2, 1, 12, 'g'); B(g, 6, 3, 12, 9, 'n');
  E(g, 12, 7, 2.6, 2.6, 'y', null); E(g, 13.2, 6.2, 2.2, 2.2, 'n', null); P(g, [[8, 5], [15, 9], [9, 10]], 'w');
  B(g, 8, 15, 8, 2, 'g'); B(g, 0, 16, 24, 7, 's'); R(g, 1, 17, 22, 1, 'w'); R(g, 2, 21, 21, 1, 'g'); R(g, 13, 19, 8, 1, 'k'); put(g, 3, 19, 'l'); return g; })();

/* ---------- message-box icons (32) ---------- */
const MB = {};
MB.error = (() => { const g = G(32); E(g, 17, 17, 13.5, 13.5, 'g', null); E(g, 15.5, 15.5, 13.5, 13.5, 'r', 'k');
  for (let i = -5; i <= 5; i++) { R(g, 15 + i - 1, 15 + i - 1, 3, 3, 'w'); R(g, 15 + i - 1, 15 - i - 1, 3, 3, 'w'); } return g; })();
MB.info = (() => { const g = G(32); E(g, 16, 13, 14, 12, 'w', 'k'); M(g, ['kwwww', '.kwww', '..kww', '...kw', '....k'], 6, 23); R(g, 7, 23, 4, 1, 'w');
  R(g, 14, 6, 4, 3, 'b'); R(g, 13, 11, 5, 1, 'b'); R(g, 14, 12, 4, 7, 'b'); R(g, 12, 19, 8, 2, 'b'); return g; })();
MB.question = (() => { const g = MB.info.map(r => r.map(c => (c === 'b' ? 'w' : c)));
  M(g, ['.bbbbbb.', 'bbb..bbb', 'bb....bb', '.....bbb', '....bbb.', '...bbb..', '...bb...', '........', '...bb...', '...bb...'], 12, 5); return g; })();
MB.warn = (() => { const g = G(32); for (let y = 2; y < 29; y++) { const half = Math.round((y - 2) * 14 / 26); R(g, 15 - half, y, half * 2 + 2, 1, 'y'); put(g, 15 - half, y, 'k'); put(g, 16 + half, y, 'k'); }
  R(g, 1, 29, 30, 1, 'k'); R(g, 14, 9, 4, 12, 'k'); R(g, 14, 23, 4, 3, 'k'); return g; })();

/* ---------- face, flag and digits for Mines ---------- */
const FACE = {};
const faceBase = () => { const g = G(17); E(g, 8.5, 8.5, 8.4, 8.4, 'y', 'k'); return g; };
FACE.smile = (() => { const g = faceBase(); R(g, 5, 5, 2, 2, 'k'); R(g, 10, 5, 2, 2, 'k'); P(g, [[4, 10], [5, 11], [6, 12], [7, 12], [8, 12], [9, 12], [10, 12], [11, 11], [12, 10]], 'k'); return g; })();
FACE.oh = (() => { const g = faceBase(); R(g, 5, 5, 2, 2, 'k'); R(g, 10, 5, 2, 2, 'k'); B(g, 7, 10, 3, 4, 'y'); P(g, [[7, 10], [9, 10], [7, 13], [9, 13]], 'y'); return g; })();
FACE.dead = (() => { const g = faceBase(); P(g, [[4, 4], [6, 4], [5, 5], [4, 6], [6, 6], [10, 4], [12, 4], [11, 5], [10, 6], [12, 6]], 'k'); P(g, [[4, 12], [5, 11], [6, 10], [7, 10], [8, 10], [9, 10], [10, 10], [11, 11], [12, 12]], 'k'); return g; })();
FACE.cool = (() => { const g = faceBase(); R(g, 3, 5, 11, 1, 'k'); R(g, 4, 6, 4, 2, 'k'); R(g, 9, 6, 4, 2, 'k'); P(g, [[2, 4], [14, 4]], 'k'); P(g, [[5, 11], [6, 12], [7, 12], [8, 12], [9, 12], [10, 12], [11, 11]], 'k'); return g; })();
const FLAG = (() => { const g = G(16); R(g, 5, 3, 4, 1, 'r'); R(g, 4, 4, 5, 1, 'r'); R(g, 3, 5, 6, 1, 'r'); R(g, 4, 6, 5, 1, 'r'); R(g, 5, 7, 4, 1, 'r'); R(g, 8, 8, 1, 3, 'k'); R(g, 6, 11, 5, 1, 'k'); R(g, 4, 12, 9, 2, 'k'); return g; })();
const MINE = (() => { const g = G(16); E(g, 8, 8, 3.6, 3.6, 'k', null); R(g, 7.5, 2, 1, 13, 'k'); R(g, 7, 2, 2, 12, 'k'); R(g, 2, 7, 12, 2, 'k'); P(g, [[4, 4], [11, 4], [4, 11], [11, 11]], 'k'); R(g, 6, 6, 2, 2, 'w'); return g; })();
const SEG = { a: [[2, 1, 9, 1], [3, 2, 7, 1]], b: [[11, 2, 1, 8], [10, 3, 1, 6]], c: [[11, 12, 1, 8], [10, 13, 1, 6]], d: [[3, 20, 7, 1], [2, 21, 9, 1]],
  e: [[1, 12, 1, 8], [2, 13, 1, 6]], f: [[1, 2, 1, 8], [2, 3, 1, 6]], g: [[3, 10, 7, 1], [2, 11, 9, 1], [3, 12, 7, 0]] };
const DIG = ['abcdef', 'bc', 'abged', 'abgcd', 'fgbc', 'afgcd', 'afgedc', 'abc', 'abcdefg', 'abcdfg'];
function led(n) {
  const s = n < 0 ? '-' + String(Math.min(99, -n)).padStart(2, '0') : String(Math.min(999, n)).padStart(3, '0');
  let out = '';
  [...s].forEach((ch, i) => {
    const lit = ch === '-' ? 'g' : DIG[+ch] || '';
    Object.entries(SEG).forEach(([k, rects]) => rects.forEach(([x, y, w, hh]) => { if (hh) out += `<rect x="${x + i * 13}" y="${y}" width="${w}" height="${hh}" fill="${lit.includes(k) ? '#ff0000' : '#3c0000'}"/>`; }));
  });
  return `<svg viewBox="0 0 39 23" width="39" height="23" shape-rendering="crispEdges" aria-hidden="true"><rect width="39" height="23" fill="#000"/>${out}</svg>`;
}

/* ---------- the art each key renders ---------- */
const ART = {
  computer: dual(L.computer, S.computer), network: dual(L.network, S.network), mail: dual(L.mail, S.mail), trash: dual(L.trash, S.trash),
  browser: dual(L.browser, S.browser), folder: dual(L.folder, S.folder), doc: dual(L.doc, S.doc), pic: dual(L.pic, S.pic), disk: dual(L.disk, S.disk),
  notepad: one(S.notepad), calc: one(S.calc), paint: one(S.paint), files: one(S.files), mines: one(S.mines), terminal: one(S.terminal), settings: one(S.settings),
  clock: one(S.clock), about: one(S.mark), help: one(S.help), run: one(S.run), find: one(S.find), printer: one(S.printer), music: one(S.music), camera: one(S.camera),
  photos: one(S.photos), calendar: one(S.calendar), weather: one(S.weather), maps: one(S.maps), messages: one(S.messages), phone: one(S.phone), user: one(S.user), power: one(S.power),
};
const XTRA = { briefcase: dual(L.briefcase, S.briefcase), group: one(S.group), speaker: one(S.speaker), mark: one(S.mark),
  shut32: one(swap(L.computer, { t: 'n', c: 'u' })), run32: one(S.run), error: one(MB.error), info: one(MB.info), question: one(MB.question), warn: one(MB.warn) };
{
  const over = (base, small, x, y) => { const g = base.map(r => r.slice()); small.forEach((r, j) => r.forEach((c, i) => { if (c !== '.') put(g, i + x, j + y, c); })); return g; };
  const floppy = L.disk.map(r => r.slice()); R(floppy, 5, 19, 14, 2, 's'); R(floppy, 14, 18, 10, 1, 'g'); R(floppy, 14, 19, 10, 1, 'k'); R(floppy, 14, 20, 10, 1, 'w'); R(floppy, 21, 21, 3, 1, 'g');
  const cd = L.disk.map(r => r.slice()); R(cd, 5, 19, 14, 2, 's'); R(cd, 5, 18, 20, 1, 'g'); R(cd, 5, 19, 20, 1, 'k'); R(cd, 5, 20, 20, 1, 'w'); E(cd, 26.5, 7, 5, 5, 'd', 'g'); E(cd, 26.5, 7, 1.4, 1.4, '.', null);
  XTRA.floppy = dual(floppy, S.disk); XTRA.cdrom = dual(cd, S.disk);
  XTRA.cpanel = dual(over(L.folder, S.settings, 14, 13), S.settings);
  XTRA.printers = dual(over(L.folder, S.printer, 14, 13), S.printer);
  XTRA.dialup = dual(over(L.folder, S.phone, 14, 13), S.phone);
}
const SM = Object.fromEntries(Object.entries(T).map(([k, g]) => [k, one(g)]));
const FACES = Object.fromEntries(Object.entries(FACE).map(([k, g]) => [k, one(g)]));

/* The icon table is shared by every era. While this era is on screen its keys answer with the art above;
   in any other era they answer exactly as before. */
function installIcons(I) {
  Object.keys(ART).forEach(k => {
    const d = Object.getOwnPropertyDescriptor(I, k);
    if (d && d.get && d.get.w95) return;
    let val = d ? d.value : undefined; let prevGet = d && d.get ? d.get : null;
    const get = function () { return on() ? ART[k] : prevGet ? prevGet.call(I) : val; };
    get.w95 = true;
    Object.defineProperty(I, k, { get, set(v) { val = v; prevGet = null; }, configurable: true, enumerable: true });
  });
}
/* ---------- small glyphs for the stylesheet (window buttons, arrows, checks, scroll buttons) ---------- */
const rows = r => r.map(s => [...s]);
const img = g => 'url("data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${g[0].length}" height="${g.length}" viewBox="0 0 ${g[0].length} ${g.length}" shape-rendering="crispEdges">${body(g)}</svg>`) + '")';
const blank = (w, hh, c = '.') => Array.from({ length: hh }, () => Array(w).fill(c));
const stamp = (g, src, dx, dy, map) => src.forEach((r, y) => r.forEach((c, x) => { if (c !== '.' && g[y + dy] && x + dx < g[0].length) g[y + dy][x + dx] = map ? map[c] || c : c; }));
// EDGE_RAISED as drawn by the classic shell: outer light-grey/black, inner white/dark-grey
const bevel = (w, hh, flat) => {
  const g = blank(w, hh, 's');
  if (flat) { for (let x = 0; x < w; x++) { g[0][x] = 'g'; g[hh - 1][x] = 'g'; } for (let y = 0; y < hh; y++) { g[y][0] = 'g'; g[y][w - 1] = 'g'; } return g; }
  for (let x = 0; x < w; x++) { g[0][x] = 'd'; g[hh - 1][x] = 'k'; g[1][x] = 'w'; g[hh - 2][x] = 'g'; }
  for (let y = 0; y < hh; y++) { g[y][0] = 'd'; g[y][w - 1] = 'k'; if (y && y < hh - 1) { g[y][1] = 'w'; g[y][w - 2] = 'g'; } }
  g[hh - 1][0] = 'k'; g[0][w - 1] = 'k'; g[hh - 2][1] = 'g'; g[1][w - 2] = 'g'; g[hh - 2][0] = 'd'; g[0][w - 2] = 'd';
  return g;
};
const GL = {
  min: rows(['................', '................', '................', '................', '................', '................', '................', '................', '................',
    '....kkkkkk......', '....kkkkkk......', '................', '................', '................']),
  max: rows(['................', '................', '...kkkkkkkkk....', '...kkkkkkkkk....', '...k.......k....', '...k.......k....', '...k.......k....', '...k.......k....',
    '...k.......k....', '...k.......k....', '...kkkkkkkkk....', '................', '................', '................']),
  res: rows(['................', '.....kkkkkk.....', '.....kkkkkk.....', '.....k....k.....', '...kkkkkk.k.....', '...kkkkkk.k.....', '...k....kkk.....', '...k....k.......',
    '...k....k.......', '...kkkkkk.......', '................', '................', '................', '................']),
  close: rows(['................', '................', '................', '....kk....kk....', '.....kk..kk.....', '......kkkk......', '.......kk.......', '......kkkk......',
    '.....kk..kk.....', '....kk....kk....', '................', '................', '................', '................']),
  help: rows(['................', '................', '......kkkk......', '.....kk..kk.....', '.........kk.....', '........kk......', '.......kk.......', '.......kk.......',
    '................', '.......kk.......', '.......kk.......', '................', '................', '................']),
  right: rows(['k...', 'kk..', 'kkk.', 'kkkk', 'kkk.', 'kk..', 'k...']),
  down: rows(['kkkkkkk', '.kkkkk.', '..kkk..', '...k...']),
  check: rows(['......k', '.....kk', 'k...kkk', 'kk.kkk.', 'kkkkk..', '.kkk...', '..k....']),
  dot: rows(['.kkkk.', 'kkkkkk', 'kkkkkk', 'kkkkkk', 'kkkkkk', '.kkkk.']),
  radio: rows(['....gggg....', '..ggkkkkgg..', '.gkkwwwwkkw.', '.gkwwwwwwdw.', 'gkwwwwwwwwdw', 'gkwwwwwwwwdw', 'gkwwwwwwwwdw', 'gkwwwwwwwwdw', '.gkwwwwwwdw.', '.gddwwwwddw.', '..wwddddww..', '....wwww....']),
  spinUp: rows(['..k..', '.kkk.', 'kkkkk']),
};
GL.up = GL.down.slice().reverse(); GL.left = GL.right.map(r => r.slice().reverse());
GL.radioOn = GL.radio.map(r => r.slice()); stamp(GL.radioOn, rows(['.kk.', 'kkkk', 'kkkk', '.kk.']), 4, 4);
GL.maxOff = blank(16, 14); stamp(GL.maxOff, GL.max, 1, 1, { k: 'w' }); stamp(GL.maxOff, GL.max, 0, 0, { k: 'g' });
GL.spinDown = GL.spinUp.slice().reverse();
const scrollBtn = (arrow, x, y, down) => { const g = bevel(16, 16, down); stamp(g, arrow, x + (down ? 1 : 0), y + (down ? 1 : 0)); return g; };
const dropBtn = down => { const g = bevel(16, 17, down); stamp(g, GL.down, 4 + (down ? 1 : 0), 6 + (down ? 1 : 0)); return g; };
const VARS = {
  mark: one(S.mark), speaker: one(S.speaker), flag: one(FLAG), mine: one(MINE),
  'g-min': GL.min, 'g-max': GL.max, 'g-res': GL.res, 'g-close': GL.close, 'g-help': GL.help, 'g-maxoff': GL.maxOff,
  'g-right': GL.right, 'g-down': GL.down, 'g-check': GL.check, 'g-dot': GL.dot, 'g-radio': GL.radio, 'g-radio-on': GL.radioOn,
  'g-spinup': GL.spinUp, 'g-spindown': GL.spinDown,
  'sb-up': scrollBtn(GL.up, 4, 6), 'sb-down': scrollBtn(GL.down, 4, 6), 'sb-left': scrollBtn(GL.left, 5, 4), 'sb-right': scrollBtn(GL.right, 6, 4),
  'sb-up-on': scrollBtn(GL.up, 4, 6, true), 'sb-down-on': scrollBtn(GL.down, 4, 6, true), 'sb-left-on': scrollBtn(GL.left, 5, 4, true), 'sb-right-on': scrollBtn(GL.right, 6, 4, true),
  drop: dropBtn(), 'drop-on': dropBtn(true),
  grip: rows(['..........wg', '.........wgg', '........wgg.', '.......wgg.w', '......wgg.wg', '.....wgg.wgg', '....wgg.wgg.', '...wgg.wgg.w', '..wgg.wgg.wg', '.wgg.wgg.wgg', 'wgg.wgg.wgg.', 'gg.wgg.wgg..']),
};
Object.entries(FACE).forEach(([k, g]) => { VARS['face-' + k] = one(g); });
Object.entries(VARS).forEach(([k, v]) => document.documentElement.style.setProperty('--w95-' + k, typeof v === 'string' ? uri(v) : img(v)));

/* =====================================================================
   HELPERS
   ===================================================================== */
// "&File" -> F underlined. \u2060 = radio bullet, \u200b = bold default item.
const amp = s => s.replace(/^[\u2060\u200b]/, '');
function labelHTML(el, text) {
  el.textContent = '';
  const i = text.indexOf('&');
  if (i < 0) { el.textContent = text; return; }
  el.append(text.slice(0, i), h('u', {}, text[i + 1]), text.slice(i + 2));
}
function fixMenu(m) {
  $$('.menu-item', m).forEach(b => {
    const lab = $('.mi-label', b); if (!lab) return;
    let t = lab.textContent;
    if (t[0] === '\u2060') { b.classList.add('radio'); t = t.slice(1); }
    if (t[0] === '\u200b') { b.classList.add('default'); t = t.slice(1); }
    if (t.includes('&')) labelHTML(lab, t); else if (t !== lab.textContent) lab.textContent = t;
  });
}
const openMenu = (items, x, y, opts = {}) => A.Menu.open(items, x, y, opts);
const fmtClock = d => `${d.getHours() % 12 || 12}:${String(d.getMinutes()).padStart(2, '0')} ${d.getHours() < 12 ? 'AM' : 'PM'}`;
const fmtDate = d => `${d.getMonth() + 1}/${d.getDate()}/${d.getFullYear()}`;
const closeWin = el => { const b = $('.wbtn.close', el); if (b) b.click(); };
const winOf = el => [...A.Desk.wins.values()].find(w => w.el === el);
function bytes(n) { return n < 1024 ? n + ' bytes' : (n / 1024).toFixed(n < 10240 ? 1 : 0) + 'KB'; }

/* ---------- classic dialogs ---------- */
let dlgZ = 2600;
function dialog(title, content, buttons, opts = {}) {
  const d = h('section', { class: 'w95-dlg ' + (opts.cls || ''), role: 'dialog', 'aria-label': amp(title), tabindex: '-1', style: { zIndex: ++dlgZ } });
  let closed = false;
  const close = v => { if (closed) return; closed = true; d.remove(); if (opts.dim) opts.dim.remove(); if (opts.onClose) opts.onClose(v); };
  const bar = h('header', { class: 'titlebar' }, opts.icon ? h('span', { class: 'w95-tic', html: opts.icon }) : null, h('span', { class: 'title' }, title),
    h('div', { class: 'wbtns' }, opts.help ? h('button', { class: 'wbtn w95-help', type: 'button', 'aria-label': 'Help', html: '<i></i>', onclick: () => A.Desk.open('about') }) : null,
      h('button', { class: 'wbtn close', type: 'button', 'aria-label': 'Close', html: '<i></i>', onclick: () => close(null) })));
  const btns = h('div', { class: 'w95-btns' }, (buttons || []).map(b => {
    const el = h('button', { class: 'w95-btn' + (b.def ? ' def' : ''), type: 'button', disabled: b.disabled || null });
    labelHTML(el, b.label);
    el.onclick = () => { if (b.act && b.act() === false) return; close(b.label); };
    return el;
  }));
  d.append(bar, h('div', { class: 'w95-dlg-body' }, content), buttons ? btns : null);
  $('#desktop').append(d);
  const r = d.getBoundingClientRect(), H = innerHeight - 28;
  d.style.left = Math.max(0, Math.round((innerWidth - r.width) / 2)) + 'px';
  d.style.top = Math.max(0, Math.round((H - r.height) / 2)) + 'px';
  bar.addEventListener('pointerdown', e => {
    if (e.target.closest('.wbtn') || e.button > 0) return;
    const sx = e.clientX - d.offsetLeft, sy = e.clientY - d.offsetTop; bar.setPointerCapture(e.pointerId);
    const mv = ev => { d.style.left = Math.max(-d.offsetWidth + 40, Math.min(innerWidth - 40, ev.clientX - sx)) + 'px'; d.style.top = Math.max(0, Math.min(innerHeight - 50, ev.clientY - sy)) + 'px'; };
    const up = () => { bar.removeEventListener('pointermove', mv); bar.removeEventListener('pointerup', up); };
    bar.addEventListener('pointermove', mv); bar.addEventListener('pointerup', up);
  });
  d.addEventListener('keydown', e => {
    if (e.key === 'Escape') { e.stopPropagation(); close(null); }
    else if (e.key === 'Enter' && !e.target.matches('textarea, button')) { const def = $('.w95-btn.def', d); if (def) { e.preventDefault(); def.click(); } }
  });
  setTimeout(() => { const f = opts.focus || $('.w95-btn.def', d) || d; f.focus(); }, 0);
  return { el: d, close };
}
function msgbox(title, text, icon = 'info', buttons = [{ label: 'OK', def: true }], cls = '') {
  try { window.ErrorOSSfx && window.ErrorOSSfx.play(icon === 'error' ? 'chord' : icon === 'question' || icon === 'warn' ? 'exclaim' : 'ding'); } catch { /* sound is optional */ }
  return dialog(title, h('div', { class: 'w95-msg' }, h('span', { class: 'w95-bigic', html: XTRA[icon] || '' }), h('p', {}, text)), buttons, { cls: 'w95-msgbox ' + cls });
}

/* =====================================================================
   START MENU
   ===================================================================== */
const appItem = (id, label) => ({ label: label || A.APPS[id].name, icon: id, act: () => A.Desk.open(id) });
const byLabel = (a, b) => a.label.localeCompare(b.label);
const progMenu = () => {
  const have = id => !!A.APPS[id];
  return [
    { label: 'Accessories', icon: XTRA.group, sub: () => [
      { label: 'Games', icon: XTRA.group, sub: () => [appItem('mines')] },
      { label: 'Multimedia', icon: XTRA.group, sub: () => ['camera', 'music', 'photos'].filter(have).map(id => appItem(id)) },
      ...['calc', 'clock', 'notepad', 'paint', 'phone'].filter(have).map(id => appItem(id)).sort(byLabel)] },
    { label: 'StartUp', icon: XTRA.group, sub: () => [{ label: '(Empty)', disabled: true }] },
    ...[['calendar'], ['files'], ['mail'], ['maps'], ['messages'], ['terminal'], ['browser', 'The Internet'], ['weather'], ['settings']].filter(([id]) => have(id)).map(([id, l]) => appItem(id, l)).sort(byLabel),
  ];
};
const docsMenu = () => {
  const f = A.FS.all(), names = Object.keys(f).slice(0, 15);
  return names.length ? names.map(n => ({ label: n, icon: f[n].type === 'image' ? 'pic' : 'doc', act: () => A.Desk.open(f[n].type === 'image' ? 'paint' : 'notepad', n) })) : [{ label: '(Empty)', disabled: true }];
};
const setMenu = () => [{ label: '&Control Panel', icon: 'settings', act: () => A.Desk.open('settings') }, { label: '&Printers', icon: 'printer', act: () => A.Desk.open('settings') },
  { label: '&Taskbar...', icon: XTRA.mark, act: taskbarProps }, { sep: true }, { label: 'Change &Era...', icon: 'about', act: () => A.showPicker() }];
const findMenu = () => [{ label: '&Files or Folders...', icon: 'find', act: () => A.Desk.open('files') }, { label: '&Computer...', icon: 'computer', act: () => A.Desk.open('computer') },
  { label: 'On the &Internet...', icon: 'browser', act: () => A.Desk.open('browser') }];
const PLACES = [
  ['programs', '&Programs', progMenu], ['documents', '&Documents', docsMenu], ['settings', '&Settings', setMenu], ['find', '&Find', findMenu],
  ['help', '&Help', () => A.Desk.open('about')], ['run', '&Run...', () => runDialog()], ['sep'], ['shutdown', 'Sh&ut Down...', () => shutDownDialog()],
];
function dressStart() {
  const m = $('#start-menu'), list = $('#sm-places', m);
  if (!list || list.dataset.w95) return;
  list.dataset.w95 = '1';
  const btns = PLACES.map(([k, label, fn]) => {
    if (k === 'sep') return h('div', { class: 'sm-sep', role: 'separator' });
    const sub = ['programs', 'documents', 'settings', 'find'].includes(k);
    const b = h('button', { class: 'sm-place' + (sub ? ' has-sub' : ''), type: 'button', 'data-place': k, 'data-menu-host': '', html: `<span class="sm-ic">${SM[k]}</span>` }, h('span', { class: 'sm-name' }));
    labelHTML($('.sm-name', b), label);
    if (sub) b.append(h('span', { class: 'sm-arrow' }));
    const openSub = () => {
      if (b.classList.contains('menu-open')) return;
      $$('.sm-place.menu-open', m).forEach(o => o.classList.remove('menu-open'));
      const r = b.getBoundingClientRect();
      openMenu(fn, r.right + 1, r.top - 3, { cls: 'cascade', from: b });
    };
    let t;
    b.addEventListener('pointerenter', e => {
      clearTimeout(t);
      if (sub) { if (e.pointerType === 'mouse') t = setTimeout(openSub, 280); }
      else { A.Menu.closeAll(); $$('.sm-place.menu-open', m).forEach(o => o.classList.remove('menu-open')); }
    });
    b.addEventListener('pointerleave', () => clearTimeout(t));
    b.addEventListener('click', e => { e.stopPropagation(); if (sub) { clearTimeout(t); openSub(); } else { A.Menu.closeAll(); A.Desk.menu(false); fn(); } });
    return b;
  });
  list.replaceChildren(...btns);
}
const startObserver = new MutationObserver(recs => {
  if (!on()) return;
  const m = $('#start-menu');
  if (recs.some(r => r.type === 'childList')) dressStart();
  if (recs.some(r => r.type === 'attributes')) {
    if (m.hidden) { if ($('.menu-list.cascade')) A.Menu.closeAll(); return; }
    if (m.dataset.view === 'all') { const p = $('.sm-place[data-place="programs"]', m); if (p && !p.classList.contains('menu-open')) { const r = p.getBoundingClientRect(); openMenu(progMenu, r.right + 1, r.top - 3, { cls: 'cascade', from: p }); } }
  }
});

/* =====================================================================
   TASKBAR, TRAY, VOLUME, DATE/TIME
   ===================================================================== */
function dressTray() {
  const vol = $('#tray .ti-vol'); if (vol) vol.innerHTML = XTRA.speaker;
  const ti = $('#tray-icons'); if (ti) { ti.title = 'Volume'; ti.setAttribute('aria-label', 'Volume'); }
  const clk = $('#clock');
  if (clk) {
    if (!$('.w95-clk', clk)) clk.append(h('span', { class: 'w95-clk' }));
    $('.w95-clk', clk).textContent = fmtClock(new Date());
    clk.ondblclick = e => { e.stopPropagation(); A.Desk.toggleFly('#cal-panel', clk); };
  }
}
function dressQS() {
  const p = $('#qs-panel'); if (!p || $('.w95-vol-h', p)) return;
  const mute = h('input', { type: 'checkbox', checked: A.store.get('w95mute', false) || null, onchange: e => { A.store.set('w95mute', e.target.checked); document.body.classList.toggle('muted', e.target.checked); } });
  const lab = h('label', { class: 'w95-check w95-mute' }, mute, h('span', {}));
  labelHTML($('span', lab), '&Mute');
  p.prepend(h('b', { class: 'w95-vol-h' }, 'Volume'));
  p.append(lab);
  document.body.classList.toggle('muted', !!A.store.get('w95mute', false));
}
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
function dressCal() {
  const p = $('#cal-panel'); if (!p || $('.w95-dt', p)) return;
  const card = $('.cal-card', p); if (!card) return;
  const grid = $('.cal-grid', card), analog = $('.cal-analog', card), big = $('.cal-big', card), head = $('.cal-head', card);
  const [prev, next] = $$('.cal-nav button', card);
  const now = new Date(); let cy = now.getFullYear(), cm = now.getMonth(), pickDay = now.getDate();
  const month = h('select', { class: 'w95-select', 'aria-label': 'Month' }, MONTHS.map((n, i) => h('option', { value: i }, n)));
  const year = h('input', { class: 'w95-field w95-year', value: cy, readonly: '', 'aria-label': 'Year' });
  const go = (y, mo) => { let diff = (y * 12 + mo) - (cy * 12 + cm); while (diff > 0) { next.click(); diff--; } while (diff < 0) { prev.click(); diff++; } cy = y; cm = mo; month.value = mo; year.value = y; mark(); };
  const mark = () => {
    const days = $$('.cal-d:not(.other)', grid); if (!days.length) return;
    days.forEach(d => d.classList.remove('today', 'w95-pick'));
    const d = days[Math.min(pickDay, days.length) - 1]; if (d) d.classList.add('w95-pick');
  };
  month.value = cm; month.onchange = () => go(cy, +month.value);
  const spin = (fn) => h('span', { class: 'w95-spin' }, h('button', { type: 'button', 'aria-label': 'Up', onclick: () => fn(1) }), h('button', { type: 'button', 'aria-label': 'Down', onclick: () => fn(-1) }));
  grid.addEventListener('click', e => { const d = e.target.closest('.cal-d'); if (!d) return; e.stopPropagation(); if (d.classList.contains('other')) return; pickDay = +d.textContent; mark(); }, true);
  new MutationObserver(() => mark()).observe(grid, { childList: true });
  const tz = (() => { try { return Intl.DateTimeFormat().resolvedOptions().timeZone || 'Local time'; } catch { return 'Local time'; } })();
  const off = -new Date().getTimezoneOffset(), oz = `GMT${off < 0 ? '-' : '+'}${String(Math.floor(Math.abs(off) / 60)).padStart(2, '0')}:${String(Math.abs(off) % 60).padStart(2, '0')}`;
  const page1 = h('div', { class: 'w95-tabpage w95-dt-page' },
    h('fieldset', { class: 'w95-group w95-dt-date' }, h('legend', {}, h('u', {}, 'D'), 'ate'), h('div', { class: 'w95-dt-row' }, month, h('span', { class: 'w95-spinbox' }, year, spin(n => go(cy + n, cm)))), grid),
    h('fieldset', { class: 'w95-group w95-dt-time' }, h('legend', {}, h('u', {}, 'T'), 'ime'), analog, h('span', { class: 'w95-spinbox w95-dt-tf' }, h('span', { class: 'w95-field' }, big), spin(() => {}))),
    h('p', { class: 'w95-dt-tz' }, `Current time zone:  ${tz.replace(/_/g, ' ')}`));
  const page2 = h('div', { class: 'w95-tabpage w95-dt-page2', hidden: '' },
    h('span', { class: 'w95-combo w95-tzsel' }, h('span', { class: 'w95-field' }, `(${oz}) ${tz.replace(/_/g, ' ')}`), h('span', { class: 'w95-drop' })),
    h('div', { class: 'w95-world', 'aria-hidden': 'true' }),
    h('label', { class: 'w95-check' }, h('input', { type: 'checkbox', checked: '' }), h('span', {}, 'Automatically adjust clock for daylight saving changes')));
  const tabs = h('div', { class: 'w95-tabs', role: 'tablist' }, ['Date & Time', 'Time Zone'].map((n, i) => h('button', { class: 'w95-tab' + (i ? '' : ' on'), type: 'button', role: 'tab',
    onclick: e => { $$('.w95-tab', tabs).forEach(t => t.classList.toggle('on', t === e.currentTarget)); page1.hidden = !!i; page2.hidden = !i; } }, n)));
  const close = () => A.Desk.closeFlyouts();
  const title = h('header', { class: 'titlebar' }, h('span', { class: 'title' }, 'Date/Time Properties'), h('div', { class: 'wbtns' },
    h('button', { class: 'wbtn w95-help', type: 'button', 'aria-label': 'Help', html: '<i></i>', onclick: () => { close(); A.Desk.open('calendar'); } }),
    h('button', { class: 'wbtn close', type: 'button', 'aria-label': 'Close', html: '<i></i>', onclick: close })));
  const btns = h('div', { class: 'w95-btns' }, h('button', { class: 'w95-btn def', type: 'button', onclick: close }, 'OK'), h('button', { class: 'w95-btn', type: 'button', onclick: close }, 'Cancel'), h('button', { class: 'w95-btn', type: 'button', disabled: '' }, 'Apply'));
  head.hidden = true;
  const keep = h('div', { hidden: '' }, head, $('.cal-long', card)); // the shared clock tick still writes here
  card.replaceChildren(title, h('div', { class: 'w95-dt' }, tabs, page1, page2, keep), btns);
  mark();
}

/* =====================================================================
   SHUT DOWN, RUN, TASKBAR PROPERTIES
   ===================================================================== */
function powerOff() {
  const go = () => { A.Menu.closeAll(); A.Desk.menu(false); A.Desk.closeFlyouts(); A.Desk.closeAll(); $$('.w95-dlg, .w95-dim').forEach(x => x.remove()); $('#desktop').hidden = true; $('#shutdown').hidden = false; };
  if (A.reduced()) return go();
  const wait = h('div', { class: 'w95-wait' }, h('img', { src: 'eras/1995-logo.svg', alt: 'ErrorOS 95' }), h('p', {}, 'Please wait while your computer shuts down.'));
  document.body.append(wait);
  setTimeout(() => { wait.remove(); if (on()) go(); }, 1300);
}
function shutDownDialog() {
  A.Menu.closeAll(); A.Desk.menu(false); A.Desk.closeFlyouts();
  if ($('.w95-shutdown')) return;
  const dim = h('div', { class: 'w95-dim' }); $('#desktop').append(dim);
  const opts = [['shut', '&Shut down the computer?'], ['restart', '&Restart the computer?'], ['era', 'Restart the computer in another &era?'], ['user', '&Close all programs and log on as a different user?']];
  const radios = opts.map(([v, l], i) => { const r = h('label', { class: 'w95-radio' }, h('input', { type: 'radio', name: 'w95sd', value: v, checked: i === 0 || null }), h('span', {})); labelHTML($('span', r), l); return r; });
  const body = h('div', { class: 'w95-msg' }, h('span', { class: 'w95-bigic', html: XTRA.shut32 }), h('div', {}, h('p', {}, 'Are you sure you want to:'), h('div', { class: 'w95-radios' }, radios)));
  const d = dialog('Shut Down ErrorOS', body, [
    { label: '&Yes', def: true, act: () => {
      const v = ($('input[name="w95sd"]:checked', d.el) || {}).value;
      setTimeout(() => {
        if (v === 'shut') powerOff();
        else if (v === 'era') A.showPicker();
        else { A.Desk.closeAll(); A.start('1995'); }
      }, 0);
    } },
    { label: '&No' }, { label: '&Help', act: () => { A.Desk.open('about'); } }], { cls: 'w95-shutdown', dim });
}
const RUN_ALIAS = { calc: 'calc', calculator: 'calc', notepad: 'notepad', edit: 'notepad', write: 'notepad', paint: 'paint', pbrush: 'paint', mspaint: 'paint', mines: 'mines', winmine: 'mines',
  minesweeper: 'mines', command: 'terminal', cmd: 'terminal', terminal: 'terminal', explorer: 'files', files: 'files', control: 'settings', settings: 'settings', clock: 'clock',
  mail: 'mail', inbox: 'mail', exchng32: 'mail', browser: 'browser', iexplore: 'browser', internet: 'browser', about: 'about', winver: 'about', help: 'about', dialer: 'phone', phone: 'phone' };
function runCmd(text) {
  const t = text.trim(); if (!t) return false;
  const hist = [t, ...A.store.get('w95run', []).filter(x => x !== t)].slice(0, 10); A.store.set('w95run', hist);
  const key = t.toLowerCase().replace(/^c:\\(windows\\)?/, '').replace(/\.(exe|com)$/, '');
  const id = RUN_ALIAS[key] || Object.keys(A.APPS).find(k => k === key || A.APPS[k].name.toLowerCase() === key);
  if (id) { A.Desk.open(id); return true; }
  const files = A.FS.all();
  const fname = Object.keys(files).find(n => n.toLowerCase() === t.toLowerCase());
  if (fname) { A.Desk.open(files[fname].type === 'image' ? 'paint' : 'notepad', fname); return true; }
  if (/^https?:\/\//i.test(t) || /^www\./i.test(t) || /^[\w-]+(\.[\w-]+)+(\/\S*)?$/.test(t)) {
    const w = A.Desk.open('browser'); const f = w && $('form', w.el);
    if (f) { $('input', f).value = t; f.requestSubmit ? f.requestSubmit() : f.dispatchEvent(new Event('submit', { cancelable: true })); }
    return true;
  }
  msgbox(t, `Cannot find the file '${t}' (or one of its components). Make sure the path and filename are correct and that all required libraries are available.`, 'error');
  return false;
}
function runDialog() {
  A.Menu.closeAll(); A.Desk.menu(false);
  const old = $('.w95-run-dlg'); if (old) { old.focus(); return; }
  const hist = A.store.get('w95run', []);
  const input = h('input', { class: 'w95-field', type: 'text', value: hist[0] || '', 'aria-label': 'Open', autocomplete: 'off', spellcheck: 'false', autocapitalize: 'off' });
  const combo = h('span', { class: 'w95-combo' }, input);
  combo.append(h('button', { class: 'w95-drop', type: 'button', 'aria-label': 'Recent commands', 'data-menu-host': '', onclick: () => {
    const r = combo.getBoundingClientRect();
    openMenu(hist.length ? hist.map(x => ({ label: x, act: () => { input.value = x; input.focus(); } })) : [{ label: '(empty)', disabled: true }], r.left, r.bottom, { cls: 'w95-list' });
  } }));
  const lab = h('span', {}); labelHTML(lab, '&Open:');
  const body = h('div', { class: 'w95-run' }, h('div', { class: 'w95-msg' }, h('span', { class: 'w95-bigic', html: XTRA.run32 }), h('p', {}, 'Type the name of a program, folder, or document, and ErrorOS will open it for you.')),
    h('label', { class: 'w95-run-row' }, lab, combo));
  dialog('Run', body, [{ label: 'OK', def: true, act: () => runCmd(input.value) }, { label: 'Cancel' }, { label: '&Browse...', act: () => { A.Desk.open('files'); } }], { focus: input, cls: 'w95-run-dlg' });
  setTimeout(() => input.select(), 10);
}
function taskbarProps() {
  const chk = (l, c) => { const x = h('label', { class: 'w95-check' }, h('input', { type: 'checkbox', checked: c || null }), h('span', {})); labelHTML($('span', x), l); return x; };
  const body = h('div', { class: 'w95-tbprops' }, h('div', { class: 'w95-tabs' }, h('button', { class: 'w95-tab on', type: 'button' }, 'Taskbar Options'), h('button', { class: 'w95-tab', type: 'button' }, 'Start Menu Programs')),
    h('div', { class: 'w95-tabpage' }, h('div', { class: 'w95-tbprev', 'aria-hidden': 'true' }, h('span', { class: 'w95-tbprev-bar' }, h('span', { class: 'w95-tbprev-start' }, 'Start'), h('span', { class: 'w95-tbprev-clock' }, fmtClock(new Date())))),
      chk('&Always on top', true), chk('A&uto hide', false), chk('Show &small icons in Start menu', false), chk('Show &Clock', true)));
  dialog('Taskbar Properties', body, [{ label: 'OK', def: true }, { label: 'Cancel' }, { label: '&Apply', disabled: true }], { help: true, cls: 'w95-tbp' });
}

/* =====================================================================
   WINDOWS: menus per app, status bars, app interiors
   ===================================================================== */
function menuBar(el, menus) {
  const nav = $('.w-menu', el); if (!nav) return;
  const btns = menus.map(([label, fn]) => {
    const b = h('button', { class: 'w-menu-item', type: 'button', 'data-menu-host': '' });
    labelHTML(b, label);
    const show = () => { $$('.w-menu-item', nav).forEach(o => o.classList.remove('menu-open')); const r = b.getBoundingClientRect(); openMenu(fn, r.left, r.bottom, { from: b, cls: 'win-menu' }); };
    b.addEventListener('click', e => { e.stopPropagation(); if (b.classList.contains('menu-open')) A.Menu.closeAll(); else show(); });
    b.addEventListener('pointerenter', () => { if ($('.w-menu-item.menu-open', nav) && !b.classList.contains('menu-open')) show(); });
    return b;
  });
  nav.replaceChildren(...btns);
}
const editItems = target => {
  const ex = c => () => { const t = target(); if (t) t.focus(); document.execCommand(c); };
  const paste = () => { const t = target(); if (!t) return; t.focus(); if (navigator.clipboard && navigator.clipboard.readText) navigator.clipboard.readText().then(x => document.execCommand('insertText', false, x)).catch(() => {}); };
  return [{ label: '&Undo', key: 'Ctrl+Z', act: ex('undo') }, { sep: true }, { label: 'Cu&t', key: 'Ctrl+X', act: ex('cut') }, { label: '&Copy', key: 'Ctrl+C', act: ex('copy') },
    { label: '&Paste', key: 'Ctrl+V', act: paste }, { label: 'De&lete', key: 'Del', act: ex('delete') }];
};
const helpItems = name => [{ label: '&Help Topics', act: () => A.Desk.open('about') }, { sep: true }, { label: `&About ${name}`, act: () => A.Desk.open('about') }];
function sysItems(el) {
  const w = winOf(el); const max = el.classList.contains('maximized');
  return [{ label: '&Restore', disabled: !max && !(w && w.min), act: () => (w && w.min ? A.Desk.restore(w.id) : A.Desk.toggleMax(w.id)) },
    { label: '&Move', disabled: max || !window.ErrorOSWow, act: () => window.ErrorOSWow.kbMove(w, 'move') }, { label: '&Size', disabled: max || el.dataset.w95fixed === '1' || !window.ErrorOSWow, act: () => window.ErrorOSWow.kbMove(w, 'size') }, { label: 'Mi&nimize', disabled: !!(w && w.min), act: () => A.Desk.minimize(w.id) },
    { label: 'Ma&ximize', disabled: max || el.dataset.w95fixed === '1', act: () => { if (w.min) A.Desk.restore(w.id); A.Desk.toggleMax(w.id); } }, { sep: true },
    { label: '\u200b&Close', key: 'Alt+F4', act: () => closeWin(el) }];
}
function genericMenus(el, app) {
  const name = A.APPS[app] ? A.APPS[app].name : 'ErrorOS';
  return [['&File', () => [{ label: '&New Window', act: () => A.Desk.open(app) }, { sep: true }, { label: '&Close', act: () => closeWin(el) }]],
    ['&Edit', () => [...editItems(() => $('input, textarea', el)), { sep: true }, { label: 'Select &All', act: () => { const t = $('input, textarea', el); if (t) { t.focus(); t.select(); } } }]],
    ['&View', () => [{ label: el.classList.contains('maximized') ? '&Restore' : 'Ma&ximize', act: () => { const w = winOf(el); if (w) A.Desk.toggleMax(w.id); } }, { label: 'Mi&nimize', act: () => { const w = winOf(el); if (w) A.Desk.minimize(w.id); } }]],
    ['&Help', () => helpItems(name)]];
}
function fitWindow(el, inner) {
  if (innerWidth <= 700) return;
  const bodyEl = $('.body', el);
  const cw = el.offsetWidth - bodyEl.clientWidth, ch = el.offsetHeight - bodyEl.clientHeight;
  el.style.width = (inner.offsetWidth + cw) + 'px'; el.style.height = (inner.offsetHeight + ch) + 'px';
}

/* ---------- Notepad ---------- */
function dressNotepad(el, body) {
  const ta = $('textarea', body); if (!ta) return;
  ta.setAttribute('wrap', 'off');
  const tb = i => () => { const b = $$('.notepad > .toolbar .btn', body)[i]; if (b) b.click(); };
  const insert = s => { ta.focus(); document.execCommand('insertText', false, s); };
  const stamp = () => { const d = new Date(); insert(`${fmtClock(d)} ${fmtDate(d)}`); };
  let last = '';
  const findNext = (q, mc) => {
    if (!q) return;
    const hay = mc ? ta.value : ta.value.toLowerCase(), needle = mc ? q : q.toLowerCase();
    const i = hay.indexOf(needle, ta.selectionEnd);
    if (i < 0) { msgbox('Notepad', `Cannot find "${q}"`, 'info'); return; }
    ta.focus(); ta.setSelectionRange(i, i + q.length);
  };
  const findDlg = () => {
    const q = h('input', { class: 'w95-field', type: 'text', value: last, 'aria-label': 'Find what' });
    const mc = h('input', { type: 'checkbox' });
    const lab = h('span', {}); labelHTML(lab, 'Fi&nd what:');
    const mcl = h('label', { class: 'w95-check' }, mc, h('span', {})); labelHTML($('span', mcl), 'Match &case');
    dialog('Find', h('div', { class: 'w95-find' }, h('label', { class: 'w95-run-row' }, lab, q), mcl),
      [{ label: '&Find Next', def: true, act: () => { last = q.value; findNext(q.value, mc.checked); return false; } }, { label: 'Cancel' }], { focus: q, cls: 'w95-find-dlg' });
  };
  ta.addEventListener('keydown', e => { if (e.key === 'F5') { e.preventDefault(); stamp(); } if (e.key === 'F3') { e.preventDefault(); findNext(last); } });
  menuBar(el, [
    ['&File', () => [{ label: '&New', act: tb(0) }, { label: '&Open...', act: () => A.Desk.open('files') }, { label: '&Save', act: tb(1) }, { label: 'Save &As...', act: tb(2) }, { sep: true },
      { label: 'Page Se&tup...', disabled: true }, { label: '&Print', disabled: true }, { sep: true }, { label: 'E&xit', act: () => closeWin(el) }]],
    ['&Edit', () => [...editItems(() => ta), { sep: true }, { label: 'Select &All', act: () => { ta.focus(); ta.select(); } }, { label: 'Time/&Date', key: 'F5', act: stamp }, { sep: true },
      { label: '&Word Wrap', check: ta.getAttribute('wrap') !== 'off', act: () => ta.setAttribute('wrap', ta.getAttribute('wrap') === 'off' ? 'soft' : 'off') }]],
    ['&Search', () => [{ label: '&Find...', act: findDlg }, { label: 'Find &Next', key: 'F3', act: () => (last ? findNext(last) : findDlg()) }]],
    ['&Help', () => helpItems('Notepad')]]);
}

/* ---------- Files: a classic folder window ---------- */
function myComputer(grid, sel, update) {
  const c = $$('.file', grid).find(b => b.title === 'Local Disk (C:)');
  const notReady = d => msgbox(`${d}:\\`, `${d}:\\ is not accessible.\n\nThe device is not ready.`, 'error', [{ label: '&Retry', def: true }, { label: 'Cancel' }]);
  const mk = (art, l, dbl) => {
    const b = h('button', { class: 'file w95-xtra', type: 'button', title: l, html: art + '<span></span>' }); b.lastChild.textContent = l;
    b.onclick = () => { sel().forEach(x => x.classList.remove('sel')); b.classList.add('sel'); update(); };
    b.ondblclick = dbl; return b;
  };
  $$('.file', grid).forEach(b => { if (b !== c) b.remove(); });
  c.querySelector('span').textContent = '(C:)'; c.title = '(C:)'; c.dataset.type = 'Local Disk';
  c.before(mk(XTRA.floppy, '3\u00bd Floppy (A:)', () => notReady('A')));
  grid.append(mk(XTRA.cdrom, '(D:)', () => notReady('D')), mk(XTRA.cpanel, 'Control Panel', () => A.Desk.open('settings')),
    mk(XTRA.printers, 'Printers', () => msgbox('Printers', 'There are no printers installed.', 'info')),
    mk(XTRA.dialup, 'Dial-Up Networking', () => msgbox('Dial-Up Networking', 'Dial-Up Networking is not installed.', 'info')));
  $$('.w95-xtra', grid).forEach(b => { b.dataset.type = 'System Folder'; selLayer($('svg', b)); });
  update();
}
const TYPES = { txt: 'Text Document', png: 'Bitmap Image', jpg: 'Bitmap Image', md: 'Text Document' };
function dressFolder(el, body, id) {
  const grid = $('.files', body), st = $('.w-status', el); if (!grid) return;
  el.classList.add('w95-folder');
  st.replaceChildren(h('span', { class: 'w95-sb w95-sb1' }), h('span', { class: 'w95-sb w95-sb2' }));
  const w = A.Desk.wins.get(id);
  const fixTitle = () => {
    const t = $('.titlebar .title', el);
    if (t && t.textContent === 'This PC') { t.textContent = 'My Computer'; if (w) w.btn.lastChild.textContent = 'My Computer'; }
  };
  const refresh = () => { const on2 = $('aside button.on', body); if (on2) on2.click(); };
  const sel = () => $$('.file.sel', grid);
  const update = () => {
    fixTitle();
    const files = $$('.file', grid), s = sel(), fs = A.FS.all();
    const size = list => list.reduce((n, b) => n + ((fs[b.title] && fs[b.title].data) ? fs[b.title].data.length : 0), 0);
    $('.w95-sb1', st).textContent = s.length ? `${s.length} object(s) selected` : `${files.length} object(s)`;
    $('.w95-sb2', st).textContent = (s.length ? s : files).some(b => fs[b.title]) ? bytes(size(s.length ? s : files)) : '';
    // My Computer holds the drives and the system folders of the time, nothing else
    if (files.some(b => b.title === 'Local Disk (C:)') && !$('.w95-xtra', grid)) { myComputer(grid, sel, update); return; }
    files.forEach(b => selLayer($('svg', b)));
    files.forEach(b => { if (!b.dataset.type) { const ext = (b.title.split('.').pop() || '').toLowerCase(); b.dataset.type = b.title.includes('.') ? (TYPES[ext] || ext.toUpperCase() + ' File') : b.title.includes(':') ? 'Local Disk' : 'Folder'; } });
  };
  new MutationObserver(update).observe(grid, { childList: true });
  grid.addEventListener('click', () => setTimeout(update, 0));
  grid.addEventListener('pointerdown', e => { if (e.target === grid) { sel().forEach(x => x.classList.remove('sel')); setTimeout(update, 0); } });
  el.addEventListener('keydown', e => {
    if (e.key === 'Backspace' && !e.target.matches('input, textarea')) { e.preventDefault(); const up = $('.fx-up', body); if (up) up.click(); }
    if (e.key === 'Enter' && sel()[0]) sel()[0].dispatchEvent(new MouseEvent('dblclick', { bubbles: true }));
  });
  el.tabIndex = -1;
  const delSel = () => {
    const s = sel().filter(b => A.FS.all()[b.title]); if (!s.length) return;
    const what = s.length === 1 ? `'${s[0].title}'` : `these ${s.length} items`;
    msgbox('Confirm File Delete', `Are you sure you want to delete ${what}?`, 'question', [{ label: '&Yes', def: true, act: () => { s.forEach(b => A.FS.remove(b.title)); refresh(); } }, { label: '&No' }]);
  };
  const newText = () => { let n = 'New Text Document.txt', i = 2; while (A.FS.all()[n]) n = `New Text Document (${i++}).txt`; A.FS.save(n, 'text', ''); refresh(); };
  const props = () => { const s = sel()[0]; const t = s ? s.title : ($('.titlebar .title', el) || {}).textContent; msgbox(`${t} Properties`, `${t}\n\nType: ${s ? s.dataset.type || 'Folder' : 'Folder'}`, 'info'); };
  grid.addEventListener('contextmenu', e => {
    if (!on()) return;
    const f = e.target.closest('.file'); e.preventDefault(); e.stopPropagation();
    if (f) {
      if (!f.classList.contains('sel')) { sel().forEach(x => x.classList.remove('sel')); f.classList.add('sel'); update(); }
      const real = !!A.FS.all()[f.title];
      openMenu([{ label: '\u200b&Open', act: () => f.dispatchEvent(new MouseEvent('dblclick', { bubbles: true })) }, { label: '&Print', disabled: true }, { sep: true }, { label: 'Se&nd To', sub: [{ label: '3½ Floppy (A)', disabled: true }, { label: 'My Briefcase', disabled: true }] }, { sep: true },
        { label: 'Cu&t', disabled: true }, { label: '&Copy', disabled: true }, { sep: true }, { label: 'Create &Shortcut', disabled: true }, { label: '&Delete', disabled: !real, act: delSel }, { label: 'Rena&me', disabled: true }, { sep: true },
        { label: 'P&roperties', act: props }], e.clientX, e.clientY, { cls: 'ctx' });
    } else {
      openMenu([{ label: '&View', sub: viewItems }, { sep: true }, { label: 'Arrange &Icons', sub: arrange }, { label: 'Line &up Icons', act: refresh }, { sep: true }, { label: '&Paste', disabled: true }, { label: 'Paste &Shortcut', disabled: true }, { sep: true },
        { label: 'Ne&w', sub: newItems }, { sep: true }, { label: 'P&roperties', act: props }], e.clientX, e.clientY, { cls: 'ctx' });
    }
  }, true);
  const setView = v => { grid.classList.remove('v-small', 'v-list', 'v-details'); if (v) grid.classList.add(v); };
  const isV = v => (v ? grid.classList.contains(v) : !/v-(small|list|details)/.test(grid.className));
  const viewItems = () => [['Lar&ge Icons', ''], ['S&mall Icons', 'v-small'], ['&List', 'v-list'], ['&Details', 'v-details']].map(([l, v]) => ({ label: '\u2060' + l, check: isV(v), act: () => setView(v) }));
  const arrange = () => [{ label: 'by &Name', act: refresh }, { label: 'by &Type', act: refresh }, { label: 'by Si&ze', act: refresh }, { label: 'by &Date', act: refresh }, { sep: true }, { label: '&Auto Arrange', check: true }];
  const newItems = () => [{ label: '&Folder', icon: 'folder', disabled: true }, { label: '&Shortcut', icon: 'run', disabled: true }, { sep: true }, { label: 'Text Document', icon: 'doc', act: newText }, { label: 'Bitmap Image', icon: 'pic', act: () => A.Desk.open('paint') }];
  menuBar(el, [
    ['&File', () => [{ label: 'Ne&w', sub: newItems }, { sep: true }, { label: 'Create &Shortcut', disabled: true }, { label: '&Delete', disabled: !sel().some(b => A.FS.all()[b.title]), act: delSel }, { label: 'Rena&me', disabled: true }, { label: 'P&roperties', act: props }, { sep: true }, { label: '&Close', act: () => closeWin(el) }]],
    ['&Edit', () => [{ label: '&Undo', disabled: true }, { sep: true }, { label: 'Cu&t', disabled: true }, { label: '&Copy', disabled: true }, { label: '&Paste', disabled: true }, { label: 'Paste &Shortcut', disabled: true }, { sep: true },
      { label: 'Select &All', key: 'Ctrl+A', act: () => { $$('.file', grid).forEach(b => b.classList.add('sel')); update(); } }, { label: '&Invert Selection', act: () => { $$('.file', grid).forEach(b => b.classList.toggle('sel')); update(); } }]],
    ['&View', () => [{ label: '&Toolbar', check: el.classList.contains('w95-tb'), act: () => el.classList.toggle('w95-tb') }, { label: 'Status &Bar', check: !el.classList.contains('w95-nosb'), act: () => el.classList.toggle('w95-nosb') }, { sep: true },
      ...viewItems(), { sep: true }, { label: 'Arrange &Icons', sub: arrange }, { label: 'Line &up Icons', act: refresh }, { sep: true }, { label: '&Refresh', act: refresh }, { label: '&Options...', disabled: true }]],
    ['&Help', () => helpItems('ErrorOS')]]);
  update();
}

/* ---------- Calculator: the classic standard view ---------- */
function dressCalc(el, body) {
  const old = $('.calc', body); if (!old) return;
  old.hidden = true;
  let cur = '0', acc = null, op = null, fresh = true, mem = 0, lastOp = null, lastArg = null, err = false;
  const fmt = n => { if (!isFinite(n)) return null; let s = String(+n.toPrecision(14)); if (/e/.test(s)) s = n.toExponential(9).replace(/\.?0+e/, 'e'); return s; };
  const disp = h('div', { class: 'w95-calc-disp', 'aria-live': 'polite' });
  const memInd = h('span', { class: 'w95-calc-mem' });
  const show = () => { disp.textContent = err ? cur : (cur.includes('.') || cur.includes('e') ? cur : cur + '.'); memInd.textContent = mem ? 'M' : ''; };
  const val = () => Number(cur);
  const fail = msg => { err = true; cur = msg; acc = op = null; fresh = true; };
  const setNum = n => { const s = fmt(n); if (s === null) fail('Cannot divide by zero.'); else cur = s; fresh = true; };
  const calc = (a, b, o) => ({ '+': a + b, '-': a - b, '*': a * b, '/': b === 0 ? Infinity : a / b })[o];
  const press = k => {
    if (err && k !== 'C' && k !== 'CE') return; if (err) { err = false; cur = '0'; }
    if (/^\d$/.test(k)) { if (fresh || cur === '0') cur = k; else if (cur.replace(/[-.]/g, '').length < 15) cur += k; fresh = false; }
    else if (k === '.') { if (fresh) { cur = '0.'; fresh = false; } else if (!cur.includes('.')) cur += '.'; }
    else if (k === 'Back') { if (!fresh) { cur = cur.slice(0, -1); if (!cur || cur === '-') cur = '0'; } }
    else if (k === 'CE') { cur = '0'; fresh = true; }
    else if (k === 'C') { cur = '0'; acc = op = lastOp = null; fresh = true; }
    else if (k === '+/-') { if (cur !== '0') cur = cur[0] === '-' ? cur.slice(1) : '-' + cur; }
    else if (k === 'sqrt') { if (val() < 0) fail('Invalid input for function.'); else setNum(Math.sqrt(val())); }
    else if (k === '1/x') { if (val() === 0) fail('Cannot divide by zero.'); else setNum(1 / val()); }
    else if (k === '%') { setNum(acc != null ? acc * val() / 100 : 0); }
    else if (k === 'MC') mem = 0; else if (k === 'MR') { setNum(mem); } else if (k === 'MS') { mem = val(); fresh = true; } else if (k === 'M+') { mem += val(); fresh = true; }
    else if (k === '=') {
      if (op != null) { lastOp = op; lastArg = val(); setNum(calc(acc, lastArg, op)); acc = null; op = null; }
      else if (lastOp != null) setNum(calc(val(), lastArg, lastOp));
    } else if ('+-*/'.includes(k)) {
      if (op != null && !fresh) { setNum(calc(acc, val(), op)); if (err) return show(); }
      acc = val(); op = k; fresh = true;
    }
    show();
  };
  const K = (k, cls = '', label) => { const b = h('button', { class: 'w95-ck ' + cls, type: 'button', onclick: () => { press(k); body.focus(); } }); b.textContent = label || k; return b; };
  const ui = h('div', { class: 'w95-calc' }, disp,
    h('div', { class: 'w95-calc-top' }, memInd, K('Back', 'red w'), K('CE', 'red w'), K('C', 'red w')),
    h('div', { class: 'w95-calc-keys' },
      K('MC', 'red'), K('7', 'blue'), K('8', 'blue'), K('9', 'blue'), K('/', 'red'), K('sqrt', 'blue'),
      K('MR', 'red'), K('4', 'blue'), K('5', 'blue'), K('6', 'blue'), K('*', 'red'), K('%', 'blue'),
      K('MS', 'red'), K('1', 'blue'), K('2', 'blue'), K('3', 'blue'), K('-', 'red'), K('1/x', 'blue'),
      K('M+', 'red'), K('0', 'blue'), K('+/-', 'blue'), K('.', 'blue'), K('+', 'red'), K('=', 'red')));
  body.append(ui); show();
  body.addEventListener('keydown', e => {
    if (!on()) return;
    const map = { Enter: '=', '=': '=', Escape: 'C', Delete: 'CE', Backspace: 'Back', '@': 'sqrt', r: '1/x', R: '1/x', F9: '+/-', ',': '.' };
    const k = /^[\d.+\-*/%]$/.test(e.key) ? e.key : map[e.key];
    if (k) { e.preventDefault(); e.stopImmediatePropagation(); press(k); }
  }, true);
  el.dataset.w95fixed = '1'; el.classList.add('w95-fixed');
  menuBar(el, [
    ['&Edit', () => [{ label: '&Copy', key: 'Ctrl+C', act: () => { if (navigator.clipboard) navigator.clipboard.writeText(cur).catch(() => {}); } },
      { label: '&Paste', key: 'Ctrl+V', act: () => { if (navigator.clipboard && navigator.clipboard.readText) navigator.clipboard.readText().then(t => { [...t.trim()].forEach(ch => /[\d.]/.test(ch) && press(ch)); }).catch(() => {}); } }]],
    ['&View', () => [{ label: '\u2060&Scientific', disabled: true }, { label: '\u2060S&tandard', check: true }, { sep: true }, { label: '&Digit grouping', disabled: true }]],
    ['&Help', () => helpItems('Calculator')]]);
  requestAnimationFrame(() => fitWindow(el, ui));
}

/* ---------- Mines ---------- */
function dressMines(el, body) {
  const box = $('.mines', body); if (!box) return;
  const bar = $('.mines-bar', box), [left, time] = $$('b', bar), face = $('.btn', bar), grid = $('.mines-grid', box);
  const ledL = h('span', { class: 'w95-led' }), ledT = h('span', { class: 'w95-led' });
  left.after(ledL); time.after(ledT);
  const drawLed = () => { ledL.innerHTML = led(parseInt(left.textContent, 10) || 0); ledT.innerHTML = led(parseInt(time.textContent, 10) || 0); };
  const faceState = () => { const t = face.textContent; face.dataset.face = t.includes('😵') ? 'dead' : t.includes('😎') ? 'cool' : 'smile'; };
  const cells = () => { [...grid.children].forEach(c => { const t = c.textContent; c.classList.toggle('w95-flag', t === '🚩'); c.classList.toggle('w95-mine', t === '💣'); }); };
  [left, time].forEach(b => new MutationObserver(drawLed).observe(b, { subtree: true, childList: true, characterData: true }));
  new MutationObserver(faceState).observe(face, { childList: true, characterData: true, subtree: true });
  new MutationObserver(cells).observe(grid, { subtree: true, childList: true, characterData: true });
  grid.addEventListener('pointerdown', e => { if (e.button === 0 && e.target.closest('.cell:not(.open)') && face.dataset.face === 'smile') face.dataset.face = 'oh'; });
  addEventListener('pointerup', () => { if (face.dataset.face === 'oh') faceState(); });
  drawLed(); faceState(); cells();
  el.dataset.w95fixed = '1'; el.classList.add('w95-fixed');
  const newGame = () => face.click();
  menuBar(el, [
    ['&Game', () => [{ label: '&New', key: 'F2', act: newGame }, { sep: true }, { label: '&Beginner', check: true, act: newGame }, { label: '&Intermediate', disabled: true }, { label: '&Expert', disabled: true }, { label: '&Custom...', disabled: true }, { sep: true },
      { label: '&Marks (?)', check: true }, { label: 'Co&lor', check: true }, { sep: true }, { label: 'Best &Times...', act: () => msgbox('Fastest Mine Sweepers', 'Beginner:      999 seconds   Anonymous\nIntermediate:  999 seconds   Anonymous\nExpert:        999 seconds   Anonymous', 'info') }, { sep: true }, { label: 'E&xit', act: () => closeWin(el) }]],
    ['&Help', () => [{ label: '&Contents', key: 'F1', act: () => A.Desk.open('about') }, { label: '&Search for Help on...', disabled: true }, { label: '&Using Help', disabled: true }, { sep: true }, { label: '&About Mines...', act: () => A.Desk.open('about') }]]]);
  el.addEventListener('keydown', e => { if (e.key === 'F2') { e.preventDefault(); newGame(); } });
  requestAnimationFrame(() => fitWindow(el, box));
}


/* =====================================================================
   ROUND 2: Paint, About, Settings, Browser, Clock, window behaviour
   ===================================================================== */
/* ---------- Paint tool glyphs (16 x 16, original) ---------- */
const PT = {};
const dash = (g, pts) => pts.forEach(([x0, y0, x1, y1]) => {
  const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0));
  for (let i = 0; i <= n; i += 2) put(g, Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), 'k');
});
PT.free = (() => { const g = G(16); dash(g, [[3, 2, 9, 2], [9, 2, 13, 6], [13, 6, 10, 9], [10, 9, 13, 13], [13, 13, 4, 13], [4, 13, 2, 8], [2, 8, 3, 2]]); return g; })();
PT.select = (() => { const g = G(16); dash(g, [[2, 3, 13, 3], [13, 3, 13, 12], [13, 12, 2, 12], [2, 12, 2, 3]]); return g; })();
PT.eraser = (() => { const g = G(16); for (let i = 0; i < 6; i++) { R(g, 5 + i, 3 + i, 1, 1, 'k'); } B(g, 3, 6, 8, 6, 'y'); R(g, 4, 7, 6, 1, 'w'); Ln(g, 10, 6, 13, 3, 'k'); Ln(g, 10, 11, 13, 8, 'k'); R(g, 13, 3, 1, 6, 'k'); Ln(g, 3, 6, 6, 3, 'k'); R(g, 6, 3, 8, 1, 'k'); return g; })();
PT.fill = (() => { const g = G(16); Ln(g, 2, 8, 7, 3, 'k'); Ln(g, 7, 3, 12, 8, 'k'); Ln(g, 12, 8, 7, 13, 'k'); Ln(g, 7, 13, 2, 8, 'k'); E(g, 7, 8, 3.2, 3.2, 's', null); R(g, 12, 8, 2, 5, 'k'); R(g, 13, 9, 1, 3, 'g'); R(g, 6, 1, 2, 4, 'k'); return g; })();
PT.pick = (() => { const g = G(16); Ln(g, 2, 13, 9, 6, 'k'); Ln(g, 3, 13, 9, 7, 'w'); B(g, 9, 2, 5, 5, 'k'); R(g, 8, 6, 3, 1, 'k'); R(g, 1, 14, 2, 1, 'k'); return g; })();
PT.zoom = (() => { const g = G(16); E(g, 6, 6, 4.4, 4.4, 'w', 'k'); P(g, [[4, 4], [5, 3]], 'g'); Ln(g, 9, 9, 14, 14, 'k'); Ln(g, 10, 9, 14, 13, 'k'); return g; })();
PT.pencil = (() => { const g = G(16); Ln(g, 3, 13, 12, 4, 'k'); Ln(g, 4, 13, 13, 4, 'y'); Ln(g, 4, 14, 13, 5, 'k'); P(g, [[2, 14], [3, 14], [2, 13]], 'k'); R(g, 12, 2, 3, 2, 'r'); return g; })();
PT.brush = (() => { const g = G(16); Ln(g, 7, 9, 13, 2, 'h'); Ln(g, 8, 9, 14, 3, 'h'); B(g, 4, 9, 4, 3, 's'); R(g, 3, 12, 4, 2, 'k'); R(g, 2, 14, 3, 1, 'k'); return g; })();
PT.air = (() => { const g = G(16); B(g, 2, 6, 6, 9, 's'); R(g, 4, 4, 2, 2, 'k'); R(g, 5, 3, 4, 1, 'k'); P(g, [[11, 2], [13, 3], [10, 4], [12, 5], [14, 6], [11, 7], [13, 1]], 'k'); return g; })();
PT.text = (() => { const g = G(16); M(g, ['....kk....', '...kkkk...', '...k..k...', '..kk..kk..', '..kkkkkk..', '.kk....kk.', '.kk....kk.', 'kkk....kkk'], 3, 4); return g; })();
PT.line = (() => { const g = G(16); Ln(g, 2, 13, 13, 2, 'k'); return g; })();
PT.curve = (() => { const g = G(16); P(g, [[2, 12], [3, 10], [4, 8], [5, 7], [6, 7], [7, 8], [8, 9], [9, 9], [10, 8], [11, 6], [12, 4], [13, 3]], 'k'); return g; })();
PT.rect = (() => { const g = G(16); B(g, 2, 3, 12, 10, null); R(g, 3, 4, 10, 8, '.'); return g; })();
PT.poly = (() => { const g = G(16); Ln(g, 2, 13, 4, 3, 'k'); Ln(g, 4, 3, 9, 6, 'k'); Ln(g, 9, 6, 13, 2, 'k'); Ln(g, 13, 2, 13, 13, 'k'); R(g, 2, 13, 12, 1, 'k'); return g; })();
PT.ellipse = (() => { const g = G(16); E(g, 8, 8, 6.4, 4.6, '.', 'k'); return g; })();
PT.rrect = (() => { const g = G(16); B(g, 2, 3, 12, 10, null); R(g, 3, 4, 10, 8, '.'); P(g, [[2, 3], [13, 3], [2, 12], [13, 12]], '.'); P(g, [[3, 4], [12, 4], [3, 11], [12, 11]], 'k'); return g; })();
const PT_ORDER = [['free', 'Free-Form Select'], ['select', 'Select'], ['eraser', 'Eraser/Color Eraser'], ['fill', 'Fill With Color'], ['pick', 'Pick Color'], ['zoom', 'Magnifier'],
  ['pencil', 'Pencil'], ['brush', 'Brush'], ['air', 'Airbrush'], ['text', 'Text'], ['line', 'Line'], ['curve', 'Curve'], ['rect', 'Rectangle'], ['poly', 'Polygon'], ['ellipse', 'Ellipse'], ['rrect', 'Rounded Rectangle']];
const PT_COLORS = ['#000000', '#808080', '#800000', '#808000', '#008000', '#008080', '#000080', '#800080', '#808040', '#004040', '#0080ff', '#004080', '#8000ff', '#804000',
  '#ffffff', '#c0c0c0', '#ff0000', '#ffff00', '#00ff00', '#00ffff', '#0000ff', '#ff00ff', '#ffff80', '#00ff80', '#80ffff', '#8080ff', '#ff0080', '#ff8040'];

function dressPaint(el, body) {
  const box = $('.paint', body), canvas = $('canvas', box); if (!box || !canvas) return;
  box.classList.add('w95-pt');
  const g = canvas.getContext('2d');
  let tool = 'pencil', size = 1, fg = '#000000', bg = '#ffffff', last = null, start = null, btnUsed = 0;
  const overlay = h('canvas', { class: 'w95-pt-over', 'aria-hidden': 'true', style: { position: 'absolute', pointerEvents: 'none' } });
  const og = overlay.getContext('2d');
  const wrap = h('div', { class: 'w95-pt-wrap' }, canvas, overlay);
  const opt = h('div', { class: 'w95-pt-opt' });
  const drawOpt = () => {
    const sizes = tool === 'brush' || tool === 'eraser' || tool === 'air' ? [2, 4, 8] : [1, 2, 3, 4, 5];
    if (!sizes.includes(size)) size = sizes[0];
    opt.replaceChildren(...sizes.map(s => { const b = h('button', { type: 'button', class: s === size ? 'on' : '', 'aria-label': `Size ${s}`, onclick: () => { size = s; drawOpt(); } }, h('i', { style: { height: Math.min(s, 6) + 'px' } })); return b; }));
  };
  const tools = h('div', { class: 'w95-pt-grid', role: 'toolbar', 'aria-label': 'Tools' }, PT_ORDER.map(([k, label]) => {
    const b = h('button', { type: 'button', title: label, 'aria-label': label, 'data-tool': k, class: k === tool ? 'on' : '' });
    b.style.setProperty('--ti', img(PT[k]));
    b.onclick = () => { tool = k; $$('button', tools).forEach(x => x.classList.toggle('on', x === b)); drawOpt(); canvas.style.cursor = k === 'fill' || k === 'pick' ? 'default' : 'crosshair'; };
    return b;
  }));
  const fgEl = h('i', { class: 'fg' }), bgEl = h('i', { class: 'bg' });
  const showFB = () => { fgEl.style.background = fg; bgEl.style.background = bg; };
  const sw = h('div', { class: 'w95-pt-swatches' }, PT_COLORS.map(c => h('button', { type: 'button', class: 'swatch', style: { background: c }, 'aria-label': 'Colour ' + c,
    onclick: () => { fg = c; showFB(); }, oncontextmenu: e => { e.preventDefault(); e.stopPropagation(); bg = c; showFB(); } })));
  // keep the original swatches row (hidden) so its Save/Clear buttons still work
  const oldBar = $('.toolbar', box);
  box.replaceChildren(oldBar, h('div', { class: 'w95-pt-tools' }, tools, opt), wrap, h('div', { class: 'w95-pt-colors' }, h('div', { class: 'w95-pt-fgbg', 'aria-hidden': 'true' }, bgEl, fgEl), sw));
  canvas.style.width = '480px'; canvas.style.height = '300px';
  showFB(); drawOpt();
  const pos = e => { const r = canvas.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  const sizeOverlay = () => { overlay.width = canvas.clientWidth; overlay.height = canvas.clientHeight; overlay.style.left = canvas.offsetLeft + 'px'; overlay.style.top = canvas.offsetTop + 'px'; };
  const shape = (c, a, b, color) => {
    c.save(); c.strokeStyle = color; c.lineWidth = size; c.lineCap = 'square'; c.beginPath();
    const [x0, y0] = a, [x1, y1] = b;
    if (tool === 'line' || tool === 'curve' || tool === 'poly') { c.moveTo(x0, y0); c.lineTo(x1, y1); }
    else if (tool === 'rect' || tool === 'select' || tool === 'free') c.rect(Math.min(x0, x1) + .5, Math.min(y0, y1) + .5, Math.abs(x1 - x0), Math.abs(y1 - y0));
    else if (tool === 'rrect') { const x = Math.min(x0, x1), y = Math.min(y0, y1), w = Math.abs(x1 - x0), hh = Math.abs(y1 - y0); c.roundRect ? c.roundRect(x, y, w, hh, Math.min(8, w / 2, hh / 2)) : c.rect(x, y, w, hh); }
    else if (tool === 'ellipse') c.ellipse((x0 + x1) / 2, (y0 + y1) / 2, Math.abs(x1 - x0) / 2, Math.abs(y1 - y0) / 2, 0, 0, Math.PI * 2);
    if (tool === 'select' || tool === 'free') { c.setLineDash([2, 2]); c.lineWidth = 1; c.strokeStyle = '#000'; }
    c.stroke(); c.restore();
  };
  const stroke = (a, b, color, w) => { g.save(); g.strokeStyle = color; g.lineWidth = w; g.lineCap = g.lineJoin = tool === 'eraser' ? 'square' : 'round'; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); g.restore(); };
  const spray = (p, color) => { g.save(); g.fillStyle = color; const r = size * 2 + 4; for (let i = 0; i < 12; i++) { const a = Math.random() * Math.PI * 2, d = Math.random() * r; g.fillRect(Math.round(p[0] + Math.cos(a) * d), Math.round(p[1] + Math.sin(a) * d), 1, 1); } g.restore(); };
  // reads go through a CPU-side copy so the drawing surface itself is never read back
  const mirror = document.createElement('canvas'), mg = mirror.getContext('2d', { willReadFrequently: true });
  const readback = () => { mirror.width = canvas.width; mirror.height = canvas.height; mg.drawImage(canvas, 0, 0); return mg; };
  const flood = (p, color) => {
    const dpr = canvas.width / canvas.clientWidth, W = canvas.width, H = canvas.height;
    const sx = Math.floor(p[0] * dpr), sy = Math.floor(p[1] * dpr); if (sx < 0 || sy < 0 || sx >= W || sy >= H) return;
    const rd = readback(), im = rd.getImageData(0, 0, W, H), d = im.data, i0 = (sy * W + sx) * 4, t = [d[i0], d[i0 + 1], d[i0 + 2], d[i0 + 3]];
    const n = parseInt(color.slice(1), 16), c = [(n >> 16) & 255, (n >> 8) & 255, n & 255, 255];
    if (t.every((v, i) => v === c[i])) return;
    const same = i => d[i] === t[0] && d[i + 1] === t[1] && d[i + 2] === t[2] && d[i + 3] === t[3];
    const st = [sx, sy];
    while (st.length) { const y = st.pop(), x = st.pop(); let xl = x; while (xl >= 0 && same((y * W + xl) * 4)) xl--; xl++;
      let up = false, dn = false;
      for (let xx = xl; xx < W && same((y * W + xx) * 4); xx++) { const i = (y * W + xx) * 4; d[i] = c[0]; d[i + 1] = c[1]; d[i + 2] = c[2]; d[i + 3] = 255;
        if (y > 0) { const u = same(((y - 1) * W + xx) * 4); if (u && !up) st.push(xx, y - 1); up = u; }
        if (y < H - 1) { const v = same(((y + 1) * W + xx) * 4); if (v && !dn) st.push(xx, y + 1); dn = v; } } }
    rd.putImageData(im, 0, 0); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(mirror, 0, 0); g.restore();
  };
  const pickAt = p => { const dpr = canvas.width / canvas.clientWidth; const px = readback().getImageData(Math.floor(p[0] * dpr), Math.floor(p[1] * dpr), 1, 1).data; return '#' + [px[0], px[1], px[2]].map(v => v.toString(16).padStart(2, '0')).join(''); };
  canvas.addEventListener('contextmenu', e => { if (on()) e.preventDefault(); });
  canvas.addEventListener('pointerdown', e => {
    if (!on()) return;
    e.stopImmediatePropagation(); e.preventDefault();
    btnUsed = e.button === 2 ? 2 : 0;
    const col = btnUsed === 2 ? bg : fg, p = pos(e);
    canvas.setPointerCapture(e.pointerId);
    if (tool === 'fill') { flood(p, col); return; }
    if (tool === 'pick') { const c = pickAt(p); if (btnUsed === 2) bg = c; else fg = c; showFB(); return; }
    if (tool === 'zoom' || tool === 'text') return;
    last = p; start = p; sizeOverlay();
    if (tool === 'pencil') stroke(p, [p[0] + .01, p[1]], col, 1);
    else if (tool === 'brush') stroke(p, [p[0] + .01, p[1]], col, size);
    else if (tool === 'eraser') stroke(p, [p[0] + .01, p[1]], btnUsed === 2 ? fg : bg, size * 2 + 4);
    else if (tool === 'air') spray(p, col);
  }, true);
  canvas.addEventListener('pointermove', e => {
    if (!on() || !last) return;
    e.stopImmediatePropagation();
    const p = pos(e), col = btnUsed === 2 ? bg : fg;
    if (tool === 'pencil') stroke(last, p, col, 1);
    else if (tool === 'brush') stroke(last, p, col, size);
    else if (tool === 'eraser') stroke(last, p, btnUsed === 2 ? fg : bg, size * 2 + 4);
    else if (tool === 'air') spray(p, col);
    else { og.clearRect(0, 0, overlay.width, overlay.height); shape(og, start, p, col); }
    last = p;
  }, true);
  const end = e => {
    if (!on() || !last) return;
    e.stopImmediatePropagation();
    if (!['pencil', 'brush', 'eraser', 'air', 'select', 'free'].includes(tool)) shape(g, start, pos(e), btnUsed === 2 ? bg : fg);
    og.clearRect(0, 0, overlay.width, overlay.height); last = start = null;
  };
  canvas.addEventListener('pointerup', end, true); canvas.addEventListener('pointercancel', end, true);
  const oldBtns = $$('.btn', oldBar), clear = () => { g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = bg; g.fillRect(0, 0, canvas.width, canvas.height); g.restore(); };
  const save = () => { const b = oldBtns[oldBtns.length - 1]; if (b) b.click(); };
  menuBar(el, [
    ['&File', () => [{ label: '&New', key: 'Ctrl+N', act: clear }, { label: '&Open...', key: 'Ctrl+O', act: () => A.Desk.open('files') }, { label: '&Save', key: 'Ctrl+S', act: save }, { label: 'Save &As...', act: save }, { sep: true },
      { label: 'Print Pre&view', disabled: true }, { label: 'Page Se&tup...', disabled: true }, { label: '&Print...', key: 'Ctrl+P', disabled: true }, { sep: true }, { label: 'E&xit', key: 'Alt+F4', act: () => closeWin(el) }]],
    ['&Edit', () => [{ label: '&Undo', key: 'Ctrl+Z', disabled: true }, { label: '&Repeat', key: 'F4', disabled: true }, { sep: true }, { label: 'Cu&t', key: 'Ctrl+X', disabled: true }, { label: '&Copy', key: 'Ctrl+C', disabled: true },
      { label: '&Paste', key: 'Ctrl+V', disabled: true }, { label: 'C&lear Selection', key: 'Del', disabled: true }, { label: 'Select &All', key: 'Ctrl+L', disabled: true }]],
    ['&View', () => [{ label: '&Tool Box', key: 'Ctrl+T', check: true }, { label: '&Color Box', key: 'Ctrl+A', check: true }, { label: '&Status Bar', disabled: true }, { sep: true }, { label: '&Zoom', sub: [{ label: '&Normal Size', key: 'Ctrl+PgUp', check: true }, { label: '&Large Size', disabled: true }] }]],
    ['&Image', () => [{ label: '&Flip/Rotate...', disabled: true }, { label: '&Stretch/Skew...', disabled: true }, { label: '&Invert Colors', disabled: true }, { label: '&Attributes...', disabled: true }, { label: '&Clear Image', act: clear }]],
    ['&Options', () => [{ label: '&Edit Colors...', disabled: true }, { label: '&Get Colors...', disabled: true }, { label: '&Save Colors...', disabled: true }, { label: '&Draw Opaque', check: true }]],
    ['&Help', () => helpItems('Paint')]]);
}

/* ---------- About: a fixed dialog ---------- */
function dressAbout(el, body, id) {
  el.dataset.w95fixed = '1'; el.classList.add('w95-fixed');
  const w = A.Desk.wins.get(id); const t = $('.titlebar .title', el);
  if (t) t.textContent = 'About ErrorOS'; if (w) w.btn.lastChild.textContent = 'About ErrorOS';
  const old = $('.about', body); const ps = old ? $$('p', old).map(p => p.textContent) : [];
  if (old) old.hidden = true;
  const ok = h('button', { class: 'w95-btn def', type: 'button', onclick: () => closeWin(el) }, 'OK');
  body.append(h('div', { class: 'w95-about' }, h('div', { class: 'w95-msg' }, h('span', { class: 'w95-bigic', html: XTRA.mark }),
    h('div', {}, h('p', {}, h('b', {}, 'ErrorOS 95')), h('p', {}, 'Version 4.00.950'), h('p', {}, ps[0] || ''), h('hr'), ...ps.slice(1).map(x => h('p', {}, x)))),
    h('div', { class: 'w95-btns' }, ok)));
  if (innerWidth > 700) {
    const layer = $('#windows'); const W = 380, H = 250;
    Object.assign(el.style, { width: W + 'px', height: H + 'px', left: Math.round((layer.clientWidth - W) / 2) + 'px', top: Math.round((layer.clientHeight - H) / 2) + 'px' });
  }
  setTimeout(() => ok.focus(), 0);
  el.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === 'Escape') { e.preventDefault(); closeWin(el); } });
}

/* ---------- Settings: Display Properties ---------- */
function dressSettings(el, body) {
  const s = $('.settings', body); if (!s) return;
  s.classList.add('w95-disp');
  const secs = $$(':scope > section', s);
  const [desk, phone, ...rest] = secs;
  const scr = h('span', { class: 'era-pick w95-mon-scr' }), mon = h('div', { class: 'w95-monitor', 'aria-hidden': 'true' }, scr, h('b'));
  let chosen = null;
  const preview = btn => { const th = $('.thumb', btn); scr.replaceChildren(th ? th.cloneNode(true) : ''); };
  const eraOf = btn => { const n = ($('strong', btn) || {}).textContent; const y = ($('.muted', btn) || {}).textContent; return A.ERAS.find(e => e.name === n && e.year === y); };
  const list = (sec, label) => {
    const row = sec && $('.era-row', sec); if (!row) return h('div');
    $$('.era-pick', row).forEach(b => b.addEventListener('click', e => {
      if (!on()) return; e.stopImmediatePropagation(); e.preventDefault();
      $$('.w95-disp .era-pick.on').forEach(x => x.classList.remove('on')); b.classList.add('on'); chosen = eraOf(b); preview(b); apply.disabled = false;
    }, true));
    $$('.era-pick', row).forEach(b => b.addEventListener('dblclick', () => { const e2 = eraOf(b); if (e2) A.start(e2.id); }));
    return h('div', {}, h('p', { class: 'w95-disp-lab' }, label), row);
  };
  const pages = [
    ['Background', h('div', { class: 'w95-tabpage w95-disp-page' }, mon, list(desk, 'Desktop era:'))],
    ['Appearance', h('div', { class: 'w95-tabpage w95-disp-page', hidden: '' }, list(phone, 'Phone era:'),
      window.ErrorOSGlassFx ? h('fieldset', { class: 'w95-group w95-gfx' }, h('legend', {}, h('u', {}, 'G'), 'lass effects'), ErrorOSGlassFx.settingsRow()) : null)],
    ['Settings', h('div', { class: 'w95-tabpage w95-disp-page', hidden: '' }, ...rest)],
  ];
  const tabs = h('div', { class: 'w95-tabs', role: 'tablist' }, pages.map(([n, pg], i) => h('button', { class: 'w95-tab' + (i ? '' : ' on'), type: 'button', role: 'tab',
    onclick: e => { $$('.w95-tab', tabs).forEach(t => t.classList.toggle('on', t === e.currentTarget)); pages.forEach(([, p]) => { p.hidden = p !== pg; }); } }, n)));
  const go = () => { if (chosen && chosen.id !== A.store.get('era', '')) A.start(chosen.id); };
  const apply = h('button', { class: 'w95-btn', type: 'button', disabled: '', onclick: go }, 'Apply');
  const btns = h('div', { class: 'w95-btns' }, h('button', { class: 'w95-btn def', type: 'button', onclick: () => { closeWin(el); go(); } }, 'OK'), h('button', { class: 'w95-btn', type: 'button', onclick: () => closeWin(el) }, 'Cancel'), apply);
  s.append(tabs, ...pages.map(p => p[1]), btns);
  const cur = $('.era-pick.on', s); if (cur) preview(cur);
  const t = $('.titlebar .title', el); if (t) t.textContent = 'Display Properties';
  const w = winOf(el); if (w) w.btn.lastChild.textContent = 'Display Properties';
  el.dataset.w95fixed = '1'; el.classList.add('w95-fixed');
  const cl = $('.wbtn.close', el); if (cl) cl.before(h('button', { class: 'wbtn w95-help', type: 'button', 'aria-label': 'Help', html: '<i></i>', onclick: () => A.Desk.open('about') }));
  if (innerWidth > 700) Object.assign(el.style, { width: '410px', height: '450px' });
}

/* ---------- Browser: a big flat toolbar and a plain page ---------- */
const BR_GL = (() => {
  const g20 = () => Array.from({ length: 20 }, () => Array(20).fill('.'));
  const back = g20(); for (let i = 0; i < 8; i++) R(back, 2 + i, 10 - i, 1, i * 2 + 1, 'G'); R(back, 10, 7, 8, 7, 'G'); Ln(back, 2, 10, 9, 3, 'k'); Ln(back, 2, 10, 9, 17, 'k'); R(back, 10, 6, 8, 1, 'k'); R(back, 10, 14, 8, 1, 'k'); R(back, 17, 6, 1, 9, 'k');
  const fwd = back.map(r => r.slice().reverse());
  const stop = g20(); E(stop, 10, 10, 8.4, 8.4, 'r', 'm'); Ln(stop, 6, 6, 13, 13, 'w'); Ln(stop, 7, 6, 14, 13, 'w'); Ln(stop, 13, 6, 6, 13, 'w'); Ln(stop, 14, 6, 7, 13, 'w');
  const refresh = g20(); E(refresh, 10, 10, 7.4, 7.4, 'G', null); E(refresh, 10, 10, 4.6, 4.6, '.', null); R(refresh, 10, 0, 10, 10, '.'); M(refresh, ['GGGGG', '.GGGG', '..GGG', '...GG', '....G'], 13, 3);
  const home = g20(); for (let i = 0; i < 9; i++) R(home, 10 - i, 2 + i, i * 2 + 1, 1, 'm'); B(home, 4, 10, 13, 9, 'y'); B(home, 8, 13, 4, 6, 'h');
  return { back, fwd, stop, refresh, home };
})();
function dressBrowser(el, body) {
  const br = $('.browser', body), frame = $('iframe', br), bar = $('.toolbar', br), form = $('form', br), url = $('input', form); if (!br || !frame || !form) return;
  const homeDoc = frame.getAttribute('srcdoc') || '';
  const hist = [], fwdStack = [];
  const nav = u => { if (u) { frame.removeAttribute('srcdoc'); frame.src = u; url.value = u; } else { frame.removeAttribute('src'); frame.srcdoc = homeDoc; url.value = ''; } };
  form.addEventListener('submit', () => { hist.push(frame.getAttribute('src') || ''); fwdStack.length = 0; }, true);
  const B2 = (k, label, fn) => { const i = h('i'); i.style.setProperty('--gi', img(BR_GL[k])); return h('button', { type: 'button', title: label, onclick: fn }, i, h('span', {}, label)); };
  const tools = h('div', { class: 'w95-br-tools' },
    B2('back', 'Back', () => { if (!hist.length) return; fwdStack.push(frame.getAttribute('src') || ''); nav(hist.pop()); }),
    B2('fwd', 'Forward', () => { if (!fwdStack.length) return; hist.push(frame.getAttribute('src') || ''); nav(fwdStack.pop()); }),
    B2('stop', 'Stop', () => { try { frame.contentWindow.stop(); } catch { /* another site: nothing to stop from here */ } }),
    B2('refresh', 'Refresh', () => nav(frame.getAttribute('src') || '')),
    B2('home', 'Home', () => { hist.push(frame.getAttribute('src') || ''); nav(''); }));
  br.prepend(tools);
  bar.insertBefore(h('span', { class: 'w95-br-lab' }, 'Address'), bar.firstChild);
  url.placeholder = '';
  const dressPage = () => {
    if (!on()) return;
    let d = null; try { d = frame.contentDocument; } catch { d = null; }
    if (!d || !d.head || d.getElementById('w95-page')) return;
    const st = d.createElement('style'); st.id = 'w95-page';
    st.textContent = 'body{font:16px/1.25 "Times New Roman",Times,serif !important;background:#fff !important;color:#000 !important;margin:8px !important;padding:0 !important}'
      + 'h1{font:bold 32px/1.2 "Times New Roman",Times,serif !important;margin:21px 0 !important}p{color:#000 !important}'
      + 'a{display:inline !important;padding:0 !important;margin:0 !important;border-radius:0 !important;background:none !important;color:#0000ff !important;text-decoration:underline !important}'
      + 'a::after{content:"";display:block;height:6px}a:visited{color:#800080 !important}';
    d.head.append(st);
  };
  frame.addEventListener('load', dressPage); dressPage();
}

/* ---------- Clock: the face from Date/Time Properties ---------- */
function dressClock(el, body) {
  const ns = 'http://www.w3.org/2000/svg';
  const face = document.createElementNS(ns, 'svg'); face.setAttribute('viewBox', '0 0 100 100');
  let ticks = '<g class="ticks">';
  for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; ticks += `<line class="${i % 3 ? '' : 'q'}" x1="${50 + Math.sin(a) * 42}" y1="${50 - Math.cos(a) * 42}" x2="${50 + Math.sin(a) * 45}" y2="${50 - Math.cos(a) * 45}"/>`; }
  face.innerHTML = ticks + '</g><line class="hh" x1="50" y1="50" x2="50" y2="27"/><line class="mh" x1="50" y1="50" x2="50" y2="15"/><line class="sh" x1="50" y1="56" x2="50" y2="12"/>';
  const read = h('span', { class: 'w95-field' });
  body.append(h('div', { class: 'w95-clockapp' }, face, read));
  const tick = () => {
    if (!el.isConnected) return clearInterval(iv);
    const d = new Date(), s = d.getSeconds(), m = d.getMinutes() + s / 60, hh = d.getHours() % 12 + m / 60;
    $('.hh', face).setAttribute('transform', `rotate(${hh * 30} 50 50)`); $('.mh', face).setAttribute('transform', `rotate(${m * 6} 50 50)`); $('.sh', face).setAttribute('transform', `rotate(${s * 6} 50 50)`);
    read.textContent = d.toLocaleTimeString('en-US');
  };
  const iv = setInterval(tick, 1000); tick();
  if (innerWidth > 700) Object.assign(el.style, { width: '230px', height: '270px' });
}

/* ---------- window behaviour: outline drag, caption menu, zoom caption ---------- */
function dragOutline(el) {
  el.addEventListener('pointerdown', e => {
    if (!on() || e.button !== 0 || innerWidth <= 700) return;
    const bar = e.target.closest('.titlebar'); if (!bar || bar.parentElement !== el) return;
    if (e.target.closest('.wbtn, .titlebar > svg')) return;
    e.stopPropagation(); A.Menu.closeAll(); A.Desk.closeFlyouts();
    if (el.classList.contains('maximized')) return; // a maximised window does not move
    const layer = $('#windows'), lr = layer.getBoundingClientRect(), r = el.getBoundingClientRect();
    const sx = e.clientX - r.left, sy = e.clientY - r.top;
    let rect = null, nx = r.left, ny = r.top;
    bar.setPointerCapture(e.pointerId);
    const move = ev => {
      nx = Math.max(lr.left - r.width + 80, Math.min(lr.right - 80, ev.clientX - sx)); ny = Math.max(lr.top, Math.min(lr.bottom - 20, ev.clientY - sy));
      if (!rect) { if (Math.abs(ev.clientX - e.clientX) + Math.abs(ev.clientY - e.clientY) < 2) return; rect = h('div', { class: 'w95-dragrect', style: { width: r.width + 'px', height: r.height + 'px' } }); document.body.append(rect); }
      rect.style.left = nx + 'px'; rect.style.top = ny + 'px';
    };
    const up = () => {
      bar.removeEventListener('pointermove', move); bar.removeEventListener('pointerup', up); bar.removeEventListener('pointercancel', up);
      if (rect) { rect.remove(); el.style.left = Math.round(nx - lr.left) + 'px'; el.style.top = Math.round(ny - lr.top) + 'px'; }
    };
    bar.addEventListener('pointermove', move); bar.addEventListener('pointerup', up); bar.addEventListener('pointercancel', up);
  }, true);
}
function zoomCaption(el) {
  let wasMax = el.classList.contains('maximized');
  new MutationObserver(() => {
    const isMax = el.classList.contains('maximized'); if (isMax === wasMax) return; wasMax = isMax;
    if (!on() || A.reduced() || innerWidth <= 700 || el.hidden) return;
    const layer = $('#windows').getBoundingClientRect();
    const norm = { x: layer.left + (parseFloat(el.style.left) || 0), y: layer.top + (parseFloat(el.style.top) || 0), w: parseFloat(el.style.width) || el.offsetWidth };
    const full = { x: layer.left, y: layer.top, w: layer.width };
    const [a, b] = isMax ? [{ x: norm.x + 3, y: norm.y + 3, w: norm.w - 6 }, full] : [full, { x: norm.x + 3, y: norm.y + 3, w: norm.w - 6 }];
    const W = Math.max(a.w, b.w), ttl = ($('.titlebar .title', el) || {}).textContent || '';
    const ic = $('.titlebar > svg', el);
    const z = h('div', { class: 'w95-zoom', style: { left: '0px', top: '0px', width: W + 'px' } }, ic ? ic.cloneNode(true) : null, h('span', {}, ttl));
    document.body.append(z);
    el.style.visibility = 'hidden';
    const anim = z.animate([{ transform: `translate(${a.x}px, ${a.y}px)`, clipPath: `inset(0 ${W - a.w}px 0 0)` }, { transform: `translate(${b.x}px, ${b.y}px)`, clipPath: `inset(0 ${W - b.w}px 0 0)` }], { duration: 180, easing: 'linear' });
    const done = () => { z.remove(); el.style.visibility = ''; };
    anim.onfinish = done; setTimeout(done, 400);
  }).observe(el, { attributes: true, attributeFilter: ['class'] });
}
function cascadePlace(el) {
  if (innerWidth <= 700 || el.classList.contains('maximized')) return;
  const layer = $('#windows'), n = (A.Desk.wins.size - 1) % 10, x = 22 + n * 22, y = 22 + n * 22;
  el.style.left = x + 'px'; el.style.top = y + 'px';
  const w = parseFloat(el.style.width) || el.offsetWidth, hh = parseFloat(el.style.height) || el.offsetHeight;
  if (x + w > layer.clientWidth - 4) el.style.width = Math.max(240, layer.clientWidth - x - 4) + 'px';
  if (y + hh > layer.clientHeight - 4) el.style.height = Math.max(160, layer.clientHeight - y - 4) + 'px';
}

/* ---------- keyboard: menu bars, menus and the Start menu ---------- */
const uOf = b => ((b.querySelector('u') || {}).textContent || '').toLowerCase();
const topMenu = () => { const ms = $$('body > .menu-list'); return ms[ms.length - 1] || null; };
const itemsOf = m => $$(':scope > .menu-item:not(:disabled)', m);
function focusFirst(m) { const it = itemsOf(m)[0]; if (it) it.focus(); }
function openBarMenu(btn) { A.Menu.closeAll(); btn.click(); requestAnimationFrame(() => { const m = topMenu(); if (m) focusFirst(m); }); }
function menuKeys(e) {
  const m = topMenu();
  if (m) {
    const items = itemsOf(m), cur = items.indexOf(document.activeElement), from = m._from;
    const bar = from && from.closest && from.closest('.w-menu');
    const stepBar = d => { const bs = $$('.w-menu-item', bar), i = bs.indexOf(from); openBarMenu(bs[(i + d + bs.length) % bs.length]); };
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); const d = e.key === 'ArrowDown' ? 1 : -1; const n = items[(cur + d + items.length) % items.length] || items[0]; if (n) n.focus(); return true; }
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      const it = items[cur];
      if (it && it.classList.contains('has-sub')) { it.click(); requestAnimationFrame(() => { const s = topMenu(); if (s && s !== m) focusFirst(s); }); }
      else if (bar) stepBar(1);
      return true;
    }
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      if (m.classList.contains('sub')) { const ms = $$('body > .menu-list'); const parent = ms[ms.length - 2]; m.remove(); const pi = parent && $('.menu-item.open', parent); if (pi) { pi.classList.remove('open'); pi.focus(); } }
      else if (bar) stepBar(-1);
      else if (from && from.classList.contains('sm-place')) { A.Menu.closeAll(); from.focus(); }
      return true;
    }
    if (e.key === 'Enter' && cur >= 0) { e.preventDefault(); items[cur].click(); if (items[cur].classList.contains('has-sub')) requestAnimationFrame(() => { const s = topMenu(); if (s && s !== m) focusFirst(s); }); return true; }
    if (/^[a-z0-9]$/i.test(e.key) && !e.ctrlKey && !e.altKey) {
      const it = items.find(b => uOf(b) === e.key.toLowerCase());
      if (it) { e.preventDefault(); it.click(); if (it.classList.contains('has-sub')) requestAnimationFrame(() => { const s = topMenu(); if (s && s !== m) focusFirst(s); }); return true; }
    }
    return false;
  }
  const sm = $('#start-menu');
  if (sm && !sm.hidden) {
    const places = $$('.sm-place', sm), cur = places.indexOf(document.activeElement);
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); const d = e.key === 'ArrowDown' ? 1 : -1; places[cur < 0 ? (d > 0 ? 0 : places.length - 1) : (cur + d + places.length) % places.length].focus(); return true; }
    const openP = p => { p.click(); if (p.classList.contains('has-sub')) requestAnimationFrame(() => { const s = topMenu(); if (s) focusFirst(s); }); };
    if ((e.key === 'ArrowRight' || e.key === 'Enter') && cur >= 0) { e.preventDefault(); if (e.key === 'Enter' || places[cur].classList.contains('has-sub')) openP(places[cur]); return true; }
    if (/^[a-z]$/i.test(e.key) && !e.ctrlKey && !e.altKey) { const p = places.find(b => uOf(b) === e.key.toLowerCase()); if (p) { e.preventDefault(); p.focus(); openP(p); return true; } }
    return false;
  }
  const fb = document.activeElement && document.activeElement.closest && document.activeElement.closest('.w-menu-item');
  if (fb) {
    const bs = $$('.w-menu-item', fb.parentElement), i = bs.indexOf(fb);
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); bs[(i + (e.key === 'ArrowRight' ? 1 : -1) + bs.length) % bs.length].focus(); return true; }
    if (e.key === 'ArrowDown' || e.key === 'Enter') { e.preventDefault(); openBarMenu(fb); return true; }
    if (e.key === 'Escape') { const w = fb.closest('.window'); fb.blur(); if (w) w.focus(); return true; }
    if (/^[a-z]$/i.test(e.key)) { const b = bs.find(x => uOf(x) === e.key.toLowerCase()); if (b) { e.preventDefault(); openBarMenu(b); return true; } }
  }
  return false;
}
let altAlone = false;
function keysOnce() {
  document.addEventListener('keydown', e => {
    if (!on() || $('#desktop').hidden) return;
    altAlone = e.key === 'Alt' && !e.repeat;
    if (e.altKey && /^[a-z]$/i.test(e.key) && !e.ctrlKey) {
      const w = $('.window.active'); const b = w && $$('.w-menu-item', w).find(x => uOf(x) === e.key.toLowerCase());
      if (b) { e.preventDefault(); e.stopPropagation(); openBarMenu(b); return; }
    }
    if (e.key === 'F10' && !e.shiftKey) { const w = $('.window.active'); const b = w && $('.w-menu-item', w); if (b) { e.preventDefault(); A.Menu.closeAll(); b.focus(); } return; }
    if (menuKeys(e)) e.stopPropagation();
  }, true);
  document.addEventListener('keyup', e => {
    if (!on() || e.key !== 'Alt' || !altAlone) return;
    altAlone = false; e.preventDefault();
    const w = $('.window.active'); const b = w && $('.w-menu-item', w); if (!b) return;
    if (A.Menu.isOpen) A.Menu.closeAll(); else if (document.activeElement && document.activeElement.closest('.w-menu')) document.activeElement.blur(); else b.focus();
  }, true);
}

function dress({ id, app, el, body }) {
  if (!on() || el.dataset.w95) return;
  el.dataset.w95 = '1';
  const ic = $('.titlebar > svg', el);
  if (ic) {
    ic.addEventListener('pointerdown', e => { e.stopPropagation(); A.Desk.closeFlyouts(); const w = winOf(el); if (w) A.Desk.focus(w.id); });
    ic.addEventListener('click', e => { e.stopPropagation(); const r = $('.titlebar', el).getBoundingClientRect(); openMenu(() => sysItems(el), r.left, r.bottom, { cls: 'win-menu' }); });
    ic.addEventListener('dblclick', e => { e.stopPropagation(); closeWin(el); });
    ic.setAttribute('data-menu-host', '');
  }
  const bar = $('.titlebar', el);
  bar.setAttribute('data-menu-host', '');
  bar.addEventListener('contextmenu', e => {
    if (!on() || e.target.closest('.wbtn')) return;
    e.preventDefault(); e.stopPropagation();
    const w = winOf(el); if (w) A.Desk.focus(w.id);
    openMenu(() => sysItems(el), e.clientX, e.clientY, { cls: 'win-menu' });
  });
  dragOutline(el); zoomCaption(el);
  if (app !== 'about') cascadePlace(el);
  if (app === 'notepad') dressNotepad(el, body);
  else if (app === 'files' || app === 'computer' || app === 'trash') dressFolder(el, body, id);
  else if (app === 'calc') dressCalc(el, body);
  else if (app === 'mines') dressMines(el, body);
  else if (app === 'paint') dressPaint(el, body);
  else if (app === 'about') dressAbout(el, body, id);
  else if (app === 'settings') { dressSettings(el, body); menuBar(el, genericMenus(el, app)); }
  else if (app === 'browser') { dressBrowser(el, body); menuBar(el, browserMenus(el)); }
  else if (app === 'clock') { dressClock(el, body); menuBar(el, genericMenus(el, app)); }
  else menuBar(el, genericMenus(el, app));
}
const browserMenus = el => [['&File', () => [{ label: '&New Window', act: () => A.Desk.open('browser') }, { label: '&Open...', act: () => { const f = $('form input', el); if (f) f.focus(); } }, { sep: true }, { label: '&Close', act: () => closeWin(el) }]],
  ['&Edit', () => editItems(() => $('form input', el))],
  ['&View', () => [{ label: '&Toolbar', check: true }, { label: '&Address Bar', check: true }, { label: 'Status &Bar', disabled: true }, { sep: true }, { label: '&Refresh', key: 'F5', act: () => { const b = $$('.w95-br-tools button', el)[3]; if (b) b.click(); } }]],
  ['&Go', () => [{ label: '&Back', act: () => $$('.w95-br-tools button', el)[0].click() }, { label: '&Forward', act: () => $$('.w95-br-tools button', el)[1].click() }, { sep: true }, { label: '&Start Page', act: () => $$('.w95-br-tools button', el)[4].click() }]],
  ['F&avorites', () => [{ label: '(Empty)', disabled: true }]],
  ['&Help', () => helpItems('The Internet')]];

/* =====================================================================
   DESKTOP: icons, context menus, keyboard
   ===================================================================== */
function dressIcons() {
  $$('#icons .d-icon').forEach(b => {
    const lab = $('.di-label', b).textContent, ic = $('.di-ic', b);
    ic.innerHTML = lab === 'My Briefcase' ? XTRA.briefcase : (A.ICON[b.dataset.icon] || ic.innerHTML);
    selLayer($('svg', ic));
  });
}
function injectDefs() {
  if ($('#w95-defs')) return;
  const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  s.id = 'w95-defs'; s.setAttribute('aria-hidden', 'true'); s.setAttribute('width', '0'); s.setAttribute('height', '0');
  s.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden';
  // the 50% navy dot pattern laid over a selected icon's own pixels
  s.innerHTML = '<defs><pattern id="w95-dot" width="2" height="2" patternUnits="userSpaceOnUse"><rect width="1" height="1" fill="#000080"/><rect x="1" y="1" width="1" height="1" fill="#000080"/></pattern>'
    + '</defs>';
  document.body.append(s);
}
// Give an icon a hidden copy of its pixels painted with the dot pattern; CSS shows it when selected.
function selLayer(svgEl) {
  if (!svgEl || svgEl.querySelector('.w95-selc')) return;
  const add = (g, pat) => { const c = g.cloneNode(true); c.removeAttribute('class'); c.classList.add('w95-selc'); if (g.classList.contains('S')) c.classList.add('S'); else if (g.classList.contains('L')) c.classList.add('L');
    c.querySelectorAll('path').forEach(x => x.setAttribute('fill', `url(#${pat})`)); g.after(c); };
  const gs = [...svgEl.children].filter(n => n.tagName.toLowerCase() === 'g');
  if (!gs.length) return;
  gs.forEach(g => add(g, 'w95-dot'));
}
const arrangeIcons = () => { const i = $('#icons'); i.classList.remove('refresh'); void i.offsetWidth; i.classList.add('refresh'); };
function cascadeWins(mode) {
  const list = [...A.Desk.wins.values()].filter(w => !w.min), layer = $('#windows'), W = layer.clientWidth, H = layer.clientHeight;
  list.forEach((w, i) => {
    w.el.classList.remove('maximized', 'snapped');
    let r;
    if (mode === 'cascade') r = { x: i * 22, y: i * 22, w: Math.min(W * .6, W - i * 22), h: Math.min(H * .6, H - i * 22) };
    else if (mode === 'h') r = { x: 0, y: Math.round(i * H / list.length), w: W, h: Math.round(H / list.length) };
    else r = { x: Math.round(i * W / list.length), y: 0, w: Math.round(W / list.length), h: H };
    Object.assign(w.el.style, { left: r.x + 'px', top: r.y + 'px', width: r.w + 'px', height: r.h + 'px' });
  });
}
let minimizedAll = null;
function globalOnce() {
  if (window.__era_1995) return;
  window.__era_1995 = true;
  // windows: dress every app window this era opens
  document.addEventListener('deskera:window', e => { if (on()) dress(e.detail); });
  // menus: underline accelerators, bold defaults, radio bullets
  new MutationObserver(recs => { if (!on()) return; recs.forEach(r => r.addedNodes.forEach(n => { if (n.classList && n.classList.contains('menu-list')) fixMenu(n); })); }).observe(document.body, { childList: true });
  // leaving the era: clear our own overlays
  new MutationObserver(() => { if (!on()) $$('.w95-dlg, .w95-dim, .w95-wait').forEach(x => x.remove()); }).observe(document.body, { attributes: true, attributeFilter: ['class'] });
  // the tray clock reads like "10:42 PM"
  setInterval(() => { if (!on()) return; const c = $('.w95-clk'); if (c) c.textContent = fmtClock(new Date()); }, 1000);
  // classic right-click menus on the desktop, the icons and the taskbar
  document.addEventListener('contextmenu', e => {
    if (!on() || $('#desktop').hidden) return;
    const t = e.target;
    const icon = t.closest('.d-icon');
    if (icon) {
      e.preventDefault(); e.stopPropagation(); A.Desk.closeFlyouts();
      $$('.d-icon').forEach(d => d.classList.remove('selected')); icon.classList.add('selected'); icon.focus();
      const id = icon.dataset.app, lab = $('.di-label', icon).textContent;
      const items = [{ label: '\u200b&Open', act: () => A.Desk.open(id) }];
      if (id === 'computer' || id === 'files') items.push({ label: '&Explore', act: () => A.Desk.open(id) }, { label: '&Find...', act: () => A.Desk.open('files') });
      if (id === 'trash') items.push({ label: '&Explore', act: () => A.Desk.open(id) }, { label: 'Empty Recycle &Bin', disabled: true }, { sep: true }, { label: 'Create &Shortcut', disabled: true });
      else items.push({ sep: true }, { label: 'Create &Shortcut', disabled: true }, { label: '&Delete', disabled: true }, { label: 'Rena&me', disabled: true });
      items.push({ sep: true },
        { label: 'P&roperties', act: () => (id === 'computer' ? msgbox('System Properties', 'ErrorOS 95\n4.00.950 B\n\nComputer:\n    Your browser\n    Plenty of RAM', 'info') : msgbox(`${lab} Properties`, lab, 'info')) });
      openMenu(items, e.clientX, e.clientY, { cls: 'ctx' });
      return;
    }
    const task = t.closest('.task');
    if (task) {
      e.preventDefault(); e.stopPropagation();
      const w = [...A.Desk.wins.values()].find(x => x.btn === task); if (!w) return;
      A.Desk.focus(w.id);
      openMenu(() => sysItems(w.el), e.clientX, e.clientY, { cls: 'ctx' });
      return;
    }
    if (t.closest('#taskbar')) {
      e.preventDefault(); e.stopPropagation();
      if (t.closest('#start-btn')) { openMenu([{ label: '\u200b&Open', act: () => A.Desk.open('files') }, { label: '&Explore', act: () => A.Desk.open('files') }, { label: '&Find...', act: () => A.Desk.open('files') }], e.clientX, e.clientY, { cls: 'ctx' }); return; }
      if (t.closest('#clock')) { openMenu([{ label: '&Adjust Date/Time', act: () => A.Desk.toggleFly('#cal-panel', $('#clock')) }, { sep: true }, { label: '&Cascade', act: () => cascadeWins('cascade') }, { label: 'Tile &Horizontally', act: () => cascadeWins('h') }, { label: 'Tile &Vertically', act: () => cascadeWins('v') }, { sep: true }, { label: '&Minimize All Windows', act: () => [...A.Desk.wins.values()].forEach(w => A.Desk.minimize(w.id)) }, { sep: true }, { label: 'P&roperties', act: taskbarProps }], e.clientX, e.clientY, { cls: 'ctx' }); return; }
      if (t.closest('#tray-icons')) { openMenu([{ label: '\u200bAdjust Audio &Properties', act: () => A.Desk.open('settings') }, { label: '&Open Volume Controls', act: () => A.Desk.toggleFly('#qs-panel', $('#tray-icons')) }], e.clientX, e.clientY, { cls: 'ctx' }); return; }
      openMenu([{ label: '&Cascade', act: () => cascadeWins('cascade') }, { label: 'Tile &Horizontally', act: () => cascadeWins('h') }, { label: 'Tile &Vertically', act: () => cascadeWins('v') }, { sep: true },
        minimizedAll ? { label: '&Undo Minimize All', act: () => { minimizedAll.forEach(id => A.Desk.wins.has(id) && A.Desk.restore(id)); minimizedAll = null; } }
          : { label: '&Minimize All Windows', act: () => { minimizedAll = [...A.Desk.wins.values()].filter(w => !w.min).map(w => w.id); minimizedAll.forEach(id => A.Desk.minimize(id)); } },
        { sep: true }, { label: 'P&roperties', act: taskbarProps }], e.clientX, e.clientY, { cls: 'ctx' });
      return;
    }
    if (t.closest('#desktop') && !t.closest('.window, .start-menu, .flyout, .menubar, .w95-dlg, input, textarea')) {
      e.preventDefault(); e.stopPropagation(); A.Desk.closeFlyouts();
      openMenu([
        { label: 'Arrange &Icons', sub: [{ label: 'by &Name', act: arrangeIcons }, { label: 'by &Type', act: arrangeIcons }, { label: 'by Si&ze', act: arrangeIcons }, { label: 'by &Date', act: arrangeIcons }, { sep: true }, { label: '&Auto Arrange', check: true }] },
        { label: 'Line &up Icons', act: arrangeIcons }, { sep: true }, { label: '&Paste', disabled: true }, { label: 'Paste &Shortcut', disabled: true }, { label: '&Undo Delete', disabled: true }, { sep: true },
        { label: 'Ne&w', sub: [{ label: '&Folder', icon: 'folder', disabled: true }, { label: '&Shortcut', icon: 'run', disabled: true }, { sep: true },
          { label: 'Text Document', icon: 'doc', act: () => { let n = 'New Text Document.txt', i = 2; while (A.FS.all()[n]) n = `New Text Document (${i++}).txt`; A.FS.save(n, 'text', ''); A.Desk.open('notepad', n); } },
          { label: 'Bitmap Image', icon: 'pic', act: () => A.Desk.open('paint') }, { label: 'Briefcase', icon: XTRA.briefcase, disabled: true }] }, { sep: true },
        { label: 'P&roperties', act: () => A.Desk.open('settings') }], e.clientX, e.clientY, { cls: 'ctx' });
    }
  }, true);
  // Ctrl+Esc opens Start, like the keyboard shortcut of the time
  document.addEventListener('keydown', e => { if (on() && !$('#desktop').hidden && e.ctrlKey && e.key === 'Escape') { e.preventDefault(); A.Desk.menu(); } });
  startObserver.observe($('#start-menu'), { childList: true, attributes: true, attributeFilter: ['data-view', 'hidden'] });
  keysOnce();
  // clicking the desktop gives it the focus: every caption turns grey and no task button stays pressed
  document.addEventListener('pointerdown', e => {
    if (!on()) return;
    const t = e.target;
    if (t.closest('#desktop') && !t.closest('.window, #taskbar, .start-menu, .flyout, .menu-list, .w95-dlg, .menubar')) {
      $$('.window.active').forEach(w => w.classList.remove('active')); $$('.task.active').forEach(b => b.classList.remove('active'));
    }
  });
  // Date/Time Properties is modal: the window under it goes grey and the dialog gets its own task button
  const cal = $('#cal-panel');
  new MutationObserver(() => {
    const open = on() && !cal.hidden;
    document.body.classList.toggle('w95-modal', open);
    const tb = $('.w95-dt-task');
    if (open && !tb) $('#tasks').append(h('button', { class: 'task active w95-dt-task', type: 'button', html: A.ICON.clock, onclick: () => { const b = $('.w95-btn.def', cal); if (b) b.focus(); } }, h('span', {}, 'Date/Time Properties')));
    if (!open && tb) tb.remove();
  }).observe(cal, { attributes: true, attributeFilter: ['hidden'] });
  // a crowded taskbar drops labels to icons rather than leaving one letter and a dot
  const tasks = $('#tasks');
  const fitTasks = () => { if (!on()) return; $$('.task', tasks).forEach(b => { b.classList.remove('w95-icononly'); if (b.clientWidth < 48) b.classList.add('w95-icononly'); }); };
  new ResizeObserver(fitTasks).observe(tasks);
  new MutationObserver(fitTasks).observe(tasks, { childList: true });
}

/* =====================================================================
   HOOKS
   ===================================================================== */
// The script can arrive after the boot screen is already up: dress it now.
A = window.ErrorOS || null;
if (A && A.ICON) installIcons(A.ICON);
if (on()) { const t = $('#boot .boot-text'); if (t) t.textContent = 'Starting ErrorOS 95...'; }

(window.DeskEraHooks = window.DeskEraHooks || {})['1995'] = {
  boot(api) {
    A = api; installIcons(api.ICON);
    const t = $('#boot .boot-text'); if (t) t.textContent = 'Starting ErrorOS 95...';
  },
  desk(api) {
    A = api; installIcons(api.ICON);
    globalOnce(); injectDefs();
    $$('.w95-dlg, .w95-dim, .w95-wait').forEach(x => x.remove());
    dressIcons(); dressTray(); dressQS(); dressCal();
    const list = $('#sm-places'); if (list) delete list.dataset.w95;
    dressStart();
    $('#start-btn').title = 'Click here to begin.';
  },
};
})();
