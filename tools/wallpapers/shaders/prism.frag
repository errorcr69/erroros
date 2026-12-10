/* Extra: a sea of clouds seen from above at sunrise (original, procedural) */
vec3 image(vec2 p) {
  float A = R.x / R.y;
  vec2 uv = p / R.y;
#ifdef PHONE
  float hor = .5;
#else
  float hor = .45;
#endif
  vec2 sun = vec2(A * .5 - .15 * min(A, 1.), hor - .03);
  float y = uv.y / hor;
  vec3 c = omix(hex(0x2d4b8c), hex(0x9fb2d6), sstep(.0, .75, y));
  c = omix(c, hex(0xffc690), sstep(.65, 1., y));
  float d = length((uv - sun) * vec2(1., 1.3));
  c += hex(0xfff0c8) * (sstep(.034, .03, d) * 1.5 + .7 * exp(-d * 8.) + .3 * exp(-d * 2.2));
  if (uv.y > hor - .03) {
    float dz = max(uv.y - hor, .001);
    float z = 1. / (dz * 4. + .02);
    vec2 q = vec2((uv.x - A * .5) * z * .3, z * .6);
    float n = fbm(q * vec2(1., 1.8) + vec2(0., 2.), 6);
    float top = .5 + .5 * n;                      // billowing cloud tops
    float e = .03;
    float nx = fbm((q + vec2(e, 0.)) * vec2(1., 1.8) + vec2(0., 2.), 6);
    float nz = fbm((q + vec2(0., e)) * vec2(1., 1.8) + vec2(0., 2.), 6);
    vec3 nn = normalize(vec3((n - nx) / e, 1.2, (n - nz) / e * .6));
    vec3 L = normalize(vec3(sun.x - uv.x, .25, 1.));
    float dif = clamp(dot(nn, L) * .85 + .2, 0., 1.);
    vec3 cl = mix(hex(0x8c86b8), hex(0xfff3e4), pow(dif, 1.3));
    cl = mix(cl, hex(0xffb98a), .45 * exp(-abs(uv.x - sun.x) * 3.) * dif);
    cl = mix(cl, c, exp(-dz * 30.) * .7);           // haze at the far edge
    float m = sstep(hor - .02, hor + .01, uv.y + .015 * n);
    c = mix(c, cl * (.75 + .3 * top), m);
  }
  return c;
}
