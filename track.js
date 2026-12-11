/* Visitor ping → ntfy. Owner analytics for ErrorOS.
   Fires once per browser session, only on the live site. No WiFi name / exact address:
   browsers don't expose those. Topic is visible in page source, so treat it as semi-public. */
(function () {
  try {
    var host = location.hostname || '';
    if (!/(github\.io|erroros\.pages\.dev)$/.test(host)) return;           // skip localhost / previews
    if (sessionStorage.getItem('eos_pinged')) return; // one ping per visit
    sessionStorage.setItem('eos_pinged', '1');

    var TOPIC = 'erroros-visits-953b4e7d2a9870b0';
    var nav = navigator, s = screen;
    var base = [
      'Device: ' + (nav.userAgentData && nav.userAgentData.platform || nav.platform || '?'),
      'Browser: ' + nav.userAgent,
      'Screen: ' + s.width + 'x' + s.height + ' @' + (window.devicePixelRatio || 1) + 'x',
      'Language: ' + (nav.languages ? nav.languages.join(',') : nav.language),
      'Timezone: ' + (Intl.DateTimeFormat().resolvedOptions().timeZone || '?'),
      'From: ' + (document.referrer || 'direct'),
      'Page: ' + location.href,
      'Time: ' + new Date().toString()
    ];

    function send(lines, ip) {
      fetch('https://ntfy.sh/' + TOPIC, {
        method: 'POST',
        headers: {
          'Title': 'New ErrorOS visitor' + (ip ? ' — ' + ip : ''),
          'Tags': 'eyes',
          'Priority': 'default'
        },
        body: lines.join('\n')
      }).catch(function () {});
    }

    // Look up IP + rough location (no key). If it fails, still send the rest.
    fetch('https://ipwho.is/')
      .then(function (r) { return r.json(); })
      .then(function (d) {
        if (!d || d.success === false) throw 0;
        var loc = [
          'IP: ' + d.ip,
          'Location: ' + [d.city, d.region, d.country].filter(Boolean).join(', '),
          'Postal: ' + (d.postal || '?'),
          'ISP: ' + ((d.connection && d.connection.isp) || d.connection && d.connection.org || '?'),
          'Coords: ' + d.latitude + ',' + d.longitude + '  (map: https://maps.google.com/?q=' + d.latitude + ',' + d.longitude + ')'
        ];
        send(loc.concat(base), d.ip);
      })
      .catch(function () { send(['IP: lookup blocked'].concat(base)); });
  } catch (e) {}
})();
