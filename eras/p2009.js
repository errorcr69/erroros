/* ErrorOS era p2009 ("Robot · Early 2009"): dressed like a 2010 phone with capacitive keys running the
   robot system of that year. All artwork below is original (drawn for ErrorOS), in the glossy, slightly
   three-dimensional object style of that time. Hooks are idempotent: the phone is rebuilt on every start. */
(() => {
  const ID = 'p2009';
  const sv = (body, vb = '0 0 48 48', cls = '') => `<svg viewBox="${vb}"${cls ? ` class="${cls}"` : ''} aria-hidden="true" focusable="false">${body}</svg>`;
  const SH = (cx = 24, cy = 43, rx = 16, ry = 2.8) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="url(#p9-sh)"/>`;
  const lg = (id, stops, x2 = 0, y2 = 1) => `<linearGradient id="${id}" x1="0" y1="0" x2="${x2}" y2="${y2}">${stops.map(([o, c, a]) => `<stop offset="${o}" stop-color="${c}"${a != null ? ` stop-opacity="${a}"` : ''}/>`).join('')}</linearGradient>`;
  const rg = (id, stops, cx = .4, cy = .35, r = .72) => `<radialGradient id="${id}" cx="${cx}" cy="${cy}" r="${r}">${stops.map(([o, c, a]) => `<stop offset="${o}" stop-color="${c}"${a != null ? ` stop-opacity="${a}"` : ''}/>`).join('')}</radialGradient>`;

  /* One shared set of gradients for every icon on the screen (ids are page-wide, so they live once) */
  const DEFS = `<svg class="p9-defs" width="0" height="0" aria-hidden="true" focusable="false" style="position:absolute;width:0;height:0;overflow:hidden"><defs>
    ${lg('p9-gl', [[0, '#fff', .9], [1, '#fff', 0]])}
    ${rg('p9-sh', [[0, '#000', .62], [1, '#000', 0]], .5, .5, .5)}
    ${lg('p9-grn', [[0, '#c9f585'], [.48, '#5fc323'], [1, '#2a7b0c']])}
    ${rg('p9-globe', [[0, '#dff5ff'], [.32, '#63b9f1'], [.78, '#1a5fb4'], [1, '#0a3170']], .36, .3, .78)}
    ${lg('p9-land', [[0, '#bff07a'], [1, '#3b982a']])}
    ${lg('p9-slv', [[0, '#ffffff'], [.5, '#cfd3d8'], [1, '#8b9199']])}
    ${lg('p9-dk', [[0, '#787d85'], [.45, '#363a40'], [1, '#141619']])}
    ${rg('p9-lens', [[0, '#b4ebff'], [.38, '#2b70c2'], [1, '#040d1e']], .38, .34, .7)}
    ${lg('p9-wht', [[0, '#ffffff'], [1, '#d6dbe1']])}
    ${lg('p9-red', [[0, '#ffa092'], [.5, '#e3301f'], [1, '#8a0e06']])}
    ${lg('p9-yel', [[0, '#fff9c4'], [1, '#f0cb35']])}
    ${lg('p9-mnl', [[0, '#ffe9b2'], [.6, '#f2bc50'], [1, '#c4881b']])}
    ${lg('p9-bub', [[0, '#e6ffc4'], [.5, '#88da45'], [1, '#3a9414']])}
    ${lg('p9-blu', [[0, '#a3ccff'], [.5, '#3b80e0'], [1, '#1a4a9b']])}
    ${lg('p9-sky', [[0, '#5aaff0'], [1, '#d9f1ff']])}
    ${lg('p9-lcd', [[0, '#dcf7bd'], [1, '#8fc066']])}
    ${lg('p9-wood', [[0, '#f6dcae'], [1, '#c38d4a']])}
    ${rg('p9-bomb', [[0, '#9aa0a7'], [.33, '#2d3034'], [1, '#040404']], .34, .3, .78)}
    ${rg('p9-sun', [[0, '#fff7b2'], [.6, '#ffc52a'], [1, '#ef8700']])}
    ${rg('p9-disc', [[0, '#ffeab0'], [.45, '#ffaa2c'], [1, '#b35000']], .38, .32, .78)}
    ${lg('p9-tile', [[0, '#ffffff'], [1, '#c9ced4']])}
    ${lg('p9-ck-rim', [[0, '#fbfbfb'], [.3, '#a9aeb4'], [.55, '#eef0f2'], [.8, '#70757c'], [1, '#c9cdd2']], 1, 1)}
    ${rg('p9-ck-face', [[0, '#3a4447'], [.7, '#161b1d'], [1, '#070909']], .45, .38, .7)}
  </defs></svg>`;

  /* Handset outline, upright; rotated into the classic diagonal pose below */
  const HANDSET = 'M19 6h12a3 3 0 0 1 3 3v5a3 3 0 0 1-3 3h-6c-1.5 4-1.5 10 0 14h6a3 3 0 0 1 3 3v5a3 3 0 0 1-3 3H19C13 36 12 30 12 24S13 12 19 6z';
  const BUBBLE = 'M9 8h30a6 6 0 0 1 6 6v13a6 6 0 0 1-6 6H23l-9 7 1.5-7H9a6 6 0 0 1-6-6V14a6 6 0 0 1 6-6z';
  const PALETTE = 'M24 8C13 8 5 15 5 24s7 15 16 15c3 0 4-2 3-4s0-4 3-4h5c6 0 11-4 11-10C43 14 35 8 24 8z';
  const CLOUD = 'M12 39a7 7 0 0 1-1-14 9 9 0 0 1 17-3 6.5 6.5 0 0 1 9 6 5.5 5.5 0 0 1-1 11z';
  const calcKeys = () => { let s = ''; for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) s += `<rect x="${12.4 + c * 5.8}" y="${19.6 + r * 5.4}" width="4.4" height="3.9" rx=".9" fill="${c === 3 ? '#ff9a2a' : '#dde1e6'}" stroke="#1b1d20" stroke-width=".3"/>`; return s; };

  /* Launcher icons: objects seen from slightly above, lit from the top, with a soft contact shadow */
  const ART = {
    phone: sv(`${SH(25, 42.5, 15, 3)}<g transform="rotate(-45 23 24)"><path d="${HANDSET}" transform="translate(2 1.2)" fill="#1c560b"/><path d="${HANDSET}" fill="url(#p9-grn)" stroke="#2b6c10" stroke-width=".7"/><path d="M19.5 7.2h11a2 2 0 0 1 2 2v1.2c-4 .8-9 .6-13.8-.2.2-1 .4-2 .8-3z" fill="url(#p9-gl)" opacity=".75"/><path d="M14 26c0-6 1.5-11 4-14" stroke="#fff" stroke-opacity=".55" stroke-width="1.3" fill="none" stroke-linecap="round"/></g>`),
    browser: sv(`${SH(24, 43, 14)}<circle cx="24" cy="23" r="17" fill="url(#p9-globe)" stroke="#0c3b78" stroke-width=".8"/><path d="M11.5 16c2-3.4 6.4-5.4 9.6-4.2 2 .8 1 3 3 4s4-1 5.2 1-1 4.2-3.2 5.2-3 3-6 2-3-3.2-5-3.2-4.4-1.6-3.6-4.8z" fill="url(#p9-land)"/><path d="M28.5 27c2.2-2 6.3-1.8 8 .4s.8 5-1.4 7-4.3 3-6.3 2-1.9-3.2-1.9-5.2.6-3.2 1.6-4.2z" fill="url(#p9-land)"/><path d="M13.2 28.5c2 0 3.3 2 3 4s-1.3 3-2.3 2-2.4-3-2.2-4 .5-2 1.5-2z" fill="url(#p9-land)"/><circle cx="24" cy="23" r="17" fill="none" stroke="#fff" stroke-opacity=".18" stroke-width="2.4" transform="translate(-.6 -.6)"/><ellipse cx="20.5" cy="13.2" rx="11" ry="6.4" fill="url(#p9-gl)" opacity=".85"/>`),
    messages: sv(`${SH(24, 43.5, 16)}<path d="${BUBBLE}" transform="translate(0 2.2)" fill="#2a690c"/><path d="${BUBBLE}" fill="url(#p9-bub)" stroke="#3a8a17" stroke-width=".7"/><rect x="10" y="14" width="27" height="3.4" rx="1.7" fill="#fff"/><rect x="10" y="20" width="21" height="3.4" rx="1.7" fill="#fff" opacity=".92"/><rect x="10" y="26" width="14" height="3.4" rx="1.7" fill="#fff" opacity=".85"/><path d="M9.5 9h29a5 5 0 0 1 5 5v1.6c-9 3-30 3-39 0V14a5 5 0 0 1 5-5z" fill="url(#p9-gl)" opacity=".7"/>`),
    camera: sv(`${SH(24, 42.5, 17, 3)}<rect x="4" y="14" width="40" height="25" rx="4" fill="#0c0d0f"/><rect x="8" y="8.6" width="11" height="5.4" rx="1.5" fill="url(#p9-dk)" stroke="#0b0c0e" stroke-width=".5"/><rect x="4" y="12" width="40" height="25" rx="4" fill="url(#p9-dk)" stroke="#0b0c0e" stroke-width=".6"/><rect x="34" y="15" width="6" height="4" rx="1" fill="#eef6ff" stroke="#7d8590" stroke-width=".4"/><circle cx="25" cy="25" r="10.6" fill="url(#p9-slv)" stroke="#4d5359" stroke-width=".5"/><circle cx="25" cy="25" r="7.6" fill="url(#p9-lens)"/><circle cx="25" cy="25" r="3.2" fill="#020812"/><ellipse cx="22.4" cy="22" rx="2.6" ry="1.6" fill="#fff" opacity=".8"/><path d="M5 13.2h38v3.4c-12 2-26 2-38 0z" fill="url(#p9-gl)" opacity=".38"/>`),
    photos: sv(`${SH(24, 43, 16)}<g transform="rotate(-10 24 24)"><rect x="8" y="9" width="30" height="26" rx="1.5" fill="#ebe8e1" stroke="#9a968c" stroke-width=".5"/></g><g transform="rotate(6 24 24)"><rect x="9" y="10" width="31" height="28" rx="1.5" fill="url(#p9-wht)" stroke="#8e8a82" stroke-width=".5"/><rect x="12" y="13" width="25" height="18" fill="url(#p9-sky)"/><circle cx="31" cy="17.6" r="2.7" fill="#ffd84a"/><path d="M12 31v-6c4-4 7-5 11-2s7 1 9-1 4-1 5 0v9z" fill="#4fae2f"/><path d="M12 31v-3c5-3 10-2 14 0s8 1 11-1v4z" fill="#2e7b1a"/><path d="M12 13h25v5c-8 1.5-17 1.5-25 0z" fill="#fff" opacity=".22"/></g>`),
    mail: sv(`${SH(24, 42, 17)}<path d="M5.4 14.2h38l1.4 24H4z" fill="#59616a"/><path d="M5 12.5h38l1.5 24H3.5z" fill="url(#p9-wht)" stroke="#7a838c" stroke-width=".7"/><path d="M3.9 36.1L19.5 23.5M44.1 36.1L28.5 23.5" stroke="#aeb7c0" stroke-width="1"/><path d="M5.2 12.8L24 27.2 42.8 12.8z" fill="#f3f5f7" stroke="#7a838c" stroke-width=".8" stroke-linejoin="round"/><circle cx="35.5" cy="31" r="7" fill="url(#p9-blu)" stroke="#173f84" stroke-width=".5"/><path d="M38 31.4a2.6 2.6 0 1 1-1-2.1v2.8c0 1 .8 1.5 1.6 1.2s1.2-1.6 1.2-2.8a4.7 4.7 0 1 0-2.1 4" fill="none" stroke="#fff" stroke-width="1.2" stroke-linecap="round"/><ellipse cx="34" cy="27.8" rx="3.6" ry="1.8" fill="#fff" opacity=".35"/>`),
    maps: sv(`${SH(24, 43, 18)}<path d="M5 13.5l12-3v28l-12 3z" fill="#d8edc2" stroke="#789a58" stroke-width=".5"/><path d="M17 10.5l14 3v28l-14-3z" fill="#b6d897" stroke="#789a58" stroke-width=".5"/><path d="M31 13.5l12-3v28l-12 3z" fill="#d8edc2" stroke="#789a58" stroke-width=".5"/><path d="M31 33.5c3-2 6-1 12-4v9l-12 3z" fill="#7cc4f0"/><path d="M5 31l12-6 14 5 12-8" stroke="#f5c93e" stroke-width="2.4" fill="none"/><path d="M11 12v28.5M24 12v28" stroke="#fff" stroke-width="1.3" opacity=".9"/><ellipse cx="27.6" cy="21.6" rx="2.6" ry=".9" fill="#000" opacity=".35"/><path d="M27 4a6.2 6.2 0 0 1 6.2 6.2c0 4.6-6.2 11.3-6.2 11.3s-6.2-6.7-6.2-11.3A6.2 6.2 0 0 1 27 4z" fill="url(#p9-red)" stroke="#760b05" stroke-width=".5"/><circle cx="27" cy="10.2" r="2.3" fill="#fff"/><ellipse cx="25" cy="7" rx="2.2" ry="1.2" fill="#fff" opacity=".5"/>`),
    music: sv(`${SH(24, 43.2, 16)}<circle cx="26" cy="22" r="17" fill="url(#p9-disc)" stroke="#8a4000" stroke-width=".6"/><circle cx="26" cy="22" r="13.5" fill="none" stroke="#000" stroke-opacity=".1"/><circle cx="26" cy="22" r="10.5" fill="none" stroke="#fff" stroke-opacity=".3" stroke-width=".7"/><circle cx="26" cy="22" r="4.6" fill="#fff1cf" stroke="#b0650f" stroke-width=".6"/><circle cx="26" cy="22" r="1.5" fill="#6a3200"/><path d="M12.5 9a17 17 0 0 1 26.5 3c-7-3-18.5-4.2-26.5-3z" fill="#fff" opacity=".5"/><path d="M14.4 34V18l13-3.2v15.5" fill="none" stroke="#1b1b1b" stroke-width="2.7" stroke-linejoin="round"/><path d="M14.4 21.6l13-3.2" stroke="#1b1b1b" stroke-width="2.7"/><ellipse cx="11.3" cy="34.3" rx="4.3" ry="3.3" transform="rotate(-18 11.3 34.3)" fill="#1b1b1b"/><ellipse cx="24.3" cy="30.6" rx="4.3" ry="3.3" transform="rotate(-18 24.3 30.6)" fill="#1b1b1b"/><ellipse cx="10.4" cy="33.2" rx="1.6" ry=".8" fill="#fff" opacity=".45"/><ellipse cx="23.4" cy="29.5" rx="1.6" ry=".8" fill="#fff" opacity=".45"/>`),
    calendar: sv(`${SH(24, 43.5, 16)}<rect x="7" y="11.5" width="34" height="31" rx="3" fill="#9aa2ab"/><rect x="7" y="9" width="34" height="31.5" rx="3" fill="url(#p9-wht)" stroke="#88919a" stroke-width=".6"/><path d="M7 12a3 3 0 0 1 3-3h28a3 3 0 0 1 3 3v6.5H7z" fill="url(#p9-blu)"/><path d="M8 10h32v3.4c-10 1.5-22 1.5-32 0z" fill="url(#p9-gl)" opacity=".55"/><rect x="14" y="5.5" width="3.2" height="7.5" rx="1.6" fill="url(#p9-slv)" stroke="#555" stroke-width=".4"/><rect x="30.8" y="5.5" width="3.2" height="7.5" rx="1.6" fill="url(#p9-slv)" stroke="#555" stroke-width=".4"/><path d="M10 24.5h28M10 29.5h28M10 34.5h28M15.6 20.5v17M21.2 20.5v17M26.8 20.5v17M32.4 20.5v17" stroke="#c4cad2" stroke-width=".8"/><rect x="21.6" y="25" width="4.8" height="4.1" fill="#e3301f" opacity=".9"/>`),
    settings: sv(`${SH(24, 43, 17)}<rect x="5" y="9.4" width="38" height="31" rx="4" fill="#33373c"/><rect x="5" y="7" width="38" height="31" rx="4" fill="url(#p9-slv)" stroke="#646a72" stroke-width=".6"/><rect x="8" y="10" width="32" height="25" rx="2" fill="url(#p9-dk)"/><path d="M15 13v19M24 13v19M33 13v19" stroke="#060606" stroke-width="2.2" stroke-linecap="round"/><g fill="url(#p9-slv)" stroke="#3a3d41" stroke-width=".45"><rect x="11.4" y="15.5" width="7.2" height="5.2" rx="1.2"/><rect x="20.4" y="25" width="7.2" height="5.2" rx="1.2"/><rect x="29.4" y="19" width="7.2" height="5.2" rx="1.2"/></g><path d="M12 17.2h6M21 26.7h6M30 20.7h6" stroke="#fff" stroke-width=".6" opacity=".8"/><circle cx="37.6" cy="12.6" r="1" fill="#8dff52"/><path d="M6 8h36v3c-11 1.4-25 1.4-36 0z" fill="url(#p9-gl)" opacity=".7"/>`),
    clock: sv(`${SH(24, 43.6, 14, 2.6)}<path d="M14.5 37l-3.4 5M33.5 37l3.4 5" stroke="#2d2f33" stroke-width="2.6" stroke-linecap="round"/><circle cx="11.5" cy="11" r="5.6" fill="url(#p9-slv)" stroke="#5e636a" stroke-width=".5"/><circle cx="36.5" cy="11" r="5.6" fill="url(#p9-slv)" stroke="#5e636a" stroke-width=".5"/><circle cx="24" cy="25.5" r="15" fill="url(#p9-red)" stroke="#760b05" stroke-width=".6"/><circle cx="24" cy="25.5" r="11.6" fill="url(#p9-wht)" stroke="#8f959b" stroke-width=".5"/><path d="M24 15.6v2.3M24 33.1v2.3M14.1 25.5h2.3M31.6 25.5h2.3" stroke="#2b2b2b" stroke-width="1.4"/><path d="M24 25.5v-6.8M24 25.5l5.2 3" stroke="#1e1e1e" stroke-width="1.7" stroke-linecap="round"/><circle cx="24" cy="25.5" r="1.3" fill="#e3301f"/><ellipse cx="20.5" cy="17.4" rx="8.4" ry="4.2" fill="url(#p9-gl)" opacity=".75"/>`),
    calc: sv(`${SH(24.5, 43.8, 14, 2.6)}<rect x="10.4" y="6.4" width="29" height="38" rx="4" fill="#101214"/><rect x="9" y="4.2" width="29.5" height="38" rx="4" fill="url(#p9-dk)" stroke="#0b0c0e" stroke-width=".6"/><rect x="12" y="7.6" width="23.5" height="9" rx="1.5" fill="url(#p9-lcd)" stroke="#33421f" stroke-width=".5"/><path d="M28 14.4h1.6M30.6 11v3.4M32.6 11.2v3.2M32.6 11.2h1.5v1.6h-1.5" stroke="#2c3b1b" stroke-width=".9" fill="none"/>${calcKeys()}<path d="M10 5.2h27.5v2.4c-9 1.2-18.5 1.2-27.5 0z" fill="url(#p9-gl)" opacity=".5"/>`),
    notepad: sv(`${SH(23, 43.6, 14, 2.6)}<rect x="10.2" y="8.4" width="26" height="35" rx="2" fill="#b8971f"/><rect x="9" y="6.4" width="26" height="35" rx="2" fill="url(#p9-yel)" stroke="#b39424" stroke-width=".6"/><rect x="9" y="5" width="26" height="6.2" rx="2" fill="#8c3c1b"/><path d="M9.6 6.2h24.8v1.6H9.6z" fill="#fff" opacity=".25"/><path d="M11.5 16.5h21M11.5 21h21M11.5 25.5h21M11.5 30h21M11.5 34.5h21" stroke="#a9b9e2" stroke-width=".8"/><path d="M14.6 12v28.6" stroke="#e98a8a" stroke-width=".7"/><g transform="rotate(35 33 24)"><rect x="31" y="6" width="5" height="26" fill="#ffd033" stroke="#a87a00" stroke-width=".4"/><rect x="31" y="6" width="1.6" height="26" fill="#fff" opacity=".35"/><rect x="31" y="2.6" width="5" height="4" rx=".8" fill="#f290a1"/><rect x="31" y="5.8" width="5" height="1.8" fill="#b9bec4"/><path d="M31 32l2.5 6.2L36 32z" fill="#f4d9a8"/><path d="M32.6 36.2l.9 2 .9-2z" fill="#333"/></g>`),
    paint: sv(`${SH(24, 43.2, 17)}<path d="${PALETTE}" transform="translate(0 2.2)" fill="#8e5d24"/><path d="${PALETTE}" fill="url(#p9-wood)" stroke="#8a5a20" stroke-width=".6"/><circle cx="14" cy="20" r="3.4" fill="#e3301f"/><circle cx="21.5" cy="14" r="3.4" fill="#ffd21e"/><circle cx="30.5" cy="14" r="3.4" fill="#3db62a"/><circle cx="36.5" cy="21.4" r="3.4" fill="#2d73de"/><g fill="#fff" opacity=".6"><circle cx="13" cy="19" r="1"/><circle cx="20.5" cy="13" r="1"/><circle cx="29.5" cy="13" r="1"/><circle cx="35.5" cy="20.4" r="1"/></g><path d="M41 18L28.6 36.4" stroke="#6b3d14" stroke-width="2.6" stroke-linecap="round"/><path d="M41 18L36 25.4" stroke="#d1a06a" stroke-width="2.6" stroke-linecap="round"/><path d="M28.2 37l1.6-2.4 2 1.4-1.4 2.6c-.6 1.2-2.6 2.4-3.8 2.2.2-1.2.8-2.8 1.6-3.8z" fill="#2b2b2b"/><path d="M8 13c5-4 12-5.6 19-4.6-7 .2-13 1.8-19 4.6z" fill="#fff" opacity=".5"/>`),
    files: sv(`${SH(24, 43.2, 18)}<path d="M5 12a2 2 0 0 1 2-2h11l3 3h20a2 2 0 0 1 2 2v25H5z" fill="#c08516"/><rect x="9" y="13.6" width="30" height="20" fill="#fff" stroke="#bbb" stroke-width=".5" transform="rotate(-4 24 24)"/><path d="M12 19h20M12 23h16" stroke="#c9ced4" stroke-width="1" transform="rotate(-4 24 24)"/><path d="M3.2 19h41.6L42 40.5H6z" fill="url(#p9-mnl)" stroke="#a5741a" stroke-width=".6"/><path d="M4 20h40l-.4 3.2c-13 1.6-26 1.6-39.2 0z" fill="url(#p9-gl)" opacity=".6"/>`),
    mines: sv(`${SH(22, 43.4, 14, 2.6)}<circle cx="21" cy="28" r="13.6" fill="url(#p9-bomb)"/><rect x="26.4" y="11" width="8" height="6.2" rx="1" transform="rotate(40 30.4 14.1)" fill="url(#p9-slv)" stroke="#3e4247" stroke-width=".4"/><path d="M33.4 11.4c1.8-4 4.8-5.4 8-4.4" stroke="#7a5a2a" stroke-width="1.5" fill="none" stroke-linecap="round"/><path d="M41.4 3.2l1 3 3 1-3 1-1 3-1-3-3-1 3-1z" fill="#ffd400"/><circle cx="41.4" cy="7.2" r="1.3" fill="#fff"/><ellipse cx="15.6" cy="21.6" rx="4.6" ry="2.9" transform="rotate(-32 15.6 21.6)" fill="#fff" opacity=".42"/>`),
    terminal: sv(`${SH(24, 43.6, 15, 2.4)}<path d="M18 36h12l2.2 5.4H15.8z" fill="url(#p9-slv)" stroke="#6b7179" stroke-width=".4"/><rect x="5" y="6.5" width="38" height="30" rx="3" fill="url(#p9-slv)" stroke="#646a72" stroke-width=".6"/><rect x="8" y="9.5" width="32" height="24" rx="1" fill="#071508"/><path d="M12 16.5l4.2 3.2L12 23M18.4 24.6h7" stroke="#57f05a" stroke-width="1.9" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M8 9.5h32v7.4c-10 2-22 2-32 0z" fill="#fff" opacity=".09"/>`),
    weather: sv(`${SH(24, 43.4, 16)}<g stroke="#ffb100" stroke-width="2.2" stroke-linecap="round"><path d="M31 2.8v3.6M41.6 13.6h3.6M38.6 5.8l-2.4 2.4M23.6 5.8L26 8.2M38.6 21.4l-2.4-2.4"/></g><circle cx="31" cy="14.6" r="8" fill="url(#p9-sun)"/><path d="${CLOUD}" transform="translate(0 1.8)" fill="#566473"/><path d="${CLOUD}" fill="url(#p9-wht)" stroke="#94a1ae" stroke-width=".6"/><path d="M11.4 26.4a8.6 8.6 0 0 1 15.4-3.6c-5-1.6-10.6-.6-15.4 3.6z" fill="#fff"/>`),
    about: sv(`${SH(24, 43.2, 15)}<path d="M18.5 34h11l1.6 5.4H16.9z" fill="url(#p9-slv)" stroke="#6b7179" stroke-width=".4"/><rect x="5" y="9.4" width="38" height="27" rx="5" fill="#173f84"/><rect x="5" y="7.6" width="38" height="27" rx="5" fill="url(#p9-blu)" stroke="#173f84" stroke-width=".6"/><circle cx="24" cy="21" r="5.6" fill="#fff"/><path d="M6 9h36v6c-11 2.4-25 2.4-36 0z" fill="url(#p9-gl)" opacity=".55"/>`),
  };
  ART.computer = ART.about; ART.trash = ART.files;
  const ALLAPPS = sv(Array.from({ length: 16 }, (_, i) => `<rect x="${8.4 + (i % 4) * 8.2}" y="${8.4 + ((i / 4) | 0) * 8.2}" width="6.2" height="6.2" rx="1.5" fill="url(#p9-tile)" stroke="#2a2a2a" stroke-width=".5"/>`).join('') + '<path d="M8 8h32v4c-11 1.6-21 1.6-32 0z" fill="#fff" opacity=".12"/>');
  const MARK = sv('<rect x="2.5" y="4" width="19" height="13" rx="3" fill="#4f8cff"/><rect x="8.5" y="18.5" width="7" height="2" rx="1" fill="#4f8cff"/><circle cx="12" cy="10.5" r="3" fill="#fff"/>', '0 0 24 24');
  const MAG = sv('<circle cx="10" cy="10" r="6" fill="none" stroke="currentColor" stroke-width="2.4"/><path d="M14.5 14.5l6 6" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>', '0 0 24 24');

  /* Capacitive keys and the on-screen key strip (phones in the hand) */
  const KEY = {
    home: sv('<path d="M3.5 11.8L12 4.8l8.5 7M6.2 10v9.2h4.3v-5h3v5h4.3V10" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round"/>', '0 0 24 24'),
    menu: sv('<rect x="4" y="5.5" width="16" height="13" rx="1.6" fill="none" stroke="currentColor" stroke-width="1.7"/><path d="M7.5 9.5h9M7.5 12h9M7.5 14.5h9" stroke="currentColor" stroke-width="1.4"/>', '0 0 24 24'),
    back: sv('<path d="M5.5 9.5h9.2a4.6 4.6 0 0 1 0 9.2H11" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><path d="M9 5.8L5.2 9.5 9 13.2" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>', '0 0 24 24'),
    search: sv('<circle cx="10.5" cy="10.5" r="5.6" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M14.7 14.7l5 5" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>', '0 0 24 24'),
  };

  /* Status bar icons (white on the dark bar) */
  const SB = {
    sig: sv('<path d="M1.5 15h3v-3.5h-3zM6 15h3V8.5H6zM10.5 15h3V5h-3zM15 15h3V1.5h-3z" fill="currentColor"/>', '0 0 19 16'),
    wifi: sv('<path d="M1.4 6.4a11.2 11.2 0 0 1 15.2 0M3.9 9.1a7.6 7.6 0 0 1 10.2 0M6.4 11.8a3.9 3.9 0 0 1 5.2 0" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/><circle cx="9" cy="14.3" r="1.5" fill="currentColor"/>', '0 0 18 16'),
    usb: sv('<path d="M8 1.5L5.8 4.6h1.5V14.2h1.4V4.6h1.5z" fill="currentColor"/><path d="M8 11.6L4.2 9V7.2" fill="none" stroke="currentColor" stroke-width="1.2"/><rect x="3.3" y="5.4" width="1.8" height="1.8" fill="currentColor"/><path d="M8 9.6l3.6-2.2V6" fill="none" stroke="currentColor" stroke-width="1.2"/><circle cx="11.6" cy="5.4" r="1" fill="currentColor"/><circle cx="8" cy="14.6" r="1.4" fill="currentColor"/>', '0 0 16 16'),
    mail: sv('<rect x="1.5" y="3.5" width="15" height="10.5" rx="1.2" fill="currentColor"/><path d="M2 4.2l7 5.6 7-5.6" fill="none" stroke="#d9d9d9" stroke-width="1.2"/>', '0 0 18 16'),
    silent: sv('<path d="M2 6h3l4-3.5v12L5 11H2z" fill="currentColor"/><path d="M11 5.5l5 6M16 5.5l-5 6" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>', '0 0 18 17'),
    alarm: sv('<circle cx="9" cy="9.6" r="6" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M9 6.4v3.4l2.2 1.4M2.6 4.4l2.6-2.2M15.4 4.4l-2.6-2.2" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>', '0 0 18 18'),
  };
  /* Lock screen tab icons */
  const TAB = {
    unlock: sv('<path d="M13 19v-7a7 7 0 0 1 14 0v1.6" fill="none" stroke="url(#p9-slv)" stroke-width="3.6" stroke-linecap="round"/><path d="M13 19v-7a7 7 0 0 1 14 0v1.6" fill="none" stroke="#5c6168" stroke-width="3.6" stroke-linecap="round" opacity=".35"/><rect x="8" y="18" width="24" height="17" rx="3" fill="url(#p9-grn)" stroke="#2a6e10" stroke-width=".8"/><rect x="9.2" y="19" width="21.6" height="5.6" rx="2" fill="url(#p9-gl)" opacity=".7"/><circle cx="20" cy="25.6" r="2.3" fill="#1d4f0a"/><path d="M18.9 26.6h2.2l.6 4h-3.4z" fill="#1d4f0a"/>', '0 0 40 40'),
    soundOn: sv('<path d="M6 15.5h6.5l8.5-7.5v24l-8.5-7.5H6z" fill="url(#p9-dk)" stroke="#202224" stroke-width=".6"/><path d="M7 16.5h5.6l7.4-6.4v4.4c-4.6 1.4-9 2.4-13 2.6z" fill="#fff" opacity=".25"/><path d="M25 14.5a8 8 0 0 1 0 11M28.8 10.6a13.4 13.4 0 0 1 0 18.8" fill="none" stroke="#4a4e54" stroke-width="2.4" stroke-linecap="round"/>', '0 0 40 40'),
    soundOff: sv('<path d="M6 15.5h6.5l8.5-7.5v24l-8.5-7.5H6z" fill="url(#p9-dk)" stroke="#202224" stroke-width=".6"/><path d="M25 15l9 10M34 15l-9 10" stroke="#c8320f" stroke-width="2.8" stroke-linecap="round"/>', '0 0 40 40'),
  };
  /* Options-menu icons (grey on the light panel) */
  const MI = (b) => sv(`<g fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${b}</g>`, '0 0 24 24');
  const MENU_IC = {
    add: MI('<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5v9M7.5 12h9"/>'),
    wallpaper: MI('<rect x="3.5" y="5" width="17" height="14" rx="1.5"/><path d="M4 17l5-5 3.5 3.5 2.5-2.5 4.5 4.5"/><circle cx="15.5" cy="9" r="1.4"/>'),
    search: MI('<circle cx="10.5" cy="10.5" r="5.8"/><path d="M15 15l5 5"/>'),
    notifications: MI('<rect x="3.5" y="4" width="17" height="5" rx="1"/><path d="M6 12.5h12M6 15.5h12M6 18.5h8"/>'),
    settings: MI('<path d="M4 7h16M4 12h16M4 17h16"/><rect x="7" y="5.2" width="3" height="3.6" rx=".8" fill="currentColor"/><rect x="14" y="10.2" width="3" height="3.6" rx=".8" fill="currentColor"/><rect x="9.5" y="15.2" width="3" height="3.6" rx=".8" fill="currentColor"/>'),
    help: MI('<circle cx="12" cy="12" r="8.5"/><path d="M9.6 9.6a2.5 2.5 0 1 1 3.4 2.3c-.6.3-1 .8-1 1.5v.5M12 16.6h.01"/>'),
    close: MI('<circle cx="12" cy="12" r="8.5"/><path d="M9 9l6 6M15 9l-6 6"/>'),
    home: MI('<path d="M4 11.5L12 5l8 6.5M6.5 10v9h11v-9"/>'),
    compose: MI('<path d="M4 20h16"/><path d="M14.5 5.5l3 3L9 17H6v-3z"/>'),
    back: MI('<path d="M19 12H5.5M11 6l-6 6 6 6"/>'),
    fwd: MI('<path d="M5 12h13.5M13 6l6 6-6 6"/>'),
    bookmarks: MI('<path d="M7 3.5h10v17l-5-4-5 4z"/>'),
    windows: MI('<rect x="3.5" y="7.5" width="12" height="12" rx="1"/><path d="M8.5 7.5v-3h12v12h-5"/>'),
    refresh: MI('<path d="M19.5 12a7.5 7.5 0 1 1-2.2-5.3"/><path d="M19.5 4v4.5H15"/>'),
    new: MI('<path d="M6 3.5h8l4 4v13H6z"/><path d="M14 3.5v4h4M12 11v6M9 14h6"/>'),
    save: MI('<path d="M4.5 4.5h12l3 3v12h-15z"/><path d="M8 4.5v5h7v-5M8 19.5v-6h8v6"/>'),
    download: MI('<path d="M12 4v11M7 10.5l5 5 5-5M4.5 19.5h15"/>'),
    folder: MI('<path d="M3.5 6.5h6l2 2h9v10h-17z"/>'),
    phone: MI('<rect x="7" y="3" width="10" height="18" rx="1.6"/><path d="M10.5 18h3"/>'),
    today: MI('<rect x="3.5" y="5" width="17" height="15" rx="1.5"/><path d="M3.5 9.5h17M8 3v4M16 3v4"/><rect x="10" y="12" width="4" height="4" fill="currentColor"/>'),
    agenda: MI('<path d="M8 6.5h12M8 12h12M8 17.5h12"/><circle cx="4.5" cy="6.5" r=".9" fill="currentColor"/><circle cx="4.5" cy="12" r=".9" fill="currentColor"/><circle cx="4.5" cy="17.5" r=".9" fill="currentColor"/>'),
    clear: MI('<path d="M5 7h14M9.5 7V4.5h5V7M7 7l1 13h8l1-13"/>'),
    silent: MI('<path d="M4 9.5h3.5l5-4.5v14l-5-4.5H4z"/><path d="M16 9l5 6M21 9l-5 6"/>'),
    plane: MI('<path d="M12 3c1 0 1.5 1 1.5 2.5V10l7 4v2l-7-2v4l2 1.5V21L12 20l-3.5 1v-1.5l2-1.5v-4l-7 2v-2l7-4V5.5C10.5 4 11 3 12 3z"/>'),
    power: MI('<path d="M12 3.5v8"/><path d="M7.2 6.5a7.5 7.5 0 1 0 9.6 0"/>'),
  };
  /* Power control widget glyphs */
  const PW = {
    wifi: MI('<path d="M3 9.5a13 13 0 0 1 18 0M6.3 12.8a8.4 8.4 0 0 1 11.4 0M9.6 16.1a3.7 3.7 0 0 1 4.8 0"/><circle cx="12" cy="19" r=".9" fill="currentColor"/>'),
    bt: MI('<path d="M7 7.5l10 9-5 4.2V3.3l5 4.2-10 9"/>'),
    loc: MI('<path d="M5.5 14.5a8 8 0 0 0 11 2.5L7.5 8a8 8 0 0 0-2 6.5z"/><path d="M12 12.5l5-5M15.5 5.5a3.5 3.5 0 0 1 3 3M15.8 2.6a6.4 6.4 0 0 1 5.6 5.6M9 20.5h6"/>'),
    sync: MI('<path d="M19.5 12a7.5 7.5 0 0 1-13 5M4.5 12a7.5 7.5 0 0 1 13-5"/><path d="M17.5 3.6V7h-3.4M6.5 20.4V17h3.4"/>'),
    bright: MI('<circle cx="12" cy="12" r="3.8"/><path d="M12 3v2.2M12 18.8V21M3 12h2.2M18.8 12H21M5.6 5.6l1.6 1.6M16.8 16.8l1.6 1.6M5.6 18.4l1.6-1.6M16.8 7.2l1.6-1.6"/>'),
  };
  const NAMES = { messages: 'Messaging', photos: 'Gallery', mail: 'Email' };
  const nameOf = (api, id) => NAMES[id] || (api.APPS[id] && api.APPS[id].name) || id;

  /* Our own analog clock: metal bezel, smoked glass face, white hands. Hand groups keep the .hh/.mh
     classes so the shared clock tick turns them. */
  const CLOCK = (() => {
    let ticks = '';
    for (let i = 0; i < 60; i++) {
      const a = i * 6 * Math.PI / 180, big = i % 15 === 0, mid = i % 5 === 0;
      const r1 = big ? 31.5 : mid ? 34 : 38.2, r2 = 40.2, w = big ? 2.6 : mid ? 1.6 : .6;
      const f = n => n.toFixed(2);
      ticks += `<line x1="${f(50 + Math.sin(a) * r1)}" y1="${f(50 - Math.cos(a) * r1)}" x2="${f(50 + Math.sin(a) * r2)}" y2="${f(50 - Math.cos(a) * r2)}" stroke="${big ? '#f2fff8' : mid ? '#d6e4df' : '#7c8a86'}" stroke-width="${w}"/>`;
    }
    return `<svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="52.5" r="47.5" fill="#000" opacity=".45"/>
      <circle cx="50" cy="50" r="47.5" fill="url(#p9-ck-rim)"/><circle cx="50" cy="50" r="44.6" fill="none" stroke="#3a3e43" stroke-width=".8"/>
      <circle cx="50" cy="50" r="43" fill="url(#p9-ck-face)"/><circle cx="50" cy="50" r="43" fill="none" stroke="#000" stroke-width="1.4"/>
      <circle cx="50" cy="50" r="27" fill="none" stroke="#7dffcf" stroke-opacity=".08" stroke-width="10"/>
      <g stroke-linecap="round">${ticks}</g>
      <g class="hh"><path d="M48 57L48.9 27.5Q50 24 51.1 27.5L52 57Z" fill="#f4f7f6" stroke="#0a0c0d" stroke-width=".5"/></g>
      <g class="mh"><path d="M48.7 58L49.4 14Q50 11.5 50.6 14L51.3 58Z" fill="#ffffff" stroke="#0a0c0d" stroke-width=".5"/></g>
      <circle cx="50" cy="50" r="3.6" fill="url(#p9-slv)" stroke="#222" stroke-width=".5"/><circle cx="50" cy="50" r="1.2" fill="#6fcf3a"/>
      <path d="M13 40A38 38 0 0 1 87 40Q50 27 13 40Z" fill="#fff" opacity=".13"/></svg>`;
  })();

  const fmtTime = d => d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
  const ampm = d => (d.getHours() < 12 ? 'AM' : 'PM');
  const active = () => document.querySelector('.phonestage.' + ID);

  let S = null; // the current build: { api, stage, screen, ... }

  function dress(btn, api) {
    const id = btn.dataset.app;
    if (!id || btn.dataset.p9 === id) return;
    btn.dataset.p9 = id;
    const ic = btn.querySelector('.ic');
    if (ic && ART[id]) ic.innerHTML = ART[id];
    const lbl = btn.querySelector('.lbl');
    if (lbl) lbl.textContent = nameOf(api, id);
    btn.setAttribute('aria-label', nameOf(api, id));
  }
  function mkIcon(api, id) {
    const b = api.h('button', { class: 'p-app-ic', type: 'button', 'data-app': id, style: { '--c': api.APPS[id].c } },
      api.h('span', { class: 'ic' }), api.h('span', { class: 'lbl' }, ''));
    b.onclick = () => api.Phone.open(id, null, b);
    dress(b, api);
    return b;
  }

  /* ---------- overlays: options menu, dialogs ---------- */
  function closeOverlays() {
    if (!S) return false;
    const o = S.screen.querySelectorAll('.p9-menu, .p9-dlg, .p9-qsb');
    o.forEach(el => el.remove());
    return o.length > 0;
  }
  function optionsMenu(items) {
    const { api, screen } = S;
    closeOverlays();
    const panel = api.h('div', { class: 'p9-menu-panel', role: 'menu', 'data-n': items.length });
    items.forEach(it => panel.append(api.h('button', { class: 'p9-mi', type: 'button', role: 'menuitem', html: `<span class="p9-mi-ic">${MENU_IC[it.icon] || ''}</span>`, onclick: () => { closeOverlays(); it.act(); } }, api.h('span', { class: 'p9-mi-lbl' }, it.label))));
    const wrap = api.h('div', { class: 'p9-menu', onclick: e => { if (e.target === wrap) closeOverlays(); } }, panel);
    screen.append(wrap);
  }
  function dialog(title, icon, items) {
    const { api, screen } = S;
    closeOverlays();
    const box = api.h('div', { class: 'p9-dlg-box', role: 'dialog', 'aria-label': title },
      api.h('div', { class: 'p9-dlg-title', html: `<span class="p9-dlg-ic">${icon || ''}</span>` }, api.h('span', {}, title)),
      api.h('div', { class: 'p9-dlg-list' }, items.map(it => api.h('button', { class: 'p9-dlg-item' + (it.icon ? ' has-ic' : ''), type: 'button', html: it.icon ? `<span class="p9-dlg-iic">${MENU_IC[it.icon] || ''}</span>` : '', onclick: () => { closeOverlays(); it.act(); } },
        api.h('span', { class: 'p9-dlg-txt' }, api.h('span', {}, it.label), it.sub ? api.h('small', {}, it.sub) : null)))));
    const wrap = api.h('div', { class: 'p9-dlg', onclick: e => { if (e.target === wrap) closeOverlays(); } }, box);
    screen.append(wrap);
  }
  const WALLS = 3;
  function setWall(n) {
    if (!S) return;
    S.stage.dataset.p9wall = String(n % WALLS);
    S.api.store.set('p9wall', n % WALLS);
  }
  function wallpaperDialog() {
    dialog('Select wallpaper from', MENU_IC.wallpaper, [
      { label: 'Gallery', act: () => S.api.Phone.open('photos') },
      { label: 'Live wallpapers', act: () => setWall(+(S.stage.dataset.p9wall || 0) + 1) },
      { label: 'Wallpapers', act: () => setWall(+(S.stage.dataset.p9wall || 0) + 1) },
    ]);
  }
  function addDialog() {
    const noRoom = () => S.api.toast('No more room on this Home screen.');
    dialog('Add to Home screen', MENU_IC.add, [
      { label: 'Shortcuts', act: () => S.api.Phone.toggleDrawer(true) },
      { label: 'Widgets', act: noRoom },
      { label: 'Folders', act: noRoom },
      { label: 'Wallpapers', act: wallpaperDialog },
    ]);
  }

  /* ---------- the four keys ---------- */
  const st = c => S && S.stage.classList.contains(c);
  function keyHome() {
    if (!S) return;
    closeOverlays();
    if (st('on-lock')) return; // the keyguard swallows Home
    const atHome = st('on-home') && !st('shade-open') && !st('recents-open');
    S.api.Phone.home();
    if (atHome) centerPage(true);
  }
  function keyMenu() {
    if (!S) return;
    if (closeOverlays()) return;
    const { api } = S;
    if (st('on-lock')) { api.Phone.unlock(); return; }
    if (st('shade-open') || st('recents-open') || st('on-drawer')) return;
    if (st('on-app')) {
      /* apps of the time put their actions behind Menu, not on toolbars or floating buttons */
      const view = topView();
      const items = view ? appMenu(view) : [];
      const extra = [{ icon: 'help', label: 'Help', act: () => api.Phone.open('about') }, { icon: 'close', label: 'Close', act: () => api.Phone.back() }];
      optionsMenu(items.concat(extra.slice(0, Math.max(0, 6 - items.length))));
      return;
    }
    optionsMenu([
      { icon: 'add', label: 'Add', act: addDialog },
      { icon: 'wallpaper', label: 'Wallpaper', act: wallpaperDialog },
      { icon: 'search', label: 'Search', act: qsb },
      { icon: 'notifications', label: 'Notifications', act: () => api.Phone.toggleShade(true) },
      { icon: 'settings', label: 'Settings', act: () => api.Phone.open('settings') },
    ]);
  }
  function keyBack() {
    if (!S) return;
    if (closeOverlays()) return;
    if (st('on-lock')) return;
    const v = st('on-app') && !st('shade-open') && !st('recents-open') && topView();
    if (v && v._p9back && v._p9back()) return; // an app's own sub-screen
    S.api.Phone.back();
  }
  function keySearch() {
    if (!S) return;
    const had = S.screen.querySelector('.p9-qsb');
    closeOverlays();
    if (st('on-lock') || had) return;
    if (st('on-app')) { const v = topView(); if (v && v.dataset.app === 'browser') { const u = v.querySelector('.browser input'); if (u) { u.focus({ preventScroll: true }); u.select(); return; } } }
    qsb();
  }
  function keyBtn(api, name, label, onTap, onHold) {
    const b = api.h('button', { class: 'p9-key p9-key-' + name, type: 'button', 'aria-label': label, html: KEY[name] });
    let t = 0, held = false;
    const off = () => { clearTimeout(t); setTimeout(() => b.classList.remove('lit'), 140); };
    b.addEventListener('pointerdown', () => { held = false; b.classList.add('lit'); if (onHold) t = setTimeout(() => { held = true; onHold(); }, 520); });
    b.addEventListener('pointerup', off); b.addEventListener('pointercancel', off); b.addEventListener('pointerleave', off);
    b.addEventListener('click', () => { if (held) { held = false; return; } onTap(); });
    b.addEventListener('contextmenu', e => e.preventDefault());
    return b;
  }
  const keyRow = api => [
    keyBtn(api, 'home', 'Home (hold for recent apps)', keyHome, () => { closeOverlays(); if (!st('on-lock')) api.Phone.toggleRecents(); }),
    keyBtn(api, 'menu', 'Menu', keyMenu),
    keyBtn(api, 'back', 'Back', keyBack),
    keyBtn(api, 'search', 'Search', keySearch),
  ];

  /* ---------- the app on top, and what its Menu key offers ---------- */
  function topView() { if (!S) return null; const v = S.screen.querySelectorAll('.p-appview:not(.closing)'); return v[v.length - 1] || null; }
  function appMenu(view) {
    const app = view.dataset.app, q = sel => view.querySelector(sel);
    const tap = sel => () => { const b = typeof sel === 'string' ? q(sel) : sel; if (b) b.click(); };
    const fab = !q('.show-detail') ? q('.ap-fab') : null;
    if (app === 'browser') {
      const fr = q('.browser iframe');
      const go = d => () => { try { fr.contentWindow.history.go(d); } catch (e) { S.api.toast('This page cannot go ' + (d < 0 ? 'back.' : 'forward.')); } };
      return [
        { icon: 'windows', label: 'New window', act: () => { const u = q('.browser input'); if (u && u.value) tap('.browser .toolbar > .btn:last-child')(); else S.api.toast('Open a page first.'); } },
        { icon: 'bookmarks', label: 'Bookmarks', act: tap('.browser .toolbar > .btn:first-child') },
        { icon: 'refresh', label: 'Refresh', act: () => { if (!fr) return; if (fr.getAttribute('src')) fr.src = fr.getAttribute('src'); else fr.srcdoc = fr.srcdoc; } },
        { icon: 'back', label: 'Back', act: go(-1) },
        { icon: 'fwd', label: 'Forward', act: go(1) },
      ];
    }
    if (app === 'notepad') {
      const b = [...view.querySelectorAll('.notepad .toolbar .btn')];
      return [{ icon: 'new', label: 'New note', act: tap(b[0]) }, { icon: 'save', label: 'Save', act: tap(b[1]) }, { icon: 'download', label: 'Download', act: tap(b[2]) }];
    }
    if (app === 'files') {
      const b = [...view.querySelectorAll('.explorer aside button')];
      return [{ icon: 'folder', label: 'Documents', act: tap(b[0]) }, { icon: 'folder', label: 'Applications', act: tap(b[1]) }, { icon: 'phone', label: 'Phone', act: tap(b[2]) }];
    }
    if (app === 'calendar') {
      const seg = [...view.querySelectorAll('.ca-head .ap-seg button')];
      const it = [{ icon: 'today', label: 'Today', act: tap('.ca-today') }];
      seg.forEach(b => { if (!b.classList.contains('on')) it.push({ icon: /agenda/i.test(b.textContent) ? 'agenda' : 'today', label: b.textContent.trim(), act: tap(b) }); });
      if (fab) it.push({ icon: 'add', label: 'New event', act: tap(fab) });
      return it;
    }
    if (app === 'calc') return [{ icon: 'clear', label: 'Clear history', act: () => view._p9clear && view._p9clear() }];
    if (app === 'clock') return [{ icon: 'today', label: 'Alarms', act: alarmsDialog }];
    if (fab) return [{ icon: 'compose', label: app === 'messages' || app === 'mail' ? 'Compose' : fab.getAttribute('aria-label') || 'New', act: tap(fab) }];
    return [];
  }

  /* ---------- quick search box: slides down over the current screen ---------- */
  function qsb() {
    if (!S || st('on-lock')) return;
    const { api, screen, h } = { ...S, h: S.api.h };
    closeOverlays();
    const input = h('input', { class: 'p9-qsb-in', type: 'text', placeholder: 'Search', 'aria-label': 'Search', autocomplete: 'off', spellcheck: 'false', enterkeyhint: 'search' });
    const list = h('div', { class: 'p9-qsb-list', role: 'listbox' });
    const fill = () => {
      const v = input.value.trim().toLowerCase();
      const ids = Object.keys(api.APPS).filter(id => !['computer', 'trash'].includes(id) && (!v || nameOf(api, id).toLowerCase().includes(v)));
      const rows = (v ? ids.slice(0, 5) : ['browser', 'messages', 'mail', 'maps'].filter(id => api.APPS[id])).map(id => h('button', { class: 'p9-qsb-row', type: 'button', role: 'option', html: `<span class="ic">${ART[id] || ''}</span>`, onclick: () => { closeOverlays(); api.Phone.open(id); } }, h('span', {}, nameOf(api, id))));
      if (v) rows.unshift(h('button', { class: 'p9-qsb-row p9-qsb-web', type: 'button', html: `<span class="ic">${MAG}</span>`, onclick: () => { closeOverlays(); webSearch(input.value.trim()); } }, h('span', {}, 'Search the web for “' + input.value.trim() + '”')));
      list.replaceChildren(...rows);
    };
    input.addEventListener('input', fill);
    const form = h('form', { class: 'p9-qsb-bar', onsubmit: e => { e.preventDefault(); const v = input.value.trim(); if (!v) return; closeOverlays(); webSearch(v); } },
      h('span', { class: 'p9-qsb-field' }, h('span', { class: 'p9-sw-mark', html: MARK }), input), h('button', { class: 'p9-sw-btn', type: 'submit', 'aria-label': 'Search', html: MAG }));
    const wrap = h('div', { class: 'p9-qsb', onclick: e => { if (e.target === wrap) closeOverlays(); } }, form, list);
    fill();
    screen.append(wrap);
    setTimeout(() => input.focus({ preventScroll: true }), 80);
  }
  function webSearch(q) {
    S.api.Phone.open('browser');
    const v = topView();
    const u = v && v.querySelector('.browser input'), f = v && v.querySelector('.browser form');
    if (u && f && q) { u.value = q; f.requestSubmit(); }
  }

  /* ---------- the power key: short press turns the screen off, hold for "Phone options" ---------- */
  function screenOff(kind) {
    if (!S) return;
    const { api, screen } = S;
    closeOverlays();
    if (kind === 'off') api.Phone.relock(); else if (!st('on-lock')) api.Phone.relock();
    const black = api.h('div', { class: 'p9-off' + (kind === 'off' ? ' p9-shutdown' : ''), role: 'button', 'aria-label': kind === 'off' ? 'Power on' : 'Wake the screen' },
      kind === 'off' ? api.h('span', {}, 'Shutting down…') : null);
    black.onclick = () => wake();
    screen.append(black);
    if (kind === 'off') setTimeout(() => { const t = black.querySelector('span'); if (t) t.remove(); }, 1600);
  }
  function wake() {
    if (!S) return false;
    const b = S.screen.querySelector('.p9-off');
    if (!b) return false;
    if (b.classList.contains('p9-shutdown')) { S.api.start(ID); return true; }
    b.remove();
    return true;
  }
  function powerDialog() {
    if (!S || wake()) return;
    const { api, stage } = S;
    const silent = stage.classList.contains('p9-silent'), plane = stage.classList.contains('plane');
    dialog('Phone options', MENU_IC.phone, [
      { label: 'Silent mode', sub: silent ? 'Sound is OFF' : 'Sound is ON', icon: 'silent', act: () => S.setSilent && S.setSilent(!silent) },
      { label: 'Airplane mode', sub: plane ? 'Airplane mode is ON' : 'Airplane mode is OFF', icon: 'plane', act: () => { const t = S.screen.querySelector('.qtile[data-k="plane"]'); if (t) t.click(); } },
      { label: 'Power off', icon: 'power', act: () => screenOff('off') },
    ]);
  }
  function powerKey(api, device) {
    const b = api.h('button', { class: 'p9-power-key', type: 'button', 'aria-label': 'Power (hold for phone options)' });
    let t = 0, held = false;
    b.addEventListener('pointerdown', () => { held = false; t = setTimeout(() => { held = true; powerDialog(); }, 600); });
    const off = () => clearTimeout(t);
    b.addEventListener('pointerup', off); b.addEventListener('pointerleave', off); b.addEventListener('pointercancel', off);
    b.addEventListener('click', () => { if (held) { held = false; return; } if (!wake()) screenOff('sleep'); });
    b.addEventListener('contextmenu', e => e.preventDefault());
    device.append(b);
  }
  function alarmsDialog() {
    dialog('Alarms', SB.alarm, [
      { label: '7:00 AM', sub: 'Mon, Tue, Wed, Thu, Fri', act: () => S.api.toast('Alarm set for 7:00 AM.') },
      { label: '9:30 AM', sub: 'Sat, Sun (off)', act: () => S.api.toast('Alarm set for 9:30 AM.') },
      { label: 'Add alarm', act: () => S.api.toast('Alarm set for 14 hours and 2 minutes from now.') },
    ]);
  }

  /* ---------- the status bar pulls the window shade down with the finger ---------- */
  function shadePull(api, screen, stage) {
    const shade = screen.querySelector('.p-shade');
    const follow = (y0, startOpen, e) => {
      const H = shade.offsetHeight; let dy = 0, drag = false;
      const hold = startOpen ? 0 : setTimeout(() => { if (!drag) { done(); powerDialog(); } }, 750);
      const pos = () => Math.max(-H, Math.min(0, startOpen ? dy : dy - H + 30));
      const mv = ev => {
        dy = ev.clientY - y0;
        if (!drag && Math.abs(dy) > 8) { drag = true; clearTimeout(hold); shade.style.transition = 'none'; shade.style.visibility = 'visible'; stage.classList.add('p9-pulling'); }
        if (drag) shade.style.transform = `translateY(${pos()}px)`;
      };
      const up = () => {
        done();
        if (!drag) return;
        shade._p9moved = true; setTimeout(() => { shade._p9moved = false; }, 60);
        const open = startOpen ? dy > -H * .3 : dy > Math.min(120, H * .3);
        void shade.offsetHeight;
        shade.style.transition = ''; shade.style.transform = ''; shade.style.visibility = '';
        stage.classList.remove('p9-pulling');
        api.Phone.toggleShade(open);
      };
      const done = () => { clearTimeout(hold); window.removeEventListener('pointermove', mv); window.removeEventListener('pointerup', up); window.removeEventListener('pointercancel', up); };
      window.addEventListener('pointermove', mv); window.addEventListener('pointerup', up); window.addEventListener('pointercancel', up);
      void e;
    };
    screen.addEventListener('pointerdown', e => {
      if (e.button > 0 || !active()) return;
      const r = screen.getBoundingClientRect();
      if (e.clientY - r.top > 30 || e.target.closest('.p-shade, .p9-menu, .p9-dlg, .p9-qsb, .p9-off')) return;
      e.stopPropagation(); // the shared pull opens on release, even on a plain tap
      if (st('on-lock') || st('shade-open')) return;
      closeOverlays();
      follow(e.clientY, false, e);
    }, true);
    const grip = shade.querySelector('.shade-handle');
    if (grip) grip.addEventListener('pointerdown', e => { if (e.button > 0) return; e.stopPropagation(); follow(e.clientY, true, e); });
  }

  /* ---------- apps dressed the way that phone had them ---------- */
  const vis = (el, on) => { if (el) el.style.display = on ? '' : 'none'; };
  function calcEval(str) {
    const toks = str.replace(/[+−×÷]+$/, '').match(/\d*\.?\d+|\d+\.|[+−×÷]/g) || [];
    const nums = [], ops = []; let neg = false, want = true;
    for (const t of toks) {
      if (want) { if (t === '−') { neg = !neg; continue; } if ('+×÷'.includes(t)) return 'Error'; nums.push((neg ? -1 : 1) * parseFloat(t)); neg = false; want = false; }
      else { ops.push(t); want = true; }
    }
    if (!nums.length) return '';
    const n2 = [nums[0]], o2 = [];
    ops.forEach((o, k) => { const b = nums[k + 1]; if (b === undefined) return; if (o === '×') n2.push(n2.pop() * b); else if (o === '÷') n2.push(n2.pop() / b); else { o2.push(o); n2.push(b); } });
    let r = n2[0];
    o2.forEach((o, k) => { r = o === '+' ? r + n2[k + 1] : r - n2[k + 1]; });
    if (!isFinite(r)) return 'Error';
    return String(+r.toPrecision(12)).replace('-', '−');
  }
  function dressCalc(api, view, body) {
    const old = body.querySelector('.calc');
    if (!old || body.querySelector('.p9-calc')) return;
    const { h } = api, OPS = '+−×÷';
    let expr = '', done = false;
    const disp = h('div', { class: 'p9-calc-disp', 'aria-live': 'polite' });
    const show = () => { disp.textContent = expr; disp.scrollLeft = disp.scrollWidth; };
    const press = k => {
      if (k === 'DEL') { expr = done || expr === 'Error' ? '' : expr.slice(0, -1); done = false; }
      else if (k === 'CLR') { expr = ''; done = false; }
      else if (k === '=') { if (!expr) return; expr = calcEval(expr); done = true; }
      else if (OPS.includes(k)) { if (expr === 'Error') expr = ''; if (!expr && k !== '−') return; if (OPS.includes(expr.slice(-1))) expr = expr.slice(0, -1); expr += k; done = false; }
      else {
        if (done || expr === 'Error') expr = '';
        done = false;
        if (k === '.') { const last = expr.split(/[+−×÷]/).pop(); if (last.includes('.')) return; if (!last) expr += '0'; }
        expr += k;
      }
      show();
    };
    let t = 0, held = false;
    const del = h('button', { class: 'p9-calc-del', type: 'button', 'aria-label': 'Delete (hold to clear)' }, 'DELETE');
    del.addEventListener('pointerdown', () => { held = false; t = setTimeout(() => { held = true; press('CLR'); }, 550); });
    ['pointerup', 'pointerleave', 'pointercancel'].forEach(ev => del.addEventListener(ev, () => clearTimeout(t)));
    del.addEventListener('click', () => { if (held) { held = false; return; } press('DEL'); });
    const rows = [['7', '8', '9', '÷'], ['4', '5', '6', '×'], ['1', '2', '3', '−'], ['.', '0', '=', '+']];
    const keys = h('div', { class: 'p9-calc-keys' }, rows.flat().map(k => h('button', { class: 'p9-ck' + (OPS.includes(k) ? ' op' : ''), type: 'button', onclick: () => press(k) }, k)));
    vis(old, false);
    body.append(h('div', { class: 'p9-calc' }, h('div', { class: 'p9-calc-top' }, disp, del), keys));
    view._p9clear = () => { expr = ''; done = false; show(); api.toast('History cleared.'); };
    body.addEventListener('keydown', e => {
      const map = { '*': '×', '/': '÷', '-': '−', '+': '+', Enter: '=', '=': '=', Escape: 'CLR', Backspace: 'DEL', Delete: 'CLR', '.': '.' };
      const k = /^\d$/.test(e.key) ? e.key : map[e.key];
      if (!k) return;
      e.preventDefault(); e.stopImmediatePropagation(); press(k);
    }, true);
  }
  const MUSIC_IC = MI('<path d="M9 17.5V6l10-2v11.5"/><circle cx="6.8" cy="17.5" r="2.4"/><circle cx="16.8" cy="15.5" r="2.4"/>');
  function dressClock(api, view, body) {
    if (body.querySelector('.p9-dclock')) return;
    const { h } = api;
    [...body.children].forEach(c => vis(c, false));
    const btn = (ic, label, act) => h('button', { class: 'p9-dc-btn', type: 'button', html: ic, 'aria-label': label, onclick: act }, h('span', {}, label));
    body.append(h('div', { class: 'p9-dclock' },
      h('div', { class: 'p9-dc-main' }, h('div', { class: 'p9-dc-time' }), h('div', { class: 'p9-dc-date' }), h('div', { class: 'p9-dc-alarm', html: `${SB.alarm}<span>Thu 7:00 AM</span>` })),
      h('nav', { class: 'p9-dc-bar' },
        btn(SB.alarm, 'Alarms', alarmsDialog), btn(MENU_IC.wallpaper, 'Gallery', () => api.Phone.open('photos')),
        btn(MUSIC_IC, 'Music', () => api.Phone.open('music')), btn(MENU_IC.home, 'Home', () => api.Phone.home()))));
    paintClock();
  }
  function dressFiles(api, view) {
    const map = { 'This PC': 'Phone', 'Computer': 'Phone', 'Local Disk (C:)': 'SD card', 'Hard Disk': 'SD card', 'Recycle Bin': 'Trash' };
    const fix = () => view.querySelectorAll('.file span, .fx-path, .ab-title, aside span').forEach(n => { const t = map[n.textContent]; if (t) n.textContent = t; });
    fix();
    new MutationObserver(fix).observe(view, { childList: true, subtree: true, characterData: true });
  }
  function dressBrowser(api, view) {
    const f = view.querySelector('.browser form');
    if (f && !f.querySelector('.p9-fav')) f.prepend(api.h('span', { class: 'p9-fav', html: ART.browser }));
    const u = view.querySelector('.browser input');
    if (u) u.placeholder = 'Search or type URL';
  }
  const CAT_IC = {
    eras: MI('<rect x="3.5" y="4.5" width="17" height="12" rx="2.5"/><circle cx="12" cy="10.5" r="2"/><path d="M9 20h6"/>'),
    wireless: PW.wifi, call: MENU_IC.phone, sound: MI('<path d="M4 9.5h3.5l5-4.5v14l-5-4.5H4z"/><path d="M16 9a4.5 4.5 0 0 1 0 6M18.5 6.5a8 8 0 0 1 0 11"/>'),
    display: PW.bright, location: PW.loc, apps: MI('<rect x="4" y="4" width="6.5" height="6.5" rx="1"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1"/>'),
    accounts: PW.sync, privacy: MI('<rect x="5" y="10.5" width="14" height="10" rx="1.5"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5"/>'),
    storage: MI('<path d="M7 3.5h8l3 3v14H7z"/><path d="M10 3.5v3M12.5 3.5v3M15 3.5v3"/>'),
    language: MI('<path d="M4 19l5-14 5 14M5.8 14h6.4"/><path d="M15 9.5h6M18 7.5v2c0 4-1.5 7-4 9M16 13c1 2.5 3 4.5 5 5.5"/>'),
    access: MI('<circle cx="12" cy="4.8" r="1.8"/><path d="M5 8.5l7 1.5 7-1.5M12 10v4.5l-3 6M12 14.5l3 6"/>'),
    date: MENU_IC.today, about: MI('<circle cx="12" cy="12" r="8.5"/><path d="M12 11v5.5M12 7.6v.01"/>'),
  };
  function dressSettings(api, view, body) {
    const set = body.querySelector('.settings');
    if (!set || body.querySelector('.p9-cats')) return;
    const { h } = api, scr = S.screen, title = view.querySelector('.ab-title');
    const cats = h('div', { class: 'p9-cats' }), sub = h('div', { class: 'p9-sub' });
    const show = (which, name) => { vis(cats, which === cats); vis(sub, which === sub); vis(set, which === set); title.textContent = name; body.scrollTop = 0; };
    view._p9back = () => { if (cats.style.display !== 'none') return false; show(cats, 'Settings'); return true; };
    const row = (ic, label, small, act) => h('button', { class: 'p9-row', type: 'button', html: ic ? `<span class="p9-row-ic">${ic}</span>` : '', onclick: act }, h('span', { class: 'p9-row-txt' }, h('b', {}, label), small ? h('small', {}, small) : null));
    const chk = (label, small, get, put) => {
      const i = h('input', { type: 'checkbox' }); i.checked = !!get();
      i.onchange = () => { put(i.checked); if (S.power && S.power._paint) S.power._paint(); };
      return h('label', { class: 'p9-row p9-chk' }, h('span', { class: 'p9-row-txt' }, h('b', {}, label), small ? h('small', {}, small) : null), i);
    };
    const info = (label, small) => h('div', { class: 'p9-row p9-info' }, h('span', { class: 'p9-row-txt' }, h('b', {}, label), small ? h('small', {}, small) : null));
    const head = t => h('div', { class: 'p9-sec' }, t);
    const tile = k => scr.querySelector(`.qtile[data-k="${k}"]`);
    const tileOn = k => () => { const t = tile(k); return t && t.classList.contains('on'); };
    const tileSet = k => v => { const t = tile(k); if (t && t.classList.contains('on') !== v) t.click(); };
    const flag = (key, def) => [() => api.store.get(key, def), v => api.store.set(key, v)];
    const page = (name, nodes) => () => { sub.replaceChildren(...nodes()); show(sub, name); };
    /* Glass effects (glassfx.js), saved for this era: the row shows the level, a tap opens the three choices */
    const glassRow = () => {
      const G = window.ErrorOSGlassFx; if (!G) return null;
      const r = row('', 'Glass effects', ' ', e => { const b = e.currentTarget.getBoundingClientRect(); G.pick(b.left + 24, b.top + 12); });
      const sm = r.querySelector('small');
      return G.control(r, () => { sm.textContent = G.summary(); });
    };
    const bright = () => scr.querySelector('.qs-bright input');
    const list = [
      ['eras', 'Eras', 'Pick another desktop or phone', () => show(set, 'Eras')],
      ['wireless', 'Wireless & networks', 'Manage Wi-Fi, Bluetooth, airplane mode', page('Wireless & networks', () => [
        chk('Airplane mode', 'Disable all wireless connections', tileOn('plane'), tileSet('plane')),
        chk('Wi-Fi', 'Turn on Wi-Fi', tileOn('wifi'), tileSet('wifi')),
        chk('Bluetooth', 'Turn on Bluetooth', tileOn('bt'), tileSet('bt')),
        info('Mobile networks', 'Set options for roaming, networks')])],
      ['call', 'Call settings', 'Set up voicemail, call forwarding, call waiting', page('Call settings', () => [
        info('Voicemail service', 'My carrier'), info('Fixed Dialing Numbers', 'Off'), chk('Call waiting', 'Notify me of incoming calls during a call', ...flag('p9cw', true))])],
      ['sound', 'Sound', 'Silent mode, ringer volume', page('Sound', () => [
        head('General'), chk('Silent mode', 'Silence all sounds except media & alarms', () => S.stage.classList.contains('p9-silent'), v => S.setSilent && S.setSilent(v)),
        chk('Vibrate', 'Vibrate for incoming calls', ...flag('p9vib', true)),
        head('Feedback'), chk('Audible touch tones', 'Play tones when using dial pad', ...flag('p9dtmf', true)),
        chk('Audible selection', 'Play sound when making screen selection', ...flag('p9click', false))])],
      ['display', 'Display', 'Brightness, animation, screen timeout', page('Display', () => {
        const r = h('input', { type: 'range', min: 20, max: 100, 'aria-label': 'Brightness' });
        const b = bright(); r.value = b ? b.value : 100;
        r.oninput = () => { const q = bright(); if (q) { q.value = r.value; q.dispatchEvent(new Event('input', { bubbles: true })); } if (S.power && S.power._paint) S.power._paint(); };
        return [h('label', { class: 'p9-row p9-range' }, h('span', { class: 'p9-row-txt' }, h('b', {}, 'Brightness')), r),
          chk('Animation', 'Show animation when opening & closing windows', () => !api.store.get('noMotion', false), v => { api.store.set('noMotion', !v); document.body.classList.toggle('no-motion', !v); }),
          info('Screen timeout', 'Screen turns off after 1 minute'), glassRow()];
      })],
      ['location', 'Location & security', 'Set My Location, screen unlock, SIM card lock', page('Location & security', () => [
        head('My Location'), chk('Use wireless networks', 'Location seen in applications', ...flag('p9wnet', true)),
        chk('Use GPS satellites', 'Accurate to street level', tileOn('loc'), tileSet('loc')),
        head('Screen unlock'), info('Set up screen lock', 'Lock screen with a pattern, PIN, or password')])],
      ['apps', 'Applications', 'Manage applications, set up quick launch shortcuts', () => api.Phone.open('files', 'apps')],
      ['accounts', 'Accounts & sync', 'General sync settings', page('Accounts & sync', () => [
        chk('Background data', 'Applications can sync, send, and receive data at any time', ...flag('p9bg', true)),
        chk('Auto-sync', 'Applications sync data automatically', ...flag('p9sync', true))])],
      ['privacy', 'Privacy', 'Backup & restore, factory data reset', page('Privacy', () => [
        chk('Back up my data', 'Back up settings to this browser', () => true, () => {}),
        row('', 'Factory data reset', 'Erases all data on phone', () => { const b = set.querySelector('section:last-child .btn'); if (b) b.click(); })])],
      ['storage', 'SD card & phone storage', 'Unmount SD card, view available storage', page('SD card & phone storage', () => {
        let used = 0; try { Object.keys(localStorage).forEach(k => { if (k.startsWith('deskera.')) used += (localStorage.getItem(k) || '').length; }); } catch (e) { /* private mode */ }
        return [head('SD card'), info('Total space', '1.83GB'), info('Available space', (1830 - used / 1048576).toFixed(0) + 'MB'), head('Internal phone storage'), info('Available space', '146MB')];
      })],
      ['language', 'Language & keyboard', 'Set locale (language and region), text input', page('Language & keyboard', () => [info('Select language', 'English (United States)'), info('Text settings', 'On-screen keyboard')])],
      ['access', 'Accessibility', 'Manage accessibility options', page('Accessibility', () => [chk('Accessibility', 'Allow accessibility services', ...flag('p9acc', false))])],
      ['date', 'Date & time', 'Set date, time, time zone & format', page('Date & time', () => [
        chk('Automatic', 'Use network-provided values', () => true, () => {}),
        info('Select time zone', Intl.DateTimeFormat().resolvedOptions().timeZone || 'Local'),
        chk('Use 24-hour format', '1:00 pm', () => false, () => api.toast('This phone keeps the 12-hour clock.'))])],
      ['about', 'About phone', 'View legal info, phone status, software version', () => api.Phone.open('about')],
    ];
    cats.append(...list.map(([ic, label, small, act]) => row(CAT_IC[ic], label, small, act)));
    body.prepend(cats, sub);
    show(cats, 'Settings');
  }
  function dressApp(api, app, view, body) {
    if (app === 'calc') dressCalc(api, view, body);
    else if (app === 'clock') dressClock(api, view, body);
    else if (app === 'files') dressFiles(api, view);
    else if (app === 'browser') dressBrowser(api, view);
    else if (app === 'settings') dressSettings(api, view, body);
  }

  /* ---------- home pages ---------- */
  function centerPage(smooth) {
    if (!S) return;
    const p = S.pages;
    p.scrollTo({ left: p.clientWidth * 2, behavior: smooth && !S.api.reduced() ? 'smooth' : 'auto' });
  }
  function updateDots() {
    if (!S) return;
    const p = S.pages, n = p.children.length, i = Math.round(p.scrollLeft / Math.max(1, p.clientWidth));
    const dots = k => Array.from({ length: Math.min(2, k) }, () => '<i></i>').join('');
    S.prev.innerHTML = dots(i); S.next.innerHTML = dots(n - 1 - i);
  }

  function powerWidget(api, screen) {
    const tile = k => screen.querySelector(`.qtile[data-k="${k}"]`);
    const bright = () => screen.querySelector('.qs-bright input');
    let sync = api.store.get('p9sync', true);
    const state = k => {
      if (k === 'sync') return sync ? 'on' : 'off';
      if (k === 'bright') { const v = +(bright() ? bright().value : 100); return v >= 95 ? 'on' : v >= 60 ? 'mid' : 'off'; }
      const t = tile(k); return t && t.classList.contains('on') ? 'on' : 'off';
    };
    const labels = { wifi: 'Wi-Fi', bt: 'Bluetooth', loc: 'GPS', sync: 'Sync', bright: 'Brightness' };
    const btns = Object.keys(labels).map(k => {
      const b = api.h('button', { class: 'p9-pw', type: 'button', 'data-k': k, 'aria-label': labels[k], html: `${PW[k]}<i class="p9-ind"></i>` });
      b.onclick = () => {
        if (k === 'sync') { sync = !sync; api.store.set('p9sync', sync); }
        else if (k === 'bright') { const r = bright(); if (r) { const v = +r.value; r.value = v >= 95 ? 40 : v >= 60 ? 100 : 70; r.dispatchEvent(new Event('input', { bubbles: true })); } }
        else { const t = tile(k); if (t) t.click(); }
        paint();
      };
      return b;
    });
    const paint = () => btns.forEach(b => { b.dataset.state = state(b.dataset.k); });
    const el = api.h('div', { class: 'p9-power', role: 'group', 'aria-label': 'Power control' }, btns);
    el._paint = paint;
    paint();
    return el;
  }

  /* ---------- the phone hook ---------- */
  function phone(api, era) {
    const { h, $, $$ } = api;
    const stage = $('#phonestage');
    if (!stage || !stage.classList.contains(ID)) return;
    const screen = $('.screen', stage);
    screen.insertAdjacentHTML('afterbegin', DEFS);
    stage.dataset.p9wall = String(api.store.get('p9wall', 0) % WALLS);
    S = { api, stage, screen };
    /* the glass never scrolls: focus or scrollIntoView must not push the status bar off the top */
    screen.addEventListener('scroll', () => { if (screen.scrollTop || screen.scrollLeft) { screen.scrollTop = 0; screen.scrollLeft = 0; } }, { passive: true });

    /* keys: the hardware row under the glass, and the strip shown when the screen fills a real phone */
    const hw = $('.hw-keys', stage);
    if (hw) hw.replaceChildren(...keyRow(api));
    const nav = $('.p-nav', screen);
    if (nav) { nav.replaceChildren(...keyRow(api)); nav.classList.add('p9-keys'); }

    /* status bar */
    const status = $('.p-status', screen);
    const left = $('.p-left', status);
    const nic = $('.p-notif-ic', left);
    if (nic) nic.innerHTML = `<span class="p9-st-usb">${SB.usb}</span><span class="p9-st-mail">${SB.mail}</span>`;
    const sig = $('.p-sig', status), wifi = $('.p-wifi', status);
    if (sig) sig.innerHTML = SB.sig;
    if (wifi) wifi.innerHTML = SB.wifi;
    $('.p-ic', status).prepend(h('span', { class: 'p9-st-silent', html: SB.silent }));

    /* lock screen: carrier, big clock with AM/PM, date, alarm line, "Screen locked", two-tab slider */
    const lock = $('.p-lock', screen);
    lock.prepend(h('div', { class: 'p9-lk-carrier' }, 'ErrorOS'));
    const date = $('.p-lock-date', lock);
    const msg = h('div', { class: 'p9-lk-msg', 'aria-live': 'polite' }, 'Screen locked');
    date.after(h('div', { class: 'p9-lk-status', html: `${SB.alarm}<span>Thu 7:00 AM</span>` }), msg);
    const bar = $('.slide-unlock', lock), knob = bar && $('.knob', bar);
    if (bar && knob) {
      knob.innerHTML = TAB.unlock;
      knob.setAttribute('role', 'button'); knob.setAttribute('aria-label', 'Unlock (drag to the right)');
      const tgtR = h('span', { class: 'p9-tgt p9-tgt-r', 'aria-hidden': 'true' }), tgtL = h('span', { class: 'p9-tgt p9-tgt-l', 'aria-hidden': 'true' });
      const sound = h('div', { class: 'p9-tab-r', role: 'button', tabindex: '0', 'aria-label': 'Sound (drag to the left)', 'data-hint': 'Sound off', html: TAB.soundOn });
      bar.append(tgtR, tgtL, sound);
      knob.addEventListener('pointerdown', () => bar.classList.add('p9-dragL'));
      const endL = () => bar.classList.remove('p9-dragL');
      knob.addEventListener('pointerup', endL); knob.addEventListener('pointercancel', endL);
      let msgT = 0;
      const toggleSound = () => {
        const silent = !stage.classList.contains('p9-silent');
        stage.classList.toggle('p9-silent', silent);
        sound.innerHTML = silent ? TAB.soundOff : TAB.soundOn;
        sound.dataset.hint = silent ? 'Sound on' : 'Sound off';
        msg.textContent = silent ? 'Sound is OFF' : 'Sound is ON';
        msg.classList.toggle('off', silent); msg.classList.add('toast');
        clearTimeout(msgT); msgT = setTimeout(() => { msg.textContent = 'Screen locked'; msg.classList.remove('toast', 'off'); }, 3500);
      };
      sound.addEventListener('pointerdown', e => {
        sound.setPointerCapture(e.pointerId);
        const x0 = e.clientX, max = bar.clientWidth - sound.offsetWidth;
        let dx = 0;
        bar.classList.add('p9-dragR'); sound.style.transition = 'none';
        const mv = ev => { dx = Math.max(-max, Math.min(0, ev.clientX - x0)); sound.style.transform = `translateX(${dx}px)`; };
        const up = () => {
          sound.removeEventListener('pointermove', mv); sound.removeEventListener('pointerup', up); sound.removeEventListener('pointercancel', up);
          bar.classList.remove('p9-dragR');
          if (dx < -max * .66) toggleSound();
          sound.style.transition = ''; sound.style.transform = '';
        };
        sound.addEventListener('pointermove', mv); sound.addEventListener('pointerup', up); sound.addEventListener('pointercancel', up);
      });
      sound.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggleSound(); } });
      S.setSilent = v => { if (v !== stage.classList.contains('p9-silent')) toggleSound(); };
    }

    /* home: five screens, search bar and clock on the middle one, the 2010 tray, screen dots */
    const home = $('.p-home', screen);
    const pages = $('.p-pages', home), center = $('.p-grid', pages);
    const search = $('.p-search', home), widget = $('.p-widget', home);
    search.innerHTML = `<span class="p9-sw-field"><span class="p9-sw-mark">${MARK}</span><span class="ps-txt">Search</span></span><span class="p9-sw-btn">${MAG}</span>`;
    search.setAttribute('aria-label', 'Search');
    search.onclick = () => qsb();
    const an = $('.w-analog', widget);
    if (an) an.innerHTML = CLOCK;
    widget.setAttribute('role', 'button'); widget.setAttribute('aria-label', 'Clock'); widget.tabIndex = 0;
    widget.onclick = () => api.Phone.open('clock');
    center.classList.add('p9-center');
    const icons = $$('.p-app-ic', center);
    const leftPage = h('div', { class: 'p-grid p9-left' }, powerWidget(api, screen), ['clock', 'calc', 'notepad', 'weather'].filter(id => api.APPS[id]).map(id => mkIcon(api, id)));
    const rightPage = h('div', { class: 'p-grid p9-right' }, icons.slice(4));
    center.prepend(search, widget);
    pages.prepend(h('div', { class: 'p-grid p9-empty' }), leftPage); pages.append(rightPage, h('div', { class: 'p-grid p9-empty' }));
    const prev = h('span', { class: 'p9-dots p9-prev', 'aria-hidden': 'true' }), next = h('span', { class: 'p9-dots p9-next', 'aria-hidden': 'true' });
    home.append(prev, next);
    Object.assign(S, { pages, prev, next, power: $('.p9-power', leftPage) });
    pages.addEventListener('scroll', updateDots, { passive: true });
    /* hold (or right-click) an empty spot of the Home screen: "Add to Home screen" */
    const bare = e => e.target.closest('.p-grid') && !e.target.closest('.p-app-ic, .p-widget, .p-search, .p9-power, button, a, input');
    const openAdd = () => { if (!S.screen.querySelector('.p9-dlg') && st('on-home') && !st('shade-open')) addDialog(); };
    let hold = 0, at = null;
    const drop = () => { clearTimeout(hold); hold = 0; };
    pages.addEventListener('contextmenu', e => { if (bare(e)) { e.preventDefault(); openAdd(); } });
    pages.addEventListener('pointerdown', e => { drop(); if (e.pointerType === 'mouse' || !bare(e)) return; at = [e.clientX, e.clientY]; hold = setTimeout(() => { hold = 0; openAdd(); }, 600); });
    pages.addEventListener('pointermove', e => { if (hold && Math.hypot(e.clientX - at[0], e.clientY - at[1]) > 10) drop(); });
    pages.addEventListener('pointerup', drop); pages.addEventListener('pointercancel', drop);
    pages.addEventListener('scroll', drop, { passive: true });
    const drBtn = $('.p-drawer-btn', home);
    if (drBtn) { $('.ic', drBtn).innerHTML = ALLAPPS; }
    $$('.p-app-ic[data-app]', home).forEach(b => dress(b, api));
    requestAnimationFrame(() => { centerPage(false); updateDots(); });
    centerPage(false);

    /* app drawer: black 4-column grid, sorted by the labels we show, a Home tab at the bottom */
    const drawer = $('.p-drawer', screen);
    if (drawer) {
      const grid = $('.dr-grid', drawer);
      const sortGrid = () => {
        $$('.p-app-ic', grid).forEach(b => dress(b, api));
        const kids = $$('.p-app-ic', grid);
        const sorted = kids.slice().sort((a, b) => $('.lbl', a).textContent.localeCompare($('.lbl', b).textContent));
        if (sorted.some((k, i) => k !== kids[i])) grid.append(...sorted);
      };
      sortGrid();
      new MutationObserver(() => { if (!grid.querySelector('.p-app-ic:not([data-p9])')) return; sortGrid(); }).observe(grid, { childList: true });
      const close = $('.dr-close', drawer);
      if (close) { close.innerHTML = KEY.home; close.setAttribute('aria-label', 'Home'); }
    }

    /* notification shade: carrier + Clear, "Ongoing" and "Notifications" sections, the grip at the bottom */
    const shade = $('.p-shade', screen);
    const head = $('.qs-head', shade);
    const clear = h('button', { class: 'p9-clear', type: 'button' }, 'Clear notifications');
    head.append(h('span', { class: 'p9-sh-carrier' }, 'ErrorOS'), clear);
    const list = $('.p-notifs', shade);
    const latest = $('.pn-title', list);
    const now = fmtTime(new Date());
    $$('.p-notif', list).forEach((n, i) => {
      const app = (api.NOTIFS[i] || {}).app;
      const ic = $('.pn-ic', n);
      if (ic && ART[app]) ic.innerHTML = ART[app];
      const w = $('.pn-when', n); if (w) w.textContent = now;
    });
    const ongoing = h('button', { class: 'p-notif p9-ongoing', type: 'button', html: `<span class="pn-ic p9-usb-ic">${SB.usb}</span>`, onclick: () => api.Phone.open('files') },
      h('span', { class: 'pn-body' }, h('b', {}, 'USB connected'), h('span', { class: 'pn-text' }, 'Select to copy files to/from your computer.')));
    const none = h('div', { class: 'pn-title p9-none' }, 'No notifications');
    list.prepend(h('div', { class: 'pn-title p9-ongoing-t' }, 'Ongoing'), ongoing);
    latest.before(none);
    clear.onclick = () => {
      $$('.p-notif:not(.p9-ongoing)', list).forEach(n => n.remove());
      stage.classList.add('p9-cleared');
    };
    const grip = $('.shade-handle', shade);
    if (grip) { grip.setAttribute('role', 'button'); grip.setAttribute('aria-label', 'Close notifications'); grip.onclick = () => { if (!shade._p9moved) api.Phone.toggleShade(false); }; }

    /* recent apps (hold Home): a small dark dialog of up to six icons; dressed as soon as it appears */
    new MutationObserver(muts => {
      for (const m of muts) m.addedNodes.forEach(node => {
        if (node.nodeType !== 1) return;
        if (node.classList.contains('p-recents')) dressRecents(api, node);
        if (node.classList.contains('p-appview')) closeOverlays();
      });
    }).observe(screen, { childList: true });

    shadePull(api, screen, stage);
    const device = $('.device', stage);
    if (device) powerKey(api, device);

    paintClock();
  }

  function dressRecents(api, rec) {
    const { h, $, $$ } = api;
    const byName = {};
    Object.keys(api.APPS).forEach(id => { byName[api.APPS[id].name] = id; });
    const cards = $$('.rcard', rec);
    const grid = h('div', { class: 'p9-rec-grid' });
    cards.forEach((c, i) => {
      const nm = $('header span', c), id = nm && byName[nm.textContent];
      if (i >= 6 || !id) { c.remove(); return; }
      c.innerHTML = `<span class="ic">${ART[id] || ''}</span><span class="lbl">${nameOf(api, id)}</span>`;
      grid.append(c);
    });
    const box = h('div', { class: 'p9-rec', role: 'dialog', 'aria-label': 'Recent' }, h('div', { class: 'p9-rec-title' }, 'Recent'));
    if (grid.children.length) box.append(grid);
    else box.append(h('p', { class: 'p9-rec-empty' }, 'No recent applications.'));
    $$('.empty', rec).forEach(e => e.remove());
    rec.prepend(box);
  }

  /* AM/PM next to the clocks, the long date in the status bar while the shade is open */
  function paintClock() {
    const stage = active();
    if (!stage) return;
    const d = new Date();
    const t = stage.querySelector('.p-status .p-time'), lt = stage.querySelector('.p-lock-time'), l = stage.querySelector('.p-status .p-left');
    if (t && t.dataset.ampm !== ampm(d)) t.dataset.ampm = ampm(d);
    if (lt && lt.dataset.ampm !== ampm(d)) lt.dataset.ampm = ampm(d);
    const long = d.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
    if (l && l.dataset.date !== long) l.dataset.date = long;
    if (S && S.power && S.stage === stage && S.power._paint) S.power._paint();
    stage.querySelectorAll('.p9-dclock').forEach(c => {
      const tm = c.querySelector('.p9-dc-time'), dt = c.querySelector('.p9-dc-date');
      const hm = fmtTime(d).replace(/\s?[AP]M$/i, '');
      if (tm && tm.dataset.v !== hm + ampm(d)) { tm.dataset.v = hm + ampm(d); tm.innerHTML = `${hm}<small>${ampm(d)}</small>`; }
      const ds = d.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
      if (dt && dt.textContent !== ds) dt.textContent = ds;
    });
  }

  if (!window.__era_p2009) {
    window.__era_p2009 = true;
    setInterval(paintClock, 1000);
    /* Escape closes our menus first, like Back */
    window.addEventListener('keydown', e => {
      if (!active() || e.key !== 'Escape') return;
      if (closeOverlays()) { e.stopImmediatePropagation(); e.preventDefault(); }
    }, true);
    /* The keyguard keeps the status bar from being pulled down */
    window.addEventListener('pointerdown', e => {
      const stage = active();
      if (!stage || !stage.classList.contains('on-lock')) return;
      const scr = stage.querySelector('.screen');
      if (!scr || !scr.contains(e.target) || e.target.closest('.p-lock-bottom')) return;
      const r = scr.getBoundingClientRect();
      if (e.clientY - r.top < 44) e.stopPropagation();
    }, true);
    /* Apps: period names in the title bar */
    document.addEventListener('deskera:phone-app', e => {
      if (!active() || !S) return;
      const { app, el } = e.detail || {};
      const t = el && el.querySelector('.ab-title');
      if (t && NAMES[app]) t.textContent = NAMES[app];
      if (el && e.detail.body) dressApp(S.api, app, el, e.detail.body);
    });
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
