/* Beat Pad for the ErrorOS Store: an 8-track, 16-step drum machine and pad sampler.
   Every sound is synthesised live with Web Audio (no samples). A look-ahead scheduler on the audio clock keeps the
   groove steady; Export renders the loop offline (OfflineAudioContext) into a seamless WAV file.
   Steps: tap a cell to switch it, drag along a row to paint, hold or right-click for an accent (bass row: pick a note).
   Pads: finger-drum live; Rec writes your hits into the playing pattern.
   Keys: Space play/stop, 1-4 Q-R A-F Z-V pads, Up/Down tempo, Left/Right pattern, P pads/steps, 0 record, H help. */
(window.ErrorOSStoreApps = window.ErrorOSStoreApps || {}).beatpad = (root, kit) => {
  'use strict';
  const { h } = kit;
  const NT = 8, NS = 16, BASS = 7;
  const TR = [
    { n: 'Kick', s: 'KICK', c: '#ff5d73' }, { n: 'Snare', s: 'SNR', c: '#ffa94d' }, { n: 'Clap', s: 'CLAP', c: '#ffe066' },
    { n: 'Closed hat', s: 'CH', c: '#69db7c' }, { n: 'Open hat', s: 'OH', c: '#38d9c9' }, { n: 'Tom', s: 'TOM', c: '#4dabf7' },
    { n: 'Rim', s: 'RIM', c: '#9775fa' }, { n: 'Bass', s: 'BASS', c: '#f783ac' },
  ];
  const SCALE = [0, 3, 5, 7, 10, 12, 15, 19], NOTE = ['C', 'D#', 'F', 'G', 'A#', 'C²', 'D#²', 'G²'];
  const KITS = [{ n: 'Warm', p: 1, d: 1, tone: 1, lp: 18000 }, { n: 'Tight', p: 1.1, d: .62, tone: 1.35, lp: 18000 }, { n: 'Dusty', p: .92, d: 1.12, tone: .62, lp: 3400 }];
  /* rows: kick snare clap closed-hat open-hat tom rim bass. '.' off, x on, X accent, bass digits 1-8 = note */
  const GROOVES = [
    { n: 'Floor Four', bpm: 124, swing: 8, kit: 0, p: ['X...X...X...X...', '................', '....X.......X...', 'x...x...x...x..x', '..X...X...X...X.', '................', '.......x.....x..', '..1...1..1..5.4.'] },
    { n: 'Dusty Boom', bpm: 90, swing: 30, kit: 2, p: ['X......X..X.....', '....X.......X...', '............x...', 'x.x.x.x.x.x.x..x', '..............X.', '................', '.......x.......x', '1......1..3..2..'] },
    { n: 'Breaker', bpm: 132, swing: 14, kit: 0, p: ['X.X.......X.x...', '....X..x.x..X..x', '................', 'x.xxx.x.x.xxx...', '..............X.', '.............xx.', '...x............', '1.1.......4.3...'] },
    { n: 'Robo Funk', bpm: 112, swing: 0, kit: 1, p: ['X..X..X...X.....', '....X.......X...', '....X.......X..x', 'XxxxXxxxXxxxXxxx', '................', '..........x..x.x', '.x.....x...x....', '1.1.6.1.1.1.5.4.'] },
  ];
  const PADS = [[0], [1], [2], [6], [3], [4], [5], [BASS, -1], [BASS, 0], [BASS, 1], [BASS, 2], [BASS, 3], [BASS, 4], [BASS, 5], [BASS, 6], [BASS, 7]];
  const PAD_OF = [0, 1, 2, 4, 5, 6, 3, 7], PKEYS = '1234qwerasdfzxcv', LET = 'ABCD';
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const blank = () => Array.from({ length: NT }, () => new Array(NS).fill(0));
  const parse = rows => rows.map((r, t) => [...r].map(ch => ch === '.' ? 0 : t === BASS ? clamp(+ch || 1, 1, 8) : ch === 'X' ? 2 : 1));
  const clone = P => P.map(r => r.slice());

  if (!document.getElementById('bp-css')) document.head.append(h('style', { id: 'bp-css' }, `
.st-app.bp { background: radial-gradient(120% 100% at 50% 0%, #251a3c, #0d0a14 72%); color: #ece8ff; }
.bp .st-bar-top { min-height: 0; padding: 7px 10px 0; gap: 8px; }
.bp .st-btn { background: rgba(255,255,255,.08); color: #ece8ff; border-color: rgba(255,255,255,.13); min-height: 34px; padding: 0 12px; }
.bp .st-btn:disabled { opacity: .5; }
.bp .st-btn-pri { background: linear-gradient(#9b5cff, #6d28d9); border-color: transparent; color: #fff; }
.bp .st-btn.on { background: #7c3aed; border-color: #7c3aed; color: #fff; }
.bp .st-seg { background: rgba(0,0,0,.38); } .bp .st-seg button { color: #cfc6ff; min-height: 30px; } .bp .st-seg button.on { background: #7c3aed; color: #fff; box-shadow: none; }
.bp-play { width: 44px; height: 44px; flex: none; border-radius: 50%; border: 0; display: grid; place-items: center; cursor: pointer; color: #fff; background: linear-gradient(#9b5cff, #6d28d9); box-shadow: 0 4px 14px rgba(124,58,237,.5); }
.bp-play svg { width: 20px; height: 20px; fill: currentColor; }
.bp-play.on { background: linear-gradient(#ff7a8a, #e5383b); box-shadow: 0 4px 14px rgba(229,56,59,.45); }
.bp-play:active, .bp-pad.dn { transform: scale(.94); }
.bp-tempo { display: inline-flex; align-items: center; background: rgba(0,0,0,.38); border-radius: 10px; padding: 2px; flex: none; }
.bp-tempo > button { width: 30px; height: 34px; border: 0; background: none; color: #cfc6ff; font: 700 19px/1 system-ui, sans-serif; cursor: pointer; border-radius: 8px; }
.bp-tempo > button:hover { background: rgba(255,255,255,.07); }
.bp-bpm { min-width: 50px; text-align: center; cursor: ns-resize; touch-action: none; display: grid; line-height: 1.05; }
.bp-bpm b { font-size: 18px; font-variant-numeric: tabular-nums; } .bp-bpm small { font-size: 9px; opacity: .6; letter-spacing: .08em; font-weight: 700; }
.bp-fd { position: relative; height: 22px; border-radius: 7px; background: rgba(0,0,0,.42); overflow: hidden; cursor: ew-resize; touch-action: none; outline: none; flex: none; }
.bp-fd > i { position: absolute; inset: 0; background: var(--c, #7c3aed); transform-origin: left center; opacity: .85; }
.bp-fd > span { position: relative; display: block; text-align: center; font: 700 11px/22px system-ui, sans-serif; color: #fff; text-shadow: 0 1px 2px rgba(0,0,0,.7); white-space: nowrap; pointer-events: none; }
.bp-fd:focus-visible { box-shadow: 0 0 0 2px #b197fc; }
.bp-swing { width: 104px; height: 34px; } .bp-swing > span { line-height: 34px; }
.bp-scope { flex: 1 1 90px; min-width: 70px; height: 40px; border-radius: 10px; background: rgba(0,0,0,.38); overflow: hidden; }
.bp-scope canvas { display: block; width: 100%; height: 100%; }
.bp .bp-ib { width: 38px; padding: 0; font-size: 18px; letter-spacing: 1px; }
.bp-slots button { min-width: 34px; position: relative; }
.bp-slots button.empty { opacity: .5; }
.bp-slots button.q { box-shadow: inset 0 0 0 2px #b197fc; }
.bp-slots button.pl::after { content: ""; position: absolute; left: 50%; bottom: 2px; width: 5px; height: 5px; margin-left: -2.5px; border-radius: 50%; background: #69db7c; }
.bp .bp-rec.on { background: #e5383b; border-color: #e5383b; }
.bp-grid, .bp-pads { -webkit-touch-callout: none; }
.bp-main { flex: 1; min-height: 0; display: flex; flex-direction: column; position: relative; }
.bp-grid { flex: 1; min-height: 0; display: grid; gap: 4px; padding: 8px 10px 4px; touch-action: none; }
.bp.land .bp-grid { grid-template-columns: minmax(176px, 200px) repeat(16, minmax(0, 1fr)); grid-template-rows: 10px repeat(8, minmax(0, 1fr)); }
.bp.port .bp-grid { grid-template-columns: 20px repeat(8, minmax(0, 1fr)); grid-template-rows: auto repeat(16, minmax(0, 1fr)); gap: 3px; padding: 6px 8px 4px; }
.bp-c { position: relative; border-radius: 6px; background: #231d31; cursor: pointer; display: grid; place-items: center; font: 800 10px/1 system-ui, sans-serif; color: rgba(20,10,30,.75); min-width: 0; min-height: 0; overflow: hidden; }
.bp-c.alt { background: #2c2541; }
.bp.land .bp-c.q, .bp.land .bp-led.q { margin-left: 4px; } .bp.port .bp-c.q, .bp.port .bp-led.q { margin-top: 4px; }
.bp-c.on { background: var(--c); box-shadow: inset 0 -3px 0 rgba(0,0,0,.22); }
.bp-c.acc::before { content: ""; position: absolute; inset: 3px; border: 2px solid rgba(255,255,255,.92); border-radius: 4px; }
.bp-c::after { content: ""; position: absolute; inset: 0; background: #fff; opacity: 0; transition: opacity .28s ease-out; pointer-events: none; }
.bp-c.now::after { opacity: .07; transition: none; }
.bp-c.on.now::after { opacity: .5; }
.bp.calm .bp-c.on.now::after { opacity: .25; } .bp.calm .bp-c::after { transition: none; }
.bp-led { border-radius: 3px; background: #2a2338; display: grid; place-items: center; font: 700 9px/1 system-ui, sans-serif; color: #8c82b0; min-width: 0; min-height: 0; }
.bp-led.b { background: #3a3150; }
.bp-led.now { background: #ff5d73; color: #fff; }
.bp.land .bp-led span { display: none; }
.bp-th { display: flex; align-items: center; gap: 4px; min-width: 0; min-height: 0; }
.bp-nm { flex: 1; min-width: 0; height: 100%; max-height: 40px; border: 0; border-radius: 8px; background: rgba(255,255,255,.06); color: #ece8ff; font: 700 11.5px system-ui, sans-serif; text-align: left; padding: 0 8px; display: flex; align-items: center; gap: 6px; cursor: pointer; overflow: hidden; white-space: nowrap; }
.bp-nm::before { content: ""; width: 8px; height: 8px; border-radius: 50%; background: var(--c); flex: none; }
.bp-nm .sh { display: none; }
.bp-msr { display: flex; gap: 3px; }
.bp-ms { width: 24px; height: 24px; flex: none; border: 0; border-radius: 6px; background: rgba(255,255,255,.07); color: #a99fd0; font: 800 11px system-ui, sans-serif; cursor: pointer; padding: 0; }
.bp-ms.m.on { background: #e5383b; color: #fff; } .bp-ms.s.on { background: #ffd43b; color: #222; }
.bp-th .bp-fd { width: 44px; height: 18px; }
.bp-th.off .bp-nm, .bp-th.off .bp-fd { opacity: .4; }
.bp.port .bp-th { flex-direction: column; align-items: stretch; gap: 3px; }
.bp.port .bp-nm { justify-content: center; padding: 0 1px; height: 26px; flex: none; font-size: 10px; border-bottom: 3px solid var(--c); border-radius: 7px; }
.bp.port .bp-nm::before, .bp.port .bp-nm .l { display: none; } .bp.port .bp-nm .sh { display: inline; }
.bp.port .bp-ms { flex: 1; width: auto; height: 26px; }
.bp.port .bp-th .bp-fd { width: auto; height: 16px; }
.bp-padwrap { flex: 1; min-height: 0; display: grid; place-items: center; padding: 8px 10px 4px; }
.bp-pads { width: 100%; height: 100%; max-width: 760px; display: grid; grid-template-columns: repeat(4, 1fr); grid-template-rows: repeat(4, 1fr); gap: 10px; touch-action: none; }
.bp-pad { position: relative; border-radius: 14px; background: linear-gradient(160deg, #2e2643, #1a1526); box-shadow: inset 0 -4px 0 var(--c), 0 4px 10px rgba(0,0,0,.35); display: grid; align-content: end; padding: 8px 10px; cursor: pointer; overflow: hidden; min-height: 0; transition: transform .06s; }
.bp-pad > i { position: absolute; inset: 0; background: radial-gradient(circle at 50% 60%, var(--c), transparent 75%); opacity: 0; pointer-events: none; }
.bp-pad > b { position: relative; font-size: 13px; font-weight: 800; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.bp-pad > small { position: absolute; top: 7px; right: 9px; font: 700 11px system-ui, sans-serif; opacity: .5; }
.bp-pad.bs { background: linear-gradient(160deg, #3a2240, #1d1424); }
.st-phone .bp-pad > small { display: none; }
.bp-hint { flex: none; font-size: 11.5px; opacity: .55; text-align: center; padding: 2px 8px 7px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.bp-menu { position: absolute; right: 10px; top: 56px; z-index: 15; width: 310px; max-width: calc(100% - 20px); max-height: calc(100% - 66px); overflow: auto; background: #1d1729; border: 1px solid rgba(255,255,255,.1); border-radius: 14px; padding: 12px; box-shadow: 0 18px 40px rgba(0,0,0,.55); display: grid; gap: 8px; }
.bp-menu[hidden], .bp-pop[hidden] { display: none; }
.bp-menu h4 { margin: 2px 0 0; font-size: 10px; letter-spacing: .1em; opacity: .6; }
.bp-menu .row { display: flex; flex-wrap: wrap; gap: 6px; }
.bp-menu .row .st-btn { flex: 1 1 auto; padding: 0 10px; }
.bp-menu .st-seg { flex: none; }
.bp-pop { position: absolute; z-index: 16; background: #1d1729; border: 1px solid rgba(255,255,255,.12); border-radius: 12px; padding: 8px; display: grid; grid-template-columns: repeat(3, 46px); gap: 6px; box-shadow: 0 14px 30px rgba(0,0,0,.55); }
.bp-pop button { height: 36px; border: 0; border-radius: 8px; background: rgba(255,255,255,.08); color: #ece8ff; font: 700 13px system-ui, sans-serif; cursor: pointer; }
.bp-pop button.on { background: #f783ac; color: #2a0f1c; } .bp-pop button.off { color: #ff8a98; }
.bp .st-ov-card { background: #1d1729; color: #ece8ff; max-width: 360px; }
.bp .st-ov-card p { color: #b9b0dd; }
.bp-help { display: grid; gap: 5px; text-align: left; font-size: 12.5px; color: #cfc6ff; margin: 0 0 8px; }
.bp-help div b, .bp .st-ov-card .bp-help b { font-size: 12.5px; font-weight: 800; color: #fff; }
.bp .st-ov-card .bp-sub2 { font-size: 12px; opacity: .65; margin: 0; }
.bp.port .bp-scope { order: 9; flex: 1 1 100%; height: 30px; }
.bp.port .bp-swing { width: 92px; }
.bp.port .st-bar-top { gap: 6px; padding: 6px 8px 0; }
.bp.port .bp-sub .st-btn { padding: 0 9px; }
.bp.port .bp-sub .st-seg button { padding: 5px 8px; }
.bp.port .bp-slots button { min-width: 28px; padding: 5px 7px; }
.bp.port .bp-hint { white-space: normal; }
`));
  root.classList.add('bp');
  if (kit.reduced()) root.classList.add('calm');

  /* ------------------------------------------------------------ song state */
  const def = () => ({ v: 1, bpm: 118, swing: 10, kit: 0, pat: 0, chain: false, bass: 0, view: 'steps', exp: 2,
    vol: [.9, .78, .72, .62, .58, .72, .62, .82], mute: new Array(NT).fill(0), solo: new Array(NT).fill(0), pats: GROOVES.map(g => parse(g.p)) });
  function sane(o) {
    const d = def();
    if (!o || typeof o !== 'object' || !Array.isArray(o.pats) || o.pats.length !== 4) return d;
    const num = (v, a, b, f) => (typeof v === 'number' && isFinite(v)) ? clamp(v, a, b) : f;
    const S = { v: 1, bpm: Math.round(num(o.bpm, 60, 180, d.bpm)), swing: Math.round(num(o.swing, 0, 60, d.swing)), kit: num(o.kit, 0, 2, 0) | 0,
      pat: num(o.pat, 0, 3, 0) | 0, chain: !!o.chain, bass: num(o.bass, 0, 7, 0) | 0, view: o.view === 'pads' ? 'pads' : 'steps', exp: [1, 2, 4].includes(o.exp) ? o.exp : 2 };
    S.vol = d.vol.map((x, t) => num(Array.isArray(o.vol) ? o.vol[t] : null, 0, 1, x));
    S.mute = d.mute.map((x, t) => Array.isArray(o.mute) && o.mute[t] ? 1 : 0);
    S.solo = d.solo.map((x, t) => Array.isArray(o.solo) && o.solo[t] ? 1 : 0);
    S.pats = o.pats.map(P => Array.from({ length: NT }, (_, t) => Array.from({ length: NS }, (_, s) => {
      const v = Array.isArray(P) && Array.isArray(P[t]) ? P[t][s] : 0; return Math.round(num(v, 0, t === BASS ? 8 : 2, 0));
    })));
    return S;
  }
  const S = sane(kit.load('song', null));
  const empty = p => S.pats[p].every(r => r.every(v => !v));
  let saveT = 0, dead = false, clip = null, undo = null;
  const shot = document.createElement('canvas'); shot.width = 440; shot.height = 260; kit.shotFrom(shot);
  function dirty() { clearTimeout(saveT); saveT = setTimeout(flush, 450); }
  function flush() { clearTimeout(saveT); saveT = 0; kit.save('song', S); drawShot(); }

  /* ------------------------------------------------------------ audio engine */
  let ac = null, G = null, an = null, tdBuf = null, frBuf = null;
  const silent = t => !!S.mute[t] || (S.solo.some(Boolean) && !S.solo[t]);
  function graph(c, dest) {
    const master = c.createGain(); master.gain.value = .8;
    const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.Q.value = .4; lp.frequency.value = KITS[S.kit].lp;
    const comp = c.createDynamicsCompressor(); comp.threshold.value = -12; comp.knee.value = 8; comp.ratio.value = 4; comp.attack.value = .004; comp.release.value = .18;
    master.connect(lp); lp.connect(comp); comp.connect(dest);
    const mk = () => TR.map(() => { const g = c.createGain(); g.connect(master); return g; });
    const nb = c.createBuffer(1, c.sampleRate, c.sampleRate), d = nb.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const X = { c, master, lp, seq: mk(), pad: mk(), noise: nb, oh: null, ohT: 0 };
    mix(X, true); return X;
  }
  function mix(X, instant) {
    const now = X.c.currentTime;
    const set = (p, v) => { if (instant) p.value = v; else p.setTargetAtTime(v, now, .015); };
    for (let t = 0; t < NT; t++) { const v = S.vol[t] * S.vol[t] * 1.25; set(X.seq[t].gain, silent(t) ? 0 : v); set(X.pad[t].gain, v); }
    set(X.lp.frequency, KITS[S.kit].lp);
  }
  function ensure() {
    if (dead) return null;
    if (!ac) {
      const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null;
      try { ac = new AC({ latencyHint: 'interactive' }); } catch (_) { return null; }
      an = ac.createAnalyser(); an.fftSize = 512; an.smoothingTimeConstant = .72; an.connect(ac.destination);
      tdBuf = new Uint8Array(512); frBuf = new Uint8Array(256);
      G = graph(ac, an);
    }
    if (ac.state !== 'running') ac.resume().catch(() => {});
    return ac;
  }
  const noiseSrc = (X, t, dur) => { const s = X.c.createBufferSource(); s.buffer = X.noise; s.start(t, Math.random() * .5); s.stop(t + dur); return s; };
  const osc = (c, type, f, t, dur) => { const o = c.createOscillator(); o.type = type; o.frequency.setValueAtTime(f, t); o.start(t); o.stop(t + dur); return o; };
  const envG = (c, t, peak, a, dec, to) => { const g = c.createGain(); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(.0001, t + a + dec); g.connect(to); return g; };
  const filt = (c, type, f, q, to) => { const b = c.createBiquadFilter(); b.type = type; b.frequency.value = f; b.Q.value = q; b.connect(to); return b; };
  const MR = [2, 3, 4.16, 5.43, 6.79, 8.21];
  /* one hit of one track; returns its output gain so it can be cut */
  function voice(X, dest, tr, t, vel, note, dur) {
    const c = X.c, K = KITS[S.kit], vg = c.createGain(); vg.gain.value = vel; vg.connect(dest);
    if (tr === 0) {
      const d = .42 * K.d, o = osc(c, 'sine', 150 * K.p, t, d + .06);
      o.frequency.exponentialRampToValueAtTime(44 * K.p, t + .12); o.connect(envG(c, t, 1, .002, d, vg));
      noiseSrc(X, t, .02).connect(filt(c, 'highpass', 2500, .7, envG(c, t, .3 * K.tone, .001, .012, vg)));
    } else if (tr === 1) {
      const d = .17 * K.d;
      noiseSrc(X, t, d + .05).connect(filt(c, 'highpass', 1300 * K.tone, .7, envG(c, t, .62, .001, d, vg)));
      const o = osc(c, 'triangle', 205 * K.p, t, .16); o.frequency.exponentialRampToValueAtTime(150 * K.p, t + .08); o.connect(envG(c, t, .55, .001, .09 * K.d, vg));
    } else if (tr === 2) {
      const g = c.createGain(); g.connect(vg); const gg = g.gain;
      noiseSrc(X, t, .3 * K.d + .08).connect(filt(c, 'bandpass', 1150 * K.tone, 1.1, g));
      gg.setValueAtTime(.0001, t);
      for (const k of [0, .011, .022]) { gg.setValueAtTime(1.3, t + k + .0005); gg.exponentialRampToValueAtTime(.15, t + k + .009); }
      gg.setValueAtTime(1.1, t + .033); gg.exponentialRampToValueAtTime(.0001, t + .033 + .2 * K.d);
    } else if (tr === 3 || tr === 4) {
      const open = tr === 4, d = (open ? .34 : .045) * K.d;
      if (X.oh && t >= X.ohT) { X.oh.gain.setTargetAtTime(0, t, .012); X.oh = null; } /* a new hat chokes the ringing open hat */
      const e = envG(c, t, open ? .24 : .3, .001, d, vg), hp = filt(c, 'highpass', 7000 * Math.min(1.2, K.tone), .6, e), bp = filt(c, 'bandpass', 10000, .8, hp);
      for (const r of MR) osc(c, 'square', 40 * r * K.p, t, d + .05).connect(bp);
      if (open) { X.oh = vg; X.ohT = t; }
    } else if (tr === 5) {
      const d = .32 * K.d, o = osc(c, 'sine', 190 * K.p, t, d + .05);
      o.frequency.exponentialRampToValueAtTime(100 * K.p, t + .28); o.connect(envG(c, t, .95, .002, d, vg));
      noiseSrc(X, t, .03).connect(filt(c, 'bandpass', 3000, .8, envG(c, t, .12, .001, .02, vg)));
    } else if (tr === 6) {
      const e = envG(c, t, .55, .001, .035 * Math.max(.8, K.d), vg), bp = filt(c, 'bandpass', 1700 * K.p, 2, e);
      osc(c, 'triangle', 1750 * K.p, t, .07).connect(bp); osc(c, 'square', 490 * K.p, t, .07).connect(bp);
    } else {
      const f = 65.406 * Math.pow(2, SCALE[clamp(note, 0, 7)] / 12), len = Math.max(.07, dur);
      const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.Q.value = 7;
      const amp = c.createGain(); amp.gain.setValueAtTime(.0001, t); amp.gain.exponentialRampToValueAtTime(.42, t + .006);
      amp.gain.setValueAtTime(.42, t + len); amp.gain.exponentialRampToValueAtTime(.0001, t + len + .09); lp.connect(amp); amp.connect(vg);
      lp.frequency.setValueAtTime(140, t); lp.frequency.exponentialRampToValueAtTime(260 + 2400 * K.tone * vel, t + .008); lp.frequency.exponentialRampToValueAtTime(230, t + .008 + .22 * K.d);
      osc(c, 'sawtooth', f, t, len + .12).connect(lp);
      const sg = c.createGain(); sg.gain.value = .5; sg.connect(lp); osc(c, 'square', f / 2, t, len + .12).connect(sg);
    }
    return vg;
  }

  /* ------------------------------------------------------------ look-ahead scheduler */
  const LOOK = .12, RB = 32, HR = 96;
  const rbT = new Float64Array(RB), rbS = new Int8Array(RB), rbP = new Int8Array(RB), hits = new Array(HR).fill(null);
  let rbI = 0, rbN = 0, hitI = 0, playing = false, timer = 0, nextT = 0, step = 0, playPat = 0, queued = -1, fresh = true, rec = false;
  const sd = () => 15 / S.bpm;
  const swingOff = s => s % 2 ? sd() * S.swing / 100 * .66 : 0;
  function nextPat(p) { if (!S.chain) return p; for (let k = 1; k <= 4; k++) { const q = (p + k) % 4; if (!empty(q)) return q; } return p; }
  function stepVoices(X, P, s, t, keep) {
    for (let tr = 0; tr < NT; tr++) {
      const v = P[tr][s]; if (!v || silent(tr)) continue;
      const g = voice(X, X.seq[tr], tr, t, tr === BASS ? .9 : v === 2 ? 1 : .66, tr === BASS ? v - 1 : 0, sd() * 1.5);
      if (keep) { hits[hitI] = g; hitI = (hitI + 1) % HR; }
    }
  }
  function tick() {
    if (!ac || !playing) return;
    const now = ac.currentTime;
    if (nextT < now - .05) nextT = now + .02; /* the timer stalled: rejoin the clock instead of bursting */
    let guard = 0;
    while (nextT < now + LOOK && guard++ < 24) {
      if (step === 0) { if (fresh) fresh = false; else if (queued >= 0) { playPat = queued; queued = -1; } else playPat = nextPat(playPat); }
      const t = nextT + swingOff(step);
      stepVoices(G, S.pats[playPat], step, t, true);
      rbT[rbI] = t; rbS[rbI] = step; rbP[rbI] = playPat; rbI = (rbI + 1) % RB; if (rbN < RB) rbN++;
      nextT += sd(); step = (step + 1) % NS;
    }
  }
  function play() {
    if (playing) return;
    if (!ensure()) { kit.toast('Sound is not available in this browser'); return; }
    closeStart();
    playing = true; step = 0; fresh = true; playPat = S.pat; queued = -1; rbN = 0; shownP = -1;
    nextT = ac.currentTime + .06; tick(); timer = setInterval(tick, 25);
    loop.start(); syncBars();
  }
  function stop() {
    if (!playing) return;
    playing = false; clearInterval(timer); timer = 0; queued = -1;
    if (ac) {
      const now = ac.currentTime;
      for (let i = 0; i < HR; i++) { const g = hits[i]; if (!g) continue; try { g.gain.cancelScheduledValues(now); g.gain.setTargetAtTime(0, now, .01); } catch (_) { /* already gone */ } hits[i] = null; }
    }
    if (rec) rec = false;
    setNow(-1); shownP = -1; syncBars();
  }
  const toggle = () => playing ? stop() : play();

  /* ------------------------------------------------------------ UI: top bars */
  const IC = { play: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.5v15l12.5-7.5z"/></svg>', stop: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="6" y="6" width="12" height="12" rx="2"/></svg>' };
  const timers = [], holds = [];
  function fader(cls, get, set, fmt, label, dflt) {
    const fill = h('i'), txt = fmt ? h('span') : null;
    const el = h('div', { class: 'bp-fd ' + cls, role: 'slider', tabindex: '0', 'aria-label': label, 'aria-valuemin': '0', 'aria-valuemax': '100', title: label + ' (double-click resets)' }, fill, txt);
    const upd = () => { const v = get(); fill.style.transform = `scaleX(${v})`; el.setAttribute('aria-valuenow', Math.round(v * 100)); if (txt) txt.textContent = fmt(v); };
    const put = v => { set(clamp(v, 0, 1)); upd(); };
    let drag = false;
    const at = e => { const r = el.getBoundingClientRect(); if (r.width) put((e.clientX - r.left) / r.width); };
    el.addEventListener('pointerdown', e => { if (e.button > 0) return; e.preventDefault(); e.stopPropagation(); drag = true; try { el.setPointerCapture(e.pointerId); } catch (_) { /* fine */ } at(e); });
    el.addEventListener('pointermove', e => { if (drag) at(e); });
    el.addEventListener('pointerup', () => { drag = false; }); el.addEventListener('pointercancel', () => { drag = false; });
    el.addEventListener('wheel', e => { e.preventDefault(); put(get() - Math.sign(e.deltaY) * .05); }, { passive: false });
    el.addEventListener('dblclick', () => put(dflt));
    el.addEventListener('keydown', e => { const d = { ArrowRight: .05, ArrowUp: .05, ArrowLeft: -.05, ArrowDown: -.05 }[e.key]; if (d) { e.preventDefault(); put(get() + d); } });
    el.upd = upd; upd(); return el;
  }
  const playBtn = h('button', { class: 'bp-play', type: 'button', 'aria-label': 'Play', title: 'Play / stop (Space)', onclick: () => toggle() });
  const bpmVal = h('b'), bpmEl = h('div', { class: 'bp-bpm', title: 'Drag up or down, or scroll' }, bpmVal, h('small', {}, 'BPM'));
  function setBpm(v) { S.bpm = clamp(Math.round(v), 60, 180); bpmVal.textContent = S.bpm; dirty(); }
  function holdBtn(label, d) {
    let tm = 0; const b = h('button', { type: 'button', 'aria-label': d > 0 ? 'Faster' : 'Slower' }, label);
    const end = () => { clearTimeout(tm); tm = 0; };
    b.addEventListener('pointerdown', e => { if (e.button > 0) return; e.preventDefault(); setBpm(S.bpm + d); let delay = 380; const go = () => { setBpm(S.bpm + d); delay = Math.max(45, delay * .8); tm = setTimeout(go, delay); }; end(); tm = setTimeout(go, delay); });
    ['pointerup', 'pointerleave', 'pointercancel'].forEach(n => b.addEventListener(n, end));
    b.addEventListener('click', e => { if (e.detail === 0) setBpm(S.bpm + d); });
    holds.push(end); return b;
  }
  let bd = null;
  bpmEl.addEventListener('pointerdown', e => { e.preventDefault(); bd = { y: e.clientY, b: S.bpm }; try { bpmEl.setPointerCapture(e.pointerId); } catch (_) { /* fine */ } });
  bpmEl.addEventListener('pointermove', e => { if (bd) setBpm(bd.b + Math.round((bd.y - e.clientY) / 4)); });
  bpmEl.addEventListener('pointerup', () => { bd = null; }); bpmEl.addEventListener('pointercancel', () => { bd = null; });
  bpmEl.addEventListener('wheel', e => { e.preventDefault(); setBpm(S.bpm - Math.sign(e.deltaY)); }, { passive: false });
  const tempo = h('div', { class: 'bp-tempo' }, holdBtn('−', -1), bpmEl, holdBtn('+', 1));
  const taps = [];
  const tapBtn = kit.btn('Tap', () => {
    const n = performance.now(); if (taps.length && n - taps[taps.length - 1] > 2000) taps.length = 0;
    taps.push(n); if (taps.length > 5) taps.shift();
    if (taps.length >= 2) setBpm(60000 / ((taps[taps.length - 1] - taps[0]) / (taps.length - 1)));
    if (!kit.reduced()) tapBtn.animate([{ transform: 'scale(.9)' }, { transform: 'none' }], { duration: 140 });
  });
  tapBtn.title = 'Tap a few times to set the tempo';
  const swingFd = fader('bp-swing', () => S.swing / 60, v => { S.swing = Math.round(v * 60); dirty(); }, v => 'Swing ' + Math.round(v * 60) + '%', 'Swing', 10 / 60);
  const scopeCv = h('canvas'), scopeBox = h('div', { class: 'bp-scope', 'aria-hidden': 'true' }, scopeCv), sg = scopeCv.getContext('2d');
  const menuBtn = kit.btn('•••', () => toggleMenu(), 'bp-ib'); menuBtn.title = 'Grooves, kits, pattern tools, export'; menuBtn.setAttribute('aria-label', 'More');
  const slotBtns = [...LET].map((L, i) => h('button', { type: 'button', 'aria-label': 'Pattern ' + L, onclick: () => pickSlot(i) }, L));
  const slotSeg = h('div', { class: 'st-seg bp-slots', title: 'Patterns (Left / Right)' }, slotBtns);
  const chainBtn = kit.btn('Chain', () => { S.chain = !S.chain; dirty(); syncBars(); kit.toast(S.chain ? 'Chain on: patterns play in turn' : 'Chain off: the pattern loops'); });
  chainBtn.title = 'Play the filled patterns one after another';
  const recBtn = kit.btn('● Rec', () => toggleRec(), 'bp-rec'); recBtn.title = 'Record pad hits into the pattern (0)';
  const modeBtns = [['steps', 'Steps'], ['pads', 'Pads']].map(([k, l]) => h('button', { type: 'button', 'data-k': k, onclick: () => setMode(k) }, l));
  const modeSeg = h('div', { class: 'st-seg', title: 'Steps or Pads (P)' }, modeBtns);
  root.append(h('div', { class: 'st-bar-top bp-top' }, playBtn, tempo, tapBtn, swingFd, scopeBox, menuBtn),
    h('div', { class: 'st-bar-top bp-sub' }, slotSeg, chainBtn, h('span', { class: 'st-grow' }), recBtn, modeSeg));
  const main = h('div', { class: 'bp-main' }), hint = h('div', { class: 'bp-hint' });
  root.append(main, hint);

  /* ------------------------------------------------------------ UI: step grid */
  const grid = h('div', { class: 'bp-grid' }), cells = [], cols = [], leds = [], heads = [];
  for (let s = 0; s < NS; s++) { const l = h('div', { class: 'bp-led' + (s % 4 === 0 ? ' b' : '') + (s % 4 === 0 && s ? ' q' : '') }, h('span', {}, String(s + 1))); leds.push(l); grid.append(l); cols.push([]); }
  for (let t = 0; t < NT; t++) {
    const nm = h('button', { class: 'bp-nm', type: 'button', style: { '--c': TR[t].c }, title: 'Hear ' + TR[t].n }, h('span', { class: 'l' }, TR[t].n), h('span', { class: 'sh' }, TR[t].s));
    nm.addEventListener('pointerdown', e => { if (e.button > 0) return; hitPad(t === BASS ? 7 : PAD_OF[t]); });
    nm.addEventListener('click', e => { if (e.detail === 0) hitPad(t === BASS ? 7 : PAD_OF[t]); });
    const m = h('button', { class: 'bp-ms m', type: 'button', title: 'Mute ' + TR[t].n, onclick: () => { S.mute[t] = S.mute[t] ? 0 : 1; mixChanged(); } }, 'M');
    const so = h('button', { class: 'bp-ms s', type: 'button', title: 'Solo ' + TR[t].n, onclick: () => { S.solo[t] = S.solo[t] ? 0 : 1; mixChanged(); } }, 'S');
    const fd = fader('', () => S.vol[t], v => { S.vol[t] = v; mixChanged(); }, null, TR[t].n + ' level', .75);
    fd.style.setProperty('--c', TR[t].c);
    const el = h('div', { class: 'bp-th' }, nm, h('div', { class: 'bp-msr' }, m, so), fd);
    el._m = m; el._so = so; el._fd = fd; el._nm = nm; heads.push(el); grid.append(el);
    cells.push([]);
    for (let s = 0; s < NS; s++) {
      const c = h('div', { class: 'bp-c' + (s % 8 >= 4 ? ' alt' : '') + (s % 4 === 0 && s ? ' q' : ''), style: { '--c': TR[t].c } });
      c._t = t; c._s = s; cells[t].push(c); cols[s].push(c); grid.append(c);
    }
  }
  function paintCell(t, s) {
    const v = S.pats[S.pat][t][s], c = cells[t][s];
    c.classList.toggle('on', v > 0); c.classList.toggle('acc', t !== BASS && v === 2);
    if (t === BASS) { const tx = v ? NOTE[v - 1] : ''; if (c.textContent !== tx) c.textContent = tx; }
  }
  function renderGrid() { for (let t = 0; t < NT; t++) for (let s = 0; s < NS; s++) paintCell(t, s); }
  function syncHeads() {
    heads.forEach((el, t) => { el._m.classList.toggle('on', !!S.mute[t]); el._so.classList.toggle('on', !!S.solo[t]); el.classList.toggle('off', silent(t)); el._fd.upd(); });
  }
  function mixChanged() { if (G) mix(G, false); syncHeads(); dirty(); }
  function setCell(t, s, v, hear) {
    S.pats[S.pat][t][s] = v; paintCell(t, s); dirty();
    if (v && hear && !playing) audition(t, t === BASS ? v - 1 : 0, v === 2 ? 1 : .8);
  }
  function audition(t, note, vel) { const c = ensure(); if (!c) return; voice(G, G.pad[t], t, c.currentTime + .005, vel, note, .3); lastHit = performance.now(); loop.start(); }
  let dn = null, lpT = 0;
  function alt(c, prev) {
    const t = c._t, s = c._s;
    if (t === BASS) notePop(c);
    else setCell(t, s, prev === 2 ? 1 : 2, true);
    kit.sfx(null, 'light');
  }
  grid.addEventListener('pointerdown', e => {
    const c = e.target.closest && e.target.closest('.bp-c'); if (!c) return;
    e.preventDefault();
    const t = c._t, s = c._s, prev = S.pats[S.pat][t][s];
    if (e.button === 2 || e.shiftKey) { closePop(); alt(c, prev); return; }
    if (e.button > 0) return;
    closePop();
    const val = prev ? 0 : (t === BASS ? S.bass + 1 : 1);
    setCell(t, s, val, true);
    dn = { id: e.pointerId, t, val, x: e.clientX, y: e.clientY, prev, c, last: c };
    clearTimeout(lpT); lpT = setTimeout(() => { if (dn && dn.c === c) { const d = dn; dn = null; alt(c, d.prev); } }, 430);
    try { grid.setPointerCapture(e.pointerId); } catch (_) { /* fine */ }
  });
  grid.addEventListener('pointermove', e => {
    if (!dn || e.pointerId !== dn.id) return;
    if (Math.abs(e.clientX - dn.x) + Math.abs(e.clientY - dn.y) > 9) clearTimeout(lpT);
    const el = document.elementFromPoint(e.clientX, e.clientY), c = el && el.closest && el.closest('.bp-c');
    if (!c || c._t !== dn.t || c === dn.last) return;
    dn.last = c; clearTimeout(lpT);
    const cur = S.pats[S.pat][c._t][c._s];
    if (dn.val ? !cur : cur) setCell(c._t, c._s, dn.val, false);
  });
  const gridUp = e => { if (dn && e.pointerId === dn.id) { dn = null; clearTimeout(lpT); } };
  grid.addEventListener('pointerup', gridUp); grid.addEventListener('pointercancel', gridUp);
  grid.addEventListener('contextmenu', e => e.preventDefault());
  grid.addEventListener('wheel', e => {
    const c = e.target.closest && e.target.closest('.bp-c'); if (!c || c._t !== BASS) return;
    const v = S.pats[S.pat][BASS][c._s]; if (!v) return;
    e.preventDefault(); const n = clamp(v - 1 - Math.sign(e.deltaY), 0, 7); S.bass = n; setCell(BASS, c._s, n + 1, true);
  }, { passive: false });

  /* bass note picker */
  const pop = h('div', { class: 'bp-pop', hidden: true, role: 'dialog', 'aria-label': 'Bass note' });
  root.append(pop);
  function notePop(c) {
    const s = c._s, v = S.pats[S.pat][BASS][s];
    pop.replaceChildren(...NOTE.map((n, i) => h('button', { type: 'button', class: v === i + 1 ? 'on' : '', onclick: () => { S.bass = i; setCell(BASS, s, i + 1, true); closePop(); } }, n)),
      h('button', { type: 'button', class: 'off', onclick: () => { setCell(BASS, s, 0); closePop(); } }, 'Off'));
    pop.hidden = false;
    const r = c.getBoundingClientRect(), R = root.getBoundingClientRect(), k = root.offsetWidth ? R.width / root.offsetWidth : 1;
    const pw = pop.offsetWidth, ph = pop.offsetHeight, cx = (r.left - R.left + r.width / 2) / k, top = (r.top - R.top) / k, bot = (r.bottom - R.top) / k;
    pop.style.left = clamp(cx - pw / 2, 6, root.offsetWidth - pw - 6) + 'px';
    pop.style.top = (top - ph - 6 >= 6 ? top - ph - 6 : clamp(bot + 6, 6, root.offsetHeight - ph - 6)) + 'px';
  }
  function closePop() { if (!pop.hidden) pop.hidden = true; }

  /* ------------------------------------------------------------ UI: pads */
  const padsEl = h('div', { class: 'bp-pads' }), padWrap = h('div', { class: 'bp-padwrap' }, padsEl), pads = [];
  PADS.forEach(([t, n], i) => {
    const bassNote = t === BASS && n >= 0;
    const lab = h('b', {}, bassNote ? 'Bass ' + NOTE[n] : TR[t].n);
    const el = h('div', { class: 'bp-pad' + (bassNote ? ' bs' : ''), style: { '--c': TR[t].c }, role: 'button', 'aria-label': lab.textContent }, h('i'), lab, h('small', {}, PKEYS[i].toUpperCase()));
    el._g = el.firstChild; el._lab = lab;
    el.addEventListener('pointerdown', e => { if (e.button > 0) return; e.preventDefault(); el.classList.add('dn'); hitPad(i); });
    const up = () => el.classList.remove('dn');
    el.addEventListener('pointerup', up); el.addEventListener('pointerleave', up); el.addEventListener('pointercancel', up);
    el.addEventListener('contextmenu', e => e.preventDefault());
    pads.push(el); padsEl.append(el);
  });
  function flashPad(i, k = 1) {
    const g = pads[i] && pads[i]._g; if (!g || view !== 'pads') return;
    g.animate([{ opacity: (kit.reduced() ? .4 : .95) * k }, { opacity: 0 }], { duration: kit.reduced() ? 160 : 320, easing: 'ease-out' });
  }
  function flashHead(t) { if (view !== 'steps' || kit.reduced()) return; heads[t]._nm.animate([{ transform: 'scale(.94)' }, { transform: 'none' }], { duration: 160, easing: 'ease-out' }); }
  function hitPad(i, vel = .9) {
    const c = ensure(); if (!c) return;
    const [t, n0] = PADS[i];
    if (t === BASS && n0 >= 0) { S.bass = n0; pads[7]._lab.textContent = 'Bass ' + NOTE[n0]; }
    const n = t === BASS ? S.bass : 0;
    voice(G, G.pad[t], t, c.currentTime + .004, vel, n, .3);
    lastHit = performance.now(); loop.start(); flashPad(i); flashHead(t);
    if (rec && playing) recordHit(t, t === BASS ? n + 1 : 1, c.currentTime);
  }
  function recordHit(t, v, now) {
    let best = -1, bd2 = 1e9;
    for (let k = 0; k < rbN; k++) { const i = (rbI - 1 - k + RB) % RB, d = Math.abs(rbT[i] - now); if (d < bd2) { bd2 = d; best = i; } }
    if (best < 0 || bd2 > sd() * .75) return;
    const p = rbP[best], s = rbS[best], P = S.pats[p];
    if (t === BASS || !P[t][s]) P[t][s] = v;
    if (p === S.pat) paintCell(t, s);
    dirty(); syncSlots();
  }
  function toggleRec() {
    rec = !rec;
    if (rec && !playing) play();
    syncBars();
    kit.toast(rec ? 'Recording: play the pads, hits snap to the grid' : 'Recording off');
  }

  /* ------------------------------------------------------------ menu */
  const kitBtns = KITS.map((k, i) => h('button', { type: 'button', onclick: () => { S.kit = i; mixChanged(); syncMenu(); audition(0, 0, .9); } }, k.n));
  const lenBtns = [1, 2, 4].map(n => h('button', { type: 'button', onclick: () => { S.exp = n; dirty(); syncMenu(); } }, n + '×'));
  const patLbl = h('h4'), undoBtn = kit.btn('Undo', () => doUndo());
  const expBtn = kit.btn('Export WAV', () => exportWav(), 'st-btn-pri');
  const snap = () => { undo = { p: S.pat, d: clone(S.pats[S.pat]) }; };
  function doUndo() { if (!undo) return; const cur = clone(S.pats[undo.p]); S.pats[undo.p] = undo.d; undo = { p: undo.p, d: cur }; if (undo.p !== S.pat) S.pat = undo.p; renderGrid(); dirty(); syncBars(); }
  const menu = h('div', { class: 'bp-menu', hidden: true },
    h('h4', {}, 'GROOVES (LOAD INTO THIS PATTERN)'), h('div', { class: 'row' }, GROOVES.map((g, i) => kit.btn(g.n, () => loadGroove(i)))),
    h('h4', {}, 'SOUND KIT'), h('div', { class: 'row' }, h('div', { class: 'st-seg' }, kitBtns)),
    patLbl, h('div', { class: 'row' }, kit.btn('Copy', () => { clip = clone(S.pats[S.pat]); kit.toast('Pattern ' + LET[S.pat] + ' copied'); }),
      kit.btn('Paste', () => { if (!clip) { kit.toast('Copy a pattern first'); return; } snap(); S.pats[S.pat] = clone(clip); after('Pasted into ' + LET[S.pat]); }),
      kit.btn('Clear', () => { snap(); S.pats[S.pat] = blank(); after('Pattern ' + LET[S.pat] + ' cleared'); }),
      kit.btn('Surprise me', () => { snap(); S.pats[S.pat] = randomize(); after('A fresh groove in ' + LET[S.pat]); }), undoBtn),
    h('h4', {}, 'EXPORT LOOP'), h('div', { class: 'row' }, h('div', { class: 'st-seg', title: 'How many times the loop repeats' }, lenBtns), expBtn),
    h('div', { class: 'row' }, kit.btn('How it works', () => { closeMenu(); help(); })));
  root.append(menu);
  function after(msg) { renderGrid(); dirty(); syncBars(); kit.toast(msg); }
  function toggleMenu() { if (menu.hidden) { syncMenu(); menu.hidden = false; closePop(); } else closeMenu(); }
  function closeMenu() { if (!menu.hidden) menu.hidden = true; }
  function syncMenu() {
    kitBtns.forEach((b, i) => b.classList.toggle('on', i === S.kit)); lenBtns.forEach((b, i) => b.classList.toggle('on', [1, 2, 4][i] === S.exp));
    patLbl.textContent = 'PATTERN ' + LET[S.pat]; undoBtn.disabled = !undo;
  }
  function loadGroove(i) {
    const g = GROOVES[i]; snap(); S.pats[S.pat] = parse(g.p); setBpm(g.bpm); S.swing = g.swing; S.kit = g.kit;
    swingFd.upd(); mixChanged(); syncMenu(); after(g.n + ' loaded into ' + LET[S.pat]); closeMenu();
  }
  function randomize() {
    const P = blank(), r = Math.random, pick = a => a[(r() * a.length) | 0];
    P[0][0] = 2; P[0][8] = r() < .7 ? 1 : 0; [3, 6, 10, 11, 14].forEach(s => { if (r() < .3) P[0][s] = 1; });
    P[1][4] = 2; P[1][12] = 2; for (let s = 1; s < NS; s += 2) if (r() < .1) P[1][s] = 1;
    if (r() < .5) P[2][12] = 1; if (r() < .3) P[2][15] = 1;
    const dens = .3 + r() * .5, oh = r() < .55;
    for (let s = 0; s < NS; s++) if ((s % 2 === 0 || r() < dens * .5) && !(oh && s === 14)) P[3][s] = s % 4 === 0 ? 2 : 1;
    if (oh) P[4][14] = 1;
    if (r() < .45) [13, 14, 15].forEach(s => { if (r() < .55) P[5][s] = 1; });
    for (let s = 0; s < NS; s++) if (r() < .09) P[6][s] = 1;
    for (let s = 0; s < NS; s++) if ((P[0][s] && r() < .65) || r() < .14) P[7][s] = 1 + pick([0, 0, 0, 0, 3, 4, 2, 5, 1]);
    return P;
  }

  /* ------------------------------------------------------------ export to WAV */
  let exporting = false;
  async function exportWav() {
    if (exporting) return;
    const OAC = window.OfflineAudioContext || window.webkitOfflineAudioContext;
    if (!OAC) { kit.toast('Export is not available in this browser'); return; }
    const seq = S.chain ? [0, 1, 2, 3].filter(p => !empty(p)) : [S.pat];
    if (!seq.length || seq.every(empty)) { kit.toast('This pattern is empty'); return; }
    exporting = true; expBtn.disabled = true; expBtn.textContent = 'Rendering…';
    try {
      const rate = 44100, dur = sd(), steps = seq.length * S.exp * NS, loopLen = steps * dur, L = Math.round(loopLen * rate);
      const oc = new OAC(2, L + Math.round(1.4 * rate), rate), X = graph(oc, oc.destination);
      let n = 0;
      for (let rp = 0; rp < S.exp; rp++) for (const p of seq) for (let s = 0; s < NS; s++, n++) stepVoices(X, S.pats[p], s, n * dur + swingOff(s), false);
      const buf = await oc.startRendering();
      if (dead) return;
      const url = URL.createObjectURL(new Blob([wav(buf, L)], { type: 'audio/wav' }));
      const a = h('a', { href: url, download: `beat-pad-${S.chain ? 'chain' : 'pattern-' + LET[S.pat].toLowerCase()}-${S.bpm}bpm.wav` });
      root.append(a); a.click(); a.remove();
      const rv = setTimeout(() => URL.revokeObjectURL(url), 10000); timers.push(() => { clearTimeout(rv); URL.revokeObjectURL(url); });
      kit.toast(`Loop saved: ${(loopLen).toFixed(1)} s, ${S.bpm} BPM`); kit.sfx(null, 'success');
    } catch (err) { console.warn('Beat Pad export', err); kit.toast('Export failed, please try again'); }
    finally { exporting = false; expBtn.disabled = false; expBtn.textContent = 'Export WAV'; }
  }
  /* 16-bit stereo PCM; the ring-out past the loop end is folded onto the start so the file loops seamlessly */
  function wav(buf, L) {
    const chs = [buf.getChannelData(0), buf.getChannelData(buf.numberOfChannels > 1 ? 1 : 0)], tot = buf.length;
    let peak = 0;
    const mixd = chs.map(ch => { const o = new Float32Array(L); for (let i = 0; i < L; i++) { let v = ch[i]; for (let j = i + L; j < tot; j += L) v += ch[j]; o[i] = v; const a = v < 0 ? -v : v; if (a > peak) peak = a; } return o; });
    const g = peak > .98 ? .98 / peak : 1, ab = new ArrayBuffer(44 + L * 4), dv = new DataView(ab);
    const str = (o, s) => { for (let i = 0; i < s.length; i++) dv.setUint8(o + i, s.charCodeAt(i)); };
    str(0, 'RIFF'); dv.setUint32(4, 36 + L * 4, true); str(8, 'WAVE'); str(12, 'fmt '); dv.setUint32(16, 16, true); dv.setUint16(20, 1, true); dv.setUint16(22, 2, true);
    dv.setUint32(24, buf.sampleRate, true); dv.setUint32(28, buf.sampleRate * 4, true); dv.setUint16(32, 4, true); dv.setUint16(34, 16, true); str(36, 'data'); dv.setUint32(40, L * 4, true);
    for (let i = 0, o = 44; i < L; i++) for (let c = 0; c < 2; c++, o += 2) { const v = clamp(mixd[c][i] * g, -1, 1); dv.setInt16(o, v < 0 ? v * 32768 : v * 32767, true); }
    return ab;
  }

  /* ------------------------------------------------------------ view, playhead, scope */
  let view = 'steps', isPort = null, scW = 0, scH = 0, lastHit = 0, shownS = -1, shownP = -1, grad = null;
  function setMode(m) {
    view = m; S.view = m; dirty(); closePop();
    main.replaceChildren(m === 'pads' ? padWrap : grid);
    modeBtns.forEach(b => b.classList.toggle('on', b.dataset.k === m));
    const ph = kit.phone || matchMedia('(pointer: coarse)').matches;
    hint.textContent = m === 'pads'
      ? (ph ? 'Tap the pads to play live. Turn on Rec while it plays to write hits into the pattern.' : 'Play the pads with the mouse or keys 1-4, Q-R, A-F, Z-V. Rec writes your hits into the playing pattern.')
      : (ph ? 'Tap a step, drag to paint. Hold a step for an accent, or to pick a bass note.' : 'Click a step, drag to paint. Hold or right-click for an accent (bass row: pick a note). Scroll a bass step to change its note.');
  }
  function setNow(s) {
    if (shownS >= 0) { leds[shownS].classList.remove('now'); const c = cols[shownS]; for (let i = 0; i < c.length; i++) c[i].classList.remove('now'); }
    shownS = s;
    if (s >= 0) { leds[s].classList.add('now'); const c = cols[s]; for (let i = 0; i < c.length; i++) c[i].classList.add('now'); }
  }
  function onStep(s, p) {
    if (p !== shownP) { shownP = p; if (S.chain && p !== S.pat && queued < 0) { S.pat = p; renderGrid(); } syncSlots(); }
    setNow(s);
    if (view === 'pads') { const P = S.pats[p]; for (let t = 0; t < NT; t++) { const v = P[t][s]; if (v && !silent(t)) flashPad(t === BASS ? 7 + v : PAD_OF[t], v === 2 || t === BASS ? .8 : .55); } }
  }
  function sizeScope() {
    const w = scopeBox.clientWidth, hh = scopeBox.clientHeight; if (!w || !hh || (w === scW && hh === scH)) return;
    const d = Math.min(2, devicePixelRatio || 1); scW = w; scH = hh;
    scopeCv.width = Math.round(w * d); scopeCv.height = Math.round(hh * d); sg.setTransform(d, 0, 0, d, 0, 0);
    grad = sg.createLinearGradient(0, 0, w, 0); grad.addColorStop(0, '#ff5d73'); grad.addColorStop(.5, '#b197fc'); grad.addColorStop(1, '#38d9c9');
    drawScope(true);
  }
  function drawScope(flat) {
    if (!scW) return;
    const w = scW, hh = scH; sg.clearRect(0, 0, w, hh);
    if (!flat && an) {
      an.getByteFrequencyData(frBuf); const n = 28, bw = w / n; sg.fillStyle = 'rgba(177,151,252,.28)';
      for (let i = 0; i < n; i++) { const v = frBuf[1 + ((Math.pow(i / n, 1.7) * 150) | 0)] / 255, bh = v * hh * .95; if (bh > .5) sg.fillRect(i * bw + 1, hh - bh, bw - 2, bh); }
      an.getByteTimeDomainData(tdBuf);
    }
    sg.strokeStyle = grad; sg.lineWidth = 2; sg.lineJoin = 'round'; sg.beginPath();
    for (let i = 0; i <= 96; i++) { const v = flat || !an ? 0 : tdBuf[i * 5] / 128 - 1, x = i / 96 * w, y = hh / 2 - v * hh * .46; if (i) sg.lineTo(x, y); else sg.moveTo(x, y); }
    sg.stroke();
  }
  const loop = kit.loop(() => {
    if (playing && ac && rbN) {
      const now = ac.currentTime;
      for (let k = 0; k < rbN; k++) { const i = (rbI - 1 - k + RB) % RB; if (rbT[i] <= now) { if (rbS[i] !== shownS || rbP[i] !== shownP) onStep(rbS[i], rbP[i]); break; } }
    }
    drawScope(false);
    if (!playing && performance.now() - lastHit > 1400) { drawScope(true); loop.stop(); }
  });
  function layout() {
    const w = root.clientWidth, hh = root.clientHeight; if (!w || !hh) return;
    const port = w < 620 && hh > w * 1.05;
    if (port !== isPort) {
      isPort = port; root.classList.toggle('port', port); root.classList.toggle('land', !port);
      leds.forEach((el, s) => { el.style.gridRow = port ? s + 2 : 1; el.style.gridColumn = port ? 1 : s + 2; });
      heads.forEach((el, t) => { el.style.gridRow = port ? 1 : t + 2; el.style.gridColumn = port ? t + 2 : 1; });
      for (let t = 0; t < NT; t++) for (let s = 0; s < NS; s++) { const c = cells[t][s]; c.style.gridRow = port ? s + 2 : t + 2; c.style.gridColumn = port ? t + 2 : s + 2; }
    }
    sizeScope();
  }
  function syncSlots() {
    slotBtns.forEach((b, i) => { b.classList.toggle('on', i === S.pat); b.classList.toggle('empty', empty(i)); b.classList.toggle('pl', playing && i === (shownP >= 0 ? shownP : playPat)); b.classList.toggle('q', playing && i === queued); });
  }
  function syncBars() {
    playBtn.innerHTML = playing ? IC.stop : IC.play; playBtn.classList.toggle('on', playing); playBtn.setAttribute('aria-label', playing ? 'Stop' : 'Play');
    bpmVal.textContent = S.bpm; swingFd.upd(); chainBtn.classList.toggle('on', S.chain); recBtn.classList.toggle('on', rec);
    syncSlots(); syncMenu();
  }
  function pickSlot(i) {
    closePop();
    if (playing && i !== playPat) queued = i; else if (playing) queued = -1;
    S.pat = i; renderGrid(); syncBars(); dirty();
  }

  /* ------------------------------------------------------------ store screenshot */
  function drawShot() {
    const g = shot.getContext('2d'), W = 440, H = 260, bg = g.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, '#251a3c'); bg.addColorStop(1, '#0d0a14'); g.fillStyle = bg; g.fillRect(0, 0, W, H);
    g.fillStyle = '#7c3aed'; g.beginPath(); g.arc(26, 24, 13, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(22, 17); g.lineTo(22, 31); g.lineTo(33, 24); g.fill();
    g.fillStyle = '#ece8ff'; g.font = '800 15px system-ui, sans-serif'; g.textBaseline = 'middle'; g.fillText(S.bpm + ' BPM', 48, 24);
    [...LET].forEach((L, i) => { g.fillStyle = i === S.pat ? '#7c3aed' : 'rgba(255,255,255,.1)'; g.fillRect(300 + i * 34, 12, 30, 24); g.fillStyle = '#fff'; g.font = '700 12px system-ui, sans-serif'; g.fillText(L, 311 + i * 34, 25); });
    const P = S.pats[S.pat], x0 = 70, y0 = 50, cw = (W - x0 - 10) / NS, ch = (H - y0 - 10) / NT;
    for (let t = 0; t < NT; t++) {
      g.fillStyle = TR[t].c; g.beginPath(); g.arc(16, y0 + t * ch + ch / 2, 4, 0, 7); g.fill();
      g.fillStyle = '#cfc6ff'; g.font = '700 10px system-ui, sans-serif'; g.fillText(TR[t].s, 25, y0 + t * ch + ch / 2);
      for (let s = 0; s < NS; s++) { const v = P[t][s]; g.fillStyle = v ? TR[t].c : (s % 8 >= 4 ? '#2c2541' : '#231d31'); g.fillRect(x0 + s * cw + 1.5, y0 + t * ch + 1.5, cw - 3, ch - 3); }
    }
  }

  /* ------------------------------------------------------------ help, start card, keys, lifecycle */
  let helpOv = null, startOv = null;
  function help() {
    if (helpOv) return; closeMenu(); closePop();
    const row = (b, txt) => h('div', {}, h('b', {}, b + ' '), txt);
    helpOv = kit.overlay(root, { title: 'How it works', btn: 'Got it', onBtn: () => { helpOv.remove(); helpOv = null; },
      extra: h('div', { class: 'bp-help' },
        row('Steps:', 'tap to switch a step, drag along a row to paint. Hold (or right-click) for an accent. On the bass row, hold to pick a note.'),
        row('Tracks:', 'tap a name to hear it. M mutes, S solos, the bar sets the level.'),
        row('A B C D:', 'four patterns. A switch while playing waits for the bar to end. Chain plays the filled ones in turn.'),
        row('Pads:', 'finger-drum live. Rec snaps your hits into the playing pattern.'),
        row('More:', 'ready-made grooves, three sound kits, copy and paste, and Export WAV for a seamless loop file.'),
        kit.phone ? null : row('Keys:', 'Space play, 1-4 Q-R A-F Z-V pads, Up/Down tempo (Shift for 5), Left/Right pattern, P pads, 0 record, H help.')) });
  }
  function closeStart() { if (startOv) { startOv.remove(); startOv = null; } }
  kit.keys(e => {
    const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
    if (helpOv) { if (k === 'Escape' || k === ' ' || k === 'h') { helpOv.remove(); helpOv = null; return true; } return false; }
    if (k === ' ') { toggle(); return true; }
    const pi = k.length === 1 ? PKEYS.indexOf(k) : -1;
    if (pi >= 0) { if (!e.repeat) { closeStart(); hitPad(pi); } return true; }
    if (k === 'ArrowUp' || k === 'ArrowDown') { setBpm(S.bpm + (k === 'ArrowUp' ? 1 : -1) * (e.shiftKey ? 5 : 1)); return true; }
    if (k === 'ArrowLeft' || k === 'ArrowRight' || k === '[' || k === ']') { pickSlot((S.pat + (k === 'ArrowRight' || k === ']' ? 1 : 3)) % 4); return true; }
    if (k === 'p') { setMode(view === 'pads' ? 'steps' : 'pads'); return true; }
    if (k === '0') { toggleRec(); return true; }
    if (k === 'h' || k === '?') { help(); return true; }
    if (k === 'Escape' && (!menu.hidden || !pop.hidden)) { closeMenu(); closePop(); return true; }
    return false;
  });
  /* keep keyboard focus off buttons so Space always means play / stop */
  root.addEventListener('mousedown', e => { if (e.target.closest && e.target.closest('button')) e.preventDefault(); });
  root.addEventListener('pointerdown', e => {
    if (!pop.hidden && !pop.contains(e.target)) closePop();
    if (!menu.hidden && !menu.contains(e.target) && !menuBtn.contains(e.target)) closeMenu();
  }, true);
  const ro = new ResizeObserver(() => layout()); ro.observe(root);
  kit.on('pause', () => {
    stop(); dn = null; bd = null; clearTimeout(lpT); holds.forEach(f => f());
    if (ac && ac.state === 'running') ac.suspend().catch(() => {});
    if (saveT) flush();
  });
  kit.on('destroy', () => {
    stop(); dead = true; ro.disconnect(); clearTimeout(lpT); holds.forEach(f => f()); timers.forEach(f => f()); timers.length = 0;
    if (saveT) flush();
    if (ac) { ac.close().catch(() => {}); ac = null; G = null; }
  });

  layout(); renderGrid(); syncHeads(); setMode(S.view); syncBars(); drawShot();
  startOv = kit.overlay(root, { title: 'Beat Pad', text: 'Eight live-synthesised tracks, sixteen steps, four patterns and a pad mode for finger drumming.',
    btn: 'Play the beat', onBtn: () => { closeStart(); play(); },
    extra: h('p', { class: 'bp-sub2' }, 'Your patterns save on their own. Press H or open ••• for help.') });
  if (!kit.reduced()) requestAnimationFrame(() => { if (!dead) layout(); });
};
