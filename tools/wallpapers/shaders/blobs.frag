/* p2023: soft pastel shapes, a rounded flower and blobs with gentle shadows (original, procedural) */
float flower(vec2 p, vec2 c, float r, float k, float n, float rot) {
  vec2 d = p - c; float a = atan(d.y, d.x) + rot;
  return length(d) - r * (1. + k * cos(n * a));
}
float blob(vec2 p, vec2 c, float r, float seed) {
  vec2 d = p - c; float a = atan(d.y, d.x);
  return length(d) - r * (1. + .07 * sin(a * 3. + seed) + .05 * sin(a * 5. - seed * 2.));
}
void shape(inout vec3 c, float d, vec3 a, vec3 b, vec2 gdir, vec2 p, float elev) {
  float aa = 1.5 / R.x;
  float sh = sstep(elev * 2.2, -elev * .2, d - elev * .2);
  c = mix(c, c * vec3(.86, .84, .9), sh * .55 * (1. - sstep(-aa, aa, -d)));
  vec3 col = omix(a, b, clamp(dot(p, gdir) * .5 + .5, 0., 1.));
  // soft inner light near the edge, like a rounded surface
  col = mix(col, col * 1.06 + .02, exp(-max(-d, 0.) / .03) * .5);
  c = mix(c, col, sstep(aa, -aa, d));
}
vec3 image(vec2 p) {
  vec2 uv = p / R.x;
  float H = R.y / R.x;
  vec3 c = omix(hex(0xf7eefc), hex(0xeadcf6), sstep(.0, H, uv.y));
  shape(c, blob(uv, vec2(.95, H * .16), .3, 1.), hex(0xffd9c4), hex(0xffc2a8), normalize(vec2(-1., 1.)), uv - vec2(.95, H * .16), .03);
  shape(c, blob(uv, vec2(.05, H * .86), .36, 4.), hex(0xc6ecdf), hex(0xa4dcc9), normalize(vec2(1., -1.)), uv - vec2(.05, H * .86), .035);
  shape(c, blob(uv, vec2(.9, H * .78), .2, 2.5), hex(0xfbe3a6), hex(0xf6cf7a), normalize(vec2(-1., -.5)), uv - vec2(.9, H * .78), .03);
  // the flower: two rounded rosettes and a centre
  vec2 fc = vec2(.5, H * .47);
  shape(c, flower(uv, fc, .38, .09, 8., .2), hex(0xd9c2ff), hex(0xb894f5), normalize(vec2(.6, 1.)), (uv - fc) / .33, .04);
  shape(c, flower(uv, fc, .235, .11, 6., .5), hex(0xc6a6ff), hex(0x9f78ee), normalize(vec2(.6, 1.)), (uv - fc) / .2, .03);
  shape(c, length(uv - fc) - .085, hex(0xfff2dc), hex(0xffd9a8), normalize(vec2(.6, 1.)), (uv - fc) / .075, .02);
  shape(c, blob(uv, vec2(.2, H * .2), .09, 3.), hex(0xffc8de), hex(0xf7a8c8), normalize(vec2(1., 1.)), (uv - vec2(.2, H * .2)) / .09, .02);
  return c;
}
