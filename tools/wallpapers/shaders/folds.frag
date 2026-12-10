/* l2026g: smooth layered folds like stacked paper, lit softly from the top left (DARK: the same at night). Original, procedural. */
float edgeY(float x, float i) {
  return .18 + i * .15 + .1 * sin(x * (1.6 + i * .21) + i * 1.7) + .05 * sin(x * 3.1 - i * 2.3) + .018 * gnoise(vec2(x * 1.4, i * 3.));
}
vec3 image(vec2 p) {
  float A = R.x / R.y;
  vec2 uv = p / R.y;
  float x = uv.x / A * 3.2;
#ifdef DARK
  vec3 sky = hex(0x10142a), a0 = hex(0x1b2550), a1 = hex(0x2a3f8a), a2 = hex(0x3a5bb8), hi = hex(0x7fa2ff);
#else
  vec3 sky = hex(0xdce8ff), a0 = hex(0xb7cdff), a1 = hex(0x7ea6f7), a2 = hex(0x3d74e0), hi = hex(0xffffff);
#endif
  vec3 c = omix(sky, a0, sstep(-.2, 1.2, uv.y * .8 + uv.x / A * .3));
  float aa = 1.5 / R.y;
  const int N = 6;
  for (int k = 0; k < N; k++) {
    float i = float(k), t = i / float(N - 1);
    // folds lean diagonally: shift the curve with x so they sweep from bottom left to top right
    float y = edgeY(x, i) + .55 - .5 * (uv.x / A) ;
    float d = uv.y - y;
    if (d < -aa * 2.) {
      // shadow cast onto the layer behind
      c *= 1. - .18 * exp(d * 26.) * sstep(-.25, 0., d);
      continue;
    }
    float m = sstep(-aa, aa, d);
    vec3 base = omix(a0, a2, t);
    base = omix(base, a1, .35 * sin(i * 1.9) + .35);
    // soft shading across the fold: lighter near its lit edge
    float shade = exp(-d * 6.) * .5 + .5 * sstep(.6, 0., d);
    vec3 col = omix(base * .82, omix(base, hi, .22), shade);
    col += hi * .25 * exp(-d * 260.);
    c = mix(c, col, m);
  }
  vec2 v = p / R - .5;
  c *= 1. - .22 * dot(v, v);
  return c;
}
