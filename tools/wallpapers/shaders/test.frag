vec3 image(vec2 p) {
  vec2 uv = p / R.y;
  float n = fbm(uv * 3., 8) * .5 + .5;
  vec2 q = vec2(fbm(uv * 2. + 1.3, 6), fbm(uv * 2. + 7.1, 6));
  float m = fbm(uv * 2. + q * 1.5, 8);
  return mix(hex(0x102040), hex(0xffc080), m * .5 + .5) * n;
}
