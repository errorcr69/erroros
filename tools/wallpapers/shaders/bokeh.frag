/* i2013: soft, colourful out-of-focus light (bokeh) over a pastel gradient (original, procedural) */
vec3 image(vec2 p) {
  vec2 uv = p / R.x;                       // 0..1 across, ~0..2.17 down
  float H = R.y / R.x;
  vec3 c = omix(hex(0x0f6f8f), hex(0x3a2a8a), sstep(.0, H, uv.y + .3 * uv.x));
  c = omix(c, hex(0xc43c7c), .75 * exp(-pow(length((uv - vec2(.2, H * .72)) * vec2(1., .7)) * 1.7, 2.)));
  c = omix(c, hex(0xff9a4a), .55 * exp(-pow(length((uv - vec2(.95, H * .9)) * vec2(1., .8)) * 2., 2.)));
  c = omix(c, hex(0x2fd0c0), .55 * exp(-pow(length(uv - vec2(.15, H * .08)) * 2., 2.)));
  c = omix(c, hex(0x5a8cff), .4 * exp(-pow(length(uv - vec2(.9, H * .35)) * 2.2, 2.)));
  // three depth layers of discs: big and very soft at the back, smaller and crisper in front
  for (int layer = 0; layer < 3; layer++) {
    float fl = float(layer);
    int n = 14 + layer * 10;
    for (int i = 0; i < 34; i++) {
      if (i >= n) break;
      vec3 h = hash32(vec2(float(i) * 3.17 + fl * 41., fl * 7.3 + 1.));
      vec2 ctr = vec2(h.x * 1.2 - .1, h.y * (H + .2) - .1);
      float r = mix(.16, .05, fl / 2.) * mix(.6, 1.3, h.z);
      float soft = mix(.6, .12, fl / 2.);
      float d = length(uv - ctr);
      float disc = sstep(r, r * (1. - soft), d);
      float rim = exp(-pow((d - r * .93) / (r * .05), 2.)) * (1. - soft) * .35;
      vec3 col = .5 + .5 * cos(TAU * (h.z * .6 + vec3(.0, .33, .67) + fl * .13));
      col = lin(mix(col, vec3(1.), .25));
      float a = mix(.3, .55, fl / 2.) * (.35 + .65 * hash12(vec2(float(i), fl + 9.)));
      c += col * .55 * (disc + rim * disc) * a;
    }
  }
  // gentle overall glow and grain-free finish
  c = aces(c * 1.05);
  return c;
}
