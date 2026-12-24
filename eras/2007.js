/* ErrorOS era 2007 "Glass 2009": hooks.
   Glass client frames, the Explorer chrome, Start menu details, the volume
   popup and network list, the clock flyout, taskbar thumbnails and Peek. */
(() => {
  const isEra = () => document.body.classList.contains('era-2007');
  let A = null;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const mk = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
  const btn = (cls, label, html) => { const b = mk('button', cls, html); b.type = 'button'; if (label) b.setAttribute('aria-label', label); return b; };
  const sv = (body, vb = '0 0 24 24') => `<svg viewBox="${vb}" aria-hidden="true">${body}</svg>`;

  const ART = {
    star: sv('<path d="M12 2.8l2.7 5.6 6.1.8-4.5 4.2 1.1 6-5.4-2.9-5.4 2.9 1.1-6-4.5-4.2 6.1-.8z" fill="#f7c23e" stroke="#b37d12" stroke-width=".8"/>'),
    lib: sv('<rect x="3" y="6" width="5" height="14" rx="1" fill="#e9b949" stroke="#a87a1a" stroke-width=".6"/><rect x="9" y="4" width="5" height="16" rx="1" fill="#5aa0e6" stroke="#2c6aa8" stroke-width=".6"/><rect x="15" y="7" width="5.5" height="13" rx="1" fill="#7cc15a" stroke="#3f8124" stroke-width=".6" transform="rotate(-8 17.7 13.5)"/>'),
    desk: sv('<rect x="2.5" y="4" width="19" height="13" rx="1.4" fill="#cfd8e3" stroke="#56677c"/><rect x="4" y="5.5" width="16" height="10" fill="#3d8fe0"/><path d="M4 15.5c4-4 9-5 16-4v4z" fill="#69c3ff"/><rect x="9" y="18" width="6" height="2" fill="#8a97a8"/>'),
    net: sv('<rect x="1.5" y="5" width="10" height="7.5" rx="1" fill="#cfd8e3" stroke="#56677c"/><rect x="2.8" y="6.3" width="7.4" height="5" fill="#3d8fe0"/><rect x="12.5" y="10" width="10" height="7.5" rx="1" fill="#cfd8e3" stroke="#56677c"/><rect x="13.8" y="11.3" width="7.4" height="5" fill="#3d8fe0"/><path d="M6.5 13v6h11.5v-1.5" stroke="#3a7a2a" stroke-width="1.4" fill="none"/>'),
    globe: sv('<circle cx="12" cy="12" r="9" fill="#3f9be8" stroke="#1d5fa8"/><path d="M5 8c3 1 4 4 7 3s2-5 6-4M6 16c2-1 5 0 6 2s4 1 6-1" stroke="#7fd36a" stroke-width="2.4" fill="none" stroke-linecap="round"/>'),
    speaker: sv('<defs><linearGradient id="w7sp" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#eef2f6"/><stop offset="1" stop-color="#9aa6b4"/></linearGradient></defs><rect x="8" y="2.5" width="16" height="27" rx="2" fill="url(#w7sp)" stroke="#4f5d6e"/><circle cx="16" cy="9" r="3.2" fill="#3b4654" stroke="#202a36"/><circle cx="16" cy="20" r="6" fill="#3b4654" stroke="#202a36"/><circle cx="16" cy="20" r="2.4" fill="#6c7a8b"/><circle cx="14.6" cy="18.6" r=".9" fill="#c9d3de"/>', '0 0 32 32'),
    views: sv('<rect x="3" y="3" width="7" height="7" fill="#6f8fb8"/><rect x="14" y="3" width="7" height="7" fill="#6f8fb8"/><rect x="3" y="14" width="7" height="7" fill="#6f8fb8"/><rect x="14" y="14" width="7" height="7" fill="#6f8fb8"/>'),
    pane: sv('<rect x="3" y="4" width="18" height="16" fill="#fff" stroke="#5e7593"/><rect x="13" y="5" width="7" height="14" fill="#cfe0f3"/>'),
  };

  const oi = b => `<svg viewBox="0 0 16 16" aria-hidden="true">${b}</svg>`;
  const OI = {
    cut: oi('<circle cx="4.5" cy="12" r="2.2" fill="none" stroke="#3a4a5c" stroke-width="1.3"/><circle cx="11.5" cy="12" r="2.2" fill="none" stroke="#3a4a5c" stroke-width="1.3"/><path d="M6 10.5L11.5 2M10 10.5L4.5 2" stroke="#8a97a6" stroke-width="1.3"/>'),
    copy: oi('<rect x="2" y="2" width="8" height="10" fill="#fff" stroke="#56677c"/><rect x="6" y="5" width="8" height="10" fill="#fff" stroke="#56677c"/><path d="M8 8h4M8 10h4M8 12h3" stroke="#8fa8c4"/>'),
    paste: oi('<rect x="2.5" y="2.5" width="10" height="12" rx="1" fill="#c99b5a" stroke="#7a5524"/><rect x="5" y="1.5" width="5" height="3" rx=".6" fill="#d6dee8" stroke="#56677c"/><rect x="6" y="6" width="8" height="9" fill="#fff" stroke="#8a97a6"/>'),
    undo: oi('<path d="M5 4L2 7l3 3" fill="none" stroke="#1d5fa8" stroke-width="1.6"/><path d="M2.5 7H10a3.5 3.5 0 0 1 0 7H7" fill="none" stroke="#1d5fa8" stroke-width="1.6"/>'),
    redo: oi('<path d="M11 4l3 3-3 3" fill="none" stroke="#1d5fa8" stroke-width="1.6"/><path d="M13.5 7H6a3.5 3.5 0 0 0 0 7h3" fill="none" stroke="#1d5fa8" stroke-width="1.6"/>'),
    layout: oi('<rect x="1.5" y="2.5" width="13" height="11" fill="#fff" stroke="#56677c"/><rect x="2" y="3" width="4" height="10" fill="#cfe0f3"/><rect x="6" y="11" width="8" height="2" fill="#dfe9f5"/>'),
    opts: oi('<rect x="1.5" y="4" width="13" height="9" rx="1" fill="#f5c74e" stroke="#b07d14"/><circle cx="11" cy="6" r="3" fill="#d6dee8" stroke="#56677c"/>'),
    del: oi('<path d="M3.5 3.5l9 9M12.5 3.5l-9 9" stroke="#d4260b" stroke-width="2.4" stroke-linecap="round"/>'),
    ren: oi('<rect x="1.5" y="5" width="13" height="6" fill="#fff" stroke="#56677c"/><path d="M5 6.5v3M4 6.5h2M4 9.5h2" stroke="#000"/>'),
    props: oi('<rect x="2.5" y="1.5" width="11" height="13" fill="#fff" stroke="#56677c"/><path d="M5 5h6M5 7.5h6M5 10h4" stroke="#8fa8c4"/><path d="M10 10l3 3" stroke="#3b7fd0" stroke-width="1.6"/>'),
    close: oi('<rect x="1.5" y="2.5" width="13" height="11" fill="#fff" stroke="#56677c"/><rect x="1.5" y="2.5" width="13" height="2.5" fill="#6fa0d8"/><path d="M6 7l4 4M10 7l-4 4" stroke="#c4371e" stroke-width="1.4"/>'),
  };

  /* ---------------- taskbar ---------------- */
  function colourPins() {
    $$('#dock-pins .pin, #tasks .task').forEach(p => { const a = A.APPS[p.dataset.app]; if (a && !p.style.getPropertyValue('--hc')) p.style.setProperty('--hc', a.c || '#5aa0ff'); });
    const sb = $('#start-btn'); if (sb) sb.title = 'Start';
  }

  /* thumbnails above running buttons */
  let thumbs = null, thumbFor = null, thumbT = 0, hideT = 0, peekT = 0;
  function hideThumbs() { clearTimeout(thumbT); clearTimeout(hideT); if (thumbs) thumbs.remove(); thumbs = null; thumbFor = null; endPeek(); }
  function endPeek() { clearTimeout(peekT); document.body.classList.remove('w7-peek'); $$('.window.w7-keep').forEach(w => w.classList.remove('w7-keep')); }
  function peek(keep) { document.body.classList.add('w7-peek'); $$('.window.w7-keep').forEach(w => w.classList.remove('w7-keep')); if (keep) keep.classList.add('w7-keep'); }
  function showThumbs(b) {
    const app = b.dataset.app;
    const list = [...A.Desk.wins.values()].filter(w => w.app === app);
    if (!list.length || !isEra()) return;
    if (thumbs) thumbs.remove();
    thumbFor = b;
    thumbs = mk('div', 'w7-thumbs');
    const layer = $('#windows');
    list.forEach(w => {
      const card = btn('w7-thumb', w.title.textContent);
      const head = mk('header', '', G[app] || A.ICON[app] || '');
      const t = mk('span'); t.textContent = w.title.textContent; head.append(t);
      const x = mk('span', 'w7-tx', '✕'); x.setAttribute('role', 'button'); x.setAttribute('aria-label', 'Close');
      x.addEventListener('click', e => { e.stopPropagation(); const c = $('.wbtn.close', w.el); if (c) c.click(); hideThumbs(); });
      const tv = mk('div', 'w7-tv');
      const ew = w.el.classList.contains('maximized') ? layer.clientWidth : (parseFloat(w.el.style.width) || w.el.offsetWidth || 400);
      const eh = w.el.classList.contains('maximized') ? layer.clientHeight : (parseFloat(w.el.style.height) || w.el.offsetHeight || 300);
      const s = Math.min(184 / ew, 112 / eh);
      const wrap = mk('div'); wrap.style.cssText = `position:relative;width:${ew * s}px;height:${eh * s}px`;
      const c = w.el.cloneNode(true);
      c.removeAttribute('id'); $$('[id]', c).forEach(n => n.removeAttribute('id'));
      $$('iframe, video, audio, script', c).forEach(n => n.replaceWith(mk('div')));
      c.hidden = false; c.classList.remove('maximized', 'minimizing', 'restoring', 'closing', 'geo', 'dragging', 'w7-keep');
      c.classList.add('active');
      c.style.cssText += `;width:${ew}px;height:${eh}px;transform:scale(${s});`;
      c.setAttribute('aria-hidden', 'true'); c.inert = true;
      wrap.append(c); tv.append(wrap);
      card.append(head, x, tv);
      card.addEventListener('pointerenter', () => { if (!w.min) peek(w.el); });
      card.addEventListener('pointerleave', endPeek);
      card.addEventListener('click', () => { hideThumbs(); if (w.min) A.Desk.restore(w.id); else A.Desk.focus(w.id); });
      thumbs.append(card);
    });
    thumbs.addEventListener('pointerenter', () => clearTimeout(hideT));
    thumbs.addEventListener('pointerleave', () => { hideT = setTimeout(hideThumbs, 300); });
    document.body.append(thumbs);
    const r = b.getBoundingClientRect(), tw = thumbs.offsetWidth, th = thumbs.offsetHeight;
    thumbs.style.left = Math.max(4, Math.min(innerWidth - tw - 4, r.left + r.width / 2 - tw / 2)) + 'px';
    thumbs.style.top = (r.top - th - 4) + 'px';
  }

  /* ---------------- tray: volume popup, network list, action centre ---------------- */
  function placeFly(panel, anchor) {
    requestAnimationFrame(() => {
      if (panel.hidden || !anchor) return;
      const r = anchor.getBoundingClientRect(), pw = panel.offsetWidth;
      panel.style.right = 'auto';
      panel.style.left = Math.max(4, Math.min(innerWidth - pw - 4, r.left + r.width / 2 - pw / 2)) + 'px';
    });
  }
  function tray() {
    const qs = $('#qs-panel'), net = $('#tray .ti-net'), flag = $('#tray .ti-flag'), vol = $('#tray-icons');
    if (!qs) return;
    qs.style.left = ''; qs.style.right = '';
    if (!qs.dataset.mode) qs.dataset.mode = 'vol';
    if (net && !net.dataset.w7) {
      net.dataset.w7 = '1'; net.title = 'ErrorOS Network\nInternet access'; net.setAttribute('role', 'button');
      let was = false;
      net.addEventListener('pointerdown', () => { was = !qs.hidden && qs.dataset.mode === 'net'; });
      net.addEventListener('click', () => {
        if (was) { was = false; A.Desk.closeFlyouts(); return; }
        qs.dataset.mode = 'net';
        if (qs.hidden) A.Desk.toggleFly('#qs-panel', net); else { $$('.taskbar .on-open').forEach(x => x.classList.remove('on-open')); net.classList.add('on-open'); }
        placeFly(qs, net);
      });
    }
    if (vol && !vol.dataset.w7) {
      vol.dataset.w7 = '1'; vol.title = 'Speakers: ' + A.store.get('vol', 60) + '%';
      vol.addEventListener('click', e => {
        if (!qs.hidden && qs.dataset.mode === 'net') { e.stopImmediatePropagation(); qs.dataset.mode = 'vol'; $$('.taskbar .on-open').forEach(x => x.classList.remove('on-open')); vol.classList.add('on-open'); placeFly(qs, vol); return; }
        qs.dataset.mode = 'vol';
        setTimeout(() => placeFly(qs, vol));
      }, true);
    }
    if (flag && !flag.dataset.w7) {
      flag.dataset.w7 = '1'; flag.title = 'No current issues detected'; flag.setAttribute('role', 'button'); flag.setAttribute('data-menu-host', '');
      flag.addEventListener('click', () => {
        const r = flag.getBoundingClientRect();
        const m = A.Menu.open([{ label: 'No current issues detected', disabled: true }, { sep: true }, { label: 'Open Action Center', icon: 'settings', act: () => A.Desk.open('settings') }], r.left - 70, r.top - 80, { cls: 'tray-pop', from: flag });
        m.style.top = Math.max(4, r.top - m.offsetHeight - 8) + 'px';
      });
    }
    // volume popup
    if (!$('.w7-vol', qs)) {
      const v = mk('div', 'w7-vol');
      const dev = btn('w7-dev', 'Speakers', ART.speaker); dev.title = 'Speakers';
      const lab = $('.qs-vol', qs);
      const inp = lab && $('input', lab);
      const mute = btn('w7-mute', 'Mute Speakers');
      let last = 60;
      mute.onclick = () => { if (!inp) return; if (+inp.value > 0) { last = +inp.value; inp.value = 0; } else inp.value = last || 60; inp.dispatchEvent(new Event('input', { bubbles: true })); };
      if (inp) inp.addEventListener('input', () => { const t = $('#tray-icons'); if (t) t.title = 'Speakers: ' + inp.value + '%'; });
      const mix = btn('w7-mixer', '', 'Mixer'); mix.onclick = () => { A.Desk.closeFlyouts(); A.Desk.open('music'); };
      v.append(dev); if (lab) v.append(lab); v.append(mute, mix);
      qs.append(v);
    }
    // network list
    if (!$('.w7-net', qs)) {
      const n = mk('div', 'w7-net');
      const bars = k => '<span class="w7-bars">' + [4, 6, 8, 11, 14].map((hh, i) => `<i class="${i < k ? '' : 'off'}" style="height:${hh}px"></i>`).join('') + '</span>';
      const row = (name, sub, k, cur) => { const b = btn('w7-nrow' + (cur ? ' cur' : ''), name, (cur ? ART.net : '') + `<span>${name}<small>${sub}</small></span>` + (cur ? '' : bars(k))); return b; };
      const h4 = t => { const e = mk('h4'); e.textContent = t; return e; };
      const cur = row('ErrorOS Network', 'Internet access', 5, true);
      const list = [['ErrorOS Network', 'Connected', 5], ['Neighbour-5G', 'Secured', 3], ['Coffee Corner', 'Open', 2], ['Library Guest', 'Open', 1]].map(([a, b, k]) => {
        const r = row(a, b, k, false);
        r.onclick = () => A.toast(b === 'Connected' ? 'Already connected to ' + a : 'Connecting to ' + a + '...');
        return r;
      });
      const link = btn('w7-link', '', 'Open Network and Sharing Center'); link.onclick = () => { A.Desk.closeFlyouts(); A.Desk.open('settings'); };
      n.append(h4('Currently connected to:'), cur, mk('hr'), h4('Wireless Network Connection'), ...list, link);
      qs.append(n);
    }
  }

  /* ---------------- clock flyout ---------------- */
  function fixCal() {
    const p = $('#cal-panel'); if (!p || !isEra()) return;
    const wd = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];
    $$('.cal-wd', p).forEach((e, i) => { if (e.textContent !== wd[i]) e.textContent = wd[i]; });
    const m = $('.cal-month', p);
    if (m && /^[^,\d]+ \d{4}$/.test(m.textContent)) m.textContent = m.textContent.replace(/ (\d{4})$/, ', $1');
    const link = $('.cal-link', p); if (link && link.textContent !== 'Change date and time settings...') link.textContent = 'Change date and time settings...';
    const an = $('.cal-analog svg', p);
    if (an && !$('#w7face', an)) an.insertAdjacentHTML('afterbegin', '<defs><radialGradient id="w7face" cx=".5" cy=".3" r=".75"><stop offset="0" stop-color="#ffffff"/><stop offset=".75" stop-color="#f1f5f9"/><stop offset="1" stop-color="#c9d4e0"/></radialGradient></defs>');
  }

  /* ---------------- Start menu ---------------- */
  const PLACE_ICON = { userdir: 'folder', docs: 'doc', pics: 'pic', music: 'music', games: 'mines', computer: 'computer', panel: 'settings', printers: 'printer', defaults: 'settings', help: 'help' };
  const FOLDERS = [['Accessories', ['calc', 'clock', 'notepad', 'paint', 'terminal']], ['Games', ['mines']], ['Maintenance', ['about', 'settings']], ['Startup', []]];
  function jumpList(b) {
    const app = b.dataset.app, f = A.FS.all();
    const want = app === 'paint' ? 'image' : 'text';
    const names = Object.keys(f).filter(n => f[n].type === want).slice(0, 10);
    const items = [{ label: 'Recent', disabled: true }, ...(names.length ? names.map(n => ({ label: n, icon: want === 'image' ? 'pic' : 'doc', act: () => { A.Desk.menu(false); A.Desk.open(app, n); } })) : [{ label: '(Empty)', disabled: true }])];
    const r = b.getBoundingClientRect();
    A.Menu.open(items, r.right - 2, r.top - 2, { cls: 'cascade', from: b });
  }
  let dressing = false;
  function dressStart() {
    const m = $('#start-menu');
    if (!m || !isEra() || dressing) return;
    dressing = true;
    try {
      // jump list arrows
      $$('.sm-freq .sm-app', m).forEach(b => {
        if (!['notepad', 'paint'].includes(b.dataset.app) || $('.w7-jl', b)) return;
        b.classList.add('w7-has-jl');
        const j = mk('span', 'w7-jl'); j.setAttribute('data-menu-host', ''); j.title = 'Recent';
        j.addEventListener('click', e => { e.stopPropagation(); jumpList(b); });
        b.append(j);
      });
      padFreq(m);
      reicon(m);
      // Change era: a quiet link at the bottom of the right column
      const era0 = $('#sm-era', m), pl = $('.sm-places', m);
      if (era0 && pl && era0.parentNode !== pl) { const sp = mk('div', 'sm-sep w7-era-sep'); sp.setAttribute('role', 'separator'); pl.append(sp, era0); }
      // search: clear button and "See more results"
      const sb = $('#sm-search', m);
      if (sb && !$('.w7-sclear', m)) {
        const x = btn('w7-sclear', 'Clear search'); x.onclick = () => { sb.value = ''; sb.dispatchEvent(new Event('input', { bubbles: true })); sb.focus(); };
        sb.after(x);
        const more = btn('w7-more', '', '<svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="9.5" cy="6.5" r="4" fill="none" stroke="#1e5fa8" stroke-width="1.5"/><path d="M6.6 9.4L2 14" stroke="#1e5fa8" stroke-width="2" stroke-linecap="round"/></svg><span>See more results</span>');
        more.onclick = () => { const q = sb.value.trim(); A.Desk.menu(false); A.Desk.open('files'); if (q) A.toast('Searching Documents for "' + q + '"'); };
        const sec = $('.sm-all-sec', m); if (sec) sec.append(more);
      }
      if (sb) m.classList.toggle('w7-hasq', !!sb.value.trim());
      // All Programs <-> Back
      const ap = $('.sm-allprog > span', m);
      const want = m.dataset.view === 'all' ? 'Back' : 'All Programs';
      if (ap && ap.textContent !== want) ap.textContent = want;
      // the user picture changes to the place you point at
      const av = $('.sm-avatar', m);
      $$('.sm-place', m).forEach(p => {
        if (p.dataset.w7) return;
        p.dataset.w7 = '1';
        p.addEventListener('pointerenter', () => { const ic = G[PLACE_ICON[p.dataset.place]] || A.ICON[PLACE_ICON[p.dataset.place]]; const a = $('.sm-avatar', m); if (ic && a) { a.classList.add('w7-place'); a.innerHTML = ic; } });
      });
      const places = $('.sm-places', m);
      if (places && !places.dataset.w7) {
        places.dataset.w7 = '1';
        places.addEventListener('pointerleave', () => { const a = $('.sm-avatar', m); if (a) { a.classList.remove('w7-place'); a.innerHTML = A.ICON.user; } });
      }
      if (av && !av.title) av.title = A.store.get('userName', 'User');
      const era = $('#sm-era', m); if (era && !era.title) era.title = 'Change era';
      // All Programs as a tree with folders
      const list = $('#sm-apps', m), q = ($('#sm-search', m) || {}).value || '';
      if (list) {
        if (m.dataset.view === 'search' || q.trim()) {
          const n = $$('.sm-app', list).length;
          const head = $('.w7-shead', list), txt = n ? `Programs (${n})` : '';
          if (n && !head) { const hh = mk('div', 'w7-shead'); hh.textContent = txt; list.prepend(hh); }
          else if (head && head.textContent !== txt) head.textContent = txt;
        } else if (!$('.w7-folder', list) && $('.sm-app', list)) {
          FOLDERS.forEach(([name, ids]) => {
            const f = btn('w7-folder', name, A.ICON.folder + `<span>${name}</span>`);
            f.setAttribute('aria-expanded', 'false');
            list.append(f);
            const kids = ids.map(id => $(`.sm-app[data-app="${id}"]`, list)).filter(Boolean);
            kids.forEach(k => { k.classList.add('w7-in-folder'); list.append(k); });
            f.onclick = e => { e.stopPropagation(); const o = !f.classList.contains('open'); f.classList.toggle('open', o); f.setAttribute('aria-expanded', o); kids.forEach(k => k.classList.toggle('w7-shown', o)); };
          });
        }
      }
    } finally { dressing = false; }
  }

  /* ---------------- windows ---------------- */
  function dressWindow(d) {
    const el = d.el;
    if (!el || $('.w7-client', el)) return;
    const client = mk('div', 'w7-client');
    $('.titlebar', el).after(client);
    [...el.children].filter(c => c.matches('.w-menu, .body, .w-status')).forEach(c => client.append(c));
    colourPins();
    if (d.app === 'files' || d.app === 'trash') explorer(d, client);
    if (d.app === 'notepad') notepad(d);
    if (d.app === 'calc') calc(d);
    if (d.app === 'paint') paint(d);
    if (d.app === 'mines') mines(d);
    if (d.app === 'settings') settings(d);
    if (d.app === 'browser') browser(d);
    reicon(el);
    setTimeout(() => el.classList.add('w7-opened'), 260);
    // minimise/restore fly to the group's button when this window's own button is hidden
    new MutationObserver(() => {
      if (!isEra() || !(el.classList.contains('minimizing') || el.classList.contains('restoring'))) return;
      const w = [...A.Desk.wins.values()].find(x => x.el === el);
      if (!w || !w.btn.classList.contains('w7-dup')) return;
      const t = groupHead(w.app); if (!t) return;
      const r = t.getBoundingClientRect(), e = el.getBoundingClientRect();
      el.style.setProperty('--mx', (r.left + r.width / 2 - (e.left + e.width / 2)) + 'px');
      el.style.setProperty('--my', (r.top + r.height / 2 - (e.top + e.height / 2)) + 'px');
    }).observe(el, { attributes: true, attributeFilter: ['class'] });
  }

  function notepad(d) {
    const el = d.el, bar = $('.w-menu', el); if (!bar || bar.dataset.w7) return;
    bar.dataset.w7 = '1';
    const tools = $$('.notepad > .toolbar .btn', el); // New, Save, Download
    const ta = $('.notepad textarea', el);
    const host = (label, items) => {
      const b = btn('w-menu-item', '', label); b.setAttribute('data-menu-host', '');
      b.onclick = () => { const r = b.getBoundingClientRect(); A.Menu.open(items(), r.left, r.bottom, { from: b, cls: 'win-menu' }); };
      b.addEventListener('pointerenter', () => { if (A.Menu.isOpen && $('.w-menu-item.menu-open', bar) && !b.classList.contains('menu-open')) b.click(); });
      return b;
    };
    const file = host('File', () => [
      { label: 'New', key: 'Ctrl+N', act: () => tools[0] && tools[0].click() }, { label: 'Open...', key: 'Ctrl+O', act: () => A.Desk.open('files') },
      { label: 'Save', key: 'Ctrl+S', act: () => tools[1] && tools[1].click() }, { label: 'Save As...', act: () => tools[1] && tools[1].click() },
      { sep: true }, { label: 'Page Setup...', disabled: true }, { label: 'Print...', key: 'Ctrl+P', act: () => tools[2] && tools[2].click() },
      { sep: true }, { label: 'Exit', act: () => { const c = $('.wbtn.close', el); if (c) c.click(); } }]);
    const format = host('Format', () => [
      { label: 'Word Wrap', check: ta && ta.getAttribute('wrap') !== 'off', act: () => { if (ta) ta.setAttribute('wrap', ta.getAttribute('wrap') === 'off' ? 'soft' : 'off'); } },
      { label: 'Font...', act: () => A.toast('Lucida Console, 10 pt') }]);
    const old = $$('.w-menu-item', bar);
    if (old[0]) old[0].replaceWith(file);
    const view = old.find(b => b.textContent === 'View');
    if (view) view.before(format);
  }

  function explorer(d, client) {
    const el = d.el, body = d.body, ex = $('.explorer', body);
    if (!ex) return;
    const aside = $('aside', ex), grid = $('.files', ex), main = $('.fx-main', ex);
    const KEYS = ['docs', 'apps', 'computer', 'trash'];
    const NAMES = { docs: 'Documents', apps: 'Applications', computer: 'Computer', trash: 'Recycle Bin' };
    const cur = () => { const i = [...aside.children].findIndex(b => b.classList.contains('on')); return KEYS[i] || 'docs'; };
    const go = k => { const b = aside.children[KEYS.indexOf(k)]; if (b) b.click(); };
    // history
    let hist = [cur()], pos = 0, jumping = false;
    // address row on the glass
    const back = btn('w7-round', 'Back'), fwd = btn('w7-round fwd', 'Forward'), rec = btn('w7-recent', 'Recent pages');
    back.title = 'Back'; fwd.title = 'Forward';
    const crumbs = mk('div', 'w7-crumbs');
    const search = mk('input', 'w7-search'); search.type = 'text'; search.setAttribute('aria-label', 'Search');
    const nav = mk('div', 'w7-navbtns'); nav.append(back, fwd, rec);
    const addr = mk('div', 'w7-addr'); addr.append(nav, crumbs, search);
    el.insertBefore(addr, client);
    const step = n => { const p = pos + n; if (p < 0 || p >= hist.length) return; pos = p; jumping = true; go(hist[pos]); jumping = false; };
    back.onclick = () => step(-1); fwd.onclick = () => step(1);
    rec.setAttribute('data-menu-host', '');
    rec.onclick = () => { const r = rec.getBoundingClientRect(); A.Menu.open(hist.map((k, i) => ({ label: NAMES[k], check: i === pos, act: () => { pos = i; jumping = true; go(k); jumping = false; } })).reverse(), r.left, r.bottom, { from: rec }); };
    // command bar
    const cmd = mk('div', 'w7-cmd');
    const cb = (label, cls, fn) => { const b = btn(cls || '', label, label); if (fn) b.onclick = fn; return b; };
    const menuBtn = (label, items) => { const b = cb(label, 'dd'); b.setAttribute('data-menu-host', ''); b.onclick = () => { const r = b.getBoundingClientRect(); A.Menu.open(items(), r.left, r.bottom, { from: b }); }; return b; };
    const sel = () => $('.file.sel', grid);
    let passOrg = false;
    const organize = menuBtn('Organize', () => [
      { label: 'Cut', icon: OI.cut, disabled: !sel() }, { label: 'Copy', icon: OI.copy, disabled: !sel() }, { label: 'Paste', icon: OI.paste, disabled: true }, { label: 'Undo', icon: OI.undo, disabled: true }, { label: 'Redo', icon: OI.redo, disabled: true }, { sep: true },
      { label: 'Select all', act: () => $$('.file', grid).forEach(f => f.classList.add('sel')) }, { sep: true },
      { label: 'Layout', icon: OI.layout, sub: [{ label: 'Menu bar', check: lay.menu, act: () => { lay.menu = !lay.menu; applyLay(); } }, { label: 'Details pane', check: lay.det, act: () => { lay.det = !lay.det; applyLay(); } }, { label: 'Preview pane', check: false, act: () => A.toast('No preview available') }, { label: 'Navigation pane', check: lay.nav, act: () => { lay.nav = !lay.nav; applyLay(); } }] },
      { label: 'Folder and search options', icon: OI.opts, act: () => A.Desk.open('settings') }, { sep: true },
      { label: 'Delete', icon: OI.del, disabled: !sel() || cur() !== 'docs', act: () => { const s = sel(); if (s) { passOrg = true; s.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true })); passOrg = false; } } },
      { label: 'Rename', icon: OI.ren, disabled: true }, { label: 'Remove properties', disabled: true }, { label: 'Properties', icon: OI.props, act: () => A.Desk.open('about') }, { sep: true },
      { label: 'Close', icon: OI.close, act: () => { const c = $('.wbtn.close', el); if (c) c.click(); } }]);
    const lay = { menu: false, det: true, nav: true };
    const applyLay = () => { el.classList.toggle('w7-nonav', !lay.nav); el.classList.toggle('w7-nodet', !lay.det); const wm = $('.w-menu', el); if (wm) wm.style.display = lay.menu ? 'flex' : ''; };
    const share = menuBtn('Share with', () => [{ label: 'Nobody' }, { label: 'Homegroup (Read)' }, { label: 'Homegroup (Read/Write)' }, { label: 'Specific people...', act: () => A.toast('Sharing stays on this device') }]);
    const nf = cb('New folder', '', () => A.toast('New folders arrive in a later update'));
    const view = btn('ico dd', 'Change your view', ART.views); view.setAttribute('data-menu-host', '');
    const setView = v => { grid.classList.remove('w7-medium', 'w7-small', 'w7-list'); if (v) grid.classList.add(v); grid.dataset.view = v || ''; };
    view.onclick = () => { const r = view.getBoundingClientRect(); const c = grid.dataset.view || ''; A.Menu.open([['Large Icons', ''], ['Medium Icons', 'w7-medium'], ['Small Icons', 'w7-small'], ['List', 'w7-list']].map(([l, v]) => ({ label: l, check: c === v, act: () => setView(v) })), r.left, r.bottom, { from: view }); };
    const prev = btn('ico', 'Show the preview pane', ART.pane); prev.onclick = () => A.toast('No preview available');
    const help = btn('help', 'Get help'); help.onclick = () => A.Desk.open('about');
    const grow = mk('span', 'w7-grow');
    cmd.append(organize, share, nf, grow, view, prev, help);
    body.prepend(cmd);
    // navigation pane
    const pane = mk('nav', 'w7-navpane'); pane.setAttribute('aria-label', 'Navigation pane');
    const ITEMS = [
      ['grp', 'Favorites', ART.star, 'docs', 'fav'], ['', 'Desktop', ART.desk, 'docs', 'desk'], ['', 'Downloads', A.ICON.folder, 'docs', 'dl'], ['', 'Recent Places', A.ICON.folder, 'docs', 'recent'],
      ['grp', 'Libraries', ART.lib, 'docs', 'lib'], ['', 'Documents', A.ICON.doc, 'docs', 'docs'], ['', 'Music', G.music, '@music', ''], ['', 'Pictures', A.ICON.pic, '@photos', ''], ['', 'Videos', A.ICON.folder, '@photos', ''],
      ['grp', 'Computer', A.ICON.computer, 'computer', 'computer'], ['', 'Local Disk (C:)', A.ICON.disk, 'apps', 'apps'], ['', 'Recycle Bin', A.ICON.trash, 'trash', 'trash'],
      ['grp', 'Network', ART.net, '@toast', ''],
    ];
    ITEMS.forEach(([kind, label, icon, target, key]) => {
      const b = btn(kind, label, icon + `<span>${label}</span>`);
      b.dataset.key = key;
      b.onclick = () => { if (target === '@toast') A.toast('No other computers found on this network'); else if (target[0] === '@') A.Desk.open(target.slice(1)); else go(target); };
      pane.append(b);
    });
    ex.prepend(pane);
    // details pane
    const det = mk('div', 'w7-details');
    body.append(det);
    // keep everything in step with the folder shown
    const crumbPath = { docs: [['Libraries', 'docs'], ['Documents', 'docs']], apps: [['Computer', 'computer'], ['Local Disk (C:)', 'apps'], ['Applications', 'apps']], computer: [['Computer', 'computer']], trash: [['Recycle Bin', 'trash']] };
    const crumbIcon = { docs: ART.lib, apps: A.ICON.disk, computer: A.ICON.computer, trash: A.ICON.trash };
    let lastKey = null;
    const sync = () => {
      const k = cur();
      if (k !== lastKey) {
        if (!jumping && lastKey !== null && hist[pos] !== k) { hist = hist.slice(0, pos + 1); hist.push(k); pos = hist.length - 1; }
        lastKey = k;
        crumbs.innerHTML = crumbIcon[k] || '';
        crumbPath[k].forEach(([label, target]) => {
          const s = btn('w7-sep', 'Show places'); crumbs.append(s);
          const c = btn('w7-crumb', '', label); c.onclick = () => go(target); crumbs.append(c);
        });
        crumbs.append(btn('w7-sep', ''), mk('span', 'w7-grow'));
        const dd = btn('w7-drop', 'Previous locations'), rf = btn('w7-refresh', 'Refresh'); rf.title = 'Refresh'; rf.onclick = () => go(k);
        crumbs.append(dd, rf);
        search.value = '';
        search.placeholder = 'Search ' + (k === 'docs' ? 'Documents' : NAMES[k]);
        $$('button', pane).forEach(b => b.classList.toggle('on', b.dataset.key === (k === 'docs' ? 'docs' : k)));
        let lh = $('.w7-libhead', main);
        if (k === 'docs') {
          if (!lh) { lh = mk('div', 'w7-libhead', '<div><b>Documents library</b><small>Includes: <a>2 locations</a></small></div><span>Arrange by: <u>Folder ▾</u></span>'); main.prepend(lh); }
        } else if (lh) lh.remove();
        const t = $('.titlebar .title', el); if (t) t.textContent = k === 'docs' ? 'Documents' : NAMES[k];
      }
      back.disabled = pos <= 0; fwd.disabled = pos >= hist.length - 1;
      $$('.file', grid).forEach(f => { const ic = f.title === 'Music' ? G.music : null; const sv = f.querySelector(':scope > svg'); if (ic && sv && !sv.dataset.w7) sv.outerHTML = ic; });
      const files = $$('.file', grid), s = $('.file.sel', grid);
      const q = search.value.trim().toLowerCase();
      files.forEach(f => f.classList.toggle('w7-hide', !!q && !(f.title || '').toLowerCase().includes(q)));
      const nameOf = s && s.title.replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');   // (a file name is text, never HTML)
      const html = s ? (s.querySelector('svg') ? s.querySelector('svg').outerHTML : '') + `<span><b style="font-weight:400;color:#000">${nameOf}</b><br>${/\.txt$/i.test(s.title) ? 'Text Document' : 'File'}</span>` : (crumbIcon[k] || '') + `<span>${files.length} item${files.length === 1 ? '' : 's'}</span>`;
      if (det.innerHTML !== html) det.innerHTML = html;
    };
    search.addEventListener('input', sync);
    let passCtx = false;
    grid.addEventListener('contextmenu', e => {
      if (!isEra() || passCtx || passOrg) return;
      const f = e.target.closest('.file'); if (!f) return;
      e.preventDefault(); e.stopPropagation();
      $$('.file.sel', grid).forEach(x => x.classList.remove('sel')); f.classList.add('sel');
      const deletable = cur() === 'docs';
      A.Menu.open([
        { label: 'Open', act: () => f.dispatchEvent(new MouseEvent('dblclick', { bubbles: true })) },
        { sep: true }, { label: 'Send to', sub: [{ label: 'Desktop (create shortcut)', disabled: true }, { label: 'Compressed (zipped) folder', disabled: true }] }, { sep: true },
        { label: 'Cut', disabled: true }, { label: 'Copy', disabled: true }, { sep: true },
        { label: 'Delete', disabled: !deletable, act: () => { passCtx = true; f.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true })); passCtx = false; } },
        { label: 'Rename', disabled: true }, { sep: true }, { label: 'Properties', act: () => A.toast(f.title + (/\.txt$/i.test(f.title) ? ' - Text Document' : '')) },
      ], e.clientX, e.clientY, { cls: 'ctx' });
    }, true);
    new MutationObserver(sync).observe(ex, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] });
    sync();
  }

  /* ---------------- glossy era icons (original art, lit from the top left) ---------------- */
  const GDEFS = '<svg id="w7-defs" width="0" height="0" style="position:absolute;width:0;height:0;overflow:hidden" aria-hidden="true" focusable="false"><defs>' +
    '<radialGradient id="w7gOrange" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#ffe0a8"/><stop offset=".5" stop-color="#f7931e"/><stop offset="1" stop-color="#b44d06"/></radialGradient>' +
    '<radialGradient id="w7gBlue" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#bfe3ff"/><stop offset=".55" stop-color="#2f86d8"/><stop offset="1" stop-color="#0e3f86"/></radialGradient>' +
    '<radialGradient id="w7gDark" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#8c96a3"/><stop offset=".5" stop-color="#2a3038"/><stop offset="1" stop-color="#050608"/></radialGradient>' +
    '<radialGradient id="w7gFace" cx=".45" cy=".35" r=".75"><stop offset="0" stop-color="#fff"/><stop offset=".8" stop-color="#eef3f8"/><stop offset="1" stop-color="#b8c6d6"/></radialGradient>' +
    '<linearGradient id="w7gFolder" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe9a6"/><stop offset=".5" stop-color="#f5c74e"/><stop offset="1" stop-color="#d79b1e"/></linearGradient>' +
    '<linearGradient id="w7gFolderB" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e2b23a"/><stop offset="1" stop-color="#b9831a"/></linearGradient>' +
    '<linearGradient id="w7gPaper" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#dfe6ee"/></linearGradient>' +
    '<linearGradient id="w7gSteel" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f4f7fa"/><stop offset=".5" stop-color="#c3ccd6"/><stop offset="1" stop-color="#8a97a6"/></linearGradient>' +
    '<linearGradient id="w7gScreen" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#7cc8ff"/><stop offset=".55" stop-color="#2a7fd4"/><stop offset="1" stop-color="#11488f"/></linearGradient>' +
    '<linearGradient id="w7gLcd" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e8f6ff"/><stop offset="1" stop-color="#a9d2ee"/></linearGradient>' +
    '<linearGradient id="w7gGlass" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="rgba(170,205,235,.75)"/><stop offset=".35" stop-color="rgba(235,247,255,.9)"/><stop offset=".7" stop-color="rgba(160,198,230,.7)"/><stop offset="1" stop-color="rgba(110,150,190,.8)"/></linearGradient>' +
    '<linearGradient id="w7gShine" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="rgba(255,255,255,.9)"/><stop offset="1" stop-color="rgba(255,255,255,0)"/></linearGradient>' +
    '</defs></svg>';
  const gsv = body => `<svg viewBox="0 0 24 24" aria-hidden="true" data-w7="1">${body}</svg>`;
  const G = {
    music: gsv('<circle cx="12" cy="12" r="10.5" fill="url(#w7gOrange)" stroke="#8a3a05" stroke-width=".6"/><circle cx="12" cy="12" r="6.6" fill="url(#w7gBlue)" stroke="#0b3470" stroke-width=".5"/><path d="M10.2 8.9v6.2l5-3.1z" fill="#fff"/><ellipse cx="11" cy="6" rx="6.5" ry="3.2" fill="url(#w7gShine)" opacity=".75"/>'),
    browser: gsv('<circle cx="12" cy="12" r="10" fill="url(#w7gBlue)" stroke="#0d3a7a" stroke-width=".6"/><path d="M5 9.5c2-.2 3 .8 4.5.4s1.3-2.5 3.3-2.8c1.6-.2 2.2 1 3.7.6M6.5 16c1.4-.8 3.2-.6 4.2.6.9 1.1 2.6 1.2 4.3.1" stroke="#6fcf4c" stroke-width="2.3" fill="none" stroke-linecap="round"/><ellipse cx="10" cy="6.4" rx="6" ry="3.2" fill="url(#w7gShine)" opacity=".8"/>'),
    files: gsv('<path d="M2 6.2c0-.8.6-1.4 1.4-1.4h5.4l1.8 1.8h9.8c.8 0 1.4.6 1.4 1.4V19c0 .8-.6 1.4-1.4 1.4H3.4C2.6 20.4 2 19.8 2 19z" fill="url(#w7gFolderB)"/><rect x="4.5" y="7.6" width="14" height="9" fill="url(#w7gPaper)" stroke="#a3acb8" stroke-width=".4" transform="rotate(-4 11.5 12)"/><path d="M2 10.2h20l-1 9.2c-.1.6-.6 1-1.2 1H4.2c-.6 0-1.1-.4-1.2-1z" fill="url(#w7gFolder)" stroke="#b07d14" stroke-width=".5"/><path d="M2.6 10.8h18.8" stroke="#fff6d6" stroke-width=".8" opacity=".9"/>'),
    notepad: gsv('<rect x="4.5" y="3" width="15" height="18.5" rx="1" fill="url(#w7gPaper)" stroke="#7a8796" stroke-width=".6"/><rect x="4.5" y="3" width="15" height="3.4" rx="1" fill="url(#w7gScreen)" stroke="#164f93" stroke-width=".5"/><path d="M7 9.5h10M7 12h10M7 14.5h10M7 17h7" stroke="#8fa8c4" stroke-width=".9"/><circle cx="8" cy="3" r=".9" fill="#dfe6ee" stroke="#5f6b78" stroke-width=".4"/><circle cx="12" cy="3" r=".9" fill="#dfe6ee" stroke="#5f6b78" stroke-width=".4"/><circle cx="16" cy="3" r=".9" fill="#dfe6ee" stroke="#5f6b78" stroke-width=".4"/>'),
    calc: gsv('<rect x="4.5" y="2.5" width="15" height="19" rx="2" fill="url(#w7gSteel)" stroke="#4c5967" stroke-width=".6"/><rect x="6.3" y="4.4" width="11.4" height="4" rx=".6" fill="url(#w7gLcd)" stroke="#5c7f9c" stroke-width=".5"/><g fill="#fff" stroke="#6b7887" stroke-width=".4"><rect x="6.3" y="10.2" width="3" height="2.4" rx=".5"/><rect x="10.5" y="10.2" width="3" height="2.4" rx=".5"/><rect x="6.3" y="13.6" width="3" height="2.4" rx=".5"/><rect x="10.5" y="13.6" width="3" height="2.4" rx=".5"/><rect x="6.3" y="17" width="3" height="2.4" rx=".5"/><rect x="10.5" y="17" width="3" height="2.4" rx=".5"/></g><rect x="14.7" y="10.2" width="3" height="9.2" rx=".5" fill="#f3a53b" stroke="#a5620f" stroke-width=".4"/>'),
    paint: gsv('<path d="M12 2.8c5.6 0 9.6 3.6 9.6 8 0 3-2.2 4.2-4.2 4.2-1.5 0-2.3.8-2.3 2 0 1.6-1.4 3.2-3.6 3.2C6.4 20.2 2.4 16.4 2.4 11.4S6.4 2.8 12 2.8z" fill="url(#w7gPaper)" stroke="#8a7a5a" stroke-width=".6"/><circle cx="7" cy="12" r="1.9" fill="#e23b2a"/><circle cx="8.6" cy="7.4" r="1.9" fill="#f6c22c"/><circle cx="13.2" cy="6.2" r="1.9" fill="#3fae3a"/><circle cx="17.4" cy="8.8" r="1.9" fill="#2f7fd8"/><circle cx="10.6" cy="16.2" r="1.8" fill="#c8d2dc" stroke="#8a97a6" stroke-width=".4"/><ellipse cx="11" cy="5" rx="5" ry="1.6" fill="#fff" opacity=".6"/>'),
    mines: gsv('<g stroke="#2a3038" stroke-width="1.6" stroke-linecap="round"><path d="M12 2.5v19M2.5 12h19M5.3 5.3l13.4 13.4M18.7 5.3L5.3 18.7"/></g><circle cx="12" cy="12" r="6.8" fill="url(#w7gDark)"/><ellipse cx="9.8" cy="9.4" rx="2.4" ry="1.6" fill="#fff" opacity=".75" transform="rotate(-30 9.8 9.4)"/>'),
    settings: gsv('<rect x="2.5" y="3.5" width="19" height="14" rx="1.4" fill="url(#w7gSteel)" stroke="#4c5967" stroke-width=".6"/><rect x="4" y="5" width="16" height="11" fill="url(#w7gScreen)"/><rect x="6" y="11" width="2.4" height="4" fill="#ffd34d"/><rect x="9.5" y="8.5" width="2.4" height="6.5" fill="#7fd34e"/><rect x="13" y="10" width="2.4" height="5" fill="#ff7a59"/><rect x="16.5" y="7" width="2" height="8" fill="#e0f2ff"/><path d="M9 18.5h6l1 2.5H8z" fill="url(#w7gSteel)" stroke="#4c5967" stroke-width=".5"/><path d="M4 5h16v3.5C14 7.4 9 8 4 9.5z" fill="#fff" opacity=".25"/>'),
    about: gsv('<rect x="2.5" y="3.5" width="19" height="13.5" rx="1.6" fill="url(#w7gSteel)" stroke="#3d4855" stroke-width=".6"/><rect x="4" y="5" width="16" height="10.5" rx=".6" fill="url(#w7gScreen)"/><circle cx="12" cy="10.2" r="2.6" fill="#fff"/><path d="M4 5h16v3.4C14 7 9.5 8 4 9.8z" fill="#fff" opacity=".28"/><path d="M9 18.5h6l1 2.5H8z" fill="url(#w7gSteel)" stroke="#3d4855" stroke-width=".5"/>'),
    clock: gsv('<circle cx="12" cy="12" r="10" fill="url(#w7gSteel)" stroke="#3d4855" stroke-width=".6"/><circle cx="12" cy="12" r="8" fill="url(#w7gFace)"/><path d="M12 6.5V12l3.6 2.2" stroke="#1c2a3a" stroke-width="1.3" fill="none" stroke-linecap="round"/><circle cx="12" cy="12" r=".9" fill="#c4371e"/><ellipse cx="10.5" cy="7" rx="5" ry="2.2" fill="#fff" opacity=".6"/>'),
    terminal: gsv('<rect x="2.5" y="4" width="19" height="16" rx="1.2" fill="#1b1f24" stroke="#5b6672" stroke-width=".6"/><rect x="2.5" y="4" width="19" height="3" rx="1.2" fill="url(#w7gScreen)"/><path d="M5.5 10.5l2.5 2-2.5 2M9.5 15h5" stroke="#d8d8d8" stroke-width="1.2" fill="none"/>'),
    trash: gsv('<path d="M5.2 6.8h13.6l-1.5 13.6c-.1.8-.8 1.4-1.6 1.4H8.3c-.8 0-1.5-.6-1.6-1.4z" fill="url(#w7gGlass)" stroke="#5b7a99" stroke-width=".6"/><ellipse cx="12" cy="6.8" rx="7" ry="1.9" fill="rgba(225,240,252,.85)" stroke="#5b7a99" stroke-width=".6"/><ellipse cx="12" cy="6.9" rx="5.6" ry="1.2" fill="rgba(120,160,200,.45)"/><path d="M8 9.5l.9 10M12 9.6v10.6M16 9.5l-.9 10" stroke="rgba(255,255,255,.55)" stroke-width=".7"/><path d="M7.1 8.6c.6 4 .9 8 1.3 11.6" stroke="#fff" stroke-width="1" opacity=".8"/>'),
  };
  G.trashfull = G.trash;
  function ensureDefs() { if (!document.getElementById('w7-defs')) document.body.insertAdjacentHTML('afterbegin', GDEFS); }
  function reicon(root = document) {
    if (!isEra()) return;
    ensureDefs();
    const swap = (holder, app) => {
      if (!holder || !G[app]) return;
      const s = holder.querySelector(':scope > svg');
      if (s && !s.dataset.w7) s.outerHTML = G[app];
    };
    const q = sel => [...(root.matches && root.matches(sel) ? [root] : []), ...$$(sel, root)];
    q('.pin[data-app]').forEach(p => swap($('.pin-ic', p) || p, p.dataset.app));
    q('.task[data-app]').forEach(t => swap(t, t.dataset.app));
    q('.sm-app[data-app], .sm-pin[data-app]').forEach(b => swap($('.sm-ic', b), b.dataset.app));
    q('.d-icon[data-app]').forEach(d => swap($('.di-ic', d), d.dataset.icon || d.dataset.app));
    q('.window[data-app]').forEach(w => swap($('.titlebar', w), w.dataset.app));
  }

  /* ---------------- taskbar grouping (always combine) ---------------- */
  function groupTasks() {
    if (!isEra()) return;
    const head = {};
    const all = [...A.Desk.wins.values()];
    const act = all.find(w => w.el.classList.contains('active') && !w.min);
    $$('#tasks .task').forEach(t => {
      const a = t.dataset.app;
      if (t.classList.contains('pinned-app')) { t.classList.toggle('w7-dup', false); return; }
      if (head[a]) { t.classList.toggle('w7-dup', true); return; }
      head[a] = t;
      t.classList.toggle('w7-dup', false);
      const n = all.filter(w => w.app === a).length;
      t.classList.toggle('w7-multi', n > 1);
      t.classList.toggle('w7-gact', !!(act && act.app === a));
    });
    reicon($('#taskbar'));
  }
  const groupHead = app => $(`#dock-pins .pin[data-app="${app}"]`) || $(`#tasks .task[data-app="${app}"]:not(.w7-dup)`);

  /* ---------------- taskbar menus ---------------- */
  function arrange(kind) {
    const L = $('#windows'), W = L.clientWidth, H = L.clientHeight;
    const list = [...A.Desk.wins.values()].filter(w => !w.min);
    list.forEach((w, i) => {
      w.el.classList.remove('maximized', 'snapped'); w.prev = null;
      w.el.classList.add('geo'); setTimeout(() => w.el.classList.remove('geo'), 260);
      let r;
      if (kind === 'cascade') r = { x: 20 + i * 28, y: 12 + i * 28, w: Math.min(W * .6, 720), h: Math.min(H * .6, 480) };
      else if (kind === 'stack') r = { x: 0, y: i * H / list.length, w: W, h: H / list.length };
      else r = { x: i * W / list.length, y: 0, w: W / list.length, h: H };
      Object.assign(w.el.style, { left: r.x + 'px', top: r.y + 'px', width: r.w + 'px', height: r.h + 'px' });
    });
  }
  function taskbarMenu(e) {
    const b = e.target.closest('.pin, .task');
    const x = e.clientX, y = e.clientY;
    if (!b) {
      const none = !A.Desk.wins.size;
      A.Menu.open([
        { label: 'Toolbars', sub: [{ label: 'Address' }, { label: 'Links' }, { label: 'Tablet PC Input Panel' }, { label: 'Desktop' }, { sep: true }, { label: 'New toolbar...', disabled: true }] },
        { sep: true },
        { label: 'Cascade windows', disabled: none, act: () => arrange('cascade') },
        { label: 'Show windows stacked', disabled: none, act: () => arrange('stack') },
        { label: 'Show windows side by side', disabled: none, act: () => arrange('side') },
        { label: 'Show the desktop', act: () => A.Desk.showDesktop() },
        { sep: true },
        { label: 'Start Task Manager', act: () => A.Desk.open('terminal') },
        { sep: true },
        { label: 'Lock the taskbar', check: true },
        { label: 'Properties', act: () => A.Desk.open('settings') },
      ], x, y, { cls: 'ctx' });
      return;
    }
    // a small jump list for the button
    const app = b.dataset.app, info = A.APPS[app] || { name: app };
    const wins = [...A.Desk.wins.values()].filter(w => w.app === app);
    const f = A.FS.all();
    const want = app === 'paint' ? 'image' : app === 'notepad' ? 'text' : null;
    const recent = want ? Object.keys(f).filter(n => f[n].type === want).slice(0, 6) : [];
    const items = [];
    if (recent.length) items.push({ label: 'Recent', disabled: true }, ...recent.map(n => ({ label: n, icon: want === 'image' ? 'pic' : 'doc', act: () => A.Desk.open(app, n) })), { sep: true });
    items.push({ label: info.name, icon: G[app] || app, act: () => A.Desk.open(app) });
    items.push({ label: b.classList.contains('pin') ? 'Unpin this program from taskbar' : 'Pin this program to taskbar', act: () => A.toast('The taskbar layout is fixed in this era') });
    if (wins.length) items.push({ label: wins.length > 1 ? 'Close all windows' : 'Close window', icon: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 4l8 8M12 4l-8 8" stroke="#c4371e" stroke-width="2"/></svg>', act: () => wins.forEach(w => { const c = $('.wbtn.close', w.el); if (c) c.click(); }) });
    const m = A.Menu.open(items, x, y, { cls: 'ctx w7-jump' });
    const r = b.getBoundingClientRect();
    m.style.left = Math.max(4, Math.min(innerWidth - m.offsetWidth - 4, r.left + r.width / 2 - m.offsetWidth / 2)) + 'px';
    m.style.top = Math.max(4, r.top - m.offsetHeight - 2) + 'px';
  }
  function chevronFlyout() {
    const c = $('#tray .tray-chev'); if (!c) return;
    const r = c.getBoundingClientRect();
    const ic = (body, title) => ({ label: title, icon: `<svg viewBox="0 0 16 16" aria-hidden="true">${body}</svg>`, act: () => A.toast(title) });
    const m = A.Menu.open([
      ic('<rect x="2" y="3" width="12" height="9" rx="1" fill="#4f9ce8" stroke="#1d4f86"/><circle cx="8" cy="7.5" r="2" fill="#fff"/><rect x="6" y="12.5" width="4" height="1.5" fill="#6b7a8b"/>', 'ErrorOS is running'),
      ic('<path d="M8 1.5l5.5 2v4.2c0 3.4-2.4 5.8-5.5 6.8-3.1-1-5.5-3.4-5.5-6.8V3.5z" fill="#3b9a3b" stroke="#1d5a1d"/><path d="M5.5 8l2 2 3.5-4" stroke="#fff" stroke-width="1.4" fill="none"/>', 'Protection is on'),
      ic('<rect x="3" y="2" width="10" height="12" rx="1.5" fill="#d6dee8" stroke="#56677c"/><rect x="5" y="4" width="6" height="3" fill="#69c3ff"/>', 'Safely Remove Hardware'),
      { label: 'Customize...', act: () => A.Desk.open('settings') },
    ], r.left, r.top, { cls: 'tray-pop w7-overflow', from: c });
    m.style.left = Math.max(4, r.left + r.width / 2 - m.offsetWidth / 2) + 'px';
    m.style.top = Math.max(4, r.top - m.offsetHeight - 8) + 'px';
  }

  /* ---------------- apps: Calculator, Paint, Mines, Settings, Browser ---------------- */
  function calc(d) {
    const el = d.el, body = d.body, old = $('.calc', body);
    if (!old || $('.w7-calc', body)) return;
    // the real Standard calculator: fixed size, View/Edit/Help, 5 columns of small keys
    el.classList.add('w7-fixed');
    if (innerWidth > 700) { el.style.width = '228px'; el.style.height = '344px'; }
    const bar = $('.w-menu', el);
    if (bar) {
      const items = { View: [{ label: 'Standard', key: 'Alt+1', check: true }, { label: 'Scientific', key: 'Alt+2', disabled: true }, { label: 'Programmer', key: 'Alt+3', disabled: true }, { label: 'Statistics', key: 'Alt+4', disabled: true }, { sep: true }, { label: 'History', key: 'Ctrl+H', disabled: true }, { label: 'Digit grouping' }],
        Edit: [{ label: 'Copy', key: 'Ctrl+C', act: () => navigator.clipboard && navigator.clipboard.writeText(cur).catch(() => {}) }, { label: 'Paste', key: 'Ctrl+V', act: () => navigator.clipboard && navigator.clipboard.readText().then(t => { if (!isNaN(parseFloat(t))) { cur = String(parseFloat(t)); fresh = true; show(); } }).catch(() => {}) }],
        Help: [{ label: 'View Help', key: 'F1', act: () => A.Desk.open('about') }, { sep: true }, { label: 'About Calculator', act: () => A.Desk.open('about') }] };
      bar.replaceChildren(...Object.keys(items).map(k => { const b = btn('w-menu-item', '', k); b.setAttribute('data-menu-host', ''); b.onclick = () => { const r = b.getBoundingClientRect(); A.Menu.open(items[k], r.left, r.bottom, { from: b, cls: 'win-menu' }); }; return b; }));
    }
    let cur = '0', prev = null, op = null, fresh = true, mem = 0, hist = '';
    const memEl = mk('span', 'w7-cm'), histEl = mk('div', 'w7-ch'), out = mk('div', 'w7-cv');
    const scr = mk('div', 'w7-cscreen'); scr.setAttribute('aria-live', 'polite'); scr.append(histEl, memEl, out);
    const fmt = v => { if (v === 'Error') return 'Cannot divide by zero'; const s = String(v); return s.length > 16 ? Number(s).toExponential(9) : s; };
    const show = () => { out.textContent = fmt(cur); histEl.textContent = hist; memEl.textContent = mem ? 'M' : ''; out.classList.toggle('small', out.textContent.length > 13); };
    const num = () => Number(cur) || 0;
    const ops = { '+': (a, b) => a + b, '-': (a, b) => a - b, '*': (a, b) => a * b, '/': (a, b) => b === 0 ? NaN : a / b };
    const tidy = v => Number.isFinite(v) ? String(+v.toPrecision(15)) : 'Error';
    const press = k => {
      if (cur === 'Error' && k !== 'C' && k !== 'CE') return;
      if (/^\d$/.test(k)) { cur = fresh || cur === '0' ? k : (cur.replace('-', '').length < 16 ? cur + k : cur); fresh = false; }
      else if (k === '.') { if (fresh) { cur = '0.'; fresh = false; } else if (!cur.includes('.')) cur += '.'; }
      else if (k === 'C') { cur = '0'; prev = op = null; fresh = true; hist = ''; }
      else if (k === 'CE') { cur = '0'; fresh = true; }
      else if (k === 'back') { if (!fresh) { cur = cur.length > 1 && !(cur.length === 2 && cur[0] === '-') ? cur.slice(0, -1) : '0'; } }
      else if (k === '±') cur = tidy(-num());
      else if (k === 'sqrt') { cur = num() < 0 ? 'Error' : tidy(Math.sqrt(num())); fresh = true; }
      else if (k === 'inv') { cur = num() === 0 ? 'Error' : tidy(1 / num()); fresh = true; }
      else if (k === '%') { cur = tidy(prev != null ? prev * num() / 100 : 0); fresh = true; }
      else if (k === 'MC') mem = 0;
      else if (k === 'MR') { cur = tidy(mem); fresh = true; }
      else if (k === 'MS') { mem = num(); fresh = true; }
      else if (k === 'M+') { mem += num(); fresh = true; }
      else if (k === 'M-') { mem -= num(); fresh = true; }
      else if (k === '=') { if (op) { cur = tidy(ops[op](prev, num())); prev = op = null; hist = ''; } fresh = true; }
      else if (ops[k]) {
        if (op && fresh) { hist = hist.replace(/ [-+*/] $/, ` ${k} `); op = k; }
        else { hist += fmt(cur) + ` ${k} `; if (op) cur = tidy(ops[op](prev, num())); prev = num(); op = k; fresh = true; }
      }
      show();
    };
    const KEYS = [['MC'], ['MR'], ['MS'], ['M+'], ['M-'], ['←', 'back'], ['CE'], ['C'], ['±'], ['√', 'sqrt'], ['7'], ['8'], ['9'], ['/'], ['%'], ['4'], ['5'], ['6'], ['*'], ['1/x', 'inv'], ['1'], ['2'], ['3'], ['-'], ['=', '=', 'eq'], ['0', '0', 'zero'], ['.'], ['+']];
    const keys = mk('div', 'w7-ckeys');
    KEYS.forEach(([label, k = label, cls]) => { const b = btn('w7-ck' + (cls ? ' ' + cls : '') + (/^M/.test(label) ? ' mem' : ''), label, label); b.onclick = () => press(k); keys.append(b); });
    const wrap = mk('div', 'w7-calc'); wrap.append(scr, keys);
    old.replaceWith(wrap);
    show();
    el.addEventListener('keydown', e => {
      if (!isEra()) return;
      const map = { Enter: '=', '=': '=', Escape: 'C', Delete: 'CE', Backspace: 'back', '.': '.', ',': '.', '%': '%', '+': '+', '-': '-', '*': '*', '/': '/', '@': 'sqrt', r: 'inv' };
      const k = /^\d$/.test(e.key) ? e.key : map[e.key];
      if (k) { e.preventDefault(); e.stopPropagation(); press(k); }
    }, true);
    $('.titlebar', el).addEventListener('dblclick', e => { if (isEra()) e.stopImmediatePropagation(); }, true);
  }

  function paint(d) {
    const el = d.el, tb = $('.paint > .toolbar', d.body);
    if (!tb || tb.dataset.w7) return;
    tb.dataset.w7 = '1';
    const sw = $$('.swatch', tb), range = $('input[type=range]', tb), bt = $$('.btn', tb); // Eraser, Clear, Save
    const [eraser, clear, save] = bt;
    const group = (name, ...kids) => { const g = mk('div', 'w7-rg'); const c = mk('div', 'w7-rgc'); c.append(...kids); const n = mk('div', 'w7-rgn'); n.textContent = name; g.append(c, n); return g; };
    const big = (label, svg, fn) => { const b = btn('w7-rbig', label, svg + `<span>${label}</span>`); b.onclick = fn; return b; };
    const small = (label, svg, fn) => { const b = btn('w7-rsm', label, svg + `<span>${label}</span>`); b.onclick = fn; return b; };
    // application button + tabs
    const head = mk('div', 'w7-rhead');
    const appb = btn('w7-rapp', 'Paint menu', '<i></i><b>▾</b>'); appb.setAttribute('data-menu-host', '');
    appb.onclick = () => { const r = appb.getBoundingClientRect(); A.Menu.open([{ label: 'New', icon: 'doc', act: () => clear && clear.click() }, { label: 'Open', icon: 'folder', act: () => A.Desk.open('files') }, { label: 'Save', icon: 'pic', act: () => save && save.click() }, { sep: true }, { label: 'About Paint', act: () => A.Desk.open('about') }, { sep: true }, { label: 'Exit', act: () => { const c = $('.wbtn.close', el); if (c) c.click(); } }], r.left, r.bottom, { from: appb, cls: 'win-menu' }); };
    const home = btn('w7-rtab on', '', 'Home'), view = btn('w7-rtab', '', 'View');
    view.onclick = () => A.toast('Zoom: 100%');
    head.append(appb, home, view);
    const svgI = b => `<svg viewBox="0 0 24 24" aria-hidden="true">${b}</svg>`;
    let brushOn = true;
    const pencil = small('Pencil', svgI('<path d="M4 20l2-6 10-10 4 4-10 10z" fill="#f6c94c" stroke="#8a6a12"/><path d="M4 20l2-6 4 4z" fill="#f3d9b0" stroke="#8a6a12"/>'), () => { if (!brushOn && eraser) eraser.click(); brushOn = true; sync(); });
    const rub = small('Eraser', svgI('<path d="M3 15l8-8 8 8-5 5H8z" fill="#f2a6b6" stroke="#9c4b5d"/><path d="M3 15l5 5" stroke="#9c4b5d"/>'), () => { if (brushOn && eraser) eraser.click(); brushOn = false; sync(); });
    const sync = () => { pencil.classList.toggle('on', brushOn); rub.classList.toggle('on', !brushOn); };
    sync();
    const tools = group('Tools', pencil, rub);
    const clip = group('Clipboard', big('Paste', svgI('<rect x="5" y="4" width="14" height="17" rx="1.5" fill="#c99b5a" stroke="#7a5524"/><rect x="8" y="2.5" width="8" height="4" rx="1" fill="#d6dee8" stroke="#56677c"/><rect x="8" y="9" width="9" height="11" fill="#fff" stroke="#8a97a6"/>'), () => A.toast('Nothing to paste')));
    const image = group('Image', small('Select', svgI('<rect x="4" y="4" width="16" height="16" fill="none" stroke="#1d5fa8" stroke-dasharray="2 2"/>'), () => A.toast('Drag on the canvas to draw')), small('Clear', svgI('<rect x="4" y="5" width="16" height="14" fill="#fff" stroke="#56677c"/><path d="M7 8l10 8M17 8L7 16" stroke="#c4371e" stroke-width="1.6"/>'), () => clear && clear.click()));
    const sizeG = group('Size', range);
    const c1 = mk('div', 'w7-c1'); const c1s = mk('i'); c1.append(c1s, mk('span', '', 'Color<br>1'));
    const pal = mk('div', 'w7-pal'); sw.forEach(s => pal.append(s));
    const syncCol = () => { const on = $('.swatch.on', pal); if (on) c1s.style.background = on.style.background; };
    pal.addEventListener('click', () => setTimeout(syncCol));
    syncCol();
    const colors = group('Colors', c1, pal);
    const saveG = group('File', big('Save', svgI('<rect x="3.5" y="3.5" width="17" height="17" rx="1.5" fill="#3b7fd0" stroke="#173f73"/><rect x="7" y="3.5" width="10" height="6" fill="#e9eef4"/><rect x="6" y="13" width="12" height="7.5" fill="#fff"/>'), () => save && save.click()));
    const ribbon = mk('div', 'w7-ribbon'); ribbon.append(clip, image, tools, sizeG, colors, saveG);
    bt.forEach(b => { b.hidden = true; });
    tb.replaceChildren(head, ribbon, ...bt);
  }

  function mines(d) {
    const el = d.el, m = $('.mines', d.body);
    if (!m || m.dataset.w7) return;
    m.dataset.w7 = '1';
    const bar = $('.mines-bar', m), grid = $('.mines-grid', m), face = $('.mines-bar .btn', m);
    const flagBtn = [...m.children].find(c => c.matches('button.btn')), help = $('p.muted', m);
    const [left, time] = $$('b', bar);
    if (face) face.hidden = true;
    if (flagBtn) flagBtn.hidden = true;
    if (help) help.hidden = true;
    const foot = mk('div', 'w7-mfoot');
    const ti = mk('span', 'w7-mt', '<svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="9" r="6" fill="#fff" stroke="#2a4f7a"/><path d="M8 5.5V9l2.4 1.4" stroke="#1c2a3a" stroke-width="1.2" fill="none"/><rect x="6.5" y="1" width="3" height="2" fill="#c4371e"/></svg>');
    const mi = mk('span', 'w7-mm');
    if (time) ti.append(time);
    if (left) mi.append(left);
    mi.insertAdjacentHTML('beforeend', '<svg viewBox="0 0 16 16" aria-hidden="true"><g stroke="#1b1f24" stroke-width="1.4"><path d="M8 1v14M1 8h14M3 3l10 10M13 3L3 13"/></g><circle cx="8" cy="8" r="4.5" fill="#1b1f24"/><circle cx="6.6" cy="6.6" r="1.3" fill="#fff" opacity=".8"/></svg>');
    foot.append(ti, mi);
    grid.after(foot);
    const wm = $('.w-menu', el);
    if (wm) {
      const items = { Game: () => [{ label: 'New Game', key: 'F2', act: () => face && face.click() }, { sep: true }, { label: 'Flag mode (touch)', check: flagBtn && /on$/.test(flagBtn.textContent), act: () => flagBtn && flagBtn.click() }, { label: 'Statistics', key: 'F4', disabled: true }, { label: 'Options', key: 'F5', disabled: true }, { label: 'Change Appearance', key: 'F7', disabled: true }, { sep: true }, { label: 'Exit', act: () => { const c = $('.wbtn.close', el); if (c) c.click(); } }],
        Help: () => [{ label: 'View Help', key: 'F1', act: () => A.toast('Left-click to open a square, right-click or long-press to flag') }, { sep: true }, { label: 'About Minesweeper', act: () => A.Desk.open('about') }] };
      wm.replaceChildren(...Object.keys(items).map(k => { const b = btn('w-menu-item', '', k); b.setAttribute('data-menu-host', ''); b.onclick = () => { const r = b.getBoundingClientRect(); A.Menu.open(items[k](), r.left, r.bottom, { from: b, cls: 'win-menu' }); }; return b; }));
    }
    el.addEventListener('keydown', e => { if (isEra() && e.key === 'F2' && face) { e.preventDefault(); face.click(); } });
    const t = $('.titlebar .title', el); if (t) t.textContent = 'Minesweeper';
    if (innerWidth > 700) el.style.height = '392px';
  }

  function settings(d) {
    const el = d.el, s = $('.settings', d.body);
    if (!s || s.dataset.w7) return;
    s.dataset.w7 = '1';
    const t = $('.titlebar .title', el); if (t) t.textContent = 'Personalization';
    const side = mk('nav', 'w7-cp-side');
    const link = (label, fn) => { const a = btn('', label, label); if (fn) a.onclick = fn; return a; };
    side.append(link('Control Panel Home', () => s.scrollTo({ top: 0 })), link('Change desktop icons', () => A.toast('Recycle Bin is the only desktop icon in this era')), link('Change mouse pointers', () => A.toast('Mouse pointers follow your device')), link('Change your account picture', () => A.Desk.open('about')));
    const also = mk('div', 'w7-cp-also', '<b>See also</b>');
    also.append(link('Display', () => A.toast('Display settings follow your device')), link('Taskbar and Start Menu', () => A.toast('The taskbar layout is fixed in this era')), link('Ease of Access Center', () => { const c = $('.settings input[type=checkbox]', el); if (c) c.focus(); }));
    side.append(also);
    const main = mk('div', 'w7-cp-main');
    const h2 = mk('h2'); h2.textContent = 'Change the visuals and sounds on your computer';
    const p = mk('p'); p.textContent = 'Click a theme to change the desktop background, window colour, sounds and screen saver all at once.';
    main.append(h2, p, ...s.children);
    const heads = $$('h3', main);
    const NAMES = ['ErrorOS Themes (desktop eras)', 'Phone Themes', 'Your account', 'Ease of Access', 'Storage'];
    heads.forEach((h, i) => { if (NAMES[i]) h.textContent = NAMES[i]; });
    s.replaceChildren(side, main);
  }

  function browser(d) {
    const el = d.el, b = $('.browser', d.body);
    if (!b || b.dataset.w7) return;
    b.dataset.w7 = '1';
    const tb = $('.toolbar', b), form = $('form', b), url = $('input', form), iframe = $('iframe', b);
    const [homeB, newTab] = [...tb.children].filter(c => c.matches('button'));
    const goB = $('button', form);
    // address row lives on the glass, with round back/forward buttons
    const row = mk('div', 'w7-addr w7-baddr');
    const nav = mk('div', 'w7-navbtns');
    const back = btn('w7-round', 'Back'), fwd = btn('w7-round fwd', 'Forward');
    back.onclick = () => { try { iframe.contentWindow.history.back(); } catch (e) { void e; } };
    fwd.onclick = () => { try { iframe.contentWindow.history.forward(); } catch (e) { void e; } };
    nav.append(back, fwd);
    const box = mk('div', 'w7-crumbs w7-urlbox');
    box.insertAdjacentHTML('afterbegin', '<svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="6.5" fill="#3f9be8" stroke="#1d5fa8"/><path d="M3.5 6.5c1.5 0 2 1 3 .6s1-2 2.4-2M4.5 11c1-.5 2.3-.3 3 .4" stroke="#7fd36a" stroke-width="1.6" fill="none"/></svg>');
    url.placeholder = 'about:start';
    form.prepend(box); box.append(url);
    if (goB) { goB.className = 'w7-go'; goB.setAttribute('aria-label', 'Go'); goB.textContent = ''; }
    const rf = btn('w7-refresh', 'Refresh'); rf.type = 'button'; rf.onclick = () => { if (url.value) form.requestSubmit(); else homeB && homeB.click(); };
    box.append(goB || mk('span'), rf);
    const search = mk('input', 'w7-search'); search.type = 'text'; search.placeholder = 'Search the web'; search.setAttribute('aria-label', 'Search the web');
    search.addEventListener('keydown', e => { if (e.key === 'Enter' && search.value.trim()) { url.value = search.value.trim(); form.requestSubmit(); } });
    row.append(nav, form, search);
    el.insertBefore(row, $('.w7-client', el));
    // tab strip + command bar
    const tabs = mk('div', 'w7-tabs');
    const tab = mk('span', 'w7-tab', '<svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="6.5" fill="#3f9be8"/></svg><span>Start page</span>');
    const nt = btn('w7-newtab', 'New tab'); nt.onclick = () => newTab && newTab.click();
    tabs.append(tab, nt);
    const cmd = mk('div', 'w7-cmd w7-bcmd');
    const cb = (label, fn, cls) => { const x = btn(cls || '', label, label); x.onclick = fn; return x; };
    cmd.append(mk('span', 'w7-grow'), cb('Home', () => homeB && homeB.click(), 'w7-home'), cb('Page', () => newTab && newTab.click(), 'dd'), cb('Safety', () => A.toast('Pages open in a sandbox'), 'dd'), cb('Tools', () => A.Desk.open('settings'), 'dd'));
    const bar = mk('div', 'w7-bbar'); bar.append(tabs, cmd);
    tb.replaceWith(bar);
    [homeB, newTab].forEach(x => { if (x) { x.hidden = true; bar.append(x); } });
    const setTab = () => { const s = $('span', tab); if (s) s.textContent = url.value ? url.value.replace(/^https?:\/\//, '').split('/')[0] : 'Start page'; };
    form.addEventListener('submit', () => setTimeout(setTab));
    if (homeB) homeB.addEventListener('click', () => setTimeout(setTab));
    // the start page in the era's look
    const CSS = '<style id=w7css>body{font:12px/1.5 "Segoe UI",Tahoma,sans-serif!important;background:#fff!important;padding:18px 24px!important}h1{font:22px "Segoe UI",Tahoma,sans-serif!important;color:#1e395b!important;margin:0 0 4px!important}p{color:#5a5a5a!important}a{display:list-item!important;margin:2px 0 2px 18px!important;padding:2px 0!important;border-radius:0!important;background:none!important;color:#0066cc!important}a:hover{text-decoration:underline!important}</style>';
    const restyle = () => { const d0 = iframe.getAttribute('srcdoc'); if (isEra() && d0 && !d0.includes('w7css')) iframe.setAttribute('srcdoc', d0 + CSS); };
    new MutationObserver(restyle).observe(iframe, { attributes: true, attributeFilter: ['srcdoc'] });
    restyle();
  }

  /* ---------------- maximised title bar: drag threshold, double-click restores ---------------- */
  function titleThreshold(e) {
    if (!isEra() || e.button > 0 || innerWidth <= 700 || e.__w7) return;
    const bar = e.target.closest('.titlebar'); if (!bar || e.target.closest('.wbtn')) return;
    const w = bar.closest('.window'); if (!w || !(w.classList.contains('maximized') || w.classList.contains('snapped'))) return;
    e.stopPropagation();
    const id = [...A.Desk.wins.values()].find(x => x.el === w);
    if (id) A.Desk.focus(id.id);
    const sx = e.clientX, sy = e.clientY, pid = e.pointerId;
    const move = ev => {
      if (Math.hypot(ev.clientX - sx, ev.clientY - sy) < 5) return;
      end();
      const pe = new PointerEvent('pointerdown', { bubbles: true, cancelable: true, pointerId: pid, pointerType: ev.pointerType, isPrimary: true, clientX: ev.clientX, clientY: ev.clientY, button: 0, buttons: 1 });
      pe.__w7 = true;
      bar.dispatchEvent(pe);
    };
    const end = () => { removeEventListener('pointermove', move, true); removeEventListener('pointerup', end, true); removeEventListener('pointercancel', end, true); };
    addEventListener('pointermove', move, true); addEventListener('pointerup', end, true); addEventListener('pointercancel', end, true);
  }

  /* ---------------- Start menu extras ---------------- */
  const FREQ_PAD = ['about', 'calc', 'notepad', 'paint', 'mines', 'files', 'clock', 'music', 'terminal', 'settings', 'browser'];
  function padFreq(m) {
    const f = $('.sm-freq', m); if (!f) return;
    const have = new Set($$('.sm-app', f).map(b => b.dataset.app));
    const max = innerHeight < 640 ? 6 : 10;
    for (const id of FREQ_PAD) {
      if ($$('.sm-app', f).length >= max) break;
      if (have.has(id)) continue;
      const src = $(`#sm-apps .sm-app[data-app="${id}"]`, m); if (!src) continue;
      const b = btn('sm-app w7-extra', ''); b.dataset.app = id; b.innerHTML = src.innerHTML;
      if (id === 'about') { const nb = $('.sm-name b', b); if (nb) nb.textContent = 'Getting Started'; }
      b.onclick = () => { A.Desk.menu(false); A.Desk.open(id); };
      f.append(b); have.add(id);
    }
  }

  /* ---------------- hooks ---------------- */
  (window.DeskEraHooks = window.DeskEraHooks || {})['2007'] = {
    desk(api) {
      A = api;
      hideThumbs();
      ensureDefs();
      colourPins(); tray(); fixCal(); dressStart(); reicon(); groupTasks();
      const sd = $('#show-desk'); if (sd) sd.title = 'Show desktop';
      if (window.__era_2007) return;
      window.__era_2007 = true;
      const tb = $('#taskbar');
      // taskbar: grouping, icons, menus
      new MutationObserver(() => { if (isEra()) groupTasks(); }).observe($('#tasks'), { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] });
      new MutationObserver(() => { if (isEra()) reicon($('#taskbar')); }).observe($('#dock-pins'), { childList: true });
      tb.addEventListener('contextmenu', e => { if (!isEra()) return; e.preventDefault(); e.stopImmediatePropagation(); taskbarMenu(e); }, true);
      tb.addEventListener('click', e => {
        if (!isEra()) return;
        if (e.target.closest('.tray-chev')) { e.stopImmediatePropagation(); if ($('.menu-list.w7-overflow')) A.Menu.closeAll(); else chevronFlyout(); return; }
        const g = e.target.closest('.task.w7-multi, .pin.multi');
        if (g) { e.stopImmediatePropagation(); clearTimeout(thumbT); if (thumbs && thumbFor === g) hideThumbs(); else showThumbs(g); }
      }, true);
      const chev = $('#tray .tray-chev'); if (chev) chev.setAttribute('data-menu-host', '');
      // title bars of maximised windows: tear off only after a real drag
      $('#windows').addEventListener('pointerdown', titleThreshold, true);
      // menu wording of the era
      new MutationObserver(recs => {
        if (!isEra()) return;
        recs.forEach(r => r.addedNodes.forEach(n => {
          if (!(n instanceof HTMLElement) || !n.classList.contains('menu-list')) return;
          $$('.mi-label', n).forEach(l => { if (l.textContent === 'Paste Shortcut') l.textContent = 'Paste shortcut'; });
        }));
      }).observe(document.body, { childList: true });
      tb.addEventListener('pointermove', e => {
        if (!isEra()) return;
        const b = e.target.closest('.pin, .task'); if (!b) return;
        b.style.setProperty('--hx', (e.clientX - b.getBoundingClientRect().left) + 'px');
      });
      tb.addEventListener('pointerover', e => {
        if (!isEra() || e.pointerType !== 'mouse') return;
        if (e.target.closest('#show-desk')) { clearTimeout(peekT); peekT = setTimeout(() => peek(null), 500); return; }
        const b = e.target.closest('.pin.running, .task');
        if (!b) return;
        clearTimeout(hideT); clearTimeout(thumbT);
        if (thumbs && thumbFor !== b) showThumbs(b);
        else if (!thumbs) thumbT = setTimeout(() => showThumbs(b), 450);
      });
      tb.addEventListener('pointerout', e => {
        if (!isEra()) return;
        if (e.target.closest('#show-desk') && !(e.relatedTarget && e.relatedTarget.closest && e.relatedTarget.closest('#show-desk'))) { clearTimeout(peekT); if (!thumbs) endPeek(); }
        const b = e.target.closest('.pin, .task');
        if (b && !(e.relatedTarget && b.contains(e.relatedTarget))) { clearTimeout(thumbT); hideT = setTimeout(hideThumbs, 300); }
      });
      tb.addEventListener('pointerdown', e => { if (isEra() && e.target.closest('.pin, .task, #show-desk') && !e.target.closest('.task.w7-multi, .pin.multi')) hideThumbs(); }, true);
      const sm = $('#start-menu');
      let q = false;
      new MutationObserver(() => { if (q || !isEra()) return; q = true; queueMicrotask(() => { q = false; dressStart(); }); })
        .observe(sm, { childList: true, subtree: true, attributes: true, attributeFilter: ['data-view'] });
      new MutationObserver(() => { if (isEra()) fixCal(); }).observe($('#cal-panel'), { childList: true, subtree: true });
      document.addEventListener('deskera:window', e => { if (isEra()) { try { dressWindow(e.detail); } catch (err) { console.warn('2007 window', err); } } });
      document.addEventListener('keydown', e => { if (isEra() && e.key === 'Escape') hideThumbs(); });
      document.addEventListener('pointerdown', e => { if (isEra() && thumbs && !e.target.closest('.w7-thumbs, #taskbar')) hideThumbs(); }, true);
    },
  };
})();
