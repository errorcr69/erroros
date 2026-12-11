/* ErrorOS sound and haptics engine.
   Every sound is synthesised live with WebAudio (oscillators, filtered noise, envelopes). No audio files.
   API: window.ErrorOSSfx = { play(name), haptic(pattern), enabled, setEnabled(bool), names }
   The AudioContext is created lazily on the first user gesture. The "Sounds" setting is stored as deskera.sfx (default on). */
(() => {
  const KEY = 'deskera.sfx';
  const read = () => { try { const v = localStorage.getItem(KEY); return v == null ? true : JSON.parse(v) !== false; } catch { return true; } };
  let enabled = read();
  let ctx = null, out = null, wet = null, noiseBuf = null, gestured = false;
  const AC = window.AudioContext || window.webkitAudioContext;

  /* ---------- context, master chain, tiny generated reverb ---------- */
  function ensure() {
    if (ctx || !AC) return ctx;
    try { ctx = new AC({ latencyHint: 'interactive' }); } catch { try { ctx = new AC(); } catch { return null; } }
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -18; comp.ratio.value = 4; comp.attack.value = .003; comp.release.value = .2;
    out = ctx.createGain(); out.gain.value = level();
    out.connect(comp); comp.connect(ctx.destination);
    // short synthetic room: decaying stereo noise impulse
    const len = Math.floor(ctx.sampleRate * 1.3), ir = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3.2); }
    const conv = ctx.createConvolver(); conv.buffer = ir;
    wet = ctx.createGain(); wet.gain.value = .28; wet.connect(conv); conv.connect(out);
    noiseBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const nd = noiseBuf.getChannelData(0); for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
    return ctx;
  }
  // modest master level, follows the OS volume slider (store 'vol') and the muted flag
  function level() {
    let v = 60; try { const s = localStorage.getItem('deskera.vol'); if (s != null) v = +JSON.parse(s); } catch { /* ignore */ }
    if (document.body && document.body.classList.contains('muted')) v = 0;
    return .22 * Math.max(0, Math.min(100, v)) / 100;
  }
  const wake = () => {
    gestured = true;
    if (!enabled) return;
    const c = ensure(); if (c && c.state === 'suspended') c.resume().catch(() => {});
  };
  ['pointerdown', 'keydown', 'touchend'].forEach(t => addEventListener(t, wake, { capture: true, passive: true }));

  /* ---------- building blocks ---------- */
  // tone: oscillator with an attack/decay envelope, optional glide and send to reverb
  function tone(f, t, dur, o = {}) {
    const osc = ctx.createOscillator(), g = ctx.createGain();
    osc.type = o.type || 'sine'; osc.frequency.setValueAtTime(f, t);
    if (o.to) osc.frequency.exponentialRampToValueAtTime(o.to, t + (o.glide || dur));
    if (o.detune) osc.detune.value = o.detune;
    const peak = o.gain == null ? .3 : o.gain, a = o.attack || .005;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(peak, t + a);
    if (o.hold) g.gain.setValueAtTime(peak, t + a + o.hold);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    let node = osc;
    if (o.lp) { const f2 = ctx.createBiquadFilter(); f2.type = 'lowpass'; f2.frequency.value = o.lp; f2.Q.value = o.q || .7; osc.connect(f2); node = f2; }
    node.connect(g); g.connect(out);
    if (o.verb) { const s = ctx.createGain(); s.gain.value = o.verb; g.connect(s); s.connect(wet); }
    osc.start(t); osc.stop(t + dur + .05);
  }
  // noise: filtered white noise burst
  function noise(t, dur, o = {}) {
    const src = ctx.createBufferSource(); src.buffer = noiseBuf; src.loop = true;
    const f = ctx.createBiquadFilter(); f.type = o.type || 'bandpass'; f.frequency.setValueAtTime(o.f || 2000, t); f.Q.value = o.q || 1;
    if (o.to) f.frequency.exponentialRampToValueAtTime(o.to, t + dur);
    const g = ctx.createGain(), peak = o.gain == null ? .2 : o.gain;
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + (o.attack || .003)); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(f); f.connect(g); g.connect(out);
    if (o.verb) { const s = ctx.createGain(); s.gain.value = o.verb; g.connect(s); s.connect(wet); }
    src.start(t, Math.random() * .5); src.stop(t + dur + .05);
  }
  const hz = m => 440 * Math.pow(2, (m - 69) / 12); // midi note -> Hz
  // soft pad note made of two detuned oscillators through a lowpass
  function pad(m, t, dur, o = {}) {
    [-7, 7].forEach(d => tone(hz(m), t, dur, { type: o.type || 'triangle', gain: (o.gain || .08), attack: o.attack || .03, detune: d, lp: o.lp || 2400, verb: o.verb == null ? .6 : o.verb }));
  }

  /* ---------- the sound set (all original) ---------- */
  const S = {
    click(t) { tone(2300, t, .03, { type: 'triangle', gain: .12 }); noise(t, .02, { type: 'highpass', f: 4000, gain: .06 }); },
    tap(t) { tone(1000, t, .06, { to: 620, gain: .14 }); },
    keyboard(t) { noise(t, .028, { f: 2200 + Math.random() * 900, q: 1.4, gain: .16 }); tone(140 + Math.random() * 40, t, .03, { gain: .08 }); },
    volume(t) { tone(760, t, .07, { to: 900, gain: .16, glide: .03 }); },
    notify(t) { tone(988, t, .5, { gain: .16, verb: .4 }); tone(1976, t, .25, { gain: .04 }); tone(1480, t + .11, .65, { gain: .15, verb: .5 }); tone(2960, t + .11, .3, { gain: .03 }); },
    open(t) { noise(t, .2, { f: 500, to: 2600, q: 2.2, gain: .07, attack: .05 }); tone(520, t, .16, { to: 780, gain: .06, attack: .02 }); },
    close(t) { noise(t, .18, { f: 2400, to: 450, q: 2.2, gain: .06, attack: .02 }); tone(700, t, .14, { to: 460, gain: .05 }); },
    error(t) { tone(330, t, .16, { type: 'triangle', to: 300, gain: .2, lp: 1800 }); tone(247, t + .14, .26, { type: 'triangle', to: 220, gain: .2, lp: 1500, verb: .2 }); },
    trash(t) { for (let i = 0; i < 6; i++) noise(t + i * .035 + Math.random() * .02, .05, { f: 900 + Math.random() * 2600, q: 3, gain: .14 }); noise(t + .22, .2, { type: 'lowpass', f: 900, gain: .1 }); },
    charge(t) { tone(660, t, .14, { gain: .14 }); tone(990, t + .1, .4, { gain: .14, verb: .4 }); },
    screenshot(t) { noise(t, .035, { type: 'highpass', f: 2500, gain: .22 }); tone(180, t, .03, { gain: .08 }); noise(t + .08, .05, { type: 'highpass', f: 1800, gain: .18 }); tone(150, t + .08, .04, { gain: .07 }); },
    lock(t) { tone(420, t, .05, { gain: .16 }); noise(t, .02, { f: 3000, gain: .08 }); tone(260, t + .06, .08, { gain: .16 }); },
    unlock(t) { tone(300, t, .05, { gain: .14 }); noise(t + .05, .02, { f: 3000, gain: .07 }); tone(540, t + .06, .1, { gain: .14, to: 620 }); },
    boot(t) { [60, 67, 72, 76].forEach((m, i) => pad(m, t + i * .04, 1.6, { gain: .05, attack: .25 })); },
    // desktop system sounds for message boxes (all original): an information ding, an error chord, a warning call
    ding(t) { tone(hz(83), t, .45, { gain: .13, verb: .35 }); tone(hz(79), t + .08, .6, { gain: .11, verb: .45 }); tone(hz(95), t, .12, { gain: .025 }); },
    chord(t) { [57, 61, 64, 69].forEach((m, i) => tone(hz(m), t + i * .006, .55, { type: 'triangle', gain: .09, lp: 2200, verb: .3 })); tone(hz(45), t, .3, { gain: .1, lp: 400 }); },
    exclaim(t) { tone(hz(76), t, .16, { type: 'triangle', gain: .13, lp: 3000 }); tone(hz(83), t + .11, .42, { type: 'triangle', gain: .13, lp: 3000, verb: .4 }); },
    // warm, slow chord with a soft swell: Db major add9, wide voicing
    'startup-mac'(t) { [37, 44, 49, 53, 56, 63].forEach((m, i) => pad(m, t + i * .012, 2.8, { type: 'sawtooth', gain: .045, attack: .04, lp: 1500, verb: .8 })); tone(hz(25), t, 2.6, { gain: .1, attack: .05, lp: 300 }); },
    // bright rising arpeggio that lands on a shimmering chord (E major 9 flavour)
    'startup-win'(t) { [64, 68, 71, 75, 78].forEach((m, i) => { tone(hz(m), t + i * .11, .9, { gain: .1, verb: .7 }); tone(hz(m + 12), t + i * .11, .4, { gain: .025 }); }); [52, 59, 64, 68].forEach(m => pad(m, t + .5, 2.2, { gain: .035, attack: .35, verb: .9 })); },
    // short glassy chime
    'startup-ios'(t) { tone(hz(84), t, 1.2, { gain: .12, verb: .6 }); tone(hz(91), t + .06, 1.1, { gain: .08, verb: .6 }); tone(hz(96), t + .12, .9, { gain: .05, verb: .6 }); },
    // playful plucky three-note rise
    'startup-droid'(t) { [74, 78, 81, 86].forEach((m, i) => tone(hz(m), t + i * .085, .3, { type: 'square', gain: .05, lp: 2600, verb: .35 })); tone(hz(62), t + .34, .7, { type: 'triangle', gain: .1, verb: .5 }); },
    // Edge Ultra (s2026): an airy upward sweep that blooms into a bright, open chord (original)
    'startup-s2026'(t) { noise(t, .55, { f: 400, to: 5200, q: 1.6, gain: .05, attack: .25, verb: .6 }); [69, 76, 81, 85, 88].forEach((m, i) => { tone(hz(m), t + .32 + i * .06, 1.3 - i * .12, { gain: .085, verb: .75 }); tone(hz(m + 12), t + .32 + i * .06, .35, { gain: .02 }); }); pad(57, t + .3, 1.9, { gain: .04, attack: .2, verb: .9 }); pad(64, t + .3, 1.9, { gain: .03, attack: .25, verb: .9 }); },
    // Open · Twin Panels (l2008): a warm wooden mallet figure over a soft drone, with a low thump (original)
    'startup-l2008'(t) { tone(hz(38), t, .5, { gain: .16, lp: 260, to: hz(33), glide: .4 }); [[62, 0], [66, .14], [69, .28], [74, .42], [73, .62], [69, .76], [74, .9]].forEach(([m, d]) => { tone(hz(m), t + d, .55, { type: 'triangle', gain: .09, verb: .45, lp: 3000 }); tone(hz(m + 19), t + d, .08, { gain: .02 }); }); pad(50, t + .1, 2.2, { gain: .035, attack: .5, verb: .8 }); pad(57, t + .1, 2.2, { gain: .03, attack: .6, verb: .8 }); },
    // Open · Activities (l2026g): a calm two-chord bloom of soft sines (original)
    'startup-l2026g'(t) { [[64, 0], [71, .02], [76, .04], [80, .06]].forEach(([m, d]) => tone(hz(m), t + d, 1.4, { gain: .06, attack: .18, verb: .8 })); [[66, .55], [73, .57], [78, .59], [81, .61]].forEach(([m, d]) => tone(hz(m), t + d, 1.8, { gain: .055, attack: .2, verb: .9 })); tone(hz(88), t + .6, .9, { gain: .02, verb: .7 }); },
    // Open · Floating Panel (l2026k): a bright glassy sweep that lands on ringing bells (original)
    'startup-l2026k'(t) { noise(t, .7, { f: 600, to: 6400, q: 2, gain: .045, attack: .35, verb: .7 }); [[72, .38], [79, .46], [84, .54], [88, .62], [91, .7]].forEach(([m, d]) => { tone(hz(m), t + d, 1.4, { gain: .07, verb: .8 }); tone(hz(m + 12), t + d, .5, { gain: .018 }); }); pad(60, t + .4, 2, { gain: .035, attack: .3, verb: .9 }); pad(67, t + .4, 2, { gain: .03, attack: .35, verb: .9 }); },
  };

  /* ---------- phone calls (calls.js). One cycle each; calls.js repeats them. All original. ---------- */
  // a soft mallet note: sine body plus a quick bright overtone
  const mallet = (m, t, g = .12, d = .38) => { tone(hz(m), t, d, { gain: g, verb: .35 }); tone(hz(m + 24), t, .09, { gain: g * .25 }); };
  // ringback heard by the caller: two short dual tones, then a pause (the cycle is 3 s)
  S.ringback = t => [0, .6].forEach(d => { tone(400, t + d, .42, { gain: .06, attack: .02, hold: .36 }); tone(450, t + d, .42, { gain: .06, attack: .02, hold: .36 }); });
  // slab phones: a bouncy mallet riff that climbs and answers itself (cycle ~2.4 s)
  S['ringtone-ios'] = t => [[79, 0], [84, .16], [88, .32], [84, .48], [86, .72], [83, .88], [79, 1.04], [81, 1.36], [79, 1.52]].forEach(([m, d]) => mallet(m, t + d, .11));
  // robot phones: plucky square-wave call and response (cycle ~2.4 s)
  S['ringtone-droid'] = t => [[69, 0], [76, .12], [74, .24], [81, .36], [69, .72], [76, .84], [78, .96], [74, 1.2]].forEach(([m, d]) => tone(hz(m), t + d, .2, { type: 'square', gain: .045, lp: 2400, verb: .3 }));
  // desktops: a gentle two-bell chime with a warm pad (cycle ~2.6 s)
  S['ringtone-desk'] = t => { [[76, 0], [83, .2], [76, .9], [81, 1.1]].forEach(([m, d]) => { tone(hz(m), t + d, .9, { gain: .09, verb: .6 }); tone(hz(m + 12), t + d, .3, { gain: .02 }); }); pad(64, t, 1.8, { gain: .025, attack: .3 }); };
  S['call-connect'] = t => { tone(880, t, .09, { gain: .1 }); tone(1320, t + .09, .14, { gain: .1, verb: .2 }); };
  S['call-end'] = t => [[660, 0], [520, .16], [392, .32]].forEach(([f, d]) => tone(f, t + d, .15, { gain: .11 }));
  S['call-wait'] = t => { tone(440, t, .2, { gain: .1, hold: .15 }); tone(440, t + .35, .2, { gain: .1, hold: .15 }); };
  S['vm-beep'] = t => tone(1000, t, .5, { gain: .12, attack: .01, hold: .42 });
  // the dual tones of a keypad: dtmf-0 … dtmf-9, dtmf-star, dtmf-hash
  '123456789*0#'.split('').forEach((k, i) => { S['dtmf-' + (k === '*' ? 'star' : k === '#' ? 'hash' : k)] = t => { tone([697, 770, 852, 941][(i / 3) | 0], t, .18, { gain: .07, hold: .12 }); tone([1209, 1336, 1477][i % 3], t, .18, { gain: .07, hold: .12 }); }; });

  /* ---------- Clear · 2026 (n2026): dry, glitchy, analog-feeling blips. All original. ---------- */
  const blip = (f, t, d, g = .05, lp = 4200) => tone(f, t, d, { type: 'square', gain: g, lp });
  S['n26-tap'] = t => { blip(1900, t, .016, .04, 5200); noise(t, .01, { type: 'highpass', f: 6500, gain: .05 }); };
  S['n26-open'] = t => { noise(t, .035, { type: 'highpass', f: 5200, gain: .05 }); tone(1100, t, .05, { type: 'triangle', to: 1700, gain: .05 }); };
  S['n26-close'] = t => { noise(t, .03, { type: 'highpass', f: 4200, gain: .045 }); tone(1500, t, .05, { type: 'triangle', to: 900, gain: .045 }); };
  S['n26-notify'] = t => { [[1568, 0], [1568, .07], [2093, .14]].forEach(([f, d]) => blip(f, t + d, .045, .055)); noise(t + .2, .07, { f: 3200, q: 7, gain: .07 }); tone(523, t + .2, .4, { type: 'triangle', gain: .08, verb: .45 }); };
  S['n26-ring'] = t => [0, .12, .24, .36, .72, .84, .96, 1.2].forEach((d, i) => { blip([880, 880, 1320, 880, 660, 660, 990, 1320][i], t + d, .08, .05, 3200); noise(t + d, .018, { type: 'highpass', f: 5200, gain: .045 }); });
  S['n26-unlock'] = t => { blip(660, t, .035, .045, 3600); blip(990, t + .05, .055, .045, 3600); noise(t + .05, .025, { f: 4200, q: 3, gain: .05 }); };
  S['n26-lock'] = t => { blip(990, t, .035, .045, 3600); blip(495, t + .05, .07, .05, 2400); };
  S['n26-scan'] = t => { tone(180, t, .32, { type: 'sawtooth', gain: .028, lp: 900, attack: .04 }); noise(t, .3, { f: 2400, to: 900, q: 4, gain: .02, attack: .05 }); };
  S['n26-charge'] = t => { tone(220, t, .5, { type: 'sawtooth', to: 880, glide: .45, gain: .045, lp: 1600, attack: .05 }); [0, .07, .14, .21].forEach((d, i) => blip(880 * (1 + i * .25), t + .5 + d, .045, .04)); };
  S['n26-shutter'] = t => { noise(t, .028, { type: 'highpass', f: 3000, gain: .2 }); for (let i = 0; i < 5; i++) noise(t + .04 + i * .018, .012, { f: 1500 + i * 900, q: 8, gain: .07 }); tone(140, t, .05, { gain: .1 }); };
  S['n26-rec'] = t => { blip(1320, t, .05, .05); blip(1320, t + .1, .05, .05); };
  S['n26-flip'] = t => { noise(t, .2, { f: 400, to: 3200, q: 1.5, gain: .055, attack: .07 }); tone(80, t + .2, .08, { gain: .12 }); noise(t + .2, .018, { type: 'highpass', f: 5000, gain: .06 }); };
  S['n26-timer'] = t => { for (let r = 0; r < 3; r++) [0, .08, .16].forEach(d => blip(1760, t + r * .42 + d, .045, .055)); };
  S['n26-glitch'] = t => { for (let i = 0; i < 7; i++) blip(300 + ((i * 7919) % 23) * 100, t + i * .022, .018, .03, 5200); };
  S['n26-boot'] = t => { [0, .05, .1, .15, .2, .25].forEach((d, i) => blip([523, 1046, 784, 1568, 1046, 2093][i], t + d, .03, .035, 5200)); [48, 55, 60, 67].forEach(m => tone(hz(m), t + .32, 1.3, { type: 'triangle', gain: .045, attack: .02, lp: 1800, verb: .5 })); noise(t + .32, .04, { type: 'highpass', f: 4000, gain: .06 }); };

  const last = {};
  function play(name, o) { // o.gain scales this one sound (the call speaker toggle uses it)
    if (!enabled || !AC) return;
    const fn = S[name]; if (!fn) return;
    if (!ctx) { if (!gestured && !(navigator.userActivation && navigator.userActivation.hasBeenActive)) return; ensure(); }
    if (!ctx) return;
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    const now = ctx.currentTime;
    // rate-limit repeats of the same sound (typing, rapid clicks) so they never pile up
    if (last[name] && now - last[name] < (name === 'keyboard' ? .03 : .06)) return;
    last[name] = now;
    const L = level() * (o && o.gain != null ? o.gain : 1); if (!L) return;
    out.gain.setValueAtTime(L, now);
    try { fn(now + .005); } catch { /* audio graph error: stay silent */ }
  }

  const HAPT = { light: 8, tap: 8, medium: 16, heavy: 28, success: [10, 50, 14], warning: [20, 60, 20], error: [26, 40, 26, 40, 26], select: 5 };
  function haptic(p) {
    if (!enabled || !navigator.vibrate || (navigator.userActivation && !navigator.userActivation.hasBeenActive)) return;
    const pat = typeof p === 'string' ? HAPT[p] || 10 : p == null ? 10 : p;
    try { navigator.vibrate(pat); } catch { /* not allowed before a gesture */ }
  }
  function setEnabled(v) {
    enabled = !!v;
    try { localStorage.setItem(KEY, JSON.stringify(enabled)); } catch { /* ignore */ }
    if (enabled) { if (gestured) ensure(); if (ctx && ctx.state === 'suspended') ctx.resume().catch(() => {}); }
    else if (ctx && ctx.state === 'running') ctx.suspend().catch(() => {});
    document.querySelectorAll('[data-sfx-toggle]').forEach(el => { if ('checked' in el && el.type === 'checkbox') el.checked = enabled; else { el.classList.toggle('on', enabled); el.setAttribute('aria-pressed', enabled); } });
    document.dispatchEvent(new CustomEvent('erroros:sfx', { detail: { enabled } }));
  }

  /* ---------- a "Sounds" tile in the desktop quick settings (rebuilt per era, so watch for rebuilds) ---------- */
  const NOTE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 18V5l11-2v13"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="17.5" cy="16" r="2.5"/></svg>';
  function addTile() {
    const tiles = document.querySelector('#qs-panel .qs-tiles');
    if (!tiles || tiles.querySelector('[data-k="sfx"]')) return;
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'qs-tile' + (enabled ? ' on' : ''); b.dataset.k = 'sfx'; b.setAttribute('data-sfx-toggle', ''); b.setAttribute('aria-pressed', enabled);
    b.innerHTML = `<span class="qs-ic">${NOTE}</span><span class="qs-label">Sounds</span>`;
    b.onclick = () => { setEnabled(!enabled); if (enabled) play('tap'); };
    tiles.append(b);
  }
  const hookQS = () => { const p = document.getElementById('qs-panel'); if (!p) return; new MutationObserver(addTile).observe(p, { childList: true }); addTile(); };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', hookQS); else hookQS();

  // subtle keyboard ticks in text fields of app windows, and a tap on phone app icons (cheap, delegated)
  addEventListener('keydown', e => { if (e.repeat || e.ctrlKey || e.metaKey || e.altKey) return; const t = e.target; if (t && (t.tagName === 'TEXTAREA' || (t.tagName === 'INPUT' && /^(text|search|)$/.test(t.type || ''))) && t.closest('.window, .p-appview')) play('keyboard'); }, true);

  // the volume "pop" after a volume slider is released, at the new level
  addEventListener('change', e => { const t = e.target; if (t && t.type === 'range' && /volume/i.test(t.getAttribute('aria-label') || '')) play('volume'); }, true);

  window.ErrorOSSfx = { play, haptic, setEnabled, get enabled() { return enabled; }, set enabled(v) { setEnabled(v); }, names: Object.keys(S) };
})();
