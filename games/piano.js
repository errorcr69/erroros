/* Piano for the ErrorOS Store: two octaves played with WebAudio tones made on the fly.
   Mouse, multi-touch (slide across keys for a glissando) or the computer keyboard:
   A S D F G H J K L ; ' play white keys, W E T Y U O P the black ones; Z / X shift the octave; hold Shift (or Sustain) to sustain. */
(window.ErrorOSStoreApps = window.ErrorOSStoreApps || {}).piano = (root, kit) => {
  'use strict';
  const { h } = kit;
  const NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
  const KEYMAP = { a: 0, w: 1, s: 2, e: 3, d: 4, f: 5, t: 6, g: 7, y: 8, h: 9, u: 10, j: 11, k: 12, o: 13, l: 14, p: 15, ';': 16, "'": 17 };
  if (!document.getElementById('pn-css')) document.head.append(h('style', { id: 'pn-css' }, `
.st-app.pn { background: linear-gradient(#2a1f5a, #120c2b); color: #ecebff; }
.pn .st-btn { background: rgba(255,255,255,.1); color: #ecebff; border-color: rgba(255,255,255,.16); min-height: 32px; padding: 0 12px; }
.pn .st-btn.on { background: #ff5d73; border-color: #ff5d73; color: #fff; }
.pn .st-seg { background: rgba(0,0,0,.3); } .pn .st-seg button.on { background: #9c8bff; color: #fff; }
.pn-oct { font-variant-numeric: tabular-nums; font-size: 13px; opacity: .85; }
.pn-wrap { flex: 1; min-height: 0; overflow-x: auto; overflow-y: hidden; padding: 6px 10px 12px; touch-action: none; scrollbar-width: thin; }
.pn-keys { position: relative; height: 100%; min-height: 150px; display: flex; min-width: 100%; touch-action: none; }
.pn-w { position: relative; flex: 1 0 44px; margin: 0 1px; border-radius: 0 0 8px 8px; background: linear-gradient(#fff 80%, #e9e6f7); box-shadow: inset 0 -6px 0 #d9d4f0, 0 2px 0 rgba(0,0,0,.3); display: flex; align-items: flex-end; justify-content: center; padding-bottom: 12px; color: #9890c8; font: 600 11px system-ui, sans-serif; transition: transform .06s; transform-origin: top; }
.pn-w.on { background: linear-gradient(#e6e0ff 80%, #c9bfff); box-shadow: inset 0 -2px 0 #b8acf2; transform: scaleY(.992); }
.pn-b { position: absolute; top: 0; height: 60%; width: calc(var(--kw) * .62); margin-left: calc(var(--kw) * -.31); border-radius: 0 0 6px 6px; background: linear-gradient(#3a2f6a, #1b1530 88%); box-shadow: inset 0 -5px 0 #0c0818, 0 3px 4px rgba(0,0,0,.45); z-index: 2; display: flex; align-items: flex-end; justify-content: center; padding-bottom: 8px; color: #8a80c0; font: 600 10px system-ui, sans-serif; }
.pn-b.on { background: linear-gradient(#5a46b8, #2c2160); box-shadow: inset 0 -2px 0 #0c0818; }
.pn-w b, .pn-b b { font-weight: 600; opacity: .9; }
.st-phone .pn-w b, .st-phone .pn-b b { display: none; }
`));
  root.classList.add('pn');
  let ac = null, master = null, sound = kit.load('sound', 'grand'), base = 48, sustain = false, rec = null, recording = false, playing = 0, octBase = 4;
  const live = new Map(), held = new Set();
  const octEl = h('span', { class: 'pn-oct' });
  const seg = h('div', { class: 'st-seg' }, ...[['grand', 'Grand'], ['soft', 'Soft'], ['bell', 'Bell']].map(([k, l]) => h('button', { type: 'button', 'data-k': k, onclick: () => { sound = k; kit.save('sound', k); sync(); } }, l)));
  const susBtn = kit.btn('Sustain', () => { sustain = !sustain; if (!sustain) releaseAll(true); sync(); });
  const recBtn = kit.btn('● Record', () => toggleRec());
  const playBtn = kit.btn('▶ Play', () => playBack());
  const keysEl = h('div', { class: 'pn-keys' }), wrap = h('div', { class: 'pn-wrap' }, keysEl);
  root.append(h('div', { class: 'st-bar-top' }, seg, susBtn, recBtn, playBtn, h('span', { class: 'st-grow' }), kit.btn('−', () => shift(-1)), octEl, kit.btn('+', () => shift(1))), wrap);
  function sync() { [...seg.children].forEach(b => b.classList.toggle('on', b.dataset.k === sound)); susBtn.classList.toggle('on', sustain); recBtn.classList.toggle('on', recording); recBtn.textContent = recording ? '■ Stop' : '● Record'; playBtn.disabled = !(rec && rec.length) || recording; playBtn.textContent = playing ? '■ Stop' : '▶ Play'; octEl.textContent = `C${octBase}–B${octBase + 1}`; }
  /* keys: 2 octaves + the top C */
  const keyEls = [];
  function build() {
    keysEl.replaceChildren(); keyEls.length = 0;
    const whites = []; let wi = 0;
    for (let i = 0; i <= 24; i++) { const n = (i % 12), black = NAMES[n].includes('#'); if (!black) { const el = h('div', { class: 'pn-w', 'data-i': i }, h('b', {}, Object.keys(KEYMAP).find(k => KEYMAP[k] === i) ? Object.keys(KEYMAP).find(k => KEYMAP[k] === i).toUpperCase() : NAMES[n] + (octBase + ((i / 12) | 0)))); keysEl.append(el); keyEls[i] = el; whites.push(i); wi++; } }
    for (let i = 0; i <= 24; i++) { const n = i % 12; if (!NAMES[n].includes('#')) continue; const left = whites.indexOf(i - 1) + 1; const k = Object.keys(KEYMAP).find(x => KEYMAP[x] === i); const el = h('div', { class: 'pn-b', 'data-i': i, style: { left: `calc(${left} / ${whites.length} * 100%)` } }, h('b', {}, k ? k.toUpperCase() : '')); keysEl.append(el); keyEls[i] = el; }
    keysEl.style.minWidth = kit.phone ? whites.length * 46 + 'px' : '100%';
    keysEl.style.setProperty('--kw', keysEl.clientWidth / whites.length + 'px'); keysEl._n = whites.length;
  }
  function ctx() {
    if (!ac) { const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null; ac = new AC(); master = ac.createGain(); master.gain.value = .5; const comp = ac.createDynamicsCompressor(); master.connect(comp); comp.connect(ac.destination); }
    if (ac.state === 'suspended') ac.resume();
    return ac;
  }
  const freq = i => 440 * Math.pow(2, (base + i - 69) / 12);
  function noteOn(i, fromRec) {
    if (i < 0 || i > 24) return;
    if (live.has(i)) noteOff(i, true);
    const c = ctx(); if (!c) return;
    const t = c.currentTime, f = freq(i), g = c.createGain(), lp = c.createBiquadFilter();
    lp.type = 'lowpass'; lp.frequency.value = sound === 'soft' ? 1600 : 5200; lp.connect(g); g.connect(master);
    const oscs = [];
    const add = (type, mul, gain, det = 0) => { const o = c.createOscillator(), og = c.createGain(); o.type = type; o.frequency.value = f * mul; o.detune.value = det; og.gain.value = gain; o.connect(og); og.connect(lp); o.start(t); oscs.push(o); };
    if (sound === 'grand') { add('triangle', 1, .6); add('sine', 2, .22, 3); add('sine', 3, .08); add('sawtooth', 1, .04, -4); }
    else if (sound === 'soft') { add('sine', 1, .7); add('triangle', 2, .1); }
    else { add('sine', 1, .5); add('sine', 2.76, .22); add('sine', 5.4, .1); add('sine', 8.93, .04); }
    const peak = sound === 'soft' ? .5 : .62, att = sound === 'soft' ? .04 : .005;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(peak, t + att);
    g.gain.setTargetAtTime(sound === 'bell' ? .0001 : peak * .35, t + att, sound === 'bell' ? .9 : sound === 'grand' ? .5 : .9);
    live.set(i, { g, oscs });
    const el = keyEls[i]; if (el) el.classList.add('on');
    if (recording && !fromRec) rec.push([performance.now() - rec.t0, i, 1]);
  }
  function noteOff(i, now, fromRec) {
    const v = live.get(i); if (!v) return;
    if (sustain && !now) return;
    live.delete(i);
    const el = keyEls[i]; if (el) el.classList.remove('on');
    const t = ac.currentTime, rel = sound === 'bell' ? .6 : sound === 'soft' ? .35 : .25;
    v.g.gain.cancelScheduledValues(t); v.g.gain.setValueAtTime(v.g.gain.value, t); v.g.gain.setTargetAtTime(0, t, rel / 3);
    v.oscs.forEach(o => o.stop(t + rel * 2));
    if (recording && !fromRec) rec.push([performance.now() - rec.t0, i, 0]);
  }
  function releaseAll(force) { [...live.keys()].forEach(i => noteOff(i, force)); held.clear(); }
  /* pointers: each finger plays its own key and can slide across keys */
  const ptr = new Map();
  const keyAt = (x, y) => { const el = document.elementFromPoint(x, y); const k = el && el.closest && el.closest('.pn-w, .pn-b'); return k && keysEl.contains(k) ? +k.dataset.i : -1; };
  keysEl.addEventListener('pointerdown', e => { e.preventDefault(); keysEl.setPointerCapture(e.pointerId); const i = keyAt(e.clientX, e.clientY); ptr.set(e.pointerId, i); if (i >= 0) noteOn(i); });
  keysEl.addEventListener('pointermove', e => { if (!ptr.has(e.pointerId)) return; const i = keyAt(e.clientX, e.clientY), o = ptr.get(e.pointerId); if (i !== o) { if (o >= 0 && ![...ptr.entries()].some(([p, v]) => p !== e.pointerId && v === o)) noteOff(o); ptr.set(e.pointerId, i); if (i >= 0) noteOn(i); } });
  const up = e => { if (!ptr.has(e.pointerId)) return; const o = ptr.get(e.pointerId); ptr.delete(e.pointerId); if (o >= 0 && ![...ptr.values()].includes(o)) noteOff(o); };
  keysEl.addEventListener('pointerup', up); keysEl.addEventListener('pointercancel', up);
  /* keyboard */
  kit.keys(e => {
    const k = e.key.toLowerCase();
    if (k === 'shift') { if (!sustain) { sustain = true; sync(); root._shiftSus = true; } return true; }
    if (k === 'z') { shift(-1); return true; } if (k === 'x') { shift(1); return true; }
    if (k in KEYMAP) { if (!e.repeat && !held.has(k)) { held.add(k); noteOn(KEYMAP[k]); } return true; }
  }, { mods: false });
  const ku = e => { const k = e.key.toLowerCase(); if (k === 'shift' && root._shiftSus) { root._shiftSus = false; sustain = false; releaseAll(true); sync(); } if (held.has(k)) { held.delete(k); noteOff(KEYMAP[k]); } };
  document.addEventListener('keyup', ku);
  function shift(d) { const n = Math.max(1, Math.min(6, octBase + d)); if (n === octBase) return; releaseAll(true); octBase = n; base = 12 * (n + 1); build(); sync(); }
  function toggleRec() { if (recording) { recording = false; sync(); kit.toast(rec.length ? `Recorded ${rec.filter(x => x[2]).length} notes` : 'Nothing recorded'); kit.save('rec', rec.length ? { ev: rec, oct: octBase } : null); return; } stopPlay(); rec = []; rec.t0 = performance.now(); recording = true; sync(); }
  let timers = [];
  function stopPlay() { timers.forEach(clearTimeout); timers = []; playing = 0; releaseAll(true); sync(); }
  function playBack() {
    if (playing) return stopPlay(); if (!rec || !rec.length) return;
    ctx(); playing = 1; sync();
    rec.forEach(([t, i, on]) => timers.push(setTimeout(() => on ? noteOn(i, true) : noteOff(i, true, true), t)));
    timers.push(setTimeout(stopPlay, rec[rec.length - 1][0] + 400));
  }
  kit.on('pause', () => { releaseAll(true); if (playing) stopPlay(); });
  kit.on('destroy', () => { document.removeEventListener('keyup', ku); stopPlay(); if (ac) ac.close().catch(() => {}); });
  const saved = kit.load('rec', null); if (saved && saved.ev) { rec = saved.ev; octBase = saved.oct || 4; }
  base = 12 * (octBase + 1);
  new ResizeObserver(() => keysEl.style.setProperty('--kw', keysEl.clientWidth / (keysEl._n || 15) + 'px')).observe(keysEl);
  build(); sync();
};
