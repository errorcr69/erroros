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
    '.p-appview .switch', '.p23-ovact button', '.rc-clear', '.p-lock-act', '.p-search', '.p-glance', '.p23-setrow', '.p23-setsearch', '.p23-tabs button', '.p23-sh .ab-back'].map(s => '#phonestage.p2023 ' + s).join(', ') + ', body.phone-p2023 .menu-item';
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
    /* Settings: a search bar and the Wallpaper & style entry above the rest */
    if (app === 'settings' && !$('.p23-setstyle')) {
      const set = $('.settings');
      if (set) set.prepend(api.h('div', { class: 'p23-setstyle' },
        api.h('button', { type: 'button', class: 'p23-setsearch', onclick: () => api.toast('Search Settings') }, api.h('span', { html: IC.search1 }), api.h('span', {}, 'Search Settings')),
        api.h('button', { type: 'button', class: 'p23-setrow', onclick: e => openStyle(api, e.currentTarget) }, api.h('span', { class: 'p23-setic', html: IC.brush }), api.h('span', {}, api.h('b', {}, 'Wallpaper & style'), api.h('small', {}, 'Colours, themed icons, dark theme')))));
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
          /* the cards below slide up into the gap instead of jumping */
          const sibs = [...screen.querySelectorAll('.p-notif')].filter(o => (o.querySelector('b') || {}).textContent !== title), y = sibs.map(o => o.getBoundingClientRect().top);
          screen.querySelectorAll('.p-notif').forEach(o => { if ((o.querySelector('b') || {}).textContent === title) o.remove(); });
          sibs.forEach((o, i) => { const d = y[i] - o.getBoundingClientRect().top; if (!d) return; o.style.transition = 'none'; o.style.transform = `translateY(${d}px)`; void o.offsetWidth; o.style.transition = 'transform .35s cubic-bezier(.05,.7,.1,1)'; o.style.transform = ''; });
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
        ind.style.setProperty('--d', d + 'px'); if ((dx > 60) !== ind.classList.contains('armed')) { ind.classList.toggle('armed', dx > 60); if (dx > 60) fx(null, 'select'); }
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
        fx(null, 'medium');
        if (ic) {
          const id = ic.dataset.app, r = ic.getBoundingClientRect();
          ic.classList.add('p23-lift');
          const m = Menu.open([{ label: 'App info', icon: IC.info, act: () => Phone.open('settings') }, { label: 'Widgets', icon: IC.widgets, act: () => api.toast('No widgets for this app') }, { label: 'Pause app', icon: IC.pause, act: () => api.toast(`${api.APPS[id].name} paused`) }],
            r.left - 12, r.bottom + 6, { cls: 'phone-menu p23-pop' });
          const drop = () => ic.classList.remove('p23-lift');
          new MutationObserver((_, o) => { if (!m.isConnected) { drop(); o.disconnect(); } }).observe(document.body, { childList: true });
        } else {
          Menu.open([{ label: 'Wallpaper & style', icon: IC.brush, act: () => openStyle(api) }, { label: 'Widgets', icon: IC.widgets, act: () => api.toast('Touch and hold a widget to place it') }, { label: 'Home settings', icon: IC.gear, act: () => Phone.open('settings') }],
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

  /* =====================================================================
     MATERIAL YOU: colour from the wallpaper. Every system colour is a token (--md-*); a scheme is
     built from one seed colour as five tonal palettes, in OKLab so tones stay even across hues.
     ===================================================================== */
  const YOU = (() => {
    const lin = c => (c /= 255) <= .04045 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4;
    const gam = c => 255 * (c <= .0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - .055);
    function toLch(r, g, b) {
      r = lin(r); g = lin(g); b = lin(b);
      const l = Math.cbrt(.4122214708 * r + .5363325363 * g + .0514459929 * b), m = Math.cbrt(.2119034982 * r + .6806995451 * g + .1073969566 * b), s = Math.cbrt(.0883024619 * r + .2817188376 * g + .6299787005 * b);
      const L = .2104542553 * l + .793617785 * m - .0040720468 * s, A = 1.9779984951 * l - 2.428592205 * m + .4505937099 * s, B = .0259040371 * l + .7827717662 * m - .808675766 * s;
      return [L, Math.hypot(A, B), (Math.atan2(B, A) * 180 / Math.PI + 360) % 360];
    }
    function rgbOf(L, C, H) {
      const a = C * Math.cos(H * Math.PI / 180), b = C * Math.sin(H * Math.PI / 180);
      const l = (L + .3963377774 * a + .2158037573 * b) ** 3, m = (L - .1055613458 * a - .0638541728 * b) ** 3, s = (L - .0894841775 * a - 1.291485548 * b) ** 3;
      return [4.0767416621 * l - 3.3077115913 * m + .2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - .3413193965 * s, -.0041960863 * l - .7034186147 * m + 1.707614701 * s];
    }
    /* tone 0-100 (perceptual lightness, as in the real tonal palettes) -> hex, chroma pulled in until it fits sRGB */
    function tone(T, C, H) {
      const Y = T > 8 ? ((T + 16) / 116) ** 3 : T / 903.3, L = Math.cbrt(Y);
      let lo = 0, hi = C, rgb = rgbOf(L, C, H);
      const ok = v => v.every(x => x >= -1e-4 && x <= 1.0001);
      if (!ok(rgb)) { for (let i = 0; i < 14; i++) { const mid = (lo + hi) / 2; if (ok(rgbOf(L, mid, H))) lo = mid; else hi = mid; } rgb = rgbOf(L, lo, H); }
      return '#' + rgb.map(x => Math.round(Math.max(0, Math.min(255, gam(Math.max(0, x))))).toString(16).padStart(2, '0')).join('');
    }
    const hexLch = hex => { const n = parseInt(hex.slice(1), 16); return toLch(n >> 16, n >> 8 & 255, n & 255); };
    const rgba = (hex, a) => { const n = parseInt(hex.slice(1), 16); return `rgba(${n >> 16}, ${n >> 8 & 255}, ${n & 255}, ${a})`; };
    /* the "tonal spot" recipe: primary keeps the seed hue, secondary is muted, tertiary turns 60 degrees */
    function scheme(H, dark) {
      const P = t => tone(t, .13, H), S = t => tone(t, .042, H), Tt = t => tone(t, .075, (H + 60) % 360), N = t => tone(t, .011, H), NV = t => tone(t, .02, H);
      const k = dark
        ? { primary: P(80), 'on-primary': P(20), 'primary-container': P(30), 'on-primary-container': P(90), 'secondary-container': S(30), 'on-secondary-container': S(90),
          'tertiary-container': Tt(30), 'on-tertiary-container': Tt(90), surface: N(6), scl: N(10), sc: N(12), sch: N(17), schh: N(22), 'on-surface': N(90), 'on-surface-v': NV(80),
          outline: NV(60), 'outline-v': NV(30), 'qs-on': P(80), 'on-qs-on': P(20), 'themed-bg': P(25), 'themed-fg': P(85), clock: P(85) }
        : { primary: P(40), 'on-primary': '#ffffff', 'primary-container': P(90), 'on-primary-container': P(10), 'secondary-container': S(90), 'on-secondary-container': S(10),
          'tertiary-container': Tt(90), 'on-tertiary-container': Tt(10), surface: N(98), scl: N(96), sc: N(94), sch: N(92), schh: N(90), 'on-surface': N(10), 'on-surface-v': NV(30),
          outline: NV(50), 'outline-v': NV(80), 'qs-on': P(80), 'on-qs-on': P(10), 'themed-bg': P(90), 'themed-fg': P(30), clock: P(48) };
      const css = Object.keys(k).map(n => `--md-${n}: ${k[n]};`);
      css.push(`--p23-state: ${rgba(k['on-surface'], .08)};`, `--p23-glass: ${rgba(dark ? N(12) : N(99), .9)};`, `--p23-pill: ${rgba(dark ? N(17) : tone(92, .03, H), .94)};`,
        `--p23-act: ${rgba(dark ? N(17) : N(94), .9)};`, `--p23-bg: ${dark ? N(6) : tone(95, .03, H)};`, `--p-accent: ${k.primary};`);
      return { k, css: css.join(' '), swatch: [tone(dark ? 80 : 72, .13, H), tone(dark ? 80 : 72, .045, H), tone(dark ? 80 : 72, .075, (H + 60) % 360)] };
    }
    /* swatches like the real picker: primary on top, secondary and tertiary below */
    const swatchBg = H => { const s = scheme(H, false).swatch; return `conic-gradient(from 90deg, ${s[2]} 0 90deg, ${s[1]} 90deg 180deg, ${s[0]} 180deg 360deg)`; };

    /* the wallpaper's own colours: sample it small, bin by hue, rank by population x colourfulness */
    function seedsOf(src, fallback) {
      return new Promise(res => {
        const img = new Image();
        img.onload = () => {
          try {
            const W = 36, Hh = 72, c = document.createElement('canvas'); c.width = W; c.height = Hh;
            const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(img, 0, 0, W, Hh);
            const d = x.getImageData(0, 0, W, Hh).data, bins = Array.from({ length: 24 }, () => ({ w: 0, sx: 0, sy: 0 }));
            let lum = 0;
            for (let i = 0; i < d.length; i += 4) {
              const [L, C, H] = toLch(d[i], d[i + 1], d[i + 2]);
              lum += L;
              if (C < .035) continue;
              const b = bins[Math.floor(H / 15) % 24], w = Math.min(C, .16);
              b.w += w; b.sx += Math.cos(H * Math.PI / 180) * w; b.sy += Math.sin(H * Math.PI / 180) * w;
            }
            const ranked = bins.filter(b => b.w > 0).map(b => ({ w: b.w, h: (Math.atan2(b.sy, b.sx) * 180 / Math.PI + 360) % 360 })).sort((a, b) => b.w - a.w);
            const out = [];
            ranked.forEach(b => { if (out.length < 4 && out.every(h => Math.min(Math.abs(h - b.h), 360 - Math.abs(h - b.h)) > 38)) out.push(Math.round(b.h)); });
            out.dark = lum / (W * Hh) < .55;
            if (!out.length) return res(fallback);
            /* a one-colour wallpaper still offers four choices: its hue and close neighbours */
            for (let k = 0; out.length < 4; k++) out.push(Math.round(out[0] + [30, -30, 60, -60][k] + 360) % 360);
            res(out);
          } catch (_) { res(fallback); }
        };
        img.onerror = () => res(fallback);
        img.src = src;
      });
    }
    return { scheme, swatchBg, seedsOf, tone, hexLch };
  })();

  /* original wallpapers, drawn here as small SVGs (412 x 916, the screen's shape) */
  const wsvg = body => 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 412 916" preserveAspectRatio="xMidYMid slice">${body}</svg>`);
  const lgr = (id, a, b, x2 = 0, y2 = 1) => `<linearGradient id="${id}" x2="${x2}" y2="${y2}"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;
  const WALLS = [
    { id: 'bloom', name: 'Bloom', src: new URL('eras/p2023-wall.webp', document.baseURI).href, seeds: [292, 30, 250, 340] },
    { id: 'dune', name: 'Dune', seeds: [45, 25, 70, 10], src: wsvg(`<defs>${lgr('a', '#fff1dc', '#ffc89e')}</defs><rect width="412" height="916" fill="url(#a)"/><circle cx="300" cy="250" r="86" fill="#fff8ec"/>
      <path d="M0 520c90-60 170-40 250 0s130 30 162 10v386H0z" fill="#f6ab78"/><path d="M0 620c80-30 160 10 240 40s120 0 172-30v286H0z" fill="#ec8a5a"/>
      <path d="M0 730c110-50 190 0 270 30s100 0 142-20v176H0z" fill="#cf6a45"/><path d="M0 830c120-40 230 10 412-10v96H0z" fill="#a84e36"/>`) },
    { id: 'lagoon', name: 'Lagoon', seeds: [190, 170, 215, 150], src: wsvg(`<defs>${lgr('a', '#dff8f4', '#93dcd6')}</defs><rect width="412" height="916" fill="url(#a)"/>
      <circle cx="40" cy="300" r="190" fill="#62c3c1" opacity=".55"/><circle cx="380" cy="560" r="230" fill="#2a9ea3" opacity=".55"/><circle cx="120" cy="820" r="170" fill="#167b86" opacity=".7"/>
      <circle cx="300" cy="170" r="60" fill="#f3fffd" opacity=".85"/><circle cx="250" cy="760" r="40" fill="#e9fffb" opacity=".6"/>`) },
    { id: 'fern', name: 'Fern', seeds: [135, 110, 160, 90], src: wsvg(`<defs>${lgr('a', '#eef6e2', '#cfe6bd')}</defs><rect width="412" height="916" fill="url(#a)"/>
      <g transform="translate(206 610)"><ellipse rx="60" ry="190" fill="#8cc06c" transform="rotate(-38) translate(0 -150)"/><ellipse rx="60" ry="200" fill="#5f9e4c" transform="rotate(22) translate(0 -160)"/>
      <ellipse rx="54" ry="170" fill="#3f7d3e" transform="rotate(-8) translate(0 -120)"/><ellipse rx="70" ry="200" fill="#a9d48a" opacity=".8" transform="rotate(70) translate(0 -140)"/><ellipse rx="70" ry="200" fill="#2f6a3a" opacity=".9" transform="rotate(-80) translate(0 -150)"/></g>`) },
    { id: 'dusk', name: 'Dusk', dark: true, seeds: [265, 300, 230, 40], src: wsvg(`<defs>${lgr('a', '#2a3170', '#0e1233')}</defs><rect width="412" height="916" fill="url(#a)"/>
      <circle cx="290" cy="230" r="70" fill="#ffe2a3"/><circle cx="318" cy="210" r="62" fill="#26306c"/>
      <g fill="#fff" opacity=".8"><circle cx="60" cy="120" r="2"/><circle cx="150" cy="200" r="1.5"/><circle cx="90" cy="330" r="1.8"/><circle cx="220" cy="90" r="1.4"/><circle cx="360" cy="400" r="1.6"/><circle cx="40" cy="460" r="1.3"/></g>
      <path d="M0 640c100-70 200-60 300-10s80 20 112 10v276H0z" fill="#3b4796"/><path d="M0 740c110-40 230-20 412-60v236H0z" fill="#2a3478"/><path d="M0 830c140-30 260 0 412-20v106H0z" fill="#1a215a"/>`) },
    { id: 'coral', name: 'Coral', seeds: [355, 20, 330, 45], src: wsvg(`<defs>${lgr('a', '#ffeef0', '#ffd3db')}</defs><rect width="412" height="916" fill="url(#a)"/>
      <path d="M-40 420c80-120 240-60 260 40s-80 200-200 180-120-140-60-220z" fill="#ff98aa"/><path d="M200 560c90-90 260-30 250 90s-140 190-230 140-110-150-20-230z" fill="#e8577a"/>
      <circle cx="320" cy="250" r="90" fill="#ffc0a8"/><circle cx="90" cy="820" r="120" fill="#c93f63" opacity=".85"/>`) },
    { id: 'sky', name: 'Sky', seeds: [255, 230, 280, 200], src: wsvg(`<defs>${lgr('a', '#e6efff', '#b6cdfb')}</defs><rect width="412" height="916" fill="url(#a)"/>
      <g fill="#fff"><rect x="40" y="200" width="200" height="56" rx="28"/><rect x="90" y="170" width="110" height="60" rx="30"/><rect x="230" y="330" width="150" height="44" rx="22"/></g>
      <path d="M0 600c120-90 250-70 412-10v326H0z" fill="#8eaef0"/><path d="M0 700c140-50 260-10 412-50v266H0z" fill="#5b7fd6"/><path d="M0 810c150-40 280 0 412-20v126H0z" fill="#3c5bb4"/>`) },
  ];
  /* the shared ErrorOS gallery (walls.js) joins the list */
  if (window.ErrorOSWalls) ErrorOSWalls.list('phone').forEach(w => { if (!WALLS.some(x => x.id === w.id) && w.id !== 'p2023-wall') WALLS.push({ id: w.id, name: w.name, src: new URL(w.phone || w.src, document.baseURI).href, thumb: w.phoneThumb || w.thumb, seeds: [260, 200, 320, 30] }); });
  const BASIC = [255, 195, 145, 95, 55, 25, 350, 300];
  const styleState = api => Object.assign({ wall: 'bloom', src: 'wall', idx: 0, basic: 0, themed: false, dark: false }, api.store.get('p23style', {}));
  const wallSeeds = {};
  const wallOf = id => WALLS.find(w => w.id === id) || WALLS[0];
  async function seedsFor(w) { if (!wallSeeds[w.id]) wallSeeds[w.id] = await YOU.seedsOf(w.src, w.seeds); return wallSeeds[w.id]; }
  function hueOf(st) { return st.src === 'basic' ? BASIC[st.basic] : (wallSeeds[st.wall] || wallOf(st.wall).seeds)[st.idx] ?? wallOf(st.wall).seeds[0]; }

  /* write the scheme as one small style sheet: the whole system UI re-themes from it */
  function applyStyle(api, st) {
    const stage = stageOn(); if (!stage) return;
    const sch = YOU.scheme(hueOf(st), st.dark), w = wallOf(st.wall);
    let el = document.getElementById('p23-you');
    if (!el) { el = document.createElement('style'); el.id = 'p23-you'; document.head.append(el); }
    el.textContent = `html body.phone-p2023 { ${sch.css}${w.id === 'bloom' ? '' : ` --p23-wall: url("${w.src}");`} }`;
    stage.classList.toggle('p23-dark', !!st.dark);
    /* a dark picture gets light status icons, clock and labels, like the real launcher */
    const ws = wallSeeds[w.id];
    stage.classList.toggle('p23-darkwall', ws && 'dark' in ws ? ws.dark : !!w.dark);
    stage.classList.toggle('p23-themed', !!st.themed);
    if (st.themed) themeIcons(api, stage);
  }
  /* themed icons: a tonal circle with the app's one-colour glyph, laid over the full-colour tile */
  function themeIcons(api, stage) {
    stage.querySelectorAll('.p-app-ic[data-app] .ic').forEach(ic => {
      if (ic.querySelector(':scope > .p23-th')) return;
      const id = ic.closest('[data-app]').dataset.app;
      if (api.GLYPH[id]) ic.insertAdjacentHTML('beforeend', `<i class="p23-th" aria-hidden="true">${api.GLYPH[id]}</i>`);
    });
  }
  let themeMo = null;
  function watchIcons(api, screen) {
    if (themeMo) themeMo.disconnect();
    let q = 0;
    themeMo = new MutationObserver(() => { const s = stageOn(); if (!s || !s.classList.contains('p23-themed') || q) return; q = requestAnimationFrame(() => { q = 0; themeIcons(api, s); }); });
    themeMo.observe(screen, { childList: true, subtree: true });
  }

  /* change wallpaper: the old picture fades away over the new one; a wash of the new colour spreads from the finger */
  function setWall(screen, src) {
    const wall = screen.querySelector('.p-wall'); if (!wall) return;
    const old = getComputedStyle(wall).backgroundImage;
    const x = document.createElement('div'); x.className = 'p23-wallx'; x.style.backgroundImage = old;
    wall.after(x); requestAnimationFrame(() => requestAnimationFrame(() => x.classList.add('out')));
    setTimeout(() => x.remove(), 700);
  }
  function wash(screen, from, color) {
    if (document.body.classList.contains('no-motion') || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const r = screen.getBoundingClientRect(), f = from ? from.getBoundingClientRect() : { left: r.left + r.width / 2, top: r.top + r.height / 2, width: 0, height: 0 };
    const x = f.left + f.width / 2 - r.left, y = f.top + f.height / 2 - r.top, R = Math.hypot(Math.max(x, r.width - x), Math.max(y, r.height - y));
    const w = document.createElement('div'); w.className = 'p23-wash';
    Object.assign(w.style, { left: x - R + 'px', top: y - R + 'px', width: R * 2 + 'px', height: R * 2 + 'px', background: color });
    screen.append(w); setTimeout(() => w.remove(), 760);
  }

  /* Wallpaper & style: previews, wallpapers, wallpaper colours / basic colours, themed icons, dark theme */
  /* Glass effects (glassfx.js), saved for this era: a segmented row and its one-line meaning, kept in step */
  function glassBlock(h) {
    const G = window.ErrorOSGlassFx; if (!G) return [];
    const note = h('p', { class: 'gfx-pnote' });
    const box = h('div', { class: 'gfx-prow' }, G.segment({ cls: 'gfx-m3', short: true }), note);
    return [h('h2', {}, 'Glass effects'), G.control(box, () => { note.textContent = G.describe().note || G.HINT[G.level()]; })];
  }
  async function openStyle(api, from) {
    const { h, Phone } = api;
    const stage = stageOn(); if (!stage) return;
    const screen = stage.querySelector('.screen');
    let v = screen.querySelector('.p-appview[data-app="settings"]:not(.closing):not(.p23-thumb)');
    if (!v) { Phone.open('settings'); v = screen.querySelector('.p-appview[data-app="settings"]:not(.closing):not(.p23-thumb)'); }
    if (!v) return;
    const prevPanel = v.querySelector('.p23-style'); if (prevPanel) prevPanel.remove();
    const st = styleState(api);
    const save = () => api.store.set('p23style', st);
    const sfx = n => { window.ErrorOSSfx && ErrorOSSfx.play(n); window.ErrorOSSfx && ErrorOSSfx.haptic('select'); };
    const mini = kind => h('div', { class: 'p23-mini p23-mini-' + kind, 'aria-hidden': 'true' },
      kind === 'lock'
        ? [h('i', { class: 'm-st' }), h('b', { class: 'm-clock' }, h('span', {}, '07'), h('span', {}, '38')), h('i', { class: 'm-fp' })]
        : [h('i', { class: 'm-st' }), h('i', { class: 'm-gl' }), h('span', { class: 'm-grid' }, [...Array(8)].map(() => h('i'))), h('i', { class: 'm-sr' })]);
    const preview = h('div', { class: 'p23-prev' }, h('figure', {}, mini('lock'), h('figcaption', {}, 'Lock screen')), h('figure', {}, mini('home'), h('figcaption', {}, 'Home screen')));
    const walls = h('div', { class: 'p23-walls', role: 'listbox', 'aria-label': 'Wallpapers' });
    const sw = h('div', { class: 'p23-sw', role: 'listbox', 'aria-label': 'Colours' });
    const tabs = h('div', { class: 'p23-tabs', role: 'tablist' });
    let tab = st.src;
    const reth = (fromEl) => { applyStyle(api, st); save(); wash(screen, fromEl, YOU.scheme(hueOf(st), st.dark).k['primary-container']); paint(); };
    function paint() {
      walls.replaceChildren(...WALLS.map(w => h('button', { type: 'button', class: 'p23-wt' + (w.id === st.wall ? ' on' : ''), role: 'option', 'aria-selected': String(w.id === st.wall), 'aria-label': w.name + ' wallpaper', style: { backgroundImage: `url("${w.thumb || w.src}")` },
        onclick: async e => { if (st.wall === w.id) return; const b = e.currentTarget; sfx('tap'); st.wall = w.id; st.src = 'wall'; st.idx = 0; tab = 'wall'; await seedsFor(w); setWall(screen); reth(b); } })));
      tabs.replaceChildren(...[['wall', 'Wallpaper colours'], ['basic', 'Basic colours']].map(([k, n]) => h('button', { type: 'button', role: 'tab', class: tab === k ? 'on' : '', 'aria-selected': String(tab === k), onclick: () => { tab = k; sfx('tap'); paint(); } }, n)));
      const hues = tab === 'basic' ? BASIC : (wallSeeds[st.wall] || wallOf(st.wall).seeds);
      sw.replaceChildren(...hues.map((H, i) => {
        const on = st.src === tab && (tab === 'basic' ? st.basic === i : st.idx === i);
        return h('button', { type: 'button', class: 'p23-swb' + (on ? ' on' : ''), role: 'option', 'aria-selected': String(on), 'aria-label': `Colour option ${i + 1}`, style: { '--sw': YOU.swatchBg(H) },
          onclick: e => { if (on) return; sfx('tap'); st.src = tab; if (tab === 'basic') st.basic = i; else st.idx = i; reth(e.currentTarget); } });
      }));
      preview.style.setProperty('--pw', `url("${wallOf(st.wall).src}")`);
    }
    const toggle = (key, label, sub) => {
      const box = h('input', { type: 'checkbox', checked: !!st[key], 'aria-label': label, onchange: e => { st[key] = e.target.checked; sfx('tap'); reth(e.target); } });
      return h('label', { class: 'p23-trow' }, h('span', {}, h('b', {}, label), sub ? h('small', {}, sub) : null), box);
    };
    await seedsFor(wallOf(st.wall));
    /* sample the other wallpapers while idle, so a tap re-themes at once */
    (window.requestIdleCallback || setTimeout)(() => WALLS.forEach(w => seedsFor(w)));
    const close = () => { panel.classList.add('out'); setTimeout(() => panel.remove(), 260); };
    const panel = h('section', { class: 'p23-style', 'aria-label': 'Wallpaper & style' },
      h('header', { class: 'p23-sh' }, h('button', { type: 'button', class: 'ab-back', 'aria-label': 'Back', html: IC.arrow, onclick: close }), h('h1', {}, 'Wallpaper & style')),
      h('div', { class: 'p23-sbody' }, preview,
        h('h2', {}, 'Wallpaper'), walls,
        h('h2', {}, 'Colour'), tabs, sw,
        h('div', { class: 'p23-tlist' }, toggle('themed', 'Themed icons', 'App icons follow your colours'), toggle('dark', 'Dark theme', 'Easier on the eyes at night')),
        ...glassBlock(h)));
    panel._close = close;
    paint();
    v.append(panel);
  }

  /* =====================================================================
     LOCK SCREEN: the big clock morphs to a small one when notifications arrive (and back when they are
     cleared), the fingerprint icon scans and unlocks, and the power key turns the screen off to the
     always-on display.
     ===================================================================== */
  const motionOK = () => !(document.body.classList.contains('no-motion') || matchMedia('(prefers-reduced-motion: reduce)').matches);
  const fx = (snd, hap) => { if (!window.ErrorOSSfx) return; if (snd) ErrorOSSfx.play(snd); if (hap) ErrorOSSfx.haptic(hap); };
  function lockClock(api, stage, screen) {
    const lock = screen.querySelector('.p-lock'), clock = lock.querySelector('.p-lock-time'), list = lock.querySelector('.p-lock-notifs');
    const want = () => !!list.querySelector('.p-notif:not(.p23-gone)');
    lock.classList.toggle('p23-small', want());
    const morph = () => {
      const small = want();
      if (small === lock.classList.contains('p23-small')) return;
      const visible = !lock.classList.contains('gone') && stage.classList.contains('on-lock') && motionOK();
      if (!visible) { lock.classList.toggle('p23-small', small); return; }
      /* shared-element morph: a copy of the old clock flies to the new spot and fades while the new one grows out of the old spot */
      const lr = lock.getBoundingClientRect(), a = clock.getBoundingClientRect();
      const ghost = clock.cloneNode(true);
      ghost.classList.add('p23-cghost');
      Object.assign(ghost.style, { left: a.left - lr.left + 'px', top: a.top - lr.top + 'px', width: a.width + 'px', height: a.height + 'px' });
      lock.append(ghost);
      lock.classList.toggle('p23-small', small);
      const b = clock.getBoundingClientRect();
      const sx = b.height / a.height, tx = b.left - a.left, ty = b.top - a.top;
      clock.style.transition = 'none'; clock.style.transformOrigin = '0 0'; clock.style.opacity = '0';
      clock.style.transform = `translate(${-tx}px, ${-ty}px) scale(${(1 / sx).toFixed(3)})`;
      ghost.style.transformOrigin = '0 0';
      void clock.offsetWidth;
      const ease = 'cubic-bezier(.2, 0, 0, 1)';
      clock.style.transition = `transform .55s ${ease}, opacity .3s linear .12s`; clock.style.transform = ''; clock.style.opacity = '';
      ghost.style.transition = `transform .55s ${ease}, opacity .22s linear`; ghost.style.transform = `translate(${tx}px, ${ty}px) scale(${sx.toFixed(3)})`; ghost.style.opacity = '0';
      setTimeout(() => { ghost.remove(); clock.style.transition = ''; clock.style.transformOrigin = ''; }, 600);
    };
    new MutationObserver(morph).observe(list, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] });
  }

  /* a new notification lands on the lock screen (and in the shade) */
  function pushNotif(api, screen, n) {
    const { h, APPS, GLYPH } = api;
    const make = onLock => {
      const c = h('button', { class: 'p-notif p23-new', type: 'button', html: `<span class="pn-ic">${GLYPH[n.app] || ''}</span>`, style: { '--nc': APPS[n.app].c } },
        h('span', { class: 'pn-body' }, h('span', { class: 'pn-head' }, h('small', { class: 'pn-app' }, APPS[n.app].name), h('small', { class: 'pn-when' }, 'now')), h('b', {}, n.title), h('span', { class: 'pn-text' }, n.text)));
      c.onclick = () => { if (onLock) api.Phone.unlock(); api.Phone.open(n.app); };
      swipeAway(c, screen);
      return c;
    };
    const ll = screen.querySelector('.p-lock-notifs'), sl = screen.querySelector('.p-shade .p-notifs');
    if (ll) ll.prepend(make(true));
    if (sl) { const t = sl.querySelector('.pn-title'); t ? t.after(make(false)) : sl.prepend(make(false)); }
    fx('notify', 'medium');
    const aod = screen.querySelector('.p23-aod'); if (aod) aod._sync();
  }

  function fingerprint(api, stage, screen, btn, done) {
    if (btn.classList.contains('p23-scan')) return;
    btn.classList.add('p23-scan');
    fx(null, 'light');
    setTimeout(() => {
      btn.classList.add('p23-ok'); fx('unlock', 'success');
      setTimeout(() => { btn.classList.remove('p23-scan', 'p23-ok'); done(); }, motionOK() ? 180 : 0);
    }, motionOK() ? 340 : 0);
  }

  /* always-on display: black, a thin clock, date, notification icons, the fingerprint target */
  function aodOn(api, stage, screen) {
    if (screen.querySelector('.p23-aod')) return;
    const { h, Phone } = api;
    Phone.relock();
    const lock = screen.querySelector('.p-lock');
    const clock = h('div', { class: 'aod-clock' }, h('span', { class: 'hh' }), h('span', { class: 'mm' }));
    const ics = h('div', { class: 'aod-ics' });
    const fp = h('button', { type: 'button', class: 'aod-fp', 'aria-label': 'Unlock with fingerprint', html: IC.finger });
    const aod = h('div', { class: 'p23-aod', role: 'button', tabindex: '0', 'aria-label': 'Screen off. Tap to wake' }, clock, h('div', { class: 'aod-date' }, shortDate()), ics, fp);
    const sync = () => {
      const t = lock.querySelector('.p-lock-time');
      clock.querySelector('.hh').textContent = (t.querySelector('.hh') || {}).textContent || '';
      clock.querySelector('.mm').textContent = (t.querySelector('.mm') || {}).textContent || '';
      const apps = [...new Set([...lock.querySelectorAll('.p-lock-notifs .p-notif:not(.p23-gone)')].map(n => n.style.getPropertyValue('--nc') && n.querySelector('.pn-ic').innerHTML))].filter(Boolean).slice(0, 4);
      ics.replaceChildren(...apps.map(s => h('i', { html: s })));
      aod.classList.toggle('has-n', apps.length > 0);
    };
    aod._sync = sync; sync();
    const iv = setInterval(() => { if (!aod.isConnected) return clearInterval(iv); sync(); }, 15000);
    const wake = unlockToo => {
      if (aod.classList.contains('out')) return;
      aod.classList.add('out'); clearInterval(iv);
      stage.classList.remove('p23-off');
      if (unlockToo) Phone.unlock(); else fx('tap', 'light');
      setTimeout(() => aod.remove(), 420);
    };
    aod._wake = wake;
    aod.addEventListener('pointerdown', e => { e.stopPropagation(); if (e.target.closest('.aod-fp')) { e.preventDefault(); fingerprint(api, stage, screen, fp, () => wake(true)); } }, true);
    aod.addEventListener('click', e => { e.stopPropagation(); if (!e.target.closest('.aod-fp')) wake(false); else if (e.detail === 0) fingerprint(api, stage, screen, fp, () => wake(true)); });
    aod.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); wake(false); } });
    screen.append(aod);
    stage.classList.add('p23-off');
    fx('lock', 'heavy');
    requestAnimationFrame(() => aod.focus({ preventScroll: true }));
    /* a little later, a message comes in: the lock clock shrinks to make room */
    clearTimeout(stage._p23msg);
    stage._p23msg = setTimeout(() => {
      if (!stageOn() || !stage.classList.contains('on-lock') || lock.querySelector('.p-lock-notifs .p-notif:not(.p23-gone)')) return;
      pushNotif(api, screen, { app: 'messages', title: 'Sam', text: 'On my way, see you in 10!' });
    }, 6000);
  }
  function powerKey(api, stage, screen) {
    const aod = screen.querySelector('.p23-aod');
    if (aod) aod._wake(false); else aodOn(api, stage, screen);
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

    /* Material You: the saved wallpaper and colours, then the wallpaper's own colours once it has been sampled */
    const sty = styleState(api);
    applyStyle(api, sty);
    seedsFor(wallOf(sty.wall)).then(() => { if (stageOn() === stage) applyStyle(api, styleState(api)); });
    watchIcons(api, screen);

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
      const fp = e.target.closest('.p-lock-hint');
      if (fp) { e.preventDefault(); fingerprint(api, stage, screen, fp, () => Phone.unlock()); return; }
      lockDrag(api, stage, screen, e);
    }, true);
    /* the fingerprint icon unlocks through its scan, never straight from the click (keyboard Enter scans too) */
    lock.addEventListener('click', e => {
      const fp = e.target.closest('.p-lock-hint'); if (!fp) return;
      e.stopImmediatePropagation(); e.preventDefault();
      if (e.detail === 0) fingerprint(api, stage, screen, fp, () => Phone.unlock());
    }, true);
    lockClock(api, stage, screen);
    /* the power key on the frame: screen off (always-on display) and back on */
    const pw = $('.device .sb-power', stage);
    if (pw) { pw.title = 'Power'; pw.onclick = () => powerKey(api, stage, screen); }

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
        t.addEventListener('click', e => { if (t._held) { t._held = false; e.stopImmediatePropagation(); e.preventDefault(); } }, true);
        t.addEventListener('click', () => { tileState(t); fx('tap', 'light'); if (t.dataset.k === 'moon') stage.classList.toggle('p23-dnd', t.classList.contains('on')); });
        /* touch and hold a tile: its settings page */
        let ht = 0;
        t.addEventListener('pointerdown', () => { clearTimeout(ht); ht = setTimeout(() => { t._held = true; fx(null, 'medium'); Phone.toggleShade(false); Phone.open('settings'); }, 500); });
        ['pointerup', 'pointerleave', 'pointercancel'].forEach(ev => t.addEventListener(ev, () => clearTimeout(ht)));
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
          onclick: e => { const r = e.currentTarget.getBoundingClientRect(); api.Menu.open([{ label: 'Power off', act: () => Phone.relock() }, { label: 'Restart', act: () => api.start(ID) }, { label: 'Lockdown', act: () => { Phone.toggleShade(false); aodOn(api, stage, screen); } }], r.right - 176, r.bottom + 6, { cls: 'phone-menu' }); } }),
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
      const P = api.Phone, orig = P.toggleCC, origBack = P.back;
      /* back closes the Wallpaper & style page first */
      const stylePanel = () => document.querySelector('#phonestage.p2023 .p23-style:not(.out)');
      P.back = function () { const sp = stylePanel(); if (sp) return sp._close(); return origBack.apply(this, arguments); };
      document.addEventListener('keydown', e => { if (e.key !== 'Escape') return; const sp = stylePanel(); if (sp) { e.stopImmediatePropagation(); sp._close(); } }, true);
      P.toggleCC = function (show) {
        const sh = document.querySelector('#phonestage.p2023 .p-shade');
        if (!sh) return orig.apply(this, arguments);
        const on = show ?? !(sh.classList.contains('open') && sh.classList.contains('p23-qsx'));
        if (on) { P.toggleShade(true); sh.classList.add('p23-qsx'); } else P.toggleShade(false);
      };
    }
  }

  (window.DeskEraHooks = window.DeskEraHooks || {})[ID] = { phone };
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
