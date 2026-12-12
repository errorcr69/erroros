/* ErrorOS era g2026 "Prism · Expressive 2026": the 2026 expressive Robot phone. Bouncy spring motion, shapes that
   morph (circle, squircle, cookie, arch), bold emphasised type, chunky resizable quick-settings tiles, Live Update
   chips in the status bar, an At-a-glance line, a big expressive lock clock with a "Now Playing" line, a blurred shade,
   themed icons, an expressive drawer, predictive back, a "Cue" suggestion chip in Messages, and a device you can flip
   to see the camera visor. All artwork and names here are original. Shared touch physics: eras/kit26.js. */
(function () {
  const ID = 'g2026';
  const S = (body, vb = '0 0 24 24') => `<svg viewBox="${vb}" aria-hidden="true">${body}</svg>`;
  const ST = 'fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"';
  const IC = {
    wifi: S('<path d="M12 20.6 1.3 8.2C4.2 5.6 7.9 4 12 4s7.8 1.6 10.7 4.2z" fill="currentColor"/>'),
    sig: S('<path d="M21.5 2.5v19h-19z" fill="currentColor"/>'),
    wx: S('<circle cx="9.2" cy="9" r="4.4" fill="#ffc94d"/><path d="M8.6 19.6a3.7 3.7 0 0 1-.4-7.4 5 5 0 0 1 9.5-.7 4 4 0 0 1 .4 8.1z" fill="#fff" stroke="#bdb5d3" stroke-width=".9"/>'),
    mark: S('<rect x="2.6" y="3.6" width="18.8" height="13" rx="3.4" fill="none" stroke="currentColor" stroke-width="2.1"/><circle cx="12" cy="10.1" r="2.6" fill="currentColor"/><rect x="8" y="18.9" width="8" height="2.2" rx="1.1" fill="currentColor"/>'),
    mic: S(`<g ${ST}><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.8 11a6.2 6.2 0 0 0 12.4 0M12 17.2V21"/></g>`),
    lens: S(`<g ${ST}><path d="M4 9V6.5A2.5 2.5 0 0 1 6.5 4H9M15 4h2.5A2.5 2.5 0 0 1 20 6.5V9M20 15v2.5a2.5 2.5 0 0 1-2.5 2.5H15M9 20H6.5A2.5 2.5 0 0 1 4 17.5V15"/><circle cx="12" cy="12" r="3.2"/></g>`),
    finger: S('<g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12.2 11.8C15.3 9 19.4 7.4 24 7.4s8.7 1.6 11.8 4.4"/><path d="M8.6 20.4C11 14.6 16.9 11.6 24 11.6s13 3 15.4 8.8"/><path d="M14.8 37.6c-1.9-3-2.9-6.4-2.9-10 0-6.6 5.4-11.4 12.1-11.4s12.1 4.8 12.1 11.4c0 2.5-2 4.4-4.4 4.4s-4.3-1.9-4.3-4.3c0-2.1-1.5-3.7-3.4-3.7s-3.4 1.6-3.4 3.7c0 5.4 3.4 9.6 8.6 11"/><path d="M19.6 40.6c-2.4-3.4-3.6-7.3-3.6-11.6 0-4.4 3.6-8 8-8s8 3.6 8 8"/><path d="M24 27.2c0 6.2 4.3 10.4 10.3 10.6"/></g>', '0 0 48 48'),
    torch: S('<path fill-rule="evenodd" d="M6.5 2.2h11v3.6l-2.4 3.6v11.2a1.2 1.2 0 0 1-1.2 1.2h-3.8a1.2 1.2 0 0 1-1.2-1.2V9.4L6.5 5.8zM12 11.6a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3z" fill="currentColor"/>'),
    cam: S('<path fill-rule="evenodd" d="M9.2 4h5.6l1.6 2.2H19a2 2 0 0 1 2 2v9.6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8.2a2 2 0 0 1 2-2h2.6zM12 9.2a3.8 3.8 0 1 0 0 7.6 3.8 3.8 0 0 0 0-7.6z" fill="currentColor"/>'),
    bt: S(`<path d="M7 7.5l10 9-5 4.5V3l5 4.5-10 9" ${ST}/>`),
    dnd: S('<path fill-rule="evenodd" d="M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM7 10.8h10v2.4H7z" fill="currentColor"/>'),
    plane: S('<path d="M12 2.4c.9 0 1.5.8 1.5 1.8v5.2l7.5 4.6v2l-7.5-2.3v4.6l2 1.5v1.7l-3.5-.9-3.5.9v-1.7l2-1.5v-4.6L3 16v-2l7.5-4.6V4.2c0-1 .6-1.8 1.5-1.8z" fill="currentColor"/>'),
    rotate: S(`<g ${ST} stroke-width="1.9"><rect x="8.3" y="5.3" width="7.4" height="13.4" rx="1.6" transform="rotate(-45 12 12)"/><path d="M3.5 12a8.5 8.5 0 0 1 6-8.1M6.6 2.6l2.9 1.3-1.3 2.9M20.5 12a8.5 8.5 0 0 1-6 8.1M17.4 21.4l-2.9-1.3 1.3-2.9"/></g>`),
    saver: S(`<g ${ST} stroke-width="1.9"><rect x="7" y="4.5" width="10" height="17" rx="2"/><path d="M10 2.5h4M12 10v6M9 13h6"/></g>`),
    loc: S('<path fill-rule="evenodd" d="M12 2.2a7.2 7.2 0 0 0-7.2 7.2c0 5.3 7.2 12.6 7.2 12.6s7.2-7.3 7.2-12.6A7.2 7.2 0 0 0 12 2.2zm0 4.6a2.6 2.6 0 1 1 0 5.2 2.6 2.6 0 0 1 0-5.2z" fill="currentColor"/>'),
    timer: S(`<g ${ST}><circle cx="12" cy="13.5" r="7.5"/><path d="M12 13.5V9.5M9.5 2.8h5"/></g>`),
    dark: S('<path d="M12 3a9 9 0 1 0 0 18z" fill="currentColor"/><circle cx="12" cy="12" r="8" fill="none" stroke="currentColor" stroke-width="2"/>'),
    rec: S(`<g ${ST}><circle cx="12" cy="12" r="8.5"/></g><circle cx="12" cy="12" r="4" fill="currentColor"/>`),
    qr: S(`<g ${ST} stroke-width="1.9"><rect x="4" y="4" width="6" height="6" rx="1.2"/><rect x="14" y="4" width="6" height="6" rx="1.2"/><rect x="4" y="14" width="6" height="6" rx="1.2"/><path d="M14 14h2.5v2.5M20 14v.1M14 20h.1M17.5 20H20v-3"/></g>`),
    sun: S('<circle cx="12" cy="12" r="4.3" fill="currentColor"/><path d="M12 2.6v2.2M12 19.2v2.2M2.6 12h2.2M19.2 12h2.2M5.4 5.4 7 7M17 17l1.6 1.6M5.4 18.6 7 17M17 7l1.6-1.6" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>'),
    edit: S(`<g ${ST} stroke-width="1.9"><path d="M4 20h4.2L19 9.2a2.1 2.1 0 0 0 0-3L17.8 5a2.1 2.1 0 0 0-3 0L4 15.8z"/><path d="M13.5 6.5l4 4"/></g>`),
    power: S(`<g ${ST}><path d="M12 3.5v8M7.2 6.5a7.5 7.5 0 1 0 9.6 0"/></g>`),
    gear: S(`<g ${ST} stroke-width="1.9"><circle cx="12" cy="12" r="3"/><path d="M19.4 13.5l1.6 1.2-1.8 3.2-1.9-.7a7 7 0 0 1-1.9 1.1l-.3 2h-3.7l-.3-2a7 7 0 0 1-1.9-1.1l-1.9.7-1.8-3.2 1.6-1.2a7 7 0 0 1 0-2.2L3 10.1l1.8-3.2 1.9.7A7 7 0 0 1 8.6 6.5l.3-2h3.7l.3 2a7 7 0 0 1 1.9 1.1l1.9-.7 1.8 3.2-1.6 1.2a7 7 0 0 1 0 2.2z"/></g>`),
    arrow: S(`<g ${ST}><path d="M20 12H4.5M11 5l-7 7 7 7"/></g>`),
    chev: S(`<g ${ST}><path d="M9.5 6l6 6-6 6"/></g>`),
    dots: S('<circle cx="12" cy="5.5" r="1.8" fill="currentColor"/><circle cx="12" cy="12" r="1.8" fill="currentColor"/><circle cx="12" cy="18.5" r="1.8" fill="currentColor"/>'),
    shot: S(`<g ${ST} stroke-width="1.9"><rect x="6" y="2.5" width="12" height="19" rx="2.5"/><path d="M9 6.5H8.8v2.2M15 17.5h.2v-2.2"/></g>`),
    select: S(`<g ${ST} stroke-width="1.9"><path d="M4 7.5V5a1 1 0 0 1 1-1h2.5M10.8 4h2.4M16.5 4H19a1 1 0 0 1 1 1v2.5M20 10.8v2.4M20 16.5V19a1 1 0 0 1-1 1h-2.5M13.2 20h-2.4M7.5 20H5a1 1 0 0 1-1-1v-2.5M4 13.2v-2.4"/></g>`),
    split: S(`<g ${ST} stroke-width="1.9"><rect x="4" y="3.5" width="16" height="7.5" rx="2"/><rect x="4" y="13" width="16" height="7.5" rx="2"/></g>`),
    info: S(`<g ${ST} stroke-width="1.9"><circle cx="12" cy="12" r="9"/><path d="M12 11v5.5M12 7.6v.2"/></g>`),
    widgets: S(`<g ${ST} stroke-width="1.9"><rect x="4" y="4" width="7" height="7" rx="2"/><rect x="13" y="13" width="7" height="7" rx="2"/><rect x="4" y="13" width="7" height="7" rx="2"/><path d="M16.5 3.8v6.4M13.3 7h6.4"/></g>`),
    pause: S(`<g ${ST} stroke-width="1.9"><path d="M5.5 9V6.6A2.6 2.6 0 0 1 8 4h8a2.6 2.6 0 0 1 2.5 2.6v10.8A2.6 2.6 0 0 1 16 20H8a2.6 2.6 0 0 1-2.5-2.6V9z"/><path d="M10 9v6M14 9v6"/></g>`),
    brush: S(`<g ${ST} stroke-width="1.9"><path d="M14.5 4.5l5 5-7.8 7.8-5-5z"/><path d="M6.7 12.3c-2.2.4-3.2 2.2-3.2 4.4 0 1.4-.6 2.3-1 2.8 3.6.5 6.6-.3 7.7-2.4"/></g>`),
    search: S(`<g ${ST}><circle cx="10.5" cy="10.5" r="6"/><path d="M15 15l5 5"/></g>`),
    note: S('<path d="M9 17.5V6l10-2v11" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><circle cx="6.8" cy="17.6" r="2.6" fill="currentColor"/><circle cx="16.8" cy="15.4" r="2.6" fill="currentColor"/>'),
    play: S('<path d="M8 5.5v13l10.5-6.5z" fill="currentColor"/>'),
    pausef: S('<rect x="6.5" y="5" width="4" height="14" rx="1.4" fill="currentColor"/><rect x="13.5" y="5" width="4" height="14" rx="1.4" fill="currentColor"/>'),
    prev: S('<path d="M7 5.5v13M18 5.5v13L9 12z" fill="currentColor" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>'),
    next: S('<path d="M17 5.5v13M6 5.5v13l9-6.5z" fill="currentColor" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>'),
    scooter: S(`<g ${ST} stroke-width="1.9"><circle cx="6" cy="17" r="2.5"/><circle cx="18" cy="17" r="2.5"/><path d="M8.5 17h7l-2-8h3M13 9l-2.5 4H5.5M14 6h3"/></g>`),
    spark: S('<path d="M12 2.5c.6 4.6 2.9 6.9 7.5 7.5-4.6.6-6.9 2.9-7.5 7.5-.6-4.6-2.9-6.9-7.5-7.5 4.6-.6 6.9-2.9 7.5-7.5z" fill="currentColor"/><path d="M19 15.5c.25 1.9 1.1 2.75 3 3-1.9.25-2.75 1.1-3 3-.25-1.9-1.1-2.75-3-3 1.9-.25 2.75-1.1 3-3z" fill="currentColor"/>'),
    flip: S(`<g ${ST} stroke-width="1.8"><rect x="7" y="2.5" width="10" height="19" rx="2.6"/><path d="M3 9.5c-1.4 1.6-1.4 3.4 0 5M21 9.5c1.4 1.6 1.4 3.4 0 5"/></g>`),
    close: S(`<g ${ST}><path d="M6 6l12 12M18 6L6 18"/></g>`),
  };
  const stageOn = () => document.querySelector('#phonestage.g2026');
  const K = () => window.ErrorOSKit26;
  const reduced = () => document.body.classList.contains('no-motion') || matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fx = (snd, hap) => { if (!window.ErrorOSSfx) return; try { if (snd) ErrorOSSfx.play(snd); if (hap) ErrorOSSfx.haptic(hap); } catch (_) { /* no audio */ } };
  const pad = n => String(n).padStart(2, '0');
  const appIdByName = (api, name) => Object.keys(api.APPS).find(k => api.APPS[k].name === name);
  const SPR = { bouncy: 'cubic-bezier(.2,.9,.25,1.15)', gentle: 'cubic-bezier(.2,.9,.25,1.05)' };

  /* ---------- shapes: every shape is a 60-point polygon, so the browser can morph any shape into any other ---------- */
  const N = 60;
  const poly = f => 'polygon(' + Array.from({ length: N }, (_, i) => { const a = i / N * Math.PI * 2 - Math.PI / 2, r = f(a); return `${(50 + 50 * r * Math.cos(a)).toFixed(2)}% ${(50 + 50 * r * Math.sin(a)).toFixed(2)}%`; }).join(', ') + ')';
  const squircle = a => { const c = Math.abs(Math.cos(a)), s = Math.abs(Math.sin(a)), n = 4.2; return Math.pow(Math.pow(c, n) + Math.pow(s, n), -1 / n) * .96; };
  const SHAPES = {
    circle: { name: 'Circle', clip: poly(() => 1) },
    square: { name: 'Square', clip: poly(squircle) },
    cookie4: { name: '4-sided cookie', clip: poly(a => .9 + .1 * Math.cos(4 * a + Math.PI)) },
    cookie7: { name: '7-sided cookie', clip: poly(a => .93 + .07 * Math.cos(7 * a)) },
    arch: { name: 'Arch', clip: poly(a => Math.sin(a) <= 0 ? .96 : (a => { const c = Math.abs(Math.cos(a)), t = Math.abs(Math.sin(a)); return Math.pow(Math.pow(c, 7) + Math.pow(t, 7), -1 / 7) * .96; })(a)) },
  };
  /* the fingerprint and play buttons squish into a scalloped cookie while pressed */
  const COOKIE9 = poly(a => .9 + .1 * Math.cos(9 * a));
  const ROUND = poly(() => 1);

  /* =====================================================================
     DYNAMIC COLOUR: a scheme from one seed hue as tonal palettes (OKLab), the same recipe the 2023 phone uses,
     pushed one step more vivid for the expressive look.
     ===================================================================== */
  const YOU = (() => {
    const gam = c => 255 * (c <= .0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - .055);
    function rgbOf(L, C, H) {
      const a = C * Math.cos(H * Math.PI / 180), b = C * Math.sin(H * Math.PI / 180);
      const l = (L + .3963377774 * a + .2158037573 * b) ** 3, m = (L - .1055613458 * a - .0638541728 * b) ** 3, s = (L - .0894841775 * a - 1.291485548 * b) ** 3;
      return [4.0767416621 * l - 3.3077115913 * m + .2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - .3413193965 * s, -.0041960863 * l - .7034186147 * m + 1.707614701 * s];
    }
    function tone(T, C, H) {
      const Y = T > 8 ? ((T + 16) / 116) ** 3 : T / 903.3, L = Math.cbrt(Y);
      let lo = 0, hi = C, rgb = rgbOf(L, C, H);
      const ok = v => v.every(x => x >= -1e-4 && x <= 1.0001);
      if (!ok(rgb)) { for (let i = 0; i < 14; i++) { const mid = (lo + hi) / 2; if (ok(rgbOf(L, mid, H))) lo = mid; else hi = mid; } rgb = rgbOf(L, lo, H); }
      return '#' + rgb.map(x => Math.round(Math.max(0, Math.min(255, gam(Math.max(0, x))))).toString(16).padStart(2, '0')).join('');
    }
    const rgba = (hex, a) => { const n = parseInt(hex.slice(1), 16); return `rgba(${n >> 16}, ${n >> 8 & 255}, ${n & 255}, ${a})`; };
    function scheme(H, dark) {
      const P = t => tone(t, .15, H), Sx = t => tone(t, .05, H), Tt = t => tone(t, .09, (H + 60) % 360), Nn = t => tone(t, .012, H), NV = t => tone(t, .024, H);
      const k = dark
        ? { primary: P(80), 'on-primary': P(20), 'primary-container': P(30), 'on-primary-container': P(90), 'secondary-container': Sx(30), 'on-secondary-container': Sx(90),
          tertiary: Tt(80), 'tertiary-container': Tt(30), 'on-tertiary-container': Tt(90), surface: Nn(6), scl: Nn(10), sc: Nn(12), sch: Nn(17), schh: Nn(22), 'on-surface': Nn(92), 'on-surface-v': NV(80),
          outline: NV(60), 'outline-v': NV(30), 'qs-on': P(80), 'on-qs-on': P(20), 'themed-bg': P(25), 'themed-fg': P(85), clock: P(85), clock2: Tt(85) }
        : { primary: P(40), 'on-primary': '#ffffff', 'primary-container': P(90), 'on-primary-container': P(10), 'secondary-container': Sx(90), 'on-secondary-container': Sx(10),
          tertiary: Tt(40), 'tertiary-container': Tt(90), 'on-tertiary-container': Tt(10), surface: Nn(98), scl: Nn(96), sc: Nn(94), sch: Nn(92), schh: Nn(90), 'on-surface': Nn(10), 'on-surface-v': NV(30),
          outline: NV(50), 'outline-v': NV(80), 'qs-on': P(40), 'on-qs-on': '#ffffff', 'themed-bg': P(90), 'themed-fg': P(30), clock: P(40), clock2: Tt(45) };
      const css = Object.keys(k).map(n => `--md-${n}: ${k[n]};`);
      css.push(`--g26-state: ${rgba(k['on-surface'], .1)};`, `--g26-glass: ${rgba(dark ? Nn(12) : Nn(98), dark ? .82 : .86)};`, `--g26-shade: ${rgba(dark ? Nn(8) : Nn(94), dark ? .78 : .76)};`,
        `--g26-tile: ${rgba(dark ? Nn(22) : Nn(99), dark ? .86 : .88)};`, `--g26-bg: ${dark ? Nn(6) : tone(95, .03, H)};`, `--p-accent: ${k.primary};`);
      return { k, css: css.join(' '), sw: [tone(dark ? 80 : 70, .15, H), tone(dark ? 80 : 72, .05, H), tone(dark ? 80 : 72, .09, (H + 60) % 360)] };
    }
    return { scheme, tone };
  })();

  const wsvg = body => 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 412 916" preserveAspectRatio="xMidYMid slice">${body}</svg>`);
  const cookiePath = (cx, cy, r, n, a) => { let d = ''; for (let i = 0; i <= 120; i++) { const t = i / 120 * Math.PI * 2, rr = r + a * Math.cos(n * t); d += (i ? 'L' : 'M') + (cx + rr * Math.cos(t)).toFixed(1) + ' ' + (cy + rr * Math.sin(t)).toFixed(1); } return d + 'Z'; };
  const WALLS = [
    { id: 'shapes', name: 'Shapes', src: new URL('eras/g2026-wall.webp', document.baseURI).href, seeds: [262, 28, 118, 300] },
    { id: 'night', name: 'Shapes at night', dark: true, src: new URL('eras/g2026-wall-dark.webp', document.baseURI).href, seeds: [262, 300, 28, 200] },
    { id: 'cookie', name: 'Cookie', seeds: [150, 175, 120, 95], src: wsvg(`<rect width="412" height="916" fill="#e3f1e4"/><path d="${cookiePath(206, 560, 250, 12, 18)}" fill="#a9d9b3"/><path d="${cookiePath(206, 560, 160, 8, 16)}" fill="#6fbf86"/><circle cx="206" cy="560" r="70" fill="#2f8a5a"/><circle cx="96" cy="150" r="34" fill="#f6c467"/>`) },
    { id: 'pills', name: 'Pills', seeds: [20, 350, 40, 300], src: wsvg(`<rect width="412" height="916" fill="#fbe7e1"/><g transform="rotate(-28 206 458)"><rect x="-60" y="420" width="420" height="96" rx="48" fill="#f59a83"/><rect x="40" y="560" width="420" height="96" rx="48" fill="#e5627a"/><rect x="-120" y="700" width="420" height="96" rx="48" fill="#b8417a"/><rect x="60" y="840" width="420" height="96" rx="48" fill="#ffc6a8"/></g><circle cx="320" cy="150" r="46" fill="#fff4ee"/>`) },
    { id: 'dusk', name: 'Dusk', dark: true, seeds: [235, 265, 200, 30], src: wsvg(`<defs><linearGradient id="a" x2="0" y2="1"><stop stop-color="#1b2150"/><stop offset="1" stop-color="#0b0e26"/></linearGradient></defs><rect width="412" height="916" fill="url(#a)"/><path d="${cookiePath(300, 700, 190, 7, 22)}" fill="#3a4bb0"/><path d="${cookiePath(90, 820, 130, 4, 26)}" fill="#6b5cd6"/><circle cx="120" cy="220" r="40" fill="#ffd98a"/>`) },
  ];
  const styleOf = api => Object.assign({ wall: 'shapes', idx: 0, dark: false, themed: false, shape: 'circle', clock: 'bold' }, api.store.get('g26style', {}));
  const wallOf = id => WALLS.find(w => w.id === id) || WALLS[0];
  function applyStyle(api, st) {
    const stage = stageOn(); if (!stage) return;
    const w = wallOf(st.wall), sch = YOU.scheme(w.seeds[st.idx] ?? w.seeds[0], st.dark);
    let el = document.getElementById('g26-you');
    if (!el) { el = document.createElement('style'); el.id = 'g26-you'; document.head.append(el); }
    el.textContent = `html body.phone-g2026 { ${sch.css} --g26-wall: url("${w.src}"); --g26-shape: ${(SHAPES[st.shape] || SHAPES.circle).clip}; }`;
    stage.classList.toggle('g26-dark', !!st.dark);
    stage.classList.toggle('g26-darkwall', !!w.dark);
    stage.classList.toggle('g26-themed', !!st.themed);
    ['bold', 'slim', 'outline'].forEach(c => stage.classList.toggle('g26-clock-' + c, st.clock === c));
    if (st.themed) themeIcons(api, stage);
  }
  function themeIcons(api, stage) {
    stage.querySelectorAll('.p-app-ic[data-app] .ic').forEach(ic => {
      if (ic.querySelector(':scope > .g26-th')) return;
      const id = ic.closest('[data-app]').dataset.app;
      if (api.GLYPH[id]) ic.insertAdjacentHTML('beforeend', `<i class="g26-th" aria-hidden="true">${api.GLYPH[id]}</i>`);
    });
  }

  /* Material ripple + the press squish (buttons get squarer while held, then spring back round) */
  const RIPPLE = ['.qtile', '.p-notif', '.g26-nfoot button', '.pn-clear', '.g26-qsfoot button', '.p-appbar button', '.p-appview .btn', '.p-appview .era-pick',
    '.p-appview .switch', '.g26-ovact button', '.rc-clear', '.p-lock-act', '.p-search', '.p-glance', '.g26-setrow', '.g26-setsearch', '.g26-sh .ab-back', '.g26-np', '.g26-cue', '.g26-mbtn', '.g26-chipbtn', '.g26-opt']
    .map(s => '#phonestage.g2026 ' + s).join(', ') + ', body.phone-g2026 .menu-item';
  function ripple(e) {
    if (!document.body.classList.contains('phone-' + ID) || e.button > 0) return;
    const t = e.target.closest && e.target.closest(RIPPLE);
    if (!t) return;
    const r = t.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
    const R = Math.hypot(Math.max(x, r.width - x), Math.max(y, r.height - y));
    const s = document.createElement('span');
    s.className = 'g26-ripple';
    Object.assign(s.style, { width: R * 2 + 'px', height: R * 2 + 'px', left: x - R + 'px', top: y - R + 'px' });
    t.append(s);
    const end = () => { removeEventListener('pointerup', end, true); removeEventListener('pointercancel', end, true); s.classList.add('out'); setTimeout(() => s.remove(), 320); };
    addEventListener('pointerup', end, true); addEventListener('pointercancel', end, true);
  }

  /* =====================================================================
     LIVE UPDATES: ongoing activities with a chip in the status bar and a progress card on the lock screen and
     in the shade. A food delivery runs on its own; the Timer tile starts a countdown.
     ===================================================================== */
  const LIVE = [];
  let liveT = 0;
  function liveTick(api) {
    const stage = stageOn(); if (!stage) { clearInterval(liveT); liveT = 0; return; }
    const now = Date.now();
    LIVE.forEach(u => u.update && u.update(now));
    for (let i = LIVE.length - 1; i >= 0; i--) if (LIVE[i].gone && now - LIVE[i].gone > 4000) LIVE.splice(i, 1);
    paintLive(api);
    if (!LIVE.length) { clearInterval(liveT); liveT = 0; }
  }
  function startLive(api, u) {
    const i = LIVE.findIndex(x => x.id === u.id); if (i >= 0) LIVE.splice(i, 1);
    LIVE.unshift(u);
    if (!liveT) liveT = setInterval(() => liveTick(api), 1000);
    liveTick(api);
    const st = stageOn(), chip = st && st.querySelector('.g26-chip');
    if (chip && !reduced()) chip.animate([{ transform: 'scale(.4)', opacity: 0 }, { transform: 'scale(1)', opacity: 1 }], { duration: 520, easing: K() ? K().SPR.bouncy : SPR.bouncy });
  }
  function delivery() {
    const t0 = Date.now(), dur = 150000;
    const steps = ['Order confirmed', 'Preparing your food', 'On the way', 'Delivered'];
    const u = { id: 'food', icon: IC.scooter, color: '#e8762b', app: 'maps' };
    u.update = now => {
      const p = Math.min(1, (now - t0) / dur);
      u.p = p; u.step = p < .15 ? 0 : p < .45 ? 1 : p < 1 ? 2 : 3;
      const mins = Math.max(0, Math.ceil((1 - p) * 14));
      u.chip = p >= 1 ? 'Here' : mins + ' min';
      u.title = steps[u.step];
      u.text = p >= 1 ? 'Enjoy your meal from Noodle Garden' : `Noodle Garden · arriving in ${mins} min`;
      if (p >= 1 && !u.gone) { u.gone = now; fx('notify', 'medium'); }
    };
    u.segs = 3;
    return u;
  }
  function timerLive(api, secs) {
    const t0 = Date.now();
    const u = { id: 'timer', icon: IC.timer, color: 'var(--md-primary)', app: 'clock', segs: 1 };
    u.update = now => {
      const left = Math.max(0, secs - Math.floor((now - t0) / 1000));
      u.p = 1 - left / secs;
      u.chip = left ? `${Math.floor(left / 60)}:${pad(left % 60)}` : 'Done';
      u.title = left ? 'Timer' : 'Time’s up';
      u.text = left ? `${Math.floor(left / 60)}:${pad(left % 60)} left of ${secs / 60} min` : 'Your timer has finished';
      if (!left && !u.gone) { u.gone = now; fx('notify', 'heavy'); api.toast('Timer done'); const t = stageOn() && stageOn().querySelector('.qtile[data-k="timer"]'); if (t) { t.classList.remove('on'); tileState(t); } }
    };
    u.stop = () => { u.gone = Date.now() - 3000; u.update = null; };
    return u;
  }
  function paintLive(api) {
    const stage = stageOn(); if (!stage) return;
    const { h } = api;
    const act = LIVE.filter(u => !u.gone || Date.now() - u.gone < 4000);
    const chip = stage.querySelector('.g26-chip');
    if (chip) {
      chip.hidden = !act.length;
      chip.replaceChildren(...act.slice(0, 2).map((u, i) => h('span', { class: 'g26-chipu' + (i ? ' ic-only' : ''), style: { '--lc': u.color } }, h('i', { html: u.icon }), i ? null : h('b', {}, u.chip))));
    }
    stage.querySelectorAll('.g26-livebox').forEach(box => {
      box.replaceChildren(...act.map(u => {
        const segs = u.segs || 1;
        const bar = h('span', { class: 'g26-prog', style: { '--p': u.p.toFixed(3) } }, ...Array.from({ length: segs }, (_, i) => h('i', { class: u.p * segs > i + .999 ? 'full' : u.p * segs > i ? 'part' : '' })), h('em', { html: u.icon }));
        const card = h('button', { class: 'p-notif g26-live', type: 'button', style: { '--lc': u.color }, onclick: () => { api.Phone.unlock(); api.Phone.open(u.app); } },
          h('span', { class: 'pn-ic', html: u.icon }),
          h('span', { class: 'pn-body' }, h('b', {}, u.title), h('span', { class: 'pn-text' }, u.text), bar));
        if (u.id === 'timer' && !u.gone) card.append(h('span', { class: 'g26-lact' }, h('span', { class: 'g26-mbtn', role: 'button', tabindex: '0', onclick: e => { e.stopPropagation(); u.stop(); fx('tap', 'light'); const t = stage.querySelector('.qtile[data-k="timer"]'); if (t) { t.classList.remove('on'); tileState(t); } liveTick(api); } }, 'Cancel')));
        return card;
      }));
    });
  }

  /* ---------- "Now Playing": ambient song recognition, original titles ---------- */
  const SONGS = [['Paper Lanterns', 'The Quiet Hours'], ['Velvet Static', 'Moon Arcade'], ['Northbound', 'Juniper & Lake'], ['Glass Orchard', 'Nova Fields'], ['Slow Comet', 'Harbour Lights'], ['Kite Season', 'The Long Weekend']];
  let songI = Math.floor(Date.now() / 75000) % SONGS.length;
  const songTxt = () => `${SONGS[songI][0]} by ${SONGS[songI][1]}`;

  /* =====================================================================
     LOCK SCREEN
     ===================================================================== */
  function clockHTML(hh, mm) {
    const d = s => [...s].map(c => `<span class="d">${c}</span>`).join('');
    return `<span class="g26-hh">${d(hh)}</span><span class="g26-colon">:</span><span class="g26-mm">${d(mm)}</span>`;
  }
  function setClock(el, animate) {
    const now = new Date(), hh = pad(now.getHours()), mm = pad(now.getMinutes()), key = hh + mm;
    if (el._k === key) return;
    const old = el._k; el._k = key;
    el.innerHTML = clockHTML(hh, mm);
    el.setAttribute('aria-label', `${hh}:${mm}`);
    if (!animate || !old || reduced()) return;
    /* the digits that changed bounce up into place and swell to full weight */
    [...el.querySelectorAll('.d')].forEach((d, i) => { if (old[i] !== key[i]) { d.classList.add('in'); setTimeout(() => d.classList.remove('in'), 900); } });
  }
  function lockDrag(api, stage, screen, e) {
    const lock = screen.querySelector('.p-lock'), home = screen.querySelector('.p-home');
    const y0 = e.clientY, k = screen.offsetWidth / (screen.getBoundingClientRect().width || 1);
    let dy = 0, vel = 0, lastY = y0, lastT = performance.now();
    lock.classList.add('g26-hint'); clearTimeout(lock._hintT); lock._hintT = setTimeout(() => lock.classList.remove('g26-hint'), 1800);
    const mv = ev => {
      const now = performance.now();
      dy = Math.min(0, (ev.clientY - y0) * k);
      vel = (lastY - ev.clientY) / Math.max(1, now - lastT); lastY = ev.clientY; lastT = now;
      if (dy > -4) return;
      lock.style.transition = 'none'; home.style.transition = 'none'; home.classList.add('g26-peekl');
      lock.style.transform = `translateY(${(dy * .3).toFixed(1)}px)`; lock.style.opacity = Math.max(0, 1 + dy / 320).toFixed(2);
      home.style.visibility = 'visible'; home.style.opacity = Math.min(1, -dy / 300).toFixed(2); home.style.transform = `scale(${Math.max(1, 1.12 + dy / 2600).toFixed(3)})`;
    };
    const up = () => {
      removeEventListener('pointermove', mv, true); removeEventListener('pointerup', up, true); removeEventListener('pointercancel', up, true);
      const go = dy < -60 || (vel > .6 && dy < -20);
      home.classList.remove('g26-peekl');
      lock.style.transition = ''; home.style.transition = '';
      if (go) { lock.style.transform = ''; lock.style.opacity = ''; api.Phone.unlock(); fx('unlock', 'light'); home.style.visibility = ''; home.style.opacity = ''; home.style.transform = ''; }
      else {
        lock.style.transition = `transform .5s ${K() ? K().SPR.bouncy : SPR.bouncy}, opacity .25s linear`; lock.style.transform = ''; lock.style.opacity = '';
        home.style.transition = 'opacity .2s linear'; home.style.opacity = '0';
        setTimeout(() => { lock.style.transition = ''; home.style.transition = ''; home.style.visibility = ''; home.style.opacity = ''; home.style.transform = ''; }, 520);
      }
    };
    addEventListener('pointermove', mv, true); addEventListener('pointerup', up, true); addEventListener('pointercancel', up, true);
  }
  function fingerprint(btn, done) {
    if (btn.classList.contains('g26-scan')) return;
    btn.classList.add('g26-scan'); fx(null, 'light');
    setTimeout(() => {
      btn.classList.add('g26-ok'); fx('unlock', 'success');
      setTimeout(() => { btn.classList.remove('g26-scan', 'g26-ok'); done(); }, reduced() ? 0 : 200);
    }, reduced() ? 0 : 380);
  }
  /* the big clock folds into a small one at the top left when notifications are on the lock screen (a FLIP morph) */
  function lockMorph(stage, screen) {
    const lock = screen.querySelector('.p-lock'), clock = lock.querySelector('.g26-clock'), list = lock.querySelector('.p-lock-notifs');
    const want = () => !!list.querySelector('.p-notif');
    lock.classList.toggle('g26-small', want());
    const morph = () => {
      const small = want();
      if (small === lock.classList.contains('g26-small')) return;
      const vis = !lock.classList.contains('gone') && stage.classList.contains('on-lock') && !reduced();
      if (!vis) { lock.classList.toggle('g26-small', small); return; }
      const a = clock.getBoundingClientRect();
      lock.classList.toggle('g26-small', small);
      const b = clock.getBoundingClientRect();
      const sx = a.width / b.width, sy = a.height / b.height;
      clock.animate([{ transformOrigin: '0 0', transform: `translate(${a.left - b.left}px, ${a.top - b.top}px) scale(${sx}, ${sy})` }, { transformOrigin: '0 0', transform: 'none' }],
        { duration: 620, easing: K() ? K().SPR.gentle : SPR.gentle });
    };
    new MutationObserver(morph).observe(list, { childList: true, subtree: true });
  }
  function pushNotif(api, screen, n) {
    const { h, APPS, GLYPH } = api;
    const make = onLock => {
      const c = h('button', { class: 'p-notif g26-new', type: 'button', html: `<span class="pn-ic">${GLYPH[n.app] || ''}</span>`, style: { '--nc': APPS[n.app].c } },
        h('span', { class: 'pn-body' }, h('span', { class: 'pn-head' }, h('small', { class: 'pn-app' }, APPS[n.app].name), h('small', { class: 'pn-when' }, 'now')), h('b', {}, n.title), h('span', { class: 'pn-text' }, n.text)));
      c.onclick = () => { if (onLock) api.Phone.unlock(); api.Phone.open(n.app); };
      if (K()) K().swipeAway(c, screen);
      return c;
    };
    const ll = screen.querySelector('.p-lock-notifs'), sl = screen.querySelector('.p-shade .p-notifs');
    if (ll) ll.prepend(make(true));
    if (sl) { const t = sl.querySelector('.g26-livebox'); t ? t.after(make(false)) : sl.prepend(make(false)); }
    fx('notify', 'medium');
  }

  /* always-on display: black, an outlined clock, the glance, Now Playing, the live chip and the fingerprint target */
  function aodOn(api, stage, screen) {
    if (screen.querySelector('.g26-aod')) return;
    const { h, Phone } = api;
    Phone.relock();
    const clock = h('div', { class: 'g26-clock g26-aodclock', role: 'img' });
    setClock(clock, false);
    const fp = h('button', { type: 'button', class: 'g26-aodfp', 'aria-label': 'Unlock with fingerprint', html: IC.finger });
    const np = h('div', { class: 'g26-aodnp', html: IC.note }, h('span', {}, songTxt()));
    const live = h('div', { class: 'g26-aodlive' });
    const aod = h('div', { class: 'g26-aod', role: 'button', tabindex: '0', 'aria-label': 'Screen off. Tap to wake' },
      h('div', { class: 'g26-aodglance' }, new Date().toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short' }) + ' · 21°'), clock, live, np, fp);
    const sync = () => { setClock(clock, true); const u = LIVE.find(x => !x.gone); live.replaceChildren(...(u ? [h('i', { html: u.icon }), h('b', {}, u.chip)] : [])); live.hidden = !u; };
    sync();
    const iv = setInterval(() => { if (!aod.isConnected) return clearInterval(iv); sync(); }, 1000);
    const wake = unlockToo => {
      if (aod.classList.contains('out')) return;
      aod.classList.add('out'); clearInterval(iv);
      stage.classList.remove('g26-off');
      if (unlockToo) Phone.unlock(); else fx('tap', 'light');
      setTimeout(() => aod.remove(), 420);
    };
    aod._wake = wake;
    aod.addEventListener('pointerdown', e => { e.stopPropagation(); if (e.target.closest('.g26-aodfp')) { e.preventDefault(); fingerprint(fp, () => wake(true)); } }, true);
    aod.addEventListener('click', e => { e.stopPropagation(); if (!e.target.closest('.g26-aodfp')) wake(false); else if (e.detail === 0) fingerprint(fp, () => wake(true)); });
    aod.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); wake(false); } });
    screen.append(aod);
    stage.classList.add('g26-off');
    fx('lock', 'heavy');
    requestAnimationFrame(() => aod.focus({ preventScroll: true }));
    clearTimeout(stage._g26msg);
    stage._g26msg = setTimeout(() => {
      if (!stageOn() || !stage.classList.contains('on-lock')) return;
      pushNotif(api, screen, { app: 'messages', title: 'Sam', text: 'Running 5 min late, grab us a table?' });
    }, 6000);
  }

  /* =====================================================================
     QUICK SETTINGS: big tiles (icon, name, state) and small icon tiles; touch the pencil to resize them
     ===================================================================== */
  const TILE = { wifi: ['Internet', IC.wifi], bt: ['Bluetooth', IC.bt], torch: ['Flashlight', IC.torch], moon: ['Do Not Disturb', IC.dnd], plane: ['Airplane mode', IC.plane],
    sun: ['Auto-rotate', IC.rotate], saver: ['Battery Saver', IC.saver], loc: ['Location', IC.loc], timer: ['Timer', IC.timer], dark: ['Dark theme', IC.dark], rec: ['Screen record', IC.rec], qr: ['Scan QR code', IC.qr] };
  const SIZE0 = { wifi: 'big', bt: 'big', torch: 'small', moon: 'small', plane: 'small', sun: 'small', saver: 'big', loc: 'small', timer: 'big', dark: 'small', rec: 'small', qr: 'small' };
  const ORDER = ['wifi', 'bt', 'torch', 'moon', 'plane', 'sun', 'saver', 'loc', 'timer', 'dark', 'rec', 'qr'];
  function tileState(t) {
    const k = t.dataset.k, on = t.classList.contains('on'), s = t.querySelector('.t-state');
    t.setAttribute('aria-pressed', String(on));
    if (!s) return;
    s.textContent = k === 'wifi' ? (on ? 'ErrorOS' : 'Off') : k === 'timer' ? (on ? 'Running' : '5 min') : on ? 'On' : 'Off';
  }
  function layoutTiles(api, shade) {
    const sizes = Object.assign({}, SIZE0, api.store.get('g26tiles', {}));
    let col = 0;
    shade.querySelectorAll('.qtile').forEach(t => {
      const big = sizes[t.dataset.k] === 'big';
      t.classList.toggle('big', big); t.classList.toggle('small', !big);
      const w = big ? 2 : 1;
      if (col % 4 + w > 4) col += 4 - col % 4;
      t.classList.toggle('g26-more', col >= 8);
      col += w;
    });
  }

  /* =====================================================================
     WALLPAPER & STYLE: wallpapers, colours, icon shape (the icons morph live), themed icons, lock clock, dark theme
     ===================================================================== */
  /* Glass effects (glassfx.js), saved for this era: a segmented row and its one-line meaning, kept in step */
  function glassBlock(h) {
    const G = window.ErrorOSGlassFx; if (!G) return [];
    const note = h('p', { class: 'gfx-pnote' });
    const box = h('div', { class: 'gfx-prow' }, G.segment({ cls: 'gfx-m3', short: true }), note);
    return [h('h2', {}, 'Glass effects'), G.control(box, () => { note.textContent = G.describe().note || G.HINT[G.level()]; })];
  }
  function openStyle(api, from) {
    const { h, Phone } = api;
    const stage = stageOn(); if (!stage) return;
    const screen = stage.querySelector('.screen');
    let v = screen.querySelector('.p-appview[data-app="settings"]:not(.closing):not(.k26-thumb)');
    if (!v) { Phone.open('settings'); v = screen.querySelector('.p-appview[data-app="settings"]:not(.closing):not(.k26-thumb)'); }
    if (!v) return;
    const prev = v.querySelector('.g26-style'); if (prev) prev.remove();
    const st = styleOf(api);
    const save = () => { api.store.set('g26style', st); applyStyle(api, st); };
    const tap = () => fx('tap', 'select');
    const body = h('div', { class: 'g26-sbody' });
    const paint = () => {
      const w = wallOf(st.wall);
      body.replaceChildren(
        h('div', { class: 'g26-prev', style: { '--pw': `url("${w.src}")` } },
          h('figure', {}, h('div', { class: 'g26-mini lock' }, h('b', {}, '07'), h('b', {}, '38')), h('figcaption', {}, 'Lock screen')),
          h('figure', {}, h('div', { class: 'g26-mini home' }, h('span', { class: 'g26-mgrid' }, [...Array(8)].map(() => h('i')))), h('figcaption', {}, 'Home screen'))),
        h('h2', {}, 'Wallpaper'),
        h('div', { class: 'g26-walls', role: 'listbox', 'aria-label': 'Wallpapers' }, WALLS.map(x => h('button', { type: 'button', role: 'option', class: 'g26-wt' + (x.id === st.wall ? ' on' : ''), 'aria-selected': String(x.id === st.wall), 'aria-label': x.name, style: { backgroundImage: `url("${x.src}")` },
          onclick: () => { if (st.wall === x.id) return; tap(); st.wall = x.id; st.idx = 0; st.dark = !!x.dark && st.dark; save(); paint(); } }))),
        h('h2', {}, 'Colour'),
        h('div', { class: 'g26-sw', role: 'listbox', 'aria-label': 'Colours' }, w.seeds.map((H, i) => { const s = YOU.scheme(H, false).sw;
          return h('button', { type: 'button', role: 'option', class: 'g26-swb' + (st.idx === i ? ' on' : ''), 'aria-selected': String(st.idx === i), 'aria-label': 'Colour ' + (i + 1), style: { '--sw': `conic-gradient(from 90deg, ${s[2]} 0 90deg, ${s[1]} 90deg 180deg, ${s[0]} 180deg 360deg)` },
            onclick: () => { if (st.idx === i) return; tap(); st.idx = i; save(); paint(); } }); })),
        h('h2', {}, 'App icon shape'),
        h('div', { class: 'g26-shapes', role: 'listbox', 'aria-label': 'Icon shape' }, Object.keys(SHAPES).map(k => h('button', { type: 'button', role: 'option', class: 'g26-shp' + (st.shape === k ? ' on' : ''), 'aria-selected': String(st.shape === k), 'aria-label': SHAPES[k].name,
          onclick: () => { if (st.shape === k) return; tap(); st.shape = k; save(); paint(); } }, h('i', { style: { clipPath: SHAPES[k].clip } })))),
        h('h2', {}, 'Lock screen clock'),
        h('div', { class: 'g26-clocks', role: 'listbox', 'aria-label': 'Clock style' }, [['bold', 'Bold'], ['slim', 'Slim'], ['outline', 'Outline']].map(([k, n]) => h('button', { type: 'button', role: 'option', class: 'g26-ck g26-ck-' + k + (st.clock === k ? ' on' : ''), 'aria-selected': String(st.clock === k),
          onclick: () => { if (st.clock === k) return; tap(); st.clock = k; save(); paint(); } }, h('b', {}, '10'), h('b', {}, '24'), h('small', {}, n)))),
        h('div', { class: 'g26-tlist' },
          ...[['themed', 'Themed icons', 'App icons take on your colours'], ['dark', 'Dark theme', 'Easier on the eyes at night']].map(([key, n, s]) =>
            h('label', { class: 'g26-trow' }, h('span', {}, h('b', {}, n), h('small', {}, s)), h('input', { type: 'checkbox', checked: !!st[key], 'aria-label': n, onchange: e => { st[key] = e.target.checked; tap(); save(); } })))),
        ...glassBlock(h));
    };
    paint();
    const close = () => { panel.classList.add('out'); setTimeout(() => panel.remove(), 260); };
    const panel = h('section', { class: 'g26-style', 'aria-label': 'Wallpaper & style' },
      h('header', { class: 'g26-sh' }, h('button', { type: 'button', class: 'ab-back', 'aria-label': 'Back', html: IC.arrow, onclick: close }), h('h1', {}, 'Wallpaper & style')), body);
    panel._close = close;
    v.append(panel);
  }

  /* =====================================================================
     OVERVIEW: live copies of each app, icon above, actions below
     ===================================================================== */
  function dressRecents(api, screen, rec) {
    const { $, $$, h } = api;
    const empty = $('.empty', rec);
    if (empty) { empty.textContent = 'No recent items'; return; }
    $$('.rcard', rec).forEach(card => {
      const hd = $('header', card), name = $('span', hd) ? $('span', hd).textContent : '';
      const id = appIdByName(api, name);
      if (!id) return;
      card.setAttribute('aria-label', name);
      hd.innerHTML = `<span class="g26-ovic">${api.GLYPH[id] || ''}</span>`;
      const snap = $('.snap', card);
      const live = $(`.p-appview[data-app="${id}"]:not(.closing):not(.k26-thumb)`, screen);
      let v;
      if (live) {
        v = live.cloneNode(true);
        $$('iframe, video, canvas, audio', v).forEach(x => x.replaceWith(h('div', { style: { flex: '1', background: '#fff' } })));
        $$('[id]', v).forEach(x => x.removeAttribute('id'));
        v.style.cssText = '';
      } else {
        v = h('section', { class: 'p-appview g26-ghost', 'data-app': id },
          h('header', { class: 'p-appbar' }, h('button', { class: 'ab-back', type: 'button', html: IC.arrow }), h('span', { class: 'ab-title' }, api.APPS[id].name)),
          h('div', { class: 'p-appbody' }, h('span', { class: 'g26-ghost-ic', html: api.GLYPH[id] || '' })));
      }
      v.classList.remove('opening', 'closing', 'zoomfx', 'zoomed', 'k26-drag');
      v.classList.add('k26-thumb');
      v.removeAttribute('role'); v.setAttribute('aria-hidden', 'true'); v.inert = true;
      snap.replaceWith(h('div', { class: 'g26-snap' }, v));
    });
    const old = $('.g26-ovact', screen); if (old) old.remove();
    const act = h('div', { class: 'g26-ovact' },
      h('button', { type: 'button', html: IC.shot, onclick: () => { screen.append(h('div', { class: 'g26-flash' })); setTimeout(() => { const f = $('.g26-flash', screen); if (f) f.remove(); }, 520); fx('screenshot'); api.toast('Screenshot saved'); } }, h('span', {}, 'Screenshot')),
      h('button', { type: 'button', html: IC.select, onclick: () => api.toast('Touch and hold to select text and images') }, h('span', {}, 'Select')),
      h('button', { type: 'button', html: IC.split, onclick: () => api.toast('Pick a second app for split screen') }, h('span', {}, 'Split')));
    screen.insertBefore(act, $('.p-status', screen));
  }

  /* =====================================================================
     APPS: expressive app bars, the Cue chip in Messages, Settings entry for Wallpaper & style
     ===================================================================== */
  function cueFor(api, text) {
    const t = (text || '').toLowerCase();
    const evs = (api.store.get('apps.events', null) || []).filter(e => e && e.title);
    if (/when|time|what time|meet|dinner|lunch|tonight|tomorrow/.test(t)) { const e = evs[0]; return e ? [`${e.title} · ${e.time || 'all day'}`, `It's at ${e.time || 'some point'} – ${e.title}`] : ['Free after 5:30 PM today', 'I’m free after 5:30 today'] ; }
    if (/where|address|location|place/.test(t)) return ['Share your location · 1.2 km away', 'I’m 1.2 km away, here’s my location 📍'];
    if (/weather|rain|cold|warm|umbrella/.test(t)) return ['21° Sunny · no rain until Friday', 'It’s 21° and sunny, no rain until Friday ☀️'];
    if (/flight|land|airport|train/.test(t)) return ['Flight lands 6:40 PM · Gate B12', 'My flight lands at 6:40 PM, gate B12 ✈️'];
    return ['Share ETA · 12 min away', 'Be there in about 12 minutes 🚗'];
  }
  function dressApp(api, detail) {
    const v = detail.el;
    if (!v || !v.closest('#phonestage.g2026')) return;
    const { h } = api;
    const back = v.querySelector('.ab-back'), more = v.querySelector('.ab-more'), body = v.querySelector('.p-appbody');
    if (back) back.innerHTML = IC.arrow;
    if (more) {
      more.innerHTML = IC.dots;
      more.onclick = e => { const r = e.currentTarget.getBoundingClientRect(); api.Menu.open([{ label: 'Settings', act: () => api.Phone.open('settings') }, { label: 'Help & feedback', act: () => api.Phone.open('about') }], r.right - 190, r.top + 4, { cls: 'phone-menu g26-menu' }); };
    }
    if (body) body.addEventListener('scroll', () => v.classList.toggle('g26-collapsed', body.scrollTop > 40), { passive: true });
    const app = detail.app;
    if (app === 'settings' && !v.querySelector('.g26-setstyle')) {
      const set = v.querySelector('.settings');
      if (set) set.prepend(h('div', { class: 'g26-setstyle' },
        h('button', { type: 'button', class: 'g26-setsearch', onclick: () => api.toast('Search Settings') }, h('span', { html: IC.search }), h('span', {}, 'Search Settings')),
        h('button', { type: 'button', class: 'g26-setrow', onclick: e => openStyle(api, e.currentTarget) }, h('span', { class: 'g26-setic', html: IC.brush }), h('span', {}, h('b', {}, 'Wallpaper & style'), h('small', {}, 'Colours, icon shape, themed icons, clock')))));
    }
    /* Messages: when a conversation is open, a Cue chip offers something useful from your phone to answer with */
    if (app === 'messages') {
      const offer = () => {
        const form = v.querySelector('.ms-compose'), input = form && form.querySelector('.ms-input');
        const old = v.querySelector('.g26-cue');
        if (!form || !input) { if (old) old.remove(); return; }
        if (old && old._form === form) return;
        if (old) old.remove();
        const them = [...v.querySelectorAll('.ms-b.them:not(.typing)')].pop();
        const [label, reply] = cueFor(api, them ? them.textContent : '');
        const chip = h('button', { type: 'button', class: 'g26-cue', 'aria-label': 'Cue suggestion: ' + label, onclick: () => { input.value = reply; input.focus({ preventScroll: true }); fx('tap', 'light'); chip.classList.add('out'); setTimeout(() => chip.remove(), 260); } },
          h('i', { html: IC.spark }), h('span', {}, h('small', {}, 'Cue'), h('b', {}, label)));
        chip._form = form;
        form.before(chip);
      };
      new MutationObserver(() => { if (!v.isConnected) return; clearTimeout(v._cueT); v._cueT = setTimeout(offer, 500); }).observe(v, { childList: true, subtree: true });
    }
  }

  /* =====================================================================
     DEVICE: flip to see the back with the camera visor
     ===================================================================== */
  function dressDevice(api, stage) {
    const { h } = api;
    const device = stage.querySelector('.device');
    if (!device || device.querySelector('.g26-rear')) return;
    device.append(h('div', { class: 'g26-rear', 'aria-hidden': 'true' },
      h('div', { class: 'g26-visor' }, h('i', { class: 'l1' }), h('i', { class: 'l2' }), h('i', { class: 'l3' }), h('i', { class: 'fl' }), h('i', { class: 'sn' })),
      h('span', { class: 'g26-bmark', html: IC.mark })));
    const flip = h('button', { type: 'button', class: 'g26-flip', 'aria-label': 'Flip the phone over', html: IC.flip }, h('span', {}, 'Flip'));
    flip.onclick = () => {
      const show = !stage.classList.contains('g26-showback');
      fx('tap', 'light');
      if (reduced()) { stage.classList.toggle('g26-showback', show); return; }
      const base = 'perspective(1600px) ';
      device.animate([{ transform: base + 'rotateY(0deg)' }, { transform: base + 'rotateY(90deg)' }], { duration: 200, easing: 'cubic-bezier(.4,0,1,1)' }).onfinish = () => {
        stage.classList.toggle('g26-showback', show);
        device.animate([{ transform: base + 'rotateY(-90deg)' }, { transform: base + 'rotateY(0deg)' }], { duration: 620, easing: K() ? K().SPR.bouncy : SPR.bouncy });
      };
    };
    stage.append(flip);
  }

  /* =====================================================================
     PHONE HOOK
     ===================================================================== */
  function phone(api) {
    const { $, $$, h, GLYPH, APPS, Phone } = api;
    const stage = stageOn(), screen = stage && $('.screen', stage);
    if (!screen) return;
    if (window.ErrorOSIcons) window.ErrorOSIcons.perEra[ID] = { sel: '.p-app-ic[data-app] .ic', fin: 'flat' };
    const st0 = styleOf(api);
    applyStyle(api, st0);
    dressDevice(api, stage);

    /* status bar: time left, live chip, icons right, the battery as a pill with the number inside */
    const status = $('.p-status', screen);
    $('.p-sig', status).innerHTML = IC.sig;
    $('.p-wifi', status).innerHTML = IC.wifi;
    const batt = $('.batt', status), pct = $('.batt-pct', status);
    if (batt && pct) batt.append(pct);
    $('.p-ic', status).prepend(h('span', { class: 'g26-dnd-ic', html: IC.dnd }));
    const car = $('.p-carrier span', status); if (car) car.textContent = 'ErrorOS';
    const chip = h('button', { type: 'button', class: 'g26-chip k26-nopull', hidden: true, 'aria-label': 'Live updates', onclick: e => { e.stopPropagation(); Phone.toggleShade(true); } });
    $('.p-time', status).after(chip);

    /* notifications: app glyph in a colour circle */
    $$('.p-notif', screen).forEach(n => {
      const id = appIdByName(api, ($('.pn-app', n) || {}).textContent);
      if (!id) return;
      $('.pn-ic', n).innerHTML = GLYPH[id] || '';
      n.style.setProperty('--nc', APPS[id].c);
    });

    /* ---------- lock screen ---------- */
    const lock = $('.p-lock', screen);
    const clock = h('div', { class: 'g26-clock', role: 'timer', 'aria-live': 'off' });
    setClock(clock, false);
    const dateS = () => new Date().toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short' });
    const lglance = h('div', { class: 'g26-lglance' }, h('span', { class: 'g26-ld' }, dateS()), h('span', { class: 'g26-wx', html: IC.wx }, '21°'));
    const liveL = h('div', { class: 'g26-livebox' });
    $('.p-lock-time', lock).before(lglance, clock);
    $('.p-lock-notifs', lock).prepend(liveL);
    const np = h('button', { type: 'button', class: 'g26-np', 'aria-label': 'Now playing', onclick: e => { e.stopPropagation(); api.toast('Now Playing history: ' + songTxt()); } }, h('i', { html: IC.note }), h('span', {}, songTxt()));
    $('.p-lock-bottom', lock).append(np);
    const left = $('.la-left', lock);
    if (left) left.replaceWith(h('button', { class: 'p-lock-act la-left', type: 'button', 'data-k': 'torch', 'aria-label': 'Flashlight', html: IC.torch, onclick: e => { e.stopPropagation(); const t = $('.qtile[data-k="torch"]', screen); if (t) t.click(); } }));
    const right = $('.la-right', lock); if (right) right.innerHTML = IC.cam;
    const hint = $('.p-lock-hint', lock);
    if (hint) { hint.innerHTML = IC.finger + '<span>Swipe up to open</span>'; hint.setAttribute('aria-label', 'Unlock'); }
    lock.addEventListener('pointerdown', e => {
      if (e.button > 0 || e.target.closest('.p-lock-act, .g26-np, .g26-mbtn')) return;
      if (!e.target.closest('.p-notif')) e.stopImmediatePropagation();
      const fp = e.target.closest('.p-lock-hint');
      if (fp) { e.preventDefault(); fingerprint(fp, () => Phone.unlock()); return; }
      lockDrag(api, stage, screen, e);
    }, true);
    lock.addEventListener('click', e => { const fp = e.target.closest('.p-lock-hint'); if (!fp) return; e.stopImmediatePropagation(); e.preventDefault(); if (e.detail === 0) fingerprint(fp, () => Phone.unlock()); }, true);
    lockMorph(stage, screen);
    const pw = $('.device .sb-power', stage);
    if (pw) { pw.title = 'Power'; pw.onclick = () => { const a = screen.querySelector('.g26-aod'); if (a) a._wake(false); else aodOn(api, stage, screen); }; }

    /* ---------- home ---------- */
    const home = $('.p-home', screen);
    const gd = $('.g-date', home);
    const wx = $('.g-wx', home); if (wx) wx.innerHTML = `<span class="g26-wx">${IC.wx}</span><span>21°</span>`;
    const glance = $('.p-glance', home);
    if (glance) glance.classList.add('k26-nohold');
    const search = $('.p-search', home);
    if (search) {
      search.setAttribute('aria-label', 'Search'); search.classList.add('k26-nodrag');
      $('.ps-g', search).innerHTML = IC.mark;
      const mic = $('.ps-mic', search); mic.innerHTML = IC.mic; mic.onclick = e => { e.stopPropagation(); api.toast('Listening…'); };
      search.append(h('span', { class: 'ps-lens', html: IC.lens, onclick: e => { e.stopPropagation(); Phone.open('camera'); } }));
    }
    $('.p-pages', home).style.touchAction = 'pan-x';

    /* ---------- drawer ---------- */
    const drawer = $('.p-drawer', screen);
    if (drawer) {
      const q = $('.dr-search', drawer);
      q.placeholder = 'Search apps'; q.setAttribute('aria-label', 'Search apps');
      const sugg = h('div', { class: 'g26-sugg', 'aria-label': 'Suggested apps' });
      ['messages', 'photos', 'settings', 'calc', 'browser'].forEach(id => { const src = $(`.dr-grid .p-app-ic[data-app="${id}"]`, drawer); if (!src) return; const c = src.cloneNode(true); c.onclick = () => Phone.open(id, null, c); sugg.append(c); });
      q.after(sugg);
      drawer.prepend(h('i', { class: 'g26-grab', 'aria-hidden': 'true' }));
    }

    /* ---------- shade ---------- */
    const shade = $('.p-shade', screen);
    if (shade) {
      const head = $('.qs-head', shade), tiles = $('.qs-tiles', shade), bright = $('.qs-bright', shade), notifs = $('.p-notifs', shade), handle = $('.shade-handle', shade);
      const ic = $('.p-ic', status).cloneNode(true); ic.classList.add('g26-qsic');
      head.append(ic);
      /* four more tiles of our own */
      ['timer', 'dark', 'rec', 'qr'].forEach(k => tiles.append(h('button', { class: 'qtile' + (k === 'dark' && st0.dark ? ' on' : ''), type: 'button', 'data-k': k, html: `<span class="t-ic"></span>` }, h('span', { class: 't-label' }), h('small', { class: 't-state' }))));
      const sorted = ORDER.map(k => $(`.qtile[data-k="${k}"]`, tiles)).filter(Boolean); tiles.append(...sorted);
      $$('.qtile', tiles).forEach(t => {
        const k = t.dataset.k, d = TILE[k]; if (!d) return;
        $('.t-label', t).textContent = d[0];
        $('.t-ic', t).innerHTML = d[1];
        t.setAttribute('aria-label', d[0]); t.title = d[0];
        tileState(t);
        t.addEventListener('click', e => {
          if (t._held) { t._held = false; e.stopImmediatePropagation(); e.preventDefault(); return; }
          if (shade.classList.contains('g26-editing')) {
            e.stopImmediatePropagation(); e.preventDefault();
            const sizes = Object.assign({}, SIZE0, api.store.get('g26tiles', {}));
            sizes[k] = sizes[k] === 'big' ? 'small' : 'big';
            api.store.set('g26tiles', sizes);
            const r0 = [...tiles.children].map(x => x.getBoundingClientRect());
            layoutTiles(api, shade);
            if (!reduced()) [...tiles.children].forEach((x, i) => { const a = r0[i], b = x.getBoundingClientRect(); if (!a || !b.width) return;
              x.animate([{ transformOrigin: '0 0', transform: `translate(${a.left - b.left}px, ${a.top - b.top}px) scale(${a.width / b.width}, ${a.height / b.height})` }, { transformOrigin: '0 0', transform: 'none' }], { duration: 560, easing: K() ? K().SPR.bouncy : SPR.bouncy }); });
            fx('tap', 'select');
            return;
          }
          if (['timer', 'dark', 'rec', 'qr'].includes(k)) {
            if (k === 'qr') { Phone.toggleShade(false); Phone.open('camera'); return; }
            const on = t.classList.toggle('on');
            if (k === 'timer') { if (on) { startLive(api, timerLive(api, 300)); fx('tap', 'light'); } else { const u = LIVE.find(x => x.id === 'timer'); if (u) u.stop(); liveTick(api); } }
            if (k === 'dark') { const st = styleOf(api); st.dark = on; api.store.set('g26style', st); applyStyle(api, st); }
            if (k === 'rec') { api.toast(on ? 'Recording your screen' : 'Screen recording saved'); stage.classList.toggle('g26-rec', on); }
          }
        });
        t.addEventListener('click', () => { tileState(t); fx('tap', 'light'); if (k === 'moon') stage.classList.toggle('g26-dnd', t.classList.contains('on')); });
        let ht = 0;
        t.addEventListener('pointerdown', () => { clearTimeout(ht); if (shade.classList.contains('g26-editing')) return; ht = setTimeout(() => { t._held = true; fx(null, 'medium'); Phone.toggleShade(false); Phone.open('settings'); }, 520); });
        ['pointerup', 'pointerleave', 'pointercancel'].forEach(ev => t.addEventListener(ev, () => clearTimeout(ht)));
      });
      layoutTiles(api, shade);
      /* brightness: the expressive slider, a thick track split by a slim handle */
      $('.t-ic', bright).innerHTML = IC.sun;
      bright.append(h('i', { class: 'g26-handle', 'aria-hidden': 'true' }));
      const range = $('input', bright);
      const setP = () => bright.style.setProperty('--p', ((range.value - range.min) / (range.max - range.min)).toFixed(3));
      range.addEventListener('input', setP); setP();
      /* media player: the play button morphs between a circle and a rounded square */
      let playing = false, prog = .32, mt = 0;
      const art = h('span', { class: 'g26-art', 'aria-hidden': 'true' });
      const playB = h('button', { type: 'button', class: 'g26-play', 'aria-label': 'Play', html: IC.play });
      const pbar = h('span', { class: 'g26-mprog', style: { '--mp': prog } }, h('span', { class: 'g26-squig' }), h('i'));
      const mtitle = h('b', {}, SONGS[songI][0]), martist = h('small', {}, SONGS[songI][1]);
      const media = h('div', { class: 'g26-media' }, art, h('span', { class: 'g26-mtxt' }, mtitle, martist),
        h('span', { class: 'g26-mctl' }, h('button', { type: 'button', class: 'g26-mbtn', 'aria-label': 'Previous', html: IC.prev, onclick: () => { songI = (songI + SONGS.length - 1) % SONGS.length; prog = 0; song(); } }), playB,
          h('button', { type: 'button', class: 'g26-mbtn', 'aria-label': 'Next', html: IC.next, onclick: () => { songI = (songI + 1) % SONGS.length; prog = 0; song(); } })), pbar);
      const song = () => { mtitle.textContent = SONGS[songI][0]; martist.textContent = SONGS[songI][1]; pbar.style.setProperty('--mp', prog.toFixed(3)); fx('tap', 'select'); };
      playB.onclick = () => {
        playing = !playing; media.classList.toggle('playing', playing); playB.innerHTML = playing ? IC.pausef : IC.play; playB.setAttribute('aria-label', playing ? 'Pause' : 'Play'); fx('tap', 'light');
        clearInterval(mt); if (playing) mt = setInterval(() => { if (!media.isConnected) return clearInterval(mt); prog += .004; if (prog >= 1) { prog = 0; songI = (songI + 1) % SONGS.length; mtitle.textContent = SONGS[songI][0]; martist.textContent = SONGS[songI][1]; } pbar.style.setProperty('--mp', prog.toFixed(3)); }, 500);
      };
      const foot = h('div', { class: 'g26-qsfoot' },
        h('button', { class: 'g26-edit', type: 'button', 'aria-label': 'Edit tiles', html: IC.edit, onclick: () => { const on = shade.classList.toggle('g26-editing'); doneB.hidden = !on; fx('tap', 'select'); if (on) api.toast('Tap a tile to make it bigger or smaller'); } }),
        h('span', { class: 'g26-dots', 'aria-hidden': 'true' }, h('i', { class: 'on' }), h('i')),
        h('button', { class: 'g26-pw', type: 'button', 'aria-label': 'Power menu', html: IC.power,
          onclick: e => { const r = e.currentTarget.getBoundingClientRect(); api.Menu.open([{ label: 'Power off', act: () => Phone.relock() }, { label: 'Restart', act: () => api.start(ID) }, { label: 'Lockdown', act: () => { Phone.toggleShade(false); aodOn(api, stage, screen); } }], r.right - 190, r.bottom + 6, { cls: 'phone-menu g26-menu' }); } }),
        $('.qs-gear', head));
      $('.qs-gear', foot).innerHTML = IC.gear;
      const doneB = h('button', { type: 'button', class: 'g26-done', hidden: true, onclick: () => { shade.classList.remove('g26-editing'); doneB.hidden = true; fx('tap', 'select'); } }, 'Done');
      bright.after(media, foot, doneB, handle);
      tiles.before(bright);
      handle.setAttribute('role', 'button'); handle.setAttribute('aria-label', 'Expand quick settings'); handle.tabIndex = 0;
      const setX = on => shade.classList.toggle('g26-qsx', on);
      handle.addEventListener('click', () => setX(!shade.classList.contains('g26-qsx')));
      handle.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); handle.click(); } });
      let y0 = null;
      shade.addEventListener('pointerdown', e => { y0 = e.target.closest('input') ? null : e.clientY; });
      shade.addEventListener('pointerup', e => { if (y0 != null && e.clientY - y0 > 50 && shade.scrollTop <= 0) setX(true); y0 = null; });
      new MutationObserver(() => {
        if (!shade.classList.contains('open')) setTimeout(() => { if (!shade.classList.contains('open')) { shade.classList.remove('g26-qsx', 'g26-editing'); doneB.hidden = true; shade.scrollTop = 0; } }, 360);
      }).observe(shade, { attributes: true, attributeFilter: ['class'] });
      const liveS = h('div', { class: 'g26-livebox' });
      $('.pn-title', notifs).after(liveS);
      const clear = $('.pn-clear', notifs);
      if (clear) notifs.append(h('div', { class: 'g26-nfoot' }, h('button', { class: 'g26-manage', type: 'button', onclick: () => Phone.open('settings') }, 'Manage'), clear));
      /* notifications live only in the DOM (no store): Clear all also empties the lock screen's copies,
         and the lock clock's observer then grows it back to full size */
      if (clear) clear.addEventListener('click', () => $$('.p-lock-notifs .p-notif:not(.g26-live)', screen).forEach(n => n.remove())); /* live activities are ongoing: they repaint */
    }

    /* the live delivery starts with the phone; the Timer tile adds a second one */
    LIVE.length = 0;
    startLive(api, delivery());

    /* a once-a-second tick: the lock clock, the date line, Now Playing */
    clearInterval(stage._g26tick);
    stage._g26tick = setInterval(() => {
      if (!stageOn() || stageOn() !== stage) return clearInterval(stage._g26tick);
      setClock(clock, true);
      const si = Math.floor(Date.now() / 75000) % SONGS.length;
      if (si !== songI) { songI = si; np.querySelector('span').textContent = songTxt(); if (!reduced()) np.animate([{ opacity: 0, transform: 'translateY(6px)' }, { opacity: 1, transform: 'none' }], { duration: 500, easing: 'ease-out' }); }
      const ld = lglance.querySelector('.g26-ld'); if (ld.textContent !== dateS()) ld.textContent = dateS();
      if (gd) { const t = new Date().toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'short' }); if (gd.textContent !== t) gd.textContent = t; }
    }, 1000);
    if (gd) gd.textContent = new Date().toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'short' });

    /* gestures (eras/kit26.js) */
    const wire = () => {
      const Kit = K(); if (!Kit || stageOn() !== stage) return;
      $$('.p-notif', screen).forEach(n => Kit.swipeAway(n, screen));
      Kit.gestureNav(api, stage, screen, { onLock: e => lockDrag(api, stage, screen, e) });
      Kit.edgeBack(api, stage, screen, { cls: 'g26-back', arrow: IC.arrow, hasInner: () => !!screen.querySelector('.g26-style:not(.out)') });
      Kit.shadePull(api, stage, screen);
      const lp = Kit.longPress(api, stage, screen, {
        icon: (ic, e) => {
          const id = ic.dataset.app, r = ic.getBoundingClientRect();
          ic.classList.add('g26-lift');
          const m = api.Menu.open([{ label: 'App info', icon: IC.info, act: () => Phone.open('settings') }, { label: 'Widgets', icon: IC.widgets, act: () => api.toast('No widgets for this app') }, { label: 'Pause app', icon: IC.pause, act: () => api.toast(`${APPS[id].name} paused`) }],
            r.left - 12, r.bottom + 6, { cls: 'phone-menu g26-pop' });
          Kit.whenGone(m, () => ic.classList.remove('g26-lift'));
        },
        bg: e => api.Menu.open([{ label: 'Wallpaper & style', icon: IC.brush, act: () => openStyle(api) }, { label: 'Widgets', icon: IC.widgets, act: () => api.toast('Touch and hold a widget to place it') }, { label: 'Home settings', icon: IC.gear, act: () => Phone.open('settings') }],
          Math.min(e.clientX, innerWidth - 240), e.clientY + 8, { cls: 'phone-menu g26-pop' }),
      });
      Kit.homeSwipes(api, stage, screen, { cancelHold: lp.cancel, pullMove: () => {}, pullEnd: go => { if (go) Phone.toggleShade(true); } });
      stage.style.setProperty('--g26-bouncy', Kit.SPR.bouncy); stage.style.setProperty('--g26-gentle', Kit.SPR.gentle); stage.style.setProperty('--g26-smooth', Kit.SPR.smooth);
    };
    if (K()) wire();
    else {
      let s = document.getElementById('kit26-js');
      if (!s) { s = document.createElement('script'); s.id = 'kit26-js'; s.src = 'eras/kit26.js'; document.body.append(s); }
      s.addEventListener('load', wire, { once: true });
    }

    /* overview */
    new MutationObserver(muts => muts.forEach(m => {
      m.addedNodes.forEach(n => { if (n.classList && n.classList.contains('p-recents')) dressRecents(api, screen, n); });
      m.removedNodes.forEach(n => { if (n.classList && n.classList.contains('p-recents')) { const a = $('.g26-ovact', screen); if (a) a.remove(); } });
    })).observe(screen, { childList: true });
    /* themed icons follow icons added later (store installs, drawer search) */
    let q = 0;
    new MutationObserver(() => { if (!stage.classList.contains('g26-themed') || q) return; q = requestAnimationFrame(() => { q = 0; themeIcons(api, stage); }); }).observe(screen, { childList: true, subtree: true });

    if (!window.__era_g2026) {
      window.__era_g2026 = true;
      addEventListener('pointerdown', ripple, true);
      document.addEventListener('deskera:phone-app', e => { if (stageOn()) dressApp(window.ErrorOS || api, e.detail); });
      const P = api.Phone, origCC = P.toggleCC, origBack = P.back;
      const stylePanel = () => document.querySelector('#phonestage.g2026 .g26-style:not(.out)');
      P.back = function () { const sp = stylePanel(); if (sp) return sp._close(); return origBack.apply(this, arguments); };
      document.addEventListener('keydown', e => { if (e.key !== 'Escape') return; const sp = stylePanel(); if (sp) { e.stopImmediatePropagation(); sp._close(); } }, true);
      /* the second pull: fully expanded quick settings */
      P.toggleCC = function (show) {
        const sh = document.querySelector('#phonestage.g2026 .p-shade');
        if (!sh) return origCC.apply(this, arguments);
        const on = show ?? !(sh.classList.contains('open') && sh.classList.contains('g26-qsx'));
        if (on) { P.toggleShade(true); sh.classList.add('g26-qsx'); } else P.toggleShade(false);
      };
    }
  }

  (window.DeskEraHooks = window.DeskEraHooks || {})[ID] = {
    phone(api, era) {
      phone(api, era);
      const go = () => window.ErrorOSDroidKeys && window.ErrorOSDroidKeys.install(api);
      if (window.ErrorOSDroidKeys) return go();
      let s = document.getElementById('droid-keys-js');
      if (!s) { s = document.createElement('script'); s.id = 'droid-keys-js'; s.src = 'eras/droid-keys.js'; document.body.append(s); }
      s.addEventListener('load', go, { once: true });
    },
  };
})();
