/* s2026 "Edge Ultra": layered translucent ribbons of light folding across a deep ground (original, procedural).
   Default: midnight blue with cobalt, violet and ice ribbons.  LIGHT: pale lilac and peach.  JADE: dark teal and lime. */
vec3 ground(vec2 uv, float A) {
#if defined(LIGHT)
  vec3 c = omix(hex(0xf3eefc), hex(0xd9d6f6), sstep(.0, 1., uv.y));
  c = omix(c, hex(0xfde6dc), .55 * exp(-pow(length(uv - vec2(A * .85, .18)) * 1.9, 2.)));
#elif defined(JADE)
  vec3 c = omix(hex(0x041a1a), hex(0x020809), sstep(.1, 1., uv.y));
  c += hex(0x0d5a52) * .35 * exp(-pow(length((uv - vec2(A * .3, .62)) * vec2(1., .8)) * 1.6, 2.));
#else
  vec3 c = omix(hex(0x0a1236), hex(0x02040f), sstep(.05, 1., uv.y));
  c += hex(0x1b2f8a) * .4 * exp(-pow(length((uv - vec2(A * .35, .58)) * vec2(1., .8)) * 1.7, 2.));
#endif
  return c;
}
vec3 ribbonCol(float k, float t) {
#if defined(LIGHT)
  vec3 a = omix(hex(0xb9a8ff), hex(0xffb8a6), k), b = omix(hex(0x8fb8ff), hex(0xf9a3d0), k);
#elif defined(JADE)
  vec3 a = omix(hex(0x18c7a6), hex(0xb6f25a), k), b = omix(hex(0x0f7f8a), hex(0x44e0c8), k);
#else
  vec3 a = omix(hex(0x3a6bff), hex(0xa55cff), k), b = omix(hex(0x34c8ff), hex(0x6a46ff), k);
#endif
  return omix(a, b, t);
}
vec3 image(vec2 p) {
  float A = R.x / R.y;
  vec2 uv = p / R.y;
  vec3 c = ground(uv, A);
  vec3 add = vec3(0);
  for (int i = 0; i < 4; i++) {
    float fi = float(i), k = fi / 3.;
    /* each ribbon: a wide band that twists as it crosses the screen, so it shows its lit face and its dark back */
    float ang = -.75 + .32 * k;
    vec2 q = mat2(cos(ang), sin(ang), -sin(ang), cos(ang)) * (uv - vec2(A * .5, .52));
    float x = q.x;
    float mid = (k - .5) * .62 + .09 * sin(x * 1.9 + fi * 1.7) + .03 * sin(x * 4.3 - fi * 2.3);
    float tw = x * (1.5 + .4 * k) + fi * 1.9;
    float ct = cos(tw);
    float w = (.11 + .04 * k) * (.1 + .9 * abs(ct));
    float d = q.y - mid;
    float inside = sstep(w + .006, w - .006, abs(d));
    float across = clamp(d / max(w, .004) * .5 + .5, 0., 1.);
    float n = across * 2. - 1.;
    float face = sstep(-.25, .25, ct);
    /* curved surface: light from the upper left, a sheen line that moves across as the band twists */
    float lit = .35 + .65 * pow(clamp(.5 + .5 * (n * (face * 2. - 1.) * .8 + .3), 0., 1.), 1.4);
    float sheen = exp(-pow((n - .55 * sin(tw * 1.3)) / .18, 2.)) * (.4 + .6 * face);
    float rim = exp(-pow((abs(d) - w) / .0035, 2.)) * .55;
    float fade = sstep(-1.35, -.6, x) * (1. - sstep(.6, 1.35, x));
    vec3 col = ribbonCol(k, mix(across, 1. - across, face));
#if defined(LIGHT)
    float op = .5 * fade;
    c = mix(c, omix(c, col, .55) * (.85 + .3 * lit), inside * op);
#else
    float op = .78 * fade;
    c = mix(c, col * lit * mix(.35, 1., face), inside * op);
#endif
    add += (col * .5 + .5) * sheen * inside * fade * .45 + col * rim * fade;
    add += col * exp(-abs(abs(d) - w) / .06) * .07 * fade;
  }
#if defined(LIGHT)
  c = c + add * .3;
#else
  c = aces(c * 1.1 + add * .7);
  c *= mix(.8, 1., sstep(.0, .25, uv.y)) * mix(.7, 1., sstep(1., .8, uv.y));
#endif
  return max(c, 0.);
}
