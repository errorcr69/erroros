/* ErrorOS wallpapers: the catalogue, a picker that works in every era, and per-era saving.
   All art is original and procedural (tools/wallpapers/). Wallpapers are plain background images: no live shaders.
   API: window.ErrorOSWalls = { list, open, current, apply, src } */
(function () {
  'use strict';
  const D = (id, name, file, o = {}) => ({ id, name, src: file, thumb: 'walls/thumbs/' + file.split('/').pop(), ...o });
  // era defaults (same files the era CSS already uses)
  const DESK = [
    D('2001-hills', 'Meadow', 'eras/2001-hills.webp'), D('2007-wall', 'Aurora Streaks', 'eras/2007-wall.webp'),
    D('2015-wall', 'Light Beam', 'eras/2015-wall.webp'), D('2021-wall', 'Bloom', 'eras/2021-wall.webp'),
    D('2021-dark', 'Bloom Night', 'walls/2021-dark.webp'), D('2027-wall-light', 'Silk', 'eras/2027-wall-light.webp'),
    D('2027-wall', 'Silk Aurora', 'eras/2027-wall.webp'), D('m2001-wall', 'Aqua Swoosh', 'eras/m2001-wall.webp'),
    D('m2020-wall', 'Dunes', 'eras/m2020-wall.webp'), D('m2020-dark', 'Dunes Night', 'walls/m2020-dark.webp'),
  ];
  const PHONE = [
    D('i2007-earth', 'Blue Planet', 'eras/i2007-earth.webp'), D('i2013-wall', 'Bokeh', 'eras/i2013-wall.webp'),
    D('i2017-wall', 'Paint Swirl', 'eras/i2017-wall.webp'), D('i2025-wall', 'Glass Waves', 'eras/i2025-wall.webp'),
    D('i2027-wall', 'Glass Aurora', 'eras/i2027-wall.webp'), D('p2009-wall', 'Horizon Glow', 'eras/p2009-wall.webp'),
    D('p2011-wall', 'Holo Limb', 'eras/p2011-wall.webp'), D('p2014-wall', 'Paper', 'eras/p2014-wall.webp'),
    D('p2023-wall', 'Pastel Bloom', 'eras/p2023-wall.webp'),
  ];
  // the gallery: rendered for both shapes
  const EXTRA = [['bloom-harbor', 'Bloom Harbor'], ['dawn-lake', 'Dawn Lake'], ['ocean', 'Ocean'], ['milky-way', 'Milky Way'], ['forest-fog', 'Forest Fog'],
    ['cloud-sea', 'Cloud Sea'], ['mesh', 'Gradient Mesh'], ['liquid-metal', 'Liquid Metal'], ['neon-city', 'Neon City']]
    .map(([id, name]) => D(id, name, 'walls/' + id + '.webp', { phone: 'walls/' + id + '-phone.webp', phoneThumb: 'walls/thumbs/' + id + '-phone.webp' }));
  // Ink collection: monochrome ink-anime art (AI-made with ImagineArt / Nano Banana, checked clean of watermarks)
  const INK = [['ink-beats', 'Ink · Headphones'], ['ink-ponytail', 'Ink · Ponytail'], ['ink-visor', 'Ink · Visor'], ['ink-reader', 'Ink · Reader'],
    ['ink-hood', 'Ink · Night Cat']]
    .map(([id, name]) => D(id, name, 'walls/' + id + '.webp', { phone: 'walls/' + id + '-phone.webp', phoneThumb: 'walls/thumbs/' + id + '-phone.webp' }));
  const TILES = [D('95-clouds', 'Clouds', 'walls/95-clouds.webp', { tile: true }), D('95-weave', 'Weave', 'walls/95-weave.webp', { tile: true }),
    D('95-bricks', 'Bricks', 'walls/95-bricks.webp', { tile: true })];
  const SOLIDS = [['#008080', 'Teal'], ['#0a246a', 'Navy'], ['#3a6ea5', 'Steel Blue'], ['#1f4d3a', 'Forest'], ['#4b2a5e', 'Plum'],
    ['#2b2d33', 'Graphite'], ['#000000', 'Black'], ['#d9c7a7', 'Sand'], ['#e9ecef', 'Cloud']].map(([c, name]) => ({ id: 'solid-' + c.slice(1), name, solid: c }));
  const ALL = [...DESK, ...PHONE, ...INK, ...EXTRA, ...TILES, ...SOLIDS];
  const DEFAULT = { '1995': 'solid-008080', '2001': '2001-hills', '2007': '2007-wall', '2015': 'ink-ponytail', '2021': 'ink-beats', '2027': 'ink-visor',
    m1988: null, m2001: 'm2001-wall', m2020: 'ink-reader', i2007: 'i2007-earth', i2013: 'i2013-wall', i2017: 'i2017-wall', i2025: 'i2025-wall',
    i2027: 'i2027-wall', p2009: 'p2009-wall', p2011: 'p2011-wall', p2014: 'p2014-wall', p2023: 'p2023-wall' };

  const API = () => window.ErrorOS;
  const store = { get: (k, d) => { try { const v = localStorage.getItem('deskera.' + k); return v == null ? d : JSON.parse(v); } catch { return d; } },
    set: (k, v) => { try { localStorage.setItem('deskera.' + k, JSON.stringify(v)); return true; } catch { return false; } } };
  const eraId = () => document.documentElement.dataset.era || '';
  const isPhone = () => document.body.classList.contains('mode-phone');
  const byId = id => ALL.find(w => w.id === id);
  const srcOf = (w, phone) => !w ? '' : w.solid ? '' : (phone && w.phone) || w.src;
  const thumbOf = (w, phone) => (phone && w.phoneThumb) || w.thumb;
  const list = kind => kind === 'phone' ? [...PHONE, ...INK, ...EXTRA] : kind === 'tile' ? TILES : kind === 'solid' ? SOLIDS : [...DESK, ...INK, ...EXTRA];
  const current = (era = eraId()) => store.get('wall.' + era, null);   // null = the era's own default
  const photoKey = era => 'wall.photo.' + era;

  /* ---------- applying: one small style sheet with the current era's override ---------- */
  function css(era, ch) {
    const phone = /^[ip]/.test(era);
    let bg, size = ch.fit === 'fit' ? 'contain' : 'cover', rep = 'no-repeat', col = '#000';
    if (ch.id === 'photo') { const d = store.get(photoKey(era), null); if (!d) return ''; bg = `url("${d}")`; col = '#111'; }
    else {
      const w = byId(ch.id); if (!w) return '';
      if (w.solid) { bg = 'none'; col = w.solid; }
      else { bg = `url("${srcOf(w, phone)}")`; if (w.tile || ch.fit === 'tile') { size = 'auto'; rep = 'repeat'; } col = w.solid || '#101418'; }
    }
    const v = `background:${col} ${bg} center / ${size} ${rep} !important;`;
    // light ink art: dark icon labels so they stay readable
    const ink = /^ink-(?!hood)/.test(ch.id) ? `body.era-${era} .d-icon .di-label{color:#16161a !important;text-shadow:0 0 3px rgba(255,255,255,.85) !important}` : '';
    if (!phone) return ink + `body.era-${era} .wallpaper{${v}animation:none !important}body.era-${era} .wallpaper .wp-art,body.era-${era} .wallpaper .blob{display:none !important}` +
      `body.era-${era} .tv-mini,body.era-${era} .w21-wpic{${v}}`;
    return `.phonestage.${era} .p-wall{${v}animation:none !important;filter:none}.phonestage.${era} .p-wall::after{display:none !important}` +
      `html body.phone-${era}{--x17-wall:${col} ${bg} center / ${size} ${rep} !important;--p23-wall:${bg} !important}` +
      (era === 'i2007' ? `.phonestage.i2007 .p-lock{${v}}` : '');
  }
  function apply(fade) {
    // eras whose default is an Ink wallpaper (not the file in the era CSS) get it applied like a choice
    const era = eraId(), ch = current(era) || (/^ink-/.test(DEFAULT[era] || '') ? { id: DEFAULT[era], fit: 'fill' } : null);
    let el = document.getElementById('eos-wall-css');
    const next = ch ? css(era, ch) : '';
    if (el && el.textContent === next) return;
    const target = document.querySelector(isPhone() ? '.phonestage .p-wall' : '.wallpaper');
    if (fade && target && !reduced()) crossfade(target);
    if (!el) { el = document.createElement('style'); el.id = 'eos-wall-css'; document.head.append(el); }
    el.textContent = next;
  }
  const reduced = () => document.body.classList.contains('no-motion') || matchMedia('(prefers-reduced-motion: reduce)').matches;
  function crossfade(target) {
    const cs = getComputedStyle(target), x = document.createElement('div');
    x.className = 'eos-wall-x';
    x.style.background = cs.background; x.style.backgroundColor = cs.backgroundColor;
    const r = target.getBoundingClientRect(), pr = target.offsetParent ? target.offsetParent.getBoundingClientRect() : { left: 0, top: 0 };
    Object.assign(x.style, { left: r.left - pr.left + 'px', top: r.top - pr.top + 'px', width: r.width + 'px', height: r.height + 'px' });
    target.after(x);
    requestAnimationFrame(() => requestAnimationFrame(() => x.classList.add('out')));
    setTimeout(() => x.remove(), 700);
  }
  function choose(ch) {
    const era = eraId();
    if (ch && ch.id === (DEFAULT[era] || '') && (ch.fit || 'fill') === 'fill') ch = null;
    store.set('wall.' + era, ch);
    apply(true);
    window.ErrorOSSfx && ErrorOSSfx.play('click');
  }

  /* ---------- your photo: downscale to keep localStorage small ---------- */
  function pickPhoto(done) {
    const inp = Object.assign(document.createElement('input'), { type: 'file', accept: 'image/*' });
    inp.onchange = () => {
      const f = inp.files && inp.files[0]; if (!f) return;
      const u = URL.createObjectURL(f), img = new Image();
      img.onload = () => {
        const max = 1920, k = Math.min(1, max / Math.max(img.width, img.height));
        const c = document.createElement('canvas'); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(u);
        let data = c.toDataURL('image/jpeg', .82);
        if (data.length > 1500000) data = c.toDataURL('image/jpeg', .6);
        if (!store.set(photoKey(eraId()), data)) { toast('That picture is too big to keep in this browser'); return; }
        done();
      };
      img.onerror = () => { URL.revokeObjectURL(u); toast('Could not read that picture'); };
      img.src = u;
    };
    inp.click();
  }
  const toast = m => { const a = API(); if (a && a.toast) a.toast(m); };

  /* ---------- the picker ---------- */
  function open() {
    close();
    const era = eraId(), phone = isPhone(), host = phone ? document.querySelector('.phonestage .screen') : document.body;
    if (!host) return;
    const ch = current(era) || { id: DEFAULT[era] || '', fit: 'fill' };
    const el = document.createElement('div');
    el.className = 'eos-walls' + (phone ? ' phone' : '');
    el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Wallpaper');
    const panel = document.createElement('div'); panel.className = 'eos-walls-panel';
    el.append(panel);
    const sec = (title, items) => {
      const s = document.createElement('section');
      const h = document.createElement('h3'); h.textContent = title; s.append(h);
      const g = document.createElement('div'); g.className = 'eos-walls-grid'; s.append(g);
      items.forEach(it => g.append(it)); return s;
    };
    const tile = (w, label, style, onpick) => {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'eos-wt'; b.setAttribute('role', 'radio');
      const on = w ? ch.id === w.id : false; b.setAttribute('aria-checked', String(on)); if (on) b.classList.add('on');
      const i = document.createElement('i'); Object.assign(i.style, style); b.append(i);
      const s = document.createElement('span'); s.textContent = label; b.append(s);
      b.title = label; if (w && w.id) b.dataset.id = w.id; b.onclick = onpick; return b;
    };
    const pick = w => () => { ch.id = w.id; if (w.tile) ch.fit = 'tile'; else if (ch.fit === 'tile') ch.fit = 'fill'; choose({ ...ch }); paint(); };
    const img = w => w.solid ? tile(w, w.name, { background: w.solid }, pick(w)) : tile(w, w.name, { backgroundImage: `url("${thumbOf(w, phone)}")`, backgroundSize: w.tile ? 'auto' : 'cover', backgroundRepeat: w.tile ? 'repeat' : 'no-repeat' }, pick(w));
    function paint() {
      panel.replaceChildren();
      const head = document.createElement('header');
      const t = document.createElement('h2'); t.textContent = phone ? 'Wallpaper' : 'Background';
      const x = document.createElement('button'); x.type = 'button'; x.className = 'eos-walls-x'; x.setAttribute('aria-label', 'Close'); x.textContent = '×'; x.onclick = close;
      head.append(t, x); panel.append(head);
      const body = document.createElement('div'); body.className = 'eos-walls-body'; panel.append(body);
      // fit options
      const fit = document.createElement('div'); fit.className = 'eos-walls-fit'; fit.setAttribute('role', 'radiogroup'); fit.setAttribute('aria-label', 'Fit');
      [['fill', 'Fill'], ['fit', 'Fit'], ['tile', 'Tile']].forEach(([k, n]) => {
        const b = document.createElement('button'); b.type = 'button'; b.textContent = n; b.setAttribute('role', 'radio');
        b.setAttribute('aria-checked', String((ch.fit || 'fill') === k)); if ((ch.fit || 'fill') === k) b.classList.add('on');
        b.onclick = () => { ch.fit = k; if (ch.id) choose({ ...ch }); paint(); }; fit.append(b);
      });
      const def = byId(DEFAULT[era]);
      const top = [];
      if (def) top.push(img(def)); else top.push(tile({ id: '' }, 'Era pattern', { background: '#888 repeating-conic-gradient(#fff 0 25%, #000 0 50%) 0 0 / 4px 4px' }, () => { ch.id = ''; choose(null); paint(); }));
      const photo = store.get(photoKey(era), null);
      top.push(tile({ id: 'photo' }, photo ? 'Your photo' : 'Add your photo…', photo ? { backgroundImage: `url("${photo}")`, backgroundSize: 'cover' } : { background: 'linear-gradient(135deg,#6b7a8f,#3b4656)' },
        () => photo && ch.id !== 'photo' ? (ch.id = 'photo', choose({ ...ch }), paint()) : pickPhoto(() => { ch.id = 'photo'; choose({ ...ch }); paint(); })));
      if (photo) top.push(tile(null, 'Choose another photo…', { background: 'linear-gradient(135deg,#8a95a8,#4c5566)' }, () => pickPhoto(() => { ch.id = 'photo'; choose({ ...ch }); paint(); })));
      body.append(fit, sec('This era', top), sec('Gallery', list(phone ? 'phone' : 'desk').filter(w => w !== def).map(img)),
        sec('Patterns', TILES.map(img)), sec('Colours', SOLIDS.map(w => tile(w, w.name, { background: w.solid }, pick(w)))));
      const reset = document.createElement('button'); reset.type = 'button'; reset.className = 'eos-walls-reset'; reset.textContent = 'Use the era’s default';
      reset.onclick = () => { ch.id = DEFAULT[era] || ''; ch.fit = 'fill'; choose(null); paint(); };
      body.append(reset);
    }
    paint();
    el.addEventListener('pointerdown', e => { if (e.target === el) close(); });
    el.addEventListener('keydown', e => { if (e.key === 'Escape') { e.stopPropagation(); close(); } });
    host.append(el);
    requestAnimationFrame(() => { el.classList.add('in'); const f = el.querySelector('.eos-wt.on') || el.querySelector('button'); f && f.focus({ preventScroll: true }); });
  }
  function close() { document.querySelectorAll('.eos-walls').forEach(e => e.remove()); }

  window.ErrorOSWalls = { list, open, close, current, apply, src: srcOf, byId, DEFAULT };
  const boot = () => {
    apply(false);
    new MutationObserver(() => { close(); apply(false); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-era'] });
    // the phone screen is rebuilt on start; re-apply crossfade target lazily
  };
  if (document.readyState === 'loading') addEventListener('DOMContentLoaded', boot); else boot();
})();
