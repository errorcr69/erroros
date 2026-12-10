/* shared helpers for the wallpaper shaders (linear-light colour in, sRGB out) */
#define PI 3.14159265
#define TAU 6.2831853
float hash12(vec2 p) { vec3 p3 = fract(vec3(p.xyx) * .1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }
vec2 hash22(vec2 p) { vec3 p3 = fract(vec3(p.xyx) * vec3(.1031, .1030, .0973)); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.xx + p3.yz) * p3.zy); }
vec3 hash32(vec2 p) { vec3 p3 = fract(vec3(p.xyx) * vec3(.1031, .1030, .0973)); p3 += dot(p3, p3.yxz + 33.33); return fract((p3.xxy + p3.yzz) * p3.zyx); }
float hash11(float p) { p = fract(p * .1031); p *= p + 33.33; p *= p + p; return fract(p); }

/* gradient noise, -1..1 */
float gnoise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  vec2 u = f * f * f * (f * (f * 6. - 15.) + 10.);
  vec2 ga = hash22(i) * 2. - 1., gb = hash22(i + vec2(1, 0)) * 2. - 1., gc = hash22(i + vec2(0, 1)) * 2. - 1., gd = hash22(i + vec2(1, 1)) * 2. - 1.;
  float a = dot(ga, f), b = dot(gb, f - vec2(1, 0)), c = dot(gc, f - vec2(0, 1)), d = dot(gd, f - vec2(1, 1));
  return 1.6 * mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}
/* value noise 0..1 */
float vnoise(vec2 p) {
  vec2 i = floor(p), f = fract(p); vec2 u = f * f * (3. - 2. * f);
  return mix(mix(hash12(i), hash12(i + vec2(1, 0)), u.x), mix(hash12(i + vec2(0, 1)), hash12(i + vec2(1, 1)), u.x), u.y);
}
const mat2 ROT = mat2(.8, .6, -.6, .8);
float fbm(vec2 p, int oct) { float s = 0., a = .5; for (int i = 0; i < 10; i++) { if (i >= oct) break; s += a * gnoise(p); p = ROT * p * 2.03 + 17.1; a *= .5; } return s; }
float fbmv(vec2 p, int oct) { float s = 0., a = .5, t = 0.; for (int i = 0; i < 10; i++) { if (i >= oct) break; s += a * vnoise(p); t += a; p = ROT * p * 2.02 + 9.7; a *= .5; } return s / t; }
float ridged(vec2 p, int oct) { float s = 0., a = .5, w = 1.; for (int i = 0; i < 10; i++) { if (i >= oct) break; float n = 1. - abs(gnoise(p)); n *= n; s += n * a * w; w = clamp(n * 1.6, 0., 1.); p = ROT * p * 2.07 + 5.3; a *= .5; } return s; }

/* colour: sRGB hex -> linear */
vec3 lin(vec3 c) { return pow(c, vec3(2.2)); }
vec3 hex(int h) { return lin(vec3(float((h >> 16) & 255), float((h >> 8) & 255), float(h & 255)) / 255.); }
vec3 toSRGB(vec3 c) { return mix(c * 12.92, 1.055 * pow(c, vec3(1. / 2.4)) - .055, step(.0031308, c)); }
/* OKLab for perceptual gradients */
vec3 oklab(vec3 c) {
  vec3 l = mat3(.4122214708, .2119034982, .0883024619, .5363325363, .6806995451, .2817188376, .0514459929, .1073969566, .6299787005) * c;
  l = pow(max(l, 0.), vec3(1. / 3.));
  return mat3(.2104542553, 1.9779984951, .0259040371, .7936177850, -2.4285922050, .7827717662, -.0040720468, .4505937099, -.8086757660) * l;
}
vec3 unoklab(vec3 c) {
  vec3 l = mat3(1., 1., 1., .3963377774, -.1055613458, -.0894841775, .2158037573, -.0638541728, -1.2914855480) * c;
  l = l * l * l;
  return mat3(4.0767416621, -1.2684380046, -.0041960863, -3.3077115913, 2.6097574011, -.7034186147, .2309699292, -.3413193965, 1.7076147010) * l;
}
vec3 omix(vec3 a, vec3 b, float t) { return unoklab(mix(oklab(a), oklab(b), t)); }
float luma(vec3 c) { return dot(c, vec3(.2126, .7152, .0722)); }
vec3 sat(vec3 c, float s) { float l = luma(c); return max(mix(vec3(l), c, s), 0.); }
/* filmic tonemap for glows (keeps highlights soft) */
vec3 aces(vec3 x) { return clamp((x * (2.51 * x + .03)) / (x * (2.43 * x + .59) + .14), 0., 1.); }
float sstep(float a, float b, float x) { float t = clamp((x - a) / (b - a), 0., 1.); return t * t * t * (t * (t * 6. - 15.) + 10.); }
float gauss(float x, float s) { return exp(-x * x / (2. * s * s)); }
/* 3D value noise and fbm (for spheres) */
float hash13(vec3 p3) { p3 = fract(p3 * .1031); p3 += dot(p3, p3.zyx + 31.32); return fract((p3.x + p3.y) * p3.z); }
float vnoise3(vec3 p) {
  vec3 i = floor(p), f = fract(p); vec3 u = f * f * (3. - 2. * f);
  return mix(mix(mix(hash13(i), hash13(i + vec3(1, 0, 0)), u.x), mix(hash13(i + vec3(0, 1, 0)), hash13(i + vec3(1, 1, 0)), u.x), u.y),
             mix(mix(hash13(i + vec3(0, 0, 1)), hash13(i + vec3(1, 0, 1)), u.x), mix(hash13(i + vec3(0, 1, 1)), hash13(i + vec3(1, 1, 1)), u.x), u.y), u.z);
}
float fbm3(vec3 p, int oct) { float s = 0., a = .5, t = 0.; for (int i = 0; i < 10; i++) { if (i >= oct) break; s += a * vnoise3(p); t += a; p = p * 2.03 + vec3(1.7, 9.2, 3.1); a *= .5; } return s / t; }
