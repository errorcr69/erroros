/* i2017: dark, glossy ribbons of coloured paint twirled into a swirl (original, procedural) */
vec2 twirl(vec2 p, vec2 c, float k, float s) {
  vec2 d = p - c; float r = length(d);
  float a = k * exp(-r * r / (s * s));
  float cs = cos(a), sn = sin(a);
  return c + vec2(cs * d.x - sn * d.y, sn * d.x + cs * d.y);
}
float height(vec2 uv, out float idx) {
  vec2 w = uv;
  w = twirl(w, vec2(.58, .95), 5.2, .55);
  w = twirl(w, vec2(.3, 1.55), -3.4, .38);
  w += .06 * vec2(fbm(w * 2.5, 4), fbm(w * 2.5 + 7., 4));
  float s = (w.x * .8 + w.y * .55) * 4.2;
  idx = floor(s);
  float f = fract(s);
  // a ribbon of paint across part of each band; the rest is the dark ground
  float wd = .38 + .18 * sin(idx * 2.7);
  float rb = sstep(.0, .08, f) * sstep(wd, wd - .1, f);
  return rb * (.55 + .45 * sin(clamp(f / wd, 0., 1.) * PI));
}
vec3 image(vec2 p) {
  vec2 uv = p / R.x;
  float idx;
  float h = height(uv, idx);
  vec3 pal[5] = vec3[](hex(0xff2e7e), hex(0x6a35ff), hex(0x1aa8ff), hex(0xb23cff), hex(0xff7d3a));
  int k = int(mod(idx, 5.) + 5.) % 5;
  vec3 col = pal[k];
  // a gradient within each ribbon, toward its neighbour's colour
  col = omix(col, pal[(k + 1) % 5], .35 * sstep(.2, .9, fract(idx * .37 + uv.y * .3)));
  // light the paint like a glossy surface
  float e = .0008, i2;
  float hx = height(uv + vec2(e, 0.), i2) - h, hy = height(uv + vec2(0., e), i2) - h;
  vec3 n = normalize(vec3(-hx / e * .004, -hy / e * .004, 1.));
  float dif = clamp(dot(n, normalize(vec3(-.45, -.6, .65))), 0., 1.);
  float spec = pow(max(dot(n, normalize(vec3(-.3, -.4, 1.))), 0.), 50.);
  vec3 c = col * h * (.35 + .8 * dif) + vec3(1., .95, .92) * spec * .5 * h;
  c = mix(hex(0x040208), c, sstep(.0, .15, h));
  // depth: paint fades into darkness toward the edges and the top
  float v = exp(-pow(length((uv - vec2(.52, 1.2)) * vec2(1.05, .6)) * 1.45, 2.));
  c *= mix(.05, 1.05, v);
  c *= mix(.4, 1., sstep(.02, .3, p.y / R.y));
  return c;
}
