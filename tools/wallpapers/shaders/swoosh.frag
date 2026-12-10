/* m2001: rich aqua blue with gauzy light swooshes sweeping across (original, procedural) */
vec3 swoosh(vec2 uv, float A, float y0, float amp, float fr, float ph, float tilt, float wid, float tail, vec3 col, float k) {
  float x = uv.x / A;
  float yc = y0 + tilt * (x - .5) + amp * sin(x * fr + ph);
  float d = uv.y - yc;
  float prof = exp(-pow(d / wid, 2.)) + .5 * exp(-max(d, 0.) / tail) * sstep(-wid, 0., d);
  float along = sstep(-.1, .45, x) * (1. - sstep(.85, 1.15, x)) * (.7 + .3 * sin(x * 4. + k));
  float fiber = .75 + .25 * fbm(vec2(x * 3. + k, d * 55.), 4) ;
  return col * prof * along * fiber;
}
vec3 image(vec2 p) {
  float A = R.x / R.y;
  vec2 uv = p / R.y;
  vec3 c = omix(hex(0x1665e0), hex(0x06257a), sstep(.0, 1.05, length((uv - vec2(A * .52, .42)) * vec2(.62, 1.))));
  c = omix(c, hex(0x041a5c), sstep(.55, 1.2, uv.y) * .6);
  vec3 L = vec3(0);
  L += swoosh(uv, A, .6, .09, 3.1, .3, -.46, .006, .1, hex(0xa8e4ff), 0.) * .75;
  L += swoosh(uv, A, .645, .1, 2.9, .55, -.5, .003, .05, hex(0xe8f8ff), 1.) * .7;
  L += swoosh(uv, A, .7, .085, 2.7, .9, -.44, .012, .16, hex(0x5fc0ff), 2.) * .4;
  L += swoosh(uv, A, .54, .11, 3.3, .1, -.56, .0025, .025, hex(0xffffff), 3.) * .55;
  L += swoosh(uv, A, .82, .07, 2.4, 1.6, -.36, .02, .2, hex(0x3aa6ff), 4.) * .3;
  L += swoosh(uv, A, .36, .06, 2.6, 2.4, -.3, .03, .12, hex(0x4fa6ff), 5.) * .12;
  c += L;
  c += hex(0x9fdcff) * .12 * exp(-pow(length((uv - vec2(A * .6, .45)) * vec2(.4, 1.)) * 2.6, 2.));
  c = aces(c * 1.12);
  vec2 v = p / R - .5;
  c *= 1. - .3 * dot(v, v) * 2.;
  return c;
}
