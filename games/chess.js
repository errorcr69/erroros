/* Chess for the ErrorOS Store: every rule (castling, en passant, promotion, check, mate, stalemate, 50-move draw)
   and a small alpha-beta computer opponent. Tap or drag pieces; arrow keys + Enter also work. U undoes, N starts again. */
(window.ErrorOSStoreApps = window.ErrorOSStoreApps || {}).chess = (root, kit) => {
  'use strict';
  const { h } = kit;
  /* ---------------- engine ---------------- */
  const V = { p: 100, n: 320, b: 335, r: 500, q: 920, k: 0 };
  const side = pc => pc ? (pc === pc.toUpperCase() ? 'w' : 'b') : null;
  const RC = i => [i >> 3, i & 7], IX = (r, c) => r * 8 + c, ok = (r, c) => r >= 0 && r < 8 && c >= 0 && c < 8;
  const KN = [[-2, -1], [-2, 1], [-1, -2], [-1, 2], [1, -2], [1, 2], [2, -1], [2, 1]], KG = [[-1, -1], [-1, 0], [-1, 1], [0, -1], [0, 1], [1, -1], [1, 0], [1, 1]];
  const DG = [[-1, -1], [-1, 1], [1, -1], [1, 1]], OR = [[-1, 0], [1, 0], [0, -1], [0, 1]];
  function initial() {
    const b = Array(64).fill('');
    'rnbqkbnr'.split('').forEach((p, c) => { b[c] = p; b[8 + c] = 'p'; b[48 + c] = 'P'; b[56 + c] = p.toUpperCase(); });
    return { b, turn: 'w', cr: 'KQkq', ep: -1, half: 0 };
  }
  function attacked(s, sq, by) {
    const b = s.b, [r, c] = RC(sq), up = by === 'w' ? 1 : -1;
    for (const dc of [-1, 1]) { const rr = r + up, cc = c + dc; if (ok(rr, cc) && b[IX(rr, cc)] === (by === 'w' ? 'P' : 'p')) return true; }
    for (const [dr, dc] of KN) { const rr = r + dr, cc = c + dc; if (ok(rr, cc) && b[IX(rr, cc)] === (by === 'w' ? 'N' : 'n')) return true; }
    for (const [dr, dc] of KG) { const rr = r + dr, cc = c + dc; if (ok(rr, cc) && b[IX(rr, cc)] === (by === 'w' ? 'K' : 'k')) return true; }
    for (const [dirs, ps] of [[DG, 'bq'], [OR, 'rq']]) for (const [dr, dc] of dirs) {
      let rr = r + dr, cc = c + dc;
      while (ok(rr, cc)) { const p = b[IX(rr, cc)]; if (p) { if (side(p) === by && ps.includes(p.toLowerCase())) return true; break; } rr += dr; cc += dc; }
    }
    return false;
  }
  const kingSq = (s, sd) => s.b.indexOf(sd === 'w' ? 'K' : 'k');
  const inCheck = (s, sd) => attacked(s, kingSq(s, sd), sd === 'w' ? 'b' : 'w');
  function pseudo(s) {
    const out = [], b = s.b, me = s.turn, op = me === 'w' ? 'b' : 'w';
    for (let i = 0; i < 64; i++) {
      const p = b[i]; if (!p || side(p) !== me) continue;
      const t = p.toLowerCase(), [r, c] = RC(i);
      const add = (to, extra) => out.push({ f: i, t: to, c: b[to], ...extra });
      if (t === 'p') {
        const d = me === 'w' ? -1 : 1, start = me === 'w' ? 6 : 1, last = me === 'w' ? 0 : 7;
        const push = (to, extra = {}) => { if ((to >> 3) === last) 'qrbn'.split('').forEach(pr => add(to, { ...extra, pr })); else add(to, extra); };
        if (ok(r + d, c) && !b[IX(r + d, c)]) { push(IX(r + d, c)); if (r === start && !b[IX(r + 2 * d, c)]) add(IX(r + 2 * d, c), { dbl: true }); }
        for (const dc of [-1, 1]) { const rr = r + d, cc = c + dc; if (!ok(rr, cc)) continue; const to = IX(rr, cc); if (b[to] && side(b[to]) === op) push(to); else if (to === s.ep) add(to, { ep: true, c: me === 'w' ? 'p' : 'P' }); }
      } else if (t === 'n' || t === 'k') {
        for (const [dr, dc] of t === 'n' ? KN : KG) { const rr = r + dr, cc = c + dc; if (ok(rr, cc) && side(b[IX(rr, cc)]) !== me) add(IX(rr, cc)); }
        if (t === 'k') {
          const home = me === 'w' ? 60 : 4, K = me === 'w' ? 'K' : 'k', Q = me === 'w' ? 'Q' : 'q';
          if (i === home && !attacked(s, home, op)) {
            if (s.cr.includes(K) && !b[home + 1] && !b[home + 2] && b[home + 3] === (me === 'w' ? 'R' : 'r') && !attacked(s, home + 1, op) && !attacked(s, home + 2, op)) add(home + 2, { cs: 'K' });
            if (s.cr.includes(Q) && !b[home - 1] && !b[home - 2] && !b[home - 3] && b[home - 4] === (me === 'w' ? 'R' : 'r') && !attacked(s, home - 1, op) && !attacked(s, home - 2, op)) add(home - 2, { cs: 'Q' });
          }
        }
      } else {
        for (const [dr, dc] of t === 'b' ? DG : t === 'r' ? OR : [...DG, ...OR]) {
          let rr = r + dr, cc = c + dc;
          while (ok(rr, cc)) { const to = IX(rr, cc); if (b[to]) { if (side(b[to]) === op) add(to); break; } add(to); rr += dr; cc += dc; }
        }
      }
    }
    return out;
  }
  function make(s, m) {
    const b = s.b.slice(), p = b[m.f], me = s.turn;
    b[m.t] = m.pr ? (me === 'w' ? m.pr.toUpperCase() : m.pr) : p; b[m.f] = '';
    if (m.ep) b[m.t + (me === 'w' ? 8 : -8)] = '';
    if (m.cs) { const home = me === 'w' ? 60 : 4; if (m.cs === 'K') { b[home + 1] = b[home + 3]; b[home + 3] = ''; } else { b[home - 1] = b[home - 4]; b[home - 4] = ''; } }
    let cr = s.cr;
    if (p === 'K') cr = cr.replace(/[KQ]/g, ''); if (p === 'k') cr = cr.replace(/[kq]/g, '');
    [[63, 'K'], [56, 'Q'], [7, 'k'], [0, 'q']].forEach(([sq, f]) => { if (m.f === sq || m.t === sq) cr = cr.replace(f, ''); });
    return { b, turn: me === 'w' ? 'b' : 'w', cr, ep: m.dbl ? (m.f + m.t) / 2 : -1, half: p.toLowerCase() === 'p' || m.c ? 0 : s.half + 1 };
  }
  const legal = s => pseudo(s).filter(m => !inCheck(make(s, m), s.turn));
  /* evaluation: material + simple piece-square ideas (centre, pawn advance, castled king) */
  function evalW(s) {
    let v = 0; const b = s.b;
    for (let i = 0; i < 64; i++) {
      const p = b[i]; if (!p) continue;
      const w = side(p) === 'w', t = p.toLowerCase(), [r, c] = RC(i), cen = 3.5 - Math.abs(c - 3.5) + 3.5 - Math.abs(r - 3.5);
      let x = V[t];
      if (t === 'n') x += cen * 7 - 10; else if (t === 'b') x += cen * 4; else if (t === 'q') x += cen * 1.5;
      else if (t === 'p') { const adv = w ? 6 - r : r - 1; x += adv * (c > 1 && c < 6 ? 7 : 4); }
      else if (t === 'k') x += (w ? r === 7 : r === 0) && (c <= 2 || c >= 6) ? 25 : 0;
      v += w ? x : -x;
    }
    return v;
  }
  function search(s, d, a, bb, ply) {
    const ms = legal(s);
    if (!ms.length) return inCheck(s, s.turn) ? -100000 + ply : 0;
    if (s.half >= 100) return 0;
    if (d === 0) { const e = evalW(s); return s.turn === 'w' ? e : -e; }
    ms.sort((x, y) => (y.c ? V[y.c.toLowerCase()] * 10 - V[s.b[y.f].toLowerCase()] : 0) + (y.pr ? 800 : 0) - (x.c ? V[x.c.toLowerCase()] * 10 - V[s.b[x.f].toLowerCase()] : 0) - (x.pr ? 800 : 0));
    for (const m of ms) { const sc = -search(make(s, m), d - 1, -bb, -a, ply + 1); if (sc > a) { a = sc; if (a >= bb) break; } }
    return a;
  }
  function best(s, level) {
    const ms = legal(s); if (!ms.length) return null;
    const depth = level === 'easy' ? 1 : 3, scored = [];
    for (const m of ms) scored.push([m, -search(make(s, m), depth - 1, -1e9, 1e9, 1) + Math.random() * (level === 'easy' ? 160 : 8)]);
    scored.sort((x, y) => y[1] - x[1]);
    return scored[0][0];
  }
  /* ---------------- interface ---------------- */
  const GL = { k: '♚', q: '♛', r: '♜', b: '♝', n: '♞', p: '♟' };
  if (!document.getElementById('ch-css')) document.head.append(h('style', { id: 'ch-css' }, `
.st-app.ch { background: #262a33; color: #eceef4; }
.ch .st-btn { background: rgba(255,255,255,.1); color: #eceef4; border-color: rgba(255,255,255,.16); }
.ch .st-seg { background: rgba(0,0,0,.3); } .ch .st-seg button.on { background: #eceed2; color: #262a33; }
.ch-status { font-weight: 700; font-size: 15px; text-align: center; padding: 4px 10px 8px; min-height: 28px; }
.ch-board { display: grid; grid-template-columns: repeat(8, 1fr); grid-template-rows: repeat(8, 1fr); width: var(--s); height: var(--s); border-radius: 6px; overflow: hidden; box-shadow: 0 10px 30px rgba(0,0,0,.4); touch-action: none; position: relative; }
.ch-sq { position: relative; display: grid; place-items: center; border: 0; padding: 0; margin: 0; background: #eceed2; cursor: pointer; font-size: calc(var(--s) / 8 * .78); line-height: 1; font-family: "DejaVu Sans", "Segoe UI Symbol", "Apple Symbols", "Noto Sans Symbols 2", "Noto Sans Symbols", sans-serif; }
.ch-sq.dk { background: #769656; }
.ch-sq.last { background: #f5f682; } .ch-sq.dk.last { background: #baca44; }
.ch-sq.sel { background: #f6eb72; } .ch-sq.dk.sel { background: #dac34b; }
.ch-sq.chk { background: radial-gradient(#ff3b30 0, #e0201a 35%, transparent 75%), #eceed2; }
.ch-sq.cur { box-shadow: inset 0 0 0 3px #3b82f6; }
.ch-sq.tg::after { content: ""; position: absolute; width: 30%; height: 30%; border-radius: 50%; background: rgba(0,0,0,.18); }
.ch-sq.tg.cap::after { width: 86%; height: 86%; background: none; box-shadow: inset 0 0 0 calc(var(--s) / 8 * .08) rgba(0,0,0,.2); }
.ch-sq i { font-style: normal; pointer-events: none; transform: translateY(-2%); }
.ch-sq i.w { color: #fff; text-shadow: 0 0 1px #000, 0 0 1px #000, 0 1px 1px #000, 1px 0 1px #000, -1px 0 1px #000, 0 -1px 1px #000; }
.ch-sq i.b { color: #1d1f24; text-shadow: 0 0 1px #fff8; }
.ch-sq .co { position: absolute; font: 700 10px/1 system-ui, sans-serif; color: rgba(0,0,0,.45); pointer-events: none; }
.ch-sq .co.f { right: 3px; bottom: 2px; } .ch-sq .co.r { left: 3px; top: 3px; }
.ch-float { position: fixed; z-index: 9999; pointer-events: none; font-family: "DejaVu Sans", "Segoe UI Symbol", "Apple Symbols", "Noto Sans Symbols 2", sans-serif; line-height: 1; transform: translate(-50%, -55%) scale(1.12); }
.ch-cap { display: flex; gap: 1px; min-height: 22px; font-size: 18px; padding: 0 12px; opacity: .85; font-family: "DejaVu Sans", "Segoe UI Symbol", "Apple Symbols", "Noto Sans Symbols 2", sans-serif; }
.ch-promo { display: flex; gap: 8px; } .ch-promo button { width: 54px; height: 54px; font-size: 40px; border-radius: 10px; border: 1px solid #ccc; background: #f4f4f4; cursor: pointer; font-family: "DejaVu Sans", "Segoe UI Symbol", "Apple Symbols", "Noto Sans Symbols 2", sans-serif; }
`));
  root.classList.add('ch');
  let level = kit.load('level', 'normal'), human = kit.load('side', 'w');
  const segL = h('div', { class: 'st-seg' }, ...[['easy', 'Easy'], ['normal', 'Normal']].map(([k, l]) => h('button', { type: 'button', 'data-k': k, onclick: () => { level = k; kit.save('level', k); syncSeg(); } }, l)));
  const segS = h('div', { class: 'st-seg' }, ...[['w', 'White'], ['b', 'Black']].map(([k, l]) => h('button', { type: 'button', 'data-k': k, onclick: () => { if (human !== k) { human = k; kit.save('side', k); newGame(); } } }, l)));
  const undoBtn = kit.btn('Undo', () => undo());
  const bar = h('div', { class: 'st-bar-top' }, kit.btn('New game', () => newGame()), undoBtn, h('span', { class: 'st-grow' }), segL, segS);
  const capTop = h('div', { class: 'ch-cap' }), capBot = h('div', { class: 'ch-cap' });
  const boardEl = h('div', { class: 'ch-board', role: 'grid', 'aria-label': 'Chess board' });
  const fill = h('div', { class: 'st-fill' }, boardEl);
  const status = h('div', { class: 'ch-status', role: 'status' });
  root.append(bar, capTop, fill, capBot, status);
  const syncSeg = () => { [...segL.children].forEach(b => b.classList.toggle('on', b.dataset.k === level)); [...segS.children].forEach(b => b.classList.toggle('on', b.dataset.k === human)); };
  new ResizeObserver(() => { const r = { width: fill.clientWidth, height: fill.clientHeight }; boardEl.style.setProperty('--s', Math.floor(Math.max(160, Math.min(r.width - 16, r.height - 8, 640)) / 8) * 8 + 'px'); }).observe(fill);
  const sqs = Array.from({ length: 64 }, (_, i) => { const b = h('button', { class: 'ch-sq', type: 'button', tabindex: '-1' }); b._i = i; boardEl.append(b); return b; });

  let S, hist, last = null, sel = -1, targets = [], thinking = false, over = null, cursor = 60, tok = 0;
  const NAMES = 'abcdefgh';
  const sqName = i => NAMES[i & 7] + (8 - (i >> 3));
  function render() {
    const flip = human === 'b', ms = sel >= 0 ? targets : [];
    const chk = !over || over.mate ? (inCheck(S, S.turn) ? kingSq(S, S.turn) : -1) : -1;
    for (let vi = 0; vi < 64; vi++) {
      const i = flip ? 63 - vi : vi, el = sqs[vi], p = S.b[i], [r, c] = RC(i);
      el._sq = i;
      el.className = 'ch-sq' + ((r + c) % 2 ? ' dk' : '') + (last && (last.f === i || last.t === i) ? ' last' : '') + (i === sel ? ' sel' : '') + (i === chk ? ' chk' : '') + (i === cursor && root.classList.contains('kb') ? ' cur' : '');
      const tg = ms.find(m => m.t === i); if (tg) el.classList.add('tg'), tg.c && el.classList.add('cap');
      el.replaceChildren();
      if (p) el.append(h('i', { class: side(p) }, GL[p.toLowerCase()] + '︎'));
      if ((vi & 7) === 7) el.append(h('span', { class: 'co r' }, String(8 - r)));
      if (vi >> 3 === 7) el.append(h('span', { class: 'co f' }, NAMES[c]));
      el.setAttribute('aria-label', sqName(i) + (p ? ' ' + (side(p) === 'w' ? 'white ' : 'black ') + ({ k: 'king', q: 'queen', r: 'rook', b: 'bishop', n: 'knight', p: 'pawn' })[p.toLowerCase()] : ''));
    }
    // captured pieces
    const count = {}; S.b.forEach(p => { if (p) count[p] = (count[p] || 0) + 1; });
    const lost = sd => 'qrbnp'.split('').map(t => { const P = sd === 'w' ? t.toUpperCase() : t, n = { q: 1, r: 2, b: 2, n: 2, p: 8 }[t] - (count[P] || 0); return GL[t].repeat(Math.max(0, n)); }).join('');
    capTop.textContent = lost(human); capBot.textContent = lost(human === 'w' ? 'b' : 'w');
    capTop.style.color = human === 'w' ? '#fff' : '#111'; capBot.style.color = human === 'w' ? '#111' : '#fff';
    capTop.style.textShadow = capBot.style.textShadow = '0 0 1px #888';
    undoBtn.disabled = !hist.length || thinking;
  }
  function setStatus() {
    const ms = legal(S), chk = inCheck(S, S.turn);
    if (!ms.length) over = chk ? { mate: true, win: S.turn !== human } : { draw: 'Stalemate' };
    else if (S.half >= 100) over = { draw: 'Draw by the 50-move rule' };
    else if (S.b.filter(Boolean).length === 2) over = { draw: 'Draw: only the kings are left' };
    else over = null;
    if (over) {
      status.textContent = over.mate ? (over.win ? 'Checkmate. You win!' : 'Checkmate. The computer wins.') : over.draw;
      if (over.mate && over.win) { kit.hi.set(kit.hi.get('wins') + 1, 'wins'); kit.sfx('notify', 'success'); } else kit.sfx('error');
      setTimeout(() => card({ title: over.mate ? (over.win ? 'You win!' : 'Checkmate') : 'Draw', text: status.textContent + ` Wins so far: ${kit.hi.get('wins')}.`, btn: 'New game', onBtn: newGame }), 500);
    } else status.textContent = thinking ? 'Computer is thinking…' : S.turn === human ? (chk ? 'Check! Your move' : 'Your move') : 'Computer to move';
  }
  let ov = null; function card(o) { if (ov) ov.remove(); ov = o ? kit.overlay(fill, o) : null; }
  function play(m, byHuman) {
    if (byHuman) hist.push({ S, last });
    S = make(S, m); last = m; sel = -1; targets = [];
    kit.sfx(m.c ? 'click' : 'tap', 'light');
    setStatus(); render();
    if (!over && S.turn !== human) think();
  }
  function think() {
    thinking = true; setStatus(); render(); const my = ++tok;
    setTimeout(() => { if (my !== tok || !root.isConnected) return; const m = best(S, level); thinking = false; if (m) play(m, false); else { setStatus(); render(); } }, 260);
  }
  function choose(i) {
    if (over || thinking || S.turn !== human) return;
    const tm = targets.filter(m => m.t === i);
    if (sel >= 0 && tm.length) {
      if (tm[0].pr) return promo(tm);
      return play(tm[0], true);
    }
    if (S.b[i] && side(S.b[i]) === human) { sel = i; targets = legal(S).filter(m => m.f === i); kit.sfx('click'); }
    else { sel = -1; targets = []; }
    render();
  }
  function promo(ms) {
    const o = kit.overlay(fill, { title: 'Promote to', extra: h('div', { class: 'ch-promo' }, ...'qrbn'.split('').map(t => h('button', { type: 'button', 'aria-label': t, style: { color: human === 'w' ? '#fff' : '#111', textShadow: '0 0 2px #000' }, onclick: () => { o.remove(); play(ms.find(m => m.pr === t), true); } }, GL[t] + '︎'))) });
  }
  function undo() { if (!hist.length || thinking) return; tok++; const x = hist.pop(); S = x.S; last = x.last; sel = -1; targets = []; card(null); setStatus(); render(); }
  function newGame() { tok++; thinking = false; card(null); S = initial(); hist = []; last = null; sel = -1; targets = []; over = null; syncSeg(); setStatus(); render(); if (human === 'b') think(); }
  /* pointer: tap to select and move, or drag a piece */
  let drag = null;
  boardEl.addEventListener('pointerdown', e => {
    root.classList.remove('kb');
    const el = e.target.closest('.ch-sq'); if (!el) return;
    const i = el._sq;
    if (S.b[i] && side(S.b[i]) === human && !over && !thinking && S.turn === human) {
      if (sel !== i) choose(i);
      drag = { i, x: e.clientX, y: e.clientY, on: false, el: null, id: e.pointerId }; boardEl.setPointerCapture(e.pointerId);
    } else choose(i);
  });
  boardEl.addEventListener('pointermove', e => {
    if (!drag || drag.id !== e.pointerId) return;
    if (!drag.on && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) > 6) {
      drag.on = true; const src = sqs.find(s => s._sq === drag.i), pi = src.querySelector('i');
      drag.el = h('span', { class: 'ch-float ' + side(S.b[drag.i]), style: { fontSize: getComputedStyle(src).fontSize } }, pi.textContent);
      drag.el.className = 'ch-float'; drag.el.style.color = getComputedStyle(pi).color; drag.el.style.textShadow = getComputedStyle(pi).textShadow;
      document.body.append(drag.el); pi.style.opacity = '.25';
    }
    if (drag.on) { drag.el.style.left = e.clientX + 'px'; drag.el.style.top = e.clientY + 'px'; }
  });
  const end = e => {
    if (!drag || drag.id !== e.pointerId) return; const d = drag; drag = null;
    if (!d.on) return;
    d.el.remove();
    const under = document.elementFromPoint(e.clientX, e.clientY), sq = under && under.closest && under.closest('.ch-sq');
    if (sq && sq._sq !== d.i && e.type === 'pointerup') { sel = d.i; targets = legal(S).filter(m => m.f === d.i); choose(sq._sq); }
    render();
  };
  boardEl.addEventListener('pointerup', end); boardEl.addEventListener('pointercancel', end);
  kit.keys(e => {
    const k = e.key.toLowerCase(), flip = human === 'b' ? -1 : 1;
    const mv = { arrowup: -8, arrowdown: 8, arrowleft: -1, arrowright: 1 }[k];
    if (mv) { root.classList.add('kb'); const n = cursor + mv * flip; if (n >= 0 && n < 64 && (Math.abs(mv) === 8 || (n >> 3) === (cursor >> 3))) cursor = n; render(); return true; }
    if (k === 'enter' || k === ' ') { if (ov && ov.querySelector('button')) { ov.querySelector('button').click(); return true; } root.classList.add('kb'); choose(cursor); return true; }
    if (k === 'escape') { sel = -1; targets = []; render(); return true; }
    if (k === 'u') { undo(); return true; }
    if (k === 'n') { newGame(); return true; }
  });
  kit.on('destroy', () => { tok++; });
  newGame();
  root._chess = { legal: () => legal(S).map(m => sqName(m.f) + sqName(m.t)), move: (a, b) => { const f = NAMES.indexOf(a[0]) + (8 - +a[1]) * 8, t = NAMES.indexOf(b[0]) + (8 - +b[1]) * 8; choose(f); choose(t); } };
};
