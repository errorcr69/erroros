/* ErrorOS phone feel: wallpaper parallax and Perspective Zoom, for every phone era (current and future).
   - Page parallax: while the home pages scroll (touch, mouse drag, momentum, dots, Home key) the wallpaper slides
     by a fraction of the scroll, as a slower layer behind the icons. Across ALL pages it travels about 8-10% of a page
     width on the Slab (iOS) eras and up to 20% on the Robot (Android) eras, whose launchers scroll the wallpaper more.
     The wallpaper element is widened by exactly that travel, so no edge ever shows.
   - Perspective Zoom (Slab eras): on a real phone, tilting it moves the wallpaper a few px. It reuses the eased
     --lx / --ly tilt that app.js (glassLight) already publishes; this file only marks that real tilt exists.
   Only the wallpaper's own `translate` property and one custom property on it change, so the era transforms
   (lock-screen zoom, blur-scale behind apps, app zoom) keep working on `transform`.
   Off under reduced motion, body.no-motion and html.perf-lite. No app.js changes: it finds the pages by itself. */
(() => {
  'use strict';
  const D = document, root = D.documentElement;
  const calm = () => D.body.classList.contains('no-motion') || root.classList.contains('perf-lite') || matchMedia('(prefers-reduced-motion: reduce)').matches;
  /* how far the wallpaper travels across all pages, as a fraction of a page width */
  const span = (n, ios) => n < 2 ? 0 : Math.min(ios ? .1 : .2, Math.max(.08, (ios ? .04 : .06) * (n - 1)));
  let cur = null;

  function bind() {
    const stage = D.getElementById('phonestage');
    const screen = stage && !stage.hidden && stage.querySelector('.device > .screen');
    const pages = screen && screen.querySelector(':scope > .p-home .p-pages'), wall = screen && screen.querySelector(':scope > .p-wall');
    if (!pages || !wall) { cur = null; return; }
    if (!cur || cur.pages !== pages || cur.wall !== wall) {
      const home = pages.closest('.p-home');
      cur = { pages, wall, home, T: 0, W: 0, n: 0, raf: 0, q: -1, ios: D.body.classList.contains('phone-ios') };
      extras(cur, screen);
    }
    paint();
  }
  function measure(c) {
    const W = c.pages.clientWidth, n = W ? Math.round(c.pages.scrollWidth / W) : 0;
    const T = calm() ? 0 : Math.round(W * span(n, c.ios));
    c.W = W; c.n = n;
    if (T === c.T) return;
    c.T = T;
    c.wall.style.marginRight = T ? -T + 'px' : '';
    c.wall.classList.toggle('px-wall', !!T);
    if (!T) c.wall.style.removeProperty('--px');
  }
  function paint() {
    const c = cur; if (!c) return;
    c.raf = 0;
    if (!c.wall.isConnected) { cur = null; return; }
    measure(c);
    libSlide(c);
    if (!c.T) return;
    const max = (c.n - 1) * c.W, p = max > 0 ? Math.max(0, Math.min(1, c.pages.scrollLeft / max)) : 0;
    c.wall.style.setProperty('--px', (-p * c.T).toFixed(2) + 'px');
  }
  /* App Library (last page on 2025+): the dock and the Search pill / dots ride away with the last home page,
     and the wallpaper frosts over, as on the real phone. A pre-blurred copy of the wallpaper (painted once) fades in. */
  function libSlide(c) {
    const lib = c.pages.lastElementChild;
    if (!lib || !lib.classList.contains('iw-lib') || c.n < 2) { if (c.q > 0) setQ(c, 0); return; }
    const q = Math.max(0, Math.min(1, (c.pages.scrollLeft - (c.n - 2) * c.W) / (c.W || 1)));
    if (Math.abs(q - c.q) > .002) setQ(c, q);
  }
  function setQ(c, q) {
    c.q = q;
    const x = q ? (-q * c.W).toFixed(1) + 'px 0' : '';
    c.home.querySelectorAll(':scope > .p-dock, :scope > .p-dots, :scope > .p-search').forEach(el => { el.style.translate = x; });
    let f = c.wall.querySelector(':scope > .px-frost');
    if (!f && q) { f = D.createElement('i'); f.className = 'px-frost'; c.wall.append(f); }
    if (f) { f.style.opacity = q.toFixed(3); f.style.visibility = q ? '' : 'hidden'; }
    if (q && c.ios) badges(c); // the App Library refills its Suggestions folder as you arrive
  }
  /* ---------- home-screen extras for Slab (iOS) eras: a Utilities folder and notification badges ---------- */
  const API = () => window.ErrorOS || window.DeskEra;
  const eraNow = () => { const A = API(), id = root.dataset.era; return A && A.ERAS && A.ERAS.find(e => e.id === id) || { id, year: '0' }; };
  const springCurve = (z, w) => {
    const wd = w * Math.sqrt(1 - z * z), pts = [];
    for (let i = 0; i <= 40; i++) { const t = i / 40; pts.push(i === 40 ? '1' : (1 - Math.exp(-z * w * t) * (Math.cos(wd * t) + z * w / wd * Math.sin(wd * t))).toFixed(4)); }
    return `linear(${pts.join(', ')})`;
  };
  let SPR = 'cubic-bezier(.3,1.25,.4,1)';
  try { if (CSS.supports('animation-timing-function', 'linear(0, 1)')) SPR = springCurve(.78, 9.5); } catch (_) { /* old browser */ }
  const sfx = n => { try { window.ErrorOSSfx && window.ErrorOSSfx.play(n); } catch (_) { /* no sound */ } };
  function extras(c, screen) {
    const e = eraNow();
    if (!c.ios || !c.home) return;
    if (+e.year >= 2010) folder(c, screen);
    if (+e.year >= 2007) badges(c);
  }

  /* Utilities folder (2010+ eras that do not already have one): the tile shows a 3x3 grid of tiny icons; a tap zooms
     the folder open from the tile with a spring while the home screen dims; tap outside, Esc or Home closes it. */
  const FOLDER = ['calc', 'terminal', 'about'];
  function folder(c, screen) {
    const home = c.home;
    if (home.querySelector('.px-folder, .i13-folder, [aria-haspopup="dialog"].p-app-ic')) return;
    const first = home.querySelector('.p-pages > .p-grid');
    const apps = FOLDER.map(a => home.querySelector(`.p-pages .p-app-ic[data-app="${a}"]`)).filter(Boolean);
    if (!first || apps.length < 2) return;
    const anchor = apps.find(b => b.parentElement === first) || first.lastElementChild;
    const mini = D.createElement('span'); mini.className = 'ic px-fold-ic'; mini.setAttribute('aria-hidden', 'true');
    apps.forEach(b => { const i = D.createElement('i'); const src = b.querySelector('.ic'); i.innerHTML = src ? src.innerHTML : ''; i.style.setProperty('--c', b.style.getPropertyValue('--c')); mini.append(i); });
    const tile = D.createElement('button');
    tile.type = 'button'; tile.className = 'p-app-ic px-folder'; tile.setAttribute('aria-haspopup', 'dialog'); tile.setAttribute('aria-label', 'Utilities folder');
    tile.style.setProperty('--i', anchor && anchor.style ? anchor.style.getPropertyValue('--i') || 0 : 0);
    const lbl = D.createElement('span'); lbl.className = 'lbl'; lbl.textContent = 'Utilities';
    tile.append(mini, lbl);
    first.insertBefore(tile, anchor && anchor.parentElement === first ? anchor : null);
    const grid = D.createElement('div'); grid.className = 'px-fgrid';
    apps.forEach(b => grid.append(b));
    const title = D.createElement('b'); title.className = 'px-ftitle'; title.textContent = 'Utilities';
    const box = D.createElement('div'); box.className = 'px-fbox'; box.append(grid);
    const ov = D.createElement('div'); ov.className = 'px-fold'; ov.hidden = true; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-label', 'Utilities');
    ov.append(title, box);
    home.after(ov);
    let open = false, anim = null;
    const rectIn = el => { const s = screen.getBoundingClientRect(), r = el.getBoundingClientRect(), k = screen.offsetWidth / (s.width || 1); return { l: (r.left - s.left) * k, t: (r.top - s.top) * k, w: r.width * k, h: r.height * k }; };
    const from = () => { const a = rectIn(mini), b = rectIn(box); return `translate(${(a.l - b.l).toFixed(1)}px, ${(a.t - b.t).toFixed(1)}px) scale(${(a.w / b.w).toFixed(4)}, ${(a.h / b.h).toFixed(4)})`; };
    const show = () => {
      if (open) return; open = true; sfx('open');
      ov.hidden = false; home.classList.add('px-under'); tile.classList.add('px-opened');
      if (anim) anim.cancel();
      if (calm()) { ov.classList.add('in'); return; }
      const t = from();
      requestAnimationFrame(() => ov.classList.add('in'));
      anim = box.animate([{ transform: t, borderRadius: '14px' }, { transform: 'none', borderRadius: '' }], { duration: 560, easing: SPR });
      title.animate([{ opacity: 0, transform: 'scale(.8)' }, { opacity: 1, transform: 'none' }], { duration: 380, easing: 'cubic-bezier(.2,.8,.2,1)' });
    };
    const hide = () => {
      if (!open) return false; open = false; sfx('close');
      ov.classList.remove('in'); home.classList.remove('px-under');
      const done = () => { if (!open) { ov.hidden = true; tile.classList.remove('px-opened'); } };
      if (anim) anim.cancel();
      if (calm()) { done(); return true; }
      anim = box.animate([{ transform: 'none' }, { transform: from(), borderRadius: '14px', opacity: .6 }], { duration: 340, easing: 'cubic-bezier(.3,.7,.2,1)' });
      anim.onfinish = done;
      return true;
    };
    tile.addEventListener('click', show);
    ov.addEventListener('click', ev => { if (!ev.target.closest('.px-fbox .p-app-ic, .px-ftitle')) hide(); });
    D.addEventListener('keydown', ev => { if (ev.key === 'Escape' && ov.isConnected && hide()) ev.stopPropagation(); }, true);
    const hb = screen.parentElement && screen.parentElement.querySelector(':scope > .homebtn');
    if (hb) hb.addEventListener('click', ev => { if (open && screen.closest('#phonestage').classList.contains('on-home') && hide()) ev.stopImmediatePropagation(); }, true);
  }

  /* notification badges: missed calls, unread messages and mail, a software update. Opening the app clears its badge (for today). */
  const BADGES = { phone: 2, messages: 3, mail: 5, settings: 1 }, BKEY = 'erroros.badgesRead';
  const today = () => new Date().toDateString();
  const readToday = () => { try { const o = JSON.parse(localStorage.getItem(BKEY) || '{}'); return o.d === today() ? o.a || [] : []; } catch (_) { return []; } };
  function badges(c) {
    const read = new Set(readToday());
    Object.keys(BADGES).forEach(a => {
      if (read.has(a)) return;
      c.home.querySelectorAll(`.p-app-ic[data-app="${a}"]`).forEach(btn => {
        if (btn.querySelector(':scope > .px-badge')) return;
        const s = D.createElement('b'); s.className = 'px-badge'; s.textContent = BADGES[a]; s.setAttribute('aria-hidden', 'true'); btn.append(s); btn.classList.add('px-hasb');
        btn.setAttribute('aria-label', btn.getAttribute('aria-label') + ', ' + BADGES[a] + ' new');
      });
    });
  }
  D.addEventListener('deskera:phone-app', ev => {
    const a = ev.detail && ev.detail.app; if (!a || !BADGES[a]) return;
    const r = new Set(readToday()); r.add(a);
    try { localStorage.setItem(BKEY, JSON.stringify({ d: today(), a: [...r] })); } catch (_) { /* private mode */ }
    setTimeout(() => D.querySelectorAll(`#phonestage .p-app-ic[data-app="${a}"] .px-badge`).forEach(b => b.remove()), 450);
  });

  /* scroll events of the pages container (any era): one write per frame */
  D.addEventListener('scroll', e => {
    const t = e.target;
    if (!t.classList || !t.classList.contains('p-pages')) return;
    if (!cur || cur.pages !== t) bind();
    if (cur && cur.pages === t && !cur.raf) cur.raf = requestAnimationFrame(paint);
  }, { capture: true, passive: true });
  /* a new phone (era start, custom OS) replaces the stage's children; era hooks have run by the time this fires */
  const watch = () => { const s = D.getElementById('phonestage'); if (!s) return false; new MutationObserver(bind).observe(s, { childList: true }); bind(); return true; };
  if (!watch()) D.addEventListener('DOMContentLoaded', watch, { once: true });
  addEventListener('resize', () => { if (cur) { cur.T = -1; paint(); } }, { passive: true });

  /* ---------- Perspective Zoom: real tilt only ---------- */
  addEventListener('deviceorientation', function on(e) {
    if (e.gamma == null || e.beta == null) return;
    root.classList.add('px-tilt'); removeEventListener('deviceorientation', on);
  }, { passive: true });
  /* iOS Safari only sends tilt after the page asks once, from a tap. Ask on the first tap on a Slab phone; never again after a "no". */
  const DOE = window.DeviceOrientationEvent, KEY = 'erroros.tilt';
  if (DOE && typeof DOE.requestPermission === 'function') {
    const ask = () => {
      if (!D.body.classList.contains('phone-ios') || calm()) return;
      D.removeEventListener('touchend', ask, true);
      let was = null; try { was = localStorage.getItem(KEY); } catch (_) { /* private mode */ }
      if (was === 'denied') return;
      DOE.requestPermission().then(r => { try { localStorage.setItem(KEY, r); } catch (_) { /* private mode */ } }).catch(() => {});
    };
    D.addEventListener('touchend', ask, true);
  }
})();
