/* 2009 glass: luminous aurora streaks sweeping over deep blue, with soft bokeh (original, procedural) */
float curveY(float x, float k) {
  return .62 - .34 * x + .09 * sin(x * 2.3 + k * 1.7 + .6) + .045 * sin(x * 4.1 - k * 2.3) + .02 * sin(x * 7.3 + k * 4.);
}
vec3 bokeh(vec2 uv, float A) {
  vec3 acc = vec3(0);
  for (int i = 0; i < 46; i++) {
    float fi = float(i);
    vec3 h = hash32(vec2(fi * 7.13, fi * 3.71 + 1.));
    // most of them along the streaks, toward the right
    float x = mix(.3, 1.02, pow(h.x, .7)) * A;
    float y = curveY(x / A * 1.6, 0.) + (h.y - .5) * .5;
    float r = mix(.008, .055, pow(h.z, 2.2));
    float d = length(uv - vec2(x, y));
    float soft = mix(.04, .45, hash12(vec2(fi, 5.7)));
    float disc = sstep(r, r * (1. - soft), d);
    float ring = exp(-pow((d - r * .92) / (r * .07), 2.)) * .45 * (1. - soft * 2.);
    vec3 col = mix(hex(0x5fd2ff), hex(0x8affd8), hash12(vec2(fi, 9.1)));
    col = mix(col, hex(0xbfe6ff), step(.8, hash12(vec2(fi, 2.3))));
    float a = mix(.04, .2, pow(hash12(vec2(fi, 4.4)), 1.5)) * (1. - pow(h.z, 2.) * .6);
    acc += col * (disc * (.7 + .3 * d / r) + ring * disc) * a;
  }
  return acc;
}
vec3 image(vec2 p) {
  float A = R.x / R.y;
  vec2 uv = p / R.y;
  float x = uv.x / A * 1.6;
  // deep blue ground, lighter where the light gathers
  vec3 c = omix(hex(0x03112e), hex(0x08306e), sstep(1.2, .1, length((uv - vec2(A * .72, .42)) * vec2(.7, 1.))));
  c = omix(c, hex(0x010616), sstep(.45, 1.3, length(uv - vec2(A * .7, .45))));
  c += hex(0x1565c8) * .3 * exp(-pow(length((uv - vec2(A * .74, .4)) * vec2(.55, 1.)) * 1.8, 2.));
  // streaks: a bundle of fine glowing strands that twist around each other
  vec3 glow = vec3(0);
  for (int i = 0; i < 18; i++) {
    float fi = float(i), k = fi / 17.;
    float off = (k - .5) * .12 + .03 * sin(x * 3. + fi * 1.3) ;
    float yc = curveY(x, k * .8) + off * (.4 + .6 * sstep(.0, 1.4, x));
    float e = .002;
    float dy = (curveY(x + e, k * .8) - curveY(x - e, k * .8)) / (2. * e) * 1.6 / A;
    float d = abs(uv.y - yc) / sqrt(1. + dy * dy);
    float w = mix(.0009, .0035, hash11(fi * 3.1));
    float along = sstep(-.05, .55, x) * (1. - sstep(1.35, 1.75, x)) * (.55 + .45 * sin(x * 2.1 + fi));
    vec3 col = omix(hex(0x29d4ff), hex(0x4dffb0), sstep(.2, .9, k + .25 * sin(x * 1.7)));
    col = mix(col, hex(0x9a8bff), .25 * sstep(.7, 1., k));
    glow += col * along * (exp(-pow(d / w, 2.)) * .9 + exp(-d / (w * 7.)) * .16);
  }
  for (int i = 0; i < 9; i++) {
    float fi = float(i), k = fi / 8.;
    float yc = curveY(x * .9 + .25, 2.2 + k * .5) + .17 + (k - .5) * .07 * (.3 + sstep(.0, 1.5, x));
    float d = abs(uv.y - yc) * .93;
    float w = mix(.0008, .0026, hash11(fi * 5.7));
    float along = sstep(.25, .9, x) * (1. - sstep(1.3, 1.7, x)) * (.5 + .5 * sin(x * 2.6 + fi * 2.));
    vec3 col = omix(hex(0x2fe6c4), hex(0xb8ff7a), sstep(.3, 1., k));
    glow += col * along * .7 * (exp(-pow(d / w, 2.)) * .9 + exp(-d / (w * 7.)) * .14);
  }
  // wide soft aurora veil behind the strands
  float yv = curveY(x, .4);
  float veil = exp(-pow((uv.y - yv - .03) / .12, 2.)) * sstep(.0, .8, x);
  float curtain = .6 + .4 * fbm(vec2(x * 6., uv.y * 1.5), 4);
  glow += mix(hex(0x0e7fd6), hex(0x16c9a6), sstep(.3, 1.2, x)) * veil * curtain * .55;
  // a faint upward curtain texture above the streaks
  float up = sstep(.0, .35, yv - uv.y) * exp(-(yv - uv.y) * 3.5);
  glow += hex(0x0f9f9a) * up * .3 * (.5 + .5 * fbm(vec2(x * 9., 3.), 4)) * sstep(.2, 1., x);
  c += glow + bokeh(uv, A);
  c = aces(c * 1.05);
  // vignette
  vec2 v = p / R - .5;
  c *= 1. - .35 * dot(v, v) * 2.;
  return c;
}
