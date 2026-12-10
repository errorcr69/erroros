/* ErrorOS era i2007: "Slab · Glossy 2007" — the first-generation phone OS.
   Hooks: rebuild the status bar, the lock bars, full-bleed glossy icons, and remove what the era never had
   (no notification shade, no control centre, no multitasking). */
(() => {
  const ID = 'i2007';
  const on = () => !!document.querySelector('.phonestage.' + ID);

  /* ---------- original icon artwork (57 × 57, full-bleed; the gloss is added by CSS) ---------- */
  const S = (defs, body) => `<svg class="e7-art" viewBox="0 0 57 57" aria-hidden="true"><defs>${defs}</defs>${body}</svg>`;
  const lg = (id, stops, x2 = 0, y2 = 1) => `<linearGradient id="${id}" x1="0" y1="0" x2="${x2}" y2="${y2}">${stops.map(([o, c, a]) => `<stop offset="${o}" stop-color="${c}"${a != null ? ` stop-opacity="${a}"` : ''}/>`).join('')}</linearGradient>`;
  const rg = (id, stops, cx = '50%', cy = '50%', r = '50%') => `<radialGradient id="${id}" cx="${cx}" cy="${cy}" r="${r}">${stops.map(([o, c, a]) => `<stop offset="${o}" stop-color="${c}"${a != null ? ` stop-opacity="${a}"` : ''}/>`).join('')}</radialGradient>`;
  const bg = id => `<rect width="57" height="57" fill="url(#${id})"/>`;
  function gear(cx, cy, r1, r2, n, rot = 0) {
    const pts = [];
    for (let i = 0; i < n * 4; i++) {
      const a = (i / (n * 4)) * Math.PI * 2 + rot, r = (i % 4 < 2) ? r2 : r1;
      pts.push((cx + Math.cos(a) * r).toFixed(2) + ',' + (cy + Math.sin(a) * r).toFixed(2));
    }
    return pts.join(' ');
  }
  const day = new Date();
  const ART = {
    messages: S(lg('e7msg', [[0, '#a8f07a'], [.5, '#4cc21f'], [1, '#1f8a0c']]),
      bg('e7msg') + '<path d="M28.5 12c-10.8 0-19.5 6.6-19.5 14.8 0 4.6 2.8 8.7 7.2 11.4-.4 3-2 5.7-4.3 7.6 4.4-.2 8.3-1.8 11-4.3 1.8.4 3.6.6 5.6.6 10.8 0 19.5-6.6 19.5-14.8S39.3 12 28.5 12z" fill="#fff"/>'),
    calendar: S(lg('e7cal', [[0, '#fdfdfd'], [1, '#dcdde2']]) + lg('e7calh', [[0, '#5b6f8f'], [1, '#2c3c58']]),
      bg('e7cal') + '<rect width="57" height="17" fill="url(#e7calh)"/><path d="M0 17h57" stroke="#1a2438" stroke-width="1"/>' +
      [13, 24, 33, 44].map(x => `<rect x="${x - 1.6}" y="-2" width="3.2" height="10" rx="1.6" fill="#d9dce2" stroke="#55606f" stroke-width=".6"/><circle cx="${x}" cy="10.5" r="2" fill="#1a2438"/>`).join('') +
      `<text x="28.5" y="42" text-anchor="middle" font-family="Helvetica Neue, Helvetica, Arial, sans-serif" font-size="25" font-weight="700" fill="#2c3c58" letter-spacing="-1">${day.getDate()}</text>` +
      `<text x="28.5" y="52" text-anchor="middle" font-family="Helvetica Neue, Helvetica, Arial, sans-serif" font-size="7.5" font-weight="700" fill="#7a8494">${day.toLocaleDateString('en', { weekday: 'short' }).toUpperCase()}</text>`),
    photos: S(lg('e7sky', [[0, '#1d5fbf'], [.7, '#8cc4f2'], [1, '#d6ecff']]) + lg('e7mtn', [[0, '#7d8aa0'], [1, '#3e4a5e']]) + lg('e7lake', [[0, '#3a7fcc'], [1, '#1b4f8f']]),
      bg('e7sky') + '<circle cx="43" cy="13" r="5" fill="#fff6c8"/><path d="M-2 40L17 14l9 11 8-9 25 24z" fill="url(#e7mtn)"/><path d="M17 14l-5 7 3-1 2 3 3-3 3 2zM34 16l-4 5 3-1 2 2 3-2z" fill="#fff"/>' +
      '<path d="M0 38c8-3 14-1 22-3s18-2 35 1v6H0z" fill="#3f8f2c"/><rect y="42" width="57" height="15" fill="url(#e7lake)"/><path d="M6 47h14M28 51h18M12 54h9" stroke="#bfe0ff" stroke-width="1" opacity=".7"/>'),
    camera: S(lg('e7cam', [[0, '#7c7c7c'], [.5, '#3a3a3a'], [1, '#161616']]) + rg('e7lens', [[0, '#3c5f9a'], [.45, '#0f1a33'], [.8, '#050505'], [1, '#2b2b2b']], '40%', '38%', '60%'),
      bg('e7cam') + '<circle cx="28.5" cy="28.5" r="19" fill="#0b0b0b" stroke="#9a9a9a" stroke-width="2"/><circle cx="28.5" cy="28.5" r="14" fill="url(#e7lens)"/>' +
      '<circle cx="28.5" cy="28.5" r="6" fill="#0a0f1c" stroke="#3a4a6a" stroke-width="1"/><ellipse cx="23.5" cy="22" rx="4" ry="2.6" fill="#fff" opacity=".55" transform="rotate(-30 23.5 22)"/>'),
    maps: S(lg('e7map', [[0, '#eef0dc'], [1, '#d4d8bb']]),
      bg('e7map') + '<path d="M0 40L57 22v8L0 48z" fill="#b9d89a"/><path d="M-2 18l61 16" stroke="#f3c64a" stroke-width="5"/><path d="M-2 18l61 16" stroke="#fff" stroke-width=".8" stroke-dasharray="3 3"/>' +
      '<path d="M18 -2l8 61" stroke="#fff" stroke-width="4"/><path d="M40 -2l-6 61" stroke="#fff" stroke-width="3"/><path d="M8 52c10-8 18-16 30-20s14-14 16-24" stroke="#3874d8" stroke-width="3" fill="none" stroke-linecap="round"/>' +
      '<path d="M38 6a6 6 0 0 1 6 6c0 5-6 12-6 12s-6-7-6-12a6 6 0 0 1 6-6z" fill="#e2261b" stroke="#7a0f08" stroke-width=".8"/><circle cx="38" cy="12" r="2.2" fill="#fff"/>'),
    weather: S(lg('e7wx', [[0, '#1aa0d8'], [1, '#7fd3f2']]) + rg('e7sun', [[0, '#fff6a8'], [.6, '#ffd21a'], [1, '#f09a00']]),
      bg('e7wx') + '<circle cx="36" cy="22" r="12" fill="url(#e7sun)"/>' +
      Array.from({ length: 8 }, (_, i) => `<path d="M36 5v4" stroke="#ffe36a" stroke-width="2" stroke-linecap="round" transform="rotate(${i * 45} 36 22)"/>`).join('') +
      '<path d="M12 46a8 8 0 0 1 2-15.6 11 11 0 0 1 20.6-1.4A7.6 7.6 0 0 1 44 46z" fill="#fff"/><path d="M12 46h32" stroke="#c9d8e6" stroke-width="1.2"/>'),
    clock: S(lg('e7clk', [[0, '#3a3a3a'], [1, '#000']]) + lg('e7face', [[0, '#fff'], [1, '#d6d6d6']]),
      bg('e7clk') + '<circle cx="28.5" cy="28.5" r="22" fill="url(#e7face)" stroke="#888" stroke-width="1"/>' +
      Array.from({ length: 12 }, (_, i) => `<path d="M28.5 8.5v${i % 3 ? 2.5 : 4}" stroke="#222" stroke-width="${i % 3 ? 1 : 1.8}" transform="rotate(${i * 30} 28.5 28.5)"/>`).join('') +
      '<path d="M28.5 28.5L20 19" stroke="#111" stroke-width="2.6" stroke-linecap="round"/><path d="M28.5 28.5l12 4" stroke="#111" stroke-width="1.8" stroke-linecap="round"/><path d="M28.5 32V11" stroke="#d81e12" stroke-width=".9"/><circle cx="28.5" cy="28.5" r="1.8" fill="#d81e12"/>'),
    calc: S(lg('e7calc', [[0, '#5a5a5a'], [1, '#1c1c1c']]) + lg('e7key', [[0, '#9b9b9b'], [1, '#4a4a4a']]) + lg('e7okey', [[0, '#ffb347'], [1, '#e06a00']]),
      bg('e7calc') + '<rect x="7" y="6" width="43" height="12" rx="2" fill="#c9d4b8"/><text x="47" y="16" text-anchor="end" font-family="Helvetica Neue, Helvetica, Arial, sans-serif" font-size="10" font-weight="700" fill="#2a2f22">0</text>' +
      [0, 1, 2].map(r => [0, 1, 2].map(c => `<rect x="${7 + c * 11}" y="${22 + r * 10}" width="9" height="8" rx="1.5" fill="url(#e7key)"/>`).join('')).join('') +
      '<rect x="40" y="22" width="10" height="28" rx="1.5" fill="url(#e7okey)"/><path d="M42.5 34h5M42.5 37h5" stroke="#fff" stroke-width="1.2"/>'),
    notepad: S(lg('e7pad', [[0, '#fffbe0'], [1, '#f3e7a6']]) + lg('e7cov', [[0, '#3f7fd0'], [1, '#1f4f99']]),
      bg('e7cov') + '<rect x="6" y="9" width="45" height="44" rx="2" fill="url(#e7pad)" stroke="#a89a50" stroke-width=".6"/>' +
      [17, 24, 31, 38, 45].map(y => `<path d="M9 ${y}h39" stroke="#e39a9a" stroke-width=".8"/>`).join('') +
      [11, 18, 25, 32, 39, 46].map(x => `<rect x="${x - 1.4}" y="4" width="2.8" height="9" rx="1.4" fill="#e6e8ec" stroke="#5c6470" stroke-width=".6"/>`).join('') +
      '<path d="M12 21.5c3-2 6-2 9 0s6 1.5 9-.5M12 28.5c4-2 8-1 12 0" stroke="#33425a" stroke-width="1" fill="none"/>'),
    settings: S(lg('e7set', [[0, '#c9ced6'], [.5, '#8b929c'], [1, '#5f6670']]) + lg('e7gear', [[0, '#5a6069'], [1, '#2e3238']]),
      bg('e7set') + `<polygon points="${gear(22, 24, 12, 15.5, 10)}" fill="url(#e7gear)"/><circle cx="22" cy="24" r="5" fill="#9aa0a8"/>` +
      `<polygon points="${gear(39, 40, 8, 11, 8, .2)}" fill="url(#e7gear)"/><circle cx="39" cy="40" r="3.4" fill="#9aa0a8"/>`),
    paint: S(lg('e7pt', [[0, '#e6c79a'], [1, '#a87a3e']]),
      bg('e7pt') + '<path d="M28 9c-11 0-20 8-20 18.5S17 47 27 47c3 0 4-2 3-4.5s.5-5 3.5-5H38c6 0 10-4 10-9.5C48 17 39 9 28 9z" fill="#fbf5ea" stroke="#8a6a3a" stroke-width=".8"/>' +
      '<circle cx="18" cy="24" r="3.6" fill="#e3261b"/><circle cx="26" cy="16.5" r="3.6" fill="#f5c400"/><circle cx="36" cy="18.5" r="3.6" fill="#2aa52a"/><circle cx="41" cy="27" r="3.4" fill="#2468d8"/><circle cx="18" cy="35" r="3.4" fill="#8e2fc2"/>'),
    mines: S(lg('e7mn', [[0, '#9aa6b2'], [1, '#4a5560']]),
      bg('e7mn') + '<circle cx="28.5" cy="30" r="11" fill="#151515"/><path d="M28.5 13v34M11.5 30h34M16.5 18l24 24M40.5 18l-24 24" stroke="#151515" stroke-width="3" stroke-linecap="round"/><circle cx="24.5" cy="26" r="3" fill="#fff" opacity=".9"/>'),
    files: S(lg('e7fs', [[0, '#7fb2f0'], [1, '#2a64c0']]) + lg('e7fld', [[0, '#ffe08a'], [1, '#e9a92a']]),
      bg('e7fs') + '<path d="M9 17a3 3 0 0 1 3-3h10l3 4h20a3 3 0 0 1 3 3v21a3 3 0 0 1-3 3H12a3 3 0 0 1-3-3z" fill="url(#e7fld)" stroke="#a86f10" stroke-width=".8"/><path d="M9 24h39" stroke="#fff3c4" stroke-width="1"/>'),
    terminal: S(lg('e7tm', [[0, '#3a3a3a'], [1, '#050505']]),
      bg('e7tm') + '<path d="M12 21l9 7.5-9 7.5" stroke="#5cf04a" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M25 37h17" stroke="#5cf04a" stroke-width="3" stroke-linecap="round"/>'),
    about: S(lg('e7ab', [[0, '#6aa7ff'], [1, '#1b4fb5']]),
      bg('e7ab') + '<rect x="11" y="13" width="35" height="24" rx="4" fill="none" stroke="#fff" stroke-width="3"/><circle cx="28.5" cy="25" r="4.5" fill="#fff"/><rect x="22" y="41" width="13" height="3.4" rx="1.7" fill="#fff"/>'),
    phone: S(lg('e7ph', [[0, '#9bea73'], [.5, '#3fb51c'], [1, '#17800a']]),
      bg('e7ph') + '<path d="M18.5 11.5l5-1.5 4 9-3.4 3a21 21 0 0 0 11.6 11.6l3-3.4 9 4-1.5 5c-.6 2-2.6 3.3-4.6 3C26.7 41 16 30.3 14.8 16c-.2-2 1.4-4 3.7-4.5z" fill="#fff"/>'),
    mail: S(lg('e7ml', [[0, '#9cd0ff'], [.5, '#3e8fe6'], [1, '#1559c4']]) + lg('e7env', [[0, '#fff'], [1, '#dfe6ee']]),
      bg('e7ml') + '<rect x="8" y="15" width="41" height="28" rx="2" fill="url(#e7env)" stroke="#7a8a9e" stroke-width=".8"/><path d="M8.5 16l20 15 20-15" stroke="#8b99aa" stroke-width="1.4" fill="none"/><path d="M8.5 42.5l15-13M48.5 42.5l-15-13" stroke="#b5c0cc" stroke-width="1"/>'),
    browser: S(lg('e7br', [[0, '#e8f3ff'], [1, '#a9c6e6']]) + rg('e7glb', [[0, '#8fd0ff'], [.7, '#2a7fd6'], [1, '#124f9e']], '40%', '35%', '65%'),
      bg('e7br') + '<circle cx="28.5" cy="28.5" r="20" fill="url(#e7glb)" stroke="#0d3c78" stroke-width="1"/><g fill="none" stroke="#fff" stroke-width="1.4" opacity=".85"><path d="M8.5 28.5h40M28.5 8.5c7 6 7 34 0 40M28.5 8.5c-7 6-7 34 0 40M11.5 18.5h34M11.5 38.5h34"/></g>'),
    music: S(lg('e7mu', [[0, '#7fc4ff'], [.5, '#2f7fe0'], [1, '#173f9c']]) + lg('e7spk', [[0, '#5a5f68'], [1, '#22262c']]),
      bg('e7mu') + '<circle cx="28.5" cy="28.5" r="19" fill="url(#e7spk)" stroke="#c9d6e8" stroke-width="2"/><circle cx="28.5" cy="28.5" r="12" fill="#14171c" stroke="#3c434d" stroke-width="1.5"/>' +
      '<path d="M31 17v13.5" stroke="#fff" stroke-width="2.4"/><path d="M31 17c2 2.5 5.5 3 6 6" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round"/><ellipse cx="27.6" cy="31" rx="4.2" ry="3.2" fill="#fff" transform="rotate(-20 27.6 31)"/>'),
  };
  const LABEL = { messages: 'Text', notepad: 'Notes' };

  const SIG = '<svg class="e7-sig" viewBox="0 0 19 11" aria-hidden="true">' + [0, 1, 2, 3, 4].map(i => `<rect x="${i * 4}" y="${8 - i * 2}" width="3" height="${3 + i * 2}"/>`).join('') + '</svg>';
  const WIFI = '<svg class="e7-wifi" viewBox="0 0 16 12" aria-hidden="true"><path d="M8 11.5L5.6 8.6a3.6 3.6 0 0 1 4.8 0zM4.4 7.2L2.9 5.4a7.8 7.8 0 0 1 10.2 0l-1.5 1.8a5.6 5.6 0 0 0-7.2 0zM1.7 4L.2 2.2a12 12 0 0 1 15.6 0L14.3 4a9.8 9.8 0 0 0-12.6 0z"/></svg>';

  function dressIcons(root) {
    root.querySelectorAll('.p-app-ic[data-app]').forEach(b => {
      const id = b.dataset.app, ic = b.querySelector('.ic');
      if (!ic || ic.querySelector('.e7-art')) return;
      if (ART[id]) ic.insertAdjacentHTML('afterbegin', ART[id]);
      else ic.classList.add('e7-plain');
      if (LABEL[id]) { const l = b.querySelector('.lbl'); if (l) l.textContent = LABEL[id]; }
    });
  }

  function guard(stage, P) {
    // The first phone OS had no notification shade, no control centre and no app switcher: close them at once if anything opens them.
    const screen = stage.querySelector('.screen');
    const mo = new MutationObserver(() => {
      if (!on()) return mo.disconnect();
      const cc = screen.querySelector('.p-cc.open'); if (cc) P.toggleCC(false);
      const nc = screen.querySelector('.p-nc.open'); if (nc) { nc.classList.remove('open'); stage.classList.remove('shade-open'); }
      if (screen.querySelector('.p-recents')) P.toggleRecents();
      const w = screen.querySelector('.p-wall.blur'); if (w) w.classList.remove('blur');
    });
    mo.observe(screen, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] });
  }

  /* springboard paging with a mouse drag, and clickable dots (touch already scrolls natively) */
  function pager(pages, dots) {
    if (pages.dataset.e7pager) return; pages.dataset.e7pager = '1';
    const go = i => pages.scrollTo({ left: Math.max(0, i) * pages.clientWidth, behavior: 'smooth' });
    let x0 = null, s0 = 0, moved = false;
    pages.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse' || e.button) return; x0 = e.clientX; s0 = pages.scrollLeft; moved = false; });
    pages.addEventListener('pointermove', e => { if (x0 == null) return; const dx = e.clientX - x0; if (Math.abs(dx) > 6) moved = true; if (moved) { pages.style.scrollSnapType = 'none'; pages.scrollLeft = s0 - dx; } });
    const end = e => {
      if (x0 == null) return; const dx = e.clientX - x0; x0 = null; pages.style.scrollSnapType = '';
      if (!moved) return; const w = pages.clientWidth || 1;
      go(Math.round(s0 / w) + (dx < -w * .15 ? 1 : dx > w * .15 ? -1 : 0));
    };
    pages.addEventListener('pointerup', end); pages.addEventListener('pointercancel', end); pages.addEventListener('pointerleave', end);
    pages.addEventListener('click', e => { if (moved) { e.stopPropagation(); e.preventDefault(); moved = false; } }, true);
    dots.addEventListener('click', e => { const i = [...dots.children].indexOf(e.target); if (i >= 0) go(i); });
  }

  /* ---------- the apps, dressed the 2007 way ---------- */
  const G = {
    plus: '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 3v14M3 10h14" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg>',
    compose: '<svg viewBox="0 0 22 20" aria-hidden="true"><path d="M2.5 4.5h10M2.5 4.5v13h13v-8" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M8 13l1-3.5L17.5 1l2.5 2.5L11.5 12z" fill="currentColor"/></svg>',
    save: '<svg viewBox="0 0 24 18" aria-hidden="true"><rect x="1.5" y="1.5" width="21" height="15" rx="1.5" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M2 2.5l10 7.5 10-7.5" fill="none" stroke="currentColor" stroke-width="1.8"/></svg>',
    pages: '<svg viewBox="0 0 22 20" aria-hidden="true"><rect x="6.5" y="1.5" width="13" height="12" rx="1" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M3.5 5.5v11h12" fill="none" stroke="currentColor" stroke-width="1.8"/></svg>',
    book: '<svg viewBox="0 0 22 20" aria-hidden="true"><path d="M11 4.5C8.5 2.5 5 2 1.5 2.5v13c3.5-.5 7 0 9.5 2 2.5-2 6-2.5 9.5-2v-13c-3.5-.5-7 0-9.5 2zM11 4.5v13" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>',
  };
  const barBtn = (v, btn, glyph, label) => {
    const bar = v.querySelector('.p-appbar'); if (!bar || !btn) return;
    btn.classList.add('e7-barbtn'); if (glyph) { btn.innerHTML = glyph; btn.setAttribute('aria-label', label); btn.title = label; }
    bar.append(btn);
  };
  const keepTitle = (v, t) => {
    const el = v.querySelector('.ab-title'); if (!el) return;
    el._e7t = t; el.textContent = t;
    if (el._e7mo) return;
    el._e7mo = new MutationObserver((_, mo) => { if (!el.isConnected) return mo.disconnect(); if (el.textContent !== el._e7t) el.textContent = el._e7t; });
    el._e7mo.observe(el, { childList: true, characterData: true, subtree: true });
  };

  function calc(v, body) {
    const root = body.querySelector('.calc'); if (!root || root.dataset.e7) return; root.dataset.e7 = '1';
    const scr = root.querySelector('.calc-screen'), old = root.querySelector('.calc-keys');
    let cur = '0', prev = null, op = null, fresh = true, mem = 0;
    const fn = { '+': (a, b) => a + b, '−': (a, b) => a - b, '×': (a, b) => a * b, '÷': (a, b) => b === 0 ? NaN : a / b };
    const show = () => { if (cur === 'NaN' || cur === 'Infinity' || cur === '-Infinity') cur = 'Error'; scr.textContent = cur.length > 12 ? Number(cur).toPrecision(8).replace(/\.?0+(e|$)/, '$1') : cur; };
    const num = () => Number(cur) || 0;
    const press = k => {
      if (/\d/.test(k)) { cur = fresh || cur === '0' || cur === 'Error' ? k : cur.length < 12 ? cur + k : cur; fresh = false; }
      else if (k === '.') { if (fresh || cur === 'Error') { cur = '0.'; fresh = false; } else if (!cur.includes('.')) cur += '.'; }
      else if (k === 'C') { cur = '0'; prev = op = null; fresh = true; }
      else if (k === '±') { if (cur !== '0' && cur !== 'Error') cur = cur.startsWith('-') ? cur.slice(1) : '-' + cur; }
      else if (k === 'mc') mem = 0;
      else if (k === 'm+') { mem += num(); fresh = true; }
      else if (k === 'm−') { mem -= num(); fresh = true; }
      else if (k === 'mr') { cur = String(mem); fresh = true; }
      else if (k === '=') { if (op) { cur = String(+fn[op](prev, num()).toPrecision(12)); prev = op = null; fresh = true; } }
      else { if (op && !fresh) cur = String(+fn[op](prev, num()).toPrecision(12)); prev = num(); op = k; fresh = true; }
      grid.querySelectorAll('.e7-op').forEach(b => b.classList.toggle('e7-hot', b.dataset.k === op && fresh));
      grid.querySelector('[data-k="mr"]').classList.toggle('e7-mem', mem !== 0);
      show();
    };
    const K = ['mc', 'm+', 'm−', 'mr', 'C', '±', '÷', '×', '7', '8', '9', '−', '4', '5', '6', '+', '1', '2', '3', '=', '0', '.'];
    const grid = document.createElement('div'); grid.className = 'calc-keys e7-keys';
    K.forEach(k => {
      const b = document.createElement('button'); b.type = 'button'; b.textContent = k; b.dataset.k = k;
      b.className = 'btn' + (/^m/.test(k) ? ' e7-m' : /^[C±÷×−+]$/.test(k) ? ' e7-op' : k === '=' ? ' eq' : '') + (k === '0' ? ' e7-zero' : '');
      b.setAttribute('aria-label', { 'm−': 'memory minus', 'm+': 'memory plus', mc: 'memory clear', mr: 'memory recall', '±': 'plus minus', C: 'clear' }[k] || k);
      b.addEventListener('click', () => press(k)); grid.append(b);
    });
    old.replaceWith(grid); show();
    const map = { '*': '×', x: '×', '/': '÷', '-': '−', '+': '+', Enter: '=', '=': '=', Escape: 'C', Backspace: 'C', Delete: 'C', '.': '.', ',': '.' };
    body.addEventListener('keydown', e => {
      const k = /^\d$/.test(e.key) ? e.key : map[e.key]; if (!k) return;
      e.preventDefault(); e.stopImmediatePropagation(); press(k);
      const b = grid.querySelector(`[data-k="${k}"]`); if (b) { b.classList.add('e7-down'); setTimeout(() => b.classList.remove('e7-down'), 120); }
    }, true);
  }

  const CLOCKS = [['Cupertino', 'America/Los_Angeles'], ['New York', 'America/New_York'], ['London', 'Europe/London'], ['Tokyo', 'Asia/Tokyo']];
  const face = night => `<svg viewBox="0 0 60 60" aria-hidden="true"><defs><linearGradient id="e7f${night ? 'n' : 'd'}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${night ? '#3a3a3a' : '#fff'}"/><stop offset="1" stop-color="${night ? '#0a0a0a' : '#d9d9d9'}"/></linearGradient></defs>` +
    `<circle cx="30" cy="30" r="28" fill="url(#e7f${night ? 'n' : 'd'})" stroke="${night ? '#555' : '#9a9a9a'}" stroke-width="1.5"/>` +
    Array.from({ length: 12 }, (_, i) => `<path d="M30 5v${i % 3 ? 3 : 5}" stroke="${night ? '#ddd' : '#222'}" stroke-width="${i % 3 ? 1.2 : 2}" transform="rotate(${i * 30} 30 30)"/>`).join('') +
    `<path class="hh" d="M30 30V15" stroke="${night ? '#fff' : '#111'}" stroke-width="3" stroke-linecap="round"/><path class="mh" d="M30 30V9" stroke="${night ? '#fff' : '#111'}" stroke-width="2" stroke-linecap="round"/>` +
    `<path class="sh" d="M30 34V7" stroke="#d81e12" stroke-width="1"/><circle cx="30" cy="30" r="2" fill="#d81e12"/></svg>`;
  function clock(v, body) {
    const old = body.firstElementChild; if (!old || old.dataset.e7) return; old.dataset.e7 = '1';
    const kids = [...old.children]; // big time, date, "Stopwatch", stopwatch digits, buttons
    const here = (() => { try { return Intl.DateTimeFormat().resolvedOptions().timeZone; } catch { return ''; } })();
    const list = [[(here.split('/').pop() || 'Local').replace(/_/g, ' '), here], ...CLOCKS.filter(c => c[1] !== here)].slice(0, 4);
    const wc = document.createElement('div'); wc.className = 'e7-world';
    const rows = list.map(([city, zone]) => {
      const r = document.createElement('div'); r.className = 'e7-wrow';
      r.innerHTML = `<span class="e7-face"></span><span class="e7-city"><b>${city}</b><small></small></span><span class="e7-wt"></span>`;
      wc.append(r); return { r, zone };
    });
    const sw = document.createElement('div'); sw.className = 'e7-sw';
    sw.append(kids[3], kids[4]); kids[4].classList.add('e7-swbtns');
    const [startB, resetB] = kids[4].querySelectorAll('.btn');
    const tone = () => { startB.classList.toggle('e7-stop', startB.textContent === 'Stop'); };
    startB.addEventListener('click', tone); resetB.classList.add('e7-reset');
    kids.forEach(k => k.isConnected && k.parentNode === old && k.remove());
    /* Alarm: pinstripe grouped list with the classic ON/OFF switch */
    const al = document.createElement('div'); al.className = 'e7-alarm';
    const alOn = () => { try { return localStorage.getItem('deskera.e7alarm') !== '0'; } catch { return true; } };
    al.innerHTML = '<div class="e7-al-group"><div class="e7-al-row"><span class="e7-al-t"><b>7:00</b><small>AM</small><em>Alarm</em></span><button type="button" class="e7-sw-tg" role="switch"><i></i></button></div></div>';
    const tg = al.querySelector('.e7-sw-tg');
    const paintTg = on => { tg.classList.toggle('on', on); tg.setAttribute('aria-checked', String(on)); tg.querySelector('i').textContent = on ? 'ON' : 'OFF'; };
    paintTg(alOn());
    tg.onclick = () => { const on = !tg.classList.contains('on'); paintTg(on); try { localStorage.setItem('deskera.e7alarm', on ? '1' : '0'); } catch { /* private mode */ } };
    /* Timer: hours / minutes readout over a green Start bar */
    const tm = document.createElement('div'); tm.className = 'e7-timer';
    tm.innerHTML = '<button type="button" class="e7-tm-read"><span><b class="e7-tm-h">0</b><small>hours</small></span><span><b class="e7-tm-m">15</b><small>mins</small></span></button>' +
      '<div class="e7-tm-ends"><span>When Timer Ends</span><span class="e7-tm-tone">Marimba</span></div><button type="button" class="e7-tm-go">Start</button>';
    let tMins = 15, tLeft = 0, tEnd = 0, tIv = 0;
    const tRead = tm.querySelector('.e7-tm-read'), tGo = tm.querySelector('.e7-tm-go');
    const tDraw = () => {
      const secs = tIv ? Math.ceil(tLeft) : tMins * 60;
      tm.querySelector('.e7-tm-h').textContent = tIv ? Math.floor(secs / 3600) + ':' + String(Math.floor(secs / 60) % 60).padStart(2, '0') : String(Math.floor(secs / 3600));
      tm.querySelector('.e7-tm-m').textContent = tIv ? String(secs % 60).padStart(2, '0') : String(Math.floor(secs / 60) % 60);
      tRead.classList.toggle('run', !!tIv);
      tGo.textContent = tIv ? 'Cancel' : 'Start'; tGo.classList.toggle('e7-stop', !!tIv);
    };
    const tStop = () => { clearInterval(tIv); tIv = 0; };
    tRead.onclick = () => { if (tIv) return; const L = [1, 5, 10, 15, 30, 45, 60, 90]; tMins = L[(L.indexOf(tMins) + 1) % L.length]; tDraw(); };
    tGo.onclick = () => {
      if (tIv) { tStop(); tDraw(); return; }
      tEnd = Date.now() + tMins * 60000; tLeft = tMins * 60;
      tIv = setInterval(() => {
        if (!tm.isConnected) { tStop(); return; }
        tLeft = Math.max(0, (tEnd - Date.now()) / 1000);
        if (tLeft <= 0) { tStop(); if (window.DeskEra) window.DeskEra.toast('Timer Done'); }
        tDraw();
      }, 250);
      tDraw();
    };
    tDraw();
    const tabs = document.createElement('nav'); tabs.className = 'e7-tabs';
    const TABS = [['World Clock', '<svg viewBox="0 0 30 30"><circle cx="15" cy="15" r="11.5" fill="none" stroke="currentColor" stroke-width="2.4"/><path d="M15 8v7l5 3" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>', wc],
      ['Alarm', '<svg viewBox="0 0 30 30"><circle cx="15" cy="16.5" r="10" fill="none" stroke="currentColor" stroke-width="2.4"/><path d="M15 11v6h4M5 8.5l4.5-4M25 8.5l-4.5-4M8.5 26l2-2.5M21.5 26l-2-2.5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>', al],
      ['Stopwatch', '<svg viewBox="0 0 30 30"><circle cx="15" cy="17" r="10.5" fill="none" stroke="currentColor" stroke-width="2.4"/><path d="M15 17v-6M12 3.5h6M15 3.5v3" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>', sw],
      ['Timer', '<svg viewBox="0 0 30 30"><path d="M8 4h14M8 26h14M10 4c0 6 10 7 10 11s-10 5-10 11M20 4c0 6-10 7-10 11s10 5 10 11" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>', tm]];
    const pick = i => { TABS.forEach(([, , p], j) => { p.hidden = i !== j; tabs.children[j].classList.toggle('on', i === j); }); keepTitle(v, TABS[i][0]); };
    TABS.forEach(([name, ic], i) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'e7-tab'; b.innerHTML = ic + `<span>${name}</span>`; b.onclick = () => pick(i); tabs.append(b); });
    old.removeAttribute('style'); old.className = 'e7-clock'; old.append(wc, al, sw, tm, tabs); pick(0);
    const tick = () => {
      if (!old.isConnected) return;
      const now = new Date();
      rows.forEach(({ r, zone }) => {
        let parts; try { parts = new Intl.DateTimeFormat('en-US', { timeZone: zone || undefined, hour: 'numeric', minute: '2-digit', second: '2-digit', hour12: false, weekday: 'short' }).formatToParts(now); } catch { parts = []; }
        const g = t => +((parts.find(p => p.type === t) || {}).value || 0);
        const H = g('hour') % 24, M = g('minute'), S = g('second'), night = H < 6 || H >= 18;
        if (r._n !== night) { r._n = night; r.querySelector('.e7-face').innerHTML = face(night); }
        const f = r.querySelector('svg');
        f.querySelector('.hh').setAttribute('transform', `rotate(${(H % 12) * 30 + M / 2} 30 30)`);
        f.querySelector('.mh').setAttribute('transform', `rotate(${M * 6} 30 30)`);
        f.querySelector('.sh').setAttribute('transform', `rotate(${S * 6} 30 30)`);
        const lh = now.getHours(), off = Math.round(((H - lh + 36) % 24) - 12);
        r.querySelector('small').textContent = off === 0 ? 'Today' : (off > 0 ? '+' : '') + off + ' hours';
        r.querySelector('.e7-wt').textContent = `${H % 12 || 12}:${String(M).padStart(2, '0')} ${H < 12 ? 'AM' : 'PM'}`;
      });
      setTimeout(tick, 1000 - now.getMilliseconds());
    };
    tick();
  }

  function dressApp(id, v, body) {
    if (/^(calc|camera|weather|music|clock)$/.test(id)) v.classList.add('e7-dark');
    if (/^(calc|camera|weather|browser|phone)$/.test(id)) v.classList.add('e7-nobar');
    if (id === 'music') keepTitle(v, 'Now Playing');
    switch (id) {
      case 'calc': calc(v, body); break;
      case 'clock': clock(v, body); break;
      case 'notepad': {
        keepTitle(v, 'Notes');
        const btns = [...body.querySelectorAll('.notepad .toolbar .btn')];
        const [nw, sv, dl] = btns;
        if (dl) dl.classList.add('e7-hide');
        if (nw) barBtn(v, nw, G.plus, 'New note');
        if (sv) { sv.innerHTML = G.save; sv.setAttribute('aria-label', 'Save note'); sv.title = 'Save'; sv.classList.add('e7-glyph'); }
        break;
      }
      case 'messages': case 'mail': {
        const nb = body.querySelector('.ap-side .ap-head .ap-new');
        if (nb) barBtn(v, nb, G.compose, nb.getAttribute('aria-label') || 'New');
        if (id === 'messages') keepTitle(v, 'Text Messages');
        if (id === 'mail') keepTitle(v, 'Inbox');
        break;
      }
      case 'files': keepTitle(v, 'Documents'); break;
      case 'browser': {
        const b = body.querySelector('.browser'); if (!b || b.dataset.e7) break; b.dataset.e7 = '1';
        const tb = b.querySelector('.toolbar'), btns = [...tb.querySelectorAll(':scope > .btn')];
        const bottom = document.createElement('div'); bottom.className = 'toolbar e7-btm';
        const [homeB, tabB] = [btns[0], btns[btns.length - 1]];
        if (homeB) { homeB.innerHTML = G.book; homeB.setAttribute('aria-label', 'Start page'); homeB.title = 'Start page'; homeB.classList.add('e7-glyph'); bottom.append(homeB); }
        if (tabB && tabB !== homeB) { tabB.innerHTML = G.pages; tabB.setAttribute('aria-label', 'Open in a new page'); tabB.title = 'Open in a new page'; tabB.classList.add('e7-glyph'); bottom.append(tabB); }
        const go = tb.querySelector('form .btn'); if (go) { go.innerHTML = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M16 10a6 6 0 1 1-1.8-4.3M16 3v4h-4" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>'; go.setAttribute('aria-label', 'Go'); go.classList.add('e7-go'); }
        const ttl = document.createElement('div'); ttl.className = 'e7-ptitle'; ttl.textContent = 'Start page'; tb.prepend(ttl);
        const fr = b.querySelector('iframe');
        if (fr) fr.addEventListener('load', () => { let t = ''; try { t = fr.contentDocument && fr.contentDocument.title; } catch {} const f = tb.querySelector('.field'); ttl.textContent = t || (f && f.value ? f.value.replace(/^https?:\/\//, '').split('/')[0] : 'Start page'); });
        b.append(bottom);
        break;
      }
    }
  }

  (window.DeskEraHooks = window.DeskEraHooks || {})[ID] = {
    boot() {},
    phone(api) {
      const { $, h } = api;
      const stage = $('#phonestage');
      if (!stage || !stage.classList.contains(ID)) return;
      const screen = $('.screen', stage);

      /* status bar: bars + carrier + Wi-Fi fan at left, bold time centred, battery right */
      const st = $('.p-status', screen);
      const car = $('.p-carrier', st);
      if (car && !car.querySelector('.e7-sig')) {
        const sv = car.querySelector('svg'); if (sv) sv.remove();
        car.insertAdjacentHTML('afterbegin', SIG);
        car.insertAdjacentHTML('beforeend', WIFI);
      }

      /* lock: a translucent top bar (time + date) and bottom bar (the slider) over original art */
      const lock = $('.p-lock', screen);
      if (lock && !$('.e7-top', lock)) {
        const top = h('div', { class: 'e7-top' });
        top.append($('.p-lock-time', lock), $('.p-lock-date', lock));
        lock.insertBefore(top, lock.firstChild);
        const knob = $('.slide-unlock .knob', lock);
        if (knob) { knob.innerHTML = '<svg viewBox="0 0 30 24" aria-hidden="true"><defs><linearGradient id="e7arr" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a9a9a9"/><stop offset="1" stop-color="#6b6b6b"/></linearGradient></defs><path d="M2 8.5h14V2l12 10-12 10v-6.5H2z" fill="url(#e7arr)"/></svg>'; knob.setAttribute('aria-label', 'Slide to unlock'); knob.setAttribute('role', 'button'); }
      }

      /* home: original full-bleed icon art. The first OS had one springboard: pull the overflow page onto page 1 (4 x 4 grid). */
      const pagesEl = $('.p-pages', screen), grids = pagesEl ? [...pagesEl.querySelectorAll('.p-grid')] : [];
      if (grids.length > 1) {
        const room = 16 - grids[0].children.length;
        const extra = grids.slice(1).flatMap(g => [...g.children]);
        if (extra.length <= room) {
          extra.forEach(b => grids[0].append(b)); grids.slice(1).forEach(g => g.remove());
          const d = $('.p-dots', screen); if (d) [...d.children].slice(1).forEach(i => i.remove());
        }
      }
      dressIcons(screen);
      const dots = $('.p-dots', screen);
      if (dots) dots.classList.toggle('e7-one', dots.children.length < 2);
      if (pagesEl && dots) pager(pagesEl, dots);

      /* full-screen phones have no bezel: give the screen a round home button of its own */
      const nav = $('.p-nav', screen);
      if (nav && !$('.e7-home', nav)) nav.append(h('button', { class: 'e7-home', type: 'button', 'aria-label': 'Home button', onclick: () => api.Phone.home() }));

      /* the sleep/wake button on the top edge locks the phone */
      const pw = $('.sb-power', stage);
      if (pw && !pw.dataset.e7) { pw.dataset.e7 = '1'; pw.title = 'Sleep/Wake'; pw.addEventListener('click', () => { if (on()) api.Phone.relock(); }); }

      guard(stage, api.Phone);
    },
  };

  if (!window.__era_i2007) {
    window.__era_i2007 = true;
    document.addEventListener('deskera:phone-app', e => {
      if (!on()) return;
      const v = e.detail && e.detail.el; if (!v) return;
      dressIcons(v);
      try { dressApp(e.detail.app, v, e.detail.body || v.querySelector('.p-appbody')); } catch (err) { console.warn('i2007 app dress', err); }
    });
  }
})();
