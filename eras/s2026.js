/* ErrorOS era s2026 "Edge · Ultra 2026", running "Horizon UI": the 2026 flat titanium slab with a stylus.
   This file dresses the shared phone parts (app.js Phone.build) the way that phone works:
   - frame: flat titanium sides, tiny centred punch hole, keys on the right, a stylus silo bottom-left (pull it out)
   - lock screen: five clock styles (hold the clock to edit), a Now Bar (music, timer), corner shortcuts you drag,
     an under-display fingerprint with a scanning ring, swipe any direction to unlock; the side key shows the AOD
   - home: squircle icons, a clock + weather widget stack, a battery widget, a page indicator with a home dot,
     swipe up for the paged app drawer, swipe down for the panel
   - panel: top-left pull = notifications, top-right pull = quick settings (big Wi-Fi / Bluetooth tiles,
     round toggles, brightness + volume block, media output, edit mode); swipe sideways between the two
   - Settings with a big collapsing title and rounded cards; an Edge panel; Circle to Search (hold the handle);
     Air command (Create note, Smart select, Screen write, Translate, Magnify); Horizon Assist demos
   Every name and every piece of artwork here is original. */
(function () {
  'use strict';
  const ID = 's2026';
  const S = (body, vb = '0 0 24 24') => `<svg viewBox="${vb}" aria-hidden="true">${body}</svg>`;
  const L = (d, w = 1.8) => S(`<g fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round">${d}</g>`);
  const F = d => S(`<path fill="currentColor" d="${d}"/>`);
  const IC = {
    wifi: F('M12 19.6 1.6 8.2C4.4 5.6 8 4.1 12 4.1s7.6 1.5 10.4 4.1z'),
    sig: F('M21.6 2.6v18.8H2.8z'),
    wifiL: L('<path d="M2.5 9a14 14 0 0 1 19 0M5.8 12.5a9.2 9.2 0 0 1 12.4 0M9.1 16a4.4 4.4 0 0 1 5.8 0"/><circle cx="12" cy="19.2" r=".6" fill="currentColor"/>', 2),
    bt: L('<path d="M7 7.5l10 9-5 4.5V3l5 4.5-10 9"/>', 2),
    torch: L('<path d="M7.5 3h9v3.5l-2.3 3.4v10.6a1 1 0 0 1-1 1h-2.4a1 1 0 0 1-1-1V9.9L7.5 6.5z"/><path d="M12 13v2.5"/>'),
    sound: L('<path d="M4 9.5h3.2L11.5 5.5v13L7.2 14.5H4z"/><path d="M15 9a4.2 4.2 0 0 1 0 6M17.6 6.6a7.6 7.6 0 0 1 0 10.8"/>'),
    vib: L('<rect x="8" y="4" width="8" height="16" rx="1.6"/><path d="M4.5 8.5v7M2 10.5v3M19.5 8.5v7M22 10.5v3"/>'),
    mute: L('<path d="M4 9.5h3.2L11.5 5.5v13L7.2 14.5H4z"/><path d="M15.5 9.5l5 5M20.5 9.5l-5 5"/>'),
    plane: F('M12 2.4c.9 0 1.5.8 1.5 1.8v5.2l7.5 4.6v2l-7.5-2.3v4.6l2 1.5v1.7l-3.5-.9-3.5.9v-1.7l2-1.5v-4.6L3 16v-2l7.5-4.6V4.2c0-1 .6-1.8 1.5-1.8z'),
    rotate: L('<rect x="8.3" y="5.3" width="7.4" height="13.4" rx="1.6" transform="rotate(-45 12 12)"/><path d="M3.5 12a8.5 8.5 0 0 1 6-8.1M6.6 2.6l2.9 1.3-1.3 2.9M20.5 12a8.5 8.5 0 0 1-6 8.1M17.4 21.4l-2.9-1.3 1.3-2.9"/>'),
    saver: L('<rect x="7" y="4.5" width="10" height="17" rx="2.2"/><path d="M10 2.5h4M12.8 9l-2.4 4h3.2l-2.4 4"/>'),
    dark: F('M20.2 14.6A8.6 8.6 0 0 1 9.4 3.8a8.6 8.6 0 1 0 10.8 10.8z'),
    dnd: L('<circle cx="12" cy="12" r="8.6"/><path d="M8 12h8"/>', 2),
    loc: L('<path d="M12 21s-6.6-6.3-6.6-11.2a6.6 6.6 0 0 1 13.2 0C18.6 14.7 12 21 12 21z"/><circle cx="12" cy="9.8" r="2.4"/>'),
    eye: L('<path d="M2.5 12s3.5-6.2 9.5-6.2 9.5 6.2 9.5 6.2-3.5 6.2-9.5 6.2S2.5 12 2.5 12z"/><circle cx="12" cy="12" r="2.8"/><path d="M18.5 3.5l1 1.6M5.5 3.5l-1 1.6"/>'),
    pen: L('<path d="M15.6 3.8l4.6 4.6L9 19.6l-5.4 1 1-5.4z"/><path d="M13.6 5.8l4.6 4.6"/>'),
    hotspot: L('<circle cx="12" cy="12" r="1.8"/><path d="M8.2 15.8a5.4 5.4 0 0 1 0-7.6M15.8 8.2a5.4 5.4 0 0 1 0 7.6M5.4 18.6a9.4 9.4 0 0 1 0-13.2M18.6 5.4a9.4 9.4 0 0 1 0 13.2"/>'),
    nfc: L('<path d="M6 17.5V6.5l6 7V6.5M14.5 6.5h3.5v11h-3.5"/>'),
    share: L('<circle cx="17.5" cy="6" r="2.5"/><circle cx="6.5" cy="12" r="2.5"/><circle cx="17.5" cy="18" r="2.5"/><path d="M8.7 10.8l6.6-3.6M8.7 13.2l6.6 3.6"/>'),
    cast: L('<path d="M3 16.5a4.5 4.5 0 0 1 4.5 4.5M3 12.5a8.5 8.5 0 0 1 8.5 8.5M3 7.5V6a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-5.5"/>'),
    sun: S('<circle cx="12" cy="12" r="4.2" fill="currentColor"/><path d="M12 2.4v2.2M12 19.4v2.2M2.4 12h2.2M19.4 12h2.2M5.2 5.2l1.6 1.6M17.2 17.2l1.6 1.6M5.2 18.8l1.6-1.6M17.2 6.8l1.6-1.6" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>'),
    vol: S('<path d="M3.5 9.2h3.6L12 4.8v14.4l-4.9-4.4H3.5z" fill="currentColor"/><path d="M15.2 8.6a4.6 4.6 0 0 1 0 6.8M17.8 6a8.2 8.2 0 0 1 0 12" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/>'),
    edit: L('<path d="M4 20h4.2L19 9.2a2.1 2.1 0 0 0 0-3L17.8 5a2.1 2.1 0 0 0-3 0L4 15.8z"/><path d="M13.5 6.5l4 4"/>'),
    power: L('<path d="M12 3.5v8M7.2 6.5a7.5 7.5 0 1 0 9.6 0"/>', 2),
    gear: L('<circle cx="12" cy="12" r="3"/><path d="M19.4 13.5l1.6 1.2-1.8 3.2-1.9-.7a7 7 0 0 1-1.9 1.1l-.3 2h-3.7l-.3-2a7 7 0 0 1-1.9-1.1l-1.9.7-1.8-3.2 1.6-1.2a7 7 0 0 1 0-2.2L3 10.1l1.8-3.2 1.9.7A7 7 0 0 1 8.6 6.5l.3-2h3.7l.3 2a7 7 0 0 1 1.9 1.1l1.9-.7 1.8 3.2-1.6 1.2a7 7 0 0 1 0 2.2z"/>'),
    dots: S('<circle cx="12" cy="5.5" r="1.7" fill="currentColor"/><circle cx="12" cy="12" r="1.7" fill="currentColor"/><circle cx="12" cy="18.5" r="1.7" fill="currentColor"/>'),
    search: L('<circle cx="10.5" cy="10.5" r="6.2"/><path d="M15.2 15.2 20.5 20.5"/>', 2),
    mic: L('<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.8 11a6.2 6.2 0 0 0 12.4 0M12 17.2V21"/>'),
    chevL: L('<path d="M15 4.5 7.5 12l7.5 7.5"/>', 2.2),
    chevR: L('<path d="M9 4.5 16.5 12 9 19.5"/>', 2),
    close: L('<path d="M6 6l12 12M18 6 6 18"/>', 2),
    check: L('<path d="M4.5 12.5l4.8 4.8L19.5 7"/>', 2.4),
    plus: L('<path d="M12 5v14M5 12h14"/>', 2.2),
    minus: L('<path d="M5 12h14"/>', 2.6),
    play: F('M8 5.2v13.6a.8.8 0 0 0 1.2.7l10.6-6.8a.8.8 0 0 0 0-1.4L9.2 4.5a.8.8 0 0 0-1.2.7z'),
    pause: F('M7 5h3.4v14H7zM13.6 5H17v14h-3.4z'),
    prev: F('M6 5h2.2v14H6zM9.4 12 19 5.4v13.2z'),
    next: F('M15.8 5H18v14h-2.2zM14.6 12 5 18.6V5.4z'),
    timer: L('<path d="M9.5 2.8h5M12 2.8v2.6"/><circle cx="12" cy="13.6" r="7.4"/><path d="M12 13.6V9.6M17.6 6.2l1.3-1.3"/>'),
    music: L('<path d="M9 18V5.5l10-2V16"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="16.5" cy="16" r="2.5"/>'),
    phone: F('M6.6 3.6l2.6-.7c.7-.2 1.4.2 1.7.8l1.3 3.1c.3.6.1 1.3-.4 1.7l-1.6 1.3a11 11 0 0 0 4.9 4.9l1.3-1.6c.4-.5 1.1-.7 1.7-.4l3.1 1.3c.7.3 1 1 .8 1.7l-.7 2.6c-.2.7-.9 1.2-1.6 1.2C10.3 19.5 4.5 13.7 4.5 5.2c0-.7.5-1.4 1.2-1.6z'),
    cam: L('<path d="M3.5 8.5A1.8 1.8 0 0 1 5.3 6.7h2.4l1.6-2.2h5.4l1.6 2.2h2.4a1.8 1.8 0 0 1 1.8 1.8v9.2a1.8 1.8 0 0 1-1.8 1.8H5.3a1.8 1.8 0 0 1-1.8-1.8z"/><circle cx="12" cy="12.9" r="3.6"/>'),
    finger: S('<g fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M12.2 11.8C15.3 9 19.4 7.4 24 7.4s8.7 1.6 11.8 4.4"/><path d="M8.6 20.4C11 14.6 16.9 11.6 24 11.6s13 3 15.4 8.8"/><path d="M14.8 37.6c-1.9-3-2.9-6.4-2.9-10 0-6.6 5.4-11.4 12.1-11.4s12.1 4.8 12.1 11.4c0 2.5-2 4.4-4.4 4.4s-4.3-1.9-4.3-4.3c0-2.1-1.5-3.7-3.4-3.7s-3.4 1.6-3.4 3.7c0 5.4 3.4 9.6 8.6 11"/><path d="M19.6 40.6c-2.4-3.4-3.6-7.3-3.6-11.6 0-4.4 3.6-8 8-8s8 3.6 8 8"/><path d="M24 27.2c0 6.2 4.3 10.4 10.3 10.6"/></g>', '0 0 48 48'),
    spark: S('<path d="M12 2.5l1.9 5.6 5.6 1.9-5.6 1.9L12 17.5l-1.9-5.6L4.5 10l5.6-1.9z" fill="currentColor"/><path d="M18.5 15l.9 2.6 2.6.9-2.6.9-.9 2.6-.9-2.6-2.6-.9 2.6-.9z" fill="currentColor"/>'),
    note: L('<path d="M5.5 4.5h13v11l-4 4h-9z"/><path d="M14.5 19.5v-4h4M8.5 9h7M8.5 12.5h5"/>'),
    select: L('<path d="M4 8V5a1 1 0 0 1 1-1h3M16 4h3a1 1 0 0 1 1 1v3M20 16v3a1 1 0 0 1-1 1h-3M8 20H5a1 1 0 0 1-1-1v-3"/><path d="M9 9h6v6H9z"/>'),
    write: L('<path d="M4 18.5c2.5-1 3.8-3.6 6-3.6s2 2.6 4 2.6 3-2.2 6-3"/><path d="M14.5 4.5l3 3-7 7-3.6.6.6-3.6z"/>'),
    translate: L('<path d="M3.5 5.5h9M8 3.5v2M10.5 5.5c-.8 3.8-3.3 6.8-6.5 8.5M6 9c1.2 2 3 3.6 5 4.6"/><path d="M12.5 20.5l4-10 4 10M14 17h5"/>'),
    magnify: L('<circle cx="10.5" cy="10.5" r="6.2"/><path d="M15.2 15.2 20.5 20.5M10.5 8v5M8 10.5h5"/>', 2),
    undo: L('<path d="M9 7.5 4.5 12 9 16.5"/><path d="M4.5 12H15a4.5 4.5 0 0 1 0 9h-2"/>'),
    erase: L('<path d="M8.5 19.5h11M4.6 14.6 13.8 5.4a1.6 1.6 0 0 1 2.3 0l3.5 3.5a1.6 1.6 0 0 1 0 2.3l-7.8 7.8a1.6 1.6 0 0 1-1.1.5H8.2a1.6 1.6 0 0 1-1.1-.5l-2.5-2.5a1.6 1.6 0 0 1 0-2.3z"/><path d="M9.2 10l5.6 5.6"/>'),
    save: L('<path d="M12 4v11M7.5 10.5 12 15l4.5-4.5M5 19.5h14"/>'),
    pin: L('<path d="M9 3.5h6l-1 5 3 3H7l3-3zM12 11.5v9"/>'),
    text: L('<path d="M5 6V4.5h14V6M12 4.5v15M9 19.5h6"/>'),
    copy: L('<rect x="8.5" y="8.5" width="11" height="11" rx="2"/><path d="M15.5 8.5V6.5a2 2 0 0 0-2-2h-7a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h2"/>'),
    speaker: L('<path d="M4 9.5h3.2L11.5 5.5v13L7.2 14.5H4z"/><path d="M15 9a4.2 4.2 0 0 1 0 6"/>'),
    swap: L('<path d="M7 7.5h12M15.5 4l3.5 3.5-3.5 3.5M17 16.5H5M8.5 13 5 16.5 8.5 20"/>'),
    home: L('<path d="M4.5 10.5 12 4l7.5 6.5V19a1 1 0 0 1-1 1h-4v-5.5h-5V20h-4a1 1 0 0 1-1-1z"/>'),
    recents: L('<path d="M7 6v12M12 6v12M17 6v12"/>', 2),
    navHome: L('<rect x="6.5" y="6.5" width="11" height="11" rx="3.4"/>', 2),
    navBack: L('<path d="M14.5 5.5 8 12l6.5 6.5"/>', 2.2),
    lens: L('<circle cx="12" cy="12" r="3.2"/><path d="M4 8V6a2 2 0 0 1 2-2h2M16 4h2a2 2 0 0 1 2 2v2M20 16v2a2 2 0 0 1-2 2h-2M8 20H6a2 2 0 0 1-2-2v-2"/>'),
    bulb: L('<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.6 10.8c.6.5 1 1.3 1 2.2h5.2c0-.9.4-1.7 1-2.2A6 6 0 0 0 12 3z"/>'),
    shield: L('<path d="M12 3 4.5 6v5.5c0 4.6 3.2 8.2 7.5 9.5 4.3-1.3 7.5-4.9 7.5-9.5V6z"/><path d="M8.8 12l2.2 2.2 4.4-4.4"/>'),
    bell: L('<path d="M6 16.5V11a6 6 0 0 1 12 0v5.5l1.5 1.5h-15zM10 20.5h4"/>'),
    display: L('<circle cx="12" cy="12" r="4.2"/><path d="M12 2.8v1.8M12 19.4v1.8M2.8 12h1.8M19.4 12h1.8M5.5 5.5l1.3 1.3M17.2 17.2l1.3 1.3M5.5 18.5l1.3-1.3M17.2 6.8l1.3-1.3"/>'),
    batt: L('<rect x="7" y="4.5" width="10" height="17" rx="2.2"/><path d="M10 2.5h4M9.5 13.5h5M9.5 17h5"/>'),
    brush: L('<path d="M14.5 4.5l5 5-7.8 7.8-5-5z"/><path d="M6.7 12.3c-2.2.4-3.2 2.2-3.2 4.4 0 1.4-.6 2.3-1 2.8 3.6.5 6.6-.3 7.7-2.4"/>'),
    lockI: L('<rect x="5" y="10.5" width="14" height="10" rx="2.4"/><path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5"/>'),
    grid: L('<rect x="4" y="4" width="6.5" height="6.5" rx="1.8"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.8"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.8"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.8"/>'),
    link: L('<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3A4 4 0 0 0 11 18.7l1-1"/>'),
    modes: L('<circle cx="12" cy="12" r="8.5"/><path d="M12 3.5v17M12 7.5a4.5 4.5 0 0 1 0 9"/>'),
    user: L('<circle cx="12" cy="8.5" r="3.8"/><path d="M4.5 20c.9-3.8 3.9-6 7.5-6s6.6 2.2 7.5 6"/>'),
    star: L('<path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8-5.2-2.8-5.2 2.8 1-5.8-4.3-4.1 5.9-.9z"/>'),
    cloud: L('<path d="M7 18.5a4.5 4.5 0 0 1-.6-9 6 6 0 0 1 11.4 1.6A3.8 3.8 0 0 1 17.5 18.5z"/>'),
    heart: L('<path d="M12 20s-7.5-4.6-7.5-10A4.2 4.2 0 0 1 12 7.6 4.2 4.2 0 0 1 19.5 10c0 5.4-7.5 10-7.5 10z"/>'),
    wrench: L('<path d="M14.5 6.5a4 4 0 0 0 5 5L12 19a2.1 2.1 0 0 1-3-3z"/><path d="M14.5 6.5 17 4l3 3-2.5 2.5"/>'),
    access: L('<circle cx="12" cy="4.8" r="1.8"/><path d="M5 8.5l7 1.5 7-1.5M12 10v4.5M8.5 21l3.5-6.5 3.5 6.5"/>'),
    update: L('<path d="M19.5 12a7.5 7.5 0 1 1-2.2-5.3M19.5 4.5v4h-4"/><path d="M12 8.5v4l2.5 1.5"/>'),
    info: L('<circle cx="12" cy="12" r="8.6"/><path d="M12 11v5.5M12 7.6v.2"/>', 2),
    tips: L('<path d="M12 3.5a5.5 5.5 0 0 0-3.2 10c.5.4.8 1 .8 1.6V17h4.8v-1.9c0-.6.3-1.2.8-1.6A5.5 5.5 0 0 0 12 3.5zM9.6 20.5h4.8"/>'),
    weather: S('<circle cx="9.2" cy="9" r="4.4" fill="#ffc94d"/><path d="M8.6 19.6a3.7 3.7 0 0 1-.4-7.4 5 5 0 0 1 9.5-.7 4 4 0 0 1 .4 8.1z" fill="#fff" stroke="#c9d3e3" stroke-width=".9"/>'),
    apps: L('<circle cx="6" cy="6" r="1.4"/><circle cx="12" cy="6" r="1.4"/><circle cx="18" cy="6" r="1.4"/><circle cx="6" cy="12" r="1.4"/><circle cx="12" cy="12" r="1.4"/><circle cx="18" cy="12" r="1.4"/><circle cx="6" cy="18" r="1.4"/><circle cx="12" cy="18" r="1.4"/><circle cx="18" cy="18" r="1.4"/>'),
    buds: L('<path d="M7.5 4.5a3.5 3.5 0 0 0-3.5 3.5v2a3 3 0 0 0 3 3h1v6.5h2V8a3.5 3.5 0 0 0-2.5-3.5zM16.5 4.5A3.5 3.5 0 0 1 20 8v2a3 3 0 0 1-3 3h-1v6.5h-2V8a3.5 3.5 0 0 1 2.5-3.5z"/>'),
    watch: L('<rect x="6.5" y="6.5" width="11" height="11" rx="3.5"/><path d="M9 6.5l.6-3h4.8l.6 3M9 17.5l.6 3h4.8l.6-3M12 9.5V12l1.6 1"/>'),
  };

  /* ---------- small helpers ---------- */
  const stageOn = () => document.querySelector('#phonestage.' + ID);
  const scr = () => { const s = stageOn(); return s && s.querySelector('.screen'); };
  const motionOK = () => !(document.body.classList.contains('no-motion') || matchMedia('(prefers-reduced-motion: reduce)').matches);
  const lite = () => document.documentElement.classList.contains('perf-lite');
  const fx = (snd, hap) => { try { if (!window.ErrorOSSfx) return; if (snd) ErrorOSSfx.play(snd); if (hap) ErrorOSSfx.haptic(hap); } catch (_) { /* no audio */ } };
  const pad = n => String(n).padStart(2, '0');
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const springCurve = (z, w) => {
    const wd = w * Math.sqrt(1 - z * z), pts = [];
    for (let i = 0; i <= 40; i++) { const t = i / 40; pts.push(i === 40 ? '1' : (1 - Math.exp(-z * w * t) * (Math.cos(wd * t) + z * w / wd * Math.sin(wd * t))).toFixed(4)); }
    return `linear(${pts.join(', ')})`;
  };
  let SPRING = 'cubic-bezier(.2,1.2,.3,1)';
  try { if (CSS.supports('animation-timing-function', 'linear(0, 1)')) SPRING = springCurve(.7, 9); } catch (_) { /* old browser */ }
  let A = null; // the ErrorOS api, set by the hook
  const h = (...a) => A.h(...a);
  const $ = (q, r) => (r || document).querySelector(q);
  const $$ = (q, r) => [...(r || document).querySelectorAll(q)];
  const appName = id => (A.APPS[id] || {}).name || id;
  const appIdByName = name => Object.keys(A.APPS).find(k => A.APPS[k].name === name);
  const toast = m => A && A.toast(m);
  /* the app's own tile art (icons/appicons.js) or its glyph, for icons we draw ourselves */
  const tileArt = id => (window.ErrorOSIcons && ErrorOSIcons.render(id, 'pastel')) || A.ICON[id] || '';
  const iconEl = (id, cls = 's26-ic') => h('span', { class: cls, style: { '--c': (A.APPS[id] || {}).c || '#888' }, html: tileArt(id) });

  /* ---------- state (saved) ---------- */
  const DEF = { wall: 'flow', accent: 0, dark: false, eye: false, eyeLvl: 50, clock: 'classic', clockColor: 0, aod: true, nowbar: true, fp: true,
    nav: 'gesture', edge: true, edgeApps: null, swipeDown: true, sound: 'sound', mode: 'vivid', font: 100, qs: null, recents: 'list', penAuto: true, names: {} };
  const st = () => Object.assign({}, DEF, A.store.get('s26', {}));
  const save = patch => { const s = Object.assign(st(), patch); A.store.set('s26', s); return s; };
  const WALLS = [
    { id: 'flow', name: 'Flow', src: 'eras/s2026-wall.webp', dark: true },
    { id: 'daybreak', name: 'Daybreak', src: 'eras/s2026-wall-light.webp', dark: false },
    { id: 'jade', name: 'Jade', src: 'eras/s2026-wall-jade.webp', dark: true },
  ];
  const ACCENTS = [['Ocean', '#3478f6'], ['Iris', '#7b61ff'], ['Rose', '#e5487a'], ['Coral', '#f0603c'], ['Amber', '#d98b00'], ['Jade', '#1a9e78'], ['Teal', '#0f97b0'], ['Graphite', '#5f6670']];
  const CLOCK_COLORS = ['#ffffff', 'accent', '#ffd3e6', '#b9f2dc', '#ffe3a3', '#bcd4ff'];
  const CLOCKS = [['classic', 'Classic'], ['stack', 'Stacked'], ['outline', 'Outline'], ['wide', 'Wide'], ['analog', 'Analogue']];

  function applyTheme(stage) {
    const s = st(), acc = (ACCENTS[s.accent] || ACCENTS[0])[1], wall = WALLS.find(w => w.id === s.wall) || WALLS[0];
    stage.style.setProperty('--s26-acc', acc);
    stage.style.setProperty('--p-accent', acc);
    stage.style.setProperty("--s26-wall", `url("${new URL(wall.src, document.baseURI).href}")`);
    const cc = CLOCK_COLORS[s.clockColor] || '#fff';
    stage.style.setProperty('--s26-clock', cc === 'accent' ? `color-mix(in srgb, ${acc} 55%, #fff)` : cc);
    stage.style.setProperty('--s26-fs', (s.font / 100).toFixed(2));
    stage.style.setProperty('--s26-eye', (s.eyeLvl / 100 * .32 + .06).toFixed(3));
    stage.classList.toggle('s26-dark', !!s.dark);
    stage.classList.toggle('s26-lightwall', !wall.dark);
    stage.classList.toggle('s26-eyeon', !!s.eye);
    stage.classList.toggle('s26-buttons', s.nav === 'buttons');
    stage.classList.toggle('s26-noedge', !s.edge);
    stage.classList.toggle('s26-nonow', !s.nowbar);
    stage.classList.toggle('s26-nofp', !s.fp);
    stage.classList.toggle('s26-natural', s.mode === 'natural');
    stage.dataset.clock = s.clock;
    document.body.classList.toggle('muted', s.sound !== 'sound' || A.store.get('vol', 60) === 0);
    const sc = stage.querySelector('.screen');
    if (sc) { sc.querySelectorAll('[data-s26-clock]').forEach(paintClock); syncTiles(sc); }
  }

  /* =====================================================================
     CLOCKS: one renderer for the lock screen, the AOD and the style pickers
     ===================================================================== */
  const dateTxt = d => d.toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'long' });
  function paintClock(el) {
    const stage = stageOn(); if (!stage || !el) return;
    const style = el.dataset.style || stage.dataset.clock || 'classic';
    const d = new Date(), hh = pad(d.getHours()), mm = pad(d.getMinutes());
    const key = style + hh + mm;
    if (el._k === key) return;
    el._k = key;
    el.className = 's26-clock c-' + style + (el.dataset.extra ? ' ' + el.dataset.extra : '');
    if (style === 'analog') {
      if (!el.querySelector('svg')) {
        let ticks = '';
        for (let i = 0; i < 12; i++) ticks += `<rect x="49" y="${i % 3 ? 7 : 5}" width="2" height="${i % 3 ? 5 : 9}" rx="1" transform="rotate(${i * 30} 50 50)" opacity="${i % 3 ? .55 : 1}"/>`;
        el.innerHTML = `<svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="47" class="an-face"/><g class="an-ticks">${ticks}</g><rect class="an-h" x="47.6" y="24" width="4.8" height="30" rx="2.4"/><rect class="an-m" x="48.4" y="12" width="3.2" height="42" rx="1.6"/><circle cx="50" cy="50" r="3.4" class="an-dot"/></svg>`;
      }
      const m = d.getMinutes(), hr = d.getHours() % 12 + m / 60;
      el.querySelector('.an-h').setAttribute('transform', `rotate(${(hr * 30).toFixed(1)} 50 50)`);
      el.querySelector('.an-m').setAttribute('transform', `rotate(${m * 6} 50 50)`);
      el.setAttribute('aria-label', `${hh}:${mm}`);
      return;
    }
    if (style === 'stack' || style === 'outline') el.innerHTML = `<b>${hh}</b><b>${mm}</b>`;
    else el.innerHTML = `<b>${hh}</b><i>:</i><b>${mm}</b>`;
    el.setAttribute('aria-label', `${hh}:${mm}`);
  }
  const clockEl = (extra, style) => { const c = h('div', { class: 's26-clock', 'data-s26-clock': '', role: 'img' }); if (extra) c.dataset.extra = extra; if (style) c.dataset.style = style; paintClock(c); return c; };

  /* =====================================================================
     NOW BAR: live activities (music and a timer) shared by the lock screen, the AOD and the panel
     ===================================================================== */
  const NOW = {
    idx: 0, views: new Set(),
    items: [
      { k: 'music', title: 'Midnight Avenue', sub: 'Neon Harbour', playing: false, pos: 48, dur: 214 },
      { k: 'timer', title: 'Timer', total: 300, left: 300, running: false },
    ],
    get cur() { return this.items[this.idx]; },
    render() { this.views.forEach(f => { try { f(); } catch (_) { /* view gone */ } }); },
  };
  const mmss = s => `${Math.floor(s / 60)}:${pad(Math.floor(s % 60))}`;
  function nowAct(k, what) {
    const it = NOW.items.find(x => x.k === k);
    if (!it) return;
    if (k === 'music') {
      if (what === 'toggle') { it.playing = !it.playing; fx('tap', 'light'); }
      if (what === 'next' || what === 'prev') { const songs = [['Midnight Avenue', 'Neon Harbour'], ['Paper Satellites', 'The Quiet Hours'], ['Golden Static', 'Lumen Drift']]; const i = songs.findIndex(s => s[0] === it.title); const j = (i + (what === 'next' ? 1 : songs.length - 1)) % songs.length; it.title = songs[j][0]; it.sub = songs[j][1]; it.pos = 0; it.dur = 180 + j * 23; fx('tap', 'select'); }
    } else {
      if (what === 'toggle') { it.running = !it.running; if (it.left <= 0) it.left = it.total; fx('tap', 'light'); }
      if (what === 'add') { it.left += 60; it.total = Math.max(it.total, it.left); fx('tap', 'select'); }
      if (what === 'reset') { it.running = false; it.left = it.total = 300; fx('tap', 'select'); }
    }
    NOW.render();
  }
  function nowTick() {
    let any = false;
    NOW.items.forEach(it => {
      if (it.k === 'music' && it.playing) { it.pos = (it.pos + 1) % it.dur; any = true; }
      if (it.k === 'timer' && it.running) {
        it.left = Math.max(0, it.left - 1); any = true;
        if (!it.left) { it.running = false; it.left = it.total; fx('notify', 'success'); if (stageOn()) toast('Timer finished'); }
      }
    });
    if (any) NOW.render();
  }
  const nowArt = it => it.k === 'music' ? `<i class="nw-art"></i>` : `<i class="nw-art nw-timer">${IC.timer}</i>`;
  /* the pill: art, two lines of text, one control; swipe sideways for the next activity, tap to expand */
  function nowBar(where) {
    const pill = h('div', { class: 's26-now s26-now-' + where, role: 'group', 'aria-label': 'Now Bar' });
    const paint = () => {
      const it = NOW.cur;
      const ctl = it.k === 'music' ? (it.playing ? IC.pause : IC.play) : (it.running ? IC.pause : IC.play);
      const line2 = it.k === 'music' ? it.sub : (it.running ? 'Running' : 'Paused');
      const big = it.k === 'timer' ? mmss(it.left) : it.title;
      const prog = it.k === 'music' ? it.pos / it.dur : 1 - it.left / it.total;
      if (!pill._built) {
        pill._built = true;
        pill.innerHTML = '<span class="nw-l"></span><span class="nw-t"><b></b><small></small></span><button type="button" class="nw-ctl"></button><span class="nw-dots"></span><i class="nw-prog"><i></i></i>';
        pill.querySelector('.nw-ctl').addEventListener('click', e => { e.stopPropagation(); nowAct(NOW.cur.k, 'toggle'); });
      }
      pill.dataset.k = it.k;
      pill.querySelector('.nw-l').innerHTML = nowArt(it);
      pill.querySelector('.nw-t b').textContent = big;
      pill.querySelector('.nw-t small').textContent = line2;
      const c = pill.querySelector('.nw-ctl'); c.innerHTML = ctl; c.setAttribute('aria-label', (it.k === 'music' ? it.playing : it.running) ? 'Pause' : 'Play');
      pill.querySelector('.nw-dots').innerHTML = NOW.items.map((_, i) => `<i class="${i === NOW.idx ? 'on' : ''}"></i>`).join('');
      pill.querySelector('.nw-prog i').style.transform = `scaleX(${prog.toFixed(3)})`;
      pill.classList.toggle('live', it.k === 'music' ? it.playing : it.running);
    };
    NOW.views.add(paint); paint();
    let x0 = null, moved = false;
    pill.addEventListener('pointerdown', e => { if (e.target.closest('.nw-ctl')) return; e.stopPropagation(); x0 = e.clientX; moved = false; });
    pill.addEventListener('pointermove', e => { if (x0 != null && Math.abs(e.clientX - x0) > 8) moved = true; });
    pill.addEventListener('pointerup', e => {
      if (x0 == null) return;
      const dx = e.clientX - x0; x0 = null;
      if (Math.abs(dx) > 30) { NOW.idx = (NOW.idx + (dx < 0 ? 1 : NOW.items.length - 1)) % NOW.items.length; fx('tap', 'select'); pill.classList.remove('flip'); void pill.offsetWidth; pill.classList.add('flip'); NOW.render(); return; }
      if (!moved) nowExpand(pill);
    });
    pill.addEventListener('click', e => { if (e.detail === 0 && !e.target.closest('.nw-ctl')) nowExpand(pill); });
    pill.tabIndex = 0;
    return pill;
  }
  /* the expanded card grows out of the pill */
  function nowExpand(pill) {
    const host = pill.closest('.p-lock, .s26-aod, .p-shade') || pill.parentElement;
    if (!host || host.querySelector('.s26-nowx')) return;
    fx('tap', 'light');
    const card = h('div', { class: 's26-nowx', role: 'dialog', 'aria-label': 'Now Bar' });
    const paint = () => {
      const it = NOW.cur;
      if (it.k === 'music') {
        card.innerHTML = `<div class="nx-top"><i class="nw-art"></i><span><b>${it.title}</b><small>${it.sub}</small></span><button type="button" class="nx-x" aria-label="Close">${IC.close}</button></div>
          <div class="nx-bar"><i style="transform:scaleX(${(it.pos / it.dur).toFixed(3)})"></i></div><div class="nx-times"><span>${mmss(it.pos)}</span><span>${mmss(it.dur)}</span></div>
          <div class="nx-ctls"><button type="button" data-a="prev" aria-label="Previous">${IC.prev}</button><button type="button" data-a="toggle" class="big" aria-label="${it.playing ? 'Pause' : 'Play'}">${it.playing ? IC.pause : IC.play}</button><button type="button" data-a="next" aria-label="Next">${IC.next}</button></div>
          <button type="button" class="nx-open">Open Music</button>`;
      } else {
        card.innerHTML = `<div class="nx-top"><i class="nw-art nw-timer">${IC.timer}</i><span><b>Timer</b><small>${it.running ? 'Running' : 'Paused'}</small></span><button type="button" class="nx-x" aria-label="Close">${IC.close}</button></div>
          <div class="nx-big">${mmss(it.left)}</div>
          <div class="nx-ctls"><button type="button" data-a="reset" aria-label="Reset">${IC.undo}</button><button type="button" data-a="toggle" class="big" aria-label="${it.running ? 'Pause' : 'Start'}">${it.running ? IC.pause : IC.play}</button><button type="button" data-a="add" aria-label="Add one minute">+1:00</button></div>
          <button type="button" class="nx-open">Open Clock</button>`;
      }
    };
    NOW.views.add(paint); paint();
    const close = () => { NOW.views.delete(paint); card.classList.add('out'); setTimeout(() => card.remove(), 220); };
    card.addEventListener('pointerdown', e => e.stopPropagation());
    card.addEventListener('click', e => {
      e.stopPropagation();
      const b = e.target.closest('button'); if (!b) return;
      if (b.classList.contains('nx-x')) return close();
      if (b.classList.contains('nx-open')) { const k = NOW.cur.k; close(); A.Phone.open(k === 'music' ? 'music' : 'clock'); return; }
      nowAct(NOW.cur.k, b.dataset.a);
    });
    card._close = close;
    host.append(card);
  }

  /* =====================================================================
     NOTIFICATION CARDS (lock screen and panel): glyph in the app colour, swipe sideways to dismiss
     ===================================================================== */
  function dressNotif(n) {
    if (n._s26) return; n._s26 = true;
    const id = appIdByName(($('.pn-app', n) || {}).textContent) || 'about';
    const ic = $('.pn-ic', n); if (ic) ic.innerHTML = A.GLYPH[id] || '';
    n.style.setProperty('--nc', (A.APPS[id] || {}).c || '#888');
    swipeAway(n);
  }
  function swipeAway(n) {
    let x0 = null, y0 = 0, dx = 0, drag = false, pid = 0;
    n.style.touchAction = 'pan-y';
    n.addEventListener('pointerdown', e => { x0 = e.clientX; y0 = e.clientY; dx = 0; drag = false; pid = e.pointerId; e.stopPropagation(); });
    n.addEventListener('pointermove', e => {
      if (x0 == null) return;
      dx = e.clientX - x0;
      if (!drag && Math.abs(dx) > 8 && Math.abs(dx) > Math.abs(e.clientY - y0)) { drag = true; try { n.setPointerCapture(pid); } catch (_) { /* gone */ } n.style.transition = 'none'; }
      if (drag) { n.style.transform = `translateX(${dx}px)`; n.style.opacity = Math.max(0, 1 - Math.abs(dx) / n.offsetWidth).toFixed(2); }
    });
    const up = () => {
      if (x0 == null) return; x0 = null;
      if (!drag) return;
      n._dragged = true; setTimeout(() => { n._dragged = false; }, 60);
      if (Math.abs(dx) > n.offsetWidth * .35) {
        const title = (n.querySelector('b') || {}).textContent;
        n.style.transition = 'transform .22s cubic-bezier(.3,0,.8,.15), opacity .22s';
        n.style.transform = `translateX(${Math.sign(dx) * n.offsetWidth * 1.1}px)`; n.style.opacity = 0;
        fx(null, 'light');
        setTimeout(() => { const s = scr(); if (!s) return; s.querySelectorAll('.p-notif').forEach(o => { if ((o.querySelector('b') || {}).textContent === title) o.remove(); }); notifCount(); }, 230);
      } else { n.style.transition = 'transform .35s cubic-bezier(.2,.9,.3,1), opacity .35s'; n.style.transform = ''; n.style.opacity = ''; }
    };
    n.addEventListener('pointerup', up); n.addEventListener('pointercancel', up);
    n.addEventListener('click', e => { if (n._dragged) { e.stopImmediatePropagation(); e.preventDefault(); } }, true);
  }
  function notifCount() {
    const s = scr(); if (!s) return;
    const n = s.querySelectorAll('.p-shade .p-notif').length;
    const box = s.querySelector('.s26-np'); if (box) box.classList.toggle('empty', !n);
    const aod = s.querySelector('.s26-aod'); if (aod && aod._sync) aod._sync();
  }
  function pushNotif(n) {
    const s = scr(); if (!s) return;
    const make = onLock => {
      const c = h('button', { class: 'p-notif s26-new', type: 'button', html: '<span class="pn-ic"></span>' },
        h('span', { class: 'pn-body' }, h('span', { class: 'pn-head' }, h('small', { class: 'pn-app' }, appName(n.app)), h('small', { class: 'pn-when' }, 'now')), h('b', {}, n.title), h('span', { class: 'pn-text' }, n.text)));
      c.onclick = () => { if (onLock) A.Phone.unlock(); A.Phone.open(n.app); };
      dressNotif(c);
      return c;
    };
    const ll = s.querySelector('.p-lock-notifs'), sl = s.querySelector('.s26-nlist');
    if (ll) ll.prepend(make(true));
    if (sl) sl.prepend(make(false));
    fx('notify', 'medium'); notifCount();
  }

  /* =====================================================================
     LOCK SCREEN
     ===================================================================== */
  function buildLock(stage, screen) {
    const lock = $('.p-lock', screen);
    const head = h('div', { class: 's26-lhead' }, h('div', { class: 's26-ldate', 'data-s26-date': '' }, dateTxt(new Date())), clockEl('lock'),
      h('div', { class: 's26-lwx', html: `${IC.weather}<span>21°</span>` }));
    lock.insertBefore(head, $('.p-lock-notifs', lock));
    $$('.p-notif', lock).forEach(dressNotif);
    /* shortcuts in the corners (drag them out), the fingerprint target, the Now Bar */
    const sc = (side, id, icon, label) => {
      const b = h('button', { class: 's26-sc ' + side, type: 'button', 'aria-label': label + ' (swipe the icon to open)', html: `<i class="sc-ring"></i><span class="sc-ic">${icon}</span>` });
      b.addEventListener('pointerdown', e => {
        e.stopPropagation(); e.preventDefault();
        try { b.setPointerCapture(e.pointerId); } catch (_) { /* gone */ }
        const x0 = e.clientX, y0 = e.clientY; let d = 0;
        b.classList.add('hold'); fx(null, 'light');
        const ic = b.querySelector('.sc-ic');
        const mv = ev => { const dx = ev.clientX - x0, dy = ev.clientY - y0; d = Math.hypot(dx, dy); const k = Math.min(1, 64 / Math.max(1, d)); ic.style.transform = `translate(${dx * k}px, ${dy * k}px)`; b.classList.toggle('arm', d > 56); };
        const up = () => {
          b.removeEventListener('pointermove', mv); b.removeEventListener('pointerup', up); b.removeEventListener('pointercancel', up);
          b.classList.remove('hold', 'arm'); ic.style.transform = '';
          if (d > 56) { fx('unlock', 'success'); A.Phone.open(id); }
          else { hint(lock, 'Swipe the icon to open ' + label.toLowerCase()); b.classList.remove('nudge'); void b.offsetWidth; b.classList.add('nudge'); }
        };
        b.addEventListener('pointermove', mv); b.addEventListener('pointerup', up); b.addEventListener('pointercancel', up);
      });
      b.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); A.Phone.open(id); } });
      return b;
    };
    const fp = h('button', { class: 's26-fp', type: 'button', 'aria-label': 'Fingerprint: touch and hold to unlock', html: `<svg class="fp-ring" viewBox="0 0 80 80" aria-hidden="true"><circle cx="40" cy="40" r="36" pathLength="100"/></svg><span class="fp-ic">${IC.finger}</span>` });
    wireFinger(fp, () => A.Phone.unlock());
    const bottom = h('div', { class: 's26-lbottom' }, sc('left', 'phone', IC.phone, 'Phone'), nowBar('lock'), sc('right', 'camera', IC.cam, 'Camera'));
    lock.append(fp, h('div', { class: 's26-lhint', 'aria-live': 'polite' }, 'Swipe to unlock'), bottom);
    /* our own unlock drag replaces the shared one: any direction, from anywhere but the controls */
    lock.addEventListener('pointerdown', e => {
      if (e.button > 0) return;
      if (e.target.closest('.p-notif, .s26-now, .s26-nowx, .s26-sc, .s26-fp, .s26-ledit')) return;
      e.stopImmediatePropagation();
      lockDrag(stage, screen, e, !!e.target.closest('.s26-lhead'));
    }, true);
  }
  function hint(lock, text) {
    const el = lock.querySelector('.s26-lhint'); if (!el) return;
    el.textContent = text || 'Swipe to unlock';
    lock.classList.remove('s26-hinting'); void lock.offsetWidth; lock.classList.add('s26-hinting');
    clearTimeout(lock._ht); lock._ht = setTimeout(() => lock.classList.remove('s26-hinting'), 2200);
  }
  /* under-display fingerprint: hold, the ring fills, a ripple and you are in; let go early and it shakes */
  function wireFinger(fp, done) {
    let t = 0;
    const start = e => {
      if (e) { e.stopPropagation(); e.preventDefault(); }
      if (fp.classList.contains('scan')) return;
      fp.classList.remove('bad', 'ok'); fp.classList.add('scan'); fx(null, 'light');
      t = setTimeout(() => {
        fp.classList.add('ok'); fp.classList.remove('scan'); fx('unlock', 'success');
        setTimeout(() => { fp.classList.remove('ok'); done(); }, motionOK() ? 260 : 0);
      }, motionOK() ? 520 : 0);
    };
    const stop = () => {
      if (!fp.classList.contains('scan')) return;
      clearTimeout(t); fp.classList.remove('scan'); fp.classList.add('bad'); fx('error', 'warning');
      const lock = fp.closest('.p-lock'); if (lock) hint(lock, 'Hold your finger on the sensor');
      setTimeout(() => fp.classList.remove('bad'), 450);
    };
    fp.addEventListener('pointerdown', e => { try { fp.setPointerCapture(e.pointerId); } catch (_) { /* gone */ } start(e); });
    fp.addEventListener('pointerup', stop); fp.addEventListener('pointercancel', stop);
    fp.addEventListener('click', e => { e.stopPropagation(); if (e.detail === 0) { start(); } });
  }
  /* swipe in any direction: the lock lifts away and fades, home grows into place underneath; hold the clock to edit it */
  function lockDrag(stage, screen, e, onClock) {
    const lock = $('.p-lock', screen), home = $('.p-home', screen);
    const x0 = e.clientX, y0 = e.clientY, t0 = performance.now();
    let d = 0, dx = 0, dy = 0, moved = false, lastT = t0, lastD = 0, vel = 0;
    const holdT = onClock ? setTimeout(() => { if (!moved) { cleanup(); lockEdit(stage, screen); } }, 520) : 0;
    const mv = ev => {
      dx = ev.clientX - x0; dy = ev.clientY - y0; d = Math.hypot(dx, dy);
      const now = performance.now(); vel = (d - lastD) / Math.max(1, now - lastT); lastD = d; lastT = now;
      if (!moved && d > 8) { moved = true; clearTimeout(holdT); }
      if (!moved) return;
      const p = Math.min(1, d / 260);
      lock.style.transition = 'none'; home.style.transition = 'none';
      lock.style.transform = `translate(${dx * .12}px, ${dy * .12}px) scale(${(1 - p * .06).toFixed(3)})`; lock.style.opacity = (1 - p).toFixed(2);
      home.style.visibility = 'visible'; home.style.opacity = p.toFixed(2); home.style.transform = `scale(${(1.06 - p * .06).toFixed(3)})`;
    };
    const cleanup = () => { removeEventListener('pointermove', mv, true); removeEventListener('pointerup', up, true); removeEventListener('pointercancel', up, true); };
    const up = () => {
      cleanup(); clearTimeout(holdT);
      if (!moved) { hint(lock); lock.classList.add('s26-fpshow'); clearTimeout(lock._fpT); lock._fpT = setTimeout(() => lock.classList.remove('s26-fpshow'), 3000); return; }
      const go = d > 90 || (vel > .5 && d > 30);
      lock.style.transition = ''; home.style.transition = '';
      if (go) {
        fx('unlock', 'light');
        lock.style.transform = ''; lock.style.opacity = '';
        home.style.visibility = ''; home.style.opacity = ''; home.style.transform = '';
        A.Phone.unlock();
      } else {
        lock.style.transition = 'transform .4s cubic-bezier(.2,.9,.3,1), opacity .25s linear'; lock.style.transform = ''; lock.style.opacity = '';
        home.style.transition = 'opacity .2s linear'; home.style.opacity = '0';
        setTimeout(() => { lock.style.transition = ''; home.style.transition = ''; home.style.visibility = ''; home.style.opacity = ''; home.style.transform = ''; }, 420);
      }
    };
    addEventListener('pointermove', mv, true); addEventListener('pointerup', up, true); addEventListener('pointercancel', up, true);
  }
  /* edit the lock screen: clock styles and colours, live */
  function lockEdit(stage, screen) {
    const lock = $('.p-lock', screen);
    if (!lock || lock.querySelector('.s26-ledit')) return;
    fx(null, 'medium');
    const styles = h('div', { class: 'le-styles', role: 'listbox', 'aria-label': 'Clock styles' });
    const colors = h('div', { class: 'le-colors', role: 'listbox', 'aria-label': 'Clock colours' });
    const paint = () => {
      const s = st();
      styles.replaceChildren(...CLOCKS.map(([k, n]) => {
        const b = h('button', { type: 'button', class: 'le-st' + (s.clock === k ? ' on' : ''), role: 'option', 'aria-selected': String(s.clock === k), 'aria-label': n + ' clock' }, clockEl('mini', k), h('small', {}, n));
        b.onclick = () => { save({ clock: k }); fx('tap', 'select'); applyTheme(stage); paint(); };
        return b;
      }));
      colors.replaceChildren(...CLOCK_COLORS.map((c, i) => {
        const col = c === 'accent' ? (ACCENTS[s.accent] || ACCENTS[0])[1] : c;
        const b = h('button', { type: 'button', class: 'le-c' + (s.clockColor === i ? ' on' : ''), role: 'option', 'aria-selected': String(s.clockColor === i), 'aria-label': 'Clock colour ' + (i + 1), style: { '--cc': col } });
        b.onclick = () => { save({ clockColor: i }); fx('tap', 'select'); applyTheme(stage); paint(); };
        return b;
      }));
    };
    const done = () => { lock.classList.remove('s26-editing'); ed.classList.add('out'); setTimeout(() => ed.remove(), 260); fx('tap', 'light'); };
    const ed = h('div', { class: 's26-ledit', role: 'dialog', 'aria-label': 'Edit lock screen' },
      h('div', { class: 'le-top' }, h('button', { type: 'button', class: 'le-done', onclick: done }, 'Done')),
      h('div', { class: 'le-sheet' }, h('b', {}, 'Clock style'), styles, h('b', {}, 'Colour'), colors));
    ed._close = done;
    ed.addEventListener('pointerdown', e => e.stopPropagation());
    paint();
    lock.classList.add('s26-editing');
    lock.append(ed);
  }

  /* =====================================================================
     ALWAYS ON DISPLAY + the side key (single press: AOD, double press: camera)
     ===================================================================== */
  function aodOn(stage, screen, plain) {
    if (screen.querySelector('.s26-aod')) return;
    A.Phone.relock();
    const s = st();
    const icons = h('div', { class: 'aod-ics' });
    const fp = h('button', { class: 's26-fp aod-fp', type: 'button', 'aria-label': 'Fingerprint: touch and hold to unlock', html: `<svg class="fp-ring" viewBox="0 0 80 80" aria-hidden="true"><circle cx="40" cy="40" r="36" pathLength="100"/></svg><span class="fp-ic">${IC.finger}</span>` });
    const batt = h('div', { class: 'aod-batt' });
    const aod = h('div', { class: 's26-aod' + (plain || !s.aod ? ' blank' : ''), role: 'button', tabindex: '0', 'aria-label': 'Screen off. Tap to wake' },
      h('div', { class: 'aod-body' }, clockEl('aod'), h('div', { class: 'aod-date', 'data-s26-date': '' }, dateTxt(new Date())), batt, icons, s.nowbar ? nowBar('aod') : null), fp);
    const sync = () => {
      const pct = (($('.batt-pct', screen) || {}).textContent || '86%').replace(/\s/g, '');
      batt.innerHTML = `${IC.batt}<span>${pct}</span>`;
      const apps = [...new Set($$('.p-lock-notifs .p-notif', screen).map(n => appIdByName(($('.pn-app', n) || {}).textContent)).filter(Boolean))].slice(0, 4);
      icons.replaceChildren(...apps.map(id => h('i', { style: { '--nc': A.APPS[id].c }, html: A.GLYPH[id] || '' })));
    };
    aod._sync = sync; sync();
    const wake = unlockToo => {
      if (aod.classList.contains('out')) return;
      aod.classList.add('out'); stage.classList.remove('s26-off');
      if (unlockToo) A.Phone.unlock(); else fx('tap', 'light');
      setTimeout(() => aod.remove(), 380);
    };
    aod._wake = wake;
    wireFinger(fp, () => wake(true));
    aod.addEventListener('pointerdown', e => { if (!e.target.closest('.s26-fp, .s26-now, .s26-nowx')) e.stopPropagation(); }, true);
    aod.addEventListener('click', e => { if (e.target.closest('.s26-fp, .s26-now, .s26-nowx')) return; e.stopPropagation(); wake(false); });
    aod.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); wake(false); } });
    screen.append(aod);
    stage.classList.add('s26-off');
    fx('lock', 'heavy');
    requestAnimationFrame(() => aod.focus({ preventScroll: true }));
    clearTimeout(stage._s26msg);
    stage._s26msg = setTimeout(() => {
      if (!stageOn() || !stage.classList.contains('on-lock') || $('.p-lock-notifs .s26-new', screen)) return;
      pushNotif({ app: 'messages', title: 'Maya', text: 'Running 10 min late, save me a seat!' });
    }, 7000);
  }
  let lastPress = 0;
  function powerKey(stage, screen) {
    const now = performance.now(), dbl = now - lastPress < 380;
    lastPress = now;
    const aod = screen.querySelector('.s26-aod');
    if (dbl) { if (aod) aod._wake(false); else { const p = screen.querySelector('.s26-aod'); if (p) p.remove(); } stage.classList.remove('s26-off'); fx('unlock', 'medium'); A.Phone.open('camera'); return; }
    if (aod) aod._wake(false); else aodOn(stage, screen);
  }

  /* =====================================================================
     HOME: widget stack (clock + weather / calendar), battery widget, two pages, a page indicator with a home dot
     ===================================================================== */
  function wxCity() { const p = A.store.get('apps.wxPlace', null); if (p && p.name) return p.name; try { return Intl.DateTimeFormat().resolvedOptions().timeZone.split('/').pop().replace(/_/g, ' '); } catch (_) { return 'Your city'; } }
  const tempAt = x => Math.round(19.5 + 4.5 * Math.sin((x - 9) / 24 * Math.PI * 2));
  function buildHome(stage, screen) {
    const home = $('.p-home', screen), pages = $('.p-pages', home), g1 = $('.p-grid', pages);
    /* the stack: clock and weather first, calendar second; swipe it sideways or tap the dots */
    const wp1 = h('button', { type: 'button', class: 'ws-page ws-clock', 'aria-label': 'Weather', onclick: e => A.Phone.open('weather', null, e.currentTarget) },
      h('span', { class: 'wc-time' }, h('b', { 'data-s26-hm': '' })), h('span', { class: 'wc-date', 'data-s26-date': '' }, dateTxt(new Date())),
      h('span', { class: 'wc-wx' }, h('i', { html: IC.weather }), h('b', { class: 'wc-t' }, tempAt(new Date().getHours()) + '°'), h('small', { class: 'wc-city' }, wxCity()), h('small', {}, 'H 24°  L 15°')));
    const wp2 = h('button', { type: 'button', class: 'ws-page ws-cal', 'aria-label': 'Calendar', onclick: e => A.Phone.open('calendar', null, e.currentTarget) },
      h('span', { class: 'wk-day' }, h('small', { class: 'wk-wd' }), h('b', { class: 'wk-n' })), h('span', { class: 'wk-evs' }));
    const track = h('div', { class: 'ws-track' }, wp1, wp2);
    const dots = h('span', { class: 'ws-dots', 'aria-hidden': 'true' }, h('i', { class: 'on' }), h('i'));
    const stack = h('div', { class: 's26-wstack', role: 'group', 'aria-label': 'Widget stack' }, track, dots);
    let wi = 0;
    const goW = i => { wi = (i + 2) % 2; track.style.transform = `translateX(${-wi * 100}%)`; [...dots.children].forEach((d, j) => d.classList.toggle('on', j === wi)); };
    let sx = null, eat = false;
    stack.addEventListener('pointerdown', e => { sx = e.clientX; eat = false; e.stopPropagation(); });
    stack.addEventListener('pointerup', e => { if (sx == null) return; const dx = e.clientX - sx; sx = null; if (Math.abs(dx) > 28) { eat = true; goW(wi + (dx < 0 ? 1 : -1)); fx('tap', 'select'); } });
    stack.addEventListener('click', e => { if (eat) { eat = false; e.stopPropagation(); e.preventDefault(); } }, true);
    /* battery widget: this phone, the stylus, earbuds and a watch */
    const ring = (cls, icon, label) => h('span', { class: 'wb-dev ' + cls, 'aria-label': label }, h('span', { class: 'wb-ring', html: `<svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="17" class="bg"/><circle cx="20" cy="20" r="17" class="fg" pathLength="100" stroke-dasharray="0 100" transform="rotate(-90 20 20)"/></svg><i>${icon}</i>` }), h('b', {}));
    const batt = h('button', { type: 'button', class: 's26-wbatt', 'aria-label': 'Batteries', onclick: () => openSettings('battery') },
      ring('wb-phone', IC.batt, 'This phone'), ring('wb-pen', IC.pen, 'Stylus'), ring('wb-buds', IC.buds, 'Earbuds'), ring('wb-watch', IC.watch, 'Watch'));
    const icons = $$(':scope > .p-app-ic', g1);
    g1.prepend(stack);
    const first = icons.slice(0, 8), rest = icons.slice(8);
    first[first.length - 1].after(batt);
    const g2 = h('div', { class: 'p-grid s26-g2' });
    rest.forEach(b => g2.append(b));
    pages.append(g2);
    const pd = $('.p-dots', home);
    if (pd) { pd.replaceChildren(h('i', { class: 'on home', 'aria-label': 'Home page' }), h('i')); pd.setAttribute('role', 'tablist'); }
    paintWidgets(screen);
    homeGestures(stage, screen, home);
  }
  function paintWidgets(screen) {
    const d = new Date();
    $$('[data-s26-hm]', screen).forEach(el => { el.textContent = `${pad(d.getHours())}:${pad(d.getMinutes())}`; });
    $$('[data-s26-date]', screen).forEach(el => { el.textContent = dateTxt(d); });
    const wk = $('.ws-cal', screen);
    if (wk) {
      $('.wk-wd', wk).textContent = d.toLocaleDateString(undefined, { weekday: 'long' });
      $('.wk-n', wk).textContent = d.getDate();
      const ymd = x => `${x.getFullYear()}-${pad(x.getMonth() + 1)}-${pad(x.getDate())}`, today = ymd(d);
      const evs = (A.store.get('apps.events', null) || []).filter(e => e && e.date >= today).sort((a, b) => (a.date + (a.time || '')).localeCompare(b.date + (b.time || ''))).slice(0, 2);
      $('.wk-evs', wk).replaceChildren(...(evs.length ? evs.map(e => h('span', { class: 'wk-ev' }, h('b', {}, e.title), h('small', {}, e.date === today ? (e.time || 'Today') : e.date))) : [h('span', { class: 'wk-none' }, 'No events today'), h('small', { class: 'wk-hint' }, 'Tap to add one')]));
    }
    const pct = parseInt((($('.batt-pct', screen) || {}).textContent) || '86', 10) || 86;
    const pen = stageOn() && stageOn().classList.contains('s26-pen-out') ? 88 : 100;
    [['wb-phone', pct], ['wb-pen', pen], ['wb-buds', 64], ['wb-watch', 78]].forEach(([c, v]) => {
      const el = $('.' + c, screen); if (!el) return;
      $('.fg', el).setAttribute('stroke-dasharray', `${Math.max(1, v)} 100`);
      $('b', el).textContent = v + '%';
      el.classList.toggle('low', v <= 20);
    });
  }
  /* swipe up for the app drawer (it follows the finger), swipe down for the panel, hold for the home menu */
  function homeGestures(stage, screen, home) {
    const drawer = $('.p-drawer', screen);
    let g = null;
    home.addEventListener('pointerdown', e => {
      if (e.button > 0 || !stage.classList.contains('on-home') || e.target.closest('.s26-wstack, input')) { g = null; return; }
      g = { x0: e.clientX, y0: e.clientY, t0: performance.now(), dir: null, dy: 0, id: e.pointerId, ic: e.target.closest('.p-app-ic'), lp: 0 };
      const gg = g;
      gg.lp = setTimeout(() => { if (g === gg && !gg.dir) { gg.dir = 'hold'; homeHold(stage, screen, gg.ic, e); } }, 480);
    });
    home.addEventListener('pointermove', e => {
      if (!g || e.pointerId !== g.id || g.dir === 'hold') return;
      const dx = e.clientX - g.x0, dy = e.clientY - g.y0;
      if (!g.dir) {
        if (Math.abs(dy) < 10 || Math.abs(dy) < Math.abs(dx) * 1.2) { if (Math.abs(dx) > 10) { clearTimeout(g.lp); g = null; } return; }
        g.dir = dy < 0 ? 'up' : 'down'; clearTimeout(g.lp);
        try { home.setPointerCapture(g.id); } catch (_) { /* gone */ }
      }
      g.dy = dy;
      if (g.dir === 'up' && drawer) {
        const p = clamp(-dy / 320, 0, 1);
        drawer.style.transition = 'none'; drawer.style.visibility = 'visible';
        drawer.style.opacity = p.toFixed(3); drawer.style.transform = `translateY(${((1 - p) * 26).toFixed(1)}%)`;
        home.style.transition = 'none'; home.style.opacity = (1 - p).toFixed(3); home.style.transform = `scale(${(1 - p * .04).toFixed(3)})`;
      } else if (g.dir === 'down') {
        const sh = $('.p-shade', screen);
        if (st().swipeDown && sh) { setView(sh, 'n'); sh.style.transition = 'none'; sh.style.visibility = 'visible'; sh.style.transform = `translateY(calc(-100% + ${Math.max(0, dy * 1.5).toFixed(0)}px))`; }
      }
    });
    const end = e => {
      if (!g || e.pointerId !== g.id) return;
      const s = g; g = null; clearTimeout(s.lp);
      if (!s.dir || s.dir === 'hold') return;
      const eat = ce => { ce.stopPropagation(); ce.preventDefault(); };
      addEventListener('click', eat, true); setTimeout(() => removeEventListener('click', eat, true), 300);
      const v = s.dy / Math.max(1, performance.now() - s.t0);
      if (s.dir === 'up' && drawer) {
        const open = s.dy < -90 || v < -.45;
        drawer.style.transition = ''; drawer.style.visibility = ''; drawer.style.opacity = ''; drawer.style.transform = '';
        home.style.transition = 'opacity .3s, transform .4s cubic-bezier(.2,.9,.3,1)'; home.style.opacity = ''; home.style.transform = '';
        setTimeout(() => { home.style.transition = ''; }, 420);
        if (open) { A.Phone.toggleDrawer(true); fx(null, 'light'); }
      } else if (s.dir === 'down') {
        const sh = $('.p-shade', screen);
        if (sh) { sh.style.transition = ''; sh.style.visibility = ''; sh.style.transform = ''; }
        if (st().swipeDown && s.dy > 50) A.Phone.toggleShade(true);
      }
    };
    home.addEventListener('pointerup', end); home.addEventListener('pointercancel', end);
    home.addEventListener('contextmenu', e => { if (stage.classList.contains('on-home')) e.preventDefault(); });
  }
  /* touch and hold: an app's popup, or the home screen menu */
  function homeHold(stage, screen, ic, e) {
    fx(null, 'medium');
    const eat = ce => { ce.stopPropagation(); ce.preventDefault(); };
    addEventListener('click', eat, true); setTimeout(() => removeEventListener('click', eat, true), 400);
    if (ic) {
      const id = ic.dataset.app, r = ic.getBoundingClientRect();
      ic.classList.add('s26-lift');
      const m = A.Menu.open([
        { label: 'App info', icon: IC.info, act: () => openSettings('apps', id) },
        { label: 'Add to Edge panel', icon: IC.grid, act: () => { const s = st(), list = (s.edgeApps || EDGE_DEF).filter(x => x !== id); list.unshift(id); save({ edgeApps: list.slice(0, 10) }); buildEdgeList(screen); toast(`${appName(id)} added to the Edge panel`); } },
        { label: 'Select', icon: IC.check, act: () => toast('Drag to move apps between pages') },
      ], Math.max(8, r.left - 20), r.bottom + 6, { cls: 'phone-menu s26-pop' });
      new MutationObserver((_, o) => { if (!m.isConnected) { ic.classList.remove('s26-lift'); o.disconnect(); } }).observe(document.body, { childList: true });
    } else {
      A.Menu.open([
        { label: 'Wallpaper and style', icon: IC.brush, act: () => openSettings('wallpaper') },
        { label: 'Widgets', icon: IC.grid, act: () => toast('Widgets: Clock + weather, Calendar, Battery') },
        { label: 'Lock screen', icon: IC.lockI, act: () => { A.Phone.relock(); setTimeout(() => lockEdit(stage, screen), 420); } },
        { label: 'Settings', icon: IC.gear, act: () => openSettings('home') },
      ], Math.min(e.clientX, innerWidth - 240), e.clientY + 8, { cls: 'phone-menu s26-pop' });
    }
  }

  /* =====================================================================
     APP DRAWER: a search bar, then pages of 4 x 5 apps swiped sideways, page dots
     ===================================================================== */
  function buildDrawer(stage, screen) {
    const dr = $('.p-drawer', screen); if (!dr) return;
    const q = $('.dr-search', dr), grid = $('.dr-grid', dr);
    q.placeholder = 'Search'; q.setAttribute('aria-label', 'Search apps');
    const more = h('button', { type: 'button', class: 'dr-more', 'aria-label': 'More options', html: IC.dots, onclick: ev => {
      const r = ev.currentTarget.getBoundingClientRect();
      A.Menu.open([{ label: 'Sort: Alphabetical order', act: () => { sortMode = 'az'; layout(); } }, { label: 'Sort: Custom order', act: () => { sortMode = 'custom'; layout(); } }, { label: 'Settings', act: () => openSettings('home') }], r.right - 230, r.bottom + 4, { cls: 'phone-menu s26-pop' });
    } });
    const top = h('div', { class: 'dr-top' }, h('span', { class: 'dr-q', html: IC.search }, q), more);
    q.parentNode && q.remove();
    top.querySelector('.dr-q').append(q);
    const pagesEl = h('div', { class: 's26-drp' }), dots = h('div', { class: 's26-drdots', 'aria-hidden': 'true' });
    const all = $$('.p-app-ic', grid);
    let sortMode = 'az';
    const ord = id => { const i = A.APP_ORDER.indexOf(id); return i < 0 ? 999 : i; };
    const layout = () => {
      const list = sortMode === 'az' ? all.slice().sort((a, b) => appName(a.dataset.app).localeCompare(appName(b.dataset.app))) : all.slice().sort((a, b) => ord(a.dataset.app) - ord(b.dataset.app));
      const n = Math.ceil(list.length / 20);
      pagesEl.replaceChildren(...Array.from({ length: n }, (_, i) => h('div', { class: 's26-drpage' }, list.slice(i * 20, i * 20 + 20))));
      dots.replaceChildren(...Array.from({ length: n }, (_, i) => h('i', { class: i ? '' : 'on' })));
      pagesEl.scrollLeft = 0;
    };
    layout();
    pagesEl.addEventListener('scroll', () => { const i = Math.round(pagesEl.scrollLeft / Math.max(1, pagesEl.clientWidth)); [...dots.children].forEach((d, j) => d.classList.toggle('on', i === j)); }, { passive: true });
    mouseScroller(pagesEl);
    $$('.dr-tabs, .dr-close', dr).forEach(x => x.remove());
    dr.prepend(h('div', { class: 's26-drbg', 'aria-hidden': 'true' }), top);
    grid.before(pagesEl);
    dr.append(dots);
    q.addEventListener('input', () => dr.classList.toggle('searching', !!q.value.trim()));
    new MutationObserver(() => { if (!dr.classList.contains('open')) { if (dr.classList.contains('searching')) dr.classList.remove('searching'); setTimeout(() => { if (!dr.classList.contains('open')) pagesEl.scrollLeft = 0; }, 400); } }).observe(dr, { attributes: true, attributeFilter: ['class'] });
    /* swipe down from the first rows closes it (the shared handler uses the search grid, which is hidden here) */
    let y0 = null;
    pagesEl.addEventListener('pointerdown', e => { y0 = e.clientY; });
    pagesEl.addEventListener('pointerup', e => { if (y0 != null && e.clientY - y0 > 80 && Math.abs(e.clientY - y0) > 40) A.Phone.toggleDrawer(false); y0 = null; });
  }
  /* mouse and pen: drag a scroll-snap strip sideways, 1:1, then settle on the nearest page */
  function mouseScroller(el) {
    let g = null, eat = false;
    el.addEventListener('pointerdown', e => { eat = false; if (e.pointerType === 'touch' || e.button !== 0) return; g = { x0: e.clientX, s0: el.scrollLeft, id: e.pointerId, drag: false, t: performance.now() }; });
    el.addEventListener('pointermove', e => {
      if (!g || e.pointerId !== g.id) return;
      const dx = e.clientX - g.x0;
      if (!g.drag) { if (Math.abs(dx) < 8) return; g.drag = true; eat = true; el.style.scrollSnapType = 'none'; try { el.setPointerCapture(g.id); } catch (_) { /* gone */ } }
      const k = el.offsetWidth / (el.getBoundingClientRect().width || 1);
      el.scrollLeft = g.s0 - dx * k;
    });
    const end = e => {
      if (!g || e.pointerId !== g.id) return;
      const s = g; g = null; if (!s.drag) return;
      const W = el.clientWidth || 1, dx = e.clientX - s.x0, cur = Math.round(s.s0 / W);
      let to = Math.abs(dx) > W * .2 ? cur + (dx < 0 ? 1 : -1) : cur;
      to = clamp(to, 0, Math.round(el.scrollWidth / W) - 1);
      el.scrollTo({ left: to * W, behavior: motionOK() ? 'smooth' : 'auto' });
      setTimeout(() => { el.style.scrollSnapType = ''; }, 420);
    };
    el.addEventListener('pointerup', end); el.addEventListener('pointercancel', end);
    el.addEventListener('click', e => { if (eat) { e.stopPropagation(); e.preventDefault(); eat = false; } }, true);
  }

  /* =====================================================================
     THE PANEL: notifications (pull from the top-left) and quick settings (pull from the top-right),
     two pages of one sheet; swipe sideways to switch, swipe up to close
     ===================================================================== */
  const NET = 'ErrorOS-5G';
  const QS_ALL = {
    torch: ['Flashlight', IC.torch], sound: ['Sound', IC.sound], plane: ['Airplane mode', IC.plane], sun: ['Auto rotate', IC.rotate],
    saver: ['Power saving', IC.saver], dark: ['Dark mode', IC.dark], moon: ['Do not disturb', IC.dnd], loc: ['Location', IC.loc],
    eye: ['Eye comfort shield', IC.eye], pen: ['Stylus', IC.pen], hotspot: ['Mobile Hotspot', IC.hotspot], nfc: ['NFC', IC.nfc],
  };
  const QS_DEF = ['torch', 'sound', 'plane', 'sun', 'saver', 'dark', 'moon', 'loc', 'eye', 'pen'];
  function setView(sh, v) { if (sh) sh.dataset.v = v; }
  function syncTiles(screen) {
    const s = st(), stage = stageOn();
    const set = (k, on, label) => $$(`.s26-qs [data-k="${k}"]`, screen).forEach(b => { b.classList.toggle('on', !!on); b.setAttribute('aria-pressed', String(!!on)); if (label) { const l = $('.t-label', b); if (l) l.textContent = label; } });
    set('dark', s.dark); set('eye', s.eye);
    set('sound', s.sound !== 'mute', s.sound === 'sound' ? 'Sound' : s.sound === 'vibrate' ? 'Vibrate' : 'Mute');
    $$('.s26-qs [data-k="sound"] .t-ic', screen).forEach(i => { i.innerHTML = s.sound === 'sound' ? IC.sound : s.sound === 'vibrate' ? IC.vib : IC.mute; });
    set('pen', stage && stage.classList.contains('s26-pen-out'), stage && stage.classList.contains('s26-pen-out') ? 'Stylus out' : 'Stylus');
    const wifi = $('.s26-qs .qtile[data-k="wifi"]', screen), bt = $('.s26-qs .qtile[data-k="bt"]', screen);
    if (wifi) $('.t-state', wifi).textContent = wifi.classList.contains('on') ? NET : 'Off';
    if (bt) $('.t-state', bt).textContent = bt.classList.contains('on') ? 'Edge Buds 3' : 'Off';
    const vol = $('.s26-vol input', screen); if (vol && document.activeElement !== vol) { vol.value = document.body.classList.contains('muted') ? 0 : A.store.get('vol', 60); sliderFill(vol); }
  }
  function sliderFill(inp) { const p = (inp.value - inp.min) / (inp.max - inp.min); const f = inp.parentElement.querySelector('.sl-fill'); if (f) f.style.transform = `scaleX(${Math.max(.001, p).toFixed(3)})`; inp.parentElement.style.setProperty('--p', p.toFixed(3)); }
  function slider(cls, icon, inp, label) {
    inp.classList.add('sl-in'); inp.setAttribute('aria-label', label);
    const w = h('label', { class: 's26-slider ' + cls }, h('i', { class: 'sl-fill' }), h('span', { class: 'sl-ic', html: icon }), inp);
    inp.addEventListener('input', () => sliderFill(inp));
    requestAnimationFrame(() => sliderFill(inp));
    return w;
  }
  function buildPanel(stage, screen) {
    const sh = $('.p-shade', screen); if (!sh) return;
    setView(sh, 'n');
    /* ---- notifications page ---- */
    const list = h('div', { class: 's26-nlist' });
    $$('.p-notifs .p-notif', sh).forEach(n => { dressNotif(n); list.append(n); });
    const media = nowBar('panel');
    const np = h('section', { class: 's26-np', 'aria-label': 'Notifications' },
      h('div', { class: 'np-head' }, h('b', { 'data-s26-hm': '' }), h('span', { 'data-s26-date': '' }, dateTxt(new Date())),
        h('button', { type: 'button', class: 'np-go', 'aria-label': 'Quick settings', html: IC.chevR, onclick: () => { setView(sh, 'q'); fx('tap', 'select'); } })),
      media,
      h('div', { class: 'np-title' }, 'Notifications'),
      list,
      h('p', { class: 'np-empty' }, 'No notifications'),
      h('div', { class: 'np-foot' },
        h('button', { type: 'button', onclick: () => openSettings('notifications') }, 'Notification settings'),
        h('button', { type: 'button', class: 'np-clear', onclick: () => { $$('.p-notif', list).forEach((n, i) => { n.style.transition = `transform .3s ${i * 40}ms cubic-bezier(.3,0,.8,.15), opacity .3s ${i * 40}ms`; n.style.transform = 'translateX(110%)'; n.style.opacity = 0; }); fx('trash', 'light'); setTimeout(() => { $$('.p-notif', list).forEach(n => n.remove()); notifCount(); }, 320 + list.children.length * 40); } }, 'Clear')));
    /* ---- quick settings page ---- */
    const tiles = $('.qs-tiles', sh);
    const base = k => tiles && tiles.querySelector(`.qtile[data-k="${k}"]`);
    const big = h('div', { class: 'qs-big' });
    [['wifi', 'Wi-Fi', IC.wifiL], ['bt', 'Bluetooth', IC.bt]].forEach(([k, n, ic]) => {
      const b = base(k); if (!b) return;
      b.classList.add('qs-wide'); $('.t-ic', b).innerHTML = ic; $('.t-label', b).textContent = n;
      b.addEventListener('click', () => { fx('tap', 'light'); syncTiles(screen); });
      big.append(b);
    });
    const round = h('div', { class: 'qs-round' });
    const makeRound = k => {
      const [label, ic] = QS_ALL[k];
      let b = base(k);
      if (b) { b.classList.add('qs-r'); $('.t-ic', b).innerHTML = ic; $('.t-label', b).textContent = label; if (!b._s26) { b._s26 = 1; b.addEventListener('click', () => { fx('tap', 'light'); if (k === 'moon') stage.classList.toggle('s26-dnd', b.classList.contains('on')); if (k === 'saver') stage.classList.toggle('s26-saver', b.classList.contains('on')); }); } return b; }
      b = h('button', { class: 'qtile qs-r', type: 'button', 'data-k': k, 'aria-pressed': 'false', html: `<span class="t-ic">${ic}</span>` }, h('span', { class: 't-label' }, label), h('small', { class: 't-state' }));
      b.addEventListener('click', () => qsExtra(stage, screen, k, b));
      return b;
    };
    const fillRound = () => { const order = st().qs || QS_DEF; round.replaceChildren(...order.filter(k => QS_ALL[k]).map(makeRound)); syncTiles(screen); };
    fillRound();
    /* long-press a button: its settings page */
    round.addEventListener('pointerdown', e => {
      const b = e.target.closest('.qs-r'); if (!b) return;
      clearTimeout(round._lp);
      round._lp = setTimeout(() => { b._held = true; fx(null, 'medium'); A.Phone.toggleShade(false); openSettings({ torch: 'advanced', sound: 'sounds', plane: 'connections', sun: 'display', saver: 'battery', dark: 'display', moon: 'notifications', loc: 'connections', eye: 'display', pen: 'advanced', hotspot: 'connections', nfc: 'connections' }[b.dataset.k] || 'root'); }, 520);
    });
    ['pointerup', 'pointercancel', 'pointerleave'].forEach(ev => round.addEventListener(ev, () => clearTimeout(round._lp)));
    round.addEventListener('click', e => { const b = e.target.closest('.qs-r'); if (b && b._held) { b._held = false; e.stopImmediatePropagation(); e.preventDefault(); } }, true);
    const brIn = $('.qs-bright input', sh);
    const volIn = h('input', { type: 'range', min: 0, max: 100, value: A.store.get('vol', 60) });
    volIn.addEventListener('input', () => { const v = +volIn.value; A.store.set('vol', v); if (v > 0 && st().sound === 'mute') save({ sound: 'sound' }); document.body.classList.toggle('muted', v === 0 || st().sound !== 'sound'); syncTiles(screen); });
    const sliders = h('div', { class: 'qs-sliders' }, brIn ? slider('s26-bright', IC.sun, brIn, 'Brightness') : null, slider('s26-vol', IC.vol, volIn, 'Media volume'));
    const out = st().out || 'This phone';
    const mediaOut = h('div', { class: 'qs-cards' },
      h('button', { type: 'button', class: 'qs-card qs-out', onclick: () => pickSheet(screen, 'Media output', ['This phone', 'Edge Buds 3', 'Living room speaker'], st().out || 'This phone', v => { save({ out: v }); $('.qs-out small', screen).textContent = v; toast('Playing on ' + v); }) },
        h('span', { class: 'qc-ic', html: IC.music }), h('span', {}, h('b', {}, 'Media output'), h('small', {}, out))),
      h('button', { type: 'button', class: 'qs-card qs-cast', onclick: e => { const b = e.currentTarget; pickSheet(screen, 'Screen cast', ['Off', 'Living room TV', 'Office monitor'], st().cast || 'Off', v => { save({ cast: v }); b.classList.toggle('on', v !== 'Off'); $('small', b).textContent = v === 'Off' ? 'Not connected' : v; if (v !== 'Off') toast('Casting to ' + v); }); } },
        h('span', { class: 'qc-ic', html: IC.cast }), h('span', {}, h('b', {}, 'Screen cast'), h('small', {}, st().cast && st().cast !== 'Off' ? st().cast : 'Not connected'))),
      h('button', { type: 'button', class: 'qs-card qs-modes', onclick: e => { const b = e.currentTarget; pickSheet(screen, 'Modes', ['None', 'Sleep', 'Work', 'Driving', 'Exercise'], st().modeName || 'None', v => { save({ modeName: v }); $('small', b).textContent = v === 'None' ? 'Off' : v; b.classList.toggle('on', v !== 'None'); }); } },
        h('span', { class: 'qc-ic', html: IC.modes }), h('span', {}, h('b', {}, 'Modes'), h('small', {}, st().modeName && st().modeName !== 'None' ? st().modeName : 'Off'))));
    const qs = h('section', { class: 's26-qs', 'aria-label': 'Quick settings' },
      h('div', { class: 'qs-top' }, h('span', { class: 'qs-when' }, h('b', { 'data-s26-hm': '' }), h('small', { 'data-s26-date': '' }, dateTxt(new Date()))),
        h('button', { type: 'button', class: 'qs-ib', 'aria-label': 'Edit buttons', html: IC.edit, onclick: () => qsEdit(stage, screen, fillRound) }),
        h('button', { type: 'button', class: 'qs-ib', 'aria-label': 'Power', html: IC.power, onclick: () => powerMenu(stage, screen) }),
        h('button', { type: 'button', class: 'qs-ib', 'aria-label': 'Settings', html: IC.gear, onclick: () => openSettings('root') })),
      big, round, sliders, mediaOut,
      h('button', { type: 'button', class: 'qs-back', onclick: () => { setView(sh, 'n'); fx('tap', 'select'); } }, h('span', { html: IC.chevL }), 'Notifications'));
    const trackEl = h('div', { class: 's26-ptrack' }, np, qs);
    const pdots = h('div', { class: 's26-pdots', 'aria-hidden': 'true' }, h('i'), h('i'));
    sh.replaceChildren(trackEl, pdots, h('div', { class: 'shade-handle' }));
    $$('.qs-head, .qs-tiles, .qs-bright, .p-notifs', sh).forEach(x => x.remove());
    notifCount();
    /* sideways swipe switches pages */
    let sx = null, sy = 0;
    sh.addEventListener('pointerdown', e => { if (e.target.closest('input, .s26-slider, .p-notif, .s26-now')) { sx = null; return; } sx = e.clientX; sy = e.clientY; });
    sh.addEventListener('pointerup', e => {
      if (sx == null) return;
      const dx = e.clientX - sx, dy = e.clientY - sy; sx = null;
      if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.4) { setView(sh, dx < 0 ? 'q' : 'n'); fx('tap', 'select'); }
    });
    new MutationObserver(() => { if (!sh.classList.contains('open')) setTimeout(() => { if (!sh.classList.contains('open')) { setView(sh, 'n'); const ed = $('.s26-qedit', sh); if (ed) ed.remove(); } }, 420); else syncTiles(screen); })
      .observe(sh, { attributes: true, attributeFilter: ['class'] });
  }
  /* our own quick settings buttons */
  function qsExtra(stage, screen, k, b) {
    const s = st();
    fx('tap', 'light');
    if (k === 'dark') save({ dark: !s.dark });
    else if (k === 'eye') save({ eye: !s.eye });
    else if (k === 'sound') { const nx = { sound: 'vibrate', vibrate: 'mute', mute: 'sound' }[s.sound] || 'sound'; save({ sound: nx }); if (nx === 'vibrate') fx(null, [0, 60, 40, 60]); toast(nx === 'sound' ? 'Sound on' : nx === 'vibrate' ? 'Vibrate' : 'Mute'); }
    else if (k === 'pen') { penToggle(stage, screen); return; }
    else { b.classList.toggle('on'); b.setAttribute('aria-pressed', String(b.classList.contains('on'))); if (k === 'hotspot') toast(b.classList.contains('on') ? 'Mobile Hotspot on: ' + NET.replace('5G', 'Hotspot') : 'Mobile Hotspot off'); return; }
    applyTheme(stage);
  }
  /* edit mode: tap a button to move it between "active" and "available" */
  function qsEdit(stage, screen, refill) {
    const sh = $('.p-shade', screen); if (!sh || $('.s26-qedit', sh)) return;
    fx('tap', 'light');
    let order = (st().qs || QS_DEF).slice();
    const act = h('div', { class: 'qe-grid' }), avail = h('div', { class: 'qe-grid' });
    const cell = (k, on) => h('button', { type: 'button', class: 'qe-b' + (on ? ' on' : ''), 'aria-label': (on ? 'Remove ' : 'Add ') + QS_ALL[k][0], onclick: () => { order = on ? order.filter(x => x !== k) : [...order, k]; fx('tap', 'select'); paint(); } },
      h('span', { class: 'qe-ic', html: QS_ALL[k][1] }), h('i', { class: 'qe-badge', html: on ? IC.minus : IC.plus }), h('small', {}, QS_ALL[k][0]));
    const paint = () => { act.replaceChildren(...order.map(k => cell(k, true))); avail.replaceChildren(...Object.keys(QS_ALL).filter(k => !order.includes(k)).map(k => cell(k, false))); };
    const ed = h('div', { class: 's26-qedit', role: 'dialog', 'aria-label': 'Edit buttons' },
      h('div', { class: 'qe-head' }, h('b', {}, 'Edit'), h('button', { type: 'button', class: 'qe-reset', onclick: () => { order = QS_DEF.slice(); paint(); } }, 'Reset')),
      h('small', { class: 'qe-sub' }, 'Tap a button to remove it or add it'),
      h('div', { class: 'qe-sec' }, 'Active buttons'), act, h('div', { class: 'qe-sec' }, 'Available buttons'), avail,
      h('button', { type: 'button', class: 'qe-done', onclick: () => { save({ qs: order }); refill(); ed.classList.add('out'); setTimeout(() => ed.remove(), 240); fx('tap', 'light'); } }, 'Done'));
    ed.addEventListener('pointerdown', e => e.stopPropagation());
    ed._close = () => { ed.classList.add('out'); setTimeout(() => ed.remove(), 240); };
    paint();
    sh.append(ed);
  }
  /* a small bottom sheet with radio choices */
  function pickSheet(screen, title, opts, cur, pick) {
    const old = $('.s26-pick', screen); if (old) old.remove();
    const close = () => { el.classList.add('out'); setTimeout(() => el.remove(), 240); };
    const el = h('div', { class: 's26-pick', role: 'dialog', 'aria-label': title, onclick: e => { if (e.target === el) close(); } },
      h('div', { class: 'pk-sheet' }, h('b', {}, title),
        opts.map(o => h('button', { type: 'button', class: 'pk-o' + (o === cur ? ' on' : ''), role: 'radio', 'aria-checked': String(o === cur), onclick: () => { fx('tap', 'select'); pick(o); close(); } }, h('i'), h('span', {}, o))),
        h('button', { type: 'button', class: 'pk-x', onclick: close }, 'Cancel')));
    el.addEventListener('pointerdown', e => e.stopPropagation());
    el._close = close;
    screen.append(el);
  }
  /* the power menu: power off, restart, emergency */
  function powerMenu(stage, screen) {
    A.Phone.toggleShade(false);
    const close = () => { el.classList.add('out'); setTimeout(() => el.remove(), 260); };
    const btn = (cls, icon, label, act) => h('button', { type: 'button', class: 'pw-b ' + cls, onclick: () => { close(); act(); } }, h('span', { html: icon }), h('b', {}, label));
    const el = h('div', { class: 's26-power', role: 'dialog', 'aria-label': 'Power', onclick: e => { if (e.target === el) close(); } },
      h('div', { class: 'pw-list' },
        btn('pw-off', IC.power, 'Power off', () => { aodOn(stage, screen, true); toast('Press the side key to turn on'); }),
        btn('pw-re', IC.update, 'Restart', () => A.start(ID)),
        btn('pw-em', IC.shield, 'Emergency mode', () => toast('Emergency mode is not available in this demo'))));
    el._close = close;
    el.addEventListener('pointerdown', e => e.stopPropagation());
    fx('tap', 'medium');
    screen.append(el);
  }
  /* pull down from the status bar: left half = notifications, right half = quick settings; the sheet follows the finger */
  function panelPull(stage, screen) {
    screen.addEventListener('pointerdown', e => {
      if (e.button > 0 || stage.classList.contains('s26-off')) return;
      const r = screen.getBoundingClientRect(), y = (e.clientY - r.top) * (screen.offsetHeight / (r.height || 1));
      if (y >= 40 || e.target.closest('.p-shade, .p-recents, .p-appbar button, .s26-overlay, .s26-cts, .s26-ac, .s26-ledit, .s26-edge, .s26-pick, .s26-power, .s26-subpage-bar button')) return;
      const sh = $('.p-shade', screen); if (!sh || sh.classList.contains('open')) return;
      e.stopImmediatePropagation();
      setView(sh, e.clientX - r.left < r.width / 2 ? 'n' : 'q');
      const y0 = e.clientY; let dy = 0;
      const mv = ev => { dy = Math.max(0, ev.clientY - y0); if (dy < 6) return; sh.style.transition = 'none'; sh.style.visibility = 'visible'; sh.style.transform = `translateY(calc(-100% + ${(dy * 1.5).toFixed(0)}px))`; };
      const up = () => {
        removeEventListener('pointermove', mv, true); removeEventListener('pointerup', up, true); removeEventListener('pointercancel', up, true);
        sh.style.transition = ''; sh.style.transform = ''; sh.style.visibility = '';
        if (dy > 50 || dy < 6) { A.Phone.toggleShade(true); fx(null, 'light'); }
      };
      addEventListener('pointermove', mv, true); addEventListener('pointerup', up, true); addEventListener('pointercancel', up, true);
    }, true);
  }

  /* =====================================================================
     OVERLAYS that Back and Home close (Edge panel, Air command, tools, Circle to Search, demo pages)
     ===================================================================== */
  const stack = [];
  function pushOverlay(el, close) { el._close = close; stack.push(el); }
  function popOverlay(el) { const i = stack.indexOf(el); if (i >= 0) stack.splice(i, 1); }
  function closeTop() {
    const s = scr(); if (!s) return false;
    const transient = $('.s26-pick, .s26-power, .s26-nowx, .s26-ledit, .s26-qedit', s);
    if (transient && transient._close) { transient._close(); return true; }
    while (stack.length) { const el = stack.pop(); if (el.isConnected) { el._close(); return true; } }
    const sub = $('.p-appview[data-app="settings"]:not(.closing) .s26-spage.sub:not(.out)', s);
    if (sub && sub._back) { sub._back(); return true; }
    return false;
  }
  function closeAllOverlays() { while (stack.length) { const el = stack.pop(); if (el.isConnected) el._close(); } const s = scr(); if (s) $$('.s26-pick, .s26-power, .s26-nowx', s).forEach(x => x._close && x._close()); }

  /* =====================================================================
     NAVIGATION: the gesture handle (tap home, swipe up home, swipe up and hold for recents, hold for
     Circle to Search) or the three buttons (recents, home, back; hold home for Circle to Search)
     ===================================================================== */
  function buildNav(stage, screen) {
    const nav = $('.p-nav', screen);
    nav.append(h('div', { class: 's26-navb' },
      h('button', { type: 'button', class: 'nb-rec', 'aria-label': 'Recent apps', html: IC.recents, onclick: () => { closeAllOverlays(); A.Phone.toggleRecents(); } }),
      h('button', { type: 'button', class: 'nb-home', 'aria-label': 'Home (hold for Circle to Search)', html: IC.navHome }),
      h('button', { type: 'button', class: 'nb-back', 'aria-label': 'Back', html: IC.navBack, onclick: () => A.Phone.back() })));
    screen.addEventListener('pointerdown', e => {
      if (e.button > 0) return;
      const onPill = e.target.closest('.p-nav .pill') || (e.target === nav && !stage.classList.contains('s26-buttons'));
      const onHomeBtn = e.target.closest('.nb-home');
      if (!onPill && !onHomeBtn) return;
      e.stopImmediatePropagation(); e.preventDefault();
      if (stage.classList.contains('on-lock') && onPill) { lockDrag(stage, screen, e, false); return; }
      const y0 = e.clientY, t0 = performance.now();
      const app = onPill ? $('.p-appview:not(.closing)', screen) : null, home = $('.p-home', screen);
      let dy = 0, lastMove = t0, lastY = y0, vel = 0, held = false, moved = false;
      const holdT = setTimeout(() => { if (!moved) { held = true; cts(stage, screen); } }, 520);
      const mv = ev => {
        const now = performance.now();
        dy = Math.max(0, y0 - ev.clientY);
        if (Math.abs(ev.clientY - lastY) > 1) { vel = (lastY - ev.clientY) / Math.max(1, now - lastMove); lastMove = now; lastY = ev.clientY; }
        if (dy > 8 && !moved) { moved = true; clearTimeout(holdT); }
        if (app && moved && onPill && !held) {
          const k = Math.min(.5, dy / 760);
          app.getAnimations().forEach(x => x.cancel());
          app.style.transition = 'none';
          app.style.transform = `translateY(${(-dy * .35).toFixed(1)}px) scale(${(1 - k).toFixed(4)})`;
          app.style.borderRadius = '30px'; app.style.overflow = 'hidden';
          home.style.transition = 'none'; home.style.opacity = Math.min(1, dy / 240).toFixed(2); home.style.transform = `scale(${(1.05 - Math.min(.05, dy / 3600)).toFixed(3)})`;
        }
      };
      const up = () => {
        removeEventListener('pointermove', mv, true); removeEventListener('pointerup', up, true); removeEventListener('pointercancel', up, true);
        clearTimeout(holdT);
        const rest = performance.now() - lastMove;
        const clearHome = () => { home.style.transition = ''; home.style.opacity = ''; home.style.transform = ''; };
        const clearApp = () => { if (app) { app.style.transition = ''; app.style.borderRadius = ''; app.style.overflow = ''; } };
        if (held) { if (app) { app.style.transform = ''; clearApp(); } clearHome(); return; }
        if (!moved) { closeAllOverlays(); fx(null, 'light'); A.Phone.home(); return; }
        if (!onPill) return;
        if (!app) { clearHome(); closeAllOverlays(); if (stage.classList.contains('on-home') && dy > 40) A.Phone.toggleDrawer(true); else A.Phone.home(); return; }
        if (rest > 200 && dy > 60) { app.style.transform = ''; clearApp(); clearHome(); A.Phone.toggleRecents(); return; }
        if (vel > .45 || dy > 110) { clearHome(); closeAllOverlays(); fx(null, 'light'); A.Phone.home(); setTimeout(clearApp, 600); return; }
        app.style.transition = 'transform .4s cubic-bezier(.2,.9,.3,1), border-radius .4s'; app.style.transform = '';
        home.style.transition = 'opacity .25s linear'; home.style.opacity = '';
        setTimeout(() => { clearApp(); clearHome(); }, 420);
      };
      addEventListener('pointermove', mv, true); addEventListener('pointerup', up, true); addEventListener('pointercancel', up, true);
    }, true);
    nav.querySelector('.nb-home').addEventListener('click', e => { if (e.detail === 0) A.Phone.home(); });
  }
  /* back gesture: swipe in from the left edge or the right edge (below the Edge panel handle) */
  function edgeBack(stage, screen) {
    screen.addEventListener('pointerdown', e => {
      if (stage.classList.contains('on-lock') || stage.classList.contains('s26-buttons') || e.button > 0 || e.target.closest('.s26-edge-h, .s26-edge, .s26-cts, .s26-overlay, .s26-ac-btn')) return;
      const r = screen.getBoundingClientRect(), k = screen.offsetWidth / (r.width || 1), x = (e.clientX - r.left) * k, y = (e.clientY - r.top) * k;
      const side = x < 14 ? 1 : x > screen.offsetWidth - 14 ? -1 : 0;
      if (!side || y < 48 || y > screen.offsetHeight - 40) return;
      const ind = h('div', { class: 's26-back' + (side < 0 ? ' right' : ''), html: IC.chevL, style: { top: y - 30 + 'px' } });
      screen.append(ind);
      const x0 = e.clientX; let dx = 0;
      const mv = ev => { dx = Math.max(0, (ev.clientX - x0) * side * k); ind.style.setProperty('--d', Math.min(dx, 80) + 'px'); if ((dx > 56) !== ind.classList.contains('armed')) { ind.classList.toggle('armed', dx > 56); if (dx > 56) fx(null, 'select'); } };
      const up = () => {
        removeEventListener('pointermove', mv, true); removeEventListener('pointerup', up, true); removeEventListener('pointercancel', up, true);
        ind.classList.add('out'); setTimeout(() => ind.remove(), 220);
        if (dx > 56) A.Phone.back();
      };
      addEventListener('pointermove', mv, true); addEventListener('pointerup', up, true); addEventListener('pointercancel', up, true);
    });
  }

  /* =====================================================================
     EDGE PANEL: a handle on the right edge; swipe it in for a column of apps
     ===================================================================== */
  const EDGE_DEF = ['messages', 'camera', 'photos', 'browser', 'calc', 'notepad', 'clock', 'maps', 'music', 'settings'];
  function buildEdgeList(screen) {
    const list = screen && $('.s26-edge .eg-apps', screen); if (!list) return;
    const ids = (st().edgeApps || EDGE_DEF).filter(id => A.APPS[id]).slice(0, 10);
    list.replaceChildren(...ids.map(id => h('button', { type: 'button', class: 'eg-app', 'aria-label': appName(id), onclick: () => { edgeClose(screen); A.Phone.open(id); } }, iconEl(id))));
  }
  function edgeClose(screen) { const p = $('.s26-edge', screen); if (p && p.classList.contains('open')) { p.classList.remove('open'); popOverlay(p); } }
  function buildEdge(stage, screen) {
    const handle = h('button', { type: 'button', class: 's26-edge-h', 'aria-label': 'Edge panel (swipe in)' });
    const panel = h('div', { class: 's26-edge', role: 'dialog', 'aria-label': 'Edge panel' },
      h('div', { class: 'eg-card' }, h('div', { class: 'eg-apps' }),
        h('div', { class: 'eg-foot' },
          h('button', { type: 'button', class: 'eg-edit', 'aria-label': 'Edit Edge panel', html: IC.edit, onclick: () => { edgeClose(screen); openSettings('advanced'); } }),
          h('button', { type: 'button', class: 'eg-tools', 'aria-label': 'Smart select', html: IC.select, onclick: () => { edgeClose(screen); smartSelect(stage, screen); } }))));
    panel.addEventListener('click', e => { if (e.target === panel) edgeClose(screen); });
    panel.addEventListener('pointerdown', e => e.stopPropagation());
    const open = () => { if (panel.classList.contains('open')) return; buildEdgeList(screen); panel.classList.add('open'); pushOverlay(panel, () => edgeClose(screen)); fx('tap', 'light'); };
    handle.addEventListener('pointerdown', e => {
      e.stopPropagation(); e.preventDefault();
      const x0 = e.clientX; let opened = false;
      const mv = ev => { if (!opened && x0 - ev.clientX > 18) { opened = true; open(); } };
      const up = () => { removeEventListener('pointermove', mv, true); removeEventListener('pointerup', up, true); if (!opened) open(); };
      addEventListener('pointermove', mv, true); addEventListener('pointerup', up, true);
    });
    handle.addEventListener('click', e => { if (e.detail === 0) open(); });
    screen.append(handle, panel);
    buildEdgeList(screen);
  }

  /* =====================================================================
     RECENTS: portrait cards in a carousel, the app's icon and name above each, Close all below
     ===================================================================== */
  function dressRecents(screen, rec) {
    const empty = $('.empty', rec);
    if (empty) { empty.textContent = 'No recent apps'; return; }
    $$('.rcard', rec).forEach(card => {
      const hd = $('header', card), name = $('span', hd) ? $('span', hd).textContent : '';
      const id = appIdByName(name); if (!id) return;
      card.setAttribute('aria-label', name);
      hd.replaceChildren(iconEl(id, 'rc-ic'), h('span', {}, name));
      const live = $(`.p-appview[data-app="${id}"]:not(.closing):not(.s26-thumb)`, screen);
      let v;
      if (live) {
        v = live.cloneNode(true);
        $$('iframe, video, canvas, audio', v).forEach(x => x.replaceWith(h('div', { style: { flex: '1', background: '#fff' } })));
        $$('[id]', v).forEach(x => x.removeAttribute('id'));
        v.style.transform = ''; v.style.borderRadius = '';
      } else {
        v = h('section', { class: 'p-appview s26-ghost', 'data-app': id },
          h('div', { class: 'p-appbody' }, h('span', { class: 's26-ghost-ic', html: tileArt(id) }), h('b', {}, name)));
      }
      v.classList.remove('opening', 'closing', 'zoomfx', 'zoomed');
      v.classList.add('s26-thumb'); v.removeAttribute('role'); v.setAttribute('aria-hidden', 'true'); v.inert = true;
      $('.snap', card).replaceWith(h('div', { class: 's26-snap' }, v));
    });
    const clear = $('.rc-clear', rec); if (clear) { clear.textContent = 'Close all'; rec.append(clear); }
    requestAnimationFrame(() => { const cur = $('.rcard', rec); if (cur) rec.scrollLeft = 0; });
  }

  /* =====================================================================
     TEXT UNDER A RECTANGLE (Circle to Search, Smart select): what a person would read there
     ===================================================================== */
  function textIn(screen, box, skip) {
    const out = [], seen = new Set();
    const add = t => { t = (t || '').replace(/\s+/g, ' ').trim(); if (!t || t.length < 2 || /^[\d:%.\s·•]+$/.test(t) || seen.has(t.toLowerCase())) return; seen.add(t.toLowerCase()); out.push(t); };
    const walker = document.createTreeWalker(screen, NodeFilter.SHOW_ELEMENT);
    for (let el = walker.nextNode(); el; el = walker.nextNode()) {
      if (skip && el.closest(skip)) continue;
      if (el.closest('[aria-hidden="true"], .s26-thumb, .p-lock.gone, .p-drawer:not(.open), .p-shade:not(.open), svg')) continue;
      const r = el.getBoundingClientRect();
      if (!r.width || !r.height) continue;
      const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
      if (cx < box.left || cx > box.right || cy < box.top || cy > box.bottom) continue;
      const cs = getComputedStyle(el); if (cs.visibility === 'hidden' || +cs.opacity === 0) continue;
      const lbl = el.getAttribute('aria-label'); if (lbl && el.matches('.p-app-ic, .wg, .ws-page')) { add(lbl); continue; }
      for (const n of el.childNodes) if (n.nodeType === 3) add(n.textContent);
      if (el.matches('input, textarea') && el.value) add(el.value.slice(0, 60));
    }
    return out;
  }
  function queryFrom(words) {
    if (!words.length) return 'abstract blue ribbon wallpaper';
    const apps = Object.keys(A.APPS).map(k => A.APPS[k].name);
    const isApp = words.filter(w => apps.includes(w));
    if (isApp.length && isApp.length === words.length) return isApp.length === 1 ? `${isApp[0]} app tips` : `${isApp.slice(0, 2).join(' and ')} apps`;
    return words.slice(0, 3).join(' ').split(' ').slice(0, 7).join(' ');
  }

  /* =====================================================================
     CIRCLE TO SEARCH: the screen freezes under a shimmer; circle, scribble or tap anything;
     a results sheet from Seekr (the browser's search) slides up
     ===================================================================== */
  function cts(stage, screen) {
    if ($('.s26-cts', screen)) return;
    closeAllOverlays();
    fx('open', 'heavy');
    const cv = h('canvas', { class: 'cts-cv', 'aria-hidden': 'true' });
    const sel = h('div', { class: 'cts-sel', 'aria-hidden': 'true' }, h('i'), h('i'), h('i'), h('i'));
    const sheet = h('div', { class: 'cts-sheet', role: 'region', 'aria-label': 'Search results' });
    const bar = h('div', { class: 'cts-bar' },
      h('span', { class: 'cts-logo', html: '<b style="color:#6c5ce7">S</b><b style="color:#ff7a45">e</b><b style="color:#00b894">e</b><b style="color:#fd79a8">k</b><b style="color:#0984e3">r</b>' }),
      h('span', { class: 'cts-ph' }, 'Circle, scribble or tap to search'),
      h('button', { type: 'button', class: 'cts-tr', 'aria-label': 'Translate the screen', html: IC.translate, onclick: () => translateMode(stage, screen) }));
    const el = h('div', { class: 's26-cts', role: 'dialog', 'aria-label': 'Circle to Search' },
      h('div', { class: 'cts-glow', 'aria-hidden': 'true' }), h('div', { class: 'cts-dim', 'aria-hidden': 'true' }), cv, sel,
      h('div', { class: 'cts-top' }, h('button', { type: 'button', class: 'cts-x', 'aria-label': 'Close', html: IC.close, onclick: () => close() }), h('span', {}, 'Circle to Search')),
      bar, sheet);
    const close = () => { popOverlay(el); el.classList.add('out'); setTimeout(() => el.remove(), 280); };
    pushOverlay(el, close);
    screen.append(el);
    const k = () => screen.offsetWidth / (screen.getBoundingClientRect().width || 1);
    const size = () => { const d = Math.min(2, devicePixelRatio || 1); cv.width = screen.offsetWidth * d; cv.height = screen.offsetHeight * d; const g = cv.getContext('2d'); g.setTransform(d, 0, 0, d, 0, 0); return g; };
    let g = size(), pts = [], drawing = false;
    const loc = e => { const r = screen.getBoundingClientRect(), kk = k(); return [(e.clientX - r.left) * kk, (e.clientY - r.top) * kk]; };
    const paint = () => {
      g.clearRect(0, 0, cv.width, cv.height);
      if (pts.length < 2) return;
      g.lineCap = g.lineJoin = 'round';
      [[14, 'rgba(160,190,255,.25)'], [7, 'rgba(255,255,255,.55)'], [3.2, '#fff']].forEach(([w, c]) => {
        g.lineWidth = w; g.strokeStyle = c; g.beginPath(); g.moveTo(pts[0][0], pts[0][1]);
        for (let i = 1; i < pts.length - 1; i++) { const mx = (pts[i][0] + pts[i + 1][0]) / 2, my = (pts[i][1] + pts[i + 1][1]) / 2; g.quadraticCurveTo(pts[i][0], pts[i][1], mx, my); }
        g.lineTo(pts[pts.length - 1][0], pts[pts.length - 1][1]); g.stroke();
      });
    };
    let raf = 0;
    el.addEventListener('pointerdown', e => {
      if (e.target.closest('button, .cts-sheet, .cts-bar')) return;
      e.stopPropagation(); e.preventDefault();
      try { el.setPointerCapture(e.pointerId); } catch (_) { /* gone */ }
      drawing = true; pts = [loc(e)]; el.classList.remove('has-sel'); sheet.classList.remove('in'); cv.classList.remove('fade');
    });
    el.addEventListener('pointermove', e => { if (!drawing) return; pts.push(loc(e)); if (!raf) raf = requestAnimationFrame(() => { raf = 0; paint(); }); });
    el.addEventListener('pointerup', e => {
      if (!drawing) return; drawing = false;
      const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
      let x1 = Math.min(...xs), x2 = Math.max(...xs), y1 = Math.min(...ys), y2 = Math.max(...ys);
      const r = screen.getBoundingClientRect(), kk = k();
      if (x2 - x1 < 24 && y2 - y1 < 24) {
        /* a tap: select the thing under the finger */
        el.style.pointerEvents = 'none';
        const hit = document.elementFromPoint(e.clientX, e.clientY);
        el.style.pointerEvents = '';
        const t = hit && hit.closest('.p-app-ic, .p-notif, .ws-page, .s26-wbatt, button, p, h1, h2, h3, li, .wg, .p-appbody > *') || hit;
        if (t && screen.contains(t)) { const b = t.getBoundingClientRect(); x1 = (b.left - r.left) * kk; x2 = (b.right - r.left) * kk; y1 = (b.top - r.top) * kk; y2 = (b.bottom - r.top) * kk; }
        else { x1 -= 50; x2 += 50; y1 -= 50; y2 += 50; }
      }
      x1 = clamp(x1 - 8, 4, screen.offsetWidth - 4); x2 = clamp(x2 + 8, 4, screen.offsetWidth - 4); y1 = clamp(y1 - 8, 4, screen.offsetHeight - 4); y2 = clamp(y2 + 8, 4, screen.offsetHeight - 4);
      Object.assign(sel.style, { left: x1 + 'px', top: y1 + 'px', width: (x2 - x1) + 'px', height: (y2 - y1) + 'px' });
      el.style.setProperty('--sx1', x1 + 'px'); el.style.setProperty('--sy1', y1 + 'px'); el.style.setProperty('--sx2', x2 + 'px'); el.style.setProperty('--sy2', y2 + 'px');
      el.classList.add('has-sel'); cv.classList.add('fade');
      fx('tap', 'success');
      const box = { left: r.left + x1 / kk, right: r.left + x2 / kk, top: r.top + y1 / kk, bottom: r.top + y2 / kk };
      const q = queryFrom(textIn(screen, box, '.s26-cts, .s26-edge, .s26-ac, .s26-ac-btn, .s26-edge-h'));
      results(q);
    });
    function results(q) {
      const enc = encodeURIComponent(q);
      const items = [
        [`${q} - Wikipedia`, `en.wikipedia.org › wiki › ${enc.slice(0, 24)}`, `An overview of ${q}: background, history and the things people search for most.`],
        [`What is ${q}? Everything to know`, 'explainers.example › guide', `A friendly guide to ${q}, with pictures, tips and answers to common questions.`],
        [`${q} - Images`, 'Seekr Images', 'Visual matches for the part of the screen you circled.'],
        [`Best ${q} ideas for 2026`, 'ideas.example › lists', `Fresh ideas and inspiration related to ${q}.`],
      ];
      sheet.replaceChildren(
        h('div', { class: 'cs-grab', 'aria-hidden': 'true' }),
        h('form', { class: 'cs-q', onsubmit: ev => { ev.preventDefault(); const v = ev.currentTarget.querySelector('input').value.trim(); if (v) results(v); } },
          h('span', { class: 'cs-lens', html: IC.lens }), h('input', { type: 'search', value: q, 'aria-label': 'Search query', enterkeyhint: 'search' }), h('button', { type: 'submit', class: 'cs-go', 'aria-label': 'Search', html: IC.search })),
        h('div', { class: 'cs-chips' }, ['All', 'Images', 'Shopping', 'Videos'].map((c, i) => h('button', { type: 'button', class: i ? '' : 'on', onclick: ev => { $$('.cs-chips button', sheet).forEach(b => b.classList.toggle('on', b === ev.currentTarget)); fx('tap', 'select'); } }, c))),
        h('div', { class: 'cs-thumbs', 'aria-hidden': 'true' }, [0, 1, 2, 3].map(i => h('i', { style: { '--h': (210 + i * 37 + q.length * 11) % 360 } }))),
        h('div', { class: 'cs-list' }, items.map(([t, u, d]) => h('button', { type: 'button', class: 'cs-r', onclick: () => seekr(t) }, h('small', {}, u), h('b', {}, t), h('span', {}, d)))),
        h('button', { type: 'button', class: 'cs-open', onclick: () => seekr(q) }, 'Open in Seekr'));
      requestAnimationFrame(() => sheet.classList.add('in'));
    }
    function seekr(q) { close(); web(q); }
    addEventListener('resize', () => { if (el.isConnected) g = size(); }, { once: true });
  }
  function web(q) {
    A.Phone.open('browser');
    setTimeout(() => { const s = scr(); const v = s && $('.p-appview[data-app="browser"]', s), i = v && v.querySelector('.seekr-q'); if (i) { i.value = q; const f = i.closest('form'); if (f && f.requestSubmit) f.requestSubmit(); } }, 160);
  }

  /* =====================================================================
     SNAPSHOTS of the screen: a live clone (Magnify, pinned crops) and a stand-alone picture (Save)
     ===================================================================== */
  const OVERLAYS = '.s26-overlay, .s26-cts, .s26-ac, .s26-ac-btn, .s26-pinned, .toast, .s26-edge-h, .s26-back';
  function cloneScreen(screen) {
    const c = h('div', { class: 's26-clone', 'aria-hidden': 'true' });
    [...screen.children].forEach(ch => { if (!ch.matches(OVERLAYS)) c.append(ch.cloneNode(true)); });
    const src = $$('canvas', screen).filter(x => !x.closest(OVERLAYS)), dst = $$('canvas', c);
    dst.forEach((cv, i) => { try { const im = new Image(); im.src = src[i].toDataURL(); im.className = src[i].className; cv.replaceWith(im); } catch (_) { /* tainted */ } });
    $$('[id]', c).forEach(x => x.removeAttribute('id'));
    $$('iframe, video, audio', c).forEach(x => x.replaceWith(h('div', { style: { position: 'absolute', inset: '0', background: '#fff' } })));
    c.inert = true;
    return c;
  }
  const PROPS = ['display', 'position', 'top', 'left', 'right', 'bottom', 'width', 'height', 'margin', 'padding', 'box-sizing', 'flex-direction', 'flex-wrap', 'flex', 'align-items', 'align-content', 'justify-content', 'justify-items', 'gap',
    'grid-template-columns', 'grid-template-rows', 'grid-template-areas', 'grid-area', 'grid-column', 'grid-row', 'color', 'background-color', 'background-image', 'background-size', 'background-position', 'background-repeat', 'border', 'border-radius',
    'box-shadow', 'opacity', 'transform', 'transform-origin', 'font-family', 'font-size', 'font-weight', 'font-style', 'line-height', 'letter-spacing', 'text-align', 'text-transform', 'white-space', 'overflow', 'text-overflow', 'z-index',
    'fill', 'stroke', 'stroke-width', 'visibility', 'text-shadow', '-webkit-text-stroke', 'object-fit', 'vertical-align', 'clip-path', 'min-width', 'min-height', 'max-width', 'order'];
  let wallData = null;
  function wallDataURL() {
    if (wallData) return Promise.resolve(wallData);
    return new Promise(res => {
      const w = WALLS.find(x => x.id === st().wall) || WALLS[0], im = new Image();
      im.onload = () => { try { const c = document.createElement('canvas'); c.width = 430; c.height = 932; c.getContext('2d').drawImage(im, 0, 0, 430, 932); wallData = c.toDataURL('image/jpeg', .8); } catch (_) { wallData = ''; } res(wallData); };
      im.onerror = () => res('');
      im.src = new URL(w.src, document.baseURI).href;
    });
  }
  /* a picture of part of the screen: every element copied with its computed look, as an SVG */
  async function snapshotSVG(screen, box, extraSVG = '') {
    const W = screen.offsetWidth, H = screen.offsetHeight;
    const root = h('div', { style: { position: 'relative', width: W + 'px', height: H + 'px', overflow: 'hidden', background: '#000' } });
    const rr = screen.getBoundingClientRect(), k = W / (rr.width || 1);
    const copy = (src, dst) => {
      const cs = getComputedStyle(src);
      PROPS.forEach(p => { const v = cs.getPropertyValue(p); if (v) dst.style.setProperty(p, v); });
      dst.removeAttribute('class'); dst.removeAttribute('id');
    };
    const walk = (src, parent) => {
      if (src.nodeType === 3) { parent.append(src.textContent); return; }
      if (src.nodeType !== 1 || src.matches(OVERLAYS) || src.matches('script, style, iframe, video, audio')) return;
      const cs = getComputedStyle(src); if (cs.display === 'none' || cs.visibility === 'hidden' || +cs.opacity === 0) return;
      const r = src.getBoundingClientRect();
      const x1 = (r.left - rr.left) * k, y1 = (r.top - rr.top) * k, x2 = x1 + r.width * k, y2 = y1 + r.height * k;
      if (r.width && (x2 < box.x || x1 > box.x + box.w || y2 < box.y || y1 > box.y + box.h) && !src.querySelector('.p-app-ic, .p-notif')) return;
      if (src instanceof SVGElement) { const c = src.cloneNode(true); c.setAttribute('width', r.width * k); c.setAttribute('height', r.height * k); c.style.color = cs.color; c.style.display = cs.display; if (cs.position === 'absolute') { c.style.position = 'absolute'; c.style.left = cs.left; c.style.top = cs.top; } parent.append(c); return; }
      if (src.tagName === 'CANVAS') { try { const im = document.createElement('img'); im.src = src.toDataURL(); copy(src, im); parent.append(im); } catch (_) { /* tainted */ } return; }
      if (src.tagName === 'IMG') { const im = document.createElement('img'); im.src = src.src; copy(src, im); parent.append(im); return; }
      const d = document.createElement(/^(INPUT|TEXTAREA|SELECT|BUTTON)$/.test(src.tagName) ? 'div' : src.tagName.toLowerCase() === 'section' ? 'div' : 'div');
      copy(src, d);
      if (/^(INPUT|TEXTAREA)$/.test(src.tagName) && src.type !== 'range' && src.type !== 'checkbox') d.textContent = src.value || src.placeholder || '';
      parent.append(d);
      [...src.childNodes].forEach(ch => walk(ch, d));
    };
    [...screen.children].forEach(ch => walk(ch, root));
    const wd = await wallDataURL();
    const wall = root.firstElementChild;
    if (wall && wd) wall.style.backgroundImage = `url("${wd}")`;
    else if (wall) wall.style.backgroundImage = 'linear-gradient(160deg, #1b2f8a, #0a1236 60%, #4a2fb0)';
    root.setAttribute('xmlns', 'http://www.w3.org/1999/xhtml');
    const xml = new XMLSerializer().serializeToString(root);
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${Math.round(box.w)}" height="${Math.round(box.h)}" viewBox="${box.x.toFixed(1)} ${box.y.toFixed(1)} ${box.w.toFixed(1)} ${box.h.toFixed(1)}"><foreignObject x="0" y="0" width="${W}" height="${H}">${xml}</foreignObject>${extraSVG}</svg>`;
    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  }
  const stamp = () => { const d = new Date(); return `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}_${pad(d.getHours())}${pad(d.getMinutes())}${pad(d.getSeconds())}`; };
  function saveImage(name, data) {
    try { A.FS.save(name, 'image', data); fx('screenshot', 'success'); toast('Saved to Gallery'); return true; } catch (_) { fx('error', 'error'); toast('Not enough storage to save'); return false; }
  }
  function flash(screen) { const f = h('div', { class: 's26-flash' }); screen.append(f); setTimeout(() => f.remove(), 500); }

  /* =====================================================================
     THE STYLUS: pull it out of the silo (bottom-left of the frame, or the Stylus button in quick settings),
     the Air command fan opens; put it back to close everything
     ===================================================================== */
  function penToggle(stage, screen, want) {
    const out = want ?? !stage.classList.contains('s26-pen-out');
    if (out === stage.classList.contains('s26-pen-out')) return;
    const pen = $('.device .s26-pen', stage);
    stage.classList.toggle('s26-pen-out', out);
    if (pen && motionOK() && getComputedStyle(pen).display !== 'none') {
      const restIn = 'translate(0, 0) rotate(0deg)', mid = 'translate(0, 118px) rotate(0deg)', rest = 'translate(-74px, -250px) rotate(-6deg)';
      pen.animate(out ? [{ transform: restIn, opacity: 1 }, { transform: mid, opacity: 1, offset: .45 }, { transform: rest, opacity: 1 }] : [{ transform: rest, opacity: 1 }, { transform: mid, opacity: 1, offset: .55 }, { transform: restIn, opacity: 1 }],
        { duration: out ? 720 : 620, easing: 'cubic-bezier(.3,.9,.3,1)', fill: 'none' });
    }
    fx('click', out ? 'medium' : 'light');
    syncTiles(screen); paintWidgets(screen);
    if (out) { if (st().penAuto) setTimeout(() => { if (stage.classList.contains('s26-pen-out')) airCommand(stage, screen, true); }, motionOK() ? 520 : 0); }
    else { const ac = $('.s26-ac', screen); if (ac) ac._close(); $$('.s26-overlay', screen).forEach(o => o._close && o._close()); toast('Stylus attached'); }
  }
  const AC_ITEMS = [['note', 'Create note', IC.note, '#f29a26'], ['select', 'Smart select', IC.select, '#8a5cf6'], ['write', 'Screen write', IC.write, '#e5487a'], ['translate', 'Translate', IC.translate, '#2f80ed'], ['magnify', 'Magnify', IC.magnify, '#1aa57a'], ['settings', 'Air command settings', IC.gear, '#6b7280']];
  function airCommand(stage, screen, auto) {
    if ($('.s26-ac', screen)) return;
    if (stage.classList.contains('on-lock')) A.Phone.unlock();
    const btn = $('.s26-ac-btn', screen);
    const R = 132;
    const items = AC_ITEMS.map(([k, label, ic, c], i) => {
      const a = (-62 + i * (124 / (AC_ITEMS.length - 1))) * Math.PI / 180;
      return h('button', { type: 'button', class: 'ac-it', 'data-k': k, style: { '--x': (-Math.cos(a) * R).toFixed(1) + 'px', '--y': (Math.sin(a) * R).toFixed(1) + 'px', '--c': c, '--i': i }, onclick: () => { close(); acRun(stage, screen, k); } },
        h('span', { class: 'ac-lbl' }, label), h('span', { class: 'ac-ic', html: ic }));
    });
    const el = h('div', { class: 's26-ac', role: 'menu', 'aria-label': 'Air command', onclick: e => { if (e.target === el) close(); } }, h('div', { class: 'ac-fan', style: btn ? { top: (btn.offsetTop + btn.offsetHeight / 2) + 'px' } : null }, items));
    const close = () => { popOverlay(el); el.classList.add('out'); setTimeout(() => el.remove(), 260); };
    el.addEventListener('pointerdown', e => e.stopPropagation());
    pushOverlay(el, close);
    screen.append(el);
    fx(auto ? 'open' : 'tap', 'light');
    requestAnimationFrame(() => el.classList.add('in'));
  }
  function acRun(stage, screen, k) {
    if (k === 'note') { const d = new Date(); A.Phone.open('notepad', `Note ${d.toLocaleDateString(undefined, { day: 'numeric', month: 'short' })} ${pad(d.getHours())}.${pad(d.getMinutes())}.txt`); }
    else if (k === 'select') smartSelect(stage, screen);
    else if (k === 'write') screenWrite(stage, screen);
    else if (k === 'translate') translateMode(stage, screen);
    else if (k === 'magnify') magnify(stage, screen);
    else openSettings('advanced');
  }
  /* a full-screen tool layer with a title bar */
  function toolLayer(screen, cls, title, close) {
    const el = h('div', { class: 's26-overlay ' + cls, role: 'dialog', 'aria-label': title });
    el.append(h('div', { class: 'tl-bar' }, h('b', {}, title), h('button', { type: 'button', class: 'tl-x', 'aria-label': 'Close ' + title, html: IC.close, onclick: () => close() })));
    return el;
  }

  /* ---- Smart select: drag a rectangle; pin it, pull its text, or save it ---- */
  function smartSelect(stage, screen) {
    closeAllOverlays();
    const close = () => { popOverlay(el); el.classList.add('out'); setTimeout(() => el.remove(), 220); };
    const el = toolLayer(screen, 'ss', 'Smart select', close);
    const rect = h('div', { class: 'ss-rect' }), hintEl = h('p', { class: 'ss-hint' }, 'Drag to select an area');
    const tools = h('div', { class: 'ss-tools' });
    el.append(rect, hintEl, tools);
    pushOverlay(el, close);
    screen.append(el);
    fx('screenshot', 'light'); flash(screen);
    const k = () => screen.offsetWidth / (screen.getBoundingClientRect().width || 1);
    let box = null;
    el.addEventListener('pointerdown', e => {
      if (e.target.closest('button')) return;
      e.stopPropagation(); e.preventDefault();
      try { el.setPointerCapture(e.pointerId); } catch (_) { /* gone */ }
      const r = screen.getBoundingClientRect(), kk = k(), x0 = (e.clientX - r.left) * kk, y0 = (e.clientY - r.top) * kk;
      el.classList.remove('has'); tools.replaceChildren();
      const mv = ev => {
        const x = clamp((ev.clientX - r.left) * kk, 0, screen.offsetWidth), y = clamp((ev.clientY - r.top) * kk, 0, screen.offsetHeight);
        box = { x: Math.min(x0, x), y: Math.min(y0, y), w: Math.abs(x - x0), h: Math.abs(y - y0) };
        Object.assign(rect.style, { left: box.x + 'px', top: box.y + 'px', width: box.w + 'px', height: box.h + 'px' });
        el.classList.add('drag');
      };
      const up = () => {
        el.removeEventListener('pointermove', mv); el.removeEventListener('pointerup', up); el.removeEventListener('pointercancel', up);
        el.classList.remove('drag');
        if (!box || box.w < 24 || box.h < 24) { box = { x: 20, y: screen.offsetHeight * .3, w: screen.offsetWidth - 40, h: screen.offsetHeight * .3 }; Object.assign(rect.style, { left: box.x + 'px', top: box.y + 'px', width: box.w + 'px', height: box.h + 'px' }); }
        el.classList.add('has'); fx('tap', 'success');
        showTools();
      };
      el.addEventListener('pointermove', mv); el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
    });
    const domBox = () => { const r = screen.getBoundingClientRect(), kk = k(); return { left: r.left + box.x / kk, top: r.top + box.y / kk, right: r.left + (box.x + box.w) / kk, bottom: r.top + (box.y + box.h) / kk }; };
    function showTools() {
      const b = (ic, label, fn) => h('button', { type: 'button', 'aria-label': label, onclick: fn }, h('span', { html: ic }), h('small', {}, label));
      tools.replaceChildren(
        b(IC.pin, 'Pin to screen', () => { const bx = { ...box }; close(); pinCrop(screen, bx); }),
        b(IC.text, 'Extract text', () => { const words = textIn(screen, domBox(), OVERLAYS); textSheet(screen, words.join('\n') || 'No text found in this area.'); }),
        b(IC.save, 'Save', async () => { const bx = { ...box }; el.style.visibility = 'hidden'; const url = await snapshotSVG(screen, bx); el.style.visibility = ''; saveImage(`Smart select ${stamp()}.svg`, url); close(); }),
        b(IC.search, 'Search', () => { const q = queryFrom(textIn(screen, domBox(), OVERLAYS)); close(); web(q); }));
    }
  }
  function pinCrop(screen, box) {
    const clone = cloneScreen(screen);
    clone.style.transform = `translate(${-box.x}px, ${-box.y}px)`;
    const card = h('div', { class: 's26-pinned', style: { left: box.x + 'px', top: box.y + 'px', width: box.w + 'px', height: box.h + 'px' } },
      h('div', { class: 'pn-clip' }, clone), h('button', { type: 'button', class: 'pn-x', 'aria-label': 'Unpin', html: IC.close, onclick: () => { card.classList.add('out'); setTimeout(() => card.remove(), 200); } }));
    let g = null;
    card.addEventListener('pointerdown', e => { if (e.target.closest('button')) return; e.stopPropagation(); try { card.setPointerCapture(e.pointerId); } catch (_) { /* gone */ } g = { x: e.clientX, y: e.clientY, l: card.offsetLeft, t: card.offsetTop, k: screen.offsetWidth / screen.getBoundingClientRect().width }; card.classList.add('drag'); });
    card.addEventListener('pointermove', e => { if (!g) return; card.style.left = (g.l + (e.clientX - g.x) * g.k) + 'px'; card.style.top = (g.t + (e.clientY - g.y) * g.k) + 'px'; });
    card.addEventListener('pointerup', () => { g = null; card.classList.remove('drag'); });
    screen.append(card);
    fx('tap', 'light'); toast('Pinned. Drag it anywhere');
  }
  function textSheet(screen, text) {
    const old = $('.s26-pick', screen); if (old) old.remove();
    const close = () => { el.classList.add('out'); setTimeout(() => el.remove(), 240); };
    const ta = h('textarea', { class: 'tx-ta', 'aria-label': 'Extracted text' }); ta.value = text;
    const el = h('div', { class: 's26-pick', role: 'dialog', 'aria-label': 'Extracted text', onclick: e => { if (e.target === el) close(); } },
      h('div', { class: 'pk-sheet' }, h('b', {}, 'Extracted text'), ta,
        h('div', { class: 'tx-row' },
          h('button', { type: 'button', onclick: () => { (navigator.clipboard ? navigator.clipboard.writeText(ta.value) : Promise.reject()).then(() => toast('Copied to clipboard'), () => { ta.select(); document.execCommand && document.execCommand('copy'); toast('Copied'); }); } }, 'Copy'),
          h('button', { type: 'button', onclick: () => { close(); A.Phone.open('notepad', `Extracted ${stamp()}.txt`); setTimeout(() => { const t = $('.p-appview[data-app="notepad"] textarea', screen); if (t) { t.value = ta.value; t.dispatchEvent(new Event('input')); } }, 200); } }, 'Save as note'),
          h('button', { type: 'button', onclick: close }, 'Close'))));
    el.addEventListener('pointerdown', e => e.stopPropagation());
    el._close = close;
    screen.append(el);
  }

  /* ---- Screen write: draw over a frozen screen; save the picture ---- */
  function screenWrite(stage, screen) {
    closeAllOverlays();
    const close = () => { popOverlay(el); el.classList.add('out'); setTimeout(() => el.remove(), 220); };
    const el = toolLayer(screen, 'sw', 'Screen write', close);
    const cv = h('canvas', { class: 'sw-cv', 'aria-label': 'Drawing layer' });
    const COLS = ['#111111', '#ffffff', '#ff3b5c', '#ffb020', '#2fd27a', '#2f80ed'];
    let col = '#ff3b5c', size = 4, erase = false;
    const strokes = [];
    const tools = h('div', { class: 'sw-tools' },
      COLS.map(c => h('button', { type: 'button', class: 'sw-c' + (c === col ? ' on' : ''), 'aria-label': 'Pen colour ' + c, style: { '--c': c }, onclick: e => { col = c; erase = false; $$('.sw-c, .sw-er', tools).forEach(b => b.classList.remove('on')); e.currentTarget.classList.add('on'); fx('tap', 'select'); } })),
      h('button', { type: 'button', class: 'sw-sz', 'aria-label': 'Pen size', onclick: e => { size = size === 4 ? 8 : size === 8 ? 2 : 4; e.currentTarget.style.setProperty('--s', size + 'px'); fx('tap', 'select'); }, style: { '--s': '4px' } }, h('i')),
      h('button', { type: 'button', class: 'sw-er', 'aria-label': 'Eraser', html: IC.erase, onclick: e => { erase = true; $$('.sw-c', tools).forEach(b => b.classList.remove('on')); e.currentTarget.classList.add('on'); } }),
      h('button', { type: 'button', class: 'sw-un', 'aria-label': 'Undo', html: IC.undo, onclick: () => { strokes.pop(); redraw(); fx('tap', 'select'); } }),
      h('button', { type: 'button', class: 'sw-sv', 'aria-label': 'Save', html: IC.save, onclick: async () => {
        const W = screen.offsetWidth, H = screen.offsetHeight;
        const png = cv.toDataURL('image/png');
        el.style.visibility = 'hidden';
        const url = await snapshotSVG(screen, { x: 0, y: 0, w: W, h: H }, `<image href="${png}" x="0" y="0" width="${W}" height="${H}"/>`);
        el.style.visibility = '';
        if (saveImage(`Screen write ${stamp()}.svg`, url)) close();
      } }));
    el.append(cv, tools);
    pushOverlay(el, close);
    screen.append(el);
    fx('screenshot', 'light'); flash(screen);
    const d = Math.min(2, devicePixelRatio || 1);
    cv.width = screen.offsetWidth * d; cv.height = screen.offsetHeight * d;
    const g = cv.getContext('2d'); g.scale(d, d);
    const k = () => screen.offsetWidth / (screen.getBoundingClientRect().width || 1);
    const seg = (s, i) => { const a = s.pts[i - 1], b = s.pts[i]; g.globalCompositeOperation = s.erase ? 'destination-out' : 'source-over'; g.strokeStyle = s.col; g.lineWidth = s.size * (s.erase ? 4 : 1) * (.6 + (b[2] || .5) * .8); g.lineCap = g.lineJoin = 'round'; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); };
    const redraw = () => { g.clearRect(0, 0, cv.width, cv.height); strokes.forEach(s => { for (let i = 1; i < s.pts.length; i++) seg(s, i); }); g.globalCompositeOperation = 'source-over'; };
    cv.addEventListener('pointerdown', e => {
      e.stopPropagation(); e.preventDefault();
      try { cv.setPointerCapture(e.pointerId); } catch (_) { /* gone */ }
      const r = screen.getBoundingClientRect(), kk = k();
      const p = ev => [(ev.clientX - r.left) * kk, (ev.clientY - r.top) * kk, ev.pressure || .5];
      const s = { col, size, erase, pts: [p(e), p(e)] }; strokes.push(s); seg(s, 1);
      const mv = ev => { (ev.getCoalescedEvents ? ev.getCoalescedEvents() : [ev]).forEach(ce => { s.pts.push(p(ce)); seg(s, s.pts.length - 1); }); };
      const up = () => { cv.removeEventListener('pointermove', mv); cv.removeEventListener('pointerup', up); cv.removeEventListener('pointercancel', up); g.globalCompositeOperation = 'source-over'; };
      cv.addEventListener('pointermove', mv); cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
    });
  }

  /* =====================================================================
     TRANSLATE (stylus): point at a word, a bubble shows it in another language. A small built-in dictionary.
     ===================================================================== */
  const LANGS = [['es', 'Spanish'], ['fr', 'French'], ['de', 'German']];
  const DICT = (() => {
    const raw = `settings|ajustes|réglages|einstellungen;messages|mensajes|messages|nachrichten;message|mensaje|message|nachricht;camera|cámara|appareil photo|kamera;photos|fotos|photos|fotos;photo|foto|photo|foto;
calendar|calendario|calendrier|kalender;weather|tiempo|météo|wetter;music|música|musique|musik;mail|correo|courrier|post;maps|mapas|cartes|karten;clock|reloj|horloge|uhr;notes|notas|notes|notizen;note|nota|note|notiz;
files|archivos|fichiers|dateien;calculator|calculadora|calculatrice|rechner;phone|teléfono|téléphone|telefon;browser|navegador|navigateur|browser;gallery|galería|galerie|galerie;today|hoy|aujourd'hui|heute;tomorrow|mañana|demain|morgen;
yesterday|ayer|hier|gestern;monday|lunes|lundi|montag;tuesday|martes|mardi|dienstag;wednesday|miércoles|mercredi|mittwoch;thursday|jueves|jeudi|donnerstag;friday|viernes|vendredi|freitag;saturday|sábado|samedi|samstag;sunday|domingo|dimanche|sonntag;
mon|lun|lun|mo;tue|mar|mar|di;wed|mié|mer|mi;thu|jue|jeu|do;fri|vie|ven|fr;sat|sáb|sam|sa;sun|dom|dim|so;
january|enero|janvier|januar;february|febrero|février|februar;march|marzo|mars|märz;april|abril|avril|april;may|mayo|mai|mai;june|junio|juin|juni;july|julio|juillet|juli;august|agosto|août|august;september|septiembre|septembre|september;october|octubre|octobre|oktober;november|noviembre|novembre|november;december|diciembre|décembre|dezember;
sunny|soleado|ensoleillé|sonnig;cloudy|nublado|nuageux|bewölkt;rain|lluvia|pluie|regen;battery|batería|batterie|akku;batteries|baterías|batteries|akkus;notifications|notificaciones|notifications|benachrichtigungen;notification|notificación|notification|benachrichtigung;
clear|borrar|effacer|löschen;edit|editar|modifier|bearbeiten;done|hecho|terminé|fertig;cancel|cancelar|annuler|abbrechen;search|buscar|rechercher|suchen;home|inicio|accueil|startseite;back|atrás|retour|zurück;open|abrir|ouvrir|öffnen;close|cerrar|fermer|schließen;
save|guardar|enregistrer|speichern;delete|eliminar|supprimer|löschen;share|compartir|partager|teilen;copy|copiar|copier|kopieren;hello|hola|bonjour|hallo;hi|hola|salut|hallo;good|bueno|bon|gut;morning|mañana|matin|morgen;night|noche|nuit|nacht;evening|tarde|soir|abend;
time|hora|heure|zeit;alarm|alarma|alarme|wecker;timer|temporizador|minuteur|timer;play|reproducir|lire|abspielen;pause|pausa|pause|pause;next|siguiente|suivant|weiter;new|nuevo|nouveau|neu;mute|silencio|muet|stumm;sound|sonido|son|ton;sounds|sonidos|sons|töne;
display|pantalla|affichage|anzeige;screen|pantalla|écran|bildschirm;wallpaper|fondo|fond d'écran|hintergrund;style|estilo|style|stil;connections|conexiones|connexions|verbindungen;on|activado|activé|an;off|desactivado|désactivé|aus;
the|el|le|der;and|y|et|und;of|de|de|von;to|a|à|zu;for|para|pour|für;with|con|avec|mit;your|tu|ton|dein;my|mi|mon|mein;you|tú|tu|du;is|es|est|ist;are|son|sont|sind;it|lo|il|es;this|esto|ceci|dies;in|en|dans|in;at|en|à|um;
meeting|reunión|réunion|besprechung;lunch|almuerzo|déjeuner|mittagessen;dinner|cena|dîner|abendessen;coffee|café|café|kaffee;team|equipo|équipe|team;call|llamada|appel|anruf;missed|perdida|manqué|verpasst;video|vídeo|vidéo|video;text|texto|texte|text;
week|semana|semaine|woche;month|mes|mois|monat;year|año|année|jahr;minutes|minutos|minutes|minuten;min|min|min|min;hours|horas|heures|stunden;update|actualizar|mettre à jour|aktualisieren;software|software|logiciel|software;about|acerca de|à propos|über;help|ayuda|aide|hilfe;
keyboard|teclado|clavier|tastatur;more|más|plus|mehr;all|todo|tout|alle;apps|aplicaciones|applis|apps;app|aplicación|appli|app;lock|bloqueo|verrouillage|sperre;unlock|desbloquear|déverrouiller|entsperren;light|claro|clair|hell;dark|oscuro|sombre|dunkel;mode|modo|mode|modus;
eye|ojo|œil|auge;comfort|confort|confort|komfort;shield|escudo|bouclier|schutz;power|energía|alimentation|energie;saving|ahorro|économie|sparen;data|datos|données|daten;mobile|móvil|mobile|mobil;network|red|réseau|netzwerk;airplane|avión|avion|flugzeug;location|ubicación|position|standort;
flashlight|linterna|lampe|taschenlampe;now|ahora|maintenant|jetzt;bar|barra|barre|leiste;assist|asistente|assistant|assistent;translate|traducir|traduire|übersetzen;select|seleccionar|sélectionner|auswählen;write|escribir|écrire|schreiben;create|crear|créer|erstellen;
magnify|ampliar|agrandir|vergrößern;smart|inteligente|intelligent|intelligent;live|en directo|en direct|live;edge|borde|bord|rand;panel|panel|panneau|leiste;city|ciudad|ville|stadt;high|máxima|max|hoch;low|mínima|min|tief;wind|viento|vent|wind;
thanks|gracias|merci|danke;yes|sí|oui|ja;no|no|non|nein;please|por favor|s'il vous plaît|bitte;where|dónde|où|wo;what|qué|quoi|was;when|cuándo|quand|wann;who|quién|qui|wer;how|cómo|comment|wie;see|ver|voir|sehen;soon|pronto|bientôt|bald;
tonight|esta noche|ce soir|heute abend;late|tarde|en retard|spät;seat|asiento|place|platz;running|llegando|en route|unterwegs;save me|guárdame|garde-moi|halte mir;still|todavía|encore|noch;we|nosotros|nous|wir;friday's|del viernes|de vendredi|freitags;
modes|modos|modes|modi;routines|rutinas|routines|routinen;general|general|général|allgemein;management|gestión|gestion|verwaltung;accessibility|accesibilidad|accessibilité|bedienungshilfen;security|seguridad|sécurité|sicherheit;privacy|privacidad|confidentialité|datenschutz;
advanced|avanzadas|avancées|erweiterte;features|funciones|fonctions|funktionen;wellbeing|bienestar|bien-être|wohlbefinden;digital|digital|numérique|digital;account|cuenta|compte|konto;profile|perfil|profil|profil;storage|almacenamiento|stockage|speicher;
contacts|contactos|contacts|kontakte;recent|recientes|récents|neueste;favourites|favoritos|favoris|favoriten;welcome|bienvenido|bienvenue|willkommen;ready|listo|prêt|bereit;swipe|deslizar|balayer|wischen;tap|tocar|toucher|tippen;hold|mantener|maintenir|halten`;
    const d = {};
    raw.replace(/\n/g, '').split(';').forEach(r => { const [en, ...t] = r.split('|'); if (en) d[en.trim()] = t; });
    return d;
  })();
  const trWord = (w, li) => { const k = w.toLowerCase().replace(/[^a-z'äöüéèàç]/g, ''); const t = DICT[k] && DICT[k][li]; if (!t) return null; return /^[A-Z]/.test(w) ? t[0].toUpperCase() + t.slice(1) : t; };
  const trText = (s, li) => s.replace(/[A-Za-z']+/g, w => trWord(w, li) || w);
  function translateMode(stage, screen) {
    closeAllOverlays();
    let li = st().trLang || 0;
    const close = () => { popOverlay(el); screen.removeEventListener('pointermove', move, true); screen.removeEventListener('pointerdown', down, true); screen.removeEventListener('click', clickBlock, true); el.classList.add('out'); setTimeout(() => el.remove(), 220); };
    const el = toolLayer(screen, 'tr', 'Translate', close);
    const langB = h('button', { type: 'button', class: 'tr-lang', onclick: () => pickSheet(screen, 'Translate to', LANGS.map(x => x[1]), LANGS[li][1], v => { li = LANGS.findIndex(x => x[1] === v); save({ trLang: li }); langB.lastChild.textContent = 'English  →  ' + v; }) },
      h('span', { html: IC.swap }), h('span', {}, 'English  →  ' + LANGS[li][1]));
    const tip = h('div', { class: 'tr-tip', role: 'status', 'aria-live': 'polite' }, h('small'), h('b'), h('button', { type: 'button', class: 'tr-say', 'aria-label': 'Listen', html: IC.speaker }));
    const hl = h('i', { class: 'tr-hl' });
    el.append(langB, hl, tip, h('p', { class: 'tr-hint' }, 'Point the stylus at a word, or tap one'));
    pushOverlay(el, close);
    screen.append(el);
    fx('open', 'light');
    const k = () => screen.offsetWidth / (screen.getBoundingClientRect().width || 1);
    let last = '';
    $('.tr-say', tip).onclick = () => { fx('notify', 'light'); toast('Speaking: ' + $('b', tip).textContent); };
    function wordAt(x, y) {
      let r = null;
      if (document.caretRangeFromPoint) r = document.caretRangeFromPoint(x, y);
      else if (document.caretPositionFromPoint) { const p = document.caretPositionFromPoint(x, y); if (p) { r = document.createRange(); r.setStart(p.offsetNode, p.offset); } }
      if (!r || !r.startContainer || r.startContainer.nodeType !== 3 || !screen.contains(r.startContainer) || r.startContainer.parentElement.closest(OVERLAYS)) return null;
      const t = r.startContainer.textContent; let a = r.startOffset, b = r.startOffset;
      while (a > 0 && /[A-Za-z'’]/.test(t[a - 1])) a--;
      while (b < t.length && /[A-Za-z'’]/.test(t[b])) b++;
      if (b - a < 2) return null;
      const rg = document.createRange(); rg.setStart(r.startContainer, a); rg.setEnd(r.startContainer, b);
      const rect = rg.getBoundingClientRect();
      if (x < rect.left - 4 || x > rect.right + 4 || y < rect.top - 4 || y > rect.bottom + 4) return null;
      return { w: t.slice(a, b), rect };
    }
    function show(x, y) {
      const hit = wordAt(x, y);
      if (!hit) { el.classList.remove('has'); last = ''; return false; }
      const sr = screen.getBoundingClientRect(), kk = k();
      if (hit.w !== last) { last = hit.w; fx(null, 'select'); }
      const t = trWord(hit.w, li);
      $('small', tip).textContent = hit.w;
      $('b', tip).textContent = t || 'No translation found';
      tip.classList.toggle('none', !t);
      const L = (hit.rect.left - sr.left) * kk, T = (hit.rect.top - sr.top) * kk, W = hit.rect.width * kk, H = hit.rect.height * kk;
      hl.style.transform = `translate(${L - 3}px, ${T - 2}px)`; hl.style.width = (W + 6) + 'px'; hl.style.height = (H + 4) + 'px';
      const tw = 200, tx = clamp(L + W / 2 - tw / 2, 8, screen.offsetWidth - tw - 8), ty = T > 140 ? T - 76 : T + H + 10;
      tip.style.transform = `translate(${tx}px, ${ty}px)`;
      el.classList.add('has');
      return true;
    }
    function move(e) { if (e.pointerType === 'mouse' || e.pointerType === 'pen') { if (e.target.closest('.tl-bar, .tr-lang, .tr-tip, .s26-pick')) return; show(e.clientX, e.clientY); } }
    function down(e) {
      if (e.target.closest('.tl-bar, .tr-lang, .tr-tip, .s26-pick, .p-nav')) return;
      e.stopImmediatePropagation(); e.preventDefault();
      show(e.clientX, e.clientY);
    }
    function clickBlock(e) { if (!e.target.closest('.tl-bar, .tr-lang, .tr-tip, .s26-pick, .p-nav')) { e.stopImmediatePropagation(); e.preventDefault(); } }
    screen.addEventListener('pointermove', move, true);
    screen.addEventListener('pointerdown', down, true);
    screen.addEventListener('click', clickBlock, true);
  }

  /* ---- Magnify: a lens over a still copy of the screen; drag it, change the zoom ---- */
  function magnify(stage, screen) {
    closeAllOverlays();
    const close = () => { popOverlay(el); el.classList.add('out'); setTimeout(() => el.remove(), 220); };
    const el = h('div', { class: 's26-overlay mg', role: 'dialog', 'aria-label': 'Magnify' });
    const clone = cloneScreen(screen);
    const R = 92;
    let z = 2, x = screen.offsetWidth / 2, y = screen.offsetHeight * .42;
    const zb = h('button', { type: 'button', class: 'mg-z', 'aria-label': 'Zoom level', onclick: e => { e.stopPropagation(); z = z === 2 ? 3 : z === 3 ? 1.5 : 2; zb.textContent = z + '×'; place(); fx('tap', 'select'); } }, '2×');
    const lens = h('div', { class: 'mg-lens' }, h('div', { class: 'mg-in' }, clone), h('i', { class: 'mg-ring' }), zb,
      h('button', { type: 'button', class: 'mg-x', 'aria-label': 'Close Magnify', html: IC.close, onclick: e => { e.stopPropagation(); close(); } }));
    el.append(lens, h('p', { class: 'mg-hint' }, 'Drag the lens'));
    const inner = $('.mg-in', lens);
    clone.style.width = screen.offsetWidth + 'px'; clone.style.height = screen.offsetHeight + 'px';
    function place() {
      lens.style.transform = `translate(${x - R}px, ${y - R}px)`;
      inner.style.transform = `translate(${R - x * z}px, ${R - y * z}px) scale(${z})`;
    }
    place();
    let g = null;
    lens.addEventListener('pointerdown', e => { if (e.target.closest('button')) return; e.stopPropagation(); e.preventDefault(); try { lens.setPointerCapture(e.pointerId); } catch (_) { /* gone */ } g = { x: e.clientX, y: e.clientY, X: x, Y: y, k: screen.offsetWidth / screen.getBoundingClientRect().width }; lens.classList.add('drag'); });
    lens.addEventListener('pointermove', e => { if (!g) return; x = clamp(g.X + (e.clientX - g.x) * g.k, 0, screen.offsetWidth); y = clamp(g.Y + (e.clientY - g.y) * g.k, 0, screen.offsetHeight); place(); });
    lens.addEventListener('pointerup', () => { g = null; lens.classList.remove('drag'); });
    el.addEventListener('pointerdown', e => { if (e.target === el) { e.stopPropagation(); close(); } });
    pushOverlay(el, close);
    screen.append(el);
    fx('open', 'light');
  }

  /* =====================================================================
     HORIZON ASSIST: Live Translate (a call, translated as it happens), Photo assist (erase, move, restyle), Note assist
     ===================================================================== */
  function assistPage(screen, cls, title, sub) {
    const close = () => { popOverlay(el); el.classList.add('out'); clearTimeout(el._t); setTimeout(() => el.remove(), 260); };
    const el = h('div', { class: 's26-overlay s26-ha ' + cls, role: 'dialog', 'aria-label': title },
      h('div', { class: 'ha-bar' }, h('button', { type: 'button', class: 'ha-back', 'aria-label': 'Back', html: IC.chevL, onclick: () => close() }), h('span', { class: 'ha-t' }, h('b', {}, title), h('small', {}, sub)), h('i', { class: 'ha-spark', html: IC.spark })));
    el.addEventListener('pointerdown', e => e.stopPropagation());
    pushOverlay(el, close);
    el._closeFn = close;
    return el;
  }
  const LT_SCRIPT = [
    ['them', ['¡Hola! ¿Llegas a tiempo para la cena?', 'Salut ! Tu arrives à l\'heure pour le dîner ?', 'Hallo! Schaffst du es pünktlich zum Abendessen?'], 'Hi! Will you make it in time for dinner?'],
    ['me', 'Yes, I am on the train now. Ten more minutes.', ['Sí, ya estoy en el tren. Diez minutos más.', 'Oui, je suis dans le train. Encore dix minutes.', 'Ja, ich sitze im Zug. Noch zehn Minuten.']],
    ['them', ['Perfecto. Reservé una mesa junto a la ventana.', 'Parfait. J\'ai réservé une table près de la fenêtre.', 'Perfekt. Ich habe einen Tisch am Fenster reserviert.'], 'Perfect. I booked a table by the window.'],
    ['me', 'Great, see you soon!', ['¡Genial, hasta pronto!', 'Super, à bientôt !', 'Super, bis gleich!']],
  ];
  function liveTranslate(stage, screen) {
    if (stage.classList.contains('on-lock')) A.Phone.unlock();
    let li = st().trLang || 0, i = 0, running = false, secs = 0;
    const el = assistPage(screen, 'lt', 'Live Translate', 'Calls and messages in your language');
    const log = h('div', { class: 'lt-log', 'aria-live': 'polite' });
    const timer = h('small', { class: 'lt-time' }, '00:00');
    const langB = h('button', { type: 'button', class: 'lt-lang', onclick: () => pickSheet(screen, 'Other person speaks', LANGS.map(x => x[1]), LANGS[li][1], v => { li = LANGS.findIndex(x => x[1] === v); save({ trLang: li }); langB.lastChild.textContent = 'You: English  ·  Them: ' + v; reset(); }) },
      h('span', { html: IC.translate }), h('span', {}, 'You: English  ·  Them: ' + LANGS[li][1]));
    const input = h('input', { class: 'lt-in', placeholder: 'Type what you want to say', 'aria-label': 'Say something' });
    const startB = h('button', { type: 'button', class: 'lt-start', onclick: () => (running ? stop() : start()) }, h('span', { html: IC.phone }), h('b', {}, 'Start demo call'));
    el.append(h('div', { class: 'lt-card' }, h('span', { class: 'lt-av' }, 'M'), h('span', {}, h('b', {}, 'Marta'), timer), langB), log,
      h('form', { class: 'lt-say', onsubmit: e => { e.preventDefault(); const t = input.value.trim(); if (!t) return; input.value = ''; bubble('me', t, trText(t, li)); } }, input, h('button', { type: 'submit', class: 'lt-send', 'aria-label': 'Say it', html: IC.mic })),
      startB);
    screen.append(el);
    requestAnimationFrame(() => el.classList.add('in'));
    fx('open', 'light');
    function bubble(who, said, tr) {
      const b = h('div', { class: 'lt-b ' + who }, h('small', {}, who === 'me' ? 'You said' : 'Marta said'), h('p', { class: 'lt-o' }, said), h('p', { class: 'lt-tr' }, h('i', { html: IC.spark }), h('span', {}, '…')));
      log.append(b); log.scrollTop = log.scrollHeight;
      fx(who === 'me' ? 'tap' : 'notify', 'light');
      setTimeout(() => { $('.lt-tr span', b).textContent = tr; b.classList.add('done'); log.scrollTop = log.scrollHeight; }, 700);
    }
    function step() {
      if (!el.isConnected || !running) return;
      if (i >= LT_SCRIPT.length) { stop(true); return; }
      const [who, a, b] = LT_SCRIPT[i++];
      if (who === 'them') bubble('them', a[li], b); else bubble('me', a, b[li]);
      el._t = setTimeout(step, 2600);
    }
    function tick() { if (!running || !el.isConnected) return; secs++; timer.textContent = `${pad(Math.floor(secs / 60))}:${pad(secs % 60)}`; setTimeout(tick, 1000); }
    function start() { reset(); running = true; el.classList.add('oncall'); startB.lastChild.textContent = 'End call'; fx('open', 'medium'); el._t = setTimeout(step, 600); setTimeout(tick, 1000); }
    function stop(done) { running = false; clearTimeout(el._t); el.classList.remove('oncall'); startB.lastChild.textContent = done ? 'Call again' : 'Start demo call'; if (!done) fx('close', 'light'); }
    function reset() { clearTimeout(el._t); i = 0; secs = 0; timer.textContent = '00:00'; log.replaceChildren(h('p', { class: 'lt-note' }, 'Translations appear on your screen and are spoken to both people. Everything stays on this phone.')); }
    reset();
  }

  /* ---- Photo assist: a drawn beach photo; tap the stranger to erase him, drag the ball, try a style ---- */
  function photoAssist(stage, screen) {
    if (stage.classList.contains('on-lock')) A.Phone.unlock();
    const el = assistPage(screen, 'pa', 'Photo assist', 'Tap something to erase or move it');
    const W = 360, H = 480, d = Math.min(2, devicePixelRatio || 1);
    const cv = h('canvas', { class: 'pa-cv', width: W * d, height: H * d, 'aria-label': 'Photo' });
    const g = cv.getContext('2d'); g.scale(d, d);
    const orig = () => [{ k: 'kid', x: 128, y: 352, s: 1, name: 'Child' }, { k: 'man', x: 286, y: 330, s: .8, name: 'Person in the background' }, { k: 'ball', x: 210, y: 400, s: 1, name: 'Beach ball' }, { k: 'gull', x: 86, y: 120, s: 1, name: 'Seagull' }];
    let objs = orig(), sel = null, style = 'none', busy = false, before = false;
    const bounds = o => ({ kid: [-26, -96, 52, 104], man: [-24, -100, 48, 108], ball: [-22, -22, 44, 44], gull: [-30, -14, 60, 28] })[o.k].map((v, i) => i < 2 ? v * o.s + (i ? o.y : o.x) : v * o.s);
    function bg() {
      const sky = g.createLinearGradient(0, 0, 0, 260); sky.addColorStop(0, '#5aa7e8'); sky.addColorStop(.7, '#bfe0f5'); sky.addColorStop(1, '#f6dcb5');
      g.fillStyle = sky; g.fillRect(0, 0, W, 270);
      g.fillStyle = '#fff6d8'; g.beginPath(); g.arc(282, 96, 30, 0, 7); g.fill();
      g.fillStyle = 'rgba(255,255,255,.85)'; [[60, 60, 30], [92, 54, 22], [230, 170, 26], [256, 166, 18]].forEach(([x, y, r]) => { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); });
      const sea = g.createLinearGradient(0, 250, 0, 330); sea.addColorStop(0, '#2a7bbf'); sea.addColorStop(1, '#4fb6c9');
      g.fillStyle = sea; g.fillRect(0, 250, W, 90);
      g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 2; for (let y = 268; y < 330; y += 16) { g.beginPath(); for (let x = 0; x <= W; x += 12) g.lineTo(x, y + Math.sin(x / 18 + y) * 2.5); g.stroke(); }
      const sand = g.createLinearGradient(0, 318, 0, H); sand.addColorStop(0, '#f3dcae'); sand.addColorStop(1, '#e2bd83');
      g.fillStyle = sand; g.beginPath(); g.moveTo(0, 330); for (let x = 0; x <= W; x += 20) g.lineTo(x, 326 + Math.sin(x / 40) * 6); g.lineTo(W, H); g.lineTo(0, H); g.fill();
      g.fillStyle = 'rgba(160,110,60,.18)'; for (let i = 0; i < 70; i++) { const x = (i * 97) % W, y = 345 + (i * 53) % 130; g.fillRect(x, y, 2, 2); }
    }
    function draw(o) {
      g.save(); g.translate(o.x, o.y); g.scale(o.s, o.s);
      if (o.k === 'ball') { const c = ['#ff5a5a', '#fff', '#3b82f6', '#ffd23f']; for (let i = 0; i < 4; i++) { g.fillStyle = c[i]; g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, 20, i * Math.PI / 2, (i + 1) * Math.PI / 2); g.fill(); } g.fillStyle = 'rgba(0,0,0,.12)'; g.beginPath(); g.ellipse(0, 24, 16, 4, 0, 0, 7); g.fill(); }
      else if (o.k === 'gull') { g.strokeStyle = '#33404f'; g.lineWidth = 3; g.lineCap = 'round'; g.beginPath(); g.moveTo(-26, -4); g.quadraticCurveTo(-12, -14, 0, 0); g.quadraticCurveTo(12, -14, 26, -4); g.stroke(); }
      else {
        const kid = o.k === 'kid', body = kid ? '#ff8a3d' : '#5b6b7d', legs = kid ? '#2f6fd1' : '#2c3440';
        g.fillStyle = 'rgba(0,0,0,.14)'; g.beginPath(); g.ellipse(0, 6, 22, 5, 0, 0, 7); g.fill();
        g.fillStyle = legs; g.fillRect(-11, -34, 9, 38); g.fillRect(2, -34, 9, 38);
        g.fillStyle = body; g.beginPath(); g.roundRect ? g.roundRect(-15, -74, 30, 44, 8) : g.rect(-15, -74, 30, 44); g.fill();
        g.fillRect(-22, -70, 8, 30); g.fillRect(14, -70, 8, 30);
        g.fillStyle = kid ? '#f2c39b' : '#c99a74'; g.beginPath(); g.arc(0, -86, 12, 0, 7); g.fill();
        g.fillStyle = kid ? '#5a3a22' : '#222'; g.beginPath(); g.arc(0, -90, 12, Math.PI, 0); g.fill();
      }
      g.restore();
    }
    function render() {
      g.filter = 'none';
      bg();
      (before ? orig() : objs).forEach(draw);
      if (style !== 'none' && !before) {
        const img = g.getImageData(0, 0, W * d, H * d), p = img.data;
        for (let i = 0; i < p.length; i += 4) {
          let r = p[i], gg = p[i + 1], b = p[i + 2];
          if (style === 'pop') { r = r > 128 ? 255 : r * .6; gg = gg > 140 ? 230 : gg * .5; b = b > 120 ? 255 : b * .7; }
          else if (style === 'sketch') { const l = (r + gg + b) / 3; const v = l > 200 ? 250 : l > 150 ? 215 : l > 100 ? 160 : 80; r = gg = b = v; }
          else if (style === 'warm') { r = Math.min(255, r * 1.12 + 10); gg = gg * 1.02; b = b * .82; }
          p[i] = r; p[i + 1] = gg; p[i + 2] = b;
        }
        g.putImageData(img, 0, 0);
      }
      if (sel && !before) { const [x, y, w, hh] = bounds(sel); g.save(); g.setLineDash([6, 5]); g.lineWidth = 2.5; g.strokeStyle = '#fff'; g.shadowColor = 'rgba(0,0,0,.5)'; g.shadowBlur = 4; g.strokeRect(x - 6, y - 6, w + 12, hh + 12); g.restore(); }
    }
    const status = h('p', { class: 'pa-status', 'aria-live': 'polite' }, 'Tap the person in the background, then Erase.');
    const tb = (cls, label, ic, fn) => h('button', { type: 'button', class: 'pa-b ' + cls, onclick: fn }, h('span', { html: ic }), h('small', {}, label));
    const eraseB = tb('pa-erase', 'Erase', IC.erase, () => {
      if (!sel || busy) { status.textContent = 'Tap something in the photo first.'; fx('error', 'warning'); return; }
      busy = true; wrap.classList.add('gen'); status.textContent = 'Generating…'; fx('tap', 'light');
      setTimeout(() => { objs = objs.filter(o => o !== sel); const n = sel.name; sel = null; busy = false; wrap.classList.remove('gen'); render(); status.textContent = n + ' erased. The background was filled in.'; fx('notify', 'success'); }, 1300);
    });
    const styleB = tb('pa-style', 'Style', IC.brush, () => pickSheet(screen, 'Portrait style', ['None', 'Warm', 'Pop art', 'Sketch'], { none: 'None', warm: 'Warm', pop: 'Pop art', sketch: 'Sketch' }[style], v => {
      busy = true; wrap.classList.add('gen'); status.textContent = 'Generating…';
      setTimeout(() => { style = { None: 'none', Warm: 'warm', 'Pop art': 'pop', Sketch: 'sketch' }[v]; busy = false; wrap.classList.remove('gen'); render(); status.textContent = v === 'None' ? 'Original style.' : v + ' style applied.'; fx('notify', 'success'); }, 900);
    }));
    const undoB = tb('pa-undo', 'Revert', IC.undo, () => { objs = orig(); sel = null; style = 'none'; render(); status.textContent = 'Back to the original photo.'; fx('tap', 'select'); });
    const saveB = tb('pa-save', 'Save copy', IC.save, () => { sel = null; render(); saveImage(`Photo assist ${stamp()}.png`, cv.toDataURL('image/png')); });
    const cmpB = h('button', { type: 'button', class: 'pa-cmp', 'aria-label': 'Hold to see the original' }, 'Hold to compare');
    cmpB.addEventListener('pointerdown', e => { e.preventDefault(); before = true; render(); });
    ['pointerup', 'pointerleave', 'pointercancel'].forEach(ev => cmpB.addEventListener(ev, () => { if (before) { before = false; render(); } }));
    const wrap = h('div', { class: 'pa-wrap' }, cv, h('i', { class: 'pa-shim' }), h('span', { class: 'pa-tag' }, 'AI-generated content'));
    el.append(wrap, cmpB, status, h('div', { class: 'pa-tools' }, eraseB, styleB, undoB, saveB));
    screen.append(el);
    requestAnimationFrame(() => el.classList.add('in'));
    render();
    fx('open', 'light');
    let drag = null;
    const pt = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * W / r.width, (e.clientY - r.top) * H / r.height]; };
    cv.addEventListener('pointerdown', e => {
      if (busy) return;
      e.preventDefault();
      const [x, y] = pt(e);
      const hit = [...objs].reverse().find(o => { const [bx, by, bw, bh] = bounds(o); return x >= bx - 8 && x <= bx + bw + 8 && y >= by - 8 && y <= by + bh + 8; });
      sel = hit || null;
      if (sel) { status.textContent = `${sel.name} selected. Erase it, or drag it somewhere else.`; fx('tap', 'select'); drag = { x, y, ox: sel.x, oy: sel.y, moved: false }; try { cv.setPointerCapture(e.pointerId); } catch (_) { /* gone */ } }
      else status.textContent = 'Nothing there. Tap a person, the ball or the bird.';
      render();
    });
    cv.addEventListener('pointermove', e => { if (!drag || !sel) return; const [x, y] = pt(e); if (!drag.moved && Math.hypot(x - drag.x, y - drag.y) < 6) return; drag.moved = true; sel.x = clamp(drag.ox + x - drag.x, 20, W - 20); sel.y = clamp(drag.oy + y - drag.y, 30, H - 10); render(); });
    cv.addEventListener('pointerup', () => { if (drag && drag.moved && sel) { status.textContent = `${sel.name} moved. The gap was filled in.`; fx('notify', 'success'); } drag = null; });
  }

  /* ---- Note assist: inside Notes, a strip of writing tools ---- */
  const SPELL = { teh: 'the', recieve: 'receive', adress: 'address', tommorow: 'tomorrow', tomorow: 'tomorrow', definately: 'definitely', seperate: 'separate', occured: 'occurred', wich: 'which', untill: 'until', becuase: 'because', beleive: 'believe', freind: 'friend', wierd: 'weird', thier: 'their', alot: 'a lot', goverment: 'government', calender: 'calendar', accomodate: 'accommodate', i: 'I', im: "I'm", dont: "don't", cant: "can't", wont: "won't" };
  const NOTE_SAMPLE = 'trip planning\nbook teh train for friday morning, its cheaper before 9\nask maya wich hotel she stayed in last time\nbuy sunscreen and a new charger\ni definately need to pack the camera\nmeet at the station at 8:15 tommorow';
  function noteAssist(view) {
    if (!view || view.querySelector('.s26-nassist')) return;
    const ta = view.querySelector('textarea'); if (!ta) return;
    const screen = view.closest('.screen');
    const run = (title, fn) => {
      if (!ta.value.trim()) { ta.value = NOTE_SAMPLE; ta.dispatchEvent(new Event('input')); toast('Added a sample note to try'); }
      bar.classList.add('busy'); fx('tap', 'light');
      setTimeout(() => {
        bar.classList.remove('busy');
        const out = fn(ta.value);
        const close = () => { sh.classList.add('out'); setTimeout(() => sh.remove(), 240); };
        const sh = h('div', { class: 's26-pick s26-nares', role: 'dialog', 'aria-label': title, onclick: e => { if (e.target === sh) close(); } },
          h('div', { class: 'pk-sheet' }, h('b', {}, h('i', { html: IC.spark }), title), h('pre', { class: 'na-out' }, out),
            h('div', { class: 'tx-row' },
              h('button', { type: 'button', onclick: () => { ta.value = out; ta.dispatchEvent(new Event('input')); close(); fx('notify', 'success'); toast('Note updated'); } }, 'Replace'),
              h('button', { type: 'button', onclick: () => { ta.value = ta.value + '\n\n' + out; ta.dispatchEvent(new Event('input')); close(); fx('notify', 'success'); } }, 'Add below'),
              h('button', { type: 'button', onclick: close }, 'Cancel'))));
        sh.addEventListener('pointerdown', e => e.stopPropagation());
        sh._close = close;
        screen.append(sh);
      }, 650);
    };
    const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
    const lines = t => t.split(/\n+/).map(x => x.trim()).filter(Boolean);
    const fixSpell = t => t.replace(/[A-Za-z]+/g, w => { const f = SPELL[w.toLowerCase()]; return f ? (/^[A-Z]/.test(w) && f !== 'I' ? cap(f) : f) : w; }).replace(/\bits cheaper\b/gi, "it's cheaper");
    const tools = [
      ['Auto format', IC.text, t => { const l = lines(fixSpell(t)); return l.length < 2 ? cap(l[0] || '') : cap(l[0]) + '\n\n' + l.slice(1).map(x => '•  ' + cap(x.replace(/^[-*•]\s*/, '')) + (/[.!?]$/.test(x) ? '' : '.')).join('\n'); }],
      ['Summarise', IC.spark, t => { const l = lines(fixSpell(t)); const head = l.length > 1 ? cap(l[0]) : 'Summary'; const keys = l.slice(l.length > 1 ? 1 : 0).map(x => x.split(/[,.;]/)[0]).slice(0, 3); return `${head}: key points\n\n` + keys.map(k => '•  ' + cap(k.trim())).join('\n'); }],
      ['Spell check', IC.check, t => fixSpell(t)],
      ['Translate', IC.translate, t => trText(fixSpell(t), st().trLang || 0)],
    ];
    const bar = h('div', { class: 's26-nassist', role: 'toolbar', 'aria-label': 'Note assist' }, h('span', { class: 'na-l', html: IC.spark }), tools.map(([n, ic, fn]) => h('button', { type: 'button', onclick: () => run(n, fn) }, h('span', { html: ic }), n)));
    const np = view.querySelector('.notepad');
    (np || view.querySelector('.p-appbody') || view).insertBefore(bar, ta.closest('.notepad') ? ta : null);
  }

  /* =====================================================================
     SETTINGS: big title that folds into the bar as you scroll, rounded grouped cards, real sub pages
     ===================================================================== */
  const SET_ROOT = [
    [['connections', 'Connections', 'Wi-Fi • Bluetooth • SIM manager', IC.wifiL, '#3478f6'], ['devices', 'Connected devices', 'Quick Share • Buds • Cast', IC.share, '#1aa57a']],
    [['modes', 'Modes and Routines', 'Modes • Routines', IC.modes, '#7b61ff'], ['sounds', 'Sounds and vibration', 'Sound mode • Volume', IC.sound, '#e5487a'], ['notifications', 'Notifications', 'Status bar • Do not disturb', IC.bell, '#f0603c'], ['display', 'Display', 'Brightness • Eye comfort shield • Navigation bar', IC.display, '#1aa57a']],
    [['battery', 'Battery', 'Power saving • Charging', IC.batt, '#2fb35a'], ['wallpaper', 'Wallpaper and style', 'Wallpapers • Colour palette', IC.brush, '#d86bd0'], ['home', 'Home screen', 'Layout • App icon labels', IC.home, '#2f80ed'], ['lock', 'Lock screen and AOD', 'Clock style • Always On Display • Now Bar', IC.lockI, '#3b6fd8']],
    [['security', 'Security and privacy', 'Biometrics • Permission manager', IC.shield, '#4f6bdc'], ['location', 'Location', 'Location requests', IC.loc, '#16a34a']],
    [['assist', 'Horizon Assist', 'Live Translate • Photo assist • Note assist', IC.spark, '#8a5cf6'], ['advanced', 'Advanced features', 'Stylus • Edge panels • Side button', IC.star, '#f29a26']],
    [['wellbeing', 'Digital Wellbeing', 'Screen time • Bedtime mode', IC.heart, '#22a06b'], ['apps', 'Apps', 'Default apps • App settings', IC.apps, '#3478f6'], ['access', 'Accessibility', 'Vision • Interaction', IC.access, '#16a3b8']],
    [['update', 'Software update', 'Download and install', IC.update, '#5f6670'], ['about', 'About phone', 'Status • Legal information • Phone name', IC.info, '#6b7280'], ['errorosx', 'ErrorOS', 'Switch eras • Effects • Storage', IC.gear, '#111827']],
  ];
  const SET_KEYS = { connections: 'wifi bluetooth airplane nfc hotspot data mobile sim', sounds: 'volume ringtone vibrate mute', display: 'dark mode light eye comfort brightness font navigation gestures buttons edge screen mode', battery: 'power saving charging protection', wallpaper: 'colour color palette accent theme', lock: 'clock aod always on now bar fingerprint', advanced: 'stylus air command side key double press edge', assist: 'translate photo note circle search ai', about: 'model build number specs storage ram', home: 'labels swipe down layout', notifications: 'do not disturb dnd' };
  function getSetView(screen) { return screen && $('.p-appview[data-app="settings"]:not(.closing)', screen); }
  function openSettings(section, arg) {
    const screen = scr(); if (!screen) return;
    const stage = stageOn();
    A.Phone.toggleShade(false); edgeClose(screen); closeAllOverlays();
    if (stage.classList.contains('on-lock')) A.Phone.unlock();
    let v = getSetView(screen);
    if (!v || !v.classList.contains('s26-set')) { A.Phone.open('settings'); v = getSetView(screen); }
    if (!v || !v._s26go) return;
    v._s26go(section, arg);
  }
  /* rows */
  const chev = () => h('i', { class: 'sr-chev', html: IC.chevR });
  function row(title, sub, opts = {}) {
    const b = h(opts.tag || 'button', { type: opts.tag ? null : 'button', class: 'sr' + (opts.cls ? ' ' + opts.cls : ''), onclick: opts.onclick || null, 'data-k': opts.k || null },
      opts.icon ? h('span', { class: 'sr-ic', style: { '--ic': opts.color || 'var(--s26-acc)' }, html: opts.icon }) : null,
      h('span', { class: 'sr-t' }, h('b', {}, title), sub ? h('small', {}, sub) : null),
      opts.right || null);
    return b;
  }
  function sw(on, onChange, label) {
    const i = h('input', { type: 'checkbox', class: 'sw-in', role: 'switch', 'aria-label': label });
    i.checked = !!on;
    i.addEventListener('change', () => { fx('tap', 'select'); onChange(i.checked, i); });
    return h('span', { class: 's26-sw' }, i, h('i'));
  }
  function swRow(title, sub, on, onChange, extra = {}) {
    const s = sw(on, onChange, title);
    const r = row(title, sub, { ...extra, tag: 'label', right: s, cls: 'sr-sw' + (extra.cls ? ' ' + extra.cls : '') });
    return r;
  }
  const card = (...rows) => h('div', { class: 's26-card' }, ...rows.flat().filter(Boolean));
  const head = t => h('h4', { class: 's26-sh' }, t);
  function pickRow(screen, title, opts, get, set, extra = {}) {
    const small = h('small', { class: 'sr-val' }, get());
    const r = row(title, null, { ...extra, onclick: () => pickSheet(screen, title, opts, get(), v => { set(v); small.textContent = get(); }) });
    $('.sr-t', r).append(small);
    return r;
  }
  /* Glass effects (glassfx.js), saved for this era: Off, Blur or Liquid glass in the era's own choice sheet */
  function glassCard(screen) {
    const G = window.ErrorOSGlassFx; if (!G) return null;
    const r = pickRow(screen, 'Glass effects', G.LEVELS.map(v => G.NAMES[v]), () => G.NAMES[G.level()], v => { const k = G.LEVELS.find(x => G.NAMES[x] === v); if (k) G.set(k); });
    const val = $('.sr-val', r), note = h('small', { class: 'sr-gfx-note' });
    $('.sr-t', r).append(note);
    return card(G.control(r, () => { val.textContent = G.NAMES[G.level()]; note.textContent = G.describe().note || G.HINT[G.level()]; }));
  }
  function sliderRow(title, min, max, val, onInput, icons) {
    const inp = h('input', { type: 'range', min, max, value: val, 'aria-label': title, class: 'sr-range' });
    inp.addEventListener('input', () => { onInput(+inp.value); inp.style.setProperty('--p', ((inp.value - min) / (max - min)).toFixed(3)); });
    inp.style.setProperty('--p', ((val - min) / (max - min)).toFixed(3));
    return h('div', { class: 'sr sr-slide' }, h('b', {}, title), h('div', { class: 'srs-row' }, icons ? h('span', { class: 'srs-a', html: icons[0] }) : null, inp, icons ? h('span', { class: 'srs-b', html: icons[1] }) : null));
  }
  /* a page with the big title */
  function setPage(title, body, back) {
    const scroll = h('div', { class: 'sp-scroll' }, h('div', { class: 'sp-big' }, h('h1', {}, title)), h('div', { class: 'sp-body' }, body));
    const bar = h('div', { class: 'sp-bar' }, back ? h('button', { type: 'button', class: 'sp-back', 'aria-label': 'Back', html: IC.chevL, onclick: back }) : null, h('b', { class: 'sp-t' }, title),
      !back ? h('button', { type: 'button', class: 'sp-search', 'aria-label': 'Search settings', html: IC.search }) : null);
    const pg = h('section', { class: 's26-spage' + (back ? ' sub' : ''), 'aria-label': title }, bar, scroll);
    let raf = 0;
    scroll.addEventListener('scroll', () => { if (raf) return; raf = requestAnimationFrame(() => { raf = 0; const k = clamp(scroll.scrollTop / 120, 0, 1); pg.style.setProperty('--k', k.toFixed(3)); pg.classList.toggle('folded', k > .85); }); }, { passive: true });
    return pg;
  }
  function dressSettings(view, body, stage, screen) {
    if (view.classList.contains('s26-set')) return;
    view.classList.add('s26-set');
    const orig = $('.settings', body);
    const host = h('div', { class: 's26-sethost' });
    body.append(host);
    if (orig) orig.remove();
    const pages = [];
    const go = (id, arg) => {
      if (id === 'root' || !id) { while (pages.length) pages.pop()._back(true); return; }
      const build = PAGES[id]; if (!build) return;
      while (pages.length) pages.pop()._back(true);
      push(id, arg);
    };
    function push(id, arg) {
      const t = (SET_ROOT.flat().find(r => r[0] === id) || [])[1] || PAGE_T[id] || 'Settings';
      const back = instant => { const i = pages.indexOf(pg); if (i >= 0) pages.splice(i, 1); pg.classList.add('out'); if (!instant) fx('tap', 'select'); setTimeout(() => pg.remove(), instant ? 0 : 300); };
      const pg = setPage(t, PAGES[id]({ stage, screen, view, orig, push, arg, back: () => back(), refresh: () => { const n = setPage(t, PAGES[id]({ stage, screen, view, orig, push, arg, back: () => back() }), () => back()); pg.replaceChildren(...n.children); } }), () => back());
      pg._back = back; pg.dataset.page = id;
      pages.push(pg);
      host.append(pg);
      requestAnimationFrame(() => pg.classList.add('in'));
    }
    view._s26go = go;
    /* root */
    const user = A.store.get('userName', 'User');
    const q = h('input', { class: 'ss-q', type: 'search', placeholder: 'Search', 'aria-label': 'Search settings' });
    const groups = SET_ROOT.map(g => card(g.map(([id, t, sub, ic, c]) => { const r = row(t, sub, { icon: ic, color: c, k: id, onclick: () => push(id) }); r.dataset.find = (t + ' ' + sub + ' ' + (SET_KEYS[id] || '')).toLowerCase(); return r; })));
    const prof = h('button', { type: 'button', class: 's26-prof', onclick: () => push('account') }, h('span', { class: 'pf-av' }, (user[0] || 'U').toUpperCase()), h('span', {}, h('b', {}, user), h('small', {}, 'Horizon account')), chev());
    const sug = h('div', { class: 's26-card s26-sug' }, h('b', {}, 'Suggestions'), row('Try Circle to Search', 'Touch and hold the navigation handle', { icon: IC.lens, color: '#8a5cf6', onclick: () => { A.Phone.home(); setTimeout(() => cts(stage, screen), 380); } }));
    const empty = h('p', { class: 'ss-none' }, 'No results');
    const root = setPage('Settings', [prof, h('label', { class: 'ss-search' }, h('span', { html: IC.search }), q), sug, ...groups, empty], null);
    root.classList.add('root');
    host.append(root);
    q.addEventListener('input', () => {
      const v = q.value.trim().toLowerCase();
      let n = 0;
      $$('.sr[data-find]', root).forEach(r => { const hit = !v || r.dataset.find.includes(v); r.hidden = !hit; if (hit) n++; });
      $$('.s26-card', root).forEach(c => { if (!c.classList.contains('s26-sug')) c.hidden = !$$('.sr', c).some(r => !r.hidden); });
      sug.hidden = prof.hidden = !!v; empty.hidden = !!n || !v;
      root.classList.toggle('searching', !!v);
    });
    empty.hidden = true;
    $('.sp-search', root).onclick = () => { $('.sp-scroll', root).scrollTo({ top: 0, behavior: 'smooth' }); setTimeout(() => q.focus(), 200); };
  }
  const PAGE_T = { account: 'Horizon account', appinfo: 'App info', edgeapps: 'Edge panel apps', swinfo: 'Software information', status: 'Status information', specs: 'Specifications' };
  /* click a quick settings tile so that the panel stays the one source of truth */
  const tile = (screen, k) => $(`.s26-qs .qtile[data-k="${k}"]`, screen);
  const tileOn = (screen, k) => { const t = tile(screen, k); return !!(t && t.classList.contains('on')); };
  const tileSet = (screen, k, on) => { const t = tile(screen, k); if (t && t.classList.contains('on') !== on) t.click(); };
  const PAGES = {
    connections: ({ screen }) => [
      card(swRow('Wi-Fi', NET, tileOn(screen, 'wifi'), v => tileSet(screen, 'wifi', v)), swRow('Bluetooth', 'Edge Buds 3', tileOn(screen, 'bt'), v => tileSet(screen, 'bt', v))),
      card(swRow('NFC and contactless payments', null, tileOn(screen, 'nfc'), v => tileSet(screen, 'nfc', v)), swRow('Airplane mode', null, tileOn(screen, 'plane'), v => tileSet(screen, 'plane', v))),
      card(row('SIM manager', 'ErrorTel • 5G'), row('Mobile networks', 'Network mode: 5G/LTE/3G/2G'), row('Data usage', '2.4 GB used of 20 GB this month'), swRow('Mobile Hotspot', null, tileOn(screen, 'hotspot'), v => tileSet(screen, 'hotspot', v)))].map(fixRows),
    devices: ({ screen }) => [card(swRow('Quick Share', 'Contacts only', A.store.get('s26.qshare', true), v => { A.store.set('s26.qshare', v); toast(v ? 'Quick Share on' : 'Quick Share off'); }), pickRow(screen, 'Audio output', ['This phone', 'Edge Buds 3', 'Living room speaker'], () => st().out || 'This phone', v => save({ out: v })),
      pickRow(screen, 'Smart View', ['Off', 'Living room TV', 'Office monitor'], () => st().cast || 'Off', v => { save({ cast: v }); if (v !== 'Off') toast('Casting to ' + v); }))],
    modes: ({ screen }) => [card(...['None', 'Sleep', 'Work', 'Driving', 'Exercise'].map(m => { const on = (st().modeName || 'None') === m; return row(m === 'None' ? 'No mode' : m, m === 'Sleep' ? 'Do not disturb, dark mode, grey screen' : m === 'Work' ? 'Work apps only' : m === 'Driving' ? 'Reads messages out loud' : m === 'Exercise' ? 'Fewer notifications' : 'Everything as usual', { cls: 'sr-radio' + (on ? ' on' : ''), onclick: e => { save({ modeName: m }); $$('.sr-radio', e.currentTarget.parentElement).forEach(x => x.classList.toggle('on', x === e.currentTarget)); fx('tap', 'select'); toast(m === 'None' ? 'Mode turned off' : m + ' mode on'); } }); }))],
    sounds: ({ screen }) => {
      const cur = st().sound;
      const modes = h('div', { class: 's26-seg', role: 'radiogroup', 'aria-label': 'Sound mode' }, [['sound', 'Sound', IC.sound], ['vibrate', 'Vibrate', IC.vib], ['mute', 'Mute', IC.mute]].map(([k, n, ic]) => h('button', { type: 'button', role: 'radio', 'aria-checked': String(cur === k), class: cur === k ? 'on' : '', onclick: e => { save({ sound: k }); applyTheme(stageOn()); $$('button', modes).forEach(b => { b.classList.toggle('on', b === e.currentTarget); b.setAttribute('aria-checked', String(b === e.currentTarget)); }); if (k === 'vibrate') fx(null, [0, 60, 40, 60]); else fx('tap', 'select'); } }, h('span', { html: ic }), n)));
      return [card(h('div', { class: 'sr' }, modes)),
        card(sliderRow('Media volume', 0, 100, A.store.get('vol', 60), v => { A.store.set('vol', v); applyTheme(stageOn()); clearTimeout(sliderRow._t); sliderRow._t = setTimeout(() => fx('volume'), 120); }, [IC.mute, IC.vol]),
          swRow('System sounds', 'Taps, keyboard, charging', !window.ErrorOSSfx || ErrorOSSfx.enabled !== false && A.store.get('sfx', true), v => { if (window.ErrorOSSfx && ErrorOSSfx.setEnabled) ErrorOSSfx.setEnabled(v); else A.store.set('sfx', v); if (v) fx('notify'); })),
        card(pickRow(screen, 'Ringtone', ['Horizon', 'Over the Ridge', 'Tidepool', 'Lumen'], () => A.store.get('s26.ring', 'Horizon'), v => { A.store.set('s26.ring', v); fx('notify', 'light'); }),
          pickRow(screen, 'Notification sound', ['Spark', 'Droplet', 'Chime'], () => A.store.get('s26.nsound', 'Spark'), v => { A.store.set('s26.nsound', v); fx('notify', 'light'); }),
          swRow('Vibrate while ringing', null, A.store.get('s26.vring', true), v => { A.store.set('s26.vring', v); if (v) fx(null, 'heavy'); }))];
    },
    notifications: ({ screen, stage }) => [
      card(swRow('Do not disturb', 'Silence calls and notifications', tileOn(screen, 'moon'), v => tileSet(screen, 'moon', v)), swRow('Show on lock screen', null, !stage.classList.contains('s26-nolocknotif'), v => { stage.classList.toggle('s26-nolocknotif', !v); A.store.set('s26.locknotif', v); })),
      card(row('Send a test notification', 'It appears in the panel and on the lock screen', { icon: IC.bell, color: '#f0603c', onclick: () => { pushNotif({ app: 'mail', title: 'Horizon UI', text: 'Notifications are working.' }); fx('notify', 'light'); toast('Notification sent'); } }))],
    display: ({ screen, stage, refresh }) => {
      const s = st();
      const modeCard = (dark) => h('button', { type: 'button', class: 's26-mode' + (!!s.dark === dark ? ' on' : ''), 'aria-pressed': String(!!s.dark === dark), onclick: () => { save({ dark }); applyTheme(stage); fx('tap', 'select'); refresh(); } }, h('i', { class: 'md-pv ' + (dark ? 'd' : 'l') }, h('i'), h('i'), h('i')), h('span', {}, dark ? 'Dark' : 'Light'), h('em'));
      const br = $('.qs-sliders .s26-bright input', screen);
      return [card(h('div', { class: 's26-modes' }, modeCard(false), modeCard(true))),
        card(br ? sliderRow('Brightness', +br.min || 0, +br.max || 100, +br.value, v => { br.value = v; br.dispatchEvent(new Event('input', { bubbles: true })); br.dispatchEvent(new Event('change', { bubbles: true })); }, [IC.sun, IC.sun]) : null,
          swRow('Eye comfort shield', 'Warmer colours at night', s.eye, v => { save({ eye: v }); applyTheme(stage); }),
          sliderRow('Eye comfort level', 0, 100, s.eyeLvl, v => { save({ eyeLvl: v }); applyTheme(stage); })),
        card(pickRow(screen, 'Screen mode', ['Vivid', 'Natural'], () => (st().mode === 'natural' ? 'Natural' : 'Vivid'), v => { save({ mode: v.toLowerCase() }); applyTheme(stage); }),
          sliderRow('Font size', 85, 125, s.font, v => { save({ font: v }); applyTheme(stage); }, ['<b style="font-size:11px">A</b>', '<b style="font-size:17px">A</b>'])),
        card(pickRow(screen, 'Navigation bar', ['Swipe gestures', 'Buttons'], () => (st().nav === 'buttons' ? 'Buttons' : 'Swipe gestures'), v => { save({ nav: v === 'Buttons' ? 'buttons' : 'gesture' }); applyTheme(stage); }),
          swRow('Edge panels', 'Swipe the handle on the right edge', s.edge, v => { save({ edge: v }); applyTheme(stage); }),
          pickRow(screen, 'Screen timeout', ['30 seconds', '1 minute', '2 minutes', '10 minutes'], () => A.store.get('s26.timeout', '30 seconds'), v => A.store.set('s26.timeout', v))),
        glassCard(screen)];
    },
    battery: ({ screen, stage }) => {
      const pct = parseInt((($('.batt-pct', screen) || {}).textContent || '86'), 10) || 86;
      const bars = h('div', { class: 'bt-chart', 'aria-label': 'Battery usage, last 24 hours' }, Array.from({ length: 24 }, (_, i) => h('i', { style: { '--h': (0.15 + 0.8 * Math.abs(Math.sin(i * 1.7 + 1)) * (i > 6 && i < 23 ? 1 : .3)).toFixed(2) } })));
      return [h('div', { class: 's26-card bt-top' }, h('div', { class: 'bt-ring', style: { '--p': pct / 100 } }, h('b', {}, pct + '%')), h('span', {}, h('b', {}, `${Math.round(pct * .42)} h ${pct % 60} min left`), h('small', {}, 'Based on your usage'))),
        card(swRow('Power saving', 'Limits background apps and 5G', tileOn(screen, 'saver'), v => tileSet(screen, 'saver', v)), pickRow(screen, 'Battery protection', ['Basic', 'Adaptive', 'Maximum (80%)'], () => A.store.get('s26.bprot', 'Adaptive'), v => { A.store.set('s26.bprot', v); toast('Battery protection: ' + v); }),
          swRow('Super fast charging', null, A.store.get('s26.fast', true), v => A.store.set('s26.fast', v))),
        h('div', { class: 's26-card' }, h('b', { class: 'bt-cap' }, 'Since last full charge'), bars, h('div', { class: 'bt-axis' }, h('small', {}, '24 h ago'), h('small', {}, 'Now'))),
        card(...[['Stylus', 'pen', 100], ['Edge Buds 3', 'buds', 72], ['Watch Ultra', 'watch', 54]].map(([n, ic, p]) => row(n, p + '%', { icon: IC[ic], color: '#2fb35a' })))];
    },
    wallpaper: ({ screen, stage, refresh }) => {
      const s = st();
      const walls = h('div', { class: 'wp-walls' }, WALLS.map(w => h('button', { type: 'button', class: 'wp-w' + (s.wall === w.id ? ' on' : ''), 'aria-pressed': String(s.wall === w.id), 'aria-label': 'Wallpaper ' + w.name, style: { backgroundImage: `url("${w.src}")` }, onclick: () => { save({ wall: w.id }); wallData = null; applyTheme(stage); fx('tap', 'success'); refresh(); } }, h('span', {}, w.name), h('i', { html: IC.check }))));
      const sw8 = h('div', { class: 'wp-pal' }, ACCENTS.map(([n, c], i) => h('button', { type: 'button', class: 'wp-c' + (s.accent === i ? ' on' : ''), style: { '--c': c }, 'aria-label': 'Colour palette ' + n, 'aria-pressed': String(s.accent === i), onclick: () => { save({ accent: i }); applyTheme(stage); fx('tap', 'select'); refresh(); } }, h('i'), h('i'), h('i'))));
      return [h('div', { class: 's26-card wp-prev' }, h('div', { class: 'wp-ph lock' }, clockEl('pv')), h('div', { class: 'wp-ph home' }, h('i'), h('i'), h('i'), h('i'), h('i'), h('i'), h('i'), h('i'))),
        head('Wallpapers'), h('div', { class: 's26-card' }, walls), head('Colour palette'), h('div', { class: 's26-card' }, sw8),
        card(swRow('Dark mode', null, s.dark, v => { save({ dark: v }); applyTheme(stage); }), row('Edit lock screen', 'Clock style and colour', { onclick: () => { A.Phone.back(); setTimeout(() => { A.Phone.relock(); setTimeout(() => lockEdit(stage, screen), 260); }, 300); }, right: chev() }))];
    },
    home: ({ stage }) => [card(swRow('Swipe down for notification panel', 'On the Home screen', st().swipeDown, v => save({ swipeDown: v })), swRow('App icon labels', null, !stage.classList.contains('s26-nolabels'), v => { stage.classList.toggle('s26-nolabels', !v); A.store.set('s26.labels', v); }))],
    lock: ({ screen, stage, refresh }) => {
      const s = st();
      return [h('div', { class: 's26-card lk-styles' }, CLOCKS.map(([k, n]) => h('button', { type: 'button', class: 'lk-st' + (s.clock === k ? ' on' : ''), 'aria-label': 'Clock style ' + n, 'aria-pressed': String(s.clock === k), onclick: () => { save({ clock: k }); applyTheme(stage); fx('tap', 'select'); refresh(); } }, clockEl('mini', k), h('small', {}, n)))),
        h('div', { class: 's26-card lk-cols' }, CLOCK_COLORS.map((c, i) => h('button', { type: 'button', class: 'le-c' + (s.clockColor === i ? ' on' : ''), style: { '--cc': c === 'accent' ? 'var(--s26-acc)' : c }, 'aria-label': 'Clock colour ' + (i + 1), onclick: () => { save({ clockColor: i }); applyTheme(stage); fx('tap', 'select'); refresh(); } }))),
        card(swRow('Always On Display', 'Clock and notifications while the screen is off', s.aod, v => save({ aod: v })), swRow('Now Bar', 'Music and timers on the lock screen', s.nowbar, v => { save({ nowbar: v }); applyTheme(stage); }),
          swRow('Fingerprint unlock', 'Under the screen', s.fp, v => { save({ fp: v }); applyTheme(stage); }),
          row('Edit lock screen', null, { right: chev(), onclick: () => { A.Phone.back(); setTimeout(() => { A.Phone.relock(); setTimeout(() => lockEdit(stage, screen), 260); }, 300); } }))];
    },
    security: ({ screen, stage }) => [card(swRow('Fingerprints', 'Unlock with the under-screen sensor', st().fp, v => { save({ fp: v }); applyTheme(stage); }), pickRow(screen, 'Screen lock type', ['Swipe', 'Pattern', 'PIN'], () => A.store.get('s26.locktype', 'Swipe'), v => { A.store.set('s26.locktype', v); if (v !== 'Swipe') toast('This demo always unlocks with a swipe'); })),
      card(row('Permission manager', '18 apps use the camera, mic or location', { onclick: () => toast('No app has used a permission in the last 24 hours') }), swRow('Find my phone', null, A.store.get('s26.find', true), v => A.store.set('s26.find', v)))],
    location: ({ screen }) => [card(swRow('Location', null, tileOn(screen, 'loc'), v => tileSet(screen, 'loc', v))), card(row('Recent access', 'Maps • 2 min ago', { icon: IC.loc, color: '#16a34a', onclick: () => A.Phone.open('maps') }), row('Recent access', 'Weather • 1 h ago', { icon: IC.weather, color: '#3478f6', onclick: () => A.Phone.open('weather') }))],
    assist: ({ stage, screen }) => {
      const tryIt = fn => () => { A.Phone.back(); setTimeout(fn, 320); };
      return [h('p', { class: 's26-lead' }, 'Smart features that run on this phone. Try each one.'),
        card(row('Live Translate', 'Two-way translation of a call', { icon: IC.translate, color: '#2f80ed', right: chev(), onclick: tryIt(() => liveTranslate(stage, screen)) }),
          row('Photo assist', 'Erase, move and restyle things in a photo', { icon: IC.select, color: '#d86bd0', right: chev(), onclick: tryIt(() => photoAssist(stage, screen)) }),
          row('Note assist', 'Format, summarise, spell check and translate notes', { icon: IC.note, color: '#f29a26', right: chev(), onclick: tryIt(() => A.Phone.open('notepad', 'Note assist demo.txt')) }),
          row('Circle to Search', 'Touch and hold the navigation handle', { icon: IC.lens, color: '#8a5cf6', right: chev(), onclick: () => { A.Phone.home(); setTimeout(() => cts(stage, screen), 420); } })),
        card(pickRow(screen, 'Translation language', LANGS.map(x => x[1]), () => LANGS[st().trLang || 0][1], v => save({ trLang: LANGS.findIndex(x => x[1] === v) })))];
    },
    advanced: ({ screen, stage, push, refresh }) => {
      const s = st(), out = stage.classList.contains('s26-pen-out');
      return [head('Stylus'), card(row(out ? 'Put the stylus back' : 'Take out the stylus', 'Or use the silo at the bottom of the phone', { icon: IC.pen, color: '#f29a26', onclick: () => { penToggle(stage, screen); setTimeout(refresh, 50); } }),
        swRow('Open Air command when detached', null, s.penAuto, v => save({ penAuto: v })), row('Air command', 'Create note, Smart select, Screen write…', { right: chev(), onclick: () => { A.Phone.back(); setTimeout(() => { if (!stage.classList.contains('s26-pen-out')) penToggle(stage, screen, true); else airCommand(stage, screen); }, 300); } })),
        head('Edge panels'), card(swRow('Edge panels', 'Swipe the handle on the right edge', s.edge, v => { save({ edge: v }); applyTheme(stage); }), row('Apps in the Edge panel', (s.edgeApps || EDGE_DEF).length + ' apps', { right: chev(), onclick: () => push('edgeapps') })),
        head('Side button'), card(pickRow(screen, 'Double press', ['Quick launch camera', 'Flashlight', 'Circle to Search'], () => ({ camera: 'Quick launch camera', torch: 'Flashlight', cts: 'Circle to Search' })[st().dbl || 'camera'], v => save({ dbl: { 'Quick launch camera': 'camera', Flashlight: 'torch', 'Circle to Search': 'cts' }[v] })),
          row('Press and hold', 'Power off menu', { onclick: () => powerMenu(stage, screen) }))];
    },
    edgeapps: ({ screen }) => {
      const cur = () => st().edgeApps || EDGE_DEF.slice();
      const ids = (A.APP_ORDER || Object.keys(A.APPS)).filter(id => A.APPS[id] && !A.APPS[id].hidden && (A.PHONE_CFG || {}).s2026 ? true : true).filter((id, i, a) => A.APPS[id] && a.indexOf(id) === i);
      return [h('p', { class: 's26-lead' }, 'Up to 10 apps. Changes show up in the Edge panel straight away.'),
        card(ids.map(id => swRow(appName(id), null, cur().includes(id), (v, inp) => { let l = cur(); if (v) { if (l.length >= 10) { inp.checked = false; toast('You can add up to 10 apps'); return; } l.push(id); } else l = l.filter(x => x !== id); save({ edgeApps: l }); buildEdgeList(screen); }, { icon: tileArt(id), color: 'transparent', cls: 'sr-app' })))];
    },
    wellbeing: ({ stage }) => {
      const hrs = [2.1, 3.4, 1.8, 2.9, 4.2, 3.1, 1.2];
      return [h('div', { class: 's26-card wb-top' }, h('b', {}, '2 h 41 min'), h('small', {}, 'Screen time today'), h('div', { class: 'wb-bars' }, hrs.map((v, i) => h('i', { style: { '--h': (v / 4.5).toFixed(2) }, class: i === 6 ? 'now' : '' }))), h('div', { class: 'wb-days' }, ['M', 'T', 'W', 'T', 'F', 'S', 'S'].map(d => h('small', {}, d)))),
        card(swRow('Bedtime mode', 'Grey screen and silence', stage.classList.contains('s26-bed'), v => { stage.classList.toggle('s26-bed', v); toast(v ? 'Bedtime mode on' : 'Bedtime mode off'); }))];
    },
    apps: ({ push }) => [card(((A.APP_ORDER || Object.keys(A.APPS)).filter((id, i, a) => A.APPS[id] && a.indexOf(id) === i)).map(id => row(appName(id), null, { icon: tileArt(id), color: 'transparent', cls: 'sr-app', right: chev(), onclick: () => push('appinfo', id) })))],
    appinfo: ({ arg, screen }) => {
      const id = arg && A.APPS[arg] ? arg : 'settings';
      const mb = 18 + (id.length * 37) % 160;
      return [h('div', { class: 's26-card ai-top' }, iconEl(id, 'ai-ic'), h('b', {}, appName(id)), h('small', {}, 'Version 8.5.' + (id.length * 3))),
        h('div', { class: 'ai-acts' }, h('button', { type: 'button', onclick: () => A.Phone.open(id) }, h('span', { html: IC.apps }), 'Open'), h('button', { type: 'button', onclick: () => { const ed = st().edgeApps || EDGE_DEF.slice(); if (!ed.includes(id)) { save({ edgeApps: [...ed, id].slice(-10) }); buildEdgeList(screen); toast('Added to the Edge panel'); } else toast('Already in the Edge panel'); } }, h('span', { html: IC.plus }), 'Edge panel'),
          h('button', { type: 'button', onclick: () => { const v = $(`.p-appview[data-app="${id}"]`, screen); if (v && id !== 'settings') { v.remove(); toast(appName(id) + ' stopped'); } else toast(appName(id) + ' is not running'); } }, h('span', { html: IC.close }), 'Force stop')),
        card(row('Storage', `${mb} MB used`), row('Notifications', 'Allowed'), row('Permissions', 'No permissions requested'), row('Battery', '0% used since last full charge'))];
    },
    access: ({ stage }) => [card(swRow('Bold font', null, stage.classList.contains('s26-bold'), v => { stage.classList.toggle('s26-bold', v); A.store.set('s26.bold', v); }), swRow('Remove animations', null, document.body.classList.contains('no-motion'), v => { A.store.set('noMotion', v); document.body.classList.toggle('no-motion', v); }),
      swRow('High contrast keyboard', null, A.store.get('s26.hck', false), v => A.store.set('s26.hck', v)))],
    update: ({ view }) => {
      const st2 = h('p', { class: 'up-st' }, 'Last checked: ' + new Date(Date.now() - 864e5).toLocaleDateString(undefined, { day: 'numeric', month: 'long' }));
      const b = h('button', { type: 'button', class: 's26-btn', onclick: () => { b.disabled = true; st2.textContent = 'Checking for updates…'; b.classList.add('busy'); setTimeout(() => { b.disabled = false; b.classList.remove('busy'); st2.textContent = 'Your software is up to date.'; fx('notify', 'success'); }, 1600); } }, 'Download and install');
      return [h('div', { class: 's26-card up-top' }, h('span', { class: 'up-ic', html: IC.update }), h('b', {}, 'Horizon UI 8.5'), h('small', {}, 'Security patch level: 1 December 2026'), st2, b)];
    },
    about: ({ push, screen }) => {
      let taps = 0;
      return [h('div', { class: 's26-card ab-top' }, h('div', { class: 'ab-phone' }, h('i')), h('b', {}, A.store.get('s26.name', 'Edge Ultra')), h('small', {}, 'EU-S926 · Titanium Silverblue'),
          h('button', { type: 'button', class: 's26-btn ghost', onclick: () => { const n = prompt('Phone name', A.store.get('s26.name', 'Edge Ultra')); if (n && n.trim()) { A.store.set('s26.name', n.trim().slice(0, 24)); toast('Name saved'); $('.ab-top > b', screen).textContent = n.trim().slice(0, 24); } } }, 'Edit')),
        card(row('Phone number', '+1 555 0126'), row('Model number', 'EU-S926'), row('Serial number', 'R5EU26X0NP3'), row('IMEI', '35 926026 1442 8')),
        card(row('Specifications', '6.9-inch QHD+ · 12 GB RAM · 512 GB', { right: chev(), onclick: () => push('specs') }), row('Status information', 'Network, battery health', { right: chev(), onclick: () => push('status') }),
          row('Software information', 'Horizon UI 8.5', { right: chev(), onclick: () => push('swinfo') }), row('Legal information', 'ErrorOS is an independent fan project', { onclick: () => A.Phone.open('about') })),
        h('div', { class: 's26-card ab-ok' }, h('b', {}, 'Looking for something else?'), h('button', { type: 'button', onclick: () => push('update') }, 'Software update'), h('button', { type: 'button', onclick: () => { taps = 0; push('battery'); } }, 'Battery'))];
    },
    specs: () => [card(...[['Display', '6.9-inch QHD+ Dynamic AMOLED, 1–120 Hz, 2600 nits'], ['Processor', 'Octa-core, 3 nm, up to 4.47 GHz'], ['Memory', '12 GB RAM · 512 GB storage'], ['Rear cameras', '200 MP wide · 50 MP ultra wide · 50 MP 5× · 10 MP 3×'], ['Front camera', '12 MP'],
      ['Battery', '5000 mAh · 45 W wired · 15 W wireless'], ['Stylus', 'Built-in, 4096 pressure levels'], ['Frame', 'Titanium, armour glass front and back'], ['Size', '162.8 × 77.6 × 8.2 mm, 214 g'], ['Water resistance', 'IP68']].map(([a, b]) => row(a, b)))],
    status: ({ screen }) => [card(row('Battery status', 'Not charging'), row('Battery level', (($('.batt-pct', screen) || {}).textContent || '86%')), row('Battery health', 'Good'), row('Network', 'ErrorTel 5G'), row('Wi-Fi MAC address', '4C:EU:26:A1:0F:3B'), row('Up time', `${Math.floor(performance.now() / 36e5)}:${pad(Math.floor(performance.now() / 6e4) % 60)}`))],
    swinfo: () => {
      let taps = 0;
      return [card(row('Horizon UI version', '8.5'), row('ErrorOS version', '2026'), row('Kernel version', '6.8.12-horizon'),
        row('Build number', 'EU26.HZ85.DEC1', { onclick: () => { taps++; fx('tap', 'select'); if (taps >= 7) { if (taps === 7) { toast('Developer mode has been turned on'); fx('notify', 'success'); A.store.set('s26.dev', true); } } else if (taps > 2) toast(`${7 - taps} more steps to turn on Developer mode`); } }))];
    },
    account: () => [h('div', { class: 's26-card ac-top' }, h('span', { class: 'pf-av big' }, (A.store.get('userName', 'User')[0] || 'U').toUpperCase()), h('b', {}, A.store.get('userName', 'User')), h('small', {}, 'Signed in on this phone only')),
      card(row('Name', A.store.get('userName', 'User'), { onclick: () => { const n = prompt('Your name', A.store.get('userName', 'User')); if (n && n.trim()) { A.store.set('userName', n.trim().slice(0, 24)); toast('Name saved'); } } }), row('Cloud', 'Nothing is synced. Your files stay in this browser.'))],
    errorosx: ({ orig }) => [h('div', { class: 's26-erroros' }, orig || h('p', {}, 'Open Settings again to switch eras.'))],
  };
  function fixRows(c) { return c; }

  /* =====================================================================
     STATUS BAR, STYLUS SILO, TICK, THE HOOK
     ===================================================================== */
  function paintStatus(screen) {
    const pct = parseInt((($('.batt-pct', screen) || {}).textContent) || '86', 10) || 86;
    $$('.s26-bp', screen).forEach(b => { $('b', b).textContent = pct; b.style.setProperty('--p', (pct / 100).toFixed(2)); b.classList.toggle('low', pct <= 15); });
  }
  function buildPen(stage, screen) {
    const device = $('.device', stage); if (!device || $('.s26-silo', device)) return;
    const silo = h('button', { type: 'button', class: 's26-silo', 'aria-label': 'Stylus: pull out or put back', title: 'Stylus', onclick: () => penToggle(stage, screen) });
    const pen = h('button', { type: 'button', class: 's26-pen', 'aria-label': 'Stylus', tabindex: '-1', onclick: () => penToggle(stage, screen) }, h('i'));
    device.append(silo, pen);
    const ac = h('button', { type: 'button', class: 's26-ac-btn', 'aria-label': 'Air command', html: IC.pen, onclick: () => { const o = $('.s26-ac', screen); if (o) o._close(); else airCommand(stage, screen); } });
    screen.append(ac);
  }
  function tickAll() {
    const stage = stageOn(), screen = scr(); if (!stage || !screen) return;
    nowTick();
    const d = new Date(), key = d.getHours() * 60 + d.getMinutes();
    if (screen._s26min !== key) { screen._s26min = key; paintWidgets(screen); $$('[data-s26-clock]', screen).forEach(paintClock); paintStatus(screen); }
  }
  function phone(api) {
    A = api;
    const stage = stageOn(); const screen = stage && $('.screen', stage);
    if (!screen || screen._s26) return;
    screen._s26 = true;
    applyTheme(stage);
    stage.classList.toggle('s26-nolocknotif', A.store.get('s26.locknotif', true) === false);
    stage.classList.toggle('s26-nolabels', A.store.get('s26.labels', true) === false);
    stage.classList.toggle('s26-bold', !!A.store.get('s26.bold', false));
    const ic = $('.p-status .p-ic', screen);
    if (ic) ic.append(h('span', { class: 's26-bp', 'aria-hidden': 'true' }, h('b', {}, '86')));
    const steps = [() => buildLock(stage, screen), () => buildHome(stage, screen), () => homeGestures(stage, screen, $('.p-home', screen)), () => buildDrawer(stage, screen),
      () => buildPanel(stage, screen), () => panelPull(stage, screen), () => buildNav(stage, screen), () => edgeBack(stage, screen), () => buildEdge(stage, screen), () => buildPen(stage, screen)];
    steps.forEach(f => { try { f(); } catch (err) { console.warn('[s2026]', err); } });
    const pw = $('.sb-power', stage); if (pw) pw.onclick = () => powerKey(stage, screen);
    new MutationObserver(muts => muts.forEach(m => m.addedNodes.forEach(n => { if (n.classList && n.classList.contains('p-recents')) { try { dressRecents(screen, n); } catch (err) { console.warn('[s2026]', err); } } })))
      .observe(screen, { childList: true });
    paintWidgets(screen); paintStatus(screen);
    setTimeout(() => paintStatus(screen), 600);

    if (!window.__era_s2026) {
      window.__era_s2026 = true;
      setInterval(tickAll, 1000);
      const P = api.Phone, origCC = P.toggleCC, origBack = P.back, origHome = P.home;
      P.toggleCC = function (show) {
        const sh = stageOn() && $('.p-shade', scr());
        if (!sh) return origCC.apply(this, arguments);
        const on = show ?? !(sh.classList.contains('open') && sh.dataset.v === 'q');
        if (on) { setView(sh, 'q'); P.toggleShade(true); } else P.toggleShade(false);
      };
      P.back = function () { if (stageOn()) { const s = scr(); if (s && $('.s26-edge.open', s)) { edgeClose(s); return; } if (closeTop()) return; } return origBack.apply(this, arguments); };
      if (origHome) P.home = function () { if (stageOn()) { closeAllOverlays(); const s = scr(); if (s) edgeClose(s); } return origHome.apply(this, arguments); };
      document.addEventListener('keydown', e => { if (e.key !== 'Escape' || !stageOn()) return; const s = scr(); if (s && $('.s26-edge.open', s)) { e.stopImmediatePropagation(); edgeClose(s); return; } if (closeTop()) e.stopImmediatePropagation(); }, true);
      document.addEventListener('deskera:phone-app', e => {
        if (!stageOn() || !e.detail) return;
        const s = scr(); closeAllOverlays(); if (s) edgeClose(s);
        const { app, el, body } = e.detail;
        try {
          if (app === 'settings') dressSettings(el, body, stageOn(), s);
          if (app === 'notepad') noteAssist(el);
        } catch (err) { console.warn('[s2026]', err); }
      });
    }
  }
  function boot() { const t = document.querySelector('#boot .boot-text'); if (t) t.textContent = 'Horizon UI'; }
  if (window.ErrorOSIcons && ErrorOSIcons.perEra) ErrorOSIcons.perEra[ID] = { sel: '.p-app-ic[data-app] .ic', fin: 'pastel' };

  (window.DeskEraHooks = window.DeskEraHooks || {})[ID] = { phone, boot };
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
