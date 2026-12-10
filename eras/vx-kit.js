/* ErrorOS: shared feel for the two 2026 camera-flagship eras, Vista · Flow (v2026) and Orbit · Nova (x2026).
   Loaded once by those eras' hooks (eras/v2026.js, eras/x2026.js). Every helper takes the era's own callbacks, so
   each era keeps its own look and motion; this file only does the finger work:
   - pull(): drag down from the status bar; the left half is the notification shade, the right half the control centre
   - lockSwipe(): swipe up anywhere on the lock screen (and on the handle) with the finger driving the era's animation
   - edgeBack(): swipe in from a side edge to go back, an arrow bubble follows the finger
   - swipeAway(): fling a notification sideways to dismiss it
   - slider(): a thick pill slider with rubber-band overscroll (brightness and volume)
   - flip(): turn the phone over on the stage to see its back (camera module) and turn it back
   - camera(): lens chips, mode strip and the maker's line on the shared Camera app
   - recents(): live thumbnails of the open apps in the overview
   Transform and opacity only; everything snaps without animation under reduced motion / body.no-motion. */
(function () {
  if (window.ErrorOSVX) return;
  const motionOK = () => !(document.body.classList.contains('no-motion') || matchMedia('(prefers-reduced-motion: reduce)').matches);
  const fx = (snd, hap) => { if (!window.ErrorOSSfx) return; try { if (snd) ErrorOSSfx.play(snd); if (hap) ErrorOSSfx.haptic(hap); } catch (_) { /* no audio */ } };
  const local = screen => { const r = screen.getBoundingClientRect(), k = screen.offsetWidth / (r.width || 1); return (x, y) => [(x - r.left) * k, (y - r.top) * k]; };
  /* follow one pointer on the window until it lifts; returns nothing, calls move(ev) and up(ev) */
  function track(id, move, up) {
    const mv = ev => { if (ev.pointerId === id) move(ev); };
    const end = ev => { if (ev.pointerId !== id) return; removeEventListener('pointermove', mv, true); removeEventListener('pointerup', end, true); removeEventListener('pointercancel', end, true); up(ev); };
    addEventListener('pointermove', mv, true); addEventListener('pointerup', end, true); addEventListener('pointercancel', end, true);
  }
  /* a click that follows a drag must not also press what is under the finger */
  const eatClick = () => { const eat = ce => { ce.stopPropagation(); ce.preventDefault(); }; addEventListener('click', eat, true); setTimeout(() => removeEventListener('click', eat, true), 320); };

  /* ---- pull down from the status bar: H = { blocked(), begin(side), move(side, dy), end(side, dy, vel), homePull } ---- */
  function pull(api, stage, screen, H) {
    screen.addEventListener('pointerdown', e => {
      if (e.button > 0 || (H.blocked && H.blocked(e))) return;
      const L = local(screen), [x, y] = L(e.clientX, e.clientY), W = screen.offsetWidth;
      const top = y < 44 && !e.target.closest('.p-shade, .p-recents, .p-drawer, .vx-panel, .p-appbar button');
      const mid = !top && H.homePull && stage.classList.contains('on-home') && !stage.classList.contains('recents-open') &&
        !e.target.closest('button, input, a, .p-drawer, .p-shade, .p-recents, .vx-panel, [role="button"], .p-dock, .vx-nopull');
      if (!top && !mid) return;
      if (top) e.stopImmediatePropagation();
      const side = mid ? 'left' : x < W * .5 ? 'left' : 'right';
      const y0 = y, x0 = x, id = e.pointerId;
      let dy = 0, on = false, dead = false, lastY = y, lastT = performance.now(), vel = 0;
      track(id, ev => {
        if (dead) return;
        const [nx, ny] = L(ev.clientX, ev.clientY), now = performance.now();
        vel = (ny - lastY) / Math.max(1, now - lastT); lastY = ny; lastT = now;
        dy = Math.max(0, ny - y0);
        if (!on) {
          if (mid && Math.abs(nx - x0) > Math.abs(ny - y0) && Math.abs(nx - x0) > 8) { dead = true; return; }
          if (dy < 8) return;
          on = true; H.begin(side);
        }
        H.move(side, dy);
      }, () => {
        if (dead || !on) return;
        eatClick();
        H.end(side, dy, vel);
      });
    }, true);
  }

  /* ---- lock screen: swipe up anywhere. H = { move(p), end(go) } (p 0..1) ---- */
  function lockSwipe(api, stage, screen, H) {
    const lock = screen.querySelector('.p-lock'), nav = screen.querySelector('.p-nav');
    const start = e => {
      if (e.button > 0 || !stage.classList.contains('on-lock')) return;
      if (e.target.closest('.p-lock-act, .p-notif, .vx-locktap, .vx-panel')) return;
      e.stopImmediatePropagation();
      const L = local(screen), y0 = L(e.clientX, e.clientY)[1], H0 = screen.offsetHeight;
      let dy = 0, vel = 0, lastY = y0, lastT = performance.now(), moved = false;
      track(e.pointerId, ev => {
        const y = L(ev.clientX, ev.clientY)[1], now = performance.now();
        vel = (lastY - y) / Math.max(1, now - lastT); lastY = y; lastT = now;
        dy = Math.min(0, y - y0);
        if (dy < -6) moved = true;
        if (moved) H.move(Math.min(1, -dy / (H0 * .34)));
      }, () => {
        if (!moved) { if (H.tap) H.tap(e); return; }
        eatClick();
        const go = dy < -90 || (vel > .55 && dy < -24);
        H.end(go);
        if (go) { fx('unlock', 'success'); api.Phone.unlock(); }
      });
    };
    lock.addEventListener('pointerdown', start, true);
    if (nav) nav.addEventListener('pointerdown', e => { if (stage.classList.contains('on-lock')) start(e); }, true);
  }

  /* ---- back gesture from either side edge ---- */
  function edgeBack(api, stage, screen) {
    const ARROW = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14.5 5.5L8 12l6.5 6.5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    screen.addEventListener('pointerdown', e => {
      if (stage.classList.contains('on-lock') || e.button > 0) return;
      const L = local(screen), [x, y] = L(e.clientX, e.clientY), W = screen.offsetWidth;
      const side = x < 14 ? 1 : x > W - 14 ? -1 : 0;
      if (!side || y < 48) return;
      const ind = api.h('div', { class: 'vx-backarrow' + (side < 0 ? ' right' : ''), html: ARROW, style: { top: y - 40 + 'px' } });
      screen.append(ind);
      const x0 = x;
      let dx = 0;
      track(e.pointerId, ev => {
        dx = Math.max(0, (L(ev.clientX, ev.clientY)[0] - x0) * side);
        const d = Math.min(dx, 80);
        ind.style.setProperty('--d', d.toFixed(1));
        const armed = dx > 56;
        if (armed !== ind.classList.contains('armed')) { ind.classList.toggle('armed', armed); if (armed) fx(null, 'select'); }
      }, () => {
        ind.classList.add('out'); setTimeout(() => ind.remove(), 240);
        if (dx > 56) { eatClick(); api.Phone.back(); }
      });
    });
  }

  /* ---- swipe a notification sideways to dismiss it; every copy with the same title goes ---- */
  function swipeAway(n, screen, after) {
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
        fx('tap', 'light');
        setTimeout(() => {
          const all = [...screen.querySelectorAll('.p-notif')], sibs = all.filter(o => (o.querySelector('b') || {}).textContent !== title), ys = sibs.map(o => o.getBoundingClientRect().top);
          all.forEach(o => { if ((o.querySelector('b') || {}).textContent === title) o.remove(); });
          sibs.forEach((o, i) => { const d = ys[i] - o.getBoundingClientRect().top; if (!d || !motionOK()) return; o.animate([{ transform: `translateY(${d}px)` }, { transform: 'none' }], { duration: 360, easing: 'cubic-bezier(.2,.9,.3,1)' }); });
          if (after) after();
        }, 230);
      } else {
        n.style.transition = 'transform .35s cubic-bezier(.2,.9,.3,1), opacity .35s';
        n.style.transform = ''; n.style.opacity = '';
      }
    };
    n.addEventListener('pointerup', up); n.addEventListener('pointercancel', up);
    n.addEventListener('click', e => { if (n._dragged) { e.stopImmediatePropagation(); e.preventDefault(); } }, true);
  }

  /* ---- thick pill slider with rubber-band ends. o = { dir: 'v'|'h', value 0..100, min, label, onInput(v), onEnd(v) } ---- */
  function slider(api, o) {
    const fill = api.h('i', { class: 'vx-sfill' }), ic = api.h('span', { class: 'vx-sic', html: o.icon || '' });
    const el = api.h('div', { class: 'vx-slider vx-' + o.dir + (o.cls ? ' ' + o.cls : ''), role: 'slider', tabindex: '0', 'aria-label': o.label, 'aria-valuemin': '0', 'aria-valuemax': '100',
      'aria-orientation': o.dir === 'v' ? 'vertical' : 'horizontal' }, fill, ic);
    let v = o.value;
    const min = o.min || 0;
    const paint = (stretch = 0) => {
      el.style.setProperty('--v', (v / 100).toFixed(4));
      el.setAttribute('aria-valuenow', Math.round(v));
      /* rubber band: past either end the whole pill stretches a little toward the finger */
      if (stretch) { const s = 1 + Math.min(.08, Math.abs(stretch) / 1400); el.style.transform = o.dir === 'v' ? `scaleY(${s})` : `scaleX(${s})`; el.style.transformOrigin = o.dir === 'v' ? (stretch > 0 ? '50% 100%' : '50% 0') : (stretch > 0 ? '0 50%' : '100% 50%'); }
      else el.style.transform = '';
      if (o.paint) o.paint(v, el);
    };
    el._set = nv => { v = Math.max(min, Math.min(100, nv)); paint(); };
    el.addEventListener('pointerdown', e => {
      e.stopPropagation(); e.preventDefault();
      try { el.setPointerCapture(e.pointerId); } catch (_) { /* gone */ }
      const r = el.getBoundingClientRect(), size = o.dir === 'v' ? r.height : r.width, p0 = o.dir === 'v' ? e.clientY : e.clientX, v0 = v;
      el.classList.add('drag'); el.style.transition = 'none';
      let lastStep = Math.round(v / 10);
      const mv = ev => {
        const p = o.dir === 'v' ? p0 - ev.clientY : ev.clientX - p0;
        const raw = v0 + p / size * 100;
        v = Math.max(min, Math.min(100, raw));
        const over = raw > 100 ? (raw - 100) * size / 100 : raw < min ? (raw - min) * size / 100 : 0;
        paint(over);
        const st = Math.round(v / 10); if (st !== lastStep) { lastStep = st; fx(null, 'select'); }
        if (o.onInput) o.onInput(v);
      };
      const up = () => {
        el.removeEventListener('pointermove', mv); el.removeEventListener('pointerup', up); el.removeEventListener('pointercancel', up);
        el.classList.remove('drag'); el.style.transition = '';
        paint(0);
        if (o.onEnd) o.onEnd(v);
      };
      el.addEventListener('pointermove', mv); el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
    });
    el.addEventListener('keydown', e => {
      const k = { ArrowUp: 1, ArrowRight: 1, ArrowDown: -1, ArrowLeft: -1 }[e.key];
      if (!k) return;
      e.preventDefault(); e.stopPropagation();
      v = Math.max(min, Math.min(100, v + k * 10)); paint();
      if (o.onInput) o.onInput(v); if (o.onEnd) o.onEnd(v);
    });
    paint();
    return el;
  }
  /* the phone's brightness and the site's real sound level, shared by both eras */
  const level = {
    bright: api => api.store.get('pbright', 100),
    setBright(api, screen, v) { v = Math.round(v); api.store.set('pbright', v); const d = screen.querySelector('.p-dim'); if (d) d.style.opacity = ((100 - v) / 100 * .8).toFixed(2); },
    vol: api => document.body.classList.contains('muted') ? 0 : api.store.get('vol', 60),
    setVol(api, v) { v = Math.round(v); api.store.set('vol', v); document.body.classList.toggle('muted', v === 0); },
  };

  /* ---- turn the phone over: the frame turns edge-on, the back is swapped in, it turns on round ---- */
  const FLIP = '<svg viewBox="0 0 24 24" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="7.5" y="3" width="9" height="18" rx="2.4"/><path d="M3.5 9.5a8.6 8.6 0 0 0 0 5M2 13.2l1.5 1.6 1.7-1.4M20.5 9.5a8.6 8.6 0 0 1 0 5M22 10.8l-1.5-1.6-1.7 1.4"/></g></svg>';
  function flip(api, stage, backHTML, label) {
    const dev = stage.querySelector('.device'); if (!dev || stage.querySelector('.vx-flipbtn')) return;
    dev.append(api.h('div', { class: 'vx-rear', 'aria-hidden': 'true', html: backHTML }));
    const txt = api.h('b', {}, 'See the back');
    const btn = api.h('button', { class: 'vx-flipbtn', type: 'button', 'aria-pressed': 'false', title: label || 'Turn the phone over', html: FLIP }, txt);
    stage.append(btn);
    let busy = false;
    const set = back => { dev.classList.toggle('vx-back', back); btn.setAttribute('aria-pressed', String(back)); txt.textContent = back ? 'See the screen' : 'See the back'; dev.querySelector('.screen').inert = back; };
    btn.onclick = () => {
      if (busy) return;
      const to = !dev.classList.contains('vx-back');
      fx('tap', 'medium');
      if (!motionOK()) { set(to); return; }
      busy = true;
      const turn = (from, to2, ms, ease) => dev.animate([{ rotate: `y ${from}deg` }, { rotate: `y ${to2}deg` }], { duration: ms, easing: ease, fill: 'forwards' });
      const a = turn(0, 90, 230, 'cubic-bezier(.5,0,.9,.4)');
      a.onfinish = () => {
        set(to);
        const b = turn(-90, 0, 420, 'cubic-bezier(.15,.9,.3,1.12)');
        b.onfinish = () => { a.cancel(); b.cancel(); busy = false; };
      };
    };
  }

  /* ---- the shared Camera app, dressed as the era's pro camera. cfg = { brand, sub, lenses: [[label, zoom, name]], def, modes: [[id, label]] } ---- */
  function camera(api, v, cfg) {
    const view = v.querySelector('.c2-view'), cstage = v.querySelector('.c2-stage'), modes = v.querySelector('.c2-modes');
    if (!view || !cstage || view.querySelector('.vx-lens')) return;
    v.classList.add('vx-cam');
    const h = api.h;
    const cur = () => { const m = /scale\(([\d.]+)\)/.exec(cstage.style.transform || ''); return m ? +m[1] : 1; };
    const zoomTo = z => {
      const n = Math.round(Math.log(z / cur()) / Math.log(1.08));
      for (let i = 0; i < Math.abs(n); i++) view.dispatchEvent(new WheelEvent('wheel', { deltaY: n > 0 ? -1 : 1, bubbles: true, cancelable: true }));
    };
    const name = h('span', { class: 'vx-lname', 'aria-live': 'polite' });
    let nameT = 0;
    const chips = cfg.lenses.map(([lab, z, nm], i) => h('button', { type: 'button', class: 'vx-lchip' + (i === cfg.def ? ' on' : ''), role: 'radio', 'aria-checked': String(i === cfg.def), 'aria-label': `${nm}, ${lab}×`,
      onclick: e => {
        chips.forEach(c => { c.classList.toggle('on', c === e.currentTarget); c.setAttribute('aria-checked', String(c === e.currentTarget)); });
        zoomTo(z); fx('tap', 'select');
        name.textContent = nm; name.classList.add('in'); clearTimeout(nameT); nameT = setTimeout(() => name.classList.remove('in'), 1400);
      } }, h('span', {}, lab), h('small', {}, '×')));
    view.append(h('div', { class: 'vx-lens', role: 'radiogroup', 'aria-label': 'Lens' }, chips), name, h('span', { class: 'vx-brand' }, h('b', {}, cfg.brand), cfg.sub ? h('small', {}, cfg.sub) : null));
    /* pro readout row (tap a value to step it) */
    const pro = h('div', { class: 'vx-pro', hidden: true }, [['ISO', ['Auto', '100', '400', '1600']], ['S', ['Auto', '1/250', '1/60', '1/15']], ['EV', ['0', '+0.7', '-0.7', '+1.3']], ['WB', ['Auto', '5200K', '3800K', '6500K']], ['AF', ['Auto', 'MF']]].map(([k, vals]) => {
      let i = 0; const b = h('button', { type: 'button', 'aria-label': k }, h('small', {}, k), h('b', {}, vals[0]));
      b.onclick = () => { i = (i + 1) % vals.length; b.querySelector('b').textContent = vals[i]; fx('tap', 'select'); };
      return b;
    }));
    view.append(pro);
    /* extra modes: they shoot in photo mode with their own look; video and photo stay the app's own.
       cfg.modes lists the strip in order: [id, label] for an extra mode, [id] for the app's own photo/video */
    if (modes && cfg.modes) {
      const photoBtn = modes.querySelector('[data-m="photo"]'), videoBtn = modes.querySelector('[data-m="video"]');
      const setLook = id => {
        [...view.classList].filter(c => c.startsWith('vx-m-')).forEach(c => view.classList.remove(c));
        if (id) view.classList.add('vx-m-' + id);
        pro.hidden = id !== 'pro';
        modes.querySelectorAll('.vx-mode').forEach(b => b.classList.toggle('on', b.dataset.vm === id));
        if (photoBtn) photoBtn.classList.toggle('vx-dim', !!id);
      };
      cfg.modes.forEach(([id, label]) => {
        if (!label) { const b = id === 'photo' ? photoBtn : videoBtn; if (b) modes.append(b); return; }
        modes.append(h('button', { type: 'button', class: 'c2-mode vx-mode', 'data-vm': id, onclick: () => { if (photoBtn) photoBtn.click(); setLook(id); fx('tap', 'select'); } }, label));
      });
      [photoBtn, videoBtn].forEach(b => b && b.addEventListener('click', () => setLook(null)));
    }
    const lens = cfg.lenses[cfg.def];
    if (lens) requestAnimationFrame(() => zoomTo(lens[1]));
  }

  /* ---- overview: each card shows a live copy of its app (or the app's own icon on its colour) ---- */
  function recents(api, screen, rec, opts = {}) {
    const { $, $$, h } = api;
    if ($('.empty', rec)) return;
    $$('.rcard', rec).forEach(card => {
      const hd = $('header', card), nm = $('span', hd) ? $('span', hd).textContent : '';
      const id = Object.keys(api.APPS).find(k => api.APPS[k].name === nm);
      if (!id) return;
      card.setAttribute('aria-label', nm);
      const snap = $('.snap', card);
      const live = $(`.p-appview[data-app="${id}"]:not(.closing):not(.vx-thumb)`, screen);
      let v;
      if (live) {
        v = live.cloneNode(true);
        $$('iframe, video, canvas, audio', v).forEach(x => x.replaceWith(h('div', { style: { flex: '1', background: '#fff' } })));
        $$('[id]', v).forEach(x => x.removeAttribute('id'));
        v.classList.remove('opening', 'closing', 'zoomfx', 'zoomed');
        v.style.cssText = '';
      } else {
        v = h('section', { class: 'p-appview vx-ghost', 'data-app': id, style: { '--c': api.APPS[id].c } }, h('span', { class: 'vx-ghost-ic', html: api.ICON[id] || '' }));
      }
      v.classList.add('vx-thumb');
      v.removeAttribute('role'); v.setAttribute('aria-hidden', 'true'); v.inert = true;
      snap.replaceWith(h('div', { class: 'vx-snap' }, v));
      if (opts.icon) hd.insertAdjacentHTML('afterbegin', '');
    });
  }

  /* ---- a short message in the camera island (the shared shell's island element) ---- */
  function island(screen, icon, text, ms = 1900, cls = '') {
    const isl = screen.querySelector('.island'); if (!isl) return;
    isl.querySelector('.isl-ic').innerHTML = icon;
    isl.querySelector('.isl-txt').textContent = text;
    isl.className = 'island';
    void isl.offsetWidth;
    isl.classList.add('wide'); if (cls) cls.split(' ').forEach(c => isl.classList.add(c));
    clearTimeout(isl._t); isl._t = setTimeout(() => { isl.classList.remove('wide'); if (cls) cls.split(' ').forEach(c => isl.classList.remove(c)); }, ms);
  }

  /* ---- FLIP: animate elements from where they were to where they are now ---- */
  function flipMove(els, before, ms = 520, ease = 'cubic-bezier(.2,.9,.25,1.08)') {
    if (!motionOK()) return;
    els.forEach((el, i) => {
      const a = before[i], b = el.getBoundingClientRect();
      if (!a || !b.width) return;
      const dx = a.left - b.left, dy = a.top - b.top, sx = a.width / b.width, sy = a.height / b.height;
      if (Math.abs(dx) < .5 && Math.abs(dy) < .5 && Math.abs(sx - 1) < .01 && Math.abs(sy - 1) < .01) return;
      el.animate([{ transformOrigin: '0 0', transform: `translate(${dx}px, ${dy}px) scale(${sx}, ${sy})` }, { transformOrigin: '0 0', transform: 'none' }], { duration: ms, easing: ease });
    });
  }

  /* ---- one control centre per era: Phone.toggleCC and Phone.back go to the active era's own panel first ---- */
  const eras = {};
  function register(api, id, hooks) {
    eras[id] = hooks;
    if (window.__vx_wrapped) return;
    window.__vx_wrapped = true;
    const P = api.Phone, oCC = P.toggleCC, oBack = P.back;
    const cur = () => { const s = document.getElementById('phonestage'); if (!s || s.hidden) return null; const k = Object.keys(eras).find(x => s.classList.contains(x)); return k ? eras[k] : null; };
    P.toggleCC = function (show) { const e = cur(); if (e && e.toggleCC) return e.toggleCC(show); return oCC.apply(this, arguments); };
    P.back = function () { const e = cur(); if (e && e.back && e.back()) return; return oBack.apply(this, arguments); };
    document.addEventListener('keydown', ev => { if (ev.key !== 'Escape') return; const e = cur(); if (e && e.back && e.back()) ev.stopImmediatePropagation(); }, true);
  }

  window.ErrorOSVX = { register, motionOK, fx, track, eatClick, pull, lockSwipe, edgeBack, swipeAway, slider, level, flip, camera, recents, island, flipMove, local };
})();
