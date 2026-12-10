/* Extra: a soft gradient mesh, colours flowing into each other (original, procedural) */
vec3 image(vec2 p) {
  vec2 uv = p / max(R.x, R.y);
  vec2 asp = R / max(R.x, R.y);
  // gently warp the space so the blends curve like a real mesh
  vec2 w = uv + .08 * vec2(fbm(uv * 1.5 + 2., 4), fbm(uv * 1.5 + 8., 4));
  vec2 P[6] = vec2[](vec2(.1, .1), vec2(.85, .15), vec2(.5, .5), vec2(.15, .9), vec2(.9, .85), vec2(.55, .05));
  vec3 C[6] = vec3[](hex(0xff7a59), hex(0x7b5cff), hex(0xff4fa3), hex(0x22c1c3), hex(0x2a4bd7), hex(0xffc75a));
  vec3 acc = vec3(0); float ws = 0.;
  for (int i = 0; i < 6; i++) {
    float d = length((w - P[i] * asp) / asp.yx * asp.x);
    float k = 1. / pow(d + .06, 3.2);
    acc += oklab(C[i]) * k; ws += k;
  }
  vec3 c = unoklab(acc / ws);
  // a faint sheen like printed silk
  c *= .96 + .08 * sstep(.2, .8, fbm(w * 3. + 4., 4) * .5 + .5);
  return max(c, 0.);
}
