"""Shot 01 (v2) — exact rebuild of ref 0:00: blue-hour aerial over the river.
Every element modelled from close-up study of the reference frame."""
import sys, os, math, random; sys.path.insert(0, os.path.dirname(__file__))
from vox import *

OUT = sys.argv[sys.argv.index('--') + 1] if '--' in sys.argv else '/tmp/s01.png'
TEXT = os.environ.get('TXT', 'WOULD YOU\nPAY $500?')
SHOW_TEXT = os.environ.get('NOTEXT') is None
reset(res=int(os.environ.get('RES', 720)), samples=int(os.environ.get('SPP', 64)), exposure=float(os.environ.get('EXP', 0.0)), look='AgX - Punchy')
R = random.Random(21)
L = lambda h: srgb2lin(hexc(h))
AMB = float(os.environ.get('AMB', 6.5))

# ---------------------------------------------------------------- LIGHTING: blue hour
# camera sees the sunset sky; the scene is lit by a soft, cool, uniform sky (no visible sun on buildings)
world_split([(0.0, L('#05070f')), (0.499, L('#0c1020')), (0.5, L('#f39a48')), (0.515, L('#ef7a3c')),
             (0.545, L('#c8566a')), (0.585, L('#68387a')), (0.63, L('#1e2460')), (0.665, L('#0d1640')), (1.0, L('#060a2a'))],
            L('#3a4c80'), AMB, bg_strength=1.0)

B = Boxes()
WARM = ['#ffe6b0', '#ffd890', '#fff2d8', '#ffffff', '#ffe6b0', '#ffd890', '#9ff0ff', '#ffc0e8']
TYPES = [  # (kind, wall, frame, glass)
    ('office', '#d6d9e0', '#a0a6b0', '#1a2234'), ('strip', '#b8a88e', '#8a7c66', '#1e2432'),
    ('brick', '#8a3a30', '#5a241c', '#1a1e2a'), ('brick', '#5e2a36', '#3e1a22', '#1a1e2a'),
    ('square', '#5a6274', '#3e4452', '#161c2a'), ('strip', '#343c52', '#262c3c', '#141a28'),
    ('square', '#7a7a84', '#55555e', '#181e2a'), ('office', '#9aa2b2', '#707888', '#1a2234')]
FM = [mat_facade('f%d' % i, k, w, f, g, WARM, lit_p=0.24, emit=4.5, cell=4.0, seed=10 + i) for i, (k, w, f, g) in enumerate(TYPES)]
roof = mat_color('roof', '#3a3e4a', 0.9); rim = mat_color('rim', '#5a606e', 0.85); hut = mat_color('hut', '#4a505c', 0.85)
pool = mat_color('pool', '#3fc8ff', 0.1, emit=0.9, emit_color='#3fc8ff'); poolrim = mat_color('poolrim', '#c8ccd4', 0.6)
ylamp = mat_color('ylamp', '#ffd060', 0.4, emit=25, emit_color='#ffc040')
shopglass = mat_color('shop', '#ffe0b0', 0.3, emit=1.6, emit_color='#ffe0b0')
NEON = [mat_color('neon%d' % i, c, 0.3, emit=12, emit_color=c) for i, c in enumerate(['#b060ff', '#3ff0ff', '#3fff9a', '#ff5ad0', '#ff9040'])]
asphalt = mat_color('asphalt', '#23262e', 0.85)
bulb = mat_color('bulb', '#fff4e0', 0.3, emit=9, emit_color='#fff4e0')
post = mat_color('post', '#22252c', 0.6)

# ---------------------------------------------------------------- CITY
B.add(asphalt, -3000, 22, -1, 3000, 9000, 0)
for bx in range(-1700, 1700, 110):
    for by in range(26, 2300, 100):
        x = bx
        while x < bx + 103 - 11:
            w = min(4 * R.randint(7, 13), bx + 103 - x)
            y = by
            while y < by + 94 - 14:
                d = min(4 * R.randint(7, 12), by + 94 - y)
                floors = R.randint(3, 10) + (R.randint(3, 8) if R.random() < 0.08 else 0)
                h = 4 * floors
                m = R.choice(FM)
                B.add(m, x, y, 0, x + w, y + d, h)
                B.add(roof, x + 0.6, y + 0.6, h, x + w - 0.6, y + d - 0.6, h + 0.3)
                for a0, b0, a1, b1 in ((x, y, x + w, y + 0.6), (x, y + d - 0.6, x + w, y + d), (x, y, x + 0.6, y + d), (x + w - 0.6, y, x + w, y + d)):
                    B.add(rim, a0, b0, h, a1, b1, h + 1.2)
                r = R.random()
                if r < 0.05 and w > 12 and d > 12:                                     # rooftop pool
                    B.add(poolrim, x + 3, y + 3, h + 0.3, x + w - 3, y + d - 3, h + 0.6)
                    B.add(pool, x + 4, y + 4, h + 0.3, x + w - 4, y + d - 4, h + 0.7)
                elif r < 0.40:                                                           # rooftop hut + lamp
                    hx, hy = x + R.uniform(2, w - 8), y + R.uniform(2, d - 8)
                    B.add(hut, hx, hy, h + 0.3, hx + 5, hy + 5, h + 3.5)
                    if R.random() < 0.5: B.add(ylamp, hx + 2, hy - 0.3, h + 2.2, hx + 3, hy, h + 3)
                if y == by and R.random() < 0.55:                                        # shopfront facing the street (-Y)
                    B.add(shopglass, x + 1, y - 0.3, 0.3, x + w - 1, y, 2.4)
                    if R.random() < 0.6:
                        nx0 = x + R.uniform(1, max(1.5, w / 2)); B.add(R.choice(NEON), nx0, y - 0.5, 2.5, min(x + w - 1, nx0 + R.uniform(4, 12)), y - 0.2, 3.0)
                y += d
            x += w

# ---------------------------------------------------------------- PROMENADE (wide, grey, row of white lamps)
prom = mat_color('prom', '#8a90a0', 0.85); wall = mat_color('pwall', '#565c68', 0.85)
B.add(prom, -3000, 0, 0, 3000, 22, 1.5)
B.add(wall, -3000, 0, 1.5, 3000, 1.0, 2.4)
for x in range(-1400, 1400, 18):
    B.add(post, x, 2, 1.5, x + 0.5, 2.5, 5); B.add(bulb, x - 0.25, 1.75, 5, x + 0.75, 2.75, 6)

# ---------------------------------------------------------------- PIERS + CENTRAL DOCK
pier = mat_color('pier', '#4a505e', 0.8)
for px in range(-900, 900, 62):
    if -70 < px < 70 or 90 < px < 180: continue
    B.add(pier, px, -85, 0, px + 8, 0, 2.2)
    B.add(bulb, px + 3.5, -84.5, 2.2, px + 4.5, -83.5, 3)
dockm = mat_color('dock', '#4a505e', 0.8); bar = mat_color('bar', '#ffe2b0', 0.3, emit=5, emit_color='#ffe2b0')
B.add(dockm, -52, -62, 0, 52, 0, 3.0)
B.add(bar, -40, -58, 3.0, 40, -56.5, 3.8)
B.add(FM[0], -12, -40, 3.0, 12, -20, 13); B.add(mat_color('kroof', '#dfe2ea', 0.6), -12.5, -40.5, 13, 12.5, -19.5, 14)
for px in (-12, 12): B.add(post, px, -60, 0, px + 1.2, -48, 2.2)

# ---------------------------------------------------------------- MOUNTAINS (two stepped layers) + dark land band
m_front = mat_color('mtnF', '#070a18', 1.0); m_back = mat_color('mtnB', '#1c2858', 1.0)
def ridge(mat, y0, seed, hbase, amp, wid, n, col, step, x0=-7000, x1=7000):
    rr = random.Random(seed)
    peaks = [(rr.uniform(x0, x1), rr.uniform(*amp), rr.uniform(*wid)) for _ in range(n)]
    x = x0
    while x < x1:
        h = hbase + sum(a * math.exp(-((x - px) / wd) ** 2) for px, a, wd in peaks)
        h = max(step, step * round(h / step))
        B.add(mat, x, y0, -5, x + col, y0 + 80, h)
        x += col
ridge(m_back, 5400, 3, 90, (80, 250), (120, 360), 34, 52, 30)
ridge(m_front, 4400, 5, 70, (60, 220), (110, 320), 38, 46, 28)
B.add(mat_color('land', '#04060c', 1.0), -7000, 2300, -1, 7000, 4400, 34)

# ---------------------------------------------------------------- BRIDGE (big grey tower, beaded cables with bulbs, dark deck)
TX, TY = 132, -6
towm = mat_color('tower', '#a8aebb', 0.8); towd = mat_color('towerd', '#7a808c', 0.85)
B.add(towm, TX - 40, TY - 16, -2, TX + 40, TY + 16, 92)
B.add(towd, TX - 12, TY - 16.6, 26, TX + 12, TY - 16, 86)
for lx in (-34, 26): B.add(towd, TX + lx, TY - 16.4, 0, TX + lx + 8, TY - 16, 92)
deckm = mat_color('deckm', '#2e323a', 0.8); rail = mat_color('rail', '#7a808c', 0.8)
EX, EY = 96, -340
N = 90
for i in range(N):
    t0, t1 = i / N, (i + 1) / N
    xa, ya = TX + (EX - TX) * t0, TY - 14 + (EY - TY + 14) * t0
    xb, yb = TX + (EX - TX) * t1, TY - 14 + (EY - TY + 14) * t1
    B.add(deckm, min(xa, xb) - 11, yb, 18, max(xa, xb) + 11, ya, 21)
    for sx in (-11, 9.5): B.add(rail, xa + sx, yb, 21, xa + sx + 1.5, ya, 22.5)
bead = mat_color('bead', '#15171c', 0.5, 0.4)
def bridge_xy(t): return TX + (EX - TX) * t, TY - 14 + (EY - TY + 14) * t
for side in (-10.5, -6.5, 6.5, 10.5):
    bulbs = abs(side) > 8
    s = 0.0
    while s <= 1.0:
        x, y = bridge_xy(s); z = 23 + 69 * (1 - s) ** 2.2
        B.add(bead, x + side - 1.6, y - 1.6, z - 1.6, x + side + 1.6, y + 1.6, z + 1.6)
        s += 0.009
    for k in range(1, 19 if bulbs else 1):
        s = k / 19; x, y = bridge_xy(s); z = 23 + 69 * (1 - s) ** 2.2
        B.add(bulb, x + side - 0.7, y - 0.7, z + 1.2, x + side + 0.7, y + 0.7, z + 2.6)
        B.add(bead, x + side - 0.5, y - 0.5, 22.5, x + side + 0.5, y + 0.5, z - 0.8)          # hanger
CARC = ['#3050b0', '#c03030', '#e0b030', '#d8d8dc', '#3050b0', '#c03030']
headl = mat_color('headl', '#fff6e0', 0.3, emit=20, emit_color='#fff6e0'); taill = mat_color('taill', '#ff3020', 0.3, emit=15, emit_color='#ff3020')
for i in range(14):
    s = R.uniform(0.05, 0.95); x, y = bridge_xy(s); lane = R.choice((-6, -2, 2, 6))
    B.add(mat_color('car%d' % i, R.choice(CARC), 0.35, 0.3), x + lane - 1.8, y - 4, 21, x + lane + 1.8, y + 4, 23.6)
    B.add(headl if lane < 0 else taill, x + lane - 1.4, y - 4.3, 21.8, x + lane + 1.4, y - 4, 22.6)

# ---------------------------------------------------------------- BOATS
hullg = mat_color('hullg', '#6e768a', 0.6); deckg = mat_color('deckg', '#7a8296', 0.6); topg = mat_color('topg', '#8a92a6', 0.6)
redglow = mat_color('redglow', '#b8442a', 0.5, emit=0.7, emit_color='#ff5a2a')
warm = mat_color('warmstrip', '#ffe8c0', 0.3, emit=5, emit_color='#ffe8c0')
dark = mat_color('dark', '#141820', 0.6); white = mat_color('white', '#e8eaf0', 0.5)
lampw = mat_color('lampw', '#ffffff', 0.3, emit=12, emit_color='#ffffff')
wake = mat_color('wake', '#c8d4f0', 0.6, emit=0.5, emit_color='#dfe8ff')

def ferry(cx, cy, k=1.3):    # heading left (-x); k = scale
    add = B.add
    def Bk(m, x0, y0, z0, x1, y1, z1): add(m, cx + (x0 - cx) * k, cy + (y0 - cy) * k, z0 * k, cx + (x1 - cx) * k, cy + (y1 - cy) * k, z1 * k)
    Bk(redglow, cx - 27, cy - 9, 0, cx + 27, cy + 9, 2.6)
    Bk(deckg, cx - 25, cy - 8, 2.6, cx + 25, cy + 8, 4.0)
    for sy in (-8.15, 7.95): Bk(warm, cx - 22, cy + sy, 3.1, cx + 20, cy + sy + 0.2, 3.7)
    Bk(topg, cx - 18, cy - 6.5, 4.0, cx + 16, cy + 6.5, 7.0)
    for sy in (-6.6, 6.4): Bk(warm, cx - 16, cy + sy, 5.8, cx + 14, cy + sy + 0.2, 6.3)
    Bk(dark, cx - 4, cy - 4, 6.2, cx + 4, cy + 4, 7.05)                              # dark notch
    for lx in (-12, 9):
        Bk(white, lx + cx - 2.2, cy - 2.2, 7.0, lx + cx + 2.2, cy + 2.2, 7.4)
        Bk(lampw, lx + cx - 1.2, cy - 1.2, 7.4, lx + cx + 1.2, cy + 1.2, 7.9)
    Bk(lampw, cx - 27.5, cy - 0.6, 3.0, cx - 27, cy + 0.6, 3.6)
    for s in (-1, 1):                                                                    # stepped dashed V wake to the right
        for j in range(9):
            x0 = cx + 30 + j * 5.2; y0 = cy + s * (5 + j * 2.0)
            Bk(wake, x0, y0 - 0.45, 0.55, x0 + 3.4, y0 + 0.45, 0.75)

def boat(cx, cy, Lb, bow_cap=False, k=1.5):   # heading away (+y); k = scale
    add = B.add
    def Bk(m, x0, y0, z0, x1, y1, z1): add(m, cx + (x0 - cx) * k, cy + (y0 - cy) * k, z0 * k, cx + (x1 - cx) * k, cy + (y1 - cy) * k, z1 * k)
    Bk(hullg, cx - 4, cy - Lb / 2, 0, cx + 4, cy + Lb / 2, 2.6)
    for sx in (-4.15, 3.95): Bk(redglow, cx + sx, cy - Lb / 2 + 1, 0.4, cx + sx + 0.2, cy + Lb / 2 - 1, 2.2)
    Bk(deckg, cx - 3.4, cy - Lb / 2 + 1, 2.6, cx + 3.4, cy + Lb / 2 - 1, 3.2)
    Bk(dark, cx - 2.4, cy - 1, 3.2, cx + 2.4, cy + 6, 5.6)                            # cabin window
    Bk(topg, cx - 2.6, cy + 6, 3.2, cx + 2.6, cy + 9, 5.8)
    Bk(lampw, cx - 1, cy + Lb / 2 - 4, 3.2, cx + 1, cy + Lb / 2 - 2.5, 4.4)             # headlamp
    Bk(lampw, cx - 1, cy + 7, 5.8, cx + 1, cy + 8.5, 6.6)
    for by in (-Lb / 2 + 4, -Lb / 2 + 7.5):                                              # deck light bars
        Bk(warm, cx - 3, cy + by, 3.2, cx + 3, cy + by + 0.6, 3.6)
    for sx in (-4.6, 4.2): Bk(lampw, cx + sx, cy, 1.8, cx + sx + 0.4, cy + 0.4, 2.4)
    if bow_cap: Bk(mat_color('bow', '#d0602a', 0.5, emit=1.5, emit_color='#ff6a2a'), cx - 3, cy + Lb / 2, 0, cx + 3, cy + Lb / 2 + 2.5, 3.4)

def speed(cx, cy, d=-1):   # d=-1 heading left (wake trails right)
    B.add(white, cx - 3, cy - 1.4, 0, cx + 3, cy + 1.4, 1.8); B.add(dark, cx - 1, cy - 1, 1.8, cx + 1, cy + 1, 2.6)
    for row, (dy, n) in enumerate(((0.0, 7), (1.4, 6), (-1.4, 6), (2.8, 5), (-2.8, 5))):
        for k in range(n):
            x0 = cx - d * (4.5 + k * 3.4 + row * 1.2)
            B.add(wake, min(x0, x0 - d * 2.2), cy + dy * (1 + k * 0.12) - 0.4, 0.55, max(x0, x0 - d * 2.2), cy + dy * (1 + k * 0.12) + 0.4, 0.75)

import bpy as _b
ferry(-112, -212)
boat(-22, -122, 34); boat(22, -290, 30, bow_cap=True)
speed(72, -150, -1); speed(152, -176, -1); speed(-176, -166, 1)

# ---------------------------------------------------------------- WORLD TEXT
if SHOW_TEXT:
    txt = mat_color('txt', '#ffffff', 0.4, emit=5.0, emit_color='#fff6e8')
    block_text(B, txt, TEXT, (-120, 520, 70), cell=5.0, depth=1.2)
B.build()

# ---------------------------------------------------------------- WATER
bpy.ops.mesh.primitive_plane_add(size=6000, location=(0, -3000, 0.5))
bpy.context.active_object.data.materials.append(mat_water('water', '#0e1a3a', rough=0.16, ripple=0.18, scale=0.05))

# ---------------------------------------------------------------- ATMOSPHERE: blue distance haze + mist band under the mountains
h1 = haze(0.0008, L('#2a3456'), size=1, emit=0.0005, top=240); h1.location = (0, 2300, 450); h1.scale = (14000, 4300, 920)
h2 = haze(0.005, L('#06080f'), size=1, emit=0.0001, top=80);  h2.location = (0, 3400, 200); h2.scale = (14000, 2200, 420)

# ---------------------------------------------------------------- CAMERA (solved from the ref: horizon 35%, shore 68%, 35 mm)
cam_h = 200; pitch = math.radians(8.9)
camera((0, -568, cam_h), (0, -568 + 1000 * math.cos(pitch), cam_h - 1000 * math.sin(pitch)), lens=35)
bloom(float(os.environ.get('BLOOM', 0.4)), 0.9, 0.6)
render(OUT)
