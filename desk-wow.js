/* ErrorOS desk-wow: the signature feel of the Windows-style desktop eras (1995, 2001, 2007, 2015, 2021, 2027).
   Loaded after app.js. Uses window.ErrorOS only; every feature has a per-era flag in FEAT below and checks the
   running era inside each listener, so switching eras without a reload is safe.
   - Snap: corner quarters, a snap-layouts bar when a window is dragged to the top centre (2021/2027),
     Snap Assist thumbnails that fill the rest of the layout, Win+Arrow snapping.
   - Alt+Tab (and Alt+` where the OS keeps Alt+Tab) with live thumbnails; classic icon grid in 1995/2001.
   - Task View with virtual desktops (add, switch, close, move windows by drag or right-click).
   - Win key / Ctrl+Esc for Start, Win+D/M/E/L/I/A/N/S/Tab, Ctrl+Win+Left/Right/D/F4. In fullscreen the
     Keyboard Lock API keeps these keys inside the page where the browser allows it.
   - Taskbar thumbnail previews on hover (2015/2021/2027).
   - Lock screen and sign-in (avatar, password, Welcome spinner) on boot and Win+L (2015/2021; sign-in under the 2027 lock).
     With the Aurora sign-in style (default) these open aurora.js instead (loaded on first use; classic is the fallback).
   - Toasts become balloon tips in 2001/2007.
   - Desktop: rubber-band selection, draggable icons (saved per era), Ctrl/Shift-click.
   - 2007: Flip 3D on Win+Tab (or Ctrl+Win+Tab), Aero Shake (also 2015). */
(() => {
  const A = window.ErrorOS; if (!A) return;
  const { $, $$ } = A;
  const WIN = ['1995', '2001', '2007', '2015', '2021', '2027'];
  const FEAT = {
    snapCorners: ['2015', '2021', '2027'], snapBar: ['2021', '2027'], snapAssist: ['2015', '2021', '2027'], winArrows: ['2007', '2015', '2021', '2027'],
    quarters: ['2015', '2021', '2027'], altTab: WIN, taskView: ['2015', '2021', '2027'], desks: ['2015', '2021', '2027'], flip3d: ['2007'],
    winKeys: WIN, taskThumbs: ['2015', '2021', '2027'], lock: ['2015', '2021'], signinUnder: ['2027'], balloons: ['2001', '2007'],
    deskIcons: WIN, shake: ['2007', '2015'],
    // title-bar system menu drawn here (1995, 2001 and 2027 draw their own); Alt+F4 / Alt+Space; edge resize; Win+X; Shut Down dialog
    sysMenu: ['2007', '2015', '2021'], altKeys: WIN, edgeResize: WIN, winX: ['2015', '2021', '2027'], sdDialog: ['2007', '2015', '2021', '2027'],
  };
  /* Linux-style eras (linux.js draws their shells; they share these window-manager features) */
  const LX = ['l2008', 'l2026g', 'l2026k'];
  [['snapCorners', 'l2026k'], ['quarters', 'l2026k'], ['winArrows', 'l2026g', 'l2026k'], ['altTab', ...LX], ['desks', ...LX], ['winKeys', ...LX], ['taskThumbs', 'l2026k'], ['deskIcons', 'l2008', 'l2026k']]
    .forEach(([f, ...ids]) => { FEAT[f] = [...FEAT[f], ...ids]; });
  const eraId = () => { const m = /\bera-(\d{4}|l20\d\d[a-z]?)\b/.exec(document.body.className); return m && !$('#desktop').hidden ? m[1] : null; };
  const has = f => { const id = eraId(); return !!id && FEAT[f].includes(id); };
  const calm = () => A.reduced() || document.body.classList.contains('no-motion') || document.documentElement.classList.contains('perf-lite');
  const sfx = n => { try { window.ErrorOSSfx && window.ErrorOSSfx.play(n); } catch { /* sound is optional */ } };
  const mk = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
  const D = () => A.Desk;
  const layer = () => $('#windows');
  const X = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 4l8 8M12 4l-8 8" stroke="currentColor" stroke-width="1.3" fill="none" stroke-linecap="round"/></svg>';
  const LAYOUTS = [[[0, 0, .5, 1], [.5, 0, .5, 1]], [[0, 0, .66, 1], [.66, 0, .34, 1]], [[0, 0, .33, 1], [.33, 0, .34, 1], [.67, 0, .33, 1]], [[0, 0, .5, .5], [.5, 0, .5, .5], [0, .5, .5, .5], [.5, .5, .5, .5]]];

  /* ---------------------------------------------------------------- virtual desktops (state) */
  const VD = { desks: ['Desktop 1'], cur: 0, era: null };
  const deskOf = w => +(w.el.dataset.desk || 0);
  function vdReset() { const id = eraId(); if (VD.era !== id) { VD.era = id; VD.desks = ['Desktop 1']; VD.cur = 0; } }
  const winsHere = () => [...D().wins.values()].filter(w => deskOf(w) === VD.cur);
  function applyDesks() {
    D().wins.forEach(w => { const off = deskOf(w) !== VD.cur; w.el.classList.toggle('wow-off', off); w.btn.classList.toggle('wow-off', off); });
    const pins = $$('#dock-pins .pin');
    pins.forEach(p => { const mine = winsHere().filter(w => w.app === p.dataset.app); p.classList.toggle('running', mine.length > 0); p.classList.toggle('multi', mine.length > 1); });
  }
  function switchDesk(i, dir) {
    if (i < 0 || i >= VD.desks.length || i === VD.cur) return;
    const from = VD.cur; VD.cur = i; applyDesks();
    const top = winsHere().filter(w => !w.min).sort((a, b) => b.el.style.zIndex - a.el.style.zIndex)[0];
    if (top) D().focus(top.id); else D().wins.forEach(w => { w.el.classList.remove('active'); w.btn.classList.remove('active'); });
    if (!calm()) { const l = layer(); l.classList.remove('wow-slide-l', 'wow-slide-r'); void l.offsetWidth; l.classList.add((dir || (i > from ? 1 : -1)) > 0 ? 'wow-slide-l' : 'wow-slide-r'); setTimeout(() => l.classList.remove('wow-slide-l', 'wow-slide-r'), 400); }
    const tag = mk('div', 'wow-desk-tag', ''); tag.textContent = VD.desks[i]; $('#desktop').append(tag); setTimeout(() => tag.remove(), 1100);
  }
  function addDesk() { VD.desks.push('Desktop ' + (VD.desks.length + 1)); }
  function closeDesk(i) {
    if (VD.desks.length < 2) return;
    const to = i > 0 ? i - 1 : 0;
    D().wins.forEach(w => { const d = deskOf(w); if (d === i) w.el.dataset.desk = to === i ? 0 : (to > i ? to - 1 : to); else if (d > i) w.el.dataset.desk = d - 1; });
    VD.desks.splice(i, 1); VD.desks = VD.desks.map((n, k) => /^Desktop \d+$/.test(n) ? 'Desktop ' + (k + 1) : n);
    if (VD.cur >= i && VD.cur > 0) VD.cur--;
    applyDesks();
  }
  function moveTo(w, i) { if (i === VD.desks.length) addDesk(); w.el.dataset.desk = i; applyDesks(); }
  document.addEventListener('deskera:window', e => { vdReset(); if (e.detail && e.detail.el) { e.detail.el.dataset.desk = VD.cur; if (has('desks') && VD.desks.length > 1) applyDesks(); } });
  // pins jump to the desktop that holds the app's window, like the real taskbar
  document.addEventListener('click', e => {
    const p = e.target.closest && e.target.closest('#dock-pins .pin'); if (!p || !has('desks') || VD.desks.length < 2) return;
    const list = [...D().wins.values()].filter(w => w.app === p.dataset.app);
    if (list.length && !list.some(w => deskOf(w) === VD.cur)) switchDesk(deskOf(list[list.length - 1]));
    else if (list.length) { const here = list.filter(w => deskOf(w) === VD.cur); if (here.length && list[list.length - 1] !== here[here.length - 1]) { e.stopPropagation(); const w = here[here.length - 1]; if (w.min) D().restore(w.id); else if (w.el.classList.contains('active')) D().minimize(w.id); else D().focus(w.id); } }
  }, true);

  /* ---------------------------------------------------------------- live window thumbnail */
  function thumb(w, maxW, maxH) {
    const L = layer(), max = w.el.classList.contains('maximized');
    const ew = max ? L.clientWidth : (parseFloat(w.el.style.width) || w.el.offsetWidth || 500);
    const eh = max ? L.clientHeight : (parseFloat(w.el.style.height) || w.el.offsetHeight || 360);
    const s = Math.min(maxW / ew, maxH / eh);
    const wrap = mk('div', 'wow-thumb'); wrap.style.width = Math.round(ew * s) + 'px'; wrap.style.height = Math.round(eh * s) + 'px';
    const c = w.el.cloneNode(true);
    c.removeAttribute('id'); $$('[id]', c).forEach(n => n.removeAttribute('id'));
    $$('iframe, video, audio, script', c).forEach(n => n.replaceWith(mk('div', 'wow-thumb-page')));
    const cv = $$('canvas', w.el); $$('canvas', c).forEach((n, j) => { try { const im = new Image(); im.src = cv[j].toDataURL(); im.style.cssText = 'width:100%;height:100%;display:block'; n.replaceWith(im); } catch { /* tainted */ } });
    const ta = $$('textarea', w.el); $$('textarea', c).forEach((n, j) => { n.textContent = ta[j] ? ta[j].value : ''; });
    c.hidden = false; c.classList.remove('maximized', 'minimizing', 'restoring', 'closing', 'geo', 'dragging', 'wow-off', 'w7-keep');
    c.classList.add('active');
    c.style.cssText += `;position:absolute;left:0;top:0;right:auto;bottom:auto;margin:0;width:${ew}px;height:${eh}px;transform:scale(${s});transform-origin:0 0;animation:none;transition:none;z-index:auto;`;
    c.setAttribute('aria-hidden', 'true'); c.inert = true;
    wrap.append(c);
    return wrap;
  }
  const order = list => list.slice().sort((a, b) => (a.min - b.min) || (b.el.style.zIndex - a.el.style.zIndex));
  const bring = w => { if (w.min) D().restore(w.id); else D().focus(w.id); };
  const appIcon = w => A.ICON[w.app] || '';

  /* ---------------------------------------------------------------- snap: zones, top bar, assist */
  let bar = null, barHot = null, dragWin = null;
  window.ErrorOSSnapZone = (x, y, W, H, era) => {
    const id = era && era.id; if (!id || !FEAT.snapCorners.includes(id)) return undefined;
    if (bar && bar.classList.contains('open') && barHot) return null;
    const e = 6, c = Math.min(110, H * .14), Lft = x <= e, Rgt = x >= innerWidth - e;
    if ((Lft || Rgt) && y <= c) return { x: Lft ? 0 : W / 2, y: 0, w: W / 2, h: H / 2 };
    if ((Lft || Rgt) && y >= H - c) return { x: Lft ? 0 : W / 2, y: H / 2, w: W / 2, h: H / 2 };
    if (y <= e && (x <= c || x >= innerWidth - c)) return { x: x <= c ? 0 : W / 2, y: 0, w: W / 2, h: H / 2 };
    return undefined;
  };
  function showBar(open) {
    if (!bar) {
      bar = mk('div', 'wow-snapbar'); bar.setAttribute('aria-hidden', 'true');
      bar.append(...LAYOUTS.map(L => { const g = mk('div', 'wow-sb-lay'); L.forEach(z => { const b = mk('i', 'wow-sb-z'); b._z = z; b.style.cssText = `left:${z[0] * 100}%;top:${z[1] * 100}%;width:${z[2] * 100}%;height:${z[3] * 100}%`; g.append(b); }); return g; }));
      $('#desktop').append(bar);
    }
    bar.hidden = false; bar.classList.toggle('open', !!open);
  }
  function hideBar() { if (bar) { bar.hidden = true; bar.classList.remove('open'); } barHot = null; }
  document.addEventListener('pointermove', e => {
    const w = e.buttons === 1 && $('#windows > .window.dragging');
    if (!w) { if (bar && !bar.hidden) hideBar(); dragWin = null; return; }
    dragWin = w;
    shakeTrack(e, w);
    if (!has('snapBar')) return;
    const near = e.clientY < 56 && Math.abs(e.clientX - innerWidth / 2) < 260;
    if (!bar || bar.hidden) { if (e.clientY < 120 && Math.abs(e.clientX - innerWidth / 2) < 320) showBar(false); else return; }
    if (e.clientY > 160 || Math.abs(e.clientX - innerWidth / 2) > 420) return hideBar();
    if (near && !bar.classList.contains('open')) showBar(true);
    if (!bar.classList.contains('open')) return;
    if (e.clientY > 150) { bar.classList.remove('open'); barHot = null; $('#snap-preview').hidden = true; return; }
    let hot = null;
    $$('.wow-sb-z', bar).forEach(z => { const r = z.getBoundingClientRect(); const on = e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom; z.classList.toggle('hot', on); if (on) hot = z; });
    if (hot !== barHot) {
      barHot = hot; const p = $('#snap-preview');
      if (hot) { const L = layer(), lr = L.getBoundingClientRect(), [zx, zy, zw, zh] = hot._z; Object.assign(p.style, { left: lr.left + zx * L.clientWidth + 'px', top: lr.top + zy * L.clientHeight + 'px', width: zw * L.clientWidth + 'px', height: zh * L.clientHeight + 'px' }); p.hidden = false; }
      else p.hidden = true;
    }
  }, { passive: true });
  document.addEventListener('pointerup', () => {
    const z = barHot && barHot._z, el = dragWin; hideBar(); dragWin = null; shakeReset();
    if (!z || !el) return;
    const w = [...D().wins.values()].find(x => x.el === el); if (!w) return;
    $('#snap-preview').hidden = true;
    const L = layer(); D().setRect(w, { x: z[0] * L.clientWidth, y: z[1] * L.clientHeight, w: z[2] * L.clientWidth, h: z[3] * L.clientHeight }, true);
  });

  // Snap Assist: after a snap, the rest of the layout offers the other windows
  let assist = null, queue = null, assisting = false;
  function endAssist() { if (assist) { assist.remove(); assist = null; } queue = null; document.removeEventListener('pointerdown', assistOff, true); }
  function assistOff(e) { if (assist && !assist.contains(e.target)) endAssist(); }
  document.addEventListener('erroros:snap', e => {
    if (!has('snapAssist')) return;
    const L = layer(), W = L.clientWidth, H = L.clientHeight, r = e.detail.rect, me = D().wins.get(e.detail.id);
    if (!me) return;
    let rest;
    if (assisting && queue) rest = queue;
    else {
      endAssist(); $$('.wow-assisted').forEach(x => x.classList.remove('wow-assisted'));
      const f = [r.x / W, r.y / H, r.w / W, r.h / H], near = z => z.every((v, i) => Math.abs(v - f[i]) < .03);
      const lay = LAYOUTS.find(Lz => Lz.some(near)); if (!lay) return;
      rest = lay.filter(z => !near(z));
    }
    assisting = false;
    const used = new Set([me.el, ...$$('#windows > .window.wow-assisted')]);
    me.el.classList.add('wow-assisted');
    const others = order(winsHere().filter(w => !used.has(w.el)));
    if (!rest.length || !others.length) { endAssist(); $$('.wow-assisted').forEach(x => x.classList.remove('wow-assisted')); return; }
    const [z, ...more] = rest; queue = more;
    if (assist) assist.remove();
    const lr = L.getBoundingClientRect();
    assist = mk('div', 'wow-assist'); assist.setAttribute('role', 'listbox'); assist.setAttribute('aria-label', 'Snap assist: pick a window for this space');
    assist.style.cssText = `left:${lr.left + z[0] * W}px;top:${lr.top + z[1] * H}px;width:${z[2] * W}px;height:${z[3] * H}px`;
    const grid = mk('div', 'wow-as-grid'); assist.append(grid);
    const tw = Math.max(110, Math.min(240, z[2] * W / Math.min(3, others.length) - 40)), th = Math.max(70, Math.min(150, z[3] * H / Math.ceil(others.length / 3) - 70));
    others.forEach((w, i) => {
      const b = mk('button', 'wow-as-card'); b.type = 'button'; b.setAttribute('role', 'option');
      const hd = mk('header', '', appIcon(w)); const t = mk('span'); t.textContent = w.title.textContent; hd.append(t);
      b.append(hd, thumb(w, tw, th)); b.style.setProperty('--i', i);
      b.onclick = () => { const q = queue; endAssist(); queue = q; assisting = true; if (w.min) D().restore(w.id); D().setRect(w, { x: z[0] * W, y: z[1] * H, w: z[2] * W, h: z[3] * H }, true); };
      grid.append(b);
    });
    $('#desktop').append(assist);
    setTimeout(() => { document.addEventListener('pointerdown', assistOff, true); const f = $('.wow-as-card', assist); if (f && matchMedia('(pointer: fine)').matches) f.focus({ preventScroll: true }); }, 0);
  });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && assist) { endAssist(); $$('.wow-assisted').forEach(x => x.classList.remove('wow-assisted')); } });

  /* Win+Arrow */
  function arrowSnap(key) {
    const w = topWin(); if (!w) return;
    const el = w.el, L = layer(), W = L.clientWidth, H = L.clientHeight;
    const snapped = el.classList.contains('snapped'), maxd = el.classList.contains('maximized');
    let st = snapped ? (el.dataset.wowSnap || '') : '';
    const col = st.replace(/[TB]/g, ''), row = st.replace(/[LR]/g, '');
    const quarters = has('quarters');
    const put = (c, r) => { el.dataset.wowSnap = c + r; D().setRect(w, { x: c === 'R' ? W / 2 : 0, y: r === 'B' ? H / 2 : 0, w: W / 2, h: r ? H / 2 : H }, true); };
    const restore = () => { if (snapped) D().toggleMax(w.id); else if (maxd) D().toggleMax(w.id); delete el.dataset.wowSnap; };
    if (key === 'ArrowLeft') { if (maxd) D().toggleMax(w.id); if (col === 'L') put('R', row); else if (col === 'R') restore(); else put('L', ''); }
    else if (key === 'ArrowRight') { if (maxd) D().toggleMax(w.id); if (col === 'R') put('L', row); else if (col === 'L') restore(); else put('R', ''); }
    else if (key === 'ArrowUp') { if (col && row === 'B') put(col, ''); else if (col && !row && quarters) put(col, 'T'); else if (!maxd) { if (snapped) restore(); D().toggleMax(w.id); } }
    else if (key === 'ArrowDown') { if (maxd) D().toggleMax(w.id); else if (col && row === 'T') put(col, ''); else if (col && !row && quarters) put(col, 'B'); else if (snapped) restore(); else D().minimize(w.id); }
  }
  function topWin() { return winsHere().filter(w => !w.min).sort((a, b) => b.el.style.zIndex - a.el.style.zIndex)[0]; }

  /* ---------------------------------------------------------------- Alt+Tab */
  let sw = null, swI = 0, swList = [], swT = 0;
  function swOpen(back) {
    swList = order(winsHere());
    if (!swList.length) return false;
    swI = swList.length > 1 ? (back ? swList.length - 1 : 1) : 0;
    clearTimeout(swT);
    swT = setTimeout(swRender, 120); // a quick Alt+Tab tap just flips windows, as on the real thing
    return true;
  }
  function swRender() {
    if (sw) sw.remove();
    const id = eraId(), classic = id === '1995' || id === '2001';
    sw = mk('div', 'wow-switch wow-sw-' + id); sw.setAttribute('role', 'listbox'); sw.setAttribute('aria-label', 'Switch windows');
    const row = mk('div', 'wow-sw-row'); sw.append(row);
    const n = swList.length, tw = Math.max(120, Math.min(classic ? 32 : 230, (innerWidth - 120) / Math.min(n, 5) - 24)), th = Math.round(tw * .62);
    swList.forEach((w, i) => {
      const b = mk('button', 'wow-sw-card'); b.type = 'button'; b.setAttribute('role', 'option');
      if (classic) b.innerHTML = `<span class="wow-sw-ic">${appIcon(w)}</span>`;
      else {
        const hd = mk('header', '', appIcon(w)); const t = mk('span'); t.textContent = w.title.textContent; hd.append(t);
        const x = mk('span', 'wow-sw-x', X); x.setAttribute('aria-label', 'Close'); x.onclick = ev => { ev.stopPropagation(); D().wins.has(w.id) && $('.wbtn.close', w.el).click(); swList = swList.filter(v => v !== w); if (!swList.length) return swClose(); swI = Math.min(swI, swList.length - 1); swRender(); };
        hd.append(x); b.append(hd, thumb(w, tw, th));
      }
      b.setAttribute('aria-label', w.title.textContent);
      b.onpointerenter = ev => { if (ev.pointerType === 'mouse') { swI = i; swMark(); } };
      b.onclick = () => { swI = i; swCommit(); };
      row.append(b);
    });
    if (classic) sw.append(mk('div', 'wow-sw-cap'));
    sw.addEventListener('pointerdown', e => { if (e.target === sw) swClose(); });
    $('#desktop').append(sw); swMark();
  }
  function swMark() {
    if (!sw) return;
    $$('.wow-sw-card', sw).forEach((b, i) => { b.classList.toggle('sel', i === swI); b.setAttribute('aria-selected', i === swI); });
    const cap = $('.wow-sw-cap', sw); if (cap && swList[swI]) cap.textContent = swList[swI].title.textContent;
  }
  function swStep(d) { if (!swList.length) return; swI = (swI + d + swList.length) % swList.length; swMark(); }
  function swCommit() { clearTimeout(swT); const w = swList[swI]; swClose(); if (w && D().wins.has(w.id)) bring(w); }
  function swClose() { clearTimeout(swT); if (sw) sw.remove(); sw = null; swList = []; }
  const swOn = () => swList.length > 0;

  /* ---------------------------------------------------------------- Flip 3D (2007) */
  let flip = null, flipList = [], flipSticky = false;
  function flipOpen(sticky) {
    flipList = order(winsHere()); flipSticky = sticky;
    D().closeFlyouts(); A.Menu.closeAll();
    flip = mk('div', 'wow-flip'); flip.setAttribute('role', 'listbox'); flip.setAttribute('aria-label', 'Flip 3D: Tab or scroll to flip, Enter to pick');
    const stage = mk('div', 'wow-flip-stage'); flip.append(stage);
    const L = layer(), mw = L.clientWidth * .52, mh = L.clientHeight * .58;
    const cards = flipList.map(w => { const c = mk('button', 'wow-flip-card'); c.type = 'button'; c.append(thumb(w, mw, mh)); c._w = w; c.onclick = () => flipPick(w); c.setAttribute('aria-label', w.title.textContent); return c; });
    const desk = mk('button', 'wow-flip-card wow-flip-desk'); desk.type = 'button'; desk.setAttribute('aria-label', 'Desktop');
    desk.style.width = mw + 'px'; desk.style.height = mh * .8 + 'px'; desk._w = null; desk.onclick = () => flipPick(null);
    stage.append(...cards, desk);
    flip._cards = [...cards, desk];
    flip.addEventListener('wheel', e => { e.preventDefault(); flipStep(e.deltaY > 0 ? 1 : -1); }, { passive: false });
    flip.addEventListener('pointerdown', e => { if (e.target === flip || e.target === stage) flipClose(); });
    $$('#windows > .window').forEach(x => x.classList.add('wow-flip-hide'));
    $('#desktop').append(flip); flipLay();
  }
  function flipLay() {
    if (!flip) return;
    flip._cards.forEach((c, i) => {
      c.style.zIndex = 100 - i;
      c.style.transform = `translate(-50%, -50%) translate3d(${-160 + i * 120}px, ${60 - i * 80}px, ${-i * 260}px) rotateY(28deg)`;
      c.style.opacity = i > 7 ? 0 : 1; c.classList.toggle('sel', i === 0);
    });
  }
  function flipStep(d) { if (!flip) return; const c = flip._cards; if (d > 0) c.push(c.shift()); else c.unshift(c.pop()); flipLay(); sfx('tap'); }
  function flipPick(w) { flipClose(); if (w === null) { if (!D().wins.size) return; D().showDesktop(); } else if (w && D().wins.has(w.id)) bring(w); }
  function flipCommit() { if (flip) flipPick(flip._cards[0]._w); }
  function flipClose() { if (flip) flip.remove(); flip = null; $$('.wow-flip-hide').forEach(x => x.classList.remove('wow-flip-hide')); }

  /* ---------------------------------------------------------------- Aero Shake */
  let sh = null;
  function shakeReset() { sh = null; }
  function shakeTrack(e, el) {
    if (!has('shake')) return;
    const t = performance.now();
    if (!sh || sh.el !== el) sh = { el, x: e.clientX, dir: 0, n: 0, t, ext: e.clientX };
    const dx = e.clientX - sh.ext, dir = Math.sign(dx);
    if (Math.abs(dx) > 28) {
      if (dir && dir !== sh.dir) { sh.n = t - sh.t < 260 ? sh.n + 1 : 1; sh.t = t; sh.dir = dir; }
      sh.ext = e.clientX;
      if (sh.n >= 5) { sh.n = 0; doShake(el); }
    } else if ((dir > 0 && e.clientX > sh.ext && sh.dir > 0) || (dir < 0 && e.clientX < sh.ext && sh.dir < 0)) sh.ext = e.clientX;
  }
  let shook = null;
  function doShake(el) {
    const me = [...D().wins.values()].find(w => w.el === el); if (!me) return;
    if (shook && shook.me === me.id) { shook.ids.forEach(id => D().wins.has(id) && D().restore(id)); shook = null; D().focus(me.id); return; }
    const ids = winsHere().filter(w => w !== me && !w.min).map(w => w.id); if (!ids.length) return;
    ids.forEach(id => D().minimize(id)); shook = { me: me.id, ids }; D().focus(me.id);
  }

  /* ---------------------------------------------------------------- Task View: live thumbnails and desktops */
  function dressTaskView() {
    const tv = $('#taskview'); if (tv.hidden || !has('taskView')) return;
    vdReset();
    const list = [...D().wins.values()], cards = $$('.tv-card', tv);
    cards.forEach((c, i) => {
      const w = list[i]; if (!w) return;
      const off = has('desks') && deskOf(w) !== VD.cur; c.classList.toggle('wow-off', off);
      const th = $('.tv-thumb', c);
      if (th && !th.classList.contains('x27-live') && !th.classList.contains('wow-live')) { th.classList.add('wow-live'); th.replaceChildren(thumb(w, 264, 150)); th.inert = true; }
      if (!has('desks')) return;
      c.draggable = true;
      c.ondragstart = ev => { ev.dataTransfer.setData('text/plain', w.id); ev.dataTransfer.effectAllowed = 'move'; c.classList.add('wow-dragging'); };
      c.ondragend = () => c.classList.remove('wow-dragging');
      c.oncontextmenu = ev => {
        ev.preventDefault(); ev.stopPropagation();
        A.Menu.open([{ label: 'Move to', sub: [...VD.desks.map((n, k) => ({ label: n, disabled: k === deskOf(w), act: () => { moveTo(w, k); dressTaskView(); } })), { sep: true }, { label: 'New desktop', act: () => { moveTo(w, VD.desks.length); dressTaskView(); } }] },
          { sep: true }, { label: 'Close', act: () => { $('.wbtn.close', w.el).click(); } }], ev.clientX, ev.clientY, { cls: 'ctx' });
      };
    });
    const vis = cards.filter(c => !c.classList.contains('wow-off')).length;
    let empty = $('.wow-tv-empty', tv);
    const cardsBox = $('.tv-cards', tv);
    if (cardsBox && !vis) { if (!empty) { empty = mk('p', 'tv-empty wow-tv-empty'); empty.textContent = 'No open windows on this desktop'; cardsBox.append(empty); } } else if (empty) empty.remove();
    if (!has('desks')) return;
    const strip = $('.tv-desks', tv); if (!strip) return;
    const id = eraId();
    strip.classList.add('wow-desks');
    strip.replaceChildren(...VD.desks.map((n, k) => {
      const b = mk('button', 'tv-desk' + (k === VD.cur ? ' on' : '')); b.type = 'button';
      const mini = mk('span', 'tv-mini wow-mini');
      [...D().wins.values()].filter(w => deskOf(w) === k && !w.min).slice(0, 4).forEach((w, j) => { const r = mk('i'); r.style.setProperty('--j', j); mini.append(r); });
      const lab = mk('span', 'wow-dname'); lab.textContent = n;
      b.append(mini, lab);
      if (VD.desks.length > 1) { const x = mk('span', 'wow-dx', X); x.setAttribute('role', 'button'); x.setAttribute('aria-label', 'Close ' + n); x.onclick = ev => { ev.stopPropagation(); closeDesk(k); dressTaskView(); }; b.append(x); }
      b.onclick = () => { if (k === VD.cur) return D().closeFlyouts(); switchDesk(k); D().closeFlyouts(); };
      b.ondragover = ev => { ev.preventDefault(); b.classList.add('wow-drop'); };
      b.ondragleave = () => b.classList.remove('wow-drop');
      b.ondrop = ev => { ev.preventDefault(); b.classList.remove('wow-drop'); const w = D().wins.get(ev.dataTransfer.getData('text/plain')); if (w) { moveTo(w, k); dressTaskView(); } };
      return b;
    }), (() => {
      const b = mk('button', 'tv-desk tv-new'); b.type = 'button';
      b.append(mk('span', 'tv-mini', '+'), Object.assign(mk('span', 'wow-dname'), { textContent: 'New desktop' }));
      b.onclick = () => { addDesk(); dressTaskView(); };
      b.ondragover = ev => { ev.preventDefault(); b.classList.add('wow-drop'); };
      b.ondragleave = () => b.classList.remove('wow-drop');
      b.ondrop = ev => { ev.preventDefault(); const w = D().wins.get(ev.dataTransfer.getData('text/plain')); if (w) { moveTo(w, VD.desks.length); dressTaskView(); } };
      return b;
    })());
    void id;
  }
  new MutationObserver(() => requestAnimationFrame(dressTaskView)).observe($('#taskview'), { childList: true, attributes: true, attributeFilter: ['hidden'] });

  /* ---------------------------------------------------------------- taskbar thumbnails */
  let tt = null, ttFor = null, ttShow = 0, ttHide = 0;
  function ttClose() { clearTimeout(ttShow); clearTimeout(ttHide); if (tt) tt.remove(); tt = null; ttFor = null; }
  function ttOpen(b) {
    const app = b.dataset.app;
    const list = b.classList.contains('task') ? [...D().wins.values()].filter(w => w.btn === b) : winsHere().filter(w => w.app === app);
    if (!list.length) return;
    if (tt) tt.remove();
    ttFor = b; tt = mk('div', 'wow-tt wow-tt-' + eraId()); tt.setAttribute('role', 'menu');
    list.forEach(w => {
      const c = mk('button', 'wow-tt-card' + (w.el.classList.contains('active') && !w.min ? ' on' : '')); c.type = 'button'; c.setAttribute('role', 'menuitem');
      const hd = mk('header', '', appIcon(w)); const t = mk('span'); t.textContent = w.title.textContent; hd.append(t);
      const x = mk('span', 'wow-tt-x', X); x.setAttribute('role', 'button'); x.setAttribute('aria-label', 'Close window');
      x.onclick = ev => { ev.stopPropagation(); $('.wbtn.close', w.el).click(); c.remove(); if (!$('.wow-tt-card', tt)) ttClose(); };
      hd.append(x); c.append(hd, thumb(w, 200, 118));
      c.onclick = () => { ttClose(); bring(w); };
      tt.append(c);
    });
    tt.addEventListener('pointerenter', () => clearTimeout(ttHide));
    tt.addEventListener('pointerleave', () => { ttHide = setTimeout(ttClose, 260); });
    document.body.append(tt);
    const r = b.getBoundingClientRect(), w = tt.offsetWidth, h = tt.offsetHeight;
    tt.style.left = Math.max(6, Math.min(innerWidth - w - 6, r.left + r.width / 2 - w / 2)) + 'px';
    tt.style.top = Math.max(6, r.top - h - 10) + 'px';
  }
  $('#taskbar').addEventListener('pointerover', e => {
    if (e.pointerType !== 'mouse' || !has('taskThumbs')) return;
    const b = e.target.closest('#dock-pins .pin.running, #tasks .task'); if (!b) return;
    clearTimeout(ttHide);
    if (b === ttFor && tt) return;
    clearTimeout(ttShow); ttShow = setTimeout(() => ttOpen(b), tt ? 60 : 420);
  });
  $('#taskbar').addEventListener('pointerout', e => {
    const b = e.target.closest('#dock-pins .pin, #tasks .task'); if (!b || b.contains(e.relatedTarget)) return;
    clearTimeout(ttShow); ttHide = setTimeout(ttClose, 260);
  });
  $('#taskbar').addEventListener('pointerdown', ttClose);
  addEventListener('blur', ttClose);

  /* ---------------------------------------------------------------- lock screen and sign-in */
  const userName = () => A.store.get('userName', 'User');
  const passHash = () => { const v = String(A.store.get('signinPass', '') || ''); return /^[0-9a-f]{64}$/.test(v) ? v : ''; };
  async function sha256hex(t) { const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(t)); return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join(''); }
  const AVATAR = '<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="24" r="11" fill="currentColor"/><path d="M11 56c2-11 10.5-17 21-17s19 6 21 17" fill="currentColor"/></svg>';
  function signIn(under) {
    const id = eraId();
    const S = mk('section', 'wow-signin wow-si-' + id); S.setAttribute('role', 'dialog'); S.setAttribute('aria-label', 'Sign in');
    const box = mk('div', 'wow-si-box');
    const av = mk('div', 'wow-si-av', AVATAR);
    const nm = mk('div', 'wow-si-name'); nm.textContent = userName();
    const form = mk('form', 'wow-si-form');
    // a sign-in password set in Settings (SHA-256 hex in deskera.signinPass) is checked here too
    const want = passHash(), checks = !!want && !!(window.crypto && crypto.subtle);
    const pw = mk('input', 'wow-si-pw'); pw.type = 'password'; pw.placeholder = !want ? 'Any password works' : id === '2015' ? 'Password' : 'PIN or password'; pw.setAttribute('aria-label', want ? 'Password' : 'Password (any password works, or just press Enter)'); pw.autocomplete = 'off';
    const go = mk('button', 'wow-si-go', '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8h9M8.5 4.5L12 8l-3.5 3.5" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/></svg>'); go.type = 'submit'; go.setAttribute('aria-label', 'Sign in');
    form.append(pw, go);
    const err = mk('p', 'wow-si-err'); err.setAttribute('aria-live', 'assertive'); pw.setAttribute('aria-describedby', 'wow-si-err'); err.id = 'wow-si-err';
    const hint = mk('button', 'wow-si-hint'); hint.type = 'button'; hint.textContent = want ? 'Sign-in options' : 'Only a simulation: any password works. Do not type a real one.';
    hint.onclick = () => { hint.textContent = !want ? 'Any password works. Press Enter to sign in.' : checks ? 'Use the sign-in password you chose in Settings.' : 'This page cannot check your password (not a secure page), so any password works.'; pw.focus(); };
    const wel = mk('div', 'wow-si-wel', '<span class="wow-spin" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></span><b>Welcome</b>');
    box.append(av, nm, form, err, hint, wel);
    const foot = mk('div', 'wow-si-foot');
    const acc = mk('button', 'wow-si-acc', AVATAR); acc.type = 'button'; acc.append(Object.assign(mk('span'), { textContent: userName() }));
    const pwr = mk('button', 'wow-si-pwr', '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v8M7 6.2a7.5 7.5 0 1 0 10 0" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>'); pwr.type = 'button'; pwr.setAttribute('aria-label', 'Power');
    pwr.onclick = () => { const r = pwr.getBoundingClientRect(); A.Menu.open([{ label: 'Sleep', act: () => {} }, { label: 'Shut down', act: () => { S.remove(); A.Desk.closeAll(); $('#desktop').hidden = true; $('#shutdown').hidden = false; } }, { label: 'Restart', act: () => { S.remove(); A.start(id); } }], r.left - 120, r.top - 110, { cls: 'power-menu' }); };
    foot.append(acc, mk('span', 'wow-sp'), pwr);
    S.append(box, foot);
    let checking = false;
    pw.addEventListener('input', () => { err.textContent = ''; });
    form.addEventListener('submit', async ev => {
      ev.preventDefault();
      if (checking || S.classList.contains('wow-si-going')) return;
      if (checks) {
        checking = true; let ok = true;
        try { ok = !!pw.value && (await sha256hex(pw.value)) === want; } catch { ok = true; }
        checking = false;
        if (!ok) { err.textContent = pw.value ? 'That password is not right' : 'Enter your password'; sfx('error'); pw.select(); return; }
      }
      S.classList.add('wow-si-going'); pw.blur();
      setTimeout(() => { sfx('unlock'); S.classList.add('wow-si-out'); setTimeout(() => S.remove(), 420); }, calm() ? 300 : 1300);
    });
    S.addEventListener('keydown', ev => { if (ev.key === 'Escape') { ev.stopPropagation(); pw.value = ''; } });
    if (under) under.before(S); else $('#desktop').after(S);
    S._focus = () => setTimeout(() => pw.focus({ preventScroll: true }), 30);
    return S;
  }
  function lockScreen(classic) {
    if (!has('lock') || $('.wow-lock, .eos-aurora')) return;
    if (FEAT.signinUnder.includes(eraId())) return;
    if (!classic && auroraOn()) return auroraLock(null);
    D().closeFlyouts(); A.Menu.closeAll(); D().menu(false);
    const id = eraId(), d = new Date();
    const L = mk('section', 'wow-lock wow-lk-' + id); L.tabIndex = 0; L.setAttribute('role', 'dialog'); L.setAttribute('aria-label', 'Lock screen. Click, press a key or swipe up to sign in');
    const t = mk('div', 'wow-lk-time'); const dt = mk('div', 'wow-lk-date');
    const tick = () => { const n = new Date(); t.textContent = n.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' }).replace(/\s?[AP]M$/i, ''); dt.textContent = n.toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' }); };
    tick(); const iv = setInterval(() => { if (!L.isConnected) return clearInterval(iv); tick(); }, 5000);
    const clk = mk('div', 'wow-lk-clock'); clk.append(t, dt);
    const ic = mk('div', 'wow-lk-ic', '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2.5 9a14 14 0 0 1 19 0M5.5 12.2a9.5 9.5 0 0 1 13 0M8.6 15.3a5 5 0 0 1 6.8 0" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/><circle cx="12" cy="18.6" r="1.4" fill="currentColor"/></svg><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="2.5" y="7" width="17" height="10" rx="2.2" fill="none" stroke="currentColor" stroke-width="1.5"/><rect x="4.5" y="9" width="11" height="6" rx="1" fill="currentColor"/><path d="M21 10.5v3" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>');
    const hint = mk('div', 'wow-lk-hint'); hint.textContent = innerWidth <= 700 ? 'Swipe up to sign in' : 'Click or press any key to sign in';
    L.append(clk, ic, hint);
    void d;
    $('#desktop').after(L);
    const S = signIn(L);
    requestAnimationFrame(() => L.focus({ preventScroll: true }));
    sfx('lock');
    let y0 = null, dy = 0, gone = false;
    const up = () => { if (gone) return; gone = true; L.style.transform = ''; L.classList.add('wow-lk-out'); setTimeout(() => L.remove(), 520); S._focus(); };
    L.addEventListener('pointerdown', e => { y0 = e.clientY; dy = 0; try { L.setPointerCapture(e.pointerId); } catch { /* no capture */ } });
    L.addEventListener('pointermove', e => { if (y0 == null) return; dy = Math.min(0, e.clientY - y0); if (dy < -4) { L.classList.add('wow-lk-drag'); L.style.transform = `translate3d(0,${dy}px,0)`; } });
    L.addEventListener('pointerup', () => { if (y0 == null) return; y0 = null; L.classList.remove('wow-lk-drag'); if (dy > -6 || dy < -70) up(); else L.style.transform = ''; });
    L.addEventListener('pointercancel', () => { y0 = null; L.classList.remove('wow-lk-drag'); L.style.transform = ''; });
    L.addEventListener('keydown', e => { if (e.key === 'Tab' || e.key === 'Meta' || e.key === 'Alt' || e.key === 'Control' || e.key === 'Shift') return; e.preventDefault(); up(); });
  }
  function lockAny() {
    const id = eraId();
    if (id === '2027') { const hk = (window.ErrorOSHooks || {})['2027']; if (hk && hk.lock) hk.lock(); return; }
    if (has('lock')) return lockScreen();
    // older eras: the sleep screen stands in for "Lock computer"
    D().closeFlyouts(); const s = mk('div', 'sleep-screen'); s.tabIndex = 0; s.setAttribute('role', 'button'); s.setAttribute('aria-label', 'Wake up');
    const wake = () => s.remove(); s.onpointerdown = wake; s.onkeydown = wake; document.body.append(s); setTimeout(() => s.focus(), 50);
  }
  /* Aurora sign-in (aurora.js + aurora.css, loaded on first use). Setting "Sign-in screen" = deskera.signinStyle:
     'aurora' (default) or 'classic'. It replaces the boot / Win+L lock and sign-in of 2015 and 2021, and sits under
     the 2027 lock screen so it is revealed as that slides away. If the files fail to load, the classic sign-in is used. */
  const auroraOn = () => A.store.get('signinStyle', 'aurora') !== 'classic';
  let auroraP = null;
  function loadAurora() {
    // ready only when both the script and its stylesheet are in (a failed stylesheet is fetched again next time)
    const cssIn = () => { const l = $('link[data-aurora]'); return !!(l && l.sheet); };
    if (window.ErrorOSAurora && cssIn()) return Promise.resolve(window.ErrorOSAurora);
    if (auroraP) return auroraP;
    const css = new Promise((res, rej) => {
      const old = $('link[data-aurora]'); if (old && old.sheet) return res();
      const l = old || Object.assign(mk('link'), { rel: 'stylesheet', href: 'aurora.css' }); l.dataset.aurora = '';
      l.addEventListener('load', res); l.addEventListener('error', () => { l.remove(); rej(new Error('aurora.css')); });
      if (!old) document.head.append(l);
    });
    const js = window.ErrorOSAurora ? Promise.resolve() : new Promise((res, rej) => {
      const s = mk('script'); s.src = 'aurora.js'; s.async = true;
      s.onload = () => (window.ErrorOSAurora ? res() : rej(new Error('aurora.js')));
      s.onerror = () => { s.remove(); rej(new Error('aurora.js')); };
      document.head.append(s);
    });
    auroraP = Promise.all([css, js]).then(() => window.ErrorOSAurora, e => { auroraP = null; throw e; });
    return auroraP;
  }
  function auroraLock(under) {
    if ($('.eos-aurora')) return;
    D().closeFlyouts(); A.Menu.closeAll(); D().menu(false);
    // a plain night-coloured cover keeps the desktop (and its hotkeys) locked while the files load
    const wait = under ? null : mk('div', 'eos-aurora eos-aurora-wait');
    if (wait) { wait.style.cssText = 'position:fixed;inset:0;z-index:1495;background:#030814'; $('#desktop').after(wait); }
    // the era may restart (or change) while the files load: then this request is stale and must not open anything
    const era0 = eraId(), n0 = eraStarts;
    const stale = () => eraStarts !== n0 || eraId() !== era0 || (under && !under.isConnected && !under.classList.contains('x27-out'));
    loadAurora().then(AU => {
      if (wait) { if (!wait.isConnected) return; wait.remove(); } // the era restarted meanwhile
      if (stale()) return;
      const u = under && under.isConnected && !under.classList.contains('x27-out') ? under : null;
      AU.open({ under: u, deferFocus: !!u, silent: !!u });
      if (u) new MutationObserver((_, o) => { if (!u.isConnected || u.classList.contains('x27-out')) { o.disconnect(); AU.focus(); } }).observe(u, { attributes: true, attributeFilter: ['class'] });
    }).catch(() => {
      if (wait) { if (!wait.isConnected) return; wait.remove(); }
      if (stale()) return;
      if (under) { if (!$('.wow-signin')) classicUnder(under); } else if (has('lock')) lockScreen(true);
    });
  }
  function classicUnder(n) {
    const S = signIn(null); n.before(S);
    if (!n.isConnected) return S._focus();
    new MutationObserver((_, o) => { if (n.classList.contains('x27-out')) { o.disconnect(); S._focus(); } }).observe(n, { attributes: true, attributeFilter: ['class'] });
  }
  // 2027 already draws its own lock screen: put the sign-in panel underneath so it is revealed as the lock slides away
  new MutationObserver(recs => {
    for (const r of recs) r.addedNodes.forEach(n => {
      if (n.nodeType === 1 && n.id === 'x27-lock' && has('signinUnder') && !$('.wow-signin, .eos-aurora')) {
        if (auroraOn()) auroraLock(n); else classicUnder(n);
      }
      if (n.nodeType === 1 && n.classList && n.classList.contains('toast')) balloon(n);
    });
    for (const r of recs) r.removedNodes.forEach(n => { if (n.nodeType === 1 && n.id === 'x27-lock') { const S = $('.wow-signin'); if (S && !S.classList.contains('wow-si-going')) S._focus(); else if (window.ErrorOSAurora) ErrorOSAurora.focus(); } });
  }).observe(document.body, { childList: true });
  let auroraAsked = false, eraStarts = 0;
  // every era start (app.js start() sets html[data-era], even for the same era) ends any open lock or sign-in.
  // The boot observer below does this too, but with reduced motion the boot screen is skipped.
  new MutationObserver(() => {
    eraStarts++;
    $$('.wow-lock, .wow-signin, .eos-aurora-wait').forEach(x => x.remove());
    if (window.ErrorOSAurora) ErrorOSAurora.close();
  }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-era'] });
  // boot: show the lock screen when the era starts (skipped for automated screenshot runs, like 2027; ?lock=1 forces it)
  new MutationObserver(() => {
    if (!$('#boot').hidden) { $$('.wow-lock, .wow-signin, .eos-aurora-wait').forEach(x => x.remove()); if (window.ErrorOSAurora) ErrorOSAurora.close(); endAssist(); swClose(); flipClose(); ttClose(); return; }
    setTimeout(() => {
      vdReset(); applyIcons();
      const sp = new URLSearchParams(location.search), q = sp.get('lock');
      if (has('lock') && (q === '1' || (q !== '0' && !navigator.webdriver))) lockScreen();
      // ?aurora=1 shows the Aurora sign-in once after boot on any desktop era (handy for trying it out)
      if (sp.get('aurora') === '1' && !auroraAsked && !$('#desktop').hidden) { auroraAsked = true; setTimeout(() => { if (!$('.eos-aurora, .wow-lock, .wow-signin')) auroraLock(null); }, 60); }
    }, 30);
  }).observe($('#boot'), { attributes: true, attributeFilter: ['hidden'] });

  /* ---------------------------------------------------------------- balloon tips (2001, 2007) */
  function balloon(t) {
    if (!has('balloons')) return;
    t.classList.add('wow-gone');
    $$('.wow-balloon').forEach(b => b.remove());
    const b = mk('div', 'wow-balloon wow-bl-' + eraId()); b.setAttribute('role', 'status');
    const hd = mk('b', '', '<svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="7" fill="#2b6fd6"/><rect x="7.1" y="6.6" width="1.8" height="5.6" rx=".6" fill="#fff"/><circle cx="8" cy="4.4" r="1.1" fill="#fff"/></svg>');
    hd.append(Object.assign(mk('span'), { textContent: 'ErrorOS' }));
    const x = mk('button', 'wow-bl-x', X); x.type = 'button'; x.setAttribute('aria-label', 'Close');
    const p = mk('p'); p.textContent = t.textContent;
    b.append(hd, x, p);
    const kill = () => { b.classList.add('wow-bl-out'); setTimeout(() => b.remove(), 260); };
    x.onclick = kill; b.onclick = kill;
    $('#desktop').append(b);
    const anchor = $('#tray-icons') || $('#clock');
    if (anchor) { const r = anchor.getBoundingClientRect(); b.style.right = Math.max(6, innerWidth - (r.left + r.width / 2) - 26) + 'px'; }
    setTimeout(kill, 4800);
  }

  /* ---------------------------------------------------------------- desktop icons: drag and rubber band */
  const iconKey = b => b.dataset.app + '|' + ($('.di-label', b) || b).textContent;
  const posKey = () => 'wowIcons.' + eraId();
  function applyIcons() {
    if (!has('deskIcons')) return;
    const saved = A.store.get(posKey(), {});
    $$('#icons .d-icon').forEach(b => { const p = saved[iconKey(b)]; b.style.translate = p ? `${p[0]}px ${p[1]}px` : ''; });
  }
  const tr = b => { const m = /(-?[\d.]+)px\s+(-?[\d.]+)px/.exec(b.style.translate || ''); return m ? [+m[1], +m[2]] : [0, 0]; };
  let band = null, drag = null, eatClick = false;
  $('#desktop').addEventListener('pointerdown', e => {
    if (!has('deskIcons') || e.button !== 0 || e.pointerType === 'touch') return;
    const ic = e.target.closest('#icons .d-icon');
    if (ic) {
      if (!ic.classList.contains('selected')) { $$('.d-icon.selected').forEach(d => d.classList.remove('selected')); ic.classList.add('selected'); }
      const sel = $$('#icons .d-icon.selected');
      drag = { x: e.clientX, y: e.clientY, sel, st: sel.map(tr), moved: false, id: e.pointerId, ic };
      const gs = getSelection(); if (gs && gs.rangeCount) gs.removeAllRanges();
      return;
    }
    if (e.target.closest('.window, .taskbar, .start-menu, .flyout, .menu-list, .menubar, .wow-assist, .wow-switch, button, input, textarea, a, [role="dialog"]')) return;
    if (!(e.target === $('#desktop') || e.target.closest('.wallpaper, #icons, #windows'))) return;
    band = { x: e.clientX, y: e.clientY, el: null, add: e.ctrlKey };
    const sel = getSelection(); if (sel && sel.rangeCount) sel.removeAllRanges();
  });
  // no native text selection or drag-and-drop while banding or moving icons
  document.addEventListener('selectstart', e => { if (band || drag) e.preventDefault(); });
  document.addEventListener('dragstart', e => { if (drag || band || (e.target.closest && e.target.closest('#icons'))) e.preventDefault(); });
  addEventListener('pointermove', e => {
    if (drag) {
      const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
      if (!drag.moved && Math.abs(dx) + Math.abs(dy) < 5) return;
      if (!drag.moved) { drag.moved = true; drag.sel.forEach(b => b.classList.add('wow-idrag')); }
      drag.sel.forEach((b, i) => { b.style.translate = `${drag.st[i][0] + dx}px ${drag.st[i][1] + dy}px`; });
      return;
    }
    if (!band) return;
    const x = Math.min(band.x, e.clientX), y = Math.min(band.y, e.clientY), w = Math.abs(e.clientX - band.x), h = Math.abs(e.clientY - band.y);
    if (!band.el) { if (w + h < 4) return; band.el = mk('div', 'wow-band'); $('#desktop').append(band.el); band.icons = $$('#icons .d-icon').map(b => [b, b.getBoundingClientRect()]); }
    band.el.style.cssText = `left:${x}px;top:${y}px;width:${w}px;height:${h}px`;
    band.icons.forEach(([b, r]) => { const hit = r.left < x + w && r.right > x && r.top < y + h && r.bottom > y; if (hit) b.classList.add('selected'); else if (!band.add) b.classList.remove('selected'); });
  }, { passive: true });
  addEventListener('pointerup', () => {
    if (drag) {
      const d = drag; drag = null;
      if (d.moved) {
        eatClick = true;
        const g = $('#icons .d-icon'), cw = g ? g.offsetWidth + 4 : 88, ch = g ? g.offsetHeight + 4 : 96;
        const saved = A.store.get(posKey(), {});
        const dr = $('#desktop').getBoundingClientRect();
        d.sel.forEach(b => {
          b.classList.remove('wow-idrag');
          let [tx, ty] = tr(b); tx = Math.round(tx / cw) * cw; ty = Math.round(ty / ch) * ch;
          b.style.translate = `${tx}px ${ty}px`;
          const r = b.getBoundingClientRect();
          if (r.left < dr.left) tx += Math.ceil((dr.left - r.left) / cw) * cw;
          if (r.top < dr.top) ty += Math.ceil((dr.top - r.top) / ch) * ch;
          if (r.right > dr.right) tx -= Math.ceil((r.right - dr.right) / cw) * cw;
          if (r.bottom > dr.bottom - 48) ty -= Math.ceil((r.bottom - dr.bottom + 48) / ch) * ch;
          b.style.translate = `${tx}px ${ty}px`;
          saved[iconKey(b)] = [tx, ty];
        });
        A.store.set(posKey(), saved);
      }
    }
    if (band) { if (band.el) { band.el.remove(); eatClick = true; } band = null; }
  });
  document.addEventListener('click', e => { if (eatClick) { const ic = e.target.closest && e.target.closest('.d-icon'); eatClick = false; if (ic) { e.stopPropagation(); } } }, true);
  // the base clears the selection on any press outside an icon; keep the rubber-band result
  document.addEventListener('pointerdown', e => { const ic = has('deskIcons') && e.target.closest && e.target.closest('#icons .d-icon'); if (ic && (e.ctrlKey || e.metaKey)) { e.stopPropagation(); ic.classList.toggle('selected'); eatClick = true; } }, true);
  // icon keyboard: arrows move the selection, Enter opens (Enter is already wired by the base)
  // "Sort by" / "Refresh" in the desktop menu put icons back on the grid
  document.addEventListener('click', e => {
    const it = e.target.closest && e.target.closest('.menu-list.ctx .menu-item'); if (!it || !has('deskIcons')) return;
    const l = (it.textContent || '').trim();
    if (/^(Name|Size|Item type|Type|Date|Date modified|Auto arrange icons)$/.test(l)) { A.store.set(posKey(), {}); applyIcons(); }
  }, true);

  /* ---------------------------------------------------------------- keyboard */
  let metaAlone = false;
  const typing = t => t && (t.tagName === 'TEXTAREA' || (t.tagName === 'INPUT' && !/^(checkbox|radio|range|button)$/.test(t.type)) || t.isContentEditable);
  addEventListener('keydown', e => {
    const id = eraId(); if (!id || !FEAT.winKeys.includes(id)) return;
    if ($('.wow-lock, .wow-signin, #x27-lock, .eos-aurora') && !e.target.closest('.wow-signin')) return;
    const k = e.key;
    if (assist && !/^(Tab|Enter| |Shift|Arrow.*)$/.test(k) && !(e.target.closest && e.target.closest('.wow-assist'))) { endAssist(); $$('.wow-assisted').forEach(x => x.classList.remove('wow-assisted')); }
    // Alt+Tab (Alt+` too, for systems that keep Alt+Tab for themselves)
    if (e.altKey && !e.ctrlKey && (k === 'Tab' || e.code === 'Backquote') && has('altTab')) {
      e.preventDefault(); e.stopImmediatePropagation();
      if (!swOn()) swOpen(e.shiftKey); else swStep(e.shiftKey ? -1 : 1);
      return;
    }
    if (swOn()) {
      if (k === 'Escape') { e.preventDefault(); e.stopImmediatePropagation(); swClose(); }
      else if (k === 'ArrowRight' || k === 'ArrowDown') { e.preventDefault(); swStep(1); }
      else if (k === 'ArrowLeft' || k === 'ArrowUp') { e.preventDefault(); swStep(-1); }
      else if (k === 'Enter') { e.preventDefault(); swCommit(); }
      else if (k === 'Delete') { e.preventDefault(); const w = swList[swI]; if (w) $('.wbtn.close', w.el).click(); swClose(); }
      return;
    }
    if (flip) {
      e.preventDefault(); e.stopImmediatePropagation();
      if (k === 'Tab') flipStep(e.shiftKey ? -1 : 1);
      else if (k === 'ArrowRight' || k === 'ArrowDown') flipStep(1);
      else if (k === 'ArrowLeft' || k === 'ArrowUp') flipStep(-1);
      else if (k === 'Enter' || k === ' ') flipCommit();
      else if (k === 'Escape') flipClose();
      return;
    }
    if (k === 'Meta' || k === 'OS') { e.stopImmediatePropagation(); metaAlone = !e.repeat; return; }
    if (k === 'Escape' && e.ctrlKey && !e.metaKey) { e.preventDefault(); D().menu(); return; }
    if (!e.metaKey) return;
    metaAlone = false;
    const lk = k.length === 1 ? k.toLowerCase() : k;
    let done = true;
    if (e.ctrlKey && has('desks')) {
      if (lk === 'ArrowRight') { if (VD.cur < VD.desks.length - 1) switchDesk(VD.cur + 1, 1); }
      else if (lk === 'ArrowLeft') { if (VD.cur > 0) switchDesk(VD.cur - 1, -1); }
      else if (lk === 'd') { addDesk(); switchDesk(VD.desks.length - 1, 1); }
      else if (lk === 'F4') { closeDesk(VD.cur); }
      else if (lk === 'Tab' && has('flip3d')) { if (!flip) flipOpen(true); }
      else done = false;
    } else if (e.ctrlKey && lk === 'Tab' && has('flip3d')) { if (!flip) flipOpen(true); }
    else if (lk === 'd' || lk === ',') { D().closeFlyouts(); D().showDesktop(); }
    else if (lk === 'm') { winsHere().forEach(w => D().minimize(w.id)); }
    else if (lk === 'e') { D().open('files'); }
    else if (lk === 'l') { lockAny(); }
    else if (lk === 'i') { D().open('settings'); }
    else if (lk === 'r') { D().open('terminal'); }
    else if (lk === 's' || lk === 'q') { D().menu(true); setTimeout(() => { const s = $('#sm-search'); if (s) s.focus(); }, 30); }
    else if (lk === 'a' && $('#tray-icons')) { D().toggleFly('#qs-panel', $('#tray-icons')); }
    else if (lk === 'n' && $('#clock')) { D().toggleFly('#cal-panel', $('#clock')); }
    else if (lk === 'Tab') { if (has('flip3d')) { if (!flip) flipOpen(false); } else if (has('taskView')) $('#tb-taskview').click(); else done = false; }
    else if (/^Arrow/.test(lk) && has('winArrows') && !typing(e.target)) { arrowSnap(lk); }
    else if (lk === 'x' && has('winX')) { winX(); }
    else if (/^[1-9]$/.test(lk)) { const p = $$('#dock-pins .pin')[+lk - 1]; if (p) p.click(); }
    else done = false;
    if (done) { e.preventDefault(); e.stopImmediatePropagation(); }
  }, true);
  addEventListener('keyup', e => {
    const id = eraId(); if (!id || !FEAT.winKeys.includes(id)) return;
    if (e.key === 'Alt' && swOn()) { e.preventDefault(); swCommit(); return; }
    if ((e.key === 'Meta' || e.key === 'OS')) {
      if (flip && !flipSticky) { flipCommit(); metaAlone = false; return; }
      if (metaAlone && !$('.wow-lock, .wow-signin, #x27-lock, .eos-aurora')) { metaAlone = false; D().menu(); }
      metaAlone = false;
    }
  }, true);
  addEventListener('blur', () => { metaAlone = false; if (swOn()) swClose(); });
  // in fullscreen, ask the browser to hand the Windows key, Tab and friends to the page (Chromium only)
  document.addEventListener('fullscreenchange', () => {
    const kb = navigator.keyboard; if (!kb || !kb.lock) return;
    if (document.fullscreenElement && eraId() && FEAT.winKeys.includes(eraId())) kb.lock(['MetaLeft', 'MetaRight', 'Tab', 'KeyD', 'KeyE', 'KeyL', 'KeyM', 'KeyI', 'KeyA', 'KeyN', 'KeyS', 'KeyR', 'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Backquote', 'F4']).catch(() => {});
    else if (kb.unlock) kb.unlock();
  });
  /* ---------------------------------------------------------------- window manager details
     Resize from every edge and corner; the title-bar system menu (right-click the caption or click its icon, Alt+Space)
     with keyboard Move and Size; Alt+F4 closes the active window, or offers to shut down when the desktop has the focus;
     Win+X (and right-click on Start) opens the quick-link menu in 2015, 2021 and 2027. */
  const locked = () => !!$('.wow-lock, .wow-signin, #x27-lock, .eos-aurora');
  const zOf = w => parseInt(w.el.style.zIndex, 10) || 0;
  const liveWins = () => winsHere().filter(w => !w.min && !w.el.hidden && w.el.isConnected).sort((a, b) => zOf(b) - zOf(a));
  const activeWin = () => liveWins().find(w => w.el.classList.contains('active')) || null;
  const closeBtn = w => $('.titlebar .wbtn.close', w.el) || $('.wbtn.close', w.el);

  // edge resize: [band inside the frame, band outside it] in px, as each era's frame had it
  const RZ = { 1995: [4, 0], 2001: [4, 1], 2007: [6, 2], 2015: [3, 7], 2021: [3, 7], 2027: [3, 7] };
  const RZ_CUR = { n: 'ns-resize', s: 'ns-resize', e: 'ew-resize', w: 'ew-resize', ne: 'nesw-resize', sw: 'nesw-resize', nw: 'nwse-resize', se: 'nwse-resize' };
  const NOT_DESK = '#taskbar, .start-menu, .flyout, .menubar, .menu-list, #snap-flyout, .wow-assist, .wow-switch, .wow-sd, .xp-dlg, .w95-dlg, .xp-off-layer, .toast';
  function edgeAt(x, y, target) {
    const id = eraId(); if (!id || !FEAT.edgeResize.includes(id) || innerWidth <= 700) return null;
    const [inn, out] = RZ[id] || [3, 6], C = 14;
    for (const w of liveWins()) {
      if (w.el.classList.contains('maximized')) { const r = w.el.getBoundingClientRect(); if (x >= r.left && x <= r.right && y >= r.top && y <= r.bottom) return null; continue; }
      const r = w.el.getBoundingClientRect();
      if (x < r.left - out || x > r.right + out || y < r.top - out || y > r.bottom + out) continue;
      if (x > r.left + inn && x < r.right - inn && y > r.top + inn && y < r.bottom - inn) return null; // inside: the window owns the point
      const inWin = target && target.closest && target.closest('.window');
      if (inWin ? inWin !== w.el : target && target.closest && target.closest(NOT_DESK)) return null;
      let v = y <= r.top + inn ? 'n' : y >= r.bottom - inn ? 's' : '', hz = x <= r.left + inn ? 'w' : x >= r.right - inn ? 'e' : '';
      if (!v && (y < r.top + C)) v = hz ? 'n' : ''; else if (!v && y > r.bottom - C) v = hz ? 's' : '';
      if (!hz && x < r.left + C) hz = v ? 'w' : ''; else if (!hz && x > r.right - C) hz = v ? 'e' : '';
      const dir = v + hz; return dir ? { w, dir } : null;
    }
    return null;
  }
  let rzCur = '', rzRaf = 0, rzEv = null;
  const setRzCursor = c => { if (c === rzCur) return; rzCur = c; document.body.classList.toggle('wow-rz', !!c); if (c) document.body.style.setProperty('--wow-rz', c); else document.body.style.removeProperty('--wow-rz'); };
  addEventListener('pointermove', e => {
    if (e.pointerType === 'touch' || e.buttons) { if (rzCur && !e.buttons) setRzCursor(''); return; }
    rzEv = e; if (rzRaf) return;
    rzRaf = requestAnimationFrame(() => { rzRaf = 0; const ev = rzEv; const hit = ev && edgeAt(ev.clientX, ev.clientY, ev.target); setRzCursor(hit ? RZ_CUR[hit.dir] : ''); });
  }, { passive: true });
  addEventListener('pointerdown', e => {
    if (e.button !== 0 || e.pointerType === 'touch') return;
    const hit = edgeAt(e.clientX, e.clientY, e.target); if (!hit) return;
    e.preventDefault(); e.stopPropagation();
    const { w, dir } = hit, el = w.el, L = layer();
    A.Menu.closeAll(); D().closeFlyouts(); D().focus(w.id);
    const st = { x: e.clientX, y: e.clientY, l: el.offsetLeft, t: el.offsetTop, w: el.offsetWidth, h: el.offsetHeight };
    const minW = 240, minH = 160, LW = L.clientWidth, LH = L.clientHeight;
    if (el.classList.contains('snapped')) { el.classList.remove('snapped'); w.prev = null; delete el.dataset.wowSnap; }
    el.classList.add('wow-resizing'); setRzCursor(RZ_CUR[dir]);
    const tgt = e.target; try { tgt.setPointerCapture(e.pointerId); } catch { /* the pointer may already be gone */ }
    let pend = null, raf = 0;
    const apply = () => {
      raf = 0; const ev = pend; if (!ev) return;
      const dx = ev.clientX - st.x, dy = ev.clientY - st.y; let { l, t, w: ww, h: hh } = st;
      if (dir.includes('e')) ww = Math.max(minW, Math.min(LW - l, st.w + dx));
      if (dir.includes('s')) hh = Math.max(minH, Math.min(LH - t, st.h + dy));
      if (dir.includes('w')) { ww = Math.max(minW, st.w - dx); l = st.l + st.w - ww; }
      if (dir.includes('n')) { const nt = Math.max(0, Math.min(st.t + st.h - minH, st.t + dy)); hh = st.h + st.t - nt; t = nt; }
      Object.assign(el.style, { left: l + 'px', top: t + 'px', width: ww + 'px', height: hh + 'px' });
    };
    const move = ev => { pend = ev; if (!raf) raf = requestAnimationFrame(apply); };
    const up = () => {
      if (raf) { cancelAnimationFrame(raf); apply(); }
      tgt.removeEventListener('pointermove', move); tgt.removeEventListener('pointerup', up); tgt.removeEventListener('pointercancel', up);
      el.classList.remove('wow-resizing'); setRzCursor('');
    };
    tgt.addEventListener('pointermove', move); tgt.addEventListener('pointerup', up); tgt.addEventListener('pointercancel', up);
  }, true);

  // keyboard Move / Size from the system menu: arrows move or size, Enter keeps it, Esc puts it back
  let kbm = null;
  function kbMove(w, mode) {
    const el = w.el; if (kbm) kbm.end(true);
    const was = { left: el.style.left, top: el.style.top, width: el.style.width, height: el.style.height };
    setRzCursor(mode === 'move' ? 'move' : 'nwse-resize');
    const key = e => {
      e.preventDefault(); e.stopImmediatePropagation();
      const s = e.ctrlKey ? 1 : 10, dx = e.key === 'ArrowLeft' ? -s : e.key === 'ArrowRight' ? s : 0, dy = e.key === 'ArrowUp' ? -s : e.key === 'ArrowDown' ? s : 0;
      if (e.key === 'Enter') return end(true);
      if (e.key === 'Escape') return end(false);
      if (!dx && !dy) return;
      if (mode === 'move') { el.style.left = (el.offsetLeft + dx) + 'px'; el.style.top = Math.max(0, el.offsetTop + dy) + 'px'; }
      else { el.style.width = Math.max(240, el.offsetWidth + dx) + 'px'; el.style.height = Math.max(160, el.offsetHeight + dy) + 'px'; }
    };
    const click = () => end(true);
    function end(keep) {
      removeEventListener('keydown', key, true); removeEventListener('pointerdown', click, true);
      if (!keep) Object.assign(el.style, was);
      setRzCursor(''); kbm = null;
    }
    addEventListener('keydown', key, true); setTimeout(() => addEventListener('pointerdown', click, true), 0);
    kbm = { end };
  }

  // the system menu (2007, 2015, 2021): Restore, Move, Size, Minimize, Maximize, Close
  const SG = {
    restore: '<svg viewBox="0 0 10 10" aria-hidden="true"><path d="M1.5 3.5h5v5h-5zM3.5 3.5v-2h5v5h-2" fill="none" stroke="currentColor"/></svg>',
    min: '<svg viewBox="0 0 10 10" aria-hidden="true"><path d="M1.5 7.5h7" stroke="currentColor"/></svg>',
    max: '<svg viewBox="0 0 10 10" aria-hidden="true"><path d="M1.5 1.5h7v7h-7z" fill="none" stroke="currentColor"/></svg>',
    close: '<svg viewBox="0 0 10 10" aria-hidden="true"><path d="M2 2l6 6M8 2l-6 6" stroke="currentColor"/></svg>',
  };
  function sysMenu(w, x, y, kb) {
    const el = w.el, max = el.classList.contains('maximized'), snap = el.classList.contains('snapped'), small = innerWidth <= 700;
    D().focus(w.id);
    const m = A.Menu.open([
      { label: 'Restore', icon: SG.restore, disabled: !(max || snap) || small, act: () => D().toggleMax(w.id) },
      { label: 'Move', icon: ' ', disabled: max || small, act: () => kbMove(w, 'move') },
      { label: 'Size', icon: ' ', disabled: max || small, act: () => kbMove(w, 'size') },
      { label: 'Minimize', icon: SG.min, act: () => D().minimize(w.id) },
      { label: 'Maximize', icon: SG.max, disabled: max || small, act: () => { if (snap) D().toggleMax(w.id); D().toggleMax(w.id); } },
      { sep: true },
      { label: 'Close', icon: SG.close, key: 'Alt+F4', act: () => { const c = closeBtn(w); if (c) c.click(); } },
    ], x, y, { cls: 'ctx wow-sys' });
    if (kb) { const first = $('.menu-item:not(:disabled)', m); if (first) first.focus({ preventScroll: true }); }
    return m;
  }
  const winFor = el => [...D().wins.values()].find(w => w.el === el);
  addEventListener('contextmenu', e => {
    if (!has('sysMenu') || !e.target.closest) return;
    const bar = e.target.closest('#windows .window > .titlebar');
    if (!bar || e.target.closest('button, input, a, [role="tab"], .wbtns')) return;
    const w = winFor(bar.parentElement); if (!w) return;
    e.preventDefault(); e.stopImmediatePropagation(); D().closeFlyouts();
    sysMenu(w, e.clientX, e.clientY);
  }, true);
  // a click on the caption icon opens the same menu under it; a double-click closes the window
  addEventListener('click', e => {
    if (!has('sysMenu') || !e.target.closest) return;
    const ic = e.target.closest('#windows .window > .titlebar > svg'); if (!ic) return;
    const w = winFor(ic.closest('.window')); if (!w) return;
    e.stopImmediatePropagation();
    const r = $('.titlebar', w.el).getBoundingClientRect(), ir = ic.getBoundingClientRect();
    sysMenu(w, ir.left, r.bottom);
  }, true);
  addEventListener('dblclick', e => {
    if (!has('sysMenu') || !e.target.closest) return;
    const ic = e.target.closest('#windows .window > .titlebar > svg'); if (!ic) return;
    const w = winFor(ic.closest('.window')); if (!w) return;
    e.preventDefault(); e.stopImmediatePropagation(); A.Menu.closeAll();
    const c = closeBtn(w); if (c) c.click();
  }, true);

  // Shut Down dialog (Alt+F4 on the desktop) for 2007 to 2027; 1995 and 2001 open their own
  const SD_OPTS = {
    2007: [['switch', 'Switch user', 'Leaves your programs running and lets another person sign in.'], ['logoff', 'Log off', 'Closes your programs and logs you off.'],
      ['lock', 'Lock', 'Locks the computer while you are away.'], ['restart', 'Restart', 'Closes all apps, turns off the computer, and then turns it on again.'],
      ['sleep', 'Sleep', 'The computer stays on but uses low power. Apps stay open so when the computer wakes up, you are instantly back where you left off.'],
      ['shut', 'Shut down', 'Closes all apps and turns off the computer.'], ['era', 'Change era', 'Restarts in another era of ErrorOS.']],
    def: [['switch', 'Switch user', 'Leaves your apps running and lets another person sign in.'], ['logoff', 'Sign out', 'Closes all apps and signs you out.'],
      ['sleep', 'Sleep', 'The PC stays on but uses low power. Apps stay open so when the PC wakes up, you are instantly back to where you left off.'],
      ['shut', 'Shut down', 'Closes all apps and turns off the PC.'], ['restart', 'Restart', 'Closes all apps, turns off the PC, and then turns it on again.'],
      ['era', 'Change era', 'Restarts in another era of ErrorOS.']],
  };
  const MARK = '<svg viewBox="0 0 32 32" aria-hidden="true"><rect x="3" y="5" width="26" height="18" rx="4" fill="none" stroke="currentColor" stroke-width="2.4"/><circle cx="16" cy="14" r="3.4" fill="currentColor"/><path d="M11 28h10M16 23v5" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>';
  const SD_IC = '<svg viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="14" fill="#2a6fd6"/><circle cx="16" cy="16" r="14" fill="url(#wowSdG)"/><defs><linearGradient id="wowSdG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".45"/><stop offset=".55" stop-color="#fff" stop-opacity="0"/></linearGradient></defs><path d="M11.2 10.6a7.6 7.6 0 1 0 9.6 0" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/><path d="M16 7.5v8" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/></svg>';
  function shutDownDialog() {
    const id = eraId(); if (!id) return;
    if (id === '1995') { const b = $('#sm-places .sm-place[data-place="shutdown"]'); if (b) b.click(); return; }
    if (id === '2001') { const b = $('#start-menu .sm-foot [data-act="shutdown"]'); if (b) b.click(); return; }
    const old = $('.wow-sd'); if (old) { $('select', old).focus(); return; }
    A.Menu.closeAll(); D().menu(false); D().closeFlyouts();
    const opts = SD_OPTS[id] || SD_OPTS.def;
    const d = mk('div', 'wow-sd'); d.setAttribute('role', 'dialog'); d.setAttribute('aria-modal', 'true'); d.setAttribute('aria-label', 'Shut Down ErrorOS');
    d.innerHTML = `<header class="wow-sd-tb"><span class="wow-sd-t">Shut Down ErrorOS</span><button type="button" class="wow-sd-x" aria-label="Close">${X}</button></header>
      <div class="wow-sd-band"><span class="wow-sd-mark">${MARK}</span><b>ErrorOS</b></div>
      <div class="wow-sd-body"><span class="wow-sd-ic">${SD_IC}</span><div class="wow-sd-main"><label for="wow-sd-sel">What do you want the computer to do?</label>
      <select id="wow-sd-sel">${opts.map(([v, l]) => `<option value="${v}"${v === 'shut' ? ' selected' : ''}>${l}</option>`).join('')}</select><p class="wow-sd-desc"></p></div></div>
      <footer class="wow-sd-foot"><button type="button" class="wow-sd-ok">OK</button><button type="button" class="wow-sd-no">Cancel</button><button type="button" class="wow-sd-help">Help</button></footer>`;
    const sel = $('select', d), desc = $('.wow-sd-desc', d);
    const sync = () => { const o = opts.find(x => x[0] === sel.value); desc.textContent = o ? o[2] : ''; };
    sel.addEventListener('change', sync); sync();
    const close = () => { d.remove(); };
    const go = () => {
      const v = sel.value; close();
      if (v === 'shut') D().powerOff();
      else if (v === 'restart') A.start(id);
      else if (v === 'sleep') D().sleep();
      else if (v === 'era') A.showPicker();
      else lockAny();
    };
    $('.wow-sd-ok', d).onclick = go; $('.wow-sd-no', d).onclick = close; $('.wow-sd-x', d).onclick = close;
    $('.wow-sd-help', d).onclick = () => { close(); D().open('about'); };
    d.addEventListener('keydown', e => {
      if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close(); }
      else if (e.key === 'Enter' && !e.target.closest('.wow-sd-no, .wow-sd-help, .wow-sd-x')) { e.preventDefault(); e.stopPropagation(); go(); }
    });
    // move it by its caption
    $('.wow-sd-tb', d).addEventListener('pointerdown', e => {
      if (e.button || e.target.closest('button')) return;
      const r = d.getBoundingClientRect(), sx = e.clientX - r.left, sy = e.clientY - r.top;
      const mv = ev => { d.style.left = Math.max(0, Math.min(innerWidth - 60, ev.clientX - sx)) + 'px'; d.style.top = Math.max(0, Math.min(innerHeight - 40, ev.clientY - sy)) + 'px'; };
      const up = () => { removeEventListener('pointermove', mv); removeEventListener('pointerup', up); };
      addEventListener('pointermove', mv); addEventListener('pointerup', up);
    });
    document.body.append(d);
    const r = d.getBoundingClientRect();
    d.style.left = Math.round((innerWidth - r.width) / 2) + 'px'; d.style.top = Math.round((innerHeight - r.height) / 2 - 40) + 'px';
    setTimeout(() => sel.focus(), 20);
  }

  // Win+X / right-click on Start: the quick-link menu
  function winX() {
    const id = eraId(), sb = $('#start-btn'); if (!id || !sb) return;
    D().menu(false); D().closeFlyouts(); A.Menu.closeAll();
    const o = a => () => D().open(A.APPS[a] ? a : 'settings');
    const items = [
      { label: id === '2015' ? 'Apps and Features' : 'Installed apps', act: o('settings') },
      ...(id === '2015' ? [{ label: 'Mobility Center', act: o('settings') }] : []),
      { label: 'Power Options', act: o('settings') }, { label: 'Event Viewer', act: o('terminal') }, { label: 'System', act: o('about') },
      { label: 'Device Manager', act: o('computer') }, { label: 'Network Connections', act: o('settings') }, { label: 'Disk Management', act: o('computer') },
      { label: 'Computer Management', act: o('computer') },
      { label: id === '2015' ? 'Command Prompt' : 'Terminal', act: o('terminal') }, { label: id === '2015' ? 'Command Prompt (Admin)' : 'Terminal (Admin)', act: o('terminal') },
      { sep: true },
      { label: 'Task Manager', act: o('terminal') }, { label: 'Settings', act: o('settings') }, { label: 'File Explorer', act: o('files') },
      { label: 'Search', act: () => { D().menu(true); setTimeout(() => { const s = $('#sm-search'); if (s) s.focus(); }, 30); } },
      { label: 'Run', act: o('terminal') },
      { sep: true },
      { label: 'Shut down or sign out', sub: [{ label: 'Sign out', act: lockAny }, { label: 'Sleep', act: () => D().sleep() }, { label: 'Shut down', act: () => D().powerOff() }, { label: 'Restart', act: () => A.start(id) }] },
      { label: 'Desktop', act: () => D().showDesktop() },
    ];
    const m = A.Menu.open(items, 0, 0, { cls: 'ctx wow-winx', from: sb });
    const br = sb.getBoundingClientRect(), mr = m.getBoundingClientRect();
    const tb = $('#taskbar'), top = (tb ? tb.getBoundingClientRect().top : br.top) - mr.height - (id === '2015' ? 0 : 8);
    m.style.left = Math.max(id === '2015' ? 0 : 4, Math.min(innerWidth - mr.width - 4, id === '2015' ? 0 : br.left)) + 'px';
    m.style.top = Math.max(4, top) + 'px';
    sfx('tap');
  }
  addEventListener('contextmenu', e => {
    if (!has('winX') || !e.target.closest || !e.target.closest('#start-btn')) return;
    e.preventDefault(); e.stopImmediatePropagation(); winX();
  }, true);

  // Alt+F4 and Alt+Space in every Windows-style era
  addEventListener('keydown', e => {
    if (!e.altKey || e.ctrlKey || e.metaKey || !has('altKeys') || locked()) return;
    const k = e.key;
    if (k === 'F4') {
      e.preventDefault(); e.stopImmediatePropagation();
      if (kbm) kbm.end(false);
      const sd = $('.wow-sd'); if (sd) { sd.remove(); return; }
      if ($('.w95-dlg, .xp-dlg:not(.off), .xp-off-layer')) return; // the era's own dialogs keep their own keys
      if (A.Menu.isOpen) { A.Menu.closeAll(); return; }
      const sm = $('#start-menu'); if (sm && !sm.hidden) { D().menu(false); return; }
      const w = activeWin();
      if (w) { const c = closeBtn(w); if (c) c.click(); return; }
      shutDownDialog();
      return;
    }
    if (k === ' ' || e.code === 'Space') {
      const w = activeWin(); if (!w) return;
      e.preventDefault(); // not stopped: classic eras track a lone Alt press and must see this key
      const bar = $('.titlebar', w.el); if (!bar) return;
      const r = bar.getBoundingClientRect(), ic = $(':scope > svg', bar), x = ic ? ic.getBoundingClientRect().left : r.left + 4;
      if (has('sysMenu')) sysMenu(w, x, r.bottom, true);
      else bar.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true, clientX: x, clientY: r.bottom, button: 2 }));
    }
  }, true);

  // public bits for era files and tests
  window.ErrorOSAuroraLoad = loadAurora;
  window.ErrorOSWow = { kbMove, aurora: () => auroraLock(null), sysMenu, shutDownDialog, winX, lock: lockAny, switcher: () => { if (swOpen(false)) { clearTimeout(swT); swRender(); } }, flip: () => flipOpen(true), desks: VD, switchDesk, addDesk, arrowSnap, FEAT };
})();
