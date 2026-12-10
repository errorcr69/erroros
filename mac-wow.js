/* ErrorOS mac-wow.js: the signature interactions of the 2020 Mac-style desktop (era m2020).
   Genie minimise made of transform-only slices, Mission Control with desktops (spaces), hot corners,
   Mac-style Show Desktop, Quick Look, a Dock you can rearrange and drag icons off with a poof,
   and the lock / login screen with a password shake.
   Loaded after app.js; eras/m2020.js calls MacWow.desk(api) at the end of its desk hook. */
(() => {
  const A = () => window.ErrorOS;
  const body = document.body;
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const on = () => body.classList.contains('era-m2020') && !$('#desktop').hidden;
  const motion = () => !A().reduced() && !A().lite();
  const sfx = n => window.ErrorOSSfx && window.ErrorOSSfx.play(n);
  const hap = p => window.ErrorOSSfx && window.ErrorOSSfx.haptic(p);
  const mk = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
  const Desk = () => A().Desk;
  const wins = () => [...Desk().wins.values()];
  const winOf = el => wins().find(w => w.el === el);
  const ease = x => x < .5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2;
  const smooth = x => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); };
  const lerp = (a, b, k) => a + (b - a) * k;
  const SPRING = 'cubic-bezier(.2,.9,.25,1)';
  const typing = t => t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable);

  /* =====================================================================
     A window copy for animations: live text, canvases copied, no iframes
     ===================================================================== */
  function copyOf(win, W, H) {
    const c = win.cloneNode(true);
    c.removeAttribute('id'); c.querySelectorAll('[id]').forEach(n => n.removeAttribute('id'));
    c.classList.remove('minimizing', 'restoring', 'closing', 'geo', 'dragging', 'maximized', 'm20-fs', 'm20-fs-anim', 'mw-gn', 'mw-away', 'snapped');
    c.hidden = false; c.inert = true; c.setAttribute('aria-hidden', 'true');
    c.querySelectorAll('iframe, video, audio').forEach(n => { const f = mk('div'); f.style.cssText = 'width:100%;height:100%;background:#fff'; n.replaceWith(f); });
    const si = win.querySelectorAll('textarea, input'), di = c.querySelectorAll('textarea, input');
    di.forEach((d, i) => { if (si[i]) d.value = si[i].value; });
    const sc = win.querySelectorAll('canvas'), dc = c.querySelectorAll('canvas');
    dc.forEach((d, i) => { try { d.getContext('2d').drawImage(sc[i], 0, 0); } catch { /* tainted or empty */ } });
    const s = c.style;
    ['left', 'top'].forEach(k => s.setProperty(k, '0px', 'important'));
    s.setProperty('width', W + 'px', 'important'); s.setProperty('height', H + 'px', 'important');
    s.setProperty('transform', 'none', 'important'); s.setProperty('animation', 'none', 'important'); s.setProperty('transition', 'none', 'important');
    s.setProperty('opacity', '1', 'important'); s.setProperty('visibility', 'visible', 'important'); s.margin = '0'; s.position = 'absolute';
    return c;
  }

  /* =====================================================================
     GENIE: the window pours into its Dock tile through a curved neck.
     Horizontal slices of a copy, each moved and squeezed with transforms only.
     ===================================================================== */
  const live = new Map();       // wid -> running genie
  const lastTile = new Map();   // wid -> last known rect of its Dock thumbnail
  let slowUntil = 0;
  function genieFrames(i, N, hs, H, wr, tr) {
    const T0 = wr.top, W = wr.width;
    const tx = tr.left + tr.width / 2, tw = Math.max(10, tr.width * .86), th = Math.max(10, tr.height * .86);
    const Ty = tr.top + (tr.height - th) / 2, span = Math.max(80, Ty - T0);
    const y = i * hs, out = [], K = 20;
    for (let j = 0; j <= K; j++) {
      const p = j / K;
      const a = ease(Math.min(1, p / .42));                 // the neck forms
      const b = ease(Math.max(0, (p - .16) / .84));         // the window slides down into the tile
      const sy = 1 - b * (1 - th / H);
      const top = lerp(T0, Ty, b) + y * sy, bot = top + hs * sy;
      // the outline is a curve fixed on screen; each slice follows it with a skew so the edges stay smooth
      const edge = Y => { const k = a * smooth((Y - T0) / span); return [lerp(wr.left, tx - tw / 2, k), lerp(wr.left + W, tx + tw / 2, k)]; };
      const [l1, r1] = edge(top), [l2, r2] = edge(bot);
      const c1 = (l1 + r1) / 2, c2 = (l2 + r2) / 2, w = ((r1 - l1) + (r2 - l2)) / 2;
      const skew = Math.atan2(c2 - c1, Math.max(.5, bot - top));
      out.push({ offset: p, transform: `translate(${(c1 - w / 2 - wr.left).toFixed(2)}px,${(top - T0 - y).toFixed(2)}px) skewX(${skew.toFixed(4)}rad) scale(${(w / W).toFixed(4)},${sy.toFixed(4)})`, opacity: p > .9 ? (1 - (p - .9) * 9).toFixed(2) : 1 });
    }
    return out;
  }
  function genie(w, wr, tr, reverse, done) {
    stopGenie(w.id);
    const win = w.el, W = Math.round(wr.width), H = Math.round(wr.height);
    if (W < 20 || H < 20) { done && done(); return; }
    // fewer slices for windows with a lot inside, so the first frame stays cheap
    const nodes = win.getElementsByTagName('*').length;
    const N = Math.max(8, Math.min(22, Math.round(H / 18), Math.round(1500 / Math.max(1, nodes)))), hs = H / N;
    const box = mk('div', 'mw-genie');
    box.style.cssText = `left:${wr.left}px;top:${wr.top}px;width:${W}px;height:${H}px`;
    const base = copyOf(win, W, H);
    const dur = (reverse ? 430 : 520) * (performance.now() < slowUntil ? 6 : 1);
    const anims = [];
    for (let i = 0; i < N; i++) {
      const s = mk('div', 'mw-slice');
      s.style.cssText = `top:${(i * hs).toFixed(2)}px;height:${Math.ceil(hs) + 1}px;width:${W}px`;
      const c = i ? copyOf(win, W, H) : base;
      c.style.setProperty('top', (-i * hs).toFixed(2) + 'px', 'important');
      s.append(c); box.append(s);
    }
    $('#desktop').append(box);
    [...box.children].forEach((s, i) => {
      const a = s.animate(genieFrames(i, N, hs, H, wr, tr), { duration: dur, easing: reverse ? 'cubic-bezier(.3,0,.7,1)' : 'cubic-bezier(.4,0,.8,.8)', fill: 'both', direction: reverse ? 'reverse' : 'normal' });
      anims.push(a);
    });
    const g = { box, anims, done };
    live.set(w.id, g);
    anims[0].onfinish = () => { if (live.get(w.id) === g) { live.delete(w.id); box.remove(); done && done(); } };
  }
  function stopGenie(wid) { const g = live.get(wid); if (!g) return; live.delete(wid); g.anims.forEach(a => a.cancel()); g.box.remove(); g.done && g.done(); }
  const rectOf = r => ({ left: r.left, top: r.top, width: r.width, height: r.height });
  function winRect(el) {
    const L = $('#windows').getBoundingClientRect();
    return { left: L.left + el.offsetLeft, top: L.top + el.offsetTop, width: el.offsetWidth, height: el.offsetHeight };
  }
  function tileFor(w) {
    const t = $(`#dock-pins .m20-mini[data-wid="${w.id}"]`);
    if (t) { const r = t.getBoundingClientRect(); return { left: r.left + r.width / 2 - 24, top: r.top + r.height / 2 - 24, width: 48, height: 48, el: t }; }
    if (lastTile.has(w.id)) return lastTile.get(w.id);
    const p = $(`#dock-pins .pin[data-app="${w.app}"]`) || $('#dock-pins .trash-pin') || $('#taskbar');
    const r = p.getBoundingClientRect();
    return { left: r.left + r.width / 2 - 24, top: r.top + r.height / 2 - 24, width: 48, height: 48 };
  }
  const genieOK = () => on() && motion() && innerWidth > 700 && !body.classList.contains('m20-scale');
  function onMinimizing(el) {
    const w = winOf(el); if (!w) return;
    const wr = winRect(el);
    el.classList.add('mw-gn');
    // let the Dock make room for the thumbnail first, then pour into it
    requestAnimationFrame(() => {
      const t = tileFor(w);
      if (t.el) t.el.classList.add('mw-wait');
      lastTile.set(w.id, { left: t.left, top: t.top, width: t.width, height: t.height });
      sfx('close');
      genie(w, wr, t, false, () => {
        el.classList.remove('mw-gn');
        if (t.el) { t.el.classList.remove('mw-wait'); t.el.classList.add('mw-land'); setTimeout(() => t.el.classList.remove('mw-land'), 400); lastTile.set(w.id, rectOf(t.el.getBoundingClientRect())); }
      });
    });
  }
  function onRestoring(el) {
    const w = winOf(el); if (!w) return;
    const t = tileFor(w);
    el.classList.add('mw-gn');
    sfx('open');
    genie(w, winRect(el), t, true, () => el.classList.remove('mw-gn'));
  }

  /* =====================================================================
     SPACES (desktops) and MISSION CONTROL
     ===================================================================== */
  const SP = { list: [1], cur: 1, seq: 1 };
  const spaceOf = el => +(el.dataset.space || SP.cur);
  const visibleWins = () => wins().filter(w => !w.min && spaceOf(w.el) === SP.cur && !w.el.classList.contains('closing'));
  function applySpaces() {
    wins().forEach(w => w.el.classList.toggle('mw-away', spaceOf(w.el) !== SP.cur));
    const act = $('#windows .window.active');
    if (act && act.classList.contains('mw-away')) {
      const top = visibleWins().sort((a, b) => b.el.style.zIndex - a.el.style.zIndex)[0];
      if (top) Desk().focus(top.id); else { act.classList.remove('active'); $('#mb-app').textContent = 'Files'; }
    }
  }
  function switchSpace(n, quiet) {
    if (n === SP.cur || !SP.list.includes(n)) return;
    const d = SP.list.indexOf(n) > SP.list.indexOf(SP.cur) ? 1 : -1, Wd = innerWidth;
    const goingOut = visibleWins(), comingIn = wins().filter(w => !w.min && spaceOf(w.el) === n);
    SP.cur = n;
    if (motion() && !quiet) {
      const o = { duration: 460, easing: 'cubic-bezier(.25,.8,.25,1)' };
      goingOut.forEach(w => { w.el.classList.add('mw-sliding'); const a = w.el.animate([{ transform: 'none' }, { transform: `translateX(${-d * Wd}px)` }], o); a.onfinish = () => { w.el.classList.remove('mw-sliding'); applySpaces(); }; });
      applySpaces();
      goingOut.forEach(w => w.el.classList.remove('mw-away'));
      comingIn.forEach(w => w.el.animate([{ transform: `translateX(${d * Wd}px)` }, { transform: 'none' }], o));
      const wp = $('#desktop .wallpaper');
      if (wp) wp.animate([{ transform: 'none' }, { transform: `translateX(${-d * 28}px)` }, { transform: 'none' }], o);
    } else applySpaces();
    hud(`Desktop ${SP.list.indexOf(n) + 1}`);
  }
  let hudT = 0;
  function hud(text) {
    let h = $('#mw-hud');
    if (!h) { h = mk('div', 'mw-hud'); h.id = 'mw-hud'; h.setAttribute('role', 'status'); $('#desktop').append(h); }
    h.textContent = text; h.classList.remove('in'); void h.offsetWidth; h.classList.add('in');
    clearTimeout(hudT); hudT = setTimeout(() => h.classList.remove('in'), 900);
  }
  function addSpace() { if (SP.list.length >= 6) { A().toast('You can have up to 6 desktops here'); return null; } const n = ++SP.seq; SP.list.push(n); return n; }
  function removeSpace(n) {
    if (SP.list.length < 2) return;
    const i = SP.list.indexOf(n), to = SP.list[i ? i - 1 : 1];
    wins().forEach(w => { if (spaceOf(w.el) === n) w.el.dataset.space = to; });
    SP.list.splice(i, 1);
    if (SP.cur === n) SP.cur = to;
    applySpaces();
  }

  const MC = { on: false, items: [], drag: null };
  function layout(list) {
    const top = 150, bottom = (($('#taskbar') || {}).offsetHeight || 70) + 34, side = 40;
    const area = { x: side, y: top, w: innerWidth - side * 2, h: Math.max(120, innerHeight - top - bottom) };
    const n = list.length; if (!n) return [];
    const info = list.map(w => { const r = winRect(w.el); return { w, r, cx: r.left + r.width / 2, cy: r.top + r.height / 2 }; });
    info.sort((a, b) => (a.cy - b.cy) || (a.cx - b.cx));
    let best = null;
    for (let rows = 1; rows <= n; rows++) {
      const cols = Math.ceil(n / rows), cw = area.w / cols, ch = area.h / rows;
      const sc = info.map(o => Math.min(.8, (cw - 36) / o.r.width, (ch - 46) / o.r.height));
      const tot = sc.reduce((s, k, i) => s + k * k * info[i].r.width * info[i].r.height, 0);
      if (!best || tot > best.tot) best = { rows, cols, cw, ch, sc, tot };
    }
    // keep the rough spatial order: rows by height on screen, then left to right inside a row
    const rowsOf = []; for (let r = 0; r < best.rows; r++) rowsOf.push(info.slice(r * best.cols, (r + 1) * best.cols).sort((a, b) => a.cx - b.cx));
    const out = [];
    rowsOf.forEach((row, r) => {
      const off = (best.cols - row.length) * best.cw / 2;
      row.forEach((o, c) => {
        const k = best.sc[info.indexOf(o)];
        const cx = area.x + off + best.cw * (c + .5), cy = area.y + best.ch * (r + .5) - 10;
        out.push({ w: o.w, r: o.r, k, tx: cx - o.r.width * k / 2, ty: cy - o.r.height * k / 2 });
      });
    });
    return out;
  }
  const place = (it, dx = 0, dy = 0) => { it.w.el.style.transform = `translate(${(it.tx - it.r.left + dx).toFixed(1)}px,${(it.ty - it.r.top + dy).toFixed(1)}px) scale(${it.k.toFixed(4)})`; };
  function mcOpen() {
    if (MC.on || !on()) return;
    MC.on = true;
    Desk().closeFlyouts(); A().Menu.closeAll(); exitShowDesk(true);
    const sp = $('#m20-spot'); if (sp) sp.hidden = true;
    body.classList.add('mw-mc');
    const dim = mk('div', 'mw-mc-dim'); dim.id = 'mw-mc-dim';
    $('#windows').before(dim);
    const top = mk('div', 'mw-mc-top'); top.id = 'mw-mc-top';
    $('#desktop').append(top);
    drawBar(); mcLayout(true);
    sfx('open'); hap('light');
  }
  function mcLayout(first) {
    if (!MC.on) return;
    const top = $('#mw-mc-top');
    $$('.mw-mc-label', top).forEach(l => l.remove());
    wins().forEach(w => { if (w.min || spaceOf(w.el) !== SP.cur) { w.el.style.transform = ''; } });
    MC.items = layout(visibleWins());
    MC.items.forEach(it => {
      const s = it.w.el.style;
      s.transformOrigin = '0 0';
      s.transition = motion() ? `transform ${first ? .42 : .34}s ${SPRING}` : 'none';
      place(it);
      const lab = mk('div', 'mw-mc-label', (A().ICON[it.w.app] || ''));
      lab.append(document.createTextNode((it.w.title && it.w.title.textContent) || (A().APPS[it.w.app] || {}).name || ''));
      lab.style.left = (it.tx + it.r.width * it.k / 2) + 'px'; lab.style.top = (it.ty + it.r.height * it.k + 10) + 'px';
      lab.dataset.wid = it.w.id;
      top.append(lab);
    });
    if (!MC.items.length) { const e = mk('div', 'mw-mc-label mw-mc-empty'); e.textContent = 'No open windows on this desktop'; e.style.left = '50%'; e.style.top = '48%'; top.append(e); }
  }
  function mcClose(pick) {
    if (!MC.on) return;
    MC.on = false;
    if (pick) Desk().focus(pick.id);
    const list = wins();
    list.forEach(w => { const s = w.el.style; s.transition = motion() && s.transform ? `transform .36s ${SPRING}` : 'none'; s.transform = ''; });
    body.classList.remove('mw-mc');
    const dim = $('#mw-mc-dim'), top = $('#mw-mc-top');
    if (dim) { dim.classList.add('out'); setTimeout(() => dim.remove(), 260); }
    if (top) { top.classList.add('out'); setTimeout(() => top.remove(), 260); }
    setTimeout(() => list.forEach(w => { if (!MC.on) { w.el.style.transition = ''; w.el.style.transformOrigin = ''; } }), 400);
  }
  const mcToggle = () => (MC.on ? mcClose() : mcOpen());
  function miniDesk(n) {
    const t = mk('div', 'mw-desk-mini');
    const wp = $('#desktop .wallpaper');
    const k = innerWidth <= 700 ? Math.min(110 / innerWidth, 76 / innerHeight) : Math.min(168 / innerWidth, 105 / innerHeight);
    t.style.width = (innerWidth * k).toFixed(1) + 'px'; t.style.height = (innerHeight * k).toFixed(1) + 'px';
    if (wp) { const c = wp.cloneNode(true); c.style.cssText = `position:absolute;left:0;top:0;width:${innerWidth}px;height:${innerHeight}px;transform:scale(${k});transform-origin:0 0;pointer-events:none`; t.append(c); }
    wins().filter(w => !w.min && spaceOf(w.el) === n).sort((a, b) => a.el.style.zIndex - b.el.style.zIndex).forEach(w => {
      const r = winRect(w.el), m = mk('i');
      m.style.cssText = `left:${(r.left * k).toFixed(1)}px;top:${(r.top * k).toFixed(1)}px;width:${(r.width * k).toFixed(1)}px;height:${(r.height * k).toFixed(1)}px`;
      t.append(m);
    });
    return t;
  }
  function drawBar() {
    const top = $('#mw-mc-top'); if (!top) return;
    let bar = $('.mw-mc-bar', top);
    if (!bar) { bar = mk('div', 'mw-mc-bar'); top.prepend(bar); }
    bar.replaceChildren(...SP.list.map((n, i) => {
      const b = mk('button', 'mw-space' + (n === SP.cur ? ' on' : ''));
      b.type = 'button'; b.dataset.space = n; b.setAttribute('aria-label', 'Desktop ' + (i + 1));
      b.append(miniDesk(n), Object.assign(mk('span', 'mw-space-name'), { textContent: 'Desktop ' + (i + 1) }));
      if (SP.list.length > 1) {
        const x = mk('span', 'mw-space-x', '<svg viewBox="0 0 12 12"><path d="M3.5 3.5l5 5M8.5 3.5l-5 5"/></svg>');
        x.setAttribute('role', 'button'); x.setAttribute('aria-label', 'Remove desktop ' + (i + 1));
        x.addEventListener('click', e => { e.stopPropagation(); removeSpace(n); drawBar(); mcLayout(); sfx('close'); });
        b.append(x);
      }
      b.addEventListener('click', () => { if (n === SP.cur) return mcClose(); mcClose(); setTimeout(() => switchSpace(n), 120); });
      return b;
    }));
    const add = mk('button', 'mw-space-add', '<svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>');
    add.type = 'button'; add.setAttribute('aria-label', 'Add a desktop');
    add.addEventListener('click', () => { if (addSpace()) { drawBar(); sfx('tap'); const last = $('.mw-mc-bar .mw-space:last-of-type'); if (last && motion()) last.animate([{ transform: 'scale(.4)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 320, easing: SPRING }); } });
    bar.append(add);
  }
  // picking and dragging windows inside Mission Control
  function mcPointerDown(e) {
    if (!MC.on) return;
    const el = e.target.closest('#windows .window');
    if (!el) { if (!e.target.closest('.mw-mc-bar, #taskbar, .menu-list')) { e.preventDefault(); mcClose(); } return; }
    e.preventDefault(); e.stopPropagation();
    const it = MC.items.find(i => i.w.el === el); if (!it) return;
    MC.drag = { it, x: e.clientX, y: e.clientY, moved: false, id: e.pointerId };
  }
  function mcPointerMove(e) {
    const d = MC.drag; if (!d || e.pointerId !== d.id) return;
    const dx = e.clientX - d.x, dy = e.clientY - d.y;
    if (!d.moved && Math.hypot(dx, dy) < 6) return;
    if (!d.moved) { d.moved = true; d.it.w.el.style.transition = 'none'; d.it.w.el.classList.add('mw-mc-drag'); }
    place(d.it, dx, dy);
    $$('.mw-mc-bar > button').forEach(b => { const r = b.getBoundingClientRect(); b.classList.toggle('drop', e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom + 14); });
  }
  function mcPointerUp(e) {
    const d = MC.drag; if (!d || e.pointerId !== d.id) return;
    MC.drag = null;
    const el = d.it.w.el; el.classList.remove('mw-mc-drag');
    if (!d.moved) return mcClose(d.it.w);
    const target = $('.mw-mc-bar > button.drop');
    $$('.mw-mc-bar > button.drop').forEach(b => b.classList.remove('drop'));
    if (target) {
      let n = +target.dataset.space;
      if (target.classList.contains('mw-space-add')) n = addSpace();
      if (n && n !== SP.cur) {
        el.dataset.space = n; el.style.transition = ''; el.style.transform = ''; el.style.transformOrigin = '';
        applySpaces(); drawBar(); mcLayout(); sfx('tap'); hap('light');
        const nb = $(`.mw-mc-bar .mw-space[data-space="${n}"]`); if (nb && motion()) nb.animate([{ transform: 'scale(1.08)' }, { transform: 'none' }], { duration: 300, easing: SPRING });
        return;
      }
    }
    el.style.transition = `transform .34s ${SPRING}`; place(d.it);
  }

  /* =====================================================================
     HOT CORNERS and the Mac-style Show Desktop (windows slide to the edges)
     ===================================================================== */
  let corner = null, cornerT = 0;
  const hotOn = () => A().store.get('m20.hotCorners', true);
  function cornerAct(c) {
    if (c === 'tl') mcToggle();
    else if (c === 'tr') { const b = $('#mb-clock'); Desk().toggleFly('#cal-panel', b); }
    else if (c === 'bl') { mcClose(); Desk().menu(); }
    else if (c === 'br') toggleShowDesk();
    const r = mk('div', 'mw-corner mw-corner-' + c); $('#desktop').append(r); setTimeout(() => r.remove(), 600);
  }
  function hotMove(e) {
    if (!on() || e.pointerType !== 'mouse' || !hotOn() || MC.drag || e.buttons) return;
    const x = e.clientX, y = e.clientY, R = innerWidth - 3, Bt = innerHeight - 3;
    const c = y <= 2 ? (x <= 2 ? 'tl' : x >= R ? 'tr' : null) : y >= Bt ? (x <= 2 ? 'bl' : x >= R ? 'br' : null) : null;
    if (c === corner) return;
    corner = c; clearTimeout(cornerT);
    if (c) cornerT = setTimeout(() => { if (corner === c) cornerAct(c); }, 260);
  }
  let deskShown = false;
  function toggleShowDesk() { if (deskShown) exitShowDesk(); else enterShowDesk(); }
  function enterShowDesk() {
    const list = visibleWins(); if (!list.length) return;
    mcClose(); deskShown = true; body.classList.add('mw-showdesk');
    const cx = innerWidth / 2, cy = innerHeight / 2;
    list.forEach(w => {
      const r = winRect(w.el), wx = r.left + r.width / 2 - cx, wy = r.top + r.height / 2 - cy;
      let dx, dy;
      if (Math.abs(wx) / innerWidth > Math.abs(wy) / innerHeight) { dx = wx >= 0 ? innerWidth - 36 - r.left : 36 - r.left - r.width; dy = 0; }
      else { dy = wy >= 0 ? innerHeight - 30 - r.top : 30 - r.top - r.height; dx = 0; }
      const s = w.el.style; s.transition = motion() ? `transform .42s ${SPRING}` : 'none'; s.transform = `translate(${dx}px,${dy}px)`;
    });
    sfx('tap');
  }
  function exitShowDesk(quick) {
    if (!deskShown) return;
    deskShown = false; body.classList.remove('mw-showdesk');
    wins().forEach(w => { const s = w.el.style; s.transition = motion() && !quick ? `transform .38s ${SPRING}` : 'none'; s.transform = ''; });
    setTimeout(() => wins().forEach(w => { if (!MC.on && !deskShown) w.el.style.transition = ''; }), 420);
  }

  /* =====================================================================
     QUICK LOOK: select a file in Files and press Space
     ===================================================================== */
  let ql = null;
  function qlData(fileBtn) {
    const name = (fileBtn.querySelector('span') || fileBtn).textContent.trim();
    const f = A().FS.all()[name];
    const app = Object.keys(A().APPS).find(id => A().APPS[id].name === name);
    return { name, f, app, icon: fileBtn.querySelector('svg') ? fileBtn.querySelector('svg').outerHTML : '' };
  }
  function qlFill(panel, btn) {
    const d = qlData(btn), { h, APPS } = A();
    panel._btn = btn;
    $('.mw-ql-name', panel).textContent = d.name;
    const view = $('.mw-ql-view', panel), openB = $('.mw-ql-open', panel);
    view.replaceChildren();
    if (d.f && d.f.type === 'image') { const img = mk('img'); img.src = d.f.data; img.alt = d.name; view.append(img); openB.textContent = 'Open with Paint'; }
    else if (d.f) { const pre = mk('pre'); pre.textContent = d.f.data || '(empty document)'; view.append(pre); openB.textContent = 'Open with Notepad'; }
    else {
      const big = mk('div', 'mw-ql-big', d.icon); const meta = mk('div', 'mw-ql-meta');
      meta.append(h('b', {}, d.name), h('span', {}, d.app ? 'Application' : 'Folder'), h('span', {}, d.app ? 'Version 1.0 · ErrorOS' : 'Contents shown in Files'));
      view.append(big, meta); openB.textContent = d.app ? 'Open ' + APPS[d.app].name : 'Open';
    }
    openB.onclick = () => { qlClose(); btn.dispatchEvent(new MouseEvent('dblclick', { bubbles: true })); };
  }
  function qlOpen(btn) {
    if (ql) qlClose(true);
    const p = mk('div', 'mw-ql'); p.setAttribute('role', 'dialog'); p.setAttribute('aria-label', 'Quick Look');
    p.innerHTML = '<div class="mw-ql-bar"><button type="button" class="mw-ql-x" aria-label="Close Quick Look"><svg viewBox="0 0 12 12"><path d="M3.5 3.5l5 5M8.5 3.5l-5 5"/></svg></button><b class="mw-ql-name"></b><button type="button" class="mw-ql-open"></button></div><div class="mw-ql-view"></div>';
    $('.mw-ql-x', p).onclick = () => qlClose();
    $('#desktop').append(p);
    qlFill(p, btn);
    ql = p; sfx('tap');
    if (motion()) {
      const a = btn.getBoundingClientRect(), b = p.getBoundingClientRect();
      const k = Math.max(.05, a.width / b.width);
      p.animate([{ transform: `translate(${a.left + a.width / 2 - (b.left + b.width / 2)}px,${a.top + a.height / 2 - (b.top + b.height / 2)}px) scale(${k})`, opacity: .2 }, { transform: 'none', opacity: 1 }], { duration: 340, easing: SPRING });
    }
  }
  function qlClose(now) {
    const p = ql; if (!p) return; ql = null;
    const btn = p._btn;
    if (now || !motion() || !btn || !btn.isConnected) return p.remove();
    const a = btn.getBoundingClientRect(), b = p.getBoundingClientRect(), k = Math.max(.05, a.width / b.width);
    p.style.pointerEvents = 'none';
    p.animate([{ transform: 'none', opacity: 1 }, { transform: `translate(${a.left + a.width / 2 - (b.left + b.width / 2)}px,${a.top + a.height / 2 - (b.top + b.height / 2)}px) scale(${k})`, opacity: 0 }], { duration: 240, easing: 'cubic-bezier(.4,0,1,1)', fill: 'forwards' }).onfinish = () => p.remove();
  }
  function qlKey(e) {
    if (ql && (e.key === 'Escape' || (e.key === ' ' && !typing(e.target)))) { e.preventDefault(); e.stopPropagation(); return qlClose(); }
    if (ql && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) {
      const cur = ql._btn, all = cur ? $$('.file', cur.parentNode) : [];
      const nx = all[all.indexOf(cur) + (e.key === 'ArrowRight' ? 1 : -1)];
      if (nx) { e.preventDefault(); all.forEach(f => f.classList.remove('sel')); nx.classList.add('sel'); qlFill(ql, nx); }
      return;
    }
    if (e.key !== ' ' || typing(e.target) || e.repeat) return;
    const win = $('#windows .window.active'); if (!win || win.classList.contains('mw-away')) return;
    const sel = $('.files .file.sel', win);
    if (sel) { e.preventDefault(); qlOpen(sel); }
  }

  /* =====================================================================
     DOCK: drag to rearrange, drag off to remove (poof), Mission Control tile
     ===================================================================== */
  const MC_ART = '<span class="m20i mw-mc-ic"><svg viewBox="0 0 64 64" aria-hidden="true"><rect x="9" y="12" width="20" height="14" rx="3" fill="#fff" opacity=".95"/><rect x="35" y="12" width="20" height="14" rx="3" fill="#fff" opacity=".8"/><rect x="9" y="31" width="13" height="10" rx="2.5" fill="#fff" opacity=".75"/><rect x="25.5" y="31" width="13" height="10" rx="2.5" fill="#fff" opacity=".9"/><rect x="42" y="31" width="13" height="10" rx="2.5" fill="#fff" opacity=".7"/><rect x="14" y="46" width="36" height="6" rx="3" fill="#fff" opacity=".55"/></svg></span>';
  function dockApply() {
    const pins = $('#dock-pins'); if (!pins) return;
    const S = A().store;
    if (!$('.pin[data-app="mw-mc"]', pins)) {
      const b = mk('button', 'pin mw-mcpin', `<span class="pin-ic">${MC_ART}</span><span class="pin-label">Mission Control</span>`);
      b.type = 'button'; b.dataset.app = 'mw-mc'; b.setAttribute('aria-label', 'Mission Control');
      const lp = $('.pin[data-app="launch"]', pins);
      if (lp) lp.after(b); else pins.prepend(b);
    }
    const gone = S.get('m20.dockGone', []), order = S.get('m20.dockOrder', null);
    gone.forEach(id => { const p = $(`.pin[data-app="${id}"]:not(.trash-pin):not(.m20-mini)`, pins); if (p) p.remove(); });
    if (order) {
      const sep = $('.dock-sep', pins) || $('.m20-minis', pins);
      order.forEach(id => { const p = $(`.pin[data-app="${id}"]:not(.trash-pin):not(.m20-mini)`, pins); if (p && sep) pins.insertBefore(p, sep); });
    }
  }
  const appPins = () => $$('#dock-pins > .pin:not(.trash-pin):not(.m20-mini)');
  function dockSave() { A().store.set('m20.dockOrder', appPins().map(p => p.dataset.app)); }
  let dd = null, eatClick = false;
  function dockDown(e) {
    if (!on() || e.button > 0) return;
    const p = e.target.closest('#dock-pins > .pin');
    if (!p || p.classList.contains('trash-pin') || p.classList.contains('m20-mini')) return;
    dd = { p, x: e.clientX, y: e.clientY, id: e.pointerId, on: false, timer: 0 };
    if (e.pointerType !== 'mouse') dd.timer = setTimeout(() => { if (dd && !dd.on) startDrag(e); }, 420);
  }
  function startDrag(e) {
    const p = dd.p, r = $('.pin-ic', p).getBoundingClientRect();
    dd.on = true; dd.ox = e.clientX - r.left; dd.oy = e.clientY - r.top;
    const g = mk('div', 'mw-dock-ghost', $('.pin-ic', p).innerHTML);
    g.style.cssText = `width:${r.width}px;height:${r.height}px;transform:translate(${r.left}px,${r.top}px)`;
    body.append(g); dd.g = g;
    p.classList.add('mw-dragging'); body.classList.add('mw-dockdrag');
    $$('#taskbar .pin').forEach(x => x.style.setProperty('--mag', 1));
    try { p.setPointerCapture && p.setPointerCapture(dd.id); } catch { /* fine */ }
    hap('light');
  }
  function dockMove(e) {
    if (!dd || e.pointerId !== dd.id) return;
    if (!dd.on) { if (Math.hypot(e.clientX - dd.x, e.clientY - dd.y) > 8) { if (e.pointerType === 'mouse') startDrag(e); else { clearTimeout(dd.timer); dd = null; } } return; }
    e.preventDefault();
    dd.g.style.transform = `translate(${e.clientX - dd.ox}px,${e.clientY - dd.oy}px)`;
    const tb = $('#taskbar').getBoundingClientRect();
    const off = e.clientY < tb.top - 64;
    dd.g.classList.toggle('remove', off && dd.p.dataset.app !== 'launch');
    dd.p.classList.toggle('mw-out', off);
    if (!off) {
      // rearrange: move the gap to where the pointer is, other icons glide aside (FLIP)
      const list = appPins(), others = list.filter(x => x !== dd.p);
      const before = others.find(x => { const r = x.getBoundingClientRect(); return e.clientX < r.left + r.width / 2; });
      const cur = list.indexOf(dd.p), want = before ? list.indexOf(before) - (list.indexOf(before) > cur ? 1 : 0) : others.length;
      if (want !== cur) {
        const first = new Map(others.map(x => [x, x.getBoundingClientRect().left]));
        if (before) before.before(dd.p); else (others[others.length - 1] || dd.p).after(dd.p);
        if (motion()) others.forEach(x => { const d = first.get(x) - x.getBoundingClientRect().left; if (d) x.animate([{ transform: `translateX(${d}px)` }, { transform: 'none' }], { duration: 220, easing: SPRING, composite: 'add' }); });
      }
    }
  }
  function dockUp(e) {
    if (!dd || e.pointerId !== dd.id) return;
    clearTimeout(dd.timer);
    const d = dd; dd = null;
    if (!d.on) return;
    eatClick = true; setTimeout(() => { eatClick = false; }, 60);
    body.classList.remove('mw-dockdrag');
    const remove = d.g.classList.contains('remove');
    if (remove) {
      const id = d.p.dataset.app;
      poof(e.clientX, e.clientY);
      d.g.remove(); d.p.remove();
      const S = A().store; S.set('m20.dockGone', [...new Set([...S.get('m20.dockGone', []), id])]);
      $$(`#tasks .task[data-app="${id}"]`).forEach(t => t.classList.remove('pinned-app'));
      dockSave();
      return;
    }
    const r = $('.pin-ic', d.p).getBoundingClientRect();
    d.p.classList.remove('mw-out');
    if (motion()) {
      d.g.animate([{ transform: d.g.style.transform }, { transform: `translate(${r.left}px,${r.top}px)` }], { duration: 220, easing: SPRING, fill: 'forwards' }).onfinish = () => { d.g.remove(); d.p.classList.remove('mw-dragging'); };
    } else { d.g.remove(); d.p.classList.remove('mw-dragging'); }
    dockSave();
  }
  function poof(x, y) {
    sfx('trash'); hap('medium');
    if (!motion()) return;
    const p = mk('div', 'mw-poof'); p.style.left = x + 'px'; p.style.top = y + 'px';
    for (let i = 0; i < 7; i++) {
      const c = mk('i'), a = (i / 7) * Math.PI * 2;
      c.style.setProperty('--dx', (Math.cos(a) * 26).toFixed(1) + 'px'); c.style.setProperty('--dy', (Math.sin(a) * 22 - 6).toFixed(1) + 'px');
      p.append(c);
    }
    body.append(p); setTimeout(() => p.remove(), 700);
  }
  function resetDock() { const S = A().store; S.set('m20.dockGone', []); S.set('m20.dockOrder', null); A().start('m2020'); }

  /* =====================================================================
     LOCK SCREEN / LOGIN WINDOW
     ===================================================================== */
  function lock(logout) {
    if ($('#mw-lock')) return;
    if (logout) Desk().closeAll();
    mcClose(); qlClose(true); Desk().closeFlyouts(); A().Menu.closeAll();
    const { store } = A(), name = store.get('userName', 'User') || 'User';
    const L = mk('div', 'mw-lock' + (logout ? ' mw-login' : '')); L.id = 'mw-lock'; L.setAttribute('role', 'dialog'); L.setAttribute('aria-label', logout ? 'Log in' : 'Locked');
    const wp = $('#desktop .wallpaper');
    const bg = mk('div', 'mw-lock-bg'); if (wp) bg.append(wp.cloneNode(true));
    const d = new Date();
    L.append(bg, mk('div', 'mw-lock-tint'));
    const ui = mk('div', 'mw-lock-ui');
    ui.innerHTML = `<div class="mw-lock-clock"><span class="mw-lock-date"></span><b class="mw-lock-time"></b></div>
      <div class="mw-lock-user"><div class="mw-avatar"><span></span></div><b class="mw-lock-name"></b>
      <form class="mw-pass"><input type="password" placeholder="Enter Password" aria-label="Password" autocomplete="off"><button type="submit" class="mw-go" aria-label="Log in"><svg viewBox="0 0 24 24"><path d="M5 12h13M13 6.5l5.5 5.5-5.5 5.5"/></svg></button></form>
      <p class="mw-hint">Any password works. Press Enter on an empty field to see a wrong one.</p></div>
      <div class="mw-lock-foot">${logout ? '<button type="button" data-a="sleep"><i><svg viewBox="0 0 24 24"><path d="M15 4a8 8 0 1 0 5 13.5A7 7 0 0 1 15 4z"/></svg></i>Sleep</button><button type="button" data-a="restart"><i><svg viewBox="0 0 24 24"><path d="M19 12a7 7 0 1 1-2.1-5M17.5 3.5v4h-4"/></svg></i>Restart</button>' : '<button type="button" data-a="sleep"><i><svg viewBox="0 0 24 24"><path d="M15 4a8 8 0 1 0 5 13.5A7 7 0 0 1 15 4z"/></svg></i>Sleep</button>'}</div>`;
    L.append(ui);
    $('.mw-lock-date', ui).textContent = d.toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long' });
    const tick = () => { const n = new Date(); $('.mw-lock-time', ui).textContent = String(n.getHours()).padStart(2, '0') + ':' + String(n.getMinutes()).padStart(2, '0'); };
    tick(); L._t = setInterval(tick, 5000);
    $('.mw-avatar span', ui).textContent = name.trim().charAt(0).toUpperCase();
    $('.mw-lock-name', ui).textContent = name;
    const form = $('.mw-pass', ui), inp = $('input', form);
    inp.addEventListener('input', () => form.classList.toggle('has', !!inp.value));
    form.addEventListener('submit', e => {
      e.preventDefault();
      if (!inp.value) {
        form.classList.remove('shake'); void form.offsetWidth; form.classList.add('shake');
        sfx('error'); hap('error'); inp.focus(); return;
      }
      sfx('unlock'); hap('success');
      L.classList.add('out'); clearInterval(L._t);
      setTimeout(() => L.remove(), motion() ? 520 : 0);
    });
    $$('.mw-lock-foot button', ui).forEach(b => b.addEventListener('click', () => {
      if (b.dataset.a === 'restart') { clearInterval(L._t); L.remove(); A().start('m2020'); return; }
      L.classList.add('asleep'); sfx('lock');
      const wake = () => { L.classList.remove('asleep'); L.removeEventListener('pointerdown', wake, true); setTimeout(() => inp.focus(), 50); };
      setTimeout(() => L.addEventListener('pointerdown', wake, true), 50);
    }));
    body.append(L);
    sfx('lock'); hap('medium');
    setTimeout(() => inp.focus(), 60);
  }

  /* =====================================================================
     wiring (document-level listeners are added once and check the era)
     ===================================================================== */
  function cleanup() {
    $$('#mw-mc-dim, #mw-mc-top, .mw-ql, .mw-genie, #mw-hud, .mw-dock-ghost, .mw-poof').forEach(n => n.remove());
    live.clear(); lastTile.clear();
    MC.on = false; MC.drag = null; deskShown = false; ql = null; dd = null;
  }
  function onceSetup() {
    if (window.__macwow) return; window.__macwow = true;
    // leaving the era (or restarting it) drops every overlay this file made
    let was = body.classList.contains('era-m2020');
    new MutationObserver(() => { const now = body.classList.contains('era-m2020'); if (was && !now) cleanup(); was = now; }).observe(body, { attributes: true, attributeFilter: ['class'] });
    document.addEventListener('deskera:window', e => {
      const el = e.detail.el; el.dataset.space = SP.cur;
      if (MC.on) mcClose();
      exitShowDesk(true);
    });
    // track Shift on the minimise button: Shift-click plays the genie in slow motion
    document.addEventListener('pointerdown', e => { if (on() && e.shiftKey && e.target.closest('.wbtn[data-act="min"]')) slowUntil = performance.now() + 600; }, true);
    document.addEventListener('pointerdown', e => {
      if (!on()) return;
      if (MC.on) return mcPointerDown(e);
      if (deskShown && !e.target.closest('#taskbar, .menubar, .menu-list')) {
        if (e.target.closest('#windows .window')) exitShowDesk();
        else if (!e.target.closest('.wallpaper, #icons')) exitShowDesk();
      }
      if (ql && !e.target.closest('.mw-ql')) qlClose();
      dockDown(e);
    }, true);
    document.addEventListener('pointermove', e => { if (!on()) return; hotMove(e); if (MC.drag) mcPointerMove(e); if (dd) dockMove(e); }, { passive: false });
    document.addEventListener('pointerup', e => { if (MC.drag) mcPointerUp(e); if (dd) dockUp(e); }, true);
    document.addEventListener('pointercancel', e => { if (dd && e.pointerId === dd.id) { clearTimeout(dd.timer); if (dd.g) dd.g.remove(); dd.p.classList.remove('mw-dragging', 'mw-out'); body.classList.remove('mw-dockdrag'); dd = null; } }, true);
    window.addEventListener('click', e => {
      if (!on()) return;
      if (eatClick && e.target.closest('#taskbar')) { e.stopPropagation(); e.preventDefault(); return; }
      if (e.target.closest('.pin[data-app="mw-mc"]')) { e.stopPropagation(); mcToggle(); return; }
      // a Dock icon whose windows all live on another desktop takes you there first
      const pin = e.target.closest('#dock-pins .pin'), mini = e.target.closest('#dock-pins .m20-mini');
      let w = null;
      if (mini) w = Desk().wins.get(mini.dataset.wid);
      else if (pin && !visibleWins().some(x => x.app === pin.dataset.app)) w = wins().filter(x => x.app === pin.dataset.app).pop();
      if (w && spaceOf(w.el) !== SP.cur) { if (MC.on) mcClose(); switchSpace(spaceOf(w.el)); }
      if (mini) { const r = mini.getBoundingClientRect(); lastTile.set(mini.dataset.wid, { left: r.left + r.width / 2 - 24, top: r.top + r.height / 2 - 24, width: 48, height: 48 }); }
    }, true);
    window.addEventListener('contextmenu', e => {
      if (!on()) return;
      const p = e.target.closest('.pin[data-app="mw-mc"]'); if (!p) return;
      e.preventDefault(); e.stopPropagation();
      const r = p.getBoundingClientRect();
      A().Menu.open([{ label: 'Open', act: mcOpen }, { sep: true }, { label: 'Remove from Dock', act: () => { const S = A().store; S.set('m20.dockGone', [...new Set([...S.get('m20.dockGone', []), 'mw-mc'])]); poof(r.left + r.width / 2, r.top); p.remove(); dockSave(); } }], r.left, r.top - 90, { cls: 'mac-menu m20-dockmenu', from: p });
    }, true);
    document.addEventListener('keydown', e => {
      if (!on() || $('#mw-lock')) return;
      const k = e.key;
      if (k === 'F3' || (e.ctrlKey && k === 'ArrowUp')) { e.preventDefault(); return mcToggle(); }
      if (MC.on && k === 'Escape') { e.preventDefault(); return mcClose(); }
      if (e.ctrlKey && !e.altKey && (k === 'ArrowLeft' || k === 'ArrowRight')) {
        e.preventDefault();
        const i = SP.list.indexOf(SP.cur) + (k === 'ArrowRight' ? 1 : -1);
        if (SP.list[i]) { mcClose(); switchSpace(SP.list[i]); }
        else if (motion()) { const L = $('#windows'); L.animate([{ transform: 'none' }, { transform: `translateX(${k === 'ArrowRight' ? -24 : 24}px)` }, { transform: 'none' }], { duration: 300, easing: 'ease-out' }); }
        return;
      }
      if (e.ctrlKey && /^[1-6]$/.test(k) && SP.list[+k - 1]) { e.preventDefault(); mcClose(); return switchSpace(SP.list[+k - 1]); }
      if (k === 'F11') { e.preventDefault(); return toggleShowDesk(); }
      if (e.ctrlKey && (e.metaKey || e.altKey) && (e.key === 'q' || e.key === 'Q')) { e.preventDefault(); return lock(false); }
      if (deskShown && k === 'Escape') return exitShowDesk();
      qlKey(e);
    }, true);
    // three-finger swipe up/down on touch screens: Mission Control
    let tsy = null;
    document.addEventListener('touchstart', e => { tsy = on() && e.touches.length === 3 ? [...e.touches].reduce((s, t) => s + t.clientY, 0) / 3 : null; }, { passive: true });
    document.addEventListener('touchmove', e => {
      if (tsy == null || e.touches.length !== 3) return;
      const y = [...e.touches].reduce((s, t) => s + t.clientY, 0) / 3;
      if (y - tsy < -50) { tsy = null; mcOpen(); } else if (y - tsy > 50) { tsy = null; mcClose(); }
    }, { passive: true });
    addEventListener('resize', () => { if (MC.on) mcLayout(); });
    // Launchpad: typing searches straight away, like the real one
    document.addEventListener('keydown', e => {
      if (!on() || e.ctrlKey || e.metaKey || e.altKey || e.key.length !== 1 || typing(e.target)) return;
      const sm = $('#start-menu'), s = $('#sm-search');
      if (sm && !sm.hidden && s) s.focus();
    }, true);
  }
  function watchWindows() {
    if (window.__macwowWin) return; window.__macwowWin = true;
    new MutationObserver(muts => {
      if (!on()) return;
      const first = new Map();   // the class list each window had before this batch of changes
      for (const m of muts) if (m.attributeName === 'class' && m.target.classList.contains('window') && !first.has(m.target)) first.set(m.target, m.oldValue || '');
      for (const [el, was] of first) {
        if (el.classList.contains('minimizing') && !/\bminimizing\b/.test(was) && genieOK()) onMinimizing(el);
        else if (el.classList.contains('restoring') && !/\brestoring\b/.test(was) && genieOK()) onRestoring(el);
        else if (el.classList.contains('closing') && !/\bclosing\b/.test(was)) { stopGenie((winOf(el) || {}).id); if (MC.on) setTimeout(() => { if (MC.on) { mcLayout(); drawBar(); } }, 30); }
      }
    }).observe($('#windows'), { subtree: true, attributes: true, attributeFilter: ['class'], attributeOldValue: true });
  }

  window.MacWow = {
    desk(api) {
      cleanup(); SP.list = [1]; SP.cur = 1; SP.seq = 1;
      body.classList.add('mw-genieon');
      onceSetup(); watchWindows(); dockApply();
    },
    missionControl: mcToggle, lock, showDesktop: toggleShowDesk, switchSpace, resetDock,
    get spaces() { return { list: SP.list.slice(), cur: SP.cur }; },
  };
})();
