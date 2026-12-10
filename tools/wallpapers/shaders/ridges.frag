/* l2026k: layered mountain ridges in morning mist (DARK: the same ridges under a starry night). Original, procedural. */
float ridge(float x, float i) {
  return ridged(vec2(x * (1.0 + i * .28) + i * 7.1, i * 3.7), 4) * (.2 - i * .018) + .04 * sin(x * 1.7 + i);
}
vec3 image(vec2 p) {
  float A = R.x / R.y;
  vec2 uv = p / R.y;
  float x = uv.x / A * 2.;
#ifdef DARK
  vec3 skyT = hex(0x050a1a), skyH = hex(0x23406f), glow = hex(0x6f9be0), far = hex(0x2a4a7c), near = hex(0x050a16);
#else
  vec3 skyT = hex(0x5f86d2), skyH = hex(0xf7dcc8), glow = hex(0xfff2de), far = hex(0xa9bde2), near = hex(0x1b3354);
#endif
  vec3 c = omix(skyT, skyH, sstep(.0, .62, uv.y));
  vec2 sun = vec2(A * .62, .5);
  float ds = length((uv - sun) * vec2(1., 1.4));
#ifdef DARK
  vec2 g = floor(p / 2.5);
  c += vec3(step(.9965, hash12(g)) * (.4 + .6 * hash12(g + 3.1))) * sstep(.6, .1, uv.y);
  c += glow * .14 * exp(-ds * 3.);
  vec2 mo = vec2(A * .25, .17);
  c += hex(0xe8efff) * sstep(.028, .026, length(uv - mo)) * (1. - sstep(.026, .024, length(uv - mo - vec2(.012, -.006))));
#else
  c += glow * (.55 * exp(-ds * 5.) + .25 * exp(-ds * 1.6));
#endif
  float aa = 1.6 / R.y;
  const int N = 6;
  for (int k = 0; k < N; k++) {
    float i = float(k), t = i / float(N - 1);
    float base = .42 + pow(t, 1.1) * .5;
    float top = base - ridge(x, i) * (1. - t * .35);
    if (uv.y < top - aa) continue;
    float m = sstep(-aa, aa, uv.y - top);
    vec3 col = omix(far, near, pow(t, .85));
    col = omix(col, skyH, (1. - t) * .3);
    // morning mist pooling low in each valley
    float mist = sstep(base - .12, base + .1, uv.y) * (1. - t * .75) * .55;
    col = omix(col, omix(skyH, glow, .3), mist);
    // a soft rim of light on the crest
    col += glow * .12 * exp(-(uv.y - top) * 400.) * (1. - t);
    c = mix(c, col, m);
  }
  vec2 v = p / R - .5;
  c *= 1. - .25 * dot(v, v);
  return c;
}
