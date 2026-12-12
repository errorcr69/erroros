/* ErrorOS Liquid Glass for the newest phone eras (i2025, i2027; reusable by any era through ErrorOSGlass.apply).
   1. Lensing: an SVG displacement filter used as backdrop-filter bends what is behind a glass shape at its rim
      (with a slight red/green/blue fringe) while the centre stays clear. One small map per shape size, made once.
      Chromium only (feature-detected); other browsers and Smooth mode keep the plain frosted glass.
      Only small surfaces get it: dock, search pill, Control Centre modules, app-bar buttons, lock buttons, the tab bar.
   2. Specular rims, top-left and bottom-right, that follow the pointer and device tilt (--lx/--ly from app.js).
   3. Adaptive tint: glass over light content turns light with dark glyphs, over dark content dark with light glyphs.
   4. A floating tab bar capsule (Phone app) with a liquid selection blob that stretches between tabs and follows
      the finger; it shrinks to a small capsule while content scrolls down and grows back on scroll up.
   5. Pressing glass makes it glow from the touch point and swell like a droplet, then spring back.
   6. Scroll-edge fades under floating controls, menus that grow out of their button, a glass lock-screen clock,
      and a Home Screen icon style switch (Default, Clear, Tinted) in Settings.
   The desktop "Glass effects" engine (glassfx.js) and the Aurora sign-in reuse apply()/remove() for their surfaces. */
(() => {
  'use strict';
  const root = document.documentElement;
  const ua = navigator.userAgent;
  const OK = (() => { try { return CSS.supports('backdrop-filter', 'url(#a)') && /Chrome\/|Chromium\//.test(ua) && !/Firefox\//.test(ua); } catch (_) { return false; } })();
  if (OK) root.classList.add('lg-ok');
  const dpr = () => root.classList.toggle('lg-hidpi', (window.devicePixelRatio || 1) > 1.01);
  dpr(); try { matchMedia('(resolution: 1dppx)').addEventListener('change', dpr); } catch (_) { /* old */ } addEventListener('resize', dpr);
  const NS = 'http://www.w3.org/2000/svg';
  const ERAS = new Set(['i2025', 'i2027']);
  let SPR = 'cubic-bezier(.3,1.4,.4,1)';
  try { if (CSS.supports('animation-timing-function', 'linear(0, 1)')) { const z = .5, w = 11, wd = w * Math.sqrt(1 - z * z), p = []; for (let i = 0; i <= 48; i++) { const t = i / 48; p.push(i === 48 ? '1' : (1 - Math.exp(-z * w * t) * (Math.cos(wd * t) + z * w / wd * Math.sin(wd * t))).toFixed(4)); } SPR = `linear(${p.join(', ')})`; } } catch (_) { /* old */ }

  let A = null, stage = null, screen = null, id = '';
  const live = () => !!(stage && screen && screen.isConnected && ERAS.has(id) && stage.classList.contains(id));
  const calm = () => (A ? A.reduced() : false);
  const lite = () => root.classList.contains('perf-lite');

  /* ---------- the lens: displacement maps and filters ---------- */
  let defs = null; const made = new Map();
  function defsEl() {
    if (defs && defs.isConnected) return defs;
    const s = document.createElementNS(NS, 'svg');
    s.setAttribute('aria-hidden', 'true'); s.setAttribute('width', '0'); s.setAttribute('height', '0');
    s.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden;pointer-events:none';
    defs = document.createElementNS(NS, 'defs'); s.append(defs); document.body.append(s);
    made.clear();
    return defs;
  }
  /* big surfaces (desktop Start menus, the sign-in card) get a half-resolution map: the feImage scales it up smoothly,
     and building it costs a quarter of the main-thread time */
  function mapURL(w, h, r, band) {
    const q = w * h > 160000 ? 2 : 1, mw = Math.ceil(w / q), mh = Math.ceil(h / q);
    const c = document.createElement('canvas'); c.width = mw; c.height = mh;
    const g = c.getContext('2d'), im = g.createImageData(mw, mh), d = im.data;
    const hx = w / 2, hy = h / 2;
    for (let my = 0; my < mh; my++) for (let mx = 0; mx < mw; mx++) {
      const x = mx * q + (q - 1) / 2, y = my * q + (q - 1) / 2;
      const px = x + .5 - hx, py = y + .5 - hy, ax = Math.abs(px), ay = Math.abs(py);
      const qx = ax - (hx - r), qy = ay - (hy - r);
      let dist, nx, ny;
      if (qx > 0 && qy > 0) { const l = Math.hypot(qx, qy) || 1; dist = l - r; nx = qx / l; ny = qy / l; }
      else if (qx > qy) { dist = qx - r; nx = 1; ny = 0; } else { dist = qy - r; nx = 0; ny = 1; }
      const e = -dist, i = (my * mw + mx) * 4;
      let s = 0;
      if (e >= 0 && e < band) { const t = 1 - e / band; s = t * t * (3 - 2 * t) * .92 + t * t * t * .08; }
      /* sample from further in: the rim magnifies and bends what is behind it */
      const vx = -nx * Math.sign(px || 1) * s, vy = -ny * Math.sign(py || 1) * s;
      d[i] = 128 + Math.round(vx * 127); d[i + 1] = 128 + Math.round(vy * 127); d[i + 2] = 128; d[i + 3] = 255;
    }
    g.putImageData(im, 0, 0);
    return c.toDataURL();
  }
  /* k > 1 widens the bending rim and deepens it (big surfaces such as the Aurora sign-in card); 1 is the phone look */
  function filterFor(w, h, r, k = 1) {
    w = Math.max(8, Math.round(w / 2) * 2); h = Math.max(8, Math.round(h / 2) * 2); r = Math.min(Math.round(r), w / 2, h / 2);
    k = Math.max(.5, Math.min(3, +k || 1));
    const key = `${w}x${h}r${r}d${window.devicePixelRatio || 1}` + (k !== 1 ? `k${k}` : '');
    if (made.has(key)) return made.get(key);
    const band = Math.max(6, Math.min(26 * k, Math.min(w, h) * .34)), S = Math.round(Math.min(34 * k, band * 1.35));
    const fid = 'lg-' + key.replace(/\./g, '_');
    const el = document.createElementNS(NS, 'filter');
    el.setAttribute('id', fid);
    el.setAttribute('x', '0'); el.setAttribute('y', '0'); el.setAttribute('width', w); el.setAttribute('height', h);
    el.setAttribute('filterUnits', 'userSpaceOnUse'); el.setAttribute('primitiveUnits', 'userSpaceOnUse'); el.setAttribute('color-interpolation-filters', 'sRGB');
    const ch = (k, m, res) => `<feDisplacementMap in="SourceGraphic" in2="m" scale="${(S * k).toFixed(1)}" xChannelSelector="R" yChannelSelector="G" result="d${res}"/><feColorMatrix in="d${res}" type="matrix" values="${m} 0 0 0 1 0" result="${res}"/>`;
    el.innerHTML = `<feImage href="${mapURL(w, h, r, band)}" x="0" y="0" width="${w}" height="${h}" preserveAspectRatio="none" result="m"/>`
      + ch(1, '1 0 0 0 0 0 0 0 0 0 0 0 0 0 0', 'r') + ch(.92, '0 0 0 0 0 0 1 0 0 0 0 0 0 0 0', 'g') + ch(.84, '0 0 0 0 0 0 0 0 0 0 0 0 1 0 0', 'b')
      + '<feComposite in="r" in2="g" operator="arithmetic" k2="1" k3="1" result="rg"/><feComposite in="rg" in2="b" operator="arithmetic" k2="1" k3="1"/>';
    defsEl().append(el);
    made.set(key, fid);
    return fid;
  }
  const ro = typeof ResizeObserver === 'function' ? new ResizeObserver(es => es.forEach(e => lens(e.target))) : null;
  function lens(el) {
    if (!OK || !el.isConnected) return;
    const w = el.offsetWidth, h = el.offsetHeight; if (!w || !h) return;
    const cs = getComputedStyle(el); let r = parseFloat(cs.borderTopLeftRadius) || 0; if (/%/.test(cs.borderTopLeftRadius)) r = Math.min(w, h) / 2;
    el.style.setProperty('--lg-f', `url(#${filterFor(w, h, r, el.dataset.lgk || 1)})`);
  }
  /* make an element glass: lens + specular rims + droplet press.
     o.kind tags the surface (data-lg); o.spec === false skips the rim element (for elements that cannot hold children,
     or that draw their own rim); o.cls adds a class (the desktop glass engine marks its surfaces with it). */
  function apply(el, o = {}) {
    if (!el || el.dataset.lg) return el;
    el.dataset.lg = o.kind || '1';
    el.classList.add('lg');
    if (o.cls) el.classList.add(o.cls);
    if (o.k && o.k !== 1) el.dataset.lgk = o.k;
    if (o.spec !== false && !el.querySelector(':scope > .lg-spec')) el.append(Object.assign(document.createElement('span'), { className: 'lg-spec', ariaHidden: 'true' }));
    if (OK) { lens(el); if (ro) ro.observe(el); }
    return el;
  }
  /* undo apply(): used when a glass level is switched off (desktop eras, the Aurora card) */
  function remove(el, o = {}) {
    if (!el || !el.dataset.lg) return el;
    if (ro) ro.unobserve(el);
    delete el.dataset.lg; delete el.dataset.lgk;
    el.classList.remove('lg', 'lg-press');
    if (o.cls) el.classList.remove(o.cls);
    el.style.removeProperty('--lg-f');
    const sp = el.querySelector(':scope > .lg-spec'); if (sp) sp.remove();
    return el;
  }

  /* ---------- the droplet press: grows a little and glows from the touch point, then springs back ---------- */
  function press(e) {
    if (!live() || e.button > 0) return;
    if (e.target.closest('.p-app-ic, .ap-tab')) return;
    const el = e.target.closest('.lg'); if (!el || !screen.contains(el)) return;
    const r = el.getBoundingClientRect(), big = r.width > 200;
    el.style.setProperty('--px', ((e.clientX - r.left) / r.width * 100).toFixed(1) + '%');
    el.style.setProperty('--py', ((e.clientY - r.top) / r.height * 100).toFixed(1) + '%');
    el.classList.add('lg-press');
    if (calm()) return;
    const s = big ? 1.025 : el.dataset.lg === 'tab' ? 1.04 : 1.12;
    el._lgA && el._lgA.cancel();
    el._lgA = el.animate([{ scale: '1 1' }, { scale: `${(s + .02).toFixed(3)} ${(s - .03).toFixed(3)}`, offset: .55 }, { scale: `${s} ${s}` }], { duration: 230, easing: 'cubic-bezier(.2,.7,.3,1)', fill: 'forwards' });
    const up = () => {
      removeEventListener('pointerup', up, true); removeEventListener('pointercancel', up, true);
      el.classList.remove('lg-press');
      el._lgA && el._lgA.cancel();
      el._lgA = el.animate([{ scale: `${s} ${s}` }, { scale: '1 1' }], { duration: 560, easing: SPR });
    };
    addEventListener('pointerup', up, true); addEventListener('pointercancel', up, true);
  }

  /* ---------- adaptive tint ---------- */
  const lum = c => { const m = (c || '').match(/rgba?\(([\d.]+)[, ]+([\d.]+)[, ]+([\d.]+)(?:[, /]+([\d.]+))?/); if (!m) return null; if (m[4] != null && +m[4] < .4) return null; const f = v => { v /= 255; return v <= .04045 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }; return .2126 * f(+m[1]) + .7152 * f(+m[2]) + .0722 * f(+m[3]); };
  function bgUnder(el) { for (let x = el; x && x !== screen; x = x.parentElement) { const L = lum(getComputedStyle(x).backgroundColor); if (L != null) return L; } return 0; }
  function tintApp(v) {
    const body = v.querySelector('.p-appbody'); if (!body) return;
    const probe = body.querySelector('.ap-scroll, .settings, .notepad, .calc, .explorer, .browser, .term') || body;
    const L = bgUnder(probe);
    v.classList.toggle('lg-over-dark', L < .3);
    v.style.setProperty('--lg-bg', getComputedStyle(body).backgroundColor === 'rgba(0, 0, 0, 0)' ? (L < .3 ? '#000' : '#fff') : getComputedStyle(body).backgroundColor);
  }
  /* the wallpaper's brightness under the dock and the search pill */
  function tintHome() {
    const wall = screen.querySelector('.p-wall'); if (!wall) return;
    const m = getComputedStyle(wall).backgroundImage.match(/url\("?([^")]+)"?\)/); if (!m) return;
    /* a file:// page cannot read its own pixels (and the browser logs an error trying): both era wallpapers are dark there */
    if (location.protocol === 'file:' || !/^(https?:|\/|[^:]*$)/.test(m[1]) || /^https?:/.test(m[1]) && !m[1].startsWith(location.origin)) { stage.classList.remove('lg-wall-light'); return; }
    const img = new Image();
    img.onload = () => {
      try {
        const c = document.createElement('canvas'); c.width = 12; c.height = 24; const g = c.getContext('2d');
        g.drawImage(img, 0, 0, 12, 24);
        const px = g.getImageData(0, 16, 12, 8).data; let s = 0;
        for (let i = 0; i < px.length; i += 4) s += lum(`rgb(${px[i]},${px[i + 1]},${px[i + 2]})`);
        stage.classList.toggle('lg-wall-light', s / (px.length / 4) > .42);
      } catch (_) { /* a file:// page cannot read its own pixels: keep the dark default */ }
    };
    img.src = m[1];
  }

  /* ---------- the floating tab bar (Phone app) ---------- */
  function tabBar(v) {
    const nav = v.querySelector('.ap-tabs'); if (!nav || nav.dataset.lgtab) return;
    nav.dataset.lgtab = '1';
    apply(nav, { kind: 'tab' });
    const blob = Object.assign(document.createElement('span'), { className: 'lg-blob', ariaHidden: 'true' });
    const keep = () => { if (!nav.contains(blob)) nav.prepend(blob); if (!nav.querySelector(':scope > .lg-spec')) nav.append(Object.assign(document.createElement('span'), { className: 'lg-spec', ariaHidden: 'true' })); };
    let x = 0, w = 0, moving = false;
    const tabs = () => [...nav.querySelectorAll('.ap-tab')];
    const box = t => ({ x: t.offsetLeft, w: t.offsetWidth });
    const put = (nx, nw, stretch, instant) => {
      blob.style.transition = instant || calm() ? 'none' : '';
      blob.style.width = nw + 'px';
      blob.style.transform = `translateX(${nx.toFixed(1)}px) scaleX(${stretch.toFixed(3)})`;
      x = nx; w = nw;
    };
    const toSel = instant => {
      keep();
      const t = nav.querySelector('.ap-tab.on') || tabs()[0]; if (!t) return;
      const b = box(t), dist = Math.abs(b.x - x);
      if (!instant && !calm() && w && dist > 4) {
        /* stretch mid-way like a drop of liquid, then settle */
        blob.animate([{ transform: `translateX(${x}px) scaleX(1)` }, { transform: `translateX(${(x + b.x) / 2}px) scaleX(${(1 + Math.min(.6, dist / b.w * .35)).toFixed(3)})`, offset: .4 }, { transform: `translateX(${b.x}px) scaleX(1)` }], { duration: 520, easing: SPR });
      }
      put(b.x, b.w, 1, true);
    };
    new MutationObserver(() => { if (!moving) requestAnimationFrame(() => toSel(false)); }).observe(nav, { childList: true });
    requestAnimationFrame(() => toSel(true));
    /* drag along the bar: the blob follows the finger and stretches with speed; let go to pick that tab */
    nav.addEventListener('pointerdown', e => {
      if (e.button > 0) return;
      const t0 = e.target.closest('.ap-tab'); if (!t0) return;
      const nr = nav.getBoundingClientRect(), k = nav.offsetWidth / (nr.width || 1);
      let last = e.clientX, lt = performance.now(), dragged = false;
      const mv = ev => {
        const dx = ev.clientX - e.clientX; if (!dragged && Math.abs(dx) < 6) return;
        dragged = true; moving = true; nav.classList.add('lg-drag');
        const cx = (ev.clientX - nr.left) * k, v2 = (ev.clientX - last) / Math.max(8, performance.now() - lt); last = ev.clientX; lt = performance.now();
        const bw = box(t0).w, nx = Math.max(0, Math.min(nav.offsetWidth - bw, cx - bw / 2));
        put(nx, bw, 1 + Math.min(.45, Math.abs(v2) * .35), true);
      };
      const up = ev => {
        removeEventListener('pointermove', mv, true); removeEventListener('pointerup', up, true); removeEventListener('pointercancel', up, true);
        nav.classList.remove('lg-drag');
        if (!dragged) { moving = false; return; }
        const cx = (ev.clientX - nr.left) * k;
        const t = tabs().reduce((a, b) => Math.abs(b.offsetLeft + b.offsetWidth / 2 - cx) < Math.abs(a.offsetLeft + a.offsetWidth / 2 - cx) ? b : a, t0);
        moving = false;
        if (t.classList.contains('on')) toSel(false); else t.click();
        /* the browser's own click that ends the drag must not pick the tab under where it started */
        const eat = ce => { ce.stopPropagation(); ce.preventDefault(); removeEventListener('click', eat, true); };
        addEventListener('click', eat, true); setTimeout(() => removeEventListener('click', eat, true), 300);
      };
      addEventListener('pointermove', mv, true); addEventListener('pointerup', up, true); addEventListener('pointercancel', up, true);
    });
    /* minimise on scroll down, grow back on scroll up */
    let lastY = 0;
    v.addEventListener('scroll', e => {
      const s = e.target; if (!(s instanceof Element) || s === nav || !s.matches('.ap-scroll, .p-appbody, .ph-pane, .ph-pane *')) return;
      const y = s.scrollTop, d = y - lastY; lastY = y;
      if (Math.abs(d) < 3) return;
      nav.classList.toggle('lg-mini', d > 0 && y > 24);
    }, { capture: true, passive: true });
    nav.addEventListener('click', () => { if (nav.classList.contains('lg-mini')) nav.classList.remove('lg-mini'); }, true);
  }

  /* ---------- apps: floating glass controls, adaptive tint, scroll edges ---------- */
  function dressApp(d) {
    const v = d && d.el; if (!v || v.dataset.lgapp) return;
    v.dataset.lgapp = '1';
    v.querySelectorAll('.p-appbar .ab-back, .p-appbar .ab-more').forEach(b => apply(b));
    requestAnimationFrame(() => { if (!v.isConnected) return; tintApp(v); tabBar(v); });
    const body = v.querySelector('.p-appbody');
    if (body && body.querySelector('.ap-scroll, .settings, .explorer, .notepad') && !v.querySelector(':scope > .lg-edge')) v.append(Object.assign(document.createElement('div'), { className: 'lg-edge lg-top', ariaHidden: 'true' }), Object.assign(document.createElement('div'), { className: 'lg-edge lg-bot', ariaHidden: 'true' }));
    if (d.app === 'settings') settingsIcons(v);
  }
  /* Settings > Home Screen: Default / Clear / Tinted glass icons */
  function settingsIcons(v) {
    const st = v.querySelector('.settings'); if (!st || st.querySelector('.lg-iconset')) return;
    const cur = (A.store.get('lg.icons', 'default'));
    const opt = (k, label) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'lg-iopt' + (k === cur ? ' on' : ''); b.dataset.k = k; b.innerHTML = `<i class="lg-iprev lg-iprev-${k}"></i><span></span>`; b.lastChild.textContent = label; b.onclick = () => { setIcons(k); st.querySelectorAll('.lg-iopt').forEach(o => o.classList.toggle('on', o === b)); }; return b; };
    const card = document.createElement('section'); card.className = 'lg-iconset';
    const h = document.createElement('h3'); h.textContent = 'Home Screen icons';
    const row = document.createElement('div'); row.className = 'lg-irow'; row.append(opt('default', 'Default'), opt('clear', 'Clear'), opt('tinted', 'Tinted'));
    const p = document.createElement('p'); p.textContent = 'Clear and Tinted turn every app icon into layered glass over your wallpaper.';
    card.append(h, row, p);
    const field = st.querySelector('.i25-sfield, .i27-sfield');
    if (field) field.after(card); else st.prepend(card);
  }
  function setIcons(k) {
    A.store.set('lg.icons', k);
    document.body.classList.toggle('lg-icons-clear', k === 'clear');
    document.body.classList.toggle('lg-icons-tinted', k === 'tinted');
    document.body.classList.toggle('i25-clear-icons', k === 'clear' && id === 'i2025');
  }

  /* ---------- menus grow out of the button that opened them ---------- */
  let lastBtn = null;
  addEventListener('pointerdown', e => { if (live()) lastBtn = e.target.closest('.ab-more, .lg'); }, true);
  new MutationObserver(ms => {
    if (!live() || calm()) return;
    for (const m of ms) for (const n of m.addedNodes) {
      if (!(n instanceof Element) || !n.matches('.menu-list') || !lastBtn || !lastBtn.isConnected) continue;
      const r = lastBtn.getBoundingClientRect(), mr = n.getBoundingClientRect();
      const ox = r.left + r.width / 2 - mr.left, oy = r.top + r.height / 2 - mr.top;
      n.style.transformOrigin = `${ox}px ${oy}px`;
      n.animate([{ transform: `scale(${Math.max(.08, r.width / mr.width).toFixed(3)}, ${Math.max(.08, r.height / mr.height).toFixed(3)})`, opacity: .2, borderRadius: '999px' }, { transform: 'none', opacity: 1 }], { duration: 480, easing: SPR });
    }
  }).observe(document.body, { childList: true });

  /* ---------- the glass lock-screen clock: the digits refract the wallpaper ---------- */
  function glassClock() {
    const wall = screen.querySelector('.p-wall'), t = screen.querySelector('.p-lock-time'); if (!wall || !t) return;
    const cs = getComputedStyle(wall);
    stage.style.setProperty('--lg-wall', cs.backgroundImage);
    t.classList.add('lg-clock');
    if (!t.dataset.text) new MutationObserver(() => { t.dataset.text = t.textContent; }).observe(t, { childList: true, subtree: true, characterData: true });
    t.dataset.text = t.textContent;
  }

  function attach(api, era) {
    A = api; id = era.id; stage = document.getElementById('phonestage');
    const sc = stage && stage.querySelector('.screen'); if (!sc || sc.dataset.lg) return;
    sc.dataset.lg = '1'; screen = sc;
    stage.classList.add('lg-stage');
    stage.style.setProperty('--lg-spring', SPR);
    setIcons(A.store.get('lg.icons', 'default'));
    const q = s => [...screen.querySelectorAll(s)];
    q('.p-dock, .p-search, .p-lock-act, .i25-nc-act, .i27-nc-act, .i25-ccbtn, .i27-ccbtn, .p-cc .cc-mod, .iw-libsearch, .iw-jbtn').forEach(el => apply(el));
    screen.addEventListener('pointerdown', press, true);
    /* things that appear later (jiggle Done button, App Library search) */
    new MutationObserver(ms => { for (const m of ms) for (const n of m.addedNodes) if (n instanceof Element) n.querySelectorAll && n.querySelectorAll('.iw-jbtn').forEach(el => apply(el)); }).observe(screen, { childList: true });
    tintHome(); glassClock();
    screen.querySelectorAll('.p-appview').forEach(v => dressApp({ el: v, app: v.dataset.app }));
    if (!window.__lgOnce) { window.__lgOnce = true; document.addEventListener('deskera:phone-app', e => { if (live()) dressApp(e.detail); }); }
  }
  /* re-measure a glass surface now (after a layout change the ResizeObserver cannot see, e.g. a new border radius) */
  const relens = el => { if (el && el.dataset.lg) lens(el); };
  window.ErrorOSGlass = { attach, apply, remove, relens, filterFor, supported: OK };
})();
