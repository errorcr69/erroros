/* 2015: one tall pane of light in a dark blue space, its beam fanning out toward the viewer (original) */
float sdQuad(vec2 p, vec2 a, vec2 b, vec2 c, vec2 d) { // signed distance-ish for a convex quad (negative inside)
  vec2 e[4] = vec2[](b - a, c - b, d - c, a - d), v[4] = vec2[](a, b, c, d);
  float s = -1e9;
  for (int i = 0; i < 4; i++) { vec2 n = normalize(vec2(e[i].y, -e[i].x)); s = max(s, dot(p - v[i], n)); }
  return s;
}
vec3 image(vec2 p) {
  float A = R.x / R.y;
  vec2 uv = p / R.y;
  // the pane, seen at an angle: the near (left) edge is taller
  vec2 a = vec2(A * .655, .13), b = vec2(A * .775, .225), c = vec2(A * .775, .655), d = vec2(A * .655, .76);
  float q = sdQuad(uv, a, b, c, d);
  q = -q; // positive inside
  vec3 col = omix(hex(0x00030c), hex(0x021a45), sstep(1.25, .1, length((uv - vec2(A * .66, .45)) * vec2(.75, 1.))));
  // the beam: light leaving the pane toward the lower left, inside a widening wedge
  vec2 src = vec2(A * .84, .445);
  vec2 dv = uv - src;
  float ang = atan(dv.y, -dv.x);              // 0 = straight left
  float dist = length(dv);
  float top = -.33, bot = .36;                // wedge edges (radians)
  float wedge = sstep(top - .08, top + .05, ang) * sstep(bot + .1, bot - .06, ang) * step(uv.x, A * .72);
  float rays = .55 + .45 * fbm(vec2(ang * 9., 1.3), 4) + .25 * fbm(vec2(ang * 34., 7.), 3);
  float fall = exp(-max(dist - .2, 0.) * 1.15);
  vec3 bc = omix(hex(0x1c7bff), hex(0x7cc4ff), sstep(.9, .1, dist));
  col += bc * wedge * rays * fall * .42;
  // haze: dust in the air catching the light
  float dust = fbm(uv * vec2(3., 5.) + 2., 6) * .5 + .5;
  col += hex(0x2a7cff) * wedge * fall * .12 * sstep(.4, .9, dust);
  // floor plane below the pane: a pool of light and a soft reflection of the pane
  float fy = .775;
  {
    float fd = max(uv.y - fy, 0.);
    float on = sstep(-.004, .03, uv.y - fy);
    float pool = exp(-pow((uv.x - A * .55) / (.55 + fd * 2.), 2.)) * exp(-fd * 5.);
    col += hex(0x1a63d6) * pool * .3 * on;
    float refl = exp(-pow((uv.x - A * .715) / .06, 2.)) * exp(-fd * 9.);
    col += hex(0x5aa6ff) * refl * .45 * on * (.8 + .2 * gnoise(vec2(uv.x * 40., fd * 300.)));
  }
  // the pane itself: a cool white core, bluer at the rims, with a glow around it
  float inside = sstep(-.0015, .0015, q);
  float rim = sstep(.0, .05, q);
  vec3 pane = omix(hex(0x3d95ff), hex(0xd8ecff), rim);
  pane = mix(pane, hex(0xffffff), .45 * sstep(.03, .12, q) * (.75 + .25 * sstep(A * .66, A * .76, uv.x)));
  col = mix(col, pane * 1.35, inside);
  float og = max(-q, 0.);
  col += hex(0x2f86ff) * (exp(-og * 22.) * .65 + exp(-og * 5.) * .22) * (1. - inside);
  // light falloff behind and around
  col = aces(col * .95);
  vec2 v = p / R - .5;
  col *= 1. - .3 * dot(v, v) * 2.;
  return col;
}
