/* ErrorOS app icons: original artwork, drawn here as plain SVG with shared gradients.
   ErrorOSIcons.default : id -> svg   object-style icons (no backplate) for desktops, menus, title bars and taskbars
   ErrorOSIcons.tile    : id -> body  full-bleed square tiles that phone and dock eras clip to a squircle or circle
   ErrorOSIcons.perEra  : era -> how that era's home screen / dock swaps its icons for tiles
   ErrorOSIcons.apply(era) is called by app.js after an era has started.
   Every gradient lives once in a hidden (but rendered) <svg id="eoi-defs">, so the many copies of one icon
   share it: a gradient defined inside a copy that is display:none would not paint in the others. */
(function () {
  'use strict';
  const NS = 'http://www.w3.org/2000/svg';
  const D = {};
  const stops = a => a.map((c, i) => {
    const [col, off = a.length < 2 ? 0 : +(i / (a.length - 1)).toFixed(3), op] = Array.isArray(c) ? c : [c];
    return `<stop offset="${off}" stop-color="${col}"${op != null ? ` stop-opacity="${op}"` : ''}/>`;
  }).join('');
  const lg = (id, s, x1 = 0, y1 = 0, x2 = 0, y2 = 1, us) => { D[id] = `<linearGradient id="eoi-${id}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"${us ? ' gradientUnits="userSpaceOnUse"' : ''}>${stops(s)}</linearGradient>`; };
  const rg = (id, s, cx = .5, cy = .5, r = .5, fx = cx, fy = cy) => { D[id] = `<radialGradient id="eoi-${id}" cx="${cx}" cy="${cy}" r="${r}" fx="${fx}" fy="${fy}">${stops(s)}</radialGradient>`; };
  const u = id => `url(#eoi-${id})`;
  const S = body => `<svg viewBox="0 0 48 48" aria-hidden="true">${body}</svg>`;
  const f2 = n => +n.toFixed(2);
  const pt = (cx, cy, r, a) => f2(cx + r * Math.cos(a)) + ' ' + f2(cy + r * Math.sin(a));

  /* ---------- shared materials ---------- */
  lg('paper', ['#fffef8', '#f6efcf']);
  lg('paperW', ['#ffffff', '#e9eef5']);
  lg('amber', ['#ffd65c', '#f5a524']);
  lg('metal', ['#f4f6f9', '#9aa3b2', '#5e6878'], 0, 0, 1, 0);
  lg('steel', ['#f8fafc', '#cfd6e0', '#8994a6'], 0, 0, .3, 1);
  lg('steelD', ['#6b7587', '#c9d1dc'], 0, 0, .3, 1);
  lg('slate', ['#566173', '#262c37']);
  lg('lcd', ['#ecfff3', '#a9e6c4']);
  lg('key', ['#ffffff', '#d3d9e2']);
  lg('orange', ['#ffbd5a', '#f2780f']);
  lg('wood', ['#ffeccc', '#eab57a']);
  lg('fback', ['#f7ad2a', '#dc8706']);
  lg('ffront', ['#ffe07a', '#fbb432']);
  rg('mine', [['#b7c0cc', 0], ['#4a5260', .45], ['#0b0f17', 1]], .5, .5, .5, .36, .3);
  rg('ocean', [['#a9ecff', 0], ['#3aa5f2', .45], ['#1b46b0', 1]], .5, .5, .5, .34, .28);
  lg('land', ['#8fe89a', '#1f9d55']);
  lg('orbit', ['#ffffff', '#9fe4ff'], 0, 0, 1, 1);
  lg('term', ['#353b48', '#0e1117']);
  rg('face', [['#ffffff', .55], ['#e3e7ee', 1]]);
  lg('bezel', ['#525b6b', '#12161e']);
  lg('indigo', ['#9aa1ff', '#4f46e5']);
  lg('screen', ['#2b2870', '#14123a']);
  rg('dot', [['#ffffff', .3], ['#c7d0ff', 1]]);
  lg('fold', ['#dfe6ef', '#b4c0d0'], 0, 0, 1, 1);
  lg('sky', ['#6fbcff', '#d6efff']);
  rg('sun', [['#fff7c2', 0], ['#ffd23d', .5], ['#f59e0b', 1]], .5, .5, .5, .4, .35);
  lg('hill', ['#72e6a2', '#15a04a']);
  lg('hill2', ['#b8f0c8', '#5cc985']);
  lg('green', ['#72ee8c', '#13a83f']);
  lg('blue', ['#7ac2ff', '#2a6ff0']);
  lg('blueD', ['#4a90ff', '#1c3fae']);
  lg('blueL', ['#86c1ff', '#3479f2']);
  lg('cam', ['#626979', '#1d2129']);
  rg('lens', [['#8aa6ff', 0], ['#3a3fa8', .45], ['#07081a', 1]], .5, .5, .5, .38, .32);
  lg('red', ['#ff7a6e', '#e0261c']);
  rg('redR', [['#ff9a8f', 0], ['#e53228', .6], ['#a0150f', 1]], .5, .5, .55, .45, .3);
  rg('blueR', [['#9cd0ff', 0], ['#2f7cf0', .6], ['#1846a8', 1]], .5, .5, .55, .45, .3);
  lg('cloud', ['#ffffff', '#d3deec']);
  lg('music', ['#ffa35c', '#ff3d6e', '#c42bd6'], 8, 6, 40, 42, true);
  lg('beige', ['#f7f2e8', '#cdc2ac']);
  lg('violet', ['#9b6cff', '#4a1fa0']);
  lg('bin', ['#eef2f7', '#a2b0c2'], 0, 0, 1, 0);
  lg('violetL', ['#b4bcff', '#6366f1']);
  lg('bag', ['#6cb4ff', '#7c3aed'], 0, 0, 1, 1);
  lg('plate', ['#4a5263', '#1e232d']);
  lg('handle', ['#5b6474', '#151922'], 0, 0, 1, 1);
  rg('glass', [['#ffffff', 0], ['#cfe9ff', .5], ['#78bdf6', 1]], .5, .5, .5, .35, .3);
  lg('shine', [['#ffffff', 0, .55], ['#ffffff', 1, 0]]);

  /* ---------- small generators ---------- */
  const gear = (cx, cy, R, r, n) => {
    const P = Math.PI * 2 / n; let d = '';
    for (let i = 0; i < n; i++) {
      const a = i * P - Math.PI / 2;
      d += (i ? 'L' : 'M') + pt(cx, cy, r, a - P * .26) + 'L' + pt(cx, cy, R, a - P * .15) + 'A' + R + ' ' + R + ' 0 0 1 ' + pt(cx, cy, R, a + P * .15) + 'L' + pt(cx, cy, r, a + P * .26) + 'A' + r + ' ' + r + ' 0 0 1 ' + pt(cx, cy, r, a + P * .74);
    }
    return d + 'z';
  };
  const star = (cx, cy, R, r, n = 5) => {
    let d = '';
    for (let i = 0; i < n * 2; i++) d += (i ? 'L' : 'M') + pt(cx, cy, i % 2 ? r : R, -Math.PI / 2 + i * Math.PI / n);
    return d + 'z';
  };
  const ticks = (cx, cy, r1, r2, c, w1, w2) => {
    let d1 = '', d2 = '';
    for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6, s = 'M' + pt(cx, cy, r1, a) + 'L' + pt(cx, cy, r2 - (i % 3 ? 0 : 1.2), a); if (i % 3) d1 += s; else d2 += s; }
    return `<path d="${d1}" stroke="${c}" stroke-width="${w1}" stroke-linecap="round"/><path d="${d2}" stroke="${c}" stroke-width="${w2}" stroke-linecap="round"/>`;
  };
  const now = new Date();
  const DAY = now.getDate(), WK = now.toLocaleDateString('en-US', { weekday: 'short' }).toUpperCase();
  const FONT = 'font-family="Segoe UI,-apple-system,Roboto,Helvetica Neue,Arial,sans-serif"';

  /* ---------- object bodies (48 x 48) ---------- */
  const handset = 'M16.6 9.2l4.2-1.1c1-.3 2 .2 2.4 1.2l2 4.8c.4.9.1 1.9-.6 2.5l-2.4 2c1.4 3 3.8 5.4 6.8 6.8l2-2.4c.6-.7 1.6-1 2.5-.6l4.8 2c1 .4 1.5 1.4 1.2 2.4l-1.1 4.2c-.3 1.1-1.3 1.8-2.4 1.8C21.6 33 15 26.4 14.8 11.6c0-1.1.7-2.1 1.8-2.4z';
  const bubble = 'M24 9C14.6 9 7 15.1 7 22.6c0 4.2 2.4 8 6.1 10.4l-1.6 6.3 6.9-3.8c1.8.5 3.7.8 5.6.8 9.4 0 17-6.1 17-13.6S33.4 9 24 9z';
  const note = '<path d="M17 14.2l20-5v26.3h-3V13.1l-14 3.5v22h-3z"/><ellipse cx="13.6" cy="38.8" rx="6.2" ry="4.7" transform="rotate(-20 13.6 38.8)"/><ellipse cx="30.6" cy="35.6" rx="6.2" ry="4.7" transform="rotate(-20 30.6 35.6)"/><path d="M17 14.2l20-5v5.6l-20 5z"/>';
  const envelope = (back, front) => `<rect x="5" y="12" width="38" height="28" rx="4.5" fill="${back}"/><rect x="10" y="7" width="28" height="22" rx="2" fill="#fff"/><path d="M14.5 12.5h13M14.5 16.5h19M14.5 20.5h16" stroke="#9cc6ff" stroke-width="2" stroke-linecap="round"/><path d="M5 18l19 12.5L43 18v17.5a4.5 4.5 0 0 1-4.5 4.5h-29A4.5 4.5 0 0 1 5 35.5z" fill="${front}"/><path d="M6.3 38.3l13.3-11M41.7 38.3L28.4 27.3" stroke="#fff" stroke-opacity=".35" stroke-width="1.4"/>`;
  const folder = paper => `<path d="M4 13a4 4 0 0 1 4-4h9.4a4 4 0 0 1 2.8 1.2L23.4 13H40a4 4 0 0 1 4 4v20a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4z" fill="${u('fback')}"/>${paper ? '<rect x="10" y="11" width="29" height="16" rx="2" fill="#dce8f8"/><rect x="8" y="13.5" width="31" height="16" rx="2" fill="#fff"/><path d="M12 17.5h14" stroke="#9cc6ff" stroke-width="1.6" stroke-linecap="round"/>' : ''}<path d="M4 22a3.5 3.5 0 0 1 3.5-3.5h33A3.5 3.5 0 0 1 44 22v15a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4z" fill="${u('ffront')}"/><path d="M7.5 19.2h33" stroke="#fff" stroke-opacity=".7" stroke-width="1.1" stroke-linecap="round"/>`;
  const monitor = (scr, extra = '') => `<rect x="4" y="7" width="40" height="27" rx="3.5" fill="${u('bezel')}"/><rect x="6.5" y="9.5" width="35" height="22" rx="1.6" fill="${scr}"/>${extra}<path d="M6.5 11.1a1.6 1.6 0 0 1 1.6-1.6h33.4V18C30 24 18 25 6.5 22z" fill="#fff" opacity=".13"/><path d="M20 34h8l1.6 5.5H18.4z" fill="${u('steelD')}"/><rect x="13.5" y="39" width="21" height="3.4" rx="1.7" fill="${u('steel')}"/>`;
  const petals = (cx, cy, s, op = .9) => ['#ff9f0a', '#ffd60a', '#34c759', '#14b8d4', '#5e5ce6', '#ff375f'].map((c, i) =>
    `<ellipse cx="${cx}" cy="${f2(cy - 7.6 * s)}" rx="${f2(4.6 * s)}" ry="${f2(8.4 * s)}" fill="${c}" opacity="${op}" transform="rotate(${i * 60 + 18} ${cx} ${cy})"/>`).join('');
  const satellite = (() => { // a small moon on the front half of the browser's tilted orbit
    const t = Math.PI / 3, x = 21.4 * Math.cos(t), y = 7.4 * Math.sin(t), a = -24 * Math.PI / 180;
    return `<circle cx="${f2(24 + x * Math.cos(a) - y * Math.sin(a))}" cy="${f2(24 + x * Math.sin(a) + y * Math.cos(a))}" r="2.3" fill="#fff"/>`;
  })();
  const spokes = (r1, r2) => [0, 1, 2, 3, 4, 5, 6, 7].map(i => 'M' + pt(24, 25, r1, i * Math.PI / 4) + 'L' + pt(24, 25, r2, i * Math.PI / 4)).join('');

  const B = {
    notepad: `<rect x="9" y="7" width="30" height="37" rx="3.5" fill="${u('paper')}" stroke="#a8925a" stroke-opacity=".35"/><path d="M9 10.5A3.5 3.5 0 0 1 12.5 7h23a3.5 3.5 0 0 1 3.5 3.5V16H9z" fill="${u('amber')}"/><path d="M9 14.6h30V16H9z" fill="#c77c00" opacity=".35"/><path d="M14 22.5h20M14 27.5h20M14 32.5h20M14 37.5h12" stroke="#b5c4da" stroke-width="1.7" stroke-linecap="round"/>` +
      [14, 19.5, 25, 30.5].map(x => `<circle cx="${x + 1.2}" cy="12.6" r="1.3" fill="#8a5400" opacity=".45"/><rect x="${x}" y="4" width="2.4" height="9" rx="1.2" fill="${u('metal')}"/>`).join(''),
    calc: `<rect x="9" y="4" width="30" height="40" rx="6" fill="${u('slate')}"/><rect x="9.6" y="4.6" width="28.8" height="38.8" rx="5.4" fill="none" stroke="#fff" stroke-opacity=".16" stroke-width="1.2"/><rect x="13" y="8.5" width="22" height="9" rx="2" fill="${u('lcd')}"/><text x="33" y="15.9" font-size="7" font-weight="700" text-anchor="end" fill="#1d5a3a" ${FONT}>128</text>` +
      [0, 1, 2].map(r => [0, 1, 2, 3].map(c => `<rect x="${f2(13 + c * 5.85)}" y="${f2(21 + r * 6.7)}" width="4.45" height="5.2" rx="1.3" fill="${c === 3 ? u('orange') : u('key')}"/>`).join('')).join(''),
    paint: `<path d="M24 6a18 18 0 1 0 0 36c2.8 0 4-2 3.2-4.2-1-2.4.6-4.8 3.2-4.8H34a8 8 0 0 0 8-8C42 14 34 6 24 6z" fill="${u('wood')}" stroke="#b9854f" stroke-opacity=".45"/><ellipse cx="25" cy="31.5" rx="3.2" ry="2.6" fill="#c99560" opacity=".35"/>` +
      [[14.5, 21, '#ef4444'], [21.5, 13.6, '#facc15'], [31, 14.6, '#22c55e'], [14.8, 30, '#3b82f6'], [36.4, 22, '#a855f7']].map(([x, y, c]) => `<circle cx="${x}" cy="${y}" r="3.6" fill="${c}"/><circle cx="${f2(x - 1.1)}" cy="${f2(y - 1.2)}" r="1.1" fill="#fff" opacity=".7"/>`).join('') +
      `<path d="M44 5.5L33.5 20" stroke="#8b5a2b" stroke-width="3.4" stroke-linecap="round"/><path d="M34.4 18.8l-3 4.2" stroke="#cbd5e1" stroke-width="4.4"/><path d="M29.6 21.6l3.2 2.3-2.7 4.6c-.9 1.5-2.9 2.1-4.4 1.3.2-1.7.4-3.4 1.5-4.9z" fill="#e11d48"/>`,
    files: folder(true),
    folder: folder(false),
    mines: `<path d="${spokes(11, 18.5)}" stroke="#2b313c" stroke-width="3.6" stroke-linecap="round"/><path d="${spokes(17.6, 17.6)}" stroke="#7b8494" stroke-width="2" stroke-linecap="round"/><circle cx="24" cy="25" r="12" fill="${u('mine')}"/><ellipse cx="19.6" cy="20.2" rx="3.6" ry="2.3" fill="#fff" opacity=".85" transform="rotate(-38 19.6 20.2)"/>`,
    browser: `<path d="M2.6 24a21.4 7.4 0 0 1 42.8 0" fill="none" stroke="${u('orbit')}" stroke-width="2.4" stroke-opacity=".75" transform="rotate(-24 24 24)"/><circle cx="24" cy="24" r="17" fill="${u('ocean')}"/><path d="M13.4 15.2c3.2-2.6 7.4-3.2 9.6-1.3 1.7 1.5-.4 3.6 1.5 4.9 2.1 1.4 4.7-.4 6 1.7 1.1 1.9-1.7 3.6-3.6 3.8-2.5.3-3.2 2.8-1.9 4.9 1.5 2.5-.6 5.9-3.2 5.7-2.3-.2-2.5-3.8-4.2-5.5-1.9-1.9-5.5-1.7-6.1-4.6-.5-2.5 1.9-3.8 2.1-5.9.1-1.5-1.5-2-1.1-3.6z" fill="${u('land')}"/><path d="M31.6 30c1.9-.6 4.8.2 5.2 2.3.3 1.9-1.9 3.8-3.8 4.4-1.7.5-3.4-.8-3.2-2.7.1-1.7.3-3.5 1.8-4z" fill="${u('land')}"/><ellipse cx="18.5" cy="14.5" rx="9" ry="4.6" fill="#fff" opacity=".3" transform="rotate(-28 18.5 14.5)"/><circle cx="24" cy="24" r="16.5" fill="none" stroke="#0b3a8f" stroke-opacity=".3"/><path d="M45.4 24a21.4 7.4 0 0 1-42.8 0" fill="none" stroke="${u('orbit')}" stroke-width="2.4" transform="rotate(-24 24 24)"/>${satellite}`,
    terminal: `<rect x="4" y="8" width="40" height="32" rx="5" fill="${u('term')}"/><path d="M4 13a5 5 0 0 1 5-5h30a5 5 0 0 1 5 5v1.5H4z" fill="#fff" opacity=".1"/><circle cx="9.5" cy="11.3" r="1.2" fill="#fff" opacity=".4"/><circle cx="13.5" cy="11.3" r="1.2" fill="#fff" opacity=".4"/><circle cx="17.5" cy="11.3" r="1.2" fill="#fff" opacity=".4"/><path d="M11 21l6.2 4.6L11 30.2" fill="none" stroke="#5af78e" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><path d="M21 31h11" stroke="#5af78e" stroke-width="3" stroke-linecap="round"/><rect x="4.6" y="8.6" width="38.8" height="30.8" rx="4.4" fill="none" stroke="#fff" stroke-opacity=".14" stroke-width="1.2"/>`,
    settings: `<path d="${gear(24, 24, 20, 15.6, 9)}" fill="${u('steel')}" stroke="#4b5563" stroke-opacity=".85"/><circle cx="24" cy="24" r="11" fill="${u('steelD')}"/><circle cx="24" cy="24" r="7.4" fill="${u('steel')}"/><circle cx="24" cy="24" r="3" fill="#4b5563"/><circle cx="24" cy="24" r="13.2" fill="none" stroke="#fff" stroke-opacity=".5"/>`,
    clock: `<circle cx="24" cy="24" r="20" fill="${u('bezel')}"/><circle cx="24" cy="24" r="17" fill="${u('face')}"/>${ticks(24, 24, 13.6, 15.4, '#2b313c', 1.3, 2.4)}<path d="M24 24L17.4 20.2" stroke="#1f2937" stroke-width="2.8" stroke-linecap="round"/><path d="M24 24l10.4-6" stroke="#1f2937" stroke-width="2" stroke-linecap="round"/><path d="M26.8 19.1L17.3 35.6" stroke="#ef4444" stroke-width="1.1" stroke-linecap="round"/><circle cx="24" cy="24" r="1.9" fill="#ef4444"/><circle cx="24" cy="24" r=".7" fill="#fff"/><path d="M9 20.5A15.5 15.5 0 0 1 38 15" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="1.6" stroke-linecap="round"/>`,
    about: `<rect x="4" y="7" width="40" height="28" rx="5" fill="${u('indigo')}"/><rect x="7.5" y="10.5" width="33" height="21" rx="2.5" fill="${u('screen')}"/><circle cx="24" cy="21" r="7.6" fill="none" stroke="#a5b4fc" stroke-opacity=".45" stroke-width="1.4"/><circle cx="24" cy="21" r="5" fill="${u('dot')}"/><path d="M7.5 13a2.5 2.5 0 0 1 2.5-2.5h30.5V17C29 22 18 22.5 7.5 20z" fill="#fff" opacity=".08"/><path d="M19.5 35h9l1.5 4.5H18z" fill="${u('steelD')}"/><rect x="14" y="39" width="20" height="3.4" rx="1.7" fill="${u('steel')}"/>`,
    doc: `<path d="M12 4h17l10 10v27a3 3 0 0 1-3 3H12a3 3 0 0 1-3-3V7a3 3 0 0 1 3-3z" fill="${u('paperW')}" stroke="#94a3b8" stroke-opacity=".6"/><path d="M29 4v7a3 3 0 0 0 3 3h7z" fill="${u('fold')}"/><path d="M15 21h18M15 26h18M15 31h18M15 36h11" stroke="#3b82f6" stroke-opacity=".6" stroke-width="2" stroke-linecap="round"/>`,
    pic: `<rect x="5" y="8" width="38" height="32" rx="4" fill="#fff" stroke="#94a3b8" stroke-opacity=".5"/><rect x="8.5" y="11.5" width="31" height="25" rx="2" fill="${u('sky')}"/><circle cx="32" cy="18.5" r="3.6" fill="${u('sun')}"/><path d="M8.5 29l9-8.5 9.5 9.5 12.5-6v11.5a2 2 0 0 1-2 2h-27a2 2 0 0 1-2-2z" fill="${u('hill2')}"/><path d="M8.5 32.5l7-5 8 5.5 6-3.5 10 4v1a2 2 0 0 1-2 2h-27a2 2 0 0 1-2-2z" fill="${u('hill')}"/>`,
    phone: `<circle cx="24" cy="24" r="19.5" fill="${u('green')}"/><ellipse cx="24" cy="14.6" rx="13" ry="7.4" fill="${u('shine')}"/><path d="${handset}" fill="#fff" transform="translate(-1.2 1.6) scale(1.04)"/>`,
    messages: `<path d="M31 6c7 0 12.6 4.5 12.6 10 0 2.9-1.6 5.6-4.1 7.4l1 4.4-4.9-2.7c-1.4.4-3 .6-4.6.6-7 0-12.6-4.5-12.6-10S24 6 31 6z" fill="${u('blue')}"/><path d="${bubble}" fill="${u('green')}" transform="translate(-2.6 2.4) scale(.92)"/><circle cx="13.6" cy="26.6" r="2" fill="#fff"/><circle cx="19.6" cy="26.6" r="2" fill="#fff"/><circle cx="25.6" cy="26.6" r="2" fill="#fff"/><ellipse cx="17" cy="17.4" rx="9" ry="3.6" fill="#fff" opacity=".22"/>`,
    camera: `<path d="M5 17a4 4 0 0 1 4-4h6.4l2.7-3.7a2 2 0 0 1 1.6-.8h8.6a2 2 0 0 1 1.6.8l2.7 3.7H39a4 4 0 0 1 4 4v18a4 4 0 0 1-4 4H9a4 4 0 0 1-4-4z" fill="${u('cam')}"/><path d="M5 18.5h38" stroke="#fff" stroke-opacity=".12" stroke-width="3"/><circle cx="24" cy="26" r="10.6" fill="${u('steel')}"/><circle cx="24" cy="26" r="8.6" fill="#0b0d12"/><circle cx="24" cy="26" r="6.8" fill="${u('lens')}"/><path d="M18.6 28.6a6 6 0 0 0 4 3.8" fill="none" stroke="#c084fc" stroke-opacity=".7" stroke-width="1.2" stroke-linecap="round"/><circle cx="21.6" cy="23.4" r="2.2" fill="#fff" opacity=".8"/><circle cx="27" cy="29" r=".9" fill="#fff" opacity=".5"/><rect x="34" y="16" width="5" height="3" rx="1" fill="#fff6cf"/><circle cx="11" cy="18" r="1.3" fill="#ef4444"/>`,
    photos: petals(24, 24, 1.05) + '<circle cx="24" cy="24" r="2.2" fill="#fff" opacity=".9"/>',
    calendar: `<rect x="5.5" y="7" width="37" height="36" rx="5" fill="${u('paperW')}" stroke="#94a3b8" stroke-opacity=".45"/><path d="M5.5 12a5 5 0 0 1 5-5h27a5 5 0 0 1 5 5v6h-37z" fill="${u('red')}"/><text x="24" y="16" font-size="6" font-weight="700" text-anchor="middle" fill="#fff" letter-spacing=".6" ${FONT}>${WK}</text><text x="24" y="37.6" font-size="18" font-weight="600" text-anchor="middle" fill="#1f2430" ${FONT}>${DAY}</text><rect x="13" y="3.5" width="3.4" height="7.5" rx="1.7" fill="${u('metal')}"/><rect x="31.6" y="3.5" width="3.4" height="7.5" rx="1.7" fill="${u('metal')}"/>`,
    weather: `<circle cx="18" cy="18" r="13" fill="#ffd84d" opacity=".25"/><circle cx="18" cy="18" r="9.4" fill="${u('sun')}"/><path d="M15.4 40a8 8 0 0 1-1.2-15.9 11.2 11.2 0 0 1 21.1-3.4A8.7 8.7 0 1 1 36 40z" fill="${u('cloud')}" stroke="#8aa0bb" stroke-opacity=".45"/><path d="M17.5 27.5a6 6 0 0 1 4.6-5.1" stroke="#fff" stroke-width="2" stroke-linecap="round" fill="none"/>`,
    music: `<g fill="${u('music')}">${note}</g><path d="M17.8 15l18.4-4.6" stroke="#fff" stroke-opacity=".55" stroke-width="1" stroke-linecap="round"/><ellipse cx="11.6" cy="37.4" rx="2.2" ry="1.2" fill="#fff" opacity=".5" transform="rotate(-20 11.6 37.4)"/>`,
    mail: envelope(u('blueD'), u('blueL')),
    maps: `<path d="M4 11l13-4v33L4 44z" fill="#d7f0cb"/><path d="M17 7l14 4v33l-14-4z" fill="#b5dfa4"/><path d="M31 11l13-4v33l-13 4z" fill="#d7f0cb"/><path d="M4 31c5-1.6 9 1.8 13 .4 4.2-1.5 8-6 14-5 5 .8 8 2.2 13 .2" fill="none" stroke="#5aa9f5" stroke-width="3.2"/><path d="M7 43.2L41 10" stroke="#fbbf24" stroke-width="3" stroke-linecap="round"/><path d="M17 7v33M31 11v33" stroke="#000" stroke-opacity=".08"/><path d="M33 3.5a7.5 7.5 0 0 0-7.5 7.5c0 5.6 7.5 12.8 7.5 12.8s7.5-7.2 7.5-12.8A7.5 7.5 0 0 0 33 3.5z" fill="${u('red')}"/><circle cx="33" cy="11" r="2.8" fill="#fff"/>`,
    computer: monitor(u('blueL'), '<path d="M6.5 27c9-7 20-9 35-8v10.9a1.6 1.6 0 0 1-1.6 1.6H8.1a1.6 1.6 0 0 1-1.6-1.6z" fill="#1c3fae" opacity=".45"/>'),
    pc: `<rect x="5" y="31" width="38" height="11.5" rx="2.5" fill="${u('beige')}" stroke="#9b8f76" stroke-opacity=".5"/><rect x="9" y="35.4" width="15" height="2.2" rx="1.1" fill="#8b8270"/><circle cx="37.5" cy="36.5" r="1.4" fill="#22c55e"/><rect x="20" y="28" width="8" height="3.5" fill="#b9ae97"/><rect x="8" y="4.5" width="32" height="25" rx="3.5" fill="${u('beige')}" stroke="#9b8f76" stroke-opacity=".5"/><rect x="11.5" y="8" width="25" height="17.5" rx="2.4" fill="${u('violet')}"/><path d="M16 13l3.4 2.8L16 18.6M21.6 19.4h6" fill="none" stroke="#e9d5ff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path d="M11.5 10.4A2.4 2.4 0 0 1 13.9 8h22.6v6c-8 4-17 4.5-25 2.6z" fill="#fff" opacity=".12"/>`,
    trash: `<path d="M11 14h26l-2.4 25.4A4 4 0 0 1 30.6 43H17.4a4 4 0 0 1-4-3.6z" fill="${u('bin')}" stroke="#475569" stroke-opacity=".8"/><path d="M18 18.5l.8 20M24 18.5v20M30 18.5l-.8 20" stroke="#64748b" stroke-opacity=".5" stroke-width="1.8" stroke-linecap="round"/><path d="M14.6 17.5l1.8 21.5" stroke="#fff" stroke-opacity=".8" stroke-width="1.4" stroke-linecap="round"/><path d="M19 9.5V8a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v1.5" fill="none" stroke="#64748b" stroke-width="2"/><rect x="8" y="9.5" width="32" height="5.6" rx="2.8" fill="${u('steel')}" stroke="#475569" stroke-opacity=".8"/>`,
    disk: `<path d="M8.5 13.5L12 8h24l3.5 5.5z" fill="#e8ecf2" stroke="#94a3b8" stroke-opacity=".5"/><rect x="5" y="13" width="38" height="24" rx="4" fill="${u('steel')}" stroke="#475569" stroke-opacity=".8"/><path d="M5.6 25h36.8" stroke="#64748b" stroke-opacity=".3"/><path d="M5.6 26h36.8" stroke="#fff" stroke-opacity=".7"/><rect x="9" y="30" width="20" height="2.6" rx="1.3" fill="#475569" opacity=".55"/><circle cx="37" cy="31.3" r="1.8" fill="#22c55e"/><circle cx="36.6" cy="30.8" r=".6" fill="#fff" opacity=".8"/>`,
    user: `<circle cx="24" cy="24" r="19" fill="${u('violetL')}"/><circle cx="24" cy="19" r="6.8" fill="#fff"/><path d="M11.8 38.7c1.8-6.2 6.4-10.2 12.2-10.2s10.4 4 12.2 10.2A19 19 0 0 1 11.8 38.7z" fill="#fff"/><ellipse cx="24" cy="13" rx="12" ry="6" fill="#fff" opacity=".14"/>`,
    power: `<circle cx="24" cy="24" r="19" fill="${u('redR')}"/><ellipse cx="24" cy="14.5" rx="12.5" ry="7" fill="${u('shine')}"/><path d="M24 13v11M17 17.4a10 10 0 1 0 14 0" fill="none" stroke="#fff" stroke-width="3.4" stroke-linecap="round"/>`,
    help: `<circle cx="24" cy="24" r="19" fill="${u('blueR')}"/><ellipse cx="24" cy="14.5" rx="12.5" ry="7" fill="${u('shine')}"/><path d="M18.6 19.2a5.4 5.4 0 1 1 7.6 4.9c-1.4.7-2.2 1.8-2.2 3.2v1.4" fill="none" stroke="#fff" stroke-width="3.6" stroke-linecap="round"/><circle cx="24" cy="34.2" r="2.3" fill="#fff"/>`,
    run: `<rect x="5" y="9" width="38" height="30" rx="4" fill="${u('paperW')}" stroke="#64748b" stroke-opacity=".5"/><path d="M5 13a4 4 0 0 1 4-4h30a4 4 0 0 1 4 4v3H5z" fill="${u('blueD')}"/><path d="M13 22.5l5.4 4.2-5.4 4.2" fill="none" stroke="#2563eb" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><path d="M22 31h12" stroke="#2563eb" stroke-width="3" stroke-linecap="round"/>`,
    find: `<path d="M29.5 29.5l11 11" stroke="${u('handle')}" stroke-width="6.4" stroke-linecap="round"/><circle cx="20" cy="20" r="13.2" fill="${u('steel')}" stroke="#64748b" stroke-opacity=".5"/><circle cx="20" cy="20" r="10.2" fill="${u('glass')}"/><path d="M13.4 18.2a7.4 7.4 0 0 1 5.8-6" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/>`,
    printer: `<rect x="13" y="5" width="22" height="14" rx="1.5" fill="#fff" stroke="#94a3b8" stroke-opacity=".7"/><rect x="5" y="16" width="38" height="18" rx="4" fill="${u('steel')}" stroke="#64748b" stroke-opacity=".5"/><path d="M6 19h36" stroke="#fff" stroke-opacity=".8"/><rect x="11" y="27.5" width="26" height="3.2" rx="1.6" fill="#334155"/><path d="M13 29.5h22v12a1.5 1.5 0 0 1-1.5 1.5h-19a1.5 1.5 0 0 1-1.5-1.5z" fill="#fff" stroke="#94a3b8" stroke-opacity=".7"/><path d="M17 34h14M17 38h9" stroke="#60a5fa" stroke-width="1.8" stroke-linecap="round"/><circle cx="37" cy="21.8" r="1.5" fill="#22c55e"/>`,
    network: `<path d="M14 21v8.5h20V27" fill="none" stroke="#f59e0b" stroke-width="2.6" stroke-linejoin="round"/><rect x="3" y="5" width="22" height="15" rx="2.5" fill="${u('bezel')}"/><rect x="5" y="7" width="18" height="11" rx="1" fill="${u('blueL')}"/><rect x="23" y="26" width="22" height="15" rx="2.5" fill="${u('bezel')}"/><rect x="25" y="28" width="18" height="11" rx="1" fill="${u('blueL')}"/><rect x="10" y="20" width="8" height="2.4" rx="1" fill="#64748b"/><rect x="30" y="41" width="8" height="2.4" rx="1" fill="#64748b"/>`,
    launch: `<rect x="4" y="4" width="40" height="40" rx="11" fill="${u('plate')}"/><rect x="4.6" y="4.6" width="38.8" height="38.8" rx="10.4" fill="none" stroke="#fff" stroke-opacity=".14" stroke-width="1.2"/>` +
      ['#ff6b5e', '#ffbd3d', '#ffe14d', '#41d37a', '#2fcfc0', '#3d9bff', '#8d6bff', '#ff6bb5', '#e5e7eb'].map((c, i) => `<rect x="${f2(11 + (i % 3) * 9.4)}" y="${f2(11 + ((i / 3) | 0) * 9.4)}" width="7" height="7" rx="2.2" fill="${c}"/>`).join(''),
    store: `<path d="M8 16h32l-2 24.2a4 4 0 0 1-4 3.6H14a4 4 0 0 1-4-3.6z" fill="${u('bag')}"/><path d="M8 16h32l-.35 4.2H8.35z" fill="#000" opacity=".14"/><path d="M17 20v-6.5a7 7 0 0 1 14 0V20" fill="none" stroke="#e8edff" stroke-width="2.8" stroke-linecap="round"/><path d="${star(24, 31.5, 7.4, 3.2)}" fill="#fff"/><path d="M10.4 19.5l1.8 20" stroke="#fff" stroke-opacity=".35" stroke-width="1.4" stroke-linecap="round"/>`,
  };

  const DEF = {};
  Object.keys(B).forEach(k => { DEF[k] = S(B[k]); });

  /* ---------- tiles: full-bleed 48 x 48 squares (the era's CSS clips them to a squircle or circle) ---------- */
  lg('tPhone', ['#6af08a', '#12b23e']);
  lg('tMsg', ['#7bea8f', '#1fba5a']);
  lg('tCam', ['#f3f4f7', '#b4bac5']);
  lg('tMail', ['#5ec1ff', '#1667ee']);
  lg('tMusic', ['#ff7a8a', '#f5224b']);
  lg('tWx', ['#56b5ff', '#1d62e6']);
  lg('tCalc', ['#3c3f46', '#141518']);
  lg('tTerm', ['#3a3f4a', '#101216']);
  lg('tSet', ['#b1b7c2', '#646b78']);
  lg('tFiles', ['#6fd0ff', '#1d7ff0']);
  lg('tAbout', ['#9aa1ff', '#4c3fdc']);
  lg('tPc', ['#a98bff', '#5a2fd0']);
  lg('tWhite', ['#ffffff', '#eceff3']);
  lg('tBrowser', ['#ffffff', '#dde7f3']);
  lg('tClock', ['#2c2e33', '#08090b']);
  lg('tMines', ['#eef1f5', '#b9c1cc']);
  lg('tNote', ['#ffe066', '#f7b928']);
  lg('tStore', ['#6fb1ff', '#6a3cf0']);
  lg('tLaunch', ['#5a6172', '#262a33']);
  lg('wt', ['#ffffff', '#e6ebf2']);
  lg('cell', ['#ffffff', '#cfd6df']);
  lg('cellO', ['#dfe4ea', '#eef1f4']);

  const bg = id => `<rect width="48" height="48" fill="${u(id)}"/>`;
  const fit = (body, s = .78, dx = 0, dy = 0) => `<g transform="translate(${f2(24 - 24 * s + dx)} ${f2(24 - 24 * s + dy)}) scale(${s})">${body}</g>`;
  const T = {
    phone: bg('tPhone') + `<path d="${handset}" fill="#fff" transform="translate(-4.6 -3.6) scale(1.2)"/>`,
    messages: bg('tMsg') + `<path d="${bubble}" fill="#fff" transform="translate(1 .6) scale(.96)"/>`,
    camera: bg('tCam') + fit(B.camera, .86, 0, 1),
    photos: bg('tWhite') + petals(24, 24, 1.15, .86) + '<circle cx="24" cy="24" r="2.2" fill="#fff" opacity=".9"/>',
    calendar: bg('tWhite') + `<path d="M0 0h48v15H0z" fill="${u('red')}"/><text x="24" y="11" font-size="7.4" font-weight="700" text-anchor="middle" fill="#fff" letter-spacing=".8" ${FONT}>${WK}</text><text x="24" y="39.5" font-size="22" font-weight="400" text-anchor="middle" fill="#1f2430" ${FONT}>${DAY}</text>`,
    weather: bg('tWx') + `<circle cx="17.5" cy="18" r="8.6" fill="${u('sun')}"/><path d="M15.6 37.5a7 7 0 0 1-1-13.9 9.8 9.8 0 0 1 18.5-3A7.6 7.6 0 1 1 34 37.5z" fill="${u('wt')}"/>`,
    music: bg('tMusic') + `<g fill="#fff" transform="translate(4.8 3.2) scale(.8)">${note}</g>`,
    mail: bg('tMail') + `<rect x="8" y="13" width="32" height="22" rx="3.5" fill="${u('wt')}"/><path d="M9 14.6l15 11.4 15-11.4" fill="none" stroke="#7fb2ee" stroke-width="2" stroke-linejoin="round"/><path d="M9.6 33.6l10.6-9.4M38.4 33.6L27.8 24.2" stroke="#c6d6ea" stroke-width="1.4"/>`,
    maps: `<rect width="48" height="48" fill="#eaf3df"/><path d="M0 30c8-3 14 3 22 0s16-9 26-6v24H0z" fill="#bfe3ad"/><path d="M-2 40c10-6 20 0 30-6s16-5 22-6" fill="none" stroke="#6fb6ff" stroke-width="5"/><path d="M14 0l9 48" stroke="#fff" stroke-width="5"/><path d="M0 18l48-6" stroke="#ffd24a" stroke-width="4.5"/><path d="M33 7a8 8 0 0 0-8 8c0 6 8 13.6 8 13.6S41 21 41 15a8 8 0 0 0-8-8z" fill="${u('red')}" stroke="#fff" stroke-width="1.2"/><circle cx="33" cy="15" r="3" fill="#fff"/>`,
    notepad: `<rect width="48" height="48" fill="${u('paper')}"/><path d="M0 0h48v13H0z" fill="${u('tNote')}"/><path d="M0 13h48v1.2H0z" fill="#c98b00" opacity=".35"/><path d="M7 22h34M7 28.5h34M7 35h34M7 41.5h22" stroke="#c9cfd8" stroke-width="1.4" stroke-linecap="round"/>` +
      [8, 14, 20, 26, 32, 38].map(x => `<circle cx="${x + 1}" cy="9" r="1.3" fill="#9a6400" opacity=".4"/>`).join(''),
    calc: bg('tCalc') + `<rect x="8" y="7.5" width="32" height="10" rx="2.6" fill="${u('lcd')}"/><text x="37" y="15.8" font-size="7.6" font-weight="700" text-anchor="end" fill="#1d5a3a" ${FONT}>3.14</text>` +
      [0, 1, 2].map(r => [0, 1, 2, 3].map(c => `<circle cx="${12 + c * 8}" cy="${25 + r * 8}" r="3.2" fill="${c === 3 ? u('orange') : r === 0 ? '#a5aab4' : '#5b606a'}"/>`).join('')).join(''),
    paint: bg('tWhite') + fit(B.paint, .84, -1, 1),
    files: bg('tFiles') + `<path d="M8 15.5a3 3 0 0 1 3-3h7.6a3 3 0 0 1 2.2 1L23 16h14a3 3 0 0 1 3 3v15.5a3 3 0 0 1-3 3H11a3 3 0 0 1-3-3z" fill="#d9efff"/><path d="M8 21.5a2.5 2.5 0 0 1 2.5-2.5h27a2.5 2.5 0 0 1 2.5 2.5v13a3 3 0 0 1-3 3H11a3 3 0 0 1-3-3z" fill="${u('wt')}"/>`,
    mines: bg('tMines') + [0, 1, 2].map(r => [0, 1, 2].map(c => {
      const x = f2(6 + c * 12.4), y = f2(6 + r * 12.4), open = (r + c) % 2 === 1 || (r === 1 && c === 1);
      return `<rect x="${x}" y="${y}" width="11.2" height="11.2" rx="2.4" fill="${open ? u('cellO') : u('cell')}" stroke="#8d97a5" stroke-opacity=".55"/>`;
    }).join('')).join('') + `<text x="23.9" y="16" font-size="9" font-weight="800" text-anchor="middle" fill="#2563eb" ${FONT}>1</text><text x="11.6" y="28.4" font-size="9" font-weight="800" text-anchor="middle" fill="#16a34a" ${FONT}>2</text>` +
      `<circle cx="24" cy="24" r="3.4" fill="#151a22"/><path d="M24 18.6v10.8M18.6 24h10.8M20.2 20.2l7.6 7.6M27.8 20.2l-7.6 7.6" stroke="#151a22" stroke-width="1.6" stroke-linecap="round"/><circle cx="22.9" cy="22.9" r="1" fill="#fff"/>` +
      `<path d="M35.5 32.5v7" stroke="#374151" stroke-width="1.4" stroke-linecap="round"/><path d="M36 32.6l4.6 1.8L36 36.2z" fill="#ef4444"/>`,
    browser: bg('tBrowser') + fit(B.browser, .86),
    terminal: bg('tTerm') + `<path d="M0 0h48v9H0z" fill="#fff" opacity=".08"/><path d="M10 18l7.2 5.6L10 29.2" fill="none" stroke="#5af78e" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/><path d="M21 31h13" stroke="#5af78e" stroke-width="3.4" stroke-linecap="round"/>`,
    clock: bg('tClock') + fit(`<circle cx="24" cy="24" r="19" fill="${u('face')}"/>${ticks(24, 24, 14.6, 16.8, '#20242c', 1.4, 2.6)}<path d="M24 24L16.6 19.8" stroke="#111" stroke-width="3" stroke-linecap="round"/><path d="M24 24l11.4-6.6" stroke="#111" stroke-width="2.2" stroke-linecap="round"/><path d="M27 18.8L16.6 36.8" stroke="#f97316" stroke-width="1.2" stroke-linecap="round"/><circle cx="24" cy="24" r="2" fill="#f97316"/><circle cx="24" cy="24" r=".8" fill="#fff"/>`, .88),
    settings: bg('tSet') + fit(B.settings, .9),
    about: bg('tAbout') + `<rect x="9" y="11.5" width="30" height="20.5" rx="4" fill="none" stroke="#fff" stroke-width="3"/><circle cx="24" cy="21.8" r="4.4" fill="#fff"/><path d="M19 37.5h10" stroke="#fff" stroke-width="3" stroke-linecap="round"/><path d="M24 32v5" stroke="#fff" stroke-width="3"/>`,
    pc: bg('tPc') + fit(B.pc, .8),
    launch: bg('tLaunch') + ['#ff6b5e', '#ffbd3d', '#ffe14d', '#41d37a', '#2fcfc0', '#3d9bff', '#8d6bff', '#ff6bb5', '#e5e7eb'].map((c, i) => `<rect x="${f2(10 + (i % 3) * 10.6)}" y="${f2(10 + ((i / 3) | 0) * 10.6)}" width="7.4" height="7.4" rx="2.3" fill="${c}"/>`).join(''),
    store: bg('tStore') + `<path d="M12 18h24l-1.5 17.6a3 3 0 0 1-3 2.7H16.5a3 3 0 0 1-3-2.7z" fill="#fff"/><path d="M19 19v-4a5 5 0 0 1 10 0v4" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/><path d="${star(24, 28.4, 5.6, 2.4)}" fill="#7c5cf6"/>`,
  };
  ['computer', 'trash', 'disk', 'folder', 'user', 'power', 'help', 'run', 'find', 'printer', 'network', 'doc', 'pic'].forEach(k => { T[k] = bg('tWhite') + fit(B[k], .8); });

  /* finishes layered over a tile, per era family */
  lg('glassTop', [['#ffffff', 0, .5], ['#ffffff', .42, .06], ['#ffffff', .6, 0]]);
  lg('glassBot', [['#000000', .6, 0], ['#000000', 1, .14]]);
  lg('holo', ['#7cf7ff', '#b28bff', '#ff8bd8', '#ffe08b', '#7cf7ff'], 0, 0, 1, 1);
  lg('gloss', [['#ffffff', 0, .7], ['#ffffff', 1, .12]]);
  const FIN = {
    flat: '',
    /* flat pastel (s2026): wash the tile toward white so colours read soft and shading flattens */
    pastel: `<rect width="48" height="48" fill="#fff" opacity=".38"/>`,
    glass: `<rect width="48" height="48" fill="${u('glassTop')}"/><rect width="48" height="48" fill="${u('glassBot')}"/>`,
    holo: `<rect width="48" height="48" fill="${u('glassTop')}"/><rect width="48" height="48" fill="${u('glassBot')}"/><circle cx="24" cy="24" r="23" fill="none" stroke="${u('holo')}" stroke-width="2" opacity=".85"/>`,
    gloss: `<path d="M-6 0h60v20C40 27 8 27-6 20z" fill="${u('gloss')}"/>`,
    depth: `<rect width="48" height="48" fill="${u('glassBot')}" opacity=".7"/><path d="M0 0h48v16C34 20 14 20 0 16z" fill="#fff" opacity=".1"/>`,
  };
  const tile = (id, fin = 'flat') => T[id] ? `<svg viewBox="0 0 48 48" class="eoi-tile" aria-hidden="true">${T[id]}${FIN[fin] || ''}</svg>` : '';

  /* ---------- the one shared <defs> ---------- */
  function mountDefs() {
    let s = document.getElementById('eoi-defs');
    if (!s) {
      s = document.createElementNS(NS, 'svg');
      s.id = 'eoi-defs'; s.setAttribute('aria-hidden', 'true'); s.setAttribute('focusable', 'false');
      s.style.cssText = 'position:absolute;left:0;top:0;width:0;height:0;overflow:hidden;pointer-events:none';
      (document.body || document.documentElement).prepend(s);
    }
    s.innerHTML = '<defs>' + Object.values(D).join('') + '</defs>';
  }
  if (document.body) mountDefs(); else document.addEventListener('DOMContentLoaded', mountDefs);

  /* ---------- per-era tiles ----------
     sel: the element that holds one app icon. The era's own hook runs first; then the tile goes in,
     and an observer dresses icons the era adds later (drawer, search, dock changes). */
  const PHONE_SEL = '.p-app-ic[data-app] .ic';
  const hostId = el => { const h = el.closest('[data-app]'); return h && h.dataset.app; };
  /* m2020 builds its own squircles (span.m20i.m20i-<id>, masked to the squircle shape) for the dock,
     Launchpad, Spotlight and widgets: keep its shape and put the tile inside. */
  const m20Id = el => { const m = /\bm20i-(\w+)/.exec(el.className); return m && m[1] !== 'gen' ? m[1] : hostId(el); };
  /* 2014 paper: the era draws a white glyph on a flat circle; add the long 45-degree shadow those icons had */
  let lsN = 0;
  const longShadow = ic => {
    const ls = ic.querySelector('.ls'); if (!ls) return false;
    if (ic.querySelector('.eoi-long')) return true;
    const g = (ls.innerHTML.match(/<g[\s\S]*<\/g>/) || [])[0]; if (!g) return false;
    const id = 'eoi-ls' + (++lsN);
    let uses = ''; for (let k = 1; k <= 26; k++) uses += `<use href="#${id}" x="${k * .5}" y="${k * .5}"/>`;
    ic.insertAdjacentHTML('afterbegin', `<svg class="eoi-long" viewBox="0 0 24 24" aria-hidden="true"><g opacity=".2" color="#000"><g id="${id}">${g}</g>${uses}</g></svg>`);
    return true;
  };
  const perEra = {
    i2025: { sel: PHONE_SEL, fin: 'glass' },
    i2027: { sel: PHONE_SEL, fin: 'holo' },
    p2023: { sel: PHONE_SEL, fin: 'depth' },
    p2014: { sel: PHONE_SEL, custom: longShadow },
    m2020: { sel: '.m20i', fin: 'depth', root: 'desktop', idOf: m20Id, skipIds: ['trash', 'folder', 'doc', 'pic', 'disk'] },
  };
  let mo = null;
  function dress(cfg, root) {
    const list = root.matches && root.matches(cfg.sel) ? [root] : root.querySelectorAll ? root.querySelectorAll(cfg.sel) : [];
    list.forEach(ic => {
      const id = (cfg.idOf || hostId)(ic);
      if (!id || ic.dataset.eoi === id || (cfg.skipIds && cfg.skipIds.includes(id))) return;
      if (cfg.custom) { if (cfg.custom(ic, id)) ic.dataset.eoi = id; return; }
      if (!T[id]) return;
      ic.dataset.eoi = id;
      ic.classList.add('eoi-ic');
      ic.innerHTML = tile(id, cfg.fin);
    });
  }
  function apply(era) {
    const id = era && era.id ? era.id : era;
    if (mo) { mo.disconnect(); mo = null; }
    document.documentElement.classList.toggle('eoi-tiles', !!perEra[id]);
    const cfg = perEra[id]; if (!cfg) return;
    const root = document.getElementById(cfg.root || 'phonestage') || document.body;
    dress(cfg, root);
    mo = new MutationObserver(recs => {
      if (document.documentElement.dataset.era !== id) return;
      for (const r of recs) r.addedNodes.forEach(n => { if (n.nodeType === 1) dress(cfg, n); });
    });
    mo.observe(root, { childList: true, subtree: true });
  }

  window.ErrorOSIcons = { default: DEF, tile: T, perEra, render: tile, apply, mountDefs };
})();
