#!/usr/bin/env python3
"""90s-style tiled wallpapers for the 1995 era: small seamless tiles, quantised with ordered dithering.
   python3 tools/wallpapers/tiles95.py  ->  walls/95-clouds.webp, walls/95-weave.webp (+ thumbs)"""
import os, numpy as np
from PIL import Image
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
rng = np.random.default_rng(1995)

def pnoise(w, h, f):  # periodic value noise via random lattice + cosine interpolation, tileable
  g = rng.random((f[1], f[0]))
  ys, xs = np.mgrid[0:h, 0:w]
  fx, fy = xs * f[0] / w, ys * f[1] / h
  x0, y0 = np.floor(fx).astype(int), np.floor(fy).astype(int)
  tx, ty = fx - x0, fy - y0
  tx, ty = (1 - np.cos(tx * np.pi)) / 2, (1 - np.cos(ty * np.pi)) / 2
  x1, y1 = (x0 + 1) % f[0], (y0 + 1) % f[1]
  a, b, c, d = g[y0 % f[1], x0 % f[0]], g[y0 % f[1], x1], g[y1, x0 % f[0]], g[y1, x1]
  return (a * (1 - tx) + b * tx) * (1 - ty) + (c * (1 - tx) + d * tx) * ty

BAYER = np.array([[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]]) / 16 - .5

def quantise(rgb, pal):
  h, w, _ = rgb.shape
  d = BAYER[np.arange(h)[:, None] % 4, np.arange(w)[None, :] % 4][..., None] * 34
  x = np.clip(rgb + d, 0, 255)
  pal = np.array(pal, float)
  idx = np.argmin(((x[:, :, None, :] - pal[None, None]) ** 2).sum(-1), -1)
  return pal[idx].astype(np.uint8)

def save(img, name, scale=2):
  big = img.resize((img.width * scale, img.height * scale), Image.NEAREST)
  big.save(os.path.join(ROOT, 'walls', name + '.webp'), 'WEBP', lossless=True, method=6)
  # thumb: the tile repeated, like it shows on the desktop
  t = Image.new('RGB', (400, 250))
  for y in range(0, 250, big.height // 2):
    for x in range(0, 400, big.width // 2):
      t.paste(img, (x, y))
  t.save(os.path.join(ROOT, 'walls/thumbs', name + '.webp'), 'WEBP', quality=85)

def clouds():
  W, H = 320, 200
  n = sum(pnoise(W, H, (4 * 2 ** o, 3 * 2 ** o)) * .5 ** o for o in range(5)) / 1.9
  sky_top, sky_bot = np.array([40, 96, 212.]), np.array([120, 172, 240.])
  t = np.linspace(0, 1, H)[:, None, None]
  # the tile must wrap vertically too, so the sky gradient is a gentle cosine
  t = (1 - np.cos(t * 2 * np.pi)) / 2
  sky = sky_top * (1 - t) + sky_bot * t
  m = np.clip((n - .48) / .2, 0, 1)[..., None]
  shade = np.clip((n - .5) * 3.2, 0, 1)[..., None]
  cloud = np.array([176, 188, 214.]) * (1 - shade) + np.array([255, 255, 255.]) * shade
  rgb = sky * (1 - m) + cloud * m
  pal = [(32, 80, 200), (48, 104, 216), (72, 128, 224), (104, 156, 236), (136, 180, 244), (168, 188, 220), (200, 212, 236), (232, 238, 250), (255, 255, 255)]
  save(Image.fromarray(quantise(rgb, pal)), '95-clouds')

def weave():
  W = H = 32
  ys, xs = np.mgrid[0:H, 0:W]
  over = ((xs // 8 + ys // 8) % 2 == 0)
  band = np.where(over, (ys % 8) / 7., (xs % 8) / 7.)
  base = np.array([0, 128, 128.])
  hi, lo = np.array([96, 192, 192.]), np.array([0, 80, 88.])
  shade = np.sin(band * np.pi)[..., None]
  rgb = lo * (1 - shade) + hi * shade
  edge = (np.where(over, ys % 8, xs % 8) == 0)[..., None]
  rgb = np.where(edge, np.array([0, 56, 64.]), rgb)
  pal = [(0, 56, 64), (0, 80, 88), (0, 128, 128), (64, 160, 160), (96, 192, 192)]
  save(Image.fromarray(quantise(rgb, pal)), '95-weave', 2)

def bricks():
  W, H = 64, 32
  ys, xs = np.mgrid[0:H, 0:W]
  row = ys // 8
  off = (row % 2) * 8
  mortar = (ys % 8 == 7) | ((xs + off) % 16 == 15)
  n = pnoise(W, H, (8, 4)) * 40 - 20
  rgb = np.where(mortar[..., None], np.array([150, 150, 140.]), np.array([128, 32, 24.]) + n[..., None] * np.array([1, .4, .3]))
  pal = [(96, 24, 16), (128, 32, 24), (160, 48, 32), (150, 150, 140), (110, 110, 100)]
  save(Image.fromarray(quantise(rgb, pal)), '95-bricks', 2)

if __name__ == '__main__':
  os.makedirs(os.path.join(ROOT, 'walls/thumbs'), exist_ok=True)
  clouds(); weave(); bricks()
  print('ok')
