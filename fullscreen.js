/* ErrorOS full-screen mode: hides the browser's bars on PC and Android (Fullscreen API).
   iPhone Safari does not allow web pages to go full screen, so there we explain "Add to Home Screen",
   which opens ErrorOS as a full-screen app (see manifest.webmanifest). */
(() => {
  const d = document, root = d.documentElement;
  const canFS = !!(root.requestFullscreen || root.webkitRequestFullscreen);
  const standalone = matchMedia('(display-mode: fullscreen), (display-mode: standalone)').matches || navigator.standalone;
  const isFS = () => !!(d.fullscreenElement || d.webkitFullscreenElement);
  const enter = () => {
    const req = root.requestFullscreen ? root.requestFullscreen({ navigationUI: 'hide' }) : root.webkitRequestFullscreen();
    Promise.resolve(req).then(() => { try { screen.orientation && screen.orientation.lock && screen.orientation.lock(document.body.classList.contains('mode-phone') ? 'portrait' : 'any').catch(() => {}); } catch {} }).catch(() => tip());
  };
  const exit = () => (d.exitFullscreen ? d.exitFullscreen() : d.webkitExitFullscreen && d.webkitExitFullscreen());
  const toggle = () => { if (!canFS) return tip(); isFS() ? exit() : enter(); };
  const ICON_IN = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg>';
  const ICON_OUT = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5"/></svg>';
  let btn, tipEl, hideT;
  function tip() {
    if (tipEl) { tipEl.remove(); tipEl = null; return; }
    tipEl = d.createElement('div'); tipEl.className = 'eos-fs-tip'; tipEl.setAttribute('role', 'dialog');
    tipEl.innerHTML = '<b>Full screen on iPhone / iPad</b><p>Safari doesn’t let websites go full screen. Tap <b>Share</b> → <b>Add to Home Screen</b>, then open ErrorOS from your home screen: it runs full screen like a real app.</p><button type="button">OK</button>';
    tipEl.querySelector('button').onclick = () => { tipEl.remove(); tipEl = null; };
    d.body.append(tipEl);
  }
  function sync() {
    const on = isFS() || standalone;
    root.classList.toggle('eos-fullscreen', !!on);
    if (btn) { btn.innerHTML = isFS() ? ICON_OUT : ICON_IN; btn.setAttribute('aria-label', isFS() ? 'Exit full screen' : 'Full screen'); btn.title = (isFS() ? 'Exit full screen' : 'Full screen') + ' (Ctrl+Shift+F)'; btn.hidden = !!standalone && !canFS; }
    wake();
  }
  function wake() { if (!btn) return; btn.classList.remove('dim'); clearTimeout(hideT); hideT = setTimeout(() => btn.classList.add('dim'), 2500); }
  function init() {
    btn = d.createElement('button'); btn.type = 'button'; btn.className = 'eos-fs-btn'; btn.onclick = toggle;
    d.body.append(btn); sync();
    d.addEventListener('fullscreenchange', sync); d.addEventListener('webkitfullscreenchange', sync);
    d.addEventListener('pointermove', e => { if (e.clientY < 80 && e.clientX > innerWidth - 120) wake(); }, { passive: true });
    d.addEventListener('keydown', e => { if (e.ctrlKey && e.shiftKey && (e.key === 'F' || e.key === 'f')) { e.preventDefault(); toggle(); } });
    window.ErrorOSFullscreen = { toggle, enter, exit, supported: canFS };
  }
  d.readyState === 'loading' ? d.addEventListener('DOMContentLoaded', init) : init();
})();
