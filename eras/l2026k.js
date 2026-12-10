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
    runner,
    deskMenu: () => [{ label: 'Run Command', icon: G.search, act: runner }, { label: 'Open Terminal Here', icon: G.terminal, act: () => L.openTerminal() }, { sep: true },
      { label: dark() ? 'Switch to Light Colours' : 'Switch to Dark Colours', icon: G.dark, act: () => dark(!dark()) },
      { label: 'Configure Desktop and Wallpaper…', icon: G.pic, act: () => D().open('settings') },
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
      dark();
      const tray = $('#tray');
      if (tray && !$('.lxk-mode', tray)) { const b = h('button', { class: 'lxk-mode lx-own', title: 'Light / dark colours', 'aria-label': 'Light or dark colours', html: G.dark }); b.onclick = () => dark(!dark()); tray.prepend(b); }
    },
  };
  if (!window.__lxk) {
    window.__lxk = true;
    new MutationObserver(() => { if (!on() && ov) closeOv(); }).observe(body, { attributes: true, attributeFilter: ['class'] });
  }
})();
