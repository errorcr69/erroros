/* ErrorOS Setup Studio: island and side taskbars, desktop widgets (music, day clock, battery, ping), preset looks,
   shareable setup links and the live "Bloom Harbor" wallpaper. Everything is original and drawn or played by code:
   no outside assets, no outside hosts. Text from links or storage is only ever set as text.
   Saved per desktop era as deskera.setup.<era> through window.ErrorOS.store.
   API: window.ErrorOSSetup = { open, close, toggle, get, set, applyLook, shareLink, readShare, renderBloom, music, LOOKS } */
(() => {
'use strict';
const A = window.ErrorOS; if (!A || window.ErrorOSSetup) return;
const { $, $$, store } = A;
const NS = 'http://www.w3.org/2000/svg';
const reduced = () => A.reduced() || matchMedia('(prefers-reduced-motion: reduce)').matches;
const lite = () => A.lite();
const still = () => reduced() || lite();
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const W = () => window.ErrorOSWalls;
const sfx = n => { try { window.ErrorOSSfx && ErrorOSSfx.play(n); } catch (_) { /* no sound */ } };
const toast = m => A.toast(m);
/* parts loaded on first use: the panel styles and the Bloom Harbor painter (same folder as this file) */
const HERE = (document.currentScript && document.currentScript.src) || document.baseURI, got = {};
let uiCss = 0;
function need(file) {
  return got[file] || (got[file] = new Promise((ok, no) => {
    const href = new URL(file, HERE).href, css = file.endsWith('.css');
    const n = css ? E('link', '', { rel: 'stylesheet', href }) : E('script', '', { src: href });
    n.onload = () => ok(); n.onerror = () => no(new Error(file));
    document.head.append(n);
  }));
}

/* ---------- safe DOM builders (text only, never HTML) ---------- */
function E(tag, cls, at, ...kids) {
  const n = document.createElement(tag); if (cls) n.className = cls;
  for (const k in at || {}) {
    const v = at[k]; if (v == null || v === false) continue;
    if (k === 'text') n.textContent = v; else if (k.startsWith('on')) n.addEventListener(k.slice(2), v); else n.setAttribute(k, v === true ? '' : v);
  }
  for (const c of kids.flat()) if (c != null && c !== false) n.append(c);
  return n;
}
function S(tag, at, ...kids) { const n = document.createElementNS(NS, tag); for (const k in at || {}) n.setAttribute(k, at[k]); kids.flat().forEach(c => c && n.append(c)); return n; }
const PATHS = {
  prev: 'M6.5 5.5h2v13h-2z|M19 5.8v12.4L9.6 12z', next: 'M15.5 5.5h2v13h-2z|M5 5.8v12.4L14.4 12z',
  play: 'M8 5.2v13.6L19 12z', pause: 'M7 5.5h3.6v13H7z|M13.4 5.5H17v13h-3.6z',
  x: 'M7 7l10 10|M17 7L7 17', check: 'M5.5 12.5l4 4L18.5 7.5', copy: 'M9 9h10v10H9z|M5 15V5h10',
  bolt: 'M13 3L5 13.5h5.5L10 21l8-10.5h-5.5z', sliders: 'M4 7h9|M17 7h3|M4 17h3|M11 17h9|M15 4.5v5|M9 14.5v5',
};
const STROKE = new Set(['x', 'check', 'copy', 'sliders']);
const icon = (k, cls) => S('svg', { viewBox: '0 0 24 24', 'aria-hidden': 'true', class: 'su-ic' + (STROKE.has(k) ? ' su-ic-s' : '') + (cls ? ' ' + cls : '') }, PATHS[k].split('|').map(d => S('path', { d })));
const MENU_IC = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M4 7h9M17 7h3M4 17h3M11 17h9M15 4.5v5M9 14.5v5"/></svg>';

/* ---------- eras ---------- */
const SKIN = { '1995': 'bevel', '2001': 'bevel', '2007': 'gadget', '2015': 'flat', '2021': 'glass', '2027': 'glass', m1988: 'mono', m2001: 'aqua', m2020: 'glass', l2008: 'gloss', l2026g: 'glass', l2026k: 'glass' };
const MODES = { '2021': ['normal', 'island', 'side'], '2015': ['normal', 'island', 'side'], '2027': ['normal', 'island', 'side'], l2026k: ['normal', 'island'], m2020: ['normal', 'side'] };
const eraId = () => document.documentElement.dataset.era || '';
const isDesk = () => { const d = $('#desktop'); return !!d && !d.hidden && !document.body.classList.contains('mode-phone'); };
const deskEra = () => !document.body.classList.contains('mode-phone') && (SKIN[eraId()] || (A.era && A.era.kind === 'desk')) ? eraId() : '';
const skin = () => SKIN[eraId()] || 'glass';
const modes = () => MODES[eraId()] || ['normal'];

/* ---------- state ---------- */
const ACC = ['#5fd4e6', '#7aa2ff', '#ff8fb1', '#b18cff', '#8fd3a8', '#ffc46b'];
const ACC_NAMES = ['Lagoon', 'Periwinkle', 'Blossom', 'Lilac', 'Mint', 'Amber'];
const CS = [['big', 'Big weekday'], ['minimal', 'Minimal'], ['outline', 'Outline'], ['card', 'Glass card']];
const WK = ['clock', 'music', 'battery', 'ping'];
const TB = ['normal', 'island', 'side'];
const TB_NAMES = { normal: 'Normal', island: 'Island', side: 'Side' };
const LIVE_ID = 'bloom-harbor';
const LOOKS = [
  { id: 'harbor', name: 'Harbor Calm', tb: 'island', w: ['clock', 'music', 'battery', 'ping'], cs: 'big', ac: 0, wall: LIVE_ID, live: 1 },
  { id: 'focus', name: 'Quiet Focus', tb: 'normal', w: ['clock'], cs: 'minimal', ac: 1, wall: '' },
  { id: 'night', name: 'Night Shift', tb: 'side', w: ['clock', 'music', 'ping'], cs: 'outline', ac: 3, wall: 'milky-way' },
  { id: 'studio', name: 'Studio Desk', tb: 'island', w: ['clock', 'music', 'battery', 'ping'], cs: 'card', ac: 2, wall: 'mesh' },
  { id: 'fog', name: 'Fog Morning', tb: 'side', w: ['clock', 'battery'], cs: 'big', ac: 4, wall: 'forest-fog' },
  { id: 'clean', name: 'Clean Slate', tb: 'normal', w: [], cs: 'big', ac: 0, wall: '' },
];
const blank = () => ({ tb: 'normal', w: { music: 0, clock: 0, battery: 0, ping: 0 }, pos: {}, cs: 'big', ac: 0, live: 0, look: '' });
// strict cleaner used for storage and for shared links alike
function clean(o) {
  if (!o || typeof o !== 'object' || Array.isArray(o)) return null;
  const s = blank();
  if (TB.includes(o.tb)) s.tb = o.tb;
  if (o.w && typeof o.w === 'object') WK.forEach(k => { s.w[k] = o.w[k] ? 1 : 0; });
  if (o.pos && typeof o.pos === 'object') WK.forEach(k => {
    const p = o.pos[k];
    if (Array.isArray(p) && p.length === 2 && p.every(n => typeof n === 'number' && isFinite(n))) s.pos[k] = p.map(n => clamp(Math.round(n), 0, 1000));
  });
  if (CS.some(c => c[0] === o.cs)) s.cs = o.cs;
  if (Number.isInteger(o.ac)) s.ac = clamp(o.ac, 0, ACC.length - 1);
  s.live = o.live ? 1 : 0;
  if (typeof o.look === 'string' && LOOKS.some(l => l.id === o.look)) s.look = o.look;
  return s;
}
let cur = blank(), curEra = '';
const load = id => clean(store.get('setup.' + id, null)) || blank();
const save = () => { if (curEra) store.set('setup.' + curEra, cur); };
const wallId = () => { const c = W() && W().current(); return c && c.id ? c.id : ''; };
function setWall(id, era = eraId()) {
  const w = W(); if (!w) return;
  const def = (w.DEFAULT || {})[era] || '';
  store.set('wall.' + era, !id || id === def ? null : { id, fit: 'fill' });
  if (era === eraId()) w.apply(true);
}

/* =====================================================================
   TASKBAR MODES: CSS classes on the existing taskbar
   ===================================================================== */
function applyTb(animate) {
  const want = deskEra() && modes().includes(cur.tb) ? cur.tb : 'normal', b = document.body;
  const was = b.classList.contains('su-tb-island') ? 'island' : b.classList.contains('su-tb-side') ? 'side' : 'normal';
  b.classList.toggle('su-tb-island', want === 'island');
  b.classList.toggle('su-tb-side', want === 'side');
  if (animate && want !== was && !still() && isDesk()) {
    // the bar itself never transforms (some eras keep fixed children inside it); its buttons rise in instead
    $$('#taskbar > :not(.tray), #dock-pins > *, #tray > *').filter(n => n.getClientRects().length).forEach((n, i) => {
      if (n.animate) n.animate([{ opacity: 0, transform: want === 'side' ? 'translateX(-14px)' : 'translateY(12px)' }, { opacity: 1, transform: 'none' }],
        { duration: 340, delay: Math.min(i, 14) * 18, easing: 'cubic-bezier(.2,.9,.25,1.15)', fill: 'backwards' });
    });
  }
  if (want !== was) {
    setTimeout(placeAll, 30);
    // 2027 caches its glass lens per bar size: rebuild it for the new shape (dress() is a no-op elsewhere)
    const lg = window.ErrorOSLiquidGlass; if (lg && lg.dress) setTimeout(() => { try { lg.dress(); } catch (_) { /* era not ready */ } }, 60);
  }
}

// a maximised window hides the desktop (widgets and the live wallpaper): pause motion under it
const covered = () => $$('#windows .window.maximized').some(w => !w.hidden && !w.classList.contains('wow-off') && w.getClientRects().length);

/* =====================================================================
   WIDGETS
   ===================================================================== */
const DEF_POS = { clock: [40, 180], music: [40, 640], battery: [980, 30], ping: [980, 230] };
const W_TITLE = { music: 'Music', clock: 'Day clock', battery: 'Battery', ping: 'Ping' };
let layer = null;
const live = {};   // kind -> { el, ... }
function ensureLayer() {
  const d = $('#desktop'); if (!d) return null;
  if (!layer) layer = E('div', 'su-layer', { 'aria-label': 'Desktop widgets', role: 'group' });
  if (layer.parentNode !== d) d.insertBefore(layer, $('#windows', d));
  layer.dataset.skin = skin();
  layer.style.setProperty('--su-ac', ACC[cur.ac]);
  tone();
  return layer;
}
// light Ink wallpapers (the same test walls.js uses for dark icon labels): the clock turns dark to stay readable
function tone() {
  if (!layer) return;
  const w = W(), id = wallId() || ((w && w.DEFAULT) || {})[eraId()] || '';
  layer.dataset.tone = /^ink-(?!hood)/.test(id) ? 'dark' : '';
}
// free area for widgets: the window area minus the taskbar / dock
// measured in the layer's own (untransformed) pixels, so the desktop's scale-in at era start does not skew it
function lrect(n) {
  const lr = layer && layer.isConnected ? layer.getBoundingClientRect() : null, k = lr && layer.offsetWidth ? lr.width / layer.offsetWidth || 1 : 1;
  const ox = lr ? lr.left : 0, oy = lr ? lr.top : 0, q = n.getBoundingClientRect();
  return { left: (q.left - ox) / k, right: (q.right - ox) / k, top: (q.top - oy) / k, bottom: (q.bottom - oy) / k, width: q.width / k, height: q.height / k };
}
function bounds() {
  const on = layer && layer.isConnected, vw = on ? layer.offsetWidth : innerWidth, vh = on ? layer.offsetHeight : innerHeight, rect = lrect;
  const wr = rect($('#windows') || document.body);
  let x = wr.left + 12, y = wr.top + 12, r = wr.right - 12, bt = wr.bottom - 12;
  const tb = $('#taskbar');
  if (tb && tb.getClientRects().length) {
    const t = rect(tb);
    if (t.width && t.height && getComputedStyle(tb).visibility !== 'hidden') {
      if (t.height > t.width * 1.5 && t.left < vw / 2) x = Math.max(x, t.right + 12);
      else if (t.width > t.height && t.top > vh / 2) bt = Math.min(bt, t.top - 12);
      else if (t.width > t.height && t.bottom < vh / 2) y = Math.max(y, t.bottom + 12);
    }
  }
  const ic = $('#icons');
  if (ic && ic.children.length) { const i = rect(ic); if (i.width && i.width < 260 && i.left < 120) x = Math.max(x, i.right + 8); }
  return { x, y, w: Math.max(40, r - x), h: Math.max(40, bt - y) };
}
function place(k) {
  const L = live[k]; if (!L) return;
  const b = bounds(), el = L.el, ww = el.offsetWidth, wh = el.offsetHeight;
  const p = cur.pos[k] || DEF_POS[k];
  el.style.left = Math.round(b.x + p[0] / 1000 * Math.max(0, b.w - ww)) + 'px';
  el.style.top = Math.round(b.y + p[1] / 1000 * Math.max(0, b.h - wh)) + 'px';
  if (cur.pos[k]) return;
  // default spots step around the era's own desktop notes and the widgets placed before this one
  const others = [...$$('#desktop > .x27-note, #desktop > [class*="-note"]:not(.su-w)'), ...WK.filter(o => o !== k && live[o] && WK.indexOf(o) < WK.indexOf(k)).map(o => live[o].el)];
  for (let n = 0; n < 6; n++) {
    const r = lrect(el), hit = others.map(lrect).find(o => o.width && !(o.right < r.left || o.left > r.right || o.bottom < r.top || o.top > r.bottom));
    if (!hit) break;
    el.style.top = Math.round(Math.min(b.y + b.h - wh, hit.bottom + 14)) + 'px';
  }
}
function placeAll() { WK.forEach(place); }
function savePos(k, left, top) {
  const b = bounds(), el = live[k].el;
  cur.pos[k] = [clamp(Math.round((left - b.x) / Math.max(1, b.w - el.offsetWidth) * 1000), 0, 1000), clamp(Math.round((top - b.y) / Math.max(1, b.h - el.offsetHeight) * 1000), 0, 1000)];
  cur.look = ''; save();
}
// snapping: bounds edges, the other widgets' edges and centres, then an 8px grid
function snap(k, left, top) {
  const b = bounds(), el = live[k].el, ww = el.offsetWidth, wh = el.offsetHeight, T = 14;
  const xs = [b.x, b.x + b.w - ww, b.x + (b.w - ww) / 2], ys = [b.y, b.y + b.h - wh];
  WK.forEach(o => {
    if (o === k || !live[o]) return;
    const r = live[o].el; const ox = r.offsetLeft, oy = r.offsetTop, ow = r.offsetWidth, oh = r.offsetHeight;
    xs.push(ox, ox + ow - ww, ox + ow + 12, ox - ww - 12, ox + (ow - ww) / 2);
    ys.push(oy, oy + oh - wh, oy + oh + 12, oy - wh - 12);
  });
  const near = (v, list) => { let best = null; list.forEach(c => { if (Math.abs(c - v) <= T && (best === null || Math.abs(c - v) < Math.abs(best - v))) best = c; }); return best; };
  const sx = near(left, xs), sy = near(top, ys);
  left = sx !== null ? sx : Math.round(left / 8) * 8; top = sy !== null ? sy : Math.round(top / 8) * 8;
  return [clamp(Math.round(left), b.x, b.x + Math.max(0, b.w - ww)), clamp(Math.round(top), b.y, b.y + Math.max(0, b.h - wh))];
}
function dragify(k, el) {
  el.addEventListener('pointerdown', e => {
    if (e.button > 0 || e.target.closest('button, [role="slider"], input')) return;
    e.preventDefault(); el.focus({ preventScroll: true });
    const sx = e.clientX, sy = e.clientY, l0 = el.offsetLeft, t0 = el.offsetTop;
    let moved = false, raf = 0, dx = 0, dy = 0;
    try { el.setPointerCapture(e.pointerId); } catch (_) { /* old */ }
    const move = ev => {
      dx = ev.clientX - sx; dy = ev.clientY - sy;
      if (!moved && Math.hypot(dx, dy) < 4) return;
      if (!moved) { moved = true; el.classList.add('su-drag'); }
      if (!raf) raf = requestAnimationFrame(() => { raf = 0; el.style.transform = `translate(${dx}px, ${dy}px)`; });
    };
    const up = () => {
      el.removeEventListener('pointermove', move); el.removeEventListener('pointerup', up); el.removeEventListener('pointercancel', up);
      cancelAnimationFrame(raf); raf = 0;
      if (!moved) return;
      const [nl, nt] = snap(k, l0 + dx, t0 + dy);
      el.classList.remove('su-drag');
      el.style.left = nl + 'px'; el.style.top = nt + 'px';
      const ox = l0 + dx - nl, oy = t0 + dy - nt;
      el.style.transform = '';
      if (!still() && (ox || oy) && el.animate) el.animate([{ transform: `translate(${ox}px, ${oy}px)` }, { transform: 'none' }], { duration: 180, easing: 'cubic-bezier(.2,.8,.2,1)' });
      savePos(k, nl, nt);
    };
    el.addEventListener('pointermove', move); el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
  });
  el.addEventListener('keydown', e => {
    if (e.target !== el) return;
    const st = e.shiftKey ? 32 : 8, d = { ArrowLeft: [-st, 0], ArrowRight: [st, 0], ArrowUp: [0, -st], ArrowDown: [0, st] }[e.key];
    if (d) {
      e.preventDefault();
      const b = bounds();
      const nl = clamp(el.offsetLeft + d[0], b.x, b.x + Math.max(0, b.w - el.offsetWidth)), nt = clamp(el.offsetTop + d[1], b.y, b.y + Math.max(0, b.h - el.offsetHeight));
      el.style.left = nl + 'px'; el.style.top = nt + 'px'; savePos(k, nl, nt);
    } else if (e.key === 'Delete' || e.key === 'Backspace') { e.preventDefault(); setWidget(k, false); toast(W_TITLE[k] + ' widget removed'); }
  });
  el.addEventListener('contextmenu', e => {
    e.preventDefault(); e.stopPropagation();
    A.Menu.open([{ label: 'Remove ' + W_TITLE[k].toLowerCase() + ' widget', act: () => setWidget(k, false) }, { label: 'Reset position', act: () => { delete cur.pos[k]; save(); place(k); } }, { sep: true },
      { label: 'Customize setup…', icon: MENU_IC, act: () => open(k) }], e.clientX, e.clientY, { cls: 'ctx' });
  });
}
function shell(k, ...kids) {
  const x = E('button', 'su-x', { type: 'button', 'aria-label': 'Remove ' + W_TITLE[k] + ' widget', title: 'Remove', onclick: e => { e.stopPropagation(); setWidget(k, false); } }, icon('x'));
  const el = E('section', 'su-w su-' + k + (k === 'clock' ? '' : ' su-card'), { tabindex: '0', 'data-title': W_TITLE[k], 'aria-label': W_TITLE[k] + ' widget. Arrow keys move it, Delete removes it.' }, ...kids, x);
  dragify(k, el);
  return el;
}
const BUILD = { music: buildMusic, clock: buildClock, battery: buildBattery, ping: buildPing };
function renderWidgets() {
  if (!deskEra()) { WK.forEach(k => drop(k)); return; }
  const L = ensureLayer(); if (!L) return;
  WK.forEach(k => {
    if (cur.w[k] && !live[k]) {
      const it = BUILD[k](); live[k] = it; L.append(it.el); place(k);
      if (!still() && it.el.animate) it.el.animate([{ opacity: 0, transform: 'scale(.94) translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: 320, easing: 'cubic-bezier(.2,.9,.25,1.1)' });
    } else if (!cur.w[k] && live[k]) drop(k, true);
  });
  if (live.clock) live.clock.style();
  watchSizes();
}
// the first placement can run before fonts, the icon column or the bar have their final size: place again when they settle
let ro = null, roT = 0;
function watchSizes() {
  if (!window.ResizeObserver) return;
  if (!ro) {
    ro = new ResizeObserver(() => { cancelAnimationFrame(roT); roT = requestAnimationFrame(() => { if (!$('.su-w.su-drag')) placeAll(); }); });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => placeAll(), () => {});
  }
  ro.disconnect();
  if (!WK.some(k => live[k])) return;
  [...WK.filter(k => live[k]).map(k => live[k].el), $('#icons'), $('#taskbar'), $('#windows')].forEach(n => n && ro.observe(n));
}
function drop(k, anim) {
  const it = live[k]; if (!it) return;
  delete live[k]; it.stop && it.stop();
  if (anim && !still() && it.el.animate) { const a = it.el.animate([{ opacity: 1 }, { opacity: 0, transform: 'scale(.94)' }], { duration: 160, easing: 'ease-in' }); a.onfinish = () => it.el.remove(); }
  else it.el.remove();
}
function setWidget(k, on) { cur.w[k] = on ? 1 : 0; cur.look = ''; save(); renderWidgets(); refreshPanel(); }

/* ---------- day clock ---------- */
function buildClock() {
  const wd = E('b', 'su-c-day'), dt = E('span', 'su-c-date'), tm = E('span', 'su-c-time');
  const el = shell('clock', E('div', 'su-c-in', null, wd, dt, tm));
  let tmr = 0;
  const tick = () => {
    const d = new Date();
    wd.textContent = d.toLocaleDateString(undefined, { weekday: 'long' });
    dt.textContent = d.toLocaleDateString(undefined, { day: 'numeric', month: 'long', year: 'numeric' });
    tm.textContent = d.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' });
    clearTimeout(tmr); if (!document.hidden) tmr = setTimeout(tick, 60500 - d.getSeconds() * 1000 - d.getMilliseconds());
  };
  const vis = () => { clearTimeout(tmr); if (!document.hidden) tick(); };
  document.addEventListener('visibilitychange', vis);
  tick();
  return { el, stop: () => { clearTimeout(tmr); document.removeEventListener('visibilitychange', vis); }, style: () => { el.dataset.style = cur.cs; el.classList.toggle('su-card', cur.cs === 'card'); place('clock'); } };
}

/* ---------- battery ---------- */
function buildBattery() {
  const ring = S('circle', { cx: 28, cy: 28, r: 23, class: 'su-b-ring', pathLength: 100 });
  const g = S('svg', { viewBox: '0 0 56 56', class: 'su-b-g', 'aria-hidden': 'true' }, S('circle', { cx: 28, cy: 28, r: 23, class: 'su-b-track' }), ring);
  const pct = E('b', 'su-b-pct'), st = E('span', 'su-b-st'), bolt = icon('bolt', 'su-b-bolt');
  const el = shell('battery', E('div', 'su-b-dial', null, g, bolt), E('div', 'su-b-txt', null, E('span', 'su-lbl', { text: 'Battery' }), pct, st));
  el.setAttribute('role', 'group');
  let bat = null, tmr = 0, dead = false, demoOn = false;
  const show = (lv, chg, demo) => {
    const p = Math.round(clamp(lv, 0, 1) * 100);
    pct.textContent = p + '%'; ring.style.strokeDasharray = p + ' 100';
    el.classList.toggle('su-low', p <= 20 && !chg); el.classList.toggle('su-chg', !!chg);
    st.textContent = demo ? 'Demo' : chg ? (p >= 100 ? 'Fully charged' : 'Charging') : 'On battery';
    el.setAttribute('aria-label', `Battery widget: ${p}%${demo ? ' (demo value)' : chg ? ', charging' : ''}. Arrow keys move it, Delete removes it.`);
  };
  const demo = () => { demoOn = true; clearTimeout(tmr); if (dead || document.hidden) return; const m = (Date.now() / 60000) % 480; show(0.92 - m / 480 * 0.55, false, true); tmr = setTimeout(demo, 60000); };
  const vis = () => { clearTimeout(tmr); if (demoOn && !document.hidden) demo(); };
  document.addEventListener('visibilitychange', vis);
  const real = () => show(bat.level, bat.charging, false);
  if (navigator.getBattery) navigator.getBattery().then(b => { if (dead) return; bat = b; b.addEventListener('levelchange', real); b.addEventListener('chargingchange', real); real(); }).catch(() => { if (!dead) demo(); });
  else demo();
  return { el, stop: () => { dead = true; clearTimeout(tmr); document.removeEventListener('visibilitychange', vis); if (bat) { bat.removeEventListener('levelchange', real); bat.removeEventListener('chargingchange', real); } } };
}

/* ---------- ping: times a tiny same-origin request, every 10 s while visible ---------- */
function buildPing() {
  const val = E('b', 'su-p-val', { text: '–' }), st = E('span', 'su-p-st', { text: 'Measuring…' }), dot = E('i', 'su-p-dot');
  const line = S('polyline', { class: 'su-p-line', points: '' });
  const spark = S('svg', { viewBox: '0 0 84 26', class: 'su-p-spark', 'aria-hidden': 'true', preserveAspectRatio: 'none' }, line);
  const el = shell('ping', E('div', 'su-p-top', null, E('span', 'su-lbl', { text: 'Ping' }), dot), val, E('div', 'su-p-row', null, st, spark));
  const hist = []; let tmr = 0, busy = false, dead = false;
  const url = () => new URL('robots.txt', document.baseURI).href;
  async function measure() {
    if (busy || dead || document.hidden) return; busy = true;
    const t0 = performance.now(); let ms = -1;
    try {
      const ctl = window.AbortController ? new AbortController() : null, to = setTimeout(() => ctl && ctl.abort(), 4000);
      const r = await fetch(url() + '?su=' + Date.now().toString(36), { method: 'HEAD', cache: 'no-store', credentials: 'omit', signal: ctl ? ctl.signal : undefined });
      clearTimeout(to); if (r.ok || r.status) ms = Math.max(1, Math.round(performance.now() - t0));
    } catch (_) { ms = -1; }
    busy = false; if (dead) return;
    if (ms < 0) { val.textContent = 'Offline'; st.textContent = 'No reply'; el.dataset.q = 'bad'; }
    else {
      hist.push(ms); if (hist.length > 14) hist.shift();
      val.textContent = ms + ' ms';
      const q = ms < 90 ? 'good' : ms < 220 ? 'ok' : 'bad';
      el.dataset.q = q; st.textContent = q === 'good' ? 'Smooth' : q === 'ok' ? 'Fair' : 'Slow';
      const mx = Math.max(60, ...hist);
      line.setAttribute('points', hist.map((v, i) => `${(i / 13 * 84).toFixed(1)},${(24 - v / mx * 21).toFixed(1)}`).join(' '));
      el.setAttribute('aria-label', `Ping widget: ${ms} milliseconds. Arrow keys move it, Delete removes it.`);
    }
  }
  const loop = () => { clearTimeout(tmr); if (dead || document.hidden) return; measure(); tmr = setTimeout(loop, 10000); };
  const vis = () => { if (document.hidden) clearTimeout(tmr); else loop(); };
  document.addEventListener('visibilitychange', vis);
  setTimeout(loop, 300);
  return { el, stop: () => { dead = true; clearTimeout(tmr); document.removeEventListener('visibilitychange', vis); } };
}

/* ---------- music: original tunes played live with Web Audio ---------- */
const TRACKS = [
  { t: 'Blossom Causeway', a: 'Mira Tidewell', bpm: 84, root: 62, minor: 0, prog: [0, 5, 3, 4], len: 156, drums: 1, seed: 11, pal: ['#ffd6e6', '#8fdcec', '#2c86b0', '#ff8fb8'] },
  { t: 'Glass Shallows', a: 'The Lantern Sea', bpm: 70, root: 57, minor: 1, prog: [0, 5, 2, 6], len: 168, drums: 0, seed: 23, pal: ['#c9f1ee', '#5fc6d6', '#1d5f86', '#f6f0c2'] },
  { t: 'Last Car to Kelp Bay', a: 'Nori & Finch', bpm: 96, root: 65, minor: 0, prog: [3, 4, 0, 5], len: 142, drums: 1, seed: 37, pal: ['#ffe2b8', '#f7a582', '#4a6aa8', '#ffd36b'] },
  { t: 'Low Tide Postcard', a: 'Summer Static', bpm: 78, root: 60, minor: 1, prog: [0, 3, 6, 4], len: 150, drums: 1, seed: 51, pal: ['#e4dcff', '#a8b8ff', '#3c4f9c', '#ff9fc4'] },
];
const rng = seed => () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
const mtof = m => 440 * Math.pow(2, (m - 69) / 12);
const Music = (() => {
  let ac = null, out = null, bus = null, noise = null, tk = clamp(store.get('setup.track', 0) | 0, 0, TRACKS.length - 1);
  let playing = false, pos = 0, startAt = 0, step = 0, nextT = 0, timer = 0, motif = null;
  const subs = new Set();
  const T = () => TRACKS[tk], sd = () => 60 / T().bpm / 2;
  const now = () => (playing && ac ? Math.min(T().len, ac.currentTime - startAt) : pos);
  const emit = () => subs.forEach(f => f());
  const SC = [[0, 2, 4, 5, 7, 9, 11], [0, 2, 3, 5, 7, 8, 10]];
  const deg = d => T().root + SC[T().minor][((d % 7) + 7) % 7] + 12 * Math.floor(d / 7);
  function makeMotif() { const R = rng(T().seed); const m = []; for (let i = 0; i < 32; i++) m.push(R() < (i % 2 ? .28 : .62) ? [0, 2, 4, 7, 9, 4, 2, 5][(R() * 8) | 0] : null); return m; }
  function ensure() {
    if (ac) return true;
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return false;
    ac = new AC(); out = ac.createGain(); out.gain.value = .7;
    const dl = ac.createDelay(1), fb = ac.createGain(), wet = ac.createGain(), lp = ac.createBiquadFilter();
    dl.delayTime.value = .33; fb.gain.value = .28; wet.gain.value = .22; lp.type = 'lowpass'; lp.frequency.value = 3200;
    out.connect(lp); lp.connect(ac.destination); out.connect(dl); dl.connect(fb); fb.connect(dl); dl.connect(wet); wet.connect(lp);
    noise = ac.createBuffer(1, ac.sampleRate >> 2, ac.sampleRate); const ch = noise.getChannelData(0); for (let i = 0; i < ch.length; i++) ch[i] = Math.random() * 2 - 1;
    return true;
  }
  const voice = (t, m, len, type, v, att = .01) => {
    const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.value = mtof(m);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + att); g.gain.exponentialRampToValueAtTime(.0004, t + Math.max(att + .05, len));
    o.connect(g); g.connect(bus); o.start(t); o.stop(t + len + .05);
  };
  const kick = t => { const o = ac.createOscillator(), g = ac.createGain(); o.frequency.setValueAtTime(120, t); o.frequency.exponentialRampToValueAtTime(45, t + .12);
    g.gain.setValueAtTime(.32, t); g.gain.exponentialRampToValueAtTime(.0005, t + .26); o.connect(g); g.connect(bus); o.start(t); o.stop(t + .3); };
  const hat = (t, v) => { const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = noise; f.type = 'highpass'; f.frequency.value = 7000;
    g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0005, t + .05); s.connect(f); f.connect(g); g.connect(bus); s.start(t); s.stop(t + .07); };
  function playStep(i, t) {
    const X = T(), s = i % 8, bar = i >> 3, ch = X.prog[bar % 4], d = sd();
    if (s === 0) [0, 2, 4].forEach(k => voice(t, deg(ch + k), d * 8.4, 'triangle', .028, .35));
    if (s === 0 || s === 5) voice(t, deg(ch) - 24, d * (s ? 2.5 : 4), 'sine', .2, .02);
    if (bar >= 2) voice(t, deg(ch + [0, 2, 4, 7, 4, 2, 4, 9][s]) + 12, d * 1.6, 'sine', .045, .005);
    if (bar >= 4 && (bar >> 2) % 2 === 1) { const n = motif[(i % 32)]; if (n != null) voice(t, deg(ch + n) + 12, d * 2.2, 'triangle', .06, .012); }
    if (X.drums && bar >= 4) { if (s === 0 || s === 4) kick(t); if (s % 2) hat(t, .045); }
  }
  function sched() {
    while (nextT < ac.currentTime + .2) {
      if ((step + 1) * sd() >= T().len) { stopSched(); setTimeout(() => { if (playing) skip(1, true); }, Math.max(0, (nextT - ac.currentTime) * 1000 + 400)); return; }
      playStep(step++, nextT); nextT += sd();
    }
  }
  function stopSched() { clearInterval(timer); timer = 0; }
  // stop the notes, fade the bus, then suspend the audio thread (play() resumes it)
  function cut() {
    stopSched();
    if (bus) { const b = bus; b.gain.setTargetAtTime(0, ac.currentTime, .03); bus = null; setTimeout(() => { b.disconnect(); if (!playing && ac.state === 'running') ac.suspend().catch(() => {}); }, 300); }
  }
  function play(from = pos) {
    if (!ensure()) { toast('Sound is not available in this browser'); return; }
    if (ac.state === 'suspended') ac.resume().catch(() => {});
    cut(); motif = motif || makeMotif();
    if (from >= T().len - .5) from = 0;
    bus = ac.createGain(); bus.connect(out);
    step = Math.floor(from / sd()); nextT = ac.currentTime + .06; startAt = nextT - step * sd();
    playing = true; timer = setInterval(sched, 50); sched(); emit();
  }
  function pause() { if (!playing) return; pos = now(); playing = false; cut(); emit(); }
  function skip(k, auto) {
    const was = playing || auto;
    if (k < 0 && now() > 3) { seek(0); return; }
    cut(); playing = false; tk = (tk + k + TRACKS.length) % TRACKS.length; store.set('setup.track', tk); motif = null; pos = 0;
    if (was) play(0); else emit();
  }
  function seek(p) { p = clamp(p, 0, T().len - 1); if (playing) play(p); else { pos = p; emit(); } }
  document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); });
  return { play, pause, skip, seek, toggle: () => (playing ? pause() : play()), now, get playing() { return playing; }, get track() { return T(); },
    sub: f => { subs.add(f); return () => subs.delete(f); } };
})();
function drawArt(c, tr) {
  const g = c.getContext('2d'), s = c.width, R = rng(tr.seed), [p0, p1, p2, p3] = tr.pal;
  const sky = g.createLinearGradient(0, 0, 0, s); sky.addColorStop(0, p1); sky.addColorStop(.62, p0); g.fillStyle = sky; g.fillRect(0, 0, s, s);
  const sx = s * (.25 + R() * .5), sy = s * .5;
  const sun = g.createRadialGradient(sx, sy, 0, sx, sy, s * .32); sun.addColorStop(0, 'rgba(255,255,255,.95)'); sun.addColorStop(.32, p3); sun.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = sun; g.fillRect(0, 0, s, s);
  for (let i = 0; i < 6; i++) {
    const y = s * (.6 + i * .075); g.beginPath(); g.moveTo(0, y);
    for (let x = 0; x <= s; x += s / 16) g.lineTo(x, y + Math.sin(x / s * 6.3 * (1 + i * .3) + R() * 6) * s * .012);
    g.lineTo(s, s); g.lineTo(0, s); g.closePath();
    g.fillStyle = p2; g.globalAlpha = .28 + i * .1; g.fill();
  }
  g.globalAlpha = 1;
  for (let i = 0; i < 22; i++) { g.fillStyle = i % 3 ? 'rgba(255,214,230,.85)' : 'rgba(255,255,255,.8)'; g.beginPath(); g.ellipse(R() * s, R() * s * .55, s * (.012 + R() * .02), s * (.008 + R() * .012), R() * 3, 0, 7); g.fill(); }
  const v = g.createRadialGradient(s / 2, s / 2, s * .3, s / 2, s / 2, s * .75); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,10,30,.25)'); g.fillStyle = v; g.fillRect(0, 0, s, s);
}
const msec = s => { s = Math.max(0, Math.floor(s)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
function buildMusic() {
  const art = E('canvas', 'su-m-art', { width: 144, height: 144, 'aria-hidden': 'true' });
  const ttl = E('b', 'su-m-title'), who = E('span', 'su-m-artist');
  const pp = E('button', 'su-m-pp', { type: 'button', 'aria-label': 'Play' });
  const ctl = E('div', 'su-m-ctl', null,
    E('button', 'su-m-btn', { type: 'button', 'aria-label': 'Previous track', onclick: () => Music.skip(-1) }, icon('prev')), pp,
    E('button', 'su-m-btn', { type: 'button', 'aria-label': 'Next track', onclick: () => Music.skip(1) }, icon('next')));
  pp.addEventListener('click', () => Music.toggle());
  let d = 'M0 9'; for (let i = 0; i < 54; i++) d += ` Q${i * 8 + 4} ${i % 2 ? 15 : 3} ${i * 8 + 8} 9`;
  const wave = S('svg', { class: 'su-m-wave', viewBox: '0 0 420 18', width: 420, height: 18, 'aria-hidden': 'true' }, S('path', { d }));
  const wv = E('div', 'su-m-wv', null, wave), played = E('div', 'su-m-played', null, wv, E('i', 'su-m-flat'));
  const knob = E('i', 'su-m-knob');
  const bar = E('div', 'su-m-bar', { role: 'slider', tabindex: '0', 'aria-label': 'Position', 'aria-valuemin': '0' }, E('i', 'su-m-rest'), played, knob);
  const tc = E('span', 'su-m-el'), tr = E('span', 'su-m-rem');
  const el = shell('music', E('div', 'su-m-top', null, E('div', 'su-m-cover', null, art, E('i', 'su-m-note', null, S('svg', { viewBox: '0 0 24 24', 'aria-hidden': 'true' }, S('path', { d: 'M10 16.5V6.8l8-1.8v9.2' }), S('circle', { cx: 8, cy: 16.6, r: 2.3 }), S('circle', { cx: 16, cy: 14.6, r: 2.3 })))),
    E('div', 'su-m-meta', null, ttl, who), ctl), bar, E('div', 'su-m-times', null, tc, tr));
  let artFor = null, tmr = 0, wa = null;
  function ui() {
    const T = Music.track, p = Music.now(), f = clamp(p / T.len, 0, 1);
    if (artFor !== T) { artFor = T; drawArt(art, T); ttl.textContent = T.t; who.textContent = T.a; }
    el.classList.toggle('playing', Music.playing);
    pp.replaceChildren(icon(Music.playing ? 'pause' : 'play')); pp.setAttribute('aria-label', Music.playing ? 'Pause' : 'Play');
    played.style.width = (f * 100).toFixed(2) + '%'; knob.style.left = (f * 100).toFixed(2) + '%';
    tc.textContent = msec(p); tr.textContent = '-' + msec(T.len - p);
    bar.setAttribute('aria-valuemax', String(T.len)); bar.setAttribute('aria-valuenow', String(Math.floor(p))); bar.setAttribute('aria-valuetext', msec(p) + ' of ' + msec(T.len));
    // the wave drifts in one finite half-second step per tick (no endless animation); static when covered, hidden or calm
    if (wa) { wa.cancel(); wa = null; }
    if (Music.playing && !document.hidden && !still() && !covered() && wv.animate) {
      const x = -((p * 17.8) % 16);
      wa = wv.animate([{ transform: `translateX(${x.toFixed(2)}px)` }, { transform: `translateX(${(x - 9).toFixed(2)}px)` }], { duration: 510, fill: 'forwards' });
    }
    clearTimeout(tmr); if (Music.playing && !document.hidden) tmr = setTimeout(ui, 500);
  }
  bar.addEventListener('pointerdown', e => { const r = bar.getBoundingClientRect(); Music.seek((e.clientX - r.left) / r.width * Music.track.len); e.stopPropagation(); });
  bar.addEventListener('keydown', e => { const k = { ArrowLeft: -5, ArrowRight: 5, PageDown: -15, PageUp: 15 }[e.key]; if (k) { e.preventDefault(); e.stopPropagation(); Music.seek(Music.now() + k); } });
  const un = Music.sub(ui); ui();
  return { el, stop: () => { un(); clearTimeout(tmr); if (wa) wa.cancel(); Music.pause(); } };
}

/* =====================================================================
   LIVE WALLPAPER: Bloom Harbor (clear water, caustic light, cherry blossom, a seaside tram)
   ===================================================================== */
const Bloom = (() => {
  const P = () => window.ErrorOSBloom;
  /* the live layer */
  let cv = null, sc = null, raf = 0, last = 0, t0 = 0, tt = 0, mo = null, rT = 0, bad = 0;
  const want = () => cur.live && wallId() === LIVE_ID && isDesk() && !!deskEra();
  function mount() {
    const wp = $('#desktop .wallpaper'); if (!wp) return;
    if (!cv) { cv = E('canvas', 'su-live', { 'aria-hidden': 'true' }); }
    if (cv.parentNode !== wp) { wp.prepend(cv); sc = null; }
    size();
  }
  function size() {
    if (!cv || !P()) return;
    const r = cv.parentNode.getBoundingClientRect(); if (!r.width) return;
    const k = still() ? Math.min(1, 1600 / r.width) : Math.min(.6, 960 / r.width);
    const w = Math.round(r.width * k), h = Math.round(r.height * k);
    if (sc && sc.W === w && sc.H === h) return;
    cv.width = w; cv.height = h; sc = P().scene(w, h, false);
    if (still()) { const g = cv.getContext('2d'); for (let i = 0; i < 4; i++) P().frame(sc, g, 15.2 + i * .1, .1); }
  }
  function unmount() { stop(); if (cv) cv.remove(); cv = null; sc = null; }
  function loop(ts) {
    raf = 0;
    if (!cv || !sc || document.hidden || covered() || still()) return;
    raf = requestAnimationFrame(loop);
    if (ts - last < 32) return;
    const dt = Math.min(.1, (ts - (last || ts)) / 1000); last = ts; tt += dt;
    P().frame(sc, cv.getContext('2d'), t0 + tt, dt);
  }
  function stop() { cancelAnimationFrame(raf); raf = 0; last = 0; }
  function sync() {
    if (!want()) { unmount(); return; }
    if (!P()) { if (!bad) need('setup-bloom.js').then(sync, () => { if (!bad) toast('The live wallpaper could not load'); bad = 1; }); return; }
    mount(); if (!sc) return;
    if (still()) { stop(); size(); return; }
    if (!raf && !document.hidden && !covered()) { t0 = t0 || 15; raf = requestAnimationFrame(loop); }
    if (!mo && $('#windows')) { mo = new MutationObserver(() => { clearTimeout(rT); rT = setTimeout(sync, 60); }); mo.observe($('#windows'), { subtree: true, childList: true, attributes: true, attributeFilter: ['class', 'hidden'] }); }
  }
  /* a still frame on any canvas (resolves when the painter is loaded) */
  const render = (c, w, h, o) => need('setup-bloom.js').then(() => P().render(c, w, h, o));
  addEventListener('resize', () => { clearTimeout(rT); rT = setTimeout(() => { if (cv) { size(); sync(); } }, 200); });
  document.addEventListener('visibilitychange', () => sync());
  return { render, sync, get running() { return !!raf; }, get mounted() { return !!cv; } };
})();

/* =====================================================================
   SHARE LINKS: #setup=<base64url of a tiny whitelisted object>
   ===================================================================== */
const b64u = s => btoa(unescape(encodeURIComponent(s))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const unb64u = s => decodeURIComponent(escape(atob(s.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((s.length + 3) % 4))));
const SHARE_KEYS = ['v', 'e', 't', 'w', 'c', 'a', 'l', 'p', 'o', 'g'];
/* Glass effects (glassfx.js): saved per era by that module (deskera.glass.<era>); a share link carries it as g = 0..3
   (Off, Blur, Liquid glass, Prism); anything else in a link is dropped */
const GL = () => window.ErrorOSGlassFx;
const GLV = ['off', 'blur', 'liquid', 'prism'];
// only wallpapers the desktop picker offers (no phone-only art, never "photo")
function wallOk(id) {
  const w = W(); if (id === '') return true;
  if (typeof id !== 'string' || !/^[a-z0-9-]{1,40}$/.test(id) || id === 'photo' || !w || !w.list) return false;
  return ['desk', 'tile', 'solid'].some(k => w.list(k).some(x => x.id === id));
}
function encode() {
  const o = { v: 1, e: eraId(), t: TB.indexOf(cur.tb), w: WK.reduce((m, k, i) => m | (cur.w[k] ? 1 << i : 0), 0), c: CS.findIndex(c => c[0] === cur.cs), a: cur.ac, l: cur.live, p: wallId() };
  const pos = WK.map(k => cur.pos[k] || [-1, -1]).flat(); if (pos.some(n => n >= 0)) o.o = pos;
  if (GL() && GL().saved() && GLV.includes(GL().level())) o.g = GLV.indexOf(GL().level());
  return b64u(JSON.stringify(o));
}
function decode(str) {
  if (typeof str !== 'string' || str.length > 600 || !/^[A-Za-z0-9_-]+$/.test(str)) return null;
  let o; try { o = JSON.parse(unb64u(str)); } catch (_) { return null; }
  if (!o || typeof o !== 'object' || Array.isArray(o) || Object.keys(o).some(k => !SHARE_KEYS.includes(k)) || o.v !== 1) return null;
  const int = (v, a, b, d) => (Number.isInteger(v) ? clamp(v, a, b) : d);
  const s = blank();
  s.tb = TB[int(o.t, 0, 2, 0)]; const m = int(o.w, 0, 15, 0); WK.forEach((k, i) => { s.w[k] = m & (1 << i) ? 1 : 0; });
  s.cs = CS[int(o.c, 0, CS.length - 1, 0)][0]; s.ac = int(o.a, 0, ACC.length - 1, 0);
  if (Array.isArray(o.o) && o.o.length === 8 && o.o.every(n => Number.isInteger(n))) WK.forEach((k, i) => { const x = o.o[i * 2], y = o.o[i * 2 + 1]; if (x >= 0 && y >= 0) s.pos[k] = [clamp(x, 0, 1000), clamp(y, 0, 1000)]; });
  const era = typeof o.e === 'string' && /^[a-z0-9]{1,12}$/.test(o.e) && A.ERAS.some(e => e.id === o.e && e.kind === 'desk') ? o.e : '';
  const wall = typeof o.p === 'string' && wallOk(o.p) ? o.p : null;
  s.live = o.l === 1 && wall === LIVE_ID ? 1 : 0;   // live only goes with the Bloom Harbor wallpaper it animates
  const glass = Number.isInteger(o.g) && o.g >= 0 && o.g < GLV.length ? GLV[o.g] : null;
  return { s, era, wall, glass };
}
const shareLink = () => location.origin + location.pathname + '?era=' + encodeURIComponent(eraId()) + '#setup=' + encode();
function copyText(t) {
  if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(t).then(() => true, () => legacyCopy(t));
  return Promise.resolve(legacyCopy(t));
}
function legacyCopy(t) { const ta = E('textarea', 'su-offscreen', { readonly: true }); ta.value = t; document.body.append(ta); ta.select(); let ok = false; try { ok = document.execCommand('copy'); } catch (_) { ok = false; } ta.remove(); return ok; }
let shared = 0;
function readShare() { const m = /(?:^|[#&])setup=([A-Za-z0-9_-]{1,600})(?:&|$)/.exec(location.hash || ''); return m ? decode(m[1]) : null; }
let pending = null;
function checkShare() {
  if (pending === null) { pending = readShare() || false; if (pending === false && /setup=/.test(location.hash)) { clearHash(); setTimeout(() => toast('That setup link is not valid'), 900); } }
  if (!pending || !deskEra() || !isDesk()) return;
  const p = pending; pending = false; setTimeout(() => sharePrompt(p), 700);
}
const clearHash = () => { try { history.replaceState(null, '', location.pathname + location.search); } catch (_) { /* file:// */ } };
function sharePrompt(p) {
  if (!uiCss) { need('setup-panel.css').then(() => { uiCss = 1; sharePrompt(p); }, () => clearHash()); return; }
  close(); $$('.su-ask').forEach(n => n.remove());
  const s = p.s, items = [], other = p.era && p.era !== eraId() ? p.era : '', tms = MODES[p.era || eraId()] || ['normal'];
  if (p.s.tb !== 'normal') items.push(TB_NAMES[s.tb] + ' taskbar' + (tms.includes(s.tb) ? '' : ' (not in this era)'));
  const ws = WK.filter(k => s.w[k]).map(k => W_TITLE[k]); items.push(ws.length ? 'Widgets: ' + ws.join(', ') : 'No widgets');
  if (s.w.clock) items.push('Clock style: ' + CS.find(c => c[0] === s.cs)[1]);
  if (p.wall !== null) { const w = W() && W().byId(p.wall); items.push('Wallpaper: ' + (p.wall === '' ? 'era default' : w ? w.name : p.wall) + (p.wall === LIVE_ID && s.live ? ' (live)' : '')); }
  items.push('Accent: ' + ACC_NAMES[s.ac]);
  if (p.glass && GL()) items.push('Glass effects: ' + GL().NAMES[p.glass]);
  const ok = E('button', 'su-btn su-pri', { type: 'button', text: 'Apply' }), no = E('button', 'su-btn', { type: 'button', text: 'Not now' });
  const box = E('div', 'su-ask', { role: 'alertdialog', 'aria-modal': 'false', 'aria-labelledby': 'su-ask-t', 'data-skin': skin() },
    E('div', 'su-ask-in', null, E('div', 'su-ask-ic', null, icon('sliders')), E('h2', '', { id: 'su-ask-t', text: 'Apply this shared setup?' }),
      E('p', 'su-ask-sub', { text: other ? `Someone shared their ErrorOS desktop setup with you. It was made for the ${(A.ERAS.find(e => e.id === other) || {}).name || other} desktop, so Apply switches to that era. It only changes its look in this browser.`
        : 'Someone shared their ErrorOS desktop setup with you. It only changes the look of this era in this browser.' }),
      E('ul', 'su-ask-list', null, items.map(t => E('li', '', { text: t }))), E('div', 'su-ask-btns', null, no, ok)));
  const done = () => { clearHash(); box.classList.remove('in'); setTimeout(() => box.remove(), 200); };
  ok.onclick = () => {
    if (other) {   // the link names another desktop era: save it there, then open that era
      store.set('setup.' + other, s); if (p.wall !== null) setWall(p.wall, other); if (p.glass && GL()) GL().set(p.glass, other);
      clearHash(); location.assign(location.pathname + '?era=' + encodeURIComponent(other)); return;
    }
    cur = s; cur.look = ''; save(); if (p.wall !== null) setWall(p.wall); if (p.glass && GL()) GL().set(p.glass); applyAll(true); done(); toast('Shared setup applied'); sfx('notify');
  };
  no.onclick = done;
  box.addEventListener('keydown', e => { if (e.key === 'Escape') { e.stopPropagation(); done(); } });
  document.body.append(box);
  requestAnimationFrame(() => { box.classList.add('in'); ok.focus({ preventScroll: true }); });
}

/* =====================================================================
   THE PANEL: a checklist with an options pane
   ===================================================================== */
const ITEMS = [
  ['island', 'Island taskbar', 'A floating pill, detached from the edge'],
  ['side', 'Side taskbar', 'Stand the taskbar up on the left'],
  ['music', 'Music widget', 'Glass player with original tunes'],
  ['clock', 'Day clock style', 'The day in big type'],
  ['battery', 'Battery widget', 'Charge at a glance'],
  ['ping', 'Ping widget', 'How quick this site answers'],
  ['look', 'Pick a look', 'Ready-made setups'],
  ['share', 'Share my setup', 'Copy a link to this desktop'],
  ['wall', 'New wallpaper', 'Bloom Harbor, still or live'],
  ['glass', 'Glass effects', 'Off, Blur, Liquid glass or Prism'],
];
let panel = null, sel = 'island', lastFocus = null;
function isOn(k) {
  if (k === 'island' || k === 'side') return cur.tb === k && modes().includes(k);
  if (WK.includes(k)) return !!cur.w[k];
  if (k === 'look') return !!cur.look;
  if (k === 'share') return !!shared;
  if (k === 'wall') return wallId() === LIVE_ID;
  if (k === 'glass') return !!GL() && GL().level() !== 'off';
  return false;
}
const disabled = k => (k === 'island' || k === 'side') && !modes().includes(k);
function toggleItem(k) {
  if (disabled(k)) { toast('This era keeps its own taskbar'); return; }
  if (k === 'island' || k === 'side') { cur.tb = cur.tb === k ? 'normal' : k; cur.look = ''; save(); applyTb(true); }
  else if (WK.includes(k)) setWidget(k, !cur.w[k]);
  else if (k === 'wall') { if (wallId() === LIVE_ID) { cur.live = 0; setWall(''); } else { cur.live = still() ? 0 : 1; setWall(LIVE_ID); } cur.look = ''; save(); Bloom.sync(); }
  else if (k === 'share') { doShare(); }
  else if (k === 'glass') { const G = GL(); if (G) G.set(G.level() !== 'off' ? 'off' : G.def() !== 'off' ? G.def() : 'blur'); } // on/off switch; the detail picks Blur or Liquid
  else if (k === 'look') { select(k); return; }
  sfx('tap'); select(k);
}
function doShare() {
  const link = shareLink();
  copyText(link).then(ok => { shared = 1; refreshPanel(); toast(ok ? 'Link copied. Send it to a friend.' : 'Copy the link from the box'); });
  return link;
}
function open(k) {
  if (!deskEra() || !isDesk()) { toast('Setup Studio works in the desktop eras'); return; }
  if (!uiCss) { need('setup-panel.css').then(() => { uiCss = 1; open(k); }, () => toast('Setup Studio could not load')); return; }
  if (k) sel = typeof k === 'string' && (k === 'clock' || WK.includes(k) || ITEMS.some(i => i[0] === k)) ? k : sel;
  if (panel) { refreshPanel(); return; }
  lastFocus = document.activeElement;
  A.Menu.closeAll && A.Menu.closeAll(); A.Desk && A.Desk.closeFlyouts && A.Desk.closeFlyouts();
  panel = E('section', 'su-panel', { role: 'dialog', 'aria-label': 'Setup Studio', 'data-skin': skin() });
  const x = E('button', 'su-close', { type: 'button', 'aria-label': 'Close Setup Studio', onclick: close }, icon('x'));
  const head = E('header', 'su-head', null, E('div', 'su-logo', null, icon('sliders')), E('div', 'su-ht', null, E('h2', '', { text: 'Setup Studio' }), E('p', '', { text: 'Make this desktop yours' })), x);
  const list = E('div', 'su-list', { role: 'list' });
  ITEMS.forEach(([k, label, hint]) => {
    const chk = E('button', 'su-chk', { type: 'button', role: 'switch', 'aria-label': label, onclick: e => { e.stopPropagation(); toggleItem(k); } }, icon('check'));
    const lab = E('button', 'su-lab', { type: 'button', onclick: () => select(k) }, E('b', '', { text: label }), E('small', '', { text: hint }));
    list.append(E('div', 'su-row', { role: 'listitem', 'data-k': k }, chk, lab));
  });
  const prog = E('div', 'su-prog', null, E('i'), E('span'));
  panel.append(head, E('div', 'su-body', null, E('div', 'su-side', null, list, prog), E('div', 'su-detail', { 'aria-live': 'polite' })));
  panel.addEventListener('keydown', e => {
    if (e.key === 'Escape') { e.stopPropagation(); close(); return; }
    if ((e.key === 'ArrowDown' || e.key === 'ArrowUp') && e.target.closest('.su-list')) {
      e.preventDefault(); const rows = $$('.su-lab', panel), i = rows.indexOf(e.target.closest('.su-row') && $('.su-lab', e.target.closest('.su-row')));
      const n = rows[(i + (e.key === 'ArrowDown' ? 1 : -1) + rows.length) % rows.length]; n.focus(); select(n.parentNode.dataset.k);
    }
  });
  document.body.append(panel);
  refreshPanel();
  requestAnimationFrame(() => { panel.classList.add('in'); const f = $(`.su-row[data-k="${sel}"] .su-lab`, panel); f && f.focus({ preventScroll: true }); });
  sfx('open');
}
function close() {
  if (!panel) return; const p = panel; panel = null; p.classList.remove('in');
  setTimeout(() => p.remove(), still() ? 0 : 220);
  if (lastFocus && lastFocus.focus && document.contains(lastFocus)) lastFocus.focus({ preventScroll: true });
}
function select(k) { sel = k; refreshPanel(); }
function refreshPanel() {
  if (!panel) return;
  panel.dataset.skin = skin(); panel.style.setProperty('--su-ac', ACC[cur.ac]);
  let n = 0;
  $$('.su-row', panel).forEach(r => {
    const k = r.dataset.k, on = isOn(k), dis = disabled(k); if (on) n++;
    r.classList.toggle('on', on); r.classList.toggle('sel', k === sel); r.classList.toggle('dis', dis);
    const c = $('.su-chk', r); c.setAttribute('aria-checked', String(on)); c.setAttribute('aria-disabled', String(dis));
    $('.su-lab', r).setAttribute('aria-current', k === sel ? 'true' : 'false');
    if (k === 'glass' && GL()) $('.su-lab small', r).textContent = 'Now: ' + GL().NAMES[GL().level()];
  });
  const pr = $('.su-prog', panel); pr.firstChild.style.transform = `scaleX(${n / ITEMS.length})`; pr.lastChild.textContent = `${n} of ${ITEMS.length} set up`;
  const d = $('.su-detail', panel); d.replaceChildren(...detail(sel).filter(Boolean));
}
const seg = (opts, val, on) => E('div', 'su-seg', { role: 'radiogroup' }, opts.map(([v, label, dis]) => E('button', 'su-segb' + (v === val ? ' on' : ''), { type: 'button', role: 'radio', 'aria-checked': String(v === val), disabled: dis || null, onclick: () => on(v) }, label)));
// Settings and other tabs change the glass level too: keep the checklist and the options in step
document.addEventListener('erroros:glass', () => refreshPanel());
const sw = (label, on, act) => E('button', 'su-sw' + (on ? ' on' : ''), { type: 'button', role: 'switch', 'aria-checked': String(on), onclick: act }, E('i'), E('span', '', { text: label }));
function tbPreview(m) { return E('div', 'su-tbpv', { 'data-tb': m }, E('i', 'su-tbpv-bar'), E('i', 'su-tbpv-w')); }
function detail(k) {
  const h = (t, p) => [E('h3', '', { text: t }), p ? E('p', 'su-muted', { text: p }) : null];
  if (k === 'island' || k === 'side') {
    const ms = modes();
    return [...h('Taskbar', ms.length > 1 ? 'Pick how the taskbar sits. Start, menus, snapping and maximised windows follow it.' : 'This era keeps its own taskbar, the way it really looked.'),
      E('div', 'su-cards', { role: 'radiogroup', 'aria-label': 'Taskbar style' }, TB.map(m => E('button', 'su-card-o' + (cur.tb === m || (m === 'normal' && !ms.includes(cur.tb)) ? ' on' : ''),
        { type: 'button', role: 'radio', 'aria-checked': String(cur.tb === m), disabled: ms.includes(m) ? null : true, onclick: () => { cur.tb = m; cur.look = ''; save(); applyTb(true); refreshPanel(); sfx('tap'); } }, tbPreview(m), E('span', '', { text: TB_NAMES[m] }))))];
  }
  if (k === 'clock') {
    return [...h('Day clock', 'The weekday in big type, with the date and time under it.'), sw('Show the day clock', !!cur.w.clock, () => setWidget('clock', !cur.w.clock)),
      E('div', 'su-cards su-cs', { role: 'radiogroup', 'aria-label': 'Clock style' }, CS.map(([v, label]) => E('button', 'su-card-o' + (cur.cs === v ? ' on' : ''), { type: 'button', role: 'radio', 'aria-checked': String(cur.cs === v),
        onclick: () => { cur.cs = v; cur.look = ''; if (!cur.w.clock) cur.w.clock = 1; save(); renderWidgets(); refreshPanel(); sfx('tap'); } }, E('div', 'su-cspv', { 'data-style': v }, E('b', '', { text: 'Tuesday' }), E('small', '', { text: '1 December · 8:33' })), E('span', '', { text: label })))),
      cur.w.clock ? E('button', 'su-link', { type: 'button', text: 'Reset its position', onclick: () => { delete cur.pos.clock; save(); place('clock'); } }) : null];
  }
  if (WK.includes(k)) {
    const txt = { music: 'Album art, the track, play controls and a progress line that turns into a wave while it plays. Four original tunes, made live by your browser.',
      battery: navigator.getBattery ? 'Reads your device battery when the browser shares it.' : 'This browser does not share the battery level, so the widget shows a demo value.',
      ping: 'Times a tiny request to this site every 10 seconds while the tab is open. Nothing else is contacted.' }[k];
    return [...h(W_TITLE[k] + ' widget', txt), sw('Show on the desktop', !!cur.w[k], () => setWidget(k, !cur.w[k])),
      E('p', 'su-muted su-tip', { text: 'Drag it anywhere. It snaps to edges and to other widgets. With the keyboard: focus it, then use the arrow keys, or Delete to remove it.' }),
      cur.w[k] ? E('button', 'su-link', { type: 'button', text: 'Reset its position', onclick: () => { delete cur.pos[k]; save(); place(k); } }) : null];
  }
  if (k === 'look') {
    return [...h('Pick a look', 'One tap sets the taskbar, widgets, clock, wallpaper and accent.'),
      E('div', 'su-looks', null, LOOKS.map(L => lookCard(L))),
      E('h4', '', { text: 'Accent' }), E('div', 'su-accents', { role: 'radiogroup', 'aria-label': 'Accent colour' }, ACC.map((c, i) => E('button', 'su-acc' + (cur.ac === i ? ' on' : ''),
        { type: 'button', role: 'radio', 'aria-checked': String(cur.ac === i), 'aria-label': ACC_NAMES[i], title: ACC_NAMES[i], style: '--c:' + c, onclick: () => { cur.ac = i; cur.look = ''; save(); applyAll(); } })))];
  }
  if (k === 'share') {
    const f = E('input', 'su-field', { type: 'text', readonly: true, 'aria-label': 'Share link', spellcheck: 'false' }); f.value = shareLink();
    f.addEventListener('focus', () => f.select());
    return [...h('Share my setup', 'A link with your taskbar, widgets, clock style, accent, wallpaper and glass level. Your files and photos never go in it.'),
      E('div', 'su-share', null, f, E('button', 'su-btn su-pri', { type: 'button', onclick: () => { f.value = doShare(); } }, icon('copy'), E('span', '', { text: 'Copy link' }))),
      shared ? E('p', 'su-ok', { text: 'Copied. Whoever opens it is asked before anything changes.' }) : null];
  }
  if (k === 'glass') {
    const G = GL(); if (!G) return h('Glass effects', 'Glass effects are not available here.');
    const lv = G.level(), info = G.describe();
    return [...h('Glass effects', 'How see-through this desktop is: the taskbar, Start, menus, flyouts, these widgets and window title bars. Saved for this era, the same choice as in Settings.'),
      E('div', 'su-cards su-gls', { role: 'radiogroup', 'aria-label': 'Glass effects' }, G.LEVELS.map(v => E('button', 'su-card-o' + (lv === v ? ' on' : ''),
        { type: 'button', role: 'radio', 'aria-checked': String(lv === v), title: G.HINT[v], onclick: () => { G.set(v); sfx('tap'); } },
        E('div', 'su-glpv', { 'data-l': v }, E('i')), E('span', '', { text: G.NAMES[v] })))),
      E('p', 'su-muted su-tip', { text: info.note || (info.hint + '.' + (info.saved ? '' : ' This is the era\u2019s own look.')) })];
  }
  if (k === 'wall') {
    const on = wallId() === LIVE_ID, w = W() && W().byId(LIVE_ID);
    const pv = E('div', 'su-wallpv', { style: w ? `background-image:url("${w.thumb}")` : '' }, E('span', 'su-badge', { text: on && cur.live ? (still() ? 'Live · paused for calm motion' : 'Live') : on ? 'Still' : 'Preview' }));
    const set = m => { if (m === 'off') { cur.live = 0; if (on) setWall(''); } else { cur.live = m === 'live' ? 1 : 0; setWall(LIVE_ID); } cur.look = ''; save(); Bloom.sync(); refreshPanel(); };
    return [...h('Bloom Harbor', 'Clear shallow water with soft caustic light, a blossom tree and a little seaside tram. Live mode draws it as it moves, and pauses when a window covers it or the tab is hidden.'),
      pv, seg([['off', 'Off'], ['still', 'Still'], ['live', 'Live']], !on ? 'off' : cur.live ? 'live' : 'still', set),
      E('button', 'su-link', { type: 'button', text: 'More wallpapers…', onclick: () => { close(); W() && W().open(); } })];
  }
  return [];
}
function lookCard(L) {
  const w = W(), era = eraId(), wid = L.wall || ((w && w.DEFAULT) || {})[era] || '', wp = wid && w ? w.byId(wid) : null;
  const pv = E('div', 'su-lookpv', { 'data-tb': L.tb, style: `--c:${ACC[L.ac]};` + (wp && wp.thumb ? `background-image:url("${wp.thumb}")` : wp && wp.solid ? `background:${wp.solid}` : '') },
    E('i', 'su-tbpv-bar'), L.w.includes('clock') ? E('i', 'su-lp-clock') : null, L.w.includes('music') ? E('i', 'su-lp-music') : null,
    L.w.includes('battery') ? E('i', 'su-lp-bat') : null, L.w.includes('ping') ? E('i', 'su-lp-ping') : null);
  return E('button', 'su-look' + (cur.look === L.id ? ' on' : ''), { type: 'button', 'aria-pressed': String(cur.look === L.id), onclick: () => applyLook(L.id) }, pv, E('span', '', { text: L.name }));
}
function applyLook(id) {
  const L = LOOKS.find(l => l.id === id); if (!L || !deskEra()) return;
  const ms = modes();
  cur = blank(); cur.tb = ms.includes(L.tb) ? L.tb : ms.includes('island') && L.tb === 'side' ? 'island' : 'normal';
  L.w.forEach(k => { cur.w[k] = 1; }); cur.cs = L.cs; cur.ac = L.ac; cur.live = L.live ? 1 : 0; cur.look = L.id;
  save(); setWall(L.wall); WK.forEach(k => drop(k)); applyAll(true); sfx('notify');
}

/* =====================================================================
   WIRING: era switches, the desktop menu, settings
   ===================================================================== */
function applyAll(anim) {
  applyTb(anim); renderWidgets();
  if (layer) { layer.dataset.skin = skin(); layer.style.setProperty('--su-ac', ACC[cur.ac]); }
  Bloom.sync(); refreshPanel();
}
function onEra() {
  const id = deskEra();
  if (id !== curEra) { WK.forEach(k => drop(k)); curEra = id; cur = id ? load(id) : blank(); close(); }
  applyAll(false); checkShare();
  setTimeout(placeAll, 60);
}
// the right-click menus are drawn by app.js, linux.js and the era files: add our items to the ones on the desktop and the taskbar
const M = A.Menu, open0 = M.open;
M.open = function (items, x, y, opts) {
  try {
    const ev = window.event, t = ev && ev.type === 'contextmenu' && ev.target;
    if (t && t.closest && !(opts && opts.level) && deskEra() && isDesk() && t.closest('#desktop') && !t.closest('.su-w')) {
      const onBar = t.closest('#taskbar') && !t.closest('.pin, .task, #start-btn, .tray');
      const onDesk = !t.closest('.window, .taskbar, .start-menu, .flyout, .menubar, input, textarea, .menu-list, .d-icon, .lx-own, .taskview');
      if (onBar || onDesk) {
        const list = (typeof items === 'function' ? items() : items).slice();
        const item = { label: 'Customize setup…', icon: MENU_IC, act: () => open() };
        need('setup-panel.css').then(() => { uiCss = 1; }, () => {}); // warm up, so the click opens at once
        if (onBar) {
          const ms = modes(), pick = m => () => { cur.tb = m; cur.look = ''; save(); applyTb(true); refreshPanel(); };
          // the Dock already has "Position on Screen": make it real (Left = side, Bottom = normal) instead of adding a second control
          const posAt = list.findIndex(it => it && it.label === 'Position on Screen' && it.sub);
          if (posAt >= 0 && ms.includes('side')) {
            const side = cur.tb === 'side';
            list[posAt] = Object.assign({}, list[posAt], { sub: [{ label: 'Left', check: side, act: pick('side') }, { label: 'Bottom', check: !side, act: pick('normal') }, { label: 'Right', disabled: true }] });
            list.push({ sep: true }, item);
          } else {
            if (ms.length > 1) list.push({ sep: true }, { label: 'Taskbar style', sub: ms.map(m => ({ label: TB_NAMES[m], check: cur.tb === m, act: pick(m) })) });
            list.push(ms.length > 1 ? item : { sep: true }, ...(ms.length > 1 ? [] : [item]));
          }
        } else {
          let at = -1; list.forEach((it, i) => { if (it && it.label && /personali|background|wallpaper/i.test(it.label)) at = i; });
          if (at >= 0) list.splice(at + 1, 0, item); else list.push({ sep: true }, item);
        }
        items = list;
      }
    }
  } catch (_) { /* never break a menu */ }
  const m = open0.call(this, items, x, y, opts);
  // m2020 places Dock menus above the Dock: with the Dock on the left, put them beside it instead (after the era positions them)
  if (m && opts && /m20-dockmenu/.test(opts.cls || '') && !opts.level && document.body.classList.contains('su-tb-side') && eraId() === 'm2020') {
    const ev = window.event, cy = ev && ev.clientY != null ? ev.clientY : innerHeight / 2;
    Promise.resolve().then(() => {
      const t = $('#taskbar').getBoundingClientRect(), top = clamp(cy - m.offsetHeight / 2, 28, innerHeight - m.offsetHeight - 4);
      m.style.left = Math.round(t.right + 12) + 'px'; m.style.top = Math.round(top) + 'px'; m.style.setProperty('--ay', Math.round(cy - top) + 'px'); m.classList.add('su-side-menu');
    });
  }
  return m;
};
// body classes are rebuilt on every era start: put ours back
let bT = 0;
new MutationObserver(() => {
  const want = deskEra() && modes().includes(cur.tb) ? cur.tb : 'normal', b = document.body;
  if (b.classList.contains('su-tb-island') !== (want === 'island') || b.classList.contains('su-tb-side') !== (want === 'side')) { clearTimeout(bT); bT = setTimeout(() => applyTb(false), 0); }
  if (Bloom.mounted || cur.live) { clearTimeout(Bloom._t); Bloom._t = setTimeout(Bloom.sync, 80); }
}).observe(document.body, { attributes: true, attributeFilter: ['class'] });
new MutationObserver(() => setTimeout(onEra, 0)).observe(document.documentElement, { attributes: true, attributeFilter: ['data-era'] });
const deskEl = $('#desktop');
if (deskEl) new MutationObserver(() => setTimeout(onEra, 0)).observe(deskEl, { attributes: true, attributeFilter: ['hidden'] });
// the wallpaper choice lives in walls.js: follow it for the live layer
new MutationObserver(() => { clearTimeout(Bloom._w); Bloom._w = setTimeout(() => { Bloom.sync(); tone(); refreshPanel(); }, 50); }).observe(document.head, { childList: true, subtree: true, characterData: true });
// a #setup= link opened in a tab that already runs ErrorOS only changes the hash
addEventListener('hashchange', () => { if (/setup=/.test(location.hash)) { pending = null; checkShare(); } });
let rzT = 0; addEventListener('resize', () => { clearTimeout(rzT); rzT = setTimeout(placeAll, 120); });
addEventListener('keydown', e => { if (panel && e.key === 'Escape' && !e.defaultPrevented) close(); });
document.addEventListener('pointerdown', e => { if (panel && !panel.contains(e.target) && !e.target.closest('.menu-list, .su-w, .eos-walls, .su-ask')) close(); }, true);

window.ErrorOSSetup = {
  open, close, toggle: () => (panel ? close() : open()), supported: () => !!deskEra(),
  get: () => JSON.parse(JSON.stringify(cur)),
  set(o) { const c = clean(Object.assign(JSON.parse(JSON.stringify(cur)), o || {})); if (!c || !deskEra()) return false; cur = c; save(); applyAll(true); return true; },
  applyLook, LOOKS, shareLink, readShare, decode, encode, renderBloom: Bloom.render, bloom: Bloom, music: Music,
};
onEra();
})();
