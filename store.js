/* ErrorOS Store: an app store that works in every era, plus the shared kit its apps use.
   - The catalog below lists 22 original apps and games. Each one lives in games/<id>.js and is loaded
     only when it is opened for the first time.
   - Installing adds the app to APPS / APP_ORDER (so Start, Launchpad, the app drawer and every search see it)
     and puts an icon on phone home screens with a short pop-in. The installed list is saved in the browser.
   - Uninstall from the store, from a right-click in Start / Launchpad, from a long press in the Android
     app drawer, or with "Delete App" in the iOS home-screen menu.
   Loaded right after app.js (index.html), before the first era is built. */
(() => {
'use strict';
const API = window.ErrorOS; if (!API || API.StoreKit) return;
const { h, store, APPS, APP_ORDER, ICON, GLYPH, DESK_CFG, PHONE_CFG } = API;
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const sfx = (n, hp) => { const S = window.ErrorOSSfx; if (!S) return; if (n) S.play(n); if (hp && S.haptic) S.haptic(hp); };
const calm = () => API.reduced() || document.body.classList.contains('no-motion');
const era = () => API.era;
const fam = () => { const e = era(); return e.kind === 'desk' ? (e.mac ? 'mac' : 'win') : e.os === 'i' ? 'ios' : 'droid'; };
const onPhone = () => era().kind === 'phone';

/* ---------------------------------------------------------------- icons (original art) */
const NS = 'http://www.w3.org/2000/svg';
const GR = {
  snake: ['#5ef08f', '#0f9a52'], merge: ['#ffd08a', '#f08a3c'], solitaire: ['#3bbf74', '#0b5f35'], blocks: ['#6b7bff', '#25288f'],
  wingdash: ['#8fdcff', '#2b86e6'], chess: ['#5a6070', '#16181d'], pixel: ['#ff6a88', '#ffb347'], stopwatch: ['#ffb340', '#ff5e1a'],
  sketch: ['#ffffff', '#e3e8f0'], codepad: ['#34345a', '#13131f'], piano: ['#9c8bff', '#4b2fd6'], tictactoe: ['#3fd0ff', '#1a5cff'],
  hollow: ['#5a1414', '#0b0606'],
  turbo: ['#ff7a45', '#3b0f3f'],
  starsiege: ['#3a3fb8', '#0b0d2e'],
  bricks: ['#f97316', '#7c2d12'],
  leap: ['#5fd36a', '#1f7a3a'],
  bastion: ['#8a5a2c', '#2a1a0c'],
  sudoku: ['#4f8bff', '#1d3fb8'],
  fiveletters: ['#2b313b', '#0e1114'],
  cueclub: ['#2fae6e', '#0b4a2c'],
  beatpad: ['#9b5cff', '#2a1250'],
};
const u = id => `url(#est-${id})`;
const bg = id => `<rect width="48" height="48" fill="${u(id)}"/>`;
const ART = {
  snake: bg('snake') + '<path d="M11 35h15a5.5 5.5 0 0 0 0-11h-6a5.5 5.5 0 0 1 0-11h12" fill="none" stroke="#0b4d2a" stroke-opacity=".28" stroke-width="7.5" stroke-linecap="round" stroke-linejoin="round" transform="translate(.6 1.4)"/><path d="M11 35h15a5.5 5.5 0 0 0 0-11h-6a5.5 5.5 0 0 1 0-11h12" fill="none" stroke="#fffbe6" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/><circle cx="33" cy="13" r="1.6" fill="#0b3d22"/><circle cx="37.5" cy="33" r="4" fill="#ff4d4d"/><path d="M37.5 29c.4-1.6 1.6-2.6 3-2.8" stroke="#1f7a3e" stroke-width="1.6" fill="none" stroke-linecap="round"/>',
  merge: bg('merge') + [['2', 8, 8, '#fff6e6', '#8a5a2b'], ['0', 25, 8, '#ffe1b0', '#8a5a2b'], ['4', 8, 25, '#ffb366', '#fff'], ['8', 25, 25, '#ff7a33', '#fff']].map(([t, x, y, f, c]) => `<rect x="${x}" y="${y}" width="15" height="15" rx="3.4" fill="${f}"/><text x="${x + 7.5}" y="${y + 11.6}" text-anchor="middle" font-size="11.5" font-weight="800" fill="${c}" font-family="system-ui,-apple-system,Segoe UI,Roboto,sans-serif">${t}</text>`).join(''),
  solitaire: bg('solitaire') + '<g transform="rotate(-12 20 26)"><rect x="9" y="11" width="19" height="27" rx="3" fill="#fff"/><path d="M18.5 29.5c-4-3-6-5-6-7.2a2.8 2.8 0 0 1 6-1 2.8 2.8 0 0 1 6 1c0 2.2-2 4.2-6 7.2z" fill="#e5383b"/></g><g transform="rotate(10 30 26)"><rect x="21" y="10" width="19" height="27" rx="3" fill="#fff" stroke="#0b5f35" stroke-opacity=".25"/><path d="M30.5 16.5c3 3 6.5 5.4 6.5 8.2a3 3 0 0 1-5.4 1.8l.9 3.6h-4l.9-3.6a3 3 0 0 1-5.4-1.8c0-2.8 3.5-5.2 6.5-8.2z" fill="#1d2430"/></g>',
  blocks: bg('blocks') + [[11, 27, '#ffd23f'], [19, 27, '#ffd23f'], [19, 19, '#ffd23f'], [27, 27, '#3ee8a8'], [27, 35, '#3ee8a8'], [35, 35, '#3ee8a8'], [11, 35, '#ff5d73'], [19, 35, '#ff5d73'], [23, 8, '#5ad1ff'], [31, 8, '#5ad1ff'], [31, 16, '#5ad1ff']].map(([x, y, c]) => `<rect x="${x - 4}" y="${y - 4}" width="7.6" height="7.6" rx="1.6" fill="${c}"/><rect x="${x - 4}" y="${y - 4}" width="7.6" height="2.2" rx="1" fill="#fff" opacity=".45"/>`).join(''),
  wingdash: bg('wingdash') + '<path d="M0 39h48v9H0z" fill="#ffe08a"/><path d="M0 38h48v3H0z" fill="#59c34a"/><rect x="3" y="-2" width="9" height="15" rx="1.5" fill="#43b649"/><rect x="1.5" y="10" width="12" height="4.5" rx="1.5" fill="#2e9a3a"/><rect x="36" y="27" width="9" height="12" rx="1.5" fill="#43b649"/><rect x="34.5" y="25" width="12" height="4.5" rx="1.5" fill="#2e9a3a"/><circle cx="23" cy="23" r="9" fill="#ffd12e"/><path d="M14.5 25c3-1 6.5-.2 7.8 2.6-2.7 2.4-6.6 1.6-7.8-2.6z" fill="#fff4c2"/><circle cx="26.5" cy="20" r="3" fill="#fff"/><circle cx="27.4" cy="20.2" r="1.4" fill="#1d2430"/><path d="M29.5 24l6 1.2-6 2.6z" fill="#ff7a1a"/>',
  chess: bg('chess') + '<g opacity=".16" fill="#fff"><rect x="0" y="0" width="12" height="12"/><rect x="24" y="0" width="12" height="12"/><rect x="12" y="12" width="12" height="12"/><rect x="36" y="12" width="12" height="12"/><rect x="0" y="24" width="12" height="12"/><rect x="24" y="24" width="12" height="12"/><rect x="12" y="36" width="12" height="12"/><rect x="36" y="36" width="12" height="12"/></g><path d="M15 39h19v-3.5H15zM17.5 35.5h14c.3-6.5-1.4-11.5-3.6-15.6l1.6-4.6-4 1.6C20 16.9 16 21 14.6 26.2l3.2 1.9 3.5-2.8c1.6.3 2.6.1 3.4-.9-1.4 3.4-5.6 6.4-7.2 11.1z" fill="#f7f3ea"/><circle cx="22.5" cy="20.8" r="1.2" fill="#16181d"/>',
  pixel: bg('pixel') + (() => { const m = ['.XX.XX.', 'XXXXXXX', 'XXXXXXX', '.XXXXX.', '..XXX..', '...X...']; let s = ''; m.forEach((r, y) => [...r].forEach((c, x) => { if (c === 'X') s += `<rect x="${6.5 + x * 5}" y="${10 + y * 5}" width="4.6" height="4.6" rx=".8" fill="#fff"${(x + y) % 3 === 0 ? ' opacity=".82"' : ''}/>`; })); return s; })(),
  stopwatch: bg('stopwatch') + '<rect x="21" y="6" width="6" height="4" rx="1.5" fill="#fff"/><path d="M33.5 12.5l2.6-2.6" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/><circle cx="24" cy="26.5" r="13" fill="#fff"/><circle cx="24" cy="26.5" r="10.2" fill="none" stroke="#ff7a1a" stroke-width="1.4" stroke-dasharray="1.2 2.8"/><path d="M24 26.5V17.8" stroke="#ff4d1a" stroke-width="2.6" stroke-linecap="round"/><circle cx="24" cy="26.5" r="2.2" fill="#2a2a2a"/>',
  sketch: bg('sketch') + '<path d="M8 32c4-9 8-14 11-11s-4 10 0 11 8-12 12-12 1 9 5 9" fill="none" stroke="#5b5bf0" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/><path d="M9 39.5c7-1.5 16-1.5 25 0" fill="none" stroke="#ff5d73" stroke-width="2.6" stroke-linecap="round"/><g transform="rotate(42 34 16)"><rect x="31" y="3" width="7" height="20" rx="2" fill="#ffbf2e"/><rect x="31" y="3" width="7" height="4.5" rx="1.5" fill="#3a3a52"/><path d="M31 23h7l-3.5 5z" fill="#f3d6a8"/><path d="M33.6 26.4h1.8l-.9 1.6z" fill="#3a3a52"/></g>',
  codepad: bg('codepad') + '<rect x="6" y="9" width="36" height="30" rx="4" fill="#fff" opacity=".06"/><circle cx="10.5" cy="13" r="1.3" fill="#ff5f57"/><circle cx="14.5" cy="13" r="1.3" fill="#febc2e"/><circle cx="18.5" cy="13" r="1.3" fill="#28c840"/><path d="M17.5 21l-6 5.5 6 5.5" fill="none" stroke="#6ce0ff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><path d="M30.5 21l6 5.5-6 5.5" fill="none" stroke="#6ce0ff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><path d="M26.5 18.5l-5 16" stroke="#ff7ad9" stroke-width="3" stroke-linecap="round"/>',
  piano: bg('piano') + '<rect x="6" y="14" width="36" height="24" rx="3" fill="#fff"/>' + [12, 18, 24, 30, 36].map(x => `<path d="M${x} 14v24" stroke="#b8b0e8" stroke-width="1"/>`).join('') + [10, 16, 26, 32].map(x => `<rect x="${x}" y="14" width="4" height="13" rx="1" fill="#241a4a"/>`).join('') + '<path d="M6 14h36" stroke="#241a4a" stroke-width="2"/><circle cx="35" cy="8.5" r="2.4" fill="#fff"/><path d="M37.2 8.5V2.8l3.6 1.2" stroke="#fff" stroke-width="1.6" fill="none" stroke-linecap="round"/>',
  tictactoe: bg('tictactoe') + '<path d="M19 9v30M29 9v30M9 19h30M9 29h30" stroke="#fff" stroke-opacity=".9" stroke-width="2.6" stroke-linecap="round"/><path d="M11.5 11.5l5 5M16.5 11.5l-5 5M31.5 31.5l5 5M36.5 31.5l-5 5" stroke="#ff4f9a" stroke-width="2.8" stroke-linecap="round"/><circle cx="24" cy="24" r="3.1" fill="none" stroke="#ffe14d" stroke-width="2.8"/><circle cx="34" cy="14" r="3.1" fill="none" stroke="#ffe14d" stroke-width="2.8"/>',
  hollow: '<rect width="48" height="48" fill="url(#est-hollow)"/><circle cx="36" cy="11" r="5" fill="#e8e2d0" opacity=".8"/><path d="M5 41V25l7-7 7 7v-5h3v-4l7-7 7 7v4h3v5l4 4v16z" fill="#070505"/><rect x="9" y="28" width="3" height="4" fill="#ffb020"/><rect x="25" y="21" width="3" height="4" fill="#ffb020" opacity=".65"/><rect x="31" y="21" width="3" height="4" fill="#2a1a12"/><rect x="26" y="32" width="6" height="9" rx="3" fill="#1c0808"/><circle cx="27.8" cy="36" r=".9" fill="#ffb020"/><circle cx="30.2" cy="36" r=".9" fill="#ffb020"/><path d="M0 41h48v7H0z" fill="#050303"/><path d="M14 44l6-3h8l6 3z" fill="#2a1616" opacity=".8"/>',
  turbo: '<rect width="48" height="48" fill="url(#est-turbo)"/><circle cx="24" cy="19" r="9" fill="#ffd23f" opacity=".9"/><rect x="0" y="22" width="48" height="26" fill="#1d1430" opacity=".6"/><path d="M20.5 22h7L44 48H4z" fill="#3a3548"/><path d="M20.5 22L4 48M27.5 22L44 48" stroke="#ff2fd6" stroke-width="1.6"/><path d="M23.6 24h0.8v2.4h-0.8zM23.4 28.5h1.2v3h-1.2z" fill="#ffffff"/><rect x="15.5" y="41" width="4" height="3.5" rx="1" fill="#111111"/><rect x="28.5" y="41" width="4" height="3.5" rx="1" fill="#111111"/><path d="M18.5 35l2.2-4.5h6.6l2.2 4.5z" fill="#a52a22"/><rect x="14.5" y="34.5" width="19" height="8" rx="2.5" fill="#e2483c"/><rect x="16" y="36.4" width="4.4" height="1.8" rx=".6" fill="#ffd0d0"/><rect x="27.6" y="36.4" width="4.4" height="1.8" rx=".6" fill="#ffd0d0"/><rect x="22.2" y="30.5" width="1.4" height="12" fill="#ffffff"/><rect x="24.4" y="30.5" width="1.4" height="12" fill="#ffffff"/><rect x="13.5" y="33" width="21" height="1.6" rx=".8" fill="#161616"/>',
  starsiege: '<rect width="48" height="48" fill="url(#est-starsiege)"/><circle cx="10" cy="9" r="1" fill="#ffffff"/><circle cx="38" cy="15" r="1.2" fill="#cfe0ff"/><circle cx="33" cy="5" r="0.8" fill="#ffffff"/><circle cx="7" cy="31" r="0.9" fill="#cfe0ff"/><circle cx="41" cy="29" r="0.8" fill="#ffffff"/><path d="M24 17 L31 7 L27.5 6 L24 10 L20.5 6 L17 7 Z" fill="#ff4fc4"/><circle cx="24" cy="11.5" r="1.4" fill="#c9fbff"/><rect x="20.5" y="18" width="2" height="6" rx="1" fill="#7fe8ff"/><rect x="25.5" y="18" width="2" height="6" rx="1" fill="#7fe8ff"/><path d="M24 24 L27 31 L35 37 L35 40 L28 38.5 L27 41 L21 41 L20 38.5 L13 40 L13 37 L21 31 Z" fill="#dfe8ff"/><rect x="33" y="36" width="2" height="4" fill="#ff5a6a"/><rect x="13" y="36" width="2" height="4" fill="#ff5a6a"/><ellipse cx="24" cy="32.5" rx="1.6" ry="3" fill="#2fb8e8"/><path d="M21.5 41.5 L22.5 45.5 L23.5 41.5 Z M24.5 41.5 L25.5 45.5 L26.5 41.5 Z" fill="#ffb347"/>',
  bricks: '<rect width="48" height="48" fill="url(#est-bricks)"/><rect x="6" y="8" width="11" height="5" rx="1.2" fill="#ffd23f"/><rect x="18.5" y="8" width="11" height="5" rx="1.2" fill="#ff5d73"/><rect x="31" y="8" width="11" height="5" rx="1.2" fill="#3fc5ff"/><rect x="6" y="14.5" width="11" height="5" rx="1.2" fill="#3ee8a8"/><rect x="31" y="14.5" width="11" height="5" rx="1.2" fill="#9aa3b5"/><rect x="6" y="21" width="11" height="5" rx="1.2" fill="#d66bff"/><rect x="18.5" y="21" width="11" height="5" rx="1.2" fill="#ffffff" fill-opacity="0.35"/><circle cx="24" cy="17" r="2.2" fill="#ffd23f"/><circle cx="27" cy="31" r="3" fill="#ffffff"/><circle cx="24.5" cy="34" r="1.6" fill="#ffffff" fill-opacity="0.45"/><circle cx="22.5" cy="36.5" r="1.1" fill="#ffffff" fill-opacity="0.25"/><rect x="14" y="39" width="20" height="4" rx="2" fill="#f1f4fb"/><rect x="14" y="39" width="4" height="4" rx="2" fill="#7c2d12"/><rect x="30" y="39" width="4" height="4" rx="2" fill="#7c2d12"/>',
  leap: '<rect width="48" height="48" fill="url(#est-leap)"/><path d="M0 39 Q12 34 24 38 T48 36 V48 H0 Z" fill="#1d6b33"/><path d="M40 5 L43.5 10 L40 15 L36.5 10 Z" fill="#ffd23f"/><path d="M40 5 L43.5 10 L40 10 Z" fill="#fff2a8"/><path d="M12.5 17 L16 5.5 L22 14 Z" fill="#f08a24"/><path d="M26 14 L32 5.5 L35.5 17 Z" fill="#f08a24"/><path d="M14.6 10.5 L16 5.5 L18.4 9 Z" fill="#3a1d0c"/><path d="M29.6 9 L32 5.5 L33.4 10.5 Z" fill="#3a1d0c"/><path d="M11 17 Q24 9 37 17 L31 30 Q24 35 17 30 Z" fill="#f08a24"/><path d="M13.5 22 Q19 27.5 24 27.5 Q29 27.5 34.5 22 L28 32 Q24 34.5 20 32 Z" fill="#fff4e0"/><circle cx="19" cy="20.5" r="2" fill="#1d1d26"/><circle cx="29" cy="20.5" r="2" fill="#1d1d26"/><circle cx="19.6" cy="19.8" r="0.6" fill="#ffffff"/><circle cx="29.6" cy="19.8" r="0.6" fill="#ffffff"/><circle cx="24" cy="30.5" r="1.7" fill="#1d1d26"/><path d="M16 34 Q24 38.5 32 34 L32 37 Q24 41.5 16 37 Z" fill="#26d0c1"/>',
  bastion: '<rect width="48" height="48" fill="url(#est-bastion)"/><path d="M4 41C12 36 17 33 24 33S35 28 44 21" stroke="#e0b878" stroke-width="5" fill="none" stroke-linecap="round"/><rect x="15" y="15" width="18" height="21" rx="2" fill="#a89c88"/><path d="M14 10h4v6h-4zM22 10h4v6h-4zM30 10h4v6h-4z" fill="#a89c88"/><path d="M14 15h20v3H14z" fill="#8a7f6c"/><path d="M21 36v-6a3 3 0 0 1 6 0v6z" fill="#3a2a1e"/><path d="M24 3v8" stroke="#3a2a1e" stroke-width="1.5"/><path d="M24.5 3h7l-2 2.2 2 2.3h-7z" fill="#e8463a"/><circle cx="39" cy="33" r="3.5" fill="#9fe0ff"/><circle cx="9" cy="30" r="2.5" fill="#7fa23e"/>',
  sudoku: '<rect width="48" height="48" fill="url(#est-sudoku)"/><rect x="8" y="10" width="32" height="32" rx="5" fill="#0b1f66" opacity=".25"/><rect x="8" y="8" width="32" height="32" rx="5" fill="#fff"/><rect x="18.7" y="18.7" width="10.6" height="10.6" fill="#c8d7fd"/><rect x="29.3" y="8" width="10.7" height="10.7" rx="0" fill="#ffd27a"/><path d="M34.5 8h0.5a5 5 0 0 1 5 5v5.7h-10.7V8z" fill="#ffd27a"/><path d="M18.7 8v32M29.3 8v32M8 18.7h32M8 29.3h32" stroke="#1d3fb8" stroke-opacity=".35" stroke-width="1.3"/><path d="M12.4 12.2l1.8-1.3v5.8" fill="none" stroke="#1e293b" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/><path d="M21.6 21.4h4.8l-2.9 5.6" fill="none" stroke="#2563eb" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/><path d="M33.2 10.9v3.4h4M36.6 10.6v6" fill="none" stroke="#7a4a00" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/><circle cx="11.5" cy="32.5" r="1.2" fill="#64748b"/><circle cx="15.5" cy="32.5" r="1.2" fill="#64748b"/><circle cx="11.5" cy="36.4" r="1.2" fill="#2563eb"/><path d="M32.8 33.2c1.2-1.8 3.8-1.8 4.4 0 .5 1.6-1.6 2.6-2.3 3.8h2.6" fill="none" stroke="#1e293b" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/><rect x="8" y="8" width="32" height="32" rx="5" fill="none" stroke="#1e293b" stroke-width="1.6"/>',
  fiveletters: '<rect width="48" height="48" fill="url(#est-fiveletters)"/><rect x="3.2" y="11.4" width="7.2" height="7.2" rx="1.6" fill="#ffffff" fill-opacity=".2"/><rect x="11.8" y="11.4" width="7.2" height="7.2" rx="1.6" fill="#f5c542"/><rect x="20.4" y="11.4" width="7.2" height="7.2" rx="1.6" fill="#ffffff" fill-opacity=".2"/><rect x="29.0" y="11.4" width="7.2" height="7.2" rx="1.6" fill="#ffffff" fill-opacity=".2"/><rect x="37.6" y="11.4" width="7.2" height="7.2" rx="1.6" fill="#f5c542"/><rect x="3.2" y="20.4" width="7.2" height="7.2" rx="1.6" fill="#22c55e"/><rect x="11.8" y="20.4" width="7.2" height="7.2" rx="1.6" fill="#ffffff" fill-opacity=".2"/><rect x="20.4" y="20.4" width="7.2" height="7.2" rx="1.6" fill="#f5c542"/><rect x="29.0" y="20.4" width="7.2" height="7.2" rx="1.6" fill="#22c55e"/><rect x="37.6" y="20.4" width="7.2" height="7.2" rx="1.6" fill="#ffffff" fill-opacity=".2"/><rect x="3.2" y="29.4" width="7.2" height="7.2" rx="1.6" fill="#22c55e"/><rect x="11.8" y="29.4" width="7.2" height="7.2" rx="1.6" fill="#22c55e"/><rect x="20.4" y="29.4" width="7.2" height="7.2" rx="1.6" fill="#22c55e"/><rect x="29.0" y="29.4" width="7.2" height="7.2" rx="1.6" fill="#22c55e"/><rect x="37.6" y="29.4" width="7.2" height="7.2" rx="1.6" fill="#22c55e"/><rect x="3.2" y="39.0" width="7.2" height="1.4" rx=".7" fill="#ffffff" fill-opacity=".7"/>',
  cueclub: '<rect width="48" height="48" fill="url(#est-cueclub)"/><rect x="3" y="3" width="42" height="42" rx="7" fill="none" stroke="#7a4524" stroke-width="3"/><circle cx="40" cy="8" r="4.5" fill="#0b0b0b"/><path d="M7 41 L22 26" stroke="#e6c48c" stroke-width="3" stroke-linecap="round"/><path d="M7 41 L11 37" stroke="#3a1608" stroke-width="3.4" stroke-linecap="round"/><circle cx="23.2" cy="24.8" r="1.4" fill="#4a86c8"/><circle cx="28" cy="20" r="5" fill="#f5f1e6"/><circle cx="26.5" cy="18.4" r="1.4" fill="#ffffff"/><circle cx="34" cy="31" r="7" fill="#d42a2a"/><circle cx="34" cy="31" r="3" fill="#f5f1e6"/><circle cx="31.5" cy="28.4" r="1.6" fill="#ffffff" fill-opacity="0.6"/>',
  beatpad: '<rect width="48" height="48" fill="url(#est-beatpad)"/><rect x="6" y="6" width="36" height="36" rx="7" fill="#1a1030" opacity="0.55"/><rect x="9" y="9" width="6.5" height="6.5" rx="1.8" fill="#ff5d73"/><rect x="17.2" y="9" width="6.5" height="6.5" rx="1.8" fill="#ffffff" opacity="0.18"/><rect x="25.4" y="9" width="6.5" height="6.5" rx="1.8" fill="#ff5d73"/><rect x="33.6" y="9" width="6.5" height="6.5" rx="1.8" fill="#ffffff" opacity="0.18"/><rect x="9" y="17.2" width="6.5" height="6.5" rx="1.8" fill="#ffffff" opacity="0.18"/><rect x="17.2" y="17.2" width="6.5" height="6.5" rx="1.8" fill="#ffa94d"/><rect x="25.4" y="17.2" width="6.5" height="6.5" rx="1.8" fill="#ffffff" opacity="0.18"/><rect x="33.6" y="17.2" width="6.5" height="6.5" rx="1.8" fill="#ffa94d"/><rect x="9" y="25.4" width="6.5" height="6.5" rx="1.8" fill="#69db7c"/><rect x="17.2" y="25.4" width="6.5" height="6.5" rx="1.8" fill="#69db7c"/><rect x="25.4" y="25.4" width="6.5" height="6.5" rx="1.8" fill="#69db7c"/><rect x="33.6" y="25.4" width="6.5" height="6.5" rx="1.8" fill="#ffffff" opacity="0.18"/><rect x="9" y="33.6" width="6.5" height="6.5" rx="1.8" fill="#ffffff" opacity="0.18"/><rect x="17.2" y="33.6" width="6.5" height="6.5" rx="1.8" fill="#f783ac"/><rect x="25.4" y="33.6" width="6.5" height="6.5" rx="1.8" fill="#ffffff" opacity="0.18"/><rect x="33.6" y="33.6" width="6.5" height="6.5" rx="1.8" fill="#38d9c9"/><rect x="24.6" y="8.2" width="8.1" height="8.1" rx="2.2" fill="none" stroke="#ffffff" stroke-width="1.2" opacity="0.9"/>',
};
const gl = b => `<svg viewBox="0 0 24 24" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${b}</g></svg>`;
const GL = {
  snake: gl('<path d="M5 18h7a3 3 0 0 0 0-6H9a3 3 0 0 1 0-6h7"/><circle cx="19" cy="17" r="1.6"/>'),
  merge: gl('<rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><rect x="13" y="13" width="7" height="7" rx="1.5"/>'),
  solitaire: gl('<rect x="4" y="5" width="10" height="14" rx="1.6" transform="rotate(-10 9 12)"/><rect x="10" y="5" width="10" height="14" rx="1.6" transform="rotate(8 15 12)"/>'),
  blocks: gl('<path d="M4 20v-5h5v-5h5v10zM14 20h6v-5h-6M10 4h5v5h-5z"/>'),
  wingdash: gl('<circle cx="12" cy="12" r="5"/><path d="M7 13c2-1 4-.5 5 1M16.5 11.5l3.5.8-3.5 1.4"/>'),
  chess: gl('<path d="M7 20h10M8.5 17h8c.2-4-1-7-2.2-9.4l1-2.6-2.4 1C9.5 6.8 7.5 9 6.8 12l1.8 1 2.2-1.6c1 .2 1.6 0 2-.6-.8 2-3.3 3.8-4.3 6.2z"/>'),
  pixel: gl('<path d="M4 4h4v4H4zM10 4h4v4h-4zM16 4h4v4h-4zM4 10h4v4H4zM10 10h4v4h-4zM4 16h4v4H4z"/>'),
  stopwatch: gl('<circle cx="12" cy="13.5" r="7"/><path d="M12 13.5V9.5M10 3h4M18 6l1.5-1.5"/>'),
  sketch: gl('<path d="M3.5 17c2.5-5 4.5-8 6.5-6.5S8 16 10.5 16.5 15 10 17.5 10s.5 4.5 3 4.5"/>'),
  codepad: gl('<path d="M8.5 7.5L3.5 12l5 4.5M15.5 7.5l5 4.5-5 4.5M13.5 5l-3 14"/>'),
  piano: gl('<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M7.5 5v8M12 5v8M16.5 5v8M7.5 13v6M12 13v6M16.5 13v6"/>'),
  tictactoe: gl('<path d="M9 4v16M15 4v16M4 9h16M4 15h16"/>'),
  hollow: gl('<path d="M4 20V10l8-6 8 6v10z"/><circle cx="12" cy="12" r="2"/><path d="M12 14v3"/>'),
  turbo: gl('<path d="M9.5 4L4 20M14.5 4L20 20"/><path d="M12 6v2M12 11v3M12 17v3"/>'),
  starsiege: gl('<path d="M12 3l3 7 6 5v3l-6-1.5-1 2.5h-4l-1-2.5L3 18v-3l6-5z"/><path d="M12 9v4"/>'),
  bricks: gl('<rect x="3" y="4" width="5" height="3" rx="0.5"/><rect x="9.5" y="4" width="5" height="3" rx="0.5"/><rect x="16" y="4" width="5" height="3" rx="0.5"/><rect x="3" y="9" width="5" height="3" rx="0.5"/><rect x="16" y="9" width="5" height="3" rx="0.5"/><circle cx="13" cy="15" r="1.5"/><path d="M7 20h10"/>'),
  leap: gl('<path d="M4 4l4.5 5h7L20 4v8.5L12 20l-8-7.5z"/><path d="M9.5 12.5h.01M14.5 12.5h.01"/>'),
  bastion: gl('<path d="M6 20V9h12v11"/><path d="M6 9V5h3v2h2V5h2v2h2V5h3v4"/><path d="M10 20v-4a2 2 0 0 1 4 0v4"/><path d="M3 20h18"/>'),
  sudoku: gl('<rect x="4" y="4" width="16" height="16" rx="2.5"/><path d="M9.3 4v16M14.7 4v16M4 9.3h16M4 14.7h16"/>'),
  fiveletters: gl('<rect x="3" y="5" width="5" height="5" rx="1"/><rect x="9.5" y="5" width="5" height="5" rx="1"/><rect x="16" y="5" width="5" height="5" rx="1"/><rect x="3" y="13" width="5" height="5" rx="1"/><rect x="9.5" y="13" width="5" height="5" rx="1"/><path d="M16 20h5"/>'),
  cueclub: gl('<circle cx="15" cy="9" r="5"/><circle cx="15" cy="9" r="1.6"/><path d="M3 21l7.5-7.5"/>'),
  beatpad: gl('<rect x="4" y="4" width="7" height="7" rx="1.8"/><rect x="13" y="4" width="7" height="7" rx="1.8"/><rect x="4" y="13" width="7" height="7" rx="1.8"/><rect x="13" y="13" width="7" height="7" rx="1.8"/><path d="M7.5 7.5h.01M16.5 16.5h.01"/>'),
};
function mountDefs() {
  if ($('#est-defs')) return;
  const s = document.createElementNS(NS, 'svg');
  s.id = 'est-defs'; s.setAttribute('aria-hidden', 'true'); s.setAttribute('focusable', 'false');
  s.style.cssText = 'position:absolute;left:0;top:0;width:0;height:0;overflow:hidden;pointer-events:none';
  s.innerHTML = '<defs>' + Object.entries(GR).map(([k, [a, b]]) => `<linearGradient id="est-${k}" x1="0" y1="0" x2=".35" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`).join('') + '</defs>';
  document.body.prepend(s);
}
mountDefs();
/* Desktop/menu icon: the tile art on a rounded square. Phone tiles: the art full-bleed (era code clips it). */
const deskIcon = id => `<svg viewBox="0 0 48 48" aria-hidden="true"><defs><clipPath id="estc-${id}"><rect x="3" y="3" width="42" height="42" rx="10"/></clipPath></defs><g clip-path="url(#estc-${id})"><g transform="translate(3 3) scale(.875)">${ART[id]}</g></g><rect x="3.5" y="3.5" width="41" height="41" rx="9.6" fill="none" stroke="#000" stroke-opacity=".12"/></svg>`;
const tileIcon = id => `<svg viewBox="0 0 48 48" aria-hidden="true">${ART[id]}</svg>`;

/* ---------------------------------------------------------------- catalog */
const CAT = [
  { id: 'wingdash', name: 'Wing Dash', kind: 'game', genre: 'Arcade', c: '#2b86e6', size: [420, 640], o: 'p', rating: 4.6, count: '21K', mb: 3.1, rank: 1,
    tag: 'Tap to flap. Thread the pipes.', desc: 'One button, endless sky. Tap, click or press Space to flap, and slip through the gaps between the pipes. Every pipe is a point; touch one and the run is over. Simple to learn, very hard to put down.',
    news: 'Smoother flaps, a new dusk sky after 20 points, and your best score now shows on the start screen.' },
  { id: 'snake', name: 'Snake', kind: 'game', genre: 'Arcade', c: '#0f9a52', size: [460, 560], o: 'p', rating: 4.7, count: '34K', mb: 1.2, rank: 2,
    tag: 'The classic, silky smooth', desc: 'Guide the snake to the apples and grow longer with every bite. Don\'t hit the walls or your own tail. Swipe on a touch screen, or use the arrow keys or W A S D. The snake glides between cells at a steady 60 frames per second.',
    news: 'Swipe controls on phones, a gentler start speed and a saved high score.' },
  { id: 'merge', name: 'Merge 2048', kind: 'game', genre: 'Puzzle', c: '#f08a3c', size: [420, 600], o: 'p', rating: 4.8, count: '48K', mb: 0.9, rank: 3,
    tag: 'Slide, merge, reach 2048', desc: 'Slide the tiles with a swipe or the arrow keys. Two tiles with the same number merge into one. Plan ahead, keep your biggest tile in a corner and try to reach the 2048 tile, then keep going.',
    news: 'Undo the last move once per game, and smoother tile animations.' },
  { id: 'solitaire', name: 'Solitaire', kind: 'game', genre: 'Card', c: '#0b5f35', size: [780, 600], o: 'l', rating: 4.7, count: '57K', mb: 2.4, rank: 4,
    tag: 'Klondike with a bouncing finish', desc: 'The patience game everyone knows. Drag cards to build down in alternating colours and move every card to the four foundations. Double-click (or double-tap) a card to send it home. Draw one card or three, and watch the cards bounce when you win.',
    news: 'Draw-three mode, auto-finish when every card is face up, and the bouncing win animation.' },
  { id: 'blocks', name: 'Block Drop', kind: 'game', genre: 'Puzzle', c: '#3b3fc2', size: [460, 640], o: 'p', rating: 4.6, count: '29K', mb: 1.6, rank: 5,
    tag: 'Stack falling blocks, clear lines', desc: 'Seven shapes fall into a well ten cells wide. Move and rotate them to fill whole rows, which then clear. Clear several at once for a bigger score. The pace speeds up every ten lines. Arrow keys, Space to drop, or swipe and tap on a touch screen.',
    news: 'Ghost piece, hold slot and a next-piece preview.' },
  { id: 'chess', name: 'Chess', kind: 'game', genre: 'Board', c: '#3a3f4b', size: [560, 660], o: 'p', rating: 4.5, count: '12K', mb: 1.1, rank: 6,
    tag: 'Play the computer, move by move', desc: 'A full game of chess with every rule: castling, en passant, promotion, check, checkmate and stalemate. Tap or drag a piece to see where it can go. The computer thinks a few moves ahead; choose Easy or Normal.',
    news: 'Undo a move, flip the board and pick the level.' },
  { id: 'tictactoe', name: 'Tic-tac-toe', kind: 'game', genre: 'Board', c: '#1a5cff', size: [380, 520], o: 'p', rating: 4.3, count: '9K', mb: 0.3, rank: 7,
    tag: 'Three in a row against the computer', desc: 'Noughts and crosses against a computer that never gets tired. On Hard it plays perfectly, so the best you can do is a draw. On Easy it makes mistakes. Use the mouse, touch or the number keys 1 to 9.',
    news: 'An Easy level and a running score.' },
  { id: 'pixel', name: 'Pixel Studio', kind: 'app', genre: 'Graphics & Design', c: '#ff6a88', size: [820, 600], o: 'l', rating: 4.7, count: '15K', mb: 2.2, rank: 1,
    tag: 'Draw pixel art, layer by layer', desc: 'A pixel-art editor with a pencil, eraser, bucket fill, line, rectangle, eyedropper and mirror drawing. Pick a canvas from 16 to 64 pixels, zoom in, undo and redo, and save the art as a PNG in Files or download it.',
    news: 'Mirror mode, a 64 × 64 canvas and a bigger palette.' },
  { id: 'sketch', name: 'Sketchpad', kind: 'app', genre: 'Productivity', c: '#5b5bf0', size: [820, 560], o: 'l', rating: 4.5, count: '11K', mb: 1.0, rank: 2,
    tag: 'A whiteboard for quick ideas', desc: 'An endless-feeling whiteboard: draw with smooth pen strokes, a highlighter, shapes, text and sticky notes. Pinch or scroll to zoom, undo anything, and export the board as an image.',
    news: 'Sticky notes, the highlighter and smoother pen strokes.' },
  { id: 'codepad', name: 'Code Pad', kind: 'app', genre: 'Developer Tools', c: '#34345a', size: [940, 600], o: 'l', rating: 4.8, count: '7K', mb: 0.8, rank: 3,
    tag: 'HTML, CSS and JS with a live preview', desc: 'Write HTML, CSS and JavaScript and see the result as you type. The preview runs in a locked-down sandbox, and console messages show up underneath. Start from a template, and your code is saved in this browser.',
    news: 'Console output, templates and a run-on-type toggle.' },
  { id: 'piano', name: 'Piano', kind: 'app', genre: 'Music', c: '#4b2fd6', size: [820, 420], o: 'l', rating: 4.6, count: '13K', mb: 0.6, rank: 4,
    tag: 'Play with your fingers or your keyboard', desc: 'Two octaves of piano with warm, soft tones made live in your browser. Play with the mouse, with several fingers at once, or with your computer keyboard (A to K for the white keys). Switch the sound, record a tune and play it back.',
    news: 'Recording and playback, three sounds and a sustain pedal.' },
  { id: 'stopwatch', name: 'Stopwatch & Timer', kind: 'app', genre: 'Utilities', c: '#ff5e1a', size: [400, 560], o: 'p', rating: 4.7, count: '18K', mb: 0.4, rank: 5,
    tag: 'Laps to the hundredth, and timers', desc: 'A precise stopwatch with lap times (fastest and slowest highlighted) and a countdown timer with quick presets and a chime when it ends. Both keep running while you use other apps.',
    news: 'Quick timer presets and lap highlights.' },
  { id: 'hollow', name: 'Hollow Manor', kind: 'game', genre: 'Action', c: '#3a0d0d', size: [860, 560], o: 'l', rating: 4.8, count: '26K', mb: 4.6, rank: 8,
    tag: 'Survive the night. Find the fuses. Escape.', desc: 'Wake in a sealed country manor during a storm and hunt for three fuses to power the gate, exploring dark halls by flashlight while hollow creatures shuffle after you. Ration your revolver rounds and tonics, unlock the brass, silver and iron doors, and save your progress at the typewriter in the quiet room. Desktop: W S to move, A D to strafe, Q E, the arrows or a mouse drag to look, Space or click to shoot, R to reload, F to use, H for a tonic, Tab for the bag and P to pause. Phone: left stick to move, drag anywhere else to look, plus Shoot and Use buttons.',
    news: 'New: a full first-person survival horror adventure with Easy and Normal modes, a typewriter save room and a storm you can hear.' },
  { id: 'turbo', name: 'Turbo Lanes', kind: 'game', genre: 'Racing', c: '#e2483c', size: [860, 540], o: 'l', rating: 4.7, count: '19K', mb: 3.4, rank: 9,
    tag: 'Beat the clock, pass the pack, hit nitro', desc: 'A pseudo-3D arcade racer with curves and hills across three stages: Seabreeze Coast by day, Ember Mesa at sunset and Voltline City at night. Pass seven rivals and dodge slow traffic, reach checkpoints to add time, and save nitro for the straights. Arrows or W A S D steer, accelerate and brake, Space fires nitro and P pauses. On phones, steering pads sit on the left and gas, brake and nitro buttons on the right, with optional auto gas.',
    news: 'Three stages, seven rivals, nitro boosts, and your best time saved for each stage.' },
  { id: 'starsiege', name: 'Star Siege', kind: 'game', genre: 'Arcade', c: '#1b1f5e', size: [440, 660], o: 'p', rating: 4.6, count: '14K', mb: 2.9, rank: 10,
    tag: 'Blast through 20 waves and four flagships', desc: 'Defend the Lumen Reach in a fast vertical space shooter. Fight through 20 waves of enemy formations, grab spread shot, rapid fire, shields and bombs, chain kills for up to an x8 score multiplier, and take down a giant flagship every fifth wave. Drag with the mouse or a finger to fly while your ship fires on its own, or use the arrow keys or W A S D. Space or the bomb button clears the sky, and P pauses.',
    news: 'New: four flagship boss fights with three attack phases each, plus an endless mode after you clear wave 20.' },
  { id: 'bricks', name: 'Brick Breaker', kind: 'game', genre: 'Arcade', c: '#c2410c', size: [440, 640], o: 'p', rating: 4.6, count: '12K', mb: 2.1, rank: 11,
    tag: '20 hand-made walls, lasers and chain blasts', desc: 'Smash through 20 hand-made walls of bricks that take 1 to 3 hits, dodge metal blocks that never break, and set off blast bricks that wipe out their neighbours. Catch the falling capsules for a wide paddle, multi-ball, slow ball, lasers, a sticky paddle or an extra life, and keep a combo going for bigger scores. Move with the mouse, the arrow keys or by dragging anywhere on a touch screen. Click, tap or press Space to launch, and P pauses. Your unlocked levels and best score are saved.',
    news: 'New: 20 hand-made levels, six power-ups, chain blast bricks and a level select that remembers your progress.' },
  { id: 'leap', name: 'Leap Quest', kind: 'game', genre: 'Adventure', c: '#2f9e44', size: [860, 520], o: 'l', rating: 4.7, count: '16K', mb: 3.2, rank: 12,
    tag: 'Leap, bop and find every Sun Shard', desc: 'Run and leap with Tamo the fox through six handmade levels across Sunny Meadow and Ember Hollow. Bop bugs, ride sliding and rising platforms, bounce on springs, dash over crumbling blocks and lava, and hunt the three Sun Shards hidden in every level. Arrows or A and D run, Space, Up or W jumps (hold for higher), P pauses. On phones you get big on-screen arrow and jump buttons.',
    news: 'Six levels in two worlds, with springs, crumbling blocks, moving platforms, checkpoints and a level select that saves your shards and best times.' },
  { id: 'bastion', name: 'Bastion Line', kind: 'game', genre: 'Strategy', c: '#5c3d1e', size: [900, 600], o: 'l', rating: 4.7, count: '11K', mb: 3.5, rank: 13,
    tag: 'Build towers, hold the road for 20 waves', desc: 'A tower-defense game with three maps (Meadow Ford, Ashen Pass and Frostmere) and 20 waves each. Build Arrow, Cannon, Frost and Storm towers, upgrade each one twice, sell them or change who they target, and stop runners, armored foes, flyers and the huge Gravemaw boss before they reach your keep. Pick a tower card (keys 1-4), then click a free tile to build it. On a phone, tap a tile once to preview and again to build. Space starts the next wave, F switches to x2 speed and P pauses.',
    news: 'New: three maps with 20 waves each, four upgradable towers, a boss that calls in Skitters when hurt, x2 speed, and your best wave saved for every map.' },
  { id: 'sudoku', name: 'Sudoku', kind: 'game', genre: 'Puzzle', c: '#2563eb', size: [440, 640], o: 'p', rating: 4.8, count: '22K', mb: 1.9, rank: 14,
    tag: 'Fresh puzzles with exactly one answer', desc: 'Every puzzle is built on your device and checked to have exactly one answer, at four levels from Easy to Expert. Tap a cell, then a number on the pad, or use the keys 1 to 9, the arrows and Backspace. Notes mode (N) pencils in candidates, and the board highlights matching numbers and the row, column and box you are in. You also get undo, three hints per puzzle, an optional mistake check and a timer with best times, and your puzzle saves after every move.',
    news: 'New: four levels graded by the logic each needs, smart notes that clear themselves, and a confetti wave when you finish a puzzle.' },
  { id: 'fiveletters', name: 'Five Letters', kind: 'game', genre: 'Word', c: '#16a34a', size: [420, 660], o: 'p', rating: 4.7, count: '31K', mb: 1.4, rank: 15,
    tag: 'Guess the hidden word in six tries', desc: 'Crack a secret five-letter word in six guesses. Green tiles mean the right letter in the right spot, amber means the letter is in the word but somewhere else. Play the Daily puzzle that everyone shares, or endless Practice where the word pool gets harder as your streak grows. Type on your keyboard (Enter to submit, Backspace to delete) or tap the on-screen keys, then share your coloured result grid.',
    news: 'New daily puzzle every midnight, plus streak stats, a guess chart, strict mode and high contrast colours.' },
  { id: 'cueclub', name: 'Cue Club', kind: 'game', genre: 'Sports', c: '#0f5132', size: [900, 560], o: 'l', rating: 4.5, count: '9K', mb: 3.0, rank: 16,
    tag: 'Eight-ball pool with real rolling physics', desc: 'Rack up a game of eight-ball on a felt table with wood rails, angled pocket jaws and balls that really roll. Play the computer on Easy or Hard, or pass the device for 2 players, with full solids and stripes rules, fouls and ball in hand. Aim with the mouse or a finger, then pull back from the cue ball and let go to shoot, or drag the power bar. Keys: Left and Right aim (Shift for fine), Up and Down power, Space shoots, P pauses.',
    news: 'New: a Hard computer that plans its position, a guide line that shows where both balls go, and three cloth colours.' },
  { id: 'beatpad', name: 'Beat Pad', kind: 'app', genre: 'Music', c: '#7c3aed', size: [880, 520], o: 'l', rating: 4.7, count: '8K', mb: 2.6, rank: 6,
    tag: 'Make beats on a live drum machine', desc: 'An 8 track, 16 step drum machine where every kick, snare, hat and bass note is synthesised live, with four pattern slots, swing, tempo from 60 to 180, mute, solo and level for each track. Tap or click steps and drag along a row to paint them. Hold or right-click a step to add an accent, or to pick a bass note. Switch to Pads to finger-drum on a 4x4 grid (keys 1-4, Q-R, A-F, Z-V) and turn on Rec to snap your hits into the loop. Space plays and stops, the arrow keys change tempo and pattern, and Export WAV saves a seamless loop file.',
    news: 'New: four ready-made grooves, three sound kits, a pattern chain mode and one-tap WAV export of your loop.' },
];
const BY = Object.fromEntries(CAT.map(a => [a.id, a]));
const DEV = 'ErrorOS Labs';
const REVIEWS = {
  wingdash: [['Ten more minutes…', 5, 'pixelpilot', 'Said that an hour ago. The flap feels exactly right.'], ['Hard but fair', 4, 'm.tanaka', 'Took me twenty tries to pass ten pipes. Love the dusk sky.']],
  snake: [['Smooth!', 5, 'retro_rae', 'The gliding movement makes it feel brand new. Swipes are very responsive.'], ['Nostalgia', 5, 'old-phone-fan', 'Exactly how I remember it, only nicer.']],
  merge: [['My commute game', 5, 'lena.k', 'Corner strategy for the win. Undo saved me twice.'], ['Addictive', 4, 'dave_r', 'Got to 4096 once. Haven\'t slept since.']],
  solitaire: [['The bouncing cards!', 5, 'grandma_jo', 'Double-tap to send cards home is a great touch.'], ['Classic', 4, 'cardsharp', 'Draw three is properly hard. Drag and drop is smooth.']],
  blocks: [['Instant classic', 5, 'linebreaker', 'Ghost piece and hold slot make it feel modern.'], ['Great on phone', 4, 'sam.w', 'Swipe to move, tap to rotate. Works better than expected.']],
  chess: [['Good sparring partner', 4, 'knightowl', 'Normal mode punishes blunders. Easy is good for learning.'], ['All the rules', 5, 'e4e5', 'Castling, en passant, promotion. Nice clean board.']],
  tictactoe: [['Can\'t beat it', 4, 'kiddo', 'Hard mode never loses. Easy mode is fun for my little brother.'], ['Cute', 4, 'noor', 'Simple and quick.']],
  pixel: [['Perfect for sprites', 5, 'tinyart', 'Mirror mode is great for characters. Exports crisp PNGs.'], ['Lovely', 5, 'm_ochre', 'Bucket fill and eyedropper make it a real tool.']],
  sketch: [['My planning board', 5, 'proj.mgr', 'Sticky notes plus pen is all I need.'], ['Smooth ink', 4, 'doodler', 'Strokes look really good, even with a mouse.']],
  codepad: [['Great for teaching', 5, 'ms.rivera', 'Students see the result instantly. The console helps a lot.'], ['Handy', 5, 'dev_dan', 'Quick place to try a CSS idea.']],
  piano: [['Plays chords!', 5, 'keys4days', 'Multi-touch works, and the soft sound is lovely.'], ['Fun', 4, 'beginner_b', 'Recording my little tunes is great.']],
  stopwatch: [['Just works', 5, 'runner_k', 'Fastest and slowest laps are easy to spot.'], ['Clean', 4, 'chef_t', 'Timer presets are perfect for the kitchen.']],
  hollow: [['Played it with the lights off', 5, 'nightowl_88', 'The pantry moment made me drop my phone. The heartbeat line in the corner is a genius touch.'], ['Proper old school horror', 5, 'creaky.floor', 'Few bullets, a typewriter save room and a bell headed monster in the chapel. Easy mode got me through my first run.']],
  turbo: [['Pure arcade joy', 5, 'gearhead_gia', 'The neon city stage at night looks unreal. Nitro on a long straight feels amazing.'], ['Tense to the last second', 4, 'lapcounter', 'Voltline City took me a dozen tries. Every checkpoint felt like a rescue.']],
  starsiege: [['Boss fights are wild', 5, 'nova_pilot', 'The spiral attack on the second flagship took me ten tries. Totally worth it.'], ['Great on my phone', 4, 'commuter_kai', 'Drag to fly is smooth and my finger never covers the ship. Saving bombs for the bosses is the trick.']],
  bricks: [['Chain blasts are so good', 5, 'brickfan_88', 'Level 12 is pure chaos in the best way. The laser plus multi-ball combo feels amazing.'], ['Great on my phone', 4, 'lunch.break.gamer', 'Dragging anywhere to move the paddle works really well. I am stuck on The Core though.']],
  leap: [['Pure joy', 5, 'hopscotch_mia', 'The jump feels so tight and fair. Found all 18 shards and I still want more levels.'], ['Great on my phone', 4, 'dad.of.three', 'Big buttons and a smooth camera. Magma Run had my kids yelling at the screen.']],
  bastion: [['One more wave', 5, 'keepwarden', 'Frost plus Storm on the corner is my combo. The boss fight on wave ten got my heart racing.'], ['Great on my phone', 4, 'tdfan_88', 'Tap twice to build works really well. Frostmere is properly hard, still stuck on wave 17.']],
  sudoku: [['My morning coffee ritual', 5, 'gridwise_ana', 'Notes clear themselves when I place a number. The confetti wave at the end never gets old.'], ['Expert means expert', 4, 't.okafor', 'Hard and Expert really need pairs and pointing. Every puzzle feels fair and has one answer.']],
  fiveletters: [['My morning coffee ritual', 5, 'wordnerd_ali', 'Daily puzzle with my tea every day. The flip animation is so satisfying and my streak is at 23.'], ['Practice mode is dangerous', 5, 'j.okafor', 'Said one more word about forty words ago. Strict mode keeps me honest.']],
  cueclub: [['Feels like a real table', 5, 'bankshot_bo', 'The balls roll with their numbers turning and the cushions bounce just right. Hard mode plays position like a pro.'], ['Perfect on my phone', 4, 'felt.and.chalk', 'The table stands upright on my phone and pulling back from the cue ball is easy. Easy mode is great for learning the rules.']],
  beatpad: [['Pocket drum machine', 5, 'loopsmith', 'Built a whole groove on the bus. The swing knob makes the hats feel human and the WAV export loops perfectly.'], ['Finger drumming heaven', 5, 'padtapper_j', 'Pads mode with Rec on is so much fun. My hits snap right into the pattern and the bass notes sound fat.']],
};

/* ---------------------------------------------------------------- registry and install state */
const KEY = 'store.installed';
const installed = () => (store.get(KEY, []) || []).filter(id => BY[id]);
const isInst = id => installed().includes(id);
const loaded = {};
const mods = () => (window.ErrorOSStoreApps = window.ErrorOSStoreApps || {});
function loadMod(id) {
  if (mods()[id]) return Promise.resolve();
  return loaded[id] || (loaded[id] = new Promise((res, rej) => {
    const s = document.createElement('script'); s.src = `games/${id}.js`; s.async = true;
    s.onload = () => mods()[id] ? res() : rej(new Error('missing')); s.onerror = () => { delete loaded[id]; s.remove(); rej(new Error('load')); };
    document.head.append(s);
  }));
}
function renderer(id) {
  return (el, ctx) => {
    el.classList.add('st-host'); if (!onPhone()) el.style.padding = '0';
    const root = h('div', { class: `st-app st-app-${id} st-f-${fam()}` + (onPhone() ? ' st-phone' : ''), tabindex: '-1' });
    el.append(root);
    const go = () => { root.replaceChildren(); try { mods()[id](root, kit(id, root, ctx)); } catch (err) { console.warn('Store app failed', id, err); fail(); } };
    const fail = () => root.replaceChildren(h('div', { class: 'st-loadfail' }, h('p', {}, `${BY[id].name} could not load.`), h('button', { class: 'st-btn', type: 'button', onclick: () => { root.replaceChildren(spin()); loadMod(id).then(go, fail); } }, 'Try again')));
    const spin = () => h('div', { class: 'st-loading' }, h('span', { class: 'st-spinner' }));
    if (mods()[id]) return go();
    root.append(spin());
    loadMod(id).then(go, fail);
  };
}
function register(id) {
  const a = BY[id]; if (!a) return;
  if (!APPS[id]) APPS[id] = { name: a.name, c: a.c, size: a.size, render: renderer(id), store: true };
  if (!APP_ORDER.includes(id)) APP_ORDER.push(id);
}
/* icons for every catalog app (installed or not): desktop art, phone tiles, white glyphs */
const EI = window.ErrorOSIcons;
CAT.forEach(a => {
  ICON[a.id] = deskIcon(a.id); GLYPH[a.id] = GL[a.id];
  if (EI) { EI.default[a.id] = ICON[a.id]; EI.tile[a.id] = ART[a.id]; }
});
/* the store itself */
APPS.store = { get name() { return fam() === 'win' ? 'Store' : 'App Shop'; }, c: '#3b82f6', size: [1000, 660], render: (el, ctx) => Store(el, ctx) };
if (!APP_ORDER.includes('store')) APP_ORDER.push('store');
installed().forEach(register);
/* where the store shows up by default, like the real systems */
(() => {
  const add = (list, id, at) => { if (!list || list.includes(id)) return; if (at == null || at > list.length) list.push(id); else list.splice(at, 0, id); };
  ['2021', '2027'].forEach(k => { const c = DESK_CFG[k]; if (!c) return; if (c.pinned && !c.pinned.includes('store')) { c.pinned.splice(4, 0, 'store'); const i = c.pinned.indexOf('about'); if (i >= 0) c.pinned.splice(i, 1); } add(c.pins, 'store'); });
  const c15 = DESK_CFG['2015']; if (c15) { add(c15.pins, 'store'); const t = c15.tiles && c15.tiles[1]; if (t && !t[1].some(x => x[0] === 'store')) t[1].push(['store', 'm']); }
  const m20 = DESK_CFG.m2020; if (m20 && m20.dock && !m20.dock.includes('store')) m20.dock.splice(Math.max(0, m20.dock.indexOf('settings')), 0, 'store');
  Object.values(PHONE_CFG).forEach(p => add(p.grid, 'store'));
})();

/* ---------------------------------------------------------------- phone home screens: icons for installed apps */
const CAP = { i2007: 16, i2013: 20, p2009: 16, p2011: 16, p2014: 20, p2023: 20 };
const phoneScreen = () => { const st = $('#phonestage'); return st && !st.hidden ? $('.screen', st) : null; };
const iosHidden = id => { const L = store.get('iw.layout.' + era().id, null); return !!(L && L.x && L.x.includes(id)); };
function makeIcon(id, proto) {
  const a = APPS[id];
  const b = h('button', { class: 'p-app-ic', type: 'button', 'data-app': id, 'aria-label': a.name },
    h('span', { class: 'ic', html: `<i class="art">${ICON[id]}</i><i class="gl">${GLYPH[id] || ICON[id]}</i>` }), h('span', { class: 'lbl' }, a.name));
  if (proto) b.style.cssText = proto.style.cssText;
  b.style.setProperty('--c', a.c);
  b.onclick = () => API.Phone.open(id, null, b);
  return b;
}
function placeIcon(id, pop) {
  const scr = phoneScreen(); if (!scr || !APPS[id]) return null;
  const home = $('.p-home', scr); if (!home) return null;
  const have = $(`.p-pages .p-app-ic[data-app="${id}"], .p-dock .p-app-ic[data-app="${id}"]`, home);
  if (have) return have;
  const pages = $('.p-pages', home); if (!pages) return null;
  const cap = CAP[era().id] || 24;
  const grids = $$(':scope > .p-grid', pages);
  let g = grids.find(x => x.querySelectorAll(':scope > .p-app-ic, :scope > [class*="folder"]').length < cap);
  if (!g) {
    g = h('div', { class: 'p-grid' });
    pages.insertBefore(g, $(':scope > .p-wpage', pages));
    const dots = $('.p-dots', home); if (dots) dots.append(h('i'));
  }
  const proto = $('.p-app-ic[data-app]', g) || $('.p-pages .p-app-ic[data-app]', home);
  const b = makeIcon(id, proto);
  b.style.setProperty('--i', g.children.length);
  g.append(b);
  if (pop) { b.classList.add('st-pending'); pendingPop.add(b); }
  return b;
}
const pendingPop = new Set();
function flushPops() {
  const st = $('#phonestage'); if (!st || !pendingPop.size || $('.p-appview', st) || st.classList.contains('on-lock')) return;
  const list = [...pendingPop].filter(b => b.isConnected); pendingPop.clear();
  if (!list.length) return;
  const b = list[list.length - 1], pages = b.closest('.p-pages'), g = b.closest('.p-grid');
  const idx = pages ? [...pages.children].indexOf(g) : -1;
  if (pages && idx >= 0 && Math.abs(pages.scrollLeft - idx * pages.clientWidth) > 4) { if (pages._go) pages._go(idx); else pages.scrollTo({ left: idx * pages.clientWidth, behavior: calm() ? 'auto' : 'smooth' }); }
  setTimeout(() => list.forEach((x, i) => {
    x.classList.remove('st-pending');
    if (calm()) return;
    x.animate([{ transform: 'scale(.2)', opacity: 0 }, { transform: 'scale(1.12)', opacity: 1, offset: .6 }, { transform: 'scale(.97)', offset: .82 }, { transform: 'scale(1)', opacity: 1 }], { duration: 520, delay: i * 70, easing: 'cubic-bezier(.3,.7,.4,1)' });
  }), idx > 0 ? 380 : 120);
}
new MutationObserver(() => { if (pendingPop.size) flushPops(); }).observe(document.getElementById('phonestage'), { attributes: true, attributeFilter: ['class'], childList: true, subtree: false });
function refreshDrawer() { const q = $('#phonestage .p-drawer .dr-search'); if (q) q.dispatchEvent(new Event('input')); }
function placeAll() {
  if (!phoneScreen()) return;
  ['store', ...installed()].forEach(id => { if (!(era().os === 'i' && iosHidden(id))) placeIcon(id, false); });
}
const P = API.Phone, build0 = P.build;
P.build = function (...a) { const r = build0.apply(this, a); queueMicrotask(placeAll); return r; };

/* ---------------------------------------------------------------- install / uninstall */
const busy = new Map(); // id -> { t0, timer }
const INSTALL_MS = 1500;
function startInstall(id) {
  if (isInst(id) || busy.has(id)) return;
  sfx('tap', 'light');
  const b = { t0: performance.now() };
  b.timer = setTimeout(() => { busy.delete(id); install(id); }, calm() ? 400 : INSTALL_MS);
  busy.set(id, b); sync(id);
  loadMod(id).catch(() => {}); // warm the app file while the ring fills
}
function cancelInstall(id) { const b = busy.get(id); if (!b) return; clearTimeout(b.timer); busy.delete(id); sync(id); }
function install(id) {
  if (!BY[id]) return;
  if (!isInst(id)) store.set(KEY, [...installed(), id]);
  ['i2017', 'i2025', 'i2027', 'i2013', 'i2007'].forEach(e => { const L = store.get('iw.layout.' + e, null); if (L && L.x && L.x.includes(id)) { L.x = L.x.filter(x => x !== id); store.set('iw.layout.' + e, L); } });
  register(id);
  if (phoneScreen()) { placeIcon(id, true); refreshDrawer(); }
  else if (fam() === 'win') API.toast(`${BY[id].name} is installed`);
  sfx('notify', 'success');
  sync(id);
  document.dispatchEvent(new CustomEvent('erroros:store', { detail: { id, installed: true } }));
}
function uninstall(id) {
  if (!BY[id]) return;
  cancelInstall(id);
  store.set(KEY, installed().filter(x => x !== id));
  const i = APP_ORDER.indexOf(id); if (i >= 0) APP_ORDER.splice(i, 1);
  store.set('recentApps', (store.get('recentApps', []) || []).filter(x => x !== id));
  $$(`#windows .window[data-app="${id}"] .wbtn.close`).forEach(b => b.click());
  const st = $('#phonestage');
  if (st && !st.hidden) {
    if ($(`.p-appview[data-app="${id}"]`, st)) API.Phone.home();
    $$(`.p-app-ic[data-app="${id}"]`, st).forEach(b => {
      if (calm() || !b.getClientRects().length) return b.remove();
      b.animate([{ transform: 'scale(1)', opacity: 1 }, { transform: 'scale(.2)', opacity: 0 }], { duration: 220, easing: 'ease-in', fill: 'forwards' }).onfinish = () => b.remove();
    });
    setTimeout(refreshDrawer, 240);
  }
  sfx('trash');
  sync(id);
  document.dispatchEvent(new CustomEvent('erroros:store', { detail: { id, installed: false } }));
}
function openApp(id) { if (!isInst(id)) return; sfx(null, 'light'); if (onPhone()) API.Phone.open(id); else API.Desk.open(id); }

/* ---------------------------------------------------------------- the Get / Open button (all copies stay in sync) */
const RING = '<span class="st-ring" aria-hidden="true"><span class="st-rh st-rh-r"><i></i></span><span class="st-rh st-rh-l"><i></i></span><b class="st-stop"></b></span>';
const getLabel = () => ({ win: 'Get', droid: 'Install', mac: 'Get', ios: 'Get' })[fam()];
function getBtn(id, big) {
  const b = h('button', { class: 'st-get' + (big ? ' big' : ''), type: 'button', 'data-id': id });
  b.addEventListener('click', e => {
    e.stopPropagation();
    if (isInst(id)) openApp(id); else if (busy.has(id)) cancelInstall(id); else startInstall(id);
  });
  paint(b);
  return b;
}
function paint(b) {
  const id = b.dataset.id, a = BY[id], inst = isInst(id), job = busy.get(id);
  const st = inst ? 'open' : job ? 'busy' : 'get';
  if (b.dataset.st === st) return;
  b.dataset.st = st;
  if (st === 'busy') {
    b.innerHTML = RING; b.setAttribute('aria-label', `Installing ${a.name}. Press to cancel`);
    const left = Math.max(0, INSTALL_MS - (performance.now() - job.t0)), done = 1 - left / INSTALL_MS;
    const r = $('.st-rh-r i', b), l = $('.st-rh-l i', b), dur = calm() ? 400 : INSTALL_MS;
    // two half-rings rotate in turn: a progress ring drawn with transforms only
    const kf = (el, from, to, delay, d) => el.animate([{ transform: `rotate(${from}deg)` }, { transform: `rotate(${to}deg)` }], { duration: d, delay, fill: 'both', easing: 'linear' });
    const half = dur / 2, el0 = done * dur;
    if (el0 < half) { kf(r, 180 * (el0 / half), 180, 0, half - el0); kf(l, 0, 180, half - el0, half); }
    else { kf(r, 180, 180, 0, 1); kf(l, 180 * ((el0 - half) / half), 180, 0, dur - el0); }
  } else {
    b.textContent = st === 'open' ? 'Open' : getLabel();
    b.setAttribute('aria-label', (st === 'open' ? 'Open ' : getLabel() + ' ') + a.name);
    if (st === 'open' && b.isConnected && !calm()) b.animate([{ transform: 'scale(.86)', opacity: .4 }, { transform: 'scale(1)', opacity: 1 }], { duration: 260, easing: 'cubic-bezier(.3,1.4,.5,1)' });
  }
}
function sync(id) { $$(`.st-get[data-id="${id}"]`).forEach(paint); $$(`.st-uninst[data-id="${id}"]`).forEach(x => { x.hidden = !isInst(id); }); }

/* ---------------------------------------------------------------- screenshots, drawn the way each app looks */
const rnd = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
const rr = (g, x, y, w, hh, r) => { g.beginPath(); g.roundRect ? g.roundRect(x, y, w, hh, r) : g.rect(x, y, w, hh); };
const FONT = 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';
const txt = (g, s, x, y, sz, col, wt = 700, al = 'left') => { g.font = `${wt} ${sz}px ${FONT}`; g.fillStyle = col; g.textAlign = al; g.textBaseline = 'middle'; g.fillText(s, x, y); };
const TILEC = { 2: '#eee4da', 4: '#ede0c8', 8: '#f2b179', 16: '#f59563', 32: '#f67c5f', 64: '#f65e3b', 128: '#edcf72', 256: '#edcc61', 512: '#edc850', 1024: '#edc53f', 2048: '#edc22e' };
const SHOT = {
  wingdash(g, w, hh, k) {
    const sky = g.createLinearGradient(0, 0, 0, hh); sky.addColorStop(0, k === 2 ? '#3b3f8f' : '#62c6ff'); sky.addColorStop(1, k === 2 ? '#ff9a6b' : '#c9f0ff'); g.fillStyle = sky; g.fillRect(0, 0, w, hh);
    g.fillStyle = 'rgba(255,255,255,.75)'; [[40, 80, 26], [170, 130, 20], [90, 200, 16]].forEach(([x, y, r]) => { g.beginPath(); g.arc(x, y, r, 0, 7); g.arc(x + r, y + 4, r * .8, 0, 7); g.arc(x - r, y + 6, r * .7, 0, 7); g.fill(); });
    const pipes = [[w * .2, hh * (.32 + k * .05)], [w * .72, hh * (.5 - k * .06)], [w * 1.2, hh * .4]];
    pipes.forEach(([x, gy]) => { [[0, gy - 70], [gy + 70, hh]].forEach(([y0, y1]) => { g.fillStyle = '#43b649'; g.fillRect(x - 24, y0, 48, y1 - y0); g.fillStyle = '#2e9a3a'; g.fillRect(x - 28, y0 === 0 ? y1 - 18 : y0, 56, 18); g.fillStyle = 'rgba(255,255,255,.25)'; g.fillRect(x - 18, y0, 6, y1 - y0); }); });
    g.fillStyle = '#ffe08a'; g.fillRect(0, hh - 50, w, 50); g.fillStyle = '#59c34a'; g.fillRect(0, hh - 56, w, 10);
    const bx = w * .42, by = hh * (.42 + k * .04);
    g.save(); g.translate(bx, by); g.rotate(-.3); g.fillStyle = '#ffd12e'; g.beginPath(); g.arc(0, 0, 17, 0, 7); g.fill(); g.fillStyle = '#fff4c2'; g.beginPath(); g.ellipse(-8, 4, 9, 6, -.3, 0, 7); g.fill();
    g.fillStyle = '#fff'; g.beginPath(); g.arc(7, -6, 6, 0, 7); g.fill(); g.fillStyle = '#1d2430'; g.beginPath(); g.arc(9, -6, 3, 0, 7); g.fill(); g.fillStyle = '#ff7a1a'; g.beginPath(); g.moveTo(13, 2); g.lineTo(25, 4); g.lineTo(13, 9); g.fill(); g.restore();
    txt(g, String([7, 12, 23][k]), w / 2, 60, 46, '#fff', 800, 'center');
  },
  snake(g, w, hh, k) {
    g.fillStyle = '#0e2418'; g.fillRect(0, 0, w, hh); const n = 12, cs = w / n, rows = Math.floor((hh - 50) / cs), oy = 50;
    for (let y = 0; y < rows; y++) for (let x = 0; x < n; x++) { g.fillStyle = (x + y) % 2 ? '#14301f' : '#183824'; g.fillRect(x * cs, oy + y * cs, cs, cs); }
    txt(g, 'Score ' + [12, 27, 41][k], 14, 26, 18, '#d9ffe6', 700);
    txt(g, 'Best ' + [41, 41, 41][k], w - 14, 26, 16, '#8fd8a8', 600, 'right');
    const paths = [[[2, 8], [3, 8], [4, 8], [5, 8], [5, 7], [5, 6], [6, 6], [7, 6], [8, 6]], [[1, 3], [2, 3], [3, 3], [4, 3], [4, 4], [4, 5], [4, 6], [5, 6], [6, 6], [7, 6], [7, 7], [7, 8], [8, 8], [9, 8], [9, 9]], [[2, 12], [2, 11], [2, 10], [3, 10], [4, 10], [5, 10], [6, 10], [6, 9], [6, 8], [6, 7], [7, 7], [8, 7], [9, 7], [9, 6], [9, 5], [9, 4], [8, 4], [7, 4], [6, 4]]][k];
    g.lineCap = g.lineJoin = 'round'; g.strokeStyle = '#3ee07a'; g.lineWidth = cs * .78; g.beginPath(); paths.forEach(([x, y], i) => { const px = x * cs + cs / 2, py = oy + y * cs + cs / 2; i ? g.lineTo(px, py) : g.moveTo(px, py); }); g.stroke();
    const [hx, hy] = paths[paths.length - 1]; g.fillStyle = '#0b3d22'; g.beginPath(); g.arc(hx * cs + cs * .62, oy + hy * cs + cs * .38, cs * .09, 0, 7); g.fill();
    const f = [[10, 3], [2, 6], [4, 13]][k]; g.fillStyle = '#ff4d4d'; g.beginPath(); g.arc(f[0] * cs + cs / 2, oy + f[1] * cs + cs / 2, cs * .36, 0, 7); g.fill();
  },
  merge(g, w, hh, k) {
    g.fillStyle = '#faf8ef'; g.fillRect(0, 0, w, hh);
    txt(g, '2048', 16, 40, 34, '#776e65', 800);
    [['SCORE', [1204, 3388, 7716][k]], ['BEST', 7716]].forEach(([l, v], i) => { const x = w - 16 - (i ? 0 : 74) - 66; rr(g, x, 18, 66, 44, 6); g.fillStyle = '#bbada0'; g.fill(); txt(g, l, x + 33, 31, 10, '#eee4da', 700, 'center'); txt(g, String(v), x + 33, 49, 15, '#fff', 800, 'center'); });
    const s = w - 24, x0 = 12, y0 = 86, c = (s - 10 * 5) / 4 + 0; rr(g, x0, y0, s, s, 8); g.fillStyle = '#bbada0'; g.fill();
    const B = [[0, 2, 0, 4, 0, 0, 8, 2, 2, 16, 32, 4, 64, 128, 8, 2], [2, 0, 4, 2, 4, 8, 16, 4, 16, 32, 64, 8, 256, 128, 32, 16], [2, 4, 2, 8, 8, 16, 32, 4, 32, 128, 64, 16, 2048, 512, 256, 32]][k];
    const cell = (s - 50) / 4;
    B.forEach((v, i) => { const x = x0 + 10 + (i % 4) * (cell + 10), y = y0 + 10 + ((i / 4) | 0) * (cell + 10); rr(g, x, y, cell, cell, 6); g.fillStyle = v ? TILEC[v] : 'rgba(238,228,218,.35)'; g.fill(); if (v) txt(g, String(v), x + cell / 2, y + cell / 2 + 1, v > 512 ? cell * .3 : v > 64 ? cell * .36 : cell * .44, v <= 4 ? '#776e65' : '#f9f6f2', 800, 'center'); });
    txt(g, 'Swipe to merge the tiles', w / 2, y0 + s + 30, 14, '#8f7a66', 600, 'center');
  },
  solitaire(g, w, hh, k) {
    const fe = g.createRadialGradient(w / 2, hh * .3, 20, w / 2, hh / 2, w * .8); fe.addColorStop(0, '#2b9a5a'); fe.addColorStop(1, '#0d5a31'); g.fillStyle = fe; g.fillRect(0, 0, w, hh);
    const cw = w / 8.2, ch = cw * 1.4, gap = (w - cw * 7) / 8, R = rnd(7 + k);
    const card = (x, y, up, s) => { rr(g, x, y, cw, ch, 4); g.fillStyle = up ? '#fff' : '#2456c9'; g.fill(); g.strokeStyle = 'rgba(0,0,0,.25)'; g.lineWidth = 1; g.stroke(); if (!up) { g.strokeStyle = 'rgba(255,255,255,.35)'; rr(g, x + 3, y + 3, cw - 6, ch - 6, 3); g.stroke(); } else { const red = s % 2; txt(g, 'A23456789TJQK'[s % 13].replace('T', '10'), x + 4, y + 9, cw * .22, red ? '#d7263d' : '#1d2430', 800); txt(g, '♠♥♣♦'[s % 4], x + cw / 2, y + ch / 2 + 2, cw * .42, red ? '#d7263d' : '#1d2430', 400, 'center'); } };
    for (let i = 0; i < 7; i++) { const x = gap + i * (cw + gap); rr(g, x, 12, cw, ch, 4); g.strokeStyle = 'rgba(255,255,255,.3)'; g.stroke(); }
    card(gap, 12, false); card(gap * 2 + cw, 12, true, 18 + k); [3, 4, 5].forEach((c, j) => { if (j <= k) card(gap + c * (cw + gap) + cw + gap, 12, true, j * 13 + 1); });
    for (let i = 0; i < 7; i++) { const x = gap + i * (cw + gap); let y = 24 + ch; for (let j = 0; j < i; j++) { card(x, y, false); y += 7; } const n = 1 + (R() * 3 | 0); for (let j = 0; j < n; j++) { card(x, y, true, (R() * 52) | 0); y += ch * .28; } }
  },
  blocks(g, w, hh, k) {
    g.fillStyle = '#12132e'; g.fillRect(0, 0, w, hh); const cols = 10, cs = Math.min((w - 90) / cols, (hh - 30) / 20), ox = 12, oy = 15;
    g.fillStyle = '#1b1d45'; g.fillRect(ox, oy, cs * cols, cs * 20);
    const C = ['#5ad1ff', '#ffd23f', '#b26bff', '#3ee8a8', '#ff5d73', '#4d7cff', '#ff9f43'], R = rnd(11 + k);
    const blk = (x, y, c) => { g.fillStyle = c; g.fillRect(ox + x * cs + 1, oy + y * cs + 1, cs - 2, cs - 2); g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(ox + x * cs + 1, oy + y * cs + 1, cs - 2, cs * .22); };
    for (let y = 20 - 5 - k * 2; y < 20; y++) for (let x = 0; x < cols; x++) if (R() > .18 || y === 19) blk(x, y, C[(R() * 7) | 0]);
    [[4, 3], [5, 3], [6, 3], [5, 4]].forEach(([x, y]) => blk(x, y + k * 3, '#b26bff'));
    const sx = ox + cs * cols + 12; txt(g, 'NEXT', sx, 28, 12, '#9aa0ff'); [[0, 0], [1, 0], [1, 1], [2, 1]].forEach(([x, y]) => { g.fillStyle = '#ff5d73'; g.fillRect(sx + x * 12, 44 + y * 12, 11, 11); });
    txt(g, 'SCORE', sx, 100, 12, '#9aa0ff'); txt(g, String([2400, 8650, 15200][k]), sx, 120, 15, '#fff', 800); txt(g, 'LINES', sx, 150, 12, '#9aa0ff'); txt(g, String([6, 19, 34][k]), sx, 170, 15, '#fff', 800);
  },
  chess(g, w, hh, k) {
    g.fillStyle = '#262a33'; g.fillRect(0, 0, w, hh); const s = Math.min(w - 20, hh - 90), q = s / 8, ox = (w - s) / 2, oy = 50;
    txt(g, k ? 'Computer is thinking…' : 'Your move', w / 2, 26, 15, '#e8e8f0', 600, 'center');
    for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { g.fillStyle = (x + y) % 2 ? '#7a9a5a' : '#eceed2'; g.fillRect(ox + x * q, oy + y * q, q, q); }
    const pos = ['rnbqkbnr/pppp1ppp/8/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R', 'r1bqkb1r/pppp1ppp/2n2n2/4p3/2B1P3/5N2/PPPP1PPP/RNBQK2R', 'r1bq1rk1/ppp2ppp/2np1n2/2b1p3/2B1P3/2NP1N2/PPP2PPP/R1BQ1RK1'][k].split('/');
    const GLY = { k: '♚', q: '♛', r: '♜', b: '♝', n: '♞', p: '♟' };
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `${q * .78}px "DejaVu Sans", "Segoe UI Symbol", "Apple Symbols", "Noto Sans Symbols 2", sans-serif`;
    pos.forEach((r, y) => { let x = 0; for (const ch of r) { if (/\d/.test(ch)) { x += +ch; continue; } const wht = ch === ch.toUpperCase(); g.lineWidth = q * .05; g.strokeStyle = wht ? '#333' : '#000'; g.fillStyle = wht ? '#fff' : '#22252c'; const cx = ox + x * q + q / 2, cy = oy + y * q + q * .55; g.fillText(GLY[ch.toLowerCase()] + '︎', cx, cy); g.strokeText(GLY[ch.toLowerCase()] + '︎', cx, cy); x++; } });
    if (!k) { g.fillStyle = 'rgba(255,214,0,.45)'; g.fillRect(ox + 6 * q, oy + 7 * q, q, q); g.fillStyle = 'rgba(0,0,0,.22)'; [[5, 5], [7, 5]].forEach(([x, y]) => { g.beginPath(); g.arc(ox + x * q + q / 2, oy + y * q + q / 2, q * .16, 0, 7); g.fill(); }); }
  },
  tictactoe(g, w, hh, k) {
    const bgc = g.createLinearGradient(0, 0, w, hh); bgc.addColorStop(0, '#1a5cff'); bgc.addColorStop(1, '#3fd0ff'); g.fillStyle = bgc; g.fillRect(0, 0, w, hh);
    txt(g, ['Your turn', 'Draw!', 'You win!'][k], w / 2, 40, 22, '#fff', 800, 'center');
    const s = w - 60, q = s / 3, ox = 30, oy = 90; g.strokeStyle = 'rgba(255,255,255,.9)'; g.lineWidth = 6; g.lineCap = 'round';
    for (let i = 1; i < 3; i++) { g.beginPath(); g.moveTo(ox + i * q, oy + 8); g.lineTo(ox + i * q, oy + s - 8); g.moveTo(ox + 8, oy + i * q); g.lineTo(ox + s - 8, oy + i * q); g.stroke(); }
    const B = ['X.O.X....', 'XOXXOOOXX', 'XOOOX...X'][k];
    [...B].forEach((c, i) => { const cx = ox + (i % 3) * q + q / 2, cy = oy + ((i / 3) | 0) * q + q / 2, r = q * .28; g.lineWidth = 9; if (c === 'X') { g.strokeStyle = '#ff4f9a'; g.beginPath(); g.moveTo(cx - r, cy - r); g.lineTo(cx + r, cy + r); g.moveTo(cx + r, cy - r); g.lineTo(cx - r, cy + r); g.stroke(); } else if (c === 'O') { g.strokeStyle = '#ffe14d'; g.beginPath(); g.arc(cx, cy, r, 0, 7); g.stroke(); } });
    if (k === 2) { g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 7; g.beginPath(); g.moveTo(ox + 18, oy + 18); g.lineTo(ox + s - 18, oy + s - 18); g.stroke(); }
    txt(g, 'You 3  ·  Draws 2  ·  CPU 1', w / 2, oy + s + 40, 14, '#e6f3ff', 600, 'center');
  },
  pixel(g, w, hh, k) {
    g.fillStyle = '#23232b'; g.fillRect(0, 0, w, hh); g.fillStyle = '#2f2f3a'; g.fillRect(0, 0, w, 30); g.fillRect(0, 30, 44, hh);
    txt(g, 'Pixel Studio', 12, 15, 12, '#fff', 700); ['Pencil', 'Fill', 'Mirror'].forEach((t, i) => txt(g, t, 130 + i * 60, 15, 11, i === k ? '#ff9db0' : '#aab', 600));
    for (let i = 0; i < 7; i++) { rr(g, 9, 40 + i * 32, 26, 26, 6); g.fillStyle = i === 0 ? '#ff6a88' : '#3a3a48'; g.fill(); }
    const art = [['....RRRR....', '..RRRRRRRR..', '.RRWWRRWWRR.', '.RRWWRRWWRR.', 'RRRRRRRRRRRR', 'RRYYYYYYYYRR', '..YYKYYKYY..', '..YYYYYYYY..', '...YYYYYY...', '..YYYYYYYY..'], ['...KKKKKK...', '..KGGGGGGK..', '.KGGKGGKGGK.', '.KGGGGGGGGK.', '.KGGKKKKGGK.', '..KGGGGGGK..', '...KKKKKK...', '....KBBK....', '...KBBBBK...', '...KBBBBK...'], ['..BB....BB..', '.BLLB..BLLB.', '.BLLLBBLLLB.', '..BLLLLLLB..', '...BLLLLB...', '....BLLB....', '.....BB.....', '.....YY.....', '....YYYY....', '.....YY.....']][k];
    const pal = { R: '#e43b44', W: '#fff', Y: '#f7c873', K: '#1d1d26', G: '#63c74d', B: '#3e8948', L: '#ff8fb1' };
    const s = Math.min(w - 140, hh - 60), q = s / 12, ox = 60 + (w - 140 - s) / 2, oy = 42;
    for (let y = 0; y < 12; y++) for (let x = 0; x < 12; x++) { g.fillStyle = (x + y) % 2 ? '#ddd' : '#f4f4f4'; g.fillRect(ox + x * q, oy + y * q, q, q); }
    art.forEach((r, y) => [...r].forEach((c, x) => { if (pal[c]) { g.fillStyle = pal[c]; g.fillRect(ox + x * q, oy + (y + 1) * q, q, q); } }));
    Object.values(pal).concat(['#5b6ee1', '#f2a65e', '#9badb7']).forEach((c, i) => { g.fillStyle = c; rr(g, w - 66 + (i % 2) * 28, 44 + ((i / 2) | 0) * 28, 22, 22, 5); g.fill(); });
  },
  sketch(g, w, hh, k) {
    g.fillStyle = '#fbfbfd'; g.fillRect(0, 0, w, hh); g.fillStyle = '#dfe3ea'; for (let x = 10; x < w; x += 20) for (let y = 10; y < hh; y += 20) g.fillRect(x, y, 1.6, 1.6);
    g.lineCap = g.lineJoin = 'round';
    const stroke = (c, wd, pts) => { g.strokeStyle = c; g.lineWidth = wd; g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke(); };
    const wave = (x0, y0, a, n, f) => Array.from({ length: n }, (_, i) => [x0 + i * 4, y0 + Math.sin(i / f) * a]);
    stroke('#5b5bf0', 4, wave(30, 70 + k * 10, 16, 60, 5)); stroke('#ff5d73', 3, wave(40, 150, 8, 70, 3)); stroke('rgba(255,214,0,.5)', 16, [[30, 210], [230, 205]]);
    g.save(); g.translate(w * .64, hh * .2); g.rotate(.04); g.fillStyle = '#ffe680'; g.shadowColor = 'rgba(0,0,0,.18)'; g.shadowBlur = 10; g.shadowOffsetY = 4; g.fillRect(0, 0, 120, 100); g.restore();
    txt(g, ['Ideas!', 'To do', 'Plan'][k], w * .64 + 12, hh * .2 + 24, 17, '#5a4a00', 700); txt(g, '• sketch it', w * .64 + 12, hh * .2 + 52, 13, '#5a4a00', 500); txt(g, '• share it', w * .64 + 12, hh * .2 + 74, 13, '#5a4a00', 500);
    g.strokeStyle = '#2b2b3a'; g.lineWidth = 3; g.strokeRect(w * .14, hh * .58, 90, 60); g.beginPath(); g.arc(w * .5, hh * .7, 34, 0, 7); g.stroke();
    rr(g, w / 2 - 120, hh - 44, 240, 34, 17); g.fillStyle = '#fff'; g.shadowColor = 'rgba(0,0,0,.15)'; g.shadowBlur = 12; g.fill(); g.shadowBlur = 0; ['#2b2b3a', '#5b5bf0', '#ff5d73', '#3ee8a8', '#ffd23f'].forEach((c, i) => { g.fillStyle = c; g.beginPath(); g.arc(w / 2 - 90 + i * 34, hh - 27, 9, 0, 7); g.fill(); });
  },
  codepad(g, w, hh, k) {
    g.fillStyle = '#1b1b2b'; g.fillRect(0, 0, w, hh); g.fillStyle = '#25253a'; g.fillRect(0, 0, w, 28);
    ['HTML', 'CSS', 'JS'].forEach((t, i) => { if (i === k) { g.fillStyle = '#34345a'; g.fillRect(8 + i * 52, 4, 48, 24); } txt(g, t, 32 + i * 52, 16, 11, i === k ? '#fff' : '#99a', 700, 'center'); });
    const L = [['#ff7ad9', '<h1>', '#fff', 'Hello', '#ff7ad9', '</h1>'], ['#ff7ad9', '<button ', '#6ce0ff', 'id', '#fff', '="go">'], ['#fff', '  Click me'], ['#ff7ad9', '</button>'], [], ['#c3a6ff', 'const ', '#fff', 'btn = ', '#6ce0ff', 'document'], ['#fff', '  .querySelector(', '#ffd479', "'#go'", '#fff', ');'], ['#fff', 'btn.onclick = () =>'], ['#fff', '  btn.textContent = ', '#ffd479', "'Hi!'"]];
    const half = w * .52; g.font = `12px ui-monospace, Menlo, Consolas, monospace`;
    L.forEach((ln, i) => { let x = 30; txt(g, String(i + 1), 18, 46 + i * 19, 11, '#556', 400, 'right'); g.font = `12px ui-monospace, Menlo, Consolas, monospace`; for (let j = 0; j < ln.length; j += 2) { g.fillStyle = ln[j]; g.textAlign = 'left'; g.fillText(ln[j + 1], x, 46 + i * 19); x += g.measureText(ln[j + 1]).width; } });
    g.fillStyle = '#fff'; g.fillRect(half, 28, w - half, hh - 28); txt(g, 'Preview', half + 10, 42, 10, '#889', 700);
    txt(g, 'Hello', half + 16, 78, 26, '#1b1b2b', 800); rr(g, half + 16, 100, 90, 30, 8); g.fillStyle = ['#5b5bf0', '#ff5d73', '#20b26b'][k]; g.fill(); txt(g, k ? 'Hi!' : 'Click me', half + 61, 115, 12, '#fff', 700, 'center');
    g.fillStyle = '#f3f3f8'; g.fillRect(half, hh - 48, w - half, 48); txt(g, '› clicked 1 time', half + 10, hh - 24, 11, '#556', 500);
  },
  piano(g, w, hh, k) {
    const bgc = g.createLinearGradient(0, 0, 0, hh); bgc.addColorStop(0, '#2a1f5a'); bgc.addColorStop(1, '#120c2b'); g.fillStyle = bgc; g.fillRect(0, 0, w, hh);
    txt(g, ['Grand', 'Soft', 'Bell'][k], 16, 22, 13, '#cfc6ff', 700); rr(g, w - 70, 10, 56, 24, 12); g.fillStyle = k === 1 ? '#ff5d73' : '#4b2fd6'; g.fill(); txt(g, k === 1 ? '● REC' : 'Play', w - 42, 22, 11, '#fff', 700, 'center');
    const n = 14, kw = (w - 20) / n, top = 44, kh = hh - top - 10, down = [[2, 4, 7], [0, 4, 9], [5, 9, 12]][k];
    for (let i = 0; i < n; i++) { rr(g, 10 + i * kw + 1, top, kw - 2, kh, 4); g.fillStyle = down.includes(i) ? '#c9bfff' : '#fff'; g.fill(); }
    [0, 1, 3, 4, 5, 7, 8, 10, 11, 12].forEach(i => { rr(g, 10 + (i + 1) * kw - kw * .3, top, kw * .6, kh * .6, 3); g.fillStyle = '#1b1530'; g.fill(); });
  },
  stopwatch(g, w, hh, k) {
    g.fillStyle = '#0d0d10'; g.fillRect(0, 0, w, hh);
    txt(g, k === 2 ? '04:12' : ['00:42.37', '01:15.08'][k], w / 2, hh * .22, w * .15, '#fff', 300, 'center');
    if (k === 2) { g.strokeStyle = '#2a2a2f'; g.lineWidth = 8; g.beginPath(); g.arc(w / 2, hh * .22, w * .34, 0, 7); g.stroke(); g.strokeStyle = '#ff8a1a'; g.beginPath(); g.arc(w / 2, hh * .22, w * .34, -Math.PI / 2, Math.PI * .9); g.stroke(); }
    [['Lap', '#333338', '#fff'], [k === 1 ? 'Stop' : 'Start', k === 1 ? '#4a1a14' : '#103f1d', k === 1 ? '#ff5b4a' : '#36d46b']].forEach(([t, b, c], i) => { const x = i ? w - 64 : 64, y = hh * .46; g.fillStyle = b; g.beginPath(); g.arc(x, y, 36, 0, 7); g.fill(); txt(g, t, x, y, 15, c, 600, 'center'); });
    for (let i = 0; i < 5; i++) { const y = hh * .58 + i * 40; g.fillStyle = '#26262b'; g.fillRect(16, y + 20, w - 32, 1); const c = i === 1 ? '#36d46b' : i === 3 ? '#ff5b4a' : '#fff'; txt(g, 'Lap ' + (5 - i), 18, y, 15, c, 500); txt(g, '00:0' + (7 + (i * 3) % 3) + '.' + (12 + i * 17), w - 18, y, 15, c, 500, 'right'); }
  },
};
function shotCanvas(id, k, cls) {
  const a = BY[id], P = a.o === 'p', W = P ? 240 : 420, H = P ? 430 : 270;
  const cv = h('canvas', { class: 'st-shot ' + (P ? 'p' : 'l') + (cls ? ' ' + cls : ''), width: W * 2, height: H * 2, role: 'img', 'aria-label': `${a.name} screenshot ${k + 1}` });
  const g = cv.getContext('2d'); g.scale(2, 2);
  try { SHOT[id](g, W, H, k); } catch (err) { g.fillStyle = a.c; g.fillRect(0, 0, W, H); }
  return cv;
}
function shots(id) {
  const out = [];
  const real = store.get('store.shot.' + id, null);
  if (real) out.push(h('img', { class: 'st-shot real ' + BY[id].o, src: real, alt: `${BY[id].name}: from your own play`, title: 'From your last session' }));
  for (let k = 0; k < 3; k++) out.push(shotCanvas(id, k));
  return out;
}

/* ---------------------------------------------------------------- kit for the store's apps (games/*.js) */
const lives = new Set();
let tick = 0, winFocus = true;
addEventListener('blur', () => { winFocus = false; setTimeout(checkLives, 0); });
addEventListener('focus', () => { winFocus = true; checkLives(); });
/* any input in this document proves it has focus again (a focused iframe that was removed sends no focus event) */
['pointerdown', 'keydown'].forEach(n => document.addEventListener(n, () => { if (!winFocus) { winFocus = true; checkLives(); } }, true));
document.addEventListener('visibilitychange', checkLives);
function hostActive(root) {
  if (!root.isConnected || document.hidden || !winFocus) return false;
  const w = root.closest('.window');
  if (w) return w.classList.contains('active') && !w.hidden && !w.classList.contains('minimizing') && !w.classList.contains('closing');
  const v = root.closest('.p-appview');
  if (v) { const st = v.closest('.phonestage'); return !v.classList.contains('closing') && !!st && !st.hidden && !st.classList.contains('recents-open') && !st.classList.contains('on-lock') && !st.classList.contains('shade-open') && !st.classList.contains('cc-open'); }
  return true;
}
function checkLives() {
  for (const L of lives) {
    if (!L.root.isConnected) { lives.delete(L); if (L.active) { L.active = false; L.emit('pause'); } L.emit('destroy'); continue; }
    const a = hostActive(L.root);
    if (a !== L.active) { L.active = a; L.emit(a ? 'resume' : 'pause'); }
  }
  if (!lives.size && tick) { clearInterval(tick); tick = 0; }
}
const isField = t => t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName));
function kit(id, root, ctx) {
  const hs = { pause: [], resume: [], destroy: [] };
  const L = { root, active: hostActive(root), emit: n => hs[n].forEach(f => { try { f(); } catch (err) { console.warn(err); } }) };
  lives.add(L); if (!tick) tick = setInterval(checkLives, 250);
  root.addEventListener('pointerdown', () => setTimeout(checkLives, 0));
  let shotSrc = null;
  const takeShot = () => {
    if (!shotSrc || !shotSrc.width) return;
    try {
      const k = 200 / Math.max(shotSrc.width, shotSrc.height), c = document.createElement('canvas');
      c.width = Math.round(shotSrc.width * k); c.height = Math.round(shotSrc.height * k);
      c.getContext('2d').drawImage(shotSrc, 0, 0, c.width, c.height);
      store.set('store.shot.' + id, c.toDataURL('image/jpeg', .62));
    } catch (_) { /* tainted or out of space: keep the drawn screenshots */ }
  };
  hs.pause.push(takeShot);
  const K = {
    id, api: API, h, store, ctx: ctx || {}, phone: onPhone(), fam: fam(), era: era(),
    get active() { return L.active; },
    on(n, f) { hs[n].push(f); return K; },
    sfx: (n, hp) => sfx(n, hp),
    toast: m => API.toast(m),
    reduced: calm,
    hi: { get: (k = 'best') => store.get(`store.hi.${id}.${k}`, 0), set(v, k = 'best') { const b = K.hi.get(k); if (v > b) { store.set(`store.hi.${id}.${k}`, v); return true; } return false; } },
    save: (k, v) => store.set(`store.data.${id}.${k}`, v),
    load: (k, d) => store.get(`store.data.${id}.${k}`, d),
    shotFrom(cv) { shotSrc = cv; },
    /* keyboard while this app is the active window / the open phone app. fn returns true to consume the key. */
    keys(fn, opt = {}) {
      const kd = e => { if (e.defaultPrevented || !L.active || (isField(e.target) && !opt.fields) || (!opt.mods && (e.ctrlKey || e.metaKey || e.altKey))) return; if ((e.key === ' ' || e.key === 'Enter') && e.target.closest && e.target.closest('button, a, [role=button]')) return; if (fn(e) === true) e.preventDefault(); };
      document.addEventListener('keydown', kd); hs.destroy.push(() => document.removeEventListener('keydown', kd));
    },
    /* swipe and tap on an element (touch, pen or mouse) */
    swipe(el, { dir, tap, min = 22 } = {}) {
      let s = null;
      el.addEventListener('pointerdown', e => { s = { x: e.clientX, y: e.clientY, t: performance.now(), done: false }; });
      el.addEventListener('pointermove', e => {
        if (!s || s.done || !dir) return;
        const dx = e.clientX - s.x, dy = e.clientY - s.y;
        if (Math.max(Math.abs(dx), Math.abs(dy)) >= min * 1.6) { s.done = true; dir(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up'), e); }
      });
      const end = e => {
        if (!s) return; const dx = e.clientX - s.x, dy = e.clientY - s.y, d = Math.max(Math.abs(dx), Math.abs(dy));
        if (!s.done) { if (d >= min && dir) dir(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up'), e); else if (d < min && tap) tap(e); }
        s = null;
      };
      el.addEventListener('pointerup', end); el.addEventListener('pointercancel', () => { s = null; });
    },
    /* a crisp canvas that fits its host and keeps a fixed logical size (W x H). draw() is called after a resize. */
    stage(host, W, H, draw) {
      const cv = h('canvas', { class: 'st-cv' }), g = cv.getContext('2d');
      host.append(cv);
      const S = { cv, g, W, H, k: 1,
        fit(quiet) {
          const r = { width: host.clientWidth, height: host.clientHeight }; if (!r.width || !r.height) return;
          const k = Math.min(r.width / S.W, r.height / S.H), d = Math.min(2, devicePixelRatio || 1);
          S.k = k; cv.style.width = Math.floor(S.W * k) + 'px'; cv.style.height = Math.floor(S.H * k) + 'px';
          cv.width = Math.round(S.W * k * d); cv.height = Math.round(S.H * k * d); g.setTransform(k * d, 0, 0, k * d, 0, 0);
          if (draw && !quiet) draw();
        },
        pt(e) { const r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) / r.width * S.W, y: (e.clientY - r.top) / r.height * S.H }; },
      };
      const ro = new ResizeObserver(() => S.fit()); ro.observe(host); hs.destroy.push(() => ro.disconnect());
      S.fit(true);
      return S;
    },
    /* a frame loop that only runs while the app is visible and focused */
    loop(frame) {
      let raf = 0, last = 0, want = false;
      const step = t => { raf = 0; if (!want || !L.active) return; const dt = Math.min(50, last ? t - last : 16.7); last = t; frame(dt, t); if (want && L.active) raf = requestAnimationFrame(step); };
      const go = () => { if (!raf && want && L.active) { last = 0; raf = requestAnimationFrame(step); } };
      hs.resume.push(go); hs.pause.push(() => { if (raf) cancelAnimationFrame(raf); raf = 0; }); hs.destroy.push(() => { want = false; });
      return { start() { want = true; go(); }, stop() { want = false; if (raf) cancelAnimationFrame(raf); raf = 0; }, get on() { return want; } };
    },
    /* a centred card over the app (start, pause, game over) */
    overlay(host, { title, text, btn, onBtn, extra } = {}) {
      const o = h('div', { class: 'st-ov' }, h('div', { class: 'st-ov-card' }, title ? h('b', {}, title) : null, text ? h('p', {}, text) : null, extra || null,
        btn ? h('button', { class: 'st-btn st-btn-pri', type: 'button', onclick: e => { e.stopPropagation(); onBtn && onBtn(); } }, btn) : null));
      host.append(o);
      if (!calm()) o.animate([{ opacity: 0, transform: 'scale(.96)' }, { opacity: 1, transform: 'scale(1)' }], { duration: 180, easing: 'ease-out' });
      return o;
    },
    btn: (label, onclick, cls = '') => h('button', { class: 'st-btn ' + cls, type: 'button', onclick }, label),
  };
  return K;
}

/* ---------------------------------------------------------------- the Store app */
const ICONS = {
  today: gl('<rect x="4" y="4" width="16" height="16" rx="3"/><path d="M4 10h16"/>'),
  games: gl('<path d="M7 9h10a4 4 0 0 1 4 4.4l-.4 3a2.5 2.5 0 0 1-4.3 1.3L14.5 16h-5l-1.8 1.7a2.5 2.5 0 0 1-4.3-1.3l-.4-3A4 4 0 0 1 7 9z"/><path d="M8 11.5v3M6.5 13h3M15.5 12.5h.01M17.5 14h.01"/>'),
  apps: gl('<path d="M12 3.5l8 4.5v8l-8 4.5L4 16V8z"/><path d="M4 8l8 4.5L20 8M12 12.5v8"/>'),
  lib: gl('<path d="M12 4v10M8 10l4 4 4-4"/><path d="M5 16v2.5A1.5 1.5 0 0 0 6.5 20h11a1.5 1.5 0 0 0 1.5-1.5V16"/>'),
  search: gl('<circle cx="11" cy="11" r="6"/><path d="M20 20l-4.5-4.5"/>'),
  back: gl('<path d="M15 5l-7 7 7 7"/>'),
  more: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="6" cy="12" r="1.8"/><circle cx="12" cy="12" r="1.8"/><circle cx="18" cy="12" r="1.8"/></svg>',
  trash: gl('<path d="M4.5 6.5h15M9.5 6.5V4.5h5v2M6.5 6.5l1 13.5h9l1-13.5"/>'),
};
const stars = (v, cls = '') => h('span', { class: 'st-stars ' + cls, style: { '--p': (v / 5 * 100).toFixed(1) + '%' }, role: 'img', 'aria-label': `${v} out of 5 stars` });
const iconEl = (id, cls = '') => h('span', { class: 'st-ic ' + cls, html: tileIcon(id) });
const dayIdx = () => Math.floor((Date.now() - new Date().getTimezoneOffset() * 6e4) / 864e5);

function Store(el, ctx) {
  if (!onPhone()) el.style.padding = '0'; el.classList.add('st-host');
  const f = fam(), e = era();
  const retro = ['1995', '2001', 'm1988', 'm2001', 'i2007', 'p2009'].includes(e.id);
  const dark = ['2027', 'i2027'].includes(e.id) || (e.id === 'm2020' && document.body.classList.contains('dark'));
  const root = h('div', { class: `st st-${f} st-e-${e.id}` + (retro ? ' st-retro' : '') + (dark ? ' st-dark' : '') + (onPhone() ? ' st-phone' : '') });
  const main = h('main', { class: 'st-main' });
  const navBtns = {};
  const TABS = [['today', 'Today'], ['games', 'Games'], ['apps', 'Apps'], ['lib', f === 'win' ? 'Library' : f === 'droid' ? 'My apps' : 'Updates'], ['search', 'Search']];
  const nav = h('nav', { class: 'st-nav', 'aria-label': 'Store sections' },
    h('div', { class: 'st-brand', html: ICON.store }, h('b', {}, APPS.store.name)),
    TABS.map(([k, label]) => (navBtns[k] = h('button', { class: 'st-tab', type: 'button', 'data-tab': k, html: ICONS[k], onclick: () => show(k) }, h('span', {}, label)))));
  root.append(nav, main);
  el.append(root);
  let tab = 'today'; const hist = [];
  const ro = new ResizeObserver(() => root.classList.toggle('st-narrow', root.clientWidth < 640)); ro.observe(root);
  root.classList.toggle('st-narrow', (el.clientWidth || 999) < 640);

  function show(k, keepScroll) {
    tab = k; hist.length = 0;
    Object.entries(navBtns).forEach(([n, b]) => { b.classList.toggle('on', n === k); b.setAttribute('aria-current', n === k ? 'page' : 'false'); });
    const page = ({ today: pgToday, games: () => pgList('game'), apps: () => pgList('app'), lib: pgLib, search: pgSearch })[k]();
    swap(page, 0, keepScroll);
  }
  function swap(page, dir, keepScroll) {
    const old = main.firstElementChild;
    main.replaceChildren(page);
    if (!keepScroll) main.scrollTop = 0;
    if (dir && !calm()) page.animate([{ transform: `translateX(${dir * 28}px)`, opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 240, easing: 'cubic-bezier(.2,.8,.3,1)' });
    return old;
  }
  function openDetail(id) {
    hist.push({ page: main.firstElementChild, top: main.scrollTop });
    swap(pgDetail(id), 1);
  }
  function goBack() {
    const p = hist.pop(); if (!p) return show(tab);
    main.replaceChildren(p.page); main.scrollTop = p.top;
    $$('.st-get', p.page).forEach(paint); $$('.st-uninst', p.page).forEach(x => { x.hidden = !isInst(x.dataset.id); });
    if (!calm()) p.page.animate([{ transform: 'translateX(-20px)', opacity: .4 }, { transform: 'none', opacity: 1 }], { duration: 200, easing: 'ease-out' });
  }

  const head = (title, sub) => h('header', { class: 'st-head' }, sub ? h('small', {}, sub) : null, h('h1', {}, title));
  const row = (id, n) => {
    const a = BY[id];
    return h('div', { class: 'st-row', role: 'button', tabindex: '0', 'data-id': id, onclick: () => openDetail(id), onkeydown: ev => { if (ev.key === 'Enter' && ev.target === ev.currentTarget) openDetail(id); } },
      n ? h('span', { class: 'st-rank' }, n) : null, iconEl(id), h('span', { class: 'st-rtxt' }, h('b', {}, a.name), h('small', {}, a.tag), h('span', { class: 'st-rmeta' }, stars(a.rating, 'sm'), ' ', a.genre)), getBtn(id));
  };
  const card = (id, kicker, title, cls = '') => {
    const a = BY[id];
    const art = h('div', { class: 'st-hero-art', style: { '--c': a.c } }, shotCanvas(id, 0, 'h1'), shotCanvas(id, a.o === 'p' ? 2 : 1, 'h2'));
    return h('article', { class: 'st-hero ' + cls, style: { '--c': a.c }, role: 'button', tabindex: '0', 'aria-label': `${kicker}: ${a.name}`, onclick: () => openDetail(id), onkeydown: ev => { if (ev.key === 'Enter' && ev.target === ev.currentTarget) openDetail(id); } },
      art, h('div', { class: 'st-hero-txt' }, h('small', {}, kicker), h('h2', {}, title)),
      h('div', { class: 'st-hero-bar' }, iconEl(id), h('span', { class: 'st-rtxt' }, h('b', {}, a.name), h('small', {}, a.tag)), getBtn(id)));
  };
  function pgToday() {
    const d = new Date(), gms = CAT.filter(a => a.kind === 'game'), aps = CAT.filter(a => a.kind === 'app');
    const g1 = gms[dayIdx() % gms.length].id, a1 = aps[dayIdx() % aps.length].id;
    const quick = ['snake', 'merge', 'tictactoe', 'wingdash', 'blocks'].filter(x => x !== g1).slice(0, 4);
    return h('div', { class: 'st-page st-today' },
      head('Today', d.toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' }).toUpperCase()),
      h('div', { class: 'st-cards' },
        card(g1, 'GAME OF THE DAY', BY[g1].tag, 'big'),
        card(a1, 'APP OF THE DAY', BY[a1].tag),
        h('article', { class: 'st-listcard' }, h('small', {}, 'COFFEE BREAK'), h('h2', {}, 'Four quick games for five spare minutes'), h('div', {}, quick.map(id => row(id)))),
        card('solitaire', 'THE CLASSICS', 'Old favourites, made smooth for touch'),
        h('article', { class: 'st-listcard' }, h('small', {}, 'GET CREATIVE'), h('h2', {}, 'Make something today'), h('div', {}, ['pixel', 'sketch', 'codepad', 'piano'].map(id => row(id))))));
  }
  function pgList(kind) {
    const list = CAT.filter(a => a.kind === kind).sort((a, b) => a.rank - b.rank);
    const genres = [...new Set(list.map(a => a.genre))];
    const strip = h('div', { class: 'st-strip' }, list.slice(0, 3).map(a => card(a.id, kind === 'game' ? 'FEATURED' : 'EDITORS’ CHOICE', a.tag, 'wide')));
    return h('div', { class: 'st-page st-list' }, head(kind === 'game' ? 'Games' : 'Apps'), strip,
      h('section', { class: 'st-sec' }, h('h3', {}, kind === 'game' ? 'Top Free Games' : 'Top Free Apps'), h('div', { class: 'st-grid' }, list.map((a, i) => row(a.id, i + 1)))),
      h('section', { class: 'st-sec' }, h('h3', {}, 'Categories'), h('div', { class: 'st-chips' }, genres.map(gname => h('button', { class: 'st-chip', type: 'button', onclick: () => { swap(pgSearch(gname), 1); } }, gname)))));
  }
  function pgLib() {
    const ids = installed();
    return h('div', { class: 'st-page st-lib' }, head(TABS[3][1]),
      ids.length ? h('div', { class: 'st-grid' }, ids.map(id => {
        const r = row(id);
        r.append(h('button', { class: 'st-icbtn st-uninst', type: 'button', 'data-id': id, title: 'Uninstall', 'aria-label': `Uninstall ${BY[id].name}`, html: ICONS.trash, onclick: ev => { ev.stopPropagation(); confirmUninstall(id, () => show('lib', true)); } }));
        return r;
      })) : h('div', { class: 'st-empty' }, h('span', { html: ICONS.lib }), h('b', {}, 'Nothing installed yet'), h('p', {}, 'Apps and games you get from the store appear here.'), h('button', { class: 'st-btn st-btn-pri', type: 'button', onclick: () => show('games') }, 'Browse games')),
      h('p', { class: 'st-fine' }, 'All apps are up to date.'));
  }
  function pgSearch(q0 = '') {
    const q = h('input', { class: 'st-q', type: 'search', placeholder: 'Games, apps and more', 'aria-label': 'Search the store', value: q0, autocomplete: 'off' });
    const out = h('div', { class: 'st-results' });
    const fill = () => {
      const s = q.value.trim().toLowerCase();
      if (!s) { out.replaceChildren(h('h3', {}, 'Discover'), h('div', { class: 'st-chips' }, ['puzzle', 'cards', 'music', 'draw', 'code', 'arcade', 'timer'].map(t => h('button', { class: 'st-chip', type: 'button', onclick: () => { q.value = t; fill(); } }, t))), h('h3', {}, 'Suggested'), h('div', { class: 'st-grid' }, CAT.slice(0, 6).map(a => row(a.id)))); return; }
      const hits = CAT.filter(a => (a.name + ' ' + a.genre + ' ' + a.tag + ' ' + a.desc + ' ' + a.kind).toLowerCase().includes(s) || (s === 'draw' && ['pixel', 'sketch'].includes(a.id)));
      out.replaceChildren(hits.length ? h('div', { class: 'st-grid' }, hits.map(a => row(a.id))) : h('div', { class: 'st-empty' }, h('b', {}, `No results for “${q.value.trim()}”`), h('p', {}, 'Try a shorter word, like “game” or “music”.')));
    };
    q.addEventListener('input', fill); q.addEventListener('keydown', ev => { if (ev.key === 'Enter') { const r = $('.st-row', out); if (r) r.click(); } });
    fill();
    const page = h('div', { class: 'st-page st-search' }, head('Search'), h('div', { class: 'st-qwrap', html: ICONS.search }, q), out);
    if (matchMedia('(pointer: fine)').matches || q0) setTimeout(() => q.isConnected && q.focus({ preventScroll: true }), 60);
    return page;
  }
  function pgDetail(id) {
    const a = BY[id], rv = REVIEWS[id] || [];
    const more = h('button', { class: 'st-icbtn st-more', type: 'button', 'aria-label': 'More', html: ICONS.more, onclick: ev => {
      const r = ev.currentTarget.getBoundingClientRect();
      API.Menu.open([{ label: isInst(id) ? 'Open' : getLabel(), act: () => isInst(id) ? openApp(id) : startInstall(id) }, { label: 'Copy name', act: () => { try { navigator.clipboard.writeText(a.name); } catch (_) { /* blocked */ } API.toast('Copied'); } }, ...(isInst(id) ? [{ sep: true }, { label: 'Uninstall', act: () => confirmUninstall(id) }] : [])], r.left, r.bottom + 4, { from: ev.currentTarget });
    } });
    const bars = [72, 16, 6, 3, 3].map((p, i) => h('div', { class: 'st-bar' }, h('span', {}, '★'.repeat(5 - i)), h('i', { style: { '--w': p + '%' } })));
    const descP = h('p', { class: 'st-desc clamp' }, a.desc);
    const moreBtn = h('button', { class: 'st-link', type: 'button', onclick: ev => { descP.classList.remove('clamp'); ev.currentTarget.remove(); } }, 'more');
    return h('div', { class: 'st-page st-detail' },
      h('div', { class: 'st-dtop' }, h('button', { class: 'st-back', type: 'button', html: ICONS.back, onclick: goBack }, h('span', {}, TABS.find(t => t[0] === tab)[1]))),
      h('header', { class: 'st-dhead', style: { '--c': a.c } }, iconEl(id, 'big'),
        h('div', { class: 'st-dtxt' }, h('h1', {}, a.name), h('p', {}, a.tag), h('small', {}, DEV)),
        h('div', { class: 'st-dacts' }, getBtn(id, true), more)),
      h('div', { class: 'st-stats' },
        h('div', {}, h('small', {}, `${a.count} RATINGS`), h('b', {}, a.rating.toFixed(1)), stars(a.rating, 'sm')),
        h('div', {}, h('small', {}, 'AGE'), h('b', {}, '4+'), h('span', {}, 'Years')),
        h('div', {}, h('small', {}, 'CHART'), h('b', {}, '#' + a.rank), h('span', {}, a.genre)),
        h('div', {}, h('small', {}, 'DEVELOPER'), h('b', { class: 'st-dev', html: ICON.about }), h('span', {}, DEV)),
        h('div', {}, h('small', {}, 'SIZE'), h('b', {}, a.mb.toFixed(1)), h('span', {}, 'MB'))),
      h('section', { class: 'st-sec' }, h('h3', {}, 'Preview'), h('div', { class: 'st-shots ' + a.o }, shots(id))),
      h('section', { class: 'st-sec' }, descP, moreBtn),
      h('section', { class: 'st-sec' }, h('h3', {}, 'Ratings & Reviews'),
        h('div', { class: 'st-rate' }, h('div', { class: 'st-big' }, h('b', {}, a.rating.toFixed(1)), h('small', {}, 'out of 5')), h('div', { class: 'st-bars' }, bars, h('small', {}, `${a.count} Ratings`))),
        h('div', { class: 'st-reviews' }, rv.map(([t, s, who, body]) => h('article', { class: 'st-review' }, h('header', {}, h('b', {}, t), h('small', {}, who)), stars(s, 'sm'), h('p', {}, body))))),
      h('section', { class: 'st-sec' }, h('h3', {}, 'What’s New'), h('small', { class: 'st-ver' }, 'Version 1.' + (a.rank + 2)), h('p', {}, a.news)),
      h('section', { class: 'st-sec st-info' }, h('h3', {}, 'Information'),
        h('dl', {}, [['Provider', DEV], ['Size', a.mb.toFixed(1) + ' MB'], ['Category', a.genre], ['Works on', 'Every desktop and phone era'], ['Languages', 'English'], ['Age rating', '4+'], ['Price', 'Free']].map(([k, v]) => h('div', {}, h('dt', {}, k), h('dd', {}, v))))),
      h('div', { class: 'st-dfoot' }, h('button', { class: 'st-btn st-danger st-uninst', type: 'button', 'data-id': id, hidden: !isInst(id), html: ICONS.trash, onclick: () => confirmUninstall(id) }, h('span', {}, 'Uninstall ' + a.name))));
  }
  function confirmUninstall(id, after) {
    const a = BY[id];
    const close = () => { ov.remove(); };
    const ov = h('div', { class: 'st-dialog', role: 'alertdialog', 'aria-label': `Uninstall ${a.name}?`, onclick: ev => { if (ev.target === ov) close(); } },
      h('div', { class: 'st-dcard' }, iconEl(id), h('b', {}, `Uninstall ${a.name}?`), h('p', {}, 'The app and its icon are removed. Your high scores stay saved in this browser.'),
        h('div', { class: 'st-dbtns' }, h('button', { class: 'st-btn', type: 'button', onclick: close }, 'Cancel'), h('button', { class: 'st-btn st-danger', type: 'button', onclick: () => { close(); uninstall(id); if (after) after(); } }, 'Uninstall'))));
    root.append(ov);
    $('.st-dbtns .st-btn', ov).focus();
    ov.addEventListener('keydown', ev => { if (ev.key === 'Escape') { ev.stopPropagation(); close(); } });
  }
  root.addEventListener('keydown', ev => { if (ev.key === 'Backspace' && !isField(ev.target) && hist.length) { ev.preventDefault(); goBack(); } });
  const arg = ctx && ctx.arg;
  show(arg === 'games' || arg === 'apps' || arg === 'lib' || arg === 'search' ? arg : 'today');
  if (arg && BY[String(arg).replace(/^app:/, '')]) openDetail(String(arg).replace(/^app:/, ''));
}

/* ---------------------------------------------------------------- other places to uninstall from */
document.addEventListener('contextmenu', e => {
  const t = e.target.closest && e.target.closest('#start-menu [data-app], .p-drawer .p-app-ic[data-app]');
  if (!t || !BY[t.dataset.app] || !isInst(t.dataset.app)) return;
  e.preventDefault(); e.stopPropagation();
  appMenu(t.dataset.app, e.clientX, e.clientY, t);
}, true);
function appMenu(id, x, y, from) {
  API.Menu.open([{ label: 'Open', icon: id, act: () => { if (!onPhone()) API.Desk.menu(false); openApp(id); } }, { label: onPhone() ? 'App info' : 'Rate and review', act: () => show(id) }, { sep: true },
    { label: 'Uninstall', act: () => { if (!onPhone()) API.Desk.menu(false); ask(id); } }], x, y, { from, cls: 'ctx' });
}
/* a small confirm card outside the store window (over the phone screen, or the whole desktop) */
function ask(id) {
  const a = BY[id], host = phoneScreen() || document.body;
  const close = () => ov.remove();
  const ov = h('div', { class: 'st-dialog st-f-' + fam() + (host === document.body ? ' fixed' : ''), role: 'alertdialog', 'aria-label': `Uninstall ${a.name}?`, onclick: ev => { if (ev.target === ov) close(); } },
    h('div', { class: 'st-dcard' }, iconEl(id), h('b', {}, `Uninstall ${a.name}?`), h('p', {}, 'The app and its icon are removed. Your high scores stay saved in this browser.'),
      h('div', { class: 'st-dbtns' }, h('button', { class: 'st-btn', type: 'button', onclick: close }, 'Cancel'), h('button', { class: 'st-btn st-danger', type: 'button', onclick: () => { close(); uninstall(id); } }, 'Uninstall'))));
  ov.addEventListener('keydown', ev => { if (ev.key === 'Escape') { ev.stopPropagation(); close(); } });
  host.append(ov); $('.st-dbtns .st-btn', ov).focus();
}
/* Android drawer: touch and hold an installed app */
(() => {
  let t = 0, held = false;
  document.addEventListener('pointerdown', e => {
    const b = e.target.closest && e.target.closest('.p-drawer .p-app-ic[data-app]'); held = false; clearTimeout(t);
    if (!b || !BY[b.dataset.app] || !isInst(b.dataset.app) || e.pointerType === 'mouse') return;
    const x = e.clientX, y = e.clientY;
    t = setTimeout(() => { held = true; sfx(null, 'medium'); appMenu(b.dataset.app, x, y, b); }, 520);
  }, true);
  ['pointerup', 'pointercancel', 'pointermove'].forEach(n => document.addEventListener(n, e => { if (n !== 'pointermove' || Math.abs(e.movementX) + Math.abs(e.movementY) > 6) clearTimeout(t); }, true));
  document.addEventListener('click', e => { if (held && e.target.closest && e.target.closest('.p-drawer')) { held = false; e.stopPropagation(); e.preventDefault(); } }, true);
})();
/* iOS home screen: "Delete App" on a store app really uninstalls it */
document.addEventListener('click', e => {
  const btn = e.target.closest && e.target.closest('.iw-alert-card button'); if (!btn) return;
  const lbl = btn.textContent.trim(); if (lbl !== 'Delete App' && lbl !== 'Delete') return;
  const title = ($('b', btn.closest('.iw-alert-card')) || {}).textContent || '';
  const a = CAT.find(x => isInst(x.id) && title.includes('“' + x.name + '”')); if (!a) return;
  e.stopPropagation(); e.preventDefault();
  const cancel = [...btn.closest('.iw-alert-card').querySelectorAll('button')].find(b => b.textContent.trim() === 'Cancel');
  if (cancel) cancel.click();
  uninstall(a.id); API.toast(`${a.name} was deleted`);
}, true);

/* ---------------------------------------------------------------- public API */
function show(id) { const arg = id ? 'app:' + id : null; if (onPhone()) API.Phone.open('store', arg); else API.Desk.open('store', arg); }
API.StoreKit = window.ErrorOSStore = { catalog: CAT, installed, isInstalled: isInst, install: id => { if (BY[id] && !isInst(id)) install(id); }, uninstall, startInstall, open: show, openApp, load: loadMod };
})();
