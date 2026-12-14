"""Row-by-row colour profile: reference vs ours over a band of rows (fog, sky, haze, water...).
usage: profile.py <ref.png> <ours.png> --rows y0 y1 [--cols x0 x1] [--step 8] [--size 720]
Coordinates are in a size x size frame (both images are resized to it). Prints per-row median RGB,
the difference, and TOTAL ABS ERROR (lower = closer). Tune one parameter at a time and keep the best."""
import argparse
from PIL import Image
import numpy as np
ap = argparse.ArgumentParser(); ap.add_argument('ref'); ap.add_argument('ours')
ap.add_argument('--rows', nargs=2, type=int, required=True); ap.add_argument('--cols', nargs=2, type=int, default=None)
ap.add_argument('--step', type=int, default=8); ap.add_argument('--size', type=int, default=720)
a = ap.parse_args()
R = np.array(Image.open(a.ref).convert('RGB').resize((a.size, a.size), Image.BILINEAR)).astype(float)
O = np.array(Image.open(a.ours).convert('RGB').resize((a.size, a.size), Image.BILINEAR)).astype(float)
c0, c1 = a.cols if a.cols else (0, a.size); err = 0
for y in range(a.rows[0], a.rows[1], a.step):
    r = np.median(R[y:y + a.step, c0:c1].reshape(-1, 3), 0); o = np.median(O[y:y + a.step, c0:c1].reshape(-1, 3), 0)
    err += np.abs(r - o).sum()
    print('row %4d  ref %-16s ours %-16s diff %s' % (y, r.astype(int), o.astype(int), (o - r).astype(int)))
print('TOTAL ABS ERROR', int(err))
