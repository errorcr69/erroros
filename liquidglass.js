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
   5. Pressing glass makes it glow from the touch point and swell like a droplet, then spring back. On Liquid glass (the
      five iPhone-style eras, through the glass engine for i2007 i2013 i2017) it feels like liquid instead: a deeper,
      wider, fold-free lens (PROF_L), a jelly squash anchored at the finger that leans with a drag and wobbles back on a
      damped spring, a one-shot ripple from the touch point, neighbouring controls melting into each other through an
      SVG goo layer, the tab bar's selection blob leaving a droplet that stretches and snaps, and a slight lean towards
      a hovering mouse. All of it runs only on interaction and is off under reduced motion, Smooth graphics, Reduce
      transparency, Data Saver and the Off / Blur levels.
   6. Scroll-edge fades under floating controls, menus that grow out of their button, a glass lock-screen clock,
      and a Home Screen icon style switch (Default, Clear, Tinted) in Settings.
   7. Prism (html.glass-prism, the fourth Glass effects level): a perfectly clear, flat middle and a thick folding bezel
      (PROF_P: the rim folds back like a mirror, one mirrored copy), five colour bands refracted by 104.5 .. 95.5% of
      the shift (a thin warm / cool fringe where things fold), smoothed only inside the band; big text panels keep a frost
      in the middle made in the same filter. One neutral hairline rim (CSS). On the newest phone's lock screen a free tile
      of it can be dragged over the clock (tileSync). Same cache, gates and frosted fallback as the lens; maps are keyed
      with a "P" so Liquid maps never change.
   8. The glass concept (data-lga, set by glassfx.js on the iPhone-style and Mac-style eras): thickness grows with size
      (data-lgsz s/m/l/xl), materialize() bends the lens in from flat when a surface appears (dematerialize() flattens a
      closing one), energize() lights the glass from the touch point under its content and spills a little light onto
      glass neighbours, grow() makes menus and panels grow
      out of what was clicked, under() samples what lies below a surface (wallpaper grid or the element underneath) for
      the light/dark flip. Increase contrast also turns the lens off.
   The desktop "Glass effects" engine (glassfx.js) and the Aurora sign-in reuse apply()/remove() for their surfaces. */
(() => {
  'use strict';
  const root = document.documentElement;
  const ua = navigator.userAgent;
  const CAN = (() => { try { return CSS.supports('backdrop-filter', 'url(#a)') && /Chrome\/|Chromium\//.test(ua) && !/Firefox\//.test(ua); } catch (_) { return false; } })();
  /* "Reduce transparency" in the system settings: no lens (the frosted fallback stays), followed live */
  const rtq = (() => { try { return matchMedia("(prefers-reduced-transparency: reduce)"); } catch (_) { return null; } })();
  /* "Increase contrast": the glass turns solid-ish with a contrasting border (glassfx.css), so no lens either */
  const hcq = (() => { try { return matchMedia('(prefers-contrast: more)'); } catch (_) { return null; } })();
  const lensAllowed = () => CAN && !(rtq && rtq.matches) && !(hcq && hcq.matches);
  let OK = lensAllowed();
  root.classList.toggle('lg-ok', OK);
  const recheck = () => {
    OK = lensAllowed(); root.classList.toggle('lg-ok', OK);
    if (OK) document.querySelectorAll('[data-lg]').forEach(el => lens(el));
    tileSync(); inkSoon();
    if (window.ErrorOSGlassFx) window.ErrorOSGlassFx.sync();
  };
  [rtq, hcq].forEach(q => { if (q && q.addEventListener) q.addEventListener('change', recheck); });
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
  /* lighter graphics with the glass kept (app.js GFX: Auto on a slow device while the era runs on Prism): the lens stays on,
     the extras around it (liquid motion, materialise ramps) go */
  const lean = () => root.classList.contains('gfx-lean');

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
  /* raw Snell shift across the bezel for a slab of relative thickness T whose rim follows h(x) = (1 - (1 - x)^p)^(1/p)
     (x = 0 at the outer edge; p 4: the squircle above, p 2: a round droplet edge) */
  const snell = (x, T, pw = 4) => {
    const u = 1 - x, base = pw === 4 ? 1 - u * u * u * u : 1 - Math.pow(u, pw), h = Math.pow(base, 1 / pw);
    const slope = pw === 4 ? u * u * u * Math.pow(base, -.75) : Math.pow(u, pw - 1) * Math.pow(base, 1 / pw - 1), t1 = Math.atan(slope), t2 = Math.asin(Math.sin(t1) / IOR);
    return { s: (h * T + GAP) * Math.tan(t1 - t2), steep: Math.pow(Math.sin(t1), 2.5) };
  };
  const PROF = (() => {
    const shift = new Float32Array(N), steep = new Float32Array(N); let max = 0;
    for (let i = 0; i < N; i++) {
      const r = snell((i + .5) / N, 1);
      shift[i] = r.s; if (shift[i] > max) max = shift[i];
      steep[i] = r.steep; // how much the surface faces sideways: the specular rim lives where it is steep
    }
    for (let i = 0; i < N; i++) shift[i] /= max;
    return { shift, steep, max }; // max: the largest shift in bezel widths (about two thirds)
  })();
  /* The "liquid" profile (the five iPhone-style eras): a round droplet rim (p 2) on a slab 2.4 times thicker, over a
     wider bezel, so the rim bends far further in. A rim that deep would fold: the shift would fall faster than one pixel
     per pixel near the edge, so two rim pixels sample the same background and the edge shows a mirrored smear (the old
     squircle profile already does that in its outer tenth). So the shift is built from the flat top outward and kept
     monotonic, never falling faster than LIM px per px: the sampled background position always moves forward across
     the bezel (at least 1 - LIM px per px), so the whole rim magnifies (up to 1 / (1 - LIM) = 3.6x) without folding.
     The largest shift comes out at about 0.72 bezel widths, at the very rim. */
  const DEEP = 2.4, LIM = .72, PW = 2;
  const PROF_L = (() => {
    const raw = new Float32Array(N), shift = new Float32Array(N), steep = new Float32Array(N);
    for (let i = 0; i < N; i++) { const r = snell((i + .5) / N, DEEP, PW); raw[i] = r.s; steep[i] = r.steep; }
    shift[N - 1] = Math.min(raw[N - 1], LIM / N / 2);
    for (let i = N - 2; i >= 0; i--) shift[i] = Math.max(shift[i + 1], Math.min(raw[i], shift[i + 1] + LIM / N));
    const max = shift[0];
    for (let i = 0; i < N; i++) shift[i] /= max;
    return { shift, steep, max };
  })();
  /* PRISM (the "Prism" glass level): a flat, perfectly clear middle and a rim that folds back like a mirror, tuned frame by
     frame on the owner's "Prism Warp" reel. It is the same edge as ErrorDownloads' Prism, so both sites look alike. Only
     the band bends (x = 0 at the edge, 1 where the flat middle starts); a pixel x into it shows the spot x + S(x) band
     widths in, with
       S(x) = (1 + PFK) ramp(PXF - x),  PXF = 1 - PFW,
       ramp(z) = 0 (z <= -PFW), (z + PFW)^2 / (4 PFW) (|z| < PFW), z (z >= PFW)          (PFW .08, PFK .75)
     Beyond the fold line (x >= 1) nothing moves. Inside it (the outer 92% of the band) the glass is a mirror: a pixel shows
     what lies as far inside the fold line as it is outside it, magnified 1 / PFK (1.33x), so a letter crossing the edge
     comes back as ONE upside-down copy hugging it, its strokes running on through the fold (a "d" at a side turns into a
     "b"). The fold itself is a short rounded turn (2 PFW of the band), so it has no seam and a stroke lying along it is a
     thin line, never a smeared block. The largest shift (at the rim) is PSM = 1.61 band widths. The pull runs along the
     edge's own normal on the sides and turns PBT (30%) towards the shape's core on the top and bottom (co: see mapURL).
     The band is PBAND (22%) of the short side (less on long bars), up to 46 px. The mask (the map's blue channel) marks
     the band: the filter smooths only there and keeps the middle untouched (or frosted, for big text panels). 128 steps. */
  const PBAND = .22, PFW = .08, PFK = .75, PXF = 1 - PFW, PSM = (1 + PFK) * PXF, PBS = 0, PBT = .3;
  const pramp = z => z <= -PFW ? 0 : z >= PFW ? z : (z + PFW) * (z + PFW) / (4 * PFW);
  const PROF_P = (() => {
    const shift = new Float32Array(N), steep = new Float32Array(N), mask = new Float32Array(N);
    for (let i = 0; i < N; i++) { // i = 0 at the edge, N - 1 by the flat middle (as in the other profiles)
      const x = (i + .5) / N, t = Math.min(1, (1 - x) / .3);
      shift[i] = (1 + PFK) * pramp(PXF - x) / PSM; steep[i] = 0; mask[i] = t * t * (3 - 2 * t);
    }
    return { shift, steep, mask, max: PSM, co: true };
  })();
  const PMAX = PROF_P.max;
  /* the bezel width for a shape: 14 to 28 px scaled to its short side (wider and deeper for k > 1), never past its middle;
     the liquid profile: 20 to 44 px, 45% of the short side (never past 48%); prism: PBAND (22%) of the short side up to 46 px (16%
     on long bars, more than 5x as long as tall, so a thin taskbar keeps a clear middle) */
  const bezel = (w, h, k, L, PR) => { const m = Math.min(w, h); return PR ? Math.max(3, Math.min(46 * k, m * (Math.max(w, h) > 5 * m ? .16 : PBAND))) : L ? Math.max(4, Math.min(m * .48, Math.max(20, Math.min(44 * k, m * .45)))) : Math.max(4, Math.min(m * .42, Math.max(14, Math.min(28 * k, m * .3)))); };
  /* One map per (width, height, radius, bezel). R and G: the inward shift along the shape's surface normal (signed
     distance field of the rounded rectangle), 128 = no shift. B: the specular rim, pow(max(0, n . light), k) from the
     same normals, bright towards the top-left light and faint on the opposite edge, concentrated where the surface is
     steep. Big surfaces (desktop Start menus, the sign-in card) get a half-resolution map: the feImage scales it up
     smoothly and building it costs a quarter of the main-thread time. Only the bezel ring is computed per pixel. */
  const LX = -.55, LY = -.835; // the light, from the top-left (unit vector, screen y down)
  let mapMs = 0, mapN = 0;
  function mapURL(w, h, r, band, P = PROF, sq = false) {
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
        if (qx > 0 && qy > 0 && sq) { // a continuous (squircle) corner, |x|^4 + |y|^4 = r^4 (CSS corner-shape: squircle)
          const a = qx / r, b = qy / r, a3 = a * a * a, b3 = b * b * b, l = Math.hypot(a3, b3) || 1;
          dist = (Math.pow(a3 * a + b3 * b, .25) - 1) * r; nx = a3 / l; ny = b3 / l;
        } else if (qx > 0 && qy > 0) { const l = Math.hypot(qx, qy) || 1; dist = l - r; nx = qx / l; ny = qy / l; }
        else if (qx > qy) { dist = qx - r; nx = 1; ny = 0; } else { dist = qy - r; nx = 0; ny = 1; }
        const e = -dist; if (e < 0 || e >= band) continue;
        const j = Math.min(N - 1, (e / band * N) | 0), s = P.shift[j], o = (my * mw + mx) * 4;
        let ox = nx * (px < 0 ? -1 : 1), oy = ny * sy; // outward normal
        if (P.co) { // the Prism's pull (ErrorDownloads' field() co): straight in on the sides, turned towards the core on top / bottom
          let ux = nx, uy = ny; const rr = Math.min(band * 1.05, hx, hy);
          if (r < rr) { // tight corners: the normal of the same box with corners the band deep (no kink inside the band)
            const jx = ax - (hx - rr), jy = ay - (hy - rr);
            if (jx > 0 && jy > 0) { const l = Math.hypot(jx, jy); ux = jx / l; uy = jy / l; } else if (jx > jy) { ux = 1; uy = 0; } else { ux = 0; uy = 1; }
          }
          ux *= px < 0 ? -1 : 1; uy *= sy;
          const cm = Math.min(hx, hy), cx = hx - cm, cy = hy - cm; // the core: a square's centre, a long box's middle line
          const ex = px - Math.max(-cx, Math.min(cx, px)), ey = py - Math.max(-cy, Math.min(cy, py)), el = Math.hypot(ex, ey);
          if (el > 1e-6) {
            const be = PBS + (PBT - PBS) * uy * uy; ux += (ex / el - ux) * be; uy += (ey / el - uy) * be;
            const l = Math.hypot(ux, uy); if (l > 1e-6) { ox = ux / l; oy = uy / l; }
          }
        }
        /* sample from further in: the rim magnifies and bends what is behind it */
        d[o] = 128 - Math.round(ox * s * 127); d[o + 1] = 128 - Math.round(oy * s * 127);
        if (P.mask) { d[o + 2] = Math.round(255 * P.mask[j]); continue; } // the prism: blue marks the folding band
        const dt = ox * LX + oy * LY;
        d[o + 2] = Math.round(255 * P.steep[j] * (dt > 0 ? Math.pow(dt, 3) : .3 * Math.pow(-dt, 3)));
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
     L (liquid, the iPhone-style phones): the deep, wide, fold-free profile above, a stronger colour split
     (red .865, green .93, blue 1 of the shift: about 4 px of fringe on a 40 px rim) and a brighter specular rim. Those
     surfaces also keep their frost light (liquidglass.css, glassfx-phone.css), so the bent rim stays sharp and readable.
     The filter: refract red, green and blue by slightly different amounts (blue bends most, like real glass: a faint
     colour fringe at the rim), recombine, lift saturation, then lay the specular rim over it. */
  /* The prism's colour split: five colour bands (red, yellow, green, cyan, blue), each refracted by its own share of the
     shift (red most, blue least: 1 + PSPREAD (i / 4 - .5), PSPREAD -.09 as in ErrorDownloads) and keeping only its share
     of red, green and blue. Each colour column
     sums to one, so where nothing bends (the clear middle) the five add up to the backdrop exactly; where the shift changes
     fast (the folds) they drift a pixel or two apart into a thin warm fringe on one side and a cool one on the other. */
  const PSPREAD = -.09;
  const BANDS = [[1, 0, 0], [1, 1, 0], [0, 1, 0], [0, 1, 1], [0, 0, 1]].map((c, i, all) => {
    const sum = [0, 1, 2].map(k => all.reduce((a, b) => a + b[k], 0));
    return [+(1 + PSPREAD * (i / (all.length - 1) - .5)).toFixed(4), ...c.map((v, k) => +(v / sum[k]).toFixed(4))];
  });
  /* fr (Prism only): frost for the middle of a big text panel, as a blur radius in px (0: clear); sq: squircle corners */
  function filterFor(w, h, r, k = 1, L = false, PR = false, fr = 0, sq = false) {
    w = Math.max(8, Math.round(w / 2) * 2); h = Math.max(8, Math.round(h / 2) * 2); r = Math.min(Math.round(r), w / 2, h / 2);
    k = Math.max(.5, Math.min(3, +k || 1)); L = !!L; PR = !!PR; fr = PR ? Math.max(0, Math.min(40, Math.round(+fr || 0))) : 0; sq = PR && !!sq;
    const key = `${w}x${h}r${r}d${window.devicePixelRatio || 1}` + (k !== 1 ? `k${k}` : '') + (PR ? 'P' + (fr ? `f${fr}` : '') + (sq ? 'q' : '') : L ? 'L' : '');
    if (made.has(key)) { const f = made.get(key); made.delete(key); made.set(key, f); return f; } // most recently used last
    if (PR) return prismFilter(w, h, r, k, key, fr, sq);
    const P = L ? PROF_L : PROF, band = Math.round(bezel(w, h, k, L)), S = +(2 * P.max * band).toFixed(1); // scale: map value 255 = the largest shift in px
    const disp = L ? [.865, .93, 1] : [.92, .96, 1];
    const fid = 'lg-' + key.replace(/\./g, '_');
    const el = document.createElementNS(NS, 'filter');
    el.setAttribute('id', fid);
    el.setAttribute('x', '0'); el.setAttribute('y', '0'); el.setAttribute('width', w); el.setAttribute('height', h);
    el.setAttribute('filterUnits', 'userSpaceOnUse'); el.setAttribute('primitiveUnits', 'userSpaceOnUse'); el.setAttribute('color-interpolation-filters', 'sRGB');
    const ch = (f, m, res) => `<feDisplacementMap in="SourceGraphic" in2="m" scale="${(S * f).toFixed(1)}" xChannelSelector="R" yChannelSelector="G" result="d${res}"/><feColorMatrix in="d${res}" type="matrix" values="${m} 0 0 0 1 0" result="${res}"/>`;
    el.innerHTML = `<feImage href="${mapURL(w, h, r, band, P)}" x="0" y="0" width="${w}" height="${h}" preserveAspectRatio="none" result="m"/>`
      + ch(disp[0], '1 0 0 0 0 0 0 0 0 0 0 0 0 0 0', 'r') + ch(disp[1], '0 0 0 0 0 0 1 0 0 0 0 0 0 0 0', 'g') + ch(disp[2], '0 0 0 0 0 0 0 0 0 0 0 0 1 0 0', 'b')
      + '<feComposite in="r" in2="g" operator="arithmetic" k2="1" k3="1" result="rg"/><feComposite in="rg" in2="b" operator="arithmetic" k2="1" k3="1" result="rgb"/>'
      + `<feColorMatrix in="rgb" type="matrix" values="${LIFT}" result="lift"/>`
      + `<feColorMatrix in="m" type="matrix" values="0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 ${L ? '.72' : '.62'} 0 0" result="spec"/>`
      + '<feComposite in="spec" in2="lift" operator="over"/>';
    defsEl().append(el);
    made.set(key, fid);
    trim();
    return fid;
  }
  /* the Prism filter: the folding map (PROF_P), the five refracted colour bands added back together (colours the fold smears
     over each other come out richer), then only inside the band (the map's blue channel as a mask) a light smoothing
     (feDisplacementMap picks the nearest pixel, so a magnified rim would show steps). The middle is the backdrop itself: no
     blur, tint or lift (a lift only in the band would outline the flat middle on a smooth wallpaper), unless fr frosts it
     (big panels that carry text; their rim still folds sharp). No glow in the filter: the rim light is a CSS hairline on
     the surface's rim layer. */
  function prismFilter(w, h, r, k, key, fr = 0, sq = false) {
    /* a frosted text panel folds only a narrow rim (at most 7 px, reaching 12 px in) and folds its own frost (the shapes behind it come back
       soft, never as a sharp smear next to a label) */
    const band = Math.round(fr ? Math.min(7, bezel(w, h, k, false, true)) : bezel(w, h, k, false, true)), S = 2 * PMAX * band;
    const fid = 'lg-' + key.replace(/\./g, '_');
    const el = document.createElementNS(NS, 'filter');
    el.setAttribute('id', fid);
    el.setAttribute('x', '0'); el.setAttribute('y', '0'); el.setAttribute('width', w); el.setAttribute('height', h);
    el.setAttribute('filterUnits', 'userSpaceOnUse'); el.setAttribute('primitiveUnits', 'userSpaceOnUse'); el.setAttribute('color-interpolation-filters', 'sRGB');
    let html = `<feImage href="${mapURL(w, h, r, band, PROF_P, sq)}" x="0" y="0" width="${w}" height="${h}" preserveAspectRatio="none" result="m"/>`
      + (fr ? `<feGaussianBlur in="SourceGraphic" stdDeviation="${fr}" edgeMode="duplicate" result="fz"/>` : '');
    BANDS.forEach(([f, cr, cg, cb], i) => {
      html += `<feDisplacementMap in="${fr ? 'fz' : 'SourceGraphic'}" in2="m" scale="${(S * f).toFixed(1)}" xChannelSelector="R" yChannelSelector="G" result="d${i}"/>`
        + `<feColorMatrix in="d${i}" type="matrix" values="${cr} 0 0 0 0 0 ${cg} 0 0 0 0 0 ${cb} 0 0 0 0 0 1 0" result="b${i}"/>`
        + (i ? `<feComposite in="${i > 1 ? 's' + (i - 1) : 'b0'}" in2="b${i}" operator="arithmetic" k2="1" k3="1" result="s${i}"/>` : '');
    });
    html += `<feGaussianBlur in="s${BANDS.length - 1}" stdDeviation=".6" edgeMode="duplicate" result="sm"/>`
      + '<feColorMatrix in="m" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 0 0" result="mk"/>'
      + '<feComposite in="sm" in2="mk" operator="in" result="rim"/>'
      + `<feComposite in="${fr ? 'fz' : 'SourceGraphic'}" in2="mk" operator="out" result="mid"/>`
      + '<feComposite in="rim" in2="mid" operator="arithmetic" k2="1" k3="1"/>';
    el.innerHTML = html;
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
  /* only glass on screen is drawn: a surface that leaves the view (another home page, a closed panel, a scrolled list)
     drops its filter, and gets it back (made or taken from the cache) when it returns */
  const vis = typeof IntersectionObserver === 'function' ? new IntersectionObserver(es => es.forEach(e => {
    const el = e.target, off = !e.isIntersecting; if (off === !!el._lgOff) return; el._lgOff = off; lens(el);
  }), { rootMargin: '48px' }) : null;
  /* the Prism level (glassfx.js puts html.glass-prism): every lensed surface takes the prism filter */
  const prismOn = () => root.classList.contains('glass-prism');
  const MZ = new WeakMap(); // surfaces whose lens is ramping (materialize)
  /* size -> thickness (the iPhone- and Mac-style eras, data-lga): a bigger piece of glass is a thicker slab, so its rim is
     wider and bends further (k grows with its size, the square root of its area: .85 for small buttons, up to 1.3 for big
     panels; quantised so
     sizes share maps), and it casts a deeper shadow (data-lgsz s | m | l | xl, styled in glassfx.css / liquidglass.css) */
  const sizeOf = m => (m < 56 ? 's' : m < 130 ? 'm' : m < 300 ? 'l' : 'xl');
  const THICK = { s: .85, m: 1, l: 1.15, xl: 1.3 };
  const frostOf = cs => { const v = parseFloat(cs.getPropertyValue('--gl-blur')); return Number.isFinite(v) ? v : 10; };
  function lens(el) {
    if (!el.isConnected || !el.dataset.lg) return;
    const w = el.offsetWidth, h = el.offsetHeight; if (!w || !h) return;
    let k = +el.dataset.lgk || 1;
    /* the size class is kept on every surface (Prism keeps the full frost on big, text-carrying panels: glassfx.css);
       only the glass concept (data-lga) turns it into thickness */
    const sz = sizeOf(Math.sqrt(w * h)); if (el.dataset.lgsz !== sz) el.dataset.lgsz = sz;
    if (Math.min(w, h) >= 120 || el.dataset.lgfr) { if (!el.dataset.lgp) el.dataset.lgp = '1'; } else if (el.dataset.lgp) delete el.dataset.lgp; // a big panel (or a bar that carries text: glassfx.js panel)
    if (el.dataset.lga) k = Math.round(k * THICK[sz] * 20) / 20;
    if (!OK) return;
    /* off screen (scrolled, paged or clipped away, or inside something hidden): no filter is drawn or made for it until it
       comes back into view (vis below); 'none' makes the whole backdrop-filter drop out, and children inherit nothing */
    if (el._lgOff) { const mz = MZ.get(el); if (mz) mz.stop(); if (el.style.getPropertyValue('--lg-f') !== 'none') el.style.setProperty('--lg-f', 'none'); return; }
    const cs = getComputedStyle(el); let r = parseFloat(cs.borderTopLeftRadius) || 0; if (/%/.test(cs.borderTopLeftRadius)) r = Math.min(w, h) / 2;
    /* Prism: a big panel that carries text (a menu, Start, Control Centre: the desktop engine's data-lgp surfaces) keeps its
       frost in the middle, made inside the filter so its rim still folds sharp; everything else is clear */
    if (prismOn() && screen && screen.contains(el) && el.matches(INK)) inkSoon(300); // its label scrim (Prism) follows its new place
    const PR = prismOn(), fr = PR && el.classList.contains('gl-on') && (el.dataset.lgp || el.classList.contains('menu-list')) ? frostOf(cs) : 0;
    const f = `url(#${filterFor(w, h, r, k, el.dataset.lgd === '1', PR, fr, el.dataset.lgq === '1')})`;
    /* materialising: the ramp keeps running on a copy of the new filter instead of being cut off */
    const mz = MZ.get(el); if (mz && mz.live()) { if (mz.f !== f) mz.retarget(f); return; }
    if (el.style.getPropertyValue('--lg-f') !== f) el.style.setProperty('--lg-f', f);
  }
  /* the level changed between Liquid and Prism: every surface swaps its filter (maps are cached per kind) */
  let wasPrism = prismOn();
  new MutationObserver(() => { tileSync(); const p = prismOn(); if (p === wasPrism) return; wasPrism = p; document.querySelectorAll('[data-lg]').forEach(lens); inkSoon(); }).observe(root, { attributes: true, attributeFilter: ['class'] });
  /* make an element glass: lens + specular rims + droplet press.
     o.kind tags the surface (data-lg); o.spec === false skips the rim element (for elements that cannot hold children,
     or that draw their own rim); o.cls adds a class (the desktop glass engine marks its surfaces with it). */
  function apply(el, o = {}) {
    if (!el || el.dataset.lg) return el;
    el.dataset.lg = o.kind || '1';
    el.classList.add('lg');
    if (o.cls) el.classList.add(o.cls);
    if (o.k && o.k !== 1) el.dataset.lgk = o.k;
    if (o.deep) el.dataset.lgd = '1';
    if (o.apple) el.dataset.lga = '1';
    if (o.spec !== false && !el.querySelector(':scope > .lg-spec')) el.append(Object.assign(document.createElement('span'), { className: 'lg-spec', ariaHidden: 'true' }));
    /* observed even while the lens is off (Reduce transparency), so turning it back on later still follows resizes */
    if (ro) ro.observe(el);
    if (vis) vis.observe(el);
    lens(el);
    return el;
  }
  /* undo apply(): used when a glass level is switched off (desktop eras, the Aurora card) */
  function remove(el, o = {}) {
    if (!el || !el.dataset.lg) return el;
    if (ro) ro.unobserve(el);
    if (vis) vis.unobserve(el); el._lgOff = false;
    const mz = MZ.get(el); if (mz) mz.stop();
    delete el.dataset.lg; delete el.dataset.lgk; delete el.dataset.lgd; delete el.dataset.lga; delete el.dataset.lgsz; delete el.dataset.lgp;
    el.classList.remove('lg', 'lg-press');
    if (o.cls) el.classList.remove(o.cls);
    el.style.removeProperty('--lg-f');
    const sp = el.querySelector(':scope > .lg-spec'); if (sp) sp.remove();
    return el;
  }

  /* ---------- liquid motion: jelly press, wobble, lean, ripple and merging (on interaction only) ---------- */
  /* Everything here runs only from a pointer event and ends by itself: WAAPI animations on transform-type
     properties (scale, translate) and opacity, no rAF loop when idle. It is the "Liquid glass" look of the phones, so
     it stays off under reduced motion, Smooth graphics (perf-lite), Reduce transparency, Data Saver and the Off / Blur
     levels; there the old gentle swell (or, with reduced motion, only the glow) remains. */
  const saveData = () => { try { return !!(navigator.connection && navigator.connection.saveData); } catch (_) { return false; } };
  const liquidOK = () => !calm() && !lite() && !lean() && !saveData() && !(rtq && rtq.matches) && root.classList.contains('glass-liquid');
  /* a damped spring x(t) = 1 - e^(-z w t) (cos(wd t) + z w / wd sin(wd t)) as a CSS linear() easing; w in rad/s, over ms */
  const linOK = (() => { try { return CSS.supports('animation-timing-function', 'linear(0, 1)'); } catch (_) { return false; } })();
  function springEase(z, w, ms, n = 64) {
    if (!linOK) return 'cubic-bezier(.3,1.5,.4,1)';
    const T = ms / 1000, wd = w * Math.sqrt(1 - z * z), p = [];
    for (let i = 0; i <= n; i++) { const t = i / n * T; p.push(i === n ? '1' : (1 - Math.exp(-z * w * t) * (Math.cos(wd * t) + z * w / wd * Math.sin(wd * t))).toFixed(4)); }
    return `linear(${p.join(', ')})`;
  }
  /* SQUASH: the press, z .5 / w 32 rad/s over 260 ms (one small overshoot). WOBBLE: the release, z .24 / w 26 rad/s
     (a 4 Hz wobble whose overshoots fall 3.2 % -> 1.5 % -> 0.7 % of a 7 % squash) over 680 ms. SOFT: hover leave. */
  const SQUASH = springEase(.5, 32, 260), WOBBLE = springEase(.24, 26, 680), SOFT = springEase(.32, 24, 520);
  const LQ = new WeakMap();
  const lq = el => { let q = LQ.get(el); if (!q) LQ.set(el, q = { sx: 1, sy: 1, tx: 0, ty: 0, a: null, o: null, held: false, hov: false }); return q; };
  const f4 = v => +v.toFixed(4);
  function put(el, q) { el.style.scale = `${f4(q.sx)} ${f4(q.sy)}`; el.style.translate = `${q.tx.toFixed(2)}px ${q.ty.toFixed(2)}px`; }
  /* where a running spring has the surface right now (so a new press starts from there, without a jump) */
  function grab(el, q) {
    if (!q.a) return;
    const cs = getComputedStyle(el), sc = (cs.scale === 'none' ? '1 1' : cs.scale).split(' ').map(parseFloat), tr = (cs.translate === 'none' ? '0px 0px' : cs.translate).split(' ').map(parseFloat);
    q.sx = sc[0] || 1; q.sy = sc.length > 1 ? sc[1] : q.sx; q.tx = tr[0] || 0; q.ty = tr[1] || 0;
    q.a.cancel(); q.a = null; put(el, q);
  }
  /* let go: the surface springs from wherever it is back to rest; the finger's transform origin is restored after */
  function settle(el, ease, ms) {
    const q = lq(el); if (q.a) grab(el, q);
    if (q.sx === 1 && q.sy === 1 && !q.tx && !q.ty) { el.style.removeProperty('scale'); el.style.removeProperty('translate'); restoreO(el, q); return; }
    const from = { scale: `${f4(q.sx)} ${f4(q.sy)}`, translate: `${q.tx.toFixed(2)}px ${q.ty.toFixed(2)}px` };
    q.sx = q.sy = 1; q.tx = q.ty = 0;
    el.style.removeProperty('scale'); el.style.removeProperty('translate');
    const a = q.a = el.animate([from, { scale: '1 1', translate: '0px 0px' }], { duration: ms, easing: ease });
    /* done: the finger's transform origin goes back, and a mouse still over the glass gets its hover lean (eased in) */
    a.onfinish = () => { if (q.a === a) { q.a = null; if (!q.held) { restoreO(el, q); if (hovEl === el) leanIn(el, q); } } };
    /* cancelled by anything other than a new press (which sets its own origin): never leave the finger's origin behind */
    a.oncancel = () => { if (!q.held && (q.a === a || q.a == null)) restoreO(el, q); };
  }
  function restoreO(el, q) { if (q.o != null) { el.style.transformOrigin = q.o; q.o = null; } }
  const cssAnim = a => (typeof CSSTransition === 'function' && a instanceof CSSTransition) || (typeof CSSAnimation === 'function' && a instanceof CSSAnimation);
  const rb = (v, c) => c * Math.tanh(v / c); // rubber band: follows the finger, never past c
  /* the jelly press: squash like a droplet under the finger (wider and flatter, anchored where the finger is), lean and
     stretch towards a dragging finger, then wobble back with the spring on release. a: squash amount by size */
  function jelly(el, e, k, lean) {
    const q = lq(el); grab(el, q); q.held = true;
    const w = el.offsetWidth, h = el.offsetHeight, r = el.getBoundingClientRect();
    const a = el.dataset.lg === 'tab' ? .03 : w > 300 ? .03 : w > 200 ? .04 : w > 100 ? .07 : .1;
    if (getComputedStyle(el).transform === 'none') {
      if (q.o == null) q.o = el.style.transformOrigin;
      el.style.transformOrigin = `${((e.clientX - r.left) * k).toFixed(1)}px ${((e.clientY - r.top) * k).toFixed(1)}px`;
    }
    const base = { sx: 1 + a, sy: 1 - a * .75 };
    const from = { scale: `${f4(q.sx)} ${f4(q.sy)}`, translate: `${q.tx.toFixed(2)}px ${q.ty.toFixed(2)}px` };
    q.sx = base.sx; q.sy = base.sy; put(el, q);
    q.a = el.animate([from, { scale: `${f4(base.sx)} ${f4(base.sy)}`, translate: `${q.tx.toFixed(2)}px ${q.ty.toFixed(2)}px` }], { duration: 260, easing: SQUASH });
    let raf = 0, mx = e.clientX, my = e.clientY, dragged = false;
    const step = () => {
      raf = 0; if (!q.held) return;
      const dx = (mx - e.clientX) * k, dy = (my - e.clientY) * k;
      if (q.a) { q.a.cancel(); q.a = null; }
      q.tx = rb(dx * .22, 7); q.ty = rb(dy * .22, 7);
      q.sx = base.sx + Math.min(.06, Math.abs(dx) / w * .25) - Math.min(.03, Math.abs(dy) / h * .08);
      q.sy = base.sy + Math.min(.06, Math.abs(dy) / h * .25) - Math.min(.03, Math.abs(dx) / w * .08);
      put(el, q);
    };
    const mv = ev => { if (ev.pointerId !== e.pointerId) return; mx = ev.clientX; my = ev.clientY; if (!dragged && Math.hypot(mx - e.clientX, my - e.clientY) < 4) return; dragged = true; if (!raf) raf = requestAnimationFrame(step); };
    const up = ev => {
      if (ev.pointerId !== e.pointerId) return;
      removeEventListener('pointermove', mv, true); removeEventListener('pointerup', up, true); removeEventListener('pointercancel', up, true);
      cancelAnimationFrame(raf); raf = 0; q.held = false;
      /* after the click: a control with its own scale animation on release (the iPhone-style lock buttons bounce on
         their own) keeps it, without a second spring on top; everything else wobbles back */
      setTimeout(() => {
        if (q.held) return;
        const own = el.getAnimations().some(a => a !== q.a && a.playState === 'running' && a.effect && a.effect.getKeyframes().some(k => 'scale' in k) && !cssAnim(a));
        if (!own) { settle(el, WOBBLE, 680); return; }
        grab(el, q); q.sx = q.sy = 1; q.tx = q.ty = 0; el.style.removeProperty('scale'); el.style.removeProperty('translate'); restoreO(el, q);
      }, 0);
    };
    if (lean) addEventListener('pointermove', mv, { capture: true, passive: true });
    addEventListener('pointerup', up, true); addEventListener('pointercancel', up, true);
  }
  /* a one-shot ripple from the touch point: a light ring on the glass's rim layer that grows and fades (transform, opacity) */
  function ripple(el, x, y) {
    const sp = el.querySelector(':scope > .lg-spec'); if (!sp) return;
    const w = el.offsetWidth, h = el.offsetHeight, R = Math.min(260, Math.hypot(Math.max(x, w - x), Math.max(y, h - y)));
    const d = Object.assign(document.createElement('i'), { className: 'lg-rip' }); d.setAttribute('aria-hidden', 'true');
    d.style.cssText = `width:${(2 * R).toFixed(0)}px;height:${(2 * R).toFixed(0)}px;left:${(x - R).toFixed(1)}px;top:${(y - R).toFixed(1)}px`;
    sp.querySelectorAll('.lg-rip').forEach(o => o.remove());
    sp.append(d);
    const an = d.animate([{ transform: 'scale(.06)', opacity: .95 }, { transform: 'scale(.55)', opacity: .7, offset: .45 }, { transform: 'scale(1)', opacity: 0 }], { duration: 640, easing: 'cubic-bezier(.2,.6,.35,1)' });
    an.onfinish = an.oncancel = () => d.remove();
  }
  /* merging: a pressed glass control melts into the neighbour it sits next to (same parent, at most 30 px apart, side by
     side or stacked), on the side the finger leans to. A small SVG layer behind the two holds a blob per control and two
     half bridges; an SVG goo filter (blur, then a hard alpha threshold) turns them into one liquid shape. The bridges grow
     from each control's edge while pressed (the necks join) and pull back on release (the neck thins and snaps). A mask
     keeps the liquid off the controls themselves, so their text and tint stay exactly as they are. */
  let gooN = 0;
  function gooFilter() {
    const d = defsEl(); if (d.querySelector('#lg-goo')) return;
    const f = document.createElementNS(NS, 'filter');
    f.setAttribute('id', 'lg-goo'); f.setAttribute('x', '-30%'); f.setAttribute('y', '-60%'); f.setAttribute('width', '160%'); f.setAttribute('height', '220%'); f.setAttribute('color-interpolation-filters', 'sRGB');
    f.innerHTML = '<feGaussianBlur in="SourceGraphic" stdDeviation="4.5" result="b"/><feColorMatrix in="b" type="matrix" values="1 0 0 0 0 0 1 0 0 0 0 0 1 0 0 0 0 0 19 -8"/>';
    d.append(f);
  }
  const isGlass = x => !!(x && (x.dataset.lg || x.classList.contains('gl-on') || x.classList.contains('gl-rim')));
  function neighbour(el, e, k) {
    const p = el.parentElement; if (!p) return null;
    const A = el.getBoundingClientRect(), fx = e.clientX - (A.left + A.width / 2), fy = e.clientY - (A.top + A.height / 2);
    let best = null, bs = Infinity;
    for (const b of p.children) {
      if (b === el || !isGlass(b) || !b.offsetWidth || getComputedStyle(b).position === 'static') continue;
      const B = b.getBoundingClientRect();
      const ox = Math.min(A.right, B.right) - Math.max(A.left, B.left), oy = Math.min(A.bottom, B.bottom) - Math.max(A.top, B.top);
      let dir = null, gap = 0;
      if (oy >= Math.min(A.height, B.height) * .4) { if (B.left >= A.right - 1) { dir = [1, 0]; gap = B.left - A.right; } else if (B.right <= A.left + 1) { dir = [-1, 0]; gap = A.left - B.right; } }
      else if (ox >= Math.min(A.width, B.width) * .4) { if (B.top >= A.bottom - 1) { dir = [0, 1]; gap = B.top - A.bottom; } else if (B.bottom <= A.top + 1) { dir = [0, -1]; gap = A.top - B.bottom; } }
      if (!dir || gap * k > 30 || gap < 0) continue;
      const lean = (dir[0] * fx / (A.width / 2) + dir[1] * fy / (A.height / 2)); // -1..1: is the finger on that side?
      const sc = gap * k - lean * 24;
      if (sc < bs) { bs = sc; best = { b, B, dir, gap }; }
    }
    return best;
  }
  function merge(el, e, k) {
    const nb = neighbour(el, e, k); if (!nb) return;
    gooFilter();
    const p = el.parentElement, A = el.getBoundingClientRect(), { b, B, dir } = nb, PAD = 18;
    const U = { l: Math.min(A.left, B.left) - PAD / k, t: Math.min(A.top, B.top) - PAD / k, r: Math.max(A.right, B.right) + PAD / k, b: Math.max(A.bottom, B.bottom) + PAD / k };
    const sv = document.createElementNS(NS, 'svg'); sv.setAttribute('class', 'lg-goo'); sv.setAttribute('aria-hidden', 'true'); sv.setAttribute('focusable', 'false');
    sv.style.cssText = 'position:absolute;left:0;top:0;width:0;height:0';
    p.prepend(sv);
    const o = sv.getBoundingClientRect(), W = (U.r - U.l) * k, H = (U.b - U.t) * k;
    sv.style.cssText = `position:absolute;left:${((U.l - o.left) * k).toFixed(1)}px;top:${((U.t - o.top) * k).toFixed(1)}px;width:${W.toFixed(1)}px;height:${H.toFixed(1)}px`;
    sv.setAttribute('viewBox', `0 0 ${W.toFixed(1)} ${H.toFixed(1)}`);
    const loc = (R, el2) => { const cs = getComputedStyle(el2), w = el2.offsetWidth, h = el2.offsetHeight; let rr = parseFloat(cs.borderTopLeftRadius) || 0; if (/%/.test(cs.borderTopLeftRadius)) rr = Math.min(w, h) / 2; return { x: (R.left - U.l) * k, y: (R.top - U.t) * k, w: R.width * k, h: R.height * k, r: Math.min(rr, R.width * k / 2, R.height * k / 2) }; };
    const a = loc(A, el), c = loc(B, b), id = 'lg-gm' + (++gooN);
    const rect = (q, inset, fill, cls) => `<rect ${cls ? `class="${cls}" ` : ''}x="${(q.x + inset).toFixed(1)}" y="${(q.y + inset).toFixed(1)}" width="${Math.max(1, q.w - 2 * inset).toFixed(1)}" height="${Math.max(1, q.h - 2 * inset).toFixed(1)}" rx="${Math.max(0, q.r - inset).toFixed(1)}" fill="${fill}"/>`;
    /* the neck sits under the finger along the shared edge (the middle of it for round controls), and the blobs that the
       goo joins are only a window of each control around the neck, so two long cards melt at one point, not along the edge */
    const horiz = dir[0] !== 0, gapPx = nb.gap * k;
    const thick = Math.min(44, Math.max(12, (horiz ? Math.min(a.h, c.h) : Math.min(a.w, c.w)) * .5));
    const lo = horiz ? Math.max(a.y, c.y) : Math.max(a.x, c.x), hi = horiz ? Math.min(a.y + a.h, c.y + c.h) : Math.min(a.x + a.w, c.x + c.w);
    const mid = (lo + hi) / 2, slack = Math.max(0, (hi - lo) / 2 - Math.max(a.r, c.r, thick)), fpos = horiz ? (e.clientY - U.t) * k : (e.clientX - U.l) * k;
    const axis = mid + Math.max(-slack, Math.min(slack, fpos - mid)), win = thick * 2.6;
    const blob = q => { const b2 = horiz ? { x: q.x, w: q.w, y: Math.max(q.y, axis - win / 2), h: 0 } : { y: q.y, h: q.h, x: Math.max(q.x, axis - win / 2), w: 0 };
      if (horiz) b2.h = Math.min(q.y + q.h, axis + win / 2) - b2.y; else b2.w = Math.min(q.x + q.w, axis + win / 2) - b2.x;
      return { ...b2, r: Math.min(q.r, b2.w / 2, b2.h / 2) }; };
    /* the two half bridges: from each control's facing edge to the middle of the gap (plus an overlap under the control) */
    const half = (q, sgn) => { // sgn: +1 grows along dir from q's facing edge
      const len = gapPx / 2 + 14, cx = horiz ? (dir[0] > 0 === sgn > 0 ? q.x + q.w : q.x) : axis, cy = horiz ? axis : (dir[1] > 0 === sgn > 0 ? q.y + q.h : q.y);
      const d0 = horiz ? dir[0] * sgn : dir[1] * sgn; // +1: grows right/down
      const x = horiz ? (d0 > 0 ? cx - 14 : cx + 14 - len) : cx - thick / 2, y = horiz ? cy - thick / 2 : (d0 > 0 ? cy - 14 : cy + 14 - len);
      const w = horiz ? len : thick, h = horiz ? thick : len, ox = horiz ? (d0 > 0 ? 0 : 100) : 50, oy = horiz ? 50 : (d0 > 0 ? 0 : 100);
      return `<rect class="lg-gb" x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}" rx="${(thick / 2).toFixed(1)}" fill="#fff" style="transform-box:fill-box;transform-origin:${ox}% ${oy}%;transform:scale(${horiz ? '0, 1' : '1, 0'})"/>`;
    };
    sv.innerHTML = `<defs><mask id="${id}" maskUnits="userSpaceOnUse" x="0" y="0" width="${W.toFixed(1)}" height="${H.toFixed(1)}"><rect width="100%" height="100%" fill="#fff"/>${rect(a, 1.5, '#000')}${rect(c, 1.5, '#000')}</mask></defs>`
      + `<g class="lg-gm" mask="url(#${id})"><g filter="url(#lg-goo)">${rect(blob(a), 5, '#fff')}${rect(blob(c), 5, '#fff')}${half(a, 1)}${half(c, -1)}</g></g>`;
    const bridges = [...sv.querySelectorAll('.lg-gb')], open = horiz ? 'scale(1, 1)' : 'scale(1, 1)', shut = horiz ? 'scale(0, .55)' : 'scale(.55, 0)';
    bridges.forEach(g => g.animate([{ transform: horiz ? 'scale(0, 1)' : 'scale(1, 0)' }, { transform: open }], { duration: 300, easing: SQUASH, fill: 'forwards' }));
    sv.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 160, easing: 'ease-out', fill: 'forwards' });
    const up = ev => {
      if (ev.pointerId !== e.pointerId) return;
      removeEventListener('pointerup', up, true); removeEventListener('pointercancel', up, true);
      bridges.forEach(g => g.animate([{ transform: open }, { transform: shut }], { duration: 420, easing: 'cubic-bezier(.5,0,.75,.4)', fill: 'forwards' }));
      const fade = sv.animate([{ opacity: 1 }, { opacity: 1, offset: .55 }, { opacity: 0 }], { duration: 520, easing: 'ease-in', fill: 'forwards' });
      fade.onfinish = () => sv.remove();
    };
    addEventListener('pointerup', up, true); addEventListener('pointercancel', up, true);
    setTimeout(() => { if (sv.isConnected && !el.matches(':active')) up({ pointerId: e.pointerId }); }, 8000); // a lost pointerup never leaves it behind
  }

  /* ---------- the Apple-style glass concept: materialise, energise with light, grow from the trigger, adapt ---------- */
  /* materialise: glass appears by its lens and rim light coming up, not by fading in. For one short ramp the surface runs a
     private copy of its cached filter whose displacement scales go from 0 to full (a slight overshoot, like gel settling)
     while its rim layer's opacity rises; then the shared filter takes over again and the copy is dropped. Only the copy's
     attributes change (no new map is made). Off under reduced motion, Smooth graphics and Data Saver: it is just there. */
  let mzN = 0;
  /* a private copy of a cached filter whose displacement scales can be ramped; null when the filter is not there */
  function mzCopy(f) {
    const m = /#(lg-[^)]+)\)/.exec(f || ''), src = m && document.getElementById(m[1]); if (!src) return null;
    const c = src.cloneNode(true); c.id = m[1] + '-mz' + (++mzN); defsEl().append(c);
    return { c, url: `url(#${c.id})`, maps: [...c.querySelectorAll('feDisplacementMap')].map(d => [d, +d.getAttribute('scale')]) };
  }
  /* dir 1: materialise (0 -> full, a small gel overshoot); dir -1: dematerialise (full -> 0, eased in, no overshoot).
     The clock starts at the first frame (a rAF time stamp can be older than the call), t is clamped to 0..1. */
  function materialize(el, ms = 380, dir = 1, done) {
    if (!el || !el.isConnected || calm() || lite() || lean() || saveData()) { if (done) done(); return; }
    const old = MZ.get(el); if (old) old.stop();
    const sp = el.querySelector(':scope > .lg-spec');
    if (sp) sp.animate(dir > 0 ? [{ opacity: 0 }, { opacity: 1 }] : [{ opacity: 1 }, { opacity: 0 }], { duration: ms * .9, easing: dir > 0 ? 'cubic-bezier(.3,.6,.3,1)' : 'cubic-bezier(.5,0,.8,.5)', fill: dir > 0 ? 'none' : 'forwards' });
    let f = el.style.getPropertyValue('--lg-f'), cp = OK ? mzCopy(f) : null;
    if (!cp) { if (done) setTimeout(done, ms); return; }
    const ease = t => (dir > 0 ? (t >= 1 ? 1 : 1 - Math.exp(-5.2 * t) * Math.cos(5.6 * t)) : 1 - t * t); // up with a small overshoot / down, eased in
    const put = e => cp.maps.forEach(([d, v]) => d.setAttribute('scale', (v * e).toFixed(1)));
    put(ease(0)); el.style.setProperty('--lg-f', cp.url);
    let t0 = 0, stopped = false;
    const st = {
      get f() { return f; },
      live: () => !stopped && el.style.getPropertyValue('--lg-f') === cp.url,
      /* the surface was re-measured mid-ramp (its first ResizeObserver pass, a resize): carry on with the new filter */
      retarget(nf) { const n = mzCopy(nf); f = nf; if (!n) return; const was = cp.c; cp = n; el.style.setProperty('--lg-f', cp.url); was.remove(); },
      stop() { if (stopped) return; stopped = true; if (MZ.get(el) === st) MZ.delete(el); if (el.style.getPropertyValue('--lg-f') === cp.url) el.style.setProperty('--lg-f', f); cp.c.remove(); },
    };
    MZ.set(el, st);
    const step = now => {
      if (stopped) return;
      if (!cp.c.isConnected || !el.isConnected || el.style.getPropertyValue('--lg-f') !== cp.url) { st.stop(); if (done) done(); return; } // re-lensed or removed meanwhile
      if (!t0) t0 = now;
      const t = Math.max(0, Math.min(1, (now - t0) / ms));
      put(ease(t));
      if (t < 1) { requestAnimationFrame(step); return; }
      if (dir > 0) st.stop(); else { stopped = true; MZ.delete(el); const c = cp.c; setTimeout(() => c.remove(), 400); } // flat: the copy goes once its ghost has
      if (done) done();
    };
    requestAnimationFrame(step);
  }
  /* dematerialise: a glass surface that is going away (a closing menu) leaves a copy of itself in its place whose lens and
     rim light ramp down to flat while its content fades and it settles back a little towards where it came from; the copy
     is inert, hidden from assistive tech and gone in ~a quarter of a second. Off under reduced motion, Smooth graphics,
     Data Saver: the surface just goes. */
  /* el: the surface (it may already be detached: a removed menu); rect: where it was on screen when it was still there */
  function dematerialize(el, rect) {
    if (!el || calm() || lite() || lean() || saveData()) return;
    const R = rect || (el.isConnected ? el.getBoundingClientRect() : null); if (!R || !R.width || !R.height) return;
    const src = el, g = src.cloneNode(true);
    g.removeAttribute('id'); g.querySelectorAll('[id]').forEach(n => n.removeAttribute('id'));
    g.setAttribute('aria-hidden', 'true'); g.inert = true; g.classList.add('lg-ghost'); g.dataset.glSkip = '1';
    const z = src.isConnected ? getComputedStyle(src).zIndex : '';
    g.style.cssText += `;position:fixed;left:${R.left}px;top:${R.top}px;width:${R.width}px;height:${R.height}px;margin:0;pointer-events:none;${z && z !== 'auto' ? `z-index:${z};` : ''}transition:none;animation:none`;
    document.body.append(g);
    const ms = 240;
    const kids = [...g.children].filter(n => !n.classList.contains('lg-spec'));
    kids.forEach(n => n.animate([{ opacity: 1 }, { opacity: 0 }], { duration: ms * .6, easing: 'ease-in', fill: 'forwards' }));
    g.animate([{ scale: '1 1' }, { scale: '.97 .94' }], { duration: ms, easing: 'cubic-bezier(.5,0,.8,.5)', fill: 'forwards' });
    let gone = false; const end = () => { if (gone) return; gone = true; g.remove(); };
    materialize(g, ms, -1, () => { const a = g.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 80, fill: 'forwards' }); a.onfinish = end; });
    setTimeout(end, ms + 400); // never left behind
  }
  /* energise: a press lights the glass from the fingertip. A soft light (one element on the rim layer, clipped to the glass)
     starts small under the finger and spreads across the surface while it is held, then fades on release; nearby glass
     (within 44 px) catches some of it on the edge that faces the pressed one. Transform and opacity only, once per press. */
  const isG = x => !!(x && x !== document.body && !x.classList.contains('lg-ghost') && (x.dataset.lg || x.classList.contains('gl-on')));
  /* The light lives on its own layer UNDER the glass's content (z-index -1 inside the glass, which is made a stacking
     context while lit): it brightens the glass itself, never the labels and icons on it. Glass with light text on it gets
     a weaker light, so white labels keep their contrast over the dark tint. */
  function glowIn(host, x, y, a, grow) {
    if (!host.isConnected) return null;
    const w = host.offsetWidth, h = host.offsetHeight, R = Math.max(24, Math.min(220, Math.hypot(Math.max(x, w - x), Math.max(y, h - y)))); // big panels: a local light
    let lay = host.querySelector(':scope > .lg-lit');
    if (!lay) { lay = Object.assign(document.createElement('span'), { className: 'lg-lit' }); lay.setAttribute('aria-hidden', 'true'); host.append(lay); }
    host.classList.add('lg-lighting');
    lay.querySelectorAll(':scope > .lg-glow').forEach(o => o.remove());
    const Lc = lum(getComputedStyle(host).color); if (Lc != null && Lc > .5) a *= .7;
    const g = Object.assign(document.createElement('i'), { className: 'lg-glow' });
    g.style.cssText = `width:${(2 * R).toFixed(0)}px;height:${(2 * R).toFixed(0)}px;left:${(x - R).toFixed(1)}px;top:${(y - R).toFixed(1)}px`;
    lay.append(g);
    const still = calm();
    g.animate(still ? [{ opacity: a }, { opacity: a }] : [{ transform: 'scale(.12)', opacity: a }, { transform: `scale(${grow})`, opacity: a * .78 }], { duration: still ? 1 : 520, easing: 'cubic-bezier(.2,.7,.3,1)', fill: 'forwards' });
    return g;
  }
  function unlight(g) {
    const lay = g.parentElement; g.remove();
    if (lay && !lay.childElementCount) { const host = lay.parentElement; lay.remove(); if (host) host.classList.remove('lg-lighting'); }
  }
  function energize(el, e) {
    if (!el || lite()) return;
    const r = el.getBoundingClientRect(), k = el.offsetWidth / (r.width || 1);
    const lit = [glowIn(el, (e.clientX - r.left) * k, (e.clientY - r.top) * k, .5, 1)];
    /* the spill: glass neighbours near the pressed one (the same group, or any glass control within reach) */
    const p = el.parentElement, near = [];
    const cands = p ? [...p.children, ...(p.parentElement ? p.parentElement.children : [])] : [];
    for (const b of cands) {
      if (b === el || b.contains(el) || el.contains(b) || !isG(b) || near.includes(b) || near.length >= 4) continue;
      const B = b.getBoundingClientRect(); if (!B.width) continue;
      const dx = Math.max(B.left - r.right, r.left - B.right, 0), dy = Math.max(B.top - r.bottom, r.top - B.bottom, 0);
      if (Math.hypot(dx, dy) > 44) continue;
      near.push(b);
      const kb = b.offsetWidth / (B.width || 1), cx = Math.max(B.left, Math.min(B.right, e.clientX)), cy = Math.max(B.top, Math.min(B.bottom, e.clientY));
      lit.push(glowIn(b, (cx - B.left) * kb, (cy - B.top) * kb, .26, .55));
    }
    let done = false;
    const off = () => {
      if (done) return; done = true;
      removeEventListener('pointerup', off, true); removeEventListener('pointercancel', off, true);
      lit.forEach(g => { if (!g || !g.isConnected) return; const a = g.animate([{ opacity: getComputedStyle(g).opacity }, { opacity: 0 }], { duration: calm() ? 120 : 460, easing: 'ease-out', fill: 'forwards' }); a.onfinish = a.oncancel = () => unlight(g); });
    };
    addEventListener('pointerup', off, true); addEventListener('pointercancel', off, true);
    setTimeout(() => { if (lit.some(g => g && g.isConnected) && !el.matches(':active')) off(); }, 8000);
  }
  /* grow out of the trigger: a menu, popover or panel starts at the size and place of the control that opened it and
     springs out to its own (the individual scale / translate properties, so the era's own transform animations still
     apply on top). Reduced motion: it simply appears. */
  function grow(el, from, ms = 460) {
    if (!el || !from || calm() || lite()) return;
    const E = el.getBoundingClientRect(); if (!E.width || !E.height || !from.width) return;
    const sx = Math.max(.06, Math.min(1, from.width / E.width)), sy = Math.max(.06, Math.min(1, from.height / E.height));
    const tx = from.left + from.width / 2 - (E.left + E.width / 2), ty = from.top + from.height / 2 - (E.top + E.height / 2);
    el.animate([{ translate: `${tx.toFixed(1)}px ${ty.toFixed(1)}px`, scale: `${sx.toFixed(3)} ${sy.toFixed(3)}`, transformOrigin: '50% 50%' },
      { translate: '0px 0px', scale: '1 1', transformOrigin: '50% 50%' }], { duration: ms, easing: SPR });
  }
  /* adapt to what is under it: the luminance behind a small piece of glass, sampled at a few points (never per frame:
     glassfx.js asks again after a scroll or resize settles, or a new wallpaper). Wallpapers are read once into a tiny
     grid; anything else is the first opaque background colour under the point. Returns { L: 0..1, text: whether text
     lies under it }, or null when nothing could be read. */
  const wallGrid = new Map(), wallWait = new Map();
  /* every caller that asked while a picture was still loading is told when it can be read (not only the first one: a
     card sampled a moment after the lock buttons would otherwise wait for a resample that never comes) */
  function wallLum(img, done) {
    if (wallGrid.has(img)) { const g = wallGrid.get(img); if (!g && done && wallWait.has(img)) wallWait.get(img).add(done); return g; }
    wallGrid.set(img, null);
    if (location.protocol === 'file:' || !/^(\/|data:image\/|[^:]*$)/.test(img) && !img.startsWith(location.origin)) return null;
    const waiting = new Set(done ? [done] : []); wallWait.set(img, waiting);
    done = () => { wallWait.delete(img); waiting.forEach(f => { try { f(); } catch (_) { /* a caller gone */ } }); };
    const im = new Image();
    im.onerror = () => wallWait.delete(img);
    /* a 48 x 30 grid (area-averaged): fine enough for a 24 px menu bar, 1440 reads once per wallpaper */
    im.onload = () => { try { const W = 48, H = 30, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(im, 0, 0, W, H); const d = g.getImageData(0, 0, W, H).data, L = new Float32Array(W * H); for (let i = 0; i < W * H; i++) L[i] = lum(`rgb(${d[i * 4]},${d[i * 4 + 1]},${d[i * 4 + 2]})`); wallGrid.set(img, { L, W, H, ar: im.naturalWidth / (im.naturalHeight || 1) }); if (done) done(); } catch (_) { /* unreadable */ } };
    im.src = img;
    return null;
  }
  /* o.rect: sample under this rectangle instead of the element's own; o.xs: the points across it (fractions of its width);
     o.root: a glass element whose own content is still read (the phone screen, itself marked as glass).
     Returns { L: mean, min, max, pts: [L per point], text }. */
  function under(el, done, o = {}) {
    const R = o.rect || el.getBoundingClientRect(); if (!R.width) return null;
    let sum = 0, n = 0, text = false; const pts = [];
    for (const fx of o.xs || [.2, .5, .8]) {
      const x = R.left + R.width * fx, y = R.top + R.height / 2;
      if (x < 0 || y < 0 || x >= innerWidth || y >= innerHeight) continue;
      for (const t of document.elementsFromPoint(x, y)) {
        if (el.contains(t) || t.closest('.lg-spec, .gl-on, .lg-ghost')) continue;
        const gl = t.closest('[data-lg]'); if (gl && gl !== o.root) continue; // o.root: a glass root to read inside (the phone screen)
        const cs = getComputedStyle(t), m = /url\("?([^")]+)"?\)/.exec(cs.backgroundImage);
        if (m && (t.matches('.wallpaper, .p-wall, .wall') || o.img)) { // o.img: any picture background counts (a phone's shade)
          const g = wallLum(m[1], done); if (!g) break;
          const W = t.getBoundingClientRect(), war = W.width / (W.height || 1); let u = (x - W.left) / W.width, v = (y - W.top) / W.height;
          if (g.ar > war) u = .5 + (u - .5) * war / g.ar; else v = .5 + (v - .5) * g.ar / war; // background-size: cover
          const cy = Math.max(0, Math.min(g.H - 1, v * g.H | 0)), cx = Math.max(0, Math.min(g.W - 1, u * g.W | 0));
          let Lw = g.L[cy * g.W + cx];
          /* o.peak / o.dip: the brightest / darkest of the cell and its neighbours (a grid cell averages away thin streaks) */
          if (o.peak || o.dip) for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const yy = cy + dy, xx = cx + dx; if (yy < 0 || xx < 0 || yy >= g.H || xx >= g.W) continue; const c = g.L[yy * g.W + xx]; Lw = o.peak ? Math.max(Lw, c) : Math.min(Lw, c); }
          sum += Lw; n++; pts.push(Lw); break;
        }
        const L = lum(cs.backgroundColor);
        if (!text && [...t.childNodes].some(c => c.nodeType === 3 && c.textContent.trim())) text = true;
        if (L != null) { sum += L; n++; pts.push(L); break; }
      }
    }
    return n ? { L: sum / n, min: Math.min(...pts), max: Math.max(...pts), pts, text } : null;
  }

  /* ---------- the droplet press ---------- */
  function press(e) {
    if (!live() || e.button > 0) return;
    if (e.target.closest('.ap-tab, .lg-ptile')) return; // the Prism tile is dragged, not pressed
    const ic = e.target.closest('.p-app-ic');
    const el = e.target.closest('.lg'); if (!el || !screen.contains(el) || (ic && !ic.contains(el))) return;
    swell(el, e);
  }
  /* also used by the glass engine (glassfx.js) for the glass on the older phone eras. o.shelf: a full-width shelf
     (only the glow and the ripple, it does not move) */
  function swell(el, e, o = {}) {
    const r = el.getBoundingClientRect(), big = r.width > 200, k = el.offsetWidth / (r.width || 1);
    el.style.setProperty('--px', ((e.clientX - r.left) / r.width * 100).toFixed(1) + '%');
    el.style.setProperty('--py', ((e.clientY - r.top) / r.height * 100).toFixed(1) + '%');
    el.classList.add('lg-press');
    if (el.dataset.lga || el.closest('#phonestage.lg-stage')) energize(el, e);
    const glowOff = () => { removeEventListener('pointerup', glowOff, true); removeEventListener('pointercancel', glowOff, true); el.classList.remove('lg-press'); };
    addEventListener('pointerup', glowOff, true); addEventListener('pointercancel', glowOff, true);
    const range = e.target.closest('input[type="range"]');
    if (liquidOK()) {
      ripple(el, (e.clientX - r.left) * k, (e.clientY - r.top) * k);
      if (o.shelf || range) return;
      jelly(el, e, k, !e.target.closest('input, textarea'));
      merge(el, e, k);
      return;
    }
    /* not liquid (Off / Blur, Smooth graphics, Data Saver, Reduce transparency): the old gentle swell; reduced motion: only the glow */
    if (calm() || o.shelf) return;
    const s = big ? 1.025 : el.dataset.lg === 'tab' ? 1.04 : 1.12;
    el._lgA && el._lgA.cancel();
    el._lgA = el.animate([{ scale: '1 1' }, { scale: `${(s + .02).toFixed(3)} ${(s - .03).toFixed(3)}`, offset: .55 }, { scale: `${s} ${s}` }], { duration: 230, easing: 'cubic-bezier(.2,.7,.3,1)', fill: 'forwards' });
    const up = () => {
      removeEventListener('pointerup', up, true); removeEventListener('pointercancel', up, true);
      el._lgA && el._lgA.cancel();
      el._lgA = el.animate([{ scale: `${s} ${s}` }, { scale: '1 1' }], { duration: 560, easing: SPR });
    };
    addEventListener('pointerup', up, true); addEventListener('pointercancel', up, true);
  }
  /* hover (a mouse over the phone): the glass under the pointer leans a little towards it and stretches on that side,
     then springs back when the pointer leaves. One passive listener, rAF-throttled, only while a liquid phone runs. */
  const fineQ = (() => { try { return matchMedia('(hover: hover) and (pointer: fine)'); } catch (_) { return null; } })();
  let hovFx = false, hovOn = false, hovEl = null, hovRaf = 0, hx = 0, hy = 0;
  const hovWant = () => (hovFx || live()) && !!(fineQ && fineQ.matches) && liquidOK();
  function hoverSync() { const w = hovWant(); if (w === hovOn) return; hovOn = w; if (w) addEventListener('pointermove', hov, { passive: true }); else { removeEventListener('pointermove', hov); unhover(); } }
  function unhover() { if (hovEl) { const q = lq(hovEl); q.hov = false; if (!q.held) settle(hovEl, SOFT, 520); hovEl = null; } }
  function hov(e) {
    if (e.pointerType !== 'mouse' || e.buttons) return;
    if (!hovWant()) { hoverSync(); return; }
    const t = e.target instanceof Element ? e.target.closest('#phonestage .lg:not(.lg-ptile), #phonestage .gl-on') : null;
    const el = t && !t.matches('.ap-tabs, input, textarea') && t.offsetWidth < 330 ? t : null;
    if (el !== hovEl) unhover();
    if (!el) return;
    hovEl = el; hx = e.clientX; hy = e.clientY;
    if (!hovRaf) hovRaf = requestAnimationFrame(hoverStep);
  }
  /* the lean for the pointer's last position (hx, hy) */
  function leanAt(el, q) {
    const r = el.getBoundingClientRect(), nx = Math.max(-1, Math.min(1, (hx - r.left) / r.width * 2 - 1)), ny = Math.max(-1, Math.min(1, (hy - r.top) / r.height * 2 - 1));
    q.tx = nx * 1.6; q.ty = ny * 1.6; q.sx = 1 + Math.abs(nx) * .014; q.sy = 1 + Math.abs(ny) * .014;
  }
  /* a spring (the release wobble, a hover leave) is never cut short by the hover: the pointer's position is kept and the
     lean follows when the spring is done (settle's onfinish -> leanIn), eased in from rest instead of jumping */
  function hoverStep() {
    hovRaf = 0; const el = hovEl; if (!el || !el.isConnected) return;
    const q = lq(el); if (q.held) return;
    q.hov = true;
    if (q.a) return;
    leanAt(el, q); put(el, q);
  }
  function leanIn(el, q) {
    if (!el.isConnected || q.held || q.a || !liquidOK()) return;
    q.hov = true;
    const from = { scale: `${f4(q.sx)} ${f4(q.sy)}`, translate: `${q.tx.toFixed(2)}px ${q.ty.toFixed(2)}px` };
    leanAt(el, q); put(el, q);
    const a = q.a = el.animate([from, { scale: `${f4(q.sx)} ${f4(q.sy)}`, translate: `${q.tx.toFixed(2)}px ${q.ty.toFixed(2)}px` }], { duration: 180, easing: 'cubic-bezier(.25,.8,.35,1)' });
    a.onfinish = () => { if (q.a === a) { q.a = null; if (hovEl === el && !q.held) { leanAt(el, q); put(el, q); } } };
  }
  /* the glass engine turns the hover on for its liquid phone eras (glassfx.js sync) */
  function motion(on) { hovFx = !!on; hoverSync(); }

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
  /* Prism keeps its glass clear, so a label on it reads against whatever is behind: the glass that carries text
     (notifications, widgets, the search pill, Control Centre modules) gives its labels a halo tight round each glyph
     (liquidglass.css), as strong as they need. The brightest spots under it are sampled (a few points across three rows,
     each the brightest cell of the wallpaper grid around it; the darkest for dark labels); --lg-ink is the strength: the
     alpha a scrim of the wallpaper's dark hue (white for dark labels, lg-ink-l) would need there for 5.6:1, used as the
     halo's density, never as a fill. 0 over a dark quiet wallpaper (the light default halo only). Sampled after things
     settle (a new level, wallpaper, screen or scroll), never per frame. */
  const INK = '.p-notif.lg, .p-wx.lg, .p-calw.lg, .p-search.lg, .cc-mod.lg';
  const sRGB = L => (L <= .0031308 ? 12.92 * L : 1.055 * Math.pow(L, 1 / 2.4) - .055);
  const linL = v => (v <= .04045 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4));
  /* the colour of an element's labels: that of its longest piece of text (the card's own colour may differ) */
  function inkColor(el) {
    const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, { acceptNode: n => (n.textContent.trim() ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_SKIP) });
    let best = null, len = 0; for (let n = w.nextNode(); n; n = w.nextNode()) { const l = n.textContent.trim().length; if (l > len) { len = l; best = n; } } // the longest label
    return lum(getComputedStyle(best && best.parentElement || el).color);
  }
  /* the halo strength one piece of glass needs: { a: the alpha a scrim would need, white: whether its labels are light } (also used by glassfx.js for
     the older phones' cards); o.root: the glass root to read inside, o.tint: the dark tint's luminance, o.cc: it sits on
     the Control Centre frost layer, o.done: called when a wallpaper that was still loading can be read */
  function inkOf(el, o = {}) {
    const R = el.getBoundingClientRect(); if (!R.width || !R.height) return null;
    const Lc = o.white != null ? null : inkColor(el), white = o.white != null ? !!o.white : Lc == null || Lc > .4, vt = sRGB(o.tint ?? .006);
    const pts = [];
    for (const fy of [.28, .5, .72]) {
      const u = under(el, o.done, { rect: { left: R.left, width: R.width, top: R.top + R.height * fy - .5, height: 1 }, xs: [.1, .3, .5, .7, .9], root: o.root, img: true, [white ? 'peak' : 'dip']: true });
      /* Control Centre modules sit on its frost layer (.lg-ccbg: brightness .9 and a 37% dark wash over the screen) */
      if (u) pts.push(...(o.cc ? u.pts.map(L => linL(sRGB(Math.min(1, L)) * .9 * .63 + .01)) : u.pts));
    }
    /* n: how many points could be read (0: nothing yet, a picture still loading or the card off screen or moving in; the
       guess below is then only a placeholder, and callers that pick a tone must not trust it) */
    let a = white ? .72 : .6;
    if (pts.length) {
      const ok = x => pts.every(L => { const v = sRGB(Math.min(1, L)), L2 = linL(white ? v * (1 - x) + vt * x : v + (1 - v) * x); return white ? 1.05 / (L2 + .05) >= 5.6 : (L2 + .05) / .05 >= 5.6; });
      a = .8; for (let x = 0; x <= .8; x += .04) if (ok(x)) { a = x; break; }
    }
    return { a, white, n: pts.length };
  }
  let inkT = 0;
  function inkSoon(ms = 180) { clearTimeout(inkT); inkT = setTimeout(ink, ms); }
  function ink() {
    inkT = 0;
    if (!screen) return;
    const els = [...screen.querySelectorAll(INK)];
    if (!live() || !prismOn() || !OK || lite()) { els.forEach(el => { el.style.removeProperty('--lg-ink'); el.classList.remove('lg-ink-l', 'lg-flip'); }); return; }
    const tl = lum(getComputedStyle(stage).getPropertyValue('--lg-tint')) ?? .006;
    els.forEach(el => {
      const o = { root: screen, tint: tl, done: () => inkSoon(0), cc: el.classList.contains('cc-mod') };
      /* white labels over a light wallpaper turn dark (lg-flip) when dark ones need hardly any halo there (a clearly light
         wallpaper under the whole card; over a busy mid-tone one they stay white with their dark halo) */
      let r = inkOf(el, el.classList.contains('lg-flip') ? { ...o, white: true } : o); if (!r) return;
      let flip = false;
      if (r.white && r.a > .4) { const d = inkOf(el, { ...o, white: false }); if (d && d.a <= .16 && d.a < r.a) { r = d; flip = true; } }
      el.style.setProperty('--lg-ink', r.a.toFixed(2)); el.classList.toggle('lg-ink-l', !r.white); el.classList.toggle('lg-flip', flip);
    });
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
        inkSoon(60);
      } catch (_) { /* a file:// page cannot read its own pixels: keep the dark default */ }
    };
    img.src = m[1];
  }

  /* ---------- the floating tab bar (Phone app) ---------- */
  function tabBar(v) {
    const nav = v.querySelector('.ap-tabs'); if (!nav || nav.dataset.lgtab) return;
    nav.dataset.lgtab = '1';
    apply(nav, { kind: 'tab', deep: true, apple: true });
    const blob = Object.assign(document.createElement('span'), { className: 'lg-blob', ariaHidden: 'true' });
    /* the blob lives in a small goo layer with a droplet: when the selection moves, the droplet stays behind at the old
       tab and shrinks while the blob leaves, so the liquid stretches into a neck and snaps (the goo filter joins them) */
    const drop = Object.assign(document.createElement('span'), { className: 'lg-drop', ariaHidden: 'true' });
    const wrap = Object.assign(document.createElement('span'), { className: 'lg-goob', ariaHidden: 'true' });
    wrap.append(blob, drop);
    drop.style.width = '0px';
    const gooey = () => { const g = liquidOK(); if (g) gooFilter(); wrap.classList.toggle('on', g); return g; };
    const keep = () => { gooey(); if (!nav.contains(wrap)) nav.prepend(wrap); if (!nav.querySelector(':scope > .lg-spec')) nav.append(Object.assign(document.createElement('span'), { className: 'lg-spec', ariaHidden: 'true' })); };
    let x = 0, w = 0, moving = false;
    const tabs = () => [...nav.querySelectorAll('.ap-tab')];
    const box = t => ({ x: t.offsetLeft, w: t.offsetWidth });
    const put = (nx, nw, stretch, instant) => {
      blob.style.transition = instant || calm() ? 'none' : '';
      blob.style.width = nw + 'px';
      blob.style.transform = `translateX(${nx.toFixed(1)}px) scaleX(${stretch.toFixed(3)})`;
      x = nx; w = nw;
    };
    const dropAt = (dx, dw, sc) => { drop.style.width = dw + 'px'; drop.style.transform = `translateX(${dx.toFixed(1)}px) scale(${sc.toFixed(3)})`; };
    const toSel = instant => {
      keep();
      const t = nav.querySelector('.ap-tab.on') || tabs()[0]; if (!t) return;
      const b = box(t), dist = Math.abs(b.x - x);
      if (!instant && !calm() && w && dist > 4) {
        /* stretch mid-way like a drop of liquid, then settle */
        blob.animate([{ transform: `translateX(${x}px) scaleX(1)` }, { transform: `translateX(${(x + b.x) / 2}px) scaleX(${(1 + Math.min(.6, dist / b.w * .35)).toFixed(3)})`, offset: .4 }, { transform: `translateX(${b.x}px) scaleX(1)` }], { duration: 520, easing: SPR });
        if (gooey()) {
          /* the droplet left behind: drifts a little after the blob, thins and lets go */
          const D = b.x - x, at = (f, sx, sy) => `translateX(${(x + D * f).toFixed(1)}px) scale(${sx}, ${sy})`;
          dropAt(x, w, 0);
          drop.animate([{ transform: at(0, 1, 1) }, { transform: at(.3, .85, .8), offset: .3 }, { transform: at(.5, .5, .5), offset: .65 }, { transform: at(.62, 0, 0) }], { duration: 480, easing: 'cubic-bezier(.3,.5,.5,1)' });
        }
      }
      put(b.x, b.w, 1, true);
    };
    new MutationObserver(() => { if (!moving) requestAnimationFrame(() => toSel(false)); }).observe(nav, { childList: true });
    requestAnimationFrame(() => toSel(true));
    /* drag along the bar: the blob follows the finger and stretches with speed; let go to pick that tab */
    nav.addEventListener('pointerdown', e => {
      if (e.button > 0) return;
      const t0 = e.target.closest('.ap-tab'); if (!t0) return;
      const nr = nav.getBoundingClientRect(), k = nav.offsetWidth / (nr.width || 1), goo = gooey();
      let last = e.clientX, lt = performance.now(), dragged = false;
      const mv = ev => {
        const dx = ev.clientX - e.clientX; if (!dragged && Math.abs(dx) < 6) return;
        dragged = true; moving = true; nav.classList.add('lg-drag');
        const cx = (ev.clientX - nr.left) * k, v2 = (ev.clientX - last) / Math.max(8, performance.now() - lt); last = ev.clientX; lt = performance.now();
        const b0 = box(t0), bw = b0.w, nx = Math.max(0, Math.min(nav.offsetWidth - bw, cx - bw / 2));
        put(nx, bw, 1 + Math.min(.45, Math.abs(v2) * .35), true);
        /* liquid: a droplet stays on the tab the finger started from, its neck thinning as the blob is pulled away */
        if (goo) dropAt(b0.x, bw, Math.max(0, 1 - Math.abs(nx - b0.x) / (bw * 1.25)));
      };
      const up = ev => {
        removeEventListener('pointermove', mv, true); removeEventListener('pointerup', up, true); removeEventListener('pointercancel', up, true);
        nav.classList.remove('lg-drag');
        if (!dragged) { moving = false; return; }
        if (goo) { const m = /scale\(([\d.]+)\)/.exec(drop.style.transform), sc = m ? +m[1] : 0; if (sc > 0) drop.animate([{ transform: drop.style.transform }, { transform: drop.style.transform.replace(/scale\([^)]*\)/, 'scale(0)') }], { duration: 240, easing: 'ease-in' }); dropAt(0, 0, 0); }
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
    v.querySelectorAll('.p-appbar .ab-back, .p-appbar .ab-more').forEach(b => apply(b, { deep: true, apple: true }));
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

  /* ---------- the Prism tile: one free piece of prism glass on the newest phone's lock screen ---------- */
  /* On Prism (i2027 only) a rounded-square tile of the same glass rests over the big clock; drag it with a mouse or a finger
     and the digits fold and mirror at its rim, with the warm / cool fringe where they fold. It is decoration: hidden from
     assistive tech, never focusable, and it takes only the pointers that start on it (so the unlock swipe, the buttons and
     the notifications work everywhere else). It never moves by itself (nothing to stop under reduced motion); it is left
     out wherever the glass falls back to frost (no lens: other browsers, Reduce transparency, Increase contrast) and in
     Smooth graphics. The move is a transform; the lens follows in the same frame. */
  let tile = null;
  const SQ = (() => { try { return CSS.supports('corner-shape', 'squircle'); } catch (_) { return false; } })();
  function tileSync() {
    const lockEl = live() && id === 'i2027' && prismOn() && OK && !lite() ? screen.querySelector('.p-lock') : null;
    if (!lockEl) { if (tile) { remove(tile); tile.remove(); tile = null; } return; }
    if (tile && tile.isConnected && tile.parentElement === lockEl) return;
    if (tile) { remove(tile); tile.remove(); }
    const t = tile = document.createElement('div');
    t.className = 'lg-ptile'; t.setAttribute('aria-hidden', 'true');
    if (SQ) t.dataset.lgq = '1'; // the map follows the continuous corner
    lockEl.append(t);
    /* resting place: to the right of the clock, its left band over the last digit (the reel's pose with the letter at the
       tile's left edge: that digit folds back once against the left rim, the rest of the tile is clear wallpaper), its
       middle level with the digits' baseline; never over the date line, kept on screen */
    /* layout boxes (offsets), not painted ones: the clock and date may still be sliding in when this runs */
    const box = el => { let x = 0, y = 0; for (let e = el; e && e !== lockEl; e = e.offsetParent) { if (!lockEl.contains(e)) return null; x += e.offsetLeft; y += e.offsetTop; } return { x, y, w: el.offsetWidth, h: el.offsetHeight }; };
    /* the digits' baseline in the lock screen's own px: the painted top of the text's content area + the font's ascent, times
       the clock's own vertical scale (eras stretch it with a transform) */
    const baseOf = el => {
      try {
        const rg = document.createRange(); rg.selectNodeContents(el); const r = rg.getClientRects()[0], R = el.getBoundingClientRect(), LR = lockEl.getBoundingClientRect();
        if (!r || !R.height || !el.offsetHeight || !LR.height) return null;
        const cs = getComputedStyle(el), cx = document.createElement('canvas').getContext('2d'); cx.font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
        const kl = lockEl.offsetHeight / LR.height;
        return (r.top + cx.measureText('0').fontBoundingBoxAscent * R.height / el.offsetHeight / kl - LR.top) * kl;
      } catch (_) { return null; }
    };
    let dx = 0, dy = 0, moved = false;
    /* placed again once the lock screen's layout has settled (web fonts, the era's own layout pass), until it is dragged */
    const rest = () => {
      if (moved || tile !== t || !t.isConnected) return;
      const clock = lockEl.querySelector('.p-lock-time'), date = lockEl.querySelector('.p-lock-date');
      const T = t.offsetHeight;
      let x = (lockEl.offsetWidth - t.offsetWidth) / 2, y = 110;
      const c = clock && box(clock), d = date && box(date);
      /* centred on the minutes, the colon kept outside (its dots would fold into blobs at the rim) */
      const mm = clock && clock.querySelector('.mm'), m = mm && mm.offsetWidth ? box(mm) : null;
      const co = clock && clock.querySelector('.colon'), k = co && co.offsetWidth ? box(co) : null;
      if (c) { const bl = baseOf(clock); x = m ? Math.max(m.x + m.w / 2 - t.offsetWidth / 2, k ? k.x + k.w + 4 : 0) : c.x + c.w / 2 + 58 - t.offsetWidth / 2; const B = bl != null && bl > c.y && bl < c.y + c.h * 1.4 ? bl : c.y + c.h; y = B - T * .5; x = c.x + c.w - t.offsetWidth * .38; }
      if (d && d.h) y = Math.max(y, d.y + d.h + 6);
      x = Math.max(0, Math.min(lockEl.offsetWidth - t.offsetWidth, x));
      t.style.left = x.toFixed(1) + 'px'; t.style.top = y.toFixed(1) + 'px';
    };
    rest();
    [400, 1200, 3000].forEach(ms => setTimeout(rest, ms));
    try { document.fonts.ready.then(rest); } catch (_) { /* old */ }
    apply(t, { kind: 'ptile', apple: true });
    t.addEventListener('pointerdown', e => {
      if (e.button > 0) return;
      e.stopPropagation(); e.preventDefault();
      try { t.setPointerCapture(e.pointerId); } catch (_) { /* gone */ }
      const R = lockEl.getBoundingClientRect(), kk = lockEl.offsetWidth / (R.width || 1), x0 = e.clientX, y0 = e.clientY, sx = dx, sy = dy;
      /* it stays on the lock screen, below the status bar and the camera island and above the bottom row (torch, camera,
         the unlock bar), so it never sits on those */
      const foot = lockEl.querySelector('.p-lock-bottom'), fy = foot && foot.offsetHeight ? foot.offsetTop : lockEl.offsetHeight;
      const sb = screen.querySelector('.p-status'), top = Math.max(58, sb && sb.offsetHeight ? (sb.getBoundingClientRect().bottom - R.top) * kk + 4 : 0);
      const bx = [-t.offsetLeft, lockEl.offsetWidth - t.offsetLeft - t.offsetWidth], by = [top - t.offsetTop, Math.max(top, fy - t.offsetHeight) - t.offsetTop];
      let raf = 0, mx = x0, my = y0;
      const paint = () => { raf = 0; dx = Math.max(bx[0], Math.min(bx[1], sx + (mx - x0) * kk)); dy = Math.max(by[0], Math.min(by[1], sy + (my - y0) * kk)); t.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`; };
      const mv = ev => { if (ev.pointerId !== e.pointerId) return; ev.stopPropagation(); mx = ev.clientX; my = ev.clientY; if (!raf) raf = requestAnimationFrame(paint); };
      const up = ev => { if (ev.pointerId !== e.pointerId) return; ev.stopPropagation(); t.removeEventListener('pointermove', mv); t.removeEventListener('pointerup', up); t.removeEventListener('pointercancel', up); if (raf) { cancelAnimationFrame(raf); paint(); } t.classList.remove('lg-drag'); };
      t.classList.add('lg-drag'); moved = true;
      t.addEventListener('pointermove', mv); t.addEventListener('pointerup', up); t.addEventListener('pointercancel', up);
    });
    t.addEventListener('click', e => e.stopPropagation());
  }
  function attach(api, era) {
    A = api; id = era.id; stage = document.getElementById('phonestage');
    const sc = stage && stage.querySelector('.screen'); if (!sc || sc.dataset.lg) return;
    sc.dataset.lg = '1'; screen = sc;
    stage.classList.add('lg-stage');
    stage.style.setProperty('--lg-spring', SPR);
    setIcons(A.store.get('lg.icons', 'default'));
    const q = s => [...screen.querySelectorAll(s)];
    q('.p-dock, .p-search, .p-wx, .p-calw, .p-lock .p-notif, .p-nc .p-notif, .p-lock-act, .i25-nc-act, .i27-nc-act, .i25-ccbtn, .i27-ccbtn, .p-cc .cc-mod, .iw-libsearch, .iw-jbtn').forEach(el => apply(el, { deep: true, apple: true }));
    screen.addEventListener('pointerdown', press, true);
    hoverSync();
    /* things that appear later (jiggle Done button, App Library search) */
    new MutationObserver(ms => { for (const m of ms) for (const n of m.addedNodes) if (n instanceof Element) n.querySelectorAll && n.querySelectorAll('.iw-jbtn').forEach(el => apply(el, { deep: true, apple: true })); }).observe(screen, { childList: true });
    tintHome(); glassClock(); tileSync(); inkSoon(400);
    /* Prism's label scrims follow what is under them once things settle: the lock screen opening, a panel pulled down,
       a scroll, a resize */
    screen.addEventListener('pointerup', () => { if (prismOn()) inkSoon(450); }, true);
    screen.addEventListener('scroll', () => { if (prismOn()) inkSoon(200); }, { capture: true, passive: true });
    addEventListener('resize', () => { if (prismOn()) inkSoon(300); }, { passive: true });
    new MutationObserver(() => { if (prismOn()) inkSoon(450); }).observe(stage, { attributes: true, attributeFilter: ['class'] });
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
  window.ErrorOSGlass = { attach, apply, remove, relens, filterFor, swell, motion, stats, materialize, dematerialize, energize, grow, under, inkOf, get supported() { return OK; } };
})();
