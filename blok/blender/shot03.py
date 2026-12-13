"""Shot 03 — exact rebuild of ref 0:13.5: daytime skyline, one giant white block letter standing on each rooftop.
Ours: 'MAY' (upper row) + '2010' (lower row), Florida palms on some roofs."""
import sys, os, math, random; sys.path.insert(0, os.path.dirname(__file__))
from vox import *

OUT = sys.argv[sys.argv.index('--') + 1] if '--' in sys.argv else '/tmp/s03.png'
reset(res=int(os.environ.get('RES', 720)), samples=int(os.environ.get('SPP', 64)), exposure=float(os.environ.get('EXP', 0.35)), look='AgX - Punchy')
R = random.Random(13)
L = lambda h: srgb2lin(hexc(h))
E = lambda k, d: float(os.environ.get(k, d))

# ---------------------------------------------------------------- DAYLIGHT
sky_gradient([(0.0, L('#8a9cb4')), (0.5, L('#b8d4f0')), (0.56, L('#7eb0ee')), (0.7, L('#3f7fe0')), (1.0, L('#2a5fcf'))], strength=E('SKY', 0.75))
sun((E('SUNX', 50), 0, E('SUNZ', 135)), E('SUN', 8.0), L('#fff0d8'), 2.0)

B = Boxes()
DAYGLASS = ['#9fc4ec']
def day(name, kind, wall, frame, glass, seed, rough=0.08):
    return mat_facade(name, kind, wall, frame, glass, DAYGLASS, lit_p=0.0, emit=0.0, cell=3.0, seed=seed, glass_rough=rough)
SKY_T = [day('sg1', 'office', '#8a9cb0', '#6a7a8e', '#4a6a94', 1), day('sg2', 'office', '#b8c0cc', '#8e98a6', '#5a7aa4', 2),
         day('sb1', 'square', '#8e3a30', '#5e2620', '#2a3446', 3), day('sb2', 'square', '#a8462e', '#6e2c1e', '#2a3446', 4),
         day('ss1', 'strip', '#d2c4a4', '#a89a7e', '#4a5a74', 5), day('ss2', 'square', '#e0e2e6', '#b4b8c0', '#4a6a94', 6),
         day('sg3', 'strip', '#5a6a80', '#46546a', '#38506e', 7)]
MID_T = [day('mb1', 'brick', '#9a4a38', '#6a2e22', '#2a3446', 8), day('mw1', 'square', '#d8d0c0', '#a8a090', '#3a4a64', 9),
         day('mg1', 'office', '#9aa6b6', '#74808e', '#4a6a94', 10), day('mb2', 'brick', '#7a3a30', '#52261e', '#2a3446', 11)]
roofL = mat_color('roofL', '#a8aab0', 0.85); roofD = mat_color('roofD', '#6a6e78', 0.85); rimm = mat_color('rimm', '#c4c6cc', 0.8)
green = mat_color('green', '#4f8a3e', 0.9); park = mat_color('park', '#c8a878', 0.9); acm = mat_color('ac3', '#b0b4bc', 0.7)
CARS = [mat_color('c3_%d' % i, c, 0.35, 0.2) for i, c in enumerate(['#d03a3a', '#3a6ad0', '#e0c03a', '#f0f0f0', '#e07ab0', '#3ab07a', '#202020', '#e08a3a'])]
white = mat_color('quartz', '#ffffff', 0.45, emit=0.35, emit_color='#ffffff')
asph = mat_color('asph3', '#3c3e44', 0.85); dash = mat_color('dash3', '#eceef0', 0.6); yel = mat_color('yel3', '#e8c040', 0.6)
walk = mat_color('walk3', '#9a9ca2', 0.85); leaf = mat_color('leaf3', '#3f7a30', 0.9); trunk = mat_color('trunk3', '#6a4a2e', 0.9)
neon = mat_color('neon3', '#a060ff', 0.3, emit=5, emit_color='#a060ff')
palmL = mat_color('palmL', '#3e8a2e', 0.8); palmT = mat_color('palmT', '#8a6a44', 0.9)

def roof_details(x0, y0, x1, y1, h, kind=None):
    B.add(roofL, x0, y0, h, x1, y1, h + 0.4)
    for a0, b0, a1, b1 in ((x0, y0, x1, y0 + 0.6), (x0, y1 - 0.6, x1, y1), (x0, y0, x0 + 0.6, y1), (x1 - 0.6, y0, x1, y1)):
        B.add(rimm, a0, b0, h, a1, b1, h + 1.2)
    k = kind or R.choice(['ac', 'green', 'park', 'ac', 'plain'])
    if k == 'green': B.add(green, x0 + 1.5, y0 + 1.5, h + 0.4, x1 - 1.5, y1 - 1.5, h + 0.9)
    if k == 'park':
        B.add(park, x0 + 1, y0 + 1, h + 0.4, x1 - 1, y1 - 1, h + 0.6)
        for cx in range(int(x0) + 2, int(x1) - 3, 3):
            for cy in range(int(y0) + 2, int(y1) - 4, 5):
                if R.random() < 0.7: B.add(R.choice(CARS), cx, cy, h + 0.6, cx + 2, cy + 4, h + 1.8)
    if k == 'ac':
        for _ in range(R.randint(2, 6)):
            ax, ay = R.uniform(x0 + 1, x1 - 3), R.uniform(y0 + 1, y1 - 3); B.add(acm, ax, ay, h + 0.4, ax + 2, ay + 2, h + 1.8)
    return k

def palm(x, y, z, h=7):
    for i in range(int(h)): B.add(palmT, x - 0.35 + i * 0.08, y - 0.35, z + i, x + 0.35 + i * 0.08, y + 0.35, z + i + 1)
    tx = x + h * 0.08
    for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1), (0.7, 0.7), (-0.7, -0.7), (0.7, -0.7), (-0.7, 0.7)):
        for k in range(1, 4): B.add(palmL, tx + dx * k - 0.5, y + dy * k - 0.5, z + h - k * 0.35, tx + dx * k + 0.5, y + dy * k + 0.5, z + h - k * 0.35 + 0.5)

def glyph(ch, cx, cy, base, cell=E('GCELL', 5.4)):
    block_text(B, white, ch, (cx, cy, base), cell=cell, depth=0.45, gap=0.02)

# ---------------------------------------------------------------- STREET (diagonal from bottom-left into the city)
B.add(mat_color('ground3', '#7a7c80', 0.9), -800, -200, -1, 800, 1400, 0)
def street_pt(t): return (-34 + 26 * t, -70 + 330 * t)
for i in range(60):
    t0, t1 = i / 60, (i + 1) / 60; (xa, ya), (xb, yb) = street_pt(t0), street_pt(t1)
    B.add(asph, min(xa, xb) - 9, ya, 0, max(xa, xb) + 9, yb, 0.15)
    B.add(walk, min(xa, xb) - 13, ya, 0, min(xa, xb) - 9, yb, 0.4); B.add(walk, max(xa, xb) + 9, ya, 0, max(xa, xb) + 13, yb, 0.4)
    B.add(yel, xa - 0.45, ya, 0.15, xa - 0.2, yb, 0.2); B.add(yel, xa + 0.2, ya, 0.15, xa + 0.45, yb, 0.2)
    if i % 2 == 0:
        for sx in (-4.5, 4.5): B.add(dash, xa + sx - 0.15, ya, 0.15, xa + sx + 0.15, ya + (yb - ya) * 0.5, 0.2)
    if i % 5 == 0:
        for sx in (-11, 11): B.add(trunk, xa + sx - 0.3, ya, 0.4, xa + sx + 0.3, ya + 0.6, 2.5); B.add(leaf, xa + sx - 1.4, ya - 1, 2.5, xa + sx + 1.4, ya + 1.6, 4.6)
for t, lane, col in ((0.18, 2.2, 4), (0.27, -2.4, 3), (0.33, 2.4, 1), (0.45, -2.2, 0), (0.55, 2.2, 3)):
    x, y = street_pt(t); B.add(CARS[col], x + lane - 1, y, 0.15, x + lane + 1, y + 4.5, 1.7)
B.add(CARS[3], street_pt(0.36)[0] + 2, street_pt(0.36)[1], 0.15, street_pt(0.36)[0] + 4.4, street_pt(0.36)[1] + 9, 3.4)   # white truck

def bldg(x0, y0, x1, y1, h, mats, kind=None, shop=True):
    m = R.choice(mats); B.add(m, x0, y0, 0, x1, y1, h); k = roof_details(x0, y0, x1, y1, h, kind)
    if shop: B.add(neon, x0 + 1, y0 - 0.3, 3, x1 - 1, y0 - 0.1, 3.5)
    return k

# ---------------------------------------------------------------- FOREGROUND low buildings (seen from above)
fg = [(-90, -40, -50, -6, 18), (-52, -10, -30, 22, 14), (-90, -4, -56, 30, 24), (2, -30, 40, 4, 16), (2, 8, 32, 40, 12),
      (40, -36, 80, 10, 20), (36, 14, 76, 46, 18), (-50, 28, -26, 60, 22), (80, -10, 120, 30, 14), (-130, -30, -94, 20, 30)]
PLACED = []
for i, (x0, y0, x1, y1, h) in enumerate(fg):
    PLACED.append((x0, y0, x1, y1))
    k = bldg(x0, y0, x1, y1, h, MID_T, kind=['park', 'green', 'ac', 'park', 'green', 'ac', 'plain', 'ac', 'park', 'ac'][i])
B.add(mat_color('sign3', '#141418', 0.5), 52, 2, 20.4, 66, 2.6, 26)                                   # black rooftop sign
B.add(mat_color('signc', '#5ae8ff', 0.3, emit=3, emit_color='#5ae8ff'), 54, 1.9, 22.6, 64, 2.0, 23.4)

# ---------------------------------------------------------------- MIDGROUND with the letters on top (two rows, like the ref)
upper = [('M', -88, 124, 78), ('A', -28, 132, 86), ('Y', 32, 124, 80)]
lower = [('2', -116, 56, 22), ('0', -58, 64, 18), ('1', 0, 58, 24), ('0', 58, 64, 20)]
for ch, cx, cy, h in upper + lower:
    w = 30 if ch in '1' else 36
    bldg(cx - w / 2, cy - 11, cx + w / 2, cy + 11, h, MID_T, kind='plain', shop=False)
    PLACED.append((cx - w / 2, cy - 11, cx + w / 2, cy + 11))
    glyph(ch, cx, cy - 0.8, h + 0.4)
for (x0, y0, w, d, h) in [(60, 70, 22, 18, 34), (66, 110, 24, 20, 58), (-90, 70, 24, 22, 40), (-100, 120, 26, 22, 64), (40, 140, 16, 16, 70),
                          (-70, 170, 18, 18, 80), (90, 150, 22, 20, 50), (-130, 90, 22, 22, 36)]:
    bldg(x0, y0, x0 + w, y0 + d, h, MID_T + SKY_T[:2], shop=False)
def street_dist(x, y):
    t = max(0, min(1, (y + 70) / 330)); sx, sy = street_pt(t); return abs(x - sx)
def free(x0, y0, x1, y1):
    return all(x1 <= a0 or x0 >= a1 or y1 <= b0 or y0 >= b1 for a0, b0, a1, b1 in PLACED)
for gy in range(-80, 200, 26):
    for gx in range(-220, 220, 26):
        x0, y0 = gx + R.uniform(0, 3), gy + R.uniform(0, 3); x1, y1 = x0 + R.randint(16, 23), y0 + R.randint(16, 23)
        if street_dist((x0 + x1) / 2, (y0 + y1) / 2) < 26 or not free(x0 - 2, y0 - 2, x1 + 2, y1 + 2): continue
        h = R.randint(10, 24) if gy < 40 else R.randint(18, 50)
        bldg(x0, y0, x1, y1, h, MID_T); PLACED.append((x0, y0, x1, y1))
for (px, py, pz) in ((-70, 10, 24.4), (20, 20, 12.4), (-36, 48, 22.4)):                               # Florida palms on roofs
    palm(px, py, pz)

# ---------------------------------------------------------------- BACKGROUND skyscrapers (dense, tall, narrow, with crowns)
y = 200
while y < 900:
    x = -420 + R.uniform(-10, 10)
    while x < 420:
        w = R.randint(12, 20); d = R.randint(12, 20); h = R.randint(90, 230) * (0.75 if abs(x) > 260 else 1.0)
        m = R.choice(SKY_T[2:] + SKY_T[2:] + SKY_T[:2]); B.add(m, x, y, 0, x + w, y + d, h)
        if R.random() < 0.6:
            B.add(m, x + 2, y + 2, h, x + w - 2, y + d - 2, h + R.randint(10, 40))                  # setback crown
            if R.random() < 0.4: B.add(roofD, x + w / 2 - 0.5, y + d / 2 - 0.5, h, x + w / 2 + 0.5, y + d / 2 + 0.5, h + 70)   # spire
        x += w + R.randint(2, 6)
    y += R.randint(24, 40)

# ---------------------------------------------------------------- VOXEL CLOUDS (flat white slabs high in the sky)
cloud = mat_color('cloud3', '#ffffff', 0.9, emit=0.6, emit_color='#ffffff')
for _ in range(70):
    cx, cy = R.uniform(-900, 900), R.uniform(900, 2500); n = R.randint(3, 10)
    for k in range(n):
        ox, oy = R.randint(-4, 4) * 20, R.randint(-3, 3) * 20
        B.add(cloud, cx + ox, cy + oy, 700, cx + ox + 20 * R.randint(1, 3), cy + oy + 20, 712)
B.build()

hz = haze(E('HD', 0.0003), L('#c8dcf4'), size=1, emit=E('HE', 0.0003), top=500); hz.location = (0, 700, 300); hz.scale = (3000, 1200, 640)

# ---------------------------------------------------------------- CAMERA: elevated over the near roofs, looking slightly down
camera((E('CX', -14), E('CY', -150), E('CZ', 66)), (E('LX', -6), E('LY', 200), E('LZ', 40)), lens=E('LENS', 30))
bloom(E('BLOOM', 0.15), 1.2, 0.6)
render(OUT) if not os.environ.get('NORENDER') else None
