/* Code Pad for the ErrorOS Store: an HTML / CSS / JS playground with a live preview.
   The preview is an <iframe sandbox="allow-scripts"> (never allow-same-origin): its code cannot touch ErrorOS,
   its storage or its cookies. console.log / errors come back with postMessage and show under the preview.
   Ctrl+Enter runs, Tab indents. The code is saved in this browser. */
(window.ErrorOSStoreApps = window.ErrorOSStoreApps || {}).codepad = (root, kit) => {
  'use strict';
  const { h } = kit;
  const TPL = {
    'Button counter': { html: '<h1>Hello!</h1>\n<p>You clicked <b id="n">0</b> times.</p>\n<button id="go">Click me</button>\n', css: 'body { font-family: system-ui, sans-serif; padding: 24px; color: #1b1b2b; }\nh1 { color: #5b5bf0; }\nbutton { font: inherit; padding: 10px 18px; border: 0; border-radius: 10px;\n  background: #5b5bf0; color: #fff; cursor: pointer; }\nbutton:active { transform: scale(.96); }\n', js: "let n = 0;\nconst go = document.querySelector('#go');\ngo.onclick = () => {\n  n++;\n  document.querySelector('#n').textContent = n;\n  console.log('clicked', n, 'times');\n};\n" },
    'Bouncing ball': { html: '<canvas id="c" width="400" height="260"></canvas>\n', css: 'html, body { margin: 0; height: 100%; display: grid; place-items: center; background: #111827; }\ncanvas { background: #1f2937; border-radius: 12px; max-width: 100%; }\n', js: "const c = document.getElementById('c'), g = c.getContext('2d');\nlet x = 60, y = 60, vx = 3, vy = 2.2;\n(function frame() {\n  g.fillStyle = 'rgba(31,41,55,.35)';\n  g.fillRect(0, 0, c.width, c.height);\n  x += vx; y += vy;\n  if (x < 16 || x > c.width - 16) vx *= -1;\n  if (y < 16 || y > c.height - 16) vy *= -1;\n  g.fillStyle = '#ff6a88';\n  g.beginPath(); g.arc(x, y, 16, 0, 7); g.fill();\n  requestAnimationFrame(frame);\n})();\n" },
    'CSS card': { html: '<div class="card">\n  <div class="art"></div>\n  <h2>Sunset trip</h2>\n  <p>Three days by the sea, with long walks and good food.</p>\n  <a href="#">Book now</a>\n</div>\n', css: 'body { margin: 0; min-height: 100vh; display: grid; place-items: center;\n  background: linear-gradient(135deg, #fde68a, #fca5a5); font-family: system-ui, sans-serif; }\n.card { width: 260px; background: #fff; border-radius: 18px; overflow: hidden;\n  box-shadow: 0 20px 40px rgba(0,0,0,.18); padding-bottom: 18px; }\n.art { height: 120px; background: radial-gradient(circle at 70% 70%, #fbbf24 0 18%, transparent 19%),\n  linear-gradient(#f97316, #db2777); }\nh2, p { margin: 12px 18px 0; }\np { color: #555; font-size: 14px; }\na { display: inline-block; margin: 14px 18px 0; padding: 8px 14px; border-radius: 9px;\n  background: #111; color: #fff; text-decoration: none; }\n', js: "console.log('Card ready');\n" },
    'Empty': { html: '', css: '', js: '' },
  };
  if (!document.getElementById('cp-css')) document.head.append(h('style', { id: 'cp-css' }, `
.st-app.cp { background: #1b1b2b; color: #e4e4f0; }
.cp .st-bar-top { background: #22223a; min-height: 44px; padding: 6px 10px; }
.cp .st-btn { background: #2f2f4d; color: #e4e4f0; border-color: #3c3c60; min-height: 30px; padding: 0 12px; }
.cp .st-btn-pri { background: #5b5bf0; border-color: #5b5bf0; color: #fff; }
.cp select { background: #2f2f4d; color: #e4e4f0; border: 1px solid #3c3c60; border-radius: 8px; height: 30px; padding: 0 6px; font: inherit; }
.cp label.cp-auto { display: flex; align-items: center; gap: 6px; font-size: 13px; cursor: pointer; }
.cp-main { flex: 1; min-height: 0; display: grid; grid-template-columns: 1fr 1fr; }
.cp-ed { display: flex; flex-direction: column; min-width: 0; min-height: 0; border-right: 1px solid #2f2f4d; }
.cp-tabs { display: flex; gap: 2px; padding: 6px 8px 0; background: #1b1b2b; }
.cp-tabs button { border: 0; background: none; color: #9a9ab8; font: 700 12px system-ui, sans-serif; padding: 8px 14px; border-radius: 8px 8px 0 0; cursor: pointer; letter-spacing: .04em; }
.cp-tabs button.on { background: #24243a; color: #fff; }
.cp-tabs button[data-k="html"].on { box-shadow: inset 0 2px #ff7ad9; } .cp-tabs button[data-k="css"].on { box-shadow: inset 0 2px #6ce0ff; } .cp-tabs button[data-k="js"].on { box-shadow: inset 0 2px #ffd479; } .cp-tabs button[data-k="out"].on { box-shadow: inset 0 2px #3ee8a8; }
.cp-tabs button[data-k="out"] { display: none; }
.cp-ta { flex: 1; min-height: 0; width: 100%; resize: none; border: 0; outline: none; background: #24243a; color: #f0f0ff; padding: 12px 14px; font: 13px/1.55 ui-monospace, "SF Mono", Menlo, Consolas, "DejaVu Sans Mono", monospace; tab-size: 2; white-space: pre; -webkit-user-select: text; user-select: text; caret-color: #ff7ad9; }
.cp-ta[hidden] { display: none; }
.cp-out { display: flex; flex-direction: column; min-width: 0; min-height: 0; background: #fff; }
.cp-out iframe { flex: 1; min-height: 0; width: 100%; border: 0; background: #fff; }
.cp-con { flex: none; height: 30%; min-height: 60px; overflow: auto; background: #f4f4f9; color: #333; border-top: 1px solid #dcdce6; font: 12px/1.5 ui-monospace, Menlo, Consolas, monospace; padding: 4px 0; -webkit-user-select: text; user-select: text; }
.cp-con div { padding: 1px 10px; border-bottom: 1px solid #ebebf2; white-space: pre-wrap; word-break: break-word; }
.cp-con .err { color: #c0162c; background: #fff0f2; } .cp-con .warn { color: #8a5a00; background: #fff8e6; } .cp-con .sys { color: #888; }
.cp-conh { display: flex; justify-content: space-between; align-items: center; padding: 3px 10px; background: #e9e9f2; color: #555; font: 700 11px system-ui, sans-serif; letter-spacing: .04em; }
.cp-conh button { border: 0; background: none; color: #5b5bf0; cursor: pointer; font: inherit; }
.cp.narrow .cp-main { grid-template-columns: 1fr; }
.cp.narrow .cp-tabs button[data-k="out"] { display: block; }
.cp.narrow .cp-out { display: none; } .cp.narrow.show-out .cp-out { display: flex; } .cp.narrow.show-out .cp-ta { display: none; }
.cp.narrow .cp-ed { border-right: 0; } .cp.narrow.show-out .cp-ed { flex: none; }
.cp.narrow .cp-main { grid-template-rows: auto 1fr; } .cp.narrow:not(.show-out) .cp-main { grid-template-rows: 1fr; }
`));
  root.classList.add('cp');
  const code = kit.load('code', null) || { ...TPL['Button counter'] };
  let tab = 'html', auto = kit.load('auto', true), runT = 0;
  const tas = {};
  ['html', 'css', 'js'].forEach(k => {
    const ta = tas[k] = h('textarea', { class: 'cp-ta', spellcheck: 'false', autocapitalize: 'off', autocomplete: 'off', 'aria-label': k.toUpperCase() + ' code' });
    ta.value = code[k] || '';
    ta.addEventListener('input', () => { code[k] = ta.value; kit.save('code', code); if (auto) { clearTimeout(runT); runT = setTimeout(run, 600); } });
    ta.addEventListener('keydown', e => {
      if (e.key === 'Tab') { e.preventDefault(); const s = ta.selectionStart, en = ta.selectionEnd; ta.setRangeText('  ', s, en, 'end'); ta.dispatchEvent(new Event('input')); }
      else if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); run(); }
      else if (e.key === 'Enter') { const s = ta.selectionStart, line = ta.value.slice(0, s).split('\n').pop(), ind = (line.match(/^\s*/) || [''])[0] + (/[{([>]\s*$/.test(line) && !/<\//.test(line.slice(-6)) ? '  ' : ''); if (ind) { e.preventDefault(); ta.setRangeText('\n' + ind, s, ta.selectionEnd, 'end'); ta.dispatchEvent(new Event('input')); } }
    });
  });
  const tabs = h('div', { class: 'cp-tabs', role: 'tablist' }, ...[['html', 'HTML'], ['css', 'CSS'], ['js', 'JS'], ['out', 'PREVIEW']].map(([k, l]) => h('button', { type: 'button', role: 'tab', 'data-k': k, onclick: () => setTab(k) }, l)));
  const frameBox = h('div', { class: 'cp-frame', style: { flex: '1', minHeight: '0', display: 'flex' } });
  const con = h('div', { class: 'cp-con', role: 'log', 'aria-label': 'Console' });
  const out = h('div', { class: 'cp-out' }, frameBox, h('div', { class: 'cp-conh' }, h('span', {}, 'CONSOLE'), h('button', { type: 'button', onclick: () => con.replaceChildren() }, 'Clear')), con);
  const tplSel = h('select', { 'aria-label': 'Start from a template', onchange: e => { const t = TPL[e.target.value]; if (!t) return; Object.assign(code, t); ['html', 'css', 'js'].forEach(k => { tas[k].value = code[k]; }); kit.save('code', code); e.target.value = ''; run(); } },
    h('option', { value: '' }, 'Templates…'), ...Object.keys(TPL).map(k => h('option', { value: k }, k)));
  const autoCb = h('input', { type: 'checkbox', checked: auto, onchange: e => { auto = e.target.checked; kit.save('auto', auto); } });
  root.append(h('div', { class: 'st-bar-top' }, kit.btn('▶ Run', () => run(), 'st-btn-pri'), h('label', { class: 'cp-auto' }, autoCb, 'Run as you type'), h('span', { class: 'st-grow' }), tplSel, kit.btn('Download', () => download())),
    h('div', { class: 'cp-main' }, h('div', { class: 'cp-ed' }, tabs, tas.html, tas.css, tas.js), out));
  new ResizeObserver(() => root.classList.toggle('narrow', root.clientWidth < 620)).observe(root);
  function setTab(k) {
    if (k === 'out') { root.classList.add('show-out'); } else { root.classList.remove('show-out'); tab = k; ['html', 'css', 'js'].forEach(n => { tas[n].hidden = n !== k; }); }
    [...tabs.children].forEach(b => b.classList.toggle('on', b.dataset.k === (k === 'out' ? 'out' : tab)));
    if (k !== 'out' && matchMedia('(pointer: fine)').matches) tas[k].focus();
  }
  const token = Math.random().toString(36).slice(2);
  let frame = null;
  /* a tiny bridge that runs first inside the sandbox: forwards console output and errors to the parent */
  const bridge = `<script>(function(){var T=${JSON.stringify(token)};function s(l,a){try{parent.postMessage({cp:T,l:l,a:[].map.call(a,function(x){try{return typeof x==='object'?JSON.stringify(x):String(x)}catch(e){return String(x)}})},'*')}catch(e){}}
['log','info','warn','error'].forEach(function(l){var o=console[l];console[l]=function(){s(l,arguments);o&&o.apply(console,arguments)}});
addEventListener('error',function(e){s('error',[e.message+(e.lineno?' (line '+e.lineno+')':'')])});addEventListener('load',function(){s('done',[])});addEventListener('unhandledrejection',function(e){s('error',['Unhandled promise: '+(e.reason&&e.reason.message||e.reason)])});})();<\/script>`;
  function doc() { return `<!DOCTYPE html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">${bridge}<style>${code.css || ''}</style></head><body>${code.html || ''}<script>${(code.js || '').replace(/<\/script/gi, '<\\/script')}\n<\/script></body></html>`; }
  function run() {
    clearTimeout(runT); con.replaceChildren(h('div', { class: 'sys' }, `Ran at ${new Date().toLocaleTimeString()}`));
    if (frame) frame.remove();
    frame = h('iframe', { title: 'Preview', sandbox: 'allow-scripts', referrerpolicy: 'no-referrer' });
    kit.save('running', 1);      // still set the next time Code Pad opens = this code never came to an end
    frame.srcdoc = doc(); frameBox.append(frame);
  }
  const onMsg = e => {
    if (!frame || e.source !== frame.contentWindow || !e.data || e.data.cp !== token) return;
    if (e.data.l === 'done') { kit.save('running', 0); return; }
    const l = e.data.l, row = h('div', { class: l === 'error' ? 'err' : l === 'warn' ? 'warn' : '' }, (l === 'error' ? '✖ ' : '› ') + (e.data.a || []).join(' '));
    con.append(row); if (con.children.length > 300) con.firstChild.remove(); con.scrollTop = con.scrollHeight;
  };
  addEventListener('message', onMsg); kit.on('destroy', () => removeEventListener('message', onMsg));
  function download() { const a = h('a', { href: URL.createObjectURL(new Blob([doc().replace(bridge, '')], { type: 'text/html' })), download: 'codepad.html' }); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 2000); }
  kit.keys(e => { if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') { run(); return true; } }, { mods: true, fields: true });
  setTab('html');
  if (kit.load('running', 0)) {   // an endless loop would freeze the page again: wait for the visitor
    auto = autoCb.checked = false;
    con.append(h('div', { class: 'warn' }, 'Your last code did not finish, so it was not started again. Fix it, then press Run.'));
  } else run();
};
