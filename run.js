/* ErrorOS PC: boots real operating systems in the browser with v86.
   All URLs are relative so the page works from a sub-path (GitHub Pages). */
(function () {
  'use strict';

  var $ = function (id) { return document.getElementById(id); };
  var params = new URLSearchParams(location.search);
  var EMBED = params.get('embed') === '1';
  var CACHE_NAME = 'erroros-os-images-v1';
  var FLOPPY_MAX = 2949120; // 2.88 MB
  var ACCEPT = ['iso', 'img', 'ima', 'vfd', 'flp', 'bin', 'gz'];
  var DRIVE_LABEL = { cdrom: 'CD-ROM', fda: 'Floppy', hda: 'Hard disk' };

  if (EMBED) document.body.classList.add('embed');

  var catalog = {};
  var emulator = null;
  var current = null;      // { name, drive, blankDrive, ... }
  var abortCtl = null;
  var ownFile = null;      // { file, name, drive, gz }
  var bootSeq = 0;         // invalidates stale async work
  var statusTimer = 0;

  /* ---------- small helpers ---------- */
  function fmtSize(n) {
    if (n >= 1073741824) return (n / 1073741824).toFixed(n % 1073741824 ? 1 : 0) + ' GB';
    if (n >= 1048576) return (n / 1048576).toFixed(1).replace(/\.0$/, '') + ' MB';
    if (n >= 1024) return Math.round(n / 1024) + ' KB';
    return n + ' B';
  }
  function el(tag, attrs, kids) {
    var e = document.createElement(tag);
    if (attrs) for (var k in attrs) {
      if (k === 'text') e.textContent = attrs[k];
      else if (k === 'cls') e.className = attrs[k];
      else e.setAttribute(k, attrs[k]);
    }
    (kids || []).forEach(function (c) { if (c) e.appendChild(typeof c === 'string' ? document.createTextNode(c) : c); });
    return e;
  }
  var toastTimer = 0;
  function toast(msg, bad, ms) {
    var t = $('toast');
    t.textContent = msg;
    t.className = 'toast' + (bad ? ' bad' : '');
    t.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.hidden = true; }, ms || 4200);
  }
  function download(blob, name) {
    var a = el('a', { href: URL.createObjectURL(blob), download: name });
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 30000);
  }
  function safeName(s) { return String(s).replace(/\.(iso|img|ima|vfd|flp|bin|gz)$/i, '').replace(/\.(iso|img|ima|vfd|flp|bin)$/i, '').replace(/[^a-z0-9.-]+/gi, '-').replace(/^-+|-+$/g, '').toLowerCase() || 'erroros'; }
  function hex(buf) {
    return Array.prototype.map.call(new Uint8Array(buf), function (b) { return ('0' + b.toString(16)).slice(-2); }).join('');
  }

  /* ---------- status + loader ---------- */
  function setStatus(state, image) {
    $('statusText').textContent = state;
    var d = $('statusDot');
    d.className = 'dot' + (state === 'Running' ? ' run' : state === 'Paused' ? ' pause' : state === 'Error' ? ' err' : '');
    if (image != null) $('statusImage').textContent = image;
  }
  function showLoader(title, sub) {
    $('loader').hidden = false;
    $('loaderTitle').textContent = title;
    $('loaderSub').textContent = sub || '';
    $('loaderActions').textContent = '';
  }
  function setProgress(frac) {
    var bar = $('loaderBar');
    if (frac == null) { bar.classList.add('indet'); bar.removeAttribute('aria-valuenow'); return; }
    bar.classList.remove('indet');
    var p = Math.max(0, Math.min(100, frac * 100));
    $('loaderFill').style.width = p.toFixed(1) + '%';
    bar.setAttribute('aria-valuenow', Math.round(p));
  }
  function loaderAction(label, fn, primary) {
    var b = el('button', { type: 'button', cls: 'btn sm ' + (primary ? 'primary' : 'ghost'), text: label });
    b.addEventListener('click', fn);
    $('loaderActions').appendChild(b);
    return b;
  }

  /* ---------- cache (Cache API) ---------- */
  var hasCache = typeof caches !== 'undefined' && window.isSecureContext !== false;
  function cacheKey(id, entry) {
    return new URL('os/__cache__/' + encodeURIComponent(entry.file) + '?v=' + (entry.sha256 || entry.size), location.href).href;
  }
  async function cacheGet(id, entry) {
    if (!hasCache) return null;
    try {
      var c = await caches.open(CACHE_NAME);
      var r = await c.match(cacheKey(id, entry));
      return r ? await r.arrayBuffer() : null;
    } catch (e) { return null; }
  }
  async function cachePut(id, entry, ab) {
    if (!hasCache) return;
    try {
      var c = await caches.open(CACHE_NAME);
      await c.put(cacheKey(id, entry), new Response(new Blob([ab]), { headers: { 'Content-Type': 'application/octet-stream' } }));
    } catch (e) { console.warn('Could not cache image', e); }
  }
  async function cachedIds() {
    var out = {};
    if (!hasCache) return out;
    try {
      var c = await caches.open(CACHE_NAME);
      var keys = await c.keys();
      var urls = keys.map(function (k) { return k.url; });
      Object.keys(catalog).forEach(function (id) {
        if (urls.indexOf(cacheKey(id, catalog[id])) >= 0) out[id] = true;
      });
    } catch (e) { /* ignore */ }
    return out;
  }
  async function refreshCacheInfo() {
    var info = $('cacheInfo');
    if (!hasCache) { info.textContent = 'This browser cannot keep downloaded images, so each boot downloads again.'; $('clearCache').hidden = true; return; }
    var ids = await cachedIds();
    var names = Object.keys(ids).map(function (id) { return catalog[id].name; });
    var total = Object.keys(ids).reduce(function (s, id) { return s + (catalog[id].gzip ? 0 : catalog[id].size); }, 0);
    info.textContent = names.length ? 'Kept on this device: ' + names.join(', ') + '.' : 'No OS images downloaded yet.';
    $('clearCache').disabled = !names.length;
    document.querySelectorAll('.os-card').forEach(function (card) {
      var chip = card.querySelector('.chip.cached');
      if (chip) chip.hidden = !ids[card.dataset.id];
    });
    void total;
  }
  $('clearCache').addEventListener('click', async function () {
    try { await caches.delete(CACHE_NAME); toast('Downloaded OS images cleared.'); }
    catch (e) { console.warn(e); toast('Could not clear the images. Please try again.', true); }
    refreshCacheInfo();
  });

  /* ---------- download with progress ---------- */
  async function fetchImage(id, entry, seq) {
    var parts = entry.parts && entry.parts.length ? entry.parts : [entry.file];
    var total = entry.size || 0;
    var out = total ? new Uint8Array(total) : null;
    var chunks = [];
    var got = 0;
    abortCtl = new AbortController();
    var started = performance.now();
    for (var i = 0; i < parts.length; i++) {
      var res = await fetch('os/' + parts[i], { signal: abortCtl.signal });
      if (!res.ok) { console.warn('download', parts[i], res.status); throw new Error('download'); }
      var reader = res.body && res.body.getReader ? res.body.getReader() : null;
      if (!reader) {
        var whole = new Uint8Array(await res.arrayBuffer());
        push(whole);
      } else {
        for (;;) {
          var r = await reader.read();
          if (r.done) break;
          push(r.value);
          if (seq !== bootSeq) { abortCtl.abort(); throw new Error('cancelled'); }
          var secs = (performance.now() - started) / 1000;
          var rate = got / Math.max(secs, 0.05);
          setProgress(total ? got / total : null);
          $('loaderSub').textContent = fmtSize(got) + (total ? ' of ' + fmtSize(total) : '') +
            (parts.length > 1 ? '  ·  part ' + (i + 1) + '/' + parts.length : '') +
            (secs > 1 ? '  ·  ' + fmtSize(rate) + '/s' : '');
        }
      }
    }
    abortCtl = null;
    if (out && got === total) return out.buffer;
    // size unknown or different: join the chunks
    var joined = new Uint8Array(got), o = 0;
    if (out) joined.set(out.subarray(0, Math.min(got, total)), 0), o = Math.min(got, total);
    chunks.forEach(function (c) { joined.set(c, o); o += c.length; });
    return joined.buffer;

    function push(u8) {
      if (out && got + u8.length <= total) out.set(u8, got);
      else chunks.push(u8);
      got += u8.length;
    }
  }

  async function gunzip(source) {
    if (typeof DecompressionStream === 'undefined') throw Object.assign(new Error('no DecompressionStream'), { plain: 'This browser cannot open .gz files. Please update it, or use a newer one.' });
    var stream = (source instanceof Blob ? source : new Blob([source])).stream().pipeThrough(new DecompressionStream('gzip'));
    try { return await new Response(stream).arrayBuffer(); }
    catch (e) { throw Object.assign(e instanceof Error ? e : new Error('gunzip'), { plain: 'This file could not be unpacked. It may be damaged. Try downloading it again.' }); }
  }

  async function sha256Ok(ab, expect) {
    if (!expect || !(crypto && crypto.subtle)) return null;
    var h = hex(await crypto.subtle.digest('SHA-256', ab));
    return h === expect.toLowerCase();
  }

  /* ---------- catalog ---------- */
  function renderCatalog() {
    var root = $('catalog');
    root.textContent = '';
    Object.keys(catalog).forEach(function (id) {
      var e = catalog[id];
      var mem = e.memory || 128;
      var card = el('article', { cls: 'card os-card', 'data-id': id }, [
        el('div', { cls: 'os-top' }, [
          el('div', { cls: 'os-badge', 'aria-hidden': 'true', text: e.name.charAt(0) }),
          el('h3', { text: e.name })
        ]),
        el('p', { cls: 'os-desc', text: e.desc }),
        el('div', { cls: 'chips' }, [
          el('span', { cls: 'chip', text: e.chunked ? 'Streams ' + fmtSize(e.size) : fmtSize(e.size) + (e.gzip ? ' download' : '') }),
          el('span', { cls: 'chip', text: DRIVE_LABEL[e.drive] || e.drive }),
          el('span', { cls: 'chip', text: mem + ' MB RAM' }),
          el('span', { cls: 'chip', text: e.license }),
          (function () { var c = el('span', { cls: 'chip cached', text: 'Downloaded' }); c.hidden = true; return c; })()
        ]),
        el('div', { cls: 'os-links' }, [
          e.home ? el('a', { href: e.home, target: '_blank', rel: 'noopener', text: 'Website' }) : null,
          e.source ? el('a', { href: e.source, target: '_blank', rel: 'noopener', text: 'Source code' }) : null
        ]),
        el('div', { cls: 'os-actions' }, [
          (function () {
            var b = el('button', { type: 'button', cls: 'btn primary', text: 'Boot ' + e.name.replace(/ \d.*$/, '') });
            b.addEventListener('click', function () { bootCatalog(id); });
            return b;
          })()
        ])
      ]);
      root.appendChild(card);
    });
    // credits
    var credits = $('credits');
    Object.keys(catalog).forEach(function (id) {
      var e = catalog[id];
      credits.appendChild(el('li', null, [
        e.home ? el('a', { href: e.home, target: '_blank', rel: 'noopener', text: e.name }) : e.name,
        ', ' + e.license + ' (',
        el('a', { href: e.source || e.home, target: '_blank', rel: 'noopener', text: 'source' }),
        ')'
      ]));
    });
  }

  async function loadCatalog() {
    try {
      var r = await fetch('os/catalog.json', { cache: 'no-cache' });
      if (!r.ok) throw new Error('HTTP ' + r.status);
      catalog = await r.json();
    } catch (e) {
      $('catalog').textContent = '';
      $('catalog').appendChild(el('p', { cls: 'msg bad', text: 'The list of systems could not load. Check your internet and reload the page. You can still start your own file below.' }));
      return;
    }
    renderCatalog();
    refreshCacheInfo();
    var want = params.get('os');
    if (want && catalog[want]) bootCatalog(want);
    else if (want) toast('Unknown OS "' + want + '".', true);
  }

  /* ---------- options ---------- */
  function ramFor(def) {
    var v = $('optRam').value;
    return v === 'auto' ? (def || 128) : parseInt(v, 10);
  }
  function acpiFor(drive) {
    var v = $('optAcpi').value;
    if (v === 'on') return true;
    if (v === 'off') return false;
    return drive !== 'fda'; // Linux 6.x panics early without ACPI; floppy-era systems prefer it off
  }
  function blankDiskMB() { return parseInt($('optDisk').value, 10) || 0; }

  /* ---------- boot flow ---------- */
  function enterMachineView(title) {
    document.body.classList.add('running');
    $('machine').hidden = false;
    setToolbarEnabled(false);
    setStatus('Loading', title);
    showLoader('Preparing ' + title + '…');
    setProgress(0);
    requestAnimationFrame(function () { $('machine').scrollIntoView({ block: 'start' }); });
  }

  async function bootCatalog(id) {
    var entry = catalog[id];
    if (!entry) return;
    var seq = ++bootSeq;
    await stopEmulator(true);
    enterMachineView(entry.name);
    loaderAction('Cancel', function () { cancelBoot(); });
    if (entry.chunked) { // big images: v86 fetches 1 MB zstd parts on demand, no full download
      startEmulator({ name: entry.name, drive: entry.drive, chunked: entry, memory: ramFor(entry.memory), id: id }, seq);
      return;
    }
    try {
      var ab = await cacheGet(id, entry);
      if (seq !== bootSeq) return;
      if (ab) {
        $('loaderTitle').textContent = 'Starting ' + entry.name + ' from this device';
        setProgress(1);
      } else {
        $('loaderTitle').textContent = 'Downloading ' + entry.name;
        ab = await fetchImage(id, entry, seq);
        if (seq !== bootSeq) return;
        var verdict = null;
        if (entry.sha256) {
          $('loaderTitle').textContent = 'Checking ' + entry.name;
          setProgress(null);
          verdict = await sha256Ok(ab, entry.sha256);
          if (seq !== bootSeq) return;
        }
        if (verdict === false) {
          var go = await askMismatch(entry);
          if (!go || seq !== bootSeq) return;
        }
        if (entry.gzip) {
          $('loaderTitle').textContent = 'Unpacking ' + entry.name;
          setProgress(null);
          $('loaderSub').textContent = 'gzip';
          ab = await gunzip(ab);
          if (seq !== bootSeq) return;
        }
        if (verdict !== false) await cachePut(id, entry, ab);
        refreshCacheInfo();
      }
      startEmulator({ name: entry.name, drive: entry.drive, buffer: ab, memory: ramFor(entry.memory), id: id }, seq);
    } catch (e) {
      if (seq !== bootSeq || e.name === 'AbortError' || e.message === 'cancelled') return;
      bootError(e);
    }
  }

  function askMismatch(entry) {
    return new Promise(function (resolve) {
      $('loaderTitle').textContent = 'This download looks damaged';
      $('loaderSub').textContent = 'The file for ' + entry.name + ' is not exactly what we expected. Downloading it again usually helps. You can still try to start it.';
      setProgress(1);
      $('loaderActions').textContent = '';
      loaderAction('Boot anyway', function () { resolve(true); }, true);
      loaderAction('Back to menu', function () { resolve(false); backToMenu(); });
    });
  }

  // plain words for the visitor; the technical reason goes to the console only
  function bootError(e, text) {
    console.error(e);
    setStatus('Error');
    showLoader('Could not start the PC', text || (e && e.plain) || (navigator.onLine === false || /fetch|network|load failed|download/i.test(e && e.message) ? 'The download stopped. Check your internet and try again.' : 'Something went wrong while starting. Please go back and try again.'));
    setProgress(0);
    loaderAction('Back to menu', backToMenu, true);
  }

  function cancelBoot() {
    bootSeq++;
    if (abortCtl) try { abortCtl.abort(); } catch (e) { /* ignore */ }
    backToMenu();
  }

  async function bootOwn() {
    if (!ownFile) return;
    var seq = ++bootSeq;
    await stopEmulator(true);
    var f = ownFile;
    enterMachineView(f.name);
    loaderAction('Cancel', cancelBoot);
    try {
      var buffer = f.file;
      if (f.gz) {
        $('loaderTitle').textContent = 'Unpacking ' + f.name;
        setProgress(null);
        buffer = await gunzip(f.file);
        if (seq !== bootSeq) return;
      }
      startEmulator({ name: f.name, drive: f.drive, buffer: buffer, memory: ramFor(128), own: true }, seq);
    } catch (e) {
      if (seq !== bootSeq) return;
      bootError(e);
    }
  }

  function startEmulator(opts, seq) {
    if (typeof V86 !== 'function') { bootError(new Error('v86 did not load'), 'The PC could not be loaded. Please reload the page and try again.'); return; }
    var drive = opts.drive;
    var cfg = {
      wasm_path: 'vendor/v86/v86.wasm', // v86 falls back to v86-fallback.wasm itself if this fails
      memory_size: opts.memory * 1048576,
      vga_memory_size: 8 * 1048576,
      screen_container: $('screen_container'),
      bios: { url: 'vendor/v86/bios/seabios.bin' },
      vga_bios: { url: 'vendor/v86/bios/vgabios.bin' },
      autostart: true,
      acpi: acpiFor(drive)
    };
    cfg[drive] = opts.chunked
      ? { url: 'os/' + opts.chunked.file, size: opts.chunked.size, fixed_chunk_size: opts.chunked.chunk, use_parts: true, async: true }
      : { buffer: opts.buffer };
    var mb = blankDiskMB();
    var blankDrive = null;
    if (mb) {
      try {
        blankDrive = drive === 'hda' ? 'hdb' : 'hda';
        cfg[blankDrive] = { buffer: new ArrayBuffer(mb * 1048576) };
      } catch (e) {
        blankDrive = null;
        toast('Not enough memory for a ' + fmtSize(mb * 1048576) + ' blank disk; starting without it.', true, 6000);
      }
    }
    if (drive === 'cdrom') cfg.boot_order = 0x213;
    else if (drive === 'fda') cfg.boot_order = 0x321;

    current = { name: opts.name, drive: drive, blankDrive: blankDrive, memory: opts.memory, own: !!opts.own, id: opts.id };
    $('loaderTitle').textContent = 'Starting the emulator';
    $('loaderSub').textContent = opts.memory + ' MB RAM · ' + DRIVE_LABEL[drive] + (cfg.acpi ? ' · ACPI' : '') + (blankDrive ? ' · blank ' + fmtSize(mb * 1048576) + ' disk as ' + blankDrive : '');
    setProgress(null);
    $('loaderActions').textContent = '';

    try {
      emulator = new V86(cfg);
    } catch (e) { bootError(e); return; }
    var em = emulator;
    var ready = false;
    em.add_listener('download-progress', function (p) {
      if (ready || em !== emulator) return;
      if (p && p.total) { setProgress(p.loaded / p.total); }
    });
    em.add_listener('download-error', function (e) {
      if (em !== emulator) return;
      bootError(new Error('missing: ' + (e && e.file_name)), 'A part of the PC could not be loaded. Please reload the page and try again.');
    });
    em.add_listener('emulator-ready', function () {
      if (em !== emulator || seq !== bootSeq) return;
      ready = true;
      $('loader').hidden = true;
      setToolbarEnabled(true);
      setStatus('Booting', current.name);
      setFocus(true);
      fitScreen();
      if (current.id) autoEnterBootMenu(em);
      clearTimeout(statusTimer);
      statusTimer = setTimeout(function () { if (em === emulator && em.is_running()) setStatus('Running'); }, 6000);
    });
    em.add_listener('emulator-started', function () {
      if (em !== emulator || !ready) return;
      setStatus($('statusText').textContent === 'Paused' ? 'Running' : $('statusText').textContent);
      pauseBtnLabel(false);
    });
    em.add_listener('emulator-stopped', function () {
      if (em !== emulator) return;
      if (ready) { setStatus('Paused'); pauseBtnLabel(true); }
    });
    em.add_listener('screen-set-size', function (a) {
      if (em !== emulator) return;
      if (a && a[2] && $('statusText').textContent === 'Booting') setStatus('Running');
      requestAnimationFrame(fitScreen);
    });
  }

  // Catalog CDs (Tiny Core) stop at a syslinux menu whose timeout falls through to the next
  // BIOS device; press Enter once for the default entry so a catalog boot just works.
  function autoEnterBootMenu(em) {
    var tries = 0;
    var t = setInterval(function () {
      if (em !== emulator || ++tries > 90) { clearInterval(t); return; }
      var d = $('screen_container').firstElementChild;
      var txt = d ? d.textContent : '';
      if (/Press ENTER to boot|boot:\s*$/m.test(txt)) {
        clearInterval(t);
        em.keyboard_send_scancodes([0x1C, 0x9C]);
        toast('Starting the default boot entry…', false, 2500);
      }
    }, 1000);
  }

  async function stopEmulator(quiet) {
    clearTimeout(statusTimer);
    var em = emulator;
    emulator = null;
    current = null;
    if (em) {
      try { await em.destroy(); } catch (e) { console.warn(e); }
    }
    resetScreen();
    if (!quiet) setStatus('Stopped');
  }

  function resetScreen() {
    var sc = $('screen_container');
    sc.innerHTML = '<div style="white-space:pre;font:14px monospace;line-height:14px"></div><canvas></canvas>';
    sc.style.transform = '';
    $('screenFit').style.width = $('screenFit').style.height = '0px';
  }

  async function backToMenu() {
    bootSeq++;
    if (abortCtl) try { abortCtl.abort(); } catch (e) { /* ignore */ }
    if (document.fullscreenElement) try { await document.exitFullscreen(); } catch (e) { /* ignore */ }
    await stopEmulator(true);
    $('machine').hidden = true;
    document.body.classList.remove('running');
    $('focusHint').hidden = true;
    refreshCacheInfo();
    if (!EMBED) $('catalog-section').scrollIntoView({ block: 'start' });
    else window.scrollTo(0, 0);
  }

  /* ---------- screen fit ---------- */
  function fitScreen() {
    var sc = $('screen_container'), fit = $('screenFit'), stage = $('stage');
    if (!emulator) return;
    sc.style.transform = '';
    var w = sc.offsetWidth, h = sc.offsetHeight;
    if (!w || !h) { fit.style.width = fit.style.height = '0px'; return; }
    var narrow = window.matchMedia('(max-width: 699px)').matches;
    var aw = stage.clientWidth - 8, ah;
    if (narrow) {
      // phones: size the stage to the screen so the keys sit right under it
      var other = $('toolbar').offsetHeight + $('statusLine').offsetHeight + $('keys').offsetHeight + $('focusNotice').offsetHeight + 60;
      ah = Math.max(160, (window.visualViewport ? window.visualViewport.height : window.innerHeight) - other);
    } else {
      stage.style.height = '';
      ah = stage.clientHeight - 8;
    }
    var s = Math.min(aw / w, ah / h);
    if (!isFinite(s) || s <= 0) s = 1;
    s = Math.min(s, 4);
    sc.style.transform = 'scale(' + s + ')';
    fit.style.width = Math.floor(w * s) + 'px';
    fit.style.height = Math.floor(h * s) + 'px';
    if (narrow) stage.style.height = Math.floor(h * s) + 8 + 'px';
    var cv = sc.querySelector('canvas');
    if (cv) cv.style.imageRendering = s >= 1.5 ? 'pixelated' : 'auto';
  }
  var lastSize = '';
  setInterval(function () {
    if (!emulator) return;
    var sc = $('screen_container');
    var key = sc.offsetWidth + 'x' + sc.offsetHeight + '/' + $('stage').clientWidth + 'x' + $('stage').clientHeight;
    if (key !== lastSize) { lastSize = key; fitScreen(); }
  }, 500);
  window.addEventListener('resize', function () { requestAnimationFrame(fitScreen); });
  document.addEventListener('fullscreenchange', function () { setTimeout(fitScreen, 50); });

  /* ---------- keyboard focus ---------- */
  var focused = false;
  function setFocus(on) {
    focused = on;
    if (emulator) {
      try { emulator.keyboard_set_enabled(on); } catch (e) { /* ignore */ }
      try { emulator.mouse_set_enabled(on); } catch (e) { /* ignore */ }
    }
    $('stage').classList.toggle('focused', on);
    $('focusHint').hidden = on || !emulator;
    $('focusState').textContent = emulator ? (on ? 'Keyboard: PC' : 'Keyboard: page') : '';
  }
  document.addEventListener('pointerdown', function (e) {
    if (!emulator) return;
    var t = e.target;
    if ($('stage').contains(t)) { if (!focused) setFocus(true); return; }
    if ($('toolbar').contains(t) || $('keys').contains(t)) return; // using our controls keeps PC focus
    if (focused) setFocus(false);
  }, true);
  $('focusHint').addEventListener('click', function () { setFocus(true); });

  /* ---------- toolbar ---------- */
  function setToolbarEnabled(on) {
    document.querySelectorAll('#toolbar .tb').forEach(function (b) { if (b.id !== 'tbStop') b.disabled = !on; });
    document.querySelectorAll('#keys .k').forEach(function (b) { b.disabled = !on; });
  }
  function pauseBtnLabel(paused) {
    var b = $('tbPause');
    b.querySelector('.tl').textContent = paused ? 'Resume' : 'Pause';
    b.querySelector('.ic').innerHTML = paused ? '&#9654;' : '&#10074;&#10074;';
    b.setAttribute('aria-label', paused ? 'Resume' : 'Pause');
  }
  document.querySelectorAll('#toolbar .tb').forEach(function (b) {
    if (!b.getAttribute('aria-label')) b.setAttribute('aria-label', b.querySelector('.tl').textContent);
    b.addEventListener('click', function () { b.blur(); });
  });

  $('tbPause').addEventListener('click', async function () {
    if (!emulator) return;
    if (emulator.is_running()) { await emulator.stop(); setStatus('Paused'); pauseBtnLabel(true); }
    else { emulator.run(); setStatus('Running'); pauseBtnLabel(false); }
  });

  var SC = {
    esc: [0x01], tab: [0x0F], enter: [0x1C], bksp: [0x0E],
    up: [0xE0, 0x48], down: [0xE0, 0x50], left: [0xE0, 0x4B], right: [0xE0, 0x4D],
    f1: [0x3B], f2: [0x3C], f3: [0x3D], f4: [0x3E], f5: [0x3F], f6: [0x40], f7: [0x41], f8: [0x42], f9: [0x43], f10: [0x44], f11: [0x57], f12: [0x58]
  };
  function pressKey(name) {
    if (!emulator) return;
    if (name === 'cad') { ctrlAltDel(); return; }
    var make = SC[name];
    if (!make) return;
    var brk = make.length === 2 ? [0xE0, make[1] | 0x80] : [make[0] | 0x80];
    emulator.keyboard_send_scancodes(make.concat(brk));
  }
  function ctrlAltDel() {
    if (!emulator) return;
    // Ctrl down, Alt down, Delete (E0 53) down, then releases in reverse
    emulator.keyboard_send_scancodes([0x1D, 0x38, 0xE0, 0x53, 0xE0, 0xD3, 0xB8, 0x9D]);
    toast('Sent Ctrl+Alt+Del.', false, 1800);
  }
  $('tbCad').addEventListener('click', ctrlAltDel);

  $('tbFull').addEventListener('click', async function () {
    var st = $('stage');
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else if (st.requestFullscreen) await st.requestFullscreen();
      else if (st.webkitRequestFullscreen) st.webkitRequestFullscreen();
      else toast('Fullscreen is not available here.', true);
    } catch (e) { console.warn(e); toast('Full screen is not allowed here.', true); }
    setFocus(true);
  });

  $('tbMouse').addEventListener('click', function () {
    if (!emulator) return;
    setFocus(true);
    try { emulator.lock_mouse(); toast('Mouse locked. Press Esc to release it.', false, 2500); }
    catch (e) { toast('Could not lock the mouse.', true); }
  });

  $('tbSave').addEventListener('click', async function () {
    if (!emulator) return;
    try {
      toast('Saving state…', false, 1500);
      var st = await emulator.save_state();
      download(new Blob([st], { type: 'application/octet-stream' }), 'erroros-' + safeName(current.name) + '-state.bin');
      toast('State saved (' + fmtSize(st.byteLength) + '). Load it with the same OS and RAM.');
    } catch (e) { console.warn(e); toast('Could not save it. Please try again.', true); }
  });
  $('tbLoad').addEventListener('click', function () { $('statePick').click(); });
  $('statePick').addEventListener('change', async function () {
    var f = this.files && this.files[0];
    this.value = '';
    if (!f || !emulator) return;
    try {
      var ab = await f.arrayBuffer();
      await emulator.restore_state(ab);
      if (!emulator.is_running()) emulator.run();
      setStatus('Running'); pauseBtnLabel(false);
      toast('State loaded.');
      setFocus(true);
    } catch (e) { console.warn(e); toast('That saved state could not be opened. It must come from the same system with the same memory size.', true, 7000); }
  });

  $('tbShot').addEventListener('click', function () {
    if (!emulator) return;
    try {
      var img = emulator.screen_make_screenshot();
      var src = img && (img.src || (img.toDataURL && img.toDataURL('image/png')));
      if (!src) throw new Error('nothing on screen');
      fetch(src).then(function (r) { return r.blob(); }).then(function (b) {
        download(b, 'erroros-' + safeName(current.name) + '-' + new Date().toISOString().slice(0, 19).replace(/[:T]/g, '-') + '.png');
      });
    } catch (e) { console.warn(e); toast('Could not take a picture of the screen yet. Try again when something is showing.', true); }
  });

  function diskBuffer(which) {
    // returns a Promise of ArrayBuffer (or null)
    return new Promise(function (resolve) {
      try {
        var cpu = emulator.v86.cpu;
        var dev;
        if (which === 'fda') { resolve(emulator.get_disk_fda ? emulator.get_disk_fda() : null); return; }
        var ide = cpu.devices.ide;
        var prim = ide.primary || (ide.channels && ide.channels[0]);
        dev = which === 'hda' ? prim && prim.master : prim && prim.slave;
        var buf = dev && dev.buffer;
        if (!buf) { resolve(null); return; }
        if (buf instanceof ArrayBuffer) { resolve(buf); return; }
        if (typeof buf.get_buffer === 'function') {
          var r = buf.get_buffer(function (ab) { resolve(ab || null); });
          if (r instanceof ArrayBuffer) resolve(r);
          setTimeout(function () { resolve(null); }, 3000);
          return;
        }
        resolve(null);
      } catch (e) { console.warn(e); resolve(null); }
    });
  }
  $('tbDisk').addEventListener('click', async function () {
    if (!emulator || !current) return;
    var order = [];
    if (current.blankDrive) order.push(current.blankDrive);
    if (current.drive === 'hda' || current.drive === 'fda') order.push(current.drive);
    if (!order.length) { toast('This PC has no writable disk. Turn on "Add a blank hard disk" in the options and boot again.', true, 6500); return; }
    for (var i = 0; i < order.length; i++) {
      var ab = await diskBuffer(order[i]);
      if (ab && ab.byteLength) {
        var ext = order[i] === 'fda' ? '.img' : '.img';
        download(new Blob([ab], { type: 'application/octet-stream' }), 'erroros-' + safeName(current.name) + '-' + order[i] + ext);
        toast('Downloading the ' + order[i] + ' disk (' + fmtSize(ab.byteLength) + '). Boot it later with "Use your own file".', false, 6000);
        return;
      }
    }
    toast('This disk is read straight from your file, so it cannot be downloaded. Use the blank disk option to keep an install.', true, 7000);
  });

  $('tbStop').addEventListener('click', backToMenu);

  /* ---------- on-screen keys ---------- */
  var fk = $('fkeys');
  for (var i = 1; i <= 12; i++) fk.appendChild(el('button', { type: 'button', cls: 'k', 'data-key': 'f' + i, text: 'F' + i }));
  $('keys').addEventListener('click', function (e) {
    var b = e.target.closest('button.k');
    if (!b) return;
    if (b.id === 'kF') {
      var on = fk.hidden;
      fk.hidden = !on;
      b.setAttribute('aria-pressed', String(on));
      requestAnimationFrame(fitScreen);
      return;
    }
    if (b.id === 'kShow') { openSoftKeyboard(); return; }
    if (b.dataset.key) { pressKey(b.dataset.key); if (!focused) setFocus(true); }
  });
  // stop the buttons stealing focus from the soft keyboard input
  $('keys').addEventListener('mousedown', function (e) { if (e.target.closest('button.k') && e.target.id !== 'kShow') e.preventDefault(); });

  var SENT = ' ';
  var soft = $('softkb');
  function openSoftKeyboard() {
    if (!emulator) return;
    soft.value = SENT;
    soft.style.pointerEvents = 'auto';
    soft.focus({ preventScroll: true });
    try { soft.setSelectionRange(1, 1); } catch (e) { /* ignore */ }
    setFocus(true);
  }
  soft.addEventListener('blur', function () { soft.style.pointerEvents = 'none'; });
  soft.addEventListener('keydown', function (e) {
    var map = { Enter: 'enter', Backspace: 'bksp', Tab: 'tab', Escape: 'esc', ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right' };
    if (map[e.key]) {
      e.preventDefault();
      pressKey(map[e.key]);
      soft.value = SENT;
    }
  });
  soft.addEventListener('input', function () {
    if (!emulator) return;
    var v = soft.value;
    if (v.length < SENT.length) {
      pressKey('bksp');
    } else {
      var text = v.indexOf(SENT) === 0 ? v.slice(SENT.length) : v;
      if (text) emulator.keyboard_send_text(text);
    }
    soft.value = SENT;
    try { soft.setSelectionRange(1, 1); } catch (e) { /* ignore */ }
  });

  /* ---------- own file ---------- */
  function extOf(name) { var m = /\.([a-z0-9]+)$/i.exec(name); return m ? m[1].toLowerCase() : ''; }
  function detectDrive(name, size) {
    var ext = extOf(name);
    if (ext === 'iso') return 'cdrom';
    if (size <= FLOPPY_MAX) return 'fda';
    return 'hda';
  }
  function ownMsg(text, bad) {
    var m = $('ownMsg');
    if (!text) { m.hidden = true; return; }
    m.textContent = text; m.className = 'msg' + (bad ? ' bad' : ''); m.hidden = false;
  }
  async function pickFile(file) {
    if (!file) return;
    var ext = extOf(file.name);
    ownMsg('');
    if (ext === 'zip') {
      ownMsg('ZIP files are not supported. Unzip it first, then drop the .iso or .img that is inside.', true);
      toast('ZIP files are not supported. Unzip it first.', true);
      if (document.body.classList.contains('running')) return;
      $('own-file').scrollIntoView({ block: 'center' });
      return;
    }
    if (ACCEPT.indexOf(ext) < 0) {
      ownMsg('"' + file.name + '" is not a disk image this PC can boot. Use .iso, .img, .ima, .vfd, .flp, .bin or .gz.', true);
      toast('Unsupported file type: .' + (ext || '?'), true);
      return;
    }
    var gz = ext === 'gz';
    var inner = gz ? file.name.replace(/\.gz$/i, '') : file.name;
    var size = file.size;
    var note = '';
    if (gz) {
      // read the uncompressed size from the gzip trailer (ISIZE, mod 4 GB)
      try {
        var tail = new DataView(await file.slice(Math.max(0, file.size - 4)).arrayBuffer());
        size = tail.getUint32(0, true);
        note = ' · unpacks to ' + fmtSize(size);
      } catch (e) { /* keep compressed size */ }
    }
    var drive = detectDrive(inner, size);
    ownFile = { file: file, name: file.name, drive: drive, gz: gz };
    $('ownName').textContent = file.name;
    $('ownMeta').textContent = fmtSize(file.size) + note + ' · will boot as ' + DRIVE_LABEL[drive];
    $('ownDriveLabel').textContent = DRIVE_LABEL[drive] + ' (auto)';
    document.querySelectorAll('input[name=ownDrive]').forEach(function (r) { r.checked = r.value === drive; });
    $('ownPicked').hidden = false;
    if (document.body.classList.contains('running')) {
      // dropped while a PC is running: boot it straight away
      bootOwn();
      return;
    }
    $('own-file').scrollIntoView({ block: 'center' });
    $('ownBoot').focus({ preventScroll: true });
  }
  document.querySelectorAll('input[name=ownDrive]').forEach(function (r) {
    r.addEventListener('change', function () {
      if (!ownFile || !r.checked) return;
      ownFile.drive = r.value;
      $('ownDriveLabel').textContent = DRIVE_LABEL[r.value];
      $('ownMeta').textContent = $('ownMeta').textContent.replace(/will boot as .*$/, 'will boot as ' + DRIVE_LABEL[r.value]);
    });
  });
  $('ownBoot').addEventListener('click', bootOwn);
  $('dropzone').addEventListener('click', function () { $('filepick').click(); });
  $('dropzone').addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); $('filepick').click(); } });
  $('filepick').addEventListener('change', function () { var f = this.files && this.files[0]; this.value = ''; pickFile(f); });

  // whole-page drag and drop
  var dragDepth = 0;
  function hasFiles(e) {
    var dt = e.dataTransfer;
    if (!dt) return false;
    if (dt.types) for (var i = 0; i < dt.types.length; i++) if (dt.types[i] === 'Files') return true;
    return !!(dt.files && dt.files.length);
  }
  window.addEventListener('dragenter', function (e) {
    if (!hasFiles(e)) return;
    e.preventDefault();
    dragDepth++;
    $('dropOverlay').hidden = false;
    $('dropzone').classList.add('over');
  });
  window.addEventListener('dragover', function (e) {
    if (!hasFiles(e)) return;
    e.preventDefault();
    e.dataTransfer.dropEffect = 'copy';
  });
  window.addEventListener('dragleave', function (e) {
    if (!hasFiles(e)) return;
    dragDepth = Math.max(0, dragDepth - 1);
    if (!dragDepth) { $('dropOverlay').hidden = true; $('dropzone').classList.remove('over'); }
  });
  window.addEventListener('drop', function (e) {
    if (!e.dataTransfer) return;
    e.preventDefault();
    dragDepth = 0;
    $('dropOverlay').hidden = true;
    $('dropzone').classList.remove('over');
    var f = e.dataTransfer.files && e.dataTransfer.files[0];
    if (f) pickFile(f);
  });

  /* ---------- go ---------- */
  setToolbarEnabled(false);
  if (location.protocol === 'file:') {
    toast('Open this page from a web server (or GitHub Pages). Browsers block the emulator on file:// pages.', true, 9000);
  }
  loadCatalog();

  // test / debugging hook
  window.ErrorOSPC = {
    get emulator() { return emulator; },
    get current() { return current; },
    boot: bootCatalog,
    pickFile: pickFile,
    stop: backToMenu
  };
})();
