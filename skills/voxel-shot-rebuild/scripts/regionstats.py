"""Colour statistics of a region (e.g. the city, a wall, the road): ref vs ours.
usage: regionstats.py <ref.png> <ours.png> x0,y0,x1,y1 [x0,y0,x1,y1 ...] [--size 720]
Reports: lit fraction (bright pixels = lit windows/lamps), lit colour, wall colour (median, 25th/75th pct),
dark fraction, and share of red / white / blue-tinted walls. Match these numbers, not just the look."""
import sys
from PIL import Image
import numpy as np
size = 720; args = [x for x in sys.argv[3:]]
if '--size' in args: i = args.index('--size'); size = int(args[i + 1]); del args[i:i + 2]
boxes = [tuple(map(int, b.split(','))) for b in args]
def stats(path):
    im = np.array(Image.open(path).convert('RGB').resize((size, size))).astype(float)
    reg = np.concatenate([im[y0:y1, x0:x1].reshape(-1, 3) for x0, y0, x1, y1 in boxes])
    lum = reg @ [0.299, 0.587, 0.114]; lit = reg[lum > 140]; walls = reg[(lum > 25) & (lum <= 140)]
    pct = lambda p: np.percentile(walls, p, 0).astype(int) if len(walls) else None
    return dict(lit_frac=round(len(lit) / len(reg), 3), lit_rgb=np.median(lit, 0).astype(int) if len(lit) else None,
                wall_rgb=pct(50), wall_p25=pct(25), wall_p75=pct(75), dark_frac=round(float(np.mean(lum <= 25)), 3),
                red_walls=round(float(np.mean((walls[:, 0] > walls[:, 2] + 8) & (walls[:, 0] > walls[:, 1] + 4))), 3),
                white_walls=round(float(np.mean((walls[:, 0] > 85) & (np.abs(walls[:, 0] - walls[:, 2]) < 20))), 3),
                blue_walls=round(float(np.mean(walls[:, 2] > walls[:, 0] + 18)), 3))
r, o = stats(sys.argv[1]), stats(sys.argv[2])
for k in r: print('%-12s ref %-22s ours %s' % (k, r[k], o[k]))
