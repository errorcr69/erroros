/* ErrorOS linux.js: the shared shell parts of the Linux-style desktop eras.
     l2008  "Open · Twin Panels"     two panels, cascading menus, a desktop cube and wobbly windows
     l2026g "Open · Activities"      a top bar, the Activities overview, headerbar apps
     l2026k "Open · Floating Panel"  a floating panel, a launcher, an overview, a runner and many settings
   Every era file (eras/l20*.js) registers its parts with ErrorOSLinux.era(id, {...}); this file owns what they
   share: a bash-like Terminal over a small virtual file system, workspaces, the window overview layout,
   wobbly windows, the lock screen, keyboard routing, app names and the picker's "Linux" row.
   Loaded after app.js / store.js / device.js and BEFORE desk-wow.js, so its keyboard handler runs first.
   No distro names, logos or trademarks: every name and drawing here is our own. */
(() => {
  'use strict';
  const A = window.ErrorOS; if (!A || window.ErrorOSLinux) return;
  const { h, $, $$, store, FS, APPS, ICON } = A;
  const IDS = ['l2008', 'l2026g', 'l2026k'];
  const body = document.body;
  const cur = () => { const m = /\bera-(l20\d\d[a-z]?)\b/.exec(body.className); return m && !$('#desktop').hidden ? m[1] : null; };
  const eraIs = id => body.classList.contains('era-' + id) && !$('#desktop').hidden;
  const calm = () => A.reduced() || body.classList.contains('no-motion') || document.documentElement.classList.contains('perf-lite');
  const sfx = (n, hp) => { const S = window.ErrorOSSfx; if (!S) return; try { if (n) S.play(n); if (hp && S.haptic) S.haptic(hp); } catch { /* optional */ } };
  const D = () => A.Desk;
  const ERA = {};                 // per-era parts registered by eras/l20*.js
  const part = k => { const e = ERA[cur()]; return e && e[k]; };
  const typing = t => t && (t.tagName === 'TEXTAREA' || (t.tagName === 'INPUT' && !/^(checkbox|radio|range|button)$/.test(t.type)) || t.isContentEditable);
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const userName = () => (String(store.get('userName', 'User')).toLowerCase().replace(/[^a-z0-9_-]/g, '') || 'user');
  const HOST = 'erroros';

  /* ---------------------------------------------------------------- symbolic icons (16 px, our own drawing) */
  const S = (b, vb = '0 0 16 16') => `<svg viewBox="${vb}" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round">${b}</svg>`;
  const G = {
    wifi: S('<path d="M1.5 6a9.5 9.5 0 0 1 13 0M3.8 8.4a6.2 6.2 0 0 1 8.4 0M6.1 10.8a3 3 0 0 1 3.8 0"/><circle cx="8" cy="13" r=".9" fill="currentColor" stroke="none"/>'),
    wired: S('<rect x="5" y="2" width="6" height="5" rx="1"/><path d="M8 7v3M3.5 10h9v4h-9z"/>'),
    vol: S('<path d="M2 6h2.5L8 3v10l-3.5-3H2z" fill="currentColor"/><path d="M10.5 5.5a3.5 3.5 0 0 1 0 5M12.4 3.6a6.2 6.2 0 0 1 0 8.8"/>'),
    mute: S('<path d="M2 6h2.5L8 3v10l-3.5-3H2z" fill="currentColor"/><path d="M10.5 6l4 4M14.5 6l-4 4"/>'),
    batt: S('<rect x="1.5" y="4.5" width="12" height="7" rx="1.6"/><rect x="3" y="6" width="7.2" height="4" rx=".6" fill="currentColor" stroke="none"/><path d="M15 7v2"/>'),
    power: S('<path d="M8 1.8v5.6"/><path d="M4.4 4a5.4 5.4 0 1 0 7.2 0"/>'),
    lock: S('<rect x="3" y="7" width="10" height="7.5" rx="1.6"/><path d="M5.2 7V5a2.8 2.8 0 0 1 5.6 0v2"/>'),
    gear: S('<circle cx="8" cy="8" r="2.1"/><path d="M6.9 1.6h2.2l.4 1.8 1.3.7 1.8-.6 1.1 1.9-1.4 1.2v1.6l1.4 1.2-1.1 1.9-1.8-.6-1.3.7-.4 1.8H6.9l-.4-1.8-1.3-.7-1.8.6-1.1-1.9 1.4-1.2V7.2L2.3 6l1.1-1.9 1.8.6 1.3-.7z"/>'),
    dark: S('<circle cx="8" cy="8" r="6"/><path d="M8 2a6 6 0 0 0 0 12z" fill="currentColor"/>'),
    night: S('<path d="M13.5 10.2A5.8 5.8 0 0 1 5.8 2.5a5.8 5.8 0 1 0 7.7 7.7z"/>'),
    bt: S('<path d="M4.5 5l6.5 6L8 13.7V2.3L11 5l-6.5 6"/>'),
    plane: S('<path d="M7 2.2c.6-.6 1.4-.6 2 0v4.3l5 2.8v1.5l-5-1.3v3l1.6 1.2v1.2L8 14.2l-2.6.7v-1.2L7 12.5v-3L2 10.8V9.3l5-2.8z"/>'),
    search: S('<circle cx="6.8" cy="6.8" r="4.6"/><path d="M10.2 10.2L14 14"/>'),
    grid: S('<g fill="currentColor" stroke="none"><circle cx="3.5" cy="3.5" r="1.5"/><circle cx="8" cy="3.5" r="1.5"/><circle cx="12.5" cy="3.5" r="1.5"/><circle cx="3.5" cy="8" r="1.5"/><circle cx="8" cy="8" r="1.5"/><circle cx="12.5" cy="8" r="1.5"/><circle cx="3.5" cy="12.5" r="1.5"/><circle cx="8" cy="12.5" r="1.5"/><circle cx="12.5" cy="12.5" r="1.5"/></g>'),
    chevR: S('<path d="M6 3.5L10.5 8 6 12.5"/>'), chevL: S('<path d="M10 3.5L5.5 8l4.5 4.5"/>'), chevD: S('<path d="M3.5 6L8 10.5 12.5 6"/>'), chevU: S('<path d="M3.5 10L8 5.5l4.5 4.5"/>'),
    close: S('<path d="M4 4l8 8M12 4l-8 8"/>'), plus: S('<path d="M8 3v10M3 8h10"/>'), minus: S('<path d="M3 8h10"/>'),
    menu: S('<path d="M2.5 4h11M2.5 8h11M2.5 12h11"/>'), dots: S('<g fill="currentColor" stroke="none"><circle cx="8" cy="3.5" r="1.2"/><circle cx="8" cy="8" r="1.2"/><circle cx="8" cy="12.5" r="1.2"/></g>'),
    bell: S('<path d="M4 11V7a4 4 0 0 1 8 0v4l1.3 1.5H2.7zM6.5 13.5a1.6 1.6 0 0 0 3 0"/>'),
    shot: S('<path d="M1.5 5.5V3.5a2 2 0 0 1 2-2h2M10.5 1.5h2a2 2 0 0 1 2 2v2M14.5 10.5v2a2 2 0 0 1-2 2h-2M5.5 14.5h-2a2 2 0 0 1-2-2v-2"/><circle cx="8" cy="8" r="2.4"/>'),
    home: S('<path d="M2.5 7.2L8 2.6l5.5 4.6V13a1 1 0 0 1-1 1H10v-4H6v4H3.5a1 1 0 0 1-1-1z"/>'),
    folder: S('<path d="M1.5 4.5A1.5 1.5 0 0 1 3 3h3.2l1.6 1.6H13a1.5 1.5 0 0 1 1.5 1.5v5.4A1.5 1.5 0 0 1 13 13H3a1.5 1.5 0 0 1-1.5-1.5z"/>'),
    doc: S('<path d="M4 1.5h5L12.5 5v9.5h-8.5z"/><path d="M9 1.5V5h3.5M6 8.5h4.5M6 11h4.5"/>'),
    trash: S('<path d="M2.5 4h11M6 4V2.5h4V4M3.8 4l.8 9.3A1.4 1.4 0 0 0 6 14.5h4a1.4 1.4 0 0 0 1.4-1.2L12.2 4"/>'),
    star: S('<path d="M8 1.8l1.9 3.9 4.3.6-3.1 3 .7 4.3L8 11.6l-3.8 2 .7-4.3-3.1-3 4.3-.6z"/>'),
    user: S('<circle cx="8" cy="5.5" r="3"/><path d="M2.5 14.5c.6-3 2.7-4.6 5.5-4.6s4.9 1.6 5.5 4.6"/>'),
    restart: S('<path d="M13.4 8a5.4 5.4 0 1 1-1.6-3.8"/><path d="M13.5 2.5v3h-3"/>'),
    sleep: S('<path d="M13.5 10.2A5.8 5.8 0 0 1 5.8 2.5a5.8 5.8 0 1 0 7.7 7.7z"/>'),
    logout: S('<path d="M6.5 14H3.5a1 1 0 0 1-1-1V3a1 1 0 0 1 1-1h3M10.5 11.5L14 8l-3.5-3.5M14 8H6"/>'),
    pin: S('<path d="M9.8 1.8l4.4 4.4-1.6.7-2.4 2.4-.3 2.9-1.3 1.3-2.2-2.2L3 14.8l-.6-.6 3.5-3.4-2.2-2.2 1.3-1.3 2.9-.3 2.4-2.4z"/>'),
    desktop: S('<rect x="1.5" y="2.5" width="13" height="9" rx="1.5"/><path d="M5.5 14h5M8 11.5V14"/>'),
    terminal: S('<rect x="1.5" y="2.5" width="13" height="11" rx="1.5"/><path d="M4.5 6.5L6.5 8.3 4.5 10M8 10.5h3.5"/>'),
    calc: S('<rect x="3" y="1.5" width="10" height="13" rx="1.5"/><path d="M5 4.5h6M5.5 8h.01M8 8h.01M10.5 8h.01M5.5 11h.01M8 11h.01M10.5 11h.01"/>'),
    clip: S('<rect x="3.5" y="2.5" width="9" height="12" rx="1.5"/><path d="M6 2.5V1.5h4v1M6 7h4M6 10h4"/>'),
    check: S('<path d="M3 8.5l3 3 7-7"/>'), max: S('<rect x="3.5" y="3.5" width="9" height="9" rx="1"/>'), unmax: S('<rect x="3" y="5" width="8" height="8" rx="1"/><path d="M5 5V3.5A.5.5 0 0 1 5.5 3H12.5a.5.5 0 0 1 .5.5V10.5a.5.5 0 0 1-.5.5H11"/>'),
    kbd: S('<rect x="1.5" y="4" width="13" height="8" rx="1.5"/><path d="M4 7h.01M6.5 7h.01M9 7h.01M11.5 7h.01M5 9.5h6"/>'),
    screen: S('<rect x="1.5" y="2.5" width="13" height="9" rx="1"/><path d="M6 14h4"/>'),
    mouse: S('<rect x="4" y="1.5" width="8" height="13" rx="4"/><path d="M8 4v3"/>'),
    palette: S('<path d="M8 1.5a6.5 6.5 0 1 0 0 13c1 0 1.4-.8 1.1-1.5-.4-.9.2-1.8 1.2-1.8h1.4a2.8 2.8 0 0 0 2.8-2.8C14.5 4.6 11.6 1.5 8 1.5z"/><circle cx="5" cy="7" r=".9" fill="currentColor"/><circle cx="7.8" cy="4.6" r=".9" fill="currentColor"/><circle cx="10.8" cy="5.8" r=".9" fill="currentColor"/>'),
    window: S('<rect x="1.5" y="2.5" width="13" height="11" rx="1.5"/><path d="M1.5 5.5h13"/>'),
    apps: S('<rect x="2" y="2" width="5" height="5" rx="1.2"/><rect x="9" y="2" width="5" height="5" rx="1.2"/><rect x="2" y="9" width="5" height="5" rx="1.2"/><rect x="9" y="9" width="5" height="5" rx="1.2"/>'),
    info: S('<circle cx="8" cy="8" r="6.3"/><path d="M8 7.2v4"/><circle cx="8" cy="5" r=".5" fill="currentColor"/>'),
    globe: S('<circle cx="8" cy="8" r="6.3"/><path d="M1.7 8h12.6M8 1.7c2 2 2 10.6 0 12.6M8 1.7c-2 2-2 10.6 0 12.6"/>'),
    music: S('<path d="M6 12V3.6l7-1.4V10"/><circle cx="4.4" cy="12.2" r="1.8"/><circle cx="11.4" cy="10.4" r="1.8"/>'),
    pic: S('<rect x="1.5" y="2.5" width="13" height="11" rx="1.5"/><path d="M2 12l4-4 3 3 2-2 3 3"/><circle cx="11" cy="6" r="1.2"/>'),
    video: S('<rect x="1.5" y="3.5" width="9.5" height="9" rx="1.5"/><path d="M11 7l3.5-2v6L11 9z"/>'),
    down: S('<path d="M8 2v8M4.5 6.8L8 10.3l3.5-3.5M2.5 13.5h11"/>'),
    net: S('<circle cx="8" cy="8" r="6.3"/><path d="M1.7 8h12.6"/>'),
    edit: S('<path d="M11 2.5l2.5 2.5L6 12.5 3 13l.5-3z"/>'),
    refresh: S('<path d="M13.2 2.8v3.4H9.8"/><path d="M13 6.1A5.5 5.5 0 1 0 13.5 9"/>'),
    sliders: S('<path d="M2.5 4.5h7M12.5 4.5h1M2.5 11.5h1M6.5 11.5h7"/><circle cx="11" cy="4.5" r="1.5"/><circle cx="5" cy="11.5" r="1.5"/>'),
    accessibility: S('<circle cx="8" cy="2.8" r="1.2"/><path d="M3 5.5l5 1 5-1M8 6.5v3.5l-2.5 4.5M8 10l2.5 4.5"/>'),
    mic: S('<rect x="5.8" y="1.5" width="4.4" height="8" rx="2.2"/><path d="M3.5 7.5a4.5 4.5 0 0 0 9 0M8 12v2.5"/>'),
    speed: S('<path d="M2.5 11a5.5 5.5 0 1 1 11 0"/><path d="M8 11l3-3.5"/>'),
  };

  /* ---------------------------------------------------------------- per-era app names (our own words) */
  const NAMES = {
    l2008: { notepad: 'Text Editor', files: 'File Browser', browser: 'Web Browser', settings: 'Control Center', store: 'Add/Remove Software', terminal: 'Terminal', paint: 'Image Editor', clock: 'Clocks', music: 'Music Player', photos: 'Image Viewer', trash: 'Trash', computer: 'Computer', about: 'About ErrorOS', mines: 'Mines' },
    l2026g: { notepad: 'Text Editor', files: 'Files', browser: 'Web', settings: 'Settings', store: 'Software', terminal: 'Terminal', paint: 'Drawing', clock: 'Clocks', trash: 'Trash', computer: 'Computer', about: 'About', calc: 'Calculator', music: 'Music' },
    l2026k: { notepad: 'Text Editor', files: 'File Manager', browser: 'Web Browser', settings: 'System Settings', store: 'App Center', terminal: 'Terminal', paint: 'Paint', clock: 'Clock', trash: 'Trash', computer: 'Computer', about: 'About This System', music: 'Music Player' },
  };
  const eraNow = () => { const m = /\bera-(l20\d\d[a-z]?)\b/.exec(body.className); return m ? m[1] : null; };
  Object.keys(APPS).forEach(id => {
    if (!IDS.some(e => NAMES[e][id])) return;
    const d = Object.getOwnPropertyDescriptor(APPS[id], 'name'); if (!d || d.configurable === false) return;
    let base = d.get ? null : d.value;
    Object.defineProperty(APPS[id], 'name', {
      configurable: true, enumerable: true,
      get() { const e = eraNow(), n = e && NAMES[e][id]; return n || (d.get ? d.get.call(this) : base); },
      set(v) { if (d.set) d.set.call(this, v); else base = v; },
    });
  });

  /* ---------------------------------------------------------------- picker: the "Linux" row */
  (function picker() {
    const g = $('#linux-grid'), src = $('#era-grid'); if (!g || !src) return;
    const want = A.ERAS.filter(e => e.linux).map(e => `${e.name} · ${e.year}`);
    $$('.era-card', src).forEach(c => { const s = $('strong', c); if (s && want.includes(s.textContent)) { c.classList.add('lx-card'); g.append(c); } });
  })();

  /* ---------------------------------------------------------------- workspaces (shared with desk-wow's virtual desktops) */
  const WS = {
    vd: () => (window.ErrorOSWow && window.ErrorOSWow.desks) || null,
    // set the workspace list for this era once desk-wow knows the era (it resets on era change)
    init(id, names) { const vd = WS.vd(); if (!vd) return; vd.era = id; vd.desks = names.slice(); vd.cur = 0; },
    count: () => { const vd = WS.vd(); return vd ? vd.desks.length : 1; },
    cur: () => { const vd = WS.vd(); return vd ? vd.cur : 0; },
    of: w => +(w.el.dataset.desk || 0),
    wins: i => [...D().wins.values()].filter(w => WS.of(w) === i),
    go(i, dir) {
      const vd = WS.vd(); if (!vd || i < 0 || i >= vd.desks.length || i === vd.cur) return false;
      const from = vd.cur, fx = part('wsFx');
      if (fx && !calm()) fx(from, i, () => window.ErrorOSWow.switchDesk(i, dir || (i > from ? 1 : -1)));
      else window.ErrorOSWow.switchDesk(i, dir || (i > from ? 1 : -1));
      document.dispatchEvent(new CustomEvent('erroros:workspace', { detail: { from, to: i } }));
      return true;
    },
    move(w, i) { const vd = WS.vd(); if (!vd) return; while (i >= vd.desks.length) vd.desks.push('Workspace ' + (vd.desks.length + 1)); w.el.dataset.desk = i; window.ErrorOSWow.switchDesk(vd.cur, 1); applyWs(); },
  };
  // desk-wow hides windows of other desktops with .wow-off; mirror that for windows moved here
  function applyWs() {
    const c = WS.cur();
    D().wins.forEach(w => { const off = WS.of(w) !== c; w.el.classList.toggle('wow-off', off); w.btn.classList.toggle('wow-off', off); });
    document.dispatchEvent(new CustomEvent('erroros:workspace', { detail: { from: c, to: c } }));
  }

  /* ---------------------------------------------------------------- flyouts toggled from our own panel buttons */
  // app.js closes flyouts on any pointerdown outside its own buttons, so remember whether it was open
  const wasOpen = new WeakMap();
  addEventListener('pointerdown', e => { const b = e.target.closest && e.target.closest('[data-lx-fly]'); if (b) wasOpen.set(b, !$(b.dataset.lxFly).hidden); }, true);
  function fly(sel, btn) {
    if (btn && wasOpen.get(btn)) { wasOpen.delete(btn); D().closeFlyouts(); btn.classList.remove('on-open'); return false; }
    closeOwn();
    const on = D().toggleFly(sel, btn);
    $$('[data-lx-fly]').forEach(b => b.classList.toggle('on-open', on && b === btn));
    if (on) sfx('tap');
    return on;
  }
  // our own popups (launchers, menus): one at a time, closed by a press outside or Escape
  let own = null;
  function openOwn(el, host, onClose) {
    closeOwn(); D().closeFlyouts(); A.Menu.closeAll();
    own = { el, host, onClose };
    if (host) host.classList.add('on-open');
    return el;
  }
  function closeOwn(except) {
    if (!own || own.el === except) return;
    const o = own; own = null;
    if (o.host) o.host.classList.remove('on-open');
    if (o.onClose) o.onClose(); else o.el.hidden = true;
  }
  // remove (or hide) one of our popups after a short reverse pop: scale .96 + fade, skipped when calm
  function soft(el, done) {
    if (calm() || !el.animate || !el.isConnected || !el.getClientRects().length) return done();
    if (el._soft) return; el._soft = true;
    el.style.pointerEvents = 'none';
    const a = el.animate([{ opacity: 1, scale: 1 }, { opacity: 0, scale: .96 }], { duration: 180, easing: 'cubic-bezier(.4, 0, 1, 1)', fill: 'forwards' });
    let fin = false; const end = () => { if (fin) return; fin = true; el._soft = false; el.style.pointerEvents = ''; done(); a.cancel(); };
    a.onfinish = end; setTimeout(end, 400);
  }
  addEventListener('pointerdown', e => {
    if (!own) return;
    if (own.el.contains(e.target) || (own.host && own.host.contains(e.target)) || (e.target.closest && e.target.closest('.menu-list'))) return;
    closeOwn();
  }, true);

  /* ---------------------------------------------------------------- Desk.menu → the era's launcher */
  const menu0 = A.Desk.menu;
  A.Desk.menu = function (show) { const l = part('launcher'); return l ? l(show) : menu0.call(this, show); };
  addEventListener('click', e => {
    if (!cur() || !e.target.closest || !e.target.closest('#start-btn')) return;
    const l = part('launcher'); if (!l) return;
    e.stopImmediatePropagation(); e.preventDefault(); l();
  }, true);

  /* ---------------------------------------------------------------- right-click on the desktop */
  addEventListener('contextmenu', e => {
    const id = cur(); if (!id) return;
    const t = e.target;
    if (t.closest('.window, .taskbar, .start-menu, .flyout, .menubar, input, textarea, .lx-own, .menu-list')) return;
    if (!t.closest('#desktop')) return;
    const items = part('deskMenu'); if (!items) return;
    e.preventDefault(); e.stopPropagation(); D().closeFlyouts(); closeOwn();
    A.Menu.open(items(), e.clientX, e.clientY, { cls: 'ctx lx-menu' });
  }, true);

  /* ---------------------------------------------------------------- keyboard (runs before desk-wow) */
  let metaAlone = false;
  addEventListener('keydown', e => {
    const id = cur(); if (!id) return;
    if ($('.lx-lock')) { if (e.key === 'Meta' || e.key === 'OS') e.stopImmediatePropagation(); return; }
    const k = e.key, ek = ERA[id] || {};
    if (k === 'Meta' || k === 'OS') { metaAlone = !e.repeat; e.stopImmediatePropagation(); return; }
    if (e.metaKey || e.altKey || e.ctrlKey) metaAlone = false;
    const stop = () => { e.preventDefault(); e.stopImmediatePropagation(); };
    if (ek.key && ek.key(e) === true) return stop();
    if (e.ctrlKey && e.altKey && (k === 'ArrowLeft' || k === 'ArrowRight' || k === 'ArrowUp' || k === 'ArrowDown') && !typing(e.target)) {
      const n = WS.count(), c = WS.cur(), d = (k === 'ArrowLeft' || k === 'ArrowUp') ? -1 : 1;
      if (e.shiftKey) { const w = topWin(); if (w && c + d >= 0 && c + d < n) { w.el.dataset.desk = c + d; WS.go(c + d, d); applyWs(); } }
      else if (id === 'l2008') WS.go((c + d + n) % n, d); else WS.go(c + d, d);
      return stop();
    }
    if (e.metaKey && (k === 'PageUp' || k === 'PageDown')) { WS.go(WS.cur() + (k === 'PageUp' ? -1 : 1)); return stop(); }
    if (e.metaKey && (k === 'l' || k === 'L') && id !== 'l2008') { lock(); return stop(); }
    if (e.altKey && (k === 'F2' || (k === ' ' && id === 'l2026k'))) { const r = ek.runner; if (r) { r(); return stop(); } }
    if (e.altKey && k === 'F4') { const w = topWin(); if (w) { $('.wbtn.close', w.el).click(); return stop(); } }
    if (k === 'Escape' && own) { closeOwn(); return stop(); }
  }, true);
  addEventListener('keyup', e => {
    const id = cur(); if (!id) return;
    if ((e.key === 'Meta' || e.key === 'OS')) {
      e.stopImmediatePropagation();
      if (metaAlone && !$('.lx-lock')) { const f = (ERA[id] || {}).super; if (f) f(); else A.Desk.menu(); }
      metaAlone = false;
    }
  }, true);
  addEventListener('blur', () => { metaAlone = false; });
  const topWin = () => [...D().wins.values()].filter(w => !w.min && WS.of(w) === WS.cur()).sort((a, b) => b.el.style.zIndex - a.el.style.zIndex)[0];

  /* ---------------------------------------------------------------- window spread (overview / present windows) */
  function winRect(el) {
    if (el.classList.contains('maximized')) { const L = $('#windows').getBoundingClientRect(); return { left: L.left, top: L.top, width: L.width, height: L.height }; }
    const t = el.style.transform; el.style.transform = 'none'; const r = el.getBoundingClientRect(); el.style.transform = t; return r;
  }
  // fit windows into an area keeping their rough positions, scale <= max
  function spread(list, area, max = .85, gap = 28) {
    const n = list.length; if (!n) return [];
    const info = list.map(w => { const r = winRect(w.el); return { w, r, cx: r.left + r.width / 2, cy: r.top + r.height / 2 }; });
    info.sort((a, b) => (a.cy - b.cy) || (a.cx - b.cx));
    let best = null;
    for (let rows = 1; rows <= n; rows++) {
      const cols = Math.ceil(n / rows), cw = area.w / cols, ch = area.h / rows;
      const sc = info.map(o => Math.min(max, (cw - gap) / o.r.width, (ch - gap - 22) / o.r.height));
      const tot = sc.reduce((s, k, i) => s + k * k * info[i].r.width * info[i].r.height, 0);
      if (!best || tot > best.tot) best = { rows, cols, cw, ch, sc, tot };
    }
    const out = [];
    for (let r = 0; r < best.rows; r++) {
      const row = info.slice(r * best.cols, (r + 1) * best.cols).sort((a, b) => a.cx - b.cx);
      const off = (best.cols - row.length) * best.cw / 2;
      row.forEach((o, c) => {
        const k = best.sc[info.indexOf(o)];
        const cx = area.x + off + best.cw * (c + .5), cy = area.y + best.ch * (r + .5) - 8;
        out.push({ w: o.w, r: o.r, k, x: cx - o.r.width * k / 2, y: cy - o.r.height * k / 2 });
      });
    }
    return out;
  }
  const SPRING = 'cubic-bezier(.2,.9,.25,1)';
  function place(items, ms = 380) {
    items.forEach(it => {
      const s = it.w.el.style;
      s.transformOrigin = '0 0';
      s.transition = calm() ? 'none' : `transform ${ms}ms ${SPRING}`;
      s.transform = `translate(${(it.x - it.r.left).toFixed(1)}px,${(it.y - it.r.top).toFixed(1)}px) scale(${it.k.toFixed(4)})`;
    });
  }
  function unplace(list, ms = 340) {
    list.forEach(w => { const s = w.el.style; s.transition = calm() || !s.transform ? 'none' : `transform ${ms}ms ${SPRING}`; s.transform = ''; });
    setTimeout(() => list.forEach(w => { if (!w.el.style.transform) { w.el.style.transition = ''; w.el.style.transformOrigin = ''; } }), ms + 40);
  }
  // a cheap live copy of a window for workspace thumbnails and the cube
  function copyWin(w, scale) {
    const c = w.el.cloneNode(true);
    c.removeAttribute('id'); $$('[id]', c).forEach(n => n.removeAttribute('id'));
    $$('iframe, video, audio', c).forEach(n => { const f = document.createElement('div'); f.style.cssText = 'width:100%;height:100%;background:#fff'; n.replaceWith(f); });
    const sc = $$('canvas', w.el); $$('canvas', c).forEach((n, j) => { try { n.getContext('2d').drawImage(sc[j], 0, 0); } catch { /* empty */ } });
    const ta = $$('textarea', w.el); $$('textarea', c).forEach((n, j) => { n.value = ta[j] ? ta[j].value : ''; });
    c.classList.remove('minimizing', 'restoring', 'closing', 'geo', 'dragging', 'wow-off', 'lx-wob');
    c.inert = true; c.setAttribute('aria-hidden', 'true'); c.hidden = false;
    const r = winRect(w.el), L = $('#windows').getBoundingClientRect();
    c.style.cssText += `;position:absolute;margin:0;animation:none;transition:none;transform:none;left:${(r.left - L.left) * scale}px;top:${(r.top - L.top) * scale}px;width:${r.width}px;height:${r.height}px;transform:scale(${scale});transform-origin:0 0;`;
    return c;
  }

  /* ---------------------------------------------------------------- wobbly windows (transform only) */
  const wob = { on: id => !!store.get('lx.wobbly.' + id, false), map: new Map() };
  function wobbleStart(el, e) {
    const r = el.getBoundingClientRect();
    const st = { el, ox: e.clientX - r.left, oy: e.clientY - r.top, w: r.width, h: r.height, lx: el.offsetLeft, ly: el.offsetTop, vx: 0, vy: 0, sx: 0, sy: 0, ax: 0, ay: 0, drag: true, raf: 0, t: performance.now() };
    el.style.transformOrigin = `${st.ox}px ${st.oy}px`;
    el.classList.add('lx-wob');
    wob.map.set(el, st);
    const tick = now => {
      const dt = Math.min(40, now - st.t) / 16.7; st.t = now;
      const x = el.offsetLeft, y = el.offsetTop;
      if (st.drag) { st.vx = st.vx * .6 + (x - st.lx) * .4; st.vy = st.vy * .6 + (y - st.ly) * .4; }
      else { st.vx *= .5; st.vy *= .5; }
      st.lx = x; st.ly = y;
      // springs: the far edges lag behind the pointer
      const tx = Math.max(-14, Math.min(14, -st.vx * 1.1)), ty = Math.max(-10, Math.min(10, -st.vy * .9));
      st.ax += ((tx - st.sx) * .22 - st.ax * .3) * dt; st.sx += st.ax * dt;
      st.ay += ((ty - st.sy) * .22 - st.ay * .3) * dt; st.sy += st.ay * dt;
      const fx = (st.ox / st.w - .5), fy = (st.oy / st.h - .5);
      const skX = st.sx * .9 * (fy < 0 ? 1 : -1), skY = st.sy * .5 * (fx < 0 ? 1 : -1);
      const scX = 1 + Math.abs(st.sx) * .004, scY = 1 + Math.abs(st.sy) * .005;
      el.style.transform = `skew(${skX.toFixed(2)}deg,${skY.toFixed(2)}deg) scale(${scX.toFixed(4)},${scY.toFixed(4)})`;
      const still = !st.drag && Math.abs(st.sx) < .05 && Math.abs(st.sy) < .05 && Math.abs(st.ax) < .02 && Math.abs(st.ay) < .02;
      if (still) { el.style.transform = ''; el.style.transformOrigin = ''; el.classList.remove('lx-wob'); wob.map.delete(el); return; }
      st.raf = requestAnimationFrame(tick);
    };
    st.raf = requestAnimationFrame(tick);
  }
  addEventListener('pointerdown', e => {
    const id = cur(); if (!id || !wob.on(id) || calm() || e.button > 0 || innerWidth <= 700) return;
    const bar = e.target.closest && e.target.closest('#windows > .window .titlebar'); if (!bar || e.target.closest('.wbtn')) return;
    const el = bar.closest('.window'); if (el.classList.contains('maximized')) return;
    const old = wob.map.get(el); if (old) { cancelAnimationFrame(old.raf); wob.map.delete(el); }
    wobbleStart(el, e);
  }, true);
  addEventListener('pointerup', () => wob.map.forEach(st => { st.drag = false; }), true);
  addEventListener('pointercancel', () => wob.map.forEach(st => { st.drag = false; }), true);

  /* ---------------------------------------------------------------- lock screen (l2026g, l2026k) */
  function lock() {
    const id = cur(); if (!id || $('.lx-lock')) return;
    D().closeFlyouts(); closeOwn(); A.Menu.closeAll();
    const L = h('section', { class: 'lx-lock lx-lock-' + id, role: 'dialog', 'aria-label': 'Locked. Press a key or click to unlock', tabindex: '0' });
    const t = h('div', { class: 'lx-lk-time' }), d = h('div', { class: 'lx-lk-date' });
    const tick = () => { const n = new Date(); t.textContent = n.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' }).replace(/\s?[AP]M$/i, ''); d.textContent = n.toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' }); };
    tick(); const iv = setInterval(() => { if (!L.isConnected) return clearInterval(iv); tick(); }, 5000);
    const pw = h('input', { class: 'lx-lk-pw', type: 'password', placeholder: 'Password', 'aria-label': 'Password (any password works, or just press Enter)', autocomplete: 'current-password' });
    const form = h('form', { class: 'lx-lk-form' }, h('div', { class: 'lx-lk-av', html: G.user }), h('b', { class: 'lx-lk-name' }, store.get('userName', 'User')), h('div', { class: 'lx-lk-row' }, pw, h('button', { class: 'lx-lk-go', type: 'submit', 'aria-label': 'Unlock', html: G.chevR })), h('small', { class: 'lx-lk-hint' }, 'Any password works'));
    const clock = h('div', { class: 'lx-lk-clock' }, t, d);
    const hint = h('div', { class: 'lx-lk-tap' }, innerWidth <= 700 ? 'Swipe up to unlock' : 'Click or press a key to unlock');
    L.append(h('div', { class: 'lx-lk-bg' }), clock, hint, form);
    $('#desktop').after(L);
    sfx('lock');
    const ask = () => { if (L.classList.contains('ask')) return; L.classList.add('ask'); setTimeout(() => pw.focus({ preventScroll: true }), 60); };
    L.addEventListener('pointerup', e => { if (!e.target.closest('form')) ask(); });
    L.addEventListener('keydown', e => { if (e.key === 'Escape') { L.classList.remove('ask'); pw.value = ''; L.focus(); return; } if (!L.classList.contains('ask') && !/^(Tab|Shift|Control|Alt|Meta)$/.test(e.key)) { e.preventDefault(); ask(); } });
    form.addEventListener('submit', e => { e.preventDefault(); sfx('unlock'); L.classList.add('out'); setTimeout(() => L.remove(), calm() ? 0 : 420); });
    requestAnimationFrame(() => L.focus({ preventScroll: true }));
  }

  /* ---------------------------------------------------------------- Files window: our words for the trash and drives */
  const WORDS = [['Recycle Bin', 'Trash'], ['This PC', 'Computer'], ['Local Disk (C:)', 'File System']];
  function fixWords(root) {
    const tw = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    let n; while ((n = tw.nextNode())) WORDS.forEach(([a, b]) => { if (n.nodeValue.includes(a)) n.nodeValue = n.nodeValue.split(a).join(b); });
    $$('[title], [aria-label]', root).forEach(el => WORDS.forEach(([a, b]) => { ['title', 'aria-label'].forEach(k => { const v = el.getAttribute(k); if (v && v.includes(a)) el.setAttribute(k, v.split(a).join(b)); }); }));
  }

  /* ---------------------------------------------------------------- window hook: per-era dressing + the Terminal */
  document.addEventListener('deskera:window', e => {
    const id = cur(); const d = e.detail; if (!id || !d || !d.el) return;
    if (d.app === 'files' || d.app === 'trash' || d.app === 'computer') { fixWords(d.el); new MutationObserver(() => fixWords(d.el)).observe(d.body, { childList: true, subtree: true }); }
    if (d.app === 'terminal') Term(d);
    const f = part('window'); if (f) f(d);
  });

  /* =====================================================================
     VIRTUAL FILE SYSTEM
     ~/Documents mirrors the ErrorOS files (FS); everything you make elsewhere is kept in deskera.lx.vfs
     ===================================================================== */
  const VFS = (() => {
    const home = () => '/home/' + userName();
    const docs = () => home() + '/Documents';
    const own = () => store.get('lx.vfs', { dirs: [], files: {} });
    const saveOwn = v => store.set('lx.vfs', v);
    const now = new Date();
    const osName = () => ({ l2008: 'ErrorOS Open 8.04 "Twin Panels"', l2026g: 'ErrorOS Open 26.04 "Activities"', l2026k: 'ErrorOS Open 26.04 "Floating Panel"' })[eraNow()] || 'ErrorOS Open';
    const kern = () => (eraNow() === 'l2008' ? '2.6.24-19-erroros' : '6.17.4-erroros');
    const STATIC = {
      '/etc/hostname': () => HOST + '\n',
      '/etc/os-release': () => `NAME="ErrorOS Open"\nVERSION="${osName().replace('ErrorOS Open ', '')}"\nID=erroros\nPRETTY_NAME="${osName()}"\nHOME_URL="https://errorcr69.github.io/erroros/"\n`,
      '/etc/hosts': () => `127.0.0.1\tlocalhost\n127.0.1.1\t${HOST}\n`,
      '/etc/shells': () => '/bin/sh\n/bin/bash\n',
      '/etc/motd': () => 'Welcome to ErrorOS Open. Everything here runs in your browser.\n',
      '/proc/version': () => `Linux version ${kern()} (builder@erroros) (gcc 14.2.0) #1 SMP PREEMPT_DYNAMIC\n`,
      '/proc/cpuinfo': () => Array.from({ length: Math.min(4, navigator.hardwareConcurrency || 4) }, (_, i) => `processor\t: ${i}\nvendor_id\t: ErrorOS\nmodel name\t: Virtual CPU @ 2.40GHz\ncpu MHz\t\t: 2400.000\ncache size\t: 512 KB\n`).join('\n'),
      '/proc/meminfo': () => `MemTotal:       ${(navigator.deviceMemory || 8) * 1048576} kB\nMemFree:        ${(navigator.deviceMemory || 8) * 524288} kB\nMemAvailable:   ${(navigator.deviceMemory || 8) * 700000} kB\n`,
      '/proc/uptime': () => `${(performance.now() / 1000).toFixed(2)} ${(performance.now() / 250).toFixed(2)}\n`,
      '~/.bashrc': () => '# ~/.bashrc: run by bash for interactive shells\nexport PS1="\\u@\\h:\\w\\$ "\nalias ll="ls -alF"\nalias la="ls -A"\nalias l="ls -CF"\n',
      '~/.profile': () => '# ~/.profile\nif [ -n "$BASH_VERSION" ]; then\n  . "$HOME/.bashrc"\nfi\n',
      '~/Desktop/Read me.txt': () => 'Hello from your desktop folder.\nTry: ls, cd Documents, neofetch, htop, sudo apt install snake\n',
      '/var/log/syslog': () => [`${now.toDateString()} ${HOST} kernel: [    0.000000] Linux version ${kern()}`, `${now.toDateString()} ${HOST} systemd[1]: Started Session 1 of user ${userName()}.`, `${now.toDateString()} ${HOST} NetworkManager[612]: <info> device (wlan0): state change: activated`].join('\n') + '\n',
    };
    const DIRS = ['/', '/bin', '/boot', '/dev', '/etc', '/home', '~', '~/Desktop', '~/Documents', '~/Downloads', '~/Music', '~/Pictures', '~/Videos', '~/Public', '~/Templates', '/lib', '/media', '/mnt', '/opt', '/proc', '/root', '/run', '/srv', '/sys', '/tmp', '/usr', '/usr/bin', '/usr/lib', '/usr/local', '/usr/share', '/var', '/var/log', '/var/cache'];
    const ex = p => p.replace(/^~/, home());
    const norm = (cwd, p) => {
      if (!p || p === '~') return home();
      p = p.replace(/^~(?=\/|$)/, home());
      const parts = (p.startsWith('/') ? p : cwd + '/' + p).split('/'), out = [];
      parts.forEach(s => { if (!s || s === '.') return; if (s === '..') out.pop(); else out.push(s); });
      return '/' + out.join('/');
    };
    const sysDirs = () => DIRS.map(ex);
    const staticFiles = () => Object.fromEntries(Object.keys(STATIC).map(k => [ex(k), STATIC[k]]));
    const fsName = p => { const d = docs(); if (p.startsWith(d + '/')) { const n = p.slice(d.length + 1); if (!n.includes('/')) return n; } return null; };
    const isDir = p => sysDirs().includes(p) || own().dirs.includes(p);
    const isFile = p => { const n = fsName(p); if (n && FS.all()[n]) return true; return !!staticFiles()[p] || Object.prototype.hasOwnProperty.call(own().files, p) || (p.startsWith('/usr/bin/') && CMDNAMES().includes(p.slice(9))) || (p.startsWith('/bin/') && CMDNAMES().includes(p.slice(5))); };
    const exists = p => isDir(p) || isFile(p);
    function list(p) {
      const out = new Map();
      const add = (full, dir) => { if (!full.startsWith(p === '/' ? '/' : p + '/')) return; const rest = full.slice(p === '/' ? 1 : p.length + 1); if (!rest) return; const name = rest.split('/')[0], deeper = rest.includes('/'); if (!out.has(name) || deeper || dir) out.set(name, out.get(name) || deeper || dir); };
      sysDirs().forEach(d => add(d, true)); own().dirs.forEach(d => add(d, true));
      Object.keys(staticFiles()).forEach(f => add(f, false)); Object.keys(own().files).forEach(f => add(f, false));
      if (p === docs()) Object.keys(FS.all()).forEach(n => { if (!n.includes('/')) out.set(n, false); });
      if (p === '/usr/bin' || p === '/bin') CMDNAMES().forEach(n => out.set(n, false));
      return [...out.entries()].map(([name, dir]) => ({ name, dir })).sort((a, b) => a.name.localeCompare(b.name));
    }
    function read(p) {
      const n = fsName(p); if (n && FS.all()[n]) { const f = FS.all()[n]; return f.type === 'text' ? String(f.data || '') : null; }
      const s = staticFiles()[p]; if (s) return s();
      if (Object.prototype.hasOwnProperty.call(own().files, p)) return own().files[p];
      if (p.startsWith('/usr/bin/') || p.startsWith('/bin/')) return null;
      return undefined;
    }
    function write(p, text, append) {
      const n = fsName(p);
      if (n) { const f = FS.all()[n]; FS.save(n, 'text', (append && f && f.type === 'text' ? f.data : '') + text); return; }
      const v = own(); v.files[p] = (append && v.files[p] != null ? v.files[p] : '') + text; saveOwn(v);
    }
    function mkdir(p) { const v = own(); if (!v.dirs.includes(p)) v.dirs.push(p); saveOwn(v); }
    function rm(p) {
      const n = fsName(p); if (n && FS.all()[n]) { if (window.ErrorOSDevice && ErrorOSDevice.remove) { try { ErrorOSDevice.remove(n); } catch { FS.remove(n); } } else FS.remove(n); return true; }
      const v = own();
      if (Object.prototype.hasOwnProperty.call(v.files, p)) { delete v.files[p]; saveOwn(v); return true; }
      if (v.dirs.includes(p)) { v.dirs = v.dirs.filter(d => d !== p && !d.startsWith(p + '/')); Object.keys(v.files).forEach(f => { if (f.startsWith(p + '/')) delete v.files[f]; }); saveOwn(v); return true; }
      return false;
    }
    const writable = p => !sysDirs().includes(p) && !staticFiles()[p] && (p.startsWith(home() + '/') || p.startsWith('/tmp/'));
    const size = p => { const t = read(p); return t == null ? 4096 : new Blob([t]).size; };
    return { home, docs, norm, isDir, isFile, exists, list, read, write, mkdir, rm, writable, size, fsName, osName, kern };
  })();

  /* =====================================================================
     TERMINAL: a bash-like shell for the Linux eras
     ===================================================================== */
  const PKG = () => (window.ErrorOSStore && window.ErrorOSStore.catalog) || [];
  const findPkg = q => { q = String(q || '').toLowerCase().replace(/_/g, '-'); return PKG().find(a => a.id === q || a.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') === q || a.name.toLowerCase() === q); };
  const pkgName = a => a.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const pkgVer = a => `${1 + (a.id.length % 3)}.${a.id.charCodeAt(0) % 10}.${a.id.charCodeAt(1) % 7}`;
  let CMDLIST = [];
  const CMDNAMES = () => CMDLIST;
  const bootT = Date.now();
  const HISTKEY = 'lx.history';

  // ANSI colour → HTML (16 colours, bold); every era themes the palette with CSS variables
  function ansi(s) {
    let out = '', open = 0;
    String(s).split(/(\x1b\[[0-9;]*m)/).forEach(part => {
      const m = /^\x1b\[([0-9;]*)m$/.exec(part);
      if (!m) { out += esc(part); return; }
      const codes = (m[1] || '0').split(';').map(Number);
      if (codes.includes(0) || !m[1]) { out += '</span>'.repeat(open); open = 0; codes.splice(0, codes.lastIndexOf(0) + 1); if (!codes.length) return; }
      const cls = codes.map(c => c === 1 ? 'b' : c === 2 ? 'dim' : c === 7 ? 'rev' : (c >= 30 && c <= 37) ? 'f' + (c - 30) : (c >= 90 && c <= 97) ? 'f' + (c - 82) : (c >= 40 && c <= 47) ? 'g' + (c - 40) : (c >= 100 && c <= 107) ? 'g' + (c - 92) : '').filter(Boolean);
      if (cls.length) { out += `<span class="${cls.map(c => 'lt-' + c).join(' ')}">`; open++; }
    });
    return out + '</span>'.repeat(open);
  }
  const C = (n, s) => `\x1b[${n}m${s}\x1b[0m`;
  const strip = s => String(s).replace(/\x1b\[[0-9;]*m/g, '');

  /* the ErrorOS mark in ASCII: a rounded screen with a dot and a stand (our own drawing) */
  const LOGO = [
    '    .-------------------------.    ',
    '   /                           \\   ',
    '  |                             |  ',
    '  |                             |  ',
    '  |           .-""-.            |  ',
    '  |          /      \\           |  ',
    '  |          \\      /           |  ',
    '  |           `-..-\'            |  ',
    '  |                             |  ',
    '  |                             |  ',
    '   \\                           /   ',
    '    \'-------------------------\'    ',
    '              |       |            ',
    '         .----\'       \'----.       ',
    '         \'-----------------\'       ',
  ];

  function Term(d) {
    const { body: host, el } = d;
    const id = cur();
    host.replaceChildren();
    host.classList.add('lx-term-host');
    let cwd = VFS.home(), prevDir = cwd;
    const env = { HOME: VFS.home(), USER: userName(), SHELL: '/bin/bash', TERM: 'xterm-256color', LANG: 'en_US.UTF-8', PATH: '/usr/local/bin:/usr/bin:/bin', HOSTNAME: HOST, PWD: cwd };
    const hist = (store.get(HISTKEY, []) || []).slice(-500); let hi = hist.length;
    let busy = null, pass = null, tabs = 0, lastStatus = 0, sudoOk = 0;
    const out = h('div', { class: 'lt-out', role: 'log', 'aria-live': 'polite' });
    const ps = h('span', { class: 'lt-ps' });
    const input = h('input', { class: 'lt-in', 'aria-label': 'Command', autocapitalize: 'off', spellcheck: 'false', autocomplete: 'off', enterkeyhint: 'send' });
    const ghost = h('span', { class: 'lt-caret', 'aria-hidden': 'true' });
    const line = h('div', { class: 'lt-line' }, ps, h('span', { class: 'lt-edit' }, input, ghost));
    const term = h('div', { class: 'lt-term lt-' + id, tabindex: '-1' }, out, line);
    const short = p => (p === VFS.home() ? '~' : p.startsWith(VFS.home() + '/') ? '~' + p.slice(VFS.home().length) : p);
    const prompt = () => C('1;32', `${userName()}@${HOST}`) + ':' + C('1;34', short(cwd)) + '$ ';
    const setPS = () => { ps.innerHTML = ansi(prompt()); env.PWD = cwd; const t = `${userName()}@${HOST}: ${short(cwd)}`; const tt = $('.title', el); if (tt) tt.textContent = t; const tb = [...D().wins.values()].find(w => w.el === el); if (tb && tb.btn.lastChild) tb.btn.lastChild.textContent = t; };
    const scroll = () => { term.scrollTop = term.scrollHeight; };
    const print = (s, raw) => { if (s == null) return; const div = h('div', { class: 'lt-l' }); div.innerHTML = raw ? s : ansi(s); out.append(div); while (out.childElementCount > 1500) out.firstChild.remove(); scroll(); return div; };
    const echoLine = l => print(ansi(prompt()) + esc(l), true);
    term.addEventListener('pointerup', () => { if (!getSelection().toString()) input.focus({ preventScroll: true }); });
    // the block caret follows the text (a real terminal draws one)
    const caret = () => { const v = pass ? '' : input.value.slice(0, input.selectionStart || 0); ghost.style.setProperty('--x', v.length); };
    input.addEventListener('input', caret); input.addEventListener('keyup', caret); input.addEventListener('click', caret);

    /* ---------- the shell ---------- */
    const P = (p) => VFS.norm(cwd, p);
    const err = (cmd, msg) => { lastStatus = 1; return `${cmd}: ${msg}`; };
    const fmtSize = (n, hum) => { if (!hum) return String(n); const u = ['', 'K', 'M', 'G']; let i = 0; while (n >= 1024 && i < 3) { n /= 1024; i++; } return (i ? n.toFixed(n < 10 ? 1 : 0) : n) + u[i]; };
    const mdate = () => { const d0 = new Date(); return d0.toLocaleDateString('en-US', { month: 'short' }) + ' ' + String(d0.getDate()).padStart(2) + ' ' + String(d0.getHours()).padStart(2, '0') + ':' + String(d0.getMinutes()).padStart(2, '0'); };
    const flagsOf = args => { const f = new Set(), rest = []; args.forEach(a => { if (/^-[a-zA-Z]+$/.test(a)) [...a.slice(1)].forEach(c => f.add(c)); else if (a.startsWith('--')) f.add(a); else rest.push(a); }); return { f, rest }; };
    const exeCol = (name, dir, tty, p) => !tty ? name : dir ? C('1;34', name) : (p && (p.startsWith('/usr/bin/') || p.startsWith('/bin/'))) ? C('1;32', name) : /\.(png|jpe?g|webp|gif)$/i.test(name) ? C('1;35', name) : /\.(sh)$/i.test(name) ? C('1;32', name) : name;
    const upSecs = () => Math.floor((Date.now() - bootT) / 1000 + 3721);
    const upStr = () => { const s = upSecs(), hh = Math.floor(s / 3600), mm = Math.floor(s / 60) % 60; return hh ? `${hh}:${String(mm).padStart(2, '0')}` : `${mm} min`; };
    const procs = () => {
      const base = [['root', 1, 'systemd'], ['root', 2, 'kthreadd'], ['root', 412, 'systemd-journald'], ['message+', 590, 'dbus-daemon'], ['root', 612, 'NetworkManager'], ['root', 640, 'cron'],
        [userName(), 1180, id === 'l2008' ? 'Xorg' : 'pipewire'], [userName(), 1204, id === 'l2008' ? 'erroros-panel' : 'erroros-shell'], [userName(), 1230, id === 'l2008' ? 'compositor' : 'portal-daemon'], [userName(), 1302, 'bash']];
      const apps = [...D().wins.values()].map((w, i) => [userName(), 2400 + i * 37, w.app === 'terminal' ? 'terminal' : (APPS[w.app] ? APPS[w.app].name.toLowerCase().replace(/[^a-z0-9]+/g, '-') : w.app)]);
      return [...base, ...apps];
    };
    const calcExpr = s => {
      const t = String(s).replace(/\^/g, '**').replace(/×/g, '*').replace(/÷/g, '/').replace(/,/g, '.');
      if (!/^[\d\s+\-*/%().e*]+$/i.test(t) || /[a-df-z]/i.test(t) || !/\d/.test(t)) return null;
      try { const v = Function('"use strict";return (' + t + ')')(); return typeof v === 'number' && isFinite(v) ? +v.toPrecision(12) : null; } catch { return null; }
    };
    const delay = ms => new Promise(r => { const t = setTimeout(r, calm() ? Math.min(ms, 60) : ms); if (busy) busy.timers.push(t); });

    const CMDS = {
      help: () => [C(1, 'ErrorOS bash, version ' + (id === 'l2008' ? '3.2.39' : '5.2.37') + ' (x86_64-erroros-linux-gnu)'),
        'These shell commands are defined internally. Type `help\' to see this list.', '',
        '  ls cd pwd cat echo mkdir touch rm rmdir mv cp head tail wc grep sort',
        '  clear history uname whoami hostname date cal uptime free df ps kill',
        '  neofetch top htop apt (sudo apt install <app>) install open nano',
        '  calc bc which man env export alias exit eras era',
        '', 'Pipes (|), && and ; work. Tab completes commands and paths; ↑ ↓ walk the history.',
        'Try: ' + C('1;33', 'neofetch') + ', ' + C('1;33', 'htop') + ', ' + C('1;33', 'apt search') + ', ' + C('1;33', 'sudo apt install snake')].join('\n'),
      pwd: () => cwd,
      cd: a => { const t = a[0] === '-' ? prevDir : P(a[0] || '~'); if (!VFS.isDir(t)) return VFS.isFile(t) ? err('bash: cd', `${a[0]}: Not a directory`) : err('bash: cd', `${a[0]}: No such file or directory`); prevDir = cwd; cwd = t; setPS(); return a[0] === '-' ? cwd : null; },
      ls: (a, io) => {
        const { f, rest } = flagsOf(a); const all = f.has('a') || f.has('A'), long = f.has('l'), hum = f.has('h'), one = f.has('1') || !io.tty;
        const targets = rest.length ? rest : ['.'];
        const blocks = targets.map(t => {
          const p = P(t);
          if (VFS.isFile(p)) return long ? `-rw-r--r-- 1 ${userName()} ${userName()} ${String(fmtSize(VFS.size(p), hum)).padStart(5)} ${mdate()} ${t}` : t;
          if (!VFS.isDir(p)) return err('ls', `cannot access '${t}': No such file or directory`);
          let items = VFS.list(p);
          if (all) items = [{ name: '.', dir: true }, { name: '..', dir: true }, ...(p === VFS.home() ? [{ name: '.bashrc' }, { name: '.profile' }, { name: '.cache', dir: true }, { name: '.config', dir: true }, { name: '.local', dir: true }] : []), ...items];
          items = items.filter(x => all || !x.name.startsWith('.'));
          if (!items.length) return '';
          const head = targets.length > 1 ? t + ':\n' : '';
          if (long) {
            const sys = !p.startsWith(VFS.home()) && !p.startsWith('/tmp');
            return head + `total ${items.length * 4}\n` + items.map(x => {
              const full = VFS.norm(p, x.name), exe = p === '/usr/bin' || p === '/bin';
              const perm = x.dir ? 'drwxr-xr-x' : exe ? '-rwxr-xr-x' : '-rw-r--r--', owner = sys ? 'root' : userName();
              return `${perm} ${x.dir ? 2 : 1} ${owner.padEnd(6)} ${owner.padEnd(6)} ${String(fmtSize(x.dir ? 4096 : VFS.size(full), hum)).padStart(5)} ${mdate()} ${exeCol(x.name, x.dir, io.tty, full)}`;
            }).join('\n');
          }
          if (one) return head + items.map(x => exeCol(x.name, x.dir, io.tty, VFS.norm(p, x.name))).join('\n');
          const wcol = Math.max(...items.map(x => x.name.length)) + 2, cols = Math.max(1, Math.floor(io.cols / wcol)), rows = Math.ceil(items.length / cols);
          const lines = [];
          for (let r = 0; r < rows; r++) { let s = ''; for (let c = 0; c < cols; c++) { const x = items[c * rows + r]; if (x) s += exeCol(x.name, x.dir, io.tty, VFS.norm(p, x.name)) + ' '.repeat(Math.max(1, wcol - x.name.length)); } lines.push(s.trimEnd()); }
          return head + lines.join('\n');
        });
        return blocks.filter(b => b !== '').join('\n\n');
      },
      ll: (a, io) => CMDS.ls(['-alF', ...a], io), la: (a, io) => CMDS.ls(['-A', ...a], io), dir: (a, io) => CMDS.ls(a, io),
      cat: (a, io) => {
        if (!a.length) return io.stdin || '';
        return a.map(t => { const p = P(t); if (VFS.isDir(p)) return err('cat', `${t}: Is a directory`); const r = VFS.read(p); if (r === undefined) return err('cat', `${t}: No such file or directory`); if (r === null) return C('2', `(binary file: open ${t} in its app)`); return r.replace(/\n$/, ''); }).join('\n');
      },
      echo: a => { let n = false; if (a[0] === '-n') { n = true; a = a.slice(1); } if (a[0] === '-e') a = a.slice(1); const s = a.join(' ').replace(/\\n/g, '\n').replace(/\\t/g, '\t'); return n ? { text: s, noNl: true } : s; },
      printf: a => (a[0] || '').replace(/\\n/g, '\n').replace(/%s/g, () => a.splice(1, 1)[0] || ''),
      mkdir: a => { const { f, rest } = flagsOf(a); if (!rest.length) return err('mkdir', 'missing operand'); const o = []; rest.forEach(t => { const p = P(t); if (VFS.exists(p)) { if (!f.has('p')) o.push(err('mkdir', `cannot create directory '${t}': File exists`)); return; } if (!VFS.writable(p)) { o.push(err('mkdir', `cannot create directory '${t}': Permission denied`)); return; } const par = p.slice(0, p.lastIndexOf('/')) || '/'; if (!VFS.isDir(par)) { if (!f.has('p')) { o.push(err('mkdir', `cannot create directory '${t}': No such file or directory`)); return; } let acc = ''; par.split('/').filter(Boolean).forEach(s => { acc += '/' + s; if (!VFS.isDir(acc)) VFS.mkdir(acc); }); } VFS.mkdir(p); }); return o.join('\n') || null; },
      rmdir: a => a.map(t => { const p = P(t); if (!VFS.isDir(p)) return err('rmdir', `failed to remove '${t}': No such file or directory`); if (VFS.list(p).length) return err('rmdir', `failed to remove '${t}': Directory not empty`); if (!VFS.writable(p) || !VFS.rm(p)) return err('rmdir', `failed to remove '${t}': Permission denied`); return ''; }).filter(Boolean).join('\n') || null,
      touch: a => { if (!a.length) return err('touch', 'missing file operand'); return a.map(t => { const p = P(t); if (VFS.exists(p)) return ''; const par = p.slice(0, p.lastIndexOf('/')) || '/'; if (!VFS.isDir(par)) return err('touch', `cannot touch '${t}': No such file or directory`); if (!VFS.writable(p)) return err('touch', `cannot touch '${t}': Permission denied`); VFS.write(p, ''); return ''; }).filter(Boolean).join('\n') || null; },
      rm: a => {
        const { f, rest } = flagsOf(a); if (!rest.length) return err('rm', 'missing operand');
        return rest.map(t => { const p = P(t); if (!VFS.exists(p)) return f.has('f') ? '' : err('rm', `cannot remove '${t}': No such file or directory`); if (VFS.isDir(p) && !f.has('r') && !f.has('R')) return err('rm', `cannot remove '${t}': Is a directory`); if (p === '/' || !VFS.writable(p)) return err('rm', `cannot remove '${t}': Permission denied`); VFS.rm(p); sfx('trash'); return ''; }).filter(Boolean).join('\n') || null;
      },
      cp: a => { const { rest } = flagsOf(a); if (rest.length < 2) return err('cp', 'missing destination file operand'); const [s, t] = rest, sp = P(s); let tp = P(t); const r = VFS.read(sp); if (r == null) return err('cp', `cannot stat '${s}': No such file or directory`); if (VFS.isDir(tp)) tp = tp + '/' + sp.split('/').pop(); if (!VFS.writable(tp)) return err('cp', `cannot create regular file '${t}': Permission denied`); VFS.write(tp, r); return null; },
      mv: a => { const r = CMDS.cp(a); if (r) return r.replace(/^cp/, 'mv'); const { rest } = flagsOf(a); VFS.rm(P(rest[0])); return null; },
      head: (a, io) => { const { rest } = flagsOf(a.filter(x => !/^-\d+$/.test(x) && x !== '-n')); const n = +((a.find(x => /^-\d+$/.test(x)) || '').slice(1) || (a.includes('-n') ? a[a.indexOf('-n') + 1] : 10)); const t = rest.filter(x => !/^\d+$/.test(x)).length ? CMDS.cat(rest.filter(x => !/^\d+$/.test(x)), io) : io.stdin || ''; return t.split('\n').slice(0, n).join('\n'); },
      tail: (a, io) => { const { rest } = flagsOf(a.filter(x => !/^-\d+$/.test(x) && x !== '-n')); const n = +((a.find(x => /^-\d+$/.test(x)) || '').slice(1) || (a.includes('-n') ? a[a.indexOf('-n') + 1] : 10)); const t = rest.filter(x => !/^\d+$/.test(x)).length ? CMDS.cat(rest.filter(x => !/^\d+$/.test(x)), io) : io.stdin || ''; return t.split('\n').slice(-n).join('\n'); },
      wc: (a, io) => { const { f, rest } = flagsOf(a); const t = rest.length ? CMDS.cat(rest, io) : io.stdin || ''; const L = t ? t.split('\n').length : 0, W = t.split(/\s+/).filter(Boolean).length, B = new Blob([t]).size; if (f.has('l')) return String(L); if (f.has('w')) return String(W); if (f.has('c')) return String(B); return `${String(L).padStart(7)} ${String(W).padStart(7)} ${String(B).padStart(7)}${rest[0] ? ' ' + rest[0] : ''}`; },
      grep: (a, io) => {
        const { f, rest } = flagsOf(a); const pat = rest.shift(); if (pat == null) return err('grep', 'usage: grep [-i] PATTERN [FILE]');
        const t = rest.length ? CMDS.cat(rest, { ...io, tty: false }) : io.stdin || '';
        let re; try { re = new RegExp(pat, f.has('i') ? 'gi' : 'g'); } catch { re = new RegExp(pat.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), f.has('i') ? 'gi' : 'g'); }
        const lines = strip(t).split('\n').filter(l => { re.lastIndex = 0; const m = re.test(l); return f.has('v') ? !m : m; });
        if (!lines.length) { lastStatus = 1; return null; }
        if (f.has('c')) return String(lines.length);
        return lines.map(l => io.tty && !f.has('v') ? l.replace(re, m => C('1;31', m)) : l).join('\n');
      },
      sort: (a, io) => { const { f, rest } = flagsOf(a); let l = (rest.length ? CMDS.cat(rest, io) : io.stdin || '').split('\n'); l.sort(f.has('n') ? (x, y) => parseFloat(x) - parseFloat(y) : undefined); if (f.has('r')) l.reverse(); return l.join('\n'); },
      uniq: (a, io) => (io.stdin || '').split('\n').filter((l, i, arr) => l !== arr[i - 1]).join('\n'),
      less: (a, io) => CMDS.cat(a, io), more: (a, io) => CMDS.cat(a, io),
      clear: () => { out.replaceChildren(); return null; }, reset: () => CMDS.clear(),
      history: a => { if (a[0] === '-c') { hist.length = 0; store.set(HISTKEY, []); return null; } return hist.map((l, i) => `${String(i + 1).padStart(5)}  ${l}`).join('\n'); },
      whoami: () => userName(), hostname: () => HOST, id: () => `uid=1000(${userName()}) gid=1000(${userName()}) groups=1000(${userName()}),4(adm),24(cdrom),27(sudo),46(plugdev)`,
      uname: a => { const { f } = flagsOf(a); const k = VFS.kern(); if (f.has('a')) return `Linux ${HOST} ${k} #1 SMP PREEMPT_DYNAMIC ${new Date().toUTCString().slice(0, 16)} x86_64 GNU/Linux`; const o = []; if (f.has('s') || !f.size) o.push('Linux'); if (f.has('n')) o.push(HOST); if (f.has('r')) o.push(k); if (f.has('m') || f.has('p')) o.push('x86_64'); if (f.has('o')) o.push('GNU/Linux'); return o.join(' '); },
      date: () => new Date().toString().replace(/ GMT.*$/, ' ' + (Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC')),
      cal: () => { const d0 = new Date(), y = d0.getFullYear(), m = d0.getMonth(); const t = d0.toLocaleDateString('en-US', { month: 'long', year: 'numeric' }); const lines = [' '.repeat(Math.max(0, Math.floor((20 - t.length) / 2))) + t, 'Su Mo Tu We Th Fr Sa']; let row = '   '.repeat(new Date(y, m, 1).getDay()); const last = new Date(y, m + 1, 0).getDate(); for (let i = 1; i <= last; i++) { const s = String(i).padStart(2); row += (i === d0.getDate() ? C(7, s) : s) + ' '; if ((new Date(y, m, i).getDay()) === 6) { lines.push(row.trimEnd()); row = ''; } } if (row) lines.push(row.trimEnd()); return lines.join('\n'); },
      uptime: () => ` ${new Date().toTimeString().slice(0, 8)} up ${upStr()},  1 user,  load average: 0.${(Math.random() * 40 + 10) | 0}, 0.${(Math.random() * 30 + 10) | 0}, 0.${(Math.random() * 20 + 5) | 0}`,
      free: a => { const { f } = flagsOf(a); const tot = (navigator.deviceMemory || 8) * 1048576, used = Math.round(tot * .38), shared = Math.round(tot * .03), buff = Math.round(tot * .22), av = tot - used; const v = n => (f.has('h') ? fmtSize(n * 1024, true) + 'i' : String(n)).padStart(11); return `${' '.repeat(15)}total        used        free      shared  buff/cache   available\nMem:   ${v(tot)} ${v(used)} ${v(tot - used - buff)} ${v(shared)} ${v(buff)} ${v(av)}\nSwap:  ${v(2097148)} ${v(0)} ${v(2097148)}`; },
      df: a => { const { f } = flagsOf(a); const r = (fs, sz, us, mp) => `${fs.padEnd(15)} ${(f.has('h') ? fmtSize(sz * 1024, true) : String(sz)).padStart(6)} ${(f.has('h') ? fmtSize(us * 1024, true) : String(us)).padStart(6)} ${(f.has('h') ? fmtSize((sz - us) * 1024, true) : String(sz - us)).padStart(6)} ${String(Math.round(us / sz * 100)).padStart(3)}% ${mp}`; return `Filesystem      ${f.has('h') ? '  Size   Used  Avail' : '1K-blocks Used Available'} Use% Mounted on\n` + [r('/dev/vda2', 61255492, 18733120, '/'), r('tmpfs', 4062132, 2240, '/dev/shm'), r('/dev/vda1', 523248, 6220, '/boot/efi'), r('tmpfs', 812424, 120, '/run/user/1000')].join('\n'); },
      ps: a => { const lng = a.join('').includes('a') || a.join('').includes('e'); const p = lng ? procs() : procs().filter(x => x[0] === userName()).slice(-3); return lng ? 'USER         PID %CPU %MEM    VSZ   RSS TTY      STAT START   TIME COMMAND\n' + p.map(([u, pid, c]) => `${u.padEnd(10)} ${String(pid).padStart(5)}  ${(Math.random() * 3).toFixed(1)}  ${(Math.random() * 4).toFixed(1)} ${String(100000 + pid * 37).padStart(6)} ${String(9000 + pid * 3).padStart(5)} ?        Ss   09:41   0:0${pid % 9} ${c}`).join('\n') : '    PID TTY          TIME CMD\n' + p.map(([, pid, c]) => `${String(pid).padStart(7)} pts/0    00:00:00 ${c}`).join('\n'); },
      kill: a => { const pid = +a.filter(x => !x.startsWith('-'))[0]; if (!pid) return err('kill', 'usage: kill [-s sigspec | -n signum | -sigspec] pid'); const ws = [...D().wins.values()]; const i = Math.round((pid - 2400) / 37); if (pid >= 2400 && ws[i]) { const w = ws[i]; setTimeout(() => D().wins.has(w.id) && $('.wbtn.close', w.el).click(), 50); return null; } if (procs().some(p => p[1] === pid)) return err('bash: kill', `(${pid}) - Operation not permitted`); return err('bash: kill', `(${pid}) - No such process`); },
      killall: a => { const n = (a[0] || '').toLowerCase(); const ws = [...D().wins.values()].filter(w => w.app === n || (APPS[w.app] && APPS[w.app].name.toLowerCase().replace(/[^a-z0-9]+/g, '-') === n)); if (!ws.length) return err(n || 'killall', 'no process found'); ws.forEach(w => setTimeout(() => D().wins.has(w.id) && $('.wbtn.close', w.el).click(), 50)); return null; },
      which: a => a.map(x => CMDS[x] ? '/usr/bin/' + x : (lastStatus = 1, '')).filter(Boolean).join('\n') || null,
      type: a => a.map(x => CMDS[x] ? `${x} is /usr/bin/${x}` : `bash: type: ${x}: not found`).join('\n'),
      man: a => { const c = a[0]; if (!c) return 'What manual page do you want?\nFor example, try \'man ls\'.'; if (!CMDS[c]) return err('man', `No manual entry for ${c}`); return `${C(1, c.toUpperCase() + '(1)')}                 User Commands                ${C(1, c.toUpperCase() + '(1)')}\n\n${C(1, 'NAME')}\n       ${c} - ${MAN[c] || 'an ErrorOS shell command'}\n\n${C(1, 'SYNOPSIS')}\n       ${C(1, c)} [OPTION]... [ARG]...\n\n${C(1, 'DESCRIPTION')}\n       Type '${c}' and press Enter. Everything runs inside your browser.\n`; },
      env: () => Object.entries(env).map(([k, v]) => `${k}=${v}`).join('\n'), printenv: a => a[0] ? env[a[0]] || null : CMDS.env(),
      export: a => { a.forEach(x => { const m = /^([A-Za-z_][A-Za-z0-9_]*)=(.*)$/.exec(x); if (m) env[m[1]] = m[2]; }); return null; },
      alias: () => 'alias l=\'ls -CF\'\nalias la=\'ls -A\'\nalias ll=\'ls -alF\'',
      true: () => null, false: () => { lastStatus = 1; return null; },
      sleep: async a => { await delay(Math.min(10, +a[0] || 1) * 1000); return null; },
      exit: () => { setTimeout(() => d.el.isConnected && $('.wbtn.close', d.el).click(), 30); return null; }, logout: () => CMDS.exit(),
      open: a => openThing(a[0]), 'xdg-open': a => openThing(a[0]),
      nano: a => editFile(a[0], 'nano'), vim: a => editFile(a[0], 'vim'), vi: a => editFile(a[0], 'vi'), edit: a => editFile(a[0], 'edit'),
      calc: (a, io) => { const e = a.join(' ') || io.stdin || ''; const v = calcExpr(e); return v == null ? err('calc', 'syntax error: try calc 2+2*3') : String(v); },
      bc: (a, io) => CMDS.calc(a, io), expr: (a, io) => CMDS.calc(a, io),
      lsb_release: () => `Distributor ID:\tErrorOS\nDescription:\t${VFS.osName()}\nRelease:\t${eraNow() === 'l2008' ? '8.04' : '26.04'}\nCodename:\t${eraNow() === 'l2008' ? 'twin' : eraNow() === 'l2026g' ? 'calm' : 'gale'}`,
      ip: a => (a[0] === 'a' || a[0] === 'addr') ? '1: lo: <LOOPBACK,UP,LOWER_UP> mtu 65536\n    inet 127.0.0.1/8 scope host lo\n2: wlan0: <BROADCAST,MULTICAST,UP,LOWER_UP> mtu 1500\n    inet 192.168.1.42/24 brd 192.168.1.255 scope global dynamic wlan0' : 'Usage: ip [ OPTIONS ] OBJECT { COMMAND | help }\n       try: ip a',
      ifconfig: () => CMDS.ip(['a']),
      ping: async a => { const host = a.filter(x => !x.startsWith('-'))[0]; if (!host) return err('ping', 'usage error: Destination address required'); print(`PING ${host} (93.184.216.${host.length * 7 % 250}) 56(84) bytes of data.`); for (let i = 1; i <= 4 && busy && !busy.stop; i++) { await delay(700); print(`64 bytes from ${host}: icmp_seq=${i} ttl=56 time=${(18 + Math.random() * 9).toFixed(1)} ms`); } return `\n--- ${host} ping statistics ---\n4 packets transmitted, 4 received, 0% packet loss`; },
      fortune: () => FORTUNES[Math.floor(Math.random() * FORTUNES.length)],
      neofetch: () => fetch(), fastfetch: () => fetch(), screenfetch: () => fetch(),
      top: () => monitor('top'), htop: () => monitor('htop'),
      apt: a => apt(a, false), 'apt-get': a => apt(a, false),
      install: a => (a.length ? apt(['install', ...a], true) : err('install', 'missing package name. Try: install snake')),
      sudo: async a => {
        if (!a.length) return 'usage: sudo command';
        if (Date.now() - sudoOk > 300000) {
          const ok = await askPass(`[sudo] password for ${userName()}: `);
          if (!ok) return null;
          sudoOk = Date.now();
        }
        return run(a.join(' '), true);
      },
      su: () => err('su', 'Authentication failure (use sudo instead)'),
      eras: () => A.ERAS.filter(e => !e.custom).map(e => `${e.id.padEnd(7)} ${e.name} (${e.year})`).join('\n'),
      era: a => { if (!A.ERAS.some(e => e.id === a[0])) return 'Unknown era. Type "eras" to list them.'; setTimeout(() => A.start(a[0]), 300); return 'Switching to ' + A.ERAS.find(e => e.id === a[0]).name + '…'; },
      shutdown: () => { setTimeout(() => { const f = part('power'); if (f) f('shutdown'); }, 400); return 'Shutdown scheduled. Use \'shutdown -c\' to cancel.'; },
      reboot: () => { setTimeout(() => A.start(cur()), 400); return null; },
      systemctl: a => (a[0] === 'status' ? `● ${HOST}\n    State: ${C('1;32', 'running')}\n    Units: 312 loaded\n     Jobs: 0 queued\n   Failed: 0 units\n    Since: ${new Date(bootT).toString().slice(0, 24)}` : a[0] === 'poweroff' ? CMDS.shutdown() : a[0] === 'reboot' ? CMDS.reboot() : a[0] === 'suspend' ? (setTimeout(() => { const f = part('power'); if (f) f('sleep'); }, 300), null) : err('systemctl', 'try: systemctl status')),
      journalctl: () => VFS.read('/var/log/syslog'),
      dmesg: () => `[    0.000000] Linux version ${VFS.kern()}\n[    0.004000] Command line: BOOT_IMAGE=/boot/vmlinuz root=/dev/vda2 ro quiet splash\n[    0.512000] ErrorOS: everything runs in your browser\n[    1.204000] usb 1-1: new high-speed USB device number 2\n[    2.881000] wlan0: associated`,
      curl: a => err('curl', `(6) Could not resolve host: ${(a.filter(x => !x.startsWith('-'))[0] || 'example.com').replace(/^https?:\/\//, '').split('/')[0]} (the terminal stays offline; try 'open browser')`),
      wget: a => CMDS.curl(a).replace(/^curl/, 'wget'),
      python3: () => err('python3', 'command not found. This shell can do maths with calc, e.g. calc 2**10'), python: () => CMDS.python3(),
      yes: async a => { const s = a.join(' ') || 'y'; for (let i = 0; i < 200 && busy && !busy.stop; i++) { print(s); if (i % 20 === 19) await delay(30); } return null; },
      seq: a => { const n = a.map(Number); const [s, e] = n.length > 1 ? n : [1, n[0] || 1]; const o = []; for (let i = s; i <= Math.min(e, s + 999); i++) o.push(i); return o.join('\n'); },
      basename: a => (a[0] || '').split('/').filter(Boolean).pop() || '/', dirname: a => (a[0] || '').replace(/\/[^/]*\/?$/, '') || '.',
      stat: a => { const p = P(a[0] || '.'); if (!VFS.exists(p)) return err('stat', `cannot statx '${a[0]}': No such file or directory`); return `  File: ${a[0] || '.'}\n  Size: ${VFS.isDir(p) ? 4096 : VFS.size(p)}\t\tBlocks: 8          IO Block: 4096   ${VFS.isDir(p) ? 'directory' : 'regular file'}\nAccess: (${VFS.isDir(p) ? '0755/drwxr-xr-x' : '0644/-rw-r--r--'})  Uid: ( 1000/ ${userName()})   Gid: ( 1000/ ${userName()})`; },
      tree: a => { const root = P(a[0] || '.'); if (!VFS.isDir(root)) return err('tree', `${a[0]} [error opening dir]`); let nd = 0, nf = 0; const walk = (p, pre, depth) => VFS.list(p).filter(x => !x.name.startsWith('.')).flatMap((x, i, arr) => { const last = i === arr.length - 1; x.dir ? nd++ : nf++; const ln = pre + (last ? '└── ' : '├── ') + (x.dir ? C('1;34', x.name) : x.name); return x.dir && depth < 3 ? [ln, ...walk(VFS.norm(p, x.name), pre + (last ? '    ' : '│   '), depth + 1)] : [ln]; }); const L2 = walk(root, '', 0); return [C('1;34', a[0] || '.'), ...L2, '', `${nd} directories, ${nf} files`].join('\n'); },
    };
    CMDLIST = Object.keys(CMDS);
    const CMDNAMES = () => Object.keys(CMDS);
    const MAN = { ls: 'list directory contents', cd: 'change the working directory', cat: 'concatenate files and print on the standard output', echo: 'display a line of text', mkdir: 'make directories', rm: 'remove files or directories', touch: 'change file timestamps (or create empty files)', apt: 'command-line interface for the package manager', top: 'display Linux processes', htop: 'interactive process viewer', neofetch: 'show system information with the ErrorOS logo', grep: 'print lines that match patterns', pwd: 'print name of current/working directory', uname: 'print system information', history: 'show the command history', clear: 'clear the terminal screen' };
    const FORTUNES = ['You will find a missing semicolon today.', 'There is no place like ~', 'The best way to predict the future is to compile it.', 'A clean desktop is the sign of an unused workspace.', 'Today is a good day to read the man page.', 'Sudo make me a sandwich.'];

    function openThing(t) {
      if (!t) return err('xdg-open', 'missing argument');
      const k = t.toLowerCase(); const app = Object.keys(APPS).find(x => x === k || APPS[x].name.toLowerCase() === k);
      if (app) { D().open(app); return null; }
      const p = P(t), n = VFS.fsName(p);
      if (n && FS.all()[n]) { if (window.ErrorOSDevice) ErrorOSDevice.openFile(n, D().open); else D().open(FS.all()[n].type === 'image' ? 'paint' : 'notepad', n); return null; }
      if (VFS.isDir(p)) { D().open('files'); return null; }
      if (/^https?:\/\//.test(t)) { D().open('browser'); return null; }
      return err('xdg-open', `file '${t}' does not exist`);
    }
    function editFile(t, ed) {
      if (!t) { D().open('notepad'); return null; }
      const p = P(t); let n = VFS.fsName(p);
      if (!n) {
        if (VFS.isDir(p)) return err(ed, `${t} is a directory`);
        const txt = VFS.read(p);
        if (txt == null && VFS.exists(p)) return err(ed, `${t}: cannot edit a binary file`);
        // the editor saves into Documents: copy the file there and say so
        n = p.split('/').pop(); if (txt != null) FS.save(n, 'text', txt); else FS.save(n, 'text', '');
        print(C('2', `(${ed} here is the Text Editor; it saves to ~/Documents/${n})`));
      } else if (!FS.all()[n]) FS.save(n, 'text', '');
      D().open('notepad', n); return null;
    }

    /* ---------- neofetch ---------- */
    function fetch() {
      const e = eraNow(), u = `${userName()}@${HOST}`;
      const de = { l2008: 'Twin Panels 2.22', l2026g: 'Activities 49', l2026k: 'Floating Panel 6.5' }[e];
      const th = { l2008: (store.get('l08.theme', 'hearth') === 'hearth' ? 'Hearth' : 'Clearwater') + ' [GTK2]', l2026g: (body.classList.contains('lx-dark') ? 'Soft Dark' : 'Soft Light') + ' [GTK4]', l2026k: (body.classList.contains('lx-dark') ? 'Gale Dark' : 'Gale Light') + ' [Qt6]' }[e];
      const wm = { l2008: 'ErrorWM (compositing)', l2026g: 'ErrorWM (Wayland)', l2026k: 'ErrorWin (Wayland)' }[e];
      const pk = 1288 + ((window.ErrorOSStore && ErrorOSStore.installed().length) || 0);
      const mem = (navigator.deviceMemory || 8) * 1024;
      const info = [C('1;' + (e === 'l2008' ? '33' : '36'), userName()) + '@' + C('1;' + (e === 'l2008' ? '33' : '36'), HOST), '-'.repeat(u.length),
        ['OS', VFS.osName() + ' x86_64'], ['Host', 'Browser Virtual Machine'], ['Kernel', VFS.kern()], ['Uptime', upStr().replace(':', ' hours, ') + (upStr().includes(':') ? ' mins' : '')],
        ['Packages', pk + ' (apt)'], ['Shell', 'bash ' + (e === 'l2008' ? '3.2.39' : '5.2.37')], ['Resolution', `${screen.width}x${screen.height}`], ['DE', de], ['WM', wm], ['Theme', th],
        ['Icons', e === 'l2008' ? 'Tangle [GTK2]' : e === 'l2026g' ? 'Soft [GTK4]' : 'Gale [Qt6]'], ['Terminal', 'terminal'], ['CPU', `Virtual CPU (${navigator.hardwareConcurrency || 4}) @ 2.40GHz`], ['GPU', 'ErrorOS Virtual Graphics'],
        ['Memory', `${Math.round(mem * .38)}MiB / ${mem}MiB`], '', [0, 1, 2, 3, 4, 5, 6, 7].map(i => `\x1b[${40 + i}m   \x1b[0m`).join(''), [0, 1, 2, 3, 4, 5, 6, 7].map(i => `\x1b[${100 + i}m   \x1b[0m`).join('')]
        .map(x => Array.isArray(x) ? C('1;' + (e === 'l2008' ? '33' : '36'), x[0]) + ': ' + x[1] : x);
      const col = e === 'l2008' ? '33' : e === 'l2026g' ? '34' : '36';
      const rows = Math.max(LOGO.length, info.length), narrow = (term.clientWidth || 600) < 640;
      if (narrow) return [...LOGO.map(l => C('1;' + col, l)), '', ...info].join('\n');
      const o = [];
      for (let i = 0; i < rows; i++) {
        const l = LOGO[i] || ' '.repeat(LOGO[0].length);
        const dot = i >= 4 && i <= 7; // the dot in the middle of the screen
        const art = dot ? l.replace(/(\.-""-\.|\/ {6}\\|\\ {6}\/|`-\.\.-')/, m => `\x1b[1;37m${m}\x1b[0;1;${col}m`) : l;
        o.push(C('1;' + col, art) + '  ' + (info[i] || ''));
      }
      return o.join('\n');
    }

    /* ---------- top / htop: a live view until q ---------- */
    function monitor(kind) {
      return new Promise(res => {
        const box = h('div', { class: 'lt-mon lt-' + kind });
        out.append(box); line.hidden = true;
        let sel = 0, t = 0;
        const cpus = Math.min(8, navigator.hardwareConcurrency || 4);
        const load = Array.from({ length: cpus }, () => Math.random() * 30);
        const draw = () => {
          if (!box.isConnected) return stop();
          const ps0 = procs().map(([u, pid, c], i) => ({ u, pid, c, cpu: c === 'terminal' || c === 'erroros-shell' ? 2 + Math.random() * 6 : Math.random() * (i % 3 ? 1.2 : 3.5), mem: .2 + ((pid * 7) % 40) / 10, virt: 200000 + pid * 517, res: 12000 + pid * 23 }));
          ps0.sort((a, b) => b.cpu - a.cpu);
          load.forEach((v, i) => { load[i] = Math.max(1, Math.min(96, v + (Math.random() - .5) * 18)); });
          const memT = (navigator.deviceMemory || 8) * 1024, memU = memT * (.36 + Math.random() * .02);
          const W = Math.max(40, Math.floor((term.clientWidth - 20) / 8.4));
          let s = '';
          if (kind === 'htop') {
            const bw = Math.max(10, Math.floor(W / 2) - 14);
            const bar = (v, c2) => { const n = Math.round(v / 100 * bw); return '[' + C(c2, '|'.repeat(n)) + ' '.repeat(bw - n) + C(2, (v.toFixed(1) + '%').padStart(6)) + ']'; };
            for (let i = 0; i < cpus; i += 2) s += `  ${C('36', String(i).padStart(2))}${bar(load[i], '32')}` + (load[i + 1] != null ? `   ${C('36', String(i + 1).padStart(2))}${bar(load[i + 1], '32')}` : '') + '\n';
            const mn = Math.round(memU / memT * bw);
            s += `  ${C('36', 'Mem')}[${C('32', '|'.repeat(Math.round(mn * .7)))}${C('34', '|'.repeat(Math.round(mn * .1)))}${C('33', '|'.repeat(Math.round(mn * .2)))}${' '.repeat(Math.max(0, bw - mn + 1))}${C(2, (memU / 1024).toFixed(2) + 'G/' + (memT / 1024).toFixed(1) + 'G')}]   Tasks: ${C(1, ps0.length + 31)}, ${C('32', '62')} thr; ${C('32', '1')} running\n`;
            s += `  ${C('36', 'Swp')}[${' '.repeat(bw)}${C(2, '0K/2.00G')}]   Load average: ${C(1, (load[0] / 60).toFixed(2))} ${(load[1 % cpus] / 70).toFixed(2)} 0.25\n${' '.repeat(bw + 8)}   Uptime: ${C(1, new Date(upSecs() * 1000).toISOString().slice(11, 19))}\n\n`;
            s += C('30;42', '    PID USER      PRI  NI  VIRT   RES   SHR S CPU% MEM%   TIME+  Command'.padEnd(W)) + '\n';
            ps0.forEach((p, i) => { const r = `${String(p.pid).padStart(7)} ${p.u.padEnd(9).slice(0, 9)} ${' 20   0'} ${fmtSize(p.virt * 1024, true).padStart(5)} ${fmtSize(p.res * 1024, true).padStart(5)} ${fmtSize(p.res * 300, true).padStart(5)} ${p.cpu > 3 ? 'R' : 'S'} ${p.cpu.toFixed(1).padStart(4)} ${p.mem.toFixed(1).padStart(4)}  ${(Math.floor(p.pid / 60) % 60)}:${String(p.pid % 60).padStart(2, '0')}.${String(p.pid % 97).padStart(2, '0')}  `; s += (i === sel ? C('30;46', (r + p.c).padEnd(W)) : r + (p.u === 'root' ? C(2, p.c) : p.c)) + '\n'; });
            s += '\n' + [['F1', 'Help'], ['F2', 'Setup'], ['F3', 'Search'], ['F4', 'Filter'], ['F5', 'Tree'], ['F6', 'SortBy'], ['F7', 'Nice -'], ['F8', 'Nice +'], ['F9', 'Kill'], ['F10', 'Quit']].map(([k, v]) => k + C('30;46', v.padEnd(6))).join('');
          } else {
            const us = load.reduce((a, b) => a + b, 0) / cpus;
            s += `top - ${new Date().toTimeString().slice(0, 8)} up ${upStr()},  1 user,  load average: ${(us / 60).toFixed(2)}, 0.31, 0.27\n`;
            s += `Tasks: ${C(1, ps0.length + 31)} total,   ${C(1, 1)} running, ${C(1, ps0.length + 30)} sleeping,   ${C(1, 0)} stopped,   ${C(1, 0)} zombie\n`;
            s += `%Cpu(s): ${C(1, (us * .6).toFixed(1))} us,  ${C(1, (us * .2).toFixed(1))} sy,  ${C(1, '0.0')} ni, ${C(1, (100 - us).toFixed(1))} id,  ${C(1, '0.1')} wa,  ${C(1, '0.0')} hi\n`;
            s += `MiB Mem : ${C(1, memT.toFixed(1))} total, ${C(1, (memT - memU).toFixed(1))} free, ${C(1, memU.toFixed(1))} used, ${C(1, (memT * .2).toFixed(1))} buff/cache\nMiB Swap:   ${C(1, '2048.0')} total,   ${C(1, '2048.0')} free,      ${C(1, '0.0')} used. ${C(1, (memT - memU).toFixed(1))} avail Mem\n\n`;
            s += C(7, '    PID USER      PR  NI    VIRT    RES    SHR S  %CPU  %MEM     TIME+ COMMAND'.padEnd(W)) + '\n';
            ps0.forEach(p => { s += `${String(p.pid).padStart(7)} ${p.u.padEnd(9).slice(0, 9)} 20   0 ${String(p.virt).padStart(7)} ${String(p.res).padStart(6)} ${String(Math.round(p.res / 3)).padStart(6)} ${p.cpu > 3 ? 'R' : 'S'} ${p.cpu.toFixed(1).padStart(5)} ${p.mem.toFixed(1).padStart(5)}   ${(Math.floor(p.pid / 60) % 60)}:${String(p.pid % 60).padStart(2, '0')}.${String(p.pid % 97).padStart(2, '0')} ${p.c}\n`; });
            s += C(2, '\n(press q to quit)');
          }
          box.innerHTML = ansi(s);
          scroll();
        };
        const key = e => {
          if (!busy) return;
          if (e.key === 'q' || e.key === 'Q' || e.key === 'F10' || (e.ctrlKey && (e.key === 'c' || e.key === 'C')) || e.key === 'Escape') { e.preventDefault(); stop(); }
          else if (e.key === 'ArrowDown') { sel++; draw(); e.preventDefault(); } else if (e.key === 'ArrowUp') { sel = Math.max(0, sel - 1); draw(); e.preventDefault(); }
        };
        function stop() { clearInterval(t); input.removeEventListener('keydown', key, true); term.removeEventListener('keydown', key, true); box.remove(); line.hidden = false; res(null); }
        busy.onStop = stop;
        input.addEventListener('keydown', key, true); term.addEventListener('keydown', key, true);
        draw(); t = setInterval(draw, 1500);
      });
    }

    /* ---------- apt: installs from the ErrorOS Store ---------- */
    async function apt(a, root) {
      const { rest } = flagsOf(a); const sub = rest[0], names = rest.slice(1);
      const S2 = window.ErrorOSStore;
      if (!sub || sub === 'help') return 'apt 2.9.8 (amd64)\nUsage: apt [options] command\n\nMost used commands:\n  list - list packages based on package names\n  search - search in package descriptions\n  show - show package details\n  install - install packages\n  remove - remove packages\n  update - update list of available packages\n  upgrade - upgrade the system by installing/upgrading packages';
      if (!S2) return err('apt', 'the package store is not available');
      if (sub === 'list') { const inst = a.includes('--installed'); const L2 = PKG().filter(p => !inst || S2.isInstalled(p.id)); return 'Listing... Done\n' + L2.map(p => `${C('32', pkgName(p))}/stable${S2.isInstalled(p.id) ? ',now' : ''} ${pkgVer(p)} all${S2.isInstalled(p.id) ? ' [installed]' : ''}`).join('\n'); }
      if (sub === 'search') { const q = names.join(' ').toLowerCase(); const L2 = PKG().filter(p => !q || (p.name + ' ' + p.tag + ' ' + p.genre + ' ' + p.id).toLowerCase().includes(q)); if (!L2.length) return 'Sorting... Done\nFull Text Search... Done'; return 'Sorting... Done\nFull Text Search... Done\n' + L2.map(p => `${C('32', pkgName(p))}/stable ${pkgVer(p)} all${S2.isInstalled(p.id) ? ' [installed]' : ''}\n  ${p.tag}\n`).join('\n'); }
      if (sub === 'show') { const p = findPkg(names[0]); if (!p) return err('E', `No packages found`); return `Package: ${pkgName(p)}\nVersion: ${pkgVer(p)}\nPriority: optional\nSection: ${p.kind === 'game' ? 'games' : 'utils'}\nMaintainer: ErrorOS Labs\nInstalled-Size: ${Math.round(p.mb * 1024)} kB\nDownload-Size: ${Math.round(p.mb * 380)} kB\nAPT-Sources: https://repo.erroros.example stable/main all Packages\nDescription: ${p.tag}\n ${p.desc}`; }
      if (sub === 'update') { if (!root) return needRoot(); for (const [i, r] of ['stable', 'stable-updates', 'stable-security'].entries()) { await delay(260); print(`Hit:${i + 1} https://repo.erroros.example ${r} InRelease`); } await delay(300); print('Reading package lists... Done'); await delay(200); print('Building dependency tree... Done'); return 'Reading state information... Done\nAll packages are up to date.'; }
      if (sub === 'upgrade' || sub === 'full-upgrade') { if (!root) return needRoot(); await delay(300); return 'Reading package lists... Done\nBuilding dependency tree... Done\nReading state information... Done\nCalculating upgrade... Done\n0 upgraded, 0 newly installed, 0 to remove and 0 not upgraded.'; }
      if (sub === 'install' || sub === 'remove' || sub === 'purge' || sub === 'reinstall') {
        if (!names.length) return err('E', sub === 'install' ? 'Need to give at least one package name' : 'No packages given');
        if (!root) return needRoot();
        const want = names.map(n => [n, findPkg(n)]);
        const bad = want.find(([, p]) => !p);
        print('Reading package lists... Done'); await delay(220);
        print('Building dependency tree... Done'); await delay(160);
        print('Reading state information... Done'); await delay(160);
        if (bad) return err('E', `Unable to locate package ${bad[0]}\n` + C(2, 'Try: apt search ' + bad[0]));
        const pk = want.map(([, p]) => p);
        if (sub === 'remove' || sub === 'purge') {
          const gone = pk.filter(p => S2.isInstalled(p.id));
          if (!gone.length) return `Package '${pkgName(pk[0])}' is not installed, so not removed\n0 upgraded, 0 newly installed, 0 to remove and 0 not upgraded.`;
          print(`The following packages will be REMOVED:\n  ${gone.map(pkgName).join(' ')}\n0 upgraded, 0 newly installed, ${gone.length} to remove and 0 not upgraded.\nAfter this operation, ${gone.reduce((s, p) => s + Math.round(p.mb * 1024), 0)} kB disk space will be freed.`);
          await delay(400);
          for (const p of gone) { print(`Removing ${pkgName(p)} (${pkgVer(p)}) ...`); await delay(380); S2.uninstall(p.id); }
          return 'Processing triggers for desktop-file-utils (0.28-1) ...';
        }
        const fresh = pk.filter(p => !S2.isInstalled(p.id) || sub === 'reinstall');
        if (!fresh.length) return pk.map(p => `${pkgName(p)} is already the newest version (${pkgVer(p)}).`).join('\n') + '\n0 upgraded, 0 newly installed, 0 to remove and 0 not upgraded.';
        const kb = p => Math.round(p.mb * 380), tot = fresh.reduce((s, p) => s + kb(p), 0);
        print(`The following NEW packages will be installed:\n  ${fresh.map(pkgName).join(' ')}\n0 upgraded, ${fresh.length} newly installed, 0 to remove and 0 not upgraded.\nNeed to get ${tot} kB of archives.\nAfter this operation, ${fresh.reduce((s, p) => s + Math.round(p.mb * 1024), 0)} kB of additional disk space will be used.`);
        await delay(350);
        for (const [i, p] of fresh.entries()) { print(`Get:${i + 1} https://repo.erroros.example stable/main amd64 ${pkgName(p)} all ${pkgVer(p)} [${kb(p)} kB]`); await delay(300); }
        print(`Fetched ${tot} kB in 1s (${tot} kB/s)`);
        const bar = print(''); bar.classList.add('lt-progress');
        const setBar = v => { const n = Math.round(v / 100 * 40); bar.innerHTML = ansi(C('30;43', `Progress: [${String(Math.round(v)).padStart(3)}%]`) + ' [' + '#'.repeat(n) + '.'.repeat(40 - n) + ']'); };
        let step = 0; const steps = fresh.length * 3;
        for (const p of fresh) {
          if (busy && busy.stop) break;
          const ln = print(`Selecting previously unselected package ${pkgName(p)}.\n(Reading database ... ${182934 + step * 11} files and directories currently installed.)\nPreparing to unpack .../${pkgName(p)}_${pkgVer(p)}_all.deb ...`); out.append(bar); void ln;
          setBar(++step / steps * 100); await delay(320);
          print(`Unpacking ${pkgName(p)} (${pkgVer(p)}) ...`); out.append(bar); setBar(++step / steps * 100); await delay(360);
          print(`Setting up ${pkgName(p)} (${pkgVer(p)}) ...`); out.append(bar); setBar(++step / steps * 100); await delay(200);
          S2.install(p.id);
        }
        bar.remove();
        return 'Processing triggers for desktop-file-utils (0.28-1) ...\nProcessing triggers for hicolor-icon-theme (0.18-1) ...\n' + C('2', `Installed. Find ${fresh.map(p => p.name).join(', ')} in your apps, or type: open ${fresh[0].id}`);
      }
      return err('E', `Invalid operation ${sub}`);
    }
    function needRoot() { lastStatus = 100; return `${C('1;31', 'E:')} Could not open lock file /var/lib/dpkg/lock-frontend - open (13: Permission denied)\n${C('1;31', 'E:')} Unable to acquire the dpkg frontend lock (/var/lib/dpkg/lock-frontend), are you root?\n${C(2, 'Tip: run it with sudo, e.g. sudo apt install snake')}`; }

    /* ---------- password prompt (sudo) ---------- */
    function askPass(label) {
      return new Promise(res => {
        pass = { res, label };
        line.hidden = false; ps.innerHTML = ansi(label); input.value = ''; input.classList.add('lt-secret'); caret();
        busy.onStop = () => { endPass(false); };
      });
    }
    function endPass(ok) { if (!pass) return; const p = pass; pass = null; input.classList.remove('lt-secret'); print(ansi(p.label), true); setPS(); line.hidden = true; p.res(ok); }

    /* ---------- run a command line ---------- */
    function tokenize(s) {
      const out2 = []; let cur2 = '', q = null, any = false;
      for (let i = 0; i < s.length; i++) {
        const ch = s[i];
        if (q) { if (ch === q) q = null; else if (ch === '\\' && q === '"' && i + 1 < s.length) cur2 += s[++i]; else cur2 += ch; continue; }
        if (ch === '"' || ch === "'") { q = ch; any = true; continue; }
        if (ch === '\\' && i + 1 < s.length) { cur2 += s[++i]; any = true; continue; }
        if (/\s/.test(ch)) { if (cur2 || any) out2.push(cur2); cur2 = ''; any = false; continue; }
        if ((ch === '>' || ch === '|') && !q) { if (cur2 || any) out2.push(cur2); cur2 = ''; any = false; if (ch === '>' && s[i + 1] === '>') { out2.push('>>'); i++; } else out2.push(ch); continue; }
        cur2 += ch;
      }
      if (cur2 || any) out2.push(cur2);
      return out2;
    }
    const expand = s => s.replace(/\$\?/g, () => String(lastStatus)).replace(/\$\{?([A-Za-z_][A-Za-z0-9_]*)\}?/g, (m, k) => env[k] != null ? env[k] : '').replace(/(^|\s)~(?=\/|\s|$)/g, (m, a) => a + VFS.home());
    async function runPipeline(seg, root) {
      const toks = tokenize(expand(seg));
      let redir = null, mode = '>';
      const ri = toks.findIndex(t => t === '>' || t === '>>'); if (ri >= 0) { mode = toks[ri]; redir = toks[ri + 1]; toks.splice(ri, 2); if (!redir) return err('bash', 'syntax error near unexpected token `newline\''); }
      const stages = []; let cur3 = [];
      toks.forEach(t => { if (t === '|') { stages.push(cur3); cur3 = []; } else cur3.push(t); });
      stages.push(cur3);
      let stdin = null, res;
      const cols = Math.max(20, Math.floor((term.clientWidth - 20) / 8.4));
      for (let i = 0; i < stages.length; i++) {
        const [c, ...args] = stages[i]; if (!c) continue;
        lastStatus = 0;
        if (/^[A-Za-z_]\w*=/.test(c) && !args.length) { CMDS.export([c]); res = null; continue; }
        let fn = CMDS[c];
        if (!fn) { const v = calcExpr([c, ...args].join(' ')); if (v != null && /^[\d(.-]/.test(c)) { res = String(v); continue; } lastStatus = 127; res = c.includes('/') && VFS.exists(P(c)) ? `bash: ${c}: Permission denied` : `${c}: command not found` + (suggest(c) ? `\n${C(2, 'Did you mean: ' + suggest(c))}` : ''); continue; }
        if (root && fn === CMDS.apt) fn = a => apt(a, true);
        if (root && fn === CMDS['apt-get']) fn = a => apt(a, true);
        const tty = i === stages.length - 1 && !redir;
        res = await fn(args, { stdin, tty, cols, root });
        if (res && typeof res === 'object' && res.text != null) res = res.text;
        stdin = res == null ? '' : String(res);
      }
      if (redir) {
        const p = P(redir);
        if (VFS.isDir(p)) return err('bash', `${redir}: Is a directory`);
        const par = p.slice(0, p.lastIndexOf('/')) || '/';
        if (!VFS.isDir(par)) return err('bash', `${redir}: No such file or directory`);
        if (!VFS.writable(p)) return err('bash', `${redir}: Permission denied`);
        VFS.write(p, strip(res == null ? '' : String(res)) + '\n', mode === '>>');
        return null;
      }
      return res;
    }
    const suggest = c => { const L2 = CMDNAMES(); let best = null, bd = 3; L2.forEach(n => { const d0 = lev(c, n); if (d0 < bd) { bd = d0; best = n; } }); return best; };
    const lev = (a, b) => { const m = a.length, n = b.length; if (Math.abs(m - n) > 2) return 9; const dp = Array.from({ length: m + 1 }, (_, i) => [i, ...Array(n).fill(0)]); for (let j = 1; j <= n; j++) dp[0][j] = j; for (let i = 1; i <= m; i++) for (let j = 1; j <= n; j++) dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); return dp[m][n]; };
    async function run(lineTxt, root) {
      // split on ; and && (outside quotes)
      const parts = []; let q = null, buf = '';
      for (let i = 0; i < lineTxt.length; i++) { const ch = lineTxt[i]; if (q) { if (ch === q) q = null; buf += ch; continue; } if (ch === '"' || ch === "'") { q = ch; buf += ch; continue; } if (ch === ';') { parts.push([buf, ';']); buf = ''; continue; } if (ch === '&' && lineTxt[i + 1] === '&') { parts.push([buf, '&&']); buf = ''; i++; continue; } buf += ch; }
      parts.push([buf, null]);
      let last = null;
      for (let i = 0; i < parts.length; i++) {
        const [seg] = parts[i]; if (!seg.trim()) continue;
        if (i > 0 && parts[i - 1][1] === '&&' && lastStatus !== 0) break;
        const r = await runPipeline(seg.trim(), root);
        if (busy && busy.stop) return null;
        if (i < parts.length - 1) { if (r != null && r !== '') print(String(r)); } else last = r;
      }
      return last;
    }
    async function submit() {
      const l = input.value; input.value = ''; caret(); tabs = 0;
      if (pass) { endPass(true); return; }
      echoLine(l);
      let cmd = l.trim();
      if (cmd === '!!' && hist.length) { cmd = hist[hist.length - 1]; print(cmd); }
      else if (/^!\d+$/.test(cmd) && hist[+cmd.slice(1) - 1]) { cmd = hist[+cmd.slice(1) - 1]; print(cmd); }
      if (cmd) { if (hist[hist.length - 1] !== cmd) hist.push(cmd); hi = hist.length; store.set(HISTKEY, hist.slice(-500)); }
      if (!cmd) return;
      busy = { stop: false, timers: [], onStop: null };
      line.hidden = true;
      try { const r = await run(cmd, false); if (r != null && r !== '') print(String(r)); }
      catch (ex) { print(C('31', 'bash: ' + (ex && ex.message || ex))); }
      busy = null; line.hidden = false; setPS(); scroll(); input.focus({ preventScroll: true });
    }
    function interrupt() {
      if (pass) { endPass(false); }
      if (busy) { busy.stop = true; busy.timers.forEach(clearTimeout); if (busy.onStop) busy.onStop(); print('^C'); return; }
      echoLine(input.value + '^C'); input.value = ''; caret();
    }

    /* ---------- tab completion ---------- */
    function complete() {
      const v = input.value, pos = input.selectionStart || v.length, before = v.slice(0, pos);
      const m = /(\S*)$/.exec(before), word = m[1], start = pos - word.length;
      const first = !before.slice(0, start).trim() || /(\||&&|;|sudo)\s*$/.test(before.slice(0, start).trim());
      let cands = [];
      if (first && !word.includes('/')) cands = CMDNAMES().filter(n => n.startsWith(word)).map(n => ({ v: n, dir: false }));
      else {
        const slash = word.lastIndexOf('/'), dirPart = slash >= 0 ? word.slice(0, slash + 1) : '', pre = word.slice(slash + 1);
        const base = VFS.norm(cwd, dirPart || '.');
        if (VFS.isDir(base)) cands = VFS.list(base).filter(x => x.name.startsWith(pre) && (pre.startsWith('.') || !x.name.startsWith('.'))).map(x => ({ v: dirPart + x.name.replace(/ /g, '\\ '), dir: x.dir }));
        const sub = before.slice(0, start).trim().split(/\s+/);
        if (/^(apt|apt-get|install)$/.test(sub[sub[0] === 'sudo' ? 1 : 0]) && (sub.length <= 2 || sub.includes('install') || sub.includes('remove') || sub.includes('show'))) {
          const ops = sub.length === (sub[0] === 'sudo' ? 2 : 1) && sub[sub[0] === 'sudo' ? 1 : 0] !== 'install' ? ['install', 'remove', 'search', 'show', 'list', 'update', 'upgrade'] : PKG().map(pkgName).concat(PKG().map(p => p.id));
          cands = [...new Set(ops)].filter(n => n.startsWith(word)).map(n => ({ v: n, dir: false }));
        }
      }
      if (!cands.length) { sfx('error'); return; }
      if (cands.length === 1) { const c = cands[0]; const add = c.v + (c.dir ? '/' : ' '); input.value = v.slice(0, start) + add + v.slice(pos); input.selectionStart = input.selectionEnd = start + add.length; caret(); tabs = 0; return; }
      // longest common prefix
      let lcp = cands[0].v; cands.forEach(c => { while (!c.v.startsWith(lcp)) lcp = lcp.slice(0, -1); });
      if (lcp.length > word.length) { input.value = v.slice(0, start) + lcp + v.slice(pos); input.selectionStart = input.selectionEnd = start + lcp.length; caret(); tabs = 0; return; }
      if (++tabs >= 2) { echoLine(v); print(cands.map(c => (c.dir ? C('1;34', c.v.split('/').pop()) : c.v.split('/').pop())).join('  ')); tabs = 0; }
    }

    input.addEventListener('keydown', e => {
      if (e.key !== 'Tab') tabs = 0;
      if (e.key === 'Enter') { e.preventDefault(); submit(); return; }
      if (pass) { if (e.ctrlKey && (e.key === 'c' || e.key === 'C')) { e.preventDefault(); interrupt(); } return; }
      if (e.key === 'Tab') { e.preventDefault(); complete(); return; }
      if (e.key === 'ArrowUp') { if (hi > 0) { input.value = hist[--hi]; requestAnimationFrame(() => { input.selectionStart = input.selectionEnd = input.value.length; caret(); }); } e.preventDefault(); return; }
      if (e.key === 'ArrowDown') { hi = Math.min(hist.length, hi + 1); input.value = hist[hi] || ''; caret(); e.preventDefault(); return; }
      if (e.ctrlKey && !e.shiftKey) {
        const k = e.key.toLowerCase();
        if (k === 'l') { e.preventDefault(); out.replaceChildren(); return; }
        if (k === 'c' && !getSelection().toString()) { e.preventDefault(); interrupt(); return; }
        if (k === 'u') { e.preventDefault(); input.value = input.value.slice(input.selectionStart); input.selectionStart = input.selectionEnd = 0; caret(); return; }
        if (k === 'a') { e.preventDefault(); input.selectionStart = input.selectionEnd = 0; caret(); return; }
        if (k === 'e') { e.preventDefault(); input.selectionStart = input.selectionEnd = input.value.length; caret(); return; }
        if (k === 'd' && !input.value) { e.preventDefault(); print('exit'); CMDS.exit(); return; }
        if (k === 'w') { e.preventDefault(); const p0 = input.selectionStart; const b = input.value.slice(0, p0).replace(/\S+\s*$/, ''); input.value = b + input.value.slice(p0); input.selectionStart = input.selectionEnd = b.length; caret(); return; }
      }
    });
    // Ctrl+C while a command runs (the input is hidden then)
    term.addEventListener('keydown', e => { if (busy && !pass && e.ctrlKey && (e.key === 'c' || e.key === 'C') && e.target !== input) { e.preventDefault(); interrupt(); } });
    el.addEventListener('pointerdown', () => { if (busy && !pass) term.focus({ preventScroll: true }); });

    host.append(term);
    setPS();
    const motd = id === 'l2008'
      ? `Linux ${HOST} ${VFS.kern()} #1 SMP\n\nThe programs included with ErrorOS Open are free software.\nType ${C(1, 'help')} for the commands. Try ${C('1;33', 'neofetch')} or ${C('1;33', 'sudo apt install snake')}.\n`
      : `Welcome to ${VFS.osName()} (${VFS.kern()})\n\n * Type ${C(1, 'help')} for the commands, ${C('1;33', 'neofetch')} for system info, ${C('1;33', 'htop')} for processes.\n * Install apps with ${C('1;33', 'sudo apt install <name>')} (${C(2, 'apt search')} lists them).\n`;
    print(motd);
    setTimeout(() => { input.focus({ preventScroll: true }); caret(); }, 60);
    if (pendingCmd) { const c = pendingCmd; pendingCmd = null; setTimeout(() => { input.value = c; submit(); }, 350); }
  }

  /* ---------------------------------------------------------------- leaving an era: take our parts away */
  let lastEra = eraNow();
  new MutationObserver(() => {
    const e = eraNow(); if (e === lastEra) return; lastEra = e;
    closeOwn(); $$('.lx-own, .lx-lock').forEach(x => x.remove());
    wob.map.forEach(st => cancelAnimationFrame(st.raf)); wob.map.clear();
    body.classList.remove('lx-dark');
  }).observe(body, { attributes: true, attributeFilter: ['class'] });
  // open a Terminal that runs a command straight away (System Monitor, Update Manager…)
  let pendingCmd = null;
  const openTerminal = cmd => { pendingCmd = cmd || null; D().open('terminal'); };

  /* ---------------------------------------------------------------- public */
  window.ErrorOSLinux = {
    IDS, G, cur, eraIs, calm, sfx, esc, fly, openTerminal, openOwn, closeOwn, soft, WS, applyWs, spread, place, unplace, copyWin, winRect, lock, VFS, wob, userName, HOST,
    era(id, parts) { ERA[id] = Object.assign(ERA[id] || {}, parts); },
    get own() { return own; },
  };
})();
