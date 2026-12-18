/* ErrorOS "Glass effects": one level per era, chosen in Settings (every era) and in Setup Studio (desktop eras).
     off     solid, opaque surfaces (no live blur at all)
     blur    frosted live blur and translucency
     liquid  blur plus Liquid Glass on small and medium surfaces: the rim bends what is behind it with a slight
             colour fringe (ErrorOSGlass.apply from liquidglass.js, Chromium only) and a specular rim that follows
             the pointer or the device tilt. Title bars and sidebars only get translucency and blur, never lensing.
     prism   clear glass with a thick folding rim: the middle is untouched (no frost or tint on small glass), the rim bends
             hard (letters near it stretch, fold and come back mirrored) with a thin warm / cool fringe where they fold, and
             one neutral hairline (liquidglass.js PROF_P / prismFilter). Big text panels keep their frost in the middle.
             <html> gets glass-liquid AND glass-prism, so every Liquid rule applies.
   - Saved per era as deskera.glass.<era> ('off' | 'blur' | 'liquid' | 'prism'), strictly validated on every read. With
     nothing saved, an era keeps the look it had before this setting existed (def in CFG below), so nothing changes until a
     level is picked; the exceptions are the eight iPhone- and Mac-style glass eras, which all run on Prism by default
     (the owner's choice, Dec 2026: the Prism edge on every glass surface).
     <html> gets glass-off | glass-blur | glass-liquid (+ glass-prism), plus glass-def while the era runs on its default,
     glass-lens while lensing is really on (liquid, a Chromium browser, not Smooth graphics, not Reduce transparency or
     Increase contrast) and glass-apple while an iPhone- or Mac-style era runs the full Liquid Glass concept (CFG apple):
     glass that materialises (lens and rim light ramp up) instead of fading in, menus and panels that grow out of the
     control that opened them, a press that lights the glass from the fingertip and spills onto nearby glass, thicker glass
     for bigger surfaces (deeper shadow, wider rim), small glass that flips light / dark with what lies under it (sampled
     after scrolls and resizes settle, never per frame), Clear glass with a dimming layer over media and tinted glass only
     for primary actions (CFG clear / primary / adapt).
   - Smooth graphics (html.perf-lite) always wins: no backdrop-filter anywhere (style.css), no lensing, no light.
   - The specular light: one passive pointermove listener, rAF-throttled and quantised, attached only while glass
     surfaces exist, the page is visible and motion is allowed. Reduced motion keeps a still highlight.
   Every era is listed in CFG (desktop eras here and in glassfx.css, phone eras in glassfx-phone.css). Adding one:
   register(id, { def, lens: [selectors], native, press }) and per-era CSS keyed on html.glass-off / glass-blur / glass-liquid /
   glass-lens. Phone Settings get the row from the shared Settings app (Background) and, in eras with their own
   Settings pages (p2009 Display, p2023/g2026 Wallpaper & style, s2026 and n2026 Display), a row in the era's own style
   kept in step by control() and pick().
   API: window.ErrorOSGlassFx = { LEVELS, NAMES, level, saved, def, set, clean, register, sync, glassify, unglassify,
        auroraLevel, settingsRow, segment, describe, control, pick, summary } and a document 'erroros:glass' event ({ era, level }). */
(() => {
  'use strict';
  const A = window.ErrorOS; if (!A || window.ErrorOSGlassFx) return;
  const root = document.documentElement;
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const LEVELS = ['off', 'blur', 'liquid', 'prism'];
  const NAMES = { off: 'Off', blur: 'Blur', liquid: 'Liquid glass', prism: 'Prism' };
  const HINT = { off: 'Solid surfaces, nothing shows through', blur: 'Frosted live blur and see-through surfaces', liquid: 'Blur plus glass that bends the light at its edges',
    prism: 'Clear glass with a thick rim that folds and mirrors what is behind it, with a thin colour fringe' };
  const liquidish = v => v === 'liquid' || v === 'prism';
  const LG = () => window.ErrorOSGlass;
  const lite = () => root.classList.contains('perf-lite');
  const lean = () => root.classList.contains('gfx-lean'); // app.js: lighter graphics with the glass kept (no moving light)
  const calm = () => document.body.classList.contains('no-motion') || matchMedia('(prefers-reduced-motion: reduce)').matches;
  const eraId = () => root.dataset.era || '';

  /* the shared desktop surfaces that turn into Liquid Glass (small and medium ones; never windows). A list entry is a
     selector, or [selector, k] with k > 1 for a wider, deeper bending rim on bigger panels, or k = 0 for the moving
     rim light without a lens (tiles inside an already frosted panel, where a lens has nothing to bend). */
  const DESK = ['#taskbar', ['#start-menu', 1.6], ['#qs-panel', 1.4], ['#cal-panel', 1.4], 'body > .menu-list', '.su-layer .su-card', ['.su-panel', 1.6]];
  const OLD = ['#taskbar', ['#start-menu', 1.6], 'body > .menu-list', '.su-layer .su-card', ['.su-panel', 1.6]];
  const PH = ['#phonestage .p-lock-act', '#phonestage .p-dock', '#phonestage .p-search', '#phonestage .cc-mod', ['#phonestage .px-fbox', 1.4], 'body > .menu-list.phone-menu'];
  const NEWPH = ['body > .menu-list.phone-menu', '#phonestage .iw-ht-menu', ['#phonestage .px-fbox', 1.4], '#phonestage .px-fold-ic'];
  /* the sheets and cards that pop over an iPhone-style screen (ioswow.js: alerts such as Remove app? or Keep it in Photos?, the
     Control Centre long-press card, the App Library category card and its folder tiles) and its toasts: Prism glass too. The
     text-carrying ones are big (data-lgp) or panel (toasts), so they keep their own fill and frost inside the filter */
  const SHEETS = ['#phonestage .iw-alert-card', '#phonestage .iw-ccx-card', '#phonestage .iw-catc', ['#phonestage .iw-fbox', 1.4]];
  /* per era: default level (its look before this setting) and its own lens surfaces.
     native: the era draws its own Liquid Glass at its default (2027), so the shared lenses only join once a level is picked. */
  const CFG = Object.assign(Object.create(null), {
    '2021': { def: 'blur', lens: [...DESK, '.w21-overflow', '.snap-flyout'] },
    '2015': { def: 'blur', lens: [...DESK, '.w10-trayfly'] },
    '2027': { def: 'liquid', native: true, lens: ['body > .menu-list', '.su-layer .su-card', ['.su-panel', 1.6]] },
    /* the Mac-style eras run the Liquid Glass concept by default (apple): m2020 in full (a clear glass menu bar whose
       text flips with the wallpaper, a thicker glass dock, glass Control Centre and search, glass toolbar groups floating
       over the Files content with a scroll-edge fade, a floating glass sidebar); m2001 and m1988 on their menu bar, dock,
       menus and pop-ups in their own era look. Their windows stay content (no glass on the content layer). */
    m2020: { def: 'prism', apple: true, lens: [['#taskbar', 1.3], '#menubar', 'body > .menu-list', ['#qs-panel', 1.4], ['.m20-spot-box', 1.4], ['#cal-panel', 1.2], '.su-layer .su-card', ['.su-panel', 1.6],
      '#windows .window.m20-fx .explorer aside', '#windows .m20-fx .gx-grp', '#windows .m20-fx .dv-fxbar', '#windows .m20-fx .m20-tools',
      '#cal-panel.gl-on :is(.notif-card, .cal-widget, .cal-card, .m20-clockw, .cal-link)', 'body > .toast'], panel: ['#windows .window.m20-fx .explorer aside', 'body > .toast'], adapt: ['#menubar', '#windows .m20-fx :is(.gx-grp, .dv-fxbar, .m20-tools)'], primary: ['#windows .m20-fx .dv-up'] },
    l2026k: { def: 'off', own: 'Solid panel and menus, frosted Setup widgets', lens: [...DESK, ['.lxk-launch', 1.6], '.lxk-run'] },
    l2026g: { def: 'off', own: 'Solid bar and menus, frosted Setup widgets', lens: ['.lxg-top', ['#qs-panel', 1.4], ['#cal-panel', 1.4], 'body > .menu-list', '.lxg-dash', '.lxg-search', '.su-layer .su-card', ['.su-panel', 1.6]] },
    /* part B: the older desktops (their bars, Start, menus and Setup widgets; windows only get frosted title bars) */
    '1995': { def: 'off', lens: OLD },
    '2001': { def: 'off', lens: OLD },
    '2007': { def: 'blur', lens: OLD },
    /* m1988 / m2001: black menu titles on a bar over a busy wallpaper (a one-bit dither, a deep blue): on Prism the bar is a
       panel, so it keeps its era's light fill and frost inside the filter (the old Liquid look, 9:1 or better) with the
       Prism rim folding round it */
    m1988: { def: 'prism', apple: true, lens: ['#menubar', ['#start-menu', 1.4], 'body > .menu-list', ['#qs-panel', 1.2], ['#cal-panel', 1.2], '.su-layer .su-card', ['.su-panel', 1.6]], panel: ['#menubar'] },
    m2001: { def: 'prism', apple: true, lens: [['#taskbar', 1.2], '#menubar', 'body > .menu-list', ['#qs-panel', 1.2], ['#cal-panel', 1.2], '.su-layer .su-card', ['.su-panel', 1.6]], panel: ['#menubar'] },
    l2008: { def: 'off', lens: ['#lx08-top', '#taskbar', 'body > .menu-list', '.su-layer .su-card', ['.su-panel', 1.6]] },
    /* phones: the small and medium glass (lock buttons and cards, dock, search pill, folders, control tiles, menus).
       Shades get the frost; app bars, tab bars and the other frosted bars get the lens too (frosted / panel below). i2025 and i2027 draw their own Liquid Glass (liquidglass.js).
       The three older iPhone-style eras run on Prism by default too (the owner's choice; Off and Blur stay one
       tap away in Settings and a saved choice always wins): the glass replaces their translucent surfaces in place,
       their own layout and chrome stay. press: those surfaces also swell like a droplet when pressed. Surfaces inside a
       frosted overlay (folder view, Spotlight, app bars) are left out: the overlay is a backdrop root, so a lens there
       would only see the overlay's own tint. glassfx-phone.css gives the lens something to bend in each: i2007's
       planet passes behind the lock-screen slider bar, i2013's dock floats inset over the wallpaper. i2007's top bar
       is left as plain clear glass (a full-width bar would only get a frame).
       deep: the "more liquid" lens (liquidglass.js PROF_L: a thicker, wider, fold-free rim with a stronger colour split),
       plus the liquid motion of ErrorOSGlass.swell (jelly squash and wobble, ripple, merging with a neighbour, hover lean). */
    /* apple: the Liquid Glass concept (see the top). No glass on glass: the i2007 slider inside the glass lock bar and the
       i2013 toggles inside the glass Control Centre are tinted fills on that one glass (glassfx-phone.css), no lens or
       rim of their own; Clear glass (with a dimming layer) for the lock-screen buttons over the wallpaper photo; the
       lock buttons flip light / dark with the wallpaper under them. Every one of these eras runs on Prism by default.
       frosted: surfaces that were frost only; they get the lens once they really carry a frost (scan: hasFrost).
       panel: text bars that keep their frost inside the Prism filter whatever their size (data-lgfr, liquidglass.js). */
    i2007: { def: 'prism', apple: true, press: true, deep: true, lens: [...PH, '#phonestage .p-lock-bottom', '#phonestage .e7-top', '#phonestage .p-status'],
      panel: ['#phonestage .e7-top', '#phonestage .p-status'] },
    i2013: { def: 'prism', apple: true, press: true, deep: true, lens: [...PH, '#phonestage .i13-fold-ic', ['#phonestage .i13-ccp', 1.4], '#phonestage .p-lock .p-notif', ['#phonestage .i13-fview', 1.4]],
      frosted: ['#phonestage .p-appview > .p-appbar', '#phonestage .p-nav'], panel: ['#phonestage .p-appbar', '#phonestage .p-nav'] },
    i2017: { def: 'prism', apple: true, press: true, deep: true, lens: [...PH, '#phonestage .p-lock .p-notif', '#phonestage .p-nc .p-notif', '#phonestage .px-fold-ic', '#phonestage .iw-ht-menu', ...SHEETS],
      frosted: ['#phonestage .p-appview > .p-appbar', '#phonestage .we-card'], panel: ['#phonestage .p-appbar'], clear: ['#phonestage .p-lock-act'], adapt: ['#phonestage .p-lock-act'] },
    /* i2025 / i2027 draw their own glass (liquidglass.js); the engine adds the glass they leave frosted: the app menu, the
       icon quick-action menu, folders, the browser toolbar, the weather cards, the alert sheets and pop-over cards and the toasts */
    i2025: { def: 'prism', apple: true, lens: [...NEWPH, ...SHEETS, '#phonestage .toast'], frosted: ['#phonestage .browser .toolbar', '#phonestage .we-card'], panel: ['#phonestage .browser .toolbar', '#phonestage .toast'], clear: ['#phonestage :is(.p-lock-act, .i25-nc-act)'], adapt: ['#phonestage :is(.p-lock-act, .i25-nc-act)'], primary: ['#phonestage .iw-jbtn'] },
    i2027: { def: 'prism', apple: true, lens: [...NEWPH, ...SHEETS, '#phonestage .toast'], frosted: ['#phonestage .browser .toolbar', '#phonestage .we-card'], panel: ['#phonestage .browser .toolbar', '#phonestage .toast'], clear: ['#phonestage :is(.p-lock-act, .i27-nc-act)'], adapt: ['#phonestage :is(.p-lock-act, .i27-nc-act)'], primary: ['#phonestage .iw-jbtn'] },
    p2009: { def: 'off', lens: [...PH, '#phonestage .slide-unlock .knob', '#phonestage .p9-tab-r'] },
    p2011: { def: 'off', lens: PH },
    p2014: { def: 'off', lens: [...PH, '#phonestage .p-lock .p-notif'] },
    p2023: { def: 'off', lens: [...PH, '#phonestage .p-lock .p-notif'] },
    s2026: { def: 'off', lens: [...PH, '#phonestage .p-lock .p-notif'] },
    n2026: { def: 'off', lens: [...PH, '#phonestage .p-lock .p-notif', '#phonestage .n26-folder'] },
    g2026: { def: 'blur', lens: [...PH, '#phonestage .p-lock .p-notif'] },
    o2026: { def: 'off', lens: [...PH, '#phonestage .p-lock .p-notif', ['#phonestage .ao-cc :is(.ao-big, .ao-media, .vx-slider)', 0]] },
    v2026: { def: 'off', lens: [...PH, '#phonestage .p-lock .p-notif', ['#phonestage .vo-cc :is(.vo-card:not(.vo-sl), .vx-slider)', 0]] },
    x2026: { def: 'off', lens: [...PH, '#phonestage .p-lock .p-notif', ['#phonestage .xo-cc :is(.xo-big, .xo-media, .vx-slider)', 0]] },
  });
  const clean = v => (LEVELS.includes(v) ? v : null);
  const ID = /^[a-z0-9]{1,12}$/;
  const known = era => typeof era === 'string' && ID.test(era) && Object.prototype.hasOwnProperty.call(CFG, era);
  const def = (era = eraId()) => (known(era) && clean(CFG[era].def)) || 'off';
  const saved = (era = eraId()) => (known(era) ? clean(A.store.get('glass.' + era, null)) : null);
  const level = (era = eraId()) => saved(era) || def(era);
  function register(era, o = {}) {
    if (typeof era !== 'string' || !ID.test(era)) return false;
    const c = known(era) ? CFG[era] : (CFG[era] = { def: 'off', lens: [] });
    if (clean(o.def)) c.def = o.def;
    if (Array.isArray(o.lens)) c.lens = o.lens.filter(s => typeof s === 'string' || (Array.isArray(s) && typeof s[0] === 'string' && typeof s[1] === 'number'));
    if ('native' in o) c.native = !!o.native;
    if ('press' in o) c.press = !!o.press;
    if ('deep' in o) c.deep = !!o.deep;
    if ('apple' in o) c.apple = !!o.apple;
    if (era === eraId()) sync();
    return true;
  }
  function set(v, era = eraId()) {
    v = clean(v); if (!v || !known(era)) return false; // only eras that exist (CFG lists every one)
    A.store.set('glass.' + era, v);
    if (era === eraId()) sync();
    document.dispatchEvent(new CustomEvent('erroros:glass', { detail: { era, level: v } }));
    return true;
  }
  /* the Aurora sign-in is Liquid Glass unless a level was picked for this era (Off makes it solid, Blur frosted, Prism prism) */
  const auroraLevel = (era = eraId()) => saved(era) || 'liquid';

  /* ---------- the live specular light ---------- */
  const live = new Set();
  let raf = 0, px = -1, py = -1, on = false, tilt = false, tx = 0, ty = 0, cx = 0, cy = 0, tiltRaf = 0;
  const fine = matchMedia('(pointer: fine)');
  const want = () => live.size > 0 && !lite() && !lean() && !calm() && !document.hidden;
  function listen() {
    const w = want();
    if (w !== on) {
      on = w;
      if (w) addEventListener('pointermove', move, { passive: true }); else { removeEventListener('pointermove', move); cancelAnimationFrame(raf); raf = 0; }
    }
    const tw = w && !fine.matches && 'DeviceOrientationEvent' in window;
    if (tw !== tilt) { tilt = tw; if (tw) addEventListener('deviceorientation', orient, { passive: true }); else removeEventListener('deviceorientation', orient); }
  }
  function move(e) {
    if (e.buttons && e.pointerType !== 'mouse') return; // a finger dragging something: leave the light where it is
    px = e.clientX; py = e.clientY;
    if (!raf) { measure(); raf = requestAnimationFrame(paint); }
  }
  /* tilt: the light sits where a lamp above the tilted screen would be; eased so it glides */
  function orient(e) {
    if (e.gamma == null) return;
    tx = Math.max(-1, Math.min(1, e.gamma / 30)); ty = Math.max(-1, Math.min(1, (e.beta - 45) / 30));
    if (!tiltRaf) { measure(); tiltRaf = requestAnimationFrame(ease); }
  }
  function ease() {
    cx += (tx - cx) * .18; cy += (ty - cy) * .18;
    px = innerWidth * (.5 - cx * .7); py = innerHeight * (.3 - cy * .7);
    paint();
    tiltRaf = Math.abs(tx - cx) + Math.abs(ty - cy) > .003 ? requestAnimationFrame(ease) : 0;
  }
  /* the rects are read in the input event (before any rAF of this frame has written styles, so no forced style
     recalc), then paint() only writes. The light lives on each surface's rim element (.lg-spec), so a change
     restyles that one small element, never the surface's subtree. Surfaces without a rim are skipped. */
  let rims = [];
  const rimOf = el => el.querySelector(':scope > .lg-spec');
  function measure() {
    rims = [];
    live.forEach(el => { if (!el.isConnected) return; const sp = rimOf(el); if (sp) rims.push([sp, el.getBoundingClientRect()]); });
  }
  /* quantised so most moves change nothing */
  function paint() {
    raf = 0; if (!on) return;
    rims.forEach(([sp, r]) => {
      if (!r.width || !r.height || !sp.isConnected) return;
      const x = Math.round(Math.max(-.4, Math.min(1.4, (px - r.left) / r.width)) * 25) * 4;
      const y = Math.round(Math.max(-.4, Math.min(1.4, (py - r.top) / r.height)) * 25) * 4;
      const d = Math.hypot(Math.max(r.left - px, 0, px - r.right), Math.max(r.top - py, 0, py - r.bottom));
      const k = Math.round(Math.max(.25, 1 - d / 360) * 4) / 4;
      if (sp._glx !== x) { sp._glx = x; sp.style.setProperty('--gl-x', x + '%'); }
      if (sp._gly !== y) { sp._gly = y; sp.style.setProperty('--gl-y', y + '%'); }
      if (sp._glk !== k) { sp._glk = k; sp.style.setProperty('--gl-k', k); }
    });
  }

  /* make one element glass (lens where supported, rim light everywhere) / undo it */
  function glassify(el, o = {}) {
    const G = LG(); if (!el || !G) return el;
    if (el.classList.contains('gl-on')) {
      // a surface whose content was rebuilt (Start, flyouts, lock buttons use replaceChildren) lost its rim: put it back
      if (live.has(el) && el.dataset.glSpec && !rimOf(el)) el.append(Object.assign(document.createElement('span'), { className: 'lg-spec', ariaHidden: 'true' }));
      return el;
    }
    if (o.panel) el.dataset.lgfr = '1'; // keeps its frost on Prism (liquidglass.js lens)
    if (o.k === 0) { el.classList.add('gl-on', 'gl-rim'); if (o.apple) el.dataset.lga = '1'; if (!rimOf(el)) el.append(Object.assign(document.createElement('span'), { className: 'lg-spec', ariaHidden: 'true' })); } // rim only, no lens
    else G.apply(el, { kind: o.kind || 'gl', cls: 'gl-on', k: o.k, deep: !!o.deep, apple: !!o.apple, spec: o.spec != null ? o.spec : !/^(INPUT|TEXTAREA|SELECT|IMG|CANVAS)$/.test(el.tagName) }); // form fields cannot hold the rim element
    if (getComputedStyle(el).position === 'static') { el.style.position = 'relative'; el.dataset.glPos = '1'; } // the rim is placed on the surface
    if (o.own) el.dataset.glOwn = o.own;
    if (rimOf(el)) el.dataset.glSpec = '1';
    live.add(el); listen();
    if (mo) mo.observe(el, { childList: true }); // so a rebuilt surface gets its rim back
    if (on && px >= 0 && !raf) { measure(); raf = requestAnimationFrame(paint); }
    return el;
  }
  function unglassify(el) {
    const G = LG(); if (!el) return el;
    live.delete(el);
    if (el.classList.contains('gl-rim')) { el.classList.remove('gl-on', 'gl-rim'); delete el.dataset.lga; const sp = rimOf(el); if (sp) sp.remove(); }
    else if (G && el.classList.contains('gl-on')) G.remove(el, { cls: 'gl-on' });
    if (el.dataset.glPos) { el.style.removeProperty('position'); delete el.dataset.glPos; }
    delete el.dataset.glOwn; delete el.dataset.glSpec; delete el.dataset.lgfr;
    listen();
    return el;
  }

  /* ---------- the era surfaces ---------- */
  let lens = false, scanT = 0, mo = null;
  /* lens entries are selectors, or [selector, k] where k > 1 gives a wider, deeper rim (big panels) */
  const lensList = () => { const c = CFG[eraId()]; return c && Array.isArray(c.lens) ? c.lens.map(x => (Array.isArray(x) ? x : [x, 1])) : []; };
  /* frosted: glass the era only sometimes frosts (an app bar that turns solid black in the calculator, a weather card that
     is a plain row in one era): it joins the lens only where its own style gives it a frost (read before it is glass) */
  const frostedList = () => { const c = CFG[eraId()]; return c && Array.isArray(c.frosted) ? c.frosted : []; };
  const hasFrost = el => { const bf = getComputedStyle(el).backdropFilter; return !!bf && bf !== 'none'; };
  /* panel: glass that carries text over moving content (app bars, status bars, a floating sidebar): on Prism it keeps its
     frost in the middle, made inside the same filter, and folds only a narrow rim (as the big menus and panels do) */
  const panelSel = () => { const c = CFG[eraId()]; return c && Array.isArray(c.panel) ? c.panel.join(', ') : ''; };
  function scan() {
    scanT = 0;
    live.forEach(el => { if (!el.isConnected) unglassify(el); });
    if (apple) dress();
    const want = new Map();
    /* the Apple concept where the lens cannot run (other browsers, Reduce transparency, Increase contrast): the same surfaces
       become rim-only glass (k 0), so they keep the rim light (a hairline on Prism), the touch light, the depth and
       the materialising rim, over the era's own frost */
    if (lens || apple) lensList().forEach(([sel, k]) => { try { $$(sel).forEach(el => { if (!want.has(el)) want.set(el, lens ? k : 0); }); } catch (_) { /* a bad selector from register() */ } });
    if (lens || apple) frostedList().forEach(sel => { try { $$(sel).forEach(el => { if (!want.has(el) && (el.classList.contains('gl-on') || hasFrost(el))) want.set(el, lens ? 1 : 0); }); } catch (_) { /* bad selector */ } });
    live.forEach(el => { if (!el.dataset.glOwn && (!want.has(el) || el.classList.contains('gl-rim') !== (want.get(el) === 0))) unglassify(el); });
    const c = CFG[eraId()] || {}, deep = !!c.deep, ap = apple, pan = panelSel();
    want.forEach((k, el) => { if (!el.closest('[data-gl-skip]')) { const fresh = !el.classList.contains('gl-on'); let p = false; try { p = !!pan && el.matches(pan); } catch (_) { /* bad selector */ } glassify(el, { k, deep, apple: ap, panel: p }); if (fresh && ap) appear(el); } });
    roles();
    shownCheck();
  }
  /* ---------- the Liquid Glass concept (CFG apple: the iPhone- and Mac-style eras on Liquid or Prism) ---------- */
  let apple = false;
  const sel = k => { const c = CFG[eraId()]; return apple && c && Array.isArray(c[k]) ? c[k].join(', ') : ''; };
  /* Clear glass (over media, with a dimming layer: glassfx-phone.css) and tinted glass for primary actions only: classes
     on the surfaces CFG names, taken off again when the level or era changes */
  function roles() {
    [['clear', 'gx-clear'], ['primary', 'gx-primary']].forEach(([k, cls]) => {
      const want = new Set(); const q = sel(k); if (q) { try { $$(q).forEach(el => want.add(el)); } catch (_) { /* bad selector */ } }
      $$('.' + cls).forEach(el => { if (!want.has(el)) el.classList.remove(cls); });
      want.forEach(el => el.classList.add(cls));
    });
    adaptSoon();
  }
  /* m2020 Files: the back / forward / sidebar buttons become one glass group (one glass background, the buttons are fills
     on it), like the upload and view groups next to them */
  function dress() {
    if (eraId() !== 'm2020') return;
    $$('#windows .m20-fx .fx-bar').forEach(bar => {
      if (bar.querySelector(':scope > .gx-grp')) return;
      const items = [...bar.querySelectorAll(':scope > :is(.m20-sbtog, .fx-up, .m20-fwd)')]; if (!items.length) return;
      const g = document.createElement('span'); g.className = 'gx-grp';
      items[0].before(g); g.append(...items);
    });
  }
  /* materialise + grow: a glass surface that has just appeared (a new menu, a panel that was hidden) ramps its lens and rim
     light up, and grows out of the control that was pressed just before (within .7 s), unless it is a big full-screen layer */
  let trig = null;
  addEventListener('pointerdown', e => { if (!apple) return; const t = e.target instanceof Element ? e.target.closest('button, [role="button"], [role="menuitem"], .mb-item, .mb-ic, .pin, .p-app-ic, a') : null; trig = t ? { el: t, at: performance.now() } : null; }, true);
  function appear(el) {
    const G = LG(); if (!G || !el.isConnected || !el.getClientRects().length) return;
    vis.set(el, true);
    if (el.matches('body > .menu-list')) el._gxR = el.getBoundingClientRect(); // where it rests, for dematerialising later
    if (G.materialize) G.materialize(el);
    if (trig && trig.el.isConnected && !el.contains(trig.el) && performance.now() - trig.at < 700 && G.grow) {
      /* never a full-screen layer, and not the phone folders (phonefx.js already morphs them out of their icon) */
      const r = el.getBoundingClientRect();
      if (!el.closest('#phonestage') && r.width < innerWidth * .6 && r.height < innerHeight * .8) G.grow(el, trig.el.getBoundingClientRect());
    }
  }
  const vis = new WeakMap();
  let shownT = 0;
  const visible = el => el.isConnected && el.getClientRects().length > 0 && !el.closest('[hidden]');
  function shownCheck() {
    shownT = 0; if (!apple) return;
    overlays();
    live.forEach(el => { const v = visible(el), was = vis.get(el); if (v && was === false) appear(el); else vis.set(el, v); });
  }
  /* panels shown and hidden with the hidden attribute (Control Centre, search, Launchpad, notification panel) */
  let hmo = null;
  function watchShown(onOff) {
    if (!onOff) { if (hmo) { hmo.disconnect(); hmo = null; } return; }
    if (hmo) return;
    hmo = new MutationObserver(() => { if (!shownT) shownT = requestAnimationFrame(shownCheck); });
    hmo.observe(document.body, { attributes: true, attributeFilter: ['hidden'], subtree: true });
  }
  /* phones: Control Centre and the notification shade open by class; the glass inside them materialises as they open */
  const omo = new MutationObserver(recs => recs.forEach(r => {
    const t = r.target; if (!t.classList.contains('open') || (r.oldValue || '').split(' ').includes('open')) return;
    if (prismPhone()) { cardTries = 0; adaptSoon(420); } // Prism: the cards inside take their label scrims once it has opened
    if (!apple) return;
    const G = LG(); if (!G || !G.materialize) return;
    t.querySelectorAll('.gl-on:not(.gl-rim), [data-lg]').forEach(el => G.materialize(el));
  }));
  function overlays() {
    omo.disconnect();
    if (!apple && !prismPhone()) return;
    $$('#phonestage :is(.p-cc, .p-nc, .p-shade)').forEach(o => omo.observe(o, { attributes: true, attributeFilter: ['class'], attributeOldValue: true }));
  }
  /* adapt: small glass flips light / dark with the luminance under it (gx-on-light / gx-on-dark: glyphs and fill flip) and
     casts a stronger shadow over text (gx-over-text). Sampled at three points after things settle: a new era or level, a
     resize, the end of a scroll, a new wallpaper; never per frame. */
  let adT = 0;
  function adaptSoon(ms = 160) { clearTimeout(adT); adT = setTimeout(adapt, ms); }
  /* light or dark glyphs by contrast, not by a fixed cut: white text reaches 4.5:1 only below a luminance of about .18 */
  const whiteWins = L => 1.05 / (L + .05) > (L + .05) / .05;
  /* Prism on the phones that use this engine: their cards carry text on clear glass, so each takes only the scrim its
     labels need over what is behind it (liquidglass.js inkOf: none over a dark, quiet part of the wallpaper, up to a
     readable tint over a light or busy one; a white scrim under dark labels). --gl-ink is its alpha. */
  const CARDS = '#phonestage .p-notif.gl-on:not(.gl-rim)';
  function cards(G) {
    const on = prismPhone() && !lite() && G && G.inkOf;
    $$('#phonestage .p-notif').forEach(el => { if (!on || !el.matches(CARDS)) { el.style.removeProperty('--gl-ink'); el.classList.toggle('gl-ink-l', false); el.classList.toggle('gl-lab', false); } });
    if (!on) return;
    const scr = document.querySelector('#phonestage .screen');
    /* the labels take whichever tone (white or near-black, gl-lab) needs the lighter halo over what is behind the card.
       Only a real reading counts: while the shade or the card is still sliding in, or the picture behind it is still
       loading, nothing true can be read (inkOf n 0, and its placeholder would pick dark labels on any wallpaper), so the
       card keeps what it has (its era's own fill until it is first measured) and is read again once things have settled */
    let again = false;
    $$(CARDS).forEach(el => {
      if (moving(el)) { again = true; return; }
      const o = { root: scr, tint: .006, done: () => adaptSoon(0) }, w = G.inkOf(el, { ...o, white: true }), d = G.inkOf(el, { ...o, white: false });
      if (!w || !d || !w.n || !d.n) { const R = el.getBoundingClientRect(); if (R.bottom > 0 && R.top < innerHeight && R.width) again = true; return; } // off screen: read when scrolled in
      const r = d.a < w.a ? d : w;
      el.style.setProperty('--gl-ink', r.a.toFixed(2)); el.classList.toggle('gl-ink-l', !r.white); el.classList.toggle('gl-lab', true);
    });
    if (again && cardTries < 8) { cardTries++; clearTimeout(cardT); cardT = setTimeout(() => adaptSoon(0), 350); } else if (!again) cardTries = 0;
  }
  let cardT = 0, cardTries = 0;
  /* a card that is still moving in: its own animation or that of a layer it sits in (the shade sliding down, a sheet fading) */
  function moving(el) {
    for (let a = el; a && a.id !== 'phonestage'; a = a.parentElement) {
      if (a.getAnimations && a.getAnimations().some(x => x.playState === 'running' && x.effect && x.effect.getComputedTiming().iterations !== Infinity)) return true;
    }
    return false;
  }
  function adapt() {
    adT = 0;
    const G = LG(), q = sel('adapt');
    cards(G);
    $$('.gx-on-light, .gx-on-dark, .gx-over-text').forEach(el => { if (!q || !el.matches(q)) el.classList.remove('gx-on-light', 'gx-on-dark', 'gx-over-text'); });
    const bar = document.getElementById('menubar');
    if (bar && bar.classList.contains('gx-bar') && !(q && lens && bar.matches(q))) clearBar(bar);
    if (!q || !G || !G.under || lite()) return;
    let els; try { els = $$(q); } catch (_) { return; }
    els.forEach(el => {
      if (el === bar) { if (lens) menuBar(el, G); return; } // the clear bar (lensing only; the frosted fallback keeps the era's own bar)
      const u = G.under(el, () => adaptSoon(0)); if (!u) return;
      const w = whiteWins(u.L);
      el.classList.toggle('gx-on-light', !w); el.classList.toggle('gx-on-dark', w); el.classList.toggle('gx-over-text', u.text);
    });
  }
  /* the clear menu bar (m2020): its app menus on the left and its status items on the right each pick white or black text
     from many points under them, and each half gets the lightest scrim (a dark one under white text, a light one under
     black text; 20% at least) that keeps every sampled point at 5:1 or better. Sampled after things settle, never per frame;
     nothing readable under it (a live wallpaper canvas): the safe frosted look, black text on a light scrim. */
  const toS = L => (L <= .0031308 ? 12.92 * L : 1.055 * Math.pow(L, 1 / 2.4) - .055);
  const toL = v => (v <= .04045 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4));
  /* hi / lo: the brightest and darkest readings (each the extreme of a grid cell and its neighbours) */
  function scrim(hi, lo) {
    const fits = (white, a) => (white ? hi : lo).every(L => { const v = toS(Math.min(1, L * 1.05)), L2 = toL(white ? v * (1 - a) : v + (1 - v) * a); return white ? 1.05 / (L2 + .05) >= 5.5 : (L2 + .05) / .05 >= 5.5; });
    const need = white => { for (let a = .2; a < .79; a += .05) if (fits(white, a)) return a; return .8; };
    return { aw: need(true), ab: need(false) };
  }
  function clearBar(bar) { bar.classList.remove('gx-bar', 'gx-l-dark', 'gx-r-dark'); ['--gx-l', '--gx-r', '--gx-a', '--gx-b'].forEach(v => bar.style.removeProperty(v)); }
  function menuBar(bar, G) {
    const B = bar.getBoundingClientRect(); if (!B.width) return;
    const right = bar.querySelector('.mb-right'), menus = bar.querySelector('.mb-menus');
    const Rr = right && right.getBoundingClientRect(), Mr = menus && menus.getBoundingClientRect();
    const lEnd = Mr && Mr.width ? Mr.right + 12 : B.left + B.width * .45, rStart = Rr && Rr.width ? Rr.left - 4 : B.left + B.width * .7;
    const xs = n => Array.from({ length: n }, (_, i) => (i + .5) / n);
    const side = (l, r, n) => {
      const o = { rect: { left: l, width: Math.max(1, r - l), top: B.top, height: B.height }, xs: xs(n) };
      const hi = G.under(bar, () => adaptSoon(0), { ...o, peak: true }), lo = hi && G.under(bar, null, { ...o, dip: true });
      return hi && lo ? scrim(hi.pts, lo.pts) : { aw: .8, ab: .55 };
    };
    const sl = side(B.left, Math.min(lEnd, rStart), Math.max(6, Math.min(18, Math.round((lEnd - B.left) / 40)))), sr = side(rStart, B.right, Math.max(4, Math.min(10, Math.round((B.right - rStart) / 40))));
    /* one choice for the whole bar when it costs little (no white menus next to black status items on an even wallpaper) */
    const pick = s => (s.aw < s.ab ? { white: true, a: s.aw } : { white: false, a: s.ab });
    let L = pick(sl), R = pick(sr);
    if (L.white !== R.white) {
      const uw = Math.max(sl.aw, sr.aw), ub = Math.max(sl.ab, sr.ab), u = uw <= ub ? { white: true, a: uw } : { white: false, a: ub };
      if (u.a <= Math.max(L.a, R.a) + .1) { L = { white: u.white, a: u.white ? sl.aw : sl.ab }; R = { white: u.white, a: u.white ? sr.aw : sr.ab }; }
    }
    const col = s => (s.white ? `rgba(0,0,0,${s.a.toFixed(2)})` : `rgba(255,255,255,${s.a.toFixed(2)})`);
    const pct = x => ((x - B.left) / B.width * 100).toFixed(1) + '%';
    bar.style.setProperty('--gx-l', col(L)); bar.style.setProperty('--gx-r', col(R));
    bar.style.setProperty('--gx-a', pct(Math.min(lEnd, rStart))); bar.style.setProperty('--gx-b', pct(rStart));
    bar.classList.add('gx-bar'); bar.classList.toggle('gx-l-dark', L.white); bar.classList.toggle('gx-r-dark', R.white);
    bar.classList.remove('gx-on-light', 'gx-on-dark');
  }
  const prismPhone = () => !!(lens && root.classList.contains('glass-prism') && document.getElementById('phonestage'));
  addEventListener('resize', () => { if (apple || prismPhone()) adaptSoon(240); }, { passive: true });
  addEventListener('scroll', () => { if (apple || prismPhone()) adaptSoon(180); }, { capture: true, passive: true });
  addEventListener('pointerup', () => { if (apple || prismPhone()) adaptSoon(260); }, { capture: true, passive: true }); // a window dragged or a page changed
  new MutationObserver(() => { if (apple || prismPhone()) adaptSoon(300); }).observe(document.head, { childList: true, subtree: true, characterData: true }); // a new wallpaper (walls.js)
  const later = () => { if (!scanT) scanT = requestAnimationFrame(scan); };
  /* only additions that are (or hold) a glass surface of this era wake the scan: a clock tick in the status bar, a list
     re-rendering in an app, the light and ripple layers made here never do */
  let wakeSel = '';
  function wakeSelector() {
    const c = CFG[eraId()] || {}, parts = [...lensList().map(x => x[0]), ...frostedList()];
    if (apple) ['clear', 'adapt', 'primary'].forEach(k => { if (Array.isArray(c[k])) parts.push(...c[k]); });
    if (apple && eraId() === 'm2020') parts.push('.fx-bar');
    wakeSel = parts.join(', ');
  }
  const OWN = /(^| )(lg-spec|lg-lit|lg-glow|lg-rip|lg-ghost|lg-goo)( |$)/;
  const wakes = n => { if (n.nodeType !== 1 || OWN.test(n.getAttribute('class') || '')) return false; if (!wakeSel) return false; try { return n.matches(wakeSel) || !!n.querySelector(wakeSel); } catch (_) { return true; } };
  function gone(n) {
    if (n.nodeType !== 1 || OWN.test(n.getAttribute('class') || '')) return false;
    /* a glass menu closing on a Mac-style desktop dematerialises (its lens and rim light ramp down) instead of vanishing */
    if (apple && n._gxR && n.classList.contains('gl-on') && n.classList.contains('menu-list')) { const G = LG(); if (G && G.dematerialize) G.dematerialize(n, n._gxR); }
    return n.classList.contains('gl-on') || !!(n.querySelector && n.querySelector('.gl-on'));
  }
  function observe(onOff) {
    if (!onOff) { if (mo) { mo.disconnect(); mo = null; } return; }
    wakeSelector();
    if (mo) return;
    // menus and panels are added to <body>, the Setup widgets inside #desktop: only new glass surfaces wake the scan
    mo = new MutationObserver(recs => { let w = false; for (const r of recs) { if (!w) for (const n of r.addedNodes) if (wakes(n)) { w = true; break; } for (const n of r.removedNodes) if (gone(n)) w = true;
      const t = r.target; if (!w && r.addedNodes.length && t.classList && t.classList.contains('gl-on') && t.dataset.glSpec && !rimOf(t)) w = true; } if (w) later(); }); // a rebuilt surface lost its rim
    mo.observe(document.body, { childList: true });
    live.forEach(el => mo.observe(el, { childList: true }));
    const d = document.getElementById('desktop'); if (d) mo.observe(d, { childList: true, subtree: true });
    const ps = document.getElementById('phonestage'); if (ps) mo.observe(ps, { childList: true, subtree: true });
  }
  /* the droplet press (eras with press: true): a glass surface swells from the touch point and springs back
     (ErrorOSGlass.swell: transform only, still under reduced motion; on Liquid glass the jelly squash, wobble, ripple and
     merging). App icons and tabs keep their own press (a glass folder icon does get it); full-width shelves only ripple. */
  let pressOn = false;
  function press(e) {
    if (e.button > 0) return;
    /* the Mac-style desktops (apple): a press lights the glass from the pointer and spills onto nearby glass; small glass
       (the toolbar groups) also gets the jelly press */
    if (apple && !e.target.closest('#phonestage')) {
      const el = e.target.closest('.gl-on'); const G = LG(); if (!el || !G || e.target.closest('input, textarea')) return;
      if (el.offsetWidth < 200 && el.offsetHeight < 60 && !el.classList.contains('gl-rim') && G.swell) G.swell(el, e); else if (G.energize) G.energize(el, e);
      return;
    }
    if (!lens) return;
    const el = e.target.closest('#phonestage .gl-on'); if (!el || e.target.closest('.ap-tab, input, .knob')) return;
    const ic = e.target.closest('.p-app-ic'); if (ic && !ic.contains(el)) return;
    const ps = document.getElementById('phonestage'), sc = ps && ps.querySelector('.screen');
    const G = LG(); if (G && G.swell) G.swell(el, e, { shelf: !!(sc && el.offsetWidth >= sc.clientWidth * .9) });
  }
  function pressing(onOff) { if (onOff === pressOn) return; pressOn = onOff; if (onOff) document.addEventListener('pointerdown', press, true); else document.removeEventListener('pointerdown', press, true); }
  function sync() {
    const era = eraId(), lv = era ? level(era) : 'off', c = CFG[era] || {};
    const isDef = !saved(era);
    const G = LG();
    lens = liquidish(lv) && !!(G && G.supported) && !lite() && !(isDef && c.native);
    apple = !!c.apple && liquidish(lv) && !lite();
    root.classList.toggle('glass-off', lv === 'off');
    root.classList.toggle('glass-blur', lv === 'blur');
    root.classList.toggle('glass-liquid', liquidish(lv));
    root.classList.toggle('glass-prism', lv === 'prism');
    root.classList.toggle('glass-def', isDef);
    root.classList.toggle('glass-lens', lens);
    root.classList.toggle('glass-apple', apple);
    observe(lens || apple); // the Apple concept also follows new surfaces on the native glass phones (roles, adapt)
    pressing((lens && !!c.press) || apple);
    if (G && G.motion) G.motion(lens && !!c.press);
    watchShown(apple);
    scan();
    listen();
    syncControls();
  }

  /* ---------- controls: Settings rows and segmented pickers, all kept in sync ---------- */
  /* controls are held weakly (the element keeps its own draw function), so a closed Settings window is not retained;
     a row that is detached and shown again (a cached page) still redraws while it lives */
  const controls = new Set();
  const WR = typeof WeakRef === 'function';
  function track(el, draw) {
    el._gfxDraw = draw;
    controls.add(WR ? new WeakRef(el) : { deref: () => el });
    if (!WR) prune();
  }
  function prune() { controls.forEach(r => { const el = r.deref(); if (!el || (!WR && !el.isConnected && el._gfxSeen)) controls.delete(r); }); }
  function syncControls() {
    prune();
    controls.forEach(r => { const el = r.deref(); if (el) { if (el.isConnected) el._gfxSeen = true; el._gfxDraw(); } });
  }
  function note() {
    if (lite()) return 'Smooth graphics is on, so surfaces stay solid. Choose High quality under Graphics to see the glass.';
    const G = LG(), lv = level(); if (liquidish(lv) && !(G && G.supported)) {
      const nm = NAMES[lv];
      try { if (matchMedia('(prefers-reduced-transparency: reduce)').matches) return `Reduce transparency is on in your system settings, so ${nm} shows as frosted blur.`; } catch (_) { /* old */ }
      try { if (matchMedia('(prefers-contrast: more)').matches) return `Increase contrast is on in your system settings, so ${nm} shows as solid glass with a border.`; } catch (_) { /* old */ }
      return lv === 'prism' ? 'This browser shows Prism as frosted blur with a light rim.' : 'This browser shows Liquid glass as frosted blur.';
    }
    return '';
  }
  /* a segmented radio group (Off / Blur / Liquid glass); opts.cls adds a class for an era's own look */
  function segment(o = {}) {
    const g = document.createElement('div'); g.className = 'gfx-seg' + (o.cls ? ' ' + o.cls : ''); g.setAttribute('role', 'radiogroup'); g.setAttribute('aria-label', 'Glass effects');
    const draw = () => {
      const cur = level();
      if (g.childElementCount !== LEVELS.length) g.replaceChildren(...LEVELS.map(v => { const b = document.createElement('button'); b.type = 'button'; b.setAttribute('role', 'radio'); b.dataset.v = v; b.textContent = o.short && v === 'liquid' ? 'Liquid' : NAMES[v]; b.title = HINT[v]; b.onclick = () => { set(v); }; return b; }));
      [...g.children].forEach(b => { const s = b.dataset.v === cur; b.classList.toggle('on', s); b.setAttribute('aria-checked', String(s)); b.tabIndex = s ? 0 : -1; });
    };
    g.addEventListener('keydown', e => {
      const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (!d) return;
      e.preventDefault(); e.stopPropagation();
      const v = LEVELS[(LEVELS.indexOf(level()) + d + LEVELS.length) % LEVELS.length]; set(v);
      const b = g.querySelector(`[data-v="${v}"]`); if (b) b.focus();
    });
    draw(); track(g, draw);
    return g;
  }
  /* the row used by the shared Settings app (desktop: in Background, next to Sign-in) */
  function settingsRow() {
    const wrap = document.createElement('div'); wrap.className = 'gfx-glass';
    const lab = document.createElement('label'); lab.className = 'switch';
    const sel = document.createElement('select'); sel.className = 'gfx-select'; sel.setAttribute('aria-label', 'Glass effects');
    LEVELS.forEach(v => { const o = document.createElement('option'); o.value = v; o.textContent = NAMES[v]; sel.append(o); });
    sel.onchange = () => { set(sel.value); if (A.toast) A.toast('Glass effects: ' + NAMES[level()]); };
    lab.append('Glass effects ', sel);
    const p = document.createElement('p'); p.className = 'muted gfx-glass-note';
    const draw = () => { sel.value = level(); const n = note(); p.textContent = n || hintNow() + (saved() ? '' : ' (this era’s own look)'); };
    draw(); track(wrap, draw);
    wrap.append(lab, p);
    return wrap;
  }
  /* the line under a picker: an era whose own look mixes solid and frosted surfaces says so until a level is picked */
  const hintNow = () => { const c = CFG[eraId()]; return !saved() && c && c.own ? c.own : HINT[level()]; };
  const describe = (v = level()) => ({ level: v, name: NAMES[v], hint: v === level() ? hintNow() : HINT[v], note: note(), def: def(), saved: saved() });
  /* phones with their own Settings pages build a row in their own style: control() redraws it whenever the level
     changes (from anywhere), pick() opens the era's menu with the three levels, the current one ticked */
  function control(el, draw) { el.setAttribute('data-gx-row', ''); draw(); track(el, draw); return el; }
  function pick(x, y, cls) {
    if (!A.Menu) return;
    A.Menu.open(LEVELS.map(v => ({ label: NAMES[v], check: v === level(), act: () => { set(v); if (A.toast) A.toast('Glass effects: ' + NAMES[v]); } })), Math.max(8, Math.min(x, innerWidth - 220)), Math.max(8, Math.min(y, innerHeight - 200)), { cls: cls || 'phone-menu' });
  }
  /* the one-line state under a phone row: "Blur · Frosted live blur and see-through surfaces" */
  const summary = () => { const n = note(); return NAMES[level()] + ' · ' + (n || hintNow()); };

  /* ---------- wiring ---------- */
  new MutationObserver(() => sync()).observe(root, { attributes: true, attributeFilter: ['data-era'] });
  // Smooth graphics or calm motion switched while running
  let lastLite = lite(), lastLean = lean();
  new MutationObserver(() => { if (lite() !== lastLite || lean() !== lastLean) { lastLite = lite(); lastLean = lean(); sync(); } }).observe(root, { attributes: true, attributeFilter: ['class'] });
  new MutationObserver(() => listen()).observe(document.body, { attributes: true, attributeFilter: ['class'] });
  document.addEventListener('visibilitychange', listen);
  try { matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change', listen); fine.addEventListener('change', listen); } catch (_) { /* old */ }
  // another tab changed the level
  addEventListener('storage', e => { if (e.key && e.key.startsWith('deskera.glass.')) sync(); });

  window.ErrorOSGlassFx = { LEVELS, NAMES, HINT, level, saved, def, set, clean, register, sync, glassify, unglassify, auroraLevel, settingsRow, segment, describe, control, pick, summary, liquidish, adapt,
    get lensing() { return lens; }, get surfaces() { return [...live]; } };
  sync();
})();
