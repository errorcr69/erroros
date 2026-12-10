/* ErrorOS: shared touch behaviour for the 2026 Robot eras g2026 (Prism) and o2026 (Aura). Loaded once by
   their hooks (window.ErrorOSKit26). Every function takes the era's own callbacks, so each era keeps its own
   look while the physics stay the same:
   - gestureNav: the gesture handle. Swipe up = home (the app card shrinks with the finger and flies into its icon),
     swipe up and pause = recents, a tap = home, on home a swipe up opens the drawer.
   - edgeBack: predictive back. Swipe in from a side edge: the app card scales down and leans away while home
     peeks out behind it; let go past the line to go back, or before it to spring the app back.
   - homeSwipes: on home a swipe up drags the drawer up with the finger, a swipe down runs the era's pull-down.
   - shadePull: pull down from the status bar and the panel follows the finger.
   - swipeAway: notifications slide off sideways; the ones below close the gap.
   - longPress: touch and hold on home, an icon or the background.
   Transform and opacity only. Off-switches: body.no-motion, prefers-reduced-motion. */
(function () {
  if (window.ErrorOSKit26) return;
  const reduced = () => document.body.classList.contains('no-motion') || matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fx = (snd, hap) => { if (!window.ErrorOSSfx) return; try { if (snd) ErrorOSSfx.play(snd); if (hap) ErrorOSSfx.haptic(hap); } catch (_) { /* no audio */ } };
  /* spring easings as CSS linear() curves (damping z, angular frequency w over the animation's own duration) */
  const spring = (z, w, n = 32) => {
    try { if (!CSS.supports('animation-timing-function', 'linear(0, 1)')) return 'cubic-bezier(.2,.9,.25,1.1)'; } catch (_) { return 'cubic-bezier(.2,.9,.25,1.1)'; }
    const wd = w * Math.sqrt(1 - z * z), pts = [];
    for (let i = 0; i <= n; i++) { const t = i / n; pts.push(i === n ? '1' : String(+(1 - Math.exp(-z * w * t) * (Math.cos(wd * t) + z * w / wd * Math.sin(wd * t))).toFixed(3))); }
    return `linear(${pts.join(', ')})`;
  };
  const SPR = { bouncy: spring(.55, 12), gentle: spring(.7, 11), smooth: spring(.88, 11) };
  const liveApp = screen => screen.querySelector('.p-appview:not(.closing):not(.k26-thumb)');
  const on = (t, h) => { addEventListener('pointermove', t, true); addEventListener('pointerup', h, true); addEventListener('pointercancel', h, true); };
  const off = (t, h) => { removeEventListener('pointermove', t, true); removeEventListener('pointerup', h, true); removeEventListener('pointercancel', h, true); };
  const eatClick = () => { const eat = ce => { ce.stopPropagation(); ce.preventDefault(); }; addEventListener('click', eat, true); setTimeout(() => removeEventListener('click', eat, true), 350); };

  /* the shell zooms home back in from fully hidden; start that animation where the peek already is */
  function syncHome(screen, op) {
    const home = screen.querySelector('.p-home'), wall = screen.querySelector('.p-wall');
    const anims = home.getAnimations().filter(a => !(window.CSSTransition && a instanceof CSSTransition));
    if (!anims.length || op <= .02) return;
    const all = [...anims, ...wall.getAnimations().filter(a => !(window.CSSTransition && a instanceof CSSTransition))];
    const dur = anims[0].effect.getComputedTiming().duration || 0;
    for (let t = 0; t < dur * .7; t += dur / 36) {
      all.forEach(a => { a.currentTime = t; });
      if (+getComputedStyle(home).opacity >= op) break;
    }
  }
  function clearPeek(screen) { const home = screen.querySelector('.p-home'); home.style.transition = ''; home.style.opacity = ''; home.style.transform = ''; home.style.visibility = ''; home.classList.remove('k26-peek'); }
  function peek(screen, p) {
    const home = screen.querySelector('.p-home');
    home.classList.add('k26-peek');
    home.style.transition = 'none'; home.style.visibility = 'visible';
    home.style.opacity = Math.min(1, p).toFixed(3);
    home.style.transform = `scale(${(.94 + .06 * Math.min(1, p)).toFixed(4)})`;
  }

  /* ---------- gesture handle ---------- */
  function gestureNav(api, stage, screen, o = {}) {
    const { Phone } = api;
    const pill = screen.querySelector('.p-nav .pill');
    if (pill) pill.addEventListener('click', e => { if (e.detail === 0) Phone.home(); });
    screen.addEventListener('pointerdown', e => {
      if (e.button > 0 || !e.target.closest('.p-nav')) return;
      e.stopImmediatePropagation();
      if (stage.classList.contains('on-lock')) { if (o.onLock) o.onLock(e); return; }
      const y0 = e.clientY, x0 = e.clientX;
      const app = liveApp(screen);
      const k = screen.offsetWidth / (screen.getBoundingClientRect().width || 1);
      let dy = 0, dx = 0, lastY = y0, lastT = performance.now(), vel = 0, held = false, moved = false, still = 0;
      const holdT = setTimeout(() => { if (!moved) { held = true; Phone.toggleRecents(); } }, 420);
      const mv = ev => {
        const now = performance.now();
        dy = Math.max(0, (y0 - ev.clientY) * k); dx = (ev.clientX - x0) * k;
        if (Math.abs(ev.clientY - lastY) > 1) { vel = (lastY - ev.clientY) * k / Math.max(1, now - lastT); lastT = now; lastY = ev.clientY; still = now; }
        if (dy > 8) moved = true;
        if (app && moved) {
          const s = Math.max(.42, 1 - dy / 760);
          app.getAnimations().forEach(a => a.cancel());
          app.classList.add('k26-drag');
          app.style.transition = 'none';
          app.style.transform = `translate(${(dx * .6).toFixed(1)}px, ${(-dy * .42).toFixed(1)}px) scale(${s.toFixed(4)})`;
          app.style.borderRadius = (34 / s).toFixed(1) + 'px';
          peek(screen, dy / 240);
        }
      };
      const up = ev => {
        off(mv, up); clearTimeout(holdT);
        if (moved) eatClick();
        const rest = performance.now() - still;
        const restore = () => { if (!app) return; app.style.transition = `transform .42s ${SPR.gentle}, border-radius .42s`; app.style.transform = ''; app.style.borderRadius = '';
          setTimeout(() => { app.style.transition = ''; app.classList.remove('k26-drag'); }, 440);
          const home = screen.querySelector('.p-home'); home.style.transition = 'opacity .2s linear, transform .4s'; home.style.opacity = '0'; setTimeout(() => clearPeek(screen), 260); };
        if (held) { if (app) restore(); return; }
        if (!moved) { Phone.home(); fx(null, 'light'); return; }
        if (!app) { if (stage.classList.contains('on-home') && dy > 40) (o.openDrawer || (() => Phone.toggleDrawer(true)))(); return; }
        if (ev.type === 'pointerup' && rest > 200 && dy > 70 && vel < .3) { restore(); fx(null, 'medium'); setTimeout(() => Phone.toggleRecents(), 120); return; }
        if (ev.type === 'pointerup' && (vel > .45 || dy > 110)) {
          const op = Math.min(1, dy / 240);
          clearPeek(screen); app.style.transition = ''; app.classList.remove('k26-drag');
          Phone.home(); syncHome(screen, op); fx(null, 'light');
          return;
        }
        restore();
      };
      on(mv, up);
    }, true);
  }

  /* ---------- predictive back ---------- */
  function edgeBack(api, stage, screen, o = {}) {
    const cls = o.cls || 'k26-back';
    screen.addEventListener('pointerdown', e => {
      if (stage.classList.contains('on-lock') || e.button > 0) return;
      const r = screen.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
      const side = x < 18 ? 1 : x > r.width - 18 ? -1 : 0;
      if (!side || y < 48 || y > r.height - 30) return;
      e.stopImmediatePropagation();
      const k = screen.offsetWidth / (r.width || 1);
      const ind = api.h('div', { class: cls + (side < 0 ? ' right' : ''), html: o.arrow || '', style: { top: (y * k - 32) + 'px' } });
      screen.append(ind);
      const x0 = e.clientX, y0 = e.clientY;
      const inner = o.hasInner && o.hasInner();
      const app = inner ? null : liveApp(screen);
      const LINE = 64;
      let dx = 0, armed = false;
      const mv = ev => {
        dx = Math.max(0, (ev.clientX - x0) * side * k);
        const d = Math.min(dx, 140), p = Math.min(1, d / 140);
        ind.style.setProperty('--d', d.toFixed(1) + 'px');
        if ((dx > LINE) !== armed) { armed = dx > LINE; ind.classList.toggle('armed', armed); if (armed) fx(null, 'select'); }
        if (app && dx > 4) {
          app.getAnimations().forEach(a => a.cancel());
          app.classList.add('k26-drag');
          const s = 1 - .14 * p, ty = (ev.clientY - y0) * k * .12;
          app.style.transition = 'none'; app.style.transformOrigin = '50% 50%';
          app.style.transform = `translate(${(side * p * 22).toFixed(1)}px, ${ty.toFixed(1)}px) scale(${s.toFixed(4)})`;
          app.style.borderRadius = (34 / s).toFixed(1) + 'px';
          peek(screen, p * .85);
        }
      };
      const up = ev => {
        off(mv, up);
        ind.classList.add('out'); setTimeout(() => ind.remove(), 240);
        const go = ev.type === 'pointerup' && dx > LINE;
        if (dx > 6) eatClick();
        if (app) {
          if (go) {
            const op = Math.min(1, dx / 140) * .85;
            clearPeek(screen); app.style.transition = ''; app.style.transformOrigin = ''; app.classList.remove('k26-drag');
            api.Phone.back(); syncHome(screen, op);
          } else {
            app.style.transition = `transform .4s ${SPR.gentle}, border-radius .4s`; app.style.transform = ''; app.style.borderRadius = '';
            const home = screen.querySelector('.p-home'); home.style.transition = 'opacity .2s linear'; home.style.opacity = '0';
            setTimeout(() => { app.style.transition = ''; app.style.transformOrigin = ''; app.classList.remove('k26-drag'); clearPeek(screen); }, 420);
          }
        } else if (go) api.Phone.back();
        if (go) fx(null, 'light');
      };
      on(mv, up);
    }, true);
  }

  /* ---------- home: swipe up for the drawer (it follows the finger), swipe down for the era's pull-down ---------- */
  function homeSwipes(api, stage, screen, o = {}) {
    const home = screen.querySelector('.p-home'), drawer = screen.querySelector('.p-drawer');
    home.addEventListener('pointerdown', e => {
      if (e.button > 0 || !stage.classList.contains('on-home') || e.target.closest('input, textarea, .k26-nodrag')) return;
      const x0 = e.clientX, y0 = e.clientY, k = screen.offsetWidth / (screen.getBoundingClientRect().width || 1), H = screen.offsetHeight;
      let mode = null, dy = 0, vel = 0, lastY = y0, lastT = performance.now();
      const mv = ev => {
        const ddx = ev.clientX - x0, ddy = ev.clientY - y0;
        if (!mode) {
          if (Math.abs(ddy) < 10 || Math.abs(ddy) < Math.abs(ddx) * 1.2) { if (Math.abs(ddx) > 14) { off(mv, up); } return; }
          mode = ddy < 0 ? 'up' : 'down';
          if (o.cancelHold) o.cancelHold();
        }
        const now = performance.now(); vel = (ev.clientY - lastY) * k / Math.max(1, now - lastT); lastY = ev.clientY; lastT = now;
        dy = ddy * k;
        if (mode === 'up' && drawer) {
          const t = Math.max(0, H + Math.min(0, dy) * 1.15);
          drawer.classList.add('k26-dragging');
          drawer.style.transition = 'none'; drawer.style.visibility = 'visible'; drawer.style.opacity = '1';
          drawer.style.transform = `translateY(${t.toFixed(1)}px)`;
          home.style.transition = 'none'; home.style.opacity = Math.max(0, 1 + dy / (H * .5)).toFixed(3);
          home.style.transform = `translateY(${(dy * .08).toFixed(1)}px) scale(${Math.max(.94, 1 + dy / (H * 6)).toFixed(4)})`;
        }
        if (mode === 'down' && o.pullMove) o.pullMove(dy);
      };
      const up = ev => {
        off(mv, up);
        if (!mode) return;
        eatClick();
        if (mode === 'up' && drawer) {
          const open = ev.type === 'pointerup' && (dy < -90 || vel < -.45);
          drawer.classList.remove('k26-dragging');
          drawer.style.transition = ''; drawer.style.transform = ''; drawer.style.visibility = ''; drawer.style.opacity = '';
          home.style.transition = ''; home.style.opacity = ''; home.style.transform = '';
          if (open) { api.Phone.toggleDrawer(true); fx(null, 'light'); }
        }
        if (mode === 'down' && o.pullEnd) o.pullEnd(ev.type === 'pointerup' && (dy > 70 || vel > .45), dy);
      };
      on(mv, up);
    });
  }

  /* ---------- status bar: the panel follows the finger down ---------- */
  function shadePull(api, stage, screen, o = {}) {
    screen.addEventListener('pointerdown', e => {
      if (e.button > 0) return;
      const r = screen.getBoundingClientRect(), y = e.clientY - r.top;
      if (y >= 44 || e.target.closest('.p-shade, .p-recents, .p-appbar button, .p-drawer, .k26-nopull')) return;
      const t = o.pick ? o.pick((e.clientX - r.left) / r.width) : { el: screen.querySelector('.p-shade'), open: () => api.Phone.toggleShade(true) };
      if (!t || !t.el || t.el.classList.contains('open')) return;
      e.stopImmediatePropagation();
      const y0 = e.clientY, k = screen.offsetWidth / (r.width || 1);
      let dy = 0, moved = false;
      const mv = ev => {
        dy = Math.max(0, (ev.clientY - y0) * k);
        if (dy < 6) return;
        moved = true;
        t.el.classList.add('k26-pulling');
        t.el.style.transition = 'none'; t.el.style.visibility = 'visible';
        if (t.move) t.move(dy); else t.el.style.transform = `translateY(calc(-100% + ${(dy * 1.4).toFixed(1)}px))`;
      };
      const up = ev => {
        off(mv, up);
        t.el.classList.remove('k26-pulling');
        t.el.style.transition = ''; t.el.style.transform = ''; t.el.style.visibility = ''; t.el.style.opacity = '';
        if (t.reset) t.reset();
        if (ev.type === 'pointerup' && (dy > 50 || !moved)) t.open();
      };
      on(mv, up);
    }, true);
  }

  /* ---------- notifications: swipe sideways to dismiss ---------- */
  function swipeAway(n, screen, onGone) {
    if (n._k26sw) return; n._k26sw = true;
    let x0 = null, y0 = 0, dx = 0, drag = false, pid = 0;
    n.style.touchAction = 'pan-y';
    n.addEventListener('pointerdown', e => { x0 = e.clientX; y0 = e.clientY; dx = 0; drag = false; pid = e.pointerId; });
    n.addEventListener('pointermove', e => {
      if (x0 == null) return;
      dx = e.clientX - x0;
      if (!drag && Math.abs(dx) > 8 && Math.abs(dx) > Math.abs(e.clientY - y0)) { drag = true; try { n.setPointerCapture(pid); } catch (_) { /* gone */ } n.style.transition = 'none'; }
      if (drag) { n.style.transform = `translateX(${dx}px)`; n.style.opacity = Math.max(0, 1 - Math.abs(dx) / n.offsetWidth).toFixed(2); }
    });
    const up = () => {
      if (x0 == null) return;
      x0 = null;
      if (!drag) return;
      n._dragged = true; setTimeout(() => { n._dragged = false; }, 60);
      if (Math.abs(dx) > n.offsetWidth * .35) {
        const title = (n.querySelector('b') || {}).textContent;
        n.style.transition = 'transform .22s cubic-bezier(.3,0,.8,.15), opacity .22s';
        n.style.transform = `translateX(${Math.sign(dx) * n.offsetWidth * 1.1}px)`; n.style.opacity = 0;
        fx(null, 'light');
        setTimeout(() => {
          const sibs = [...screen.querySelectorAll('.p-notif')].filter(o => (o.querySelector('b') || {}).textContent !== title), y = sibs.map(o => o.getBoundingClientRect().top);
          screen.querySelectorAll('.p-notif').forEach(o => { if ((o.querySelector('b') || {}).textContent === title) o.remove(); });
          sibs.forEach((o, i) => { const d = y[i] - o.getBoundingClientRect().top; if (!d) return; o.style.transition = 'none'; o.style.transform = `translateY(${d}px)`; void o.offsetWidth; o.style.transition = `transform .45s ${SPR.gentle}`; o.style.transform = ''; });
          if (onGone) onGone();
        }, 230);
      } else {
        n.style.transition = `transform .4s ${SPR.gentle}, opacity .3s`;
        n.style.transform = ''; n.style.opacity = '';
      }
    };
    n.addEventListener('pointerup', up); n.addEventListener('pointercancel', up);
    n.addEventListener('click', e => { if (n._dragged) { e.stopImmediatePropagation(); e.preventDefault(); } }, true);
  }

  /* ---------- touch and hold on home ---------- */
  function longPress(api, stage, screen, o = {}) {
    const home = screen.querySelector('.p-home');
    let t = null, x0 = 0, y0 = 0, fired = false;
    home.addEventListener('pointerdown', e => {
      if (e.button > 0 || !stage.classList.contains('on-home')) return;
      fired = false; x0 = e.clientX; y0 = e.clientY;
      const ic = e.target.closest('.p-app-ic'), bad = e.target.closest('.p-search, input, .k26-nohold');
      if (bad) return;
      clearTimeout(t);
      t = setTimeout(() => { fired = true; fx(null, 'medium'); if (ic) { if (o.icon) o.icon(ic, e); } else if (o.bg) o.bg(e); }, 460);
    });
    const cancel = () => clearTimeout(t);
    home.addEventListener('pointermove', e => { if (Math.hypot(e.clientX - x0, e.clientY - y0) > 10) cancel(); });
    home.addEventListener('pointerup', cancel); home.addEventListener('pointercancel', cancel); home.addEventListener('pointerleave', cancel);
    home.addEventListener('click', e => { if (fired) { fired = false; e.stopImmediatePropagation(); e.preventDefault(); } }, true);
    home.addEventListener('contextmenu', e => e.preventDefault());
    return { cancel };
  }

  /* a menu that closes itself: calls back when it is gone */
  function whenGone(el, fn) { new MutationObserver((_, ob) => { if (!el.isConnected) { ob.disconnect(); fn(); } }).observe(document.body, { childList: true }); }

  window.ErrorOSKit26 = { SPR, spring, reduced, fx, gestureNav, edgeBack, homeSwipes, shadePull, swipeAway, longPress, syncHome, peek, clearPeek, whenGone };
})();
