/* 2027: wide silk ribbons that twist through the frame, lilac on a pale ground (DARK: on a night sky with aurora). Original. */
struct Hit { float m; vec3 col; };
// ribbon i: centre line, width and twist all vary along x
void ribbon(vec2 uv, float A, float k, float y0, float slope, float amp, float wid, float tw, vec3 lo, vec3 hi, vec3 sheen, float alpha, float shadow, inout vec3 c) {
  float x = uv.x / A;
  float yc = y0 + slope * (x - .5) + amp * sin(x * 3.1 + k) + amp * .45 * sin(x * 5.3 - k * 1.7);
  float e = .001;
  float yc2 = y0 + slope * (x + e - .5) + amp * sin((x + e) * 3.1 + k) + amp * .45 * sin((x + e) * 5.3 - k * 1.7);
  float dy = (yc2 - yc) / (e * A);
  float w = wid * (.75 + .25 * sin(x * 2.3 + k * 2.1)) ;
  float d = (uv.y - yc) / sqrt(1. + dy * dy);
  // twist: the ribbon turns over, so its apparent width shrinks and the lit side flips
  float th = tw * sin(x * 2.4 + k * 1.3);            // the ribbon rocks and turns, never flips
  float cw = cos(th);
  float hw = w * (.35 + .65 * cw);
  if (shadow > 0.) {
    float ds = (uv.y - yc - .035) / sqrt(1. + dy * dy);
    float sm = sstep(-.06, .05, hw - abs(ds));
    c *= 1. - shadow * sm;
    return;
  }
  float aa = 1.3 / R.y;
  float m = sstep(-aa, aa, hw - abs(d));
  if (m <= 0.) return;

  float s = d / hw;
  // surface normal across the ribbon (curved like a sheet of silk) and turned by the twist
  float bend = .9;
  float ph = th + s * bend;
  vec3 n = normalize(vec3(.15 * sin(x * 7. + k), sin(ph), cos(ph)));
  vec3 L = normalize(vec3(-.35, -.55, .75));
  float dif = clamp(dot(n, L), 0., 1.);
  vec3 H = normalize(L + vec3(0., 0., 1.));
  float spec = pow(clamp(dot(n, H), 0., 1.), 40.);
  float fres = pow(1. - clamp(n.z, 0., 1.), 3.);
  vec3 col = omix(lo, hi, sstep(.05, .95, dif));
  col += sheen * (spec * .6 + fres * .25);
  // a thin bright edge, as silk catches light at its hem
  col += sheen * .25 * sstep(.8, 1., abs(s));
  c = mix(c, col, m * alpha);
}
vec3 image(vec2 p) {
  float A = R.x / R.y;
  vec2 uv = p / R.y;
#ifdef DARK
  vec3 c = omix(hex(0x0a0a26), hex(0x02020a), sstep(.0, 1., uv.y));
  // aurora curtains behind the silk
  float x = uv.x / A;
  float band = .32 + .08 * sin(x * 4. + 1.) + .05 * sin(x * 9. - .5);
  float curtain = exp(-max(uv.y - band, 0.) * 9.) * sstep(band - .35, band, uv.y);
  float rays = .55 + .45 * fbm(vec2(x * 22., uv.y * .6), 4);
  vec3 aur = omix(hex(0x1de3b0), hex(0x6b5bff), sstep(.15, .85, x + .1 * sin(uv.y * 6.)));
  c += aur * curtain * rays * .55 * (1. - sstep(.7, .3, abs(x - .55)) * .0);
  c += hex(0x3a2a9a) * .3 * exp(-pow((uv.y - .8) * 3., 2.));
  // stars
  vec2 g = floor(p / 3.);
  float st = step(.9965, hash12(g)) * hash12(g + 3.) * sstep(.6, .0, uv.y);
  c += vec3(st) * .9;
  ribbon(uv, A, .4, .62, -.32, .07, .16, 1.1, hex(0x1a0f52), hex(0x7a52e8), hex(0xa8f0ff), .97, 0., c);
  
  ribbon(uv, A, 2.2, .86, -.22, .06, .13, -.9, hex(0x12093c), hex(0x5d3ad6), hex(0xffb6f0), .95, 0., c);
  ribbon(uv, A, 4.1, 1.06, -.28, .05, .12, 1.3, hex(0x0c0630), hex(0x3d2ab8), hex(0x8ff7dd), .95, 0., c);
  c = aces(c * 1.1);
#else
  vec3 c = omix(hex(0xf6f2fc), hex(0xe2d6f5), sstep(.0, 1.3, length(uv - vec2(A * .2, .1))));
  ribbon(uv, A, .4, .28, -.42, .07, .17, .9, vec3(0), vec3(0), vec3(0), 0., .1, c);
  ribbon(uv, A, .4, .28, -.42, .07, .17, .9, hex(0xb98ef2), hex(0xf3e8ff), hex(0xffffff), .92, 0., c);
  ribbon(uv, A, 2.4, .6, -.3, .08, .22, -1.1, vec3(0), vec3(0), vec3(0), 0., .14, c);
  ribbon(uv, A, 2.4, .6, -.3, .08, .22, -1.1, hex(0x7a3ad8), hex(0xd6b8ff), hex(0xfff5ff), .97, 0., c);
  ribbon(uv, A, 4.6, .92, -.34, .05, .18, 1.3, vec3(0), vec3(0), vec3(0), 0., .14, c);
  ribbon(uv, A, 4.6, .92, -.34, .05, .18, 1.3, hex(0x5b22bd), hex(0xbe96fb), hex(0xffeaff), .97, 0., c);
#endif
  vec2 v = p / R - .5;
  c *= 1. - .18 * dot(v, v) * 2.;
  return c;
}
