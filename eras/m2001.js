/* ErrorOS era m2001 "Gel 2001": dresses the shared desktop like the classic gel-and-pinstripe desktop
   of 2001-2002: pinstriped menu bar with a blue gel logo mark, pinstriped windows with gel traffic
   lights and a toolbar pill, a translucent white dock with ▲ running marks, the genie minimise into
   the dock, a column-view file browser with big round toolbar icons, and menu-extra dropdowns.
   All artwork below is original. */
(function () {
  const ERA = 'm2001';
  const on = () => document.body.classList.contains('era-' + ERA);
  let uid = 0;
  const nid = p => 'm01' + p + (++uid);
  const sv = (body, vb = '0 0 64 64') => `<svg viewBox="${vb}" aria-hidden="true" focusable="false">${body}</svg>`;
  const lg = (id, stops, x2 = 0, y2 = 1, x1 = 0, y1 = 0) => `<linearGradient id="${id}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}">${stops.map(([o, c, a]) => `<stop offset="${o}" stop-color="${c}"${a != null ? ` stop-opacity="${a}"` : ''}/>`).join('')}</linearGradient>`;
  const rg = (id, stops, cx = .5, cy = .5, r = .5) => `<radialGradient id="${id}" cx="${cx}" cy="${cy}" r="${r}">${stops.map(([o, c, a]) => `<stop offset="${o}" stop-color="${c}"${a != null ? ` stop-opacity="${a}"` : ''}/>`).join('')}</radialGradient>`;
  const FONT = '"Lucida Grande","Lucida Sans Unicode","Lucida Sans",Geneva,Verdana,"DejaVu Sans",sans-serif';

  /* ---------- original artwork in the photo-illustrative 2001 icon style ---------- */
  const ART = {
    // the ErrorOS mark on a blue gel tile: our stand-in for the file browser
    files() {
      const a = nid('a'), b = nid('b'), c = nid('c');
      return sv(`<defs>${lg(a, [[0, '#7cc0ff'], [.5, '#2f7ae6'], [1, '#0f47b5']])}${lg(b, [[0, '#fff', .9], [1, '#fff', .05]])}${rg(c, [[0, '#9fdcff', .9], [1, '#3a8cff', 0]], .5, 1, .6)}</defs>
        <rect x="6" y="6" width="52" height="52" rx="11" fill="url(#${a})" stroke="#0b3a92" stroke-width="1.2"/>
        <rect x="6" y="30" width="52" height="28" rx="11" fill="url(#${c})"/>
        <path d="M24 44h16l2 6H22z" fill="#eaf3ff" opacity=".95"/>
        <rect x="13" y="15" width="38" height="28" rx="7" fill="#f4f9ff" stroke="#0d3f9e" stroke-width="1"/>
        <rect x="16" y="18" width="32" height="22" rx="5" fill="#2c6fd8"/>
        <circle cx="32" cy="29" r="5.4" fill="#fff"/>
        <path d="M9 17a9 9 0 0 1 9-9h28a9 9 0 0 1 9 9v5c-12 5-34 5-46 0z" fill="url(#${b})"/>`);
    },
    mail() {
      const a = nid('a'), b = nid('b'), c = nid('c');
      return sv(`<defs>${lg(a, [[0, '#ffffff'], [1, '#d9dde4']])}${lg(b, [[0, '#5aa2ff'], [1, '#1a4fb8']])}${lg(c, [[0, '#f2f4f7'], [1, '#bfc6cf']])}</defs>
        <path d="M5 20l27-11 27 11v30a4 4 0 0 1-4 4H9a4 4 0 0 1-4-4z" fill="url(#${c})" stroke="#7c8591"/>
        <rect x="5" y="20" width="54" height="34" rx="4" fill="url(#${a})" stroke="#7c8591"/>
        <path d="M5.6 21.5L32 40l26.4-18.5" fill="none" stroke="#9aa3ae" stroke-width="1.4"/>
        <path d="M6 53l20-16M58 53L38 37" stroke="#b8bfc8" stroke-width="1.2"/>
        <g transform="rotate(8 46 22)"><rect x="37" y="10" width="18" height="22" fill="#fff" stroke="#8d96a1" stroke-dasharray="1.6 1.2"/>
        <rect x="39.5" y="12.5" width="13" height="17" fill="url(#${b})"/><path d="M42 24c2-5 6-7 9-8-3 3-4 6-5 9z" fill="#fff" opacity=".9"/></g>
        <path d="M33 18c3 2 7 2 10 0s7-2 10 0M33 22c3 2 7 2 10 0s7-2 10 0" fill="none" stroke="#444" stroke-width=".9" opacity=".55"/>`);
    },
    browser() {
      const a = nid('a'), b = nid('b'), c = nid('c');
      return sv(`<defs>${rg(a, [[0, '#9ad4ff'], [.6, '#2c7fe6'], [1, '#0b3f9f']], .45, .4, .65)}${lg(b, [[0, '#fff', .9], [1, '#fff', 0]])}${rg(c, [[0, '#cdf0ff', .8], [1, '#cdf0ff', 0]], .5, 1, .55)}</defs>
        <circle cx="32" cy="32" r="26" fill="url(#${a})" stroke="#0a347f" stroke-width="1.2"/>
        <path d="M18 20c4-2 8 1 10 4s-1 6 2 9 1 8-3 9-6-4-8-8-4-6-1-14zM36 14c5 0 9 3 12 6-2 3-6 2-8 4s0 6 4 8c3 1 6 5 5 9-3 2-6 1-7-2-1-4-5-4-7-7s-2-6 1-9-3-6 0-9z" fill="#5fc066" stroke="#2f7d38" stroke-width=".8" opacity=".95"/>
        <ellipse cx="32" cy="32" rx="26" ry="10" fill="none" stroke="#e6f5ff" stroke-width=".8" opacity=".5"/>
        <ellipse cx="32" cy="32" rx="10" ry="26" fill="none" stroke="#e6f5ff" stroke-width=".8" opacity=".5"/>
        <circle cx="32" cy="32" r="26" fill="url(#${c})"/>
        <ellipse cx="30" cy="18" rx="17" ry="10" fill="url(#${b})"/>`);
    },
    music() {
      const a = nid('a'), b = nid('b'), c = nid('c');
      return sv(`<defs>${lg(a, [[0, '#f4f6fa'], [.25, '#c9e7ff'], [.45, '#ffe0f4'], [.6, '#e3ffd9'], [.8, '#d6dcff'], [1, '#eef0f4']], 1, 1)}${lg(b, [[0, '#6fd36a'], [1, '#1f8f3a']])}${rg(c, [[0, '#fff', .8], [1, '#fff', 0]], .35, .3, .5)}</defs>
        <circle cx="30" cy="30" r="25" fill="url(#${a})" stroke="#8d96a3"/>
        <circle cx="30" cy="30" r="25" fill="url(#${c})"/>
        <circle cx="30" cy="30" r="8" fill="#e9edf2" stroke="#a3abb6"/><circle cx="30" cy="30" r="3.2" fill="#fff" stroke="#a3abb6"/>
        <path d="M40 26v22.5a6 5 0 1 1-3-4.3V22l18-4v22.5a6 5 0 1 1-3-4.3V24z" fill="url(#${b})" stroke="#11602a" stroke-width="1"/>`);
    },
    photos() {
      const a = nid('a'), b = nid('b');
      return sv(`<defs>${lg(a, [[0, '#4f9cf0'], [1, '#bfe2ff']])}${lg(b, [[0, '#7ccf52'], [1, '#3f8f2a']])}</defs>
        <g transform="rotate(-9 30 34)"><rect x="8" y="14" width="42" height="36" fill="#fff" stroke="#9aa3ae"/><rect x="11" y="17" width="36" height="30" fill="#dfe3e8"/></g>
        <g transform="rotate(6 34 32)"><rect x="12" y="12" width="44" height="38" fill="#fff" stroke="#8a939f"/>
        <rect x="15.5" y="15.5" width="37" height="31" fill="url(#${a})"/><circle cx="44" cy="23" r="4" fill="#fff6b0"/>
        <path d="M15.5 40c7-6 14-8 20-5s11 1 17-3v14.5h-37z" fill="url(#${b})"/></g>`);
    },
    clock() {
      const a = nid('a'), b = nid('b'), c = nid('c');
      return sv(`<defs>${lg(a, [[0, '#fafbfc'], [.5, '#b9c0c9'], [1, '#e9ecf0']])}${rg(b, [[0, '#ffffff'], [1, '#e6e9ee']])}${lg(c, [[0, '#fff', .85], [1, '#fff', 0]])}</defs>
        <circle cx="32" cy="32" r="27" fill="url(#${a})" stroke="#6f7782"/>
        <circle cx="32" cy="32" r="22" fill="url(#${b})" stroke="#8c949f"/>
        <g stroke="#333" stroke-width="2" stroke-linecap="round"><path d="M32 12.5v3.5M32 48v3.5M12.5 32h3.5M48 32h3.5"/></g>
        <g stroke="#666" stroke-width="1.2"><path d="M41.7 15.2l-1.2 2.1M48.8 22.3l-2.1 1.2M48.8 41.7l-2.1-1.2M41.7 48.8l-1.2-2.1M22.3 48.8l1.2-2.1M15.2 41.7l2.1-1.2M15.2 22.3l2.1 1.2M22.3 15.2l1.2 2.1"/></g>
        <path d="M32 32V19" stroke="#111" stroke-width="2.6" stroke-linecap="round"/><path d="M32 32l9 5" stroke="#111" stroke-width="2.2" stroke-linecap="round"/>
        <path d="M32 36V15" stroke="#d81e1e" stroke-width="1"/><circle cx="32" cy="32" r="1.8" fill="#d81e1e"/>
        <ellipse cx="32" cy="20" rx="17" ry="8" fill="url(#${c})"/>`);
    },
    calc() {
      const a = nid('a'), b = nid('b'), c = nid('c');
      return sv(`<defs>${lg(a, [[0, '#9aa1ab'], [1, '#5a6069']])}${lg(b, [[0, '#d5dcc4'], [1, '#b6bfa2']])}${lg(c, [[0, '#ffffff'], [1, '#c9ced5']])}</defs>
        <rect x="12" y="5" width="40" height="54" rx="5" fill="url(#${a})" stroke="#3f444b"/>
        <rect x="16" y="9" width="32" height="12" rx="2" fill="url(#${b})" stroke="#4a5040"/>
        <text x="45" y="18.5" text-anchor="end" font-family="Verdana,sans-serif" font-size="8" fill="#2b3024">3.14</text>
        ${[0, 1, 2, 3].map(r => [0, 1, 2, 3].map(k => `<rect x="${16 + k * 8.2}" y="${25 + r * 8.2}" width="6.6" height="6.4" rx="1.6" fill="${k === 3 ? '#f0a83a' : `url(#${c})`}" stroke="#3a3f46" stroke-width=".6"/>`).join('')).join('')}`);
    },
    notepad() {
      const a = nid('a'), b = nid('b');
      return sv(`<defs>${lg(a, [[0, '#ffffff'], [1, '#e9edf2']])}${lg(b, [[0, '#2b2b2b'], [.5, '#6b6f76'], [1, '#1a1a1a']], 1, 0)}</defs>
        <path d="M12 6h30l10 10v42H12z" fill="url(#${a})" stroke="#8a929d"/><path d="M42 6v10h10" fill="#dfe4ea" stroke="#8a929d"/>
        <g stroke="#9db6d8" stroke-width="1"><path d="M17 22h28M17 27h28M17 32h28M17 37h22M17 42h26M17 47h18"/></g>
        <g transform="rotate(38 40 40)"><rect x="37" y="14" width="7" height="34" rx="2" fill="url(#${b})"/><path d="M37 48h7l-3.5 9z" fill="#d6b35a" stroke="#7a5f1d" stroke-width=".6"/><rect x="37" y="20" width="7" height="2.4" fill="#d6b35a"/></g>`);
    },
    terminal() {
      const a = nid('a'), b = nid('b');
      return sv(`<defs>${lg(a, [[0, '#f2f3f5'], [1, '#a9b0b9']])}${lg(b, [[0, '#2a2a2a'], [1, '#000']])}</defs>
        <rect x="6" y="9" width="52" height="40" rx="4" fill="url(#${a})" stroke="#5c636c"/>
        <rect x="10" y="13" width="44" height="31" rx="1.5" fill="url(#${b})"/>
        <text x="13" y="25" font-family="Monaco,'DejaVu Sans Mono',monospace" font-size="9" fill="#e8e8e8">&gt;_</text>
        <path d="M24 49h16l3 7H21z" fill="#b8bec6" stroke="#6b727b"/>
        <path d="M10 13h44v10c-14 3-30 3-44 0z" fill="#fff" opacity=".12"/>`);
    },
    settings() {
      const a = nid('a'), b = nid('b');
      return sv(`<defs>${lg(a, [[0, '#e8ebef'], [1, '#9ea6b0']])}${lg(b, [[0, '#8fc6ff'], [1, '#1f5fd0']])}</defs>
        <rect x="6" y="8" width="52" height="48" rx="6" fill="url(#${a})" stroke="#5d646d"/>
        <rect x="10" y="12" width="44" height="40" rx="3" fill="#d3d8de" stroke="#a6adb6"/>
        ${[0, 1, 2].map(i => `<rect x="${17 + i * 13}" y="17" width="4" height="30" rx="2" fill="#555c66"/><rect x="${13.5 + i * 13}" y="${[22, 34, 27][i]}" width="11" height="7" rx="2" fill="url(#${b})" stroke="#123f93" stroke-width=".8"/>`).join('')}`);
    },
    trash() {
      const a = nid('a'), b = nid('b'), c = nid('c');
      const mesh = [];
      for (let i = 0; i < 9; i++) mesh.push(`<path d="M${17 + i * 3.8} 17 L${19 + i * 3.3} 57" stroke="#7c848f" stroke-width=".9" opacity=".75"/>`);
      for (let j = 0; j < 9; j++) mesh.push(`<path d="M${15.5 + j * .3} ${20 + j * 4.3}H${48.5 - j * .3}" stroke="#7c848f" stroke-width=".9" opacity=".6"/>`);
      return sv(`<defs>${lg(a, [[0, '#ffffff', .55], [.5, '#cfd5dc', .35], [1, '#8f98a3', .55]], 1, 0)}${lg(b, [[0, '#f8f9fa'], [1, '#aab2bc']])}${lg(c, [[0, '#fff', .8], [1, '#fff', 0]], 1, 0)}</defs>
        <path d="M14 15h36l-3.5 43a3 3 0 0 1-3 2.6H20.5a3 3 0 0 1-3-2.6z" fill="url(#${a})" stroke="#68717c"/>
        ${mesh.join('')}
        <path d="M17 18h6l1 38h-4z" fill="url(#${c})"/>
        <ellipse cx="32" cy="15" rx="19" ry="4.4" fill="url(#${b})" stroke="#68717c"/><ellipse cx="32" cy="15" rx="15.5" ry="2.6" fill="#7e8792" opacity=".55"/>`);
    },
    disk() {
      const a = nid('a'), b = nid('b'), c = nid('c');
      return sv(`<defs>${lg(a, [[0, '#fbfcfd'], [1, '#cdd2d9']])}${lg(b, [[0, '#c3c9d1'], [.5, '#959ca6'], [1, '#757c86']])}${lg(c, [[0, '#fff', .7], [1, '#fff', 0]])}</defs>
        <path d="M6 31l9-11h40l3 11z" fill="url(#${a})" stroke="#6e757f" stroke-width=".9"/>
        <path d="M12 23h41" stroke="#fff" opacity=".8"/>
        <rect x="5" y="31" width="54" height="17" rx="2.5" fill="url(#${b})" stroke="#555c65"/>
        <rect x="6" y="32" width="52" height="5" rx="2" fill="url(#${c})"/>
        <rect x="10" y="41" width="32" height="2.4" rx="1.2" fill="#575e67"/><circle cx="52" cy="42" r="2" fill="#62d64e" stroke="#2c7a22" stroke-width=".6"/>
        <path d="M22 26.5h22" stroke="#a6adb6" stroke-width="1.4" stroke-linecap="round"/>`);
    },
    folder() {
      const a = nid('a'), b = nid('b');
      return sv(`<defs>${lg(a, [[0, '#a9c9ef'], [1, '#6d97cf']])}${lg(b, [[0, '#cfe2f8'], [.5, '#9dc0ea'], [1, '#7aa3d8']])}</defs>
        <path d="M5 16a3 3 0 0 1 3-3h15l4 5h29a3 3 0 0 1 3 3v29a3 3 0 0 1-3 3H8a3 3 0 0 1-3-3z" fill="url(#${a})" stroke="#4f78ad"/>
        <path d="M5 24a3 3 0 0 1 3-3h48a3 3 0 0 1 3 3v26a3 3 0 0 1-3 3H8a3 3 0 0 1-3-3z" fill="url(#${b})" stroke="#4f78ad"/>
        <path d="M6 25h52" stroke="#fff" opacity=".7"/>`);
    },
    doc() {
      const a = nid('a');
      return sv(`<defs>${lg(a, [[0, '#ffffff'], [1, '#e8ecf1']])}</defs>
        <path d="M14 5h26l11 11v43H14z" fill="url(#${a})" stroke="#8a929d"/><path d="M40 5v11h11" fill="#dfe4ea" stroke="#8a929d"/>
        <g stroke="#a9b2bd"><path d="M19 24h26M19 29h26M19 34h26M19 39h20M19 44h24M19 49h14"/></g>`);
    },
    pic() {
      const a = nid('a'), b = nid('b');
      return sv(`<defs>${lg(a, [[0, '#4f9cf0'], [1, '#bfe2ff']])}${lg(b, [[0, '#7ccf52'], [1, '#3f8f2a']])}</defs>
        <path d="M14 5h26l11 11v43H14z" fill="#fff" stroke="#8a929d"/><rect x="18" y="20" width="29" height="30" fill="url(#${a})"/><path d="M18 42c5-5 10-6 15-3s9 0 14-3v14H18z" fill="url(#${b})"/><circle cx="40" cy="27" r="3" fill="#fff6b0"/>`);
    },
    computer() {
      const a = nid('a'), b = nid('b'), c = nid('c');
      return sv(`<defs>${lg(a, [[0, '#fdfdfd'], [1, '#c4cad2']])}${lg(b, [[0, '#4f9cf3'], [1, '#0d3c97']])}${lg(c, [[0, '#fff', .55], [1, '#fff', 0]])}</defs>
        <rect x="6" y="6" width="52" height="40" rx="5" fill="url(#${a})" stroke="#66707b"/>
        <rect x="11" y="10" width="42" height="30" rx="2" fill="url(#${b})" stroke="#28384d" stroke-width=".8"/>
        <path d="M11 12a2 2 0 0 1 2-2h38a2 2 0 0 1 2 2v9c-13 4-29 4-42 0z" fill="url(#${c})"/>
        <path d="M24 46h16l4 9H20z" fill="url(#${a})" stroke="#66707b"/><rect x="16" y="55" width="32" height="3" rx="1.5" fill="#9aa2ac"/>`);
    },
    home() {
      const a = nid('a'), b = nid('b');
      return sv(`<defs>${lg(a, [[0, '#fbfbfb'], [1, '#d5d9de']])}${lg(b, [[0, '#e66a4e'], [1, '#a5301c']])}</defs>
        <rect x="14" y="30" width="36" height="26" fill="url(#${a})" stroke="#6d747d"/>
        <path d="M6 33L32 10l26 23-4 3-22-19-22 19z" fill="url(#${b})" stroke="#6e1d10" stroke-linejoin="round"/>
        <rect x="27" y="40" width="10" height="16" fill="#8b5a2b" stroke="#5a3a1a"/><rect x="18" y="36" width="7" height="7" fill="#8fc4ff" stroke="#6d747d"/><rect x="40" y="36" width="7" height="7" fill="#8fc4ff" stroke="#6d747d"/>
        <rect x="42" y="14" width="5" height="10" fill="#9b3a28"/>`);
    },
    apps() {
      const a = nid('a'), b = nid('b');
      return sv(`<defs>${lg(a, [[0, '#a9c9ef'], [1, '#6d97cf']])}${lg(b, [[0, '#cfe2f8'], [.5, '#9dc0ea'], [1, '#7aa3d8']])}</defs>
        <path d="M5 16a3 3 0 0 1 3-3h15l4 5h29a3 3 0 0 1 3 3v29a3 3 0 0 1-3 3H8a3 3 0 0 1-3-3z" fill="url(#${a})" stroke="#4f78ad"/>
        <path d="M5 24a3 3 0 0 1 3-3h48a3 3 0 0 1 3 3v26a3 3 0 0 1-3 3H8a3 3 0 0 1-3-3z" fill="url(#${b})" stroke="#4f78ad"/>
        <g fill="#3a66a3" opacity=".85">${[0, 1, 2].map(r => [0, 1, 2].map(k => `<rect x="${23 + k * 7}" y="${27 + r * 7}" width="5" height="5" rx="1"/>`).join('')).join('')}</g>`);
    },
  };
  // toolbar arrows for Mail (Reply, Reply All, Forward), in the glossy 2002 style
  const arrowArt = (kind) => {
    const a = nid('a'), b = nid('b');
    const one = (flip, dx = 0) => `<path transform="translate(${dx} 0)${flip ? ' translate(64 0) scale(-1 1)' : ''}" d="M30 14L8 31l22 17V38c10 0 18 3 24 12-1-14-9-24-24-25z" fill="url(#${a})" stroke="#173f8a" stroke-width="1.4" stroke-linejoin="round"/>`;
    const body = kind === 'all' ? one(false, -4) + one(false, 6) : one(kind === 'fwd');
    return sv(`<defs>${lg(a, [[0, '#a9d2ff'], [.5, '#3f86e8'], [1, '#1b55c0']])}${lg(b, [[0, '#fff', .8], [1, '#fff', 0]])}</defs>${body}<ellipse cx="30" cy="24" rx="16" ry="5" fill="url(#${b})" opacity=".6"/>`);
  };
  const nav = (kind) => {
    const a = nid('a');
    const d = { back: 'M38 16L20 32l18 16', fwd: 'M26 16l18 16-18 16', stop: 'M22 22l20 20M42 22L22 42', reload: 'M44 30a12 12 0 1 1-4-9M44 14v8h-8', home: 'M18 34L32 21l14 13M22 31v14h20V31' }[kind];
    const fill = kind === 'stop' ? [[0, '#ff9a8a'], [.5, '#e2321a'], [1, '#a81800']] : [[0, '#fefefe'], [.5, '#dcdcdc'], [1, '#bdbdbd']];
    return sv(`<defs>${rg(a, fill.map(([o, c]) => [o, c]), .5, .25, .8)}</defs><circle cx="32" cy="32" r="27" fill="url(#${a})" stroke="#6e6e6e" stroke-width="1.5"/><ellipse cx="32" cy="17" rx="18" ry="8" fill="#fff" opacity=".55"/><path d="${d}" fill="none" stroke="${kind === 'stop' ? '#fff' : '#333'}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`);
  };
  const APP_ART = { files: 'files', mail: 'mail', browser: 'browser', music: 'music', photos: 'photos', clock: 'clock', calc: 'calc', notepad: 'notepad', terminal: 'terminal', settings: 'settings', trash: 'trash', computer: 'computer', about: 'files' };
  const art = k => (ART[k] ? ART[k]() : null);
  const appArt = (api, id) => (APP_ART[id] ? art(APP_ART[id]) : api.ICON[id] || '');

  /* ---------- little helpers ---------- */
  const topWin = api => [...api.Desk.wins.values()].filter(w => !w.min).sort((a, b) => b.el.style.zIndex - a.el.style.zIndex)[0];
  const closeWin = w => { const b = w && w.el.querySelector('.wbtn.close'); if (b) b.click(); };
  function powerOff(api) {
    api.Desk.menu(false); api.Desk.closeFlyouts(); api.Menu.closeAll(); api.Desk.closeAll();
    document.getElementById('desktop').hidden = true; document.getElementById('shutdown').hidden = false;
  }
  function sleep(api) {
    api.Desk.closeFlyouts(); api.Menu.closeAll();
    const s = api.h('div', { class: 'sleep-screen', role: 'button', 'aria-label': 'Wake up', tabindex: 0 });
    const wake = () => s.remove();
    s.onpointerdown = wake; s.onkeydown = wake;
    document.body.append(s); setTimeout(() => s.focus(), 50);
  }
  // An alert panel with the pulsing default button (used for Shut Down, Restart, Log Out)
  function alertBox(api, { title, text = '', ok, act }) {
    const old = document.querySelector('.m01-alert-wrap'); if (old) old.remove();
    const { h } = api;
    const close = () => wrap.remove();
    const okBtn = h('button', { class: 'btn m01-default', type: 'button', onclick: () => { close(); act(); } }, ok);
    const wrap = h('div', { class: 'm01-alert-wrap' },
      h('div', { class: 'm01-alert', role: 'alertdialog', 'aria-label': title },
        h('div', { class: 'm01-alert-ic', html: ART.files() }),
        h('div', { class: 'm01-alert-txt' }, h('b', {}, title), text ? h('p', {}, text) : h('p', { class: 'm01-spacer' }),
          h('div', { class: 'm01-alert-btns' }, h('button', { class: 'btn', type: 'button', onclick: close }, 'Cancel'), okBtn))));
    wrap.addEventListener('keydown', e => { if (e.key === 'Escape') close(); if (e.key === 'Enter') okBtn.click(); });
    document.getElementById('desktop').append(wrap);
    setTimeout(() => okBtn.focus(), 30);
  }

  /* ---------- menus (the menu bar's own, built the 2002 way) ---------- */
  function openMenu(api, name, btn) {
    const { Desk, APPS } = api;
    const tw = topWin(api);
    const app = appOf(tw);
    const appName = (APPS[app] || APPS.files).name;
    const recent = () => { const r = api.store.get('recentApps', []); return r.length ? r.filter(id => APPS[id]).map(id => ({ label: APPS[id].name, icon: appArt(api, id), act: () => Desk.open(id) })).concat([{ sep: true }, { label: 'Clear Menu', act: () => api.store.set('recentApps', []) }]) : [{ label: 'No Recent Items', disabled: true }]; };
    const finderWin = () => [...Desk.wins.values()].filter(w => !w.min && ['files', 'computer', 'trash'].includes(w.app)).sort((a, b) => b.el.style.zIndex - a.el.style.zIndex)[0];
    const view = finderWin() ? finderWin().el.dataset.m01view : null;
    const setView = v => () => { const w = finderWin(); if (w) setFxView(w.el, v); };
    const isFx = ['files', 'computer', 'trash'].includes(app);
    const q = sel => tw && tw.el.querySelector(sel);
    const npBtn = label => tw && [...tw.el.querySelectorAll('.notepad .toolbar .btn')].find(b => b.textContent === label);
    const term = () => q('.term');
    const fontStep = k => () => { const t = term(); if (!t) return; const f = parseFloat(getComputedStyle(t).fontSize) || 12; t.style.fontSize = Math.max(9, Math.min(24, f + k)) + 'px'; };
    const toolbarItem = { label: tw && tw.el.classList.contains('m01-notb') ? 'Show Toolbar' : 'Hide Toolbar', key: '⌥⌘T', act: () => tw && tw.el.classList.toggle('m01-notb'), disabled: !tw };
    const fileFor = {
      notepad: [{ label: 'New', key: '⌘N', act: () => { const b = npBtn('New'); b ? b.click() : Desk.open('notepad'); } }, { label: 'Open...', key: '⌘O', act: () => Desk.open('files') }, { sep: true },
        { label: 'Close', key: '⌘W', act: () => closeWin(tw), disabled: !tw }, { label: 'Save', key: '⌘S', act: () => { const b = npBtn('Save'); if (b) b.click(); }, disabled: !npBtn('Save') }, { label: 'Save As...', key: '⇧⌘S', act: () => { const b = npBtn('Save'); if (b) b.click(); }, disabled: !npBtn('Save') },
        { label: 'Export a Copy...', act: () => { const b = npBtn('Download'); if (b) b.click(); }, disabled: !npBtn('Download') }, { sep: true }, { label: 'Page Setup...', key: '⇧⌘P', disabled: true }, { label: 'Print...', key: '⌘P', disabled: true }],
      browser: [{ label: 'New Window', key: '⌘N', act: () => Desk.open('browser') }, { label: 'Open Location...', key: '⌘L', act: () => { const f = q('.browser input.field'); if (f) { f.focus(); f.select(); } }, disabled: !q('.browser') }, { sep: true }, { label: 'Open Page in New Window', act: () => { const b = q('.m01-newwin'); if (b) b.click(); }, disabled: !q('.m01-newwin') },
        { label: 'Close Window', key: '⌘W', act: () => closeWin(tw), disabled: !tw }, { sep: true }, { label: 'Save As...', key: '⌘S', disabled: true }, { label: 'Print...', key: '⌘P', disabled: true }],
      mail: [{ label: 'New Message', key: '⌘N', act: () => mailAct(tw, 'compose') }, { label: 'New Viewer Window', key: '⌥⌘N', act: () => Desk.open('mail') }, { label: 'Close', key: '⌘W', act: () => closeWin(tw), disabled: !tw }, { sep: true },
        { label: 'Save As...', key: '⇧⌘S', disabled: true }, { label: 'Print...', key: '⌘P', disabled: true }],
    };
    const items = {
      logo: [
        { label: 'About This Desk', act: () => openAbout(api) }, { label: 'Get ErrorOS Software...', act: () => Desk.open('browser') }, { sep: true },
        { label: 'System Preferences...', act: () => Desk.open('settings') },
        { label: 'Dock', sub: () => [{ label: document.body.classList.contains('m01-mag') ? 'Turn Magnification Off' : 'Turn Magnification On', act: () => document.body.classList.toggle('m01-mag') },
          { label: document.body.classList.contains('m01-dockhide') ? 'Turn Hiding Off' : 'Turn Hiding On', act: () => document.body.classList.toggle('m01-dockhide') }, { sep: true }, { label: 'Dock Preferences...', act: () => Desk.open('settings') }] },
        { label: 'Location', sub: () => [{ label: 'Automatic', check: true }, { sep: true }, { label: 'Network Preferences...', act: () => Desk.open('settings') }] }, { sep: true },
        { label: 'Recent Items', sub: recent }, { sep: true },
        { label: 'Force Quit...', key: '⌥⌘⎋', act: () => tw && closeWin(tw), disabled: !tw }, { sep: true },
        { label: 'Sleep', act: () => sleep(api) },
        { label: 'Restart...', act: () => alertBox(api, { title: 'Are you sure you want to restart your computer now?', ok: 'Restart', act: () => api.start(ERA) }) },
        { label: 'Shut Down...', act: () => alertBox(api, { title: 'Are you sure you want to shut down your computer now?', ok: 'Shut Down', act: () => powerOff(api) }) }, { sep: true },
        { label: 'Log Out ' + api.store.get('userName', 'User') + '...', key: '⇧⌘Q', act: () => alertBox(api, { title: 'Are you sure you want to quit all applications and log out now?', ok: 'Log Out', act: () => powerOff(api) }) },
        { label: 'Change Era...', act: () => api.showPicker() }],
      app: app === 'files' || app === 'computer' || app === 'trash' ? [
        { label: 'About Files', act: () => openAbout(api) }, { sep: true }, { label: 'Preferences...', act: () => Desk.open('settings') }, { sep: true },
        { label: 'Empty Trash...', key: '⇧⌘⌫', act: () => api.toast('The Trash is empty') }, { sep: true }, { label: 'Services', sub: [{ label: 'Mail', sub: [{ label: 'Send Selection', act: () => Desk.open('mail') }] }, { label: 'Notes', sub: [{ label: 'Make New Note', act: () => Desk.open('notepad') }] }] }, { sep: true },
        { label: 'Hide Files', key: '⌘H', act: () => [...Desk.wins.values()].filter(w => w.app === app && !w.min).forEach(w => Desk.minimize(w.id)) }, { label: 'Hide Others', key: '⌥⌘H', act: () => [...Desk.wins.values()].filter(w => w.app !== app && !w.min).forEach(w => Desk.minimize(w.id)) }, { label: 'Show All', act: () => Desk.wins.forEach(w => w.min && Desk.restore(w.id)) }]
        : [{ label: 'About ' + appName, act: () => Desk.open('about') }, { sep: true }, { label: 'Preferences...', key: '⌘,', act: () => Desk.open('settings') }, { sep: true },
          { label: 'Services', sub: [{ label: 'Mail', sub: [{ label: 'Send Selection', act: () => Desk.open('mail') }] }, { label: 'Notes', sub: [{ label: 'Make New Note', act: () => Desk.open('notepad') }] }] }, { sep: true },
          { label: 'Hide ' + appName, key: '⌘H', act: () => [...Desk.wins.values()].filter(w => w.app === app && !w.min).forEach(w => Desk.minimize(w.id)) }, { label: 'Hide Others', key: '⌥⌘H', act: () => [...Desk.wins.values()].filter(w => w.app !== app && !w.min).forEach(w => Desk.minimize(w.id)) }, { label: 'Show All', act: () => Desk.wins.forEach(w => w.min && Desk.restore(w.id)) }, { sep: true },
          { label: 'Quit ' + appName, key: '⌘Q', act: () => [...Desk.wins.values()].filter(w => w.app === app).forEach(closeWin), disabled: !tw }],
      File: fileFor[app] || [{ label: 'New Window', key: '⌘N', act: () => Desk.open(tw ? tw.app : 'files') }, { label: 'New Folder', key: '⇧⌘N', act: () => newFolder(api) }, { label: 'Open', key: '⌘O', act: () => Desk.open('files') }, { label: 'Close Window', key: '⌘W', act: () => closeWin(tw), disabled: !tw }, { sep: true },
        { label: 'Get Info', key: '⌘I', act: () => openAbout(api) }, { label: 'Duplicate', key: '⌘D', disabled: true }, { label: 'Make Alias', key: '⌘L', disabled: true }, { label: 'Show Original', key: '⌘R', disabled: true }, { label: 'Add to Favorites', key: '⌘T', disabled: true }, { sep: true },
        { label: 'Move to Trash', key: '⌘⌫', disabled: true }, { label: 'Eject', key: '⌘E', disabled: true }, { sep: true }, { label: 'Find...', key: '⌘F', act: () => Desk.open('files') }],
      Edit: [{ label: 'Undo', key: '⌘Z', act: () => document.execCommand('undo') }, { sep: true }, { label: 'Cut', key: '⌘X', act: () => document.execCommand('cut') }, { label: 'Copy', key: '⌘C', act: () => document.execCommand('copy') }, { label: 'Paste', key: '⌘V', disabled: true }, { label: 'Select All', key: '⌘A', act: () => document.execCommand('selectAll') }, { sep: true }, { label: 'Show Clipboard', disabled: true }, { sep: true }, { label: 'Special Characters...', disabled: true }],
      View: app === 'calc' ? [{ label: 'Basic', key: '⌘1', check: true }, { label: 'Advanced', key: '⌘2', disabled: true }, { sep: true }, { label: 'Show Paper Tape', disabled: true }]
        : app === 'browser' ? [toolbarItem, { sep: true }, { label: 'Stop', key: '⌘.', act: () => browserAct(tw, 'stop') }, { label: 'Reload Page', key: '⌘R', act: () => browserAct(tw, 'reload') }, { sep: true }, { label: 'Text Zoom', disabled: true }]
        : app === 'mail' ? [toolbarItem, { label: tw && tw.el.classList.contains('m01-nobox') ? 'Show Mailboxes' : 'Hide Mailboxes', key: '⇧⌘M', act: () => tw && tw.el.classList.toggle('m01-nobox'), disabled: !tw }, { sep: true }, { label: 'Sort By Date Received', check: true }]
        : !isFx && tw ? [toolbarItem] : [{ label: 'as Icons', key: '⌘1', check: view === 'icon', act: setView('icon'), disabled: !view }, { label: 'as List', key: '⌘2', check: view === 'list', act: setView('list'), disabled: !view }, { label: 'as Columns', key: '⌘3', check: view === 'col', act: setView('col'), disabled: !view }, { sep: true },
        { label: 'Clean Up', act: () => api.toast('Cleaned up') }, { label: 'Arrange by Name', act: () => api.toast('Arranged by name') }, { sep: true },
        { label: tw && tw.el.classList.contains('m01-notb') ? 'Show Toolbar' : 'Hide Toolbar', key: '⌥⌘T', act: () => tw && tw.el.classList.toggle('m01-notb'), disabled: !tw }, { label: 'Customize Toolbar...', disabled: true }, { label: 'Show Status Bar', disabled: true }, { sep: true }, { label: 'Show View Options', key: '⌘J', disabled: true }],
      Go: app === 'browser' ? [{ label: 'Back', key: '⌘[', act: () => browserAct(tw, 'back') }, { label: 'Forward', key: '⌘]', act: () => browserAct(tw, 'fwd') }, { sep: true }, { label: 'Home', key: '⇧⌘H', act: () => browserAct(tw, 'home') }] : [{ label: 'Back', key: '⌘[', act: () => fxGo(finderWin(), 'back'), disabled: !finderWin() }, { label: 'Forward', key: '⌘]', disabled: true }, { label: 'Enclosing Folder', key: '⌘↑', act: () => fxGo(finderWin(), 'back'), disabled: !finderWin() }, { sep: true },
        { label: 'Computer', key: '⇧⌘C', icon: ART.computer(), act: () => Desk.open('computer') }, { label: 'Home', key: '⇧⌘H', icon: ART.home(), act: () => Desk.open('files') },
        { label: 'Applications', key: '⇧⌘A', icon: ART.apps(), act: () => Desk.open('files', 'apps') }, { label: 'Favorites', key: '⇧⌘F', icon: ART.folder(), act: () => Desk.open('files') }, { sep: true },
        { label: 'Recent Folders', sub: [{ label: 'Documents', icon: ART.folder(), act: () => Desk.open('files') }, { label: 'Applications', icon: ART.apps(), act: () => Desk.open('files', 'apps') }] }, { sep: true },
        { label: 'Go to Folder...', key: '⇧⌘G', act: () => Desk.open('files') }, { label: 'Connect to Server...', key: '⌘K', disabled: true }],
      Window: [{ label: 'Minimize Window', key: '⌘M', act: () => tw && Desk.minimize(tw.id), disabled: !tw }, { label: 'Zoom Window', act: () => tw && Desk.toggleMax(tw.id), disabled: !tw }, { sep: true },
        { label: 'Bring All to Front', act: () => Desk.wins.forEach(w => w.min && Desk.restore(w.id)) }, { sep: true },
        ...[...Desk.wins.values()].map(w => ({ label: w.title.textContent, check: tw && w.id === tw.id, act: () => (w.min ? Desk.restore(w.id) : Desk.focus(w.id)) }))],
      Help: [{ label: (app === 'files' ? 'Files' : appName) + ' Help', key: '⌘?', act: () => Desk.open('about') }],
      Format: [{ label: 'Font', sub: [{ label: 'Show Fonts', key: '⌘T', disabled: true }, { label: 'Bold', key: '⌘B', disabled: true }, { label: 'Italic', key: '⌘I', disabled: true }, { sep: true }, { label: 'Bigger', key: '⌘+', act: () => { const t = q('textarea'); if (t) t.style.fontSize = (parseFloat(getComputedStyle(t).fontSize) + 1) + 'px'; } }, { label: 'Smaller', key: '⌘-', act: () => { const t = q('textarea'); if (t) t.style.fontSize = Math.max(9, parseFloat(getComputedStyle(t).fontSize) - 1) + 'px'; } }] },
        { label: 'Text', sub: [{ label: 'Align Left', key: '⌘{', check: true }, { label: 'Center', key: '⌘|', disabled: true }, { label: 'Align Right', key: '⌘}', disabled: true }] }, { sep: true },
        { label: 'Make Plain Text', key: '⇧⌘T', check: true }, { label: 'Wrap to Window', check: !(q('textarea') && q('textarea').getAttribute('wrap') === 'off'), act: () => { const t = q('textarea'); if (t) t.setAttribute('wrap', t.getAttribute('wrap') === 'off' ? 'soft' : 'off'); }, disabled: !q('textarea') }],
      Shell: [{ label: 'New Shell', key: '⌘N', act: () => Desk.open('terminal') }, { sep: true }, { label: 'Close', key: '⌘W', act: () => closeWin(tw), disabled: !tw }, { label: 'Save Text As...', key: '⌘S', disabled: true }, { sep: true }, { label: 'Print...', key: '⌘P', disabled: true }],
      Scrollback: [{ label: 'Scroll to Top', key: '⌘↖', act: () => { const t = term(); if (t) t.scrollTop = 0; } }, { label: 'Scroll to Bottom', key: '⌘↘', act: () => { const t = term(); if (t) t.scrollTop = t.scrollHeight; } }, { sep: true },
        { label: 'Clear Scrollback', key: '⌘K', act: () => { const t = term(); if (t && t.firstElementChild) t.firstElementChild.replaceChildren(); } }],
      Font: [{ label: 'Bigger', key: '⌘+', act: fontStep(1) }, { label: 'Smaller', key: '⌘-', act: fontStep(-1) }],
      Bookmarks: [{ label: 'Add Bookmark...', key: '⌘D', disabled: true }, { sep: true },
        { label: 'A random encyclopedia article', act: () => browserAct(tw, 'url', 'https://en.wikipedia.org/wiki/Special:Random') }, { label: 'Open street map', act: () => browserAct(tw, 'url', 'https://www.openstreetmap.org/export/embed.html') }, { label: 'Old software archive', act: () => browserAct(tw, 'url', 'https://archive.org/details/softwarelibrary_msdos_games') }],
      Mailbox: [{ label: 'Get New Mail', key: '⇧⌘N', act: () => api.toast('No new mail') }, { sep: true },
        ...[['In', 0], ['Sent', 1], ['Drafts', 2]].map(([l, i]) => ({ label: 'Go to ' + l, key: '⌘' + (i + 1), act: () => { const b = tw && tw.el.querySelectorAll('.ml-folders button')[i]; if (b) b.click(); }, disabled: !tw }))],
      Message: [{ label: 'New Message', key: '⌘N', act: () => mailAct(tw, 'compose') }, { sep: true }, { label: 'Reply', key: '⌘R', act: () => mailAct(tw, 'reply'), disabled: !mailHas(tw, 'Reply') }, { label: 'Forward', key: '⇧⌘F', act: () => mailAct(tw, 'fwd'), disabled: !mailHas(tw, 'Reply') }, { sep: true }, { label: 'Delete', key: '⌘⌫', act: () => mailAct(tw, 'del'), disabled: !mailHas(tw, 'Delete') }],
    }[name] || [];
    document.querySelectorAll('#menubar .menu-open').forEach(n => { if (n !== btn) n.classList.remove('menu-open'); });
    const r = btn.getBoundingClientRect();
    api.Menu.open(items, r.left, r.bottom, { from: btn, cls: 'mac-menu m01-menu' });
  }
  // which application owns a window (the About box belongs to the file browser)
  const appOf = w => (!w ? 'files' : w.el.classList.contains('m01-about') ? 'files' : w.app);
  const MENUS = {
    files: ['File', 'Edit', 'View', 'Go', 'Window', 'Help'], notepad: ['File', 'Edit', 'Format', 'Window', 'Help'], calc: ['Edit', 'View', 'Window', 'Help'],
    terminal: ['Shell', 'Edit', 'Scrollback', 'Font', 'Window', 'Help'], browser: ['File', 'Edit', 'View', 'Go', 'Bookmarks', 'Window', 'Help'],
    mail: ['File', 'Edit', 'View', 'Mailbox', 'Message', 'Format', 'Window', 'Help'],
  };
  MENUS.computer = MENUS.trash = MENUS.files;
  function buildMenus(api, force) {
    const tw = topWin(api), app = appOf(tw);
    const list = MENUS[app] || ['File', 'Edit', 'Window', 'Help'];
    const menus = document.getElementById('mb-menus'), nameEl = document.getElementById('mb-app');
    const want = app === 'files' ? 'Files' : (api.APPS[app] || api.APPS.files).name;
    if (nameEl.textContent !== want) nameEl.textContent = want;
    if (!force && menus.dataset.m01 === list.join()) return;
    menus.dataset.m01 = list.join();
    menus.replaceChildren(...list.map(name => {
      const b = api.h('button', { class: 'mb-item', type: 'button', 'data-menu-host': '' }, name);
      b.addEventListener('click', () => { if (b.classList.contains('menu-open')) { api.Menu.closeAll(); return; } api.Desk.closeFlyouts(); openMenu(api, name, b); });
      b.addEventListener('pointerenter', () => { if (api.Menu.isOpen && !b.classList.contains('menu-open') && document.querySelector('#menubar .menu-open')) openMenu(api, name, b); });
      return b;
    }));
  }
  // Mail: drive the shared app's own buttons from the toolbar and the menus
  const mailHas = (w, label) => !!(w && w.el.querySelector(`.ml-read .ap-ib[aria-label="${label}"]`));
  function mailAct(w, what) {
    if (!w || w.app !== 'mail') { const nw = DeskEraApi().Desk.open('mail'); if (what === 'compose' && nw) setTimeout(() => mailAct(nw, 'compose'), 60); return; }
    const el = w.el, click = sel => { const b = el.querySelector(sel); if (b) b.click(); return !!b; };
    if (what === 'compose') click('.ap-new');
    else if (what === 'reply') click('.ml-read .ap-ib[aria-label="Reply"]');
    else if (what === 'del') click('.ml-read .ap-ib[aria-label="Delete"]');
    else if (what === 'fwd') {
      const subj = el.querySelector('.ml-msg h2'), body = el.querySelector('.ml-msg .ml-body'), from = el.querySelector('.ml-from b');
      if (!subj) return;
      const S = subj.textContent, B = body ? body.textContent : '', F = from ? from.textContent : '';
      click('.ap-new');
      setTimeout(() => { const s = el.querySelector('.ml-compose input[aria-label="Subject"]'), t = el.querySelector('.ml-compose textarea'); if (s) s.value = 'Fwd: ' + S; if (t) t.value = `\n\nBegin forwarded message:\n\nFrom: ${F}\nSubject: ${S}\n\n${B}`; }, 30);
    }
  }
  const DeskEraApi = () => window.ErrorOS;
  // Browser: the round toolbar buttons
  function browserAct(w, what, u) {
    if (!w || w.app !== 'browser') { if (what === 'url') { const nw = DeskEraApi().Desk.open('browser'); if (nw) setTimeout(() => browserAct(nw, 'url', u), 60); } return; }
    const fr = w.el.querySelector('.browser iframe'), field = w.el.querySelector('.browser input.field');
    const win = fr && fr.contentWindow;
    try {
      if (what === 'back') win.history.back();
      else if (what === 'fwd') win.history.forward();
      else if (what === 'stop') win.stop();
      else if (what === 'reload') { if (fr.getAttribute('src')) fr.src = fr.getAttribute('src'); else win.location.reload(); }
      else if (what === 'home') { const b = w.el.querySelector('.browser .toolbar > .btn'); if (b) b.click(); }
      else if (what === 'url' && field) { field.value = u; field.form.requestSubmit(); }
    } catch (err) { /* another site's history is out of reach */ }
  }
  function newFolder(api) {
    const all = api.FS.all(); let n = 'untitled folder.txt', i = 2;
    while (all[n]) n = `untitled folder ${i++}.txt`;
    api.FS.save(n, 'text', ''); api.toast('Created ' + n.replace(/\.txt$/, ''));
  }

  /* ---------- About This Desk ---------- */
  let wantAbout = false;
  function openAbout(api) { wantAbout = true; api.Desk.open('about'); wantAbout = false; }
  function dressAbout(api, d) {
    const { h } = api;
    d.el.classList.add('m01-about');
    Object.assign(d.el.style, { width: '290px', height: '340px' });
    const lay = document.getElementById('windows');
    d.el.style.left = Math.max(10, (lay.clientWidth - 290) / 2) + 'px'; d.el.style.top = Math.max(10, lay.clientHeight * .18) + 'px';
    d.el.querySelector('.title').textContent = '';
    d.body.replaceChildren(h('div', { class: 'm01-aboutbox' },
      h('div', { class: 'm01-ab-mark' }),
      h('b', { class: 'm01-ab-name' }, 'ErrorOS'),
      h('span', { class: 'm01-ab-ver' }, 'Gel Edition'),
      h('button', { class: 'btn', type: 'button', onclick: () => api.toast('Your software is up to date') }, 'Software Update...'),
      h('dl', {}, h('dt', {}, 'Processor'), h('dd', {}, '800 MHz'), h('dt', {}, 'Memory'), h('dd', {}, '512 MB SDRAM'), h('dt', {}, 'Startup Disk'), h('dd', {}, 'Hard Disk')),
      h('button', { class: 'btn', type: 'button', onclick: () => api.Desk.open('about') }, 'More Info...'),
      h('small', {}, '© 2002 ErrorOS fans.', h('br'), 'Free and open for everyone.')));
  }

  /* ---------- the file browser: toolbar of big round icons, status bar, icon/list/column views ---------- */
  function setFxView(el, v) {
    el.dataset.m01view = v;
    el.querySelectorAll('.m01-seg button').forEach(b => b.classList.toggle('on', b.dataset.v === v));
  }
  function fxGo(w, where) {
    if (!w) return;
    const aside = w.el.querySelectorAll('.explorer aside button');
    const map = { home: 0, apps: 1, computer: 2, trash: 3 };
    if (where === 'back') { const up = w.el.querySelector('.fx-up'); if (up) up.click(); return; }
    if (aside[map[where]]) aside[map[where]].click();
  }
  function dressFiles(api, d) {
    const { h } = api;
    const el = d.el;
    const w = api.Desk.wins.get(d.id);
    const tbBtn = (cls, label, icon, act) => tbItem(api, cls, label, icon, act);
    const back = h('button', { class: 'm01-tbi m01-back m01-keep', type: 'button', title: 'Back', onclick: () => fxGo(w, 'back'), html: '<span class="m01-tbi-ic"><span class="m01-round"><i></i></span></span>' }, h('span', { class: 'm01-tbi-l' }, 'Back'));
    const seg = h('div', { class: 'm01-tbi m01-viewseg m01-keep' }, h('span', { class: 'm01-seg' },
      ...[['icon', 'Icon view'], ['list', 'List view'], ['col', 'Column view']].map(([v, t]) => h('button', { type: 'button', 'data-v': v, title: t, 'aria-label': t, onclick: () => setFxView(el, v) }, h('i', { class: 'm01-vg-' + v })))), h('span', { class: 'm01-tbi-l' }, 'View'));
    const tb = h('div', { class: 'm01-fxtb', role: 'toolbar' }, back, seg, h('span', { class: 'm01-tbsp' }),
      tbBtn('m01-comp', 'Computer', ART.computer(), () => fxGo(w, 'computer')),
      tbBtn('m01-home', 'Home', ART.home(), () => fxGo(w, 'home')),
      tbBtn('m01-fav', 'Favorites', ART.folder(), () => fxGo(w, 'home')),
      tbBtn('m01-apps', 'Applications', ART.apps(), () => fxGo(w, 'apps')));
    const status = h('div', { class: 'm01-fxstatus' }, '');
    el.insertBefore(tb, d.body); el.insertBefore(status, d.body);
    fitToolbar(api, tb);
    const main = d.body.querySelector('.fx-main'), files0 = d.body.querySelector('.files');
    if (main && files0) main.insertBefore(h('div', { class: 'm01-lhead', 'aria-hidden': 'true' }, h('span', { class: 'sorted' }, 'Name'), h('span', {}, 'Date Modified'), h('span', {}, 'Size'), h('span', {}, 'Kind')), files0);
    setFxView(el, d.app === 'files' ? 'col' : 'icon');
    const grid = d.body.querySelector('.files');
    const upd = () => {
      const n = grid ? grid.querySelectorAll('.file').length : 0;
      status.textContent = `${n} item${n === 1 ? '' : 's'}, 12.4 GB available`;
      swapIcons(api, d.body);
      listCols(api, grid);
    };
    upd();
    if (grid) new MutationObserver(upd).observe(grid, { childList: true });
    const aside = d.body.querySelector('.explorer aside');
    if (aside) new MutationObserver(() => swapIcons(api, d.body)).observe(aside, { childList: true });
  }
  // a toolbar item: big picture icon with its label underneath
  function tbItem(api, cls, label, icon, act) {
    return api.h('button', { class: 'm01-tbi ' + cls, type: 'button', title: label, onclick: act, html: `<span class="m01-tbi-ic">${icon}</span>` }, api.h('span', { class: 'm01-tbi-l' }, label));
  }
  // items that do not fit go behind a » chevron at the right end, as the real toolbar did
  function fitToolbar(api, tb) {
    const chev = api.h('button', { class: 'm01-chev', type: 'button', 'aria-label': 'More toolbar items', hidden: true, 'data-menu-host': '' }, '»');
    tb.append(chev);
    const fit = () => {
      if (!on() || !tb.isConnected) return;
      const items = [...tb.querySelectorAll('.m01-tbi:not(.m01-keep)')];
      items.forEach(i => { i.hidden = false; }); chev.hidden = true;
      if (tb.scrollWidth <= tb.clientWidth + 1) return;
      chev.hidden = false;
      for (let i = items.length - 1; i >= 0 && tb.scrollWidth > tb.clientWidth + 1; i--) items[i].hidden = true;
    };
    chev.onclick = () => {
      const r = chev.getBoundingClientRect();
      api.Menu.open([...tb.querySelectorAll('.m01-tbi[hidden]')].map(b => ({ label: b.textContent, icon: (b.querySelector('svg') || {}).outerHTML, act: () => b.click() })), r.left, r.bottom, { cls: 'mac-menu m01-menu ctx', from: chev });
    };
    if (window.ResizeObserver) new ResizeObserver(fit).observe(tb);
    requestAnimationFrame(fit);
  }
  // list view: Date Modified, Size and Kind columns on every row
  const KIND = { folder: 'Folder', doc: 'Document', pic: 'Picture', disk: 'Volume', computer: 'Folder', music: 'Folder', trash: 'Folder' };
  function listCols(api, grid) {
    if (!grid) return;
    const all = api.FS.all();
    const wt = grid.closest('.window') && grid.closest('.window').querySelector('.title');
    const inApps = !!wt && wt.textContent === 'Applications';
    grid.querySelectorAll('.file').forEach(f => {
      if (f.querySelector('.m01-col')) return;
      const name = f.title || f.textContent, k = f.dataset.m01k || '';
      const fs = all[name];
      const kind = fs ? (fs.type === 'image' ? 'Picture' : /\.txt$/i.test(name) ? 'Plain text document' : 'Document') : inApps ? 'Application' : KIND[k] || 'Application';
      const size = fs ? Math.max(4, Math.ceil(((fs.data || '').length || 1) / 1024 / 4) * 4) + ' KB' : '--';
      const date = fs ? 'Today' : kind === 'Application' ? 'Aug 23, 2002' : '--';
      f.append(...[date, size, kind].map(t => api.h('span', { class: 'm01-col' }, t)));
    });
  }
  // replace the shared flat icons inside file views with this era's artwork
  let iconKeys = null;
  function swapIcons(api, root) {
    if (!iconKeys) {
      iconKeys = new Map();
      const tmp = document.createElement('div');
      for (const k of Object.keys(api.ICON)) { tmp.innerHTML = api.ICON[k]; if (tmp.firstElementChild) iconKeys.set(tmp.firstElementChild.outerHTML, k); }
    }
    root.querySelectorAll('.file > svg, .fx-ic > svg').forEach(s => {
      if (s.dataset.m01) return;
      const k = iconKeys.get(s.outerHTML); if (!k) return;
      const map = { folder: 'folder', doc: 'doc', disk: 'disk', pic: 'pic', computer: 'computer', trash: 'trash', launch: 'apps', music: 'music' };
      const key = map[k] || APP_ART[k];
      if (!key || !ART[key]) return;
      const t = document.createElement('div'); t.innerHTML = ART[key]();
      const n = t.firstElementChild; n.dataset.m01 = '1';
      if (s.parentNode && s.parentNode.classList && s.parentNode.classList.contains('file')) s.parentNode.dataset.m01k = map[k] ? k : 'app';
      s.replaceWith(n);
    });
  }

  /* ---------- Mail: picture toolbar, a message table with column headers, the message below ---------- */
  function dressMail(api, d) {
    const { h } = api;
    const w = api.Desk.wins.get(d.id);
    const tb = h('div', { class: 'm01-fxtb m01-mailtb', role: 'toolbar' },
      tbItem(api, 'm01-keep', 'Delete', ART.trash(), () => mailAct(w, 'del')),
      tbItem(api, '', 'Reply', arrowArt('reply'), () => mailAct(w, 'reply')),
      tbItem(api, '', 'Reply All', arrowArt('all'), () => mailAct(w, 'reply')),
      tbItem(api, '', 'Forward', arrowArt('fwd'), () => mailAct(w, 'fwd')),
      tbItem(api, '', 'Compose', ART.notepad(), () => mailAct(w, 'compose')),
      tbItem(api, '', 'Mailbox', ART.folder(), () => d.el.classList.toggle('m01-nobox')),
      tbItem(api, '', 'Get Mail', ART.mail(), () => api.toast('No new mail')));
    d.el.insertBefore(tb, d.body);
    fitToolbar(api, tb);
    const side = d.body.querySelector('.ap-side'), list = d.body.querySelector('.ml-list');
    if (side && list) side.insertBefore(h('div', { class: 'm01-mlhead', 'aria-hidden': 'true' }, h('span', {}, 'From'), h('span', {}, 'Subject'), h('span', { class: 'sorted' }, 'Date Received')), list);
  }
  /* ---------- Browser: big round Back/Forward/Stop/Refresh/Home buttons, then the address bar ---------- */
  const START_CSS = 'body{font:12px/1.45 "Lucida Grande","Lucida Sans Unicode",Geneva,Verdana,sans-serif!important;background:#fff!important;color:#000!important;padding:16px 20px!important}h1{font:bold 18px "Lucida Grande",Geneva,Verdana,sans-serif!important;margin:0 0 8px!important}p{color:#000!important}a{display:list-item!important;margin:4px 0 4px 18px!important;padding:0!important;border-radius:0!important;background:none!important;color:#00e!important;text-decoration:underline!important}';
  function dressBrowser(api, d) {
    const { h } = api;
    const w = api.Desk.wins.get(d.id);
    const tb = h('div', { class: 'm01-fxtb m01-webtb', role: 'toolbar' },
      tbItem(api, 'm01-keep', 'Back', nav('back'), () => browserAct(w, 'back')),
      tbItem(api, 'm01-keep', 'Forward', nav('fwd'), () => browserAct(w, 'fwd')),
      tbItem(api, '', 'Stop', nav('stop'), () => browserAct(w, 'stop')),
      tbItem(api, '', 'Refresh', nav('reload'), () => browserAct(w, 'reload')),
      tbItem(api, '', 'Home', nav('home'), () => browserAct(w, 'home')));
    d.el.insertBefore(tb, d.body);
    fitToolbar(api, tb);
    const bar = d.body.querySelector('.browser .toolbar');
    if (bar) {
      const btns = bar.querySelectorAll(':scope > .btn');
      if (btns[1]) { btns[1].textContent = 'Open in New Window'; btns[1].classList.add('m01-newwin'); }
      bar.insertBefore(h('label', { class: 'm01-addr' }, 'Address'), bar.querySelector('form'));
    }
    const fr = d.body.querySelector('iframe');
    const restyle = () => { try { const doc = fr.contentDocument; if (doc && doc.head && fr.hasAttribute('srcdoc') && !doc.getElementById('m01css')) { const st = doc.createElement('style'); st.id = 'm01css'; st.textContent = START_CSS; doc.head.append(st); } } catch (err) { /* other sites are not ours to restyle */ } };
    if (fr) { fr.addEventListener('load', restyle); restyle(); }
  }

  /* ---------- the genie: minimise into a dock tile, restore out of it ---------- */
  function genieFrames(r, t, n = 18) {
    const W = r.width, H = r.height;
    const tx = t.left + t.width / 2 - r.left, tw = Math.max(8, t.width * .78);
    const ty = t.top - r.top, th = Math.max(8, t.height * .8);
    const sm = (a, b, x) => { const k = Math.min(1, Math.max(0, (x - a) / (b - a))); return k * k * (3 - 2 * k); };
    const ease = x => x < .5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2;
    const frames = [];
    for (let i = 0; i <= n; i++) {
      const p = i / n;
      const a = ease(Math.min(1, p / .42)); // the neck forms
      const b = ease(Math.max(0, (p - .22) / .78)); // the window slides into the tile
      const sy = 1 - b * (1 - th / H); // squash height into the tile
      const L = [], R = [];
      for (let j = 0; j <= 12; j++) {
        const v = j / 12;
        const k = Math.max(b, sm(0, 1, v) * a);
        L.push(`${((1 - k) * 0 + k * (tx - tw / 2)).toFixed(1)}px ${(v * 100).toFixed(1)}%`);
        R.push(`${((1 - k) * W + k * (tx + tw / 2)).toFixed(1)}px ${(v * 100).toFixed(1)}%`);
      }
      frames.push({
        offset: p,
        clipPath: `polygon(${[...L, ...R.reverse()].join(',')})`,
        transform: `translateY(${(b * ty).toFixed(1)}px) scaleY(${sy.toFixed(4)})`,
        opacity: p > .9 ? (1 - (p - .9) / .1 * .9).toFixed(3) : 1,
      });
    }
    return frames;
  }
  function miniTile(api, w) {
    const pins = document.getElementById('dock-pins');
    let t = pins.querySelector(`.m01-mini[data-wid="${w.id}"]`);
    if (t) return t;
    t = api.h('button', { class: 'pin m01-mini', type: 'button', 'data-wid': w.id, 'data-app': w.app, title: w.title.textContent, 'aria-label': 'Restore ' + w.title.textContent,
      html: `<span class="pin-ic"><span class="m01-thumb"></span><span class="m01-badge">${appArt(api, w.app)}</span></span><span class="pin-label"></span>` });
    // a live, scaled-down picture of the window itself
    const th = t.querySelector('.m01-thumb'), wr = w.el.getBoundingClientRect();
    const c = w.el.cloneNode(true);
    c.removeAttribute('id'); c.removeAttribute('hidden'); c.classList.remove('active', 'minimizing', 'restoring', 'm01-genie', 'dragging', 'geo', 'maximized', 'closing');
    c.querySelectorAll('[id]').forEach(n => n.removeAttribute('id'));
    c.querySelectorAll('iframe, video, canvas').forEach(n => n.replaceWith(Object.assign(document.createElement('div'), { className: 'm01-thumb-fill' })));
    c.setAttribute('aria-hidden', 'true'); c.inert = true;
    const W = Math.max(60, wr.width), H = Math.max(40, wr.height), k = Math.min(46 / W, 42 / H);
    c.style.cssText = `--tl:${((46 - W * k) / 2).toFixed(1)}px;--tt:${((42 - H * k) / 2).toFixed(1)}px;--tw:${W}px;--th:${H}px;--tk:${k.toFixed(4)}`;
    th.append(c);
    t.querySelector('.pin-label').textContent = w.title.textContent;
    t.addEventListener('click', e => { e.stopPropagation(); api.Desk.restore(w.id); });
    const trash = pins.querySelector('.trash-pin');
    pins.insertBefore(t, trash);
    return t;
  }
  function watchWindows(api) {
    const layer = document.getElementById('windows');
    const findWin = el => [...api.Desk.wins.values()].find(w => w.el === el);
    new MutationObserver(muts => {
      if (!on()) return;
      let removed = false;
      for (const m of muts) {
        if (m.type === 'childList') { if ([...m.removedNodes].some(n => n.classList && n.classList.contains('window'))) removed = true; continue; }
        const el = m.target;
        if (m.attributeName !== 'class' || !el.classList || !el.classList.contains('window')) continue;
        const was = m.oldValue || '';
        if (el.classList.contains('minimizing') && !/\bminimizing\b/.test(was) && !el.classList.contains('m01-genie')) {
          const w = findWin(el); if (!w) continue;
          const tile = miniTile(api, w);
          const r = el.getBoundingClientRect(), tr = tile.getBoundingClientRect();
          el.classList.add('m01-genie');
          if (el._m01a) el._m01a.cancel();
          const anim = el.animate(genieFrames(r, tr), { duration: 520, easing: 'linear', fill: 'forwards' });
          el._m01a = anim;
          anim.onfinish = () => { el.classList.remove('m01-genie'); anim.cancel(); };
        } else if (el.classList.contains('restoring') && !/\brestoring\b/.test(was)) {
          const w = findWin(el); if (!w) continue;
          const tile = document.querySelector(`.m01-mini[data-wid="${w.id}"]`);
          if (el._m01a) el._m01a.cancel();
          el.classList.remove('m01-genie');
          if (tile) {
            const r = el.getBoundingClientRect(), tr = tile.getBoundingClientRect();
            const fr = genieFrames(r, tr).reverse();
            el._m01a = el.animate(fr.map((f, i) => ({ ...f, offset: i / (fr.length - 1) })), { duration: 460, easing: 'linear' });
          }
        }
      }
      // tidy the dock: drop tiles of windows that are back or gone
      document.querySelectorAll('#dock-pins .m01-mini').forEach(t => {
        const w = api.Desk.wins.get(t.dataset.wid);
        if (!w || (!w.min && !w.el.classList.contains('m01-genie'))) t.remove();
      });
      void removed;
    }).observe(layer, { subtree: true, childList: true, attributes: true, attributeFilter: ['class', 'hidden'], attributeOldValue: true });
  }

  /* ---------- menu extras: wireless, volume, battery, clock ---------- */
  const EX = {
    batt: '<svg viewBox="0 0 26 14" aria-hidden="true"><rect x="1" y="2.5" width="21" height="9" rx="1.5" fill="none" stroke="#000" stroke-width="1.2"/><rect x="22.5" y="5" width="2" height="4" rx=".6" fill="#000"/><rect x="3" y="4.5" width="15" height="5" rx=".6" fill="#000"/></svg>',
    wifi: '<svg viewBox="0 0 18 14" aria-hidden="true"><path d="M9 13L.9 4.3a12 12 0 0 1 16.2 0z" fill="#000"/><path d="M9 13L3.3 6.8a8.5 8.5 0 0 1 11.4 0z" fill="#fff" opacity=".0"/><path d="M2.8 6.6a9.5 9.5 0 0 1 12.4 0M5 8.9a6.3 6.3 0 0 1 8 0" stroke="#fff" stroke-width=".9" fill="none" opacity=".75"/></svg>',
    vol: '<svg viewBox="0 0 18 14" aria-hidden="true"><path d="M1 5h3.5L9 1.2v11.6L4.5 9H1z" fill="#000"/><path d="M11.2 4.2a4 4 0 0 1 0 5.6M13.3 2.4a6.6 6.6 0 0 1 0 9.2" stroke="#000" stroke-width="1.3" fill="none" stroke-linecap="round"/></svg>',
  };
  function hostToggle(api, btn, open) {
    let was = false;
    btn.addEventListener('pointerdown', () => { was = btn.classList.contains('on-open') || btn.classList.contains('menu-open'); });
    btn.addEventListener('click', e => { e.stopPropagation(); if (was) { was = false; api.Menu.closeAll(); api.Desk.closeFlyouts(); return; } open(e); });
    btn.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(e); } });
  }
  function buildExtras(api) {
    const { h, Desk } = api;
    const st = document.getElementById('mb-status');
    const batt = st.querySelector('.mb-batt'), wifi = st.querySelector('.mb-wifi');
    if (!batt || !wifi || st.querySelector('.m01-vol')) return;
    batt.innerHTML = EX.batt; wifi.innerHTML = EX.wifi;
    const vol = h('span', { class: 'mb-ic m01-vol', role: 'button', tabindex: 0, 'aria-label': 'Volume', html: EX.vol });
    st.insertBefore(vol, st.firstChild);
    [batt, wifi, vol].forEach(b => { b.setAttribute('role', 'button'); b.tabIndex = 0; b.setAttribute('data-menu-host', ''); });
    const qsTile = k => document.querySelector(`#qs-panel .qs-tile[data-k="${k}"]`);
    hostToggle(api, wifi, () => {
      const r = wifi.getBoundingClientRect(); Desk.closeFlyouts();
      const onW = qsTile('wifi') && qsTile('wifi').classList.contains('on');
      api.Menu.open([{ label: onW ? 'Wireless: On' : 'Wireless: Off', disabled: true }, { label: onW ? 'Turn Wireless Off' : 'Turn Wireless On', act: () => qsTile('wifi') && qsTile('wifi').click() }, { sep: true },
        ...(onW ? [{ label: 'ErrorOS Home', check: true }, { label: 'Cafe Network' }, { label: 'Other...', disabled: true }, { sep: true }] : []),
        { label: 'Create Network...', disabled: true }, { label: 'Use Interference Robustness', disabled: true }, { sep: true }, { label: 'Open Network Preferences...', act: () => Desk.open('settings') }], r.left - 8, r.bottom, { from: wifi, cls: 'mac-menu m01-menu' });
    });
    hostToggle(api, batt, () => {
      const r = batt.getBoundingClientRect(); Desk.closeFlyouts();
      api.Menu.open([{ label: 'Battery: 86%', disabled: true }, { label: 'Power Source: Battery', disabled: true }, { sep: true }, { label: 'Show', sub: [{ label: 'Icon' }, { label: 'Time' }, { label: 'Percentage', check: true }] }, { sep: true }, { label: 'Open Energy Saver...', act: () => Desk.open('settings') }], r.left - 8, r.bottom, { from: batt, cls: 'mac-menu m01-menu' });
    });
    hostToggle(api, vol, e => { api.Menu.closeAll(); Desk.toggleFly('#qs-panel', vol); placePanels(); void e; });
    const clock = document.getElementById('mb-clock');
    const wd = () => { clock.dataset.wd = new Date().toLocaleDateString('en-US', { weekday: 'short' }); analogFace(); };
    wd(); clearInterval(window.__m01wd); window.__m01wd = setInterval(() => on() && wd(), 10000);
  }
  // "View as Analog": the menu-bar clock becomes a tiny analog face
  function analogFace() {
    const c = document.getElementById('mb-clock'); if (!c) return;
    if (!document.body.classList.contains('m01-analog')) { c.style.removeProperty('--m01an'); return; }
    const d = new Date(), m = d.getMinutes(), hh = (d.getHours() % 12) + m / 60;
    const hand = (deg, len, w) => { const a = (deg - 90) * Math.PI / 180; return `<path d='M8 8L${(8 + Math.cos(a) * len).toFixed(2)} ${(8 + Math.sin(a) * len).toFixed(2)}' stroke='%23000' stroke-width='${w}' stroke-linecap='round'/>`; };
    const svg = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16'><circle cx='8' cy='8' r='7' fill='%23fff' stroke='%23000' stroke-width='1.1'/>${hand(hh * 30, 3.6, 1.5)}${hand(m * 6, 5.4, 1)}</svg>`;
    c.style.setProperty('--m01an', `url("data:image/svg+xml,${svg.replace(/"/g, "'").replace(/</g, '%3C').replace(/>/g, '%3E')}")`);
    c.setAttribute('aria-label', d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }));
  }
  function placePanels() {
    const qs = document.getElementById('qs-panel'), vol = document.querySelector('.m01-vol');
    if (vol && qs) { const r = vol.getBoundingClientRect(); qs.style.right = Math.max(2, innerWidth - (r.left + r.width / 2) - 16) + 'px'; }
  }
  // the volume menu extra: a narrow dropdown holding only a vertical slider (as in 2002)
  function dressQS() {
    const p = document.getElementById('qs-panel');
    if (!p) return;
    p.classList.add('m01-volonly');
    p.setAttribute('aria-label', 'Volume');
    const r = p.querySelector('.qs-vol input'); if (r) r.setAttribute('aria-orientation', 'vertical');
  }
  function dressCal(api) {
    const p = document.getElementById('cal-panel');
    if (!p || p.querySelector('.m01-cal-sep')) return;
    const { h } = api;
    const card = p.querySelector('.cal-card'), link = p.querySelector('.cal-link');
    if (link) { link.textContent = 'Open Date & Time...'; card.insertBefore(h('div', { class: 'menu-sep m01-cal-sep' }), link); }
    const views = h('div', { class: 'm01-cal-views' }, h('button', { type: 'button', class: 'm01-mi' }, 'View as Analog'), h('button', { type: 'button', class: 'm01-mi on' }, 'View as Digital'));
    card.insertBefore(views, link ? link.previousSibling : null);
    card.insertBefore(h('div', { class: 'menu-sep' }), views);
    views.querySelectorAll('button').forEach(b => b.onclick = () => { views.querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b)); document.body.classList.toggle('m01-analog', b.textContent.includes('Analog')); analogFace(); api.Desk.closeFlyouts(); });
    p.setAttribute('aria-label', 'Date and time');
  }

  /* ---------- the dock ---------- */
  function dressDock(api) {
    document.querySelectorAll('#dock-pins .pin').forEach(p => {
      const ic = p.querySelector('.pin-ic');
      const a = p.dataset.app === 'trash' ? ART.trash() : appArt(api, p.dataset.app);
      if (ic && a && !ic.dataset.m01) { ic.innerHTML = a; ic.dataset.m01 = '1'; }
    });
    document.querySelectorAll('#icons .d-icon').forEach(d => {
      const ic = d.querySelector('.di-ic');
      const k = d.dataset.icon === 'disk' ? 'disk' : APP_ART[d.dataset.app];
      if (ic && k && ART[k]) ic.innerHTML = ART[k]();
    });
  }

  /* ---------- hooks ---------- */
  (window.DeskEraHooks = window.DeskEraHooks || {})[ERA] = {
    boot(api) {
      const t = document.querySelector('#boot .boot-text');
      if (t) t.textContent = 'Starting Up...';
    },
    desk(api) {
      const { h, Desk } = api;
      document.querySelectorAll('.m01-alert-wrap').forEach(n => n.remove());
      document.body.classList.remove('m01-mag', 'm01-dockhide', 'm01-analog');
      // menu bar: our own menus (rebuilt every time the era starts)
      buildMenus(api, true);
      buildExtras(api); dressQS(); dressCal(api); dressDock(api);
      requestAnimationFrame(placePanels);

      if (!window.__era_m2001) {
        window.__era_m2001 = true;
        // the menu bar follows the frontmost application (its name and its own menu titles)
        let mbT = 0;
        new MutationObserver(() => { if (on() && !mbT) mbT = requestAnimationFrame(() => { mbT = 0; buildMenus(api); }); })
          .observe(document.getElementById('mb-app'), { childList: true, characterData: true, subtree: true });
        // no focus left behind on the menu bar once a menu closes
        const unfocus = () => { const a = document.activeElement; if (on() && a && a.closest && a.closest('#menubar, #dock-pins')) a.blur(); };
        document.addEventListener('keydown', e => { if (e.key === 'Escape') setTimeout(unfocus, 0); });
        document.addEventListener('pointerdown', e => { if (!e.target.closest || !e.target.closest('#menubar')) setTimeout(unfocus, 0); });
        // logo and app menus: open ours instead of the shared ones
        const mine = e => on() && e.target.closest && e.target.closest('#mb-logo, #mb-app');
        document.addEventListener('click', e => {
          const b = mine(e); if (!b) return;
          e.stopPropagation(); e.preventDefault();
          if (b.classList.contains('menu-open')) { api.Menu.closeAll(); return; }
          Desk.closeFlyouts(); openMenu(api, b.id === 'mb-logo' ? 'logo' : 'app', b);
        }, true);
        document.addEventListener('pointerenter', e => {
          const t = e.target;
          if (!on() || !(t instanceof Element) || !(t.id === 'mb-logo' || t.id === 'mb-app')) return;
          e.stopPropagation();
          if (api.Menu.isOpen && !t.classList.contains('menu-open') && document.querySelector('#menubar .menu-open')) openMenu(api, t.id === 'mb-logo' ? 'logo' : 'app', t);
        }, true);
        // desktop contextual menu, the 2002 way
        document.addEventListener('contextmenu', e => {
          if (!on() || document.getElementById('desktop').hidden) return;
          if (e.target.closest('.window, .taskbar, .start-menu, .flyout, .menubar, .menu-list, input, textarea, .m01-alert-wrap')) return;
          e.preventDefault(); e.stopPropagation(); Desk.closeFlyouts();
          api.Menu.open([{ label: 'Help', act: () => Desk.open('about') }, { sep: true }, { label: 'New Folder', act: () => newFolder(api) }, { sep: true }, { label: 'Get Info', act: () => openAbout(api) }, { sep: true },
            { label: 'Change Desktop Background...', act: () => Desk.open('settings') }, { label: 'Show View Options', act: () => Desk.open('settings') }], e.clientX, e.clientY, { cls: 'mac-menu m01-menu ctx' });
        }, true);
        // dock: the contextual menu of an icon (window list, Keep In Dock, Show In Files, Quit), shown above it
        document.addEventListener('contextmenu', e => {
          const p = on() && e.target.closest && e.target.closest('#dock-pins .pin');
          if (!p) return;
          e.preventDefault(); e.stopPropagation(); Desk.closeFlyouts();
          const app = p.dataset.app;
          let items;
          if (p.classList.contains('m01-mini')) items = [{ label: 'Restore', act: () => Desk.restore(p.dataset.wid) }, { label: 'Close', act: () => closeWin(Desk.wins.get(p.dataset.wid)) }];
          else if (p.classList.contains('trash-pin') || app === 'trash') items = [{ label: 'Open', act: () => Desk.open('files', 'trash') }, { sep: true }, { label: 'Empty Trash', act: () => api.toast('The Trash is empty') }];
          else {
            const ws = [...Desk.wins.values()].filter(w => w.app === app), tw = topWin(api);
            const name = (api.APPS[app] || {}).name || app;
            items = [...ws.map(w => ({ label: w.title.textContent, check: tw && tw.id === w.id, act: () => (w.min ? Desk.restore(w.id) : Desk.focus(w.id)) })), ...(ws.length ? [{ sep: true }] : []),
              { label: 'Keep In Dock', check: true, act: () => api.toast(name + ' stays in the Dock') }, { label: 'Show In Files', act: () => Desk.open('files', 'apps') }, { sep: true },
              ws.length ? { label: 'Quit', act: () => ws.forEach(closeWin) } : { label: 'Open', act: () => Desk.open(app) }];
          }
          const r = p.getBoundingClientRect();
          const m = api.Menu.open(items, r.left + r.width / 2 - 20, r.top, { cls: 'mac-menu m01-menu ctx m01-dockmenu', from: p });
          if (m) { const mh = m.getBoundingClientRect(); m.style.left = Math.max(4, Math.min(innerWidth - mh.width - 4, r.left + r.width / 2 - mh.width / 2)) + 'px'; m.style.top = Math.max(4, r.top - mh.height - 8) + 'px'; }
        }, true);
        // dock: launch bounce, optional magnification
        document.addEventListener('click', e => {
          if (!on()) return;
          const p = e.target.closest && e.target.closest('#dock-pins .pin:not(.m01-mini):not(.trash-pin)');
          if (!p || p.classList.contains('running') || api.reduced()) return;
          p.classList.remove('m01-bounce'); void p.offsetWidth; p.classList.add('m01-bounce');
          setTimeout(() => p.classList.remove('m01-bounce'), 1300);
        }, true);
        const bar = document.getElementById('taskbar');
        bar.addEventListener('pointermove', e => {
          if (!on() || !document.body.classList.contains('m01-mag') || api.reduced() || e.pointerType !== 'mouse') return;
          bar.querySelectorAll('.pin').forEach(p => { const r = p.getBoundingClientRect(); const d = Math.abs(e.clientX - (r.left + r.width / 2)); p.style.setProperty('--mag', Math.max(1, 1.55 - d / 150).toFixed(3)); });
        });
        bar.addEventListener('pointerleave', () => { if (on()) bar.querySelectorAll('.pin').forEach(p => p.style.setProperty('--mag', 1)); });
        // windows: dress each one as it opens
        document.addEventListener('deskera:window', e => {
          if (!on()) return;
          const d = e.detail;
          try {
            const tt = d.el.querySelector('.title');
            if (tt) { const fixT = () => { if (!on()) return; const v = tt.textContent.replace(/ - [A-Za-z]+$/, ''); if (v !== tt.textContent) tt.textContent = v; }; fixT(); new MutationObserver(fixT).observe(tt, { childList: true, characterData: true, subtree: true }); }
            d.el.querySelector('.titlebar').append(h('button', { class: 'm01-pill', type: 'button', 'aria-label': 'Hide or show toolbar', onclick: () => d.el.classList.toggle('m01-notb') }));
            if (['files', 'computer', 'trash'].includes(d.app)) dressFiles(api, d);
            if (d.app === 'mail') dressMail(api, d);
            if (d.app === 'browser') dressBrowser(api, d);
            if (d.app === 'calc' && innerWidth > 700) Object.assign(d.el.style, { width: '200px', height: '262px' });
            if (d.app === 'about' && wantAbout) dressAbout(api, d);
            swapIcons(api, d.body);
          } catch (err) { console.warn('m2001 window', err); }
        });
        watchWindows(api);
        addEventListener('resize', () => on() && placePanels());
      }
    },
  };
})();
