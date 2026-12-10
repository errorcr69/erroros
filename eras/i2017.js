/* ErrorOS era i2017 "Slab · Notch 2017": hooks that dress the phone like the real 2017 notch phone.
   Everything drawn here is original ErrorOS artwork (flat squircle icons: white glyphs on gradients). */
(() => {
  'use strict';
  const ID = 'i2017';
  const active = () => !!document.querySelector('.phonestage.' + ID);
  let uid = 0;
  const nid = p => `x17${p}${++uid}`;

  /* ---------- icon artwork (60 x 60, full bleed; the squircle clip comes from CSS) ---------- */
  const lg = (id, a, b, x2 = 0, y2 = 1) => `<linearGradient id="${id}" x1="0" y1="0" x2="${x2}" y2="${y2}"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;
  const wrap = (defs, body) => `<svg viewBox="0 0 60 60" aria-hidden="true" preserveAspectRatio="xMidYMid slice"><defs>${defs}</defs>${body}</svg>`;
  const bg = (a, b) => { const g = nid('g'); return [lg(g, a, b), `<rect width="60" height="60" fill="url(#${g})"/>`]; };
  const FONT = `-apple-system,'SF Pro Display','Helvetica Neue','Inter Display',Inter,Arial,sans-serif`;

  function gearPath(cx, cy, R, r, n, hole) {
    let d = '';
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2, w = Math.PI / n;
      const pts = [[a - w * .95, r], [a - w * .45, R], [a + w * .45, R], [a + w * .95, r]];
      pts.forEach(([ang, rad], j) => { d += (i === 0 && j === 0 ? 'M' : 'L') + (cx + Math.sin(ang) * rad).toFixed(2) + ' ' + (cy - Math.cos(ang) * rad).toFixed(2); });
    }
    d += 'Z';
    if (hole) d += `M${cx + hole} ${cy}a${hole} ${hole} 0 1 0 ${-hole * 2} 0a${hole} ${hole} 0 1 0 ${hole * 2} 0Z`;
    return d;
  }
  function clockFace() {
    const d = new Date(), m = d.getMinutes(), hr = (d.getHours() % 12) + m / 60, s = d.getSeconds();
    let ticks = '';
    for (let i = 0; i < 12; i++) { const a = i * 30; ticks += `<path d="M30 9.4v${i % 3 ? 2.2 : 3.2}" transform="rotate(${a} 30 30)"/>`; }
    const nums = [[12, 30, 17.4], [3, 43.4, 32.2], [6, 30, 46.2], [9, 16.6, 32.2]].map(([t, x, y]) => `<text x="${x}" y="${y}" font-style="normal" text-anchor="middle" font-size="6.4" font-family="${FONT}" fill="#111">${t}</text>`).join('');
    return `<rect width="60" height="60" fill="#0d0d0f"/><circle cx="30" cy="30" r="23.5" fill="#fff"/>
      <g stroke="#2b2b2e" stroke-width=".9" stroke-linecap="round">${ticks}</g>${nums}
      <path data-hand="h" data-c="30" d="M30 30V18.5" stroke="#111" stroke-width="2.4" stroke-linecap="round" transform="rotate(${hr * 30} 30 30)"/>
      <path data-hand="m" data-c="30" d="M30 30V12.2" stroke="#111" stroke-width="1.7" stroke-linecap="round" transform="rotate(${m * 6} 30 30)"/>
      <path data-hand="s" data-c="30" d="M30 34V11" stroke="#ff9500" stroke-width=".9" stroke-linecap="round" transform="rotate(${s * 6} 30 30)"/>
      <circle cx="30" cy="30" r="1.9" fill="#ff9500"/><circle cx="30" cy="30" r=".8" fill="#fff"/>`;
  }
  const ART = {
    phone() { const [d, r] = bg('#6ef37b', '#0dc527'); return wrap(d, r + '<path transform="translate(11.5 11.5) scale(1.55)" fill="#fff" d="M7.2 3.8l2.4-.6 1.8 4-1.6 1.4a10 10 0 0 0 4.6 4.6l1.4-1.6 4 1.8-.6 2.4c-.2 1-1.2 1.7-2.3 1.5A14 14 0 0 1 5.7 6.1c-.2-1.1.5-2.1 1.5-2.3z"/>'); },
    messages() { const [d, r] = bg('#6ef37b', '#0dc527'); return wrap(d, r + '<ellipse cx="30" cy="28.5" rx="19.5" ry="15.8" fill="#fff"/><path d="M15.2 37.2c-.6 3.6-2.6 6.6-5.4 8.4 5.2.3 9.6-1.6 12.4-4.6z" fill="#fff"/>'); },
    mail() { const [d, r] = bg('#1fd0fd', '#1c63ef'); return wrap(d, r + '<rect x="10.5" y="17" width="39" height="26.5" rx="2.6" fill="#fff"/><path d="M11.6 18.4L30 32.2l18.4-13.8" fill="none" stroke="#7fa6dd" stroke-width="1.4" stroke-linejoin="round"/><path d="M11.8 42.2l13.6-12.6M48.2 42.2L34.6 29.6" stroke="#c3d3ea" stroke-width="1.1"/>'); },
    browser() {
      const [d, r] = bg('#ffffff', '#e4e4ea'); const g = nid('b');
      return wrap(d + lg(g, '#20cdfb', '#1c63ef'), r + `<circle cx="30" cy="30" r="22" fill="url(#${g})"/>
        <g fill="none" stroke="#fff" stroke-width="1.5" opacity=".92"><circle cx="30" cy="30" r="22"/><ellipse cx="30" cy="30" rx="9.5" ry="22"/><path d="M30 8v44M8 30h44M11.5 19.5h37M11.5 40.5h37"/></g>`);
    },
    music() {
      const [d, r] = bg('#ffffff', '#f1f1f4'); const g = nid('m');
      return wrap(d + lg(g, '#fb6a7e', '#fa2340'), r + `<g fill="url(#${g})"><path d="M23.6 18.6l19-4.2v22.8h-3.4V20.4l-12.2 2.7v18.4h-3.4z"/>
        <ellipse cx="21" cy="41.6" rx="5.6" ry="4.3" transform="rotate(-18 21 41.6)"/><ellipse cx="36.8" cy="37.4" rx="5.6" ry="4.3" transform="rotate(-18 36.8 37.4)"/></g>`);
    },
    calendar() {
      const d = new Date(), wd = d.toLocaleDateString(undefined, { weekday: 'long' });
      return wrap('', `<rect width="60" height="60" fill="#fff"/><text x="30" y="15" font-style="normal" text-anchor="middle" font-size="${wd.length > 8 ? 8.2 : 9}" font-weight="500" font-family="${FONT}" fill="#ff3b30">${wd}</text>
        <text x="30" y="47" font-style="normal" text-anchor="middle" font-size="33" font-weight="300" letter-spacing="-1" font-family="${FONT}" fill="#111">${d.getDate()}</text>`);
    },
    photos() {
      /* original ErrorOS art: two stacked prints, the front one showing a sun over rolling hills */
      const sky = nid('s'), hill = nid('h');
      return wrap(lg(sky, '#6fc3ff', '#c9a7ff') + lg(hill, '#3ccf8e', '#1d9a6c'), `<rect width="60" height="60" fill="#fff"/>
        <rect x="13" y="9" width="36" height="30" rx="4" fill="#ffcf5c" transform="rotate(9 31 24)"/>
        <rect x="9" y="17" width="40" height="33" rx="4.4" fill="url(#${sky})"/>
        <circle cx="38" cy="27" r="5.2" fill="#fff4b8"/>
        <path d="M9 42c6-8 12-10 19-5s11 4 21-3v11.6a4.4 4.4 0 0 1-4.4 4.4H13.4A4.4 4.4 0 0 1 9 45.6z" fill="url(#${hill})"/>
        <path d="M9 46c8-5 14-5 21-1.5s12 2.5 19-1.5v2.6a4.4 4.4 0 0 1-4.4 4.4H13.4A4.4 4.4 0 0 1 9 45.6z" fill="#14805a" opacity=".55"/>
        <rect x="9" y="17" width="40" height="33" rx="4.4" fill="none" stroke="rgba(0,0,0,.08)" stroke-width=".8"/>`);
    },
    camera() {
      const [d, r] = bg('#e6e7e9', '#a3a6ab');
      return wrap(d, r + `<rect x="9.5" y="20.5" width="41" height="25" rx="4.2" fill="#3b3c40"/><path d="M22.5 20.7l2.4-4.2h10.2l2.4 4.2z" fill="#3b3c40"/>
        <circle cx="30" cy="33" r="9.4" fill="#d9dadd"/><circle cx="30" cy="33" r="7.4" fill="#26272a"/><circle cx="30" cy="33" r="4.2" fill="#3d5a78"/><circle cx="28.4" cy="31.4" r="1.4" fill="#cfe4f7" opacity=".8"/><circle cx="44.6" cy="25.4" r="1.6" fill="#f2f2f4"/>`);
    },
    maps() {
      return wrap('', `<rect width="60" height="60" fill="#eae6da"/><path d="M0 0h26l-8 22H0z" fill="#b6dc9c"/><path d="M60 60H30l8-14 22-6z" fill="#9fd0f5"/>
        <path d="M-2 48L62 16" stroke="#f5c94a" stroke-width="7"/><path d="M-2 48L62 16" stroke="#e9ae2a" stroke-width="1" opacity=".6"/>
        <path d="M18 -2l10 64M-2 30h64M44 -2L40 62" stroke="#fff" stroke-width="3"/>
        <path d="M30 60c1-10 3-16 8-22s9-10 10-18" fill="none" stroke="#2f8cff" stroke-width="3.2" stroke-linecap="round"/>
        <circle cx="47.8" cy="20.5" r="5" fill="#fff"/><circle cx="47.8" cy="20.5" r="3.3" fill="#1f7bff"/>`);
    },
    clock() { return wrap('', `<g class="x17-face">${clockFace()}</g>`); },
    weather() {
      const [d, r] = bg('#3aa6f8', '#1658e8');
      return wrap(d, r + `<circle cx="23" cy="23" r="9" fill="#ffd33a"/><g fill="#fff"><circle cx="27" cy="36.5" r="7.4"/><circle cx="36.5" cy="31.5" r="9.6"/><circle cx="45" cy="37.5" r="6.6"/><rect x="20" y="36" width="31.5" height="8.4" rx="4.2"/></g>`);
    },
    notepad() {
      const g = nid('n');
      return wrap(lg(g, '#ffd95a', '#f7bd1d'), `<rect width="60" height="60" fill="#fbfbf8"/><rect width="60" height="16" fill="url(#${g})"/><path d="M0 16h60" stroke="#d9a514" stroke-width=".8" stroke-dasharray="1.4 1.6"/>
        <path d="M8 26.5h44M8 34.5h44M8 42.5h44M8 50.5h44" stroke="#d5d5d9" stroke-width="1"/>`);
    },
    calc() {
      const [d, r] = bg('#4d4d50', '#1d1d1f');
      const k = (x, y, f, glyph) => `<circle cx="${x}" cy="${y}" r="8.6" fill="${f}"/><path d="${glyph}" stroke="#fff" stroke-width="2" stroke-linecap="round" transform="translate(${x} ${y})"/>`;
      return wrap(d, r + k(20, 20, '#6a6a6e', 'M-3.6 0h7.2M0 -3.6v7.2') + k(40, 20, '#6a6a6e', 'M-3.6 0h7.2') + k(20, 40, '#6a6a6e', 'M-2.7 -2.7l5.4 5.4M2.7 -2.7l-5.4 5.4') + k(40, 40, '#ff9f0a', 'M-3.6 -1.7h7.2M-3.6 1.7h7.2'));
    },
    paint() {
      const [d, r] = bg('#ffb14a', '#ff5a36');
      return wrap(d, r + `<g transform="translate(8.4 8.4) scale(1.8)"><path fill="#fff" d="M12 3a9 9 0 1 0 0 18c1.4 0 2-1 1.6-2.1-.5-1.2.3-2.4 1.6-2.4H17a4 4 0 0 0 4-4C21 7 17 3 12 3z"/>
        <circle cx="8" cy="10" r="1.7" fill="#ff3b30"/><circle cx="11.5" cy="7" r="1.7" fill="#ffcc00"/><circle cx="15.5" cy="8.5" r="1.7" fill="#34c759"/><circle cx="7.8" cy="14.5" r="1.7" fill="#007aff"/></g>`);
    },
    mines() {
      const [d, r] = bg('#76767c', '#2a2a2d');
      let sp = ''; for (let i = 0; i < 8; i++) sp += `<path d="M30 15v30" transform="rotate(${i * 22.5} 30 30)"/>`;
      return wrap(d, r + `<g stroke="#fff" stroke-width="3" stroke-linecap="round">${sp}</g><circle cx="30" cy="30" r="10.5" fill="#fff"/><circle cx="26.4" cy="26.4" r="2.6" fill="#9a9aa0"/>`);
    },
    files() {
      const [d, r] = bg('#ffffff', '#eeeef3'); const g = nid('f');
      return wrap(d + lg(g, '#7cc7ff', '#1b7cf5'), r + `<path d="M10 19.5a3 3 0 0 1 3-3h10.4l4 4H47a3 3 0 0 1 3 3v19a3 3 0 0 1-3 3H13a3 3 0 0 1-3-3z" fill="#1b6ee6"/><rect x="10" y="24.5" width="40" height="21" rx="3" fill="url(#${g})"/>`);
    },
    terminal() {
      const [d, r] = bg('#2e2e31', '#050505');
      return wrap(d, r + `<path d="M15 21l9.5 8.5-9.5 8.5" fill="none" stroke="#32d74b" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/><path d="M28.5 40h15" stroke="#32d74b" stroke-width="3.4" stroke-linecap="round"/>`);
    },
    about() {
      const [d, r] = bg('#7884ff', '#4b4fdf');
      return wrap(d, r + `<rect x="12.5" y="15.5" width="35" height="24" rx="4.6" fill="none" stroke="#fff" stroke-width="3.4"/><circle cx="30" cy="27.5" r="4.6" fill="#fff"/><rect x="23.5" y="43.5" width="13" height="3.4" rx="1.7" fill="#fff"/>`);
    },
    settings() {
      const [d, r] = bg('#b0b4ba', '#7b8089');
      return wrap(d, r + `<path fill="#41444a" fill-rule="evenodd" d="${gearPath(30, 30, 22.5, 18.6, 30, 14.8)}"/>
        <circle cx="30" cy="30" r="13" fill="none" stroke="#e7e8ea" stroke-width="2.2"/>
        <g stroke="#41444a" stroke-width="2.4" stroke-linecap="round">${[0, 60, 120].map(a => `<path d="M30 18.5v23" transform="rotate(${a} 30 30)"/>`).join('')}</g>
        <circle cx="30" cy="30" r="5.4" fill="#41444a"/><circle cx="30" cy="30" r="2.4" fill="#b8bcc2"/>`);
    },
  };
  const art = id => (ART[id] ? ART[id]() : null);
  /* apps whose real counterparts open on a large title; the rest use the compact 44 pt bar */
  const DARK = new Set(['calc', 'camera', 'terminal']);
  const LARGE = new Set(['settings', 'files', 'computer', 'trash', 'mail', 'messages', 'music', 'photos', 'phone', 'about']);

  /* ---------- status-bar glyphs ---------- */
  function sector(cx, cy, r0, r1, a) {
    const p = (r, t) => [(cx + Math.sin(t) * r).toFixed(2), (cy - Math.cos(t) * r).toFixed(2)];
    const [x1, y1] = p(r1, -a), [x2, y2] = p(r1, a);
    if (!r0) return `M${cx} ${cy}L${x1} ${y1}A${r1} ${r1} 0 0 1 ${x2} ${y2}Z`;
    const [x3, y3] = p(r0, a), [x4, y4] = p(r0, -a);
    return `M${x4} ${y4}L${x1} ${y1}A${r1} ${r1} 0 0 1 ${x2} ${y2}L${x3} ${y3}A${r0} ${r0} 0 0 0 ${x4} ${y4}Z`;
  }
  const A = Math.PI / 4.1;
  const WIFI = `<svg viewBox="0 0 15.4 11" aria-hidden="true"><path d="${sector(7.7, 11, 0, 3.6, A)}${sector(7.7, 11, 5.1, 7.4, A)}${sector(7.7, 11, 8.9, 11, A)}"/></svg>`;
  const BARS = `<svg viewBox="0 0 17 11" aria-hidden="true"><rect x="0" y="7" width="3" height="4" rx=".8"/><rect x="4.6" y="5" width="3" height="6" rx=".8"/><rect x="9.2" y="2.6" width="3" height="8.4" rx=".8"/><rect x="13.8" y="0" width="3" height="11" rx=".8"/></svg>`;
  const PLANE = `<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M6.9 1.3c0-.7.5-1.1 1.1-1.1s1.1.4 1.1 1.1v4.4l6.4 3.7v1.7L9.1 9.3v3.6l1.8 1.4V16L8 15.2 5.1 16v-1.7l1.8-1.4V9.3L.5 11.1V9.4l6.4-3.7z"/></svg>`;
  const PADLOCK = open => `<svg viewBox="0 0 16 22" aria-hidden="true"><path d="${open ? 'M10.6 9.6V6.1a3.6 3.6 0 0 1 7.2 0' : 'M4.2 9.6V6.4a3.8 3.8 0 0 1 7.6 0v3.2'}" fill="none" stroke="currentColor" stroke-width="2"/><rect x="1.2" y="9.4" width="13.6" height="11.2" rx="2.2" fill="currentColor"/></svg>`;
  const TORCH = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8.2 2.5h7.6v3.3l-1.9 3.4v11.2a1.3 1.3 0 0 1-1.3 1.3h-1.2a1.3 1.3 0 0 1-1.3-1.3V9.2L8.2 5.8z" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/><path d="M8.6 5.6h6.8" stroke="currentColor" stroke-width="1.5"/><circle cx="12" cy="12.6" r="1.1" fill="currentColor"/></svg>`;
  const CAM = `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" fill-rule="evenodd" d="M3.5 8.4a1.9 1.9 0 0 1 1.9-1.9h2.4l1.5-2.2h5.4l1.5 2.2h2.4a1.9 1.9 0 0 1 1.9 1.9v9.4a1.9 1.9 0 0 1-1.9 1.9H5.4a1.9 1.9 0 0 1-1.9-1.9zM16.9 12.9a4.9 4.9 0 1 0-9.8 0a4.9 4.9 0 1 0 9.8 0z"/><circle cx="12" cy="12.9" r="3.3" fill="currentColor"/></svg>`;
  const ANTENNA = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="9.4" r="2.1" fill="currentColor"/><path d="M12 11.2l-3.4 9.6h6.8z" fill="currentColor"/><path d="M8.2 5.6a5.4 5.4 0 0 0 0 7.6M15.8 5.6a5.4 5.4 0 0 1 0 7.6M5.3 2.9a9.3 9.3 0 0 0 0 13M18.7 2.9a9.3 9.3 0 0 1 0 13" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>';
  const BT = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 7.6l10 8.9-5 4.4V3.1l5 4.4-10 8.9" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round" stroke-linecap="round"/></svg>';
  const CHEV = '<svg class="x17-chev" viewBox="0 0 13 21" aria-hidden="true"><path d="M11 1.8L2.6 10.5 11 19.2" fill="none" stroke="currentColor" stroke-width="2.9" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const AIRPLAY = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 17.5a8 8 0 1 1 10 0" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/><path d="M9.1 14.8a4.6 4.6 0 1 1 5.8 0" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/><path d="M12 15l4.2 5.5H7.8z" fill="currentColor"/></svg>';
  const MIRROR = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="2.5" y="4" width="15" height="10.5" rx="1.6" fill="none" stroke="currentColor" stroke-width="1.6"/><rect x="6.5" y="9" width="15" height="10.5" rx="1.6" fill="currentColor"/></svg>';
  const MOON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14.6 3.2A9 9 0 1 0 20.8 16 7.6 7.6 0 0 1 14.6 3.2z" fill="currentColor"/></svg>';
  const ROT = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="8.6" y="10.6" width="6.8" height="5.4" rx="1" fill="currentColor"/><path d="M10 10.6V9.2a2 2 0 0 1 4 0v1.4" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M19.6 12.6A7.6 7.6 0 0 1 6.4 17.8M4.4 11.4A7.6 7.6 0 0 1 17.6 6.2" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/><path d="M17.9 3.6v3.2h-3.2M6.1 20.4v-3.2h3.2" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const TIMER = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="13" r="8" fill="none" stroke="currentColor" stroke-width="1.7"/><path d="M12 13V8.6M10 2.8h4M18.4 6.4l1.3-1.3" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>';
  const CALCG = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="2.5" width="14" height="19" rx="2.6" fill="none" stroke="currentColor" stroke-width="1.6"/><rect x="7.6" y="5.2" width="8.8" height="3.4" rx=".8" fill="currentColor"/><g fill="currentColor"><circle cx="8.9" cy="12" r="1.1"/><circle cx="12" cy="12" r="1.1"/><circle cx="15.1" cy="12" r="1.1"/><circle cx="8.9" cy="15.2" r="1.1"/><circle cx="12" cy="15.2" r="1.1"/><circle cx="15.1" cy="15.2" r="1.1"/><circle cx="8.9" cy="18.4" r="1.1"/><circle cx="12" cy="18.4" r="1.1"/><circle cx="15.1" cy="18.4" r="1.1"/></g></svg>';
  const SUN = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4.2" fill="currentColor"/><path d="M12 2.6v2.6M12 18.8v2.6M2.6 12h2.6M18.8 12h2.6M5.4 5.4l1.8 1.8M16.8 16.8l1.8 1.8M5.4 18.6l1.8-1.8M16.8 7.2l1.8-1.8" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>';
  const SPEAKER = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3.5 9.2h3.6L12 5v14l-4.9-4.2H3.5z" fill="currentColor"/><path d="M15 9.2a4 4 0 0 1 0 5.6M17.6 6.6a7.6 7.6 0 0 1 0 10.8" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>';
  const XCIRCLE = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10" fill="currentColor"/><path d="M8.6 8.6l6.8 6.8M15.4 8.6l-6.8 6.8" stroke="#000" stroke-opacity=".55" stroke-width="1.8" stroke-linecap="round"/></svg>';

  /* ---------- helpers ---------- */
  function dressIcon(btn) {
    const id = btn.dataset.app, a = btn.querySelector('.ic .art');
    if (!a || !ART[id] || a.dataset.x17) return;
    a.innerHTML = art(id); a.dataset.x17 = '1';
  }
  function appIdByName(api, name) { return Object.keys(api.APPS).find(k => api.APPS[k].name === name); }
  function dressNotif(api, n) {
    if (n.dataset.x17) return; n.dataset.x17 = '1';
    const name = (n.querySelector('.pn-app') || {}).textContent, id = appIdByName(api, name);
    const ic = n.querySelector('.pn-ic'); if (ic && id && ART[id]) ic.innerHTML = art(id);
  }
  function setSlider(label) {
    const inp = label.querySelector('input'); if (!inp) return;
    const upd = () => { const v = (inp.value - inp.min) / ((+inp.max - +inp.min) || 1); label.style.setProperty('--v', (v * 100).toFixed(1) + '%'); label.classList.toggle('x17-low', v < .22); };
    inp.addEventListener('input', upd); upd();
  }
  function fit(device) {
    if (!device || !device.isConnected) return;
    const full = innerWidth <= 700 || innerHeight <= 640;
    const s = full ? 1 : Math.min(1, (innerHeight - 36) / 838, (innerWidth - 24) / 401);
    device.style.zoom = s < 1 ? s.toFixed(3) : '';
  }

  /* ---------- recents: the 2017 card stack ---------- */
  const shots = new Map(); // app id -> its last app view (kept so the switcher can show a real snapshot)
  function dressRecents(api, rec, screen) {
    const { $, $$ } = api;
    const live = $('.p-appview:not(.x17-shot)', screen);
    $$('.rcard', rec).forEach((card, n) => {
      if (card.dataset.x17) return; card.dataset.x17 = '1';
      card.style.setProperty('--x17i', n);
      const name = ($('header span', card) || {}).textContent || '';
      const id = appIdByName(api, name);
      const head = $('header', card);
      if (head && id && ART[id]) { const svg = head.querySelector('svg'); const i = document.createElement('i'); i.className = 'x17-rc-ic'; i.innerHTML = art(id); if (svg) svg.replaceWith(i); else head.prepend(i); }
      const snap = $('.snap', card); if (!snap) return;
      snap.replaceChildren();
      const src = live && live.dataset.app === id && !live.classList.contains('closing') ? live : shots.get(id);
      if (src) {
        const c = src.cloneNode(true);
        c.classList.remove('opening', 'closing'); c.classList.add('x17-shot'); c.removeAttribute('role'); c.removeAttribute('aria-label'); c.setAttribute('aria-hidden', 'true'); c.inert = true;
        c.querySelectorAll('iframe, video, audio, script').forEach(x => x.remove());
        c.querySelectorAll('[id]').forEach(x => x.removeAttribute('id'));
        const srcCanvases = src.querySelectorAll('canvas');
        c.querySelectorAll('canvas').forEach((cv, k) => {
          const o = srcCanvases[k]; if (!o) return;
          const im = document.createElement('img'); im.className = cv.className; im.hidden = cv.hidden; im.alt = '';
          try { im.src = o.toDataURL(); } catch { /* tainted canvas: keep an empty frame */ }
          const ow = o.offsetWidth || +o.dataset.x17w, oh = o.offsetHeight || +o.dataset.x17h;
          im.style.cssText = ow && oh ? `display:block;width:${ow}px;height:${oh}px;max-width:none;object-fit:fill;flex:none` : 'width:100%;flex:1;min-height:0;object-fit:cover;background:#fff';
          cv.replaceWith(im);
        });
        /* the real snapshot includes the status bar, drawn in the app's own tone */
        const st = $('.p-status', screen);
        if (st) { const sb = st.cloneNode(true); sb.classList.add('x17-shot-status'); sb.removeAttribute('id'); sb.setAttribute('aria-hidden', 'true'); sb.style.color = DARK.has(id) ? '#fff' : '#000'; c.append(sb); }
        c.style.setProperty('--k', String(card.clientWidth / screen.clientWidth || .62));
        const cb = $('.p-appbody', c); if (cb) requestAnimationFrame(() => { cb.scrollTop = +(src.dataset.x17top || 0); });
        snap.append(c);
      } else {
        snap.append(api.h('div', { class: 'x17-ghost', 'aria-hidden': 'true' }, api.h('i', { class: 'x17-ghost-bar' }), api.h('b', {}, name), ...Array.from({ length: 7 }, () => api.h('i', { class: 'x17-ghost-row' }))));
      }
    });
    const clear = $('.rc-clear', rec); if (clear) clear.hidden = true;
    $$('.rcard', rec).forEach(card => { if (!$('.x17-minus', card)) card.append(api.h('i', { class: 'x17-minus', 'aria-hidden': 'true' })); });
    editMode(rec);
  }

  /* The 2017 switcher closes apps in two steps: hold a card until the red minus badges appear,
     then swipe a card up or tap its badge. Without the badges a swipe does nothing and a tap opens the app. */
  function editMode(rec) {
    if (rec.dataset.x17edit) return; rec.dataset.x17edit = '1';
    let timer = 0, fired = false, x0 = 0, y0 = 0;
    const cardOf = t => t && t.closest && t.closest('.rcard');
    const swipeClose = card => {
      const r = card.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
      const ev = (type, cy) => new PointerEvent(type, { bubbles: true, cancelable: true, clientX: x, clientY: cy, pointerId: 1, isPrimary: true });
      card.dispatchEvent(ev('pointerdown', y)); card.dispatchEvent(ev('pointerup', y - 200));
    };
    rec.addEventListener('pointerdown', e => {
      fired = false; x0 = e.clientX; y0 = e.clientY; clearTimeout(timer);
      const card = cardOf(e.target);
      if (!card || !e.isTrusted || rec.classList.contains('x17-edit')) return;
      timer = setTimeout(() => { fired = true; rec.classList.add('x17-edit'); }, 600);
    }, true);
    rec.addEventListener('pointermove', e => {
      if (Math.hypot(e.clientX - x0, e.clientY - y0) > 8) clearTimeout(timer);
      if (!rec.classList.contains('x17-edit') && cardOf(e.target)) e.stopPropagation();
    }, true);
    rec.addEventListener('pointerup', e => {
      clearTimeout(timer);
      if (!e.isTrusted) return;
      const card = cardOf(e.target); if (!card) return;
      if (e.target.classList.contains('x17-minus') && rec.classList.contains('x17-edit')) { e.stopPropagation(); swipeClose(card); return; }
      if (fired) { e.stopPropagation(); fired = false; return; }
      if (!rec.classList.contains('x17-edit') && y0 - e.clientY > 10) e.stopPropagation();
    }, true);
    rec.addEventListener('pointercancel', () => clearTimeout(timer), true);
    rec.addEventListener('contextmenu', e => { if (cardOf(e.target)) e.preventDefault(); });
    rec.addEventListener('click', e => { if (e.target === rec && rec.classList.contains('x17-edit')) { e.stopPropagation(); rec.classList.toggle('x17-edit', false); } }, true);
  }

  /* remember each canvas's laid-out size while the view is on screen, so a closed app's card can show it at the right size */
  function measure(v) { v.querySelectorAll('canvas').forEach(cv => { if (cv.offsetWidth) { cv.dataset.x17w = cv.offsetWidth; cv.dataset.x17h = cv.offsetHeight; } }); }

  /* Settings opens on its large title with a search field under it; typing filters the rows */
  function addSearch(api, v) {
    const bar = v.querySelector('.p-appbar'); if (!bar || bar.querySelector('.x17-search')) return;
    const body = v.querySelector('.p-appbody');
    const inp = api.h('input', { type: 'search', placeholder: 'Search', 'aria-label': 'Search settings', autocomplete: 'off', spellcheck: 'false' });
    inp.addEventListener('input', () => {
      const q = inp.value.trim().toLowerCase();
      body.querySelectorAll('.era-pick, .switch').forEach(r => { r.hidden = !!q && !r.textContent.toLowerCase().includes(q); });
      body.querySelectorAll('.settings section').forEach(sec => { const rows = sec.querySelectorAll('.era-pick, .switch'); sec.hidden = !!q && rows.length > 0 && [...rows].every(r => r.hidden); });
    });
    bar.append(api.h('label', { class: 'x17-search' }, api.h('span', { class: 'x17-mag', 'aria-hidden': 'true' }), inp));
    v.classList.add('x17-has-search');
  }

  /* ---------- the hooks ---------- */
  (window.DeskEraHooks = window.DeskEraHooks || {})[ID] = {
    boot() {},
    phone(api) {
      const { $, $$, h } = api;
      const stage = $('#phonestage'), screen = $('.screen', stage), device = $('.device', stage);
      if (!screen || screen.dataset.x17) return;
      screen.dataset.x17 = '1';
      shots.clear();

      /* app icons */
      $$('.p-app-ic', screen).forEach(dressIcon);

      /* status bar: real glyphs, carrier for the lock screen, plane glyph */
      const st = $('.p-status', screen);
      const sig = $('.p-sig', st), wifi = $('.p-wifi', st);
      if (sig) sig.innerHTML = BARS;
      if (wifi) wifi.innerHTML = WIFI;
      const car = $('.p-carrier', st); if (car) { car.innerHTML = ''; car.append(h('span', {}, 'ErrorOS')); }
      const pic = $('.p-ic', st); if (pic && !$('.x17-plane', pic)) pic.prepend(h('span', { class: 'x17-plane', html: PLANE }));

      /* lock screen */
      const lock = $('.p-lock', screen);
      const lt = $('.p-lock-top', lock); if (lt) lt.innerHTML = PADLOCK(false);
      $$('.p-notif', screen).forEach(n => dressNotif(api, n));
      const hint = $('.p-lock-hint', lock);
      if (hint) { hint.innerHTML = ''; hint.append(h('span', {}, 'Swipe up to open')); }
      const la = $('.la-left', lock), ra = $('.la-right', lock);
      if (la) la.innerHTML = TORCH; if (ra) ra.innerHTML = CAM;

      /* Notification Centre (the cover sheet): same face as the lock screen */
      const nc = $('.p-nc', screen);
      if (nc) {
        nc.prepend(h('div', { class: 'x17-nc-lock', html: PADLOCK(true) }));
        const title = $('.pn-title', nc);
        if (title) {
          const x = h('button', { class: 'x17-ncx', type: 'button', 'aria-label': 'Clear notifications', html: XCIRCLE, onclick: e => { e.stopPropagation(); $$('.p-notif', nc).forEach(n => n.remove()); title.classList.add('x17-empty'); title.firstChild.textContent = 'No Older Notifications'; } });
          title.replaceChildren(document.createTextNode('Recent'), x);
        }
        const torch = h('button', { class: 'p-lock-act la-left x17-nc-act', type: 'button', 'aria-label': 'Torch', html: TORCH, onclick: e => { e.stopPropagation(); const on = $('.p-torch', screen).classList.toggle('on'); $$('.la-left', screen).forEach(b => b.classList.toggle('on', on)); $$('[data-k="torch"]', screen).forEach(b => b.classList.toggle('on', on)); } });
        const cam = h('button', { class: 'p-lock-act la-right x17-nc-act', type: 'button', 'aria-label': 'Camera', html: CAM, onclick: e => { e.stopPropagation(); api.Phone.open('camera'); } });
        nc.append(torch, cam);
      }

      /* Control Centre: the 2017 module layout */
      const cc = $('.p-cc', screen);
      if (cc) {
        cc.prepend(h('div', { class: 'x17-ccbar', 'aria-hidden': 'true' },
          h('span', { class: 'x17-ccl', html: BARS + '<b>ErrorOS</b>' + WIFI }),
          h('span', { class: 'x17-ccr', html: PLANE + '<b class="x17-pct">86%</b><i class="batt"><i></i></i>' })));
        const moon = $('[data-k="moon"]', cc), share = $('[data-k="share"]', cc);
        const dndBox = $('.cc-mirror', cc), wideBox = $('.cc-focus', cc);
        if (moon && share && dndBox && wideBox) {
          moon.className = 'cc-sq' + (moon.classList.contains('on') ? ' on' : '');
          share.className = 'cc-wide' + (share.classList.contains('on') ? ' on' : '');
          $('.t-label', moon).textContent = 'Do Not Disturb';
          $('.t-label', share).innerHTML = 'Screen<br>Mirroring';
          dndBox.replaceChildren(moon); wideBox.replaceChildren(share);
          dndBox.classList.add('x17-dnd'); wideBox.classList.add('x17-mirror');
          $('.t-ic', moon).innerHTML = MOON; $('.t-ic', share).innerHTML = MIRROR;
        }
        const set = (sel, g) => { const el = $(sel, cc); if (el) el.innerHTML = g; };
        set('[data-k="rotlock"] .t-ic', ROT); set('[data-k="torch"] .t-ic', TORCH);
        set('.cc-round[data-k="plane"] .t-ic', PLANE); set('.cc-round[data-k="cell"] .t-ic', ANTENNA); set('.cc-round[data-k="wifi"] .t-ic', WIFI); set('.cc-round[data-k="bt"] .t-ic', BT);
        set('[aria-label="Timer"] .t-ic', TIMER); set('[aria-label="Calculator"] .t-ic', CALCG); set('[aria-label="Camera"] .t-ic', CAM);
        set('.cc-bright > .t-ic', SUN); set('.cc-vol > .t-ic', SPEAKER);
        $$('.cc-slider', cc).forEach(setSlider);
        const media = $('.cc-media', cc);
        if (media && !$('.x17-airplay', media)) media.prepend(h('span', { class: 'x17-airplay', html: AIRPLAY }));
        const grab = $('.shade-handle', cc); if (grab) grab.remove();
      }
      const ncGrab = nc && $('.shade-handle', nc); if (ncGrab) ncGrab.remove();

      /* the phone fits the window without squashing */
      fit(device);

      /* app switcher: watch for it */
      if (window.__x17obs) window.__x17obs.disconnect();
      const obs = new MutationObserver(muts => {
        for (const m of muts) for (const n of m.addedNodes) {
          if (n.nodeType !== 1) continue;
          if (n.classList.contains('p-recents')) requestAnimationFrame(() => dressRecents(api, n, screen));
          if (n.classList.contains('p-appview')) $$('.p-app-ic', n).forEach(dressIcon);
        }
      });
      obs.observe(screen, { childList: true });
      window.__x17obs = obs;

      /* once per page: listeners that check the era is still on */
      if (!window.__era_i2017) {
        window.__era_i2017 = true;
        addEventListener('resize', () => { if (active()) fit($('.phonestage.i2017 .device')); });
        document.addEventListener('deskera:phone-app', e => {
          if (!active()) return;
          const v = e.detail && e.detail.el; if (!v) return;
          const back = $('.ab-back', v);
          if (back) { const c = $('.chev', back); if (c) c.innerHTML = CHEV; }
          if (!LARGE.has(v.dataset.app)) v.classList.add('x17-small');
          shots.set(v.dataset.app, v);
          if (v.dataset.app === 'settings') addSearch(api, v);
          /* Calculator: the clear key reads AC until a number is typed, then C (it only changes its label; the key still clears) */
          if (v.dataset.app === 'calc') {
            const keys = $$('.calc-keys .btn', v), clr = keys[0];
            if (clr && clr.textContent === 'C') {
              clr.textContent = 'AC';
              $('.calc-keys', v).addEventListener('click', ev => {
                const b = ev.target.closest('.btn'); if (!b) return;
                clr.textContent = b === clr ? 'AC' : /^[0-9.]$/.test(b.textContent) ? 'C' : clr.textContent;
              });
            }
          }
          /* A canvas that sizes itself from getBoundingClientRect (Paint) is first measured mid zoom, at a fraction of its size.
             Once the zoom is over, nudge its width for two frames so its ResizeObserver runs again at full size. */
          setTimeout(() => {
            if (!v.isConnected) return;
            const cvs = $$('canvas', v); cvs.forEach(cv => { cv.style.width = '99%'; });
            requestAnimationFrame(() => requestAnimationFrame(() => { cvs.forEach(cv => { cv.style.width = ''; }); setTimeout(() => measure(v), 60); }));
          }, 470);
          const body = $('.p-appbody', v);
          if (body) body.addEventListener('scroll', () => { v.dataset.x17top = body.scrollTop; v.classList.toggle('x17-scrolled', body.scrollTop > 34); }, { passive: true });
          $$('.p-app-ic', v).forEach(dressIcon);
        });
        setInterval(() => {
          if (!active() || document.hidden) return;
          /* the Clock icon's hands tick in ioswow.js (one shared 1s timer, transform only) */
          const sb = $('.phonestage.i2017 .p-status .batt'), cb = $('.phonestage.i2017 .x17-ccbar .batt');
          if (sb && cb) { cb.style.setProperty('--lvl', sb.style.getPropertyValue('--lvl') || '86%'); const pc = $('.phonestage.i2017 .x17-pct'), sp = $('.phonestage.i2017 .p-status .batt-pct'); if (pc && sp) pc.textContent = sp.textContent; }
        }, 1000);
        setInterval(() => {
          if (!active()) return;
          $$('.phonestage.i2017 .p-app-ic[data-app="calendar"] .art').forEach(a => { const d = new Date().getDate(); if (a.dataset.day !== String(d)) { a.dataset.day = d; a.innerHTML = art('calendar'); } });
        }, 60000);
      }
    },
  };
})();
/* the shared iOS feel pack (ioswow.js) run after this era has dressed the phone */
(H => { const o = H['i2017'], f = o && o.phone; if (!f || f.__iw) return; o.phone = function (api, e) { const r = f.apply(this, arguments); try { if (window.ErrorOSiOS) window.ErrorOSiOS.attach(api, e || api.era); } catch (err) { console.warn('iOS pack failed', err); } return r; }; o.phone.__iw = true; })(window.DeskEraHooks || {});
