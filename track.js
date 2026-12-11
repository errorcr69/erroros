/* Visitor ping for the site owner. Fires once per browser session, only on the live site.
   It goes to the owner's front-door Worker, which adds the rough location (from Cloudflare) and forwards it
   to a private alert channel. Nothing secret lives in this public file. */
(function () {
  try {
    var host = location.hostname || '';
    if (!/(github\.io|erroros\.pages\.dev)$/.test(host)) return;   // skip localhost / previews
    if (sessionStorage.getItem('eos_pinged')) return;              // one ping per visit
    sessionStorage.setItem('eos_pinged', '1');
    var nav = navigator, s = screen;
    var lines = [
      'Device: ' + (nav.userAgentData && nav.userAgentData.platform || nav.platform || '?'),
      'Browser: ' + nav.userAgent,
      'Screen: ' + s.width + 'x' + s.height + ' @' + (window.devicePixelRatio || 1) + 'x',
      'Language: ' + (nav.languages ? nav.languages.join(',') : nav.language),
      'Timezone: ' + (Intl.DateTimeFormat().resolvedOptions().timeZone || '?'),
      'From: ' + (document.referrer || 'direct'),
      'Page: ' + location.origin + location.pathname,
      'Time: ' + new Date().toString()
    ];
    fetch('https://errordownloads.uhackederror.workers.dev/__v', {
      method: 'POST', body: lines.join('\n'), headers: { 'content-type': 'text/plain' },
      keepalive: true, credentials: 'omit'
    }).catch(function () {});
  } catch (e) {}
})();
