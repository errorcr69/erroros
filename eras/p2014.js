/* ErrorOS era p2014 ("Robot · Paper", 2014): Material Design phone.
   Hooks dress the shared phone DOM the way the real 2014 system looked:
   Material icon colours and shapes with long shadows, a two-step notification shade
   (cards first, then quick settings), the stacked recents "Rolodex" with close buttons,
   arrow-style app bars and touch ripples. All artwork is original. */
(function () {
  const ID = 'p2014';
  const active = () => !!document.querySelector('.phonestage.' + ID);
  const NS = 'http://www.w3.org/2000/svg';

  /* Material palette per app: [colour, shape] (c = circle, s = square). */
  const MAT = {
    phone: ['#039be5', 'c'], messages: ['#7cb342', 'c'], browser: ['#3949ab', 'c'], camera: ['#546e7a', 'c'],
    mail: ['#e53935', 's'], maps: ['#43a047', 's'], photos: ['#fb8c00', 'c'], music: ['#f4511e', 's'],
    calendar: ['#1e88e5', 's'], settings: ['#00897b', 'c'], clock: ['#5c6bc0', 'c'], weather: ['#ffa000', 'c'],
    files: ['#ffa000', 's'], notepad: ['#fbc02d', 's'], calc: ['#37474f', 's'], paint: ['#ec407a', 'c'],
    mines: ['#78909c', 'c'], terminal: ['#263238', 's'], about: ['#7e57c2', 'c'], computer: ['#5c6bc0', 's'], trash: ['#78909c', 'c'],
  };
  /* Darker "primary dark" tone for the status bar above each app (Material 700 shades). */
  const DARK = {
    '#039be5': '#0277bd', '#7cb342': '#558b2f', '#3949ab': '#283593', '#546e7a': '#37474f', '#e53935': '#c62828', '#43a047': '#2e7d32',
    '#fb8c00': '#e65100', '#f4511e': '#d84315', '#1e88e5': '#1565c0', '#00897b': '#00695c', '#5c6bc0': '#3949ab', '#ffa000': '#ff6f00',
    '#fbc02d': '#f57f17', '#37474f': '#263238', '#ec407a': '#c2185b', '#78909c': '#455a64', '#263238': '#000000', '#7e57c2': '#512da8',
  };
  const col = id => (MAT[id] || ['#3f51b5'])[0];

  const svgEl = body => `<svg viewBox="0 0 24 24" aria-hidden="true">${body}</svg>`;
  const SVG = {
    sig: svgEl('<path d="M2 22L22 2v20z" fill="currentColor"/>'),
    arrow: svgEl('<path d="M20 12H5M11 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="square"/>'),
    dots6: svgEl('<g fill="#757575"><circle cx="6.5" cy="9" r="1.9"/><circle cx="12" cy="9" r="1.9"/><circle cx="17.5" cy="9" r="1.9"/><circle cx="6.5" cy="15" r="1.9"/><circle cx="12" cy="15" r="1.9"/><circle cx="17.5" cy="15" r="1.9"/></g>'),
    lock: svgEl('<path d="M7 10V7.5a5 5 0 0 1 10 0V10" fill="none" stroke="currentColor" stroke-width="2"/><rect x="5" y="10" width="14" height="11" rx="1.5" fill="currentColor"/><circle cx="12" cy="15.5" r="1.6" fill="#000" opacity=".35"/>'),
    phone: svgEl('<path d="M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.3.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1A17 17 0 0 1 3 4c0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.3.2 2.5.6 3.6.1.3 0 .7-.2 1z" fill="currentColor"/>'),
    cam: svgEl('<path d="M9 3L7.2 5H4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-3.2L15 3z" fill="currentColor"/><circle cx="12" cy="13" r="4.2" fill="#000" opacity=".35"/><circle cx="12" cy="13" r="3" fill="currentColor"/>'),
    wifi: svgEl('<path d="M12 21L.6 7.4A17.6 17.6 0 0 1 23.4 7.4z" fill="currentColor"/>'),
    bt: svgEl('<path d="M17.7 7.7L12 2h-1v7.6L6.4 5 5 6.4l5.6 5.6L5 17.6 6.4 19l4.6-4.6V22h1l5.7-5.7-4.3-4.3zM13 5.8l1.9 1.9L13 9.6zm1.9 10.5L13 18.2v-3.8z" fill="currentColor"/>'),
    torch: svgEl('<path d="M7 2v11h3v9l7-12h-4l4-8z" fill="currentColor"/>'),
    moon: svgEl('<circle cx="12" cy="12" r="9.5" fill="none" stroke="currentColor" stroke-width="2"/><rect x="7" y="10.8" width="10" height="2.4" fill="currentColor"/>'),
    plane: svgEl('<path d="M21 16v-2l-8-5V3.5a1.5 1.5 0 0 0-3 0V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5z" fill="currentColor"/>'),
    sun: svgEl('<path d="M16.5 2.5l2.9 2.9L21 3.8V9h-5.2l2.4-2.4-2.6-2.6zM7.5 21.5l-2.9-2.9L3 20.2V15h5.2l-2.4 2.4 2.6 2.6z" fill="currentColor"/><rect x="7.5" y="5.5" width="9" height="13" rx="1" transform="rotate(-45 12 12)" fill="none" stroke="currentColor" stroke-width="2"/>'),
    saver: svgEl('<path d="M15.7 4H14V2h-4v2H8.3C7.6 4 7 4.6 7 5.3v15.3c0 .8.6 1.4 1.3 1.4h7.3c.8 0 1.4-.6 1.4-1.3V5.3C17 4.6 16.4 4 15.7 4zM13 18h-2v-2h2zm0-4h-2V9h2z" fill="currentColor"/>'),
    loc: svgEl('<path d="M12 2a7 7 0 0 0-7 7c0 5.3 7 13 7 13s7-7.7 7-13a7 7 0 0 0-7-7zm0 9.5a2.5 2.5 0 1 1 0-5 2.5 2.5 0 0 1 0 5z" fill="currentColor"/>'),
    cast: svgEl('<path d="M1 18v3h3a3 3 0 0 0-3-3zm0-4v2a5 5 0 0 1 5 5h2a7 7 0 0 0-7-7zm0-4v2a9 9 0 0 1 9 9h2A11 11 0 0 0 1 10zm20-7H3a2 2 0 0 0-2 2v3h2V5h18v14h-7v2h7a2 2 0 0 0 2-2V5a2 2 0 0 0-2-2z" fill="currentColor"/>'),
    gear: svgEl('<path d="M19.4 13a7.6 7.6 0 0 0 0-2l2.1-1.6-2-3.5-2.5 1a7.4 7.4 0 0 0-1.7-1L15 3h-4l-.4 2.6c-.6.3-1.2.6-1.7 1l-2.5-1-2 3.5L6.6 11a7.6 7.6 0 0 0 0 2l-2.1 1.6 2 3.5 2.5-1c.5.4 1.1.7 1.7 1L11 21h4l.4-2.6c.6-.3 1.2-.6 1.7-1l2.5 1 2-3.5zM13 15.5a3.5 3.5 0 1 1 0-7 3.5 3.5 0 0 1 0 7z" fill="currentColor" transform="translate(-1 0)"/>'),
    user: svgEl('<circle cx="12" cy="9" r="4" fill="currentColor"/><path d="M4 20c1-4 4.5-5.5 8-5.5s7 1.5 8 5.5z" fill="currentColor"/>'),
    close: svgEl('<path d="M6 6l12 12M18 6L6 18" fill="none" stroke="currentColor" stroke-width="2"/>'),
    clearAll: svgEl('<path d="M5 13h14v-2H5zm-2 4h14v-2H3zM7 7v2h14V7z" fill="currentColor"/>'),
    sunQs: svgEl('<path d="M20 8.7V4h-4.7L12 .7 8.7 4H4v4.7L.7 12 4 15.3V20h4.7l3.3 3.3 3.3-3.3H20v-4.7l3.3-3.3zM12 18a6 6 0 1 1 0-12 6 6 0 0 1 0 12z" fill="currentColor"/><circle cx="12" cy="12" r="3.6" fill="currentColor"/>'),
  };
  const QS_ICON = { wifi: SVG.wifi, bt: SVG.bt, torch: SVG.torch, moon: SVG.moon, plane: SVG.plane, sun: SVG.sun, saver: SVG.saver, loc: SVG.loc };
  const QS_LABEL = { moon: 'Do not disturb', sun: 'Auto-rotate', saver: 'Battery saver', plane: 'Airplane mode' };

  /* ---------- icons ---------- */
  function dressIcon(b, api) {
    if (b._p14) return; b._p14 = true;
    if (b.classList.contains('p-drawer-btn')) { const ic = b.querySelector('.ic'); if (ic) ic.innerHTML = SVG.dots6; return; }
    const id = b.dataset.app; if (!id) return;
    const [c, shape] = MAT[id] || ['#3f51b5', 'c'];
    b.style.setProperty('--c', c);
    b.classList.add(shape === 's' ? 'm-sq' : 'm-ci');
    const ic = b.querySelector('.ic'); if (!ic) return;
    const glyph = (api.GLYPH && api.GLYPH[id]) || '';
    if (glyph && !ic.querySelector('.ls')) { const ls = document.createElement('i'); ls.className = 'ls'; ls.innerHTML = glyph; ic.prepend(ls); }
  }

  /* ---------- notification cards: Material circle with a white glyph ---------- */
  function dressNotif(n, api) {
    if (n._p14) return; n._p14 = true;
    const name = (n.querySelector('.pn-app') || {}).textContent || '';
    const id = Object.keys(api.APPS).find(k => api.APPS[k].name === name) || 'about';
    n.style.setProperty('--c', col(id));
    const ic = n.querySelector('.pn-ic'); if (ic) ic.innerHTML = (api.GLYPH && api.GLYPH[id]) || ic.innerHTML;
  }

  /* Sideways swipe dismisses a card, as on the real stack. The shared code only knows an upward
     swipe, so a finished sideways swipe is replayed to it as that gesture (keeps its task list in sync). */
  function swipeAway(rec) {
    let card = null, x0 = 0, y0 = 0, horiz = false, moved = false;
    rec.addEventListener('pointerdown', e => {
      if (!e.isTrusted || e.target.closest('.rc-x')) return;
      card = e.target.closest('.rcard'); x0 = e.clientX; y0 = e.clientY; horiz = false; moved = false;
      if (card) e.stopPropagation();
    }, true);
    rec.addEventListener('pointermove', e => {
      if (!e.isTrusted || !card) return;
      e.stopPropagation();
      const dx = e.clientX - x0, dy = e.clientY - y0;
      if (!moved && Math.hypot(dx, dy) > 8) { moved = true; horiz = Math.abs(dx) > Math.abs(dy); }
      if (horiz) { card.classList.add('p14-drag'); card.style.transform = `translateX(${dx}px)`; card.style.opacity = String(Math.max(0, 1 - Math.abs(dx) / 300)); }
    }, true);
    const end = e => {
      if (!e.isTrusted || !card) return;
      e.stopPropagation();
      const c = card, dx = e.clientX - x0; card = null;
      c.classList.remove('p14-drag');
      if (horiz && Math.abs(dx) > 100) {
        c.style.transform = ''; c.style.opacity = '';
        c.classList.add('p14-gone'); if (dx < 0) c.classList.add('left');
        c.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, clientY: 400 }));
        c.dispatchEvent(new PointerEvent('pointerup', { bubbles: true, clientY: 100 }));
      } else if (horiz || moved) { c.style.transform = ''; c.style.opacity = ''; }
      else if (e.type === 'pointerup') {
        /* a plain tap opens the app */
        c.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, clientY: 300 }));
        c.dispatchEvent(new PointerEvent('pointerup', { bubbles: true, clientY: 300 }));
      }
    };
    rec.addEventListener('pointerup', end, true);
    rec.addEventListener('pointercancel', end, true);
  }

  /* ---------- recents: coloured header, X, and a live thumbnail of the open app ---------- */
  function dressRecents(rec, api, screen) {
    const byName = {}; Object.keys(api.APPS).forEach(k => { byName[api.APPS[k].name] = k; });
    if (!rec._p14) {
      rec._p14 = true;
      /* the shared list is newest first; the real stack puts the newest card at the bottom, in front */
      const cards = [...rec.querySelectorAll('.rcard')];
      cards.reverse().forEach(c => rec.insertBefore(c, rec.querySelector('.rc-clear')));
      const depth = () => { const all = [...rec.querySelectorAll('.rcard')]; all.forEach((c, i) => c.style.setProperty('--d', all.length - 1 - i)); };
      depth();
      requestAnimationFrame(() => { rec.scrollTop = rec.scrollHeight; });
      new MutationObserver(depth).observe(rec, { childList: true });
      swipeAway(rec);
    }
    rec.querySelectorAll('.rcard').forEach(card => {
      if (card._p14) return; card._p14 = true;
      const head = card.querySelector('header'); if (!head) return;
      const id = byName[(head.querySelector('span') || {}).textContent] || 'about';
      card.style.setProperty('--bar', col(id));
      card.dataset.app = id;
      const ico = head.querySelector('svg');
      if (ico) { const c = document.createElement('i'); c.className = 'rc-ic'; c.innerHTML = (api.GLYPH && api.GLYPH[id]) || ''; ico.replaceWith(c); }
      const x = document.createElement('i');
      x.className = 'rc-x'; x.setAttribute('role', 'button'); x.setAttribute('aria-label', 'Close ' + api.APPS[id].name); x.innerHTML = SVG.close;
      const stop = e => e.stopPropagation();
      x.addEventListener('pointerdown', stop); x.addEventListener('pointerup', stop); x.addEventListener('pointermove', stop);
      x.addEventListener('click', e => {
        e.stopPropagation();
        card.classList.add('dismiss');
        /* drive the shared swipe-away gesture so the task list stays in sync */
        card.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, clientY: 400 }));
        card.dispatchEvent(new PointerEvent('pointerup', { bubbles: true, clientY: 100 }));
      });
      head.append(x);
      const snap = card.querySelector('.snap');
      const live = screen.querySelector('.p-appview[data-app="' + id + '"]:not(.closing) .p-appbody');
      if (snap) {
        snap.innerHTML = '';
        if (live) {
          const clone = live.cloneNode(true);
          clone.querySelectorAll('[id]').forEach(n => n.removeAttribute('id'));
          clone.querySelectorAll('input, textarea, select, button, a, iframe').forEach(n => { n.setAttribute('tabindex', '-1'); n.setAttribute('aria-hidden', 'true'); });
          clone.querySelectorAll('iframe, video, audio').forEach(n => n.remove());
          /* the wrapper carries the app's own scope so the thumbnail is styled like the live app */
          const wrap = document.createElement('div'); wrap.className = 'rc-live p-appview'; wrap.dataset.app = id; wrap.setAttribute('aria-hidden', 'true'); wrap.inert = true; wrap.append(clone);
          snap.append(wrap);
        } else {
          const ph = document.createElement('div'); ph.className = 'rc-blank';
          ph.innerHTML = `<i class="rc-big">${(api.GLYPH && api.GLYPH[id]) || ''}</i>`;
          snap.append(ph);
        }
      }
    });
  }

  /* ---------- notification shade + quick settings ---------- */
  function dressShade(shade, api, Phone) {
    if (shade._p14) return; shade._p14 = true;
    const head = shade.querySelector('.qs-head'), tiles = shade.querySelector('.qs-tiles'), bright = shade.querySelector('.qs-bright');
    /* battery, settings and user avatar on the right of the header */
    const right = document.createElement('span'); right.className = 'qs-right';
    right.innerHTML = `<span class="qs-batt"><i class="qb-ic"><i></i></i><span class="qb-pct">86%</span></span>`;
    const gear = head.querySelector('.qs-gear'); if (gear) { gear.innerHTML = SVG.gear; right.append(gear); }
    const av = document.createElement('span'); av.className = 'qs-avatar'; av.innerHTML = SVG.user; right.append(av);
    head.append(right);
    /* one dark panel holds header, brightness and tiles, like the real panel */
    const panel = document.createElement('div'); panel.className = 'l-qs';
    head.before(panel); panel.append(head);
    const body = document.createElement('div'); body.className = 'l-qs-body';
    if (bright) { bright.querySelector('.t-ic').innerHTML = SVG.sunQs; body.append(bright); }
    if (tiles) body.append(tiles);
    panel.append(body);
    /* a ninth tile: Cast screen */
    if (tiles && !tiles.querySelector('[data-k="cast"]')) {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'qtile'; b.dataset.k = 'cast'; b.setAttribute('aria-pressed', 'false');
      b.innerHTML = `<span class="t-ic">${SVG.cast}</span><span class="t-label">Cast screen</span><small class="t-state">Off</small>`;
      b.onclick = () => { const v = b.classList.toggle('on'); b.setAttribute('aria-pressed', v); b.querySelector('.t-state').textContent = v ? 'On' : 'Off'; };
      tiles.append(b);
    }
    tiles && tiles.querySelectorAll('.qtile').forEach(t => {
      const k = t.dataset.k, ic = t.querySelector('.t-ic');
      if (QS_ICON[k] && ic) ic.innerHTML = QS_ICON[k];
      if (QS_LABEL[k]) t.querySelector('.t-label').textContent = QS_LABEL[k];
    });
    /* round "dismiss all" button instead of a text pill */
    const clr = shade.querySelector('.pn-clear');
    if (clr) { clr.innerHTML = SVG.clearAll; clr.setAttribute('aria-label', 'Clear all notifications'); clr.title = 'Clear all'; }
    /* brightness slider: teal fill up to the thumb */
    const range = bright && bright.querySelector('input');
    const fill = () => { if (!range) return; const v = (range.value - range.min) / (range.max - range.min) * 100; range.style.setProperty('--v', v + '%'); };
    if (range) { range.addEventListener('input', fill); fill(); }
    /* battery level mirrors the status bar */
    const syncBatt = () => {
      const st = document.querySelector('.phonestage.' + ID + ' .p-status');
      const pct = st && st.querySelector('.batt-pct'); const lvl = st && st.querySelector('.batt');
      right.querySelector('.qb-pct').textContent = pct ? pct.textContent : '86%';
      right.querySelector('.qb-ic').style.setProperty('--lvl', lvl ? (lvl.style.getPropertyValue('--lvl') || '86%') : '86%');
    };
    syncBatt();
    /* second pull: tap the header, or drag down inside the shade, to expand quick settings */
    head.addEventListener('click', e => { if (e.target.closest('.qs-gear')) return; syncBatt(); shade.classList.toggle('qs-exp'); });
    let y0 = null;
    shade.addEventListener('pointerdown', e => { if (e.target.closest('input, .qtile')) return; y0 = e.clientY; });
    shade.addEventListener('pointerup', e => { if (y0 != null && e.clientY - y0 > 40) shade.classList.add('qs-exp'); y0 = null; });
    /* Only act when "open" actually changes, and only write the class when needed:
       classList.remove() always rewrites the attribute, which would re-trigger this observer forever. */
    let wasOpen = shade.classList.contains('open');
    if (shade._p14mo) shade._p14mo.disconnect();
    shade._p14mo = new MutationObserver(() => {
      const o = shade.classList.contains('open');
      if (o === wasOpen) return;
      wasOpen = o;
      if (!o) { if (shade.classList.contains('qs-exp')) shade.classList.remove('qs-exp'); }
      else syncBatt();
    });
    shade._p14mo.observe(shade, { attributes: true, attributeFilter: ['class'] });
    void Phone;
  }

  function dressAll(screen, api, Phone) {
    screen.querySelectorAll('.p-app-ic').forEach(b => dressIcon(b, api));
    screen.querySelectorAll('.p-notif').forEach(n => dressNotif(n, api));
    const rec = screen.querySelector('.p-recents'); if (rec) dressRecents(rec, api, screen);
    const sh = screen.querySelector('.p-shade'); if (sh) dressShade(sh, api, Phone);
  }

  /* ---------- touch ripples (Material "ink") ---------- */
  const BOUNDED = '.p-notif, .p-search, .menu-item, .era-pick, .btn, .rcard header, .switch, .dr-grid .p-app-ic, .p14-tabs button, .file, .ap-row, .ap-tab, .ml-folders button';
  const UNBOUNDED = '.p-nav button, .p-appbar button, .qtile, .qs-gear, .pn-clear, .p-lock-act, .p-lock-hint, .rc-x, .p-dock .p-app-ic';
  const DARK_INK = '.toolbar, .rcard header, .p14-tabs, .calc-keys, .ml-folders, .ap-tabs';
  function ripple(e) {
    if (!active()) return;
    const t = e.target.closest && e.target.closest(UNBOUNDED + ', ' + BOUNDED);
    if (!t || !t.closest('.phonestage.' + ID + ', .menu-list')) return;
    const un = t.matches(UNBOUNDED);
    const host = t.matches('.qtile') ? (t.querySelector('.t-ic') || t) : t;
    const r = host.getBoundingClientRect();
    const s = document.createElement('i');
    s.className = 'p14-rip' + (un ? ' un' : '') + (!un && t.closest(DARK_INK) ? ' dark' : '');
    if (un) {
      const d = Math.max(r.width, r.height) * (t.matches('.qtile') ? 1.9 : 1.1);
      s.style.cssText = `width:${d}px;height:${d}px;left:${r.width / 2 - d / 2}px;top:${r.height / 2 - d / 2}px`;
    } else {
      const x = e.clientX - r.left, y = e.clientY - r.top;
      const d = 2 * Math.hypot(Math.max(x, r.width - x), Math.max(y, r.height - y));
      s.style.cssText = `width:${d}px;height:${d}px;left:${x - d / 2}px;top:${y - d / 2}px`;
      host.classList.add('p14-rb');
    }
    host.classList.add('p14-rh');
    host.append(s);
    const out = () => { s.classList.add('out'); setTimeout(() => s.remove(), 450); removeEventListener('pointerup', out, true); removeEventListener('pointercancel', out, true); };
    addEventListener('pointerup', out, true); addEventListener('pointercancel', out, true);
  }

  (window.DeskEraHooks = window.DeskEraHooks || {})[ID] = {
    boot() {},
    phone(api) {
      const stage = document.querySelector('.phonestage.' + ID); if (!stage) return;
      const screen = stage.querySelector('.screen'); if (!screen) return;
      const Phone = api.Phone;

      /* status bar: Material signal triangle, time on the right */
      const sig = screen.querySelector('.p-status .p-sig'); if (sig) sig.innerHTML = SVG.sig;
      const st = screen.querySelector('.p-status'); if (st) st.querySelector('.p-time') && st.append(st.querySelector('.p-time'));

      /* search card */
      const ps = screen.querySelector('.ps-txt'); if (ps) ps.textContent = 'Search';
      const mic = screen.querySelector('.ps-mic svg'); if (mic) mic.outerHTML = svgEl('<path d="M12 14a3 3 0 0 0 3-3V5a3 3 0 0 0-6 0v6a3 3 0 0 0 3 3zm5.3-3a5.3 5.3 0 0 1-10.6 0H5a7 7 0 0 0 6 6.8V21h2v-3.2a7 7 0 0 0 6-6.8z" fill="currentColor"/>');

      /* lock screen: phone, lock and camera glyphs */
      const la = screen.querySelector('.p-lock .la-left'); if (la) la.innerHTML = SVG.phone;
      const ra = screen.querySelector('.p-lock .la-right'); if (ra) ra.innerHTML = SVG.cam;
      const hint = screen.querySelector('.p-lock .p-lock-hint');
      if (hint) { const sv = hint.querySelector('svg'); if (sv) sv.outerHTML = SVG.lock; hint.setAttribute('aria-label', 'Swipe up to unlock'); }

      dressAll(screen, api, Phone);
      if (window.__p14mo) window.__p14mo.disconnect();
      const mo = new MutationObserver(() => { if (active()) dressAll(screen, api, Phone); });
      mo.observe(screen, { childList: true, subtree: true });
      window.__p14mo = mo;

      /* Quick settings is the second pull of the same shade on this system */
      if (!Phone.__p14wrapped) {
        Phone.__p14wrapped = true;
        const origCC = Phone.toggleCC, origShade = Phone.toggleShade;
        Phone.toggleCC = function (show) {
          if (!active()) return origCC.apply(this, arguments);
          const sh = document.querySelector('.phonestage.' + ID + ' .p-shade');
          const on = show ?? !(sh && sh.classList.contains('open') && sh.classList.contains('qs-exp'));
          origShade.call(this, on);
          if (sh) sh.classList.toggle('qs-exp', !!on);
        };
      }

      if (!window.__era_p2014) {
        window.__era_p2014 = true;
        document.addEventListener('deskera:phone-app', e => {
          if (!active()) return;
          const { app, el } = e.detail || {};
          const c = col(app);
          el.style.setProperty('--bar', c);
          const st2 = document.querySelector('.phonestage.' + ID);
          if (st2) st2.style.setProperty('--p-bar', DARK[c] || c);
          el.style.setProperty('--bar-dark', DARK[c] || c);
          const back = el.querySelector('.ab-back'); if (back) back.innerHTML = SVG.arrow;
          if (app === 'clock' && !el.querySelector('.p14-tabs')) {
            const T = [['Alarm', '<circle cx="12" cy="13" r="7.5" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 9v4.5l3 2M3.5 6.5l3-3M20.5 6.5l-3-3" fill="none" stroke="currentColor" stroke-width="2"/>'],
              ['Clock', '<circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 7v5.5l3.5 2" fill="none" stroke="currentColor" stroke-width="2"/>'],
              ['Timer', '<circle cx="12" cy="13.5" r="7.5" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 13.5V9M9.5 2.5h5" fill="none" stroke="currentColor" stroke-width="2"/>'],
              ['Stopwatch', '<circle cx="12" cy="13.5" r="7.5" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 13.5l3-3M10 2.5h4M18 6l1.5-1.5" fill="none" stroke="currentColor" stroke-width="2"/>']];
            const bar = document.createElement('div'); bar.className = 'p14-tabs'; bar.setAttribute('role', 'tablist');
            T.forEach(([n, d], i) => {
              const b = document.createElement('button'); b.type = 'button'; b.setAttribute('role', 'tab'); b.setAttribute('aria-label', n);
              b.setAttribute('aria-selected', String(i === 1)); if (i === 1) b.classList.add('on'); b.innerHTML = svgEl(d);
              b.onclick = () => { bar.querySelectorAll('button').forEach(o => { o.classList.toggle('on', o === b); o.setAttribute('aria-selected', String(o === b)); }); };
              bar.append(b);
            });
            const ab = el.querySelector('.p-appbar'); if (ab) ab.after(bar);
          }
          const more = el.querySelector('.ab-more svg'); if (more) more.outerHTML = svgEl('<g fill="currentColor"><circle cx="12" cy="5" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="12" cy="19" r="2"/></g>');
        });
        addEventListener('pointerdown', ripple, true);
      }
    },
  };
  /* hardware keys + volume panel (shared by the Robot eras): eras/droid-keys.js, loaded once */
  {
    const hk = window.DeskEraHooks[ID], inner = hk.phone;
    hk.phone = function (api, era) {
      inner.call(this, api, era);
      const go = () => window.ErrorOSDroidKeys && window.ErrorOSDroidKeys.install(api);
      if (window.ErrorOSDroidKeys) return go();
      let s = document.getElementById('droid-keys-js');
      if (!s) { s = document.createElement('script'); s.id = 'droid-keys-js'; s.src = 'eras/droid-keys.js'; document.body.append(s); }
      s.addEventListener('load', go, { once: true });
    };
  }
})();
