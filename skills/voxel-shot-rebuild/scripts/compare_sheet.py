"""Final deliverable sheet: reference | ours (| ours with text). usage: compare_sheet.py out.png "label1" img1 "label2" img2 [...]"""
import sys
from PIL import Image, ImageDraw, ImageFont
out = sys.argv[1]; pairs = list(zip(sys.argv[2::2], sys.argv[3::2]))
try: F = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 22)
except Exception: F = ImageFont.load_default()
W = Image.new('RGB', (10 + 730 * len(pairs), 790), (14, 15, 20)); d = ImageDraw.Draw(W)
for i, (lab, p) in enumerate(pairs):
    W.paste(Image.open(p).convert('RGB').resize((720, 720)), (10 + i * 730, 60)); d.text((10 + i * 730, 20), lab, fill=(255, 212, 0), font=F)
W.save(out); print(out)
