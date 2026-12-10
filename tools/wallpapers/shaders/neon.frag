/* Extra: a city of neon light on a wet night, softly out of focus (original, procedural) */
float towerTop(float x, float layer) {
  float cw = mix(.045, .085, layer);
  float id = floor(x / cw + layer * 13.);
  vec3 h = hash32(vec2(id, layer));
  return mix(.62, .5, layer) - mix(.07, .2, layer) * h.x * h.x - .01;
}
vec3 city(vec2 uv, float hor) {
  vec3 c = omix(hex(0x090322), hex(0x3a0f52), sstep(.05, hor, uv.y));
  c += hex(0xff3d9a) * .35 * exp(-pow((uv.y - hor + .1) * 5., 2.));
  c += hex(0x2ad1ff) * .1 * exp(-pow((uv.y - hor + .25) * 4., 2.));
  for (int L = 0; L < 2; L++) {
    float fl = float(L);
    float top = towerTop(uv.x, fl);
    float blur = mix(.006, .0035, fl);
    float m = sstep(top - blur, top + blur, uv.y);
    c = mix(c, omix(hex(0x1a0b36), hex(0x0a0516), fl), m * .85);
    // windows: soft points of light on a grid, only inside the towers
    vec2 cs = vec2(mix(.008, .012, fl), mix(.011, .016, fl));
    vec2 g = uv / cs + fl * 7.;
    vec2 gi = floor(g);
    for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) {
      vec2 cid = gi + vec2(i, j);
      vec3 h = hash32(cid + fl * 31.);
      vec2 cp = (cid + .5) * cs - fl * 7. * cs;
      if (h.x < .8 || cp.y < towerTop(cp.x, fl) + .008) continue;
      float d = length(uv - cp);
      vec3 col = h.y < .45 ? hex(0xffb36a) : h.y < .75 ? hex(0x52e0ff) : hex(0xff4fb4);
      c += col * exp(-d * d / (blur * blur * .5)) * mix(.3, .7, h.z);
    }
  }
  return c;
}
vec3 image(vec2 p) {
  float A = R.x / R.y;
  vec2 uv = p / R.y;
  float hor = .72;
  vec3 c;
  if (uv.y < hor) c = city(uv, hor);
  else {
    // the wet street: the city stretched into soft vertical streaks
    float dz = uv.y - hor;
    vec3 acc = vec3(0);
    for (int k = 0; k < 5; k++) {
      float o = (float(k) - 2.) * .012 * (1. + dz * 4.);
      acc += city(vec2(uv.x + .002 * gnoise(vec2(uv.x * 50., dz * 80.)), hor - dz * .8 - o), hor);
    }
    c = acc / 5. * (.5 - .25 * sstep(.0, .3, dz));
    c = mix(c, hex(0x05020c), .2);
  }
  // big out-of-focus lights in front
  for (int i = 0; i < 22; i++) {
    vec3 h = hash32(vec2(float(i) * 5.3, 2.1));
    vec2 ctr = vec2(h.x * A, .62 + h.y * .4);
    float r = mix(.025, .075, h.z);
    float d = length(uv - ctr);
    vec3 col = mix(hex(0xff4fb0), hex(0x40d8ff), step(.5, hash11(float(i) * 2.7)));
    col = mix(col, hex(0xffb060), step(.8, hash11(float(i) * 9.1)));
    c += col * sstep(r, r * .5, d) * .07;
  }
  c = aces(c * 1.25);
  return c;
}
