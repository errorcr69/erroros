/* ErrorOS era 2015 "Flat": hooks that dress the shared parts like the 2015-2019 flat desktop
   (dark taskbar, light windows, live tiles, ribbon file manager, action centre).
   Everything is idempotent; document-level listeners are added once and check the era is active. */
(() => {
  const ID = '2015';
  const on = () => document.body.classList.contains('era-' + ID);
  let A = null;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const H = (...a) => A.h(...a);
  /* Thin line glyphs (MDL2-like weight) on a 16px grid; stroked with currentColor by the era CSS. */
  const S = (body, vb = '0 0 16 16') => `<svg class="g10" viewBox="${vb}" aria-hidden="true">${body}</svg>`;
  const G = {
    search: S('<circle cx="9.5" cy="6.5" r="4.5"/><path d="M6.3 9.7L1.5 14.5"/>'),
    taskview: S('<rect x="1.5" y="3.5" width="9" height="9"/><path d="M12.5 3.5v9M14.5 5v6"/>'),
    chevUp: S('<path d="M3.5 10.5L8 6l4.5 4.5"/>'),
    chevDown: S('<path d="M3.5 6L8 10.5 12.5 6"/>'),
    chevR: S('<path d="M6 3.5L10.5 8 6 12.5"/>'),
    net: S('<rect x="2" y="2.5" width="12" height="8.5"/><path d="M8 11v2.5M4.5 13.5h7"/>'),
    wifi: S('<path d="M1 6.2a10 10 0 0 1 14 0M3.2 8.6a7 7 0 0 1 9.6 0M5.4 11a4 4 0 0 1 5.2 0"/><circle cx="8" cy="13.4" r=".9" fill="currentColor" stroke="none"/>'),
    vol: S('<path d="M1.5 6h2.8L8 2.8v10.4L4.3 10H1.5z"/><path d="M10.4 5.6a3.4 3.4 0 0 1 0 4.8M12.2 3.8a6 6 0 0 1 0 8.4"/>'),
    ac: S('<path d="M1.5 2.5h13v9H9.6L6.5 14.3V11.5h-5z"/>'),
    acOn: S('<path d="M1.5 2.5h13v9H9.6L6.5 14.3V11.5h-5z"/><path d="M4 5.3h8M4 7.3h8M4 9.3h5"/>'),
    back: S('<path d="M14 8H2.5M7 3.5L2.5 8 7 12.5"/>'),
    fwd: S('<path d="M2 8h11.5M9 3.5L13.5 8 9 12.5"/>'),
    up: S('<path d="M8 14V2.5M3.5 7L8 2.5 12.5 7"/>'),
    refresh: S('<path d="M13.5 8A5.5 5.5 0 1 1 11.8 4"/><path d="M12.5 1.5V4.5H9.5"/>'),
    help: S('<circle cx="8" cy="8" r="6.5"/><path d="M6.2 6.2a1.9 1.9 0 1 1 2.6 1.7c-.5.3-.8.7-.8 1.3v.6"/><circle cx="8" cy="11.6" r=".5" fill="currentColor"/>'),
    star: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 1.2l2 4.3 4.7.5-3.5 3.2 1 4.6L8 11.4l-4.2 2.4 1-4.6L1.3 6l4.7-.5z" fill="#1a8ce8"/></svg>',
    hamb: S('<path d="M2 4h12M2 8h12M2 12h12"/>'),
    gear: S('<circle cx="8" cy="8" r="2.3"/><path d="M6.9 1.5h2.2l.4 1.9 1.4.8 1.8-.6 1.1 1.9-1.4 1.3v1.6l1.4 1.3-1.1 1.9-1.8-.6-1.4.8-.4 1.9H6.9l-.4-1.9-1.4-.8-1.8.6-1.1-1.9L3.6 8.8V7.2L2.2 5.9l1.1-1.9 1.8.6 1.4-.8z"/>'),
    era: S('<rect x="1.5" y="2" width="13" height="9" rx="1.5"/><circle cx="8" cy="6.5" r="1.6"/><path d="M5.5 14h5M8 11v3"/>'),
    plus: S('<path d="M8 2.5v11M2.5 8h11"/>'),
    sun: S('<circle cx="8" cy="8" r="3"/><path d="M8 1v2M8 13v2M1 8h2M13 8h2M3 3l1.4 1.4M11.6 11.6L13 13M3 13l1.4-1.4M11.6 4.4L13 3"/>'),
    tablet: S('<rect x="1.5" y="3" width="13" height="10"/><path d="M4 3v10"/>'),
    plane: S('<path d="M7 1.5h1.6l2.4 5h3.2a1.3 1.3 0 0 1 0 2.6H11l-2.4 5H7l1.4-5H5.2L3.8 11H2.5l.8-3-.8-3h1.3l1.4 1.9h3.2z"/>'),
    loc: S('<path d="M8 14.5s-4.5-4.6-4.5-8a4.5 4.5 0 0 1 9 0c0 3.4-4.5 8-4.5 8z"/><circle cx="8" cy="6.5" r="1.5"/>'),
    moon: S('<path d="M12.8 10.5A5.5 5.5 0 0 1 6 2.6a5.7 5.7 0 1 0 6.8 7.9z"/>'),
    night: S('<circle cx="8" cy="8" r="3"/><path d="M8 1v1.5M8 13.5V15M1 8h1.5M13.5 8H15M3 3l1 1M12 12l1 1M3 13l1-1M12 4l1-1"/>'),
    bt: S('<path d="M4.5 4.8L11 11 8 13.8V2.2L11 5l-6.5 6.2"/>'),
    batt: S('<rect x="1.5" y="4.5" width="11.5" height="7"/><path d="M13 6.5h1.5v3H13M3.5 6.5h4v3h-4z"/>'),
    share: S('<path d="M10 2.5l4 3.5-4 3.5V7.5C6.5 7.5 4 8.5 2 12c.5-4 3-6.5 8-6.5z"/>'),
    project: S('<rect x="1.5" y="2.5" width="13" height="9"/><path d="M6 14h4M4 5.5h8"/>'),
    allset: S('<circle cx="8" cy="8" r="2.3"/><path d="M6.9 1.5h2.2l.4 1.9 1.4.8 1.8-.6 1.1 1.9-1.4 1.3v1.6l1.4 1.3-1.1 1.9-1.8-.6-1.4.8-.4 1.9H6.9l-.4-1.9-1.4-.8-1.8.6-1.1-1.9L3.6 8.8V7.2L2.2 5.9l1.1-1.9 1.8.6 1.4-.8z"/>'),
    home: S('<path d="M2 7.5L8 2l6 5.5M3.5 6.3v7.2h3.2V9.8h2.6v3.7h3.2V6.3"/>'),
    system: S('<rect x="1.5" y="2.5" width="13" height="9"/><path d="M5.5 14h5M8 11.5V14"/>'),
    devices: S('<rect x="1.5" y="3.5" width="9" height="7"/><rect x="11.5" y="5.5" width="3" height="8"/><path d="M3.5 13h6"/>'),
    person: S('<path d="M2.5 13.5c0-3 2.5-4.5 5.5-4.5s5.5 1.5 5.5 4.5M3 2.5h10v5H3z"/>'),
    apps: S('<path d="M2 3h2M2 8h2M2 13h2M6 3h8M6 8h8M6 13h8"/>'),
    user: S('<circle cx="8" cy="5" r="3"/><path d="M2.5 14.5c.5-3 2.6-4.8 5.5-4.8s5 1.8 5.5 4.8"/>'),
    clock: S('<circle cx="8" cy="8" r="6.5"/><path d="M8 4v4.3l2.7 1.7"/>'),
    game: S('<path d="M4.5 4.5h7a3 3 0 0 1 3 3v1.5a2 2 0 0 1-3.6 1.2L10.3 9.5H5.7L5.1 10.2A2 2 0 0 1 1.5 9V7.5a3 3 0 0 1 3-3z"/><path d="M4.5 6v2.5M3.3 7.2h2.4"/>'),
    lock: S('<rect x="3" y="7" width="10" height="7.5"/><path d="M5 7V5a3 3 0 0 1 6 0v2"/>'),
    update: S('<path d="M13.3 6.5A5.5 5.5 0 0 0 3 5M2.7 9.5A5.5 5.5 0 0 0 13 11"/><path d="M3 1.8V5h3.2M13 14.2V11H9.8"/>'),
  };

  const notepadFile = (w) => [
    { label: 'New', key: 'Ctrl+N', act: () => { const b = $$('.notepad .toolbar .btn', w)[0]; b && b.click(); } },
    { label: 'New Window', key: 'Ctrl+Shift+N', act: () => A.Desk.open('notepad') },
    { label: 'Open...', key: 'Ctrl+O', act: () => A.Desk.open('files') },
    { label: 'Save', key: 'Ctrl+S', act: () => { const b = $$('.notepad .toolbar .btn', w)[1]; b && b.click(); } },
    { label: 'Save As...', key: 'Ctrl+Shift+S', act: () => { const b = $$('.notepad .toolbar .btn', w)[1]; b && b.click(); } },
    { sep: true },
    { label: 'Download', act: () => { const b = $$('.notepad .toolbar .btn', w)[2]; b && b.click(); } },
    { sep: true },
    { label: 'Exit', act: () => { const b = $('.wbtn.close', w); b && b.click(); } },
  ];

  /* Flat, plate-less glyph icons that replace the shared rounded-square Mail and Music art in this era
     (currentColor, so they read white on the taskbar and black inside light windows). */
  const FLAT = {
    mail: '<svg class="w10-flat" viewBox="0 0 24 24" aria-hidden="true"><path d="M3.2 6h17.6v12H3.2z" fill="none" stroke="currentColor" stroke-width="1.4"/><path d="M3.6 6.5l8.4 6.8 8.4-6.8" fill="none" stroke="currentColor" stroke-width="1.4"/></svg>',
    music: '<svg class="w10-flat" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.8" fill="none" stroke="currentColor" stroke-width="1.4"/><circle cx="12" cy="12" r="3.4" fill="#e3562c"/><circle cx="12" cy="12" r="1" fill="currentColor"/></svg>',
  };
  function flatIcons(root) {
    if (!on() || !root || !root.querySelectorAll) return;
    $$('svg', root).forEach(s => {
      if (s.classList.contains('w10-flat') || !s.parentNode || s.parentNode.namespaceURI !== 'http://www.w3.org/1999/xhtml') return;
      const k = s.querySelector('rect[fill="#ff2d55"]') ? 'music' : s.querySelector('rect[fill="#1e88ff"]') ? 'mail' : null;
      if (k) { s.outerHTML = FLAT[k]; return; }
      if (s.querySelector('circle[fill="#2d3436"]')) s.classList.add('w10-mine');
    });
  }

  /* Taskbar search: the box opens its own search pane (not Start) and shows what you type, with a caret. */
  const PH = 'Type here to search';
  function syncSearchBox() {
    const sp = $('#tb-search span'), q = $('#sm-search'); if (!sp) return;
    const v = q ? q.value : '';
    sp.textContent = v || PH; $('#tb-search').classList.toggle('w10-typed', !!v);
  }
  function openSearchPane() {
    const m = $('#start-menu'); if (!m) return;
    A.Desk.menu(true);
    m.classList.add('w10-box'); m.dataset.view = 'search';
    $('#start-btn').setAttribute('aria-expanded', 'false'); $('#start-btn').classList.remove('on-open');
    $('#tb-search').classList.add('on-open');
    const q = $('#sm-search', m);
    if (q) { q.focus(); syncSearchBox(); }
  }

  function dressTaskbar() {
    const s = $('#tb-search');
    if (s && !s.dataset.w10) {
      s.dataset.w10 = '1';
      s.innerHTML = G.search + '<span>' + PH + '</span><i class="w10-caret"></i>';
      let was = false;
      s.addEventListener('pointerdown', () => { const m = $('#start-menu'); was = m && !m.hidden && m.classList.contains('w10-box'); });
      s.onclick = () => { if (was) { A.Desk.menu(false); was = false; return; } openSearchPane(); };
    }
    const tv = $('#tb-taskview'); if (tv) tv.innerHTML = G.taskview;
    const tray = $('#tray');
    if (!tray) return;
    const chev = $('.tray-chev', tray); if (chev) chev.innerHTML = G.chevUp;
    const wifi = $('.ti-wifi', tray); if (wifi) wifi.innerHTML = G.wifi;
    const vol = $('.ti-vol', tray); if (vol) vol.innerHTML = G.vol;
    const bell = $('.tray-bell', tray); if (bell) { bell.innerHTML = G.acOn; bell.title = 'Action center'; bell.setAttribute('aria-label', 'Action center'); }
    $$('.pin', $('#dock-pins')).forEach(p => p.style.removeProperty('--mag'));
  }

  /* Start menu: fillStart rebuilds it on every open, so dress it after each rebuild. */
  function dressStart() {
    const m = $('#start-menu');
    if (!m || !on()) return;
    const q = $('#sm-search', m);
    if (q && !q.dataset.w10) {
      q.dataset.w10 = '1'; m.classList.remove('w10-box'); syncSearchBox();
      q.placeholder = PH;
      q.addEventListener('input', () => {
        // typing in Start turns it into the search pane, as the real one did; the box mirrors the query
        if (q.value.trim() || m.classList.contains('w10-box')) { m.dataset.view = 'search'; m.classList.add('w10-box'); $('#tb-search').classList.add('on-open'); $('#start-btn').setAttribute('aria-expanded', 'false'); }
        syncSearchBox(); markBest();
      });
      markBest();
    }
    const main = $('.sm-main', m);
    if (main && !$('.w10-top', main)) {
      const go = (id, arg) => () => { A.Desk.menu(false); A.Desk.open(id, arg); };
      const top = ['browser', 'files', 'settings', 'mail', 'calc', 'notepad'].filter(id => A.APPS[id]);
      main.append(H('section', { class: 'w10-top' },
        H('div', { class: 'w10-sr-head' }, 'Top apps'),
        H('div', { class: 'w10-top-row' }, ...top.map(id => H('button', { type: 'button', class: 'w10-top-app', onclick: go(id), html: '<span class="sm-gl">' + (A.GLYPH[id] || '') + '</span>' }, H('span', {}, A.APPS[id].name)))),
        H('div', { class: 'w10-sr-head' }, 'Recent'),
        ...Object.keys(A.FS.all()).slice(0, 3).map(n => H('button', { type: 'button', class: 'sm-app w10-recent', onclick: go(A.FS.all()[n].type === 'image' ? 'paint' : 'notepad', n), html: '<span class="sm-gl">' + (A.GLYPH[A.FS.all()[n].type === 'image' ? 'pic' : 'doc'] || '') + '</span>' }, H('span', { class: 'sm-name' }, H('b', {}, n))))));
    }
    const rail = $('.sm-rail', m);
    if (rail && !$('.w10-rail-top', rail)) {
      const btns = $$('.sm-rail-btn', rail);
      const icons = { menu: G.hamb, user: G.user, docs: S('<path d="M3.5 1.5h6l3 3v10h-9z"/><path d="M9.5 1.5v3h3"/>'), pics: S('<rect x="1.5" y="2.5" width="13" height="11"/><path d="M1.5 11l4-4 3.5 3.5 2-2 3.5 3.5"/><circle cx="11" cy="5.5" r="1"/>'), settings: G.gear, power: S('<path d="M8 1.5v6"/><path d="M4.8 3.6a5.5 5.5 0 1 0 6.4 0"/>') };
      btns.forEach(b => { const ic = icons[b.dataset.act]; if (ic) { const sp = $('span', b); b.innerHTML = ic; if (sp) b.append(sp); } });
      const top = H('div', { class: 'w10-rail-top' }), bot = H('div', { class: 'w10-rail-bot' });
      btns.forEach(b => (b.dataset.act === 'menu' ? top : bot).append(b));
      const view = v => () => { m.dataset.view = v; m.classList.remove('expanded'); };
      top.append(H('button', { type: 'button', class: 'sm-rail-btn w10-tabletnav', title: 'Pinned tiles', onclick: view('pinned'), html: S('<rect x="1.5" y="2.5" width="13" height="5"/><rect x="1.5" y="9.5" width="6" height="5"/><rect x="9.5" y="9.5" width="5" height="5"/>') }, H('span', {}, 'Pinned tiles')),
        H('button', { type: 'button', class: 'sm-rail-btn w10-tabletnav', title: 'All apps', onclick: view('all'), html: G.apps }, H('span', {}, 'All apps')));
      const era = $('#sm-era', m);
      if (era) { era.className = 'sm-rail-btn sm-era'; era.innerHTML = G.era + '<span>Change era</span>'; era.title = 'Change era'; bot.insertBefore(era, $('[data-act="power"]', bot)); }
      rail.replaceChildren(top, bot);
    }
    const freq = $('.sm-freq-sec', m);
    if (freq && !$('.w10-mostused', freq) && $('.sm-app', freq)) freq.prepend(H('div', { class: 'w10-mostused' }, 'Most used'));
    $$('.mtile', m).forEach(t => {
      if (t.dataset.w10) return; t.dataset.w10 = '1';
      t.addEventListener('pointerdown', e => {
        if (e.button) return;
        const r = t.getBoundingClientRect(); const x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
        t.style.setProperty('--rx', (-y * 10).toFixed(2) + 'deg'); t.style.setProperty('--ry', (x * 10).toFixed(2) + 'deg'); t.classList.add('press');
      });
      ['pointerup', 'pointerleave', 'pointercancel'].forEach(ev => t.addEventListener(ev, () => t.classList.remove('press')));
    });
    const cal = $('.mtile[data-app="calendar"] .mt-live', m);
    if (cal && !cal.dataset.w10) { cal.dataset.w10 = '1'; const b = $('b', cal), s = $('small', cal); if (b && s) cal.replaceChildren(s, b); }
  }

  /* Action centre */
  function dressAC() {
    const p = $('#qs-panel'); if (!p || $('.w10-ac-head', p)) return;
    const notifs = $('.qs-notifs', p);
    const tiles = $('.qs-tiles', p);
    const head = H('div', { class: 'w10-ac-head' }, H('button', { type: 'button', class: 'w10-link', onclick: () => { A.Desk.closeFlyouts(); A.Desk.open('settings'); } }, 'Manage notifications'));
    const empty = H('p', { class: 'w10-ac-empty' }, 'No new notifications');
    const clear = H('button', { type: 'button', class: 'w10-link w10-clear', onclick: () => { $$('.notif-card', p).forEach(n => n.remove()); sync(); } }, 'Clear all notifications');
    const sync = () => { const n = $$('.notif-card', p).length; p.classList.toggle('w10-none', !n); };
    if (notifs) {
      const nh = $('.qs-nhead', notifs); if (nh) nh.remove();
      // group cards under their app name, like the real action centre
      $$('.notif-card', notifs).forEach(c => {
        const app = $('.nc-body small', c); const name = app ? app.textContent : '';
        const g = H('div', { class: 'w10-ngroup' }, H('div', { class: 'w10-ghead', html: ($('.nc-ic', c) || {}).innerHTML || '' }, H('span', {}, name)));
        c.before(g); g.append(c);
        const t = H('small', { class: 'w10-ntime' }, 'Now'); $('.nc-body', c).append(t);
        $('.nc-x', c).addEventListener('click', () => setTimeout(() => { if (!$('.notif-card', g)) g.remove(); sync(); }));
      });
      notifs.before(head);
      notifs.append(empty, clear);
    }
    if (tiles) {
      const order = ['tablet', 'wifi', 'access', 'plane', 'loc', 'focus', 'night', 'share', 'saver', 'bt'];
      const label = { tablet: 'Tablet mode', wifi: 'Network', access: 'All settings', plane: 'Airplane mode', loc: 'Location', focus: 'Focus assist', night: 'Night light', share: 'Project', saver: 'Battery saver', bt: 'Bluetooth' };
      const icon = { tablet: G.tablet, wifi: G.wifi, access: G.allset, plane: G.plane, loc: G.loc, focus: G.moon, night: G.night, share: G.project, saver: G.batt, bt: G.bt };
      order.forEach(k => {
        const t = $(`.qs-tile[data-k="${k}"]`, tiles); if (!t) return;
        $('.qs-ic', t).innerHTML = icon[k]; $('.qs-label', t).textContent = label[k];
        if (k === 'access' || k === 'share') { t.classList.remove('on'); t.onclick = () => { A.Desk.closeFlyouts(); A.Desk.open('settings'); }; }
        tiles.append(t);
      });
      const tog = H('button', { type: 'button', class: 'w10-link w10-collapse' }, 'Collapse');
      tog.onclick = () => { const c = p.classList.toggle('w10-collapsed'); tog.textContent = c ? 'Expand' : 'Collapse'; };
      tiles.before(H('div', { class: 'w10-qa-bar' }, tog));
    }
    const bri = $('.qs-bright', p); if (bri) { const ic = $('.qs-ic', bri); if (ic) ic.innerHTML = G.sun; }
    sync();
  }

  /* Clock and calendar flyout */
  function dressCal() {
    const p = $('#cal-panel'); if (!p) return;
    $$('.cal-wd', p).forEach((w, i) => { const t = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'][i % 7]; if (w.textContent !== t) w.textContent = t; });
    const nav = $('.cal-nav', p);
    if (nav && !nav.dataset.w10) { nav.dataset.w10 = '1'; const [a, b] = $$('button', nav); if (a) a.innerHTML = G.chevUp; if (b) b.innerHTML = G.chevDown; }
    const card = $('.cal-card', p);
    if (card && !$('.w10-agenda', p)) {
      const d = new Date();
      p.append(H('div', { class: 'w10-agenda' },
        H('div', { class: 'w10-ag-head' }, H('b', {}, 'Today'), H('span', {}, d.toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' }))),
        H('button', { type: 'button', class: 'w10-ag-add', onclick: () => { A.Desk.closeFlyouts(); A.Desk.open('calendar'); } , html: G.plus }, H('span', {}, 'Add an event or reminder')),
        H('p', { class: 'w10-ag-none' }, 'No events today')),
        H('div', { class: 'w10-ag-foot' }, H('button', { type: 'button', class: 'w10-link', onclick: e => { const h = p.classList.toggle('w10-noagenda'); e.currentTarget.innerHTML = (h ? 'Show agenda ' : 'Hide agenda ') + (h ? G.chevUp : G.chevDown); }, html: 'Hide agenda ' + G.chevDown })));
    }
  }

  /* App windows */
  function dressWindow({ app, el, body }) {
    if (!on() || el.dataset.w10) return;
    el.dataset.w10 = '1';
    /* open animation plays once; maximise, restore and snap get the short zoom the real one had */
    el.addEventListener('animationend', e => { if (e.target === el && !el.classList.contains('closing')) el.classList.add('w10-shown'); });
    let wasBig = el.classList.contains('maximized') || el.classList.contains('snapped'), zt;
    new MutationObserver(() => {
      const big = el.classList.contains('maximized') || el.classList.contains('snapped');
      if (big === wasBig) return; wasBig = big;
      if (!on() || el.classList.contains('dragging')) return;
      el.classList.remove('w10-zoom'); void el.offsetWidth; el.classList.add('w10-zoom');
      clearTimeout(zt); zt = setTimeout(() => el.classList.remove('w10-zoom'), 240);
    }).observe(el, { attributes: true, attributeFilter: ['class'] });
    flatIcons(el);
    if (app === 'settings') {
      const tb = $('.titlebar', el);
      if (tb && !$('.w10-back', tb)) tb.prepend(H('button', { type: 'button', class: 'w10-back', 'aria-label': 'Back', html: G.back, onpointerdown: e => e.stopPropagation() }));
    }
    if (app === 'files' || app === 'computer' || app === 'trash') {
      const tb = $('.titlebar', el), ic = tb && $('svg', tb);
      if (ic && !$('.w10-qat', tb)) ic.after(H('span', { class: 'w10-qat', onpointerdown: e => e.stopPropagation() },
        H('button', { type: 'button', 'aria-label': 'Properties', title: 'Properties', html: S('<path d="M3.5 1.5h6l3 3v10h-9z"/><path d="M5.5 11.5l1.5 1.5 3.5-4"/>') }),
        H('button', { type: 'button', 'aria-label': 'New folder', title: 'New folder', html: S('<path d="M1.5 3.5h5l1.5 1.5h6.5v8.5h-13z"/><path d="M8 7.5v4M6 9.5h4"/>') }),
        H('button', { type: 'button', class: 'w10-qat-dd', 'aria-label': 'Customize Quick Access Toolbar', html: G.chevDown }),
        H('i', { class: 'w10-qat-sep' })));
    }
    if (app === 'browser') w10Browser(el, body);
    if (app === 'paint') w10Paint(el, body);
    if (app === 'files' || app === 'computer' || app === 'trash') {
      const ex = $('.explorer', body); if (!ex) return;
      const ribbon = H('div', { class: 'w10-ribbon' },
        H('button', { type: 'button', class: 'w10-tab w10-file', onclick: e => { const r = e.currentTarget.getBoundingClientRect(); A.Desk.Menu.open([{ label: 'Open new window', act: () => A.Desk.open('files') }, { label: 'Open command prompt', act: () => A.Desk.open('terminal') }, { sep: true }, { label: 'Help', act: () => A.Desk.open('about') }, { label: 'Close', act: () => $('.wbtn.close', el).click() }], r.left, r.bottom, { cls: 'w10-filemenu', from: e.currentTarget }); }, 'data-menu-host': '' }, 'File'),
        ...['Home', 'Share', 'View'].map(t => H('button', { type: 'button', class: 'w10-tab' }, t)),
        H('span', { class: 'w10-rib-sp' }),
        H('button', { type: 'button', class: 'w10-rib-ic', 'aria-label': 'Expand the Ribbon', html: G.chevDown }),
        H('button', { type: 'button', class: 'w10-rib-ic w10-help', 'aria-label': 'Help', html: G.help, onclick: () => A.Desk.open('about') }));
      body.prepend(ribbon);
      const bar = $('.fx-bar', ex);
      if (bar) {
        const up = $('.fx-up', bar); if (up) { up.innerHTML = G.up; up.classList.remove('btn'); up.classList.add('w10-nav'); }
        const path = $('.fx-path', bar);
        bar.prepend(H('button', { type: 'button', class: 'w10-nav', 'aria-label': 'Back', html: G.back, disabled: true }), H('button', { type: 'button', class: 'w10-nav', 'aria-label': 'Forward', html: G.fwd, disabled: true }), H('button', { type: 'button', class: 'w10-nav w10-recent', 'aria-label': 'Recent locations', html: G.chevDown }));
        const addr = H('div', { class: 'w10-addr', html: '<span class="w10-addr-ic">' + (A.ICON.folder || '') + '</span><span class="w10-addr-chev">' + G.chevR + '</span>' });
        if (path) { path.before(addr); addr.append(path); }
        addr.append(H('button', { type: 'button', class: 'w10-addr-btn', 'aria-label': 'Refresh', html: G.refresh }));
        const srch = H('label', { class: 'w10-fsearch', html: G.search }, H('input', { type: 'search', placeholder: 'Search ' + (path ? path.textContent : 'Documents'), 'aria-label': 'Search' }));
        bar.append(srch);
        bar.classList.remove('toolbar');
        ex.before(bar);
        if (path) new MutationObserver(() => { $('input', srch).placeholder = 'Search ' + path.textContent; }).observe(path, { childList: true, characterData: true, subtree: true });
      }
      ex.prepend(H('button', { type: 'button', class: 'w10-qa', html: G.star, onclick: () => { const b = $('aside button', ex); b && b.click(); } }, H('span', {}, 'Quick access')));
      const st = $('.w-status', el), files = $('.files', ex);
      if (st && files) {
        const upd = () => { const n = $$('.file', files).length, s = $$('.file.sel', files).length; st.firstChild.textContent = n + (n === 1 ? ' item' : ' items') + (s ? `    ${s} item selected` : ''); };
        upd(); new MutationObserver(upd).observe(files, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] });
        /* the two view switches at the right end of the status bar (Details / Large icons) */
        if (!$('.w10-views', st)) {
          const vb = (cls, label, g) => H('button', { type: 'button', class: 'w10-vbtn ' + cls, 'aria-label': label, title: label, html: S(g) });
          const det = vb('w10-vdet', 'Details', '<path d="M2.5 3.5h11M2.5 6.5h11M2.5 9.5h11M2.5 12.5h11"/>');
          const big = vb('w10-vbig on', 'Large icons', '<rect x="2.5" y="3.5" width="4" height="4"/><rect x="9.5" y="3.5" width="4" height="4"/><path d="M2.5 11.5h4M9.5 11.5h4"/>');
          const set = d => { files.classList.toggle('w10-detview', d); det.classList.toggle('on', d); big.classList.toggle('on', !d); };
          det.onclick = () => set(true); big.onclick = () => set(false);
          st.append(H('span', { class: 'w10-views' }, det, big));
        }
      }
    }
    if (app === 'notepad') {
      const menu = $('.w-menu', el);
      if (menu) {
        const items = $$('.w-menu-item', menu);
        const file = items.find(b => b.textContent === 'File');
        if (file) file.onclick = ev => { const r = ev.currentTarget.getBoundingClientRect(); A.Desk.Menu.open(notepadFile(el), r.left, r.bottom, { from: ev.currentTarget, cls: 'win-menu' }); };
        const edit = items.find(b => b.textContent === 'Edit');
        if (edit && !items.some(b => b.textContent === 'Format')) {
          const fmt = H('button', { class: 'w-menu-item', type: 'button', 'data-menu-host': '' }, 'Format');
          fmt.onclick = ev => { const r = ev.currentTarget.getBoundingClientRect(); const ta = $('textarea', el); A.Desk.Menu.open([{ label: 'Word Wrap', check: !el.classList.contains('w10-nowrap'), act: () => { el.classList.toggle('w10-nowrap'); } }, { label: 'Font...', act: () => ta && ta.focus() }], r.left, r.bottom, { from: ev.currentTarget, cls: 'win-menu' }); };
          edit.after(fmt);
        }
      }
    }
    if (app === 'calc') w10Calc(el, body);
    if (app === 'settings') {
      const s = $('.settings', body); if (!s || $('.w10-set-nav', body)) return;
      const nav = H('nav', { class: 'w10-set-nav' },
        H('button', { type: 'button', class: 'w10-set-home', html: G.home }, H('span', {}, 'Home')),
        H('label', { class: 'w10-set-find' }, H('input', { type: 'search', placeholder: 'Find a setting', 'aria-label': 'Find a setting' }), H('span', { html: G.search })),
        H('b', { class: 'w10-set-cat' }, 'Personalization'),
        ...[['Background', G.system, 1], ['Colors', G.night], ['Lock screen', G.lock], ['Themes', G.project], ['Fonts', S('<path d="M2 14L6.5 2h1L12 14M3.8 10h6.4"/>')], ['Start', G.apps], ['Taskbar', G.devices]].map(([t, ic, sel]) =>
          H('button', { type: 'button', class: 'w10-set-item' + (sel ? ' on' : ''), html: ic }, H('span', {}, t))));
      const main = H('div', { class: 'w10-set-main' }, H('h1', { class: 'w10-set-title' }, 'Background'));
      s.before(nav); main.append(s); nav.after(main);
      body.classList.add('w10-set-body');
    }
  }

  function markBest() {
    const m = $('#start-menu'), list = $('#sm-apps'), q = $('#sm-search'); if (!m || !list || !q) return;
    $$('.w10-sr-head, .w10-kind', list).forEach(x => x.remove());
    const apps = $$('.sm-app', list); apps.forEach(a => a.classList.remove('w10-best'));
    const v = q.value.trim();
    m.classList.toggle('w10-empty', !v);
    if (!v || !apps.length) return;
    apps[0].classList.add('w10-best');
    const nm = $('.sm-name', apps[0]); if (nm) nm.append(H('small', { class: 'w10-kind' }, 'App'));
    apps[0].before(H('div', { class: 'w10-sr-head' }, 'Best match'));
    if (apps[1]) apps[1].before(H('div', { class: 'w10-sr-head' }, 'Apps'));
  }

  /* Standard calculator, laid out and behaving like the 2015-2019 one (4 x 6 keys, CE, backspace, x², √, 1/x, memory). */
  function w10Calc(el, body) {
    const c = $('.calc', body); if (!c || $('.w10-calc-head', c)) return;
    const screen = $('.calc-screen', c), old = $('.calc-keys', c);
    c.prepend(H('div', { class: 'w10-calc-head', html: '<span class="w10-hamb">' + G.hamb + '</span>' }, H('b', {}, 'Standard'), H('span', { class: 'w10-hist', html: G.clock })));
    const ex = H('div', { class: 'w10-expr', 'aria-hidden': 'true' });
    screen.before(ex);
    let cur = '0', prev = null, op = null, fresh = true, err = false, mem = null, expr = '';
    const num = v => { if (!isFinite(v)) { err = true; return v !== v ? 'Invalid input' : 'Cannot divide by zero'; } return String(+v.toPrecision(15)); };
    const nice = s => { if (err || !/^-?\d+(\.\d*)?$/.test(s)) return s; const [i, d] = s.split('.'); const neg = i[0] === '-'; const g = (neg ? i.slice(1) : i).replace(/\B(?=(\d{3})+(?!\d))/g, ','); return (neg ? '-' : '') + g + (d !== undefined ? '.' + d : ''); };
    const show = () => {
      const t = cur.replace('-', '').replace('.', '').length > 16 ? Number(cur).toExponential(9) : nice(cur);
      screen.textContent = t; screen.style.fontSize = t.length > 15 ? '26px' : t.length > 11 ? '34px' : '';
      ex.textContent = expr;
      $$('button', mrow).forEach(b => { if (b.textContent === 'MC' || b.textContent === 'MR') b.disabled = mem === null; });
    };
    const calc = (a, b, o) => ({ '+': a + b, '−': a - b, '×': a * b, '÷': a / b })[o];
    const press = k => {
      if (err && k !== 'C' && k !== 'CE' && !/^\d$/.test(k)) return;
      if (err) { err = false; cur = '0'; prev = op = null; expr = ''; fresh = true; }
      if (/^\d$/.test(k)) { cur = fresh || cur === '0' ? k : cur.length < 16 ? cur + k : cur; fresh = false; }
      else if (k === '.') { if (fresh) { cur = '0.'; fresh = false; } else if (!cur.includes('.')) cur += '.'; }
      else if (k === 'CE') { cur = '0'; fresh = true; }
      else if (k === 'C') { cur = '0'; prev = op = null; fresh = true; expr = ''; }
      else if (k === '⌫') { if (!fresh) { cur = cur.slice(0, -1); if (!cur || cur === '-') cur = '0'; } }
      else if (k === '±') { if (cur !== '0') cur = cur[0] === '-' ? cur.slice(1) : '-' + cur; }
      else if (k === '%') { cur = num(prev === null ? 0 : prev * Number(cur) / 100); fresh = true; }
      else if (k === '√' || k === 'x²' || k === '¹⁄ₓ') {
        const n = Number(cur);
        cur = num(k === '√' ? (n < 0 ? NaN : Math.sqrt(n)) : k === 'x²' ? n * n : 1 / n);
        fresh = true;
      }
      else if (k === '=') { if (op !== null) { cur = num(calc(prev, Number(cur), op)); prev = op = null; expr = ''; fresh = true; } }
      else { if (op !== null && !fresh) cur = num(calc(prev, Number(cur), op)); if (!err) { prev = Number(cur); op = k; expr = nice(String(prev)) + ' ' + k; } fresh = true; }
      show();
    };
    const memAct = t => {
      if (t === 'MS') mem = Number(cur); else if (t === 'MC') mem = null; else if (t === 'MR') { if (mem !== null) { cur = num(mem); fresh = true; } }
      else if (t === 'M+') mem = (mem || 0) + Number(cur); else if (t === 'M-') mem = (mem || 0) - Number(cur);
      if (t !== 'MR') fresh = true;
      show();
    };
    const mrow = H('div', { class: 'w10-mem' }, ...['MC', 'MR', 'M+', 'M-', 'MS'].map(t => H('button', { type: 'button', onclick: () => memAct(t) }, t)));
    screen.after(mrow);
    const keys = ['%', '√', 'x²', '¹⁄ₓ', 'CE', 'C', '⌫', '÷', '7', '8', '9', '×', '4', '5', '6', '−', '1', '2', '3', '+', '±', '0', '.', '='];
    const label = { '√': '√', '¹⁄ₓ': '¹⁄ₓ', '⌫': '⌫' };
    const grid = H('div', { class: 'calc-keys w10-keys' }, ...keys.map(k => H('button', {
      type: 'button', class: 'btn' + (k === '=' ? ' eq' : /^[\d.±]$/.test(k) ? ' w10-dig' : ''), 'aria-label': k === '⌫' ? 'Backspace' : k === '¹⁄ₓ' ? 'Reciprocal' : k === '√' ? 'Square root' : k === 'x²' ? 'Square' : k,
      onclick: () => press(k),
    }, label[k] || k)));
    if (old) old.replaceWith(grid); else c.append(grid);
    el.addEventListener('keydown', e => {
      if (!on() || e.ctrlKey || e.metaKey || e.altKey) return;
      const map = { '*': '×', '/': '÷', '-': '−', '+': '+', Enter: '=', '=': '=', Escape: 'C', Backspace: '⌫', Delete: 'CE', '.': '.', ',': '.', '%': '%', '@': '√', q: 'x²', r: '¹⁄ₓ', F9: '±' };
      const k = /^\d$/.test(e.key) ? e.key : map[e.key];
      if (!k) return;
      e.preventDefault(); e.stopPropagation(); press(k);
    }, true);
    show();
    if (innerWidth > 700 && !el.classList.contains('maximized')) { el.style.width = '322px'; el.style.height = '500px'; }
  }

  /* Paint: white ribbon with File / Home / View and the Clipboard, Image, Tools, Size and Colors groups. */
  function w10Paint(el, body) {
    const p = $('.paint', body); if (!p || $('.w10-pribbon', p)) return;
    const tb = $('.toolbar', p); if (!tb) return;
    const btns = $$('.btn', tb), [eraseB, clearB, saveB] = btns;
    const sw = $$('.swatch', tb), range = $('input[type="range"]', tb);
    let erasing = false;
    const ico = (b) => H('span', { class: 'w10-pic', html: S(b) });
    const big = (label, ic, opts = {}) => H('button', { type: 'button', class: 'w10-pbig', disabled: opts.disabled || null, onclick: opts.act }, ico(ic), H('span', {}, label));
    const small = (label, ic, opts = {}) => H('button', { type: 'button', class: 'w10-psmall' + (opts.cls ? ' ' + opts.cls : ''), disabled: opts.disabled || null, title: label, onclick: opts.act }, ico(ic), opts.noLabel ? null : H('span', {}, label));
    const group = (name, ...kids) => H('div', { class: 'w10-pgroup' }, H('div', { class: 'w10-pg-body' }, ...kids), H('div', { class: 'w10-pg-name' }, name));
    const color1 = H('span', { class: 'w10-c1-sw' });
    const syncColor = () => { const on1 = sw.find(s => s.classList.contains('on')); if (on1) color1.style.background = on1.style.background; };
    const pencil = small('Pencil', '<path d="M2.5 13.5l1-3.5 7.5-7.5 2.5 2.5-7.5 7.5z M9.5 4l2.5 2.5"/>', { noLabel: true, cls: 'on', act: () => { const s = sw.find(x => x.classList.contains('on')) || sw[0]; s && s.click(); } });
    const eraser = small('Eraser', '<path d="M6 13.5h8M2.5 10l6-6.5 5 5-5 5H6z M5 7.5l5 5"/>', { noLabel: true, act: () => { if (!erasing) eraseB.click(); } });
    const setTool = e => { erasing = e; pencil.classList.toggle('on', !e); eraser.classList.toggle('on', e); };
    sw.forEach(s => s.addEventListener('click', () => { setTool(false); syncColor(); }));
    if (eraseB) eraseB.addEventListener('click', () => setTool(!erasing));
    const fileMenu = e => { const r = e.currentTarget.getBoundingClientRect(); A.Desk.Menu.open([{ label: 'New', key: 'Ctrl+N', act: () => clearB && clearB.click() }, { label: 'Save', key: 'Ctrl+S', act: () => saveB && saveB.click() }, { label: 'Open...', act: () => A.Desk.open('files') }, { sep: true }, { label: 'About Paint', act: () => A.Desk.open('about') }, { label: 'Exit', act: () => { const b = $('.wbtn.close', el); b && b.click(); } }], r.left, r.bottom, { from: e.currentTarget, cls: 'win-menu' }); };
    const tabs = H('div', { class: 'w10-ribbon w10-ptabs' },
      H('button', { type: 'button', class: 'w10-tab w10-file', 'data-menu-host': '', onclick: fileMenu }, 'File'),
      H('button', { type: 'button', class: 'w10-tab on' }, 'Home'), H('button', { type: 'button', class: 'w10-tab' }, 'View'),
      H('span', { class: 'w10-rib-sp' }), H('button', { type: 'button', class: 'w10-rib-ic', 'aria-label': 'Minimize the Ribbon', html: G.chevUp }),
      H('button', { type: 'button', class: 'w10-rib-ic w10-help', 'aria-label': 'Help', html: G.help, onclick: () => A.Desk.open('about') }));
    const sizeWrap = H('label', { class: 'w10-psize', title: 'Size' }); if (range) sizeWrap.append(range);
    const pal = H('div', { class: 'w10-pal' }, ...sw);
    const extra = ['#7f7f7f', '#c3c3c3', '#b97a57', '#ffaec9', '#ffc90e', '#efe4b0', '#b5e61d', '#99d9ea', '#7092be'];
    extra.forEach(c => pal.append(H('span', { class: 'swatch w10-blank', style: { background: c }, 'aria-hidden': 'true' })));
    const ribbon = H('div', { class: 'w10-pribbon' },
      group('Clipboard', big('Paste', '<rect x="3.5" y="3" width="9" height="11.5"/><path d="M6 3V1.5h4V3M5.5 6.5h5M5.5 9h5"/>', { disabled: true }), H('div', { class: 'w10-pcol' }, small('Cut', '<circle cx="4.5" cy="12" r="2"/><circle cx="11.5" cy="12" r="2"/><path d="M5.8 10.5L11 2M10.2 10.5L5 2"/>', { disabled: true }), small('Copy', '<rect x="5.5" y="5.5" width="8" height="9"/><path d="M3.5 11.5h-1v-9h8v1"/>', { disabled: true }))),
      group('Image', big('Select', '<path d="M2.5 2.5h11v11h-11z" stroke-dasharray="2 1.5"/>', { act: () => A.toast('Drag to draw. Selection tools are not in this version.') }), H('div', { class: 'w10-pcol' }, small('Crop', '<path d="M4.5 1.5v10h10M1.5 4.5h10v10"/>', { disabled: true }), small('Resize', '<rect x="1.5" y="6.5" width="8" height="8"/><path d="M8 2.5h5.5V8M13 3l-5 5"/>', { disabled: true }), small('Rotate', G.refresh.replace(/<\/?svg[^>]*>/g, ''), { disabled: true }))),
      group('Tools', H('div', { class: 'w10-ptools' }, pencil, small('Fill', '<path d="M3 8l5-5.5 5.5 5.5-5 5z M13 10.5s1.5 2 1.5 3a1.5 1.5 0 0 1-3 0c0-1 1.5-3 1.5-3z"/>', { noLabel: true, disabled: true }), small('Text', '<path d="M3 3.5h10M8 3.5v10"/>', { noLabel: true, disabled: true }), eraser, small('Color picker', '<path d="M11 2l3 3-2 2-3-3zM9.5 5.5L3 12v1.5h1.5L11 7"/>', { noLabel: true, disabled: true }), small('Magnifier', G.search.replace(/<\/?svg[^>]*>/g, ''), { noLabel: true, disabled: true }))),
      group('Size', sizeWrap),
      group('Colors', H('div', { class: 'w10-c1' }, color1, H('span', {}, 'Color', H('br'), '1')), pal));
    tb.replaceWith(tabs, ribbon);
    [eraseB, clearB, saveB].forEach(b => { if (b) { b.hidden = true; p.append(b); } });
    syncColor();
    if (innerWidth > 900 && !el.classList.contains('maximized') && el.offsetWidth < 780) { el.style.width = '780px'; el.style.left = Math.max(0, Math.min(el.offsetLeft, innerWidth - 790)) + 'px'; }
  }

  /* Browser: tabs drawn in the title bar, one toolbar row with back / forward / refresh / home, the address box and right-side buttons. */
  const HOME = `<!doctype html><meta name=viewport content="width=device-width"><style>body{font:15px/1.5 "Segoe UI",system-ui,sans-serif;margin:0;padding:40px 48px;color:#000;background:#fff}h1{margin:0 0 8px;font-weight:300;font-size:34px}p{color:#555;max-width:560px}a{display:block;max-width:420px;padding:12px 14px;margin:6px 0;background:#f2f2f2;color:#0063b1;text-decoration:none}a:hover{background:#e6e6e6}</style>
<h1>Where to next?</h1><p>Type an address above. Many big sites refuse to open inside another page. If one stays blank, open it in a new window from the ... menu.</p>
<a href="https://en.wikipedia.org/wiki/Special:Random" target="_self">A random encyclopedia article</a>
<a href="https://www.openstreetmap.org/export/embed.html" target="_self">An open street map</a>
<a href="https://archive.org/details/softwarelibrary_msdos_games" target="_self">An archive of old games</a>`;
  function w10Browser(el, body) {
    const b = $('.browser', body); if (!b || $('.w10-btabs', el)) return;
    const frame = $('iframe', b), tb = $('.toolbar', b), form = $('form', b), url = form && $('input', form);
    if (frame) frame.srcdoc = HOME;
    const close = () => { const x = $('.wbtn.close', el); x && x.click(); };
    const goHome = () => { if (!frame) return; frame.removeAttribute('src'); frame.srcdoc = HOME; if (url) url.value = ''; tabName.textContent = 'Start page'; };
    const tabName = H('span', { class: 'w10-tname' }, 'Start page');
    const stop = e => e.stopPropagation();
    const tabs = H('div', { class: 'w10-btabs', onpointerdown: stop },
      H('div', { class: 'w10-btab on' }, H('span', { class: 'w10-fav', html: A.ICON.browser || '' }), tabName, H('button', { type: 'button', class: 'w10-tx', 'aria-label': 'Close tab', html: S('<path d="M4 4l8 8M12 4l-8 8"/>'), onclick: close })),
      H('button', { type: 'button', class: 'w10-tnew', 'aria-label': 'New tab', html: G.plus, onclick: goHome }),
      H('button', { type: 'button', class: 'w10-tnew w10-tprev', 'aria-label': 'Show tab previews', html: G.chevDown }));
    const tbar = $('.titlebar', el);
    tbar.insertBefore(tabs, $('.wbtns', tbar));
    const nav = (lbl, ic, fn, cls) => H('button', { type: 'button', class: 'w10-bbtn' + (cls ? ' ' + cls : ''), 'aria-label': lbl, title: lbl, html: ic, onclick: fn });
    const hist = fn => () => { try { frame.contentWindow.history[fn](); } catch (_) { /* other sites keep their own history */ } };
    const left = [nav('Back', G.back, hist('back')), nav('Forward', G.fwd, hist('forward')), nav('Refresh', G.refresh, () => { try { frame.contentWindow.location.reload(); } catch (_) { if (frame.src) frame.src = frame.src; } }), nav('Home', G.home, goHome)];
    const right = [nav('Add to favorites', S('<path d="M8 1.8l1.9 4 4.4.5-3.3 3 .9 4.4L8 11.5l-3.9 2.2.9-4.4-3.3-3 4.4-.5z"/>'), () => A.toast('Added to favorites')),
      nav('Favorites', S('<path d="M5 1.8l1.2 2.6 2.8.3-2.1 1.9.6 2.8L5 8 2.5 9.4l.6-2.8L1 4.7l2.8-.3zM11 5.5h4M9.5 8.5h5.5M7 11.5h8M7 14.5h8"/>')),
      nav('Add notes', S('<path d="M2.5 13.5l1-3.5 7.5-7.5 2.5 2.5-7.5 7.5zM2 15h12"/>')),
      nav('Share', G.share),
      nav('Settings and more', S('<circle cx="3" cy="8" r=".9"/><circle cx="8" cy="8" r=".9"/><circle cx="13" cy="8" r=".9"/>'), e => { const r = e.currentTarget.getBoundingClientRect(); A.Desk.Menu.open([{ label: 'New window', act: () => A.Desk.open('browser') }, { label: 'Open in a new browser window', act: () => { if (url && url.value) window.open(url.value, '_blank', 'noopener'); } }, { sep: true }, { label: 'Zoom', key: '100%' }, { sep: true }, { label: 'About', act: () => A.Desk.open('about') }], r.right - 260, r.bottom, { from: e.currentTarget, cls: 'win-menu w10-more' }); })];
    right[4].setAttribute('data-menu-host', '');
    if (form) { const go = $('button', form); if (go) go.hidden = true; if (url) url.placeholder = 'Search or enter web address'; }
    tb.replaceChildren(...left, form || '', ...right);
    tb.classList.add('w10-btool');
    if (url) url.addEventListener('change', () => { tabName.textContent = url.value.replace(/^https?:\/\/(www\.)?/, '').split('/')[0] || 'Start page'; });
    if (form) form.addEventListener('submit', () => setTimeout(() => { tabName.textContent = (url.value || '').replace(/^https?:\/\/(www\.)?/, '').split('/')[0] || 'New tab'; }));
  }

  /* Task View: scaled live copies of each window instead of a big icon. */
  function w10TaskView() {
    const tv = $('#taskview'); if (!tv || tv.hidden || !on()) return;
    const list = [...A.Desk.wins.values()];
    $$('.tv-card', tv).forEach((card, i) => {
      const w = list[i]; const th = $('.tv-thumb', card); if (!w || !th || th.dataset.w10) return;
      th.dataset.w10 = '1';
      const ww = w.el.offsetWidth || 600, wh = w.el.offsetHeight || 400;
      const W = 260, Hh = Math.max(90, Math.min(200, Math.round(W * wh / ww)));
      const s = Math.min(W / ww, Hh / wh);
      const cl = w.el.cloneNode(true);
      cl.removeAttribute('id'); $$('[id]', cl).forEach(n => n.removeAttribute('id'));
      $$('iframe', cl).forEach(f => f.replaceWith(H('div', { class: 'w10-tv-frame' })));
      $$('canvas', w.el).forEach((cv, j) => { const dst = $$('canvas', cl)[j]; if (dst) { try { dst.getContext('2d').drawImage(cv, 0, 0); } catch (_) { /* ignore */ } } });
      $$('textarea', w.el).forEach((t, j) => { const d = $$('textarea', cl)[j]; if (d) d.value = t.value; });
      cl.hidden = false;
      cl.classList.remove('minimizing', 'restoring', 'dragging', 'w10-zoom', 'active');
      cl.classList.add('active', 'w10-tvclone');
      Object.assign(cl.style, { position: 'absolute', left: '0', top: '0', width: ww + 'px', height: wh + 'px', transform: `scale(${s})`, zIndex: 'auto' });
      th.style.height = Math.round(wh * s) + 'px'; th.style.width = Math.round(ww * s) + 'px';
      th.replaceChildren(cl);
    });
  }

  /* Network and volume flyouts from the notification area. */
  function trayFly(kind, btn) {
    let f = $('#w10-' + kind);
    if (!f) {
      f = kind === 'net' ? buildNet() : buildVol();
      document.body.append(f);
    }
    const open = f.hidden;
    closeTrayFly();
    if (!open) return;
    A.Desk.closeFlyouts(); A.Menu.closeAll();
    if (kind === 'net') syncNet(f); else syncVol(f);
    f.hidden = false; f.classList.remove('in'); void f.offsetWidth; f.classList.add('in');
    btn.classList.add('on-open'); f._btn = btn;
  }
  function closeTrayFly() { $$('.w10-trayfly').forEach(f => { f.hidden = true; if (f._btn) f._btn.classList.remove('on-open'); }); }
  const qsTile = k => $(`#qs-panel .qs-tile[data-k="${k}"]`);
  function buildNet() {
    const net = (name, state, cur) => H('div', { class: 'w10-net-item' + (cur ? ' cur' : ''), tabindex: 0 },
      H('span', { class: 'w10-net-ic', html: G.wifi }), H('span', { class: 'w10-net-txt' }, H('b', {}, name), H('small', {}, state)),
      cur ? H('span', { class: 'w10-net-act' }, H('button', { type: 'button', class: 'w10-link' }, 'Properties'), H('button', { type: 'button', class: 'w10-net-btn', onclick: () => { const t = qsTile('wifi'); t && t.click(); syncNet($('#w10-net')); } }, 'Disconnect')) : null);
    const tile = (k, label, ic) => H('button', { type: 'button', class: 'w10-ntile', 'data-k': k, onclick: () => { const t = qsTile(k); if (t) t.click(); else A.toast(label + ' is not available'); syncNet($('#w10-net')); } }, H('span', { html: ic }), H('span', {}, label));
    return H('section', { id: 'w10-net', class: 'w10-trayfly w10-net', hidden: true, role: 'dialog', 'aria-label': 'Network connections' },
      H('div', { class: 'w10-net-list' }, net('ErrorOS-Net', 'Connected, secured', true), net('Home-5G', 'Secured'), net('Library guest', 'Open')),
      H('div', { class: 'w10-net-set' }, H('button', { type: 'button', class: 'w10-link', onclick: () => { closeTrayFly(); A.Desk.open('settings'); } }, 'Network & Internet settings'), H('small', {}, 'Change settings, such as making a connection metered.')),
      H('div', { class: 'w10-net-tiles' }, tile('wifi', 'Wi-Fi', G.wifi), tile('plane', 'Airplane mode', G.plane), tile('hotspot', 'Mobile hotspot', S('<path d="M5 11a4.2 4.2 0 0 1 0-6M11 5a4.2 4.2 0 0 1 0 6M3 13a7 7 0 0 1 0-10M13 3a7 7 0 0 1 0 10"/><circle cx="8" cy="8" r="1.2"/>'))));
  }
  function syncNet(f) {
    const off = document.body.classList.contains('wifi-off'), plane = document.body.classList.contains('plane-on');
    $$('.w10-ntile', f).forEach(t => t.classList.toggle('on', t.dataset.k === 'wifi' ? !off : t.dataset.k === 'plane' ? plane : false));
    f.classList.toggle('w10-off', off);
    const cur = $('.w10-net-item.cur small', f); if (cur) cur.textContent = off ? 'Wi-Fi is turned off' : 'Connected, secured';
  }
  function buildVol() {
    const r = H('input', { type: 'range', min: 0, max: 100, 'aria-label': 'Speakers volume' });
    const val = H('span', { class: 'w10-vol-val' });
    const spk = H('button', { type: 'button', class: 'w10-vol-ic', 'aria-label': 'Mute', html: G.vol });
    const push = v => { const q = $('#qs-panel .qs-vol input'); if (q) { q.value = v; q.dispatchEvent(new Event('input', { bubbles: true })); } val.textContent = v; };
    r.addEventListener('input', () => push(r.value));
    let last = 60;
    spk.onclick = () => { if (+r.value) { last = +r.value; r.value = 0; } else r.value = last || 50; push(r.value); };
    return H('section', { id: 'w10-vol', class: 'w10-trayfly w10-vol', hidden: true, role: 'dialog', 'aria-label': 'Volume' },
      H('div', { class: 'w10-vol-head' }, H('span', {}, 'Speakers (ErrorOS Audio)'), H('span', { html: G.chevUp })),
      H('div', { class: 'w10-vol-row' }, spk, r, val));
  }
  function syncVol(f) {
    const q = $('#qs-panel .qs-vol input'); const v = q ? q.value : 60;
    $('input', f).value = v; $('.w10-vol-val', f).textContent = v;
  }

  /* Menus appended to <body>: the power flyout's glyphs and position, the desktop menu's wording. */
  const RESTART = S('<path d="M13.2 8.6A5.3 5.3 0 1 1 11.6 4"/><path d="M12.2 1.2v3.3H8.9"/>');
  const POWER = S('<path d="M8 1.5v6"/><path d="M4.8 3.6a5.5 5.5 0 1 0 6.4 0"/>');
  function dressMenu(m) {
    if (m.classList.contains('power-menu')) {
      const ics = { Sleep: G.moon, 'Shut down': POWER, Restart: RESTART, 'Change era': G.era };
      $$('.menu-item', m).forEach(b => { const l = $('.mi-label', b), ic = $('.mi-ic', b); if (l && ic && ics[l.textContent]) ic.innerHTML = ics[l.textContent]; });
      const from = $('.sm-rail [data-act="power"]');
      if (from && from.offsetParent) { const r = from.getBoundingClientRect(), mr = m.getBoundingClientRect(); m.style.left = r.left + 'px'; m.style.top = Math.max(4, r.top - mr.height) + 'px'; }
    }
    if (m.classList.contains('ctx')) {
      $$('.mi-label', m).forEach(l => { if (l.textContent === 'Paste Shortcut') l.textContent = 'Paste shortcut'; });
    }
  }

  function iconMenu(e, ic) {
    const app = ic.dataset.app, name = ($('.di-label', ic) || ic).textContent;
    const bin = app === 'trash' || /recycle/i.test(name);
    const openIt = () => ic.dispatchEvent(new MouseEvent('dblclick', { bubbles: true }));
    const t = msg => () => A.toast(msg);
    const items = bin
      ? [{ label: 'Open', act: openIt }, { sep: true }, { label: 'Empty Recycle Bin', disabled: true }, { sep: true }, { label: 'Pin to Start', act: t('Pinned to Start') }, { sep: true }, { label: 'Create shortcut', act: t('Shortcuts are not needed on this desk') }, { label: 'Rename', act: t('This name is fixed') }, { sep: true }, { label: 'Properties', act: () => A.Desk.open('settings') }]
      : [{ label: 'Open', act: openIt }, { label: 'Open file location', act: () => A.Desk.open('files', 'apps') }, { sep: true }, { label: 'Pin to Start', act: t('Pinned to Start') }, { label: 'Pin to taskbar', act: t('Already pinned to the taskbar') }, { sep: true },
        { label: 'Send to', sub: [{ label: 'Desktop (create shortcut)', icon: 'computer' }, { label: 'Documents', icon: 'folder', act: () => A.Desk.open('files') }] }, { sep: true },
        { label: 'Cut', disabled: true }, { label: 'Copy', act: t('Copied') }, { sep: true }, { label: 'Create shortcut', act: t('Shortcuts are not needed on this desk') }, { label: 'Delete', act: t('This item is part of the desk') }, { label: 'Rename', act: t('This name is fixed') }, { sep: true }, { label: 'Properties', act: () => A.Desk.open('about') }];
    const m = A.Menu.open(items, e.clientX, e.clientY, { cls: 'ctx' });
    const first = m && $('.menu-item', m); if (first) first.classList.add('w10-default');
  }

  function shutdownAnim() {
    const sd = $('#shutdown'); if (!sd || sd.hidden || !on()) return;
    sd.classList.remove('w10-sd'); void sd.offsetWidth; sd.classList.add('w10-sd');
    if (!$('.w10-sd-msg', sd)) sd.prepend(H('div', { class: 'w10-sd-msg', 'aria-hidden': 'true' }, H('span', { class: 'w10-dots', html: '<i></i><i></i><i></i><i></i><i></i>' }), H('span', {}, 'Shutting down')));
  }


  function once() {
    if (window.__era_2015) return;
    window.__era_2015 = true;
    document.addEventListener('deskera:window', e => { if (on()) dressWindow(e.detail); });
    const sm = $('#start-menu');
    if (sm) new MutationObserver(() => { if (on()) dressStart(); }).observe(sm, { childList: true });
    const cal = $('#cal-panel');
    if (cal) new MutationObserver(() => { if (on()) dressCal(); }).observe(cal, { childList: true, subtree: true });
    const qs = $('#qs-panel');
    if (qs) new MutationObserver(() => { if (on()) dressAC(); }).observe(qs, { childList: true });
    /* Right-click on the taskbar: jump lists rise above the taskbar, menus open upward from the pointer. */
    const tb = $('#taskbar');
    if (tb) tb.addEventListener('contextmenu', e => {
      if (!on()) return;
      const m = $$('.menu-list.ctx').pop(); if (!m) return;
      const pin = e.target.closest('.pin, .task');
      if (pin) {
        m.classList.add('w10-jump');
        const id = pin.dataset.app;
        const first = $('.menu-item', m);
        if (first) first.before(H('div', { class: 'w10-jump-title' }, 'Tasks'));
        const sep = $('.menu-sep', m);
        const unpin = H('button', { type: 'button', class: 'menu-item', role: 'menuitem', html: '<span class="mi-ic">' + S('<path d="M10 1.5l4.5 4.5-2 .7-2.6 2.6.2 3.2-1.3 1.3L5.5 10.5 2 14M5.5 10.5L1.6 6.6l1.3-1.3 3.2.2 2.6-2.6z"/>') + '</span>' }, H('span', { class: 'mi-label' }, pin.classList.contains('pin') ? 'Unpin from taskbar' : 'Pin to taskbar'));
        unpin.onclick = () => { A.Menu.closeAll(); A.toast(pin.classList.contains('pin') ? 'Pinned apps stay pinned in this era' : 'Pinned for this session'); };
        if (sep) sep.after(unpin); else m.append(unpin);
        const r = pin.getBoundingClientRect(), mr = m.getBoundingClientRect();
        m.style.left = Math.max(0, Math.min(innerWidth - mr.width, r.left + r.width / 2 - mr.width / 2)) + 'px';
        m.style.top = (tb.getBoundingClientRect().top - mr.height) + 'px';
        void id;
      } else {
        const mr = m.getBoundingClientRect();
        m.style.top = Math.max(0, e.clientY - mr.height) + 'px';
      }
    });
    /* The hidden-icons chevron opens a small grid of tray icons, centred above the chevron. */
    document.addEventListener('click', e => {
      const chev = on() && e.target.closest && e.target.closest('#tray .tray-chev'); if (!chev) return;
      const m = $$('.menu-list.tray-pop').pop(); if (!m) return;
      m.classList.add('w10-overflow');
      $$('.menu-item', m).forEach(b => { const l = $('.mi-label', b); if (l) { b.title = l.textContent; b.setAttribute('aria-label', l.textContent); } });
      const r = chev.getBoundingClientRect(), mr = m.getBoundingClientRect();
      m.style.left = Math.max(0, Math.min(innerWidth - mr.width, r.left + r.width / 2 - mr.width / 2)) + 'px';
      m.style.top = (r.top - mr.height - 8) + 'px';
    });
    const sd = $('#shutdown');
    if (sd) new MutationObserver(() => shutdownAnim()).observe(sd, { attributes: true, attributeFilter: ['hidden'] });
    /* menus appended to <body>, and swapping the plate icons anywhere they appear (pins, tasks, titles, jump lists, Task View) */
    let pend = [], raf = 0;
    new MutationObserver(ms => {
      if (!on()) return;
      ms.forEach(m => m.addedNodes.forEach(n => {
        if (n.nodeType !== 1) return;
        if (n.parentNode === document.body && n.classList.contains('menu-list')) dressMenu(n);
        pend.push(n);
      }));
      if (!raf && pend.length) raf = requestAnimationFrame(() => { raf = 0; const l = pend; pend = []; l.forEach(n => n.isConnected && flatIcons(n.parentNode || n)); });
    }).observe(document.body, { childList: true, subtree: true });
    const tv = $('#taskview');
    if (tv) new MutationObserver(() => { if (on()) w10TaskView(); }).observe(tv, { childList: true, attributes: true, attributeFilter: ['hidden'] });
    /* the network and volume icons open their own small flyouts; only the speech bubble opens the action center */
    document.addEventListener('click', e => {
      if (!on() || !e.target.closest) return;
      const ti = e.target.closest('#tray-icons .ti-wifi, #tray-icons .ti-vol');
      if (!ti) return;
      e.stopPropagation(); e.preventDefault();
      trayFly(ti.classList.contains('ti-wifi') ? 'net' : 'vol', ti);
    }, true);
    document.addEventListener('pointerdown', e => {
      if (!e.target.closest || e.target.closest('.w10-trayfly, #tray-icons .ti-wifi, #tray-icons .ti-vol')) return;
      closeTrayFly();
    }, true);
    document.addEventListener('keydown', e => { if (e.key === 'Escape') closeTrayFly(); });
    const icons = $('#icons');
    if (icons) icons.addEventListener('contextmenu', e => {
      const ic = on() && e.target.closest('.d-icon'); if (!ic) return;
      e.preventDefault(); e.stopPropagation();
      A.Desk.closeFlyouts();
      $$('.d-icon').forEach(d => d.classList.toggle('selected', d === ic));
      iconMenu(e, ic);
    });
  }

  (window.DeskEraHooks = window.DeskEraHooks || {})[ID] = {
    boot(api) { A = api; },
    desk(api) {
      A = api; once();
      closeTrayFly();
      dressTaskbar(); dressStart(); dressAC(); dressCal();
      flatIcons(document.body);
    },
  };
})();
