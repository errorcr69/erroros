/* p2014: layered sheets of material paper with real-feeling soft shadows (original, procedural) */
// signed distance (in screen-width units) for a half plane through point o with normal n (positive = paper side)
float hp(vec2 p, vec2 o, float ang) { return dot(p - o, vec2(cos(ang), sin(ang))); }
void layer(inout vec3 c, float d, vec3 col, float elev) {
  // the shadow falls under the paper's edge, a little down: softer for higher sheets
  float sh = sstep(-.006 - elev * 1.4, .0, d + elev * .25);
  c *= 1. - .42 * sh * (1. - sstep(-.001, .001, d));
  c = mix(c, col * (1. + .06 * sstep(.15, .0, d)), sstep(-.0008, .0008, d));
  // a hairline of light on the paper's top edge
  c += vec3(1.) * .05 * exp(-max(d, 0.) / .002) * step(0., d);
}
vec3 image(vec2 p) {
  vec2 uv = p / R.x;
  float H = R.y / R.x;
  vec3 c = hex(0x1a237e);                                  // deep indigo ground
  c = mix(c, hex(0x283593), sstep(.0, H, uv.y) * .6);
  layer(c, hp(uv, vec2(.0, H * .2), 2.1), hex(0x303f9f), .02);
  layer(c, -(length(uv - vec2(.95, H * .28)) - .42), hex(0x3949ab), .03);
  layer(c, hp(uv, vec2(.2, H * .55), 1.95), hex(0x00897b), .025);
  layer(c, hp(uv, vec2(.5, H * .62), 1.25), hex(0x26a69a), .03);
  layer(c, -(length(uv - vec2(.12, H * .74)) - .26), hex(0xffb300), .02);
  layer(c, hp(uv, vec2(.6, H * .8), 1.75), hex(0x5e35b1), .035);
  layer(c, hp(uv, vec2(.4, H * .9), 1.45), hex(0x7e57c2), .03);
  // subtle paper grain
  c *= 1. + .012 * (hash12(p) - .5);
  return c;
}
