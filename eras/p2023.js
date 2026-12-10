/* ErrorOS era p2023 "Robot · Pastel 2023": hooks that dress the shared phone parts
   the way the 2023 pastel phone does it (themed icons, two-step quick settings,
   overview cards with actions, Material ripples). All artwork here is original. */
(function () {
  const ID = 'p2023';
  const S = (body, vb = '0 0 24 24') => `<svg viewBox="${vb}" aria-hidden="true">${body}</svg>`;
  const ST = 'fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"';
  const IC = {
    wifi: S('<path d="M12 20.6 1.3 8.2C4.2 5.6 7.9 4 12 4s7.8 1.6 10.7 4.2z" fill="currentColor"/>'),
    sig: S('<path d="M21.5 2.5v19h-19z" fill="currentColor"/>'),
    wx: S('<circle cx="9.2" cy="9" r="4.4" fill="#ffc94d"/><path d="M8.6 19.6a3.7 3.7 0 0 1-.4-7.4 5 5 0 0 1 9.5-.7 4 4 0 0 1 .4 8.1z" fill="#fff" stroke="#bdb5d3" stroke-width=".9"/>'),
    /* the ErrorOS mark (screen, dot, stand) sits where the search vendor's logo would be */
    search: S('<rect x="2.6" y="3.6" width="18.8" height="13" rx="3.4" fill="none" stroke="currentColor" stroke-width="2.1"/><circle cx="12" cy="10.1" r="2.6" fill="currentColor"/><rect x="8" y="18.9" width="8" height="2.2" rx="1.1" fill="currentColor"/>'),
    mic: S(`<g ${ST} stroke-width="2"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.8 11a6.2 6.2 0 0 0 12.4 0M12 17.2V21"/></g>`),
    /* image search: a plain camera outline, one colour */
    imgSearch: S(`<g ${ST} stroke-width="2"><path d="M4 8.5A1.5 1.5 0 0 1 5.5 7h2.6l1.5-2h4.8l1.5 2h2.6A1.5 1.5 0 0 1 20 8.5v9a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 17.5z"/><circle cx="12" cy="12.8" r="3.2"/></g>`),
    finger: S('<g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' +
      '<path d="M12.2 11.8C15.3 9 19.4 7.4 24 7.4s8.7 1.6 11.8 4.4"/>' +
      '<path d="M8.6 20.4C11 14.6 16.9 11.6 24 11.6s13 3 15.4 8.8"/>' +
      '<path d="M14.8 37.6c-1.9-3-2.9-6.4-2.9-10 0-6.6 5.4-11.4 12.1-11.4s12.1 4.8 12.1 11.4c0 2.5-2 4.4-4.4 4.4s-4.3-1.9-4.3-4.3c0-2.1-1.5-3.7-3.4-3.7s-3.4 1.6-3.4 3.7c0 5.4 3.4 9.6 8.6 11"/>' +
      '<path d="M19.6 40.6c-2.4-3.4-3.6-7.3-3.6-11.6 0-4.4 3.6-8 8-8s8 3.6 8 8"/>' +
      '<path d="M24 27.2c0 6.2 4.3 10.4 10.3 10.6"/></g>', '0 0 48 48'),
    torch: S('<path fill-rule="evenodd" d="M6.5 2.2h11v3.6l-2.4 3.6v11.2a1.2 1.2 0 0 1-1.2 1.2h-3.8a1.2 1.2 0 0 1-1.2-1.2V9.4L6.5 5.8zM12 11.6a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3z" fill="currentColor" stroke="none"/>'),
    cam: S('<path fill-rule="evenodd" d="M9.2 4h5.6l1.6 2.2H19a2 2 0 0 1 2 2v9.6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8.2a2 2 0 0 1 2-2h2.6zM12 9.2a3.8 3.8 0 1 0 0 7.6 3.8 3.8 0 0 0 0-7.6z" fill="currentColor" stroke="none"/>'),
    bt: S(`<path d="M7 7.5l10 9-5 4.5V3l5 4.5-10 9" ${ST} stroke-width="2"/>`),
    dnd: S('<path fill-rule="evenodd" d="M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM7 10.8h10v2.4H7z" fill="currentColor"/>'),
    plane: S('<path d="M12 2.4c.9 0 1.5.8 1.5 1.8v5.2l7.5 4.6v2l-7.5-2.3v4.6l2 1.5v1.7l-3.5-.9-3.5.9v-1.7l2-1.5v-4.6L3 16v-2l7.5-4.6V4.2c0-1 .6-1.8 1.5-1.8z" fill="currentColor"/>'),
    rotate: S(`<g ${ST}><rect x="8.3" y="5.3" width="7.4" height="13.4" rx="1.6" transform="rotate(-45 12 12)"/><path d="M3.5 12a8.5 8.5 0 0 1 6-8.1M6.6 2.6l2.9 1.3-1.3 2.9M20.5 12a8.5 8.5 0 0 1-6 8.1M17.4 21.4l-2.9-1.3 1.3-2.9"/></g>`),
    saver: S(`<g ${ST}><rect x="7" y="4.5" width="10" height="17" rx="2"/><path d="M10 2.5h4M12 10v6M9 13h6"/></g>`),
    loc: S('<path fill-rule="evenodd" d="M12 2.2a7.2 7.2 0 0 0-7.2 7.2c0 5.3 7.2 12.6 7.2 12.6s7.2-7.3 7.2-12.6A7.2 7.2 0 0 0 12 2.2zm0 4.6a2.6 2.6 0 1 1 0 5.2 2.6 2.6 0 0 1 0-5.2z" fill="currentColor"/>'),
    sun: S('<circle cx="12" cy="12" r="4.3" fill="currentColor"/><path d="M12 2.6v2.2M12 19.2v2.2M2.6 12h2.2M19.2 12h2.2M5.4 5.4 7 7M17 17l1.6 1.6M5.4 18.6 7 17M17 7l1.6-1.6" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>'),
    edit: S(`<g ${ST}><path d="M4 20h4.2L19 9.2a2.1 2.1 0 0 0 0-3L17.8 5a2.1 2.1 0 0 0-3 0L4 15.8z"/><path d="M13.5 6.5l4 4"/></g>`),
    power: S(`<g ${ST} stroke-width="2"><path d="M12 3.5v8M7.2 6.5a7.5 7.5 0 1 0 9.6 0"/></g>`),
    gear: S(`<g ${ST}><circle cx="12" cy="12" r="3"/><path d="M19.4 13.5l1.6 1.2-1.8 3.2-1.9-.7a7 7 0 0 1-1.9 1.1l-.3 2h-3.7l-.3-2a7 7 0 0 1-1.9-1.1l-1.9.7-1.8-3.2 1.6-1.2a7 7 0 0 1 0-2.2L3 10.1l1.8-3.2 1.9.7A7 7 0 0 1 8.6 6.5l.3-2h3.7l.3 2a7 7 0 0 1 1.9 1.1l1.9-.7 1.8 3.2-1.6 1.2a7 7 0 0 1 0 2.2z"/></g>`),
    arrow: S(`<g ${ST} stroke-width="2"><path d="M20 12H4.5M11 5l-7 7 7 7"/></g>`),
    dots: S('<circle cx="12" cy="5.5" r="1.8" fill="currentColor"/><circle cx="12" cy="12" r="1.8" fill="currentColor"/><circle cx="12" cy="18.5" r="1.8" fill="currentColor"/>'),
    shot: S(`<g ${ST}><rect x="6" y="2.5" width="12" height="19" rx="2.5"/><path d="M9 6.5H8.8v2.2M15 17.5h.2v-2.2"/></g>`),
    select: S(`<g ${ST}><path d="M4 7.5V5a1 1 0 0 1 1-1h2.5M10.8 4h2.4M16.5 4H19a1 1 0 0 1 1 1v2.5M20 10.8v2.4M20 16.5V19a1 1 0 0 1-1 1h-2.5M13.2 20h-2.4M7.5 20H5a1 1 0 0 1-1-1v-2.5M4 13.2v-2.4"/></g>`),
    info: S(`<g ${ST}><circle cx="12" cy="12" r="9"/><path d="M12 11v5.5M12 7.6v.2"/></g>`),
    widgets: S(`<g ${ST}><rect x="4" y="4" width="7" height="7" rx="2"/><rect x="13" y="13" width="7" height="7" rx="2"/><rect x="4" y="13" width="7" height="7" rx="2"/><path d="M16.5 3.8v6.4M13.3 7h6.4"/></g>`),
    pause: S(`<g ${ST}><path d="M12 3.5v0M5.5 9V6.6A2.6 2.6 0 0 1 8 4h8a2.6 2.6 0 0 1 2.5 2.6v10.8A2.6 2.6 0 0 1 16 20H8a2.6 2.6 0 0 1-2.5-2.6V9z"/><path d="M10 9v6M14 9v6"/></g>`),
    brush: S(`<g ${ST}><path d="M14.5 4.5l5 5-7.8 7.8-5-5z"/><path d="M6.7 12.3c-2.2.4-3.2 2.2-3.2 4.4 0 1.4-.6 2.3-1 2.8 3.6.5 6.6-.3 7.7-2.4"/></g>`),
    search1: S(`<g ${ST} stroke-width="2"><circle cx="10.5" cy="10.5" r="6"/><path d="M15 15l5 5"/></g>`),
  };
  const TILE = { wifi: ['Internet', IC.wifi], bt: ['Bluetooth', IC.bt], torch: ['Flashlight', IC.torch], moon: ['Do Not Disturb', IC.dnd],
    plane: ['Airplane mode', IC.plane], sun: ['Auto-rotate', IC.rotate], saver: ['Battery Saver', IC.saver], loc: ['Location', IC.loc] };
  const NET = 'ErrorOS';

  const stageOn = () => document.querySelector('#phonestage.p2023');
  const shortDate = () => new Date().toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short' });
  const appIdByName = (api, name) => Object.keys(api.APPS).find(k => api.APPS[k].name === name);

  /* the state line under a tile label: network name, On/Off */
  function tileState(t) {
    const k = t.dataset.k, on = t.classList.contains('on'), s = t.querySelector('.t-state');
    if (!s) return;
    s.textContent = k === 'wifi' ? (on ? NET : 'Off') : on ? 'On' : 'Off';
  }

  /* Material ripple: a circle grows from the finger and fades on release */
  const RIPPLE = ['.qtile', '.p-notif', '.p23-nfoot button', '.pn-clear', '.p23-qsfoot button', '.p-appbar button', '.p-appview .btn', '.p-appview .era-pick',
    '.p-appview .switch', '.p23-ovact button', '.rc-clear', '.p-lock-act', '.p-search', '.p-glance'].map(s => '#phonestage.p2023 ' + s).join(', ') + ', body.phone-p2023 .menu-item';
  function ripple(e) {
    if (!document.body.classList.contains('phone-' + ID) || e.button > 0) return;
    const t = e.target.closest && e.target.closest(RIPPLE);
    if (!t) return;
    const r = t.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
    const R = Math.hypot(Math.max(x, r.width - x), Math.max(y, r.height - y));
    const s = document.createElement('span');
    s.className = 'p23-ripple';
    Object.assign(s.style, { width: R * 2 + 'px', height: R * 2 + 'px', left: x - R + 'px', top: y - R + 'px' });
    t.append(s);
    const end = () => { removeEventListener('pointerup', end, true); removeEventListener('pointercancel', end, true); s.classList.add('out'); setTimeout(() => s.remove(), 320); };
    addEventListener('pointerup', end, true); addEventListener('pointercancel', end, true);
  }

  /* overview: a small live copy of each app, the icon above, actions below */
  function dressRecents(api, screen, rec) {
    const { $, $$, h } = api;
    const empty = $('.empty', rec);
    if (empty) { empty.textContent = 'No recent items'; return; }
    $$('.rcard', rec).forEach(card => {
      const hd = $('header', card), name = $('span', hd) ? $('span', hd).textContent : '';
      const id = appIdByName(api, name);
      if (!id) return;
      card.setAttribute('aria-label', name);
      hd.innerHTML = `<span class="p23-ovic">${api.GLYPH[id] || ''}</span>`;
      const snap = $('.snap', card);
      const live = $(`.p-appview[data-app="${id}"]:not(.closing):not(.p23-thumb)`, screen);
      let v;
      if (live) {
        v = live.cloneNode(true);
        $$('iframe, video, canvas, audio', v).forEach(x => x.replaceWith(h('div', { style: { flex: '1', background: '#fff' } })));
        $$('[id]', v).forEach(x => x.removeAttribute('id'));
      } else {
        /* no live window: the last frame is the app's own launch look, its glyph on the surface */
        v = h('section', { class: 'p-appview p23-ghost', 'data-app': id },
          h('header', { class: 'p-appbar' }, h('button', { class: 'ab-back', type: 'button', html: IC.arrow }), h('span', { class: 'ab-title' }, api.APPS[id].name)),
          h('div', { class: 'p-appbody' }, h('span', { class: 'p23-ghost-ic', html: api.GLYPH[id] || '' })));
      }
      v.classList.remove('opening', 'closing');
      v.classList.add('p23-thumb');
      v.removeAttribute('role'); v.setAttribute('aria-hidden', 'true'); v.inert = true;
      snap.replaceWith(h('div', { class: 'p23-snap' }, v));
    });
    const clear = $('.rc-clear', rec);
    if (clear) rec.append(clear);
    const old = $('.p23-ovact', screen); if (old) old.remove();
    const act = h('div', { class: 'p23-ovact' },
      h('button', { type: 'button', html: IC.shot, onclick: () => { screen.append(h('div', { class: 'p23-flash' })); setTimeout(() => { const f = $('.p23-flash', screen); if (f) f.remove(); }, 520); api.toast('Screenshot saved'); } }, h('span', {}, 'Screenshot')),
      h('button', { type: 'button', html: IC.select, onclick: () => api.toast('Touch and hold to select text and images') }, h('span', {}, 'Select')));
    screen.insertBefore(act, $('.p-status', screen));
  }

  /* app bars: back arrow, overflow, large title that collapses on scroll */
  function dressApp(api, detail) {
    const v = detail.el;
    if (!v || !v.closest('#phonestage.p2023')) return;
    const back = v.querySelector('.ab-back'), more = v.querySelector('.ab-more'), body = v.querySelector('.p-appbody');
    if (back) back.innerHTML = IC.arrow;
    if (more) {
      more.innerHTML = IC.dots;
      /* overflow menu drops over the button, Material style; no "Close app" entry */
      more.onclick = e => { const r = e.currentTarget.getBoundingClientRect(); api.Menu.open([{ label: 'Settings', act: () => api.Phone.open('settings') }, { label: 'Help & feedback', act: () => api.Phone.open('about') }], r.right - 176, r.top + 4, { cls: 'phone-menu' }); };
    }
    if (body) body.addEventListener('scroll', () => v.classList.toggle('p23-collapsed', body.scrollTop > 48), { passive: true });
    const app = detail.app, $ = (q, r = v) => r.querySelector(q), $$ = (q, r = v) => [...r.querySelectorAll(q)];
    /* Messages and Mail open on a rounded search bar and an extended FAB */
    if (app === 'messages' || app === 'mail') {
      v.classList.add('p23-searchbar');
      const t = $('.ab-title');
      if (t) { t.innerHTML = IC.search1 + `<span>${app === 'mail' ? 'Search in mail' : 'Search conversations'}</span>`; t.setAttribute('role', 'button'); t.onclick = () => { const f = $('.p-appbody input'); if (f) f.focus(); }; }
      const fab = $('.ap-fab');
      if (fab && !fab.querySelector('.p23-fabtxt')) fab.append(api.h('span', { class: 'p23-fabtxt' }, app === 'mail' ? 'Compose' : 'Start chat'));
    }
    /* Clock: the five destinations live in a bottom navigation bar */
    if (app === 'clock' && !$('.p23-bnav')) {
      const tabs = [['Alarm', '<circle cx="12" cy="13" r="7"/><path d="M12 9.5V13l2.4 1.6M4 5.5 7 3M20 5.5 17 3"/>'], ['Clock', '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>'], ['Timer', '<path d="M9.5 3h5M12 3v2.5"/><circle cx="12" cy="13.5" r="7.2"/><path d="M12 13.5V10"/>'], ['Stopwatch', '<circle cx="12" cy="13.5" r="7.2"/><path d="M12 13.5l2.6-2.6M10 3h4M18.4 6.4l1.4-1.4"/>'], ['Bedtime', '<path d="M19.5 14.2A8 8 0 1 1 9.8 4.5a6.5 6.5 0 0 0 9.7 9.7z"/>']];
      const nav = api.h('nav', { class: 'p23-bnav' }, tabs.map(([n, d]) => api.h('button', { type: 'button', class: n === 'Clock' ? 'on' : '', html: `<i>${S(`<g ${ST}>${d}</g>`)}</i>`, onclick: ev => { $$('.p23-bnav button').forEach(b => b.classList.toggle('on', b === ev.currentTarget)); } }, api.h('span', {}, n))));
      v.append(nav);
    }
    /* Files: a phone file manager, no desktop words */
    if (app === 'files' || app === 'computer' || app === 'trash') {
      const fix = () => {
        $$('.fx-path, .fx-empty, .explorer aside span:not(.fx-ic), .file span').forEach(el => {
          const t = el.textContent, n = t.replace(/^This PC$/, 'Internal storage').replace(/^Local Disk \(C:\)$/, 'Internal storage').replace(/^Recycle Bin$/, 'Trash').replace(/^Recycle Bin is empty$/, 'Trash is empty');
          if (n !== t) el.textContent = n;
        });
        const tt = $('.ab-title'); if (tt && /Recycle Bin|This PC|My Computer/.test(tt.textContent)) tt.textContent = tt.textContent.replace('Recycle Bin', 'Trash').replace(/This PC|My Computer/, 'Internal storage');
        const files = $('.files'), inTrash = /Trash/.test(($('.fx-path') || {}).textContent || '');
        if (files && inTrash && !$('.p23-banner', files)) files.prepend(api.h('p', { class: 'p23-banner' }, 'Items are deleted after 30 days'));
      };
      fix();
      new MutationObserver(fix).observe(v, { childList: true, subtree: true, characterData: true });
    }
  }

  /* swipe a notification sideways to dismiss it (same notification leaves the lock screen and the shade) */
  function swipeAway(n, screen) {
    let x0 = null, y0 = 0, dx = 0, drag = false, pid = 0;
    n.style.touchAction = 'pan-y';
    n.addEventListener('pointerdown', e => { x0 = e.clientX; y0 = e.clientY; dx = 0; drag = false; pid = e.pointerId; });
    n.addEventListener('pointermove', e => {
      if (x0 == null) return;
      dx = e.clientX - x0;
      if (!drag && Math.abs(dx) > 8 && Math.abs(dx) > Math.abs(e.clientY - y0)) { drag = true; try { n.setPointerCapture(pid); } catch (_) { /* pointer already gone */ } n.style.transition = 'none'; }
      if (drag) { n.style.transform = `translateX(${dx}px)`; n.style.opacity = Math.max(0, 1 - Math.abs(dx) / n.offsetWidth).toFixed(2); }
    });
    const up = () => {
      if (x0 == null) return;
      x0 = null;
      if (!drag) return;
      n._dragged = true; setTimeout(() => { n._dragged = false; }, 60);
      if (Math.abs(dx) > n.offsetWidth * .35) {
        const title = (n.querySelector('b') || {}).textContent;
        n.style.transition = 'transform .22s cubic-bezier(.3,0,.8,.15), opacity .22s';
        n.style.transform = `translateX(${Math.sign(dx) * n.offsetWidth * 1.1}px)`; n.style.opacity = 0;
        setTimeout(() => {
          screen.querySelectorAll('.p-notif').forEach(o => { if ((o.querySelector('b') || {}).textContent === title) o.remove(); });
          screen.querySelectorAll('.p-shade .p-notifs').forEach(box => { const c = box.querySelector('.pn-clear'); if (c && !box.querySelector('.p-notif')) c.textContent = 'No notifications'; });
        }, 230);
      } else {
        n.style.transition = 'transform .35s cubic-bezier(.05,.7,.1,1), opacity .35s';
        n.style.transform = ''; n.style.opacity = '';
      }
    };
    n.addEventListener('pointerup', up); n.addEventListener('pointercancel', up);
    n.addEventListener('click', e => { if (n._dragged) { e.stopImmediatePropagation(); e.preventDefault(); } }, true);
  }

  /* back gesture: swipe in from either side edge; an arrow bubble follows the finger */
  function edgeBack(api, stage, screen) {
    screen.addEventListener('pointerdown', e => {
      if (stage.classList.contains('on-lock') || e.button > 0) return;
      const r = screen.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
      const side = x < 16 ? 1 : x > r.width - 16 ? -1 : 0;
      if (!side || y < 48) return;
      const ind = api.h('div', { class: 'p23-back' + (side < 0 ? ' right' : ''), html: IC.arrow, style: { top: y - 22 + 'px' } });
      screen.append(ind);
      const x0 = e.clientX;
      let dx = 0;
      const app = screen.querySelector('.p-appview:not(.closing):not(.p23-thumb)');
      const mv = ev => {
        dx = Math.max(0, (ev.clientX - x0) * side); const d = Math.min(dx, 90);
        ind.style.setProperty('--d', d + 'px'); ind.classList.toggle('armed', dx > 60);
        /* predictive back: the app shrinks a little and leans away from the edge */
        if (app && dx > 4) { app.style.animation = 'none'; app.style.transition = 'none'; app.style.borderRadius = '28px'; app.style.overflow = 'hidden';
          app.style.transformOrigin = side > 0 ? '100% 50%' : '0 50%'; app.style.transform = `translateX(${side * d * .08}px) scale(${(1 - d / 1400).toFixed(3)})`; }
      };
      const up = () => {
        removeEventListener('pointermove', mv, true); removeEventListener('pointerup', up, true); removeEventListener('pointercancel', up, true);
        ind.classList.add('out'); setTimeout(() => ind.remove(), 220);
        if (app) {
          app.style.transition = dx > 60 ? 'none' : 'transform .3s var(--emph-decel)';
          if (dx <= 60) { app.style.transform = ''; setTimeout(() => { app.style.cssText = app.style.cssText.replace(/(animation|transition|border-radius|overflow|transform-origin)[^;]*;/g, ''); }, 320); }
          else { app.style.animation = ''; app.style.transition = ''; }
        }
        if (dx > 60) api.Phone.back();
      };
      addEventListener('pointermove', mv, true); addEventListener('pointerup', up, true); addEventListener('pointercancel', up, true);
    });
  }

  /* ---- gesture handle: swipe up and let go = home, swipe up and hold = overview; the app shrinks with the finger ---- */
  function gestureNav(api, stage, screen) {
    const { $, Phone } = api;
    screen.addEventListener('pointerdown', e => {
      if (e.button > 0 || !e.target.closest('.p-nav')) return;
      e.stopImmediatePropagation();
      if (stage.classList.contains('on-lock')) { lockDrag(api, stage, screen, e); return; }
      const y0 = e.clientY, t0 = performance.now();
      const app = $('.p-appview:not(.closing):not(.p23-thumb)', screen), home = $('.p-home', screen);
      let dy = 0, lastMove = t0, lastY = y0, vel = 0, held = false, moved = false;
      const holdT = setTimeout(() => { if (!moved) { held = true; Phone.toggleRecents(); } }, 420);
      const mv = ev => {
        const now = performance.now();
        dy = Math.max(0, y0 - ev.clientY);
        if (Math.abs(ev.clientY - lastY) > 1) { vel = (lastY - ev.clientY) / Math.max(1, now - lastMove); lastMove = now; lastY = ev.clientY; }
        if (dy > 8) moved = true;
        if (app && moved) {
          const k = Math.min(.45, dy / 800);
          app.style.animation = 'none'; app.style.transition = 'none';
          app.style.transform = `translateY(${-dy * .4}px) scale(${1 - k})`;
          app.style.borderRadius = '28px'; app.style.overflow = 'hidden';
          home.style.transition = 'none'; home.style.opacity = Math.min(1, dy / 220).toFixed(2); home.style.transform = `scale(${(1.06 - Math.min(.06, dy / 3600)).toFixed(3)})`;
        }
      };
      const up = ev => {
        removeEventListener('pointermove', mv, true); removeEventListener('pointerup', up, true); removeEventListener('pointercancel', up, true);
        clearTimeout(holdT);
        const rest = performance.now() - lastMove;
        const clear = () => { if (app) { app.style.transition = ''; app.style.borderRadius = ''; app.style.overflow = ''; } home.style.transition = ''; home.style.opacity = ''; home.style.transform = ''; };
        if (held) { if (app) { app.style.transform = ''; app.style.animation = ''; } clear(); return; }
        if (!moved) { Phone.home(); clear(); return; }
        if (stage.classList.contains('on-home') && !app) { if (dy > 40) Phone.toggleDrawer(true); return; }
        if (app && rest > 180 && dy > 60) { app.style.transform = ''; app.style.animation = ''; clear(); Phone.toggleRecents(); return; }
        if (vel > .5 || dy > 120 || !app) { clear(); Phone.home(); return; }
        app.style.transition = 'transform .35s var(--emph-decel), border-radius .35s'; app.style.transform = '';
        home.style.transition = 'opacity .25s linear, transform .35s var(--emph-decel)'; home.style.opacity = ''; home.style.transform = '';
        setTimeout(() => { app.style.transition = ''; app.style.animation = ''; app.style.borderRadius = ''; app.style.overflow = ''; home.style.transition = ''; }, 360);
      };
      addEventListener('pointermove', mv, true); addEventListener('pointerup', up, true); addEventListener('pointercancel', up, true);
    }, true);
  }

  /* ---- lock screen: content lifts a little and fades while home grows into place underneath ---- */
  function lockDrag(api, stage, screen, e) {
    const { $, Phone } = api;
    const lock = $('.p-lock', screen), home = $('.p-home', screen);
    const y0 = e.clientY;
    let dy = 0, vel = 0, lastY = y0, lastT = performance.now();
    lock.classList.add('p23-hint'); clearTimeout(lock._hintT); lock._hintT = setTimeout(() => lock.classList.remove('p23-hint'), 1800);
    const mv = ev => {
      const now = performance.now();
      dy = Math.min(0, ev.clientY - y0);
      vel = (lastY - ev.clientY) / Math.max(1, now - lastT); lastY = ev.clientY; lastT = now;
      if (dy > -4) return;
      lock.style.transition = 'none'; home.style.transition = 'none'; home.classList.add('p23-peek');
      lock.style.transform = `translateY(${dy * .25}px)`; lock.style.opacity = Math.max(0, 1 + dy / 300).toFixed(2);
      home.style.visibility = 'visible'; home.style.opacity = Math.min(1, -dy / 300).toFixed(2); home.style.transform = `scale(${Math.max(1, 1.1 + dy / 3000).toFixed(3)})`;
    };
    const up = () => {
      removeEventListener('pointermove', mv, true); removeEventListener('pointerup', up, true); removeEventListener('pointercancel', up, true);
      const go = dy < -60 || (vel > .6 && dy < -20);
      home.classList.remove('p23-peek');
      lock.style.transition = ''; home.style.transition = '';
      if (go) { lock.style.transform = ''; lock.style.opacity = ''; Phone.unlock(); home.style.visibility = ''; home.style.opacity = ''; home.style.transform = ''; }
      else {
        lock.style.transition = 'transform .35s var(--emph-decel), opacity .25s linear'; lock.style.transform = ''; lock.style.opacity = '';
        home.style.transition = 'opacity .2s linear'; home.style.opacity = '0';
        setTimeout(() => { lock.style.transition = ''; home.style.transition = ''; home.style.visibility = ''; home.style.opacity = ''; home.style.transform = ''; }, 360);
      }
    };
    addEventListener('pointermove', mv, true); addEventListener('pointerup', up, true); addEventListener('pointercancel', up, true);
  }

  /* ---- status bar: a tap does nothing, a pull drags the shade down with the finger ---- */
  function shadePull(api, stage, screen) {
    const { $, Phone } = api;
    screen.addEventListener('pointerdown', e => {
      if (e.button > 0) return;
      const r = screen.getBoundingClientRect(), y = e.clientY - r.top;
      if (y >= 44 || e.target.closest('.p-shade, .p-recents, .p-appbar button, .p-drawer')) return;
      const shade = $('.p-shade', screen);
      if (!shade || shade.classList.contains('open')) return;
      e.stopImmediatePropagation();
      const y0 = e.clientY;
      let dy = 0;
      const mv = ev => {
        dy = Math.max(0, ev.clientY - y0);
        if (dy < 6) return;
        shade.style.transition = 'none'; shade.style.visibility = 'visible';
        shade.style.transform = `translateY(calc(-100% + ${dy * 1.4}px))`;
      };
      const up = () => {
        removeEventListener('pointermove', mv, true); removeEventListener('pointerup', up, true); removeEventListener('pointercancel', up, true);
        shade.style.transition = ''; shade.style.transform = ''; shade.style.visibility = '';
        if (dy > 60) Phone.toggleShade(true);
      };
      addEventListener('pointermove', mv, true); addEventListener('pointerup', up, true); addEventListener('pointercancel', up, true);
    }, true);
  }

  /* ---- touch and hold on home: the launcher's popup card ---- */
  function longPress(api, stage, screen) {
    const { $, Phone, Menu } = api;
    const home = $('.p-home', screen);
    let t = null, x0 = 0, y0 = 0, fired = false;
    home.addEventListener('pointerdown', e => {
      if (e.button > 0 || !stage.classList.contains('on-home')) return;
      fired = false; x0 = e.clientX; y0 = e.clientY;
      const ic = e.target.closest('.p-app-ic'), bad = e.target.closest('.p-search, .p-glance, input');
      if (bad) return;
      clearTimeout(t);
      t = setTimeout(() => {
        fired = true;
        if (navigator.vibrate) try { navigator.vibrate(12); } catch (_) { /* no haptics */ }
        if (ic) {
          const id = ic.dataset.app, r = ic.getBoundingClientRect();
          ic.classList.add('p23-lift');
          const m = Menu.open([{ label: 'App info', icon: IC.info, act: () => Phone.open('settings') }, { label: 'Widgets', icon: IC.widgets, act: () => api.toast('No widgets for this app') }, { label: 'Pause app', icon: IC.pause, act: () => api.toast(`${api.APPS[id].name} paused`) }],
            r.left - 12, r.bottom + 6, { cls: 'phone-menu p23-pop' });
          const drop = () => ic.classList.remove('p23-lift');
          new MutationObserver((_, o) => { if (!m.isConnected) { drop(); o.disconnect(); } }).observe(document.body, { childList: true });
        } else {
          Menu.open([{ label: 'Wallpaper & style', icon: IC.brush, act: () => Phone.open('settings') }, { label: 'Widgets', icon: IC.widgets, act: () => api.toast('Touch and hold a widget to place it') }, { label: 'Home settings', icon: IC.gear, act: () => Phone.open('settings') }],
            Math.min(e.clientX, innerWidth - 230), e.clientY + 8, { cls: 'phone-menu p23-pop' });
        }
      }, 450);
    });
    const cancel = () => clearTimeout(t);
    home.addEventListener('pointermove', e => { if (Math.hypot(e.clientX - x0, e.clientY - y0) > 10) cancel(); });
    home.addEventListener('pointerup', cancel); home.addEventListener('pointercancel', cancel); home.addEventListener('pointerleave', cancel);
    home.addEventListener('click', e => { if (fired) { fired = false; e.stopImmediatePropagation(); e.preventDefault(); } }, true);
    home.addEventListener('contextmenu', e => e.preventDefault());
  }

  function phone(api) {
    const { $, $$, h, GLYPH, APPS, Phone } = api;
    const stage = stageOn(), screen = stage && $('.screen', stage);
    if (!screen) return;

    /* status bar */
    const st = $('.p-status', screen);
    $('.p-sig', st).innerHTML = IC.sig;
    $('.p-wifi', st).innerHTML = IC.wifi;
    $('.p-ic', st).prepend(h('span', { class: 'p23-dnd-ic', html: IC.dnd }));
    const car = $('.p-carrier span', st); if (car) car.textContent = 'ErrorOS';

    /* notifications: monochrome glyph in the app's colour circle */
    $$('.p-notif', screen).forEach(n => {
      const id = appIdByName(api, ($('.pn-app', n) || {}).textContent);
      if (!id) return;
      $('.pn-ic', n).innerHTML = GLYPH[id] || '';
      n.style.setProperty('--nc', APPS[id].c);
    });

    /* lock screen: date and weather on top, torch and camera in the corners */
    const lock = $('.p-lock', screen);
    lock.insertBefore(h('div', { class: 'p23-lglance' }, h('span', { class: 'p23-ld' }, shortDate()), h('span', { class: 'p23-wx', html: IC.wx }, '21°C')), $('.p-lock-time', lock));
    const oldLeft = $('.la-left', lock);
    if (oldLeft) {
      const torchBtn = h('button', { class: 'p-lock-act la-left', type: 'button', 'data-k': 'torch', 'aria-label': 'Flashlight', html: IC.torch,
        onclick: e => { e.stopPropagation(); const t = $('.qtile[data-k="torch"]', screen); if (t) t.click(); } });
      oldLeft.replaceWith(torchBtn);
    }
    const right = $('.la-right', lock); if (right) right.innerHTML = IC.cam;
    const hint = $('.p-lock-hint', lock);
    if (hint) { hint.innerHTML = IC.finger + '<span>Swipe up to open</span>'; hint.setAttribute('aria-label', 'Unlock'); }
    /* our own unlock drag replaces the shared one: it starts anywhere except the corner shortcuts, including the fingerprint and handle area */
    lock.addEventListener('pointerdown', e => {
      if (e.button > 0 || e.target.closest('.p-lock-act')) return;
      if (!e.target.closest('.p-notif')) e.stopImmediatePropagation();
      if (e.target.closest('.p-lock-hint')) e.preventDefault();
      lockDrag(api, stage, screen, e);
    }, true);

    /* home: at-a-glance weather, search pill with the ErrorOS mark, mic and image search */
    const home = $('.p-home', screen);
    const wx = $('.g-wx', home); if (wx) wx.innerHTML = `<span class="p23-wx">${IC.wx}</span><span>21°C</span>`;
    const search = $('.p-search', home);
    if (search) {
      search.setAttribute('aria-label', 'Search');
      $('.ps-g', search).innerHTML = IC.search;
      const mic = $('.ps-mic', search);
      mic.innerHTML = IC.mic;
      mic.onclick = e => { e.stopPropagation(); api.toast('Listening…'); };
      search.append(h('span', { class: 'ps-cam', html: IC.imgSearch, onclick: e => { e.stopPropagation(); Phone.open('camera'); } }));
    }

    /* app drawer: search field, a row of suggestions, then A to Z */
    const drawer = $('.p-drawer', screen);
    if (drawer) {
      const q = $('.dr-search', drawer);
      q.placeholder = 'Search your phone and more';
      q.setAttribute('aria-label', 'Search your phone and more');
      const sugg = h('div', { class: 'p23-sugg', 'aria-label': 'Suggested apps' });
      ['messages', 'photos', 'settings', 'calc', 'browser'].forEach(id => {
        const src = $(`.dr-grid .p-app-ic[data-app="${id}"]`, drawer);
        if (!src) return;
        const c = src.cloneNode(true); c.onclick = () => Phone.open(id);
        sugg.append(c);
      });
      q.after(sugg);
    }

    /* shade: header with status icons, tiles with names and states, footer, notification buttons */
    const shade = $('.p-shade', screen);
    if (shade) {
      const head = $('.qs-head', shade), tiles = $('.qs-tiles', shade), bright = $('.qs-bright', shade), notifs = $('.p-notifs', shade), handle = $('.shade-handle', shade);
      const ic = $('.p-ic', st).cloneNode(true); ic.classList.add('p23-qsic');
      const gear = $('.qs-gear', head);
      head.append(ic);
      $$('.qtile', tiles).forEach(t => {
        const d = TILE[t.dataset.k]; if (!d) return;
        $('.t-label', t).textContent = d[0];
        $('.t-ic', t).innerHTML = d[1];
        t.setAttribute('aria-label', d[0]);
        tileState(t);
        t.addEventListener('click', () => { tileState(t); if (t.dataset.k === 'moon') stage.classList.toggle('p23-dnd', t.classList.contains('on')); });
      });
      $('.t-ic', bright).innerHTML = IC.sun;
      const range = $('input', bright);
      const setP = () => bright.style.setProperty('--p', ((range.value - range.min) / (range.max - range.min)).toFixed(3));
      range.addEventListener('input', setP); setP();
      gear.innerHTML = IC.gear;
      const foot = h('div', { class: 'p23-qsfoot' },
        h('button', { class: 'p23-edit', type: 'button', 'aria-label': 'Edit tiles', html: IC.edit, onclick: () => api.toast('Hold and drag to rearrange tiles') }),
        h('span', { class: 'p23-dots', 'aria-hidden': 'true' }, h('i', { class: 'on' }), h('i')),
        h('button', { class: 'p23-pw', type: 'button', 'aria-label': 'Power menu', html: IC.power,
          onclick: e => { const r = e.currentTarget.getBoundingClientRect(); api.Menu.open([{ label: 'Power off', act: () => Phone.relock() }, { label: 'Restart', act: () => api.start(ID) }], r.right - 176, r.bottom + 6, { cls: 'phone-menu' }); } }),
        gear);
      bright.after(foot, handle);
      handle.setAttribute('role', 'button'); handle.setAttribute('aria-label', 'Expand quick settings'); handle.tabIndex = 0;
      const setX = on => shade.classList.toggle('p23-qsx', on);
      handle.addEventListener('click', () => setX(!shade.classList.contains('p23-qsx')));
      handle.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); handle.click(); } });
      let y0 = null;
      shade.addEventListener('pointerdown', e => { y0 = e.target.closest('input') ? null : e.clientY; });
      shade.addEventListener('pointerup', e => { if (y0 != null && e.clientY - y0 > 50 && shade.scrollTop <= 0) setX(true); y0 = null; });
      new MutationObserver(() => {
        if (!shade.classList.contains('open')) setTimeout(() => { if (!shade.classList.contains('open')) { shade.classList.remove('p23-qsx'); shade.scrollTop = 0; } }, 360);
      }).observe(shade, { attributes: true, attributeFilter: ['class'] });
      const clear = $('.pn-clear', notifs);
      if (clear) notifs.append(h('div', { class: 'p23-nfoot' }, h('button', { class: 'p23-manage', type: 'button', onclick: () => Phone.open('settings') }, 'Manage'), clear));
    }

    /* swipe notifications away, swipe down on home for the shade, edge swipes go back */
    $$('.p-notif', screen).forEach(n => swipeAway(n, screen));
    let hy = null;
    home.addEventListener('pointerdown', e => { hy = e.target.closest('input') ? null : e.clientY; });
    home.addEventListener('pointerup', e => { if (hy != null && e.clientY - hy > 60 && stage.classList.contains('on-home')) Phone.toggleShade(true); hy = null; });
    edgeBack(api, stage, screen);
    gestureNav(api, stage, screen);
    shadePull(api, stage, screen);
    longPress(api, stage, screen);

    /* overview */
    new MutationObserver(muts => muts.forEach(m => {
      m.addedNodes.forEach(n => { if (n.classList && n.classList.contains('p-recents')) dressRecents(api, screen, n); });
      m.removedNodes.forEach(n => { if (n.classList && n.classList.contains('p-recents')) { const a = $('.p23-ovact', screen); if (a) a.remove(); } });
    })).observe(screen, { childList: true });

    /* one-time page-level wiring, safe across era switches */
    if (!window.__era_p2023) {
      window.__era_p2023 = true;
      addEventListener('pointerdown', ripple, true);
      document.addEventListener('deskera:phone-app', e => { if (stageOn()) dressApp(window.ErrorOS || api, e.detail); });
      setInterval(() => { if (stageOn()) document.querySelectorAll('#phonestage.p2023 .p23-ld').forEach(el => { el.textContent = shortDate(); }); }, 20000);
      /* The second pull: "control centre" on this phone is the fully expanded quick settings */
      const P = api.Phone, orig = P.toggleCC;
      P.toggleCC = function (show) {
        const sh = document.querySelector('#phonestage.p2023 .p-shade');
        if (!sh) return orig.apply(this, arguments);
        const on = show ?? !(sh.classList.contains('open') && sh.classList.contains('p23-qsx'));
        if (on) { P.toggleShade(true); sh.classList.add('p23-qsx'); } else P.toggleShade(false);
      };
    }
  }

  (window.DeskEraHooks = window.DeskEraHooks || {})[ID] = { phone };
})();
