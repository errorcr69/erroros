/* ErrorOS era 2027: optional hooks run after the era is built. */
/* Next 2027: the touches the shared shell does not draw by itself.
   - original Fluent-style artwork for the shared full-colour icons that do not suit this era
   - a widgets board that slides in from the left, a hidden-icons flyout under the top bar
   - menus from the bottom bar or the power button open upward; a title-bar system menu
   - maximise from a snapped window, snap preview drawn behind the dragged window
   - tabs in app title bars, an Explorer command bar, a full Calculator, Settings with a nav pane
   - Start search with a preview pane, live thumbnails in Task View
   Everything checks that this era is still the active one. */
(function () {
  const ID = '2027';
  const on = () => document.body.classList.contains('era-' + ID);
  const line = d => `<svg viewBox="0 0 24 24" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${d}</g></svg>`;
  const G = {
    back: line('<path d="M19 12H5.5M11 6l-6 6 6 6"/>'),
    fwd: line('<path d="M5 12h13.5M13 6l6 6-6 6"/>'),
    up: line('<path d="M12 19V5.5M6 11l6-6 6 6"/>'),
    refresh: line('<path d="M19.5 12a7.5 7.5 0 1 1-2.2-5.3"/><path d="M19.5 4.5v4.2h-4.2"/>'),
    home: line('<path d="M4 11l8-6.5 8 6.5"/><path d="M6 9.5V19h4.5v-5h3v5H18V9.5"/>'),
    ext: line('<path d="M13.5 4.5h6v6M19.5 4.5l-8 8"/><path d="M17.5 14v4a1.5 1.5 0 0 1-1.5 1.5H6A1.5 1.5 0 0 1 4.5 18V8A1.5 1.5 0 0 1 6 6.5h4"/>'),
    plus: line('<path d="M12 5v14M5 12h14"/>'),
    x: line('<path d="M7 7l10 10M17 7L7 17"/>'),
    cut: line('<circle cx="7" cy="17" r="2.6"/><circle cx="17" cy="17" r="2.6"/><path d="M8.8 15.2L17 4.5M15.2 15.2L7 4.5"/>'),
    copy: line('<rect x="8.5" y="8.5" width="11" height="11" rx="2"/><path d="M15.5 5.5A1.5 1.5 0 0 0 14 4.5H6A1.5 1.5 0 0 0 4.5 6v8A1.5 1.5 0 0 0 6 15.5"/>'),
    paste: line('<rect x="5" y="5" width="14" height="15.5" rx="2"/><path d="M9 5V3.8h6V5M9 10h6M9 13.5h6M9 17h3.5"/>'),
    rename: line('<rect x="3.5" y="7" width="17" height="10" rx="2"/><path d="M8 10v4M15 4.5v15M13.5 4.5h3M13.5 19.5h3"/>'),
    share: line('<path d="M12 15V4.5M8 8l4-3.5L16 8"/><path d="M7 11H6a1.5 1.5 0 0 0-1.5 1.5v6A1.5 1.5 0 0 0 6 20h12a1.5 1.5 0 0 0 1.5-1.5v-6A1.5 1.5 0 0 0 18 11h-1"/>'),
    del: line('<path d="M4.5 6.5h15M9.5 6.5V4.5h5v2M6.5 6.5l1 13h9l1-13M10.5 10v6.5M13.5 10v6.5"/>'),
    sort: line('<path d="M7 4.5v15M4 16.5l3 3 3-3M13 6.5h7M13 11h5M13 15.5h3"/>'),
    view: line('<rect x="4" y="4" width="7" height="7" rx="1.8"/><rect x="13" y="4" width="7" height="7" rx="1.8"/><rect x="4" y="13" width="7" height="7" rx="1.8"/><rect x="13" y="13" width="7" height="7" rx="1.8"/>'),
    details: line('<rect x="3.5" y="4.5" width="17" height="15" rx="2"/><path d="M14.5 4.5v15"/>'),
    chevD: line('<path d="M7 10l5 5 5-5"/>'),
    search: line('<circle cx="10.5" cy="10.5" r="6"/><path d="M19.5 19.5l-4.6-4.6"/>'),
    menu: line('<path d="M4.5 7h15M4.5 12h15M4.5 17h15"/>'),
    hist: line('<path d="M4.5 12a7.5 7.5 0 1 0 2.2-5.3"/><path d="M4.5 4.5v4h4M12 8v4.5l3 2"/>'),
    save: line('<path d="M5 4.5h11l3.5 3.5v10A1.5 1.5 0 0 1 18 19.5H6A1.5 1.5 0 0 1 4.5 18V6A1.5 1.5 0 0 1 6 4.5z"/><path d="M8 4.5v4.5h7V4.5M7.5 19.5v-6h9v6"/>'),
    brush: line('<path d="M14.5 5.5l4 4-7.5 7.5-4-4z"/><path d="M7 13c-2 0-3 1.5-3 3.5 0 1.3-.5 2-1 2.5 3 .5 6.5-.5 7-3"/>'),
    eraser: line('<path d="M9 19.5h10.5M4.8 14.2l8.4-8.4a1.8 1.8 0 0 1 2.5 0l3 3a1.8 1.8 0 0 1 0 2.5L12 18.1a1.8 1.8 0 0 1-1.3.5H8.4a1.8 1.8 0 0 1-1.3-.5l-2.3-2.3a1.1 1.1 0 0 1 0-1.6z"/><path d="M9 10l5.5 5.5"/>'),
    clear: line('<rect x="4.5" y="4.5" width="15" height="15" rx="2.5"/><path d="M9 9l6 6M15 9l-6 6"/>'),
  };
  /* thin line glyphs for menu items, keyed by label */
  const MENU_GLYPHS = {
    'View': G.view, 'Sort by': G.sort, 'Refresh': G.refresh,
    'New': line('<circle cx="12" cy="12" r="8"/><path d="M12 8.5v7M8.5 12h7"/>'),
    'Display settings': line('<rect x="3.5" y="4.5" width="17" height="11.5" rx="2"/><path d="M9 19.5h6M12 16v3.5"/>'),
    'Personalize': line('<path d="M12 3.5a8.5 8.5 0 1 0 0 17c1.2 0 1.7-.9 1.3-1.8-.4-1 .3-2.1 1.4-2.1h1.8a4 4 0 0 0 4-4c0-5-3.8-9.1-8.5-9.1z"/><circle cx="8" cy="10.5" r="1"/><circle cx="11.5" cy="7.3" r="1"/><circle cx="15.5" cy="8.8" r="1"/>'),
    'Open in Terminal': line('<rect x="3" y="4.5" width="18" height="15" rx="2.5"/><path d="M7 9.5l3 2.5-3 2.5M12.5 15h4.5"/>'),
    'Show more options': line('<rect x="3.5" y="3.5" width="17" height="17" rx="3"/><path d="M8 12h8M12 8v8"/>'),
    'Sleep': line('<path d="M19.5 14.5A7.5 7.5 0 1 1 9.5 4.5a6 6 0 0 0 10 10z"/>'),
    'Shut down': line('<path d="M12 3.5v8M7.2 6.5a7.5 7.5 0 1 0 9.6 0"/>'),
    'Restart': line('<path d="M4.5 12a7.5 7.5 0 1 0 2.2-5.3"/><path d="M4.5 4.5v4.2h4.2"/>'),
    'Task Manager': line('<path d="M3.5 13h4l2-5 3.5 9 2.5-6 1.5 2h3.5"/>'),
    'Show the desktop': line('<rect x="3.5" y="4.5" width="17" height="12" rx="2"/><path d="M8 20h8"/>'),
    'Taskbar settings': line('<circle cx="12" cy="12" r="3"/><path d="M19.4 13.5l1.6 1.2-1.8 3.2-1.9-.7a7 7 0 0 1-1.9 1.1l-.3 2h-3.7l-.3-2a7 7 0 0 1-1.9-1.1l-1.9.7-1.8-3.2 1.6-1.2a7 7 0 0 1 0-2.2L3 10.1l1.8-3.2 1.9.7A7 7 0 0 1 8.6 6.5l.3-2h3.7l.3 2a7 7 0 0 1 1.9 1.1l1.9-.7 1.8 3.2-1.6 1.2a7 7 0 0 1 0 2.2z"/>'),
    'Close window': G.x,
    'Restore': line('<rect x="5" y="8" width="11" height="11" rx="2"/><path d="M8.5 5H17a2 2 0 0 1 2 2v8.5"/>'),
    'Move': line('<path d="M12 3.5v17M3.5 12h17M9.5 6L12 3.5 14.5 6M9.5 18l2.5 2.5 2.5-2.5M6 9.5L3.5 12 6 14.5M18 9.5l2.5 2.5-2.5 2.5"/>'),
    'Size': line('<path d="M5 19L19 5M5 13.5V19h5.5M19 10.5V5h-5.5"/>'),
    'Minimize': line('<path d="M5.5 12h13"/>'),
    'Maximize': line('<rect x="5" y="5" width="14" height="14" rx="2.5"/>'),
    'Close': G.x,
  };
  const dateText = () => new Date().toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short' });
  const setFill = inp => { const min = +inp.min || 0, max = +inp.max || 100; inp.style.setProperty('--v', ((inp.value - min) / (max - min) * 100).toFixed(1) + '%'); };
  let API = null;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const mk = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
  const btn = (cls, html, title, onclick) => { const b = mk('button', cls, html); b.type = 'button'; if (title) { b.title = title; b.setAttribute('aria-label', title); } if (onclick) b.addEventListener('click', onclick); return b; };

  /* ---------------------------------------------------------------- icons
     The shared full-colour icons for Photos, Music, Mail and Messages are phone-style squircles,
     and the Mines icon is a dark mine that vanishes on dark glass. This era swaps them, wherever
     they appear, for original line-free Fluent-style art with no backplate. Each copy gets its own
     gradient ids, because a gradient defined inside a hidden copy would not paint in the others. */
  let uid = 0;
  const ART = {
    photos: u => `<svg viewBox="0 0 24 24" aria-hidden="true"><defs><linearGradient id="${u}a" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6cc4ff"/><stop offset="1" stop-color="#2f6fe4"/></linearGradient><linearGradient id="${u}b" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#4fe3c8"/><stop offset="1" stop-color="#14968c"/></linearGradient></defs><rect x="2.5" y="4" width="19" height="16" rx="3" fill="url(#${u}a)"/><circle cx="16.3" cy="8.8" r="2.1" fill="#ffe58a"/><path d="M2.5 16.4l5.1-5.3a1.3 1.3 0 0 1 1.9 0l3.9 4.1 2.1-2a1.3 1.3 0 0 1 1.8 0l4.2 3.8V17a3 3 0 0 1-3 3h-13a3 3 0 0 1-3-3z" fill="url(#${u}b)"/></svg>`,
    music: u => `<svg viewBox="0 0 24 24" aria-hidden="true"><defs><linearGradient id="${u}a" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffb347"/><stop offset=".55" stop-color="#ff6a7a"/><stop offset="1" stop-color="#e0459c"/></linearGradient></defs><g fill="url(#${u}a)"><path d="M8.2 5.6l11.4-2.7v3.2L10 8.4z"/><rect x="8.2" y="6" width="1.9" height="11.3" rx=".9"/><rect x="17.7" y="3.6" width="1.9" height="11.4" rx=".9"/><ellipse cx="6.7" cy="17.4" rx="3.1" ry="2.5"/><ellipse cx="16.2" cy="15.1" rx="3.1" ry="2.5"/></g></svg>`,
    mail: u => `<svg viewBox="0 0 24 24" aria-hidden="true"><defs><linearGradient id="${u}a" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4b9bff"/><stop offset="1" stop-color="#1d5bd8"/></linearGradient><linearGradient id="${u}b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c3e2ff"/><stop offset="1" stop-color="#86c1ff"/></linearGradient></defs><rect x="2.5" y="5" width="19" height="14" rx="2.6" fill="url(#${u}a)"/><path d="M3.1 6.3C3.5 5.5 4.3 5 5.1 5h13.8c.8 0 1.6.5 2 1.3l-7.6 6.1a2.1 2.1 0 0 1-2.6 0z" fill="url(#${u}b)"/></svg>`,
    messages: u => `<svg viewBox="0 0 24 24" aria-hidden="true"><defs><linearGradient id="${u}a" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#b79cff"/><stop offset="1" stop-color="#6544e0"/></linearGradient></defs><path d="M12 3.5c-5 0-9 3.4-9 7.6 0 2.4 1.3 4.5 3.4 5.9l-.8 3.3 3.8-2c.8.2 1.7.3 2.6.3 5 0 9-3.4 9-7.5S17 3.5 12 3.5z" fill="url(#${u}a)"/><g fill="#fff"><circle cx="8.2" cy="11.2" r="1.2"/><circle cx="12" cy="11.2" r="1.2"/><circle cx="15.8" cy="11.2" r="1.2"/></g></svg>`,
    mines: () => '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="2.5" y="2.5" width="19" height="19" rx="5" fill="#3a3f55"/><path d="M12 5.3v2.4M12 17.3v2.4M4.8 12.5h2.4M16.8 12.5h2.4M6.9 7.4l1.7 1.7M15.4 15.9l1.7 1.7M17.1 7.4l-1.7 1.7M8.6 15.9l-1.7 1.7" stroke="#e8ebf6" stroke-width="1.6" stroke-linecap="round"/><circle cx="12" cy="12.5" r="4.4" fill="#e8ebf6"/><circle cx="10.6" cy="11.1" r="1.1" fill="#3a3f55"/></svg>',
  };
  const PRINT = [['photos', 'ellipse[fill="#ff9500"]'], ['music', 'rect[fill="#ff2d55"]'], ['mail', 'rect[fill="#1e88ff"]'], ['messages', 'rect[fill="#30c85e"]'], ['mines', 'circle[fill="#2d3436"]']];
  const art = id => ART[id]('x27i' + (++uid));
  function swapIcons(root) {
    if (!root || root.nodeType !== 1) return;
    PRINT.forEach(([id, sel]) => {
      const list = root.matches && root.matches(`svg:has(${sel})`) ? [root] : [...root.querySelectorAll(`svg:has(${sel})`)];
      list.forEach(s => { const t = document.createElement('template'); t.innerHTML = art(id); const n = t.content.firstChild; if (s.getAttribute('class')) n.setAttribute('class', s.getAttribute('class')); s.replaceWith(n); });
    });
  }

  /* ---------------------------------------------------------------- basics */
  function dress(api) {
    const { h } = api;
    /* weekday + date before the time, as a status bar shows it */
    const clk = $('#clock');
    if (clk && !clk.querySelector('.x27-date')) clk.prepend(h('span', { class: 'x27-date' }, dateText()));
    /* slider tracks show how far they are filled */
    $$('#qs-panel .qs-slider input').forEach(setFill);
    /* the search pill reads like an assistant prompt */
    const s = $('#tb-search');
    if (s) { s.title = 'Ask or search anything'; s.setAttribute('aria-label', 'Ask or search anything'); }
    const sd = $('#show-desk'); if (sd) sd.title = 'Show desktop';
    $('#tb-widgets') && $('#tb-widgets').setAttribute('aria-label', 'Widgets');
    swapIcons(document.body);
  }

  function menuIcons(m) {
    const plain = m.classList.contains('win-menu') && !m.classList.contains('x27-sys');
    m.querySelectorAll('.menu-item').forEach(b => {
      const label = (b.querySelector('.mi-label') || {}).textContent;
      const g = MENU_GLYPHS[label];
      const ic = b.querySelector('.mi-ic');
      if (!plain && g && ic && !(b.classList.contains('checked'))) ic.innerHTML = g;
      if (m.classList.contains('tray-pop')) { b.title = label; b.setAttribute('aria-label', label); }
    });
    if (m.classList.contains('power-menu')) {
      /* the footer already has its own era button, so the power menu keeps to power */
      const era = [...m.querySelectorAll('.menu-item')].find(b => /era/i.test(b.textContent));
      if (era) { const sep = era.previousElementSibling; era.hidden = true; if (sep && sep.classList.contains('menu-sep')) sep.hidden = true; }
      if (!m.querySelector('.x27-lock-it')) {
        const lk = mk('button', 'menu-item x27-lock-it', `<span class="mi-ic">${I.lock}</span><span class="mi-label">Lock</span>`); lk.type = 'button';
        lk.addEventListener('click', () => { API.Menu.closeAll(); API.Desk.menu(false); lock(); });
        m.prepend(lk);
      }
    }
  }

  /* Menus from the bottom bar or the power button open upward; the hidden-icons flyout drops from the top bar */
  let ctxFrom = null;
  function placeMenu(m) {
    if (m.classList.contains('sub')) return;
    const mr = m.getBoundingClientRect();
    const fit = x => Math.max(8, Math.min(x, innerWidth - mr.width - 8));
    if (m.classList.contains('tray-pop')) {
      const c = $('.tray-chev');
      if (c) { const fr = c.getBoundingClientRect(); m.style.left = fit(fr.left + fr.width / 2 - mr.width / 2) + 'px'; m.style.top = (fr.bottom + 8) + 'px'; m.classList.add('x27-down'); c.classList.add('menu-open'); m._from = c; }
      return;
    }
    if (m.classList.contains('power-menu') && m._from) {
      const fr = m._from.getBoundingClientRect();
      m.style.left = fit(fr.right - mr.width) + 'px';
      m.style.top = Math.max(8, fr.top - mr.height - 4) + 'px';
      m.classList.add('x27-up');
      return;
    }
    if (m.classList.contains('ctx') && ctxFrom) {
      const bar = $('#taskbar');
      const fr = ctxFrom.getBoundingClientRect();
      const br = bar ? bar.getBoundingClientRect() : fr;
      const cx = ctxFrom === bar ? mr.left + mr.width / 2 : fr.left + fr.width / 2;
      m.style.left = fit(cx - mr.width / 2) + 'px';
      m.style.top = Math.max(8, br.top - mr.height - 8) + 'px';
      m.classList.add('x27-up');
    }
    ctxFrom = null;
  }

  /* ------------------------------------------------------------- windows */
  const winOf = el => { for (const w of API.Desk.wins.values()) if (w.el === el) return w; return null; };
  function layerSize() { const L = $('#windows'); return [L.clientWidth, L.clientHeight]; }
  function sizeWin(el, w, hh) {
    if (innerWidth <= 700) return;
    const [W, H] = layerSize();
    w = Math.min(w, W - 20); hh = Math.min(hh, H - 20);
    if (w > el.offsetWidth) el.style.width = w + 'px';
    if (hh > el.offsetHeight) el.style.height = hh + 'px';
    const x = parseFloat(el.style.left) || 10, y = parseFloat(el.style.top) || 10;
    el.style.left = Math.max(10, Math.min(x, W - el.offsetWidth - 10)) + 'px';
    el.style.top = Math.max(10, Math.min(y, H - el.offsetHeight - 10)) + 'px';
  }
  /* maximise from a snapped window really maximises; restore goes back to the snapped place */
  function maximizeSnapped(el) {
    const w = winOf(el); if (!w) return;
    el.classList.remove('snapped'); el.dataset.x27Snap = '1';
    API.Desk.toggleMax(w.id);
  }
  function toggleMaxSmart(el) {
    const w = winOf(el); if (!w) return;
    if (el.classList.contains('snapped')) return maximizeSnapped(el);
    const back = el.dataset.x27Snap && el.classList.contains('maximized');
    API.Desk.toggleMax(w.id);
    if (back) { delete el.dataset.x27Snap; if (!el.classList.contains('maximized')) el.classList.add('snapped'); }
  }
  /* the title-bar system menu */
  function sysMenu(el, x, y) {
    const w = winOf(el); if (!w) return;
    const max = el.classList.contains('maximized'), snap = el.classList.contains('snapped');
    const small = innerWidth <= 700;
    API.Menu.open([
      { label: 'Restore', disabled: !(max || snap) || small, act: () => { if (max) toggleMaxSmart(el); else API.Desk.toggleMax(w.id); } },
      { label: 'Move', disabled: max || small || !window.ErrorOSWow, act: () => window.ErrorOSWow.kbMove(w, 'move') }, { label: 'Size', disabled: max || small || !window.ErrorOSWow, act: () => window.ErrorOSWow.kbMove(w, 'size') },
      { label: 'Minimize', act: () => API.Desk.minimize(w.id) },
      { label: 'Maximize', disabled: max || small, act: () => toggleMaxSmart(el) },
      { sep: true },
      { label: 'Close', key: 'Alt+F4', act: () => { const c = el.querySelector('.wbtn.close'); if (c) c.click(); } },
    ], x, y, { cls: 'win-menu x27-sys' });
  }

  /* tabs in the title bar (Files, Terminal, Browser, Notepad): the tab mirrors the window title */
  function addTabs(d, labelFn) {
    const tb = d.el.querySelector('.titlebar'); if (!tb || tb.querySelector('.x27-tabs')) return null;
    const title = tb.querySelector('.title');
    const tx = mk('span', 'x27-tab-t'); const sync = () => { tx.textContent = labelFn ? labelFn(title.textContent) : title.textContent; };
    sync(); new MutationObserver(sync).observe(title, { childList: true, characterData: true, subtree: true });
    const x = btn('x27-tab-x', G.x, 'Close tab', () => { const c = d.el.querySelector('.wbtn.close'); if (c) c.click(); });
    const tab = mk('div', 'x27-tab'); tab.setAttribute('role', 'tab'); tab.setAttribute('aria-selected', 'true');
    tab.append(mk('span', 'x27-tab-ic', API.ICON[d.app]), tx, x);
    const plus = btn('x27-tab-new', G.plus, 'New tab', () => API.Desk.open(d.app));
    [x, plus].forEach(b => b.addEventListener('pointerdown', e => e.stopPropagation()));
    const wrap = mk('div', 'x27-tabs'); wrap.setAttribute('role', 'tablist'); wrap.append(tab, plus);
    title.after(wrap); tb.classList.add('x27-has-tabs');
    swapIcons(tab);
    return tx;
  }

  /* --------------------------------------------------------------- Notepad */
  function notepad(d) {
    const { el } = d;
    const ta = el.querySelector('textarea'); const st = el.querySelector('.w-status');
    addTabs(d, t => t.replace(/ - Notepad$/, ''));
    if (!ta || !st) return;
    const pos = document.createElement('span');
    const gap = mk('span', 'x27-gap');
    const lab = t => { const s = document.createElement('span'); s.textContent = t; return s; };
    st.replaceChildren(pos, gap, lab('100%'), lab('CRLF'), lab('UTF-8'));
    const upd = () => {
      const before = ta.value.slice(0, ta.selectionStart);
      const lines = before.split('\n');
      pos.textContent = `Ln ${lines.length}, Col ${lines[lines.length - 1].length + 1}` + (ta.selectionEnd > ta.selectionStart ? `   ${ta.selectionEnd - ta.selectionStart} selected` : '');
    };
    ['keyup', 'click', 'select', 'input', 'focus'].forEach(t => ta.addEventListener(t, upd));
    upd();
  }
  function notepadFileMenu(b) {
    const el = b.closest('.window'); const w = winOf(el); if (!w) return;
    const tool = i => () => { const t = el.querySelectorAll('.notepad .toolbar .btn')[i]; if (t) t.click(); };
    const files = API.FS.all();
    const texts = Object.keys(files).filter(n => files[n].type === 'text');
    const r = b.getBoundingClientRect();
    API.Menu.open([
      { label: 'New tab', key: 'Ctrl+N', act: () => API.Desk.open('notepad') },
      { label: 'New window', key: 'Ctrl+Shift+N', act: () => API.Desk.open('notepad') },
      { label: 'Open', key: 'Ctrl+O', act: () => API.Desk.open('files') },
      { label: 'Recent', sub: texts.length ? texts.slice(0, 8).map(n => ({ label: n, act: () => API.Desk.open('notepad', n) })) : [{ label: 'No recent files', disabled: true }] },
      { sep: true },
      { label: 'Save', key: 'Ctrl+S', act: tool(1) },
      { label: 'Save as', key: 'Ctrl+Shift+S', act: tool(1) },
      { label: 'Download a copy', act: tool(2) },
      { sep: true },
      { label: 'Page setup', disabled: true },
      { label: 'Print', key: 'Ctrl+P', act: () => API.toast('No printer is set up') },
      { sep: true },
      { label: 'Close tab', key: 'Ctrl+W', act: () => el.querySelector('.wbtn.close').click() },
      { label: 'Close window', key: 'Ctrl+Shift+W', act: () => el.querySelector('.wbtn.close').click() },
      { label: 'Exit', act: () => el.querySelector('.wbtn.close').click() },
    ], r.left, r.bottom + 2, { from: b, cls: 'win-menu' });
  }

  /* ------------------------------------------------------------ Calculator */
  function calculator(d) {
    const root = d.el.querySelector('.calc'); if (!root || root.classList.contains('x27-calc')) return;
    root.classList.add('x27-calc');
    sizeWin(d.el, 330, 560);
    let cur = '0', acc = null, op = null, fresh = true, mem = 0, err = false;
    const hist = [];
    const fmt = n => !isFinite(n) ? null : String(+(+n).toPrecision(12));
    const group = s => { if (!/^-?\d/.test(s)) return s; const [i, f] = s.split('.'); return i.replace(/\B(?=(\d{3})+(?!\d))/g, ',') + (f != null ? '.' + f : ''); };
    const screen = mk('div', 'calc-screen'); screen.setAttribute('aria-live', 'polite');
    const expr = mk('div', 'x27-calc-expr');
    const show = () => {
      const t = err ? 'Cannot divide by zero' : group(cur);
      screen.textContent = t;
      screen.style.fontSize = t.length > 16 ? '24px' : t.length > 11 ? '32px' : '';
      $$('.x27-mem-r', root).forEach(b => { b.disabled = !mem; });
    };
    const opSym = { '+': '+', '−': '−', '×': '×', '÷': '÷' };
    const run = (a, b, o) => ({ '+': a + b, '−': a - b, '×': a * b, '÷': b === 0 ? NaN : a / b })[o];
    const setErr = () => { err = true; acc = null; op = null; fresh = true; cur = '0'; };
    const unary = (name, f) => {
      const n = Number(cur); const r = fmt(f(n));
      expr.textContent = (op ? fmt(acc) + ' ' + op + ' ' : '') + name.replace('#', group(fmt(n)));
      if (r == null) return setErr();
      cur = r; fresh = true;
    };
    const press = k => {
      if (err && k !== 'C' && k !== 'CE') { err = false; expr.textContent = ''; }
      if (/^\d$/.test(k)) { if (fresh || cur === '0') cur = k; else if (cur.replace(/\D/g, '').length < 16) cur += k; fresh = false; }
      else if (k === '.') { if (fresh) { cur = '0.'; fresh = false; } else if (!cur.includes('.')) cur += '.'; }
      else if (k === 'CE') { cur = '0'; fresh = true; err = false; }
      else if (k === 'C') { cur = '0'; acc = op = null; fresh = true; err = false; expr.textContent = ''; }
      else if (k === '⌫') { if (!fresh) { cur = cur.slice(0, -1); if (!cur || cur === '-') cur = '0'; } }
      else if (k === '±') { if (cur !== '0') cur = cur.startsWith('-') ? cur.slice(1) : '-' + cur; }
      else if (k === '%') { const r = fmt(acc != null ? acc * Number(cur) / 100 : 0); cur = r; fresh = true; expr.textContent = (op ? fmt(acc) + ' ' + op + ' ' : '') + r; }
      else if (k === '1/x') unary('1/(#)', n => 1 / n);
      else if (k === 'x²') unary('sqr(#)', n => n * n);
      else if (k === '√') unary('√(#)', n => n < 0 ? NaN : Math.sqrt(n));
      else if (opSym[k]) {
        if (op != null && !fresh) { const r = fmt(run(acc, Number(cur), op)); if (r == null) { setErr(); show(); return; } acc = Number(r); cur = r; }
        else if (op == null) acc = Number(cur);
        op = k; fresh = true; expr.textContent = group(fmt(acc)) + ' ' + k;
      } else if (k === '=') {
        if (op != null) {
          const b = Number(cur); const r = fmt(run(acc, b, op));
          const e = group(fmt(acc)) + ' ' + op + ' ' + group(fmt(b)) + ' =';
          expr.textContent = e;
          if (r == null) setErr(); else { hist.unshift({ e, r }); cur = r; acc = null; op = null; fresh = true; drawHist(); }
        }
      }
      else if (k === 'MC') mem = 0;
      else if (k === 'MR') { cur = fmt(mem); fresh = true; }
      else if (k === 'M+') { mem += Number(cur); fresh = true; }
      else if (k === 'M−') { mem -= Number(cur); fresh = true; }
      else if (k === 'MS') { mem = Number(cur); fresh = true; }
      show();
    };
    const head = mk('div', 'x27-calc-head');
    const histBtn = btn('x27-cbtn', G.hist, 'History', () => root.classList.toggle('x27-hist-on'));
    head.append(btn('x27-cbtn', G.menu, 'Navigation', () => API.toast('Standard is the only mode here')), mk('b', '', 'Standard'), mk('span', 'x27-calc-sp'), histBtn);
    const memRow = mk('div', 'x27-calc-mem');
    ['MC', 'MR', 'M+', 'M−', 'MS'].forEach(k => { const b = btn('x27-mbtn' + (k === 'MC' || k === 'MR' ? ' x27-mem-r' : ''), null, null, () => press(k)); b.textContent = k; memRow.append(b); });
    const KEYS = ['%', 'CE', 'C', '⌫', '1/x', 'x²', '√', '÷', '7', '8', '9', '×', '4', '5', '6', '−', '1', '2', '3', '+', '±', '0', '.', '='];
    const grid = mk('div', 'calc-keys x27-keys');
    KEYS.forEach(k => {
      const b = btn('btn' + (k === '=' ? ' eq' : /^[\d.±]$/.test(k) ? ' x27-num' : ' x27-fn'), k === '⌫' ? '<svg viewBox="0 0 24 24" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" stroke-linecap="round"><path d="M8.5 5.5H19a1.5 1.5 0 0 1 1.5 1.5v10a1.5 1.5 0 0 1-1.5 1.5H8.5L3.5 12z"/><path d="M11 9.5l5 5M16 9.5l-5 5"/></g></svg>' : null, k === '⌫' ? 'Backspace' : null, () => press(k));
      if (k !== '⌫') b.textContent = k === '√' ? '²√x' : k;
      grid.append(b);
    });
    const histPane = mk('div', 'x27-calc-hist');
    function drawHist() {
      histPane.replaceChildren(mk('b', 'x27-hist-h', 'History'));
      if (!hist.length) histPane.append(mk('p', 'x27-hist-empty', "There's no history yet"));
      hist.slice(0, 20).forEach(it => { const b = btn('x27-hist-it', null, null, () => { cur = it.r; fresh = true; err = false; root.classList.remove('x27-hist-on'); show(); }); b.append(mk('small', '', it.e), mk('span', '', group(it.r))); histPane.append(b); });
    }
    drawHist();
    root.replaceChildren(head, expr, screen, memRow, grid, histPane);
    show();
    d.el.addEventListener('keydown', e => {
      if (!on() || e.target.closest('input, textarea')) return;
      const map = { '*': '×', '/': '÷', '-': '−', '+': '+', Enter: '=', '=': '=', Escape: 'C', Delete: 'CE', Backspace: '⌫', '.': '.', ',': '.', '%': '%', '@': '√', r: '1/x', q: 'x²', F9: '±' };
      const k = /^\d$/.test(e.key) ? e.key : map[e.key];
      if (k) { e.preventDefault(); e.stopPropagation(); press(k); }
    }, true);
  }

  /* --------------------------------------------------------------- Files */
  function files(d) {
    const { el, body } = d;
    const ex = body.querySelector('.explorer'); if (!ex || body.querySelector('.x27-cmdbar')) return;
    sizeWin(el, 800, 500);
    addTabs(d);
    const bar = ex.querySelector('.fx-bar'), up = ex.querySelector('.fx-up'), crumb = ex.querySelector('.fx-path'), grid = ex.querySelector('.files'), side = ex.querySelector('aside');
    const FS = API.FS;
    let hist = [], idx = -1, moving = false, clip = null;
    const go = name => { const b = [...side.querySelectorAll('button')].find(x => x.textContent.trim() === name); if (b) b.click(); };
    const back = btn('btn x27-nav', G.back, 'Back', () => { if (idx > 0) { moving = true; go(hist[--idx]); moving = false; navState(); } });
    const fwd = btn('btn x27-nav', G.fwd, 'Forward', () => { if (idx < hist.length - 1) { moving = true; go(hist[++idx]); moving = false; navState(); } });
    const ref = btn('btn x27-nav', G.refresh, 'Refresh', () => go(crumb.textContent));
    up.innerHTML = G.up; up.title = 'Up';
    const navState = () => { back.disabled = idx <= 0; fwd.disabled = idx >= hist.length - 1; };
    bar.insertBefore(back, up); bar.insertBefore(fwd, up); up.after(ref);
    const q = mk('input', 'field x27-fsearch'); q.type = 'search'; q.setAttribute('aria-label', 'Search'); q.autocomplete = 'off';
    const filter = () => { const v = q.value.trim().toLowerCase(); $$('.file', grid).forEach(f => { f.hidden = !!v && !(f.title || '').toLowerCase().includes(v); }); };
    q.addEventListener('input', filter);
    bar.append(q);
    const setPh = () => { q.placeholder = 'Search ' + crumb.textContent; };
    new MutationObserver(() => {
      setPh(); q.value = ''; filter(); sel();
      if (!moving) { hist = hist.slice(0, idx + 1); if (hist[idx] !== crumb.textContent) { hist.push(crumb.textContent); idx = hist.length - 1; } }
      navState();
    }).observe(crumb, { childList: true, characterData: true, subtree: true });
    hist = [crumb.textContent]; idx = 0; setPh(); navState();
    /* command bar */
    const selected = () => { const f = grid.querySelector('.file.sel'); return f && FS.all()[f.title] ? f.title : null; };
    const cmd = mk('div', 'x27-cmdbar'); cmd.setAttribute('role', 'toolbar');
    const newBtn = btn('x27-cmd x27-new', `${G.plus}<span>New</span>${G.chevD}`, 'New', e => {
      const r = e.currentTarget.getBoundingClientRect();
      API.Menu.open([{ label: 'Folder', disabled: true }, { sep: true }, { label: 'Text document', icon: 'doc', act: () => API.Desk.open('notepad') }, { label: 'Drawing', icon: 'pic', act: () => API.Desk.open('paint') }], r.left, r.bottom + 4, { from: e.currentTarget, cls: 'win-menu x27-sys' });
    });
    newBtn.setAttribute('data-menu-host', '');
    const vsep = () => mk('span', 'x27-vsep');
    const act = (g, t, f) => { const b = btn('x27-cmd x27-ic', g, t, f); b.dataset.sel = '1'; return b; };
    const cutB = act(G.cut, 'Cut', () => { const n = selected(); if (n) { clip = { n, cut: true }; API.toast('Cut ' + n); } });
    const copyB = act(G.copy, 'Copy', () => { const n = selected(); if (n) { clip = { n, cut: false }; API.toast('Copied ' + n); } });
    const pasteB = btn('x27-cmd x27-ic', G.paste, 'Paste', () => {
      if (!clip) return API.toast('Nothing to paste');
      const all = FS.all(), f = all[clip.n]; if (!f) return;
      if (clip.cut) { clip = null; return go('Documents'); }
      const dot = clip.n.lastIndexOf('.'); const nn = dot > 0 ? clip.n.slice(0, dot) + ' - Copy' + clip.n.slice(dot) : clip.n + ' - Copy';
      FS.save(nn, f.type, f.data); go('Documents');
    });
    const renB = act(G.rename, 'Rename', () => { const n = selected(); if (!n) return; const nn = prompt('Rename', n); if (!nn || nn === n) return; const f = FS.all()[n]; FS.save(nn, f.type, f.data); FS.remove(n); go('Documents'); });
    const shareB = act(G.share, 'Share', () => API.toast('Sharing stays in this browser'));
    const delB = act(G.del, 'Delete', () => { const n = selected(); if (n && confirm('Delete ' + n + '?')) { FS.remove(n); go('Documents'); } });
    const sortB = btn('x27-cmd', `${G.sort}<span>Sort</span>${G.chevD}`, 'Sort', e => {
      const r = e.currentTarget.getBoundingClientRect();
      const sortBy = dir => () => { const items = $$('.file', grid).sort((a, b) => a.title.localeCompare(b.title) * dir); grid.append(...items); };
      API.Menu.open([{ label: 'Name, A to Z', act: sortBy(1) }, { label: 'Name, Z to A', act: sortBy(-1) }], r.left, r.bottom + 4, { from: e.currentTarget, cls: 'win-menu' });
    });
    const viewB = btn('x27-cmd', `${G.view}<span>View</span>${G.chevD}`, 'View', e => {
      const r = e.currentTarget.getBoundingClientRect(); const list = grid.classList.contains('x27-list');
      API.Menu.open([{ label: 'Large icons', check: !list, act: () => grid.classList.remove('x27-list') }, { label: 'List', check: list, act: () => grid.classList.add('x27-list') }], r.left, r.bottom + 4, { from: e.currentTarget, cls: 'win-menu' });
    });
    [sortB, viewB].forEach(b => b.setAttribute('data-menu-host', ''));
    const det = mk('div', 'x27-details');
    const detB = btn('x27-cmd x27-det-btn', `${G.details}<span>Details</span>`, 'Details', () => { ex.classList.toggle('x27-det-on'); detB.classList.toggle('on', ex.classList.contains('x27-det-on')); sel(); });
    cmd.append(newBtn, vsep(), cutB, copyB, pasteB, renB, shareB, delB, vsep(), sortB, viewB, mk('span', 'x27-sp'), detB);
    body.insertBefore(cmd, ex);
    ex.append(det);
    function sel() {
      const f = grid.querySelector('.file.sel');
      $$('[data-sel]', cmd).forEach(b => { b.disabled = !selected(); });
      if (!ex.classList.contains('x27-det-on')) return;
      if (!f) { det.innerHTML = ''; det.append(mk('span', 'x27-det-ic', API.ICON.folder), mk('b', '', crumb.textContent), mk('small', '', grid.querySelectorAll('.file').length + ' items')); swapIcons(det); return; }
      const all = FS.all()[f.title];
      det.innerHTML = '';
      det.append(mk('span', 'x27-det-ic', f.querySelector('svg') ? f.querySelector('svg').outerHTML : ''), mk('b', '', f.title),
        mk('small', '', all ? (all.type === 'image' ? 'PNG image' : 'Text document') + ' · ' + Math.max(1, Math.round((all.data || '').length / 1024)) + ' KB' : 'Item'));
    }
    grid.addEventListener('click', () => setTimeout(sel, 0));
    sel();
  }

  /* -------------------------------------------------------------- Settings */
  /* Settings > Hybrid Intelligence: the on-device assistant switches, shared with the Assistant panel */
  function hybridCard() {
    const v = AI_SET();
    const c = mk('section', 'x27-gen x27-hyb');
    const head = mk('div', 'x27-hyb-h');
    head.append(mk('span', 'x27-hyb-orb', spark()), (() => { const t = mk('div', 'x27-hyb-t'); t.append(mk('b', '', 'Local Assist'), mk('small', '', 'A small model that runs on this PC. Nothing you type leaves the device unless you allow it.')); return t; })());
    const tg = (k, label, sub) => {
      const r = mk('label', 'x27-hyb-row'); const t = mk('span', 'x27-hyb-l'); t.append(mk('b', '', label), mk('small', '', sub));
      const w = mk('span', 'x27-tgl x27-lq'); const i = mk('input'); i.type = 'checkbox'; i.checked = !!AI_SET()[k]; i.setAttribute('aria-label', label); w.append(i, mk('i'));
      i.addEventListener('change', () => { const s = AI_SET(); s[k] = i.checked; API.store.set('x27.ai', s); if (k === 'on') c.classList.toggle('x27-off', !i.checked); });
      r.append(t, w); return r;
    };
    const opts = mk('div', 'x27-hyb-opts');
    opts.append(
      tg('local', 'Keep it on this device', 'Answer with the local model first, reach out only when you ask'),
      tg('files', 'Read my documents', 'Let Local Assist look through files you have opened here'),
      tg('act', 'Act for me', 'Open apps and flip settings when you ask it to'));
    const meter = mk('div', 'x27-hyb-m');
    meter.append(mk('span', '', '<small>Model on disk</small><b>2.4 GB</b>'), mk('span', '', '<small>Neural engine</small><b>Idle · 3%</b>'), mk('span', '', '<small>Sent to the cloud today</small><b>0 requests</b>'));
    c.append(head, tg('on', 'Local Assist', 'Turn the on-device helper on or off'), opts, meter);
    c.classList.toggle('x27-off', !v.on);
    return c;
  }

  /* -------------------------------------------- glass sticky note on the desktop */
  function note() {
    if (!on() || $('#x27-note') || API.store.get('x27.note.hide', false)) return;
    const n = mk('section', 'x27-note'); n.id = 'x27-note'; n.setAttribute('aria-label', 'Sticky note');
    const hd = mk('header', 'x27-note-h');
    hd.append(mk('span', 'x27-note-dot'), mk('span', 'x27-note-t', 'Note'), btn('x27-note-x', G.x, 'Hide note (bring it back from Widgets, +)', () => { API.store.set('x27.note.hide', true); n.classList.add('x27-out'); setTimeout(() => n.remove(), 200); }));
    const ta = mk('textarea', 'x27-note-in'); ta.spellcheck = false; ta.setAttribute('aria-label', 'Note text');
    ta.placeholder = 'Jot something down…'; ta.value = API.store.get('x27.note.text', 'Ideas for the weekend\n· try the new trail\n· call the bakery');
    let st = 0; ta.addEventListener('input', () => { clearTimeout(st); st = setTimeout(() => API.store.set('x27.note.text', ta.value), 250); });
    n.append(hd, ta);
    const pos = API.store.get('x27.note.pos', null);
    const place = () => {
      const D = $('#desktop'); const W = D.clientWidth, H = D.clientHeight;
      const p = pos || { x: W - 240 - 24, y: 64 };
      n.style.left = Math.max(4, Math.min(p.x, W - 230)) + 'px'; n.style.top = Math.max(52, Math.min(p.y, H - 160)) + 'px';
    };
    $('#desktop').append(n); place();
    /* drag by the header: transform while moving, left/top written once on release */
    let sx = 0, sy = 0, dx = 0, dy = 0, drag = false;
    hd.addEventListener('pointerdown', e => {
      if (e.button !== 0 || e.target.closest('button')) return;
      drag = true; sx = e.clientX; sy = e.clientY; dx = dy = 0; hd.setPointerCapture(e.pointerId); n.classList.add('x27-drag');
    });
    hd.addEventListener('pointermove', e => { if (!drag) return; dx = e.clientX - sx; dy = e.clientY - sy; n.style.transform = `translate(${dx}px,${dy}px)`; });
    const end = () => {
      if (!drag) return; drag = false; n.classList.remove('x27-drag'); n.style.transform = '';
      const p = { x: n.offsetLeft + dx, y: n.offsetTop + dy }; API.store.set('x27.note.pos', p);
      const D = $('#desktop'); n.style.left = Math.max(4, Math.min(p.x, D.clientWidth - 230)) + 'px'; n.style.top = Math.max(52, Math.min(p.y, D.clientHeight - 160)) + 'px';
    };
    hd.addEventListener('pointerup', end); hd.addEventListener('pointercancel', end);
  }

  /* ------------------------------------------ liquid controls (usable by any 2027 surface)
     .qs-slider input / input.x27-lq-range: while dragged the knob turns into a lens that magnifies the track.
     .x27-tgl.x27-lq / .switch: the knob stretches like a drop when it is switched. Transform/opacity only. */
  const calmUI = () => document.documentElement.classList.contains('perf-lite') || document.body.classList.contains('no-motion') || matchMedia('(prefers-reduced-motion: reduce)').matches;
  function lensFor(inp) {
    const host = inp.parentElement; let L = host.querySelector(':scope > .x27-lens');
    if (!L) { L = mk('span', 'x27-lens'); L.setAttribute('aria-hidden', 'true'); L.append(mk('span', 'x27-lens-in')); host.append(L); }
    return L;
  }
  function lensMove(inp, L) {
    const min = +inp.min || 0, max = +inp.max || 100, f = (inp.value - min) / (max - min);
    const w = inp.offsetWidth, x = 10 + (w - 20) * f, R = 21;
    const cx = inp.offsetLeft + x, cy = inp.offsetTop + inp.offsetHeight / 2;
    L.style.transform = `translate(${cx - R}px,${cy - R}px)`;
    const inn = L.firstChild; inn.style.width = w + 'px'; inn.style.setProperty('--v', (f * 100).toFixed(1) + '%');
    inn.style.transformOrigin = `${x}px 50%`; inn.style.transform = `translateX(${R - x}px) scale(2.4)`;
  }
  function liquidSwitch(root) {
    $$('.switch > input[type="checkbox"]', root).forEach(i => {
      if (i.parentElement.classList.contains('x27-lq')) return;
      const w = mk('span', 'x27-tgl x27-lq x27-lq-sw'); i.before(w); w.append(i, mk('i'));
    });
  }
  function stretch(w, dirOn) {
    if (calmUI() || !w) return;
    w.classList.remove('x27-lq-on', 'x27-lq-off'); void w.offsetWidth; w.classList.add(dirOn ? 'x27-lq-on' : 'x27-lq-off');
  }
  function liquidOnce() {
    document.addEventListener('pointerdown', e => {
      if (!on() || calmUI() || !e.target.matches || !e.target.matches('.qs-slider input, input.x27-lq-range')) return;
      const inp = e.target, L = lensFor(inp);
      inp.classList.add('x27-lensing'); L.classList.add('on');
      requestAnimationFrame(() => lensMove(inp, L));
      const mv = () => lensMove(inp, L);
      const up = () => { inp.classList.remove('x27-lensing'); L.classList.remove('on'); inp.removeEventListener('input', mv); removeEventListener('pointerup', up, true); removeEventListener('pointercancel', up, true); };
      inp.addEventListener('input', mv); addEventListener('pointerup', up, true); addEventListener('pointercancel', up, true);
    }, true);
    document.addEventListener('change', e => {
      if (!on() || !e.target.closest) return;
      const w = e.target.closest('.x27-tgl'); if (w && e.target.type === 'checkbox') stretch(w, e.target.checked);
    });
    document.addEventListener('click', e => {
      if (!on() || !e.target.closest) return;
      const t = e.target.closest('#qs-panel .qs-tile'); if (!t) return;
      const ic = t.querySelector('.qs-ic'); requestAnimationFrame(() => stretch(ic, t.classList.contains('on')));
    });
  }

  function settings(d) {
    const s = d.body.querySelector('.settings'); if (!s || s.classList.contains('x27-set')) return;
    s.classList.add('x27-set'); liquidSwitch(s);
    sizeWin(d.el, 900, 620);
    const secs = {}; $$(':scope > section', s).forEach(x => { secs[(x.querySelector('h3') || {}).textContent] = x; });
    const qsTile = k => $(`#qs-panel .qs-tile[data-k="${k}"]`);
    const sw = (label, k) => {
      const t = qsTile(k); const l = mk('label', 'switch'); const i = mk('input'); i.type = 'checkbox'; i.checked = !!(t && t.classList.contains('on'));
      i.addEventListener('change', () => { const tt = qsTile(k); if (tt && tt.classList.contains('on') !== i.checked) tt.click(); });
      const w = mk('span', 'x27-tgl x27-lq x27-lq-sw'); w.append(i, mk('i')); l.append(w, document.createTextNode(label)); return l;
    };
    const card = (title, ...kids) => { const c = mk('section', 'x27-gen'); c.append(mk('h3', '', title), ...kids); return c; };
    const row = (a, b) => { const r = mk('div', 'x27-row'); r.append(mk('span', '', a), mk('span', 'x27-row-v', b)); return r; };
    const themeCard = () => { const l = mk('label', 'switch'); const i = mk('input', 'x27-theme-sw'); i.type = 'checkbox'; i.checked = isDark(); i.addEventListener('change', () => applyTheme(i.checked)); l.append(i, document.createTextNode('Dark mode')); return card('Colours', l, row('Wallpaper', 'Lilac silk (light) · Aurora (dark)')); };
    const C = { sys: '#5fa8ff', dev: '#4fc3f7', net: '#7aa2ff', per: '#ff9d6c', apps: '#b38cff', acc: '#4fd1a5', time: '#ffc857', ax: '#7cc7ff' };
    const PAGES = [
      ['system', 'System', C.sys, line('<rect x="3.5" y="4.5" width="17" height="11.5" rx="2"/><path d="M9 19.5h6M12 16v3.5"/>'), () => [secs.Effects, secs.Storage]],
      ['devices', 'Bluetooth & devices', C.dev, line('<path d="M7.5 7.5l9 9-4.5 4V3.5l4.5 4-9 9"/>'), () => [card('Bluetooth', sw('Bluetooth', 'bt'), row('Devices', 'None paired'))]],
      ['network', 'Network & internet', C.net, line('<path d="M3 9a13 13 0 0 1 18 0M6.5 12.5a8 8 0 0 1 11 0M10 16a3 3 0 0 1 4 0"/><circle cx="12" cy="19" r=".6"/>'), () => [card('Connections', sw('Wi-Fi', 'wifi'), sw('Airplane mode', 'plane'))]],
      ['personal', 'Personalisation', C.per, line('<path d="M12 3.5a8.5 8.5 0 1 0 0 17c1.2 0 1.7-.9 1.3-1.8-.4-1 .3-2.1 1.4-2.1h1.8a4 4 0 0 0 4-4c0-5-3.8-9.1-8.5-9.1z"/><circle cx="8" cy="10.5" r="1"/><circle cx="11.5" cy="7.3" r="1"/><circle cx="15.5" cy="8.8" r="1"/>'), () => [themeCard(), secs.Background, secs['Desktop eras'], secs['Phone eras']], 'Personalisation › Themes'],
      ['apps', 'Apps', C.apps, G.view, () => { const c = card('Installed apps'); API.sortedApps().forEach(id => { const r = mk('div', 'x27-row x27-app'); r.append(mk('span', 'x27-app-ic', API.ICON[id]), mk('span', '', API.APPS[id].name), btn('btn', null, null, () => API.Desk.open(id))); r.lastChild.textContent = 'Open'; c.append(r); }); swapIcons(c); return [c]; }],
      ['accounts', 'Accounts', C.acc, line('<circle cx="12" cy="8" r="3.8"/><path d="M4.5 20c.6-4 3.6-6.4 7.5-6.4s6.9 2.4 7.5 6.4"/>'), () => [secs.You, secs['Sign-in']].filter(Boolean)],
      ['time', 'Time & language', C.time, line('<circle cx="12" cy="12" r="8"/><path d="M12 7.5V12l3 2"/>'), () => { const n = new Date(); return [card('Date & time', row('Time', n.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' })), row('Date', n.toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })), row('Time zone', Intl.DateTimeFormat().resolvedOptions().timeZone || 'Local'), row('Language', navigator.language || 'English'))]; }],
      ['hybrid', 'Hybrid Intelligence', '#a07bff', line('<path d="M12 3.5c.6 3.8 2.2 5.4 6 6-3.8.6-5.4 2.2-6 6-.6-3.8-2.2-5.4-6-6 3.8-.6 5.4-2.2 6-6z"/><path d="M18.5 15.5c.3 1.6.9 2.2 2.5 2.5-1.6.3-2.2.9-2.5 2.5-.3-1.6-.9-2.2-2.5-2.5 1.6-.3 2.2-.9 2.5-2.5z"/>'), () => [hybridCard()]],
      ['access', 'Accessibility', C.ax, line('<circle cx="12" cy="4.8" r="1.6"/><path d="M5 8.5l7 1.5 7-1.5M12 10v4.5l-3 6M12 14.5l3 6"/>'), () => [secs.Effects]],
    ];
    const nav = mk('nav', 'x27-snav');
    const prof = mk('div', 'x27-prof');
    prof.append(mk('span', 'sm-avatar x27-av'), mk('span', 'x27-prof-t', `<b></b><small>Local account</small>`));
    prof.querySelector('b').textContent = API.store.get('userName', 'User');
    const find = mk('input', 'field x27-sfind'); find.type = 'search'; find.placeholder = 'Find a setting'; find.setAttribute('aria-label', 'Find a setting');
    nav.append(prof, find);
    const page = mk('div', 'x27-spage');
    const htitle = mk('h1', 'x27-stitle');
    const content = mk('div', 'x27-scontent');
    page.append(htitle, content);
    const pool = mk('div'); pool.hidden = true; Object.values(secs).forEach(x => pool.append(x));
    const btns = PAGES.map(([k, label, c, ic, get, title]) => {
      const b = btn('x27-nav-it', `<span class="x27-nav-ic" style="color:${c}">${ic}</span><span>${label}</span>`, null, () => {
        btns.forEach(x => x.classList.toggle('on', x === b));
        $$(':scope > *', content).forEach(x => (x.parentNode === content && Object.values(secs).includes(x) ? pool.append(x) : x.remove()));
        content.append(...get().filter(Boolean));
        htitle.textContent = title || label;
        content.scrollTop = 0; page.scrollTop = 0;
        page.classList.remove('x27-in'); void page.offsetWidth; page.classList.add('x27-in');
      });
      b.dataset.k = k; nav.append(b); return b;
    });
    find.addEventListener('input', () => { const v = find.value.trim().toLowerCase(); btns.forEach(b => { b.hidden = !!v && !b.textContent.toLowerCase().includes(v); }); });
    s.replaceChildren(nav, page, pool);
    btns[3].click();
  }

  /* --------------------------------------------------------------- others */
  function browser(d) {
    const tb = d.body.querySelector('.browser .toolbar'); if (!tb || tb.classList.contains('x27-b')) return;
    tb.classList.add('x27-b');
    const frame = d.body.querySelector('iframe'); const form = tb.querySelector('form'); const url = form.querySelector('input');
    const tabT = addTabs(d, () => 'Start page');
    const [home, newTab] = [tb.firstElementChild, tb.lastElementChild];
    const go = form.querySelector('.btn');
    const nav = (dir) => () => { try { frame.contentWindow.history.go(dir); } catch (e) { /* another site: the browser keeps its own history */ } };
    tb.insertBefore(btn('btn x27-nav', G.back, 'Back', nav(-1)), home);
    tb.insertBefore(btn('btn x27-nav', G.fwd, 'Forward', nav(1)), home);
    tb.insertBefore(btn('btn x27-nav', G.refresh, 'Refresh', () => { if (frame.getAttribute('src')) frame.src = frame.src; else { const s = frame.srcdoc; frame.srcdoc = ''; frame.srcdoc = s; } }), home);
    home.innerHTML = G.home; home.classList.add('x27-nav'); home.title = 'Home';
    go.innerHTML = G.fwd; go.classList.add('x27-nav', 'x27-go'); go.title = 'Go'; go.setAttribute('aria-label', 'Go');
    newTab.innerHTML = G.ext; newTab.classList.add('x27-nav'); newTab.title = 'Open in a new browser tab'; newTab.setAttribute('aria-label', 'Open in a new browser tab');
    form.addEventListener('submit', () => setTimeout(() => { if (tabT) { try { tabT.textContent = new URL(url.value).hostname.replace(/^www\./, '') || 'Start page'; } catch (e) { tabT.textContent = url.value; } } }, 0));
    home.addEventListener('click', () => { if (tabT) tabT.textContent = 'Start page'; });
  }
  function paint(d) {
    const tb = d.body.querySelector('.paint .toolbar'); if (!tb || tb.classList.contains('x27-p')) return;
    tb.classList.add('x27-p');
    sizeWin(d.el, 760, 500);
    d.el.querySelectorAll('input[type="range"]').forEach(setFill);
    const bs = [...tb.querySelectorAll(':scope > .btn')];
    const [er, cl, sv] = bs;
    const label = (b, g) => { const t = b.textContent; b.innerHTML = g + '<span></span>'; b.lastChild.textContent = t; b.title = t; };
    if (sv) { label(sv, G.save); tb.prepend(sv); }
    const grp = mk('span', 'x27-pgrp'); grp.append(mk('span', 'x27-plab', G.brush));
    const range = tb.querySelector('input[type="range"]');
    if (er) label(er, G.eraser); if (cl) label(cl, G.clear);
    if (er && cl) { const tools = mk('span', 'x27-pgrp'); tools.append(er, cl); sv.after(tools); }
    if (range) { grp.append(range); tb.append(grp); }
    const sws = [...tb.querySelectorAll(':scope > .swatch')];
    if (sws.length) { const cg = mk('span', 'x27-pgrp x27-swg'); cg.append(...sws); tb.append(cg); }
  }
  function terminal(d) { addTabs(d, () => 'Terminal'); }
  function clock(d) {
    const big = d.body.querySelector(':scope > div > div:first-child'); if (!big || d.body.querySelector('.x27-clk')) return;
    const mine = mk('div', 'x27-clk'); big.after(mine); big.hidden = true;
    const tick = () => { if (!mine.isConnected) return; mine.textContent = new Date().toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit', second: '2-digit' }); setTimeout(tick, 1000 - Date.now() % 1000 + 5); };
    tick();
  }
  function about(d) { sizeWin(d.el, 440, 380); }
  function mines(d) { sizeWin(d.el, 340, 500); }

  /* ----------------------------------------------------------- Start search */
  function preview(id) {
    const sec = $('#start-menu .sm-all-sec'); if (!sec) return;
    let p = sec.querySelector('.x27-preview');
    if (!p) { p = mk('div', 'x27-preview'); sec.append(p); }
    if (!id || !API.APPS[id]) { p.hidden = true; return; }
    p.hidden = false;
    if (p.dataset.app === id) return;
    p.dataset.app = id;
    const close = () => API.Desk.menu(false);
    p.replaceChildren(mk('span', 'x27-pv-ic', API.ICON[id]), mk('b', 'x27-pv-name'), mk('small', 'x27-pv-kind', 'App'));
    p.querySelector('.x27-pv-name').textContent = API.APPS[id].name;
    const acts = mk('div', 'x27-pv-acts');
    acts.append(
      btn('x27-pv-act', G.ext + '<span>Open</span>', null, () => { close(); API.Desk.open(id); }),
      btn('x27-pv-act', G.plus + '<span>Open in a new window</span>', null, () => { close(); API.Desk.open(id); }),
      btn('x27-pv-act', MENU_GLYPHS['Taskbar settings'] + '<span>App settings</span>', null, () => { close(); API.Desk.open('settings'); }));
    const un = btn('x27-pv-act', G.del + '<span>Uninstall</span>'); un.disabled = true; acts.append(un);
    p.append(acts);
    swapIcons(p);
  }
  function searchChanged() {
    const m = $('#start-menu'); if (!m) return;
    if (m.dataset.view !== 'search') return preview(null);
    const first = m.querySelector('#sm-apps .sm-app');
    preview(first ? first.dataset.app : null);
  }

  /* ------------------------------------------------------------- Task View */
  function thumbs() {
    const cards = $$('#taskview .tv-card'); const list = [...API.Desk.wins.values()];
    cards.forEach((c, i) => {
      const w = list[i]; const th = c.querySelector('.tv-thumb'); if (!w || !th || th.classList.contains('x27-live')) return;
      const src = w.el.querySelector('.body'); if (!src) return;
      const W = parseFloat(w.el.style.width) || w.el.offsetWidth || 600, H = (parseFloat(w.el.style.height) || w.el.offsetHeight || 400) - 40;
      const clone = src.cloneNode(true);
      clone.querySelectorAll('iframe').forEach(f => f.replaceWith(mk('div', 'x27-tv-page')));
      const cvs = src.querySelectorAll('canvas'); clone.querySelectorAll('canvas').forEach((cv, j) => { try { const im = mk('img'); im.src = cvs[j].toDataURL(); im.style.cssText = 'width:100%;height:100%;display:block'; cv.replaceWith(im); } catch (e) { /* tainted */ } });
      const tas = src.querySelectorAll('textarea'); clone.querySelectorAll('textarea').forEach((t, j) => { t.textContent = tas[j].value; });
      clone.querySelectorAll('[id]').forEach(x => x.removeAttribute('id'));
      clone.removeAttribute('tabindex');
      const inner = mk('div', 'x27-tv-inner'); inner.dataset.app = w.app;
      const s = Math.min(280 / W, 158 / H);
      inner.style.cssText = `width:${W}px;height:${H}px;transform:scale(${s})`;
      inner.append(clone);
      th.replaceChildren(inner); th.classList.add('x27-live'); th.setAttribute('aria-hidden', 'true'); th.inert = true;
    });
  }

  /* --------------------------------------------------------------- Widgets */
  function widgets() {
    const old = $('#x27-widgets');
    const wb = $('#tb-widgets');
    if (old) { closeWidgets(); return; }
    API.Desk.closeFlyouts(); API.Menu.closeAll();
    const p = mk('section', 'x27-widgets'); p.id = 'x27-widgets'; p.setAttribute('role', 'dialog'); p.setAttribute('aria-label', 'Widgets');
    const now = new Date(); const hr = now.getHours();
    const head = mk('header', 'x27-wh');
    const ht = mk('div', 'x27-wh-t'); ht.append(mk('b', '', hr < 12 ? 'Good morning' : hr < 18 ? 'Good afternoon' : 'Good evening'), mk('small', '', now.toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long' })));
    head.append(ht, btn('x27-wh-btn', G.plus, 'Add a sticky note', () => { closeWidgets(); API.store.set('x27.note.hide', false); note(); }), btn('x27-wh-btn', G.x, 'Close', closeWidgets));
    const card = (cls, app, ...kids) => { const c = btn('x27-wcard ' + cls, null, null, app ? () => { closeWidgets(); API.Desk.open(app); } : null); c.append(...kids); return c; };
    const sun = API.GLYPH.weather;
    const hours = mk('div', 'x27-hours');
    [[1, 22, 'sun'], [2, 23, 'sun'], [3, 23, 'cloud'], [4, 21, 'cloud'], [5, 19, 'moon']].forEach(([o, t, k]) => {
      const d = new Date(now.getTime() + o * 3600e3);
      const ic = k === 'sun' ? sun : k === 'cloud' ? line('<path d="M7.5 18.5a4 4 0 0 1-.4-8 5.5 5.5 0 0 1 10.6 1.2 3.4 3.4 0 0 1-.2 6.8z"/>') : line('<path d="M19 14.5A7.5 7.5 0 1 1 9.5 5a6 6 0 0 0 9.5 9.5z"/>');
      const hcell = mk('span', 'x27-hr x27-' + k); hcell.append(mk('small', '', d.toLocaleTimeString(undefined, { hour: 'numeric' })), mk('i', '', ic), mk('b', '', t + '°')); hours.append(hcell);
    });
    const wx = card('x27-wx', 'weather', mk('small', 'x27-wlab', 'Weather · Your city'), (() => { const r = mk('div', 'x27-wx-now'); r.append(mk('span', 'x27-wx-ic', sun), mk('b', '', '21°'), mk('span', 'x27-wx-d', '<span>Sunny</span><small>H 24° · L 13°</small>')); return r; })(), hours);
    const cal = card('x27-wcal', 'calendar', mk('small', 'x27-wlab', 'Calendar'), mk('b', 'x27-big', String(now.getDate())), mk('span', '', now.toLocaleDateString(undefined, { weekday: 'long' })), mk('span', 'x27-ev', '<i></i>No more events today'));
    const music = card('x27-wmus', 'music', mk('small', 'x27-wlab', 'Music'), mk('span', 'x27-wmus-art'), mk('b', '', 'Not playing'), mk('span', '', 'Pick something to play'));
    const focus = card('x27-wfoc', 'clock', mk('small', 'x27-wlab', 'Focus'), mk('span', 'x27-ring', '<b>25</b><small>min</small>'), mk('span', '', 'Start a focus session'));
    const news = mk('div', 'x27-wnews');
    news.append(mk('b', 'x27-wnews-h', 'Top stories'));
    [['City Desk', 'Bright aurora expected across the north tonight', '2h'], ['Tech Notes', 'Why people are giving old laptops a second life', '4h'], ['Daily Brief', 'A small town library opens a retro computer room', '6h'], ['Outdoors', 'Five quiet trails to walk before winter', '8h']].forEach(([src, t, ago], i) => {
      const r = btn('x27-story', null, null, () => API.toast('Stories open in the Browser app'));
      r.append(mk('span', 'x27-story-art x27-a' + i), (() => { const c = mk('span', 'x27-story-t'); c.append(mk('small', '', src + ' · ' + ago), mk('span', '', t)); return c; })());
      news.append(r);
    });
    const gridEl = mk('div', 'x27-wgrid'); gridEl.append(wx, cal, music, focus, news);
    p.append(head, gridEl);
    $('#desktop').append(p);
    swapIcons(p);
    if (wb) wb.classList.add('on-open');
  }
  function closeWidgets() {
    const p = $('#x27-widgets'); if (!p || p.classList.contains('x27-out')) return;
    const wb = $('#tb-widgets'); if (wb) wb.classList.remove('on-open');
    p.classList.add('x27-out'); setTimeout(() => p.remove(), 180);
  }

  /* ================================================================ concept shell
     Light / dark theme, the floating status pills in the top corners, the lock screen,
     the Assistant side panel and the taskbar pill's extra buttons. */
  const SPARK = '<svg viewBox="0 0 24 24" aria-hidden="true"><defs><linearGradient id="x27sp" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#4fb4ff"/><stop offset=".5" stop-color="#8a6bff"/><stop offset="1" stop-color="#e46bd0"/></linearGradient></defs><path fill="url(#x27sp)" d="M10.5 2.5c.7 4.4 2.6 6.4 7 7.2-4.4.8-6.3 2.8-7 7.2-.7-4.4-2.6-6.4-7-7.2 4.4-.8 6.3-2.8 7-7.2zM18.5 14c.4 2.2 1.2 3 3.2 3.4-2 .4-2.8 1.2-3.2 3.4-.4-2.2-1.2-3-3.2-3.4 2-.4 2.8-1.2 3.2-3.4z"/></svg>';
  const spark = () => SPARK.replace(/x27sp/g, 'x27sp' + (++uid));
  const I = {
    wifi: line('<path d="M3 9a13 13 0 0 1 18 0M6.5 12.5a8 8 0 0 1 11 0M10 16a3 3 0 0 1 4 0"/><circle cx="12" cy="19" r=".6"/>'),
    vol: line('<path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11"/>'),
    mute: line('<path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M16 9.5l5 5M21 9.5l-5 5"/>'),
    batt: line('<rect x="3" y="7.5" width="16" height="9" rx="2.2"/><path d="M21 10.5v3"/><rect x="5.2" y="9.7" width="9.5" height="4.6" rx=".8" fill="currentColor" stroke="none"/>'),
    bell: line('<path d="M6.5 16.5V11a5.5 5.5 0 0 1 11 0v5.5l1.5 1.5H5z"/><path d="M10 20a2 2 0 0 0 4 0"/>'),
    sun: line('<circle cx="12" cy="12" r="4"/><path d="M12 2.8v2M12 19.2v2M2.8 12h2M19.2 12h2M5.5 5.5l1.4 1.4M17.1 17.1l1.4 1.4M18.5 5.5l-1.4 1.4M6.9 17.1l-1.4 1.4"/>'),
    moon: line('<path d="M19 14.5A7.5 7.5 0 1 1 9.5 5a6 6 0 0 0 9.5 9.5z"/>'),
    lock: line('<rect x="5" y="10.5" width="14" height="10" rx="2.5"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5"/>'),
    send: line('<path d="M4.5 12L20 4.5 16.5 20l-4-6.5z"/><path d="M12.5 13.5L20 4.5"/>'),
    mic: line('<rect x="9" y="3.5" width="6" height="11" rx="3"/><path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v2.5"/>'),
    chat: line('<path d="M5 5.5h14a1.5 1.5 0 0 1 1.5 1.5v8.5A1.5 1.5 0 0 1 19 17h-8l-4.5 3.5V17H5a1.5 1.5 0 0 1-1.5-1.5V7A1.5 1.5 0 0 1 5 5.5z"/>'),
    check: line('<path d="M5 12.5l4.5 4.5L19 7.5"/>'),
    cal: line('<rect x="3.5" y="5" width="17" height="15" rx="2.5"/><path d="M3.5 9.5h17M8 3v4M16 3v4"/>'),
    note: line('<path d="M6 3.5h9l4 4V19a1.5 1.5 0 0 1-1.5 1.5H6A1.5 1.5 0 0 1 4.5 19V5A1.5 1.5 0 0 1 6 3.5z"/><path d="M8 11h8M8 14.5h8M8 18h5"/>'),
  };
  const timeText = () => new Date().toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' });
  const shortDate = () => new Date().toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short' });
  const longDate = () => new Date().toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long' });

  /* Performance: the shared glass light writes --lx/--ly on <html> at every pointer move. Inherited, that
     restyles the whole page each frame (it halved the frame rate while dragging a window). This era draws
     no pointer-tracked light, so while it is active the two properties are registered as non-inherited. */
  function lightProps() {
    let st = document.getElementById('x27-props');
    if (on() && !st) { st = document.createElement('style'); st.id = 'x27-props'; st.textContent = "@property --lx { syntax: '*'; inherits: false; } @property --ly { syntax: '*'; inherits: false; }"; document.head.append(st); }
    else if (!on() && st) st.remove();
  }

  /* another era started: take away everything this era added outside its own windows */
  function cleanup() {
    $$('.x27-top, #x27-note, .x27-lens, #x27-ai, #x27-lock, #x27-widgets, #x27-ai-btn, #qs-panel .qs-tile[data-k="x27dark"]').forEach(e => e.remove());
  }

  /* ---------------------------------------------------------------- theme */
  const isDark = () => API.store.get('x27.theme', 'light') === 'dark';
  function applyTheme(dark) {
    if (dark != null) API.store.set('x27.theme', dark ? 'dark' : 'light');
    const d = isDark();
    document.body.classList.toggle('x27-dark', d);
    const t = $('#qs-panel .qs-tile[data-k="x27dark"]'); if (t) { t.classList.toggle('on', d); t.setAttribute('aria-pressed', d); }
    $$('.x27-theme-sw').forEach(i => { i.checked = d; });
    const tp = $('#x27-theme-pill'); if (tp) { tp.innerHTML = d ? I.moon : I.sun; tp.title = d ? 'Switch to light theme' : 'Switch to dark theme'; tp.setAttribute('aria-label', tp.title); }
  }
  function themeTile() {
    const tiles = $('#qs-panel .qs-tiles'); if (!tiles || tiles.querySelector('[data-k="x27dark"]')) return;
    const b = btn('qs-tile', `<span class="qs-ic">${I.moon}</span><span class="qs-label">Dark mode</span>`, 'Dark mode', () => applyTheme(!isDark()));
    b.dataset.k = 'x27dark';
    const tab = tiles.querySelector('[data-k="tablet"]'); tiles.insertBefore(b, tab || null);
  }

  /* ---------------------------------------------------- top status pills */
  /* app.js closes every flyout on any pointerdown outside its own buttons, so a pill notes what was open first */
  let wasOpen = null;
  function flyToggle(sel, from) {
    const el = $(sel);
    if (wasOpen === sel) { API.Desk.closeFlyouts(); wasOpen = null; return; }
    wasOpen = null;
    document.body.classList.toggle('x27-fly-low', !!(from && from.closest('#taskbar')));
    closeWidgets(); closeAI();
    API.Desk.toggleFly(sel, from && from.closest('#taskbar') ? from : null);
    syncPills(); void el;
  }
  function syncPills() {
    const q = $('#qs-panel'), c = $('#cal-panel');
    const qo = q && !q.hidden, co = c && !c.hidden;
    $$('.x27-pill-qs').forEach(b => b.classList.toggle('on-open', qo && !document.body.classList.contains('x27-fly-low')));
    $$('.x27-pill-cal').forEach(b => b.classList.toggle('on-open', co && !document.body.classList.contains('x27-fly-low')));
    const w = $('#x27-w-pill'); if (w) w.classList.toggle('on-open', !!$('#x27-widgets'));
  }
  function topPills() {
    $$('.x27-top').forEach(e => e.remove());
    const down = sel => e => { const f = $(sel); wasOpen = f && !f.hidden ? sel : null; void e; };
    const L = mk('div', 'x27-top x27-tl');
    const wx = btn('x27-pill x27-pill-btn', `<span class="x27-wx-ic">${API.GLYPH.weather}</span><span class="x27-pt"><b>21°C</b><small>Sunny</small></span>`, 'Weather and widgets', () => { API.Desk.closeFlyouts(); closeAI(); widgets(); syncPills(); });
    wx.id = 'x27-w-pill';
    const nt = btn('x27-pill x27-pill-btn x27-pill-cal x27-notif-pill', `<span class="x27-bell">${I.bell}</span><span class="x27-pt"><b class="x27-nc">Notifications</b><small class="x27-ns">You're all caught up</small></span>`, 'Notifications and calendar', e => flyToggle('#cal-panel', e.currentTarget));
    nt.addEventListener('pointerdown', down('#cal-panel'));
    L.append(wx, nt);
    const R = mk('div', 'x27-top x27-tr');
    const th = btn('x27-pill x27-pill-btn x27-pill-ic', I.sun, 'Switch theme', () => applyTheme(!isDark())); th.id = 'x27-theme-pill';
    const st = mk('div', 'x27-pill x27-status');
    const sys = btn('x27-pill-btn x27-pill-qs x27-sys-ic', `<span class="x27-i-wifi">${I.wifi}</span><span class="x27-i-vol">${I.vol}</span><span class="x27-i-batt">${I.batt}</span><span class="x27-pct">86%</span>`, 'Quick settings', e => flyToggle('#qs-panel', e.currentTarget));
    sys.addEventListener('pointerdown', down('#qs-panel'));
    const tm = btn('x27-pill-btn x27-pill-cal x27-time', `<span class="x27-pt x27-pt-r"><b class="x27-tt">${timeText()}</b><small class="x27-td">${shortDate()}</small></span>`, 'Calendar', e => flyToggle('#cal-panel', e.currentTarget));
    tm.addEventListener('pointerdown', down('#cal-panel'));
    st.append(sys, tm);
    R.append(th, st);
    const C = mk('div', 'x27-top x27-tc');
    const sr = btn('x27-pill x27-pill-btn x27-search-pill', `${G.search}<span>Ask or search anything</span>${spark()}`, 'Ask or search anything', () => { closeAI(); API.Desk.menu(true); setTimeout(() => { const s = $('#sm-search'); if (s) s.focus(); }, 30); });
    C.append(sr);
    $('#desktop').append(L, C, R);
    updateNotifPill(); applyTheme();
  }
  function updateNotifPill() {
    const n = $$('#cal-panel .notif-card').length;
    const nc = $('.x27-nc'), ns = $('.x27-ns'), p = $('.x27-notif-pill');
    if (!nc) return;
    const first = $('#cal-panel .notif-card .nc-body b');
    nc.textContent = n ? (first ? first.textContent : 'Notifications') : 'Notifications';
    ns.textContent = n ? (n === 1 ? '1 new notification' : n + ' new notifications') : "You're all caught up";
    p.classList.toggle('x27-has', !!n);
  }
  function tickTop() {
    const t = $('.x27-tt'); if (t) t.textContent = timeText();
    const td = $('.x27-td'); if (td) td.textContent = shortDate();
    const lt = $('#x27-lock .x27-lk-time'); if (lt) { lt.textContent = timeText().replace(/\s?[AP]M$/i, ''); $('#x27-lock .x27-lk-date').textContent = longDate(); }
    const b = document.body;
    const w = $('.x27-i-wifi'); if (w) w.style.opacity = b.classList.contains('wifi-off') || b.classList.contains('plane-on') ? '.35' : '';
    const v = $('.x27-i-vol'); if (v) v.innerHTML = b.classList.contains('muted') ? I.mute : I.vol;
  }

  /* ------------------------------------------------------- taskbar pill */
  function taskbar() {
    const bar = $('#taskbar'); if (!bar) return;
    const s = $('#tb-search'); if (s) { const sp = s.querySelector('span'); if (sp) sp.textContent = 'Search'; }
    if (!$('#x27-ai-btn')) {
      const a = btn('x27-ai-btn', spark(), 'Assistant', e => { e.stopPropagation(); toggleAI(); });
      a.id = 'x27-ai-btn';
      const tv = $('#tb-taskview'); bar.insertBefore(a, tv || $('#dock-pins'));
    }
    const sd = $('#show-desk'); if (sd) sd.title = 'Show desktop';
  }

  /* ------------------------------------------------------- lock screen */
  function lock() {
    if (!on()) return;
    let L = $('#x27-lock');
    if (L) return;
    API.Desk.closeFlyouts(); API.Menu.closeAll(); closeWidgets(); closeAI();
    const now = new Date();
    L = mk('section', 'x27-lock'); L.id = 'x27-lock'; L.tabIndex = 0;
    L.setAttribute('role', 'dialog'); L.setAttribute('aria-label', 'Lock screen. Click, press a key or swipe up to unlock');
    const top = mk('div', 'x27-lk-top');
    top.append(mk('span', 'x27-lk-lock', I.lock), mk('div', 'x27-lk-time', timeText().replace(/\s?[AP]M$/i, '')), mk('div', 'x27-lk-date', longDate()));
    const card = (cls, ...k) => { const c = mk('div', 'x27-lk-card ' + cls); c.append(...k); return c; };
    const wx = card('x27-lk-wx', mk('small', 'x27-lk-lab', 'Weather · Your city'), (() => { const r = mk('div', 'x27-lk-wxnow'); r.append(mk('span', 'x27-wx-ic', API.GLYPH.weather), mk('b', '', '21°'), mk('span', '', '<span>Sunny</span><small>H 24° · L 13°</small>')); return r; })());
    const evs = mk('div', 'x27-lk-evs');
    [['09:30', 'Stand-up', 'a'], ['13:00', 'Lunch with Sam', 'b'], ['16:30', 'Design review', 'c']].forEach(([t, n, k]) => { const r = mk('div', 'x27-lk-ev x27-ev-' + k); r.append(mk('i'), mk('span', '', n), mk('small', '', t)); evs.append(r); });
    const cal = card('x27-lk-cal', mk('small', 'x27-lk-lab', now.toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'short' })), evs);
    const nw = card('x27-lk-news', mk('small', 'x27-lk-lab', 'Top stories'), mk('b', '', 'Bright aurora expected across the north tonight'), mk('span', '', 'City Desk · 2h'));
    const row = mk('div', 'x27-lk-cards'); row.append(wx, cal, nw);
    const foot = mk('div', 'x27-lk-foot');
    foot.append(mk('span', 'x27-lk-hint', 'Click, press any key or swipe up to unlock'), mk('span', 'x27-lk-ic', I.wifi + I.batt));
    L.append(top, row, foot);
    document.body.append(L);
    requestAnimationFrame(() => L.focus({ preventScroll: true }));
    let y0 = null, dy = 0;
    L.addEventListener('pointerdown', e => { y0 = e.clientY; dy = 0; L.setPointerCapture(e.pointerId); });
    L.addEventListener('pointermove', e => { if (y0 == null) return; dy = Math.min(0, e.clientY - y0); if (dy < -4) { L.classList.add('x27-drag'); L.style.transform = `translateY(${dy}px)`; } });
    const end = () => { if (y0 == null) return; y0 = null; L.classList.remove('x27-drag'); if (dy > -6 || dy < -60) unlock(); else L.style.transform = ''; };
    L.addEventListener('pointerup', end); L.addEventListener('pointercancel', () => { y0 = null; L.classList.remove('x27-drag'); L.style.transform = ''; });
    L.addEventListener('keydown', e => { if (e.key === 'Tab') return; e.preventDefault(); unlock(); });
  }
  function unlock() {
    const L = $('#x27-lock'); if (!L || L.classList.contains('x27-out')) return;
    L.style.transform = ''; L.classList.add('x27-out');
    setTimeout(() => L.remove(), 460);
  }

  /* ------------------------------------------------------- Assistant */
  const AI_SET = () => API.store.get('x27.ai', { on: true, files: true, act: true, local: false });
  function toggleAI() { if ($('#x27-ai') && !$('#x27-ai').classList.contains('x27-out')) closeAI(); else openAI(); }
  function closeAI() {
    const p = $('#x27-ai'); if (!p || p.classList.contains('x27-out')) return;
    p.classList.add('x27-out'); const b = $('#x27-ai-btn'); if (b) b.classList.remove('on-open');
    setTimeout(() => p.remove(), 240);
  }
  function openAI() {
    API.Desk.closeFlyouts(); API.Menu.closeAll(); closeWidgets();
    const old = $('#x27-ai'); if (old) old.remove();
    const p = mk('aside', 'x27-ai'); p.id = 'x27-ai'; p.setAttribute('role', 'dialog'); p.setAttribute('aria-label', 'Assistant');
    const hr = new Date().getHours();
    const head = mk('header', 'x27-ai-h');
    head.append(mk('span', 'x27-ai-logo', spark()), mk('b', '', 'Assistant'), mk('span', 'x27-sp'),
      btn('x27-wh-btn', I.chat, 'New chat', () => { log.replaceChildren(); intro.hidden = false; inp.value = ''; inp.focus(); }),
      btn('x27-wh-btn', G.x, 'Close', closeAI));
    const body = mk('div', 'x27-ai-body');
    const intro = mk('div', 'x27-ai-intro');
    intro.append(mk('h2', '', hr < 12 ? 'Good morning' : hr < 18 ? 'Good afternoon' : 'Good evening'), mk('p', '', 'How can I help you today?'));
    const chips = mk('div', 'x27-ai-chips');
    ['Summarise my day', 'Find my notes', 'Turn on dark mode', 'Open Settings', 'Plan a focus session'].forEach(t => chips.append(btn('x27-chip', t, null, () => ask(t))));
    intro.append(chips);
    /* Hybrid intelligence card */
    const s = AI_SET();
    const hc = mk('section', 'x27-ai-card');
    const hh = mk('div', 'x27-ai-ch');
    const master = mk('label', 'x27-tgl'); const mi = mk('input'); mi.type = 'checkbox'; mi.checked = s.on; mi.setAttribute('aria-label', 'Hybrid intelligence'); master.append(mi, mk('i'));
    hh.append(mk('span', 'x27-ai-mini', spark()), mk('b', '', 'Hybrid intelligence'), master);
    hc.append(hh, mk('p', '', 'Let the Assistant use your files, take actions and run local models on this PC.'));
    const opts = [['files', 'Access your files', 'Find and use documents on this PC'], ['act', 'Take actions', 'Open apps and change settings for you'], ['local', 'Use local models', 'Run tasks on this PC at no extra cost']];
    opts.forEach(([k, t, sub]) => {
      const r = btn('x27-ai-opt' + (s[k] ? ' on' : ''), `<span class="x27-ck">${I.check}</span><span><b>${t}</b><small>${sub}</small></span>`, null, () => {
        const v = AI_SET(); v[k] = !v[k]; API.store.set('x27.ai', v); r.classList.toggle('on', v[k]); r.setAttribute('aria-pressed', v[k]);
      });
      r.dataset.k = k; r.setAttribute('aria-pressed', !!s[k]); hc.append(r);
    });
    const setMaster = () => hc.classList.toggle('x27-off', !mi.checked);
    mi.addEventListener('change', () => { const v = AI_SET(); v.on = mi.checked; API.store.set('x27.ai', v); setMaster(); });
    setMaster();
    intro.append(hc);
    const log = mk('div', 'x27-ai-log'); log.setAttribute('aria-live', 'polite');
    body.append(intro, log);
    const form = mk('form', 'x27-ai-form');
    const inp = mk('textarea', 'x27-ai-in'); inp.rows = 1; inp.placeholder = 'Message the Assistant'; inp.setAttribute('aria-label', 'Message the Assistant');
    const mic = btn('x27-ai-ib', I.mic, 'Talk', () => API.toast('Voice input is not available here, type instead'));
    const send = btn('x27-ai-ib x27-ai-send', I.send, 'Send'); send.type = 'submit';
    form.append(inp, mic, send);
    form.addEventListener('submit', e => { e.preventDefault(); if (inp.value.trim()) { ask(inp.value.trim()); inp.value = ''; } });
    inp.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); form.requestSubmit(); } });
    p.append(head, body, form);
    $('#desktop').append(p);
    const b = $('#x27-ai-btn'); if (b) b.classList.add('on-open');
    if (matchMedia('(pointer: fine)').matches) setTimeout(() => inp.focus({ preventScroll: true }), 60);
    function say(cls, text) { const m = mk('div', 'x27-msg ' + cls); m.textContent = text; log.append(m); body.scrollTop = body.scrollHeight; return m; }
    function ask(q) {
      intro.hidden = true;
      say('x27-me', q);
      const wait = say('x27-bot x27-typing', '');
      wait.innerHTML = '<i></i><i></i><i></i>';
      setTimeout(() => { wait.remove(); const r = reply(q); say('x27-bot', r.text); if (r.act) setTimeout(r.act, 250); }, 650);
    }
    function reply(q) {
      const v = AI_SET(), t = q.toLowerCase();
      const can = v.on && v.act;
      const need = 'I can do that once "Take actions" is on in Hybrid intelligence (start a new chat to see it).';
      if (/dark|light|theme/.test(t)) { const d = /light/.test(t) ? false : /dark/.test(t) ? true : !isDark(); return can ? { text: `Done. Switched to the ${d ? 'dark' : 'light'} theme.`, act: () => applyTheme(d) } : { text: need }; }
      if (/setting/.test(t)) return can ? { text: 'Opening Settings for you.', act: () => API.Desk.open('settings') } : { text: need };
      if (/focus|timer/.test(t)) return can ? { text: 'A 25-minute focus session is a good start. I opened Clock so you can set it.', act: () => API.Desk.open('clock') } : { text: 'Try 25 minutes of focus, then a 5-minute break.' };
      if (/note|file|document/.test(t)) {
        if (!(v.on && v.files)) return { text: 'Turn on "Access your files" in Hybrid intelligence and I can look through your documents.' };
        let names = []; try { names = Object.keys(API.FS.all()).slice(0, 5); } catch (e) { names = []; }
        return { text: names.length ? 'Here is what I found in Documents: ' + names.join(', ') + (can ? '. Opening Files.' : '.') : 'Documents is empty right now.', act: can ? () => API.Desk.open('files') : null };
      }
      if (/day|summar|calendar|today/.test(t)) return { text: `It's ${longDate()}. You have 3 things today: Stand-up at 09:30, Lunch with Sam at 13:00 and a Design review at 16:30. It's 21° and sunny.` };
      if (/weather/.test(t)) return { text: "It's 21° and sunny, with a high of 24° and a low of 13°." };
      if (/^(hi|hello|hey)\b/.test(t)) return { text: 'Hi! Ask me to find files, change a setting or summarise your day.' };
      return { text: (v.local && v.on ? 'Answered on this PC: ' : '') + "I'm a demo Assistant, so my answers are canned. Try \"Summarise my day\", \"Find my notes\" or \"Turn on dark mode\"." };
    }
  }

  /* ---------------------------------------------------------- install once */
  function installOnce(api) {
    if (window.__era_2027) return;
    window.__era_2027 = true;
    liquidOnce();
    document.addEventListener('input', e => {
      if (!on() || !e.target.matches) return;
      if (e.target.matches('.qs-slider input, .paint input[type="range"]')) setFill(e.target);
      if (e.target.id === 'sm-search') searchChanged();
    });
    document.addEventListener('pointerover', e => {
      if (!on() || !e.target.closest) return;
      const a = e.target.closest('.start-menu[data-view="search"] .sm-app');
      if (a) preview(a.dataset.app);
    });
    setInterval(() => { if (!on()) return; const d = $('#clock .x27-date'); if (d) d.textContent = dateText(); tickTop(); }, 15000);
    /* flyouts opened from the taskbar pill rise from the bottom; from a top pill they drop from the top */
    document.addEventListener('click', e => {
      if (!on() || !e.target.closest) return;
      if (e.target.closest('#taskbar #tray-icons, #taskbar #clock, #taskbar #tray-bell')) { document.body.classList.add('x27-fly-low'); closeAI(); closeWidgets(); }
    }, true);
    new MutationObserver(() => { if (on()) { syncPills(); updateNotifPill(); } }).observe(document.body, { attributes: true, attributeFilter: ['hidden'], subtree: true });
    new MutationObserver(() => { lightProps(); if (on()) tickTop(); else cleanup(); }).observe(document.body, { attributes: true, attributeFilter: ['class'] });
    new MutationObserver(list => {
      if (!on()) return;
      list.forEach(r => r.removedNodes.forEach(n => { if (n.nodeType === 1 && n.classList.contains('sleep-screen')) lock(); if (n.nodeType === 1 && n.classList.contains('notif-card')) updateNotifPill(); }));
      list.forEach(r => r.addedNodes.forEach(n => {
        if (n.nodeType !== 1) return;
        swapIcons(n);
        if (n.classList.contains('menu-list') && n.parentNode === document.body) { menuIcons(n); placeMenu(n); }
        if (n.classList.contains('tv-cards')) thumbs();
        if (n.classList.contains('notif-card') || n.classList.contains('cal-notifs')) updateNotifPill();
        if (n.id === 'sm-apps' || (r.target && r.target.id === 'sm-apps')) searchChanged();
      }));
    }).observe(document.body, { childList: true, subtree: true });
    /* window state: snapped geometry kept on screen, snap preview drawn just under the dragged window */
    new MutationObserver(list => {
      if (!on()) return;
      list.forEach(r => {
        const el = r.target; if (!el.classList || !el.classList.contains('window')) return;
        const was = r.oldValue || '';
        if (el.classList.contains('snapped') && !/\bsnapped\b/.test(was)) {
          const w = winOf(el); const [W, H] = layerSize();
          if (w && w.prev) {
            w.prev.left = Math.max(0, Math.min(parseFloat(w.prev.left) || 0, W - Math.min(parseFloat(w.prev.width) || 400, W))) + 'px';
            w.prev.top = Math.max(0, Math.min(parseFloat(w.prev.top) || 0, H - 120)) + 'px';
          }
        }
        if (el.classList.contains('dragging') && !/\bdragging\b/.test(was)) {
          delete el.dataset.x27Snap;
          const pv = $('#snap-preview'); if (pv) pv.style.zIndex = Math.max(1, (parseInt(el.style.zIndex, 10) || 10) - 1);
        }
        if (!el.classList.contains('dragging') && /\bdragging\b/.test(was)) { const pv = $('#snap-preview'); if (pv) pv.style.zIndex = ''; }
      });
    }).observe($('#windows'), { attributes: true, attributeFilter: ['class'], attributeOldValue: true, subtree: true });
    /* remember a right-click on the floating bar (not on the top status bar, which lives in the same element) */
    document.addEventListener('contextmenu', e => {
      ctxFrom = null;
      if (!on() || !e.target.closest) return;
      const t = e.target.closest('.window .titlebar');
      if (t && !e.target.closest('.wbtn, .x27-tab-x, .x27-tab-new')) { e.preventDefault(); e.stopPropagation(); sysMenu(t.closest('.window'), e.clientX, e.clientY); return; }
      const bar = e.target.closest('#taskbar');
      if (!bar || e.target.closest('#tb-widgets, #tb-search, #tray')) return;
      ctxFrom = e.target.closest('.pin, .task, #start-btn, #tb-taskview') || bar;
    }, true);
    document.addEventListener('click', e => {
      if (!on() || !e.target.closest) return;
      if (e.target.closest('#tb-widgets')) { e.stopPropagation(); e.preventDefault(); widgets(); return; }
      const mx = e.target.closest('.window .wbtn[data-act="max"]');
      if (mx) { const el = mx.closest('.window'); if (el.classList.contains('snapped') || el.dataset.x27Snap) { e.stopPropagation(); toggleMaxSmart(el); } return; }
      const fm = e.target.closest('.window[data-app="notepad"] .w-menu-item');
      if (fm && fm.textContent.trim() === 'File') { e.stopPropagation(); notepadFileMenu(fm); }
    }, true);
    document.addEventListener('dblclick', e => {
      if (!on() || !e.target.closest) return;
      const t = e.target.closest('.window .titlebar');
      if (!t || e.target.closest('.wbtn, .x27-tabs button')) return;
      const el = t.closest('.window');
      if (el.classList.contains('snapped') || el.dataset.x27Snap) { e.stopPropagation(); toggleMaxSmart(el); }
    }, true);
    document.addEventListener('pointerdown', e => {
      if (!on() || !e.target.closest) return;
      if ($('#x27-widgets') && !e.target.closest('#x27-widgets, #tb-widgets')) closeWidgets();
      const c = $('.tray-chev.menu-open'); if (c && !e.target.closest('.menu-list')) c.classList.remove('menu-open');
    }, true);
    document.addEventListener('keydown', e => { if (on() && e.key === 'Escape') { closeWidgets(); closeAI(); syncPills(); const c = $('.tray-chev.menu-open'); if (c) c.classList.remove('menu-open'); } });
    document.addEventListener('deskera:window', e => {
      if (!on()) return;
      const d = e.detail || {};
      const f = { notepad, paint, calc: calculator, files, settings, browser, terminal, clock, about, mines }[d.app];
      if (f) f(d);
      swapIcons(d.el);
      unlock();
    });
    void api;
  }

  let booted = false;
  const hook = {
    boot() { const t = $('#boot .boot-text'); if (t) t.textContent = 'Getting ready'; },
    desk(api) {
      API = api; installOnce(api); dress(api);
      lightProps(); taskbar(); themeTile(); topPills(); applyTheme(); note();
      $('#x27-ai') && $('#x27-ai').remove(); $('#x27-lock') && $('#x27-lock').remove();
      /* the lock screen greets every start of this era (skipped for automated screenshot runs, which
         need the desktop; ?lock=1 forces it, and Lock in the power menu always shows it) */
      const q = new URLSearchParams(location.search).get('lock');
      if (q === '1' || (q !== '0' && !navigator.webdriver)) lock();
      booted = true;
    },
    lock: () => lock(), unlock: () => unlock(), assistant: () => openAI(), theme: d => applyTheme(d),
  };
  (window.DeskEraHooks = window.DeskEraHooks || {})[ID] = hook;
  (window.ErrorOSHooks = window.ErrorOSHooks || {})[ID] = hook;
  void booted;
})();

/* ===================================================================== Liquid Glass (2027)
   Small glass surfaces refract what is behind them at the edges (an SVG feDisplacementMap used as a
   backdrop-filter, one lens map per surface size, drawn once to a canvas), with a light blur in the middle,
   a specular rim that turns towards the pointer, a slight chromatic fringe, adaptive tint from the wallpaper
   luminance, a springy press that glows from the touch point, panels that morph out of their buttons and a
   liquid running indicator on the taskbar. Chromium only (others keep the frosted glass); off in perf-lite,
   reduced motion and body.no-motion keep the static parts. Big panels and windows never refract. */
(() => {
  if (window.__x27lg) return; window.__x27lg = true;
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const root = document.documentElement;
  const on = () => document.body.classList.contains('era-2027') && !$('#desktop').hidden;
  const lite = () => root.classList.contains('perf-lite');
  const calm = () => lite() || document.body.classList.contains('no-motion') || matchMedia('(prefers-reduced-motion: reduce)').matches;
  const ua = navigator.userAgentData;
  const chromium = ua && ua.brands ? ua.brands.some(b => /Chromium/i.test(b.brand)) : /Chrome\/\d/.test(navigator.userAgent) && !/Firefox/.test(navigator.userAgent);
  const canRefract = chromium && CSS.supports('backdrop-filter', 'url(#x) blur(2px)');
  const SEL = '#taskbar, .x27-top .x27-pill, #start-btn, #tb-search, #x27-ai-btn, #qs-panel .qs-tile .qs-ic';
  const SMALL = '.x27-top .x27-pill, #start-btn, #tb-search, #x27-ai-btn, #qs-panel .qs-tile .qs-ic';
  const NS = 'http://www.w3.org/2000/svg';
  let defs = null; const made = new Map();

  /* lens map: inward normal near the rounded edge, squared fall-off over the rim */
  function lensMap(w, h, r, rim) {
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    const g = c.getContext('2d'), im = g.createImageData(w, h), d = im.data;
    const hw = w / 2, hh = h / 2, rr = Math.min(r, hw, hh);
    const sdf = (x, y) => { const ax = Math.abs(x - hw) - (hw - rr), ay = Math.abs(y - hh) - (hh - rr); return Math.min(Math.max(ax, ay), 0) + Math.hypot(Math.max(ax, 0), Math.max(ay, 0)) - rr; };
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4, px = x + .5, py = y + .5, s = sdf(px, py), depth = -s;
      let ox = 0, oy = 0;
      if (depth < rim && depth > -1) {
        const nx = sdf(px + 1, py) - sdf(px - 1, py), ny = sdf(px, py + 1) - sdf(px, py - 1), l = Math.hypot(nx, ny) || 1;
        const m = Math.pow(1 - Math.max(0, depth) / rim, 2);
        ox = -nx / l * m; oy = -ny / l * m;
      }
      d[i] = 128 + ox * 127; d[i + 1] = 128 + oy * 127; d[i + 2] = 128; d[i + 3] = 255;
    }
    g.putImageData(im, 0, 0);
    return c.toDataURL();
  }
  function filterFor(w, h, r) {
    w = Math.max(8, Math.round(w)); h = Math.max(8, Math.round(h)); r = Math.round(r);
    const key = `${w}x${h}r${r}`; if (made.has(key)) return made.get(key);
    if (!defs) { const s = document.createElementNS(NS, 'svg'); s.setAttribute('aria-hidden', 'true'); s.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden'; defs = document.createElementNS(NS, 'defs'); s.append(defs); document.body.append(s); }
    const id = 'x27lg-' + key, rim = Math.min(18, Math.min(w, h) * .42), S = Math.min(34, Math.min(w, h) * .55);
    const f = document.createElementNS(NS, 'filter');
    f.id = id; ['x', 'y'].forEach(a => f.setAttribute(a, 0)); f.setAttribute('width', w); f.setAttribute('height', h);
    f.setAttribute('filterUnits', 'userSpaceOnUse'); f.setAttribute('color-interpolation-filters', 'sRGB');
    f.innerHTML = `<feImage href="${lensMap(w, h, r, rim)}" x="0" y="0" width="${w}" height="${h}" preserveAspectRatio="none" result="m"/>`
      + `<feDisplacementMap in="SourceGraphic" in2="m" scale="${S}" xChannelSelector="R" yChannelSelector="G"/>`; // one pass: the colour fringe is drawn by the rim (x-lg), which costs nothing per frame
    defs.append(f); made.set(key, id); return id;
  }

  /* dress each surface: rim + press glow children, its own lens filter */
  function dress() {
    if (!on()) return;
    // Glass effects (glassfx.js): Liquid keeps this era's lens, Blur keeps the rims but no refraction, Off neither
    const lv = window.ErrorOSGlassFx ? window.ErrorOSGlassFx.level('2027') : 'liquid';
    root.classList.toggle('x27-lg', !lite() && lv !== 'off');
    root.classList.toggle('x27-lg-refract', canRefract && !lite() && (lv === 'liquid' || lv === 'prism'));
    $$(SEL).forEach(el => {
      if (!el.querySelector(':scope > x-lg')) { const rimEl = document.createElement('x-lg'); rimEl.setAttribute('aria-hidden', 'true'); el.append(rimEl); el.classList.add('x27-lgs'); }
      if (!canRefract || lite() || (lv !== 'liquid' && lv !== 'prism')) return;
      const r = el.getBoundingClientRect(); if (!r.width || !r.height) return;
      /* Prism: the shared prism lens (liquidglass.js: clear middle, folding rim, thin fringe); Liquid keeps this era's own lens */
      const PR = lv === 'prism' && window.ErrorOSGlass && window.ErrorOSGlass.filterFor;
      const sz = `${Math.round(r.width)}x${Math.round(r.height)}` + (PR ? 'P' : ''); if (el.dataset.lgSz === sz) return;
      el.dataset.lgSz = sz;
      const rad = parseFloat(getComputedStyle(el).borderTopLeftRadius) || 12;
      el.style.setProperty('--lg-f', `url(#${PR ? window.ErrorOSGlass.filterFor(r.width, r.height, Math.min(rad, r.width / 2, r.height / 2), 1, false, true) : filterFor(r.width, r.height, rad)})`);
    });
    tint(); indicator(true);
  }

  /* adaptive tint: sample the wallpaper under each pill once (per theme / resize) */
  let wallImg = null, wallSrc = '';
  function tint() {
    const art = $('.wallpaper .wp-art'); if (!art) return;
    const m = /url\(["']?([^"')]+)["']?\)/.exec(getComputedStyle(art).backgroundImage); if (!m) return;
    if (m[1] !== wallSrc) { wallSrc = m[1]; wallImg = new Image(); wallImg.onload = () => tint(); wallImg.src = wallSrc; return; }
    if (!wallImg || !wallImg.complete || !wallImg.naturalWidth) return;
    const W = 96, H = Math.max(1, Math.round(96 * innerHeight / innerWidth));
    const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d', { willReadFrequently: true });
    const s = Math.max(W / wallImg.naturalWidth, H / wallImg.naturalHeight), dw = wallImg.naturalWidth * s, dh = wallImg.naturalHeight * s;
    g.drawImage(wallImg, (W - dw) / 2, (H - dh) / 2, dw, dh);
    $$('.x27-top .x27-pill, #taskbar').forEach(el => {
      const r = el.getBoundingClientRect(); if (!r.width) return;
      const x = Math.max(0, Math.floor(r.left / innerWidth * W)), y = Math.max(0, Math.floor(r.top / innerHeight * H));
      const w = Math.max(1, Math.min(W - x, Math.ceil(r.width / innerWidth * W))), h = Math.max(1, Math.min(H - y, Math.ceil(r.height / innerHeight * H)));
      let d; try { d = g.getImageData(x, y, w, h).data; } catch { return; } // file:// pages cannot read the wallpaper back
      let L = 0;
      for (let i = 0; i < d.length; i += 4) L += (.2126 * d[i] + .7152 * d[i + 1] + .0722 * d[i + 2]) / 255;
      L /= d.length / 4;
      el.classList.toggle('lg-dk', L < .42); el.classList.toggle('lg-lt', L >= .42);
    });
  }

  /* specular rim faces the pointer: one quantised angle per surface, read-all-then-write in a frame */
  let raf = 0, pe = null;
  addEventListener('pointermove', e => {
    if (!on() || lite() || e.buttons || e.pointerType === 'touch' || !root.classList.contains('x27-lg')) return;
    pe = e; if (raf) return;
    raf = requestAnimationFrame(() => {
      raf = 0; const els = $$('.x27-lgs'), rs = els.map(el => el.getBoundingClientRect());
      els.forEach((el, i) => {
        const r = rs[i]; if (!r.width) return;
        const a = Math.round((Math.atan2(pe.clientY - (r.top + r.height / 2), pe.clientX - (r.left + r.width / 2)) * 180 / Math.PI + 90) / 15) * 15;
        const near = Math.max(0, 1 - Math.hypot(Math.max(r.left - pe.clientX, 0, pe.clientX - r.right), Math.max(r.top - pe.clientY, 0, pe.clientY - r.bottom)) / 260);
        const k = (Math.round(near * 4) / 4).toFixed(2);
        if (k === '0.00' && el._lgk === k) return; // far away: leave it as it was
        if (el._lga !== a) { el._lga = a; el.style.setProperty('--lg-a', a + 'deg'); }
        if (el._lgk !== k) { el._lgk = k; el.style.setProperty('--lg-k', k); }
      });
    });
  }, { passive: true });

  /* press: glow from the touch point, squish, spring back */
  addEventListener('pointerdown', e => {
    if (!on() || lite()) return;
    const el = e.target.closest && e.target.closest(SMALL); if (!el) return;
    const r = el.getBoundingClientRect();
    el.style.setProperty('--px', (e.clientX - r.left) + 'px'); el.style.setProperty('--py', (e.clientY - r.top) + 'px');
    el.classList.remove('lg-rel'); el.classList.add('lg-press');
    const up = () => { removeEventListener('pointerup', up, true); removeEventListener('pointercancel', up, true); el.classList.remove('lg-press'); if (calm()) return; void el.offsetWidth; el.classList.add('lg-rel'); setTimeout(() => el.classList.remove('lg-rel'), 620); };
    addEventListener('pointerup', up, true); addEventListener('pointercancel', up, true);
  }, true);

  /* morph: panels grow out of the button that opened them and shrink back into it */
  const PANELS = { '#start-menu': () => $('#start-btn'), '#qs-panel': () => $('.x27-pill-qs.on-open, #tray-icons.on-open') || $('.x27-pill-qs'), '#cal-panel': () => $('.x27-time.on-open, .x27-notif-pill.on-open, #clock.on-open') || $('.x27-time') };
  const last = new Map();
  function originOf(panel, btn) {
    const p = panel.getBoundingClientRect(), b = btn.getBoundingClientRect();
    if (!p.width || !b.width) return null;
    return { p, b, ox: b.left + b.width / 2 - p.left, oy: b.top + b.height / 2 - p.top, sx: Math.max(.08, b.width / p.width), sy: Math.max(.05, b.height / p.height) };
  }
  function morphIn(panel, btn) {
    if (!btn || calm()) return;
    const o = originOf(panel, btn); if (!o) return;
    last.set(panel, { rect: o.p, btn });
    panel.style.setProperty('--mo-x', o.ox + 'px'); panel.style.setProperty('--mo-y', o.oy + 'px');
    panel.style.setProperty('--mo-sx', o.sx); panel.style.setProperty('--mo-sy', o.sy);
    busy();
    panel.classList.remove('x27-morph'); void panel.offsetWidth; panel.classList.add('x27-morph');
    clearTimeout(panel._mt); panel._mt = setTimeout(() => panel.classList.remove('x27-morph'), 600);
  }
  // while a panel springs open or closed, the lenses hold still as plain frosted glass (saves the filter work for the frames that move)
  let busyT = 0;
  function busy() { root.classList.add('x27-lg-busy'); clearTimeout(busyT); busyT = setTimeout(() => root.classList.remove('x27-lg-busy'), 560); }
  function morphOut(panel) {
    const L = last.get(panel); last.delete(panel);
    if (!L || calm() || !L.btn.isConnected) return;
    const b = L.btn.getBoundingClientRect(), p = L.rect; if (!b.width) return;
    const cs = getComputedStyle(panel);
    const gh = document.createElement('div'); gh.className = 'x27-ghost'; gh.setAttribute('aria-hidden', 'true');
    gh.style.cssText = `left:${p.left}px;top:${p.top}px;width:${p.width}px;height:${p.height}px;border-radius:${cs.borderTopLeftRadius};transform-origin:${b.left + b.width / 2 - p.left}px ${b.top + b.height / 2 - p.top}px;--mo-sx:${Math.max(.08, b.width / p.width)};--mo-sy:${Math.max(.05, b.height / p.height)}`;
    busy(); document.body.append(gh); setTimeout(() => gh.remove(), 380);
  }
  Object.keys(PANELS).forEach(sel => {
    const el = $(sel); if (!el) return;
    let shown = !el.hidden;
    new MutationObserver(() => {
      const now = !el.hidden; if (now === shown) return; shown = now;
      if (!on() || lite()) return;
      if (!now) { if (last.has(el)) morphOut(el); }
      else requestAnimationFrame(() => { if (!el.hidden) morphIn(el, PANELS[sel]()); });
    }).observe(el, { attributes: true, attributeFilter: ['hidden'] });
  });
  // the Assistant panel is created and removed by the era: morph it from and back into its button
  new MutationObserver(recs => {
    if (!on()) return;
    recs.forEach(r => r.addedNodes.forEach(n => { if (n.id === 'x27-ai' && !lite()) { requestAnimationFrame(() => morphIn(n, $('#x27-ai-btn'))); new MutationObserver((_, ob) => { if (n.classList.contains('x27-out')) { ob.disconnect(); n.classList.remove('x27-morph'); if (!calm()) { n.classList.add('x27-morph-out'); } } }).observe(n, { attributes: true, attributeFilter: ['class'] }); } }));
  }).observe(document.body, { childList: true });

  /* liquid running indicator: one drop that stretches as it slides to the active app */
  let ind = null, indX = null;
  function indicator(jump) {
    const bar = $('#taskbar'); if (!bar || !on()) return;
    if (!ind || !ind.isConnected) { ind = document.createElement('x-lg-ind'); ind.setAttribute('aria-hidden', 'true'); bar.append(ind); indX = null; }
    const act = $('#dock-pins .pin.active') || $('#tasks .task.active:not(.pinned-app)');
    if (!act || lite()) { ind.style.opacity = 0; indX = null; return; }
    const br = bar.getBoundingClientRect(), ar = act.getBoundingClientRect();
    const x = ar.left + ar.width / 2 - br.left - bar.clientLeft;
    ind.style.opacity = 1;
    if (indX == null || jump || calm()) { ind.style.transform = `translateX(${x}px)`; indX = x; return; }
    if (Math.abs(x - indX) < 1) return;
    const mid = (x + indX) / 2, st = Math.min(5, 1 + Math.abs(x - indX) / 22);
    ind.animate([{ transform: `translateX(${indX}px) scaleX(1)` }, { transform: `translateX(${mid}px) scaleX(${st}) scaleY(.7)`, offset: .45 }, { transform: `translateX(${x}px) scaleX(.85)`, offset: .8 }, { transform: `translateX(${x}px) scaleX(1)` }],
      { duration: 460, easing: 'cubic-bezier(.3,.9,.3,1)' });
    ind.style.transform = `translateX(${x}px)`; indX = x;
  }
  let indT = 0;
  const pinsObs = new MutationObserver(() => { cancelAnimationFrame(indT); indT = requestAnimationFrame(() => indicator(false)); });
  const watchPins = () => { const dp = $('#dock-pins'), t = $('#tasks'); if (dp) pinsObs.observe(dp, { subtree: true, attributes: true, attributeFilter: ['class'], childList: true }); if (t) pinsObs.observe(t, { subtree: true, attributes: true, attributeFilter: ['class'], childList: true }); };
  watchPins();

  /* (re)dress when the era starts, the theme flips, the qs panel opens or the window resizes */
  new MutationObserver(() => { if (on()) { setTimeout(dress, 60); setTimeout(dress, 700); } else { root.classList.remove('x27-lg', 'x27-lg-refract'); } }).observe($('#boot'), { attributes: true, attributeFilter: ['hidden'] });
  new MutationObserver(() => { if (on()) requestAnimationFrame(tint); }).observe(document.body, { attributes: true, attributeFilter: ['class'] });
  new MutationObserver(() => { if (!$('#qs-panel').hidden && on()) requestAnimationFrame(dress); }).observe($('#qs-panel'), { attributes: true, attributeFilter: ['hidden'] });
  new MutationObserver(() => { if (on()) setTimeout(dress, 50); }).observe(root, { attributes: true, attributeFilter: ['class'], attributeOldValue: false });
  let rt = 0; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => { if (on()) { $$('.x27-lgs').forEach(e => delete e.dataset.lgSz); dress(); } }, 200); });
  if (on()) setTimeout(dress, 60);
  window.ErrorOSLiquidGlass = { dress, filterFor, canRefract };
})();
