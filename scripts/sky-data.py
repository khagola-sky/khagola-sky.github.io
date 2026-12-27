"""Makes src/data/stars.ts and src/assets/milky-way.webp.

They are committed, so this is needed only to change them. It needs Pillow and
numpy, and two files. Their terms are in public/licences.txt.

1. The bright stars of the Hipparcos catalogue as CSV, from the TAP service of
   ESA's archive, https://gea.esac.esa.int/tap-server/tap/sync, with
     select hip, ra, de, pmra, pmde, vmag, b_v from public.hipparcos where vmag <= 6.5
2. The large JPEG of the Milky Way panorama by ESO/S. Brunier,
   https://www.eso.org/public/images/eso0932a/

  python3 scripts/sky-data.py hipparcos.csv eso0932a.jpg
"""
import base64
import csv
import struct
import sys

import numpy as np
from PIL import Image, ImageFilter

catalogue, panorama = sys.argv[1:3]

# Stars: right ascension, declination, magnitude and colour index, 6 bytes each.
# Only faint ones: the bright stars of the sky are those the Surya Siddhanta names.
YEARS = 2000 - 1991.25  # The catalogue gives places for 1991.25, and motions in thousandths of an arcsecond a year.
stars = []
with open(catalogue, newline='') as file:
    for row in csv.DictReader(file):
        mag = float(row['vmag'])
        if not 3.6 < mag <= 6 or not row['ra']:
            continue
        dec = float(row['de'])
        ra = float(row['ra']) + float(row['pmra'] or 0) * YEARS / 3.6e6 / np.cos(np.radians(dec))
        dec += float(row['pmde'] or 0) * YEARS / 3.6e6
        stars.append((mag, int(row['hip']), ra % 360, dec, float(row['b_v'] or 0.6)))
packed = b''.join(
    struct.pack('<HhBB', round(ra / 360 * 65536) % 65536, round(dec / 90 * 32767), round((mag + 2) * 30), min(255, max(0, round((colour + 0.5) * 80))))
    for mag, _, ra, dec, colour in sorted(stars)
)
with open('src/data/stars.ts', 'w') as file:
    file.write(f"""// Made by scripts/sky-data.py. Do not edit. Source and licence: docs/SOURCES.md.

/** {len(stars)} stars of magnitude 3.6 to 6, 6 bytes each: right ascension, declination (J2000), magnitude, colour. */
export const STARS_BASE64 =
  '{base64.b64encode(packed).decode()}';
""")

# Milky Way: the panorama has the galactic centre in its middle and galactic longitude growing to the left.
# A median takes out the stars, and a blur leaves only the glow.
WIDE, HIGH = 1024, 512
glow = Image.open(panorama).convert('L').resize((2 * WIDE, 2 * HIGH), Image.Resampling.BOX)
glow = glow.filter(ImageFilter.MedianFilter(9)).filter(ImageFilter.GaussianBlur(5))
light = np.asarray(glow, dtype=float)

# Out in right ascension and declination of J2000: right ascension 0 in the middle, growing to the right.
ra = np.radians((np.arange(WIDE) + 0.5) / WIDE * 360 - 180)[None, :]
dec = np.radians(90 - (np.arange(HIGH) + 0.5) / HIGH * 180)[:, None]
pole_ra, pole_dec, node = np.radians([192.85948, 27.12825, 122.93192])
sin_b = np.sin(dec) * np.sin(pole_dec) + np.cos(dec) * np.cos(pole_dec) * np.cos(ra - pole_ra)
longitude = node - np.arctan2(np.cos(dec) * np.sin(ra - pole_ra), np.sin(dec) * np.cos(pole_dec) - np.cos(dec) * np.sin(pole_dec) * np.cos(ra - pole_ra))
latitude = np.degrees(np.arcsin(np.clip(sin_b, -1, 1)))
across = (0.5 - np.degrees(longitude) / 360) % 1 * 2 * WIDE - 0.5
down = np.clip((90 - latitude) / 180 * 2 * HIGH - 0.5, 0, 2 * HIGH - 1.001)
x, y = np.floor(across).astype(int), np.floor(down).astype(int)
fx, fy = across - x, down - y
at = lambda i, j: light[np.minimum(y + j, 2 * HIGH - 1), (x + i) % (2 * WIDE)]
turned = (at(0, 0) * (1 - fx) + at(1, 0) * fx) * (1 - fy) + (at(0, 1) * (1 - fx) + at(1, 1) * fx) * fy

# The sky away from the band is black, and the brightest part is as bright as the drawing expects.
low, high = np.percentile(turned, [55, 99.7])
print(f'{len(stars)} stars. Light of the panorama from {low:.0f} to {high:.0f}.')
shown = np.clip((turned - low) / (high - low), 0, 1) * 145
Image.fromarray(shown.round().astype('uint8')).convert('RGB').save('src/assets/milky-way.webp', quality=70, method=6)
