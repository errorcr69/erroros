/* o2026 "Aura": a glowing dusk over layered, glossy hills; the two nearest hills are the foreground that the
   lock clock hides behind (FG: output only that foreground as a white mask). Original, procedural. */
float ridge(float x, float i) {
  return .5 + .5 * sin(x * (2.1 + i * .6) + i * 1.7) * .6 + .25 * sin(x * (4.3 + i) + i * 4.1) + .06 * gnoise(vec2(x * 2.5, i * 3.));
}
float hillY(int i, float x, float A) {
  float fi = float(i);
  float u = x / A;
  if (i == 3) return .335 + .25 * pow(sstep(.0, 1.08, u), 1.25) - .012 * sin(u * 9. + .4) + .004 * gnoise(vec2(x * 6., 2.));   /* near hill: high on the left, sweeping down */
  if (i == 4) return .74 + .035 * sin(u * 5.5 + 1.2) - .05 * u;                                          /* the nearest, lower */
  return mix(.49, .55, fi / 2.) - mix(.03, .045, fi / 2.) * ridge(x * 1.4, fi);
}
vec3 image(vec2 p) {
  float A = R.x / R.y, aa = 1.6 / R.y;
  vec2 uv = p / R.y;
  float x = uv.x;
  vec3 c = omix(hex(0x170f3d), hex(0x5a2f98), sstep(.0, .3, uv.y));
  c = omix(c, hex(0xe0508a), sstep(.2, .42, uv.y));
  c = omix(c, hex(0xff9a62), sstep(.36, .52, uv.y));
  vec2 sun = vec2(A * .74, .445);
  float ds = length((uv - sun) * vec2(1., 1.));
  vec3 sunC = omix(hex(0xfff6dc), hex(0xffa860), sstep(sun.y - .07, sun.y + .07, uv.y));
  c = mix(c, sunC * 1.1, sstep(.071, .068, ds));
  c += hex(0xffd2a8) * (.42 * exp(-ds * 13.) + .07 * exp(-ds * 4.5));
  /* soft aura bands */
  c = omix(c, hex(0xff9bb3), .18 * exp(-pow((uv.y - .33 - .04 * sin(x * 9.)) / .04, 2.)));
  vec2 g = floor(p / 2.5);
  c += vec3(step(.997, hash12(g)) * hash12(g + 3.1)) * sstep(.25, .0, uv.y) * .6;
  float fg = 0.;
  vec3 far = hex(0xf6a0b4), mid = hex(0xb04f92), nearL = hex(0x8a3486), nearS = hex(0x210c3c);
  for (int i = 0; i < 5; i++) {
    float fi = float(i), t = fi / 4.;
    float y = hillY(i, x, A);
    if (uv.y < y - aa) continue;
    float m = sstep(-aa, aa, uv.y - y);
    float depth = uv.y - y;
    float e = .002, sl = (hillY(i, x + e, A) - hillY(i, x - e, A)) / (2. * e);
    float lit = sstep(.9, -1.1, sl + (x - sun.x) * .4);     /* faces toward the sun catch light */
    vec3 L = omix(far, nearL, t) * (1.25 - .2 * t), S = omix(mid, nearS, t);
    vec3 col = omix(S, L, lit * .8 + .2);
    col = omix(col, S * .7, sstep(0., .35, depth));          /* deeper = darker */
    col += hex(0xffc9a0) * (.5 - .3 * t) * exp(-depth * 260.) * (lit * .7 + .3);   /* a warm rim on the crest */
    col += hex(0xffd6b0) * .1 * exp(-pow(length(vec2(x - sun.x, depth * 2.)) / .25, 2.)) * (1. - t);
    col = omix(col, hex(0xffb38a), (1. - t) * .35 * exp(-depth * 18.));   /* haze */
    c = mix(c, col, m);
    if (i >= 3) fg = max(fg, m);
  }
  vec2 v = p / R - .5;
  c *= 1. - .12 * dot(v, v) * 2.;
#ifdef FG
  return vec3(fg);
#endif
  return c;
}
