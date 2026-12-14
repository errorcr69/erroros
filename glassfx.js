/* ErrorOS "Glass effects": one level per era, chosen in Settings (every era) and in Setup Studio (desktop eras).
     off     solid, opaque surfaces (no live blur at all)
     blur    frosted live blur and translucency
     liquid  blur plus Liquid Glass on small and medium surfaces: the rim bends what is behind it with a slight
             colour fringe (ErrorOSGlass.apply from liquidglass.js, Chromium only) and a specular rim that follows
             the pointer or the device tilt. Title bars and sidebars only get translucency and blur, never lensing.
   - Saved per era as deskera.glass.<era> ('off' | 'blur' | 'liquid'), strictly validated on every read. With nothing
     saved, an era keeps the look it had before this setting existed (def in CFG below), so nothing changes until a level
     is picked; the exception is the iPhone-style eras, which all run on Liquid glass by default (the owner's choice).
     <html> gets glass-off | glass-blur | glass-liquid, plus glass-def while the era runs on its default and
     glass-lens while lensing is really on (liquid, a Chromium browser, not Smooth graphics, not Reduce transparency).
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
  const LEVELS = ['off', 'blur', 'liquid'];
  const NAMES = { off: 'Off', blur: 'Blur', liquid: 'Liquid glass' };
  const HINT = { off: 'Solid surfaces, nothing shows through', blur: 'Frosted live blur and see-through surfaces', liquid: 'Blur plus glass that bends the light at its edges' };
  const LG = () => window.ErrorOSGlass;
  const lite = () => root.classList.contains('perf-lite');
  const calm = () => document.body.classList.contains('no-motion') || matchMedia('(prefers-reduced-motion: reduce)').matches;
  const eraId = () => root.dataset.era || '';

  /* the shared desktop surfaces that turn into Liquid Glass (small and medium ones; never windows). A list entry is a
     selector, or [selector, k] with k > 1 for a wider, deeper bending rim on bigger panels, or k = 0 for the moving
     rim light without a lens (tiles inside an already frosted panel, where a lens has nothing to bend). */
  const DESK = ['#taskbar', ['#start-menu', 1.6], ['#qs-panel', 1.4], ['#cal-panel', 1.4], 'body > .menu-list', '.su-layer .su-card', ['.su-panel', 1.6]];
  const OLD = ['#taskbar', ['#start-menu', 1.6], 'body > .menu-list', '.su-layer .su-card', ['.su-panel', 1.6]];
  const PH = ['#phonestage .p-lock-act', '#phonestage .p-dock', '#phonestage .p-search', '#phonestage .cc-mod', ['#phonestage .px-fbox', 1.4], 'body > .menu-list.phone-menu'];
  /* per era: default level (its look before this setting) and its own lens surfaces.
     native: the era draws its own Liquid Glass at its default (2027), so the shared lenses only join once a level is picked. */
  const CFG = Object.assign(Object.create(null), {
    '2021': { def: 'blur', lens: [...DESK, '.w21-overflow', '.snap-flyout'] },
    '2015': { def: 'blur', lens: [...DESK, '.w10-trayfly'] },
    '2027': { def: 'liquid', native: true, lens: ['body > .menu-list', '.su-layer .su-card', ['.su-panel', 1.6]] },
    m2020: { def: 'blur', lens: ['#taskbar', '#menubar', 'body > .menu-list', ['#qs-panel', 1.4], ['.m20-spot-box', 1.4], '.su-layer .su-card', ['.su-panel', 1.6]] },
    l2026k: { def: 'off', own: 'Solid panel and menus, frosted Setup widgets', lens: [...DESK, ['.lxk-launch', 1.6], '.lxk-run'] },
    l2026g: { def: 'off', own: 'Solid bar and menus, frosted Setup widgets', lens: ['.lxg-top', ['#qs-panel', 1.4], ['#cal-panel', 1.4], 'body > .menu-list', '.lxg-dash', '.lxg-search', '.su-layer .su-card', ['.su-panel', 1.6]] },
    /* part B: the older desktops (their bars, Start, menus and Setup widgets; windows only get frosted title bars) */
    '1995': { def: 'off', lens: OLD },
    '2001': { def: 'off', lens: OLD },
    '2007': { def: 'blur', lens: OLD },
    m1988: { def: 'off', lens: ['#menubar', ['#start-menu', 1.4], 'body > .menu-list', '.su-layer .su-card', ['.su-panel', 1.6]] },
    m2001: { def: 'off', lens: ['#taskbar', '#menubar', 'body > .menu-list', '.su-layer .su-card', ['.su-panel', 1.6]] },
    l2008: { def: 'off', lens: ['#lx08-top', '#taskbar', 'body > .menu-list', '.su-layer .su-card', ['.su-panel', 1.6]] },
    /* phones: the small and medium glass (lock buttons and cards, dock, search pill, folders, control tiles, menus).
       Shades, app bars and tab bars only get the frost. i2025 and i2027 draw their own Liquid Glass (liquidglass.js).
       The three older iPhone-style eras run on Liquid glass by default too (the owner's choice; Off and Blur stay one
       tap away in Settings and a saved choice always wins): the glass replaces their translucent surfaces in place,
       their own layout and chrome stay. press: those surfaces also swell like a droplet when pressed. Surfaces inside a
       frosted overlay (folder view, Spotlight, app bars) are left out: the overlay is a backdrop root, so a lens there
       would only see the overlay's own tint. glassfx-phone.css gives the lens something to bend in each: i2007's
       planet passes behind the lock-screen slider bar, i2013's dock floats inset over the wallpaper. i2007's top bar
       is left as plain clear glass (a full-width bar would only get a frame).
       deep: the "more liquid" lens (liquidglass.js PROF_L: a thicker, wider, fold-free rim with a stronger colour split),
       plus the liquid motion of ErrorOSGlass.swell (jelly squash and wobble, ripple, merging with a neighbour, hover lean). */
    i2007: { def: 'liquid', press: true, deep: true, lens: [...PH, '#phonestage .p-lock-bottom', ['#phonestage .slide-unlock', 0]] },
    i2013: { def: 'liquid', press: true, deep: true, lens: [...PH, '#phonestage .i13-fold-ic', ['#phonestage .i13-ccp', 1.4], ['#phonestage .i13-ccp :is(.i13-tog, .i13-sc, .i13-pillbtn)', 0], '#phonestage .p-lock .p-notif'] },
    i2017: { def: 'liquid', press: true, deep: true, lens: [...PH, '#phonestage .p-lock .p-notif', '#phonestage .p-nc .p-notif', '#phonestage .px-fold-ic'] },
    i2025: { def: 'liquid', native: true, lens: [] },
    i2027: { def: 'liquid', native: true, lens: [] },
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
  /* the Aurora sign-in is Liquid Glass unless a level was picked for this era (Off makes it solid, Blur frosted) */
  const auroraLevel = (era = eraId()) => saved(era) || 'liquid';

  /* ---------- the live specular light ---------- */
  const live = new Set();
  let raf = 0, px = -1, py = -1, on = false, tilt = false, tx = 0, ty = 0, cx = 0, cy = 0, tiltRaf = 0;
  const fine = matchMedia('(pointer: fine)');
  const want = () => live.size > 0 && !lite() && !calm() && !document.hidden;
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
    if (o.k === 0) { el.classList.add('gl-on', 'gl-rim'); if (!rimOf(el)) el.append(Object.assign(document.createElement('span'), { className: 'lg-spec', ariaHidden: 'true' })); } // rim only, no lens
    else G.apply(el, { kind: o.kind || 'gl', cls: 'gl-on', k: o.k, deep: !!o.deep, spec: o.spec != null ? o.spec : !/^(INPUT|TEXTAREA|SELECT|IMG|CANVAS)$/.test(el.tagName) }); // form fields cannot hold the rim element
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
    if (el.classList.contains('gl-rim')) { el.classList.remove('gl-on', 'gl-rim'); const sp = rimOf(el); if (sp) sp.remove(); }
    else if (G && el.classList.contains('gl-on')) G.remove(el, { cls: 'gl-on' });
    if (el.dataset.glPos) { el.style.removeProperty('position'); delete el.dataset.glPos; }
    delete el.dataset.glOwn; delete el.dataset.glSpec;
    listen();
    return el;
  }

  /* ---------- the era surfaces ---------- */
  let lens = false, scanT = 0, mo = null;
  /* lens entries are selectors, or [selector, k] where k > 1 gives a wider, deeper rim (big panels) */
  const lensList = () => { const c = CFG[eraId()]; return c && Array.isArray(c.lens) ? c.lens.map(x => (Array.isArray(x) ? x : [x, 1])) : []; };
  function scan() {
    scanT = 0;
    live.forEach(el => { if (!el.isConnected) unglassify(el); });
    const want = new Map();
    if (lens) lensList().forEach(([sel, k]) => { try { $$(sel).forEach(el => { if (!want.has(el)) want.set(el, k); }); } catch (_) { /* a bad selector from register() */ } });
    live.forEach(el => { if (!el.dataset.glOwn && !want.has(el)) unglassify(el); });
    const deep = !!(CFG[eraId()] && CFG[eraId()].deep);
    want.forEach((k, el) => { if (!el.closest('[data-gl-skip]')) glassify(el, { k, deep }); });
  }
  const later = () => { if (!scanT) scanT = requestAnimationFrame(scan); };
  function observe(onOff) {
    if (!onOff) { if (mo) { mo.disconnect(); mo = null; } return; }
    if (mo) return;
    // menus and panels are added to <body>, the Setup widgets inside #desktop: only new elements wake the scan
    mo = new MutationObserver(recs => { for (const r of recs) { for (const n of r.addedNodes) if (n.nodeType === 1 && !n.classList.contains('lg-spec')) return later(); for (const n of r.removedNodes) if (n.nodeType === 1 && (n.classList.contains('gl-on') || n.classList.contains('lg-spec') || n.querySelector && n.querySelector('.gl-on'))) return later(); } });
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
    if (e.button > 0 || !lens) return;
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
    lens = lv === 'liquid' && !!(G && G.supported) && !lite() && !(isDef && c.native);
    root.classList.toggle('glass-off', lv === 'off');
    root.classList.toggle('glass-blur', lv === 'blur');
    root.classList.toggle('glass-liquid', lv === 'liquid');
    root.classList.toggle('glass-def', isDef);
    root.classList.toggle('glass-lens', lens);
    observe(lens);
    pressing(lens && !!c.press);
    if (G && G.motion) G.motion(lens && !!c.press);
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
    const G = LG(); if (level() === 'liquid' && !(G && G.supported)) {
      try { if (matchMedia('(prefers-reduced-transparency: reduce)').matches) return 'Reduce transparency is on in your system settings, so Liquid glass shows as frosted blur.'; } catch (_) { /* old */ }
      return 'This browser shows Liquid glass as frosted blur.';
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
    A.Menu.open(LEVELS.map(v => ({ label: NAMES[v], check: v === level(), act: () => { set(v); if (A.toast) A.toast('Glass effects: ' + NAMES[v]); } })), Math.max(8, Math.min(x, innerWidth - 220)), Math.max(8, Math.min(y, innerHeight - 160)), { cls: cls || 'phone-menu' });
  }
  /* the one-line state under a phone row: "Blur · Frosted live blur and see-through surfaces" */
  const summary = () => { const n = note(); return NAMES[level()] + ' · ' + (n || hintNow()); };

  /* ---------- wiring ---------- */
  new MutationObserver(() => sync()).observe(root, { attributes: true, attributeFilter: ['data-era'] });
  // Smooth graphics or calm motion switched while running
  let lastLite = lite();
  new MutationObserver(() => { if (lite() !== lastLite) { lastLite = lite(); sync(); } }).observe(root, { attributes: true, attributeFilter: ['class'] });
  new MutationObserver(() => listen()).observe(document.body, { attributes: true, attributeFilter: ['class'] });
  document.addEventListener('visibilitychange', listen);
  try { matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change', listen); fine.addEventListener('change', listen); } catch (_) { /* old */ }
  // another tab changed the level
  addEventListener('storage', e => { if (e.key && e.key.startsWith('deskera.glass.')) sync(); });

  window.ErrorOSGlassFx = { LEVELS, NAMES, HINT, level, saved, def, set, clean, register, sync, glassify, unglassify, auroraLevel, settingsRow, segment, describe, control, pick, summary,
    get lensing() { return lens; }, get surfaces() { return [...live]; } };
  sync();
})();
