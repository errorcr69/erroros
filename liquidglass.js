/* ErrorOS Liquid Glass for the newest phone eras (i2025, i2027; reusable by any era through ErrorOSGlass.apply, which the
   Glass effects engine does for the older iPhone-style eras, the desktops and the Aurora sign-in).
   1. Lensing: a physically based lens. Each glass shape is a thick convex slab with a squircle bezel; the refraction
      of a vertical view ray through it (Snell's law, n = 1.5) becomes an SVG displacement map, used as backdrop-filter:
      the rim bends and magnifies what is behind it, the flat centre stays clear. Red, green and blue bend by slightly
      different amounts (a faint fringe), saturation lifts a little and a specular rim made from the same surface
      normals lies on top. One small map per shape size, made once and cached (half resolution for big surfaces).
      Chromium only (feature-detected); other browsers, Smooth mode and Reduce transparency keep frosted glass.
      Small and medium surfaces get it: dock, search pill, widgets, notifications, Control Centre modules, app-bar
      buttons, lock buttons, the tab bar.
   2. Specular rims, top-left and bottom-right, that follow the pointer and device tilt (--lx/--ly from app.js).
   3. Adaptive tint: glass over light content turns light with dark glyphs, over dark content dark with light glyphs.
   4. A floating tab bar capsule (Phone app) with a liquid selection blob that stretches between tabs and follows
      the finger; it shrinks to a small capsule while content scrolls down and grows back on scroll up.
   5. Pressing glass makes it glow from the touch point and swell like a droplet, then spring back.
   6. Scroll-edge fades under floating controls, menus that grow out of their button, a glass lock-screen clock,
      and a Home Screen icon style switch (Default, Clear, Tinted) in Settings.
   The desktop "Glass effects" engine (glassfx.js) and the Aurora sign-in reuse apply()/remove() for their surfaces. */
(() => {
  'use strict';
  const root = document.documentElement;
  const ua = navigator.userAgent;
  const CAN = (() => { try { return CSS.supports('backdrop-filter', 'url(#a)') && /Chrome\/|Chromium\//.test(ua) && !/Firefox\//.test(ua); } catch (_) { return false; } })();
  /* "Reduce transparency" in the system settings: no lens (the frosted fallback stays), followed live */
  const rtq = (() => { try { return matchMedia("(prefers-reduced-transparency: reduce)"); } catch (_) { return null; } })();
  let OK = CAN && !(rtq && rtq.matches);
  root.classList.toggle('lg-ok', OK);
  if (rtq && rtq.addEventListener) rtq.addEventListener('change', () => {
    OK = CAN && !rtq.matches; root.classList.toggle('lg-ok', OK);
    if (OK) document.querySelectorAll('[data-lg]').forEach(el => lens(el));
    if (window.ErrorOSGlassFx) window.ErrorOSGlassFx.sync();
  });
  const dpr = () => root.classList.toggle('lg-hidpi', (window.devicePixelRatio || 1) > 1.01);
  dpr(); try { matchMedia('(resolution: 1dppx)').addEventListener('change', dpr); } catch (_) { /* old */ } addEventListener('resize', dpr);
  const NS = 'http://www.w3.org/2000/svg';
  const ERAS = new Set(['i2025', 'i2027']);
  let SPR = 'cubic-bezier(.3,1.4,.4,1)';
  try { if (CSS.supports('animation-timing-function', 'linear(0, 1)')) { const z = .5, w = 11, wd = w * Math.sqrt(1 - z * z), p = []; for (let i = 0; i <= 48; i++) { const t = i / 48; p.push(i === 48 ? '1' : (1 - Math.exp(-z * w * t) * (Math.cos(wd * t) + z * w / wd * Math.sin(wd * t))).toFixed(4)); } SPR = `linear(${p.join(', ')})`; } } catch (_) { /* old */ }

  let A = null, stage = null, screen = null, id = '';
  const live = () => !!(stage && screen && screen.isConnected && ERAS.has(id) && stage.classList.contains(id));
  const calm = () => (A ? A.reduced() : document.body.classList.contains('no-motion') || matchMedia('(prefers-reduced-motion: reduce)').matches);
  const lite = () => root.classList.contains('perf-lite');

  /* ---------- the lens: displacement maps and filters ---------- */
  let defs = null; const made = new Map();
  function defsEl() {
    if (defs && defs.isConnected) return defs;
    const s = document.createElementNS(NS, 'svg');
    s.setAttribute('aria-hidden', 'true'); s.setAttribute('width', '0'); s.setAttribute('height', '0');
    s.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden;pointer-events:none';
    defs = document.createElementNS(NS, 'defs'); s.append(defs); document.body.append(s);
    made.clear();
    return defs;
  }
  /* The lens is a thick convex glass slab. Across a bezel band of width b at the rim, the surface height follows a
     convex squircle profile h(x) = (1 - (1 - x)^4)^(1/4) (x = 0 at the outer edge, 1 where the flat top starts).
     A vertical view ray through that surface bends by Snell's law (n = 1.5) and lands on the background shifted
     inward: shift(x) = (h(x) * T + G) * tan(theta1 - theta2), theta1 = atan(h'(x)), sin(theta2) = sin(theta1) / n, with
     slab thickness T = b and a small gap G under the slab. The shift is sampled once (128 steps) and normalised by its
     largest value; it is strongest at the rim and fades to nothing on the flat top, so the centre stays undistorted
     while the rim bends and magnifies what is behind it. */
  const N = 128, IOR = 1.5, GAP = .25;
  const PROF = (() => {
    const shift = new Float32Array(N), steep = new Float32Array(N); let max = 0;
    for (let i = 0; i < N; i++) {
      const x = (i + .5) / N, u = 1 - x, base = 1 - u * u * u * u, h = Math.pow(base, .25);
      const slope = u * u * u * Math.pow(base, -.75), t1 = Math.atan(slope), t2 = Math.asin(Math.sin(t1) / IOR);
      shift[i] = (h + GAP) * Math.tan(t1 - t2); if (shift[i] > max) max = shift[i];
      steep[i] = Math.pow(Math.sin(t1), 2.5); // how much the surface faces sideways: the specular rim lives where it is steep
    }
    for (let i = 0; i < N; i++) shift[i] /= max;
    return { shift, steep, max }; // max: the largest shift in bezel widths (about two thirds)
  })();
  /* the bezel width for a shape: 14 to 28 px scaled to its short side (wider and deeper for k > 1), never past its middle */
  const bezel = (w, h, k) => { const m = Math.min(w, h); return Math.max(4, Math.min(m * .42, Math.max(14, Math.min(28 * k, m * .3)))); };
  /* One map per (width, height, radius, bezel). R and G: the inward shift along the shape's surface normal (signed
     distance field of the rounded rectangle), 128 = no shift. B: the specular rim, pow(max(0, n . light), k) from the
     same normals, bright towards the top-left light and faint on the opposite edge, concentrated where the surface is
     steep. Big surfaces (desktop Start menus, the sign-in card) get a half-resolution map: the feImage scales it up
     smoothly and building it costs a quarter of the main-thread time. Only the bezel ring is computed per pixel. */
  const LX = -.55, LY = -.835; // the light, from the top-left (unit vector, screen y down)
  let mapMs = 0, mapN = 0;
  function mapURL(w, h, r, band) {
    const t0 = performance.now();
    const q = w * h > 100000 ? 2 : 1, mw = Math.ceil(w / q), mh = Math.ceil(h / q);
    const c = document.createElement('canvas'); c.width = mw; c.height = mh;
    const g = c.getContext('2d'), im = g.createImageData(mw, mh), d = im.data;
    const hx = w / 2, hy = h / 2, inner = band + 1;
    for (let i = 0; i < d.length; i += 4) { d[i] = 128; d[i + 1] = 128; d[i + 2] = 0; d[i + 3] = 255; }
    for (let my = 0; my < mh; my++) {
      const y = my * q + (q - 1) / 2, py = y + .5 - hy, ay = Math.abs(py), sy = py < 0 ? -1 : 1, qy = ay - (hy - r);
      /* rows in the middle: only the left and right bezel strips can bend */
      const mid = hy - ay > Math.max(inner, r) + 1, xa = mid ? Math.ceil(inner / q) : mw, xb = mid ? Math.floor((w - inner) / q) : 0;
      for (let mx = 0; mx < mw; mx++) {
        if (mx >= xa && mx < xb) { mx = xb - 1; continue; }
        const x = mx * q + (q - 1) / 2, px = x + .5 - hx, ax = Math.abs(px), qx = ax - (hx - r);
        let dist, nx, ny;
        if (qx > 0 && qy > 0) { const l = Math.hypot(qx, qy) || 1; dist = l - r; nx = qx / l; ny = qy / l; }
        else if (qx > qy) { dist = qx - r; nx = 1; ny = 0; } else { dist = qy - r; nx = 0; ny = 1; }
        const e = -dist; if (e < 0 || e >= band) continue;
        const j = Math.min(N - 1, (e / band * N) | 0), s = PROF.shift[j], o = (my * mw + mx) * 4;
        const ox = nx * (px < 0 ? -1 : 1), oy = ny * sy; // outward normal
        /* sample from further in: the rim magnifies and bends what is behind it */
        d[o] = 128 - Math.round(ox * s * 127); d[o + 1] = 128 - Math.round(oy * s * 127);
        const dt = ox * LX + oy * LY;
        d[o + 2] = Math.round(255 * PROF.steep[j] * (dt > 0 ? Math.pow(dt, 3) : .3 * Math.pow(-dt, 3)));
      }
    }
    g.putImageData(im, 0, 0);
    const url = c.toDataURL();
    mapMs += performance.now() - t0; mapN++;
    return url;
  }
  /* saturation lift (1.22) and a touch of brightness (1.03) inside the glass, as one colour matrix */
  const LIFT = (() => {
    const s = 1.22, b = 1.03, R = .2126, G = .7152, B = .0722;
    const m = [R + (1 - R) * s, G - G * s, B - B * s, R - R * s, G + (1 - G) * s, B - B * s, R - R * s, G - G * s, B + (1 - B) * s];
    const f = v => (v * b).toFixed(4);
    return `${f(m[0])} ${f(m[1])} ${f(m[2])} 0 0 ${f(m[3])} ${f(m[4])} ${f(m[5])} 0 0 ${f(m[6])} ${f(m[7])} ${f(m[8])} 0 0 0 0 0 1 0`;
  })();
  /* k > 1 widens the bezel and deepens it (big surfaces such as the Aurora sign-in card); 1 is the phone look.
     The filter: refract red, green and blue by slightly different amounts (blue bends most, like real glass: a faint
     colour fringe at the rim), recombine, lift saturation, then lay the specular rim over it. */
  function filterFor(w, h, r, k = 1) {
    w = Math.max(8, Math.round(w / 2) * 2); h = Math.max(8, Math.round(h / 2) * 2); r = Math.min(Math.round(r), w / 2, h / 2);
    k = Math.max(.5, Math.min(3, +k || 1));
    const key = `${w}x${h}r${r}d${window.devicePixelRatio || 1}` + (k !== 1 ? `k${k}` : '');
    if (made.has(key)) { const f = made.get(key); made.delete(key); made.set(key, f); return f; } // most recently used last
    const band = Math.round(bezel(w, h, k)), S = +(2 * PROF.max * band).toFixed(1); // scale: map value 255 = the largest shift in px
    const fid = 'lg-' + key.replace(/\./g, '_');
    const el = document.createElementNS(NS, 'filter');
    el.setAttribute('id', fid);
    el.setAttribute('x', '0'); el.setAttribute('y', '0'); el.setAttribute('width', w); el.setAttribute('height', h);
    el.setAttribute('filterUnits', 'userSpaceOnUse'); el.setAttribute('primitiveUnits', 'userSpaceOnUse'); el.setAttribute('color-interpolation-filters', 'sRGB');
    const ch = (f, m, res) => `<feDisplacementMap in="SourceGraphic" in2="m" scale="${(S * f).toFixed(1)}" xChannelSelector="R" yChannelSelector="G" result="d${res}"/><feColorMatrix in="d${res}" type="matrix" values="${m} 0 0 0 1 0" result="${res}"/>`;
    el.innerHTML = `<feImage href="${mapURL(w, h, r, band)}" x="0" y="0" width="${w}" height="${h}" preserveAspectRatio="none" result="m"/>`
      + ch(.92, '1 0 0 0 0 0 0 0 0 0 0 0 0 0 0', 'r') + ch(.96, '0 0 0 0 0 0 1 0 0 0 0 0 0 0 0', 'g') + ch(1, '0 0 0 0 0 0 0 0 0 0 0 0 1 0 0', 'b')
      + '<feComposite in="r" in2="g" operator="arithmetic" k2="1" k3="1" result="rg"/><feComposite in="rg" in2="b" operator="arithmetic" k2="1" k3="1" result="rgb"/>'
      + `<feColorMatrix in="rgb" type="matrix" values="${LIFT}" result="lift"/>`
      + '<feColorMatrix in="m" type="matrix" values="0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 .62 0 0" result="spec"/>'
      + '<feComposite in="spec" in2="lift" operator="over"/>';
    defsEl().append(el);
    made.set(key, fid);
    trim();
    return fid;
  }
  /* keep at most 48 filters: drop the least recently used ones that no glass surface uses any more */
  function trim() {
    if (made.size <= 48) return;
    const used = new Set(); document.querySelectorAll('[data-lg]').forEach(el => { const m = /#(lg-[^)]+)\)/.exec(el.style.getPropertyValue('--lg-f')); if (m) used.add(m[1]); });
    for (const [key, fid] of made) { if (made.size <= 32) break; if (used.has(fid)) continue; made.delete(key); const f = document.getElementById(fid); if (f) f.remove(); }
  }
  /* sizes settle before a new map is made: resizes are gathered and handled once things are still for a moment */
  const dirty = new Set(); let rt = 0;
  const ro = typeof ResizeObserver === 'function' ? new ResizeObserver(es => { es.forEach(e => dirty.add(e.target)); clearTimeout(rt); rt = setTimeout(() => { const a = [...dirty]; dirty.clear(); a.forEach(lens); }, 140); }) : null;
  function lens(el) {
    if (!OK || !el.isConnected || !el.dataset.lg) return;
    const w = el.offsetWidth, h = el.offsetHeight; if (!w || !h) return;
    const cs = getComputedStyle(el); let r = parseFloat(cs.borderTopLeftRadius) || 0; if (/%/.test(cs.borderTopLeftRadius)) r = Math.min(w, h) / 2;
    const f = `url(#${filterFor(w, h, r, el.dataset.lgk || 1)})`;
    if (el.style.getPropertyValue('--lg-f') !== f) el.style.setProperty('--lg-f', f);
  }
  /* make an element glass: lens + specular rims + droplet press.
     o.kind tags the surface (data-lg); o.spec === false skips the rim element (for elements that cannot hold children,
     or that draw their own rim); o.cls adds a class (the desktop glass engine marks its surfaces with it). */
  function apply(el, o = {}) {
    if (!el || el.dataset.lg) return el;
    el.dataset.lg = o.kind || '1';
    el.classList.add('lg');
    if (o.cls) el.classList.add(o.cls);
    if (o.k && o.k !== 1) el.dataset.lgk = o.k;
    if (o.spec !== false && !el.querySelector(':scope > .lg-spec')) el.append(Object.assign(document.createElement('span'), { className: 'lg-spec', ariaHidden: 'true' }));
    /* observed even while the lens is off (Reduce transparency), so turning it back on later still follows resizes */
    if (ro) ro.observe(el);
    lens(el);
    return el;
  }
  /* undo apply(): used when a glass level is switched off (desktop eras, the Aurora card) */
  function remove(el, o = {}) {
    if (!el || !el.dataset.lg) return el;
    if (ro) ro.unobserve(el);
    delete el.dataset.lg; delete el.dataset.lgk;
    el.classList.remove('lg', 'lg-press');
    if (o.cls) el.classList.remove(o.cls);
    el.style.removeProperty('--lg-f');
    const sp = el.querySelector(':scope > .lg-spec'); if (sp) sp.remove();
    return el;
  }

  /* ---------- the droplet press: grows a little and glows from the touch point, then springs back ---------- */
  function press(e) {
    if (!live() || e.button > 0) return;
    if (e.target.closest('.p-app-ic, .ap-tab')) return;
    const el = e.target.closest('.lg'); if (!el || !screen.contains(el)) return;
    swell(el, e);
  }
  /* also used by the glass engine (glassfx.js) for the glass on the older phone eras */
  function swell(el, e) {
    const r = el.getBoundingClientRect(), big = r.width > 200;
    el.style.setProperty('--px', ((e.clientX - r.left) / r.width * 100).toFixed(1) + '%');
    el.style.setProperty('--py', ((e.clientY - r.top) / r.height * 100).toFixed(1) + '%');
    el.classList.add('lg-press');
    const still = calm(), s = big ? 1.025 : el.dataset.lg === 'tab' ? 1.04 : 1.12;
    if (!still) {
      el._lgA && el._lgA.cancel();
      el._lgA = el.animate([{ scale: '1 1' }, { scale: `${(s + .02).toFixed(3)} ${(s - .03).toFixed(3)}`, offset: .55 }, { scale: `${s} ${s}` }], { duration: 230, easing: 'cubic-bezier(.2,.7,.3,1)', fill: 'forwards' });
    }
    /* reduced motion: no swell, but the glow still ends when the finger lifts */
    const up = () => {
      removeEventListener('pointerup', up, true); removeEventListener('pointercancel', up, true);
      el.classList.remove('lg-press');
      if (still) return;
      el._lgA && el._lgA.cancel();
      el._lgA = el.animate([{ scale: `${s} ${s}` }, { scale: '1 1' }], { duration: 560, easing: SPR });
    };
    addEventListener('pointerup', up, true); addEventListener('pointercancel', up, true);
  }

  /* ---------- adaptive tint ---------- */
  const lum = c => { const m = (c || '').match(/rgba?\(([\d.]+)[, ]+([\d.]+)[, ]+([\d.]+)(?:[, /]+([\d.]+))?/); if (!m) return null; if (m[4] != null && +m[4] < .4) return null; const f = v => { v /= 255; return v <= .04045 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }; return .2126 * f(+m[1]) + .7152 * f(+m[2]) + .0722 * f(+m[3]); };
  function bgUnder(el) { for (let x = el; x && x !== screen; x = x.parentElement) { const L = lum(getComputedStyle(x).backgroundColor); if (L != null) return L; } return 0; }
  function tintApp(v) {
    const body = v.querySelector('.p-appbody'); if (!body) return;
    const probe = body.querySelector('.ap-scroll, .settings, .notepad, .calc, .explorer, .browser, .term') || body;
    const L = bgUnder(probe);
    v.classList.toggle('lg-over-dark', L < .3);
    v.style.setProperty('--lg-bg', getComputedStyle(body).backgroundColor === 'rgba(0, 0, 0, 0)' ? (L < .3 ? '#000' : '#fff') : getComputedStyle(body).backgroundColor);
  }
  /* the wallpaper's brightness under the dock and the search pill, and its colour: the glass that carries text
     (notifications, widgets, the search pill, Control Centre modules) takes a deep tint of the wallpaper's own hue
     (--lg-tint, very dark so white text stays AA), not one fixed colour that would clash with other wallpapers */
  function darkTint(r, g, b) {
    r /= 255; g /= 255; b /= 255;
    const mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn, l = (mx + mn) / 2;
    let h = 0; if (d) h = mx === r ? ((g - b) / d + 6) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
    const s = Math.min(.42, d ? d / (1 - Math.abs(2 * l - 1)) : 0), L = .09, C = (1 - Math.abs(2 * L - 1)) * s, X = C * (1 - Math.abs(h % 2 - 1)), m = L - C / 2;
    const [a, bb, c] = h < 1 ? [C, X, 0] : h < 2 ? [X, C, 0] : h < 3 ? [0, C, X] : h < 4 ? [0, X, C] : h < 5 ? [X, 0, C] : [C, 0, X];
    return `rgb(${Math.round((a + m) * 255)}, ${Math.round((bb + m) * 255)}, ${Math.round((c + m) * 255)})`;
  }
  function tintHome() {
    const wall = screen.querySelector('.p-wall'); if (!wall) return;
    const m = getComputedStyle(wall).backgroundImage.match(/url\("?([^")]+)"?\)/);
    if (!m) { stage.classList.remove('lg-wall-light'); stage.style.removeProperty('--lg-tint'); return; }
    /* a file:// page cannot read its own pixels (and the browser logs an error trying): both era wallpapers are dark there */
    if (location.protocol === 'file:' || !/^(https?:|\/|data:image\/|[^:]*$)/.test(m[1]) || /^https?:/.test(m[1]) && !m[1].startsWith(location.origin)) { stage.classList.remove('lg-wall-light'); stage.style.removeProperty('--lg-tint'); return; }
    const img = new Image();
    img.onload = () => {
      try {
        const c = document.createElement('canvas'); c.width = 12; c.height = 24; const g = c.getContext('2d');
        g.drawImage(img, 0, 0, 12, 24);
        const all = g.getImageData(0, 0, 12, 24).data; let s = 0, R = 0, G = 0, B = 0;
        for (let i = 16 * 12 * 4; i < all.length; i += 4) s += lum(`rgb(${all[i]},${all[i + 1]},${all[i + 2]})`);
        for (let i = 0; i < all.length; i += 4) { R += all[i]; G += all[i + 1]; B += all[i + 2]; }
        const n = all.length / 4;
        stage.classList.toggle('lg-wall-light', s / (n / 3) > .42);
        stage.style.setProperty('--lg-tint', darkTint(R / n, G / n, B / n));
      } catch (_) { /* a file:// page cannot read its own pixels: keep the dark default */ }
    };
    img.src = m[1];
  }

  /* ---------- the floating tab bar (Phone app) ---------- */
  function tabBar(v) {
    const nav = v.querySelector('.ap-tabs'); if (!nav || nav.dataset.lgtab) return;
    nav.dataset.lgtab = '1';
    apply(nav, { kind: 'tab' });
    const blob = Object.assign(document.createElement('span'), { className: 'lg-blob', ariaHidden: 'true' });
    const keep = () => { if (!nav.contains(blob)) nav.prepend(blob); if (!nav.querySelector(':scope > .lg-spec')) nav.append(Object.assign(document.createElement('span'), { className: 'lg-spec', ariaHidden: 'true' })); };
    let x = 0, w = 0, moving = false;
    const tabs = () => [...nav.querySelectorAll('.ap-tab')];
    const box = t => ({ x: t.offsetLeft, w: t.offsetWidth });
    const put = (nx, nw, stretch, instant) => {
      blob.style.transition = instant || calm() ? 'none' : '';
      blob.style.width = nw + 'px';
      blob.style.transform = `translateX(${nx.toFixed(1)}px) scaleX(${stretch.toFixed(3)})`;
      x = nx; w = nw;
    };
    const toSel = instant => {
      keep();
      const t = nav.querySelector('.ap-tab.on') || tabs()[0]; if (!t) return;
      const b = box(t), dist = Math.abs(b.x - x);
      if (!instant && !calm() && w && dist > 4) {
        /* stretch mid-way like a drop of liquid, then settle */
        blob.animate([{ transform: `translateX(${x}px) scaleX(1)` }, { transform: `translateX(${(x + b.x) / 2}px) scaleX(${(1 + Math.min(.6, dist / b.w * .35)).toFixed(3)})`, offset: .4 }, { transform: `translateX(${b.x}px) scaleX(1)` }], { duration: 520, easing: SPR });
      }
      put(b.x, b.w, 1, true);
    };
    new MutationObserver(() => { if (!moving) requestAnimationFrame(() => toSel(false)); }).observe(nav, { childList: true });
    requestAnimationFrame(() => toSel(true));
    /* drag along the bar: the blob follows the finger and stretches with speed; let go to pick that tab */
    nav.addEventListener('pointerdown', e => {
      if (e.button > 0) return;
      const t0 = e.target.closest('.ap-tab'); if (!t0) return;
      const nr = nav.getBoundingClientRect(), k = nav.offsetWidth / (nr.width || 1);
      let last = e.clientX, lt = performance.now(), dragged = false;
      const mv = ev => {
        const dx = ev.clientX - e.clientX; if (!dragged && Math.abs(dx) < 6) return;
        dragged = true; moving = true; nav.classList.add('lg-drag');
        const cx = (ev.clientX - nr.left) * k, v2 = (ev.clientX - last) / Math.max(8, performance.now() - lt); last = ev.clientX; lt = performance.now();
        const bw = box(t0).w, nx = Math.max(0, Math.min(nav.offsetWidth - bw, cx - bw / 2));
        put(nx, bw, 1 + Math.min(.45, Math.abs(v2) * .35), true);
      };
      const up = ev => {
        removeEventListener('pointermove', mv, true); removeEventListener('pointerup', up, true); removeEventListener('pointercancel', up, true);
        nav.classList.remove('lg-drag');
        if (!dragged) { moving = false; return; }
        const cx = (ev.clientX - nr.left) * k;
        const t = tabs().reduce((a, b) => Math.abs(b.offsetLeft + b.offsetWidth / 2 - cx) < Math.abs(a.offsetLeft + a.offsetWidth / 2 - cx) ? b : a, t0);
        moving = false;
        if (t.classList.contains('on')) toSel(false); else t.click();
        /* the browser's own click that ends the drag must not pick the tab under where it started */
        const eat = ce => { ce.stopPropagation(); ce.preventDefault(); removeEventListener('click', eat, true); };
        addEventListener('click', eat, true); setTimeout(() => removeEventListener('click', eat, true), 300);
      };
      addEventListener('pointermove', mv, true); addEventListener('pointerup', up, true); addEventListener('pointercancel', up, true);
    });
    /* minimise on scroll down, grow back on scroll up */
    let lastY = 0;
    v.addEventListener('scroll', e => {
      const s = e.target; if (!(s instanceof Element) || s === nav || !s.matches('.ap-scroll, .p-appbody, .ph-pane, .ph-pane *')) return;
      const y = s.scrollTop, d = y - lastY; lastY = y;
      if (Math.abs(d) < 3) return;
      nav.classList.toggle('lg-mini', d > 0 && y > 24);
    }, { capture: true, passive: true });
    nav.addEventListener('click', () => { if (nav.classList.contains('lg-mini')) nav.classList.remove('lg-mini'); }, true);
  }

  /* ---------- apps: floating glass controls, adaptive tint, scroll edges ---------- */
  function dressApp(d) {
    const v = d && d.el; if (!v || v.dataset.lgapp) return;
    v.dataset.lgapp = '1';
    v.querySelectorAll('.p-appbar .ab-back, .p-appbar .ab-more').forEach(b => apply(b));
    requestAnimationFrame(() => { if (!v.isConnected) return; tintApp(v); tabBar(v); });
    const body = v.querySelector('.p-appbody');
    if (body && body.querySelector('.ap-scroll, .settings, .explorer, .notepad') && !v.querySelector(':scope > .lg-edge')) v.append(Object.assign(document.createElement('div'), { className: 'lg-edge lg-top', ariaHidden: 'true' }), Object.assign(document.createElement('div'), { className: 'lg-edge lg-bot', ariaHidden: 'true' }));
    if (d.app === 'settings') settingsIcons(v);
  }
  /* Settings > Home Screen: Default / Clear / Tinted glass icons */
  function settingsIcons(v) {
    const st = v.querySelector('.settings'); if (!st || st.querySelector('.lg-iconset')) return;
    const cur = (A.store.get('lg.icons', 'default'));
    const opt = (k, label) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'lg-iopt' + (k === cur ? ' on' : ''); b.dataset.k = k; b.innerHTML = `<i class="lg-iprev lg-iprev-${k}"></i><span></span>`; b.lastChild.textContent = label; b.onclick = () => { setIcons(k); st.querySelectorAll('.lg-iopt').forEach(o => o.classList.toggle('on', o === b)); }; return b; };
    const card = document.createElement('section'); card.className = 'lg-iconset';
    const h = document.createElement('h3'); h.textContent = 'Home Screen icons';
    const row = document.createElement('div'); row.className = 'lg-irow'; row.append(opt('default', 'Default'), opt('clear', 'Clear'), opt('tinted', 'Tinted'));
    const p = document.createElement('p'); p.textContent = 'Clear and Tinted turn every app icon into layered glass over your wallpaper.';
    card.append(h, row, p);
    const field = st.querySelector('.i25-sfield, .i27-sfield');
    if (field) field.after(card); else st.prepend(card);
  }
  function setIcons(k) {
    A.store.set('lg.icons', k);
    document.body.classList.toggle('lg-icons-clear', k === 'clear');
    document.body.classList.toggle('lg-icons-tinted', k === 'tinted');
    document.body.classList.toggle('i25-clear-icons', k === 'clear' && id === 'i2025');
  }

  /* ---------- menus grow out of the button that opened them ---------- */
  let lastBtn = null;
  addEventListener('pointerdown', e => { if (live()) lastBtn = e.target.closest('.ab-more, .lg'); }, true);
  new MutationObserver(ms => {
    if (!live() || calm()) return;
    for (const m of ms) for (const n of m.addedNodes) {
      if (!(n instanceof Element) || !n.matches('.menu-list') || !lastBtn || !lastBtn.isConnected) continue;
      const r = lastBtn.getBoundingClientRect(), mr = n.getBoundingClientRect();
      const ox = r.left + r.width / 2 - mr.left, oy = r.top + r.height / 2 - mr.top;
      n.style.transformOrigin = `${ox}px ${oy}px`;
      n.animate([{ transform: `scale(${Math.max(.08, r.width / mr.width).toFixed(3)}, ${Math.max(.08, r.height / mr.height).toFixed(3)})`, opacity: .2, borderRadius: '999px' }, { transform: 'none', opacity: 1 }], { duration: 480, easing: SPR });
    }
  }).observe(document.body, { childList: true });

  /* ---------- the glass lock-screen clock: the digits refract the wallpaper ---------- */
  function glassClock() {
    const wall = screen.querySelector('.p-wall'), t = screen.querySelector('.p-lock-time'); if (!wall || !t) return;
    const cs = getComputedStyle(wall);
    stage.style.setProperty('--lg-wall', cs.backgroundImage);
    t.classList.add('lg-clock');
    if (!t.dataset.text) new MutationObserver(() => { t.dataset.text = t.textContent; }).observe(t, { childList: true, subtree: true, characterData: true });
    t.dataset.text = t.textContent;
  }

  function attach(api, era) {
    A = api; id = era.id; stage = document.getElementById('phonestage');
    const sc = stage && stage.querySelector('.screen'); if (!sc || sc.dataset.lg) return;
    sc.dataset.lg = '1'; screen = sc;
    stage.classList.add('lg-stage');
    stage.style.setProperty('--lg-spring', SPR);
    setIcons(A.store.get('lg.icons', 'default'));
    const q = s => [...screen.querySelectorAll(s)];
    q('.p-dock, .p-search, .p-wx, .p-calw, .p-lock .p-notif, .p-nc .p-notif, .p-lock-act, .i25-nc-act, .i27-nc-act, .i25-ccbtn, .i27-ccbtn, .p-cc .cc-mod, .iw-libsearch, .iw-jbtn').forEach(el => apply(el));
    screen.addEventListener('pointerdown', press, true);
    /* things that appear later (jiggle Done button, App Library search) */
    new MutationObserver(ms => { for (const m of ms) for (const n of m.addedNodes) if (n instanceof Element) n.querySelectorAll && n.querySelectorAll('.iw-jbtn').forEach(el => apply(el)); }).observe(screen, { childList: true });
    tintHome(); glassClock();
    /* a new wallpaper (walls.js rewrites its style element): tint again */
    let wt = 0;
    new MutationObserver(ms => { if (ms.some(m => m.target.id === 'eos-wall-css' || [...m.addedNodes].some(n => n.id === 'eos-wall-css') || m.target.parentNode && m.target.parentNode.id === 'eos-wall-css')) { clearTimeout(wt); wt = setTimeout(() => { if (live()) { tintHome(); glassClock(); } }, 120); } }).observe(document.head, { childList: true, subtree: true, characterData: true });
    /* Control Centre: its frost lives on a layer under the panel, not on the panel itself, so the panel is no backdrop
       root and the lensed modules refract the frosted screen behind them (liquidglass.css) */
    const cc = screen.querySelector('.p-cc'); if (cc && !screen.querySelector('.lg-ccbg')) cc.before(Object.assign(document.createElement('div'), { className: 'lg-ccbg', ariaHidden: 'true' }));
    screen.querySelectorAll('.p-appview').forEach(v => dressApp({ el: v, app: v.dataset.app }));
    if (!window.__lgOnce) { window.__lgOnce = true; document.addEventListener('deskera:phone-app', e => { if (live()) dressApp(e.detail); }); }
  }
  /* re-measure a glass surface now (after a layout change the ResizeObserver cannot see, e.g. a new border radius) */
  const relens = el => { if (el && el.dataset.lg) lens(el); };
  /* map-building cost so far (main-thread ms, maps made, filters cached): for checks from the console */
  const stats = () => ({ maps: mapN, ms: +mapMs.toFixed(2), avg: mapN ? +(mapMs / mapN).toFixed(2) : 0, filters: made.size });
  window.ErrorOSGlass = { attach, apply, remove, relens, filterFor, swell, stats, get supported() { return OK; } };
})();
