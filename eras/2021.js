/* ErrorOS era 2021 "Rounded": hooks that turn the shared parts into the 22H2/23H2-style shell.
   Every change is idempotent; global listeners are added once and check that this era is active. */
(() => {
  const ID = '2021';
  const on = () => document.body.classList.contains('era-' + ID);
  let A = null; // the ErrorOS API, set by the hooks
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const H = (...a) => A.h(...a);
  const S = (body, vb = '0 0 16 16') => `<svg viewBox="${vb}" aria-hidden="true">${body}</svg>`;

  /* Thin line glyphs on a 16px grid (Fluent-like weight). */
  const G = {
    back: S('<path d="M13.5 8h-11M7 3.5L2.5 8 7 12.5"/>'),
    fwd: S('<path d="M2.5 8h11M9 3.5L13.5 8 9 12.5"/>'),
    up: S('<path d="M8 13.5v-11M3.5 7L8 2.5 12.5 7"/>'),
    refresh: S('<path d="M13.2 2.8v3.4H9.8"/><path d="M13 6.1A5.5 5.5 0 1 0 13.5 9"/>'),
    chevR: S('<path d="M6 3.5L10.5 8 6 12.5"/>'),
    chevD: S('<path d="M3.5 6L8 10.5 12.5 6"/>'),
    plus: S('<path d="M8 2.5v11M2.5 8h11"/>'),
    minus: S('<path d="M3 8h10"/>'),
    plusC: S('<circle cx="8" cy="8" r="6.2"/><path d="M8 5v6M5 8h6"/>'),
    x: S('<path d="M3.5 3.5l9 9M12.5 3.5l-9 9"/>'),
    cut: S('<circle cx="4.5" cy="12" r="2"/><circle cx="11.5" cy="12" r="2"/><path d="M5.6 10.3L11 2.5M10.4 10.3L5 2.5"/>'),
    copy: S('<rect x="5.5" y="5" width="8" height="9" rx="1.5"/><path d="M10.5 5V3.5A1.5 1.5 0 0 0 9 2H4a1.5 1.5 0 0 0-1.5 1.5v6A1.5 1.5 0 0 0 4 11h1.5"/>'),
    paste: S('<path d="M5.5 3H4.5A1.5 1.5 0 0 0 3 4.5v8A1.5 1.5 0 0 0 4.5 14h7a1.5 1.5 0 0 0 1.5-1.5v-8A1.5 1.5 0 0 0 11.5 3h-1"/><rect x="5.5" y="2" width="5" height="2.5" rx="1"/>'),
    rename: S('<rect x="1.5" y="4.5" width="13" height="7" rx="1.5"/><path d="M4.5 6.8v2.4M10.5 2v12M9 2h3M9 14h3"/>'),
    share: S('<path d="M9.5 2.5l4.5 4-4.5 4V8.3C6 8.3 4 9.6 2.5 12.5 3 8.5 5.2 6 9.5 5.6z"/>'),
    del: S('<path d="M2.5 4h11M6 4V2.5h4V4M3.8 4l.8 9.3A1.4 1.4 0 0 0 6 14.5h4a1.4 1.4 0 0 0 1.4-1.2L12.2 4M6.8 6.8v5M9.2 6.8v5"/>'),
    sort: S('<path d="M4.5 2.5v11M2 11l2.5 2.5L7 11M11.5 13.5v-11M9 5l2.5-2.5L14 5"/>'),
    view: S('<rect x="1.5" y="2.5" width="13" height="11" rx="1.5"/><path d="M1.5 6.5h13M5.5 6.5v7"/>'),
    dots: S('<circle cx="3.5" cy="8" r="1" fill="currentColor"/><circle cx="8" cy="8" r="1" fill="currentColor"/><circle cx="12.5" cy="8" r="1" fill="currentColor"/>'),
    search: S('<circle cx="6.6" cy="6.6" r="4.6"/><path d="M10 10l4 4"/>'),
    menu: S('<path d="M2 4h12M2 8h12M2 12h12"/>'),
    pinTop: S('<rect x="1.5" y="6" width="9" height="8" rx="1.3"/><path d="M5 6V3.3A.8.8 0 0 1 5.8 2.5h7.9a.8.8 0 0 1 .8.8v6.9a.8.8 0 0 1-.8.8H10.5"/>'),
    history: S('<path d="M2.6 8a5.4 5.4 0 1 0 1.6-3.8"/><path d="M2.5 2.8v2.6h2.6M8 5v3.2l2.2 1.4"/>'),
    play: S('<path d="M4.5 2.8v10.4L13 8z"/>'),
    details: S('<path d="M2 3.5h12M2 8h12M2 12.5h12"/>'),
    tiles: S('<rect x="1.5" y="3" width="3.6" height="4" rx=".8"/><rect x="6.2" y="3" width="3.6" height="4" rx=".8"/><rect x="10.9" y="3" width="3.6" height="4" rx=".8"/><rect x="1.5" y="9" width="3.6" height="4" rx=".8"/><rect x="6.2" y="9" width="3.6" height="4" rx=".8"/><rect x="10.9" y="9" width="3.6" height="4" rx=".8"/>'),
    brush: S('<path d="M13.6 2.4a1.3 1.3 0 0 0-1.9 0L6.6 7.6l1.8 1.8 5.2-5.1a1.3 1.3 0 0 0 0-1.9z"/><path d="M6.1 8.6c-1.9-.3-3.3.8-3.4 2.8-.1 1.2-.5 2-1.2 2.4 2.6.6 5.5-.1 6.3-2.3"/>'),
    gear: S('<circle cx="8" cy="8" r="2.2"/><path d="M6.9 1.6h2.2l.4 1.8 1.3.7 1.8-.6 1.1 1.9-1.4 1.2v1.6l1.4 1.2-1.1 1.9-1.8-.6-1.3.7-.4 1.8H6.9l-.4-1.8-1.3-.7-1.8.6-1.1-1.9 1.4-1.2V7.2L2.3 6l1.1-1.9 1.8.6 1.3-.7z"/>'),
    restart: S('<path d="M13.4 8a5.4 5.4 0 1 1-1.6-3.8"/><path d="M13.5 2.5v3h-3"/>'),
    moon: S('<path d="M13.5 10.2A5.8 5.8 0 0 1 5.8 2.5a5.8 5.8 0 1 0 7.7 7.7z"/>'),
    power: S('<path d="M8 1.8v6"/><path d="M4.6 3.7a5.6 5.6 0 1 0 6.8 0"/>'),
    signin: S('<circle cx="5.5" cy="10.5" r="3"/><path d="M7.6 8.4L13.5 2.5M11.2 4.8l1.6 1.6M12.6 3.4l1.3 1.3"/>'),
    open: S('<path d="M9 2.5h4.5V7M13.5 2.5L7.5 8.5"/><path d="M12 9.5v3a1.5 1.5 0 0 1-1.5 1.5h-7A1.5 1.5 0 0 1 2 12.5v-7A1.5 1.5 0 0 1 3.5 4h3"/>'),
    monitor: S('<rect x="1.5" y="2.5" width="13" height="9" rx="1.5"/><path d="M5.5 14h5M8 11.5V14"/>'),
    terminal: S('<rect x="1.5" y="2.5" width="13" height="11" rx="1.5"/><path d="M4.5 6.5L6.5 8.3 4.5 10M8 10.5h3.5"/>'),
    taskmgr: S('<path d="M1.5 8.5h3l1.5-4 3 8 1.5-4h4"/>'),
    check: S('<path d="M3 8.5l3 3 7-7"/>'),
    folder: S('<path d="M1.5 4.5A1.5 1.5 0 0 1 3 3h3.2l1.6 1.6H13a1.5 1.5 0 0 1 1.5 1.5v5.4A1.5 1.5 0 0 1 13 13H3a1.5 1.5 0 0 1-1.5-1.5z"/>'),
    shield: S('<path d="M8 1.8l5 1.9v3.9c0 3-2.1 5.4-5 6.6-2.9-1.2-5-3.6-5-6.6V3.7z"/>'),
  };
  Object.assign(G, {
    homeL: S('<path d="M2.5 7L8 2.5 13.5 7v6a1 1 0 0 1-1 1H10V10H6v4H3.5a1 1 0 0 1-1-1z"/>'),
    ext: S('<path d="M9.5 2.5h4v4M13.5 2.5L8 8"/><path d="M12 9.5v3a1 1 0 0 1-1 1H3.5a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1h3"/>'),
    openWith: S('<rect x="1.5" y="2.5" width="13" height="11" rx="1.5"/><path d="M1.5 5.5h13M6 9.5h4M8.5 8l1.5 1.5L8.5 11"/>'),
    zip: S('<path d="M4 1.5h5.5L13 5v8.5a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1v-11a1 1 0 0 1 1-1z"/><path d="M7 1.5v1.5M7 4.5v1.5M7 7.5v1.5"/><rect x="6" y="10" width="2.5" height="2.5" rx=".5"/>'),
    path: S('<path d="M2 4.5A1.5 1.5 0 0 1 3.5 3h2.7l1.5 1.5h4.8A1.5 1.5 0 0 1 14 6v5.5a1.5 1.5 0 0 1-1.5 1.5h-9A1.5 1.5 0 0 1 2 11.5z"/><path d="M5.5 10.5h5"/>'),
    info: S('<circle cx="8" cy="8" r="6.3"/><path d="M8 7.2v4"/><circle cx="8" cy="5" r=".5" fill="currentColor"/>'),
    undo: S('<path d="M5.5 3.5L2.5 6.5l3 3"/><path d="M2.5 6.5h7a4 4 0 0 1 0 8H7"/>'),
    pinL: S('<path d="M9.8 1.8l4.4 4.4-1.6.7-2.4 2.4-.3 2.9-1.3 1.3-2.2-2.2L3 14.8l-.6-.6 3.5-3.4-2.2-2.2 1.3-1.3 2.9-.3 2.4-2.4z"/>'),
    unpin: S('<path d="M9.8 1.8l4.4 4.4-1.6.7-2.4 2.4-.3 2.9-1.3 1.3-2.2-2.2L3 14.8l-.6-.6 3.5-3.4-2.2-2.2 1.3-1.3 2.9-.3 2.4-2.4z"/><path d="M1.8 1.8l12.4 12.4"/>'),
    btL: S('<path d="M4.5 5l6.5 6-3 2.7V2.3L11 5l-6.5 6"/>'),
    usb: S('<rect x="5" y="1.5" width="6" height="5" rx=".5"/><path d="M3.5 6.5h9v5a3 3 0 0 1-3 3h-3a3 3 0 0 1-3-3z"/><path d="M7 3.5h.01M9 3.5h.01"/>'),
    cloud: S('<path d="M4.5 13a3 3 0 0 1-.4-6 4.5 4.5 0 0 1 8.6-.5A3.3 3.3 0 0 1 12 13z"/>'),
  });
  /* Colour icons for navigation panes (16px), drawn for ErrorOS. */
  const C = {
    home: S('<path d="M2.5 7.2L8 2.6l5.5 4.6V13a1 1 0 0 1-1 1h-9a1 1 0 0 1-1-1z" fill="#e9f1fb" stroke="#2b6cc4"/><rect x="6.5" y="9.5" width="3" height="4.5" fill="#2b6cc4"/>'),
    gallery: S('<rect x="1.5" y="2.5" width="13" height="11" rx="2" fill="#dff1ff" stroke="#3a7bd5"/><path d="M2 12l4-4 3 3 2-2 3 3" fill="#2fb36a"/><circle cx="11" cy="6" r="1.4" fill="#f7b500"/>'),
    desktop: S('<rect x="1.5" y="2.5" width="13" height="9" rx="1.5" fill="#3d8ee6"/><rect x="3" y="4" width="10" height="6" rx=".5" fill="#a9d4ff"/><rect x="5" y="12.6" width="6" height="1.4" rx=".7" fill="#5d6b7a"/>'),
    downloads: S('<path d="M8 2v8M4.5 6.8L8 10.3l3.5-3.5" fill="none" stroke="#159a5c" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/><path d="M2.5 12.5h11" stroke="#159a5c" stroke-width="1.6" stroke-linecap="round"/>'),
    docs: S('<path d="M4 1.5h5.5L13 5v8.5a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1v-11a1 1 0 0 1 1-1z" fill="#fff" stroke="#5a7fa8"/><path d="M5.5 8h5M5.5 10.2h5M5.5 12.4h3.2" stroke="#3f7bd0"/>'),
    pictures: S('<rect x="1.5" y="2.5" width="13" height="11" rx="1.5" fill="#3a8be0"/><path d="M1.5 12l4-4.2 3 3 2-2 4 3.6V12a1.5 1.5 0 0 1-1.5 1.5h-10A1.5 1.5 0 0 1 1.5 12z" fill="#9fd3ff"/><circle cx="11" cy="5.6" r="1.3" fill="#fff"/>'),
    music: S('<path d="M6 12V3.6l7-1.4V10" fill="none" stroke="#e3672b" stroke-width="1.5"/><circle cx="4.4" cy="12.2" r="2" fill="#e3672b"/><circle cx="11.4" cy="10.4" r="2" fill="#e3672b"/>'),
    pc: S('<rect x="1.5" y="2.5" width="13" height="9" rx="1.2" fill="#d7dde6" stroke="#5b6b80"/><rect x="3" y="4" width="10" height="6" fill="#3d8ee6"/><path d="M5 14h6l-.6-2.5H5.6z" fill="#8f9bab"/>'),
    bin: S('<path d="M4 5h8l-.8 9H4.8z" fill="#cfd9e4" stroke="#62748a"/><rect x="3" y="3" width="10" height="2" rx=".6" fill="#a9b8c8" stroke="#62748a"/>'),
    system: S('<rect x="1.5" y="2.5" width="13" height="9" rx="1.5" fill="#1f7ae0"/><rect x="3" y="4" width="10" height="6" rx=".4" fill="#7fc0ff"/><rect x="5" y="12.6" width="6" height="1.4" rx=".7" fill="#4a5a6c"/>'),
    bt: S('<path d="M5 5l6 6-3 2.6V2.4L11 5l-6 6" fill="none" stroke="#1a73d9" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/>'),
    net: S('<path d="M8 1.8l6.2 6.2L8 14.2 1.8 8z" fill="#5f8fc6"/><path d="M8 4.5L11.5 8 8 11.5 4.5 8z" fill="#cfe2f7"/>'),
    pers: S('<path d="M13.6 2.4a1.3 1.3 0 0 0-1.9 0L6.6 7.6l1.8 1.8 5.2-5.1a1.3 1.3 0 0 0 0-1.9z" fill="#f2a33a"/><path d="M6.1 8.6c-1.9-.3-3.3.8-3.4 2.8-.1 1.2-.5 2-1.2 2.4 2.6.6 5.5-.1 6.3-2.3z" fill="#d6408c"/>'),
    apps: S('<rect x="2" y="2.5" width="12" height="2.6" rx="1" fill="#5c6bc0"/><rect x="2" y="6.7" width="12" height="2.6" rx="1" fill="#7986cb"/><rect x="2" y="10.9" width="12" height="2.6" rx="1" fill="#9fa8da"/>'),
    acct: S('<circle cx="8" cy="5.2" r="3" fill="#2ea36a"/><path d="M2.5 14c.6-3 2.8-4.6 5.5-4.6s4.9 1.6 5.5 4.6z" fill="#2ea36a"/>'),
    time: S('<circle cx="8" cy="8" r="6.3" fill="#e5f0fb" stroke="#2f73c9"/><path d="M8 4.3V8l2.6 1.6" fill="none" stroke="#2f73c9" stroke-width="1.3" stroke-linecap="round"/>'),
    game: S('<path d="M4.6 4.5h6.8a3 3 0 0 1 2.9 2.3l.7 3.3a1.6 1.6 0 0 1-2.8 1.3L10.8 10H5.2l-1.4 1.4A1.6 1.6 0 0 1 1 10.1l.7-3.3a3 3 0 0 1 2.9-2.3z" fill="#7d8794"/><path d="M4.5 6.6v2M3.5 7.6h2" stroke="#fff" stroke-linecap="round"/><circle cx="11" cy="7" r=".8" fill="#fff"/><circle cx="12" cy="8.4" r=".8" fill="#fff"/>'),
    access: S('<circle cx="8" cy="8" r="6.5" fill="#1c6fd1"/><circle cx="8" cy="4.8" r="1.1" fill="#fff"/><path d="M4.6 6.6l3.4.6 3.4-.6M8 7.2v2.4l-1.6 2.8M8 9.6l1.6 2.8" fill="none" stroke="#fff" stroke-linecap="round" stroke-linejoin="round"/>'),
    privacy: S('<path d="M8 1.6l5.2 2v4.2c0 3.2-2.3 5.6-5.2 6.6-2.9-1-5.2-3.4-5.2-6.6V3.6z" fill="#7f8b99"/><path d="M8 3.3v9.4c2-.9 3.6-2.7 3.6-4.9V4.7z" fill="#a9b3bf"/>'),
    update: S('<path d="M13.2 8a5.2 5.2 0 0 1-9.5 2.9M2.8 8a5.2 5.2 0 0 1 9.5-2.9" fill="none" stroke="#1f74d6" stroke-width="1.5" stroke-linecap="round"/><path d="M12.8 2.6v2.9H9.9M3.2 13.4v-2.9h2.9" fill="none" stroke="#1f74d6" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>'),
  };
  const TASKVIEW = S('<rect x="9" y="3.5" width="11.5" height="11.5" rx="2.4" fill="#1b1b1b"/><rect x="3.5" y="9" width="11.5" height="11.5" rx="2.4" fill="#fdfdfd" stroke="#1b1b1b" stroke-width="1.3"/>', '0 0 24 24');
  const WEATHER = S('<circle cx="9" cy="9" r="4.4" fill="#ffb900"/><g stroke="#ffb900" stroke-width="1.4" stroke-linecap="round"><path d="M9 1.6v1.6M2.6 9H1.6M3.8 3.8l1 1M14.2 3.8l-1 1"/></g><path d="M8.2 20.5a3.6 3.6 0 0 1-.2-7.2 5 5 0 0 1 9.6-.3 3.8 3.8 0 0 1 .9 7.5z" fill="#fff" stroke="#9aa4b1" stroke-width="1"/>', '0 0 24 24');
  const AVATAR = S('<circle cx="16" cy="16" r="16" fill="#ced5de"/><circle cx="16" cy="12.6" r="5.4" fill="#fff"/><path d="M6.4 26.6c1.6-4.8 5.2-7.4 9.6-7.4s8 2.6 9.6 7.4A15.9 15.9 0 0 1 16 32a15.9 15.9 0 0 1-9.6-5.4z" fill="#fff"/>', '0 0 32 32');

  const ibtn = (icon, label, act, cls = 'w21-nb') => H('button', { class: cls, type: 'button', 'aria-label': label, title: label, disabled: act ? null : true, html: icon, onclick: act || null });
  const stop = e => e.stopPropagation();

  /* ---------------- taskbar ---------------- */
  function dressTaskbar() {
    const s = $('#tb-search span'); if (s) s.textContent = 'Search';
    $('#tb-search').title = 'Search';
    $('#tb-taskview').innerHTML = TASKVIEW; $('#tb-taskview').title = 'Task View';
    $('#tb-widgets .tbw-ic').innerHTML = WEATHER; $('#tb-widgets').title = 'Widgets';
    $('#start-btn').title = 'Start';
    $$('#dock-pins .pin').forEach(p => { p.removeAttribute('title'); });
    loadPins();
  }

  /* ---------------- start menu (rebuilt by the shell every time it opens) ---------------- */
  function dressStart() {
    const m = $('#start-menu'); if (!m || $('.w21-mark', m)) return;
    const av = $('.sm-avatar', m); if (av) av.innerHTML = AVATAR;
    const era = $('#sm-era', m); if (era) { era.title = 'Change era'; era.setAttribute('aria-label', 'Change era'); const ic = $('.sm-ic', era); if (ic) ic.innerHTML = G.brush; }
    const pw = $('.sm-foot [data-act="shutdown"]', m); if (pw) { pw.title = 'Power'; pw.setAttribute('aria-label', 'Power'); }
    $$('.sm-letter', m).forEach(l => l.setAttribute('aria-hidden', 'true'));
    const times = A.store.get('w21-ftimes', {}), files = A.FS.all();
    $$('#sm-rec .sm-recent', m).forEach(r => { const n = $('.sm-name b', r), sub = $('.sm-name small', r); if (!n || !sub) return; sub.textContent = files[n.textContent] ? ago(times[n.textContent]) : 'Recently added'; });
    const search = $('#sm-search', m), sec = $('.sm-all-sec', m), list = $('#sm-apps', m);
    if (search && sec && list) {
      /* search view: a details pane for the best match, as in the real shell */
      const prev = H('div', { class: 'w21-prev', hidden: true });
      const act = (icon, label, fn) => H('button', { type: 'button', class: 'w21-pa', disabled: fn ? null : true, html: icon, onclick: fn || null }, H('span', {}, label));
      const go = id => () => { A.Desk.menu(false); A.Desk.open(id); };
      const upd = () => {
        const first = search.value.trim() && $('.sm-app', list);
        prev.hidden = !first; if (!first) return;
        const ic = $('svg', first);
        prev.replaceChildren(
          H('div', { class: 'w21-ptop' }, H('span', { class: 'w21-pic', html: ic ? ic.outerHTML : '' }), H('b', {}, first.textContent.trim()), H('small', {}, 'App')),
          H('div', { class: 'w21-pacts' }, act(G.open, 'Open', () => first.click()), act(G.folder, 'Open file location', go('computer')), act(G.gear, 'App settings', go('settings')),
            act(G.shield, 'Run as administrator', null), act(G.del, 'Uninstall', null)));
      };
      search.addEventListener('input', upd);
      sec.append(prev);
    }
    m.append(H('i', { class: 'w21-mark', hidden: true }));
  }

  /* ---------------- menus: icons, keys, position ---------------- */
  function setIc(b, svg) { const ic = b && $('.mi-ic', b); if (ic) ic.innerHTML = svg; }
  function placeAbove(m, from) {
    const r = from.getBoundingClientRect(), mr = m.getBoundingClientRect();
    const left = Math.max(4, Math.min(innerWidth - mr.width - 4, r.left + r.width / 2 - mr.width / 2));
    m.style.left = left + 'px'; m.style.top = Math.max(4, r.top - mr.height - 6) + 'px';
    m.classList.add('w21-up');
  }
  function dressMenu(m) {
    if (m.classList.contains('w21-dropdown') || m.classList.contains('w21-np')) return;
    const items = $$('.menu-item', m);
    const byLabel = l => items.find(b => { const t = $('.mi-label', b); return t && t.textContent === l; });
    const ic = { Refresh: G.refresh, New: G.plusC, 'Sort by': G.sort, View: G.view, 'Show more options': G.open, 'Display settings': G.monitor, Personalize: G.brush, 'Open in Terminal': G.terminal,
      Sleep: G.moon, 'Shut down': G.power, Restart: G.restart, 'Change era': G.brush, 'Task Manager': G.taskmgr, 'Taskbar settings': G.gear, 'Show the desktop': G.monitor };
    items.forEach(b => { const t = $('.mi-label', b); if (t && ic[t.textContent] && !$('.mi-ic svg [fill]:not([fill="none"])', b)) setIc(b, ic[t.textContent]); });
    const more = byLabel('Show more options');
    if (more && !$('.mi-key', more)) more.append(H('span', { class: 'mi-key' }, 'Shift+F10'));
    if (m.classList.contains('power-menu')) {
      if (!byLabel('Sign-in options')) {
        const so = H('button', { class: 'menu-item', type: 'button', role: 'menuitem', html: `<span class="mi-ic">${G.signin}</span>` }, H('span', { class: 'mi-label' }, 'Sign-in options'));
        so.addEventListener('click', e => { e.stopPropagation(); A.Menu.closeAll(); A.Desk.menu(false); A.Desk.open('settings'); });
        m.prepend(so, H('div', { class: 'menu-sep', role: 'separator' }));
      }
      if (m._from) placeAbove(m, m._from);
    }
    if (m.classList.contains('tray-pop')) { const chev = $('.tray-chev'); if (chev) placeAbove(m, chev); }
  }

  /* ---------------- quick settings ---------------- */
  function dressQS() {
    $$('#qs-panel input[type="range"]').forEach(inp => {
      const f = () => inp.style.setProperty('--fill', ((inp.value - inp.min) / ((inp.max - inp.min) || 1) * 100).toFixed(1) + '%');
      f(); if (!inp.dataset.w21) { inp.dataset.w21 = '1'; inp.addEventListener('input', f); }
    });
  }

  /* ---------------- calendar + Focus ---------------- */
  const WD = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];
  function relabelWeek() { $$('#cal-panel .cal-wd').forEach((s, i) => { if (s.textContent !== WD[i % 7]) s.textContent = WD[i % 7]; }); }
  function calDate() { const b = $('#cal-panel .w21-cdate'); if (b) b.textContent = new Date().toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' }); }
  function dressCal() {
    const p = $('#cal-panel'), card = $('.cal-card', p); if (!card) return;
    if (!$('.w21-cday', card)) {
      card.prepend(H('div', { class: 'w21-cday' }, H('b', { class: 'w21-cdate' }),
        ibtn(G.chevD, 'Collapse calendar', () => card.classList.toggle('w21-folded'), 'w21-ibtn')));
      let mins = 30;
      const minsEl = H('span', { class: 'w21-mins' }, '30 mins');
      const set = d => { mins = Math.max(5, Math.min(240, mins + d)); minsEl.textContent = mins + ' mins'; };
      const foc = H('div', { class: 'w21-focus' },
        ibtn(G.minus, 'Less time', () => set(mins > 30 ? -15 : -5), 'w21-ibtn'), minsEl, ibtn(G.plus, 'More time', () => set(mins >= 30 ? 15 : 5), 'w21-ibtn'));
      const go = H('button', { class: 'w21-go', type: 'button', html: G.play }, H('span', {}, 'Focus'));
      go.onclick = () => { const v = foc.classList.toggle('on'); go.lastChild.textContent = v ? 'Stop focus' : 'Focus'; A.toast(v ? `Focus session started for ${mins} minutes` : 'Focus session ended'); };
      foc.append(go); card.append(foc);
      const grid = $('.cal-grid', card);
      if (grid) new MutationObserver(() => { if (on()) relabelWeek(); }).observe(grid, { childList: true });
    }
    relabelWeek(); calDate();
    const n = $('.cal-notifs', p);
    if (n && !n.dataset.w21) {
      n.dataset.w21 = '1';
      const f = () => n.classList.toggle('w21-more', n.scrollTop + n.clientHeight < n.scrollHeight - 4);
      n.addEventListener('scroll', f, { passive: true }); new ResizeObserver(f).observe(n);
    }
  }

  /* ---------------- windows ---------------- */
  function dressFiles(el, body, app) {
    const ex = $('.explorer', body); if (!ex || ex.dataset.w21) return; ex.dataset.w21 = '1';
    el.classList.add('w21-fx', 'w21-tabbed');
    const bar = $('.titlebar', el), icon = $(':scope > svg', bar), title = $('.title', bar), wb = $('.wbtns', bar);
    const tab = H('div', { class: 'w21-tab' });
    if (icon) tab.append(icon);
    tab.append(title, H('button', { class: 'w21-tabx', type: 'button', 'aria-label': 'Close tab', title: 'Close tab', html: G.x, onpointerdown: stop, onclick: () => $('.wbtn.close', el).click() }));
    bar.insertBefore(tab, wb);
    bar.insertBefore(H('button', { class: 'w21-tabplus', type: 'button', 'aria-label': 'New tab', title: 'New tab', html: G.plus, onpointerdown: stop, onclick: () => A.Desk.open('files') }), wb);

    const upBtn = $('.fx-up', ex), crumb = $('.fx-path', ex), aside = $('aside', ex), files = $('.files', ex);
    let sel = app === 'files' ? 'home' : '', internal = false;
    const LABEL = { home: 'Home', desktop: 'Desktop', downloads: 'Downloads' };
    const docsBtn = () => aside.querySelector('button');
    const goSel = k => { internal = true; const b = docsBtn(); if (b) b.click(); internal = false; sel = k; sync(); };
    const redraw = () => { const b = $('button.on', aside); internal = true; if (b) b.click(); internal = false; sync(); };
    aside.addEventListener('click', () => { if (!internal) sel = ''; }, true);

    const pathIc = H('span', { class: 'w21-pi' });
    const find = H('input', { type: 'search', 'aria-label': 'Search', placeholder: 'Search', autocomplete: 'off' });
    find.addEventListener('input', () => { const q = find.value.trim().toLowerCase(); $$('.file', files).forEach(f => { f.hidden = !!q && !(f.title || '').toLowerCase().includes(q); }); });
    const addr = H('div', { class: 'w21-addr' },
      ibtn(G.back, 'Back', () => { sel = ''; upBtn.click(); }), ibtn(G.fwd, 'Forward', null), ibtn(G.up, 'Up', () => { sel = ''; upBtn.click(); }),
      ibtn(G.refresh, 'Refresh', () => { redraw(); files.animate([{ opacity: .3 }, { opacity: 1 }], 220); }),
      H('div', { class: 'w21-path' }, pathIc, H('span', { class: 'w21-chev', html: G.chevR }), crumb, H('span', { class: 'w21-chev', html: G.chevR })),
      H('label', { class: 'w21-find' }, find, H('span', { html: G.search })));

    const selected = () => $$('.file.sel', files);
    const inDocs = () => !!(docsBtn() && docsBtn().classList.contains('on'));
    const newFile = () => { const all = A.FS.all(); let n = 'New Text Document.txt', i = 2; while (all[n]) n = `New Text Document (${i++}).txt`; A.FS.save(n, 'text', ''); if (!inDocs()) goSel(''); else redraw(); A.toast('Created ' + n); };
    const delSel = () => {
      const names = selected().map(f => f.title).filter(n => A.FS.all()[n]);
      if (!names.length || !inDocs()) return;
      if (confirm(names.length === 1 ? `Delete ${names[0]}?` : `Delete these ${names.length} items?`)) { names.forEach(n => A.FS.remove(n)); redraw(); }
    };
    const dd = (icon, label) => H('button', { class: 'w21-dd', type: 'button', 'data-menu-host': '', html: icon + `<span>${label}</span>` + G.chevD });
    const drop = (b, items) => { b.onclick = () => { if (b.classList.contains('menu-open')) return A.Menu.closeAll(); const r = b.getBoundingClientRect(); A.Menu.open(items(), r.left, r.bottom + 4, { cls: 'ctx w21-dropdown', from: b }); }; return b; };
    let view = '';
    const setView = v => { view = v; ex.classList.toggle('w21-big', v === 'big'); ex.classList.toggle('w21-small', v === 'small'); vDet.classList.toggle('on', v === 'small'); vTil.classList.toggle('on', v !== 'small'); };
    const newBtn = drop(dd(G.plusC, 'New'), () => [{ label: 'Folder', icon: 'folder', act: newFile }, { sep: true }, { label: 'Text Document', icon: 'doc', act: newFile }]);
    newBtn.classList.add('w21-new');
    const cut = ibtn(G.cut, 'Cut', null, ''), copy = ibtn(G.copy, 'Copy', null, ''), paste = ibtn(G.paste, 'Paste', null, ''), ren = ibtn(G.rename, 'Rename', null, ''), share = ibtn(G.share, 'Share', null, '');
    const del = ibtn(G.del, 'Delete', delSel, '');
    const sortBtn = drop(dd(G.sort, 'Sort'), () => [{ label: 'Name', check: true }, { label: 'Date modified' }, { label: 'Type' }, { label: 'Size' }, { sep: true }, { label: 'Ascending', check: true }, { label: 'Descending' }]);
    const viewBtn = drop(dd(G.view, 'View'), () => [{ label: 'Large icons', check: view === 'big', act: () => setView('big') }, { label: 'Medium icons', check: view === '', act: () => setView('') }, { label: 'Small icons', check: view === 'small', act: () => setView('small') },
      { label: 'List', act: () => setView('small') }, { sep: true }, { label: 'Compact view' }, { label: 'Show', sub: [{ label: 'Navigation pane', check: true }, { label: 'Details pane' }, { label: 'Status bar', check: true }] }]);
    const moreBtn = drop(H('button', { class: 'w21-more', type: 'button', 'data-menu-host': '', 'aria-label': 'See more', title: 'See more', html: G.dots }), () => [
      { label: 'Select all', act: () => { $$('.file', files).forEach(f => f.classList.add('sel')); updSel(); } }, { label: 'Select none', act: () => { selected().forEach(f => f.classList.remove('sel')); updSel(); } },
      { sep: true }, { label: 'Properties', act: () => A.Desk.open('about') }, { label: 'Options', act: () => A.Desk.open('settings') }]);
    const cmd = H('div', { class: 'w21-cmd' }, newBtn, H('i'), cut, copy, paste, ren, share, del, H('i'), sortBtn, viewBtn, H('i'), moreBtn);

    const mine = (k, label, ic, order, act, pinned) => { const b = H('button', { type: 'button', 'data-k': k, class: pinned ? 'w21-pin' : '', style: { order }, html: `<span class="fx-ic">${ic}</span>` }, H('span', {}, label)); b.onclick = act; return b; };
    const nsep = order => H('div', { class: 'w21-nsep', role: 'separator', style: { order } });
    const nav = H('div', { class: 'w21-nav', 'data-sel': '' },
      mine('home', 'Home', C.home, 1, () => goSel('home')), mine('gallery', 'Gallery', C.gallery, 2, () => A.Desk.open('photos')), nsep(3),
      mine('desktop', 'Desktop', C.desktop, 4, () => goSel('desktop'), true), mine('downloads', 'Downloads', C.downloads, 5, () => goSel('downloads'), true),
      mine('pictures', 'Pictures', C.pictures, 7, () => A.Desk.open('photos'), true), mine('music', 'Music', C.music, 8, () => A.Desk.open('music'), true), nsep(9));
    ex.insertBefore(nav, ex.firstChild); nav.append(aside);

    const stItems = H('span'), stSel = H('span');
    const vDet = H('button', { type: 'button', title: 'Details', 'aria-label': 'Details', html: G.details, onclick: () => setView('small') });
    const vTil = H('button', { type: 'button', title: 'Large icons', 'aria-label': 'Large icons', class: 'on', html: G.tiles, onclick: () => setView('') });
    const status = H('div', { class: 'w21-fxstatus' }, stItems, stSel, H('div', { class: 'w21-views' }, vDet, vTil));
    body.prepend(addr, cmd); body.append(status);

    function updSel() {
      const n = selected().length, docs = inDocs();
      stSel.textContent = n ? `${n} item${n > 1 ? 's' : ''} selected` : '';
      [cut, copy, ren, share].forEach(b => { b.disabled = !n; });
      del.disabled = !(n && docs);
    }
    const homeView = H('div', { class: 'w21-homeview' });
    files.before(homeView);
    function drawHome() {
      const sec = (name, ...kids) => {
        const s = H('section', { class: 'w21-sec' });
        const hd = H('button', { type: 'button', class: 'w21-sech', html: G.chevD }, H('span', {}, name));
        hd.onclick = () => s.classList.toggle('w21-shut');
        s.append(hd, H('div', { class: 'w21-secb' }, ...kids)); return s;
      };
      const pick = (b, sel2, act) => e => { $$(sel2 + '.sel', homeView).forEach(x => x.classList.remove('sel')); b.classList.add('sel'); if (e.pointerType && e.pointerType !== 'mouse') act(); };
      const tile = (label, ic, act) => { const b = H('button', { type: 'button', class: 'w21-qa', html: `<span class="w21-qaic">${ic}</span>` }, H('span', {}, H('b', {}, label), H('small', {}, 'Stored locally'))); b.ondblclick = act; b.onclick = pick(b, '.w21-qa', act); return b; };
      const all = A.FS.all(), times = A.store.get('w21-ftimes', {});
      const names = Object.keys(all).sort((a, b) => (times[b] || 0) - (times[a] || 0));
      const recent = names.length ? H('div', { class: 'w21-rlist' }, H('div', { class: 'w21-rrow w21-rhead' }, H('span', {}, 'Name'), H('span', {}, 'Date modified'), H('span', {}, 'File location')),
        names.slice(0, 12).map(n => {
          const img = all[n].type === 'image', act = () => (window.ErrorOSDevice ? ErrorOSDevice.openFile(n, A.Desk.open) : A.Desk.open(img ? 'paint' : 'notepad', n));
          const r = H('button', { type: 'button', class: 'w21-rrow', html: `<span class="w21-rn">${img ? C.pictures : C.docs}<i></i></span>` }, H('span', {}, ago(times[n], true)), H('span', {}, 'Documents'));
          $('i', r).textContent = n; r.ondblclick = act; r.onclick = pick(r, '.w21-rrow', act); return r;
        }))
        : H('p', { class: 'w21-hempty' }, "After you've opened some files, we'll show the most recent ones here.");
      homeView.replaceChildren(
        sec('Quick access', H('div', { class: 'w21-qagrid' }, tile('Desktop', C.desktop, () => goSel('desktop')), tile('Downloads', C.downloads, () => goSel('downloads')),
          tile('Documents', C.docs, () => goSel('')), tile('Pictures', C.pictures, () => A.Desk.open('photos')), tile('Music', C.music, () => A.Desk.open('music')))),
        sec('Favorites', H('p', { class: 'w21-hempty' }, "After you've favorited some files, we'll show them here.")),
        sec('Recent', recent));
    }
    ex._w21redraw = redraw;
    function sync() {
      nav.dataset.sel = sel;
      ex.classList.toggle('w21-homeon', sel === 'home');
      if (sel === 'home') drawHome();
      $$('[data-k]', nav).forEach(b => b.classList.toggle('w21-on', b.dataset.k === sel));
      if (sel && LABEL[sel]) { title.textContent = LABEL[sel]; crumb.textContent = LABEL[sel]; }
      const t = crumb.textContent;
      pathIc.innerHTML = sel ? (C[sel] || C.docs) : t === 'This PC' ? C.pc : t === 'Recycle Bin' ? C.bin : t === 'Applications' ? C.apps : C.docs;
      find.placeholder = 'Search ' + t; find.value = '';
      const n = $$('.file', files).length; stItems.textContent = `${n} item${n === 1 ? '' : 's'}`;
      updSel();
    }
    files.addEventListener('click', () => setTimeout(updSel));
    new MutationObserver(sync).observe(aside, { childList: true });
    sync();
  }

  function dressNotepad(el, body) {
    const np = $('.notepad', body); if (!np || np.dataset.w21) return; np.dataset.w21 = '1';
    const ta = $('textarea', np), [bNew, bSave, bDl] = $$('.toolbar .btn', np);
    const close = () => $('.wbtn.close', el).click();
    const cmd = c => () => { ta.focus(); document.execCommand(c); };
    let z = 1;
    const zEl = H('span', {}, '100%');
    const zoom = d => () => { z = d ? Math.max(.5, Math.min(3, Math.round((z + d) * 10) / 10)) : 1; ta.style.fontSize = (14.7 * z).toFixed(1) + 'px'; zEl.textContent = Math.round(z * 100) + '%'; };
    const paste = async () => { try { const t = await navigator.clipboard.readText(); ta.focus(); document.execCommand('insertText', false, t); } catch { A.toast('Use Ctrl+V to paste'); } };
    const menus = {
      File: () => [{ label: 'New', key: 'Ctrl+N', act: () => bNew.click() }, { label: 'New window', key: 'Ctrl+Shift+N', act: () => A.Desk.open('notepad') }, { label: 'Open...', key: 'Ctrl+O', act: () => A.Desk.open('files') },
        { label: 'Save', key: 'Ctrl+S', act: () => bSave.click() }, { label: 'Save as', key: 'Ctrl+Shift+S', act: () => bSave.click() }, { label: 'Download a copy', act: () => bDl.click() }, { sep: true },
        { label: 'Page setup', disabled: true }, { label: 'Print', key: 'Ctrl+P', disabled: true }, { sep: true }, { label: 'Exit', act: close }],
      Edit: () => [{ label: 'Undo', key: 'Ctrl+Z', act: cmd('undo') }, { sep: true }, { label: 'Cut', key: 'Ctrl+X', act: cmd('cut') }, { label: 'Copy', key: 'Ctrl+C', act: cmd('copy') }, { label: 'Paste', key: 'Ctrl+V', act: paste },
        { label: 'Delete', key: 'Del', act: cmd('delete') }, { sep: true }, { label: 'Select all', key: 'Ctrl+A', act: () => { ta.focus(); ta.select(); } },
        { label: 'Time/Date', key: 'F5', act: () => { ta.focus(); document.execCommand('insertText', false, new Date().toLocaleString()); } }],
      View: () => [{ label: 'Zoom', sub: [{ label: 'Zoom in', key: 'Ctrl+Plus', act: zoom(.1) }, { label: 'Zoom out', key: 'Ctrl+Minus', act: zoom(-.1) }, { label: 'Restore default zoom', key: 'Ctrl+0', act: zoom(0) }] },
        { label: 'Status bar', check: !np.classList.contains('w21-nostatus'), act: () => np.classList.toggle('w21-nostatus') },
        { label: 'Word wrap', check: !np.classList.contains('w21-nowrap'), act: () => np.classList.toggle('w21-nowrap') }],
    };
    const mb = name => {
      const b = H('button', { type: 'button', 'data-menu-host': '' }, name);
      b.onclick = () => { if (b.classList.contains('menu-open')) return A.Menu.closeAll(); const r = b.getBoundingClientRect(); A.Menu.open(menus[name](), r.left, r.bottom + 2, { cls: 'ctx w21-np', from: b }); };
      b.onpointerenter = () => { if (A.Menu.isOpen && $('.w21-npbar .menu-open', np) && !b.classList.contains('menu-open')) b.click(); };
      return b;
    };
    np.prepend(H('div', { class: 'w21-npbar' }, mb('File'), mb('Edit'), mb('View'), H('button', { class: 'w21-gear', type: 'button', 'aria-label': 'Settings', title: 'Settings', html: G.gear, onclick: () => A.Desk.open('settings') })));
    const ln = H('span', {}, 'Ln 1, Col 1');
    const upd = () => { const lines = ta.value.slice(0, ta.selectionStart).split('\n'); ln.textContent = `Ln ${lines.length}, Col ${lines[lines.length - 1].length + 1}`; };
    ['input', 'click', 'keyup', 'select', 'focus'].forEach(ev => ta.addEventListener(ev, upd));
    ta.addEventListener('keydown', e => {
      if (!(e.ctrlKey || e.metaKey)) { if (e.key === 'F5') { e.preventDefault(); document.execCommand('insertText', false, new Date().toLocaleString()); } return; }
      const k = e.key.toLowerCase();
      if (k === 's') { e.preventDefault(); bSave.click(); } else if (k === '=' || k === '+') { e.preventDefault(); zoom(.1)(); } else if (k === '-') { e.preventDefault(); zoom(-.1)(); } else if (k === '0') { e.preventDefault(); zoom(0)(); }
    });
    np.append(H('div', { class: 'w21-npstatus' }, ln, zEl, H('span', {}, 'CRLF'), H('span', {}, 'UTF-8')));
  }

  function dressCalc(el, body) {
    const c = $('.calc', body); if (!c || c.dataset.w21) return; c.dataset.w21 = '1';
    body.prepend(H('div', { class: 'w21-calc-head' }, ibtn(G.menu, 'Open navigation', () => A.toast('Standard mode is the only one here')), H('b', {}, 'Standard'),
      ibtn(G.pinTop, 'Keep on top', () => { el.style.zIndex = 5000; A.toast('Kept on top'); }), ibtn(G.history, 'History', () => A.toast('No history yet'))));
    c.insertBefore(H('div', { class: 'w21-mem', 'aria-hidden': 'true' }, ['MC', 'MR', 'M+', 'M-', 'MS', 'M˅'].map(t => H('button', { type: 'button', disabled: true, tabindex: -1 }, t))), $('.calc-keys', c));
    rebuildCalc(el, c);
    const layer = $('#windows');
    if (innerWidth > 700) { el.style.width = Math.min(322, layer.clientWidth - 20) + 'px'; el.style.height = Math.min(500, layer.clientHeight - 20) + 'px'; }
  }

  function dressSettings(el, body) {
    const s = $('.settings', body); if (!s || s.dataset.w21) return; s.dataset.w21 = '1';
    const layer = $('#windows');
    if (innerWidth > 700) {
      const W = Math.min(900, layer.clientWidth - 20), Ht = Math.min(640, layer.clientHeight - 20);
      Object.assign(el.style, { width: W + 'px', height: Ht + 'px', left: Math.max(10, (layer.clientWidth - W) / 2) + 'px', top: Math.max(10, (layer.clientHeight - Ht) / 2) + 'px' });
    }
    const secs = $$(':scope > section', s);
    const PAGES = [['home', 'Home', C.home, null], ['system', 'System', C.system, [3, 4]], ['bt', 'Bluetooth & devices', C.bt, []], ['net', 'Network & internet', C.net, []],
      ['pers', 'Personalization', C.pers, [0, 1, 5]], ['apps', 'Apps', C.apps, []], ['acct', 'Accounts', C.acct, [2, 6]], ['time', 'Time & language', C.time, []],
      ['game', 'Gaming', C.game, []], ['access', 'Accessibility', C.access, [3]], ['privacy', 'Privacy & security', C.privacy, [4]], ['update', 'Update', C.update, [4]]];
    const h1 = H('h1', {}, 'Personalization');
    const empty = H('div', { class: 'w21-empty', hidden: true }, 'Nothing to change here in ErrorOS yet.');
    const page = H('div', { class: 'w21-spage' }, h1, s, empty);
    const btns = PAGES.map(([k, label, ic]) => H('button', { type: 'button', 'data-k': k, html: ic }, H('span', {}, label)));
    const hist = []; let curK = '';
    const go = (k, push = true) => {
      const P = PAGES.find(p => p[0] === k) || PAGES[4];
      if (push && curK && curK !== P[0]) hist.push(curK);
      curK = P[0]; if (backBtn) backBtn.disabled = !hist.length;
      h1.textContent = P[1];
      btns.forEach(b => b.classList.toggle('on', b.dataset.k === P[0]));
      secs.forEach((sec, i) => { sec.hidden = !(P[3] === null || P[3].includes(i)); });
      empty.hidden = !(P[3] && !P[3].length);
      page.scrollTop = 0;
    };
    btns.forEach(b => { b.onclick = () => go(b.dataset.k); });
    const q = H('input', { type: 'search', placeholder: 'Find a setting', 'aria-label': 'Find a setting', autocomplete: 'off' });
    q.addEventListener('input', () => { const v = q.value.trim().toLowerCase(); btns.forEach(b => { b.hidden = !!v && !b.textContent.toLowerCase().includes(v); }); });
    q.addEventListener('keydown', e => { if (e.key === 'Enter') { const b = btns.find(x => !x.hidden); if (b) b.click(); } });
    const name = A.store.get('userName', 'User');
    const nav = H('nav', { class: 'w21-snav', 'aria-label': 'Settings pages' },
      H('div', { class: 'w21-suser' }, H('span', { class: 'w21-av', html: AVATAR }), H('div', {}, H('b', {}, name), H('small', {}, 'Local account'))),
      H('label', { class: 'w21-ssearch' }, q, H('span', { html: G.search })), btns);
    body.replaceChildren(nav, page);
    const backBtn = settingsBack(el, () => { if (hist.length) go(hist.pop(), false); });
    go('pers');
  }

  function dressWindow(d) {
    const { app, el, body } = d;
    el.classList.add('w21-new'); setTimeout(() => el.classList.remove('w21-new'), 420);
    if (board && !board.hidden) widgets(false);
    setTimeout(() => { const t = $('#tasks .task.active'); if (t && innerWidth <= 700) t.scrollIntoView({ inline: 'nearest', block: 'nearest' }); }, 30);
    $$('.wbtn', el).forEach(b => { b.title = b.getAttribute('aria-label') === 'Maximise' ? 'Maximize' : b.getAttribute('aria-label') === 'Minimise' ? 'Minimize' : b.getAttribute('aria-label'); });
    try {
      if (app === 'files' || app === 'computer' || app === 'trash') dressFiles(el, body, app);
      else if (app === 'notepad') dressNotepad(el, body);
      else if (app === 'calc') dressCalc(el, body);
      else if (app === 'browser') dressBrowser(el, body);
      else if (app === 'terminal') dressTerm(el, body);
      else if (app === 'settings') dressSettings(el, body);
      if (app === 'notepad' || app === 'paint') noteFile(el);
    } catch (err) { console.warn('2021 window dressing skipped', err); }
  }

  /* ---------------- relative times, as in Start > Recommended and Explorer > Recent ---------------- */
  function ago(t, long) {
    if (!t) return long ? 'Recently' : 'Recently added';
    const d = new Date(t), now = new Date(), s = (now - d) / 1000;
    const hm = d.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' });
    if (s < 60) return 'Just now';
    if (s < 3600) return Math.floor(s / 60) + 'm ago';
    if (d.toDateString() === now.toDateString()) return Math.floor(s / 3600) + 'h ago';
    const y = new Date(now); y.setDate(now.getDate() - 1);
    if (d.toDateString() === y.toDateString()) return 'Yesterday at ' + hm;
    return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' }) + (long ? ' ' + hm : '');
  }
  function noteFile(el) {
    setTimeout(() => {
      const t = ($('.title', el) || {}).textContent || '', all = A.FS.all();
      const n = Object.keys(all).find(k => t.includes(k)); if (!n) return;
      const times = A.store.get('w21-ftimes', {}); times[n] = Date.now(); A.store.set('w21-ftimes', times);
    }, 60);
  }

  /* ---------------- title-bar tabs (Explorer, Terminal, Browser) ---------------- */
  function addTab(el, label, plus, extra) {
    const bar = $('.titlebar', el), icon = $(':scope > svg', bar), title = $('.title', bar), wb = $('.wbtns', bar);
    el.classList.add('w21-tabbed');
    if (label) title.textContent = label;
    const tab = H('div', { class: 'w21-tab' }); if (icon) tab.append(icon);
    tab.append(title, H('button', { class: 'w21-tabx', type: 'button', 'aria-label': 'Close tab', title: 'Close tab', html: G.x, onpointerdown: stop, ondblclick: stop, onclick: () => $('.wbtn.close', el).click() }));
    bar.insertBefore(tab, wb);
    bar.insertBefore(H('button', { class: 'w21-tabplus', type: 'button', 'aria-label': 'New tab', title: 'New tab', html: G.plus, onpointerdown: stop, ondblclick: stop, onclick: plus }), wb);
    if (extra) { extra.addEventListener('pointerdown', stop); extra.addEventListener('dblclick', stop); bar.insertBefore(extra, wb); }
    return title;
  }

  /* ---------------- Browser: the start page uses generic names; tab in the title bar; icon buttons ---------------- */
  const CLEAN = s => String(s).replace(/A random [^<]*?article/, 'A random encyclopedia article').replace(/>[^<]*Map<\/a>/i, '>Open world map</a>')
    .replace(/>Old games[^<]*</, '>Old games archive<');
  function dressBrowser(el, body) {
    const br = $('.browser', body); if (!br || br.dataset.w21) return; br.dataset.w21 = '1';
    const fr = $('iframe', br), tb = $('.toolbar', br), url = $('input', tb), form = $('form', tb);
    const HOME = CLEAN(fr.getAttribute('srcdoc') || '');
    if (HOME) fr.srcdoc = HOME;
    const title = addTab(el, 'Start page', () => A.Desk.open('browser'));
    /* a history of its own: the frame's history would walk the whole page back */
    let page = '', backS = [], fwdS = [];
    const label = u => { try { return new URL(u).hostname.replace(/^www\./, ''); } catch { return u; } };
    const load = u => { page = u; if (!u) { fr.removeAttribute('src'); fr.srcdoc = HOME; url.value = ''; title.textContent = 'Start page'; } else { fr.removeAttribute('srcdoc'); fr.src = u; url.value = u; title.textContent = label(u); } };
    const goHome = () => { if (page) { backS.push(page); fwdS = []; } load(''); };
    const hist = f => () => { const from = f === 'back' ? backS : fwdS, to = f === 'back' ? fwdS : backS; if (!from.length) return; to.push(page); load(from.pop()); };
    const shared = tb.firstElementChild; // the shared home button: replaced by the Fluent set
    shared.replaceWith(ibtn(G.back, 'Back', hist('back')), ibtn(G.fwd, 'Forward', hist('forward')),
      ibtn(G.refresh, 'Refresh', () => { if (fr.getAttribute('src')) fr.src = fr.getAttribute('src'); else fr.srcdoc = HOME; }), ibtn(G.homeL, 'Home', goHome));
    const nt = tb.lastElementChild; if (nt && nt !== form) { nt.classList.add('w21-nb', 'w21-ext'); nt.title = 'New tab'; nt.setAttribute('aria-label', nt.title); nt.innerHTML = G.ext; }
    form.addEventListener('submit', () => setTimeout(() => { if (url.value && url.value !== page) { backS.push(page); fwdS = []; page = url.value; title.textContent = label(page); } }));
  }

  /* ---------------- Terminal: tab strip and a PS-style prompt ---------------- */
  function dressTerm(el, body) {
    const t = $('.term', body); if (!t || t.dataset.w21) return; t.dataset.w21 = '1';
    const P = 'PS C:\\Users\\User> ', OLD = 'deskera ~ $ ';
    const pr = $('.term-line > span', t); if (pr && pr.textContent === OLD) pr.textContent = P;
    const out = t.firstElementChild;
    const fix = n => { if (n.nodeType === 1 && n.textContent.startsWith(OLD)) n.textContent = P + n.textContent.slice(OLD.length); };
    $$(':scope > div', out).forEach(fix);
    new MutationObserver(ms => ms.forEach(m => m.addedNodes.forEach(fix))).observe(out, { childList: true });
    const dd = H('button', { class: 'w21-tabdd', type: 'button', 'aria-label': 'Open a new tab', title: 'Open a new tab', 'data-menu-host': '', html: G.chevD });
    dd.onclick = () => { if (dd.classList.contains('menu-open')) return A.Menu.closeAll(); const r = dd.getBoundingClientRect();
      A.Menu.open([{ label: 'Terminal', key: 'Ctrl+Shift+1', icon: 'terminal', act: () => A.Desk.open('terminal') }, { sep: true }, { label: 'Settings', key: 'Ctrl+,', icon: G.gear, act: () => A.Desk.open('settings') }, { label: 'About', icon: 'about', act: () => A.Desk.open('about') }], r.left, r.bottom + 2, { cls: 'ctx w21-dropdown', from: dd }); };
    const title = $('.titlebar .title', el);
    addTab(el, title && title.textContent === 'Run' ? 'Run' : 'Terminal', () => A.Desk.open('terminal'), dd);
  }

  /* ---------------- Explorer: Win11 context menus for files and for the empty area ---------------- */
  let clip = null;
  function fxRedraw(win) { const ex = $('.explorer', win); if (ex && ex._w21redraw) ex._w21redraw(); }
  function fileMenu(f, x, y) {
    const win = f.closest('.window'), name = f.title, all = A.FS.all(), doc = all[name];
    f.click();
    const open = () => f.dispatchEvent(new MouseEvent('dblclick', { bubbles: true }));
    const rename = () => {
      const nn = (prompt('Rename', name) || '').trim(); if (!nn || nn === name) return;
      const cur = A.FS.all(); if (cur[nn]) return A.toast('There is already a file with that name');
      A.FS.save(nn, doc.type, doc.data); A.FS.remove(name); fxRedraw(win);
    };
    const del = () => { A.FS.remove(name); fxRedraw(win); };
    const row = [['Cut', G.cut, () => { clip = { name, cut: true }; f.classList.add('w21-cut'); }], ['Copy', G.copy, () => { clip = { name, cut: false }; }],
      ['Rename', G.rename, rename], ['Share', G.share, () => A.toast('Nearby sharing is off')], ['Delete', G.del, del]];
    const items = [{ label: 'Open', icon: G.open, key: 'Enter', act: open }];
    if (doc) items.push({ label: 'Open with', icon: G.openWith, sub: [{ label: 'Notepad', icon: 'notepad', act: () => A.Desk.open('notepad', name), disabled: doc.type === 'image' }, { label: 'Paint', icon: 'paint', act: () => A.Desk.open('paint', name), disabled: doc.type !== 'image' }] });
    items.push({ sep: true }, { label: 'Compress to ZIP file', icon: G.zip, disabled: true }, { label: 'Copy as path', icon: G.path, key: 'Ctrl+Shift+C', act: () => { const p = `"C:\\Users\\User\\${doc ? 'Documents\\' : ''}${name}"`; navigator.clipboard && navigator.clipboard.writeText(p).catch(() => {}); A.toast('Copied ' + p); } },
      { label: 'Properties', icon: G.info, key: 'Alt+Enter', act: () => A.toast(doc ? `${name}: ${(doc.data || '').length.toLocaleString()} bytes, in Documents` : name) }, { sep: true }, { label: 'Show more options', icon: G.open, act: () => A.toast('These are all the options') });
    const m = A.Menu.open(items, x, y, { cls: 'ctx w21-filectx' });
    m.prepend(H('div', { class: 'w21-iconrow' }, row.map(([label, ic, act]) =>
      H('button', { type: 'button', title: label, 'aria-label': label, html: ic, disabled: doc ? null : true, onclick: e => { e.stopPropagation(); A.Menu.closeAll(); act(); } }))));
    const r = m.getBoundingClientRect();
    if (r.bottom > innerHeight - 4) m.style.top = Math.max(4, innerHeight - r.height - 4) + 'px';
  }
  function areaMenu(win, x, y) {
    const ex = $('.explorer', win), docs = ex && $('aside button', ex), inDocs = docs && docs.classList.contains('on') && !ex.classList.contains('w21-homeon');
    const paste = () => {
      const all = A.FS.all(), src = clip && all[clip.name]; if (!src) return;
      if (clip.cut) { clip = null; fxRedraw(win); return; }
      const dot = clip.name.lastIndexOf('.'), base = dot > 0 ? clip.name.slice(0, dot) : clip.name, ext = dot > 0 ? clip.name.slice(dot) : '';
      let n = `${base} - Copy${ext}`, i = 2; while (all[n]) n = `${base} - Copy (${i++})${ext}`;
      A.FS.save(n, src.type, src.data); fxRedraw(win);
    };
    const newDoc = () => { const btn = $('.w21-new', win); if (btn) { btn.click(); setTimeout(() => { const t = $$('.menu-list .menu-item').find(b => b.textContent.includes('Text Document')); if (t) t.click(); }, 0); } };
    const view = $$('.w21-cmd .w21-dd', win)[2];
    A.Menu.open([{ label: 'View', icon: G.view, act: () => view && view.click() }, { label: 'Sort by', icon: G.sort, sub: [{ label: 'Name', check: true }, { label: 'Date modified' }, { label: 'Type' }, { label: 'Size' }] },
      { label: 'Group by', icon: G.details, sub: [{ label: '(None)', check: true }, { label: 'Name' }, { label: 'Type' }] }, { sep: true },
      { label: 'Undo', key: 'Ctrl+Z', icon: G.undo, disabled: true }, { label: 'Paste', icon: G.paste, key: 'Ctrl+V', disabled: !(clip && inDocs), act: paste },
      { label: 'New', icon: G.plusC, disabled: !inDocs, act: newDoc }, { sep: true }, { label: 'Properties', icon: G.info, key: 'Alt+Enter', act: () => A.Desk.open('about') },
      { label: 'Open in Terminal', icon: G.terminal, act: () => A.Desk.open('terminal') }, { sep: true }, { label: 'Show more options', icon: G.open, act: () => A.toast('These are all the options') }], x, y, { cls: 'ctx' });
  }

  /* ---------------- Calculator: the Standard keypad (6 rows of 4) with its own engine ---------------- */
  function rebuildCalc(el, c) {
    const scr = $('.calc-screen', c), old = $('.calc-keys', c); if (!scr || !old) return;
    const expr = H('div', { class: 'w21-expr', 'aria-hidden': 'true' });
    scr.before(expr);
    let cur = '0', prev = null, op = null, fresh = true, err = false, ex = '';
    const disp = v => { const s = String(v); if (/e/.test(s) || err) return s; const [i, d] = s.split('.'); return i.replace(/\B(?=(\d{3})+(?!\d))/g, ',') + (d !== undefined ? '.' + d : ''); };
    const num = v => String(+(+v).toPrecision(15));
    const show = () => { scr.textContent = err ? cur : disp(cur.replace(/^(-?)(\d{17,})/, (m0, a, b) => a + Number(b).toExponential(9))); scr.classList.toggle('w21-long', scr.textContent.length > 11); expr.textContent = ex; };
    const calc = (a, b, o) => ({ '+': a + b, '−': a - b, '×': a * b, '÷': b === 0 ? NaN : a / b })[o];
    const fail = msg => { cur = msg; err = true; prev = op = null; fresh = true; };
    const pend = () => (op != null ? `${disp(num(prev))} ${op} ` : '');
    const unary = (label, f) => { const v = Number(cur), r = f(v); ex = pend() + `${label}(${disp(num(v))})`; if (!isFinite(r)) return fail(label === '1/' ? 'Cannot divide by zero' : 'Invalid input'); cur = num(r); fresh = true; };
    const press = k => {
      if (err && !['CE', 'C'].includes(k)) { if (/^[\d.]$/.test(k)) { err = false; cur = '0'; ex = ''; } else return; }
      if (/^\d$/.test(k)) { if (fresh || cur === '0') cur = k; else if (cur.replace(/[-.]/g, '').length < 16) cur += k; fresh = false; }
      else if (k === '.') { if (fresh) { cur = '0.'; fresh = false; } else if (!cur.includes('.')) cur += '.'; }
      else if (k === 'CE') { cur = '0'; fresh = true; if (err) { err = false; ex = ''; } }
      else if (k === 'C') { cur = '0'; prev = op = null; fresh = true; err = false; ex = ''; }
      else if (k === '⌫') { if (!fresh) cur = cur.length > 1 && !/^-\d$/.test(cur) ? cur.slice(0, -1) : '0'; }
      else if (k === '±') { if (cur !== '0') cur = cur.startsWith('-') ? cur.slice(1) : '-' + cur; }
      else if (k === '%') { cur = num(prev != null ? prev * Number(cur) / 100 : 0); ex = pend() + disp(cur); fresh = true; }
      else if (k === '1/x') unary('1/', v => 1 / v);
      else if (k === 'x²') unary('sqr', v => v * v);
      else if (k === '√') unary('√', v => (v < 0 ? NaN : Math.sqrt(v)));
      else if (k === '=') {
        if (op == null) { ex = disp(num(cur)) + ' ='; fresh = true; }
        else { const b = Number(cur), r = calc(prev, b, op); ex = `${disp(num(prev))} ${op} ${disp(num(b))} =`; if (!isFinite(r)) fail(op === '÷' ? 'Cannot divide by zero' : 'Overflow'); else { cur = num(r); prev = op = null; fresh = true; } }
      } else {
        if (op != null && !fresh) { const r = calc(prev, Number(cur), op); if (!isFinite(r)) { fail('Cannot divide by zero'); show(); return; } cur = num(r); }
        prev = Number(cur); op = k; fresh = true; ex = `${disp(num(prev))} ${op}`;
      }
      show();
    };
    const BS = S('<path d="M5.6 3.5h7.4a1.5 1.5 0 0 1 1.5 1.5v6a1.5 1.5 0 0 1-1.5 1.5H5.6L1.5 8z"/><path d="M7.5 6l4 4M11.5 6l-4 4"/>');
    const K = [['%', '%'], ['CE', 'CE'], ['C', 'C'], ['⌫', BS, 'Backspace'], ['1/x', '<sup>1</sup>/<i>x</i>', 'Reciprocal'], ['x²', '<i>x</i><sup>2</sup>', 'Square'], ['√', '<sup>2</sup>√<i>x</i>', 'Square root'], ['÷', '÷'],
      ['7'], ['8'], ['9'], ['×', '×'], ['4'], ['5'], ['6'], ['−', '−'], ['1'], ['2'], ['3'], ['+', '+'], ['±', '<sup>+</sup>/<sub>−</sub>', 'Positive negative'], ['0'], ['.'], ['=', '=']];
    const keys = H('div', { class: 'calc-keys w21-keys' }, K.map(([k, html, label]) => H('button', { type: 'button', class: 'btn' + (/^[\d.±]$/.test(k) ? ' w21-num' : '') + (k === '=' ? ' eq' : ''), 'aria-label': label || k, html: html || k, onclick: () => press(k) })));
    old.replaceWith(keys);
    el.addEventListener('keydown', e => {
      if (e.ctrlKey || e.metaKey || e.altKey || e.target.closest('input, textarea')) return;
      const map = { '*': '×', '/': '÷', '-': '−', '+': '+', Enter: '=', '=': '=', Escape: 'C', Backspace: '⌫', Delete: 'CE', '.': '.', ',': '.', '%': '%', r: '1/x', q: 'x²', '@': '√', F9: '±' };
      const k = /^\d$/.test(e.key) ? e.key : map[e.key];
      e.stopImmediatePropagation();
      if (!k) return;
      e.preventDefault(); press(k);
      const b = $$('.btn', keys)[K.findIndex(x => x[0] === k)]; if (b) { b.classList.add('w21-hit'); setTimeout(() => b.classList.remove('w21-hit'), 110); }
    }, true);
    show();
  }

  /* ---------------- Widgets board ---------------- */
  let board = null;
  function widgets(open) {
    if (!board) {
      const hhmm = H('b', { class: 'w21-wtime' });
      const wx = $('#tb-widgets .tbw-txt'), temp = wx ? $('b', wx).textContent : '21°C', cond = wx ? $('span', wx).textContent : 'Sunny';
      const card = (cls, head, ...kids) => H('section', { class: 'w21-wcard ' + cls }, H('header', {}, H('span', {}, head), H('button', { type: 'button', class: 'w21-wmore', 'aria-label': 'More options', html: G.dots })), ...kids);
      const days = ['Today', 'Thu', 'Fri', 'Sat', 'Sun'], hi = [21, 19, 17, 20, 22];
      const d = new Date();
      board = H('section', { class: 'w21-widgets', 'aria-label': 'Widgets', hidden: true },
        H('div', { class: 'w21-whead' }, hhmm, H('label', { class: 'w21-wsearch' }, H('span', { html: G.search }), H('input', { type: 'search', placeholder: 'Search the web', 'aria-label': 'Search the web' })),
          H('button', { type: 'button', class: 'w21-ibtn', title: 'Add widgets', 'aria-label': 'Add widgets', html: G.plus, onclick: () => A.toast('More widgets are coming to ErrorOS') }),
          H('button', { type: 'button', class: 'w21-wav', title: 'Account', 'aria-label': 'Account', html: AVATAR })),
        H('div', { class: 'w21-wgrid' },
          card('w21-wweather', 'Weather', H('div', { class: 'w21-wnow' }, H('span', { html: WEATHER }), H('b', {}, temp), H('span', {}, cond)),
            H('small', {}, 'Your location'),
            H('div', { class: 'w21-wdays' }, days.map((dd, i) => H('div', {}, H('small', {}, dd), H('span', { html: WEATHER }), H('b', {}, hi[i] + '°'), H('small', {}, hi[i] - 8 + '°')))),
            H('button', { type: 'button', class: 'w21-wlink', onclick: () => { widgets(false); A.Desk.open('weather'); } }, 'See full forecast')),
          card('w21-wcal', 'Calendar', H('b', { class: 'w21-wday' }, d.getDate()), H('span', {}, d.toLocaleDateString(undefined, { weekday: 'long' }) + ', ' + d.toLocaleDateString(undefined, { month: 'long', year: 'numeric' })),
            H('p', {}, 'Nothing else planned. Enjoy the day.'), H('button', { type: 'button', class: 'w21-wlink', onclick: () => { widgets(false); A.Desk.open('calendar'); } }, 'Open calendar')),
          card('w21-wphotos', 'Photos', H('div', { class: 'w21-wpic' }), H('button', { type: 'button', class: 'w21-wlink', onclick: () => { widgets(false); A.Desk.open('photos'); } }, 'See all photos')),
          card('w21-wtodo', 'To Do', H('ul', {}, ['Try every era', 'Snap two windows side by side', 'Write something in Notepad'].map(t => H('li', {}, H('i'), t)))),
          card('w21-wtips', 'Tips', H('b', {}, 'Snap your windows'), H('p', {}, 'Hover over the maximize button to pick a layout, or drag a window to the edge of the screen.'))));
      document.body.append(board);
      const tick = () => { hhmm.textContent = new Date().toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' }); };
      tick(); setInterval(tick, 15000);
    }
    const want = open === undefined ? board.hidden : open;
    if (want === !board.hidden) return;
    if (want) { A.Desk.closeFlyouts(); A.Menu.closeAll(); board.hidden = false; board.classList.remove('w21-out'); void board.offsetWidth; board.classList.add('w21-in'); }
    else { board.classList.remove('w21-in'); board.classList.add('w21-out'); setTimeout(() => { if (board.classList.contains('w21-out')) board.hidden = true; }, 180); }
    const b = $('#tb-widgets'); if (b) b.classList.toggle('on-open', want);
  }

  /* ---------------- taskbar menus: jump lists and the empty-area menu ---------------- */
  function taskbarMenu(e) {
    const t = e.target.closest('.pin, .task');
    let m;
    if (t) {
      const id = t.dataset.app, app = A.APPS[id]; if (!app) return;
      const wins = [...A.Desk.wins.values()].filter(w => w.app === id);
      const pin = $(`#dock-pins .pin[data-app="${id}"]`);
      const pinned = pin && !pin.classList.contains('w21-unpinned');
      const items = [{ label: app.name, icon: id, act: () => A.Desk.open(id) }];
      if (pin) items.push({ label: pinned ? 'Unpin from taskbar' : 'Pin to taskbar', icon: pinned ? G.unpin : G.pinL, act: () => { pin.classList.toggle('w21-unpinned', pinned); savePins(); } });
      if (wins.length) items.push({ label: wins.length > 1 ? 'Close all windows' : 'Close window', icon: G.x, act: () => wins.forEach(w => { const c = $('.wbtn.close', w.el); if (c) c.click(); }) });
      m = A.Menu.open(items, 0, 0, { cls: 'ctx w21-jump' });
      const r = t.getBoundingClientRect(), mr = m.getBoundingClientRect();
      m.style.left = Math.max(4, Math.min(innerWidth - mr.width - 4, r.left + r.width / 2 - mr.width / 2)) + 'px';
    } else {
      m = A.Menu.open([{ label: 'Task Manager', icon: G.taskmgr, act: () => A.Desk.open('terminal') }, { label: 'Taskbar settings', icon: G.gear, act: () => A.Desk.open('settings') }], e.clientX, 0, { cls: 'ctx w21-jump' });
    }
    m.style.top = Math.max(4, innerHeight - 48 - 12 - m.offsetHeight) + 'px';
    m.classList.add('w21-up');
  }
  function savePins() { A.store.set('w21-unpinned', $$('#dock-pins .pin.w21-unpinned').map(p => p.dataset.app)); }
  function loadPins() { const u = A.store.get('w21-unpinned', []); $$('#dock-pins .pin').forEach(p => p.classList.toggle('w21-unpinned', u.includes(p.dataset.app))); }

  /* ---------------- tray overflow: a small grid of hidden icons ---------------- */
  let over = null;
  function overflow(open) {
    const chev = $('.tray-chev');
    if (!over) {
      const cell = (label, ic, act) => H('button', { type: 'button', class: 'w21-ovc', title: label, 'aria-label': label, html: ic, onclick: () => { overflow(false); act(); } });
      over = H('div', { class: 'w21-overflow', role: 'menu', hidden: true },
        cell('ErrorOS', '<i class="w21-ovmark"></i>', () => A.Desk.open('about')), cell('Settings', G.gear, () => A.Desk.open('settings')),
        cell('Bluetooth devices', G.btL, () => A.Desk.toggleFly('#qs-panel', $('#tray-icons'))), cell('Safely remove hardware', G.usb, () => A.toast('No devices to eject')),
        cell('Security', G.shield, () => A.toast('No actions needed')), cell('Photos', G.cloud, () => A.Desk.open('photos')), cell('Change era', G.brush, () => A.showPicker()));
      document.body.append(over);
    }
    const want = open === undefined ? over.hidden : open;
    over.hidden = !want; if (chev) chev.classList.toggle('on-open', want);
    if (want) {
      A.Desk.closeFlyouts(); A.Menu.closeAll();
      const r = chev.getBoundingClientRect(), w = over.offsetWidth;
      over.style.left = Math.max(4, Math.min(innerWidth - w - 4, r.left + r.width / 2 - w / 2)) + 'px';
    }
  }

  /* ---------------- double-click a maximised title bar: only tear off after a real drag ---------------- */
  function holdTearOff(e) {
    if (e.__w21 || e.button || innerWidth <= 700) return;
    const bar = e.target.closest('.window.maximized > .titlebar, .window.snapped > .titlebar');
    if (!bar || e.target.closest('.wbtn, .w21-tabx, .w21-tabplus, .w21-tabdd, .w21-back')) return;
    e.stopImmediatePropagation();
    const win = bar.parentElement, w = [...A.Desk.wins.values()].find(x => x.el === win); if (w) A.Desk.focus(w.id);
    const sx = e.clientX, sy = e.clientY, pid = e.pointerId;
    const mv = ev => {
      if (Math.hypot(ev.clientX - sx, ev.clientY - sy) <= 4) return;
      cleanup();
      const pe = new PointerEvent('pointerdown', { bubbles: true, cancelable: true, clientX: ev.clientX, clientY: ev.clientY, pointerId: pid, pointerType: ev.pointerType, button: 0, buttons: 1, isPrimary: true });
      pe.__w21 = true;
      try { bar.dispatchEvent(pe); } catch { /* the pointer went away */ }
    };
    const cleanup = () => { removeEventListener('pointermove', mv, true); removeEventListener('pointerup', cleanup, true); removeEventListener('pointercancel', cleanup, true); };
    addEventListener('pointermove', mv, true); addEventListener('pointerup', cleanup, true); addEventListener('pointercancel', cleanup, true);
  }

  /* ---------------- Settings: back button in the title bar ---------------- */
  function settingsBack(el, back) {
    const bar = $('.titlebar', el); if (!bar || $('.w21-back', bar)) return;
    const b = H('button', { type: 'button', class: 'w21-back', title: 'Back', 'aria-label': 'Back', html: G.back, onpointerdown: stop, ondblclick: stop, onclick: back });
    bar.prepend(b); el.classList.add('w21-hasback');
    return b;
  }

  /* ---------------- shutdown screen parts (hidden inline, so other eras never see them) ---------------- */
  function dressShutdown() {
    const sd = $('#shutdown'); if (!sd || $('.w21-sd', sd)) return;
    sd.prepend(H('div', { class: 'w21-sd', style: { display: 'none' }, 'aria-hidden': 'true' },
      H('div', { class: 'w21-spin' }, H('i'), H('i'), H('i'), H('i'), H('i')), H('b', {}, 'Shutting down')));
  }

  function installOnce() {
    if (window.__era_2021) return; window.__era_2021 = true;
    const sm = $('#start-menu');
    new MutationObserver(() => { if (on()) dressStart(); }).observe(sm, { childList: true });
    let shownAt = 0;
    new MutationObserver(muts => {
      if (!on()) return;
      for (const mu of muts) {
        if (mu.attributeName === 'hidden') { if (!sm.hidden) shownAt = performance.now(); continue; }
        if (mu.oldValue === 'all' && sm.dataset.view === 'pinned' && performance.now() - shownAt > 60) {
          sm.classList.remove('w21-back'); void sm.offsetWidth; sm.classList.add('w21-back');
          setTimeout(() => sm.classList.remove('w21-back'), 360);
        }
      }
    }).observe(sm, { attributes: true, attributeFilter: ['data-view', 'hidden'], attributeOldValue: true });
    new MutationObserver(muts => {
      if (!on()) return;
      for (const mu of muts) for (const n of mu.addedNodes) if (n.nodeType === 1 && n.classList.contains('menu-list')) dressMenu(n);
    }).observe(document.body, { childList: true });
    document.addEventListener('deskera:window', e => { if (on() && e.detail) dressWindow(e.detail); });
    /* right-click: Explorer files and empty area, taskbar jump lists */
    document.addEventListener('contextmenu', e => {
      if (!on()) return;
      const fwin = e.target.closest('.window[data-app="files"], .window[data-app="computer"], .window[data-app="trash"]');
      if (fwin && e.target.closest('.explorer .fx-main')) {
        e.preventDefault(); e.stopPropagation(); A.Desk.closeFlyouts();
        const f = e.target.closest('.file');
        if (f) fileMenu(f, e.clientX, e.clientY); else areaMenu(fwin, e.clientX, e.clientY);
        return;
      }
      if (e.target.closest('#taskbar') && !e.target.closest('#tray, #start-btn')) { e.preventDefault(); e.stopPropagation(); A.Desk.closeFlyouts(); taskbarMenu(e); }
    }, true);
    /* widgets board and tray overflow replace the shared handlers in this era only */
    document.addEventListener('click', e => {
      if (!on()) return;
      if (e.target.closest('#tb-widgets')) { e.stopPropagation(); widgets(); return; }
      if (e.target.closest('.tray-chev')) { e.stopPropagation(); overflow(); }
    }, true);
    let hoverT = 0;
    document.addEventListener('pointerover', e => {
      if (!on() || e.pointerType !== 'mouse') return;
      const b = e.target.closest('#tb-widgets');
      clearTimeout(hoverT); if (b && (!board || board.hidden)) hoverT = setTimeout(() => { if (b.matches(':hover')) widgets(true); }, 450);
    });
    document.addEventListener('pointerdown', e => {
      if (!on()) return;
      if (board && !board.hidden && !e.target.closest('.w21-widgets, #tb-widgets')) widgets(false);
      if (over && !over.hidden && !e.target.closest('.w21-overflow, .tray-chev')) overflow(false);
    });
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && on()) { if (board && !board.hidden) widgets(false); if (over && !over.hidden) overflow(false); } });
    document.addEventListener('pointerdown', e => { if (on()) { const ok = !e.__w21 && e.target.closest && e.target.closest('.window.maximized > .titlebar, .window.snapped > .titlebar'); if (ok && !e.button && innerWidth > 700 && !e.target.closest('.wbtn, .w21-tabx, .w21-tabplus, .w21-tabdd, .w21-back')) { A.Menu.closeAll(); A.Desk.closeFlyouts(); } holdTearOff(e); } }, true);
    setInterval(() => { if (on()) calDate(); }, 30000);
  }

  (window.DeskEraHooks = window.DeskEraHooks || {})[ID] = {
    boot(api) { A = api; },
    desk(api) {
      A = api;
      installOnce();
      dressTaskbar(); dressStart(); dressQS(); dressCal(); dressShutdown();
      $$('.notif-card .nc-body span').forEach(sp => { if (/shade/.test(sp.textContent)) sp.textContent = 'Every era is real to use: open apps, drag and snap windows, try Start and quick settings.'; });
      if (board) widgets(false); if (over) overflow(false);
    },
  };
})();
