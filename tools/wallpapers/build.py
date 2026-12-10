#!/usr/bin/env python3
"""Render, encode and thumbnail every ErrorOS wallpaper.
   python3 tools/wallpapers/build.py [id ...]      (no ids: everything)
   Needs node + playwright (render.js) and Pillow. Outputs:
     eras/<file>.webp      era defaults (same paths the era CSS already uses)
     walls/<id>.webp       extra wallpapers
     walls/thumbs/<id>.webp  small previews for the picker
"""
import os, sys, subprocess, io
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
TMP = os.environ.get('WALL_TMP', '/tmp/erroros-walls')
DESK, PHONE = (2880, 1800), (1290, 2796)
MAXKB = 350
# id, shader, size, defines, output (relative to repo), quality
WALLS = [
  ('2001-hills',      'meadow',   DESK,  [], 'eras/2001-hills.webp', 84),
  ('2007-wall',       'aurora',   DESK,  [], 'eras/2007-wall.webp', 82),
  ('2015-wall',       'beam',     DESK,  [], 'eras/2015-wall.webp', 82),
  ('2021-wall',       'bloom',    DESK,  [], 'eras/2021-wall.webp', 84),
  ('2021-dark',       'bloom',    DESK,  ['DARK'], 'walls/2021-dark.webp', 84),
  ('2027-wall-light', 'silk',     DESK,  [], 'eras/2027-wall-light.webp', 84),
  ('2027-wall',       'silk',     DESK,  ['DARK'], 'eras/2027-wall.webp', 84),
  ('m2001-wall',      'swoosh',   DESK,  [], 'eras/m2001-wall.webp', 84),
  ('m2020-wall',      'dunes',    DESK,  [], 'eras/m2020-wall.webp', 84),
  ('m2020-dark',      'dunes',    DESK,  ['DARK'], 'walls/m2020-dark.webp', 84),
  ('i2007-earth',     'planet',   PHONE, [], 'eras/i2007-earth.webp', 84),
  ('i2013-wall',      'bokeh',    PHONE, [], 'eras/i2013-wall.webp', 84),
  ('i2017-wall',      'swirl',    PHONE, [], 'eras/i2017-wall.webp', 84),
  ('i2025-wall',      'waves',    PHONE, [], 'eras/i2025-wall.webp', 84),
  ('i2027-wall',      'waves',    PHONE, ['ALT'], 'eras/i2027-wall.webp', 84),
  ('p2009-wall',      'tech',     PHONE, [], 'eras/p2009-wall.webp', 84),
  ('p2011-wall',      'tech',     PHONE, ['ALT'], 'eras/p2011-wall.webp', 84),
  ('p2014-wall',      'paper',    PHONE, [], 'eras/p2014-wall.webp', 86),
  ('p2023-wall',      'blobs',    PHONE, [], 'eras/p2023-wall.webp', 84),
  ('l2008-wall',      'ribbons',  DESK,  [], 'eras/l2008-wall.webp', 84),
  ('l2008-blue',      'ribbons',  DESK,  ['BLUE'], 'walls/l2008-blue.webp', 84),
  ('l2026g-wall',     'folds',    DESK,  [], 'eras/l2026g-wall.webp', 84),
  ('l2026g-dark',     'folds',    DESK,  ['DARK'], 'walls/l2026g-dark.webp', 84),
  ('l2026k-wall',     'ridges',   DESK,  [], 'eras/l2026k-wall.webp', 84),
  ('l2026k-dark',     'ridges',   DESK,  ['DARK'], 'walls/l2026k-dark.webp', 84),
]
EXTRA = [  # rendered for desktop and phone
  ('dawn-lake', 'lake'), ('ocean', 'ocean'), ('milky-way', 'stars'), ('forest-fog', 'forest'),
  ('mesh', 'mesh'), ('liquid-metal', 'metal'), ('neon-city', 'neon'), ('cloud-sea', 'prism'),
]
for i, s in EXTRA:
  WALLS.append((i, s, DESK, [], f'walls/{i}.webp', 84))
  WALLS.append((i + '-phone', s, PHONE, ['PHONE'], f'walls/{i}-phone.webp', 84))

def encode(png, out, q):
  im = Image.open(png).convert('RGB')
  while True:
    b = io.BytesIO(); im.save(b, 'WEBP', quality=q, method=6)
    if b.tell() <= MAXKB * 1024 or q <= 50: break
    q -= 4
  open(out, 'wb').write(b.getvalue())
  tid = os.path.splitext(os.path.basename(out))[0]
  tw = 400 if im.width > im.height else 220
  th = round(im.height * tw / im.width)
  t = im.resize((tw, th), Image.LANCZOS)
  t.save(os.path.join(ROOT, 'walls/thumbs', tid + '.webp'), 'WEBP', quality=80, method=6)
  im.resize((im.width // 2, im.height // 2), Image.LANCZOS).save(os.path.join(TMP, tid + '-half.jpg'), quality=90)
  return q, b.tell()

def main(ids):
  os.makedirs(TMP, exist_ok=True); os.makedirs(os.path.join(ROOT, 'walls/thumbs'), exist_ok=True)
  for wid, sh, (w, h), defs, out, q in WALLS:
    if ids and wid not in ids and sh not in ids: continue
    png = os.path.join(TMP, wid + '.png')
    subprocess.run(['node', os.path.join(HERE, 'render.js'), sh, str(w), str(h), png, *([] if any(d.startswith('SS=') for d in defs) else ['SS=2']), *defs], check=True)
    q2, n = encode(png, os.path.join(ROOT, out), q)
    print(f'  {out}: q{q2} {n // 1024} KB')

if __name__ == '__main__': main(sys.argv[1:])
