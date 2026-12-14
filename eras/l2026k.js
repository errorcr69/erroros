/* ErrorOS era l2026k "Open · Floating Panel": a 2026 desktop with a floating bottom panel.
   The panel, launcher and tray are the shared ErrorOS taskbar dressed in a light/dark "Gale" look.
   Extras here: a run bar (Alt+Space / Alt+F2) for apps, files and sums, an Overview (Meta+W) that spreads
   the windows, light/dark switching and a desktop menu. Shared parts (Terminal, workspaces, keys) come from linux.js. */
(() => {
  const ID = 'l2026k';
  const L = window.ErrorOSLinux; if (!L) return;
  const A = window.ErrorOS;
  const { h, $, $$, store, APPS, ICON } = A;
  const G = L.G;
  const on = () => L.eraIs(ID);
  const D = () => A.Desk;
  const body = document.body;
  const appIds = () => A.APP_ORDER.filter(id => APPS[id] && id !== 'lx08appear');

  function dark(v) {
    if (v !== undefined) store.set('lxk.dark', v);
    const d = !!store.get('lxk.dark', false);
    body.classList.toggle('lx-dark', d && on());
    return d;
  }

  /* ---------------------------------------------------------------- run bar */
  function runner() {
    if ($('.lxk-run')) { L.closeOwn(); return; }
    const inp = h('input', { class: 'lxk-runin', type: 'search', placeholder: 'Search…', 'aria-label': 'Run' });
    const res = h('div', { class: 'lxk-runres' });
    const el = h('div', { class: 'lx-own lxk-run' }, [h('div', { class: 'lxk-runbar' }, [h('i', { html: G.search }), inp, h('button', { class: 'lxk-runx', 'aria-label': 'Close', html: G.close, onclick: () => L.closeOwn() })]), res]);
    $('#desktop').append(el);
    L.openOwn(el, null, () => el.remove());
    const row = (ic, t, sub, fn) => { const b = h('button', { class: 'lxk-hit' }, [h('span', { html: ic }), h('b', {}, t), h('small', {}, sub)]); b.onclick = () => { L.closeOwn(); fn(); }; res.append(b); };
    inp.oninput = () => {
      const q = inp.value.trim(), ql = q.toLowerCase(); res.innerHTML = '';
      if (!q) return;
      if (/^[\d\s+\-*/().%^]+$/.test(q) && /\d/.test(q)) { try { const v = Function('"use strict";return (' + q.replace(/\^/g, '**') + ')')(); if (Number.isFinite(v)) row(G.calc, String(+v.toFixed(10)), 'Calculator', () => { navigator.clipboard && navigator.clipboard.writeText(String(v)).catch(() => {}); A.toast('Copied ' + v); }); } catch { /* not a sum */ } }
      appIds().filter(id => APPS[id].name.toLowerCase().includes(ql) || id.includes(ql)).slice(0, 7).forEach(id => row(ICON[id] || '', APPS[id].name, 'Applications', () => D().open(id)));
      Object.keys(A.FS.all()).filter(n => n.toLowerCase().includes(ql)).slice(0, 4).forEach(n => row(G.doc, n, 'Files', () => D().open('notepad', n)));
      row(G.terminal, 'Run “' + q + '” in Terminal', 'Command Line', () => L.openTerminal(q));
    };
    inp.onkeydown = e => { if (e.key === 'Enter') { const f = res.querySelector('.lxk-hit'); if (f) f.click(); } if (e.key === 'Escape') L.closeOwn(); };
    setTimeout(() => inp.focus(), 20);
  }

  /* ---------------------------------------------------------------- accent colour and panel position */
  const ACCENTS = [['Blue', '#3daee9'], ['Purple', '#9b59d0'], ['Pink', '#e93d8f'], ['Red', '#da4453'], ['Orange', '#f67400'], ['Green', '#27ae60']];
  function accent(v) {
    if (v !== undefined) store.set('lxk.accent', v);
    const c = store.get('lxk.accent', '');
    if (c && on()) body.style.setProperty('--accent', c); else body.style.removeProperty('--accent');
    return c || ACCENTS[0][1];
  }
  function panelTop(v) {
    if (v !== undefined) store.set('lxk.top', v);
    const t = !!store.get('lxk.top', false);
    body.classList.toggle('lxk-top', t && on());
    return t;
  }

  /* ---------------------------------------------------------------- launcher */
  const FAV = ['browser', 'files', 'terminal', 'notepad', 'store', 'lxkset', 'music', 'paint', 'calc', 'clock'];
  const PLACES = [['Home', G.home, () => D().open('files')], ['Documents', G.doc, () => D().open('files')], ['Downloads', G.down, () => D().open('files')], ['Pictures', G.pic, () => D().open('photos')], ['Music', G.music, () => D().open('music')], ['Trash', G.trash, () => D().open('trash')]];
  function launcher(show) {
    const cur = $('.lxk-launch:not(.lxk-out)');
    if (show === undefined) show = !cur;
    if (!show) { if (cur) L.closeOwn(); return; }
    if (cur) return;
    $$('.lxk-launch.lxk-out').forEach(x => x.remove());
    const sb = $('#start-btn');
    const inp = h('input', { class: 'lxk-lsearch', type: 'search', placeholder: 'Search…', 'aria-label': 'Search applications' });
    const pane = h('div', { class: 'lxk-lpane' });
    const side = h('nav', { class: 'lxk-lside', 'aria-label': 'Categories' });
    const go = (id, arg) => { L.closeOwn(); D().open(id, arg); };
    const appBtn = (id, cls) => { const b = h('button', { class: cls, type: 'button' }, [h('span', { html: ICON[id] || '' }), h('b', {}, APPS[id].name)]); b.onclick = () => go(id); return b; };
    const item = (ic, t, fn, cls) => { const b = h('button', { class: cls || 'lxk-lrow', type: 'button' }, [h('span', { html: ic }), h('b', {}, t)]); b.onclick = () => { L.closeOwn(); fn(); }; return b; };
    const CATS = {
      fav: ['Favourites', G.star, () => h('div', { class: 'lxk-lgrid' }, FAV.filter(id => APPS[id]).map(id => appBtn(id, 'lxk-lapp')))],
      all: ['All apps', G.grid, () => h('div', { class: 'lxk-llist' }, appIds().slice().sort((a, b) => APPS[a].name.localeCompare(APPS[b].name)).map(id => appBtn(id, 'lxk-lrow')))],
      places: ['Places', G.folder, () => h('div', { class: 'lxk-llist' }, PLACES.map(([t, ic, fn]) => item(ic, t, fn)))],
      power: ['Power', G.power, () => h('div', { class: 'lxk-llist' }, [item(G.lock, 'Lock', () => L.lock()), item(G.sleep, 'Sleep', () => L.lock()), item(G.restart, 'Restart', () => A.start(ID)),
        item(G.power, 'Shut Down', () => { D().closeAll(); $('#desktop').hidden = true; $('#shutdown').hidden = false; }), item(G.logout, 'Log Out', () => A.showPicker())])],
    };
    let tab = 'fav';
    const show1 = k => { tab = k; inp.value = ''; $$('button', side).forEach(b => b.classList.toggle('on', b.dataset.k === k)); pane.replaceChildren(CATS[k][2]()); };
    Object.entries(CATS).forEach(([k, [t, ic]]) => {
      const b = h('button', { class: 'lxk-lcat', type: 'button', 'data-k': k }, [h('span', { html: ic }), h('b', {}, t)]);
      b.onclick = () => show1(k);
      let ht; b.onpointerenter = e => { if (e.pointerType === 'mouse') ht = setTimeout(() => show1(k), 140); }; b.onpointerleave = () => clearTimeout(ht);
      side.append(b);
    });
    inp.oninput = () => {
      const q = inp.value.trim().toLowerCase();
      if (!q) return show1(tab);
      $$('button', side).forEach(b => b.classList.remove('on'));
      const hits = appIds().filter(id => APPS[id].name.toLowerCase().includes(q) || id.includes(q)).map(id => appBtn(id, 'lxk-lrow'));
      pane.replaceChildren(h('div', { class: 'lxk-llist' }, hits.length ? hits : [h('p', { class: 'lxk-lnone' }, 'No results for “' + inp.value.trim() + '”')]));
    };
    inp.onkeydown = e => { if (e.key === 'Enter') { const f = pane.querySelector('button'); if (f) f.click(); } };
    const name = store.get('userName', 'User');
    const head = h('div', { class: 'lxk-lhead' }, [h('div', { class: 'lxk-lav', html: G.user }), h('b', { class: 'lxk-lname' }, name), inp,
      h('button', { class: 'lxk-lic', type: 'button', title: 'Configure', 'aria-label': 'System Settings', html: G.gear, onclick: () => go('lxkset') })]);
    const el = h('div', { class: 'lx-own lxk-launch', role: 'dialog', 'aria-label': 'Application launcher' }, [head, h('div', { class: 'lxk-lbody' }, [side, pane])]);
    $('#desktop').append(el);
    show1('fav');
    if (sb) sb.setAttribute('aria-expanded', 'true');
    L.openOwn(el, sb, () => { if (sb) sb.setAttribute('aria-expanded', 'false'); el.classList.add('lxk-out'); L.soft(el, () => el.remove()); });
    L.sfx && L.sfx('tap');
    if (matchMedia('(pointer: fine)').matches) setTimeout(() => inp.focus({ preventScroll: true }), 20);
  }

  /* ---------------------------------------------------------------- System Settings (small window) */
  APPS.lxkset = { eraOnly: true, name: 'System Settings', c: '#3daee9', size: [520, 400], menus: [], render: settings };
  ICON.lxkset = ICON.settings;
  /* Glass effects (glassfx.js) with this era's own segmented look; redrawn when Setup Studio or Settings changes it */
  function glassSeg(seg) {
    const G = window.ErrorOSGlassFx, w = h('div', { class: 'lxk-gseg' });
    return G.control(w, () => w.replaceChildren(seg('Glass effects', [['Off', 'off'], ['Blur', 'blur'], ['Liquid', 'liquid'], ['Prism', 'prism']], () => G.level(), v => G.set(v))));
  }
  function settings(el) {
    el.classList.add('lxk-set');
    const sw = h('div', { class: 'lxk-sw', role: 'radiogroup', 'aria-label': 'Accent colour' });
    const drawSw = () => { const c = accent(); sw.replaceChildren(...ACCENTS.map(([n, v]) => { const b = h('button', { class: 'lxk-swb' + (v === c ? ' on' : ''), type: 'button', role: 'radio', 'aria-checked': String(v === c), title: n, 'aria-label': n, style: { background: v } }); b.onclick = () => { accent(v); drawSw(); }; return b; })); };
    const seg = (label, opts, get, set) => {
      const g = h('div', { class: 'lxk-seg', role: 'radiogroup', 'aria-label': label });
      const draw = () => g.replaceChildren(...opts.map(([t, v]) => { const b = h('button', { type: 'button', role: 'radio', class: get() === v ? 'on' : '', 'aria-checked': String(get() === v) }, t); b.onclick = () => { set(v); draw(); }; return b; }));
      draw(); return g;
    };
    const row = (t, sub, ctl) => h('div', { class: 'lxk-srow' }, [h('span', {}, [h('b', {}, t), h('small', {}, sub)]), ctl]);
    drawSw();
    el.append(h('div', { class: 'lxk-sbox' }, [
      h('h2', {}, 'Appearance'),
      row('Accent colour', 'Used for highlights and selections', sw),
      row('Colours', 'Light or dark look', seg('Colours', [['Light', false], ['Dark', true]], () => !!store.get('lxk.dark', false), v => dark(v))),
      window.ErrorOSGlassFx ? row('Glass effects', 'Solid, frosted blur or liquid glass', glassSeg(seg)) : null,
      h('h2', {}, 'Panel'),
      row('Panel position', 'Where the panel sits on screen', seg('Panel position', [['Bottom', false], ['Top', true]], () => !!store.get('lxk.top', false), v => panelTop(v))),
    ]));
  }

  /* ---------------------------------------------------------------- Overview (Meta+W) */
  let ov = null;
  function overview() {
    if (ov) return closeOv();
    L.closeOwn(); D().closeFlyouts();
    const wins = L.WS.wins(L.WS.cur()).filter(w => !w.min);
    const el = h('div', { class: 'lx-own lxk-ov' }, [h('div', { class: 'lxk-ovbar' }, Array.from({ length: L.WS.count() }, (_, i) => {
      const b = h('button', { class: 'lxk-ovd' + (i === L.WS.cur() ? ' on' : '') }, 'Desktop ' + (i + 1)); b.onclick = () => { closeOv(); L.WS.go(i); }; return b;
    })), h('p', { class: 'lxk-ovnone' }, wins.length ? '' : 'No windows')]);
    $('#desktop').append(el); body.classList.add('lxk-ovon');
    L.place(L.spread(wins, { x: 50, y: 120, w: innerWidth - 100, h: innerHeight - 200 }, .8, 32));
    ov = { el, wins };
  }
  function closeOv() { if (!ov) return; const o = ov; ov = null; body.classList.remove('lxk-ovon'); L.unplace(o.wins); o.el.remove(); }
  addEventListener('click', e => {
    if (!ov || !on()) return;
    const w = e.target.closest && e.target.closest('#windows .window');
    if (w) { e.stopImmediatePropagation(); e.preventDefault(); const it = ov.wins.find(x => x.el === w); closeOv(); if (it) D().focus(it.id); return; }
    if (e.target.closest && e.target.closest('.lxk-ov') && !e.target.closest('button')) closeOv();
  }, true);
  addEventListener('keydown', e => { if (ov && on() && e.key === 'Escape') { e.stopImmediatePropagation(); closeOv(); } }, true);

  L.era(ID, {
    launcher,
    runner,
    deskMenu: () => [{ label: 'Run Command', icon: G.search, act: runner }, { label: 'Open Terminal Here', icon: G.terminal, act: () => L.openTerminal() }, { sep: true },
      { label: dark() ? 'Switch to Light Colours' : 'Switch to Dark Colours', icon: G.dark, act: () => dark(!dark()) },
      { label: 'Configure Desktop and Wallpaper…', icon: G.pic, act: () => D().open('settings') },
      { label: 'System Settings…', icon: G.gear, act: () => D().open('lxkset') },
      { label: 'Desktop Effects: Wobbly Windows', icon: G.window, check: !!store.get('lx.wobbly.' + ID, false), act: () => { store.set('lx.wobbly.' + ID, !store.get('lx.wobbly.' + ID, false)); A.toast('Wobbly windows ' + (store.get('lx.wobbly.' + ID) ? 'on' : 'off')); } },
      { sep: true }, { label: 'Lock Screen', icon: G.lock, act: () => L.lock() }, { label: 'Change Era…', icon: G.restart, act: () => A.showPicker() }],
    key: e => {
      if (e.metaKey && (e.key === 'w' || e.key === 'W')) { overview(); return true; }
      if (e.ctrlKey && (e.key === 'F9' || e.key === 'F10')) { overview(); return true; }
      return false;
    },
  });

  (window.DeskEraHooks = window.DeskEraHooks || {})[ID] = {
    boot() { const b = $('#boot'); if (b) $('.boot-logo', b).innerHTML = '<svg viewBox="0 0 64 64" aria-hidden="true"><rect x="6" y="8" width="52" height="38" rx="6" fill="#3daee9"/><circle cx="32" cy="27" r="8" fill="#fff"/><rect x="24" y="50" width="16" height="4" rx="2" fill="#7f8c8d"/></svg>'; },
    desk() {
      $$('.lx-own').forEach(x => x.remove());
      L.WS.init(ID, ['Desktop 1', 'Desktop 2', 'Desktop 3', 'Desktop 4']);
      dark(); accent(); panelTop();
      const tray = $('#tray');
      if (tray && !$('.lxk-mode', tray)) { const b = h('button', { class: 'lxk-mode lx-own', title: 'Light / dark colours', 'aria-label': 'Light or dark colours', html: G.dark }); b.onclick = () => dark(!dark()); tray.prepend(b); }
    },
  };
  if (!window.__lxk) {
    window.__lxk = true;
    new MutationObserver(() => {
      if (on()) return;
      if (ov) closeOv();
      if (body.classList.contains('lxk-top')) body.classList.remove('lxk-top');
      if (body.style.getPropertyValue('--accent')) body.style.removeProperty('--accent');
    }).observe(body, { attributes: true, attributeFilter: ['class'] });
  }
})();
