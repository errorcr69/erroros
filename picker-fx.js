/* Picker effects: a cursor "liquid" light that reveals colour, cards that tilt toward the pointer
   and spring back, and cards that wipe in (clip-path) as they scroll into view.
   Transforms and one CSS variable only; nothing runs while an era is open. */
(function () {
  const picker = document.getElementById('picker');
  if (!picker) return;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const off = () => picker.hidden || reduce || document.documentElement.classList.contains('perf-lite') || document.body.classList.contains('no-motion');
  // 1. Liquid light under the cursor
  let raf = 0, ev = null;
  picker.addEventListener('pointermove', e => {
    if (off() || e.pointerType === 'touch') return;
    ev = e; if (raf) return;
    raf = requestAnimationFrame(() => {
      raf = 0;
      picker.style.setProperty('--px', ev.clientX + 'px'); picker.style.setProperty('--py', ev.clientY + 'px');
      picker.classList.add('fx-lit');
      // 2. Tilt the card under the pointer
      const card = ev.target.closest && ev.target.closest('.era-card');
      if (card !== tilted && tilted) release(tilted);
      if (card) {
        const r = card.getBoundingClientRect();
        const rx = ((ev.clientY - r.top) / r.height - .5) * -10, ry = ((ev.clientX - r.left) / r.width - .5) * 12;
        card.style.transform = 'perspective(800px) rotateX(' + rx.toFixed(2) + 'deg) rotateY(' + ry.toFixed(2) + 'deg) translateZ(14px)';
        card.classList.add('fx-tilt'); tilted = card;
      }
    });
  }, { passive: true });
  let tilted = null;
  const release = card => { card.classList.remove('fx-tilt'); card.style.transform = ''; if (tilted === card) tilted = null; };
  picker.addEventListener('pointerleave', () => { picker.classList.remove('fx-lit'); if (tilted) release(tilted); });
  picker.addEventListener('pointerdown', e => {
    const card = e.target.closest && e.target.closest('.era-card');
    if (!card || off()) return;
    card.animate([{ transform: card.style.transform || 'none' }, { transform: (card.style.transform || '') + ' scale(.94)' }, { transform: card.style.transform || 'none' }], { duration: 380, easing: 'cubic-bezier(.3,1.6,.5,1)' });
  });
  // 3. Wipe cards in as they appear
  const io = 'IntersectionObserver' in window && !reduce ? new IntersectionObserver(list => {
    for (const en of list) if (en.isIntersecting) { en.target.classList.add('fx-in'); io.unobserve(en.target); }
  }, { threshold: .15 }) : null;
  const watch = () => document.querySelectorAll('#picker .era-card:not(.fx-seen)').forEach((c, i) => {
    c.classList.add('fx-seen'); c.style.setProperty('--fx-d', (i % 4) * 70 + 'ms');
    if (io) { io.observe(c); c.addEventListener('animationend', () => c.classList.remove('fx-in'), { once: true }); }
  });
  watch(); new MutationObserver(watch).observe(picker, { childList: true, subtree: true });
})();
