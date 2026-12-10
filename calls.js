/* ErrorOS calls: outgoing calls with ringback, incoming calls, call waiting and hold, and the ErrorOS Assistant,
   who answers by voice (speechSynthesis) and listens (SpeechRecognition) or reads what you type.
   Everything is simulated in this browser: nothing is dialled and nothing leaves the device.
   API: window.ErrorOSCalls = { dial(num), incoming({name, num}), simulateIncoming(), callMeBack(), hangup(), answer(), decline(), … }
   Loaded by apps.js. Uses window.ErrorOS (shell), window.ErrorOSPhoneKit (contacts, recents, canned replies) and window.ErrorOSSfx. */
(() => {
'use strict';
if (window.ErrorOSCalls) return;
const E = () => window.ErrorOS, K = () => window.ErrorOSPhoneKit;
const h = (...a) => E().h(...a);
const qs = (s, r = document) => r.querySelector(s), qsa = (s, r = document) => [...r.querySelectorAll(s)];
const sfx = (n, o) => { try { if (window.ErrorOSSfx) ErrorOSSfx.play(n, o); } catch { /* silent */ } };
const buzz = p => { try { if (window.ErrorOSSfx) ErrorOSSfx.haptic(p); } catch { /* no vibration */ } };
const pad2 = n => String(n).padStart(2, '0');
const hue = s => [...String(s)].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 360, 11);
const reduced = () => document.body.classList.contains('no-motion') || matchMedia('(prefers-reduced-motion: reduce)').matches;
const first = n => /^[\d+(]/.test(n) ? n : String(n).split(' ')[0];

/* ---------- icons (original line art) ---------- */
const V = d => `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
const PH = '<path d="M7.2 3.8l2.4-.6 1.8 4-1.6 1.4a10 10 0 0 0 4.6 4.6l1.4-1.6 4 1.8-.6 2.4c-.2 1-1.2 1.7-2.3 1.5A14 14 0 0 1 5.7 6.1c-.2-1.1.5-2.1 1.5-2.3z" class="f"/>';
const G = {
  phone: V(PH), end: V(`<g transform="rotate(135 12 12)">${PH}</g>`),
  mute: V('<rect x="9" y="3.5" width="6" height="11" rx="3"/><path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v2.5M4 4l16 16"/>'),
  keypad: V('<path d="M6 5h.01M12 5h.01M18 5h.01M6 11h.01M12 11h.01M18 11h.01M6 17h.01M12 17h.01M18 17h.01M12 22h.01" stroke-width="3.4"/>'),
  spk: V('<path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11"/>'),
  add: V('<path d="M12 5v14M5 12h14"/>'), video: V('<rect x="3" y="6.5" width="12.5" height="11" rx="2.5"/><path d="M15.5 10.5l5-3v9l-5-3z"/>'),
  people: V('<circle cx="12" cy="8.5" r="3.8"/><path d="M4.5 20c.9-3.8 3.9-5.8 7.5-5.8s6.6 2 7.5 5.8"/>'),
  hold: V('<path d="M9 6v12M15 6v12" stroke-width="2.6"/>'), swap: V('<path d="M7 7h11l-3-3M17 17H6l3 3"/>'),
  msg: V('<path d="M12 4.5c-4.7 0-8.5 3-8.5 6.9 0 2 1 3.8 2.7 5.1l-.8 3 3.3-1.6c1 .3 2.1.5 3.3.5 4.7 0 8.5-3 8.5-7S16.7 4.5 12 4.5z"/>'),
  alarm: V('<circle cx="12" cy="13" r="7"/><path d="M12 9.5V13l2.5 1.5M4.5 5.5l3-2.5M19.5 5.5l-3-2.5"/>'),
  down: V('<path d="M6 9.5l6 6 6-6"/>'), send: V('<path d="M12 19V5.5M5.5 11.5L12 5l6.5 6.5"/>'), close: V('<path d="M6 6l12 12M18 6L6 18"/>'),
  kb: V('<rect x="2.5" y="6" width="19" height="12" rx="2"/><path d="M6 10h.01M9 10h.01M12 10h.01M15 10h.01M18 10h.01M7.5 14h9" stroke-width="2.2"/>'),
  mic: V('<rect x="9" y="3.5" width="6" height="11" rx="3"/><path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v2.5"/>'),
  camoff: V('<path d="M3 3l18 18M15.5 10.5l5-3v9l-1.6-1M13 17.5H5.5a2.5 2.5 0 0 1-2.5-2.5V9a2.5 2.5 0 0 1 2.5-2.5h1"/>'),
};

/* ---------- where we are: phone screen or desktop ---------- */
const NEWEST_IOS = ['i2025', 'i2027'];
function env() {
  const b = document.body.classList, st = qs('#phonestage'), m = document.body.className.match(/\b(?:phone|era)-([a-z]?\d{4})\b/);
  const id = m ? m[1] : '';
  if (b.contains('mode-phone') && st && !st.hidden) { const screen = qs('.screen', st); if (screen) return { fam: b.contains('phone-ios') ? 'ios' : 'droid', id, host: screen, phone: true }; }
  return { fam: 'desk', id, host: document.body, phone: false, mac: b.contains('mac') };
}
const isLocked = () => { const l = qs('#phonestage:not([hidden]) .p-lock'); return !!(l && !l.classList.contains('gone')); };
const openApp = (id, arg) => { const e = E(), ev = env(); try { if (ev.phone) e.Phone.open(id, arg); else e.Desk.open(id, arg); } catch { /* app missing */ } };
const toast = m => { try { E().toast(m); } catch { /* shell not ready */ } };

/* ---------- state ---------- */
let line = null, held = null, offer = null, root = null, pill = null, sheet = null, open = false, panel = null, iv = 0, lastKey = '', wake = null, seq = 0, calledBack = false;
const S = { muted: false, spk: false, video: false };
const later = (c, ms, fn) => { c.timers.push(setTimeout(() => { if (!c.dead) fn(); }, ms)); };
function mkCall(num, name, dir) {
  const k = K(), n = String(num);
  return { id: ++seq, num: n, name: name || k.nameFor(n) || k.fmtNum(n), dir, state: '', ai: k.digits(n) === '5550100', t0: 0, timers: [], caps: [], dtmf: '', draft: '' };
}
const dur = c => c && c.t0 ? Math.max(0, (Date.now() - c.t0) / 1000) : 0;
const fmtDur = (s, fam) => fam === 'ios' ? `${(s / 60) | 0}:${pad2((s | 0) % 60)}` : `${pad2((s / 60) | 0)}:${pad2((s | 0) % 60)}`;

/* ---------- ring loops ---------- */
function loop(c, name, every, gain, vib) {
  stopLoop(c);
  const go = () => { if (c.dead) return stopLoop(c); sfx(name, { gain: gain ? gain() : 1 }); if (vib) buzz(vib); };
  go(); c.loop = setInterval(go, every);
}
function stopLoop(c) { if (c && c.loop) { clearInterval(c.loop); c.loop = 0; try { if (navigator.vibrate) navigator.vibrate(0); } catch { /* fine */ } } }
const ringtone = c => { const f = env().fam; loop(c, 'ringtone-' + f, f === 'desk' ? 2600 : 2400, null, f === 'desk' ? null : [380, 180, 380]); };

/* ---------- speech out ---------- */
const synth = window.speechSynthesis;
let voice = null;
function pickVoice() {
  if (!synth) return null;
  const vs = synth.getVoices() || [], lang = (navigator.language || 'en-US').slice(0, 2).toLowerCase();
  const ok = v => v.lang && v.lang.toLowerCase().startsWith(lang);
  return vs.find(v => ok(v) && v.localService) || vs.find(ok) || vs.find(v => /^en/i.test(v.lang)) || null;
}
if (synth && synth.addEventListener) { synth.addEventListener('voiceschanged', () => { voice = pickVoice(); }); try { synth.getVoices(); } catch { /* fine */ } }
function unlockSpeech() { // iOS needs the first utterance inside a tap
  try { if (synth && window.SpeechSynthesisUtterance && !unlockSpeech.done) { const u = new SpeechSynthesisUtterance(' '); u.volume = 0; synth.speak(u); unlockSpeech.done = true; } } catch { /* no speech */ }
}
function speak(text, o = {}) {
  let done = false, t = 0;
  const fin = () => { if (done) return; done = true; clearTimeout(t); if (o.onend) o.onend(); };
  const clean = String(text).replace(/\p{Extended_Pictographic}|️|[“”]/gu, '').trim();
  if (synth && clean && window.SpeechSynthesisUtterance && synth.getVoices().length) {
    try {
      const u = new SpeechSynthesisUtterance(clean);
      voice = voice || pickVoice(); if (voice) u.voice = voice;
      u.rate = o.rate || 1.03; u.pitch = o.pitch || 1; u.volume = S.spk ? 1 : .7;
      u.onstart = () => { clearTimeout(t); t = setTimeout(fin, 6000 + clean.length * 110); };
      u.onend = u.onerror = fin;
      synth.cancel(); synth.speak(u);
      t = setTimeout(fin, 2200 + clean.length * 75); // never started (blocked or no audio): carry on
      return fin;
    } catch { /* fall through */ }
  }
  t = setTimeout(fin, 500 + clean.length * 38); // no voice here: give people time to read the caption
  return fin;
}
const hush = () => { try { if (synth) synth.cancel(); } catch { /* fine */ } };

/* ---------- speech in ---------- */
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
function listen(c) {
  if (!c || !c.ai || c.dead || c !== line || c.state !== 'active' || c.held || S.muted || c.speaking || !SR || c.noSR || c.rec) { hint(c); return; }
  let r; try { r = new SR(); } catch { c.noSR = true; paint(); return; }
  r.lang = navigator.language || 'en-US'; r.interimResults = true; r.continuous = false; r.maxAlternatives = 1;
  const t0 = Date.now();
  r.onresult = e => {
    let fin = '', tmp = '';
    for (let i = e.resultIndex; i < e.results.length; i++) { const x = e.results[i]; if (x.isFinal) fin += x[0].transcript; else tmp += x[0].transcript; }
    interim(c, fin ? '' : tmp); if (fin.trim()) hear(c, fin);
  };
  r.onerror = e => { if (/not-allowed|service-not-allowed|network|audio-capture|language-not-supported/.test(e.error)) { c.noSR = true; c.rec = null; paint(); } };
  r.onend = () => {
    if (c.rec !== r) return; c.rec = null;
    c.fast = Date.now() - t0 < 1500 ? (c.fast || 0) + 1 : 0;
    if (c.fast > 3) { c.noSR = true; paint(); return; }
    if (!c.speaking && !c.dead) setTimeout(() => listen(c), 250);
    hint(c);
  };
  try { r.start(); c.rec = r; } catch { c.noSR = true; paint(); return; }
  hint(c);
}
function stopListen(c) { if (c && c.rec) { const r = c.rec; c.rec = null; try { r.abort(); } catch { /* ended */ } } }

/* ---------- captions ---------- */
function cap(c, who, text) { c.caps.push({ who, text }); if (c.caps.length > 8) c.caps.shift(); drawCaps(c); }
function drawCaps(c) {
  if (!root || c !== line) return;
  const box = qs('.cl-caps', root); if (!box) { if (c.caps.length && c.state !== 'ended') paint(); return; }
  const nm = c.ai ? 'Assistant' : first(c.name);
  box.replaceChildren(...c.caps.slice(-3).map(x => h('p', { class: 'cl-cap ' + x.who }, h('b', {}, x.who === 'me' ? 'You' : nm), ' ', x.text)));
  if (c.interim) box.append(h('p', { class: 'cl-cap me tmp' }, h('b', {}, 'You'), ' ', c.interim));
}
function interim(c, t) { c.interim = t; drawCaps(c); }
function hint(c) {
  if (!root || !c || c !== line) return;
  const el = qs('.cl-hear', root); if (!el) return;
  const typed = !SR || c.noSR;
  el.textContent = c.state !== 'active' || !c.ai ? '' : c.held ? 'On hold' : c.speaking ? 'Speaking…' : S.muted ? (typed ? 'Muted · typing still works' : 'Muted: the assistant can’t hear you') : c.rec ? 'Listening… just talk' : typed ? 'Type to talk' : '';
  el.classList.toggle('on', !!c.rec);
}

/* ---------- the assistant ---------- */
const JOKES = ['Why did the computer go to the doctor? It had a virus. Don’t worry, it’s fine now.', 'I told my phone a joke about memory. It forgot to laugh.', 'Why was the smartphone wearing glasses? It lost its contacts.'];
function brain(q) {
  const e = E(), k = K(), s = q.toLowerCase().replace(/[.!?,]/g, ' ').replace(/\s+/g, ' ').trim();
  if (/\b(bye|goodbye|good bye|hang up|that'?s all|end (the )?call|see you)\b/.test(s)) return { say: 'Okay. Talk soon, bye!', act: c => hangup(c) };
  if (/\bcall me\b/.test(s)) return { say: 'Sure. I’ll hang up and call you right back.', act: c => { hangup(c); setTimeout(() => incoming(k.ASSIST, { greet: 'back' }), 3500); } };
  // switch era: a year, a family or an era's name
  const ERAS = (e.ERAS || []).filter(x => !x.custom);
  const yr = s.match(/\b(19[89]\d|20[0-3]\d)\b/), verb = /\b(switch|change|go|take|move|set|use|try|jump|show)\b/.test(s);
  const famWant = /\b(android|robot)\b/.test(s) ? x => x.kind === 'phone' && x.os === 'a' : /\b(iphone|ios|slab)\b/.test(s) ? x => x.kind === 'phone' && x.os === 'i'
    : /\bmac\b/.test(s) ? x => x.kind === 'desk' && x.mac : /\b(windows|pc)\b/.test(s) ? x => x.kind === 'desk' && !x.mac : /\bdesktop\b/.test(s) ? x => x.kind === 'desk' : /\b(phone|mobile)\b/.test(s) && /\bera\b|\bswitch|\bchange/.test(s) ? x => x.kind === 'phone' : null;
  const byName = ERAS.find(x => { const p = x.name.toLowerCase().split(' · ').pop(); return p.length > 3 && new RegExp('\\b' + p + '\\b').test(s); });
  if (verb && (yr || famWant || byName || /\bera\b/.test(s))) {
    let pool = ERAS.filter(famWant || (() => true)), pick = byName && (!famWant || famWant(byName)) ? byName : null;
    if (!pick && yr) { const y = +yr[1], cur = ERAS.find(x => x.id === env().id); if (!famWant && cur) { const same = pool.filter(x => x.kind === cur.kind); if (same.some(x => +x.year === y)) pool = same; }
      pick = pool.slice().sort((a, b) => Math.abs(+a.year - y) - Math.abs(+b.year - y))[0]; }
    if (!pick && famWant) pick = pool.slice().sort((a, b) => +b.year - +a.year)[0];
    if (!pick) return { say: 'Which era? For example, say “switch to 1995”, or “switch to the 2014 robot phone”.' };
    if (pick.id === env().id) return { say: `You’re already in ${pick.name.replace(' · ', ' ')}, ${pick.year}.` };
    return { say: `Switching to ${pick.name.replace(' · ', ' ')}, ${pick.year}. I’ll stay on the line.`, act: c => { minimise(); e.start(pick.id); setTimeout(() => listen(c), 1800); } };
  }
  // open an app
  const om = s.match(/\b(?:open|launch|start|run|show me|show|bring up|go to)\s+(?:the |my |up |me )*([a-z][a-z ]{1,30})/);
  if (om) {
    const want = om[1].trim(), APPS = e.APPS || {};
    const SYN = { notes: 'notepad', note: 'notepad', calculator: 'calc', texts: 'messages', text: 'messages', sms: 'messages', email: 'mail', web: 'browser', internet: 'browser', minesweeper: 'mines', photo: 'photos', pictures: 'photos', gallery: 'photos', map: 'maps', song: 'music', songs: 'music', forecast: 'weather', alarm: 'clock', timer: 'clock', bin: 'trash', dialer: 'phone' };
    const w0 = want.split(' ')[0], id = SYN[w0] || Object.keys(APPS).find(x => x === w0 || APPS[x].name.toLowerCase() === w0 || want.startsWith(APPS[x].name.toLowerCase()));
    if (id && APPS[id]) return { say: `Opening ${APPS[id].name}.`, act: c => { minimise(); openApp(id); listen(c); } };
    return { say: `I couldn’t find an app called ${want}. Try Notepad, Weather, Music, Maps or Camera.` };
  }
  if (/\b(what time|the time|time is it|time now)\b/.test(s)) return { say: 'It’s ' + new Date().toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' }) + '.' };
  if (/\b(date|what day|today)\b/.test(s) && !/weather/.test(s)) return { say: 'Today is ' + new Date().toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' }) + '.' };
  if (/\b(weather|temperature|forecast|rain|raining|sunny|cold|hot|warm|umbrella)\b/.test(s)) {
    const w = E().store.get('apps.wxLast', null);
    if (w && Date.now() - w.t < 3 * 36e5) return { say: `In ${w.place} it’s ${w.temp} and ${String(w.cond).toLowerCase()}. Today’s high is ${w.hi}, and the low is ${w.lo}.` };
    return { say: 'I don’t have a fresh forecast yet, so I’m opening Weather for you.', act: c => { minimise(); openApp('weather'); listen(c); } };
  }
  if (/\b(joke|funny|laugh)\b/.test(s)) return { say: JOKES[(Math.random() * JOKES.length) | 0] };
  if (/\b(who are you|your name|what are you)\b/.test(s)) return { say: 'I’m the ErrorOS assistant. I live in this browser, so I work offline. I can open apps, switch eras, and tell you the time or the weather.' };
  if (/^(hi|hello|hey|yo|hiya|good (morning|afternoon|evening))\b/.test(s)) return { say: 'Hi! You can ask me to open an app, switch era, or tell you the time or the weather.' };
  if (/\b(what can you do|help)\b/.test(s)) return { say: 'Try: “open Notepad”, “switch to 2001”, “what time is it?”, “what’s the weather?”, or “call me”.' };
  return { say: k.botReply(q).replace(/\p{Extended_Pictographic}|️/gu, '').trim() };
}
function aiSay(c, text, then) {
  if (c.dead) return;
  cap(c, 'ai', text); stopListen(c); c.speaking = true; hint(c);
  speak(text, { onend: () => { c.speaking = false; if (c.dead) return; if (then) then(c); else listen(c); hint(c); } });
}
function hear(c, text) {
  text = String(text).trim().slice(0, 200);
  if (!text || !c || c.dead || c.state !== 'active') return;
  stopListen(c); interim(c, ''); cap(c, 'me', text);
  if (c.held) return;
  if (!c.ai) { later(c, 700, () => { cap(c, 'them', ['Ha, yes!', 'Totally.', 'Sounds good to me.', 'Mm-hmm.', 'Oh really?'][(Math.random() * 5) | 0]); }); return; }
  const r = brain(text);
  c.speaking = true; hint(c);
  later(c, 420, () => aiSay(c, r.say, r.act));
}

/* ---------- outgoing ---------- */
function pickOutcome() { const r = Math.random(); return r < .72 ? 'answer' : r < .87 ? 'voicemail' : 'noanswer'; }
function dial(num, o = {}) {
  const k = K(); if (!k || !num || !k.digits(num)) return;
  if (line && line.state === 'ended') { line = null; }
  if (offer && !line) { open = true; paint(); return; }
  if (line && !o.add) { open = true; panel = null; paint(); return; }
  if (line && o.add) { if (held) return; line.held = true; stopListen(line); hush(); held = line; line = null; }
  unlockSpeech();
  const c = mkCall(num, o.name, 'out'), out = o.outcome || API.nextOutcome || (c.ai ? 'answer' : pickOutcome());
  API.nextOutcome = null;
  c.state = 'calling'; line = c; open = true; panel = null; S.video = false;
  sfx('tap'); buzz(8); paint(); wakeOn();
  later(c, 1100, () => { c.state = 'ringing'; paint(); loop(c, 'ringback', 3000, () => (S.spk ? 1 : .5)); });
  const ringFor = c.ai ? 1900 : out === 'noanswer' ? 8500 : 2000 + Math.random() * 3000;
  later(c, 1100 + ringFor, () => { stopLoop(c); if (out === 'answer') connect(c); else if (out === 'voicemail') voicemail(c); else noAnswer(c); });
}
function connect(c) {
  c.state = 'active'; c.t0 = Date.now(); stopLoop(c);
  sfx('call-connect'); buzz(14); wakeOn(); paint();
  if (c.ai) later(c, 450, () => aiSay(c, c.dir === 'in' ? 'Hi, it’s the ErrorOS assistant, calling you back like you asked. What can I do for you?' : 'Hi, this is the ErrorOS assistant. How can I help?'));
  else {
    const p = .9 + (hue(c.name) % 30) / 100;
    const line1 = c.dir === 'out' ? 'Hello?' : c.greet === 'msg' ? 'Hey! I just saw your message, so I thought I’d call.' : `Hi, it’s ${first(c.name)}! Got a minute?`;
    later(c, 500, () => { cap(c, 'them', line1); speak(line1, { pitch: p }); });
    if (c.dir === 'out') later(c, 2600, () => { const t = `Oh hi! Good to hear from you.`; cap(c, 'them', t); speak(t, { pitch: p }); });
  }
}
function voicemail(c) {
  c.state = 'voicemail'; c.vm = true; paint();
  const msg = /^[\d+(]/.test(c.name) ? `The number ${c.name} is not available. Please leave a message after the tone.` : `Hi, you’ve reached ${first(c.name)}. I can’t take your call right now, so leave a message after the tone.`;
  cap(c, 'them', msg);
  speak(msg, { pitch: .9 + (hue(c.name) % 30) / 100, onend: () => {
    if (c.dead) return; sfx('vm-beep'); buzz(20);
    c.state = 'recording'; c.t0 = Date.now(); paint(); later(c, 60000, () => hangup(c));
  } });
}
function noAnswer(c) { c.state = 'failed'; sfx('call-end'); buzz([20, 60, 20]); paint(); later(c, 9000, () => hangup(c, { quiet: true })); }

/* ---------- incoming ---------- */
function incoming(who, o = {}) {
  const k = K(); if (!k) return false;
  if (offer) return false;
  if (line && line.state === 'ended') line = null;
  const num = typeof who === 'string' ? who : who.num, c = mkCall(num, typeof who === 'string' ? '' : who.name, 'in');
  c.state = 'incoming'; c.greet = o.greet; offer = c; c.expanded = false;
  if (line) { c.waiting = true; loop(c, 'call-wait', 3500, null, [60, 90, 60]); later(c, 18000, () => missed(c)); paint(); return true; }
  open = true; panel = null; ringtone(c); later(c, 22000, () => missed(c)); paint(); wakeOn();
  return true;
}
function answer(c, mode) {
  if (!c || offer !== c) return;
  offer = null; stopLoop(c); unlockSpeech();
  if (line && line.state !== 'ended') {
    if (mode === 'end') { const old = line; line = null; finish(old); }
    else { line.held = true; stopListen(line); hush(); held = line; line = null; }
  }
  line = c; c.waiting = false; open = true; panel = null; S.video = false;
  connect(c);
}
function decline(c, o = {}) {
  if (!c || offer !== c) return;
  offer = null; c.declined = true; finish(c);
  if (!o.silent) { sfx('call-end'); buzz([20, 60, 20]); }
  if (line) { paint(); return; }
  paint();
  if (!o.silent) afterDecline(c);
}
function missed(c) {
  if (offer !== c) return;
  offer = null; c.missed = true; finish(c); paint();
  note('Missed call', c.name, () => openApp('phone', ':recents'));
}

/* ---------- ending ---------- */
function finish(c) {
  if (c.dead) return;
  c.dead = true; c.timers.forEach(clearTimeout); stopLoop(c); stopListen(c); if (c === line || c.ai) hush();
  const k = K();
  if (k && !c.logged) {
    c.logged = true;
    const type = c.dir === 'out' ? 'out' : c.missed || c.declined ? 'missed' : 'in';
    k.addRecent(Object.assign({ num: c.num, t: Date.now() - dur(c) * 1000, type, dur: Math.round(dur(c)) }, c.vm ? { vm: true } : {}, c.declined ? { declined: true } : {}));
  }
  if (!line && !held && !offer) { wakeOff(); S.muted = S.spk = S.video = false; }
}
function hangup(c = line, o = {}) {
  if (!c || c.dead) { if (c && c === line && c.state === 'ended') { line = null; paint(); } return; }
  const wasLive = c.state === 'active' || c.state === 'recording';
  if (c === held) { held = null; finish(c); paint(); return; }
  if (c === line && held) { finish(c); line = held; held = null; line.held = false; if (!o.quiet) { sfx('call-end'); buzz([18, 50, 18]); } paint(); listen(line); return; }
  const secs = dur(c);
  finish(c);
  if (c !== line) { paint(); return; }
  if (!o.quiet) { sfx('call-end'); buzz(wasLive ? [18, 50, 18] : 12); }
  if (o.quiet) { line = null; paint(); return; }
  c.state = 'ended'; c.endSecs = secs; panel = null; paint();
  setTimeout(() => { if (line === c) { line = null; if (offer) { open = true; stopLoop(offer); offer.waiting = false; ringtone(offer); } paint(); } }, reduced() ? 350 : 1000);
}

/* ---------- in-call actions ---------- */
function toggleMute() { S.muted = !S.muted; buzz(8); sfx('tap'); if (line) { if (S.muted) stopListen(line); else listen(line); } paint(); }
function toggleSpk() { S.spk = !S.spk; buzz(8); sfx('tap', { gain: S.spk ? 1.3 : .7 }); paint(); }
function toggleVideo() { S.video = !S.video; buzz(8); paint(); }
function toggleHold() {
  if (!line || line.state !== 'active') return;
  line.held = !line.held; buzz(10); sfx('tap');
  if (line.held) { stopListen(line); hush(); cap(line, 'sys', 'Call on hold'); } else { cap(line, 'sys', 'Call resumed'); listen(line); }
  paint();
}
function swap() { if (!held || !line) return; const a = line; stopListen(a); hush(); a.held = true; line = held; held = a; line.held = false; buzz(10); paint(); listen(line); }
function minimise() { if (!line) return; open = false; panel = null; paint(); }
function show() { if (!line && !offer) return; open = true; paint(); }
function press(k) {
  if (!line) return;
  line.dtmf = (line.dtmf + k).slice(-24);
  sfx('dtmf-' + (k === '*' ? 'star' : k === '#' ? 'hash' : k), { gain: S.spk ? 1 : .7 });
  const d = root && qs('.cl-dtmf', root); if (d) d.textContent = line.dtmf;
}

/* ---------- after a decline: remind me / message ---------- */
const REPLIES = ['Can’t talk right now. What’s up?', 'I’ll call you back later.', 'I’m on my way.', 'Sorry, I’m in a meeting.'];
function sendReply(c, text) { const k = K(); k.sendMessage(c.ai ? 'ErrorOS' : c.name, text); toast('Message sent to ' + c.name); }
function remind(c, ms) {
  toast(ms >= 36e5 ? 'I’ll remind you to call ' + first(c.name) + ' in 1 hour' : 'I’ll remind you in 1 minute');
  setTimeout(() => note('Reminder', 'Call ' + c.name, () => dial(c.num)), ms);
}
function replyList(c, done) {
  return h('div', { class: 'cl-replies', role: 'menu' },
    REPLIES.map(t => h('button', { type: 'button', role: 'menuitem', onclick: e => { e.stopPropagation(); done(); sendReply(c, t); } }, t)),
    h('button', { type: 'button', role: 'menuitem', onclick: e => { e.stopPropagation(); done(); openApp('messages', c.ai ? 'ErrorOS' : c.name); } }, 'Custom…'),
    h('button', { type: 'button', class: 'cl-cancel', onclick: e => { e.stopPropagation(); panel = null; if (sheet && sheet._c === c) drawSheet(c); else paint(); } }, 'Cancel'));
}
function afterDecline(c) {
  closeSheet();
  const ev = env();
  sheet = h('div', { class: `cl-sheet cl-${ev.fam} cl-e${ev.id}`, role: 'dialog', 'aria-label': 'Declined call', onpointerdown: e => e.stopPropagation() });
  sheet._c = c; drawSheet(c);
  ev.host.append(sheet);
  sheet._t = setTimeout(closeSheet, 8000);
}
function drawSheet(c, mode) {
  if (!sheet) return;
  clearTimeout(sheet._t); sheet._t = setTimeout(closeSheet, mode ? 15000 : 8000);
  sheet.replaceChildren(h('div', { class: 'cl-sh-head' }, K().avatar(c.name), h('span', {}, h('b', {}, 'Declined'), h('small', {}, c.name)),
    h('button', { type: 'button', class: 'cl-x', 'aria-label': 'Close', html: G.close, onclick: closeSheet })),
  mode === 'msg' ? replyList(c, closeSheet)
    : h('div', { class: 'cl-sh-acts' },
      h('button', { type: 'button', html: G.alarm, onclick: () => { closeSheet(); remind(c, 36e5); } }, h('span', {}, 'Remind me')),
      h('button', { type: 'button', html: G.msg, onclick: () => drawSheet(c, 'msg') }, h('span', {}, 'Message'))));
}
function closeSheet() { if (sheet) { clearTimeout(sheet._t); sheet.remove(); sheet = null; } }

/* ---------- notifications (missed call, reminders) ---------- */
function note(title, text, go) {
  const e = E(); if (!e) return;
  toast(title + ' · ' + text);
  const ic = (e.ICON && e.ICON.phone) || G.phone, ev = env();
  if (ev.phone) {
    const mk = () => { const b = h('button', { class: 'p-notif cl-pn', type: 'button', html: `<span class="pn-ic">${ic}</span>` },
      h('span', { class: 'pn-body' }, h('span', { class: 'pn-head' }, h('small', { class: 'pn-app' }, 'Phone'), h('small', { class: 'pn-when' }, 'now')), h('b', {}, title), h('span', { class: 'pn-text' }, text)));
      b.onclick = () => { b.remove(); try { if (isLocked()) e.Phone.unlock(); } catch { /* fine */ } go(); }; return b; };
    qsa('.p-notifs', ev.host).forEach(l => { const t = qs('.pn-title', l); if (t) t.after(mk()); else l.prepend(mk()); });
    qsa('.p-lock-notifs', ev.host).forEach(l => l.prepend(mk()));
  } else {
    const mk = () => { const c = h('div', { class: 'notif-card cl-nc', html: `<span class="nc-ic">${ic}</span>` }, h('div', { class: 'nc-body' }, h('small', {}, 'Phone'), h('b', {}, title), h('span', {}, text)),
      h('button', { type: 'button', class: 'nc-x', 'aria-label': 'Dismiss', html: G.close, onclick: ev2 => { ev2.stopPropagation(); c.remove(); } }));
      c.onclick = () => { try { e.Desk.closeFlyouts(); } catch { /* fine */ } c.remove(); go(); }; return c; };
    qsa('.qs-notifs, .cal-notifs').forEach(l => { const hd = qs('.qs-nhead', l); if (hd) hd.after(mk()); else l.prepend(mk()); });
  }
  sfx('notify'); buzz([30, 80, 30]);
}

/* ---------- screen awake while a call is on ---------- */
async function wakeOn() { try { if (!wake && navigator.wakeLock && document.visibilityState === 'visible') { wake = 1; wake = await navigator.wakeLock.request('screen'); } } catch { wake = null; } }
function wakeOff() { try { if (wake && wake.release) wake.release(); } catch { /* fine */ } wake = null; }

/* =============================== VIEWS =============================== */
function btn(cls, label, icon, fn, o = {}) {
  return h('button', { class: 'cl-b ' + cls + (o.on ? ' on' : ''), type: 'button', 'aria-label': o.aria || label, title: o.title || null, 'aria-pressed': o.on == null ? null : String(!!o.on), disabled: o.off ? true : null,
    onclick: e => { e.stopPropagation(); fn(e); } }, h('span', { class: 'cl-bi', html: icon }), o.text === false ? null : h('span', { class: 'cl-bl' }, o.text || label));
}
const av = (name, cls = '') => { const a = K().avatar(name); a.classList.add('cl-av'); if (cls) a.classList.add(cls); if (/^erroros/i.test(name)) { a.classList.add('cl-ai'); a.innerHTML = '<i></i>'; } return a; };
function status(c, fam) {
  const ios = fam === 'ios', old = ios && !NEWEST_IOS.includes(env().id);
  switch (c.state) {
    case 'calling': return ios ? (old ? 'calling mobile…' : 'Calling mobile…') : 'Calling…';
    case 'ringing': return ios ? (old ? 'ringing…' : 'Ringing…') : 'Ringing…';
    case 'voicemail': return 'Voicemail';
    case 'recording': return '● Recording · ' + fmtDur(dur(c), fam);
    case 'failed': return ios ? 'Call Failed · No answer' : 'No answer';
    case 'ended': return 'Call ended' + (c.endSecs ? ' · ' + fmtDur(c.endSecs, fam) : '');
    case 'active': return c.held ? 'On hold' : fmtDur(dur(c), fam);
    default: return '';
  }
}
const kindLabel = c => c.ai ? 'ErrorOS Assistant · 555-0100' : /^[\d+(]/.test(c.name) ? 'Unknown number' : 'mobile · ' + K().fmtNum(c.num);

function keypadPanel(ev) {
  const KEYS = [['1', ''], ['2', 'ABC'], ['3', 'DEF'], ['4', 'GHI'], ['5', 'JKL'], ['6', 'MNO'], ['7', 'PQRS'], ['8', 'TUV'], ['9', 'WXYZ'], ['*', ''], ['0', '+'], ['#', '']];
  return h('div', { class: 'cl-kp-panel' }, h('div', { class: 'cl-dtmf', 'aria-live': 'polite' }, line.dtmf),
    h('div', { class: 'cl-keys' }, KEYS.map(([k, s]) => h('button', { class: 'cl-key', type: 'button', 'aria-label': k, onclick: e => { e.stopPropagation(); press(k); } }, h('b', {}, k), h('small', {}, s || ' ')))));
}
function pickPanel(mode) {
  const busy = [line && K().digits(line.num), held && K().digits(held.num)];
  const cs = K().contacts().filter(c => !busy.includes(K().digits(c.num)));
  return h('div', { class: 'cl-pick' }, h('div', { class: 'cl-pick-head' }, h('b', {}, mode === 'contacts' ? 'Contacts' : 'Add call'), h('button', { type: 'button', class: 'cl-link', onclick: e => { e.stopPropagation(); panel = null; paint(); } }, 'Cancel')),
    h('div', { class: 'cl-pick-list' }, cs.map(c => h('button', { type: 'button', onclick: e => { e.stopPropagation(); dial(c.num, { add: true }); } }, K().avatar(c.name), h('span', {}, h('b', {}, c.name), h('small', {}, mode === 'contacts' ? 'Tap to add to this call' : c.num))))));
}
function talkBits(c) {
  if (!(c.ai || c.caps.length) || c.state === 'ended') return [];
  const typed = c.ai && c.state === 'active' && (!SR || c.noSR || c.typing);
  const inp = h('input', { class: 'cl-in', type: 'text', placeholder: 'Type to talk', 'aria-label': 'Type to talk to ' + c.name, autocomplete: 'off', enterkeyhint: 'send', value: c.draft || '', maxlength: 200 });
  inp.addEventListener('input', () => { c.draft = inp.value; });
  inp.addEventListener('keydown', e => e.stopPropagation());
  const form = typed ? h('form', { class: 'cl-type', onsubmit: e => { e.preventDefault(); const t = inp.value.trim(); if (!t) return; inp.value = c.draft = ''; hear(c, t); } },
    inp, h('button', { class: 'cl-send', type: 'submit', 'aria-label': 'Say it', html: G.send })) : null;
  const tgl = c.ai && SR && !c.noSR && c.state === 'active' ? h('button', { type: 'button', class: 'cl-link cl-kbt', html: c.typing ? G.mic : G.kb, onclick: e => { e.stopPropagation(); c.typing = !c.typing; paint(); if (c.typing) setTimeout(() => { const i = root && qs('.cl-in', root); if (i) i.focus({ preventScroll: true }); }, 30); } }, c.typing ? 'Talk instead' : 'Type instead') : null;
  if (form) setTimeout(() => { const i = root && qs('.cl-in', root); if (i && open && env().fam === 'desk') i.focus({ preventScroll: true }); }, 30);
  return [h('div', { class: 'cl-talk' }, h('div', { class: 'cl-caps', 'aria-live': 'polite' }), h('div', { class: 'cl-hear' }), form, tgl)];
}
function waitBits(ev) {
  const bits = [];
  if (held) bits.push(h('button', { type: 'button', class: 'cl-heldbar', onclick: e => { e.stopPropagation(); swap(); } }, h('span', { class: 'cl-dot' }), h('b', {}, held.name), h('small', {}, 'On hold · tap to swap')));
  if (offer && line) {
    const o = offer;
    bits.push(h('div', { class: 'cl-wait', role: 'alert' }, av(o.name), h('span', { class: 'cl-wt' }, h('b', {}, o.name), h('small', {}, 'is calling…')),
      h('div', { class: 'cl-wbtns' },
        h('button', { type: 'button', class: 'r', onclick: e => { e.stopPropagation(); answer(o, 'end'); } }, 'End & Accept'),
        h('button', { type: 'button', class: 'g', onclick: e => { e.stopPropagation(); answer(o, 'hold'); } }, 'Hold & Accept'),
        h('button', { type: 'button', onclick: e => { e.stopPropagation(); decline(o); } }, 'Decline'))));
  }
  return bits;
}

/* ----- the call screen ----- */
function callView(ev, c) {
  const fam = ev.fam, ios = fam === 'ios', droid = fam === 'droid', live = c.state === 'active';
  const lc = ios && !NEWEST_IOS.includes(ev.id) ? s => s.toLowerCase() : s => s;
  const st = h('div', { class: 'cl-st', 'data-st': '' }, status(c, fam));
  const name = h('div', { class: 'cl-name' }, c.name);
  if (c.state === 'failed') {
    return [h('div', { class: 'cl-bg' }), h('div', { class: 'cl-head' }, av(c.name, 'big'), name, st),
      h('div', { class: 'cl-fail' },
        btn('cl-cancel2', 'Cancel', G.close, () => hangup(c, { quiet: true })),
        btn('cl-again', 'Call again', G.phone, () => { hangup(c, { quiet: true }); dial(c.num); }),
        btn('cl-msgb', 'Message', G.msg, () => { hangup(c, { quiet: true }); openApp('messages', c.ai ? 'ErrorOS' : c.name); }))];
  }
  const mute = btn('cl-mute', lc('Mute'), G.mute, toggleMute, { on: S.muted, title: ios ? 'Mute (press and hold to put the call on hold)' : null });
  if (ios) { let lp = 0, did = false; mute.addEventListener('pointerdown', () => { did = false; lp = setTimeout(() => { did = true; toggleHold(); }, 600); }); ['pointerup', 'pointerleave', 'pointercancel'].forEach(t => mute.addEventListener(t, () => clearTimeout(lp)));
    mute.addEventListener('click', e => { if (did) { did = false; e.stopImmediatePropagation(); } }, true); }
  const kp = btn('cl-kp', lc('Keypad'), G.keypad, () => { panel = 'keypad'; paint(); });
  const spk = btn('cl-spk', lc('Speaker'), G.spk, toggleSpk, { on: S.spk });
  const add = held ? btn('cl-swap', lc('Swap'), G.swap, swap) : btn('cl-add', lc(droid ? 'Add call' : 'Add Call'), G.add, () => { panel = 'pick'; paint(); }, { off: !live });
  const vid = btn('cl-vid', ios ? lc('Video') : 'Video call', G.video, toggleVideo, { on: S.video, off: !live });
  const ppl = btn('cl-ppl', lc('Contacts'), G.people, () => { panel = 'contacts'; paint(); });
  const hold = btn('cl-hold', 'Hold', G.hold, toggleHold, { on: c.held, off: !live, text: c.held ? 'Resume' : 'Hold' });
  const endB = h('button', { class: 'cl-end', type: 'button', 'aria-label': 'End call', html: G.end, onclick: e => { e.stopPropagation(); hangup(c); } });
  const hide = h('button', { class: 'cl-min', type: 'button', 'aria-label': 'Back to apps (the call continues)', title: 'Back to apps (the call continues)', html: G.down, onclick: e => { e.stopPropagation(); minimise(); } });
  const top = h('div', { class: 'cl-top' }, hide, ios && live ? h('button', { class: 'cl-holdtxt' + (c.held ? ' on' : ''), type: 'button', onclick: e => { e.stopPropagation(); toggleHold(); } }, c.held ? 'Resume' : 'Hold') : null);
  let grid;
  if (panel === 'keypad') grid = [keypadPanel(ev)];
  else if (panel === 'pick' || panel === 'contacts') grid = [pickPanel(panel)];
  else grid = [h('div', { class: 'cl-grid' }, fam === 'desk' ? [mute, kp, spk, hold, add] : droid ? [mute, kp, spk, add, hold, vid] : [mute, kp, spk, add, vid, ppl])];
  const foot = h('div', { class: 'cl-foot' }, h('span'), endB, panel ? h('button', { class: 'cl-link cl-hide', type: 'button', onclick: e => { e.stopPropagation(); panel = null; paint(); } }, ios ? lc('Hide') : 'Close') : h('span'));
  const video = S.video && live ? h('div', { class: 'cl-vself', 'aria-label': 'Your camera (simulated, off)', html: G.camoff }, h('small', {}, 'You')) : null;
  if (fam === 'desk') {
    return [h('div', { class: 'cl-dhead' }, av(c.name), h('span', { class: 'cl-dt' }, name, st), hide),
      ...waitBits(ev), ...talkBits(c), ...grid, foot, c.ai ? null : h('p', { class: 'cl-note' }, 'A simulated call: nothing is dialled.')];
  }
  return [h('div', { class: 'cl-bg' }), video, top, ...waitBits(ev),
    h('div', { class: 'cl-head' }, ios && NEWEST_IOS.includes(ev.id) ? av(c.name, 'big') : null, ios && NEWEST_IOS.includes(ev.id) ? h('div', { class: 'cl-sub' }, st) : null, name, ios && NEWEST_IOS.includes(ev.id) ? null : st, droid ? h('div', { class: 'cl-num' }, kindLabel(c)) : null),
    droid ? av(c.name, 'hero') : null,
    ...talkBits(c), ...grid, foot];
}

/* ----- the incoming screen ----- */
function ringView(ev, c, banner) {
  const fam = ev.fam, locked = ev.phone && isLocked();
  const acc = () => answer(c), dec = () => decline(c);
  const repl = () => { panel = 'replies'; paint(); }, rem = () => { panel = 'remind'; paint(); };
  const sub = c.ai ? 'ErrorOS Assistant' : /^[\d+(]/.test(c.name) ? 'Unknown caller' : 'mobile';
  const replies = panel === 'replies' ? replyList(c, () => decline(c, { silent: true })) : panel === 'remind' ? h('div', { class: 'cl-replies' },
    h('button', { type: 'button', onclick: e => { e.stopPropagation(); decline(c, { silent: true }); remind(c, 36e5); } }, 'In 1 hour'),
    h('button', { type: 'button', onclick: e => { e.stopPropagation(); decline(c, { silent: true }); remind(c, 6e4); } }, 'In 1 minute'),
    h('button', { type: 'button', class: 'cl-cancel', onclick: e => { e.stopPropagation(); panel = null; paint(); } }, 'Cancel')) : null;
  if (fam === 'desk') {
    return [h('div', { class: 'cl-dhead' }, h('small', { class: 'cl-dapp', html: G.phone }, 'Incoming call'), h('span')),
      h('div', { class: 'cl-dwho' }, av(c.name), h('span', { class: 'cl-dt' }, h('div', { class: 'cl-name' }, c.name), h('div', { class: 'cl-st' }, kindLabel(c)))),
      replies || h('div', { class: 'cl-dbtns' },
        btn('cl-msgb', 'Message', G.msg, repl, { text: 'Message' }),
        btn('cl-dec', 'Decline', G.end, dec, { text: 'Decline' }),
        btn('cl-acc', 'Accept', G.phone, acc, { text: 'Accept' }))];
  }
  if (banner) {
    return [h('div', { class: 'cl-bn', role: 'button', tabindex: 0, 'aria-label': 'Incoming call from ' + c.name + '. Open', onclick: () => { c.expanded = true; paint(); }, onkeydown: e => { if (e.key === 'Enter') { c.expanded = true; paint(); } } },
      av(c.name), h('span', { class: 'cl-bnt' }, h('small', {}, sub), h('b', {}, c.name)),
      h('button', { class: 'cl-rnd r', type: 'button', 'aria-label': 'Decline', html: G.end, onclick: e => { e.stopPropagation(); dec(); } }),
      h('button', { class: 'cl-rnd g', type: 'button', 'aria-label': 'Accept', html: G.phone, onclick: e => { e.stopPropagation(); acc(); } }))];
  }
  const head = h('div', { class: 'cl-head' }, fam === 'ios' && NEWEST_IOS.includes(ev.id) ? av(c.name, 'big') : null, h('div', { class: 'cl-sub' }, fam === 'droid' ? 'Incoming call' : sub), h('div', { class: 'cl-name' }, c.name), fam === 'droid' ? h('div', { class: 'cl-num' }, kindLabel(c)) : null);
  if (fam === 'ios') {
    const quick = h('div', { class: 'cl-quick' }, btn('cl-rem', 'Remind Me', G.alarm, rem), btn('cl-msgb', 'Message', G.msg, repl));
    const bottom = replies || (locked ? slider('slide to answer', acc) : h('div', { class: 'cl-ad' }, btn('cl-dec', 'Decline', G.end, dec), btn('cl-acc', 'Accept', G.phone, acc)));
    return [h('div', { class: 'cl-bg' }), head, h('div', { class: 'cl-grow' }), replies ? null : quick, bottom];
  }
  // robot phones: swipe the handle up to answer or down to decline, or use the buttons
  return [h('div', { class: 'cl-bg' }), head, av(c.name, 'hero'), h('div', { class: 'cl-grow' }),
    replies || h('div', { class: 'cl-swipe' }, h('small', { class: 'cl-up' }, 'Swipe up to answer'), swipeHandle(acc, dec), h('small', { class: 'cl-dn' }, 'Swipe down to decline')),
    replies ? null : h('div', { class: 'cl-ad' }, btn('cl-dec', 'Decline', G.end, dec), btn('cl-msgb', 'Message', G.msg, repl), btn('cl-acc', 'Answer', G.phone, acc))];
}
function slider(label, done) {
  const knob = h('span', { class: 'cl-knob', html: G.phone });
  const track = h('div', { class: 'cl-slide', role: 'button', tabindex: 0, 'aria-label': 'Slide to answer (or press Enter)' }, h('span', { class: 'cl-slbl' }, label), knob);
  track.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); done(); } });
  knob.addEventListener('pointerdown', e => {
    e.preventDefault(); e.stopPropagation(); knob.setPointerCapture(e.pointerId); knob.style.transition = 'none';
    const max = track.clientWidth - knob.offsetWidth - 8, x0 = e.clientX;
    const mv = ev => { const dx = Math.max(0, Math.min(max, ev.clientX - x0)); knob.style.transform = `translateX(${dx}px)`; track.style.setProperty('--fade', (1 - dx / max * 1.8).toFixed(2)); };
    const up = ev => {
      knob.removeEventListener('pointermove', mv); knob.removeEventListener('pointerup', up); knob.removeEventListener('pointercancel', up);
      knob.style.transition = '';
      if (ev.clientX - x0 > max * .75) { knob.style.transform = `translateX(${max}px)`; buzz(12); done(); }
      else { knob.style.transform = ''; track.style.setProperty('--fade', 1); }
    };
    knob.addEventListener('pointermove', mv); knob.addEventListener('pointerup', up); knob.addEventListener('pointercancel', up);
  });
  track.addEventListener('click', e => { if (e.target === knob) return; track.classList.remove('nudge'); void track.offsetWidth; track.classList.add('nudge'); });
  return track;
}
function swipeHandle(acc, dec) {
  const b = h('button', { class: 'cl-handle', type: 'button', 'aria-label': 'Answer. Swipe up to answer, down to decline', html: G.phone });
  let y0 = null, moved = false;
  b.addEventListener('pointerdown', e => { e.stopPropagation(); y0 = e.clientY; moved = false; b.setPointerCapture(e.pointerId); b.style.transition = 'none'; });
  b.addEventListener('pointermove', e => { if (y0 == null) return; const dy = Math.max(-120, Math.min(120, e.clientY - y0)); if (Math.abs(dy) > 6) moved = true; b.style.transform = `translateY(${dy}px)`; b.classList.toggle('to-acc', dy < -70); b.classList.toggle('to-dec', dy > 70); });
  const end = e => {
    if (y0 == null) return; const dy = e.clientY - y0; y0 = null; b.style.transition = ''; b.style.transform = ''; b.classList.remove('to-acc', 'to-dec');
    if (dy < -70) { buzz(12); acc(); } else if (dy > 70) { buzz(12); dec(); }
  };
  b.addEventListener('pointerup', end); b.addEventListener('pointercancel', end);
  b.addEventListener('click', e => { e.stopPropagation(); if (e.detail === 0) { acc(); return; } if (!moved) { b.classList.remove('nudge'); void b.offsetWidth; b.classList.add('nudge'); } });
  return b;
}

/* ---------- mounting, the in-call pill and the timer ---------- */
function paint() {
  const ev = env();
  lastKey = ev.fam + ev.id + (ev.phone && isLocked());
  if (line && line.dead && line.state !== 'ended') line = null;
  if (!line && !offer) { unmount(); return; }
  const mode = offer && !line ? 'ring' : 'call', c = mode === 'ring' ? offer : line;
  const banner = mode === 'ring' && ev.fam === 'ios' && NEWEST_IOS.includes(ev.id) && !isLocked() && !c.expanded;
  const visible = mode === 'ring' || open;
  const fresh = !root || root._mode !== mode + banner || (visible && root.hidden);
  if (!root) root = h('div', { role: 'dialog', onpointerdown: e => e.stopPropagation() }); // keep the shell's shade and home gestures out of the call
  root.className = `cl-root cl-${ev.fam} cl-e${ev.id || 'x'} cl-m-${mode}` + (banner ? ' cl-banner' : ' cl-full') + (S.video && mode === 'call' ? ' cl-video' : '') + (ev.phone && isLocked() ? ' cl-locked' : '') + (c.state === 'ended' ? ' cl-ended' : '') + (panel ? ' cl-panel' : '') + (ev.mac ? ' cl-mac' : '');
  root.setAttribute('aria-label', mode === 'ring' ? 'Incoming call from ' + c.name : 'Call with ' + c.name);
  root.style.setProperty('--h', hue(c.name));
  root.hidden = !visible;
  const focusIn = root.contains(document.activeElement) && document.activeElement.classList.contains('cl-in');
  root.replaceChildren(...(mode === 'ring' ? ringView(ev, c, banner) : callView(ev, c)).filter(Boolean));
  if (root.parentNode !== ev.host) ev.host.append(root);
  if (fresh && visible && !reduced()) { root.classList.add('cl-enter'); clearTimeout(root._a); root._a = setTimeout(() => root && root.classList.remove('cl-enter'), 520); }
  root._mode = mode + banner;
  if (mode === 'call') { drawCaps(c); hint(c); if (focusIn) { const i = qs('.cl-in', root); if (i) i.focus({ preventScroll: true }); } }
  paintPill(ev);
  if (!iv) iv = setInterval(tick, 500);
}
function unmount() {
  if (root) { root.remove(); root = null; }
  if (pill) { pill.remove(); pill = null; }
  open = false; panel = null; clearInterval(iv); iv = 0; wakeOff(); S.muted = S.spk = S.video = false;
}
function paintPill(ev) {
  const want = line && !open && line.state !== 'ended';
  if (!want) { if (pill) { pill.remove(); pill = null; } return; }
  const island = ev.phone && qs('.island', ev.host);
  const kind = !ev.phone ? 'desk' : ev.fam === 'droid' ? 'chip' : island ? 'isl' : ev.id === 'i2017' ? 'notch' : 'bar';
  if (!pill || pill._kind !== kind || pill.parentNode !== ev.host) {
    if (pill) pill.remove();
    pill = h('button', { class: `cl-pill cl-p-${kind} cl-e${ev.id}`, type: 'button', 'aria-label': 'Return to call', onpointerdown: e => e.stopPropagation(), onclick: e => { e.stopPropagation(); show(); } },
      h('span', { class: 'cl-pi', html: G.phone }), h('span', { class: 'cl-pt', 'data-t': '' }),
      kind === 'bar' ? h('span', { class: 'cl-pl' }, 'Touch to return to call') : null, kind === 'desk' ? h('span', { class: 'cl-pn' }, line.name) : null,
      kind === 'isl' ? h('span', { class: 'cl-wave', 'aria-hidden': 'true' }, h('i'), h('i'), h('i'), h('i')) : null);
    pill._kind = kind;
    if (island) { const cs = getComputedStyle(island); pill.style.top = cs.top; pill.style.height = cs.height; }
    ev.host.append(pill);
  }
  pill.classList.toggle('held', !!line.held);
  if (kind === 'desk') { const n = qs('.cl-pn', pill); if (n) n.textContent = line.name; }
}
function tick() {
  if (!line && !offer) { clearInterval(iv); iv = 0; return; }
  const ev = env(), key = ev.fam + ev.id + (ev.phone && isLocked());
  if (key !== lastKey || (root && root.parentNode !== ev.host) || (pill && pill.parentNode !== ev.host)) { paint(); return; }
  const c = line;
  if (root && c && !root.hidden) { const st = qs('[data-st]', root); if (st && (c.state === 'active' || c.state === 'recording')) st.textContent = status(c, ev.fam); }
  if (pill && c) { const t = qs('[data-t]', pill); if (t) t.textContent = c.state === 'active' ? (c.held ? 'Hold' : fmtDur(dur(c), ev.fam === 'ios' ? 'ios' : 'x')) : c.state === 'recording' ? fmtDur(dur(c), 'ios') : '•••'; }
}

/* ---------- the home gesture, the hardware keys and the keyboard ---------- */
document.addEventListener('pointerdown', e => {
  if (!open || !line || offer || !e.target.closest) return;
  if (e.target.closest('#phonestage .p-nav, #phonestage .p-homezone, #phonestage .homebtn, #phonestage .hw-keys')) minimise();
}, true);
document.addEventListener('keydown', e => {
  if (!root || root.hidden || /INPUT|TEXTAREA/.test((e.target && e.target.tagName) || '')) return;
  if (line && open && panel === 'keypad' && /^[\d*#]$/.test(e.key)) { press(e.key); e.preventDefault(); return; }
  if (e.key === 'Escape' && line && open) { if (panel) { panel = null; paint(); } else minimise(); }
});

/* ---------- triggers ---------- */
function simulateIncoming(delay = 1200) {
  const k = K(); if (!k) return;
  const pool = k.contacts().filter(c => !c.pinned), c = pool[(Math.random() * pool.length) | 0] || k.ASSIST;
  setTimeout(() => { if (!incoming(c)) toast('Another call is already ringing'); }, delay);
}
function callMeBack(now) {
  const k = K(); if (!k) return;
  if (!now) toast('The assistant will call you back in a few seconds');
  setTimeout(() => incoming(k.ASSIST, { greet: 'back' }), now ? 300 : 3200);
}
function maybeCallBack(name, num) { // after you text someone, they sometimes call (at most once a session)
  if (calledBack || !num || Math.random() >= API.callbackOdds) return;
  calledBack = true;
  setTimeout(() => { if (!line && !offer) incoming({ name, num }, { greet: 'msg' }); else calledBack = false; }, API.callbackDelay || 8000 + Math.random() * 6000);
}

const API = window.ErrorOSCalls = {
  dial, incoming, simulateIncoming, callMeBack, maybeCallBack, minimise, show, hear: t => line && hear(line, t),
  hangup: () => hangup(line), answer: mode => offer && answer(offer, mode), decline: () => offer && decline(offer),
  get onScreen() { return !!root && !root.hidden; },
  get state() { return { line: line && { name: line.name, state: line.state, held: !!line.held, ai: line.ai }, held: held && held.name, offer: offer && offer.name, open, muted: S.muted, speaker: S.spk }; },
  nextOutcome: null, callbackOdds: .25, callbackDelay: 0,
};
})();
