/* DeskEra — desktop and phone eras in one page. Plain JavaScript, no libraries. */
(() => {
'use strict';

/* ---------- tiny helpers ---------- */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
function h(tag, props, ...kids) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(props || {})) {
    if (v == null || v === false) continue;
    if (k === 'class') el.className = v;
    else if (k === 'html') el.innerHTML = v;
    else if (k === 'style' && typeof v === 'object') Object.assign(el.style, v);
    else if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else el.setAttribute(k, v === true ? '' : v);
  }
  for (const kid of kids.flat()) if (kid != null && kid !== false) el.append(kid.nodeType ? kid : document.createTextNode(kid));
  return el;
}
const store = {
  get(k, d) { try { const v = localStorage.getItem('deskera.' + k); return v == null ? d : JSON.parse(v); } catch { return d; } },
  set(k, v) { try { localStorage.setItem('deskera.' + k, JSON.stringify(v)); } catch { /* storage full or blocked */ } },
};
const reduced = () => document.body.classList.contains('no-motion') || matchMedia('(prefers-reduced-motion: reduce)').matches;
const pad = n => String(n).padStart(2, '0');
const lite = () => document.documentElement.classList.contains('perf-lite');
// Graphics level. "auto" picks Smooth on weak or slow devices, otherwise High.
// Smooth keeps the same look (colours, shine, layout) but drops live blur, moving light and big animated glows.
const GFX = {
  mode() { return store.get('gfx', 'auto'); },
  apply() {
    const m = GFX.mode();
    const weak = (navigator.deviceMemory && navigator.deviceMemory <= 2) || (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 2) || (navigator.connection && navigator.connection.saveData);
    const on = m === 'smooth' || (m === 'auto' && (weak || store.get('gfxAuto', '') === 'smooth'));
    document.documentElement.classList.toggle('perf-lite', on);
    if (on) { document.documentElement.style.removeProperty('--lx'); document.documentElement.style.removeProperty('--ly'); }
  },
  // Watch ~70 real frames a moment after start; if the median frame is slow, switch to Smooth for good.
  probe() {
    if (GFX.mode() !== 'auto' || lite() || document.hidden) return;
    const d = []; let last = 0;
    const step = t => {
      if (last) d.push(t - last); last = t;
      if (d.length < 70) return requestAnimationFrame(step);
      d.sort((a, b) => a - b);
      if (d[d.length >> 1] > 26) {
        store.set('gfxAuto', 'smooth'); GFX.apply();
        if (typeof toast === 'function') toast('Switched to Smooth graphics for this device');
      }
    };
    requestAnimationFrame(step);
  },
};
function gfxSelect() {
  const sel = h('select', { class: 'gfx-select', onchange: e => { store.set('gfx', e.target.value); if (e.target.value !== 'auto') store.set('gfxAuto', ''); GFX.apply(); } },
    [['auto', 'Auto (' + (lite() ? 'Smooth' : 'High') + ')'], ['high', 'High quality'], ['smooth', 'Smooth (older phones)']].map(([v, t]) => h('option', { value: v }, t)));
  sel.value = GFX.mode();
  return sel;
}
GFX.apply();

const svg = (body, vb = '0 0 24 24') => `<svg viewBox="${vb}" aria-hidden="true">${body}</svg>`;

/* ---------- eras ---------- */
const ERAS = [
  { id: '1995', kind: 'desk', name: 'Classic', year: '1995', blurb: 'Grey bevels, a teal desktop and the button that started it all.' },
  { id: '2001', kind: 'desk', name: 'Hills', year: '2001', blurb: 'Blue chrome, a green start button and a sunny hill.' },
  { id: '2007', kind: 'desk', name: 'Glass', year: '2007', blurb: 'Dark translucent glass and a glowing orb.' },
  { id: '2015', kind: 'desk', name: 'Flat', year: '2015', blurb: 'Square tiles, flat colour and a black taskbar.' },
  { id: '2021', kind: 'desk', name: 'Rounded', year: '2021', blurb: 'Centred taskbar, soft blur and rounded corners.' },
  { id: '2027', kind: 'desk', name: 'Next', year: '2027', blurb: 'Our concept of the next one: a floating taskbar, liquid glass and glowing edges.' },
  { id: 'm1988', kind: 'desk', mac: true, name: 'Mono', year: '1988', blurb: 'Crisp black and white, a menu bar on top and a trash can.' },
  { id: 'm2001', kind: 'desk', mac: true, name: 'Gel', year: '2001', blurb: 'Pinstripes, candy buttons and a shiny dock.' },
  { id: 'm2020', kind: 'desk', mac: true, name: 'Dockside', year: '2020', blurb: 'Translucent menu bar and a magnifying dock.' },
  { id: 'p2009', kind: 'phone', os: 'a', name: 'Robot · Early', year: '2009', blurb: 'Glossy icons, a slide-to-unlock bar and hardware keys.', nav: 'hw', lock: 'slide', bar: '#4a4a4a' },
  { id: 'p2011', kind: 'phone', os: 'a', name: 'Robot · Neon', year: '2011', blurb: 'Black glass, electric blue and on-screen buttons.', nav: 'three', lock: 'swipe', bar: '#222' },
  { id: 'p2014', kind: 'phone', os: 'a', name: 'Robot · Paper', year: '2014', blurb: 'Bold flat colour, round icons, triangle-circle-square.', nav: 'three', lock: 'swipe', bar: '#3f51b5' },
  { id: 'p2023', kind: 'phone', os: 'a', name: 'Robot · Pastel', year: '2023', blurb: 'Soft dynamic colour, huge clock and a gesture pill.', nav: 'pill', lock: 'swipe', bar: '#fbf6ff', light: true },
  { id: 'i2007', kind: 'phone', os: 'i', name: 'Slab · Glossy', year: '2007', blurb: 'Rich shine, a shelf dock and one round home button.', nav: 'homebtn', lock: 'slide', bar: '#6d84a2' },
  { id: 'i2013', kind: 'phone', os: 'i', name: 'Slab · Flat', year: '2013', blurb: 'Thin type, frosted layers and a parallax wallpaper.', nav: 'homebtn', lock: 'swipe', bar: '#f7f7f7', light: true },
  { id: 'i2017', kind: 'phone', os: 'i', name: 'Slab · Notch', year: '2017', blurb: 'Edge-to-edge glass, the notch and swipe-up home.', nav: 'indicator', lock: 'swipe', bar: '#f7f7f7', light: true },
  { id: 'i2025', kind: 'phone', os: 'i', name: 'Slab · Island Glass', year: '2025', blurb: 'A living island up top and liquid glass everywhere.', nav: 'indicator', lock: 'swipe', bar: 'transparent', light: true, island: true },
  { id: 'i2027', kind: 'phone', os: 'i', name: 'Slab · Concept', year: '2027', blurb: 'Our own idea of what comes next: holographic glass and a floating dock.', nav: 'indicator', lock: 'swipe', bar: 'transparent', island: true, concept: true },
];
const eraById = id => ERAS.find(e => e.id === id) || ERAS[4];

/* ---------- icons (original artwork) ---------- */
const ICON = {
  notepad: svg('<rect x="4" y="2.5" width="16" height="19" rx="2.5" fill="#fdf6c9"/><path d="M7.5 8h9M7.5 11.5h9M7.5 15h6" stroke="#8a7a2a" stroke-width="1.6" stroke-linecap="round"/><rect x="4" y="2.5" width="16" height="3.5" rx="1.5" fill="#f2c94c"/>'),
  calc: svg('<rect x="4" y="2" width="16" height="20" rx="3" fill="#3d4a5c"/><rect x="6.5" y="4.5" width="11" height="4.5" rx="1" fill="#b8f5d0"/><g fill="#e9eef5"><rect x="6.5" y="11" width="3" height="3" rx=".8"/><rect x="10.5" y="11" width="3" height="3" rx=".8"/><rect x="6.5" y="15.5" width="3" height="3" rx=".8"/><rect x="10.5" y="15.5" width="3" height="3" rx=".8"/></g><rect x="14.5" y="11" width="3" height="7.5" rx=".8" fill="#ff9f43"/>'),
  paint: svg('<path d="M12 3a9 9 0 1 0 0 18c1.4 0 2-1 1.6-2.1-.5-1.2.3-2.4 1.6-2.4H17a4 4 0 0 0 4-4C21 7 17 3 12 3z" fill="#f5e6d3"/><circle cx="8" cy="10" r="1.7" fill="#e74c3c"/><circle cx="11.5" cy="7" r="1.7" fill="#f1c40f"/><circle cx="15.5" cy="8.5" r="1.7" fill="#2ecc71"/><circle cx="7.8" cy="14.5" r="1.7" fill="#3498db"/>'),
  files: svg('<path d="M2.5 6.5a2 2 0 0 1 2-2h5l2 2h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-15a2 2 0 0 1-2-2z" fill="#f6b93b"/><path d="M2.5 9.5h19v8a2 2 0 0 1-2 2h-15a2 2 0 0 1-2-2z" fill="#fad390"/>'),
  mines: svg('<circle cx="12" cy="13" r="6" fill="#2d3436"/><path d="M12 4v3M12 19v3M3 13h3M18 13h3M5.6 6.6l2.1 2.1M16.3 17.3l2.1 2.1M18.4 6.6l-2.1 2.1M7.7 17.3l-2.1 2.1" stroke="#2d3436" stroke-width="1.8" stroke-linecap="round"/><circle cx="10" cy="11" r="1.6" fill="#fff"/>'),
  browser: svg('<circle cx="12" cy="12" r="9.5" fill="#4aa3df"/><path d="M2.5 12h19M12 2.5c3 3.2 3 15.8 0 19M12 2.5c-3 3.2-3 15.8 0 19" stroke="#e8f6ff" stroke-width="1.4" fill="none"/>'),
  terminal: svg('<rect x="2" y="4" width="20" height="16" rx="3" fill="#1e272e"/><path d="M6 9l3 3-3 3" stroke="#7bed9f" stroke-width="1.8" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M11 15.5h6" stroke="#7bed9f" stroke-width="1.8" stroke-linecap="round"/>'),
  settings: svg('<path d="M12 8.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7z" fill="#fff"/><path d="M19.4 13.5l1.6 1.2-1.8 3.2-1.9-.7a7 7 0 0 1-1.9 1.1l-.3 2h-3.7l-.3-2a7 7 0 0 1-1.9-1.1l-1.9.7-1.8-3.2 1.6-1.2a7 7 0 0 1 0-2.2L3 10.1l1.8-3.2 1.9.7A7 7 0 0 1 8.6 6.5l.3-2h3.7l.3 2a7 7 0 0 1 1.9 1.1l1.9-.7 1.8 3.2-1.6 1.2a7 7 0 0 1 0 2.2z" fill="#8395a7"/><circle cx="12" cy="12" r="3" fill="#dfe6ee"/>'),
  clock: svg('<circle cx="12" cy="12" r="9.5" fill="#fff" stroke="#2f3542" stroke-width="1.6"/><path d="M12 6.5V12l3.5 2" stroke="#2f3542" stroke-width="1.8" fill="none" stroke-linecap="round"/><circle cx="12" cy="12" r="1" fill="#ff4757"/>'),
  about: svg('<rect x="3" y="5" width="18" height="12" rx="2" fill="#5f6bff"/><rect x="9" y="18.5" width="6" height="2" rx="1" fill="#5f6bff"/><circle cx="12" cy="11" r="2.6" fill="#fff"/>'),
  doc: svg('<path d="M6 2.5h8l4.5 4.5V20a1.5 1.5 0 0 1-1.5 1.5H6A1.5 1.5 0 0 1 4.5 20V4A1.5 1.5 0 0 1 6 2.5z" fill="#fff" stroke="#9aa5b1"/><path d="M14 2.5V7h4.5" fill="#dfe6ee"/><path d="M7.5 11h9M7.5 14h9M7.5 17h6" stroke="#9aa5b1" stroke-width="1.3"/>'),
  pic: svg('<rect x="3" y="4" width="18" height="16" rx="2" fill="#dff3ff" stroke="#74b9ff"/><path d="M4 18l5-6 4 4 3-3 4 5" fill="#55efc4"/><circle cx="15.5" cy="8.5" r="1.8" fill="#fdcb6e"/>'),
};
const UI = {
  back: svg('<path d="M15 5l-7 7 7 7"/>'), home: svg('<circle cx="12" cy="12" r="7"/>'), recents: svg('<rect x="6" y="6" width="12" height="12" rx="2"/>'),
  tri: svg('<path d="M16 5v14L6 12z"/>'), sq: svg('<rect x="6.5" y="6.5" width="11" height="11" rx="1"/>'),
  menu: svg('<path d="M5 7h14M5 12h14M5 17h14"/>'), search: svg('<circle cx="11" cy="11" r="6"/><path d="M20 20l-4.5-4.5"/>'),
  up: svg('<path d="M6 14l6-6 6 6"/>'), wifi: svg('<path d="M3 9a13 13 0 0 1 18 0M6.5 12.5a8 8 0 0 1 11 0M10 16a3 3 0 0 1 4 0"/><circle cx="12" cy="19" r=".8"/>'),
  bt: svg('<path d="M7 7l10 10-5 4V3l5 4L7 17"/>'), torch: svg('<path d="M8 3h8v4l-2 3v11h-4V10L8 7z"/>'),
  moon: svg('<path d="M20 14A8 8 0 1 1 10 4a6.5 6.5 0 0 0 10 10z"/>'), plane: svg('<path d="M10 3.5L13 3l1 7 6 3v2l-6-1.5-.5 4.5 2 1.5v1.5l-3.5-1-3.5 1V19.5l2-1.5L9.5 13.5 3.5 15v-2l6-3z"/>'),
  sun: svg('<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>'),
  signal: '<svg viewBox="0 0 24 24"><path d="M2 20h3v-4H2zM7 20h3v-8H7zM12 20h3V8h-3zM17 20h3V4h-3z"/></svg>',
  wifiS: '<svg viewBox="0 0 24 24"><path d="M12 20l-9-11a13 13 0 0 1 18 0z"/></svg>',
};

/* ---------- virtual files (saved in this browser) ---------- */
const FS = {
  all() { return store.get('files', { 'Welcome.txt': { type: 'text', data: 'Welcome to DeskEra!\n\nEverything you save here stays in this browser only.\nTry Paint, Mines, or type "help" in Terminal.' } }); },
  save(name, type, data) { const f = this.all(); f[name] = { type, data }; store.set('files', f); },
  remove(name) { const f = this.all(); delete f[name]; store.set('files', f); },
};

/* ---------- apps ---------- */
const APPS = {
  notepad: { name: 'Notepad', c: '#f2c94c', size: [520, 380], render: appNotepad },
  calc: { name: 'Calculator', c: '#ff9f43', size: [300, 420], render: appCalc },
  paint: { name: 'Paint', c: '#e74c3c', size: [640, 460], render: appPaint },
  files: { name: 'Files', c: '#f6b93b', size: [600, 400], render: appFiles },
  mines: { name: 'Mines', c: '#636e72', size: [330, 420], render: appMines },
  browser: { name: 'Browser', c: '#4aa3df', size: [760, 500], render: appBrowser },
  terminal: { name: 'Terminal', c: '#2ed573', size: [600, 360], render: appTerminal },
  clock: { name: 'Clock', c: '#ff4757', size: [340, 380], render: appClock },
  settings: { name: 'Settings', c: '#8395a7', size: [560, 480], render: appSettings },
  about: { name: 'About', c: '#5f6bff', size: [420, 320], render: appAbout },
};
const APP_ORDER = ['files', 'notepad', 'paint', 'calc', 'browser', 'mines', 'terminal', 'clock', 'settings', 'about'];

function appNotepad(el, ctx) {
  let name = ctx.arg || 'Untitled.txt';
  const ta = h('textarea', { spellcheck: 'false', 'aria-label': 'Text' });
  const f = FS.all()[name];
  if (f && f.type === 'text') ta.value = f.data;
  ctx.setTitle(name + ' - Notepad');
  const save = () => {
    const n = prompt('Save as', name);
    if (!n) return;
    name = /\.\w+$/.test(n) ? n : n + '.txt';
    FS.save(name, 'text', ta.value);
    ctx.setTitle(name + ' - Notepad');
    ctx.toast('Saved ' + name);
  };
  el.append(h('div', { class: 'notepad' },
    h('div', { class: 'toolbar' },
      h('button', { class: 'btn', onclick: () => { ta.value = ''; name = 'Untitled.txt'; ctx.setTitle(name + ' - Notepad'); } }, 'New'),
      h('button', { class: 'btn', onclick: save }, 'Save'),
      h('button', { class: 'btn', onclick: () => { const a = h('a', { href: URL.createObjectURL(new Blob([ta.value], { type: 'text/plain' })), download: name }); a.click(); } }, 'Download')),
    ta));
  setTimeout(() => ta.focus(), 50);
}

function appCalc(el) {
  let cur = '0', prev = null, op = null, fresh = true;
  const screen = h('div', { class: 'calc-screen', 'aria-live': 'polite' }, '0');
  const show = () => { screen.textContent = cur.length > 14 ? Number(cur).toExponential(8) : cur; };
  const calc = (a, b, o) => ({ '+': a + b, '−': a - b, '×': a * b, '÷': b === 0 ? NaN : a / b })[o];
  const press = k => {
    if (/\d/.test(k)) { cur = fresh || cur === '0' ? k : cur + k; fresh = false; }
    else if (k === '.') { if (fresh) { cur = '0.'; fresh = false; } else if (!cur.includes('.')) cur += '.'; }
    else if (k === 'C') { cur = '0'; prev = op = null; fresh = true; }
    else if (k === '±') cur = String(-Number(cur));
    else if (k === '%') cur = String(Number(cur) / 100);
    else if (k === '=') { if (op != null) { cur = String(+calc(prev, Number(cur), op).toPrecision(12)); prev = op = null; fresh = true; } }
    else { if (op != null && !fresh) cur = String(+calc(prev, Number(cur), op).toPrecision(12)); prev = Number(cur); op = k; fresh = true; }
    if (cur === 'NaN') cur = 'Error';
    show();
  };
  const keys = ['C', '±', '%', '÷', '7', '8', '9', '×', '4', '5', '6', '−', '1', '2', '3', '+', '0', '.', '='];
  const grid = h('div', { class: 'calc-keys' }, keys.map(k => h('button', { class: 'btn' + (k === '=' ? ' eq' : ''), style: k === '0' ? { gridColumn: 'span 2' } : null, onclick: () => press(k) }, k)));
  el.append(h('div', { class: 'calc' }, screen, grid));
  el.tabIndex = 0;
  el.addEventListener('keydown', e => {
    const map = { '*': '×', '/': '÷', '-': '−', '+': '+', Enter: '=', '=': '=', Escape: 'C', Backspace: 'C', '.': '.', '%': '%' };
    const k = /^\d$/.test(e.key) ? e.key : map[e.key];
    if (k) { e.preventDefault(); press(k); }
  });
}

function appPaint(el, ctx) {
  const colors = ['#111111', '#ffffff', '#e74c3c', '#f39c12', '#f1c40f', '#2ecc71', '#1abc9c', '#3498db', '#9b59b6', '#ff6b9d', '#8d6e63'];
  let color = colors[0], size = 4, erase = false;
  const canvas = h('canvas', { 'aria-label': 'Drawing area' });
  const g = canvas.getContext('2d');
  const swatches = colors.map(c => h('button', { class: 'swatch' + (c === color ? ' on' : ''), style: { background: c }, 'aria-label': 'Colour ' + c, onclick: e => { color = c; erase = false; $$('.swatch', el).forEach(s => s.classList.remove('on')); e.currentTarget.classList.add('on'); } }));
  const sizeIn = h('input', { type: 'range', min: 1, max: 40, value: size, 'aria-label': 'Brush size', oninput: e => { size = +e.target.value; } });
  const save = () => {
    const n = prompt('Save picture as', 'Drawing.png');
    if (!n) return;
    const name = /\.png$/i.test(n) ? n : n + '.png';
    FS.save(name, 'image', canvas.toDataURL('image/png'));
    ctx.toast('Saved ' + name);
  };
  el.append(h('div', { class: 'paint' },
    h('div', { class: 'toolbar' }, swatches, sizeIn,
      h('button', { class: 'btn', onclick: () => { erase = !erase; ctx.toast(erase ? 'Eraser on' : 'Brush on'); } }, 'Eraser'),
      h('button', { class: 'btn', onclick: () => { g.fillStyle = '#fff'; g.fillRect(0, 0, canvas.width, canvas.height); } }, 'Clear'),
      h('button', { class: 'btn', onclick: save }, 'Save')),
    canvas));
  const fit = () => {
    const r = canvas.getBoundingClientRect();
    if (!r.width || !r.height) return;
    const dpr = window.devicePixelRatio || 1;
    const old = document.createElement('canvas'); old.width = canvas.width; old.height = canvas.height;
    old.getContext('2d').drawImage(canvas, 0, 0);
    canvas.width = Math.round(r.width * dpr); canvas.height = Math.round(r.height * dpr);
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.fillStyle = '#fff'; g.fillRect(0, 0, canvas.width, canvas.height);
    g.drawImage(old, 0, 0);
    g.scale(dpr, dpr);
  };
  new ResizeObserver(fit).observe(canvas);
  if (ctx.arg) { const f = FS.all()[ctx.arg]; if (f) { const im = new Image(); im.onload = () => g.drawImage(im, 0, 0, canvas.width / (devicePixelRatio || 1), canvas.height / (devicePixelRatio || 1)); im.src = f.data; } }
  let last = null;
  const pos = e => { const r = canvas.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  canvas.addEventListener('pointerdown', e => { canvas.setPointerCapture(e.pointerId); last = pos(e); draw(e); });
  canvas.addEventListener('pointermove', e => { if (last) draw(e); });
  const end = () => { last = null; };
  canvas.addEventListener('pointerup', end); canvas.addEventListener('pointercancel', end);
  function draw(e) {
    const p = pos(e);
    g.strokeStyle = erase ? '#ffffff' : color; g.lineWidth = size * (e.pressure && e.pointerType === 'pen' ? e.pressure * 2 : 1);
    g.lineCap = g.lineJoin = 'round';
    g.beginPath(); g.moveTo(last[0], last[1]); g.lineTo(p[0], p[1]); g.stroke();
    last = p;
  }
}

function appFiles(el, ctx) {
  let place = 'docs';
  const side = h('aside');
  const grid = h('div', { class: 'files' });
  const draw = () => {
    side.replaceChildren(
      h('button', { class: place === 'docs' ? 'on' : '', onclick: () => { place = 'docs'; draw(); } }, 'Documents'),
      h('button', { class: place === 'apps' ? 'on' : '', onclick: () => { place = 'apps'; draw(); } }, 'Apps'));
    grid.replaceChildren();
    if (place === 'apps') {
      APP_ORDER.forEach(id => grid.append(h('button', { class: 'file', ondblclick: () => ctx.open(id), onclick: e => { if (e.pointerType !== 'mouse') ctx.open(id); } , html: ICON[id] + `<span>${APPS[id].name}</span>` })));
      return;
    }
    const files = FS.all();
    const names = Object.keys(files).sort();
    if (!names.length) grid.append(h('p', { class: 'muted' }, 'No files yet. Save something from Notepad or Paint.'));
    names.forEach(n => {
      const f = files[n];
      const open = () => ctx.open(f.type === 'image' ? 'paint' : 'notepad', n);
      const b = h('button', { class: 'file', title: n, ondblclick: open, html: (f.type === 'image' ? ICON.pic : ICON.doc) + `<span></span>` });
      b.querySelector('span').textContent = n;
      b.addEventListener('click', e => { if (e.pointerType && e.pointerType !== 'mouse') open(); });
      b.addEventListener('contextmenu', e => { e.preventDefault(); if (confirm('Delete ' + n + '?')) { FS.remove(n); draw(); } });
      grid.append(b);
    });
  };
  draw();
  el.append(h('div', { class: 'explorer' }, side, h('div', {}, h('div', { class: 'toolbar' }, h('span', { class: 'muted' }, 'Double-click (or tap) to open. Right-click a file to delete it.')), grid)));
}

function appMines(el) {
  const W = 9, H = 9, M = 10;
  let board, started, over, flags, flagMode = false, t0 = 0, timer;
  const grid = h('div', { class: 'mines-grid', style: { gridTemplateColumns: `repeat(${W}, auto)` } });
  const left = h('b', {}, M), time = h('b', {}, '0');
  const face = h('button', { class: 'btn', 'aria-label': 'New game', onclick: reset }, '🙂');
  const flagBtn = h('button', { class: 'btn', onclick: () => { flagMode = !flagMode; flagBtn.textContent = flagMode ? 'Flag mode: on' : 'Flag mode: off'; } }, 'Flag mode: off');
  el.append(h('div', { class: 'mines' }, h('div', { class: 'mines-bar' }, left, face, time), grid, flagBtn, h('p', { class: 'muted' }, 'Right-click or long-press to flag.')));
  function reset() {
    clearInterval(timer); started = over = false; flags = 0; left.textContent = M; time.textContent = '0'; face.textContent = '🙂';
    board = Array.from({ length: W * H }, () => ({ mine: false, open: false, flag: false, n: 0 }));
    grid.replaceChildren(...board.map((_, i) => {
      const b = h('button', { class: 'cell', 'aria-label': 'Cell' });
      let press;
      b.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse') press = setTimeout(() => { press = 'long'; flag(i); }, 450); });
      b.addEventListener('pointerup', () => { if (press !== 'long') clearTimeout(press); });
      b.addEventListener('click', () => { if (press === 'long') { press = null; return; } flagMode ? flag(i) : open(i); });
      b.addEventListener('contextmenu', e => { e.preventDefault(); flag(i); });
      return b;
    }));
  }
  const nb = i => { const x = i % W, y = (i / W) | 0, r = []; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const X = x + dx, Y = y + dy; if ((dx || dy) && X >= 0 && Y >= 0 && X < W && Y < H) r.push(Y * W + X); } return r; };
  function plant(safe) {
    const banned = new Set([safe, ...nb(safe)]);
    let n = 0;
    while (n < M) { const i = Math.floor(Math.random() * W * H); if (!banned.has(i) && !board[i].mine) { board[i].mine = true; n++; } }
    board.forEach((c, i) => { c.n = nb(i).filter(j => board[j].mine).length; });
    started = true; t0 = Date.now(); timer = setInterval(() => { time.textContent = Math.min(999, ((Date.now() - t0) / 1000) | 0); }, 500);
  }
  function flag(i) {
    const c = board[i]; if (over || c.open) return;
    c.flag = !c.flag; flags += c.flag ? 1 : -1; left.textContent = M - flags;
    grid.children[i].textContent = c.flag ? '🚩' : '';
  }
  function open(i) {
    if (over) return;
    if (!started) plant(i);
    const c = board[i]; if (c.flag || c.open) return;
    if (c.mine) {
      over = true; clearInterval(timer); face.textContent = '😵';
      board.forEach((d, j) => { if (d.mine) { grid.children[j].textContent = '💣'; grid.children[j].classList.add('open'); } });
      grid.children[i].classList.add('boom'); return;
    }
    const stack = [i];
    while (stack.length) {
      const j = stack.pop(), d = board[j];
      if (d.open || d.flag) continue;
      d.open = true;
      const b = grid.children[j]; b.classList.add('open'); b.textContent = d.n || ''; if (d.n) b.classList.add('n' + d.n);
      if (!d.n) nb(j).forEach(k => { if (!board[k].open) stack.push(k); });
    }
    if (board.every(d => d.open || d.mine)) { over = true; clearInterval(timer); face.textContent = '😎'; }
  }
  reset();
}

function appBrowser(el) {
  const home = `<!doctype html><meta name=viewport content="width=device-width"><style>body{font:15px/1.5 system-ui,sans-serif;margin:0;padding:28px;color:#222;background:linear-gradient(#f6f9ff,#fff)}h1{margin:0 0 6px;font-weight:600}a{display:block;padding:10px 12px;margin:6px 0;border-radius:10px;background:#eef3ff;color:#1a4fd6;text-decoration:none}p{color:#666}</style>
<h1>Start page</h1><p>Type an address above. Many big sites refuse to open inside another page. If one stays blank, use "New tab".</p>
<a href="https://en.wikipedia.org/wiki/Special:Random" target="_self">A random Wikipedia article</a>
<a href="https://www.openstreetmap.org/export/embed.html" target="_self">OpenStreetMap</a>
<a href="https://archive.org/details/softwarelibrary_msdos_games" target="_self">Old games at the Internet Archive</a>`;
  const frame = h('iframe', { title: 'Web page', srcdoc: home, sandbox: 'allow-scripts allow-forms allow-same-origin allow-popups', referrerpolicy: 'no-referrer' });
  const url = h('input', { class: 'field', type: 'url', placeholder: 'Type an address', 'aria-label': 'Address', autocapitalize: 'off', spellcheck: 'false' });
  const go = e => {
    e && e.preventDefault();
    let u = url.value.trim(); if (!u) return;
    if (!/^https?:\/\//i.test(u)) u = /\s/.test(u) || !/\./.test(u) ? 'https://duckduckgo.com/html/?q=' + encodeURIComponent(u) : 'https://' + u;
    url.value = u; frame.removeAttribute('srcdoc'); frame.src = u;
  };
  el.append(h('div', { class: 'browser' },
    h('div', { class: 'toolbar' },
      h('button', { class: 'btn', 'aria-label': 'Home', onclick: () => { frame.removeAttribute('src'); frame.srcdoc = home; url.value = ''; } }, '⌂'),
      h('form', { onsubmit: go }, url, h('button', { class: 'btn' }, 'Go')),
      h('button', { class: 'btn', onclick: () => { if (url.value) window.open(url.value, '_blank', 'noopener'); } }, 'New tab')),
    frame));
}

function appTerminal(el, ctx) {
  const out = h('div');
  const input = h('input', { 'aria-label': 'Command', autocapitalize: 'off', spellcheck: 'false', autocomplete: 'off' });
  const promptTxt = () => (document.body.className.match(/era-(1995|2001)\b/) ? 'C:\\>' : 'deskera ~ $ ');
  const pr = h('span', {}, promptTxt());
  const term = h('div', { class: 'term', onclick: () => input.focus() }, out, h('div', { class: 'term-line' }, pr, input));
  const print = t => { out.append(h('div', {}, t)); term.scrollTop = term.scrollHeight; };
  const hist = []; let hi = 0;
  print('DeskEra Terminal. Type "help" to see commands.\n');
  const cmds = {
    help: () => 'help, ver, date, time, echo <text>, ls, cat <file>, open <app>, era <id>, eras, clear, exit',
    ver: () => 'DeskEra 1.0 — running in ' + navigator.userAgent.split(') ')[0] + ')',
    date: () => new Date().toDateString(), time: () => new Date().toLocaleTimeString(),
    echo: a => a, ls: () => Object.keys(FS.all()).join('\n') || '(empty)', dir: () => cmds.ls(),
    cat: a => { const f = FS.all()[a]; return !f ? 'No such file: ' + a : f.type === 'text' ? f.data : '(picture — open it in Paint)'; },
    type: a => cmds.cat(a),
    open: a => { const id = Object.keys(APPS).find(k => k === a.toLowerCase() || APPS[k].name.toLowerCase() === a.toLowerCase()); if (!id) return 'Unknown app. Try: ' + APP_ORDER.join(', '); ctx.open(id); return 'Opening ' + APPS[id].name + '…'; },
    eras: () => ERAS.map(e => `${e.id.padEnd(6)} ${e.name} (${e.year})`).join('\n'),
    era: a => { if (!ERAS.some(e => e.id === a)) return 'Unknown era. Type "eras" to list them.'; setTimeout(() => start(a), 300); return 'Switching to ' + eraById(a).name + '…'; },
    clear: () => { out.replaceChildren(); return null; }, cls: () => cmds.clear(), exit: () => { ctx.close(); return null; },
  };
  input.addEventListener('keydown', e => {
    if (e.key === 'ArrowUp') { if (hi > 0) input.value = hist[--hi]; e.preventDefault(); return; }
    if (e.key === 'ArrowDown') { input.value = hist[++hi] || ''; hi = Math.min(hi, hist.length); e.preventDefault(); return; }
    if (e.key !== 'Enter') return;
    const line = input.value; input.value = '';
    if (line.trim()) { hist.push(line); hi = hist.length; }
    print(promptTxt() + line);
    const [c, ...rest] = line.trim().split(/\s+/);
    if (!c) return;
    const fn = cmds[c.toLowerCase()];
    const r = fn ? fn(rest.join(' ')) : `'${c}' is not a command. Type "help".`;
    if (r != null) print(r);
  });
  el.append(term);
  setTimeout(() => input.focus(), 50);
}

function appClock(el) {
  const big = h('div', { style: { fontSize: '54px', fontWeight: 300, fontVariantNumeric: 'tabular-nums', textAlign: 'center' } });
  const day = h('div', { class: 'muted', style: { textAlign: 'center', marginBottom: '18px' } });
  const sw = h('div', { style: { fontSize: '30px', fontVariantNumeric: 'tabular-nums', textAlign: 'center' } }, '00:00.0');
  let running = false, base = 0, from = 0;
  const btn = h('button', { class: 'btn', onclick: () => { running = !running; if (running) from = performance.now(); else base += performance.now() - from; btn.textContent = running ? 'Stop' : 'Start'; } }, 'Start');
  const tick = () => {
    if (!el.isConnected) return;
    const d = new Date(); big.textContent = `${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
    day.textContent = d.toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
    const ms = base + (running ? performance.now() - from : 0);
    sw.textContent = `${pad((ms / 60000) | 0)}:${pad(((ms / 1000) | 0) % 60)}.${((ms / 100) | 0) % 10}`;
    requestAnimationFrame(tick);
  };
  el.append(h('div', { style: { padding: '24px 16px', display: 'grid', gap: '6px' } }, big, day, h('h3', { style: { margin: '10px 0 0', textAlign: 'center', fontWeight: 500 } }, 'Stopwatch'), sw,
    h('div', { style: { display: 'flex', gap: '8px', justifyContent: 'center', marginTop: '8px' } }, btn, h('button', { class: 'btn', onclick: () => { base = 0; from = performance.now(); } }, 'Reset'))));
  requestAnimationFrame(tick);
}

function eraThumb(e) {
  return h('div', { class: `thumb t-${e.id}${e.kind === 'phone' ? ' phone-thumb' : ''}` }, h('b'), h('i'));
}
function appSettings(el, ctx) {
  const cur = store.get('era', '2021');
  const row = kind => h('div', { class: 'era-row' }, ERAS.filter(e => e.kind === kind).map(e =>
    h('button', { class: 'era-pick' + (e.id === cur ? ' on' : ''), onclick: () => start(e.id) }, eraThumb(e), h('strong', {}, e.name), h('div', { class: 'muted' }, e.year))));
  const motion = h('input', { type: 'checkbox', checked: !store.get('noMotion', false), onchange: e => { store.set('noMotion', !e.target.checked); document.body.classList.toggle('no-motion', !e.target.checked); } });
  const sparks = h('input', { type: 'checkbox', checked: store.get('sparks', true), onchange: e => store.set('sparks', e.target.checked) });
  el.append(h('div', { class: 'settings' },
    h('section', {}, h('h3', {}, 'Desktop eras'), row('desk')),
    h('section', {}, h('h3', {}, 'Phone eras'), row('phone')),
    h('section', {}, h('h3', {}, 'Effects'),
      h('label', { class: 'switch' }, motion, 'Animations'),
      h('label', { class: 'switch' }, sparks, 'Sparks when you click'),
      h('label', { class: 'switch' }, 'Graphics ', gfxSelect())),
    h('section', {}, h('h3', {}, 'Storage'),
      h('button', { class: 'btn', onclick: () => { if (confirm('Delete all saved files and settings?')) { Object.keys(localStorage).filter(k => k.startsWith('deskera.')).forEach(k => localStorage.removeItem(k)); location.reload(); } } }, 'Reset everything'))));
  void ctx;
}

function appAbout(el) {
  el.append(h('div', { class: 'about' },
    h('h2', {}, 'DeskEra'),
    h('p', {}, 'Thirty years of desktops and phones, rebuilt by hand in plain HTML, CSS and JavaScript. No sign-up, no tracking, no downloads.'),
    h('p', { class: 'muted' }, 'An independent fan project. Not affiliated with, endorsed by or connected to any operating-system or phone maker. All artwork is original.'),
    h('p', { class: 'muted' }, 'Your files are saved only in this browser.')));
}

/* =====================================================================
   DESKTOP SHELL
   ===================================================================== */
const Desk = (() => {
  const wins = new Map();
  let z = 10, seq = 0, cascade = 0;
  const layer = $('#windows'), tasks = $('#tasks');

  function open(id, arg) {
    const app = APPS[id]; if (!app) return;
    const wid = 'w' + (++seq);
    const vw = layer.clientWidth, vh = layer.clientHeight;
    const w = Math.min(app.size[0], vw - 20), hgt = Math.min(app.size[1], vh - 20);
    const x = Math.max(10, Math.min(vw - w - 10, (vw - w) / 2 - 160 + cascade * 60));
    const y = Math.max(10, Math.min(vh - hgt - 10, (vh - hgt) / 2 - 90 + cascade * 44));
    cascade = (cascade + 1) % 8;
    const title = h('span', { class: 'title' }, app.name);
    const body = h('div', { class: 'body' });
    const el = h('section', { class: 'window', role: 'dialog', 'aria-label': app.name, style: { left: x + 'px', top: y + 'px', width: w + 'px', height: hgt + 'px' } },
      h('header', { class: 'titlebar', html: ICON[id] }, title, h('div', { class: 'wbtns' },
        h('button', { class: 'wbtn', 'data-act': 'min', 'aria-label': 'Minimise', onclick: () => minimize(wid) }, '–'),
        h('button', { class: 'wbtn', 'data-act': 'max', 'aria-label': 'Maximise', onclick: () => toggleMax(wid) }, '□'),
        h('button', { class: 'wbtn close', 'data-act': 'close', 'aria-label': 'Close', onclick: () => close(wid) }, '✕'))),
      body, h('div', { class: 'resize', 'aria-hidden': 'true' }));
    $('.titlebar', el).prepend($('.titlebar svg', el));
    layer.append(el);
    const btn = h('button', { class: 'task', html: ICON[id], onclick: () => taskClick(wid) }, h('span', {}, app.name));
    tasks.append(btn);
    const win = { id: wid, app: id, el, btn, title, min: false };
    wins.set(wid, win);
    dragify(win); focus(wid); layoutTasks(); refreshPins();
    app.render(body, { arg, setTitle: t => { title.textContent = t; btn.lastChild.textContent = t; }, close: () => close(wid), open, toast });
  }
  function focus(wid) {
    wins.forEach(w => { w.el.classList.remove('active'); w.btn.classList.remove('active'); });
    const w = wins.get(wid); if (!w) return;
    w.el.style.zIndex = ++z; w.el.classList.add('active'); w.btn.classList.add('active');
    $('#mb-app').textContent = APPS[w.app].name;
  }
  function refreshPins() { $$('.pin', $('#dock-pins')).forEach(p => p.classList.toggle('running', [...wins.values()].some(w => w.app === p.dataset.app))); }
  function pinClick(id) {
    const list = [...wins.values()].filter(w => w.app === id);
    if (!list.length) return open(id);
    const w = list[list.length - 1];
    if (w.min) { w.min = false; w.el.hidden = false; }
    focus(w.id);
  }
  function minimize(wid) { const w = wins.get(wid); w.min = true; w.el.hidden = true; w.btn.classList.remove('active'); }
  function toggleMax(wid) { wins.get(wid).el.classList.toggle('maximized'); }
  function close(wid) {
    const w = wins.get(wid); if (!w) return;
    wins.delete(wid); w.btn.remove(); layoutTasks(); refreshPins(); if (!wins.size) $('#mb-app').textContent = 'Finder';
    if (reduced()) w.el.remove(); else { w.el.classList.add('closing'); setTimeout(() => w.el.remove(), 140); }
  }
  function taskClick(wid) {
    const w = wins.get(wid);
    if (w.min) { w.min = false; w.el.hidden = false; focus(wid); }
    else if (w.el.classList.contains('active')) minimize(wid);
    else focus(wid);
  }
  function closeAll() { [...wins.keys()].forEach(close); }
  function layoutTasks() { document.body.style.setProperty('--tasks-w', tasks.scrollWidth + 'px'); }
  function dragify(w) {
    const bar = $('.titlebar', w.el), grip = $('.resize', w.el);
    w.el.addEventListener('pointerdown', () => focus(w.id), true);
    bar.addEventListener('dblclick', e => { if (!e.target.closest('.wbtn')) toggleMax(w.id); });
    bar.addEventListener('pointerdown', e => {
      if (e.target.closest('.wbtn') || w.el.classList.contains('maximized') || innerWidth <= 700) return;
      const sx = e.clientX - w.el.offsetLeft, sy = e.clientY - w.el.offsetTop;
      bar.setPointerCapture(e.pointerId);
      const move = ev => {
        w.el.style.left = Math.max(-w.el.offsetWidth + 80, Math.min(layer.clientWidth - 80, ev.clientX - sx)) + 'px';
        w.el.style.top = Math.max(0, Math.min(layer.clientHeight - 30, ev.clientY - sy)) + 'px';
      };
      const up = () => { bar.removeEventListener('pointermove', move); bar.removeEventListener('pointerup', up); };
      bar.addEventListener('pointermove', move); bar.addEventListener('pointerup', up);
    });
    grip.addEventListener('pointerdown', e => {
      e.stopPropagation(); grip.setPointerCapture(e.pointerId);
      const sw = w.el.offsetWidth - e.clientX, sh = w.el.offsetHeight - e.clientY;
      const move = ev => { w.el.style.width = Math.max(240, sw + ev.clientX) + 'px'; w.el.style.height = Math.max(160, sh + ev.clientY) + 'px'; };
      const up = () => { grip.removeEventListener('pointermove', move); grip.removeEventListener('pointerup', up); };
      grip.addEventListener('pointermove', move); grip.addEventListener('pointerup', up);
    });
  }

  /* desktop icons, start menu, clock */
  function build() {
    const icons = $('#icons');
    icons.replaceChildren(...['files', 'browser', 'notepad', 'paint', 'mines', 'terminal', 'settings'].map(id => {
      const b = h('button', { class: 'd-icon', role: 'listitem', html: ICON[id] }, h('span', {}, APPS[id].name));
      b.addEventListener('click', e => { $$('.d-icon').forEach(d => d.classList.remove('selected')); b.classList.add('selected'); if (e.pointerType && e.pointerType !== 'mouse') open(id); });
      b.addEventListener('dblclick', () => open(id));
      b.addEventListener('keydown', e => { if (e.key === 'Enter') open(id); });
      return b;
    }));
    const pins = $('#dock-pins');
    pins.replaceChildren(h('button', { class: 'pin launch', 'aria-label': 'All apps', title: 'All apps', html: svg('<rect x="3" y="3" width="7.5" height="7.5" rx="2" fill="#ff6b6b"/><rect x="13.5" y="3" width="7.5" height="7.5" rx="2" fill="#ffd93d"/><rect x="3" y="13.5" width="7.5" height="7.5" rx="2" fill="#6bcb77"/><rect x="13.5" y="13.5" width="7.5" height="7.5" rx="2" fill="#4d96ff"/>'), onclick: e => { e.stopPropagation(); menu(); } }),
      ...['files', 'browser', 'notepad', 'paint', 'calc', 'mines', 'terminal', 'clock', 'settings'].map(id => h('button', { class: 'pin', 'data-app': id, title: APPS[id].name, 'aria-label': APPS[id].name, html: ICON[id], onclick: () => pinClick(id) })));
    refreshPins();
    const list = $('#sm-apps');
    const fill = q => list.replaceChildren(...APP_ORDER.filter(id => APPS[id].name.toLowerCase().includes(q.toLowerCase())).map(id =>
      h('button', { class: 'sm-app', html: ICON[id], onclick: () => { menu(false); open(id); } }, h('span', {}, APPS[id].name))));
    fill('');
    $('#sm-search').oninput = e => fill(e.target.value);
    $('#sm-search').onkeydown = e => { if (e.key === 'Enter') { const f = $('.sm-app', list); if (f) f.click(); } };
  }
  function menu(show) {
    const m = $('#start-menu'), b = $('#start-btn');
    const on = show ?? m.hidden;
    m.hidden = !on; b.setAttribute('aria-expanded', on);
    if (on) { $('#sm-search').value = ''; $('#sm-search').dispatchEvent(new Event('input')); if (matchMedia('(pointer: fine)').matches) $('#sm-search').focus(); }
  }
  $('#start-btn').addEventListener('click', e => { e.stopPropagation(); menu(); });
  document.addEventListener('pointerdown', e => { if (!e.target.closest('#start-menu, #start-btn')) menu(false); if (!e.target.closest('.d-icon')) $$('.d-icon').forEach(d => d.classList.remove('selected')); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') menu(false); });
  $('#mb-logo').addEventListener('click', e => { e.stopPropagation(); menu(); });
  /* dock magnification (Mac eras) */
  const bar = $('#taskbar');
  bar.addEventListener('pointermove', e => {
    if (!document.body.classList.contains('mac') || document.body.classList.contains('era-m1988') || reduced() || e.pointerType !== 'mouse') return;
    $$('.pin', bar).forEach(p => { const r = p.getBoundingClientRect(); const d = Math.abs(e.clientX - (r.left + r.width / 2)); p.style.setProperty('--mag', Math.max(1, 1.7 - d / 160).toFixed(3)); });
  });
  bar.addEventListener('pointerleave', () => $$('.pin', bar).forEach(p => p.style.setProperty('--mag', 1)));
  $('#sm-era').onclick = () => { menu(false); showPicker(); };
  $('#sm-off').onclick = () => { menu(false); closeAll(); $('#desktop').hidden = true; $('#shutdown').hidden = false; };
  $('#power-on').onclick = () => { $('#shutdown').hidden = true; start(store.get('era', '2021')); };
  const clock = $('#clock');
  setInterval(() => { const d = new Date(); clock.textContent = `${pad(d.getHours())}:${pad(d.getMinutes())}`; clock.title = d.toDateString();
    $('#mb-clock').textContent = d.toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short' }) + '  ' + clock.textContent; }, 1000);
  return { open, closeAll, build, menu };
})();

/* =====================================================================
   PHONE SHELL
   ===================================================================== */
const Phone = (() => {
  const stage = $('#phonestage');
  let era, screen, wall, lock, home, appview = null, recentsEl = null, shade, status, nav, island, open = [], locked = true;

  function build(e) {
    era = e; open = []; appview = recentsEl = null; locked = true;
    stage.className = 'phonestage ' + e.id + (e.os === 'i' ? ' ios' : ' droid');
    stage.style.setProperty('--p-accent', e.os === 'i' ? '#0a84ff' : e.id === 'p2011' ? '#33b5e5' : e.id === 'p2014' ? '#009688' : '#a8c7fa');
    screen = h('div', { class: 'screen' });
    const device = h('div', { class: 'device' }, h('span', { class: 'speaker' }), screen);
    stage.replaceChildren(
      h('div', { class: 'stage-glow' }),
      h('aside', { class: 'stage-side' }, h('h2', {}, e.name), h('p', {}, e.year + ' — ' + e.blurb),
        h('div', { class: 'row' }, ERAS.filter(x => x.kind === 'phone').map(x => h('button', { class: x.id === e.id ? 'on' : '', onclick: () => start(x.id) }, x.year + ' ' + x.name.split(' · ')[1]))),
        h('p', { style: { marginTop: '14px', fontSize: '13px' } }, h('button', { onclick: showPicker }, '← All eras'))),
      h('div', { class: 'dev-shadow' }),
      device);
    if (e.nav === 'homebtn') device.append(h('button', { class: 'homebtn', 'aria-label': 'Home button', onclick: homeKey }));
    if (e.nav === 'hw') device.append(h('div', { class: 'hw-keys' },
      h('button', { 'aria-label': 'Home', html: UI.home, onclick: homeKey }), h('button', { 'aria-label': 'Menu', html: UI.menu, onclick: () => toggleShade() }),
      h('button', { 'aria-label': 'Back', html: UI.back, onclick: back }), h('button', { 'aria-label': 'Search', html: UI.search, onclick: () => openApp('browser') })));

    wall = h('div', { class: 'p-wall' });
    status = h('div', { class: 'p-status' + (e.light ? '' : '') }, h('span', { class: 'p-time' }), h('span', { class: 'p-ic', html: UI.signal + UI.wifiS }, h('span', { class: 'batt' }, h('i'))));
    island = e.island ? h('div', { class: 'island' }, h('span', { class: 'isl-ic' }), h('span', { class: 'isl-txt' })) : null;
    lock = buildLock();
    home = buildHome();
    shade = buildShade();
    nav = buildNav();
    screen.append(wall, home, lock, status, shade, nav, h('div', { class: 'p-dim' }), h('div', { class: 'p-torch' }));
    if (island) screen.append(island);
    if (e.id === 'i2017') screen.append(h('div', { class: 'notch' }));
    screen.append(h('span', { class: 'punch' }));
    tick(); setStatusTone('lock');
    battery();
    stage.onpointermove = ev => {
      if (reduced() || lite() || innerWidth <= 700) return;
      const rx = (ev.clientX / innerWidth - .5), ry = (ev.clientY / innerHeight - .5);
      device.style.transform = `perspective(1400px) rotateY(${rx * 6}deg) rotateX(${-ry * 5}deg)`;
      wall.style.transform = `translate(${-rx * 14}px, ${-ry * 14}px) scale(1.04)`;
    };
    stage.onpointerleave = () => { device.style.transform = ''; wall.style.transform = ''; };
  }

  function buildLock() {
    const t = h('div', { class: 'p-lock-time' }), d = h('div', { class: 'p-lock-date' });
    const el = h('div', { class: 'p-lock' }, t, d);
    if (era.lock === 'slide') {
      const knob = h('div', { class: 'knob', html: '&#10140;' });
      const bar = h('div', { class: 'slide-unlock' }, knob, h('div', { class: 'lbl' }, 'slide to unlock'));
      el.append(bar);
      knob.addEventListener('pointerdown', e => {
        knob.setPointerCapture(e.pointerId);
        const max = bar.clientWidth - knob.offsetWidth - 12, x0 = e.clientX;
        const mv = ev => { knob.style.transform = `translateX(${Math.max(0, Math.min(max, ev.clientX - x0))}px)`; };
        const up = ev => {
          knob.removeEventListener('pointermove', mv); knob.removeEventListener('pointerup', up);
          if (ev.clientX - x0 > max * .8) unlock(); else { knob.style.transition = 'transform .25s'; knob.style.transform = ''; setTimeout(() => { knob.style.transition = ''; }, 260); }
        };
        knob.addEventListener('pointermove', mv); knob.addEventListener('pointerup', up);
      });
      knob.addEventListener('keydown', e => { if (e.key === 'Enter') unlock(); });
      knob.tabIndex = 0;
    } else {
      el.append(h('button', { class: 'p-lock-hint', html: UI.up, onclick: unlock }, h('span', {}, era.os === 'i' ? 'Swipe up to open' : 'Swipe up to unlock')));
      let y0 = null;
      el.addEventListener('pointerdown', e => { y0 = e.clientY; el.style.transition = 'none'; });
      el.addEventListener('pointermove', e => { if (y0 != null) el.style.transform = `translateY(${Math.min(0, e.clientY - y0)}px)`; });
      const end = e => { if (y0 == null) return; const dy = e.clientY - y0; y0 = null; el.style.transition = ''; el.style.transform = ''; if (dy < -90) unlock(); };
      el.addEventListener('pointerup', end); el.addEventListener('pointercancel', end);
    }
    el._t = t; el._d = d;
    return el;
  }
  function unlock() {
    locked = false; lock.classList.add('gone'); setStatusTone('home');
    home.classList.remove('in'); void home.offsetWidth; home.classList.add('in');
    islandPulse('🔓', 'Unlocked');
  }

  function buildHome() {
    const w = h('div', { class: 'p-widget' }, h('div', { class: 'w-time' }), h('div', { class: 'w-date' }));
    const search = h('button', { class: 'p-search', onclick: () => openApp('browser') }, era.os === 'i' ? 'Search' : 'Search the web');
    const ic = (id, i) => {
      const b = h('button', { class: 'p-app-ic', style: { '--i': i, '--c': APPS[id].c }, 'aria-label': APPS[id].name },
        h('span', { class: 'ic', html: ICON[id] }), h('span', {}, APPS[id].name));
      b.onclick = () => openApp(id, null, b);
      return b;
    };
    const dockIds = ['browser', 'files', 'notepad', 'settings'];
    const gridIds = APP_ORDER.filter(id => !dockIds.includes(id));
    const el = h('div', { class: 'p-home' }, w, search, h('div', { class: 'p-grid' }, gridIds.map(ic)), h('div', { class: 'p-dock' }, dockIds.map((id, i) => ic(id, i + gridIds.length))));
    el._w = w;
    return el;
  }

  function buildNav() {
    const n = h('div', { class: 'p-nav' });
    if (era.nav === 'three') {
      const icons = era.id === 'p2014' ? [UI.tri, UI.home, UI.sq] : [UI.back, UI.home, UI.recents];
      n.append(h('button', { 'aria-label': 'Back', html: icons[0], onclick: back }), h('button', { 'aria-label': 'Home', html: icons[1], onclick: homeKey }), h('button', { 'aria-label': 'Recent apps', html: icons[2], onclick: toggleRecents }));
    } else if (era.nav === 'hw') {
      n.append(h('button', { 'aria-label': 'Back', html: UI.back, onclick: back }), h('button', { 'aria-label': 'Home', html: UI.home, onclick: homeKey }), h('button', { 'aria-label': 'Recent apps', html: UI.recents, onclick: toggleRecents }));
    } else if (era.nav === 'pill' || era.nav === 'indicator') {
      const pill = h('button', { class: 'pill', 'aria-label': 'Home (hold for recent apps)' });
      let t, held, y0;
      pill.addEventListener('pointerdown', e => { held = false; y0 = e.clientY; t = setTimeout(() => { held = true; toggleRecents(); }, 420); });
      pill.addEventListener('pointerup', e => { clearTimeout(t); if (held) return; if (y0 - e.clientY > 30 && appview) { toggleRecents(); return; } homeKey(); });
      n.append(pill);
    }
    return n;
  }

  function buildShade() {
    const tiles = [['wifi', 'Wi-Fi', true], ['bt', 'Bluetooth', false], ['torch', 'Torch', false], ['moon', 'Do not disturb', false], ['plane', 'Flight mode', false], ['sun', 'Auto-rotate', true]];
    const el = h('div', { class: 'p-shade', role: 'dialog', 'aria-label': era.os === 'i' ? 'Control centre' : 'Quick settings' },
      h('h4', {}, era.os === 'i' ? 'Control centre' : 'Quick settings'),
      h('div', { class: 'tiles' }, tiles.map(([k, label, on]) => {
        const b = h('button', { class: 'tile' + (on ? ' on' : ''), html: UI[k] }, h('span', {}, label));
        b.onclick = () => { b.classList.toggle('on'); if (k === 'torch') $('.p-torch', screen).classList.toggle('on', b.classList.contains('on')); if (k === 'plane') islandPulse('✈', b.classList.contains('on') ? 'Flight mode on' : 'Flight mode off'); };
        return b;
      })),
      h('label', { class: 'bright', html: UI.sun }, h('input', { type: 'range', min: 20, max: 100, value: 100, 'aria-label': 'Brightness', oninput: e => { $('.p-dim', screen).style.opacity = (100 - e.target.value) / 100 * .8; } })),
      h('div', { class: 'notif' }, h('b', {}, 'DeskEra'), 'Welcome! Pull down from the top any time to open this panel.'),
      h('div', { class: 'notif' }, h('b', {}, 'Tip'), era.nav === 'indicator' || era.nav === 'pill' ? 'Tap the bar at the bottom to go home. Hold it to see recent apps.' : 'Use the buttons at the bottom to go back, home or see recent apps.'),
      h('div', { class: 'shade-handle' }));
    let y0 = null;
    el.addEventListener('pointerdown', e => { if (e.target.closest('button, input')) return; y0 = e.clientY; });
    el.addEventListener('pointerup', e => { if (y0 != null && y0 - e.clientY > 40) toggleShade(false); y0 = null; });
    return el;
  }
  function toggleShade(show) {
    const on = show ?? !shade.classList.contains('open');
    shade.classList.toggle('open', on);
    wall.classList.toggle('blur', on && era.os === 'i');
  }

  function openApp(id, arg, fromEl) {
    if (locked) unlock();
    if (recentsEl) closeRecents();
    toggleShade(false);
    if (appview) appview.remove();
    const app = APPS[id];
    const title = h('span', {}, app.name);
    const body = h('div', { class: 'p-appbody' });
    const backBtn = h('button', { 'aria-label': 'Back', html: UI.back, onclick: back });
    const bar = h('header', { class: 'p-appbar' }, backBtn, title);
    if (era.os === 'i') { backBtn.innerHTML = '‹'; backBtn.classList.add('ios-back'); }
    appview = h('section', { class: 'p-appview', role: 'dialog', 'aria-label': app.name, style: { '--bar': appBar(id) } }, bar, body);
    appview._id = id;
    if (fromEl && !reduced()) {
      const r = fromEl.getBoundingClientRect(), s = screen.getBoundingClientRect();
      appview.style.setProperty('--ox', ((r.left + r.width / 2 - s.left) / s.width * 100) + '%');
      appview.style.setProperty('--oy', ((r.top + r.height / 2 - s.top) / s.height * 100) + '%');
    }
    appview.classList.add('opening');
    screen.insertBefore(appview, lock);
    open = [id, ...open.filter(x => x !== id)].slice(0, 8);
    setStatusTone('app');
    islandPulse(ICON[id], app.name, true);
    app.render(body, { arg, setTitle: t => { title.textContent = t.replace(/ - \w+$/, ''); }, close: back, open: (i, a) => openApp(i, a), toast });
    setTimeout(() => appview && appview.classList.remove('opening'), 450);
  }
  function appBar(id) {
    if (era.id === 'p2014') return APPS[id].c;
    return era.bar;
  }
  function closeApp() {
    if (!appview) return;
    const v = appview; appview = null;
    if (reduced()) v.remove(); else { v.classList.add('closing'); setTimeout(() => v.remove(), 300); }
    setStatusTone('home');
  }
  function back() {
    if (shade.classList.contains('open')) return toggleShade(false);
    if (recentsEl) return closeRecents();
    if (appview) return closeApp();
  }
  function homeKey() {
    if (locked) { unlock(); return; }
    toggleShade(false); if (recentsEl) closeRecents(); closeApp();
  }
  function toggleRecents() { recentsEl ? closeRecents() : showRecents(); }
  function showRecents() {
    if (locked) return;
    toggleShade(false);
    recentsEl = h('div', { class: 'p-recents', onclick: e => { if (e.target === recentsEl) closeRecents(); } });
    if (!open.length) recentsEl.append(h('p', { class: 'empty' }, 'No recent apps'));
    open.forEach(id => {
      const card = h('button', { class: 'rcard', style: { '--bar': appBar(id) === 'transparent' ? '#444' : appBar(id) } },
        h('header', { html: ICON[id] }, h('span', {}, APPS[id].name)), h('div', { class: 'snap', html: ICON[id] }));
      let y0 = null;
      card.addEventListener('pointerdown', e => { y0 = e.clientY; });
      card.addEventListener('pointermove', e => { if (y0 != null && y0 - e.clientY > 0) { card.style.transform = `translateY(${e.clientY - y0}px)`; card.style.opacity = 1 - (y0 - e.clientY) / 300; } });
      card.addEventListener('pointerup', e => {
        const dy = y0 - e.clientY; y0 = null;
        if (dy > 110) { open = open.filter(x => x !== id); card.style.transform = 'translateY(-120%)'; card.style.opacity = 0; if (appview && appview._id === id) closeApp(); setTimeout(() => { card.remove(); if (!open.length) closeRecents(); }, 220); }
        else if (dy < 10) { openApp(id); }
        else { card.style.transform = ''; card.style.opacity = ''; }
      });
      recentsEl.append(card);
    });
    if (open.length) recentsEl.append(h('p', { class: 'empty', style: { position: 'absolute', bottom: '56px', left: 0 } }, 'Swipe a card up to close it'));
    screen.insertBefore(recentsEl, status);
  }
  function closeRecents() { if (recentsEl) { recentsEl.remove(); recentsEl = null; } }

  function islandPulse(icon, text) {
    if (!island) return;
    $('.isl-ic', island).innerHTML = icon.startsWith('<svg') ? icon : `<b>${icon}</b>`;
    $('.isl-txt', island).textContent = text;
    island.classList.remove('wide'); void island.offsetWidth; island.classList.add('wide');
    clearTimeout(island._t); island._t = setTimeout(() => island.classList.remove('wide'), 1800);
  }
  function setStatusTone(where) {
    const dark = where === 'app' ? (era.light || era.id === 'p2014' ? era.light : false) : era.light;
    status.classList.toggle('light', !dark && era.id === 'p2023' ? true : false);
    stage.classList.toggle('on-app', where === 'app');
    stage.classList.toggle('on-home', where === 'home');
    stage.classList.toggle('on-lock', where === 'lock');
  }
  function toast(msg) {
    const t = h('div', { class: 'toast', role: 'status' }, msg);
    screen.append(t); setTimeout(() => t.remove(), 2400);
  }
  function tick() {
    if (!screen || !screen.isConnected) return;
    const d = new Date(), hh = pad(d.getHours()), mm = pad(d.getMinutes());
    const dateTxt = d.toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long' });
    $('.p-time', status).textContent = `${hh}:${mm}`;
    lock._t.innerHTML = `<span class="hh">${hh}</span>${era.id === 'p2023' ? '' : ':'}<span class="mm">${mm}</span>`;
    lock._d.textContent = dateTxt;
    $('.w-time', home._w).innerHTML = `${hh}:<span class="mm">${mm}</span>`;
    $('.w-date', home._w).textContent = dateTxt;
  }
  setInterval(tick, 1000);
  function battery() {
    const set = l => $('.batt', status).style.setProperty('--lvl', Math.round(l * 100) + '%');
    set(.86);
    if (navigator.getBattery) navigator.getBattery().then(b => { set(b.level); b.onlevelchange = () => set(b.level); }).catch(() => {});
  }

  /* pull down from the status bar to open the shade */
  stage.addEventListener('pointerdown', e => {
    if (!e.target.closest('.p-status')) return;
    const y0 = e.clientY;
    const up = ev => { stage.removeEventListener('pointerup', up); if (ev.clientY - y0 > 30 || Math.abs(ev.clientY - y0) < 6) toggleShade(true); };
    stage.addEventListener('pointerup', up);
  });
  document.addEventListener('keydown', e => {
    if (stage.hidden) return;
    if (e.key === 'Escape') back();
  });
  return { build, open: openApp, toast };
})();

/* =====================================================================
   PICKER, BOOT, SWITCHING
   ===================================================================== */
function showPicker() {
  Desk.closeAll();
  $('#desktop').hidden = true; $('#phonestage').hidden = true; $('#picker').hidden = false;
  document.body.className = 'era-2021' + (store.get('noMotion', false) ? ' no-motion' : '');
  splitTitle();
}
function card(e) {
  const b = h('button', { class: 'era-card', onclick: () => start(e.id) }, eraThumb(e), h('strong', {}, `${e.name} · ${e.year}`), h('span', {}, e.blurb));
  b.addEventListener('pointermove', ev => { const r = b.getBoundingClientRect(); b.style.setProperty('--mx', ev.clientX - r.left + 'px'); b.style.setProperty('--my', ev.clientY - r.top + 'px'); });
  return b;
}
function splitTitle() {
  const t = $('#picker-title');
  t.setAttribute('aria-label', t.dataset.text);
  t.replaceChildren(...[...t.dataset.text].map((ch, i) => h('span', { style: { '--i': i }, 'aria-hidden': 'true' }, ch)));
}
function start(id) {
  const e = eraById(id);
  store.set('era', e.id);
  Desk.closeAll();
  $('#picker').hidden = true;
  document.body.className = (e.kind === 'desk' ? 'era-' + e.id + (e.mac ? ' mac' : '') : 'mode-phone era-2021') + (store.get('noMotion', false) ? ' no-motion' : '');
  const boot = $('#boot');
  const go = () => {
    boot.hidden = true;
    if (e.kind === 'desk') {
      $('#phonestage').hidden = true; $('#desktop').hidden = false;
      $('#tray-era').textContent = `${e.name} · ${e.year}`; $('#mb-era').textContent = `${e.name} · ${e.year}`;
      Desk.build();
    } else {
      $('#desktop').hidden = true; $('#phonestage').hidden = false;
      Phone.build(e);
    }
  };
  if (reduced()) return go();
  boot.hidden = false; $('.boot-text', boot).textContent = `Starting ${e.name} · ${e.year}`;
  setTimeout(go, e.kind === 'desk' ? 1100 : 700);
}
function toast(msg) {
  if (!$('#phonestage').hidden) return Phone.toast(msg);
  const t = h('div', { class: 'toast', role: 'status', style: { position: 'fixed', zIndex: 2000 } }, msg);
  document.body.append(t); setTimeout(() => t.remove(), 2400);
}

/* ---------- click sparks (hand-made effect) ---------- */
(() => {
  const c = $('#sparks'), g = c.getContext('2d');
  let parts = [], raf = 0;
  const size = () => { const d = devicePixelRatio || 1; c.width = innerWidth * d; c.height = innerHeight * d; g.setTransform(d, 0, 0, d, 0, 0); };
  size(); addEventListener('resize', size);
  addEventListener('pointerdown', e => {
    if (!store.get('sparks', true) || reduced() || lite()) return;
    const hue = 200 + Math.random() * 120;
    for (let i = 0; i < 9; i++) { const a = (i / 9) * Math.PI * 2 + Math.random() * .3; parts.push({ x: e.clientX, y: e.clientY, a, life: 1, hue }); }
    if (!raf) raf = requestAnimationFrame(frame);
  }, true);
  function frame() {
    g.clearRect(0, 0, innerWidth, innerHeight);
    parts = parts.filter(p => (p.life -= .045) > 0);
    for (const p of parts) {
      const d = (1 - p.life) * 26, len = 7 * p.life;
      g.strokeStyle = `hsla(${p.hue}, 90%, 70%, ${p.life})`; g.lineWidth = 2; g.lineCap = 'round';
      g.beginPath(); g.moveTo(p.x + Math.cos(p.a) * d, p.y + Math.sin(p.a) * d); g.lineTo(p.x + Math.cos(p.a) * (d + len), p.y + Math.sin(p.a) * (d + len)); g.stroke();
    }
    raf = parts.length ? requestAnimationFrame(frame) : 0;
  }
})();

/* ---------- start ---------- */
$('#era-grid').replaceChildren(...ERAS.filter(e => e.kind === 'desk').map(card));
$('#phone-grid').replaceChildren(...ERAS.filter(e => e.kind === 'phone').map(card));
if (store.get('noMotion', false)) document.body.classList.add('no-motion');
const saved = new URLSearchParams(location.search).get('era') || null;
if (saved && ERAS.some(e => e.id === saved)) start(saved); else showPicker();
setTimeout(GFX.probe, 2600);

  // Light for the glass and metal: the glint follows the pointer, the shine follows tilt.
  // Skipped entirely in Smooth graphics so older phones only paint static shine.
  (function glassLight() {
    const SEL = '.p-app-ic .ic, .p-dock, .tile, .p-widget, .taskbar, .start-menu, .window';
    const root = document.documentElement.style;
    let raf = 0, pe = null, tx = 0, ty = 0, cx = 0, cy = 0, tiltRaf = 0;
    const setL = (x, y) => { root.setProperty('--lx', x.toFixed(3)); root.setProperty('--ly', y.toFixed(3)); };
    addEventListener('pointermove', e => {
      if (lite() || e.pointerType === 'touch') return;
      pe = e; if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        setL((pe.clientX / innerWidth - .5) * 2, (pe.clientY / innerHeight - .5) * 2);
        const t = pe.target && pe.target.closest && pe.target.closest(SEL);
        if (t) { const r = t.getBoundingClientRect(); t.style.setProperty('--gx', (pe.clientX - r.left) + 'px'); t.style.setProperty('--gy', (pe.clientY - r.top) + 'px'); }
      });
    }, { passive: true });
    // On a real phone, tilting it moves the shine. Eased so it glides instead of jittering.
    const ease = () => {
      cx += (tx - cx) * .18; cy += (ty - cy) * .18; setL(cx, cy);
      tiltRaf = Math.abs(tx - cx) + Math.abs(ty - cy) > .002 ? requestAnimationFrame(ease) : 0;
    };
    addEventListener('deviceorientation', e => {
      if (e.gamma == null || lite() || reduced()) return;
      tx = Math.max(-1, Math.min(1, e.gamma / 30)); ty = Math.max(-1, Math.min(1, (e.beta - 45) / 30));
      if (!tiltRaf) tiltRaf = requestAnimationFrame(ease);
    }, { passive: true });
  })();
})();
