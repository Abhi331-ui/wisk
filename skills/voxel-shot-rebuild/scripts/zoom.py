"""Zoomed crops of a reference frame for close study.
usage: zoom.py <frame.png> <outdir> name=x0,y0,x1,y1 [name=...]   (pixel coords of the frame)"""
import sys, os
from PIL import Image
im = Image.open(sys.argv[1]).convert('RGB'); os.makedirs(sys.argv[2], exist_ok=True)
for a in sys.argv[3:]:
    n, box = a.split('='); x0, y0, x1, y1 = map(int, box.split(','))
    w, h = x1 - x0, y1 - y0; s = min(4, 900 / max(w, h))
    im.crop((x0, y0, x1, y1)).resize((int(w * s), int(h * s)), Image.LANCZOS).save(os.path.join(sys.argv[2], n + '.png'))
    print(n, '->', os.path.join(sys.argv[2], n + '.png'))
