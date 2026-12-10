/* p2009 / p2011 (ALT): dark tech glow, light trails over a receding grid (original, procedural) */
vec3 image(vec2 p) {
  vec2 uv = p / R.x;
  float H = R.y / R.x;
  float y = uv.y / H;
#ifdef ALT
  vec3 k1 = hex(0x33b5ff), k2 = hex(0x1f5fff), k3 = hex(0x9fe6ff), bg0 = hex(0x01030a), bg1 = hex(0x061533);
#else
  vec3 k1 = hex(0x7dff6a), k2 = hex(0x13c98a), k3 = hex(0xd8ffb0), bg0 = hex(0x010604), bg1 = hex(0x06241c);
#endif
  vec3 c = omix(bg0, bg1, .35 * sstep(.4, .66, y) * sstep(.9, .66, y));
  // horizon glow
  float hz = .66;
  c += k2 * .3 * exp(-pow((y - hz) * 20., 2.)) * (.6 + .4 * exp(-pow((uv.x - .5) * 2.2, 2.)));
  // receding floor grid below the horizon
  if (y > hz) {
    float dz = (y - hz) * H;                    // screen distance below the horizon
    float z = .25 / dz;                          // depth
    float gx = (uv.x - .5) * z * 4., gz = z * 4.;
    vec2 gl = abs(fract(vec2(gx, gz)) - .5);
    // keep line width constant on screen: scale by depth derivative
    float px = z * z / .25 * 4. / R.x * 1.6;
    vec2 lw = vec2(px / z * 2.2, px * 1.4);
    float line = max(sstep(lw.x, 0., .5 - gl.x), sstep(lw.y, 0., .5 - gl.y));
    float fade = (1. - exp(-z * .9)) * exp(-z * .12) * sstep(.0, .02, dz);
    c += k1 * line * fade * .3;
    c += k2 * exp(-dz * 6.) * .08;
  }
#ifndef ALT
  // light trails: a few thin glowing curves converging on a point on the horizon
  vec2 vp = vec2(.62, hz * H);
  for (int i = 0; i < 5; i++) {
    float fi = float(i);
    float side = mod(fi, 2.) * 2. - 1.;
    float k = (.25 + .15 * fi) * side;
    float yc = vp.y + k * (uv.x - vp.x) * (1. + .6 * (uv.x - vp.x) * side) - .03 * fi * (uv.x - vp.x) * (uv.x - vp.x);
    float d = abs(uv.y - yc);
    float w = mix(.0012, .0026, hash11(fi * 1.3));
    float along = sstep(.0, .5, abs(uv.x - vp.x)) * .7 + .3;
    vec3 col = mix(k1, k3, hash11(fi * 7.1) * .6);
    c += col * along * (exp(-pow(d / w, 2.)) * .85 + exp(-d / (w * 9.)) * .12);
  }
  c += k3 * .6 * exp(-length((uv - vp) * vec2(1., 2.)) * 18.);
#else
  // the glowing limb of a dark sphere rising over the grid, with light streaming along it
  vec2 vp = vec2(.5, 1.25 * H);
  float rad = .95;
  float r = length(uv - vp);
  float d = r - rad;
  float lim = exp(-abs(d) / .004) * .9 + exp(-max(d, 0.) / .05) * .35 * step(0., d);
  float ang = atan(uv.x - vp.x, -(uv.y - vp.y));
  float bright = exp(-pow(ang / .55, 2.));
  c = mix(c, bg0 * .5, sstep(.002, -.002, d));                     // the sphere itself is dark
  c += mix(k2, k3, .5 * bright) * lim * (.25 + .9 * bright);
  for (int i = 0; i < 4; i++) {
    float fi = float(i);
    float dd = abs(d - .03 - fi * .028);
    float seg = sstep(.9, .2, abs(ang - .15 * sin(fi * 2.)) ) ;
    c += k1 * seg * exp(-pow(dd / .0012, 2.)) * .5 * step(0., d);
  }
  c *= mix(1., .0, sstep(.0, -.01, d) * 0.);
#endif
  // particles drifting up from the horizon
  vec2 g = floor(p / 6.);
  vec3 h = hash32(g);
  float sp = step(.993, h.x) * sstep(.25, .6, y) * sstep(.95, .6, y);
  float dd = length(fract(p / 6.) - .5);
  c += k3 * sp * sstep(.5, .1, dd) * (.3 + .7 * h.y);
#ifdef ALT
  // faint holographic scan lines
  c *= 1. - .06 * step(.5, fract(p.y / 4.));
  c += k1 * .04 * exp(-pow((y - .3) * 4., 2.));
#endif
  c = aces(c * 1.1);
  return c;
}
