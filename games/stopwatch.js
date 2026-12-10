/* Stopwatch & Timer for the ErrorOS Store.
   Both keep running while the app is closed (they are stored as start times, not as ticking counters);
   the timer chimes and shows a notice when it ends, wherever you are in ErrorOS.
   Stopwatch keys: Space start/stop, L lap, R reset. Timer keys: Space start/pause, R reset. */
(() => {
  'use strict';
  const S = window.__erroStopwatch = window.__erroStopwatch || { tm: null, end: null };
  function chime() {
    try {
      const AC = window.AudioContext || window.webkitAudioContext; const c = new AC(), t = c.currentTime;
      [0, .35, .7].forEach((d, k) => [880, 1318.5].forEach(f => { const o = c.createOscillator(), g = c.createGain(); o.frequency.value = f * (k === 2 ? 1.122 : 1); o.connect(g); g.connect(c.destination); g.gain.setValueAtTime(0, t + d); g.gain.linearRampToValueAtTime(.18, t + d + .01); g.gain.exponentialRampToValueAtTime(.0001, t + d + .6); o.start(t + d); o.stop(t + d + .65); }));
      setTimeout(() => c.close(), 1800);
    } catch (_) { /* no audio */ }
  }
  /* the timer end lives at module level so it fires even with the app closed */
  function arm(api) {
    clearTimeout(S.tm); S.tm = null;
    const T = api.store.get('store.data.stopwatch.timer', null);
    if (!T || !T.run) return;
    const left = T.end - Date.now();
    S.tm = setTimeout(() => {
      const t = api.store.get('store.data.stopwatch.timer', null); if (!t || !t.run) return;
      t.run = false; t.left = 0; t.done = true; api.store.set('store.data.stopwatch.timer', t);
      chime(); api.toast('Timer finished'); window.ErrorOSSfx && ErrorOSSfx.haptic && ErrorOSSfx.haptic('success');
      document.dispatchEvent(new CustomEvent('erroros:timer-done'));
    }, Math.max(0, left));
  }
  if (window.ErrorOS) arm(window.ErrorOS);

  (window.ErrorOSStoreApps = window.ErrorOSStoreApps || {}).stopwatch = (root, kit) => {
    const { h } = kit;
    if (!document.getElementById('sw-css')) document.head.append(h('style', { id: 'sw-css' }, `
.st-app.sw { background: #0d0d10; color: #fff; }
.sw .st-seg { background: #1f1f24; margin: 0 auto; } .sw .st-seg button { color: #aaa; } .sw .st-seg button.on { background: #3a3a42; color: #fff; box-shadow: none; }
.sw-page { flex: 1; min-height: 0; display: flex; flex-direction: column; align-items: center; padding: 8px 16px 12px; }
.sw-big { font: 200 clamp(44px, 15vw, 76px)/1.1 -apple-system, "SF Pro Display", "Segoe UI", Roboto, system-ui, sans-serif; font-variant-numeric: tabular-nums; letter-spacing: -.02em; margin: 18px 0 16px; white-space: nowrap; }
.sw-btns { display: flex; justify-content: space-between; width: 100%; max-width: 360px; }
.sw-btn { width: 78px; height: 78px; border-radius: 50%; border: 0; font: 500 16px system-ui, sans-serif; cursor: pointer; position: relative; background: #333338; color: #fff; }
.sw-btn::after { content: ""; position: absolute; inset: 3px; border-radius: 50%; border: 2px solid #0d0d10; }
.sw-btn.go { background: #103f1d; color: #36d46b; } .sw-btn.stop { background: #4a1a14; color: #ff5b4a; } .sw-btn.pause { background: #4a3210; color: #ff9f0a; }
.sw-btn:disabled { opacity: .45; cursor: default; } .sw-btn:active:not(:disabled) { transform: scale(.95); }
.sw-laps { width: 100%; max-width: 420px; margin-top: 18px; flex: 1; min-height: 0; overflow: auto; border-top: 1px solid #26262b; }
.sw-lap { display: flex; justify-content: space-between; padding: 11px 4px; border-bottom: 1px solid #26262b; font-variant-numeric: tabular-nums; }
.sw-lap.fast { color: #36d46b; } .sw-lap.slow { color: #ff5b4a; }
.sw-ring { position: relative; width: min(260px, 70vw, 42vh); aspect-ratio: 1; margin: 12px 0 18px; display: grid; place-items: center; }
.sw-ring svg { position: absolute; inset: 0; width: 100%; height: 100%; transform: rotate(-90deg); }
.sw-ring circle { fill: none; stroke-width: 7; } .sw-ring .bgc { stroke: #2a2a2f; } .sw-ring .fg { stroke: #ff9f0a; stroke-linecap: round; }
.sw-ring .sw-big { margin: 0; font-size: clamp(36px, 11vw, 54px); }
.sw-ring small { position: absolute; bottom: 26%; color: #999; font-size: 13px; }
.sw-set { display: flex; gap: 8px; align-items: center; margin: 22px 0 6px; font-size: 18px; }
.sw-set input { width: 72px; height: 56px; border-radius: 12px; border: 0; background: #1f1f24; color: #fff; text-align: center; font: 300 30px system-ui, sans-serif; -webkit-user-select: text; user-select: text; }
.sw-chips { display: flex; flex-wrap: wrap; justify-content: center; gap: 8px; margin: 10px 0 20px; }
.sw-chips button { border: 0; border-radius: 99px; padding: 7px 14px; background: #1f1f24; color: #ddd; cursor: pointer; font: 500 14px system-ui, sans-serif; }
.sw-chips button:hover { background: #2c2c33; }
`));
    root.classList.add('sw');
    const api = kit.api, pad = n => String(n).padStart(2, '0');
    const fmt = ms => { const cs = Math.floor(ms / 10), m = Math.floor(cs / 6000); return `${pad(m)}:${pad(Math.floor(cs / 100) % 60)}.${pad(cs % 100)}`; };
    const fmtT = ms => { const s = Math.ceil(ms / 1000), hh = Math.floor(s / 3600), m = Math.floor(s / 60) % 60; return (hh ? hh + ':' + pad(m) : pad(m)) + ':' + pad(s % 60); };
    let mode = kit.load('mode', 'sw');
    const seg = h('div', { class: 'st-seg' }, ...[['sw', 'Stopwatch'], ['tm', 'Timer']].map(([k, l]) => h('button', { type: 'button', 'data-k': k, onclick: () => { mode = k; kit.save('mode', k); show(); } }, l)));
    const page = h('div', { class: 'sw-page' });
    root.append(h('div', { class: 'st-bar-top' }, seg), page);
    /* ---------- stopwatch: { run, t0 (Date.now at start), acc (ms before), laps: [ms...] } ---------- */
    let W = kit.load('sw', { run: false, t0: 0, acc: 0, laps: [] });
    const swNow = () => W.acc + (W.run ? Date.now() - W.t0 : 0);
    const big = h('div', { class: 'sw-big', role: 'timer' }), laps = h('div', { class: 'sw-laps' });
    const lapBtn = h('button', { class: 'sw-btn', type: 'button', onclick: () => W.run ? lap() : reset() });
    const goBtn = h('button', { class: 'sw-btn', type: 'button', onclick: () => toggle() });
    function toggle() { if (W.run) { W.acc = swNow(); W.run = false; } else { W.t0 = Date.now(); W.run = true; } kit.save('sw', W); kit.sfx('tap', 'light'); paintSw(); }
    function lap() { const t = swNow(), prev = W.laps.reduce((a, b) => a + b, 0); W.laps.unshift(t - prev); kit.save('sw', W); paintSw(); kit.sfx('click'); }
    function reset() { W = { run: false, t0: 0, acc: 0, laps: [] }; kit.save('sw', W); paintSw(); }
    function paintSw() {
      lapBtn.textContent = W.run ? 'Lap' : 'Reset'; lapBtn.disabled = !W.run && !swNow();
      goBtn.textContent = W.run ? 'Stop' : 'Start'; goBtn.className = 'sw-btn ' + (W.run ? 'stop' : 'go');
      const cur = swNow() - W.laps.reduce((a, b) => a + b, 0), all = W.laps.slice();
      const mn = all.length > 1 ? Math.min(...all) : -1, mx = all.length > 1 ? Math.max(...all) : -1;
      laps.replaceChildren(...(W.run || W.laps.length ? [h('div', { class: 'sw-lap' }, h('span', {}, 'Lap ' + (all.length + 1)), h('span', { class: 'cur' }, fmt(cur)))] : []),
        ...all.map((t, i) => h('div', { class: 'sw-lap' + (t === mn ? ' fast' : t === mx ? ' slow' : '') }, h('span', {}, 'Lap ' + (all.length - i)), h('span', {}, fmt(t)))));
      tickSw(); if (typeof syncLoop === 'function') syncLoop();
    }
    function tickSw() { big.textContent = fmt(swNow()); const c = laps.querySelector('.cur'); if (c) c.textContent = fmt(swNow() - W.laps.reduce((a, b) => a + b, 0)); }
    /* ---------- timer: { run, end, left, total } ---------- */
    const getT = () => api.store.get('store.data.stopwatch.timer', null) || { run: false, end: 0, left: 0, total: 0 };
    const setT = t => { api.store.set('store.data.stopwatch.timer', t); arm(api); };
    const tBig = h('div', { class: 'sw-big' }), tSub = h('small');
    const fg = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    const ring = h('div', { class: 'sw-ring', html: '<svg viewBox="0 0 100 100"><circle class="bgc" cx="50" cy="50" r="45"/></svg>' }, tBig, tSub);
    fg.setAttribute('class', 'fg'); fg.setAttribute('cx', 50); fg.setAttribute('cy', 50); fg.setAttribute('r', 45); fg.setAttribute('pathLength', 100); fg.setAttribute('stroke-dasharray', '100 100'); ring.firstChild.append(fg);
    const mIn = h('input', { type: 'number', min: 0, max: 599, value: kit.load('tmM', 5), 'aria-label': 'Minutes', inputmode: 'numeric' });
    const sIn = h('input', { type: 'number', min: 0, max: 59, value: kit.load('tmS', 0), 'aria-label': 'Seconds', inputmode: 'numeric' });
    const setter = h('div', {}, h('div', { class: 'sw-set' }, mIn, 'min', sIn, 'sec'),
      h('div', { class: 'sw-chips' }, ...[[1, '1 min'], [3, '3 min'], [5, '5 min'], [10, '10 min'], [15, '15 min'], [25, '25 min']].map(([m, l]) => h('button', { type: 'button', onclick: () => { mIn.value = m; sIn.value = 0; startT(); } }, l))));
    const tCancel = h('button', { class: 'sw-btn', type: 'button', onclick: () => { setT({ run: false, end: 0, left: 0, total: 0 }); paintT(); } }, 'Cancel');
    const tGo = h('button', { class: 'sw-btn', type: 'button', onclick: () => { const t = getT(); if (!t.total) return startT(); if (t.run) { t.left = Math.max(0, t.end - Date.now()); t.run = false; } else { t.end = Date.now() + t.left; t.run = true; } setT(t); paintT(); kit.sfx('tap', 'light'); } });
    function startT() {
      const ms = (Math.max(0, +mIn.value || 0) * 60 + Math.max(0, Math.min(59, +sIn.value || 0))) * 1000; if (!ms) return kit.toast('Set a time first');
      kit.save('tmM', +mIn.value || 0); kit.save('tmS', +sIn.value || 0);
      setT({ run: true, end: Date.now() + ms, left: ms, total: ms }); paintT(); kit.sfx('tap', 'light');
    }
    function paintT() {
      const t = getT(), active = t.total > 0 && !t.done;
      setter.hidden = active; ring.hidden = !active;
      tCancel.disabled = !active;
      tGo.textContent = !active ? 'Start' : t.run ? 'Pause' : 'Resume'; tGo.className = 'sw-btn ' + (!active ? 'go' : t.run ? 'pause' : 'go');
      if (t.done) { t.done = false; t.total = 0; api.store.set('store.data.stopwatch.timer', t); }
      tickT(); if (typeof syncLoop === 'function') syncLoop();
    }
    function tickT() {
      const t = getT(); if (!t.total) return;
      const left = t.run ? Math.max(0, t.end - Date.now()) : t.left;
      tBig.textContent = fmtT(left); tSub.textContent = t.run ? '⏰ ' + new Date(t.end).toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' }) : 'Paused';
      fg.setAttribute('stroke-dasharray', `${(left / t.total * 100).toFixed(2)} 100`);
      if (t.run && left <= 0) setTimeout(paintT, 60);
    }
    const onDone = () => { if (mode === 'tm') paintT(); };
    document.addEventListener('erroros:timer-done', onDone); kit.on('destroy', () => document.removeEventListener('erroros:timer-done', onDone));
    function show() {
      [...seg.children].forEach(b => b.classList.toggle('on', b.dataset.k === mode));
      if (mode === 'sw') { page.replaceChildren(big, h('div', { class: 'sw-btns' }, lapBtn, goBtn), laps); paintSw(); }
      else { page.replaceChildren(ring, setter, h('div', { class: 'sw-btns' }, tCancel, tGo)); paintT(); }
    }
    /* repaint only while visible: frames for the stopwatch, four times a second for the timer */
    let acc = 0;
    const loop = kit.loop(dt => { if (mode === 'sw') { if (W.run) tickSw(); } else { acc += dt; if (acc > 200) { acc = 0; tickT(); } } });
    const syncLoop = () => { if (mode === 'sw' ? W.run : getT().run) loop.start(); else loop.stop(); };
    kit.keys(e => {
      const k = e.key.toLowerCase();
      if (k === ' ' || k === 'enter') { (mode === 'sw' ? goBtn : tGo).click(); return true; }
      if (k === 'l' && mode === 'sw' && W.run) { lap(); return true; }
      if (k === 'r') { if (mode === 'sw') { if (!W.run) reset(); } else tCancel.click(); return true; }
      if (k === 't') { mode = mode === 'sw' ? 'tm' : 'sw'; kit.save('mode', mode); show(); return true; }
    });
    show();
  };
})();
