/* Wing Dash for the ErrorOS Store: tap to flap through the gaps.
   Space, ↑, W, a click or a tap flaps. P / Esc pauses. */
(window.ErrorOSStoreApps = window.ErrorOSStoreApps || {}).wingdash = (root, kit) => {
  'use strict';
  const { h } = kit;
  const W = 360, H = 600, GROUND = 70, GAP = 152, SPACING = 205, SPEED = 150, GRAV = 1500, FLAP = -430;
  const fill = h('div', { class: 'st-fill' });
  root.append(fill);
  root.style.background = '#2b86e6';
  const S = kit.stage(fill, W, H, () => draw());
  const g = S.g; kit.shotFrom(S.cv);
  let state = 'ready', bird, pipes, score, best = kit.hi.get(), gx = 0, t = 0, ov = null, flapT = 0, dead = 0;
  const clouds = Array.from({ length: 5 }, (_, i) => ({ x: i * 90 + Math.random() * 40, y: 40 + Math.random() * 180, r: 16 + Math.random() * 14 }));
  function reset() { bird = { x: 110, y: H * .42, vy: 0, a: 0 }; pipes = []; score = 0; dead = 0; for (let i = 0; i < 3; i++) addPipe(W + 120 + i * SPACING); }
  function addPipe(x) { const min = 90, max = H - GROUND - GAP - 70; pipes.push({ x, gy: min + Math.random() * (max - min), passed: false }); }
  function flap() {
    if (state === 'ready') { state = 'play'; card(null); loop.start(); }
    if (state === 'paused') return resume();
    if (state !== 'play') return;
    bird.vy = FLAP; flapT = 0; kit.sfx('tap');
  }
  const loop = kit.loop(dt => {
    const s = dt / 1000; t += dt;
    if (state === 'play' || state === 'ready' || state === 'dying') gx = (gx + (state === 'dying' ? 0 : SPEED * s)) % 24;
    clouds.forEach(c => { if (state !== 'paused') { c.x -= SPEED * .18 * s; if (c.x < -60) { c.x = W + 40; c.y = 40 + Math.random() * 180; } } });
    flapT += dt;
    if (state === 'ready') bird.y = H * .42 + Math.sin(t / 260) * 8;
    if (state === 'play' || state === 'dying') {
      bird.vy += GRAV * s; bird.y += bird.vy * s; bird.a = Math.max(-.45, Math.min(1.3, bird.vy / 520));
      if (state === 'play') {
        pipes.forEach(p => { p.x -= SPEED * s; if (!p.passed && p.x + 30 < bird.x) { p.passed = true; score++; kit.sfx('click'); } });
        if (pipes[0].x < -70) { pipes.shift(); addPipe(pipes[pipes.length - 1].x + SPACING); }
        const r = 14;
        if (bird.y + r > H - GROUND || pipes.some(p => bird.x + r > p.x - 30 && bird.x - r < p.x + 30 && (bird.y - r < p.gy || bird.y + r > p.gy + GAP))) die();
        if (bird.y < -40) bird.y = -40;
      } else if (bird.y > H - GROUND - 14) { bird.y = H - GROUND - 14; finish(); }
    }
    draw();
  });
  function die() { state = 'dying'; dead = 1; bird.vy = Math.min(bird.vy, -120); kit.sfx('error', 'error'); }
  function finish() {
    state = 'over'; const rec = kit.hi.set(score); best = kit.hi.get(); draw(); loop.stop();
    const medal = score >= 40 ? 'Gold wings' : score >= 20 ? 'Silver wings' : score >= 10 ? 'Bronze wings' : null;
    card({ title: 'Game over', text: `Score ${score} · Best ${best}${rec && score ? ' · New best!' : ''}${medal ? ' · ' + medal : ''}`, btn: 'Play again', onBtn: () => { reset(); state = 'ready'; card(null); loop.start(); } });
  }
  function pipe(x, y0, y1, cap) {
    const gr = g.createLinearGradient(x - 30, 0, x + 30, 0); gr.addColorStop(0, '#2e9a3a'); gr.addColorStop(.35, '#6fd36f'); gr.addColorStop(1, '#2a8a34');
    g.fillStyle = gr; g.fillRect(x - 27, y0, 54, y1 - y0);
    g.fillStyle = gr; g.fillRect(x - 32, cap, 64, 22); g.strokeStyle = '#1f6d28'; g.lineWidth = 2; g.strokeRect(x - 32, cap, 64, 22); g.strokeRect(x - 27, y0, 54, y1 - y0);
  }
  function draw() {
    const dusk = score >= 20;
    const sky = g.createLinearGradient(0, 0, 0, H); sky.addColorStop(0, dusk ? '#33337a' : '#4fb8ff'); sky.addColorStop(1, dusk ? '#ff9a6b' : '#cdf1ff');
    g.fillStyle = sky; g.fillRect(0, 0, W, H);
    g.fillStyle = dusk ? 'rgba(255,220,200,.55)' : 'rgba(255,255,255,.85)';
    clouds.forEach(c => { g.beginPath(); g.arc(c.x, c.y, c.r, 0, 7); g.arc(c.x + c.r, c.y + 5, c.r * .8, 0, 7); g.arc(c.x - c.r, c.y + 7, c.r * .7, 0, 7); g.fill(); });
    g.fillStyle = dusk ? '#4b3c7a' : '#8fd3a8'; g.beginPath(); g.moveTo(0, H - GROUND); for (let x = 0; x <= W; x += 40) g.lineTo(x, H - GROUND - 26 - Math.sin(x / 50 + 1) * 14); g.lineTo(W, H - GROUND); g.fill();
    pipes.forEach(p => { pipe(p.x, 0, p.gy, p.gy - 22); pipe(p.x, p.gy + GAP, H - GROUND, p.gy + GAP); });
    g.fillStyle = '#ded895'; g.fillRect(0, H - GROUND, W, GROUND); g.fillStyle = '#7ccd4c'; g.fillRect(0, H - GROUND, W, 14);
    g.fillStyle = '#5fb03a'; for (let x = -gx; x < W; x += 24) { g.beginPath(); g.moveTo(x, H - GROUND + 14); g.lineTo(x + 12, H - GROUND + 14); g.lineTo(x + 6, H - GROUND + 4); g.fill(); }
    // the bird
    g.save(); g.translate(bird.x, bird.y); g.rotate(bird.a);
    g.fillStyle = '#ffd12e'; g.beginPath(); g.ellipse(0, 0, 17, 15, 0, 0, 7); g.fill(); g.strokeStyle = '#c99a00'; g.lineWidth = 1.5; g.stroke();
    const wing = state === 'play' && flapT < 160 ? -8 : Math.sin(t / 70) * 3;
    g.fillStyle = '#fff4c2'; g.beginPath(); g.ellipse(-7, 3 + wing * .4, 9, 6, -.3 + wing * .04, 0, 7); g.fill(); g.stroke();
    g.fillStyle = '#fff'; g.beginPath(); g.arc(7, -6, 6, 0, 7); g.fill(); g.fillStyle = '#1d2430'; g.beginPath(); g.arc(dead ? 8 : 9, -6, dead ? 1.5 : 3, 0, 7); g.fill();
    g.fillStyle = '#ff7a1a'; g.beginPath(); g.moveTo(12, 1); g.lineTo(24, 4); g.lineTo(12, 9); g.closePath(); g.fill();
    g.restore();
    // score
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '800 48px system-ui, sans-serif'; g.lineWidth = 6; g.strokeStyle = 'rgba(0,0,0,.35)';
    if (state !== 'ready') { g.strokeText(String(score), W / 2, 70); g.fillStyle = '#fff'; g.fillText(String(score), W / 2, 70); }
    else { g.font = '800 34px system-ui, sans-serif'; g.strokeText('Wing Dash', W / 2, 150); g.fillStyle = '#fff'; g.fillText('Wing Dash', W / 2, 150);
      g.font = '600 16px system-ui, sans-serif'; g.lineWidth = 4; const tip = kit.phone ? 'Tap to flap' : 'Click, tap or press Space'; g.strokeText(tip, W / 2, 196); g.fillText(tip, W / 2, 196);
      if (best) { g.strokeText('Best ' + best, W / 2, 222); g.fillText('Best ' + best, W / 2, 222); } }
  }
  function card(o) { if (ov) ov.remove(); ov = o ? kit.overlay(fill, o) : null; }
  function pause() { if (state !== 'play') return; state = 'paused'; card({ title: 'Paused', text: `Score ${score}`, btn: 'Resume', onBtn: resume }); }
  function resume() { if (state !== 'paused') return; card(null); state = 'play'; bird.vy = Math.min(bird.vy, 0); loop.start(); }
  kit.on('pause', pause);
  fill.addEventListener('pointerdown', e => { if (e.target.closest('.st-ov')) return; e.preventDefault(); flap(); });
  kit.keys(e => {
    const k = e.key.toLowerCase();
    if (k === ' ' || k === 'arrowup' || k === 'w' || k === 'enter') { if (state === 'over') { const b = ov && ov.querySelector('button'); if (b) b.click(); } else flap(); return true; }
    if (k === 'p' || k === 'escape') { if (state === 'play') pause(); else resume(); return true; }
  });
  reset(); draw(); loop.start();
};
