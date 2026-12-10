/* ErrorOS era i2027 "Slab · Concept 2027": our own idea of the phone after liquid glass.
Hooks reshape the shared phone parts: holographic glass, a live pill that springs open for
events and folds back, widgets on the first page, glass toolbars with large titles, a card
switcher with live snapshots, glass Control Centre modules and a swipe-up home gesture.
All artwork and the app palette are original ErrorOS designs. */
(window.DeskEraHooks = window.DeskEraHooks || {})['i2027'] = (() => {
const S = (vb, body, extra = '') => `<svg viewBox="${vb}" aria-hidden="true" ${extra}>${body}</svg>`;
const G = {
sig: S('0 0 18 12', '<rect x="0" y="7.6" width="3.1" height="4.4" rx="1"/><rect x="4.95" y="5.1" width="3.1" height="6.9" rx="1"/><rect x="9.9" y="2.6" width="3.1" height="9.4" rx="1"/><rect x="14.85" y="0" width="3.1" height="12" rx="1"/>'),
wifi: S('0 0 16 12', '<path d="M1.25 4.4a9.6 9.6 0 0 1 13.5 0" fill="none" stroke="currentColor" stroke-width="2.15" stroke-linecap="round"/><path d="M3.95 7.15a5.7 5.7 0 0 1 8.1 0" fill="none" stroke="currentColor" stroke-width="2.15" stroke-linecap="round"/><path d="M8 11.4 6.05 9.5a2.8 2.8 0 0 1 3.9 0z" fill="currentColor" stroke="currentColor" stroke-width="1.1" stroke-linejoin="round"/>'),
lock: S('0 0 14 18', '<path d="M3.2 7.6V5.3a3.8 3.8 0 0 1 7.6 0v2.3" fill="none" stroke="currentColor" stroke-width="1.9"/><rect x=".8" y="7.2" width="12.4" height="10.2" rx="2.6" fill="currentColor"/>'),
torch: S('0 0 24 24', '<path fill-rule="evenodd" fill="currentColor" d="M7.4 2.4h9.2c.7 0 1.2.5 1.2 1.2v2.2c0 .4-.1.8-.3 1.1l-2.2 3.5v9.9c0 1-.8 1.8-1.8 1.8h-3c-1 0-1.8-.8-1.8-1.8V10.4L6.5 6.9c-.2-.3-.3-.7-.3-1.1V3.6c0-.7.5-1.2 1.2-1.2zM12 12.6a1.45 1.45 0 1 0 0 2.9 1.45 1.45 0 0 0 0-2.9z"/>'),
cam: S('0 0 24 24', '<path fill-rule="evenodd" fill="currentColor" d="M9.2 4.4h5.6c.6 0 1.1.3 1.4.8l.9 1.5h2.2a2.6 2.6 0 0 1 2.6 2.6v8.4a2.6 2.6 0 0 1-2.6 2.6H4.7a2.6 2.6 0 0 1-2.6-2.6V9.3a2.6 2.6 0 0 1 2.6-2.6h2.2l.9-1.5c.3-.5.8-.8 1.4-.8zM12 8.7a4.6 4.6 0 1 0 0 9.2 4.6 4.6 0 0 0 0-9.2zm0 1.7a2.9 2.9 0 1 1 0 5.8 2.9 2.9 0 0 1 0-5.8z"/>'),
chev: S('0 0 24 24', '<path d="M14.6 5.2 7.9 12l6.7 6.8" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>'),
dots: S('0 0 24 24', '<circle cx="5.6" cy="12" r="1.9" fill="currentColor"/><circle cx="12" cy="12" r="1.9" fill="currentColor"/><circle cx="18.4" cy="12" r="1.9" fill="currentColor"/>'),
plus: S('0 0 24 24', '<path d="M12 5.5v13M5.5 12h13" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round"/>'),
power: S('0 0 24 24', '<path d="M12 3.8v7.4M7.3 6.6a7.2 7.2 0 1 0 9.4 0" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round"/>'),
loc: S('0 0 12 12', '<path d="M11.2.8 1 5.2l4.5 1.3 1.3 4.5z" fill="currentColor"/>'),
sun: S('0 0 24 24', '<circle cx="12" cy="12" r="4.6" fill="currentColor"/><g stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M12 1.8v2.4M12 19.8v2.4M1.8 12h2.4M19.8 12h2.4M4.8 4.8l1.7 1.7M17.5 17.5l1.7 1.7M4.8 19.2l1.7-1.7M17.5 6.5l1.7-1.7"/></g>'),
note: S('0 0 24 24', '<path d="M9.5 17.2V6.6l9-2.1v10.6" fill="none" stroke="currentColor" stroke-width="2"/><ellipse cx="7.4" cy="17.4" rx="2.6" ry="2.1" fill="currentColor"/><ellipse cx="16.4" cy="15.3" rx="2.6" ry="2.1" fill="currentColor"/>'),
airplay: S('0 0 24 24', '<path d="M7 17.5H5a2 2 0 0 1-2-2v-9a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-2" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><path d="M12 14.5l4.5 5.5h-9z" fill="currentColor"/>'),
heart: S('0 0 24 24', '<path d="M12 20.5s-8-4.8-8-10.6A4.4 4.4 0 0 1 12 7.3a4.4 4.4 0 0 1 8 2.6c0 5.8-8 10.6-8 10.6z" fill="currentColor"/>'),
house: S('0 0 24 24', '<path d="M3.5 11 12 4l8.5 7v9h-6v-5.5h-5V20h-6z" fill="currentColor"/>'),
antenna: S('0 0 24 24', '<path d="M7 7a7 7 0 0 0 0 10M17 7a7 7 0 0 1 0 10M9.6 9.6a3.4 3.4 0 0 0 0 4.8M14.4 9.6a3.4 3.4 0 0 1 0 4.8" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><circle cx="12" cy="12" r="1.5" fill="currentColor"/>'),
mirror: S('0 0 24 24', '<rect x="2.6" y="4" width="13.4" height="10" rx="2.2" fill="none" stroke="currentColor" stroke-width="2"/><rect x="8" y="9.6" width="13.4" height="10" rx="2.2" fill="currentColor"/>'),
srch: S('0 0 24 24', '<circle cx="10.5" cy="10.5" r="6.2" fill="none" stroke="currentColor" stroke-width="2.4"/><path d="m15.2 15.2 5 5" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/>'),
cmenu: S('0 0 24 24', '<rect x="5" y="3" width="14" height="18" rx="3.2" fill="none" stroke="currentColor" stroke-width="1.9"/><path d="M8.5 7.5h7M8.6 12h.1M12 12h.1M15.4 12h.1M8.6 16h.1M12 16h.1M15.4 16h.1" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>'),
};
/* The concept's own app palette and glyphs (kept away from any real stock-app look). */
const PAL = { phone: '#14c3a2', messages: '#5d6bff', photos: '#ff5f9e', calendar: '#ff8a3d', music: '#a35bff', mail: '#2f7dff', maps: '#2bb5a0', clock: '#3a3a4a', camera: '#4a4a58', weather: '#3a8bff', settings: '#7a8397' };
const GL = { photos: '<svg viewBox="0 0 24 24" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="7.5" y="3.5" width="13" height="12" rx="2.6"/><path d="M4.5 8.2v9a2.8 2.8 0 0 0 2.8 2.8h9.2"/><circle cx="11.6" cy="7.6" r="1.3"/><path d="M8 14.6l3.4-3 2.6 2.1 2.3-1.9 4.2 3.4"/></g></svg>' };
const col = (api, id) => PAL[id] || (api.APPS[id] && api.APPS[id].c) || '#888';
const glyph = (api, id) => GL[id] || api.GLYPH[id] || '';
const LARGE = new Set(['settings', 'files', 'about']);
const BARE = new Set(['calc', 'camera', 'clock', 'settings']); // no ... button: these apps have none
const live = () => document.querySelector('#phonestage.i2027');
const SNAPS = new Map(); // app id -> { el, st }: the last picture of each app, for the switcher
const freeze = v => {
const c = v.cloneNode(true), q = (r, s) => r.querySelectorAll(s);
c.classList.remove('opening', 'closing');
c.removeAttribute('role'); c.removeAttribute('aria-label');
q(c, '[id]').forEach(e => e.removeAttribute('id'));
q(c, 'iframe, video, audio').forEach(e => { const b = document.createElement('div'); b.className = 'i27-blank'; e.replaceWith(b); });
const src = q(v, 'textarea');
q(c, 'textarea').forEach((t, i) => { if (src[i]) t.value = src[i].value; });
q(c, 'button, input, textarea, select, a').forEach(e => e.setAttribute('tabindex', '-1'));
return c;
};
/* App views: glass circle buttons, large titles that scroll away, dark status bar on light apps. */
function dressApp(api, d) {
const { $, $$, h } = api;
const stage = live(), v = d && d.el;
if (!stage || !v || v.dataset.i27) return;
v.dataset.i27 = '1';
const bar = $('.p-appbar', v), body = $('.p-appbody', v);
if (!bar || !body) return;
const back = $('.ab-back', bar), more = $('.ab-more', bar), title = $('.ab-title', bar);
body.addEventListener('scroll', () => { v._i27st = body.scrollTop; }, { passive: true });
if (back) { back.classList.remove('ios-back'); back.innerHTML = G.chev; }
if (more) more.innerHTML = G.dots;
stage.classList.add('i27-dark-app');
v.style.setProperty('--c', col(api, d.app));
if (BARE.has(d.app)) v.classList.add('i27-bare');
if (d.app === 'calc') {
const keys = $$('.calc-keys .btn', body), zero = keys.find(k => k.textContent === '0');
if (keys[0] && keys[0].textContent === 'C') keys[0].textContent = 'AC';
if (zero) {
zero.style.gridColumn = '';
zero.before(h('button', { class: 'btn i27-cmenu', type: 'button', 'aria-label': 'Calculator mode', html: G.cmenu, onclick: () => api.toast('Basic calculator') }));
}
}
if (d.app === 'browser') {
/* the start page is a same-origin srcdoc page: give it the concept's dark look */
const fr = $('iframe', body);
const dark = () => {
try {
if (!fr || !fr.hasAttribute('srcdoc')) return;
const doc = fr.contentDocument;
if (!doc || !doc.head || doc.getElementById('i27-dark')) return;
const st = doc.createElement('style'); st.id = 'i27-dark';
st.textContent = 'body{color:#f2f2f7!important;background:#0b0a14!important;font-family:-apple-system,BlinkMacSystemFont,"SF Pro Text","Helvetica Neue",system-ui,sans-serif!important}p{color:#ebebf599!important}a{background:#1c1a2a!important;color:#b8a8ff!important;border:0!important;border-radius:16px!important;box-shadow:inset 0 0 0 .5px #ffffff1f!important}';
doc.head.append(st);
} catch (_) { /* a real web page from another site: leave it alone */ }
};
if (fr) { fr.addEventListener('load', dark); dark(); }
}
if (d.app === 'settings') {
const st = $('.settings', body);
if (st) st.prepend(h('label', { class: 'i27-sfield', html: G.srch }, h('input', { type: 'search', placeholder: 'Search', 'aria-label': 'Search settings' })));
}
if (LARGE.has(d.app) && title) {
v.classList.add('i27-large');
const big = h('h1', { class: 'i27-bigtitle', 'aria-hidden': 'true' }, title.textContent);
body.prepend(big);
new MutationObserver(() => { big.textContent = title.textContent; }).observe(title, { childList: true, characterData: true, subtree: true });
body.addEventListener('scroll', () => v.classList.toggle('i27-scrolled', body.scrollTop > big.offsetHeight - 6), { passive: true });
}
}
/* App switcher: cards keep the real app picture (a frozen copy) and wear the icon and name on top. */
function dressRecents(api, rc, screen) {
const { $, $$, h, APPS, GLYPH } = api;
if (rc.dataset.i27) return;
rc.dataset.i27 = '1';
const byName = {};
Object.keys(APPS).forEach(id => { byName[APPS[id].name] = id; });
const cur = [...screen.children].find(el => el.classList.contains('p-appview') && !el.classList.contains('closing'));
$$('.rcard', rc).forEach((card, i) => {
card.style.setProperty('--i', i);
const head = $('header', card), snap = $('.snap', card);
const name = head ? head.textContent.trim() : '';
const id = byName[name];
if (!id || !snap) return;
card.dataset.app = id;
head.innerHTML = `<span class="i27-rc-ic" style="--c:${col(api, id)}">${glyph(api, id)}</span><span class="i27-rc-name"></span>`;
$('.i27-rc-name', head).textContent = name;
const shot = h('div', { class: 'i27-shot', 'aria-hidden': 'true' });
const now = cur && cur.dataset.app === id, kept = SNAPS.get(id);
const c = now ? freeze(cur) : kept && kept.el.cloneNode(true);
if (c) {
shot.append(c);
const st = now ? ($('.p-appbody', cur) || {}).scrollTop : kept.st, db = $('.p-appbody', c);
if (db && st) requestAnimationFrame(() => { db.scrollTop = st; });
} else {
const m = h('div', { class: 'i27-mock' },
h('div', { class: 'i27-mock-bar' }, h('i'), h('i')), h('b', {}, name),
h('div', { class: 'i27-mock-card' }, h('i'), h('i'), h('i'), h('i')),
h('div', { class: 'i27-mock-card' }, h('i'), h('i')));
m.style.setProperty('--c', col(api, id));
shot.append(m);
}
snap.replaceChildren(shot);
});
}
function phone(api) {
const { $, $$, h, GLYPH, APPS, NOTIFS, Phone } = api;
const stage = live();
if (!stage) return;
const screen = $('.screen', stage);
if (!screen || screen.dataset.i27) return;
screen.dataset.i27 = '1';
/* status bar glyphs drawn the 2025 way */
const sig = $('.p-sig', screen); if (sig) sig.innerHTML = G.sig;
const wifi = $('.p-wifi', screen); if (wifi) wifi.innerHTML = G.wifi;
const car = $('.p-carrier span', screen); if (car && !car.textContent) car.textContent = 'ErrorOS';
/* lock screen: filled padlock, torch and camera */
const lk = $('.p-lock-top', screen); if (lk) lk.innerHTML = G.lock;
const torch = $('.p-lock-act.la-left', screen), camBtn = $('.p-lock-act.la-right', screen);
if (torch) torch.innerHTML = G.torch;
if (camBtn) camBtn.innerHTML = G.cam;
/* app colours: the shared h() drops custom properties, so set --c here */
$$('.p-app-ic[data-app]', screen).forEach(b => {
const id = b.dataset.app; if (!APPS[id]) return;
b.style.setProperty('--c', col(api, id));
const g = $('.ic .gl', b); if (g && GL[id]) g.innerHTML = GL[id];
});
/* home: the widgets live on the first page of the grid, like real widgets do */
const wid = $('.p-widgets', screen), grid = $('.p-pages > .p-grid', screen);
if (wid && grid) grid.prepend(wid);
const wx = $('.p-wx', screen), calw = $('.p-calw', screen);
if (wx) {
const city = $('.wx-city', wx); if (city) city.insertAdjacentHTML('beforeend', `<span class="i27-loc">${G.loc}</span>`);
const ic = $('.wx-ic', wx); if (ic) ic.innerHTML = G.sun;
wx.append(h('span', { class: 'i27-wl', 'aria-hidden': 'true' }, 'Weather'));
}
if (calw) calw.append(h('span', { class: 'i27-wl', 'aria-hidden': 'true' }, 'Calendar'));
const ps = $('.p-search', screen); if (ps) ps.setAttribute('aria-label', 'Search');
/* notification cards: icon tiles in the same glass style as the home screen */
const dressNotif = (n, i, list) => {
const app = list[i] && list[i].app; if (!app || !APPS[app]) return;
n.style.setProperty('--c', col(api, app));
const ic = $('.pn-ic', n); if (ic) ic.innerHTML = glyph(api, app);
n.addEventListener('click', () => { if (stage.classList.contains('on-lock')) Phone.unlock(); }, true);
};
$$('.p-lock-notifs .p-notif', screen).forEach((n, i) => dressNotif(n, i, NOTIFS));
const nc = $('.p-nc', screen);
if (nc) {
$$('.p-notif', nc).forEach((n, i) => dressNotif(n, i, NOTIFS));
const t = h('button', { class: 'i27-nc-act la-left', type: 'button', 'aria-label': 'Torch', html: G.torch, onclick: e => { e.stopPropagation(); if (torch) torch.click(); } });
const c = h('button', { class: 'i27-nc-act la-right', type: 'button', 'aria-label': 'Camera', html: G.cam, onclick: e => { e.stopPropagation(); Phone.open('camera'); } });
nc.append(t, c);
let ny = null;
nc.addEventListener('pointerdown', e => { ny = e.target.closest('.i27-nc-act') ? null : e.clientY; });
nc.addEventListener('pointerup', e => { if (ny != null && e.clientY - ny < -70) { e.preventDefault(); Phone.toggleShade(false); } ny = null; });
if (torch) new MutationObserver(() => t.classList.toggle('on', torch.classList.contains('on'))).observe(torch, { attributes: true, attributeFilter: ['class'] });
}
/* Control Centre: top buttons, page column, live slider fills, artwork tile */
const cc = $('.p-cc', screen);
if (cc) {
cc.prepend(h('div', { class: 'i27-cctop' },
h('button', { class: 'i27-ccbtn', type: 'button', 'aria-label': 'Add a control', html: G.plus, onclick: () => Phone.open('settings') }),
h('button', { class: 'i27-ccbtn', type: 'button', 'aria-label': 'Lock', html: G.power, onclick: () => Phone.relock() })));
cc.append(h('div', { class: 'i27-ccpages', 'aria-hidden': 'true', html: `<i class="on">${G.heart}</i><i>${G.note}</i><i>${G.house}</i><i>${G.antenna}</i>` }));
$$('.cc-slider', cc).forEach(lab => {
const inp = $('input', lab); if (!inp) return;
lab.prepend(h('i', { class: 'i27-fill', 'aria-hidden': 'true' }));
const upd = () => {
const min = +inp.min || 0, max = +inp.max || 100, p = ((+inp.value - min) / (max - min || 1)) * 100;
lab.style.setProperty('--v', p.toFixed(1) + '%'); lab.classList.toggle('i27-lit', p > 14);
};
inp.addEventListener('input', upd); upd();
});
const mir = $('.cc-mirror .t-ic', cc); if (mir) mir.innerHTML = G.mirror;
const media = $('.cc-media', cc);
if (media) media.prepend(h('span', { class: 'i27-art', html: G.note }), h('span', { class: 'i27-airplay', html: G.airplay }));
$$('.cc-grid > *', cc).forEach((m, i) => m.style.setProperty('--k', i));
}
/* Dynamic Island: tell app pictures from line glyphs so both read well on black */
const isl = $('.island', screen);
if (isl) {
const ic = $('.isl-ic', isl);
const tag = () => { const s = $('svg', ic); ic.classList.toggle('glyph', !!s && !s.querySelector('[fill]:not([fill="none"])')); isl.classList.toggle('i27-alert', /airplane/i.test($('.isl-txt', isl).textContent)); };
new MutationObserver(tag).observe(ic, { childList: true });
/* the live pill: springs open for a moment (app launch, airplane, focus), then folds back.
Unlock only plays the padlock inside the resting pill. App launches wear the concept glyph tile. */
if (!isl.querySelector('.i27-live')) isl.append(h('span', { class: 'i27-live', 'aria-hidden': 'true' }, h('i'), h('i'), h('i')));
const byName = {};
Object.keys(APPS).forEach(id => { byName[APPS[id].name] = id; });
new MutationObserver(() => {
if (!isl.classList.contains('wide')) return;
const t = $('.isl-txt', isl).textContent;
const app = byName[t];
isl.classList.toggle('i27-app', !!app);
if (app && !ic.querySelector('.i27-isl-tile')) {
ic.innerHTML = `<span class="i27-isl-tile" style="--c:${col(api, app)}">${glyph(api, app)}</span>`;
clearTimeout(isl._t); clearTimeout(isl._f); isl._f = setTimeout(() => isl.classList.remove('wide'), 1250);
return;
}
if (/airplane|silent|ring|focus|timer/i.test(t)) return;
if (app) return;
isl.classList.remove('wide');
if (t === 'Unlocked') { isl.classList.remove('i27-unlk'); void isl.offsetWidth; isl.classList.add('i27-unlk'); clearTimeout(isl._u); isl._u = setTimeout(() => isl.classList.remove('i27-unlk'), 900); }
}).observe(isl, { attributes: true, attributeFilter: ['class'] });
}
/* the home indicator: flick up to go home, flick and hold to see recent apps, press and hold for recents too.
The open app shrinks under the finger like a card. */
const navEl = $('.p-nav', screen), oldPill = navEl && $('.pill', navEl);
if (navEl && oldPill) {
const pill = oldPill.cloneNode(true); /* a fresh copy drops the stock tap and hold handlers */
oldPill.replaceWith(pill);
pill.addEventListener('click', e => { if (e.detail === 0) Phone.home(); });
let g = null;
const view = () => [...screen.children].find(el => el.classList.contains('p-appview') && !el.classList.contains('closing'));
const paint = dy => {
const v = view(); if (!v) return;
const k = Math.min(1, Math.max(0, -dy / 420));
v.style.transition = 'none';
v.style.transform = `translateY(${(dy * .55).toFixed(1)}px) scale(${(1 - k * .42).toFixed(3)})`;
v.style.borderRadius = (50 + k * 10).toFixed(0) + 'px';
};
const reset = () => { const v = view(); if (v) { v.style.transition = 'transform .45s var(--i27-spring), border-radius .45s'; v.style.transform = ''; v.style.borderRadius = ''; setTimeout(() => { v.style.transition = ''; }, 460); } };
navEl.addEventListener('pointerdown', e => {
if (!live()) return;
g = { y0: e.clientY, last: e.clientY, tl: performance.now(), dy: 0, held: false, pause: false };
try { navEl.setPointerCapture(e.pointerId); } catch (_) { }
g.hold = setTimeout(() => { if (g && Math.abs(g.dy) < 12) { g.held = true; Phone.toggleRecents(); } }, 480);
});
navEl.addEventListener('pointermove', e => {
if (!g) return;
g.dy = e.clientY - g.y0;
if (Math.abs(e.clientY - g.last) > 3) { g.last = e.clientY; g.tl = performance.now(); g.pause = false; clearTimeout(g.pt); g.pt = setTimeout(() => { if (g && g.dy < -70) { g.pause = true; stage.classList.add('i27-pause'); } }, 260); }
if (Math.abs(g.dy) > 12) clearTimeout(g.hold);
if (g.dy < 0) paint(g.dy);
});
const end = () => {
if (!g) return;
const s0 = g; g = null;
clearTimeout(s0.hold); clearTimeout(s0.pt); stage.classList.remove('i27-pause');
if (s0.held) return;
if (s0.dy < -50) {
if (s0.pause && view()) { reset(); Phone.toggleRecents(); return; }
const v = view(); if (v) { v.style.transition = ''; v.style.transform = ''; v.style.borderRadius = ''; v.classList.add('i27-flick'); }
Phone.home(); return;
}
reset();
if (Math.abs(s0.dy) < 8) Phone.home();
};
navEl.addEventListener('pointerup', end); navEl.addEventListener('pointercancel', end);
}
/* unlock: the home screen zooms in under the finger while the lock sheet follows it */
const lockEl = $('.p-lock', screen);
if (lockEl) {
let ly = null;
const end = () => {
if (ly == null) return; ly = null;
stage.classList.remove('i27-peek');
if (!stage.classList.contains('on-lock')) { stage.classList.add('i27-peeked'); setTimeout(() => stage.classList.remove('i27-peeked'), 700); }
};
lockEl.addEventListener('pointerdown', e => { ly = e.target.closest('button') ? null : e.clientY; });
lockEl.addEventListener('pointermove', e => {
if (ly == null) return;
const up = Math.max(0, Math.min(1, (ly - e.clientY) / 300));
stage.style.setProperty('--i27-up', up.toFixed(3)); stage.classList.toggle('i27-peek', up > 0);
});
lockEl.addEventListener('pointerup', end); lockEl.addEventListener('pointercancel', end);
}
/* forget the dark-app flag once no app is showing */
new MutationObserver(() => { if (!stage.classList.contains('on-app') && stage.classList.contains('i27-dark-app')) stage.classList.remove('i27-dark-app'); }).observe(stage, { attributes: true, attributeFilter: ['class'] });
/* the app switcher: watch for it being opened */
if (window.__i27obs) window.__i27obs.disconnect();
window.__i27obs = new MutationObserver(muts => {
if (!live()) return;
for (const m of muts) {
for (const n of m.addedNodes) if (n.classList && n.classList.contains('p-recents')) dressRecents(api, n, screen);
for (const n of m.removedNodes) if (n.classList && n.classList.contains('p-appview') && n.dataset.app) SNAPS.set(n.dataset.app, { el: freeze(n), st: n._i27st || 0 });
}
});
SNAPS.clear();
window.__i27obs.observe(screen, { childList: true });
}
return {
boot() {},
phone(api) {
if (!window.__era_i2027) {
window.__era_i2027 = true;
document.addEventListener('deskera:phone-app', e => { if (live()) dressApp(api, e.detail); });
}
phone(api);
},
};
})();
