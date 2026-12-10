/* Offline wallpaper renderer: GLSL fragment shader -> PNG, in headless Chromium (WebGL2, SwiftShader).
   node render.js <shader> <width> <height> <out.png> [DEFINE=value ...]
   The shader file (shaders/<shader>.frag) defines  vec3 image(vec2 p)  where p is the pixel position
   (origin top-left, y down) and returns a LINEAR colour. render.js adds shaders/common.glsl, supersampling,
   gamma and triangular dithering. Rows are drawn in strips so the GPU process never stalls. */
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const [name, W, H, out, ...defs] = process.argv.slice(2);
if (!out) { console.error('usage: node render.js <shader> <w> <h> <out.png> [K=V ...]'); process.exit(1); }
const dir = path.join(__dirname, 'shaders');
const common = fs.readFileSync(path.join(dir, 'common.glsl'), 'utf8');
const body = fs.readFileSync(path.join(dir, name + '.frag'), 'utf8');
const D = defs.map(d => { const [k, v = '1'] = d.split('='); return `#define ${k} ${v}`; }).join('\n');
const src = `#version 300 es
precision highp float;
precision highp int;
uniform vec2 R;
out vec4 fragColor;
${D}
#ifndef SS
#define SS 1
#endif
${common}
#line 1 1
${body}
void main() {
  vec2 p = vec2(gl_FragCoord.x, R.y - gl_FragCoord.y);
  vec3 c = vec3(0.);
  for (int j = 0; j < SS; j++) for (int i = 0; i < SS; i++) {
    vec2 o = (vec2(float(i), float(j)) + .5) / float(SS) - .5;
    c += image(p + o);
  }
  c /= float(SS * SS);
  c = toSRGB(max(c, 0.));
  float n = hash12(p * .913 + 3.1) + hash12(p * 1.37 + 11.7) - 1.;
  c += n / 255. * 1.25;
  fragColor = vec4(clamp(c, 0., 1.), 1.);
}`;
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await b.newPage();
  const t0 = Date.now();
  const res = await p.evaluate(async ({ src, W, H }) => {
    const c = document.createElement('canvas'); c.width = W; c.height = H; document.body.append(c);
    const gl = c.getContext('webgl2', { preserveDrawingBuffer: true, antialias: false });
    const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o; };
    const pr = gl.createProgram();
    gl.attachShader(pr, sh(gl.VERTEX_SHADER, '#version 300 es\nin vec2 a;void main(){gl_Position=vec4(a,0.,1.);}'));
    gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, src));
    gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(pr));
    gl.useProgram(pr);
    const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(pr, 'a'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    gl.uniform2f(gl.getUniformLocation(pr, 'R'), W, H);
    gl.viewport(0, 0, W, H); gl.enable(gl.SCISSOR_TEST);
    const strip = 48;
    for (let y = 0; y < H; y += strip) {
      gl.scissor(0, y, W, Math.min(strip, H - y)); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.finish();
      if ((y / strip) % 8 === 0) await new Promise(r => setTimeout(r, 0));
    }
    return c.toDataURL('image/png');
  }, { src, W: +W, H: +H });
  fs.writeFileSync(out, Buffer.from(res.split(',')[1], 'base64'));
  console.log(`${name} ${W}x${H} ${defs.join(' ')} -> ${out} in ${((Date.now() - t0) / 1000).toFixed(1)}s`);
  await b.close();
})().catch(e => { console.error(String(e.message || e)); process.exit(1); });
