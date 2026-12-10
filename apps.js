/* ErrorOS everyday apps: phone, messages, camera, photos, calendar, weather, music, mail, maps.
   Each entry is render(el, ctx, api). Everything is saved in this browser only (api.store / api.FS).
   Network: only Weather (Open-Meteo) and Maps (OpenStreetMap + Nominatim) fetch public data.
   The camera and your location are used only after you press a button that asks for them. */
(() => {
'use strict';
const A = window.DeskEraApps = window.DeskEraApps || {};
let api, h, store;
const app = fn => (el, ctx, a) => { api = a || window.ErrorOS; h = api.h; store = api.store; return fn(el, ctx || {}); };

/* ---------- small helpers ---------- */
const pad = n => String(n).padStart(2, '0');
const ymd = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const fmtT = t => new Date(t).toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' });
const fmtHM = hm => fmtT(new Date(`2000-01-01T${hm}`));
const mmss = s => `${pad((s / 60) | 0)}:${pad((s | 0) % 60)}`;
const msec = s => `${(s / 60) | 0}:${pad((s | 0) % 60)}`;
const when = t => {
  const d = new Date(t), n = new Date(), y = new Date(); y.setDate(n.getDate() - 1);
  if (ymd(d) === ymd(n)) return fmtT(t);
  if (ymd(d) === ymd(y)) return 'Yesterday';
  return n - d < 6 * 864e5 ? d.toLocaleDateString(undefined, { weekday: 'long' }) : d.toLocaleDateString(undefined, { day: 'numeric', month: 'short' });
};
const S = d => `<svg class="ln" viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
const I = {
  call: S('<path d="M7.2 3.8l2.4-.6 1.8 4-1.6 1.4a10 10 0 0 0 4.6 4.6l1.4-1.6 4 1.8-.6 2.4c-.2 1-1.2 1.7-2.3 1.5A14 14 0 0 1 5.7 6.1c-.2-1.1.5-2.1 1.5-2.3z" class="f"/>'),
  del: S('<path d="M9 5.5h10a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H9l-6-6.5z"/><path d="M12.5 9.5l5 5M17.5 9.5l-5 5"/>'),
  msg: S('<path d="M12 4.5c-4.7 0-8.5 3-8.5 6.9 0 2 1 3.8 2.7 5.1l-.8 3 3.3-1.6c1 .3 2.1.5 3.3.5 4.7 0 8.5-3 8.5-7S16.7 4.5 12 4.5z"/>'),
  plus: S('<path d="M12 5v14M5 12h14"/>'), back: S('<path d="M15 5l-7 7 7 7"/>'), next: S('<path d="M9 5l7 7-7 7"/>'),
  trash: S('<path d="M4.5 6.5h15M9.5 6.5V4.5h5v2M6.5 6.5l1 13.5h9l1-13.5M10 10.5v6M14 10.5v6"/>'),
  send: S('<path d="M12 19V5.5M5.5 11.5L12 5l6.5 6.5"/>'), edit: S('<path d="M4 20l1-4.5L15.5 5a2 2 0 0 1 3 3L8 18.5zM13.5 7l3 3"/>'),
  close: S('<path d="M6 6l12 12M18 6L6 18"/>'), clock: S('<circle cx="12" cy="12" r="8.5"/><path d="M12 7v5l3.2 2"/>'),
  user: S('<circle cx="12" cy="8.5" r="3.8"/><path d="M4.5 20c.9-3.8 3.9-5.8 7.5-5.8s6.6 2 7.5 5.8"/>'),
  grid: S('<path d="M6 5h.01M12 5h.01M18 5h.01M6 11h.01M12 11h.01M18 11h.01M6 17h.01M12 17h.01M18 17h.01M12 22h.01" stroke-width="3.4"/>'),
  mute: S('<rect x="9" y="3.5" width="6" height="11" rx="3"/><path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v2.5M4 4l16 16"/>'),
  spk: S('<path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11"/>'),
  loc: S('<path d="M20 4L3.5 11l7 2.5L13 20.5z"/>'), reload: S('<path d="M19 12a7 7 0 1 1-2.1-5M19 4.5V8h-3.5"/>'),
  reply: S('<path d="M10 7L4.5 12l5.5 5M4.5 12H14a6 6 0 0 1 6 6"/>'), out: S('<path d="M7 17L17 7M9.5 7H17v7.5"/>'), inc: S('<path d="M17 7L7 17M14.5 17H7V9.5"/>'),
  play: S('<path class="f" d="M8 5.2v13.6L19 12z"/>'), pause: S('<path class="f" d="M6.5 5h4v14h-4zM13.5 5h4v14h-4z"/>'),
  prev: S('<path class="f" d="M19 6v12l-9.5-6zM5 6h2.6v12H5z"/>'), skip: S('<path class="f" d="M5 6v12l9.5-6zM16.4 6H19v12h-2.6z"/>'),
  vol: S('<path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M15.5 9a4 4 0 0 1 0 6"/>'), search: S('<circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4.2-4.2"/>'),
  star: S('<path d="M12 3.8l2.5 5.2 5.6.7-4.1 3.9 1 5.6-5-2.7-5 2.7 1-5.6-4.1-3.9 5.6-.7z"/>'), starf: S('<path class="f" d="M12 3.8l2.5 5.2 5.6.7-4.1 3.9 1 5.6-5-2.7-5 2.7 1-5.6-4.1-3.9 5.6-.7z"/>'),
  more: S('<path d="M5.5 12h.01M12 12h.01M18.5 12h.01" stroke-width="3.4"/>'), info: S('<circle cx="12" cy="12" r="8.5"/><path d="M12 11v5.5M12 7.8h.01" stroke-width="2.2"/>'),
};
const ib = (icon, label, onclick, cls = '') => h('button', { class: 'ap-ib ' + cls, type: 'button', 'aria-label': label, title: label, html: I[icon], onclick });
const bt = (label, onclick, cls = '') => h('button', { class: 'btn ' + cls, type: 'button', onclick }, label);
const gone = (el, fn) => { const t = setInterval(() => { if (!el.isConnected) { clearInterval(t); fn(); } }, 400); };
const mk = (el, id, ctx, ...kids) => {
  const r = h('div', { class: `ap ap-${id}${ctx.phone ? ' ap-phone' : ''}`, style: '--ap-app:' + ((api.APPS[id] || {}).c || '#2563eb') }, ...kids);
  el.append(r); return r;
};
const hue = s => [...s].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 360, 11);
const initials = n => /^[\d+(]/.test(n) ? '#' : n.split(/\s+/).filter(w => /\w/.test(w)).slice(0, 2).map(w => w[0].toUpperCase()).join('') || '#';
const avatar = (name, cls = '') => h('span', { class: 'ap-av ' + cls, style: `--h:${hue(name)}`, 'aria-hidden': 'true' }, initials(name));
const empty = (txt, ...kids) => h('div', { class: 'ap-empty' }, h('p', {}, txt), ...kids);
const head = (title, ...kids) => h('div', { class: 'ap-head' }, h('h2', {}, title), ...kids);
const seg = (opts, cur, pick) => h('div', { class: 'ap-seg', role: 'tablist' }, opts.map(([v, label]) => h('button', { type: 'button', role: 'tab', class: v === cur ? 'on' : '', 'aria-selected': String(v === cur), onclick: () => pick(v) }, label)));
const rng = a => () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const tz = () => { try { return Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch { return ''; } };

/* Default places by time zone (Weather and Maps). */
const CITIES = [
  ['America/New_York', 'New York', 40.71, -74.01], ['America/Chicago', 'Chicago', 41.88, -87.63], ['America/Denver', 'Denver', 39.74, -104.99],
  ['America/Los_Angeles', 'Los Angeles', 34.05, -118.24], ['America/Toronto', 'Toronto', 43.65, -79.38], ['America/Mexico_City', 'Mexico City', 19.43, -99.13],
  ['America/Sao_Paulo', 'São Paulo', -23.55, -46.63], ['America/Argentina/Buenos_Aires', 'Buenos Aires', -34.6, -58.38], ['Europe/London', 'London', 51.51, -0.13],
  ['Europe/Paris', 'Paris', 48.86, 2.35], ['Europe/Berlin', 'Berlin', 52.52, 13.41], ['Europe/Madrid', 'Madrid', 40.42, -3.7], ['Europe/Rome', 'Rome', 41.9, 12.5],
  ['Europe/Istanbul', 'Istanbul', 41.01, 28.98], ['Europe/Moscow', 'Moscow', 55.76, 37.62], ['Africa/Cairo', 'Cairo', 30.04, 31.24], ['Africa/Lagos', 'Lagos', 6.52, 3.38],
  ['Africa/Johannesburg', 'Johannesburg', -26.2, 28.05], ['Asia/Dubai', 'Dubai', 25.2, 55.27], ['Asia/Kolkata', 'Mumbai', 19.08, 72.88], ['Asia/Shanghai', 'Shanghai', 31.23, 121.47],
  ['Asia/Singapore', 'Singapore', 1.35, 103.82], ['Asia/Tokyo', 'Tokyo', 35.68, 139.69], ['Asia/Seoul', 'Seoul', 37.57, 126.98], ['Australia/Sydney', 'Sydney', -33.87, 151.21],
  ['Pacific/Auckland', 'Auckland', -36.85, 174.76],
];
const homeCity = () => { const z = tz(); return CITIES.find(c => c[0] === z) || CITIES.find(c => c[0].split('/')[0] === z.split('/')[0]) || CITIES[8]; };

/* Fictional contacts (555-01xx numbers are reserved for fiction). Shared by Phone and Messages.
   The ErrorOS Assistant (555-0100) is always pinned first: call it and it answers by voice (calls.js). */
const ASSIST = { name: 'ErrorOS Assistant', num: '555-0100', pinned: true };
const CONTACTS0 = [['Mira Stone', '555-0142'], ['Theo Banks', '555-0178'], ['Juniper Lee', '555-0115'], ['Sam Okafor', '555-0163'], ['Rosa Vega', '555-0127']];
const digits = s => String(s).replace(/[^\d+*#]/g, '');
const contacts = () => [ASSIST, ...(store.get('apps.contacts', null) || CONTACTS0.map(([name, num]) => ({ name, num }))).filter(c => digits(c.num) !== '5550100')];
const fmtNum = n => { const d = n.replace(/\D/g, ''); if (n !== d) return n;
  return d.length === 7 ? d.replace(/(\d{3})(\d{4})/, '$1-$2') : d.length === 10 ? d.replace(/(\d{3})(\d{3})(\d{4})/, '($1) $2-$3') : d.length === 11 && d[0] === '1' ? d.replace(/1(\d{3})(\d{3})(\d{4})/, '1 ($1) $2-$3') : d; };
const nameFor = n => { const d = digits(n); return d ? (contacts().find(c => digits(c.num) === d) || {}).name : ''; };
const numFor = name => (contacts().find(c => c.name.toLowerCase() === String(name).toLowerCase()) || {}).num || '';
const recents = () => store.get('apps.recents', null) || [{ num: '555-0142', t: Date.now() - 72e5, type: 'in', dur: 184 }, { num: '555-0163', t: Date.now() - 9e7, type: 'missed', dur: 0 }];
const addRecent = c => { store.set('apps.recents', [c, ...recents()].slice(0, 40)); document.dispatchEvent(new CustomEvent('erroros:calls')); };
const favs = () => store.get('apps.favs', null) || ['555-0100', '555-0142'];
const isBot = name => /^erroros( assistant)?$/i.test(String(name));
const Calls = () => window.ErrorOSCalls;

/* =============================== PHONE =============================== */
A.phone = app((el, ctx) => {
  let tab = store.get('apps.phoneTab', 'keypad'), num = '', ac = null, kp = null;
  const tone = k => { // the dual tones a keypad really makes
    const i = '123456789*0#'.indexOf(k); if (i < 0) return;
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)();
      const t = ac.currentTime, g = ac.createGain();
      g.gain.setValueAtTime(.07, t); g.gain.exponentialRampToValueAtTime(.001, t + .18); g.connect(ac.destination);
      [[697, 770, 852, 941][(i / 3) | 0], [1209, 1336, 1477][i % 3]].forEach(f => { const o = ac.createOscillator(); o.frequency.value = f; o.connect(g); o.start(t); o.stop(t + .2); });
    } catch { /* no audio here */ }
  };
  const tabs = h('nav', { class: 'ap-tabs', role: 'tablist' }), pane = h('div', { class: 'ap-scroll ph-pane' });
  const r = mk(el, 'phone', ctx, tabs, pane);
  r.tabIndex = -1;
  const TABS = [['favs', 'Favourites', 'star'], ['recents', 'Recents', 'clock'], ['contacts', 'Contacts', 'user'], ['keypad', 'Keypad', 'grid']];
  function show(t, arg) {
    tab = t; store.set('apps.phoneTab', t); kp = null;
    tabs.replaceChildren(...TABS.map(([id, label, icon]) => h('button', { class: 'ap-tab' + (id === t ? ' on' : ''), type: 'button', role: 'tab', 'aria-selected': String(id === t), html: I[icon], onclick: () => show(id) }, h('span', {}, label))));
    pane.replaceChildren(({ favs: favsView, recents: recentsView, contacts: contactsView, keypad: keypadView })[t](arg));
  }
  const KEYS = [['1', ''], ['2', 'ABC'], ['3', 'DEF'], ['4', 'GHI'], ['5', 'JKL'], ['6', 'MNO'], ['7', 'PQRS'], ['8', 'TUV'], ['9', 'WXYZ'], ['*', ''], ['0', '+'], ['#', '']];
  function keypadView() {
    const disp = h('div', { class: 'ph-num', 'aria-live': 'polite' });
    const who = h('button', { class: 'ph-who', type: 'button', onclick: () => num && !nameFor(num) && show('contacts', num) });
    const del = ib('del', 'Delete', () => { num = num.slice(0, -1); upd(); }, 'ph-del');
    del.addEventListener('contextmenu', e => { e.preventDefault(); num = ''; upd(); });
    const upd = () => {
      disp.textContent = fmtNum(num); const n = nameFor(num);
      who.textContent = n || (num ? '+ Add number' : ''); who.disabled = !!n || !num;
      del.style.visibility = num ? 'visible' : 'hidden';
    };
    const press = k => { num = (num + k).slice(0, 20); tone(k); upd(); };
    const keys = KEYS.map(([k, sub]) => {
      let lp = null;
      const b = h('button', { class: 'ph-key', type: 'button', 'aria-label': k === '0' ? '0, hold for +' : k, onclick: () => { if (lp === 'done') { lp = null; return; } press(k); } }, h('b', {}, k), h('small', {}, sub || ' '));
      if (k === '0') {
        b.addEventListener('pointerdown', () => { lp = setTimeout(() => { lp = 'done'; press('+'); }, 550); });
        b.addEventListener('pointerup', () => { if (lp !== 'done') clearTimeout(lp); });
      }
      return b;
    });
    const go = () => { if (num) return dial(num); const last = recents().find(c => c.type === 'out') || recents()[0]; if (last) { num = last.num; upd(); } };
    kp = { press, del: () => { num = num.slice(0, -1); upd(); }, go };
    upd();
    return h('div', { class: 'ph-pad' }, h('div', { class: 'ph-disp' }, disp, who), h('div', { class: 'ph-keys' }, keys),
      h('div', { class: 'ph-row' }, h('span'), h('button', { class: 'ph-callbtn', type: 'button', 'aria-label': 'Call', html: I.call, onclick: go }), del));
  }
  r.addEventListener('keydown', e => {
    if (!kp || (Calls() && Calls().onScreen) || /INPUT|TEXTAREA/.test(e.target.tagName)) return;
    if (/^[\d*#]$/.test(e.key)) kp.press(e.key); else if (e.key === 'Backspace') kp.del(); else if (e.key === 'Enter') kp.go(); else return;
    e.preventDefault();
  });
  function dial(n) {
    if (Calls()) { Calls().dial(n); return; }
    ctx.toast('Calling ' + (nameFor(n) || fmtNum(n)) + '…'); addRecent({ num: n, t: Date.now(), type: 'out', dur: 0 });
  }
  const simulate = () => { if (Calls()) Calls().simulateIncoming(); else ctx.toast('Calls are still loading. Try again in a moment.'); };
  const moreMenu = e => {
    const b = e.currentTarget.getBoundingClientRect();
    api.Menu.open([
      { label: 'Simulate incoming call', act: simulate },
      { label: 'Incoming call in 10 s', act: () => { ctx.toast('A call will come in 10 seconds. Lock the phone or open another app.'); setTimeout(simulate, 1e4); } },
      { label: 'Call the ErrorOS Assistant', act: () => dial(ASSIST.num) },
      { label: 'Clear recents', act: () => { store.set('apps.recents', []); show('recents'); } },
    ], b.left - 170, b.bottom + 4, { cls: ctx.phone ? 'phone-menu' : '' });
  };
  function favsView() {
    const list = favs().filter((n, i, a) => a.indexOf(n) === i);
    const box = h('div', { class: 'ap-page' }, head('Favourites', ib('more', 'More', moreMenu, 'ap-tint')));
    if (!list.length) { box.append(empty('No favourites yet. Tap the star next to a contact.')); return box; }
    box.append(h('div', { class: 'ap-list' }, list.map(n => {
      const nm = nameFor(n) || fmtNum(n);
      return h('button', { class: 'ap-row', type: 'button', 'aria-label': 'Call ' + nm, onclick: () => dial(n) },
        avatar(nm), h('span', { class: 'ap-main' }, h('b', {}, nm), h('small', { html: I.call }, digits(n) === '5550100' ? 'Assistant · answers by voice' : 'mobile')),
        h('span', { class: 'ap-meta ph-info', html: I.info }));
    })));
    return box;
  }
  function recentsView() {
    const list = recents();
    const box = h('div', { class: 'ap-page' }, head('Recents', list.length ? bt('Clear', () => { store.set('apps.recents', []); show('recents'); }, 'ap-link') : null, ib('more', 'More', moreMenu, 'ap-tint')));
    if (!list.length) box.append(empty('No recent calls.'));
    else box.append(h('div', { class: 'ap-list' }, list.map(c => {
      const nm = nameFor(c.num), kind = { in: 'Incoming', out: 'Outgoing', missed: c.declined ? 'Declined' : 'Missed' }[c.type];
      return h('button', { class: 'ap-row' + (c.type === 'missed' ? ' missed' : ''), type: 'button', 'aria-label': `${kind} call, ${nm || c.num}. Call back`, onclick: () => dial(c.num) },
        avatar(nm || c.num), h('span', { class: 'ap-main' }, h('b', {}, nm || c.num), h('small', { html: (c.type === 'in' ? I.inc : c.type === 'out' ? I.out : '') }, kind + (c.vm ? ' · Voicemail' : '') + (c.dur ? ' · ' + mmss(c.dur) : ''))),
        h('span', { class: 'ap-meta' }, when(c.t)));
    })));
    box.append(h('div', { class: 'ph-sim' }, bt('Simulate incoming call', simulate, 'ap-primary'), h('p', { class: 'ap-note' }, 'Calls are simulated: nothing is dialled and nothing leaves your browser.')));
    return box;
  }
  function contactsView(prefill) {
    const nm = h('input', { class: 'field', placeholder: 'Name', 'aria-label': 'Name', maxlength: 40 });
    const no = h('input', { class: 'field', placeholder: 'Number', type: 'tel', 'aria-label': 'Number', value: prefill || '', maxlength: 24 });
    const form = h('form', { class: 'ap-form', hidden: !prefill, onsubmit: e => {
      e.preventDefault();
      if (!nm.value.trim() || !digits(no.value)) { ctx.toast('Add a name and a number'); return; }
      store.set('apps.contacts', [...contacts().filter(c => !c.pinned), { name: nm.value.trim(), num: no.value.trim() }]); ctx.toast('Contact saved'); show('contacts');
    } }, nm, no, h('div', { class: 'ap-actions' }, bt('Cancel', () => { form.hidden = true; }), h('button', { class: 'btn ap-primary' }, 'Save')));
    const box = h('div', { class: 'ap-page' }, head('Contacts', ib('plus', 'New contact', () => { form.hidden = false; nm.focus({ preventScroll: true }); }, 'ap-tint')), form);
    const cs = contacts().sort((a, b) => (b.pinned ? 1 : 0) - (a.pinned ? 1 : 0) || a.name.localeCompare(b.name));
    const star = c => {
      const on = favs().includes(c.num);
      return ib(on ? 'starf' : 'star', (on ? 'Remove ' : 'Add ') + c.name + (on ? ' from favourites' : ' to favourites'), () => {
        store.set('apps.favs', on ? favs().filter(n => n !== c.num) : [...favs(), c.num]); show('contacts');
      }, 'ph-star' + (on ? ' on' : ''));
    };
    box.append(h('div', { class: 'ap-list' }, cs.map(c => h('div', { class: 'ap-row' + (c.pinned ? ' ph-pinned' : ''), oncontextmenu: e => {
      e.preventDefault();
      if (c.pinned) { ctx.toast('The assistant is pinned and can’t be deleted'); return; }
      if (confirm(`Delete ${c.name}?`)) { store.set('apps.contacts', contacts().filter(x => !x.pinned && (x.name !== c.name || x.num !== c.num))); show('contacts'); }
    } }, avatar(c.name), h('span', { class: 'ap-main' }, h('b', {}, c.name), h('small', {}, c.pinned ? c.num + ' · Pinned · answers by voice' : c.num)),
      star(c), ib('msg', 'Message ' + c.name, () => ctx.open('messages', c.pinned ? 'ErrorOS' : c.name)), ib('call', 'Call ' + c.name, () => dial(c.num), 'ap-tint')))),
      h('p', { class: 'ap-note' }, 'Sample contacts are fictional. Right-click or long-press a contact to delete it.'));
    if (prefill) setTimeout(() => nm.focus({ preventScroll: true }), 30);
    return box;
  }
  show(TABS.some(t => t[0] === tab) ? tab : 'keypad');
  if (ctx.arg === ':recents') show('recents'); else if (ctx.arg) { num = digits(ctx.arg); show('keypad'); }
  const refresh = () => { if (r.isConnected && (tab === 'recents' || tab === 'favs')) show(tab); };
  document.addEventListener('erroros:calls', refresh);
  gone(r, () => { document.removeEventListener('erroros:calls', refresh); if (ac) ac.close(); });
});

/* ============================== MESSAGES ============================== */
const THREADS0 = () => { const n = Date.now(); return [
  { name: 'ErrorOS', unread: true, msgs: [{ text: 'Hi! I’m the ErrorOS helper. Ask me about eras, files, weather, maps, music or privacy.', t: n - 6e4 }] },
  { name: 'Mira Stone', msgs: [{ text: 'Are we still on for coffee this week?', t: n - 18e6 }, { me: true, text: 'Yes! Thursday works for me.', t: n - 17.6e6 }, { text: 'Perfect. See you then ☕', t: n - 17.3e6 }] },
  { name: 'Theo Banks', msgs: [{ text: 'The trail up the hill is open again. The view from the top is worth it!', t: n - 1.1e8 }] },
]; };
const BOT = [
  [/^(hi|hello|hey|yo|hiya)\b/i, () => 'Hello! What would you like to know? Try “eras”, “files”, “weather” or “privacy”.'],
  [/camera|selfie|webcam/i, () => 'Camera shows a simulated view until you press “Start camera”. Each photo is saved to Photos in this browser.'],
  [/\b(eras?|themes?|retro|decades?|old|looks?|style)\b/i, () => 'Open Settings to switch eras: desktops from 1995 to 2027 and phones from 2009 on. Your files come with you.'],
  [/file|save|photo|picture|document|paint|note/i, () => 'Anything you save in Notepad, Paint or Camera stays in this browser. Open Files or Photos to find it again.'],
  [/privacy|private|track|data|safe|account/i, () => 'ErrorOS has no accounts and no tracking. Everything you make is stored in this browser only.'],
  [/weather|rain|sun|forecast|temperature/i, () => 'Weather shows a live forecast from Open-Meteo. It only asks for your location if you press “Use my location”.'],
  [/map|where|direction|place|address/i, () => 'Maps uses OpenStreetMap. Search for a place, or press “Locate me”.'],
  [/music|song|play|tune/i, () => 'Music plays four original tunes that your browser composes live. Nothing to download.'],
  [/mail|email/i, () => 'Mail is local only: “sent” messages are saved in your Sent folder and never leave this device.'],
  [/time|date|today|day/i, () => 'It’s ' + new Date().toLocaleString(undefined, { weekday: 'long', hour: 'numeric', minute: '2-digit' }) + '.'],
  [/thank|cheers|great|cool|nice|love/i, () => 'You’re welcome! 😊'],
  [/help|what can|how|\?/i, () => 'I know about eras, files, weather, maps, music, mail and privacy. Just ask!'],
];
const botReply = q => (BOT.find(([re]) => re.test(q)) || [0, () => 'I’m a simple helper with a few answers. Ask me about eras, files, weather, maps, music or privacy.'])[1]();
const FRIENDLY = ['Sounds good!', 'Ha, love it.', 'Sure thing 👍', 'Talk soon!', 'Got it, thanks!', 'Nice! 😄'];

A.messages = app((el, ctx) => {
  let threads = store.get('apps.threads', null) || THREADS0(), cur = null, draw = () => {}, box = null;
  const save = () => store.set('apps.threads', threads);
  const list = h('div', { class: 'ap-scroll ms-list' }), detail = h('section', { class: 'ap-detail ms-detail' });
  const r = mk(el, 'messages', ctx, h('div', { class: 'ap-split' },
    h('section', { class: 'ap-side' }, head('Messages', ib('edit', 'New message', () => openThread(null), 'ap-new ap-tint')), list,
      h('button', { class: 'ap-fab', type: 'button', 'aria-label': 'New message', html: I.edit, onclick: () => openThread(null) })), detail));
  const last = t => t.msgs[t.msgs.length - 1] || { text: '', t: 0 };
  function drawList() {
    threads.sort((a, b) => last(b).t - last(a).t);
    list.replaceChildren(h('div', { class: 'ap-list' }, threads.map(t => h('button', { class: 'ap-row' + (t === cur ? ' sel' : '') + (t.unread ? ' unread' : ''), type: 'button', onclick: () => openThread(t.name),
      oncontextmenu: e => { e.preventDefault(); if (confirm(`Delete the conversation with ${t.name}?`)) { threads = threads.filter(x => x !== t); if (cur === t) closeThread(); save(); drawList(); } } },
      avatar(t.name), h('span', { class: 'ap-main' }, h('b', {}, t.name), h('small', {}, last(t).text || 'No messages yet')), h('span', { class: 'ap-meta' }, last(t).t ? when(last(t).t) : '')))));
  }
  function closeThread() { cur = null; r.classList.remove('show-detail'); detail.replaceChildren(empty('Pick a conversation, or start a new one.')); drawList(); }
  function openThread(name) {
    cur = name == null ? null : threads.find(t => t.name.toLowerCase() === name.toLowerCase()) || (threads.unshift({ name, msgs: [] }), threads[0]);
    if (cur) { cur.unread = false; save(); }
    r.classList.add('show-detail');
    const dl = 'ms-dl-' + Math.random().toString(36).slice(2, 8);
    const to = h('input', { class: 'field', placeholder: 'Name', list: dl, 'aria-label': 'To', autocomplete: 'off' });
    const input = h('input', { class: 'field ms-input', placeholder: 'Message', 'aria-label': 'Message', autocomplete: 'off', enterkeyhint: 'send' });
    box = h('div', { class: 'ap-scroll ms-thread', 'aria-live': 'polite' });
    const top = h('div', { class: 'ap-head ms-head' }, ib('back', 'Back', closeThread, 'ap-backbtn'),
      cur ? h('span', { class: 'ms-who' }, avatar(cur.name), h('b', {}, cur.name)) : null,
      cur && isBot(cur.name) ? bt('Call me back', () => { if (!Calls()) return; Calls().callMeBack(); }, 'ms-callme') : null,
      cur && (isBot(cur.name) || numFor(cur.name)) ? ib('call', 'Call ' + cur.name, () => Calls() && Calls().dial(isBot(cur.name) ? ASSIST.num : numFor(cur.name)), 'ap-tint ms-call') : null,
      cur ? null : h('label', { class: 'ms-to' }, 'To:', to, h('datalist', { id: dl }, contacts().map(c => h('option', { value: c.name })))));
    detail.replaceChildren(top, box, h('form', { class: 'ms-compose', onsubmit: e => {
      e.preventDefault(); const text = input.value.trim(); if (!text) return;
      if (!cur) { const n = to.value.trim(); if (!n) { to.focus({ preventScroll: true }); return; } openThread(n); } else input.value = '';
      post(text);
    } }, input, h('button', { class: 'ms-send', 'aria-label': 'Send', html: I.send })));
    draw = () => {
      if (!cur) { box.replaceChildren(empty('Type a name and your first message.')); return; }
      box.replaceChildren(...cur.msgs.flatMap((m, i) => {
        const p = cur.msgs[i - 1], out = [];
        if (!p || m.t - p.t > 36e5) out.push(h('div', { class: 'ms-time' }, when(m.t) + (ymd(new Date(m.t)) !== ymd(new Date()) ? ' · ' + fmtT(m.t) : '')));
        out.push(h('div', { class: 'ms-b ' + (m.me ? 'me' : 'them') }, m.text));
        return out;
      }));
      box.scrollTop = box.scrollHeight;
    };
    draw(); drawList();
    setTimeout(() => (cur ? input : to).focus({ preventScroll: true }), 60);
  }
  function post(text) {
    const th = cur; th.msgs.push({ me: true, text: text.slice(0, 2000), t: Date.now() }); save(); draw(); drawList();
    const bot = isBot(th.name), callMe = bot && /\bcall me\b/i.test(text);
    const reply = callMe ? 'Sure! Calling you now 📞' : bot ? botReply(text) : FRIENDLY[(Math.random() * FRIENDLY.length) | 0];
    if (callMe && Calls()) setTimeout(() => Calls().callMeBack(true), 2600);
    else if (!bot && Calls()) Calls().maybeCallBack(th.name, numFor(th.name));
    setTimeout(() => { if (cur === th && box) { box.append(h('div', { class: 'ms-b them typing', 'aria-label': th.name + ' is typing' }, h('i'), h('i'), h('i'))); box.scrollTop = box.scrollHeight; } }, 450);
    setTimeout(() => {
      if (!r.isConnected) return;
      th.msgs.push({ text: reply, t: Date.now() }); if (cur !== th) th.unread = true;
      save(); if (cur === th) draw(); drawList();
    }, 1300 + Math.min(reply.length * 14, 1400));
  }
  closeThread();
  if (ctx.arg) openThread(String(ctx.arg));
  // a quick reply sent from an incoming-call screen lands in the store: pick it up
  const reload = () => { if (!r.isConnected) return; const name = cur && cur.name; threads = store.get('apps.threads', null) || threads; cur = name ? threads.find(t => t.name === name) || null : null; if (cur) draw(); drawList(); };
  document.addEventListener('erroros:threads', reload); gone(r, () => document.removeEventListener('erroros:threads', reload));
});

/* =============================== CAMERA =============================== */
const ridge = (g, W, H, y, amp, f, ph, fill, R) => {
  g.fillStyle = fill; g.beginPath(); g.moveTo(0, H);
  for (let x = 0; x <= W + 18; x += R ? 18 : 8) g.lineTo(x, y + Math.sin(x * f + ph) * amp + Math.sin(x * f * 2.7 + ph * 1.3) * amp * .35 + (R ? (R() - .5) * amp * .9 : 0));
  g.lineTo(W, H); g.closePath(); g.fill();
};
const cloud = (g, x, y, s, a = .85) => { g.fillStyle = `rgba(255,255,255,${a})`; [[0, 0, 1], [.8, .15, .75], [-.8, .2, .7], [.3, -.35, .75]].forEach(([dx, dy, k]) => { g.beginPath(); g.arc(x + dx * s, y + dy * s, s * k * .7, 0, 7); g.fill(); }); };
const glow = (g, x, y, rad, rgb, a) => { const gr = g.createRadialGradient(x, y, 0, x, y, rad); gr.addColorStop(0, `rgba(${rgb},${a})`); gr.addColorStop(1, `rgba(${rgb},0)`); g.fillStyle = gr; g.fillRect(x - rad, y - rad, rad * 2, rad * 2); };
const lg = (g, y0, y1, ...stops) => { const gr = g.createLinearGradient(0, y0, 0, y1); stops.forEach((c, i) => gr.addColorStop(i / (stops.length - 1), c)); return gr; };
function liveScene(g, W, H, t) { // the simulated viewfinder: a sunny valley, with a little hand-held sway
  g.fillStyle = lg(g, 0, H * .7, `hsl(${208 + Math.sin(t / 9) * 8} 70% 52%)`, `hsl(${200 + Math.sin(t / 7) * 6} 75% 72%)`, `hsl(${35 + Math.sin(t / 6) * 6} 90% 84%)`); g.fillRect(0, 0, W, H);
  const sx = W * (.62 + .08 * Math.sin(t / 13)); glow(g, sx, H * .3, 220, '255,244,200', .9);
  g.fillStyle = '#fff8dc'; g.beginPath(); g.arc(sx, H * .3, 34, 0, 7); g.fill();
  for (let i = 0; i < 4; i++) cloud(g, ((t * (10 + i * 4) + i * 330) % (W + 300)) - 150, 80 + i * 46, 34 + i * 9, .8);
  const jx = Math.sin(t * 1.7) * 5, jy = Math.cos(t * 1.3) * 3;
  [['#86c06c', .6, 34, .006], ['#4f9a4f', .7, 30, .009], ['#2c6a3d', .84, 24, .013]].forEach(([c, y, a, f], i) => {
    g.fillStyle = c; g.beginPath(); g.moveTo(0, H);
    for (let x = 0; x <= W + 16; x += 16) g.lineTo(x, H * y + jy * (i + 1) + Math.sin((x + jx * (i + 1) * 3) * f + i * 2) * a + Math.sin(x * f * 2.3 + i) * a * .4);
    g.lineTo(W, H); g.fill();
  });
}
A.camera = app((el, ctx) => {
  const W = 960, H = 720;
  let stream = null, raf = 0, last = Object.keys(api.FS.all()).filter(n => /^Photo /.test(n)).sort().pop() || null;
  const sim = h('canvas', { class: 'cam-feed', width: W, height: H, role: 'img', 'aria-label': 'Simulated viewfinder' });
  const video = h('video', { class: 'cam-feed cam-live', playsinline: '', autoplay: '', hidden: true }); video.muted = true;
  const badge = h('span', { class: 'cam-badge' }, 'Simulated view');
  const flash = h('div', { class: 'cam-flash' });
  const thumb = h('button', { class: 'cam-thumb', type: 'button', 'aria-label': 'Open last photo', onclick: () => ctx.open('photos', last || undefined) });
  const toggle = bt('Start camera', () => (stream ? stop() : start()), 'cam-toggle');
  const r = mk(el, 'camera', ctx, h('div', { class: 'cam-view' }, sim, video, h('div', { class: 'cam-grid' }), h('div', { class: 'cam-focus' }), badge, flash),
    h('div', { class: 'cam-bar' }, thumb, h('button', { class: 'cam-shutter', type: 'button', 'aria-label': 'Take photo', onclick: shoot }), toggle));
  const g = sim.getContext('2d');
  const frame = t => { if (!r.isConnected) return; liveScene(g, W, H, t / 1000); raf = requestAnimationFrame(frame); };
  raf = requestAnimationFrame(frame);
  const setThumb = () => { const f = last && api.FS.all()[last]; thumb.style.backgroundImage = f ? `url("${f.data}")` : ''; };
  setThumb();
  async function start() {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { ctx.toast('This browser can’t use a camera here'); return; }
    toggle.disabled = true;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ video: true });
      if (!r.isConnected) { stop(); return; }
      video.srcObject = stream; video.hidden = false; sim.hidden = true; cancelAnimationFrame(raf);
      await video.play().catch(() => {});
      badge.textContent = 'Camera on'; toggle.textContent = 'Stop camera';
    } catch (e) {
      stream = null;
      ctx.toast(e && e.name === 'NotAllowedError' ? 'Camera permission was not given' : 'No camera found. Showing the simulated view.');
    }
    toggle.disabled = false;
  }
  function stop() {
    if (stream) stream.getTracks().forEach(t => t.stop());
    stream = null; video.srcObject = null; video.hidden = true; sim.hidden = false;
    badge.textContent = 'Simulated view'; toggle.textContent = 'Start camera';
    cancelAnimationFrame(raf); if (r.isConnected) raf = requestAnimationFrame(frame);
  }
  function shoot() {
    const src = stream ? video : sim, w = stream ? video.videoWidth : W, hh = stream ? video.videoHeight : H;
    if (!w || !hh) return;
    const k = Math.min(1, 1024 / Math.max(w, hh)), c = document.createElement('canvas');
    c.width = Math.round(w * k); c.height = Math.round(hh * k);
    c.getContext('2d').drawImage(src, 0, 0, c.width, c.height);
    let data = c.toDataURL('image/png'); if (data.length > 9e5) data = c.toDataURL('image/jpeg', .88); // keep the browser's storage happy
    const d = new Date(), name = `Photo ${ymd(d)} ${pad(d.getHours())}.${pad(d.getMinutes())}.${pad(d.getSeconds())}.png`;
    flash.classList.remove('go'); void flash.offsetWidth; flash.classList.add('go');
    api.FS.save(name, 'image', data);
    if (!api.FS.all()[name]) { ctx.toast('Storage is full. Delete some photos first.'); return; }
    last = name; setThumb(); ctx.toast('Saved ' + name);
  }
  gone(r, () => { cancelAnimationFrame(raf); if (stream) stream.getTracks().forEach(t => t.stop()); });
});

/* =============================== PHOTOS =============================== */
const SAMPLES = [
  ['Sunset Bay', (g, W, H, R) => {
    g.fillStyle = lg(g, 0, H * .6, '#24124f', '#7b2f7d', '#e0546a', '#ffb347'); g.fillRect(0, 0, W, H);
    glow(g, W * .5, H * .58, 280, '255,214,140', .8); g.fillStyle = '#ffe9b0'; g.beginPath(); g.arc(W * .5, H * .58, 46, 0, 7); g.fill();
    g.fillStyle = lg(g, H * .6, H, '#6b2c6e', '#1b0d2e'); g.fillRect(0, H * .6, W, H);
    for (let i = 0; i < 46; i++) { const w = (130 - i * 2) * (R() * .6 + .7); g.fillStyle = `rgba(255,214,150,${.55 - i / 90})`; g.fillRect(W * .5 - w / 2 + (R() - .5) * 24, H * .61 + i * i * .1, w, 2 + i / 14); }
    ridge(g, W, H, H * .61, 14, .02, 0, '#2a1036', null); g.fillStyle = lg(g, H * .6, H, '#6b2c6e', '#1b0d2e'); g.fillRect(W * .2, H * .6, W * .6, H);
  }],
  ['Green Hills', (g, W, H, R) => {
    g.fillStyle = lg(g, 0, H * .7, '#3f8fe0', '#8cc8f5', '#e1f3ff'); g.fillRect(0, 0, W, H);
    for (let i = 0; i < 5; i++) cloud(g, R() * W, 60 + R() * 150, 34 + R() * 40);
    ridge(g, W, H, H * .55, 30, .006, 1, '#8fcf74'); ridge(g, W, H, H * .66, 36, .008, 3, '#5db255'); ridge(g, W, H, H * .8, 30, .011, 5, '#3a8f3f');
    for (let i = 0; i < 90; i++) { g.fillStyle = R() > .5 ? '#fff6' : '#ffd84d'; g.beginPath(); g.arc(R() * W, H * .86 + R() * H * .14, 2 + R() * 2, 0, 7); g.fill(); }
  }],
  ['Night Peaks', (g, W, H, R) => {
    g.fillStyle = lg(g, 0, H, '#060b26', '#1b2a6b', '#4b4d9a'); g.fillRect(0, 0, W, H);
    for (let i = 0; i < 240; i++) { g.fillStyle = `rgba(255,255,255,${R() * .8 + .2})`; const s = R() * 1.8 + .4; g.fillRect(R() * W, R() * H * .6, s, s); }
    glow(g, W * .74, H * .22, 130, '230,235,255', .35); g.fillStyle = '#f3f1e6'; g.beginPath(); g.arc(W * .74, H * .22, 34, 0, 7); g.fill();
    ridge(g, W, H, H * .52, 70, .005, 2, '#2c3270', R); ridge(g, W, H, H * .66, 56, .007, 4, '#1a1e48', R); ridge(g, W, H, H * .82, 30, .01, 1, '#0b0e2a', R);
  }],
  ['Dune Sea', (g, W, H) => {
    g.fillStyle = lg(g, 0, H * .6, '#f3a37f', '#fbd0a0', '#fde9c9'); g.fillRect(0, 0, W, H); glow(g, W * .3, H * .3, 220, '255,248,225', .95);
    ridge(g, W, H, H * .56, 26, .004, 0, '#eeb072'); ridge(g, W, H, H * .68, 34, .005, 2, '#de9152'); ridge(g, W, H, H * .83, 28, .007, 4, '#c3733a');
  }],
  ['Northern Lights', (g, W, H, R) => {
    g.fillStyle = lg(g, 0, H, '#020814', '#06223a', '#0c3b4a'); g.fillRect(0, 0, W, H);
    for (let i = 0; i < 140; i++) { g.fillStyle = `rgba(255,255,255,${R() * .7 + .2})`; g.fillRect(R() * W, R() * H * .8, 1.4, 1.4); }
    g.globalCompositeOperation = 'lighter';
    for (let b = 0; b < 3; b++) for (let x = 0; x < W; x += 3) {
      const y = H * (.32 + b * .09) + Math.sin(x * .006 + b * 2) * 50 + Math.sin(x * .017 + b) * 16, len = 130 + Math.sin(x * .01 + b) * 70, c = b === 1 ? '130,120,255' : '60,255,170';
      const gr = g.createLinearGradient(0, y - len, 0, y); gr.addColorStop(0, `rgba(${c},0)`); gr.addColorStop(1, `rgba(${c},.12)`); g.fillStyle = gr; g.fillRect(x, y - len, 3, len);
    }
    g.globalCompositeOperation = 'source-over';
    g.fillStyle = '#01050b'; g.fillRect(0, H * .9, W, H);
    for (let x = -10; x < W; x += 12 + R() * 14) { const th = 30 + R() * 60; g.beginPath(); g.moveTo(x, H * .91); g.lineTo(x + 9, H * .91 - th); g.lineTo(x + 18, H * .91); g.fill(); }
  }],
  ['Bloom', (g, W, H, R) => {
    g.fillStyle = '#140f2e'; g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 16; i++) { const x = R() * W, y = R() * H, rad = 90 + R() * 220, hu = (190 + R() * 170) % 360, gr = g.createRadialGradient(x, y, 0, x, y, rad); gr.addColorStop(0, `hsla(${hu},90%,60%,.55)`); gr.addColorStop(1, `hsla(${hu},90%,60%,0)`); g.fillStyle = gr; g.fillRect(0, 0, W, H); }
    g.globalCompositeOperation = 'source-over';
  }],
];
let sampleCache = null;
const samples = () => sampleCache || (sampleCache = SAMPLES.map(([name, draw], i) => {
  const c = document.createElement('canvas'); c.width = 900; c.height = 600;
  draw(c.getContext('2d'), 900, 600, rng(i * 977 + 13));
  return { name, src: c.toDataURL('image/jpeg', .9), sample: true };
}));
A.photos = app((el, ctx) => {
  let items = [], idx = -1, vw = null;
  const grid = h('div', { class: 'ap-scroll pt-scroll' });
  const r = mk(el, 'photos', ctx, grid);
  r.tabIndex = -1;
  const load = () => { const fs = api.FS.all(); items = [...Object.keys(fs).filter(n => fs[n].type === 'image').sort().reverse().map(n => ({ name: n, src: fs[n].data })), ...samples()]; };
  const tile = it => h('button', { class: 'pt-tile', type: 'button', title: it.name, 'aria-label': it.name, onclick: () => view(items.indexOf(it)) }, h('img', { src: it.src, alt: '', decoding: 'async' }));
  function draw() {
    load(); const mine = items.filter(i => !i.sample);
    grid.replaceChildren(head('Library', h('small', { class: 'ap-meta' }, items.length + ' photos')),
      h('h3', { class: 'pt-sec' }, 'Your pictures'),
      mine.length ? h('div', { class: 'pt-grid' }, mine.map(tile)) : empty('Photos you take in Camera and pictures you save in Paint show up here.', bt('Open Camera', () => ctx.open('camera'))),
      h('h3', { class: 'pt-sec' }, 'Samples'), h('div', { class: 'pt-grid' }, items.filter(i => i.sample).map(tile)));
  }
  function view(i) {
    if (vw) vw.remove(); vw = null;
    if (i < 0 || !items.length) return;
    idx = (i + items.length) % items.length; const it = items[idx];
    const img = h('img', { src: it.src, alt: it.name, draggable: 'false' });
    let x0 = null;
    const stage = h('div', { class: 'pt-stage', onpointerdown: e => { x0 = e.clientX; }, onpointerup: e => { if (x0 != null && Math.abs(e.clientX - x0) > 50) view(idx + (e.clientX < x0 ? 1 : -1)); x0 = null; } }, img);
    vw = h('div', { class: 'pt-view', role: 'dialog', 'aria-label': it.name },
      h('div', { class: 'pt-vbar' }, ib('close', 'Close', () => view(-1)), h('span', { class: 'pt-vtitle' }, it.name), h('small', {}, `${idx + 1} of ${items.length}`)), stage,
      h('div', { class: 'pt-vbar bottom' }, ib('back', 'Previous', () => view(idx - 1)),
        it.sample ? h('span', { class: 'pt-tag' }, 'Sample photo') : h('span', { class: 'pt-acts' }, ib('edit', 'Edit in Paint', () => ctx.open('paint', it.name)), ib('trash', 'Delete', del)),
        ib('next', 'Next', () => view(idx + 1))));
    r.append(vw); r.focus({ preventScroll: true });
  }
  function del() {
    const it = items[idx]; if (!it || it.sample || !confirm(`Delete “${it.name}”?`)) return;
    api.FS.remove(it.name); ctx.toast('Deleted ' + it.name); draw(); view(Math.min(idx, items.length - 1));
  }
  r.addEventListener('keydown', e => {
    if (!vw) return;
    const k = { ArrowLeft: () => view(idx - 1), ArrowRight: () => view(idx + 1), Escape: () => view(-1), Delete: del }[e.key];
    if (k) { e.preventDefault(); k(); }
  });
  draw();
  if (ctx.arg) view(items.findIndex(i => i.name === ctx.arg));
});

/* ============================== CALENDAR ============================== */
const firstDay = () => { try { const l = new Intl.Locale(navigator.language || 'en-US'), w = l.getWeekInfo ? l.getWeekInfo() : l.weekInfo; return w ? w.firstDay % 7 : 0; } catch { return 0; } };
A.calendar = app((el, ctx) => {
  const now = new Date(); let y = now.getFullYear(), m = now.getMonth(), sel = ymd(now), mode = 'month';
  let evs = store.get('apps.events', null);
  if (!evs) { const d = k => { const x = new Date(); x.setDate(x.getDate() + k); return ymd(x); }; evs = [{ id: 1, date: d(1), time: '09:00', title: 'Plan the week' }, { id: 2, date: d(3), time: '15:30', title: 'Coffee with Mira' }]; store.set('apps.events', evs); }
  const save = () => store.set('apps.events', evs), fd = firstDay();
  const byTime = (a, b) => (a.date + (a.time || '00:00')).localeCompare(b.date + (b.time || '00:00'));
  const title = h('h2', { class: 'ca-title' }), segBox = h('span', { class: 'ca-mode' });
  const grid = h('div', { class: 'ca-grid', role: 'grid' }), day = h('section', { class: 'ca-day' }), body = h('div', { class: 'ap-scroll ca-body' });
  const shift = k => { const d = new Date(y, m + k, 1); y = d.getFullYear(); m = d.getMonth(); draw(); };
  const r = mk(el, 'calendar', ctx, h('div', { class: 'ap-head ca-head' }, ib('back', 'Previous month', () => shift(-1), 'ca-nav'), title, ib('next', 'Next month', () => shift(1), 'ca-nav'),
    bt('Today', () => { const n = new Date(); y = n.getFullYear(); m = n.getMonth(); sel = ymd(n); mode = 'month'; draw(); }, 'ca-today'), segBox), body,
    h('button', { class: 'ap-fab', type: 'button', 'aria-label': 'New event', html: I.plus, onclick: () => { mode = 'month'; draw(); const f = day.querySelector('.ca-add input:not([type=time])'); if (f) f.focus({ preventScroll: true }); } }));
  const evRow = e => h('div', { class: 'ap-row ca-ev' }, h('span', { class: 'ca-time' }, e.time ? fmtHM(e.time) : 'All day'), h('span', { class: 'ap-main' }, h('b', {}, e.title)),
    ib('trash', 'Delete ' + e.title, () => { evs = evs.filter(x => x.id !== e.id); save(); draw(); }));
  function drawMonth() {
    const first = new Date(y, m, 1), start = new Date(y, m, 1 - ((first.getDay() - fd + 7) % 7)), has = new Set(evs.map(e => e.date)), today = ymd(new Date());
    title.textContent = first.toLocaleDateString(undefined, { month: 'long', year: 'numeric' });
    grid.replaceChildren(...[...Array(7)].map((_, i) => h('span', { class: 'ca-wd', 'aria-hidden': 'true' }, new Date(2024, 0, 7 + fd + i).toLocaleDateString(undefined, { weekday: 'narrow' }))),
      ...[...Array(42)].map((_, i) => {
        const d = new Date(start.getFullYear(), start.getMonth(), start.getDate() + i), k = ymd(d);
        return h('button', { class: 'ca-d' + (d.getMonth() !== m ? ' other' : '') + (k === today ? ' today' : '') + (k === sel ? ' sel' : '') + (has.has(k) ? ' has' : ''), type: 'button',
          'aria-label': d.toLocaleDateString(undefined, { dateStyle: 'full' }) + (has.has(k) ? ', has events' : ''), 'aria-pressed': String(k === sel),
          onclick: () => { sel = k; if (d.getMonth() !== m) { y = d.getFullYear(); m = d.getMonth(); } draw(); } }, h('span', {}, d.getDate()));
      }));
    const list = evs.filter(e => e.date === sel).sort(byTime);
    const t = h('input', { class: 'field', type: 'time', 'aria-label': 'Time (optional)' }), tt = h('input', { class: 'field', placeholder: 'New event', 'aria-label': 'Event title', maxlength: 80 });
    day.replaceChildren(h('h3', {}, new Date(sel + 'T12:00').toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long' })),
      list.length ? h('div', { class: 'ap-list' }, list.map(evRow)) : h('p', { class: 'ap-note' }, 'No events. Add one below.'),
      h('form', { class: 'ca-add', onsubmit: e => {
        e.preventDefault(); if (!tt.value.trim()) { tt.focus({ preventScroll: true }); return; }
        evs.push({ id: Date.now(), date: sel, time: t.value, title: tt.value.trim() }); save(); draw(); ctx.toast('Event added');
      } }, t, tt, h('button', { class: 'btn ap-primary' }, 'Add')));
    body.replaceChildren(h('div', { class: 'ca-split' }, grid, day));
  }
  function drawAgenda() {
    const today = ymd(new Date()), up = evs.filter(e => e.date >= today).sort(byTime), groups = {};
    title.textContent = 'Upcoming';
    up.forEach(e => (groups[e.date] = groups[e.date] || []).push(e));
    body.replaceChildren(up.length ? h('div', { class: 'ca-agenda' }, Object.entries(groups).flatMap(([k, list]) => [
      h('h3', { class: 'ca-ag-h' + (k === today ? ' today' : '') }, (k === today ? 'Today · ' : '') + new Date(k + 'T12:00').toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long' })),
      h('div', { class: 'ap-list' }, list.map(evRow))])) : empty('No upcoming events. Pick a day in Month view to add one.'));
  }
  function draw() {
    segBox.replaceChildren(seg([['month', 'Month'], ['agenda', 'Agenda']], mode, v => { mode = v; draw(); }));
    r.dataset.mode = mode; mode === 'month' ? drawMonth() : drawAgenda();
  }
  draw();
});

/* =============================== WEATHER =============================== */
const WX = { 0: ['Clear', 'sun'], 1: ['Mostly clear', 'sun'], 2: ['Partly cloudy', 'part'], 3: ['Cloudy', 'cloud'], 45: ['Fog', 'fog'], 48: ['Freezing fog', 'fog'],
  51: ['Light drizzle', 'rain'], 53: ['Drizzle', 'rain'], 55: ['Heavy drizzle', 'rain'], 56: ['Freezing drizzle', 'rain'], 57: ['Freezing drizzle', 'rain'],
  61: ['Light rain', 'rain'], 63: ['Rain', 'rain'], 65: ['Heavy rain', 'rain'], 66: ['Freezing rain', 'rain'], 67: ['Freezing rain', 'rain'],
  71: ['Light snow', 'snow'], 73: ['Snow', 'snow'], 75: ['Heavy snow', 'snow'], 77: ['Snow grains', 'snow'], 80: ['Showers', 'rain'], 81: ['Showers', 'rain'], 82: ['Heavy showers', 'rain'],
  85: ['Snow showers', 'snow'], 86: ['Snow showers', 'snow'], 95: ['Thunderstorm', 'storm'], 96: ['Storm and hail', 'storm'], 99: ['Storm and hail', 'storm'] };
const CL = (fill, dy = 0) => `<path transform="translate(0 ${dy})" d="M7 18.5a4 4 0 0 1-.4-8 5.5 5.5 0 0 1 10.6 1.4A3.3 3.3 0 0 1 17 18.5z" fill="${fill}"/>`;
const WXI = {
  sun: '<circle cx="12" cy="12" r="4.6" fill="#ffd23f"/><path d="M12 2.5v2.4M12 19.1v2.4M2.5 12h2.4M19.1 12h2.4M5.3 5.3L7 7M17 17l1.7 1.7M5.3 18.7L7 17M17 7l1.7-1.7" stroke="#ffd23f" stroke-width="2" stroke-linecap="round"/>',
  moon: '<path d="M18.5 14.5A7 7 0 1 1 9.5 5.5a5.6 5.6 0 0 0 9 9z" fill="#f5f0c8"/>',
  part: '<circle cx="9" cy="8.5" r="3.8" fill="#ffd23f"/>' + CL('#fff', 1), cloud: CL('#eef2f7'),
  fog: CL('#e5e9ef', -3) + '<path d="M5 19h14M7 22h10" stroke="#e5e9ef" stroke-width="1.8" stroke-linecap="round"/>',
  rain: CL('#e9eef5', -3) + '<path d="M9 18.5l-1 3M13 18.5l-1 3M17 18.5l-1 3" stroke="#7cc8ff" stroke-width="1.8" stroke-linecap="round"/>',
  snow: CL('#f3f6fa', -3) + '<g fill="#fff"><circle cx="8.5" cy="19.5" r="1.1"/><circle cx="12.5" cy="21" r="1.1"/><circle cx="16.5" cy="19.5" r="1.1"/></g>',
  storm: CL('#c9d1dc', -3) + '<path d="M12.5 14.5l-2.5 4h2.5l-1.5 4 4.5-5.5h-2.6l1.6-2.5z" fill="#ffd23f"/>',
};
const wxKind = (code, day = 1) => { const k = (WX[code] || ['', 'cloud'])[1]; return !day && k === 'sun' ? 'moon' : k; };
const wxIcon = (code, day) => `<svg class="we-i" viewBox="0 0 24 24" aria-hidden="true">${WXI[wxKind(code, day)]}</svg>`;
A.weather = app((el, ctx) => {
  const hc = homeCity(); let req = 0;
  let place = store.get('apps.wxPlace', null) || { name: hc[1], lat: hc[2], lon: hc[3] };
  let unit = store.get('apps.wxUnit', null) || (/^America\/(New_York|Chicago|Denver|Los_Angeles|Phoenix|Anchorage|Detroit|Indiana|Boise)/.test(tz()) ? 'fahrenheit' : 'celsius');
  const opt0 = h('option', { value: '' });
  const sel = h('select', { class: 'field we-city', 'aria-label': 'City', onchange: () => { const c = CITIES[+sel.value]; if (sel.value !== '' && c) { place = { name: c[1], lat: c[2], lon: c[3] }; load(); } } }, opt0, CITIES.map((c, i) => h('option', { value: i }, c[1])));
  const ub = bt('', () => { unit = unit === 'celsius' ? 'fahrenheit' : 'celsius'; store.set('apps.wxUnit', unit); load(); }, 'we-unit');
  const out = h('div', { class: 'ap-scroll we-body', 'aria-live': 'polite' });
  const r = mk(el, 'weather', ctx, h('div', { class: 'toolbar we-bar' }, sel, h('button', { class: 'btn we-loc', type: 'button', title: 'Use my location', 'aria-label': 'Use my location', html: I.loc, onclick: locate }, h('span', {}, 'Use my location')), ub, ib('reload', 'Refresh', () => load())), out);
  function msg(title, text, retry) {
    r.dataset.sky = 'none';
    out.replaceChildren(h('div', { class: 'we-msg' }, retry ? null : h('div', { class: 'ap-spin' }), h('b', {}, title), text ? h('p', {}, text) : null, retry ? bt('Try again', () => load(), 'ap-primary') : null));
  }
  async function load() {
    const id = ++req, i = CITIES.findIndex(c => c[1] === place.name);
    if (!place.mine) store.set('apps.wxPlace', place);
    sel.value = i < 0 ? '' : String(i); opt0.textContent = i < 0 ? place.name : 'Choose a city…';
    ub.textContent = unit === 'celsius' ? '°C' : '°F'; ub.setAttribute('aria-label', 'Units: ' + (unit === 'celsius' ? 'Celsius' : 'Fahrenheit') + '. Click to switch.');
    if (!navigator.onLine) { msg('You’re offline', 'Weather shows live data only. Connect to the internet and try again.', true); return; }
    msg('Loading live weather for ' + place.name + '…');
    const u = 'https://api.open-meteo.com/v1/forecast?latitude=' + place.lat + '&longitude=' + place.lon +
      '&current=temperature_2m,apparent_temperature,relative_humidity_2m,wind_speed_10m,weather_code,is_day' +
      '&hourly=temperature_2m,weather_code,precipitation_probability,is_day&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max' +
      '&timezone=auto&forecast_days=7&temperature_unit=' + unit + '&wind_speed_unit=' + (unit === 'fahrenheit' ? 'mph' : 'kmh');
    try {
      const res = await fetch(u); if (!res.ok) throw new Error('HTTP ' + res.status);
      const d = await res.json(); if (id !== req || !r.isConnected) return;
      render(d);
    } catch {
      if (id !== req) return;
      navigator.onLine ? msg('Weather is unavailable', 'The forecast service could not be reached. Please try again in a moment.', true)
        : msg('You’re offline', 'Weather shows live data only. Connect to the internet and try again.', true);
    }
  }
  function render(d) {
    const c = d.current, H = d.hourly, D = d.daily, now = Math.max(0, H.time.findIndex(t => t >= c.time.slice(0, 13)));
    store.set('apps.wxLast', { place: place.name, temp: Math.round(c.temperature_2m) + '°', cond: (WX[c.weather_code] || ['—'])[0], hi: Math.round(D.temperature_2m_max[0]) + '°', lo: Math.round(D.temperature_2m_min[0]) + '°', t: Date.now() });
    const k = wxKind(c.weather_code, c.is_day); r.dataset.sky = !c.is_day ? 'night' : { sun: 'clear', part: 'clear', moon: 'night', storm: 'rain', snow: 'snow', rain: 'rain' }[k] || 'cloud';
    const lo = Math.min(...D.temperature_2m_min), hi = Math.max(...D.temperature_2m_max), span = hi - lo || 1, deg = v => Math.round(v) + '°';
    const hours = H.time.slice(now, now + 24).map((t, i) => { const j = now + i, p = H.precipitation_probability[j];
      return h('div', { class: 'we-h' }, h('small', {}, i ? new Date(t).toLocaleTimeString(undefined, { hour: 'numeric' }) : 'Now'), h('span', { html: wxIcon(H.weather_code[j], H.is_day[j]) }),
        h('small', { class: 'we-pp' }, p >= 20 ? p + '%' : ' '), h('b', {}, deg(H.temperature_2m[j]))); });
    const days = D.time.map((t, i) => { const a = D.temperature_2m_min[i], b = D.temperature_2m_max[i], p = D.precipitation_probability_max[i];
      return h('div', { class: 'we-d' }, h('span', { class: 'we-dn' }, i ? new Date(t + 'T12:00').toLocaleDateString(undefined, { weekday: 'short' }) : 'Today'), h('span', { html: wxIcon(D.weather_code[i]) }),
        h('small', { class: 'we-pp' }, p >= 20 ? p + '%' : ''), h('span', { class: 'we-lo' }, deg(a)),
        h('span', { class: 'we-range' }, h('i', { style: `left:${(a - lo) / span * 100}%;right:${(hi - b) / span * 100}%` })), h('span', { class: 'we-hi' }, deg(b))); });
    out.replaceChildren(
      h('div', { class: 'we-now' }, h('h2', {}, place.name), h('div', { class: 'we-temp' }, deg(c.temperature_2m)), h('div', { class: 'we-cond' }, (WX[c.weather_code] || ['—'])[0]),
        h('div', { class: 'we-hl' }, `H:${deg(D.temperature_2m_max[0])}  L:${deg(D.temperature_2m_min[0])}`)),
      h('section', { class: 'we-card' }, h('h3', {}, `Feels like ${deg(c.apparent_temperature)} · Humidity ${c.relative_humidity_2m}% · Wind ${Math.round(c.wind_speed_10m)} ${d.current_units.wind_speed_10m}`), h('div', { class: 'we-hours' }, hours)),
      h('section', { class: 'we-card' }, h('h3', {}, '7-day forecast'), h('div', { class: 'we-days' }, days)),
      h('p', { class: 'we-src' }, 'Live data from Open-Meteo.com · updated ' + fmtT(Date.now())));
  }
  function locate() {
    if (!navigator.geolocation) { ctx.toast('Location isn’t available in this browser'); return; }
    ctx.toast('Finding your location…');
    navigator.geolocation.getCurrentPosition(p => { place = { name: 'My location', mine: true, lat: +p.coords.latitude.toFixed(3), lon: +p.coords.longitude.toFixed(3) }; load(); },
      e => ctx.toast(e.code === 1 ? 'Location permission was not given' : 'Couldn’t find your location'), { timeout: 12000, maximumAge: 6e5 });
  }
  const online = () => r.isConnected && load();
  addEventListener('online', online); gone(r, () => removeEventListener('online', online));
  load();
});

/* ================================ MUSIC ================================ */
/* Four original tunes, composed here from a seed and played live with the Web Audio API. */
const TRACKS = [
  { name: 'Morning Loop', mood: 'Bright and easy', bpm: 96, bars: 32, root: 60, minor: 0, prog: [0, 5, 3, 4], lead: 'triangle', bass: 'sine', pad: 'sine', arp: 'sine', arpOct: 12, drums: .5, dens: .55, cut: 5200, seed: 7, art: ['#ffb36b', '#ff5e8a'] },
  { name: 'Night Drive', mood: 'Neon cruise', bpm: 108, bars: 32, root: 57, minor: 1, prog: [0, 5, 2, 6], lead: 'sawtooth', bass: 'sawtooth', pad: 'triangle', arp: 'square', arpOct: 0, drums: 1, dens: .45, cut: 2600, seed: 21, art: ['#3b2c85', '#e0459b'] },
  { name: 'Paper Boats', mood: 'Music box lullaby', bpm: 80, bars: 28, root: 65, minor: 0, prog: [0, 3, 5, 4], lead: 'sine', bass: 'triangle', pad: 'sine', arp: 'sine', arpOct: 24, drums: 0, dens: .6, cut: 7000, seed: 3, art: ['#36d1c4', '#5b86e5'] },
  { name: 'Pixel Garden', mood: 'Chiptune bounce', bpm: 132, bars: 48, root: 62, minor: 0, prog: [0, 4, 5, 3], lead: 'square', bass: 'square', pad: 'triangle', arp: 'square', arpOct: 12, drums: .8, dens: .7, cut: 4200, seed: 42, art: ['#a8e063', '#22c1c3'] },
];
const mtof = m => 440 * Math.pow(2, (m - 69) / 12);
function compose(T) {
  const R = rng(T.seed * 7919 + 1), sc = T.minor ? [0, 2, 3, 5, 7, 8, 10] : [0, 2, 4, 5, 7, 9, 11];
  const deg = d => T.root + sc[((d % 7) + 7) % 7] + 12 * Math.floor(d / 7);
  const phrase = () => { // 4 bars: chord tones on the beats, steps between, a held note to finish
    const p = Array(64).fill(null); let cur = 9;
    for (let s = 0; s < 64; s += 2) {
      const ch = T.prog[s >> 4], beat = s % 4 === 0;
      if (s > 56) { if (s === 58) p[s] = ch + 7; continue; }
      if (R() > (beat ? T.dens + .3 : T.dens * .55)) continue;
      if (beat) { const opts = [ch + 7, ch + 9, ch + 11, ch + 14].filter(x => x <= 16 && x !== cur); cur = R() < .3 ? opts[(R() * opts.length) | 0] : opts.reduce((a, b) => (Math.abs(b - cur) < Math.abs(a - cur) ? b : a)); }
      else cur = Math.max(6, Math.min(15, cur + (R() < .5 ? -1 : 1)));
      p[s] = cur;
    }
    return p;
  };
  const a = phrase(), b = phrase(), lead = [];
  for (let bar = 0; bar < T.bars; bar += 4) { const sec = bar / 4; lead.push(...(sec === 0 ? Array(64).fill(null) : sec % 4 === 3 ? b : sec % 2 ? a : b)); }
  const notes = lead.map((d, i) => { if (d == null) return null; let n = 1; while (n < 6 && lead[i + n] == null && i + n < lead.length) n++; return { m: deg(d), d: n }; });
  return { deg, notes };
}
A.music = app((el, ctx) => {
  let tk = store.get('apps.track', 0) % TRACKS.length, ac = null, master = null, an = null, bus = null, noise = null, song = compose(TRACKS[tk]);
  let playing = false, pos = 0, startAt = 0, step = 0, nextT = 0, timer = 0, raf = 0, seeking = false, endT = 0;
  const T = () => TRACKS[tk], sd = () => 60 / T().bpm / 4, dur = () => T().bars * 16 * sd();
  const now = () => (playing ? Math.min(dur(), ac.currentTime - startAt) : pos);
  const viz = h('canvas', { class: 'mu-viz', width: 300, height: 120, 'aria-hidden': 'true' });
  const art = h('div', { class: 'mu-art', html: api.GLYPH.music }, viz);
  const ttl = h('b', { class: 'mu-title' }), sub = h('small', { class: 'mu-sub' });
  const tCur = h('small', {}, '0:00'), tDur = h('small', {}, '0:00');
  const seek = h('input', { type: 'range', class: 'mu-seek', min: 0, max: 1000, value: 0, 'aria-label': 'Position',
    oninput: () => { seeking = true; tCur.textContent = msec(seek.value / 1000 * dur()); },
    onchange: () => { seeking = false; const p = seek.value / 1000 * dur(); if (playing) play(p); else { pos = p; ui(); } } });
  const pp = h('button', { class: 'mu-pp', type: 'button', onclick: () => (playing ? pause() : play()) });
  const vol = h('input', { type: 'range', class: 'mu-vol', min: 0, max: 100, value: store.get('apps.vol', 70), 'aria-label': 'Volume',
    oninput: () => { store.set('apps.vol', +vol.value); if (master) master.gain.value = vol.value / 100 * .8; } });
  const list = h('div', { class: 'ap-list mu-list' });
  const r = mk(el, 'music', ctx, h('div', { class: 'ap-scroll mu-scroll' }, h('div', { class: 'mu-top' }, art, h('div', { class: 'mu-info' },
    h('div', { class: 'mu-meta' }, ttl, sub), h('div', { class: 'mu-seekrow' }, seek, h('div', { class: 'mu-times' }, tCur, tDur)),
    h('div', { class: 'mu-ctrls' }, ib('prev', 'Previous', () => skip(-1)), pp, ib('skip', 'Next', () => skip(1))),
    h('label', { class: 'mu-volrow', html: I.vol }, vol))), h('h3', { class: 'mu-h' }, 'Up next'), list,
    h('p', { class: 'ap-note' }, 'Original tunes, composed and played live by your browser.')));
  function ensure() {
    if (ac) return;
    ac = new (window.AudioContext || window.webkitAudioContext)();
    master = ac.createGain(); master.gain.value = vol.value / 100 * .8; an = ac.createAnalyser(); an.fftSize = 128;
    master.connect(an); an.connect(ac.destination);
    noise = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const ch = noise.getChannelData(0); for (let i = 0; i < ch.length; i++) ch[i] = Math.random() * 2 - 1;
  }
  const voice = (t, f, len, type, v, att = .01) => {
    const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.value = f;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + att); g.gain.exponentialRampToValueAtTime(.0005, t + Math.max(att + .03, len));
    o.connect(g); g.connect(bus); o.start(t); o.stop(t + len + .05);
  };
  const hit = (t, type, v, len, freq) => {
    const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = noise; f.type = type; f.frequency.value = freq;
    g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0005, t + len); s.connect(f); f.connect(g); g.connect(bus); s.start(t); s.stop(t + len + .02);
  };
  const kick = (t, v) => { const o = ac.createOscillator(), g = ac.createGain(); o.frequency.setValueAtTime(140, t); o.frequency.exponentialRampToValueAtTime(42, t + .14);
    g.gain.setValueAtTime(.55 * v, t); g.gain.exponentialRampToValueAtTime(.0005, t + .28); o.connect(g); g.connect(bus); o.start(t); o.stop(t + .3); };
  function playStep(i, t) {
    const X = T(), s = i % 16, bar = i >> 4, ch = X.prog[bar % X.prog.length], d = sd(), D = song.deg;
    if (s === 0) [0, 2, 4].forEach(k => voice(t, mtof(D(ch + k)), d * 16, X.pad, .035, .3));
    if (s === 0 || s === 8 || (X.drums > .7 && s === 11)) voice(t, mtof(D(ch) - 24), d * (s === 11 ? 2 : 6), X.bass, X.bass === 'sine' ? .22 : .09);
    if (s % 2 === 0 && bar > 0) voice(t, mtof(D(ch + [0, 2, 4, 7, 4, 2, 0, 2][(s / 2) % 8]) + X.arpOct), d * 1.8, X.arp, X.arp === 'sine' ? .05 : .025);
    const n = song.notes[i]; if (n) voice(t, mtof(n.m), n.d * d * .92, X.lead, X.lead === 'sine' ? .12 : X.lead === 'triangle' ? .11 : .05, .012);
    if (X.drums && bar > 0) {
      if (s === 0 || s === 8 || (s === 10 && X.drums > .7)) kick(t, X.drums);
      if (s === 4 || s === 12) hit(t, 'bandpass', .3 * X.drums, .16, 1800);
      if (s % 2 === 0) hit(t, 'highpass', (s % 4 ? .05 : .09) * X.drums, .045, 7500);
    }
  }
  function sched() {
    while (nextT < ac.currentTime + .15) {
      if (step >= song.notes.length) { clearInterval(timer); endT = setTimeout(() => skip(1), Math.max(0, (nextT - ac.currentTime) * 1000 + 600)); return; }
      playStep(step++, nextT); nextT += sd();
    }
  }
  function cut() {
    clearInterval(timer); clearTimeout(endT); cancelAnimationFrame(raf);
    if (bus) { const b = bus; b.gain.setTargetAtTime(0, ac.currentTime, .02); setTimeout(() => b.disconnect(), 250); bus = null; }
  }
  function play(from = pos) {
    ensure(); ac.resume(); cut();
    if (from >= dur() - .2) from = 0;
    bus = ac.createGain(); const f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = T().cut; bus.connect(f); f.connect(master);
    step = Math.floor(from / sd()); nextT = ac.currentTime + .06; startAt = nextT - step * sd();
    playing = true; timer = setInterval(sched, 25); sched(); ui(); loop();
    if ('mediaSession' in navigator && window.MediaMetadata) navigator.mediaSession.metadata = new MediaMetadata({ title: T().name, artist: 'ErrorOS Sound', album: 'Made in your browser' });
  }
  function pause() { pos = now(); playing = false; cut(); ui(); }
  function skip(k) {
    const was = playing;
    if (k < 0 && now() > 3) { pos = 0; if (playing) play(0); else ui(); return; }
    cut(); playing = false; tk = (tk + k + TRACKS.length) % TRACKS.length; store.set('apps.track', tk); song = compose(T()); pos = 0;
    was ? play(0) : ui();
  }
  const g2 = viz.getContext('2d'), bins = new Uint8Array(64);
  function loop() {
    if (!r.isConnected || !playing) return;
    const p = now();
    if (!seeking) { seek.value = Math.round(p / dur() * 1000); tCur.textContent = msec(p); }
    an.getByteFrequencyData(bins); g2.clearRect(0, 0, 300, 120); g2.fillStyle = 'rgba(255,255,255,.55)';
    for (let i = 0; i < 30; i++) { const v = bins[i + 1] / 255 * 110 + 2; g2.fillRect(i * 10 + 1, 120 - v, 7, v); }
    raf = requestAnimationFrame(loop);
  }
  function ui() {
    const X = T();
    ttl.textContent = X.name; sub.textContent = 'ErrorOS Sound · ' + X.mood; tDur.textContent = msec(dur());
    if (!playing) { seek.value = Math.round(pos / dur() * 1000); tCur.textContent = msec(pos); g2.clearRect(0, 0, 300, 120); }
    art.style.background = `linear-gradient(135deg, ${X.art[0]}, ${X.art[1]})`;
    r.classList.toggle('playing', playing);
    pp.innerHTML = playing ? I.pause : I.play; pp.setAttribute('aria-label', playing ? 'Pause' : 'Play');
    list.replaceChildren(...TRACKS.map((t, i) => h('button', { class: 'ap-row' + (i === tk ? ' sel' : ''), type: 'button', 'aria-current': i === tk ? 'true' : null,
      onclick: () => { if (i === tk) { playing ? pause() : play(); return; } cut(); playing = false; tk = i; store.set('apps.track', i); song = compose(t); pos = 0; play(0); } },
      h('span', { class: 'mu-dot', style: `background:linear-gradient(135deg, ${t.art[0]}, ${t.art[1]})` }, i === tk && playing ? h('i', { class: 'mu-eq' }, h('b'), h('b'), h('b')) : String(i + 1)),
      h('span', { class: 'ap-main' }, h('b', {}, t.name), h('small', {}, t.mood)), h('span', { class: 'ap-meta' }, msec(t.bars * 16 * 15 / t.bpm)))));
  }
  r.addEventListener('keydown', e => { if (e.key === ' ' && e.target.tagName !== 'INPUT' && e.target.tagName !== 'BUTTON') { e.preventDefault(); playing ? pause() : play(); } });
  ui();
  gone(r, () => { cut(); playing = false; if (ac) ac.close(); });
});

/* ================================= MAIL ================================= */
const MAIL0 = () => { const n = Date.now(), from = 'ErrorOS Team <team@deskera.local>'; return {
  inbox: [
    { id: 'w1', from, subject: 'Welcome to ErrorOS', t: n - 72e5, unread: true, body: 'Hi there,\n\nWelcome to ErrorOS: desktops and phones from every era, running right in your browser.\n\nOpen apps from the Start menu, the dock or the home screen. Drag windows around, pull down the shade on phones, and switch eras any time in Settings.\n\nHave fun exploring!\nThe ErrorOS Team' },
    { id: 'w2', from, subject: 'Five things to try today', t: n - 936e5, unread: true, body: '1. Take a photo in Camera (a simulated view until you press Start camera).\n2. Draw something in Paint and find it again in Files.\n3. Check the live forecast in Weather.\n4. Play an original tune in Music.\n5. Text the ErrorOS helper in Messages.\n\nEnjoy!\nThe ErrorOS Team' },
    { id: 'w3', from, subject: 'Your mail stays on this device', t: n - 18e7, body: 'A quick note about this Mail app: it is local only.\n\nMessages you “send” are saved in your Sent folder in this browser. They are never delivered and never leave your device. No account, no server, no tracking.\n\nThe ErrorOS Team' }],
  sent: [], drafts: [] }; };
A.mail = app((el, ctx) => {
  let box = store.get('apps.mail', null) || MAIL0(), folder = 'inbox', openId = null;
  const save = () => store.set('apps.mail', box);
  const FOLD = [['inbox', 'Inbox'], ['sent', 'Sent'], ['drafts', 'Drafts']];
  const nav = h('nav', { class: 'ml-folders', 'aria-label': 'Folders' }), list = h('div', { class: 'ap-scroll ml-list' }), read = h('section', { class: 'ap-detail ml-read' }), ftitle = h('h2', {});
  const r = mk(el, 'mail', ctx, h('div', { class: 'ap-split ml-split' }, nav,
    h('section', { class: 'ap-side' }, h('div', { class: 'ap-head' }, ftitle, ib('edit', 'Compose', () => compose(), 'ap-new ap-tint')), list,
      h('p', { class: 'ap-note ml-local' }, 'Local only: mail never leaves this browser.'),
      h('button', { class: 'ap-fab', type: 'button', 'aria-label': 'Compose', html: I.edit, onclick: () => compose() })), read));
  const who = s => (s || '').replace(/\s*<.*>/, '') || '(no recipient)';
  function drawAll() {
    const name = FOLD.find(f => f[0] === folder)[1], unread = box.inbox.filter(m => m.unread).length;
    ftitle.textContent = name; ctx.setTitle(name + ' - Mail');
    nav.replaceChildren(...FOLD.map(([id, label]) => h('button', { type: 'button', class: id === folder ? 'on' : '', 'aria-current': id === folder ? 'true' : null, onclick: () => { folder = id; openId = null; r.classList.remove('show-detail'); drawAll(); } },
      h('span', {}, label), id === 'inbox' && unread ? h('small', {}, unread) : id !== 'inbox' && box[id].length ? h('small', { class: 'n' }, box[id].length) : null)));
    const ms = box[folder].slice().sort((a, b) => b.t - a.t);
    list.replaceChildren(ms.length ? h('div', { class: 'ap-list' }, ms.map(m => h('button', { class: 'ap-row ml-row' + (m.unread ? ' unread' : '') + (m.id === openId ? ' sel' : ''), type: 'button', onclick: () => (folder === 'drafts' ? compose(m) : openMsg(m.id)) },
      h('span', { class: 'ap-main' }, h('span', { class: 'ml-top' }, h('b', {}, folder === 'inbox' ? who(m.from) : 'To: ' + who(m.to)), h('small', { class: 'ap-meta' }, when(m.t))),
        h('span', { class: 'ml-subj' }, m.subject || '(no subject)'), h('small', {}, (m.body || '').replace(/\s+/g, ' ').slice(0, 90)))))) : empty(folder === 'inbox' ? 'Your inbox is empty.' : `Nothing in ${name} yet.`));
    if (!openId && !read.querySelector('form')) read.replaceChildren(empty('No message selected.'));
  }
  function openMsg(id) {
    const m = box[folder].find(x => x.id === id); if (!m) return;
    openId = id; if (m.unread) { m.unread = false; save(); }
    r.classList.add('show-detail');
    read.replaceChildren(h('div', { class: 'ap-head ml-acts' }, ib('back', 'Back', () => { openId = null; r.classList.remove('show-detail'); drawAll(); }, 'ap-backbtn'), h('span', { class: 'ap-grow' }),
      folder === 'inbox' ? ib('reply', 'Reply', () => compose({ to: (m.from.match(/<(.+)>/) || [0, m.from])[1], subject: /^re:/i.test(m.subject) ? m.subject : 'Re: ' + m.subject, body: `\n\nOn ${new Date(m.t).toLocaleString()}, ${who(m.from)} wrote:\n> ` + m.body.split('\n').join('\n> ') }, true)) : null,
      ib('trash', 'Delete', () => { box[folder] = box[folder].filter(x => x.id !== id); save(); openId = null; r.classList.remove('show-detail'); ctx.toast('Message deleted'); drawAll(); })),
      h('article', { class: 'ap-scroll ml-msg' }, h('h2', {}, m.subject || '(no subject)'),
        h('div', { class: 'ml-from' }, avatar(who(folder === 'inbox' ? m.from : m.to)), h('span', { class: 'ap-main' }, h('b', {}, folder === 'inbox' ? m.from : 'To: ' + m.to), h('small', {}, new Date(m.t).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' })))),
        h('div', { class: 'ml-body' }, m.body)));
    drawAll();
  }
  function compose(d = {}, isReply) {
    const draft = folder === 'drafts' && d.id ? d : null;
    openId = null; r.classList.add('show-detail');
    const to = h('input', { class: 'field', type: 'email', multiple: true, placeholder: 'name@example.com', 'aria-label': 'To', value: d.to || '' });
    const subj = h('input', { class: 'field', placeholder: 'Subject', 'aria-label': 'Subject', value: d.subject || '', maxlength: 140 });
    const body = h('textarea', { class: 'field', 'aria-label': 'Message', rows: 8 }); body.value = d.body || '';
    const done = (msgTxt, f) => { if (draft) box.drafts = box.drafts.filter(x => x.id !== draft.id); save(); ctx.toast(msgTxt); folder = f; r.classList.remove('show-detail'); read.replaceChildren(); drawAll(); };
    const item = () => ({ id: 'm' + Date.now(), to: to.value.trim(), subject: subj.value.trim(), body: body.value, t: Date.now() });
    read.replaceChildren(h('form', { class: 'ml-compose', onsubmit: e => {
      e.preventDefault();
      if (!to.value.trim()) { to.focus({ preventScroll: true }); ctx.toast('Add a recipient'); return; }
      box.sent.push(item()); done('Saved to Sent. Nothing was delivered: Mail is local only.', 'sent');
    } }, h('div', { class: 'ap-head' }, ib('back', 'Back', () => { r.classList.remove('show-detail'); read.replaceChildren(); drawAll(); }, 'ap-backbtn'), h('h2', {}, isReply ? 'Reply' : 'New message')),
      h('p', { class: 'ml-banner' }, 'Local only: sending saves a copy in Sent on this device. No email is delivered.'),
      h('label', {}, h('span', {}, 'To'), to), h('label', {}, h('span', {}, 'Subject'), subj), body,
      h('div', { class: 'ap-actions' }, bt('Discard', () => { if (draft) { box.drafts = box.drafts.filter(x => x.id !== draft.id); save(); } r.classList.remove('show-detail'); read.replaceChildren(); drawAll(); }),
        bt('Save draft', () => { box.drafts.push(item()); done('Draft saved', folder === 'drafts' ? 'drafts' : folder); }),
        h('button', { class: 'btn ap-primary', html: I.send }, h('span', {}, 'Send')))));
    drawAll(); setTimeout(() => (d.to ? body : to).focus({ preventScroll: true }), 60);
    if (isReply) body.setSelectionRange(0, 0);
  }
  drawAll();
});

/* ================================= MAPS ================================= */
A.maps = app((el, ctx) => {
  const hc = homeCity();
  let at = store.get('apps.mapAt', null) || { lat: hc[2], lon: hc[3], z: 11, label: hc[1] }, busy = false, lastReq = 0, tmr = 0, lastQ = '', lastRes = [];
  const frame = h('iframe', { class: 'mp-frame', title: 'Map', referrerpolicy: 'strict-origin-when-cross-origin' });
  const q = h('input', { class: 'field', type: 'search', placeholder: 'Search for a place', 'aria-label': 'Search for a place', enterkeyhint: 'search', autocomplete: 'off' });
  const results = h('div', { class: 'mp-results', hidden: true, role: 'listbox' }), note = h('div', { class: 'mp-off', hidden: true });
  const link = h('a', { class: 'btn mp-open', target: '_blank', rel: 'noopener' }, 'Open in OpenStreetMap');
  const go = h('button', { class: 'btn ap-primary mp-go', html: I.search, 'aria-label': 'Search' });
  const r = mk(el, 'maps', ctx, h('form', { class: 'toolbar mp-bar', onsubmit: e => { e.preventDefault(); clearTimeout(tmr); tmr = setTimeout(run, 300); } }, q, go,
    h('button', { class: 'btn mp-loc', type: 'button', title: 'Locate me', 'aria-label': 'Locate me', html: I.loc, onclick: locate }, h('span', {}, 'Locate me'))), h('div', { class: 'mp-wrap' }, frame, link, results, note));
  const f5 = v => (+v).toFixed(5);
  function show(p) {
    at = p; if (!p.mine) store.set('apps.mapAt', p); // your own position is never saved
    let bb = p.bbox;
    if (!bb) { const dx = 180 / Math.pow(2, p.z) * 1.6, dy = dx * Math.cos(p.lat * Math.PI / 180) * .75; bb = [p.lon - dx, p.lat - dy, p.lon + dx, p.lat + dy]; }
    frame.src = 'https://www.openstreetmap.org/export/embed.html?bbox=' + bb.map(f5).join('%2C') + '&layer=mapnik' + (p.marker ? `&marker=${f5(p.lat)}%2C${f5(p.lon)}` : '');
    link.href = 'https://www.openstreetmap.org/' + (p.marker ? `?mlat=${f5(p.lat)}&mlon=${f5(p.lon)}` : '') + `#map=${p.z}/${f5(p.lat)}/${f5(p.lon)}`;
    note.hidden = navigator.onLine;
    if (!navigator.onLine) note.replaceChildren(h('b', {}, 'You’re offline'), h('p', {}, 'The map needs an internet connection.'), bt('Try again', () => show(at), 'ap-primary'));
  }
  const place = it => {
    const b = it.boundingbox ? it.boundingbox.map(Number) : null, z = it.type === 'city' || it.addresstype === 'city' ? 12 : 15;
    show({ lat: +it.lat, lon: +it.lon, z, label: it.display_name, marker: true, bbox: b ? [b[2], b[0], b[3], b[1]] : null });
    results.hidden = true;
  };
  const listResults = arr => {
    results.replaceChildren(...arr.map(it => h('button', { type: 'button', role: 'option', onclick: () => place(it) }, h('b', {}, it.display_name.split(',')[0]), h('small', {}, it.display_name.split(',').slice(1, 4).join(',')))),
      h('button', { type: 'button', class: 'mp-x', onclick: () => { results.hidden = true; } }, 'Close'));
    results.hidden = arr.length < 2;
  };
  async function run() { // one request per search, at most one per second (the Nominatim usage policy)
    const text = q.value.trim(); if (!text || busy) return;
    if (text === lastQ && lastRes.length) { place(lastRes[0]); listResults(lastRes); return; }
    if (!navigator.onLine) { ctx.toast('You’re offline'); return; }
    busy = true; go.disabled = true;
    const wait = 1100 - (Date.now() - lastReq); if (wait > 0) await new Promise(ok => setTimeout(ok, wait));
    lastReq = Date.now();
    try {
      const res = await fetch('https://nominatim.openstreetmap.org/search?format=json&limit=5&q=' + encodeURIComponent(text) + '&accept-language=' + encodeURIComponent(navigator.language || 'en'));
      if (!res.ok) throw new Error('HTTP ' + res.status);
      const arr = await res.json(); lastQ = text; lastRes = arr;
      if (!arr.length) ctx.toast('No places found for “' + text + '”'); else { place(arr[0]); listResults(arr); }
    } catch { ctx.toast('Search isn’t reachable right now. Try again soon.'); }
    busy = false; go.disabled = false;
  }
  function locate() {
    if (!navigator.geolocation) { ctx.toast('Location isn’t available in this browser'); return; }
    ctx.toast('Finding your location…');
    navigator.geolocation.getCurrentPosition(p => show({ lat: p.coords.latitude, lon: p.coords.longitude, z: 15, label: 'You are here', marker: true, mine: true }),
      e => ctx.toast(e.code === 1 ? 'Location permission was not given' : 'Couldn’t find your location'), { timeout: 12000, maximumAge: 6e4 });
  }
  if (ctx.arg) { q.value = String(ctx.arg); run(); }
  show(at);
  const online = () => r.isConnected && show(at);
  addEventListener('online', online); gone(r, () => removeEventListener('online', online));
});

/* ---------- shared with calls.js (the call engine), which this file loads ---------- */
const kit = fn => (...a) => { api = api || window.ErrorOS; h = api.h; store = api.store; return fn(...a); };
window.ErrorOSPhoneKit = {
  ASSIST, contacts: kit(contacts), nameFor: kit(nameFor), numFor: kit(numFor), fmtNum, digits, isBot, recents: kit(recents), addRecent: kit(addRecent),
  avatar: kit(avatar), botReply, mmss,
  sendMessage: kit((name, text) => { // append one of my messages to a thread (quick replies from the call screen)
    const th = store.get('apps.threads', null) || THREADS0();
    let t = th.find(x => x.name.toLowerCase() === name.toLowerCase()); if (!t) { t = { name, msgs: [] }; th.unshift(t); }
    t.msgs.push({ me: true, text, t: Date.now() }); store.set('apps.threads', th);
    document.dispatchEvent(new CustomEvent('erroros:threads'));
  }),
};
if (!document.querySelector('script[src^="calls.js"]')) {
  const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = 'calls.css'; document.head.append(l);
  const sc = document.createElement('script'); sc.src = 'calls.js'; sc.defer = true; document.head.append(sc);
}
})();
