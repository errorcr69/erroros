/* Tic-tac-toe for the ErrorOS Store: you are X, the computer is O. Hard plays perfectly (minimax).
   Click or tap a square, or press 1-9 (laid out like a phone keypad: 1 is top left). N starts a new round. */
(window.ErrorOSStoreApps = window.ErrorOSStoreApps || {}).tictactoe = (root, kit) => {
  'use strict';
  const { h } = kit;
  const LINES = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];
  if (!document.getElementById('tt-css')) document.head.append(h('style', { id: 'tt-css' }, `
.st-app.tt { background: linear-gradient(160deg, #1a5cff, #3fd0ff); color: #fff; }
.tt .st-btn { background: rgba(255,255,255,.18); color: #fff; border-color: rgba(255,255,255,.3); }
.tt .st-seg { background: rgba(0,0,0,.18); } .tt .st-seg button.on { background: #fff; color: #1a5cff; }
.tt-msg { text-align: center; font-size: 24px; font-weight: 800; min-height: 36px; padding: 2px 10px; }
.tt-board { position: relative; display: grid; grid-template-columns: repeat(3, 1fr); width: var(--s); height: var(--s); }
.tt-c { position: relative; border: 0; background: none; padding: 0; cursor: pointer; color: inherit; }
.tt-c:nth-child(-n+6) { border-bottom: 5px solid rgba(255,255,255,.85); } .tt-c:not(:nth-child(3n)) { border-right: 5px solid rgba(255,255,255,.85); }
.tt-c:hover:empty { background: rgba(255,255,255,.07); }
.tt-c svg { position: absolute; inset: 18%; width: 64%; height: 64%; fill: none; stroke-width: 12; stroke-linecap: round; }
.tt-c svg.x { stroke: #ff4f9a; } .tt-c svg.o { stroke: #ffe14d; }
.tt-c svg path, .tt-c svg circle { stroke-dasharray: 100; stroke-dashoffset: 0; }
.tt-c.kb { outline: 3px solid rgba(255,255,255,.7); outline-offset: -8px; border-radius: 12px; }
.tt-c.win svg { filter: drop-shadow(0 0 8px rgba(255,255,255,.8)); }
.tt-score { display: flex; justify-content: center; gap: 22px; padding: 6px 10px 14px; font-weight: 700; }
.tt-score span { display: grid; justify-items: center; } .tt-score small { font-size: 11px; opacity: .8; letter-spacing: .05em; }
`));
  root.classList.add('tt');
  let level = kit.load('level', 'hard'), score = kit.load('score', { x: 0, o: 0, d: 0 }), b, turn, done, first = 'x', cur = 4, tok = 0;
  const seg = h('div', { class: 'st-seg' }, ...[['easy', 'Easy'], ['hard', 'Hard']].map(([k, l]) => h('button', { type: 'button', 'data-k': k, onclick: () => { level = k; kit.save('level', k); sync(); } }, l)));
  const msg = h('div', { class: 'tt-msg', role: 'status' });
  const cells = Array.from({ length: 9 }, (_, i) => h('button', { class: 'tt-c', type: 'button', 'aria-label': `Square ${i + 1}`, onclick: () => { root.classList.remove('kbd'); tap(i); } }));
  const board = h('div', { class: 'tt-board' }, cells);
  const fill = h('div', { class: 'st-fill' }, board);
  const sc = { x: h('b'), d: h('b'), o: h('b') };
  root.append(h('div', { class: 'st-bar-top' }, kit.btn('New round', () => reset()), h('span', { class: 'st-grow' }), seg), msg, fill,
    h('div', { class: 'tt-score' }, h('span', {}, h('small', {}, 'YOU (X)'), sc.x), h('span', {}, h('small', {}, 'DRAWS'), sc.d), h('span', {}, h('small', {}, 'COMPUTER (O)'), sc.o)));
  new ResizeObserver(() => { const r = { width: fill.clientWidth, height: fill.clientHeight }; board.style.setProperty('--s', Math.max(150, Math.min(r.width - 24, r.height - 16, 420)) + 'px'); }).observe(fill);
  const sync = () => { [...seg.children].forEach(x => x.classList.toggle('on', x.dataset.k === level)); sc.x.textContent = score.x; sc.o.textContent = score.o; sc.d.textContent = score.d; cells.forEach((c, i) => c.classList.toggle('kb', root.classList.contains('kbd') && i === cur)); };
  const winner = B => { for (const L of LINES) if (B[L[0]] && B[L[0]] === B[L[1]] && B[L[1]] === B[L[2]]) return { p: B[L[0]], L }; return B.every(Boolean) ? { p: 'd' } : null; };
  function minimax(B, me) {
    const w = winner(B); if (w) return { s: w.p === 'o' ? 10 : w.p === 'x' ? -10 : 0 };
    let best = { s: me === 'o' ? -99 : 99, i: -1 };
    B.forEach((v, i) => { if (v) return; B[i] = me; const r = minimax(B, me === 'o' ? 'x' : 'o'); B[i] = null; const s = r.s * .9; if (me === 'o' ? s > best.s : s < best.s) best = { s, i }; });
    return best;
  }
  function draw(i, p) {
    const anim = !kit.reduced();
    cells[i].innerHTML = p === 'x' ? '<svg class="x" viewBox="0 0 100 100"><path pathLength="100" d="M18 18L82 82"/><path pathLength="100" d="M82 18L18 82"/></svg>' : '<svg class="o" viewBox="0 0 100 100"><circle pathLength="100" cx="50" cy="50" r="34"/></svg>';
    cells[i].setAttribute('aria-label', `Square ${i + 1}: ${p.toUpperCase()}`);
    if (anim) cells[i].firstChild.animate([{ transform: 'scale(.4)', opacity: 0 }, { transform: 'scale(1.08)', opacity: 1, offset: .7 }, { transform: 'scale(1)' }], { duration: 260, easing: 'ease-out' });
  }
  function place(i, p) { b[i] = p; draw(i, p); kit.sfx('tap', 'light'); const w = winner(b); if (w) return finish(w); turn = p === 'x' ? 'o' : 'x'; status(); if (turn === 'o') cpu(); }
  function tap(i) { if (done || turn !== 'x' || b[i]) return; cur = i; place(i, 'x'); }
  function cpu() {
    const my = ++tok;
    setTimeout(() => {
      if (my !== tok || done || !root.isConnected) return;
      const free = b.map((v, i) => v ? -1 : i).filter(i => i >= 0);
      const i = level === 'easy' && Math.random() < .6 ? free[(Math.random() * free.length) | 0] : (free.length === 9 ? [0, 2, 4, 6, 8][(Math.random() * 5) | 0] : minimax(b.slice(), 'o').i);
      place(i, 'o');
    }, 380);
  }
  function finish(w) {
    done = true;
    if (w.L) w.L.forEach(i => cells[i].classList.add('win'));
    score[w.p] = (score[w.p] || 0) + 1; kit.save('score', score);
    msg.textContent = w.p === 'x' ? 'You win!' : w.p === 'o' ? 'The computer wins' : 'Draw!';
    kit.sfx(w.p === 'x' ? 'notify' : w.p === 'o' ? 'error' : 'click', w.p === 'x' ? 'success' : null);
    if (w.p === 'x') kit.hi.set(score.x, 'wins');
    sync(); setTimeout(() => { if (done && root.isConnected) msg.textContent += ' · Tap New round'; }, 900);
  }
  function status() { msg.textContent = turn === 'x' ? 'Your turn' : 'Computer…'; }
  function reset() {
    tok++; b = Array(9).fill(null); done = false; cells.forEach(c => { c.replaceChildren(); c.classList.remove('win'); });
    turn = first; first = first === 'x' ? 'o' : 'x'; status(); sync(); if (turn === 'o') cpu();
  }
  kit.keys(e => {
    const k = e.key.toLowerCase();
    if (/^[1-9]$/.test(k)) { tap(+k - 1); return true; }
    const mv = { arrowup: -3, arrowdown: 3, arrowleft: -1, arrowright: 1 }[k];
    if (mv) { root.classList.add('kbd'); const n = cur + mv; if (n >= 0 && n < 9 && (Math.abs(mv) === 3 || ((n / 3) | 0) === ((cur / 3) | 0))) cur = n; sync(); return true; }
    if (k === 'enter' || k === ' ') { if (done) reset(); else tap(cur); return true; }
    if (k === 'n') { reset(); return true; }
  });
  kit.on('destroy', () => { tok++; });
  reset();
};
