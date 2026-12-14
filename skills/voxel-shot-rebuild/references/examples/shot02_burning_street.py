"""Shot 02 (v2) — rebuild of ref 0:02.5 from close study: burning street at night, LED wall at the end.
Every element modelled explicitly (no tiling shortcuts): window grids, slab ledges, voxel fires, lattice shopfronts,
boxy minivans, glossy road. Ours: LED wall '$500 / MILLION', Blok walking toward camera."""
import sys, os, math, random; sys.path.insert(0, os.environ.get('KIT', os.path.dirname(__file__)))
from vox import *

OUT = sys.argv[sys.argv.index('--') + 1] if '--' in sys.argv else '/tmp/s02.png'
TEXT = os.environ.get('TXT', '$500\nMILLION')
reset(res=int(os.environ.get('RES', 720)), samples=int(os.environ.get('SPP', 64)), exposure=float(os.environ.get('EXP', 0.75)), look='AgX - Punchy')
R = random.Random(5)
L = lambda h: srgb2lin(hexc(h))
E = lambda k, d: float(os.environ.get(k, d))
M = {}
def mc(name, col, rough=0.7, metal=0.0, emit=0.0, ecol=None):
    if name not in M: M[name] = mat_color(name, col, rough, metal, emit=emit, emit_color=ecol or col)
    return M[name]

world_split([(0.0, L('#040201')), (0.5, L('#0e0704')), (1.0, L('#050302'))], L('#8a5a2a'), E('AMB', 1.0), bg_strength=1.0)
B = Boxes()

# ================================================================ materials
def tile_from(fn, name, base, cols, amt, seed, scale=1.0, rough=0.85):
    return mat_pixel(name, pixel_image(name + '_t', fn(base, cols, amt, seed)), rough=rough, scale=scale)[0]
def stonebrick(base, cols, amt, seed):
    rr = np.random.default_rng(seed); a = np.ones((16, 16, 4)); a[..., :3] = base
    a[rr.random((16, 16)) < amt, :3] = cols[0]
    for y in (0, 8): a[y, :, :3] = cols[1]
    a[0:8, 0, :3] = cols[1]; a[8:16, 8, :3] = cols[1]
    return a
stone = tile_from(stonebrick, 'stone2', L('#8a6a4c'), [L('#7a5c40'), L('#4a3424')], 0.25, 1)
cream = tile_from(lambda b, c, a, s: noise_tile(b, c, a, seed=s), 'cream2', L('#c8b49a'), [L('#bca88e'), L('#d4c0a6')], 0.3, 2)
slab = mc('slab2', '#d8c4a4', 0.7)
darkframe = mc('dframe2', '#2a180e', 0.8)
asph = mc('asph2', '#3a2416', 0.2)                                          # glossy wet-look asphalt
lineO = mc('lineO2', '#ff8030', 0.4, emit=E('LINE', 1.6), ecol='#ff6a1a')
curb = mc('curb2', '#5a4636', 0.8); walk = mc('walk2', '#3e2e22', 0.8)
WIN_WHITE = mc('winW2', '#fff4e8', 0.3, emit=E('WW', 3.0), ecol='#fff0e0')
WIN_PINK = mc('winP2', '#ff9a7a', 0.3, emit=E('WP', 1.6), ecol='#ff8e6e')
WIN_DARK = mc('winD2', '#1a0e08', 0.2)

# ================================================================ street (1 unit = 1 block)
EY = 34                                                         # end building face
B.add(asph, -9, -30, -0.3, 9, EY, 0)
B.add(walk, -40, 32, 0, 40, EY - 6, 0.3)
for sx in (-2.15, 1.85): B.add(lineO, sx, -30, 0, sx + 0.3, EY - 4, 0.02)
B.add(mc('lineW2', '#6a5444', 0.6), -6.1, -30, 0, -6.0, EY - 4, 0.02); B.add(mc('lineW2', '#6a5444', 0.6), 6.0, -30, 0, 6.1, EY - 4, 0.02)
for x0 in (-16, 9):
    B.add(walk, x0, -30, 0, x0 + 7, EY, 0.3)
B.add(curb, -9.25, -30, 0, -9, EY, 0.35); B.add(curb, 9, -30, 0, 9.25, EY, 0.35)
# cross street in front of the end building
B.add(asph, -40, EY - 6, -0.3, 40, EY, 0.01)

# ================================================================ side buildings (explicit floors, windows, slabs)
def side_tower(side, y0, y1, floors, wall, window_style):
    """side=-1 left, +1 right. Face plane at x = side*13. Floors 4 blocks tall."""
    face = side * 16.0; back = side * 32.0
    x0, x1 = min(face, back), max(face, back)
    h = floors * 4
    B.add(wall, x0, y0, 0, x1, y1, h)
    for f in range(floors):
        z = f * 4
        # protruding floor slab (cream) every floor
        sx0, sx1 = (face - 1.4, face) if side > 0 else (face, face + 1.4)
        if f > 0: B.add(slab, sx0, y0 - 0.2, z - 0.3, sx1, y1 + 0.2, z + 0.2)
        # windows on the street face: big squares, deep recess on the right tower
        y = y0 + 1.0
        while y < y1 - 2.5:
            w = 2.0; r = R.random()
            m = WIN_WHITE if r < 0.30 else (WIN_PINK if r < 0.62 else WIN_DARK)
            d = 0.6 if window_style == 'recess' else 0.12
            wx0, wx1 = (face - 0.02, face + 0.02) if True else (0, 0)
            gx0, gx1 = (face - d - 0.05, face - d + 0.05) if side > 0 else (face + d - 0.05, face + d + 0.05)
            B.add(m, min(gx0, gx1), y, z + 1.0, max(gx0, gx1), y + w, z + 3.2)
            if window_style == 'recess':       # carve: dark reveal walls around the recess
                B.add(darkframe, min(face, face - side * d), y - 0.1, z + 0.9, max(face, face - side * d), y, z + 3.3)
                B.add(darkframe, min(face, face - side * d), y + w, z + 0.9, max(face, face - side * d), y + w + 0.1, z + 3.3)
            y += w + 1.3
    B.add(slab, x0 - 0.3, y0 - 0.3, h, x1 + 0.3, y1 + 0.3, h + 0.6)
    return h

# left: tan stone-brick, flush big windows; right: cream concrete, recessed windows
def recess_wall(side, y0, y1, h, mat):
    face = side * 13.0
    # wall drawn as columns between windows so recesses are real holes (face plane slightly in front)
    B.add(mat, min(face, side * 28.0), y0, 0, max(face, side * 28.0), y1, h)

segL = [(-14, 2, 11), (3, 13, 10)]
segR = [(-14, 4, 12), (5, 13, 10)]
for y0, y1, fl in segL: side_tower(-1, y0, y1, fl, stone, 'flush')
for y0, y1, fl in segR: side_tower(1, y0, y1, fl, cream, 'recess')
# lower shop blocks between the near towers and the end building (opens the view to the LED wall)
for side, mat in ((-1, stone), (1, cream)):
    x0, x1 = (side * 17.0, side * 40.0) if side > 0 else (side * 40.0, side * 17.0)
    B.add(mat, x0, 15, 0, x1, EY - 7, 5.5); B.add(slab, x0 - 0.3, 14.7, 5.5, x1 + 0.3, EY - 6.7, 6.1)
    B.add(latm[0] if 'latm' in dir() else WIN_PINK, min(side * 17.05, side * 16.95), 16, 0.4, max(side * 17.05, side * 16.95), EY - 8, 3.8)
# corner buildings framing the end wall


# ================================================================ end building: big window grid on top, LED panel below
EW = 40
B.add(mc('endwall2', '#3a2416', 0.85), -EW, EY, 0, EW, EY + 14, 100)
# window grid (thick dark-brown frames) from z=46 up
for zr in range(0, 7):
    z = 41.5 + zr * 6.5
    for xi in range(-6, 6):
        x = xi * 7.0 + 1.0
        r = R.random(); m = WIN_WHITE if r < 0.28 else (WIN_PINK if r < 0.55 else WIN_DARK)
        B.add(m, x, EY - 0.05, z, x + 5.0, EY + 0.05, z + 4.6)
    B.add(mc('mullion2', '#24140a', 0.8), -EW, EY - 0.45, z - 1.4, EW, EY - 0.05, z - 0.3)
    for xi in range(-6, 7): B.add(mc('mullion2', '#24140a', 0.8), xi * 7.0 - 0.9, EY - 0.45, z - 1.4, xi * 7.0 + 0.5, EY - 0.05, z + 5.0)
# LED panel: very dark brown with a faint pixel grid
ledT = noise_tile(L('#5a3018'), [L('#3e1e0e'), L('#6a3a20')], 0.5, seed=11)
ledT[0:2, :, :3] = L('#1a0c04'); ledT[:, 0:2, :3] = L('#1a0c04')
led = mat_pixel('led2', pixel_image('led2_t', ledT), rough=0.8, scale=1.3)[0]
B.add(led, -30, EY - 0.4, 11, 30, EY - 0.05, 39.5)
B.add(mc('ledframe2', '#2e1a0e', 0.8), -27, EY - 0.6, 11, 27, EY - 0.4, 12); B.add(mc('ledframe2', '#2e1a0e', 0.8), -31, EY - 0.6, 39.5, 31, EY - 0.4, 40.5)
lava = mat_pixel('lava2', pixel_image('lava2_t', noise_tile(L('#c83c06'), [L('#ff7010'), L('#6a1e02'), L('#e05008'), L('#ffa020')], 0.6, seed=9)), rough=0.5, scale=1.0)
lava[1].links.new(lava[2].outputs['Color'], lava[3].inputs['Emission Color']); lava[3].inputs['Emission Strength'].default_value = E('LAVA', 0.35)
TCELL = E('CELL', 1.3)
block_text(B, lava[0], TEXT, (0, EY - 1.4, E('TZ', 13.5)), cell=TCELL, depth=1.0)
# street-level shop band: lattice (diamond) glass, coloured panels, signal row
lat = np.zeros((16, 16, 4)); lat[..., :3] = L('#3a2414'); lat[..., 3] = 1
for y in range(16):
    for x in range(16):
        if abs((x % 8) - 4) + abs((y % 8) - 4) in (3, 4): lat[y, x, :3] = L('#fff0d8')
latm = mat_pixel('lat2', pixel_image('lat2_t', lat), rough=0.4, scale=2.0)
latm[1].links.new(latm[2].outputs['Color'], latm[3].inputs['Emission Color']); latm[3].inputs['Emission Strength'].default_value = E('LATE', 2.4)
B.add(latm[0], -30, EY - 0.3, 0.3, 30, EY - 0.1, 4.2)
for i, x in enumerate(range(-30, 30, 4)):
    B.add(mc('panel%d' % (i % 3), ['#b070ff', '#70e0ff', '#ff8aa0'][i % 3], 0.3, emit=3.0), x + 0.5, EY - 0.3, 5.0, x + 2.6, EY - 0.1, 5.9)
B.add(mc('awning2', '#4a2e1a', 0.8), -30, EY - 1.4, 6.2, 30, EY, 6.8)
# signal gantry across the street
pole = mc('pole2', '#1a0f08', 0.5, 0.4)
B.add(pole, -9.5, EY - 9, 0, -9.1, EY - 8.6, 8.5); B.add(pole, 9.1, EY - 9, 0, 9.5, EY - 8.6, 8.5); B.add(pole, -9.5, EY - 9, 8.1, 9.5, EY - 8.6, 8.5)
for x in (-7, -3.5, 0.5, 4, 7.5):
    B.add(pole, x - 0.35, EY - 9.1, 7.0, x + 0.35, EY - 8.5, 8.1)
    B.add(mc('sigR2', '#ff2a1a', 0.3, emit=30), x - 0.18, EY - 9.15, 7.35, x + 0.18, EY - 9.1, 7.7)
# glowing pink/white squares above the shop band (billboard tiles)
for x, c in ((-20, '#ffb4a0'), (-9, '#ffe8d8'), (6, '#ffb4a0'), (16, '#ffe8d8')):
    B.add(mc('sq' + c, c, 0.3, emit=3.5), x, EY - 0.2, 7.5, x + 4, EY - 0.05, 10.5)
# distant bus + van + people at the end
bus = mc('bus2', '#e8dcc0', 0.5)
B.add(bus, -7.6, EY - 14, 0.4, -4.6, EY - 6, 3.2); B.add(mc('busw2', '#20140c', 0.2), -7.65, EY - 13.5, 1.9, -4.55, EY - 6.5, 2.9)
for px in (-3.0, -2.2, 2.6): B.add(mc('ppl2', '#5a3a28', 0.7), px, EY - 12, 0, px + 0.5, EY - 11.6, 1.8)

# ================================================================ cars (big boxy minivans, as in the ref)
taill = mc('tail2', '#ff7a7a', 0.3, emit=E('TAIL', 4.0), ecol='#ff6a6a')
wheel = mc('wheel2', '#efe2c8', 0.6); glassd = mc('glass2', '#120a06', 0.12); dline = mc('dline2', '#2a1a10', 0.7)
def minivan(x, y, col, Lv=6.0, Hv=2.6, W=2.4, taxi=False):
    body = mc('van' + col, col, 0.45)
    B.add(body, x - W / 2, y, 0.5, x + W / 2, y + Lv, Hv)                             # body
    B.add(glassd, x - W / 2 - 0.02, y + 0.6, Hv - 1.15, x + W / 2 + 0.02, y + Lv - 0.4, Hv - 0.25)   # window band
    for k in (1.8, 3.6):
        B.add(body, x - W / 2 - 0.03, y + k, Hv - 1.15, x + W / 2 + 0.03, y + k + 0.18, Hv - 0.25)    # pillars
    B.add(dline, x - W / 2 - 0.03, y + 2.6, 0.7, x - W / 2 - 0.01, y + 2.7, Hv - 1.2)               # door seam
    B.add(taill, x - 0.2, y - 0.03, 1.05, x + W / 2 - 0.15, y + 0.02, 1.95)                         # big rear light panel
    B.add(dline, x - W / 2, y - 0.04, 0.5, x + W / 2, y, 1.0)
    for wy in (0.6, Lv - 1.4):
        for sx in (-W / 2 - 0.05, W / 2 - 0.15):
            B.add(dline, x + sx, y + wy - 0.1, 0.0, x + sx + 0.2, y + wy + 0.9, 1.0)
            B.add(wheel, x + sx - 0.01, y + wy + 0.1, 0.15, x + sx + 0.21, y + wy + 0.7, 0.85)
    if taxi:
        chk = mc('chk2', '#151010', 0.5)
        for k in range(10): B.add(chk if k % 2 else body, x - W / 2 - 0.04, y + 0.5 + k * 0.5, 1.0, x - W / 2 - 0.01, y + 1.0 + k * 0.5, 1.3)
minivan(3.9, 0.6, '#a88232', Lv=7.0, Hv=2.7, W=2.6)
minivan(3.9, 9.2, '#f0c030', taxi=True)
minivan(3.9, 16.5, '#c8508a')
minivan(3.9, 23.5, '#a88232')

# ================================================================ FIRE: crossed-plane flame sprites (pixel flame texture, emissive, see-through)
def flame_sprite(seed, W=16, H=20):
    """soft rounded flame blob (dense, fully filled), bright core -> orange rim, few short tongues on top."""
    rr = np.random.default_rng(seed); a = np.zeros((H, W, 4))
    prof = np.array([np.sin(np.pi * (x + 0.5) / W) ** 0.6 for x in range(W)]) * rr.uniform(0.78, 0.95)
    for x in range(W):
        h = prof[x] * H + rr.integers(-1, 2)
        for y in range(H):
            yb = H - 1 - y
            if yb < h:
                core = (abs(x - W / 2 + 0.5) < W * 0.28) and yb < h * 0.7
                t = yb / max(h, 1)
                col = L('#fff2cc') if core else (L('#ffc860') if t < 0.6 else L('#ff8a20'))
                if t > 0.85: col = L('#ff6a10')
                a[y, x, :3] = col; a[y, x, 3] = 1
    return a
SPRITES = []
for s in range(6):
    arr = flame_sprite(100 + s); img = pixel_image('flame%d' % s, arr)
    m = bpy.data.materials.new('flameM%d' % s); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear()
    tc = nt.nodes.new('ShaderNodeTexCoord'); tx = nt.nodes.new('ShaderNodeTexImage'); tx.image = img; tx.interpolation = 'Closest'; tx.extension = 'CLIP'
    em = nt.nodes.new('ShaderNodeEmission'); em.inputs['Strength'].default_value = E('FIRE', 7.0)
    tr = nt.nodes.new('ShaderNodeBsdfTransparent'); mx = nt.nodes.new('ShaderNodeMixShader'); out = nt.nodes.new('ShaderNodeOutputMaterial')
    nt.links.new(tc.outputs['UV'], tx.inputs['Vector']); nt.links.new(tx.outputs['Color'], em.inputs['Color'])
    nt.links.new(tx.outputs['Alpha'], mx.inputs['Fac']); nt.links.new(tr.outputs[0], mx.inputs[1]); nt.links.new(em.outputs[0], mx.inputs[2])
    nt.links.new(mx.outputs[0], out.inputs['Surface']); SPRITES.append(m)
import bmesh as _bm
FIRE_BM = {}
def _quad(m, cx, cy, cz, w, h, ang):
    bm = FIRE_BM.setdefault(m.name, (_bm.new(), m))[0]; uv = bm.loops.layers.uv.verify()
    dx, dy = math.cos(ang) * w / 2, math.sin(ang) * w / 2
    vs = [bm.verts.new(p) for p in ((cx - dx, cy - dy, cz), (cx + dx, cy + dy, cz), (cx + dx, cy + dy, cz + h), (cx - dx, cy - dy, cz + h))]
    f = bm.faces.new(vs)
    for lp, (u, v) in zip(f.loops, ((0, 0), (1, 0), (1, 1), (0, 1))): lp[uv].uv = (u, v)
FIRES = []
def fire(cx, cy, cz, w, h, dense=1.0):
    """a burning spot: several crossed flame sprites side by side (like voxel-game fire), plus a light."""
    n = max(1, int(round(w / 1.1 * dense)))
    for i in range(n):
        x = cx + (i - (n - 1) / 2) * (w / n) + R.uniform(-0.2, 0.2); y = cy + R.uniform(-0.3, 0.3)
        hh = h * R.uniform(0.8, 1.1); ww = (w / n) * 2.0
        m = R.choice(SPRITES); a0 = math.radians(45 + R.uniform(-10, 10))
        _quad(m, x, y, cz, ww, hh, a0); _quad(m, x, y, cz, ww, hh, a0 + math.pi / 2)
    FIRES.append((cx, cy, cz + h * 0.4, w, h))
for side in (-1, 1):                                                        # fires on the slabs along both facades
    face = side * 16.0
    if side > 0: face = 16.6
    for _ in range(46):                                                     # dense fire on the near towers' slabs
        y = R.uniform(-4, 12); f = R.randint(1, 8); z = f * 4 + 0.2
        fire(face - side * R.uniform(0.4, 1.6), y, z, R.uniform(2.6, 4.5), R.uniform(1.6, 2.6), 1.2)
for _ in range(22):                                                         # small fires on top of the lava letters
    fire(R.uniform(-22, 22), EY - 1.9, R.choice((13.5 + 7 * TCELL, 13.5 + 16 * TCELL)) + 0.05, R.uniform(1.2, 2.0), R.uniform(0.9, 1.5), 1.2)
fire(6.6, 4.0, 2.75, 4.0, 2.6, 1.6); fire(8.4, 8.0, 2.75, 4.0, 2.8, 1.6); fire(10.0, 12, 3.0, 4.0, 3.0, 1.4)       # big blaze over the cars (right)
fire(-15.0, 22, 6.2, 4.0, 2.4); fire(15.0, 24, 6.2, 4.0, 2.4); fire(-12.5, 6.0, 0.3, 3.0, 2.4, 1.2); fire(-13.5, 4.0, 4.2, 3.0, 2.2)
# embers
ember = mc('ember2', '#ffb060', 0.3, emit=14, ecol='#ff9040')
for _ in range(110):
    ex, ey, ez = R.uniform(-12, 12), R.uniform(2, EY - 3), R.uniform(2, 40); s = R.uniform(0.04, 0.09)
    B.add(ember, ex - s, ey - s, ez - s, ex + s, ey + s, ez + s)
# wall lamp (white cube on a bracket, left) + black shop sign "PIZZA."
B.add(mc('lampw2', '#ffffff', 0.3, emit=12), -12.2, 9.0, 6.0, -11.0, 10.2, 7.0); B.add(pole, -13.0, 9.5, 6.4, -12.2, 9.7, 6.6)
B.add(mc('signbg2', '#141010', 0.6), -15.9, 14.0, 3.0, -11.6, 14.3, 4.4)               # blade sign facing the camera
block_text(B, mc('signtx2', '#f4f0ea', 0.4, emit=3.0), 'PIZZA.', (-13.75, 13.9, 3.25), cell=0.14, depth=0.6, plane='XZ')
# trees in front of the corner buildings
leaf = mc('leaf2', '#2c4a20', 0.9); trunk = mc('trunk2', '#3a2416', 0.9)
for tx, ty in ((-13.5, 18), (13.5, 20)):
    B.add(trunk, tx - 0.3, ty - 0.3, 0.3, tx + 0.3, ty + 0.3, 3.5)
    for k in range(40):
        ox, oy, oz = R.uniform(-2, 2), R.uniform(-2, 2), R.uniform(3, 7)
        if ox * ox + oy * oy + (oz - 5) ** 2 < 5: B.add(leaf, tx + ox - 0.35, ty + oy - 0.35, oz - 0.35, tx + ox + 0.35, ty + oy + 0.35, oz + 0.35)
B.build()
for name, (bm, m) in FIRE_BM.items():
    me = bpy.data.meshes.new('fire_' + name); bm.to_mesh(me); bm.free(); ob = bpy.data.objects.new('fire_' + name, me)
    ob.data.materials.append(m); ob.visible_shadow = False; bpy.context.scene.collection.objects.link(ob)

# fire glow: warm emissive volumes around each fire + point lights
glowm = bpy.data.materials.new('fireglow'); glowm.use_nodes = True; nt = glowm.node_tree; nt.nodes.clear()
vv = nt.nodes.new('ShaderNodeVolumePrincipled'); vv.inputs['Density'].default_value = 0.0
vv.inputs['Emission Strength'].default_value = E('GLOW', 0.06); vv.inputs['Emission Color'].default_value = (*L('#ffa040'), 1)
oo = nt.nodes.new('ShaderNodeOutputMaterial'); nt.links.new(vv.outputs[0], oo.inputs['Volume'])
for (cx, cy, cz, w, h) in FIRES[:90]:
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2, radius=1, location=(cx, cy, cz)); g = bpy.context.active_object
    g.scale = (w * 0.9, w * 0.9, h * 0.9); g.data.materials.append(glowm); g.visible_shadow = False
for i, (cx, cy, cz, w, h) in enumerate(FIRES):
    if i % 2 == 0 or w > 3: point((cx, cy, cz), E('FL', 18) * w * h, L('#ffa050'), w * 0.4)
area((0, EY - 14, 28), (80, 0, 0), E('LEDL', 300), 50, L('#ff7a30'))

# ================================================================ Blok (walking at camera)
add_blok(os.environ.get('POSE', 'neutral'), (0.0, 1.3, 0.0), rot_z_deg=0, height=E('BH', 1.95))

# warm smoke haze
hz = haze(E('HD', 0.0008), L('#ff9a5a'), size=1, emit=E('HE', 0.0002), top=60); hz.location = (0, 18, 30); hz.scale = (40, 80, 70)

# ================================================================ camera: low, behind-centre, tilted up
CAM = (E('CX', 0.0), E('CY', -3.6), E('CZ', 2.2))
pitch = math.radians(E('PITCH', 3.0))
camera(CAM, (CAM[0], CAM[1] + 100 * math.cos(pitch), CAM[2] + 100 * math.sin(pitch)), lens=E('LENS', 16.5), fstop=E('FSTOP', 5.6), focus=E('FOCUS', 4.9))
bloom(E('BLOOM', 0.18), 2.5, 0.5)
render(OUT) if not os.environ.get('NORENDER') else None
