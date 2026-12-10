/* Extra: mountains and a still lake at dawn (original, procedural) */
float prof(float x, float i, float A) {
  float c = A * .5;
  float r = ridged(vec2(x * (1.6 + i * .7) + i * 7.3, i * 3.1), 6);
  float peak = exp(-pow((x - c - (.25 - i * .3) * min(A, 1.) * (A < 1. ? .5 : 1.)) / (.35 + i * .1), 2.));
  return r * .55 + peak * (.7 - i * .15);
}
vec3 skyc(vec2 uv, float A, float hor) {
  float y = uv.y / hor;
  vec3 c = omix(hex(0x14214f), hex(0x4b5d9e), sstep(.0, .55, y));
  c = omix(c, hex(0xdc9cab), sstep(.45, .88, y));
  c = omix(c, hex(0xffcf9e), sstep(.78, 1., y));
  vec2 sp = vec2(A * .5 - .35 * min(A, 1.), hor * .93);
  float d = length((uv - sp) * vec2(1., 1.5));
  c += hex(0xffdcb0) * (.45 * exp(-d * 6.) + .2 * exp(-d * 2.));
  float cl = sstep(.3, .8, fbm(vec2(uv.x * 1.1, uv.y * 8.) + 3., 6) + .1) * sstep(.15, .4, y) * sstep(.8, .55, y);
  c = mix(c, hex(0xffb4a2), cl * .55);
  return c;
}
vec3 scene(vec2 uv, float A, float hor) {
  vec3 c = skyc(uv, A, hor);
  vec3 L = normalize(vec3(.7, .5, .5));
  for (int i = 0; i < 4; i++) {
    float fi = float(i), t = fi / 3.;
    float hgt = mix(.3, .085, t);
    float top = hor - hgt * prof(uv.x, fi, A) - .01;
    if (i == 3) top -= .012 * vnoise(vec2(uv.x * 260., 1.)) + .006 * vnoise(vec2(uv.x * 900., 2.));   // a far treeline
    float aa = 1.5 / R.y;
    float m = sstep(top - aa, top + aa, uv.y);
    if (m <= 0.) continue;
    // a 2D height field for the slopes below the ridge line
    vec2 q = vec2(uv.x * (2.2 + fi * 1.5), (uv.y - top) * (3.2 + fi * 2.)) + fi * 11.;
    float e = .01;
    float h0 = ridged(q, 5), hx = ridged(q + vec2(e, 0.), 5), hy = ridged(q + vec2(0., e), 5);
    vec3 n = normalize(vec3((h0 - hx) / e * .5, (h0 - hy) / e * .5 - .6, .6));
    float dif = clamp(dot(n, L), 0., 1.);
    vec3 far = hex(0x8f8cc2), near = hex(0x141d36);
    vec3 col = omix(far, near, t);
    col *= mix(.55 + .75 * dif, .8 + .3 * dif, t);
    col = mix(col, hex(0xffd8c8) * (.7 + .5 * dif), (1. - t) * .35 * dif);       // dawn light on the high faces
    float snow = sstep(.09, .0, uv.y - top) * sstep(.45, .75, h0 + n.y * -.3) * (1. - t) * (1. - t);
    col = mix(col, hex(0xf7eef4) * (.6 + .5 * dif), snow * .8);
    // aerial perspective and valley mist
    col = omix(col, hex(0xd7a6b8), (1. - t) * (1. - t) * .42);
    col = mix(col, hex(0xe8c6c4), .22 * exp(-(hor - uv.y) * 80.) * (1. - t * .5));
    c = mix(c, col, m);
  }
  return c;
}
vec3 image(vec2 p) {
  float A = R.x / R.y;
  vec2 uv = p / R.y;
#ifdef PHONE
  float hor = .62;
#else
  float hor = .68;
#endif
  if (uv.y < hor) return scene(uv, A, hor);
  float dz = uv.y - hor;
  float z = 1. / (dz * 6. + .02);
  float rip = fbm(vec2(uv.x * z * .4, z * 18.), 4);
  vec2 ruv = vec2(uv.x + rip * .003 * (1. + dz * 8.), hor - dz - rip * .004 * (1. + dz * 5.));
  vec3 refl = scene(ruv, A, hor);
  vec3 water = mix(refl * vec3(.82, .86, .95), hex(0x18244a), sstep(.0, .3, dz) * .6);
  float path = exp(-pow((uv.x - A * .5 + .35 * min(A, 1.)) / (.04 + dz * .45), 2.));
  water += hex(0xffd9b0) * path * sstep(.55, .9, rip * .5 + .5) * .3 * exp(-dz * 4.);
  water = mix(water, hex(0xe8c6c4), .1 * exp(-dz * 200.));
  return water;
}
