/* 3D era ring on the start page: every era's wallpaper on a spinning cylinder.
   Pure CSS 3D (no library). Spins slowly, drag or swipe to spin with momentum, click a panel to warp in.
   Only animates while the start page is on screen; static in Smooth mode and for reduced motion. */
(function () {
  const API = window.ErrorOS, picker = document.getElementById('picker');
  if (!API || !picker) return;
  const WALL = { '1995': '1995-sky', '2001': '2001-hills', '2027': '2027-wall-light', i2007: 'i2007-earth' };
  const stage = document.createElement('div'); stage.className = 'eos-ring'; stage.setAttribute('aria-label', 'All eras, spin and pick one');
  const spin = document.createElement('div'); spin.className = 'eos-ring-spin'; stage.append(spin);
  let n = 1, step = 360;
  /* Built from API.ERAS (custom OSes from the studio included); the studio calls rebuild() after a save or delete. */
  function build() {
    const eras = API.ERAS.filter(e => !e.temp);
    n = eras.length; step = 360 / n;
    spin.replaceChildren(...eras.map((e, i) => {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'eos-ring-p' + (e.kind === 'phone' ? ' phone' : '');
      b.style.setProperty('--a', (i * step) + 'deg');
      const label = document.createElement('span'), yr = document.createElement('b');
      yr.textContent = e.year; label.append(yr, e.name); b.append(label);
      if (e.custom && window.ErrorOSStudio) window.ErrorOSStudio.paint(b, e);
      else if (e.id !== 'm1988') b.style.backgroundImage = 'url(walls/thumbs/' + (WALL[e.id] || (e.id + '-wall')) + '.webp)'; else b.classList.add('mono');
      b.setAttribute('aria-label', e.name + ' ' + e.year);
      b.addEventListener('click', ev => {
        if (moved > 6) { ev.preventDefault(); return; }
        const go = () => API.start(e.id);
        const motion = !matchMedia('(prefers-reduced-motion: reduce)').matches && !document.body.classList.contains('no-motion');
        (window.ErrorOSWarp && motion ? window.ErrorOSWarp(e) : Promise.resolve()).then(go);
      });
      return b;
    }));
    size();
  }
  const sub = picker.querySelector('.picker-sub');
  (sub || picker.querySelector('.picker-inner')).after(stage);
  function size() {
    const pw = Math.max(120, Math.min(220, innerWidth * .3));
    stage.style.setProperty('--pw', pw + 'px');
    stage.style.setProperty('--r', Math.round((pw / 2 + 6) / Math.tan(Math.PI / Math.max(3, n))) + 'px');
  }
  build(); addEventListener('resize', size);
  window.ErrorOSRing = { rebuild: () => { build(); kick(); } };
  let rot = 0, vel = 0, drag = null, moved = 0, raf = 0, last = 0, visible = true;
  const still = () => document.documentElement.classList.contains('perf-lite') || matchMedia('(prefers-reduced-motion: reduce)').matches || document.body.classList.contains('no-motion');
  const tick = now => {
    raf = 0;
    if (picker.hidden || !visible || document.hidden) return;
    const dt = Math.min(50, now - (last || now)); last = now;
    if (!drag) { vel *= .95; if (Math.abs(vel) < .012 && !still()) vel = vel >= 0 ? .012 : -.012; rot += vel * dt; }
    spin.style.transform = 'translateZ(calc(var(--r) * -1)) rotateY(' + rot.toFixed(2) + 'deg)';
    if (!still() || drag || Math.abs(vel) > .02) raf = requestAnimationFrame(tick); else last = 0;
  };
  const kick = () => { if (!raf) raf = requestAnimationFrame(tick); };
  stage.addEventListener('pointerdown', e => { drag = { x: e.clientX, r: rot, t: e.timeStamp, lx: e.clientX }; moved = 0; vel = 0; kick(); });
  addEventListener('pointermove', e => {
    if (!drag) return;
    const dx = e.clientX - drag.x; moved = Math.max(moved, Math.abs(dx));
    rot = drag.r + dx * .25;
    const dt = Math.max(1, e.timeStamp - drag.t); vel = (e.clientX - drag.lx) * .25 / dt; drag.t = e.timeStamp; drag.lx = e.clientX;
  }, { passive: true });
  addEventListener('pointerup', () => { if (drag) { drag = null; kick(); } });
  stage.addEventListener('wheel', e => { if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) { vel += e.deltaX * -.002; kick(); } }, { passive: true });
  if ('IntersectionObserver' in window) new IntersectionObserver(l => { visible = l[0].isIntersecting; if (visible) kick(); }).observe(stage);
  new MutationObserver(() => { if (!picker.hidden) kick(); }).observe(picker, { attributes: true, attributeFilter: ['hidden'] });
  document.addEventListener('visibilitychange', kick);
  kick();
})();
