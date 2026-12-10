/* Start page showpiece (styles in intro.css):
   1. Opening sequence, once per session: the mark draws itself, the wordmark rises on a spring, a light sweeps,
      then the word glides into the page title while the page rises in. Any click, key, wheel or touch skips it.
   2. Scroll story: a sticky stage with one device that morphs CRT -> flat monitor -> laptop -> phone while its
      screen crossfades through era wallpapers. One rAF-throttled scroll handler writes --p (0..1) on the stage;
      everything else is CSS calc from --p.
   3. Magnetic CTA buttons (mouse and pen only).
   4. Small open animations: panels that pop up from the start page, and the picker coming back from an era.
   All off (static final state) under html.perf-lite, body.no-motion and prefers-reduced-motion. */
(() => {
  'use strict';
  const D = document, root = D.documentElement;
  const picker = D.getElementById('picker');
  const RM = matchMedia('(prefers-reduced-motion: reduce)');
  const calm = () => root.classList.contains('perf-lite') || D.body.classList.contains('no-motion') || RM.matches;
  const el = (tag, cls, txt) => { const e = D.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };
  if (!picker) { root.classList.remove('eos-intro'); return; }
  const inner = picker.querySelector('.picker-inner');

  /* ---------- 2. scroll story (built first so the intro can reveal it) ---------- */
  const WALLS = ['1995-sky', '2001-hills', '2007-wall', 'm2020-wall', '2021-wall', 'i2025-wall', 'l2026k-wall', 's2026-wall', 'n2026-wall', '2027-wall'];
  const LINES = [['Every', 'OS.'], ['Every', 'era.'], ['One', 'browser', 'tab.']];
  const RANGES = [[-.12, .30], [.34, .64], [.68, 9]]; // line one is already up when the stage scrolls in
  const story = el('section', 'eos-story'); story.setAttribute('aria-label', 'Every OS, every era, one browser tab');
  const stage = el('div', 'eos-stage'); story.append(stage);
  const copy = el('div', 'eos-copy');
  LINES.forEach((words, li) => {
    const h = el(li ? 'p' : 'h2', 'eos-line l' + (li + 1));
    h.setAttribute('aria-label', words.join(' '));
    words.forEach((w, j) => {
      const s = el('span', '', w); s.setAttribute('aria-hidden', 'true');
      s.style.setProperty('--a', (RANGES[li][0] + j * .028).toFixed(3));
      s.style.setProperty('--z', RANGES[li][1]);
      h.append(s);
    });
    copy.append(h);
  });
  const dev = el('div', 'eos-dev'); dev.setAttribute('aria-hidden', 'true');
  const scr = el('div', 'eos-scr'), scrIn = el('div', 'eos-scr-in');
  WALLS.forEach((w, i) => {
    const im = el('img'); im.alt = ''; im.decoding = 'async'; im.loading = i < 2 ? 'eager' : 'lazy';
    im.src = 'eras/' + w + '.webp';
    const at = k => (k / WALLS.length * .96 + .02).toFixed(3);
    im.style.setProperty('--s', i ? at(i) : -1); im.style.setProperty('--n', i < WALLS.length - 1 ? at(i + 1) : 9);
    scrIn.append(im);
  });
  scr.append(scrIn, el('i', 'eos-scan'), el('i', 'eos-glare'));
  // decode every wallpaper ahead of time so no frame pays for a decode mid-scroll
  const warm = () => scrIn.querySelectorAll('img').forEach(im => { im.loading = 'eager'; if (im.decode) im.decode().catch(() => {}); });
  (window.requestIdleCallback || setTimeout)(warm, { timeout: 2500 });
  dev.append(scr, el('i', 'eos-fr crt'), el('i', 'eos-fr flat'), el('i', 'eos-fr lap'), el('i', 'eos-fr ph'));
  const year = el('div', 'eos-year'); year.setAttribute('aria-hidden', 'true');
  const win = el('div', 'eos-yr-win'), reel = el('div', 'eos-yr-reel');
  { const ys = []; for (let y = 1988; y <= 2027; y++) ys.push(y); reel.textContent = ys.join('\n'); } // one text node, not 40 elements
  win.append(reel); year.append(el('span', '', 'Year'), win);
  stage.append(copy, dev, year);
  const cta = el('div', 'eos-story-cta'), go = el('button', 'eos-go eos-mag', 'Start exploring');
  go.type = 'button'; cta.append(go);
  const firstH = inner && inner.querySelector('.picker-h');
  if (firstH) { firstH.before(story); story.after(cta); }
  go.addEventListener('click', () => {
    const g = D.getElementById('era-grid'), t = (firstH || g);
    if (t) t.scrollIntoView({ behavior: calm() ? 'auto' : 'smooth', block: 'start' });
  });

  let top0 = 0, span = 1, vh = 1, raf = 0, lastP = -1, idle = 0;
  const measure = () => {
    vh = picker.clientHeight || innerHeight;
    top0 = story.getBoundingClientRect().top - picker.getBoundingClientRect().top + picker.scrollTop - vh * .55;
    span = Math.max(1, story.offsetHeight - vh + vh * .55);
  };
  const frame = () => {
    raf = 0;
    if (calm() || picker.hidden) return;
    const p = Math.min(1, Math.max(0, (picker.scrollTop - top0) / span));
    const q = Math.round(p * 2000) / 2000;
    if (q === lastP) return;
    lastP = q;
    stage.style.setProperty('--p', q);
    if (!stage.classList.contains('moving')) stage.classList.add('moving');
    clearTimeout(idle); idle = setTimeout(() => stage.classList.remove('moving'), 600);
  };
  const onScroll = () => { if (!raf) raf = requestAnimationFrame(frame); };
  picker.addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', () => { measure(); onScroll(); });
  if (inner && 'ResizeObserver' in window) new ResizeObserver(() => { measure(); onScroll(); }).observe(inner);
  measure(); onScroll();

  /* ---------- 3. magnetic buttons ---------- */
  const magnet = b => {
    if (b._eosMag) return; b._eosMag = 1; b.classList.add('eos-mag');
    b.addEventListener('pointermove', e => {
      if (e.pointerType === 'touch' || calm()) return;
      const r = b.getBoundingClientRect();
      const dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
      b.classList.add('eos-mag-on');
      b.style.translate = (dx * .28).toFixed(1) + 'px ' + (dy * .38).toFixed(1) + 'px';
    });
    b.addEventListener('pointerleave', () => { b.classList.remove('eos-mag-on'); b.style.translate = ''; });
  };
  magnet(go);
  picker.querySelectorAll('.picker-links a').forEach(magnet);

  /* ---------- 1. opening sequence ---------- */
  let seen = false;
  try { seen = sessionStorage.getItem('eosIntro') === '1'; sessionStorage.setItem('eosIntro', '1'); } catch (e) { seen = true; }
  const title = D.getElementById('picker-title');
  const kids = () => (inner ? [...inner.children] : []);
  if (seen || calm() || picker.hidden || !title || !Element.prototype.animate) { root.classList.remove('eos-intro'); }
  else runIntro();

  function runIntro() {
    root.classList.add('eos-intro');
    const cs = getComputedStyle(title);
    const text = title.dataset.text || 'ErrorOS';
    const fs = parseFloat(cs.fontSize) || 64, BIG = 1.5;
    const ov = el('div', 'eos-intro-ov'); ov.setAttribute('aria-hidden', 'true');
    const bg = el('div', 'eos-intro-bg'), lock = el('div', 'eos-intro-lock'), mark = el('div', 'eos-intro-mark');
    const bars = ['t', 'r', 'b', 'l', 's'].map(c => el('i', c)), dot = el('i', 'd');
    mark.append(...bars, dot);
    const word = el('div', 'eos-intro-word');
    Object.assign(word.style, { fontFamily: cs.fontFamily, fontWeight: cs.fontWeight, letterSpacing: cs.letterSpacing, fontSize: fs * BIG + 'px' });
    const letters = [...text].map(ch => el('span', '', ch));
    const sweep = el('i', 'eos-intro-sweep');
    word.append(...letters, sweep);
    lock.append(mark, word);
    const skipHint = el('div', 'eos-intro-skip', 'Click or press any key to skip');
    ov.append(bg, lock, skipHint);
    D.body.append(ov);

    title.style.opacity = '0';
    const anims = [];
    const A = (node, kf, o) => { const a = node.animate(kf, Object.assign({ fill: 'both' }, o)); anims.push(a); return a; };
    const SPRING = 'cubic-bezier(.2, 1.45, .35, 1)', EASE = 'cubic-bezier(.22, 1, .36, 1)';
    // strokes draw (scale from their origin), then the screen dot pops
    const drawX = [{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }], drawY = [{ transform: 'scaleY(0)' }, { transform: 'scaleY(1)' }];
    A(bars[0], drawX, { duration: 220, easing: EASE });
    A(bars[1], drawY, { duration: 200, delay: 160, easing: EASE });
    A(bars[2], drawX, { duration: 220, delay: 300, easing: EASE });
    A(bars[3], drawY, { duration: 200, delay: 460, easing: EASE });
    A(bars[4], drawX, { duration: 200, delay: 520, easing: EASE });
    A(dot, [{ transform: 'scale(0)', opacity: 0 }, { transform: 'scale(1)', opacity: 1 }], { duration: 420, delay: 420, easing: SPRING });
    letters.forEach((s, i) => A(s, [{ transform: 'translate3d(0,.7em,0) rotate(8deg)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 640, delay: 220 + i * 50, easing: SPRING }));
    A(sweep, [{ transform: 'translate3d(-120%,0,0) skewX(-18deg)', opacity: 1 }, { transform: 'translate3d(320%,0,0) skewX(-18deg)', opacity: 1 }], { duration: 520, delay: 760, easing: 'cubic-bezier(.45,0,.25,1)' });
    A(skipHint, [{ opacity: 0 }, { opacity: 1 }], { duration: 400, delay: 500 });

    let done = false, glideT = 0;
    const cleanup = () => {
      anims.forEach(a => { try { a.cancel(); } catch (e) {} });
      ov.remove(); root.classList.remove('eos-intro'); title.style.opacity = '';
      ['pointerdown', 'keydown', 'wheel', 'touchstart'].forEach(t => removeEventListener(t, skip, true));
      measure(); onScroll();
    };
    const rise = (fast) => {
      root.classList.remove('eos-intro');
      const ks = kids().filter(k => k !== title);
      ks.forEach((k, i) => {
        const d = fast ? 0 : Math.min(i, 6) * 70;
        k.animate([{ opacity: 0, translate: '0 26px' }, { opacity: 1, translate: '0 0' }], { duration: fast ? 260 : 760, delay: d, easing: EASE, fill: 'backwards' });
      });
      const cards = picker.querySelectorAll('#era-grid > .era-card');
      if (!fast) [...cards].slice(0, 8).forEach((c, i) => c.animate([{ opacity: 0, translate: '0 30px' }, { opacity: 1, translate: '0 0' }], { duration: 700, delay: 420 + i * 55, easing: EASE, fill: 'backwards' }));
    };
    const glide = () => {
      if (done) return;
      // FLIP: move the big word onto the real title
      const w = word.getBoundingClientRect(), t = title.getBoundingClientRect();
      const s = 1 / BIG;
      const dx = (t.left + t.width / 2) - (w.left + w.width / 2), dy = (t.top + t.height / 2) - (w.top + w.height / 2);
      word.animate([{ transform: 'none' }, { transform: `translate3d(${dx}px, ${dy}px, 0) scale(${s})` }], { duration: 560, easing: 'cubic-bezier(.65, 0, .25, 1)', fill: 'forwards' });
      mark.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translate3d(0,-20px,0) scale(.8)' }], { duration: 300, easing: EASE, fill: 'forwards' });
      skipHint.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 200, fill: 'forwards' });
      bg.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 520, delay: 80, easing: 'ease-out', fill: 'forwards' });
      ov.style.pointerEvents = 'none'; ov.style.background = 'transparent';
      rise(false);
      // hand over to the real title the moment the word lands
      setTimeout(() => { title.style.opacity = ''; }, 520);
      const hand = word.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 120, delay: 520, fill: 'forwards' });
      hand.onfinish = () => { done = true; cleanup(); };
    };
    function skip() {
      if (done) return;
      title.style.opacity = '';
      done = true; clearTimeout(glideT);
      ov.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 200, fill: 'forwards' }).onfinish = cleanup;
      rise(true);
    }
    ['pointerdown', 'keydown', 'wheel', 'touchstart'].forEach(t => addEventListener(t, skip, { capture: true, passive: true }));
    // story scroll offsets are only right once the page is visible; title split happens in app.js
    glideT = setTimeout(glide, 1180);
    setTimeout(() => { if (!done) { done = true; cleanup(); } }, 4000); // safety net
  }

  /* ---------- 4. open animations: panels from the start page, and the picker coming back ---------- */
  const POP = /(^|\s)(st-dialog|studio|store|dialog|modal|sheet|popover|menu|dropdown)(\s|$|-)/;
  const pop = n => {
    if (calm() || !n || n.nodeType !== 1 || picker.hidden) return;
    if (n === picker || n.closest('.eos-story') || n.classList.contains('eos-intro-ov')) return;
    const cls = typeof n.className === 'string' ? n.className : '';
    if (!(n.getAttribute('role') === 'dialog' || n.tagName === 'DIALOG' || POP.test(cls))) return;
    if (n.classList.contains('eos-pop')) return;
    // grow out of the spot that was just clicked (the trigger), when we know it
    const r = n.getBoundingClientRect(), old = n.style.transformOrigin;
    if (lastDown && performance.now() - lastDown.t < 1500 && r.width && r.height) n.style.transformOrigin = (lastDown.x - r.left) + 'px ' + (lastDown.y - r.top) + 'px';
    n.classList.add('eos-pop');
    const end = e => {
      if (e && e.target !== n) return;
      n.removeEventListener('animationend', end); n.classList.remove('eos-pop'); n.style.transformOrigin = old;
    };
    n.addEventListener('animationend', end);
    setTimeout(() => { if (n.classList.contains('eos-pop')) end(); }, 900);
  };
  let lastDown = null;
  addEventListener('pointerdown', e => { lastDown = { x: e.clientX, y: e.clientY, t: performance.now() }; }, { capture: true, passive: true });
  // panels are appended to body or un-hidden; both observers bail out at once while an era is running
  new MutationObserver(recs => { if (!picker.hidden) for (const r of recs) r.addedNodes.forEach(pop); }).observe(D.body, { childList: true });
  new MutationObserver(recs => {
    for (const r of recs) {
      if (r.target.hidden) continue;
      if (r.target === picker) back(); else pop(r.target);
    }
  }).observe(D.body, { attributes: true, attributeFilter: ['hidden'], subtree: true });
  function back() {
    measure(); lastP = -1; onScroll();
    if (calm()) return;
    picker.classList.remove('eos-back'); void picker.offsetWidth; picker.classList.add('eos-back');
    const end = e => { if (e && e.target !== picker) return; picker.removeEventListener('animationend', end); picker.classList.remove('eos-back'); };
    picker.addEventListener('animationend', end); setTimeout(end, 900);
    const cards = [...picker.querySelectorAll('.era-card')].filter(c => { const r = c.getBoundingClientRect(); return r.bottom > 0 && r.top < innerHeight; }).slice(0, 12);
    cards.forEach((c, i) => c.animate([{ opacity: 0, translate: '0 34px' }, { opacity: 1, translate: '0 0' }], { duration: 620, delay: 80 + i * 45, easing: 'cubic-bezier(.22, 1, .36, 1)', fill: 'backwards' }));
  }
})();
