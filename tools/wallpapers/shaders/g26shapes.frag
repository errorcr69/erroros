/* g2026 "Prism": Material-3-Expressive-style soft 3D shapes (a scalloped cookie, a pill, a four-lobed clover,
   an arch and a dot) floating on a pale lilac field. Original, procedural. DARK: the same set at night. */
float cookie(vec2 p, float r, float n, float a) { float t = atan(p.y, p.x); return length(p) - (r + a * cos(n * t)); }
float capsule(vec2 p, vec2 a, vec2 b, float r) { vec2 pa = p - a, ba = b - a; float h = clamp(dot(pa, ba) / dot(ba, ba), 0., 1.); return length(pa - ba * h) - r; }
vec2 rot(vec2 p, float a) { float c = cos(a), s = sin(a); return mat2(c, -s, s, c) * p; }
float A;
float sdf(int i, vec2 uv) {
  if (i == 0) return capsule(uv, vec2(-.06, .60), vec2(A * .44, .47), .062);
  if (i == 1) { vec2 q = uv - vec2(A * .24, 1.0); return max(abs(length(q) - .125) - .052, q.y); }
  if (i == 2) return cookie(rot(uv - vec2(A * .86, .80), .3), .205, 9., .016);
  if (i == 3) return cookie(rot(uv - vec2(A * .17, .085), .5), .066, 4., .02);
  return length(uv - vec2(A * .36, .70)) - .034;
}
vec3 image(vec2 p) {
  vec2 uv = p / R.y;
  A = R.x / R.y;
  float aa = 1.5 / R.y;
#ifdef DARK
  vec3 bgT = hex(0x1c1a2e), bgB = hex(0x2a2140);
#else
  vec3 bgT = hex(0xf1ecfb), bgB = hex(0xdfe4fb);
#endif
  vec3 base[5] = vec3[5](hex(0x7d8cf7), hex(0xf4bd52), hex(0xff8f6e), hex(0xb9dc7c), hex(0xc390f2));
  vec3 hi[5] = vec3[5](hex(0xd6dcff), hex(0xfff0c4), hex(0xffd9c6), hex(0xf2ffd0), hex(0xf3e2ff));
  float bev[5] = float[5](.05, .04, .07, .03, .03);
  vec3 c = omix(bgT, bgB, sstep(0., 1., uv.y));
#ifndef DARK
  c = omix(c, hex(0xffe9df), .35 * exp(-pow(length((uv - vec2(A * .9, .18)) * vec2(1., 1.4)) / .35, 2.)));
  c = omix(c, hex(0xe3e9ff), .4 * exp(-pow(length(uv - vec2(A * .05, .62)) / .3, 2.)));
#endif
  c *= 1. + .012 * gnoise(p * .9);
  /* contact shadows, cast down-right */
  vec2 so = vec2(.012, .022);
  float sh = 0.;
  for (int i = 0; i < 5; i++) sh = max(sh, exp(-max(sdf(i, uv - so), 0.) * 20.) * .2);
  c *= 1. - sh;
  float e = .0015;
  vec2 L = normalize(vec2(-.6, -.8));
  for (int i = 0; i < 5; i++) {
    float d = sdf(i, uv);
    if (d > aa * 2.) continue;
    vec2 g = vec2(sdf(i, uv + vec2(e, 0)) - sdf(i, uv - vec2(e, 0)), sdf(i, uv + vec2(0, e)) - sdf(i, uv - vec2(0, e)));
    vec2 n = normalize(g + 1e-6);
    float t = clamp(-d / bev[i], 0., 1.);
    float hgt = sqrt(1. - (1. - t) * (1. - t));      /* a rounded bevel: steep at the edge, flat on top */
    float lit = clamp(dot(-n, L), -1., 1.);
    vec3 col = base[i] * (.86 + .14 * hgt);
    col = omix(col, hi[i], max(lit, 0.) * (1. - hgt) * .6);
    col *= 1. - .18 * max(-lit, 0.) * (1. - hgt);
    col += hi[i] * .12 * exp(-pow((-d - .003) / .005, 2.)) * clamp(lit + .4, 0., 1.);
    c = mix(c, col, sstep(aa, -aa, d));
  }
  return c;
}
