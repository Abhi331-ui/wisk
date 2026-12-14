"""Side-by-side recheck sheet: full frames + zoomed region crops (ref left, ours right).
usage: recheck.py <ref.png> <ours.png> <out.png> [x0,y0,x1,y1 ...]   (region coords in a 720x720 frame)
Use after EVERY test render; read the sheet and list each mismatch before changing anything."""
# usage: recheck.py REF OURS OUT  [regions as x0,y0,x1,y1 in 720-space ...]
import sys
from PIL import Image, ImageDraw
ref=Image.open(sys.argv[1]).convert('RGB').resize((720,720)); our=Image.open(sys.argv[2]).convert('RGB').resize((720,720))
regs=[tuple(map(int,r.split(','))) for r in sys.argv[4:]]
W=Image.new('RGB',(960,480+len(regs)*250),(14,15,20))
W.paste(ref.resize((470,470)),(5,5)); W.paste(our.resize((470,470)),(485,5))
y=485
for r in regs:
    a=ref.crop(r); b=our.crop(r); w,h=a.size; s=min(470/w,240/h)
    a=a.resize((int(w*s),int(h*s))); b=b.resize((int(w*s),int(h*s)))
    W.paste(a,(5,y)); W.paste(b,(485,y)); y+=250
W.save(sys.argv[3])
