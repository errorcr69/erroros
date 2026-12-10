/* ErrorOS: hardware keys and the volume panel for the "Robot" phone eras (p2009, p2011, p2014, p2023).
   Loaded once by those eras' hooks. Each era styles the panel in its own CSS (.dvol inside its .phonestage);
   this file only builds it and runs it, so every era gets real volume behaviour:
   - the volume keys on the device frame, the keyboard's + / - keys and the media volume keys
   - drag or click the slider; the level is the site's real sound level (store "vol"), so sounds get louder or quieter
   - it slides away three seconds after the last touch */
(function () {
  if (window.ErrorOSDroidKeys) return;
  const SP = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3.5 9.2h3.6L12 4.8v14.4l-4.9-4.4H3.5z" fill="currentColor"/>';
  const ICON = {
    on: SP + '<path d="M15.2 8.6a4.6 4.6 0 0 1 0 6.8M17.8 6a8.2 8.2 0 0 1 0 12" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/></svg>',
    low: SP + '<path d="M15.2 8.6a4.6 4.6 0 0 1 0 6.8" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/></svg>',
    off: SP + '<path d="M15.5 9.5l5 5M20.5 9.5l-5 5" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/></svg>',
    ring: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.2a1.4 1.4 0 0 1 1.4 1.4v.6a6 6 0 0 1 4.6 5.8v4.5l1.8 2v.9H4.2v-.9l1.8-2V11a6 6 0 0 1 4.6-5.8v-.6A1.4 1.4 0 0 1 12 3.2zM9.8 19.6h4.4a2.2 2.2 0 0 1-4.4 0z" fill="currentColor"/></svg>',
    vib: '<svg viewBox="0 0 24 24" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="8" y="4" width="8" height="16" rx="1.6"/><path d="M4.5 8.5v7M2 10.5v3M19.5 8.5v7M22 10.5v3"/></g></svg>',
    mute: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.2a1.4 1.4 0 0 1 1.4 1.4v.6a6 6 0 0 1 4.6 5.8v4.5l1.8 2v.9H4.2v-.9l1.8-2V11a6 6 0 0 1 4.6-5.8v-.6A1.4 1.4 0 0 1 12 3.2zM9.8 19.6h4.4a2.2 2.2 0 0 1-4.4 0z" fill="currentColor"/><path d="M3.5 3.5l17 17" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" class="cut"/><path d="M3.5 3.5l17 17" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/></svg>',
    dots: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="5.5" cy="12" r="1.8" fill="currentColor"/><circle cx="12" cy="12" r="1.8" fill="currentColor"/><circle cx="18.5" cy="12" r="1.8" fill="currentColor"/></svg>',
  };
  const ERAS = { p2009: { dir: 'h', title: 'Ringer volume' }, p2011: { dir: 'h' }, p2014: { dir: 'h' }, p2023: { dir: 'v', mode: true, more: true }, s2026: { dir: 'v', mode: true, more: true }, g2026: { dir: 'v', mode: true, more: true } };
  ERAS.v2026 = { dir: 'v', mode: true, more: true }; ERAS.x2026 = { dir: 'v', mode: true, more: true }; ERAS.o2026 = { dir: 'v', mode: true, more: true };
  const STEPS = 15;
  let api = null, panel = null, hideT = 0, mode = 'ring';
  const stage = () => { const s = document.getElementById('phonestage'); return s && !s.hidden && s.classList.contains('droid') && Object.keys(ERAS).find(id => s.classList.contains(id)) ? s : null; };
  const eraOf = s => Object.keys(ERAS).find(id => s.classList.contains(id));
  const level = () => { const v = api ? api.store.get('vol', 60) : 60; return document.body.classList.contains('muted') ? 0 : v; };
  const fx = (n, h) => { if (!window.ErrorOSSfx) return; if (n) ErrorOSSfx.play(n); if (h) ErrorOSSfx.haptic(h); };

  function set(v, quiet) {
    v = Math.max(0, Math.min(100, Math.round(v)));
    api.store.set('vol', v);
    document.body.classList.toggle('muted', v === 0);
    if (v > 0 && mode === 'mute') mode = 'ring';
    paint();
    if (!quiet) fx(v ? 'volume' : null, 'select');
  }
  function paint() {
    if (!panel) return;
    const v = level(), tr = panel.querySelector('.dv-track');
    panel.style.setProperty('--v', (v / 100).toFixed(3));
    tr.setAttribute('aria-valuenow', v);
    panel.querySelector('.dv-ic').innerHTML = v === 0 ? ICON.off : v < 45 ? ICON.low : ICON.on;
    panel.classList.toggle('zero', v === 0);
    const m = panel.querySelector('.dv-mode'); if (m) { m.innerHTML = ICON[mode === 'ring' ? 'ring' : mode === 'vib' ? 'vib' : 'mute']; m.setAttribute('aria-label', 'Ringer: ' + (mode === 'ring' ? 'ring' : mode === 'vib' ? 'vibrate' : 'silent')); }
  }
  function hide() {
    clearTimeout(hideT);
    if (!panel) return;
    const p = panel; panel = null;
    p.classList.remove('in'); p.classList.add('out');
    setTimeout(() => p.remove(), 320);
  }
  const keep = () => { clearTimeout(hideT); hideT = setTimeout(hide, 3000); };
  function show() {
    const s = stage(); if (!s) return null;
    const screen = s.querySelector('.screen'); if (!screen) return null;
    if (panel && panel.isConnected && screen.contains(panel)) { keep(); return panel; }
    const cfg = ERAS[eraOf(s)], h = api.h;
    const track = h('div', { class: 'dv-track', role: 'slider', tabindex: '0', 'aria-label': 'Media volume', 'aria-valuemin': '0', 'aria-valuemax': '100', 'aria-orientation': cfg.dir === 'v' ? 'vertical' : 'horizontal' },
      h('i', { class: 'dv-fill' }), h('i', { class: 'dv-thumb' }));
    panel = h('div', { class: 'dvol dvol-' + cfg.dir, role: 'group', 'aria-label': 'Volume' },
      cfg.title ? h('span', { class: 'dv-title' }, cfg.title) : null,
      cfg.mode ? h('button', { type: 'button', class: 'dv-mode', onclick: () => { mode = mode === 'ring' ? 'vib' : mode === 'vib' ? 'mute' : 'ring'; if (mode === 'vib') fx(null, [0, 60, 40, 60]); else fx('tap', 'select'); paint(); keep(); } }) : null,
      h('div', { class: 'dv-row' }, h('span', { class: 'dv-ic', 'aria-hidden': 'true' }), track),
      cfg.more ? h('button', { type: 'button', class: 'dv-more', 'aria-label': 'Sound settings', html: ICON.dots, onclick: () => { hide(); api.Phone.open('settings'); } }) : null);
    const fromPt = e => { const r = track.getBoundingClientRect(); return cfg.dir === 'v' ? (r.bottom - e.clientY) / r.height * 100 : (e.clientX - r.left) / r.width * 100; };
    track.addEventListener('pointerdown', e => {
      e.stopPropagation(); e.preventDefault();
      try { track.setPointerCapture(e.pointerId); } catch (_) { /* pointer gone */ }
      panel && panel.classList.add('drag');
      set(fromPt(e)); clearTimeout(hideT);
      const mv = ev => set(fromPt(ev), true);
      const up = () => { track.removeEventListener('pointermove', mv); track.removeEventListener('pointerup', up); track.removeEventListener('pointercancel', up); if (panel) panel.classList.remove('drag'); fx('volume', 'select'); keep(); };
      track.addEventListener('pointermove', mv); track.addEventListener('pointerup', up); track.addEventListener('pointercancel', up);
    });
    track.addEventListener('keydown', e => {
      const k = { ArrowUp: 1, ArrowRight: 1, ArrowDown: -1, ArrowLeft: -1 }[e.key];
      if (k) { e.preventDefault(); e.stopPropagation(); step(k); }
      if (e.key === 'Escape') { e.stopPropagation(); hide(); }
    });
    panel.addEventListener('pointerdown', e => e.stopPropagation());
    screen.append(panel);
    paint();
    requestAnimationFrame(() => panel && panel.classList.add('in'));
    keep();
    return panel;
  }
  function step(d) {
    if (!show()) return;
    const cur = Math.round(level() / 100 * STEPS);
    set((Math.max(0, Math.min(STEPS, cur + d))) / STEPS * 100);
    keep();
  }

  /* frame keys: each era marks its keys; a single rocker (p2023) is up in its top half and down in its bottom half */
  /* power key (eras that have no screen-off of their own): the screen goes black; power or a tap wakes it on the lock screen */
  function sleep(s) {
    const screen = s.querySelector('.screen'); if (!screen) return;
    const off = screen.querySelector('.dk-off');
    if (off) { off.classList.add('out'); setTimeout(() => off.remove(), 260); fx('tap', 'light'); return; }
    hide(); api.Phone.relock();
    const o = api.h('div', { class: 'dk-off', role: 'button', tabindex: '0', 'aria-label': 'Screen off. Tap to wake' });
    o.addEventListener('pointerdown', e => e.stopPropagation(), true);
    o.addEventListener('click', () => sleep(s));
    o.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); sleep(s); } });
    screen.append(o); fx('lock', 'medium');
    requestAnimationFrame(() => o.focus({ preventScroll: true }));
  }
  function wireFrame(s) {
    s.querySelectorAll('.device .side-btns i').forEach(k => {
      if (k._dk) return;
      if (k.classList.contains('sb-power')) { if (!k.onclick) { k._dk = true; k.title = 'Power'; k.addEventListener('click', () => { if (stage() === s) sleep(s); }); } return; }
      const up = k.classList.contains('sb-vol-up'), down = k.classList.contains('sb-vol-down');
      if (!up && !down) return;
      k._dk = true;
      k.title = 'Volume';
      k.addEventListener('pointerdown', e => {
        if (!stage()) return;
        e.preventDefault(); e.stopPropagation();
        const r = k.getBoundingClientRect(), rocker = up && getComputedStyle(s.querySelector('.sb-vol-down')).display === 'none';
        const d = down ? -1 : rocker && e.clientY > r.top + r.height / 2 ? -1 : 1;
        k.classList.add('press'); k.dataset.dir = d > 0 ? 'up' : 'down';
        step(d);
        let rep = setTimeout(function again() { step(d); rep = setTimeout(again, 110); }, 420);
        const end = () => { clearTimeout(rep); k.classList.remove('press'); removeEventListener('pointerup', end, true); removeEventListener('pointercancel', end, true); };
        addEventListener('pointerup', end, true); addEventListener('pointercancel', end, true);
      });
    });
  }

  function install(a) {
    api = a;
    const s = stage(); if (!s) return;
    panel = null;
    wireFrame(s);
  }
  addEventListener('keydown', e => {
    if (!api || !stage() || e.ctrlKey || e.metaKey || e.altKey) return;
    const t = e.target;
    if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
    const d = e.key === 'AudioVolumeUp' || e.key === '+' || e.key === '=' ? 1 : e.key === 'AudioVolumeDown' || e.key === '-' || e.key === '_' ? -1 : e.key === 'AudioVolumeMute' ? 0 : null;
    if (d == null) return;
    e.preventDefault();
    if (d === 0) { show(); set(level() ? 0 : 60); keep(); } else step(d);
  });
  window.ErrorOSDroidKeys = { install, step, hide, show, sleep: () => { const s = stage(); if (s) sleep(s); } };
})();
