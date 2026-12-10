/* m2020: layered desert dunes at sunset (DARK: the same dunes under a moonlit night). Original, procedural. */
float crest(float x, float i) {
  float f = 1.35 + i * .5, ph = i * 1.93 + .7;
  float a = x * f + ph + .25 * sin(x * f * .43 + i * 3.);
  float s = sin(a + .55 * sin(a));               // skewed: long windward slope, steep lee side
  float r = 1. - pow(abs(s), 1.08);
  return r * (.55 + .45 * sin(x * 1.3 + i * 2.1)) + .08 * gnoise(vec2(x * 3., i * 7.));
}
vec3 image(vec2 p) {
  float A = R.x / R.y;
  vec2 uv = p / R.y;
  float x = uv.x / A * 1.6;
#ifdef DARK
  vec3 skyT = hex(0x070a24), skyM = hex(0x1a1f55), skyH = hex(0x3b3a7e);
  vec3 litF = hex(0x8a8fd0), shF = hex(0x4b4c8f), litN = hex(0x3c4694), shN = hex(0x15173d);
  vec2 sun = vec2(A * .28, .2);
#else
  vec3 skyT = hex(0x5468c4), skyM = hex(0xc88fb0), skyH = hex(0xffd2a6);
  vec3 litF = hex(0xf5c1a0), shF = hex(0xc6899f), litN = hex(0xe8854e), shN = hex(0x5b2c5e);
  vec2 sun = vec2(A * .7, .5);
#endif
  vec3 c = omix(skyT, skyM, sstep(.0, .42, uv.y));
  c = omix(c, skyH, sstep(.3, .56, uv.y));
  float ds = length(uv - sun);
#ifdef DARK
  c += hex(0xdfe6ff) * (sstep(.032, .03, ds) * 1.1 + .18 * exp(-ds * 9.) + .08 * exp(-ds * 2.5));
  vec2 g = floor(p / 3.);
  c += vec3(step(.9962, hash12(g)) * hash12(g + 1.7)) * sstep(.55, .1, uv.y) * .9;
  c += hex(0x6a6fd0) * .12 * exp(-pow((uv.y - .52) * 6., 2.));
#else
  c += hex(0xfff1d0) * (sstep(.045, .042, ds) * 1.3 + .45 * exp(-ds * 8.) + .22 * exp(-ds * 2.2));
  // thin warm cloud streaks
  float cl = sstep(.2, .8, fbm(vec2(uv.x * .9, uv.y * 9.) + 4., 5) + .1) * sstep(.1, .3, uv.y) * sstep(.48, .3, uv.y);
  c = mix(c, hex(0xffc7a8), cl * .35);
#endif
  float aa = 1.4 / R.y;
  const int N = 5;
  for (int i = 0; i < N; i++) {
    float fi = float(i), t = fi / float(N - 1);           // 0 far .. 1 near
    float base = mix(.53, .86, pow(t, 1.15));
    float amp = mix(.03, .11, t);
    float y = base - amp * crest(x, fi);
    if (uv.y < y - aa) continue;
    float m = sstep(-aa, aa, uv.y - y);
    // which way the sand faces: follow the crest slope down a slanted slip face
    float depth = uv.y - y;
    float xs = x - depth * (1.2 + .4 * t);
    float e = .003;
    float sl = (crest(xs + e, fi) - crest(xs - e, fi)) / (2. * e);
#ifdef DARK
    float lit = sstep(.3, -.3, sl);                       // moon on the left
#else
    float lit = sstep(-.3, .3, sl);                       // sun on the right
#endif
    lit = mix(lit, .5, sstep(.05, .5, depth / amp) * .5);
    vec3 L = omix(litF, litN, t), S = omix(shF, shN, t);
    vec3 col = omix(S, L, lit);
    // wind ripples on the sunlit faces
    float rip = sin((x * 90. + depth * 300. * (1. - t * .5)) * (1. + t) + 6. * fbm(vec2(x * 4., depth * 20.), 3));
    col *= 1. + .05 * rip * lit * t;
    col *= 1. - .12 * sstep(.0, .3, depth) * t;
    // aerial haze on the distant ridges
    col = omix(col, skyH, (1. - t) * .45);
    // a bright rim right on the crest
    col += L * .25 * exp(-depth * 900.) * lit;
    c = mix(c, col, m);
  }
  vec2 v = p / R - .5;
  c *= 1. - .25 * dot(v, v) * 2.;
  return c;
}
