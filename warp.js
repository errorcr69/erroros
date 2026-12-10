/* Time-travel warp: a short hyperspace tunnel shown when you pick an era.
   Canvas 2D only, runs ~0.85s, then fades over the boot screen. Skipped for reduced motion. */
(function () {
  function warp(era) {
    return new Promise(done => {
      const dpr = Math.min(devicePixelRatio || 1, 1.5);
      const W = innerWidth, H = innerHeight;
      const c = document.createElement('canvas');
      c.className = 'eos-warp'; c.width = W * dpr; c.height = H * dpr;
      const label = document.createElement('div');
      label.className = 'eos-warp-label';
      const sm = document.createElement('small'), yr = document.createElement('b'), nm = document.createElement('span');
      sm.textContent = 'Travelling to'; yr.textContent = era.year; nm.textContent = era.name; label.append(sm, yr, nm);
      document.body.append(c, label);
      const x = c.getContext('2d', { alpha: false }); x.scale(dpr, dpr);
      const cx = W / 2, cy = H / 2, R = Math.hypot(W, H) / 2;
      const hue = { desk: 220, phone: 280 }[era.kind] || 230;
      const N = W * H > 900000 ? 420 : 260;
      const stars = Array.from({ length: N }, () => ({ a: Math.random() * Math.PI * 2, d: Math.random() * R * .9 + 4, s: Math.random() * .6 + .4, h: hue + (Math.random() * 80 - 40) }));
      const T = 850; let t0 = 0, handed = false;
      const frame = now => {
        if (!t0) t0 = now;
        const p = Math.min(1, (now - t0) / T);
        const v = 2 + 60 * p * p;                     // speed builds up
        x.fillStyle = 'rgba(5,6,16,' + (p < .1 ? 1 : .35) + ')'; x.fillRect(0, 0, W, H);
        x.lineCap = 'round';
        for (const s of stars) {
          const d0 = s.d; s.d += v * s.s * (s.d / R + .15);
          if (s.d > R) { s.d = Math.random() * 30 + 4; continue; }
          const ca = Math.cos(s.a), sa = Math.sin(s.a);
          x.strokeStyle = 'hsla(' + s.h + ',90%,' + (60 + 30 * p) + '%,' + Math.min(1, .25 + s.d / R) + ')';
          x.lineWidth = .6 + 2.2 * (s.d / R);
          x.beginPath(); x.moveTo(cx + ca * d0, cy + sa * d0); x.lineTo(cx + ca * s.d, cy + sa * s.d); x.stroke();
        }
        if (p > .85) { x.fillStyle = 'rgba(200,215,255,' + ((p - .85) / .15) * .25 + ')'; x.fillRect(0, 0, W, H); }
        if (p < 1) return requestAnimationFrame(frame);
        if (!handed) { handed = true; done(); }
        c.classList.add('out'); label.classList.add('out');
        setTimeout(() => { c.remove(); label.remove(); }, 500);
      };
      requestAnimationFrame(frame);
    });
  }
  window.ErrorOSWarp = warp;
})();
