/* ErrorOS era l2026g "Open · Activities": a calm 2026 desktop with one top bar.
   Top bar: Activities (workspace dots, hot corner), centred clock (notifications + calendar), status pill (quick settings).
   Activities overview (Super): windows spread out, a search field (apps, files, sums), the dash and an app grid.
   Rounded headerbar windows with a single close button, light and dark style. Shared parts come from linux.js. */
(() => {
  const ID = 'l2026g';
  const L = window.ErrorOSLinux; if (!L) return;
  const A = window.ErrorOS;
  const { h, $, $$, store, APPS, ICON } = A;
  const G = L.G;
  const on = () => L.eraIs(ID);
  const D = () => A.Desk;
  const body = document.body;
  const FAV = ['browser', 'files', 'terminal', 'store', 'settings', 'calendar', 'music'];
  const appIds = () => A.APP_ORDER.filter(id => APPS[id] && !['lx08appear'].includes(id));

  function dark(v) {
    if (v !== undefined) store.set('lxg.dark', v);
    const d = !!store.get('lxg.dark', false);
    body.classList.toggle('lx-dark', d && on());
    const p = $('#lxg-dark'); if (p) p.classList.toggle('on', d);
    return d;
  }

  /* ---------------------------------------------------------------- top bar */
  function buildTop() {
    const act = h('button', { class: 'lxg-act', 'aria-label': 'Activities', title: 'Activities' });
    const clock = h('button', { class: 'lxg-clock', id: 'lxg-clock', 'data-lx-fly': '#cal-panel' });
    const stat = h('button', { class: 'lxg-stat', id: 'lxg-stat', 'data-lx-fly': '#qs-panel', 'aria-label': 'System menu' });
    stat.innerHTML = `<i>${G.wifi}</i><i>${G.vol}</i><i>${G.batt}</i>`;
    const corner = h('div', { class: 'lxg-corner' });
    act.onclick = () => toggleOv();
    clock.onclick = () => L.fly('#cal-panel', clock);
    stat.onclick = () => L.fly('#qs-panel', stat);
    let t = 0; corner.onpointerenter = e => { if (e.isTrusted && lastXY > 12 && Date.now() - t > 600) { t = Date.now(); toggleOv(); } };
    const bar = h('header', { id: 'lxg-top', class: 'lx-own lxg-top' }, [act, h('div', { class: 'lxg-fill' }), clock, h('div', { class: 'lxg-fill' }), stat]);
    $('#desktop').insertBefore(bar, $('#icons')); $('#desktop').append(corner); corner.classList.add('lx-own');
    drawDots();
  }
  function drawDots() {
    const a = $('.lxg-act'); if (!a) return;
    const n = L.WS.count(), c = L.WS.cur();
    a.innerHTML = Array.from({ length: n }, (_, i) => `<span class="${i === c ? 'on' : ''}"></span>`).join('');
  }
  function tick() {
    const c = $('#lxg-clock'); if (!c || !on()) return;
    const d = new Date();
    c.textContent = d.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' }) + '  ' + d.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' });
  }

  /* ---------------------------------------------------------------- quick settings */
  function buildQs() {
    const p = $('#qs-panel'); if (!p) return;
    p.innerHTML = '';
    const pill = (id, ic, label, sub, get, set) => {
      const b = h('button', { class: 'lxg-pill' + (get() ? ' on' : ''), id }, [h('i', { html: ic }), h('span', {}, [h('b', {}, label), h('small', {}, sub)])]);
      b.onclick = () => { set(!get()); b.classList.toggle('on', get()); L.sfx('tap'); };
      return b;
    };
    const vol = h('input', { type: 'range', min: 0, max: 100, value: store.get('volume', 70), 'aria-label': 'Volume' });
    vol.oninput = () => store.set('volume', +vol.value);
    const bri = h('input', { type: 'range', min: 20, max: 100, value: 100, 'aria-label': 'Brightness' });
    bri.oninput = () => { $('#desktop').style.filter = bri.value < 100 ? `brightness(${bri.value / 100})` : ''; };
    const btn = (ic, label, fn) => { const b = h('button', { class: 'lxg-rb', 'aria-label': label, title: label, html: ic }); b.onclick = () => { D().closeFlyouts(); fn(b); }; return b; };
    const flag = k => () => !!store.get(k, false), setf = (k, cls) => v => { store.set(k, v); if (cls) body.classList.toggle(cls, v); };
    p.append(
      h('div', { class: 'lxg-qtop' }, [h('span', { class: 'lxg-batt', html: G.batt + ' 86 %' }), h('div', { class: 'lxg-fill' }),
        btn(G.shot, 'Take Screenshot', () => A.toast('Screenshot saved to Pictures')), btn(G.gear, 'Settings', () => D().open('lxgset')), btn(G.lock, 'Lock', () => L.lock()),
        btn(G.power, 'Power Off', b => powerMenu(b))]),
      h('div', { class: 'lxg-slider' }, [h('i', { html: G.vol }), vol]),
      h('div', { class: 'lxg-slider' }, [h('i', { html: G.screen }), bri]),
      h('div', { class: 'lxg-pills' }, [
        pill('lxg-wifi', G.wifi, 'Wi-Fi', 'Home', () => !body.classList.contains('wifi-off'), v => body.classList.toggle('wifi-off', !v)),
        pill('lxg-bt', G.bt, 'Bluetooth', 'Off', flag('lxg.bt'), setf('lxg.bt')),
        pill('lxg-pp', G.speed, 'Power Mode', 'Balanced', flag('lxg.pp'), setf('lxg.pp')),
        pill('lxg-night', G.night, 'Night Light', '', flag('lxg.night'), setf('lxg.night', 'lxg-night')),
        pill('lxg-dark', G.dark, 'Dark Style', '', () => !!store.get('lxg.dark', false), v => dark(v)),
        pill('lxg-plane', G.plane, 'Airplane Mode', '', flag('lxg.plane'), setf('lxg.plane'))]));
  }
  function powerMenu(b) {
    const r = b.getBoundingClientRect();
    A.Menu.open([{ label: 'Suspend', icon: G.sleep, act: () => L.lock() }, { label: 'Restart…', icon: G.restart, act: () => A.start(ID) }, { label: 'Power Off…', icon: G.power, act: () => { D().closeAll(); $('#desktop').hidden = true; $('#shutdown').hidden = false; } },
      { sep: true }, { label: 'Log Out…', icon: G.logout, act: () => A.showPicker() }, { label: 'Change Era…', icon: G.restart, act: () => A.showPicker() }], r.left - 140, r.bottom + 6, { cls: 'lxg-menu', from: b });
  }
  function buildCal() {
    const p = $('#cal-panel'); if (!p || $('.lxg-cal', p)) return;
    const kids = [...p.children];
    const cal = h('div', { class: 'lxg-calbox' }, kids);
    const notes = h('div', { class: 'lxg-notes' }, [h('i', { html: G.bell }), h('span', {}, 'No Notifications')]);
    p.append(h('div', { class: 'lxg-cal' }, [notes, cal]));
  }

  /* ---------------------------------------------------------------- Activities overview */
  let ov = null, lastXY = 0;
  addEventListener('pointermove', e => { if (e.clientX > 3 || e.clientY > 3) lastXY = e.clientX + e.clientY; else setTimeout(() => { lastXY = 0; }, 50); }, { passive: true });
  function toggleOv(force) {
    const open = force !== undefined ? force : !ov;
    if (open && !ov) openOv(); else if (!open && ov) closeOv();
  }
  function openOv(grid) {
    L.closeOwn(); D().closeFlyouts(); A.Menu.closeAll();
    const search = h('input', { class: 'lxg-search', type: 'search', placeholder: 'Type to search', 'aria-label': 'Search' });
    const res = h('div', { class: 'lxg-res', hidden: true });
    const apps = h('div', { class: 'lxg-grid', hidden: !grid });
    appIds().forEach(id => { const b = h('button', { class: 'lxg-gapp' }, [h('span', { html: ICON[id] || '' }), h('small', {}, APPS[id].name)]); b.onclick = () => { closeOv(); openApp(id); }; apps.append(b); });
    const dash = h('div', { class: 'lxg-dash' });
    const running = new Set([...D().wins.values()].map(w => w.app));
    const FAVS = FAV.map(id => ALIAS[id] || id);
    [...new Set([...FAVS, ...running])].filter(id => APPS[id]).forEach(id => {
      const b = h('button', { class: 'lxg-dapp' + (running.has(id) ? ' run' : ''), title: APPS[id].name, html: ICON[id] || '' });
      b.onclick = () => { closeOv(); const w = [...D().wins.values()].find(x => x.app === id); if (w) D().focus(w.id); else openApp(id); };
      dash.append(b);
    });
    const all = h('button', { class: 'lxg-dapp lxg-showapps', title: 'Show Apps', html: G.grid });
    all.onclick = () => { apps.hidden = !apps.hidden; place(); };
    dash.append(h('i', { class: 'lxg-dsep' }), all);
    const thumbs = h('div', { class: 'lxg-thumbs' });
    for (let i = 0; i < L.WS.count(); i++) {
      const t = h('button', { class: 'lxg-th' + (i === L.WS.cur() ? ' on' : ''), title: 'Workspace ' + (i + 1) });
      const n = L.WS.wins(i).length; t.textContent = n ? n + (n > 1 ? ' windows' : ' window') : '';
      t.onclick = () => { closeOv(); L.WS.go(i); };
      thumbs.append(t);
    }
    const el = h('div', { class: 'lx-own lxg-ov' }, [h('div', { class: 'lxg-ovtop' }, [search]), thumbs, res, apps, dash]);
    $('#desktop').append(el);
    body.classList.add('lxg-ovon');
    const wins = L.WS.wins(L.WS.cur()).filter(w => !w.min);
    const place = () => {
      const hide = !apps.hidden || !res.hidden;
      wins.forEach(w => { w.el.style.opacity = hide ? '0' : ''; w.el.style.pointerEvents = hide ? 'none' : ''; });
      if (!hide) L.place(L.spread(wins, { x: 60, y: 150, w: innerWidth - 120, h: innerHeight - 290 }, .8, 36));
    };
    ov = { el, wins, place };
    place();
    search.oninput = () => {
      const q = search.value.trim().toLowerCase(); res.innerHTML = ''; res.hidden = !q;
      if (q) {
        const row = (ic, title, sub, fn) => { const b = h('button', { class: 'lxg-hit' }, [h('span', { html: ic }), h('span', {}, [h('b', {}, title), sub ? h('small', {}, sub) : ''])]); b.onclick = () => { closeOv(); fn(); }; res.append(b); };
        appIds().filter(id => APPS[id].name.toLowerCase().includes(q) || id.includes(q)).slice(0, 8).forEach(id => row(ICON[id] || '', APPS[id].name, 'Application', () => openApp(id)));
        if (/^[\d\s+\-*/().%^]+$/.test(q) && /\d/.test(q)) { try { const v = Function('"use strict";return (' + q.replace(/\^/g, '**') + ')')(); if (Number.isFinite(v)) row(G.calc, String(+v.toFixed(10)), '= ' + q + '  ·  Calculator', () => D().open('calc')); } catch { /* not a sum */ } }
        Object.keys(A.FS.all()).filter(n => n.toLowerCase().includes(q)).slice(0, 5).forEach(n => row(G.doc, n, '~/Documents', () => D().open('notepad', n)));
        if (/^(dark|light|theme|style)/.test(q)) row(G.dark, 'Dark Style', 'Settings', () => dark(!dark()));
        if (!res.children.length) res.append(h('p', { class: 'lxg-none' }, 'No results'));
      }
      place();
    };
    search.onkeydown = e => { if (e.key === 'Enter') { const f = res.querySelector('.lxg-hit'); if (f) f.click(); } };
    setTimeout(() => search.focus(), 30);
    L.sfx('tap');
  }
  function closeOv() {
    if (!ov) return; const o = ov; ov = null;
    body.classList.remove('lxg-ovon');
    o.wins.forEach(w => { w.el.style.opacity = ''; w.el.style.pointerEvents = ''; });
    L.unplace(o.wins);
    o.el.remove();
  }
  addEventListener('click', e => {
    if (!ov || !on()) return;
    const w = e.target.closest && e.target.closest('#windows .window');
    if (w) { e.stopImmediatePropagation(); e.preventDefault(); const it = ov.wins.find(x => x.el === w); closeOv(); if (it) D().focus(it.id); return; }
    if (e.target.closest && e.target.closest('.lxg-ov') && !e.target.closest('button, input')) closeOv();
  }, true);
  addEventListener('keydown', e => {
    if (!ov || !on()) return;
    if (e.key === 'Escape') { e.stopImmediatePropagation(); closeOv(); return; }
    const s = $('.lxg-search'); if (s && document.activeElement !== s && e.key.length === 1 && !e.ctrlKey && !e.metaKey) s.focus();
  }, true);

  /* ---------------------------------------------------------------- accent colour */
  const ACCENTS = [['Blue', '#3584e4'], ['Teal', '#2190a4'], ['Green', '#3a944a'], ['Yellow', '#c88800'], ['Orange', '#ed5b00'], ['Red', '#e62d42'], ['Pink', '#d56199'], ['Purple', '#9141ac'], ['Slate', '#6f8396']];
  function accent(v) {
    if (v !== undefined) store.set('lxg.accent', v);
    const c = store.get('lxg.accent', '');
    if (c && on()) body.style.setProperty('--accent', c); else body.style.removeProperty('--accent');
    return c || ACCENTS[0][1];
  }
  const ALIAS = { settings: 'lxgset', store: 'lxgsoft' };
  const openApp = (id, arg) => D().open(ALIAS[id] || id, arg);

  /* ---------------------------------------------------------------- Settings */
  APPS.lxgset = { eraOnly: true, name: 'System Settings', c: '#5e5c64', size: [720, 500], menus: [], render: settingsApp };
  ICON.lxgset = ICON.settings;
  function settingsApp(el, ctx) {
    el.classList.add('lxg-set');
    const side = h('nav', { class: 'lxg-sside', 'aria-label': 'Settings pages' });
    const page = h('div', { class: 'lxg-spage' });
    const row = (t, sub, ctl) => h('div', { class: 'lxg-srow' }, [h('span', {}, [h('b', {}, t), sub ? h('small', {}, sub) : '']), ctl || '']);
    const group = (title, rows) => h('section', { class: 'lxg-sgrp' }, [title ? h('h3', {}, title) : '', h('div', { class: 'lxg-slist' }, rows)]);
    const sw = (get, set, label) => { const b = h('button', { class: 'lxg-switch' + (get() ? ' on' : ''), type: 'button', role: 'switch', 'aria-checked': String(get()), 'aria-label': label }); b.onclick = () => { set(!get()); b.classList.toggle('on', get()); b.setAttribute('aria-checked', String(get())); }; return b; };
    const PAGES = {
      wifi: ['Wi-Fi', G.wifi, () => {
        const wifiOn = () => !body.classList.contains('wifi-off');
        return [group('', [row('Wi-Fi', wifiOn() ? 'Connected to Home' : 'Off', sw(wifiOn, v => body.classList.toggle('wifi-off', !v), 'Wi-Fi'))]),
          group('Visible Networks', ['Home', 'Cafe Guest', 'Neighbour 5G', 'Printer-Direct'].map((n, i) => row(n, i ? 'Secured' : 'Connected', i ? h('button', { class: 'lxg-sbtn', type: 'button', onclick: () => A.toast('Could not connect to ' + n) }, 'Connect') : h('span', { class: 'lxg-check' }, '✓'))))];
      }],
      look: ['Appearance', G.dark, () => {
        const card = (t, d) => { const b = h('button', { class: 'lxg-style' + (dark() === d ? ' on' : ''), type: 'button', 'aria-pressed': String(dark() === d) }, [h('i', { class: d ? 'dk' : 'lt' }), h('b', {}, t)]); b.onclick = () => { dark(d); show('look'); }; return b; };
        const c = accent();
        const sws = h('div', { class: 'lxg-sws', role: 'radiogroup', 'aria-label': 'Accent colour' }, ACCENTS.map(([n, v]) => { const b = h('button', { class: 'lxg-swb' + (v === c ? ' on' : ''), type: 'button', role: 'radio', 'aria-checked': String(v === c), title: n, 'aria-label': n, style: { background: v } }); b.onclick = () => { accent(v); show('look'); }; return b; }));
        const G = window.ErrorOSGlassFx;
        return [group('Style', [h('div', { class: 'lxg-styles' }, [card('Default', false), card('Dark', true)])]), group('Accent Colour', [sws]),
          G ? group('Glass Effects', [row('Glass effects', 'Solid, frosted blur or liquid glass that bends light at its edges', G.segment({ cls: 'lxg-gseg', short: true }))]) : ''];
      }],
      disp: ['Displays', G.screen, () => [group('', [row('Resolution', Math.round(innerWidth * (devicePixelRatio || 1)) + ' × ' + Math.round(innerHeight * (devicePixelRatio || 1))), row('Refresh Rate', '60 Hz'), row('Scale', Math.round((devicePixelRatio || 1) * 100) + ' %'),
        row('Night Light', 'Warmer colours in the evening', sw(() => !!store.get('lxg.night', false), v => { store.set('lxg.night', v); body.classList.toggle('lxg-night', v); }, 'Night Light'))])]],
      about: ['About', G.info, () => [h('div', { class: 'lxg-abhero', html: '<svg viewBox="0 0 64 64" aria-hidden="true"><rect x="6" y="8" width="52" height="38" rx="8" fill="var(--accent)"/><circle cx="32" cy="27" r="8" fill="#fff"/><rect x="24" y="50" width="16" height="4" rx="2" fill="#9a9996"/></svg>' }),
        group('', [row('Device Name', L.HOST || 'erroros'), row('OS Name', (L.VFS && L.VFS.osName && L.VFS.osName()) || 'ErrorOS Open'), row('Desktop', 'Activities 2026'), row('Memory', (navigator.deviceMemory || 8) + ' GB'), row('Processor', (navigator.hardwareConcurrency || 4) + ' cores'), row('Windowing System', 'Browser tab')])]],
    };
    function show(k) {
      $$('button', side).forEach(b => b.classList.toggle('on', b.dataset.k === k));
      page.replaceChildren(h('h2', {}, PAGES[k][0]), ...PAGES[k][2]());
    }
    Object.entries(PAGES).forEach(([k, [t, ic]]) => { const b = h('button', { class: 'lxg-scat', type: 'button', 'data-k': k }, [h('i', { html: ic }), h('span', {}, t)]); b.onclick = () => show(k); side.append(b); });
    el.append(side, page);
    show(PAGES[ctx && ctx.arg] ? ctx.arg : 'wifi');
  }

  /* ---------------------------------------------------------------- Software */
  APPS.lxgsoft = { eraOnly: true, name: 'Software', c: '#e66100', size: [760, 540], menus: [], render: softwareApp };
  ICON.lxgsoft = ICON.store;
  function softwareApp(el) {
    el.classList.add('lxg-soft');
    const S = window.ErrorOSStore;
    const q = h('input', { class: 'lxg-softq', type: 'search', placeholder: 'Search apps', 'aria-label': 'Search apps' });
    const list = h('div', { class: 'lxg-softlist' });
    const busy = new Set();
    const onStore = e => { if (e.detail) busy.delete(e.detail.id); draw(); };
    function draw() {
      if (!el.isConnected && el.dataset.drawn) { document.removeEventListener('erroros:store', onStore); return; }
      el.dataset.drawn = '1';
      const t = q.value.trim().toLowerCase();
      const cat = S ? S.catalog.filter(a => !t || a.name.toLowerCase().includes(t) || (a.genre || '').toLowerCase().includes(t)) : [];
      list.replaceChildren(...(cat.length ? cat.map(a => {
        const inst = S.isInstalled(a.id), wait = busy.has(a.id) && !inst;
        const b = h('button', { class: 'lxg-sbtn' + (inst ? '' : ' sugg'), type: 'button', disabled: wait || null }, inst ? 'Open' : wait ? 'Installing…' : 'Install');
        b.onclick = () => { if (inst) { D().open(a.id); return; } busy.add(a.id); S.startInstall(a.id); draw(); };
        const ic = ICON[a.id] ? h('span', { class: 'lxg-softic', html: ICON[a.id] }) : h('span', { class: 'lxg-softic lxg-softl', style: { background: a.c || 'var(--accent)' } }, a.name[0]);
        return h('div', { class: 'lxg-softrow' }, [ic, h('span', { class: 'lxg-softt' }, [h('b', {}, a.name), h('small', {}, a.tag || a.genre || '')]), b]);
      }) : [h('p', { class: 'lxg-none' }, S ? 'No apps found' : 'Software is not available')]));
    }
    document.addEventListener('erroros:store', onStore);
    q.oninput = draw;
    el.append(h('div', { class: 'lxg-softtop' }, [q]), h('h2', { class: 'lxg-softh' }, 'Apps and Games'), list);
    draw();
  }

  /* ---------------------------------------------------------------- dynamic workspaces: always one empty at the end */
  function growWs() {
    const vd = L.WS.vd(); if (!vd || vd.era !== ID) return;
    const last = vd.desks.length - 1;
    if (vd.desks.length < 8 && L.WS.wins(last).length) { vd.desks.push('Workspace ' + (vd.desks.length + 1)); drawDots(); }
  }

  /* ---------------------------------------------------------------- windows: one close button */
  function dress(d) {
    d.el.classList.add('lxg-win');
  }

  L.era(ID, {
    launcher: show => toggleOv(show === undefined ? undefined : !!show),
    super: () => toggleOv(),
    runner: () => openOv(),
    deskMenu: () => [{ label: 'Change Background…', icon: G.pic, act: () => { dark(!dark()); A.toast('Background style switched'); } }, { sep: true }, { label: 'Display Settings', icon: G.screen, act: () => D().open('lxgset', 'disp') }, { label: 'Settings', icon: G.gear, act: () => D().open('lxgset') }, { label: 'Open in Terminal', icon: G.terminal, act: () => L.openTerminal() }],
    window: dress,
    power: () => powerMenu($('#lxg-stat')),
    key: e => {
      if ((e.metaKey && e.key.toLowerCase() === 'a')) { if (!ov) openOv(true); return true; }
      return false;
    },
  });

  (window.DeskEraHooks = window.DeskEraHooks || {})[ID] = {
    boot() { const b = $('#boot'); if (b) $('.boot-logo', b).innerHTML = '<svg viewBox="0 0 64 64" aria-hidden="true"><rect x="6" y="8" width="52" height="38" rx="8" fill="#3584e4"/><circle cx="32" cy="27" r="8" fill="#fff"/><rect x="24" y="50" width="16" height="4" rx="2" fill="#9a9996"/></svg>'; },
    desk() {
      $$('.lx-own').forEach(x => x.remove());
      L.WS.init(ID, ['Workspace 1', 'Workspace 2']);
      buildTop(); buildQs(); buildCal(); dark(); accent(); tick();
    },
  };
  if (!window.__lxg) {
    window.__lxg = true;
    setInterval(tick, 5000);
    document.addEventListener('erroros:workspace', () => { if (on()) drawDots(); });
    document.addEventListener('deskera:window', () => { if (!on()) return; if (ov) closeOv(); setTimeout(growWs, 0); });
    new MutationObserver(() => { if (on()) return; if (ov) closeOv(); if (body.style.getPropertyValue('--accent')) body.style.removeProperty('--accent'); }).observe(body, { attributes: true, attributeFilter: ['class'] });
  }
})();
