/* ErrorOS era v2026 "Vista · Flow" (Flow OS): the 2026 camera-first flagship.
   Signature parts, all original art and names:
   - Atomic home: a freeform grid where any app can be a 1x1 icon, a 2x1 card or a 2x2 card showing live info
     (touch and hold an icon to resize it; the grid re-flows with a spring)
   - an island round the punch-hole camera, stacked notifications that fan out, a lock screen with an art clock
     (rolling digits; touch and hold it for another style) and an always-on display on the power key
   - the notification shade on the left pull, the control centre on the right pull, both following the finger
   - turn the phone over to see the huge round camera; the Camera app wears pro lens chips
   Shared finger work lives in eras/vx-kit.js. */
(function () {
  const ID = 'v2026';
  const S = (b, vb = '0 0 24 24') => `<svg viewBox="${vb}" aria-hidden="true">${b}</svg>`;
  const ST = 'fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"';
  const L = b => S(`<g ${ST}>${b}</g>`);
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
    calc: L('<rect x="5" y="3" width="14" height="18" rx="3"/><path d="M8.5 7.5h7M8.5 12h.01M12 12h.01M15.5 12h.01M8.5 16h.01M12 16h.01M15.5 16h.01" stroke-width="2.2"/>'),
    cam: L('<path d="M4 8.5A1.8 1.8 0 0 1 5.8 6.7h2.1l1.6-2.2h5l1.6 2.2h2.1A1.8 1.8 0 0 1 20 8.5v9.2a1.8 1.8 0 0 1-1.8 1.8H5.8A1.8 1.8 0 0 1 4 17.7z"/><circle cx="12" cy="12.8" r="3.4"/>'),
    timer: L('<circle cx="12" cy="13.5" r="7.5"/><path d="M12 13.5V9.5M9.5 3h5M18.5 6.5l1.5-1.5"/>'),
    gear: L('<circle cx="12" cy="12" r="3"/><path d="M19.4 13.5l1.6 1.2-1.8 3.2-1.9-.7a7 7 0 0 1-1.9 1.1l-.3 2h-3.7l-.3-2a7 7 0 0 1-1.9-1.1l-1.9.7-1.8-3.2 1.6-1.2a7 7 0 0 1 0-2.2L3 10.1l1.8-3.2 1.9.7A7 7 0 0 1 8.6 6.5l.3-2h3.7l.3 2a7 7 0 0 1 1.9 1.1l1.9-.7 1.8 3.2-1.6 1.2a7 7 0 0 1 0 2.2z"/>'),
    edit: L('<path d="M4 20h4.2L19 9.2a2.1 2.1 0 0 0 0-3L17.8 5a2.1 2.1 0 0 0-3 0L4 15.8z"/><path d="M13.5 6.5l4 4"/>'),
    sun: L('<circle cx="12" cy="12" r="4"/><path d="M12 2.8v2M12 19.2v2M2.8 12h2M19.2 12h2M5.5 5.5l1.4 1.4M17.1 17.1l1.4 1.4M5.5 18.5l1.4-1.4M17.1 6.9l1.4-1.4"/>'),
    vol: S('<path d="M3.5 9.2h3.6L12 4.8v14.4l-4.9-4.4H3.5z" fill="currentColor"/><path d="M15.2 8.6a4.6 4.6 0 0 1 0 6.8M17.8 6a8.2 8.2 0 0 1 0 12" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/>'),
    play: S('<path d="M8 5.2v13.6L19 12z" fill="currentColor"/>'), pause: S('<path d="M7 5h3.4v14H7zM13.6 5H17v14h-3.4z" fill="currentColor"/>'),
    prev: S('<path d="M6 5h2.2v14H6zM19 5.5v13L9.5 12z" fill="currentColor"/>'), next: S('<path d="M15.8 5H18v14h-2.2zM5 5.5v13l9.5-6.5z" fill="currentColor"/>'),
    close: L('<path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/>'),
    finger: S('<g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12.2 11.8C15.3 9 19.4 7.4 24 7.4s8.7 1.6 11.8 4.4"/><path d="M8.6 20.4C11 14.6 16.9 11.6 24 11.6s13 3 15.4 8.8"/><path d="M14.8 37.6c-1.9-3-2.9-6.4-2.9-10 0-6.6 5.4-11.4 12.1-11.4s12.1 4.8 12.1 11.4c0 2.5-2 4.4-4.4 4.4s-4.3-1.9-4.3-4.3c0-2.1-1.5-3.7-3.4-3.7s-3.4 1.6-3.4 3.7c0 5.4 3.4 9.6 8.6 11"/><path d="M19.6 40.6c-2.4-3.4-3.6-7.3-3.6-11.6 0-4.4 3.6-8 8-8s8 3.6 8 8"/><path d="M24 27.2c0 6.2 4.3 10.4 10.3 10.6"/></g>', '0 0 48 48'),
    wx: S('<circle cx="9.2" cy="9" r="4.4" fill="#ffc94d"/><path d="M8.6 19.6a3.7 3.7 0 0 1-.4-7.4 5 5 0 0 1 9.5-.7 4 4 0 0 1 .4 8.1z" fill="#fff" stroke="#b9c4e3" stroke-width=".9"/>'),
    sunny: S('<circle cx="12" cy="12" r="5" fill="#ffc23d"/><g stroke="#ffc23d" stroke-width="2" stroke-linecap="round"><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4"/></g>'),
    lock: L('<rect x="5" y="10.5" width="14" height="10" rx="2.5"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5"/>'),
    unlock: L('<rect x="5" y="10.5" width="14" height="10" rx="2.5"/><path d="M8 10.5V8a4 4 0 0 1 7.7-1.5"/>'),
    music: L('<path d="M9 18V6l10-2v12"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="16.5" cy="16" r="2.5"/>'),
    bolt: S('<path d="M13 2 5 13.5h5.5L10 22l8.5-12H13z" fill="currentColor"/>'),
  };
  const TILES = [['torch', 'Torch', IC.torch], ['moon', 'Do not disturb', IC.moon], ['sun', 'Auto-rotate', IC.rotate], ['saver', 'Power saver', IC.saver], ['loc', 'Location', IC.loc]];
  const stageOn = () => document.querySelector('#phonestage.v2026:not([hidden])');
  const motionOK = () => window.ErrorOSVX ? ErrorOSVX.motionOK() : true;
  const fx = (s, hp) => window.ErrorOSVX && ErrorOSVX.fx(s, hp);
  const pad = n => String(n).padStart(2, '0');
  const tAt = x => Math.round(19.5 + 4.5 * Math.sin((x - 9) / 24 * Math.PI * 2));
  const media = { playing: false, track: 'Morning Drift', artist: 'Flow Radio' };

  /* atoms: which apps can grow and what they show */
  const FACES = ['weather', 'clock', 'calendar', 'music', 'photos', 'notepad', 'settings', 'mail', 'maps', 'files'];
  const DEF_LAYOUT = [['weather', '2x2'], ['clock', '2x1'], ['calendar', '1x1'], ['settings', '1x1'], ['music', '2x1'], ['photos', '1x1'], ['notepad', '1x1'],
    ['mail', '1x1'], ['maps', '1x1'], ['files', '1x1'], ['calc', '1x1'], ['store', '1x1']];

  function phone(api) {
    const VX = window.ErrorOSVX;
    const { $, $$, h, Phone, APPS, GLYPH, ICON, store } = api;
    const stage = stageOn(), screen = stage && $('.screen', stage);
    if (!screen || !VX) return;
    const home = $('.p-home', screen), lock = $('.p-lock', screen), shade = $('.p-shade', screen), status = $('.p-status', screen);
    const tile = id => (window.ErrorOSIcons && ErrorOSIcons.render(id, 'flat')) || `<i class="art">${ICON[id] || ''}</i>`;
    let free = null;
    const city = () => { const p = store.get('apps.wxPlace', null); if (p && p.name) return p.name; try { return Intl.DateTimeFormat().resolvedOptions().timeZone.split('/').pop().replace(/_/g, ' '); } catch { return 'Your city'; } };

    /* ---------------- status bar: signal, Wi-Fi, a battery with the level inside ---------------- */
    $('.p-sig', status).innerHTML = IC.sig;
    $('.p-wifi', status).innerHTML = IC.wifi;
    const batt = $('.batt', status), pct = $('.batt-pct', status);
    batt.append(pct);

    /* ---------------- lock screen ---------------- */
    const CLOCKS = ['stack', 'line', 'duo'];
    let style = store.get('vo.clock', 'stack'); if (!CLOCKS.includes(style)) style = 'stack';
    const hh = h('span', { class: 'vo-hh' }), mm = h('span', { class: 'vo-mm' });
    const clock = h('div', { class: 'vo-clock', 'data-style': style, role: 'timer', 'aria-label': 'Clock. Touch and hold to change its style' }, hh, h('span', { class: 'vo-col' }, ':'), mm);
    const ldate = h('span', { class: 'vo-ldate' });
    const ltop = h('div', { class: 'vo-ltop' }, ldate, h('span', { class: 'vo-lwx', html: IC.sunny }, h('span', { class: 'vo-lt' }, tAt(new Date().getHours()) + '°')));
    lock.insertBefore(ltop, $('.p-lock-time', lock));
    lock.insertBefore(clock, $('.p-lock-time', lock));
    let lastMin = '';
    function setDigits(box, str, roll) {
      [...str].forEach((ch, k) => {
        let d = box.children[k]; if (!d) { d = h('span', { class: 'vo-d' }); box.append(d); }
        const cur = d.querySelector('i:not(.out)');
        if (cur && cur.textContent === ch) return;
        const ni = h('i', {}, ch);
        if (cur && roll && motionOK()) {
          cur.classList.add('out'); setTimeout(() => cur.remove(), 700);
          ni.classList.add('in'); d.append(ni);
          requestAnimationFrame(() => requestAnimationFrame(() => ni.classList.remove('in')));
        } else d.replaceChildren(ni);
      });
    }
    function tickLock() {
      if (!screen.isConnected) return;
      const d = new Date(), H = pad(d.getHours()), M = pad(d.getMinutes());
      if (H + M === lastMin) return;
      const roll = !!lastMin && stage.classList.contains('on-lock');
      lastMin = H + M;
      setDigits(hh, H, roll); setDigits(mm, M, roll);
      ldate.textContent = d.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' });
      const aod = $('.vo-aod', screen); if (aod) aod._sync();
      paintFaces();
    }
    tickLock();
    const iv = setInterval(() => { if (!screen.isConnected) return clearInterval(iv); tickLock(); paintSeconds(); }, 1000);
    /* touch and hold the clock: the next style, cross-faded */
    let holdT = 0, held = false, hx = 0, hy = 0;
    lock.addEventListener('pointerdown', e => {
      held = false;
      if (!e.target.closest('.vo-clock')) return;
      hx = e.clientX; hy = e.clientY;
      clearTimeout(holdT);
      holdT = setTimeout(() => {
        held = true; fx('tap', 'medium');
        style = CLOCKS[(CLOCKS.indexOf(style) + 1) % CLOCKS.length]; store.set('vo.clock', style);
        if (motionOK()) { clock.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'scale(.94)' }], { duration: 160, easing: 'ease-in' }).onfinish = () => { clock.dataset.style = style; clock.animate([{ opacity: 0, transform: 'scale(1.06)' }, { opacity: 1, transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.2,.9,.3,1.1)' }); }; }
        else clock.dataset.style = style;
        api.toast('Clock style: ' + { stack: 'Stacked', line: 'Line', duo: 'Duo' }[style]);
      }, 520);
    }, true);
    addEventListener('pointermove', e => { if (Math.hypot(e.clientX - hx, e.clientY - hy) > 10) clearTimeout(holdT); }, { passive: true });
    addEventListener('pointerup', () => clearTimeout(holdT), true);

    /* shortcuts: torch on the left, camera on the right, the in-display fingerprint in the middle */
    const left = $('.la-left', lock);
    if (left) left.replaceWith(h('button', { class: 'p-lock-act la-left', type: 'button', 'data-k': 'torch', 'aria-label': 'Torch', html: IC.torch, onclick: e => { e.stopPropagation(); const t = $('.p-shade .qtile[data-k="torch"]', screen); if (t) t.click(); fx('tap', 'light'); } }));
    const right = $('.la-right', lock); if (right) right.innerHTML = IC.cam;
    const hint = $('.p-lock-hint', lock);
    hint.innerHTML = IC.finger; hint.setAttribute('aria-label', 'Unlock with fingerprint');
    lock.append(h('div', { class: 'vo-swipe', 'aria-hidden': 'true' }, 'Swipe up to unlock'));
    function scan(done) {
      if (hint.classList.contains('vo-scan')) return;
      hint.classList.add('vo-scan'); fx(null, 'light');
      setTimeout(() => { hint.classList.add('vo-ok'); fx('unlock', 'success'); setTimeout(() => { hint.classList.remove('vo-scan', 'vo-ok'); done(); }, motionOK() ? 200 : 0); }, motionOK() ? 360 : 0);
    }
    lock.addEventListener('click', e => {
      if (!e.target.closest('.p-lock-hint')) return;
      e.stopImmediatePropagation(); e.preventDefault();
      if (e.detail === 0) scan(() => Phone.unlock());
    }, true);

    /* stacked notifications: the newest on top, the rest peek out below; a tap fans them out */
    const deck = $('.p-lock-notifs', lock);
    deck.classList.add('vo-deck');
    const more = h('button', { class: 'vo-less', type: 'button' }, 'Show less');
    more.onclick = e => { e.stopPropagation(); fan(false); };
    deck.after(more);
    function restack() {
      const list = $$('.p-notif', deck);
      list.forEach((n, k) => n.style.setProperty('--k', k));
      deck.style.setProperty('--n', list.length);
      deck.classList.toggle('vo-multi', list.length > 1);
      if (list.length < 2) fan(false, true);
      lock.classList.toggle('vo-hasn', list.length > 0);
    }
    function fan(open, quiet) {
      if (deck.classList.contains('open') === open) return;
      const list = $$('.p-notif', deck), before = list.map(n => n.getBoundingClientRect());
      deck.classList.toggle('open', open); lock.classList.toggle('vo-fanned', open);
      if (!quiet) { VX.flipMove(list, before, 520, 'cubic-bezier(.2,.9,.25,1.05)'); fx('tap', 'light'); }
    }
    deck.addEventListener('click', e => {
      if (deck.classList.contains('open') || !deck.classList.contains('vo-multi')) return;
      if (!e.target.closest('.p-notif')) return;
      e.stopImmediatePropagation(); e.preventDefault(); fan(true);
    }, true);
    new MutationObserver(restack).observe(deck, { childList: true });
    function notif(n, onLock) {
      const c = h('button', { class: 'p-notif vo-new', type: 'button', html: `<span class="pn-ic">${GLYPH[n.app] || ''}</span>`, style: { '--nc': APPS[n.app].c } },
        h('span', { class: 'pn-body' }, h('span', { class: 'pn-head' }, h('small', { class: 'pn-app' }, APPS[n.app].name), h('small', { class: 'pn-when' }, 'now')), h('b', {}, n.title), h('span', { class: 'pn-text' }, n.text)));
      c.onclick = () => { if (onLock) Phone.unlock(); Phone.open(n.app); };
      VX.swipeAway(c, screen, restack);
      return c;
    }
    function push(n) {
      deck.prepend(notif(n, true));
      const sl = $('.p-notifs', shade); if (sl) { const t = $('.pn-title', sl); t ? t.after(notif(n, false)) : sl.prepend(notif(n, false)); }
      fx('notify', 'medium');
      VX.island(screen, `<i class="vo-iapp" style="--c:${APPS[n.app].c}">${GLYPH[n.app] || ''}</i>`, n.title, 2600, 'vo-inote');
    }
    $$('.p-notif', screen).forEach(n => {
      const id = Object.keys(APPS).find(k => APPS[k].name === ($('.pn-app', n) || {}).textContent);
      if (id) { $('.pn-ic', n).innerHTML = GLYPH[id] || ''; n.style.setProperty('--nc', APPS[id].c); }
      VX.swipeAway(n, screen, restack);
    });
    deck.append(notif({ app: 'messages', title: 'Ava', text: 'Sunset at the pier tonight? Bring the good camera 📷' }, true));
    restack();

    /* the unlock: lock lifts away, the home screen settles in from slightly larger */
    VX.lockSwipe(api, stage, screen, {
      move(p) {
        lock.style.transition = 'none'; home.style.transition = 'none';
        lock.style.transform = `translateY(${(-p * 70).toFixed(1)}px) scale(${(1 - p * .04).toFixed(3)})`; lock.style.opacity = Math.max(0, 1 - p * 1.3).toFixed(3);
        home.style.visibility = 'visible'; home.style.opacity = Math.min(1, p * 1.2).toFixed(3); home.style.transform = `scale(${(1.12 - p * .12).toFixed(4)})`;
      },
      end(go) {
        const clear = () => { lock.style.transition = lock.style.transform = lock.style.opacity = ''; home.style.transition = home.style.visibility = home.style.opacity = home.style.transform = ''; };
        if (go) { clear(); return; }
        lock.style.transition = 'transform .45s cubic-bezier(.2,.9,.3,1.1), opacity .3s'; lock.style.transform = ''; lock.style.opacity = '';
        home.style.transition = 'opacity .2s linear'; home.style.opacity = '0';
        setTimeout(clear, 460);
      },
      tap(e) { if (held) return; if (e.target.closest('.p-lock-hint')) scan(() => Phone.unlock()); else lock.classList.add('vo-nudge'), setTimeout(() => lock.classList.remove('vo-nudge'), 650); },
    });

    /* always-on display on the power key */
    function aodOn() {
      if ($('.vo-aod', screen)) return;
      Phone.relock();
      const ah = h('b'), am = h('b');
      const ics = h('div', { class: 'aod-ics' });
      const fp = h('button', { type: 'button', class: 'aod-fp', 'aria-label': 'Unlock with fingerprint', html: IC.finger });
      const aod = h('div', { class: 'vo-aod', role: 'button', tabindex: '0', 'aria-label': 'Screen off. Tap to wake' },
        h('div', { class: 'aod-clock' }, ah, h('i'), am), h('div', { class: 'aod-date' }), ics, fp);
      aod._sync = () => {
        const d = new Date(); ah.textContent = pad(d.getHours()); am.textContent = pad(d.getMinutes());
        aod.querySelector('.aod-date').textContent = d.toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' }) + ' · ' + $('.batt-pct', status).textContent;
        const apps = [...new Set($$('.p-notif', deck).map(n => $('.pn-ic', n).innerHTML))].slice(0, 4);
        ics.replaceChildren(...apps.map(s => h('i', { html: s })));
      };
      aod._sync();
      const wake = unlockToo => {
        if (aod.classList.contains('out')) return;
        aod.classList.add('out'); stage.classList.remove('vo-off');
        if (unlockToo) Phone.unlock(); else fx('tap', 'light');
        setTimeout(() => aod.remove(), 420);
      };
      aod._wake = wake;
      aod.addEventListener('pointerdown', e => e.stopPropagation(), true);
      aod.addEventListener('click', e => { e.stopPropagation(); if (e.target.closest('.aod-fp')) { fp.classList.add('vo-scan'); fx('unlock', 'success'); setTimeout(() => wake(true), motionOK() ? 320 : 0); } else wake(false); });
      aod.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); wake(false); } });
      screen.append(aod); stage.classList.add('vo-off'); fx('lock', 'heavy');
      requestAnimationFrame(() => aod.focus({ preventScroll: true }));
      clearTimeout(stage._voMsg);
      stage._voMsg = setTimeout(() => { if (stageOn() === stage && stage.classList.contains('on-lock')) push({ app: 'mail', title: 'Studio Lumen', text: 'Your prints are ready for pickup.' }); }, 7000);
    }
    const pw = $('.device .sb-power', stage);
    if (pw) { pw.title = 'Power'; pw.onclick = () => { const a = $('.vo-aod', screen); if (a) a._wake(false); else aodOn(); }; }

    /* ---------------- home: atomic grid + a plain second page ---------------- */
    $('.p-widget', home).hidden = true;
    const pages = $('.p-pages', home), dots = $('.p-dots', home), dock = $('.p-dock', home);
    let layout = store.get('vo.atoms', null);
    if (!Array.isArray(layout) || !layout.every(a => Array.isArray(a) && APPS[a[0]])) layout = DEF_LAYOUT.filter(a => APPS[a[0]]);
    const used = new Set([...layout.map(a => a[0]), ...$$('.p-app-ic[data-app]', dock).map(b => b.dataset.app)]);
    const icon = (id, i) => {
      const b = h('button', { class: 'p-app-ic', type: 'button', 'data-app': id, style: { '--i': i, '--c': APPS[id].c }, 'aria-label': APPS[id].name },
        h('span', { class: 'ic', html: `<i class="art">${ICON[id] || ''}</i><i class="gl">${GLYPH[id] || ''}</i>` }), h('span', { class: 'lbl' }, APPS[id].name));
      b.onclick = () => Phone.open(id, null, b);
      return b;
    };
    const atom = ([id, s], i) => {
      const b = h('button', { class: 'p-app-ic vo-atom', type: 'button', 'data-app': id, 'data-s': FACES.includes(id) ? s : '1x1', style: { '--i': i, '--c': APPS[id].c }, 'aria-label': APPS[id].name },
        h('span', { class: 'ic' }, h('i', { class: 'vo-tile', html: tile(id) }), h('span', { class: 'vo-face' })), h('span', { class: 'lbl' }, APPS[id].name));
      b.onclick = e => { if (e.target.closest('[data-media]')) return; Phone.open(id, null, b); };
      return b;
    };
    free = h('div', { class: 'p-grid vo-free' }, layout.map(atom));
    const rest = [...new Set(api.APP_ORDER)].filter(id => APPS[id] && !used.has(id) && !['computer', 'trash'].includes(id));
    const page2 = h('div', { class: 'p-grid vo-grid2' }, rest.map((id, i) => icon(id, i + layout.length)));
    pages.replaceChildren(free, page2);
    dots.replaceChildren(h('i', { class: 'on' }), h('i'));

    /* live faces */
    const photo = new URL('walls/thumbs/dawn-lake-phone.webp', document.baseURI).href;
    function face(b) {
      const id = b.dataset.app, s = b.dataset.s, f = $('.vo-face', b), d = new Date(), big = s === '2x2';
      if (s === '1x1') { f.replaceChildren(); return; }
      const t = tAt(d.getHours());
      const parts = {
        weather: () => [h('span', { class: 'f-city' }, city()), h('b', { class: 'f-temp' }, t + '°'), h('span', { class: 'f-sky', html: IC.sunny }), h('span', { class: 'f-cond' }, d.getHours() > 20 || d.getHours() < 6 ? 'Clear' : 'Sunny · H ' + (t + 3) + '° L ' + (t - 6) + '°'),
          big ? h('span', { class: 'f-hours' }, [1, 2, 3, 4].map(k => { const x = (d.getHours() + k) % 24; return h('span', {}, h('small', {}, pad(x)), h('i', { html: IC.sunny }), h('b', {}, tAt(x) + '°')); })) : null],
        clock: () => big
          ? [h('span', { class: 'f-dial', html: '<svg viewBox="0 0 100 100">' + [...Array(12)].map((_, k) => `<line x1="50" y1="${k % 3 ? 9 : 7}" x2="50" y2="${k % 3 ? 13 : 16}" transform="rotate(${k * 30} 50 50)"/>`).join('') +
              `<line class="hh" x1="50" y1="50" x2="50" y2="28" transform="rotate(${(d.getHours() % 12 + d.getMinutes() / 60) * 30} 50 50)"/><line class="mh" x1="50" y1="50" x2="50" y2="16" transform="rotate(${d.getMinutes() * 6} 50 50)"/><line class="sh" x1="50" y1="58" x2="50" y2="12" transform="rotate(${d.getSeconds() * 6} 50 50)"/><circle cx="50" cy="50" r="2.6"/></svg>` })]
          : [h('b', { class: 'f-time' }, pad(d.getHours()) + ':' + pad(d.getMinutes())), h('span', { class: 'f-sub' }, d.toLocaleDateString(undefined, { weekday: 'long' }) + ' · ' + city())],
        calendar: () => {
          const top = [h('span', { class: 'f-wd' }, d.toLocaleDateString(undefined, { weekday: 'short' })), h('b', { class: 'f-num' }, d.getDate())];
          if (!big) return [...top, h('span', { class: 'f-ev' }, 'No events today')];
          const first = new Date(d.getFullYear(), d.getMonth(), 1).getDay(), days = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
          return [h('span', { class: 'f-month' }, d.toLocaleDateString(undefined, { month: 'long' })), h('span', { class: 'f-grid' }, ['S', 'M', 'T', 'W', 'T', 'F', 'S'].map(x => h('i', { class: 'wd' }, x)),
            [...Array(first)].map(() => h('i')), [...Array(days)].map((_, k) => h('i', { class: k + 1 === d.getDate() ? 'on' : '' }, k + 1)))];
        },
        music: () => [h('span', { class: 'f-art' }), h('b', { class: 'f-title' }, media.track), h('span', { class: 'f-artist' }, media.artist),
          h('span', { class: 'f-ctl' }, big ? h('span', { role: 'button', tabindex: '0', class: 'f-b', 'data-media': 'prev', 'aria-label': 'Previous', html: IC.prev }) : null,
            h('span', { role: 'button', tabindex: '0', class: 'f-b f-play', 'data-media': 'play', 'aria-label': media.playing ? 'Pause' : 'Play', html: media.playing ? IC.pause : IC.play }),
            big ? h('span', { role: 'button', tabindex: '0', class: 'f-b', 'data-media': 'next', 'aria-label': 'Next', html: IC.next }) : null)],
        photos: () => [h('span', { class: 'f-photo', style: { backgroundImage: `url("${photo}")` } }), h('span', { class: 'f-cap' }, h('b', {}, 'Memories'), h('small', {}, 'Lakeside · ' + d.getFullYear()))],
        notepad: () => { const fs = api.FS.all(), n = Object.keys(fs).find(k => fs[k].type === 'text'); const txt = n ? String(fs[n].data).slice(0, big ? 160 : 60) : 'Tap to write a note'; return [h('b', { class: 'f-nt' }, n ? n.replace(/\.txt$/, '') : 'Notes'), h('span', { class: 'f-nb' }, txt)]; },
        settings: () => { const p = parseInt($('.batt-pct', status).textContent) || 86; return [h('span', { class: 'f-ring', style: { '--p': p }, html: `<svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="16"/><circle class="v" cx="20" cy="20" r="16" pathLength="100" stroke-dasharray="${p} 100"/></svg>` }, h('i', { html: IC.bolt })),
          h('b', { class: 'f-pct' }, p + '%'), h('span', { class: 'f-sub' }, big ? 'About ' + Math.round(p / 6) + ' h left' : 'Battery'), big ? h('span', { class: 'f-store' }, h('small', {}, 'Storage · 128 GB free'), h('i', { style: { '--u': '.38' } })) : null]; },
        mail: () => [h('b', { class: 'f-inbox' }, 'Inbox'), h('span', { class: 'f-count' }, '2'), h('span', { class: 'f-line' }, h('b', {}, 'Studio Lumen'), ' Your prints are ready'), big ? h('span', { class: 'f-line' }, h('b', {}, 'ErrorOS Team'), ' Your mailbox is ready') : null],
        maps: () => [h('span', { class: 'f-map' }), h('span', { class: 'f-pin' }), h('b', { class: 'f-eta' }, '12 min'), h('span', { class: 'f-sub' }, 'to Home')],
        files: () => [h('b', { class: 'f-nt' }, 'Storage'), h('span', { class: 'f-bar' }, h('i', { style: { '--u': '.42' } }), h('i', { class: 'b', style: { '--u': '.18' } })), h('span', { class: 'f-sub' }, Object.keys(api.FS.all()).length + ' files · 128 GB free')],
      };
      f.replaceChildren(...(parts[id] ? parts[id]().filter(Boolean) : []));
      b.setAttribute('aria-label', APPS[id].name + (s !== '1x1' ? ' card' : ''));
    }
    function paintFaces() { if (free) $$('.vo-atom', free).forEach(face); }
    function paintSeconds() {
      if (!free || !stage.classList.contains('on-home')) return;
      const sh = $('.vo-atom[data-app="clock"][data-s="2x2"] .sh', free);
      if (sh) { const d = new Date(); sh.setAttribute('transform', `rotate(${d.getSeconds() * 6} 50 50)`); if (d.getSeconds() === 0) paintFaces(); }
    }
    requestAnimationFrame(paintFaces);
    /* media controls inside the music card, the control centre and the island */
    function setMedia(act) {
      if (act === 'play') media.playing = !media.playing;
      else { media.track = act === 'next' ? (media.track === 'Morning Drift' ? 'Glass Harbour' : 'Morning Drift') : (media.track === 'Glass Harbour' ? 'Morning Drift' : 'Glass Harbour'); media.playing = true; }
      fx('tap', 'light');
      paintFaces(); paintMedia();
      VX.island(screen, `<i class="vo-iart"></i>`, media.playing ? media.track : 'Paused', 2400, 'vo-imusic' + (media.playing ? ' vo-iplay' : ''));
      stage.classList.toggle('vo-playing', media.playing);
    }
    screen.addEventListener('click', e => { const m = e.target.closest('[data-media]'); if (!m) return; e.stopPropagation(); e.preventDefault(); setMedia(m.dataset.media); }, true);
    screen.addEventListener('keydown', e => { const m = e.target.closest('[data-media]'); if (m && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); e.stopPropagation(); setMedia(m.dataset.media); } }, true);

    /* touch and hold: resize popover for atoms, home menu elsewhere */
    let lpT = 0, lpFired = false, lx = 0, ly = 0;
    home.addEventListener('pointerdown', e => {
      if (e.button > 0 || !stage.classList.contains('on-home')) return;
      lpFired = false; lx = e.clientX; ly = e.clientY;
      const b = e.target.closest('.p-app-ic');
      if (e.target.closest('[data-media]')) return;
      clearTimeout(lpT);
      lpT = setTimeout(() => { lpFired = true; fx(null, 'medium'); if (b && b.classList.contains('vo-atom')) sizer(b); else if (b) iconMenu(b); else homeMenu(e); }, 480);
    });
    const cancel = () => clearTimeout(lpT);
    home.addEventListener('pointermove', e => { if (Math.hypot(e.clientX - lx, e.clientY - ly) > 10) cancel(); });
    ['pointerup', 'pointercancel', 'pointerleave'].forEach(ev => home.addEventListener(ev, cancel));
    home.addEventListener('click', e => { if (lpFired) { lpFired = false; e.stopImmediatePropagation(); e.preventDefault(); } }, true);
    home.addEventListener('contextmenu', e => e.preventDefault());
    function iconMenu(b) {
      const r = b.getBoundingClientRect(), id = b.dataset.app;
      api.Menu.open([{ label: 'App info', act: () => Phone.open('settings') }, { label: 'Share', act: () => api.toast('Link to ' + APPS[id].name + ' copied') }], r.left, r.bottom + 6, { cls: 'phone-menu vo-pop' });
    }
    function homeMenu(e) {
      api.Menu.open([{ label: 'Wallpaper & style', act: () => Phone.open('settings') }, { label: 'Reset home layout', act: () => { store.set('vo.atoms', null); resetLayout(); } }, { label: 'Home settings', act: () => Phone.open('settings') }],
        Math.min(e.clientX, innerWidth - 220), e.clientY + 8, { cls: 'phone-menu vo-pop' });
    }
    function saveLayout() { store.set('vo.atoms', $$('.vo-atom', free).map(b => [b.dataset.app, b.dataset.s])); }
    function resize(b, s) {
      if (b.dataset.s === s) return;
      const list = $$('.vo-atom', free), before = list.map(x => x.getBoundingClientRect());
      b.dataset.s = s; face(b); saveLayout();
      VX.flipMove(list, before, 560, 'cubic-bezier(.2,.9,.25,1.06)');
      fx('tap', 'medium');
    }
    function resetLayout() {
      const list = $$('.vo-atom', free), before = list.map(x => x.getBoundingClientRect());
      DEF_LAYOUT.forEach(([id, s]) => { const b = $(`.vo-atom[data-app="${id}"]`, free); if (b) { b.dataset.s = s; free.append(b); } });
      paintFaces(); VX.flipMove(list, before);
    }
    function sizer(b) {
      const old = $('.vo-sizer', screen); if (old) old.remove();
      const id = b.dataset.app, can = FACES.includes(id);
      const r = b.getBoundingClientRect(), sr = screen.getBoundingClientRect(), k = screen.offsetWidth / sr.width;
      const close = () => { pop.classList.add('out'); b.classList.remove('vo-lift'); setTimeout(() => pop.remove(), 200); removeEventListener('pointerdown', outside, true); };
      const outside = e => { if (!pop.contains(e.target)) { close(); } };
      const opt = (s, label) => h('button', { type: 'button', class: 'vo-sz' + (b.dataset.s === s ? ' on' : ''), 'data-s': s, disabled: !can && s !== '1x1' ? true : null, 'aria-label': label,
        onclick: () => { resize(b, s); $$('.vo-sz', pop).forEach(x => x.classList.toggle('on', x.dataset.s === s)); } }, h('i'), h('span', {}, s.replace('x', '×')));
      const pop = h('div', { class: 'vo-sizer vx-panel', role: 'dialog', 'aria-label': APPS[id].name + ' size' },
        h('b', {}, can ? 'Icon size' : 'This icon stays small'),
        h('div', { class: 'vo-szrow' }, opt('1x1', 'Small icon'), opt('2x1', 'Wide card'), opt('2x2', 'Large card')),
        h('div', { class: 'vo-szact' }, h('button', { type: 'button', onclick: () => { close(); Phone.open('settings'); } }, 'App info'), h('button', { type: 'button', onclick: close }, 'Done')));
      const top = (r.bottom - sr.top) * k + 8, below = top + 150 < screen.offsetHeight - 40;
      Object.assign(pop.style, { left: Math.max(10, Math.min(screen.offsetWidth - 230, (r.left - sr.left) * k)) + 'px', top: (below ? top : (r.top - sr.top) * k - 158) + 'px' });
      screen.append(pop); b.classList.add('vo-lift');
      setTimeout(() => addEventListener('pointerdown', outside, true), 0);
    }

    /* ---------------- notification shade (left pull) ---------------- */
    if (shade) {
      const head = $('.qs-head', shade);
      head.append(h('span', { class: 'vo-shint' }, 'Notifications'));
      const clear = $('.pn-clear', shade);
      if (clear) { clear.innerHTML = IC.close; clear.setAttribute('aria-label', 'Clear all notifications'); clear.addEventListener('click', () => { $$('.p-notif', deck).forEach(n => n.remove()); setTimeout(() => { clear.innerHTML = IC.close; shade.classList.add('vo-empty'); }, 0); }); }
      shade.append(h('p', { class: 'vo-nonote' }, 'No notifications'));
      $$('.qtile', shade).forEach(t => t.setAttribute('tabindex', '-1'));
    }

    /* ---------------- control centre (right pull) ---------------- */
    const proxy = k => () => { const t = $(`.p-shade .qtile[data-k="${k}"]`, screen); if (t) t.click(); fx('tap', 'light'); syncCC(); };
    const round = (k, label, icon, onclick) => h('button', { type: 'button', class: 'vo-rt' + ($(`.p-shade .qtile.on[data-k="${k}"]`, screen) || k === 'cell' ? ' on' : ''), 'data-k': k, 'aria-label': label, html: icon, onclick: onclick || proxy(k) });
    const sq = (k, label, icon, onclick, on) => h('button', { type: 'button', class: 'vo-sq' + (on ? ' on' : ''), 'data-k': k || null, 'aria-label': label, onclick: onclick || proxy(k) }, h('span', { class: 'sq-ic', html: icon }), h('span', { class: 'sq-l' }, label));
    const tOn = k => !!$(`.p-shade .qtile.on[data-k="${k}"]`, screen);
    const mArt = h('span', { class: 'vo-mart' }), mTitle = h('b'), mSub = h('small'), mPlay = h('button', { type: 'button', class: 'vo-mb', 'data-media': 'play', 'aria-label': 'Play' });
    const bright = VX.slider(api, { dir: 'h', label: 'Brightness', icon: IC.sun, value: VX.level.bright(api), min: 20, onInput: v => VX.level.setBright(api, screen, v) });
    const vol = VX.slider(api, { dir: 'h', label: 'Volume', icon: IC.vol, value: VX.level.vol(api), onInput: v => VX.level.setVol(api, v), onEnd: () => fx('volume', 'select') });
    const ccTime = h('b', { class: 'vo-cct' }), ccDate = h('span', { class: 'vo-ccd' });
    const cc = h('section', { class: 'vo-cc vx-panel', role: 'dialog', 'aria-label': 'Control centre', 'aria-hidden': 'true' },
      h('div', { class: 'vo-cchead' }, h('div', {}, ccTime, ccDate),
        h('button', { type: 'button', class: 'vo-hb', 'aria-label': 'Edit controls', html: IC.edit, onclick: () => api.toast('Touch and hold a control to move it') }),
        h('button', { type: 'button', class: 'vo-hb', 'aria-label': 'Settings', html: IC.gear, onclick: () => Phone.open('settings') })),
      h('div', { class: 'vo-ccgrid' },
        h('div', { class: 'vo-card vo-conn', style: { '--i': 0 } },
          round('cell', 'Mobile data', IC.cell, e => { const b = e.currentTarget; b.classList.toggle('on'); stage.classList.toggle('vo-nodata', !b.classList.contains('on')); fx('tap', 'light'); }),
          round('wifi', 'Wi-Fi', IC.wifiL), round('bt', 'Bluetooth', IC.bt), round('plane', 'Airplane mode', IC.plane)),
        h('div', { class: 'vo-card vo-media', style: { '--i': 1 } }, mArt, h('span', { class: 'vo-mtxt' }, mTitle, mSub),
          h('span', { class: 'vo-mctl' }, h('button', { type: 'button', class: 'vo-mb', 'data-media': 'prev', 'aria-label': 'Previous', html: IC.prev }), mPlay, h('button', { type: 'button', class: 'vo-mb', 'data-media': 'next', 'aria-label': 'Next', html: IC.next }))),
        h('div', { class: 'vo-card vo-sl', style: { '--i': 2 } }, bright),
        h('div', { class: 'vo-card vo-sl', style: { '--i': 3 } }, vol),
        h('div', { class: 'vo-sqs', style: { '--i': 4 } },
          TILES.map(([k, label, icon]) => sq(k, label, icon, null, tOn(k))),
          sq(null, 'Screenshot', IC.shot, () => { toggleCC(false); setTimeout(() => { screen.append(h('div', { class: 'vo-flash' })); fx('screenshot', 'medium'); setTimeout(() => { const f = $('.vo-flash', screen); if (f) f.remove(); }, 600); api.toast('Screenshot saved to Photos'); }, 320); }),
          sq(null, 'Calculator', IC.calc, () => Phone.open('calc')),
          sq(null, 'Timer', IC.timer, () => Phone.open('clock')))),
      h('div', { class: 'vo-grab', 'aria-hidden': 'true' }));
    screen.insertBefore(cc, status);
    function paintMedia() {
      mTitle.textContent = media.playing ? media.track : 'Not playing'; mSub.textContent = media.playing ? media.artist : 'Flow Radio';
      mPlay.innerHTML = media.playing ? IC.pause : IC.play; mPlay.setAttribute('aria-label', media.playing ? 'Pause' : 'Play');
      cc.classList.toggle('vo-mplay', media.playing);
    }
    paintMedia();
    function syncCC() {
      $$('.vo-rt[data-k], .vo-sq[data-k]', cc).forEach(b => { if (b.dataset.k !== 'cell') b.classList.toggle('on', tOn(b.dataset.k)); b.setAttribute('aria-pressed', String(b.classList.contains('on'))); });
      const d = new Date(); ccTime.textContent = pad(d.getHours()) + ':' + pad(d.getMinutes()); ccDate.textContent = d.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' });
      bright._set(VX.level.bright(api)); vol._set(VX.level.vol(api));
    }
    function setP(p) { cc.style.setProperty('--p', p.toFixed(3)); }
    function toggleCC(show) {
      const on = show ?? !cc.classList.contains('open');
      if (on === cc.classList.contains('open')) return;
      if (on) { Phone.toggleShade(false); syncCC(); }
      cc.style.transition = ''; cc.style.removeProperty('--p');
      cc.classList.toggle('open', on); cc.setAttribute('aria-hidden', String(!on));
      stage.classList.toggle('cc-open', on);
      if (on) fx('tap', 'light');
    }
    VX.register(api, ID, { toggleCC, back: () => { const sz = $('.vo-sizer', screen); if (sz) { sz.remove(); return true; } if (cc.classList.contains('open')) { toggleCC(false); return true; } if (deck.classList.contains('open')) { fan(false); return true; } return false; } });
    cc.addEventListener('click', e => { if (e.target === cc || e.target.classList.contains('vo-grab')) toggleCC(false); });
    /* swipe up on the panel closes it */
    cc.addEventListener('pointerdown', e => {
      if (e.target.closest('button, .vx-slider')) return;
      const y0 = e.clientY;
      VX.track(e.pointerId, ev => { const dy = Math.min(0, ev.clientY - y0); cc.style.transition = 'none'; setP(Math.max(0, 1 + dy / 300)); }, ev => { cc.style.transition = ''; cc.style.removeProperty('--p'); if (ev.clientY - y0 < -60) toggleCC(false); });
    });
    new MutationObserver(() => { if (cc.classList.contains('open') && (stage.classList.contains('on-app') || stage.classList.contains('on-lock') || stage.classList.contains('recents-open'))) toggleCC(false); }).observe(stage, { attributes: true, attributeFilter: ['class'] });

    /* the pull: left half = notifications, right half = control centre, both follow the finger */
    VX.pull(api, stage, screen, {
      homePull: true,
      blocked: () => cc.classList.contains('open') || shade.classList.contains('open') || !!$('.vo-aod', screen),
      begin(side) {
        if (side === 'left') { shade.style.transition = 'none'; shade.style.visibility = 'visible'; }
        else { syncCC(); cc.style.transition = 'none'; cc.classList.add('pulling'); }
      },
      move(side, dy) {
        if (side === 'left') shade.style.transform = `translateY(calc(-100% + ${Math.min(dy * 1.3, 2000).toFixed(1)}px))`;
        else setP(Math.min(1, dy / 260));
      },
      end(side, dy, vel) {
        const go = dy > 80 || vel > .5;
        if (side === 'left') { shade.style.transition = ''; shade.style.transform = ''; shade.style.visibility = ''; if (go) Phone.toggleShade(true); }
        else { cc.classList.remove('pulling'); cc.style.transition = ''; cc.style.removeProperty('--p'); if (go) toggleCC(true); }
      },
    });
    VX.edgeBack(api, stage, screen);

    /* overview: live thumbnails */
    new MutationObserver(muts => muts.forEach(m => m.addedNodes.forEach(n => { if (n.classList && n.classList.contains('p-recents')) VX.recents(api, screen, n); }))).observe(screen, { childList: true });

    /* island: a charging pulse when the era starts, the app's icon when one opens */
    setTimeout(() => { if (stageOn() === stage) VX.island(screen, IC.bolt, 'Charging · ' + $('.batt-pct', status).textContent, 2200, 'vo-icharge'); }, 1400);

    /* the back of the phone */
    VX.flip(api, stage, `<div class="vo-back"><div class="vo-mod"><i class="vo-ring"></i><svg class="vo-ringtxt" viewBox="0 0 200 200" aria-hidden="true"><defs><path id="vo-arc" d="M100 100m-83 0a83 83 0 1 1 166 0a83 83 0 1 1-166 0"/></defs><text><textPath href="#vo-arc" startOffset="2%">VISTA OPTICS · APO · 1:1.57–2.67 · 15–230 mm · VARIO-TELE</textPath></text></svg>
      <i class="vo-lens l1"></i><i class="vo-lens l2"></i><i class="vo-lens l3"></i><i class="vo-flashl"></i><i class="vo-laser"></i></div><b class="vo-mark">vista</b><small class="vo-fine">Designed for light · Flow OS</small></div>`, 'Turn the phone over');
  }

  /* app tweaks */
  function dressApp(api, d) {
    const v = d.el;
    if (!v || !v.closest('#phonestage.v2026')) return;
    if (d.app === 'camera') setTimeout(() => window.ErrorOSVX && ErrorOSVX.camera(api, v, {
      brand: 'VISTA OPTICS', sub: 'APO · 1:1.57',
      lenses: [['0.6', 1, 'Ultra-wide · 15 mm'], ['1', 1.5, 'Main · 24 mm'], ['3.7', 2.3, 'Tele · 85 mm'], ['10', 3, 'Tele · 230 mm']], def: 1,
      modes: [['night', 'Night'], ['portrait', 'Portrait'], ['photo'], ['video'], ['pro', 'Pro'], ['street', 'Street']],
    }), 0);
    const more = v.querySelector('.ab-more');
    if (more) more.onclick = e => { const r = e.currentTarget.getBoundingClientRect(); api.Menu.open([{ label: 'Settings', act: () => api.Phone.open('settings') }, { label: 'Help', act: () => api.Phone.open('about') }], r.right - 170, r.bottom + 4, { cls: 'phone-menu vo-pop' }); };
  }

  if (window.ErrorOSIcons) ErrorOSIcons.perEra[ID] = { sel: '.p-app-ic[data-app]:not(.vo-atom) .ic', fin: 'flat' };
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
      if (!window.__era_v2026) {
        window.__era_v2026 = true;
        document.addEventListener('deskera:phone-app', e => { if (stageOn()) dressApp(window.ErrorOS || api, e.detail); });
      }
      kit(() => { if (stageOn()) { phone(api); keys(api); } });
    },
  };
})();
