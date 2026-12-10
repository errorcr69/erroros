/* l2008: calm glowing ribbons over a warm dusk gradient (BLUE: the same ribbons over a cool blue). Original, procedural. */
vec3 image(vec2 p) {
  float A = R.x / R.y;
  vec2 uv = p / R.y;
#ifdef BLUE
  vec3 top = hex(0x0d2a52), mid = hex(0x2f6aa8), low = hex(0x9cc6ea), glow = hex(0xe6f3ff), rib = hex(0xbfe0ff);
#else
  vec3 top = hex(0x2a120a), mid = hex(0x7a3a16), low = hex(0xd9893a), glow = hex(0xffe2b0), rib = hex(0xffc27a);
#endif
  vec3 c = omix(top, mid, sstep(.0, .7, uv.y));
  c = omix(c, low, sstep(.55, 1.15, uv.y + .25 * uv.x / A));
  // a soft sun-glow low on the right
  vec2 g = vec2(A * .78, .78);
  c += glow * .35 * exp(-length((uv - g) * vec2(.8, 1.4)) * 2.6);
  // ribbons: bands following slow sine curves, each a little different
  for (int i = 0; i < 6; i++) {
    float fi = float(i);
    float x = uv.x / A;
    float y0 = .34 + fi * .055 + .03 * sin(fi * 2.1);
    float y = y0 + .16 * sin(x * (2.1 + fi * .17) + fi * 1.3) + .06 * sin(x * 5.3 - fi) + .02 * gnoise(vec2(x * 3., fi));
    float w = .012 + .01 * sin(x * 3. + fi * 2.) + .006 * fi;
    float d = uv.y - y;
    float core = gauss(d, w);
    float halo = gauss(d, w * 5.);
    float fade = sstep(-.05, .35, x) * sstep(1.08, .6, x);
    vec3 rc = omix(rib, glow, .3 + .1 * fi);
    c += rc * (core * .22 + halo * .07) * fade * (1. - fi * .09);
    // a darker fold just under each ribbon gives depth
    c *= 1. - .08 * gauss(d - w * 3., w * 3.) * fade;
  }
  // faint film grain swirl
  c *= 1. + .03 * fbm(uv * 3.5 + 7., 4);
  vec2 v = p / R - .5;
  c *= 1. - .35 * dot(v, v);
  return c;
}
