/* Extra: the night sky with a bright band of the galaxy over a dark ridge (original, procedural) */
float starLayer(vec2 p, float cell, float dens, float sz) {
  vec2 g = floor(p / cell), f = fract(p / cell);
  vec3 h = hash32(g);
  if (h.x > dens) return 0.;
  vec2 c = .2 + .6 * h.yz;
  float d = length(f - c) * cell;
  float r = sz * (.4 + 1.6 * pow(hash12(g + 7.), 6.));
  return exp(-d * d / (r * r)) * (.3 + .7 * hash12(g + 3.));
}
vec3 image(vec2 p) {
  float A = R.x / R.y;
  vec2 uv = p / R.y;
  float s = R.y / 1800.;                               // keep star sizes constant per pixel density
  // a diagonal band coordinate across the sky
#ifdef PHONE
  vec2 dir = normalize(vec2(.35, 1.));
  vec2 o = vec2(A * .5, .45);
#else
  vec2 dir = normalize(vec2(1., -.55));
  vec2 o = vec2(A * .5, .42);
#endif
  vec2 rel = uv - o;
  float along = dot(rel, dir), across = dot(rel, vec2(-dir.y, dir.x));
  float wv = .16 + .06 * fbm(vec2(along * 2., 5.), 3);
  float band = exp(-pow(abs(across) / wv, 1.4));
  float bulge = exp(-pow((along - .08) / .35, 2.));
  float core = exp(-pow(across / (.05 + .04 * bulge), 2.)) * (.25 + .75 * bulge);
  vec3 c = omix(hex(0x03050f), hex(0x0a1228), sstep(.0, 1., uv.y));
  c += hex(0x1a2448) * .4 * sstep(.6, .9, uv.y);
  vec2 bq = vec2(along * 4., across * 10.);
  float clouds = pow(fbm(bq + 3., 7) * .5 + .5, 2.) * 1.6;
  float knots = sstep(.55, .8, fbm(bq * 2.3 + 11., 6) * .5 + .5);
  float lanes = sstep(.5, .7, fbm(vec2(along * 3.5, across * 22.) + vec2(9., 2.), 6) * .5 + .5);
  float rift = exp(-pow((across - .012 * sin(along * 9.)) / .018, 2.)) * bulge;
  float dust = max(lanes * band * .7, rift * .75);
  vec3 glow = omix(hex(0x3d4f8f), hex(0xb9b6d6), sstep(.2, .8, band));
  glow = omix(glow, hex(0xffd9b0), core);
  float grain = .55 + .45 * hash12(floor(p / (2. * s)));                 // a glow made of countless faint stars
  c += glow * band * (clouds * .17 + knots * .08) * (1. - dust * .8) * grain;
  c += hex(0xffe6c8) * core * .2 * (1. - dust * .85) * (.6 + .4 * clouds) * grain;
  // stars: many faint, some bright; more inside the band
  float st = starLayer(p, 7. * s, .3 + .4 * band, .65 * s) * .55 + starLayer(p + 31., 15. * s, .3, 1. * s) + starLayer(p + 77., 40. * s, .3, 1.6 * s) * 1.5;
  vec3 tint = mix(vec3(.75, .82, 1.), vec3(1., .88, .75), hash12(floor(p / (15. * s))));
  c += tint * st * (1. - dust * band * .5);
  // a dark ridge and a few trees against the sky
  float x = uv.x;
  float ridgeY = .86 - .05 * fbm(vec2(x * 2.5, 1.), 5) - .03 * exp(-pow((x - A * .25) * 3., 2.));
  float m = sstep(ridgeY - 1. / R.y, ridgeY + 1. / R.y, uv.y);
  c = mix(c, mix(hex(0x0b1022), hex(0x020308), sstep(.0, .08, uv.y - ridgeY)), m);
  return c;
}
