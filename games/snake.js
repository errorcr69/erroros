/* Snake for the ErrorOS Store. Canvas + requestAnimationFrame; the snake glides between cells.
   Arrow keys / WASD, swipe on touch screens, Space or P to pause. */
(window.ErrorOSStoreApps = window.ErrorOSStoreApps || {}).snake = (root, kit) => {
  'use strict';
  const { h } = kit;
  const N = 18, C = 22, W = N * C, H = N * C;
  const score = h('b', {}, '0'), best = h('b', {}, String(kit.hi.get()));
  const pauseBtn = kit.btn('Pause', () => (state === 'play' ? pause() : state === 'paused' ? resume() : null));
  const bar = h('div', { class: 'st-bar-top sn-bar' }, h('span', { class: 'st-pill' }, h('small', {}, 'SCORE'), score), h('span', { class: 'st-pill' }, h('small', {}, 'BEST'), best), h('span', { class: 'st-grow' }), pauseBtn);
  const fill = h('div', { class: 'st-fill sn-fill' });
  const hint = h('div', { class: 'st-hint' }, kit.phone ? 'Swipe to turn' : 'Arrow keys or W A S D · Space to pause');
  root.append(bar, fill, hint);
  root.style.background = '#0b1d13'; root.style.color = '#e6ffef';
  const S = kit.stage(fill, W, H, () => draw(0));
  kit.shotFrom(S.cv);
  const g = S.g;

  let state = 'ready', body, dir, queue, food, prevTail, grow, stepMs, acc, pts, ov = null, t0 = 0, parts = [];
  const DIRS = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
  function reset() {
    body = [[4, 9], [5, 9], [6, 9]]; dir = 'right'; queue = []; prevTail = [3, 9]; grow = 0; stepMs = 135; acc = 0; pts = 0; parts = [];
    score.textContent = '0'; placeFood();
  }
  function placeFood() {
    const free = []; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (!body.some(b => b[0] === x && b[1] === y)) free.push([x, y]);
    food = free[(Math.random() * free.length) | 0]; t0 = performance.now();
  }
  function turn(d) {
    if (state === 'ready' || state === 'over') { if (state === 'over' && !ov) return; start(); }
    if (state === 'paused') resume();
    const last = queue.length ? queue[queue.length - 1] : dir;
    const [ax, ay] = DIRS[last], [bx, by] = DIRS[d];
    if (d === last || (ax === -bx && ay === -by)) return;
    if (queue.length < 3) queue.push(d);
  }
  function step() {
    if (queue.length) dir = queue.shift();
    const [dx, dy] = DIRS[dir], hd = body[body.length - 1], nx = hd[0] + dx, ny = hd[1] + dy;
    const willGrow = grow > 0;
    const hitSelf = body.some((b, i) => (i > 0 || willGrow) && b[0] === nx && b[1] === ny);
    if (nx < 0 || ny < 0 || nx >= N || ny >= N || hitSelf) return over();
    body.push([nx, ny]);
    if (grow > 0) { grow--; prevTail = body[0]; } else prevTail = body.shift();
    if (nx === food[0] && ny === food[1]) {
      pts++; grow += 2; score.textContent = pts; stepMs = Math.max(68, 135 - pts * 2.4);
      for (let i = 0; i < 10; i++) { const a = Math.random() * 6.3, v = 40 + Math.random() * 90; parts.push({ x: (nx + .5) * C, y: (ny + .5) * C, vx: Math.cos(a) * v, vy: Math.sin(a) * v, l: 1 }); }
      kit.sfx('tap', 'light');
      if (body.length >= N * N) return over(true);
      placeFood();
    }
  }
  const lerp = (a, b, t) => a + (b - a) * t;
  function draw(t) {
    g.fillStyle = '#0e2418'; g.fillRect(0, 0, W, H);
    g.fillStyle = '#123020';
    for (let y = 0; y < N; y++) for (let x = (y % 2); x < N; x += 2) g.fillRect(x * C, y * C, C, C);
    if (!body) return;
    // food: a gentle pulse
    const pul = kit.reduced() ? 1 : 1 + Math.sin((performance.now() - t0) / 180) * .07;
    g.fillStyle = '#ff4d4d'; g.beginPath(); g.arc((food[0] + .5) * C, (food[1] + .55) * C, C * .36 * pul, 0, 7); g.fill();
    g.strokeStyle = '#3fae5a'; g.lineWidth = 2.4; g.lineCap = 'round'; g.beginPath(); g.moveTo((food[0] + .5) * C, (food[1] + .2) * C); g.quadraticCurveTo((food[0] + .7) * C, food[1] * C, (food[0] + .85) * C, (food[1] + .1) * C); g.stroke();
    // body as one smooth stroke: the tail slides out of its old cell while the head slides into the new one
    const n = body.length, hd = body[n - 1], nk = body[n - 2] || hd;
    const tx = lerp(prevTail[0], body[0][0], t), ty = lerp(prevTail[1], body[0][1], t);
    const hx = lerp(nk[0], hd[0], t), hy = lerp(nk[1], hd[1], t);
    const P = [[tx, ty], ...body.slice(0, n - 1), [hx, hy]];
    g.lineCap = g.lineJoin = 'round';
    g.strokeStyle = '#1f9d55'; g.lineWidth = C * .8; poly(P);
    g.strokeStyle = '#3ee07a'; g.lineWidth = C * .62; poly(P);
    // head and eyes
    const [dx, dy] = DIRS[dir], ex = (hx + .5) * C, ey = (hy + .5) * C;
    g.fillStyle = '#3ee07a'; g.beginPath(); g.arc(ex, ey, C * .42, 0, 7); g.fill();
    g.fillStyle = '#fff'; [-1, 1].forEach(s => { g.beginPath(); g.arc(ex + dx * C * .14 - dy * s * C * .18, ey + dy * C * .14 + dx * s * C * .18, C * .12, 0, 7); g.fill(); });
    g.fillStyle = '#0b3d22'; [-1, 1].forEach(s => { g.beginPath(); g.arc(ex + dx * C * .2 - dy * s * C * .18, ey + dy * C * .2 + dx * s * C * .18, C * .06, 0, 7); g.fill(); });
    parts.forEach(p => { g.globalAlpha = Math.max(0, p.l); g.fillStyle = '#ffb3b3'; g.fillRect(p.x - 2, p.y - 2, 4, 4); }); g.globalAlpha = 1;
  }
  function poly(P) { g.beginPath(); P.forEach(([x, y], i) => i ? g.lineTo((x + .5) * C, (y + .5) * C) : g.moveTo((x + .5) * C, (y + .5) * C)); g.stroke(); }
  const loop = kit.loop(dt => {
    if (state === 'play') { acc += dt; while (acc >= stepMs && state === 'play') { acc -= stepMs; step(); } }
    parts.forEach(p => { p.x += p.vx * dt / 1000; p.y += p.vy * dt / 1000; p.l -= dt / 500; }); parts = parts.filter(p => p.l > 0);
    draw(state === 'play' ? Math.min(1, acc / stepMs) : 1);
  });
  function card(o) { if (ov) ov.remove(); ov = o ? kit.overlay(fill, o) : null; }
  function start() { reset(); state = 'play'; card(null); pauseBtn.textContent = 'Pause'; loop.start(); }
  function pause() { if (state !== 'play') return; state = 'paused'; pauseBtn.textContent = 'Resume'; card({ title: 'Paused', text: `Score ${pts}`, btn: 'Resume', onBtn: resume }); }
  function resume() { if (state !== 'paused') return; state = 'play'; pauseBtn.textContent = 'Pause'; card(null); acc = 0; loop.start(); }
  function over(win) {
    state = 'over'; kit.sfx(win ? 'notify' : 'error', win ? 'success' : 'error');
    const rec = kit.hi.set(pts); best.textContent = kit.hi.get();
    draw(1); setTimeout(() => loop.stop(), 400);
    card({ title: win ? 'You filled the board!' : 'Game over', text: `Score ${pts}${rec && pts ? ' · New best!' : ` · Best ${kit.hi.get()}`}`, btn: 'Play again', onBtn: start });
  }
  kit.on('pause', pause);
  kit.keys(e => {
    const k = e.key.toLowerCase();
    const m = { arrowup: 'up', w: 'up', arrowdown: 'down', s: 'down', arrowleft: 'left', a: 'left', arrowright: 'right', d: 'right' }[k];
    if (m) { turn(m); return true; }
    if (k === ' ' || k === 'p' || k === 'escape') { if (state === 'play') pause(); else if (state === 'paused') resume(); else if (k === ' ') start(); return true; }
    if (k === 'enter' && state !== 'play') { start(); return true; }
  });
  kit.swipe(fill, { dir: d => turn(d), tap: () => { if (state === 'paused') resume(); }, min: 18 });
  reset(); draw(0);
  card({ title: 'Snake', text: kit.phone ? 'Swipe to steer. Eat the apples, avoid the walls and your tail.' : 'Steer with the arrow keys. Eat the apples, avoid the walls and your tail.', btn: 'Play', onBtn: start });
};
