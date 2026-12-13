"""Shot 01 — exact match of ref 0:00 (aerial dusk city over the river).
Layout measured from the 720x720 reference frame; camera solved from horizon (35%) and shoreline (68%).
World text: WOULD YOU PAY $500?  (floating lit blocks, like the ref's 'OH')"""
import sys, os, math, random; sys.path.insert(0, os.path.dirname(__file__))
from vox import *

OUT = sys.argv[sys.argv.index('--') + 1] if '--' in sys.argv else '/tmp/s01.png'
TEXT = os.environ.get('TXT', 'WOULD YOU\nPAY $500?')
SHOW_TEXT = os.environ.get('NOTEXT') is None
reset(res=int(os.environ.get('RES', 720)), samples=int(os.environ.get('SPP', 64)), exposure=0.0)
R = random.Random(21)
L = lambda h: srgb2lin(hexc(h))

# ---------------- sky (gradient measured from the frame; fac = 0.5 + sin(elevation)/2)
sky_gradient([(0.0, L('#05070f')), (0.499, L('#0c1020')), (0.5, L('#ffa040')), (0.515, L('#ff7a30')),
              (0.545, L('#d0566a')), (0.585, L('#6a3a7a')), (0.63, L('#1e2460')), (0.665, L('#0d1640')), (1.0, L('#060a2a'))],
             strength=2.2)

B = Boxes()
WALLS = [('slate', '#5a6070'), ('brick', '#7a3c36'), ('maroon', '#5e3040'), ('beige', '#b8ac98'), ('white', '#d4d6dc'), ('blue', '#5e6a84')]
WM = [mat_windows('w_' + n, c, '#3a3c44', '#222a3c', ['#ffd890', '#ffe7b8', '#ffc46a', '#fff4d8', '#ffffff'],
                  0.13, 3.5, 3 + i, cell=3.0) for i, (n, c) in enumerate(WALLS)]
roof = mat_color('roof', '#2c2e36', 0.9)
parapet = mat_color('parapet', '#3a3c44', 0.9)
asphalt = mat_color('asphalt', '#1a1c22', 0.85)
walk = mat_color('walk', '#a8acb6', 0.8)
neon = [mat_color('n%d' % i, c, 0.4, emit=14, emit_color=c) for i, c in enumerate(['#3ff0ff', '#ff5ad0', '#ffd040', '#7aff7a', '#ff5050'])]
lamp = mat_color('lamp', '#fff0c0', 0.4, emit=40, emit_color='#ffd890')

# ---------------- city: blocks + streets, from the shore (y=0) inland
B.add(asphalt, -2000, 10, -1, 2000, 9000, 0)                 # ground/streets
B.add(walk, -2000, 0, 0, 2000, 10, 6)                          # promenade wall along the shore
for bx in range(-1600, 1600, 110):                             # city blocks 110 wide (street 14)
    for by in range(24, 1900, 100):                            # 100 deep (street 12)
        x = bx; xe = bx + 96
        while x < xe - 12:
            w = min(R.randint(18, 40), xe - x)
            y = by; ye = by + 88
            while y < ye - 12:
                d = min(R.randint(20, 44), ye - y)
                hmax = 24 + 36 * max(0, 1 - abs(bx + 300) / 700) + (30 if R.random() < 0.08 else 0)
                h = 3 * round(R.uniform(9, hmax) / 3)
                m = R.choice(WM)
                B.add(m, x, y, 0, x + w - 2, y + d - 2, h)
                B.add(roof, x, y, h, x + w - 2, y + d - 2, h + 0.6)
                for (a0, b0, a1, b1) in ((x, y, x + w - 2, y + 1), (x, y + d - 3, x + w - 2, y + d - 2), (x, y, x + 1, y + d - 2), (x + w - 3, y, x + w - 2, y + d - 2)):
                    B.add(parapet, a0, b0, h + 0.6, a1, b1, h + 2)
                if R.random() < 0.35:                          # rooftop box / AC
                    ax, ay = x + R.uniform(3, max(4, w - 10)), y + R.uniform(3, max(4, d - 10))
                    B.add(parapet, ax, ay, h + 0.6, ax + 5, ay + 4, h + 4)
                if R.random() < 0.25:                          # street-level neon sign
                    B.add(R.choice(neon), x + 2, y - 0.4, 4, x + min(w - 4, 14), y + 0.2, 6)
                y += d
            x += w
# street lamps along the main avenue + promenade
for y in range(20, 1500, 30):
    for sx in (37, 47): B.add(lamp, sx, y, 7, sx + 1, y + 1, 8)
for x in range(-1500, 1500, 40): B.add(lamp, x, 3, 6, x + 1, 4, 7)

# ---------------- shore: piers + central dock building
pier = mat_color('pier', '#70747e', 0.8)
for px in range(-700, 700, 62):
    if -60 < px < 60 or 100 < px < 170: continue
    B.add(pier, px, -55, 0, px + 7, 0, 2.5)
B.add(walk, -45, -42, 0, 45, 0, 3)
B.add(WM[4], -32, -38, 3, 32, -6, 13)
B.add(mat_color('dockroof', '#e8eaf0', 0.5, emit=3, emit_color='#e8eaf0'), -34, -40, 13, 34, -4, 14.5)

# ---------------- mountains: two stepped layers at the horizon
m1 = mat_color('mtn1', '#0a0f22', 1.0); m2 = mat_color('mtn2', '#1b2550', 1.0)
def ridge(mat, y0, seed, hbase, bumps, col=24, step=18, x0=-6000, x1=6000):
    """voxel mountain range: smooth height profile -> quantised columns (like the ref silhouette)."""
    rr = random.Random(seed)
    peaks = [(rr.uniform(x0, x1), rr.uniform(*bumps[0]), rr.uniform(*bumps[1])) for _ in range(bumps[2])]
    x = x0
    while x < x1:
        h = hbase + sum(a * math.exp(-((x - px) / wd) ** 2) for px, a, wd in peaks)
        h = max(step, step * round(h / step))
        B.add(mat, x, y0, -5, x + col, y0 + 80, h)
        x += col
ridge(m2, 5400, 3, 90, ((80, 240), (160, 420), 30), col=56, step=30)
ridge(m1, 4400, 5, 70, ((60, 210), (140, 380), 34), col=50, step=28)

# ---------------- bridge: tower at the shore (x≈132), deck down to the bottom-right of frame
steel = mat_color('steel', '#121418', 0.5, 0.6); conc = mat_color('conc', '#8a8e98', 0.8)
TX, TY = 132, -6
for lx in (-26, 10): B.add(conc, TX + lx, TY - 10, -2, TX + lx + 16, TY + 10, 120)   # two tower legs
B.add(conc, TX - 26, TY - 10, 96, TX + 26, TY + 10, 124)                             # top beam
B.add(conc, TX - 26, TY - 10, 30, TX + 26, TY + 10, 36)                              # lower beam
deck_pts = [(TX - 4 + (98 - TX + 4) * t, TY + (-330 - TY) * t) for t in [i / 80 for i in range(81)]]
for i in range(80):
    (xa, ya), (xb, yb) = deck_pts[i], deck_pts[i + 1]
    B.add(conc, min(xa, xb) - 10, yb, 18, max(xa, xb) + 10, ya, 21)
    if i % 2 == 0:
        for sx in (-10.6, 9.8): B.add(lamp, xa + sx, ya - 1, 21, xa + sx + 0.8, ya, 21.8)
for side in (-9, 9):                                                       # suspension cables + hangers + lights
    for i in range(60):
        t = i / 60
        xa = TX + side + (98 + side - TX) * t; ya = TY + (-330 - TY) * t
        za = 120 - 100 * (1 - (1 - t) ** 2)
        B.add(steel, xa - 1.2, ya - 3, za - 1.2, xa + 1.2, ya + 3, za + 1.2)
        if i % 3 == 0:
            B.add(steel, xa - 0.3, ya - 0.3, 21, xa + 0.3, ya + 0.3, za)
            B.add(lamp, xa - 0.6, ya - 0.6, za + 0.6, xa + 0.6, ya + 0.6, za + 1.6)
    for i in range(0, 60, 4):
        t = i / 60; xa = TX + side + (98 + side - TX) * t; ya = TY + (-330 - TY) * t; za = 120 - 100 * (1 - (1 - t) ** 2)
        B.add(steel, xa - 0.8, ya - 0.8, 21, xa + 0.8, ya + 14, max(22, za - 4))
for i in range(10):                                                        # cars
    t = R.uniform(0.1, 0.9); xa = TX + (98 - TX) * t + R.choice((-4, 4)); ya = TY + (-330 - TY) * t
    B.add(mat_color('car%d' % i, R.choice(['#c03030', '#e0e0e0', '#3050a0', '#e0b030']), 0.4), xa - 2, ya - 4, 21, xa + 2, ya + 4, 24)
    B.add(lamp, xa - 1.6, ya - 4.4, 22, xa + 1.6, ya - 4, 23)

# ---------------- boats (positions solved from the frame) + white wakes
hull = mat_color('hull', '#e4e4e8', 0.5); redm = mat_color('redhull', '#c83020', 0.5)
redl = mat_color('redl', '#ff3a2a', 0.4, emit=30, emit_color='#ff3a2a')
wake = mat_color('wake', '#d0daf0', 0.8, emit=1.2, emit_color='#d0daf0')
def ferry(x, y):
    B.add(redm, x - 26, y - 8, 0, x + 26, y + 8, 3); B.add(hull, x - 25, y - 7.5, 3, x + 25, y + 7.5, 7)
    B.add(hull, x - 16, y - 6, 7, x + 14, y + 6, 11); B.add(WM[4], x - 15, y - 5.5, 7, x + 13, y + 5.5, 10.5)
    B.add(lamp, x - 25, y - 1, 5, x - 24, y + 1, 6)
    for k in range(7):
        B.add(wake, x + 30 + k * 9, y + 6 + k * 2.4, 0.55, x + 36 + k * 9, y + 7 + k * 2.4, 0.8)
        B.add(wake, x + 30 + k * 9, y - 7 - k * 2.4, 0.55, x + 36 + k * 9, y - 6 - k * 2.4, 0.8)
def boat(x, y, Lb, wakes=True):
    B.add(hull, x - 4, y - Lb / 2, 0, x + 4, y + Lb / 2, 3); B.add(hull, x - 3, y - Lb / 4, 3, x + 3, y + Lb / 6, 6)
    B.add(redl, x - 2, y + Lb / 2 - 1, 3, x + 2, y + Lb / 2, 4); B.add(lamp, x - 1, y - Lb / 2, 3, x + 1, y - Lb / 2 + 1, 4)
    if wakes:
        for k in range(4):
            B.add(wake, x - 5 - k * 2, y - Lb / 2 - 4 - k * 5, 0.55, x - 4 - k * 2, y - Lb / 2 - 1 - k * 5, 0.8)
            B.add(wake, x + 4 + k * 2, y - Lb / 2 - 4 - k * 5, 0.55, x + 5 + k * 2, y - Lb / 2 - 1 - k * 5, 0.8)
def speed(x, y, dirx=1):
    B.add(hull, x - 3, y - 1.6, 0, x + 3, y + 1.6, 2.2)
    for k in range(5):
        B.add(wake, x - dirx * (5 + k * 4), y + 1 + k * 0.6, 0.55, x - dirx * (3 + k * 4), y + 1.6 + k * 0.6, 0.8)
        B.add(wake, x - dirx * (5 + k * 4), y - 1.6 - k * 0.6, 0.55, x - dirx * (3 + k * 4), y - 1 - k * 0.6, 0.8)
ferry(-112, -212)
boat(-22, -135, 34); boat(22, -275, 30, wakes=False)
speed(72, -150, 1); speed(152, -176, 1); speed(-182, -166, -1)

# ---------------- world text
if SHOW_TEXT:
    txt = mat_color('txt', '#ffffff', 0.4, emit=5.0, emit_color='#fff6e8')
    block_text(B, txt, TEXT, (-120, 520, 70), cell=5.0, depth=1.2)
B.build()

# ---------------- water
bpy.ops.mesh.primitive_plane_add(size=4000, location=(0, -2000, 0.5))
bpy.context.active_object.data.materials.append(mat_color('water', '#1c2c4e', 0.35))

# ---------------- atmosphere: dark blue mist over the far city / under the mountains
hz = haze(0.0016, L('#2a3352'), size=1, emit=0.0008, top=160)
hz.location = (0, 2350, 400); hz.scale = (9000, 2900, 820)

# ---------------- lights
sun((95, 0, 180), 0.6, L('#ff9a50'), 2.0)
sun((62, 0, 12), 3.0, L('#8fa0d8'), 10)

# ---------------- camera: solved (horizon 35%, shore 68%, 35 mm)
cam_h = 200; pitch = math.radians(8.9)
camera((0, -568, cam_h), (0, -568 + 1000 * math.cos(pitch), cam_h - 1000 * math.sin(pitch)), lens=35)
bloom(0.3, 1.2, 0.6)
render(OUT)
