/* OS Studio: make your own OS.
   A custom OS is an era object { id: 'u-…', kind, name, year: 'Custom', base, custom: {…} }.
   It reuses its base era's CSS, JS and layout config, then applies overrides (CSS variables and classes on <body>,
   plus a patched DESK_CFG / PHONE_CFG entry) that are all removed again when another era starts.
   Saved in localStorage (deskera.customOS); uploaded wallpapers are downscaled and kept in IndexedDB.
   Loaded before app.js: app.js calls eras(), init(), resolve(), apply(), boot(), after() and clear(). */
(() => {
'use strict';

const KEY = 'deskera.customOS';
const DESK_BASES = ['2021', '2027', '2015', '2007', '2001', '1995', 'm2020', 'm2001', 'm1988', 'l2026g', 'l2026k', 'l2008'];
const PHONE_BASES = ['i2025', 'i2027', 'i2017', 'i2013', 'i2007', 's2026', 'n2026', 'g2026', 'o2026', 'v2026', 'x2026', 'p2023', 'p2014', 'p2011', 'p2009'];
const WALLS = ['2021-wall', '2027-wall', '2027-wall-light', '2015-wall', '2007-wall', '2001-hills', '1995-sky', 'm2020-wall', 'm2001-wall',
  'i2025-wall', 'i2027-wall', 'i2017-wall', 'i2013-wall', 'i2007-earth', 'p2023-wall', 'p2014-wall', 'p2011-wall', 'p2009-wall'];
const GRADS = {
  aurora: ['Aurora', 'linear-gradient(160deg, #0b1a3a 0%, #134e6f 45%, #1fb5a3 80%, #b7f8db 100%)'],
  sunset: ['Sunset', 'linear-gradient(170deg, #2b1055 0%, #7b2f8e 38%, #e8547a 70%, #ffb36b 100%)'],
  ocean: ['Ocean', 'linear-gradient(200deg, #6dd5fa 0%, #2980b9 55%, #0b2a52 100%)'],
  mint: ['Mint', 'linear-gradient(135deg, #e0fff4 0%, #9ff0d0 45%, #3cc6a3 100%)'],
  candy: ['Candy', 'radial-gradient(80% 70% at 20% 20%, #ffd1f0 0%, transparent 60%), radial-gradient(70% 70% at 85% 80%, #b8c6ff 0%, transparent 65%), #f6e7ff'],
  night: ['Night', 'radial-gradient(70% 60% at 70% 20%, #3b3f9e 0%, transparent 65%), radial-gradient(60% 60% at 15% 85%, #5a1f6e 0%, transparent 70%), #07071a'],
  peach: ['Peach', 'linear-gradient(135deg, #ffecd2 0%, #fcb69f 100%)'],
  forest: ['Forest', 'linear-gradient(180deg, #a8e063 0%, #3f8f4a 50%, #12372a 100%)'],
  ember: ['Ember', 'radial-gradient(90% 80% at 50% 110%, #ff7a18 0%, #af002d 45%, #1d0b2e 100%)'],
  slate: ['Slate', 'linear-gradient(180deg, #3a4556 0%, #1c222c 100%)'],
};
const FONTS = {
  base: ['Era default', ''],
  inter: ['Inter', "'Inter', system-ui, sans-serif"],
  unbounded: ['Unbounded', "'Unbounded', system-ui, sans-serif"],
  mono: ['JetBrains Mono', "'JetBrains Mono', ui-monospace, Consolas, monospace"],
  system: ['System UI', "system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif"],
  rounded: ['Rounded', "ui-rounded, 'Nunito', 'Varela Round', system-ui, sans-serif"],
  serif: ['Serif', "Georgia, 'Times New Roman', 'DejaVu Serif', serif"],
  classic: ['Classic', "Tahoma, Verdana, 'DejaVu Sans', sans-serif"],
  casual: ['Casual', "'Comic Neue', 'Comic Sans MS', 'Chalkboard SE', cursive"],
};
const SHAPES = { circle: 'Circle', rounded: 'Rounded', square: 'Square', hex: 'Hexagon', diamond: 'Diamond', drop: 'Drop' };
const ICON_STYLES = { base: 'Era default', rounded: 'Rounded', circle: 'Circle', square: 'Square' };
const SWATCH = ['#3b82f6', '#6c5ce7', '#a855f7', '#ec4899', '#ef4444', '#f97316', '#eab308', '#22c55e', '#14b8a6', '#0ea5e9', '#64748b', '#111827'];
/* What each base looks like, for the live preview and thumbnails (approximate, our own drawing). */
const LOOK = {
  '1995': { lay: 'win', wall: 'url(eras/1995-sky.webp)', bar: '#c0c0c0', barS: '#c0c0c0', fg: '#000', win: '#c0c0c0', title: 'linear-gradient(90deg,#000080,#1084d0)', tfg: '#fff', r: 0, acc: '#000080', font: 'Tahoma, Verdana, sans-serif' },
  '2001': { lay: 'win', wall: 'url(eras/2001-hills.webp)', bar: 'linear-gradient(#3f8cf3,#245edb 12%,#1941a5)', barS: 'linear-gradient(#3f8cf3,#245edb 12%,#1941a5)', fg: '#fff', win: '#ece9d8', title: 'linear-gradient(#3d95ff,#0a5ae6 20%,#0a3fbf)', tfg: '#fff', r: 7, acc: '#0a58d0', font: 'Tahoma, Verdana, sans-serif' },
  '2007': { lay: 'win', wall: 'url(eras/2007-wall.webp)', bar: 'rgba(12,22,34,.72)', barS: '#0e1823', fg: '#fff', win: '#e4ecf4', title: 'rgba(150,190,220,.85)', tfg: '#0c1a26', r: 7, acc: '#2aa3e0' },
  '2015': { lay: 'win', wall: 'url(eras/2015-wall.webp)', bar: 'rgba(16,16,20,.9)', barS: '#101014', fg: '#fff', win: '#fff', title: '#fff', tfg: '#000', r: 0, acc: '#0078d7' },
  '2021': { lay: 'win', center: true, wall: 'url(eras/2021-wall.webp)', bar: 'rgba(240,243,250,.82)', barS: '#eef1f7', fg: '#1b1b1f', win: '#f6f7fb', title: '#f6f7fb', tfg: '#1b1b1f', r: 8, acc: '#3b82f6' },
  '2027': { lay: 'win', center: true, float: true, wall: 'url(eras/2027-wall.webp)', bar: 'rgba(30,32,66,.72)', barS: '#1a1c3a', fg: '#fff', win: 'rgba(22,24,50,.92)', title: 'rgba(22,24,50,.92)', tfg: '#f2f3ff', r: 16, acc: '#8c9bff' },
  m1988: { lay: 'mac', noDock: true, wall: 'repeating-conic-gradient(#fff 0 25%, #000 0 50%) 0 0 / 4px 4px', bar: '#fff', barS: '#fff', fg: '#000', win: '#fff', title: '#fff', tfg: '#000', r: 0, acc: '#000', font: 'Chicago, Geneva, monospace' },
  m2001: { lay: 'mac', wall: 'url(eras/m2001-wall.webp)', bar: 'rgba(255,255,255,.45)', barS: '#e6e9ef', fg: '#000', win: '#ececec', title: 'linear-gradient(#f4f4f4,#cfcfcf)', tfg: '#222', r: 6, acc: '#3d7bd9', menu: 'linear-gradient(#fff,#e6e6e6)' },
  m2020: { lay: 'mac', wall: 'url(eras/m2020-wall.webp)', bar: 'rgba(255,255,255,.32)', barS: '#e9e6f0', fg: '#111', win: '#f2f2f4', title: '#e8e8ea', tfg: '#111', r: 10, acc: '#0a84ff', menu: 'rgba(255,255,255,.4)' },
  p2009: { lay: 'droid', wall: 'url(eras/p2009-wall.webp)', bar: 'rgba(0,0,0,.45)', barS: '#222', fg: '#fff', r: 6, ic: 4, acc: '#7cb342' },
  p2011: { lay: 'droid', wall: 'url(eras/p2011-wall.webp)', bar: 'rgba(0,0,0,.35)', barS: '#111', fg: '#fff', r: 2, ic: 2, acc: '#33b5e5' },
  p2014: { lay: 'droid', wall: 'url(eras/p2014-wall.webp)', bar: 'rgba(255,255,255,.18)', barS: '#3f51b5', fg: '#fff', r: 2, ic: 50, acc: '#009688' },
  p2023: { lay: 'droid', wall: 'url(eras/p2023-wall.webp)', bar: 'rgba(255,255,255,.35)', barS: '#e8def8', fg: '#1c1b1f', r: 24, ic: 50, acc: '#6750a4' },
  i2007: { lay: 'ios', wall: 'url(eras/i2007-earth.webp)', bar: 'linear-gradient(rgba(255,255,255,.4),rgba(255,255,255,.12))', barS: '#8d99a8', fg: '#fff', r: 10, ic: 22, acc: '#2f6fd6' },
  i2013: { lay: 'ios', wall: 'url(eras/i2013-wall.webp)', bar: 'rgba(255,255,255,.35)', barS: '#d7dce4', fg: '#fff', r: 12, ic: 23, acc: '#007aff' },
  i2017: { lay: 'ios', wall: 'url(eras/i2017-wall.webp)', bar: 'rgba(255,255,255,.3)', barS: '#d7dce4', fg: '#fff', r: 14, ic: 23, acc: '#007aff' },
  i2025: { lay: 'ios', wall: 'url(eras/i2025-wall.webp)', bar: 'rgba(255,255,255,.28)', barS: '#d9dbe6', fg: '#fff', r: 26, ic: 23, acc: '#0a84ff' },
  i2027: { lay: 'ios', wall: 'url(eras/i2027-wall.webp)', bar: 'rgba(255,255,255,.22)', barS: '#2a2440', fg: '#fff', r: 28, ic: 23, acc: '#7f7bff' },
  l2008: { lay: 'win', wall: 'url(eras/l2008-wall.webp)', bar: 'linear-gradient(#e8e4dc,#cfc9bd)', barS: '#d8d2c6', fg: '#222', win: '#efebe7', title: 'linear-gradient(#f0ece6,#d6d0c4)', tfg: '#222', r: 6, acc: '#e07b39' },
  l2026g: { lay: 'mac', noDock: true, wall: 'url(eras/l2026g-wall.webp)', bar: '#000', barS: '#000', fg: '#fff', win: '#fafafa', title: '#ebebeb', tfg: '#222', r: 12, acc: '#3584e4' },
  l2026k: { lay: 'win', wall: 'url(eras/l2026k-wall.webp)', bar: 'rgba(32,35,40,.9)', barS: '#202328', fg: '#fff', win: '#fcfcfc', title: '#dee0e2', tfg: '#232629', r: 6, acc: '#3daee9' },
  s2026: { lay: 'droid', wall: 'url(eras/s2026-wall.webp)', bar: 'rgba(255,255,255,.22)', barS: '#1d2433', fg: '#fff', r: 26, ic: 30, acc: '#4b7bff' },
  n2026: { lay: 'droid', wall: 'url(eras/n2026-wall.webp)', bar: 'rgba(0,0,0,.5)', barS: '#111', fg: '#fff', r: 18, ic: 50, acc: '#d71921', font: 'ui-monospace, monospace' },
  g2026: { lay: 'droid', wall: 'url(eras/g2026-wall.webp)', bar: 'rgba(255,255,255,.3)', barS: '#e3e8f5', fg: '#fff', r: 28, ic: 50, acc: '#4f6bed' },
  o2026: { lay: 'droid', wall: 'url(eras/o2026-wall.webp)', bar: 'rgba(255,255,255,.25)', barS: '#e7f0ec', fg: '#fff', r: 24, ic: 28, acc: '#16a37a' },
  v2026: { lay: 'droid', wall: 'url(eras/v2026-wall.webp)', bar: 'rgba(255,255,255,.25)', barS: '#e5ebff', fg: '#fff', r: 24, ic: 30, acc: '#415fff' },
  x2026: { lay: 'droid', wall: 'url(eras/x2026-wall.webp)', bar: 'rgba(255,255,255,.22)', barS: '#f3ece6', fg: '#fff', r: 24, ic: 28, acc: '#ff6900' },
};
const PRESETS = [
  { key: 'bottom', label: 'Bottom taskbar', kind: 'desk', base: '2021', bar: 'bottom' },
  { key: 'top', label: 'Top taskbar', kind: 'desk', base: '2015', bar: 'top' },
  { key: 'dock', label: 'Top menu bar + dock', kind: 'desk', base: 'm2020', bar: 'bottom' },
  { key: 'classic', label: 'Classic', kind: 'desk', base: '1995', bar: 'bottom' },
  { key: 'phone', label: 'Phone', kind: 'phone', base: 'i2025' },
  { key: 'robot', label: 'Phone with app drawer', kind: 'phone', base: 'p2023' },
];

/* ---------- tiny helpers (app.js's API arrives in init) ---------- */
let API = null, ERAS = null;
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
function el(tag, props, ...kids) {
  const n = document.createElement(tag);
  for (const [k, v] of Object.entries(props || {})) {
    if (v == null || v === false) continue;
    if (k === 'class') n.className = v;
    else if (k === 'html') n.innerHTML = v;
    else if (k === 'style') { for (const [sk, sv] of Object.entries(v)) { if (sk.startsWith('--')) n.style.setProperty(sk, sv); else n.style[sk] = sv; } }
    else if (k.startsWith('on')) n.addEventListener(k.slice(2), v);
    else n.setAttribute(k, v === true ? '' : v);
  }
  for (const kid of kids.flat()) if (kid != null && kid !== false) n.append(kid.nodeType ? kid : document.createTextNode(kid));
  return n;
}
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const HEX = /^#[0-9a-f]{6}$/i;
const col = (v, d) => (typeof v === 'string' && HEX.test(v) ? v.toLowerCase() : d);
const txt = (v, n, d = '') => (typeof v === 'string' ? v.replace(/[\u0000-\u001f<>]/g, '').trim().slice(0, n) : d);
const toast = m => (API ? API.toast(m) : console.log(m));
const uid = () => 'u-' + Date.now().toString(36).slice(-5) + Math.random().toString(36).slice(2, 6);
const isApp = id => typeof id === 'string' && /^[a-z]{2,12}$/.test(id) && (!API || !!API.APPS[id] || id === 'launch');
const graphemes = (s, n) => {
  if (window.Intl && Intl.Segmenter) return [...new Intl.Segmenter().segment(s)].slice(0, n).map(x => x.segment).join('');
  return [...s].slice(0, n).join('');
};
const baseIds = kind => (kind === 'phone' ? PHONE_BASES : DESK_BASES).filter(id => LOOK[id] && (!ERAS || baseEra(id)));
const baseEra = id => (ERAS || []).find(e => e.id === id && !e.custom);
const barOptions = base => (LOOK[base].lay === 'win' ? ['bottom', 'top'] : LOOK[base].lay === 'mac' ? (LOOK[base].noDock ? ['bottom'] : ['bottom', 'left']) : []);

/* ---------- the config model ---------- */
function fresh(kind = 'desk', base) {
  base = base || (kind === 'phone' ? 'i2025' : '2021');
  return {
    v: 1, id: '', kind, base, name: kind === 'phone' ? 'My Phone' : 'My OS',
    logo: { shape: 'rounded', bg: '#6c5ce7', fg: '#ffffff', text: 'M' },
    wall: { type: 'grad', v: 'aurora' }, accent: '#6c5ce7', mode: 'base', radius: null, font: 'base', glass: true, iconStyle: 'base',
    bar: 'bottom', pins: null, icons: null, boot: { text: '', bg: '#0b0b14', fg: '#ffffff' },
  };
}
/* Validate everything that comes from storage, a link or a file. Colours must be #rrggbb, ids from fixed lists. */
function clean(c) {
  if (!c || typeof c !== 'object') return null;
  const kind = c.kind === 'phone' ? 'phone' : 'desk';
  const d = fresh(kind);
  d.id = typeof c.id === 'string' && /^u-[a-z0-9-]{3,24}$/.test(c.id) ? c.id : '';
  d.base = baseIds(kind).includes(c.base) ? c.base : d.base;
  d.name = txt(c.name, 28) || d.name;
  const L = c.logo || {};
  d.logo = { shape: SHAPES[L.shape] ? L.shape : 'rounded', bg: col(L.bg, '#6c5ce7'), fg: col(L.fg, '#ffffff'), text: graphemes(txt(L.text, 16, ''), 2) };
  const W = c.wall || {};
  if (W.type === 'grad' && GRADS[W.v]) d.wall = { type: 'grad', v: W.v };
  else if (W.type === 'solid') d.wall = { type: 'solid', v: col(W.v, '#1f2937') };
  else if (W.type === 'era' && WALLS.includes(W.v)) d.wall = { type: 'era', v: W.v };
  else if (W.type === 'base') d.wall = { type: 'base' };
  else if (W.type === 'img') {
    d.wall = { type: 'img' };
    const okData = s => typeof s === 'string' && /^data:image\/(jpeg|webp|png);base64,[a-z0-9+/=]+$/i.test(s);
    if (okData(W.small) && W.small.length < 40000) d.wall.small = W.small;
    if (okData(W.data) && W.data.length < 3000000) d.wall.data = W.data;
  }
  d.accent = c.accent === '' ? '' : col(c.accent, d.accent);
  d.mode = ['base', 'light', 'dark'].includes(c.mode) ? c.mode : 'base';
  d.radius = c.radius == null || c.radius === '' ? null : Math.max(0, Math.min(28, Math.round(+c.radius || 0)));
  d.font = FONTS[c.font] ? c.font : 'base';
  d.glass = c.glass !== false;
  d.iconStyle = ICON_STYLES[c.iconStyle] ? c.iconStyle : 'base';
  d.bar = barOptions(d.base).includes(c.bar) ? c.bar : 'bottom';
  const list = (a, n) => (Array.isArray(a) ? [...new Set(a.filter(isApp))].slice(0, n) : null);
  d.pins = list(c.pins, 14);
  d.icons = list(c.icons, 24);
  const B = c.boot || {};
  d.boot = { text: txt(B.text, 60), bg: col(B.bg, '#0b0b14'), fg: col(B.fg, '#ffffff') };
  if (typeof c.created === 'number') d.created = c.created;
  return d;
}
let lib = [];
function loadLib() { try { const a = JSON.parse(localStorage.getItem(KEY) || '[]'); return Array.isArray(a) ? a.map(clean).filter(x => x && x.id) : []; } catch { return []; } }
function persist() {
  try { localStorage.setItem(KEY, JSON.stringify(lib.map(c => { const o = { ...c, wall: { ...c.wall } }; delete o.wall.data; delete o.wall.small; return o; }))); return true; }
  catch { toast('Not enough space in this browser to save'); return false; }
}
function toEra(c, temp) {
  const b = baseEra(c.base);
  return { id: c.id, kind: c.kind, name: c.name, year: 'Custom', blurb: 'Your own OS, built on ' + (b ? b.name + ' · ' + b.year : 'ErrorOS') + '.', base: c.base, custom: c, mac: !!(b && b.mac), temp: !!temp };
}
function syncEras() {
  if (!ERAS) return;
  for (let i = ERAS.length - 1; i >= 0; i--) if (ERAS[i].custom && !ERAS[i].temp) ERAS.splice(i, 1);
  ERAS.push(...lib.map(c => toEra(c)));
}

/* ---------- wallpapers in IndexedDB (one per OS, downscaled) ---------- */
const imgs = new Map(); // id -> object URL or data URL
const idb = (() => {
  let p = null;
  const open = () => p || (p = new Promise((res, rej) => {
    if (!window.indexedDB) return rej(new Error('no idb'));
    const r = indexedDB.open('erroros-studio', 1);
    r.onupgradeneeded = () => r.result.createObjectStore('img');
    r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error);
  }));
  const run = (mode, fn) => open().then(db => new Promise((res, rej) => {
    const t = db.transaction('img', mode), q = fn(t.objectStore('img'));
    t.oncomplete = () => res(q && q.result); t.onerror = () => rej(t.error);
  }));
  return { get: k => run('readonly', s => s.get(k)).catch(() => null), put: (k, v) => run('readwrite', s => s.put(v, k)), del: k => run('readwrite', s => s.delete(k)).catch(() => {}) };
})();
function imgURL(id) {
  if (imgs.has(id)) return Promise.resolve(imgs.get(id));
  return idb.get(id).then(b => { if (!b) return null; const u = URL.createObjectURL(b); imgs.set(id, u); return u; });
}
async function setImg(id, blob) {
  if (imgs.has(id) && imgs.get(id).startsWith('blob:')) URL.revokeObjectURL(imgs.get(id));
  imgs.set(id, URL.createObjectURL(blob));
  try { await idb.put(id, blob); } catch { toast('Could not store the picture; it will last until you reload'); }
}
async function dropImg(id) { if (imgs.has(id) && imgs.get(id).startsWith('blob:')) URL.revokeObjectURL(imgs.get(id)); imgs.delete(id); await idb.del(id); }
const dataToBlob = d => { const [h, b] = d.split(','); const bin = atob(b); const a = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) a[i] = bin.charCodeAt(i); return new Blob([a], { type: h.slice(5, h.indexOf(';')) }); };
const blobToData = b => new Promise(r => { const f = new FileReader(); f.onload = () => r(f.result); f.onerror = () => r(null); f.readAsDataURL(b); });
const canvasBlob = (c, type, q) => new Promise(r => c.toBlob(r, type, q));
/* Downscale any picture to at most `max` px on the long side and about `budget` bytes. WebP when the browser can, else JPEG. */
async function shrink(src, max, budget) {
  const im = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = src; });
  let w = im.naturalWidth, h = im.naturalHeight;
  for (let pass = 0; pass < 6; pass++) {
    const s = Math.min(1, max / Math.max(w, h));
    const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w * s)); c.height = Math.max(1, Math.round(h * s));
    c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
    for (const q of [.82, .68, .52]) {
      let b = await canvasBlob(c, 'image/webp', q);
      if (!b || b.type !== 'image/webp') b = await canvasBlob(c, 'image/jpeg', q);
      if (b && b.size <= budget) return b;
    }
    max = Math.round(max * .75);
  }
  return null;
}

/* ---------- drawing: logo, wallpaper CSS, thumbnails ---------- */
const SHAPE_SVG = {
  circle: '<circle cx="50" cy="50" r="48"/>', rounded: '<rect x="2" y="2" width="96" height="96" rx="26"/>', square: '<rect x="4" y="4" width="92" height="92" rx="5"/>',
  hex: '<path d="M50 2l42 24v48L50 98 8 74V26z"/>', diamond: '<path d="M50 1l49 49-49 49L1 50z"/>', drop: '<path d="M50 2C74 28 90 47 90 63a40 40 0 0 1-80 0C10 47 26 28 50 2z"/>',
};
function logoSVG(L, cls = 'cos-logo') {
  const n = [...(L.text || '')].length, fs = n > 1 ? 40 : 56, y = L.shape === 'drop' ? 62 : 52;
  return `<svg class="${cls}" viewBox="0 0 100 100" aria-hidden="true"><g fill="${L.bg}">${SHAPE_SVG[L.shape] || SHAPE_SVG.rounded}</g>` +
    (L.text ? `<text x="50" y="${y}" text-anchor="middle" dominant-baseline="central" font-size="${fs}" font-weight="700" font-family="Inter, system-ui, sans-serif" fill="${L.fg}">${esc(L.text)}</text>` : '') + '</svg>';
}
let draftImgURL = null; // the picture being edited in the studio (not saved yet)
function wallCSS(c, forId) {
  const W = c.wall;
  if (W.type === 'grad') return GRADS[W.v][1];
  if (W.type === 'solid') return W.v;
  if (W.type === 'era') return `url("eras/${W.v}.webp")`;
  if (W.type === 'img') {
    const u = forId === '@draft' ? draftImgURL : imgs.get(forId || c.id) || W.small;
    if (u) return `url("${u}")`;
    return `linear-gradient(135deg, ${c.accent || '#6c5ce7'}, #111)`;
  }
  return LOOK[c.base].wall;
}
const bgOf = css => (/^url\(/.test(css) ? css + ' center / cover no-repeat' : css);
function thumb(e) {
  const c = e.custom, Lk = LOOK[c.base];
  const t = el('div', { class: 'thumb cos-thumb ' + (c.kind === 'phone' ? 'phone' : 'lay-' + Lk.lay) + ' bar-' + c.bar });
  const scr = el('span', { class: 'ct-scr', style: { background: bgOf(wallCSS(c, e.id)) } });
  if (c.kind === 'phone') scr.append(el('span', { class: 'ct-dock' }));
  else {
    if (Lk.lay === 'mac') scr.append(el('span', { class: 'ct-menu' }));
    if (!(Lk.lay === 'mac' && Lk.noDock)) scr.append(el('span', { class: 'ct-bar' + (Lk.float || Lk.lay === 'mac' ? ' float' : '') }));
    scr.append(el('span', { class: 'ct-win', style: { borderRadius: Math.min(8, c.radius == null ? Lk.r : c.radius) + 'px' } }));
  }
  t.append(scr, el('span', { class: 'ct-logo', html: logoSVG(c.logo, 'ct-svg') }));
  return t;
}
/* Ring panel (ring.js): wallpaper plus the logo */
function paint(b, e) {
  b.style.background = bgOf(wallCSS(e.custom, e.id));
  b.classList.add('cos-ring');
  b.insertAdjacentHTML('afterbegin', logoSVG(e.custom.logo, 'cos-ring-logo'));
}

/* =====================================================================
   RUNNING A CUSTOM OS: resolve → apply (before build) → boot → after (after build + hooks) → clear
   ===================================================================== */
let ORIG = null, active = null, menuObs = null;
const B = () => document.body, H = document.documentElement;
function resolve(e0) {
  const c = e0.custom, b = baseEra(c.base) || baseEra(baseIds(c.kind)[0]);
  return Object.assign({}, b, { name: c.name, year: 'Custom', blurb: e0.blurb, custom: c, uid: e0.id });
}
function iconEntry(o, id) {
  const hit = (o.icons || []).find(x => x[0] === id);
  if (hit) return hit;
  if (id === 'trash' && o.mac) return ['trash', 'Trash'];
  if (id === 'computer' && o.mac) return ['computer', 'Hard Disk', 'disk'];
  return [id, API.APPS[id] ? API.APPS[id].name : id];
}
function apply(e) {
  clear();
  active = e;
  const c = e.custom, body = B(), cls = ['custom-os'], st = {};
  if (c.wall.type !== 'base') { cls.push('cos-wall'); st['--cos-wall'] = wallCSS(c, e.uid); }
  if (c.accent) { cls.push('cos-accent'); st['--cos-accent'] = c.accent; st['--accent'] = c.accent; }
  if (c.radius != null) { cls.push('cos-rad'); st['--cos-r'] = c.radius + 'px'; }
  if (c.font !== 'base') { cls.push('cos-font'); st['--cos-font'] = FONTS[c.font][1]; }
  if (c.iconStyle !== 'base') cls.push('cos-ic', 'cos-ic-' + c.iconStyle);
  if (c.mode !== 'base') cls.push('cos-skin', 'cos-' + c.mode);
  if (!c.glass) { cls.push('cos-solid'); if (!H.classList.contains('perf-lite')) H.classList.add('perf-lite', 'cos-lite'); }
  if (e.kind === 'desk' && c.bar !== 'bottom' && barOptions(c.base).includes(c.bar)) cls.push('cos-bar-' + c.bar);
  st['--cos-boot-bg'] = c.boot.bg; st['--cos-boot-fg'] = c.boot.fg;
  body.classList.add(...cls);
  for (const [k, v] of Object.entries(st)) body.style.setProperty(k, v);
  if (c.wall.type === 'img' && !imgs.has(e.uid) && !c.wall.small) imgURL(e.uid).then(u => { if (u && active === e) body.style.setProperty('--cos-wall', `url("${u}")`); });
  // layout config: patch a copy of the base era's entry; clear() puts the original back
  if (e.kind === 'desk') {
    const o = ORIG.desk[c.base] || {}, n = Object.assign({}, o);
    const pins = c.pins && c.pins.filter(id => API.APPS[id] || (id === 'launch' && c.base === 'm2020'));
    if (pins) { if (o.mac) n.dock = pins.filter(id => id !== 'trash'); else n.pins = pins.filter(id => id !== 'launch'); }
    if (c.icons) n.icons = c.icons.filter(id => API.APPS[id]).map(id => iconEntry(o, id));
    API.DESK_CFG[c.base] = n;
  } else {
    const o = ORIG.phone[c.base] || {}, n = Object.assign({}, o);
    if (c.icons) n.grid = c.icons.filter(id => API.APPS[id]);
    if (c.pins) {
      const dock = c.pins.filter(id => API.APPS[id]).slice(0, phoneDockMax(c.base));
      const di = (o.dock || []).indexOf('@drawer');
      if (di >= 0) dock.splice(Math.min(di, dock.length), 0, '@drawer');
      n.dock = dock;
    }
    if (o.carrier) n.carrier = c.name.slice(0, 14);
    API.PHONE_CFG[c.base] = n;
  }
}
const phoneDockMax = base => Math.max(2, ((ORIG && ORIG.phone[base] ? ORIG.phone[base].dock : []) || []).filter(x => x !== '@drawer').length);
function bootScreen(e) {
  const c = e.custom, boot = $('#boot');
  $$('.cos-boot', boot).forEach(n => n.remove());
  boot.append(el('div', { class: 'cos-boot' },
    el('span', { class: 'cos-boot-logo', html: logoSVG(c.logo) }),
    el('b', { class: 'cos-boot-name' }, c.name),
    el('span', { class: 'cos-boot-bar' }, el('i')),
    el('span', { class: 'cos-boot-text' }, c.boot.text || 'Starting ' + c.name + '…')));
}
/* Luminance of an element's own background (solid or first gradient stop); null when it has none. */
function lum(n) {
  const cs = getComputedStyle(n);
  const rgb = s => { const m = s && s.match(/rgba?\(([^)]+)\)/); if (!m) return null; const p = m[1].split(/[ ,/]+/).filter(Boolean).map(parseFloat); return [p[0], p[1], p[2], p.length > 3 ? p[3] : 1]; };
  let v = rgb(cs.backgroundColor);
  if (!v || v[3] < .12) v = rgb(cs.backgroundImage);
  if (!v || v[3] < .12) return null;
  return (.2126 * v[0] + .7152 * v[1] + .0722 * v[2]) / 255;
}
/* Light / Dark mode: surfaces that are the wrong way round are inverted (colour art inside is inverted back). */
function skin(n, alt) {
  if (!n || !active || active.custom.mode === 'base') return;
  let L = alt ? lum(alt) : null; // an app's content area decides first, then its frame
  if (L == null) L = lum(n);
  if (L == null) return;
  const dark = active.custom.mode === 'dark';
  n.classList.toggle('cos-inv', dark ? L > .55 : L < .42);
}
function measureBar() {
  const body = B(), bar = $('#taskbar');
  if (!active || active.kind !== 'desk' || !bar) return;
  if (body.classList.contains('cos-bar-top')) {
    body.classList.remove('cos-bar-top');
    const r = bar.getBoundingClientRect();
    body.classList.add('cos-bar-top');
    body.style.setProperty('--cos-bh', Math.round(r.height) + 'px');
    body.style.setProperty('--cos-bgap', Math.max(0, Math.round(innerHeight - r.bottom)) + 'px');
  }
  if (body.classList.contains('cos-bar-left')) {
    const r = bar.getBoundingClientRect();
    body.style.setProperty('--cos-bw', Math.round(r.right + 6) + 'px');
  }
}
function after(e) {
  if (!active || e.custom !== active.custom) return;
  const c = e.custom;
  if (e.kind === 'desk') {
    $$('#desktop .logo-mark').forEach(m => { $$('.cos-logo', m).forEach(x => x.remove()); m.insertAdjacentHTML('beforeend', logoSVG(c.logo)); });
    measureBar();
    if (c.mode !== 'base') {
      ['#taskbar', '#start-menu', '#qs-panel', '#cal-panel', '#menubar', '#taskview'].forEach(s => skin($(s)));
      $$('#windows .window').forEach(w => skin(w, $('.body', w)));
    }
  } else {
    const stage = $('#phonestage');
    if (c.accent) stage.style.setProperty('--p-accent', c.accent);
    // icon style on art-only icons (transparent tile): give them a tile to shape
    const ic = $('.p-app-ic .ic', stage);
    if (c.iconStyle !== 'base' && ic) { const v = getComputedStyle(ic).backgroundColor.match(/[\d.]+/g); B().classList.toggle('cos-ic-fill', !v || (v.length > 3 && +v[3] < .1)); }
    if (c.mode !== 'base') ['.p-shade', '.p-drawer'].forEach(s => skin($(s, stage)));
  }
}
function clear() {
  const body = B();
  if (!body) return;
  body.classList.remove(...[...body.classList].filter(k => k === 'custom-os' || k.startsWith('cos-')));
  [...body.style].filter(p => p.startsWith('--cos-') || p === '--accent').forEach(p => body.style.removeProperty(p));
  if (H.classList.contains('cos-lite')) H.classList.remove('perf-lite', 'cos-lite');
  if (ORIG && API) { Object.assign(API.DESK_CFG, ORIG.desk); Object.assign(API.PHONE_CFG, ORIG.phone); }
  $$('#desktop .logo-mark > .cos-logo, #boot .cos-boot').forEach(n => n.remove());
  $$('.cos-inv').forEach(n => n.classList.remove('cos-inv'));
  active = null;
}

/* =====================================================================
   START PAGE: "Create your own OS" + your saved OSes
   ===================================================================== */
const ICONS = {
  edit: '<svg viewBox="0 0 24 24"><path d="M4 20l1-4.5L15.5 5a2 2 0 0 1 3 3L8 18.5z"/></svg>',
  copy: '<svg viewBox="0 0 24 24"><rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/></svg>',
  share: '<svg viewBox="0 0 24 24"><circle cx="6" cy="12" r="2.2"/><circle cx="17.5" cy="6" r="2.2"/><circle cx="17.5" cy="18" r="2.2"/><path d="M8 11l7.5-4M8 13l7.5 4"/></svg>',
  down: '<svg viewBox="0 0 24 24"><path d="M12 4v11M7 10.5l5 5 5-5M5 20h14"/></svg>',
  up: '<svg viewBox="0 0 24 24"><path d="M12 16V5M7 9.5l5-5 5 5M5 20h14"/></svg>',
  del: '<svg viewBox="0 0 24 24"><path d="M4.5 6.5h15M9.5 6.5V4.5h5v2M6.5 6.5l1 13.5h9l1-13.5"/></svg>',
  play: '<svg viewBox="0 0 24 24"><path d="M8 5.5v13l10.5-6.5z" fill="currentColor"/></svg>',
  plus: '<svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>',
  x: '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg>',
};
const motionOK = () => !matchMedia('(prefers-reduced-motion: reduce)').matches && !document.body.classList.contains('no-motion');
function go(e) { (window.ErrorOSWarp && motionOK() ? window.ErrorOSWarp(e) : Promise.resolve()).then(() => API.start(e.id)); }
function card(c) {
  const e = ERAS.find(x => x.id === c.id) || toEra(c);
  const b = baseEra(c.base);
  const act = (icon, label, fn, cls) => el('button', { class: 'cos-act' + (cls ? ' ' + cls : ''), type: 'button', title: label, 'aria-label': label + ' ' + c.name, html: ICONS[icon], onclick: ev => { ev.stopPropagation(); fn(); } });
  return el('div', { class: 'era-card cos-card', 'data-id': c.id, role: 'group', 'aria-label': c.name },
    el('button', { class: 'cos-main', type: 'button', 'aria-label': 'Start ' + c.name, onclick: () => go(e) },
      thumb(e), el('strong', {}, c.name), el('span', {}, (c.kind === 'phone' ? 'Phone' : 'Desktop') + ' · built on ' + (b ? b.name + ' ' + b.year : c.base))),
    el('div', { class: 'cos-acts' },
      act('play', 'Start', () => go(e), 'go'), act('edit', 'Edit', () => openStudio(c.id)), act('copy', 'Duplicate', () => duplicate(c.id)),
      act('share', 'Share', () => share(c)), act('down', 'Export', () => exportOS([c])), act('del', 'Delete', () => remove(c.id), 'danger')));
}
function renderGrid() {
  const g = $('#custom-grid');
  if (!g) return;
  const create = el('button', { class: 'era-card cos-create', type: 'button', onclick: () => openStudio() },
    el('span', { class: 'cos-create-art', 'aria-hidden': 'true' }, el('span', { class: 'cc-plus', html: ICONS.plus })),
    el('strong', {}, 'Create your own OS'),
    el('span', {}, 'Pick a layout, then your name, logo, wallpaper, colours, apps and boot screen. Share it with a link.'));
  g.replaceChildren(create, ...lib.map(card));
  let tools = $('#cos-tools');
  if (!tools) {
    tools = el('p', { id: 'cos-tools', class: 'cos-tools' },
      el('button', { type: 'button', class: 'cos-link', onclick: () => importOS() }, el('span', { html: ICONS.up }), 'Import from a file'),
      el('button', { type: 'button', class: 'cos-link', id: 'cos-export-all', onclick: () => exportOS(lib) }, el('span', { html: ICONS.down }), 'Export all'));
    g.after(tools);
  }
  $('#cos-export-all').hidden = lib.length < 2;
}
function refresh() {
  syncEras(); renderGrid();
  if (window.ErrorOSRing && window.ErrorOSRing.rebuild) window.ErrorOSRing.rebuild();
}
async function duplicate(id) {
  const c = lib.find(x => x.id === id); if (!c) return;
  const d = clean(JSON.parse(JSON.stringify(c)));
  d.id = uid(); d.name = (c.name + ' copy').slice(0, 28); d.created = Date.now();
  if (c.wall.type === 'img') { const b = await idb.get(c.id); if (b) await setImg(d.id, b); }
  lib.push(d); if (persist()) { refresh(); toast('Duplicated ' + c.name); }
}
async function remove(id) {
  const c = lib.find(x => x.id === id); if (!c) return;
  if (!confirm('Delete "' + c.name + '"? This cannot be undone.')) return;
  lib = lib.filter(x => x.id !== id); persist(); await dropImg(id); refresh(); toast('Deleted ' + c.name);
}

/* ---------- share links and files ---------- */
const b64u = s => btoa(String.fromCharCode(...new TextEncoder().encode(s))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const unb64u = s => new TextDecoder().decode(Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), ch => ch.charCodeAt(0)));
async function payload(c, srcId) {
  const o = JSON.parse(JSON.stringify(c)); delete o.id; delete o.created;
  if (c.wall.type === 'img') {
    const u = srcId === '@draft' ? draftImgURL : imgs.get(srcId || c.id) || (await imgURL(srcId || c.id)) || c.wall.small;
    o.wall = { type: 'img' };
    if (u) { for (const m of [320, 220]) { const b = await shrink(u, m, 14000).catch(() => null); if (b) { o.wall.small = await blobToData(b); break; } } }
    if (!o.wall.small) o.wall = { type: 'grad', v: 'night' };
  }
  return o;
}
async function share(c, srcId) {
  const o = await payload(c, srcId);
  const url = location.href.split('#')[0].split('?')[0] + '#os=' + b64u(JSON.stringify(o));
  const field = el('input', { class: 'cos-field', readonly: true, value: url, 'aria-label': 'Share link', onfocus: e => e.target.select() });
  const note = c.wall.type === 'img' ? (o.wall.type === 'img' ? 'Your wallpaper photo is included in low quality.' : 'Your wallpaper photo is too big for a link, so the link uses a gradient. Use Export for the full picture.') : 'Anyone who opens the link can try it or save it.';
  const done = el('span', { class: 'cos-copied', 'aria-live': 'polite' });
  const copy = () => {
    const ok = () => { done.textContent = 'Link copied'; };
    if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(url).then(ok, () => { field.select(); document.execCommand('copy'); ok(); });
    else { field.select(); try { document.execCommand('copy'); ok(); } catch { done.textContent = 'Select the link and copy it'; } }
  };
  dialog('Share "' + c.name + '"', [el('p', {}, note), field, done], [
    navigator.share ? { label: 'Share…', fn: () => navigator.share({ title: c.name + ' on ErrorOS', url }).catch(() => {}), keep: true } : null,
    { label: 'Copy link', primary: true, fn: copy, keep: true }, { label: 'Done' }]);
  setTimeout(() => field.select(), 50);
}
async function exportOS(list) {
  if (!list.length) return;
  const os = [];
  for (const c of list) {
    const o = JSON.parse(JSON.stringify(c)); delete o.id;
    if (c.wall.type === 'img') { const b = await idb.get(c.id); if (b) o.wall = { type: 'img', data: await blobToData(b) }; else o.wall = { type: 'grad', v: 'night' }; }
    os.push(o);
  }
  const blob = new Blob([JSON.stringify({ type: 'erroros-os', v: 1, os }, null, 1)], { type: 'application/json' });
  const name = (list.length === 1 ? list[0].name : 'my-erroros-systems').replace(/[^\w\- ]+/g, '').trim().replace(/\s+/g, '-').toLowerCase() || 'my-os';
  const a = el('a', { href: URL.createObjectURL(blob), download: name + '.erroros.json' });
  document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  toast(list.length === 1 ? 'Exported ' + list[0].name : 'Exported ' + list.length + ' systems');
}
/* Adds the OSes from a file (or a parsed object) to the library. Returns the new configs. */
async function importData(obj) {
  const raw = obj && Array.isArray(obj.os) ? obj.os : Array.isArray(obj) ? obj : [obj];
  const added = [];
  for (const r of raw.slice(0, 50)) {
    const d = clean(r); if (!d) continue;
    d.id = uid(); d.created = Date.now();
    const pic = d.wall.data || d.wall.small;
    if (d.wall.type === 'img') { if (pic) await setImg(d.id, dataToBlob(pic)); else d.wall = { type: 'grad', v: 'night' }; }
    delete d.wall.data; delete d.wall.small;
    lib.push(d); added.push(d);
  }
  if (added.length) { persist(); refresh(); }
  return added;
}
function importOS(after) {
  const inp = el('input', { type: 'file', accept: '.json,application/json', hidden: true });
  inp.addEventListener('change', async () => {
    const f = inp.files[0]; inp.remove(); if (!f) return;
    if (f.size > 8e6) return toast('That file is too big');
    let obj; try { obj = JSON.parse(await f.text()); } catch { return toast('That is not an ErrorOS file'); }
    const added = await importData(obj);
    if (!added.length) return toast('No systems found in that file');
    toast('Imported ' + added.map(a => a.name).join(', '));
    if (after) after(added);
  });
  document.body.append(inp); inp.click();
}
/* Opening a share link: offer to try it or save it. */
function openShared() {
  const m = location.hash.match(/^#os=([A-Za-z0-9_-]+)$/);
  if (!m) return;
  let c = null; try { c = clean(JSON.parse(unb64u(m[1]))); } catch { c = null; }
  history.replaceState(null, '', location.href.split('#')[0]);
  if (!c) return toast('That OS link is broken');
  const prev = el('div', { class: 'cos-share-prev' }, thumb(toEra(Object.assign({}, c, { id: 'u-shared' }))));
  dialog('Someone shared an OS with you', [prev, el('p', {}, el('b', {}, c.name), ' · ' + (c.kind === 'phone' ? 'Phone' : 'Desktop') + ' built on ' + ((baseEra(c.base) || {}).name || c.base))], [
    { label: 'Not now' },
    { label: 'Try it', fn: () => {
      const t = Object.assign({}, c, { id: 'u-shared' });
      if (c.wall.small) imgs.set('u-shared', c.wall.small);
      for (let i = ERAS.length - 1; i >= 0; i--) if (ERAS[i].temp) ERAS.splice(i, 1);
      ERAS.push(toEra(t, true)); API.start('u-shared');
    } },
    { label: 'Save to my OSes', primary: true, fn: async () => { const a = await importData(c); if (a[0]) { toast('Saved ' + a[0].name); const n = $(`.cos-card[data-id="${a[0].id}"]`); if (n) n.scrollIntoView({ block: 'center', behavior: 'smooth' }); } } }]);
}
/* Small modal used by share, shared links and the studio */
function dialog(title, body, buttons) {
  const wrap = el('div', { class: 'cos-dlg-wrap', role: 'dialog', 'aria-modal': 'true', 'aria-label': title });
  const close = () => { wrap.remove(); document.removeEventListener('keydown', key, true); };
  const key = e => { if (e.key === 'Escape') { e.stopPropagation(); close(); } };
  document.addEventListener('keydown', key, true);
  wrap.addEventListener('pointerdown', e => { if (e.target === wrap) close(); });
  wrap.append(el('div', { class: 'cos-dlg' }, el('h3', {}, title), ...body,
    el('div', { class: 'cos-dlg-btns' }, buttons.filter(Boolean).map(b => el('button', { type: 'button', class: 'cos-btn' + (b.primary ? ' primary' : ''), onclick: () => { if (!b.keep) close(); if (b.fn) b.fn(); } }, b.label)))));
  document.body.append(wrap);
  const f = $('.cos-btn.primary', wrap) || $('.cos-btn', wrap); if (f) f.focus();
  return { close };
}

/* =====================================================================
   OS STUDIO (full-screen builder with a live preview)
   ===================================================================== */
let S = null; // { root, d (draft), id, dirty, prevMode }
function openStudio(id, opts = {}) {
  const src = id && lib.find(x => x.id === id);
  const d = src ? clean(JSON.parse(JSON.stringify(src))) : fresh(opts.kind || 'desk');
  if (src) d.id = src.id;
  if (draftImgURL && draftImgURL.startsWith('blob:') && ![...imgs.values()].includes(draftImgURL)) URL.revokeObjectURL(draftImgURL);
  draftImgURL = src && src.wall.type === 'img' ? imgs.get(src.id) || null : null;
  if (src && src.wall.type === 'img' && !draftImgURL) imgURL(src.id).then(u => { if (S && S.d.id === src.id) { draftImgURL = u; S.draftBlob = null; preview(); } });
  if (S) S.root.remove();
  S = { d, dirty: false, draftBlob: null, view: 'desk', tab: d.wall.type, returnFocus: document.activeElement };
  const root = el('section', { id: 'studio', class: 'cos-studio', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'OS Studio' });
  S.root = root;
  const head = el('header', { class: 'cs-head' },
    el('button', { class: 'cs-x', type: 'button', 'aria-label': 'Close OS Studio', html: ICONS.x, onclick: closeStudio }),
    el('h2', {}, el('span', { class: 'cs-mark', 'aria-hidden': 'true' }), 'OS Studio'),
    el('span', { class: 'cs-state', 'aria-live': 'polite' }, src ? 'Editing ' + src.name : 'New OS'),
    el('span', { class: 'cs-sp' }),
    el('button', { class: 'cos-btn ghost cs-hide-m', type: 'button', onclick: () => share(S.d, S.draftBlob ? '@draft' : S.d.id) }, el('span', { html: ICONS.share }), 'Share'),
    el('button', { class: 'cos-btn ghost cs-hide-m', type: 'button', onclick: () => doSave(false) }, 'Save'),
    el('button', { class: 'cos-btn primary', type: 'button', onclick: () => doSave(true) }, el('span', { html: ICONS.play }), 'Save & start'));
  const prev = el('div', { class: 'cs-prevwrap' },
    el('div', { class: 'cs-seg cs-view', role: 'tablist' },
      el('button', { type: 'button', role: 'tab', 'data-v': 'desk', onclick: () => setView('desk') }, 'Preview'),
      el('button', { type: 'button', role: 'tab', 'data-v': 'boot', onclick: () => setView('boot') }, 'Boot screen')),
    el('div', { class: 'cs-prev', 'aria-label': 'Live preview' }));
  const ctrl = el('div', { class: 'cs-ctrl' });
  const foot = el('footer', { class: 'cs-foot' },
    el('button', { class: 'cos-btn ghost', type: 'button', onclick: () => share(S.d, S.draftBlob ? '@draft' : S.d.id) }, el('span', { html: ICONS.share }), 'Share link'),
    el('button', { class: 'cos-btn ghost', type: 'button', onclick: () => exportDraft() }, el('span', { html: ICONS.down }), 'Export'),
    el('button', { class: 'cos-btn ghost', type: 'button', onclick: () => importOS(a => openStudio(a[0].id)) }, el('span', { html: ICONS.up }), 'Import'),
    el('button', { class: 'cos-btn ghost danger', type: 'button', id: 'cs-del', hidden: !src, onclick: async () => { const id0 = S.d.id; await remove(id0); if (!lib.find(x => x.id === id0)) { S.dirty = false; closeStudio(); } } }, el('span', { html: ICONS.del }), 'Delete'),
    el('button', { class: 'cos-btn ghost cs-show-m', type: 'button', onclick: () => doSave(false) }, 'Save'));
  root.append(head, el('div', { class: 'cs-main' }, prev, el('div', { class: 'cs-side' }, ctrl, foot)));
  document.body.append(root);
  root.addEventListener('keydown', e => { if (e.key === 'Escape' && !$('.cos-dlg-wrap')) { e.stopPropagation(); closeStudio(); } });
  controls(); preview(); setView('desk');
  setTimeout(() => { const n = $('#cs-name', root); if (n) n.focus({ preventScroll: true }); }, 30);
}
function closeStudio() {
  if (!S) return;
  if (S.dirty && !confirm('Close without saving your changes?')) return;
  S.root.remove();
  const f = S.returnFocus; S = null;
  if (f && f.focus && document.contains(f)) f.focus({ preventScroll: true });
}
function touch() { S.dirty = true; $('.cs-state', S.root).textContent = (S.d.id ? 'Editing ' : 'New OS · ') + (S.d.id ? S.d.name + ' · unsaved' : 'unsaved'); preview(); }
function setView(v) { S.view = v; $$('.cs-view button', S.root).forEach(b => b.setAttribute('aria-selected', String(b.dataset.v === v))); preview(); }
async function doSave(andStart) {
  const d = S.d;
  if (!d.name.trim()) { toast('Give your OS a name'); $('#cs-name', S.root).focus(); return; }
  const isNew = !d.id;
  if (isNew) { d.id = uid(); d.created = Date.now(); }
  if (d.wall.type === 'img') {
    if (S.draftBlob) await setImg(d.id, S.draftBlob);
    else if (!imgs.has(d.id) && !(await imgURL(d.id))) d.wall = { type: 'grad', v: 'night' };
  } else if (imgs.has(d.id) || !isNew) await dropImg(d.id);
  S.draftBlob = null;
  const c = clean(d); c.id = d.id; c.created = d.created || Date.now();
  const i = lib.findIndex(x => x.id === c.id);
  if (i >= 0) lib[i] = c; else lib.push(c);
  if (!persist()) return;
  refresh();
  S.dirty = false; S.d = clean(c); S.d.id = c.id; S.d.created = c.created;
  $('.cs-state', S.root).textContent = 'Saved ' + c.name; $('#cs-del', S.root).hidden = false;
  if (andStart) { S.root.remove(); S = null; API.start(c.id); } else toast('Saved ' + c.name);
}
function exportDraft() {
  const d = S.d;
  if (!d.id || S.dirty) { return doSave(false).then(() => { const c = S && lib.find(x => x.id === S.d.id); if (c) exportOS([c]); }); }
  exportOS([lib.find(x => x.id === d.id)]);
}

/* ---------- controls ---------- */
function seg(name, opts, cur, fn) {
  return el('div', { class: 'cs-seg', role: 'radiogroup', 'aria-label': name },
    opts.map(([v, label]) => el('button', { type: 'button', role: 'radio', 'aria-checked': String(v === cur), 'data-v': v, onclick: ev => { $$('button', ev.currentTarget.parentNode).forEach(b => b.setAttribute('aria-checked', String(b === ev.currentTarget))); fn(v); } }, label)));
}
function swatches(name, cur, fn, withNone) {
  const wrap = el('div', { class: 'cs-sw', role: 'radiogroup', 'aria-label': name });
  const pick = el('input', { type: 'color', value: cur || '#6c5ce7', 'aria-label': name + ': any colour', oninput: e => { mark(e.target.value); fn(e.target.value); } });
  const mark = v => $$('.sw', wrap).forEach(b => b.setAttribute('aria-checked', String(b.dataset.v === v)));
  if (withNone) wrap.append(el('button', { type: 'button', class: 'sw none', role: 'radio', 'data-v': '', title: withNone, 'aria-label': withNone, onclick: () => { mark(''); fn(''); } }, 'Era'));
  SWATCH.forEach(v => wrap.append(el('button', { type: 'button', class: 'sw', role: 'radio', 'data-v': v, title: v, 'aria-label': v, style: { background: v }, onclick: () => { mark(v); pick.value = v; fn(v); } })));
  wrap.append(el('label', { class: 'sw pickr', title: 'Any colour' }, pick));
  mark(cur);
  return wrap;
}
function sec(title, ...kids) { return el('section', { class: 'cs-sec' }, el('h3', {}, title), ...kids); }
function row(label, ...kids) { return el('div', { class: 'cs-row' }, el('span', { class: 'cs-lbl' }, label), el('div', { class: 'cs-val' }, ...kids)); }
function appChips(name, list, cur, max, fn) {
  const chosen = cur.slice();
  const wrap = el('div', { class: 'cs-apps', role: 'group', 'aria-label': name });
  const count = el('small', { class: 'cs-count' });
  const upd = () => { count.textContent = chosen.length + ' of up to ' + max; $$('button', wrap).forEach(b => { const i = chosen.indexOf(b.dataset.app); b.setAttribute('aria-pressed', String(i >= 0)); b.querySelector('.n').textContent = i >= 0 ? i + 1 : ''; }); };
  list.forEach(id => {
    const a = API.APPS[id];
    const label = id === 'launch' ? 'Launchpad' : a.name;
    wrap.append(el('button', { type: 'button', class: 'cs-app', 'data-app': id, 'aria-pressed': 'false', onclick: () => {
      const i = chosen.indexOf(id);
      if (i >= 0) chosen.splice(i, 1); else if (chosen.length < max) chosen.push(id); else return toast('Up to ' + max + ' here');
      upd(); fn(chosen.slice());
    } }, el('span', { class: 'ai', html: API.ICON[id] || '' }), el('span', { class: 'an' }, label), el('span', { class: 'n' })));
  });
  upd();
  return [count, wrap];
}
function defaults(d) {
  if (d.kind === 'desk') { const o = ORIG.desk[d.base] || {}; return { pins: (o.mac ? o.dock : o.pins) || [], icons: (o.icons || []).map(x => x[0]) }; }
  const o = ORIG.phone[d.base] || {}; return { pins: (o.dock || []).filter(x => x !== '@drawer'), icons: o.grid || [] };
}
function controls() {
  const d = S.d, ctrl = $('.cs-ctrl', S.root), keep = ctrl.scrollTop;
  const rebuild = () => { controls(); touch(); };
  const allApps = API.APP_ORDER.filter(id => API.APPS[id] && id !== 'pc').concat(['computer', 'trash']);
  const name = el('input', { id: 'cs-name', class: 'cos-field', maxlength: 28, value: d.name, autocomplete: 'off', 'aria-label': 'OS name', oninput: e => { d.name = txt(e.target.value, 28); touch(); } });
  const presets = el('div', { class: 'cs-chips' }, PRESETS.map(p => el('button', { type: 'button', class: 'cs-chip', onclick: () => {
    const was = d.kind; d.kind = p.kind; d.base = p.base; d.bar = p.bar || 'bottom';
    if (was !== d.kind) { d.pins = null; d.icons = null; if (d.name === 'My OS' || d.name === 'My Phone') d.name = d.kind === 'phone' ? 'My Phone' : 'My OS'; }
    rebuild();
  } }, p.label)));
  const bases = el('div', { class: 'cs-bases', role: 'radiogroup', 'aria-label': 'Base layout' }, baseIds(d.kind).map(id => {
    const e = baseEra(id); if (!e) return null;
    return el('button', { type: 'button', role: 'radio', class: 'cs-base' + (d.kind === 'phone' ? ' phone' : ''), 'aria-checked': String(id === d.base), 'data-base': id,
      onclick: () => { d.base = id; if (!barOptions(id).includes(d.bar)) d.bar = 'bottom'; rebuild(); } },
      el('span', { class: 'bt', style: { background: bgOf(LOOK[id].wall) } }), el('b', {}, e.name.replace(/^(Robot|Slab) · /, '')), el('small', {}, e.year + (e.mac ? ' · menu bar' : '')));
  }));
  // logo
  const logoPrev = el('span', { class: 'cs-logo-prev', html: logoSVG(d.logo) });
  const relogo = () => { logoPrev.innerHTML = logoSVG(d.logo); touch(); };
  const logoText = el('input', { class: 'cos-field short', value: d.logo.text, 'aria-label': 'Logo letter or emoji', placeholder: 'A or 🙂', oninput: e => { d.logo.text = graphemes(txt(e.target.value, 16), 2); relogo(); } });
  // wallpaper
  const wallTabs = [['grad', 'Gradient'], ['solid', 'Colour'], ['era', 'Era art'], ['img', 'Your photo'], ['base', 'Base era']];
  const wallBody = el('div', { class: 'cs-wallbody' });
  const showWall = t => {
    S.tab = t;
    if (t === 'grad') wallBody.replaceChildren(el('div', { class: 'cs-walls', role: 'radiogroup', 'aria-label': 'Gradients' }, Object.entries(GRADS).map(([k, [label, css]]) =>
      el('button', { type: 'button', role: 'radio', class: 'cs-wall', 'aria-checked': String(d.wall.type === 'grad' && d.wall.v === k), title: label, 'aria-label': label, style: { background: css }, onclick: ev => { d.wall = { type: 'grad', v: k }; markWall(ev.currentTarget); touch(); } }, el('span', {}, label)))));
    else if (t === 'solid') wallBody.replaceChildren(swatches('Wallpaper colour', d.wall.type === 'solid' ? d.wall.v : '', v => { d.wall = { type: 'solid', v }; touch(); }));
    else if (t === 'era') wallBody.replaceChildren(el('div', { class: 'cs-walls', role: 'radiogroup', 'aria-label': 'Era wallpapers' }, WALLS.map(w =>
      el('button', { type: 'button', role: 'radio', class: 'cs-wall' + (/^[ip]/.test(w) ? ' tall' : ''), 'aria-checked': String(d.wall.type === 'era' && d.wall.v === w), 'aria-label': 'Wallpaper ' + w, style: { background: `url("eras/${w}.webp") center / cover` }, onclick: ev => { d.wall = { type: 'era', v: w }; markWall(ev.currentTarget); touch(); } }))));
    else if (t === 'img') {
      const file = el('input', { type: 'file', accept: 'image/*', class: 'cs-file', 'aria-label': 'Choose a picture', onchange: async e => {
        const f = e.target.files[0]; if (!f) return;
        if (!/^image\//.test(f.type)) return toast('Choose a picture file');
        status.textContent = 'Shrinking your picture…';
        const u = URL.createObjectURL(f);
        const b = await shrink(u, 1920, 400 * 1024).catch(() => null);
        URL.revokeObjectURL(u);
        if (!b) { status.textContent = 'Could not read that picture'; return; }
        if (draftImgURL && draftImgURL.startsWith('blob:') && ![...imgs.values()].includes(draftImgURL)) URL.revokeObjectURL(draftImgURL);
        S.draftBlob = b; draftImgURL = URL.createObjectURL(b); d.wall = { type: 'img' };
        status.textContent = 'Ready: ' + Math.round(b.size / 1024) + ' KB, saved in this browser only.';
        touch();
      } });
      const status = el('p', { class: 'cs-note' }, d.wall.type === 'img' && draftImgURL ? 'Using your picture. Choose another to replace it.' : 'JPEG, PNG or WebP. It is shrunk to under 400 KB and kept in this browser.');
      wallBody.replaceChildren(el('label', { class: 'cos-btn ghost cs-upload' }, el('span', { html: ICONS.up }), 'Upload a picture', file), status);
    } else wallBody.replaceChildren(el('p', { class: 'cs-note' }, 'Keep the wallpaper of the base era.'), el('button', { type: 'button', class: 'cos-btn ghost', onclick: () => { d.wall = { type: 'base' }; touch(); } }, 'Use the base era wallpaper'));
  };
  const markWall = b => $$('.cs-wall', wallBody).forEach(x => x.setAttribute('aria-checked', String(x === b)));
  const wallSeg = seg('Wallpaper type', wallTabs, S.tab, showWall);
  showWall(S.tab);
  // corners
  const radIn = el('input', { type: 'range', min: 0, max: 28, step: 1, value: d.radius == null ? LOOK[d.base].r : d.radius, 'aria-label': 'Corner roundness', disabled: d.radius == null,
    oninput: e => { d.radius = +e.target.value; radOut.textContent = d.radius + ' px'; touch(); } });
  const radOut = el('output', {}, d.radius == null ? 'Era' : d.radius + ' px');
  const radKeep = el('input', { type: 'checkbox', checked: d.radius == null, onchange: e => { d.radius = e.target.checked ? null : +radIn.value; radIn.disabled = e.target.checked; radOut.textContent = d.radius == null ? 'Era' : d.radius + ' px'; touch(); } });
  // apps
  const def = defaults(d);
  const isPhone = d.kind === 'phone', mac = LOOK[d.base].lay === 'mac';
  const pinList = isPhone ? allApps.filter(id => !['computer', 'trash'].includes(id)) : mac ? allApps.filter(id => id !== 'trash').concat(d.base === 'm2020' ? ['launch'] : []) : allApps.filter(id => id !== 'trash' && id !== 'computer');
  const pinMax = isPhone ? phoneDockMax(d.base) : mac ? 14 : 10;
  const icoList = isPhone ? allApps.filter(id => !['computer', 'trash'].includes(id)) : allApps;
  const icoMax = isPhone ? 24 : 14;
  const noBar = !isPhone && LOOK[d.base].noDock;
  const pinsUI = noBar ? [el('p', { class: 'cs-note' }, 'This layout has no taskbar or dock. Pick another base to pin apps.')] : appChips(isPhone || mac ? 'Dock apps' : 'Pinned apps', pinList, d.pins || def.pins, pinMax, v => { d.pins = v; touch(); });
  const icoUI = appChips(isPhone ? 'Home screen apps' : 'Desktop icons', icoList, d.icons || def.icons, icoMax, v => { d.icons = v; touch(); });
  const reset = what => el('button', { type: 'button', class: 'cos-link small', onclick: () => { d[what] = null; rebuild(); } }, 'Reset to era default');
  const bars = barOptions(d.base);

  ctrl.replaceChildren(
    sec('Name and layout',
      row('Name', name),
      row('Kind', seg('Kind', [['desk', 'Desktop'], ['phone', 'Phone']], d.kind, v => { if (v === d.kind) return; d.kind = v; d.base = baseIds(v)[0]; d.bar = 'bottom'; d.pins = d.icons = null; rebuild(); })),
      row('Quick start', presets),
      el('p', { class: 'cs-sub' }, 'Base layout: your OS reuses this era\'s look and behaviour, then adds your changes.'),
      bases),
    sec('Logo',
      el('div', { class: 'cs-logo-row' }, logoPrev, el('div', { class: 'cs-grow' },
        el('label', { class: 'cs-lbl' }, 'Letter or emoji'), logoText, el('p', { class: 'cs-note' }, 'One or two letters, or one emoji. Leave empty for a plain mark.'))),
      row('Shape', seg('Logo shape', Object.entries(SHAPES), d.logo.shape, v => { d.logo.shape = v; relogo(); })),
      row('Colour', swatches('Logo colour', d.logo.bg, v => { d.logo.bg = v; relogo(); })),
      row('Letter colour', swatches('Letter colour', d.logo.fg, v => { d.logo.fg = v; relogo(); }))),
    sec('Wallpaper', wallSeg, wallBody),
    sec('Look',
      row('Accent', swatches('Accent colour', d.accent, v => { d.accent = v; touch(); }, 'Keep the era accent')),
      row('Mode', seg('Mode', [['base', 'Era'], ['light', 'Light'], ['dark', 'Dark']], d.mode, v => { d.mode = v; touch(); })),
      row('Corners', el('label', { class: 'cs-check' }, radKeep, 'Era corners'), el('span', { class: 'cs-range' }, el('small', {}, 'Sharp'), radIn, el('small', {}, 'Round'), radOut)),
      row('Font', el('select', { class: 'cos-field', 'aria-label': 'Font', onchange: e => { d.font = e.target.value; touch(); } }, Object.entries(FONTS).map(([k, [label, stack]]) => el('option', { value: k, selected: k === d.font, style: stack ? { fontFamily: stack } : null }, label)))),
      row('Transparency', el('label', { class: 'cs-switch' }, el('input', { type: 'checkbox', role: 'switch', checked: d.glass, onchange: e => { d.glass = e.target.checked; touch(); } }), el('span', {}, 'See-through panels'))),
      row('Icons', seg('Icon style', Object.entries(ICON_STYLES), d.iconStyle, v => { d.iconStyle = v; touch(); }))),
    sec(isPhone ? 'Dock and home screen' : mac ? 'Dock and desktop' : 'Taskbar and desktop',
      !isPhone && bars.length > 1 ? row(mac ? 'Dock' : 'Taskbar', seg('Position', bars.map(b => [b, b[0].toUpperCase() + b.slice(1)]), d.bar, v => { d.bar = v; touch(); })) : null,
      el('div', { class: 'cs-sub2' }, el('b', {}, isPhone ? 'Dock apps' : mac ? 'Dock apps' : 'Pinned apps'), ...(noBar ? [] : [pinsUI[0], d.pins ? reset('pins') : null])),
      noBar ? pinsUI[0] : pinsUI[1],
      el('div', { class: 'cs-sub2' }, el('b', {}, isPhone ? 'Home screen apps' : 'Desktop icons'), icoUI[0], d.icons ? reset('icons') : null),
      icoUI[1]),
    sec('Boot screen',
      row('Text', el('input', { class: 'cos-field', maxlength: 60, value: d.boot.text, placeholder: 'Starting ' + d.name + '…', 'aria-label': 'Boot text', oninput: e => { d.boot.text = txt(e.target.value, 60); touch(); }, onfocus: () => setView('boot') })),
      row('Background', swatches('Boot background', d.boot.bg, v => { d.boot.bg = v; setView('boot'); touch(); })),
      row('Text colour', swatches('Boot text colour', d.boot.fg, v => { d.boot.fg = v; setView('boot'); touch(); })),
      el('button', { type: 'button', class: 'cos-btn ghost', onclick: () => { setView('boot'); const p = $('.pv-boot', S.root); if (p) { p.classList.remove('play'); void p.offsetWidth; p.classList.add('play'); } } }, el('span', { html: ICONS.play }), 'Play boot preview')));
  ctrl.scrollTop = keep;
}

/* ---------- live preview ---------- */
function preview() {
  if (!S) return;
  const d = S.d, Lk = LOOK[d.base], box = $('.cs-prev', S.root);
  const wall = bgOf(wallCSS(d, d.wall.type === 'img' ? (S.draftBlob || draftImgURL ? '@draft' : d.id) : d.id));
  const dark = d.mode === 'dark', light = d.mode === 'light';
  const solid = !d.glass;
  const bar = dark ? (solid ? '#1d1f26' : 'rgba(24,26,32,.82)') : light ? (solid ? '#f4f5f8' : 'rgba(246,247,250,.8)') : solid ? Lk.barS : Lk.bar;
  const fg = dark ? '#eceef3' : light ? '#16181d' : Lk.fg;
  const win = dark ? '#20232b' : light ? '#ffffff' : Lk.win || '#fff';
  const title = dark ? '#2b2e37' : light ? '#f0f1f4' : Lk.title || win;
  const tfg = dark ? '#eceef3' : light ? '#16181d' : Lk.tfg || '#111';
  const acc = d.accent || Lk.acc;
  const r = d.radius == null ? Lk.r : d.radius;
  const font = d.font !== 'base' ? FONTS[d.font][1] : Lk.font || "'Segoe UI', system-ui, sans-serif";
  const icR = { base: (Lk.ic != null ? Lk.ic : 0) + '%', rounded: '24%', circle: '50%', square: '6%' }[d.iconStyle];
  const vars = { '--pv-wall': wall, '--pv-bar': bar, '--pv-fg': fg, '--pv-win': win, '--pv-title': title, '--pv-tfg': tfg, '--pv-acc': acc, '--pv-r': r + 'px', '--pv-font': font, '--pv-icr': icR };
  const pins = (d.pins || defaults(d).pins).filter(id => API.APPS[id] || id === 'launch');
  const icons = (d.icons || defaults(d).icons).filter(id => API.APPS[id]);
  const ic = (id, cls = 'pv-i') => el('span', { class: cls + (d.iconStyle !== 'base' ? ' cos-tl' : ''), html: API.ICON[id] || '' });
  const label = id => id === 'launch' ? 'Launchpad' : (iconEntry(ORIG.desk[d.base] || {}, id)[1] || API.APPS[id].name);
  let scr;
  if (d.kind === 'phone') {
    const grid = icons.slice(0, Lk.lay === 'ios' ? 24 : 20);
    const dock = pins.slice(0, phoneDockMax(d.base));
    scr = el('div', { class: 'pv pv-phone lay-' + Lk.lay + (d.iconStyle !== 'base' ? ' ics' : ''), style: vars },
      el('div', { class: 'pv-status' }, el('b', {}, '9:41'), el('span', {}, d.name)),
      Lk.lay === 'droid' ? el('div', { class: 'pv-search' }, 'Search') : null,
      el('div', { class: 'pv-grid' }, grid.map(id => el('span', { class: 'pv-app' }, ic(id, 'pv-pi'), el('small', {}, API.APPS[id].name)))),
      el('div', { class: 'pv-pdock' }, dock.map(id => ic(id, 'pv-pi'))),
      el('div', { class: 'pv-pill' }));
  } else {
    const isMac = Lk.lay === 'mac';
    const pos = barOptions(d.base).includes(d.bar) ? d.bar : 'bottom';
    const barEl = isMac && Lk.noDock ? null : el('div', { class: 'pv-bar pos-' + pos + (isMac ? ' dock' : '') + (Lk.center ? ' center' : '') + (Lk.float ? ' float' : '') },
      el('span', { class: 'pv-grp' },
        isMac ? null : el('span', { class: 'pv-start', html: logoSVG(d.logo, 'pv-logo') }),
        el('span', { class: 'pv-pins' }, pins.map(id => el('span', { class: 'pv-pin', title: label(id), 'data-app': id }, ic(id))))),
      isMac ? el('span', { class: 'pv-pin' }, ic('trash')) : el('span', { class: 'pv-clock' }, '9:41'));
    scr = el('div', { class: 'pv pv-desk lay-' + Lk.lay + ' bar-' + pos + (isMac ? ' mac' : ''), style: vars },
      isMac ? el('div', { class: 'pv-menubar' }, el('span', { class: 'pv-mlogo', html: logoSVG(d.logo, 'pv-logo') }), el('b', {}, d.name), el('span', {}, 'File'), el('span', {}, 'Edit'), el('span', {}, 'View'), el('span', { class: 'pv-sp' }), el('span', {}, '9:41')) : null,
      el('div', { class: 'pv-icons' }, icons.slice(0, 7).map((id, i) => el('span', { class: 'pv-di' + (i === 0 ? ' sel' : '') }, ic(id), el('small', {}, label(id))))),
      el('div', { class: 'pv-win' },
        el('div', { class: 'pv-title' }, el('span', { class: 'pv-tlogo', html: logoSVG(d.logo, 'pv-logo') }), el('span', {}, 'Welcome to ' + d.name), el('span', { class: 'pv-wb' }, el('i'), el('i'), el('i'))),
        el('div', { class: 'pv-body' }, el('b', {}, d.name), el('p', {}, 'Your own OS, built on ' + ((baseEra(d.base) || {}).name || '') + '.'), el('span', { class: 'pv-btn' }, 'OK'), el('span', { class: 'pv-tog' }, el('i')))),
      barEl);
  }
  const boot = el('div', { class: 'pv-boot' + (S.view === 'boot' ? ' on' : ''), style: { background: d.boot.bg, color: d.boot.fg } },
    el('span', { class: 'pv-blogo', html: logoSVG(d.logo) }), el('b', {}, d.name), el('span', { class: 'pv-bbar' }, el('i', { style: { background: acc } })), el('small', {}, d.boot.text || 'Starting ' + d.name + '…'));
  scr.append(boot);
  box.className = 'cs-prev ' + (d.kind === 'phone' ? 'is-phone' : 'is-desk');
  box.replaceChildren(scr);
}

/* ---------- Settings app section (every era) ---------- */
function settingsSection(cur) {
  const wrap = el('div', { class: 'cos-set' }, el('h3', {}, 'Your own OS'));
  if (lib.length) wrap.append(el('div', { class: 'era-row' }, lib.map(c => {
    const e = ERAS.find(x => x.id === c.id) || toEra(c);
    return el('button', { class: 'era-pick' + (c.id === cur ? ' on' : ''), type: 'button', onclick: () => API.start(c.id) }, thumb(e), el('strong', {}, c.name), el('div', { class: 'muted' }, 'Custom'));
  })));
  else wrap.append(el('p', { class: 'muted' }, 'Design a desktop or phone of your own: name, logo, wallpaper, colours, apps and boot screen.'));
  wrap.append(el('div', { class: 'cos-set-btns' },
    el('button', { class: 'btn', type: 'button', onclick: () => openStudio() }, 'Create your own OS'),
    lib.find(c => c.id === cur) ? el('button', { class: 'btn', type: 'button', onclick: () => openStudio(cur) }, 'Edit this OS') : null));
  return wrap;
}

/* ---------- wiring ---------- */
function init(api) {
  API = api; ERAS = api.ERAS;
  ORIG = { desk: Object.assign({}, api.DESK_CFG), phone: Object.assign({}, api.PHONE_CFG) };
  syncEras(); renderGrid();
  // load uploaded wallpapers, then repaint thumbnails that use them
  const withImg = lib.filter(c => c.wall.type === 'img');
  if (withImg.length) Promise.all(withImg.map(c => imgURL(c.id))).then(() => { renderGrid(); if (window.ErrorOSRing && window.ErrorOSRing.rebuild) window.ErrorOSRing.rebuild(); });
  document.addEventListener('deskera:window', e => {
    const d = e.detail; if (!d || !d.el) return;
    if (active && active.custom.mode !== 'base') skin(d.el, d.body);
    // 1995's Display Properties only lists the era rows: put "Your own OS" on its Settings tab
    if (d.app === 'settings') setTimeout(() => { const s = $('.cos-set', d.el), pg = $$('.w95-tabpage', d.el).pop(); if (s && pg && !pg.contains(s)) { const sec = document.createElement('section'), t = $('h3', s); if (t) sec.append(t); sec.append(s); pg.prepend(sec); } }, 0);
  });
  document.addEventListener('deskera:phone-app', e => { if (active && active.custom.mode !== 'base' && e.detail && e.detail.el) skin(e.detail.el, e.detail.body); });
  menuObs = new MutationObserver(recs => {
    if (!active || active.custom.mode === 'base') return;
    for (const r of recs) r.addedNodes.forEach(n => { if (n.nodeType === 1 && n.classList.contains('menu-list')) skin(n); });
  });
  menuObs.observe(document.body, { childList: true });
  let rt = 0;
  addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(measureBar, 120); });
  addEventListener('hashchange', openShared);
  setTimeout(openShared, 0);
}

window.ErrorOSStudio = {
  eras(list) { ERAS = list; lib = loadLib(); return lib.map(c => toEra(c)); },
  init, resolve, apply, boot: bootScreen, after, clear, thumb, paint, open: openStudio, close: closeStudio, settingsSection,
  get list() { return lib.slice(); }, get active() { return active; }, importData, encode: c => b64u(JSON.stringify(c)),
};
})();
