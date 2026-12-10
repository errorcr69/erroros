/* v2026 "Vista": soft glassy ribbons drifting across a pale dawn sky (DARK: the same at dusk). Original. */
// a ribbon: a band around a sine-ish curve; returns mask, writes s (-1..1 across the band) and u (along)
float ribbon(vec2 uv, float y0, float amp, float fr, float ph, float tilt, float wid, out float s, out float u) {
  float x = uv.x;
  float cy = y0 + tilt * x + amp * sin(x * fr + ph) + amp * .35 * sin(x * fr * 2.1 + ph * 1.7);
  float dcy = tilt + amp * fr * cos(x * fr + ph) + amp * .35 * fr * 2.1 * cos(x * fr * 2.1 + ph * 1.7);
  float d = (uv.y - cy) / sqrt(1. + dcy * dcy);
  float w = wid * (.72 + .28 * sin(x * fr * .7 + ph * .5 + 1.));
  s = clamp(d / w, -1.2, 1.2); u = x;
  float aa = 1.5 / R.y;
  return sstep(w + aa, w - aa, abs(d));
}
vec3 image(vec2 p) {
  float A = R.x / R.y;
  vec2 uv = p / R.y;
#ifdef DARK
  vec3 top = hex(0x1a1f4a), bot = hex(0x40295e), glow = hex(0xff9ec4);
#else
  vec3 top = hex(0xd6e3ff), bot = hex(0xf9dcec), glow = hex(0xffffff);
#endif
  vec3 c = omix(top, bot, sstep(0., 1., uv.y));
  c = mix(c, glow, .55 * gauss(length((uv - vec2(A * .72, .30)) * vec2(1., 1.3)), .22));
  c = mix(c, hex(0xc9d8ff), .35 * gauss(length(uv - vec2(A * .1, .78)), .25));
  // ribbons, back to front
  vec4 RB[4] = vec4[](vec4(.30, .07, 6.0, .4), vec4(.55, .09, 4.6, 2.2), vec4(.70, .06, 5.4, 4.1), vec4(.86, .08, 3.8, 1.2));
  vec3 COL[4] = vec3[](hex(0x7aa2ff), hex(0x4766f5), hex(0xa47cff), hex(0x5fc2ff));
  float TL[4] = float[](-.10, .14, -.18, .08);
  float WD[4] = float[](.035, .065, .05, .07);
  for (int i = 0; i < 4; i++) {
    float s, u;
    vec2 q = uv; q.x -= A * .5; q.x *= 1.0;
    // a soft drop shadow first
    float sh = ribbon(q + vec2(0., -.018), RB[i].x, RB[i].y, RB[i].z, RB[i].w, TL[i], WD[i] * 1.25, s, u);
    c = mix(c, c * vec3(.86, .88, .96), sh * .35);
    float m = ribbon(q, RB[i].x, RB[i].y, RB[i].z, RB[i].w, TL[i], WD[i], s, u);
    if (m <= 0.) continue;
    float face = sqrt(max(1. - s * s, 0.));
    vec3 base = COL[i];
#ifdef DARK
    base *= .8;
#endif
    vec3 rc = omix(base * .62, mix(base, vec3(1.), .55), sstep(-.9, .7, -s * .8 + face * .5));
    rc += vec3(1.) * .75 * gauss(s + .45, .12) * (.6 + .4 * sin(u * 7. + float(i)));
    rc += vec3(.9, .95, 1.) * .35 * pow(abs(s), 7.);
    float alpha = m * mix(.55, .92, face);
    c = mix(c, rc, alpha);
  }
  // fine paper grain
  c *= 1. + (hash12(p * .5) - .5) * .02;
  return c;
}
