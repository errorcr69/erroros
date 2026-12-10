/* ErrorOS iOS feel pack: the signature interactions of the phone eras i2007 to i2027.
   - Haptic Touch: long-press an app icon (or right-click) for a blurred, dimmed home and a quick-action menu.
     Keep holding (or choose Edit Home Screen) for jiggle mode: icons wiggle, drag to reorder (saved),
     minus to remove, Done to finish. 2007 goes straight to jiggle mode, as it did.
   - Spotlight: swipe down on the home screen (or tap the Search pill): apps, Siri-style suggestions that work,
     settings switches, a calculator, timers and web search.
   - Face ID: the lock screen scans (in the Dynamic Island on 2025/2027), then the padlock springs open.
     Torch and camera on the lock screen need a press and hold.
   - Dynamic Island live activities (2025/2027): a timer and a music player shrink into the island; tap or hold
     to expand with a spring; two at once split into a second bubble.
   - Notification Centre: swipe notifications away; a stacked group that expands.
   - Control Centre: press and hold the connectivity module to expand it; timer and screenshot buttons.
   - App Library as the last home page (2025/2027), with category folders.
   - Screenshots: PrintScreen or Ctrl/Cmd+Shift+S, or the Control Centre button: a flash, then a thumbnail
     slides to the bottom-left; swipe it away or tap it to preview.
   Each era file calls ErrorOSiOS.attach(api, era) at the end of its phone hook. */
(() => {
  'use strict';
  const MODERN = new Set(['i2017', 'i2025', 'i2027']);
  const ISL = new Set(['i2025', 'i2027']);
  const sfx = n => { try { if (window.ErrorOSSfx) window.ErrorOSSfx.play(n); } catch (_) { /* no sound */ } };
  const buzz = p => { try { if (navigator.vibrate && (!navigator.userActivation || navigator.userActivation.hasBeenActive)) navigator.vibrate(p || 8); } catch (_) { /* no haptics */ } };
  const springCurve = (z, w) => {
    const wd = w * Math.sqrt(1 - z * z), pts = [];
    for (let i = 0; i <= 48; i++) { const t = i / 48; pts.push(i === 48 ? '1' : (1 - Math.exp(-z * w * t) * (Math.cos(wd * t) + z * w / wd * Math.sin(wd * t))).toFixed(4)); }
    return `linear(${pts.join(', ')})`;
  };
  let SPR = 'cubic-bezier(.3,1.35,.4,1)', SOFT = 'cubic-bezier(.2,.9,.25,1)';
  try { if (CSS.supports('animation-timing-function', 'linear(0, 1)')) { SPR = springCurve(.6, 10.5); SOFT = springCurve(.86, 8.2); } } catch (_) { /* old browser */ }

  const S = (b, fill) => `<svg viewBox="0 0 24 24" aria-hidden="true" ${fill ? 'fill="currentColor"' : 'fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"'}>${b}</svg>`;
  const G = {
    share: S('<path d="M12 3.5v11M8 7.2 12 3.3l4 3.9"/><path d="M8.5 10H6.8a1.8 1.8 0 0 0-1.8 1.8v7a1.8 1.8 0 0 0 1.8 1.8h10.4a1.8 1.8 0 0 0 1.8-1.8v-7a1.8 1.8 0 0 0-1.8-1.8h-1.7"/>'),
    grid: S('<rect x="4" y="4" width="6.5" height="6.5" rx="1.8"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.8"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.8"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.8"/>'),
    minus: S('<circle cx="12" cy="12" r="8.6"/><path d="M8 12h8"/>'),
    plus: S('<circle cx="12" cy="12" r="8.6"/><path d="M8 12h8M12 8v8"/>'),
    timer: S('<circle cx="12" cy="13.2" r="7.6"/><path d="M12 13.2V9.4M9.6 2.8h4.8M18.2 6.6l1.4-1.4"/>'),
    play: S('<path d="M7.5 4.8v14.4a.9.9 0 0 0 1.4.8l11-7.2a.9.9 0 0 0 0-1.6l-11-7.2a.9.9 0 0 0-1.4.8z"/>', 1),
    pause: S('<rect x="6" y="4.5" width="4.2" height="15" rx="1.3"/><rect x="13.8" y="4.5" width="4.2" height="15" rx="1.3"/>', 1),
    next: S('<path d="M3.5 6.4v11.2a.8.8 0 0 0 1.3.6l7.4-5.6a.8.8 0 0 0 0-1.2L4.8 5.8a.8.8 0 0 0-1.3.6zM12 6.4v11.2a.8.8 0 0 0 1.3.6l7.4-5.6a.8.8 0 0 0 0-1.2l-7.4-5.6a.8.8 0 0 0-1.3.6z"/>', 1),
    prev: S('<path d="M20.5 6.4v11.2a.8.8 0 0 1-1.3.6l-7.4-5.6a.8.8 0 0 1 0-1.2l7.4-5.6a.8.8 0 0 1 1.3.6zM12 6.4v11.2a.8.8 0 0 1-1.3.6l-7.4-5.6a.8.8 0 0 1 0-1.2l7.4-5.6a.8.8 0 0 1 1.3.6z"/>', 1),
    x: S('<path d="M7 7l10 10M17 7 7 17"/>'),
    pen: S('<path d="M4 20h4L19 9a2.1 2.1 0 0 0-3-3L5 17z"/><path d="M14.5 7.5l3 3"/>'),
    search: S('<circle cx="10.5" cy="10.5" r="6.4"/><path d="m15.3 15.3 4.9 4.9"/>'),
    cam: S('<path d="M4.5 8h2.6l1.6-2.4h6.6L16.9 8h2.6a1.5 1.5 0 0 1 1.5 1.5v8.4a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 17.9V9.5A1.5 1.5 0 0 1 4.5 8z"/><circle cx="12" cy="13.3" r="3.5"/>'),
    video: S('<rect x="3" y="6.5" width="12.5" height="11" rx="2.2"/><path d="m15.5 10.6 5.5-3.1v9l-5.5-3.1"/>'),
    person: S('<circle cx="12" cy="8.4" r="3.8"/><path d="M4.8 20a7.2 7.2 0 0 1 14.4 0"/>'),
    loc: S('<path d="M20.5 3.5 3.6 10.6l7 2.6 2.6 7z"/>'),
    star: S('<path d="m12 3.6 2.6 5.3 5.8.8-4.2 4.1 1 5.8-5.2-2.8-5.2 2.8 1-5.8-4.2-4.1 5.8-.8z"/>'),
    photo: S('<rect x="3.5" y="5" width="17" height="14" rx="2.6"/><circle cx="9" cy="10" r="1.7"/><path d="m3.8 17 5-4.4 3.6 3 3-2.4 5 4"/>'),
    wifi: S('<path d="M2.6 9a13.6 13.6 0 0 1 18.8 0M5.9 12.4a8.8 8.8 0 0 1 12.2 0M9.2 15.8a4.1 4.1 0 0 1 5.6 0"/><circle cx="12" cy="19" r=".9" fill="currentColor"/>'),
    bt: S('<path d="m7 7.2 10 9.4-5 4.3V3.1l5 4.3-10 9.4"/>'),
    batt: S('<rect x="2.5" y="7" width="17" height="10" rx="2.6"/><path d="M21.6 10.4v3.2"/><rect x="5" y="9.5" width="9" height="5" rx="1" fill="currentColor"/>'),
    globe: S('<circle cx="12" cy="12" r="8.6"/><path d="M3.6 12h16.8M12 3.4c2.6 2.6 3.6 5.6 3.6 8.6s-1 6-3.6 8.6c-2.6-2.6-3.6-5.6-3.6-8.6s1-6 3.6-8.6z"/>'),
    tabs: S('<rect x="3.5" y="7.5" width="13" height="13" rx="2.4"/><path d="M7.5 4h10.6a2.4 2.4 0 0 1 2.4 2.4V17"/>'),
    msg: S('<path d="M12 4.2c4.7 0 8.5 3.1 8.5 7s-3.8 7-8.5 7c-1 0-2-.1-2.9-.4L5 19.6l1.2-3.4C4.7 14.9 3.5 13.1 3.5 11.2c0-3.9 3.8-7 8.5-7z"/>'),
    phone: S('<path d="M8 3.6 5.6 4.3a2 2 0 0 0-1.3 2.4 18 18 0 0 0 13 13 2 2 0 0 0 2.4-1.3l.7-2.4-3.9-2-2.2 1.9a12.3 12.3 0 0 1-5-5l1.9-2.2z"/>'),
    gear: S('<circle cx="12" cy="12" r="3.2"/><path d="M12 2.8v2.6M12 18.6v2.6M21.2 12h-2.6M5.4 12H2.8M18.5 5.5l-1.8 1.8M7.3 16.7l-1.8 1.8M18.5 18.5l-1.8-1.8M7.3 7.3 5.5 5.5"/>'),
    doc: S('<path d="M6.5 3.5h7.8l4.2 4.2v12.8H6.5z"/><path d="M14 3.7V8h4.3"/>'),
    copy: S('<rect x="8" y="8" width="12" height="12" rx="2.4"/><path d="M16 8V6.4A2.4 2.4 0 0 0 13.6 4H6.4A2.4 2.4 0 0 0 4 6.4v7.2A2.4 2.4 0 0 0 6.4 16H8"/>'),
    torch: S('<path d="M8 3h8v3.4l-2.2 3.4V20a1 1 0 0 1-1 1h-1.6a1 1 0 0 1-1-1V9.8L8 6.4z"/><path d="M12 13v2"/>'),
    shot: S('<path d="M4 8.5V6a2 2 0 0 1 2-2h2.5M15.5 4H18a2 2 0 0 1 2 2v2.5M20 15.5V18a2 2 0 0 1-2 2h-2.5M8.5 20H6a2 2 0 0 1-2-2v-2.5"/><circle cx="12" cy="12" r="2.6"/>'),
    plane: S('<path d="M10.6 3.8c0-.9.6-1.6 1.4-1.6s1.4.7 1.4 1.6v5.4l7.3 4.4v2l-7.3-2.2v4.8l2.2 1.6v1.6L12 20.6l-3.6.8v-1.6l2.2-1.6v-4.8l-7.3 2.2v-2l7.3-4.4z"/>', 1),
    cell: S('<path d="M5 18v-3M9.7 18v-6M14.3 18V9M19 18V6"/>'),
    link: S('<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>'),
    vpn: S('<path d="M12 3 4.5 6v5.5c0 4.6 3.2 8 7.5 9.5 4.3-1.5 7.5-4.9 7.5-9.5V6z"/><path d="M9 12l2.2 2.2L15.5 10"/>'),
    sun: S('<circle cx="12" cy="12" r="4"/><path d="M12 2.8v2M12 19.2v2M21.2 12h-2M4.8 12h-2M18.5 5.5l-1.4 1.4M6.9 17.1l-1.4 1.4M18.5 18.5l-1.4-1.4M6.9 6.9 5.5 5.5"/>'),
    calc: S('<rect x="5" y="3" width="14" height="18" rx="3"/><path d="M8.5 7.5h7M8.6 12h.1M12 12h.1M15.4 12h.1M8.6 16h.1M12 16h.1M15.4 16h.1"/>'),
    music: S('<path d="M9 18V6.2l10-2.2v11.6"/><circle cx="6.8" cy="18" r="2.4"/><circle cx="16.8" cy="15.6" r="2.4"/>'),
  };
  const PADLOCK = '<svg class="iw-padlock" viewBox="0 0 20 26" aria-hidden="true"><path class="iw-sh" d="M4.6 11.4V7.6a5.4 5.4 0 0 1 10.8 0v3.8" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/><rect x="1.4" y="10.6" width="17.2" height="13.8" rx="3.4" fill="currentColor"/></svg>';
  const FACEID = '<svg class="iw-fidg" viewBox="0 0 60 60" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><g class="iw-br"><path d="M4 18V10a6 6 0 0 1 6-6h8M42 4h8a6 6 0 0 1 6 6v8M56 42v8a6 6 0 0 1-6 6h-8M18 56h-8a6 6 0 0 1-6-6v-8"/></g><g class="iw-face"><path d="M21 22v5M39 22v5M30 22v12h-2.5M22.5 41.5c4.5 3.6 10.5 3.6 15 0"/></g><path class="iw-ok" d="M18 31l8 8 16-17" pathLength="1"/></svg>';

  let A, id, stage, screen, home, island, hidden = new Set();
  const h = (...a) => A.h(...a);
  const $ = (s, r) => (r || screen).querySelector(s), $$ = (s, r) => [...(r || screen).querySelectorAll(s)];
  const live = () => !!(stage && screen && screen.isConnected && stage.classList.contains(id) && !stage.hidden);
  const calm = () => A.reduced();
  const loc = () => {
    const r = screen.getBoundingClientRect(), k = screen.offsetWidth / (r.width || 1);
    return { k, x: c => (c - r.left) * k, y: c => (c - r.top) * k,
      rect: el => { const b = el.getBoundingClientRect(); return { l: (b.left - r.left) * k, t: (b.top - r.top) * k, w: b.width * k, h: b.height * k }; } };
  };
  const appName = a => (A.APPS[a] || {}).name || a;
  const anim = (el, kf, o) => { if (calm()) { const last = kf[kf.length - 1]; const a = el.animate([last, last], { duration: 1, fill: o && o.fill }); return a; } return el.animate(kf, o); };

  /* ================= layout: order, dock, removed apps (saved per era) ================= */
  const grids = () => $$('.p-pages > .p-grid', home);
  const dockEl = () => $('.p-dock', home);
  const iconsIn = el => el ? [...el.children].filter(c => c.matches('.p-app-ic[data-app]')) : [];
  function save() {
    A.store.set('iw.layout.' + id, { g: grids().map(g => iconsIn(g).map(b => b.dataset.app)), d: iconsIn(dockEl()).map(b => b.dataset.app), x: [...hidden] });
  }
  function applyLayout() {
    const L = A.store.get('iw.layout.' + id, null);
    hidden = new Set((L && L.x) || []);
    const all = new Map();
    [...grids(), dockEl()].forEach(c => iconsIn(c).forEach(b => all.set(b.dataset.app, b)));
    if (L) {
      grids().forEach((g, i) => (L.g[i] || []).forEach(a => { const b = all.get(a); if (b) { g.append(b); all.delete(a); } }));
      const d = dockEl(); if (d) (L.d || []).forEach(a => { const b = all.get(a); if (b) { d.append(b); all.delete(a); } });
    }
    hidden.forEach(a => $$(`.p-pages > .p-grid > .p-app-ic[data-app="${a}"], .p-dock > .p-app-ic[data-app="${a}"]`, home).forEach(b => b.remove()));
  }
  function restoreApp(a) {
    if (!hidden.has(a)) return;
    hidden.delete(a);
    const src = A.APPS[a]; if (!src) return;
    const g = grids(); const target = g.find(x => iconsIn(x).length < 24) || g[0]; if (!target) return;
    const b = h('button', { class: 'p-app-ic', type: 'button', 'data-app': a, 'aria-label': src.name },
      h('span', { class: 'ic', html: `<i class="art">${A.ICON[a]}</i><i class="gl">${A.GLYPH[a] || A.ICON[a]}</i>` }), h('span', { class: 'lbl' }, src.name));
    const twin = $(`.p-app-ic[data-app] .ic`, home);
    if (twin) { const proto = twin.closest('.p-app-ic'); b.style.cssText = proto.style.cssText; b.style.setProperty('--c', getCol(a)); const gl = $(`.p-app-ic[data-app="${a}"] .ic`, screen); if (gl) b.querySelector('.ic').innerHTML = gl.innerHTML; }
    b.onclick = () => A.Phone.open(a, null, b);
    target.append(b); save();
    A.toast(`${src.name} added to Home Screen`);
  }
  const getCol = a => { const any = $(`.p-app-ic[data-app="${a}"]`, screen); return (any && any.style.getPropertyValue('--c')) || (A.APPS[a] || {}).c || '#888'; };

  /* ================= Haptic Touch and jiggle mode ================= */
  const jig = () => home.classList.contains('iw-jiggle');
  function homeHold() {
    let t = 0, st = null, eat = false;
    const eatNext = () => { eat = true; setTimeout(() => { eat = false; }, 450); };
    home.addEventListener('pointerdown', e => {
      const b = e.target.closest('.p-app-ic[data-app]');
      if (!b || e.button > 0 || jig() || !b.closest('.p-pages, .p-dock')) return;
      st = { b, x: e.clientX, y: e.clientY, pid: e.pointerId };
      const s = st;
      clearTimeout(t); t = setTimeout(() => { if (st === s) fire(s); }, MODERN.has(id) ? 470 : 700);
    });
    addEventListener('pointermove', e => { if (st && !st.fired && st.pid === e.pointerId && Math.hypot(e.clientX - st.x, e.clientY - st.y) > 9) { clearTimeout(t); st = null; } }, true);
    const up = e => { if (!st || st.pid !== e.pointerId) return; clearTimeout(t); if (st.fired) eatNext(); st = null; };
    addEventListener('pointerup', up, true); addEventListener('pointercancel', up, true);
    home.addEventListener('click', e => { if (eat) { e.stopPropagation(); e.preventDefault(); eat = false; } }, true);
    home.addEventListener('contextmenu', e => {
      const b = e.target.closest('.p-app-ic[data-app]'); if (!b || !b.closest('.p-pages, .p-dock')) return;
      e.preventDefault(); if (jig() || (st && st.fired)) return;
      clearTimeout(t); fire({ b, x: e.clientX, y: e.clientY, mouse: true }); eatNext();
    });
    const fire = s => {
      s.fired = true; buzz(10); sfx('tap');
      if (!MODERN.has(id)) { jiggle(true); return; }
      haptic(s.b, s);
    };
    jiggleWiring();
  }

  let ht = null;
  function quick(a, b) {
    const P = A.Phone, o = (x, f) => () => { P.open(x, null, b); if (f) setTimeout(f, 380); };
    const after = (sel, val) => () => { const v = $('.p-appview .p-appbody'); const el = v && v.querySelector(sel); if (el) { if (val != null) el.value = val; el.focus(); } };
    const Q = {
      camera: [['Take Selfie', G.person], ['Record Video', G.video], ['Take Photo', G.cam]].map(([l, i]) => ({ label: l, ic: i, act: o('camera') })),
      messages: [{ label: 'New Message', ic: G.pen, act: o('messages') }],
      mail: [{ label: 'New Message', ic: G.pen, act: o('mail') }, { label: 'Search', ic: G.search, act: o('mail') }],
      notepad: [{ label: 'New Note', ic: G.pen, act: o('notepad', after('textarea')) }],
      clock: [{ label: 'Start Timer', ic: G.timer, act: () => ISL.has(id) ? Live.timer(5 * 60) : P.open('clock', null, b) }, { label: 'Start Stopwatch', ic: G.timer, act: o('clock') }],
      music: [{ label: Live.playing() ? 'Pause' : 'Play', ic: Live.playing() ? G.pause : G.play, act: () => ISL.has(id) ? Live.music() : P.open('music', null, b) }, { label: 'Search', ic: G.search, act: o('music') }],
      photos: [{ label: 'Most Recent', ic: G.photo, act: o('photos') }, { label: 'Favourites', ic: G.star, act: o('photos') }, { label: 'Search', ic: G.search, act: o('photos') }],
      maps: [{ label: 'Mark My Location', ic: G.loc, act: o('maps') }, { label: 'Share My Location', ic: G.share, act: o('maps') }, { label: 'Search Nearby', ic: G.search, act: o('maps') }],
      settings: [{ label: 'Wi-Fi', ic: G.wifi, act: o('settings') }, { label: 'Bluetooth', ic: G.bt, act: o('settings') }, { label: 'Battery', ic: G.batt, act: o('settings') }],
      browser: [{ label: 'New Tab', ic: G.tabs, act: o('browser') }, { label: 'Search the Web', ic: G.search, act: () => Spot.open() }],
      phone: [{ label: 'Keypad', ic: G.phone, act: o('phone') }, { label: 'New Contact', ic: G.person, act: o('phone') }],
      calc: [{ label: 'Copy Last Result', ic: G.copy, act: () => { try { navigator.clipboard.writeText(A.store.get('iw.calc', '0')); } catch (_) { /* blocked */ } A.toast('Copied'); } }],
      files: [{ label: 'Recents', ic: G.doc, act: o('files') }, { label: 'Search', ic: G.search, act: () => Spot.open() }],
      weather: [{ label: 'Current Location', ic: G.loc, act: o('weather') }],
      calendar: [{ label: 'Add Event', ic: G.plus, act: o('calendar') }],
      terminal: [{ label: 'New Window', ic: G.tabs, act: o('terminal') }],
    };
    const list = (Q[a] || [{ label: 'Open', ic: G.grid, act: o(a) }]).slice();
    list.push('-', { label: 'Share App', ic: G.share, act: () => { try { navigator.clipboard.writeText(location.href.split('?')[0]); } catch (_) { /* blocked */ } A.toast('Link copied'); } });
    if (b.closest('.iw-lib')) {
      if (hidden.has(a)) list.push({ label: 'Add to Home Screen', ic: G.plus, act: () => restoreApp(a) });
    } else {
      list.push({ label: 'Edit Home Screen', ic: G.grid, act: () => jiggle(true) }, { label: 'Remove App', ic: G.minus, red: true, act: () => confirmRemove(b) });
    }
    return list;
  }
  function haptic(b, s) {
    closeHaptic(true);
    const L = loc(), ic = $('.ic', b) || b, r = L.rect(ic), W = screen.offsetWidth, H = screen.offsetHeight;
    const a = b.dataset.app;
    const bg = h('div', { class: 'iw-ht-bg' });
    const icon = h('div', { class: 'p-app-ic iw-ht-icon', 'aria-hidden': 'true' });
    icon.style.cssText = b.style.cssText;
    Object.assign(icon.style, { left: r.l + 'px', top: r.t + 'px', width: r.w + 'px', height: r.h + 'px' });
    const ci = ic.cloneNode(true); ci.style.width = r.w + 'px'; ci.style.height = r.h + 'px'; ci.style.margin = '0'; icon.append(ci);
    const above = r.t + r.h / 2 > H * .56;
    let items = quick(a, b); if (above) items = items.reverse();
    const menu = h('div', { class: 'iw-ht-menu', role: 'menu', 'aria-label': appName(a) + ' quick actions' },
      items.map(it => it === '-' ? h('div', { class: 'iw-sep' }) : h('button', { class: 'iw-mi' + (it.red ? ' red' : ''), type: 'button', role: 'menuitem', onclick: () => { closeHaptic(); setTimeout(it.act, 60); } }, h('span', {}, it.label), h('i', { html: it.ic || '' }))));
    const ov = h('div', { class: 'iw-ht', onclick: e => { if (e.target === ov || e.target === bg) closeHaptic(); } }, bg, icon, menu);
    screen.append(ov);
    const mw = Math.min(254, W - 24), mh = menu.offsetHeight;
    const left = r.l + r.w / 2 < W / 2 ? Math.max(12, r.l) : Math.min(W - 12 - mw, r.l + r.w - mw);
    const top = above ? Math.max(50, r.t - 12 - mh) : Math.min(H - mh - 20, r.t + r.h + 12);
    Object.assign(menu.style, { left: left + 'px', top: top + 'px', width: mw + 'px', transformOrigin: `${r.l + r.w / 2 - left}px ${above ? mh + 'px' : '0px'}` });
    stage.classList.add('iw-ht-open');
    requestAnimationFrame(() => ov.classList.add('in'));
    anim(icon, [{ transform: 'scale(1)' }, { transform: 'scale(1.09)' }], { duration: 420, easing: SPR, fill: 'forwards' });
    anim(menu, [{ transform: 'scale(.25)', opacity: 0 }, { transform: 'scale(1)', opacity: 1 }], { duration: 460, easing: SPR });
    b.classList.add('iw-lifted');
    ht = { ov, menu, icon, b };
    if (s && !s.mouse) {
      /* keep holding: jiggle mode. Slide onto an item and let go: that item. */
      const hold = setTimeout(() => { if (ht && ht.ov === ov && !ht.moved) { closeHaptic(true); jiggle(true); buzz(12); } }, 900);
      const mv = e => {
        if (e.pointerId !== s.pid) return;
        if (Math.hypot(e.clientX - s.x, e.clientY - s.y) > 12) { ht && (ht.moved = true); clearTimeout(hold); }
        const it = document.elementFromPoint(e.clientX, e.clientY), mi = it && it.closest('.iw-mi');
        $$('.iw-mi', menu).forEach(m => m.classList.toggle('hot', m === mi));
      };
      const upx = e => {
        if (e.pointerId !== s.pid) return;
        removeEventListener('pointermove', mv, true); removeEventListener('pointerup', upx, true); removeEventListener('pointercancel', upx, true); clearTimeout(hold);
        const hot = $('.iw-mi.hot', menu); if (hot && e.type === 'pointerup') { hot.classList.remove('hot'); hot.click(); }
      };
      addEventListener('pointermove', mv, true); addEventListener('pointerup', upx, true); addEventListener('pointercancel', upx, true);
    }
    const first = $('.iw-mi', menu); if (first && s && s.mouse === undefined) first.focus({ preventScroll: true });
  }
  function closeHaptic(fast) {
    if (!ht) return;
    const { ov, menu, icon, b } = ht; ht = null;
    stage.classList.remove('iw-ht-open'); b.classList.remove('iw-lifted');
    if (fast || calm()) { ov.remove(); return; }
    ov.classList.remove('in');
    menu.animate([{ transform: 'scale(1)', opacity: 1 }, { transform: 'scale(.3)', opacity: 0 }], { duration: 200, easing: 'cubic-bezier(.4,0,1,1)', fill: 'forwards' });
    icon.animate([{ transform: 'scale(1.09)' }, { transform: 'scale(1)' }], { duration: 260, easing: SOFT, fill: 'forwards' });
    setTimeout(() => ov.remove(), 270);
  }

  function jiggle(on) {
    if (on === jig()) return;
    closeHaptic(true);
    home.classList.toggle('iw-jiggle', on); stage.classList.toggle('iw-jig', on);
    $$('.iw-minus, .iw-jbar', screen).forEach(x => x.remove());
    if (on) {
      /* the first phone OS could only rearrange (no App Store yet): no minus badges, and the Home button ends it */
      [...grids(), dockEl()].forEach(c => iconsIn(c).forEach((b, i) => { b.style.setProperty('--j', i % 2 ? '1' : '-1'); if (id !== 'i2007') b.append(h('span', { class: 'iw-minus', role: 'button', 'aria-label': 'Remove ' + appName(b.dataset.app), html: '<i></i>' })); }));
      if (id !== 'i2007') screen.append(h('div', { class: 'iw-jbar', onpointerdown: e => e.stopPropagation() },
        ISL.has(id) ? h('button', { class: 'iw-jbtn iw-jplus', type: 'button', 'aria-label': 'Open App Library', onclick: () => { const p = $('.p-pages', home); if (p && p._go) p._go(99); } }, h('i', { html: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg>' })) : h('span'),
        h('button', { class: 'iw-jbtn iw-jdone', type: 'button', onclick: () => jiggle(false) }, 'Done')));
      sfx('tap');
    } else { save(); }
  }
  function jiggleWiring() {
    /* in jiggle mode: taps never open apps; the minus removes; empty space ends it; icons drag */
    home.addEventListener('click', e => {
      if (!jig()) return;
      const m = e.target.closest('.iw-minus');
      e.stopPropagation(); e.preventDefault();
      if (m) { confirmRemove(m.closest('.p-app-ic')); return; }
      if (!e.target.closest('.p-app-ic, .p-dock, .p-dots, .iw-lib, .p-widgets, .wg') && MODERN.has(id)) jiggle(false);
    }, true);
    home.addEventListener('pointerdown', e => {
      if (!jig() || e.button > 0) return;
      const b = e.target.closest('.p-app-ic[data-app]');
      if (!b || e.target.closest('.iw-minus') || !b.parentElement.matches('.p-pages > .p-grid, .p-dock')) return;
      e.stopPropagation();
      dragIcon(b, e);
    }, true);
  }
  function flip(els, mutate) {
    const L = loc(), before = new Map(els.map(s => [s, s.getBoundingClientRect()]));
    mutate();
    if (calm()) return;
    els.forEach(s => {
      if (!s.isConnected || s.classList.contains('iw-hole')) return;
      const a = before.get(s), n = s.getBoundingClientRect(), dx = (a.left - n.left) * L.k, dy = (a.top - n.top) * L.k;
      if (Math.abs(dx) + Math.abs(dy) > .5) s.animate([{ translate: `${dx}px ${dy}px` }, { translate: '0px 0px' }], { duration: 420, easing: SOFT });
    });
  }
  function dragIcon(b, e) {
    const L = loc(), r = L.rect(b), x0 = e.clientX, y0 = e.clientY, pid = e.pointerId, pages = $('.p-pages', home);
    let ghost = null, edgeT = 0, edgeDir = 0;
    const where = (cx, cy) => {
      const d = dockEl(), dr = d && d.getBoundingClientRect();
      if (dr && cy >= dr.top - 8 && cy <= dr.bottom + 8) return d;
      return grids().find(g => { const gr = g.getBoundingClientRect(); return cx >= gr.left && cx <= gr.right; }) || null;
    };
    const place = (cx, cy) => {
      const c = where(cx, cy); if (!c) return;
      const cands = iconsIn(c).filter(x => x !== b);
      if (c.matches('.p-dock') && b.parentElement !== c && cands.length >= 4) return;
      let ref;
      if (!cands.length) ref = null;
      else {
        /* layout positions (offsetLeft/Top), not the moving FLIP rectangles, so the hole never flaps back and forth */
        const cr = c.getBoundingClientRect(), k = loc().k, px = (cx - cr.left) * k + c.scrollLeft, py = (cy - cr.top) * k;
        const mid = x => [x.offsetLeft + x.offsetWidth / 2, x.offsetTop + x.offsetHeight / 2];
        const op = x => x.offsetParent === c ? [0, 0] : [c.offsetLeft, c.offsetTop];
        let best = null, bd = 1e9;
        cands.forEach(x => { const [mx, my] = mid(x), [ox, oy] = op(x), d = Math.hypot(mx - ox - px, my - oy - py); if (d < bd) { bd = d; best = x; } });
        if (bd > best.offsetWidth * .8 && b.parentElement === c) return;
        const [bx] = mid(best), [ox] = op(best);
        ref = px > bx - ox ? best.nextElementSibling : best;
        if (ref && !ref.matches('.p-app-ic')) ref = null;
      }
      if (b.parentElement === c && (b.nextElementSibling === ref || ref === b)) return;
      const sibs = [...new Set([...iconsIn(c), ...iconsIn(b.parentElement)])];
      flip(sibs, () => c.insertBefore(b, ref));
    };
    const mv = ev => {
      if (ev.pointerId !== pid) return;
      const dx = (ev.clientX - x0) * L.k, dy = (ev.clientY - y0) * L.k;
      if (!ghost) {
        if (Math.hypot(dx, dy) < 7) return;
        ghost = b.cloneNode(true); ghost.classList.add('iw-ghost'); ghost.removeAttribute('data-app');
        const m = ghost.querySelector('.iw-minus'); if (m) m.remove();
        Object.assign(ghost.style, { left: r.l + 'px', top: r.t + 'px', width: r.w + 'px', height: r.h + 'px' });
        screen.append(ghost); b.classList.add('iw-hole'); buzz(6);
      }
      ev.preventDefault();
      ghost.style.transform = `translate(${dx}px, ${dy}px) scale(1.12)`;
      place(ev.clientX, ev.clientY);
      const sr = screen.getBoundingClientRect(), dir = ev.clientX < sr.left + 22 ? -1 : ev.clientX > sr.right - 22 ? 1 : 0;
      if (dir !== edgeDir) { edgeDir = dir; clearTimeout(edgeT); if (dir && pages && pages._go) edgeT = setTimeout(function go() { const i = Math.round(pages.scrollLeft / pages.clientWidth) + dir; if (i >= 0 && i < grids().length) { pages._go(i); edgeT = setTimeout(go, 900); } }, 600); }
    };
    const up = ev => {
      if (ev.pointerId !== pid) return;
      removeEventListener('pointermove', mv, true); removeEventListener('pointerup', up, true); removeEventListener('pointercancel', up, true);
      clearTimeout(edgeT);
      if (!ghost) return;
      const eat = ce => { ce.stopPropagation(); ce.preventDefault(); }; addEventListener('click', eat, true); setTimeout(() => removeEventListener('click', eat, true), 350);
      const g = ghost, n = loc().rect(b);
      const done = () => { g.remove(); b.classList.remove('iw-hole'); };
      if (calm()) done();
      else g.animate([{ transform: g.style.transform }, { transform: `translate(${n.l - r.l}px, ${n.t - r.t}px) scale(1)` }], { duration: 380, easing: SOFT, fill: 'forwards' }).onfinish = done;
      save();
    };
    addEventListener('pointermove', mv, { capture: true, passive: false }); addEventListener('pointerup', up, true); addEventListener('pointercancel', up, true);
  }
  function confirmRemove(b) {
    if (!b) return;
    const a = b.dataset.app, n = appName(a);
    if (ISL.has(id)) alertBox(`Remove “${n}”?`, 'Removing from Home Screen will keep the app in your App Library.', [
      ['Delete App', 'red', () => { removeIcon(b); A.toast(`${n} is built in: kept in App Library`); }], ['Remove from Home Screen', '', () => removeIcon(b)], ['Cancel', 'bold']]);
    else alertBox(`Delete “${n}”?`, 'It stays searchable: swipe down on the Home Screen to find it and add it back.', [['Cancel', 'bold'], ['Delete', 'red', () => removeIcon(b)]]);
  }
  function removeIcon(b) {
    const c = b.parentElement, a = b.dataset.app;
    hidden.add(a);
    const go = () => { flip(iconsIn(c).filter(x => x !== b), () => b.remove()); save(); sfx('trash'); };
    if (calm()) go(); else b.animate([{ transform: 'scale(1)', opacity: 1 }, { transform: 'scale(.2)', opacity: 0 }], { duration: 240, easing: 'cubic-bezier(.4,0,.8,.6)', fill: 'forwards' }).onfinish = go;
  }
  function alertBox(title, msg, btns) {
    const box = h('div', { class: 'iw-alert-card' + (btns.length > 2 ? ' stack' : ''), role: 'alertdialog', 'aria-label': title },
      h('div', { class: 'iw-alert-txt' }, h('b', {}, title), h('p', {}, msg)),
      h('div', { class: 'iw-alert-btns' }, btns.map(([l, cls, fn]) => h('button', { class: cls || '', type: 'button', onclick: () => { close(); if (fn) setTimeout(fn, 120); } }, l))));
    const ov = h('div', { class: 'iw-alert' }, box);
    const close = () => { ov.classList.remove('in'); setTimeout(() => ov.remove(), 220); };
    screen.append(ov); requestAnimationFrame(() => ov.classList.add('in'));
    anim(box, [{ transform: 'scale(1.18)', opacity: 0 }, { transform: 'scale(1)', opacity: 1 }], { duration: 380, easing: SOFT });
    const def = $$('button', box).find(x => x.classList.contains('bold')) || $('button', box); if (def) def.focus({ preventScroll: true });
  }

  /* ================= Spotlight ================= */
  const Spot = { el: null,
    open(q) {
      if (this.el || !live()) return;
      if (jig()) jiggle(false);
      closeHaptic(true);
      const top = id === 'i2017';
      const inp = h('input', { class: 'iw-sq', type: 'search', placeholder: 'Search', 'aria-label': 'Search', autocomplete: 'off', enterkeyhint: 'go', spellcheck: 'false' });
      const field = h('label', { class: 'iw-sfield' }, h('i', { html: G.search }), inp, h('button', { class: 'iw-smic', type: 'button', 'aria-label': 'Clear', html: G.x, onclick: e => { e.preventDefault(); inp.value = ''; fill(); inp.focus(); } }));
      const res = h('div', { class: 'iw-sres' });
      const wall = $('.p-wall'), bg = h('div', { class: 'iw-sbg' });
      if (wall) { const cs = getComputedStyle(wall); bg.style.backgroundImage = cs.backgroundImage; bg.style.backgroundColor = cs.backgroundColor; bg.style.backgroundSize = cs.backgroundSize; bg.style.backgroundPosition = cs.backgroundPosition; }
      const el = h('div', { class: 'iw-spot' + (top ? ' top' : ''), role: 'dialog', 'aria-label': 'Search' }, bg, h('div', { class: 'iw-sbody' }, top ? [h('div', { class: 'iw-shead' }, field, h('button', { class: 'iw-scancel', type: 'button', onclick: () => this.close() }, 'Cancel')), res] : [res, field]));
      this.el = el; this.inp = inp;
      const fill = () => this.fill(res, inp.value);
      inp.addEventListener('input', fill);
      inp.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); const f = $('.iw-sres [data-go]', el); if (f) f.click(); } if (e.key === 'Escape') { e.stopPropagation(); this.close(); } });
      el.addEventListener('click', e => { if (e.target === el || e.target === bg || e.target.classList.contains('iw-sbody') || e.target === res) this.close(); });
      let y0 = null;
      res.addEventListener('pointerdown', e => { y0 = res.scrollTop <= 0 ? e.clientY : null; });
      res.addEventListener('pointerup', e => { if (y0 != null && (top ? e.clientY - y0 < -70 : e.clientY - y0 > 90)) this.close(); y0 = null; });
      screen.append(el);
      if (q) inp.value = q;
      fill();
      stage.classList.add('iw-spot-open');
      requestAnimationFrame(() => el.classList.add('in'));
      sfx('tap');
      setTimeout(() => { if (this.inp === inp) inp.focus({ preventScroll: true }); }, calm() ? 0 : 220);
    },
    close() {
      const el = this.el; if (!el) return; this.el = null; this.inp = null;
      el.classList.remove('in'); stage.classList.remove('iw-spot-open');
      setTimeout(() => el.remove(), calm() ? 0 : 300);
    },
    row(icon, title, sub, fn, extra, cls) {
      return h('button', { class: 'iw-srow ' + (cls || ''), type: 'button', 'data-go': '1', onclick: () => fn() }, icon, h('span', { class: 'iw-st' }, h('b', {}, title), sub ? h('small', {}, sub) : null), extra || null);
    },
    appTile(a) {
      const b = h('button', { class: 'iw-stile', type: 'button', 'data-go': '1', 'aria-label': appName(a) }, this.ic(a), h('span', {}, appName(a)));
      b.onclick = () => this.launch(a, b);
      return b;
    },
    ic(a) {
      const src = $(`.p-app-ic[data-app="${a}"] .ic`, home) || $(`.iw-lib .p-app-ic[data-app="${a}"] .ic`, home);
      const w = h('span', { class: 'p-app-ic iw-sic' }); w.style.setProperty('--c', getCol(a));
      w.append(src ? src.cloneNode(true) : h('span', { class: 'ic', html: `<i class="art">${A.ICON[a]}</i><i class="gl">${A.GLYPH[a] || A.ICON[a]}</i>` }));
      return w;
    },
    launch(a, from) { const f = from && $('.iw-sic', from); this.close(); A.Phone.open(a, null, f || null); },
    fill(res, raw) {
      const q = raw.trim().toLowerCase(), out = [], P = A.Phone;
      const sec = (t, ...k) => out.push(h('section', { class: 'iw-ssec' }, h('h4', {}, t), h('div', { class: 'iw-scard' }, ...k)));
      const apps = A.sortedApps ? A.sortedApps() : Object.keys(A.APPS);
      const glyph = (g, c) => h('span', { class: 'iw-sg', style: `--g:${c}`, html: g });
      if (!q) {
        const rec = (A.store.get('recentApps', []) || []).filter(a => A.APPS[a]);
        const sug = [...new Set([...rec, 'messages', 'photos', 'music', 'settings', 'camera', 'weather', 'mail', 'notepad'])].filter(a => A.APPS[a] && apps.includes(a)).slice(0, 8);
        out.push(h('section', { class: 'iw-ssec' }, h('h4', {}, 'Siri Suggestions'), h('div', { class: 'iw-stiles' }, sug.map(a => this.appTile(a)))));
        const rows = [];
        if (ISL.has(id)) {
          rows.push(this.row(glyph(G.timer, '#ff9f0a'), 'Start a 5-minute timer', 'Clock', () => { this.close(); Live.timer(300); }));
          rows.push(this.row(glyph(Live.playing() ? G.pause : G.play, '#ff375f'), Live.playing() ? 'Pause ErrorOS Radio' : 'Play ErrorOS Radio', 'Music', () => { this.close(); Live.music(); }));
        } else rows.push(this.row(glyph(G.timer, '#ff9f0a'), 'Open Timer', 'Clock', () => this.launch('clock')));
        rows.push(this.row(glyph(G.torch, '#5e5ce6'), torchOn() ? 'Turn off Torch' : 'Turn on Torch', 'Control Centre', () => { this.close(); toggleTile('torch'); }));
        rows.push(this.row(glyph(G.shot, '#30b0c7'), 'Take a screenshot', 'Shortcut', () => { this.close(); setTimeout(Shot.take, 380); }));
        sec('Suggestions', ...rows);
        res.replaceChildren(...out); return;
      }
      /* calculator */
      const ex = raw.replace(/×/g, '*').replace(/÷/g, '/').replace(/,/g, '.').trim();
      if (/^[\d\s.+\-*/()]+$/.test(ex) && /\d\s*[+\-*/]\s*[\d(]/.test(ex)) {
        let v = null; try { v = Function('"use strict";return (' + ex + ')')(); } catch (_) { v = null; }
        if (typeof v === 'number' && isFinite(v)) {
          const s = String(Math.round(v * 1e10) / 1e10);
          sec('Calculator', this.row(glyph(G.calc, '#ff9f0a'), '= ' + s, raw.trim(), () => { try { navigator.clipboard.writeText(s); } catch (_) { /* blocked */ } A.store.set('iw.calc', s); A.toast('Copied ' + s); }, null, 'iw-calc'));
        }
      }
      /* timers */
      const tm = q.match(/^(?:set (?:a )?)?timer(?: for)?\s*(\d+)?\s*(m|min|mins|minutes|s|sec|seconds)?$|^(\d+)\s*(m|min|mins|minutes|s|sec|seconds)(?: timer)?$/);
      if (tm) {
        const n = +(tm[1] || tm[3] || 5), unit = tm[2] || tm[4] || 'min', secs = /^s/.test(unit) ? n : n * 60;
        if (secs > 0 && secs <= 86400) sec('Clock', this.row(glyph(G.timer, '#ff9f0a'), `Start ${secs >= 60 ? Math.round(secs / 60) + '-minute' : secs + '-second'} timer`, 'Timer', () => { this.close(); if (ISL.has(id)) Live.timer(secs); else P.open('clock'); }));
      }
      /* apps (the top hit first) */
      const hits = apps.filter(a => appName(a).toLowerCase().includes(q) || a.includes(q)).sort((x, y) => (appName(y).toLowerCase().startsWith(q) ? 1 : 0) - (appName(x).toLowerCase().startsWith(q) ? 1 : 0));
      if (hits.length) {
        const [t, ...more] = hits;
        sec('Top Hit', this.row(this.ic(t), appName(t), hidden.has(t) ? 'In App Library' : 'Application', () => this.launch(t, res.querySelector('.iw-tophit')), hidden.has(t) ? h('span', { class: 'iw-sadd', role: 'button', 'aria-label': 'Add to Home Screen', onclick: e => { e.stopPropagation(); restoreApp(t); this.fill(res, raw); } }, 'Add') : null, 'iw-tophit'));
        if (more.length) out.push(h('section', { class: 'iw-ssec' }, h('h4', {}, 'Apps'), h('div', { class: 'iw-stiles' }, more.slice(0, 8).map(a => this.appTile(a)))));
      }
      /* settings: live switches for the radios */
      const SW = [['wifi', 'Wi-Fi', G.wifi, '#0a84ff'], ['bt', 'Bluetooth', G.bt, '#0a84ff'], ['plane', 'Airplane Mode', G.plane, '#ff9f0a'], ['torch', 'Torch', G.torch, '#5e5ce6']];
      const sws = SW.filter(([k, l]) => l.toLowerCase().includes(q) || (q.length > 2 && k.startsWith(q))).map(([k, l, g, c]) => {
        const on = tileOn(k), s = h('span', { class: 'iw-switch' + (on ? ' on' : ''), role: 'switch', 'aria-checked': String(on) });
        return this.row(glyph(g, c), l, 'Settings', () => { toggleTile(k); const v = tileOn(k); s.classList.toggle('on', v); s.setAttribute('aria-checked', String(v)); }, s);
      });
      const SET = ['Brightness', 'Wallpaper', 'Display', 'Sounds', 'Battery', 'Notifications', 'Privacy', 'General', 'About'].filter(x => x.toLowerCase().startsWith(q)).map(x => this.row(glyph(G.gear, '#8e8e93'), x, 'Settings', () => this.launch('settings')));
      if (sws.length || SET.length) sec('Settings', ...sws, ...SET);
      /* web */
      sec('Search the Web', ...[raw.trim(), raw.trim() + ' news', raw.trim() + ' meaning'].map((t, i) => this.row(glyph(i ? G.search : G.globe, '#0a84ff'), t, i ? null : 'Search the web', () => { this.close(); web(t); })));
      res.replaceChildren(...out);
    },
  };
  function web(q) {
    A.Phone.open('browser');
    setTimeout(() => { const v = $('.p-appview[data-app="browser"]'), i = v && v.querySelector('.seekr-q'); if (i) { i.value = q; const f = i.closest('form'); if (f && f.requestSubmit) f.requestSubmit(); } }, 120);
  }
  const tileOn = k => { const t = $(`.p-cc [data-k="${k}"]`) || $(`[data-k="${k}"]`); return !!(t && t.classList.contains('on')); };
  const torchOn = () => tileOn('torch') || !!$('.p-torch.on');
  function toggleTile(k) { const t = $(`.p-cc [data-k="${k}"]`); if (t) t.click(); else if (k === 'torch') { const lt = $('.p-lock-act.la-left'); if (lt) { lt._iwOk = 1; lt.click(); lt._iwOk = 0; } } }
  function spotWiring() {
    let sw = null;
    home.addEventListener('pointerdown', e => {
      if (jig() || e.button > 0 || Spot.el || e.target.closest('.p-dock, input, .p-dots, .iw-lib')) { sw = null; return; }
      const L = loc(); if (L.y(e.clientY) < 52) return;
      sw = { x: e.clientX, y: e.clientY, pid: e.pointerId };
    });
    addEventListener('pointermove', e => {
      if (!sw || e.pointerId !== sw.pid || !live()) return;
      const dx = e.clientX - sw.x, dy = e.clientY - sw.y;
      if (Math.abs(dx) > 24 && Math.abs(dx) > Math.abs(dy)) { sw = null; return; }
      if (dy > 46 && dy > Math.abs(dx) * 1.4) { sw = null; if (!ht && !jig() && stage.classList.contains('on-home')) { Spot.open(); const eat = ce => { ce.stopPropagation(); ce.preventDefault(); }; addEventListener('click', eat, true); setTimeout(() => removeEventListener('click', eat, true), 350); } }
    }, true);
    addEventListener('pointerup', () => { sw = null; }, true);
    const ps = $('.p-search', home);
    if (ps) ps.addEventListener('click', e => { if (!live()) return; e.stopImmediatePropagation(); e.preventDefault(); Spot.open(); }, true);
  }

  /* ================= Face ID and the lock screen buttons ================= */
  function faceId() {
    const lock = $('.p-lock'), top = lock && $('.p-lock-top', lock); if (!top) return;
    top.innerHTML = PADLOCK + (ISL.has(id) ? '' : FACEID); top.classList.add('iw-pl');
    let busy = false, timers = [];
    const later = (f, ms) => timers.push(setTimeout(f, ms));
    const run = () => {
      if (busy || !live() || !stage.classList.contains('on-lock') || top.classList.contains('iw-open')) return;
      busy = true;
      if (calm()) { top.classList.add('iw-open'); busy = false; return; }
      if (ISL.has(id) && island) {
        let g = $('.iw-fid', island); if (!g) { g = h('span', { class: 'iw-fid', html: FACEID }); island.append(g); }
        island.classList.remove('iw-fid-ok'); island.classList.add('iw-fidon');
        later(() => island.classList.add('iw-fid-ok'), 950);
        later(() => { island.classList.remove('iw-fidon'); top.classList.add('iw-open'); buzz(6); }, 1550);
        later(() => { island.classList.remove('iw-fid-ok'); busy = false; }, 2200);
      } else {
        top.classList.add('iw-scan');
        later(() => top.classList.add('iw-scan-ok'), 900);
        later(() => { top.classList.remove('iw-scan', 'iw-scan-ok'); top.classList.add('iw-open'); busy = false; buzz(6); }, 1450);
      }
    };
    const reset = () => { timers.forEach(clearTimeout); timers = []; busy = false; top.classList.remove('iw-open', 'iw-scan', 'iw-scan-ok'); if (island) island.classList.remove('iw-fidon', 'iw-fid-ok'); };
    let was = stage.classList.contains('on-lock');
    new MutationObserver(() => {
      const now = stage.classList.contains('on-lock') && screen.isConnected;
      if (now && !was) { reset(); setTimeout(run, 650); }
      if (!now && was && island) { timers.forEach(clearTimeout); island.classList.remove('iw-fidon', 'iw-fid-ok'); busy = false; }
      was = now;
    }).observe(stage, { attributes: true, attributeFilter: ['class'] });
    lock.addEventListener('pointerdown', e => { if (!e.target.closest('button')) run(); });
    if (was) setTimeout(run, 900);
  }
  function lockButtons() {
    $$('.p-lock-act').forEach(btn => {
      let t = 0;
      btn.addEventListener('click', e => { if (btn._iwOk || e.detail === 0) return; e.stopImmediatePropagation(); e.preventDefault(); if (!calm()) btn.animate([{ scale: '1' }, { scale: '1.06' }, { scale: '1' }], { duration: 260, easing: SOFT }); }, true);
      btn.addEventListener('pointerdown', e => {
        if (e.button > 0) return;
        btn.classList.add('iw-press'); clearTimeout(t);
        t = setTimeout(() => { btn.classList.remove('iw-press'); btn._iwOk = 1; btn.click(); btn._iwOk = 0; buzz(14); sfx('tap'); if (!calm()) btn.animate([{ scale: '1.32' }, { scale: '1' }], { duration: 520, easing: SPR }); }, 420);
      });
      const off = () => { clearTimeout(t); btn.classList.remove('iw-press'); };
      btn.addEventListener('pointerup', off); btn.addEventListener('pointerleave', off); btn.addEventListener('pointercancel', off);
      btn.addEventListener('contextmenu', e => e.preventDefault());
    });
  }

  /* ================= Notification Centre: swipe away, a stacked group ================= */
  function ncWiring() {
    const nc = $('.p-nc'), list = nc && $('.p-notifs', nc); if (!list) return;
    const mk = (a, title, text, when) => {
      const n = h('button', { class: 'p-notif', type: 'button', html: `<span class="pn-ic">${A.GLYPH[a] || A.ICON[a]}</span>` },
        h('span', { class: 'pn-body' }, h('span', { class: 'pn-head' }, h('small', { class: 'pn-app' }, appName(a)), h('small', { class: 'pn-when' }, when)), h('b', {}, title), h('span', { class: 'pn-text' }, text)));
      n.style.setProperty('--c', getCol(a));
      if (id === 'i2017') $('.pn-ic', n).innerHTML = A.ICON[a];
      n.onclick = () => { if (grp.classList.contains('open')) A.Phone.open(a); };
      return n;
    };
    const grp = h('div', { class: 'iw-grp' },
      h('div', { class: 'iw-ghead' }, h('b', {}, 'Messages'), h('button', { type: 'button', class: 'iw-gless', onclick: e => { e.stopPropagation(); setGroup(false); } }, 'Show less'), h('button', { type: 'button', class: 'iw-gx', 'aria-label': 'Clear group', html: G.x, onclick: e => { e.stopPropagation(); dismiss(grp); } })),
      mk('messages', 'Alex', 'Are we still on for tonight? 🍜', '2m ago'), mk('messages', 'Sam', 'Sent you the photos from the trip.', '9m ago'), mk('messages', 'Robin', 'Ha, that era picker is great.', '24m ago'));
    grp.append(h('span', { class: 'iw-gcount', 'aria-hidden': 'true' }, '2 more notifications'));
    const title = $('.pn-title', list); if (title) title.after(grp); else list.prepend(grp);
    const setGroup = on => {
      if (on === grp.classList.contains('open')) return;
      flip([...$$('.p-notif', list), ...$$('.iw-grp', list)].filter(x => x !== grp), () => grp.classList.toggle('open', on));
      if (!calm()) $$(':scope > .p-notif', grp).forEach((n, i) => i && n.animate([{ transform: `translateY(${-62 * i}px) scale(${1 - .05 * i})`, opacity: .5 }, { transform: 'none', opacity: 1 }], { duration: 480, easing: SPR, delay: i * 25 }));
    };
    grp.addEventListener('click', e => { if (!grp.classList.contains('open')) { e.stopPropagation(); e.preventDefault(); setGroup(true); } }, true);
    const dismiss = el => {
      const others = [...list.children].filter(x => x !== el);
      const go = () => { flip(others, () => el.remove()); if (!$('.p-notif', list)) { const c = h('div', { class: 'iw-nonotif' }, 'No Older Notifications'); list.append(c); } };
      if (calm()) go(); else el.animate([{ transform: el.style.transform || 'none', opacity: 1 }, { transform: 'translateX(-115%)', opacity: 0 }], { duration: 240, easing: 'cubic-bezier(.3,0,.8,.4)', fill: 'forwards' }).onfinish = go;
      sfx('tap');
    };
    let d = null, eat = false;
    list.addEventListener('pointerdown', e => {
      const el = e.target.closest('.iw-grp:not(.open), .p-notif'); if (!el || e.button > 0 || e.target.closest('.iw-ghead')) return;
      const card = el.closest('.iw-grp:not(.open)') || el;
      d = { card, x: e.clientX, y: e.clientY, pid: e.pointerId, on: false, pts: [[performance.now(), e.clientX]] };
    });
    list.addEventListener('pointermove', e => {
      if (!d || e.pointerId !== d.pid) return;
      const k = loc().k, dx = (e.clientX - d.x) * k, dy = e.clientY - d.y;
      if (!d.on) { if (Math.abs(dx) < 10 || Math.abs(dx) < Math.abs(dy) * 1.2) { if (Math.abs(dy) > 12) d = null; return; } d.on = true; try { d.card.setPointerCapture(d.pid); } catch (_) { /* gone */ } }
      d.dx = dx; d.pts.push([performance.now(), e.clientX]); if (d.pts.length > 6) d.pts.shift();
      d.card.style.transition = 'none';
      d.card.style.transform = `translateX(${dx < 0 ? dx : 40 * (1 - 1 / (dx / 120 + 1))}px)`;
    });
    const end = e => {
      if (!d || e.pointerId !== d.pid) return;
      const s = d; d = null; if (!s.on) return;
      eat = true; setTimeout(() => { eat = false; }, 300);
      const p = s.pts, v = p.length > 1 ? (p[p.length - 1][1] - p[0][1]) / Math.max(16, p[p.length - 1][0] - p[0][0]) : 0;
      s.card.style.transition = '';
      if (s.dx < -s.card.offsetWidth * .42 || v < -.7) dismiss(s.card);
      else { const from = s.card.style.transform; s.card.style.transform = ''; if (!calm()) s.card.animate([{ transform: from }, { transform: 'none' }], { duration: 460, easing: SPR }); }
    };
    list.addEventListener('pointerup', end); list.addEventListener('pointercancel', end);
    list.addEventListener('click', e => { if (eat) { e.stopPropagation(); e.preventDefault(); eat = false; } }, true);
  }

  /* ================= Dynamic Island live activities (2025, 2027) ================= */
  const TRACKS = [
    { t: 'Golden Hour', a: 'ErrorOS Radio', art: ['#ff9a5a', '#ff3d77'], bpm: 92, prog: [[48, 55, 60, 64], [45, 52, 57, 60], [41, 48, 53, 57], [43, 50, 55, 59]], len: 204 },
    { t: 'Night Drive', a: 'Glass Echo', art: ['#5b6cff', '#b55bff'], bpm: 104, prog: [[45, 52, 57, 60], [41, 48, 53, 60], [48, 55, 60, 64], [43, 50, 55, 62]], len: 187 },
    { t: 'Paper Planes', a: 'The Pixels', art: ['#2fd1a6', '#2f8bff'], bpm: 116, prog: [[50, 57, 62, 66], [47, 54, 59, 62], [43, 50, 55, 59], [45, 52, 57, 61]], len: 172 },
  ];
  const Radio = { ac: null, out: null, iv: 0, step: 0, next: 0, vol: .6,
    start(tr) {
      try { if (!this.ac) { const AC = window.AudioContext || window.webkitAudioContext; this.ac = new AC(); this.out = this.ac.createGain(); const lp = this.ac.createBiquadFilter(); lp.frequency.value = 2400; this.out.connect(lp); lp.connect(this.ac.destination); } } catch (_) { return; }
      this.ac.resume && this.ac.resume();
      this.tr = tr; this.setVol(this.vol); this.step = 0; this.next = this.ac.currentTime + .05;
      clearInterval(this.iv); this.iv = setInterval(() => this.sched(), 60);
    },
    stop() { clearInterval(this.iv); this.iv = 0; if (this.out && this.ac) this.out.gain.setTargetAtTime(0, this.ac.currentTime, .05); },
    setVol(v) { this.vol = v; if (this.out && this.iv !== -1 && this.ac) this.out.gain.setTargetAtTime(.11 * v * v, this.ac.currentTime, .04); },
    note(m, t, dur, g, type) {
      const ac = this.ac, o = ac.createOscillator(), e = ac.createGain();
      o.type = type || 'sine'; o.frequency.value = 440 * Math.pow(2, (m - 69) / 12);
      e.gain.setValueAtTime(0, t); e.gain.linearRampToValueAtTime(g, t + .015); e.gain.exponentialRampToValueAtTime(.0005, t + dur);
      o.connect(e); e.connect(this.out); o.start(t); o.stop(t + dur + .05);
    },
    sched() {
      if (!this.ac) return;
      const spb = 60 / this.tr.bpm / 2;
      while (this.next < this.ac.currentTime + .25) {
        const bar = Math.floor(this.step / 8) % 4, ch = this.tr.prog[bar], i = this.step % 8;
        if (i === 0) { this.note(ch[0] - 12, this.next, spb * 7, .5, 'triangle'); ch.slice(1).forEach(m => this.note(m, this.next, spb * 8, .07, 'triangle')); }
        const arp = [1, 2, 3, 2, 1, 3, 2, 3][i];
        this.note(ch[arp] + 12, this.next, spb * 2.2, .16);
        this.next += spb; this.step++;
      }
    },
  };
  /* the activity state survives era switches; only island eras show it */
  const LA = { music: null, timer: null, order: [], done: null };
  const Live = {
    playing: () => !!(LA.music && LA.music.playing),
    music(force) {
      const m = LA.music || (LA.music = { tk: 0, pos: 0, playing: false, at: 0 });
      const play = force != null ? force : !m.playing;
      if (play && !m.playing) { m.at = performance.now() - m.pos * 1000; m.playing = true; Radio.start(TRACKS[m.tk]); }
      else if (!play && m.playing) { m.pos = (performance.now() - m.at) / 1000; m.playing = false; Radio.stop(); }
      bump('music'); syncCC(); render();
    },
    skip(k) { const m = LA.music; if (!m) return; m.tk = (m.tk + k + TRACKS.length) % TRACKS.length; m.pos = 0; m.at = performance.now(); if (m.playing) Radio.start(TRACKS[m.tk]); syncCC(); render(); },
    stopMusic() { if (LA.music && LA.music.playing) Radio.stop(); LA.music = null; LA.order = LA.order.filter(x => x !== 'music'); syncCC(); render(); },
    timer(secs) { LA.done = null; LA.timer = { end: Date.now() + secs * 1000, total: secs * 1000, left: secs * 1000, paused: false }; bump('timer'); render(); sfx('tap'); if (live() && !calm()) { expand(); setTimeout(collapse, 1600); } },
    pauseTimer() { const t = LA.timer; if (!t) return; if (t.paused) { t.end = Date.now() + t.left; t.paused = false; } else { t.left = Math.max(0, t.end - Date.now()); t.paused = true; } render(); },
    cancelTimer() { LA.timer = null; LA.done = null; LA.order = LA.order.filter(x => x !== 'timer'); collapse(); render(); },
  };
  const bump = k => { LA.order = [k, ...LA.order.filter(x => x !== k)]; };
  let tickIv = 0, la = null, bub = null;
  const fmt = ms => { const s = Math.max(0, Math.ceil(ms / 1000)), hh = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), ss = s % 60; return (hh ? hh + ':' + String(m).padStart(2, '0') : m) + ':' + String(ss).padStart(2, '0'); };
  const mmss = s => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');
  const timeLeft = () => { const t = LA.timer; return !t ? 0 : t.paused ? t.left : t.end - Date.now(); };
  function islandLive() {
    island = $('.island'); if (!island) return;
    la = h('div', { class: 'iw-la' }); island.append(la);
    bub = h('button', { class: 'iw-bub', type: 'button', 'aria-label': 'Other live activity', onclick: e => { e.stopPropagation(); if (LA.order.length > 1) { LA.order.push(LA.order.shift()); render(); } } });
    screen.append(bub);
    island.setAttribute('role', 'button'); island.tabIndex = -1;
    let lp = 0, held = false;
    island.addEventListener('pointerdown', e => { if (!island.classList.contains('iw-live') || island.classList.contains('iw-exp')) return; held = false; lp = setTimeout(() => { held = true; buzz(10); expand(); }, 380); });
    island.addEventListener('pointerup', () => clearTimeout(lp));
    island.addEventListener('click', e => {
      if (!island.classList.contains('iw-live')) return;
      e.stopPropagation();
      if (held) { held = false; return; }
      if (!island.classList.contains('iw-exp')) expand();
    });
    island.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && island.classList.contains('iw-live')) { e.preventDefault(); island.classList.contains('iw-exp') ? collapse() : expand(); } });
    screen.addEventListener('pointerdown', e => { if (island.classList.contains('iw-exp') && !island.contains(e.target)) { collapse(); const eat = ce => { ce.stopPropagation(); ce.preventDefault(); }; addEventListener('click', eat, true); setTimeout(() => removeEventListener('click', eat, true), 400); } }, true);
    render();
  }
  function expand() { if (!island || !island.classList.contains('iw-live')) return; island.classList.add('iw-exp'); island.classList.remove('wide'); sfx('tap'); render(); }
  function collapse() { if (island) island.classList.remove('iw-exp'); }
  function render() {
    if (!island || !island.isConnected || !la) { ticking(); return; }
    const act = LA.done ? 'done' : LA.order[0];
    island.classList.toggle('iw-live', !!act);
    island.tabIndex = act ? 0 : -1;
    if (!act) { la.replaceChildren(); island.classList.remove('iw-exp'); island.removeAttribute('data-la'); bub.hidden = true; ticking(); return; }
    island.dataset.la = act;
    const ctl = (g, label, fn, cls) => h('button', { class: 'iw-lb ' + (cls || ''), type: 'button', 'aria-label': label, html: g, onclick: e => { e.stopPropagation(); fn(); } });
    if (act === 'music') {
      const m = LA.music, tr = TRACKS[m.tk], art = () => h('span', { class: 'iw-art', style: `background:linear-gradient(135deg,${tr.art[0]},${tr.art[1]})`, html: G.music });
      const eq = () => h('span', { class: 'iw-eq' + (m.playing ? ' on' : '') }, h('i'), h('i'), h('i'), h('i'), h('i'));
      la.replaceChildren(
        h('span', { class: 'iw-cl' }, art()), h('span', { class: 'iw-cr' }, eq()),
        h('div', { class: 'iw-x iw-xm' },
          h('div', { class: 'iw-xtop', onclick: e => { e.stopPropagation(); collapse(); A.Phone.open('music'); } }, art(), h('span', { class: 'iw-xt' }, h('b', {}, tr.t), h('small', {}, tr.a)), eq()),
          h('div', { class: 'iw-prog' }, h('small', { class: 'iw-pc' }, '0:00'), h('span', { class: 'iw-bar' }, h('i')), h('small', { class: 'iw-pr' }, '-' + mmss(tr.len))),
          h('div', { class: 'iw-ctl' }, ctl(G.prev, 'Previous', () => Live.skip(-1)), ctl(m.playing ? G.pause : G.play, m.playing ? 'Pause' : 'Play', () => Live.music(), 'big'), ctl(G.next, 'Next', () => Live.skip(1)))));
    } else if (act === 'timer') {
      const t = LA.timer;
      la.replaceChildren(
        h('span', { class: 'iw-cl iw-tg', html: G.timer }), h('span', { class: 'iw-cr iw-tt' }, fmt(timeLeft())),
        h('div', { class: 'iw-x iw-xt2' },
          h('div', { class: 'iw-tbtns' }, ctl(t.paused ? G.play : G.pause, t.paused ? 'Resume' : 'Pause', () => Live.pauseTimer(), 'orange'), ctl(G.x, 'Cancel timer', () => Live.cancelTimer(), 'grey')),
          h('div', { class: 'iw-tbig', onclick: e => { e.stopPropagation(); collapse(); A.Phone.open('clock'); } }, h('small', {}, 'Timer'), h('b', { class: 'iw-tt' }, fmt(timeLeft())))));
    } else {
      la.replaceChildren(
        h('span', { class: 'iw-cl iw-tg', html: G.timer }), h('span', { class: 'iw-cr iw-tt' }, 'Done'),
        h('div', { class: 'iw-x iw-xt2' },
          h('div', { class: 'iw-tbtns' }, ctl(G.x, 'Stop', () => { LA.done = null; collapse(); render(); }, 'orange')),
          h('div', { class: 'iw-tbig' }, h('small', {}, 'Timer'), h('b', {}, 'Done'))));
    }
    const other = !LA.done && LA.order[1];
    bub.hidden = !other || island.classList.contains('iw-exp');
    if (other) { bub.dataset.la = other; bub.innerHTML = other === 'music' ? `<span class="iw-eq${Live.playing() ? ' on' : ''}"><i></i><i></i><i></i></span>` : `<span class="iw-tg">${G.timer}</span>`; }
    paint();
    ticking();
  }
  function paint() {
    if (!la || !island || !island.isConnected) return;
    if (LA.timer && !LA.done) { const left = timeLeft(); $$('.iw-tt', island).forEach(x => { x.textContent = fmt(left); }); if (left <= 0 && !LA.timer.paused) timerDone(); }
    const m = LA.music;
    if (m && island.dataset.la === 'music') {
      const tr = TRACKS[m.tk], pos = m.playing ? (performance.now() - m.at) / 1000 : m.pos;
      if (pos >= tr.len) { Live.skip(1); return; }
      const bar = $('.iw-bar i', island); if (bar) bar.style.transform = `scaleX(${(pos / tr.len).toFixed(4)})`;
      const pc = $('.iw-pc', island), pr = $('.iw-pr', island); if (pc) { pc.textContent = mmss(pos); pr.textContent = '-' + mmss(tr.len - pos); }
    }
    if (Live.playing() && !A.lite() && !calm()) $$('.iw-eq.on i', screen).forEach(i => { i.style.transform = `scaleY(${(.25 + Math.random() * .75).toFixed(2)})`; });
  }
  function timerDone() {
    LA.timer = null; LA.order = LA.order.filter(x => x !== 'timer'); LA.done = Date.now();
    sfx('notify'); buzz([90, 60, 90]);
    render(); expand();
    setTimeout(() => { if (LA.done && Date.now() - LA.done > 5500) { LA.done = null; collapse(); render(); } }, 6000);
  }
  function ticking() {
    const need = !!(LA.timer || Live.playing());
    if (need && !tickIv) tickIv = setInterval(() => { if (LA.timer && !live()) { if (timeLeft() <= 0) { LA.timer = null; LA.order = LA.order.filter(x => x !== 'timer'); } return; } paint(); }, 250);
    if (!need && tickIv) { clearInterval(tickIv); tickIv = 0; }
  }
  function syncCC() {
    if (!screen || !screen.isConnected) return;
    const pb = $('.p-cc .cc-play'), song = $('.p-cc .cc-song');
    if (pb) { pb.innerHTML = Live.playing() ? A.UI.pause : A.UI.play; pb.setAttribute('aria-label', Live.playing() ? 'Pause' : 'Play'); }
    if (song) song.textContent = LA.music ? TRACKS[LA.music.tk].t : 'Not Playing';
  }

  /* ================= Control Centre ================= */
  function ccWiring() {
    const cc = $('.p-cc'); if (!cc) return;
    const grid = $('.cc-grid', cc);
    /* the screenshot button (every era with a Control Centre) */
    if (grid && MODERN.has(id) && !$('.iw-ccshot', cc)) grid.append(h('div', { class: 'cc-mod cc-small iw-ccshot' }, h('button', { class: 'cc-sq', type: 'button', 'aria-label': 'Screenshot', html: `<span class="t-ic">${G.shot}</span>`, onclick: () => { A.Phone.toggleCC(false); setTimeout(Shot.take, calm() ? 0 : 420); } })));
    if (!ISL.has(id)) return;
    /* music and timer drive the island */
    const pb = $('.cc-play', cc);
    if (pb) pb.addEventListener('click', e => { e.stopImmediatePropagation(); Live.music(); }, true);
    const ctr = $$('.cc-media .cc-ctrls button', cc);
    if (ctr[0]) ctr[0].addEventListener('click', e => { e.stopImmediatePropagation(); if (LA.music) Live.skip(-1); });
    if (ctr[2]) ctr[2].addEventListener('click', e => { e.stopImmediatePropagation(); if (LA.music) Live.skip(1); });
    syncCC();
    const vol = $('.cc-vol input', cc);
    if (vol) { vol.value = Math.round(A.store.get('iw.vol', .6) * 100); vol.dispatchEvent(new Event('input')); vol.addEventListener('input', () => { const v = +vol.value / 100; Radio.setVol(v); A.store.set('iw.vol', v); }); Radio.vol = +vol.value / 100; }
    const tb = $('[aria-label="Timer"]', cc);
    if (tb) holdTo(tb, () => ccTimer(tb));
    const conn = $('.cc-conn', cc);
    if (conn) holdTo(conn, () => ccConn(conn), true);
  }
  function holdTo(el, fn, area) {
    let t = 0, fired = false, x0 = 0, y0 = 0;
    el.addEventListener('pointerdown', e => { if (e.button > 0) return; fired = false; x0 = e.clientX; y0 = e.clientY; clearTimeout(t); el.classList.add('iw-hold'); t = setTimeout(() => { fired = true; el.classList.remove('iw-hold'); buzz(12); fn(); }, 480); });
    el.addEventListener('pointermove', e => { if (Math.hypot(e.clientX - x0, e.clientY - y0) > 10) { clearTimeout(t); el.classList.remove('iw-hold'); } });
    const off = () => { clearTimeout(t); el.classList.remove('iw-hold'); };
    el.addEventListener('pointerup', off); el.addEventListener('pointercancel', off); el.addEventListener('pointerleave', off);
    el.addEventListener('click', e => { if (fired) { e.stopImmediatePropagation(); e.preventDefault(); fired = false; } }, true);
    el.addEventListener('contextmenu', e => { e.preventDefault(); if (!fired) { clearTimeout(t); fn(); fired = true; setTimeout(() => { fired = false; }, 400); } });
    if (area) el.tabIndex = -1;
  }
  function ccPop(from, content, cls) {
    const cc = $('.p-cc'), L = loc(), r = L.rect(from);
    const card = h('div', { class: 'iw-ccx-card ' + (cls || '') }, ...content);
    const ov = h('div', { class: 'iw-ccx', onclick: e => { if (e.target === ov) close(); } }, card);
    const close = () => { const b = card.getBoundingClientRect(), k = L.k, cw = b.width * k, ch = b.height * k, cl = (b.left - screen.getBoundingClientRect().left) * k, ct = (b.top - screen.getBoundingClientRect().top) * k;
      ov.classList.remove('in');
      if (calm()) { ov.remove(); return; }
      card.animate([{ transform: 'none', opacity: 1 }, { transform: `translate(${r.l - cl}px, ${r.t - ct}px) scale(${r.w / cw}, ${r.h / ch})`, opacity: 0 }], { duration: 300, easing: SOFT, fill: 'forwards' }).onfinish = () => ov.remove(); };
    ov._close = close;
    screen.append(ov);
    requestAnimationFrame(() => ov.classList.add('in'));
    const b = card.getBoundingClientRect(), k = L.k, sr = screen.getBoundingClientRect(), cw = b.width * k, ch = b.height * k, cl = (b.left - sr.left) * k, ct = (b.top - sr.top) * k;
    anim(card, [{ transform: `translate(${r.l - cl}px, ${r.t - ct}px) scale(${r.w / cw}, ${r.h / ch})`, opacity: .4 }, { transform: 'none', opacity: 1 }], { duration: 520, easing: SPR });
    const esc = e => { if (e.key === 'Escape' && ov.isConnected) { e.stopImmediatePropagation(); close(); removeEventListener('keydown', esc, true); } };
    addEventListener('keydown', esc, true);
    if (cc) cc.addEventListener('click', function z() { if (!cc.classList.contains('open')) { ov.remove(); cc.removeEventListener('click', z); } });
    return { ov, close };
  }
  function ccConn(conn) {
    const mirror = k => {
      const src = $(`.p-cc .cc-conn [data-k="${k}"]`);
      const b = h('button', { class: 'iw-cx' + (src && src.classList.contains('on') ? ' on' : ''), type: 'button', 'data-x': k });
      const lbl = { plane: 'Airplane Mode', cell: 'Mobile Data', wifi: 'Wi-Fi', bt: 'Bluetooth', hot: 'Personal Hotspot', vpn: 'VPN' }[k];
      const sub = () => b.classList.contains('on') ? ({ wifi: 'ErrorNet', bt: 'On', cell: 'On', plane: 'On', hot: 'Discoverable', vpn: 'Connected' }[k]) : (k === 'hot' ? 'Not Discoverable' : k === 'vpn' ? 'Not Connected' : 'Off');
      b.innerHTML = `<i>${{ plane: G.plane, cell: G.cell, wifi: G.wifi, bt: G.bt, hot: G.link, vpn: G.vpn }[k]}</i><span><b></b><small></small></span>`;
      const upd = () => { b.querySelector('b').textContent = lbl; b.querySelector('small').textContent = sub(); };
      upd();
      b.onclick = () => { if (src) { src.click(); b.classList.toggle('on', src.classList.contains('on')); } else b.classList.toggle('on'); upd(); sfx('tap'); };
      return b;
    };
    ccPop(conn, [h('div', { class: 'iw-cxgrid' }, ['plane', 'cell', 'wifi', 'bt', 'hot', 'vpn'].map(mirror))], 'iw-ccconn');
  }
  function ccTimer(tb) {
    let pop;
    const chip = (s, l) => h('button', { class: 'iw-tchip', type: 'button', onclick: () => { pop.close(); A.Phone.toggleCC(false); setTimeout(() => Live.timer(s), calm() ? 0 : 300); } }, l);
    pop = ccPop(tb, [h('b', { class: 'iw-ttl' }, 'Timer'), h('div', { class: 'iw-tchips' }, chip(60, '1 min'), chip(300, '5 min'), chip(600, '10 min'), chip(900, '15 min'), chip(1800, '30 min'), chip(3600, '1 hour')), h('button', { class: 'iw-topen', type: 'button', onclick: () => { pop.close(); A.Phone.open('clock'); } }, 'Open Clock')], 'iw-cctimer');
  }

  /* ================= App Library (2025, 2027) ================= */
  function library() {
    const pages = $('.p-pages', home); if (!pages || $('.iw-lib', pages)) return;
    const recent = () => [...new Set([...(A.store.get('recentApps', []) || []), 'messages', 'photos', 'settings', 'camera'])].filter(a => A.APPS[a]).slice(0, 4);
    const CATS = [['Suggestions', null], ['Recently Added', ['mines', 'paint', 'terminal', 'about']], ['Productivity & Finance', ['notepad', 'files', 'calc', 'mail', 'calendar', 'clock']],
      ['Creativity', ['photos', 'camera', 'paint', 'music']], ['Utilities', ['settings', 'clock', 'calc', 'terminal', 'files', 'about']], ['Social', ['messages', 'phone', 'mail']],
      ['Information & Reading', ['weather', 'maps', 'browser', 'about']], ['Games', ['mines']]];
    const icon = a => {
      const b = h('button', { class: 'p-app-ic', type: 'button', 'data-app': a, 'aria-label': appName(a) }, h('span', { class: 'ic', html: `<i class="art">${A.ICON[a]}</i><i class="gl">${A.GLYPH[a] || A.ICON[a]}</i>` }));
      const tw = $(`.p-app-ic[data-app="${a}"] .ic`, home); if (tw) b.firstChild.innerHTML = tw.innerHTML;
      b.style.setProperty('--c', getCol(a));
      b.onclick = () => A.Phone.open(a, null, b);
      return b;
    };
    const folder = ([name, list]) => {
      const apps = (list || recent()).filter(a => A.APPS[a]);
      const big = apps.length <= 4 ? apps : apps.slice(0, 3), rest = apps.length > 4 ? apps.slice(3) : [];
      const f = h('div', { class: 'iw-fold' }, h('div', { class: 'iw-fbox' }, big.map(icon), rest.length ? h('button', { class: 'iw-fmini', type: 'button', 'aria-label': 'Open ' + name, onclick: e => openCat(name, apps, e.currentTarget.closest('.iw-fbox')) }, rest.slice(0, 4).map(a => h('span', { class: 'iw-mini', style: `--c:${getCol(a)}`, html: (($(`.p-app-ic[data-app="${a}"] .ic`, home) || {}).innerHTML) || A.ICON[a] }))) : null), h('span', { class: 'iw-fname' }, name));
      return f;
    };
    const lib = h('div', { class: 'iw-lib', role: 'group', 'aria-label': 'App Library' },
      h('button', { class: 'iw-libsearch', type: 'button', onclick: () => Spot.open(), html: `<i>${G.search}</i><span>App Library</span>` }),
      h('div', { class: 'iw-folds' }, CATS.map(folder)));
    pages.append(lib);
    lib._refresh = () => { const f = $('.iw-folds', lib); f.firstChild.replaceWith(folder(CATS[0])); };
    const openCat = (name, apps, box) => {
      const L = loc(), r = L.rect(box);
      const ov = h('div', { class: 'iw-cat', role: 'dialog', 'aria-label': name, onclick: e => { if (e.target === ov) close(); } }, h('div', { class: 'iw-catc' }, h('b', {}, name), h('div', { class: 'iw-catg' }, apps.map(a => { const b = icon(a); b.append(h('span', { class: 'lbl' }, appName(a))); const o = b.onclick; b.onclick = () => { close(true); o(); }; return b; }))));
      const close = fast => { ov.classList.remove('in'); setTimeout(() => ov.remove(), fast || calm() ? 0 : 260); };
      screen.append(ov); requestAnimationFrame(() => ov.classList.add('in'));
      const c = $('.iw-catc', ov), cb = L.rect(c);
      anim(c, [{ transform: `translate(${r.l - cb.l}px, ${r.t - cb.t}px) scale(${r.w / cb.w})`, opacity: .3 }, { transform: 'none', opacity: 1 }], { duration: 500, easing: SPR });
    };
    pages.addEventListener('scroll', () => { if (pages.scrollLeft > pages.scrollWidth - pages.clientWidth * 1.5) lib._refresh(); }, { passive: true });
  }

  /* ================= Screenshots ================= */
  const Shot = {
    cur: null,
    take() {
      if (!live()) return;
      sfx('screenshot'); buzz(12);
      const flash = h('div', { class: 'iw-flash' }); screen.append(flash);
      if (calm()) setTimeout(() => flash.remove(), 120); else flash.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 560, easing: 'cubic-bezier(.2,.6,.3,1)' }).onfinish = () => flash.remove();
      if (!MODERN.has(id)) return;
      if (Shot.cur) Shot.cur.remove();
      const W = screen.offsetWidth, H = screen.offsetHeight, k = .27;
      const c = screen.cloneNode(true);
      c.querySelectorAll('.iw-flash, .iw-shot, iframe, video, audio, script').forEach(x => { if (x.tagName === 'IFRAME' || x.tagName === 'VIDEO') x.replaceWith(h('div', { class: 'iw-blank' })); else x.remove(); });
      const srcC = [...screen.querySelectorAll('canvas')], dstC = [...c.querySelectorAll('canvas')];
      dstC.forEach((d, i) => { const s = srcC[i]; if (!s) return; try { const g = d.getContext('2d'); d.width = s.width; d.height = s.height; g.drawImage(s, 0, 0); } catch (_) { /* tainted */ } });
      c.querySelectorAll('[id]').forEach(x => x.removeAttribute('id'));
      c.querySelectorAll('button, input, textarea, a').forEach(x => x.setAttribute('tabindex', '-1'));
      c.classList.add('iw-shotscreen'); c.setAttribute('aria-hidden', 'true');
      const box = h('div', { class: 'iw-shot', role: 'button', tabindex: '0', 'aria-label': 'Screenshot. Tap to preview, swipe left to dismiss.' }, c);
      Object.assign(box.style, { width: W + 'px', height: H + 'px', '--k': k, '--ring': (3 / k).toFixed(1) + 'px' });
      screen.append(box); Shot.cur = box;
      const fx = 16, fy = H - H * k - 34, end = `translate(${fx}px, ${fy}px) scale(${k})`;
      box.style.transform = end;
      anim(box, [{ transform: 'none', borderRadius: '0px' }, { transform: end }], { duration: 620, easing: SOFT, delay: calm() ? 0 : 140, fill: 'backwards' });
      let t = setTimeout(() => Shot.away(box), 5200);
      let p = null, moved = false;
      box.addEventListener('pointerdown', e => { if (box.classList.contains('big')) return; p = { x: e.clientX, pid: e.pointerId }; moved = false; clearTimeout(t); try { box.setPointerCapture(e.pointerId); } catch (_) { /* gone */ } });
      box.addEventListener('pointermove', e => { if (!p || e.pointerId !== p.pid) return; const dx = (e.clientX - p.x) * loc().k; if (Math.abs(dx) > 6) moved = true; box.style.transform = `translate(${fx + Math.min(dx, 30 * (1 - 1 / (Math.max(0, dx) / 60 + 1)) )}px, ${fy}px) scale(${k})`; });
      const up = e => { if (!p || e.pointerId !== p.pid) return; const dx = (e.clientX - p.x) * loc().k; p = null;
        if (moved && dx < -40) { Shot.away(box); return; }
        box.style.transform = end;
        if (!moved) Shot.preview(box, end); else t = setTimeout(() => Shot.away(box), 3000); };
      box.addEventListener('pointerup', up); box.addEventListener('pointercancel', up);
      box.addEventListener('keydown', e => { if (e.key === 'Enter') Shot.preview(box, end); if (e.key === 'Escape' || e.key === 'Delete') Shot.away(box); });
    },
    away(box) {
      if (!box.isConnected || box.classList.contains('big')) return;
      if (calm()) { box.remove(); return; }
      const from = box.style.transform;
      box.animate([{ transform: from, opacity: 1 }, { transform: from.replace(/translate\(([-\d.]+)px/, 'translate(-' + (screen.offsetWidth * .4) + 'px'), opacity: 0 }], { duration: 300, easing: 'cubic-bezier(.4,0,1,1)', fill: 'forwards' }).onfinish = () => box.remove();
      if (Shot.cur === box) Shot.cur = null;
    },
    preview(box, small) {
      const W = screen.offsetWidth, H = screen.offsetHeight, s = .74, big = `translate(${(W - W * s) / 2}px, ${H * .1}px) scale(${s})`;
      box.classList.add('big');
      const ov = h('div', { class: 'iw-shotui' },
        h('div', { class: 'iw-shotbar' }, h('button', { type: 'button', onclick: () => done() }, 'Done'), h('span', {}, 'Screenshot'), h('button', { type: 'button', 'aria-label': 'Share', html: G.share, onclick: () => A.toast('Sharing is not available here') })));
      screen.insertBefore(ov, box);
      requestAnimationFrame(() => ov.classList.add('in'));
      box.style.transform = big; box.style.setProperty('--ring', '0px');
      anim(box, [{ transform: small }, { transform: big }], { duration: 520, easing: SOFT });
      const done = () => alertBox('Screenshot', 'Keep it in Photos or delete it?', [['Save to Photos', 'bold', () => { A.toast('Saved to Photos'); finish(); }], ['Delete Screenshot', 'red', () => finish()], ['Cancel', '']].map((x, i) => i === 2 ? x : x));
      const finish = () => { ov.classList.remove('in'); setTimeout(() => ov.remove(), 250); if (calm()) { box.remove(); return; } box.animate([{ transform: big, opacity: 1 }, { transform: big.replace(/\)$/, ') translateY(40px)'), opacity: 0 }], { duration: 260, fill: 'forwards' }).onfinish = () => box.remove(); if (Shot.cur === box) Shot.cur = null; };
    },
  };

  /* ================= wiring ================= */
  let onceDone = false;
  function once() {
    if (onceDone) return; onceDone = true;
    addEventListener('keydown', e => {
      if (!live()) return;
      const k = e.key;
      if (k === 'PrintScreen' || ((e.ctrlKey || e.metaKey) && e.shiftKey && (e.code === 'KeyS'))) { e.preventDefault(); Shot.take(); return; }
      if (k === 'Escape') {
        if ($('.iw-alert.in')) { e.stopImmediatePropagation(); const c = $$('.iw-alert.in .iw-alert-btns button').find(b => /cancel/i.test(b.textContent)); if (c) c.click(); else $('.iw-alert.in').remove(); return; }
        if (ht) { e.stopImmediatePropagation(); closeHaptic(); return; }
        if (Spot.el) { e.stopImmediatePropagation(); Spot.close(); return; }
        if ($('.iw-cat')) { e.stopImmediatePropagation(); $('.iw-cat').click(); return; }
        if (island && island.classList.contains('iw-exp')) { e.stopImmediatePropagation(); collapse(); return; }
        if (jig()) { e.stopImmediatePropagation(); jiggle(false); return; }
      }
    }, true);
    addEventListener('keyup', e => { if (e.key === 'PrintScreen' && live()) Shot.take(); });
    /* leaving the home screen ends jiggle mode, Spotlight and menus */
    document.addEventListener('deskera:phone-app', () => { if (!live()) return; closeHaptic(true); if (Spot.el) Spot.close(); if (jig()) jiggle(false); collapse(); $$('.iw-cat').forEach(x => x.remove()); });
  }
  function attach(api, era) {
    A = api; id = era.id;
    stage = document.getElementById('phonestage');
    const sc = stage && stage.querySelector('.screen');
    if (!sc || sc.dataset.iw) return;
    sc.dataset.iw = '1';
    screen = sc; home = $('.p-home'); island = ISL.has(id) ? $('.island') : null;
    ht = null; Spot.el = null; Shot.cur = null; la = bub = null;
    stage.classList.add('iw');
    stage.style.setProperty('--iw-spring', SPR); stage.style.setProperty('--iw-soft', SOFT);
    if (!ISL.has(id) && LA.music && LA.music.playing) Live.music(false);
    if (home) {
      applyLayout();
      if (id !== 'i2013') homeHold();
      if (ISL.has(id)) library();
      if (MODERN.has(id)) spotWiring();
    }
    if (MODERN.has(id)) { faceId(); lockButtons(); ncWiring(); }
    const hb = stage.querySelector('.homebtn');
    if (hb) hb.addEventListener('click', e => { if (home && jig()) { e.stopImmediatePropagation(); jiggle(false); } }, true);
    if (ISL.has(id)) islandLive();
    ccWiring();
    once();
    /* home key / lock / era switch: drop transient overlays */
    new MutationObserver(() => {
      if (!stage.classList.contains('on-home')) { closeHaptic(true); if (Spot.el && !stage.classList.contains('on-home')) Spot.close(); }
      if (stage.classList.contains('on-lock') && jig()) jiggle(false);
    }).observe(stage, { attributes: true, attributeFilter: ['class'] });
  }
  /* ---------- live Clock icon (i2017 / i2025 / i2027) ----------
     One 1s timer for the whole page. Hands are tagged [data-hand] (i2017 draws its own face with them);
     the 2025/2027 tiles get a face laid into the tile SVG under the glass finish. Each tick only rewrites the
     hands' transform; nothing runs while the tab is hidden; reduced motion and perf-lite drop the second hand. */
  const ClockIc = (() => {
    let t = 0;
    const calm = () => document.documentElement.classList.contains('perf-lite') || document.body.classList.contains('no-motion') || matchMedia('(prefers-reduced-motion: reduce)').matches;
    const face = () => {
      let ticks = '';
      for (let i = 0; i < 12; i++) ticks += `<path d="M24 ${i % 3 ? 9.6 : 9.2}v${i % 3 ? 1.6 : 2.6}" transform="rotate(${i * 30} 24 24)"/>`;
      return `<g class="iw-clk"><circle cx="24" cy="24" r="16.9" fill="#fbfbfc"/><g stroke="#1f2329" stroke-width="${1.1}" stroke-linecap="round">${ticks}</g>` +
        '<path data-hand="h" data-c="24" d="M24 24v-8" stroke="#111" stroke-width="2.6" stroke-linecap="round"/>' +
        '<path data-hand="m" data-c="24" d="M24 24v-12.4" stroke="#111" stroke-width="1.9" stroke-linecap="round"/>' +
        '<path data-hand="s" data-c="24" d="M24 27.4v-15" stroke="#f97316" stroke-width=".9" stroke-linecap="round"/>' +
        '<circle cx="24" cy="24" r="1.7" fill="#f97316"/><circle cx="24" cy="24" r=".7" fill="#fff"/></g>';
    };
    function dress(ic) {
      if (ic.querySelector('[data-hand]')) return;
      const tile = ic.querySelector('svg.eoi-tile'); if (!tile) return;
      const fin = tile.querySelector('rect[fill*="glassTop"]');
      if (fin) fin.insertAdjacentHTML('beforebegin', face()); else tile.insertAdjacentHTML('beforeend', face());
    }
    function tick() {
      if (document.hidden || !MODERN.has(document.documentElement.dataset.era)) return;
      const ics = document.querySelectorAll('#phonestage .p-app-ic[data-app="clock"] .ic'); if (!ics.length) return;
      const d = new Date(), s = d.getSeconds(), m = d.getMinutes() + s / 60, hr = (d.getHours() % 12) + m / 60, still = calm();
      const ang = { h: hr * 30, m: (still ? Math.floor(m) : m) * 6, s: s * 6 };
      ics.forEach(ic => {
        dress(ic);
        ic.querySelectorAll('[data-hand]').forEach(p => {
          const k = p.dataset.hand, c = p.dataset.c;
          if (k === 's') { p.style.opacity = still ? '0' : ''; if (still) return; }
          p.setAttribute('transform', `rotate(${ang[k].toFixed(2)} ${c} ${c})`);
        });
      });
    }
    return { start() { if (t) return; tick(); t = setInterval(tick, 1000); document.addEventListener('visibilitychange', () => { if (!document.hidden) tick(); }); }, tick };
  })();
  ClockIc.start();

  window.ErrorOSiOS = { attach, screenshot: () => Shot.take(), spotlight: q => Spot.open(q), live: Live, jiggle: on => jiggle(on !== false) };
})();
