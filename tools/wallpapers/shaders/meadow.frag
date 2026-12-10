/* 2001: a rolling green meadow under a deep blue sky with soft cumulus clouds (original, procedural) */
float crestMain(float x) { // main hill silhouette, y measured down from the top (0..1)
  return .815 - .25 * exp(-pow((x - 1.05) / .78, 2.)) - .018 * sin(x * 2.1 + .4) + .01 * gnoise(vec2(x * 2.2, 3.1));
}
float crestFar(float x) {
  return .672 - .06 * exp(-pow((x - .3) / .42, 2.)) + .006 * gnoise(vec2(x * 4., 1.7)) + .008 * sin(x * 3.1);
}
float cloudDen(vec2 q) {
  vec2 w = vec2(fbm(q * .7 + 3.1, 4), fbm(q * .7 + 8.4, 4));
  q += w * .35;
  float n = fbm(q * .55, 5);
  float t = 0., a = .5; vec2 r = q * 1.3;
  for (int i = 0; i < 5; i++) { t += a * abs(gnoise(r)); r = ROT * r * 2.1 + 3.7; a *= .5; }
  return n - .38 * t + .12;
}
vec3 sky(vec2 uv, float A) {
  float y = uv.y, yh = .66;
  vec3 top = hex(0x0b49b8), mid = hex(0x2a7fdd), low = hex(0x8fc1ee), hor = hex(0xcfe5f7);
  vec3 c = omix(top, mid, sstep(0., .4, y));
  c = omix(c, low, sstep(.3, .6, y));
  c = omix(c, hor, sstep(.55, .69, y));
  // sun haze, top right, just outside the frame
  vec2 sp = vec2(A * .88, -.1);
  float d = length((uv - sp) * vec2(1., 1.2));
  c = mix(c, hex(0xeaf6ff), clamp(.62 * exp(-d * 3.6) + .14 * exp(-d * 1.3), 0., 1.) * (1. - .5 * y));
  // cumulus on a perspective cloud plane: big overhead, small and flat toward the horizon
  float t = 1. / max(yh - y + .07, .02);
  vec2 q = vec2((uv.x - A * .45) * t * .8, t * 1.15 + 1.7);
  float den = cloudDen(q);
  float cov = .02 + .14 * sstep(.9, .1, abs(uv.x - A * .32) / A) ;
  float fade = sstep(.0, .08, yh - y) ;
  float m = sstep(.0, .2, den + cov - .19) * fade;
  vec2 ld = normalize(vec2(.8, .6)) * .08;
  float den2 = cloudDen(q + ld);
  float lit = clamp(.65 + (den - den2) * 4.5, 0., 1.);
  float thick = sstep(.05, .45, den + cov - .19);
  vec3 cl = mix(hex(0x9fb3cf), hex(0xffffff), lit);
  cl = mix(cl, hex(0x8aa0c0), thick * .35 * (1. - lit));
  cl = mix(cl, c, .35 * (1. - fade * sstep(.0, .2, yh - y))); // haze toward the horizon
  c = mix(c, cl, m * .97);
  // high thin wisps
  float wisp = sstep(.2, .75, fbm(vec2(uv.x * .7 - uv.y * .5, uv.y * 6.) + 2., 6) + .15) * (1. - sstep(.04, .26, y));
  c = mix(c, hex(0xeaf3ff), wisp * .3);
  return c;
}
vec3 grass(vec2 uv, float crest, float far, vec2 p) {
  // perspective ground coordinates: depth grows toward the crest
  float d = max(uv.y - crest, 0.);
  float z = 1. / (d * 3.2 + .045);
  vec2 g = vec2((uv.x - .9) * z, z);
  // gentle rolling height for shading
  float hgt = fbm(g * vec2(.35, .5) + vec2(4.1, 0.), 5);
  float hx = fbm(g * vec2(.35, .5) + vec2(4.1 + .02, 0.), 5);
  float slope = clamp((hgt - hx) * 30., -1., 1.);
  // the hill's own form: lit on the left of the crest's dome, slightly darker on the right flank
  float e = .002;
  float dc = (crestMain(uv.x + e) - crestMain(uv.x - e)) / (2. * e);
  float form = clamp(.6 + dc * .55, 0., 1.);
  vec3 lo = hex(0x2a6410), mi = hex(0x4a9119), hi = hex(0x86bf35), dry = hex(0xa7c64a);
  float pch = fbm(vec2(uv.x * 2.2, uv.y * 5.) + 9.3, 4) * .5 + .5;            // broad soft cloud shadows
  float pch2 = fbm(g * vec2(.12, .2) + 3.3, 4) * .5 + .5;
  vec3 c = mix(lo, mi, sstep(.1, .7, form + slope * .08));
  c = mix(c, hi, sstep(.45, 1., form * .85 + slope * .08 + .2 * pch2));
  c *= mix(.78, 1.05, sstep(.3, .62, pch));
  c = mix(c, dry, .25 * sstep(.55, .85, pch2) * (1. - sstep(.0, .2, d)));
  // sunlit rim right along the crest
  c = mix(c, hex(0xb6dd5a), .5 * exp(-d * 70.));
  // fine grass texture: stretched noise that fades with distance
  float fine = vnoise(vec2(p.x * .35, p.y * .07)) * .6 + vnoise(vec2(p.x * 1.1, p.y * .2)) * .4;
  float near = sstep(.0, .25, d);
  c *= 1. + (fine - .5) * mix(.08, .3, near);
  // foreground slightly darker and richer
  c = mix(c, c * vec3(.78, .9, .62), sstep(.05, .35, d) * .55);
  // aerial haze near the horizon
  c = mix(c, hex(0xa9cbe7), .32 * exp(-d * 30.) * (1. - sstep(.0, .2, crest - far + .1)));
  return c;
}
vec3 image(vec2 p) {
  float A = R.x / R.y;
  vec2 uv = p / R.y;
  float x = uv.x / A * 1.6; // composition is laid out for a 16:10 frame
  float cm = crestMain(x), cf = crestFar(x);
  vec3 c = sky(uv, A);
  float aa = 1.5 / R.y;
  // far hills: hazy blue-green
  if (uv.y > cf - aa * 2.) {
    float d = uv.y - cf;
    vec3 f = mix(hex(0x7cb25c), hex(0x4c8a30), sstep(0., .09, d));
    f *= .92 + .16 * (fbm(vec2(x * 6., d * 20.), 4) * .5 + .5);
    f = mix(f, hex(0xa9cde6), .5 * exp(-d * 26.));
    f *= mix(.86, 1.04, sstep(.3, .7, fbm(vec2(x * 3., d * 8.) + 5.5, 4) * .5 + .5));
    c = mix(c, f, sstep(-aa, aa, d));
  }
  if (uv.y > cm - aa * 2.) {
    vec3 g = grass(vec2(x, uv.y), cm, cf, p);
    c = mix(c, g, sstep(-aa, aa, uv.y - cm));
  }
  // soft lens vignette
  vec2 v = (p / R - .5) * vec2(1., .9);
  c *= 1. - .22 * dot(v, v) * 1.6;
  return c;
}
