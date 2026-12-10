/* ErrorOS era o2026 "Aura · Hue" (Hue OS): a fluid, colourful 2026 flagship.
   Signature parts, all original art and names:
   - a procedural "aura" wallpaper (eras/o2026-wall.webp) with a soft light bloom, a big thin clock on the lock screen
   - the Fluid Cloud: a black pill round the punch-hole camera that carries live activities (timer, music, charging)
     and grows into a card with controls when tapped
   - split pulls: notifications on the left, a luminous control centre on the right (large rounded tiles,
     brightness and volume pills), spring motion, the drawer on a swipe up, a big round camera on the back
   Shared finger work lives in eras/vx-kit.js. */
(function () {
  const ID = 'o2026';
  const S = (b, vb = '0 0 24 24') => `<svg viewBox="${vb}" aria-hidden="true">${b}</svg>`;
  const L = b => S(`<g fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">${b}</g>`);
  const IC = {
    sig: S('<g fill="currentColor"><rect x="2" y="15" width="3.4" height="6" rx="1"/><rect x="7.3" y="11.5" width="3.4" height="9.5" rx="1"/><rect x="12.6" y="7.8" width="3.4" height="13.2" rx="1"/><rect x="17.9" y="4" width="3.4" height="17" rx="1"/></g>'),
    wifi: S('<path d="M12 20.2 1.6 8.6A15 15 0 0 1 12 4.6a15 15 0 0 1 10.4 4z" fill="currentColor"/>'),
    cell: L('<path d="M7 20V9M3.5 12.5 7 9l3.5 3.5M17 4v11M13.5 11.5 17 15l3.5-3.5"/>'),
    wifiL: L('<path d="M2.5 9a14 14 0 0 1 19 0M5.8 12.6a9.2 9.2 0 0 1 12.4 0M9.2 16.1a4.4 4.4 0 0 1 5.6 0"/><circle cx="12" cy="19.4" r=".6" fill="currentColor"/>'),
    bt: L('<path d="M7 7.5l10 9-5 4.5V3l5 4.5-10 9"/>'),
    plane: S('<path d="M12 2.4c.9 0 1.5.8 1.5 1.8v5.2l7.5 4.6v2l-7.5-2.3v4.6l2 1.5v1.7l-3.5-.9-3.5.9v-1.7l2-1.5v-4.6L3 16v-2l7.5-4.6V4.2c0-1 .6-1.8 1.5-1.8z" fill="currentColor"/>'),
    torch: L('<path d="M7.5 3h9v3.4l-2.6 3.8v10.3a.9.9 0 0 1-.9.9h-2a.9.9 0 0 1-.9-.9V10.2L7.5 6.4z"/><path d="M12 13v2.5"/>'),
    moon: L('<path d="M20 14.2A8.2 8.2 0 1 1 9.8 4a6.6 6.6 0 0 0 10.2 10.2z"/>'),
    rotate: L('<rect x="8.3" y="5.3" width="7.4" height="13.4" rx="1.6" transform="rotate(-45 12 12)"/><path d="M3.5 12a8.5 8.5 0 0 1 6-8.1M6.6 2.6l2.9 1.3-1.3 2.9M20.5 12a8.5 8.5 0 0 1-6 8.1M17.4 21.4l-2.9-1.3 1.3-2.9"/>'),
    saver: L('<rect x="7" y="4.5" width="10" height="17" rx="2.2"/><path d="M10 2.5h4M12.6 9l-2.4 4h3.6l-2.4 4"/>'),
    loc: L('<path d="M12 21.5s-6.8-6.4-6.8-11.6a6.8 6.8 0 0 1 13.6 0c0 5.2-6.8 11.6-6.8 11.6z"/><circle cx="12" cy="9.8" r="2.4"/>'),
    shot: L('<path d="M4 8V5.5A1.5 1.5 0 0 1 5.5 4H8M16 4h2.5A1.5 1.5 0 0 1 20 5.5V8M20 16v2.5a1.5 1.5 0 0 1-1.5 1.5H16M8 20H5.5A1.5 1.5 0 0 1 4 18.5V16"/><circle cx="12" cy="12" r="3"/>'),
    cam: L('<path d="M4 8.5A1.8 1.8 0 0 1 5.8 6.7h2.1l1.6-2.2h5l1.6 2.2h2.1A1.8 1.8 0 0 1 20 8.5v9.2a1.8 1.8 0 0 1-1.8 1.8H5.8A1.8 1.8 0 0 1 4 17.7z"/><circle cx="12" cy="12.8" r="3.4"/>'),
    calc: L('<rect x="5" y="3" width="14" height="18" rx="3"/><path d="M8.5 7.5h7M8.5 12h.01M12 12h.01M15.5 12h.01M8.5 16h.01M12 16h.01M15.5 16h.01" stroke-width="2.2"/>'),
    gear: L('<circle cx="12" cy="12" r="3"/><path d="M19.4 13.5l1.6 1.2-1.8 3.2-1.9-.7a7 7 0 0 1-1.9 1.1l-.3 2h-3.7l-.3-2a7 7 0 0 1-1.9-1.1l-1.9.7-1.8-3.2 1.6-1.2a7 7 0 0 1 0-2.2L3 10.1l1.8-3.2 1.9.7A7 7 0 0 1 8.6 6.5l.3-2h3.7l.3 2a7 7 0 0 1 1.9 1.1l1.9-.7 1.8 3.2-1.6 1.2a7 7 0 0 1 0 2.2z"/>'),
    edit: L('<path d="M4 20h4.2L19 9.2a2.1 2.1 0 0 0 0-3L17.8 5a2.1 2.1 0 0 0-3 0L4 15.8z"/><path d="M13.5 6.5l4 4"/>'),
    sun: L('<circle cx="12" cy="12" r="4"/><path d="M12 2.8v2M12 19.2v2M2.8 12h2M19.2 12h2M5.5 5.5l1.4 1.4M17.1 17.1l1.4 1.4M5.5 18.5l1.4-1.4M17.1 6.9l1.4-1.4"/>'),
    vol: S('<path d="M3.5 9.2h3.6L12 4.8v14.4l-4.9-4.4H3.5z" fill="currentColor"/><path d="M15.2 8.6a4.6 4.6 0 0 1 0 6.8M17.8 6a8.2 8.2 0 0 1 0 12" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/>'),
    play: S('<path d="M8 5.2v13.6L19 12z" fill="currentColor"/>'), pause: S('<path d="M7 5h3.4v14H7zM13.6 5H17v14h-3.4z" fill="currentColor"/>'),
    prev: S('<path d="M6 5h2.2v14H6zM19 5.5v13L9.5 12z" fill="currentColor"/>'), next: S('<path d="M15.8 5H18v14h-2.2zM5 5.5v13l9.5-6.5z" fill="currentColor"/>'),
    close: L('<path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/>'),
    sunny: S('<circle cx="12" cy="12" r="5" fill="#ffc23d"/><g stroke="#ffc23d" stroke-width="2" stroke-linecap="round"><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4"/></g>'),
    timer: L('<path d="M9 2.8h6M12 2.8v2.4"/><circle cx="12" cy="13.4" r="7.6"/><path d="M12 9.4v4.2l2.6 1.6"/>'),
    note: S('<path d="M9 17.5V5.8l10-2.3v11.7" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><circle cx="6.6" cy="17.6" r="2.6" fill="currentColor"/><circle cx="16.6" cy="15.3" r="2.6" fill="currentColor"/>'),
    bolt: S('<path d="M13 2 5 13.5h5.5L10 22l8.5-12H13z" fill="currentColor"/>'),
  };
  const ROUND = [['bt', 'Bluetooth', IC.bt], ['torch', 'Flashlight', IC.torch], ['moon', 'Do not disturb', IC.moon], ['plane', 'Airplane mode', IC.plane], ['sun', 'Auto-rotate', IC.rotate], ['saver', 'Battery saver', IC.saver], ['loc', 'Location', IC.loc]];
  const stageOn = () => document.querySelector('#phonestage.o2026:not([hidden])');
  const pad = n => String(n).padStart(2, '0');
  const tAt = x => Math.round(19.5 + 4.5 * Math.sin((x - 9) / 24 * Math.PI * 2));

  function phone(api) {
    const VX = window.ErrorOSVX;
    const { $, $$, h, Phone, APPS, GLYPH, ICON, store } = api;
    const stage = stageOn(), screen = stage && $('.screen', stage);
    if (!screen || !VX) return;
    const fx = VX.fx;
    const home = $('.p-home', screen), lock = $('.p-lock', screen), shade = $('.p-shade', screen), status = $('.p-status', screen), wall = $('.p-wall', screen);
    let playing = false;

    /* status bar */
    $('.p-sig', status).innerHTML = IC.sig; $('.p-wifi', status).innerHTML = IC.wifi;
    const batt = $('.batt', status); batt.append($('.batt-pct', status));

    /* the living wallpaper: space, the depth clock, the planet */
    const dh = h('b'), dm = h('b');
    const dclock = h('div', { class: 'ao-dclock', 'aria-hidden': 'true' }, dh, h('i', {}, ':'), dm);
    wall.replaceChildren(h('i', { class: 'ao-sky' }), dclock, h('i', { class: 'ao-planet' }));

    /* lock screen */
    const ldate = h('div', { class: 'ao-ldate' });
    lock.insertBefore(ldate, $('.p-lock-time', lock));
    const left = $('.la-left', lock);
    if (left) left.replaceWith(h('button', { class: 'p-lock-act la-left', type: 'button', 'data-k': 'torch', 'aria-label': 'Flashlight', html: IC.torch, onclick: e => { e.stopPropagation(); const t = $('.p-shade .qtile[data-k="torch"]', screen); if (t) t.click(); fx('tap', 'light'); } }));
    const right = $('.la-right', lock); if (right) right.innerHTML = IC.cam;
    const hint = $('.p-lock-hint', lock);
    hint.innerHTML = '<span>Swipe up to unlock</span>'; hint.setAttribute('aria-label', 'Unlock');
    $$('.p-notif', screen).forEach(n => {
      const id = Object.keys(APPS).find(k => APPS[k].name === ($('.pn-app', n) || {}).textContent);
      if (id) { $('.pn-ic', n).innerHTML = GLYPH[id] || ''; n.style.setProperty('--nc', APPS[id].c); }
      VX.swipeAway(n, screen);
    });
    let last = '';
    function tick() {
      if (!screen.isConnected) return;
      const d = new Date(), H = pad(d.getHours()), M = pad(d.getMinutes());
      if (H + M === last) return;
      last = H + M;
      dh.textContent = H; dm.textContent = M;
      ldate.textContent = d.toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' }) + ' · ' + tAt(d.getHours()) + '°';
      const a = $('.ao-aod', screen); if (a) a._sync();
      const wt = $('.ao-wtime', home); if (wt) { wt.textContent = H + ':' + M; $('.ao-wdate', home).textContent = d.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' }); }
    }
    tick();
    let cloudTick = () => {};
    const iv = setInterval(() => { if (!screen.isConnected) return clearInterval(iv); tick(); cloudTick(); }, 1000);

    /* unlock: the camera dives toward the planet while the clock lifts away */
    const sky = $('.ao-sky', wall), planet = $('.ao-planet', wall);
    VX.lockSwipe(api, stage, screen, {
      move(p) {
        [lock, home, planet, sky, dclock].forEach(el => { el.style.transition = 'none'; });
        lock.style.opacity = Math.max(0, 1 - p * 1.4).toFixed(3); lock.style.transform = `translateY(${(-p * 50).toFixed(1)}px)`;
        dclock.style.opacity = Math.max(0, 1 - p * 1.6).toFixed(3); dclock.style.transform = `translateY(${(-p * 60).toFixed(1)}px) scale(${(1 + p * .08).toFixed(3)})`;
        planet.style.transform = `translateY(${(-p * 10).toFixed(2)}%) scale(${(1 + p * .45).toFixed(3)})`; sky.style.transform = `scale(${(1 + p * .12).toFixed(3)})`;
        home.style.visibility = 'visible'; home.style.opacity = Math.min(1, p * 1.2).toFixed(3); home.style.transform = `scale(${(1.15 - p * .15).toFixed(3)})`;
      },
      end(go) {
        const els = [lock, home, planet, sky, dclock];
        if (!go) els.forEach(el => { el.style.transition = 'transform .5s cubic-bezier(.2,.9,.3,1.1), opacity .3s'; });
        els.forEach(el => { el.style.transform = ''; el.style.opacity = ''; });
        home.style.visibility = '';
        setTimeout(() => els.forEach(el => { el.style.transition = ''; }), go ? 0 : 520);
      },
      tap() { lock.classList.add('ao-nudge'); setTimeout(() => lock.classList.remove('ao-nudge'), 650); },
    });

    /* always-on display: the planet drifts far away, a thin clock stays */
    function aodOn() {
      if ($('.ao-aod', screen)) return;
      Phone.relock();
      const t = h('b'), dd = h('span');
      const aod = h('div', { class: 'ao-aod', role: 'button', tabindex: '0', 'aria-label': 'Screen off. Tap to wake' }, t, dd);
      aod._sync = () => { const d = new Date(); t.textContent = pad(d.getHours()) + ':' + pad(d.getMinutes()); dd.textContent = d.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' }) + ' · ' + $('.batt-pct', status).textContent; };
      aod._sync();
      const wake = () => { if (aod.classList.contains('out')) return; aod.classList.add('out'); stage.classList.remove('ao-off'); fx('tap', 'light'); setTimeout(() => aod.remove(), 500); };
      aod._wake = wake;
      aod.addEventListener('pointerdown', e => e.stopPropagation(), true);
      aod.addEventListener('click', e => { e.stopPropagation(); wake(); });
      aod.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); wake(); } });
      screen.append(aod); stage.classList.add('ao-off'); fx('lock', 'heavy');
      requestAnimationFrame(() => aod.focus({ preventScroll: true }));
    }
    const pw = $('.device .sb-power', stage);
    if (pw) { pw.title = 'Power'; pw.onclick = () => { const a = $('.ao-aod', screen); if (a) a._wake(); else aodOn(); }; }

    /* home: a big clock + weather widget on top, apps below, the rest on page two */
    const widget = h('button', { class: 'ao-widget', type: 'button', 'aria-label': 'Clock and weather', onclick: e => Phone.open('weather', null, e.currentTarget) },
      h('b', { class: 'ao-wtime' }), h('span', { class: 'ao-wdate' }), h('span', { class: 'ao-wwx', html: IC.sunny }, h('b', {}, tAt(new Date().getHours()) + '°'), h('small', {}, 'Sunny')));
    const pages = $('.p-pages', home), dots = $('.p-dots', home);
    pages.before(widget);
    const used = new Set($$('.p-app-ic[data-app]', home).map(b => b.dataset.app));
    const rest = [...new Set(api.APP_ORDER)].filter(id => APPS[id] && !used.has(id) && !['computer', 'trash'].includes(id));
    if (rest.length) {
      pages.append(h('div', { class: 'p-grid' }, rest.map((id, i) => {
        const b = h('button', { class: 'p-app-ic', type: 'button', 'data-app': id, style: { '--i': i + 12, '--c': APPS[id].c }, 'aria-label': APPS[id].name },
          h('span', { class: 'ic', html: `<i class="art">${ICON[id] || ''}</i><i class="gl">${GLYPH[id] || ''}</i>` }), h('span', { class: 'lbl' }, APPS[id].name));
        b.onclick = () => Phone.open(id, null, b);
        return b;
      })));
      dots.replaceChildren(h('i', { class: 'on' }), h('i'));
    }
    tick(); last = ''; tick();
    /* swipe up on home: the app drawer */
    home.addEventListener('pointerdown', e => {
      if (e.button > 0 || e.target.closest('input')) return;
      const y0 = e.clientY, x0 = e.clientX;
      VX.track(e.pointerId, () => {}, ev => { const dy = ev.clientY - y0; if (dy < -70 && Math.abs(ev.clientX - x0) < Math.abs(dy) && stage.classList.contains('on-home')) { VX.eatClick(); Phone.toggleDrawer(true); } });
    });

    /* notification shade (left pull) */
    const clear = $('.pn-clear', shade);
    if (clear) { clear.innerHTML = IC.close; clear.setAttribute('aria-label', 'Clear all notifications'); clear.addEventListener('click', () => setTimeout(() => { clear.innerHTML = IC.close; }, 0)); }
    shade.append(h('p', { class: 'ao-nonote' }, 'No notifications'));

    /* control centre (right pull) */
    const tOn = k => !!$(`.p-shade .qtile.on[data-k="${k}"]`, screen);
    const proxy = k => () => { const t = $(`.p-shade .qtile[data-k="${k}"]`, screen); if (t) t.click(); fx('tap', 'light'); sync(); };
    const big = (k, label, icon, sub, onclick) => h('button', { type: 'button', class: 'ao-big', 'data-k': k, 'aria-label': label, onclick: onclick || proxy(k) }, h('span', { class: 'ao-bic', html: icon }), h('b', {}, label), h('small', {}, sub));
    const disc = (k, label, icon, onclick) => h('button', { type: 'button', class: 'ao-disc', 'data-k': k || null, 'aria-label': label, onclick: onclick || proxy(k) }, h('span', { class: 'ao-dic', html: icon }), h('span', { class: 'ao-dl' }, label));
    const mTitle = h('b'), mSub = h('small'), mPlay = h('button', { type: 'button', class: 'ao-mb', 'aria-label': 'Play' });
    const media = act => { if (act === 'play') playing = !playing; else playing = true; fx('tap', 'light'); paintMedia(); VX.island(screen, '<i class="ao-iart"></i>', playing ? 'Aura Radio' : 'Paused', 2200); paintCloud(); };
    mPlay.onclick = () => media('play');
    const bright = VX.slider(api, { dir: 'v', label: 'Brightness', icon: IC.sun, value: VX.level.bright(api), min: 20, onInput: v => VX.level.setBright(api, screen, v) });
    const vol = VX.slider(api, { dir: 'v', label: 'Volume', icon: IC.vol, value: VX.level.vol(api), onInput: v => VX.level.setVol(api, v), onEnd: () => fx('volume', 'select') });
    const cT = h('b', { class: 'ao-cct' }), cD = h('span', { class: 'ao-ccd' });
    const cell = big('cell', 'Mobile data', IC.cell, 'Hue 5G', e => { const b = e.currentTarget; b.classList.toggle('on'); stage.classList.toggle('ao-nodata', !b.classList.contains('on')); fx('tap', 'light'); sync(); });
    cell.classList.add('on');
    const cc = h('section', { class: 'ao-cc vx-panel', role: 'dialog', 'aria-label': 'Control centre', 'aria-hidden': 'true' },
      h('div', { class: 'ao-cchead' }, h('div', {}, cT, cD), h('button', { type: 'button', class: 'ao-hb', 'aria-label': 'Edit', html: IC.edit, onclick: () => api.toast('Touch and hold a toggle to move it') }), h('button', { type: 'button', class: 'ao-hb', 'aria-label': 'Settings', html: IC.gear, onclick: () => Phone.open('settings') })),
      h('div', { class: 'ao-ccgrid' },
        h('div', { class: 'ao-pair', style: { '--i': 0 } }, cell, big('wifi', 'WLAN', IC.wifiL, 'ErrorOS-Home')),
        h('div', { class: 'ao-pill', style: { '--i': 1 } }, bright), h('div', { class: 'ao-pill', style: { '--i': 2 } }, vol),
        h('div', { class: 'ao-media', style: { '--i': 3 } }, h('span', { class: 'ao-mart' }), h('span', { class: 'ao-mtxt' }, mTitle, mSub),
          h('button', { type: 'button', class: 'ao-mb', 'aria-label': 'Previous', html: IC.prev, onclick: () => media('prev') }), mPlay, h('button', { type: 'button', class: 'ao-mb', 'aria-label': 'Next', html: IC.next, onclick: () => media('next') })),
        h('div', { class: 'ao-discs', style: { '--i': 4 } }, ROUND.map(([k, l, i]) => disc(k, l, i)),
          disc(null, 'Screenshot', IC.shot, () => { toggleCC(false); setTimeout(() => { screen.append(h('div', { class: 'ao-flash' })); fx('screenshot', 'medium'); setTimeout(() => { const f = $('.ao-flash', screen); if (f) f.remove(); }, 600); api.toast('Screenshot saved'); }, 300); }))),
      h('div', { class: 'ao-grab', 'aria-hidden': 'true' }));
    screen.insertBefore(cc, status);
    function paintMedia() { mTitle.textContent = playing ? 'Soft Tides' : 'Not playing'; mSub.textContent = playing ? 'Aura Radio' : 'Tap to play'; mPlay.innerHTML = playing ? IC.pause : IC.play; mPlay.setAttribute('aria-label', playing ? 'Pause' : 'Play'); }
    paintMedia();

    /* Fluid Cloud: live activities in a pill round the camera; tap to grow it into a card */
    let tRem = 4 * 60 + 59, tRun = true;
    const fmt = n => Math.floor(n / 60) + ':' + pad(n % 60);
    const cIc = h('span', { class: 'ao-cic' }), cTx = h('span', { class: 'ao-ctxt' });
    const cloud = h('button', { class: 'ao-cloud', type: 'button', 'aria-label': 'Live activities', 'aria-expanded': 'false' }, cIc, h('i', { class: 'ao-cgap' }), cTx);
    const btn = (label, icon, fn) => h('button', { type: 'button', 'aria-label': label, html: icon, onclick: e => { e.stopPropagation(); fn(e.currentTarget); } });
    const tBig = h('b', { class: 'ao-big-t' }), tPlay = btn('Pause timer', IC.pause, () => { tRun = !tRun; fx('tap', 'light'); paintCloud(); });
    const rTimer = h('div', { class: 'ao-row', style: { '--ac': '#ff9f43' } }, h('span', { class: 'ao-cic', html: IC.timer }), h('span', { class: 'ao-rt' }, tBig, h('small', {}, 'Tea timer')), tPlay,
      btn('Cancel timer', IC.close, () => { tRem = 0; fx('tap', 'light'); paintCloud(); }));
    const mT = h('b'), mS = h('small'), mP = btn('Play', IC.play, () => media('play'));
    const rMusic = h('div', { class: 'ao-row', style: { '--ac': 'linear-gradient(135deg, #ff7aa8, #7c5cff 55%, #22d3c5)' } }, h('span', { class: 'ao-cic', html: IC.note }), h('span', { class: 'ao-rt' }, mT, mS),
      btn('Previous', IC.prev, () => media('prev')), mP, btn('Next', IC.next, () => media('next')));
    const chT = h('b'), chBar = h('i'); let chS;
    const rCharge = h('div', { class: 'ao-row', style: { '--ac': '#10b981' } }, h('span', { class: 'ao-cic', html: IC.bolt }), h('span', { class: 'ao-rt' }, chT, chS = h('small'), h('span', { class: 'ao-bar' }, chBar)));
    const card = h('div', { class: 'ao-ccard', role: 'dialog', 'aria-label': 'Live activities', 'aria-hidden': 'true' }, rTimer, rMusic, rCharge);
    function paintCloud() {
      const pct = $('.batt-pct', status).textContent || '86%';
      tBig.textContent = fmt(tRem); tPlay.innerHTML = tRun ? IC.pause : IC.play; tPlay.setAttribute("aria-label", tRun ? 'Pause timer' : 'Resume timer');
      rTimer.hidden = tRem <= 0;
      mT.textContent = playing ? 'Soft Tides' : 'Not playing'; mS.textContent = playing ? 'Aura Radio' : 'Paused'; mP.innerHTML = playing ? IC.pause : IC.play; mP.setAttribute('aria-label', playing ? 'Pause' : 'Play');
      const full = (parseInt(pct, 10) || 86) >= 100; chT.textContent = (full ? 'Charged · ' : 'Charging · ') + pct; chS.textContent = full ? 'Fully charged · you can unplug' : 'Fast charging · about 25 min to full'; chBar.parentNode.style.setProperty('--v', (parseInt(pct, 10) || 86) / 100);
      let ic, tx, ac;
      if (playing) { ic = IC.note; tx = 'Aura Radio'; ac = '#c9a6ff'; }
      else if (tRem > 0) { ic = IC.timer; tx = fmt(tRem); ac = '#ff9f43'; }
      else { ic = IC.bolt; tx = pct; ac = '#34e39a'; }
      if (cIc.dataset.k !== ic.length + tx.slice(0, 3)) { cIc.innerHTML = ic; cIc.dataset.k = ic.length + tx.slice(0, 3); }
      cTx.textContent = tx; cloud.style.setProperty('--ac', ac);
    }
    cloudTick = () => {
      if (tRun && tRem > 0) { tRem--; if (!tRem) { VX.island(screen, IC.timer, 'Timer done', 2400); fx('tap', 'medium'); } }
      paintCloud();
    };
    function expand(on) {
      if (on === card.classList.contains('open')) return;
      card.classList.toggle('open', on); cloud.classList.toggle('big', on); card.setAttribute('aria-hidden', String(!on)); cloud.setAttribute('aria-expanded', String(on));
      if (on) { paintCloud(); fx('tap', 'light'); }
    }
    cloud.addEventListener('pointerdown', e => e.stopPropagation());
    cloud.onclick = e => { e.stopPropagation(); expand(true); };
    card.addEventListener('pointerdown', e => e.stopPropagation());
    screen.addEventListener('pointerdown', e => { if (card.classList.contains('open') && !card.contains(e.target)) expand(false); }, true);
    screen.addEventListener('keydown', e => { if (e.key === 'Escape') expand(false); });
    screen.append(cloud, card);
    paintCloud();
    function sync() {
      $$('[data-k]', cc).forEach(b => { if (b.dataset.k !== 'cell') b.classList.toggle('on', tOn(b.dataset.k)); b.setAttribute('aria-pressed', String(b.classList.contains('on'))); const s = $('small', b); if (s && b.classList.contains('ao-big')) s.textContent = b.classList.contains('on') ? (b.dataset.k === 'wifi' ? 'ErrorOS-Home' : 'Hue 5G') : 'Off'; });
      const d = new Date(); cT.textContent = pad(d.getHours()) + ':' + pad(d.getMinutes()); cD.textContent = d.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' });
      bright._set(VX.level.bright(api)); vol._set(VX.level.vol(api));
    }
    function toggleCC(show) {
      const on = show ?? !cc.classList.contains('open');
      if (on === cc.classList.contains('open')) return;
      if (on) { Phone.toggleShade(false); sync(); }
      cc.style.removeProperty('--p');
      cc.classList.toggle('open', on); cc.setAttribute('aria-hidden', String(!on)); stage.classList.toggle('cc-open', on);
      if (on) fx('tap', 'light');
    }
    VX.register(api, ID, { toggleCC, back: () => { if (card.classList.contains('open')) { expand(false); return true; } if (cc.classList.contains('open')) { toggleCC(false); return true; } return false; } });
    cc.addEventListener('click', e => { if (e.target === cc || e.target.classList.contains('ao-grab') || e.target.classList.contains('ao-ccgrid')) toggleCC(false); });
    cc.addEventListener('pointerdown', e => {
      if (e.target.closest('button, .vx-slider')) return;
      const y0 = e.clientY;
      VX.track(e.pointerId, ev => { cc.style.transition = 'none'; cc.style.setProperty('--p', Math.max(0, 1 + Math.min(0, ev.clientY - y0) / 300).toFixed(3)); }, ev => { cc.style.transition = ''; cc.style.removeProperty('--p'); if (ev.clientY - y0 < -60) toggleCC(false); });
    });
    new MutationObserver(() => { if (cc.classList.contains('open') && (stage.classList.contains('on-app') || stage.classList.contains('on-lock') || stage.classList.contains('recents-open'))) toggleCC(false); }).observe(stage, { attributes: true, attributeFilter: ['class'] });
    VX.pull(api, stage, screen, {
      blocked: () => cc.classList.contains('open') || shade.classList.contains('open') || !!$('.ao-aod', screen),
      begin(side) { if (side === 'left') { shade.style.transition = 'none'; shade.style.visibility = 'visible'; } else { sync(); cc.style.transition = 'none'; cc.classList.add('pulling'); } },
      move(side, dy) { if (side === 'left') shade.style.transform = `translateY(calc(-100% + ${(dy * 1.3).toFixed(1)}px))`; else cc.style.setProperty('--p', Math.min(1, dy / 260).toFixed(3)); },
      end(side, dy, vel) {
        const go = dy > 80 || vel > .5;
        if (side === 'left') { shade.style.transition = ''; shade.style.transform = ''; shade.style.visibility = ''; if (go) Phone.toggleShade(true); }
        else { cc.classList.remove('pulling'); cc.style.transition = ''; cc.style.removeProperty('--p'); if (go) toggleCC(true); }
      },
    });
    VX.edgeBack(api, stage, screen);
    new MutationObserver(muts => muts.forEach(m => m.addedNodes.forEach(n => { if (n.classList && n.classList.contains('p-recents')) VX.recents(api, screen, n); }))).observe(screen, { childList: true });
    setTimeout(() => { if (stageOn() === stage) VX.island(screen, IC.bolt, 'Charging · ' + $('.batt-pct', status).textContent, 2200, 'ao-icharge'); }, 1400);

    VX.flip(api, stage, `<div class="ao-back"><div class="ao-mod"><svg class="ao-ringtxt" viewBox="0 0 200 200" aria-hidden="true"><defs><path id="ao-arc" d="M100 100m-86 0a86 86 0 1 1 172 0a86 86 0 1 1-172 0"/></defs><text><textPath href="#ao-arc" startOffset="1%">AURA OPTICS · 1:1.7 / 15–135 · HUE COLOUR ENGINE · AURA OPTICS · FLUID</textPath></text></svg>
      <i class="ao-lens l1"></i><i class="ao-lens l2"></i><i class="ao-lens l3"></i><i class="ao-lens l4"></i><i class="ao-fl"></i></div><i class="ao-shine"></i><b class="ao-optics">AURA OPTICS</b><b class="ao-mark">AURA</b></div>`, 'Turn the phone over');
  }

  function dressApp(api, d) {
    const v = d.el;
    if (!v || !v.closest('#phonestage.o2026')) return;
    if (d.app === 'camera') setTimeout(() => window.ErrorOSVX && ErrorOSVX.camera(api, v, {
      brand: 'AURA OPTICS', sub: 'HUE 1:1.7',
      lenses: [['0.6', 1, 'Ultra-wide · 14 mm'], ['1', 1.5, 'Main · 23 mm'], ['2.6', 2.2, 'Portrait · 60 mm'], ['4.3', 3, 'Tele · 100 mm']], def: 1,
      modes: [['portrait', 'Portrait'], ['photo'], ['video'], ['pro', 'Pro'], ['street', 'Mono']],
    }), 0);
  }

  if (window.ErrorOSIcons) ErrorOSIcons.perEra[ID] = { sel: '.p-app-ic[data-app] .ic', fin: 'depth' };
  const kit = cb => {
    if (window.ErrorOSVX) return cb();
    let s = document.getElementById('vx-kit-js');
    if (!s) { s = document.createElement('script'); s.id = 'vx-kit-js'; s.src = 'eras/vx-kit.js'; document.body.append(s); }
    s.addEventListener('load', cb, { once: true });
  };
  const keys = api => {
    const go = () => window.ErrorOSDroidKeys && window.ErrorOSDroidKeys.install(api);
    if (window.ErrorOSDroidKeys) return go();
    let s = document.getElementById('droid-keys-js');
    if (!s) { s = document.createElement('script'); s.id = 'droid-keys-js'; s.src = 'eras/droid-keys.js'; document.body.append(s); }
    s.addEventListener('load', go, { once: true });
  };
  (window.DeskEraHooks = window.DeskEraHooks || {})[ID] = {
    boot() { kit(() => {}); },
    phone(api) {
      if (!window.__era_o2026) { window.__era_o2026 = true; document.addEventListener('deskera:phone-app', e => { if (stageOn()) dressApp(window.ErrorOS || api, e.detail); }); }
      kit(() => { if (stageOn()) { phone(api); keys(api); } });
    },
  };
})();
