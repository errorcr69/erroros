/* ErrorOS era n2026 "Clear · Lines" (2026): a see-through phone running "Dot OS".
   Monochrome system UI with dot-matrix type, a transparent back with LED "Light Lines", a Space Key that saves
   the screen or a voice note into the Space app, monochrome icons, big icons and big folders.
   Everything here is original: the dot font, the light-line layout, the parts on the back and every name. */
(function () {
  const ID = 'n2026';
  const S = (body, vb = '0 0 24 24') => `<svg viewBox="${vb}" aria-hidden="true">${body}</svg>`;
  const LN = 'fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"';
  const L = body => S(`<g ${LN}>${body}</g>`);
  const IC = {
    wifi: L('<path d="M2.8 9.2a13 13 0 0 1 18.4 0M6 12.4a8.4 8.4 0 0 1 12 0M9.2 15.6a3.9 3.9 0 0 1 5.6 0"/><circle cx="12" cy="18.8" r=".9" fill="currentColor"/>'),
    bt: L('<path d="M7 7.5l10 9-5 4.5V3l5 4.5-10 9"/>'),
    torch: L('<path d="M7.5 3h9v3.5l-2.2 3.2V21h-4.6V9.7L7.5 6.5z"/><path d="M12 13v2.5"/>'),
    moon: L('<path d="M19.5 14.2A8 8 0 1 1 9.8 4.5a6.5 6.5 0 0 0 9.7 9.7z"/>'),
    plane: L('<path d="M12 3c.8 0 1.4.8 1.4 1.7v4.9l7 4.3v1.8l-7-2.1v4.2l1.9 1.4v1.6L12 20l-3.3.8v-1.6l1.9-1.4v-4.2l-7 2.1v-1.8l7-4.3V4.7C10.6 3.8 11.2 3 12 3z"/>'),
    rotate: L('<rect x="8.3" y="5.3" width="7.4" height="13.4" rx="1.6" transform="rotate(-45 12 12)"/><path d="M3.5 12a8.5 8.5 0 0 1 6-8.1M20.5 12a8.5 8.5 0 0 1-6 8.1"/>'),
    saver: L('<rect x="7" y="4.5" width="10" height="17" rx="2"/><path d="M10 2.5h4M12 10v6M9 13h6"/>'),
    loc: L('<path d="M12 21s6.5-6.2 6.5-11.2a6.5 6.5 0 0 0-13 0C5.5 14.8 12 21 12 21z"/><circle cx="12" cy="9.8" r="2.3"/>'),
    lines: L('<rect x="6" y="2.5" width="12" height="19" rx="3"/><path d="M9 7.5h3M15 10v6M9 17.5h4"/><circle cx="9" cy="12.5" r=".6" fill="currentColor"/>'),
    space: L('<rect x="4" y="4" width="16" height="16" rx="4.5"/><path d="M8.5 9.5h7M8.5 13h4.5"/><circle cx="16.5" cy="16.5" r="1.2" fill="currentColor"/>'),
    sun: L('<circle cx="12" cy="12" r="3.6"/><path d="M12 2.8v2M12 19.2v2M2.8 12h2M19.2 12h2M5.5 5.5l1.4 1.4M17.1 17.1l1.4 1.4M5.5 18.5l1.4-1.4M17.1 6.9l1.4-1.4"/>'),
    gear: L('<circle cx="12" cy="12" r="3"/><path d="M19.4 13.5l1.6 1.2-1.8 3.2-1.9-.7a7 7 0 0 1-1.9 1.1l-.3 2h-3.7l-.3-2a7 7 0 0 1-1.9-1.1l-1.9.7-1.8-3.2 1.6-1.2a7 7 0 0 1 0-2.2L3 10.1l1.8-3.2 1.9.7A7 7 0 0 1 8.6 6.5l.3-2h3.7l.3 2a7 7 0 0 1 1.9 1.1l1.9-.7 1.8 3.2-1.6 1.2a7 7 0 0 1 0 2.2z"/>'),
    power: L('<path d="M12 3.5v8M7.2 6.5a7.5 7.5 0 1 0 9.6 0"/>'),
    back: L('<path d="M20 12H4.5M10.5 5.5 4 12l6.5 6.5"/>'),
    chev: L('<path d="M9.5 6l6 6-6 6"/>'),
    search: L('<circle cx="10.5" cy="10.5" r="6"/><path d="M15 15l5 5"/>'),
    cam: L('<path d="M4 8.5a2 2 0 0 1 2-2h2l1.5-2h5L16 6.5h2a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2z"/><circle cx="12" cy="12.5" r="3.5"/>'),
    finger: S('<g fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">' +
      '<path d="M12.2 11.8C15.3 9 19.4 7.4 24 7.4s8.7 1.6 11.8 4.4"/><path d="M8.6 20.4C11 14.6 16.9 11.6 24 11.6s13 3 15.4 8.8"/>' +
      '<path d="M14.8 37.6c-1.9-3-2.9-6.4-2.9-10 0-6.6 5.4-11.4 12.1-11.4s12.1 4.8 12.1 11.4c0 2.5-2 4.4-4.4 4.4s-4.3-1.9-4.3-4.3c0-2.1-1.5-3.7-3.4-3.7s-3.4 1.6-3.4 3.7c0 5.4 3.4 9.6 8.6 11"/>' +
      '<path d="M19.6 40.6c-2.4-3.4-3.6-7.3-3.6-11.6 0-4.4 3.6-8 8-8s8 3.6 8 8"/><path d="M24 27.2c0 6.2 4.3 10.4 10.3 10.6"/></g>', '0 0 48 48'),
    flip: L('<rect x="4" y="5" width="7" height="14" rx="2"/><rect x="13" y="5" width="7" height="14" rx="2" stroke-dasharray="1.5 2"/><path d="M8 2.5c2.5-1.3 5.5-1.3 8 0M14.5 1.2 16 2.5l-1.4 1.3"/>'),
    play: S('<path d="M8 5.5v13l10.5-6.5z" fill="currentColor"/>'),
    stop: S('<rect x="6.5" y="6.5" width="11" height="11" rx="1.5" fill="currentColor"/>'),
    mic: L('<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.8 11a6.2 6.2 0 0 0 12.4 0M12 17.2V21"/>'),
    trash: L('<path d="M4.5 6.5h15M9.5 6.5V4.5h5v2M6.5 6.5l1 13.5h9l1-13.5"/>'),
    shot: L('<rect x="6" y="2.5" width="12" height="19" rx="2.5"/><path d="M9 6.5H8.8v2.2M15 17.5h.2v-2.2"/>'),
    dots: S('<circle cx="12" cy="5.5" r="1.6" fill="currentColor"/><circle cx="12" cy="12" r="1.6" fill="currentColor"/><circle cx="12" cy="18.5" r="1.6" fill="currentColor"/>'),
    vol: L('<path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11"/>'),
    volOff: L('<path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M15.5 9.5l5 5M20.5 9.5l-5 5"/>'),
    ring: L('<path d="M6.5 16.5V11a5.5 5.5 0 0 1 11 0v5.5l1.5 1.5H5z"/><path d="M10 20a2 2 0 0 0 4 0"/>'),
    vib: L('<rect x="8" y="4" width="8" height="16" rx="1.6"/><path d="M4.5 8.5v7M2 10.5v3M19.5 8.5v7M22 10.5v3"/>'),
    mute: L('<path d="M6.5 16.5V11a5.5 5.5 0 0 1 11 0v5.5l1.5 1.5H5z"/><path d="M10 20a2 2 0 0 0 4 0M3.5 3.5l17 17"/>'),
    edit: L('<path d="M4 20h4.2L19 9.2a2.1 2.1 0 0 0 0-3L17.8 5a2.1 2.1 0 0 0-3 0L4 15.8z"/>'),
    info: L('<circle cx="12" cy="12" r="8.5"/><path d="M12 11v5.5M12 7.8h.01"/>'),
    big: L('<rect x="3.5" y="3.5" width="17" height="17" rx="5"/><path d="M8 14.5v-6h6M16 9.5v6h-6"/>'),
    small: L('<rect x="3.5" y="3.5" width="17" height="17" rx="5"/><path d="M14 8v4h4M10 16v-4H6"/>'),
    battery: L('<rect x="3" y="7.5" width="16" height="9" rx="2"/><path d="M21 10.5v3"/>'),
    brush: L('<path d="M14.5 4.5l5 5-7.8 7.8-5-5z"/><path d="M6.7 12.3c-2.2.4-3.2 2.2-3.2 4.4 0 1.4-.6 2.3-1 2.8 3.6.5 6.6-.3 7.7-2.4"/>'),
    phone: L('<rect x="6" y="2.5" width="12" height="19" rx="3"/><path d="M10.5 18.5h3"/>'),
    eras: L('<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8.5 20h7M12 16v4"/><circle cx="12" cy="10" r="1.5" fill="currentColor"/>'),
    net: L('<path d="M2.8 9.2a13 13 0 0 1 18.4 0M6 12.4a8.4 8.4 0 0 1 12 0"/><path d="M12 15v6M9 18h6"/>'),
  };
  const TILE = { wifi: ['Internet', IC.wifi], bt: ['Bluetooth', IC.bt], torch: ['Torch', IC.torch], moon: ['Do not disturb', IC.moon],
    plane: ['Airplane mode', IC.plane], sun: ['Auto-rotate', IC.rotate], saver: ['Battery saver', IC.saver], loc: ['Location', IC.loc] };

  /* ---------------- tiny helpers ---------------- */
  let A = null; /* the ErrorOS shell API, set when the era starts */
  const stageOn = () => document.querySelector('#phonestage.n2026');
  const scr = () => { const s = stageOn(); return s && s.querySelector('.screen'); };
  const motionOK = () => !(document.body.classList.contains('no-motion') || matchMedia('(prefers-reduced-motion: reduce)').matches);
  const lite = () => document.documentElement.classList.contains('perf-lite');
  const fx = (snd, hap) => { if (!window.ErrorOSSfx) return; if (snd) ErrorOSSfx.play(snd); if (hap) ErrorOSSfx.haptic(hap); };
  const pad = n => String(n).padStart(2, '0');
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const hhmm = () => { const d = new Date(); return pad(d.getHours()) + ':' + pad(d.getMinutes()); };
  const shortDate = () => new Date().toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' }).replace(',', '').toUpperCase();
  const DEF = { lines: true, bright: .8, notif: 'orbit', ring: 'beat', charge: true, vol: true, music: true, quiet: true, pack: 'mono', names: true,
    big: ['space'], bigFolder: true, aod: true, spaceKey: true, mic: false, wall: 'halftone' };
  const P = () => Object.assign({}, DEF, A ? A.store.get('n26', {}) : {});
  const setP = (k, v) => { const p = A.store.get('n26', {}); p[k] = v; A.store.set('n26', p); };

  /* =====================================================================
     DOT MATRIX TYPE: an original 5 x 7 font, drawn as one SVG path of round dots
     ===================================================================== */
  const FONT = {
    '0': '01110 10001 10011 10101 11001 10001 01110', '1': '00100 01100 00100 00100 00100 00100 01110', '2': '01110 10001 00001 00010 00100 01000 11111',
    '3': '01110 10001 00001 00110 00001 10001 01110', '4': '00010 00110 01010 10010 11111 00010 00010', '5': '11111 10000 11110 00001 00001 10001 01110',
    '6': '00110 01000 10000 11110 10001 10001 01110', '7': '11111 00001 00010 00100 01000 01000 01000', '8': '01110 10001 10001 01110 10001 10001 01110',
    '9': '01110 10001 10001 01111 00001 00010 01100',
    A: '01110 10001 10001 11111 10001 10001 10001', B: '11110 10001 10001 11110 10001 10001 11110', C: '01110 10001 10000 10000 10000 10001 01110',
    D: '11110 10001 10001 10001 10001 10001 11110', E: '11111 10000 10000 11110 10000 10000 11111', F: '11111 10000 10000 11110 10000 10000 10000',
    G: '01110 10001 10000 10111 10001 10001 01111', H: '10001 10001 10001 11111 10001 10001 10001', I: '111 010 010 010 010 010 111',
    J: '00111 00010 00010 00010 00010 10010 01100', K: '10001 10010 10100 11000 10100 10010 10001', L: '10000 10000 10000 10000 10000 10000 11111',
    M: '10001 11011 10101 10101 10001 10001 10001', N: '10001 10001 11001 10101 10011 10001 10001', O: '01110 10001 10001 10001 10001 10001 01110',
    P: '11110 10001 10001 11110 10000 10000 10000', Q: '01110 10001 10001 10001 10101 10010 01101', R: '11110 10001 10001 11110 10100 10010 10001',
    S: '01111 10000 10000 01110 00001 00001 11110', T: '11111 00100 00100 00100 00100 00100 00100', U: '10001 10001 10001 10001 10001 10001 01110',
    V: '10001 10001 10001 10001 10001 01010 00100', W: '10001 10001 10001 10101 10101 10101 01010', X: '10001 10001 01010 00100 01010 10001 10001',
    Y: '10001 10001 01010 00100 00100 00100 00100', Z: '11111 00001 00010 00100 01000 10000 11111',
    ':': '0 0 1 0 1 0 0', '.': '0 0 0 0 0 0 1', ',': '0 0 0 0 0 1 1', '-': '000 000 000 111 000 000 000', '+': '000 000 010 111 010 000 000',
    '%': '11001 11010 00010 00100 01000 01011 10011', '°': '010 101 010 000 000 000 000', '/': '00001 00010 00010 00100 01000 01000 10000',
    '!': '1 1 1 1 1 0 1', '?': '01110 10001 00001 00010 00100 00000 00100', "'": '1 1 0 0 0 0 0', ' ': '00 00 00 00 00 00 00', '·': '0 0 0 1 0 0 0',
    '&': '01100 10010 10100 01000 10101 10010 01101',
    '☀': '0001000 0100010 0011100 1011101 0011100 0100010 0001000', '☁': '0000000 0011100 0111110 1111111 1111111 0111110 0000000',
    '☾': '0011100 0110000 1100000 1100000 1100000 0110000 0011100',
  };
  const GLY = {};
  Object.keys(FONT).forEach(k => { GLY[k] = FONT[k].split(' '); });
  const n2 = v => +v.toFixed(2);
  /* dm(text) -> an inline SVG of dots. o.grid draws the unlit dots too (faint), o.h sets the height in em */
  function dm(text, o = {}) {
    const r = o.r || .38, rows = 7;
    let x = 0, d = '', off = '';
    const dot = (cx, cy) => `M${n2(cx - r)} ${cy}a${r} ${r} 0 1 0 ${n2(2 * r)} 0a${r} ${r} 0 1 0 ${n2(-2 * r)} 0`;
    for (const ch of String(text).toUpperCase()) {
      const g = GLY[ch] || GLY['?'], w = g[0].length;
      for (let y = 0; y < rows; y++) for (let i = 0; i < w; i++) {
        if (g[y][i] === '1') d += dot(x + i + .5, y + .5);
        else if (o.grid) off += dot(x + i + .5, y + .5);
      }
      x += w + 1;
    }
    const W = Math.max(1, x - 1);
    return `<svg class="dm${o.cls ? ' ' + o.cls : ''}" viewBox="0 0 ${W} ${rows}" style="width:calc(${n2(W / rows)} * var(--dmh, 1em))" aria-hidden="true">${off ? `<path class="dm-off" d="${off}"/>` : ''}<path d="${d}" fill="currentColor"/></svg>`;
  }
  /* a label element whose text is dot matrix (with the real text for screen readers) */
  const dmEl = (text, cls, o) => { const e = A.h('span', { class: 'dmw ' + (cls || ''), role: 'img', 'aria-label': text, html: dm(text, o) }); e._txt = text; return e; };
  const setDm = (el, text, o) => { if (!el || el._txt === text) return; el._txt = text; el.setAttribute('aria-label', text); el.innerHTML = dm(text, o); };
  /* a grid of dots, lit by lit(col, row) */
  function dotGrid(cols, rows, lit, cls) {
    let on = '', off = '';
    const r = .36;
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      const p = `M${n2(x + .5 - r)} ${y + .5}a${r} ${r} 0 1 0 ${n2(2 * r)} 0a${r} ${r} 0 1 0 ${n2(-2 * r)} 0`;
      const v = lit(x, y);
      if (v === 2) on += ''; if (v) on += p; else off += p;
    }
    return `<svg class="dg ${cls || ''}" viewBox="0 0 ${cols} ${rows}" aria-hidden="true"><path class="dg-off" d="${off}"/><path class="dg-on" d="${on}"/></svg>`;
  }

  /* =====================================================================
     LIGHT LINES: the LED strips on the back. Geometry, rendering targets and the pattern engine.
     Back coordinates are the device's own: 390 x 820.
     ===================================================================== */
  const BW = 390, BH = 820;
  const STRIPS = [
    { g: 'o', n: 12, gap: 11, d: 'M195 296H252A70 70 0 0 1 322 366V474A70 70 0 0 1 252 544H138A70 70 0 0 1 68 474V366A70 70 0 0 1 138 296Z' },
    { g: 's', n: 8, gap: 9, d: 'M354 548V292' },
    { g: 'k', n: 7, gap: 11, d: 'M92 640H298' },
    { g: 'b', n: 2, gap: 14, d: 'M36 148H190A28 28 0 0 0 218 120V46' },
    { g: 'd', n: 1, dot: [238, 62, 5.5] },
  ];
  let GEO = null;
  function geometry() {
    if (GEO) return GEO;
    const NS = 'http://www.w3.org/2000/svg', host = document.createElementNS(NS, 'svg');
    host.setAttribute('style', 'position:absolute;width:0;height:0;overflow:hidden');
    document.body.append(host);
    const segs = [];
    STRIPS.forEach(st => {
      if (st.dot) { const [x, y, r] = st.dot; segs.push({ id: st.g + '0', g: st.g, i: 0, dot: true, d: `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0`, box: [x - r, y - r, x + r, y + r] }); return; }
      const p = document.createElementNS(NS, 'path'); p.setAttribute('d', st.d); host.append(p);
      const len = p.getTotalLength(), per = len / st.n;
      for (let i = 0; i < st.n; i++) {
        const a = i * per + st.gap / 2, b = (i + 1) * per - st.gap / 2, k = Math.max(2, Math.ceil((b - a) / 3));
        const pts = [];
        for (let j = 0; j <= k; j++) { const q = p.getPointAtLength(a + (b - a) * j / k); pts.push([n2(q.x), n2(q.y)]); }
        const xs = pts.map(q => q[0]), ys = pts.map(q => q[1]);
        segs.push({ id: st.g + i, g: st.g, i, d: 'M' + pts.map(q => q.join(' ')).join('L'), box: [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)] });
      }
    });
    host.remove();
    const idx = {}, grp = {};
    segs.forEach((s, i) => { idx[s.id] = i; (grp[s.g] = grp[s.g] || []).push(i); });
    GEO = { segs, idx, grp, N: segs.length };
    return GEO;
  }

  /* the see-through back: parts under the glass (static), the strips' diffusers, then one small layer per lit segment */
  function partsSVG() {
    const scr = (x, y) => `<g class="scw"><circle cx="${x}" cy="${y}" r="4.2"/><path d="M${x - 2.2} ${y}h4.4M${x} ${y - 2.2}v4.4"/></g>`;
    let coil = ''; for (let r = 44; r <= 98; r += 5.4) coil += `<circle cx="195" cy="420" r="${n2(r)}"/>`;
    let grille = ''; for (let y = 0; y < 4; y++) for (let x = 0; x < 22; x++) grille += `<circle cx="${96 + x * 9}" cy="${722 + y * 9}" r="1.7"/>`;
    let chips = ''; [[250, 60, 44, 30], [300, 60, 40, 30], [250, 100, 90, 22], [250, 132, 40, 40], [298, 132, 42, 18], [298, 156, 42, 16]].forEach(([x, y, w, hh]) => { chips += `<rect x="${x}" y="${y}" width="${w}" height="${hh}" rx="3"/>`; });
    const diff = geometry().segs.filter(s => !s.dot).map(s => s.d).join('');
    return `<svg class="n26-parts" viewBox="0 0 ${BW} ${BH}" preserveAspectRatio="none" aria-hidden="true">
      <defs><linearGradient id="n26-gl" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".09"/><stop offset=".35" stop-color="#fff" stop-opacity="0"/><stop offset=".8" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#fff" stop-opacity=".05"/></linearGradient>
        <radialGradient id="n26-lens" cx=".4" cy=".35" r=".7"><stop offset="0" stop-color="#2b3042"/><stop offset=".45" stop-color="#07080b"/><stop offset="1" stop-color="#000"/></radialGradient></defs>
      <rect x="6" y="6" width="378" height="808" rx="48" class="glass"/>
      <path class="plate" d="M26 40a24 24 0 0 1 24-24h290a24 24 0 0 1 24 24v196a10 10 0 0 1-10 10H36a10 10 0 0 1-10-10z"/>
      <g class="chips">${chips}</g>
      <g class="trace"><path d="M250 210h96M250 218h70M250 226h84M60 200h120M60 208h88"/></g>
      ${scr(40, 230)}${scr(350, 230)}${scr(350, 30)}${scr(40, 610)}${scr(350, 610)}${scr(40, 790)}${scr(350, 790)}
      <path class="ribbon" d="M44 252v300a14 14 0 0 0 14 14h18"/><path class="ribbon thin" d="M330 252v26M300 572h30a12 12 0 0 0 12-12v-10"/>
      <g class="coil">${coil}</g><circle class="coil-c" cx="195" cy="420" r="38"/>
      <text class="lbl" x="195" y="416" text-anchor="middle">DOT · 26</text><text class="lbl sm" x="195" y="430" text-anchor="middle">QI2 15W</text>
      <rect class="plate2" x="70" y="690" width="250" height="100" rx="30"/><g class="grille">${grille}</g>
      <text class="lbl sm" x="84" y="706">CLEAR · LINES</text><text class="lbl sm" x="306" y="706" text-anchor="end">CL-26 REV.A</text>
      <rect class="cam" x="34" y="40" width="164" height="86" rx="43"/>
      <circle cx="77" cy="83" r="30" class="ring"/><circle cx="77" cy="83" r="21" fill="url(#n26-lens)"/><circle cx="71" cy="77" r="4" class="glint"/>
      <circle cx="155" cy="83" r="30" class="ring"/><circle cx="155" cy="83" r="21" fill="url(#n26-lens)"/><circle cx="149" cy="77" r="4" class="glint"/>
      <circle cx="238" cy="102" r="8" class="flash"/><circle cx="238" cy="62" r="6.5" class="dotwell"/>
      <path class="diff" d="${diff}"/>
      <rect x="6" y="6" width="378" height="808" rx="48" fill="url(#n26-gl)"/>
    </svg>`;
  }
  /* one target = the LED layers of one picture of the back (the device back, the preview in Light Lines) */
  const targets = new Set();
  function buildArt(cls) {
    const { h } = A, geo = geometry();
    const art = h('div', { class: 'n26-art ' + (cls || ''), html: partsSVG() });
    const leds = h('div', { class: 'n26-leds' });
    const els = geo.segs.map(s => {
      const pd = 9, [x0, y0, x1, y1] = s.box, x = x0 - pd, y = y0 - pd, w = x1 - x0 + pd * 2, hh = y1 - y0 + pd * 2;
      const body = s.dot ? `<path class="gw" d="${s.d}"/><path class="c" d="${s.d}"/>` : `<path class="gw" d="${s.d}"/><path class="gm" d="${s.d}"/><path class="c" d="${s.d}"/>`;
      const e = h('i', { class: 'n26-led n26-l' + s.g, html: `<svg viewBox="${n2(x)} ${n2(y)} ${n2(w)} ${n2(hh)}">${body}</svg>`,
        style: { left: n2(x / BW * 100) + '%', top: n2(y / BH * 100) + '%', width: n2(w / BW * 100) + '%', height: n2(hh / BH * 100) + '%' } });
      leds.append(e);
      return e;
    });
    art.append(leds);
    const t = { art, els, last: new Float32Array(geo.N).fill(-1) };
    targets.add(t);
    art._t = t;
    LED.kick();
    return art;
  }

  /* ---------------- the pattern engine ---------------- */
  const LED = (() => {
    let layers = new Map(), raf = 0, lastF = 0, force = 0;
    let V = null;
    const max = (i, v) => { if (v > V[i]) V[i] = v; };
    const fade = (t, at, d = 260) => t < at ? 0 : Math.pow(Math.max(0, 1 - (t - at) / d), 1.6);
    function play(name, fn, dur, opt) { layers.set(name, { fn, dur: dur || 0, t0: performance.now(), opt: opt || {} }); kick(); }
    function stop(name) { if (layers.delete(name)) kick(); }
    function has(name) { return layers.has(name); }
    function kick() { if (!raf) raf = requestAnimationFrame(tick); }
    function tick(now) {
      raf = 0;
      const geo = geometry();
      if (!V || V.length !== geo.N) V = new Float32Array(geo.N);
      if (now - lastF < 30 && layers.size) { raf = requestAnimationFrame(tick); return; }
      lastF = now;
      V.fill(0);
      const p = A ? P() : DEF, on = p.lines || force > now;
      layers.forEach((l, k) => {
        const t = now - l.t0;
        if (l.dur && t > l.dur) { layers.delete(k); return; }
        if (on || l.opt.always) l.fn(t, max, geo, l.opt);
      });
      const k = .25 + .75 * clamp(p.bright);
      let top = 0;
      for (let i = 0; i < geo.N; i++) { V[i] = clamp(V[i]) * k; if (V[i] > top) top = V[i]; }
      targets.forEach(t => {
        if (!t.art.isConnected) { targets.delete(t); return; }
        for (let i = 0; i < geo.N; i++) { const v = V[i]; if (Math.abs(v - t.last[i]) > .012) { t.els[i].style.opacity = v < .015 ? '0' : v.toFixed(3); t.last[i] = v; } }
      });
      const sp = stageOn() && stageOn().querySelector('.n26-spill');
      if (sp) { const sv = (top * .9).toFixed(2); if (sp._v !== sv) { sp.style.opacity = sv; sp._v = sv; } }
      if (layers.size) raf = requestAnimationFrame(tick);
    }
    const G = n => geometry().grp[n];
    const pick = (geo, g, i) => geo.grp[g][i];
    const hash = (a, b) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };
    const calm = () => !motionOK();
    /* notification patterns */
    const NOTIF = {
      orbit: { name: 'Orbit', dur: 1250, fn(t, m, geo) {
        const p = t / 620 * 12;
        geo.grp.o.forEach((ix, i) => { const x = p - i; if (x > 0) m(ix, x < 1 ? x : Math.max(0, 1 - (x - 1) / 3.2)); });
        const f = fade(t, 700, 420); geo.grp.b.forEach(ix => m(ix, f)); m(geo.grp.d[0], f);
      } },
      pulse: { name: 'Pulse', dur: 950, fn(t, m, geo) {
        const f = Math.max(fade(t, 0, 300), fade(t, 360, 520));
        [...geo.grp.o, ...geo.grp.b].forEach(ix => m(ix, f)); geo.grp.s.forEach(ix => m(ix, f * .5));
      } },
      scatter: { name: 'Scatter', dur: 900, fn(t, m, geo) {
        const fr = Math.floor(t / 55), out = t > 560 ? fade(t, 560, 340) : 1;
        for (let i = 0; i < geo.N - 1; i++) m(i, (calm() ? .7 : hash(i, fr) > .62 ? 1 : 0) * out);
      } },
      morse: { name: 'Morse', dur: 1300, fn(t, m, geo) {
        const on = [[0, 110], [220, 330], [440, 860]].some(([a, b]) => t >= a && t < b);
        const v = on ? 1 : 0;
        geo.grp.b.forEach(ix => m(ix, v)); m(geo.grp.d[0], v); geo.grp.k.forEach(ix => m(ix, v * .6));
      } },
    };
    /* ringtone patterns: one cycle (2.4 s) per ring, on the same beats as the ringtone */
    const BEATS = [0, 120, 240, 360, 720, 840, 960, 1200];
    const RING = {
      beat: { name: 'Beat', fn(t, m, geo) {
        BEATS.forEach((b, k) => { const f = fade(t, b, 210); if (!f) return; geo.grp[['o', 's', 'k', 'b'][k % 4]].forEach(ix => m(ix, f)); });
      } },
      sweep: { name: 'Sweep', fn(t, m, geo) {
        BEATS.forEach((b, k) => { if (t < b) return; const n = Math.ceil((k + 1) / 8 * 12), f = t > 1500 ? fade(t, 1500, 500) : 1; geo.grp.o.forEach((ix, i) => m(ix, i < n ? (i === n - 1 ? Math.max(.7, fade(t, b, 200)) : .55) * f : 0)); });
      } },
      strobe: { name: 'Strobe', fn(t, m, geo) {
        BEATS.forEach(b => { const f = fade(t, b, calm() ? 300 : 120); for (let i = 0; i < geo.N - 1; i++) m(i, f); });
      } },
    };
    function notif(style) { const s = NOTIF[style] || NOTIF.orbit; play('notif', s.fn, s.dur); }
    function ring(style) { const s = RING[style] || RING.beat; play('ring', s.fn, 2400); }
    function charge(level) {
      const L = clamp(level == null ? .86 : level);
      play('charge', (t, m, geo) => {
        const p = Math.min(L, t / 1300 * L) * 12, out = t > 3300 ? fade(t, 3300, 600) : 1;
        geo.grp.o.forEach((ix, i) => { let v = clamp(p - i); if (i === Math.ceil(L * 12) - 1 && t > 1300) v *= .55 + .45 * Math.abs(Math.cos((t - 1300) / 380)); m(ix, v * .95 * out); });
      }, 3900);
    }
    function volume(level) {
      play('vol', (t, m, geo) => { const out = t > 1300 ? fade(t, 1300, 400) : 1; geo.grp.s.forEach((ix, i) => m(ix, clamp(level * 8 - i) * out)); }, 1700);
    }
    function boot() {
      play('boot', (t, m, geo) => {
        const order = [...geo.grp.b, ...geo.grp.d, ...geo.grp.o, ...geo.grp.s, ...geo.grp.k];
        order.forEach((ix, n) => { const at = n * 38; if (t > at) m(ix, t < 1400 ? Math.max(.35, fade(t, at, 300)) : fade(t, 1400, 500)); });
      }, 1950, { always: true });
    }
    function quiet() {
      play('quiet', (t, m, geo) => { const p = 12 - t / 700 * 12; geo.grp.o.forEach((ix, i) => { const x = i - p; if (x > 0) m(ix, Math.max(0, 1 - x / 4) * (t > 900 ? fade(t, 900, 400) : 1)); }); m(geo.grp.d[0], fade(t, 200, 900)); }, 1400);
    }
    function capture() {
      play('cap', (t, m, geo) => { geo.grp.b.forEach(ix => m(ix, fade(t, 0, 420))); geo.grp.s.forEach((ix, i) => m(ix, fade(t, i * 35, 260))); }, 700);
    }
    return { play, stop, has, kick, notif, ring, charge, volume, boot, quiet, capture, NOTIF, RING, G, pick, fade, flash: () => { force = performance.now() + 2500; } };
  })();

  /* =====================================================================
     SOUNDS: the era speaks in its own dry blips (sfx.js n26-*), and every sound that means something
     also lights the strips. Flip to quiet keeps the lights and silences the sound.
     ===================================================================== */
  const SND = { tap: 'n26-tap', click: 'n26-tap', notify: 'n26-notify', unlock: 'n26-unlock', lock: 'n26-lock', charge: 'n26-charge', screenshot: 'n26-shutter',
    open: 'n26-open', close: 'n26-close', volume: 'n26-tap', 'ringtone-droid': 'n26-ring', 'startup-droid': 'n26-boot' };
  const HUSH = new Set(['notify', 'n26-notify', 'ringtone-droid', 'n26-ring', 'call-wait', 'n26-timer']);
  let quietOn = false;
  function wrapSfx() {
    const X = window.ErrorOSSfx;
    if (!X || X.__n26) return;
    const orig = X.play;
    X.play = function (name, o) {
      if (document.body.classList.contains('phone-' + ID)) {
        const p = P();
        if (name === 'ringtone-droid') LED.ring(p.ring);
        else if (name === 'call-connect' || name === 'call-end') LED.stop('ring');
        else if (name === 'charge' && p.charge) LED.charge(battLevel());
        if (quietOn && HUSH.has(name)) return;
        name = SND[name] || name;
      }
      return orig.call(this, name, o);
    };
    X.__n26 = true;
  }
  const battLevel = () => { const v = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--dv-batt')); if (!isNaN(v)) return v / 100; const t = document.querySelector('#phonestage .batt-pct'); return t ? (parseFloat(t.textContent) || 86) / 100 : .86; };

  /* =====================================================================
     NOTIFICATIONS: a new one lands on the lock screen and in the shade, and lights the back
     ===================================================================== */
  function pushNotif(n) {
    const screen = scr(); if (!screen) return;
    const { h, APPS, GLYPH } = A;
    const make = onLock => {
      const c = h('button', { class: 'p-notif n26-new', type: 'button', html: `<span class="pn-ic">${GLYPH[n.app] || ''}</span>` },
        h('span', { class: 'pn-body' }, h('span', { class: 'pn-head' }, h('small', { class: 'pn-app' }, (APPS[n.app] || {}).name || ''), h('small', { class: 'pn-when' }, 'now')), h('b', {}, n.title), h('span', { class: 'pn-text' }, n.text)));
      c.onclick = () => { if (onLock) A.Phone.unlock(); A.Phone.open(n.app); };
      return c;
    };
    const ll = screen.querySelector('.p-lock-notifs'), sl = screen.querySelector('.p-shade .p-notifs');
    if (ll) ll.prepend(make(true));
    if (sl) { const t = sl.querySelector('.pn-title'); t ? t.after(make(false)) : sl.prepend(make(false)); }
    LED.notif(P().notif);
    fx('notify', 'medium');
    const aod = screen.querySelector('.n26-aod'); if (aod && aod._sync) aod._sync();
  }

  /* =====================================================================
     FLIP: the phone turns over and shows its see-through back; face down + Flip to quiet = silent
     ===================================================================== */
  let flipBusy = false, demoT = 0, lastDemo = 0, dndWas = false;
  function flip(to) {
    const stage = stageOn(); if (!stage || flipBusy) return;
    const dev = stage.querySelector('.device'), on = to ?? !dev.classList.contains('n26-flipped');
    if (on === dev.classList.contains('n26-flipped')) return;
    fx('n26-flip', 'medium');
    const done = () => { flipBusy = false; afterFlip(on); };
    const btn = stage.querySelector('.n26-flipbtn'); if (btn) { btn.setAttribute('aria-pressed', String(on)); btn.querySelector('.fl-t').textContent = on ? 'Flip to front' : 'Flip phone'; }
    if (!motionOK() || !dev.animate) { dev.classList.toggle('n26-flipped', on); done(); return; }
    flipBusy = true;
    const base = dev.style.transform || 'perspective(1400px)';
    const pers = /perspective/.test(base) ? base : 'perspective(1400px) ' + base;
    const a = dev.animate([{ transform: pers + ' rotateY(0deg)' }, { transform: pers + ' rotateY(90deg) scale(.96)' }], { duration: 230, easing: 'cubic-bezier(.45,0,1,.7)', fill: 'forwards' });
    a.onfinish = () => {
      dev.classList.toggle('n26-flipped', on);
      const b = dev.animate([{ transform: pers + ' rotateY(-90deg) scale(.96)' }, { transform: pers + ' rotateY(0deg)' }], { duration: 330, easing: 'cubic-bezier(.1,.7,.3,1)' });
      a.cancel();
      b.onfinish = done; b.oncancel = done;
    };
  }
  function afterFlip(down) {
    const stage = stageOn(); if (!stage) return;
    const screen = stage.querySelector('.screen'), p = P();
    clearTimeout(demoT);
    if (down) {
      if (p.quiet) setQuiet(true);
      LED.flash();
      /* a little later, a message arrives: the strips light up */
      if (Date.now() - lastDemo > 20000) demoT = setTimeout(() => { if (stageOn() && stage.querySelector('.n26-flipped')) { lastDemo = Date.now(); pushNotif({ app: 'messages', title: 'Ada', text: 'Turned it over? Nice lights.' }); } }, 2600);
    } else {
      if (quietOn) { setQuiet(false); A.toast('Flip to quiet: sound back on'); }
      const fb = screen && screen.querySelector('.n26-flipback'); if (fb) fb.blur();
    }
  }
  function setQuiet(on) {
    const screen = scr(); if (!screen || on === quietOn) return;
    quietOn = on;
    const dnd = screen.querySelector('.qtile[data-k="moon"]');
    if (on) { dndWas = !!(dnd && dnd.classList.contains('on')); if (dnd && !dndWas) dnd.click(); LED.quiet(); }
    else if (dnd && !dndWas && dnd.classList.contains('on')) dnd.click();
    stageOn().classList.toggle('n26-quiet', on);
    const chip = stageOn().querySelector('.n26-backchip'); if (chip) chip.classList.toggle('on', on);
  }

  function buildBack(stage) {
    const { h } = A;
    const back = h('div', { class: 'n26-back' },
      buildArt('n26-devart'),
      h('span', { class: 'n26-backchip', 'aria-hidden': 'true', html: dm('QUIET') }),
      h('button', { class: 'n26-flipback', type: 'button', 'aria-label': 'Flip the phone back to the screen', onclick: () => flip(false) }, h('span', { html: IC.flip }), 'Flip to front'));
    stage.querySelector('.device').append(back);
    { const dv = stage.querySelector('.device'); dv.parentNode.insertBefore(h('div', { class: 'n26-spill', 'aria-hidden': 'true' }), dv); }
    const btn = h('button', { class: 'n26-flipbtn', type: 'button', 'aria-pressed': 'false', title: 'Turn the phone over (F)', onclick: () => flip() },
      h('span', { class: 'fl-ic', html: IC.flip }), h('span', { class: 'fl-t' }, 'Flip phone'), h('small', {}, 'see the Light Lines'));
    stage.append(btn);
  }

  /* =====================================================================
     LOCK SCREEN, FINGERPRINT, ALWAYS-ON DISPLAY
     ===================================================================== */
  const ticks = [];
  function tickAll() { const s = stageOn(); if (!s) return; ticks.forEach(f => { try { f(); } catch (_) { /* a part was rebuilt */ } }); }
  function fingerprint(btn, done) {
    if (btn.classList.contains('n26-scan')) return;
    btn.classList.add('n26-scan'); fx('n26-scan', 'light');
    setTimeout(() => { btn.classList.add('n26-ok'); fx('unlock', 'success'); setTimeout(() => { btn.classList.remove('n26-scan', 'n26-ok'); done(); }, motionOK() ? 170 : 0); }, motionOK() ? 380 : 0);
  }
  function dressLock(stage, screen) {
    const { h, $, Phone } = A;
    const lock = $('.p-lock', screen);
    const date = h('div', { class: 'n26-ldate' }, shortDate());
    const clock = dmEl(hhmm(), 'n26-lclock');
    const wx = h('div', { class: 'n26-lwx' }, h('span', { html: dm('☀') }), h('span', {}, '21°  CLEAR'));
    lock.insertBefore(h('div', { class: 'n26-lk' }, date, clock, wx), $('.p-lock-time', lock));
    ticks.push(() => { setDm(clock, hhmm()); date.textContent = shortDate(); });
    const left = $('.la-left', lock);
    if (left) left.replaceWith(h('button', { class: 'p-lock-act la-left', type: 'button', 'data-k': 'torch', 'aria-label': 'Torch', html: IC.torch, onclick: e => { e.stopPropagation(); const t = $('.qtile[data-k="torch"]', screen); if (t) t.click(); } }));
    const right = $('.la-right', lock); if (right) right.innerHTML = IC.cam;
    const hint = $('.p-lock-hint', lock);
    if (hint) { hint.innerHTML = `<i class="fp-ring"></i>${IC.finger}<span>Touch to unlock</span>`; hint.setAttribute('aria-label', 'Unlock with fingerprint'); }
    lock.addEventListener('pointerdown', e => {
      const fp = e.target.closest('.p-lock-hint'); if (!fp || e.button > 0) return;
      e.preventDefault(); e.stopImmediatePropagation();
      fingerprint(fp, () => Phone.unlock());
    }, true);
    lock.addEventListener('click', e => {
      const fp = e.target.closest('.p-lock-hint'); if (!fp) return;
      e.stopImmediatePropagation(); e.preventDefault();
      if (e.detail === 0) fingerprint(fp, () => Phone.unlock());
    }, true);
    /* the lock clock and notifications in monochrome */
    A.$$('.p-notif', screen).forEach(n => { const id = Object.keys(A.APPS).find(k => A.APPS[k].name === ($('.pn-app', n) || {}).textContent); if (id) $('.pn-ic', n).innerHTML = A.GLYPH[id] || ''; });
  }

  function aodOn(stage, screen) {
    if (screen.querySelector('.n26-aod')) return;
    const { h, Phone } = A, p = P();
    Phone.relock();
    hideVol();
    const clock = dmEl(hhmm(), 'aod-clock'), date = h('div', { class: 'aod-date' }, shortDate());
    const ics = h('div', { class: 'aod-ics' }), chg = h('div', { class: 'aod-chg' });
    const fp = h('button', { type: 'button', class: 'aod-fp', 'aria-label': 'Unlock with fingerprint', html: IC.finger });
    const aod = h('div', { class: 'n26-aod' + (p.aod ? '' : ' blank'), role: 'button', tabindex: '0', 'aria-label': 'Screen off. Tap to wake' }, clock, date, ics, chg, fp);
    const sync = () => {
      setDm(clock, hhmm()); date.textContent = shortDate();
      const apps = [...new Set([...screen.querySelectorAll('.p-lock-notifs .p-notif .pn-ic')].map(x => x.innerHTML))].filter(Boolean).slice(0, 4);
      ics.replaceChildren(...apps.map(s => h('i', { html: s })));
      const c = document.documentElement.classList.contains('dv-charging');
      chg.textContent = c ? 'CHARGING · ' + Math.round(battLevel() * 100) + '%' : '';
    };
    aod._sync = sync; sync();
    const iv = setInterval(() => { if (!aod.isConnected) return clearInterval(iv); sync(); }, 10000);
    const wake = unlockToo => {
      if (aod.classList.contains('out')) return;
      aod.classList.add('out'); clearInterval(iv); stage.classList.remove('n26-off');
      if (unlockToo) Phone.unlock(); else fx('tap', 'light');
      setTimeout(() => aod.remove(), 380);
    };
    aod._wake = wake;
    aod.addEventListener('pointerdown', e => { e.stopPropagation(); if (e.target.closest('.aod-fp')) { e.preventDefault(); fingerprint(fp, () => wake(true)); } }, true);
    aod.addEventListener('click', e => { e.stopPropagation(); if (!e.target.closest('.aod-fp')) wake(false); else if (e.detail === 0) fingerprint(fp, () => wake(true)); });
    aod.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); wake(false); } });
    screen.append(aod);
    stage.classList.add('n26-off');
    fx('lock', 'heavy');
    requestAnimationFrame(() => aod.focus({ preventScroll: true }));
  }
  function powerKey() { const stage = stageOn(), screen = scr(); if (!screen) return; const aod = screen.querySelector('.n26-aod'); if (aod) aod._wake(false); else aodOn(stage, screen); }

  /* =====================================================================
     HOME: monochrome icons, dot-matrix widgets, big icons and big folders, a second page
     ===================================================================== */
  function appIc(id, i) {
    const { h, APPS, ICON, GLYPH, Phone } = A;
    if (!APPS[id]) return null;
    const b = h('button', { class: 'p-app-ic', type: 'button', 'data-app': id, style: { '--i': i || 0, '--c': APPS[id].c }, 'aria-label': APPS[id].name },
      h('span', { class: 'ic', html: `<i class="art">${ICON[id]}</i><i class="gl">${GLYPH[id] || ICON[id]}</i>` }), h('span', { class: 'lbl' }, APPS[id].name));
    b.onclick = () => Phone.open(id, null, b);
    return b;
  }
  /* the colour icon pack: full-colour tiles, laid under the glyph and shown when the pack is on */
  function dressIcons(root) {
    const T = window.ErrorOSIcons;
    (root.matches && root.matches('.p-app-ic[data-app] .ic') ? [root] : root.querySelectorAll ? root.querySelectorAll('.p-app-ic[data-app] .ic') : []).forEach(ic => {
      if (ic.querySelector(':scope > .n26-col')) return;
      const id = ic.closest('[data-app]').dataset.app;
      const tile = T && T.render ? T.render(id, 'flat') : '';
      ic.insertAdjacentHTML('afterbegin', `<i class="n26-col" aria-hidden="true">${tile || `<span style="background:${(A.APPS[id] || {}).c || '#444'}"></span>`}</i>`);
    });
  }
  function applyLook(stage) {
    const p = P();
    stage.classList.toggle('n26-colour', p.pack === 'colour');
    stage.classList.toggle('n26-nonames', !p.names);
    stage.classList.toggle('n26-plainwall', p.wall === 'black');
    stage.classList.toggle('n26-gridwall', p.wall === 'grid');
    A.$$('.p-pages .p-app-ic[data-app]', stage).forEach(b => b.classList.toggle('n26-big', p.big.includes(b.dataset.app)));
    A.$$('.n26-folder', stage).forEach(f => f.classList.toggle('n26-bigf', !!p.bigFolder));
  }
  const steps = () => { const d = new Date(), m = d.getHours() * 60 + d.getMinutes(); return Math.round(Math.min(1, m / 1260) * 8400 + (d.getDate() * 37) % 300); };
  function widgets(screen) {
    const { h, Phone } = A;
    const tap = (id, el) => () => Phone.open(id, null, el);
    /* clock: a black circle, hours over minutes, one red dot */
    const ch = h('span', { class: 'wc-h' }), cm = h('span', { class: 'wc-m' });
    const clock = h('button', { class: 'n26-w n26-wclock', type: 'button', 'aria-label': 'Clock' }, h('i', { class: 'wc-red' }), ch, cm);
    clock.onclick = tap('clock', clock);
    /* weather */
    const wx = h('button', { class: 'n26-w n26-wwx', type: 'button', 'aria-label': 'Weather' },
      h('span', { class: 'ww-ic', html: dm('☀', { grid: true }) }), h('span', { class: 'ww-t' }), h('small', { class: 'ww-c' }, 'CLEAR · H 24° L 15°'));
    wx.onclick = tap('weather', wx);
    /* battery: a meter of dots */
    const bat = h('button', { class: 'n26-w n26-wbat', type: 'button', 'aria-label': 'Battery' }, h('span', { class: 'wb-g' }), h('span', { class: 'wb-p' }));
    bat.onclick = () => openSettings('battery');
    /* pedometer */
    const st = h('button', { class: 'n26-w n26-wsteps', type: 'button', 'aria-label': 'Steps today' }, h('small', {}, 'STEPS'), h('span', { class: 'ws-n' }), h('span', { class: 'ws-g' }));
    st.onclick = () => stepsSheet();
    /* photo */
    const ph = h('button', { class: 'n26-w n26-wphoto', type: 'button', 'aria-label': 'Photos' }, h('span', { class: 'wp-img' }), h('small', { class: 'wp-t' }, 'MEMORIES'));
    ph.onclick = tap('photos', ph);
    let lastB = -1, lastSteps = -1;
    const paint = () => {
      const t = hhmm();
      setDm(ch, t.slice(0, 2)); setDm(cm, t.slice(3));
      const d = new Date(), temp = Math.round(19.5 + 4.5 * Math.sin((d.getHours() - 9) / 24 * Math.PI * 2)), night = d.getHours() < 6 || d.getHours() > 20;
      setDm(wx.querySelector('.ww-t'), temp + '°');
      const icn = night ? '☾' : '☀'; if (wx._ic !== icn) { wx._ic = icn; wx.querySelector('.ww-ic').innerHTML = dm(icn, { grid: true }); }
      const b = Math.round(battLevel() * 100);
      if (b !== lastB) { lastB = b; const lit = Math.round(b / 10); bat.querySelector('.wb-g').innerHTML = dotGrid(11, 5, (x, y) => x === 10 ? (y > 0 && y < 4 ? 1 : 0) : x < lit ? 1 : 0, 'wb-dots'); setDm(bat.querySelector('.wb-p'), b + '%'); }
      const s = steps();
      if (s !== lastSteps) { lastSteps = s; setDm(st.querySelector('.ws-n'), String(s)); const k = Math.round(s / 8000 * 10); st.querySelector('.ws-g').innerHTML = dotGrid(10, 1, x => x < k ? 1 : 0, 'ws-dots'); }
    };
    paint(); ticks.push(paint);
    /* the newest photo, else an original dot picture */
    try {
      const fs = A.FS.all(), last = Object.keys(fs).filter(n => fs[n].type === 'image').sort((a, b) => (fs[b].t || 0) - (fs[a].t || 0))[0];
      if (last && window.ErrorOSDevice) ErrorOSDevice.posterUrl(last).then(u => { if (u) { ph.querySelector('.wp-img').style.backgroundImage = `url("${u}")`; ph.classList.add('has'); } }).catch(() => {});
    } catch (_) { /* no files yet */ }
    return { clock, wx, bat, st, ph };
  }
  function folderEl(name, ids) {
    const { h } = A;
    const f = h('div', { class: 'n26-folder p-app-ic' + (P().bigFolder ? ' n26-bigf' : ''), role: 'group', 'aria-label': name + ' folder', 'data-folder': name });
    const bg = h('button', { class: 'n26-fbg', type: 'button', 'aria-label': 'Open folder ' + name, onclick: () => openFolder(name, ids) });
    const grid = h('span', { class: 'n26-fgrid' }, ids.slice(0, 4).map(id => {
      const b = appIc(id); b.classList.add('n26-fmini'); b.tabIndex = -1;
      b.onclick = e => { if (!f.classList.contains('n26-bigf')) { e.stopPropagation(); openFolder(name, ids); return; } A.Phone.open(id, null, b); };
      return b;
    }));
    f.append(bg, h('span', { class: 'ic n26-fic' }, grid), h('span', { class: 'lbl' }, name));
    return f;
  }
  function dressHome(stage, screen) {
    const { h, $, Phone } = A;
    const home = $('.p-home', screen), pages = $('.p-pages', home), g1 = $('.p-grid', pages), dots = $('.p-dots', home);
    const W = widgets(screen);
    g1.prepend(W.clock, W.wx, W.bat, W.st);
    g1.classList.add('n26-p1');
    let n = 20;
    const g2 = h('div', { class: 'p-grid n26-p2' }, W.ph, appIc('space', n++), appIc('lines', n++), appIc('notepad', n++),
      folderEl('Tools', ['files', 'calc', 'terminal', 'paint']), appIc('mail', n++), appIc('mines', n++), appIc('about', n++));
    pages.append(g2);
    if (dots) dots.append(h('i'));
    /* search pill above the dock */
    const search = $('.p-search', home);
    if (search) { search.innerHTML = `<span class="ps-g">${IC.search}</span><span class="ps-txt">Search</span><span class="ps-dot"></span>`; search.onclick = () => { Phone.toggleDrawer(true); setTimeout(() => { const q = $('.dr-search', screen); if (q) q.focus(); }, 300); }; }
    dressIcons(home);
    /* swipe up on home: the app drawer; swipe down: the shade */
    let g = null, eat = false;
    home.addEventListener('pointerdown', e => { eat = false; if (e.button > 0 || e.target.closest('input')) { g = null; return; } g = { x: e.clientX, y: e.clientY }; });
    home.addEventListener('pointermove', e => { if (g && Math.abs(e.clientY - g.y) > 12 && Math.abs(e.clientY - g.y) > Math.abs(e.clientX - g.x)) eat = true; });
    home.addEventListener('pointerup', e => {
      if (!g) return; const dy = e.clientY - g.y, dx = e.clientX - g.x; g = null;
      if (!stage.classList.contains('on-home') || Math.abs(dx) > Math.abs(dy)) return;
      if (dy < -60) Phone.toggleDrawer(true); else if (dy > 60) Phone.toggleShade(true);
    });
    home.addEventListener('click', e => { if (eat) { eat = false; e.stopImmediatePropagation(); e.preventDefault(); } }, true);
    longPress(stage, home);
  }
  function longPress(stage, home) {
    const { Menu, Phone } = A;
    let t = 0, x0 = 0, y0 = 0, fired = false;
    home.addEventListener('pointerdown', e => {
      if (e.button > 0 || !stage.classList.contains('on-home')) return;
      fired = false; x0 = e.clientX; y0 = e.clientY;
      const ic = e.target.closest('.p-pages .p-app-ic[data-app]:not(.n26-fmini), .n26-folder'), w = e.target.closest('.n26-w');
      if (e.target.closest('.p-search, input, .p-dock')) return;
      clearTimeout(t);
      t = setTimeout(() => {
        fired = true; fx('n26-tap', 'medium');
        if (ic && ic.classList.contains('n26-folder')) {
          const big = P().bigFolder, r = ic.getBoundingClientRect();
          Menu.open([{ label: big ? 'Small folder' : 'Big folder', icon: big ? IC.small : IC.big, act: () => { setP('bigFolder', !big); applyLook(stage); fx('n26-glitch'); } },
            { label: 'Open folder', icon: IC.chev, act: () => openFolder(ic.dataset.folder, null) }], r.left, r.bottom + 6, { cls: 'phone-menu n26-pop' });
        } else if (ic) {
          const id = ic.dataset.app, big = ic.classList.contains('n26-big'), r = ic.getBoundingClientRect();
          Menu.open([{ label: big ? 'Small icon' : 'Big icon', icon: big ? IC.small : IC.big, act: () => { const b = P().big.filter(x => x !== id); if (!big) b.push(id); setP('big', b); applyLook(stage); fx('n26-glitch'); } },
            { label: 'App info', icon: IC.info, act: () => Phone.open('settings') }], Math.min(r.left, innerWidth - 220), r.bottom + 6, { cls: 'phone-menu n26-pop' });
        } else {
          Menu.open([{ label: 'Home & style', icon: IC.brush, act: () => openSettings('home') }, { label: 'Light Lines', icon: IC.lines, act: () => Phone.open('lines') }, { label: 'Settings', icon: IC.gear, act: () => Phone.open('settings') }],
            Math.min(e.clientX, innerWidth - 220), e.clientY + 8, { cls: 'phone-menu n26-pop' });
        }
        if (w) w.blur();
      }, 480);
    });
    const cancel = () => clearTimeout(t);
    home.addEventListener('pointermove', e => { if (Math.hypot(e.clientX - x0, e.clientY - y0) > 10) cancel(); });
    ['pointerup', 'pointercancel', 'pointerleave'].forEach(ev => home.addEventListener(ev, cancel));
    home.addEventListener('click', e => { if (fired) { fired = false; e.stopImmediatePropagation(); e.preventDefault(); } }, true);
    home.addEventListener('contextmenu', e => e.preventDefault());
  }

  /* ---------------- sheets (folder, steps) and the overlay stack ---------------- */
  const sheets = [];
  function sheet(title, body, cls) {
    const screen = scr(); if (!screen) return null;
    const { h } = A;
    const close = () => { const i = sheets.indexOf(el); if (i >= 0) sheets.splice(i, 1); el.classList.add('out'); fx('close'); setTimeout(() => el.remove(), 260); };
    const el = h('div', { class: 'n26-sheet ' + (cls || ''), role: 'dialog', 'aria-label': title },
      h('div', { class: 'sh-bg', onclick: () => close() }),
      h('div', { class: 'sh-card n26-in' }, h('div', { class: 'sh-head' }, dmEl(title, 'sh-t'), h('button', { class: 'sh-x', type: 'button', 'aria-label': 'Close', html: IC.back, onclick: () => close() })), body));
    el._close = close;
    screen.insertBefore(el, screen.querySelector('.p-status'));
    sheets.push(el); fx('open');
    return el;
  }
  const closeSheets = () => { while (sheets.length) sheets[sheets.length - 1]._close(); };
  function openFolder(name, ids) {
    ids = ids || ['files', 'calc', 'terminal', 'paint'];
    const { h } = A;
    const grid = h('div', { class: 'sh-grid' }, ids.map((id, i) => { const b = appIc(id, i); b.style.opacity = 1; b.style.transform = 'none'; const o = b.onclick; b.onclick = e => { closeSheets(); o(e); }; return b; }));
    dressIcons(grid);
    sheet(name, grid, 'n26-fsheet');
  }
  function stepsSheet() {
    const { h } = A, d = new Date(), hr = d.getHours();
    const bars = [...Array(12)].map((_, i) => { const x = i * 2; return x > hr ? 0 : Math.round(3 + 6 * Math.abs(Math.sin((x + 3) * 1.7)) * (x > 6 && x < 22 ? 1 : .2)); });
    const g = dotGrid(12, 9, (x, y) => 8 - y < bars[x] ? 1 : 0, 'st-graph');
    const s = steps();
    sheet('Steps', h('div', { class: 'st-body' }, h('div', { class: 'st-big' }, dmEl(String(s), 'st-n'), h('small', {}, 'OF 8000 · ' + (s * .00072).toFixed(1) + ' KM')), h('div', { class: 'st-g', html: g }), h('div', { class: 'st-ax' }, h('small', {}, '00'), h('small', {}, '12'), h('small', {}, '24'))), 'n26-ssheet');
  }

  /* =====================================================================
     APP DRAWER: search on top, monochrome icons, names can be hidden; the era's own apps are in it too
     ===================================================================== */
  function dressDrawer(screen) {
    const { $, h } = A;
    const dr = $('.p-drawer', screen); if (!dr) return;
    const q = $('.dr-search', dr), grid = $('.dr-grid', dr);
    q.placeholder = 'Search apps';
    const wrap = h('label', { class: 'n26-drsearch', html: IC.search });
    q.before(wrap); wrap.append(q);
    wrap.append(h('button', { class: 'n26-drmore', type: 'button', 'aria-label': 'Drawer settings', html: IC.dots, onclick: e => { const r = e.currentTarget.getBoundingClientRect(); const p = P();
      A.Menu.open([{ label: p.names ? 'Hide app names' : 'Show app names', act: () => { setP('names', !p.names); applyLook(stageOn()); } }, { label: p.pack === 'colour' ? 'Monochrome icons' : 'Colour icons', act: () => { setP('pack', p.pack === 'colour' ? 'mono' : 'colour'); applyLook(stageOn()); } }, { label: 'Home & style', act: () => openSettings('home') }], r.right - 210, r.bottom + 4, { cls: 'phone-menu n26-pop' }); } }));
    const extras = () => {
      const want = ['space', 'lines'].filter(id => A.APPS[id] && A.APPS[id].name.toLowerCase().includes(q.value.toLowerCase()));
      want.forEach(id => { if (!grid.querySelector(`[data-app="${id}"]`)) grid.append(appIc(id)); });
      [...grid.children].sort((a, b) => (a.getAttribute('aria-label') || '').localeCompare(b.getAttribute('aria-label') || '')).forEach(c => grid.append(c));
      [...grid.children].forEach((c, i) => c.style.setProperty('--i', i));
      dressIcons(grid);
      grid.classList.toggle('empty', !grid.children.length);
    };
    q.addEventListener('input', extras); extras();
    q.addEventListener('keydown', e => { if (e.key === 'Enter') { const f = grid.querySelector('.p-app-ic'); if (f) f.click(); } });
  }

  /* =====================================================================
     QUICK SETTINGS: dot clock header, pill tiles, a dotted brightness slider
     ===================================================================== */
  function tileState(t) {
    const k = t.dataset.k, on = t.classList.contains('on'), s = t.querySelector('.t-state');
    if (s) s.textContent = k === 'wifi' ? (on ? 'ErrorOS' : 'Off') : k === 'bt' ? (on ? 'Bud · 3' : 'Off') : on ? 'On' : 'Off';
  }
  function dressShade(stage, screen) {
    const { $, $$, h, Phone } = A;
    const shade = $('.p-shade', screen); if (!shade) return;
    const head = $('.qs-head', shade), tiles = $('.qs-tiles', shade), bright = $('.qs-bright', shade), notifs = $('.p-notifs', shade);
    const clk = dmEl(hhmm(), 'n26-qclock');
    ticks.push(() => setDm(clk, hhmm()));
    const gear = $('.qs-gear', head); gear.innerHTML = IC.gear;
    head.prepend(clk);
    head.append(h('button', { class: 'n26-qpw', type: 'button', 'aria-label': 'Power menu', html: IC.power, onclick: e => { const r = e.currentTarget.getBoundingClientRect();
      A.Menu.open([{ label: 'Screen off', act: () => { Phone.toggleShade(false); powerKey(); } }, { label: 'Restart', act: () => A.start(ID) }, { label: 'Lock', act: () => Phone.relock() }], r.right - 180, r.bottom + 6, { cls: 'phone-menu n26-pop' }); } }), gear);
    $$('.qtile', tiles).forEach(t => {
      const d = TILE[t.dataset.k]; if (!d) return;
      $('.t-label', t).textContent = d[0]; $('.t-ic', t).innerHTML = d[1];
      t.setAttribute('aria-label', d[0]); t.title = d[0];
      if (t.dataset.k === 'wifi' || t.dataset.k === 'bt') t.classList.add('n26-wide');
      tileState(t);
      t.addEventListener('click', () => { tileState(t); fx('n26-tap', 'light'); if (t.dataset.k === 'moon') stage.classList.toggle('n26-dnd', t.classList.contains('on')); });
    });
    /* our own tiles: Light Lines on/off and the Space Key */
    const ll = h('button', { class: 'qtile' + (P().lines ? ' on' : ''), type: 'button', 'data-k': 'lines', 'aria-label': 'Light Lines', title: 'Light Lines', 'aria-pressed': String(P().lines), html: `<span class="t-ic">${IC.lines}</span>` }, h('span', { class: 't-label' }, 'Light Lines'), h('small', { class: 't-state' }, P().lines ? 'On' : 'Off'));
    ll.onclick = () => { const v = !P().lines; setP('lines', v); syncLinesTiles(); fx('n26-tap', 'light'); if (v) LED.notif(P().notif); };
    let hold = 0;
    ll.addEventListener('pointerdown', () => { clearTimeout(hold); hold = setTimeout(() => { ll._held = true; Phone.toggleShade(false); Phone.open('lines'); }, 520); });
    ['pointerup', 'pointerleave', 'pointercancel'].forEach(ev => ll.addEventListener(ev, () => clearTimeout(hold)));
    ll.addEventListener('click', e => { if (ll._held) { ll._held = false; e.stopImmediatePropagation(); } }, true);
    const sp = h('button', { class: 'qtile', type: 'button', 'data-k': 'space', 'aria-label': 'Save to Space', title: 'Save to Space', html: `<span class="t-ic">${IC.space}</span>` }, h('span', { class: 't-label' }, 'Space'), h('small', { class: 't-state' }, 'Capture'));
    sp.onclick = () => { Phone.toggleShade(false); setTimeout(() => capture(), 420); };
    tiles.append(ll, sp);
    /* brightness: unlit dots, lit up to the level */
    const range = $('input', bright);
    bright.replaceChildren(h('span', { class: 'n26-bdots' }), h('span', { class: 'n26-bfill' }), h('span', { class: 't-ic', html: IC.sun }), range);
    const setB = () => bright.style.setProperty('--p', ((range.value - range.min) / (range.max - range.min)).toFixed(3));
    range.addEventListener('input', setB); setB();
    const clear = $('.pn-clear', notifs);
    if (clear) notifs.append(h('div', { class: 'n26-nfoot' }, h('button', { class: 'n26-manage', type: 'button', onclick: () => Phone.open('settings') }, 'Manage'), clear));
    const t = $('.pn-title', notifs); if (t) t.replaceWith(dmEl('NOTIFICATIONS', 'pn-title'));
  }
  function syncLinesTiles() {
    const on = P().lines;
    A.$$('#phonestage .qtile[data-k="lines"]').forEach(t => { t.classList.toggle('on', on); t.setAttribute('aria-pressed', String(on)); const s = t.querySelector('.t-state'); if (s) s.textContent = on ? 'On' : 'Off'; });
    A.$$('#phonestage .n26-llmaster input').forEach(i => { i.checked = on; });
  }

  /* =====================================================================
     VOLUME: the keys on the frame (left side) or + / - on the keyboard; the spine strip shows the level
     ===================================================================== */
  let volEl = null, volT = 0, ringMode = 'ring';
  const volLevel = () => document.body.classList.contains('muted') ? 0 : A.store.get('vol', 60);
  function hideVol() { clearTimeout(volT); if (!volEl) return; const v = volEl; volEl = null; v.classList.add('out'); setTimeout(() => v.remove(), 260); }
  function paintVol() {
    if (!volEl) return; const v = volLevel();
    volEl.style.setProperty('--v', (v / 100).toFixed(3));
    volEl.querySelector('.nv-track').setAttribute('aria-valuenow', v);
    volEl.querySelector('.nv-ic').innerHTML = v ? IC.vol : IC.volOff;
    volEl.querySelector('.nv-mode').innerHTML = IC[ringMode === 'ring' ? 'ring' : ringMode === 'vib' ? 'vib' : 'mute'];
    volEl.querySelector('.nv-n').innerHTML = dm(String(Math.round(v / 100 * 15)));
  }
  function setVol(v, quietSet) {
    v = Math.round(clamp(v, 0, 100));
    A.store.set('vol', v); document.body.classList.toggle('muted', v === 0);
    paintVol();
    if (P().vol) LED.volume(v / 100);
    if (!quietSet) fx(v ? 'volume' : null, 'select');
  }
  function showVol() {
    const screen = scr(); if (!screen) return null;
    const keep = () => { clearTimeout(volT); volT = setTimeout(hideVol, 2600); };
    if (volEl && volEl.isConnected) { keep(); return volEl; }
    const { h } = A;
    const track = h('div', { class: 'nv-track', role: 'slider', tabindex: '0', 'aria-label': 'Media volume', 'aria-valuemin': '0', 'aria-valuemax': '100', 'aria-orientation': 'vertical' }, h('i', { class: 'nv-fill' }), h('span', { class: 'nv-ic' }));
    volEl = h('div', { class: 'n26-vol', role: 'group', 'aria-label': 'Volume' },
      h('span', { class: 'nv-n' }),
      h('button', { class: 'nv-mode', type: 'button', 'aria-label': 'Ringer mode', onclick: () => { ringMode = ringMode === 'ring' ? 'vib' : ringMode === 'vib' ? 'mute' : 'ring'; fx('n26-tap', ringMode === 'vib' ? [0, 60, 40, 60] : 'select'); paintVol(); keep(); } }),
      track,
      h('button', { class: 'nv-more', type: 'button', 'aria-label': 'Sound settings', html: IC.dots, onclick: () => { hideVol(); openSettings('sound'); } }));
    const fromPt = e => { const r = track.getBoundingClientRect(); return (r.bottom - e.clientY) / r.height * 100; };
    track.addEventListener('pointerdown', e => {
      e.stopPropagation(); e.preventDefault(); try { track.setPointerCapture(e.pointerId); } catch (_) { /* gone */ }
      volEl.classList.add('drag'); setVol(fromPt(e), true); clearTimeout(volT);
      const mv = ev => setVol(fromPt(ev), true);
      const up = () => { track.removeEventListener('pointermove', mv); track.removeEventListener('pointerup', up); track.removeEventListener('pointercancel', up); if (volEl) volEl.classList.remove('drag'); fx('volume', 'select'); keep(); };
      track.addEventListener('pointermove', mv); track.addEventListener('pointerup', up); track.addEventListener('pointercancel', up);
    });
    track.addEventListener('keydown', e => { const k = { ArrowUp: 1, ArrowRight: 1, ArrowDown: -1, ArrowLeft: -1 }[e.key]; if (k) { e.preventDefault(); volStep(k); } if (e.key === 'Escape') hideVol(); });
    volEl.addEventListener('pointerdown', e => e.stopPropagation());
    screen.append(volEl); paintVol(); keep();
    requestAnimationFrame(() => volEl && volEl.classList.add('in'));
    return volEl;
  }
  function volStep(d) { if (!showVol()) return; const cur = Math.round(volLevel() / 100 * 15); setVol(clamp(cur + d, 0, 15) / 15 * 100); }

  /* =====================================================================
     SPACE KEY: press = save the screen into Space; hold = record a voice note
     ===================================================================== */
  const SHOTS = new Map(); /* id -> live copy of the screen (this session) */
  const spaceItems = () => A.store.get('n26.space', []);
  const saveItems = l => { A.store.set('n26.space', l.slice(0, 40)); document.dispatchEvent(new CustomEvent('n26:space')); };
  function where(screen) {
    const s = stageOn();
    if (!s || s.classList.contains('on-lock')) return 'Lock screen';
    const v = screen.querySelector('.p-appview:not(.closing)');
    if (v) return (v.querySelector('.ab-title') || {}).textContent || 'App';
    if (s.classList.contains('on-drawer')) return 'App drawer';
    return 'Home screen';
  }
  function capture() {
    const screen = scr(); if (!screen) return;
    const { h } = A, p = P();
    if (!p.spaceKey) { A.toast('Space Key is off in Settings'); return; }
    const copy = screen.cloneNode(true);
    copy.querySelectorAll('.n26-sheet, .n26-flash, .n26-chip, .toast, .n26-vol, .menu-list, script').forEach(x => x.remove());
    copy.querySelectorAll('iframe, video, canvas, audio').forEach(x => x.replaceWith(h('div', { style: { background: '#111', width: '100%', height: '100%' } })));
    copy.querySelectorAll('[id]').forEach(x => x.removeAttribute('id'));
    copy.classList.add('n26-shotcopy'); copy.setAttribute('aria-hidden', 'true'); copy.inert = true;
    const item = { id: 'c' + Date.now().toString(36), kind: 'shot', t: Date.now(), title: where(screen), note: '' };
    SHOTS.set(item.id, copy);
    saveItems([item, ...spaceItems()]);
    screen.append(h('div', { class: 'n26-flash' })); setTimeout(() => { const f = screen.querySelector('.n26-flash'); if (f) f.remove(); }, 520);
    fx('screenshot', 'medium'); LED.capture();
    chip(`Saved to Space · ${item.title}`, item);
  }
  function chip(text, item) {
    const screen = scr(); if (!screen) return;
    const { h } = A;
    const old = screen.querySelector('.n26-chip'); if (old) old.remove();
    const c = h('div', { class: 'n26-chip', role: 'status' }, h('span', { class: 'cp-ic', html: item.kind === 'voice' ? IC.mic : IC.space }), h('span', { class: 'cp-t' }, text),
      h('button', { type: 'button', onclick: () => { c.remove(); A.Phone.open('space'); } }, 'Open'));
    screen.append(c); setTimeout(() => c.classList.add('out'), 2600); setTimeout(() => c.remove(), 3000);
  }
  let rec = null;
  async function recStart() {
    const screen = scr(); if (!screen || rec) return;
    if (!P().spaceKey) { A.toast('Space Key is off in Settings'); return; }
    const { h } = A;
    const bars = h('span', { class: 'rc-bars' }, [...Array(14)].map(() => h('i')));
    const time = h('b', {}, '0:00');
    const ui = h('div', { class: 'n26-rec', role: 'status', 'aria-label': 'Recording a voice note' }, h('i', { class: 'rc-dot' }), h('span', {}, 'REC'), time, bars, h('small', {}, 'Release to save'));
    screen.append(ui);
    rec = { t0: Date.now(), ui, wave: [], stream: null, mr: null, chunks: [], an: null };
    fx('n26-rec', 'medium');
    LED.play('rec', (t, m, geo) => { m(geo.grp.d[0], (Math.floor(t / 500) % 2) ? .25 : 1); geo.grp.k.forEach((ix, i) => m(ix, rec ? clamp((rec.lvl || 0) * (1 - Math.abs(i - 3) / 4) * 1.3) : 0)); }, 0, { always: true });
    if (P().mic && navigator.mediaDevices && navigator.mediaDevices.getUserMedia && window.MediaRecorder) {
      try {
        const st = await navigator.mediaDevices.getUserMedia({ audio: true });
        if (!rec) { st.getTracks().forEach(x => x.stop()); return; }
        rec.stream = st; rec.mr = new MediaRecorder(st); rec.mr.ondataavailable = e => rec && rec.chunks.push(e.data); rec.mr.start();
        const ac = new (window.AudioContext || window.webkitAudioContext)(), src = ac.createMediaStreamSource(st), an = ac.createAnalyser(); an.fftSize = 256; src.connect(an); rec.an = an; rec.ac = ac;
      } catch (_) { A.toast('No microphone: saving a simulated note'); }
    }
    const buf = new Uint8Array(128);
    rec.iv = setInterval(() => {
      if (!rec) return;
      let lvl;
      if (rec.an) { rec.an.getByteTimeDomainData(buf); let s = 0; for (let i = 0; i < buf.length; i++) s = Math.max(s, Math.abs(buf[i] - 128)); lvl = clamp(s / 64); }
      else lvl = clamp(.25 + .55 * Math.abs(Math.sin(Date.now() / 170) * Math.sin(Date.now() / 63)));
      rec.lvl = lvl; rec.wave.push(+lvl.toFixed(2));
      const s = Math.floor((Date.now() - rec.t0) / 1000); time.textContent = `${Math.floor(s / 60)}:${pad(s % 60)}`;
      [...bars.children].forEach((b, i) => { b.style.transform = `scaleY(${(.15 + (rec.wave[rec.wave.length - 14 + i] || 0) * .85).toFixed(2)})`; });
    }, 100);
  }
  function recStop() {
    if (!rec) return;
    const r = rec; rec = null;
    clearInterval(r.iv); LED.stop('rec');
    r.ui.classList.add('out'); setTimeout(() => r.ui.remove(), 260);
    const dur = (Date.now() - r.t0) / 1000;
    const finish = blob => {
      if (dur < .6) { A.toast('Hold the Space Key a little longer to record'); return; }
      const item = { id: 'v' + Date.now().toString(36), kind: 'voice', t: Date.now(), title: 'Voice note', dur: Math.round(dur), wave: r.wave.filter((_, i) => i % Math.max(1, Math.ceil(r.wave.length / 40)) === 0).slice(0, 40), sim: !blob, note: '' };
      if (blob) SHOTS.set(item.id, URL.createObjectURL(blob));
      saveItems([item, ...spaceItems()]);
      fx('n26-rec', 'success'); LED.capture();
      chip('Voice note saved · ' + Math.round(dur) + ' s', item);
    };
    if (r.mr) { r.mr.onstop = () => { r.stream.getTracks().forEach(x => x.stop()); if (r.ac) r.ac.close(); finish(new Blob(r.chunks, { type: r.mr.mimeType || 'audio/webm' })); }; r.mr.stop(); }
    else finish(null);
  }
  function wireSpaceKey(stage) {
    const k = stage.querySelector('.device .sb-action'); if (!k || k._n26) return;
    k._n26 = true; k.title = 'Space Key: press to save the screen, hold to record';
    let t = 0, held = false;
    k.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); held = false; k.classList.add('press'); clearTimeout(t); t = setTimeout(() => { held = true; recStart(); }, 450);
      const up = () => { removeEventListener('pointerup', up, true); removeEventListener('pointercancel', up, true); k.classList.remove('press'); clearTimeout(t); if (held) recStop(); else capture(); };
      addEventListener('pointerup', up, true); addEventListener('pointercancel', up, true); });
  }
  function wireKeys(stage) {
    const pw = stage.querySelector('.device .sb-power');
    if (pw) { pw.title = 'Power'; pw.onclick = () => powerKey(); }
    stage.querySelectorAll('.device .sb-vol-up, .device .sb-vol-down').forEach(k => {
      if (k._n26) return; k._n26 = true; k.title = 'Volume';
      k.addEventListener('pointerdown', e => {
        if (!stageOn()) return; e.preventDefault(); e.stopPropagation();
        const d = k.classList.contains('sb-vol-up') ? 1 : -1; k.classList.add('press'); volStep(d);
        let rep = setTimeout(function again() { volStep(d); rep = setTimeout(again, 110); }, 420);
        const end = () => { clearTimeout(rep); k.classList.remove('press'); removeEventListener('pointerup', end, true); removeEventListener('pointercancel', end, true); };
        addEventListener('pointerup', end, true); addEventListener('pointercancel', end, true);
      });
    });
    wireSpaceKey(stage);
  }

  /* =====================================================================
     APPS OF THIS ERA: Space, Light Lines, and the Dot OS Settings
     ===================================================================== */
  const scrub = () => { const r = A.store.get('recentApps', []); if (r.some(x => x === 'space' || x === 'lines')) A.store.set('recentApps', r.filter(x => x !== 'space' && x !== 'lines')); };
  function registerApps(api) {
    const { APPS, ICON, GLYPH } = api;
    GLYPH.space = GLYPH.space || IC.space.replace('stroke-width="1.6"', 'stroke-width="1.8"');
    GLYPH.lines = GLYPH.lines || IC.lines.replace('stroke-width="1.6"', 'stroke-width="1.8"');
    ICON.space = ICON.space || S('<rect x="3" y="3" width="18" height="18" rx="5.5" fill="#111"/><path d="M7.5 9h9M7.5 12.5h5.5" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/><circle cx="16" cy="16" r="1.6" fill="#d71921"/>');
    ICON.lines = ICON.lines || S('<rect x="3" y="3" width="18" height="18" rx="5.5" fill="#111"/><rect x="8" y="5.5" width="8" height="13" rx="2" fill="none" stroke="#fff" stroke-width="1.2"/><path d="M10 8.5h2M14 10v4M10 15.5h3" stroke="#fff" stroke-width="1.4" stroke-linecap="round"/>');
    if (!APPS.space) APPS.space = { name: 'Space', c: '#d71921', size: [420, 640], render: (el, ctx) => { scrub(); renderSpace(el, ctx); } };
    if (!APPS.lines) APPS.lines = { name: 'Light Lines', c: '#e8e8e8', size: [420, 680], render: (el, ctx) => { scrub(); renderLines(el, ctx); } };
  }
  /* -------- shared bits of the Dot OS look -------- */
  const sw = (on, label, cb) => { const i = A.h('input', { type: 'checkbox', checked: !!on, 'aria-label': label, onchange: e => { fx('n26-tap', 'select'); cb(e.target.checked); } }); return i; };
  const row = (ic, title, sub, right, onclick) => A.h(onclick ? 'button' : 'label', { class: 'n26-row', type: onclick ? 'button' : null, onclick: onclick || null },
    ic ? A.h('span', { class: 'r-ic', html: ic }) : null, A.h('span', { class: 'r-tx' }, A.h('b', {}, title), sub ? A.h('small', {}, sub) : null), right || (onclick ? A.h('span', { class: 'r-go', html: IC.chev }) : null));
  const group = (title, ...rows) => A.h('section', { class: 'n26-grp' }, title ? A.h('h3', {}, title) : null, A.h('div', { class: 'n26-card' }, ...rows.filter(Boolean)));
  const radio = (name, opts, cur, cb, tryFn) => opts.map(([v, label, sub]) => {
    const i = A.h('input', { type: 'radio', name, value: v, checked: v === cur, 'aria-label': label, onchange: () => { fx('n26-tap', 'select'); cb(v); } });
    return A.h('label', { class: 'n26-row n26-radio' }, i, A.h('span', { class: 'r-tx' }, A.h('b', {}, label), sub ? A.h('small', {}, sub) : null),
      tryFn ? A.h('button', { class: 'n26-try', type: 'button', 'aria-label': 'Try ' + label, html: IC.play, onclick: e => { e.preventDefault(); tryFn(v); } }) : null);
  });
  const dotSlider = (label, val, cb) => {
    const inp = A.h('input', { type: 'range', min: 0, max: 100, value: Math.round(val * 100), 'aria-label': label });
    const wrap = A.h('label', { class: 'n26-dslider' }, A.h('span', { class: 'n26-bdots' }), A.h('span', { class: 'n26-bfill' }), inp);
    const set = () => wrap.style.setProperty('--p', (inp.value / 100).toFixed(3));
    inp.addEventListener('input', () => { set(); cb(inp.value / 100); }); set();
    return wrap;
  };
  function pageHead(title, onBack) {
    return A.h('header', { class: 'n26-ph' }, A.h('button', { class: 'n26-phb', type: 'button', 'aria-label': 'Back', html: IC.back, onclick: onBack }), dmEl(title, 'n26-pht'));
  }
  /* subpages slide in over a host (Settings); Back closes the top one */
  function pushPage(host, title, build) {
    const { h } = A;
    const close = () => { pg.classList.add('out'); fx('close'); setTimeout(() => pg.remove(), 240); };
    const pg = h('section', { class: 'n26-page n26-in', 'aria-label': title });
    pg._close = close;
    pg.append(pageHead(title, close), h('div', { class: 'n26-pbody' }, build(close)));
    host.append(pg); fx('open');
    return pg;
  }

  /* -------- Light Lines (app and settings page) -------- */
  const TIMER = { end: 0, dur: 0, iv: 0 };
  function timerStart(sec) {
    timerStop(true);
    TIMER.dur = sec * 1000; TIMER.end = Date.now() + TIMER.dur;
    LED.play('timer', (t, m, geo) => {
      const left = Math.max(0, TIMER.end - Date.now()), f = left / TIMER.dur, n = f * 12;
      geo.grp.o.forEach((ix, i) => m(ix, i < Math.floor(n) ? .85 : i < n ? .85 * (n - i) : 0));
      m(geo.grp.d[0], (left % 1000) > 860 ? 1 : 0);
    }, 0);
    TIMER.iv = setInterval(() => {
      if (Date.now() < TIMER.end) return;
      timerStop(true);
      LED.play('timerEnd', (t, m, geo) => { const f = [0, 420, 840].reduce((a, b) => Math.max(a, LED.fade(t, b, 300)), 0); for (let i = 0; i < geo.N; i++) m(i, f); }, 1300);
      fx('n26-timer', 'heavy');
      pushNotif({ app: 'clock', title: 'Light Timer', text: 'Time is up' });
    }, 200);
    fx('n26-tap', 'select');
  }
  function timerStop(silent) { clearInterval(TIMER.iv); TIMER.end = 0; LED.stop('timer'); if (!silent) fx('n26-tap', 'select'); }
  let musicTry = 0;
  function tryMusic() {
    musicTry = performance.now() + 4200;
    LED.play('musictry', (t, m, geo) => {
      const beat = (t % 480) / 480, kick = Math.pow(1 - beat, 3);
      geo.grp.k.forEach((ix, i) => m(ix, clamp(.25 + .6 * Math.abs(Math.sin(t / (140 + i * 37) + i)) * (.5 + kick * .7))));
      geo.grp.b.forEach(ix => m(ix, kick));
      geo.grp.o.forEach((ix, i) => m(ix, kick * .55 * (i % 3 === Math.floor(t / 480) % 3 ? 1 : .2)));
      if (t > 3800) geo.grp.k.forEach(ix => m(ix, 0));
    }, 4200);
    let n = 0; const beatSnd = setInterval(() => { if (++n > 8 || !stageOn()) return clearInterval(beatSnd); fx(n % 2 ? 'n26-tap' : 'n26-glitch'); }, 480);
  }
  function linesBody(close) {
    const { h } = A, p = P();
    const prevBox = h('div', { class: 'n26-llprev' }, buildArt('n26-mini'));
    const flipB = h('button', { class: 'n26-btn', type: 'button', onclick: () => { if (close) close(); flip(true); } }, h('span', { html: IC.flip }), 'See the back');
    const master = h('label', { class: 'n26-row n26-llmaster' }, h('span', { class: 'r-tx' }, h('b', {}, 'Use Light Lines'), h('small', {}, 'The strips on the back light up for you')),
      sw(p.lines, 'Use Light Lines', v => { setP('lines', v); syncLinesTiles(); if (v) LED.notif(P().notif); }));
    const bright = dotSlider('Light brightness', p.bright, v => { setP('bright', v); LED.flash(); LED.play('bri', (t, m, geo) => { for (let i = 0; i < geo.N; i++) m(i, t < 700 ? 1 : LED.fade(t, 700, 300)); }, 1000); });
    /* timer */
    const tdisp = dmEl('00:00', 'n26-tdisp', { grid: true });
    let sel = 60;
    const chips = h('div', { class: 'n26-chips' }, [[30, '0:30'], [60, '1 MIN'], [300, '5 MIN'], [600, '10 MIN']].map(([s, l]) => h('button', { type: 'button', class: s === sel ? 'on' : '', onclick: e => { sel = s; [...chips.children].forEach(c => c.classList.toggle('on', c === e.currentTarget)); paintT(); fx('n26-tap', 'select'); } }, l)));
    const go = h('button', { class: 'n26-btn n26-red', type: 'button', onclick: () => { TIMER.end ? timerStop() : timerStart(sel); paintT(); } });
    const paintT = () => {
      const left = TIMER.end ? Math.max(0, TIMER.end - Date.now()) / 1000 : sel, s = Math.ceil(left);
      setDm(tdisp, `${pad(Math.floor(s / 60))}:${pad(s % 60)}`, { grid: true });
      go.innerHTML = (TIMER.end ? IC.stop : IC.play) + `<span>${TIMER.end ? 'Stop' : 'Start'}</span>`;
    };
    paintT();
    const iv = setInterval(() => { if (!tdisp.isConnected) return clearInterval(iv); paintT(); }, 250);
    const ind = (key, title, sub, tryFn) => row(null, title, sub, h('span', { class: 'r-right' }, tryFn ? h('button', { class: 'n26-try', type: 'button', 'aria-label': 'Try ' + title, html: IC.play, onclick: e => { e.preventDefault(); LED.flash(); tryFn(); } }) : null, sw(P()[key], title, v => setP(key, v))));
    return h('div', { class: 'n26-ll' },
      h('div', { class: 'n26-llhero' }, prevBox, h('div', { class: 'n26-llside' }, h('p', {}, 'Five strips behind the clear back: the Orbit around the coil, the Spine, the Keel, the Brow over the cameras and one red Dot.'), flipB)),
      group(null, master),
      group('Brightness', bright),
      group('Notifications', ...radio('n26-notif', Object.keys(LED.NOTIF).map(k => [k, LED.NOTIF[k].name]), p.notif, v => { setP('notif', v); LED.flash(); LED.notif(v); }, v => { LED.flash(); LED.notif(v); fx('n26-notify'); })),
      group('Ringtone', ...radio('n26-ring', Object.keys(LED.RING).map(k => [k, LED.RING[k].name]), p.ring, v => { setP('ring', v); }, v => { LED.flash(); LED.ring(v); fx('n26-ring'); })),
      group('Light Timer', h('div', { class: 'n26-timer' }, tdisp, chips, go)),
      group('Indicators',
        ind('charge', 'Charging meter', 'The Orbit fills to your battery level', () => { LED.charge(battLevel()); fx('n26-charge'); }),
        ind('vol', 'Volume level', 'The Spine shows the volume', () => { LED.volume(volLevel() / 100); fx('n26-tap'); }),
        ind('music', 'Music visualisation', 'The Keel dances to Music', () => tryMusic()),
        ind('quiet', 'Flip to quiet', 'Face down: lights only, no sound')));
  }
  function renderLines(el, ctx) {
    if (!stageOn()) { el.append(A.h('div', { class: 'about' }, A.h('h2', {}, 'Light Lines'), A.h('p', {}, 'Light Lines lives on the Clear · Lines phone.'))); return; }
    el.append(A.h('div', { class: 'n26-app n26-linesapp' }, A.h('div', { class: 'n26-apphead' }, dmEl('LIGHT LINES', 'n26-big-t')), linesBody(null)));
    if (ctx && ctx.setTitle) ctx.setTitle('Light Lines');
  }

  /* -------- Space -------- */
  function renderSpace(el, ctx) {
    const { h } = A;
    if (!stageOn()) { el.append(h('div', { class: 'about' }, h('h2', {}, 'Space'), h('p', {}, 'Space lives on the Clear · Lines phone.'))); return; }
    let filter = 'all';
    const list = h('div', { class: 'n26-spgrid' });
    const tabs = h('div', { class: 'n26-chips' }, [['all', 'All'], ['shot', 'Screens'], ['voice', 'Voice']].map(([k, l]) => h('button', { type: 'button', class: k === filter ? 'on' : '', onclick: e => { filter = k; [...tabs.children].forEach(c => c.classList.toggle('on', c === e.currentTarget)); draw(); fx('n26-tap', 'select'); } }, l)));
    const when = t => { const d = new Date(t); return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }).toUpperCase() + ' · ' + pad(d.getHours()) + ':' + pad(d.getMinutes()); };
    function card(it) {
      const del = h('button', { class: 'sp-del', type: 'button', 'aria-label': 'Delete', html: IC.trash, onclick: () => { saveItems(spaceItems().filter(x => x.id !== it.id)); SHOTS.delete(it.id); fx('trash'); draw(); } });
      const note = h('input', { class: 'sp-note', placeholder: 'Add a note', value: it.note || '', 'aria-label': 'Note', onchange: e => { saveItems(spaceItems().map(x => x.id === it.id ? Object.assign(x, { note: e.target.value }) : x)); } });
      let top;
      if (it.kind === 'shot') {
        const live = SHOTS.get(it.id);
        top = h('div', { class: 'sp-shot' }, live ? h('div', { class: 'sp-scale' }, live.cloneNode(true)) : h('div', { class: 'sp-ph', html: dm('SCREEN', { grid: false }) }));
        top.onclick = () => { if (!live) { A.toast('This screen was saved in an earlier visit'); return; } const big = h('div', { class: 'sp-view' }, h('div', { class: 'sp-scale' }, live.cloneNode(true))); sheet(it.title, big, 'n26-spsheet'); };
      } else {
        const w = (it.wave && it.wave.length ? it.wave : [.3, .6, .4, .8, .5, .3]).map(v => h('i', { style: { transform: `scaleY(${(.12 + v * .88).toFixed(2)})` } }));
        const pb = h('button', { class: 'sp-play', type: 'button', 'aria-label': 'Play voice note', html: IC.play });
        pb.onclick = () => {
          const url = SHOTS.get(it.id);
          if (url) { const a = new Audio(url); a.play().catch(() => A.toast('Could not play this note')); }
          else { A.toast(it.sim ? 'Simulated note: no microphone was used' : 'This note was saved in an earlier visit'); }
          const bars = [...top.querySelectorAll('.sp-wave i')]; bars.forEach((b, i) => setTimeout(() => b.classList.add('on'), i * (it.dur * 1000 / bars.length))); setTimeout(() => bars.forEach(b => b.classList.remove('on')), it.dur * 1000 + 200);
        };
        top = h('div', { class: 'sp-voice' }, pb, h('span', { class: 'sp-wave' }, w), h('b', {}, `0:${pad(it.dur || 0)}`));
      }
      return h('article', { class: 'sp-card sp-k-' + it.kind }, top, h('div', { class: 'sp-meta' }, h('span', {}, h('b', {}, it.title), h('small', {}, when(it.t))), del), note);
    }
    function draw() {
      const items = spaceItems().filter(x => filter === 'all' || x.kind === filter);
      list.replaceChildren(...(items.length ? items.map(card) : [h('div', { class: 'n26-empty' }, h('span', { html: dotGrid(9, 9, (x, y) => (Math.abs(x - 4) + Math.abs(y - 4)) % 3 === 0 ? 1 : 0, 'sp-art') }),
        h('p', {}, 'Press the Space Key on the side to save what is on screen. Hold it to record a voice note.'))]));
    }
    draw();
    const cap = h('button', { class: 'n26-btn', type: 'button', onclick: () => { A.Phone.home(); setTimeout(capture, 520); } }, h('span', { html: IC.shot }), 'Capture home');
    const recB = h('button', { class: 'n26-btn', type: 'button', onclick: async () => { if (rec) { recStop(); recB.lastChild.textContent = 'Record'; setTimeout(draw, 400); } else { await recStart(); recB.lastChild.textContent = 'Stop'; } } }, h('span', { html: IC.mic }), 'Record');
    const mic = h('label', { class: 'n26-row' }, h('span', { class: 'r-tx' }, h('b', {}, 'Use the microphone'), h('small', {}, 'Off: voice notes are simulated, nothing is recorded')), sw(P().mic, 'Use the microphone', v => setP('mic', v)));
    el.append(h('div', { class: 'n26-app n26-space' }, h('div', { class: 'n26-apphead' }, dmEl('SPACE', 'n26-big-t'), h('small', {}, 'Saved with the Space Key')), tabs, h('div', { class: 'n26-acts' }, cap, recB), list, group(null, mic)));
    const onSave = () => { if (list.isConnected) draw(); else document.removeEventListener('n26:space', onSave); };
    document.addEventListener('n26:space', onSave);
    if (ctx && ctx.setTitle) ctx.setTitle('Space');
  }

  /* -------- Settings -------- */
  function openSettings(page) {
    A.Phone.open('settings');
    if (!page) return;
    let n = 0; const go = () => { const host = scr() && [...scr().querySelectorAll('.p-appview[data-app="settings"]:not(.closing) .n26-set')].pop(); if (host && host._go) host._go(page); else if (n++ < 10) setTimeout(go, 60); }; setTimeout(go, 60);
  }
  /* Glass effects (glassfx.js), saved for this era: three radio rows, kept in step when the level changes elsewhere */
  function glassGroup() {
    const G = window.ErrorOSGlassFx; if (!G) return null;
    const g = group('Glass effects', ...radio('n26-glass', G.LEVELS.map(k => [k, G.NAMES[k], G.HINT[k]]), G.level(), x => G.set(x)));
    return G.control(g, () => { g.querySelectorAll('input[name="n26-glass"]').forEach(i => { i.checked = i.value === G.level(); }); });
  }
  function dressSettings(v) {
    const { h, $, Phone } = A;
    const body = v.querySelector('.p-appbody'), old = body && body.querySelector('.settings');
    if (!old || body.querySelector('.n26-set')) return;
    old.remove();
    const screen = scr(), p = P();
    const tile = k => screen.querySelector(`.qtile[data-k="${k}"]`);
    const tileSw = (k, label, sub, ic) => row(ic, label, sub, sw(tile(k) && tile(k).classList.contains('on'), label, () => { const t = tile(k); if (t) t.click(); }));
    const PAGES = {
      lines: ['Light Lines', close => linesBody(close)],
      space: ['Space Key', () => h('div', {},
        group(null, row(IC.space, 'Space Key', 'The small key under the power key', sw(P().spaceKey, 'Space Key', x => setP('spaceKey', x)))),
        group('What it does', row(null, 'Press', 'Save what is on screen to Space'), row(null, 'Press and hold', 'Record a voice note into Space')),
        group(null, row(IC.shot, 'Try it now', 'Saves this screen', null, () => capture()), row(IC.space, 'Open Space', null, null, () => Phone.open('space'))))],
      net: ['Network', () => h('div', {}, group(null, tileSw('wifi', 'Wi-Fi', 'ErrorOS', IC.wifi), tileSw('plane', 'Airplane mode', null, IC.plane), tileSw('loc', 'Location', null, IC.loc)))],
      bt: ['Devices', () => { const dev = (n, sub) => { const s = h('small', {}, sub); return row(IC.bt, n, null, null, () => { s.textContent = s.textContent === 'Connected' ? 'Saved' : 'Connected'; fx('n26-tap', 'select'); }); }; return h('div', {}, group(null, tileSw('bt', 'Bluetooth', null, IC.bt)), group('Saved devices', dev('Bud · 3', 'Connected'), dev('Dot Watch', 'Saved'), dev('Car audio', 'Saved'))); }],
      display: ['Display', () => h('div', {},
        group('Brightness', dotSlider('Brightness', (A.store.get('pbright', 100) - 20) / 80, x => { const val = Math.round(20 + x * 80); A.store.set('pbright', val); const d = screen.querySelector('.p-dim'); if (d) d.style.opacity = ((100 - val) / 100 * .8).toFixed(2); const r = screen.querySelector('.qs-bright input'); if (r) { r.value = val; r.dispatchEvent(new Event('input')); } })),
        group(null, row(IC.moon, 'Dark theme', 'Dot OS is always dark'), row(IC.phone, 'Always-on display', 'The power key shows the time on black', sw(P().aod, 'Always-on display', x => setP('aod', x)))),
        glassGroup())],
      sound: ['Sound', () => h('div', {},
        group('Volume', dotSlider('Volume', volLevel() / 100, x => setVol(x * 100, true))),
        group(null, row(IC.vol, 'System sounds', 'Taps, locks and alerts', sw(!window.ErrorOSSfx || ErrorOSSfx.enabled, 'System sounds', x => window.ErrorOSSfx && ErrorOSSfx.setEnabled(x))),
          row(IC.ring, 'Ringtone', 'Hear it, with the lights', null, () => { LED.flash(); LED.ring(P().ring); fx('n26-ring'); }),
          row(IC.phone, 'Simulate a call', 'Rings in 2 seconds', null, () => { if (window.ErrorOSCalls) ErrorOSCalls.simulateIncoming(2000); else A.toast('Calls are loading'); })))],
      home: ['Home & style', () => h('div', {},
        group('Icon pack', ...radio('n26-pack', [['mono', 'Monochrome', 'White glyphs on black'], ['colour', 'Colour', 'Full-colour icons']], P().pack, x => { setP('pack', x); applyLook(stageOn()); })),
        group('Layout', row(null, 'App names', 'Show names under icons', sw(P().names, 'App names', x => { setP('names', x); applyLook(stageOn()); })),
          row(null, 'Big folder', 'Open apps straight from the folder', sw(P().bigFolder, 'Big folder', x => { setP('bigFolder', x); applyLook(stageOn()); })),
          row(null, 'Big icons', 'Touch and hold an icon on Home, then Big icon')),
        group('Wallpaper', ...radio('n26-wall', [['halftone', 'Halftone', 'Light in dots'], ['grid', 'Dot grid', 'An even field of dots'], ['black', 'Black', 'Nothing but black']], P().wall, x => { setP('wall', x); applyLook(stageOn()); })))],
      battery: ['Battery', () => { const b = Math.round(battLevel() * 100), c = document.documentElement.classList.contains('dv-charging');
        return h('div', {}, h('div', { class: 'n26-batbig' }, dmEl(b + '%', 'n26-big-t'), h('small', {}, c ? 'CHARGING' : 'ON BATTERY'), h('span', { html: dotGrid(20, 3, x => x < b / 5 ? 1 : 0, 'bt-dots') })),
          group(null, row(IC.lines, 'Charging meter', 'Light Lines show the level while charging', sw(P().charge, 'Charging meter', x => setP('charge', x))),
            row(IC.battery, 'Try the charging meter', 'Turn the phone over to see it', null, () => { LED.flash(); LED.charge(battLevel()); fx('n26-charge'); }),
            tileSw('saver', 'Battery saver', null, IC.saver))); }],
      eras: ['ErrorOS', () => { const box = h('div', { class: 'n26-orig' }); box.append(old); return box; }],
      about: ['About phone', () => h('div', {}, h('div', { class: 'n26-about', html: dotGrid(13, 7, (x, y) => (x === 0 || x === 12 || y === 0 || y === 6) || (x === 6 && y === 3) ? 1 : 0, 'ab-art') }, dmEl('CLEAR · LINES', 'ab-name'), h('small', {}, 'DOT OS 4.0')),
        group(null, row(null, 'Model', 'Clear · Lines (2026)'), row(null, 'Software', 'Dot OS 4.0 · build DOT-26.12'), row(null, 'Light Lines', '30 segments in 5 strips'), row(null, 'About ErrorOS', 'An independent fan project with original art', null, () => Phone.open('about'))))],
    };
    const go = k => { const pg = PAGES[k]; if (pg) pushPage(set, pg[0], pg[1]); };
    const q = h('input', { class: 'n26-sq', type: 'search', placeholder: 'Search settings', 'aria-label': 'Search settings' });
    const R = (k, ic, t, sub) => { const r = row(ic, t, sub, null, () => go(k)); r.dataset.q = (t + ' ' + (sub || '')).toLowerCase(); return r; };
    const set = h('div', { class: 'n26-set n26-app' },
      h('div', { class: 'n26-apphead' }, dmEl('SETTINGS', 'n26-big-t')),
      h('label', { class: 'n26-search', html: IC.search }, q),
      h('button', { class: 'n26-devcard', type: 'button', onclick: () => go('about') }, h('span', { class: 'dc-art', html: dotGrid(5, 9, (x, y) => (x === 0 || x === 4 || y === 0 || y === 8) ? 1 : (x === 2 && y === 2 ? 2 : 0), 'dc-dots') }),
        h('span', {}, h('b', {}, 'Clear · Lines'), h('small', {}, 'Dot OS 4.0 · up to date')), h('i', { class: 'dc-red' })),
      group(null, R('lines', IC.lines, 'Light Lines', 'Patterns, brightness, timer'), R('space', IC.space, 'Space Key', 'Save screens and voice notes')),
      group(null, R('net', IC.wifi, 'Network', 'Wi-Fi, airplane mode'), R('bt', IC.bt, 'Connected devices', 'Bluetooth')),
      group(null, R('display', IC.sun, 'Display', 'Brightness, always-on display'), R('sound', IC.vol, 'Sound', 'Volume, ringtone'), R('home', IC.brush, 'Home & style', 'Icons, names, wallpaper'), R('battery', IC.battery, 'Battery', Math.round(battLevel() * 100) + '%')),
      group(null, R('eras', IC.eras, 'ErrorOS', 'Eras, effects, storage'), R('about', IC.info, 'About phone', 'Clear · Lines')));
    q.addEventListener('input', () => { const s = q.value.trim().toLowerCase(); set.querySelectorAll('.n26-row[data-q]').forEach(r => { r.hidden = !!s && !r.dataset.q.includes(s); }); set.querySelectorAll(':scope > .n26-grp').forEach(g => { g.hidden = !g.querySelector('.n26-row:not([hidden])'); }); });
    set._go = go;
    body.append(set);
  }
  function dressApp(detail) {
    const v = detail.el; if (!v || !v.closest('#phonestage.n2026')) return;
    const back = v.querySelector('.ab-back'); if (back) back.innerHTML = IC.back;
    const more = v.querySelector('.ab-more'); if (more) more.innerHTML = IC.dots;
    v.classList.add('n26-v-' + detail.app);
    if (detail.app === 'settings') dressSettings(v);
    if (window.ErrorOSIcons) dressIcons(v);
  }

  /* =====================================================================
     MUSIC VISUALISATION: read the Music app's own visualiser and pass it to the Keel and the Brow
     ===================================================================== */
  let musicIv = 0;
  function musicWatch() {
    clearInterval(musicIv);
    let ctxC = null, cv = null;
    musicIv = setInterval(() => {
      const s = stageOn(); if (!s) { clearInterval(musicIv); LED.stop('music'); return; }
      const c = P().music && s.querySelector('.ap-music.playing .mu-viz');
      if (!c) { if (LED.has('music')) LED.stop('music'); return; }
      if (c !== cv) { cv = c; ctxC = null; try { ctxC = c.getContext('2d'); } catch (_) { /* no canvas */ } }
      if (!ctxC) return;
      let data; try { data = ctxC.getImageData(0, 0, 300, 120).data; } catch (_) { return; }
      const bars = [];
      for (let b = 0; b < 30; b++) { const x = b * 10 + 4; let y = 0; while (y < 120 && data[(y * 300 + x) * 4 + 3] === 0) y++; bars.push((120 - y) / 112); }
      const band = [0, 2, 4, 7, 11, 16, 22].map((a, i, arr) => { const e = arr[i + 1] || 30; let m = 0; for (let j = a; j < e; j++) m = Math.max(m, bars[j]); return m; });
      MUSIC.band = band;
      if (!LED.has('music')) LED.play('music', (t, m, geo) => { const bd = MUSIC.band; geo.grp.k.forEach((ix, i) => m(ix, clamp((bd[i] || 0) * 1.15))); geo.grp.b.forEach(ix => m(ix, clamp((bd[0] || 0) * 1.2 - .2))); geo.grp.o.forEach((ix, i) => m(ix, clamp(((bd[(i + Math.floor(t / 300)) % 7] || 0) - .35) * .8))); }, 0);
    }, 70);
  }
  const MUSIC = { band: [] };

  /* =====================================================================
     START
     ===================================================================== */
  function phone(api) {
    A = api;
    const { $, $$, h, Phone } = api;
    const stage = stageOn(), screen = stage && $('.screen', stage);
    if (!screen) return;
    ticks.length = 0; sheets.length = 0; quietOn = false; volEl = null; flipBusy = false;
    registerApps(api);
    wrapSfx();
    stage.style.setProperty('--p-accent', '#ffffff');

    /* status bar: time on the left */
    const stb = $('.p-status', screen);
    $('.p-wifi', stb).innerHTML = IC.wifi;

    dressLock(stage, screen);
    dressHome(stage, screen);
    dressDrawer(screen);
    dressShade(stage, screen);
    buildBack(stage);
    wireKeys(stage);
    applyLook(stage);
    dressIcons(screen);
    /* icons that arrive later (App Shop installs, drawer searches) get the colour layer too */
    new MutationObserver(ms => { if (!stageOn()) return; ms.forEach(m => m.addedNodes.forEach(n => { if (n.nodeType === 1 && (n.matches('.p-app-ic') || n.querySelector)) dressIcons(n); })); }).observe(screen, { childList: true, subtree: true });

    /* recents: keep the Space and Light Lines cards honest */
    new MutationObserver(ms => ms.forEach(m => m.addedNodes.forEach(n => { if (n.classList && n.classList.contains('p-recents')) $$('.rcard', n).forEach(c => { c.classList.add('n26-rc'); const nm = c.querySelector('header span'), id = nm && Object.keys(A.APPS).find(k => A.APPS[k].name === nm.textContent), g = id && (A.GLYPH[id] || IC[id]); if (!g) return; const hd = c.querySelector('header'); hd.querySelector('svg') && hd.querySelector('svg').remove(); hd.insertAdjacentHTML('afterbegin', `<i class="rc-g">${g}</i>`); const sn = c.querySelector('.snap'); if (sn) sn.innerHTML = `<i class="rc-g">${g}</i>`; }); }))).observe(screen, { childList: true });
    /* back and home close our sheets first */
    screen.addEventListener('pointerdown', e => { if (e.target.closest('.p-nav')) { closeSheets(); hideVol(); } }, true);

    tickAll();
    clearInterval(stage._n26t);
    stage._n26t = setInterval(() => { if (!stageOn()) return clearInterval(stage._n26t); tickAll(); }, 1000);
    musicWatch();
    /* the strips greet you while the phone starts */
    LED.boot();

    if (!window.__era_n2026) {
      window.__era_n2026 = true;
      document.addEventListener('deskera:phone-app', e => { if (stageOn()) dressApp(e.detail); });
      const PH = api.Phone, origBack = PH.back, origHome = PH.home;
      const topPage = () => { const s = scr(); return s && [...s.querySelectorAll('.p-appview:not(.closing) .n26-page:not(.out)')].pop(); };
      PH.back = function () { if (stageOn()) { if (sheets.length) return sheets[sheets.length - 1]._close(); const pg = topPage(); if (pg) return pg._close(); } return origBack.apply(this, arguments); };
      PH.home = function () { if (stageOn()) closeSheets(); return origHome.apply(this, arguments); };
      document.addEventListener('keydown', e => {
        if (!stageOn()) return;
        const t = e.target, typing = t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName));
        if (e.key === 'Escape') { if (sheets.length) { e.stopImmediatePropagation(); sheets[sheets.length - 1]._close(); return; } const pg = topPage(); if (pg) { e.stopImmediatePropagation(); pg._close(); return; } if (stageOn().querySelector('.n26-flipped')) { e.stopImmediatePropagation(); flip(false); } return; }
        if (typing || e.ctrlKey || e.metaKey || e.altKey) return;
        const d = e.key === 'AudioVolumeUp' || e.key === '+' || e.key === '=' ? 1 : e.key === 'AudioVolumeDown' || e.key === '-' || e.key === '_' ? -1 : null;
        if (d != null) { e.preventDefault(); volStep(d); return; }
        if ((e.key === 'f' || e.key === 'F') && innerWidth > 700) { e.preventDefault(); flip(); }
      }, true);
      /* charging: the Orbit fills when the charger goes in */
      let wasC = document.documentElement.classList.contains('dv-charging');
      new MutationObserver(() => { const c = document.documentElement.classList.contains('dv-charging'); if (c && !wasC && stageOn() && P().charge) LED.charge(battLevel()); wasC = c; }).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    }
  }
  function boot() { /* the boot screen is styled in CSS (body.phone-n2026 #boot) */ }

  (window.DeskEraHooks = window.DeskEraHooks || {})[ID] = { phone, boot,
    /* handles for the console and for tests */
    dot: { flip, LED, notify: pushNotif, settings: openSettings, power: () => powerKey(), prefs: () => P() } };
})();
