/* x2026 "Nova": an original ocean planet seen from orbit, layered for a zooming live wallpaper.
   Layers: SKY (space, nebula, stars), PLANET (sphere + atmosphere, black outside), MASK (planet coverage, white = opaque).
   No define: the composite. */
const vec3 L = normalize(vec3(-.5, -.85, .45));
float starf(vec2 p, float sc) {
  vec2 g = floor(p / sc), f = fract(p / sc) - .5;
  vec2 h = hash22(g) - .5;
  float b = hash12(g + 7.1);
  float d = length(f - h * .8) * sc;
  if (b < .965) return 0.;
  return exp(-d * d / (.9 + (b - .965) * 75.)) * (.4 + (b - .965) * 20.);
}
vec3 sky(vec2 p, vec2 uv, float A) {
  vec3 c = omix(hex(0x020413), hex(0x0b0f33), sstep(0., 1.1, uv.y));
  float n = clamp(fbm(uv * vec2(2.2, 1.6) + vec2(3.1, 1.2), 5) * .5 + .5, 0., 1.);
  float n2 = clamp(fbm(uv * 4.5 + vec2(9.3, 2.7), 4) * .5 + .5, 0., 1.);
  vec3 neb = mix(hex(0x3a1d7a), hex(0x1d5fbf), n2);
  float band = gauss(uv.y - .18 - .25 * uv.x / A + .05 * sin(uv.x * 4.), .16);
  c += neb * pow(n, 2.2) * band * 1.1;
  c += hex(0xff7ab8) * .25 * pow(n2, 4.) * band;
  c += vec3(.9, .95, 1.) * (starf(p, 9.) * .9 + starf(p + 37., 23.) * 1.4);
  return c;
}
// planet: centre and radius in uv (y-down, uv = p / R.y)
vec4 planet(vec2 uv, float A, out float cover) {
  vec2 O = vec2(A * .5, .86); float Rr = .56;
  vec2 d = (uv - O) / Rr; float r = length(d);
  float aa = 1.6 / (R.y * Rr);
  cover = sstep(1. + aa, 1. - aa, r);
  vec3 col = vec3(0.);
  if (r < 1. + aa) {
    vec3 n = vec3(d.x, d.y, sqrt(max(1. - r * r, 0.)));
    // rotate so we look slightly down onto the globe
    vec3 q = n; float a = .35; q = vec3(q.x, q.y * cos(a) - q.z * sin(a), q.y * sin(a) + q.z * cos(a));
    float land = fbm3(q * 3.2 + vec3(2.1, 0., 1.3), 7);
    float clouds = fbm3(q * vec3(6., 14., 6.) + vec3(0., 4.2, 1.), 6);
    vec3 ocean = omix(hex(0x06245e), hex(0x0f6fb3), sstep(.2, .55, land));
    vec3 ground = omix(hex(0x1f7a6e), hex(0xd9b27c), sstep(.58, .72, land));
    vec3 surf = land > .56 ? ground : ocean;
    surf = mix(surf, vec3(.95), sstep(.55, .75, clouds) * .9);
    float lit = max(dot(n, L), 0.);
    float term = sstep(-.15, .3, dot(n, L));
    col = surf * (.04 + 1.15 * lit) * term;
    float spec = pow(max(dot(reflect(-L, n), vec3(0., 0., 1.)), 0.), 40.) * (land > .56 ? 0. : 1.);
    col += hex(0xfff2d8) * spec * .5 * term;
    float fres = pow(1. - n.z, 3.);
    col = mix(col, hex(0x6fc6ff) * (.25 + 1.2 * term), fres * .75);
  }
  // atmosphere halo just outside the limb
  float halo = exp(-max(r - 1., 0.) * Rr * 60.) * (r > 1. - aa ? 1. : 0.);
  float sideLit = .35 + .65 * sstep(-.4, .7, dot(normalize(vec3(d, 0.)), L));
  vec3 atm = hex(0x7ad3ff) * halo * sideLit * 1.3;
  return vec4(col * cover + atm, max(cover, halo * sideLit));
}
vec3 image(vec2 p) {
  float A = R.x / R.y;
  vec2 uv = p / R.y;
  float cover;
  vec4 pl = planet(uv, A, cover);
#ifdef SKY
  return sky(p, uv, A);
#elif defined(PLANET)
  return pl.rgb;
#elif defined(MASK)
  return vec3(pl.a);
#else
  vec3 s = sky(p, uv, A);
  return s * (1. - cover) + pl.rgb;
#endif
}
