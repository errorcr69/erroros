/* ErrorOS Setup Studio: the "Bloom Harbor" painter (clear water, caustic light, cherry blossom, a seaside tram).
   Loaded by setup.js only when the live wallpaper is shown or a still is rendered. Pure canvas drawing, no assets. */
(() => {
'use strict';
if (window.ErrorOSBloom) return;
const rng = seed => () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
const mk = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; };
const BLOS = ['#fde9f0', '#fbd2e0', '#f6b6cd', '#f09dbc', '#e889ad', '#ffd9e6'];
function scene(Wd, H, hi) {
  const P = H > Wd, u = P ? Wd / 1100 : Math.min(Wd / 1920, H / 1080) * 1;
  const hz = Math.round(H * (P ? .43 : .47)), cw = Math.round(36 * u), wl = hz + cw;
  const sc = { W: Wd, H, P, u, hz, wl, cw, hi, R: rng(7) };
  sc.bg = mk(Wd, H); paintBg(sc, sc.bg.getContext('2d'));
  sc.tree = mk(Wd, H); paintTree(sc, sc.tree.getContext('2d'));
  const cs = hi ? 2 : 1; sc.caus = mk(200 * cs, 76 * cs); sc.cg = sc.caus.getContext('2d'); sc.cimg = sc.cg.createImageData(sc.caus.width, sc.caus.height);
  const R = rng(99); sc.st = Array.from({ length: 26 }, () => ({ x: R(), y: Math.pow(R(), 1.8), w: 20 + R() * 70, ph: R() * 6.3 }));
  sc.petals = Array.from({ length: P ? 30 : 40 }, () => spawn(sc, R, true)); sc.rip = [];
  for (let i = 0; i < 4; i++) sc.rip.push({ x: (.4 + R() * .55) * Wd, y: wl + (.25 + R() * .6) * (H - wl), age: R() * 3, life: 4 });
  return sc;
}
function spawn(sc, R, any) {
  const { W: Wd, H, wl } = sc, fromTree = R() < .7;
  return { x: fromTree ? (.04 + R() * .42) * Wd : R() * Wd, y: any ? R() * H : fromTree ? (.1 + R() * .3) * H : -10, vx: (8 + R() * 22) * sc.u, vy: (16 + R() * 26) * sc.u,
    ty: wl + (.08 + R() * .9) * (H - wl), rot: R() * 6.3, vr: (R() - .5) * 2.4, s: (3.2 + R() * 3.4) * sc.u, ph: R() * 6.3, fl: any && R() < .35 ? 1 : 0, age: R() * 6 };
}
function cloud(g, x, y, w, R) {
  for (let pass = 0; pass < 3; pass++) for (let i = 0; i < 14; i++) {
    const f = i / 13 - .5, r = w * (.1 + R() * .1) * (1 - Math.abs(f) * 1.1) + w * .03, cx = x + f * w + (R() - .5) * w * .08, cy = y - r * (pass === 2 ? .7 : .3) + (pass ? 0 : r * .35);
    const gr = g.createRadialGradient(cx, cy, 0, cx, cy, r);
    if (pass) { gr.addColorStop(0, `rgba(255,255,255,${pass === 2 ? .7 : .55})`); gr.addColorStop(.55, 'rgba(255,255,255,.3)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); }
    else { gr.addColorStop(0, 'rgba(150,180,214,.28)'); gr.addColorStop(1, 'rgba(150,180,214,0)'); }
    g.fillStyle = gr; g.beginPath(); g.arc(cx, cy, r, 0, 7); g.fill();
  }
}
function ridge(g, x0, x1, base, ht, col, seed) {
  g.beginPath(); g.moveTo(x0, base);
  for (let i = 0; i <= 40; i++) { const f = i / 40, x = x0 + (x1 - x0) * f; const e = Math.sin(f * Math.PI); g.lineTo(x, base - ht * e * (.75 + .25 * Math.sin(f * 9 + seed) * Math.sin(f * 4.3 + seed * 2))); }
  g.lineTo(x1, base); g.closePath(); g.fillStyle = col; g.fill();
}
function paintBg(sc, g) {
  const { W: Wd, H, hz, wl, cw, u } = sc, R = rng(3);
  let gr = g.createLinearGradient(0, 0, 0, hz); gr.addColorStop(0, '#62b7e4'); gr.addColorStop(.5, '#a9ddf0'); gr.addColorStop(1, '#f7efe3');
  g.fillStyle = gr; g.fillRect(0, 0, Wd, hz + 2);
  const sx = Wd * .78, sy = hz * .22; gr = g.createRadialGradient(sx, sy, 0, sx, sy, Wd * .5); gr.addColorStop(0, 'rgba(255,250,232,.85)'); gr.addColorStop(.25, 'rgba(255,246,225,.35)'); gr.addColorStop(1, 'rgba(255,246,225,0)');
  g.fillStyle = gr; g.fillRect(0, 0, Wd, hz);
  for (let i = 0; i < 7; i++) { const y = hz * (.12 + R() * .55); cloud(g, R() * Wd, y, (160 + R() * 260) * u * (.5 + y / hz), R); }
  ridge(g, -.06 * Wd, .46 * Wd, hz, 70 * u, 'rgba(150,170,208,.75)', 1);
  ridge(g, .6 * Wd, 1.08 * Wd, hz, 96 * u, 'rgba(136,158,200,.8)', 4);
  ridge(g, .8 * Wd, 1.04 * Wd, hz, 46 * u, 'rgba(112,140,170,.85)', 7);
  const lx = Wd * .9, ly = hz - 40 * u;   // a little white lighthouse on the far headland
  g.fillStyle = '#f4f1ea'; g.beginPath(); g.moveTo(lx - 7 * u, ly + 30 * u); g.lineTo(lx - 4.5 * u, ly - 8 * u); g.lineTo(lx + 4.5 * u, ly - 8 * u); g.lineTo(lx + 7 * u, ly + 30 * u); g.fill();
  g.fillStyle = '#e07c6c'; g.fillRect(lx - 5 * u, ly - 14 * u, 10 * u, 6 * u); g.fillRect(lx - 6 * u, ly + 6 * u, 12 * u, 4 * u);
  gr = g.createLinearGradient(0, hz - 120 * u, 0, hz); gr.addColorStop(0, 'rgba(247,239,227,0)'); gr.addColorStop(1, 'rgba(247,239,227,.55)'); g.fillStyle = gr; g.fillRect(0, hz - 120 * u, Wd, 120 * u);
  // water: sandy floor and pebbles first, then the tint gets deeper toward the horizon
  gr = g.createLinearGradient(0, wl, 0, H); gr.addColorStop(0, '#9fd4d2'); gr.addColorStop(1, '#eadfc4'); g.fillStyle = gr; g.fillRect(0, wl, Wd, H - wl);
  const PB = ['#cdb896', '#b9c7b2', '#e8dcc6', '#9cb8b6', '#d8c3a5'];
  for (let i = 0; i < 170; i++) {
    const v = Math.pow(R(), .6), y = wl + (.35 + v * .65) * (H - wl), s = (3 + R() * 9) * u * (.3 + v * 1.4), x = R() * Wd;
    g.fillStyle = PB[(R() * 5) | 0]; g.globalAlpha = .25 + v * .3; g.beginPath(); g.ellipse(x, y, s, s * .42, 0, 0, 7); g.fill();
  }
  for (let i = 0; i < 9; i++) {   // soft sand ridges
    const y = wl + (.45 + i * .06) * (H - wl); g.strokeStyle = 'rgba(255,250,235,.18)'; g.lineWidth = (2 + i) * u; g.beginPath();
    for (let x = 0; x <= Wd; x += Wd / 24) g.lineTo(x, y + Math.sin(x / Wd * 9 + i * 1.7) * 6 * u * (1 + i * .2)); g.stroke();
  }
  g.globalAlpha = 1;
  gr = g.createLinearGradient(0, wl, 0, H); gr.addColorStop(0, 'rgba(40,140,180,1)'); gr.addColorStop(.18, 'rgba(46,168,196,.92)'); gr.addColorStop(.5, 'rgba(64,196,206,.62)'); gr.addColorStop(1, 'rgba(110,226,214,.3)');
  g.fillStyle = gr; g.fillRect(0, wl, Wd, H - wl);
  gr = g.createLinearGradient(0, wl, 0, wl + (H - wl) * .25); gr.addColorStop(0, 'rgba(220,242,246,.5)'); gr.addColorStop(1, 'rgba(220,242,246,0)'); g.fillStyle = gr; g.fillRect(0, wl, Wd, (H - wl) * .25);
  gr = g.createLinearGradient(0, wl, 0, wl + cw * 1.2); gr.addColorStop(0, 'rgba(30,70,90,.32)'); gr.addColorStop(1, 'rgba(30,70,90,0)'); g.fillStyle = gr; g.fillRect(0, wl, Wd, cw * 1.2);
  // the causeway: sea wall, rails, poles, wires and a small stop with a shelter
  g.fillStyle = '#efe6d3'; g.fillRect(0, hz - 3 * u, Wd, 9 * u);
  gr = g.createLinearGradient(0, hz + 6 * u, 0, wl); gr.addColorStop(0, '#cfc4b0'); gr.addColorStop(1, '#a99f8c'); g.fillStyle = gr; g.fillRect(0, hz + 6 * u, Wd, cw - 6 * u);
  g.fillStyle = 'rgba(255,255,255,.18)'; for (let x = 0; x < Wd; x += 58 * u) g.fillRect(x, hz + 8 * u, 1.5 * u, cw - 10 * u);
  g.fillStyle = 'rgba(40,60,70,.35)'; g.fillRect(0, wl - 2 * u, Wd, 2 * u);
  g.fillStyle = '#6a6f74'; g.fillRect(0, hz - 4 * u, Wd, 1.6 * u);
  const st = Wd * (sc.P ? .56 : .6);
  g.fillStyle = '#ddd3bf'; g.fillRect(st - 90 * u, hz - 9 * u, 180 * u, 7 * u);
  g.fillStyle = '#5d6670'; [-70, 70].forEach(o => g.fillRect(st + o * u, hz - 52 * u, 3 * u, 44 * u));
  g.fillStyle = '#3f8f8a'; g.beginPath(); g.moveTo(st - 86 * u, hz - 50 * u); g.lineTo(st + 86 * u, hz - 56 * u); g.lineTo(st + 86 * u, hz - 49 * u); g.lineTo(st - 86 * u, hz - 44 * u); g.fill();
  g.fillStyle = '#a2775a'; g.fillRect(st - 30 * u, hz - 21 * u, 60 * u, 4 * u);
  sc.poleY = hz - 112 * u; sc.poles = [];
  for (let x = Wd * .03; x < Wd + 10; x += Wd / (sc.P ? 3.2 : 6.5)) sc.poles.push(x);
  g.strokeStyle = 'rgba(70,80,92,.75)'; g.lineWidth = 1.2 * u;
  [0, 9].forEach(o => { g.beginPath(); sc.poles.forEach((x, i) => { const y = sc.poleY + o * u; if (!i) g.moveTo(x, y); else { const px = sc.poles[i - 1]; g.quadraticCurveTo((px + x) / 2, y + 7 * u, x, y); } }); g.stroke(); });
  g.fillStyle = '#58616b'; sc.poles.forEach(x => { g.fillRect(x - 2 * u, sc.poleY - 6 * u, 4 * u, hz - sc.poleY + 2 * u); g.fillRect(x - 2 * u, sc.poleY - 2 * u, 26 * u, 3 * u); });
}
function branch(g, x0, y0, cx, cy, x1, y1, w0, w1) {
  for (let i = 0; i < 14; i++) {
    const a = i / 14, b = (i + 1) / 14, p = t => [(1 - t) * (1 - t) * x0 + 2 * (1 - t) * t * cx + t * t * x1, (1 - t) * (1 - t) * y0 + 2 * (1 - t) * t * cy + t * t * y1];
    const [ax, ay] = p(a), [bx, by] = p(b); g.lineWidth = w0 + (w1 - w0) * a; g.beginPath(); g.moveTo(ax, ay); g.lineTo(bx, by); g.stroke();
  }
}
function paintTree(sc, g) {
  const { W: Wd, H, u, P } = sc, R = rng(5), VW = P ? Wd * 1.7 : Wd, VH = P ? VW * .5625 : H, wl2 = H * (P ? .79 : .77);
  const X = f => f * VW, Y = f => wl2 - (.77 - f) * VH, x1 = X(.35);
  const top = f => wl2 - (62 + Math.sin(f * Math.PI) * 40 + Math.sin(f * 11 + 1) * 5 + Math.sin(f * 4.7) * 8 - f * f * 66) * u;
  // the part under water: soft rocks that fade into the teal
  for (let i = 0; i < 16; i++) {
    const x = R() * x1 * 1.05, y = wl2 + (12 + R() * 70) * u, rx = (40 + R() * 70) * u, ry = (16 + R() * 26) * u;
    const gr = g.createRadialGradient(x, y, 0, x, y, rx); gr.addColorStop(0, 'rgba(70,120,118,.55)'); gr.addColorStop(1, 'rgba(70,120,118,0)');
    g.fillStyle = gr; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 7); g.fill();
  }
  // the grassy mound
  g.beginPath(); g.moveTo(-20, wl2 + 8 * u);
  for (let i = 0; i <= 30; i++) { const f = i / 30; g.lineTo(-20 + f * (x1 + 20), top(f)); }
  g.quadraticCurveTo(x1 + 26 * u, wl2 - 6 * u, x1 + 10 * u, wl2 + 6 * u); g.lineTo(-20, wl2 + 10 * u); g.closePath();
  let gr = g.createLinearGradient(0, top(.5) - 10 * u, 0, wl2 + 8 * u); gr.addColorStop(0, '#86ad62'); gr.addColorStop(.35, '#6f9356'); gr.addColorStop(.7, '#5d7259'); gr.addColorStop(1, '#4e5f5b');
  g.fillStyle = gr; g.fill();
  // boulders along the waterline
  for (let i = 0; i < 14; i++) {
    const f = R(), x = -10 + f * x1, big = i < 3, y = wl2 - (big ? 14 + R() * 14 : R() * 8) * u, rx = (big ? 34 + R() * 20 : 12 + R() * 22) * u, ry = (big ? 22 + R() * 10 : 8 + R() * 10) * u;
    gr = g.createLinearGradient(x - rx, y - ry, x + rx * .5, y + ry); gr.addColorStop(0, '#b3b9b0'); gr.addColorStop(.45, '#868f88'); gr.addColorStop(1, '#4f5a58');
    g.fillStyle = gr; g.beginPath(); g.ellipse(x, y, rx, ry, (R() - .5) * .4, 0, 7); g.fill();
  }
  // moss and grass tufts on top
  for (let i = 0; i < 110; i++) {
    const f = R(), x = -10 + f * x1, y = top(f) + R() * 16 * u;
    g.fillStyle = ['#9cc873', '#7fb15e', '#b5d98a', '#6c9a52'][i % 4]; g.globalAlpha = .85;
    g.beginPath(); g.ellipse(x, y, (5 + R() * 13) * u, (2.5 + R() * 4) * u, 0, 0, 7); g.fill();
  }
  g.globalAlpha = 1;
  // foam where the rocks meet the water
  g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 2 * u; g.beginPath();
  for (let i = 0; i <= 40; i++) { const f = i / 40, x = -10 + f * (x1 + 24 * u), y = wl2 + 8 * u + Math.sin(f * 37) * 2.5 * u; i ? g.lineTo(x, y) : g.moveTo(x, y); }
  g.stroke();
  // trunk and branches
  const tx = X(.13), ty = top(.37) + 6 * u;
  g.lineCap = 'round';
  const wood = (fn) => { g.strokeStyle = '#3f3036'; fn(1); g.strokeStyle = 'rgba(150,118,120,.5)'; fn(.32); };
  const B = [[tx, ty, tx - 34 * u, Y(.55), X(.175), Y(.38), 46, 24], [X(.175), Y(.38), X(.235), Y(.27), X(.33), Y(.21), 24, 8], [X(.175), Y(.38), X(.3), Y(.35), X(.45), Y(.44), 20, 6],
    [X(.175), Y(.38), X(.11), Y(.28), X(.05), Y(.2), 18, 6], [X(.175), Y(.38), X(.2), Y(.22), X(.18), Y(.1), 18, 5], [X(.3), Y(.37), X(.37), Y(.36), X(.41), Y(.52), 9, 3],
    [X(.22), Y(.27), X(.27), Y(.16), X(.3), Y(.08), 9, 3], [X(.1), Y(.3), X(.03), Y(.33), X(-.01), Y(.36), 9, 3]];
  wood(k => B.forEach(f => branch(g, f[0] + (k < 1 ? -f[6] * u * .2 : 0), f[1], f[2], f[3], f[4], f[5], f[6] * u * k, f[7] * u * k)));
  // blossom: soft shade blobs for volume, then petals in three tones, then light specks
  const CL = [[.33, .2, 1.1], [.26, .27, 1], [.4, .3, .8], [.46, .41, .7], [.06, .19, .9], [.12, .25, .8], [.19, .1, 1], [.2, .2, 1.15], [.41, .5, .55], [.31, .35, .75], [.01, .31, .6], [.28, .11, .8], [.11, .12, .7]];
  CL.forEach(([cx, cy, k]) => {
    for (let i = 0; i < 9; i++) {
      const a = R() * 6.3, d = R() * 70 * u * k, x = X(cx) + Math.cos(a) * d * 1.3, y = Y(cy) + Math.sin(a) * d * .7 + 14 * u, r = (50 + R() * 40) * u * k;
      const sg = g.createRadialGradient(x, y, 0, x, y, r); sg.addColorStop(0, 'rgba(214,106,150,.55)'); sg.addColorStop(1, 'rgba(214,106,150,0)');
      g.fillStyle = sg; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
    }
  });
  for (let pass = 0; pass < 3; pass++) CL.forEach(([cx, cy, k]) => {
    const n = [150, 130, 70][pass] * k;
    for (let i = 0; i < n; i++) {
      const a = R() * 6.3, d = Math.sqrt(R()) * 96 * u * k, x = X(cx) + Math.cos(a) * d * 1.3 + (pass === 2 ? 10 * u : 0), y = Y(cy) + Math.sin(a) * d * .78 - (pass === 2 ? 12 * u : pass === 0 ? -8 * u : 0);
      const r = [4 + R() * 9, 3 + R() * 7, 2 + R() * 5][pass] * u;
      g.fillStyle = pass === 0 ? BLOS[3 + ((R() * 3) | 0) % 3] : pass === 1 ? BLOS[1 + ((R() * 3) | 0)] : BLOS[(R() * 2) | 0];
      g.globalAlpha = [.9, .85, .9][pass];
      g.beginPath(); g.ellipse(x, y, r, r * (.75 + R() * .3), R() * 3, 0, 7); g.fill();
    }
  });
  g.globalAlpha = 1; g.fillStyle = '#fffafc';
  for (let i = 0; i < 260; i++) { const c = CL[(R() * CL.length) | 0], a = R() * 6.3, d = Math.sqrt(R()) * 90 * u * c[2]; g.globalAlpha = .7; g.beginPath(); g.arc(X(c[0]) + Math.cos(a) * d * 1.3 + 8 * u, Y(c[1]) + Math.sin(a) * d * .7 - 14 * u, 1.3 * u, 0, 7); g.fill(); }
  g.globalAlpha = 1;
  for (let i = 0; i < 50; i++) { const f = R(); g.fillStyle = BLOS[(R() * 3) | 0]; g.beginPath(); g.ellipse(-10 + f * x1, top(f) + R() * 12 * u, 3 * u, 1.8 * u, R() * 3, 0, 7); g.fill(); }
}
function tram(g, sc, x, flip) {
  const { u, hz, wl } = sc, L = 128 * u, h = 44 * u, base = hz - 4 * u;
  g.save();
  if (flip) { g.translate(0, 2 * wl); g.scale(1, -1); g.globalAlpha = .14; }
  for (let c = 0; c < 2; c++) {
    const x0 = x + c * (L + 8 * u), y0 = base - h;
    g.fillStyle = '#2f3438'; g.fillRect(x0 + 16 * u, base - 4 * u, L - 32 * u, 5 * u);
    g.fillStyle = '#f6eedc'; g.beginPath(); g.roundRect ? g.roundRect(x0, y0, L, h, [12 * u, 12 * u, 3 * u, 3 * u]) : g.rect(x0, y0, L, h); g.fill();
    g.fillStyle = '#3d9a8d'; g.fillRect(x0, y0 + h * .58, L, h * .42 - 3 * u);
    g.fillStyle = '#e88f7e'; g.fillRect(x0, y0 + h * .54, L, 2 * u);
    for (let i = 0; i < 6; i++) {
      const wx = x0 + 10 * u + i * 19 * u; const gr = g.createLinearGradient(wx, y0, wx + 14 * u, y0 + h * .4);
      gr.addColorStop(0, '#9fd2e6'); gr.addColorStop(.45, '#2f5470'); gr.addColorStop(1, '#253f55'); g.fillStyle = gr; g.fillRect(wx, y0 + 7 * u, 14 * u, h * .38);
    }
    g.fillStyle = '#8b9299'; g.fillRect(x0 + 10 * u, y0 - 4 * u, L - 20 * u, 4 * u);
    if (!flip && c === 0) {
      g.strokeStyle = '#3c434a'; g.lineWidth = 1.4 * u; const px = x0 + L * .45, top = sc.poleY + 9 * u;
      g.beginPath(); g.moveTo(px - 10 * u, y0 - 4 * u); g.lineTo(px + 6 * u, (y0 + top) / 2); g.lineTo(px - 4 * u, top); g.moveTo(px - 14 * u, top); g.lineTo(px + 8 * u, top); g.stroke();
      g.fillStyle = '#ffe9a6'; g.beginPath(); g.arc(x0 + 5 * u, y0 + h * .72, 2.6 * u, 0, 7); g.fill();
    }
  }
  g.restore();
}
function tramX(sc, t) {
  const { W: Wd, u } = sc, L = 264 * u, stop = Wd * (sc.P ? .56 : .6) - L / 2, p = t % 52;
  if (p < 13) { const k = p / 13; return Wd + 20 * u + (stop - Wd - 20 * u) * (1 - Math.pow(1 - k, 3)); }
  if (p < 20) return stop;
  if (p < 33) { const k = (p - 20) / 13; return stop + (-L - 30 * u - stop) * k * k * k; }
  return null;
}
function caustics(sc, t) {
  const c = sc.caus, w = c.width, h = c.height, d = sc.cimg.data;
  for (let y = 0; y < h; y++) {
    const v = y / (h - 1), z = 1 / (.14 + v * .86), fade = Math.min(1, v * 1.7) * .95, wy = z * 6.4;
    for (let x = 0; x < w; x++) {
      const wx = (x / w - .5) * z * 11;
      const a = Math.sin(wx * 1.9 + Math.sin(wy * 1.4 + t * .8) * 1.3 + t * .55);
      const b = Math.sin(wy * 2.1 + Math.sin(wx * 1.2 - t * .65) * 1.4 - t * .45);
      const cc = Math.sin((wx - wy) * 1.25 + t * .4);
      let n = 1 - Math.abs(a + b + cc * .6) * .62; n = n > 0 ? n * n * n * n : 0;
      const i = (y * w + x) * 4; d[i] = 235; d[i + 1] = 255; d[i + 2] = 250; d[i + 3] = n * fade * 255;
    }
  }
  sc.cg.putImageData(sc.cimg, 0, 0);
}
function petal(g, p, sc) {
  g.save(); g.translate(p.x, p.y); g.rotate(p.rot);
  const s = p.s, sy = p.fl ? .42 : .62 * (0.6 + .4 * Math.abs(Math.cos(p.rot * 1.7)));
  g.fillStyle = p.fl ? 'rgba(250,200,218,.9)' : '#f7bfd3'; g.beginPath(); g.ellipse(0, 0, s, s * sy, 0, 0, 7); g.fill();
  g.fillStyle = 'rgba(255,236,243,.85)'; g.beginPath(); g.ellipse(-s * .25, -s * .1 * sy, s * .5, s * sy * .45, 0, 0, 7); g.fill();
  g.restore(); void sc;
}
function frame(sc, g, t, dt) {
  const { W: Wd, H, wl, u } = sc;
  g.drawImage(sc.bg, 0, 0);
  const tx = tramX(sc, t);
  if (tx !== null) { g.save(); g.beginPath(); g.rect(0, wl, Wd, H - wl); g.clip(); tram(g, sc, tx, true); g.restore(); tram(g, sc, tx, false); }
  // caustic light on the floor, stronger near the viewer
  caustics(sc, t);
  const cy = wl + (H - wl) * .12;
  g.globalCompositeOperation = 'lighter'; g.globalAlpha = .38; g.drawImage(sc.caus, 0, cy, Wd, H - cy); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  // glints on the far water
  sc.st.forEach(s => {
    const y = wl + 4 * u + s.y * (H - wl) * .32, k = .25 + s.y * 1.6, a = .5 * (.5 + .5 * Math.sin(t * 1.3 + s.ph));
    const x = ((s.x * Wd + t * 6 * u * k) % (Wd + 100)) - 50;
    g.fillStyle = `rgba(255,255,255,${(a * (1 - s.y * .6)).toFixed(3)})`; g.fillRect(x, y, s.w * u * k, 1.4 * u * k);
  });
  // ripples
  sc.rip = sc.rip.filter(r => (r.age += dt) < r.life);
  sc.rip.forEach(r => {
    const v = (r.y - wl) / (H - wl), k = r.age / r.life, rx = (8 + k * 70) * u * (.4 + v * 1.3);
    g.strokeStyle = `rgba(255,255,255,${(.55 * (1 - k)).toFixed(3)})`; g.lineWidth = 1.4 * u * (.5 + v);
    g.beginPath(); g.ellipse(r.x, r.y, rx, rx * (.16 + v * .2), 0, 0, 7); g.stroke();
    if (k > .25) { const r2 = rx * .6; g.globalAlpha = .6 * (1 - k); g.beginPath(); g.ellipse(r.x, r.y, r2, r2 * (.16 + v * .2), 0, 0, 7); g.stroke(); g.globalAlpha = 1; }
  });
  g.drawImage(sc.tree, 0, 0);
  // petals: fall with a little flutter, land, float, fade, come back
  const R = sc.R;
  sc.petals.forEach((p, i) => {
    if (!p.fl) {
      p.age += dt; p.x += (p.vx + Math.sin(t * 1.6 + p.ph) * 18 * u) * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
      if (p.y >= p.ty) { p.fl = 1; p.y = p.ty; p.age = 0; if (sc.rip.length < 10 && R() < .6) sc.rip.push({ x: p.x, y: p.y, age: 0, life: 3.2 + R() * 1.5 }); }
      if (p.x > Wd + 20) p.x = -10;
    } else {
      p.age += dt; p.x -= 3 * u * dt; p.y += Math.sin(t + p.ph) * .05 * u;
      if (p.age > 9) { sc.petals[i] = spawn(sc, R, false); return; }
    }
    g.globalAlpha = p.fl ? Math.max(0, Math.min(1, (9 - p.age) / 3)) : 1; petal(g, p, sc); g.globalAlpha = 1;
  });
  if (sc.rip.length < 3 && R() < dt * .4) sc.rip.push({ x: R() * Wd, y: wl + (.15 + R() * .8) * (H - wl), age: 0, life: 4 });
}
/* one static render, used for the still images and for perf-lite / reduced motion */
function render(canvas, w, h, o = {}) {
  canvas.width = w; canvas.height = h;
  const sc = scene(w, h, o.hi !== false), g = canvas.getContext('2d'), t = o.t == null ? 15.5 : o.t;
  for (let i = 0; i < 4; i++) frame(sc, g, t - .3 + i * .1, .1);
  return canvas;
}
window.ErrorOSBloom = { scene, frame, render };
})();
