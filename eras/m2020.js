/* ErrorOS era m2020 "Dockside 2020": hooks that dress the shared desktop like the 2020-2021 desktop
   (translucent menu bar, floating dock, app grid, Control Centre, Notification Centre, search).
   All artwork below is original. */
(function () {
  const ERA = 'm2020';
  const on = () => document.body.classList.contains('era-' + ERA);
  const NS = 'http://www.w3.org/2000/svg';
  let uid = 0;
  const sv = (body, vb = '0 0 64 64') => `<svg xmlns="${NS}" viewBox="${vb}" aria-hidden="true" focusable="false">${body}</svg>`;
  const FONT = '-apple-system,BlinkMacSystemFont,Inter,Helvetica,Arial,sans-serif';

  /* ---------- app icons: rounded-square tiles with original glyphs ---------- */
  const gear = (cx, cy, r, teeth, c1, c2) => {
    const circ = 2 * Math.PI * (r + 2.6), d = (circ / teeth / 2).toFixed(3);
    return `<circle cx="${cx}" cy="${cy}" r="${r + 2.6}" fill="none" stroke="${c1}" stroke-width="5.4" stroke-dasharray="${d} ${d}"/><circle cx="${cx}" cy="${cy}" r="${r}" fill="${c1}"/><circle cx="${cx}" cy="${cy}" r="${r * .5}" fill="${c2}"/><circle cx="${cx}" cy="${cy}" r="${r * .26}" fill="${c1}"/>`;
  };
  const ART = {
    files: () => sv('<path d="M11 21.5a4.5 4.5 0 0 1 4.5-4.5h10.2l4.6 4.6h18.2a4.5 4.5 0 0 1 4.5 4.5v18.4a4.5 4.5 0 0 1-4.5 4.5H15.5a4.5 4.5 0 0 1-4.5-4.5z" fill="#d9efff"/><path d="M11 28.5a4 4 0 0 1 4-4h34a4 4 0 0 1 4 4v15.9a4.5 4.5 0 0 1-4.5 4.5h-33a4.5 4.5 0 0 1-4.5-4.5z" fill="#fff"/><path d="M24 37.5h16" stroke="#7cc3ff" stroke-width="2.6" stroke-linecap="round"/>'),
    launch: () => sv(['#ff5f57', '#ffbd2e', '#ffe14d', '#3fd35f', '#2fd0c4', '#3fa2ff', '#8e6cff', '#ff6bb5', '#d1d1d6'].map((c, i) =>
      `<rect x="${14 + (i % 3) * 13}" y="${14 + ((i / 3) | 0) * 13}" width="10" height="10" rx="3" fill="${c}"/>`).join('')),
    browser: () => sv('<circle cx="32" cy="32" r="22" fill="#1f8bff"/><path d="M32 10a22 22 0 0 1 22 22H10a22 22 0 0 1 22-22z" fill="#46a9ff" opacity=".55"/><g fill="none" stroke="#fff" stroke-width="2" opacity=".92"><ellipse cx="32" cy="32" rx="9.5" ry="21.5"/><path d="M10.5 32h43M13.5 21h37M13.5 43h37M32 10.5v43"/></g>'),
    messages: () => sv('<path d="M32 14C19.8 14 10 22.1 10 32.2c0 5.8 3.2 10.9 8.3 14.2-.5 3-2 5.6-4.1 7.4 4.3-.2 8.1-1.8 10.8-4.1 2.2.6 4.5.8 7 .8 12.2 0 22-8.1 22-18.3S44.2 14 32 14z" fill="#fff"/>'),
    phone: () => sv('<path d="M22.6 14.4l4.9-1.2 4.4 10.2-3.9 3.4a24 24 0 0 0 10.9 11l3.5-3.9 10.1 4.4-1.2 4.9c-.6 2.4-2.9 4-5.4 3.7C30.4 45 19 33.6 17.1 18.1c-.3-2.4 1.2-4.5 3.5-5.1z" fill="#fff"/>'),
    mail: () => sv('<rect x="11" y="19" width="42" height="28" rx="4.5" fill="#fff"/><path d="M12.6 21.2L32 36.2l19.4-15" fill="none" stroke="#8cc4ff" stroke-width="2.6" stroke-linejoin="round"/><path d="M12.8 45l13-12.5M51.2 45l-13-12.5" stroke="#d6e9ff" stroke-width="2"/>'),
    maps: () => sv('<path d="M0 0h30l-9 25L0 34z" fill="#a6db8c"/><path d="M40 64c2-11 11-18 24-20v20z" fill="#73c2f3"/><path d="M-4 47L68 19" stroke="#fff" stroke-width="7"/><path d="M19 -4l16 72" stroke="#ffd34e" stroke-width="5.5"/><path d="M-4 47L68 19" stroke="#e1e3e6" stroke-width="1" opacity=".6"/><path d="M42 12.5a9.5 9.5 0 0 0-9.5 9.5c0 7.3 9.5 15.5 9.5 15.5s9.5-8.2 9.5-15.5A9.5 9.5 0 0 0 42 12.5z" fill="#ff3b30"/><circle cx="42" cy="22" r="3.6" fill="#fff"/>'),
    photos: () => sv('<rect x="10" y="13" width="44" height="38" rx="6" fill="#7fd0ff"/><path d="M10 34h44v11a6 6 0 0 1-6 6H16a6 6 0 0 1-6-6z" fill="#ffb7a0"/><circle cx="40" cy="25" r="6" fill="#ffd23f"/><path d="M10 47l13-15 9 9 7-6 15 12v-2a6 6 0 0 1-6 6H16a6 6 0 0 1-6-6z" fill="#8e5cf6"/><path d="M10 51l12-9 12 6 20-6v3a6 6 0 0 1-6 6H16a6 6 0 0 1-6-6z" fill="#ff5f8a"/>'),
    calendar: () => {
      const d = new Date();
      return sv(`<text x="32" y="22" text-anchor="middle" font-family="${FONT}" font-size="11" font-weight="600" letter-spacing=".5" fill="#ff3b30">${d.toLocaleDateString('en-GB', { weekday: 'short' }).toUpperCase()}</text>` +
        `<text x="32" y="51" text-anchor="middle" font-family="${FONT}" font-size="30" font-weight="300" fill="#1c1c1e">${d.getDate()}</text>`);
    },
    notepad: () => sv('<path d="M0 0h64v20H0z" fill="#ffd426"/><path d="M0 20h64v1.5H0z" fill="#e5b800"/><path d="M11 31h42M11 39h42M11 47h42M11 55h30" stroke="#d6d6db" stroke-width="1.4"/><path d="M14 26h20" stroke="#8e8e93" stroke-width="2" stroke-linecap="round" opacity=".35"/>'),
    music: () => sv('<path d="M26.5 44V21.5l19-4.2v22" fill="none" stroke="#fff" stroke-width="3.4" stroke-linejoin="round"/><ellipse cx="21.5" cy="44.5" rx="5.6" ry="4.4" transform="rotate(-18 21.5 44.5)" fill="#fff"/><ellipse cx="40.5" cy="40" rx="5.6" ry="4.4" transform="rotate(-18 40.5 40)" fill="#fff"/>'),
    calc: () => sv('<rect x="12" y="12" width="18.5" height="18.5" rx="5" fill="#6e6e73"/><rect x="33.5" y="12" width="18.5" height="18.5" rx="5" fill="#6e6e73"/><rect x="12" y="33.5" width="18.5" height="18.5" rx="5" fill="#6e6e73"/><rect x="33.5" y="33.5" width="18.5" height="18.5" rx="5" fill="#ff9f0a"/><g stroke="#fff" stroke-width="2.6" stroke-linecap="round"><path d="M21.25 16.5v9.5M16.5 21.25h9.5M38.5 21.25h9.5M18 39.5l6.5 6.5M24.5 39.5L18 46M38.5 40h9.5M38.5 45.5h9.5"/></g>'),
    terminal: () => sv('<rect x="8" y="11" width="48" height="40" rx="5" fill="#111113"/><path d="M8 16a5 5 0 0 1 5-5h38a5 5 0 0 1 5 5v1H8z" fill="#3a3a3e"/><path d="M15 25l6.5 5.2L15 35.4" fill="none" stroke="#fff" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/><path d="M25 37h9" stroke="#fff" stroke-width="2.8" stroke-linecap="round"/>'),
    settings: () => sv(gear(32, 32, 14.5, 14, '#ececf0', '#8e8e95') + '<circle cx="32" cy="32" r="22.5" fill="none" stroke="#5f5f66" stroke-width="1" opacity=".35"/>'),
    about: () => sv('<path fill="#fff" fill-rule="evenodd" d="M20.5 16h23a5 5 0 0 1 5 5v14.5a5 5 0 0 1-5 5h-23a5 5 0 0 1-5-5V21a5 5 0 0 1 5-5zM32 23.6a4.6 4.6 0 1 0 0 9.2 4.6 4.6 0 0 0 0-9.2z"/><rect x="25" y="44" width="14" height="3.6" rx="1.8" fill="#fff"/>'),
    camera: () => sv('<path d="M14 25a5 5 0 0 1 5-5h4.5l3-4.5h11l3 4.5H45a5 5 0 0 1 5 5v17a5 5 0 0 1-5 5H19a5 5 0 0 1-5-5z" fill="#2c2c2e"/><circle cx="32" cy="33.5" r="10" fill="#4a4a4e"/><circle cx="32" cy="33.5" r="7" fill="#1a5d8c"/><circle cx="32" cy="33.5" r="3.8" fill="#0b2338"/><circle cx="29.5" cy="31" r="1.8" fill="#fff" opacity=".7"/><circle cx="44.5" cy="25.5" r="1.6" fill="#ffd60a"/>'),
    clock: () => {
      let t = '';
      for (let i = 0; i < 12; i++) t += `<path d="M32 13.5v${i % 3 ? 2.5 : 4}" stroke="#1c1c1e" stroke-width="${i % 3 ? 1.4 : 2.2}" transform="rotate(${i * 30} 32 32)"/>`;
      return sv(`<circle cx="32" cy="32" r="21" fill="#fff"/>${t}<path d="M32 32l-7.5-6" stroke="#1c1c1e" stroke-width="3" stroke-linecap="round"/><path d="M32 32l9.5-10" stroke="#1c1c1e" stroke-width="2.4" stroke-linecap="round"/><path d="M32 36l-4 6M32 32l7 11" stroke="#ff9500" stroke-width="1.3" stroke-linecap="round"/><circle cx="32" cy="32" r="1.8" fill="#ff9500"/>`);
    },
    mines: () => sv('<g stroke="#1c1c1e" stroke-width="3" stroke-linecap="round"><path d="M32 15v6M32 43v6M15 32h6M43 32h6M20 20l4.2 4.2M39.8 39.8L44 44M44 20l-4.2 4.2M24.2 39.8L20 44"/></g><circle cx="32" cy="32" r="11.5" fill="#1c1c1e"/><circle cx="28" cy="28" r="3" fill="#fff" opacity=".85"/>'),
    paint: () => sv('<path d="M32 12a20 20 0 1 0 0 40c3 0 4.4-2.2 3.5-4.6-1-2.6.7-5.1 3.5-5.1H43a9 9 0 0 0 9-9C52 21.2 43 12 32 12z" fill="#f4dfc4"/><circle cx="23" cy="28" r="3.8" fill="#ff3b30"/><circle cx="30.5" cy="20.5" r="3.8" fill="#ffcc00"/><circle cx="40.5" cy="23.5" r="3.8" fill="#34c759"/><circle cx="22.5" cy="38.5" r="3.8" fill="#0a84ff"/>'),
    weather: () => sv('<circle cx="25" cy="25" r="9" fill="#ffd60a"/><path d="M23.5 47a7.5 7.5 0 0 1 .8-15 10 10 0 0 1 19.2 3 6 6 0 0 1 .5 12z" fill="#fff"/>'),
    trash: () => sv('<path d="M15.5 17.5h33l-3.1 37.3a4 4 0 0 1-4 3.7H22.6a4 4 0 0 1-4-3.7z" fill="#f2f4f7" fill-opacity=".88" stroke="#9aa3ae" stroke-width="1.1"/><g stroke="#b9c0c9" stroke-width="1.1"><path d="M24 21.5l1.2 33M32 21.5v33M40 21.5l-1.2 33"/><path d="M17.6 30h28.8M18.3 39h27.4M19 48h26" opacity=".7"/></g><rect x="12.5" y="12" width="39" height="6.5" rx="3" fill="#e3e7ec" stroke="#9aa3ae" stroke-width="1.1"/>'),
  };
  /* A tile: the coloured rounded square (CSS) with the drawing on top */
  const tile = id => `<span class="m20i m20i-${ART[id] ? id : 'gen'}"${ART[id] ? '' : ` style="--c:${(window.ErrorOS.APPS[id] || {}).c || '#8e8e93'}"`}>${ART[id] ? ART[id]() : (window.ErrorOS.GLYPH[id] || window.ErrorOS.ICON[id] || '')}</span>`;

  /* ---------- small line glyphs (menu bar, control centre, toolbars) ---------- */
  const G = {
    batt: sv('<rect x=".75" y=".75" width="23" height="11.5" rx="3.4" fill="none" stroke="currentColor" stroke-opacity=".42" stroke-width="1"/><rect x="2.4" y="2.4" width="17.2" height="8.2" rx="1.8" fill="currentColor"/><path d="M25.3 4.6v3.8c.9-.3 1.5-1 1.5-1.9s-.6-1.6-1.5-1.9z" fill="currentColor" fill-opacity=".42"/>', '0 0 27 13'),
    wifi: sv('<g fill="currentColor"><path d="M8.5 2.2c2.9 0 5.6 1.1 7.6 3l1-1.1A12.4 12.4 0 0 0 8.5.7 12.4 12.4 0 0 0 .4 4.1l1 1.1a11 11 0 0 1 7.1-3z"/><path d="M8.5 5.6c2 0 3.8.7 5.2 2l1-1.1a9 9 0 0 0-6.2-2.4 9 9 0 0 0-6.2 2.4l1 1.1a7.6 7.6 0 0 1 5.2-2z"/><path d="M8.5 9c1.1 0 2.1.4 2.9 1.1l1-1.1a5.6 5.6 0 0 0-3.9-1.6 5.6 5.6 0 0 0-3.9 1.6l1 1.1c.8-.7 1.8-1.1 2.9-1.1z"/><path d="M8.5 13l2.2-2.4a3.3 3.3 0 0 0-4.4 0z"/></g>', '0 0 17 13'),
    spot: sv('<circle cx="6" cy="6" r="4.9" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M9.6 9.6l4 4" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/>', '0 0 14.5 14.5'),
    cc: sv('<g fill="none" stroke="currentColor" stroke-width="1.25"><rect x=".7" y=".7" width="14.6" height="5.6" rx="2.8"/><rect x=".7" y="8.7" width="14.6" height="5.6" rx="2.8"/></g><circle cx="12.5" cy="3.5" r="2.1" fill="currentColor"/><circle cx="3.5" cy="11.5" r="2.1" fill="currentColor"/>', '0 0 16 15'),
    wifiC: sv('<g fill="currentColor"><path d="M12 6.2c3.1 0 5.9 1.2 8 3.2l1.3-1.4A13.3 13.3 0 0 0 12 4.3 13.3 13.3 0 0 0 2.7 8l1.3 1.4a11.5 11.5 0 0 1 8-3.2z"/><path d="M12 10c2.1 0 4 .8 5.4 2.1l1.3-1.4A9.6 9.6 0 0 0 12 8.1a9.6 9.6 0 0 0-6.7 2.6l1.3 1.4A7.8 7.8 0 0 1 12 10z"/><path d="M12 13.7c1.1 0 2.1.4 2.9 1.1l1.3-1.4A6 6 0 0 0 12 11.8a6 6 0 0 0-4.2 1.6l1.3 1.4c.8-.7 1.8-1.1 2.9-1.1z"/><path d="M12 18.2l2.3-2.5a3.4 3.4 0 0 0-4.6 0z"/></g>', '0 0 24 24'),
    bt: sv('<path d="M7.5 7.5l9 8.6-4.5 4.1V3.8l4.5 4.1-9 8.6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>', '0 0 24 24'),
    air: sv('<g fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M7.6 16.4a6.2 6.2 0 1 1 8.8 0"/><path d="M5 19a9.9 9.9 0 1 1 14 0"/></g><circle cx="12" cy="12.6" r="2.2" fill="currentColor"/>', '0 0 24 24'),
    moon: sv('<path d="M14.6 3.6a8.7 8.7 0 1 0 5.8 13.7 7.3 7.3 0 0 1-5.8-13.7z" fill="currentColor"/>', '0 0 24 24'),
    mirror: sv('<g fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"><rect x="3" y="4.5" width="13" height="9" rx="1.6"/><path d="M8 17.5h2.5M10.5 9.5h8.9a1.6 1.6 0 0 1 1.6 1.6v6.8a1.6 1.6 0 0 1-1.6 1.6h-8.9a1.6 1.6 0 0 1-1.6-1.6v-6.8a1.6 1.6 0 0 1 1.6-1.6z"/></g>', '0 0 24 24'),
    sun: sv('<circle cx="12" cy="12" r="3.6" fill="currentColor"/><g stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><path d="M12 3.2v2M12 18.8v2M3.2 12h2M18.8 12h2M5.8 5.8l1.4 1.4M16.8 16.8l1.4 1.4M5.8 18.2l1.4-1.4M16.8 7.2l1.4-1.4"/></g>', '0 0 24 24'),
    vol: sv('<path d="M3.5 9.2h3.4l4.6-4v13.6l-4.6-4H3.5z" fill="currentColor"/><g fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M14.8 9a4.2 4.2 0 0 1 0 6"/><path d="M17.4 6.6a7.6 7.6 0 0 1 0 10.8"/></g>', '0 0 24 24'),
    play: sv('<path d="M7 4.5v15l12.5-7.5z" fill="currentColor"/>', '0 0 24 24'),
    fwd: sv('<path d="M3 6v12l8.5-6zM12 6v12l8.5-6z" fill="currentColor"/>', '0 0 24 24'),
    note: sv('<path d="M9.5 16.5V6.8l8-1.8v9.6" fill="none" stroke="currentColor" stroke-width="1.6"/><ellipse cx="7.6" cy="16.7" rx="2.3" ry="1.8" fill="currentColor"/><ellipse cx="15.6" cy="14.8" rx="2.3" ry="1.8" fill="currentColor"/>', '0 0 24 24'),
    chevL: sv('<path d="M14.5 5.5L8 12l6.5 6.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>', '0 0 24 24'),
    chevR: sv('<path d="M9.5 5.5L16 12l-6.5 6.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>', '0 0 24 24'),
    tGrid: sv('<g fill="none" stroke="currentColor" stroke-width="1.5"><rect x="4" y="4" width="6.5" height="6.5" rx="1.3"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.3"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.3"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.3"/></g>', '0 0 24 24'),
    tList: sv('<g fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><path d="M9 6.5h11M9 12h11M9 17.5h11"/></g><g fill="currentColor"><circle cx="5" cy="6.5" r="1.2"/><circle cx="5" cy="12" r="1.2"/><circle cx="5" cy="17.5" r="1.2"/></g>', '0 0 24 24'),
    tShare: sv('<g fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3.5v11M8.3 7.2L12 3.5l3.7 3.7"/><path d="M8.5 10H6.8A1.8 1.8 0 0 0 5 11.8v7.4A1.8 1.8 0 0 0 6.8 21h10.4a1.8 1.8 0 0 0 1.8-1.8v-7.4a1.8 1.8 0 0 0-1.8-1.8h-1.7"/></g>', '0 0 24 24'),
    tTag: sv('<path d="M3.8 4.8v6.1l9.4 9.4 7-7-9.4-9.4H4.8a1 1 0 0 0-1 1z" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/><circle cx="8" cy="8.6" r="1.4" fill="currentColor"/>', '0 0 24 24'),
    tMore: sv('<circle cx="12" cy="12" r="8.6" fill="none" stroke="currentColor" stroke-width="1.5"/><g fill="currentColor"><circle cx="8" cy="12" r="1.2"/><circle cx="12" cy="12" r="1.2"/><circle cx="16" cy="12" r="1.2"/></g>', '0 0 24 24'),
    tSearch: sv('<circle cx="10.5" cy="10.5" r="6.2" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M15.2 15.2l5 5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>', '0 0 24 24'),
    loc: sv('<path d="M19.5 4.5L3.8 11.3l7.1 1.8 1.8 7.1z" fill="currentColor"/>', '0 0 24 24'),
  };

  const whenOff = new Set();
  const once = (key, fn) => { if (!window['__m20_' + key]) { window['__m20_' + key] = true; fn(); } };

  /* ---------- menu bar ---------- */
  function dressMenubar(api) {
    const { $ } = api;
    const map = { 'mb-batt': G.batt, 'mb-wifi': G.wifi, 'mb-spot': G.spot, 'mb-cc': G.cc };
    Object.keys(map).forEach(k => { const el = $('.' + k); if (el) el.innerHTML = map[k]; });
    const batt = $('.mb-batt'); if (batt) { batt.setAttribute('role', 'img'); batt.setAttribute('aria-label', 'Battery 86%'); }
    const clock = $('#mb-clock');
    const tick = () => {
      if (!on() || !clock.isConnected) return;
      const d = new Date();
      const t = d.toLocaleDateString('en-GB', { weekday: 'short' }) + ' ' + d.getDate() + ' ' + d.toLocaleDateString('en-GB', { month: 'short' }) + ' ' + String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
      if (clock.dataset.t !== t) clock.dataset.t = t;
    };
    tick();
    clearInterval(window.__m20_clockT); window.__m20_clockT = setInterval(tick, 1000);
    const spot = $('.mb-spot'); if (spot) spot.onclick = e => { e.stopPropagation(); toggleSpot(api); };
  }

  /* ---------- dock ---------- */
  function dressDock(api) {
    const { $, $$ } = api;
    $$('#dock-pins .pin').forEach(p => {
      const id = p.dataset.app;
      const ic = $('.pin-ic', p); if (ic) ic.innerHTML = tile(id);
      p.removeAttribute('title');
    });
    once('dockfix', () => {
      const pins = document.getElementById('dock-pins');
      let skip = false;
      pins.addEventListener('pointerdown', e => {
        if (!on()) return;
        const p = e.target.closest('.pin[data-app="launch"]');
        skip = !!(p && !document.getElementById('start-menu').hidden);
      }, true);
      pins.addEventListener('click', e => {
        if (!on()) return;
        const p = e.target.closest('.pin');
        if (!p || p.classList.contains('m20-mini')) return;
        if (p.dataset.app === 'launch' && skip) { skip = false; e.stopPropagation(); return; }
        if (!p.classList.contains('running') && !['launch', 'trash'].includes(p.dataset.app) && !window.ErrorOS.reduced()) {
          p.classList.remove('m20-bounce'); void p.offsetWidth; p.classList.add('m20-bounce');
          setTimeout(() => p.classList.remove('m20-bounce'), 1300);
        }
      }, true);
    });
  }

  /* ---------- app grid (the start menu) ---------- */
  function dressAppGrid(api) {
    const { $$ } = api;
    $$('#start-menu .sm-app:not([data-m20])').forEach(b => {
      b.dataset.m20 = '1';
      const ic = b.querySelector('.sm-ic'); if (ic) ic.innerHTML = tile(b.dataset.app);
    });
    const s = document.getElementById('sm-search');
    if (s && !s.dataset.m20) { s.dataset.m20 = '1'; s.placeholder = 'Search'; }
    /* page dots: one per 35 icons (7 x 5) */
    const sec = document.querySelector('#start-menu .sm-all-sec');
    if (sec) {
      const n = Math.max(1, Math.ceil(document.querySelectorAll('#sm-apps .sm-app').length / 35));
      let dots = sec.querySelector('.m20-dots');
      if (!dots) { dots = document.createElement('div'); dots.className = 'm20-dots'; dots.setAttribute('aria-hidden', 'true'); sec.append(dots); }
      if (dots.children.length !== n) dots.innerHTML = '<i class="on"></i>' + '<i></i>'.repeat(n - 1);
    }
  }

  /* Panels close with a short animation: a painted copy plays the exit while the real one is already gone */
  function ghost(el, cls, ms) {
    if (!on() || window.ErrorOS.reduced()) return;
    const g = el.cloneNode(true);
    g.removeAttribute('id'); g.hidden = false; g.setAttribute('aria-hidden', 'true'); g.inert = true;
    g.querySelectorAll('[id]').forEach(n => n.removeAttribute('id'));
    g.classList.remove('in'); g.classList.add('m20-ghost', cls);
    el.parentNode.append(g);
    setTimeout(() => g.remove(), ms);
  }
  function watchPanels(api) {
    once('panels', () => {
      const pairs = [['start-menu', 'm20-out-lp', 300], ['cal-panel', 'm20-out-nc', 320], ['qs-panel', 'm20-out-cc', 200]];
      pairs.forEach(([id, cls, ms]) => {
        const el = document.getElementById(id);
        let was = el.hidden;
        new MutationObserver(() => {
          const now = el.hidden;
          if (now && !was && on() && !document.getElementById('desktop').hidden) ghost(el, cls, ms);
          was = now;
        }).observe(el, { attributes: true, attributeFilter: ['hidden'] });
      });
      const sm = document.getElementById('start-menu');
      new MutationObserver(() => { if (on()) dressAppGrid(window.ErrorOS); }).observe(sm, { childList: true, subtree: true });
      /* click on empty app-grid space closes it */
      sm.addEventListener('click', e => {
        if (!on()) return;
        if (e.target === sm || e.target.matches('.sm-main, .sm-all-sec, .sm-apps')) window.ErrorOS.Desk.menu(false);
      });
    });
  }

  /* ---------- Control Centre ---------- */
  function buildCC(api) {
    const { h, $, Desk } = api;
    const p = $('#qs-panel');
    if (!p || p.querySelector('.mcc-grid')) return;
    const t = k => $(`.qs-tile[data-k="${k}"]`, p);
    const subs = { wifi: ['Home', 'Off'], bt: ['On', 'Off'], share: ['Contacts Only', 'Off'] };
    const icons = { wifi: G.wifiC, bt: G.bt, share: G.air, focus: G.moon };
    const labels = { wifi: 'Wi-Fi', bt: 'Bluetooth', share: 'Nearby', focus: 'Do Not Disturb' };
    const row = k => {
      const b = t(k); if (!b) return null;
      b.classList.add('mcc-row');
      b.querySelector('.qs-ic').innerHTML = icons[k];
      const lab = b.querySelector('.qs-label'); lab.textContent = labels[k];
      if (subs[k]) {
        const sub = h('span', { class: 'mcc-sub' });
        const txt = h('span', { class: 'mcc-txt' }, lab, sub);
        b.append(txt);
        const upd = () => { sub.textContent = subs[k][b.classList.contains('on') ? 0 : 1]; };
        b.addEventListener('click', () => setTimeout(upd));
        upd();
      }
      return b;
    };
    if (t('share')) { t('share').classList.add('on'); t('share').setAttribute('aria-pressed', 'true'); }
    const bri = $('.qs-bright', p), vol = $('.qs-vol', p);
    [[bri, G.sun], [vol, G.vol]].forEach(([l, g]) => {
      if (!l) return;
      l.querySelector('.qs-ic').innerHTML = g;
      const inp = l.querySelector('input');
      const fill = () => { const mn = +inp.min || 0, mx = +inp.max || 100; l.style.setProperty('--f', ((inp.value - mn) / (mx - mn)).toFixed(3)); };
      inp.addEventListener('input', fill); fill();
    });
    const mirror = h('button', { class: 'mcc-row mcc-sq-btn', type: 'button', onclick: () => api.toast('No displays found nearby'), html: `<span class="qs-ic">${G.mirror}</span>` }, h('span', { class: 'qs-label' }, 'Screen Mirroring'));
    const kbd = h('button', { class: 'mcc-row mcc-sq-btn', type: 'button', onclick: () => api.toast('No backlit keyboard connected'), html: `<span class="qs-ic">${G.sun}</span>` }, h('span', { class: 'qs-label' }, 'Keyboard Brightness'));
    const now = h('button', { class: 'mcc-mod mcc-now', type: 'button', onclick: () => { Desk.closeFlyouts(); Desk.open('music'); }, html: `<span class="mcc-art">${tile('music')}</span>` },
      h('span', { class: 'mcc-now-txt' }, h('b', {}, 'Music'), h('span', {}, 'Not Playing')),
      h('span', { class: 'mcc-ctl', html: G.play }), h('span', { class: 'mcc-ctl', html: G.fwd }));
    const grid = h('div', { class: 'mcc-grid' },
      h('div', { class: 'mcc-mod mcc-net' }, row('wifi'), row('bt'), row('share')),
      h('div', { class: 'mcc-mod mcc-focus' }, row('focus')),
      h('div', { class: 'mcc-mod mcc-mirror' }, kbd), h('div', { class: 'mcc-mod mcc-mirror' }, mirror),
      h('div', { class: 'mcc-mod mcc-wide' }, h('b', { class: 'mcc-title' }, 'Display'), bri),
      h('div', { class: 'mcc-mod mcc-wide' }, h('b', { class: 'mcc-title' }, 'Sound'), vol),
      now);
    p.prepend(grid);
    p.setAttribute('aria-label', 'Control Centre');
  }

  /* ---------- Notification Centre ---------- */
  function buildNC(api) {
    const { h, $, $$, Desk } = api;
    const p = $('#cal-panel');
    if (!p || p.querySelector('.m20-clockw')) return;
    p.setAttribute('aria-label', 'Notification Centre');
    $$('.notif-card', p).forEach((c, i) => {
      const ic = $('.nc-ic', c);
      const app = (api.NOTIFS[i] || {}).app;
      if (ic && app) ic.innerHTML = tile(app);
      c.dataset.when = ['now', '9m ago', '1h ago'][i] || '';
    });
    const month = $('.cal-month', p);
    if (month) month.textContent = new Date().toLocaleDateString('en-GB', { month: 'long' }).toUpperCase();
    const w = $('.cw-weather', p);
    if (w) w.replaceChildren(
      h('span', { class: 'cw-city', html: 'My Location ' + G.loc }), h('b', { class: 'cw-temp' }, '21°'),
      h('span', { class: 'cw-sky', html: G.sun }), h('span', { class: 'cw-cond' }, 'Sunny'), h('span', { class: 'cw-hl' }, 'H:24° L:12°'));
    const m = $('.cw-music', p);
    if (m) m.replaceChildren(h('span', { class: 'cw-art', html: tile('music') }), h('b', {}, 'Not Playing'), h('span', {}, 'Music'));
    const an = $('.cal-analog', p);
    const clockW = h('button', { class: 'm20-clockw', type: 'button', onclick: () => { Desk.closeFlyouts(); Desk.open('clock'); } }, h('span', { class: 'cw-label' }, 'Local'));
    if (an) clockW.prepend(an);
    (an || {}).querySelectorAll && an.querySelectorAll('.ticks line').forEach((l, i) => { if (i % 3) l.setAttribute('y2', '11'); });
    const link = $('.cal-link', p);
    if (link) { link.textContent = 'Edit Widgets'; link.classList.add('m20-edit'); }
    const widgets = $('.cal-widgets', p);
    if (widgets) widgets.after(clockW);
    if (link) p.append(link);
  }

  /* ---------- logo menu: the 2020 items ---------- */
  function watchMenus(api) {
    once('menus', () => {
      new MutationObserver(muts => {
        if (!on()) return;
        muts.forEach(m => m.addedNodes.forEach(n => {
          if (!(n instanceof HTMLElement) || !n.classList.contains('menu-list')) return;
          if (n._from && n._from.id === 'mb-logo') fixLogoMenu(api, n);
          else if (n._from && n._from.classList.contains('mb-item') && n._from.textContent === 'File') fixFileMenu(api, n);
          else if (n._from && n._from.id === 'mb-app') fixAppMenu(n);
        }));
      }).observe(document.body, { childList: true });
    });
  }
  /* app menu: the 2020 wording was still "Preferences..." */
  function fixAppMenu(m) {
    m.querySelectorAll('.menu-item').forEach(b => {
      const l = b.querySelector('.mi-label'), k = b.querySelector('.mi-key');
      if (!l) return;
      if (l.textContent === 'Settings...') l.textContent = 'Preferences...';
      if (l.textContent === 'Hide Others' && k && !k.textContent) k.textContent = '⌥⌘H';
    });
  }
  function fixLogoMenu(api, m) {
    const { h, $$ } = api;
    const items = $$('.menu-item', m);
    const find = t => items.find(b => (b.querySelector('.mi-label') || {}).textContent === t);
    const set = find('System Settings...'); if (set) set.querySelector('.mi-label').textContent = 'System Preferences...';
    const sleep = find('Sleep'), shut = find('Shut Down...');
    if (!shut || m.querySelector('.m20-lock')) return;
    const mk = (label, key, target, cls) => {
      const b = h('button', { class: 'menu-item ' + cls, type: 'button', role: 'menuitem', html: '<span class="mi-ic"></span>' }, h('span', { class: 'mi-label' }, label), h('span', { class: 'mi-key' }, key));
      b.addEventListener('click', e => { e.stopPropagation(); if (typeof target === 'function') { api.Menu.closeAll(); target(); } else if (target) target.click(); });
      return b;
    };
    const user = api.store.get('userName', 'User');
    const MW = window.MacWow;
    shut.after(h('div', { class: 'menu-sep', role: 'separator' }), mk('Lock Screen', '⌃⌘Q', MW ? () => MW.lock(false) : sleep, 'm20-lock'), mk(`Log Out ${user}...`, '⇧⌘Q', MW ? () => MW.lock(true) : shut, 'm20-logout'));
    const r = m.getBoundingClientRect();
    if (r.bottom > innerHeight - 4) m.style.top = Math.max(4, innerHeight - r.height - 4) + 'px';
  }

  /* ---------- search panel ---------- */
  let spotSel = 0;
  function spotEl(api) {
    let s = document.getElementById('m20-spot');
    if (s) return s;
    const { h } = api;
    const input = h('input', { class: 'm20-spot-in', type: 'text', placeholder: 'Search', 'aria-label': 'Search', autocomplete: 'off', spellcheck: 'false' });
    s = h('div', { id: 'm20-spot', class: 'm20-spot', hidden: true, role: 'dialog', 'aria-label': 'Search' },
      h('div', { class: 'm20-spot-box' }, h('div', { class: 'm20-spot-bar', html: G.tSearch }, input), h('div', { class: 'm20-spot-res' })));
    input.addEventListener('input', () => { spotSel = 0; spotDraw(api); });
    input.addEventListener('keydown', e => {
      const rows = s.querySelectorAll('.m20-spot-row');
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); if (rows.length) { spotSel = (spotSel + (e.key === 'ArrowDown' ? 1 : -1) + rows.length) % rows.length; spotDraw(api); } }
      if (e.key === 'Enter' && rows[spotSel]) rows[spotSel].click();
      if (e.key === 'Escape') { e.stopPropagation(); closeSpot(); }
    });
    document.getElementById('desktop').append(s);
    return s;
  }
  /* calculator maths and unit conversions for the search panel */
  function spotCalc(q) {
    let e = q.replace(/=\s*$/, '').replace(/×/g, '*').replace(/(\d)\s*x\s*(?=[\d(])/gi, '$1*').replace(/÷/g, '/').replace(/,/g, '').replace(/\^/g, '**');
    e = e.replace(/\bpi\b/gi, String(Math.PI)).replace(/\bsqrt\s*\(/gi, 'S(');
    if (!/^[\d\s.+\-*/%()S]+$/.test(e) || !/\d/.test(e) || /S(?!\()/.test(e)) return null;
    if (!/[-+*/%]|S\(/.test(e.replace(/^\s*-/, ''))) return null;
    try { const v = Function('S', '"use strict";return (' + e + ')')(Math.sqrt); return typeof v === 'number' && isFinite(v) ? +v.toPrecision(12) : null; } catch { return null; }
  }
  const UNITS = {
    mm: ['len', .001, 'millimetres'], cm: ['len', .01, 'centimetres'], m: ['len', 1, 'metres'], km: ['len', 1000, 'kilometres'], in: ['len', .0254, 'inches'], inch: ['len', .0254, 'inches'], inches: ['len', .0254, 'inches'],
    ft: ['len', .3048, 'feet'], feet: ['len', .3048, 'feet'], foot: ['len', .3048, 'feet'], yd: ['len', .9144, 'yards'], mi: ['len', 1609.344, 'miles'], mile: ['len', 1609.344, 'miles'], miles: ['len', 1609.344, 'miles'],
    g: ['mass', 1, 'grams'], kg: ['mass', 1000, 'kilograms'], lb: ['mass', 453.59237, 'pounds'], lbs: ['mass', 453.59237, 'pounds'], oz: ['mass', 28.349523, 'ounces'], st: ['mass', 6350.293, 'stone'],
    ml: ['vol', .001, 'millilitres'], l: ['vol', 1, 'litres'], gal: ['vol', 3.785412, 'US gallons'], cup: ['vol', .2365882, 'cups'], cups: ['vol', .2365882, 'cups'], pt: ['vol', .4731765, 'US pints'],
    'km/h': ['spd', 1 / 3.6, 'km/h'], kmh: ['spd', 1 / 3.6, 'km/h'], mph: ['spd', .44704, 'mph'], 'm/s': ['spd', 1, 'm/s'], kn: ['spd', .514444, 'knots'],
    c: ['tmp', 0, '°C'], '°c': ['tmp', 0, '°C'], f: ['tmp', 0, '°F'], '°f': ['tmp', 0, '°F'], k: ['tmp', 0, 'K'],
    b: ['data', 1, 'bytes'], kb: ['data', 1e3, 'kilobytes'], mb: ['data', 1e6, 'megabytes'], gb: ['data', 1e9, 'gigabytes'], tb: ['data', 1e12, 'terabytes'],
    s: ['time', 1, 'seconds'], sec: ['time', 1, 'seconds'], min: ['time', 60, 'minutes'], h: ['time', 3600, 'hours'], hr: ['time', 3600, 'hours'], day: ['time', 86400, 'days'], days: ['time', 86400, 'days'], week: ['time', 604800, 'weeks'], weeks: ['time', 604800, 'weeks'],
  };
  const DEF_TO = { len: { m: 'ft', km: 'mi', mi: 'km', miles: 'km', mile: 'km', ft: 'm', feet: 'm', foot: 'm', in: 'cm', inch: 'cm', inches: 'cm', cm: 'in', mm: 'in', yd: 'm' }, mass: { kg: 'lb', lb: 'kg', lbs: 'kg', g: 'oz', oz: 'g', st: 'kg' }, vol: { l: 'gal', gal: 'l', ml: 'oz', cup: 'ml', cups: 'ml', pt: 'l' }, spd: { mph: 'km/h', 'km/h': 'mph', kmh: 'mph', 'm/s': 'km/h', kn: 'km/h' }, tmp: { c: 'f', '°c': 'f', f: 'c', '°f': 'c', k: 'c' }, data: { b: 'kb', kb: 'mb', mb: 'gb', gb: 'mb', tb: 'gb' }, time: { s: 'min', sec: 'min', min: 'h', h: 'min', hr: 'min', day: 'h', days: 'h', week: 'days', weeks: 'days' } };
  function spotConvert(q) {
    const m = /^(-?[\d.,]+)\s*([a-z°/]+)\s*(?:(?:to|in|as|=|->|→)\s*([a-z°/]+))?$/i.exec(q.trim());
    if (!m) return null;
    const v = parseFloat(m[1].replace(/,/g, '')), a = m[2].toLowerCase(), A = UNITS[a]; if (!A || isNaN(v)) return null;
    let b = (m[3] || '').toLowerCase(); if (!b) b = (DEF_TO[A[0]] || {})[a]; if (b === 'oz' && A[0] === 'vol') b = 'cup';
    const B = UNITS[b]; if (!B || B[0] !== A[0]) return null;
    let out;
    if (A[0] === 'tmp') { const toC = { c: x => x, '°c': x => x, f: x => (x - 32) * 5 / 9, '°f': x => (x - 32) * 5 / 9, k: x => x - 273.15 }, fromC = { c: x => x, '°c': x => x, f: x => x * 9 / 5 + 32, '°f': x => x * 9 / 5 + 32, k: x => x + 273.15 }; out = fromC[b](toC[a](v)); }
    else out = v * A[1] / B[1];
    const fmt = x => (+x.toPrecision(6)).toLocaleString(undefined, { maximumFractionDigits: 6 });
    return { text: `${fmt(v)} ${A[2]} = ${fmt(out)} ${B[2]}`, value: fmt(out) + ' ' + B[2], from: `${fmt(v)} ${A[2]}` };
  }
  function spotDraw(api) {
    const s = spotEl(api), { h, APPS, sortedApps, Desk, FS } = api;
    const raw = s.querySelector('.m20-spot-in').value.trim(), q = raw.toLowerCase();
    const res = s.querySelector('.m20-spot-res');
    s.classList.toggle('has-res', !!q);
    if (!q) { res.replaceChildren(); return; }
    const rows = [];
    const go = fn => () => { closeSpot(); fn(); };
    const copy = text => () => { closeSpot(); try { navigator.clipboard.writeText(text); } catch { /* no clipboard */ } api.toast('Copied ' + text); };
    const row = (kind, data, label, icon, act) => h('button', { class: 'm20-spot-row', type: 'button', 'data-kind': kind, 'data-app': data, onclick: act, html: `<span class="m20-spot-ic">${icon}</span>` }, h('span', {}, label));
    const CALC_IC = tile('calc');
    const calc = spotCalc(raw), conv = calc == null ? spotConvert(raw) : null;
    if (calc != null) { rows.push(h('div', { class: 'm20-spot-sec' }, 'Calculator')); const r = row('calc', 'calc', `${raw.replace(/=\s*$/, '')} = ${calc.toLocaleString(undefined, { maximumFractionDigits: 10 })}`, CALC_IC, copy(String(calc))); r._calc = { expr: raw.replace(/=\s*$/, ''), val: calc.toLocaleString(undefined, { maximumFractionDigits: 10 }) }; rows.push(r); }
    if (conv) { rows.push(h('div', { class: 'm20-spot-sec' }, 'Conversion')); const r = row('calc', 'calc', conv.text, CALC_IC, copy(conv.value)); r._calc = { expr: conv.from, val: conv.value }; rows.push(r); }
    const ids = sortedApps().filter(id => APPS[id].name.toLowerCase().includes(q)).sort((a, b) => APPS[a].name.toLowerCase().indexOf(q) - APPS[b].name.toLowerCase().indexOf(q));
    if (ids.length) {
      rows.push(h('div', { class: 'm20-spot-sec' }, rows.length ? 'Applications' : 'Top Hit'));
      ids.forEach((id, i) => {
        if (i === 1 && rows.length === 2) rows.push(h('div', { class: 'm20-spot-sec' }, 'Applications'));
        rows.push(row('app', id, APPS[id].name, tile(id), go(() => Desk.open(id))));
      });
    }
    const files = FS.all();
    const fl = Object.keys(files).filter(n => n.toLowerCase().includes(q) || (files[n].type === 'text' && String(files[n].data || '').toLowerCase().includes(q))).slice(0, 8);
    if (fl.length) {
      rows.push(h('div', { class: 'm20-spot-sec' }, 'Documents'));
      fl.forEach(n => { const img = files[n].type === 'image'; const r = row('file', img ? 'paint' : 'notepad', n, api.ICON[img ? 'pic' : 'doc'] || '', go(() => Desk.open(img ? 'paint' : 'notepad', n))); r._file = n; rows.push(r); });
    }
    rows.push(h('div', { class: 'm20-spot-sec' }, 'Search the Web'));
    rows.push(row('web', 'browser', `Search the web for “${raw}”`, tile('browser'), go(() => Desk.open('browser'))));
    const btns = rows.filter(r => r.classList.contains('m20-spot-row'));
    spotSel = Math.min(spotSel, btns.length - 1);
    const pv = h('div', { class: 'm20-spot-prev' });
    const prev = () => {
      const b = btns[spotSel]; if (!b) return;
      pv.replaceChildren(); pv.className = 'm20-spot-prev';
      const k = b.dataset.kind;
      if (k === 'calc') { pv.classList.add('m20-pv-calc'); pv.append(h('span', { class: 'm20-pv-expr' }, b._calc.expr), h('b', { class: 'm20-pv-val' }, '= ' + b._calc.val), h('span', {}, 'Press Return to copy')); }
      else if (k === 'file') {
        const f = files[b._file] || {};
        pv.classList.add('m20-pv-file');
        if (f.type === 'image') { const im = h('img', { src: f.data, alt: b._file, class: 'm20-pv-img' }); pv.append(im); }
        else pv.append(h('pre', { class: 'm20-pv-txt' }, String(f.data || '').slice(0, 600) || '(empty document)'));
        pv.append(h('b', {}, b._file), h('span', {}, f.type === 'image' ? 'PNG image' : `Plain text · ${String(f.data || '').length} characters`));
      } else {
        pv.innerHTML = `<span class="m20-spot-big">${tile(b.dataset.app)}</span>`;
        pv.append(h('b', {}, k === 'web' ? raw : b.textContent), h('span', {}, k === 'web' ? 'Web search' : 'Application'));
      }
    };
    btns.forEach((b, i) => { b.classList.toggle('sel', i === spotSel); b.addEventListener('pointerenter', () => { spotSel = i; btns.forEach((x, j) => x.classList.toggle('sel', j === i)); prev(); }); });
    prev();
    res.replaceChildren(h('div', { class: 'm20-spot-list' }, rows), pv);
  }
  function toggleSpot(api) { const s = spotEl(api); if (s.hidden) openSpot(api); else closeSpot(); }
  function openSpot(api) {
    const s = spotEl(api);
    api.Desk.closeFlyouts(); api.Menu.closeAll();
    s.hidden = false; s.classList.remove('in'); void s.offsetWidth; s.classList.add('in');
    const i = s.querySelector('.m20-spot-in'); i.value = ''; spotDraw(api);
    document.querySelector('.mb-spot') && document.querySelector('.mb-spot').classList.add('on-open');
    setTimeout(() => i.focus(), 20);
  }
  function closeSpot() {
    const s = document.getElementById('m20-spot');
    if (s && !s.hidden) { s.hidden = true; const b = document.querySelector('.mb-spot'); if (b) b.classList.remove('on-open'); }
  }

  /* ---------- app windows ---------- */
  function dressWindow(api, d) {
    const { h, $, $$ } = api;
    const el = d.el, body = d.body;
    el.classList.add('m20-w');
    if ($('.explorer', body)) {
      el.classList.add('m20-fx');
      const bar = $('.fx-bar', body), up = $('.fx-up', body);
      if (up) { up.innerHTML = G.chevL; up.setAttribute('aria-label', 'Back'); up.title = 'Back'; }
      if (bar && up && !$('.m20-fwd', bar)) {
        up.after(h('span', { class: 'm20-tb m20-fwd', 'aria-hidden': 'true', html: G.chevR }));
        bar.append(h('span', { class: 'm20-tools', 'aria-hidden': 'true' },
          h('span', { class: 'm20-seg', html: G.tGrid + G.tList }), h('span', { class: 'm20-tb', html: G.tShare }), h('span', { class: 'm20-tb', html: G.tTag }), h('span', { class: 'm20-tb', html: G.tMore }), h('span', { class: 'm20-tb', html: G.tSearch })));
      }
      const side = $('.explorer > aside', body);
      const dress = () => {
        if (!side || side.querySelector('.m20-sh')) return;
        const kinds = { Documents: 'docs', Applications: 'apps', Computer: 'computer', Trash: 'trash' };
        $$('button', side).forEach(b => { b.dataset.place = kinds[b.textContent.trim()] || ''; });
        side.prepend(h('div', { class: 'm20-sh', style: { order: -2 } }, 'Favourites'));
        side.append(h('div', { class: 'm20-sh', style: { order: 2 } }, 'Locations'));
      };
      dress();
      if (side) new MutationObserver(dress).observe(side, { childList: true });
    }
    if (d.app === 'notepad') {
      const t = $('.titlebar .title', el);
      const fix = () => { if (/ - Notepad$/.test(t.textContent)) t.textContent = t.textContent.replace(/ - Notepad$/, ''); };
      fix(); new MutationObserver(fix).observe(t, { childList: true, characterData: true, subtree: true });
    }
    if (d.app === 'calc') {
      el.classList.add('m20-calc');
      const r = el.getBoundingClientRect();
      Object.assign(el.style, { width: '232px', height: '322px', left: (parseFloat(el.style.left) + (r.width - 232) / 2) + 'px' });
    }
    if (d.app === 'terminal') {
      const t = $('.titlebar .title', el);
      if (t && t.textContent === 'Terminal') t.textContent = `${(api.store.get('userName', 'User') || 'user').toLowerCase()} — -zsh — 80×24`;
    }
  }

  /* =====================================================================
     Review round 2: dock thumbnails, dock menus, full screen, fixed-size
     windows, per-app menu bar, plain-text editor, preferences, calculator
     ===================================================================== */
  const Dk = () => window.ErrorOS.Desk;
  const winOf = el => [...Dk().wins.values()].find(w => w.el === el);
  const appWins = app => [...Dk().wins.values()].filter(w => w.app === app);
  const quitWin = w => { const b = w.el.querySelector('.wbtn.close'); if (b) b.click(); };
  /* centre of a window from its layout box (ignores the running animation's transform) */
  const winCentre = el => { const L = document.getElementById('windows').getBoundingClientRect(); return { x: L.left + el.offsetLeft + el.offsetWidth / 2, y: L.top + el.offsetTop + el.offsetHeight / 2 }; };
  const aimAt = (el, target) => {
    let r = target.getBoundingClientRect();
    if (!r.width) { const pin = document.querySelector(`#dock-pins .pin[data-app="${el.dataset.app}"]`) || document.querySelector('#dock-pins .trash-pin'); if (pin) r = pin.getBoundingClientRect(); }
    const c = winCentre(el);
    el.style.setProperty('--mx', (r.left + r.width / 2 - c.x) + 'px');
    el.style.setProperty('--my', (r.top + r.height / 2 - c.y) + 'px');
  };

  /* ---------- minimised windows sit as thumbnails right of the separator ---------- */
  function miniBox() {
    const pins = document.getElementById('dock-pins'); if (!pins) return null;
    let box = pins.querySelector('.m20-minis');
    if (!box) {
      box = document.createElement('span'); box.className = 'm20-minis';
      const tr = pins.querySelector('.trash-pin');
      if (tr) pins.insertBefore(box, tr); else pins.append(box);
    }
    return box;
  }
  function makeThumb(api, w) {
    const { h } = api;
    const el = w.el, W = el.offsetWidth || 400, H = el.offsetHeight || 300, s = 44 / Math.max(W, H);
    const c = el.cloneNode(true);
    c.removeAttribute('id'); c.querySelectorAll('[id]').forEach(n => n.removeAttribute('id'));
    c.querySelectorAll('iframe, canvas, video, audio, script').forEach(n => n.remove());
    c.classList.remove('minimizing', 'restoring', 'closing', 'active', 'geo', 'dragging', 'm20-fs');
    c.hidden = false; c.inert = true; c.setAttribute('aria-hidden', 'true');
    Object.assign(c.style, { position: 'absolute', left: ((48 - W * s) / 2) + 'px', top: ((48 - H * s) / 2) + 'px', width: W + 'px', height: H + 'px', transform: `scale(${s})`, transformOrigin: '0 0', animation: 'none', zIndex: 0, pointerEvents: 'none' });
    const label = (w.title && w.title.textContent) || (api.APPS[w.app] || {}).name || '';
    const b = h('button', { class: 'pin m20-mini', type: 'button', 'data-wid': w.id, 'aria-label': label, onclick: ev => { ev.stopPropagation(); Dk().restore(w.id); } },
      h('span', { class: 'm20-mini-win' }, c), h('span', { class: 'm20-mini-badge', html: tile(w.app) }), h('span', { class: 'pin-label' }, label));
    return b;
  }
  function syncMinis(api) {
    if (!on()) return;
    const box = miniBox(); if (!box) return;
    const all = [...Dk().wins.values()];
    [...box.children].forEach(t => {
      const w = all.find(x => x.id === t.dataset.wid);
      if (w && w.min) return;
      if (w && w.el.classList.contains('restoring')) aimAt(w.el, t);
      t.remove();
    });
    all.filter(w => w.min && !box.querySelector(`[data-wid="${w.id}"]`)).forEach(w => {
      const t = makeThumb(api, w);
      box.append(t);
      if (w.el.classList.contains('minimizing')) aimAt(w.el, t);
    });
    box.classList.toggle('has', box.children.length > 0);
  }

  /* ---------- dock menus ---------- */
  function dockMenu(api, items, anchor, x) {
    document.querySelectorAll('#taskbar .pin').forEach(p => p.style.setProperty('--mag', 1));
    const r = anchor.getBoundingClientRect();
    const m = api.Menu.open(items, 0, 0, { cls: 'mac-menu m20-dockmenu', from: anchor });
    const cx = x == null ? r.left + r.width / 2 : x;
    const left = Math.max(4, Math.min(innerWidth - m.offsetWidth - 4, cx - m.offsetWidth / 2));
    m.style.left = left + 'px';
    const tb = document.getElementById('taskbar').getBoundingClientRect();
    m.style.top = Math.max(28, Math.min(r.top, tb.top) - m.offsetHeight - 12) + 'px';
    m.style.setProperty('--ax', (cx - left) + 'px');
    return m;
  }
  function pinMenu(api, pin) {
    const { APPS } = api;
    const id = pin.dataset.app;
    if (pin.classList.contains('m20-mini')) {
      const w = Dk().wins.get(pin.dataset.wid);
      return w ? [{ label: 'Open', act: () => Dk().restore(w.id) }, { sep: true }, { label: 'Close', act: () => quitWin(w) }] : [];
    }
    if (id === 'trash') return [{ label: 'Open', act: () => Dk().open('trash') }, { sep: true }, { label: 'Empty Trash', disabled: true }];
    if (id === 'launch') return [{ label: 'Options', sub: [{ label: 'Remove from Dock', disabled: true }, { label: 'Keep in Dock', check: true }] }, { sep: true }, { label: 'Open', act: () => Dk().menu(true) }];
    const ws = appWins(id);
    const items = ws.map(w => ({ label: (w.title && w.title.textContent) || APPS[id].name, check: w.el.classList.contains('active'), act: () => (w.min ? Dk().restore(w.id) : Dk().focus(w.id)) }));
    if (ws.length) items.push({ sep: true });
    items.push({ label: 'Options', sub: [{ label: 'Remove from Dock', disabled: true }, { label: 'Keep in Dock', check: true }, { label: 'Open at Login' }, { sep: true }, { label: 'Show in Files', act: () => Dk().open('files', 'apps') }] });
    items.push({ sep: true });
    if (ws.length) {
      items.push({ label: 'Show All Windows', act: () => ws.forEach(w => (w.min ? Dk().restore(w.id) : Dk().focus(w.id))) },
        { label: 'Hide', act: () => ws.forEach(w => !w.min && Dk().minimize(w.id)) },
        { label: 'Quit', act: () => ws.forEach(quitWin) });
    } else items.push({ label: 'Open', act: () => Dk().open(id) });
    return items;
  }
  function dockPrefs(api) {
    const { store } = api, b = document.body;
    const mag = b.classList.contains('m20-mag'), hide = b.classList.contains('m20-autohide'), scale = b.classList.contains('m20-scale');
    const set = (k, cls, v) => { store.set(k, v); b.classList.toggle(cls, v); };
    return [
      { label: hide ? 'Turn Hiding Off' : 'Turn Hiding On', key: '⌥⌘D', act: () => set('m20.autohide', 'm20-autohide', !hide) },
      { label: mag ? 'Turn Magnification Off' : 'Turn Magnification On', act: () => set('m20.magnify', 'm20-mag', !mag) },
      { sep: true },
      { label: 'Position on Screen', sub: [{ label: 'Left', disabled: true }, { label: 'Bottom', check: true }, { label: 'Right', disabled: true }] },
      { label: 'Minimise Using', sub: [{ label: 'Genie Effect', check: !scale, act: () => set('m20.scale', 'm20-scale', false) }, { label: 'Scale Effect', check: scale, act: () => set('m20.scale', 'm20-scale', true) }] },
      { sep: true },
      { label: 'Hot Corners', check: store.get('m20.hotCorners', true), act: () => store.set('m20.hotCorners', !store.get('m20.hotCorners', true)) },
      { label: 'Restore Default Dock', act: () => window.MacWow && window.MacWow.resetDock() },
      { sep: true },
      { label: 'Dock Preferences...', act: () => Dk().open('settings') },
    ];
  }
  function dockExtras(api) {
    const { store } = api, b = document.body;
    b.classList.toggle('m20-mag', !!store.get('m20.magnify', true));
    b.classList.toggle('m20-autohide', !!store.get('m20.autohide', false));
    b.classList.toggle('m20-scale', !!store.get('m20.scale', false));
    const lp = document.querySelector('#dock-pins .pin[data-app="launch"]');
    if (lp) { lp.setAttribute('aria-label', 'Apps'); lp.removeAttribute('title'); const l = lp.querySelector('.pin-label'); if (l) l.textContent = 'Apps'; }
    miniBox(); syncMinis(api);
    once('dockmenu', () => {
      const bar = document.getElementById('taskbar');
      bar.addEventListener('contextmenu', e => {
        if (!on()) return;
        e.preventDefault(); e.stopPropagation();
        const A = window.ErrorOS;
        const pin = e.target.closest('.pin');
        if (pin) dockMenu(A, pinMenu(A, pin), pin);
        else dockMenu(A, dockPrefs(A), e.target.closest('.dock-sep') || bar, e.clientX);
      });
      /* windows: watch for minimise / restore / close */
      const layer = document.getElementById('windows');
      new MutationObserver(() => { if (on()) { syncMinis(window.ErrorOS); syncFull(); } })
        .observe(layer, { attributes: true, attributeFilter: ['class', 'hidden'], subtree: true, childList: true });
      /* edge reveal for a hidden dock or a full-screen menu bar */
      document.addEventListener('pointermove', e => {
        if (!on()) return;
        const b = document.body, tb = document.getElementById('taskbar');
        if (b.classList.contains('m20-autohide') || b.classList.contains('m20-fullscreen')) {
          const th = tb.offsetHeight + 24;
          if (e.clientY >= innerHeight - 4) b.classList.add('m20-dockshow');
          else if (e.clientY < innerHeight - th) b.classList.remove('m20-dockshow');
        }
        if (b.classList.contains('m20-fullscreen')) {
          if (e.clientY <= 3) b.classList.add('m20-mbshow');
          else if (e.clientY > 40 && !window.ErrorOS.Menu.isOpen) b.classList.remove('m20-mbshow');
        }
      }, { passive: true });
      document.addEventListener('keydown', e => {
        if (!on() || !e.altKey || !e.metaKey || e.code !== 'KeyD') return;
        e.preventDefault(); const v = !document.body.classList.contains('m20-autohide');
        window.ErrorOS.store.set('m20.autohide', v); document.body.classList.toggle('m20-autohide', v);
      });
    });
  }

  /* ---------- green button: full screen; Option-click or title double-click: zoom ---------- */
  function syncFull() {
    const fs = [...document.querySelectorAll('#windows .window.m20-fs')];
    fs.forEach(el => { const w = winOf(el); if (!w || w.min || el.classList.contains('closing') || (!el.classList.contains('active') && document.querySelector('#windows .window.active'))) el.classList.remove('m20-fs'); });
    const any = !!document.querySelector('#windows .window.m20-fs');
    document.body.classList.toggle('m20-fullscreen', any && on());
    if (!any) document.body.classList.remove('m20-mbshow');
  }
  const FIXED = ['calc', 'mines'];
  function dressWindow2(api, d) {
    const { h, $ } = api;
    const el = d.el, body = d.body, app = d.app;
    const max = $('.wbtn[data-act="max"]', el);
    if (FIXED.includes(app)) {
      el.classList.add('m20-fixed');
      if (max) { max.disabled = true; max.setAttribute('aria-disabled', 'true'); }
      el.addEventListener('dblclick', e => { if (e.target.closest('.titlebar')) e.stopPropagation(); }, true);
    } else if (max) {
      max.setAttribute('aria-label', 'Enter Full Screen');
      max.addEventListener('click', e => {
        if (!on() || e.altKey || innerWidth <= 700) return;
        e.stopImmediatePropagation(); e.preventDefault();
        const enter = !el.classList.contains('m20-fs');
        if (enter && el.classList.contains('maximized')) Dk().toggleMax(d.id);
        el.classList.toggle('m20-fs', enter);
        max.setAttribute('aria-label', enter ? 'Exit Full Screen' : 'Enter Full Screen');
        if (!api.reduced()) { el.classList.remove('m20-fs-anim'); void el.offsetWidth; el.classList.add('m20-fs-anim'); setTimeout(() => el.classList.remove('m20-fs-anim'), 500); }
        syncFull();
      }, true);
    }
    if (app === 'trash') el.setAttribute('aria-label', 'Trash');
    /* plain-text editor: no toolbar; New / Save / Export live in the File menu */
    if (app === 'notepad') el.classList.add('m20-txt');
    /* system preferences: unified toolbar and a grey icon grid */
    if (app === 'settings' && !$('.m20-sp-bar', body)) {
      el.classList.add('m20-sp');
      body.prepend(h('div', { class: 'm20-sp-bar' },
        h('span', { class: 'm20-tb', 'aria-hidden': 'true', html: G.chevL }), h('span', { class: 'm20-tb m20-off', 'aria-hidden': 'true', html: G.chevR }),
        h('span', { class: 'm20-tb', 'aria-hidden': 'true', html: G.tGrid }),
        h('b', { class: 'm20-sp-title' }, 'System Preferences'),
        h('label', { class: 'm20-sp-search', html: G.tSearch }, h('input', { type: 'search', placeholder: 'Search', 'aria-label': 'Search preferences' }))));
    }
    /* calculator: AC until a digit is typed */
    if (app === 'calc') {
      const scr = $('.calc-screen', body), clr = $('.calc-keys .btn', body);
      if (scr && clr) {
        const upd = () => { clr.textContent = scr.textContent === '0' ? 'AC' : 'C'; };
        upd(); new MutationObserver(upd).observe(scr, { childList: true, characterData: true, subtree: true });
      }
    }
    /* Files on a phone: the sidebar folds away behind a toolbar button */
    if (el.classList.contains('m20-fx')) {
      const bar = $('.fx-bar', body);
      if (bar && !$('.m20-sbtog', bar)) {
        const tog = h('button', { class: 'm20-tb m20-sbtog', type: 'button', 'aria-label': 'Show sidebar', html: sv('<g fill="none" stroke="currentColor" stroke-width="1.5"><rect x="3.5" y="5" width="17" height="14" rx="2.5"/><path d="M9.5 5v14"/></g>', '0 0 24 24'),
          onclick: () => el.classList.toggle('m20-sbopen') });
        bar.prepend(tog);
        const side = $('.explorer > aside', body);
        if (side) side.addEventListener('click', e => { if (e.target.closest('button')) el.classList.remove('m20-sbopen'); });
      }
    }
  }

  /* ---------- menu bar: app names and each app's own menus ---------- */
  const MB_NAME = { 'Recycle Bin': 'Files', 'My Computer': 'Files', 'This PC': 'Files', Computer: 'Files' };
  const MENUS = {
    files: ['File', 'Edit', 'View', 'Go', 'Window', 'Help'], trash: ['File', 'Edit', 'View', 'Go', 'Window', 'Help'], computer: ['File', 'Edit', 'View', 'Go', 'Window', 'Help'],
    notepad: ['File', 'Edit', 'Format', 'View', 'Window', 'Help'], calc: ['Edit', 'View', 'Convert', 'Window', 'Help'],
    terminal: ['Shell', 'Edit', 'View', 'Window', 'Help'], mail: ['File', 'Edit', 'View', 'Mailbox', 'Message', 'Format', 'Window', 'Help'],
    browser: ['File', 'Edit', 'View', 'History', 'Bookmarks', 'Window', 'Help'], settings: ['Edit', 'View', 'Window', 'Help'],
  };
  const BASE_MENUS = ['File', 'Edit', 'View', 'Go', 'Window', 'Help'];
  function extraMenu(api, name) {
    const D = Dk(), top = document.querySelector('#windows .window.active'), tw = top && winOf(top);
    const x = { disabled: true };
    return ({
      Format: [{ label: 'Font', sub: [{ label: 'Show Fonts', key: '⌘T' }, { label: 'Bold', key: '⌘B', ...x }, { label: 'Italic', key: '⌘I', ...x }, { label: 'Underline', key: '⌘U', ...x }] },
        { label: 'Text', sub: [{ label: 'Align Left', key: '⌘{', check: true }, { label: 'Centre', key: '⌘|', ...x }, { label: 'Align Right', key: '⌘}', ...x }] }, { sep: true },
        { label: 'Make Rich Text', key: '⇧⌘T', ...x }, { label: 'Wrap to Page', key: '⇧⌘W' }, { sep: true }, { label: 'Allow Hyphenation', ...x }],
      Convert: [{ label: 'Recent Conversions', sub: [{ label: 'None', ...x }] }, { sep: true }, ...['Area', 'Currency', 'Energy or Work', 'Length', 'Power', 'Pressure', 'Speed', 'Temperature', 'Time', 'Volume', 'Weights and Masses'].map(l => ({ label: l + '...', act: () => api.toast('No conversion data offline') }))],
      Shell: [{ label: 'New Window', key: '⌘N', act: () => D.open('terminal') }, { label: 'New Tab', key: '⌘T', act: () => D.open('terminal') }, { sep: true }, { label: 'Close Window', key: '⇧⌘W', act: () => tw && quitWin(tw), disabled: !tw }, { sep: true }, { label: 'Print...', key: '⌘P', ...x }],
      Mailbox: [{ label: 'Get All New Mail', key: '⇧⌘N', act: () => api.toast('No new mail') }, { sep: true }, { label: 'New Mailbox...', ...x }, { label: 'Erase Deleted Items', ...x }],
      Message: [{ label: 'Send Again', key: '⇧⌘D', ...x }, { sep: true }, { label: 'Reply', key: '⌘R', ...x }, { label: 'Reply All', key: '⇧⌘R', ...x }, { label: 'Forward', key: '⇧⌘F', ...x }],
      History: [{ label: 'Show All History', key: '⌘Y', ...x }, { label: 'Back', key: '⌘[', ...x }, { label: 'Forward', key: '⌘]', ...x }, { sep: true }, { label: 'Clear History...', ...x }],
      Bookmarks: [{ label: 'Show Bookmarks', key: '⌥⌘B', ...x }, { label: 'Add Bookmark...', key: '⌘D', ...x }],
    })[name] || [];
  }
  function relabelMenubar(api) {
    if (!on()) return;
    const mb = document.getElementById('mb-app');
    const t = mb.textContent;
    if (MB_NAME[t]) { mb.textContent = MB_NAME[t]; return; }
    const top = document.querySelector('#windows .window.active');
    const app = top ? top.dataset.app : 'files';
    const want = MENUS[app] || ['File', 'Edit', 'View', 'Window', 'Help'];
    const box = document.getElementById('mb-menus');
    if (box.dataset.m20 === want.join()) return;
    box.dataset.m20 = want.join();
    const base = {};
    [...box.children].forEach(b => { if (b.classList.contains('m20-extra')) b.remove(); else base[b.textContent] = b; });
    Object.values(base).forEach(b => { b.hidden = true; });
    want.forEach(name => {
      let b = base[name];
      if (b) b.hidden = false;
      else {
        b = api.h('button', { class: 'mb-item m20-extra', type: 'button', 'data-menu-host': '' }, name);
        const show = () => { const r = b.getBoundingClientRect(); api.Menu.open(extraMenu(api, name), r.left, r.bottom, { from: b, cls: 'mac-menu' }); };
        b.addEventListener('click', e => { e.stopPropagation(); if (b.classList.contains('menu-open')) api.Menu.closeAll(); else show(); });
        b.addEventListener('pointerenter', () => { if (api.Menu.isOpen && !b.classList.contains('menu-open')) show(); });
      }
      box.append(b);
    });
    void BASE_MENUS;
  }
  /* File menu of the plain-text editor gains Save / Export */
  function fixFileMenu(api, m) {
    const top = document.querySelector('#windows .window.active');
    if (!top || top.dataset.app !== 'notepad' || m.querySelector('.m20-save')) return;
    const btns = top.querySelectorAll('.notepad .toolbar .btn');
    if (btns.length < 3) return;
    const { h } = api;
    const mk = (label, key, target) => {
      const b = h('button', { class: 'menu-item m20-save', type: 'button', role: 'menuitem', html: '<span class="mi-ic"></span>' }, h('span', { class: 'mi-label' }, label), key ? h('span', { class: 'mi-key' }, key) : null);
      b.addEventListener('click', e => { e.stopPropagation(); api.Menu.closeAll(); target.click(); });
      return b;
    };
    m.querySelectorAll('.menu-item').forEach(b => { if ((b.querySelector('.mi-label') || {}).textContent === 'New Folder') b.remove(); });
    const first = m.querySelector('.menu-item');
    if (first) first.querySelector('.mi-label').textContent = 'New';
    const sep = m.querySelector('.menu-sep');
    const items = [mk('Save...', '⌘S', btns[1]), mk('Export as Text...', '', btns[2])];
    if (sep) sep.after(...items, h('div', { class: 'menu-sep', role: 'separator' })); else m.append(...items);
  }

  (window.DeskEraHooks = window.DeskEraHooks || {})[ERA] = {
    boot() {},
    desk(api) {
      dressMenubar(api);
      dressDock(api);
      dressAppGrid(api);
      watchPanels(api);
      buildCC(api);
      buildNC(api);
      watchMenus(api);
      spotEl(api);
      dockExtras(api);
      delete document.getElementById('mb-menus').dataset.m20;
      relabelMenubar(api);
      once('mbapp', () => new MutationObserver(() => relabelMenubar(window.ErrorOS)).observe(document.getElementById('mb-app'), { childList: true, characterData: true, subtree: true }));
      once('win', () => {
        document.addEventListener('deskera:window', e => { if (on()) try { dressWindow(window.ErrorOS, e.detail); dressWindow2(window.ErrorOS, e.detail); } catch (err) { console.warn(err); } });
        document.addEventListener('pointerdown', e => {
          if (!on()) return;
          if (!e.target.closest('#m20-spot .m20-spot-box, .mb-spot')) closeSpot();
        }, true);
        document.addEventListener('keydown', e => {
          if (!on()) return;
          if (e.key === 'Escape') closeSpot();
          if ((e.code === 'Space' || e.key === ' ') && (e.ctrlKey || e.metaKey) && !e.altKey && !document.getElementById('desktop').hidden) { e.preventDefault(); toggleSpot(window.ErrorOS); }
        });
      });
      /* windows already open (none on a fresh start, but keep it safe) */
      api.$$('#windows .window:not(.m20-w)').forEach(el => { const d = { el, body: el.querySelector('.body'), app: el.dataset.app, id: (winOf(el) || {}).id }; dressWindow(api, d); dressWindow2(api, d); });
      void whenOff;
      if (window.MacWow) window.MacWow.desk(api);
    },
  };
})();
