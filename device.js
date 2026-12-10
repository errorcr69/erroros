/* ErrorOS on your real device: camera, photos, real files, battery, network and orientation.
   Privacy: nothing here talks to the network. Photos, videos and imported files are kept in this
   browser only (big files in IndexedDB, small text in localStorage). The camera is used only after
   you press "Turn on camera", and it is switched off when the app closes or is hidden.
   Loads after apps.js and app.js; replaces the Camera and Photos apps and adds a small media Player.
   API: window.ErrorOSDevice (importFiles, openFile, url, blob, download, share, remove, storageBlock …). */
(() => {
'use strict';
const A = window.DeskEraApps = window.DeskEraApps || {};
const E = () => window.ErrorOS;
const sfx = (n, hap) => { try { if (window.ErrorOSSfx) { ErrorOSSfx.play(n); if (hap) ErrorOSSfx.haptic(hap); } } catch { /* no audio */ } };
const pad = n => String(n).padStart(2, '0');
const stamp = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}.${pad(d.getMinutes())}.${pad(d.getSeconds())}`;
const mmss = s => `${pad((s / 60) | 0)}:${pad((s | 0) % 60)}`;
const size = b => b < 1024 ? b + ' B' : b < 1048576 ? (b / 1024).toFixed(b < 10240 ? 1 : 0) + ' KB' : b < 1073741824 ? (b / 1048576).toFixed(1) + ' MB' : (b / 1073741824).toFixed(2) + ' GB';
const reduced = () => document.body.classList.contains('no-motion') || matchMedia('(prefers-reduced-motion: reduce)').matches;
const touchy = () => matchMedia('(pointer: coarse)').matches;
const toast = m => { const a = E(); if (a) a.toast(m); };
const S = d => `<svg class="ln" viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
const I = {
  close: S('<path d="M6 6l12 12M18 6L6 18"/>'), back: S('<path d="M15 5l-7 7 7 7"/>'), next: S('<path d="M9 5l7 7-7 7"/>'),
  trash: S('<path d="M4.5 6.5h15M9.5 6.5V4.5h5v2M6.5 6.5l1 13.5h9l1-13.5M10 10.5v6M14 10.5v6"/>'),
  heart: S('<path d="M12 19.5s-7.5-4.4-7.5-9.7A4.1 4.1 0 0 1 12 7.4a4.1 4.1 0 0 1 7.5 2.4c0 5.3-7.5 9.7-7.5 9.7z"/>'),
  heartf: S('<path class="f" d="M12 19.5s-7.5-4.4-7.5-9.7A4.1 4.1 0 0 1 12 7.4a4.1 4.1 0 0 1 7.5 2.4c0 5.3-7.5 9.7-7.5 9.7z"/>'),
  share: S('<path d="M12 14.5V3.5M8 7l4-4 4 4M6.5 10.5H5.5v9.5h13v-9.5h-1"/>'), down: S('<path d="M12 4v11M7.5 10.5L12 15l4.5-4.5M5 19.5h14"/>'),
  edit: S('<path d="M4 7h4M12 7h8M4 17h10M18 17h2"/><circle cx="10" cy="7" r="2"/><circle cx="16" cy="17" r="2"/>'),
  flip: S('<path d="M4 8.5a2 2 0 0 1 2-2h2l1.5-2h5L16 6.5h2a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2z"/><path d="M9 12.5a3 3 0 0 1 5.2-2M15 12.5a3 3 0 0 1-5.2 2M14.5 8.8v1.9h-1.9M9.5 16.2v-1.9h1.9"/>'),
  grid: S('<rect x="4" y="4" width="16" height="16" rx="2"/><path d="M9.3 4v16M14.7 4v16M4 9.3h16M4 14.7h16"/>'),
  timer: S('<circle cx="12" cy="13" r="7.5"/><path d="M12 13V9.5M10 3h4"/>'), power: S('<path d="M12 3.5v8M7 6.5a7 7 0 1 0 10 0"/>'),
  cam: S('<path d="M4 8.5a2 2 0 0 1 2-2h2l1.5-2h5L16 6.5h2a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2z"/><circle cx="12" cy="12.5" r="3.5"/>'),
  plus: S('<path d="M12 5v14M5 12h14"/>'), up: S('<path d="M12 19V6M7 10.5L12 5.5l5 5M5 4h14"/>'), rot: S('<path d="M5 12a7 7 0 1 0 2.1-5M5 4.5V8h3.5"/>'),
  play: S('<path class="f" d="M8 5.2v13.6L19 12z"/>'), file: S('<path d="M6 3.5h8l4 4v13H6z"/><path d="M14 3.5v4h4"/>'),
  music: S('<path d="M9 18V6l10-2v12"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="16.5" cy="16" r="2.5"/>'),
  filt: S('<circle cx="9" cy="9" r="5"/><circle cx="15" cy="9" r="5"/><circle cx="12" cy="14.5" r="5"/>'),
  bolt: S('<path d="M13.5 3L5.5 13.5h6L10.5 21l8-11h-6z"/>'), live: S('<circle cx="12" cy="12" r="2.4"/><circle cx="12" cy="12" r="5.6"/><circle cx="12" cy="12" r="8.8" stroke-dasharray="1.6 2.2"/>'),
  moon: S('<path d="M19.5 14.6A7.6 7.6 0 0 1 9.4 4.5a7.6 7.6 0 1 0 10.1 10.1z"/>'), chev: S('<path d="M7 10l5-5 5 5"/>'),
};
const H = (...a) => E().h(...a);
const gone2 = (el, fn) => { const t = setInterval(() => { if (!el.isConnected) { clearInterval(t); fn(); } }, 1000); };
const ib = (icon, label, onclick, cls = '') => H('button', { class: 'ap-ib ' + cls, type: 'button', 'aria-label': label, title: label, html: I[icon], onclick });

/* =========================== storage: IndexedDB for blobs =========================== */
const IDB = (() => {
  let dbp = null;
  const db = () => dbp || (dbp = new Promise((res, rej) => {
    let r; try { r = indexedDB.open('erroros-files', 1); } catch (e) { rej(e); return; }
    r.onupgradeneeded = () => r.result.createObjectStore('blobs');
    r.onsuccess = () => res(r.result); r.onerror = () => { dbp = null; rej(r.error); };
  }));
  const tx = (mode, fn) => db().then(d => new Promise((res, rej) => {
    const t = d.transaction('blobs', mode), q = fn(t.objectStore('blobs'));
    t.oncomplete = () => res(q && q.result); t.onerror = t.onabort = () => rej(t.error);
  }));
  return { put: (k, v) => tx('readwrite', s => s.put(v, k)), get: k => tx('readonly', s => s.get(k)), del: k => tx('readwrite', s => s.delete(k)), clear: () => tx('readwrite', s => s.clear()) };
})();

/* file records live in the shared FS (localStorage): { type, data, mime, size, t, from, fav, poster }.
   data is the text itself, a data: URL (older pictures), or "idb:<key>" for a blob in IndexedDB. */
const all = () => E().FS.all();
const put = (name, rec) => { const f = all(); f[name] = rec; E().store.set('files', f); return !!all()[name]; };
const changed = () => document.dispatchEvent(new CustomEvent('erroros:files'));
const keyOf = rec => rec && typeof rec.data === 'string' && rec.data.startsWith('idb:') ? rec.data.slice(4) : null;
const newKey = () => 'b' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
const uniq = name => {
  const f = all(); if (!f[name]) return name;
  const m = name.match(/^(.*?)(\.[^.]*)?$/); let i = 2;
  while (f[`${m[1]} (${i})${m[2] || ''}`]) i++;
  return `${m[1]} (${i})${m[2] || ''}`;
};
const TEXT_EXT = /\.(txt|md|markdown|csv|tsv|json|js|mjs|ts|css|html?|xml|svg|log|ini|cfg|conf|ya?ml|toml|py|rb|java|c|h|cpp|sh|bat)$/i;
const kindOf = (mime = '', name = '') => /^image\//.test(mime) && !/svg/.test(mime) ? 'image' : /^video\//.test(mime) ? 'video' : /^audio\//.test(mime) ? 'audio'
  : (/^text\/|json|xml|javascript/.test(mime) || TEXT_EXT.test(name)) ? 'text' : /\.(png|jpe?g|gif|webp|avif|bmp|heic)$/i.test(name) ? 'image' : /\.(mp4|webm|mov|m4v|ogv)$/i.test(name) ? 'video' : /\.(mp3|wav|ogg|oga|m4a|aac|flac|opus)$/i.test(name) ? 'audio' : 'file';
const extFor = mime => (/jpe?g/.test(mime) ? '.jpg' : /png/.test(mime) ? '.png' : /mp4/.test(mime) ? '.mp4' : /webm/.test(mime) ? '.webm' : '');
const urls = new Map(); // idb key -> object URL (made once, revoked on delete)
const keyUrl = async key => {
  if (!key) return '';
  if (urls.has(key)) return urls.get(key);
  const b = await IDB.get(key).catch(() => null); if (!b) return '';
  const u = URL.createObjectURL(b); urls.set(key, u); return u;
};
const dataBlob = data => { // a data: URL to a Blob, without any fetch
  const [head, body] = data.split(','), mime = (head.match(/data:([^;]+)/) || [])[1] || 'application/octet-stream';
  if (!/;base64/.test(head)) return new Blob([decodeURIComponent(body)], { type: mime });
  const bin = atob(body), u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i);
  return new Blob([u], { type: mime });
};
async function blobOf(name) {
  const rec = all()[name]; if (!rec) return null;
  const k = keyOf(rec); if (k) return IDB.get(k).catch(() => null);
  if (rec.type === 'text') return new Blob([rec.data], { type: 'text/plain' });
  if (typeof rec.data === 'string' && rec.data.startsWith('data:')) return dataBlob(rec.data);
  return null;
}
async function url(name) {
  const rec = all()[name]; if (!rec) return '';
  const k = keyOf(rec); if (k) return keyUrl(k);
  if (rec.type === 'text') return URL.createObjectURL(new Blob([rec.data], { type: 'text/plain' }));
  return rec.data || '';
}
const posterUrl = name => { const rec = all()[name]; return rec && rec.poster ? keyUrl(rec.poster) : rec && rec.type === 'image' ? url(name) : Promise.resolve(''); };
async function addBlob(name, blob, extra = {}) {
  const key = newKey();
  await IDB.put(key, blob);
  const rec = { type: extra.type || kindOf(blob.type, name), data: 'idb:' + key, mime: blob.type, size: blob.size, t: Date.now(), from: 'import', ...extra };
  if (!put(name, rec)) { await IDB.del(key).catch(() => {}); throw new Error('full'); }
  changed(); return name;
}
async function replaceBlob(name, blob) { // keep the record (favourite, date), swap the picture
  const rec = all()[name]; if (!rec) return;
  const old = keyOf(rec), key = newKey();
  await IDB.put(key, blob);
  put(name, { ...rec, data: 'idb:' + key, mime: blob.type, size: blob.size, edited: Date.now() });
  if (old) { IDB.del(old).catch(() => {}); if (urls.has(old)) { URL.revokeObjectURL(urls.get(old)); urls.delete(old); } }
  changed();
}
function remove(name) {
  const rec = all()[name]; if (!rec) return;
  [keyOf(rec), rec.poster].filter(Boolean).forEach(k => { IDB.del(k).catch(() => {}); if (urls.has(k)) { URL.revokeObjectURL(urls.get(k)); urls.delete(k); } });
  E().FS.remove(name); changed();
}
const setMeta = (name, patch) => { const rec = all()[name]; if (rec) { put(name, { ...rec, ...patch }); changed(); } };

/* a still frame for a video (Photos tiles), best effort */
function videoPoster(blob) {
  return new Promise(res => {
    const v = document.createElement('video'), u = URL.createObjectURL(blob);
    const done = b => { URL.revokeObjectURL(u); v.removeAttribute('src'); res(b); };
    const t = setTimeout(() => done(null), 4000);
    v.muted = true; v.playsInline = true; v.preload = 'auto';
    v.onloadeddata = () => { try { v.currentTime = Math.min(.2, (v.duration || 1) / 3); } catch { /* keep frame 0 */ } };
    v.onseeked = () => {
      const c = document.createElement('canvas'), k = Math.min(1, 480 / Math.max(v.videoWidth || 1, v.videoHeight || 1));
      c.width = Math.max(1, Math.round(v.videoWidth * k)); c.height = Math.max(1, Math.round(v.videoHeight * k));
      try { c.getContext('2d').drawImage(v, 0, 0, c.width, c.height); c.toBlob(b => { clearTimeout(t); done(b); }, 'image/jpeg', .8); } catch { clearTimeout(t); done(null); }
    };
    v.onerror = () => { clearTimeout(t); done(null); };
    v.src = u;
  });
}

/* real files from the user's computer or phone */
async function importFiles(list) {
  const out = [];
  for (const file of [...(list || [])]) {
    const name = uniq((file.name || 'File').replace(/[\\/:*?"<>|]+/g, '_').slice(0, 120));
    const kind = kindOf(file.type, file.name);
    try {
      if (kind === 'text' && file.size <= 512 * 1024) {
        const txt = await file.text();
        if (!put(name, { type: 'text', data: txt, mime: file.type || 'text/plain', size: file.size, t: Date.now(), from: 'import' })) throw new Error('full');
        changed();
      } else {
        const extra = { type: kind === 'text' ? 'file' : kind, from: 'import', t: Date.now() };
        if (kind === 'video') { const p = await videoPoster(file); if (p) { const pk = newKey(); await IDB.put(pk, p); extra.poster = pk; } }
        await addBlob(name, file, extra);
      }
      out.push(name);
    } catch (e) {
      toast(e && e.message === 'full' ? 'Storage is full. Delete something first.' : 'Couldn’t import ' + file.name);
    }
  }
  if (out.length) { toast(out.length === 1 ? 'Imported ' + out[0] : `Imported ${out.length} files`); sfx('notify'); }
  return out;
}
/* a hidden <input type=file>: the native picker (on phones too) */
function pick(accept, cb) {
  const i = H('input', { type: 'file', multiple: '', accept: accept || '', style: { position: 'fixed', left: '-9999px', opacity: '0' } });
  i.addEventListener('change', async () => { const n = await importFiles(i.files); i.remove(); if (cb) cb(n); });
  document.body.append(i); i.click();
  setTimeout(() => { if (i.isConnected && !i.files.length) i.remove(); }, 120000);
  return i;
}
async function download(name) {
  const b = await blobOf(name); if (!b) { toast('This file can’t be saved'); return; }
  const rec = all()[name] || {};
  let fn = name; if (!/\.\w{1,5}$/.test(fn)) fn += extFor(rec.mime || b.type) || (rec.type === 'text' ? '.txt' : '');
  const u = URL.createObjectURL(b), a = H('a', { href: u, download: fn, style: { display: 'none' } });
  document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 20000);
  toast('Saved to your device: ' + fn);
}
async function copyText(t) {
  try { await navigator.clipboard.writeText(t); return true; } catch {
    const ta = H('textarea', { style: { position: 'fixed', left: '-9999px' } }); ta.value = t; document.body.append(ta); ta.select();
    let ok = false; try { ok = document.execCommand('copy'); } catch { /* blocked */ } ta.remove(); return ok;
  }
}
async function share(name) {
  const b = await blobOf(name), rec = all()[name] || {};
  if (b && navigator.share) {
    try {
      const file = new File([b], name, { type: b.type || rec.mime || 'application/octet-stream' });
      if (navigator.canShare && navigator.canShare({ files: [file] })) { await navigator.share({ files: [file], title: name }); return; }
      if (rec.type === 'text') { await navigator.share({ title: name, text: rec.data }); return; }
    } catch (e) { if (e && e.name === 'AbortError') return; }
  }
  // no share sheet: copy instead
  if (b && /^image\//.test(b.type) && window.ClipboardItem && navigator.clipboard && navigator.clipboard.write) {
    try {
      const png = b.type === 'image/png' ? b : await toPng(b);
      await navigator.clipboard.write([new ClipboardItem({ 'image/png': png })]); toast('Picture copied. Paste it anywhere.'); return;
    } catch { /* fall through */ }
  }
  const ok = await copyText(rec.type === 'text' ? rec.data : name);
  toast(ok ? (rec.type === 'text' ? 'Text copied' : 'Name copied. Use Download to save the file.') : 'Sharing isn’t available here');
}
const toPng = b => new Promise((res, rej) => { const im = new Image(), u = URL.createObjectURL(b); im.onload = () => { const c = document.createElement('canvas'); c.width = im.naturalWidth; c.height = im.naturalHeight; c.getContext('2d').drawImage(im, 0, 0); URL.revokeObjectURL(u); c.toBlob(x => (x ? res(x) : rej()), 'image/png'); }; im.onerror = rej; im.src = u; });
function openFile(name, open) {
  const rec = all()[name]; if (!rec) return;
  const t = rec.type;
  if (t === 'image' || t === 'video') return open('photos', name);
  if (t === 'text') return open('notepad', name);
  return open('media', name);
}
const iconFor = rec => ({ image: 'pic', video: 'camera', audio: 'music', text: 'doc' })[rec && rec.type] || 'doc';
/* the long-press / right-click menu for one file */
function fileMenu(name, x, y, ctx, after) {
  const api = E();
  api.Menu.open([
    { label: 'Open', act: () => openFile(name, ctx.open) },
    { label: 'Download', act: () => download(name) },
    { label: 'Share…', act: () => share(name) },
    { sep: true },
    { label: 'Delete', act: async () => { if (await ask(document.body, `Delete “${name}”?`, 'Delete')) { remove(name); toast('Deleted ' + name); if (after) after(); } } },
  ], x, y, { cls: 'ctx' });
}
/* Files: toolbar buttons + per-item menus (app.js calls this once per Files window) */
function filesHook(root, grid, draw, ctx) {
  const sel = () => { const s = grid.querySelector('.file.sel'); const n = s && s.title; return n && all()[n] ? n : null; };
  const need = fn => () => { const n = sel(); if (n) fn(n); else toast('Select a file first'); };
  const bar = H('span', { class: 'dv-fxbar' },
    H('button', { class: 'btn dv-up', type: 'button', title: 'Upload files from this device', onclick: () => pick('', () => draw(true)), html: I.up }, H('span', {}, 'Upload')),
    H('button', { class: 'btn', type: 'button', title: 'Save to device', 'aria-label': 'Download', onclick: need(download), html: I.down }),
    H('button', { class: 'btn', type: 'button', title: 'Share', 'aria-label': 'Share', onclick: need(share), html: I.share }),
    H('button', { class: 'btn', type: 'button', title: 'Delete', 'aria-label': 'Delete', onclick: need(async n => { if (await ask(root, `Delete “${n}”?`, 'Delete')) { remove(n); draw(); } }), html: I.trash }));
  bar.classList.toggle('dv-touch', touchy() || !!ctx.phone); // phones: tap opens, long-press shows Download / Share / Delete
  const redraw = () => { if (!root.isConnected) { document.removeEventListener('erroros:files', redraw); return; } draw(); };
  document.addEventListener('erroros:files', redraw);
  // per item: right-click or long-press opens the menu
  let lp = 0, held = false;
  grid.addEventListener('contextmenu', e => {
    const b = e.target.closest('.file'); if (!b || !all()[b.title]) return;
    e.preventDefault(); e.stopPropagation(); fileMenu(b.title, e.clientX, e.clientY, ctx, draw);
  });
  grid.addEventListener('pointerdown', e => {
    const b = e.target.closest('.file'); if (!b || e.pointerType === 'mouse' || !all()[b.title]) return;
    held = false; clearTimeout(lp);
    lp = setTimeout(() => { held = true; sfx('tap', 'medium'); fileMenu(b.title, e.clientX, e.clientY, ctx, draw); }, 520);
  });
  ['pointerup', 'pointercancel', 'pointermove'].forEach(t => grid.addEventListener(t, e => { if (t !== 'pointermove' || Math.abs(e.movementX) + Math.abs(e.movementY) > 6) clearTimeout(lp); }));
  grid.addEventListener('click', e => { if (held) { held = false; e.stopImmediatePropagation(); e.preventDefault(); } }, true);
  /* many eras hide or replace the plain toolbar: then the buttons float in the corner of the file area */
  const place = () => {
    if (!root.isConnected || bar.offsetParent !== null) return;
    const ex = root.querySelector('.explorer'); if (!ex) return;
    bar.classList.add('dv-float'); bar.classList.toggle('dv-touch', touchy() || !!ctx.phone); ex.append(bar);
    const w21share = root.closest('.window') && root.closest('.window').querySelector('.w21-cmd [aria-label="Share"]');
    if (w21share) w21share.addEventListener('click', () => { const n = sel(); if (n) share(n); });
  };
  setTimeout(place, 0); setTimeout(place, 400);
  return bar;
}

/* ============================= little in-app sheet (confirm) ============================= */
function ask(host, text, ok = 'OK') {
  return new Promise(res => {
    const box = (host && host.closest && (host.closest('.ap, .window .body, .p-appbody'))) || document.body;
    const done = v => { sh.classList.add('out'); setTimeout(() => sh.remove(), reduced() ? 0 : 180); document.removeEventListener('keydown', key, true); res(v); };
    const key = e => { if (e.key === 'Escape') { e.stopPropagation(); done(false); } if (e.key === 'Enter') { e.stopPropagation(); done(true); } };
    const sh = H('div', { class: 'dv-sheet' + (box === document.body ? ' fixed' : ''), role: 'alertdialog', 'aria-label': text, onclick: e => { if (e.target === sh) done(false); } },
      H('div', { class: 'dv-sheet-card' }, H('p', {}, text),
        H('button', { class: 'dv-sheet-ok', type: 'button', onclick: () => done(true) }, ok),
        H('button', { class: 'dv-sheet-no', type: 'button', onclick: () => done(false) }, 'Cancel')));
    box.append(sh); document.addEventListener('keydown', key, true);
    setTimeout(() => { const b = sh.querySelector('.dv-sheet-ok'); if (b) b.focus({ preventScroll: true }); }, 30);
  });
}

/* ============================= filters (shared by Camera and Photos) ============================= */
const FILTERS = [
  ['none', 'Original', '', null], ['mono', 'Mono', 'grayscale(1) contrast(1.05)', null], ['vivid', 'Vivid', 'saturate(1.65) contrast(1.1)', null],
  ['warm', 'Warm', 'saturate(1.2) brightness(1.03)', ['#ff8a2a', .42]], ['cool', 'Cool', 'saturate(.95) brightness(1.04)', ['#2a7dff', .42]],
  ['noir', 'Noir', 'grayscale(1) contrast(1.6) brightness(.88)', null], ['comic', 'Comic', 'saturate(2.1) contrast(1.8) brightness(1.06)', null],
];
const FIL = id => FILTERS.find(f => f[0] === id) || FILTERS[0];
const CAN_FILTER = (() => { try { const g = document.createElement('canvas').getContext('2d'); g.filter = 'grayscale(1)'; return g.filter === 'grayscale(1)'; } catch { return false; } })();
/* fallback for browsers whose canvas has no .filter: the same CSS filters as a colour matrix */
const mul = (P, Q) => P.map(r => [0, 1, 2, 3].map(j => r[0] * Q[0][j] + r[1] * Q[1][j] + r[2] * Q[2][j] + (j === 3 ? r[3] : 0)));
const satM = s => [[.213 + .787 * s, .715 - .715 * s, .072 - .072 * s, 0], [.213 - .213 * s, .715 + .285 * s, .072 - .072 * s, 0], [.213 - .213 * s, .715 - .715 * s, .072 + .928 * s, 0]];
const sepM = a => { const k = 1 - a; return [[.393 + .607 * k, .769 - .769 * k, .189 - .189 * k, 0], [.349 - .349 * k, .686 + .314 * k, .168 - .168 * k, 0], [.272 - .272 * k, .534 - .534 * k, .131 + .869 * k, 0]]; };
const hueM = d => { const r = d * Math.PI / 180, c = Math.cos(r), s = Math.sin(r); return [[.213 + c * .787 - s * .213, .715 - c * .715 - s * .715, .072 - c * .072 + s * .928, 0], [.213 - c * .213 + s * .143, .715 + c * .285 + s * .14, .072 - c * .072 - s * .283, 0], [.213 - c * .213 - s * .787, .715 - c * .715 + s * .715, .072 + c * .928 + s * .072, 0]]; };
const OPS = { grayscale: a => satM(1 - a), saturate: satM, sepia: sepM, 'hue-rotate': hueM, brightness: b => [[b, 0, 0, 0], [0, b, 0, 0], [0, 0, b, 0]], contrast: c => [[c, 0, 0, .5 - .5 * c], [0, c, 0, .5 - .5 * c], [0, 0, c, .5 - .5 * c]] };
function matrixFilter(g, w, hh, css) {
  let M = [[1, 0, 0, 0], [0, 1, 0, 0], [0, 0, 1, 0]];
  (css.match(/[\w-]+\([^)]*\)/g) || []).forEach(f => { const [, n, v] = f.match(/([\w-]+)\(([^)]*)\)/); if (OPS[n]) M = mul(OPS[n](parseFloat(v)), M); });
  const d = g.getImageData(0, 0, w, hh), p = d.data, o = M.map(r => r[3] * 255);
  for (let i = 0; i < p.length; i += 4) {
    const r = p[i], gg = p[i + 1], b = p[i + 2];
    p[i] = M[0][0] * r + M[0][1] * gg + M[0][2] * b + o[0]; p[i + 1] = M[1][0] * r + M[1][1] * gg + M[1][2] * b + o[1]; p[i + 2] = M[2][0] * r + M[2][1] * gg + M[2][2] * b + o[2];
  }
  g.putImageData(d, 0, 0);
}
const cssOf = o => [FIL(o.fid)[2], o.bri && o.bri !== 1 ? `brightness(${o.bri})` : ''].filter(Boolean).join(' ');
/* draw a source into canvas c: centre crop (zoom, aspect), rotation, mirror, filter, tint */
function renderTo(c, src, sw, sh, o, maxSide) {
  const rot = ((o.rot || 0) % 360 + 360) % 360, turned = rot % 180 !== 0;
  let cw = sw / (o.zoom || 1), ch = sh / (o.zoom || 1);
  if (o.aspect) { const a = turned ? 1 / o.aspect : o.aspect; if (cw / ch > a) cw = ch * a; else ch = cw / a; }
  const sx = (sw - cw) / 2, sy = (sh - ch) / 2;
  let ow = turned ? ch : cw, oh = turned ? cw : ch;
  const k = Math.min(1, maxSide / Math.max(ow, oh)); ow = Math.max(1, Math.round(ow * k)); oh = Math.max(1, Math.round(oh * k));
  if (c.width !== ow || c.height !== oh) { c.width = ow; c.height = oh; }
  const g = c.getContext('2d'), css = cssOf(o);
  g.save(); g.clearRect(0, 0, ow, oh);
  if (CAN_FILTER) g.filter = css || 'none';
  g.translate(ow / 2, oh / 2); g.rotate(rot * Math.PI / 180); if (o.mirror) g.scale(-1, 1);
  const dw = turned ? oh : ow, dh = turned ? ow : oh;
  g.drawImage(src, sx, sy, cw, ch, -dw / 2, -dh / 2, dw, dh);
  g.restore();
  if (!CAN_FILTER && css) matrixFilter(g, ow, oh, css);
  const t = FIL(o.fid)[3];
  if (t) { g.save(); g.globalCompositeOperation = 'soft-light'; g.globalAlpha = t[1]; g.fillStyle = t[0]; g.fillRect(0, 0, ow, oh); g.restore(); }
  return c;
}
const toBlob = (c, type = 'image/jpeg', q = .9) => new Promise(res => c.toBlob(b => res(b || dataBlob(c.toDataURL(type, q))), type, q));
const chips = (cur, pick, cls) => H('div', { class: 'dv-chips ' + (cls || ''), role: 'listbox', 'aria-label': 'Filters' }, FILTERS.map(([id, label, css, tint]) =>
  H('button', { type: 'button', role: 'option', class: 'dv-chip' + (id === cur ? ' on' : ''), 'aria-selected': String(id === cur), 'data-f': id, onclick: e => {
    e.currentTarget.parentNode.querySelectorAll('.dv-chip').forEach(b => { b.classList.toggle('on', b === e.currentTarget); b.setAttribute('aria-selected', String(b === e.currentTarget)); });
    pick(id);
  } }, H('i', { style: { filter: css || 'none', '--tint': tint ? tint[0] : 'transparent', '--ta': tint ? tint[1] : 0 } }), H('span', {}, label))));

/* ================================== CAMERA ================================== */
A.camera = (el, ctx, api) => {
  const { h } = api;
  const kit = A._camKit || {};
  const W = 800, Hh = 600, phone = !!ctx.phone || touchy();
  let stream = null, raf = 0, mode = 'photo', fid = 'none', timer = 0, grid = false, zoom = 1, facing = phone ? 'environment' : 'user', mirror = !phone;
  let rec = null, recT0 = 0, recTick = 0, recRaf = 0, counting = 0, countT = 0, busy = false, lastT = 0;
  /* i2025 / i2027 phones: the modern layout (.5 / 1x / 2 / 5 zoom pill, five-mode carousel, flash / live / night) */
  const eraId = document.documentElement.dataset.era || '';
  const modern = !!ctx.phone && (eraId === 'i2025' || eraId === 'i2027');
  const ZL = modern ? [.5, 1, 2, 5] : [1, 2], zMin = modern ? .5 : 1, zMax = modern ? 5 : 3;
  /* .5 is the full field; the stage scale grows from there (the picture never shrinks below the frame) */
  const eff = z => modern ? .8 + .4 * z : z;
  const zLabel = (z, on) => (z === .5 ? '.5' : String(z)) + (on || !modern ? '×' : '');
  let sub = 'photo', flashSt = 'off', liveOn = true, nightOn = false;
  const sim = h('canvas', { class: 'cam-feed', width: W, height: Hh, role: 'img', 'aria-label': 'Simulated viewfinder' });
  const video = h('video', { class: 'cam-feed cam-live', playsinline: '', autoplay: '', muted: '', hidden: true }); video.muted = true;
  const tint = h('div', { class: 'c2-tint' });
  const stage = h('div', { class: 'c2-stage' }, sim, video, tint);
  const gridEl = h('div', { class: 'cam-grid c2-grid', hidden: true });
  const badge = h('span', { class: 'cam-badge' }, 'Simulated view');
  const recBadge = h('span', { class: 'c2-rec', hidden: true, role: 'timer' }, h('i'), h('b', {}, '00:00'));
  const count = h('div', { class: 'c2-count', 'aria-live': 'assertive' });
  const flash = h('div', { class: 'cam-flash' });
  const startBtn = h('button', { class: 'c2-start', type: 'button', html: I.cam, onclick: () => startCam() }, h('span', {}, 'Turn on camera'));
  const offBtn = h('button', { class: 'c2-top-b', type: 'button', 'aria-label': 'Turn off camera', title: 'Turn off camera', html: I.power, hidden: true, onclick: () => stopCam() });
  const timerBtn = h('button', { class: 'c2-top-b', type: 'button', 'aria-label': 'Self-timer: off', title: 'Self-timer', html: I.timer + '<small></small>', onclick: () => {
    timer = timer === 0 ? 3 : timer === 3 ? 10 : 0; timerBtn.querySelector('small').textContent = timer ? timer + 's' : ''; timerBtn.classList.toggle('on', !!timer);
    timerBtn.setAttribute('aria-label', 'Self-timer: ' + (timer ? timer + ' seconds' : 'off')); sfx('tap');
  } });
  const gridBtn = h('button', { class: 'c2-top-b', type: 'button', 'aria-label': 'Grid', 'aria-pressed': 'false', title: 'Grid', html: I.grid, onclick: () => {
    grid = !grid; gridEl.hidden = !grid; gridBtn.classList.toggle('on', grid); gridBtn.setAttribute('aria-pressed', String(grid)); sfx('tap');
  } });
  const filtBtn = h('button', { class: 'c2-top-b', type: 'button', 'aria-label': 'Filters', 'aria-pressed': 'false', title: 'Filters', html: I.filt, onclick: () => {
    const on = filt.hidden; filt.hidden = !on; filtBtn.classList.toggle('on', on); filtBtn.setAttribute('aria-pressed', String(on)); sfx('tap');
  } });
  const zBtns = ZL.map(z => h('button', { type: 'button', class: 'c2-z' + (z === 1 ? ' on' : ''), 'data-z': z, 'aria-label': `Zoom ${z}x`, onclick: () => setZoom(z, true) }, zLabel(z, z === 1)));
  const zoomRow = h('div', { class: 'c2-zoom' }, zBtns);
  let topRow;
  if (modern) {
    const FL = { off: 'Flash: off', auto: 'Flash: auto', on: 'Flash: on' };
    const flashBtn = h('button', { class: 'c2-top-b c2-flash off', type: 'button', 'aria-label': FL.off, title: 'Flash', html: I.bolt + '<small></small>', onclick: () => {
      flashSt = flashSt === 'off' ? 'auto' : flashSt === 'auto' ? 'on' : 'off';
      flashBtn.classList.toggle('off', flashSt === 'off'); flashBtn.classList.toggle('on', flashSt === 'on'); flashBtn.querySelector('small').textContent = flashSt === 'auto' ? 'A' : '';
      flashBtn.setAttribute('aria-label', FL[flashSt]); sfx('tap');
    } });
    const nightBtn = h('button', { class: 'c2-top-b c2-night', type: 'button', 'aria-label': 'Night mode', 'aria-pressed': 'false', title: 'Night mode', html: I.moon, onclick: () => {
      nightOn = !nightOn; nightBtn.classList.toggle('on', nightOn); nightBtn.setAttribute('aria-pressed', String(nightOn)); r.classList.toggle('c2-nightm', nightOn); sfx('tap');
      ctx.toast(nightOn ? 'Night mode on: hold still while it captures' : 'Night mode off');
    } });
    const liveBtn = h('button', { class: 'c2-top-b c2-livep on', type: 'button', 'aria-label': 'Live photo', 'aria-pressed': 'true', title: 'Live photo', html: I.live, onclick: () => {
      liveOn = !liveOn; liveBtn.classList.toggle('on', liveOn); liveBtn.classList.toggle('off', !liveOn); liveBtn.setAttribute('aria-pressed', String(liveOn)); sfx('tap');
      ctx.toast(liveOn ? 'Live: on' : 'Live: off');
    } });
    const tools = h('div', { class: 'c2-tools', hidden: true }, offBtn, timerBtn, gridBtn, filtBtn);
    const chevBtn = h('button', { class: 'c2-top-b c2-chev', type: 'button', 'aria-label': 'More camera controls', 'aria-expanded': 'false', html: I.chev, onclick: () => {
      tools.hidden = !tools.hidden; chevBtn.classList.toggle('open', !tools.hidden); chevBtn.setAttribute('aria-expanded', String(!tools.hidden)); sfx('tap');
    } });
    topRow = [h('div', { class: 'c2-top' }, flashBtn, nightBtn, h('span', { class: 'c2-mid' }, chevBtn, recBadge), liveBtn), tools, badge];
  } else topRow = [h('div', { class: 'c2-top' }, offBtn, timerBtn, gridBtn, filtBtn, badge, recBadge)];
  const view = h('div', { class: 'cam-view c2-view' }, stage, gridEl, ...topRow, count, zoomRow, startBtn, flash);
  const filt = chips(fid, id => setFilter(id), 'c2-filters'); filt.hidden = true;
  const MODES = modern ? [['timelapse', 'Time-lapse'], ['video', 'Video'], ['photo', 'Photo'], ['portrait', 'Portrait'], ['pano', 'Pano']] : [['video', 'Video'], ['photo', 'Photo']];
  let mDragged = false;
  const modeBtns = MODES.map(([m, label]) => h('button', { type: 'button', class: 'c2-mode' + (m === sub ? ' on' : ''), 'data-m': m, role: 'tab', 'aria-selected': String(m === sub), onclick: () => { if (!mDragged) setMode(m); } }, label));
  const mTrack = modern ? h('div', { class: 'c2-mtrack' }, modeBtns) : null;
  const modes = h('div', { class: 'c2-modes', role: 'tablist', 'aria-label': 'Camera mode' }, mTrack || modeBtns);
  const thumbImg = h('img', { alt: '' });
  const thumb = h('button', { class: 'cam-thumb c2-thumb', type: 'button', 'aria-label': 'Open last capture', onclick: () => { if (lastName && api.FS.all()[lastName]) ctx.open('photos', lastName); else ctx.open('photos'); } }, thumbImg);
  const shutter = h('button', { class: 'cam-shutter c2-shutter', type: 'button', 'aria-label': 'Take photo', onclick: () => press() }, h('i'));
  const flipBtn = h('button', { class: 'c2-flip', type: 'button', 'aria-label': 'Switch camera', title: 'Switch camera', html: I.flip, onclick: () => flip() });
  const r = h('div', { class: 'ap ap-camera c2' + (ctx.phone ? ' ap-phone' : '') + (modern ? ' c2-ios c2-' + eraId : ''), style: '--ap-app:#636366' },
    view, filt, modes, h('div', { class: 'cam-bar c2-bar' }, thumb, shutter, flipBtn));
  el.append(r);

  /* the simulated view keeps drawing (30 fps) until a real camera is on */
  const g = sim.getContext('2d');
  const frame = t => {
    if (!r.isConnected) return;
    raf = requestAnimationFrame(frame);
    if (t - lastT < 40 || r.offsetParent === null || (rec === null && r.closest('.dragging'))) return; lastT = t; // ~25 fps, paused while the window is dragged
    if (kit.liveScene) kit.liveScene(g, W, Hh, t / 1000); else { g.fillStyle = '#334'; g.fillRect(0, 0, W, Hh); }
  };
  raf = requestAnimationFrame(frame);

  let lastName = null;
  const setThumb = async () => {
    const fs = api.FS.all();
    lastName = Object.keys(fs).filter(n => fs[n].from === 'camera' || /^(Photo|Video) \d/.test(n)).sort((a, b) => (fs[b].t || 0) - (fs[a].t || 0) || b.localeCompare(a))[0] || null;
    const u = lastName ? await posterUrl(lastName) : '';
    if (u) thumbImg.src = u; else thumbImg.removeAttribute('src');
    thumb.classList.toggle('empty', !u);
  };
  setThumb();

  function setFilter(id) { fid = id; const f = FIL(id); stage.style.filter = f[2] || ''; tint.style.background = f[3] ? f[3][0] : ''; tint.style.opacity = f[3] ? f[3][1] : 0; sfx('tap'); }
  function setZoom(z, snap) {
    zoom = Math.max(zMin, Math.min(zMax, z));
    applyStage();
    const nearZ = ZL.reduce((a, b) => Math.abs(Math.log(zoom / b)) < Math.abs(Math.log(zoom / a)) ? b : a);
    zBtns.forEach(b => { const z = +b.dataset.z, near = nearZ === z; b.classList.toggle('on', near); b.textContent = near && Math.abs(zoom - z) > .05 ? (zoom < 1 ? zoom.toFixed(1).replace(/^0/, '') : zoom.toFixed(1)) + '×' : zLabel(z, near); });
    if (snap) sfx('tap');
  }
  function applyStage() { stage.style.transform = `scale(${eff(zoom)})` + (mirror && stream ? ' scaleX(-1)' : ''); }
  function setMode(m) {
    if (rec || m === sub) return;
    sub = m; mode = m === 'video' || m === 'timelapse' ? 'video' : 'photo';
    modeBtns.forEach(b => { b.classList.toggle('on', b.dataset.m === m); b.setAttribute('aria-selected', String(b.dataset.m === m)); });
    ['timelapse', 'portrait', 'pano'].forEach(k => r.classList.toggle('c2-m-' + k, m === k));
    r.classList.toggle('c2-video', mode === 'video'); shutter.setAttribute('aria-label', mode === 'video' ? 'Start recording' : 'Take photo'); sfx('tap');
    centerMode();
  }
  /* modern mode carousel: the chosen mode sits in the middle; drag or swipe to step, tap to pick */
  let mBase = 0;
  function centerMode(instant) {
    if (!mTrack) return;
    const b = modeBtns.find(x => x.dataset.m === sub); if (!b || !modes.clientWidth) return;
    mBase = modes.clientWidth / 2 - (b.offsetLeft + b.offsetWidth / 2);
    if (instant) mTrack.style.transition = 'none';
    mTrack.style.transform = `translateX(${mBase}px)`;
    if (instant) { void mTrack.offsetWidth; mTrack.style.transition = ''; }
  }
  const stepMode = d => { const i = MODES.findIndex(x => x[0] === sub), j = Math.max(0, Math.min(MODES.length - 1, i + d)); if (j !== i) setMode(MODES[j][0]); else centerMode(); };
  if (mTrack) {
    let mx0 = null, mdx = 0;
    modes.addEventListener('pointerdown', e => { if (rec) return; mx0 = e.clientX; mdx = 0; mDragged = false; });
    modes.addEventListener('pointermove', e => {
      if (mx0 == null) return; mdx = e.clientX - mx0;
      if (Math.abs(mdx) > 6) { mDragged = true; mTrack.style.transition = 'none'; mTrack.style.transform = `translateX(${mBase + mdx}px)`; }
    });
    const mEnd = () => {
      if (mx0 == null) return; mx0 = null; mTrack.style.transition = '';
      if (mDragged) { const n = Math.round(-mdx / 64) || (Math.abs(mdx) > 24 ? -Math.sign(mdx) : 0); n ? stepMode(n) : centerMode(); setTimeout(() => { mDragged = false; }, 0); }
    };
    modes.addEventListener('pointerup', mEnd); modes.addEventListener('pointercancel', mEnd);
    modes.style.touchAction = 'pan-y';
    requestAnimationFrame(() => centerMode(true));
    if (window.ResizeObserver) new ResizeObserver(() => centerMode(true)).observe(modes);
    /* a horizontal swipe across the viewfinder also changes mode */
    let vx0 = null, vy0 = 0;
    view.addEventListener('pointerdown', e => { if (e.target.closest('button') || pts.size) { vx0 = null; return; } vx0 = e.clientX; vy0 = e.clientY; });
    view.addEventListener('pointerup', e => {
      if (vx0 == null || pts.size > 1) { vx0 = null; return; }
      const dx = e.clientX - vx0, dy = e.clientY - vy0; vx0 = null;
      if (!rec && Math.abs(dx) > 60 && Math.abs(dx) > 2 * Math.abs(dy)) stepMode(dx < 0 ? 1 : -1);
    });
  }
  /* pinch and wheel zoom on the viewfinder */
  const pts = new Map(); let d0 = 0, z0 = 1;
  view.addEventListener('pointerdown', e => { if (e.target.closest('button')) return; pts.set(e.pointerId, [e.clientX, e.clientY]); if (pts.size === 2) { const [a, b] = [...pts.values()]; d0 = Math.hypot(a[0] - b[0], a[1] - b[1]); z0 = zoom; } });
  view.addEventListener('pointermove', e => { if (!pts.has(e.pointerId)) return; pts.set(e.pointerId, [e.clientX, e.clientY]); if (pts.size === 2 && d0) { const [a, b] = [...pts.values()]; setZoom(z0 * Math.hypot(a[0] - b[0], a[1] - b[1]) / d0); } });
  const up = e => { pts.delete(e.pointerId); if (pts.size < 2) d0 = 0; };
  view.addEventListener('pointerup', up); view.addEventListener('pointercancel', up);
  view.addEventListener('wheel', e => { e.preventDefault(); setZoom(zoom * (e.deltaY < 0 ? 1.08 : 1 / 1.08)); }, { passive: false });
  view.style.touchAction = 'none';

  /* the real camera: only after a tap, never on its own */
  async function startCam() {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { ctx.toast('This browser can’t use a camera here. Showing the simulated view.'); return; }
    if (busy) return; busy = true; startBtn.disabled = true; startBtn.querySelector('span').textContent = 'Starting…';
    try {
      const s = await navigator.mediaDevices.getUserMedia({ video: { facingMode: facing, width: { ideal: 1920 }, height: { ideal: 1080 } }, audio: false });
      if (!r.isConnected) { s.getTracks().forEach(t => t.stop()); return; }
      if (stream) stream.getTracks().forEach(t => t.stop());
      stream = s; video.srcObject = s; video.hidden = false; sim.hidden = true;
      const st = (s.getVideoTracks()[0] && s.getVideoTracks()[0].getSettings && s.getVideoTracks()[0].getSettings()) || {};
      mirror = (st.facingMode || (phone ? facing : 'user')) === 'user';
      await video.play().catch(() => {});
      badge.hidden = true; startBtn.hidden = true; offBtn.hidden = false; r.classList.add('c2-live'); applyStage();
    } catch (e) {
      ctx.toast(e && e.name === 'NotAllowedError' ? 'Camera permission was not given. Showing the simulated view.' : 'No camera found. Showing the simulated view.');
    } finally { busy = false; startBtn.disabled = false; startBtn.querySelector('span').textContent = 'Turn on camera'; }
  }
  function stopCam(silent) {
    if (rec) stopRec();
    if (stream) stream.getTracks().forEach(t => t.stop());
    stream = null; video.srcObject = null; video.hidden = true; sim.hidden = false;
    badge.hidden = false; startBtn.hidden = false; offBtn.hidden = true; r.classList.remove('c2-live'); applyStage();
    if (!silent) sfx('tap');
  }
  async function flip() {
    sfx('tap');
    if (!stream) { ctx.toast('Turn on the camera to switch between front and back'); return; }
    if (rec) return;
    let cams = 2;
    try { cams = (await navigator.mediaDevices.enumerateDevices()).filter(d => d.kind === 'videoinput').length; } catch { /* assume two */ }
    if (cams < 2) { ctx.toast('This device has only one camera'); return; }
    facing = facing === 'user' ? 'environment' : 'user';
    view.classList.add('c2-flipping'); setTimeout(() => view.classList.remove('c2-flipping'), 420);
    await startCam();
  }
  const srcNow = () => stream && video.videoWidth ? [video, video.videoWidth, video.videoHeight] : [sim, W, Hh];
  const opts = () => ({ zoom: eff(zoom), fid, mirror: !!stream && mirror, aspect: view.clientWidth / Math.max(1, view.clientHeight) });

  function press() {
    if (counting) { clearInterval(countT); counting = 0; count.textContent = ''; count.classList.remove('on'); sfx('tap'); return; }
    if (mode === 'video' && rec) { stopRec(); return; }
    if (timer) {
      counting = timer; count.textContent = counting; count.classList.add('on'); sfx('tap');
      countT = setInterval(() => {
        counting--; if (counting > 0) { count.textContent = counting; sfx('tap'); count.classList.remove('beat'); void count.offsetWidth; count.classList.add('beat'); return; }
        clearInterval(countT); count.textContent = ''; count.classList.remove('on'); mode === 'video' ? startRec() : shoot();
      }, 1000);
      return;
    }
    mode === 'video' ? startRec() : shoot();
  }
  async function shoot() {
    const [src, sw, sh] = srcNow(); if (!sw || !sh) return;
    const c = renderTo(document.createElement('canvas'), src, sw, sh, opts(), 1920);
    flash.classList.toggle('c2-strong', modern && flashSt === 'on');
    flash.classList.remove('go'); void flash.offsetWidth; flash.classList.add('go');
    shutter.classList.remove('snap'); void shutter.offsetWidth; shutter.classList.add('snap');
    sfx('screenshot', 'light');
    const blob = await toBlob(c, 'image/jpeg', .9);
    const name = uniq(`Photo ${stamp(new Date())}.jpg`);
    flyThumb(c.toDataURL('image/jpeg', .5));
    try { await addBlob(name, blob, { type: 'image', from: 'camera' }); await setThumb(); }
    catch (e) { ctx.toast(e && e.message === 'full' ? 'Storage is full. Delete some photos first.' : 'Couldn’t save the photo in this browser'); }
  }
  function flyThumb(src) {
    if (reduced()) return;
    const vr = view.getBoundingClientRect(), tr = thumb.getBoundingClientRect(), rr = r.getBoundingClientRect();
    if (!vr.width || !tr.width) return;
    const k = r.offsetWidth / (rr.width || 1); // undo any scale on the phone stage
    const im = h('img', { class: 'c2-fly', src, alt: '', style: { left: (vr.left - rr.left) * k + 'px', top: (vr.top - rr.top) * k + 'px', width: vr.width * k + 'px', height: vr.height * k + 'px' } });
    r.append(im);
    const dx = (tr.left + tr.width / 2 - (vr.left + vr.width / 2)) * k, dy = (tr.top + tr.height / 2 - (vr.top + vr.height / 2)) * k, s = tr.width / vr.width;
    const a = im.animate([{ transform: 'none', opacity: 1, borderRadius: '0px' }, { transform: `translate(${dx * .55}px, ${dy * .4}px) scale(${.5 + s / 2})`, opacity: 1, offset: .45 }, { transform: `translate(${dx}px, ${dy}px) scale(${s})`, opacity: .2 }],
      { duration: 520, easing: 'cubic-bezier(.3,.7,.2,1)' });
    a.onfinish = () => { im.remove(); thumb.animate([{ transform: 'scale(1.18)' }, { transform: 'none' }], { duration: 260, easing: 'cubic-bezier(.2,1.6,.4,1)' }); };
  }
  /* video: draw the (filtered, zoomed) picture into a canvas and record that */
  function startRec() {
    if (!window.MediaRecorder) { ctx.toast('This browser can’t record video'); return; }
    const [src0, sw0, sh0] = srcNow(); if (!sw0) return;
    const rc = document.createElement('canvas'); renderTo(rc, src0, sw0, sh0, opts(), 960);
    if (!rc.captureStream) { ctx.toast('This browser can’t record video'); return; }
    const o = opts(), cs = rc.captureStream(30);
    const type = ['video/webm;codecs=vp9', 'video/webm;codecs=vp8', 'video/webm', 'video/mp4'].find(t => MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(t)) || '';
    let mr; try { mr = new MediaRecorder(cs, type ? { mimeType: type, videoBitsPerSecond: 2.5e6 } : undefined); } catch { ctx.toast('This browser can’t record video'); return; }
    const chunks = [], posterC = document.createElement('canvas'); posterC.width = rc.width; posterC.height = rc.height; posterC.getContext('2d').drawImage(rc, 0, 0);
    mr.ondataavailable = e => { if (e.data && e.data.size) chunks.push(e.data); };
    mr.onstop = async () => {
      cs.getTracks().forEach(t => t.stop());
      const blob = new Blob(chunks, { type: (mr.mimeType || type || 'video/webm').split(';')[0] });
      if (!blob.size) { ctx.toast('The video was empty'); return; }
      const name = uniq(`Video ${stamp(new Date(recT0))}${extFor(blob.type) || '.webm'}`);
      flyThumb(posterC.toDataURL('image/jpeg', .5));
      try {
        const pb = await toBlob(posterC, 'image/jpeg', .8), pk = newKey(); await IDB.put(pk, pb);
        await addBlob(name, blob, { type: 'video', from: 'camera', poster: pk, dur: Math.round((Date.now() - recT0) / 1000) }); await setThumb(); ctx.toast('Saved ' + name);
      } catch (e) { ctx.toast(e && e.message === 'full' ? 'Storage is full. Delete some videos first.' : 'Couldn’t save the video in this browser'); }
    };
    const draw = () => { if (!rec) return; const [s, w, hh] = srcNow(); if (w) renderTo(rc, s, w, hh, { ...opts(), aspect: o.aspect }, 960); recRaf = requestAnimationFrame(draw); };
    rec = mr; recT0 = Date.now(); mr.start(500); recRaf = requestAnimationFrame(draw);
    r.classList.add('c2-recording'); recBadge.hidden = false; badge.hidden = true; shutter.setAttribute('aria-label', 'Stop recording');
    const tick = () => { recBadge.querySelector('b').textContent = mmss((Date.now() - recT0) / 1000); };
    tick(); recTick = setInterval(tick, 500); sfx('click', 'medium');
  }
  function stopRec() {
    if (!rec) return;
    const mr = rec; rec = null; cancelAnimationFrame(recRaf); clearInterval(recTick);
    try { mr.state !== 'inactive' && mr.stop(); } catch { /* already stopped */ }
    r.classList.remove('c2-recording'); recBadge.hidden = true; badge.hidden = !!stream; shutter.setAttribute('aria-label', 'Start recording'); sfx('click');
  }
  /* switch the camera off when the app closes, is minimised or the tab is hidden */
  const vis = () => { if (document.hidden && stream) stopCam(true); };
  document.addEventListener('visibilitychange', vis);
  const watch = setInterval(() => {
    if (!r.isConnected) { clearInterval(watch); clearInterval(countT); cancelAnimationFrame(raf); document.removeEventListener('visibilitychange', vis); if (rec) stopRec(); if (stream) stream.getTracks().forEach(t => t.stop()); stream = null; return; }
    const win = r.closest('.window');
    if (stream && (r.offsetParent === null || (win && win.classList.contains('minimizing')))) stopCam(true);
  }, 400);
  /* on phones whose status bar floats over apps, keep the top buttons below it */
  const safeTop = () => {
    const st = ctx.phone && document.querySelector('#phonestage .p-status'); if (!st || !r.isConnected) return;
    const a = st.getBoundingClientRect(), v = view.getBoundingClientRect(), k = view.offsetHeight / (v.height || 1);
    view.style.setProperty('--c2-top', Math.max(8, Math.round((a.bottom - v.top) * k) + 4) + 'px');
  };
  setTimeout(safeTop, 650); addEventListener('resize', safeTop);
  gone2(r, () => removeEventListener('resize', safeTop));
  r.tabIndex = -1;
  r.addEventListener('keydown', e => { if ((e.key === ' ' || e.key === 'Enter') && e.target === r) { e.preventDefault(); press(); } });
  if (ctx.setTitle) ctx.setTitle('Camera');
};

/* ================================== PHOTOS ================================== */
const ALBUMS = [['recents', 'Recents'], ['favs', 'Favourites'], ['videos', 'Videos'], ['imported', 'Imported']];
A.photos = (el, ctx, api) => {
  const { h } = api;
  const kit = A._camKit || {};
  let album = api.store.get('photos.album', 'recents'), items = [], idx = -1, vw = null;
  const scroll = h('div', { class: 'ap-scroll pt-scroll' });
  const r = h('div', { class: 'ap ap-photos pt2' + (ctx.phone ? ' ap-phone' : ''), style: '--ap-app:#ff9500' }, scroll);
  el.append(r); r.tabIndex = -1;
  const samples = () => (kit.samples ? kit.samples() : []).map(s => ({ name: s.name, src: s.src, sample: true, type: 'image' }));
  const mine = () => { const fs = api.FS.all(); return Object.keys(fs).filter(n => fs[n].type === 'image' || fs[n].type === 'video').map(n => ({ name: n, ...fs[n] })).sort((a, b) => (b.t || 0) - (a.t || 0) || b.name.localeCompare(a.name)); };
  const inAlbum = list => album === 'favs' ? list.filter(i => i.fav) : album === 'videos' ? list.filter(i => i.type === 'video') : album === 'imported' ? list.filter(i => i.from === 'import') : list;
  const thumbSrc = it => it.sample ? Promise.resolve(it.src) : it.type === 'video' ? posterUrl(it.name) : url(it.name);
  const tile = (it, i) => {
    const img = h('img', { alt: '', decoding: 'async', loading: 'lazy' });
    thumbSrc(it).then(u => { if (u) img.src = u; });
    return h('button', { class: 'pt-tile' + (it.type === 'video' ? ' pt-vid' : ''), type: 'button', title: it.name, 'aria-label': (it.type === 'video' ? 'Video ' : '') + it.name, onclick: () => view(i) }, img,
      it.type === 'video' ? h('span', { class: 'pt-dur', html: I.play }, it.dur ? mmss(it.dur).replace(/^0/, '') : '') : null, it.fav ? h('span', { class: 'pt-fav', html: I.heartf }) : null);
  };
  function draw() {
    const list = inAlbum(mine()), smp = album === 'recents' ? samples() : [];
    items = [...list, ...smp];
    const tabs = h('div', { class: 'ap-seg pt-albums', role: 'tablist', 'aria-label': 'Albums' }, ALBUMS.map(([id, label]) =>
      h('button', { type: 'button', role: 'tab', class: id === album ? 'on' : '', 'aria-selected': String(id === album), onclick: () => { album = id; api.store.set('photos.album', id); draw(); scroll.scrollTop = 0; } }, label)));
    const imp = h('button', { class: 'btn ap-primary pt-import', type: 'button', title: 'Add photos and videos from this device', onclick: () => pick2(), html: I.plus }, h('span', {}, 'Import'));
    const EMPTY = { recents: 'Photos and videos you take in Camera, or import from this device, show up here.', favs: 'Tap the heart on a photo to add it to Favourites.', videos: 'Switch Camera to Video to record one.', imported: 'Import pictures and videos from this device. They stay in this browser.' };
    scroll.replaceChildren(
      h('div', { class: 'ap-head pt-head' }, h('h2', {}, ALBUMS.find(a => a[0] === album)[1]), h('small', { class: 'ap-meta' }, list.length + (list.length === 1 ? ' item' : ' items')), imp),
      h('div', { class: 'pt-tabs' }, tabs),
      list.length ? h('div', { class: 'pt-grid' }, list.map((it, i) => tile(it, i)))
        : h('div', { class: 'ap-empty' }, h('p', {}, EMPTY[album]), album === 'imported' ? null : h('button', { class: 'btn', type: 'button', onclick: () => ctx.open('camera') }, 'Open Camera')),
      smp.length ? h('h3', { class: 'pt-sec' }, 'Samples') : null,
      smp.length ? h('div', { class: 'pt-grid' }, smp.map((it, i) => tile(it, list.length + i))) : null);
  }
  const pick2 = () => pick('image/*,video/*', names => { if (names.length && album !== 'recents' && album !== 'imported') { album = 'imported'; } draw(); });
  const onFiles = () => { if (!r.isConnected) { document.removeEventListener('erroros:files', onFiles); return; } if (!vw) draw(); };
  document.addEventListener('erroros:files', onFiles);

  /* ---------- the viewer: swipe, pinch / double-tap zoom, share, favourite, edit, save, delete ---------- */
  function view(i, dir = 0) {
    if (vw && i < 0) { vw.remove(); vw = null; draw(); r.focus({ preventScroll: true }); return; }
    if (i < 0 || !items.length) return;
    idx = (i + items.length) % items.length; const it = items[idx];
    const isVid = it.type === 'video';
    const media = isVid ? h('video', { controls: '', playsinline: '', preload: 'metadata', class: 'phv-media' }) : h('img', { alt: it.name, draggable: 'false', class: 'phv-media' });
    (it.sample ? Promise.resolve(it.src) : url(it.name)).then(u => { if (u) media.src = u; });
    if (isVid) posterUrl(it.name).then(u => { if (u) media.poster = u; });
    const stage = h('div', { class: 'pt-stage phv-stage' }, media);
    const rec = it.sample ? null : api.FS.all()[it.name];
    const d = rec && rec.t ? new Date(rec.t) : null;
    const favBtn = it.sample ? null : ib(rec && rec.fav ? 'heartf' : 'heart', rec && rec.fav ? 'Remove from Favourites' : 'Favourite', () => {
      const now = !(api.FS.all()[it.name] || {}).fav; setMeta(it.name, { fav: now }); favBtn.innerHTML = I[now ? 'heartf' : 'heart']; favBtn.classList.toggle('on', now);
      favBtn.setAttribute('aria-label', now ? 'Remove from Favourites' : 'Favourite'); sfx('tap', 'light'); if (now && !reduced()) favBtn.animate([{ transform: 'scale(1.35)' }, { transform: 'none' }], { duration: 300, easing: 'cubic-bezier(.2,1.6,.4,1)' });
    }, 'phv-fav' + (rec && rec.fav ? ' on' : ''));
    const dl = () => it.sample ? saveSample(it) : download(it.name);
    const sh = () => it.sample ? shareSample(it) : share(it.name);
    const nvw = h('div', { class: 'pt-view phv', role: 'dialog', 'aria-label': it.name },
      h('div', { class: 'pt-vbar phv-top' }, ib('close', 'Close', () => view(-1)),
        h('span', { class: 'pt-vtitle' }, h('b', {}, d ? d.toLocaleDateString(undefined, { day: 'numeric', month: 'long', year: 'numeric' }) : it.name), h('small', {}, d ? d.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' }) + (rec.size ? ' · ' + size(rec.size) : '') : it.sample ? 'Sample photo' : '')),
        h('small', {}, `${idx + 1} of ${items.length}`)),
      stage,
      h('div', { class: 'pt-vbar bottom phv-bar' },
        ib('share', 'Share', sh), favBtn, isVid ? null : ib('edit', 'Edit', () => edit(it)), ib('down', 'Download', dl),
        it.sample ? null : ib('trash', 'Delete', del)),
      items.length > 1 ? ib('back', 'Previous', () => go(-1), 'phv-nav phv-prev') : null, items.length > 1 ? ib('next', 'Next', () => go(1), 'phv-nav phv-next') : null);
    if (vw) vw.replaceWith(nvw); else r.append(nvw);
    vw = nvw; r.focus({ preventScroll: true });
    if (dir && !reduced()) media.animate([{ transform: `translateX(${dir * 40}%)`, opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 260, easing: 'cubic-bezier(.2,.8,.2,1)' });
    if (!isVid) gestures(stage, media);
    else stage.addEventListener('pointerdown', swipeOnly(stage, media));
  }
  const go = dir => { if (items.length > 1) view(idx + dir, dir); };
  function swipeOnly(stage, media) {
    return e => {
      if (e.target === media && e.offsetY > media.clientHeight - 50) return; // leave the native video controls alone
      const x0 = e.clientX; const upH = ev => { stage.removeEventListener('pointerup', upH); if (Math.abs(ev.clientX - x0) > 60) go(ev.clientX < x0 ? 1 : -1); };
      stage.addEventListener('pointerup', upH);
    };
  }
  function gestures(stage, img) {
    let s = 1, tx = 0, ty = 0, sx = 0;
    const P = new Map(); let pd = 0, ps = 1, base = null, moved = false, lastTap = 0, lastX = 0, lastY = 0;
    const apply = anim => {
      const tf = `translate(${tx + sx}px, ${ty}px) scale(${s})`;
      if (anim && !reduced()) { const a = img.animate([{ transform: img.style.transform || 'none' }, { transform: tf }], { duration: 220, easing: 'cubic-bezier(.2,.8,.2,1)' }); a.onfinish = () => { img.style.transform = tf; }; img.style.transform = tf; }
      else img.style.transform = tf;
      stage.classList.toggle('zoomed', s > 1.01);
    };
    const clamp = () => { const mx = Math.max(0, (img.clientWidth * s - stage.clientWidth) / 2), my = Math.max(0, (img.clientHeight * s - stage.clientHeight) / 2); tx = Math.max(-mx, Math.min(mx, tx)); ty = Math.max(-my, Math.min(my, ty)); };
    const zoomAt = (ns, cx, cy) => { const rc = stage.getBoundingClientRect(), k = stage.offsetWidth / (rc.width || 1); const ox = (cx - rc.left) * k - stage.clientWidth / 2, oy = (cy - rc.top) * k - stage.clientHeight / 2;
      tx = ox - (ox - tx) * ns / s; ty = oy - (oy - ty) * ns / s; s = ns; if (s <= 1) { s = 1; tx = ty = 0; } clamp(); };
    stage.style.touchAction = 'none';
    stage.addEventListener('pointerdown', e => {
      if (e.button > 0) return;
      stage.setPointerCapture(e.pointerId); P.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (P.size === 2) { const [a, b] = [...P.values()]; pd = Math.hypot(a.x - b.x, a.y - b.y); ps = s; base = null; }
      else { base = { x: e.clientX, y: e.clientY, tx, ty }; moved = false; }
    });
    stage.addEventListener('pointermove', e => {
      if (!P.has(e.pointerId)) return; P.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (P.size >= 2 && pd) { const [a, b] = [...P.values()]; zoomAt(Math.max(1, Math.min(5, ps * Math.hypot(a.x - b.x, a.y - b.y) / pd)), (a.x + b.x) / 2, (a.y + b.y) / 2); apply(); moved = true; return; }
      if (!base) return;
      const dx = e.clientX - base.x, dy = e.clientY - base.y; if (Math.abs(dx) + Math.abs(dy) > 6) moved = true;
      if (s > 1) { tx = base.tx + dx; ty = base.ty + dy; clamp(); apply(); } else { sx = dx; img.style.opacity = String(1 - Math.min(.5, Math.abs(dx) / 600)); apply(); }
    });
    const end = e => {
      if (!P.has(e.pointerId)) return; P.delete(e.pointerId);
      if (P.size === 1) { const [p] = [...P.values()]; base = { x: p.x, y: p.y, tx, ty }; pd = 0; return; }
      if (P.size) return;
      pd = 0;
      if (s <= 1 && Math.abs(sx) > 60 && items.length > 1) { const dir = sx < 0 ? 1 : -1; sx = 0; go(dir); return; }
      if (sx) { sx = 0; img.style.opacity = ''; apply(true); }
      if (!moved && e.type === 'pointerup') { // double-tap / double-click toggles zoom
        const now = Date.now();
        if (now - lastTap < 320 && Math.hypot(e.clientX - lastX, e.clientY - lastY) < 30) { zoomAt(s > 1 ? 1 : 2.5, e.clientX, e.clientY); apply(true); lastTap = 0; }
        else { lastTap = now; lastX = e.clientX; lastY = e.clientY; }
      }
      base = null;
    };
    stage.addEventListener('pointerup', end); stage.addEventListener('pointercancel', end);
    stage.addEventListener('wheel', e => { e.preventDefault(); zoomAt(Math.max(1, Math.min(5, s * (e.deltaY < 0 ? 1.12 : 1 / 1.12))), e.clientX, e.clientY); apply(); }, { passive: false });
  }
  async function del() {
    const it = items[idx]; if (!it || it.sample) return;
    if (!(await ask(r, `Delete this ${it.type === 'video' ? 'video' : 'photo'}? It will be removed from this browser.`, it.type === 'video' ? 'Delete Video' : 'Delete Photo'))) return;
    remove(it.name); sfx('trash'); ctx.toast('Deleted');
    const keep = idx; draw();
    if (!items.length) { view(-1); return; }
    vw.remove(); vw = null; view(Math.min(keep, items.length - 1));
  }
  const saveSample = async it => { const b = dataBlob(it.src), u = URL.createObjectURL(b); const a = h('a', { href: u, download: it.name + '.jpg' }); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 2e4); ctx.toast('Saved to your device: ' + it.name + '.jpg'); };
  const shareSample = async it => {
    const f = new File([dataBlob(it.src)], it.name + '.jpg', { type: 'image/jpeg' });
    if (navigator.share && navigator.canShare && navigator.canShare({ files: [f] })) { try { await navigator.share({ files: [f], title: it.name }); } catch { /* cancelled */ } return; }
    if (window.ClipboardItem && navigator.clipboard && navigator.clipboard.write) { try { await navigator.clipboard.write([new ClipboardItem({ 'image/png': await toPng(f) })]); ctx.toast('Picture copied'); return; } catch { /* below */ } }
    ctx.toast((await copyText(it.name)) ? 'Name copied' : 'Sharing isn’t available here');
  };

  /* ---------- simple edits: crop presets, rotate, filters, brightness ---------- */
  function edit(it) {
    const src = new Image(); let o = { fid: 'none', bri: 1, rot: 0, aspect: 0 };
    const cv = h('canvas', { class: 'pe-canvas', 'aria-label': 'Edited picture' });
    const redraw = () => { if (src.naturalWidth) renderTo(cv, src, src.naturalWidth, src.naturalHeight, o, 1000); };
    src.onload = redraw;
    (it.sample ? Promise.resolve(it.src) : url(it.name)).then(u => { src.src = u; });
    const CROPS = [['Original', 0], ['Square', 1], ['4:3', 4 / 3], ['3:4', 3 / 4], ['16:9', 16 / 9]];
    const crop = h('div', { class: 'ap-seg pe-crop', role: 'tablist', 'aria-label': 'Crop' }, CROPS.map(([label, a]) => h('button', { type: 'button', role: 'tab', class: a === 0 ? 'on' : '', onclick: e => {
      o.aspect = a; crop.querySelectorAll('button').forEach(b => b.classList.toggle('on', b === e.currentTarget)); redraw();
    } }, label)));
    const bri = h('input', { type: 'range', min: 50, max: 150, value: 100, 'aria-label': 'Brightness', oninput: e => { o.bri = e.target.value / 100; briV.textContent = (e.target.value - 100 > 0 ? '+' : '') + (e.target.value - 100); redraw(); } });
    const briV = h('b', {}, '0');
    const close = () => { pe.classList.add('out'); setTimeout(() => pe.remove(), reduced() ? 0 : 180); };
    const save = async copy => {
      if (!src.naturalWidth) return;
      const c = renderTo(document.createElement('canvas'), src, src.naturalWidth, src.naturalHeight, o, 2400);
      const blob = await toBlob(c, 'image/jpeg', .92);
      try {
        let name = it.name;
        if (copy || it.sample) { name = uniq(it.name.replace(/(\.\w+)?$/, '') + ' (edited).jpg'); await addBlob(name, blob, { type: 'image', from: it.sample ? 'import' : (api.FS.all()[it.name] || {}).from || 'import' }); }
        else await replaceBlob(name, blob);
        ctx.toast(copy || it.sample ? 'Saved a copy' : 'Saved'); close(); draw();
        const i2 = items.findIndex(x => x.name === name); vw && vw.remove(); vw = null; view(i2 < 0 ? 0 : i2);
      } catch (e) { ctx.toast(e && e.message === 'full' ? 'Storage is full' : 'Couldn’t save the picture'); }
    };
    const pe = h('div', { class: 'pe', role: 'dialog', 'aria-label': 'Edit photo' },
      h('div', { class: 'pt-vbar pe-top' }, h('button', { class: 'pe-txt', type: 'button', onclick: close }, 'Cancel'), h('b', { class: 'pe-title' }, 'Edit'),
        it.sample ? null : h('button', { class: 'pe-txt', type: 'button', onclick: () => save(true) }, 'Save copy'),
        h('button', { class: 'pe-txt pe-done', type: 'button', onclick: () => save(false) }, it.sample ? 'Save copy' : 'Done')),
      h('div', { class: 'pe-stage' }, cv),
      h('div', { class: 'pe-tools' },
        h('div', { class: 'pe-row' }, crop, ib('rot', 'Rotate', () => { o.rot = (o.rot + 90) % 360; redraw(); sfx('tap'); }, 'pe-rot')),
        chips('none', id => { o.fid = id; redraw(); }, 'pe-filters'),
        h('label', { class: 'pe-bri' }, h('span', {}, 'Brightness'), bri, briV)));
    r.append(pe);
  }
  r.addEventListener('keydown', e => {
    if (!vw || r.querySelector('.pe, .dv-sheet')) return;
    const k = { ArrowLeft: () => go(-1), ArrowRight: () => go(1), Escape: () => view(-1), Delete: del }[e.key];
    if (k) { e.preventDefault(); e.stopPropagation(); k(); }
  });
  draw();
  if (ctx.arg) { album = 'recents'; draw(); const i = items.findIndex(x => x.name === ctx.arg); if (i >= 0) view(i); }
};

/* ================================== PLAYER (audio, video and other files) ================================== */
A.media = (el, ctx, api) => {
  const { h } = api;
  const name = ctx.arg, rec = name && api.FS.all()[name];
  const r = h('div', { class: 'ap ap-media' + (ctx.phone ? ' ap-phone' : '') });
  el.append(r);
  if (ctx.setTitle && name) ctx.setTitle(name);
  if (!rec) { r.append(h('div', { class: 'ap-empty' }, h('p', {}, 'Open a song, a video or any file from Files and it plays here.'), h('button', { class: 'btn', type: 'button', onclick: () => ctx.open('files') }, 'Open Files'))); return; }
  const acts = h('div', { class: 'md-acts' }, h('button', { class: 'btn', type: 'button', html: I.down, onclick: () => download(name) }, h('span', {}, 'Download')), h('button', { class: 'btn', type: 'button', html: I.share, onclick: () => share(name) }, h('span', {}, 'Share')));
  const meta = h('p', { class: 'md-meta' }, [rec.mime || 'File', rec.size ? size(rec.size) : ''].filter(Boolean).join(' · '));
  if (rec.type === 'audio' || rec.type === 'video') {
    const m = h(rec.type, { controls: '', playsinline: '', preload: 'metadata', class: 'md-el' });
    url(name).then(u => { if (u) m.src = u; });
    m.addEventListener('error', () => { if (m.getAttribute('src')) ctx.toast('This browser can’t play this file. Use Download to open it on your device.'); });
    r.append(rec.type === 'audio' ? h('div', { class: 'md-art', html: I.music }) : null, m, h('b', { class: 'md-name' }, name), meta, acts);
    setTimeout(() => m.play && m.play().catch(() => {}), 120);
  } else r.append(h('div', { class: 'md-art md-file', html: I.file }), h('b', { class: 'md-name' }, name), meta, h('p', { class: 'md-note' }, 'ErrorOS can’t show this kind of file. Save it to your device to open it there.'), acts);
};

/* ================================== Settings › Storage & Privacy ================================== */
function storageBlock() {
  const api = E(), h = api.h;
  const used = h('b', {}, '…'), bar = h('i'), list = h('div', { class: 'dv-st-list' }), dev = h('div', { class: 'dv-dev' });
  const box = h('div', { class: 'dv-storage' },
    h('div', { class: 'dv-st-top' }, h('span', {}, 'Used in this browser'), used),
    h('div', { class: 'dv-bar', role: 'progressbar', 'aria-label': 'Storage used' }, bar), list,
    h('h4', {}, 'Privacy'), h('p', { class: 'dv-privacy' }, 'Your photos and files stay in this browser. Nothing is uploaded.'),
    h('h4', {}, 'This device'), dev);
  const fill = async () => {
    const fs = all(), groups = { media: [0, 0, 'Photos & videos'], imported: [0, 0, 'Imported files'], docs: [0, 0, 'Documents'] };
    Object.keys(fs).forEach(n => {
      const f = fs[n], sz = f.size || (typeof f.data === 'string' && !f.data.startsWith('idb:') ? f.data.length : 0);
      const gk = f.type === 'image' || f.type === 'video' ? 'media' : f.from === 'import' ? 'imported' : 'docs'; groups[gk][0]++; groups[gk][1] += sz;
    });
    let ls = 0; try { for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k && k.startsWith('deskera.')) ls += (k.length + (localStorage.getItem(k) || '').length) * 2; } } catch { /* blocked */ }
    let est = null; try { est = navigator.storage && navigator.storage.estimate ? await navigator.storage.estimate() : null; } catch { /* not allowed */ }
    const u = Math.max(est && est.usage || 0, groups.media[1] + groups.imported[1] + ls), q = est && est.quota || 0;
    used.textContent = q ? `${size(u)} of ${size(q)}` : size(u);
    bar.style.transform = `scaleX(${q ? Math.max(.01, Math.min(1, u / q)) : .02})`;
    const clear = (k, label) => h('button', { class: 'dv-clr', type: 'button', disabled: !groups[k][0] || null, onclick: async e => {
      if (!(await ask(e.currentTarget, `Delete all ${label.toLowerCase()} from this browser?`, 'Delete'))) return;
      const f2 = all(); Object.keys(f2).forEach(n => { const f = f2[n]; const gk = f.type === 'image' || f.type === 'video' ? 'media' : f.from === 'import' ? 'imported' : 'docs'; if (gk === k) remove(n); });
      toast(label + ' cleared'); fill();
    } }, 'Clear');
    list.replaceChildren(...Object.entries(groups).map(([k, [n, b, label]]) => h('div', { class: 'dv-st-row' }, h('span', { class: 'dv-dot dv-' + k }), h('span', {}, label, h('small', {}, `${n} ${n === 1 ? 'item' : 'items'} · ${size(b)}`)), clear(k, label))));
    const o = screen.orientation ? screen.orientation.type.split('-')[0] : (innerHeight >= innerWidth ? 'portrait' : 'landscape');
    let tzn = ''; try { tzn = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch { /* none */ }
    const rows = [['Screen', `${screen.width} × ${screen.height} · ${o}`], ['Time zone', tzn || 'Unknown'], ['Network', navigator.onLine ? 'Online' : 'Offline'],
      ['Battery', BATT.level == null ? 'Not reported by this browser' : `${Math.round(BATT.level * 100)}%${BATT.charging ? ', charging' : ''}`], ['Language', navigator.language || '—']];
    dev.replaceChildren(...rows.map(([a, b]) => h('div', { class: 'dv-dev-row' }, h('span', {}, a), h('b', {}, b))));
  };
  fill();
  const re = () => { if (!box.isConnected) { document.removeEventListener('erroros:files', re); document.removeEventListener('erroros:device', re); return; } fill(); };
  document.addEventListener('erroros:files', re); document.addEventListener('erroros:device', re);
  return box;
}
async function clearAll() { try { await IDB.clear(); } catch { /* none */ } }

/* ================================== real device state ================================== */
const BATT = { level: null, charging: false };
const devEvt = () => document.dispatchEvent(new CustomEvent('erroros:device'));
function paintBattery() {
  if (BATT.level == null) return;
  const pct = Math.round(BATT.level * 100), de = document.documentElement;
  de.classList.toggle('dv-charging', !!BATT.charging); de.classList.toggle('dv-low', pct <= 20 && !BATT.charging);
  de.style.setProperty('--dv-batt', pct + '%');
  document.querySelectorAll('.qs-batt > span:not([class])').forEach(s => { s.textContent = pct + '%' + (BATT.charging ? ' ⚡' : ''); });
  document.querySelectorAll('.ti-batt, .mb-batt, .qs-batt').forEach(s => { s.title = `Battery ${pct}%${BATT.charging ? ', charging' : ''}`; });
  document.querySelectorAll('.batt-pct').forEach(s => { if (s.textContent !== pct + '%') s.textContent = pct + '%'; });
  document.querySelectorAll('.batt').forEach(b => b.style.setProperty('--lvl', pct + '%'));
}
if (navigator.getBattery) navigator.getBattery().then(b => {
  const upd = () => { BATT.level = b.level; BATT.charging = b.charging; paintBattery(); devEvt(); };
  upd(); b.addEventListener('levelchange', upd); b.addEventListener('chargingchange', () => { upd(); if (b.charging) sfx('charge'); });
}).catch(() => {});
/* online / offline: the wifi icon goes off and a toast says so */
let netOff = false;
function paintNet(announce) {
  const off = !navigator.onLine, b = document.body, st = document.getElementById('phonestage');
  document.documentElement.classList.toggle('dv-offline', off);
  if (off && !netOff) { netOff = true; b.classList.add('wifi-off'); if (st) st.classList.add('wifi-off'); }
  else if (!off && netOff) {
    netOff = false;
    const tile = document.querySelector('#qs-panel .qs-tile[data-k="wifi"]');
    if (!tile || tile.classList.contains('on')) b.classList.remove('wifi-off');
    if (st) st.classList.remove('wifi-off');
  }
  if (announce) { toast(off ? 'You’re offline. Your files and photos still work.' : 'Back online'); }
  devEvt();
}
addEventListener('offline', () => paintNet(true));
addEventListener('online', () => paintNet(true));
/* orientation */
const paintOrient = () => {
  const t = screen.orientation ? screen.orientation.type : (matchMedia('(orientation: portrait)').matches ? 'portrait-primary' : 'landscape-primary');
  document.documentElement.dataset.orient = t.split('-')[0]; devEvt();
};
if (screen.orientation && screen.orientation.addEventListener) screen.orientation.addEventListener('change', paintOrient); else addEventListener('orientationchange', paintOrient);
/* era switches rebuild the status bars: paint the real state again */
let paintT = 0;
new MutationObserver(() => { clearTimeout(paintT); paintT = setTimeout(() => { paintBattery(); if (netOff) paintNet(false); }, 60); }).observe(document.body, { attributes: true, attributeFilter: ['class'] });

/* ================================== drag and drop real files ================================== */
let dragN = 0, dropHint = null;
const hasFiles = e => e.dataTransfer && [...(e.dataTransfer.types || [])].includes('Files');
const hint = on => {
  if (on && !dropHint) { dropHint = H('div', { class: 'dv-drop', 'aria-hidden': 'true' }, H('div', {}, H('span', { html: I.up }), H('b', {}, 'Drop to add to ErrorOS'), H('small', {}, 'Files stay in this browser'))); document.body.append(dropHint); }
  if (!on && dropHint) { dropHint.remove(); dropHint = null; }
};
addEventListener('dragenter', e => { if (!hasFiles(e)) return; dragN++; hint(true); });
addEventListener('dragleave', e => { if (!hasFiles(e)) return; dragN = Math.max(0, dragN - 1); if (!dragN) hint(false); });
addEventListener('dragover', e => { if (!hasFiles(e)) return; if (e.target.closest && e.target.closest('input[type=file]')) return; e.preventDefault(); e.dataTransfer.dropEffect = 'copy'; });
addEventListener('drop', async e => {
  if (!hasFiles(e) || (e.target.closest && e.target.closest('input[type=file]'))) return;
  e.preventDefault(); dragN = 0; hint(false);
  const api = E(); if (!api) return;
  const names = await importFiles(e.dataTransfer.files); if (!names.length) return;
  const onPhone = !document.getElementById('phonestage').hidden;
  const inWin = e.target.closest && e.target.closest('.window[data-app], .p-appview[data-app]');
  const app = inWin && inWin.dataset.app;
  if (app === 'files' || app === 'photos' || app === 'computer') return; // that window refreshes itself
  if (!onPhone && document.querySelector('#windows .window[data-app="files"]')) return; // an open Files window shows them
  const recs = names.map(n => all()[n]);
  if (recs.every(x => x && (x.type === 'image' || x.type === 'video'))) (onPhone ? api.Phone : api.Desk).open('photos', names.length === 1 ? names[0] : undefined);
  else (onPhone ? api.Phone : api.Desk).open('files');
});

/* ================================== wire up ================================== */
function boot() {
  const api = E(); if (!api) return;
  if (!api.APPS.media) {
    api.APPS.media = { name: 'Player', c: '#5e5ce6', size: [600, 440], render: (el, ctx) => A.media(el, ctx, api) };
    api.ICON.media = api.ICON.media || api.ICON.music;
    if (api.GLYPH) api.GLYPH.media = api.GLYPH.media || api.GLYPH.music;
  }
  if (api.APPS.camera && api.APPS.camera.size[1] < 560) api.APPS.camera.size = [640, 600]; // room for the filter strip and the shutter row
  paintNet(false); paintOrient();
  if (!navigator.onLine) setTimeout(() => toast('You’re offline. Your files and photos still work.'), 2500);
}
window.ErrorOSDevice = { IDB, importFiles, pick, openFile, url, posterUrl, blob: blobOf, download, share, remove, filesHook, fileMenu, iconFor, storageBlock, clearAll, ask, FILTERS, renderTo, battery: BATT };
if (window.ErrorOS) boot(); else addEventListener('DOMContentLoaded', boot);
})();
