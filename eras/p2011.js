/* ErrorOS era p2011 ("Robot · Neon 2011"): a 2011 phone with on-screen keys, black glass and electric
   blue accents (the Holo Dark look). Every icon and picture here is original artwork drawn for ErrorOS.
   Hooks are idempotent: Phone.build() rebuilds the whole screen on every start, and the document-level
   listeners are added once and always check that this era is still the one on screen. */
(() => {
  const ID = 'p2011';
  const BLUE = '#33b5e5';
  const active = () => document.querySelector('.phonestage.' + ID);
  const sv = (body, vb = '0 0 48 48') => `<svg viewBox="${vb}" aria-hidden="true" focusable="false">${body}</svg>`;
  const st = (body, w = 1.8) => sv(`<g fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round">${body}</g>`, '0 0 24 24');
  const stop = (o, c, a) => `<stop offset="${o}" stop-color="${c}"${a != null ? ` stop-opacity="${a}"` : ''}/>`;
  const lg = (id, s, x2 = 0, y2 = 1) => `<linearGradient id="${id}" x1="0" y1="0" x2="${x2}" y2="${y2}">${s.map(a => stop(...a)).join('')}</linearGradient>`;
  const rg = (id, s, cx = .4, cy = .35, r = .7) => `<radialGradient id="${id}" cx="${cx}" cy="${cy}" r="${r}">${s.map(a => stop(...a)).join('')}</radialGradient>`;

  /* One set of gradients for all icons (ids are page-wide, so they live once per screen) */
  const DEFS = `<svg class="p11-defs" width="0" height="0" aria-hidden="true" focusable="false" style="position:absolute;width:0;height:0;overflow:hidden"><defs>
    ${rg('p11-sh', [[0, '#000', .55], [1, '#000', 0]], .5, .5, .5)}
    ${lg('p11-hi', [[0, '#fff', .55], [1, '#fff', 0]])}
    ${lg('p11-cyan', [[0, '#9be7ff'], [.5, '#33b5e5'], [1, '#0a6f9e']])}
    ${lg('p11-grn', [[0, '#c5f07a'], [.5, '#86c440'], [1, '#4b8a16']])}
    ${lg('p11-paper', [[0, '#ffffff'], [1, '#d5dadf']])}
    ${lg('p11-red', [[0, '#ff8a80'], [.5, '#e53935'], [1, '#a31512']])}
    ${lg('p11-org', [[0, '#ffd180'], [.5, '#ff9800'], [1, '#c25e00']])}
    ${lg('p11-blu', [[0, '#82c8ff'], [.5, '#2a86e0'], [1, '#124f9c']])}
    ${lg('p11-dk', [[0, '#5d6268'], [.5, '#2c2f33'], [1, '#121315']])}
    ${lg('p11-steel', [[0, '#f4f6f8'], [.45, '#b3bac2'], [1, '#6c747d']])}
    ${lg('p11-yel', [[0, '#fff59d'], [1, '#f2c434']])}
    ${lg('p11-fold', [[0, '#7fc7ef'], [1, '#2b7fb8']])}
    ${lg('p11-sky', [[0, '#3d9be0'], [1, '#bfe6ff']])}
    ${rg('p11-globe', [[0, '#c9f1ff'], [.35, '#4cb8ee'], [.8, '#1565b0'], [1, '#0b3d75']], .36, .3, .8)}
    ${rg('p11-lens', [[0, '#9fe3ff'], [.35, '#1f74c4'], [1, '#03101f']], .38, .34, .72)}
    ${rg('p11-face', [[0, '#3a4048'], [.75, '#15181c'], [1, '#08090b']], .45, .38, .7)}
    ${rg('p11-sun', [[0, '#fff6b0'], [.6, '#ffc21a'], [1, '#f08a00']])}
    ${rg('p11-bomb', [[0, '#8f959c'], [.35, '#2a2d31'], [1, '#050505']], .34, .3, .78)}
  </defs></svg>`;
  const SH = (cx = 24, cy = 43.5, rx = 15, ry = 2.6) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="url(#p11-sh)"/>`;

  /* Launcher icons: full-colour objects seen slightly from above, lit from the top, with a contact shadow */
  const ART = {
    phone: sv(`${SH(24, 43.5, 15)}<path d="M13 5.5c2-1.1 4.2-.3 5.2 1.6l3 6c1 2 .2 4.2-1.8 5.3l-2.2 1.1c1.4 4.4 4.6 8 8.8 10.2l1.2-2.1c1.1-2 3.4-2.7 5.4-1.7l5.9 3.1c2 1 2.8 3.3 1.8 5.3l-2 3.8c-1.3 2.4-4.2 3.6-6.9 2.7C19.6 37.4 10.6 28.4 7 15.6c-.8-2.8.4-5.7 2.9-7z" transform="translate(.8 1.4)" fill="#2f5e0c"/><path d="M13 5.5c2-1.1 4.2-.3 5.2 1.6l3 6c1 2 .2 4.2-1.8 5.3l-2.2 1.1c1.4 4.4 4.6 8 8.8 10.2l1.2-2.1c1.1-2 3.4-2.7 5.4-1.7l5.9 3.1c2 1 2.8 3.3 1.8 5.3l-2 3.8c-1.3 2.4-4.2 3.6-6.9 2.7C19.6 37.4 10.6 28.4 7 15.6c-.8-2.8.4-5.7 2.9-7z" fill="url(#p11-grn)" stroke="#3e7a12" stroke-width=".6"/><path d="M10.4 9.2c1.4-.8 3-.5 3.8.6M9 15c2.6 9.4 9 16.6 17.6 20.6" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="1.3" stroke-linecap="round"/><g fill="none" stroke="${BLUE}" stroke-width="2.2" stroke-linecap="round"><path d="M29 4.5a14.5 14.5 0 0 1 14.5 14.5"/><path d="M29 10.5a8.5 8.5 0 0 1 8.5 8.5"/></g>`),
    messages: sv(`${SH()}<rect x="16" y="4" width="28" height="20" rx="5" fill="url(#p11-paper)" stroke="#8a949e" stroke-width=".6"/><path d="M35 23.6l6 6.4-.6-6.6" fill="#d5dadf" stroke="#8a949e" stroke-width=".6" stroke-linejoin="round"/><path d="M21 11h18M21 16h12" stroke="#a7b0b9" stroke-width="2" stroke-linecap="round"/><rect x="4" y="15.5" width="30" height="21" rx="5" fill="#3b6f0e" transform="translate(0 1.4)"/><rect x="4" y="15.5" width="30" height="21" rx="5" fill="url(#p11-grn)" stroke="#4d8a19" stroke-width=".6"/><path d="M10 35.6L7.6 42.5l9-6.9z" fill="#5c9a24" stroke="#4d8a19" stroke-width=".6" stroke-linejoin="round"/><path d="M10 22.6h18M10 27.6h13M10 32h8" stroke="#fff" stroke-width="2.2" stroke-linecap="round"/><path d="M8.5 16.4h21a3.8 3.8 0 0 1 3.6 3c-8 1.6-20.2 1.6-28.2 0a3.8 3.8 0 0 1 3.6-3z" fill="url(#p11-hi)" opacity=".7"/>`),
    mail: sv(`${SH()}<rect x="4" y="12.5" width="40" height="26" rx="2.5" fill="#5a6470" transform="translate(0 1.4)"/><rect x="4" y="12.5" width="40" height="26" rx="2.5" fill="url(#p11-paper)" stroke="#8a949e" stroke-width=".6"/><path d="M4.6 37.4L19 25.2M43.4 37.4L29 25.2" stroke="#b5bec7" stroke-width="1"/><path d="M5 13.4l19 14.4 19-14.4" fill="#eef1f4" stroke="#8a949e" stroke-width=".8" stroke-linejoin="round"/><circle cx="35" cy="32" r="7.4" fill="url(#p11-red)" stroke="#8d1210" stroke-width=".5"/><path d="M37.6 32.4a2.6 2.6 0 1 1-1-2.1v2.8c0 1 .8 1.5 1.6 1.2s1.2-1.6 1.2-2.8a4.7 4.7 0 1 0-2.1 4" fill="none" stroke="#fff" stroke-width="1.2" stroke-linecap="round"/>`),
    browser: sv(`${SH()}<circle cx="24" cy="23" r="17.5" fill="url(#p11-globe)" stroke="#0b3d75" stroke-width=".7"/><g fill="none" stroke="#e3f7ff" stroke-opacity=".75" stroke-width="1.2"><ellipse cx="24" cy="23" rx="7.5" ry="17.5"/><path d="M6.5 23h35M9 14h30M9 32h30M24 5.5v35"/></g><path d="M11 13a17 17 0 0 1 26 0c-7 3.5-19 3.5-26 0z" fill="url(#p11-hi)" opacity=".85"/>`),
    camera: sv(`${SH(24, 43, 18)}<rect x="9" y="8" width="12" height="6" rx="1.5" fill="url(#p11-dk)"/><rect x="3.5" y="12" width="41" height="27" rx="4" fill="#0a0b0d" transform="translate(0 1.4)"/><rect x="3.5" y="12" width="41" height="27" rx="4" fill="url(#p11-dk)" stroke="#060708" stroke-width=".6"/><rect x="35" y="15" width="6" height="3.6" rx="1" fill="#e9f6ff"/><circle cx="24" cy="25.5" r="11" fill="url(#p11-steel)" stroke="#3f454b" stroke-width=".5"/><circle cx="24" cy="25.5" r="8" fill="url(#p11-lens)"/><circle cx="24" cy="25.5" r="3.2" fill="#01060c"/><ellipse cx="21.2" cy="22.4" rx="2.8" ry="1.6" fill="#fff" opacity=".8"/><path d="M4.5 13.2h39v3c-12 2-27 2-39 0z" fill="url(#p11-hi)" opacity=".35"/>`),
    photos: sv(`${SH()}<g transform="rotate(-9 24 24)"><rect x="7" y="9" width="32" height="27" rx="1.5" fill="#e6e3dc" stroke="#99958c" stroke-width=".5"/></g><g transform="rotate(5 24 24)"><rect x="8" y="9.5" width="33" height="29" rx="1.5" fill="url(#p11-paper)" stroke="#8e8a82" stroke-width=".5"/><rect x="11" y="12.5" width="27" height="19" fill="url(#p11-sky)"/><circle cx="32" cy="17.5" r="2.8" fill="#ffe04a"/><path d="M11 31.5v-6c4-4 7.5-5 11-2s7 1 9.5-1 4.5-1 6.5 0v9z" fill="#4caf3a"/><path d="M11 31.5v-3c5-3 10-2 14 0s9 1 13-1v4z" fill="#2e7d1e"/></g>`),
    maps: sv(`${SH(24, 43, 18)}<rect x="5" y="7" width="38" height="34" rx="3" fill="#6b8a50" transform="translate(0 1.4)"/><rect x="5" y="7" width="38" height="34" rx="3" fill="#d9ebc6" stroke="#7c9c5c" stroke-width=".6"/><path d="M5 31c9-4 15 3 24-1s10-5 14-4.5V38a3 3 0 0 1-3 3H8a3 3 0 0 1-3-3z" fill="#8fcaf0"/><path d="M5 18.5l38 4" stroke="#fff" stroke-width="2.6"/><path d="M19 7l6 34" stroke="#f6c843" stroke-width="3"/><path d="M5 18.5l38 4M19 7l6 34" stroke="#b7a16a" stroke-width=".4" fill="none"/><circle cx="34" cy="15" r="8" fill="#000" opacity=".25" transform="translate(.6 1)"/><circle cx="34" cy="15" r="8" fill="url(#p11-paper)" stroke="#5c646c" stroke-width=".7"/><path d="M34 8.6l2.4 6.4h-4.8z" fill="#e53935"/><path d="M34 21.4l2.4-6.4h-4.8z" fill="#3a3f45"/><circle cx="34" cy="15" r="1.2" fill="#fff" stroke="#3a3f45" stroke-width=".5"/>`),
    music: sv(`${SH()}<path d="M9 27V24a15 15 0 0 1 30 0v3" fill="none" stroke="#3a3d42" stroke-width="3.6" stroke-linecap="round"/><path d="M9 27V24a15 15 0 0 1 30 0v3" fill="none" stroke="#6b7078" stroke-width="1.4" stroke-linecap="round" transform="translate(0 -.8)"/><rect x="5" y="24" width="10" height="16" rx="4" fill="url(#p11-org)" stroke="#9a4a00" stroke-width=".6"/><rect x="33" y="24" width="10" height="16" rx="4" fill="url(#p11-org)" stroke="#9a4a00" stroke-width=".6"/><path d="M6.5 26h7v2.5c-2.4.6-4.6.6-7 0zM34.5 26h7v2.5c-2.4.6-4.6.6-7 0z" fill="#fff" opacity=".45"/>`),
    calendar: sv(`${SH()}<rect x="6" y="7" width="36" height="34" rx="2.5" fill="#55606b" transform="translate(0 1.4)"/><rect x="6" y="7" width="36" height="34" rx="2.5" fill="url(#p11-paper)" stroke="#8a949e" stroke-width=".6"/><path d="M6 9.5A2.5 2.5 0 0 1 8.5 7h31A2.5 2.5 0 0 1 42 9.5V16H6z" fill="url(#p11-cyan)"/><g fill="#1b4f6a"><rect x="13" y="4.5" width="3" height="6" rx="1.5"/><rect x="32" y="4.5" width="3" height="6" rx="1.5"/></g><text class="p11-cal-n" x="24" y="35.5" font-family="Roboto,Arial,sans-serif" font-size="17" font-weight="700" text-anchor="middle" fill="#3a3f45">9</text>`),
    settings: sv(`${SH()}<g transform="translate(0 1.4)" fill="#3c4248"><path d="M27 4l1 4.6 3.6 1.5 4-2.5 4.8 4.8-2.5 4 1.5 3.6L44 21v6l-4.6 1-1.5 3.6 2.5 4-4.8 4.8-4-2.5-3.6 1.5L27 44h-6l-1-4.6-3.6-1.5-4 2.5-4.8-4.8 2.5-4-1.5-3.6L4 27v-6l4.6-1 1.5-3.6-2.5-4 4.8-4.8 4 2.5 3.6-1.5L21 4z"/></g><path d="M27 4l1 4.6 3.6 1.5 4-2.5 4.8 4.8-2.5 4 1.5 3.6L44 21v6l-4.6 1-1.5 3.6 2.5 4-4.8 4.8-4-2.5-3.6 1.5L27 44h-6l-1-4.6-3.6-1.5-4 2.5-4.8-4.8 2.5-4-1.5-3.6L4 27v-6l4.6-1 1.5-3.6-2.5-4 4.8-4.8 4 2.5 3.6-1.5L21 4z" fill="url(#p11-steel)" stroke="#545b62" stroke-width=".6"/><circle cx="24" cy="24" r="10" fill="url(#p11-dk)" stroke="#3b4147" stroke-width=".6"/><circle cx="24" cy="24" r="5" fill="${BLUE}" stroke="#0d6c91" stroke-width=".8"/><circle cx="22.6" cy="22.6" r="1.6" fill="#fff" opacity=".7"/>`),
    clock: sv(`${SH()}<circle cx="24" cy="23" r="18" fill="url(#p11-steel)" stroke="#4a5158" stroke-width=".6"/><circle cx="24" cy="23" r="15" fill="url(#p11-face)"/><g stroke="#cfd8de" stroke-width="1.6" stroke-linecap="round"><path d="M24 10.5v2.5M24 33v2.5M11.5 23h2.5M34 23h2.5"/></g><path d="M24 23V14.5" stroke="#fff" stroke-width="2.2" stroke-linecap="round"/><path d="M24 23l7 4" stroke="${BLUE}" stroke-width="2" stroke-linecap="round"/><circle cx="24" cy="23" r="1.8" fill="#fff"/><path d="M11 15a15 15 0 0 1 26 0c-7 3-19 3-26 0z" fill="url(#p11-hi)" opacity=".35"/>`),
    files: sv(`${SH()}<path d="M4 11a2.5 2.5 0 0 1 2.5-2.5h11l3.5 4h20.5A2.5 2.5 0 0 1 44 15v22a2.5 2.5 0 0 1-2.5 2.5h-35A2.5 2.5 0 0 1 4 37z" fill="#1c5c88"/><rect x="8" y="14" width="32" height="20" rx="1" fill="url(#p11-paper)"/><path d="M4 19a2.5 2.5 0 0 1 2.5-2.5h35A2.5 2.5 0 0 1 44 19v18a2.5 2.5 0 0 1-2.5 2.5h-35A2.5 2.5 0 0 1 4 37z" fill="url(#p11-fold)" stroke="#1b5f8f" stroke-width=".6"/><path d="M5 19.5a2 2 0 0 1 2-2h34a2 2 0 0 1 2 2v2c-12 2-26 2-38 0z" fill="url(#p11-hi)" opacity=".55"/>`),
    notepad: sv(`${SH()}<rect x="9" y="6" width="30" height="36" rx="2" fill="#a98b25" transform="translate(0 1.4)"/><rect x="9" y="6" width="30" height="36" rx="2" fill="url(#p11-yel)" stroke="#b69324" stroke-width=".6"/><path d="M14 17h20M14 22.5h20M14 28h20M14 33.5h13" stroke="#b4982f" stroke-width="1.4" stroke-linecap="round"/><rect x="9" y="6" width="30" height="6.5" rx="2" fill="#555b62"/><g fill="#c9ced3"><circle cx="15" cy="9.2" r="1.3"/><circle cx="21" cy="9.2" r="1.3"/><circle cx="27" cy="9.2" r="1.3"/><circle cx="33" cy="9.2" r="1.3"/></g>`),
    calc: sv(`${SH()}<rect x="9" y="4.5" width="30" height="38" rx="3" fill="#0d0e10" transform="translate(0 1.4)"/><rect x="9" y="4.5" width="30" height="38" rx="3" fill="url(#p11-dk)" stroke="#08090a" stroke-width=".6"/><rect x="12.5" y="8" width="23" height="8" rx="1" fill="#0c2633"/><text x="34" y="14.6" font-family="Roboto,Arial,sans-serif" font-size="6.6" text-anchor="end" fill="${BLUE}">42</text><g fill="#8b939b">${[0, 1, 2].map(r => [0, 1, 2].map(c => `<rect x="${12.5 + c * 6}" y="${19.5 + r * 6.6}" width="4.6" height="4.8" rx=".8"/>`).join('')).join('')}</g><rect x="30.5" y="19.5" width="5" height="18" rx=".8" fill="${BLUE}"/>`),
    paint: sv(`${SH()}<path d="M24 7C13.5 7 5.5 14 5.5 23.5S12.5 40 21.5 40c3 0 4-2 3-4s0-4 3-4h5c6 0 10.5-4 10.5-10C43 13.5 34.5 7 24 7z" fill="#c8a77a" transform="translate(0 1.4)"/><path d="M24 7C13.5 7 5.5 14 5.5 23.5S12.5 40 21.5 40c3 0 4-2 3-4s0-4 3-4h5c6 0 10.5-4 10.5-10C43 13.5 34.5 7 24 7z" fill="#f4e3c8" stroke="#b08e60" stroke-width=".6"/><circle cx="14" cy="21" r="3.2" fill="#e53935"/><circle cx="20" cy="13.5" r="3.2" fill="#fdd835"/><circle cx="29.5" cy="13.5" r="3.2" fill="#43a047"/><circle cx="35.5" cy="20.5" r="3.2" fill="${BLUE}"/><circle cx="14.5" cy="30" r="3.2" fill="#8e24aa"/>`),
    mines: sv(`${SH()}<path d="M24 6v4M24 38v4M6 24h4M38 24h4M11.3 11.3l2.8 2.8M33.9 33.9l2.8 2.8M36.7 11.3l-2.8 2.8M14.1 33.9l-2.8 2.8" stroke="#2a2d31" stroke-width="3.2" stroke-linecap="round"/><circle cx="24" cy="24" r="12.5" fill="url(#p11-bomb)"/><ellipse cx="20" cy="19.5" rx="3.6" ry="2.6" fill="#fff" opacity=".6"/>`),
    terminal: sv(`${SH()}<rect x="4" y="8" width="40" height="31" rx="3" fill="#000" transform="translate(0 1.4)"/><rect x="4" y="8" width="40" height="31" rx="3" fill="url(#p11-dk)" stroke="#000" stroke-width=".6"/><rect x="7" y="11" width="34" height="25" rx="1" fill="#05090b"/><path d="M11 17l5 4.5-5 4.5" stroke="#9fe870" stroke-width="2.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M19 27h10" stroke="#9fe870" stroke-width="2.2" stroke-linecap="round"/>`),
    about: sv(`${SH()}<circle cx="24" cy="23" r="18" fill="#0a5f82" transform="translate(0 1.2)"/><circle cx="24" cy="23" r="18" fill="url(#p11-cyan)" stroke="#0a6a92" stroke-width=".6"/><circle cx="24" cy="14.5" r="2.6" fill="#fff"/><rect x="21.6" y="19.5" width="4.8" height="14" rx="1.6" fill="#fff"/><path d="M11 14a16 16 0 0 1 26 0c-7 3-19 3-26 0z" fill="url(#p11-hi)" opacity=".6"/>`),
    weather: sv(`${SH()}<circle cx="19" cy="18" r="10" fill="url(#p11-sun)"/><path d="M14.5 37a6.5 6.5 0 0 1 .7-13 8.6 8.6 0 0 1 16.5 2.2A5.5 5.5 0 0 1 32.4 37z" fill="#9aa8b5" transform="translate(0 1.2)"/><path d="M14.5 37a6.5 6.5 0 0 1 .7-13 8.6 8.6 0 0 1 16.5 2.2A5.5 5.5 0 0 1 32.4 37z" fill="url(#p11-paper)" stroke="#9aa8b5" stroke-width=".6"/>`),
    computer: sv(`${SH()}<rect x="5" y="7" width="38" height="26" rx="2" fill="url(#p11-dk)" stroke="#08090a" stroke-width=".6"/><rect x="8" y="10" width="32" height="20" fill="#0b2c40"/><path d="M8 26c8-6 20-10 32-8v12H8z" fill="${BLUE}" opacity=".55"/><path d="M19 33h10l2 6H17z" fill="#6c747d"/><rect x="13" y="39" width="22" height="2.6" rx="1.3" fill="#3a3f45"/>`),
    trash: sv(`${SH()}<path d="M12 13h24l-2.2 27a2 2 0 0 1-2 1.8H16.2a2 2 0 0 1-2-1.8z" fill="url(#p11-steel)" stroke="#545b62" stroke-width=".6"/><rect x="9" y="9" width="30" height="5" rx="1.5" fill="#6c747d"/><rect x="20" y="6" width="8" height="4" rx="1" fill="#6c747d"/><path d="M19 18v19M24 18v19M29 18v19" stroke="#7d858d" stroke-width="1.4"/>`),
  };

  /* Status bar, system bar and shade glyphs */
  const SB = {
    sig: sv('<path d="M2 21L21 2v19z" fill="currentColor" opacity=".25"/><path d="M2 21h4.2v-4.3zM7.4 21h4.2v-9.6L7.4 15.6zM12.8 21H17V6.1l-4.2 4.2zM18.2 21H21V2l-2.8 2.8z" fill="currentColor"/>', '0 0 23 23'),
    wifi: sv('<path d="M12 21L1 8.4a16 16 0 0 1 22 0z" fill="currentColor" opacity=".25"/><path d="M12 21L3.6 11.4a12.4 12.4 0 0 1 16.8 0z" fill="currentColor"/>', '0 0 24 23'),
    batt: '<svg viewBox="0 0 12 22" aria-hidden="true" focusable="false"><rect x="4" y="1" width="4" height="2" fill="currentColor"/><rect x="1" y="3" width="10" height="18" fill="currentColor" opacity=".3"/><rect class="p11-blvl" x="1" y="5" width="10" height="16" fill="currentColor"/></svg>',
    mail: sv('<path d="M3 5h18v14H3z" fill="currentColor"/><path d="M3.6 5.6L12 12.4l8.4-6.8" fill="none" stroke="#000" stroke-width="1.6"/>', '0 0 24 24'),
    cal: sv('<path d="M4 5h16v15H4z" fill="currentColor"/><path d="M4 9h16" stroke="#000" stroke-width="1.4"/><path d="M8 3v4M16 3v4" stroke="currentColor" stroke-width="2"/><path d="M8 12h2v2H8zM11 12h2v2h-2zM14 12h2v2h-2zM8 15.5h2v2H8z" fill="#000"/>', '0 0 24 24'),
    alarm: st('<circle cx="12" cy="13" r="7"/><path d="M12 9.5V13l2.5 1.5M4.5 5.5l3-2.5M19.5 5.5l-3-2.5"/>', 1.8),
    // system bar keys, drawn the way the 2011 on-screen keys looked: thin, outlined and slightly glowing
    back: st('<path d="M9 5.5L5 9.5l4 4"/><path d="M5.5 9.5h9.5a5 5 0 0 1 0 10H9.5"/>', 1.7),
    home: st('<path d="M3.5 12L12 4.5l8.5 7.5"/><path d="M6 10v9.5h4.5v-5h3v5H18V10"/>', 1.7),
    recents: st('<path d="M8 7V4.5h12.5v10H18"/><rect x="3.5" y="8" width="13" height="11" rx=".5"/>', 1.7),
    sliders: st('<path d="M6 4v16M12 4v16M18 4v16"/><path d="M4 15h4M10 8h4M16 13h4" stroke-width="2.6"/>', 1.4),
    clear: st('<path d="M3.5 7h12M3.5 12h9M3.5 17h6"/><path d="M14.5 13.5l6 6M20.5 13.5l-6 6"/>', 1.7),
    lock: st('<rect x="6" y="11" width="12" height="9" rx="1.2"/><path d="M8.5 11V8a3.5 3.5 0 0 1 7 0v3"/>', 1.6),
    unlock: st('<rect x="6" y="11" width="12" height="9" rx="1.2"/><path d="M8.5 11V8a3.5 3.5 0 0 1 6.8-1.2"/>', 1.6),
    cam: st('<path d="M3.5 8.5h3.5l1.8-2.5h6.4l1.8 2.5h3.5v11h-17z"/><circle cx="12" cy="13.5" r="3.4"/>', 1.6),
    chev: st('<path d="M9 6l6 6-6 6"/>', 2),
    more: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><g fill="currentColor"><rect x="10.5" y="4" width="3" height="3"/><rect x="10.5" y="10.5" width="3" height="3"/><rect x="10.5" y="17" width="3" height="3"/></g></svg>',
    up: '<svg viewBox="0 0 10 24" aria-hidden="true" focusable="false"><path d="M7.5 7L3 12l4.5 5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="square"/></svg>',
    tabs: st('<rect x="4" y="8" width="12" height="12" rx="1"/><path d="M8 8V4.5h11.5V16H16"/>', 1.7),
    go: st('<path d="M5 12h13M13 6.5l5.5 5.5-5.5 5.5"/>', 2),
    mic: sv('<rect x="9" y="2.5" width="6" height="11.5" rx="3" fill="currentColor"/><path d="M5.8 10.8a6.2 6.2 0 0 0 12.4 0M12 17v4M8.5 21h7" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>', '0 0 24 24'),
  };
  /* "All apps": a white disc with a 3 × 3 grid of dark dots */
  const ALLAPPS = sv(`<circle cx="24" cy="24.8" r="19.5" fill="#000" opacity=".35"/><circle cx="24" cy="24" r="19" fill="url(#p11-paper)"/><circle cx="24" cy="24" r="18.4" fill="none" stroke="#fff" stroke-width="1"/><g fill="#4a4f55">${[0, 1, 2].map(r => [0, 1, 2].map(c => `<rect x="${15.5 + c * 7}" y="${15.5 + r * 7}" width="3.4" height="3.4" rx=".7"/>`).join('')).join('')}</g>`);

  /* Mines faces, drawn in the flat Holo line style */
  const faceSv = inner => `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><g fill="none" stroke="#e0e0e0" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/>${inner}</g></svg>`;
  const FACES = {
    '🙂': faceSv('<path d="M9 9.5v1M15 9.5v1"/><path d="M8 14.2c2.2 2.4 5.8 2.4 8 0"/>'),
    '😵': faceSv('<path d="M7.6 8.4l2.4 2.4M10 8.4l-2.4 2.4M14 8.4l2.4 2.4M16.4 8.4L14 10.8"/><path d="M8.5 16h7"/>'),
    '😎': faceSv('<path d="M6 9.6h12" /><path d="M6.8 9.6h4.2v1.6a1.8 1.8 0 0 1-1.8 1.8h-.6a1.8 1.8 0 0 1-1.8-1.8zM13 9.6h4.2v1.6a1.8 1.8 0 0 1-1.8 1.8h-.6a1.8 1.8 0 0 1-1.8-1.8z" fill="#e0e0e0"/><path d="M8.4 15.2c2 1.8 5.2 1.8 7.2 0"/>'),
  };

  /* small original pictures for the Widgets tab */
  const WIDGETS = [
    ['Analog clock', '2 × 2', sv(`<circle cx="24" cy="24" r="19" fill="none" stroke="#9aa3ab" stroke-width="1.4"/><g stroke="#cfd6dc" stroke-width="1.6" stroke-linecap="round"><path d="M24 8v3M24 37v3M8 24h3M37 24h3"/></g><path d="M24 24V13.5M24 24l7 4" stroke="#fff" stroke-width="2" stroke-linecap="round"/><circle cx="24" cy="24" r="1.6" fill="${BLUE}"/>`)],
    ['Bookmarks', '2 × 2', sv('<rect x="7" y="8" width="15" height="13" rx="1" fill="#2a2d31" stroke="#5c636a"/><rect x="26" y="8" width="15" height="13" rx="1" fill="#2a2d31" stroke="#5c636a"/><rect x="7" y="26" width="15" height="13" rx="1" fill="#2a2d31" stroke="#5c636a"/><rect x="26" y="26" width="15" height="13" rx="1" fill="#2a2d31" stroke="#5c636a"/><path d="M10 12h9M29 12h9M10 30h9M29 30h9" stroke="#33b5e5" stroke-width="2"/>')],
    ['Calendar', '3 × 3', sv('<rect x="6" y="6" width="36" height="36" rx="1" fill="#1d1f22" stroke="#4b5157"/><path d="M6 15h36" stroke="#33b5e5" stroke-width="2"/><path d="M10 21h20M10 26h26M10 31h16M10 36h22" stroke="#9aa3ab" stroke-width="1.6"/>')],
    ['Contact', '1 × 1', sv('<rect x="10" y="8" width="28" height="32" rx="1" fill="#4a5158"/><circle cx="24" cy="20" r="6" fill="#c7ccd1"/><path d="M13 36c1.5-6 5.5-9 11-9s9.5 3 11 9z" fill="#c7ccd1"/><rect x="10" y="36" width="28" height="4" fill="#33b5e5"/>')],
    ['Music', '4 × 1', sv('<rect x="3" y="15" width="42" height="18" rx="1" fill="#1d1f22" stroke="#4b5157"/><rect x="5.5" y="17.5" width="13" height="13" fill="#ff9800"/><path d="M25 20v8l6-4z" fill="#fff"/><path d="M35 20v8M39 20v8" stroke="#fff" stroke-width="2"/>')],
    ['Power control', '4 × 1', sv('<rect x="3" y="15" width="42" height="18" rx="1" fill="#1d1f22" stroke="#4b5157"/><path d="M11.4 21.5a4 4 0 1 0 5.2 0M14 19.5v4" stroke="#33b5e5" stroke-width="1.6" fill="none" stroke-linecap="round"/><path d="M20 18v12M28 18v12M36 18v12" stroke="#4b5157"/><circle cx="24" cy="24" r="2" fill="#9aa3ab"/><circle cx="32" cy="24" r="2" fill="#9aa3ab"/><circle cx="40" cy="24" r="2" fill="#9aa3ab"/>')],
  ];

  const NAMES = { browser: 'Browser', photos: 'Gallery', messages: 'Messaging', mail: 'Email', files: 'Files', calc: 'Calculator', music: 'Music' };
  const nameOf = (api, id) => NAMES[id] || (api.APPS[id] ? api.APPS[id].name : id);
  const fmt12 = d => `${d.getHours() % 12 || 12}:${String(d.getMinutes()).padStart(2, '0')}`;

  let S = null; // { api, stage, screen }
  const VIEWS = {}; // the last view of each app, for the recents thumbnails
  let menuWasOpen = false;

  function dressIcon(b, api) {
    if (!b || b.dataset.p11) return;
    const id = b.dataset.app;
    const art = b.querySelector('.ic .art');
    if (art && ART[id]) art.innerHTML = ART[id];
    const l = b.querySelector('.lbl');
    if (l && NAMES[id]) l.textContent = NAMES[id];
    if (NAMES[id]) b.setAttribute('aria-label', NAMES[id]);
    b.dataset.p11 = '1';
    void api;
  }

  /* ---------- the phone hook ---------- */
  function phone(api) {
    const { h, $, $$ } = api;
    const stage = $('#phonestage');
    if (!stage || !stage.classList.contains(ID)) return;
    const screen = $('.screen', stage);
    if (!screen || screen.querySelector('.p11-defs')) return;
    screen.insertAdjacentHTML('afterbegin', DEFS);
    S = { api, stage, screen };
    screen.addEventListener('scroll', () => { if (screen.scrollTop || screen.scrollLeft) { screen.scrollTop = 0; screen.scrollLeft = 0; } }, { passive: true });

    /* status bar: white notification icons at the left; blue signal, wifi and clock and the battery at the right */
    const status = $('.p-status', screen);
    const nic = $('.p-notif-ic', status);
    if (nic) nic.innerHTML = `<span class="p11-ni">${SB.mail}</span><span class="p11-ni">${SB.cal}</span>`;
    const sig = $('.p-sig', status), wifi = $('.p-wifi', status), batt = $('.batt', status);
    if (sig) sig.innerHTML = SB.sig;
    if (wifi) wifi.innerHTML = SB.wifi;
    if (batt) batt.insertAdjacentHTML('afterend', `<span class="p11-batt">${SB.batt}</span>`);
    $('.p-ic', status).append(h('span', { class: 'p11-time', 'data-p11-clock': 'short' }));

    /* system bar keys */
    const nav = $('.p-nav', screen);
    const keys = $$('button', nav);
    [SB.back, SB.home, SB.recents].forEach((ic, i) => { if (keys[i]) keys[i].innerHTML = ic; });
    // Back with a popup menu open only closes the menu (the press itself already closed it)
    if (keys[0]) keys[0].addEventListener('click', e => { if (menuWasOpen) { menuWasOpen = false; e.stopImmediatePropagation(); e.preventDefault(); } }, true);

    /* lock screen: right-aligned clock, date, next alarm; the ring with unlock at the right and camera at the left */
    const lock = $('.p-lock', screen);
    const clock = h('div', { class: 'p11-lk-clock', 'aria-hidden': 'true' }, h('span', { class: 'p11-lk-h' }), h('span', { class: 'p11-lk-m' }), h('span', { class: 'p11-lk-ap' }));
    $('.p-lock-time', lock).before(clock);
    $('.p-lock-date', lock).after(h('div', { class: 'p11-lk-alarm', html: `${SB.alarm}<span>${new Date(Date.now() + (new Date().getHours() < 7 ? 0 : 864e5)).toLocaleDateString('en-US', { weekday: 'short' })} 7:00 AM</span>` }));
    const ring = $('.ring-unlock', lock);
    if (ring) dressRing(api, ring);
    lock.append(h('div', { class: 'p11-lk-carrier' }, 'ErrorOS'));

    /* home: the search bar, a 4 × 4 workspace, the page track and a five-slot hotseat */
    const home = $('.p-home', screen);
    const search = $('.p-search', home);
    search.innerHTML = `<span class="ps-txt">Search</span><span class="p11-sep"></span><span class="ps-mic">${SB.mic}</span>`;
    search.setAttribute('aria-label', 'Search');
    const mic = $('.ps-mic', search);
    mic.setAttribute('role', 'button'); mic.setAttribute('aria-label', 'Speak now');
    mic.addEventListener('click', e => { e.stopPropagation(); api.toast('Speak now'); });
    const dots = $('.p-dots', home);
    const track = h('div', { class: 'p11-track', 'aria-hidden': 'true', style: '--n:5;--pg:2' }, h('i'));
    if (dots) dots.replaceWith(track); else $('.p-dock', home).before(track);
    /* five home screens; the icons live on the middle one, where the phone starts */
    const pages = $('.p-pages', home);
    const blank = () => h('div', { class: 'p-grid p11-blank' });
    pages.prepend(blank(), blank()); pages.append(blank(), blank());
    const tm = trackMover(track);
    let cur = 2;
    const toPage = (i, smooth) => { const w = pages.clientWidth; if (w) pages.scrollTo({ left: i * w, behavior: smooth && !api.reduced() ? 'smooth' : 'auto' }); };
    pager(pages, f => { cur = Math.round(f); tm.move(f); });
    new ResizeObserver(() => toPage(cur, false)).observe(pages);
    requestAnimationFrame(() => toPage(2, false));
    // Home while already home glides back to the middle screen
    const homeKey = keys[1];
    if (homeKey) homeKey.addEventListener('click', () => {
      const wasHome = !screen.querySelector('.p-appview:not(.closing)') && !screen.querySelector('.p-recents') && !$('.p-drawer.open', screen) && !stage.classList.contains('on-lock');
      if (wasHome) setTimeout(() => toPage(2, true), 0);
    }, true);
    new MutationObserver(() => { if (stage.classList.contains('on-home')) tm.flash(); }).observe(stage, { attributes: true, attributeFilter: ['class'] });
    longPress(api, home, screen);
    const drBtn = $('.p-drawer-btn', home);
    if (drBtn) { $('.ic', drBtn).innerHTML = ALLAPPS; }
    /* the shared list puts Email on the workspace and in the hotseat; a real home screen holds it once */
    const dupe = $('.p-pages .p-app-ic[data-app="mail"]', home);
    if (dupe && $('.p-dock .p-app-ic[data-app="mail"]', home) && !$('.p-app-ic[data-app="files"]', home) && api.APPS.files) {
      const fb = h('button', { class: 'p-app-ic', type: 'button', 'data-app': 'files', 'aria-label': 'Files', style: dupe.getAttribute('style') },
        h('span', { class: 'ic', html: `<i class="art">${ART.files}</i>` }), h('span', { class: 'lbl' }, nameOf(api, 'files')));
      fb.style.setProperty('--c', api.APPS.files.c);
      fb.onclick = () => api.Phone.open('files', null, fb);
      dupe.replaceWith(fb);
    }
    $$('.p-app-ic[data-app]', home).forEach(b => dressIcon(b, api));

    /* app drawer: APPS / WIDGETS tabs underlined in blue, a 4-column black grid */
    const drawer = $('.p-drawer', screen);
    if (drawer) dressDrawer(api, drawer);

    /* notification shade */
    dressShade(api, $('.p-shade', screen));
    shadePull(api, screen, $('.p-shade', screen));

    /* overlays added later: recents and apps */
    new MutationObserver(muts => {
      for (const m of muts) m.addedNodes.forEach(node => {
        if (node.nodeType !== 1) return;
        if (node.classList.contains('p-recents')) dressRecents(api, node);
      });
    }).observe(screen, { childList: true });

    paint();
  }

  /* ---------- the unlock ring ---------- */
  function dressRing(api, ring) {
    const { h, $ } = api;
    const knob = $('.ring-knob', ring);
    knob.innerHTML = SB.lock;
    const right = $('.ring-target', ring);
    right.innerHTML = SB.unlock; right.classList.add('p11-tgt', 'p11-tgt-r');
    const left = h('span', { class: 'ring-target p11-tgt p11-tgt-l', html: SB.cam });
    const chev = side => h('span', { class: 'p11-chev p11-chev-' + side, 'aria-hidden': 'true', html: SB.chev + SB.chev + SB.chev });
    ring.append(left, chev('r'), chev('l'));
    // the shared code leaves the handle where it was dropped; put it back in the middle whenever the lock returns
    const lock = ring.closest('.p-lock');
    if (lock) new MutationObserver(() => { if (!lock.classList.contains('gone')) { knob.style.transform = ''; ring.classList.remove('drag', 'hot', 'p11-hot-r', 'p11-hot-l'); } }).observe(lock, { attributes: true, attributeFilter: ['class'] });
    let x0 = 0, y0 = 0, passing = false;
    const R = () => ring.clientWidth / 2;
    const dir = (dx, dy) => Math.hypot(dx, dy) < R() * .72 ? '' : Math.abs(dy) > Math.abs(dx) * .9 ? 'v' : dx > 0 ? 'r' : 'l';
    knob.addEventListener('pointerdown', e => { x0 = e.clientX; y0 = e.clientY; ring.classList.remove('p11-hot-r', 'p11-hot-l'); });
    knob.addEventListener('pointermove', e => {
      if (!ring.classList.contains('drag')) return;
      const d = dir(e.clientX - x0, e.clientY - y0);
      ring.classList.toggle('p11-hot-r', d === 'r'); ring.classList.toggle('p11-hot-l', d === 'l');
    });
    // Only the two targets do something. A drag up or down springs back like the real ring.
    ring.addEventListener('pointerup', e => {
      if (passing || !ring.classList.contains('drag')) return;
      ring.classList.remove('p11-hot-r', 'p11-hot-l');
      const dx = e.clientX - x0, dy = e.clientY - y0, far = Math.hypot(dx, dy) > R() * .9, d = dir(dx, dy);
      if (far && d === 'l') { setTimeout(() => { if (active()) api.Phone.open('camera'); }, 60); return; }
      if (far && d === 'r') return;
      if (far) {
        e.stopPropagation();
        passing = true;
        knob.dispatchEvent(new PointerEvent('pointerup', { clientX: x0, clientY: y0, pointerId: e.pointerId, bubbles: true }));
        passing = false;
      }
    }, true);
  }

  /* ---------- drawer ---------- */
  function dressDrawer(api, drawer) {
    const { h, $, $$ } = api;
    const tabs = $('.dr-tabs', drawer);
    const grid = $('.dr-grid', drawer);
    const wgrid = h('div', { class: 'p11-wgrid', role: 'list' }, WIDGETS.map(([n, sz, pic]) =>
      h('button', { class: 'p11-widget', type: 'button', role: 'listitem', onclick: () => api.toast('Touch & hold to pick up a widget.') },
        h('span', { class: 'p11-wpic', html: pic }), h('b', {}, n), h('small', {}, sz))));
    grid.after(wgrid);
    const tA = h('button', { class: 'p11-tab on', type: 'button', role: 'tab', 'aria-selected': 'true' }, 'APPS');
    const tW = h('button', { class: 'p11-tab', type: 'button', role: 'tab', 'aria-selected': 'false' }, 'WIDGETS');
    const pick = w => {
      drawer.classList.toggle('p11-wtab', w);
      tA.classList.toggle('on', !w); tW.classList.toggle('on', w);
      tA.setAttribute('aria-selected', String(!w)); tW.setAttribute('aria-selected', String(w));
    };
    tA.onclick = () => pick(false); tW.onclick = () => pick(true);
    tabs.setAttribute('role', 'tablist');
    tabs.replaceChildren(tA, tW);
    // 4 × 5 pages that slide sideways, with the blue scrubber under them
    const track = h('div', { class: 'p11-track p11-dtrack', 'aria-hidden': 'true', style: '--pg:0' }, h('i'));
    grid.after(track);
    const tm = trackMover(track);
    const dress = () => {
      const kids = $$('.p-app-ic', grid);
      kids.forEach(b => dressIcon(b, api));
      const sorted = kids.slice().sort((a, b) => $('.lbl', a).textContent.localeCompare($('.lbl', b).textContent));
      const pgs = [];
      for (let i = 0; i < sorted.length; i += 20) pgs.push(h('div', { class: 'p11-dpage' }, sorted.slice(i, i + 20)));
      grid.replaceChildren(...pgs);
      track.style.setProperty('--n', Math.max(1, pgs.length));
    };
    dress();
    pager(grid, f => tm.move(f));
    new MutationObserver(() => { if (grid.querySelector('.p-app-ic:not([data-p11])')) dress(); }).observe(grid, { childList: true });
    // every time the drawer opens it shows the Apps tab first
    new MutationObserver(() => {
      if (!drawer.classList.contains('open')) { pick(false); grid.scrollLeft = 0; } else tm.flash();
    }).observe(drawer, { attributes: true, attributeFilter: ['class'] });
  }

  /* ---------- notification shade ---------- */
  function dressShade(api, shade) {
    if (!shade) return;
    const { h, $, $$ } = api;
    const head = $('.qs-head', shade);
    const gear = $('.qs-gear', head);
    gear.innerHTML = SB.sliders;
    const clear = h('button', { class: 'p11-clear', type: 'button', 'aria-label': 'Clear all notifications', html: SB.clear });
    head.prepend(h('div', { class: 'p11-sh-when' }, h('span', { class: 'p11-sh-time', 'data-p11-clock': 'short' }), h('span', { class: 'p11-sh-date' }, h('span', { class: 'p11-sh-day' }), h('span', { class: 'p11-sh-full' }))));
    head.append(h('span', { class: 'p11-vsep', 'aria-hidden': 'true' }), clear);
    const list = $('.p-notifs', shade);
    const baseClear = $('.pn-clear', list);
    const now = fmt12(new Date());
    $$('.p-notif', list).forEach((n, i) => {
      const app = (api.NOTIFS[i] || {}).app;
      const ic = $('.pn-ic', n);
      if (ic && ART[app]) ic.innerHTML = ART[app];
      const w = $('.pn-when', n); if (w) w.textContent = now;
      swipeAway(n, () => { n.remove(); sync(); });
    });
    const sync = () => shade.classList.toggle('p11-empty', !list.querySelector('.p-notif'));
    clear.onclick = () => {
      const rows = $$('.p-notif', list);
      if (!rows.length) return;
      rows.forEach((r, i) => { r.style.transitionDelay = (i * 60) + 'ms'; r.classList.add('p11-out'); });
      setTimeout(() => { if (baseClear) baseClear.click(); sync(); }, rows.length * 60 + 260);
    };
    const grip = $('.shade-handle', shade);
    if (grip) { grip.setAttribute('role', 'button'); grip.setAttribute('aria-label', 'Close notifications'); grip.tabIndex = 0; grip.onclick = () => api.Phone.toggleShade(false); }
    sync();
  }
  /* a notification follows the finger sideways and is dismissed past a third of the width */
  function swipeAway(n, done) {
    let x0 = null, dx = 0, moved = false;
    n.addEventListener('pointerdown', e => { x0 = e.clientX; dx = 0; moved = false; n.style.transition = 'none'; });
    n.addEventListener('pointermove', e => {
      if (x0 == null) return;
      dx = e.clientX - x0;
      if (Math.abs(dx) > 8 && !moved) { moved = true; try { n.setPointerCapture(e.pointerId); } catch (err) { void err; } }
      if (moved) { n.style.transform = `translateX(${dx}px)`; n.style.opacity = String(Math.max(0, 1 - Math.abs(dx) / n.offsetWidth)); }
    });
    const end = () => {
      if (x0 == null) return;
      x0 = null; n.style.transition = '';
      if (moved && Math.abs(dx) > n.offsetWidth / 3) {
        n.style.transform = `translateX(${dx > 0 ? 110 : -110}%)`; n.style.opacity = '0';
        setTimeout(() => { n.style.height = n.offsetHeight + 'px'; requestAnimationFrame(() => { n.classList.add('p11-gone'); setTimeout(done, 220); }); }, 180);
      } else { n.style.transform = ''; n.style.opacity = ''; }
    };
    n.addEventListener('pointerup', end); n.addEventListener('pointercancel', end);
    n.addEventListener('click', e => { if (moved) { e.stopImmediatePropagation(); e.preventDefault(); moved = false; } }, true);
  }

  /* ---------- recent apps: a column of thumbnails stacked from the bottom; swipe sideways to remove ---------- */
  function thumb(api, id) {
    const rows = id === 'settings' ? 7 : 5;
    let body = '';
    for (let i = 0; i < rows; i++) body += `<i style="width:${55 + ((i * 37) % 40)}%"></i>`;
    return `<span class="p11-th-bar">${ART[id] || ''}<b>${nameOf(api, id)}</b></span><span class="p11-th-body p11-th-${id}">${body}</span>`;
  }
  /* a picture of the app as it was left: a scaled, inert copy of its last screen */
  function liveThumb(box, id) {
    const v = VIEWS[id];
    if (!box || !v || !S) return;
    const W = S.screen.clientWidth, H = S.screen.clientHeight, k = box.clientWidth / (W || 1);
    if (!W || !k) return;
    const cl = v.cloneNode(true);
    cl.classList.remove('opening', 'closing');
    cl.classList.add('p11-thclone');
    cl.removeAttribute('role'); cl.removeAttribute('aria-label'); cl.setAttribute('aria-hidden', 'true'); cl.inert = true;
    cl.querySelectorAll('[id]').forEach(n => n.removeAttribute('id'));
    cl.querySelectorAll('iframe, video, canvas, audio').forEach(n => { const d = document.createElement('div'); d.className = 'p11-th-media'; d.style.cssText = n.getAttribute('style') || ''; n.replaceWith(d); });
    Object.assign(cl.style, { position: 'absolute', inset: 'auto', left: '0', top: (-24 * k) + 'px', width: W + 'px', height: H + 'px', transform: `scale(${k})`, transformOrigin: '0 0', animation: 'none', pointerEvents: 'none' });
    box.replaceChildren(cl);
    box.classList.add('p11-live');
  }
  function dressRecents(api, rec) {
    const { $, $$ } = api;
    const byName = {};
    Object.keys(api.APPS).forEach(id => { byName[api.APPS[id].name] = id; });
    $$('.rcard', rec).forEach(c => {
      const nm = $('header span', c), id = nm && byName[nm.textContent];
      if (!id) return;
      c.dataset.app = id;
      c.setAttribute('aria-label', nameOf(api, id));
      c.innerHTML = `<span class="p11-rc-lbl">${nameOf(api, id)}</span><span class="p11-rc-tw"><span class="p11-rc-th">${thumb(api, id)}</span><span class="p11-rc-ic">${ART[id] || ''}</span></span>`;
      liveThumb(c.querySelector('.p11-rc-th'), id);
    });
    const empty = $('.empty', rec);
    if (empty) empty.textContent = 'No recent applications.';
    let card = null, x0 = 0, y0 = 0, dx = 0, passing = false, moved = false;
    const block = e => { if (passing) return null; const c = e.target.closest && e.target.closest('.rcard'); if (c) e.stopPropagation(); return c; };
    rec.addEventListener('pointerdown', e => {
      const c = block(e); if (!c) return;
      card = c; x0 = e.clientX; y0 = e.clientY; dx = 0; moved = false; c.style.transition = 'none';
    }, true);
    rec.addEventListener('pointermove', e => {
      const c = block(e) || (card && !passing ? card : null); if (!c || c !== card) return;
      e.stopPropagation();
      dx = e.clientX - x0;
      if (!moved && Math.abs(dx) > 10 && Math.abs(dx) > Math.abs(e.clientY - y0)) { moved = true; try { c.setPointerCapture(e.pointerId); } catch (err) { void err; } }
      if (moved) { c.style.transform = `translateX(${dx}px)`; c.style.opacity = String(Math.max(.05, 1 - Math.abs(dx) / c.offsetWidth)); }
    }, true);
    const up = e => {
      const c = block(e) || (card && !passing ? card : null); if (!c || c !== card) return;
      e.stopPropagation();
      card = null; c.style.transition = '';
      if (moved && Math.abs(dx) > c.offsetWidth * .3) {
        // hand the removal to the shared code, then fly sideways
        passing = true;
        c.dispatchEvent(new PointerEvent('pointerdown', { clientX: x0, clientY: 400, bubbles: true }));
        c.dispatchEvent(new PointerEvent('pointerup', { clientX: x0, clientY: 100, bubbles: true }));
        passing = false;
        c.style.transform = `translateX(${dx > 0 ? 120 : -120}%)`; c.style.opacity = '0';
      } else if (!moved && e.type === 'pointerup') {
        c.style.transform = ''; c.style.opacity = '';
        if (c.dataset.app) api.Phone.open(c.dataset.app);
      } else { c.style.transform = ''; c.style.opacity = ''; }
    };
    rec.addEventListener('pointerup', up, true);
    rec.addEventListener('pointercancel', up, true);
    // scrolled to the bottom: the newest app is nearest the keys
    requestAnimationFrame(() => { rec.scrollTop = rec.scrollHeight; });
  }

  /* ---------- horizontal paging with a mouse (touch screens scroll natively, with snap points) ---------- */
  function pager(el, onMove) {
    let x0 = 0, y0 = 0, sl0 = 0, pid = null, drag = false, moved = false, t = 0;
    const W = () => el.clientWidth || 1;
    el.addEventListener('pointerdown', e => {
      if (e.pointerType === 'touch' || e.button !== 0 || el._go) return; // home pages: the shared Phone engine drags them
      x0 = e.clientX; y0 = e.clientY; sl0 = el.scrollLeft; pid = e.pointerId; drag = false; moved = false;
    });
    el.addEventListener('pointermove', e => {
      if (pid !== e.pointerId) return;
      const dx = e.clientX - x0, dy = e.clientY - y0;
      if (!drag) {
        if (Math.abs(dx) < 10 || Math.abs(dx) < Math.abs(dy)) return;
        drag = moved = true; clearTimeout(t); el.classList.add('p11-dragging');
        try { el.setPointerCapture(pid); } catch (err) { void err; }
      }
      el.scrollLeft = sl0 - dx;
    });
    const end = e => {
      if (pid !== e.pointerId) return;
      pid = null;
      if (!drag) return;
      drag = false;
      const w = W(), n = Math.max(1, Math.round(el.scrollWidth / w)), dx = e.clientX - x0;
      const pg = Math.max(0, Math.min(n - 1, Math.round(sl0 / w) + (dx < -w * .12 ? 1 : dx > w * .12 ? -1 : 0)));
      el.scrollTo({ left: pg * w, behavior: S && S.api.reduced() ? 'auto' : 'smooth' });
      t = setTimeout(() => el.classList.remove('p11-dragging'), 450);
    };
    el.addEventListener('pointerup', end); el.addEventListener('pointercancel', end);
    el.addEventListener('click', e => { if (moved) { e.stopPropagation(); e.preventDefault(); moved = false; } }, true);
    el.addEventListener('scroll', () => onMove(el.scrollLeft / W()), { passive: true });
  }
  /* the blue scrubber on a page track follows the pages, then fades back */
  function trackMover(track) {
    let t = 0;
    const flash = () => { track.classList.add('p11-live'); clearTimeout(t); t = setTimeout(() => track.classList.remove('p11-live'), 1000); };
    return { flash, move: f => { track.style.setProperty('--pg', f.toFixed(3)); flash(); } };
  }

  /* ---------- the notification shade follows the finger down from the status bar ---------- */
  function shadePull(api, screen, shade) {
    let sd = null;
    screen.addEventListener('pointerdown', e => {
      const r = screen.getBoundingClientRect();
      if (e.button !== 0 || e.clientY - r.top >= 44 || e.target.closest('.p-shade') || shade.classList.contains('open')) return;
      sd = { y0: e.clientY, id: e.pointerId, H: shade.offsetHeight, top: e.clientY - r.top, moved: false };
      try { screen.setPointerCapture(e.pointerId); } catch (err) { void err; }
    });
    screen.addEventListener('pointermove', e => {
      if (!sd || e.pointerId !== sd.id) return;
      const dy = e.clientY - sd.y0;
      if (!sd.moved && dy < 6) return;
      sd.moved = true;
      shade.style.transition = 'none'; shade.style.visibility = 'visible';
      shade.style.transform = `translateY(${Math.min(0, sd.top + dy - 24 - sd.H)}px)`;
    });
    const end = e => {
      if (!sd || e.pointerId !== sd.id) return;
      const dy = e.clientY - sd.y0, moved = sd.moved;
      sd = null;
      if (!moved) return; // a tap: the shared code opens the shade
      // the shared pull handler runs first; then the shade settles open or closed from where the finger left it
      setTimeout(() => { shade.style.transition = ''; shade.style.transform = ''; shade.style.visibility = ''; api.Phone.toggleShade(dy > 60); }, 0);
    };
    screen.addEventListener('pointerup', end); screen.addEventListener('pointercancel', end);
  }

  /* ---------- long-press on the workspace: the wallpaper chooser dialog ---------- */
  function longPress(api, home, screen) {
    let t = 0, x0 = 0, y0 = 0;
    const cancel = () => clearTimeout(t);
    home.addEventListener('pointerdown', e => {
      if (e.button !== 0 || e.target.closest('button, .p-search, .p-dock')) return;
      x0 = e.clientX; y0 = e.clientY; cancel();
      t = setTimeout(() => {
        if (!active()) return;
        const m = api.Menu.open([
          { label: 'Gallery', act: () => api.Phone.open('photos') },
          { label: 'Live wallpapers', act: () => api.toast('No live wallpapers installed.') },
          { label: 'Wallpapers', act: () => api.toast('Wallpaper set.') },
        ], 0, 0, { cls: 'p11-dialog' });
        m.prepend(api.h('div', { class: 'p11-dlg-title' }, 'Select wallpaper from'));
        const r = screen.getBoundingClientRect();
        m.style.left = Math.round(r.left + (r.width - m.offsetWidth) / 2) + 'px';
        m.style.top = Math.round(r.top + (r.height - m.offsetHeight) / 2) + 'px';
        if (navigator.vibrate) try { navigator.vibrate(20); } catch (err) { void err; }
      }, 550);
    });
    home.addEventListener('pointermove', e => { if (Math.hypot(e.clientX - x0, e.clientY - y0) > 8) cancel(); });
    home.addEventListener('pointerup', cancel); home.addEventListener('pointercancel', cancel);
    home.addEventListener('contextmenu', e => { if (!e.target.closest('button')) e.preventDefault(); });
  }

  /* ---------- per-app dressing: 2011 action-bar actions instead of floating buttons, spinners, faces ---------- */
  function dressApp(api, app, el) {
    const { h } = api;
    const bar = el.querySelector('.p-appbar'), more = el.querySelector('.ab-more'), body = el.querySelector('.p-appbody');
    if (!bar || !more || !body) return;
    // floating action buttons did not exist yet: the action goes into the action bar as an icon
    body.querySelectorAll('.ap-fab').forEach(fab => {
      const lbl = fab.getAttribute('aria-label') || 'New';
      more.before(h('button', { class: 'p11-abtn', type: 'button', 'aria-label': lbl, title: lbl, html: fab.innerHTML, onclick: () => fab.click() }));
    });
    if (app === 'calendar') {
      const spin = h('button', { class: 'p11-spin', type: 'button', 'aria-haspopup': 'menu', 'aria-label': 'Choose view' }, h('span', {}, 'Month'));
      const label = () => { const on = body.querySelector('.ap-seg button.on'); spin.firstChild.textContent = on ? on.textContent : 'Month'; };
      spin.onclick = () => {
        const r = spin.getBoundingClientRect();
        api.Menu.open([...body.querySelectorAll('.ap-seg button')].map(b => ({ label: b.textContent, act: () => { b.click(); setTimeout(label, 30); } })), r.left, r.bottom, { cls: 'p11-spinmenu' });
      };
      (el.querySelector('.p11-abtn') || more).before(spin);
      label();
    }
    if (app === 'phone') {
      // the delete key sits at the end of the digits field
      const disp = body.querySelector('.ph-disp'), del = body.querySelector('.ph-del');
      if (disp && del) disp.append(del);
    }
    if (app === 'clock') {
      const big = [...body.querySelectorAll('div')].find(d => d.style.fontSize === '54px');
      if (big) { big.classList.add('p11-clk-src'); big.after(h('div', { class: 'p11-clk', 'aria-hidden': 'true' }, h('span', { 'data-p11-clock': 'short' }), h('small', { class: 'p11-clk-ap' }))); paint(); }
    }
    if (app === 'mines') {
      const face = body.querySelector('.mines-bar .btn');
      if (face) {
        const draw = () => { const k = face.textContent.trim(); if (FACES[k]) { face.dataset.face = k; face.innerHTML = FACES[k]; } };
        draw();
        new MutationObserver(draw).observe(face, { childList: true, characterData: true, subtree: true });
      }
    }
    if (app === 'browser') {
      // one URL bar in the action bar: page icon, address, go, tabs
      const tb = body.querySelector('.browser > .toolbar');
      if (tb) {
        const [homeB, form, newB] = tb.children;
        bar.classList.add('p11-urlbar');
        tb.classList.add('p11-url');
        if (homeB) { homeB.innerHTML = ART.browser; homeB.classList.add('p11-fav'); homeB.title = 'Home page'; }
        const go = form && form.querySelector('.btn');
        if (go) { go.innerHTML = SB.go; go.setAttribute('aria-label', 'Go'); go.title = 'Go'; }
        if (newB) { newB.innerHTML = `${SB.tabs}<b>1</b>`; newB.setAttribute('aria-label', 'Open in a new tab'); newB.title = 'Open in a new tab'; }
        more.before(tb);
      }
    }
  }

  /* ---------- clocks (12-hour, no AM/PM in the status bar), calendar icon date, battery level ---------- */
  function paint() {
    const stage = active();
    if (!stage) return;
    const d = new Date();
    const t = fmt12(d);
    stage.querySelectorAll('[data-p11-clock]').forEach(el => { if (el.textContent !== t) el.textContent = t; });
    const hh = stage.querySelector('.p11-lk-h');
    if (hh) {
      const hs = String(d.getHours() % 12 || 12), ms = ':' + String(d.getMinutes()).padStart(2, '0'), ap = d.getHours() < 12 ? 'AM' : 'PM';
      if (hh.textContent !== hs) hh.textContent = hs;
      const m = stage.querySelector('.p11-lk-m'); if (m.textContent !== ms) m.textContent = ms;
      const a = stage.querySelector('.p11-lk-ap'); if (a.textContent !== ap) a.textContent = ap;
    }
    const ap = d.getHours() < 12 ? 'AM' : 'PM';
    stage.querySelectorAll('.p11-clk-ap').forEach(el => { if (el.textContent !== ap) el.textContent = ap; });
    const day = stage.querySelector('.p11-sh-day');
    if (day) {
      const dn = d.toLocaleDateString('en-US', { weekday: 'long' }).toUpperCase();
      const full = d.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }).toUpperCase();
      if (day.textContent !== dn) day.textContent = dn;
      const f = stage.querySelector('.p11-sh-full'); if (f.textContent !== full) f.textContent = full;
    }
    const n = String(d.getDate());
    stage.querySelectorAll('.p11-cal-n').forEach(el => { if (el.textContent !== n) el.textContent = n; });
    const lvl = stage.querySelector('.p-status .batt');
    const bl = stage.querySelector('.p11-blvl');
    if (lvl && bl) {
      const p = parseFloat(lvl.style.getPropertyValue('--lvl')) || 86;
      const hgt = Math.max(1, 16 * p / 100);
      bl.setAttribute('y', String(21 - hgt)); bl.setAttribute('height', String(hgt));
    }
  }

  if (!window.__era_p2011) {
    window.__era_p2011 = true;
    setInterval(paint, 1000);
    /* Back (Escape) with a popup menu open closes only the menu, as the 2011 back key did */
    window.addEventListener('pointerdown', () => { menuWasOpen = !!(active() && S && S.api.Menu.isOpen); }, true);
    window.addEventListener('keydown', e => {
      if (e.key !== 'Escape' || !active() || !S || !S.api.Menu.isOpen) return;
      e.stopImmediatePropagation(); e.preventDefault();
      S.api.Menu.closeAll();
    }, true);
    /* Apps: icon and title in the action bar, the up caret beside the icon */
    document.addEventListener('deskera:phone-app', e => {
      if (!active() || !S) return;
      const { app, el } = e.detail || {};
      if (!el) return;
      const ic = el.querySelector('.ab-ic');
      if (ic && ART[app]) ic.innerHTML = ART[app];
      const back = el.querySelector('.ab-back');
      if (back) back.innerHTML = SB.up;
      const more = el.querySelector('.ab-more');
      if (more) more.innerHTML = SB.more;
      const t = el.querySelector('.ab-title');
      if (t && NAMES[app]) t.textContent = NAMES[app];
      el.querySelectorAll('.p-app-ic[data-app]').forEach(b => dressIcon(b, S.api));
      VIEWS[app] = el;
      dressApp(S.api, app, el);
      // the scroll indicator fades in while a list scrolls, then away again
      const body = el.querySelector('.p-appbody');
      if (body) { let tm = 0; body.addEventListener('scroll', () => { body.classList.add('p11-scrolling'); clearTimeout(tm); tm = setTimeout(() => body.classList.remove('p11-scrolling'), 700); }, { passive: true }); }
    });
    /* The new icons get the same art wherever the shared code adds them later */
    let lastDress = 0;
    document.addEventListener('pointerover', () => {
      const now = performance.now(); if (now - lastDress < 400) return; lastDress = now;
      const stage = active(); if (!stage || !S) return;
      stage.querySelectorAll('.p-app-ic[data-app]:not([data-p11])').forEach(b => dressIcon(b, S.api));
    }, { passive: true });
  }

  (window.DeskEraHooks = window.DeskEraHooks || {})[ID] = {
    boot() {},
    phone,
  };
  /* hardware keys + volume panel (shared by the Robot eras): eras/droid-keys.js, loaded once */
  {
    const hk = window.DeskEraHooks[ID], inner = hk.phone;
    hk.phone = function (api, era) {
      inner.call(this, api, era);
      const go = () => window.ErrorOSDroidKeys && window.ErrorOSDroidKeys.install(api);
      if (window.ErrorOSDroidKeys) return go();
      let s = document.getElementById('droid-keys-js');
      if (!s) { s = document.createElement('script'); s.id = 'droid-keys-js'; s.src = 'eras/droid-keys.js'; document.body.append(s); }
      s.addEventListener('load', go, { once: true });
    };
  }
})();
