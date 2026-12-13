"""Shot 02 — exact rebuild of ref 0:02.5: burning street, LED wall at the end, hero walking at camera.
Ours: LED wall reads '$500 / MILLION', Blok walks toward camera."""
import sys, os, math, random; sys.path.insert(0, os.path.dirname(__file__))
from vox import *

OUT = sys.argv[sys.argv.index('--') + 1] if '--' in sys.argv else '/tmp/s02.png'
TEXT = os.environ.get('TXT', '$500\nMILLION')
reset(res=int(os.environ.get('RES', 720)), samples=int(os.environ.get('SPP', 64)), exposure=float(os.environ.get('EXP', 0.0)), look='AgX - Punchy')
R = random.Random(5)
L = lambda h: srgb2lin(hexc(h))
E = lambda k, d: float(os.environ.get(k, d))

# ---------------------------------------------------------------- LIGHT: night sky, everything lit by fire (warm)
world_split([(0.0, L('#050302')), (0.5, L('#120a06')), (1.0, L('#050304'))], L(os.environ.get('AMBC', '#5a3a24')), E('AMB', 0.35), bg_strength=1.0)

B = Boxes()
WARMWIN = ['#ffe8d0', '#ffd0b0', '#ffffff', '#ffb89a', '#ffe0c0']
brickL = mat_facade('brickL', 'brick', '#5a3e2c', '#36241a', '#1a120e', WARMWIN, lit_p=0.35, emit=E('WE', 5), cell=4.0, seed=2)
brickR = mat_facade('brickR', 'brick', '#6a4a36', '#3e2a1e', '#1a120e', WARMWIN, lit_p=0.35, emit=E('WE', 5), cell=4.0, seed=4)
endb = mat_facade('endb', 'square', '#3a2a22', '#24180f', '#1a1210', ['#ffffff', '#ffb8a0', '#ffe8d8', '#ff9f8a'], lit_p=0.8, emit=E('WE2', 5), cell=3.0, seed=6)
asphalt = mat_color('asph', '#2a1e16', 0.55)
lineO = mat_color('lineO', '#ff7a2a', 0.4, emit=E('LINE', 1.1), emit_color='#ff6a1a')
walk = mat_color('walk', '#4a3a30', 0.8); curb = mat_color('curb', '#6a5848', 0.8)
dark = mat_color('dark', '#140c08', 0.8)

# ---------------------------------------------------------------- STREET (1 unit = 1 block; camera in the centre lane)
B.add(asphalt, -11, -20, -0.2, 11, 140, 0)
for sx in (-1.75, 1.6): B.add(lineO, sx, -20, 0, sx + 0.15, 75, 0.02)                     # glowing lane lines
for sx in (-6.0, 5.85): B.add(mat_color('lineW%d' % (sx > 0), '#8a7a6a', 0.6), sx, -20, 0, sx + 0.12, 75, 0.02)
for sx, x0 in ((-1, -15), (1, 11)):                                                         # sidewalks + curbs
    B.add(walk, x0, -20, 0, x0 + 4, 140, 0.25); B.add(curb, x0 + (4 if sx < 0 else 0) - 0.3, -20, 0, x0 + (4 if sx < 0 else 0) + 0.3, 140, 0.35)

# side buildings: brick, big lit windows, balconies; set back by the sidewalk
def side_building(x0, x1, y0, y1, h, mat):
    B.add(mat, x0, y0, 0, x1, y1, h)
    B.add(mat_color('cornice', '#5a4030', 0.8), x0 - 0.3, y0, h, x1 + 0.3, y1, h + 0.8)
    face = x1 if x0 < 0 else x0
    for z in range(4, int(h), 4):                                                            # balconies / ledges facing the street
        for yy in range(int(y0) + 1, int(y1) - 2, 5):
            d = 1.2 if x0 < 0 else -1.2
            B.add(mat_color('ledge', '#6a5040', 0.8), min(face, face + d), yy, z - 0.3, max(face, face + d), yy + 3, z)
EY = 40
y = -8
while y < EY - 16:
    d = min(R.randint(10, 16), EY - 16 - y); h = 3 * R.randint(7, 12)
    side_building(-27, -15, y, y + d, h, brickL); side_building(15, 27, y, y + d, h, brickR); y += d + 1
# far corner buildings beyond the cross street (frame the LED wall at the edges, like the ref)
side_building(-40, -27, EY - 10, EY, 60, brickL); side_building(27, 40, EY - 10, EY, 60, brickR)
# end building with the LED wall (the street ends here)
B.add(endb, -34, EY, 0, 34, EY + 12, 90)
ledbg = mat_color('ledbg', '#120806', 0.9)
B.add(ledbg, -26, EY - 0.4, 9, 26, EY, 35)                                                   # dark LED panel
lava = mat_pixel('lava', pixel_image('lava_t', noise_tile(L('#e85a08'), [L('#ff9a2a'), L('#c03c04'), L('#ffc050')], 0.5, seed=9)), rough=0.5, scale=1.0)
lv = lava[0]; lbs = lava[3]; lnt = lava[2]
lv.node_tree.links.new(lnt.outputs['Color'], lbs.inputs['Emission Color']); lbs.inputs['Emission Strength'].default_value = E('LAVA', 0.55)
block_text(B, lv, TEXT, (0, EY - 1.4, E('TZ', 14.5)), cell=E('CELL', 1.1), depth=1.0)
# shop level of the end building: lattice grilles + neon
grille = mat_color('grille', '#fff0e0', 0.4, emit=2.0, emit_color='#ffe0c8')
for gx in range(-28, 28, 6):
    for k in range(5):
        B.add(grille, gx + k * 1.1, EY - 0.5, 1 + (k % 2) * 1.2, gx + k * 1.1 + 0.4, EY - 0.3, 4.6 - (k % 2) * 1.2)
for nx, c in ((-18, '#b060ff'), (-6, '#3ff0ff'), (8, '#b060ff'), (20, '#3ff0ff')):
    B.add(mat_color('neon' + c, c, 0.3, emit=12, emit_color=c), nx, EY - 0.6, 5.2, nx + 5, EY - 0.4, 5.8)
# traffic lights across the street near the end
pole = mat_color('pole', '#1a1410', 0.6)
for tx in (-8, 8):
    B.add(pole, tx, 52, 0, tx + 0.3, 52.3, 7); B.add(pole, min(tx, 0), 52, 7, max(tx, 0), 52.3, 7.3)
for tx, c in ((-5, '#ff3020'), (-1, '#3aff6a'), (3, '#ff3020'), (6.5, '#3aff6a')):
    B.add(pole, tx, 51.8, 5.6, tx + 0.7, 52.4, 7); B.add(mat_color('tl' + c, c, 0.3, emit=25, emit_color=c), tx + 0.15, 51.7, 6.0, tx + 0.55, 51.8, 6.4)
# trees on both sidewalks (mid distance)
leaf = mat_color('leaf2', '#2a4a22', 0.9); trunk = mat_color('trunk2', '#3a2618', 0.9)
for tx, ty in ((-12.5, 28), (-12.5, 42), (12.5, 30), (12.5, 44)):
    B.add(trunk, tx - 0.3, ty - 0.3, 0, tx + 0.3, ty + 0.3, 3); B.add(leaf, tx - 1.8, ty - 1.8, 3, tx + 1.8, ty + 1.8, 6.5); B.add(leaf, tx - 1.1, ty - 1.1, 6.5, tx + 1.1, ty + 1.1, 7.6)

# ---------------------------------------------------------------- CARS (right lane: cream car near, taxi, pink; far left van)
headl = mat_color('headl2', '#fff4e0', 0.3, emit=20, emit_color='#fff4e0'); taill = mat_color('taill2', '#ff2a1a', 0.3, emit=18, emit_color='#ff2a1a')
glassc = mat_color('glassc', '#140e0c', 0.15)
def car(x, y, col, taxi=False, facing=1, L_=4.6):
    body = mat_color('car' + col, col, 0.35, 0.2)
    B.add(body, x - 1, y - L_ / 2, 0.35, x + 1, y + L_ / 2, 1.4)
    B.add(body, x - 0.95, y - L_ / 4, 1.4, x + 0.95, y + L_ / 4 + 0.3, 2.2); B.add(glassc, x - 0.97, y - L_ / 4 + 0.2, 1.5, x + 0.97, y + L_ / 4 + 0.1, 2.1)
    for wy in (-L_ / 3, L_ / 3):
        for sx in (-1.02, 0.82): B.add(dark, x + sx, y + wy - 0.4, 0, x + sx + 0.2, y + wy + 0.4, 0.7)
    rear = y - L_ / 2 if facing > 0 else y + L_ / 2
    B.add(taill if facing > 0 else headl, x - 0.85, rear - 0.05, 0.9, x - 0.35, rear + 0.05, 1.2); B.add(taill if facing > 0 else headl, x + 0.35, rear - 0.05, 0.9, x + 0.85, rear + 0.05, 1.2)
    if taxi:
        chk = mat_color('chk', '#1a1a1a', 0.5)
        for k in range(6): B.add(chk if k % 2 else body, x + 1.0, y - 1.5 + k * 0.5, 1.0, x + 1.05, y - 1.0 + k * 0.5, 1.3)
car(4.4, 1.5, '#b8a880', L_=8.0); car(4.2, 10, '#e0b020', taxi=True); car(4.2, 16, '#d06aa0'); car(4.2, 22, '#d8cba8')
car(-4.4, 24, '#e8e4dc', facing=-1, L_=7.0); car(-4.2, 32, '#c8c0b0', facing=-1)

# ---------------------------------------------------------------- FIRE: flame billboards on window sills + embers
def mat_flame(name, strength):
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear()
    tc = nt.nodes.new('ShaderNodeTexCoord'); nz = nt.nodes.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = 3.0; nz.inputs['Detail'].default_value = 4
    sep = nt.nodes.new('ShaderNodeSeparateXYZ'); grad = nt.nodes.new('ShaderNodeMapRange')
    grad.inputs['From Min'].default_value = 0; grad.inputs['From Max'].default_value = 1; grad.inputs['To Min'].default_value = 1.2; grad.inputs['To Max'].default_value = -0.4
    mul = nt.nodes.new('ShaderNodeMath'); mul.operation = 'MULTIPLY'
    cr = nt.nodes.new('ShaderNodeValToRGB'); el = cr.color_ramp.elements
    el[0].position = 0.35; el[0].color = (0, 0, 0, 1); el[1].position = 0.95; el[1].color = (*L('#fff2c0'), 1)
    e = el.new(0.55); e.color = (*L('#ff5a10'), 1); e2 = el.new(0.75); e2.color = (*L('#ffb040'), 1)
    em = nt.nodes.new('ShaderNodeEmission'); em.inputs['Strength'].default_value = strength
    tr = nt.nodes.new('ShaderNodeBsdfTransparent'); mix = nt.nodes.new('ShaderNodeMixShader')
    al = nt.nodes.new('ShaderNodeMath'); al.operation = 'GREATER_THAN'; al.inputs[1].default_value = 0.38
    out = nt.nodes.new('ShaderNodeOutputMaterial')
    nt.links.new(tc.outputs['Generated'], nz.inputs['Vector']); nt.links.new(tc.outputs['Generated'], sep.inputs[0])
    nt.links.new(sep.outputs['Z'], grad.inputs['Value']); nt.links.new(nz.outputs['Fac'], mul.inputs[0]); nt.links.new(grad.outputs['Result'], mul.inputs[1])
    nt.links.new(mul.outputs[0], cr.inputs['Fac']); nt.links.new(cr.outputs['Color'], em.inputs['Color'])
    nt.links.new(mul.outputs[0], al.inputs[0]); nt.links.new(al.outputs[0], mix.inputs['Fac'])
    nt.links.new(tr.outputs[0], mix.inputs[1]); nt.links.new(em.outputs[0], mix.inputs[2]); nt.links.new(mix.outputs[0], out.inputs['Surface'])
    return m
flame = mat_flame('flame', E('FIRE', 16))
CAM = (0.0, -6.0, 1.5)
def flame_at(x, y, z, w, h):
    bpy.ops.mesh.primitive_cube_add(size=1, location=(x, y, z + h / 2)); ob = bpy.context.active_object
    ob.scale = (w, 0.02, h); ob.rotation_euler = (0, 0, math.atan2(CAM[0] - x, -(CAM[1] - y)))
    ob.data.materials.append(flame); ob.visible_shadow = False
for side in (-1, 1):                                                                        # flames along the burning facades
    for i in range(26):
        y = R.uniform(-4, EY - 4); z = 4 * R.randint(1, 8) + 0.2
        flame_at(side * 14.2, y, z, R.uniform(2.2, 4.0), R.uniform(1.8, 3.2))
for i in range(30):                                                                         # small flames on top of the LED letters
    flame_at(R.uniform(-22, 22), EY - 1.8, R.choice((28.6, 45.2)) + R.uniform(-0.2, 0.2), R.uniform(0.7, 1.5), R.uniform(0.6, 1.2))
for (fx, fy) in ((5.0, 3.5), (5.0, 17), (-4.5, 26)):                                        # burning cars
    flame_at(fx, fy, 2.0, 2.4, 2.2)
ember = mat_color('ember', '#ffa050', 0.3, emit=18, emit_color='#ff8a30')
for i in range(140):
    ex, ey, ez = R.uniform(-14, 14), R.uniform(0, EY - 2), R.uniform(2, 45); s = R.uniform(0.05, 0.12)
    B.add(ember, ex - s, ey - s, ez - s, ex + s, ey + s, ez + s)
# fire light (warm point lights along the facades) + glow from the LED wall
for side in (-1, 1):
    for y in range(2, EY - 14, 10): point((side * 13.5, y, 8 + (y % 3) * 6), E('FL', 450), L('#ff7a30'), 2.0)
area((0, EY - 6, 30), (90, 0, 0), E('LEDL', 1200), 40, L('#ff6a20'))
B.build()

# ---------------------------------------------------------------- HERO: Blok walking at the camera (centre lane, ~5 blocks away)
add_blok(os.environ.get('POSE', 'neutral'), (0.0, -0.6, 0.0), rot_z_deg=0, height=1.95, hair_radius=0.004)
spot_light((0, -8, 6), (0, -0.6, 1.0), E('KEY', 300), 40, 0.6, L('#ffb070'), 0.8)

# ---------------------------------------------------------------- ATMOSPHERE: warm smoke haze
hz = None if E('HD', 0.003) == 0 else haze(E('HD', 0.003), L('#ff9050'), size=1, emit=E('HE', 0.0004), top=60)
(hz and setattr(hz, 'location', (0, 25, 30))); (hz and setattr(hz, 'scale', (60, 70, 70)))

# ---------------------------------------------------------------- CAMERA (street level, 24 mm, tilted up ~8°)
pitch = math.radians(E('PITCH', 8.3))
camera(CAM, (0, CAM[1] + 100 * math.cos(pitch), CAM[2] + 100 * math.sin(pitch)), lens=E('LENS', 24), fstop=E('FSTOP', 4.0), focus=E('FOCUS', 5.4))
bloom(E('BLOOM', 0.3), 1.0, 0.6)
render(OUT) if not os.environ.get('NORENDER') else None
