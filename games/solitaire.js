/* Solitaire (Klondike) for the ErrorOS Store.
   Drag cards (mouse, touch or pen); double-click / double-tap (or a single tap on touch) sends a card where it can go.
   Space draws, U undoes, N deals again, A moves everything it can to the foundations. Winning bounces the cards. */
(window.ErrorOSStoreApps = window.ErrorOSStoreApps || {}).solitaire = (root, kit) => {
  'use strict';
  const { h } = kit;
  const SUITS = ['♠', '♥', '♦', '♣'], RANKS = ['', 'A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
  const red = c => c.s === 1 || c.s === 2;
  if (!document.getElementById('so-css')) document.head.append(h('style', { id: 'so-css' }, `
.st-app.so { background: radial-gradient(120% 90% at 50% 20%, #2b9a5a, #0d5a31 70%); color: #fff; }
.so .st-bar-top { background: rgba(0,0,0,.18); min-height: 44px; padding: 6px 10px; }
.so .st-btn { background: rgba(255,255,255,.14); color: #fff; border-color: rgba(255,255,255,.22); min-height: 32px; padding: 0 12px; }
.so .st-btn:disabled { opacity: .45; }
.so .st-seg { background: rgba(0,0,0,.25); } .so .st-seg button.on { background: rgba(255,255,255,.9); color: #0d5a31; }
.so-stat { font-variant-numeric: tabular-nums; font-size: 13px; opacity: .9; white-space: nowrap; }
.so-board { position: relative; flex: 1; min-height: 0; overflow: hidden; touch-action: none; }
.so-slot { position: absolute; left: 0; top: 0; border-radius: var(--r); border: 2px solid rgba(255,255,255,.28); display: grid; place-items: center; color: rgba(255,255,255,.35); font-size: calc(var(--cw) * .4); }
.so-slot.stock { cursor: pointer; } .so-slot.stock::after { content: "\\21BB"; font-size: calc(var(--cw) * .45); }
.so-c { position: absolute; left: 0; top: 0; width: var(--cw); height: var(--ch); border-radius: var(--r); transition: transform .2s cubic-bezier(.25,.8,.3,1); will-change: transform; cursor: default; }
.so-c.up { cursor: grab; }
.so-c > i { position: absolute; inset: 0; border-radius: inherit; backface-visibility: hidden; }
.so-c .b { background: repeating-linear-gradient(45deg, #2b5fd6 0 5px, #2452bd 5px 10px); border: 3px solid #fff; box-shadow: 0 1px 2px rgba(0,0,0,.35); }
.so-c .f { display: none; background: #fff; box-shadow: 0 1px 2px rgba(0,0,0,.35); color: #1d2430; font: 700 calc(var(--cw) * .26)/1 -apple-system, "Segoe UI", Roboto, system-ui, sans-serif; }
.so-c.red .f { color: #d7263d; }
.so-c.up .f { display: block; } .so-c.up .b { display: none; }
.so-c .f b { position: absolute; left: 6%; top: 5%; display: grid; justify-items: center; gap: 1px; letter-spacing: -.04em; }
.so-c .f b small { font-size: .82em; }
.so-c .f em { position: absolute; left: 0; right: 0; top: 30%; text-align: center; font-style: normal; font-size: calc(var(--cw) * .56); line-height: 1; }
.so-c .f u { position: absolute; right: 6%; bottom: 5%; text-decoration: none; font-size: calc(var(--cw) * .2); transform: rotate(180deg); }
.so-c.drag { transition: none; cursor: grabbing; }
.so-c.drag > i { box-shadow: 0 10px 22px rgba(0,0,0,.35); }
.so-c.hot > .f { box-shadow: 0 0 0 3px #ffe14d; }
.so-win { position: absolute; inset: 0; z-index: 30; }
body.no-motion .so-c { transition: none; }
`));
  root.classList.add('so');
  const movesEl = h('span', { class: 'so-stat' }, 'Moves 0'), timeEl = h('span', { class: 'so-stat' }, '0:00');
  const undoBtn = kit.btn('Undo', () => undo());
  const autoBtn = kit.btn('Auto finish', () => autoFinish(), 'st-btn-pri'); autoBtn.hidden = true;
  const seg = h('div', { class: 'st-seg', role: 'group', 'aria-label': 'Draw' },
    ...[1, 3].map(n => h('button', { type: 'button', 'data-n': n, onclick: () => { if (drawN !== n) { drawN = n; kit.save('draw', n); deal(); } } }, `Draw ${n}`)));
  const bar = h('div', { class: 'st-bar-top' }, kit.btn('New game', () => deal()), undoBtn, seg, autoBtn, h('span', { class: 'st-grow' }), movesEl, timeEl);
  const board = h('div', { class: 'so-board' });
  root.append(bar, board);

  let drawN = kit.load('draw', 1), P, moves, hist, secs, ov = null, L = { cw: 80, ch: 112, gap: 10 }, winning = null, tapT = { c: null, t: 0 };
  const segSync = () => [...seg.children].forEach(b => b.classList.toggle('on', +b.dataset.n === drawN));
  const NAMES = ['stock', 'waste', 'f0', 'f1', 'f2', 'f3', 't0', 't1', 't2', 't3', 't4', 't5', 't6'];
  const slots = {};
  NAMES.forEach(n => { const s = h('div', { class: 'so-slot ' + (n === 'stock' ? 'stock' : n[0] === 'f' ? 'found' : ''), 'data-pile': n }, n[0] === 'f' ? 'A' : ''); slots[n] = s; board.append(s); });
  slots.stock.addEventListener('click', () => drawCards());

  /* ---------- cards ---------- */
  const all = [];
  for (let s = 0; s < 4; s++) for (let r = 1; r <= 13; r++) {
    const c = { s, r, up: false, id: s * 13 + r - 1 };
    c.el = h('div', { class: 'so-c' + (red(c) ? ' red' : ''), 'aria-label': `${RANKS[r]} ${['spades', 'hearts', 'diamonds', 'clubs'][s]}` },
      h('i', { class: 'b' }), h('i', { class: 'f' }, h('b', {}, RANKS[r], h('small', {}, SUITS[s])), h('em', {}, r > 10 ? ['J', 'Q', 'K'][r - 11] : SUITS[s]), h('u', {}, SUITS[s])));
    c.el._c = c; all.push(c); board.append(c.el);
  }
  const pileOf = c => NAMES.find(n => P[n].includes(c));
  const top = n => P[n][P[n].length - 1];
  const setUp = (c, up) => { c.up = up; c.el.classList.toggle('up', up); };

  /* ---------- layout ---------- */
  function measure() {
    const W = board.clientWidth, H = board.clientHeight; if (!W || !H) return false;
    const gap = Math.max(5, Math.min(14, W * .014));
    const cw = Math.min((W - gap * 8) / 7, (H - gap * 3) / 1.4 / 3.4, 110), ch = cw * 1.4;
    L = { W, H, gap, cw, ch, ox: (W - (cw * 7 + gap * 6)) / 2 };
    board.style.setProperty('--cw', cw + 'px'); board.style.setProperty('--ch', ch + 'px'); board.style.setProperty('--r', Math.max(4, cw * .07) + 'px');
    return true;
  }
  const colX = i => L.ox + i * (L.cw + L.gap);
  function pilePos(n) {
    if (n === 'stock') return [colX(0), L.gap];
    if (n === 'waste') return [colX(1), L.gap];
    if (n[0] === 'f') return [colX(3 + +n[1]), L.gap];
    return [colX(+n[1]), L.gap * 2 + L.ch];
  }
  function tabOffsets(n) {
    const cards = P[n], [, y0] = pilePos(n), room = L.H - y0 - L.ch - L.gap;
    let dn = L.ch * .12, upo = L.ch * .26;
    const need = cards.slice(0, -1).reduce((a, c) => a + (c.up ? upo : dn), 0);
    if (need > room && need > 0) { const k = room / need; dn *= k; upo *= k; }
    return [dn, upo];
  }
  function place(c, x, y, z) { c.x = x; c.y = y; c.el.style.transform = `translate(${x}px, ${y}px)`; c.el.style.zIndex = z; }
  function layout(instant) {
    if (!measure()) return;
    NAMES.forEach(n => { const [x, y] = pilePos(n); slots[n].style.transform = `translate(${x}px, ${y}px)`; slots[n].style.width = L.cw + 'px'; slots[n].style.height = L.ch + 'px'; slots[n].style.visibility = n === 'waste' ? 'hidden' : ''; });
    NAMES.forEach(n => {
      const [x, y] = pilePos(n), cards = P[n];
      if (n[0] === 't') { const [dn, upo] = tabOffsets(n); let yy = y; cards.forEach((c, i) => { place(c, x, yy, 10 + i); yy += c.up ? upo : dn; }); }
      else if (n === 'waste') { const k = Math.min(drawN, cards.length); cards.forEach((c, i) => { const fan = Math.max(0, i - (cards.length - k)); place(c, x + fan * L.cw * .24, y, 10 + i); }); }
      else cards.forEach((c, i) => place(c, x, y, 10 + i));
    });
    if (instant) { all.forEach(c => { c.el.style.transition = 'none'; }); requestAnimationFrame(() => all.forEach(c => { c.el.style.transition = ''; })); }
    autoBtn.hidden = !(P.stock.length === 0 && P.waste.length === 0 && NAMES.slice(6).every(n => P[n].every(c => c.up)) && !won());
  }
  new ResizeObserver(() => layout(true)).observe(board);

  /* ---------- game flow ---------- */
  function deal() {
    stopWin(); card(null); segSync();
    P = {}; NAMES.forEach(n => { P[n] = []; });
    const deck = all.slice(); for (let i = deck.length - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; [deck[i], deck[j]] = [deck[j], deck[i]]; }
    deck.forEach(c => setUp(c, false));
    for (let i = 0; i < 7; i++) for (let j = i; j < 7; j++) { const c = deck.pop(); P['t' + j].push(c); }
    for (let i = 0; i < 7; i++) setUp(top('t' + i), true);
    P.stock = deck; moves = 0; hist = []; secs = 0; tick();
    // deal animation: every card starts on the stock
    if (measure() && !kit.reduced()) {
      const [sx, sy] = pilePos('stock');
      all.forEach(c => { c.el.style.transition = 'none'; place(c, sx, sy, 1); });
      board.offsetWidth; all.forEach(c => { c.el.style.transition = ''; });
      let k = 0; NAMES.slice(6).forEach(n => P[n].forEach(c => { c.el.style.transitionDelay = (k++ * 18) + 'ms'; }));
      setTimeout(() => all.forEach(c => { c.el.style.transitionDelay = ''; }), 900);
    }
    layout(false); kit.sfx('tap');
  }
  const snap = () => ({ p: Object.fromEntries(NAMES.map(n => [n, P[n].map(c => c.id * 2 + (c.up ? 1 : 0))])), moves });
  function push() { hist.push(snap()); if (hist.length > 200) hist.shift(); undoBtn.disabled = false; }
  function undo() {
    if (!hist.length || winning) return; const s = hist.pop();
    NAMES.forEach(n => { P[n] = s.p[n].map(v => { const c = all[v >> 1]; setUp(c, !!(v & 1)); return c; }); });
    moves = s.moves; undoBtn.disabled = !hist.length; tick(); layout(false); card(null);
  }
  function tick() { movesEl.textContent = 'Moves ' + moves; timeEl.textContent = `${(secs / 60) | 0}:${String(secs % 60).padStart(2, '0')}`; undoBtn.disabled = !hist || !hist.length; }
  const clock = setInterval(() => { if (!root.isConnected) return clearInterval(clock); if (kit.active && moves > 0 && !won() && !ov) { secs++; tick(); } }, 1000);
  function drawCards() {
    if (winning) return;
    push();
    if (!P.stock.length) { if (!P.waste.length) { hist.pop(); return; } P.stock = P.waste.reverse(); P.waste = []; P.stock.forEach(c => setUp(c, false)); }
    else for (let i = 0; i < drawN && P.stock.length; i++) { const c = P.stock.pop(); setUp(c, true); P.waste.push(c); }
    moves++; tick(); layout(false); kit.sfx('tap');
  }
  const canFound = (c, n) => { const t = top(n); return t ? t.s === c.s && t.r === c.r - 1 : c.r === 1; };
  const canTab = (c, n) => { const t = top(n); return t ? t.up && red(t) !== red(c) && t.r === c.r + 1 : c.r === 13; };
  function moveRun(from, idx, to) {
    push();
    const run = P[from].splice(idx); P[to].push(...run);
    const t = top(from); if (from[0] === 't' && t && !t.up) setUp(t, true);
    moves++; tick(); layout(false); kit.sfx('tap', 'light');
    if (won()) setTimeout(win, 260);
  }
  const won = () => P && ['f0', 'f1', 'f2', 'f3'].every(n => P[n].length === 13);
  function smart(c) {
    const from = pileOf(c), idx = P[from].indexOf(c);
    if (!c.up || from === 'stock') return false;
    if (from !== 'waste' && from[0] !== 'f' && from[0] !== 't') return false;
    if ((from === 'waste' || from[0] === 'f') && idx !== P[from].length - 1) return false;
    if (idx === P[from].length - 1 && from[0] !== 'f') { const f = ['f0', 'f1', 'f2', 'f3'].find(n => canFound(c, n)); if (f) { moveRun(from, idx, f); return true; } }
    const ts = NAMES.slice(6).filter(n => n !== from && canTab(c, n));
    const pick = ts.find(n => P[n].length) || (idx > 0 || from[0] !== 't' ? ts[0] : null);
    if (pick) { moveRun(from, idx, pick); return true; }
    return false;
  }
  function toFoundations() { let any = true, n = 0; while (any) { any = false; for (const p of ['waste', ...NAMES.slice(6)]) { const c = top(p); if (c && c.up && ['f0', 'f1', 'f2', 'f3'].some(f => canFound(c, f))) { smart(c); any = true; n++; } } } return n; }
  function autoFinish() {
    autoBtn.hidden = true;
    const step = () => {
      if (!root.isConnected || won()) return;
      const ord = [...NAMES.slice(6)].map(top).filter(Boolean).sort((a, b) => a.r - b.r);
      const c = ord.find(x => ['f0', 'f1', 'f2', 'f3'].some(f => canFound(x, f)));
      if (!c) return; smart(c); setTimeout(step, kit.reduced() ? 0 : 90);
    };
    step();
  }

  /* ---------- dragging ---------- */
  let drag = null;
  board.addEventListener('pointerdown', e => {
    if (winning || ov) return;
    const el = e.target.closest('.so-c'); if (!el) return;
    const c = el._c, from = pileOf(c), idx = P[from].indexOf(c);
    if (from === 'stock') { drawCards(); return; }
    if (!c.up) return;
    if ((from === 'waste' || from[0] === 'f') && idx !== P[from].length - 1) return;
    const run = P[from].slice(idx);
    drag = { c, from, idx, run, x0: e.clientX, y0: e.clientY, on: false, id: e.pointerId, type: e.pointerType };
    board.setPointerCapture(e.pointerId);
  });
  board.addEventListener('pointermove', e => {
    if (!drag || e.pointerId !== drag.id) return;
    const dx = e.clientX - drag.x0, dy = e.clientY - drag.y0;
    if (!drag.on && Math.hypot(dx, dy) < 5) return;
    if (!drag.on) { drag.on = true; drag.run.forEach((c, i) => { c.el.classList.add('drag'); c.el.style.zIndex = 500 + i; }); }
    const k = board.getBoundingClientRect().width / board.offsetWidth || 1;
    drag.run.forEach(c => { c.el.style.transform = `translate(${c.x + dx / k}px, ${c.y + dy / k}px)`; });
    const t = target(drag, dx / k, dy / k);
    board.querySelectorAll('.so-c.hot').forEach(x => x.classList.remove('hot'));
    if (t && P[t].length) top(t).el.classList.add('hot');
  });
  const endDrag = e => {
    if (!drag || e.pointerId !== drag.id) return;
    const d = drag; drag = null;
    board.querySelectorAll('.so-c.hot').forEach(x => x.classList.remove('hot'));
    d.run.forEach(c => c.el.classList.remove('drag'));
    if (d.on) {
      const k = board.getBoundingClientRect().width / board.offsetWidth || 1;
      const t = e.type === 'pointerup' ? target(d, (e.clientX - d.x0) / k, (e.clientY - d.y0) / k) : null;
      if (t) moveRun(d.from, d.idx, t); else layout(false);
      return;
    }
    // a tap: touch moves the card right away; a mouse needs a double click
    const now = performance.now();
    if (d.type === 'touch' || (tapT.c === d.c && now - tapT.t < 360)) { tapT.c = null; if (!smart(d.c)) shake(d.c); }
    else tapT = { c: d.c, t: now };
  };
  board.addEventListener('pointerup', endDrag); board.addEventListener('pointercancel', endDrag);
  function target(d, dx, dy) {
    const c = d.c, cx = c.x + dx + L.cw / 2, cy = c.y + dy + L.ch / 2;
    let best = null, bd = Infinity;
    NAMES.slice(2).forEach(n => {
      if (n === d.from) return;
      if (n[0] === 'f' && d.run.length > 1) return;
      if (n[0] === 'f' ? !canFound(c, n) : !canTab(c, n)) return;
      const [x, y] = pilePos(n), t = top(n), ty = n[0] === 't' && t ? t.y : y;
      const dist = Math.hypot(cx - (x + L.cw / 2), cy - (ty + L.ch / 2));
      if (Math.abs(cx - (x + L.cw / 2)) < L.cw * .9 && dist < bd) { bd = dist; best = n; }
    });
    return best && bd < L.ch * 1.6 ? best : null;
  }
  function shake(c) { if (kit.reduced()) return; c.el.animate([{ translate: '0 0' }, { translate: '-5px 0' }, { translate: '5px 0' }, { translate: '0 0' }], { duration: 200 }); }

  /* ---------- the bouncing-cards win ---------- */
  function cardImage(c) {
    const s = Math.min(2, devicePixelRatio || 1), w = Math.round(L.cw), hh = Math.round(L.ch), cv = document.createElement('canvas');
    cv.width = w * s; cv.height = hh * s; const g = cv.getContext('2d'); g.scale(s, s);
    g.fillStyle = '#fff'; g.strokeStyle = '#888'; g.lineWidth = 1; g.beginPath(); g.roundRect ? g.roundRect(.5, .5, w - 1, hh - 1, Math.max(4, w * .07)) : g.rect(.5, .5, w - 1, hh - 1); g.fill(); g.stroke();
    g.fillStyle = red(c) ? '#d7263d' : '#1d2430'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.font = `700 ${w * .26}px system-ui, sans-serif`; g.fillText(RANKS[c.r], w * .2, hh * .12); g.font = `${w * .2}px system-ui, sans-serif`; g.fillText(SUITS[c.s], w * .2, hh * .27);
    g.font = `${w * .56}px system-ui, sans-serif`; g.fillText(c.r > 10 ? ['J', 'Q', 'K'][c.r - 11] : SUITS[c.s], w / 2, hh * .6);
    return cv;
  }
  let loop = null;
  function win() {
    kit.sfx('notify', 'success');
    kit.hi.set(Math.max(1, 9999 - secs), 'fast'); const wins = kit.load('wins', 0) + 1; kit.save('wins', wins);
    const done = () => { stopWin(); card({ title: 'You won!', text: `${moves} moves · ${timeEl.textContent} · ${wins} win${wins > 1 ? 's' : ''} so far`, btn: 'Deal again', onBtn: deal }); };
    if (kit.reduced()) return done();
    const cv = h('canvas', { class: 'so-win' }), s = Math.min(2, devicePixelRatio || 1);
    cv.width = L.W * s; cv.height = L.H * s; cv.style.width = L.W + 'px'; cv.style.height = L.H + 'px';
    board.append(cv); const g = cv.getContext('2d'); g.scale(s, s);
    const queue = []; for (let r = 13; r >= 1; r--) for (let f = 0; f < 4; f++) { const c = P['f' + f][r - 1]; if (c) queue.push(c); }
    let active = [], since = 999;
    winning = { cv, skip: done };
    cv.addEventListener('pointerdown', done);
    loop = kit.loop(dt => {
      const t = dt / 1000; since += dt;
      if (queue.length && (since > 260 || !active.length)) {
        since = 0; const c = queue.shift(); c.el.style.visibility = 'hidden';
        active.push({ img: cardImage(c), x: c.x, y: c.y, vx: (Math.random() < .8 ? -1 : 1) * (120 + Math.random() * 260), vy: -Math.random() * 380 });
      }
      active.forEach(a => {
        a.vy += 1500 * t; a.x += a.vx * t; a.y += a.vy * t;
        if (a.y > L.H - L.ch) { a.y = L.H - L.ch; a.vy = -a.vy * .72; }
        g.drawImage(a.img, a.x, a.y, L.cw, L.ch);
      });
      active = active.filter(a => a.x > -L.cw && a.x < L.W);
      if (!queue.length && !active.length) done();
    });
    loop.start();
  }
  function stopWin() {
    if (loop) { loop.stop(); loop = null; }
    if (winning) { winning.cv.remove(); winning = null; }
    all.forEach(c => { c.el.style.visibility = ''; });
  }
  function card(o) { if (ov) ov.remove(); ov = o ? kit.overlay(board, o) : null; }

  kit.keys(e => {
    const k = e.key.toLowerCase();
    if ((e.ctrlKey || e.metaKey) && k === 'z') { undo(); return true; }
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (k === ' ' || k === 'enter') { if (ov) { const b = ov.querySelector('button'); if (b) b.click(); } else drawCards(); return true; }
    if (k === 'u' || k === 'backspace') { undo(); return true; }
    if (k === 'n') { deal(); return true; }
    if (k === 'a') { toFoundations(); return true; }
  }, { mods: true });
  kit.shotFrom(null);
  deal();
  /* for tests and the curious: a nearly finished game */
  root._soDemo = () => { stopWin(); card(null); NAMES.forEach(n => { P[n] = []; }); all.forEach(c => setUp(c, true)); for (let s = 0; s < 4; s++) for (let r = 1; r <= 12; r++) P['f' + s].push(all[s * 13 + r - 1]); for (let s = 0; s < 4; s++) P['t' + s].push(all[s * 13 + 12]); hist = []; moves = 90; layout(false); };
};
