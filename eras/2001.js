/* ErrorOS era 2001 "Hills": hooks that dress the shared desktop like the real thing.
   Original artwork only; every name on screen is ErrorOS's own. */
(() => {
  'use strict';
  const isEra = () => document.body.classList.contains('era-2001');
  const api = () => window.ErrorOS;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const S = (body, vb = '0 0 24 24', cls = '') => `<svg viewBox="${vb}"${cls ? ` class="${cls}"` : ''} aria-hidden="true">${body}</svg>`;
  const h = (...a) => api().h(...a);

  /* ---------- shared gradients (one always-rendered sprite so every icon can use them) ---------- */
  const DEFS = `<svg id="xp-defs" width="0" height="0" style="position:absolute;width:0;height:0;overflow:hidden" aria-hidden="true" focusable="false"><defs>
    <linearGradient id="xpg-bin" x1="0" x2="1"><stop offset="0" stop-color="#8ea7c1"/><stop offset=".38" stop-color="#f2f7fc"/><stop offset=".72" stop-color="#c7d6e6"/><stop offset="1" stop-color="#7d95ae"/></linearGradient>
    <radialGradient id="xpg-grn" cx=".35" cy=".28" r=".8"><stop offset="0" stop-color="#c4f5ad"/><stop offset=".45" stop-color="#47b530"/><stop offset="1" stop-color="#1b7a13"/></radialGradient>
    <linearGradient id="xpg-fold" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff3b0"/><stop offset="1" stop-color="#ebbd3a"/></linearGradient>
    <linearGradient id="xpg-foldb" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f6d460"/><stop offset="1" stop-color="#d39a16"/></linearGradient>
    <linearGradient id="xpg-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2f6fd8"/><stop offset=".7" stop-color="#9ccbff"/><stop offset="1" stop-color="#d7ecff"/></linearGradient>
    <radialGradient id="xpg-info" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#d7ebff"/><stop offset=".5" stop-color="#3584ea"/><stop offset="1" stop-color="#0b47b6"/></radialGradient>
    <radialGradient id="xpg-err" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#ffb7a3"/><stop offset=".5" stop-color="#e53a1b"/><stop offset="1" stop-color="#a5160a"/></radialGradient>
    <linearGradient id="xpg-mon" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a6d6ff"/><stop offset="1" stop-color="#2266d4"/></linearGradient>
    <linearGradient id="xpg-spk" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#9aa6b8"/></linearGradient>
    <linearGradient id="xpg-or" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fde58a"/><stop offset=".55" stop-color="#f2a91b"/><stop offset="1" stop-color="#d27606"/></linearGradient>
    <linearGradient id="xpg-red" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f7a084"/><stop offset=".55" stop-color="#e2421c"/><stop offset="1" stop-color="#b3280c"/></linearGradient>
    <radialGradient id="xpg-petal" cx=".5" cy=".85" r=".9"><stop offset="0" stop-color="#ffd36b"/><stop offset=".5" stop-color="#ff7a1f"/><stop offset="1" stop-color="#e2410f"/></radialGradient>
    <radialGradient id="xpg-sun" cx=".4" cy=".35" r=".7"><stop offset="0" stop-color="#fff6c2"/><stop offset=".6" stop-color="#ffc928"/><stop offset="1" stop-color="#e79a06"/></radialGradient>
    <radialGradient id="xpg-globe" cx=".38" cy=".32" r=".75"><stop offset="0" stop-color="#d4efff"/><stop offset=".45" stop-color="#3d95ec"/><stop offset="1" stop-color="#0b47a8"/></radialGradient>
    <linearGradient id="xpg-land" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9be05c"/><stop offset="1" stop-color="#2e8a1c"/></linearGradient>
    <linearGradient id="xpg-env" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fffef6"/><stop offset="1" stop-color="#e6dcb8"/></linearGradient>
    <linearGradient id="xpg-steel" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fbfcfd"/><stop offset=".5" stop-color="#d5dbe3"/><stop offset="1" stop-color="#9aa5b4"/></linearGradient>
    <linearGradient id="xpg-paper" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#dfe6ef"/></linearGradient>
    <linearGradient id="xpg-blue" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8cc2ff"/><stop offset=".5" stop-color="#2f78e4"/><stop offset="1" stop-color="#1650bf"/></linearGradient>
    <linearGradient id="xpg-bub" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#bcd7ff"/></linearGradient>
    <linearGradient id="xpg-bub2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c9f5ae"/><stop offset="1" stop-color="#4fb32f"/></linearGradient>
    <radialGradient id="xpg-cd" cx=".5" cy=".5" r=".5"><stop offset=".2" stop-color="#f4f7fb"/><stop offset=".55" stop-color="#cfdcee"/><stop offset=".75" stop-color="#e9dcff"/><stop offset=".9" stop-color="#cdeefa"/><stop offset="1" stop-color="#a9b8cc"/></radialGradient>
    <linearGradient id="xpg-beige" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fbf8ee"/><stop offset="1" stop-color="#d2c9ae"/></linearGradient>
    <linearGradient id="xpg-wood" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e8b36a"/><stop offset="1" stop-color="#9a5f1e"/></linearGradient>
  </defs></svg>`;
  const ensureDefs = () => { if (!document.getElementById('xp-defs')) document.body.insertAdjacentHTML('afterbegin', DEFS); };

  /* ---------- icons (original artwork in the era's glossy style) ---------- */
  const FOLDER = '<path d="M2 7a1.5 1.5 0 0 1 1.5-1.5h5l2 2h9A1.5 1.5 0 0 1 21 9v10a1.5 1.5 0 0 1-1.5 1.5h-16A1.5 1.5 0 0 1 2 19z" fill="url(#xpg-foldb)" stroke="#b07d10" stroke-width=".7"/><path d="M2 10.2h19V19a1.5 1.5 0 0 1-1.5 1.5h-16A1.5 1.5 0 0 1 2 19z" fill="url(#xpg-fold)" stroke="#c99a1e" stroke-width=".5"/>';
  const I = {
    trash: S('<path d="M6.5 8.5h19l-2.1 18.6a2 2 0 0 1-2 1.8H10.6a2 2 0 0 1-2-1.8z" fill="url(#xpg-bin)" stroke="#5b7590" stroke-width=".9"/><path d="M10.5 11.5l.9 15M13.2 11.5l.4 15.6M16 11.5v15.8M18.8 11.5l-.4 15.6M21.5 11.5l-.9 15M8 15h16M8.4 19h15.2M8.8 23h14.4" stroke="#6c86a2" stroke-width=".6" opacity=".5"/><ellipse cx="16" cy="8.6" rx="10.2" ry="2.7" fill="#e6eef6" stroke="#5b7590" stroke-width=".9"/><ellipse cx="16" cy="8.9" rx="8.2" ry="1.5" fill="#8199b2"/><g fill="none" stroke="#24a03a" stroke-width="2.1" stroke-linecap="round"><path d="M12.5 19.4a3.7 3.7 0 0 1 6.5-2.3"/><path d="M19.5 20.6a3.7 3.7 0 0 1-6.5 2.3"/></g><path d="M20.4 14.6l.3 3.9-3.6-1.1zM11.6 25.4l-.3-3.9 3.6 1.1z" fill="#24a03a"/>', '0 0 32 32'),
    user: S('<rect width="48" height="48" fill="url(#xpg-sky)"/><circle cx="38" cy="10" r="5" fill="url(#xpg-sun)"/><path d="M0 37c11-5 27-7 48-2v13H0z" fill="#4c9e2a"/><path d="M0 42c14-4 30-4 48 0v6H0z" fill="#3a8a21"/><path d="M24 26c-.6 8-.2 14 .6 22" stroke="#2c7a1a" stroke-width="2.4" fill="none"/><path d="M24.3 36c3-4 7-5 10-4-2 3.6-6 5-10 4z" fill="#45a82a"/><g transform="translate(24 20)" fill="url(#xpg-petal)" stroke="#d2470e" stroke-width=".6"><ellipse cy="-7.5" rx="4.6" ry="7.2"/><ellipse cy="-7.5" rx="4.6" ry="7.2" transform="rotate(60)"/><ellipse cy="-7.5" rx="4.6" ry="7.2" transform="rotate(120)"/><ellipse cy="-7.5" rx="4.6" ry="7.2" transform="rotate(180)"/><ellipse cy="-7.5" rx="4.6" ry="7.2" transform="rotate(240)"/><ellipse cy="-7.5" rx="4.6" ry="7.2" transform="rotate(300)"/></g><circle cx="24" cy="20" r="4.6" fill="#ffd23a" stroke="#c98a00" stroke-width=".8"/><circle cx="22.7" cy="18.7" r="1.4" fill="#fff6c8"/>', '0 0 48 48'),
    apArrow: S('<rect x="1" y="1" width="18" height="18" rx="4" fill="url(#xpg-grn)" stroke="#277a1c" stroke-width=".8"/><path d="M1.5 6.5C5 4.5 15 4.5 18.5 6.5V5a4 4 0 0 0-4-4h-9a4 4 0 0 0-4 4z" fill="#fff" opacity=".28"/><path d="M8 5.6l6 4.4-6 4.4z" fill="#fff"/>', '0 0 20 20'),
    logoff: S('<rect x=".6" y=".6" width="20.8" height="20.8" rx="3.5" fill="url(#xpg-or)" stroke="#fff" stroke-opacity=".9" stroke-width="1.1"/><circle cx="8" cy="8.6" r="3.5" fill="none" stroke="#fff" stroke-width="2"/><path d="M10.5 11.2l6.2 6.2M14.6 15.3l1.8-1.8M16.6 17.3l1.6-1.6" stroke="#fff" stroke-width="2" stroke-linecap="round"/>', '0 0 22 22'),
    turnoff: S('<rect x=".6" y=".6" width="20.8" height="20.8" rx="3.5" fill="url(#xpg-red)" stroke="#fff" stroke-opacity=".9" stroke-width="1.1"/><path d="M11 4.6v6.4M7.1 7.4a5.6 5.6 0 1 0 7.8 0" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round"/>', '0 0 22 22'),
    net: S('<rect x="1" y="1.5" width="8.5" height="6.5" rx=".8" fill="#eef2f7" stroke="#334457" stroke-width=".8"/><rect x="2.1" y="2.6" width="6.3" height="4.3" fill="url(#xpg-mon)"/><path d="M3.5 8v2.6h3.7" fill="none" stroke="#334457" stroke-width=".9"/><rect x="6.5" y="7.5" width="8.5" height="6.5" rx=".8" fill="#eef2f7" stroke="#334457" stroke-width=".8"/><rect x="7.6" y="8.6" width="6.3" height="4.3" fill="url(#xpg-mon)"/><path d="M9.5 15h4.5" stroke="#334457" stroke-width="1"/>', '0 0 16 16', 'xpi'),
    vol: S('<path d="M1.8 5.8h2.9L9 2.3v11.4L4.7 10.2H1.8z" fill="url(#xpg-spk)" stroke="#27303c" stroke-width=".9" stroke-linejoin="round"/><path d="M10.9 5.6a3.3 3.3 0 0 1 0 4.8M12.6 3.9a5.8 5.8 0 0 1 0 8.2" fill="none" stroke="#fff" stroke-width="1.1" stroke-linecap="round"/><g class="ti-mute"><circle cx="11.6" cy="11.6" r="3.9" fill="#fff" stroke="#d01e0e" stroke-width="1.5"/><path d="M9 14.2l5.2-5.2" stroke="#d01e0e" stroke-width="1.5"/></g>', '0 0 16 16', 'xpi'),
    back: S('<circle cx="15" cy="15" r="12.6" fill="url(#xpg-grn)" stroke="#1d7417" stroke-width=".9"/><path d="M5 11.5C8 6 22 6 25 11.5 24 6.5 20 3.4 15 3.4S6 6.5 5 11.5z" fill="#fff" opacity=".35"/><path d="M8 15h13.5M13.2 9.6L7.8 15l5.4 5.4" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>', '0 0 30 30'),
    fwd: S('<circle cx="15" cy="15" r="12.6" fill="url(#xpg-grn)" stroke="#1d7417" stroke-width=".9"/><path d="M5 11.5C8 6 22 6 25 11.5 24 6.5 20 3.4 15 3.4S6 6.5 5 11.5z" fill="#fff" opacity=".35"/><path d="M22 15H8.5M16.8 9.6l5.4 5.4-5.4 5.4" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>', '0 0 30 30'),
    up: S(FOLDER + '<path d="M11.5 18.6V9.8M8 13.2l3.5-3.6 3.5 3.6" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/><path d="M11.5 18.6V9.8M8 13.2l3.5-3.6 3.5 3.6" fill="none" stroke="#2a9a22" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"/>'),
    search: S('<circle cx="10" cy="10" r="6.4" fill="#dcefff" stroke="#3b6cc2" stroke-width="2"/><path d="M6.8 8.6a3.6 3.6 0 0 1 3.6-2.4" stroke="#fff" stroke-width="1.6" fill="none" stroke-linecap="round"/><path d="M14.8 14.8l5.6 5.6" stroke="#6b5432" stroke-width="3.4" stroke-linecap="round"/>'),
    folders: S(FOLDER + '<path d="M6 12.5v5h3M6 14.6h3" fill="none" stroke="#9b6a07" stroke-width="1.2"/><rect x="9.5" y="13.4" width="3.5" height="2.4" fill="#fff6c4" stroke="#9b6a07" stroke-width=".7"/><rect x="9.5" y="16.4" width="3.5" height="2.4" fill="#fff6c4" stroke="#9b6a07" stroke-width=".7"/>'),
    views: S('<rect x="3" y="4" width="18" height="16" rx="1" fill="#fff" stroke="#4b6aa8"/><rect x="3.5" y="4.5" width="17" height="3" fill="#3f73d8"/><rect x="5.5" y="9.6" width="3.4" height="3.2" fill="#f2b632"/><path d="M10.5 11.2h8" stroke="#6b7c99"/><rect x="5.5" y="14.6" width="3.4" height="3.2" fill="#57a845"/><path d="M10.5 16.2h8" stroke="#6b7c99"/>'),
    go: S('<rect x="1" y="1" width="17" height="17" rx="3.5" fill="url(#xpg-grn)" stroke="#277a1c" stroke-width=".8"/><path d="M4.5 9.5h8M9.5 5.8l3.7 3.7-3.7 3.7" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>', '0 0 19 19'),
    chev: S('<path d="M2 5.5l3-3 3 3M2 9l3-3 3 3"/>', '0 0 10 10'),
    info: S('<circle cx="8" cy="8" r="7.2" fill="url(#xpg-info)" stroke="#0a3d9c" stroke-width=".7"/><rect x="7" y="6.6" width="2" height="5.6" rx=".6" fill="#fff"/><circle cx="8" cy="4.5" r="1.2" fill="#fff"/>', '0 0 16 16'),
    infoBig: S('<circle cx="16" cy="16" r="13.5" fill="url(#xpg-info)" stroke="#0a3d9c"/><rect x="14" y="13" width="4" height="10.5" rx="1" fill="#fff"/><circle cx="16" cy="9" r="2.3" fill="#fff"/>', '0 0 32 32'),
    err: S('<circle cx="16" cy="16" r="13.5" fill="url(#xpg-err)" stroke="#8a1206"/><path d="M11 11l10 10M21 11L11 21" stroke="#fff" stroke-width="3.2" stroke-linecap="round"/>', '0 0 32 32'),
    x: S('<path d="M3 3l8 8M11 3l-8 8"/>', '0 0 14 14'),
    moon: S('<path d="M13.6 4.2a7.2 7.2 0 1 0 4.6 11.7 7.6 7.6 0 0 1-4.6-11.7z" fill="#fff"/>', '0 0 22 22'),
    powerW: S('<path d="M11 4v7M7 6.6a6 6 0 1 0 8 0" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/>', '0 0 22 22'),
    restart: S('<path d="M16.2 7.4A6.2 6.2 0 1 0 17.2 13" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/><path d="M18.2 3.6v5.6h-5.6z" fill="#fff"/>', '0 0 22 22'),
    switchU: S('<circle cx="8" cy="8" r="3.2" fill="#fff"/><path d="M2.4 18.5c.5-3.6 2.7-5.3 5.6-5.3s5.1 1.7 5.6 5.3z" fill="#fff"/><circle cx="15.2" cy="7.2" r="2.7" fill="#dbe9ff"/><path d="M13.3 11.6c.6-.3 1.2-.5 1.9-.5 2.6 0 4.4 1.5 4.8 4.9h-5.2c-.2-1.8-.7-3.3-1.5-4.4z" fill="#dbe9ff"/>', '0 0 22 22'),
    keyW: S('<circle cx="8" cy="8.6" r="3.6" fill="none" stroke="#fff" stroke-width="2.2"/><path d="M10.6 11.2l6.4 6.4M14.8 15.4l1.9-1.9M16.8 17.4l1.7-1.7" stroke="#fff" stroke-width="2.2" stroke-linecap="round"/>', '0 0 22 22'),
    sysMin: S('<rect x="4" y="10" width="6" height="2"/>', '0 0 16 16'),
    sysMax: S('<path d="M3 3h10v10H3zM4 6v6h8V6z" fill-rule="evenodd"/>', '0 0 16 16'),
    sysRes: S('<path d="M5 2h9v8h-2V5H5zM2 6h9v8H2zM3 9v4h7V9z" fill-rule="evenodd"/>', '0 0 16 16'),
    sysClose: S('<path d="M4 4l8 8M12 4l-8 8" stroke="currentColor" stroke-width="2"/>', '0 0 16 16'),
    clock16: S('<circle cx="8" cy="8" r="7" fill="#fff" stroke="#3a6fc6" stroke-width="1.4"/><path d="M8 4v4l2.6 1.6" fill="none" stroke="#1d3f7a" stroke-width="1.4" stroke-linecap="round"/>', '0 0 16 16'),
    update: S('<circle cx="12" cy="12" r="9.5" fill="url(#xpg-info)"/><path d="M12 6v8M8.2 10.5L12 14.3l3.8-3.8" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/><path d="M7 17.5h10" stroke="#fff" stroke-width="2" stroke-linecap="round"/>'),
  };

  /* XP-style app icons: the shared set is drawn flat for later eras, so this era swaps in glossy ones */
  const MARK = '<path d="M12 23.5h8l1.6 4.2H10.4z" fill="#a9b4c3" stroke="#5b6b80" stroke-width=".7"/><rect x="3" y="4" width="26" height="19.5" rx="4" fill="url(#xpg-mon)" stroke="#0b3f9e"/><rect x="5.2" y="6.2" width="21.6" height="15.1" rx="2.6" fill="none" stroke="#fff" stroke-opacity=".85" stroke-width="1.2"/><path d="M5.8 8.2Q16 5.6 26.2 8.2V12Q16 15 5.8 12z" fill="#fff" opacity=".3"/><circle cx="16" cy="13.8" r="3.3" fill="url(#xpg-or)" stroke="#b65f00" stroke-width=".6"/><circle cx="15" cy="12.8" r="1" fill="#fff" opacity=".8"/>';
  const PAGE = (x, y) => `<path d="M${x} ${y}h9l4 4v13H${x}z" fill="url(#xpg-paper)" stroke="#7d8ea6" stroke-width=".7"/><path d="M${x + 9} ${y}v4h4" fill="#d5dde8" stroke="#7d8ea6" stroke-width=".6"/><path d="M${x + 2} ${y + 7}h9M${x + 2} ${y + 9.5}h9M${x + 2} ${y + 12}h6" stroke="#9fb0c6" stroke-width=".9"/>`;
  const FOLD32 = '<path d="M2.5 9a2 2 0 0 1 2-2h7l2.6 2.6h13.4a2 2 0 0 1 2 2V26a2 2 0 0 1-2 2h-23a2 2 0 0 1-2-2z" fill="url(#xpg-foldb)" stroke="#b07d10" stroke-width=".8"/>';
  const FOLD32F = '<path d="M2.5 14h27v12a2 2 0 0 1-2 2h-23a2 2 0 0 1-2-2z" fill="url(#xpg-fold)" stroke="#c99a1e" stroke-width=".6"/>';
  const NOTE = (x, y) => `<path d="M${x + 4} ${y + 9}V${y}l7-1.6v8.6" fill="none" stroke="#1d4fb0" stroke-width="1.6"/><ellipse cx="${x + 2.4}" cy="${y + 9.2}" rx="2.6" ry="2" fill="#2a63d0"/><ellipse cx="${x + 9.4}" cy="${y + 7.6}" rx="2.6" ry="2" fill="#2a63d0"/>`;
  const V = '0 0 32 32';
  const XI = {
    about: S(MARK, V),
    browser: S('<circle cx="16" cy="16" r="13" fill="url(#xpg-globe)" stroke="#0a3e8f" stroke-width=".8"/><path d="M8 7.8c2.6-1 4.4.4 4.2 2.4-.2 1.7 1.6 2 1.4 3.8-.3 2.1-3.2 1.4-3.6 3.6-.3 1.6 1.1 3.2-.2 4.4-1.6-.8-4.4-3.6-5-7.2.3-2.8 1.3-5.3 3.2-7zM18.6 4.4c2.8.3 6.1 2.3 7.8 5.6-1.2.6-2.4-.4-3.6.2-1.6.8-.2 3-2 3.4-1.7.3-2.8-1.6-2.2-3.4.5-1.5 2.2-1.4 1.6-3-.4-1-1.6-1.4-1.6-2.8zM19.6 18.4c1.8-1 4 .2 4.4 1.8.4 1.8-.8 3.8-2.8 5.2-1.1-1.6-.4-3.2-1.6-4.4-.7-.8-.8-1.9 0-2.6z" fill="url(#xpg-land)" stroke="#2a6e16" stroke-width=".4"/><ellipse cx="12" cy="9" rx="7" ry="4" fill="#fff" opacity=".28"/>', V),
    mail: S('<rect x="2.5" y="7.5" width="27" height="18" rx="1.5" fill="url(#xpg-env)" stroke="#8c7b4e" stroke-width=".9"/><path d="M3.4 24.6l9.8-8.4M28.6 24.6l-9.8-8.4" stroke="#c4b48a" stroke-width=".9"/><path d="M3 8.4L16 18.4 29 8.4" fill="#f6f0da" stroke="#8c7b4e" stroke-width=".9" stroke-linejoin="round"/><rect x="21.5" y="10" width="5.5" height="6" fill="url(#xpg-blue)" stroke="#1a4ea8" stroke-width=".5"/>', V),
    messages: S('<path d="M13 4.5h14a2.5 2.5 0 0 1 2.5 2.5v8a2.5 2.5 0 0 1-2.5 2.5h-1.5v3.5l-4-3.5H13a2.5 2.5 0 0 1-2.5-2.5V7A2.5 2.5 0 0 1 13 4.5z" fill="url(#xpg-bub2)" stroke="#2c7e17" stroke-width=".9"/><path d="M5 11.5h14a2.5 2.5 0 0 1 2.5 2.5v8a2.5 2.5 0 0 1-2.5 2.5h-8.5l-4.5 4v-4H5A2.5 2.5 0 0 1 2.5 22v-8A2.5 2.5 0 0 1 5 11.5z" fill="url(#xpg-bub)" stroke="#2a5fbf" stroke-width=".9"/><path d="M6.5 16.2h10M6.5 19.4h7" stroke="#5d84c9" stroke-width="1.2" stroke-linecap="round"/>', V),
    music: S('<circle cx="14" cy="15" r="12" fill="url(#xpg-cd)" stroke="#7f90a8" stroke-width=".8"/><path d="M5 9a11 11 0 0 1 9-5.8" stroke="#fff" stroke-width="1.6" fill="none" opacity=".8"/><circle cx="14" cy="15" r="4" fill="#e9eef5" stroke="#97a6ba" stroke-width=".7"/><circle cx="14" cy="15" r="1.6" fill="#fff" stroke="#97a6ba" stroke-width=".6"/>' + '<path d="M23 25V13.5l6.5-1.8v10" fill="none" stroke="#9c4c00" stroke-width="1.8"/><ellipse cx="20.6" cy="25.2" rx="3" ry="2.3" fill="url(#xpg-or)" stroke="#9c4c00" stroke-width=".7"/><ellipse cx="27.1" cy="21.8" rx="3" ry="2.3" fill="url(#xpg-or)" stroke="#9c4c00" stroke-width=".7"/>', V),
    phone: S('<path d="M7 15.5h18l3 11a1.5 1.5 0 0 1-1.5 1.8h-21A1.5 1.5 0 0 1 4 26.5z" fill="url(#xpg-beige)" stroke="#857a5a" stroke-width=".9"/><g fill="#7a8494"><circle cx="12" cy="19.5" r="1.2"/><circle cx="16" cy="19.5" r="1.2"/><circle cx="20" cy="19.5" r="1.2"/><circle cx="11.6" cy="23" r="1.2"/><circle cx="16" cy="23" r="1.2"/><circle cx="20.4" cy="23" r="1.2"/></g><path d="M3.5 11.5C4 6 9 4 16 4s12 2 12.5 7.5l-.3 1.8a1 1 0 0 1-1.2.8L22 13a1 1 0 0 1-.8-1v-2C19.5 9 12.5 9 10.8 10v2a1 1 0 0 1-.8 1L5 14.1a1 1 0 0 1-1.2-.8z" fill="#3b4250" stroke="#1d222b" stroke-width=".7"/><path d="M6 8.5C9 6 23 6 26 8.5" stroke="#8b94a3" stroke-width="1" fill="none"/>', V),
    camera: S('<rect x="9" y="6" width="8" height="4.5" rx="1" fill="#8d97a6" stroke="#4f5a69" stroke-width=".7"/><rect x="2.5" y="9.5" width="27" height="17" rx="2.5" fill="url(#xpg-steel)" stroke="#57616f" stroke-width=".9"/><circle cx="17" cy="18" r="6.6" fill="#323946" stroke="#c9d1dc" stroke-width="1.6"/><circle cx="17" cy="18" r="3.8" fill="url(#xpg-info)"/><circle cx="15.6" cy="16.5" r="1.1" fill="#fff" opacity=".85"/><rect x="23.5" y="11.6" width="4" height="2.6" rx=".5" fill="#fffbe6" stroke="#8a96a6" stroke-width=".5"/><circle cx="6" cy="13" r="1.3" fill="#e2421c"/>', V),
    photos: S('<rect x="2.5" y="4.5" width="27" height="23" rx="1" fill="url(#xpg-wood)" stroke="#6f4313" stroke-width=".9"/><rect x="5.5" y="7.5" width="21" height="17" fill="url(#xpg-sky)" stroke="#6f4313" stroke-width=".6"/><circle cx="21.5" cy="11.5" r="2.3" fill="url(#xpg-sun)"/><path d="M5.8 20.5c5-3.4 11-4.2 20.4-1.2v5H5.8z" fill="#4c9e2a"/><path d="M5.8 22.6c6-2 13-2 20.4.4v1.3H5.8z" fill="#3a8a21"/>', V),
    calendar: S('<rect x="3.5" y="5.5" width="25" height="23" rx="1.5" fill="url(#xpg-paper)" stroke="#5f6f86" stroke-width=".9"/><rect x="3.5" y="5.5" width="25" height="6.5" rx="1.5" fill="url(#xpg-red)" stroke="#8a1f0a" stroke-width=".7"/><g stroke="#4a4f58" stroke-width="1.4" stroke-linecap="round"><path d="M9 3.5v4M14 3.5v4M19 3.5v4M24 3.5v4"/></g><g fill="#9cb3d6"><rect x="6.5" y="14.5" width="3.5" height="2.8"/><rect x="11.5" y="14.5" width="3.5" height="2.8"/><rect x="16.5" y="14.5" width="3.5" height="2.8"/><rect x="21.5" y="14.5" width="3.5" height="2.8"/><rect x="6.5" y="19" width="3.5" height="2.8"/><rect x="11.5" y="19" width="3.5" height="2.8"/><rect x="21.5" y="19" width="3.5" height="2.8"/><rect x="6.5" y="23.5" width="3.5" height="2.8"/><rect x="11.5" y="23.5" width="3.5" height="2.8"/></g><rect x="16.5" y="19" width="3.5" height="2.8" fill="#e2421c"/>', V),
    weather: S('<g stroke="#f2a20c" stroke-width="1.8" stroke-linecap="round"><path d="M12 2.5v3M12 19v3M2.5 12h3M19 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M18.7 5.3l-2.1 2.1M5.3 18.7l2.1-2.1"/></g><circle cx="12" cy="12" r="5.6" fill="url(#xpg-sun)" stroke="#d98a00" stroke-width=".6"/><path d="M11 28a5 5 0 0 1-.4-10 6.6 6.6 0 0 1 12.6-1.6A4.9 4.9 0 0 1 29.5 22a5.2 5.2 0 0 1-4.7 6z" fill="url(#xpg-bub)" stroke="#7192c4" stroke-width=".9"/>', V),
    maps: S('<path d="M2.5 7.5l8-3 11 3 8-3V25l-8 3-11-3-8 3z" fill="#f6efd2" stroke="#8c7b4e" stroke-width=".9" stroke-linejoin="round"/><path d="M10.5 4.5V25M21.5 7.5V28" stroke="#c9b98a" stroke-width=".8"/><path d="M2.9 16c3 1 5-2 8-1s5 4 8 3 6-5 10.2-4" fill="none" stroke="#5aa3e6" stroke-width="2"/><path d="M4 24c4-6 8-3 12-6s8-1 11-8" fill="none" stroke="#e2421c" stroke-width="1.2" stroke-dasharray="2 1.4"/><path d="M24 4.2a3.6 3.6 0 0 1 3.6 3.6c0 2.8-3.6 6.4-3.6 6.4s-3.6-3.6-3.6-6.4A3.6 3.6 0 0 1 24 4.2z" fill="url(#xpg-red)" stroke="#8a1f0a" stroke-width=".7"/><circle cx="24" cy="7.8" r="1.3" fill="#fff"/>', V),
    clock: S('<circle cx="16" cy="16" r="13.2" fill="url(#xpg-blue)" stroke="#0d3f9a" stroke-width=".9"/><circle cx="16" cy="16" r="10.2" fill="#fff" stroke="#5f7ea8" stroke-width=".8"/><g stroke="#3a4a63" stroke-width="1.3" stroke-linecap="round"><path d="M16 7.4v1.6M16 23v1.6M7.4 16H9M23 16h1.6"/></g><path d="M16 16V10.2M16 16l4.4 2.8" stroke="#1d2433" stroke-width="1.7" stroke-linecap="round"/><circle cx="16" cy="16" r="1.2" fill="#e2421c"/><path d="M6 11a11 11 0 0 1 20 0" stroke="#fff" stroke-width="1.4" fill="none" opacity=".45"/>', V),
    notepad: S('<rect x="6" y="5" width="20" height="24" fill="url(#xpg-paper)" stroke="#6d7f99" stroke-width=".9"/><path d="M9 12.5h14M9 15.5h14M9 18.5h14M9 21.5h14M9 24.5h9" stroke="#a6c3ea" stroke-width="1"/><rect x="5" y="4" width="22" height="5" rx="1" fill="url(#xpg-blue)" stroke="#16449e" stroke-width=".8"/><g fill="#fff" stroke="#4b5566" stroke-width=".6"><circle cx="9.5" cy="4.5" r="1.4"/><circle cx="14" cy="4.5" r="1.4"/><circle cx="18.5" cy="4.5" r="1.4"/><circle cx="23" cy="4.5" r="1.4"/></g>', V),
    calc: S('<rect x="6" y="2.5" width="20" height="27" rx="2" fill="url(#xpg-steel)" stroke="#55606f" stroke-width=".9"/><rect x="8.5" y="5" width="15" height="6" rx=".6" fill="#d7ecd0" stroke="#55606f" stroke-width=".6"/><path d="M15 9.4h7" stroke="#3a4a3a" stroke-width="1.2"/><g fill="#fff" stroke="#7d8898" stroke-width=".5"><rect x="8.5" y="13.5" width="4" height="3" rx=".5"/><rect x="14" y="13.5" width="4" height="3" rx=".5"/><rect x="8.5" y="18.5" width="4" height="3" rx=".5"/><rect x="14" y="18.5" width="4" height="3" rx=".5"/><rect x="8.5" y="23.5" width="4" height="3" rx=".5"/><rect x="14" y="23.5" width="4" height="3" rx=".5"/></g><rect x="19.5" y="13.5" width="4" height="3" rx=".5" fill="url(#xpg-red)" stroke="#8a1f0a" stroke-width=".5"/><rect x="19.5" y="18.5" width="4" height="8" rx=".5" fill="url(#xpg-blue)" stroke="#16449e" stroke-width=".5"/>', V),
    terminal: S('<rect x="2.5" y="4.5" width="27" height="23" rx="1" fill="#000" stroke="#55606f" stroke-width=".9"/><rect x="2.5" y="4.5" width="27" height="4.5" rx="1" fill="url(#xpg-blue)" stroke="#16449e" stroke-width=".7"/><text x="5.5" y="19.5" fill="#d8d8d8" font-family="Lucida Console,DejaVu Sans Mono,monospace" font-size="8" font-weight="700">C:\\</text><rect x="18.5" y="18" width="5" height="1.6" fill="#d8d8d8"/>', V),
    settings: S('<rect x="3" y="4.5" width="26" height="20" rx="2" fill="url(#xpg-paper)" stroke="#5f6f86" stroke-width=".9"/><rect x="3" y="4.5" width="26" height="4" rx="2" fill="url(#xpg-blue)" stroke="#16449e" stroke-width=".7"/><g stroke="#8a96a6" stroke-width="1.4" stroke-linecap="round"><path d="M9 11.5v10M16 11.5v10M23 11.5v10"/></g><rect x="6.8" y="13" width="4.4" height="3" rx=".8" fill="url(#xpg-blue)" stroke="#16449e" stroke-width=".5"/><rect x="13.8" y="17.5" width="4.4" height="3" rx=".8" fill="url(#xpg-bub2)" stroke="#2c7e17" stroke-width=".5"/><rect x="20.8" y="15" width="4.4" height="3" rx=".8" fill="url(#xpg-or)" stroke="#a35a00" stroke-width=".5"/><path d="M12 24.5h8l1.2 3H10.8z" fill="#a9b4c3" stroke="#5b6b80" stroke-width=".6"/>', V),
    paint: S('<path d="M15.5 4.5C8 4.5 3 9 3 15c0 5.5 4.6 9.5 10 9.5 2.2 0 2.6-1.6 1.8-3-.8-1.5.4-3 2-3h3.4c4 0 6.8-2.4 6.8-6 0-4.6-4.7-8-11.5-8z" fill="url(#xpg-env)" stroke="#8c6a2e" stroke-width=".9"/><circle cx="8.6" cy="14" r="2" fill="#e2421c"/><circle cx="12" cy="9.2" r="2" fill="#f5c400"/><circle cx="18" cy="8.6" r="2" fill="#2fa83a"/><circle cx="22.4" cy="12" r="2" fill="#2a63d0"/><path d="M29 16.6L18.8 27.4" stroke="#8b5a1c" stroke-width="2.4" stroke-linecap="round"/><path d="M19.6 26.4l-2.2 2.4c-.9.9-2.6.8-2.2-.8.3-1.2 1.6-2.5 2.6-3z" fill="#2a63d0" stroke="#163c80" stroke-width=".5"/>', V),
    files: S(FOLD32 + FOLD32F + '<circle cx="21" cy="19.5" r="5" fill="#dcefff" fill-opacity=".85" stroke="#2f5fb3" stroke-width="1.8"/><path d="M24.6 23.1l4 4" stroke="#7a5a26" stroke-width="2.8" stroke-linecap="round"/>', V),
    computer: S('<rect x="21" y="7" width="9" height="21" rx="1" fill="url(#xpg-beige)" stroke="#847a5c" stroke-width=".8"/><path d="M22.8 10.5h5.4M22.8 13h5.4" stroke="#9a9070" stroke-width="1"/><circle cx="25.5" cy="24.5" r="1" fill="#3bbf3b"/><rect x="2" y="5" width="20" height="16" rx="1.5" fill="url(#xpg-beige)" stroke="#847a5c" stroke-width=".8"/><rect x="4" y="7" width="16" height="11.5" fill="url(#xpg-mon)" stroke="#5b6b80" stroke-width=".5"/><path d="M4.4 7.4h15.2v4C14 13 9 13 4.4 11.4z" fill="#fff" opacity=".25"/><path d="M8 21h8l1.5 3.5h-11z" fill="url(#xpg-beige)" stroke="#847a5c" stroke-width=".8"/><rect x="4" y="24.5" width="16" height="3" rx="1" fill="url(#xpg-beige)" stroke="#847a5c" stroke-width=".7"/>', V),
    folder: S(FOLD32 + FOLD32F, V),
    notepadDoc: S(PAGE(8, 4).replace('h9l4 4v13', 'h12l4 4v18').replace('v4h4', 'v4h4') + '<rect x="17" y="16" width="11" height="12" fill="url(#xpg-paper)" stroke="#6d7f99" stroke-width=".7"/><rect x="16.5" y="15.5" width="12" height="3" fill="url(#xpg-blue)" stroke="#16449e" stroke-width=".5"/><path d="M19 21.5h7M19 24h7" stroke="#a6c3ea"/>', V),
    disk: S('<path d="M4 13l3-5h18l3 5z" fill="#e6e9ee" stroke="#6b7684" stroke-width=".8"/><rect x="3.5" y="13" width="25" height="10" rx="1.5" fill="url(#xpg-steel)" stroke="#55606f" stroke-width=".9"/><path d="M6 19.5h14" stroke="#8b95a3" stroke-width="1.4"/><circle cx="24.5" cy="18" r="1.4" fill="#3bbf3b" stroke="#1d7a1d" stroke-width=".5"/>', V),
    docs: S(FOLD32 + PAGE(9, 6) + FOLD32F, V),
    pics: S(FOLD32 + '<rect x="8" y="5.5" width="15" height="12" fill="url(#xpg-sky)" stroke="#5f6f86" stroke-width=".7" transform="rotate(-6 15 11)"/><path d="M8.6 14.5c4-2.6 8-2.8 14-.8v3.6H8.6z" fill="#4c9e2a" transform="rotate(-6 15 11)"/>' + FOLD32F, V),
    musicF: S(FOLD32 + PAGE(9, 6) + FOLD32F + NOTE(12, 17), V),
    recent: S(PAGE(5, 3) + '<circle cx="21" cy="21" r="7.5" fill="#fff" stroke="#2f5fb3" stroke-width="1.6"/><path d="M21 16.6V21l3 2" fill="none" stroke="#1d3f7a" stroke-width="1.6" stroke-linecap="round"/>', V),
    printer: S('<path d="M9 3.5h11l3 3v7H9z" fill="url(#xpg-paper)" stroke="#6d7f99" stroke-width=".8"/><rect x="2.5" y="12" width="27" height="11" rx="2" fill="url(#xpg-steel)" stroke="#55606f" stroke-width=".9"/><rect x="7" y="20" width="18" height="9" fill="#fff" stroke="#6d7f99" stroke-width=".8"/><path d="M9.5 23h13M9.5 25.5h9" stroke="#a6b4c8" stroke-width=".9"/><circle cx="25.5" cy="15.5" r="1.1" fill="#3bbf3b"/>', V),
    help: S('<circle cx="16" cy="16" r="13" fill="url(#xpg-info)" stroke="#0a3d9c" stroke-width=".9"/><path d="M11.8 12.2a4.3 4.3 0 1 1 5.9 4c-1 .4-1.7 1.3-1.7 2.4v1" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/><circle cx="16" cy="24" r="1.9" fill="#fff"/><ellipse cx="12" cy="8.5" rx="6" ry="3" fill="#fff" opacity=".3"/>', V),
    find: S('<path d="M5 3.5h12l4 4v13H5z" fill="url(#xpg-paper)" stroke="#6d7f99" stroke-width=".8"/><circle cx="18" cy="17.5" r="6.2" fill="#dcefff" fill-opacity=".85" stroke="#2f5fb3" stroke-width="2.2"/><path d="M15 15.2a3.5 3.5 0 0 1 3.2-1.8" stroke="#fff" stroke-width="1.4" fill="none"/><path d="M22.6 22.1l5.2 5.2" stroke="#7a5a26" stroke-width="3.4" stroke-linecap="round"/>', V),
    run: S('<rect x="3" y="6" width="26" height="20" rx="1" fill="#fff" stroke="#55606f" stroke-width=".9"/><rect x="3" y="6" width="26" height="4.5" rx="1" fill="url(#xpg-blue)" stroke="#16449e" stroke-width=".7"/><path d="M9 21.5c3-6 8-7.5 13-6.5" fill="none" stroke="#2fa83a" stroke-width="2.6" stroke-linecap="round"/><path d="M20.5 11.8l4.6 3.4-4.4 3.6z" fill="#2fa83a"/>', V),
  };
  const PLACE_ICON = { docs: 'docs', recent: 'recent', pics: 'pics', music: 'musicF', computer: 'computer', panel: 'settings', printers: 'printer', help: 'help', search: 'find', run: 'run' };
  /* copy an icon into an existing <svg> (keeps any listeners already on it) */
  function setSvg(el, markup) {
    if (!el || !markup) return;
    const t = document.createElement('template'); t.innerHTML = markup.trim();
    const n = t.content.firstElementChild; if (!n) return;
    el.setAttribute('viewBox', n.getAttribute('viewBox')); el.innerHTML = n.innerHTML; el.classList.add('xp-ic');
  }
  const xi = id => (id && XI[id]) || null;
  const ic = id => xi(id) || (id === 'trash' && I.trash) || api().ICON[id] || id;
  /* map menu items onto this era's icons (sub menus too) */
  const xpItems = list => (list || []).map(it => it && !it.sep ? { ...it, icon: it.icon && !String(it.icon).startsWith('<') ? ic(it.icon) : it.icon,
    sub: typeof it.sub === 'function' ? () => xpItems(it.sub()) : Array.isArray(it.sub) ? xpItems(it.sub) : it.sub } : it);
  /* Menu.open plus the two XP touches it lacks: radio dots and a bold default item */
  function openMenu(items, x, y, opts) {
    const list = xpItems(typeof items === 'function' ? items() : items);
    const m = api().Menu.open(list, x, y, opts);
    [...m.children].forEach((c, i) => { const it = list[i]; if (!it) return; if (it.radio) c.classList.add('xp-radio'); if (it.bold) c.classList.add('xp-bold'); });
    return m;
  }

  /* ---------- little helpers ---------- */
  const deskOn = () => isEra() && !$('#desktop').hidden;
  const Desk = () => api().Desk;
  const openApp = (id, arg) => Desk().open(id, arg);
  const winOf = wid => Desk().wins.get(wid);
  const closeWin = wid => { const w = winOf(wid); if (w) $('.wbtn.close', w.el).click(); };
  function newText() {
    const FS = api().FS;
    let n = 'New Text Document.txt', i = 2;
    while (FS.all()[n]) n = `New Text Document (${i++}).txt`;
    FS.save(n, 'text', '');
    openApp('notepad', n);
  }
  function sleepNow() {
    Desk().menu(false); Desk().closeFlyouts();
    const s = h('div', { class: 'sleep-screen', role: 'button', 'aria-label': 'Wake up', tabindex: 0 });
    const wake = () => s.remove();
    s.onpointerdown = wake; s.onkeydown = wake;
    document.body.append(s); setTimeout(() => s.focus(), 50);
  }
  function powerOff() {
    const D = Desk();
    D.menu(false); D.closeFlyouts(); D.closeAll();
    $('#desktop').hidden = true; $('#shutdown').hidden = false;
  }

  /* ---------- window chrome for dialogs this era makes ---------- */
  function dlgTitle(icon, text, onClose, help) {
    return h('div', { class: 'xp-dlg-title' }, h('span', { html: icon, style: { flex: 'none', display: 'grid' } }), h('span', {}, text),
      h('div', { class: 'xp-caps' },
        help ? h('button', { class: 'xp-cap help', type: 'button', 'aria-label': 'Help', html: '<i></i>', onclick: () => { onClose(); openApp('about'); } }) : null,
        h('button', { class: 'xp-cap close', type: 'button', 'aria-label': 'Close', html: '<i></i>', onclick: onClose })));
  }
  function xpBtn(label, fn, def, disabled) {
    return h('button', { class: 'xp-btn' + (def ? ' def' : ''), type: 'button', disabled: disabled || null, onclick: fn }, label);
  }
  function draggable(dlg, bar) {
    bar.addEventListener('pointerdown', e => {
      if (e.target.closest('button') || innerWidth <= 700) return;
      const r = dlg.getBoundingClientRect(), d = $('#desktop').getBoundingClientRect();
      const sx = e.clientX - r.left, sy = e.clientY - r.top;
      Object.assign(dlg.style, { left: r.left - d.left + 'px', top: r.top - d.top + 'px', right: 'auto', bottom: 'auto', transform: 'none' });
      bar.setPointerCapture(e.pointerId);
      const mv = ev => { dlg.style.left = Math.max(-r.width + 60, Math.min(innerWidth - 60, ev.clientX - sx)) + 'px'; dlg.style.top = Math.max(0, Math.min(innerHeight - 60, ev.clientY - sy)) + 'px'; };
      const up = () => { bar.removeEventListener('pointermove', mv); bar.removeEventListener('pointerup', up); };
      bar.addEventListener('pointermove', mv); bar.addEventListener('pointerup', up);
    });
  }
  let dlgZ = 1500;
  function makeDlg(cls, icon, title, content, pos) {
    let dlg;
    const close = () => { dlg.remove(); };
    const bar = dlgTitle(icon, title, close, cls.includes('xp-run'));
    dlg = h('div', { class: 'xp-dlg ' + cls, role: 'dialog', 'aria-label': title, style: Object.assign({ zIndex: ++dlgZ }, pos || {}) }, bar, h('div', { class: 'xp-dlg-body' }, content(close)));
    dlg.addEventListener('pointerdown', () => { dlg.style.zIndex = ++dlgZ; $$('.xp-dlg').forEach(d => d.classList.toggle('off', d !== dlg)); $$('#windows .window.active').forEach(w => w.classList.remove('active')); });
    dlg.addEventListener('keydown', e => { if (e.key === 'Escape') { e.stopPropagation(); close(); } });
    draggable(dlg, bar);
    $$('.xp-dlg').forEach(d => d.classList.add('off'));
    $('#desktop').append(dlg);
    return { dlg, close };
  }
  function msgBox(title, text, kind = 'info') {
    try { window.ErrorOSSfx && window.ErrorOSSfx.play(kind === 'err' ? 'chord' : 'ding'); } catch { /* sound is optional */ }
    const box = makeDlg('xp-msgbox', ic('about'), title, close => {
      const ok = xpBtn('OK', close, true);
      setTimeout(() => ok.focus(), 30);
      return h('div', {}, h('div', { class: 'xp-msg', html: kind === 'err' ? I.err : I.infoBig }, h('p', {}, text)), h('div', { class: 'xp-dlg-foot', style: { justifyContent: 'center', marginTop: '0' } }, ok));
    }, {});
    const d = box.dlg, D = $('#desktop').getBoundingClientRect();
    d.style.left = Math.max(4, (D.width - d.offsetWidth) / 2) + 'px';
    d.style.top = Math.max(4, (D.height - d.offsetHeight) / 2 - 40) + 'px';
    return box;
  }

  /* ---------- Run... ---------- */
  function runDialog() {
    const A = api();
    const old = $('.xp-run'); if (old) { $('input', old).focus(); return; }
    const input = h('input', { class: 'xp-field', value: A.store.get('xpRun', ''), 'aria-label': 'Open', autocapitalize: 'off', spellcheck: 'false', autocomplete: 'off' });
    const box = makeDlg('xp-run', ic('run'), 'Run', close => {
      const go = () => {
        const raw = input.value.trim(); if (!raw) return;
        A.store.set('xpRun', raw);
        const c = raw.toLowerCase().replace(/\.exe$/, '');
        const alias = { cmd: 'terminal', command: 'terminal', explorer: 'files', control: 'settings', pbrush: 'paint', calculator: 'calc', 'tour': 'about', winver: 'about', time: 'clock', mail: 'mail', email: 'mail' };
        const id = alias[c] || Object.keys(A.APPS).find(k => k === c || A.APPS[k].name.toLowerCase() === c);
        close();
        if (id) return openApp(id);
        if (/^(https?:\/\/|www\.)|\.[a-z]{2,}(\/|$)/i.test(raw)) {
          const w = openApp('browser');
          const f = w && $('.browser input', w.el);
          if (f) { f.value = raw; const form = f.closest('form'); if (form && form.requestSubmit) form.requestSubmit(); }
          return;
        }
        msgBox(raw, `ErrorOS cannot find '${raw}'. Make sure you typed the name correctly, and then try again. To search for a file, click the Start button, and then click Search.`, 'err');
      };
      input.addEventListener('keydown', e => { if (e.key === 'Enter') go(); });
      setTimeout(() => { input.focus(); input.select(); }, 30);
      return h('div', { style: { width: '331px' } },
        h('div', { class: 'xp-run-top', html: S('<rect x="2" y="5" width="28" height="22" rx="2" fill="#eef2f8" stroke="#46618c"/><rect x="2.5" y="5.5" width="27" height="5" fill="#2f66d0"/><path d="M8 15l4 3-4 3M14 21h8" stroke="#2f66d0" stroke-width="2" fill="none"/>', '0 0 32 32') },
          h('span', {}, 'Type the name of a program, folder, document, or Internet resource, and ErrorOS will open it for you.')),
        h('div', { class: 'xp-run-row' }, h('label', {}, 'Open:'), h('span', { class: 'xp-combo' }, input, h('i'))),
        h('div', { class: 'xp-dlg-foot', style: { marginTop: '16px' } }, xpBtn('OK', go, true), xpBtn('Cancel', close), xpBtn('Browse...', () => { close(); openApp('files'); })));
    }, { left: '4px', bottom: 'calc(var(--task-h) + 4px)' });
    return box;
  }

  /* ---------- Turn off / Log off dialogs, the Welcome screen ---------- */
  function offDialog(kind) {
    const A = api();
    if ($('.xp-off-layer')) return;
    A.Menu.closeAll(); Desk().menu(false); Desk().closeFlyouts();
    document.body.classList.add('xp-grey');
    let layer;
    const close = () => { layer.remove(); document.body.classList.remove('xp-grey'); };
    const B = (cls, icon, label, fn) => h('button', { class: 'xp-off-b ' + cls, type: 'button', onclick: () => { close(); fn(); } }, h('span', { html: icon }), label);
    const mid = kind === 'logoff'
      ? [B('xp-ob-switch', I.switchU, 'Switch User', () => welcome(false)), B('xp-ob-logoff', I.keyW, 'Log Off', () => welcome(true))]
      : [B('xp-ob-standby', I.moon, 'Stand By', sleepNow), B('xp-ob-off', I.powerW, 'Turn Off', shutDown), B('xp-ob-restart', I.restart, 'Restart', () => A.start('2001'))];
    const title = kind === 'logoff' ? 'Log Off ErrorOS' : 'Turn off computer';
    const box = h('div', { class: 'xp-off', role: 'dialog', 'aria-label': title },
      h('div', { class: 'xp-off-top' }, h('b', {}, title), h('i')),
      h('div', { class: 'xp-off-mid' }, mid),
      h('div', { class: 'xp-off-bot' }, xpBtn('Cancel', close)));
    layer = h('div', { class: 'xp-off-layer' }, box);
    layer.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
    document.body.append(layer);
    setTimeout(() => { const b = $('.xp-off-b', box); if (b) b.focus(); }, 30);
  }
  function blueScreen(cls) { return h('div', { class: 'xp-welcome ' + (cls || '') }); }
  function shutDown() {
    const s = blueScreen();
    s.append(h('div', { class: 'xp-wl-big', style: { fontSize: '22px', fontStyle: 'normal', fontWeight: 'normal' } }, h('span', {}, h('span', { class: 'xp-wl-logo', style: { display: 'block', margin: '0 auto 22px' } }), 'ErrorOS is shutting down...')));
    document.body.append(s);
    setTimeout(() => { s.remove(); if (isEra()) powerOff(); }, api().reduced() ? 50 : 1500);
  }
  function welcome(logoff) {
    const A = api(), D = Desk();
    A.Menu.closeAll(); D.menu(false); D.closeFlyouts();
    const running = D.wins.size;
    if (logoff) D.closeAll();
    const name = A.store.get('userName', 'User');
    const w = blueScreen();
    const note = h('small', {}, logoff || !running ? '' : `${running} program${running > 1 ? 's' : ''} running`);
    const user = h('button', { class: 'xp-wl-user', type: 'button', html: `<i>${I.user}</i>` }, h('span', {}, name, note));
    const fin = () => { w.remove(); };
    user.onclick = () => {
      user.classList.add('sel'); note.textContent = logoff ? 'Loading your personal settings...' : 'Restoring your session...';
      setTimeout(() => {
        w.replaceChildren(h('div', { class: 'xp-wl-big' }, 'welcome'));
        setTimeout(fin, A.reduced() ? 50 : 900);
      }, A.reduced() ? 50 : 700);
    };
    const screen = () => w.replaceChildren(
      h('div', { class: 'xp-wl' },
        h('div', { class: 'xp-wl-left' }, h('div', { class: 'xp-wl-logo' }), h('p', {}, 'To begin, click your user name')),
        h('div', { class: 'xp-wl-div' }),
        h('div', { class: 'xp-wl-right' }, user)),
      h('button', { class: 'xp-wl-off', type: 'button', html: `<span>${I.powerW}</span>`, onclick: () => { offDialog('off'); const l = $('.xp-off-layer'); if (l) l.style.zIndex = 5300; } }, 'Turn off computer'),
      h('p', { class: 'xp-wl-hint' }, 'After you log on, you can change your name in Settings. Your files stay in this browser.'));
    if (logoff && !A.reduced()) { w.append(h('div', { class: 'xp-wl-big', style: { fontSize: '22px', fontStyle: 'normal', fontWeight: 'normal' } }, 'Logging off...')); setTimeout(screen, 900); }
    else screen();
    document.body.append(w);
  }

  /* ---------- start menu: All Programs cascade and the XP parts ---------- */
  function progItems() {
    const A = api(), P = id => A.APPS[id] ? { label: A.APPS[id].name, icon: id, act: () => openApp(id) } : null;
    return [
      { label: 'Set Program Access and Defaults', icon: 'settings', act: () => openApp('settings') },
      { label: 'ErrorOS Update', icon: I.update, act: () => msgBox('ErrorOS Update', 'Your copy of ErrorOS is up to date. There is nothing to install.') },
      { sep: true },
      { label: 'Accessories', icon: 'folder', sub: () => [
        { label: 'System Tools', icon: 'folder', sub: [{ label: 'System Information', icon: 'computer', act: () => openApp('about') }, { label: 'Control Panel', icon: 'settings', act: () => openApp('settings') }] },
        P('calc'), { label: 'Command Prompt', icon: 'terminal', act: () => openApp('terminal') }, { label: 'Explorer', icon: 'files', act: () => openApp('files') },
        P('notepad'), P('paint'), { label: 'Tour ErrorOS', icon: 'about', act: () => openApp('about') }].filter(Boolean) },
      { label: 'Games', icon: 'folder', sub: () => [P('mines')].filter(Boolean) },
      { label: 'Startup', icon: 'folder', sub: [{ label: '(Empty)', disabled: true }] },
      ...['browser', 'calendar', 'camera', 'clock', 'mail', 'maps', 'messages', 'music', 'phone', 'photos', 'weather'].map(P).filter(Boolean),
    ];
  }
  function openAllPrograms() {
    const A = api(), m = $('#start-menu');
    if (!m || m.hidden || $('.menu-list.xp-allprog:not(.sub)')) return;
    const ap = $('.sm-allprog', m), pill = $('.xp-ap', ap) || ap;
    const r = pill.getBoundingClientRect();
    const col = $('.sm-main', m).getBoundingClientRect();
    const menu = openMenu(progItems(), Math.max(r.right - 1, col.right - 2), r.top, { cls: 'cascade xp-allprog' }); void A;
    menu.style.top = Math.max(4, Math.min(innerHeight - menu.offsetHeight - 4, r.bottom - menu.offsetHeight + 1)) + 'px';
    ap.classList.add('xp-on');
  }
  function startDress() {
    const m = $('#start-menu'), main = m && $('.sm-main', m);
    if (!main || main.dataset.xp) return;
    main.dataset.xp = '1';
    const av = $('.sm-avatar', m); if (av) av.innerHTML = I.user;
    $$('.sm-pin[data-app], .sm-app[data-app]', m).forEach(b => setSvg($('.sm-ic svg', b), xi(b.dataset.app)));
    $$('.sm-place[data-place]', m).forEach(b => setSvg($('.sm-ic svg', b), xi(PLACE_ICON[b.dataset.place])));
    $$('.sm-freq .sm-app[data-app="terminal"] .sm-name b', m).forEach(n => { n.textContent = 'Command Prompt'; });
    const ap = $('.sm-allprog', m);
    if (ap) {
      ap.replaceChildren(h('span', { class: 'xp-ap' }, h('span', {}, 'All Programs'), h('span', { class: 'sm-arrow', html: I.apArrow })));
      let t;
      ap.onclick = e => { e.stopPropagation(); openAllPrograms(); };
      ap.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') { clearTimeout(t); t = setTimeout(openAllPrograms, 380); } });
      ap.addEventListener('pointerleave', () => clearTimeout(t));
    }
    $$('.sm-pin, .sm-freq .sm-app, .sm-user', m).forEach(b => b.addEventListener('pointerenter', () => { if ($('.menu-list.xp-allprog')) api().Menu.closeAll(); }));
    const place = k => $(`.sm-place[data-place="${k}"]`, m);
    if (place('search')) place('search').onclick = () => { Desk().menu(false); openApp('files'); };
    if (place('run')) place('run').onclick = () => { Desk().menu(false); runDialog(); };
    const swap = (act, icon, fn) => {
      const b = $(`.sm-foot [data-act="${act}"]`, m); if (!b) return;
      const c = b.cloneNode(true);
      const s = $('.sm-ic', c); if (s) s.innerHTML = icon;
      c.addEventListener('click', fn);
      b.replaceWith(c);
    };
    swap('logoff', I.logoff, () => offDialog('logoff'));
    swap('shutdown', I.turnoff, () => offDialog('off'));
    const era = $('#sm-era', m); if (era) era.title = 'Change era';
  }

  /* ---------- menu bars inside windows ---------- */
  function menubar(win, names, itemsFor) {
    const A = api(), nav = $('.w-menu', win.el);
    if (!nav) return;
    win.el.classList.add('xp-mb');
    const show = b => { const r = b.getBoundingClientRect(); openMenu(itemsFor(b.dataset.m), r.left, r.bottom, { from: b, cls: 'win-menu' }); };
    nav.replaceChildren(...names.map(n => {
      const b = h('button', { class: 'w-menu-item', type: 'button', 'data-menu-host': '', 'data-m': n }, n);
      b.addEventListener('click', e => { e.stopPropagation(); const was = b.classList.contains('menu-open'); A.Menu.closeAll(); if (!was) show(b); });
      b.addEventListener('pointerenter', () => { if (A.Menu.isOpen && $('.menu-open', nav) && !b.classList.contains('menu-open')) { A.Menu.closeAll(); show(b); } });
      return b;
    }));
  }
  const helpMenu = name => [{ label: 'Help and Support', icon: 'help', act: () => openApp('about') }, { sep: true }, { label: 'About ' + name, act: () => openApp('about') }];

  /* ---------- window dressing ---------- */
  function sysMenu(wid, x, y) {
    const A = api(), w = winOf(wid); if (!w) return;
    const max = w.el.classList.contains('maximized');
    openMenu([
      { label: 'Restore', icon: I.sysRes, disabled: !max && !w.min, act: () => (w.min ? Desk().restore(wid) : Desk().toggleMax(wid)) },
      { label: 'Move', disabled: max || w.min || !window.ErrorOSWow, act: () => window.ErrorOSWow.kbMove(w, 'move') }, { label: 'Size', disabled: max || w.min || !window.ErrorOSWow, act: () => window.ErrorOSWow.kbMove(w, 'size') },
      { label: 'Minimize', icon: I.sysMin, disabled: w.min, act: () => Desk().minimize(wid) },
      { label: 'Maximize', icon: I.sysMax, disabled: max && !w.min, act: () => { if (w.min) Desk().restore(wid); if (!w.el.classList.contains('maximized')) Desk().toggleMax(wid); } },
      { sep: true },
      { label: 'Close', key: 'Alt+F4', icon: I.sysClose, bold: true, act: () => closeWin(wid) }], x, y, { cls: 'ctx' });
    void A;
  }
  function dressTitle(d) {
    const bar = $('.titlebar', d.el), icon = bar && bar.querySelector(':scope > svg');
    if (!bar) return;
    bar.addEventListener('contextmenu', e => { if (!isEra()) return; e.preventDefault(); e.stopPropagation(); sysMenu(d.id, e.clientX, e.clientY); });
    if (icon) {
      icon.addEventListener('pointerdown', e => { if (!isEra() || e.button > 0) return; e.stopPropagation(); Desk().focus(d.id); const r = bar.getBoundingClientRect(); sysMenu(d.id, r.left + 4, r.bottom); });
      icon.addEventListener('dblclick', e => { if (!isEra()) return; e.stopPropagation(); api().Menu.closeAll(); closeWin(d.id); });
    }
  }

  function dressNotepad(d) {
    const A = api(), body = d.body, ta = $('textarea', body);
    const [bNew, bSave, bDl] = $$('.notepad .toolbar .btn', body);
    if (!ta) return;
    let wrap = innerWidth <= 700;
    ta.wrap = wrap ? 'soft' : 'off';
    const ins = t => { ta.focus(); ta.setRangeText(t, ta.selectionStart, ta.selectionEnd, 'end'); ta.dispatchEvent(new Event('input')); };
    const ex = c => () => { ta.focus(); document.execCommand(c); };
    const status = h('span', { style: { marginLeft: 'auto', width: '140px', paddingLeft: '8px', borderLeft: '1px solid #d4d0c8', height: '100%', display: 'flex', alignItems: 'center' } });
    const foot = $('.w-status', d.el); if (foot) foot.replaceChildren(h('span', { style: { flex: '1' } }), status);
    const pos = () => { const v = ta.value.slice(0, ta.selectionStart).split('\n'); status.textContent = `Ln ${v.length}, Col ${v[v.length - 1].length + 1}`; };
    ['keyup', 'click', 'select', 'input'].forEach(ev => ta.addEventListener(ev, pos)); pos();
    const find = () => {
      const q = prompt('Find what:', A.store.get('xpFind', '')); if (!q) return;
      A.store.set('xpFind', q);
      let i = ta.value.toLowerCase().indexOf(q.toLowerCase(), ta.selectionEnd);
      if (i < 0) i = ta.value.toLowerCase().indexOf(q.toLowerCase());
      if (i < 0) return msgBox('Notepad', `Cannot find "${q}"`);
      ta.focus(); ta.setSelectionRange(i, i + q.length);
    };
    menubar(d, ['File', 'Edit', 'Format', 'View', 'Help'], n => ({
      File: [{ label: 'New', key: 'Ctrl+N', act: () => bNew && bNew.click() }, { label: 'Open...', key: 'Ctrl+O', act: () => openApp('files') }, { label: 'Save', key: 'Ctrl+S', act: () => bSave && bSave.click() }, { label: 'Save As...', act: () => bSave && bSave.click() },
        { label: 'Download a Copy...', act: () => bDl && bDl.click() }, { sep: true }, { label: 'Page Setup...', disabled: true }, { label: 'Print...', key: 'Ctrl+P', act: () => window.print() }, { sep: true }, { label: 'Exit', act: () => closeWin(d.id) }],
      Edit: [{ label: 'Undo', key: 'Ctrl+Z', act: ex('undo') }, { sep: true }, { label: 'Cut', key: 'Ctrl+X', act: ex('cut') }, { label: 'Copy', key: 'Ctrl+C', act: ex('copy') },
        { label: 'Paste', key: 'Ctrl+V', disabled: !(navigator.clipboard && navigator.clipboard.readText), act: () => navigator.clipboard.readText().then(ins).catch(() => {}) }, { label: 'Delete', key: 'Del', act: () => ins('') }, { sep: true },
        { label: 'Find...', key: 'Ctrl+F', act: find }, { label: 'Find Next', key: 'F3', act: find }, { label: 'Replace...', key: 'Ctrl+H', disabled: true }, { label: 'Go To...', key: 'Ctrl+G', disabled: true }, { sep: true },
        { label: 'Select All', key: 'Ctrl+A', act: () => { ta.focus(); ta.select(); } }, { label: 'Time/Date', key: 'F5', act: () => { const t = new Date(); ins(t.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }) + ' ' + t.toLocaleDateString()); } }],
      Format: [{ label: 'Word Wrap', check: wrap, act: () => { wrap = !wrap; ta.wrap = wrap ? 'soft' : 'off'; if (wrap) d.el.classList.remove('xp-sb'); } }, { label: 'Font...', disabled: true }],
      View: [{ label: 'Status Bar', check: d.el.classList.contains('xp-sb'), disabled: wrap, act: () => { d.el.classList.toggle('xp-sb'); pos(); } }],
      Help: [{ label: 'Help Topics', icon: 'help', act: () => openApp('about') }, { sep: true }, { label: 'About Notepad', act: () => openApp('about') }],
    })[n] || []);
    ta.addEventListener('keydown', e => { if (e.key === 'F5') { e.preventDefault(); const t = new Date(); ins(t.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }) + ' ' + t.toLocaleDateString()); } });
  }

  /* Explorer: Standard Buttons, Address bar, the blue task pane, tiles */
  const PLACES = ['docs', 'apps', 'computer', 'trash'];
  const NAMES = { docs: 'My Documents', apps: 'Program Files', computer: 'My Computer', trash: 'Recycle Bin' };
  const PIC = { docs: 'docs', apps: 'folder', computer: 'computer', trash: 'trash' };
  function dressExplorer(d) {
    const A = api(), el = d.el, body = d.body;
    const ex = $('.explorer', body); if (!ex) return;
    const aside = $('aside', ex), files = $('.files', ex), upBtn = $('.fx-up', ex);
    el.classList.add('xp-ex');
    const cur = () => PLACES[[...aside.children].findIndex(b => b.classList.contains('on'))] || 'docs';
    const go = p => { const b = aside.children[PLACES.indexOf(p)]; if (b) b.click(); };
    const hist = []; let fwd = [], last = null, nav = false, mode = 'tasks', view = '';
    const shut = new Set();
    const tb = (label, icon, fn, o = {}) => h('button', { class: 'xp-tbtn' + (o.big ? ' big' : '') + (o.keep ? ' keep' : ''), type: 'button', title: o.title || label, 'aria-label': o.title || label, 'data-menu-host': o.dd ? '' : null, html: icon, onclick: fn },
      label ? h('span', {}, label) : null, o.dd ? h('i', { class: 'xp-dd' }) : null);
    const back = tb('Back', I.back, () => { const p = hist.pop(); if (!p) return; fwd.push(cur()); nav = true; go(p); }, { big: true, dd: true, keep: true });
    const forward = tb('', I.fwd, () => { const p = fwd.pop(); if (!p) return; hist.push(cur()); nav = true; go(p); }, { big: true, dd: true, title: 'Forward' });
    const up = tb('', I.up, () => upBtn && upBtn.click(), { title: 'Up', keep: true });
    const search = tb('Search', I.search, () => setMode(mode === 'search' ? 'tasks' : 'search'));
    const folders = tb('Folders', I.folders, () => setMode(mode === 'folders' ? 'tasks' : 'folders'));
    const views = tb('', I.views, e => {
      const r = e.currentTarget.getBoundingClientRect();
      const V = [['v-thumbs', 'Thumbnails'], ['', 'Tiles'], ['v-icons', 'Icons'], ['v-list', 'List'], ['v-details', 'Details']];
      openMenu(V.map(([c, l]) => ({ label: l, radio: view === c, act: () => setView(c) })), r.left, r.bottom, { cls: 'win-menu', from: e.currentTarget });
    }, { dd: true, title: 'Views' });
    back.disabled = forward.disabled = true;
    const sep = () => h('span', { class: 'xp-tsep' });
    const addrText = h('span'), addrIc = h('span', { style: { display: 'grid' } });
    const addrBox = h('div', { class: 'xp-addr-box', 'data-menu-host': '', role: 'button', tabindex: 0, 'aria-label': 'Address' }, addrIc, addrText, h('i'));
    addrBox.onclick = () => { const r = addrBox.getBoundingClientRect(); openMenu(PLACES.map(p => ({ label: NAMES[p], icon: PIC[p], act: () => go(p) })), r.left, r.bottom, { cls: 'win-menu', from: addrBox }); };
    body.prepend(h('div', { class: 'xp-tb' }, back, forward, up, sep(), search, folders, sep(), views),
      h('div', { class: 'xp-addr' }, h('label', {}, 'Address'), addrBox, h('button', { class: 'xp-go', type: 'button', html: I.go, onclick: () => go(cur()) }, h('span', {}, 'Go'))));
    const pane = h('div', { class: 'xp-tasks' });
    ex.prepend(pane);

    const link = (icon, label, fn) => h('button', { class: 'xp-link', type: 'button', html: ic(icon), onclick: fn }, h('span', {}, label));
    const panel = (title, kids, special) => {
      const p = h('section', { class: 'xp-panel' + (special ? ' special' : '') + (shut.has(title) ? ' shut' : '') },
        h('button', { class: 'xp-ph', type: 'button', 'aria-expanded': !shut.has(title), onclick: () => { const s = p.classList.toggle('shut'); s ? shut.add(title) : shut.delete(title); } }, h('span', {}, title), h('i', { html: I.chev })),
        h('div', { class: 'xp-pb' }, kids));
      return p;
    };
    const details = () => {
      const sel = $('.file.sel', files);
      if (sel) {
        const tt = $$('.xp-tt > *', sel).map(x => x.textContent);
        return h('div', { class: 'xp-det' }, h('b', {}, tt[0] || sel.title), tt.slice(1).map(t => h('div', {}, t)));
      }
      const p = cur();
      return h('div', { class: 'xp-det' }, h('b', {}, NAMES[p]), p === 'apps' ? 'File Folder' : 'System Folder');
    };
    const render = () => {
      const p = cur();
      if (mode === 'folders') {
        const row = (pp, label, icon, depth, on = pp === p) => h('button', { class: on ? 'on' : '', type: 'button', style: { paddingLeft: 4 + depth * 16 + 'px' }, html: ic(icon), onclick: () => pp && go(pp) }, h('span', {}, label));
        pane.replaceChildren(h('section', { class: 'xp-panel' },
          h('button', { class: 'xp-ph', type: 'button', onclick: () => setMode('tasks') }, h('span', {}, 'Folders'), h('i', { html: I.x })),
          h('div', { class: 'xp-tree' }, row(null, 'Desktop', 'about', 0), row('docs', 'My Documents', 'folder', 1), row('computer', 'My Computer', 'computer', 1),
            row('docs', 'Local Disk (C:)', 'disk', 2, false), row('apps', 'Program Files', 'folder', 3), row('trash', 'Recycle Bin', I.trash, 1))));
        return;
      }
      if (mode === 'search') {
        const q = h('input', { class: 'xp-field', type: 'search', 'aria-label': 'File name', placeholder: '' });
        const run = () => { const s = q.value.trim().toLowerCase(); $$('.file', files).forEach(f => f.classList.toggle('xp-hide', !!s && !(f.title || '').toLowerCase().includes(s))); };
        q.addEventListener('input', run);
        pane.replaceChildren(panel('Search Companion', [h('div', { class: 'xp-det' }, h('b', {}, 'Search by any or all of the criteria below.'), 'All or part of the file name:'), q,
          h('div', { style: { display: 'flex', gap: '6px', justifyContent: 'flex-end' } }, xpBtn('Back', () => setMode('tasks')), xpBtn('Search', run, true))], true));
        setTimeout(() => q.focus(), 30);
        return;
      }
      const tasks = p === 'computer'
        ? panel('System Tasks', [link('about', 'View system information', () => openApp('about')), link('settings', 'Add or remove programs', () => openApp('settings')), link('settings', 'Change a setting', () => openApp('settings'))], true)
        : p === 'trash'
          ? panel('Recycle Bin Tasks', [link(I.trash, 'Empty the Recycle Bin', () => msgBox('Recycle Bin', 'The Recycle Bin is already empty.')), link('run', 'Restore all items', () => msgBox('Recycle Bin', 'There is nothing to restore.'))])
          : panel('File and Folder Tasks', [link('folder', 'Make a new text document', newText), link('browser', 'Publish this folder to the Web', () => openApp('browser')), link('network', 'Share this folder', () => msgBox('Sharing', 'Your files stay in this browser only. Use Download a Copy in Notepad to take one with you.'))]);
      const other = { docs: ['computer', 'apps', 'trash'], apps: ['docs', 'computer', 'trash'], computer: ['docs', 'apps', 'panel', 'trash'], trash: ['docs', 'computer'] }[p]
        .map(k => k === 'panel' ? link('settings', 'Control Panel', () => openApp('settings')) : link(PIC[k], NAMES[k], () => go(k)));
      pane.replaceChildren(tasks, panel('Other Places', other), panel('Details', [details()]));
    };
    const setMode = m => { mode = m; search.classList.toggle('on', m === 'search'); folders.classList.toggle('on', m === 'folders'); pane.classList.toggle('mode-folders', m === 'folders'); if (m !== 'search') $$('.file.xp-hide', files).forEach(f => f.classList.remove('xp-hide')); render(); };
    const setView = c => { view = c; files.className = 'files' + (c ? ' ' + c : ''); meta(); };
    const meta = () => {
      const p = cur(), all = A.FS.all();
      const dh = $('.xp-dh', files);
      if (view === 'v-details' && !dh) files.prepend(h('div', { class: 'xp-dh', 'aria-hidden': 'true' }, h('span', {}, 'Name'), h('span', {}, 'Size'), h('span', {}, 'Type')));
      else if (view !== 'v-details' && dh) dh.remove();
      $$('.file', files).forEach(f => {
        if ($('.xp-tt', f)) return;
        const ico = f.querySelector(':scope > svg'), id = p === 'apps' ? Object.keys(A.APPS).find(k => A.APPS[k].name === f.title) : null;
        if (ico) setSvg(ico, id ? xi(id) : /\.txt$/i.test(f.title) ? XI.notepadDoc : /Disk/.test(f.title || '') ? XI.disk : (p === 'computer' || ico.innerHTML.includes('#e9b949')) ? XI.folder : null);
        const name = f.querySelector('span'); if (!name) return;
        const n = name.textContent, lines = [];
        if (p === 'apps') lines.push('Application', 'ErrorOS');
        else if (p === 'computer') lines.push(/Disk/.test(n) ? 'Local Disk' : 'File Folder');
        else {
          const e = (n.split('.').pop() || '').toLowerCase();
          lines.push(e === 'txt' ? 'Text Document' : e === 'png' ? 'PNG Image' : 'File');
          if (all[n]) lines.push(Math.max(1, Math.ceil(String(all[n].data || '').length / 1024)) + ' KB');
        }
        const tt = h('span', { class: 'xp-tt' });
        if (p === 'computer') { const nn = { Documents: 'My Documents', Applications: 'Program Files', Pictures: 'My Pictures', Music: 'My Music' }[n]; if (nn) { name.textContent = nn; f.title = nn; } }
        name.replaceWith(tt); tt.append(name, ...lines.map(l => h('small', {}, l)));
      });
      if (p === 'computer' && !$('.xp-grp', files)) {
        const fl = $$('.file', files), disk = fl.find(f => /Disk/.test(f.title || ''));
        const grp = t => h('div', { class: 'xp-grp' }, t);
        const cd = h('button', { class: 'file', type: 'button', title: 'CD Drive (D:)', html: XI.disk.replace('<svg', '<svg class="xp-ic xp-cd"') },
          h('span', { class: 'xp-tt' }, h('span', {}, 'CD Drive (D:)'), h('small', {}, 'CD Drive')));
        cd.ondblclick = () => msgBox('Local Disk', 'D:\\ is not accessible. The device is not ready.', 'err');
        cd.addEventListener('click', e => { $$('.file.sel', files).forEach(x => x.classList.remove('sel')); cd.classList.add('sel'); if (e.pointerType && e.pointerType !== 'mouse') cd.ondblclick(); });
        files.prepend(grp('Files Stored on This Computer'), ...fl.filter(f => f !== disk));
        if (disk) files.append(grp('Hard Disk Drives'), disk);
        files.append(grp('Devices with Removable Storage'), cd);
      }
    };
    const onNav = () => {
      const p = cur();
      [...aside.children].forEach((b, i) => { const s = b.querySelector(':scope > span:last-child'); if (s && NAMES[PLACES[i]]) s.textContent = NAMES[PLACES[i]]; const ico = b.querySelector('.fx-ic svg'); if (ico) setSvg(ico, ic(PIC[PLACES[i]])); });
      if (!nav && last && last !== p) { hist.push(last); fwd = []; }
      nav = false; last = p;
      back.disabled = !hist.length; forward.disabled = !fwd.length;
      addrText.textContent = NAMES[p]; addrIc.innerHTML = ic(PIC[p]);
      const w = winOf(d.id);
      if (w) { w.title.textContent = NAMES[p]; if (w.btn.lastChild) w.btn.lastChild.textContent = NAMES[p]; }
      winIcon(d.id, PIC[p]);
      meta(); render();
    };
    new MutationObserver(onNav).observe(aside, { childList: true });
    new MutationObserver(() => { meta(); if (mode === 'tasks') render(); }).observe(files, { childList: true });
    files.addEventListener('click', () => { if (mode === 'tasks') render(); });
    menubar(d, ['File', 'Edit', 'View', 'Favorites', 'Tools', 'Help'], n => ({
      File: [{ label: 'New', sub: [{ label: 'Folder', icon: 'folder', disabled: true }, { label: 'Shortcut', icon: 'run', disabled: true }, { sep: true }, { label: 'Bitmap Image', icon: 'paint', act: () => openApp('paint') }, { label: 'Text Document', icon: 'doc', act: newText }] },
        { sep: true }, { label: 'Create Shortcut', disabled: true }, { label: 'Delete', disabled: true }, { label: 'Rename', disabled: true }, { label: 'Properties', disabled: true }, { sep: true }, { label: 'Close', act: () => closeWin(d.id) }],
      Edit: [{ label: 'Undo', key: 'Ctrl+Z', disabled: true }, { sep: true }, { label: 'Cut', key: 'Ctrl+X', disabled: true }, { label: 'Copy', key: 'Ctrl+C', disabled: true }, { label: 'Paste', key: 'Ctrl+V', disabled: true }, { sep: true },
        { label: 'Select All', key: 'Ctrl+A', act: () => $$('.file', files).forEach(f => f.classList.add('sel')) }, { label: 'Invert Selection', act: () => $$('.file', files).forEach(f => f.classList.toggle('sel')) }],
      View: [{ label: 'Toolbars', sub: [{ label: 'Standard Buttons', check: true }, { label: 'Address Bar', check: true }, { label: 'Links' }] }, { label: 'Status Bar' },
        { label: 'Explorer Bar', sub: [{ label: 'Search', key: 'Ctrl+E', check: mode === 'search', act: () => setMode(mode === 'search' ? 'tasks' : 'search') }, { label: 'Folders', check: mode === 'folders', act: () => setMode(mode === 'folders' ? 'tasks' : 'folders') }] }, { sep: true },
        ...[['v-thumbs', 'Thumbnails'], ['', 'Tiles'], ['v-icons', 'Icons'], ['v-list', 'List'], ['v-details', 'Details']].map(([c, l]) => ({ label: l, act: () => setView(c), radio: view === c })), { sep: true },
        { label: 'Go To', sub: [{ label: 'Back', key: 'Alt+Left', disabled: back.disabled, act: () => back.click() }, { label: 'Forward', key: 'Alt+Right', disabled: forward.disabled, act: () => forward.click() }, { label: 'Up One Level', act: () => up.click() }] },
        { label: 'Refresh', act: () => go(cur()) }],
      Favorites: [{ label: 'Add to Favorites...', disabled: true }, { label: 'Organize Favorites...', disabled: true }, { sep: true }, { label: 'Links', icon: 'folder', sub: [{ label: 'Start page', icon: 'browser', act: () => openApp('browser') }] }],
      Tools: [{ label: 'Map Network Drive...', disabled: true }, { label: 'Disconnect Network Drive...', disabled: true }, { label: 'Synchronize...', disabled: true }, { sep: true }, { label: 'Folder Options...', act: () => openApp('settings') }],
      Help: [{ label: 'Help and Support Center', icon: 'help', act: () => openApp('about') }, { sep: true }, { label: 'Is this copy of ErrorOS legal?', act: () => msgBox('ErrorOS', 'Yes. ErrorOS is free and always will be.') }, { label: 'About ErrorOS', act: () => openApp('about') }],
    })[n] || []);
    onNav();
  }

  function winIcon(wid, key) {
    const w = winOf(wid), m = key === 'trash' ? I.trash : xi(key); if (!w || !m) return;
    setSvg(w.el.querySelector('.titlebar > svg'), m);
    setSvg(w.btn && w.btn.querySelector(':scope > svg'), m);
  }
  function dressWindow(d) {
    winIcon(d.id, d.app);
    dressTitle(d);
    const n = { calc: ['Edit', 'View', 'Help'], paint: ['File', 'Edit', 'View', 'Image', 'Colors', 'Help'], mines: ['Game', 'Help'], browser: ['File', 'Edit', 'View', 'Favorites', 'Tools', 'Help'] }[d.app];
    if ($('.explorer', d.body)) return dressExplorer(d);
    if (d.app === 'notepad') return dressNotepad(d);
    if (d.app === 'terminal') { const w = winOf(d.id); if (w) { w.title.textContent = 'Command Prompt'; w.btn.lastChild.textContent = 'Command Prompt'; } return; }
    if (d.app === 'settings') return dressSettings(d);
    if (d.app === 'clock') return dressClock(d);
    if (!n) return;
    if (d.app === 'calc') dressCalc(d);
    if (d.app === 'mines') { d.el.classList.add('xp-mines'); if (innerWidth > 700) Object.assign(d.el.style, { width: '172px', height: '268px' }); }
    const extra = d.app === 'paint' ? dressPaint(d) : d.app === 'browser' ? dressBrowser(d) : null;
    const B = s => $(s, d.body), click = el => () => el && el.click();
    const name = api().APPS[d.app].name;
    const items = {
      calc: {
        Edit: [{ label: 'Copy', key: 'Ctrl+C', act: () => { const s = B('.calc-screen'); if (s && navigator.clipboard) navigator.clipboard.writeText(s.textContent).catch(() => {}); } }, { label: 'Paste', key: 'Ctrl+V', disabled: true }],
        View: [{ label: 'Standard', radio: true }, { label: 'Scientific', disabled: true }, { sep: true }, { label: 'Digit grouping', disabled: true }],
      },
      paint: {
        File: [{ label: 'New', key: 'Ctrl+N', act: click($$('.paint .toolbar .btn', d.body)[1]) }, { label: 'Save', key: 'Ctrl+S', act: click($$('.paint .toolbar .btn', d.body)[2]) }, { sep: true }, { label: 'Exit', key: 'Alt+F4', act: () => closeWin(d.id) }],
        Edit: [{ label: 'Undo', key: 'Ctrl+Z', disabled: true }, { sep: true }, { label: 'Clear Selection', disabled: true }],
        View: [{ label: 'Tool Box', check: true, disabled: true }, { label: 'Color Box', check: !d.el.classList.contains('xp-nocb'), act: () => d.el.classList.toggle('xp-nocb') }],
        Image: [{ label: 'Clear Image', key: 'Ctrl+Shft+N', act: click($$('.paint .toolbar .btn', d.body)[1]) }, { label: 'Eraser', act: click($$('.paint .toolbar .btn', d.body)[0]) }],
        Colors: [{ label: 'Edit Colors...', disabled: true }],
      },
      mines: {
        Game: [{ label: 'New', key: 'F2', act: click(B('.mines-bar .btn')) }, { sep: true }, { label: 'Beginner', check: true }, { label: 'Intermediate', disabled: true }, { label: 'Expert', disabled: true }, { sep: true }, { label: 'Exit', act: () => closeWin(d.id) }],
      },
      browser: {
        File: [{ label: 'New Window', key: 'Ctrl+N', act: () => openApp('browser') }, { label: 'Open in a New Tab', act: click($$('.browser .toolbar > .btn', d.body).pop()) }, { sep: true }, { label: 'Close', act: () => closeWin(d.id) }],
        Edit: [{ label: 'Cut', disabled: true }, { label: 'Copy', disabled: true }, { label: 'Paste', disabled: true }],
        View: [{ label: 'Go to Home Page', act: click(B('.browser .toolbar > .btn')) }],
        Favorites: [{ label: 'Add to Favorites...', disabled: true }],
        Tools: [{ label: 'Internet Options...', act: () => openApp('settings') }],
      },
    }[d.app];
    if (extra) Object.assign(items, extra);
    menubar(d, n, m => m === 'Help' ? helpMenu(name) : (items[m] || []));
  }

  /* ---------- Calculator: the Standard view, rebuilt key for key ---------- */
  function dressCalc(d) {
    const calc = $('.calc', d.body); if (!calc || d.el.classList.contains('xp-calc')) return;
    d.el.classList.add('xp-calc');
    let cur = '0', acc = null, op = null, fresh = true, mem = 0, lastOp = null, lastVal = null, err = false;
    const screen = h('div', { class: 'calc-screen xp-cs', 'aria-live': 'polite' });
    const mInd = h('div', { class: 'xp-mind' });
    const fmt = n => {
      if (!isFinite(n)) return null;
      let s = String(+n.toPrecision(15));
      if (/e/.test(s)) s = n.toExponential(10).replace(/\.?0+e/, 'e');
      return s;
    };
    const show = () => { screen.textContent = err ? err : (cur.includes('.') || /e/.test(cur) ? cur : cur + '.'); mInd.textContent = mem ? 'M' : ''; };
    const fail = m => { err = m; cur = '0'; acc = op = null; fresh = true; };
    const ops = { '+': (a, b) => a + b, '-': (a, b) => a - b, '*': (a, b) => a * b, '/': (a, b) => a / b };
    const apply = (a, o, b) => { if (o === '/' && b === 0) { fail('Cannot divide by zero.'); return null; } return ops[o](a, b); };
    const setNum = n => { if (n == null) return; const s = fmt(n); if (s == null) fail('Invalid input for function.'); else cur = s; };
    const press = k => {
      if (err && !['C', 'CE'].includes(k) && !/^\d$/.test(k)) return show();
      if (err) err = false;
      const v = Number(cur);
      if (/^\d$/.test(k)) { if (fresh || cur === '0') cur = k; else if (cur.replace(/[-.]/g, '').length < 32) cur += k; fresh = false; }
      else if (k === '.') { if (fresh) { cur = '0.'; fresh = false; } else if (!cur.includes('.')) cur += '.'; }
      else if (k === 'Back') { if (!fresh) { cur = cur.length > 1 && !(cur.length === 2 && cur[0] === '-') ? cur.slice(0, -1) : '0'; } }
      else if (k === 'CE') { cur = '0'; fresh = true; }
      else if (k === 'C') { cur = '0'; acc = op = lastOp = null; fresh = true; }
      else if (k === '+/-') { if (v) cur = cur[0] === '-' ? cur.slice(1) : '-' + cur; }
      else if (k === 'sqrt') { if (v < 0) fail('Invalid input for function.'); else setNum(Math.sqrt(v)); fresh = true; }
      else if (k === '1/x') { if (v === 0) fail('Cannot divide by zero.'); else setNum(1 / v); fresh = true; }
      else if (k === '%') { setNum(acc == null ? 0 : (acc * v) / 100); fresh = true; }
      else if (k === 'MC') mem = 0;
      else if (k === 'MR') { setNum(mem); fresh = true; }
      else if (k === 'MS') { mem = v; fresh = true; }
      else if (k === 'M+') { mem += v; fresh = true; }
      else if (k === '=') {
        if (op != null) { lastOp = op; lastVal = v; const r = apply(acc, op, v); acc = op = null; setNum(r); }
        else if (lastOp != null) setNum(apply(v, lastOp, lastVal));
        fresh = true;
      } else if (ops[k]) {
        if (op != null && !fresh) { const r = apply(acc, op, v); if (r == null) return show(); setNum(r); }
        acc = Number(cur); op = k; fresh = true; lastOp = null;
      }
      show();
    };
    const K = (label, k, cls, extra) => h('button', { class: 'btn xp-k ' + (cls || ''), type: 'button', 'aria-label': extra || label, onclick: () => press(k) }, label);
    const grid = h('div', { class: 'calc-keys xp-keys' },
      mInd, h('div', { class: 'xp-top' }, K('Backspace', 'Back', 'op'), K('CE', 'CE', 'op'), K('C', 'C', 'op')),
      K('MC', 'MC', 'mem', 'Memory clear'), K('7', '7', 'num'), K('8', '8', 'num'), K('9', '9', 'num'), K('/', '/', 'op', 'Divide'), K('sqrt', 'sqrt', 'num', 'Square root'),
      K('MR', 'MR', 'mem', 'Memory recall'), K('4', '4', 'num'), K('5', '5', 'num'), K('6', '6', 'num'), K('*', '*', 'op', 'Multiply'), K('%', '%', 'num', 'Percent'),
      K('MS', 'MS', 'mem', 'Memory store'), K('1', '1', 'num'), K('2', '2', 'num'), K('3', '3', 'num'), K('-', '-', 'op', 'Subtract'), K('1/x', '1/x', 'num', 'Reciprocal'),
      K('M+', 'M+', 'mem', 'Memory add'), K('0', '0', 'num'), K('+/-', '+/-', 'num', 'Change sign'), K('.', '.', 'num', 'Decimal point'), K('+', '+', 'op', 'Add'), K('=', '=', 'op', 'Equals'));
    calc.replaceChildren(screen, grid);
    show();
    // the shared key handler sits on the body; ours runs first (capture on the window) and stops it
    d.el.addEventListener('keydown', e => {
      if (!isEra() || e.target.closest('input, textarea') || e.ctrlKey || e.altKey || e.metaKey) return;
      const map = { Enter: '=', '=': '=', Escape: 'C', Delete: 'CE', Backspace: 'Back', '@': 'sqrt', r: '1/x', R: '1/x', F9: '+/-', '%': '%', '.': '.', ',': '.', '+': '+', '-': '-', '*': '*', '/': '/' };
      const k = /^\d$/.test(e.key) ? e.key : map[e.key];
      if (!k) return;
      e.preventDefault(); e.stopPropagation(); press(k);
    }, true);
    if (innerWidth > 700) Object.assign(d.el.style, { width: '278px', height: '262px' });
  }

  /* ---------- Paint: tool box, grey work area, colour box and status bar ---------- */
  const PAL = ['#000000', '#808080', '#800000', '#808000', '#008000', '#008080', '#000080', '#800080', '#808040', '#004040', '#0080ff', '#004080', '#8000ff', '#804000',
    '#ffffff', '#c0c0c0', '#ff0000', '#ffff00', '#00ff00', '#00ffff', '#0000ff', '#ff00ff', '#ffff80', '#00ff80', '#80ffff', '#8080ff', '#ff0080', '#ff8040'];
  const TG = p => S(p, '0 0 16 16');
  const TOOLS = [
    ['free', 'Free-Form Select', TG('<path d="M4 3c3-2 9 0 9 3s-5 1-6 4 4 3 2 5" fill="none" stroke="#000" stroke-dasharray="1.5 1"/><path d="M2 12l3 3" stroke="#000"/>')],
    ['sel', 'Select', TG('<rect x="2.5" y="3.5" width="11" height="9" fill="none" stroke="#000" stroke-dasharray="1.5 1"/>')],
    ['erase', 'Eraser/Color Eraser', TG('<path d="M3 11l6-7 4 3-6 7H4z" fill="#f4d2c4" stroke="#000"/><path d="M3 11l3 3" stroke="#000"/>')],
    ['fill', 'Fill With Color', TG('<path d="M3 8l5-5 5 5-5 5z" fill="#fff" stroke="#000"/><path d="M13 8c1 2 2 3 1 4" stroke="#1d57d6" stroke-width="2" fill="none"/><path d="M3 8h10" stroke="#000"/>')],
    ['pick', 'Pick Color', TG('<path d="M3 13l7-7 2 2-7 7H3z" fill="#fff" stroke="#000"/><path d="M10 4l2-2 2 2-2 2z" fill="#000"/>')],
    ['zoom', 'Magnifier', TG('<circle cx="6.5" cy="6.5" r="4" fill="#dcefff" stroke="#000"/><path d="M9.5 9.5l4.5 4.5" stroke="#000" stroke-width="2"/>')],
    ['pencil', 'Pencil', TG('<path d="M3 13l1-3 7-7 2 2-7 7z" fill="#f6c94b" stroke="#000"/><path d="M3 13l1-3 2 2z" fill="#000"/>')],
    ['brush', 'Brush', TG('<path d="M13 2l-5 7 1 1 6-6z" fill="#a0612a" stroke="#000" stroke-width=".7"/><path d="M8 9c-3 0-3 2-4 4 2 0 5-1 5-3z" fill="#1d57d6" stroke="#000" stroke-width=".7"/>')],
    ['air', 'Airbrush', TG('<path d="M9 4h4v8H9z" fill="#ccc" stroke="#000"/><path d="M10 2h2v2h-2z" fill="#000"/><path d="M2 3h1M4 5h1M2 7h1M5 2h1M3 9h1" stroke="#1d57d6"/>')],
    ['text', 'Text', TG('<path d="M4 13L8 3l4 10M5.5 9.5h5" fill="none" stroke="#000" stroke-width="1.4"/>')],
    ['line', 'Line', TG('<path d="M2 14L14 2" stroke="#000" stroke-width="1.2"/>')],
    ['curve', 'Curve', TG('<path d="M2 13C5 0 10 16 14 3" fill="none" stroke="#000" stroke-width="1.2"/>')],
    ['rect', 'Rectangle', TG('<rect x="2.5" y="4.5" width="11" height="8" fill="none" stroke="#000"/>')],
    ['poly', 'Polygon', TG('<path d="M3 13l1-9 5 3 4-3v9z" fill="none" stroke="#000"/>')],
    ['ellipse', 'Ellipse', TG('<ellipse cx="8" cy="8.5" rx="6" ry="4.5" fill="none" stroke="#000"/>')],
    ['rrect', 'Rounded Rectangle', TG('<rect x="2.5" y="4.5" width="11" height="8" rx="2.5" fill="none" stroke="#000"/>')],
  ];
  function dressPaint(d) {
    const paint = $('.paint', d.body), canvas = paint && $('canvas', paint);
    if (!canvas || d.el.classList.contains('xp-paint')) return;
    const el = d.el;
    el.classList.add('xp-paint', 'xp-sb');
    const g = canvas.getContext('2d');
    const status = $('.w-status', el);
    const st1 = h('span', { class: 'xp-st-help' }, 'For Help, click Help Topics on the Help Menu.'), stXY = h('span', { class: 'xp-st-cell' }), stWH = h('span', { class: 'xp-st-cell' });
    if (status) status.replaceChildren(st1, stXY, stWH);
    let tool = 'pencil', prevTool = 'pencil', fg = '#000000', bg = '#ffffff', zoom = 1, opt = { erase: 8, brush: 4, line: 1, shape: 0, air: 8 };
    const dpr = () => canvas.width / (canvas.getBoundingClientRect().width / zoom || 1);
    const undo = [];
    // read pixels through a helper canvas made for readback (the shared one was created without willReadFrequently)
    const rb = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
    const snap = () => { const c = rb.canvas; if (c.width !== canvas.width || c.height !== canvas.height) { c.width = canvas.width; c.height = canvas.height; } rb.clearRect(0, 0, c.width, c.height); rb.drawImage(canvas, 0, 0); return rb.getImageData(0, 0, c.width, c.height); };
    const pushUndo = () => { undo.push(snap()); if (undo.length > 3) undo.shift(); };
    const doUndo = () => { const u = undo.pop(); if (u) g.putImageData(u, 0, 0); };
    /* tool box */
    const optBox = h('div', { class: 'xp-opt' });
    const toolBtns = TOOLS.map(([id, label, icon]) => h('button', { class: 'xp-tool', type: 'button', title: label, 'aria-label': label, 'data-t': id, html: icon, onclick: () => setTool(id) }));
    const box = h('aside', { class: 'xp-toolbox' }, h('div', { class: 'xp-tools' }, toolBtns), optBox);
    const drawOpt = () => {
      const k = tool === 'erase' ? 'erase' : tool === 'brush' ? 'brush' : tool === 'air' ? 'air' : ['line', 'curve'].includes(tool) ? 'line' : ['rect', 'ellipse', 'rrect', 'poly'].includes(tool) ? 'shape' : tool === 'zoom' ? 'zoom' : null;
      const vals = { erase: [4, 6, 8, 10], brush: [2, 4, 7], air: [5, 8, 12], line: [1, 2, 3, 4, 5], shape: [0, 1, 2], zoom: [1, 2, 6, 8] }[k] || [];
      optBox.replaceChildren(...vals.map(v => {
        const on = k === 'zoom' ? zoom === v : opt[k] === v;
        let art;
        if (k === 'erase') art = h('i', { style: { width: v + 'px', height: v + 'px', background: on ? '#fff' : '#000' } });
        else if (k === 'brush' || k === 'air') art = h('i', { style: { width: v + 'px', height: v + 'px', borderRadius: '50%', background: on ? '#fff' : '#000' } });
        else if (k === 'line') art = h('i', { style: { width: '28px', height: v + 'px', background: on ? '#fff' : '#000' } });
        else if (k === 'shape') art = h('i', { class: 'xp-shp s' + v });
        else art = h('span', {}, v + 'x');
        return h('button', { class: 'xp-optb' + (on ? ' on' : ''), type: 'button', onclick: () => { if (k === 'zoom') { setZoom(v); setTool(prevTool); } else { opt[k] = v; drawOpt(); } } }, art);
      }));
    };
    const setTool = id => {
      if (id !== 'pick' && id !== 'zoom') prevTool = id;
      if (tool === 'poly' && poly.length) { poly = []; base = null; }
      tool = id; toolBtns.forEach(b => b.classList.toggle('on', b.dataset.t === id)); drawOpt();
      canvas.style.cursor = { text: 'text', pick: 'copy', zoom: 'zoom-in', sel: 'crosshair', free: 'crosshair' }[id] || 'crosshair';
    };
    /* work area */
    const work = h('div', { class: 'xp-pwork' });
    const sheet = h('div', { class: 'xp-sheet' }, canvas, h('i', { class: 'xp-h r' }), h('i', { class: 'xp-h b' }), h('i', { class: 'xp-h rb' }));
    work.append(sheet);
    const setZoom = z => { zoom = z; canvas.style.transform = z > 1 ? `scale(${z})` : ''; sheet.style.width = canvas.offsetWidth * z + 'px'; sheet.style.height = canvas.offsetHeight * z + 'px'; };
    /* colour box */
    const curBox = h('div', { class: 'xp-cur' }, h('i', { class: 'bgc' }), h('i', { class: 'fgc' }));
    const paintCur = () => { curBox.firstChild.style.background = bg; curBox.lastChild.style.background = fg; };
    const pal = h('div', { class: 'xp-palette' }, curBox, PAL.map(c => {
      const b = h('button', { class: 'xp-sw', type: 'button', 'aria-label': 'Colour ' + c, style: { background: c } });
      b.addEventListener('click', () => { fg = c; paintCur(); });
      b.addEventListener('contextmenu', e => { e.preventDefault(); e.stopPropagation(); bg = c; paintCur(); });
      return b;
    }));
    paintCur();
    paint.classList.add('xp-pl');
    paint.append(box, work, pal);
    /* drawing (capture on the work area so the shared handlers on the canvas never fire) */
    const pos = e => { const r = canvas.getBoundingClientRect(); return [(e.clientX - r.left) / zoom, (e.clientY - r.top) / zoom]; };
    let down = null, last = null, base = null, poly = [], airT = null, col = fg;
    const stroke = (w, c) => { g.strokeStyle = c; g.fillStyle = c; g.lineWidth = w; g.lineCap = 'round'; g.lineJoin = 'round'; };
    const seg = (a, b, w, c, square) => {
      if (square) { const n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]))); g.fillStyle = c; for (let i = 0; i <= n; i++) { const x = a[0] + (b[0] - a[0]) * i / n, y = a[1] + (b[1] - a[1]) * i / n; g.fillRect(Math.round(x - w / 2), Math.round(y - w / 2), w, w); } return; }
      stroke(w, c); g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke();
    };
    const shape = (a, b, kind) => {
      const x = Math.min(a[0], b[0]), y = Math.min(a[1], b[1]), w = Math.abs(b[0] - a[0]), hh = Math.abs(b[1] - a[1]);
      const other = col === fg ? bg : fg, mode = opt.shape;
      g.beginPath();
      if (kind === 'rect') g.rect(x + .5, y + .5, w, hh);
      else if (kind === 'ellipse') g.ellipse(x + w / 2, y + hh / 2, w / 2, hh / 2, 0, 0, Math.PI * 2);
      else if (g.roundRect) g.roundRect(x + .5, y + .5, w, hh, Math.min(8, w / 2, hh / 2)); else g.rect(x + .5, y + .5, w, hh);
      if (mode > 0) { g.fillStyle = mode === 2 ? col : other; g.fill(); }
      if (mode < 2) { stroke(1, col); g.stroke(); }
    };
    const flood = (pt, c) => {
      const k = dpr(), W = canvas.width, H = canvas.height, x0 = Math.floor(pt[0] * k), y0 = Math.floor(pt[1] * k);
      if (x0 < 0 || y0 < 0 || x0 >= W || y0 >= H) return;
      const im = snap(), a = im.data, i0 = (y0 * W + x0) * 4;
      const t = [a[i0], a[i0 + 1], a[i0 + 2], a[i0 + 3]], n = parseInt(c.slice(1), 16), rgb = [n >> 16, (n >> 8) & 255, n & 255];
      if (Math.abs(t[0] - rgb[0]) < 8 && Math.abs(t[1] - rgb[1]) < 8 && Math.abs(t[2] - rgb[2]) < 8 && t[3] > 247) return;
      const same = i => Math.abs(a[i] - t[0]) < 8 && Math.abs(a[i + 1] - t[1]) < 8 && Math.abs(a[i + 2] - t[2]) < 8 && Math.abs(a[i + 3] - t[3]) < 8;
      const stack = [x0, y0];
      while (stack.length) {
        const y = stack.pop(); let x = stack.pop(), i = (y * W + x) * 4;
        while (x > 0 && same(i - 4)) { x--; i -= 4; }
        let up = false, dn = false;
        for (; x < W && same(i); x++, i += 4) {
          a[i] = rgb[0]; a[i + 1] = rgb[1]; a[i + 2] = rgb[2]; a[i + 3] = 255;
          if (y > 0) { const u = same(i - W * 4); if (u && !up) stack.push(x, y - 1); up = u; }
          if (y < H - 1) { const v = same(i + W * 4); if (v && !dn) stack.push(x, y + 1); dn = v; }
        }
      }
      g.putImageData(im, 0, 0);
    };
    const pickAt = pt => { const k = dpr(); const im = snap(), x = Math.min(canvas.width - 1, Math.floor(pt[0] * k)), y = Math.min(canvas.height - 1, Math.floor(pt[1] * k)), i = (y * canvas.width + x) * 4, p = im.data.slice(i, i + 4); return '#' + [p[0], p[1], p[2]].map(v => v.toString(16).padStart(2, '0')).join(''); };
    const spray = () => { if (!last) return; const r = opt.air; g.fillStyle = col; for (let i = 0; i < r * 1.5; i++) { const a = Math.random() * Math.PI * 2, rr = Math.random() * r; g.fillRect(Math.round(last[0] + Math.cos(a) * rr), Math.round(last[1] + Math.sin(a) * rr), 1, 1); } };
    const textAt = pt => {
      const r = canvas.getBoundingClientRect(), wr = work.getBoundingClientRect();
      const inp = h('input', { class: 'xp-ptext', 'aria-label': 'Text', style: { left: (r.left - wr.left + work.scrollLeft + pt[0] * zoom) + 'px', top: (r.top - wr.top + work.scrollTop + pt[1] * zoom) + 'px', color: fg } });
      let done = false;
      const commit = () => { if (done) return; done = true; if (inp.value) { pushUndo(); g.fillStyle = fg; g.font = '13px ' + getComputedStyle(document.body).getPropertyValue('--font'); g.textBaseline = 'top'; g.fillText(inp.value, pt[0] + 2, pt[1] + 3); } inp.remove(); };
      inp.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Enter') commit(); if (e.key === 'Escape') { done = true; inp.remove(); } });
      inp.addEventListener('blur', commit);
      work.append(inp); setTimeout(() => inp.focus(), 0);
    };
    const onDown = e => {
      if (e.target !== canvas) return;
      e.stopPropagation(); e.preventDefault();
      const pt = pos(e); col = e.button === 2 ? bg : fg;
      if (tool === 'pick') { const c = pickAt(pt); if (e.button === 2) bg = c; else fg = c; paintCur(); setTool(prevTool); return; }
      if (tool === 'zoom') { setZoom(zoom > 1 ? 1 : 4); setTool(prevTool); return; }
      if (tool === 'text') { textAt(pt); return; }
      if (tool === 'fill') { pushUndo(); flood(pt, col); return; }
      if (tool === 'poly') {
        if (!poly.length) { pushUndo(); base = snap(); poly = [pt]; }
        else if (e.detail > 1 || Math.hypot(pt[0] - poly[0][0], pt[1] - poly[0][1]) < 4) { g.putImageData(base, 0, 0); stroke(opt.shape === 2 ? 1 : 1, col); g.beginPath(); poly.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.closePath(); if (opt.shape) { g.fillStyle = opt.shape === 2 ? col : (col === fg ? bg : fg); g.fill(); } if (opt.shape < 2) g.stroke(); poly = []; base = null; return; }
        else { poly.push(pt); }
        return;
      }
      canvas.setPointerCapture(e.pointerId);
      pushUndo(); down = pt; last = pt; base = snap();
      if (tool === 'pencil') seg(pt, pt, 1, col, true);
      else if (tool === 'brush') { stroke(opt.brush, col); g.beginPath(); g.arc(pt[0], pt[1], opt.brush / 2, 0, Math.PI * 2); g.fill(); }
      else if (tool === 'erase') seg(pt, pt, opt.erase, e.button === 2 ? fg : bg, true);
      else if (tool === 'air') { spray(); airT = setInterval(spray, 30); }
    };
    const onMove = e => {
      if (e.target !== canvas && !down) return;
      const pt = pos(e);
      const k = 1; stXY.textContent = (Math.max(0, Math.round(pt[0] * k))) + ',' + Math.max(0, Math.round(pt[1] * k));
      if (tool === 'poly' && poly.length && base) { g.putImageData(base, 0, 0); stroke(1, col); g.beginPath(); poly.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.lineTo(pt[0], pt[1]); g.stroke(); return; }
      if (!down) return;
      e.stopPropagation();
      if (tool === 'pencil') seg(last, pt, 1, col, true);
      else if (tool === 'brush') seg(last, pt, opt.brush, col);
      else if (tool === 'erase') seg(last, pt, opt.erase, e.buttons === 2 ? fg : bg, true);
      else if (tool === 'air') { /* spray follows the pointer */ }
      else if (tool === 'line' || tool === 'curve') { g.putImageData(base, 0, 0); seg(down, pt, opt.line, col); }
      else if (['rect', 'ellipse', 'rrect'].includes(tool)) { g.putImageData(base, 0, 0); shape(down, pt, tool); stWH.textContent = Math.round(Math.abs(pt[0] - down[0])) + 'x' + Math.round(Math.abs(pt[1] - down[1])); }
      else if (tool === 'sel' || tool === 'free') { g.putImageData(base, 0, 0); g.save(); g.setLineDash([2, 2]); stroke(1, '#000'); g.strokeRect(Math.min(down[0], pt[0]) + .5, Math.min(down[1], pt[1]) + .5, Math.abs(pt[0] - down[0]), Math.abs(pt[1] - down[1])); g.restore(); }
      last = pt;
    };
    const onUp = e => {
      if (!down) return;
      e.stopPropagation();
      clearInterval(airT); airT = null;
      if (tool === 'sel' || tool === 'free') { g.putImageData(base, 0, 0); undo.pop(); }
      down = last = null; base = null; stWH.textContent = '';
    };
    work.addEventListener('pointerdown', onDown, true);
    work.addEventListener('pointermove', onMove, true);
    work.addEventListener('pointerup', onUp, true);
    work.addEventListener('pointercancel', onUp, true);
    work.addEventListener('pointerleave', () => { if (!down) stXY.textContent = ''; });
    canvas.addEventListener('contextmenu', e => e.preventDefault());
    el.addEventListener('keydown', e => { if (isEra() && (e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z' && !e.target.closest('input')) { e.preventDefault(); doUndo(); } });
    /* a fixed white sheet at the top left, like a new picture */
    const size = () => {
      const avail = [work.clientWidth - 12, work.clientHeight - 12];
      const w = innerWidth <= 700 ? Math.max(120, avail[0]) : 400, hh = innerWidth <= 700 ? Math.max(120, Math.min(avail[1], 420)) : 300;
      canvas.style.width = w + 'px'; canvas.style.height = hh + 'px'; setZoom(zoom);
    };
    requestAnimationFrame(size);
    setTool('pencil');
    const [bErase, bClear, bSave] = $$('.paint > .toolbar .btn', d.body);
    const clear = () => { pushUndo(); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = bg; g.fillRect(0, 0, canvas.width, canvas.height); g.restore(); };
    void bErase; void bClear;
    return {
      File: [{ label: 'New', key: 'Ctrl+N', act: clear }, { label: 'Open...', key: 'Ctrl+O', act: () => openApp('files') }, { label: 'Save', key: 'Ctrl+S', act: () => bSave && bSave.click() }, { label: 'Save As...', act: () => bSave && bSave.click() }, { sep: true },
        { label: 'Print Preview', disabled: true }, { label: 'Page Setup...', disabled: true }, { label: 'Print...', key: 'Ctrl+P', disabled: true }, { sep: true }, { label: 'Exit', key: 'Alt+F4', act: () => closeWin(d.id) }],
      Edit: [{ label: 'Undo', key: 'Ctrl+Z', act: doUndo }, { label: 'Repeat', key: 'F4', disabled: true }, { sep: true }, { label: 'Cut', key: 'Ctrl+X', disabled: true }, { label: 'Copy', key: 'Ctrl+C', disabled: true }, { label: 'Paste', key: 'Ctrl+V', disabled: true },
        { label: 'Clear Selection', key: 'Del', disabled: true }, { label: 'Select All', key: 'Ctrl+A', disabled: true }],
      View: () => [{ label: 'Tool Box', key: 'Ctrl+T', check: !el.classList.contains('xp-notb'), act: () => el.classList.toggle('xp-notb') }, { label: 'Color Box', key: 'Ctrl+L', check: !el.classList.contains('xp-nocb'), act: () => el.classList.toggle('xp-nocb') },
        { label: 'Status Bar', check: el.classList.contains('xp-sb'), act: () => el.classList.toggle('xp-sb') }, { sep: true }, { label: 'Zoom', sub: [{ label: 'Normal Size', key: 'Ctrl+PgUp', act: () => setZoom(1) }, { label: 'Large Size', key: 'Ctrl+PgDn', act: () => setZoom(4) }] }],
      Image: [{ label: 'Flip/Rotate...', key: 'Ctrl+R', disabled: true }, { label: 'Stretch/Skew...', key: 'Ctrl+W', disabled: true }, { label: 'Invert Colors', key: 'Ctrl+I', act: () => { pushUndo(); const im = snap(); for (let i = 0; i < im.data.length; i += 4) { im.data[i] = 255 - im.data[i]; im.data[i + 1] = 255 - im.data[i + 1]; im.data[i + 2] = 255 - im.data[i + 2]; } g.putImageData(im, 0, 0); } },
        { label: 'Attributes...', key: 'Ctrl+E', disabled: true }, { label: 'Clear Image', key: 'Ctrl+Shft+N', act: clear }, { label: 'Draw Opaque', check: true }],
      Colors: [{ label: 'Edit Colors...', disabled: true }],
    };
  }

  /* ---------- Internet browser: the 2001 toolbar, address bar and status bar ---------- */
  const BI = {
    stop: S('<rect x="3" y="3" width="18" height="18" rx="4" fill="url(#xpg-red)" stroke="#8a1206" stroke-width=".8"/><path d="M8.5 8.5l7 7M15.5 8.5l-7 7" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/>'),
    refresh: S('<path d="M5 4h11l3 3v14H5z" fill="url(#xpg-paper)" stroke="#6d7f99" stroke-width=".8"/><path d="M16.2 11.4a4.4 4.4 0 1 1-1.4-3.2" fill="none" stroke="#2fa83a" stroke-width="2.2" stroke-linecap="round"/><path d="M16.8 5.8v3.8H13z" fill="#2fa83a"/>'),
    home: S('<path d="M3 12L12 4l9 8" fill="none" stroke="#a33" stroke-width="2.2" stroke-linejoin="round"/><path d="M6 11v9h12v-9l-6-5z" fill="url(#xpg-paper)" stroke="#6d7f99" stroke-width=".8"/><rect x="10" y="14" width="4" height="6" fill="#c9862f"/>'),
    fav: S('<path d="M12 2.8l2.8 5.8 6.3.9-4.6 4.4 1.1 6.3L12 17.2l-5.6 3 1.1-6.3-4.6-4.4 6.3-.9z" fill="#ffd23c" stroke="#b07d10" stroke-width=".9" stroke-linejoin="round"/>'),
    hist: S('<circle cx="12" cy="12" r="8.6" fill="#fff" stroke="#2f8a3a" stroke-width="1.8"/><path d="M12 7v5l3.4 2" fill="none" stroke="#1d3f7a" stroke-width="1.8" stroke-linecap="round"/><path d="M3 5v4h4" fill="none" stroke="#2fa83a" stroke-width="1.8"/>'),
    page: S('<path d="M3 1.5h7l3 3v10H3z" fill="#fff" stroke="#6d7f99"/><circle cx="8" cy="9" r="3.4" fill="#4c9ee8" stroke="#1d57b6" stroke-width=".6"/><path d="M5.4 8h5M8 5.6c-1.4 2-1.4 4.8 0 6.8" stroke="#fff" stroke-width=".6" fill="none"/>', '0 0 16 16'),
    zone: S('<circle cx="8" cy="8" r="6.6" fill="#4c9ee8" stroke="#1d57b6"/><path d="M1.5 8h13M8 1.4c-3 3.6-3 9.6 0 13.2M8 1.4c3 3.6 3 9.6 0 13.2" stroke="#fff" stroke-width=".7" fill="none"/>', '0 0 16 16'),
  };
  const XP_HOME = `<!doctype html><meta name=viewport content="width=device-width"><style>
body{margin:0;font:12px/1.45 Verdana,Tahoma,"DejaVu Sans",sans-serif;color:#000;background:#fff}
.top{background:#3169c6;color:#fff;padding:10px 16px;font:bold 18px Verdana,Tahoma,sans-serif;border-bottom:3px solid #f09c1f}
.wrap{padding:12px 16px;max-width:560px}h2{font-size:13px;margin:16px 0 4px;color:#003399}
a{color:#0000cc}a:visited{color:#800080}a:hover{color:#ff6600}ul{margin:4px 0;padding-left:20px}p{margin:6px 0}small{color:#666}
</style><div class=top>ErrorOS Start Page</div><div class=wrap>
<p>Type an address in the Address bar and press Enter, or pick a link below.</p>
<h2>Links</h2><ul>
<li><a href="https://en.wikipedia.org/wiki/Special:Random" target="_self">A random encyclopedia article</a></li>
<li><a href="https://www.openstreetmap.org/export/embed.html" target="_self">A world map</a></li>
<li><a href="https://archive.org/details/softwarelibrary_msdos_games" target="_self">Old games at the Internet Archive</a></li></ul>
<p><small>Many big sites refuse to open inside another page. If a page stays blank, click File, then Open Page in New Window.</small></p></div>`;
  function dressBrowser(d) {
    const br = $('.browser', d.body), frame = br && $('iframe', br), form = br && $('form', br), url = form && $('input', form);
    if (!frame || d.el.classList.contains('xp-br')) return;
    d.el.classList.add('xp-br', 'xp-sb');
    const status = $('.w-status', d.el);
    const stText = h('span', { class: 'xp-st-help', html: '' }), zone = h('span', { class: 'xp-st-zone', html: BI.zone }, h('span', {}, 'Internet'));
    const setStatus = t => { stText.innerHTML = BI.page; stText.append(t); };
    if (status) status.replaceChildren(stText, h('span', { class: 'xp-st-cell' }), zone);
    const hist = [], fwd = []; let here = '';
    const addr = h('input', { class: 'xp-field xp-url', type: 'text', 'aria-label': 'Address', autocapitalize: 'off', spellcheck: 'false' });
    const load = (u, push = true) => {
      if (push && here !== u) { hist.push(here); fwd.length = 0; }
      here = u; sync();
      setStatus(u ? 'Opening page ' + u + '...' : 'Done');
      if (!u) { frame.removeAttribute('src'); frame.srcdoc = XP_HOME; addr.value = ''; return; }
      url.value = u; form.requestSubmit ? form.requestSubmit() : form.dispatchEvent(new Event('submit', { cancelable: true }));
      here = url.value; addr.value = url.value;
    };
    const tb = (label, icon, fn, o = {}) => h('button', { class: 'xp-tbtn' + (o.big ? ' big' : '') + (o.keep ? ' keep' : ''), type: 'button', title: o.title || label, 'aria-label': o.title || label, html: icon, onclick: fn }, label ? h('span', {}, label) : null, o.dd ? h('i', { class: 'xp-dd' }) : null);
    const back = tb('Back', I.back, () => { if (!hist.length) return; fwd.push(here); load(hist.pop(), false); }, { big: true, dd: true, keep: true });
    const forward = tb('', I.fwd, () => { if (!fwd.length) return; hist.push(here); load(fwd.pop(), false); }, { big: true, dd: true, title: 'Forward' });
    const sync = () => { back.disabled = !hist.length; forward.disabled = !fwd.length; };
    const stop = tb('', BI.stop, () => { try { frame.contentWindow.stop(); } catch { /* cross-origin */ } setStatus('Done'); }, { title: 'Stop' });
    const refresh = tb('', BI.refresh, () => { if (here) { frame.src = here; } else { frame.srcdoc = XP_HOME; } }, { title: 'Refresh', keep: true });
    const homeB = tb('', BI.home, () => load(''), { title: 'Home', keep: true });
    const sep = () => h('span', { class: 'xp-tsep' });
    const search = tb('Search', I.search, () => { addr.focus(); addr.select(); });
    const favs = tb('Favorites', BI.fav, e => { const r = e.currentTarget.getBoundingClientRect(); openMenu(favItems(), r.left, r.bottom, { cls: 'win-menu' }); });
    const histB = tb('', BI.hist, e => { const r = e.currentTarget.getBoundingClientRect(); openMenu(hist.filter(Boolean).slice(-8).reverse().map(u => ({ label: u, act: () => load(u) })).concat(hist.filter(Boolean).length ? [] : [{ label: '(Empty)', disabled: true }]), r.left, r.bottom, { cls: 'win-menu' }); }, { title: 'History' });
    const favItems = () => [{ label: 'Add to Favorites...', disabled: true }, { sep: true }, { label: 'Links', icon: 'folder', sub: [{ label: 'ErrorOS Start Page', act: () => load('') }] },
      { label: 'Encyclopedia', icon: BI.page, act: () => load('https://en.wikipedia.org/wiki/Special:Random') }, { label: 'World map', icon: BI.page, act: () => load('https://www.openstreetmap.org/export/embed.html') }];
    sync();
    const goBtn = h('button', { class: 'xp-go', type: 'button', html: I.go, onclick: () => addr.value.trim() && load(addr.value.trim()) }, h('span', {}, 'Go'));
    addr.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); goBtn.click(); } });
    br.prepend(h('div', { class: 'xp-tb' }, back, forward, stop, refresh, homeB, sep(), search, favs, histB),
      h('div', { class: 'xp-addr' }, h('label', {}, 'Address'), h('span', { class: 'xp-url-box' }, h('span', { html: BI.page }), addr), goBtn));
    frame.addEventListener('load', () => setStatus('Done'));
    frame.removeAttribute('src'); frame.srcdoc = XP_HOME; setStatus('Done');
    const outside = () => { const u = addr.value.trim() || here; if (u) window.open(u, '_blank', 'noopener'); else msgBox('ErrorOS Start Page', 'This page is already open here. Type an address first.'); };
    return {
      File: [{ label: 'New', sub: [{ label: 'Window', key: 'Ctrl+N', act: () => openApp('browser') }, { sep: true }, { label: 'Message', icon: 'mail', act: () => openApp('mail') }] }, { label: 'Open Page in New Window', act: outside }, { sep: true },
        { label: 'Save As...', disabled: true }, { label: 'Print...', key: 'Ctrl+P', disabled: true }, { sep: true }, { label: 'Close', act: () => closeWin(d.id) }],
      Edit: [{ label: 'Cut', key: 'Ctrl+X', disabled: true }, { label: 'Copy', key: 'Ctrl+C', disabled: true }, { label: 'Paste', key: 'Ctrl+V', disabled: true }, { sep: true }, { label: 'Select All', key: 'Ctrl+A', disabled: true }],
      View: [{ label: 'Toolbars', sub: [{ label: 'Standard Buttons', check: true }, { label: 'Address Bar', check: true }] }, { label: 'Status Bar', check: d.el.classList.contains('xp-sb'), act: () => d.el.classList.toggle('xp-sb') }, { sep: true },
        { label: 'Go To', sub: [{ label: 'Back', key: 'Alt+Left', disabled: !hist.length, act: () => back.click() }, { label: 'Forward', key: 'Alt+Right', disabled: !fwd.length, act: () => forward.click() }, { sep: true }, { label: 'Home Page', key: 'Alt+Home', act: () => load('') }] },
        { label: 'Stop', key: 'Esc', act: () => stop.click() }, { label: 'Refresh', key: 'F5', act: () => refresh.click() }],
      Favorites: favItems,
      Tools: [{ label: 'Mail and News', icon: 'mail', act: () => openApp('mail') }, { sep: true }, { label: 'Internet Options...', act: () => openApp('settings') }],
    };
  }

  /* ---------- Control Panel (Settings) in category view ---------- */
  function dressSettings(d) {
    const set = $('.settings', d.body); if (!set || d.el.classList.contains('xp-cpw')) return;
    d.el.classList.add('xp-cpw');
    const w = winOf(d.id); if (w) { w.title.textContent = 'Control Panel'; if (w.btn.lastChild) w.btn.lastChild.textContent = 'Control Panel'; }
    const secs = $$(':scope > section', set), byTitle = t => secs.find(s => ($('h3', s) || {}).textContent === t);
    const pane = h('div', { class: 'xp-tasks' }), main = h('div', { class: 'xp-cp-main' });
    const link = (icon, label, fn) => h('button', { class: 'xp-link', type: 'button', html: ic(icon), onclick: fn }, h('span', {}, label));
    const panel = (title, kids, special) => h('section', { class: 'xp-panel' + (special ? ' special' : '') }, h('button', { class: 'xp-ph', type: 'button', onclick: e => e.currentTarget.parentNode.classList.toggle('shut') }, h('span', {}, title), h('i', { html: I.chev })), h('div', { class: 'xp-pb' }, kids));
    let classic = false;
    const cats = [
      ['Appearance and Themes', 'paint', ['Background', 'Desktop eras', 'Phone eras']],
      ['Network and Internet Connections', 'browser', () => openApp('browser')],
      ['Add or Remove Programs', 'folder', () => openApp('files', 'apps')],
      ['Sounds, Speech, and Audio Devices', 'music', () => Desk().toggleFly('#qs-panel', $('#tray-icons'))],
      ['Performance and Maintenance', 'computer', ['Storage', 'Effects']],
      ['Printers and Other Hardware', 'printer', () => msgBox('Printers and Faxes', 'There are no printers installed. ErrorOS prints through your own browser.')],
      ['User Accounts', 'about', ['You']],
      ['Date, Time, Language, and Regional Options', 'clock', () => Desk().toggleFly('#cal-panel', $('#clock'))],
      ['Accessibility Options', 'help', ['Effects']],
    ];
    const catIc = k => k === 'about' ? I.user : (xi(k) || ic(k));
    const tbb = (label, icon, fn, o = {}) => h('button', { class: 'xp-tbtn' + (o.big ? ' big' : '') + (o.keep ? ' keep' : ''), type: 'button', title: o.title || label, 'aria-label': o.title || label, html: icon, onclick: fn }, label ? h('span', {}, label) : null, o.dd ? h('i', { class: 'xp-dd' }) : null);
    const back = tbb('Back', I.back, () => home(), { big: true, dd: true, keep: true }), fwdB = tbb('', I.fwd, null, { big: true, dd: true, title: 'Forward' });
    const upB = tbb('', I.up, () => home(), { title: 'Up', keep: true });
    const addrT = h('span', {}, 'Control Panel');
    fwdB.disabled = true;
    d.body.append(h('div', { class: 'xp-tb' }, back, fwdB, upB, h('span', { class: 'xp-tsep' }), tbb('Search', I.search, () => openApp('files')), tbb('Folders', I.folders, () => openApp('files', 'computer'))),
      h('div', { class: 'xp-addr' }, h('label', {}, 'Address'), h('div', { class: 'xp-addr-box' }, h('span', { style: { display: 'grid' }, html: ic('settings') }), addrT, h('i')), h('button', { class: 'xp-go', type: 'button', html: I.go, onclick: () => home() }, h('span', {}, 'Go'))));
    const page = (title, keys) => {
      back.disabled = upB.disabled = false; addrT.textContent = title;
      main.replaceChildren(h('h2', { class: 'xp-cp-h' }, title), h('p', { class: 'xp-cp-sub' }, 'Pick a task...'), h('div', { class: 'settings xp-cp-secs' }, keys.map(byTitle).filter(Boolean)));
    };
    const home = () => {
      back.disabled = upB.disabled = true; addrT.textContent = 'Control Panel';
      if (classic) { main.replaceChildren(h('div', { class: 'settings xp-cp-secs' }, secs)); }
      else main.replaceChildren(h('h2', { class: 'xp-cp-h' }, 'Pick a category'), h('div', { class: 'xp-cats' }, cats.map(([t, icon, what]) =>
        h('button', { class: 'xp-cat', type: 'button', html: catIc(icon), onclick: () => (typeof what === 'function' ? what() : page(t, what)) }, h('span', {}, t)))));
      pane.replaceChildren(
        panel('Control Panel', [link('settings', classic ? 'Switch to Category View' : 'Switch to Classic View', () => { classic = !classic; home(); })], true),
        panel('See Also', [link(I.update, 'ErrorOS Update', () => msgBox('ErrorOS Update', 'Your copy of ErrorOS is up to date. There is nothing to install.')), link('help', 'Help and Support', () => openApp('about')), link('settings', 'Other Control Panel Options', () => { classic = true; home(); })]));
    };
    set.classList.add('xp-cp-src');
    d.body.append(h('div', { class: 'xp-cp' }, pane, main));
    home();
  }

  /* ---------- Clock: a small dialog in the era's style ---------- */
  function dressClock(d) {
    const root = d.body.firstElementChild; if (!root || d.el.classList.contains('xp-clk')) return;
    d.el.classList.add('xp-clk');
    const [big, day, , sw, row] = [...root.children];
    if (!big || !row) return;
    [root, big, day, sw, row].forEach(x => x.removeAttribute('style'));
    big.className = 'xp-clk-big'; day.className = 'xp-clk-day'; sw.className = 'xp-clk-big xp-clk-sw'; row.className = 'xp-dlg-foot';
    $$('.btn', row).forEach(b => b.classList.add('xp-btn'));
    root.className = 'xp-clk-body';
    root.replaceChildren(h('fieldset', { class: 'xp-group' }, h('legend', {}, 'Current time'), big, day), h('fieldset', { class: 'xp-group' }, h('legend', {}, 'Stopwatch'), sw, row));
    if (innerWidth > 700) Object.assign(d.el.style, { width: '300px', height: '236px' });
  }

  /* ---------- taskbar grouping: same-program buttons fold into one when the bar fills ---------- */
  let groupObs = null, groupRaf = 0;
  function groupTasks() {
    groupRaf = 0;
    const tasks = $('#tasks'); if (!tasks || !isEra()) return;
    if (groupObs) groupObs.disconnect();
    $$('.task.xp-tgroup', tasks).forEach(b => b.remove());
    $$('.task.xp-in-group', tasks).forEach(b => { b.classList.remove('xp-in-group'); b.style.left = b.style.width = ''; });
    const wins = [...Desk().wins.values()];
    const fits = () => tasks.scrollWidth <= tasks.clientWidth + 1;
    if (!fits()) {
      const by = {};
      wins.forEach(w => { (by[w.app] = by[w.app] || []).push(w); });
      const order = Object.keys(by).filter(k => by[k].length > 1).sort((a, b) => by[b].length - by[a].length);
      for (const app of order) {
        const list = by[app], first = list[0].btn;
        const name = app === 'terminal' ? 'Command Prompt' : api().APPS[app].name;
        const g = h('button', { class: 'task xp-tgroup' + (list.some(w => w.btn.classList.contains('active')) ? ' active' : ''), type: 'button', 'data-app': app, 'data-menu-host': '', title: name, html: (first.querySelector('svg') || {}).outerHTML || '' },
          h('b', { class: 'xp-count' }, String(list.length)), h('span', {}, name));
        g.addEventListener('click', e => {
          e.stopPropagation();
          const r = g.getBoundingClientRect();
          const m = openMenu(list.map(w => ({ label: w.title.textContent, icon: app, act: () => { if (w.min) Desk().restore(w.id); else Desk().focus(w.id); } }))
            .concat([{ sep: true }, { label: 'Close Group', act: () => list.forEach(w => closeWin(w.id)) }]), r.left, r.top, { cls: 'ctx', from: g });
          m.style.top = Math.max(4, r.top - m.offsetHeight) + 'px';
        });
        tasks.insertBefore(g, first);
        list.forEach(w => w.btn.classList.add('xp-in-group'));
        if (fits()) break;
      }
      $$('.task.xp-tgroup', tasks).forEach(g => {
        $$(`.task.xp-in-group[data-app="${g.dataset.app}"]`, tasks).forEach(b => { b.style.left = g.offsetLeft + 'px'; b.style.width = g.offsetWidth + 'px'; });
      });
    }
    if (groupObs) groupObs.observe(tasks, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] });
  }
  const queueGroup = () => { if (!groupRaf) groupRaf = requestAnimationFrame(groupTasks); };
  function watchTasks() {
    const tasks = $('#tasks'); if (!tasks) return;
    if (groupObs) groupObs.disconnect();
    groupObs = new MutationObserver(muts => { if (isEra() && muts.some(m => m.type === 'childList' || !(m.target.classList.contains('xp-tgroup')))) queueGroup(); });
    groupObs.observe(tasks, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] });
  }

  /* ---------- desktop, taskbar and icon context menus ---------- */
  function refreshIcons() { const i = $('#icons'); i.classList.remove('refresh'); void i.offsetWidth; i.classList.add('refresh'); }
  function deskMenu(x, y) {
    const A = api(), icons = $('#icons');
    openMenu([
      { label: 'Arrange Icons By', sub: [{ label: 'Name', act: refreshIcons }, { label: 'Size', act: refreshIcons }, { label: 'Type', act: refreshIcons }, { label: 'Modified', act: refreshIcons }, { sep: true },
        { label: 'Show in Groups', disabled: true }, { label: 'Auto Arrange', act: refreshIcons }, { label: 'Align to Grid', check: true }, { sep: true },
        { label: 'Show Desktop Icons', check: !icons.hidden, act: () => { icons.hidden = !icons.hidden; } }, { label: 'Lock Web Items on Desktop', disabled: true }, { label: 'Run Desktop Cleanup Wizard', act: () => msgBox('Desktop Cleanup', 'Your desktop is already tidy.') }] },
      { label: 'Refresh', act: refreshIcons }, { sep: true },
      { label: 'Paste', disabled: true }, { label: 'Paste Shortcut', disabled: true }, { sep: true },
      { label: 'New', sub: [{ label: 'Folder', icon: 'folder', disabled: true }, { label: 'Shortcut', icon: 'run', disabled: true }, { sep: true }, { label: 'Bitmap Image', icon: 'paint', act: () => openApp('paint') }, { label: 'Text Document', icon: 'doc', act: newText }] }, { sep: true },
      { label: 'Properties', act: () => openApp('settings') }], x, y, { cls: 'ctx' });
  }
  function iconMenu(icon, x, y) {
    const A = api(), id = icon.dataset.app;
    openMenu(id === 'trash'
      ? [{ label: 'Open', bold: true, act: () => openApp('trash') }, { label: 'Explore', act: () => openApp('trash') }, { label: 'Empty Recycle Bin', disabled: true }, { sep: true }, { label: 'Create Shortcut', disabled: true }, { sep: true }, { label: 'Properties', act: () => openApp('settings') }]
      : [{ label: 'Open', bold: true, act: () => openApp(id) }, { sep: true }, { label: 'Properties', act: () => openApp('about') }], x, y, { cls: 'ctx' });
    void A;
  }
  function visibleWins() { return [...Desk().wins.values()].filter(w => !w.min); }
  function arrange(how) {
    const L = $('#windows'), W = L.clientWidth, H = L.clientHeight, v = visibleWins(), n = v.length;
    v.forEach((w, i) => {
      w.el.classList.remove('maximized', 'snapped');
      const r = how === 'cascade' ? { left: 10 + i * 26, top: 10 + i * 26, width: Math.min(W * .6, W - 40 - i * 26), height: Math.min(H * .6, H - 40 - i * 26) }
        : how === 'h' ? { left: 0, top: (i * H) / n, width: W, height: H / n } : { left: (i * W) / n, top: 0, width: W / n, height: H };
      Object.keys(r).forEach(k => { w.el.style[k] = Math.round(r[k]) + 'px'; });
      if (how === 'cascade') Desk().focus(w.id);
    });
  }
  function taskbarMenu(e) {
    const A = api(), x = e.clientX, y = e.clientY;
    const task = e.target.closest('.task');
    if (task) { const w = [...Desk().wins.values()].find(v => v.btn === task); if (w) sysMenu(w.id, x, y); return; }
    if (e.target.closest('#start-btn')) {
      openMenu([{ label: 'Open', bold: true, act: () => openApp('files') }, { label: 'Explore', act: () => openApp('files') }, { label: 'Search...', act: () => openApp('files') }, { sep: true },
        { label: 'Properties', act: () => openApp('settings') }, { label: 'Open All Users', act: () => openApp('files') }, { label: 'Explore All Users', act: () => openApp('files') }], x, y, { cls: 'ctx' });
      return;
    }
    if (e.target.closest('#tray-icons')) {
      openMenu([{ label: 'Open Volume Control', act: () => Desk().toggleFly('#qs-panel', $('#tray-icons')) }, { label: 'Adjust Audio Properties', act: () => openApp('settings') }], x, y, { cls: 'ctx' });
      return;
    }
    if (e.target.closest('#clock')) {
      openMenu([{ label: 'Adjust Date/Time', act: () => Desk().toggleFly('#cal-panel', $('#clock')) }, { sep: true }, ...barItems()], x, y, { cls: 'ctx' });
      return;
    }
    openMenu(barItems(), x, y, { cls: 'ctx' });
  }
  function barItems() {
    const any = visibleWins().length > 0;
    return [{ label: 'Toolbars', sub: [{ label: 'Address', disabled: true }, { label: 'Links', disabled: true }, { label: 'Desktop', disabled: true }, { label: 'Quick Launch', disabled: true }, { sep: true }, { label: 'New Toolbar...', disabled: true }] }, { sep: true },
      { label: 'Cascade windows', disabled: !any, act: () => arrange('cascade') }, { label: 'Tile windows horizontally', disabled: !any, act: () => arrange('h') }, { label: 'Tile windows vertically', disabled: !any, act: () => arrange('v') },
      { label: 'Show the Desktop', act: () => Desk().showDesktop() }, { sep: true }, { label: 'Task Manager...', act: () => openApp('terminal') }, { sep: true },
      { label: 'Lock the Taskbar', check: true }, { label: 'Properties', act: () => openApp('settings') }];
  }

  /* ---------- tray: icons, the volume popup, Date and Time Properties, the tour balloon ---------- */
  function trayDress() {
    const A = api(), ti = $('#tray-icons'); if (!ti) return;
    const net = $('.ti-wifi', ti), vol = $('.ti-vol', ti);
    if (net) { net.innerHTML = I.net; net.title = 'Local Area Connection\nSpeed: 100.0 Mbps\nStatus: Connected'; }
    if (vol) { vol.innerHTML = I.vol; vol.title = 'Volume'; }
    ti.setAttribute('aria-label', 'Volume');
    const chev = $('.tray-chev'); if (chev) chev.title = 'Show hidden icons';
    const clock = $('#clock');
    if (clock) {
      clock.ondblclick = e => Desk().toggleFly('#cal-panel', e.currentTarget);
      clock.onclick = e => { if (matchMedia('(pointer: coarse)').matches) Desk().toggleFly('#cal-panel', e.currentTarget); };
    }
    ti.addEventListener('pointerdown', () => {
      const v = $('.ti-vol', ti), p = $('#qs-panel'); if (!v || !p) return;
      const r = v.getBoundingClientRect();
      p.style.right = Math.max(2, Math.round(innerWidth - r.left - r.width / 2 - 39)) + 'px';
    });
    void A;
  }
  function volumeDress() {
    const p = $('#qs-panel'); if (!p || $('.xp-vol-title', p)) return;
    const vol = $('.qs-vol', p);
    p.setAttribute('aria-label', 'Volume');
    const box = h('input', { type: 'checkbox', checked: document.body.classList.contains('muted') || null, onchange: e => document.body.classList.toggle('muted', e.target.checked) });
    p.insertBefore(h('div', { class: 'xp-vol-title' }, 'Volume'), vol);
    p.append(h('label', { class: 'xp-mute' }, box, 'Mute'));
  }
  function tzName() {
    try { return new Intl.DateTimeFormat(undefined, { timeZoneName: 'long' }).formatToParts(new Date()).find(x => x.type === 'timeZoneName').value; } catch { return 'Local time'; }
  }
  function dateDress() {
    const p = $('#cal-panel'); if (!p || $('.xp-dlg-title', p)) return;
    const card = $('.cal-card', p); if (!card) return;
    const head = $('.cal-head', card), grid = $('.cal-grid', card), analog = $('.cal-analog', card), time = $('.cal-time', card);
    const close = () => Desk().closeFlyouts();
    const mon = $('.cal-month', head), nav = $('.cal-nav', head);
    if (mon && nav) {
      /* the real dialog has a month drop-down and a separate year spin box */
      const yr = h('span', { class: 'xp-year' });
      const spinBox = h('span', { class: 'xp-yearspin' }, yr);
      nav.replaceWith(spinBox); spinBox.append(nav);
      const split = () => { const t = mon.textContent.trim(), m = t.match(/^(.*?)\s*(\d{4})$/); mon.dataset.m = m ? m[1] : t; yr.textContent = m ? m[2] : ''; };
      split(); new MutationObserver(split).observe(mon, { childList: true, characterData: true, subtree: true });
      /* the spin box steps whole years: up = next year, down = previous year */
      const [prevB, nextB] = nav.querySelectorAll('button');
      let busy = false;
      nav.addEventListener('click', e => {
        if (busy) return; const b = e.target.closest('button'); if (!b || !prevB || !nextB) return;
        e.stopPropagation(); busy = true; const t = b === prevB ? nextB : prevB;
        for (let i = 0; i < 12; i++) t.click();
        busy = false;
      }, true);
      if (prevB) prevB.setAttribute('aria-label', 'Next year');
      if (nextB) nextB.setAttribute('aria-label', 'Previous year');
    }
    const gDate = h('fieldset', { class: 'xp-group' }, h('legend', {}, 'Date'), head, grid);
    const gTime = h('fieldset', { class: 'xp-group xp-time-grp' }, h('legend', {}, 'Time'), analog, h('div', { class: 'xp-timebox' }, time, h('span', { class: 'xp-spin', html: '<i></i><i></i>' })));
    card.replaceChildren(gDate, gTime);
    const pages = [
      h('div', { class: 'xp-page' }, card, h('div', { class: 'xp-tz' }, 'Current time zone:  ' + tzName())),
      h('div', { class: 'xp-page', hidden: true }, h('div', { class: 'xp-field', style: { display: 'flex', alignItems: 'center' } }, tzName()),
        h('div', { style: { height: '170px', margin: '10px 0', border: '1px solid #7f9db9', background: 'linear-gradient(#bcd9ff, #e6f2ff 60%, #a9d68a 61%, #6fb04a)' } }),
        h('label', { style: { display: 'flex', alignItems: 'center' } }, h('input', { type: 'checkbox', checked: true }), 'Automatically adjust clock for daylight saving changes')),
      h('div', { class: 'xp-page', hidden: true }, h('label', { style: { display: 'flex', alignItems: 'center', marginBottom: '12px' } }, h('input', { type: 'checkbox', checked: true }), 'Automatically keep this clock in step with your device'),
        h('p', { style: { margin: '0 0 8px' } }, 'ErrorOS reads the time from your own computer or phone, so it is always right.'),
        h('p', { class: 'muted', style: { margin: 0 } }, 'Next synchronization: when you next open this page.')),
    ];
    const tabs = ['Date & Time', 'Time Zone', 'Internet Time'].map((t, i) => h('button', { class: 'xp-tab' + (i ? '' : ' on'), type: 'button', role: 'tab', onclick: () => {
      tabs.forEach((x, j) => x.classList.toggle('on', i === j)); pages.forEach((x, j) => { x.hidden = i !== j; });
    } }, t));
    p.replaceChildren(dlgTitle(I.clock16, 'Date and Time Properties', close, true),
      h('div', { class: 'xp-dlg-body' }, h('div', { class: 'xp-tabs', role: 'tablist' }, tabs), ...pages,
        h('div', { class: 'xp-dlg-foot' }, xpBtn('OK', close, true), xpBtn('Cancel', close), xpBtn('Apply', null, false, true))));
    p.setAttribute('aria-label', 'Date and Time Properties');
  }
  function balloon() {
    const A = api();
    $$('.xp-balloon').forEach(b => b.remove());
    let seen = false; try { seen = !!sessionStorage.getItem('deskera.xpTour'); } catch { /* blocked */ }
    const n = A.store.get('xpTour', 0);
    if (seen || n >= 3) return;
    setTimeout(() => {
      if (!deskOn() || $('.xp-balloon')) return;
      try { sessionStorage.setItem('deskera.xpTour', '1'); } catch { /* blocked */ }
      A.store.set('xpTour', n + 1);
      const ti = $('#tray-icons svg') || $('#tray-icons'), r = ti ? ti.getBoundingClientRect() : { left: innerWidth - 120, width: 16 };
      let off;
      const kill = () => { b.remove(); document.removeEventListener('pointerdown', off, true); };
      const b = h('div', { class: 'xp-balloon', role: 'status' },
        h('b', { html: I.info }, 'Take a tour of ErrorOS'),
        h('span', {}, 'To learn about the things you can do in this era, click here. To take the tour later, click Start, point to All Programs, point to Accessories, and then click Tour ErrorOS.'),
        h('button', { class: 'xp-bx', type: 'button', 'aria-label': 'Close', html: I.x, onclick: e => { e.stopPropagation(); kill(); } }));
      b.onclick = () => { kill(); openApp('about'); };
      b.style.right = Math.max(6, Math.round(innerWidth - (r.left + r.width / 2) - 20)) + 'px';
      off = e => { if (!b.contains(e.target)) kill(); };
      document.addEventListener('pointerdown', off, true);
      $('#desktop').append(b);
      setTimeout(kill, 15000);
    }, 650);
  }

  /* ---------- global listeners (added once) ---------- */
  if (!window.__era_2001) {
    window.__era_2001 = true;
    document.addEventListener('deskera:window', e => { if (isEra()) { try { dressWindow(e.detail); } catch (err) { console.warn('2001 window', err); } } });
    document.addEventListener('contextmenu', e => {
      if (!deskOn()) return;
      const t = e.target;
      if (t.closest('.menu-list')) { e.preventDefault(); return; }
      if (t.closest('#taskbar')) { e.preventDefault(); e.stopPropagation(); Desk().closeFlyouts(); taskbarMenu(e); return; }
      if (!t.closest('#desktop') || t.closest('.window, .start-menu, .flyout, .menubar, .xp-dlg, .xp-balloon, input, textarea')) return;
      e.preventDefault(); e.stopPropagation(); Desk().closeFlyouts();
      const icon = t.closest('.d-icon');
      if (icon) { $$('.d-icon').forEach(x => x.classList.toggle('selected', x === icon)); iconMenu(icon, e.clientX, e.clientY); } else deskMenu(e.clientX, e.clientY);
    }, true);
    const sm = $('#start-menu');
    new MutationObserver(() => {
      if (!isEra()) return;
      startDress();
      if (sm.dataset.view === 'all' && !sm.hidden) { sm.dataset.view = 'pinned'; setTimeout(openAllPrograms, 0); }
    }).observe(sm, { childList: true, attributes: true, attributeFilter: ['data-view'] });
    // keep the All Programs button lit only while its cascade is open
    new MutationObserver(muts => {
      if (!isEra()) return;
      if (muts.some(m => [...m.removedNodes].some(n => n.classList && n.classList.contains('xp-allprog') && !n.classList.contains('sub')))) $$('.sm-allprog.xp-on').forEach(b => b.classList.remove('xp-on'));
    }).observe(document.body, { childList: true });
    addEventListener('resize', () => { if (isEra()) queueGroup(); });
    document.addEventListener('keydown', e => {
      if (!deskOn()) return;
      if (e.key === 'F4' && e.altKey) { const w = [...Desk().wins.values()].find(v => v.el.classList.contains('active')); if (w) { e.preventDefault(); closeWin(w.id); } }
    });
    // clicks on the desktop take focus away from this era's own dialogs
    document.addEventListener('pointerdown', e => { if (isEra() && e.target.closest && e.target.closest('#windows .window')) $$('.xp-dlg').forEach(d => d.classList.add('off')); }, true);
  }

  (window.DeskEraHooks = window.DeskEraHooks || {})['2001'] = {
    boot() { const t = $('.boot-text'); if (t) t.textContent = 'Copyright © ErrorOS'; },
    desk(A) {
      ensureDefs();
      $$('.xp-balloon, .xp-dlg, .xp-off-layer, .xp-welcome').forEach(x => x.remove());
      document.body.classList.remove('xp-grey');
      $$('#icons .d-icon[data-app="trash"] .di-ic').forEach(d => { d.innerHTML = I.trash; });
      trayDress(); volumeDress(); dateDress(); startDress(); balloon(); watchTasks();
      void A;
    },
  };
})();
