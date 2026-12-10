/* Extra: a calm ocean horizon at golden hour (original, procedural) */
vec3 sky(vec2 uv, float A, float hor, vec2 sun) {
  float y = uv.y / hor;
  vec3 c = omix(hex(0x2b5d9c), hex(0x86a9cf), sstep(.0, .7, y));
  c = omix(c, hex(0xf2c79a), sstep(.6, 1., y));
  float d = length((uv - sun) * vec2(1., 1.2));
  c += hex(0xffe4b0) * (sstep(.024, .021, d) * 1.6 + .55 * exp(-d * 10.) + .25 * exp(-d * 3.));
  // soft layered clouds lit from below
  vec2 q = vec2(uv.x * 1.3, uv.y * 4.5);
  float cl = fbm(q + vec2(fbm(q * .7 + 2., 4), 0.) * .6 + 7., 6);
  float m = sstep(.0, .35, cl + .12) * sstep(.08, .3, y) * sstep(.95, .72, y);
  float lit = sstep(.6, 1., y) * .6 + .4 * exp(-d * 3.);
  vec3 cc = mix(hex(0x8a93b8), hex(0xffd2a8), lit);
  cc = mix(cc, hex(0xfff0dc), sstep(.1, .5, cl) * lit * .5);
  c = mix(c, cc, m * .85);
  return c;
}
vec3 image(vec2 p) {
  float A = R.x / R.y;
  vec2 uv = p / R.y;
#ifdef PHONE
  float hor = .58;
#else
  float hor = .6;
#endif
  vec2 sun = vec2(A * .5 + .12 * min(A, 1.), hor - .05);
  if (uv.y < hor - 1. / R.y) return sky(uv, A, hor, sun);
  float dz = max(uv.y - hor, 1e-4);
  float z = 1. / (dz * 5. + .004);
  // wave normals from layered noise on the sea plane
  vec2 sp = vec2((uv.x - A * .5) * z, z * 2.);
  float e = .02;
  vec2 sc = vec2(.9, 2.2);
  float h0 = fbm(sp * sc, 6), hx = fbm((sp + vec2(e, 0.)) * sc, 6), hy = fbm((sp + vec2(0., e)) * sc, 6);
  float amp = mix(.08, .03, sstep(.0, .3, dz));
  vec3 n = normalize(vec3((h0 - hx) / e * amp, 1., (h0 - hy) / e * amp * 1.6));
  vec3 vdir = normalize(vec3(uv.x - A * .5, -dz * 1.2 - .02, 1.));
  vec3 rdir = reflect(vdir, n);
  // the colour the sea reflects: the sky at the mirrored height
  float ry = clamp(hor - rdir.y * 1.2, 0., hor - .002);
  vec3 refl = sky(vec2(uv.x + rdir.x * .1, ry), A, hor, sun);
  float fres = .12 + .88 * pow(1. - clamp(-rdir.y * 0. - vdir.y * 2.2 + .02, 0., 1.), 4.);
  vec3 deep = omix(hex(0x1d4f7c), hex(0x0b2440), sstep(.0, .4, dz));
  vec3 c = mix(deep, refl, fres);
  // the sun's glitter path
  vec3 sd = normalize(vec3(sun.x - A * .5, (hor - sun.y) * 1.2, 1.));
  float gl = pow(max(dot(rdir, sd), 0.), 300.);
  float path = exp(-pow((uv.x - sun.x) / (.03 + dz * .55), 2.));
  c += hex(0xffe0b0) * (gl * 3. + path * sstep(.6, .85, h0 * .5 + .5) * .6) * exp(-dz * 2.5);
  c = mix(c, hex(0xf0c9a0), .5 * exp(-dz * 150.));        // haze at the horizon
  return c;
}
