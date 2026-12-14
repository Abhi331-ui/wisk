"""Shot 01 (v2) — exact rebuild of ref 0:00: blue-hour aerial over the river.
Every element modelled from close-up study of the reference frame."""
import sys, os, math, random; sys.path.insert(0, os.environ.get('KIT', os.path.dirname(__file__)))
from vox import *

OUT = sys.argv[sys.argv.index('--') + 1] if '--' in sys.argv else '/tmp/s01.png'
TEXT = os.environ.get('TXT', 'WOULD YOU\nPAY $500?')
SHOW_TEXT = os.environ.get('NOTEXT') is None
reset(res=int(os.environ.get('RES', 720)), samples=int(os.environ.get('SPP', 64)), exposure=float(os.environ.get('EXP', 0.0)), look='AgX - Punchy')
R = random.Random(21)
L = lambda h: srgb2lin(hexc(h))
AMB = float(os.environ.get('AMB', 5.5))

# ---------------------------------------------------------------- LIGHTING: blue hour
# camera sees the sunset sky; the scene is lit by a soft, cool, uniform sky (no visible sun on buildings)
world_split([(0.0, L('#05070f')), (0.499, L('#0c1020')), (0.5, L('#f39a48')), (0.515, L('#ef7a3c')),
             (0.545, L('#c8566a')), (0.585, L('#68387a')), (0.63, L('#1e2460')), (0.665, L('#0d1640')), (1.0, L('#060a2a'))],
            L(os.environ.get('AMBC', '#4e4e64')), AMB, bg_strength=1.0)

B = Boxes()
WARM = ['#fff0d8', '#ffffff', '#ffffff', '#fff4e4', '#ffdcae', '#f0f0ff', '#f4f0ff', '#9ff0ff', '#ffc8e8', '#ffe6c0']
TYPES = [  # (kind, wall, frame, glass)  -- palette matched to the ref's wall-colour statistics
    ('office', '#dcdde2', '#a8acb4', '#2a3244'), ('office', '#c8cacf', '#9a9ea8', '#2a3244'),
    ('strip', '#c4b49a', '#94866e', '#2a3040'), ('brick', '#8a3a30', '#5a241c', '#262a36'),
    ('brick', '#6a3040', '#46202a', '#262a36'), ('square', '#6a7080', '#4e5462', '#222838'),
    ('square', '#8a8a92', '#66666e', '#242a36'), ('strip', '#4a5266', '#363c4c', '#1e2432'),
    ('square', '#b0a8a0', '#86807a', '#262c38'), ('brick', '#9a4434', '#62281e', '#262a36')]
FM = [mat_facade('f%d' % i, k, w, f, g, WARM, lit_p=float(os.environ.get('LITP', 0.12)), emit=float(os.environ.get('WEMIT', 3.6)), cell=4.0, seed=10 + i) for i, (k, w, f, g) in enumerate(TYPES)]
roof = mat_color('roof', '#4a4c54', 0.9); rim = mat_color('rim', '#5a606e', 0.85); hut = mat_color('hut', '#4a505c', 0.85)
pool = mat_color('pool', '#3fc8ff', 0.1, emit=0.9, emit_color='#3fc8ff'); poolrim = mat_color('poolrim', '#c8ccd4', 0.6)
ylamp = mat_color('ylamp', '#ffd060', 0.4, emit=25, emit_color='#ffc040')
shopglass = mat_color('shop', '#ffe0b0', 0.3, emit=1.6, emit_color='#ffe0b0')
NEON = [mat_color('neon%d' % i, c, 0.3, emit=12, emit_color=c) for i, c in enumerate(['#b060ff', '#3ff0ff', '#3fff9a', '#ff5ad0', '#ff9040'])]
asphalt = mat_color('asphalt', '#23262e', 0.85)
bulb = mat_color('bulb', '#fff4e0', 0.3, emit=9, emit_color='#fff4e0')
post = mat_color('post', '#22252c', 0.6)

# ---------------------------------------------------------------- CITY (detailed near the camera, simpler far away)
B.add(asphalt, -3000, 22, -1, 3000, 9000, 0)
side = mat_color('sidewalk', '#5a606c', 0.85); lane = mat_color('lane', '#c8ccd4', 0.6)
gf = mat_color('groundfloor', '#2a2d34', 0.8)
AWN = [mat_color('awn%d' % i, c, 0.7) for i, c in enumerate(['#b03030', '#2f7a4a', '#2f4f9a', '#c89030', '#7a3a8a'])]
balc = mat_color('balc', '#8a8e98', 0.8); railm = mat_color('railm', '#2a2c32', 0.5, 0.4)
acm = mat_color('ac', '#9a9ea8', 0.7); tankm = mat_color('tank', '#6a4a32', 0.8); green = mat_color('garden', '#3a6a30', 0.9)
antm = mat_color('ant', '#1a1c20', 0.5, 0.5); redtip = mat_color('redtip', '#ff2020', 0.3, emit=20, emit_color='#ff2020')
CARM = [mat_color('carm%d' % i, c, 0.35, 0.3) for i, c in enumerate(['#3050b0', '#c03030', '#e0b030', '#d8d8dc', '#202228', '#4a8a5a'])]
headl = mat_color('headl', '#fff6e0', 0.3, emit=20, emit_color='#fff6e0'); taill = mat_color('taill', '#ff3020', 0.3, emit=15, emit_color='#ff3020')
ROWOFF = {by: (0 if by == 26 else R.uniform(-48, 48)) for by in range(26, 2300, 100)}
for bx0 in range(-1700, 1700, 110):
    for by in range(26, 2300, 100):
        bx = int(bx0 + ROWOFF[by])
        near = by < 750 and abs(bx) < 900
        # sidewalks around the block + lane markings + cars on the street in front (-Y side)
        B.add(side, bx - 1.5, by - 1.5, 0, bx + 104.5, by + 95.5, 0.25)
        if near:
            for lx in range(bx, bx + 110, 9): B.add(lane, lx, by - 4.2, 0.02, lx + 4, by - 3.8, 0.06)
            for _ in range(R.randint(0, 3)):
                cx = bx + R.uniform(0, 100); cy = by - R.choice((6.5, 2.5)); cm = R.choice(CARM)
                B.add(cm, cx, cy - 1.4, 0.3, cx + 4.6, cy + 1.4, 1.6); B.add(cm, cx + 1.2, cy - 1.2, 1.6, cx + 3.6, cy + 1.2, 2.4)
                B.add(headl if cy < by - 4 else taill, cx - 0.2, cy - 1, 0.7, cx, cy + 1, 1.2)
            for ly in range(by, by + 95, 24):                                           # lamps on the cross street
                B.add(post, bx + 106, ly, 0, bx + 106.4, ly + 0.4, 5.5); B.add(bulb, bx + 105.7, ly - 0.3, 5.5, bx + 106.7, ly + 0.7, 6.2)
        x = bx
        while x < bx + 103 - 11:
            w = min(4 * R.randint(7, 13), bx + 103 - x)
            y = by
            while y < by + 94 - 14:
                d = min(4 * R.randint(7, 12), by + 94 - y)
                floors = R.randint(3, 10) + (R.randint(3, 8) if R.random() < 0.08 else 0)
                h = 4 * floors
                ti = R.randrange(len(FM)); m = FM[ti]; kind = TYPES[ti][0]
                B.add(m, x, y, 0, x + w, y + d, h)
                top = h
                if near and floors >= 6 and R.random() < 0.18:                          # setback upper block
                    sh = 4 * R.randint(2, 5); B.add(m, x + 4, y + 4, h, x + w - 4, y + d - 4, h + sh)
                    B.add(roof, x + 4.6, y + 4.6, h + sh, x + w - 4.6, y + d - 4.6, h + sh + 0.3)
                    top = h + sh
                B.add(roof, x + 0.6, y + 0.6, h, x + w - 0.6, y + d - 0.6, h + 0.3)
                for a0, b0, a1, b1 in ((x, y, x + w, y + 0.6), (x, y + d - 0.6, x + w, y + d), (x, y, x + 0.6, y + d), (x + w - 0.6, y, x + w, y + d)):
                    B.add(rim, a0, b0, h, a1, b1, h + 1.2)
                r = R.random()
                if r < 0.05 and w > 16 and d > 16:                                       # rooftop pool
                    B.add(poolrim, x + 3, y + 3, h + 0.3, x + w - 3, y + d - 3, h + 0.6)
                    B.add(pool, x + 4, y + 4, h + 0.3, x + w - 4, y + d - 4, h + 0.7)
                elif r < 0.12 and w > 12:                                                 # rooftop garden
                    B.add(green, x + 2, y + 2, h + 0.3, x + w - 2, y + d / 2, h + 0.9)
                    for _ in range(3): gx, gy = x + R.uniform(3, w - 4), y + R.uniform(3, d / 2 - 2); B.add(green, gx, gy, h + 0.9, gx + 2, gy + 2, h + 2.6)
                elif r < 0.45:                                                            # rooftop hut + lamp
                    hx, hy = x + R.uniform(2, w - 8), y + R.uniform(2, d - 8)
                    B.add(hut, hx, hy, h + 0.3, hx + 5, hy + 5, h + 3.5)
                    if R.random() < 0.5: B.add(ylamp, hx + 2, hy - 0.3, h + 2.2, hx + 3, hy, h + 3)
                if near:
                    for _ in range(R.randint(1, 4)):                                       # AC units
                        ax, ay = x + R.uniform(2, w - 4), y + R.uniform(2, d - 4)
                        if top == h: B.add(acm, ax, ay, h + 0.3, ax + 2, ay + 1.6, h + 1.5)
                    if R.random() < 0.15 and top == h:                                     # water tank on legs
                        tx_, ty_ = x + R.uniform(3, w - 7), y + R.uniform(3, d - 7)
                        for lx_, ly_ in ((0, 0), (3, 0), (0, 3), (3, 3)): B.add(antm, tx_ + lx_, ty_ + ly_, h + 0.3, tx_ + lx_ + 0.4, ty_ + ly_ + 0.4, h + 2.5)
                        B.add(tankm, tx_ - 0.3, ty_ - 0.3, h + 2.5, tx_ + 3.7, ty_ + 3.7, h + 6.5)
                    if R.random() < 0.10:                                                  # antenna with red tip
                        ax, ay = x + w / 2, y + d / 2
                        B.add(antm, ax, ay, top + 0.3, ax + 0.3, ay + 0.3, top + 10); B.add(redtip, ax - 0.2, ay - 0.2, top + 10, ax + 0.5, ay + 0.5, top + 10.6)
                    if kind in ('square', 'brick') and R.random() < 0.6:                    # balconies on the street face
                        for f in range(1, floors):
                            for bq in range(int(x) + 2, int(x + w) - 4, 8):
                                B.add(balc, bq, y - 1.3, 4 * f - 0.25, bq + 4, y, 4 * f + 0.05)
                                B.add(railm, bq, y - 1.35, 4 * f + 0.05, bq + 4, y - 1.15, 4 * f + 1.1)
                if y == by:                                                                 # ground floor facing the street (-Y)
                    if near: B.add(gf, x, y - 0.25, 0, x + w, y, 3.4)
                    if R.random() < 0.6:
                        B.add(shopglass, x + 1, y - 0.35, 0.3, x + w - 1, y - 0.2, 2.6)
                        if near and R.random() < 0.5:                                        # awning
                            B.add(R.choice(AWN), x + 1, y - 2.2, 2.7, x + w - 1, y - 0.2, 3.1)
                        if R.random() < 0.6:
                            nx0 = x + R.uniform(1, max(1.5, w / 2)); B.add(R.choice(NEON), nx0, y - 0.5, 3.2, min(x + w - 1, nx0 + R.uniform(4, 12)), y - 0.25, 3.7)
                y += d
            x += w

# ---------------------------------------------------------------- PROMENADE (wide, grey, lamps, trees, railing)
prom = mat_color('prom', '#8a90a0', 0.85); wall = mat_color('pwall', '#565c68', 0.85)
leaf = mat_color('leaf', '#2e5a34', 0.9); trunk = mat_color('trunk', '#4a3424', 0.9)
B.add(prom, -3000, 0, 0, 3000, 22, 1.5)
B.add(wall, -3000, 0, 1.5, 3000, 1.0, 2.4)
B.add(railm, -3000, 0.2, 3.4, 3000, 0.6, 3.7)
for x in range(-1400, 1400, 18):
    B.add(post, x, 2, 1.5, x + 0.5, 2.5, 5); B.add(bulb, x - 0.25, 1.75, 5, x + 0.75, 2.75, 6)
    tx_ = x + 9
    B.add(trunk, tx_, 12, 1.5, tx_ + 0.6, 12.6, 4); B.add(leaf, tx_ - 1.6, 10.7, 4, tx_ + 2.2, 13.9, 7); B.add(leaf, tx_ - 0.8, 11.5, 7, tx_ + 1.4, 13.1, 8.4)
    if x % 54 == 0: B.add(balc, x + 4, 16, 1.5, x + 8, 17, 2.4)                                # benches

# ---------------------------------------------------------------- PIERS + CENTRAL DOCK
pier = mat_color('pier', '#4a505e', 0.8)
for px in range(-900, 900, 62):
    if -70 < px < 70 or 90 < px < 180: continue
    B.add(pier, px, -85, 0, px + 8, 0, 2.2)
    B.add(bulb, px + 3.5, -84.5, 2.2, px + 4.5, -83.5, 3)
    for py in range(-80, -4, 12):
        for sx in (-0.6, 8.0): B.add(post, px + sx, py, 0, px + sx + 0.6, py + 0.6, 3.0)       # mooring posts
    if R.random() < 0.45:                                                                     # moored boat beside the pier
        mx = px + 10; my = R.uniform(-75, -30)
        B.add(mat_color('mb%d' % px, R.choice(['#d8dae0', '#6e768a', '#b8442a']), 0.6), mx, my, 0, mx + 4, my + 14, 2.0)
        B.add(mat_color('mbc%d' % px, '#2a2e38', 0.6), mx + 0.8, my + 4, 2.0, mx + 3.2, my + 8, 3.4)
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
ridge(m_back, 5400, 3, 190, (40, 170), (250, 600), 26, 60, 30)
ridge(m_front, 4400, 5, 120, (60, 230), (90, 300), 44, 40, 26)
B.add(mat_color('land', '#040818', 1.0), -7000, 2300, -1, 7000, 4400, 34)

# ---------------------------------------------------------------- BRIDGE (light grey tower with cap, open dotted cable lattice, bulbs, dark deck)
TX, TY = 132, -6
towm = mat_color('tower', '#8c8e98', 0.8); towd = mat_color('towerd', '#6e707a', 0.85); towc = mat_color('towerc', '#b4b6be', 0.75)
B.add(towm, TX - 38, TY - 15, -2, TX + 38, TY + 15, 86)                  # tower body
B.add(towc, TX - 40, TY - 17, 86, TX + 40, TY + 17, 94)                  # separate cap
B.add(towd, TX - 10, TY - 15.6, 20, TX + 10, TY - 15, 84)                # recessed centre slot (front)
for zz in range(10, 84, 12): B.add(towd, TX - 38.4, TY - 15.4, zz, TX + 38.4, TY + 15.4, zz + 0.8)   # horizontal joints
deckm = mat_color('deckm', '#2e323a', 0.8); rail = mat_color('rail', '#8a8e98', 0.8)
EX, EY = 96, -340
N = 90
for i in range(N):
    t0, t1 = i / N, (i + 1) / N
    xa, ya = TX + (EX - TX) * t0, TY - 15 + (EY - TY + 15) * t0
    xb, yb = TX + (EX - TX) * t1, TY - 15 + (EY - TY + 15) * t1
    B.add(deckm, min(xa, xb) - 25, yb, 18, max(xa, xb) + 25, ya, 21)
    for sx in (-25, 23.5): B.add(rail, xa + sx, yb, 21, xa + sx + 1.5, ya, 22.5)
    B.add(rail, xa - 0.6, yb, 21, xa + 0.6, ya, 21.6)
bead = mat_color('bead', '#101216', 0.5, 0.4)
def bridge_xy(t): return TX + (EX - TX) * t, TY - 15 + (EY - TY + 15) * t
def cube(m, x, y, z, s): B.add(m, x - s, y - s, z - s, x + s, y + s, z + s)
main_z = lambda s: 46 + 48 * (1 - s) ** 1.5          # main cable: stays high (sag low point is beyond the frame)
low_z  = lambda s: main_z(s) - 7                     # second cable just below the main one
L_BR = math.hypot(EX - TX, EY - TY)
# four cables fanning from the tower top (outer edges + near centre) and converging toward the deck edges
FAN = [(-34, -23), (-12, -19), (12, 19), (34, 23)]
bbulb = mat_color('bbulb', '#fff4e0', 0.3, emit=7, emit_color='#ffe8c8')
for top_off, bot_off in FAN:
    off = lambda s: top_off + (bot_off - top_off) * (s ** 0.6)
    s = 0.0
    while s <= 1.0:                                                                # dotted cable
        x, y = bridge_xy(s); cube(bead, x + off(s), y, main_z(s), 1.3); s += 3.0 / L_BR
    s = 0.02
    while s <= 1.0:                                                                # sparse thin hangers
        x, y = bridge_xy(s); xo = x + off(s)
        B.add(bead, xo - 0.3, y - 0.3, 22.5, xo + 0.3, y + 0.3, main_z(s) - 1.1); s += 11.0 / L_BR
    for k in range(1, 13):                                                         # bulbs along the cable (sparse, small)
        s = (k - 0.5) / 12; x, y = bridge_xy(s); cube(bbulb, x + off(s), y, main_z(s) + 1.6, 0.55)
CARC = ['#3050b0', '#c03030', '#e0b030', '#d8d8dc', '#3050b0', '#c03030']
headl = mat_color('headl', '#fff6e0', 0.3, emit=20, emit_color='#fff6e0'); taill = mat_color('taill', '#ff3020', 0.3, emit=15, emit_color='#ff3020')
for i in range(14):
    s = R.uniform(0.05, 0.95); x, y = bridge_xy(s); lane = R.choice((-16, -9, 9, 16))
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
    for wx in range(-16, 14, 3):                                                         # cabin window rows (both sides)
        for sy in (-6.62, 6.42): Bk(warm, cx + wx, cy + sy, 4.6, cx + wx + 1.8, cy + sy + 0.2, 5.4)
    for sy in (-8.0, 7.8): Bk(railm, cx - 24, cy + sy, 4.0, cx + 24, cy + sy + 0.2, 5.0)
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
# ---- fog layers, tuned against the reference frame's row-by-row colour profile
def _box(ob, y0, y1, z1):
    if ob: ob.location = (0, (y0 + y1) / 2, (z1 - 10) / 2); ob.scale = (14000, y1 - y0, z1 + 10)
h1 = None if os.environ.get('NOH1') else haze(0.0008, L('#1e2644'), size=1, emit=0.00028, top=240); _box(h1, 150, 4450, 900)
# neutral grey veil over the whole city (desaturates + lifts it, like the ref)
sm = None if os.environ.get('NOSMOG') else haze(float(os.environ.get('VD', 0.0011)), L('#9a9aae'), size=1, emit=float(os.environ.get('VE', 0.001)), top=float(os.environ.get('VT', 90))); _box(sm, 0, float(os.environ.get('DARK0', 1250)), 300)
# thin grey-lavender glow band right at the far edge of the visible city
sf = None if os.environ.get('NOSMOG') else haze(float(os.environ.get('BD', 0.003)), L('#7e86ac'), size=1, emit=float(os.environ.get('BE', 0.0016)), top=float(os.environ.get('BT', 30))); _box(sf, float(os.environ.get('BAND0', 1050)), float(os.environ.get('DARK0', 1250)), 200)
# near-black mist swallowing everything beyond (far city, land) up to the mountains
h2 = None if os.environ.get('NOH2') else haze(float(os.environ.get('KD', 0.02)), L('#0a1240'), size=1, emit=float(os.environ.get('KE', 0.0005)), top=float(os.environ.get('KT', 160))); _box(h2, float(os.environ.get('DARK0', 1250)), 4600, 600)

# ---------------------------------------------------------------- CAMERA (solved from the ref: horizon 35%, shore 68%, 35 mm)
cam_h = 200; pitch = math.radians(8.9)
camera((0, -568, cam_h), (0, -568 + 1000 * math.cos(pitch), cam_h - 1000 * math.sin(pitch)), lens=35)
if os.environ.get('TOP'): camera((float(os.environ.get('TX',-300)), float(os.environ.get('TY',700)), float(os.environ.get('TZ',2600))), (float(os.environ.get('TX',-300)), float(os.environ.get('TY',700))+0.1, 0), lens=float(os.environ.get('TL',14)))
bloom(float(os.environ.get('BLOOM', 0.4)), 0.9, 0.6)
render(OUT) if not os.environ.get('NORENDER') else None
