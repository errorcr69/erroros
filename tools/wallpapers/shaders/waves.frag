/* i2025 / i2027 (ALT): stacked sheets of coloured glass, each with a lit wave-shaped edge (original, procedural) */
vec3 image(vec2 p) {
  vec2 uv = p / R.x;
  float H = R.y / R.x;
  float y = uv.y / H;                       // 0 top .. 1 bottom
#ifdef ALT
  vec3 bgT = hex(0x03040f), bgB = hex(0x0b1036);
  vec3 cols[6] = vec3[](hex(0x1fd6c2), hex(0x2a8cff), hex(0x6a4cff), hex(0xc23cf0), hex(0xff4f9a), hex(0xffb056));
  float tilt = .34;
#else
  vec3 bgT = hex(0x05061c), bgB = hex(0x150a3c);
  vec3 cols[6] = vec3[](hex(0x3a7bff), hex(0x5a5cff), hex(0x8b4dff), hex(0xc04fe6), hex(0xff6fb5), hex(0xffa38a));
  float tilt = -.18;
#endif
  vec3 c = omix(bgT, bgB, sstep(.0, 1., y));
  c += cols[2] * .07 * exp(-pow(length((uv - vec2(.7, H * .3)) * vec2(1., .6)) * 2., 2.));
  const int N = 6;
  for (int i = 0; i < N; i++) {
    float fi = float(i), t = fi / float(N - 1);
    float base = mix(.4, .88, t) * H;
    float yc = base + tilt * (uv.x - .5) * (1. - t * .5)
             + .075 * sin(uv.x * (2.2 + fi * .35) + fi * 1.9) + .035 * sin(uv.x * (4.7 - fi * .3) - fi * 2.3);
    float d = uv.y - yc;
    float aa = 1.5 / R.x;
    float m = sstep(-aa, aa, d);
    if (m <= 0.) continue;
    // glass sheet: bright and clear at its lit edge, deeper and richer inside
    vec3 g = omix(cols[i], cols[min(i + 1, 5)], sstep(.0, .4, d));
    vec3 deep = g * .35;
    vec3 sheet = mix(g * 1.1, deep, sstep(.0, .22, d));
    c = mix(c, sheet, m * .62);
    // specular rim with a faint chromatic fringe, and a softer refracted line below it
    float rimR = exp(-max(d - .0006, 0.) / .003), rimB = exp(-max(d + .0006, 0.) / .003);
    c += vec3(rimR, (rimR + rimB) * .5, rimB) * mix(cols[i], vec3(1.), .7) * .6 * m;
    c += mix(cols[i], vec3(1.), .3) * exp(-d / .045) * .22 * m;
    c += mix(cols[i], vec3(1.), .5) * exp(-pow((d - .07) / .025, 2.)) * .07 * m;
  }
  // a glassy sheen across the top
  c = aces(c * 1.05);
  return c;
}
