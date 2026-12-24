/* ErrorOS — desktop and phone eras in one page. Plain JavaScript, no libraries. */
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
    else if (k === 'style' && typeof v === 'object') { for (const [sk, sv] of Object.entries(v)) { if (sk.startsWith('--')) el.style.setProperty(sk, sv); else el.style[sk] = sv; } }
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
// An era running on Prism glass (the iPhone- and Mac-style eras by default, any era where Prism is picked) keeps its glass
// under Auto: a weak or slow device gets lighter graphics there instead (html.gfx-lean: the Prism lens stays on and only
// on-screen glass is drawn; the moving light, liquid motion and materialise ramps go). Picking Smooth always wins.
const PRISM_DEF = ['i2007', 'i2013', 'i2017', 'i2025', 'i2027', 'm1988', 'm2001', 'm2020']; // glassfx.js CFG def 'prism' (used until it has loaded)
const onPrism = () => {
  const id = document.documentElement.dataset.era || ''; if (!id) return false;
  const G = window.ErrorOSGlassFx; if (G) return G.level(id) === 'prism';
  const v = store.get('glass.' + id, null);
  return ['off', 'blur', 'liquid', 'prism'].includes(v) ? v === 'prism' : PRISM_DEF.includes(id);
};
const lean = () => document.documentElement.classList.contains('gfx-lean');
const GFX = {
  mode() { return store.get('gfx', 'auto'); },
  apply() {
    const m = GFX.mode(), R = document.documentElement;
    const weak = (navigator.deviceMemory && navigator.deviceMemory <= 2) || (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 2) || (navigator.connection && navigator.connection.saveData);
    const slow = m === 'auto' && (weak || store.get('gfxAuto', '') === 'smooth'), keep = slow && onPrism();
    const on = m === 'smooth' || (slow && !keep);
    if (R.classList.contains('gfx-lean') !== keep) R.classList.toggle('gfx-lean', keep);
    if (R.classList.contains('perf-lite') !== on) R.classList.toggle('perf-lite', on);
    if (on || keep) { R.style.removeProperty('--lx'); R.style.removeProperty('--ly'); }
  },
  // Watch ~70 real frames a moment after start; if the median frame is slow, switch to Smooth for good (lighter graphics
  // with the glass kept while the era runs on Prism; other eras then start in Smooth).
  probe() {
    if (GFX.mode() !== 'auto' || lite() || lean() || document.hidden) return;
    // never judge the device by the Aurora sign-in (a heavy shader with its own quality control): wait until it closes
    const signin = () => !!document.querySelector('.eos-aurora');
    if (signin()) return setTimeout(GFX.probe, 3000);
    const d = []; let last = 0;
    const step = t => {
      if (signin()) return setTimeout(GFX.probe, 3000);
      if (last) d.push(t - last); last = t;
      if (d.length < 70) return requestAnimationFrame(step);
      d.sort((a, b) => a - b);
      if (d[d.length >> 1] > 26) {
        store.set('gfxAuto', 'smooth'); GFX.apply();
        if (typeof toast === 'function') toast(lean() ? 'Lighter graphics for this device (the glass stays on)' : 'Switched to Smooth graphics for this device');
      }
    };
    requestAnimationFrame(step);
  },
};
function gfxSelect() {
  const sel = h('select', { class: 'gfx-select', onchange: e => { store.set('gfx', e.target.value); if (e.target.value !== 'auto') store.set('gfxAuto', ''); GFX.apply(); } },
    [['auto', 'Auto (' + (lite() ? 'Smooth' : lean() ? 'Lighter' : 'High') + ')'], ['high', 'High quality'], ['smooth', 'Smooth (older phones)']].map(([v, t]) => h('option', { value: v }, t)));
  sel.value = GFX.mode();
  return sel;
}
GFX.apply();
document.addEventListener('erroros:glass', () => GFX.apply()); // Prism picked or left: the glass decides between Lighter and Smooth

const svg = (body, vb = '0 0 24 24') => `<svg viewBox="${vb}" aria-hidden="true">${body}</svg>`;

/* ---------- eras ---------- */
const ERAS = [
  { id: '1995', kind: 'desk', name: 'Classic', year: '1995', blurb: 'Grey bevels, a teal desktop and the button that started it all.' },
  { id: '2001', kind: 'desk', name: 'Hills', year: '2001', blurb: 'Blue chrome, a green start button and a sunny hill.' },
  { id: '2007', kind: 'desk', name: 'Glass', year: '2009', blurb: 'Clear glass, a glowing orb and big pinned icons.' },
  { id: '2015', kind: 'desk', name: 'Flat', year: '2015', blurb: 'Square tiles, flat colour and a black taskbar.' },
  { id: '2021', kind: 'desk', name: 'Rounded', year: '2021', blurb: 'Centred taskbar, soft blur and rounded corners.' },
  { id: '2027', kind: 'desk', name: 'Next', year: '2027', blurb: 'Our concept of the next one: a floating taskbar, liquid glass and glowing edges.' },
  { id: 'm1988', kind: 'desk', mac: true, name: 'Mono', year: '1988', blurb: 'Crisp black and white, a menu bar on top and a trash can.' },
  { id: 'm2001', kind: 'desk', mac: true, name: 'Gel', year: '2001', blurb: 'Pinstripes, candy buttons and a shiny dock.' },
  { id: 'm2020', kind: 'desk', mac: true, name: 'Dockside', year: '2020', blurb: 'Translucent menu bar and a magnifying dock.' },
  { id: 'l2008', kind: 'desk', linux: true, name: 'Open · Twin Panels', year: '2008', blurb: 'Two glossy panels, cascading menus and a spinning desktop cube.', startup: 'startup-l2008' },
  { id: 'l2026g', kind: 'desk', linux: true, name: 'Open · Activities', year: '2026', blurb: 'A calm top bar, an overview of every window and rounded headerbar apps.', startup: 'startup-l2026g' },
  { id: 'l2026k', kind: 'desk', linux: true, name: 'Open · Floating Panel', year: '2026', blurb: 'A floating panel, a launcher with categories and endless settings.', startup: 'startup-l2026k' },
  { id: 'p2009', kind: 'phone', os: 'a', name: 'Robot · Early', year: '2009', blurb: 'Glossy icons, a slide-to-unlock bar and hardware keys.', nav: 'hw', lock: 'slide', bar: '#4a4a4a' },
  { id: 'p2011', kind: 'phone', os: 'a', name: 'Robot · Neon', year: '2011', blurb: 'Black glass, electric blue and on-screen buttons.', nav: 'three', lock: 'ring', bar: '#222' },
  { id: 'p2014', kind: 'phone', os: 'a', name: 'Robot · Paper', year: '2014', blurb: 'Bold flat colour, round icons, triangle-circle-square.', nav: 'three', lock: 'swipe', bar: '#3f51b5' },
  { id: 'p2023', kind: 'phone', os: 'a', name: 'Robot · Pastel', year: '2023', blurb: 'Soft dynamic colour, huge clock and a gesture pill.', nav: 'pill', lock: 'swipe', bar: '#fbf6ff', light: true },
  { id: 's2026', kind: 'phone', os: 'a', name: 'Edge · Ultra', year: '2026', blurb: 'A flat titanium slab with a stylus, a Now Bar on the lock screen and the Horizon UI split quick panel.', nav: 'pill', lock: 'swipe', bar: '#f4f4f7', light: true, zoom: true, startup: 'startup-s2026' },
  { id: 'n2026', kind: 'phone', os: 'a', name: 'Clear · Lines', year: '2026', blurb: 'A see-through back with light lines, dot-matrix type and a calm black-and-white Dot OS.', nav: 'pill', lock: 'swipe', bar: '#000', startup: 'n26-boot' },
  { id: 'g2026', kind: 'phone', os: 'a', name: 'Prism · Expressive', year: '2026', blurb: 'Bouncy springs, shape-shifting buttons, chunky resizable tiles and a camera visor on the back.', nav: 'pill', lock: 'swipe', bar: '#f6f2fb', light: true, zoom: true },
  { id: 'v2026', kind: 'phone', os: 'a', name: 'Vista · Flow', year: '2026', blurb: 'Flow OS: resizable live icons on a freeform home, an island round the camera, stacked notifications and a huge round camera.', nav: 'indicator', lock: 'swipe', bar: '#f5f6fa', light: true, zoom: true, island: true },
  { id: 'x2026', kind: 'phone', os: 'a', name: 'Orbit · Nova', year: '2026', blurb: 'Nova OS: a split control centre with round toggles, a living planet wallpaper behind a depth clock and a big round camera.', nav: 'indicator', lock: 'swipe', bar: '#f7f7f7', light: true, zoom: true, island: true },
  { id: 'o2026', kind: 'phone', os: 'a', name: 'Aura · Hue', year: '2026', blurb: 'Hue OS: a fluid aura wallpaper, a Fluid Cloud pill for live activities round the camera, a luminous control centre and a big round camera.', nav: 'indicator', lock: 'swipe', bar: '#f7f7f7', light: true, zoom: true, island: true },
  { id: 'i2007', kind: 'phone', os: 'i', name: 'Slab · Glossy', year: '2007', blurb: 'Rich shine, a shelf dock and one round home button.', nav: 'homebtn', lock: 'slide', bar: '#6d84a2' },
  { id: 'i2013', kind: 'phone', os: 'i', name: 'Slab · Flat', year: '2013', blurb: 'Thin type, frosted layers and a parallax wallpaper.', nav: 'homebtn', lock: 'swipe', bar: '#f7f7f7', light: true },
  { id: 'i2017', kind: 'phone', os: 'i', name: 'Slab · Notch', year: '2017', blurb: 'Edge-to-edge glass, the notch and swipe-up home.', nav: 'indicator', lock: 'swipe', bar: '#f7f7f7', light: true },
  { id: 'i2025', kind: 'phone', os: 'i', name: 'Slab · Island Glass', year: '2025', blurb: 'A living island up top and liquid glass everywhere.', nav: 'indicator', lock: 'swipe', bar: 'transparent', light: true, island: true },
  { id: 'i2027', kind: 'phone', os: 'i', name: 'Slab · Concept', year: '2027', blurb: 'Our own idea of what comes next: holographic glass and a floating dock.', nav: 'indicator', lock: 'swipe', bar: 'transparent', island: true, concept: true },
];
/* Your own OSes (studio.js): era objects with a base era and overrides */
if (window.ErrorOSStudio) ERAS.push(...window.ErrorOSStudio.eras(ERAS));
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
Object.assign(ICON, {
  phone: svg('<rect x="3" y="3" width="18" height="18" rx="5" fill="#34c759"/><path d="M8.6 6.5l1.6-.4 1.2 2.7-1.1.9a7 7 0 0 0 3 3l.9-1.1 2.7 1.2-.4 1.6c-.2.7-.9 1.1-1.6 1A9.6 9.6 0 0 1 7.5 8.1c-.1-.7.3-1.4 1.1-1.6z" fill="#fff"/>'),
  messages: svg('<rect x="3" y="3" width="18" height="18" rx="5" fill="#30c85e"/><path d="M12 6.2c-3.7 0-6.6 2.4-6.6 5.4 0 1.6.8 3 2.1 4l-.6 2.3 2.6-1.3c.8.3 1.6.4 2.5.4 3.7 0 6.6-2.4 6.6-5.4S15.7 6.2 12 6.2z" fill="#fff"/>'),
  camera: svg('<rect x="3" y="3" width="18" height="18" rx="5" fill="#8e8e93"/><rect x="5.5" y="8" width="13" height="9" rx="2" fill="#2c2c2e"/><path d="M9.5 8l1-1.6h3L14.5 8z" fill="#2c2c2e"/><circle cx="12" cy="12.5" r="3" fill="#5ac8fa" stroke="#d1d1d6" stroke-width="1.2"/>'),
  photos: svg('<rect x="3" y="3" width="18" height="18" rx="5" fill="#fff" stroke="#e5e5ea"/><g opacity=".9"><ellipse cx="12" cy="8.2" rx="1.8" ry="3" fill="#ff9500"/><ellipse cx="12" cy="15.8" rx="1.8" ry="3" fill="#5856d6"/><ellipse cx="8.2" cy="12" rx="3" ry="1.8" fill="#34c759"/><ellipse cx="15.8" cy="12" rx="3" ry="1.8" fill="#ff2d55"/><ellipse cx="9.3" cy="9.3" rx="1.8" ry="3" transform="rotate(-45 9.3 9.3)" fill="#ffcc00"/><ellipse cx="14.7" cy="14.7" rx="1.8" ry="3" transform="rotate(-45 14.7 14.7)" fill="#007aff"/><ellipse cx="14.7" cy="9.3" rx="1.8" ry="3" transform="rotate(45 14.7 9.3)" fill="#ff3b30"/><ellipse cx="9.3" cy="14.7" rx="1.8" ry="3" transform="rotate(45 9.3 14.7)" fill="#5ac8fa"/></g>'),
  calendar: svg('<rect x="3" y="3" width="18" height="18" rx="5" fill="#fff" stroke="#e5e5ea"/><path d="M3 8V8a5 5 0 0 1 5-5h8a5 5 0 0 1 5 5z" fill="#ff3b30"/><text x="12" y="18" font-size="8.5" font-family="Arial,sans-serif" font-weight="700" text-anchor="middle" fill="#1c1c1e">9</text>'),
  weather: svg('<rect x="3" y="3" width="18" height="18" rx="5" fill="#2f8cff"/><circle cx="10" cy="10" r="3.2" fill="#ffd60a"/><path d="M9.2 17.5a2.7 2.7 0 0 1 .3-5.4 3.6 3.6 0 0 1 6.9.9 2.3 2.3 0 0 1 .1 4.5z" fill="#fff"/>'),
  music: svg('<rect x="3" y="3" width="18" height="18" rx="5" fill="#ff2d55"/><path d="M10 15.5V7.8l6-1.3v7.4" stroke="#fff" stroke-width="1.6" fill="none"/><ellipse cx="8.6" cy="15.6" rx="1.9" ry="1.5" fill="#fff"/><ellipse cx="14.6" cy="14" rx="1.9" ry="1.5" fill="#fff"/>'),
  mail: svg('<rect x="3" y="3" width="18" height="18" rx="5" fill="#1e88ff"/><rect x="6" y="8" width="12" height="8.5" rx="1.5" fill="#fff"/><path d="M6.4 8.6L12 13l5.6-4.4" stroke="#1e88ff" stroke-width="1.2" fill="none"/>'),
  maps: svg('<rect x="3" y="3" width="18" height="18" rx="5" fill="#e9f5e3"/><path d="M3 14l18-6v4L3 18z" fill="#f7d46a"/><path d="M9 3l3 18" stroke="#fff" stroke-width="2"/><path d="M16 7.5a2.5 2.5 0 0 0-5 0c0 2 2.5 4.5 2.5 4.5S16 9.5 16 7.5z" fill="#ff3b30"/><circle cx="13.5" cy="7.5" r=".9" fill="#fff"/>'),
  computer: svg('<rect x="3" y="4" width="18" height="12" rx="1.5" fill="#d7dde6" stroke="#5b6b80"/><rect x="5" y="6" width="14" height="8" fill="#2f7fd8"/><path d="M5 6h14v3.5c-4 1.4-9 1.4-14 0z" fill="#69a8ef"/><path d="M9 16h6l1 3H8z" fill="#9aa6b5"/><rect x="6" y="19" width="12" height="1.6" rx=".8" fill="#6b7787"/>'),
  trash: svg('<path d="M6.5 7.5h11l-1 13a1.5 1.5 0 0 1-1.5 1.4H9a1.5 1.5 0 0 1-1.5-1.4z" fill="#c9d4df" stroke="#6b7c8f"/><rect x="5" y="5" width="14" height="2.6" rx="1" fill="#9fb0c2" stroke="#6b7c8f"/><path d="M10 10v9M14 10v9" stroke="#8496a9" stroke-width="1.2"/>'),
  disk: svg('<rect x="2.5" y="7" width="19" height="10" rx="1.6" fill="#d9dde3" stroke="#555"/><rect x="4.5" y="13" width="15" height="1.6" fill="#8c939c"/><circle cx="18" cy="10" r=".9" fill="#2ecc71"/>'),
  folder: svg('<path d="M2.5 6.5a2 2 0 0 1 2-2h5l2 2h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-15a2 2 0 0 1-2-2z" fill="#e9b949"/><path d="M2.5 9.5h19v8a2 2 0 0 1-2 2h-15a2 2 0 0 1-2-2z" fill="#f8d775"/>'),
  user: svg('<rect x="2" y="2" width="20" height="20" rx="4" fill="#7aa7e0"/><circle cx="12" cy="9.5" r="3.6" fill="#fff"/><path d="M5.5 19.5c.8-3.3 3.4-5 6.5-5s5.7 1.7 6.5 5z" fill="#fff"/>'),
  power: svg('<circle cx="12" cy="12" r="9.5" fill="#e74c3c"/><path d="M12 6.5v5.5M8.6 8.4a5 5 0 1 0 6.8 0" stroke="#fff" stroke-width="1.8" fill="none" stroke-linecap="round"/>'),
  help: svg('<circle cx="12" cy="12" r="9.5" fill="#3b82f6"/><path d="M9.6 9.4a2.5 2.5 0 1 1 3.4 2.3c-.6.3-1 .8-1 1.5v.6" stroke="#fff" stroke-width="1.8" fill="none" stroke-linecap="round"/><circle cx="12" cy="17" r="1.1" fill="#fff"/>'),
  run: svg('<rect x="3" y="5" width="18" height="14" rx="2" fill="#eef2f7" stroke="#6b7c8f"/><rect x="3" y="5" width="18" height="3" rx="1" fill="#2f6fd6"/><path d="M7 12.5l2.5 2-2.5 2M11 16.5h5" stroke="#2f6fd6" stroke-width="1.5" fill="none"/>'),
  find: svg('<circle cx="10.5" cy="10.5" r="6" fill="#d8ecff" stroke="#2f6fd6" stroke-width="2"/><path d="M15 15l5.5 5.5" stroke="#6b5a2a" stroke-width="3" stroke-linecap="round"/>'),
  printer: svg('<rect x="6.5" y="3" width="11" height="6" fill="#fff" stroke="#6b7c8f"/><rect x="3" y="8.5" width="18" height="8" rx="2" fill="#aab6c4" stroke="#6b7c8f"/><rect x="6.5" y="14" width="11" height="7" fill="#fff" stroke="#6b7c8f"/><circle cx="17.5" cy="11.5" r=".9" fill="#2ecc71"/>'),
  network: svg('<rect x="2" y="4" width="9" height="7" rx="1" fill="#d7dde6" stroke="#5b6b80"/><rect x="13" y="13" width="9" height="7" rx="1" fill="#d7dde6" stroke="#5b6b80"/><path d="M6.5 11v4.5H13M17.5 13V8.5H11" stroke="#5b6b80" stroke-width="1.4" fill="none"/>'),
  launch: svg('<rect x="2.5" y="2.5" width="19" height="19" rx="5" fill="#8e9aaf"/><g fill="#fff"><rect x="5.5" y="5.5" width="3.4" height="3.4" rx="1"/><rect x="10.3" y="5.5" width="3.4" height="3.4" rx="1"/><rect x="15.1" y="5.5" width="3.4" height="3.4" rx="1"/><rect x="5.5" y="10.3" width="3.4" height="3.4" rx="1"/><rect x="10.3" y="10.3" width="3.4" height="3.4" rx="1"/><rect x="15.1" y="10.3" width="3.4" height="3.4" rx="1"/><rect x="5.5" y="15.1" width="3.4" height="3.4" rx="1"/><rect x="10.3" y="15.1" width="3.4" height="3.4" rx="1"/><rect x="15.1" y="15.1" width="3.4" height="3.4" rx="1"/></g>'),
  store: svg('<path d="M4 8h16l-1.2 12a1.5 1.5 0 0 1-1.5 1.3H6.7a1.5 1.5 0 0 1-1.5-1.3z" fill="#3b82f6"/><path d="M8.5 8V6.5a3.5 3.5 0 0 1 7 0V8" stroke="#3b82f6" stroke-width="1.8" fill="none"/><rect x="8" y="11" width="3.5" height="3.5" fill="#ff6b6b"/><rect x="12.5" y="11" width="3.5" height="3.5" fill="#6bcb77"/><rect x="8" y="15.5" width="3.5" height="3.5" fill="#4d96ff"/><rect x="12.5" y="15.5" width="3.5" height="3.5" fill="#ffd93d"/>'),
});
if (window.ErrorOSIcons) Object.assign(ICON, window.ErrorOSIcons.default); /* detailed original art: icons/appicons.js */
/* White line glyphs: the flat "tile" look (phone icons, live tiles). Same artwork idea, drawn as a single colour. */
const gl = body => svg(`<g fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${body}</g>`);
const GLYPH = {
  notepad: gl('<rect x="5.5" y="3.5" width="13" height="17" rx="2"/><path d="M8.5 8.5h7M8.5 12h7M8.5 15.5h4.5"/>'),
  calc: gl('<rect x="5.5" y="3" width="13" height="18" rx="2.5"/><path d="M8.5 7h7"/><path d="M8.8 11.5h.01M12 11.5h.01M15.2 11.5h.01M8.8 14.8h.01M12 14.8h.01M15.2 14.8h.01M8.8 18h.01M12 18h.01M15.2 18h.01" stroke-width="2.4"/>'),
  paint: gl('<path d="M12 3.5a8.5 8.5 0 1 0 0 17c1.2 0 1.7-.9 1.3-1.8-.4-1 .3-2.1 1.4-2.1h1.8a4 4 0 0 0 4-4c0-5-3.8-9.1-8.5-9.1z"/><circle cx="8" cy="10.5" r="1"/><circle cx="11.5" cy="7.3" r="1"/><circle cx="15.5" cy="8.8" r="1"/>'),
  files: gl('<path d="M3.5 7a2 2 0 0 1 2-2h4l2 2h7a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2z"/>'),
  mines: gl('<circle cx="12" cy="13" r="5.5"/><path d="M12 4.5v2M12 19.5v1M3.5 13h2M18.5 13h2M6 7l1.4 1.4M16.6 17.6l1.4 1.4M18 7l-1.4 1.4M7.4 17.6L6 19"/>'),
  browser: gl('<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c2.6 2.8 2.6 14.2 0 17M12 3.5c-2.6 2.8-2.6 14.2 0 17"/>'),
  terminal: gl('<rect x="3" y="4.5" width="18" height="15" rx="2.5"/><path d="M7 9.5l3 2.5-3 2.5M12 15h5"/>'),
  clock: gl('<circle cx="12" cy="12" r="8.5"/><path d="M12 7v5l3.2 2"/>'),
  settings: gl('<circle cx="12" cy="12" r="3"/><path d="M19.4 13.5l1.6 1.2-1.8 3.2-1.9-.7a7 7 0 0 1-1.9 1.1l-.3 2h-3.7l-.3-2a7 7 0 0 1-1.9-1.1l-1.9.7-1.8-3.2 1.6-1.2a7 7 0 0 1 0-2.2L3 10.1l1.8-3.2 1.9.7A7 7 0 0 1 8.6 6.5l.3-2h3.7l.3 2a7 7 0 0 1 1.9 1.1l1.9-.7 1.8 3.2-1.6 1.2a7 7 0 0 1 0 2.2z"/>'),
  about: gl('<circle cx="12" cy="12" r="8.5"/><path d="M12 11v5.5M12 7.8h.01"/>'),
  phone: gl('<path d="M7.2 3.8l2.4-.6 1.8 4-1.6 1.4a10 10 0 0 0 4.6 4.6l1.4-1.6 4 1.8-.6 2.4c-.2 1-1.2 1.7-2.3 1.5A14 14 0 0 1 5.7 6.1c-.2-1.1.5-2.1 1.5-2.3z"/>'),
  messages: gl('<path d="M12 4.5c-4.7 0-8.5 3-8.5 6.9 0 2 1 3.8 2.7 5.1l-.8 3 3.3-1.6c1 .3 2.1.5 3.3.5 4.7 0 8.5-3 8.5-7S16.7 4.5 12 4.5z"/>'),
  camera: gl('<path d="M4 8.5a2 2 0 0 1 2-2h2l1.5-2h5L16 6.5h2a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2z"/><circle cx="12" cy="12.5" r="3.5"/>'),
  photos: gl('<rect x="3.5" y="4.5" width="17" height="15" rx="2.5"/><circle cx="9" cy="9.5" r="1.6"/><path d="M4 17l5-4.5 3.5 3 3-2.5 4.5 3.5"/>'),
  calendar: gl('<rect x="3.5" y="5" width="17" height="15" rx="2.5"/><path d="M3.5 9.5h17M8 3v4M16 3v4M8 13h.01M12 13h.01M16 13h.01M8 16.5h.01M12 16.5h.01" stroke-width="2"/>'),
  weather: gl('<circle cx="9" cy="9" r="3.2"/><path d="M9 3v1.2M3 9h1.2M4.8 4.8l.9.9M13.2 4.8l-.9.9"/><path d="M9 19.5a3 3 0 0 1 .4-6 4 4 0 0 1 7.6 1 2.5 2.5 0 0 1 .2 5z"/>'),
  music: gl('<path d="M9.5 17.5V6.5l9-2v11"/><circle cx="7.5" cy="17.5" r="2.2"/><circle cx="16.5" cy="15.5" r="2.2"/>'),
  mail: gl('<rect x="3" y="5.5" width="18" height="13" rx="2.5"/><path d="M3.8 7l8.2 6.2L20.2 7"/>'),
  maps: gl('<path d="M3.5 6.5l5.5-2 6 2 5.5-2v13l-5.5 2-6-2-5.5 2z"/><path d="M9 4.5v13M15 6.5v13"/>'),
  computer: gl('<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8.5 20h7M12 16v4"/>'),
  trash: gl('<path d="M4.5 6.5h15M9.5 6.5V4.5h5v2M6.5 6.5l1 13.5h9l1-13.5M10 10v7M14 10v7"/>'),
  disk: gl('<rect x="3" y="7" width="18" height="10" rx="2"/><path d="M6 13.5h12M17.5 10h.01"/>'),
  folder: gl('<path d="M3.5 7a2 2 0 0 1 2-2h4l2 2h7a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2z"/>'),
  user: gl('<circle cx="12" cy="8.5" r="3.8"/><path d="M4.5 20c.9-3.8 3.9-5.8 7.5-5.8s6.6 2 7.5 5.8"/>'),
  power: gl('<path d="M12 3.5v8M7.2 6.5a7.5 7.5 0 1 0 9.6 0"/>'),
  help: gl('<circle cx="12" cy="12" r="8.5"/><path d="M9.6 9.4a2.5 2.5 0 1 1 3.4 2.3c-.6.3-1 .8-1 1.5v.6M12 17h.01"/>'),
  run: gl('<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M7 10l3 2.5L7 15M12 15h5"/>'),
  find: gl('<circle cx="10.5" cy="10.5" r="6"/><path d="M15 15l5.5 5.5"/>'),
  printer: gl('<path d="M7 9V3.5h10V9M7 17.5H4.5v-7a1.5 1.5 0 0 1 1.5-1.5h12a1.5 1.5 0 0 1 1.5 1.5v7H17"/><rect x="7" y="14" width="10" height="6.5"/>'),
  network: gl('<rect x="2.5" y="4" width="8" height="6" rx="1"/><rect x="13.5" y="14" width="8" height="6" rx="1"/><path d="M6.5 10v5h7M17.5 14V9h-7"/>'),
  launch: gl('<path d="M5.5 5.5h.01M12 5.5h.01M18.5 5.5h.01M5.5 12h.01M12 12h.01M18.5 12h.01M5.5 18.5h.01M12 18.5h.01M18.5 18.5h.01" stroke-width="3.2"/>'),
  store: gl('<path d="M4.5 8h15l-1.1 11.3a1.5 1.5 0 0 1-1.5 1.2H7.1a1.5 1.5 0 0 1-1.5-1.2z"/><path d="M8.5 8V6.5a3.5 3.5 0 0 1 7 0V8"/>'),
  doc: gl('<path d="M6 3h8l4.5 4.5V21H6z"/><path d="M14 3v4.5h4.5M8.5 12h7M8.5 15.5h7"/>'),
  pic: gl('<rect x="3.5" y="4.5" width="17" height="15" rx="2"/><path d="M4 17l5-4.5 3.5 3 3-2.5 4.5 3.5"/>'),
};
Object.assign(UI, {
  vol: svg('<path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11"/>'),
  batt: svg('<rect x="3" y="7.5" width="16" height="9" rx="2"/><rect x="5" y="9.5" width="10" height="5" rx=".8" fill="currentColor" stroke="none"/><path d="M21 10.5v3"/>'),
  bell: svg('<path d="M6.5 16.5V11a5.5 5.5 0 0 1 11 0v5.5l1.5 1.5H5z"/><path d="M10 20a2 2 0 0 0 4 0"/>'),
  chev: svg('<path d="M6.5 14.5l5.5-5.5 5.5 5.5"/>'), chevR: svg('<path d="M9.5 6l6 6-6 6"/>'), chevL: svg('<path d="M14.5 6l-6 6 6 6"/>'), chevD: svg('<path d="M6 9.5l6 6 6-6"/>'),
  taskview: svg('<rect x="3" y="6" width="8.5" height="12" rx="1.5"/><rect x="13.5" y="6" width="7.5" height="12" rx="1.5"/>'),
  widgets: svg('<rect x="3.5" y="3.5" width="7.5" height="9" rx="2"/><rect x="13" y="3.5" width="7.5" height="5.5" rx="2"/><rect x="3.5" y="14.5" width="7.5" height="6" rx="2"/><rect x="13" y="11" width="7.5" height="9.5" rx="2"/>'),
  power: svg('<path d="M12 3.5v8M7.2 6.5a7.5 7.5 0 1 0 9.6 0"/>'),
  user: svg('<circle cx="12" cy="8.5" r="3.8"/><path d="M4.5 20c.9-3.8 3.9-5.8 7.5-5.8s6.6 2 7.5 5.8"/>'),
  gear: svg('<circle cx="12" cy="12" r="3"/><path d="M19.4 13.5l1.6 1.2-1.8 3.2-1.9-.7a7 7 0 0 1-1.9 1.1l-.3 2h-3.7l-.3-2a7 7 0 0 1-1.9-1.1l-1.9.7-1.8-3.2 1.6-1.2a7 7 0 0 1 0-2.2L3 10.1l1.8-3.2 1.9.7A7 7 0 0 1 8.6 6.5l.3-2h3.7l.3 2a7 7 0 0 1 1.9 1.1l1.9-.7 1.8 3.2-1.6 1.2a7 7 0 0 1 0 2.2z"/>'),
  pencil: svg('<path d="M4 20l1-4.5L15.5 5a2 2 0 0 1 3 3L8 18.5z"/>'),
  focus: svg('<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3"/>'),
  saver: svg('<rect x="3" y="7.5" width="16" height="9" rx="2"/><path d="M21 10.5v3M11.5 9l-2 3.2h3l-2 3.3"/>'),
  night: svg('<path d="M19 14.5A7.5 7.5 0 1 1 9.5 5a6 6 0 0 0 9.5 9.5z"/>'),
  access: svg('<circle cx="12" cy="4.8" r="1.6"/><path d="M5 8.5l7 1.5 7-1.5M12 10v4.5l-3 6M12 14.5l3 6"/>'),
  share: svg('<circle cx="6" cy="12" r="2.2"/><circle cx="17.5" cy="6" r="2.2"/><circle cx="17.5" cy="18" r="2.2"/><path d="M8 11l7.5-4M8 13l7.5 4"/>'),
  cell: svg('<path d="M5 18v-3M9.5 18v-6M14 18V9M18.5 18V5.5"/>'),
  rotlock: svg('<rect x="9" y="10.5" width="6" height="5" rx="1"/><path d="M10.2 10.5V9a1.8 1.8 0 0 1 3.6 0v1.5M19 12a7 7 0 0 1-12.5 4.3M5 12a7 7 0 0 1 12.5-4.3M17.5 4.5v3.2h-3.2M6.5 19.5v-3.2h3.2"/>'),
  timer: svg('<circle cx="12" cy="13" r="7.5"/><path d="M12 13V9M10 3h4"/>'),
  calc: svg('<rect x="5.5" y="3" width="13" height="18" rx="2.5"/><path d="M8.5 7h7M9 12h.01M12 12h.01M15 12h.01M9 15.5h.01M12 15.5h.01M15 15.5h.01" />'),
  cam: svg('<path d="M4 8.5a2 2 0 0 1 2-2h2l1.5-2h5L16 6.5h2a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2z"/><circle cx="12" cy="12.5" r="3.5"/>'),
  play: svg('<path d="M8 5.5v13l10.5-6.5z" fill="currentColor"/>'), pause: svg('<path d="M8 5.5v13M16 5.5v13" stroke-width="3"/>'),
  next: svg('<path d="M5 6v12l8-6zM13 6v12l8-6z" fill="currentColor"/>'), prev: svg('<path d="M19 6v12l-8-6zM11 6v12l-8-6z" fill="currentColor"/>'),
  lock: svg('<rect x="5.5" y="10.5" width="13" height="10" rx="2"/><path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5"/>'),
  finger: svg('<path d="M7.5 11a4.5 4.5 0 0 1 9 0v2.5M12 11v5.5M9.5 15v-3.5M14.5 12.5V17M5.5 13.5V11a6.5 6.5 0 0 1 11-4.7M18.5 11v4"/>'),
  dots: svg('<circle cx="12" cy="5.5" r="1.4" fill="currentColor"/><circle cx="12" cy="12" r="1.4" fill="currentColor"/><circle cx="12" cy="18.5" r="1.4" fill="currentColor"/>'),
  apps: svg('<path d="M6 6h.01M12 6h.01M18 6h.01M6 12h.01M12 12h.01M18 12h.01M6 18h.01M12 18h.01M18 18h.01" stroke-width="3"/>'),
  close: svg('<path d="M6 6l12 12M18 6L6 18"/>'), check: svg('<path d="M5 12.5l4.5 4.5L19 7.5"/>'),
  mic: svg('<rect x="9" y="3.5" width="6" height="11" rx="3"/><path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v2.5"/>'),
  cc: svg('<rect x="3.5" y="4.5" width="17" height="6" rx="3"/><circle cx="7" cy="7.5" r="1.6" fill="currentColor"/><rect x="3.5" y="13.5" width="17" height="6" rx="3"/><circle cx="17" cy="16.5" r="1.6" fill="currentColor"/>'),
  spot: svg('<circle cx="10.5" cy="10.5" r="6"/><path d="M15 15l5 5"/>'),
  loc: svg('<path d="M20 4L3.5 11l7 2.5L13 20.5z"/>'),
  tablet: svg('<rect x="4" y="3.5" width="16" height="17" rx="2"/><path d="M11 17.5h2"/>'),
});

/* ---------- virtual files (saved in this browser) ---------- */
const FS = {
  all() { return store.get('files', { 'Welcome.txt': { type: 'text', data: 'Welcome to ErrorOS!\n\nEverything you save here stays in this browser only.\nTry Paint, Mines, or type "help" in Terminal.' } }); },
  save(name, type, data) { const f = this.all(); f[name] = { type, data }; store.set('files', f); },
  remove(name) { const f = this.all(); delete f[name]; store.set('files', f); },
};
/* open a file in the right app (device.js: pictures and videos in Photos, sound in the Player) */
const openFile = (open, n) => window.ErrorOSDevice ? ErrorOSDevice.openFile(n, open) : open(FS.all()[n].type === 'image' ? 'paint' : 'notepad', n);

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
/* The everyday apps (phone, messages, camera, photos, calendar, weather, music, mail, maps) live in apps.js.
   They register on window.DeskEraApps; until then a friendly placeholder shows. */
const ext = id => (el, ctx) => {
  const f = window.DeskEraApps && window.DeskEraApps[id];
  if (f) return f(el, ctx, API);
  el.append(h('div', { class: 'about' }, h('h2', {}, APPS[id].name), h('p', { class: 'muted' }, 'This app is loading. Try again in a moment.')));
};
Object.assign(APPS, {
  phone: { name: 'Phone', c: '#34c759', size: [340, 560], render: ext('phone') },
  messages: { name: 'Messages', c: '#30c85e', size: [420, 560], render: ext('messages') },
  camera: { name: 'Camera', c: '#636366', size: [560, 460], render: ext('camera') },
  photos: { name: 'Photos', c: '#ff9500', size: [640, 460], render: ext('photos') },
  calendar: { name: 'Calendar', c: '#ff3b30', size: [520, 460], render: ext('calendar') },
  weather: { name: 'Weather', c: '#2f8cff', size: [420, 560], render: ext('weather') },
  music: { name: 'Music', c: '#ff2d55', size: [460, 540], render: ext('music') },
  mail: { name: 'Mail', c: '#1e88ff', size: [720, 480], render: ext('mail') },
  maps: { name: 'Maps', c: '#4cd964', size: [720, 500], render: ext('maps') },
  computer: { name: 'Computer', c: '#5b6b80', size: [600, 400], render: (el, ctx) => appFiles(el, { ...ctx, arg: 'computer' }) },
  trash: { name: 'Recycle Bin', c: '#6b7c8f', size: [520, 340], render: (el, ctx) => appFiles(el, { ...ctx, arg: 'trash' }) },
});
APP_ORDER.push('phone', 'messages', 'camera', 'photos', 'calendar', 'weather', 'music', 'mail', 'maps');
/* ErrorOS PC: real operating systems in the v86 emulator (run.html). */
APPS.pc = { name: 'ErrorOS PC', c: '#7c5cff', size: [900, 620], render: (el) => {
  el.style.padding = '0';
  el.append(h('iframe', { title: 'ErrorOS PC', src: 'run.html?embed=1', allow: 'fullscreen', style: { width: '100%', height: '100%', border: '0', display: 'block', background: '#0b0b14' } }));
} };
ICON.pc = ICON.pc || ICON.computer || ICON.about;
if (typeof GLYPH !== 'undefined') GLYPH.pc = GLYPH.pc || GLYPH.computer || GLYPH.about;
APP_ORDER.push('pc');
const sortedApps = () => APP_ORDER.slice().sort((a, b) => APPS[a].name.localeCompare(APPS[b].name));

/* ---------- what each era shows: real layouts, our own names ---------- */
/* places: items in the classic start menu columns. sub = opens a cascading menu. */
const PLACE = {
  programs: { icon: 'folder', act: 'programs', sub: true }, documents: { icon: 'doc', act: 'recent', sub: true },
  settingsSub: { icon: 'settings', act: 'settingsSub', sub: true }, find: { icon: 'find', act: 'findSub', sub: true },
  help: { icon: 'help', act: 'about' }, run: { icon: 'run', act: 'run' }, shutdown: { icon: 'power', act: 'shutdown' },
  docs: { icon: 'folder', act: 'files' }, recent: { icon: 'doc', act: 'recent', sub: true }, pics: { icon: 'pic', act: 'photos' },
  music: { icon: 'music', act: 'music' }, computer: { icon: 'computer', act: 'computer' }, panel: { icon: 'settings', act: 'settings' },
  printers: { icon: 'printer', act: 'settings' }, search: { icon: 'find', act: 'search' }, games: { icon: 'mines', act: 'mines' },
  defaults: { icon: 'settings', act: 'settings' }, userdir: { icon: 'user', act: 'files' }, sep: { sep: true },
};
const DESK_CFG = {
  '1995': {
    year12: true, clock: 'dbl', cascade: true, sideText: ['ErrorOS', '95'],
    icons: [['computer', 'My Computer'], ['computer', 'Network Neighborhood', 'network'], ['mail', 'Inbox'], ['trash', 'Recycle Bin'], ['browser', 'The Internet'], ['files', 'My Briefcase', 'folder']],
    places: [['programs', 'Programs'], ['documents', 'Documents'], ['settingsSub', 'Settings'], ['find', 'Find'], ['help', 'Help'], ['run', 'Run...'], ['sep'], ['shutdown', 'Shut Down...']],
    pins: [], startLabel: 'Start',
  },
  '2001': {
    year12: true, clock: 'dbl', cascade: true, startLabel: 'start',
    icons: [['trash', 'Recycle Bin']],
    pinned: [['browser', 'Internet', 'Browser'], ['mail', 'E-mail', 'Mail']],
    freq: ['music', 'messages', 'about', 'paint', 'notepad', 'calc'], allLabel: 'All Programs',
    places: [['docs', 'My Documents'], ['recent', 'My Recent Documents'], ['pics', 'My Pictures'], ['music', 'My Music'], ['computer', 'My Computer'], ['sep'],
      ['panel', 'Control Panel'], ['printers', 'Printers and Faxes'], ['sep'], ['help', 'Help and Support'], ['search', 'Search'], ['run', 'Run...']],
    foot: [['logoff', 'Log Off'], ['shutdown', 'Turn Off Computer']], pins: [],
  },
  '2007': {
    clock: 'click', snap: true, merge: true, startLabel: 'Start', allLabel: 'All Programs', searchPh: 'Search programs and files',
    icons: [['trash', 'Recycle Bin']],
    freq: ['about', 'music', 'calc', 'notepad', 'paint', 'mines', 'clock', 'terminal'],
    places: [['userdir', 'User'], ['docs', 'Documents'], ['pics', 'Pictures'], ['music', 'Music'], ['games', 'Games'], ['computer', 'Computer'], ['sep'],
      ['panel', 'Control Panel'], ['printers', 'Devices and Printers'], ['defaults', 'Default Programs'], ['help', 'Help and Support']],
    foot: [['shutdown', 'Shut down'], ['powermenu', '']], pins: ['browser', 'files', 'music'],
  },
  '2015': {
    clock: 'click', snap: true, merge: true, startLabel: 'Start', allLabel: 'All apps', searchPh: 'Type here to search',
    icons: [['trash', 'Recycle Bin'], ['browser', 'Browser']],
    rail: [['menu', 'Start'], ['user', 'User'], ['docs', 'Documents'], ['pics', 'Pictures'], ['settings', 'Settings'], ['power', 'Power']],
    tiles: [['Life at a glance', [['calendar', 'w'], ['mail', 'w'], ['browser', 'm'], ['photos', 'm'], ['weather', 'm'], ['messages', 's'], ['phone', 's'], ['notepad', 's'], ['calc', 's']]],
      ['Play and explore', [['music', 'm'], ['maps', 'm'], ['mines', 'm'], ['camera', 'm'], ['paint', 'm'], ['settings', 'm']]]],
    pins: ['browser', 'files', 'mail', 'music'],
  },
  '2021': {
    clock: 'click', snap: true, snapLayouts: true, merge: true, center: true, startLabel: 'Start', searchPh: 'Search for apps, settings, and documents',
    icons: [['trash', 'Recycle Bin'], ['browser', 'Browser']],
    pinned: ['browser', 'mail', 'calendar', 'files', 'photos', 'settings', 'calc', 'clock', 'notepad', 'paint', 'music', 'weather', 'maps', 'camera', 'messages', 'mines', 'terminal', 'about'],
    pins: ['files', 'browser', 'mail', 'music', 'photos'],
  },
  '2027': {
    clock: 'click', snap: true, snapLayouts: true, merge: true, center: true, startLabel: 'Start', searchPh: 'Ask or search anything',
    icons: [['trash', 'Recycle Bin'], ['browser', 'Browser']],
    pinned: ['browser', 'mail', 'calendar', 'files', 'photos', 'settings', 'calc', 'clock', 'notepad', 'paint', 'music', 'weather', 'maps', 'camera', 'messages', 'mines', 'terminal', 'about'],
    pins: ['files', 'browser', 'mail', 'music', 'photos'],
  },
  m1988: {
    mac: true, menus: ['File', 'Edit', 'View', 'Special'], icons: [['computer', 'Hard Disk', 'disk'], ['trash', 'Trash']], dock: [], year12: true,
  },
  m2001: {
    mac: true, menus: ['File', 'Edit', 'View', 'Go', 'Window', 'Help'], icons: [['computer', 'Hard Disk', 'disk']], year12: true,
    dock: ['files', 'mail', 'browser', 'music', 'photos', 'clock', 'calc', 'notepad', 'terminal', 'settings'],
  },
  m2020: {
    mac: true, menus: ['File', 'Edit', 'View', 'Go', 'Window', 'Help'], icons: [], launchpad: true,
    dock: ['files', 'launch', 'browser', 'messages', 'mail', 'maps', 'photos', 'calendar', 'notepad', 'music', 'calc', 'terminal', 'settings'],
  },
  /* Linux-style eras: the panels, launchers and overviews are drawn by linux.js and eras/l20*.js */
  l2008: { clock: 'click', year12: true, icons: [['computer', 'Computer'], ['files', 'Home Folder', 'folder'], ['trash', 'Trash']], pins: [], startLabel: 'Applications' },
  l2026g: { clock: 'click', snap: true, icons: [], pins: [], searchPh: 'Type to search' },
  l2026k: { clock: 'click', snap: true, merge: true, startLabel: 'Application Launcher', searchPh: 'Search…', icons: [['files', 'Home', 'folder'], ['trash', 'Trash']], pins: ['settings', 'store', 'files', 'browser', 'terminal'] },
};
const PHONE_CFG = {
  p2009: { grid: ['messages', 'camera', 'photos', 'mail', 'maps', 'music', 'calendar', 'settings'], dock: ['phone', '@drawer', 'browser'], carrier: '' },
  p2011: { grid: ['mail', 'camera', 'photos', 'maps', 'music', 'calendar', 'settings', 'clock'], dock: ['phone', 'mail', '@drawer', 'messages', 'browser'], carrier: '' },
  p2014: { grid: ['mail', 'maps', 'photos', 'music', 'calendar', 'settings', 'clock', 'weather'], dock: ['phone', 'messages', '@drawer', 'browser', 'camera'], carrier: '' },
  p2023: { grid: ['mail', 'photos', 'maps', 'music', 'calendar', 'weather', 'settings', 'clock'], dock: ['phone', 'messages', 'browser', 'camera'], carrier: '' },
  s2026: { grid: ['calendar', 'photos', 'clock', 'settings', 'weather', 'music', 'mail', 'maps', 'notepad', 'files', 'calc'], dock: ['phone', 'messages', 'browser', 'camera'], carrier: '' },
  n2026: { grid: ['photos', 'maps', 'music', 'calendar', 'weather', 'clock', 'settings'], dock: ['phone', 'messages', 'browser', 'camera'], carrier: '' },
  g2026: { grid: ['mail', 'photos', 'maps', 'music', 'calendar', 'weather', 'settings', 'clock'], dock: ['phone', 'messages', 'browser', 'camera'], carrier: '' },
  v2026: { grid: ['weather', 'clock', 'calendar', 'photos', 'music', 'notepad', 'settings', 'mail', 'maps', 'files', 'calc', 'store'], dock: ['phone', 'messages', 'browser', 'camera'], carrier: '' },
  x2026: { grid: ['clock', 'calendar', 'weather', 'photos', 'music', 'mail', 'maps', 'notepad', 'files', 'calc', 'settings', 'store'], dock: ['phone', 'messages', 'browser', 'camera'], carrier: '' },
  o2026: { grid: ['clock', 'weather', 'calendar', 'photos', 'music', 'mail', 'maps', 'notepad', 'files', 'calc', 'settings', 'store'], dock: ['phone', 'messages', 'browser', 'camera'], carrier: '' },
  i2007: { grid: ['messages', 'calendar', 'photos', 'camera', 'maps', 'weather', 'clock', 'calc', 'notepad', 'settings', 'paint', 'mines'], dock: ['phone', 'mail', 'browser', 'music'], carrier: 'ErrorOS' },
  i2013: { grid: ['messages', 'calendar', 'photos', 'camera', 'weather', 'clock', 'maps', 'notepad', 'calc', 'paint', 'mines', 'files', 'terminal', 'music', 'about', 'settings'], dock: ['phone', 'mail', 'browser', 'music'], carrier: 'ErrorOS' },
  i2017: { grid: ['mail', 'calendar', 'photos', 'camera', 'maps', 'clock', 'weather', 'notepad', 'calc', 'paint', 'mines', 'files', 'terminal', 'about', 'settings'], dock: ['phone', 'browser', 'messages', 'music'], carrier: '' },
  i2025: { grid: ['mail', 'calendar', 'photos', 'camera', 'maps', 'clock', 'weather', 'notepad', 'calc', 'paint', 'mines', 'files', 'terminal', 'settings'], dock: ['phone', 'browser', 'messages', 'music'], carrier: '' },
  i2027: { grid: ['mail', 'calendar', 'photos', 'camera', 'maps', 'clock', 'weather', 'notepad', 'calc', 'paint', 'mines', 'files', 'terminal', 'settings'], dock: ['phone', 'browser', 'messages', 'music'], carrier: '' },
};
/* Notifications shared by the desktop panels and the phone shades */
const NOTIFS = [
  { app: 'about', title: 'Welcome to ErrorOS', text: 'Every era is real to use: open apps, drag windows, pull down the shade.' },
  { app: 'calendar', title: 'Today', text: 'Nothing else planned. Enjoy the day.' },
  { app: 'mail', title: 'ErrorOS Team', text: 'Your mailbox is ready. Say hello any time.' },
];
const fmtTime = d => d.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' });
// era-only apps (registered by one era's script) are never remembered, and unknown ids are skipped
const recentApps = () => (store.get('recentApps', []) || []).filter(id => APPS[id] && !APPS[id].eraOnly);
const noteRecent = id => { if (['about', 'trash', 'computer'].includes(id) || (APPS[id] && APPS[id].eraOnly)) return; store.set('recentApps', [id, ...recentApps().filter(x => x !== id)].slice(0, 8)); };

function appNotepad(el, ctx) {
  let name = ctx.arg || 'Untitled.txt';
  const ta = h('textarea', { spellcheck: 'false', 'aria-label': 'Text' });
  const f = FS.all()[name];
  if (f && f.type === 'text') ta.value = f.data;
  else if (f && window.ErrorOSDevice) setTimeout(() => { if (ctx.close) ctx.close(); ErrorOSDevice.openFile(name, ctx.open); }, 0); // a picture, song or video: open it where it belongs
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
    if (cur === 'NaN') { cur = 'Error'; window.ErrorOSSfx && ErrorOSSfx.play('error'); }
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
  if (ctx.arg && window.ErrorOSDevice && FS.all()[ctx.arg] && FS.all()[ctx.arg].type !== 'image') setTimeout(() => { if (ctx.close) ctx.close(); ErrorOSDevice.openFile(ctx.arg, ctx.open); }, 0);
  else if (ctx.arg) { const f = FS.all()[ctx.arg]; if (f) { const im = new Image(); im.onload = () => g.drawImage(im, 0, 0, canvas.width / (devicePixelRatio || 1), canvas.height / (devicePixelRatio || 1)); if (window.ErrorOSDevice) ErrorOSDevice.url(ctx.arg).then(u => { im.src = u; }); else im.src = f.data; } }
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
  let place = ['computer', 'trash', 'apps'].includes(ctx.arg) ? ctx.arg : 'docs';
  const mac = document.body.classList.contains('mac');
  const trashName = mac ? 'Trash' : 'Recycle Bin';
  const side = h('aside');
  const grid = h('div', { class: 'files' });
  const crumb = h('span', { class: 'fx-path' });
  const item = (icon, label, act) => {
    const b = h('button', { class: 'file', type: 'button', title: label, html: (ICON[icon] || icon) + '<span></span>' });
    b.querySelector('span').textContent = label;
    b.ondblclick = act;
    b.addEventListener('click', e => { $$('.file.sel', grid).forEach(f => f.classList.remove('sel')); b.classList.add('sel'); if (e.pointerType && e.pointerType !== 'mouse') act(); });
    return b;
  };
  const draw = () => {
    const names = { docs: 'Documents', apps: 'Applications', computer: mac ? 'Computer' : 'This PC', trash: trashName };
    crumb.textContent = names[place];
    if (ctx.setTitle) ctx.setTitle(names[place]);
    side.replaceChildren(...[['docs', 'folder'], ['apps', 'launch'], ['computer', 'computer'], ['trash', 'trash']].map(([p, ic]) =>
      h('button', { class: place === p ? 'on' : '', type: 'button', html: `<span class="fx-ic">${ICON[ic]}</span>`, onclick: () => { place = p; draw(); } }, h('span', {}, names[p]))));
    grid.replaceChildren();
    if (place === 'apps') { sortedApps().forEach(id => grid.append(item(id, APPS[id].name, () => ctx.open(id)))); return; }
    if (place === 'computer') {
      grid.append(item('disk', mac ? 'Hard Disk' : 'Local Disk (C:)', () => { place = 'docs'; draw(); }), item('folder', 'Documents', () => { place = 'docs'; draw(); }),
        item('folder', 'Applications', () => { place = 'apps'; draw(); }), item('pic', 'Pictures', () => ctx.open('photos')), item('music', 'Music', () => ctx.open('music')));
      return;
    }
    if (place === 'trash') { grid.append(h('p', { class: 'muted fx-empty' }, trashName + ' is empty')); return; }
    const files = FS.all();
    const list = Object.keys(files).sort();
    if (!list.length) grid.append(h('p', { class: 'muted fx-empty' }, 'No files yet. Save something from Notepad or Paint.'));
    list.forEach(n => {
      const f = files[n];
      const b = item(window.ErrorOSDevice ? ErrorOSDevice.iconFor(f) : f.type === 'image' ? 'pic' : 'doc', n, () => openFile(ctx.open, n));
      if (!window.ErrorOSDevice) b.addEventListener('contextmenu', e => { e.preventDefault(); e.stopPropagation(); if (confirm('Delete ' + n + '?')) { FS.remove(n); draw(); } });
      grid.append(b);
    });
  };
  el.append(h('div', { class: 'explorer' }, side, h('div', { class: 'fx-main' },
    h('div', { class: 'toolbar fx-bar' }, h('button', { class: 'btn fx-up', type: 'button', 'aria-label': 'Up', html: UI.up, onclick: () => { place = place === 'docs' ? 'computer' : 'docs'; draw(); } }), crumb,
      window.ErrorOSDevice ? ErrorOSDevice.filesHook(el, grid, toDocs => { if (toDocs === true) place = 'docs'; draw(); }, ctx) : null), grid)));
  draw();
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
      grid.children[i].classList.add('boom'); window.ErrorOSSfx && (ErrorOSSfx.play('error'), ErrorOSSfx.haptic('error')); return;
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
  // Start page is "Seekr", ErrorOS's own search page. Results come from a web search that allows being shown inside a page.
  const SEARCH = q => 'https://www.google.com/search?igu=1&q=' + encodeURIComponent(q);
  const frame = h('iframe', { title: 'Web page', sandbox: 'allow-scripts allow-forms allow-popups allow-popups-to-escape-sandbox allow-same-origin', referrerpolicy: 'no-referrer', hidden: '' });
  const url = h('input', { class: 'field', type: 'text', placeholder: 'Search Seekr or type an address', 'aria-label': 'Address', autocapitalize: 'off', spellcheck: 'false', enterkeyhint: 'go' });
  const show = u => { url.value = u; seek.hidden = true; frame.hidden = false; frame.src = u; };
  const open = raw => {
    let u = (raw || '').trim(); if (!u) return;
    if (!/^https?:\/\//i.test(u)) u = /\s/.test(u) || !/\.[a-z]{2,}(\/|$)/i.test(u) ? SEARCH(u) : 'https://' + u;
    show(u);
  };
  const goHome = () => { frame.hidden = true; frame.removeAttribute('src'); seek.hidden = false; url.value = ''; q.value = ''; setTimeout(() => q.focus(), 50); };
  const q = h('input', { class: 'seekr-q', type: 'search', placeholder: 'Search the web', 'aria-label': 'Search the web', enterkeyhint: 'search', autocomplete: 'off' });
  const links = [['Wikipedia', 'https://en.wikipedia.org/wiki/Special:Random'], ['Maps', 'https://www.openstreetmap.org/export/embed.html'], ['Old games', 'https://archive.org/details/softwarelibrary_msdos_games'], ['News', SEARCH('news today')], ['Weather', SEARCH('weather')]];
  const seek = h('div', { class: 'seekr' },
    h('div', { class: 'seekr-logo', 'aria-label': 'Seekr', html: '<b style="color:#6c5ce7">S</b><b style="color:#ff7a45">e</b><b style="color:#00b894">e</b><b style="color:#fd79a8">k</b><b style="color:#0984e3">r</b>' }),
    h('form', { class: 'seekr-box', onsubmit: e => { e.preventDefault(); open(q.value); } },
      h('span', { class: 'seekr-ic', html: '<svg viewBox="0 0 24 24" width="18" height="18"><circle cx="10.5" cy="10.5" r="6.5" fill="none" stroke="currentColor" stroke-width="2"/><path d="M15.5 15.5L21 21" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>' }), q),
    h('div', { class: 'seekr-btns' },
      h('button', { class: 'seekr-btn', type: 'button', onclick: () => open(q.value) }, 'Seekr Search'),
      h('button', { class: 'seekr-btn', type: 'button', onclick: () => show('https://en.wikipedia.org/wiki/Special:Random') }, "I'm feeling curious")),
    h('div', { class: 'seekr-links' }, links.map(([n, u]) => h('button', { class: 'seekr-link', type: 'button', onclick: () => show(u) }, n))),
    h('p', { class: 'seekr-note' }, 'Some sites refuse to open inside another page. If one stays blank, press "New tab".'));
  el.append(h('div', { class: 'browser' },
    h('div', { class: 'toolbar' },
      h('button', { class: 'btn', 'aria-label': 'Home', onclick: goHome }, '⌂'),
      h('form', { onsubmit: e => { e.preventDefault(); open(url.value); } }, url, h('button', { class: 'btn' }, 'Go')),
      h('button', { class: 'btn', onclick: () => window.open(url.value || 'https://www.google.com/search?q=' + encodeURIComponent(q.value), '_blank', 'noopener') }, 'New tab')),
    seek, frame));
  setTimeout(() => q.focus(), 300);
}

function appTerminal(el, ctx) {
  const out = h('div');
  const input = h('input', { 'aria-label': 'Command', autocapitalize: 'off', spellcheck: 'false', autocomplete: 'off' });
  const promptTxt = () => (document.body.className.match(/era-(1995|2001)\b/) ? 'C:\\>' : 'deskera ~ $ ');
  const pr = h('span', {}, promptTxt());
  const term = h('div', { class: 'term', onclick: () => input.focus() }, out, h('div', { class: 'term-line' }, pr, input));
  const print = t => { out.append(h('div', {}, t)); term.scrollTop = term.scrollHeight; };
  const hist = []; let hi = 0;
  print('ErrorOS Terminal. Type "help" to see commands.\n');
  const cmds = {
    help: () => 'help, ver, date, time, echo <text>, ls, cat <file>, open <app>, era <id>, eras, clear, exit',
    ver: () => 'ErrorOS 1.0 — running in ' + navigator.userAgent.split(') ')[0] + ')',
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
  if (e.custom && window.ErrorOSStudio) return window.ErrorOSStudio.thumb(e);
  return h('div', { class: `thumb t-${e.id}${e.kind === 'phone' ? ' phone-thumb' : ''}` }, h('b'), h('i'));
}
function appSettings(el, ctx) {
  const cur = store.get('era', '2021');
  const row = kind => h('div', { class: 'era-row' }, ERAS.filter(e => e.kind === kind && !e.custom).map(e =>
    h('button', { class: 'era-pick' + (e.id === cur ? ' on' : ''), onclick: () => start(e.id) }, eraThumb(e), h('strong', {}, e.name), h('div', { class: 'muted' }, e.year))));
  // "Your own OS" (studio.js) sits inside the eras section of the running kind, so every era's Settings layout shows it
  const own = kind => window.ErrorOSStudio && eraById(cur).kind === kind ? window.ErrorOSStudio.settingsSection(cur) : null;
  const motion = h('input', { type: 'checkbox', checked: !store.get('noMotion', false), onchange: e => { store.set('noMotion', !e.target.checked); document.body.classList.toggle('no-motion', !e.target.checked); } });
  const sparks = h('input', { type: 'checkbox', checked: store.get('sparks', true), onchange: e => store.set('sparks', e.target.checked) });
  const sfx = h('input', { type: 'checkbox', 'data-sfx-toggle': '', checked: store.get('sfx', true), onchange: e => window.ErrorOSSfx ? ErrorOSSfx.setEnabled(e.target.checked) : store.set('sfx', e.target.checked) });
  el.append(h('div', { class: 'settings' },
    h('section', {}, h('h3', {}, 'Desktop eras'), row('desk'), own('desk')),
    h('section', {}, h('h3', {}, 'Phone eras'), row('phone'), own('phone')),
    h('section', {}, h('h3', {}, 'You'),
      h('label', { class: 'switch' }, 'Your name ', h('input', { class: 'field', value: store.get('userName', 'User'), maxlength: 24, 'aria-label': 'Your name', onchange: e => { store.set('userName', e.target.value.trim() || 'User'); toast('Name saved'); } }))),
    h('section', {}, h('h3', {}, 'Effects'),
      h('label', { class: 'switch' }, motion, 'Animations'),
      h('label', { class: 'switch' }, sparks, 'Sparks when you click'),
      h('label', { class: 'switch' }, sfx, 'Sounds'),
      h('label', { class: 'switch' }, 'Graphics ', gfxSelect())),
    h('section', {}, h('h3', {}, 'Storage'),
      h('button', { class: 'btn', onclick: () => { if (confirm('Delete all saved files and settings?')) { Object.keys(localStorage).filter(k => k.startsWith('deskera.')).forEach(k => localStorage.removeItem(k)); Promise.resolve(window.ErrorOSDevice && ErrorOSDevice.clearAll()).then(() => location.reload()); } } }, 'Reset everything'),
      window.ErrorOSDevice ? ErrorOSDevice.storageBlock() : null),
    window.ErrorOSWalls ? h('section', {}, h('h3', {}, 'Background'),
      h('button', { class: 'btn', onclick: () => ErrorOSWalls.open() }, 'Choose wallpaper…'),
      window.ErrorOSSetup && ErrorOSSetup.supported() ? h('button', { class: 'btn', style: { marginLeft: '8px' }, onclick: () => ErrorOSSetup.open() }, 'Setup Studio…') : null,
      window.ErrorOSGlassFx ? ErrorOSGlassFx.settingsRow() : null) : null)); // Glass effects (glassfx.js), saved for this era
  { const st = $('.settings', el); if (st) st.append(signinSection()); } // after Background
  void ctx;
}

/* Sign-in section of Settings: the sign-in screen style (deskera.signinStyle: 'aurora' | 'classic', read by desk-wow.js)
   and an optional sign-in password. Only its SHA-256 hex is stored (deskera.signinPass), never the password itself. */
function signinSection() {
  const sel = h('select', { class: 'gfx-select', 'aria-label': 'Sign-in screen', onchange: e => { store.set('signinStyle', e.target.value); toast(e.target.value === 'classic' ? 'Classic sign-in screen' : 'Aurora sign-in screen'); } },
    h('option', { value: 'aurora' }, 'Aurora'), h('option', { value: 'classic' }, 'Classic'));
  sel.value = store.get('signinStyle', 'aurora') === 'classic' ? 'classic' : 'aurora';
  const status = h('p', { class: 'muted signin-status', 'aria-live': 'polite' });
  const say = t => { status.textContent = t; };
  const pw1 = h('input', { class: 'field', type: 'password', placeholder: 'New password', autocomplete: 'new-password', maxlength: 128, 'aria-label': 'New sign-in password' });
  const pw2 = h('input', { class: 'field', type: 'password', placeholder: 'Type it again', autocomplete: 'new-password', maxlength: 128, 'aria-label': 'Type the new sign-in password again' });
  const form = h('form', { class: 'signin-pass-form', style: { display: 'none', flexWrap: 'wrap', gap: '8px', alignItems: 'center', margin: '8px 0' } },
    pw1, pw2, h('button', { class: 'btn', type: 'submit' }, 'Save password'), h('button', { class: 'btn', type: 'button', onclick: () => { form.style.display = 'none'; pw1.value = pw2.value = ''; refresh(); } }, 'Cancel'));
  const has = () => /^[0-9a-f]{64}$/.test(String(store.get('signinPass', '')));
  const setBtn = h('button', { class: 'btn', type: 'button', onclick: () => { form.style.display = 'flex'; pw1.focus(); } });
  const rmBtn = h('button', { class: 'btn', type: 'button', style: { marginLeft: '8px' }, onclick: () => { try { localStorage.removeItem('deskera.signinPass'); } catch { /* blocked */ } refresh(); toast('Sign-in password removed'); setBtn.focus(); } }, 'Remove password');
  const tryBtn = window.ErrorOSWow && window.ErrorOSWow.aurora && !$('#desktop').hidden
    ? h('button', { class: 'btn', type: 'button', style: { marginLeft: '8px' }, onclick: () => window.ErrorOSWow.aurora() }, 'Try Aurora now') : null;
  function refresh() {
    const on = has();
    setBtn.textContent = on ? 'Change sign-in password…' : 'Set sign-in password…';
    rmBtn.hidden = !on;
    say(on ? 'A sign-in password is set: only it signs you in (Aurora and Classic).' : 'No sign-in password: any password signs you in.');
  }
  form.addEventListener('submit', async e => {
    e.preventDefault();
    if (!pw1.value) return say('Type a password first.');
    if (pw1.value !== pw2.value) return say('The two passwords do not match.');
    if (!(window.crypto && crypto.subtle)) return say('Setting a password needs a secure (https) page.');
    const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(pw1.value));
    store.set('signinPass', [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join(''));
    pw1.value = pw2.value = ''; form.style.display = 'none'; refresh(); toast('Sign-in password saved'); setBtn.focus();
  });
  refresh();
  return h('section', { class: 'signin-settings' }, h('h3', {}, 'Sign-in'),
    h('label', { class: 'switch' }, 'Sign-in screen ', sel),
    h('div', {}, setBtn, rmBtn, tryBtn), form, status);
}

function appAbout(el) {
  el.append(h('div', { class: 'about' },
    h('h2', {}, 'ErrorOS'),
    h('p', {}, 'Thirty years of desktops and phones, rebuilt by hand in plain HTML, CSS and JavaScript. No sign-up, no ads, no downloads.'),
    h('p', { class: 'muted' }, 'An independent fan project. Not affiliated with, endorsed by or connected to any operating-system or phone maker. All artwork is original.'),
    h('p', { class: 'muted' }, 'Your files are saved only in this browser. The owner of the site gets one short note per visit (device and browser, language, time zone, the page you came from and a rough area).')));
}

/* =====================================================================
   MENUS (context menus, window menus, menu bar, cascades) — one component, styled per era
   items: { label, act(), sep, disabled, sub: items | () => items, key, icon, check }
   ===================================================================== */
const Menu = (() => {
  let stack = [];
  function close(from = 0) { stack.splice(from).forEach(m => m.remove()); }
  function open(items, x, y, opts = {}) {
    const level = opts.level || 0;
    close(level);
    const m = h('div', { class: 'menu-list' + (opts.cls ? ' ' + opts.cls : '') + (level ? ' sub' : ''), role: 'menu' });
    let hoverT;
    (typeof items === 'function' ? items() : items).forEach(it => {
      if (it.sep) return m.append(h('div', { class: 'menu-sep', role: 'separator' }));
      const b = h('button', { class: 'menu-item' + (it.sub ? ' has-sub' : '') + (it.check ? ' checked' : ''), type: 'button', role: 'menuitem', disabled: it.disabled || null, html: it.icon ? `<span class="mi-ic">${ICON[it.icon] || it.icon}</span>` : '<span class="mi-ic"></span>' },
        h('span', { class: 'mi-label' }, it.label), it.key ? h('span', { class: 'mi-key' }, it.key) : null, it.sub ? h('span', { class: 'mi-arrow', html: UI.chevR }) : null);
      const openSub = () => { const r = b.getBoundingClientRect(); open(it.sub, r.right - 3, r.top - 3, { level: level + 1, cls: opts.cls, parentItem: b }); };
      b.addEventListener('pointerenter', () => { clearTimeout(hoverT); $$('.menu-item.open', m).forEach(o => o.classList.remove('open')); if (it.sub) { b.classList.add('open'); hoverT = setTimeout(openSub, 160); } else close(level + 1); });
      b.addEventListener('click', e => { e.stopPropagation(); if (it.sub) { b.classList.add('open'); return openSub(); } closeAll(); if (it.act) it.act(); });
      m.append(b);
    });
    document.body.append(m);
    const r = m.getBoundingClientRect();
    let left = x, top = y;
    if (left + r.width > innerWidth - 4) left = level && opts.parentItem ? opts.parentItem.getBoundingClientRect().left - r.width + 3 : innerWidth - r.width - 4;
    if (top + r.height > innerHeight - 4) top = Math.max(4, innerHeight - r.height - 4);
    m.style.left = Math.max(4, left) + 'px'; m.style.top = top + 'px';
    if (opts.from) opts.from.classList.add('menu-open');
    m._from = opts.from;
    stack.push(m);
    return m;
  }
  function closeAll() { stack.forEach(m => m._from && m._from.classList.remove('menu-open')); close(0); }
  document.addEventListener('pointerdown', e => { if (!e.target.closest('.menu-list, [data-menu-host]')) closeAll(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeAll(); });
  addEventListener('blur', closeAll); addEventListener('resize', closeAll);
  return { open, closeAll, get isOpen() { return stack.length > 0; } };
})();

/* =====================================================================
   DESKTOP SHELL
   ===================================================================== */
const Desk = (() => {
  const wins = new Map();
  let z = 10, seq = 0, cascade = 0, era = null, cfg = {}, sleepEl = null;
  const layer = $('#windows'), tasks = $('#tasks'), desktop = $('#desktop');
  const isMac = () => !!(era && era.mac);

  /* ---------- windows ---------- */
  function open(id, arg) {
    const app = APPS[id]; if (!app) return;
    closeFlyouts(); Menu.closeAll();
    noteRecent(id);
    const wid = 'w' + (++seq);
    const vw = layer.clientWidth, vh = layer.clientHeight;
    const w = Math.min(app.size[0], vw - 20), hgt = Math.min(app.size[1], vh - 20);
    const x = Math.max(10, Math.min(vw - w - 10, (vw - w) / 2 - 160 + cascade * 30));
    const y = Math.max(10, Math.min(vh - hgt - 10, (vh - hgt) / 2 - 90 + cascade * 28));
    cascade = (cascade + 1) % 8;
    const title = h('span', { class: 'title' }, app.name);
    const body = h('div', { class: 'body' });
    const maxBtn = h('button', { class: 'wbtn', type: 'button', 'data-act': 'max', 'aria-label': 'Maximise', html: '<i></i>', onclick: () => toggleMax(wid) });
    const el = h('section', { class: 'window', role: 'dialog', 'data-app': id, 'aria-label': app.name, style: { left: x + 'px', top: y + 'px', width: w + 'px', height: hgt + 'px' } },
      h('header', { class: 'titlebar', html: ICON[id] }, title, h('div', { class: 'wbtns' },
        h('button', { class: 'wbtn', type: 'button', 'data-act': 'min', 'aria-label': 'Minimise', html: '<i></i>', onclick: () => minimize(wid) }),
        maxBtn,
        h('button', { class: 'wbtn close', type: 'button', 'data-act': 'close', 'aria-label': 'Close', html: '<i></i>', onclick: () => close(wid) }))),
      h('nav', { class: 'w-menu', 'aria-label': 'Window menu' }, (app.menus || ['File', 'Edit', 'View', 'Help']).map(m =>
        h('button', { class: 'w-menu-item', type: 'button', 'data-menu-host': '', onclick: ev => { const r = ev.currentTarget.getBoundingClientRect(); Menu.open(winMenu(m, wid), r.left, r.bottom, { from: ev.currentTarget, cls: 'win-menu' }); } }, m))),
      body,
      h('footer', { class: 'w-status' }, h('span', {}, 'Ready')),
      h('div', { class: 'resize', 'aria-hidden': 'true' }));
    $('.titlebar', el).prepend($('.titlebar svg', el));
    layer.append(el);
    const btn = h('button', { class: 'task' + ((cfg.pins || []).includes(id) || (cfg.dock || []).includes(id) ? ' pinned-app' : ''), type: 'button', 'data-app': id, html: ICON[id], onclick: () => taskClick(wid) }, h('span', {}, app.name));
    tasks.append(btn);
    const win = { id: wid, app: id, el, btn, title, min: false };
    wins.set(wid, win);
    dragify(win); focus(wid); layoutTasks(); refreshPins();
    if (cfg.snapLayouts) snapFlyoutOn(maxBtn, win);
    window.ErrorOSSfx && ErrorOSSfx.play('open');
    app.render(body, { arg, setTitle: t => { title.textContent = t; btn.lastChild.textContent = t; }, close: () => close(wid), open, toast });
    document.dispatchEvent(new CustomEvent('deskera:window', { detail: { id: wid, app: id, el, body, era } }));
    return win;
  }
  function winMenu(name, wid) {
    const w = wins.get(wid);
    const exec = c => () => { const a = document.activeElement; if (a && w.el.contains(a)) document.execCommand(c); };
    if (name === 'File') return [{ label: 'New window', key: 'Ctrl+N', act: () => open(w.app) }, { sep: true }, { label: isMac() ? 'Close Window' : 'Exit', act: () => close(wid) }];
    if (name === 'Edit') return [{ label: 'Undo', key: 'Ctrl+Z', act: exec('undo') }, { sep: true }, { label: 'Cut', key: 'Ctrl+X', act: exec('cut') }, { label: 'Copy', key: 'Ctrl+C', act: exec('copy') }, { label: 'Paste', key: 'Ctrl+V', disabled: true }, { sep: true }, { label: 'Select All', key: 'Ctrl+A', act: exec('selectAll') }];
    if (name === 'View') return [{ label: w.el.classList.contains('maximized') ? 'Restore' : 'Maximise', act: () => toggleMax(wid) }, { label: 'Minimise', act: () => minimize(wid) }];
    return [{ label: 'About ' + APPS[w.app].name, act: () => open('about') }, { label: 'About ErrorOS', act: () => open('about') }];
  }
  function focus(wid) {
    wins.forEach(w => { w.el.classList.remove('active'); w.btn.classList.remove('active'); });
    const w = wins.get(wid); if (!w) return;
    w.el.style.zIndex = ++z; w.el.classList.add('active'); w.btn.classList.add('active');
    $('#mb-app').textContent = APPS[w.app].name;
    refreshPins();
  }
  function topWin() { return [...wins.values()].filter(w => !w.min).sort((a, b) => b.el.style.zIndex - a.el.style.zIndex)[0]; }
  function refreshPins() {
    const all = [...wins.values()];
    const act = all.find(w => w.el.classList.contains('active') && !w.min);
    $$('.pin', $('#dock-pins')).forEach(p => {
      const mine = all.filter(w => w.app === p.dataset.app);
      p.classList.toggle('running', mine.length > 0);
      p.classList.toggle('multi', mine.length > 1);
      p.classList.toggle('active', !!(act && act.app === p.dataset.app));
    });
  }
  function pinClick(id) {
    if (id === 'launch') return menu();
    const list = [...wins.values()].filter(w => w.app === id);
    if (!list.length) return open(id);
    const w = list[list.length - 1];
    if (w.min) return restore(w.id);
    if (w.el.classList.contains('active') && !isMac()) return minimize(w.id);
    focus(w.id);
  }
  function flyTo(w) {
    const t = (cfg.merge || isMac()) && $(`.pin[data-app="${w.app}"]`, $('#dock-pins')) || w.btn;
    const r = t.getBoundingClientRect(), e = w.el.getBoundingClientRect();
    w.el.style.setProperty('--mx', (r.left + r.width / 2 - (e.left + e.width / 2)) + 'px');
    w.el.style.setProperty('--my', (r.top + r.height / 2 - (e.top + e.height / 2)) + 'px');
  }
  function minimize(wid) {
    const w = wins.get(wid); if (!w || w.min) return;
    w.min = true; w.btn.classList.remove('active'); w.el.classList.remove('active');
    if (reduced()) { w.el.hidden = true; } else { flyTo(w); w.el.classList.add('minimizing'); setTimeout(() => { if (w.min) { w.el.hidden = true; } w.el.classList.remove('minimizing'); }, 260); }
    const next = topWin(); if (next) focus(next.id); else refreshPins();
  }
  function restore(wid) {
    const w = wins.get(wid); if (!w) return;
    w.min = false; w.el.hidden = false;
    if (!reduced()) { flyTo(w); w.el.classList.add('restoring'); setTimeout(() => w.el.classList.remove('restoring'), 260); }
    focus(wid);
  }
  function setRect(w, r, snapped) {
    if (!w.prev && snapped) w.prev = { left: w.el.style.left, top: w.el.style.top, width: w.el.style.width, height: w.el.style.height };
    w.el.classList.remove('maximized');
    if (!reduced()) { w.el.classList.add('geo'); setTimeout(() => w.el.classList.remove('geo'), 260); }
    Object.assign(w.el.style, { left: r.x + 'px', top: r.y + 'px', width: r.w + 'px', height: r.h + 'px' });
    w.el.classList.toggle('snapped', !!snapped);
    if (snapped) document.dispatchEvent(new CustomEvent('erroros:snap', { detail: { id: w.id, rect: r } }));
  }
  function toggleMax(wid) {
    const w = wins.get(wid); if (!w) return;
    if (!reduced()) { w.el.classList.add('geo'); setTimeout(() => w.el.classList.remove('geo'), 260); }
    if (w.el.classList.contains('snapped') && w.prev) { Object.assign(w.el.style, w.prev); w.prev = null; w.el.classList.remove('snapped'); return; }
    w.el.classList.toggle('maximized');
  }
  function close(wid) {
    const w = wins.get(wid); if (!w) return;
    wins.delete(wid); w.btn.remove(); window.ErrorOSSfx && ErrorOSSfx.play('close'); layoutTasks(); refreshPins(); if (!wins.size) $('#mb-app').textContent = 'Files';
    if (reduced()) w.el.remove(); else { w.el.classList.add('closing'); setTimeout(() => w.el.remove(), 160); }
    const next = topWin(); if (next) focus(next.id);
  }
  function taskClick(wid) {
    const w = wins.get(wid);
    if (w.min) restore(wid);
    else if (w.el.classList.contains('active')) minimize(wid);
    else focus(wid);
  }
  function closeAll() { [...wins.keys()].forEach(close); }
  let shown = null;
  function showDesktop() {
    if (shown) { shown.forEach(id => wins.has(id) && restore(id)); shown = null; return; }
    shown = [...wins.values()].filter(w => !w.min).map(w => w.id); shown.forEach(minimize);
  }
  function layoutTasks() { document.body.style.setProperty('--tasks-w', tasks.scrollWidth + 'px'); }

  /* ---------- drag, resize, snap ---------- */
  const preview = $('#snap-preview');
  function zoneAt(x, y) {
    if (!cfg.snap) return null;
    const W = layer.clientWidth, H = layer.clientHeight, e = 6;
    if (window.ErrorOSSnapZone) { const z = window.ErrorOSSnapZone(x, y, W, H, era); if (z !== undefined) return z; }
    if (y <= e) return { x: 0, y: 0, w: W, h: H, max: true };
    if (x <= e) return { x: 0, y: 0, w: W / 2, h: H };
    if (x >= innerWidth - e) return { x: W / 2, y: 0, w: W / 2, h: H };
    return null;
  }
  function dragify(w) {
    const bar = $('.titlebar', w.el), grip = $('.resize', w.el);
    w.el.addEventListener('pointerdown', () => focus(w.id), true);
    bar.addEventListener('dblclick', e => { if (!e.target.closest('.wbtn')) toggleMax(w.id); });
    bar.addEventListener('pointerdown', e => {
      if (e.target.closest('.wbtn') || e.button > 0 || innerWidth <= 700) return;
      if (w.el.classList.contains('maximized') || w.el.classList.contains('snapped')) {
        // tear the window off: restore its size under the pointer
        const ratio = (e.clientX - w.el.offsetLeft) / w.el.offsetWidth;
        const pw = w.prev ? parseFloat(w.prev.width) : Math.min(APPS[w.app].size[0], layer.clientWidth - 20);
        w.el.classList.remove('maximized', 'snapped');
        if (w.prev) { w.el.style.width = w.prev.width; w.el.style.height = w.prev.height; w.prev = null; }
        w.el.style.left = (e.clientX - pw * ratio) + 'px'; w.el.style.top = Math.max(0, e.clientY - 14) + 'px';
      }
      const lr = layer.getBoundingClientRect();
      const sx = e.clientX - w.el.offsetLeft, sy = e.clientY - w.el.offsetTop;
      bar.setPointerCapture(e.pointerId);
      let zone = null;
      w.el.classList.add('dragging');
      const ww = w.el.offsetWidth, lw = layer.clientWidth, lh = layer.clientHeight;
      let pend = null, raf = 0;
      const apply = () => {
        raf = 0; const ev = pend; if (!ev) return;
        w.el.style.left = Math.max(-ww + 80, Math.min(lw - 80, ev.clientX - sx)) + 'px';
        w.el.style.top = Math.max(0, Math.min(lh - 30, ev.clientY - sy)) + 'px';
        const nz = zoneAt(ev.clientX, ev.clientY - lr.top);
        if (nz !== zone && JSON.stringify(nz) !== JSON.stringify(zone)) {
          zone = nz; preview.hidden = !zone;
          if (zone) Object.assign(preview.style, { left: zone.x + lr.left + 'px', top: zone.y + lr.top + 'px', width: zone.w + 'px', height: zone.h + 'px' });
        }
      };
      const move = ev => { pend = ev; if (!raf) raf = requestAnimationFrame(apply); };
      const up = () => {
        if (raf) { cancelAnimationFrame(raf); apply(); }
        bar.removeEventListener('pointermove', move); bar.removeEventListener('pointerup', up); bar.removeEventListener('pointercancel', up);
        w.el.classList.remove('dragging'); preview.hidden = true;
        if (zone) { if (zone.max) { w.prev = null; toggleMax(w.id); } else setRect(w, zone, true); }
      };
      bar.addEventListener('pointermove', move); bar.addEventListener('pointerup', up); bar.addEventListener('pointercancel', up);
    });
    grip.addEventListener('pointerdown', e => {
      e.stopPropagation(); grip.setPointerCapture(e.pointerId);
      const sw = w.el.offsetWidth - e.clientX, sh = w.el.offsetHeight - e.clientY;
      const move = ev => { w.el.style.width = Math.max(240, sw + ev.clientX) + 'px'; w.el.style.height = Math.max(160, sh + ev.clientY) + 'px'; };
      const up = () => { grip.removeEventListener('pointermove', move); grip.removeEventListener('pointerup', up); };
      grip.addEventListener('pointermove', move); grip.addEventListener('pointerup', up);
    });
  }
  /* Snap layouts: hover the maximise button to pick a layout */
  const LAYOUTS = [[[0, 0, .5, 1], [.5, 0, .5, 1]], [[0, 0, .66, 1], [.66, 0, .34, 1]], [[0, 0, .33, 1], [.33, 0, .34, 1], [.67, 0, .33, 1]], [[0, 0, .5, .5], [.5, 0, .5, .5], [0, .5, .5, .5], [.5, .5, .5, .5]]];
  const snapFly = $('#snap-flyout');
  function snapFlyoutOn(btn, w) {
    let t, h2;
    btn.addEventListener('pointerenter', e => { if (e.pointerType !== 'mouse') return; clearTimeout(h2); t = setTimeout(() => showSnap(btn, w), 520); });
    btn.addEventListener('pointerleave', () => { clearTimeout(t); h2 = setTimeout(() => { if (!snapFly.matches(':hover')) snapFly.hidden = true; }, 300); });
  }
  function showSnap(btn, w) {
    snapFly.replaceChildren(...LAYOUTS.map(L => h('div', { class: 'snap-layout' }, L.map(([x, y, ww, hh]) => {
      const z = h('button', { class: 'snap-zone', type: 'button', 'aria-label': 'Snap here', style: { left: x * 100 + '%', top: y * 100 + '%', width: ww * 100 + '%', height: hh * 100 + '%' } });
      z.onclick = () => { snapFly.hidden = true; const W = layer.clientWidth, H = layer.clientHeight; setRect(w, { x: x * W, y: y * H, w: ww * W, h: hh * H }, true); };
      return z;
    }))));
    snapFly.hidden = false;
    const r = btn.getBoundingClientRect(), f = snapFly.getBoundingClientRect();
    snapFly.style.left = Math.max(6, Math.min(innerWidth - f.width - 6, r.left + r.width / 2 - f.width / 2)) + 'px';
    snapFly.style.top = (r.bottom + 6) + 'px';
    snapFly.onpointerleave = () => { snapFly.hidden = true; };
  }

  /* ---------- flyouts: start menu, quick settings, calendar, task view ---------- */
  const FLY = ['#start-menu', '#qs-panel', '#cal-panel', '#taskview'];
  const OWN_EXIT = ['m2020']; // eras that already play their own exit for these panels
  // hide at once (state stays right for every caller) but keep painting a short reverse pop: scale .96 + fade
  function hideSoft(el) {
    const d = getComputedStyle(el).display;
    el.hidden = true;
    if (d === 'none' || reduced() || lite() || !el.animate || $('#desktop').hidden || OWN_EXIT.includes(era && era.id)) return;
    el._soft && el._soft.cancel();
    el.style.setProperty('display', d, 'important'); el.style.pointerEvents = 'none'; el.setAttribute('aria-hidden', 'true');
    const a = el._soft = el.animate([{ opacity: 1, scale: 1 }, { opacity: 0, scale: .96 }], { duration: 180, easing: 'cubic-bezier(.4, 0, 1, 1)' });
    const end = () => { if (el._soft !== a) return; el._soft = null; el.style.removeProperty('display'); el.style.pointerEvents = ''; el.removeAttribute('aria-hidden'); };
    a.onfinish = end; a.oncancel = end;
  }
  // a panel opened again while it is still fading out: stop the fade
  function unSoft(el) { if (el._soft) { const a = el._soft; a.cancel(); } }
  function closeFlyouts(except) {
    FLY.forEach(s => { if (s !== except) { const el = $(s); if (!el.hidden) hideSoft(el); } });
    $('#start-btn').setAttribute('aria-expanded', except === '#start-menu');
    $$('.taskbar .on-open, .menubar .on-open').forEach(b => b.classList.remove('on-open'));
  }
  function toggleFly(sel, btn) {
    const el = $(sel), on = el.hidden;
    closeFlyouts(on ? sel : null); Menu.closeAll();
    if (on) unSoft(el);
    el.hidden = !on;
    if (on && btn) btn.classList.add('on-open');
    if (on) { el.classList.remove('in'); void el.offsetWidth; el.classList.add('in'); }
    return on;
  }
  function menu(show) {
    const m = $('#start-menu');
    const on = show ?? m.hidden;
    if (on === !m.hidden) return;
    if (on) { toggleFly('#start-menu', $('#start-btn')); m.dataset.view = 'pinned'; fillStart(); const s = $('#sm-search'); s.value = ''; if (matchMedia('(pointer: fine)').matches && cfg.searchPh) s.focus(); }
    else closeFlyouts();
    $('#start-btn').setAttribute('aria-expanded', on);
  }

  /* ---------- build per era ---------- */
  const appBtn = (id, cls, label, sub) => {
    const b = h('button', { class: cls, type: 'button', 'data-app': id, html: `<span class="sm-ic">${ICON[id]}</span><span class="sm-gl">${GLYPH[id] || ''}</span>` },
      h('span', { class: 'sm-name' }, h('b', {}, label || APPS[id].name), sub ? h('small', {}, sub) : null));
    b.onclick = () => { menu(false); open(id); };
    return b;
  };
  function doAct(act) {
    if (!['power', 'powermenu', 'menu', 'search'].includes(act)) menu(false);
    const special = {
      shutdown: () => powerOff(), logoff: () => powerOff(), restart: () => start(era.id), sleep: () => sleep(),
      run: () => runDialog(), search: () => { menu(true); $('#sm-search').focus(); }, programs: null, recent: null,
      powermenu: () => powerMenu($('.sm-foot [data-act="powermenu"]')), power: () => powerMenu($('.sm-rail [data-act="power"]') || $('.sm-foot [data-act="shutdown"]')),
      era: () => showPicker(), files: () => open('files'), menu: () => $('#start-menu').classList.toggle('expanded'), user: () => open('settings'), docs: () => open('files'), pics: () => open('photos'),
    };
    if (special[act]) return special[act]();
    if (APPS[act]) open(act);
  }
  const subMenu = act => {
    if (act === 'programs') return () => [
      { label: 'Accessories', icon: 'folder', sub: () => ['calc', 'clock', 'notepad', 'paint', 'terminal'].map(id => ({ label: APPS[id].name, icon: id, act: () => open(id) })) },
      { label: 'Games', icon: 'folder', sub: () => [{ label: APPS.mines.name, icon: 'mines', act: () => open('mines') }] },
      ...sortedApps().filter(id => !['calc', 'clock', 'notepad', 'paint', 'terminal', 'mines'].includes(id)).map(id => ({ label: APPS[id].name, icon: id, act: () => open(id) }))];
    if (act === 'recent') return () => { const f = Object.keys(FS.all()); return f.length ? f.slice(0, 12).map(n => ({ label: n, icon: FS.all()[n].type === 'image' ? 'pic' : 'doc', act: () => openFile(open, n) })) : [{ label: '(Empty)', disabled: true }]; };
    if (act === 'settingsSub') return () => [{ label: 'Control Panel', icon: 'settings', act: () => open('settings') }, { label: 'Printers', icon: 'printer', act: () => open('settings') }, { label: 'Taskbar...', icon: 'computer', act: () => open('settings') }];
    if (act === 'findSub') return () => [{ label: 'Files or Folders...', icon: 'find', act: () => open('files') }, { label: 'On the Internet...', icon: 'browser', act: () => open('browser') }];
    return null;
  };
  function fillStart() {
    const m = $('#start-menu');
    const L = cfg;
    const search = h('input', { id: 'sm-search', class: 'sm-search', type: 'search', placeholder: L.searchPh || 'Search', 'aria-label': 'Search apps', autocomplete: 'off' });
    const allList = h('div', { id: 'sm-apps', class: 'sm-apps' });
    const fillAll = q => {
      const ids = sortedApps().filter(id => APPS[id].name.toLowerCase().includes(q.toLowerCase()));
      const out = []; let letter = '';
      ids.forEach(id => { const c = APPS[id].name[0].toUpperCase(); if (!q && c !== letter) { letter = c; out.push(h('div', { class: 'sm-letter' }, c)); } out.push(appBtn(id, 'sm-app')); });
      if (!ids.length) out.push(h('p', { class: 'sm-empty' }, 'No results for "' + q + '"'));
      allList.replaceChildren(...out);
    };
    fillAll('');
    search.oninput = e => { const q = e.target.value.trim(); m.dataset.view = q ? 'search' : (m.dataset.view === 'search' ? 'pinned' : m.dataset.view); fillAll(q); };
    search.onkeydown = e => { if (e.key === 'Enter') { const f = $('.sm-app', allList); if (f) f.click(); } };
    const head = (title, btnLabel, view) => h('div', { class: 'sm-head' }, h('b', {}, title), btnLabel ? h('button', { class: 'sm-more', type: 'button', onclick: () => { m.dataset.view = view; } }, btnLabel) : null);
    const pinnedIds = (L.pinned || []).map(p => Array.isArray(p) ? p : [p]);
    const pinned = h('div', { id: 'sm-pinned', class: 'sm-pinned' }, pinnedIds.map(([id, label, sub]) => appBtn(id, 'sm-pin', label, sub)));
    const freqIds = [...new Set([...recentApps(), ...(L.freq || [])])].filter(id => APPS[id] && !pinnedIds.some(p => p[0] === id)).slice(0, 6);
    const freq = h('div', { class: 'sm-freq' }, freqIds.map(id => appBtn(id, 'sm-app', id === 'about' && era.id === '2001' ? 'Tour ErrorOS' : id === 'about' ? 'Getting Started' : null)));
    const files = FS.all();
    const recItems = [...Object.keys(files).slice(0, 4).map(n => ({ name: n, sub: 'Recently opened', icon: files[n].type === 'image' ? 'pic' : 'doc', act: () => { menu(false); openFile(open, n); } })),
      ...recentApps().slice(0, 4).map(id => ({ name: APPS[id].name, sub: 'Recently used', icon: id, act: () => { menu(false); open(id); } }))].slice(0, 6);
    if (!recItems.length) recItems.push({ name: 'Welcome.txt', sub: 'Recently added', icon: 'doc', act: () => { menu(false); open('notepad', 'Welcome.txt'); } });
    const rec = h('div', { id: 'sm-rec', class: 'sm-rec' }, recItems.map(r => h('button', { class: 'sm-recent', type: 'button', onclick: r.act, html: `<span class="sm-ic">${ICON[r.icon]}</span>` }, h('span', { class: 'sm-name' }, h('b', {}, r.name), h('small', {}, r.sub)))));
    const allProg = h('button', { class: 'sm-allprog', type: 'button', 'data-menu-host': '' }, h('span', {}, L.allLabel || 'All apps'), h('span', { class: 'sm-arrow', html: UI.chevR }));
    allProg.onclick = () => {
      if (L.cascade) { const r = allProg.getBoundingClientRect(); Menu.open(subMenu('programs'), r.right - 4, r.top - 100, { cls: 'cascade' }); }
      else m.dataset.view = m.dataset.view === 'all' ? 'pinned' : 'all';
    };
    const places = h('div', { id: 'sm-places', class: 'sm-places' }, (L.places || []).map(([key, label]) => {
      const p = PLACE[key];
      if (p.sep) return h('div', { class: 'sm-sep', role: 'separator' });
      const b = h('button', { class: 'sm-place' + (p.sub ? ' has-sub' : ''), type: 'button', 'data-place': key, 'data-menu-host': '', html: `<span class="sm-ic">${ICON[p.icon]}</span>` },
        h('span', { class: 'sm-name' }, label === 'User' ? store.get('userName', 'User') : label), p.sub ? h('span', { class: 'sm-arrow', html: UI.chevR }) : null);
      const openSub = () => { const r = b.getBoundingClientRect(); $$('.sm-place.open', m).forEach(o => o.classList.remove('open')); b.classList.add('open'); Menu.open(subMenu(p.act), r.right - 3, r.top - 3, { cls: 'cascade', from: b }); };
      if (p.sub) { let t; b.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') t = setTimeout(openSub, 200); }); b.addEventListener('pointerleave', () => clearTimeout(t)); b.onclick = openSub; }
      else { b.addEventListener('pointerenter', () => { Menu.closeAll(); $$('.sm-place.open', m).forEach(o => o.classList.remove('open')); }); b.onclick = () => doAct(p.act); }
      return b;
    }));
    const rail = h('div', { class: 'sm-rail' }, (L.rail || []).map(([act, label]) => h('button', { class: 'sm-rail-btn', type: 'button', 'data-act': act, 'data-menu-host': '', title: label, html: (act === 'menu' ? UI.menu : act === 'user' ? UI.user : act === 'power' ? UI.power : act === 'settings' ? UI.gear : act === 'pics' ? GLYPH.pic : GLYPH.doc), onclick: () => doAct(act) }, h('span', {}, label === 'User' ? store.get('userName', 'User') : label))));
    const tiles = h('div', { id: 'sm-tiles', class: 'sm-tiles' }, (L.tiles || []).map(([title, list]) => h('section', { class: 'tile-group' }, h('h3', {}, title),
      h('div', { class: 'tiles-grid' }, list.map(([id, size]) => h('button', { class: 'mtile', type: 'button', 'data-app': id, 'data-size': size, style: { '--c': APPS[id].c }, onclick: () => { menu(false); open(id); }, html: `<span class="mt-gl">${GLYPH[id] || ICON[id]}</span><span class="mt-ic">${ICON[id]}</span>${liveTile(id, size)}` }, h('span', { class: 'mt-name' }, APPS[id].name)))))));
    const user = h('button', { class: 'sm-user', type: 'button', onclick: () => doAct('user'), html: `<span class="sm-avatar">${ICON.user}</span>` }, h('span', { class: 'sm-username' }, store.get('userName', 'User')));
    const foot = h('div', { class: 'sm-foot' },
      (L.foot || [['shutdown', 'Shut down']]).map(([act, label]) => h('button', { class: 'sm-foot-btn', type: 'button', 'data-act': act, 'data-menu-host': '', html: act === 'powermenu' ? UI.chevR : `<span class="sm-ic">${act === 'logoff' ? ICON.user : ICON.power}</span><span class="sm-pw">${UI.power}</span>`, 'aria-label': label || 'More power options', onclick: () => doAct(act === 'shutdown' && !L.foot ? 'power' : act) }, label ? h('span', { class: 'sm-name' }, label) : null)),
      h('button', { id: 'sm-era', class: 'sm-foot-btn sm-era', type: 'button', onclick: () => doAct('era'), html: `<span class="sm-ic">${ICON.about}</span>` }, h('span', { class: 'sm-name' }, 'Change era')));
    const side = h('div', { class: 'sm-side' }, h('span', { class: 'sm-side-text' }, (L.sideText || ['ErrorOS', ''])[0], h('b', {}, (L.sideText || ['', ''])[1])));
    m.replaceChildren(side, rail, user,
      h('div', { class: 'sm-main' }, search,
        h('section', { class: 'sm-sec sm-pinned-sec' }, head('Pinned', (L.allLabel || 'All apps') + ' ›', 'all'), pinned),
        h('section', { class: 'sm-sec sm-freq-sec' }, freq),
        h('section', { class: 'sm-sec sm-all-sec' }, head(L.allLabel || 'All apps', '‹ Back', 'pinned'), allList),
        h('section', { class: 'sm-sec sm-rec-sec' }, head('Recommended', 'More ›', 'all'), rec),
        allProg),
      tiles, places, foot);
  }
  function liveTile(id, size) {
    if (size === 's') return '';
    const d = new Date();
    if (id === 'calendar') return `<span class="mt-live"><b>${d.getDate()}</b><small>${d.toLocaleDateString(undefined, { weekday: 'long' })}</small></span>`;
    if (id === 'weather') return '<span class="mt-live"><b>21°</b><small>Sunny</small></span>';
    if (id === 'mail') return '<span class="mt-live"><small>ErrorOS Team</small><small>Your mailbox is ready</small></span>';
    return '';
  }

  function buildTray() {
    const tray = $('#tray');
    tray.replaceChildren(
      h('button', { class: 'tray-chev', type: 'button', 'aria-label': 'Show hidden icons', html: UI.chev, onclick: e => { const r = e.currentTarget.getBoundingClientRect(); Menu.open([{ label: 'ErrorOS is running', icon: 'about', act: () => open('about') }, { label: 'Settings', icon: 'settings', act: () => open('settings') }], r.left - 60, r.top - 90, { cls: 'tray-pop' }); }, 'data-menu-host': '' }),
      h('span', { class: 'tray-misc' }, h('span', { class: 'ti ti-net', html: GLYPH.network }), h('span', { class: 'ti ti-flag', html: '<svg viewBox="0 0 24 24"><path d="M6 21V4M6 4.5c4-2 7 2 12 0v8c-5 2-8-2-12 0"/></svg>' })),
      h('button', { class: 'tray-icons', id: 'tray-icons', type: 'button', 'aria-label': 'Network, sound and battery', onclick: e => toggleFly('#qs-panel', e.currentTarget) },
        h('span', { class: 'ti ti-wifi', html: UI.wifi }), h('span', { class: 'ti ti-vol', html: UI.vol }), h('span', { class: 'ti ti-batt', html: UI.batt })),
      h('span', { class: 'tray-lang' }, 'ENG'),
      h('span', { id: 'tray-era', class: 'tray-era' }, `${era.name} · ${era.year}`),
      h('button', { id: 'clock', class: 'clock', type: 'button', 'aria-label': 'Date and time' }, h('span', { class: 'clk-t' }), h('span', { class: 'clk-d' })),
      h('button', { class: 'tray-bell', id: 'tray-bell', type: 'button', 'aria-label': 'Notifications', html: UI.bell, onclick: e => toggleFly(cfg.center ? '#cal-panel' : '#qs-panel', e.currentTarget) }),
      h('button', { class: 'show-desk', id: 'show-desk', type: 'button', 'aria-label': 'Show desktop', title: 'Show desktop', onclick: showDesktop }));
    const clk = $('#clock');
    if (cfg.clock === 'dbl') clk.ondblclick = () => open('calendar');
    else clk.onclick = e => toggleFly('#cal-panel', e.currentTarget);
  }
  function buildQS() {
    const tiles = [['wifi', 'Wi-Fi', true, 'wifi'], ['bt', 'Bluetooth', true], ['plane', 'Airplane mode', false, 'plane'], ['saver', 'Battery saver', false], ['night', 'Night light', false, 'night'], ['focus', 'Focus', false], ['access', 'Accessibility', false], ['share', 'Nearby sharing', false], ['loc', 'Location', true], ['tablet', 'Tablet mode', false]];
    const p = $('#qs-panel');
    const vol = h('input', { type: 'range', min: 0, max: 100, value: store.get('vol', 60), 'aria-label': 'Volume', oninput: e => { store.set('vol', +e.target.value); document.body.classList.toggle('muted', +e.target.value === 0); } });
    const bri = h('input', { type: 'range', min: 25, max: 100, value: store.get('bright', 100), 'aria-label': 'Brightness', oninput: e => setBright(+e.target.value) });
    p.replaceChildren(
      h('div', { class: 'qs-notifs' }, h('div', { class: 'qs-nhead' }, h('b', {}, 'Notifications'), h('button', { type: 'button', class: 'qs-clear', onclick: () => $$('.notif-card', p).forEach(n => n.remove()) }, 'Clear all')), NOTIFS.map(notifCard)),
      h('div', { class: 'qs-tiles' }, tiles.map(([k, label, on, flag]) => {
        const b = h('button', { class: 'qs-tile' + (on ? ' on' : ''), type: 'button', 'data-k': k, 'aria-pressed': on, html: `<span class="qs-ic">${UI[k]}</span>` }, h('span', { class: 'qs-label' }, label));
        b.onclick = () => { const v = b.classList.toggle('on'); b.setAttribute('aria-pressed', v); if (flag) document.body.classList.toggle(flag + '-' + (flag === 'wifi' ? 'off' : 'on'), flag === 'wifi' ? !v : v); };
        return b;
      })),
      h('label', { class: 'qs-slider qs-bright', html: `<span class="qs-ic">${UI.sun}</span>` }, bri),
      h('label', { class: 'qs-slider qs-vol', html: `<span class="qs-ic">${UI.vol}</span>` }, vol),
      h('div', { class: 'qs-foot' }, h('span', { class: 'qs-batt', html: UI.batt }, h('span', {}, '86%')), h('button', { type: 'button', class: 'qs-edit', 'aria-label': 'Edit quick settings', html: UI.pencil }), h('button', { type: 'button', class: 'qs-gear', 'aria-label': 'All settings', html: UI.gear, onclick: () => { closeFlyouts(); open('settings'); } })));
  }
  function setBright(v) { store.set('bright', v); $('#dim-layer').style.opacity = ((100 - v) / 100 * .7).toFixed(2); }
  function notifCard(n) {
    const c = h('div', { class: 'notif-card', html: `<span class="nc-ic">${ICON[n.app]}</span>` }, h('div', { class: 'nc-body' }, h('small', {}, APPS[n.app].name), h('b', {}, n.title), h('span', {}, n.text)),
      h('button', { type: 'button', class: 'nc-x', 'aria-label': 'Dismiss', html: UI.close, onclick: e => { e.stopPropagation(); c.remove(); } }));
    c.onclick = () => { closeFlyouts(); open(n.app); };
    return c;
  }
  let calMonth = null;
  function buildCal() {
    const p = $('#cal-panel'), now = new Date();
    calMonth = calMonth || new Date(now.getFullYear(), now.getMonth(), 1);
    const grid = h('div', { class: 'cal-grid' });
    const title = h('b', { class: 'cal-month' });
    const draw = () => {
      title.textContent = calMonth.toLocaleDateString(undefined, { month: 'long', year: 'numeric' });
      const first = new Date(calMonth), startDay = (first.getDay() + 7) % 7;
      const days = [];
      ['S', 'M', 'T', 'W', 'T', 'F', 'S'].forEach(d => days.push(h('span', { class: 'cal-wd' }, isMac() ? d : d === 'S' && !days.length ? 'Su' : d)));
      for (let i = 0; i < 42; i++) {
        const d = new Date(first.getFullYear(), first.getMonth(), 1 - startDay + i);
        const cls = 'cal-d' + (d.getMonth() !== first.getMonth() ? ' other' : '') + (d.toDateString() === new Date().toDateString() ? ' today' : '');
        days.push(h('button', { class: cls, type: 'button', onclick: () => { closeFlyouts(); open('calendar'); } }, d.getDate()));
      }
      grid.replaceChildren(...days);
    };
    draw();
    const step = n => () => { calMonth = new Date(calMonth.getFullYear(), calMonth.getMonth() + n, 1); draw(); };
    p.replaceChildren(
      h('div', { class: 'cal-notifs' }, h('div', { class: 'qs-nhead' }, h('b', {}, 'Notifications'), h('button', { type: 'button', class: 'qs-clear', onclick: () => $$('.notif-card', p).forEach(n => n.remove()) }, 'Clear all')), NOTIFS.map(notifCard)),
      h('div', { class: 'cal-widgets' },
        h('button', { class: 'cal-widget cw-weather', type: 'button', onclick: () => { closeFlyouts(); open('weather'); }, html: `<span class="cw-ic">${GLYPH.weather}</span>` }, h('b', {}, '21°'), h('span', {}, 'Sunny · Your city')),
        h('button', { class: 'cal-widget cw-music', type: 'button', onclick: () => { closeFlyouts(); open('music'); }, html: `<span class="cw-ic">${GLYPH.music}</span>` }, h('b', {}, 'Not playing'), h('span', {}, 'Music'))),
      h('div', { class: 'cal-card' },
        h('div', { class: 'cal-time' }, h('b', { class: 'cal-big' }), h('button', { type: 'button', class: 'cal-long', onclick: () => { closeFlyouts(); open('calendar'); } })),
        h('div', { class: 'cal-head' }, title, h('span', { class: 'cal-nav' }, h('button', { type: 'button', 'aria-label': 'Previous month', html: UI.up, onclick: step(-1) }), h('button', { type: 'button', 'aria-label': 'Next month', html: UI.chevD, onclick: step(1) }))),
        grid,
        h('div', { class: 'cal-analog', html: '<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="46" class="face"/><g class="ticks"></g><line class="hh" x1="50" y1="50" x2="50" y2="26"/><line class="mh" x1="50" y1="50" x2="50" y2="14"/><line class="sh" x1="50" y1="56" x2="50" y2="10"/><circle cx="50" cy="50" r="3" class="pin"/></svg>' }),
        h('button', { type: 'button', class: 'cal-link', onclick: () => { closeFlyouts(); open('settings'); } }, 'Date and time settings')));
    const ticks = $('.cal-analog .ticks', p);
    for (let i = 0; i < 12; i++) ticks.insertAdjacentHTML('beforeend', `<line x1="50" y1="8" x2="50" y2="${i % 3 ? 12 : 15}" transform="rotate(${i * 30} 50 50)"/>`);
  }
  function buildTaskview() {
    const tv = $('#taskview');
    const list = [...wins.values()];
    tv.replaceChildren(h('div', { class: 'tv-cards' }, list.length ? list.map(w => h('button', { class: 'tv-card', type: 'button', onclick: () => { closeFlyouts(); restore(w.id); } },
      h('header', { html: ICON[w.app] }, h('span', {}, w.title.textContent), h('span', { class: 'tv-x', role: 'button', 'aria-label': 'Close', html: UI.close, onclick: e => { e.stopPropagation(); close(w.id); buildTaskview(); } })),
      h('div', { class: 'tv-thumb', html: ICON[w.app] }))) : h('p', { class: 'tv-empty' }, 'No open windows')),
      h('div', { class: 'tv-desks' }, h('button', { class: 'tv-desk on', type: 'button', onclick: () => closeFlyouts() }, h('span', { class: 'tv-mini' }), 'Desktop 1'), h('button', { class: 'tv-desk tv-new', type: 'button', onclick: () => toast('Only one desktop in this era, for now') }, h('span', { class: 'tv-mini', html: '+' }), 'New desktop')));
    tv.onclick = e => { if (e.target === tv) closeFlyouts(); };
  }

  function buildMenubar() {
    $('#mb-app').textContent = 'Files';
    const L = cfg;
    $('#mb-menus').replaceChildren(...(L.menus || []).map(name => h('button', { class: 'mb-item', type: 'button', 'data-menu-host': '', onclick: e => macMenu(name, e.currentTarget), onpointerenter: e => { if (Menu.isOpen && !e.currentTarget.classList.contains('menu-open')) macMenu(name, e.currentTarget); } }, name)));
    $('#mb-status').replaceChildren(
      h('span', { class: 'mb-ic mb-batt', html: UI.batt }),
      h('span', { class: 'mb-ic mb-wifi', html: UI.wifi }),
      h('button', { class: 'mb-ic mb-spot', type: 'button', 'aria-label': 'Search', html: UI.spot, onclick: () => menu() }),
      h('button', { class: 'mb-ic mb-cc', type: 'button', 'aria-label': 'Control Centre', html: UI.cc, onclick: e => toggleFly('#qs-panel', e.currentTarget) }));
    $('#mb-clock').onclick = e => toggleFly('#cal-panel', e.currentTarget);
  }
  function macMenu(name, btn) {
    const r = btn.getBoundingClientRect();
    const tw = topWin();
    const items = {
      logo: era.id === 'm1988'
        ? [{ label: 'About ErrorOS...', act: () => open('about') }, { sep: true }, ...['calc', 'clock', 'notepad', 'settings', 'mines', 'paint'].map(id => ({ label: APPS[id].name, act: () => open(id) }))]
        : [{ label: 'About This Desk', act: () => open('about') }, { sep: true }, { label: 'System Settings...', act: () => open('settings') }, { label: 'Recent Items', sub: () => recentApps().length ? recentApps().map(id => ({ label: APPS[id].name, icon: id, act: () => open(id) })) : [{ label: 'None', disabled: true }] }, { sep: true },
          { label: 'Force Quit...', key: '⌥⌘⎋', act: () => tw && close(tw.id) }, { sep: true }, { label: 'Sleep', act: sleep }, { label: 'Restart...', act: () => start(era.id) }, { label: 'Shut Down...', act: powerOff }, { sep: true }, { label: 'Change Era...', act: showPicker }],
      app: [{ label: 'About ' + $('#mb-app').textContent, act: () => open('about') }, { sep: true }, { label: 'Settings...', key: '⌘,', act: () => open('settings') }, { sep: true }, { label: 'Hide Others', disabled: true }, { label: 'Quit', key: '⌘Q', act: () => tw && close(tw.id), disabled: !tw }],
      File: [{ label: 'New Window', key: '⌘N', act: () => open(tw ? tw.app : 'files') }, { label: 'New Folder', key: '⇧⌘N', act: newTextFile }, { label: 'Open...', key: '⌘O', act: () => open('files') }, { sep: true }, { label: 'Close Window', key: '⌘W', act: () => tw && close(tw.id), disabled: !tw }],
      Edit: [{ label: 'Undo', key: '⌘Z', act: () => document.execCommand('undo') }, { sep: true }, { label: 'Cut', key: '⌘X', act: () => document.execCommand('cut') }, { label: 'Copy', key: '⌘C', act: () => document.execCommand('copy') }, { label: 'Paste', key: '⌘V', disabled: true }, { label: 'Select All', key: '⌘A', act: () => document.execCommand('selectAll') }],
      View: [{ label: 'as Icons', check: true, key: '⌘1' }, { label: 'as List', key: '⌘2' }, { sep: true }, { label: 'Clean Up', act: () => toast('Cleaned up') }],
      Special: [{ label: 'Clean Up Window', act: () => toast('Cleaned up') }, { label: 'Empty Trash', act: () => toast('The Trash is empty') }, { sep: true }, { label: 'Restart', act: () => start(era.id) }, { label: 'Shut Down', act: powerOff }],
      Go: [{ label: 'Documents', act: () => open('files') }, { label: 'Applications', act: () => open('files', 'apps') }, { label: 'Computer', act: () => open('computer') }],
      Window: [{ label: 'Minimize', key: '⌘M', act: () => tw && minimize(tw.id), disabled: !tw }, { label: 'Zoom', act: () => tw && toggleMax(tw.id), disabled: !tw }, { sep: true }, { label: 'Bring All to Front', act: () => wins.forEach(w => w.min && restore(w.id)) }],
      Help: [{ label: 'ErrorOS Help', act: () => open('about') }],
    }[name] || [];
    Menu.open(items, r.left, r.bottom, { from: btn, cls: 'mac-menu' });
  }
  function newTextFile() { let n = 'New Text Document.txt', i = 2; while (FS.all()[n]) n = `New Text Document (${i++}).txt`; FS.save(n, 'text', ''); toast('Created ' + n); open('notepad', n); }
  function deskMenu(x, y) {
    const items = isMac() ? [
      { label: 'New Folder', act: newTextFile }, { sep: true }, { label: 'Get Info', act: () => open('about') }, { label: 'Change Desktop Background...', act: () => window.ErrorOSWalls ? ErrorOSWalls.open() : open('settings') }, { sep: true },
      { label: 'Use Stacks', disabled: true }, { label: 'Sort By', sub: [{ label: 'Name', check: true }, { label: 'Kind' }, { label: 'Date Modified' }] }, { label: 'Clean Up', act: refresh }, { label: 'Show View Options', disabled: true }]
      : era.id === '2021' || era.id === '2027' ? [
        { label: 'View', icon: GLYPH.launch, sub: [{ label: 'Large icons' }, { label: 'Medium icons', check: true }, { label: 'Small icons' }] }, { label: 'Sort by', icon: GLYPH.find, sub: [{ label: 'Name' }, { label: 'Size' }, { label: 'Item type' }, { label: 'Date modified' }] },
        { label: 'Refresh', icon: UI.up, act: refresh }, { sep: true }, { label: 'New', icon: UI.pencil, sub: [{ label: 'Folder', icon: 'folder', act: newTextFile }, { label: 'Text Document', icon: 'doc', act: newTextFile }] }, { sep: true },
        { label: 'Display settings', icon: GLYPH.computer, act: () => open('settings') }, { label: 'Personalize', icon: GLYPH.paint, act: () => window.ErrorOSWalls ? ErrorOSWalls.open() : open('settings') }, { sep: true }, { label: 'Open in Terminal', icon: GLYPH.terminal, act: () => open('terminal') }, { label: 'Show more options', act: () => toast('These are all the options') }]
        : [
          { label: 'View', sub: [{ label: 'Large icons' }, { label: 'Medium icons', check: true }, { label: 'Small icons' }] }, { label: era.id === '1995' ? 'Arrange Icons' : 'Sort by', sub: [{ label: 'Name', act: refresh }, { label: 'Type', act: refresh }, { label: 'Size', act: refresh }, { label: 'Date', act: refresh }] },
          { label: 'Refresh', act: refresh }, { sep: true }, { label: 'Paste', disabled: true }, { label: 'Paste Shortcut', disabled: true }, { sep: true },
          { label: 'New', sub: [{ label: 'Folder', icon: 'folder', act: newTextFile }, { label: 'Shortcut', icon: 'run', disabled: true }, { sep: true }, { label: 'Text Document', icon: 'doc', act: newTextFile }] }, { sep: true },
          ...(era.id === '2015' ? [{ label: 'Display settings', icon: 'computer', act: () => open('settings') }, { label: 'Personalize', icon: 'paint', act: () => window.ErrorOSWalls ? ErrorOSWalls.open() : open('settings') }] : era.id === '2007' ? [{ label: 'Screen resolution', icon: 'computer', act: () => open('settings') }, { label: 'Gadgets', icon: 'clock', act: () => open('clock') }, { label: 'Personalize', icon: 'paint', act: () => window.ErrorOSWalls ? ErrorOSWalls.open() : open('settings') }] : [{ label: 'Properties', act: () => open('settings') }])];
    Menu.open(items, x, y, { cls: 'ctx' });
  }
  function refresh() { const i = $('#icons'); i.classList.remove('refresh'); void i.offsetWidth; i.classList.add('refresh'); }
  desktop.addEventListener('contextmenu', e => {
    if (e.target.closest('.window, .taskbar, .start-menu, .flyout, .menubar, input, textarea')) return;
    e.preventDefault(); closeFlyouts(); deskMenu(e.clientX, e.clientY);
  });
  $('#taskbar').addEventListener('contextmenu', e => {
    if (isMac()) return; e.preventDefault();
    const pin = e.target.closest('.pin, .task');
    const items = pin ? [{ label: APPS[pin.dataset.app].name, icon: pin.dataset.app, act: () => open(pin.dataset.app) }, { sep: true }, ...[...wins.values()].some(w => w.app === pin.dataset.app) ? [{ label: 'Close window', act: () => [...wins.values()].filter(w => w.app === pin.dataset.app).forEach(w => close(w.id)) }] : []]
      : [{ label: 'Task Manager', act: () => open('terminal') }, { sep: true }, { label: 'Show the desktop', act: showDesktop }, { label: 'Taskbar settings', icon: 'settings', act: () => open('settings') }];
    const m = Menu.open(items, e.clientX, e.clientY, { cls: 'ctx' }); void m;
  });

  function powerMenu(from) {
    if (!from) return powerOff();
    const r = from.getBoundingClientRect();
    Menu.open([{ label: 'Sleep', icon: UI.moon, act: sleep }, { label: 'Shut down', icon: UI.power, act: powerOff }, { label: 'Restart', icon: UI.up, act: () => start(era.id) }, { sep: true }, { label: 'Change era', icon: 'about', act: showPicker }], r.left, r.top - 150, { cls: 'power-menu', from });
  }
  function sleep() {
    menu(false); closeFlyouts();
    sleepEl = h('div', { class: 'sleep-screen', role: 'button', 'aria-label': 'Wake up', tabindex: 0 });
    const wake = () => { sleepEl.remove(); sleepEl = null; };
    sleepEl.onpointerdown = wake; sleepEl.onkeydown = wake;
    document.body.append(sleepEl); setTimeout(() => sleepEl && sleepEl.focus(), 50);
  }
  function powerOff() { menu(false); closeFlyouts(); closeAll(); $('#desktop').hidden = true; $('#shutdown').hidden = false; }
  function runDialog() {
    const w = open('terminal'); if (w) { w.title.textContent = 'Run'; }
  }

  function build(e) {
    era = e; cfg = DESK_CFG[e.id] || {}; calMonth = null; shown = null;
    document.body.classList.toggle('merge', !!cfg.merge);
    document.body.classList.toggle('centered', !!cfg.center);
    const icons = $('#icons');
    icons.replaceChildren(...(cfg.icons || []).map(([id, label, ic]) => {
      const b = h('button', { class: 'd-icon', type: 'button', role: 'listitem', 'data-app': id, 'data-icon': ic || id, html: `<span class="di-ic">${ICON[ic || id]}</span>` }, h('span', { class: 'di-label' }, label || APPS[id].name));
      b.addEventListener('click', ev => { $$('.d-icon').forEach(d => d.classList.remove('selected')); b.classList.add('selected'); if (ev.pointerType && ev.pointerType !== 'mouse') open(id); });
      b.addEventListener('dblclick', () => open(id));
      b.addEventListener('keydown', ev => { if (ev.key === 'Enter') open(id); });
      return b;
    }));
    const pinIds = cfg.mac ? (cfg.dock || []) : (cfg.pins || []);
    const pins = $('#dock-pins');
    pins.replaceChildren(...pinIds.map(id => h('button', { class: 'pin', type: 'button', 'data-app': id, title: id === 'launch' ? 'Launchpad' : APPS[id].name, 'aria-label': id === 'launch' ? 'All apps' : APPS[id].name, html: `<span class="pin-ic">${ICON[id]}</span><span class="pin-label">${id === 'launch' ? 'Launchpad' : APPS[id].name}</span>`, onclick: ev => { ev.stopPropagation(); pinClick(id); } })),
      ...(cfg.mac && pinIds.length ? [h('span', { class: 'dock-sep', 'aria-hidden': 'true' }), h('button', { class: 'pin trash-pin', type: 'button', 'data-app': 'trash', title: 'Trash', 'aria-label': 'Trash', html: `<span class="pin-ic">${ICON.trash}</span><span class="pin-label">Trash</span>`, onclick: () => open('trash') })] : []));
    $('.start-label').textContent = cfg.startLabel || 'Start';
    $('#tb-search span').textContent = cfg.searchPh || 'Search';
    $('#mb-era').textContent = `${e.name} · ${e.year}`;
    $('#tb-widgets .tbw-ic').innerHTML = GLYPH.weather;
    buildTray(); buildQS(); buildCal(); buildMenubar(); fillStart();
    setBright(store.get('bright', 100));
    $('#start-menu').dataset.view = 'pinned';
    refreshPins(); tickClock();
  }
  /* buttons that never change */
  $('#start-btn').addEventListener('click', e => { e.stopPropagation(); menu(); });
  $('#tb-search').addEventListener('click', e => { e.stopPropagation(); menu(true); setTimeout(() => $('#sm-search').focus(), 30); });
  $('#tb-taskview').addEventListener('click', e => { buildTaskview(); toggleFly('#taskview', e.currentTarget); });
  $('#tb-widgets').addEventListener('click', () => open('weather'));
  document.addEventListener('pointerdown', e => {
    if (!e.target.closest('#start-menu, #start-btn, #tb-search, #tray-icons, #clock, #tray-bell, #tb-taskview, .flyout, .mb-cc, #mb-clock, .mb-spot, .menu-list, #taskview, .snap-flyout')) closeFlyouts();
    if (!e.target.closest('.d-icon')) $$('.d-icon').forEach(d => d.classList.remove('selected'));
  });
  document.addEventListener('keydown', e => {
    if ($('#desktop').hidden) return;
    if (e.key === 'Escape') closeFlyouts();
    if (e.key === 'Meta' && !isMac()) menu();
  });
  $('#mb-logo').setAttribute('data-menu-host', '');
  $('#mb-logo').addEventListener('click', e => { e.stopPropagation(); if (cfg.launchpad === undefined && !cfg.mac) return menu(); macMenu('logo', e.currentTarget); });
  $('#mb-app').setAttribute('data-menu-host', '');
  $('#mb-app').addEventListener('click', e => macMenu('app', e.currentTarget));
  $('#mb-app').addEventListener('pointerenter', e => { if (Menu.isOpen && !e.currentTarget.classList.contains('menu-open')) macMenu('app', e.currentTarget); });
  $('#mb-logo').addEventListener('pointerenter', e => { if (cfg.mac && Menu.isOpen && !e.currentTarget.classList.contains('menu-open')) macMenu('logo', e.currentTarget); });
  /* dock magnification (Mac eras) */
  const bar = $('#taskbar');
  bar.addEventListener('pointermove', e => {
    if (!document.body.classList.contains('mac') || document.body.classList.contains('era-m2001') || reduced() || e.pointerType !== 'mouse') return;
    $$('.pin', bar).forEach(p => { const r = p.getBoundingClientRect(); const d = Math.abs(e.clientX - (r.left + r.width / 2)); p.style.setProperty('--mag', Math.max(1, 1.7 - d / 160).toFixed(3)); });
  });
  bar.addEventListener('pointerleave', () => $$('.pin', bar).forEach(p => p.style.setProperty('--mag', 1)));
  $('#power-on').onclick = () => { $('#shutdown').hidden = true; start(store.get('era', '2021')); };
  function tickClock() {
    if (!era) return;
    const d = new Date();
    const t = $('.clk-t'), dd = $('.clk-d');
    if (t) { t.textContent = fmtTime(d, cfg.year12); dd.textContent = d.toLocaleDateString(undefined, { day: 'numeric', month: 'numeric', year: 'numeric' }); $('#clock').title = d.toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }); }
    $('#mb-clock').textContent = era.id === 'm2020' ? d.toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short' }) + '  ' + fmtTime(d, false) : fmtTime(d, true);
    const big = $('.cal-big'); if (big) { big.textContent = d.toLocaleTimeString(); $('.cal-long').textContent = d.toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }); }
    const an = $('.cal-analog svg');
    if (an) { const s = d.getSeconds(), m = d.getMinutes() + s / 60, hh = d.getHours() % 12 + m / 60; $('.hh', an).setAttribute('transform', `rotate(${hh * 30} 50 50)`); $('.mh', an).setAttribute('transform', `rotate(${m * 6} 50 50)`); $('.sh', an).setAttribute('transform', `rotate(${s * 6} 50 50)`); }
  }
  setInterval(tickClock, 1000);
  return { open, closeAll, build, menu, focus, minimize, restore, toggleMax, setRect, wins, closeFlyouts, toggleFly, Menu, showDesktop, powerOff, sleep, get cfg() { return cfg; } };
})();

/* =====================================================================
   PHONE SHELL
   ===================================================================== */
const Phone = (() => {
  const stage = $('#phonestage');
  let era, pc, screen, wall, lock, home, appview = null, recentsEl = null, shade, nc, cc, drawer, status, nav, island, open = [], locked = true;

  function build(e) {
    era = e; pc = PHONE_CFG[e.id] || PHONE_CFG.i2017; open = []; appview = recentsEl = null; locked = true;
    stage.className = 'phonestage ' + e.id + (e.os === 'i' ? ' ios' : ' droid');
    stage.style.setProperty('--p-accent', e.os === 'i' ? '#0a84ff' : e.id === 'p2011' ? '#33b5e5' : e.id === 'p2014' ? '#009688' : '#a8c7fa');
    screen = h('div', { class: 'screen' });
    const device = h('div', { class: 'device' }, h('span', { class: 'speaker' }), h('span', { class: 'cam-dot' }), h('span', { class: 'side-btns', 'aria-hidden': 'true' }, h('i', { class: 'sb-power' }), h('i', { class: 'sb-vol-up' }), h('i', { class: 'sb-vol-down' }), h('i', { class: 'sb-action' })), screen);
    stage.replaceChildren(
      h('div', { class: 'stage-glow' }),
      h('aside', { class: 'stage-side' }, h('h2', {}, e.name), h('p', {}, e.year + ' — ' + e.blurb),
        h('div', { class: 'row' }, ERAS.filter(x => x.kind === 'phone' && !x.custom).map(x => h('button', { class: x.id === e.id ? 'on' : '', type: 'button', onclick: () => start(x.id) }, x.year + ' ' + x.name.split(' · ')[1]))),
        h('p', { style: { marginTop: '14px', fontSize: '13px' } }, h('button', { type: 'button', onclick: showPicker }, '← All eras'))),
      h('div', { class: 'dev-shadow' }),
      device);
    if (e.nav === 'homebtn') device.append(h('button', { class: 'homebtn', type: 'button', 'aria-label': 'Home button', onclick: homeKey, ondblclick: () => !locked && era.id !== 'i2007' && toggleRecents() }));
    if (e.nav === 'hw') device.append(h('div', { class: 'hw-keys' },
      h('button', { type: 'button', 'aria-label': 'Home', html: UI.home, onclick: homeKey }), h('button', { type: 'button', 'aria-label': 'Menu', html: UI.menu, onclick: () => toggleShade() }),
      h('button', { type: 'button', 'aria-label': 'Back', html: UI.back, onclick: back }), h('button', { type: 'button', 'aria-label': 'Search', html: UI.search, onclick: () => openApp('browser') })));

    wall = h('div', { class: 'p-wall' });
    status = h('div', { class: 'p-status' },
      h('span', { class: 'p-left' }, h('span', { class: 'p-carrier', html: UI.signal }, h('span', {}, pc.carrier || '')), h('span', { class: 'p-notif-ic', html: GLYPH.mail })),
      h('span', { class: 'p-time' }),
      h('span', { class: 'p-ic' }, h('span', { class: 'p-sig', html: UI.signal }), h('span', { class: 'p-wifi', html: UI.wifiS }), h('span', { class: 'batt-pct' }, '86%'), h('span', { class: 'batt' }, h('i'))));
    island = e.island ? h('div', { class: 'island' }, h('span', { class: 'isl-ic' }), h('span', { class: 'isl-txt' })) : null;
    lock = buildLock();
    home = buildHome();
    if (e.os === 'i') { nc = buildNC(); cc = buildCC(); shade = nc; } else { shade = buildShade(); nc = cc = null; }
    drawer = e.os === 'a' ? buildDrawer() : null;
    nav = buildNav();
    screen.append(wall, home);
    if (drawer) screen.append(drawer);
    screen.append(lock, status);
    if (e.os === 'i') screen.append(nc, cc, h('div', { class: 'cc-grab', 'aria-hidden': 'true' })); else screen.append(shade);
    screen.append(nav, h('div', { class: 'p-dim' }), h('div', { class: 'p-torch' }));
    if (e.nav === 'indicator') { const zone = h('div', { class: 'p-homezone', 'aria-hidden': 'true' }); zone.addEventListener('pointerdown', ev => homeSwipe(ev, false)); screen.insertBefore(zone, nav); }
    if (island) screen.append(island);
    if (e.id === 'i2017') screen.append(h('div', { class: 'notch' }));
    screen.append(h('span', { class: 'punch' }));
    tick(); setStatusTone('lock'); refreshWidgets(); requestAnimationFrame(refreshWidgets);
    battery();
    $('.p-dim', screen).style.opacity = ((100 - store.get('pbright', 100)) / 100 * .8).toFixed(2);
    stage.onpointermove = ev => {
      if (reduced() || lite() || innerWidth <= 700) return;
      const rx = (ev.clientX / innerWidth - .5), ry = (ev.clientY / innerHeight - .5);
      device.style.transform = `perspective(1400px) rotateY(${rx * 6}deg) rotateX(${-ry * 5}deg)`;
      wall.style.transform = `translate(${-rx * 14}px, ${-ry * 14}px) scale(1.04)`;
    };
    stage.onpointerleave = () => { device.style.transform = ''; wall.style.transform = ''; };
    gestures();
  }

  /* ---------- lock screen ---------- */
  function buildLock() {
    const t = h('div', { class: 'p-lock-time' }), d = h('div', { class: 'p-lock-date' });
    const el = h('div', { class: 'p-lock' }, h('div', { class: 'p-lock-top', html: UI.lock }), t, d,
      h('div', { class: 'p-lock-notifs' }, NOTIFS.slice(0, 2).map(n => pNotif(n, true))));
    if (era.lock === 'slide') {
      const knob = h('div', { class: 'knob', html: '&#10140;' });
      const bar = h('div', { class: 'slide-unlock' }, knob, h('div', { class: 'lbl' }, 'slide to unlock'));
      el.append(h('div', { class: 'p-lock-bottom' }, bar));
      knob.addEventListener('pointerdown', e => {
        knob.setPointerCapture(e.pointerId);
        const max = bar.clientWidth - knob.offsetWidth - 12, x0 = e.clientX;
        const mv = ev => { const dx = Math.max(0, Math.min(max, ev.clientX - x0)); knob.style.transform = `translateX(${dx}px)`; bar.style.setProperty('--fade', (1 - dx / max * 1.6).toFixed(2)); };
        const up = ev => {
          knob.removeEventListener('pointermove', mv); knob.removeEventListener('pointerup', up);
          if (ev.clientX - x0 > max * .8) unlock(); else { knob.style.transition = 'transform .25s'; knob.style.transform = ''; bar.style.setProperty('--fade', 1); setTimeout(() => { knob.style.transition = ''; }, 260); }
        };
        knob.addEventListener('pointermove', mv); knob.addEventListener('pointerup', up);
      });
      knob.addEventListener('keydown', e => { if (e.key === 'Enter') unlock(); });
      knob.tabIndex = 0;
    } else if (era.lock === 'ring') {
      const knob = h('button', { class: 'ring-knob', type: 'button', 'aria-label': 'Drag out of the circle to unlock', html: UI.lock });
      const ring = h('div', { class: 'ring-unlock' }, h('span', { class: 'ring' }), h('span', { class: 'ring-target', html: UI.lock.replace('V8a3.5 3.5 0 0 1 7 0v2.5', 'V8a3.5 3.5 0 0 1 7 0') }), knob);
      el.append(h('div', { class: 'p-lock-bottom' }, ring));
      knob.addEventListener('pointerdown', e => {
        knob.setPointerCapture(e.pointerId); ring.classList.add('drag');
        const x0 = e.clientX, y0 = e.clientY, R = ring.clientWidth / 2;
        const mv = ev => { const dx = ev.clientX - x0, dy = ev.clientY - y0, k = Math.min(1, R / Math.max(1, Math.hypot(dx, dy))); knob.style.transform = `translate(${dx * k}px, ${dy * k}px)`; ring.classList.toggle('hot', Math.hypot(dx, dy) > R * .9); };
        const up = ev => {
          knob.removeEventListener('pointermove', mv); knob.removeEventListener('pointerup', up); ring.classList.remove('drag', 'hot');
          if (Math.hypot(ev.clientX - x0, ev.clientY - y0) > R * .9) unlock(); else knob.style.transform = '';
        };
        knob.addEventListener('pointermove', mv); knob.addEventListener('pointerup', up);
      });
      knob.addEventListener('click', e => { if (e.detail === 0) unlock(); });
    } else {
      el.append(h('div', { class: 'p-lock-bottom' },
        h('button', { class: 'p-lock-act la-left', type: 'button', 'aria-label': era.os === 'i' ? 'Torch' : 'Phone', html: era.os === 'i' ? UI.torch : GLYPH.phone, onclick: e => { e.stopPropagation(); if (era.os === 'i') { $('.p-torch', screen).classList.toggle('on'); e.currentTarget.classList.toggle('on'); } else openApp('phone'); } }),
        h('button', { class: 'p-lock-hint', type: 'button', html: era.id === 'p2023' ? UI.finger : UI.up, onclick: unlock }, h('span', {}, era.os === 'i' ? (era.id === 'i2013' ? 'slide to unlock' : 'Swipe up to open') : 'Swipe up to unlock')),
        h('button', { class: 'p-lock-act la-right', type: 'button', 'aria-label': 'Camera', html: UI.cam, onclick: e => { e.stopPropagation(); openApp('camera'); } })));
      let y0 = null, x0 = null;
      el.addEventListener('pointerdown', e => { if (e.target.closest('button')) return; y0 = e.clientY; x0 = e.clientX; el.style.transition = 'none'; });
      el.addEventListener('pointermove', e => { if (y0 == null) return; if (era.id === 'i2013') el.style.transform = `translateX(${Math.max(0, e.clientX - x0)}px)`; else el.style.transform = `translateY(${Math.min(0, e.clientY - y0)}px)`; });
      const end = e => { if (y0 == null) return; const dy = e.clientY - y0, dx = e.clientX - x0; y0 = null; el.style.transition = ''; el.style.transform = ''; if (dy < -90 || (era.id === 'i2013' && dx > 110)) unlock(); };
      el.addEventListener('pointerup', end); el.addEventListener('pointercancel', end);
    }
    el._t = t; el._d = d;
    return el;
  }
  function unlock() {
    if (!locked) return;
    locked = false; lock.classList.add('gone'); setStatusTone('home');
    home.classList.remove('in'); void home.offsetWidth; home.classList.add('in');
    islandPulse(UI.lock, 'Unlocked');
  }
  function relock() { closeAll(); locked = true; lock.classList.remove('gone'); lock.style.transform = ''; setStatusTone('lock'); }

  /* ---------- home ---------- */
  function appIcon(id, i) {
    const b = h('button', { class: 'p-app-ic', type: 'button', 'data-app': id, style: { '--i': i, '--c': APPS[id].c }, 'aria-label': APPS[id].name },
      h('span', { class: 'ic', html: `<i class="art">${ICON[id]}</i><i class="gl">${GLYPH[id] || ICON[id]}</i>` }), h('span', { class: 'lbl' }, APPS[id].name));
    b.onclick = () => openApp(id, null, b);
    return b;
  }
  function buildHome() {
    const w = h('div', { class: 'p-widget' }, h('div', { class: 'w-analog', html: '<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="46" class="face"/><line class="hh" x1="50" y1="50" x2="50" y2="28"/><line class="mh" x1="50" y1="50" x2="50" y2="16"/><circle cx="50" cy="50" r="3"/></svg>' }), h('div', { class: 'w-time' }), h('div', { class: 'w-date' }));
    const glance = h('button', { class: 'p-glance', type: 'button', onclick: () => openApp('calendar') }, h('b', { class: 'g-date' }), h('span', { class: 'g-wx', html: GLYPH.weather }, '21°'));
    const wx = h('button', { class: 'p-wx', type: 'button', onclick: () => openApp('weather') }, h('span', { class: 'wx-city' }, 'Your city'), h('b', { class: 'wx-temp' }, '21°'), h('span', { class: 'wx-ic', html: GLYPH.weather }), h('span', { class: 'wx-desc' }, 'Sunny'), h('span', { class: 'wx-hl' }, 'H:24° L:15°'));
    const calw = h('button', { class: 'p-calw', type: 'button', onclick: () => openApp('calendar') }, h('span', { class: 'cw-day' }), h('b', { class: 'cw-num' }), h('span', { class: 'cw-ev' }, 'No events today'));
    const search = h('button', { class: 'p-search', type: 'button', onclick: () => openApp('browser'), html: `<span class="ps-g">${UI.search}</span><span class="ps-txt">${era.os === 'i' ? 'Search' : 'Search the web'}</span><span class="ps-mic">${UI.mic}</span>` });
    const used = new Set([...pc.grid, ...pc.dock]);
    const per = era.id === 'i2007' ? 16 : era.id === 'i2013' ? 20 : 24;
    const rest = era.os === 'i' ? APP_ORDER.filter(id => !used.has(id)) : [];
    const pages = [pc.grid, ...(rest.length ? [rest] : [])];
    let n = 0;
    const pagesEl = h('div', { class: 'p-pages' }, pages.map(list => h('div', { class: 'p-grid' }, list.slice(0, per).map(id => appIcon(id, n++)))));
    /* iOS: a third page of big widgets, made from ErrorOS's own data */
    if (era.os === 'i') pagesEl.append(buildWidgetPage());
    const dots = h('div', { class: 'p-dots' }, [...pagesEl.children].map((_, i) => h('i', { class: i ? '' : 'on' })));
    const syncDots = () => { const i = Math.round(pagesEl.scrollLeft / Math.max(1, pagesEl.clientWidth)); [...dots.children].forEach((d, j) => d.classList.toggle('on', i === j)); };
    let pagingT = 0;
    pagesEl.addEventListener('scroll', () => { syncDots(); const hm = pagesEl.parentElement; if (!hm) return; hm.classList.add('paging'); clearTimeout(pagingT); pagingT = setTimeout(() => hm.classList.remove('paging'), 900); }, { passive: true });
    dots.addEventListener('click', e => { const i = [...dots.children].indexOf(e.target); if (i >= 0) pagesEl._go ? pagesEl._go(i) : pagesEl.scrollTo({ left: i * pagesEl.clientWidth, behavior: 'smooth' }); });
    pageDrag(pagesEl);
    const dock = h('div', { class: 'p-dock' }, pc.dock.map(id => id === '@drawer'
      ? h('button', { class: 'p-app-ic p-drawer-btn', type: 'button', 'aria-label': 'All apps', onclick: () => toggleDrawer(true) }, h('span', { class: 'ic', html: UI.apps }), h('span', { class: 'lbl' }, 'Apps'))
      : appIcon(id, n++)));
    const el = h('div', { class: 'p-home' }, w, glance, h('div', { class: 'p-widgets' }, wx, calw), search, pagesEl, dots, dock);
    el._w = w;
    return el;
  }
  /* ---------- home page 3: big widgets (weather, activity rings, calendar, battery) ---------- */
  function buildWidgetPage() {
    const tap = id => e => openApp(id, null, e.currentTarget);
    const wx = h('button', { class: 'wg wg-wx', type: 'button', 'aria-label': 'Weather', onclick: tap('weather') },
      h('span', { class: 'wg-city' }), h('b', { class: 'wg-temp' }, '21°'), h('span', { class: 'wg-sky', html: UI.sun }),
      h('span', { class: 'wg-cond' }, 'Sunny'), h('span', { class: 'wg-hl' }, 'H:24° L:15°'), h('span', { class: 'wg-hours' }));
    const ring = (r, c, cls) => `<circle cx="50" cy="50" r="${r}" stroke="${c}" opacity=".26"/><circle class="${cls}" cx="50" cy="50" r="${r}" stroke="${c}" pathLength="100" stroke-dasharray="0 100" transform="rotate(-90 50 50)"/>`;
    const act = h('button', { class: 'wg wg-act', type: 'button', 'aria-label': 'Activity', onclick: tap('clock') },
      h('span', { class: 'wg-rings', html: `<svg viewBox="0 0 100 100" fill="none" stroke-width="11" stroke-linecap="round">${ring(42, '#fa114f', 'r1')}${ring(29, '#a6ff00', 'r2')}${ring(16, '#00d7ff', 'r3')}</svg>` }),
      h('span', { class: 'wg-stats' }, h('b', { class: 's1' }), h('b', { class: 's2' }), h('b', { class: 's3' })));
    const cal = h('button', { class: 'wg wg-cal', type: 'button', 'aria-label': 'Calendar', onclick: tap('calendar') },
      h('span', { class: 'wg-wd' }), h('b', { class: 'wg-day' }), h('span', { class: 'wg-evs' }));
    const bat = h('button', { class: 'wg wg-bat', type: 'button', 'aria-label': 'Batteries', onclick: tap('settings') },
      h('span', { class: 'wg-bring', html: `<svg viewBox="0 0 100 100" fill="none" stroke-width="9" stroke-linecap="round"><circle cx="50" cy="50" r="42" stroke="currentColor" opacity=".18"/><circle class="bl" cx="50" cy="50" r="42" stroke="#30d158" pathLength="100" stroke-dasharray="86 100" transform="rotate(-90 50 50)"/></svg>` }, h('i', { html: GLYPH.phone || '' })),
      h('span', { class: 'wg-btxt' }, h('small', {}, 'This phone'), h('b', { class: 'wg-bpct' }, '86%'), h('span', { class: 'wg-bbar' }, h('i'))));
    return h('div', { class: 'p-wpage', role: 'group', 'aria-label': 'Widgets' }, wx, act, cal, bat);
  }
  function refreshWidgets() {
    const pg = home && $('.p-wpage', home); if (!pg) return;
    const d = new Date(), hr = d.getHours(), mins = hr * 60 + d.getMinutes();
    const place = store.get('apps.wxPlace', null);
    let city = place && place.name;
    if (!city) { try { city = Intl.DateTimeFormat().resolvedOptions().timeZone.split('/').pop().replace(/_/g, ' '); } catch { city = 'Your city'; } }
    $('.wg-city', pg).textContent = city;
    const tAt = x => Math.round(19.5 + 4.5 * Math.sin((x - 9) / 24 * Math.PI * 2));
    $('.wg-temp', pg).textContent = tAt(hr) + '°';
    $('.wg-hours', pg).replaceChildren(...[1, 2, 3, 4, 5].map(k => { const x = (hr + k) % 24, night = x < 6 || x > 20;
      return h('span', {}, h('small', {}, pad(x)), h('i', { html: night ? GLYPH.weather : UI.sun }), h('b', {}, tAt(x) + '°')); }));
    $('.wg-cond', pg).textContent = hr < 6 || hr > 20 ? 'Clear' : 'Sunny';
    const g1 = $('.p-pages > .p-grid', home);
    if (g1) { const cs = getComputedStyle(g1); pg.style.paddingTop = Math.max(8, parseFloat(cs.paddingTop) || 0) + 'px'; const px = Math.max(16, Math.min(28, parseFloat(cs.paddingLeft) || 0)) + 'px'; pg.style.paddingLeft = pg.style.paddingRight = px; }
    const f = Math.min(1, mins / 1260);
    const move = Math.round(520 * f * 1.08), ex = Math.round(30 * f * .9), st = Math.min(12, Math.round(hr * .62));
    $('.r1', pg).setAttribute('stroke-dasharray', `${Math.min(99.9, move / 500 * 100).toFixed(1)} 100`);
    $('.r2', pg).setAttribute('stroke-dasharray', `${Math.min(99.9, ex / 30 * 100).toFixed(1)} 100`);
    $('.r3', pg).setAttribute('stroke-dasharray', `${Math.min(99.9, st / 12 * 100).toFixed(1)} 100`);
    $('.s1', pg).textContent = `${move}/500`; $('.s2', pg).textContent = `${ex}/30`; $('.s3', pg).textContent = `${st}/12`;
    $('.wg-wd', pg).textContent = d.toLocaleDateString(undefined, { weekday: 'long' }).toUpperCase();
    $('.wg-day', pg).textContent = d.getDate();
    const ymd = x => `${x.getFullYear()}-${pad(x.getMonth() + 1)}-${pad(x.getDate())}`, today = ymd(d);
    const evs = (store.get('apps.events', null) || []).filter(e => e && e.date >= today).sort((a, b) => (a.date + (a.time || '')).localeCompare(b.date + (b.time || ''))).slice(0, 2);
    const when = e => { if (e.date === today) return e.time || 'Today'; const x = new Date(e.date + 'T12:00'); return x.toLocaleDateString(undefined, { weekday: 'short' }) + (e.time ? ' ' + e.time : ''); };
    $('.wg-evs', pg).replaceChildren(...(evs.length ? evs.map(e => h('span', { class: 'wg-ev' }, h('b', {}, e.title), h('small', {}, when(e)))) : [h('span', { class: 'wg-none' }, 'No more events today')]));
  }
  function setWidgetBattery(l) {
    const pg = home && $('.p-wpage', home); if (!pg) return;
    const pct = Math.round(l * 100);
    $('.bl', pg).setAttribute('stroke-dasharray', `${Math.max(1, pct)} 100`);
    $('.bl', pg).setAttribute('stroke', pct <= 20 ? '#ff453a' : '#30d158');
    $('.wg-bpct', pg).textContent = pct + '%';
    $('.wg-bbar i', pg).style.width = pct + '%';
  }

  /* ---------- home pages: drag with a mouse or pen, 1:1, with momentum and rubber-banding at the ends.
     Touch keeps the browser's own scroll-snap paging. A drag never opens an app. ---------- */
  function pageDrag(el) {
    let g = null, raf = 0, eat = false;
    const W = () => el.clientWidth || 1, N = () => Math.max(1, Math.round(el.scrollWidth / W()));
    const band = x => (1 - 1 / (x * .55 / W() + 1)) * W();
    const stop = () => { cancelAnimationFrame(raf); raf = 0; };
    const settle = () => { el.style.scrollSnapType = ''; el.style.scrollBehavior = ''; el.style.translate = ''; };
    const go = (i, v = 0) => {
      stop();
      const to = Math.max(0, Math.min(N() - 1, i)) * W(), from = el.scrollLeft, rb0 = parseFloat(el.style.translate) || 0;
      if (reduced()) { el.style.scrollSnapType = 'none'; el.scrollLeft = to; settle(); return; }
      el.style.scrollSnapType = 'none'; el.style.scrollBehavior = 'auto';
      const dist = Math.abs(to - from) + Math.abs(rb0), dur = Math.max(260, Math.min(560, 300 + dist / W() * 260 - Math.abs(v) * 60)), t0 = performance.now();
      const step = now => {
        const p = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - p, 3.2);
        el.scrollLeft = from + (to - from) * e;
        el.style.translate = rb0 ? `${(rb0 * (1 - e)).toFixed(1)}px 0` : '';
        if (p < 1) raf = requestAnimationFrame(step); else { raf = 0; el.scrollLeft = to; settle(); }
      };
      raf = requestAnimationFrame(step);
    };
    el._go = go;
    el.addEventListener('pointerdown', e => {
      eat = false;
      if (e.pointerType === 'touch' || e.button !== 0 || e.target.closest('input, textarea, select')) return;
      g = { id: e.pointerId, x0: e.clientX, y0: e.clientY, s0: el.scrollLeft, drag: false, pts: [[performance.now(), e.clientX]] };
    });
    el.addEventListener('pointermove', e => {
      if (!g || e.pointerId !== g.id) return;
      const dx = e.clientX - g.x0, dy = e.clientY - g.y0;
      if (!g.drag) {
        if (Math.abs(dx) < 8 || Math.abs(dx) < Math.abs(dy) * 1.2) { if (Math.abs(dy) > 12) g = null; return; }
        g.drag = true; eat = true; stop();
        g.s0 = el.scrollLeft - (parseFloat(el.style.translate) || 0);
        g.x0 = e.clientX; el.classList.add('dragging');
        el.style.scrollSnapType = 'none'; el.style.scrollBehavior = 'auto';
        try { el.setPointerCapture(g.id); } catch { /* the pointer is gone */ }
      }
      const k = screen.offsetWidth / (screen.getBoundingClientRect().width || 1);
      const want = g.s0 - (e.clientX - g.x0) * k, max = (N() - 1) * W();
      if (want < 0) { el.scrollLeft = 0; el.style.translate = `${band(-want).toFixed(1)}px 0`; }
      else if (want > max) { el.scrollLeft = max; el.style.translate = `${(-band(want - max)).toFixed(1)}px 0`; }
      else { el.scrollLeft = want; el.style.translate = ''; }
      g.pts.push([performance.now(), e.clientX]); if (g.pts.length > 8) g.pts.shift();
    });
    const end = e => {
      if (!g || e.pointerId !== g.id) return;
      const s = g; g = null;
      if (!s.drag) return;
      el.classList.remove('dragging');
      const now = performance.now(), last = s.pts[s.pts.length - 1], recent = s.pts.filter(p => now - p[0] < 120), a = recent.length > 1 ? recent[0] : s.pts[Math.max(0, s.pts.length - 2)];
      const v = now - last[0] > 120 ? 0 : (last[1] - a[1]) / Math.max(16, last[0] - a[0]); // px per ms; > 0 = moving right
      const k = screen.offsetWidth / (screen.getBoundingClientRect().width || 1);
      const cur = Math.round(s.s0 / W()), moved = s.s0 - (e.clientX - s.x0) * k, off = moved - cur * W();
      let to = Math.round((moved - v * 260 * k) / W());
      if (to === cur && Math.abs(off) > W() * .35) to = cur + Math.sign(off); // past a third of a page: go on
      to = Math.max(cur - 1, Math.min(cur + 1, to));
      go(to, v);
    };
    el.addEventListener('pointerup', end); el.addEventListener('pointercancel', end);
    el.addEventListener('lostpointercapture', end);
    /* the click that ends a drag must not open the app under the pointer */
    el.addEventListener('click', e => { if (eat) { e.stopPropagation(); e.preventDefault(); eat = false; } }, true);
    el.addEventListener('dragstart', e => e.preventDefault());
  }
  function buildDrawer() {
    const q = h('input', { class: 'dr-search', type: 'search', placeholder: 'Search apps', 'aria-label': 'Search apps' });
    const grid = h('div', { class: 'dr-grid' });
    const fill = () => grid.replaceChildren(...sortedApps().filter(id => APPS[id].name.toLowerCase().includes(q.value.toLowerCase())).map((id, i) => appIcon(id, i)));
    q.oninput = fill; fill();
    const el = h('div', { class: 'p-drawer', role: 'dialog', 'aria-label': 'All apps' }, h('div', { class: 'dr-tabs' }, h('b', {}, 'APPS'), h('span', {}, 'WIDGETS')), q, grid, h('button', { class: 'dr-close', type: 'button', 'aria-label': 'Close all apps', html: UI.apps, onclick: () => toggleDrawer(false) }));
    let y0 = null;
    el.addEventListener('pointerdown', e => { if (grid.scrollTop > 0 || e.target.closest('input')) return; y0 = e.clientY; });
    el.addEventListener('pointerup', e => { if (y0 != null && e.clientY - y0 > 80) toggleDrawer(false); y0 = null; });
    return el;
  }
  function toggleDrawer(on) { if (!drawer) return; drawer.classList.toggle('open', on); if (!on) $('.dr-search', drawer).value = ''; setStatusTone(on ? 'drawer' : 'home'); }

  /* ---------- nav ---------- */
  function buildNav() {
    const n = h('div', { class: 'p-nav' });
    if (era.nav === 'three') {
      const icons = era.id === 'p2014' ? [UI.tri, UI.home, UI.sq] : [UI.back, UI.home, UI.recents];
      n.append(h('button', { type: 'button', 'aria-label': 'Back', html: icons[0], onclick: back }), h('button', { type: 'button', 'aria-label': 'Home', html: icons[1], onclick: homeKey }), h('button', { type: 'button', 'aria-label': 'Recent apps', html: icons[2], onclick: toggleRecents }));
    } else if (era.nav === 'hw') {
      n.append(h('button', { type: 'button', 'aria-label': 'Back', html: UI.back, onclick: back }), h('button', { type: 'button', 'aria-label': 'Home', html: UI.home, onclick: homeKey }), h('button', { type: 'button', 'aria-label': 'Recent apps', html: UI.recents, onclick: toggleRecents }));
    } else if (era.nav === 'indicator') {
      /* the home indicator: swipe up (handled by homeSwipe), hold for recent apps, Enter/Space for Home */
      const pill = h('button', { class: 'pill', type: 'button', 'aria-label': 'Home (swipe up to go home, hold for recent apps)' });
      pill.addEventListener('pointerdown', e => homeSwipe(e, true));
      pill.addEventListener('click', e => { if (e.detail === 0) homeKey(); });
      n.addEventListener('pointerdown', e => { if (e.target === n && appview) homeSwipe(e, false); });
      n.append(pill);
    } else if (era.nav === 'pill') {
      const pill = h('button', { class: 'pill', type: 'button', 'aria-label': 'Home (hold for recent apps)' });
      let t, held, y0;
      pill.addEventListener('pointerdown', e => { held = false; y0 = e.clientY; t = setTimeout(() => { held = true; toggleRecents(); }, 420); });
      pill.addEventListener('pointerup', e => { clearTimeout(t); if (held) return; if (y0 - e.clientY > 30 && appview) { toggleRecents(); return; } homeKey(); });
      n.append(pill);
    }
    return n;
  }

  /* ---------- shades ---------- */
  function pNotif(n, onLock) {
    const c = h('button', { class: 'p-notif', type: 'button', html: `<span class="pn-ic">${ICON[n.app]}</span>` },
      h('span', { class: 'pn-body' }, h('span', { class: 'pn-head' }, h('small', { class: 'pn-app' }, APPS[n.app].name), h('small', { class: 'pn-when' }, 'now')), h('b', {}, n.title), h('span', { class: 'pn-text' }, n.text)));
    c.onclick = () => { if (onLock && locked) unlock(); openApp(n.app); };
    return c;
  }
  const TILES = [['wifi', 'Wi-Fi', true], ['bt', 'Bluetooth', true], ['torch', 'Flashlight', false], ['moon', 'Do Not Disturb', false], ['plane', 'Airplane mode', false], ['sun', 'Auto-rotate', true], ['saver', 'Battery Saver', false], ['loc', 'Location', true]];
  function tileBtn([k, label, on], cls) {
    const b = h('button', { class: cls + (on ? ' on' : ''), type: 'button', 'data-k': k, 'aria-pressed': on, html: `<span class="t-ic">${UI[k]}</span>` }, h('span', { class: 't-label' }, label), h('small', { class: 't-state' }, on ? 'On' : 'Off'));
    b.onclick = () => {
      const v = b.classList.toggle('on'); b.setAttribute('aria-pressed', v); $('.t-state', b).textContent = v ? 'On' : 'Off';
      $$(`[data-k="${k}"]`, screen).forEach(o => { if (o !== b) { o.classList.toggle('on', v); } });
      if (k === 'torch') $('.p-torch', screen).classList.toggle('on', v);
      if (k === 'plane') { stage.classList.toggle('plane', v); islandPulse(UI.plane, v ? 'Airplane mode on' : 'Airplane mode off'); }
      if (k === 'wifi') stage.classList.toggle('wifi-off', !v);
    };
    return b;
  }
  const brightInput = cls => h('input', { class: cls, type: 'range', min: 20, max: 100, value: store.get('pbright', 100), 'aria-label': 'Brightness', oninput: e => { store.set('pbright', +e.target.value); $('.p-dim', screen).style.opacity = ((100 - e.target.value) / 100 * .8).toFixed(2); } });
  function buildShade() {
    const el = h('div', { class: 'p-shade', role: 'dialog', 'aria-label': 'Notifications and quick settings' },
      h('div', { class: 'qs-head' }, h('b', { class: 'qs-time' }), h('span', { class: 'qs-date' }), h('button', { class: 'qs-gear', type: 'button', 'aria-label': 'Settings', html: UI.gear, onclick: () => openApp('settings') })),
      h('div', { class: 'qs-tiles' }, TILES.map(t => tileBtn(t, 'qtile'))),
      h('label', { class: 'qs-bright', html: `<span class="t-ic">${UI.sun}</span>` }, brightInput('qs-range')),
      h('div', { class: 'p-notifs' }, h('div', { class: 'pn-title' }, 'Notifications'), NOTIFS.map(n => pNotif(n)), h('button', { class: 'pn-clear', type: 'button', onclick: e => { $$('.p-notif', el).forEach(n => n.remove()); e.currentTarget.textContent = 'No notifications'; } }, 'Clear all')),
      h('div', { class: 'shade-handle' }));
    swipeClose(el, () => toggleShade(false));
    return el;
  }
  function buildNC() {
    const el = h('div', { class: 'p-nc', role: 'dialog', 'aria-label': 'Notification Centre' },
      h('div', { class: 'nc-time' }), h('div', { class: 'nc-date' }),
      h('div', { class: 'p-notifs' }, h('div', { class: 'pn-title' }, 'Notification Centre'), NOTIFS.map(n => pNotif(n))),
      h('div', { class: 'shade-handle' }));
    swipeClose(el, () => toggleShade(false));
    return el;
  }
  function buildCC() {
    const conn = h('div', { class: 'cc-mod cc-conn' }, tileBtn(['plane', 'Airplane Mode', false], 'cc-round'), tileBtn(['cell', 'Mobile Data', true], 'cc-round'), tileBtn(['wifi', 'Wi-Fi', true], 'cc-round'), tileBtn(['bt', 'Bluetooth', true], 'cc-round'));
    let playing = false;
    const playBtn = h('button', { type: 'button', class: 'cc-play', 'aria-label': 'Play', html: UI.play });
    playBtn.onclick = () => { playing = !playing; playBtn.innerHTML = playing ? UI.pause : UI.play; $('.cc-song', el).textContent = playing ? 'ErrorOS Radio' : 'Not Playing'; };
    const media = h('div', { class: 'cc-mod cc-media' }, h('span', { class: 'cc-song' }, 'Not Playing'), h('span', { class: 'cc-ctrls' }, h('button', { type: 'button', 'aria-label': 'Previous', html: UI.prev }), playBtn, h('button', { type: 'button', 'aria-label': 'Next', html: UI.next })));
    const vSlider = (cls, icon, label, inp) => h('label', { class: 'cc-mod cc-slider ' + cls, html: `<span class="t-ic">${icon}</span>` }, inp || h('input', { type: 'range', min: 0, max: 100, value: 60, 'aria-label': label }));
    const el = h('div', { class: 'p-cc', role: 'dialog', 'aria-label': 'Control Centre' },
      h('div', { class: 'cc-grid' },
        conn, media,
        h('div', { class: 'cc-mod cc-small cc-rot' }, tileBtn(['rotlock', 'Orientation Lock', false], 'cc-sq')),
        h('div', { class: 'cc-mod cc-small cc-mirror' }, tileBtn(['share', 'Screen Mirroring', false], 'cc-sq')),
        h('div', { class: 'cc-mod cc-focus' }, tileBtn(['moon', 'Focus', false], 'cc-wide')),
        vSlider('cc-bright', UI.sun, 'Brightness', brightInput('')),
        vSlider('cc-vol', UI.vol, 'Volume'),
        h('div', { class: 'cc-mod cc-small' }, tileBtn(['torch', 'Torch', false], 'cc-sq')),
        h('div', { class: 'cc-mod cc-small' }, h('button', { class: 'cc-sq', type: 'button', 'aria-label': 'Timer', html: `<span class="t-ic">${UI.timer}</span>`, onclick: () => openApp('clock') })),
        h('div', { class: 'cc-mod cc-small' }, h('button', { class: 'cc-sq', type: 'button', 'aria-label': 'Calculator', html: `<span class="t-ic">${UI.calc}</span>`, onclick: () => openApp('calc') })),
        h('div', { class: 'cc-mod cc-small' }, h('button', { class: 'cc-sq', type: 'button', 'aria-label': 'Camera', html: `<span class="t-ic">${UI.cam}</span>`, onclick: () => openApp('camera') }))),
      h('div', { class: 'shade-handle' }));
    swipeClose(el, () => toggleCC(false), true);
    return el;
  }
  function swipeClose(el, fn, either) {
    let y0 = null;
    el.addEventListener('pointerdown', e => { if (e.target.closest('button, input')) return; y0 = e.clientY; });
    el.addEventListener('pointerup', e => { if (y0 == null) return; const dy = e.clientY - y0; y0 = null; if (dy < -40 || (either && dy > 40)) fn(); else if (Math.abs(dy) < 6 && e.target === el) fn(); });
  }
  function toggleShade(show) {
    if (era.id === 'i2007') return;
    const on = show ?? !shade.classList.contains('open');
    if (on) toggleCC(false);
    shade.classList.toggle('open', on);
    wall.classList.toggle('blur', on && era.os === 'i');
    stage.classList.toggle('shade-open', on);
    if (on) tick();
  }
  function toggleCC(show) {
    if (!cc) return toggleShade(show);
    const on = show ?? !cc.classList.contains('open');
    if (on) { shade.classList.remove('open'); }
    cc.classList.toggle('open', on);
    wall.classList.toggle('blur', on);
    stage.classList.toggle('cc-open', on);
  }

  /* ---------- apps ---------- */
  function openApp(id, arg, fromEl) {
    window.ErrorOSSfx && (ErrorOSSfx.play('open'), ErrorOSSfx.haptic('light'));
    if (locked) unlock();
    if (recentsEl) closeRecents();
    toggleShade(false); toggleCC(false); toggleDrawer(false);
    if (appview) appview.remove();
    const app = APPS[id];
    noteRecent(id);
    const title = h('span', { class: 'ab-title' }, app.name);
    const body = h('div', { class: 'p-appbody' });
    const backBtn = h('button', { class: 'ab-back', type: 'button', 'aria-label': 'Back', html: UI.back, onclick: back });
    const bar = h('header', { class: 'p-appbar' }, backBtn, h('span', { class: 'ab-ic', html: ICON[id] }), title, h('button', { class: 'ab-more', type: 'button', 'aria-label': 'More options', html: UI.dots, onclick: e => { const r = e.currentTarget.getBoundingClientRect(); Menu.open([{ label: 'Settings', act: () => openApp('settings') }, { label: 'Help', act: () => openApp('about') }, { label: 'Close app', act: back }], r.left - 140, r.bottom, { cls: 'phone-menu' }); } }));
    if (era.os === 'i') { backBtn.innerHTML = '<span class="chev">‹</span><span class="ab-back-txt">Home</span>'; backBtn.classList.add('ios-back'); }
    appview = h('section', { class: 'p-appview', role: 'dialog', 'data-app': id, 'aria-label': app.name, style: { '--bar': appBar(id), '--c': app.c } }, bar, body);
    appview._id = id; appview._from = fromEl || null;
    if (fromEl && !reduced()) {
      const r = fromEl.getBoundingClientRect(), s = screen.getBoundingClientRect();
      appview.style.setProperty('--ox', ((r.left + r.width / 2 - s.left) / s.width * 100) + '%');
      appview.style.setProperty('--oy', ((r.top + r.height / 2 - s.top) / s.height * 100) + '%');
    }
    /* measure the tapped icon before anything moves: the app card will grow out of exactly that rectangle */
    const box = fromEl && zoomy() && !reduced() ? iconBox(fromEl) : null;
    appview.classList.add('opening');
    if (box) { appview.classList.add('zoomfx'); zooming(true); }
    screen.insertBefore(appview, lock);
    open = [id, ...open.filter(x => x !== id)].slice(0, 8);
    setStatusTone('app');
    islandPulse(ICON[id], app.name, true);
    app.render(body, { arg, setTitle: t => { title.textContent = t.replace(/ - \w+$/, ''); }, close: back, open: (i, a) => openApp(i, a), toast, phone: true });
    document.dispatchEvent(new CustomEvent('deskera:phone-app', { detail: { app: id, el: appview, body, era } }));
    if (box) zoomOpen(appview, box);
    else { const v = appview; setTimeout(() => v.classList.remove('opening'), 450); }
  }
  function appBar(id) {
    if (era.id === 'p2014') return APPS[id].c;
    return era.bar;
  }
  function closeApp() {
    if (!appview) return;
    const v = appview; appview = null; window.ErrorOSSfx && ErrorOSSfx.play('close');
    if (reduced()) { v.remove(); dropHomeHold(); }
    else if (zoomy()) { v.classList.add('closing'); zoomClose(v); }
    else { v.classList.add('closing'); setTimeout(() => v.remove(), 300); }
    setStatusTone('home');
  }

  /* ---------- the iPhone-style app zoom ----------
     Open: the app card starts exactly on the tapped icon (same size, same corner radius) and springs out to
     full screen, with the icon art on top for the first ~40%; the home screen zooms up and fades, the wallpaper
     zooms a little. Close: the card shrinks back into its icon (looked up again at close time) or, when that
     icon is not on screen, to the centre-bottom while fading. Transform and opacity only (Web Animations). */
  const zoomy = () => era.os === 'i' || era.id === 'p2023' || !!era.zoom;
  const zoomHome = () => era.id !== 'i2007'; // 2007 flies its icons out instead (eras/i2007.css)
  const homeScale = () => era.id === 'p2023' || era.zoom ? .94 : 1.1;
  /* the wallpaper zoom: skipped under the live-glass eras' blurred dock and widgets (every frame would re-blur them), kept in Smooth mode */
  const zoomWall = () => lite() || !(era.id === 'i2025' || era.id === 'i2027');
  const SPRING = (() => {
    try { if (!CSS.supports('animation-timing-function', 'linear(0, 1)')) return null; } catch { return null; }
    const z = .82, w = 7.6, wd = w * Math.sqrt(1 - z * z), pts = [];
    for (let i = 0; i <= 40; i++) { const t = i / 40; pts.push(i === 40 ? '1' : (1 - Math.exp(-z * w * t) * (Math.cos(wd * t) + z * w / wd * Math.sin(wd * t))).toFixed(4)); }
    return `linear(${pts.join(', ')})`;
  })();
  const EASE = SPRING || 'cubic-bezier(.2,.9,.25,1)';
  const OPEN_MS = 500, CLOSE_MS = 470;
  const toLocal = () => { const s = screen.getBoundingClientRect(), k = screen.offsetWidth / (s.width || 1); return (x, y) => [(x - s.left) * k, (y - s.top) * k]; };
  const radiusOf = (el, w) => { const v = getComputedStyle(el).borderTopLeftRadius, n = parseFloat(v) || 0; return /%/.test(v) ? n / 100 * w : n; };
  /* the icon's rectangle in screen pixels, at rest (undoes a transform on the button, e.g. the 2007 fly-out) */
  function iconBox(btn) {
    if (!btn || !btn.isConnected) return null;
    const ic = btn.matches('.wg') ? btn : $('.ic', btn) || btn, w = ic.offsetWidth, hh = ic.offsetHeight;
    if (!w || !hh || getComputedStyle(btn).visibility === 'hidden') return null;
    const L = toLocal(), r = ic.getBoundingClientRect();
    let [cx, cy] = L(r.left + r.width / 2, r.top + r.height / 2);
    const cs = getComputedStyle(btn);
    if (cs.transform && cs.transform !== 'none') {
      const m = new DOMMatrix(cs.transform);
      if (m.a > .01 && m.d > .01) {
        const b = btn.getBoundingClientRect(), [bl, bt] = L(b.left, b.top), [ox, oy] = cs.transformOrigin.split(' ').map(parseFloat);
        cx = bl - ox + m.a * ox - m.e + (cx - bl) / m.a; cy = bt - oy + m.d * oy - m.f + (cy - bt) / m.d;
      }
    }
    return { cx, cy, w, h: hh, rad: radiusOf(ic, w) || Math.round(w * .225), ic };
  }
  /* where an app's icon is right now, if it is on the visible home page or in the dock */
  function findIcon(v) {
    const W = screen.offsetWidth, H = screen.offsetHeight;
    const ok = b => b && b.cx > 0 && b.cx < W && b.cy > 0 && b.cy < H;
    const from = v._from && v._from.isConnected && home.contains(v._from) ? iconBox(v._from) : null;
    if (ok(from)) return from;
    for (const btn of $$(`.p-app-ic[data-app="${v._id}"]`, home)) { const b = iconBox(btn); if (ok(b)) return b; }
    return null;
  }
  /* a copy of the icon art that rides on top of the card */
  function ghostOf(box) {
    const g = box.ic.cloneNode(true);
    const P = ['display', 'width', 'height', 'color', 'opacity', 'position', 'top', 'left', 'right', 'bottom', 'padding', 'background-color', 'background-image', 'background-size', 'background-position', 'background-repeat',
      'border-radius', 'border', 'box-shadow', 'overflow', 'clip-path', 'transform', 'place-items', 'align-items', 'justify-content', 'font', 'text-align', 'line-height', 'gap', 'flex-direction', 'object-fit'];
    const src = [box.ic, ...box.ic.querySelectorAll('*')], dst = [g, ...g.querySelectorAll('*')];
    src.forEach((el, i) => { if (el instanceof SVGElement && el.tagName.toLowerCase() !== 'svg') return; const cs = getComputedStyle(el), d = dst[i]; P.forEach(k => d.style.setProperty(k, cs.getPropertyValue(k))); });
    g.removeAttribute('onclick'); g.setAttribute('aria-hidden', 'true'); g.classList.add('p-zoomicon');
    Object.assign(g.style, { position: 'absolute', left: (box.cx - box.w / 2) + 'px', top: (box.cy - box.h / 2) + 'px', width: box.w + 'px', height: box.h + 'px',
      margin: '0', transform: 'none', transformOrigin: '50% 50%', zIndex: 31, pointerEvents: 'none', boxSizing: 'border-box' });
    if (box.ic.matches('.wg')) g.style.padding = getComputedStyle(box.ic).padding;
    return g;
  }
  const cardOf = v => ({ w: v.offsetWidth, h: v.offsetHeight, x: v.offsetLeft + v.offsetWidth / 2, y: v.offsetTop + v.offsetHeight / 2 });
  const stateAt = (c, box) => ({ sx: box.w / c.w, sy: box.h / c.h, tx: box.cx - c.x, ty: box.cy - c.y, rad: box.rad });
  const lerp = (a, b, p) => a + (b - a) * p;
  const OFFS = [0, .06, .14, .25, .4, .58, .78, 1];
  function cardFrames(a, b) {
    return OFFS.map(p => { const sx = lerp(a.sx, b.sx, p), sy = lerp(a.sy, b.sy, p), r = Math.max(0, lerp(a.rad, b.rad, p));
      return { offset: p, transform: `translate(${lerp(a.tx, b.tx, p).toFixed(2)}px, ${lerp(a.ty, b.ty, p).toFixed(2)}px) scale(${sx.toFixed(4)}, ${sy.toFixed(4)})`, borderRadius: `${(r / sx).toFixed(2)}px / ${(r / sy).toFixed(2)}px` }; });
  }
  function ghostFrames(c, a, b, box) {
    return OFFS.map(p => { const sx = lerp(a.sx, b.sx, p), sy = lerp(a.sy, b.sy, p), s = Math.min(sx * c.w, sy * c.h) / box.w;
      return { offset: p, transform: `translate(${(c.x + lerp(a.tx, b.tx, p) - box.cx).toFixed(2)}px, ${(c.y + lerp(a.ty, b.ty, p) - box.cy).toFixed(2)}px) scale(${s.toFixed(4)})` }; });
  }
  /* the home screen and wallpaper behind the card. p = 0: home at rest; p = 1: zoomed away behind an app */
  const homeFrame = p => ({ transform: `scale(${(1 + (homeScale() - 1) * p).toFixed(4)})`, opacity: +(1 - p).toFixed(3) });
  const wallFrame = p => ({ scale: (1 + .06 * p).toFixed(4) });
  let homeAnims = [], homeAB = [0, 1], homeHold = null, zoomT = 0;
  /* where the home screen is right now (0..1), even halfway through an animation */
  function homeNow() {
    if (homeHold) return homeHold.p;
    const a = homeAnims[0];
    if (a && a.playState === 'running') { const pr = a.effect.getComputedTiming().progress; if (pr != null) return homeAB[0] + (homeAB[1] - homeAB[0]) * pr; }
    return 1;
  }
  function zooming(on) { clearTimeout(zoomT); stage.classList.toggle('zooming', on); }
  function homeTo(a, b, ms, easing) {
    homeAnims.forEach(x => x.cancel());
    homeAnims = []; homeAB = [a, b];
    if (zoomHome()) homeAnims.push(home.animate([homeFrame(a), homeFrame(b)], { duration: ms, easing }));
    if (zoomWall()) homeAnims.push(wall.animate([wallFrame(a), wallFrame(b)], { duration: ms, easing }));
    return homeAnims;
  }
  /* a paused version for the finger to scrub */
  function holdHome(p) {
    if (!homeHold) {
      homeAnims.forEach(x => x.cancel()); homeAnims = [];
      const list = [];
      if (zoomHome()) list.push(home.animate([homeFrame(0), homeFrame(1)], { duration: 1000, fill: 'both' }));
      if (zoomWall()) list.push(wall.animate([wallFrame(0), wallFrame(1)], { duration: 1000, fill: 'both' }));
      list.forEach(x => x.pause());
      homeHold = { list, p: 1 };
    }
    homeHold.p = Math.max(0, Math.min(1, p));
    homeHold.list.forEach(x => { x.currentTime = homeHold.p * 1000; });
  }
  function dropHomeHold() { if (homeHold) { homeHold.list.forEach(x => x.cancel()); homeHold = null; } }
  function zoomOpen(v, box) {
    zooming(true);
    const c = cardOf(v), a = stateAt(c, box), b = { sx: 1, sy: 1, tx: 0, ty: 0, rad: radiusOf(screen, c.w) };
    const g = ghostOf(box);
    v.after(g); v._ghost = g;
    const card = v.animate(cardFrames(a, b), { duration: OPEN_MS, easing: EASE, fill: 'backwards' });
    g.animate(ghostFrames(c, a, b, box), { duration: OPEN_MS, easing: EASE, fill: 'both' });
    g.animate([{ opacity: 1 }, { opacity: 1, offset: .3 }, { opacity: 0 }], { duration: OPEN_MS * .4, easing: 'linear', fill: 'forwards' });
    dropHomeHold(); homeTo(0, 1, OPEN_MS, EASE);
    const gen = v._zgen = (v._zgen || 0) + 1;
    const done = () => { g.remove(); if (v._ghost === g) v._ghost = null; if (v._zgen !== gen) return; if (!v.classList.contains('closing')) { v.classList.add('zoomed'); v.classList.remove('zoomfx', 'opening'); } if (!homeHold) zoomT = setTimeout(() => zooming(false), 30); };
    card.onfinish = done; card.oncancel = () => g.remove();
  }
  function zoomClose(v, vel = 0) {
    const cs = getComputedStyle(v), c = cardOf(v);
    const m = new DOMMatrix(cs.transform && cs.transform !== 'none' ? cs.transform : undefined), [ox, oy] = cs.transformOrigin.split(' ').map(parseFloat);
    const sx = m.a || 1, sy = m.d || 1;
    const a = { sx, sy, tx: m.e + (ox - c.w / 2) * (1 - sx), ty: m.f + (oy - c.h / 2) * (1 - sy), rad: (parseFloat(cs.borderTopLeftRadius) || 0) * Math.min(sx, sy) };
    if (a.rad < 1) a.rad = radiusOf(screen, c.w);
    v._zgen = (v._zgen || 0) + 1;
    v.getAnimations().forEach(x => x.cancel());
    if (v._ghost) { v._ghost.remove(); v._ghost = null; }
    v.classList.add('zoomfx'); v.classList.remove('zoomed', 'opening');
    zooming(true);
    const hp = homeNow();
    dropHomeHold();
    stage.classList.remove('on-app'); stage.classList.add('on-home');
    const box = findIcon(v);
    const ms = Math.round(CLOSE_MS - Math.min(120, Math.abs(vel) * 60));
    let anim;
    if (box) {
      const b = stateAt(c, box), g = ghostOf(box);
      v.after(g); v._ghost = g;
      anim = v.animate(cardFrames(a, b), { duration: ms, easing: EASE, fill: 'forwards' });
      g.animate(ghostFrames(c, a, b, box), { duration: ms, easing: EASE, fill: 'both' });
      g.animate([{ opacity: 0 }, { opacity: 0, offset: .3 }, { opacity: 1, offset: .72 }, { opacity: 1 }], { duration: ms, easing: 'linear', fill: 'both' });
    } else {
      const s = .3, b = { sx: s, sy: s, tx: 0, ty: c.h / 2 - c.h * s / 2 - c.h * .08, rad: 34 };
      anim = v.animate(cardFrames(a, b), { duration: ms, easing: EASE, fill: 'forwards' });
      v.animate([{ opacity: 1 }, { opacity: 0 }], { duration: ms * .8, easing: 'cubic-bezier(.4,0,1,1)', fill: 'forwards' });
    }
    homeTo(hp, 0, ms, EASE);
    let gone = false;
    /* the next app may already be open (opened before this close ended): clear the zoom unless that one is zooming itself */
    const done = () => { if (gone) return; gone = true; v.remove(); if (v._ghost) v._ghost.remove(); if (!homeHold && (!appview || !appview.classList.contains('zoomfx'))) zoomT = setTimeout(() => zooming(false), 30); };
    anim.onfinish = done; setTimeout(done, ms + 1500);
  }
  /* spring the card back to full screen after a swipe that did not go far enough */
  function zoomRestore(v) {
    const cs = getComputedStyle(v), m = new DOMMatrix(cs.transform && cs.transform !== 'none' ? cs.transform : undefined), c = cardOf(v);
    const a = { sx: m.a || 1, sy: m.d || 1, tx: m.e, ty: m.f, rad: (parseFloat(cs.borderTopLeftRadius) || 0) * Math.min(m.a || 1, m.d || 1) };
    const b = { sx: 1, sy: 1, tx: 0, ty: 0, rad: radiusOf(screen, c.w) };
    v.style.transform = ''; v.style.borderRadius = '';
    const hp = homeHold ? homeHold.p : 1;
    dropHomeHold();
    const anim = v.animate(cardFrames(a, b), { duration: 380, easing: EASE });
    homeTo(hp, 1, 380, EASE);
    const gen = v._zgen = (v._zgen || 0) + 1;
    anim.onfinish = () => { if (v._zgen !== gen) return; if (appview === v) { v.classList.add('zoomed'); v.classList.remove('zoomfx'); } zoomT = setTimeout(() => zooming(false), 30); };
  }

  /* ---------- the home indicator (2017+): the card follows the finger up, shrinks and rounds its corners;
     let go high enough or flick to go home (into the icon), pause to see recent apps, else it springs back ---------- */
  function homeSwipe(e, fromPill) {
    if (e.button > 0 || locked) return;
    const overlay = shade.classList.contains('open') || (cc && cc.classList.contains('open'));
    const L = toLocal(), [x0, y0] = L(e.clientX, e.clientY), H = screen.offsetHeight;
    const v = appview, id = e.pointerId;
    let moved = false, held = false, paused = false, grabbed = false, dx = 0, dy = 0, pt = 0, c = null, rad0 = 0;
    const pts = [[performance.now(), y0]];
    const hold = fromPill ? setTimeout(() => { if (!moved) { held = true; toggleRecents(); } }, 420) : 0;
    const grab = () => {
      grabbed = true; zooming(true);
      v._zgen = (v._zgen || 0) + 1;
      v.getAnimations().forEach(x => x.cancel());
      if (v._ghost) { v._ghost.remove(); v._ghost = null; }
      v.classList.add('zoomfx'); v.classList.remove('zoomed', 'opening');
      c = cardOf(v); rad0 = radiusOf(screen, c.w);
    };
    const paint = () => {
      const up = Math.max(0, -dy), s = Math.max(.3, 1 - up / H * 1.05);
      const fingerY = y0 + dy, ty = Math.min(0, fingerY + 12 - (c.y + c.h * s / 2));
      const r = lerp(rad0, Math.max(rad0, 40), Math.min(1, up / 70));
      v.style.transform = `translate(${(dx * .7).toFixed(1)}px, ${ty.toFixed(1)}px) scale(${s.toFixed(4)})`;
      v.style.borderRadius = (r / s).toFixed(1) + 'px';
      holdHome(1 - Math.min(1, up / (H * .42)));
    };
    const mv = ev => {
      if (ev.pointerId !== id) return;
      const [x, y] = L(ev.clientX, ev.clientY);
      const ndy = y - y0;
      if (Math.abs(ndy - dy) > 3 || Math.abs(x - x0 - dx) > 3) {
        clearTimeout(pt);
        pt = setTimeout(() => { if (grabbed && -dy > H * .14) paused = true; }, 260);
        if (Math.abs(ndy - dy) > 3) paused = false;
      }
      dx = x - x0; dy = ndy;
      pts.push([performance.now(), y]); if (pts.length > 8) pts.shift();
      if (!moved && (Math.abs(dy) > 8 || Math.abs(dx) > 8)) { moved = true; clearTimeout(hold); }
      if (moved && v && v === appview && !overlay && !recentsEl) { if (!grabbed) grab(); paint(); ev.preventDefault(); }
    };
    const up = ev => {
      if (ev.pointerId !== id) return;
      removeEventListener('pointermove', mv, true); removeEventListener('pointerup', up, true); removeEventListener('pointercancel', up, true);
      clearTimeout(hold); clearTimeout(pt);
      if (moved) { const eat = ce => { ce.stopPropagation(); ce.preventDefault(); }; addEventListener('click', eat, true); setTimeout(() => removeEventListener('click', eat, true), 350); }
      if (held) return;
      if (overlay) { if (!moved || dy < -20) { toggleShade(false); toggleCC(false); } return; }
      if (!grabbed) { if (fromPill && (!moved || dy < -20)) homeKey(); return; }
      const now = performance.now(), last = pts[pts.length - 1], a = pts.find(p => now - p[0] < 100) || last, vy = now - last[0] > 100 ? 0 : (last[1] - a[1]) / Math.max(16, last[0] - a[0]);
      if (v !== appview) { dropHomeHold(); return; }
      if (paused && ev.type === 'pointerup') { v.style.transform = ''; v.style.borderRadius = ''; dropHomeHold(); v.classList.add('zoomed'); v.classList.remove('zoomfx'); zooming(false); toggleRecents(); return; }
      if (ev.type === 'pointerup' && (-dy > H * .16 || vy < -.55)) { appview = null; v.classList.add('closing'); zoomClose(v, vy); setStatusTone('home'); return; }
      zoomRestore(v);
    };
    addEventListener('pointermove', mv, { capture: true, passive: false }); addEventListener('pointerup', up, true); addEventListener('pointercancel', up, true);
  }
  function closeAll() { toggleShade(false); toggleCC(false); toggleDrawer(false); if (recentsEl) closeRecents(); closeApp(); }
  function back() {
    if (shade.classList.contains('open')) return toggleShade(false);
    if (cc && cc.classList.contains('open')) return toggleCC(false);
    if (drawer && drawer.classList.contains('open')) return toggleDrawer(false);
    if (recentsEl) return closeRecents();
    if (appview) return closeApp();
  }
  function homeKey() {
    if (locked) { unlock(); return; }
    const wasHome = !appview && !recentsEl && !(drawer && drawer.classList.contains('open'));
    closeAll();
    if (wasHome) { const p = $('.p-pages', home); if (p) p._go && era.os === 'i' ? p._go(0) : p.scrollTo({ left: 0, behavior: reduced() ? 'auto' : 'smooth' }); }
  }
  function toggleRecents() { recentsEl ? closeRecents() : showRecents(); }
  function showRecents() {
    if (locked) return;
    toggleShade(false); toggleCC(false);
    recentsEl = h('div', { class: 'p-recents', onclick: e => { if (e.target === recentsEl) closeRecents(); } });
    if (!open.length) recentsEl.append(h('p', { class: 'empty' }, 'No recent apps'));
    open.forEach((id, i) => {
      const card = h('button', { class: 'rcard', type: 'button', style: { '--bar': appBar(id) === 'transparent' ? '#444' : appBar(id), '--i': i, '--c': APPS[id].c } },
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
    if (open.length) recentsEl.append(h('button', { class: 'rc-clear', type: 'button', onclick: () => { open = []; closeApp(); closeRecents(); } }, 'Clear all'));
    screen.insertBefore(recentsEl, status);
    stage.classList.add('recents-open');
  }
  function closeRecents() { if (recentsEl) { recentsEl.remove(); recentsEl = null; stage.classList.remove('recents-open'); } }

  function islandPulse(icon, text) {
    if (!island) return;
    $('.isl-ic', island).innerHTML = icon.startsWith('<svg') ? icon : `<b>${icon}</b>`;
    $('.isl-txt', island).textContent = text;
    island.classList.remove('wide'); void island.offsetWidth; island.classList.add('wide');
    const isl = island; clearTimeout(isl._t); isl._t = setTimeout(() => isl.classList.remove('wide'), 1800);
  }
  function setStatusTone(where) {
    status.classList.toggle('light', era.id === 'p2023' && where !== 'app' && where !== 'drawer');
    stage.classList.toggle('on-app', where === 'app');
    stage.classList.toggle('on-home', where === 'home');
    stage.classList.toggle('on-lock', where === 'lock');
    stage.classList.toggle('on-drawer', where === 'drawer');
  }
  function toast(msg) {
    window.ErrorOSSfx && ErrorOSSfx.play('notify');
    const t = h('div', { class: 'toast', role: 'status' }, msg);
    screen.append(t); setTimeout(() => t.remove(), 2400);
  }
  function tick() {
    if (!screen || !screen.isConnected) return;
    const d = new Date(), hh = pad(d.getHours()), mm = pad(d.getMinutes());
    const h12 = d.getHours() % 12 || 12;
    const dateTxt = d.toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long' });
    const t12 = era.os === 'i' || era.id === 'p2009';
    $('.p-time', status).textContent = era.os === 'i' && era.id === 'i2007' ? `${h12}:${mm} ${d.getHours() < 12 ? 'AM' : 'PM'}` : t12 ? `${h12}:${mm}` : `${hh}:${mm}`;
    lock._t.innerHTML = `<span class="hh">${t12 ? h12 : hh}</span><span class="colon">:</span><span class="mm">${mm}</span>`;
    lock._d.textContent = dateTxt;
    $('.w-time', home._w).innerHTML = `<span class="hh">${hh}</span><span class="colon">:</span><span class="mm">${mm}</span>`;
    $('.w-date', home._w).textContent = dateTxt;
    const an = $('.w-analog svg', home); if (an) { const m = d.getMinutes(), hr = d.getHours() % 12 + m / 60; $('.hh', an).setAttribute('transform', `rotate(${hr * 30} 50 50)`); $('.mh', an).setAttribute('transform', `rotate(${m * 6} 50 50)`); }
    const g = $('.g-date', home); if (g) g.textContent = d.toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short' });
    const cd = $('.cw-day', home); if (cd) { cd.textContent = d.toLocaleDateString(undefined, { weekday: 'long' }).toUpperCase(); $('.cw-num', home).textContent = d.getDate(); }
    if (nc) { $('.nc-time', nc).textContent = `${t12 ? h12 : hh}:${mm}`; $('.nc-date', nc).textContent = dateTxt; }
    if (d.getSeconds() === 0) refreshWidgets();
    if (shade && $('.qs-time', shade)) { $('.qs-time', shade).textContent = `${hh}:${mm}`; $('.qs-date', shade).textContent = d.toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short' }); }
  }
  setInterval(tick, 1000);
  function battery() {
    const set = l => { $('.batt', status).style.setProperty('--lvl', Math.round(l * 100) + '%'); $('.batt-pct', status).textContent = Math.round(l * 100) + '%'; setWidgetBattery(l); };
    set(.86);
    if (navigator.getBattery) navigator.getBattery().then(b => { set(b.level); b.onlevelchange = () => set(b.level); }).catch(() => {});
  }

  /* ---------- gestures: pull the shades, swipe up for the drawer ---------- */
  function gestures() {
    screen.addEventListener('pointerdown', e => {
      const s = screen.getBoundingClientRect(), y = e.clientY - s.top, x = e.clientX - s.left;
      const fromTop = y < 44 && !e.target.closest('.p-shade, .p-nc, .p-cc');
      const fromBottom = y > s.height - 36 && era.id === 'i2013' && !appview;
      const onHome = !locked && !appview && !e.target.closest('.p-drawer, .p-shade, .p-nc, .p-cc, .p-recents, button, input') && era.id === 'p2023';
      if (!fromTop && !fromBottom && !onHome) return;
      const y0 = e.clientY;
      const up = ev => {
        screen.removeEventListener('pointerup', up);
        const dy = ev.clientY - y0;
        if (fromTop && (dy > 30 || Math.abs(dy) < 6)) {
          if (era.os === 'i' && era.id !== 'i2013' && x > s.width * .62) toggleCC(true); else toggleShade(true);
        } else if (fromBottom && dy < -30) toggleCC(true);
        else if (onHome && dy < -60) toggleDrawer(true);
      };
      screen.addEventListener('pointerup', up);
    });
  }
  document.addEventListener('keydown', e => {
    if (stage.hidden) return;
    if (e.key === 'Escape') back();
  });
  return { build, open: openApp, toast, toggleShade, toggleCC, toggleDrawer, toggleRecents, unlock, relock, home: homeKey, back };
})();

/* =====================================================================
   PICKER, BOOT, SWITCHING
   ===================================================================== */
function showPicker() {
  if (document.startViewTransition && !showPicker._vt && !reduced() && !document.documentElement.classList.contains('perf-lite') && !document.body.classList.contains('no-motion')) {
    showPicker._vt = 1; try { document.startViewTransition(() => showPicker()).finished.finally(() => { showPicker._vt = 0; }); return; } catch (_) { showPicker._vt = 0; }
  }
  Desk.closeAll();
  if (window.ErrorOSStudio) window.ErrorOSStudio.clear();
  $('#desktop').hidden = true; $('#phonestage').hidden = true; $('#picker').hidden = false;
  document.body.className = 'era-2021' + (store.get('noMotion', false) ? ' no-motion' : '');
  splitTitle();
}
function card(e) {
  const b = h('button', { class: 'era-card', onclick: () => { if (b._busy) return; b._busy = 1; setTimeout(() => b._busy = 0, 1500); (window.ErrorOSWarp && !reduced() && !document.body.classList.contains('no-motion') ? window.ErrorOSWarp(e) : Promise.resolve()).then(() => start(e.id)); } }, eraThumb(e), h('strong', {}, `${e.name} · ${e.year}`), h('span', {}, e.blurb));
  b.addEventListener('pointermove', ev => { const r = b.getBoundingClientRect(); b.style.setProperty('--mx', ev.clientX - r.left + 'px'); b.style.setProperty('--my', ev.clientY - r.top + 'px'); });
  return b;
}
function splitTitle() {
  const t = $('#picker-title');
  t.setAttribute('aria-label', t.dataset.text);
  t.replaceChildren(...[...t.dataset.text].map((ch, i) => h('span', { style: { '--i': i }, 'aria-hidden': 'true' }, ch)));
}
const eraFiles = {};
function loadEra(id) {
  if (eraFiles[id]) return eraFiles[id];
  return (eraFiles[id] = new Promise(res => {
    let n = 2; const done = () => { if (--n === 0) res(); };
    const l = h('link', { rel: 'stylesheet', href: `eras/${id}.css` }); l.onload = l.onerror = done; document.head.append(l);
    const s = h('script', { src: `eras/${id}.js` }); s.onload = s.onerror = done;
    // Linux era files need linux.js, which is parsed after this file: a cached era file could otherwise run first and bail out
    if (/^l20/.test(id) && !window.ErrorOSLinux && document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => document.body.append(s), { once: true });
    else document.body.append(s);
    setTimeout(res, 3000);
  }));
}
function runHook(e, kind) {
  const hk = (window.DeskEraHooks || {})[e.id];
  if (hk && typeof hk[kind] === 'function') { try { hk[kind](API, e); } catch (err) { console.warn('Era hook failed', e.id, err); } }
}
let startTok = 0;
function start(id) {
  const S = window.ErrorOSStudio;
  if (S) S.clear();
  const e0 = eraById(id), e = S && e0.custom ? S.resolve(e0) : e0, tok = ++startTok; // a custom OS runs as its base era plus overrides
  store.set('era', e0.id);
  Desk.closeAll(); Desk.closeFlyouts(); Menu.closeAll();
  $('#picker').hidden = true; $('#shutdown').hidden = true;
  document.body.className = (e.kind === 'desk' ? 'era-' + e.id + (e.mac ? ' mac' : '') : 'mode-phone phone-' + e.id + (e.os === 'i' ? ' phone-ios' : ' phone-droid')) + (store.get('noMotion', false) ? ' no-motion' : '');
  document.documentElement.dataset.era = e.id;
  GFX.apply(); // the era's glass level decides how Auto treats a slow device
  if (S && e.custom) S.apply(e);
  const boot = $('#boot');
  const go = () => {
    if (tok !== startTok) return;
    boot.hidden = true; boot.classList.remove('on');
    if (e.kind === 'desk') {
      $('#phonestage').hidden = true; $('#desktop').hidden = false;
      Desk.build(e); runHook(e, 'desk');
    } else {
      $('#desktop').hidden = true; $('#phonestage').hidden = false;
      Phone.build(e); runHook(e, 'phone');
    }
    if (window.ErrorOSIcons) window.ErrorOSIcons.apply(e);
    if (S && e.custom) S.after(e);
  };
  const ready = loadEra(e.id);
  window.ErrorOSSfx && ErrorOSSfx.play(e.startup || (e.kind === 'desk' ? (e.mac ? 'startup-mac' : 'startup-win') : e.os === 'i' ? 'startup-ios' : 'startup-droid'));
  if (reduced()) { ready.then(go); return; }
  $('#desktop').hidden = true; $('#phonestage').hidden = true;
  boot.hidden = false; boot.classList.add('on'); $('.boot-text', boot).textContent = `Starting ${e.name} · ${e.year}`;
  runHook(e, 'boot');
  if (S && e.custom) S.boot(e);
  Promise.all([ready, new Promise(r => setTimeout(r, e.kind === 'desk' ? 1400 : 900))]).then(go);
}
function toast(msg) {
  if (!$('#phonestage').hidden) return Phone.toast(msg);
  window.ErrorOSSfx && ErrorOSSfx.play('notify');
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
    if (!store.get('sparks', true) || reduced() || lite() || lean()) return;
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

/* ---------- the toolkit era files and apps.js can use ---------- */
const API = { h, $, $$, svg, ICON, GLYPH, UI, APPS, APP_ORDER, ERAS, DESK_CFG, PHONE_CFG, NOTIFS, store, FS, pad, reduced, lite, Desk, Phone, Menu, sortedApps,
  toast: m => toast(m), start: id => start(id), showPicker: () => showPicker(), get era() { return eraById(store.get('era', '2021')); } };
window.ErrorOS = window.DeskEra = API;
if (window.ErrorOSStudio) window.ErrorOSStudio.init(API);

/* ---------- start ---------- */
$('#era-grid').replaceChildren(...ERAS.filter(e => e.kind === 'desk' && !e.custom).map(card));
$('#phone-grid').replaceChildren(...ERAS.filter(e => e.kind === 'phone' && !e.custom).map(card));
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
    // Quantised and skipped while a button is held (dragging): each change restyles the whole page.
    let lx = '', ly = '';
    const setL = (x, y) => { const nx = (Math.round(x * 20) / 20).toFixed(2), ny = (Math.round(y * 20) / 20).toFixed(2); if (nx !== lx) root.setProperty('--lx', lx = nx); if (ny !== ly) root.setProperty('--ly', ly = ny); };
    addEventListener('pointermove', e => {
      if (lite() || lean() || e.pointerType === 'touch' || e.buttons) return;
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
      if (e.gamma == null || lite() || lean() || reduced()) return;
      tx = Math.max(-1, Math.min(1, e.gamma / 30)); ty = Math.max(-1, Math.min(1, (e.beta - 45) / 30));
      if (!tiltRaf) tiltRaf = requestAnimationFrame(ease);
    }, { passive: true });
  })();
})();
