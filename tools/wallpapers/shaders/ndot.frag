/* n2026 "Clear" phone: a monochrome halftone. Soft out-of-focus light shapes are sampled on a square dot grid,
   each dot sized by the brightness under it, with one red dot. Original artwork. */
float field(vec2 uv) {
  /* uv: 0..1 across, 0..H/W down */
  float a = gauss(length(uv - vec2(.86, .22)), .2);           /* a large glow, upper right */
  float r = length(uv - vec2(.30, 1.38));
  float ring = gauss(r - .56, .035) * .62 * smoothstep(.15, .75, uv.x + (1.6 - uv.y));                                        /* a wide soft arc, lower left */
  float band = gauss(dot(uv - vec2(.5, 1.05), normalize(vec2(.62, -1.))), .04) * .2; /* a diagonal sheen */
  float n = fbm(uv * 2.6 + 4.1, 4) * .12;
  float v = a * .8 + ring + band + n;
  v *= smoothstep(2.3, 1.6, uv.y) * .85 + .15;
  return clamp(v, 0., 1.);
}
vec3 image(vec2 p) {
  float S = R.x / 44.;                          /* dot pitch: 44 columns across */
  vec2 cell = floor(p / S), c = (cell + .5) * S;
  vec2 uv = c / R.x;
  float v = field(uv);
  float rad = S * .5 * (.18 + .7 * pow(v, 1.1));
  float d = length(p - c);
  float dot_ = 1. - smoothstep(rad - .9, rad + .9, d);
  vec3 bg = mix(hex(0x0b0b0c), hex(0x111113), p.y / R.y);
  vec3 ink = mix(hex(0x2c2c2f), hex(0xdcdcd8), smoothstep(.08, 1., v));
  /* the one red dot */
  bool red = cell == floor(vec2(.1, .74) * R.x / S);
  if (red) { ink = hex(0xd71921) * 1.4; rad = S * .42; dot_ = 1. - smoothstep(rad - .9, rad + .9, d); }
  return mix(bg, ink, dot_);
}
