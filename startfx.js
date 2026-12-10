/* Start page effects, kept light:
   1. Liquid cursor reveal: over the ErrorOS title, a gooey blob (three springy circles that trail the pointer)
      reveals a second, iridescent version of the word. Mouse and pen only; one masked element repaints.
   2. Particle disintegration: deleting a custom OS turns its card into dust that blows away to the upper right.
      A ghost of the card wipes out left to right while a small canvas throws ~200 particles from the edge.
   Both are off under reduced motion, body.no-motion and html.perf-lite. Exposes window.ErrorOSDust(el|rect). */
(() => {
  'use strict';
  const D = document;
  const calm = () => D.body.classList.contains('no-motion') || D.documentElement.classList.contains('perf-lite') || matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- 1. liquid cursor reveal on the title ---------- */
  const B = [{ k: .32, x: 0, y: 0, vx: 0, vy: 0 }, { k: .16, x: 0, y: 0, vx: 0, vy: 0 }, { k: .09, x: 0, y: 0, vx: 0, vy: 0 }];
  let rev = null, tx = 0, ty = 0, on = false, r = 0, rT = 0, raf = 0;
  /* the overlay: the same letters, laid out the same way (app.js splits the title into letters) */
  function reveal() {
    const t = D.getElementById('picker-title');
    if (!t || t.querySelector(':scope > .tr-rev')) return;
    rev = D.createElement('i'); rev.className = 'tr-rev'; rev.setAttribute('aria-hidden', 'true');
    [...(t.dataset.text || t.textContent)].forEach(ch => { const c = D.createElement('i'); c.textContent = ch; rev.append(c); });
    t.append(rev); on = false; r = rT = 0;
  }
  /* three blobs on springs of different stiffness: the lead follows the pointer, two trail it like liquid */
  const step = () => {
    raf = 0; if (!rev) return;
    let moving = Math.abs(r - rT) > .3;
    r += (rT - r) * .16;
    B.forEach(b => {
      b.vx = (b.vx + (tx - b.x) * b.k) * .62; b.vy = (b.vy + (ty - b.y) * b.k) * .62;
      b.x += b.vx; b.y += b.vy;
      if (Math.abs(b.vx) + Math.abs(b.vy) > .05 || Math.abs(tx - b.x) + Math.abs(ty - b.y) > .3) moving = true;
    });
    const st = rev.style;
    st.setProperty('--r', Math.max(0, r).toFixed(1) + 'px');
    B.forEach((b, i) => { st.setProperty('--x' + i, b.x.toFixed(1) + 'px'); st.setProperty('--y' + i, b.y.toFixed(1) + 'px'); });
    if (moving) raf = requestAnimationFrame(step);
    else if (!on) rev.classList.remove('on');
  };
  const kick = () => { if (!raf) raf = requestAnimationFrame(step); };
  function bindReveal() {
    const t = D.getElementById('picker-title'), picker = D.getElementById('picker');
    if (!t || !picker) return;
    reveal();
    t.addEventListener('pointermove', e => {
      if (e.pointerType === 'touch' || calm() || picker.hidden || !rev) return;
      const b = t.getBoundingClientRect();
      tx = e.clientX - b.left; ty = e.clientY - b.top;
      if (!on) { on = true; rev.classList.add('on'); if (r < 1) B.forEach(p => { p.x = tx; p.y = ty; p.vx = p.vy = 0; }); }
      rT = Math.max(40, Math.min(84, b.height * .6));
      kick();
    }, { passive: true });
    t.addEventListener('pointerleave', () => { on = false; rT = 0; kick(); });
    /* app.js rebuilds the letters when the picker opens: put the overlay back */
    new MutationObserver(() => { if (!t.querySelector(':scope > .tr-rev')) reveal(); }).observe(t, { childList: true });
  }

  /* ---------- 2. particle disintegration ---------- */
  function dust(target) {
    if (calm()) return Promise.resolve();
    const r = target.getBoundingClientRect ? target.getBoundingClientRect() : target;
    if (!r.width || !r.height) return Promise.resolve();
    /* colours to throw: the card's own visible colours, plus light and shadow */
    const pal = ['#ffffff', '#c9d4ff', '#1a2140'];
    if (target.querySelectorAll) {
      [target, ...target.querySelectorAll('*')].slice(0, 60).forEach(n => {
        const cs = getComputedStyle(n);
        [cs.backgroundColor, cs.color].forEach(c => { if (c && !/rgba\(.*,\s*0\)$/.test(c) && c !== 'transparent' && pal.length < 14 && !pal.includes(c)) pal.push(c); });
        const m = cs.backgroundImage.match(/rgba?\([^)]+\)|#[0-9a-f]{3,8}/gi); if (m) m.slice(0, 4).forEach(c => { if (pal.length < 14) pal.push(c); });
      });
    }
    /* the ghost: a copy of the card on top that wipes out from left to right */
    let ghost = null;
    if (target.cloneNode) {
      ghost = target.cloneNode(true);
      ghost.removeAttribute('id'); ghost.querySelectorAll('[id]').forEach(n => n.removeAttribute('id'));
      ghost.classList.add('fx-ghost'); ghost.setAttribute('aria-hidden', 'true'); ghost.inert = true;
      Object.assign(ghost.style, { position: 'fixed', left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px', margin: '0', visibility: 'visible', zIndex: 9998, pointerEvents: 'none', transform: 'none', animation: 'none' });
      D.body.append(ghost);
    }
    const pad = 160, dpr = Math.min(2, devicePixelRatio || 1);
    const cv = D.createElement('canvas'); cv.className = 'fx-dust'; cv.setAttribute('aria-hidden', 'true');
    const W = r.width + pad * 2, H = r.height + pad * 2;
    cv.width = W * dpr; cv.height = H * dpr;
    Object.assign(cv.style, { position: 'fixed', left: r.left - pad + 'px', top: r.top - pad + 'px', width: W + 'px', height: H + 'px', zIndex: 9999, pointerEvents: 'none' });
    D.body.append(cv);
    const g = cv.getContext('2d'); g.scale(dpr, dpr);
    const N = Math.round(Math.min(320, Math.max(180, r.width * r.height / 200))), P = [];
    for (let i = 0; i < N; i++) {
      const fx = Math.random(); // where along the card it breaks off: it leaves when the wipe passes it
      P.push({ x: pad + fx * r.width, y: pad + Math.random() * r.height, at: fx * 520 + Math.random() * 80, vx: 1.2 + Math.random() * 2.8, vy: -.6 - Math.random() * 2.2,
        s: 1.5 + Math.random() * 3, c: pal[(Math.random() * pal.length) | 0], life: 520 + Math.random() * 520 });
    }
    const T = 600 + 1040, t0 = performance.now();
    return new Promise(done => {
      const frame = now => {
        const t = now - t0;
        g.clearRect(0, 0, W, H);
        for (const p of P) {
          const a = t - p.at; if (a < 0 || a > p.life) continue;
          const k = a / 16.7, f = 1 - a / p.life;
          const x = p.x + p.vx * k + Math.sin((a + p.at) / 90) * 2, y = p.y + p.vy * k - .012 * k * k;
          g.globalAlpha = f; g.fillStyle = p.c; g.fillRect(x, y, p.s * (.5 + f * .5), p.s * (.5 + f * .5));
        }
        if (ghost) { const s = Math.min(1.1, t / 560) * 100; ghost.style.setProperty('--s', s.toFixed(1) + '%'); ghost.style.opacity = t > 520 ? Math.max(0, 1 - (t - 520) / 120) : 1; }
        if (t < T) requestAnimationFrame(frame); else { cv.remove(); if (ghost) ghost.remove(); done(); }
      };
      requestAnimationFrame(frame);
    });
  }
  window.ErrorOSDust = dust;

  /* deleting a custom OS: remember the card when Delete is pressed; when the grid loses it, it turns to dust */
  let pending = null;
  D.addEventListener('click', e => {
    const b = e.target.closest && e.target.closest('#custom-grid .cos-act.danger'); if (!b) return;
    const card = b.closest('.era-card'); if (!card) return;
    pending = { id: card.dataset.id, ghost: card.cloneNode(true), rect: card.getBoundingClientRect(), until: Date.now() + 60000 };
  }, true);
  const grid = () => D.getElementById('custom-grid');
  const watchGrid = () => {
    const g = grid(); if (!g) return;
    new MutationObserver(() => {
      if (!pending || Date.now() > pending.until) { pending = null; return; }
      if (g.querySelector(`.era-card[data-id="${CSS.escape(pending.id)}"]`)) return;
      const p = pending; pending = null;
      /* the card is already gone from the grid: blow away a stand-in placed where it was */
      const r = p.rect, ghost = p.ghost;
      Object.assign(ghost.style, { position: 'fixed', left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px', margin: '0', visibility: 'hidden' });
      ghost.classList.remove('fx-in'); D.body.append(ghost);
      dust(ghost).finally(() => ghost.remove());
    }).observe(g, { childList: true });
  };
  const css = D.createElement('style');
  css.textContent = `
#picker-title { position: relative; }
#picker-title > .tr-rev { position: absolute; inset: 0; display: flex; flex-wrap: wrap; justify-content: center; pointer-events: none; font-style: normal; visibility: hidden;
  color: transparent; background: linear-gradient(100deg, #ff6b8b, #ffc86b 24%, #5cf2c4 48%, #5b9bff 70%, #c58bff 92%); -webkit-background-clip: text; background-clip: text;
  --m: radial-gradient(circle var(--r, 0px) at var(--x0, 0) var(--y0, 0), #000 62%, transparent 100%), radial-gradient(circle calc(var(--r, 0px) * .74) at var(--x1, 0) var(--y1, 0), #000 58%, transparent 100%), radial-gradient(circle calc(var(--r, 0px) * .52) at var(--x2, 0) var(--y2, 0), #000 55%, transparent 100%);
  -webkit-mask-image: var(--m); mask-image: var(--m); }
#picker-title > .tr-rev.on { visibility: visible; }
#picker-title > .tr-rev > i { display: inline-block; font-style: normal; }
.fx-ghost { --g: linear-gradient(90deg, transparent calc(var(--s, 0%) - 8%), #000 calc(var(--s, 0%) + 8%)); -webkit-mask-image: var(--g); mask-image: var(--g); }
html.perf-lite #picker-title > .tr-rev, body.no-motion #picker-title > .tr-rev { display: none; }`;
  D.head.append(css);
  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', () => { bindReveal(); watchGrid(); }, { once: true }); else { bindReveal(); watchGrid(); }
})();
