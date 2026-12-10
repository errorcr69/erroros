/* ErrorOS era i2013 "Slab · Flat 2013": hooks that dress the phone like the real flat 2013 slab phone.
   All artwork here is original ErrorOS art: flat squircle icons with white glyphs on gradients. */
(() => {
  'use strict';
  const ID = 'i2013';
  const stageOf = () => document.querySelector('.phonestage.' + ID);
  let uid = 0;
  const nid = p => `i13${p}${++uid}`;
  const FONT = `'Helvetica Neue',HelveticaNeue,Inter,'Segoe UI',Roboto,Helvetica,Arial,sans-serif`;

  /* ---------- icon artwork (60 x 60 full bleed; the squircle mask comes from CSS) ---------- */
  const lg = (id, a, b) => `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;
  const wrap = body => `<svg viewBox="0 0 60 60" aria-hidden="true" preserveAspectRatio="xMidYMid slice">${body}</svg>`;
  const grad = (a, b, body = '') => { const g = nid('g'); return wrap(`<defs>${lg(g, a, b)}</defs><rect width="60" height="60" fill="url(#${g})"/>${body}`); };
  function gearPath(cx, cy, R, r, n, hole) {
    let d = '';
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2, w = Math.PI / n;
      [[a - w * .9, r], [a - w * .42, R], [a + w * .42, R], [a + w * .9, r]].forEach(([ang, rad], j) => {
        d += (i === 0 && j === 0 ? 'M' : 'L') + (cx + Math.sin(ang) * rad).toFixed(2) + ' ' + (cy - Math.cos(ang) * rad).toFixed(2);
      });
    }
    d += 'Z';
    if (hole) d += `M${cx + hole} ${cy}a${hole} ${hole} 0 1 0 ${-hole * 2} 0a${hole} ${hole} 0 1 0 ${hole * 2} 0Z`;
    return d;
  }
  const HANDSET = 'M17.3 12.6c1.3-.8 3-.4 3.8.9l3.3 5.4c.8 1.3.4 3-.9 3.8l-2.2 1.4c1.6 4.4 4.9 8.2 9 10.6l1.9-1.8c1.1-1 2.9-1 4 .1l4.4 4.5c1.1 1.1 1.1 2.9 0 4l-2.7 2.7c-1.4 1.4-3.5 1.9-5.4 1.2C21.5 41.7 13.3 32.8 11 22c-.4-1.9.3-3.9 1.9-5z';
  const ART = {
    phone: () => grad('#86fc6f', '#0cd318', `<path d="${HANDSET}" fill="#fff"/>`),
    messages: () => grad('#86fc6f', '#0cd318', '<ellipse cx="30" cy="28" rx="19" ry="15.5" fill="#fff"/><path d="M16.4 36.6c-.7 3.4-2.4 6.3-5 8 5 .4 9.3-1.3 12-4.2z" fill="#fff"/>'),
    mail: () => grad('#1ad6fd', '#1d62f0', '<rect x="10" y="17" width="40" height="27" rx="1.5" fill="#fff"/><path d="M10.8 18l19.2 14.6L49.2 18" fill="none" stroke="#4e8ee8" stroke-width="1.3" stroke-linejoin="round"/><path d="M10.8 43.2l14.6-13.6M49.2 43.2L34.6 29.6" stroke="#a9c6f2" stroke-width="1"/>'),
    browser() {
      const g = nid('w');
      return wrap(`<defs>${lg(g, '#1ad6fd', '#1d62f0')}</defs><rect width="60" height="60" fill="#fff"/><circle cx="30" cy="30" r="22.5" fill="url(#${g})"/>
        <g fill="none" stroke="#fff" stroke-width="1.2" opacity=".95"><ellipse cx="30" cy="30" rx="9" ry="22.5"/><path d="M30 7.5v45M7.5 30h45M10.5 19h39M10.5 41h39"/></g>`);
    },
    music: () => grad('#ff5e3a', '#ff2a68', '<path d="M24 16.5l18.5-4v24.2c0 3.1-2.8 5.4-6 5.4-2.6 0-4.4-1.5-4.4-3.6 0-2.7 2.8-4.6 6.1-4.6.6 0 1.2.1 1.7.2V19.2l-13.2 2.9v19.4c0 3.1-2.8 5.4-6 5.4-2.6 0-4.4-1.5-4.4-3.6 0-2.7 2.8-4.6 6.1-4.6.6 0 1.1.1 1.6.2z" fill="#fff"/>'),
    calendar() {
      const d = new Date(), wd = d.toLocaleDateString(undefined, { weekday: 'long' });
      return wrap(`<rect width="60" height="60" fill="#fff"/><text x="30" y="15.5" text-anchor="middle" font-size="${wd.length > 8 ? 8 : 9}" font-family="${FONT}" fill="#ff3b30">${wd}</text>
        <text x="30" y="48.5" text-anchor="middle" font-size="36" font-weight="200" letter-spacing="-1.5" font-family="${FONT}" fill="#000">${d.getDate()}</text>`);
    },
    photos() { // two stacked snapshots: a sunny landscape over a yellow print (original composition)
      const g = nid('p');
      return wrap(`<defs>${lg(g, '#5ac8fa', '#d4f0ff')}</defs><rect width="60" height="60" fill="#fff"/>
        <rect x="13" y="11" width="34" height="30" rx="2" fill="#ffcc00" transform="rotate(-10 30 26)"/>
        <rect x="10.5" y="17" width="39" height="32" rx="2" fill="#fff" stroke="#d8d8dc" stroke-width="1"/>
        <rect x="13.5" y="20" width="33" height="26" fill="url(#${g})"/><circle cx="39" cy="26.5" r="3.4" fill="#ffcc00"/>
        <path d="M13.5 46v-6l8.5-8.5 7 7 5.5-4.5 12 9V46z" fill="#4cd964"/><path d="M13.5 46v-2.5l11-6 9 4 13-3V46z" fill="#2fb350"/>`);
    },
    camera: () => grad('#55555a', '#151517', '<circle cx="30" cy="31" r="17.5" fill="#2c2c2e" stroke="#9a9aa0" stroke-width="2"/><circle cx="30" cy="31" r="11.5" fill="#0b1626"/><circle cx="30" cy="31" r="6.8" fill="#2f6aa3"/><circle cx="30" cy="31" r="3" fill="#0b1626"/><circle cx="26.8" cy="27.6" r="2.2" fill="#d6ebff" opacity=".8"/><circle cx="47.5" cy="12.5" r="2.4" fill="#ffcc00"/>'),
    weather: () => grad('#1d62f0', '#1ad6fd', '<circle cx="23" cy="24" r="9" fill="#ffcc00"/><path d="M22 44.5h20.5c4.1 0 7-2.9 7-6.6 0-3.6-2.8-6.4-6.5-6.6-1-4.5-4.9-7.6-9.5-7.6-4.1 0-7.6 2.6-9 6.4-.6-.2-1.2-.2-1.9-.2-4.2 0-7.3 3.1-7.3 7.2s3.1 7.4 6.7 7.4z" fill="#fff"/>'),
    clock() { // a white face on a warm orange tile
      const d = new Date(), m = d.getMinutes(), hr = (d.getHours() % 12) + m / 60, sec = d.getSeconds(), g = nid('c');
      let ticks = '';
      for (let i = 0; i < 12; i++) ticks += `<path d="M30 10.2v${i % 3 ? 2.2 : 3.4}" transform="rotate(${i * 30} 30 30)"/>`;
      return wrap(`<defs>${lg(g, '#ffb340', '#ff6a1a')}</defs><rect width="60" height="60" fill="url(#${g})"/><circle cx="30" cy="30" r="21.5" fill="#fff"/><g stroke="#4a4a4f" stroke-width="1" stroke-linecap="round">${ticks}</g>
        <path d="M30 30V19.5" stroke="#1c1c1e" stroke-width="2.4" stroke-linecap="round" transform="rotate(${hr * 30} 30 30)"/>
        <path d="M30 30V13.5" stroke="#1c1c1e" stroke-width="1.6" stroke-linecap="round" transform="rotate(${m * 6} 30 30)"/>
        <path d="M30 33.5V12.5" stroke="#ff6a1a" stroke-width=".9" stroke-linecap="round" transform="rotate(${sec * 6} 30 30)"/>
        <circle cx="30" cy="30" r="1.7" fill="#ff6a1a"/>`);
    },
    maps: () => grad('#86e0a6', '#26a65b', '<path d="M9 19l14-6 14 6 14-6v29l-14 6-14-6-14 6z" fill="#fff"/><path d="M23 13l14 6v29l-14-6z" fill="#e6efe9"/><path d="M23 13v29M37 19v29" stroke="#c9d6cd" stroke-width=".8"/><path d="M30 22.5l7.2 17.5-7.2-4.2-7.2 4.2z" fill="#007aff"/>'),
    notepad: () => grad('#fff8cf', '#ffd84a', '<g stroke="#9c7412" stroke-width="2.2" stroke-linecap="round" opacity=".7"><path d="M13 19h34M13 27.5h34M13 36h21"/></g><path d="M41 60c0-10.5 8.5-19 19-19v19z" fill="#e9b827"/><path d="M41 60c2-7 9.6-14.6 19-19-1.4 9.4-8.6 17-19 19z" fill="#fff1a8"/>'),
    calc: () => grad('#5c5c61', '#1f1f21', '<g fill="#fff"><rect x="14" y="17.2" width="10" height="2.2" rx="1.1"/><rect x="17.9" y="13.3" width="2.2" height="10" rx="1.1"/><rect x="36" y="17.2" width="10" height="2.2" rx="1.1"/></g><g fill="#ff9500"><rect x="14" y="40" width="10" height="2.2" rx="1.1" transform="rotate(45 19 41.1)"/><rect x="14" y="40" width="10" height="2.2" rx="1.1" transform="rotate(-45 19 41.1)"/><rect x="36" y="37.6" width="10" height="2.2" rx="1.1"/><rect x="36" y="42.4" width="10" height="2.2" rx="1.1"/></g><path d="M30 8v44M8 30h44" stroke="#77777c" stroke-width=".8"/>'),
    paint: () => grad('#ffffff', '#e3e3e8', '<path d="M30 12c10.5 0 18.5 7 18.5 15.8 0 5.6-4.2 8.7-8.7 8.7h-4.4c-2.2 0-3.6 2-2.7 4 1.2 2.8-.6 5.5-3.6 5.5-9.4 0-17.6-7.8-17.6-17.3C11.5 19.3 19.6 12 30 12z" fill="#f2ede3"/><path d="M30 12c10.5 0 18.5 7 18.5 15.8 0 5.6-4.2 8.7-8.7 8.7h-4.4c-2.2 0-3.6 2-2.7 4 1.2 2.8-.6 5.5-3.6 5.5-9.4 0-17.6-7.8-17.6-17.3C11.5 19.3 19.6 12 30 12z" fill="none" stroke="#c9bfae" stroke-width="1"/><circle cx="21" cy="25" r="3.3" fill="#ff3b30"/><circle cx="29.5" cy="19.5" r="3.3" fill="#ffcc00"/><circle cx="38.8" cy="22.6" r="3.3" fill="#4cd964"/><circle cx="20.8" cy="34.5" r="3.3" fill="#1d77ef"/>'),
    mines: () => grad('#8e8e93', '#3a3a3c', '<g stroke="#fff" stroke-width="2.6" stroke-linecap="round"><path d="M30 12v36M12 30h36M17.3 17.3l25.4 25.4M42.7 17.3L17.3 42.7"/></g><circle cx="30" cy="30" r="11" fill="#fff"/><circle cx="26.5" cy="26.5" r="2.6" fill="#8e8e93"/>'),
    files: () => grad('#55c7fa', '#1d77ef', '<path d="M11 19.5c0-1.4 1.1-2.5 2.5-2.5h10l3.2 3.5h19.8c1.4 0 2.5 1.1 2.5 2.5v18.5c0 1.4-1.1 2.5-2.5 2.5h-33c-1.4 0-2.5-1.1-2.5-2.5z" fill="#fff"/><path d="M11 25h38" stroke="#9fd2f7" stroke-width="1.1"/>'),
    terminal: () => grad('#3a3a3c', '#0b0b0c', '<path d="M14 20l9 7-9 7" fill="none" stroke="#4cd964" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/><path d="M27 36h15" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/>'),
    about: () => grad('#7b86ff', '#4b4fe0', '<path fill="#fff" fill-rule="evenodd" d="M17 15h26a5 5 0 0 1 5 5v15a5 5 0 0 1-5 5H17a5 5 0 0 1-5-5V20a5 5 0 0 1 5-5zm.8 3.6a2 2 0 0 0-2 2v13.8a2 2 0 0 0 2 2h24.4a2 2 0 0 0 2-2V20.6a2 2 0 0 0-2-2zM30 23a4.5 4.5 0 1 1 0 9 4.5 4.5 0 1 1 0-9zM24.5 43.5h11a1.8 1.8 0 0 1 0 3.6h-11a1.8 1.8 0 0 1 0-3.6z"/>'),
    settings() { // one white gear on a graphite tile
      return grad('#9a9aa0', '#3a3a3e', `<path d="${gearPath(30, 30, 20, 15.8, 10, 6.2)}" fill="#fff" fill-rule="evenodd"/>`);
    },
  };
  const artFor = id => (ART[id] ? ART[id]() : null);

  /* ---------- small UI glyphs ---------- */
  const SVG = (vb, body, cls = '') => `<svg viewBox="${vb}" aria-hidden="true"${cls ? ` class="${cls}"` : ''}>${body}</svg>`;
  const G = {
    wifi: SVG('0 0 16 12', '<path d="M8 11.4L5.6 8.9a3.4 3.4 0 0 1 4.8 0zM3.8 7.1a6 6 0 0 1 8.4 0l1.2-1.2a7.7 7.7 0 0 0-10.8 0zM1.2 4.5a9.7 9.7 0 0 1 13.6 0L16 3.3a11.4 11.4 0 0 0-16 0z" fill="currentColor"/>'),
    padlock: SVG('0 0 10 13', '<path d="M2.2 5.6V3.9a2.8 2.8 0 0 1 5.6 0v1.7" fill="none" stroke="currentColor" stroke-width="1.2"/><rect x=".5" y="5.6" width="9" height="7" rx="1" fill="currentColor"/>'),
    chevR: SVG('0 0 13 22', '<path d="M2 1.5L11.5 11 2 20.5" fill="none" stroke="currentColor" stroke-width="2"/>'),
    chevL: SVG('0 0 13 22', '<path d="M11 1.5L1.5 11 11 20.5" fill="none" stroke="currentColor" stroke-width="2"/>'),
    list: SVG('0 0 24 24', '<g fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><path d="M9 6.5h11M9 12h11M9 17.5h11"/></g><g fill="currentColor"><circle cx="4.5" cy="6.5" r="1.3"/><circle cx="4.5" cy="12" r="1.3"/><circle cx="4.5" cy="17.5" r="1.3"/></g>'),
    compose: SVG('0 0 24 24', '<g fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"><path d="M13 4.5H4.5v15h15V11"/><path d="M9.5 14.5l.6-2.9 8.6-8.6 2.3 2.3-8.6 8.6z"/></g>'),
    search: SVG('0 0 16 16', '<circle cx="6.6" cy="6.6" r="5" fill="none" stroke="currentColor" stroke-width="1.4"/><path d="M10.3 10.3l4.3 4.3" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/>'),
    grabUp: SVG('0 0 40 10', '<path d="M3 8L20 2.5 37 8" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>'),
    plane: SVG('0 0 24 24', '<path d="M21.5 15.2v-1.8L13.6 8.6V3.4c0-.9-.7-1.6-1.6-1.6s-1.6.7-1.6 1.6v5.2L2.5 13.4v1.8l7.9-2.4v5.1l-2.2 1.6v1.4l3.8-1.1 3.8 1.1V19.5l-2.2-1.6v-5.1z" fill="currentColor"/>'),
    wifiC: SVG('0 0 24 24', '<path d="M12 19.6l-3.3-3.4a4.7 4.7 0 0 1 6.6 0zM6.1 13.6a8.3 8.3 0 0 1 11.8 0l1.6-1.6a10.6 10.6 0 0 0-15 0zM2.5 9.9a13.4 13.4 0 0 1 19 0L23 8.4a15.6 15.6 0 0 0-22 0z" fill="currentColor"/>'),
    bt: SVG('0 0 24 24', '<path d="M7 7.2l10 9.6-5 4.7V2.5l5 4.7-10 9.6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>'),
    moon: SVG('0 0 24 24', '<path d="M14.6 3.3a8.9 8.9 0 1 0 6.1 13.4A9.3 9.3 0 0 1 14.6 3.3z" fill="currentColor"/>'),
    rot: SVG('0 0 24 24', '<path d="M12 3.2a8.8 8.8 0 1 1-8.7 7.4" fill="none" stroke="currentColor" stroke-width="1.7"/><path d="M1.2 8.8l2.3 3.4 3.2-2.6" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/><rect x="8.6" y="11.2" width="6.8" height="5.4" rx=".8" fill="currentColor"/><path d="M10 11.2V9.6a2 2 0 0 1 4 0v1.6" fill="none" stroke="currentColor" stroke-width="1.4"/>'),
    sunS: SVG('0 0 24 24', '<circle cx="12" cy="12" r="3.6" fill="currentColor"/><g stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M12 3.5v2M12 18.5v2M3.5 12h2M18.5 12h2M6 6l1.4 1.4M16.6 16.6L18 18M6 18l1.4-1.4M16.6 7.4L18 6"/></g>'),
    spkLo: SVG('0 0 24 24', '<path d="M4 9.2h3.4L12 5v14l-4.6-4.2H4z" fill="currentColor"/>'),
    spkHi: SVG('0 0 24 24', '<path d="M2.5 9.2h3.4L10.5 5v14l-4.6-4.2H2.5z" fill="currentColor"/><path d="M13.6 9a4 4 0 0 1 0 6M16.2 6.6a7.4 7.4 0 0 1 0 10.8M18.8 4.2a10.8 10.8 0 0 1 0 15.6" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>'),
    prev: SVG('0 0 24 24', '<path d="M12 6v12L3 12zM21 6v12l-9-6z" fill="currentColor"/>'),
    next: SVG('0 0 24 24', '<path d="M12 6v12l9-6zM3 6v12l9-6z" fill="currentColor"/>'),
    play: SVG('0 0 24 24', '<path d="M6.5 4v16L20 12z" fill="currentColor"/>'),
    pause: SVG('0 0 24 24', '<path d="M6 4.5h4v15H6zM14 4.5h4v15h-4z" fill="currentColor"/>'),
    drop: SVG('0 0 24 24', '<g fill="none" stroke="currentColor" stroke-width="1.4"><path d="M7.5 17.5a6.4 6.4 0 1 1 9 0M5 20a9.9 9.9 0 1 1 14 0M10 15a2.8 2.8 0 1 1 4 0"/></g>'),
    play2: SVG('0 0 24 24', '<path d="M3.5 4.5h17v11h-4" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M7.5 15.5h-4v-11" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M12 13l5.5 7h-11z" fill="currentColor"/>'),
    torch: SVG('0 0 24 24', '<path d="M8 2.5h8v3.2l-2 3.3v12.5h-4V9L8 5.7z" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/><path d="M8 5.5h8" stroke="currentColor" stroke-width="1.2"/><circle cx="12" cy="13.5" r="1" fill="currentColor"/>'),
    timer: SVG('0 0 24 24', '<circle cx="12" cy="13" r="8.2" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M12 13V8.2M10 2.5h4M12 2.5v2.3" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>'),
    calc: SVG('0 0 24 24', '<rect x="4.5" y="2.5" width="15" height="19" rx="2" fill="none" stroke="currentColor" stroke-width="1.5"/><rect x="7" y="5" width="10" height="3.5" fill="currentColor"/><g fill="currentColor"><circle cx="8.3" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="15.7" cy="12" r="1"/><circle cx="8.3" cy="15.3" r="1"/><circle cx="12" cy="15.3" r="1"/><circle cx="15.7" cy="15.3" r="1"/><circle cx="8.3" cy="18.6" r="1"/><circle cx="12" cy="18.6" r="1"/><circle cx="15.7" cy="18.6" r="1"/></g>'),
    cam: SVG('0 0 24 24', '<path d="M3 8.3c0-.9.7-1.6 1.6-1.6h3l1.5-2.2h5.8l1.5 2.2h3c.9 0 1.6.7 1.6 1.6v10c0 .9-.7 1.6-1.6 1.6H4.6c-.9 0-1.6-.7-1.6-1.6z" fill="currentColor"/><circle cx="12" cy="13" r="4.2" fill="none" stroke="#fff" stroke-width="1.5"/>', 'i13-camfill'),
    camLine: SVG('0 0 24 24', '<path d="M3 8.3c0-.9.7-1.6 1.6-1.6h3l1.5-2.2h5.8l1.5 2.2h3c.9 0 1.6.7 1.6 1.6v10c0 .9-.7 1.6-1.6 1.6H4.6c-.9 0-1.6-.7-1.6-1.6z" fill="none" stroke="currentColor" stroke-width="1.4"/><circle cx="12" cy="13" r="3.8" fill="none" stroke="currentColor" stroke-width="1.4"/>'),
  };

  /* ---------- helpers ---------- */
  function ordinal(n) { const s = ['th', 'st', 'nd', 'rd'], v = n % 100; return n + (s[(v - 20) % 10] || s[v] || s[0]); }
  function dressIcon(btn) {
    const id = btn.dataset.app, ic = btn.querySelector('.ic');
    if (!ic || ic.dataset.i13 === '1') return;
    const art = artFor(id);
    if (art) { ic.innerHTML = art; ic.classList.add('i13-art'); } else ic.classList.add('i13-glyph');
    ic.dataset.i13 = '1';
  }
  function setRange(inp) {
    const min = +inp.min || 0, max = +inp.max || 100;
    inp.style.setProperty('--v', ((inp.value - min) / (max - min) * 100).toFixed(1) + '%');
  }

  /* ---------- app switcher pictures: the last real screen of every app ---------- */
  const SNAPS = window.__i13_snaps = window.__i13_snaps || {};
  function snapOf(v) {
    const c = v.cloneNode(true);
    c.classList.remove('opening', 'closing');
    c.querySelectorAll('[id]').forEach(x => x.removeAttribute('id'));
    const src = v.querySelectorAll('canvas');
    c.querySelectorAll('canvas').forEach((x, i) => {
      let url = null;
      try { const o = src[i]; if (o && o.width && o.width * o.height < 1.5e6 && o.getContext('2d')) url = o.toDataURL('image/png'); } catch { /* tainted or GL canvas */ }
      const el = url ? document.createElement('img') : document.createElement('div');
      if (url) { el.src = url; el.alt = ''; el.className = 'i13-cimg'; } else el.className = 'i13-blank';
      x.replaceWith(el);
    });
    const ta = v.querySelectorAll('textarea'); c.querySelectorAll('textarea').forEach((x, i) => { x.textContent = ta[i] ? ta[i].value : ''; });
    return c;
  }

  /* ---------- dressing the shared apps the 2013 way ---------- */
  const TAB = {
    world: SVG('0 0 24 24', '<g fill="none" stroke="currentColor" stroke-width="1.3"><circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3 12h18M4.5 7.5h15M4.5 16.5h15"/></g>'),
    alarm: SVG('0 0 24 24', '<g fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"><circle cx="12" cy="13" r="7.5"/><path d="M12 9v4.4l2.8 1.8M3.5 6.5l3.2-2.8M20.5 6.5l-3.2-2.8M7 19.5l-1.5 2M17 19.5l1.5 2"/></g>'),
    stop: SVG('0 0 24 24', '<g fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"><circle cx="12" cy="13.5" r="8"/><path d="M12 13.5V9M10 2.5h4M12 2.5v3"/></g>'),
    timer: SVG('0 0 24 24', '<g fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"><circle cx="12" cy="12" r="8.5"/><path d="M12 3.5V6M12 12l4-4"/></g>'),
  };
  const two = n => String(n).padStart(2, '0');
  function miniClock(d, night) {
    const m = d.getMinutes(), hr = d.getHours() % 12 + m / 60, f = night ? '#000' : '#fff', k = night ? '#fff' : '#000';
    let t = ''; for (let i = 0; i < 12; i++) t += `<path d="M30 6v${i % 3 ? 2.5 : 4}" transform="rotate(${i * 30} 30 30)"/>`;
    return `<svg viewBox="0 0 60 60" aria-hidden="true"><circle cx="30" cy="30" r="28" fill="${f}" stroke="#c8c7cc" stroke-width="1"/><g stroke="${k}" stroke-width="1.2">${t}</g><path d="M30 30V16" stroke="${k}" stroke-width="2.4" stroke-linecap="round" transform="rotate(${hr * 30} 30 30)"/><path d="M30 30V9" stroke="${k}" stroke-width="1.6" stroke-linecap="round" transform="rotate(${m * 6} 30 30)"/><circle cx="30" cy="30" r="1.8" fill="#ff9500"/></svg>`;
  }
  function dressClock(api, view, body) {
    const { h, $$ } = api;
    const root = body.firstElementChild; if (!root || root.dataset.i13) return;
    root.dataset.i13 = '1';
    const [big, day, head, sw, row] = root.children; if (!row) return;
    [root, big, day, head, sw, row].forEach(x => x.removeAttribute('style'));
    root.className = 'i13-clock';
    [big, day, head].forEach(x => { x.hidden = true; });
    sw.className = 'i13-bigtime';
    row.className = 'i13-rbtns';
    const [startB, resetB] = row.children;
    startB.className = 'i13-rbtn i13-go'; resetB.className = 'i13-rbtn';
    startB.addEventListener('click', () => startB.classList.toggle('stop', startB.textContent === 'Stop'));
    const title = view.querySelector('.ab-title');
    const zone = (() => { try { return Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch { return ''; } })();
    const city = (zone.split('/').pop() || 'Local time').replace(/_/g, ' ');
    const wc = h('div', { class: 'i13-wrow' }, h('span', { class: 'i13-wface' }), h('span', { class: 'i13-wname' }, h('b', {}, city), h('small', {}, 'Today')), h('span', { class: 'i13-wtime' }));
    const world = h('div', { class: 'i13-cpane' }, h('div', { class: 'i13-wlist' }, wc));
    const alarm = h('div', { class: 'i13-cpane i13-cempty' }, h('p', {}, 'No Alarms'));
    const stopw = h('div', { class: 'i13-cpane i13-swpane' }, sw, row, h('div', { class: 'i13-laps' }));
    let mins = 15, left = 0, end = 0, iv = null;
    const tshow = h('button', { class: 'i13-bigtime i13-tshow', type: 'button', title: 'Change the length' });
    const tgo = h('button', { class: 'i13-rbtn i13-go', type: 'button' }, 'Start');
    const tcancel = h('button', { class: 'i13-rbtn', type: 'button' }, 'Cancel');
    const fmt = s => `${two((s / 60) | 0)}:${two(Math.ceil(s) % 60 === 60 ? 0 : (Math.ceil(s) % 60))}`;
    const tdraw = () => { tshow.textContent = iv || left ? fmt(left) : `${two(mins)}:00`; tgo.textContent = iv ? 'Pause' : left ? 'Resume' : 'Start'; tgo.classList.toggle('stop', !!iv); };
    const tstop = () => { clearInterval(iv); iv = null; };
    tshow.onclick = () => { if (iv || left) return; const L = [1, 5, 10, 15, 30, 60]; mins = L[(L.indexOf(mins) + 1) % L.length]; tdraw(); };
    tgo.onclick = () => {
      if (iv) { tstop(); left = Math.max(0, (end - Date.now()) / 1000); tdraw(); return; }
      end = Date.now() + (left || mins * 60) * 1000;
      iv = setInterval(() => {
        if (!root.isConnected) { tstop(); return; }
        left = Math.max(0, (end - Date.now()) / 1000);
        if (left <= 0) { tstop(); left = 0; api.toast('Timer done'); }
        tdraw();
      }, 250);
      tdraw();
    };
    tcancel.onclick = () => { tstop(); left = 0; tdraw(); };
    tdraw();
    const timer = h('div', { class: 'i13-cpane i13-swpane' }, tshow, h('div', { class: 'i13-rbtns' }, tcancel, tgo));
    const panes = { world, alarm, stop: stopw, timer };
    const names = { world: 'World Clock', alarm: 'Alarm', stop: 'Stopwatch', timer: 'Timer' };
    const bar = h('nav', { class: 'i13-tabbar', role: 'tablist' });
    const show = k => {
      Object.entries(panes).forEach(([n, p]) => { p.hidden = n !== k; });
      $$('button', bar).forEach(b => { const on = b.dataset.k === k; b.classList.toggle('on', on); b.setAttribute('aria-selected', on); });
      if (title) title.textContent = names[k];
      api.store.set('i13.clockTab', k);
    };
    Object.keys(panes).forEach(k => bar.append(h('button', { type: 'button', role: 'tab', 'data-k': k, html: TAB[k], onclick: () => show(k) }, h('span', {}, names[k]))));
    root.append(world, alarm, stopw, timer, bar);
    const wtick = () => {
      if (!root.isConnected) return;
      const d = new Date();
      wc.querySelector('.i13-wface').innerHTML = miniClock(d, d.getHours() < 6 || d.getHours() >= 18);
      wc.querySelector('.i13-wtime').textContent = d.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' });
      setTimeout(wtick, 1000 - d.getMilliseconds() + 5);
    };
    wtick();
    show(api.store.get('i13.clockTab', 'stop'));
  }
  function dressApp(id, view, body) {
    const api = window.ErrorOS; if (!api || !view) return;
    const { h, $ } = api;
    const bar = $('.p-appbar', view);
    if (id === 'messages' || id === 'mail') {
      const orig = $('.ap-new', body);
      if (orig && bar && !$('.i13-abtn', bar)) {
        const b = h('button', { class: 'i13-abtn', type: 'button', 'aria-label': orig.getAttribute('aria-label') || 'New', html: G.compose, onclick: () => orig.click() });
        if (id === 'messages') bar.append(b);
        else {
          const side = $('.ap-side', body);
          if (side) side.append(h('div', { class: 'i13-mtool' }, h('span', {}, 'Updated Just Now'), b));
        }
      }
    }
    if (id === 'notepad') { const ta = $('.notepad textarea', body); if (ta && !ta.placeholder) ta.placeholder = 'Start typing a note'; }
    if (id === 'maps') { const a = $('.mp-open', body); if (a) a.textContent = 'Open map site'; }
    if (id === 'clock') dressClock(api, view, body);
    if (id === 'browser') {
      const fr = $('.browser iframe', body);
      if (fr) {
        const F = `font:300 16px/1.5 'Helvetica Neue',HelveticaNeue,Inter,'Segoe UI',Roboto,sans-serif`;
        const fix = () => {
          const sd = fr.getAttribute('srcdoc');
          if (!sd || !/Wikipedia|>OpenStreetMap<|Internet Archive|system-ui/.test(sd)) return;
          fr.setAttribute('srcdoc', sd.replace('A random Wikipedia article', 'A random encyclopedia article').replace('>OpenStreetMap<', '>A free world map<')
            .replace('Old games at the Internet Archive', 'Old games at a public archive').replace(/font:15px\/1\.5 system-ui,sans-serif/, F));
        };
        fix();
        new MutationObserver(fix).observe(fr, { attributes: true, attributeFilter: ['srcdoc'] });
      }
    }
    if (id === 'weather') {
      const sel = $('.we-city', body), wbar = $('.we-bar', body);
      if (sel && wbar && !$('.i13-wlistbtn', wbar)) {
        const holder = h('span', { class: 'i13-wlistbtn', title: 'Cities', html: G.list });
        sel.before(holder); holder.append(sel);
      }
      const out = $('.we-body', body);
      const save = () => {
        const now = out && $('.we-now', out); if (!now) return;
        const hl = ($('.we-hl', now) || {}).textContent || '', m = hl.match(/H:\s*(\S+)\s+L:\s*(\S+)/);
        api.store.set('i13.wx', { place: ($('h2', now) || {}).textContent, temp: ($('.we-temp', now) || {}).textContent, cond: ($('.we-cond', now) || {}).textContent, hi: m && m[1], lo: m && m[2] });
      };
      if (out) { save(); new MutationObserver(save).observe(out, { childList: true }); }
    }
  }

  /* ---------- the hook ---------- */
  function phone(api) {
    const { h, $, $$, Phone, NOTIFS, APPS, ICON } = api;
    const stage = stageOf(); if (!stage) return;
    const screen = $('.screen', stage); if (!screen) return;

    /* status bar: dots, carrier, wifi on the left; time (or a padlock) in the middle; percent + battery on the right */
    const status = $('.p-status', screen);
    const carrier = $('.p-carrier', status);
    const oldSig = carrier.querySelector('svg'); if (oldSig) oldSig.remove();
    carrier.prepend(h('span', { class: 'i13-dots', 'aria-label': 'Signal: 4 of 5 bars', html: '<i></i><i></i><i></i><i></i><i class="off"></i>' }));
    const wifi = $('.p-wifi', status); wifi.innerHTML = G.wifi; $('.p-left', status).append(wifi);
    const time = $('.p-time', status);
    time.after(h('span', { class: 'i13-padlock', 'aria-label': 'Locked', html: G.padlock }));
    const ampm = () => { time.dataset.ampm = new Date().getHours() < 12 ? 'AM' : 'PM'; };
    ampm();

    /* home: artwork on every icon */
    $$('.p-app-ic', screen).forEach(dressIcon);

    /* lock screen */
    const lock = $('.p-lock', screen);
    lock.prepend(h('span', { class: 'i13-grab-top', 'aria-hidden': 'true' }));
    const hint = $('.p-lock-hint', lock);
    if (hint) {
      const sv = hint.querySelector('svg'); if (sv) sv.remove();
      hint.prepend(h('span', { class: 'i13-chev', html: G.chevR }));
      hint.setAttribute('aria-label', 'Slide to unlock');
    }
    const lr = $('.la-right', lock); if (lr) lr.innerHTML = G.cam;
    $('.p-lock-bottom', lock).append(h('button', { class: 'i13-grab-bottom', type: 'button', 'aria-label': 'Control Centre', html: G.grabUp, onclick: e => { e.stopPropagation(); Phone.toggleCC(true); } }));

    /* notification centre: Today | All | Missed */
    const nc = $('.p-nc', screen);
    const d = new Date();
    const wd = d.toLocaleDateString(undefined, { weekday: 'long' }), mo = d.toLocaleDateString(undefined, { month: 'long' });
    const seg = h('div', { class: 'i13-seg', role: 'tablist' });
    const panes = {};
    const showTab = k => { $$('button', seg).forEach(b => { const on = b.dataset.k === k; b.classList.toggle('on', on); b.setAttribute('aria-selected', on); }); Object.entries(panes).forEach(([n, p]) => { p.hidden = n !== k; }); };
    [['today', 'Today'], ['all', 'All'], ['missed', 'Missed']].forEach(([k, l]) => seg.append(h('button', { type: 'button', role: 'tab', 'data-k': k, onclick: () => showTab(k) }, l)));
    /* the weather sentence reads what the Weather app last showed, so the two never disagree */
    const wxSum = h('p', { class: 'i13-sum i13-wxsum' });
    const wxText = () => {
      const w = api.store.get('i13.wx', null);
      if (!w || !w.temp) return 'Open Weather to see today’s forecast here.';
      return `It’s currently ${String(w.cond || '').toLowerCase()} and ${w.temp} in ${w.place}.` + (w.hi && w.lo ? ` Today’s high will be ${w.hi} and the low tonight ${w.lo}.` : '');
    };
    wxSum.textContent = wxText();
    const hours = h('div', { class: 'i13-hours' }, [d.getHours() + 1, d.getHours() + 2, d.getHours() + 3].map(x => {
      const hh = x % 24, lbl = `${hh % 12 || 12} ${hh < 12 ? 'AM' : 'PM'}`;
      return h('div', { class: 'i13-hour' }, h('span', {}, lbl), h('i'));
    }));
    panes.today = h('div', { class: 'i13-pane i13-today' },
      h('h2', { class: 'i13-bigdate' }, wd + ',', h('br'), `${mo} ${ordinal(d.getDate())}`),
      wxSum,
      h('p', { class: 'i13-sum' }, 'You have no events scheduled for today.'),
      h('h3', { class: 'i13-sec' }, 'Calendar'), hours,
      h('h3', { class: 'i13-sec' }, 'Tomorrow'),
      h('p', { class: 'i13-sum' }, 'You have no events scheduled for tomorrow.'));
    const groups = {};
    NOTIFS.forEach(n => { (groups[n.app] = groups[n.app] || []).push(n); });
    panes.all = h('div', { class: 'i13-pane i13-all' }, Object.entries(groups).map(([app, list]) => h('section', { class: 'i13-ngroup' },
      h('header', {}, h('span', { class: 'i13-nic', html: artFor(app) || ICON[app] }), h('b', {}, APPS[app].name), h('button', { type: 'button', class: 'i13-nx', 'aria-label': 'Clear ' + APPS[app].name, onclick: e => { e.currentTarget.closest('section').remove(); } })),
      list.map(n => h('button', { type: 'button', class: 'i13-nrow', onclick: () => Phone.open(n.app) }, h('span', { class: 'i13-nt' }, h('b', {}, n.title), h('small', {}, 'now')), h('span', { class: 'i13-nb' }, n.text))))));
    panes.missed = h('div', { class: 'i13-pane i13-missed' }, h('p', {}, 'No Missed Notifications'));
    const ncWrap = h('div', { class: 'i13-ncbody' }, panes.today, panes.all, panes.missed);
    nc.prepend(seg, ncWrap);
    nc.append(h('button', { class: 'i13-ncgrab', type: 'button', 'aria-label': 'Close Notification Centre', onclick: () => Phone.toggleShade(false) }));
    showTab('today');

    /* control centre: rebuilt the 2013 way out of the existing working controls */
    const cc = $('.p-cc', screen), grid = $('.cc-grid', cc);
    const pick = k => $(`[data-k="${k}"]`, grid);
    const toggles = [['plane', G.plane], ['wifi', G.wifiC], ['bt', G.bt], ['moon', G.moon], ['rotlock', G.rot]].map(([k, ic]) => {
      const b = pick(k); if (!b) return null;
      b.className = 'i13-tog' + (b.classList.contains('on') ? ' on' : '');
      const t = $('.t-ic', b); if (t) t.innerHTML = ic;
      return b;
    }).filter(Boolean);
    // the old tile code toggles .on on the clicked button; our class swap keeps that working
    const bright = $('.cc-bright input', grid), vol = $('.cc-vol input', grid);
    [bright, vol].forEach(i => { if (!i) return; i.removeAttribute('class'); setRange(i); i.addEventListener('input', () => setRange(i)); });
    const song = $('.cc-song', grid), ctrls = $('.cc-ctrls', grid);
    if (ctrls) {
      const bs = $$('button', ctrls);
      if (bs[0]) bs[0].innerHTML = G.prev;
      if (bs[2]) bs[2].innerHTML = G.next;
      if (bs[1]) {
        bs[1].innerHTML = G.play;
        bs[1].addEventListener('click', () => { setTimeout(() => { const playing = song && song.textContent !== 'Not Playing'; bs[1].innerHTML = playing ? G.pause : G.play; cc.classList.toggle('i13-playing', playing); }, 0); });
      }
    }
    const dropLbl = h('span', {}, 'DeskDrop');
    const dropBtn = h('button', { type: 'button', class: 'i13-pillbtn', html: G.drop, onclick: e => {
      const r = e.currentTarget.getBoundingClientRect();
      const set = v => { dropLbl.textContent = v === 'Off' ? 'DeskDrop' : 'DeskDrop: ' + v; dropBtn.classList.toggle('on', v !== 'Off'); };
      api.Menu.open([{ label: 'Off', act: () => set('Off') }, { label: 'Contacts Only', act: () => set('Contacts Only') }, { label: 'Everyone', act: () => set('Everyone') }], r.left, r.top - 130, { cls: 'phone-menu i13-sheet' });
    } }, dropLbl);
    const mirror = pick('share');
    const playBtn = h('button', { type: 'button', class: 'i13-pillbtn', html: G.play2, onclick: () => { playBtn.classList.toggle('on'); if (mirror) mirror.click(); } }, h('span', {}, 'DeskPlay'));
    const torch = pick('torch');
    if (torch) { torch.className = 'i13-sc' + (torch.classList.contains('on') ? ' on' : ''); $('.t-ic', torch).innerHTML = G.torch; }
    const sc = $$('.cc-sq', grid).filter(b => !b.dataset.k);
    const scIcons = { Timer: G.timer, Calculator: G.calc, Camera: G.camLine };
    sc.forEach(b => { b.className = 'i13-sc'; const t = $('.t-ic', b); if (t) t.innerHTML = scIcons[b.getAttribute('aria-label')] || t.innerHTML; });
    const sl = (cls, lo, hi, inp) => h('div', { class: 'i13-slider ' + cls }, h('span', { class: 'i13-lo', html: lo }), inp, h('span', { class: 'i13-hi', html: hi }));
    const panel = h('div', { class: 'i13-ccp' },
      h('span', { class: 'i13-ccgrab', 'aria-hidden': 'true', html: G.grabUp }),
      h('div', { class: 'i13-row i13-toggles' }, toggles),
      h('div', { class: 'i13-row' }, bright ? sl('i13-bright', G.sunS, G.sunS, bright) : null),
      h('div', { class: 'i13-row i13-music' },
        h('div', { class: 'i13-scrub' }, h('small', {}, '0:00'), h('i'), h('small', {}, '-0:00')),
        song, ctrls,
        vol ? sl('i13-vol', G.spkLo, G.spkHi, vol) : null),
      h('div', { class: 'i13-row i13-pills' }, dropBtn, playBtn),
      h('div', { class: 'i13-row i13-shortcuts' }, torch, ...sc));
    grid.replaceChildren(panel);
    grid.classList.add('i13-ccgrid');

    /* ---------- home extras: a Utilities folder, Spotlight and jiggle mode ---------- */
    const lock0 = lock, home = $('.screen > .p-home', stage), firstGrid = $('.p-grid', home);
    // Music lives in the dock only, as on the real phone. Terminal and About move into a Utilities folder next to Settings.
    const dupMusic = $('.p-grid .p-app-ic[data-app="music"]', home); if (dupMusic) dupMusic.remove();
    const inFolder = ['terminal', 'about'].map(id => $(`.p-grid .p-app-ic[data-app="${id}"]`, home)).filter(Boolean);
    let folderView = null;
    const openFolder = () => {
      if (!folderView) return;
      folderView.hidden = false; home.classList.add('i13-under');
      requestAnimationFrame(() => requestAnimationFrame(() => folderView.classList.add('open')));
    };
    const closeFolder = () => {
      if (!folderView || folderView.hidden) return false;
      folderView.classList.remove('open'); home.classList.remove('i13-under');
      setTimeout(() => { if (!folderView.classList.contains('open')) folderView.hidden = true; }, 320);
      return true;
    };
    if (inFolder.length && firstGrid) {
      const mini = h('span', { class: 'ic i13-fold-ic', 'aria-hidden': 'true' }, inFolder.map(b => h('i', { html: artFor(b.dataset.app) || '' })));
      const tile = h('button', { class: 'p-app-ic i13-folder', type: 'button', 'aria-label': 'Utilities folder', 'aria-haspopup': 'dialog', onclick: openFolder }, mini, h('span', { class: 'lbl' }, 'Utilities'));
      const settingsIc = $('.p-grid .p-app-ic[data-app="settings"]', home);
      if (settingsIc) settingsIc.before(tile); else firstGrid.append(tile);
      const panel = h('div', { class: 'i13-fpanel' }, inFolder);
      folderView = h('div', { class: 'i13-fview', role: 'dialog', 'aria-label': 'Utilities', hidden: true }, h('h2', { class: 'i13-ftitle' }, 'Utilities'), panel);
      folderView.addEventListener('click', e => { if (!e.target.closest('.i13-fpanel')) closeFolder(); });
      panel.addEventListener('click', e => { if (e.target.closest('.p-app-ic')) closeFolder(); });
      screen.insertBefore(folderView, lock0);
    }

    const spot = h('div', { class: 'i13-spot', role: 'dialog', 'aria-label': 'Search', hidden: true });
    const q = h('input', { class: 'i13-q', type: 'search', placeholder: 'Search', 'aria-label': 'Search', autocomplete: 'off', spellcheck: 'false', enterkeyhint: 'go' });
    const results = h('div', { class: 'i13-res' });
    const spotOpen = () => !spot.hidden;
    const closeSpot = () => {
      if (spot.hidden) return false;
      spot.classList.remove('open'); home.classList.remove('i13-spotting'); q.blur();
      setTimeout(() => { if (!spot.classList.contains('open')) spot.hidden = true; }, 300);
      return true;
    };
    const fillSpot = () => {
      const t = q.value.trim().toLowerCase();
      const ids = t ? Object.keys(APPS).filter(id => !['computer', 'trash'].includes(id) && APPS[id].name.toLowerCase().includes(t)) : [];
      results.replaceChildren();
      if (ids.length) results.append(h('h3', { class: 'i13-rhead' }, 'Applications'), ...ids.map(id => h('button', { type: 'button', class: 'i13-rrow', onclick: () => { closeSpot(); Phone.open(id); } },
        h('span', { class: 'i13-ric i13-rsm', html: artFor(id) || ICON[id] }), h('span', {}, APPS[id].name))));
      else if (t) results.append(h('p', { class: 'i13-none' }, 'No Results'));
    };
    q.addEventListener('input', fillSpot);
    q.addEventListener('keydown', e => { if (e.key === 'Enter') { const b = $('.i13-rrow', results); if (b) b.click(); } else if (e.key === 'Escape') { e.stopPropagation(); closeSpot(); } });
    spot.append(h('div', { class: 'i13-sbar' }, h('label', { class: 'i13-sfield', html: G.search }, q), h('button', { type: 'button', class: 'i13-cancel', onclick: closeSpot }, 'Cancel')), results);
    spot.addEventListener('click', e => { if (e.target === spot) closeSpot(); });
    screen.insertBefore(spot, lock0);
    const openSpot = () => {
      closeFolder(); q.value = ''; fillSpot(); spot.hidden = false; home.classList.add('i13-spotting');
      requestAnimationFrame(() => requestAnimationFrame(() => spot.classList.add('open')));
      setTimeout(() => q.focus({ preventScroll: true }), 60);
    };

    /* jiggle mode: a long press on an icon. Only the extra apps get the delete badge, as built-in apps could not be deleted. */
    const EXTRA = ['terminal', 'mines', 'paint', 'files', 'about'];
    $$('.p-app-ic', home).forEach(b => {
      if (!EXTRA.includes(b.dataset.app) || $('.i13-x', b)) return;
      b.append(h('span', { class: 'i13-x', role: 'button', 'aria-label': 'Delete ' + (APPS[b.dataset.app] || {}).name, onclick: e => {
        e.stopPropagation();
        if (!home.classList.contains('i13-jiggle')) return;
        b.classList.add('i13-gone'); setTimeout(() => b.remove(), 260);
      } }));
    });
    const jiggleOff = () => { if (!home.classList.contains('i13-jiggle')) return false; home.classList.remove('i13-jiggle'); return true; };
    home.addEventListener('contextmenu', e => { if (e.target.closest('.p-app-ic')) { e.preventDefault(); home.classList.add('i13-jiggle'); } });

    const closeOverlays = () => jiggleOff() || closeSpot() || closeFolder();
    const nudgeLock = () => { const t = $('.p-lock-hint', lock0); if (!t) return; t.classList.remove('i13-nudge'); void t.offsetWidth; t.classList.add('i13-nudge'); };
    const homeOnce = () => {
      if (!lock0.classList.contains('gone')) { nudgeLock(); return; } // on the lock screen the button only wakes the phone
      if (closeOverlays()) return;
      if ($('.p-recents', screen)) Phone.toggleRecents(); else Phone.home();
    };
    const homeTwice = () => {
      if (!lock0.classList.contains('gone')) { nudgeLock(); return; }
      closeOverlays(); Phone.toggleRecents();
    };
    /* the home button waits a moment for a second press, as the real one did: one press = home, two = app switcher */
    const device = $('.device', stage), hb = $('.homebtn', stage);
    if (device && hb && !device.dataset.i13) {
      device.dataset.i13 = '1';
      let t = null;
      const press = e => {
        if (!e.target.closest || e.target.closest('.homebtn') !== hb) return;
        e.stopPropagation();
        if (e.type !== 'click') return;
        if (t) { clearTimeout(t); t = null; homeTwice(); return; }
        t = setTimeout(() => { t = null; homeOnce(); }, 320);
      };
      device.addEventListener('click', press, true);
      device.addEventListener('dblclick', press, true);
    }

    /* phone-sized screens: the bezel is gone, so a slim translucent bar carries the home button */
    const nav = $('.p-nav', screen);
    if (nav && !$('.i13-navhome', nav)) {
      let last = 0;
      nav.append(h('button', { class: 'i13-navhome', type: 'button', 'aria-label': 'Home button (press twice for the app switcher)', onclick: () => {
        const now = Date.now();
        if (now - last < 350) { last = 0; clearTimeout(nav._t); homeTwice(); } else { last = now; clearTimeout(nav._t); nav._t = setTimeout(homeOnce, 320); }
      } }));
    }

    /* ---------- one pointer controller: the lock follows the finger, Notification Centre and Control Centre track the drag,
       a pull down on the home screen opens Spotlight, a long press starts jiggle mode ---------- */
    let eat = false;
    screen.addEventListener('click', e => {
      if (eat) { eat = false; e.stopPropagation(); e.preventDefault(); return; }
      if (home.classList.contains('i13-jiggle') && e.target.closest('.p-home .p-app-ic') && !e.target.closest('.i13-x')) { e.stopPropagation(); e.preventDefault(); }
    }, true);
    const eatClick = () => { eat = true; setTimeout(() => { eat = false; }, 80); };
    const ccGrid = grid;
    screen.addEventListener('pointerdown', e => {
      if (!stageOf() || e.button > 0) return;
      if (nc.classList.contains('open') || cc.classList.contains('open') || $('.p-recents', screen) || spotOpen() || (folderView && !folderView.hidden)) return;
      const s = screen.getBoundingClientRect(), pt = s.width / 320, y = e.clientY - s.top;
      const lockOn = !lock0.classList.contains('gone'), app = $('.p-appview', screen);
      const bottom = cc.getBoundingClientRect().bottom; // above the chin on phone-sized screens
      let mode = null;
      if (y < 24 * pt) mode = 'nc';
      else if (e.clientY > bottom - 30 * pt && e.clientY <= bottom && !(app && e.target.closest('input, textarea'))) mode = 'cc';
      else if (lockOn && e.target.closest('.p-lock') && !e.target.closest('.la-right')) mode = 'lock';
      else if (!lockOn && !app && e.target.closest('.p-home') && !e.target.closest('.i13-x')) mode = 'home';
      if (!mode) return;
      if (mode !== 'home') e.stopPropagation(); // these drags replace the shared ones
      const id = e.pointerId, x0 = e.clientX, y0 = e.clientY, W = s.width;
      let moved = false, live = false, lp = null, done = false, spotted = false;
      if (mode === 'home' && e.target.closest('.p-app-ic') && !home.classList.contains('i13-jiggle')) lp = setTimeout(() => { lp = 'fired'; home.classList.add('i13-jiggle'); }, 600);
      const begin = () => {
        live = true;
        try { screen.setPointerCapture(id); } catch { /* the pointer may already be gone */ }
        if (mode === 'lock') { lock0.style.transition = 'none'; stage.classList.add('i13-unlocking'); }
        if (mode === 'nc') { nc.style.transition = 'none'; nc.style.visibility = 'visible'; }
        if (mode === 'cc') { cc.style.transition = 'none'; cc.style.visibility = 'visible'; ccGrid.style.transition = 'none'; }
      };
      const finish = () => {
        done = true;
        screen.removeEventListener('pointermove', mv); screen.removeEventListener('pointerup', up); screen.removeEventListener('pointercancel', up);
        try { if (screen.hasPointerCapture(id)) screen.releasePointerCapture(id); } catch { /* fine */ }
        if (lp && lp !== 'fired') clearTimeout(lp);
      };
      const mv = ev => {
        if (ev.pointerId !== id || done) return;
        const dx = ev.clientX - x0, dy = ev.clientY - y0;
        if (!moved && Math.hypot(dx, dy) > 8) { moved = true; if (lp && lp !== 'fired') { clearTimeout(lp); lp = null; } }
        if (!moved) return;
        if (mode === 'lock') {
          if (!live) begin();
          const x = Math.max(0, dx);
          lock0.style.transform = `translateX(${x}px)`; stage.style.setProperty('--unl', Math.min(1, x / W).toFixed(3));
        } else if (mode === 'nc') {
          if (!live) begin();
          nc.style.transform = `translateY(${Math.min(0, Math.max(0, dy) - nc.offsetHeight)}px)`;
        } else if (mode === 'cc') {
          if (!live) begin();
          ccGrid.style.transform = `translateY(${Math.max(0, ccGrid.offsetHeight + Math.min(0, dy))}px)`;
        } else if (mode === 'home' && !spotted && lp !== 'fired' && !home.classList.contains('i13-jiggle') && dy > 40 && dy > Math.abs(dx) * 1.4) {
          spotted = true; openSpot();
        }
      };
      const up = ev => {
        if (ev.pointerId !== id || done) return;
        finish();
        const dx = ev.clientX - x0, dy = ev.clientY - y0;
        if (lp === 'fired' || moved) eatClick();
        if (mode === 'lock') {
          stage.classList.remove('i13-unlocking');
          if (!live) return;
          if (dx > W * .35) { Phone.unlock(); lock0.style.transition = ''; lock0.style.transform = ''; stage.style.removeProperty('--unl'); return; }
          lock0.style.transition = 'transform .45s cubic-bezier(.3,1.3,.5,1)'; lock0.style.transform = ''; stage.style.removeProperty('--unl');
          setTimeout(() => { lock0.style.transition = ''; }, 460);
        } else if (mode === 'nc') {
          nc.style.transition = ''; nc.style.transform = ''; nc.style.visibility = '';
          if (!moved || dy > 30) Phone.toggleShade(true);
        } else if (mode === 'cc') {
          cc.style.transition = ''; cc.style.visibility = ''; ccGrid.style.transition = ''; ccGrid.style.transform = '';
          if (live && dy < -30) Phone.toggleCC(true);
        }
      };
      screen.addEventListener('pointermove', mv); screen.addEventListener('pointerup', up); screen.addEventListener('pointercancel', up);
    }, true);

    /* app switcher: a Home card first, live snapshots, icons below each card */
    const mo2 = new MutationObserver(muts => {
      if (!stageOf()) { mo2.disconnect(); return; }
      muts.forEach(m => {
        m.addedNodes.forEach(n => { if (n.nodeType === 1 && n.classList.contains('p-recents')) { closeOverlays(); dressRecents(n); } });
        // keep a picture of every app as it closes, so the switcher shows its real last screen
        m.removedNodes.forEach(n => { if (n.nodeType === 1 && n.classList.contains('p-appview') && n.dataset.app) SNAPS[n.dataset.app] = snapOf(n); });
      });
    });
    mo2.observe(screen, { childList: true });
    function shotBox(holder) { const box = h('div', { class: 'i13-shot', inert: '' }); holder.append(box); return box; }
    function addClone(box, src, cls) {
      const W = screen.clientWidth, H = screen.clientHeight;
      const clone = src.cloneNode(true);
      clone.classList.remove('opening', 'closing', 'blur');
      if (cls) clone.classList.add(cls);
      clone.querySelectorAll('[id]').forEach(x => x.removeAttribute('id'));
      clone.querySelectorAll('iframe, canvas, video').forEach(x => x.replaceWith(h('div', { class: 'i13-blank' })));
      clone.style.cssText = `position:absolute;left:0;top:0;right:auto;bottom:auto;width:${W}px;height:${H}px;`;
      box.append(clone);
      return clone;
    }
    function scaleShots(rec) {
      const W = screen.clientWidth;
      $$('.i13-shot', rec).forEach(b => { const w = b.clientWidth; b.style.setProperty('--k', (w / W).toFixed(4)); });
    }
    function dressRecents(rec) {
      const empty = $('.empty', rec); if (empty) empty.remove();
      const live = $('.p-appview', screen);
      $$('.rcard', rec).forEach(card => {
        const hd = $('header', card), snap = $('.snap', card);
        const id = Object.keys(APPS).find(k => hd && hd.textContent === APPS[k].name);
        if (hd && id) hd.innerHTML = `<span class="i13-ric">${artFor(id) || `<span class="i13-gl" style="--c:${APPS[id].c}">${api.GLYPH[id] || ICON[id]}</span>`}</span>`;
        if (snap) {
          snap.className = 'i13-snap';
          snap.innerHTML = '';
          const box = shotBox(snap);
          if (live && id && live.dataset.app === id) addClone(box, live);
          else if (id && SNAPS[id]) addClone(box, SNAPS[id]);
          else box.append(h('div', { class: 'i13-mock', 'data-app': id || '' }, h('div', { class: 'i13-mbar' }, h('b', {}, id ? APPS[id].name : '')), h('div', { class: 'i13-mlines' }, h('i'), h('i'), h('i'), h('i'), h('i'), h('i'))));
          addClone(box, status, 'i13-darkst');
        }
      });
      const homeSnap = h('div', { class: 'i13-snap' });
      const homeCard = h('button', { class: 'rcard i13-homecard', type: 'button', 'aria-label': 'Home screen', onclick: () => Phone.home() },
        homeSnap, h('header', {}, h('span', { class: 'i13-ric i13-noic' })));
      rec.prepend(homeCard);
      const hb = shotBox(homeSnap);
      addClone(hb, $('.p-wall', screen));
      const hm = addClone(hb, $('.screen > .p-home', stage)); hm.classList.add('in');
      addClone(hb, status, 'i13-lightst');
      requestAnimationFrame(() => {
        scaleShots(rec);
        const cards = $$('.rcard', rec), target = cards[1] || cards[0];
        if (target) rec.scrollLeft = target.offsetLeft - (rec.clientWidth - target.offsetWidth) / 2;
      });
    }

    /* live calendar and clock icons, AM/PM, all only while this era is on screen */
    clearInterval(window.__i13_tick);
    window.__i13_tick = setInterval(() => {
      const st = stageOf(); if (!st) { clearInterval(window.__i13_tick); return; }
      ampm();
      const t = wxText(); if (wxSum.textContent !== t) wxSum.textContent = t;
      $$('.p-app-ic[data-app="clock"] .ic', st).forEach(ic => { ic.innerHTML = ART.clock(); });
    }, 1000);
    $$('.p-app-ic[data-app="calendar"] .ic', screen).forEach(ic => { ic.innerHTML = ART.calendar(); });

    /* opened apps: icon dress for anything rendered later (e.g. app lists), plus the iOS-style back chevron */
    if (!window.__era_i2013) {
      window.__era_i2013 = true;
      document.addEventListener('deskera:phone-app', e => {
        if (!stageOf() || !e.detail || !e.detail.el) return;
        const chev = e.detail.el.querySelector('.ios-back .chev');
        if (chev) chev.innerHTML = G.chevL;
        e.detail.el.querySelectorAll('.p-app-ic').forEach(dressIcon);
        try { dressApp(e.detail.app, e.detail.el, e.detail.body); } catch (err) { /* a dressing problem must never break the app */ }
        const st = stageOf(), home = st && st.querySelector('.screen > .p-home');
        const ox = e.detail.el.style.getPropertyValue('--ox'), oy = e.detail.el.style.getPropertyValue('--oy');
        if (home) home.style.transformOrigin = ox && oy ? `${ox} ${oy}` : '';
      });
      document.addEventListener('keydown', e => {
        const st = stageOf(); if (!st || e.key !== 'Escape') return;
        const sp = st.querySelector('.i13-spot.open'), fv = st.querySelector('.i13-fview.open'), hm = st.querySelector('.p-home.i13-jiggle');
        if (sp) sp.querySelector('.i13-cancel').click(); else if (fv) fv.click(); else if (hm) hm.classList.remove('i13-jiggle');
      }, true);
    }
  }

  (window.DeskEraHooks = window.DeskEraHooks || {})[ID] = { phone };
})();
/* the shared iOS feel pack (ioswow.js) run after this era has dressed the phone */
(H => { const o = H['i2013'], f = o && o.phone; if (!f || f.__iw) return; o.phone = function (api, e) { const r = f.apply(this, arguments); try { if (window.ErrorOSiOS) window.ErrorOSiOS.attach(api, e || api.era); } catch (err) { console.warn('iOS pack failed', err); } return r; }; o.phone.__iw = true; })(window.DeskEraHooks || {});
