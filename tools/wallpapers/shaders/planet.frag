/* i2007: an earth-like planet seen from space (original, procedural: continents, clouds, atmosphere) */
mat3 rotY(float a) { float c = cos(a), s = sin(a); return mat3(c, 0, -s, 0, 1, 0, s, 0, c); }
mat3 rotX(float a) { float c = cos(a), s = sin(a); return mat3(1, 0, 0, 0, c, s, 0, -s, c); }
vec3 image(vec2 p) {
  vec2 uv = (p - R * vec2(.5, .53)) / R.x;
  float rad = .46;
  vec3 c = vec3(0);
  // stars and a faint galactic dust band
  vec2 g = floor(p / 3.);
  float st = step(.9978, hash12(g)) * pow(hash12(g + 5.), 3.);
  c += vec3(st) * mix(vec3(.8, .85, 1.), vec3(1., .9, .8), hash12(g + 9.));
  c += hex(0x1a2340) * .25 * sstep(.6, 1., fbmv(p / R.x * 3. + 1., 5)) ;
  float r = length(uv);
  vec3 L = normalize(vec3(-.62, .42, .66));
  if (r < rad * 1.12) {
    // atmosphere halo outside the disc
    float h = (r - rad) / rad;
    vec3 sphere = vec3(0);
    if (r < rad) {
      vec3 n = vec3(uv / rad, 0.); n.y = -n.y; n.z = sqrt(max(1. - dot(n.xy, n.xy), 0.));
      vec3 q = rotX(.18) * rotY(1.9) * n;
      // continents
      float land = fbm3(q * 2.2 + 3., 7);
      land += .12 * fbm3(q * 7. + 1., 5) - .1;
      float lat = abs(q.y);
      float isLand = sstep(.5, .515, land);
      vec3 ocean = omix(hex(0x02133a), hex(0x07306e), sstep(.25, .5, land));
      ocean = mix(ocean, hex(0x16679a), .4 * sstep(.47, .5, land));         // shallow shelves
      vec3 grn = omix(hex(0x1f4a1c), hex(0x4c6a2e), sstep(.5, .66, land + .1 * fbm3(q * 12., 3)));
      vec3 dry = omix(hex(0x7a6440), hex(0xb39a6e), sstep(.45, .7, fbm3(q * 6. + 7., 4)));
      float arid = sstep(.5, .7, fbm3(q * 1.6 + 11., 4) + (.32 - abs(lat - .3)) * .7);
      vec3 lnd = mix(grn, dry, arid * .8);
      lnd *= .85 + .3 * fbm3(q * 18. + 4., 4);
      lnd = mix(lnd, hex(0xe8eef4), sstep(.9, .95, lat + .05 * fbm3(q * 6., 3)));  // ice caps
      vec3 surf = mix(ocean, lnd, isLand);
      surf = mix(surf, hex(0xe8eef4), sstep(.91, .96, lat + .04 * fbm3(q * 5., 3)) * (1. - isLand));
      // clouds: swirled bands
      vec3 qc = q + .22 * (vec3(fbm3(q * 2.5 + 2., 5), fbm3(q * 2.5 + 5., 5), fbm3(q * 2.5 + 8., 5)) - .5);
      float cl = fbm3(qc * vec3(4.5, 9., 4.5) + 20., 8);
      float wisp = fbm3(qc * vec3(9., 22., 9.) + 3., 6);
      float clouds = sstep(.53, .72, cl + .12 * (wisp - .5)) * .92 + .25 * sstep(.55, .75, wisp) * sstep(.4, .55, cl);
      float dif = clamp(dot(n, L), 0., 1.);
      float term = sstep(-.08, .25, dot(n, L));
      vec3 col = surf * (.015 + 1.1 * dif);
      // sun glint on the oceans
      vec3 H = normalize(L + vec3(0, 0, 1));
      col += hex(0xfff2d8) * pow(max(dot(n, H), 0.), 60.) * .6 * (1. - isLand) * (1. - clouds);
      vec3 cc = hex(0xffffff) * (.02 + 1.15 * dif);
      col = mix(col, cc, clouds * term);
      // city lights on the night side
      float night = sstep(.05, -.25, dot(n, L));
      col += hex(0xffb658) * night * isLand * (1. - clouds) * step(.82, vnoise3(q * 80.)) * .35;
      // atmosphere: blue rim, stronger at the limb
      float limb = pow(1. - n.z, 2.5);
      col = mix(col, hex(0x5aa9ff) * (.15 + 1.2 * dif), limb * .65 * term);
      col *= mix(.0, 1., sstep(-.35, .1, dot(n, L)) * .9 + .1);
      sphere = col;
      c = mix(c, sphere, sstep(rad, rad - 1.5 / R.x, r));
    }
    // glow beyond the limb, lit on the sun side
    vec2 dir = uv / max(r, 1e-4);
    float side = pow(clamp(dot(vec3(dir.x, -dir.y, .2), L) * .9 + .35, 0., 1.), 1.6);
    float halo = exp(-max(h, 0.) * 38.) * step(rad, r);
    c += hex(0x3f8cff) * halo * side * 1.1;
    c += hex(0x9cd0ff) * exp(-max(h, 0.) * 140.) * step(rad, r) * side * .8;
  }
  c = aces(c * 1.2);
  return c;
}
