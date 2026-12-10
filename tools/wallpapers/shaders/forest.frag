/* Extra: layers of pine forest fading into morning fog (original, procedural) */
float hillY(float x, float i, float base) { return base - .07 * fbm(vec2(x * 1.1 + i * 4., i), 4) - .04 * sin(x * 1.5 + i * 2.); }
// coverage (0..1) of the forest layer at this point: the hill plus conifers standing on it
float forest(vec2 uv, float i, float base, float sc) {
  float hill = hillY(uv.x, i, base);
  float aa = 1.2 / R.y;
  float cov = sstep(hill - aa, hill + aa, uv.y);
  float cell = .0075 * sc;
  float id = floor(uv.x / cell);
  for (int j = -2; j <= 2; j++) {
    float cid = id + float(j);
    vec3 h = hash32(vec2(cid, i * 17.));
    float dens = sstep(-.35, .35, fbm(vec2(cid * cell * 3. + i * 9., i * 2.), 3));
    if (h.x > .5 + .5 * dens) continue;
    float cx = (cid + .5 + (h.y - .5) * .8) * cell;
    float by = hillY(cx, i, base) + cell * .3;
    float ht = cell * 5. * (.45 + .75 * h.z);
    float wd = cell * (.7 + .3 * h.y);
    float v = (by - uv.y) / ht;                    // 0 at the foot .. 1 at the tip
    if (v < 0. || v > 1.) continue;
    float tier = fract(v * 5.5 + h.x * 3.);
    float hw = wd * (1. - v) * (.55 + .45 * tier) + aa * .5;
    cov = max(cov, sstep(aa, -aa, abs(uv.x - cx) - hw));
  }
  return cov;
}
vec3 image(vec2 p) {
  float A = R.x / R.y;
  vec2 uv = p / R.y;
  vec3 skyT = hex(0xaebfc8), skyB = hex(0xe9ede6);
  vec3 c = omix(skyT, skyB, sstep(.0, .7, uv.y));
  // a pale sun behind the fog, with faint rays
  vec2 sp = vec2(A * .5 + .2 * min(A, 1.), .2);
  float d = length(uv - sp);
  c += hex(0xfff6e0) * (.35 * exp(-d * 6.) + .15 * exp(-d * 2.));
  float ang = atan(uv.y - sp.y, uv.x - sp.x);
  c += hex(0xfff2da) * .06 * sstep(.4, 1., fbm(vec2(ang * 7., 1.), 3) * .5 + .5) * exp(-d * 1.5) * step(sp.y, uv.y);
  const int N = 5;
  for (int i = 0; i < N; i++) {
    float fi = float(i), t = fi / float(N - 1);
    float base = mix(.52, 1.02, pow(t, 1.25));
    float hl = hillY(uv.x, fi, base);
    float m = forest(uv, fi, base, mix(1., 7.5, pow(t, 1.3)));
    if (m <= 0.) continue;
    vec3 col = omix(hex(0x8aa3a3), hex(0x0c1d1a), pow(t, .8));
    // fog lies in the valleys: lower parts of each layer fade toward the fog colour
    float fog = sstep(-.06 - .1 * t, .1 + .08 * t, uv.y - hl) * (1. - t * .45);
    col = mix(col, hex(0xdfe7e3), fog * .75);
    c = mix(c, col, m);
    // a band of mist drifting in front of this layer
    float mist = exp(-pow((uv.y - base - .02) / (.05 + .03 * t), 2.)) * (.55 + .45 * fbm(vec2(uv.x * 2. + fi * 3., fi), 4));
    c = mix(c, hex(0xe4ebe8), mist * .45 * (1. - t * .7));
  }
  vec2 v = p / R - .5;
  c *= 1. - .2 * dot(v, v) * 2.;
  return c;
}
