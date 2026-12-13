"""Shot 04 — exact rebuild of ref 0:16.5: pink bedroom seen through the window opening.
Wall text '10,000' (warm cream) / 'BITCOIN' (teal); framed picture = REAL forum screenshot placeholder; Blok sitting up on the bed."""
import sys, os, math, random; sys.path.insert(0, os.path.dirname(__file__))
from vox import *

OUT = sys.argv[sys.argv.index('--') + 1] if '--' in sys.argv else '/tmp/s04.png'
reset(res=int(os.environ.get('RES', 720)), samples=int(os.environ.get('SPP', 64)), exposure=float(os.environ.get('EXP', 0.0)), look='AgX - Punchy')
R = random.Random(4)
L = lambda h: srgb2lin(hexc(h))
E = lambda k, d: float(os.environ.get(k, d))

world_split([(0.0, L('#c8a898')), (1.0, L('#e8d0c0'))], L('#ffe8dc'), E('AMB', 1.2), bg_strength=1.0)

B = Boxes()
# 1 unit = 1/16 block-pixel would be too fine; use 1 unit = 1 block (≈ 1 m)
wallT = noise_tile(L('#d8a294'), [L('#d29a8c'), L('#dcaa9c'), L('#cf9688')], 0.35, n=16, seed=3)
wall = mat_pixel('wall4', pixel_image('wall4_t', wallT), rough=0.92, scale=1.0)[0]
ceilT = noise_tile(L('#e8cab8'), [L('#e2c2b0'), L('#eed2c2')], 0.3, n=16, seed=5)
ceil = mat_pixel('ceil4', pixel_image('ceil4_t', ceilT), rough=0.9, scale=1.0)[0]
def plank_tile(base, dark, light, seed):
    rr = np.random.default_rng(seed); a = np.ones((16, 16, 4)); a[..., :3] = base
    for y in (3, 7, 11, 15): a[y, :, :3] = dark
    for y in range(16):
        off = (y // 4) * 5 % 16; a[y, off, :3] = dark
        a[y, rr.integers(0, 16, 3), :3] = light
    return a
oak = mat_pixel('oak4', pixel_image('oak4_t', plank_tile(L('#b07a3e'), L('#8a5e2e'), L('#c08c4c'), 1)), rough=0.7, scale=2.0)[0]
oakD = mat_pixel('oakD4', pixel_image('oakD4_t', plank_tile(L('#9a6a34'), L('#7a5228'), L('#aa7a40'), 2)), rough=0.7, scale=2.0)[0]
sheet = mat_pixel('sheet4', pixel_image('sheet4_t', noise_tile(L('#ece4e6'), [L('#e2d8dc'), L('#f4eef0')], 0.3, seed=7)), rough=0.85, scale=1.0)[0]
blanket = mat_pixel('blanket4', pixel_image('blanket4_t', noise_tile(L('#b81c1c'), [L('#a01414'), L('#c82828')], 0.4, seed=8)), rough=0.85, scale=1.0)[0]
sill = mat_color('sill4', '#f0eeec', 0.6)

# ---------------------------------------------------------------- ROOM: back wall at y=6, floor z=0, ceiling z=9
B.add(wall, -12, 6, 0, 12, 7, 9.2)                       # back wall
B.add(wall, -13, -6, 0, -12, 7, 9.2); B.add(wall, 12, -6, 0, 13, 7, 9.2)     # side walls
B.add(ceil, -13, -6, 9.2, 13, 7, 9.6)
for x in range(-12, 12, 4): B.add(mat_color('ceilseam', '#d8b8a6', 0.9), x, -6, 9.18, x + 0.06, 7, 9.2)
B.add(mat_pixel('floor4', pixel_image('floor4_t', plank_tile(L('#b07a3e'), L('#7a5226'), L('#c08c4c'), 3)), rough=0.6, scale=0.5)[0], -13, -6, -0.5, 13, 7, 0)   # plank floor (finer planks)
B.add(mat_color('skirt4', '#c09080', 0.9), -12, 5.85, 0, 12, 6, 0.35)
# window opening (camera looks in from outside): white sill + frame at the bottom, walls just outside the view
B.add(sill, -14, -5.5, -0.9, 14, -3.0, 1.25)

# ---------------------------------------------------------------- FURNITURE
# side table (left) with glowing lamp block
B.add(oak, -6.2, 3.6, 0, -4.4, 5.6, 1.6); B.add(oakD, -6.25, 3.55, 1.55, -4.35, 5.65, 1.65)
B.add(mat_color('lampblock', '#fff6e8', 0.3, emit=14, emit_color='#ffe8c8'), -6.0, 4.0, 1.65, -4.9, 5.1, 2.75)
point((-5.4, 4.0, 2.4), E('LAMP', 40), L('#ffd8a8'), 0.4)
# bed: headboard left, frame, mattress, red blanket on the right half, pillow
B.add(oakD, -4.4, 1.8, 0, -4.0, 5.6, 3.2)                       # headboard
for z in (1.0, 2.0, 3.0): B.add(oak, -4.45, 1.75, z - 0.1, -3.95, 5.65, z)
B.add(oak, -4.0, 1.9, 0.0, 3.8, 5.5, 0.9)                       # frame
for lx in (-4.0, 3.4): B.add(oakD, lx, 1.9, 0, lx + 0.4, 2.3, 0.35)
B.add(sheet, -3.9, 2.0, 0.9, 3.7, 5.4, 1.6)                     # mattress
B.add(sheet, -3.8, 3.0, 1.6, -1.6, 5.3, 1.9)                    # pillow
B.add(blanket, 0.4, 1.95, 0.9, 3.75, 5.45, 1.95)                 # red blanket
# bookshelf (right)
B.add(oak, 4.2, 4.0, 0, 8.6, 5.8, 2.6)
B.add(mat_color('shelfin', '#3a2614', 0.8), 4.4, 3.98, 0.15, 8.4, 4.0, 2.45)
for row, z0 in enumerate((0.25, 1.35)):
    x = 4.5
    while x < 8.3:
        w = R.uniform(0.12, 0.24); h = R.uniform(0.75, 0.95)
        B.add(mat_color('book%d_%d' % (row, int(x * 100)), R.choice(['#c02828', '#2a50c0', '#3a9a4a', '#d8c040', '#2a8aa0', '#a03a90', '#e0e0e0']), 0.7), x, 3.9, z0, x + w, 4.1, z0 + h)
        x += w + 0.02
    B.add(oak, 4.2, 3.9, z0 + 1.0, 8.6, 4.0, z0 + 1.1)

# ---------------------------------------------------------------- WALL TEXT (raised pixel letters) + FRAMED REAL SCREENSHOT
cream = mat_color('cream4', '#ffd8a0', 0.5, emit=E('TXTGLOW', 0.6), emit_color='#ffcc88')
teal = mat_color('teal4', '#7ccac0', 0.6)
block_text(B, cream, '10,000', (-0.9, 5.85, 7.0), cell=0.22, depth=0.5, plane='XZ')
block_text(B, teal, 'BITCOIN', (-0.6, 5.85, 5.4), cell=0.22, depth=0.5, plane='XZ')
gold = mat_color('frame4', '#e8b040', 0.4, emit=0.4, emit_color='#ffc860')
FX, FZ = 4.4, 4.2
B.add(gold, FX - 1.7, 5.75, FZ - 1.3, FX + 1.7, 6.0, FZ + 1.3)
B.build()
bpy.ops.mesh.primitive_plane_add(size=1, location=(FX, 5.72, FZ)); pic = bpy.context.active_object
pic.rotation_euler = (math.radians(90), 0, 0); pic.scale = (3.0, 2.2, 1)
# placeholder for the REAL forum screenshot (swap the image file later)
from PIL import Image as _I, ImageDraw as _D, ImageFont as _F
_p = '/tmp/blok_forum_placeholder.png'; _im = _I.new('RGB', (1024, 768), (233, 237, 242)); _d = _D.Draw(_im)
_d.rectangle((0, 0, 1024, 76), fill=(74, 106, 150)); _d.rectangle((0, 76, 246, 768), fill=(207, 216, 227)); _d.rectangle((40, 120, 200, 280), fill=(154, 169, 187))
for i in range(12): _d.rectangle((290, 140 + i * 46, 290 + 420 + (i * 53) % 240, 156 + i * 46), fill=(182, 192, 204))
_f = _F.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 64); _d.text((300, 330), 'REAL SCREENSHOT', fill=(11, 111, 134), font=_f)
_im.save(_p)
pm = bpy.data.materials.new('pic4'); pm.use_nodes = True; _bs = pm.node_tree.nodes['Principled BSDF']
_tx = pm.node_tree.nodes.new('ShaderNodeTexImage'); _tx.image = bpy.data.images.load(_p)
pm.node_tree.links.new(_tx.outputs['Color'], _bs.inputs['Base Color']); _bs.inputs['Roughness'].default_value = 0.5
pic.data.materials.append(pm)

# ---------------------------------------------------------------- BLOK sitting up on the bed (curious / waking)
add_blok(os.environ.get('POSE', 'curious'), (0.0, 3.6, 1.6), rot_z_deg=E('BROT', -25), height=E('BH', 2.4))

# ---------------------------------------------------------------- LIGHT: soft warm daylight from the window behind the camera
area((0, -8, 6), (75, 0, 0), E('WIN', 900), 18, L('#fff4ec'))
area((0, 2, 9.0), (0, 0, 0), E('CEIL', 120), 10, L('#ffe8d8'))

# ---------------------------------------------------------------- CAMERA: straight on, slightly below the text, 35 mm
camera((E('CX', 0.6), E('CY', -9.5), E('CZ', 4.3)), (E('LX', 0.6), 6, E('LZ', 3.7)), lens=E('LENS', 33))
bloom(E('BLOOM', 0.2), 1.0, 0.6)
render(OUT) if not os.environ.get('NORENDER') else None
