/* Extra: flowing liquid metal, a chrome surface reflecting a soft studio (original, procedural) */
float hgt(vec2 uv) {
  vec2 q = vec2(fbm(uv * .5 + 1.3, 3), fbm(uv * .5 + 7.7, 3));
  return fbm(uv * .45 + 1.2 * q, 3) + .15 * sin(uv.x * 1.3 + uv.y * .8 + q.x * 3.);
}
vec3 env(vec3 r) {
  // a studio: cool sky above, warm floor bounce, two long softboxes
  float y = r.y;
  vec3 c = mix(hex(0x10141e), hex(0xc9d3e6), sstep(-.3, .8, y));
  c = mix(c, hex(0xb7aab0), sstep(-.15, -.75, y) * .7);
  c += hex(0xffffff) * 1.2 * sstep(.12, .02, abs(r.x * .8 + r.y * .5 - .3)) * sstep(-.3, .2, r.y);
  c += hex(0xa9c8ff) * .7 * sstep(.16, .03, abs(r.x - .55 * r.y + .45));
  c *= .9 + .1 * sin(r.x * 3.);
  return c;
}
vec3 image(vec2 p) {
  vec2 uv = p / R.y * 1.1;
  float e = .002;
  float h0 = hgt(uv), hx = hgt(uv + vec2(e, 0.)), hy = hgt(uv + vec2(0., e));
  vec3 n = normalize(vec3(-(hx - h0) / e * .5, (hy - h0) / e * .5, 1.));
  vec3 v = vec3(0, 0, -1);
  vec3 r = reflect(v, n);
  vec3 c = env(r);
  float fres = .55 + .45 * pow(1. - n.z, 3.);
  c = mix(hex(0x0c0f16), c, fres);
  // a subtle iridescent tint in the folds
  c *= mix(vec3(1.), vec3(.92, .95, 1.08), sstep(.3, .7, h0));
  c = aces(c * .95);
  return c;
}
