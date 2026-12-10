/* animfx.js: shared animation polish layer (pairs with animfx.css).
   Watches the desktop and phone for windows, menus, flyouts, toasts and the first reveal,
   and only adds an animfx class when the element would otherwise play the plain shared
   fallback animation (or none, for the reveal). Era-specific animations are left alone.
   Does nothing in smooth/low-power mode, no-motion mode or with reduced motion. */
(() => {
  'use strict';
  const root = document.documentElement;
  const rm = window.matchMedia ? matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
  const off = () => root.classList.contains('perf-lite') || document.body.classList.contains('no-motion') || rm.matches;
  const bodyHas = re => re.test(document.body.className);
  /* eras that stay instant / simple: grey-bevel desktops and the earliest phones */
  const CLASSIC = /\b(era-1995|era-m1988|era-2001|phone-p2009|phone-i2007)\b/;
  const anim = el => { try { return getComputedStyle(el).animationName || 'none'; } catch (e) { return 'none'; } };
  const ALL = ['afx-open', 'afx-rise', 'afx-rise21', 'afx-drop', 'afx-toast', 'afx-card'];

  /* swap the shared fallback animation for ours; fromNames lists the fallbacks we may replace */
  function upgrade(el, map) {
    ALL.forEach(c => el.classList.remove(c));
    if (off() || bodyHas(CLASSIC)) return false;
    const cls = map[anim(el)];
    if (!cls) return false;
    el.classList.add(cls);
    return true;
  }

  /* ---- desktop windows ---- */
  function onWindow(w) {
    if (w.classList.contains('afx-open') || w.classList.contains('afx-done')) return;
    if (!upgrade(w, { pop: 'afx-open' })) return;
    const done = e => {
      if (e.target !== w || e.animationName !== 'afxWinOpen') return;
      w.removeEventListener('animationend', done);
      w.classList.remove('afx-open'); w.classList.add('afx-done');
    };
    w.addEventListener('animationend', done);
    setTimeout(() => { if (w.classList.contains('afx-open')) done({ target: w, animationName: 'afxWinOpen' }); }, 700);
  }

  /* ---- start menu, launcher and flyouts (shown via the hidden attribute or the .in class) ---- */
  const isShown = el => !el.hidden && el.offsetParent !== null;
  function onPanel(el) {
    if (!isShown(el)) { ALL.forEach(c => el.classList.remove(c)); return; }
    if (el.classList.contains('flyout') && !el.classList.contains('in')) return;
    upgrade(el, { rise: 'afx-rise', rise21: 'afx-rise21' });
  }

  /* ---- phone control centre / notification centre ---- */
  function onPhonePanel(el) {
    if (!el.classList.contains('open')) { el.classList.remove('afx-drop'); return; }
    if (el.classList.contains('afx-drop')) return;
    upgrade(el, { fadeIn: 'afx-drop' });
  }

  /* ---- first reveal after boot ---- */
  function reveal(el) {
    if (!el || off()) return;
    if (anim(el) !== 'none') return;
    el.classList.add('afx-reveal');
    const end = () => el.classList.remove('afx-reveal');
    el.addEventListener('animationend', function f(e) { if (e.target === el) { el.removeEventListener('animationend', f); end(); } });
    setTimeout(end, 800);
  }
  function revealPhone(stage) {
    /* phone screens are rebuilt on boot; reveal the wallpaper + home, not the device frame */
    requestAnimationFrame(() => {
      const t = stage.querySelector('.p-wall');
      const h = stage.querySelector('.p-home');
      if (t) reveal(t);
      if (h && anim(h) === 'none') reveal(h);
    });
  }

  function handleAdded(n) {
    if (n.nodeType !== 1) return;
    const c = n.classList;
    if (c.contains('window') && n.parentElement && n.parentElement.id === 'windows') onWindow(n);
    else if (c.contains('toast')) upgrade(n, { 'toastIn, fadeOut': 'afx-toast' });
    else if (c.contains('p-recents')) n.querySelectorAll('.rcard').forEach(r => { if (anim(r) === 'none' && !off() && !bodyHas(CLASSIC)) r.classList.add('afx-card'); });
    else if (c.contains('p-cc') || c.contains('p-nc')) onPhonePanel(n);
  }

  function onMutations(list) {
    for (const m of list) {
      if (m.type === 'childList') { m.addedNodes.forEach(handleAdded); continue; }
      const t = m.target;
      if (t.nodeType !== 1) continue;
      const c = t.classList;
      if (t.id === 'desktop' || t.id === 'phonestage') {
        if (m.attributeName === 'hidden' && !t.hidden) { if (t.id === 'desktop') reveal(t); else revealPhone(t); }
        continue;
      }
      if (c.contains('start-menu') || c.contains('flyout') || t.id === 'taskview') onPanel(t);
      else if (c.contains('p-cc') || c.contains('p-nc')) onPhonePanel(t);
    }
  }

  function init() {
    const mo = new MutationObserver(onMutations);
    const desk = document.getElementById('desktop');
    const stage = document.getElementById('phonestage');
    const opts = { childList: true, subtree: true, attributes: true, attributeFilter: ['hidden', 'class'] };
    if (desk) mo.observe(desk, opts);
    if (stage) mo.observe(stage, opts);
    /* desktop toasts are appended straight to <body> */
    mo.observe(document.body, { childList: true });
    if (desk && !desk.hidden) reveal(desk);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
