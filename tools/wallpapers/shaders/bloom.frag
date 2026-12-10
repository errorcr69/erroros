/* 2021: a soft bloom of wide, folded, translucent petals in light blue (DARK: the same bloom at night). Original. */
// returns mask; writes shading terms: x = facing, y = fold highlight, z = rim, w = position along the petal
float petal(vec2 uv, vec2 O, float a, float len, float wid, float bend, float fold, float soft, out vec4 t) {
  vec2 dir = vec2(cos(a), sin(a)), per = vec2(-dir.y, dir.x);
  vec2 d = uv - O;
  float u = dot(d, dir) / len, v = dot(d, per) / len;
  v -= bend * u * u;
  float w = wid * pow(sin(PI * clamp(pow(max(u, 0.), .8), 0., 1.)), .62) * (1. - .2 * u);
  float aa = max(1.6 / (R.y * len), soft);
  float m = sstep(-aa, aa, w - abs(v)) * sstep(-aa, .05 + aa, u) * sstep(1. + aa, 1. - aa, u);
  float s = clamp(v / max(w, 1e-4), -1., 1.);
  float fl = fold * sin(PI * u);
  float front = sstep(fl - .06, fl + .06, s);
  float face = sqrt(max(1. - s * s, 0.));
  float shade = mix(.5 + .3 * face, .78 + .28 * face, front);
  float spec = exp(-pow((s - fl - .12) / .12, 2.)) * pow(sin(PI * u), 1.5);
  float rim = pow(abs(s), 6.);
  t = vec4(shade, spec, rim, u);
  return m;
}
vec3 image(vec2 p) {
  float A = R.x / R.y;
  vec2 uv = p / R.y;
  vec2 O = vec2(A * .5, .76);
  float S = 1.28;
#ifdef DARK
  vec3 bg = omix(hex(0x10234a), hex(0x03060e), sstep(.0, 1.2, length((uv - O + vec2(0., .3)) * vec2(.7, 1.))));
  vec3 deep = hex(0x03259c), mid = hex(0x1563ee), lite = hex(0x8cc6ff);
#else
  vec3 bg = omix(hex(0xf1f6fd), hex(0xc0d3ee), sstep(.0, 1.25, length((uv - O + vec2(0., .32)) * vec2(.72, 1.))));
  vec3 deep = hex(0x0a52da), mid = hex(0x4a9aff), lite = hex(0xd6ecff);
#endif
  vec3 c = bg;
  const int N = 9;
  vec4 P[N] = vec4[](
    vec4(-2.8, .40, .34, -.12), vec4(-.34, .40, .34, .12),
    vec4(-2.4, .50, .36, -.15), vec4(-.74, .50, .36, .15),
    vec4(-1.98, .56, .34, -.17), vec4(-1.16, .56, .34, .17),
    vec4(-1.57, .55, .3, .04),
    vec4(-2.12, .37, .37, -.16), vec4(-1.02, .37, .37, .16));
  vec4 t;
  float sh = 0.;
  for (int i = 0; i < N; i++) sh = max(sh, petal(uv - vec2(.0, .045), O, P[i].x, P[i].y * S, P[i].z, P[i].w, 0., .35, t));
#ifdef DARK
  c *= 1. - .45 * sh;
#else
  c = mix(c, c * vec3(.8, .86, .95), .5 * sh);
#endif
  for (int i = 0; i < N; i++) {
    float fi = float(i);
    float m = petal(uv, O, P[i].x, P[i].y * S, P[i].z, P[i].w, clamp(-P[i].w * 2., -.35, .35), 0., t);
    if (m <= 0.) continue;
    float layer = fi / float(N - 1);
    float u = t.w;
    vec3 pc = omix(deep, mid, sstep(.4, .95, t.x + u * .15));
    pc = omix(pc, lite, sstep(.78, 1.15, t.x + u * .12 + layer * .06));
    pc += hex(0xf4faff) * t.y * .42 + hex(0xcfe6ff) * t.z * .35 * u;
    pc *= mix(.62, 1., sstep(.0, .35, u));
    // translucent: a little of what is behind shows through
    c = mix(c, pc, m * .86);
  }
#ifdef DARK
  c += hex(0x6fb6ff) * .5 * exp(-pow(length((uv - O) * vec2(1., 1.5)) * 8., 2.));
#else
  c += hex(0xffffff) * .5 * exp(-pow(length((uv - O) * vec2(1., 1.5)) * 8., 2.));
#endif
  return c;
}
