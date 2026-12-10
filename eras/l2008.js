/* ErrorOS era l2008 "Open · Twin Panels": a 2008-style free desktop.
   Top panel: Applications / Places / System menus, launchers, notification area, clock, user and power.
   Bottom panel: show desktop, the window list, a four-workspace switcher and the trash.
   Two themes (Hearth: warm brown and orange, Clearwater: glossy blue), a desktop cube when you switch
   workspaces (Ctrl+Alt+Left/Right or the switcher) and wobbly windows under Visual Effects: Extra.
   Shared parts (Terminal, workspaces, wobble, keyboard) come from linux.js. */
(() => {
  const ID = 'l2008';
  const L = window.ErrorOSLinux; if (!L) return;
  const A = window.ErrorOS;
  const { h, $, $$, store, APPS, ICON } = A;
  const G = L.G;
  const on = () => L.eraIs(ID);
  const D = () => A.Desk;
  const theme = () => store.get('l08.theme', 'hearth');
  const fx = () => store.get('l08.fx', 'normal'); // none | normal | extra
  const WSN = ['Workspace 1', 'Workspace 2', 'Workspace 3', 'Workspace 4'];
  const MARK = '<svg viewBox="0 0 16 16" aria-hidden="true"><rect x="1.5" y="2" width="13" height="9.5" rx="2" fill="url(#lx08m)" stroke="#4d3a24" stroke-width=".8"/><circle cx="8" cy="6.75" r="2" fill="#fff"/><path d="M6 13h4l.6 1.5H5.4z" fill="#6b5a46"/><defs><linearGradient id="lx08m" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f3b45a"/><stop offset="1" stop-color="#c8661e"/></linearGradient></defs></svg>';
  const catOf = id => {
    const c = window.ErrorOSStore && window.ErrorOSStore.catalog.find(a => a.id === id);
    if (c) return c.kind === 'game' ? 'Games' : ({ Productivity: 'Office', 'Developer Tools': 'Programming', Music: 'Sound & Video', Utilities: 'Accessories', Graphics: 'Graphics' })[c.genre] || 'Accessories';
    return ({ calc: 'Accessories', notepad: 'Accessories', terminal: 'Accessories', clock: 'Accessories', maps: 'Accessories', weather: 'Accessories', mines: 'Games', paint: 'Graphics', photos: 'Graphics', browser: 'Internet', mail: 'Internet', messages: 'Internet', phone: 'Internet', calendar: 'Office', music: 'Sound & Video', camera: 'Sound & Video', media: 'Sound & Video', files: 'System Tools', pc: 'System Tools' })[id] || null;
  };
  const CATS = [['Accessories', 'calc'], ['Games', 'mines'], ['Graphics', 'paint'], ['Internet', 'browser'], ['Office', 'calendar'], ['Programming', 'terminal'], ['Sound & Video', 'music'], ['System Tools', 'settings']];
  const appItem = id => ({ label: APPS[id].name, icon: id, act: () => D().open(id) });

  /* ---------------------------------------------------------------- menus */
  function appsMenu() {
    const ids = Object.keys(APPS).filter(id => catOf(id) && A.APP_ORDER.includes(id));
    const cats = CATS.map(([c, ic]) => [c, ic, ids.filter(id => catOf(id) === c).sort((a, b) => APPS[a].name.localeCompare(APPS[b].name))]).filter(x => x[2].length);
    return [...cats.map(([c, ic, list]) => ({ label: c, icon: ICON[ic], sub: () => list.map(appItem) })), { sep: true }, { label: 'Add/Remove...', icon: 'store', act: () => D().open('store') }];
  }
  function placesMenu() {
    const recent = Object.keys(A.FS.all()).slice(0, 10);
    return [{ label: 'Home Folder', icon: 'folder', act: () => D().open('files') }, { label: 'Desktop', icon: 'folder', act: () => D().open('files') }, { label: 'Documents', icon: 'folder', act: () => D().open('files') },
      { label: 'Music', icon: 'folder', act: () => D().open('music') }, { label: 'Pictures', icon: 'folder', act: () => D().open('photos') }, { label: 'Downloads', icon: 'folder', act: () => D().open('files') }, { sep: true },
      { label: 'Computer', icon: 'computer', act: () => D().open('computer') }, { label: 'Network', icon: 'network', act: () => A.toast('No network shares were found') }, { label: 'Connect to Server...', icon: 'network', act: () => A.toast('Connect to Server: there are no servers in this browser') }, { sep: true },
      { label: 'Search for Files...', icon: 'find', act: () => D().open('files') },
      { label: 'Recent Documents', icon: 'doc', sub: () => recent.length ? [...recent.map(n => ({ label: n, icon: A.FS.all()[n].type === 'image' ? 'pic' : 'doc', act: () => (window.ErrorOSDevice ? ErrorOSDevice.openFile(n, D().open) : D().open('notepad', n)) })), { sep: true }, { label: 'Clear Recent Documents...', act: () => A.toast('Recent documents cleared') }] : [{ label: '(Empty)', disabled: true }] }];
  }
  function systemMenu() {
    return [
      { label: 'Preferences', icon: ICON.settings, sub: () => [{ label: 'Appearance', icon: 'paint', act: () => D().open('lx08appear') }, { label: 'About Me', icon: 'user', act: () => D().open('settings') }, { label: 'Keyboard Shortcuts', icon: G.kbd, act: () => D().open('lx08appear', 'keys') },
        { label: 'Screensaver', icon: G.desktop, act: () => L.lock() }, { label: 'Sound', icon: G.vol, act: () => L.fly('#qs-panel', $('#lx08-vol')) }, { label: 'Network Connections', icon: 'network', act: () => netMenu($('#lx08-net')) }, { sep: true }, { label: 'Control Center', icon: 'settings', act: () => D().open('settings') }] },
      { label: 'Administration', icon: G.lock, sub: () => [{ label: 'Add/Remove Software', icon: 'store', act: () => D().open('store') }, { label: 'Package Manager', icon: 'store', act: () => L.openTerminal('apt list') }, { label: 'Update Manager', icon: G.down, act: () => L.openTerminal('sudo apt update') }, { label: 'System Monitor', icon: G.speed, act: () => L.openTerminal('htop') }, { label: 'Users and Groups', icon: 'user', act: () => D().open('settings') }] },
      { sep: true }, { label: 'Help and Support', icon: 'help', act: () => D().open('about') }, { label: 'About ErrorOS', icon: 'about', act: () => D().open('about') }, { sep: true },
      { label: 'Change Era...', icon: G.restart, act: () => A.showPicker() }, { sep: true },
      { label: 'Lock Screen', icon: G.lock, act: () => L.lock() }, { label: `Log Out ${store.get('userName', 'User')}...`, icon: G.logout, act: () => endDialog('logout') }, { label: 'Shut Down...', icon: G.power, act: () => endDialog('shutdown') }];
  }
  const openMenu = (btn, items) => {
    if (btn.classList.contains('menu-open')) { A.Menu.closeAll(); return; }
    D().closeFlyouts(); L.closeOwn();
    const r = btn.getBoundingClientRect();
    A.Menu.open(items, r.left, r.bottom, { cls: 'lx08-menu', from: btn });
    L.sfx('tap');
  };
  function netMenu(btn) {
    const r = btn.getBoundingClientRect();
    const wifi = !document.body.classList.contains('wifi-off');
    A.Menu.open([{ label: 'Wired Network', disabled: true }, { label: 'disconnected', disabled: true }, { sep: true }, { label: 'Wireless Networks', disabled: true },
      ...['HomeNet', 'Cafe-Guest', 'Library_WiFi'].map((n, i) => ({ label: n, icon: G.wifi, check: wifi && i === 0, act: () => { document.body.classList.remove('wifi-off'); A.toast(`Connection Established: you are now connected to ${n}`); } })),
      { sep: true }, { label: 'Enable Networking', check: true }, { label: 'Enable Wireless', check: wifi, act: () => document.body.classList.toggle('wifi-off') }, { sep: true }, { label: 'Connection Information', act: () => L.openTerminal('ip a') }, { label: 'Edit Connections...', act: () => D().open('settings') }],
    r.left - 120, r.bottom, { cls: 'lx08-menu', from: btn });
  }

  /* ---------------------------------------------------------------- panels */
  function buildTop() {
    const pb = (cls, label, items, extra) => { const b = h('button', { class: 'lx08-mb ' + cls, type: 'button', 'data-menu-host': '', html: extra || '' }, label); b.onclick = () => openMenu(b, items()); b.onpointerenter = () => { if (A.Menu.isOpen && !b.classList.contains('menu-open') && $('.menu-list.lx08-menu') && $$('.lx08-mb.menu-open').length) openMenu(b, items()); }; return b; };
    const launch = id => h('button', { class: 'lx08-launch', type: 'button', title: APPS[id].name, 'aria-label': APPS[id].name, html: ICON[id], onclick: () => D().open(id) });
    const clock = h('button', { id: 'lx08-clock', class: 'lx08-clock', type: 'button', 'data-lx-fly': '#cal-panel', 'aria-label': 'Clock and calendar', onclick: e => L.fly('#cal-panel', e.currentTarget) });
    const vol = h('button', { id: 'lx08-vol', class: 'lx08-tray', type: 'button', 'data-lx-fly': '#qs-panel', title: 'Volume', 'aria-label': 'Volume', html: G.vol, onclick: e => L.fly('#qs-panel', e.currentTarget) });
    const net = h('button', { id: 'lx08-net', class: 'lx08-tray', type: 'button', 'data-menu-host': '', title: 'Wireless connection', 'aria-label': 'Network', html: G.wifi, onclick: e => { if (e.currentTarget.classList.contains('menu-open')) return A.Menu.closeAll(); netMenu(e.currentTarget); } });
    const upd = h('button', { class: 'lx08-tray lx08-upd', type: 'button', title: 'Software updates', 'aria-label': 'Software updates', html: G.down, onclick: () => L.openTerminal('sudo apt update') });
    const user = h('button', { class: 'lx08-user', type: 'button', 'data-menu-host': '', html: G.user }, h('span', {}, store.get('userName', 'User')));
    user.onclick = () => { const r = user.getBoundingClientRect(); A.Menu.open([{ label: 'Lock Screen', icon: G.lock, act: () => L.lock() }, { label: 'Switch User...', icon: 'user', act: () => endDialog('logout') }, { label: 'Log Out...', icon: G.logout, act: () => endDialog('logout') }, { sep: true }, { label: 'Change Era...', icon: G.restart, act: () => A.showPicker() }], r.left - 60, r.bottom, { cls: 'lx08-menu', from: user }); };
    const pwr = h('button', { class: 'lx08-pwr', type: 'button', title: 'Shut Down', 'aria-label': 'Shut down', html: G.power, onclick: () => endDialog('shutdown') });
    const top = h('header', { id: 'lx08-top', class: 'lx-own lx08-panel lx08-top', role: 'menubar' },
      pb('lx08-apps', 'Applications', appsMenu, `<span class="lx08-mark">${MARK}</span>`), pb('', 'Places', placesMenu), pb('', 'System', systemMenu),
      h('span', { class: 'lx08-launchers' }, launch('browser'), launch('mail'), launch('terminal')),
      h('span', { class: 'lx08-fill' }),
      h('span', { class: 'lx08-notify' }, upd, net, vol), clock, user, pwr);
    $('#desktop').insertBefore(top, $('#icons'));
  }
  function buildBottom() {
    const bar = $('#taskbar');
    const sd = h('button', { class: 'lx-own lx08-showdesk', type: 'button', title: 'Show Desktop', 'aria-label': 'Show desktop', html: '<svg viewBox="0 0 16 16" aria-hidden="true"><rect x="1.5" y="2.5" width="13" height="10" rx="1" fill="#6a9bd8" stroke="#30507a"/><rect x="1.5" y="10" width="13" height="2.5" fill="#9cb06a" stroke="none"/><rect x="1.5" y="2.5" width="13" height="10" rx="1" fill="none" stroke="#30507a"/></svg>', onclick: () => D().showDesktop() });
    const ws = h('div', { id: 'lx08-ws', class: 'lx-own lx08-ws', role: 'group', 'aria-label': 'Workspace switcher' });
    const trash = h('button', { class: 'lx-own lx08-trash', type: 'button', title: 'Trash', 'aria-label': 'Trash', html: ICON.trash, onclick: () => D().open('trash') });
    bar.prepend(sd); bar.append(ws, trash);
    drawWs();
  }
  function drawWs() {
    const ws = $('#lx08-ws'); if (!ws) return;
    const n = L.WS.count(), c = L.WS.cur(), Lr = $('#windows').getBoundingClientRect();
    ws.replaceChildren(...Array.from({ length: n }, (_, i) => {
      const b = h('button', { class: 'lx08-wsc' + (i === c ? ' on' : ''), type: 'button', title: WSN[i] || 'Workspace ' + (i + 1), 'aria-label': WSN[i] || 'Workspace ' + (i + 1), onclick: () => L.WS.go(i) });
      L.WS.wins(i).filter(w => !w.min).sort((a, b2) => a.el.style.zIndex - b2.el.style.zIndex).forEach(w => {
        const r = L.winRect(w.el);
        b.append(h('i', { style: { left: ((r.left - Lr.left) / Lr.width * 100).toFixed(1) + '%', top: ((r.top - Lr.top) / Lr.height * 100).toFixed(1) + '%', width: (r.width / Lr.width * 100).toFixed(1) + '%', height: (r.height / Lr.height * 100).toFixed(1) + '%' }, html: ICON[w.app] || '' }));
      });
      return b;
    }));
  }
  let wsT = 0; const drawWsSoon = () => { clearTimeout(wsT); wsT = setTimeout(() => on() && drawWs(), 60); };

  /* ---------------------------------------------------------------- the desktop cube */
  function cube(from, to, done) {
    const desk = $('#desktop'), W = innerWidth, top = $('#lx08-top'), bot = $('#taskbar');
    const y0 = top ? top.offsetHeight : 0, H = innerHeight - y0 - (bot ? bot.offsetHeight : 0);
    const n = L.WS.count(), dir = (to - from + n) % n === 1 ? 1 : (to - from + n) % n === n - 1 ? -1 : Math.sign(to - from);
    const face = i => {
      const f = h('div', { class: 'lx08-face' }, h('div', { class: 'lx08-face-wall' }));
      const ic = $('#icons').cloneNode(true); ic.removeAttribute('id'); ic.classList.add('lx08-face-icons'); ic.inert = true; f.append(ic);
      const layer = h('div', { class: 'lx08-face-wins' });
      L.WS.wins(i).filter(w => !w.min).sort((a, b) => a.el.style.zIndex - b.el.style.zIndex).forEach(w => layer.append(L.copyWin(w, 1)));
      f.append(layer); return f;
    };
    const fa = face(from), fb = face(to);
    const half = W / 2;
    fa.style.transform = `translateZ(${half}px)`;
    fb.style.transform = `rotateY(${90 * dir}deg) translateZ(${half}px)`;
    const box = h('div', { class: 'lx08-cube', style: { transform: `translateZ(${-half}px)` } }, fa, fb);
    const ov = h('div', { class: 'lx-own lx08-cubeov', style: { top: y0 + 'px', height: H + 'px' } }, box);
    desk.insertBefore(ov, top);
    done();
    const zoom = Math.min(900, W * .55);
    const an = box.animate([
      { transform: `translateZ(${-half}px) rotateY(0deg)` },
      { transform: `translateZ(${-half - zoom}px) rotateY(${-45 * dir}deg)`, offset: .5 },
      { transform: `translateZ(${-half}px) rotateY(${-90 * dir}deg)` }], { duration: 820, easing: 'cubic-bezier(.45,.05,.35,1)', fill: 'forwards' });
    L.sfx('open');
    an.onfinish = () => ov.remove();
    setTimeout(() => ov.isConnected && ov.remove(), 1400);
  }

  /* ---------------------------------------------------------------- dialogs: Run Application, Log Out / Shut Down */
  function dialog(cls, title, content, buttons, iconSvg) {
    $$('.lx08-dlg').forEach(x => x.remove());
    const box = h('div', { class: 'lx-own lx08-dlg ' + cls, role: 'dialog', 'aria-label': title },
      h('div', { class: 'lx08-dlg-in' }, iconSvg ? h('span', { class: 'lx08-dlg-ic', html: iconSvg }) : null, h('div', { class: 'lx08-dlg-txt' }, content)),
      h('div', { class: 'lx08-dlg-btns' }, buttons.map(([t, f, def]) => h('button', { class: 'lx08-btn' + (def ? ' def' : ''), type: 'button', onclick: () => { box.remove(); f && f(); } }, t))));
    const shade = h('div', { class: 'lx-own lx08-shade', onclick: () => { shade.remove(); box.remove(); } });
    $('#desktop').append(shade, box);
    const close = () => { shade.remove(); box.remove(); };
    box.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
    new MutationObserver((_, o) => { if (!box.isConnected) { shade.remove(); o.disconnect(); } }).observe($('#desktop'), { childList: true });
    setTimeout(() => { const d = $('.lx08-btn.def', box) || $('button', box); if (d) d.focus(); }, 40);
    return box;
  }
  function endDialog(kind) {
    D().closeFlyouts(); A.Menu.closeAll();
    const big = '<svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="20" fill="url(#lx08p)" stroke="#7a2b12" stroke-width="1.2"/><path d="M24 12v12" stroke="#fff" stroke-width="3.6" stroke-linecap="round"/><path d="M16.5 17.5a11 11 0 1 0 15 0" fill="none" stroke="#fff" stroke-width="3.6" stroke-linecap="round"/><defs><radialGradient id="lx08p" cx=".4" cy=".3" r=".8"><stop offset="0" stop-color="#ff9a6a"/><stop offset="1" stop-color="#c33a14"/></radialGradient></defs></svg>';
    if (kind === 'logout') {
      let n = 60; const t = h('p', {}, `You will be automatically logged out in ${n} seconds.`);
      const box = dialog('lx08-end', 'Log Out', [h('b', {}, `Log out of this system now?`), t], [['Switch User', () => A.showPicker()], ['Cancel', null], ['Log Out', () => { D().closeAll(); A.showPicker(); }, true]], big);
      const iv = setInterval(() => { if (!box.isConnected) return clearInterval(iv); n--; t.textContent = `You will be automatically logged out in ${n} seconds.`; if (n <= 0) { clearInterval(iv); box.remove(); } }, 1000);
      return;
    }
    let n = 60; const t = h('p', {}, `This system will be automatically shut down in ${n} seconds.`);
    const box = dialog('lx08-end', 'Shut Down', [h('b', {}, 'Shut down this system now?'), t], [['Suspend', () => sleep()], ['Hibernate', () => sleep()], ['Restart', () => A.start(ID)], ['Cancel', null], ['Shut Down', () => powerOff(), true]], big);
    const iv = setInterval(() => { if (!box.isConnected) return clearInterval(iv); n--; t.textContent = `This system will be automatically shut down in ${n} seconds.`; if (n <= 0) { clearInterval(iv); box.remove(); } }, 1000);
  }
  function sleep() { const s = h('div', { class: 'sleep-screen', role: 'button', tabindex: '0', 'aria-label': 'Wake up' }); const wake = () => s.remove(); s.onpointerdown = wake; s.onkeydown = wake; document.body.append(s); setTimeout(() => s.focus(), 50); }
  function powerOff() { D().closeAll(); $('#desktop').hidden = true; $('#shutdown').hidden = false; }
  function runDialog() {
    const inp = h('input', { class: 'lx08-field', type: 'text', 'aria-label': 'Command', placeholder: '', autocomplete: 'off', spellcheck: 'false' });
    const term = h('input', { type: 'checkbox' });
    const list = h('div', { class: 'lx08-runlist', hidden: '' }, A.sortedApps().map(id => h('button', { type: 'button', class: 'lx08-runapp', html: ICON[id] }, h('span', {}, APPS[id].name))));
    const go = () => {
      const v = inp.value.trim(); if (!v) return;
      const app = Object.keys(APPS).find(k => k === v.toLowerCase() || APPS[k].name.toLowerCase() === v.toLowerCase());
      box.remove();
      if (term.checked || !app) L.openTerminal(v); else D().open(app);
    };
    const box = dialog('lx08-run', 'Run Application', [h('div', { class: 'lx08-runrow' }, inp, h('button', { class: 'lx08-btn', type: 'button', 'aria-label': 'History', html: G.chevD })),
      h('label', { class: 'lx08-check' }, term, 'Run in terminal'), h('button', { class: 'lx08-expander', type: 'button', onclick: e => { list.hidden = !list.hidden; e.currentTarget.classList.toggle('open', !list.hidden); } }, 'Show list of known applications'), list],
    [['Help', () => D().open('about')], ['Cancel', null], ['Run', go, true]], '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M8 40l20-30 4 4-20 30z" fill="#c8c8c8" stroke="#666"/><path d="M28 10l4-6 6 4-4 6z" fill="#e9a23b" stroke="#8a5a14"/><circle cx="34" cy="34" r="6" fill="#f9e17a" opacity=".8"/></svg>');
    $$('.lx08-runapp', list).forEach((b, i) => { b.onclick = () => { inp.value = APPS[A.sortedApps()[i]].name; }; b.ondblclick = go; });
    inp.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); go(); } });
    setTimeout(() => inp.focus(), 60);
  }

  /* ---------------------------------------------------------------- Appearance Preferences (System › Preferences) */
  APPS.lx08appear = { name: 'Appearance Preferences', c: '#c8661e', size: [470, 460], render: appearance };
  ICON.lx08appear = ICON.paint;
  function appearance(el, ctx) {
    const tabs = [['theme', 'Theme'], ['bg', 'Background'], ['fx', 'Visual Effects'], ['keys', 'Shortcuts']];
    let tab = ctx.arg === 'keys' ? 'keys' : 'theme';
    const nb = h('div', { class: 'lx08-tabs', role: 'tablist' }), page = h('div', { class: 'lx08-page' });
    const radio = (name, val, cur, label, sub, act) => h('label', { class: 'lx08-radio' }, h('input', { type: 'radio', name, checked: cur === val || null, onchange: act }), h('span', {}, h('b', {}, label), sub ? h('small', {}, sub) : null));
    const draw = () => {
      nb.replaceChildren(...tabs.map(([k, t]) => h('button', { class: 'lx08-tab' + (k === tab ? ' on' : ''), type: 'button', role: 'tab', 'aria-selected': k === tab, onclick: () => { tab = k; draw(); } }, t)));
      if (tab === 'theme') page.replaceChildren(h('div', { class: 'lx08-themes' }, [['hearth', 'Hearth', 'Warm brown and orange'], ['clearwater', 'Clearwater', 'Glossy grey and blue']].map(([k, n, s]) =>
        h('button', { class: 'lx08-th lx08-th-' + k + (theme() === k ? ' on' : ''), type: 'button', onclick: () => { store.set('l08.theme', k); applyTheme(); draw(); } }, h('span', { class: 'lx08-th-prev' }, h('i'), h('b'), h('u')), h('strong', {}, n), h('small', {}, s)))),
        h('p', { class: 'lx08-note' }, 'The theme sets the window borders, panels, menus and the desktop background together.'));
      if (tab === 'bg') page.replaceChildren(h('div', { class: 'lx08-bgs' }, [['warm', 'Warm Ribbons'], ['blue', 'Blue Ribbons'], ['plain', 'Solid colour']].map(([k, n]) =>
        h('button', { class: 'lx08-bg lx08-bg-' + k + (store.get('l08.wall', theme() === 'hearth' ? 'warm' : 'blue') === k ? ' on' : ''), type: 'button', onclick: () => { store.set('l08.wall', k); applyTheme(); draw(); } }, h('span'), h('small', {}, n)))),
        h('p', { class: 'lx08-note' }, 'Style: Zoom'));
      if (tab === 'fx') page.replaceChildren(h('div', { class: 'lx08-fx' },
        radio('fx', 'none', fx(), 'None', 'Provides a simple desktop environment without any effects.', () => setFx('none')),
        radio('fx', 'normal', fx(), 'Normal', 'Provides improved usability and good balance between attractiveness and moderate performance requirements. Includes the desktop cube.', () => setFx('normal')),
        radio('fx', 'extra', fx(), 'Extra', 'Provides more aesthetically pleasing set of effects: wobbly windows and the desktop cube.', () => setFx('extra'))),
        h('p', { class: 'lx08-note' }, 'Switch workspaces with Ctrl+Alt+Left/Right or the switcher in the bottom panel.'));
      if (tab === 'keys') page.replaceChildren(h('table', { class: 'lx08-keys' }, h('tbody', {}, [['Show the panel\'s main menu', 'Alt+F1'], ['Run Application dialog', 'Alt+F2'], ['Switch windows', 'Alt+Tab'], ['Move to workspace on the left', 'Ctrl+Alt+Left'], ['Move to workspace on the right', 'Ctrl+Alt+Right'], ['Move window to workspace on the right', 'Shift+Ctrl+Alt+Right'], ['Close window', 'Alt+F4'], ['Hide all windows and show the desktop', 'Super+D'], ['Lock screen', 'Ctrl+Alt+L']].map(([a, b]) => h('tr', {}, h('td', {}, a), h('td', {}, b))))));
    };
    const setFx = v => { store.set('l08.fx', v); store.set('lx.wobbly.' + ID, v === 'extra'); A.toast(v === 'none' ? 'Desktop effects disabled' : v === 'extra' ? 'Desktop effects: Extra (wobbly windows on)' : 'Desktop effects: Normal'); };
    el.append(h('div', { class: 'lx08-appear' }, nb, page, h('div', { class: 'lx08-dlg-btns' }, h('button', { class: 'lx08-btn', type: 'button', onclick: () => D().open('about') }, 'Help'), h('button', { class: 'lx08-btn def', type: 'button', onclick: () => ctx.close() }, 'Close'))));
    draw();
  }
  function applyTheme() {
    const b = document.body;
    b.classList.toggle('l08-clear', theme() === 'clearwater');
    const w = store.get('l08.wall', theme() === 'hearth' ? 'warm' : 'blue');
    b.dataset.l08wall = w;
  }

  /* ---------------------------------------------------------------- quick panels: volume popup and the clock calendar */
  function buildVol() {
    const p = $('#qs-panel');
    const v = h('input', { type: 'range', min: 0, max: 100, value: store.get('vol', 60), 'aria-label': 'Volume', orient: 'vertical', oninput: e => { store.set('vol', +e.target.value); document.body.classList.toggle('muted', +e.target.value === 0); } });
    const mute = h('label', { class: 'lx08-check' }, h('input', { type: 'checkbox', checked: document.body.classList.contains('muted') || null, onchange: e => document.body.classList.toggle('muted', e.target.checked) }), 'Mute');
    p.replaceChildren(h('div', { class: 'lx08-volpop' }, h('div', { class: 'lx08-vslider' }, v), mute, h('button', { class: 'lx08-link', type: 'button', onclick: () => { D().closeFlyouts(); D().open('lx08appear'); } }, 'Sound Preferences')));
  }
  function buildCal() {
    const p = $('#cal-panel');
    const grid = $('.cal-grid', p), head = $('.cal-head', p);
    if (!grid) return;
    p.replaceChildren(h('div', { class: 'lx08-cal' }, head, grid,
      h('details', { class: 'lx08-loc' }, h('summary', {}, 'Locations'), h('div', { class: 'lx08-locrow', html: `<span>${G.home}</span>` }, h('b', {}, 'Home'), h('span', { class: 'lx08-loct' }), h('span', {}, '21 °C, Sunny')))));
    $$('.cal-wd', p).forEach((w, i) => { w.textContent = ['S', 'M', 'T', 'W', 'T', 'F', 'S'][i]; });
  }

  /* ---------------------------------------------------------------- window dressing */
  function dress(d) {
    const { el, app } = d;
    el.classList.add('lx08-win');
    if (['notepad', 'files', 'calc', 'paint', 'browser', 'mines', 'terminal', 'trash', 'computer'].includes(app)) el.classList.add('lx08-menus');
    const tb = $('.titlebar', el);
    // the window menu: click the icon in the title bar
    const ic = tb && $('svg', tb);
    if (ic && !ic.closest('.lx08-wmenu')) {
      const b = h('button', { class: 'lx08-wmenu', type: 'button', 'aria-label': 'Window menu', 'data-menu-host': '' }); ic.replaceWith(b); b.append(ic);
      b.addEventListener('pointerdown', e => e.stopPropagation());
      b.onclick = e => {
        e.stopPropagation(); const w = [...D().wins.values()].find(x => x.el === el); if (!w) return; const r = b.getBoundingClientRect(), n = L.WS.count(), c = L.WS.cur();
        A.Menu.open([{ label: 'Minimize', act: () => D().minimize(w.id) }, { label: el.classList.contains('maximized') ? 'Unmaximize' : 'Maximize', act: () => D().toggleMax(w.id) }, { label: 'Move', disabled: true }, { label: 'Resize', disabled: true }, { sep: true },
          { label: 'Always on Visible Workspace', act: () => A.toast('Pinned to every workspace is not available here') }, { label: 'Only on This Workspace', check: true },
          ...(c > 0 ? [{ label: 'Move to Workspace Left', act: () => { L.WS.move(w, c - 1); drawWs(); } }] : []), ...(c < n - 1 ? [{ label: 'Move to Workspace Right', act: () => { L.WS.move(w, c + 1); drawWs(); } }] : []),
          { label: 'Move to Another Workspace', sub: WSN.map((nm, i) => ({ label: nm, disabled: i === c, act: () => { L.WS.move(w, i); drawWs(); } })) }, { sep: true }, { label: 'Close', key: 'Alt+F4', act: () => D().wins.has(w.id) && $('.wbtn.close', el).click() }], r.left, r.bottom, { cls: 'lx08-menu', from: b });
      };
    }
    const st = $('.w-status span', el);
    if (st && app === 'files') { const f = () => { const n = $$('.files .file', el).length; st.textContent = `${n} item${n === 1 ? '' : 's'}, Free space: 41.2 GB`; }; f(); new MutationObserver(f).observe($('.body', el), { childList: true, subtree: true }); }
  }

  /* ---------------------------------------------------------------- desktop right-click */
  const deskMenu = () => [{ label: 'Create Folder', icon: 'folder', act: () => { const n = 'Untitled Folder'; L.VFS.mkdir(L.VFS.home() + '/Desktop/' + n); A.toast('Created ~/Desktop/' + n); } }, { label: 'Create Launcher...', icon: G.plus, act: () => runDialog() }, { label: 'Create Document', icon: 'doc', sub: [{ label: 'Empty File', act: () => { let n = 'new file', i = 2; while (A.FS.all()[n]) n = 'new file (' + i++ + ')'; A.FS.save(n, 'text', ''); D().open('notepad', n); } }] }, { sep: true },
    { label: 'Clean Up by Name', act: () => { A.store.set('wowIcons.' + ID, {}); $$('#icons .d-icon').forEach(b => { b.style.translate = ''; }); } }, { sep: true }, { label: 'Keep Aligned', check: true }, { sep: true },
    { label: 'Cut', disabled: true }, { label: 'Copy', disabled: true }, { label: 'Paste', disabled: true }, { sep: true }, { label: 'Open in Terminal', icon: 'terminal', act: () => L.openTerminal('cd ~/Desktop') }, { label: 'Change Desktop Background', icon: 'paint', act: () => D().open('lx08appear') }];

  /* ---------------------------------------------------------------- the parts linux.js routes to us */
  L.era(ID, {
    launcher: () => { const b = $('.lx08-apps'); if (b) openMenu(b, appsMenu()); },
    super: () => { const b = $('.lx08-apps'); if (b) openMenu(b, appsMenu()); },
    runner: runDialog,
    deskMenu,
    window: dress,
    wsFx: (from, to, done) => (fx() === 'none' ? done() : cube(from, to, done)),
    power: k => (k === 'sleep' ? sleep() : endDialog('shutdown')),
    key: e => {
      if (e.altKey && e.key === 'F1') { const b = $('.lx08-apps'); if (b) openMenu(b, appsMenu()); return true; }
      if (e.ctrlKey && e.altKey && (e.key === 'l' || e.key === 'L')) { L.lock(); return true; }
      if (e.ctrlKey && e.altKey && (e.key === 'Delete')) { endDialog('logout'); return true; }
      return false;
    },
  });

  /* ---------------------------------------------------------------- hooks */
  (window.DeskEraHooks = window.DeskEraHooks || {})[ID] = {
    boot() { applyTheme(); const b = $('#boot'); if (b) { $('.boot-logo', b).innerHTML = MARK; } },
    desk() {
      $$('.lx-own').forEach(x => x.remove());
      applyTheme();
      buildTop(); buildBottom(); buildVol(); buildCal();
      L.WS.init(ID, WSN);
      A.store.set('wowIcons.' + ID, A.store.get('wowIcons.' + ID, {}));
      drawWs(); tickClock();
    },
  };
  function tickClock() {
    const c = $('#lx08-clock'); if (!c || !on()) return;
    const d = new Date();
    c.textContent = d.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' }) + ', ' + d.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' });
    const lt = $('.lx08-loct'); if (lt) lt.textContent = d.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' });
  }
  if (!window.__lx08) {
    window.__lx08 = true;
    setInterval(tickClock, 5000);
    document.addEventListener('erroros:workspace', () => { if (on()) drawWsSoon(); });
    document.addEventListener('deskera:window', () => { if (on()) drawWsSoon(); });
    ['pointerup', 'click'].forEach(t => addEventListener(t, () => { if (on()) drawWsSoon(); }, true));
    // the volume popup and calendar are rebuilt by app.js on each start; ours replace them after
    document.addEventListener('erroros:store', () => { if (on()) A.Menu.closeAll(); });
  }
})();
