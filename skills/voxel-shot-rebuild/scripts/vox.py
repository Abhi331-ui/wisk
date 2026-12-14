"""Voxel-world toolkit for Blender (Cycles) – matches the reference edit's look.
1 Blender unit = 1 block. Z is up, -Y is 'into the screen' for most shots."""
import bpy, bmesh, math, random
import numpy as np

R = random.Random(7)

# ---------------------------------------------------------------- scene / render
def reset(res=720, samples=64, exposure=0.0, look='AgX - Punchy'):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc = bpy.context.scene
    sc.render.engine = 'CYCLES'
    sc.cycles.device = 'CPU'
    sc.cycles.samples = samples
    sc.cycles.use_denoising = True
    sc.cycles.denoiser = 'OPENIMAGEDENOISE'
    sc.cycles.max_bounces = 6
    sc.cycles.caustics_reflective = False; sc.cycles.caustics_refractive = False
    sc.render.resolution_x = res; sc.render.resolution_y = res
    sc.render.film_transparent = False
    sc.view_settings.view_transform = 'AgX'
    try: sc.view_settings.look = look
    except Exception: pass
    sc.view_settings.exposure = exposure
    sc.render.image_settings.file_format = 'PNG'
    return sc

def bloom(strength=0.35, threshold=1.0, size=0.7):
    """Compositor glare (Bloom). Blender 5 uses scene.compositing_node_group."""
    sc = bpy.context.scene
    try:
        ng = bpy.data.node_groups.new('Comp', 'CompositorNodeTree')
        sc.compositing_node_group = ng
        rl = ng.nodes.new('CompositorNodeRLayers')
        gl = ng.nodes.new('CompositorNodeGlare')
        ng.interface.new_socket('Image', in_out='OUTPUT', socket_type='NodeSocketColor')
        go = ng.nodes.new('NodeGroupOutput')
        gl.inputs['Type'].default_value = 'Bloom'; gl.inputs['Quality'].default_value = 'High'
        gl.inputs['Threshold'].default_value = threshold; gl.inputs['Strength'].default_value = strength
        gl.inputs['Size'].default_value = size
        ng.links.new(rl.outputs['Image'], gl.inputs['Image'])
        ng.links.new(gl.outputs['Image'], go.inputs[0])
        return True
    except Exception as e:
        print('bloom skipped:', e); return False

def camera(loc, look, lens=35, fstop=None, focus=None):
    cam = bpy.data.cameras.new('Cam'); cam.lens = lens; cam.clip_end = 30000
    ob = bpy.data.objects.new('Cam', cam); bpy.context.scene.collection.objects.link(ob)
    ob.location = loc
    d = np.array(look) - np.array(loc)
    ob.rotation_euler = (math.atan2(math.hypot(d[0], d[1]), -d[2]), 0, math.atan2(d[1], d[0]) - math.pi/2)
    if fstop:
        cam.dof.use_dof = True; cam.dof.aperture_fstop = fstop
        cam.dof.focus_distance = focus or float(np.linalg.norm(d))
    bpy.context.scene.camera = ob
    return ob

def sky_gradient(stops, strength=1.0):
    """stops: [(pos 0..1 where 0.5 = horizon, (r,g,b)), ...]"""
    w = bpy.data.worlds.new('W'); bpy.context.scene.world = w; w.use_nodes = True
    nt = w.node_tree; nt.nodes.clear()
    tc = nt.nodes.new('ShaderNodeTexCoord'); sep = nt.nodes.new('ShaderNodeSeparateXYZ')
    mr = nt.nodes.new('ShaderNodeMapRange'); mr.inputs['From Min'].default_value = -1; mr.inputs['From Max'].default_value = 1
    cr = nt.nodes.new('ShaderNodeValToRGB'); el = cr.color_ramp.elements
    el[0].position, el[0].color = stops[0][0], (*stops[0][1], 1)
    el[1].position, el[1].color = stops[-1][0], (*stops[-1][1], 1)
    for p, c in stops[1:-1]:
        e = el.new(p); e.color = (*c, 1)
    bg = nt.nodes.new('ShaderNodeBackground'); bg.inputs['Strength'].default_value = strength
    out = nt.nodes.new('ShaderNodeOutputWorld')
    nt.links.new(tc.outputs['Generated'], sep.inputs[0]); nt.links.new(sep.outputs['Z'], mr.inputs['Value'])
    nt.links.new(mr.outputs['Result'], cr.inputs['Fac']); nt.links.new(cr.outputs['Color'], bg.inputs['Color'])
    nt.links.new(bg.outputs[0], out.inputs['Surface'])
    return w

def haze(density=0.002, color=(0.8, 0.7, 0.9), size=3000, z=0, emit=0.0, top=None):
    """Large volume box for atmospheric depth."""
    bpy.ops.mesh.primitive_cube_add(size=1, location=(0, 0, z + size/4))
    ob = bpy.context.active_object; ob.scale = (size, size, size/2); ob.name = 'Haze'
    m = bpy.data.materials.new('Haze'); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear()
    v = nt.nodes.new('ShaderNodeVolumePrincipled'); v.inputs['Density'].default_value = density
    v.inputs['Color'].default_value = (*color, 1)
    if emit:
        v.inputs['Emission Strength'].default_value = emit; v.inputs['Emission Color'].default_value = (*color, 1)
    if top:   # density fades to 0 at height `top` (no visible box edge)
        geo = nt.nodes.new('ShaderNodeNewGeometry'); sp = nt.nodes.new('ShaderNodeSeparateXYZ')
        mr = nt.nodes.new('ShaderNodeMapRange'); mr.inputs['From Min'].default_value = 0; mr.inputs['From Max'].default_value = top
        mr.inputs['To Min'].default_value = 1; mr.inputs['To Max'].default_value = 0
        mu = nt.nodes.new('ShaderNodeMath'); mu.operation = 'MULTIPLY'; mu.inputs[1].default_value = density
        mu2 = nt.nodes.new('ShaderNodeMath'); mu2.operation = 'MULTIPLY'; mu2.inputs[1].default_value = emit
        nt.links.new(geo.outputs['Position'], sp.inputs[0]); nt.links.new(sp.outputs['Z'], mr.inputs['Value'])
        nt.links.new(mr.outputs['Result'], mu.inputs[0]); nt.links.new(mu.outputs[0], v.inputs['Density'])
        nt.links.new(mr.outputs['Result'], mu2.inputs[0]); nt.links.new(mu2.outputs[0], v.inputs['Emission Strength'])
    o = nt.nodes.new('ShaderNodeOutputMaterial'); nt.links.new(v.outputs[0], o.inputs['Volume'])
    ob.data.materials.append(m); ob.visible_shadow = False
    return ob

def sun(direction_deg=(50, 0, 30), energy=3.0, color=(1, 0.95, 0.85), angle=2.0):
    l = bpy.data.lights.new('Sun', 'SUN'); l.energy = energy; l.color = color; l.angle = math.radians(angle)
    ob = bpy.data.objects.new('Sun', l); bpy.context.scene.collection.objects.link(ob)
    ob.rotation_euler = tuple(math.radians(a) for a in direction_deg); return ob

def point(loc, energy, color=(1, .8, .6), radius=0.5):
    l = bpy.data.lights.new('P', 'POINT'); l.energy = energy; l.color = color; l.shadow_soft_size = radius
    ob = bpy.data.objects.new('P', l); ob.location = loc; bpy.context.scene.collection.objects.link(ob); return ob

def area(loc, rot_deg, energy, size=10, color=(1, 1, 1)):
    l = bpy.data.lights.new('A', 'AREA'); l.energy = energy; l.size = size; l.color = color
    ob = bpy.data.objects.new('A', l); ob.location = loc; ob.rotation_euler = tuple(math.radians(a) for a in rot_deg)
    bpy.context.scene.collection.objects.link(ob); return ob

def spot_light(loc, look, energy, angle_deg=30, blend=0.4, color=(1, .9, .8), radius=0.3):
    l = bpy.data.lights.new('S', 'SPOT'); l.energy = energy; l.spot_size = math.radians(angle_deg); l.spot_blend = blend
    l.color = color; l.shadow_soft_size = radius
    ob = bpy.data.objects.new('S', l); ob.location = loc; bpy.context.scene.collection.objects.link(ob)
    d = np.array(look) - np.array(loc)
    ob.rotation_euler = (math.atan2(math.hypot(d[0], d[1]), -d[2]), 0, math.atan2(d[1], d[0]) - math.pi/2)
    return ob

# ---------------------------------------------------------------- pixel textures
def pixel_image(name, arr):
    """arr: HxWx4 float 0..1 linear (row 0 = top). Float buffer, linear colourspace, not packed."""
    h, w = arr.shape[:2]
    img = bpy.data.images.new(name, w, h, alpha=True, float_buffer=True)
    try: img.colorspace_settings.name = 'Linear Rec.709'
    except Exception: pass
    img.alpha_mode = 'CHANNEL_PACKED'
    img.pixels.foreach_set(np.flipud(arr).astype(np.float32).ravel())
    img.update()
    return img

def noise_tile(base, cols, amt=0.5, n=16, seed=1):
    rr = np.random.default_rng(seed)
    a = np.ones((n, n, 4)); a[..., :3] = base
    m = rr.random((n, n)) < amt
    idx = rr.integers(0, len(cols), (n, n))
    for k, c in enumerate(cols):
        a[m & (idx == k), :3] = c
    return a

def hexc(h):
    h = h.lstrip('#'); return tuple(int(h[i:i+2], 16) / 255 for i in (0, 2, 4))

def srgb2lin(c):
    return tuple(((x + 0.055) / 1.055) ** 2.4 if x > 0.04045 else x / 12.92 for x in c)

def window_tile(wall, frame, glass, n=16, seed=3):
    """one tile = one window cell: mostly wall, a smaller window (glass) with a thin frame; alpha = glass mask."""
    rr = np.random.default_rng(seed)
    a = np.ones((n, n, 4)); a[..., :3] = wall; a[..., 3] = 0
    a[3:13, 3:13, :3] = frame
    a[4:12, 4:12, :3] = glass; a[4:12, 4:12, 3] = 1
    g = rr.random((n, n)) < 0.3; a[g & (a[..., 3] == 0), :3] *= 0.9          # wall grain
    a[14:16, :, :3] *= 0.8                                                     # floor line
    return a

# ---------------------------------------------------------------- materials
def mat_pixel(name, img, rough=0.8, scale=1.0, emission_img=None, emit=0.0, emit_color=(1, .8, .5)):
    """Box-projected nearest-filtered pixel texture in world/object space (1 tile per block)."""
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear()
    tc = nt.nodes.new('ShaderNodeTexCoord'); mp = nt.nodes.new('ShaderNodeMapping')
    mp.inputs['Scale'].default_value = (1/scale, 1/scale, 1/scale)
    tx = nt.nodes.new('ShaderNodeTexImage'); tx.image = img; tx.interpolation = 'Closest'; tx.projection = 'BOX'; tx.projection_blend = 0
    bs = nt.nodes.new('ShaderNodeBsdfPrincipled'); bs.inputs['Roughness'].default_value = rough
    out = nt.nodes.new('ShaderNodeOutputMaterial')
    nt.links.new(tc.outputs['Object'], mp.inputs['Vector']); nt.links.new(mp.outputs['Vector'], tx.inputs['Vector'])
    nt.links.new(tx.outputs['Color'], bs.inputs['Base Color'])
    nt.links.new(bs.outputs[0], out.inputs['Surface'])
    return m, nt, tx, bs, mp

def mat_windows(name, wall, frame, glass, lit_colors, lit_p=0.35, emit=6.0, seed=3, day=False, cell=1.0):
    """Facade: pixel window per block; random windows lit (snapped world position -> white noise)."""
    tile = window_tile(srgb2lin(hexc(wall)), srgb2lin(hexc(frame)), srgb2lin(hexc(glass)), seed=seed)
    col = tile.copy(); col[..., 3] = 1.0
    msk = np.ones_like(tile); msk[..., 0] = msk[..., 1] = msk[..., 2] = tile[..., 3]
    img = pixel_image(name + '_t', col); mimg = pixel_image(name + '_m', msk)
    m, nt, tx, bs, mp = mat_pixel(name, img, rough=0.75, scale=cell)
    mx = nt.nodes.new('ShaderNodeTexImage'); mx.image = mimg; mx.interpolation = 'Closest'; mx.projection = 'BOX'; mx.projection_blend = 0
    nt.links.new(mp.outputs['Vector'], mx.inputs['Vector'])
    # glass is glossy
    tc = nt.nodes['Texture Coordinate']
    snap = nt.nodes.new('ShaderNodeVectorMath'); snap.operation = 'SNAP'; snap.inputs[1].default_value = (cell, cell, cell)
    nt.links.new(tc.outputs['Object'], snap.inputs[0])
    wn = nt.nodes.new('ShaderNodeTexWhiteNoise'); wn.noise_dimensions = '3D'
    nt.links.new(snap.outputs['Vector'], wn.inputs['Vector'])
    gt = nt.nodes.new('ShaderNodeMath'); gt.operation = 'LESS_THAN'; gt.inputs[1].default_value = lit_p
    nt.links.new(wn.outputs['Value'], gt.inputs[0])
    lit = nt.nodes.new('ShaderNodeMath'); lit.operation = 'MULTIPLY'
    nt.links.new(gt.outputs[0], lit.inputs[0]); nt.links.new(mx.outputs['Color'], lit.inputs[1])
    # lit colour varies per window
    cr = nt.nodes.new('ShaderNodeValToRGB'); el = cr.color_ramp.elements; cr.color_ramp.interpolation = 'CONSTANT'
    cols = [srgb2lin(hexc(c)) for c in lit_colors]
    el[0].color = (*cols[0], 1)
    for i, c in enumerate(cols[1:], 1):
        e = el.new(i / len(cols)); e.color = (*c, 1)
    wn2 = nt.nodes.new('ShaderNodeTexWhiteNoise'); wn2.noise_dimensions = '3D'
    off = nt.nodes.new('ShaderNodeVectorMath'); off.operation = 'ADD'; off.inputs[1].default_value = (17.3, 5.1, 9.7)
    nt.links.new(snap.outputs['Vector'], off.inputs[0]); nt.links.new(off.outputs['Vector'], wn2.inputs['Vector'])
    nt.links.new(wn2.outputs['Value'], cr.inputs['Fac'])
    nt.links.new(cr.outputs['Color'], bs.inputs['Emission Color'])
    st = nt.nodes.new('ShaderNodeMath'); st.operation = 'MULTIPLY'; st.inputs[1].default_value = 0 if day else emit
    nt.links.new(lit.outputs[0], st.inputs[0]); nt.links.new(st.outputs[0], bs.inputs['Emission Strength'])
    # glass glossier
    rg = nt.nodes.new('ShaderNodeMapRange'); rg.inputs['To Min'].default_value = 0.8; rg.inputs['To Max'].default_value = 0.08
    nt.links.new(mx.outputs['Color'], rg.inputs['Value']); nt.links.new(rg.outputs['Result'], bs.inputs['Roughness'])
    return m

def mat_color(name, color, rough=0.6, metal=0.0, emit=0.0, emit_color=None):
    m = bpy.data.materials.new(name); m.use_nodes = True
    bs = m.node_tree.nodes['Principled BSDF']
    c = srgb2lin(hexc(color)) if isinstance(color, str) else color
    bs.inputs['Base Color'].default_value = (*c, 1); bs.inputs['Roughness'].default_value = rough; bs.inputs['Metallic'].default_value = metal
    if emit:
        ec = srgb2lin(hexc(emit_color)) if isinstance(emit_color, str) else (emit_color or c)
        bs.inputs['Emission Color'].default_value = (*ec, 1); bs.inputs['Emission Strength'].default_value = emit
    return m

def mat_tile(name, base, cols, amt=0.5, rough=0.8, seed=1, scale=1.0):
    img = pixel_image(name + '_t', noise_tile(srgb2lin(hexc(base)), [srgb2lin(hexc(c)) for c in cols], amt, seed=seed))
    return mat_pixel(name, img, rough=rough, scale=scale)[0]

# ---------------------------------------------------------------- geometry (batched boxes)
class Boxes:
    """Collect many axis-aligned boxes into one mesh per material (fast)."""
    def __init__(self): self.groups = {}
    def add(self, mat, x0, y0, z0, x1, y1, z1):
        self.groups.setdefault(mat.name, (mat, []))[1].append((x0, y0, z0, x1, y1, z1))
    def build(self, name='Boxes'):
        obs = []
        for key, (mat, boxes) in self.groups.items():
            bm = bmesh.new()
            for (x0, y0, z0, x1, y1, z1) in boxes:
                vs = [bm.verts.new(v) for v in ((x0,y0,z0),(x1,y0,z0),(x1,y1,z0),(x0,y1,z0),(x0,y0,z1),(x1,y0,z1),(x1,y1,z1),(x0,y1,z1))]
                for f in ((0,3,2,1),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)):
                    bm.faces.new([vs[i] for i in f])
            me = bpy.data.meshes.new(name + key); bm.to_mesh(me); bm.free()
            ob = bpy.data.objects.new(name + key, me); ob.data.materials.append(mat)
            bpy.context.scene.collection.objects.link(ob); obs.append(ob)
        self.groups = {}
        return obs

# ---------------------------------------------------------------- 5x7 block font
GL = {
 'A':['.###.','#...#','#...#','#####','#...#','#...#','#...#'], 'B':['####.','#...#','#...#','####.','#...#','#...#','####.'],
 'C':['.####','#....','#....','#....','#....','#....','.####'], 'D':['####.','#...#','#...#','#...#','#...#','#...#','####.'],
 'E':['#####','#....','#....','####.','#....','#....','#####'], 'G':['.####','#....','#....','#..##','#...#','#...#','.###.'],
 'H':['#...#','#...#','#...#','#####','#...#','#...#','#...#'], 'I':['#####','..#..','..#..','..#..','..#..','..#..','#####'],
 'K':['#...#','#..#.','#.#..','##...','#.#..','#..#.','#...#'], 'L':['#....','#....','#....','#....','#....','#....','#####'],
 'M':['#...#','##.##','#.#.#','#.#.#','#...#','#...#','#...#'], 'N':['#...#','##..#','#.#.#','#..##','#...#','#...#','#...#'],
 'O':['.###.','#...#','#...#','#...#','#...#','#...#','.###.'], 'P':['####.','#...#','#...#','####.','#....','#....','#....'],
 'R':['####.','#...#','#...#','####.','#.#..','#..#.','#...#'], 'S':['.####','#....','#....','.###.','....#','....#','####.'],
 'T':['#####','..#..','..#..','..#..','..#..','..#..','..#..'], 'U':['#...#','#...#','#...#','#...#','#...#','#...#','.###.'],
 'W':['#...#','#...#','#...#','#.#.#','#.#.#','##.##','#...#'], 'Y':['#...#','#...#','.#.#.','..#..','..#..','..#..','..#..'],
 'Z':['#####','....#','...#.','..#..','.#...','#....','#####'], '0':['.###.','#...#','#..##','#.#.#','##..#','#...#','.###.'],
 '1':['..#..','.##..','..#..','..#..','..#..','..#..','.###.'], '2':['.###.','#...#','....#','...#.','..#..','.#...','#####'],
 '4':['...#.','..##.','.#.#.','#..#.','#####','...#.','...#.'], '5':['#####','#....','####.','....#','....#','#...#','.###.'],
 '$':['..#..','.####','#.#..','.###.','..#.#','####.','..#..'], '?':['.###.','#...#','....#','...#.','..#..','.....','..#..'],
 ',':['...','...','...','...','...','.#.','#..'], '.':['.','.','.','.','.','.','#'],
 '=':['.....','.....','#####','.....','#####','.....','.....'], '!':['#','#','#','#','#','.','#'], ' ':['...','...','...','...','...','...','...'],
}

def glyph_cells(text):
    lines = text.split('\n'); widths = []
    for ln in lines: widths.append(sum(len((GL.get(c) or GL[' '])[0]) + 1 for c in ln) - 1)
    W = max(widths); out = []
    for li, ln in enumerate(lines):
        x = (W - widths[li]) // 2
        for c in ln:
            g = GL.get(c) or GL[' ']
            for ry, row in enumerate(g):
                for rx, ch in enumerate(row):
                    if ch == '#': out.append((x + rx, li * 9 + ry))
            x += len(g[0]) + 1
    return out, W, len(lines) * 9 - 2

def block_text(boxes, mat, text, origin, cell=1.0, depth=1.0, plane='XZ', gap=0.06):
    """plane 'XZ' = standing letters facing -Y; 'XY' = lying flat on the ground (read from above, top = +Y)."""
    cells, W, H = glyph_cells(text); ox, oy, oz = origin; g = gap * cell
    for (x, y) in cells:
        cx = (x - W / 2) * cell
        if plane == 'XZ':
            cz = (H - y - 1) * cell
            boxes.add(mat, ox + cx + g, oy, oz + cz + g, ox + cx + cell - g, oy + depth * cell, oz + cz + cell - g)
        else:
            cy = (H / 2 - y - 1) * cell
            boxes.add(mat, ox + cx + g, oy + cy + g, oz, ox + cx + cell - g, oy + cy + cell - g, oz + depth * cell)
    return W * cell, H * cell

def render(path):
    sc = bpy.context.scene; sc.render.filepath = path
    bpy.ops.render.render(write_still=True)

# ======================================================================= v2: detailed facades
def _tile(wall, n=16):
    a = np.ones((n, n, 4)); a[..., :3] = wall; a[..., 3] = 0; return a

def tile_square(wall, frame, glass, seed=1):
    a = _tile(wall); a[3:13, 3:13, :3] = frame; a[4:12, 4:12, :3] = glass; a[4:12, 4:12, 3] = 1
    a[12, 2:14, :3] = np.minimum(1, np.array(wall) * 1.5)          # sill
    return a

def tile_strip(wall, frame, glass, seed=1):
    a = _tile(wall); a[5:12, :, :3] = glass; a[5:12, :, 3] = 1
    a[5:12, 0, :3] = frame; a[5:12, 0, 3] = 0                        # thin mullion
    a[4, :, :3] = frame; a[12, :, :3] = frame
    return a

def tile_office(wall, frame, glass, seed=1):
    a = _tile(wall); a[4:12, 1:15, :3] = glass; a[4:12, 1:15, 3] = 1
    return a

def tile_brick(wall, frame, glass, seed=1):
    rr = np.random.default_rng(seed); a = _tile(wall)
    for y in range(16):                                              # brick courses
        a[y, :, :3] *= 0.92 if y % 4 == 3 else 1.0
        off = 0 if (y // 4) % 2 else 4
        a[y, off::8, :3] *= 0.9
    a[4:11, 4:12, :3] = glass; a[4:11, 4:12, 3] = 1
    a[11, 3:13, :3] = (0.55, 0.55, 0.58)                             # stone sill
    a[3, 4:12, :3] = np.array(wall) * 0.7                            # lintel
    return a

TILES = {'square': tile_square, 'strip': tile_strip, 'office': tile_office, 'brick': tile_brick}

def mat_facade(name, kind, wall, frame, glass, lit_colors, lit_p=0.35, emit=6.0, cell=3.0, seed=3, glass_rough=0.12):
    """Facade material: pixel tile per window bay (cell units), random lit windows, glossy glass."""
    L = lambda h: srgb2lin(hexc(h))
    tile = TILES[kind](L(wall), L(frame), L(glass), seed)
    col = tile.copy(); col[..., 3] = 1.0
    msk = np.ones_like(tile); msk[..., :3] = tile[..., 3:4]
    img = pixel_image(name + '_t', col); mimg = pixel_image(name + '_m', msk)
    m, nt, tx, bs, mp = mat_pixel(name, img, rough=0.85, scale=cell)
    mx = nt.nodes.new('ShaderNodeTexImage'); mx.image = mimg; mx.interpolation = 'Closest'; mx.projection = 'BOX'; mx.projection_blend = 0
    nt.links.new(mp.outputs['Vector'], mx.inputs['Vector'])
    tc = nt.nodes['Texture Coordinate']
    snap = nt.nodes.new('ShaderNodeVectorMath'); snap.operation = 'SNAP'; snap.inputs[1].default_value = (cell, cell, cell)
    nt.links.new(tc.outputs['Object'], snap.inputs[0])
    wn = nt.nodes.new('ShaderNodeTexWhiteNoise'); wn.noise_dimensions = '3D'; nt.links.new(snap.outputs['Vector'], wn.inputs['Vector'])
    gt = nt.nodes.new('ShaderNodeMath'); gt.operation = 'LESS_THAN'; gt.inputs[1].default_value = lit_p
    nt.links.new(wn.outputs['Value'], gt.inputs[0])
    lit = nt.nodes.new('ShaderNodeMath'); lit.operation = 'MULTIPLY'
    nt.links.new(gt.outputs[0], lit.inputs[0]); nt.links.new(mx.outputs['Color'], lit.inputs[1])
    cr = nt.nodes.new('ShaderNodeValToRGB'); cr.color_ramp.interpolation = 'CONSTANT'; el = cr.color_ramp.elements
    cols = [L(c) for c in lit_colors]; el[0].color = (*cols[0], 1)
    for i, c in enumerate(cols[1:], 1): e = el.new(i / len(cols)); e.color = (*c, 1)
    wn2 = nt.nodes.new('ShaderNodeTexWhiteNoise'); wn2.noise_dimensions = '3D'
    off = nt.nodes.new('ShaderNodeVectorMath'); off.operation = 'ADD'; off.inputs[1].default_value = (17.3, 5.1, 9.7)
    nt.links.new(snap.outputs['Vector'], off.inputs[0]); nt.links.new(off.outputs['Vector'], wn2.inputs['Vector'])
    nt.links.new(wn2.outputs['Value'], cr.inputs['Fac']); nt.links.new(cr.outputs['Color'], bs.inputs['Emission Color'])
    # per-window brightness variation (0.55..1.0) so it is not flat
    wn3 = nt.nodes.new('ShaderNodeTexWhiteNoise'); wn3.noise_dimensions = '3D'
    off2 = nt.nodes.new('ShaderNodeVectorMath'); off2.operation = 'ADD'; off2.inputs[1].default_value = (3.7, 11.9, 2.3)
    nt.links.new(snap.outputs['Vector'], off2.inputs[0]); nt.links.new(off2.outputs['Vector'], wn3.inputs['Vector'])
    vr = nt.nodes.new('ShaderNodeMapRange'); vr.inputs['To Min'].default_value = 0.55 * emit; vr.inputs['To Max'].default_value = emit
    nt.links.new(wn3.outputs['Value'], vr.inputs['Value'])
    st = nt.nodes.new('ShaderNodeMath'); st.operation = 'MULTIPLY'
    nt.links.new(lit.outputs[0], st.inputs[0]); nt.links.new(vr.outputs['Result'], st.inputs[1])
    nt.links.new(st.outputs[0], bs.inputs['Emission Strength'])
    rg = nt.nodes.new('ShaderNodeMapRange'); rg.inputs['To Min'].default_value = 0.85; rg.inputs['To Max'].default_value = glass_rough
    nt.links.new(mx.outputs['Color'], rg.inputs['Value']); nt.links.new(rg.outputs['Result'], bs.inputs['Roughness'])
    return m

def world_split(bg_stops, light_color, light_strength, bg_strength=1.0):
    """Camera sees the sunset gradient; everything else is lit by a soft uniform sky colour (blue-hour look)."""
    w = sky_gradient(bg_stops, bg_strength); nt = w.node_tree
    bg = nt.nodes['Background']; out = nt.nodes['World Output']
    amb = nt.nodes.new('ShaderNodeBackground'); amb.inputs['Color'].default_value = (*light_color, 1); amb.inputs['Strength'].default_value = light_strength
    lp = nt.nodes.new('ShaderNodeLightPath'); mix = nt.nodes.new('ShaderNodeMixShader')
    mx = nt.nodes.new('ShaderNodeMath'); mx.operation = 'MAXIMUM'           # camera AND glossy rays see the real sky
    nt.links.new(lp.outputs['Is Camera Ray'], mx.inputs[0]); nt.links.new(lp.outputs['Is Glossy Ray'], mx.inputs[1])
    nt.links.new(mx.outputs[0], mix.inputs['Fac'])
    nt.links.new(amb.outputs[0], mix.inputs[1]); nt.links.new(bg.outputs[0], mix.inputs[2])
    nt.links.new(mix.outputs[0], out.inputs['Surface'])
    return w

def mat_water(name, color, rough=0.18, ripple=0.25, scale=0.08):
    m = mat_color(name, color, rough); nt = m.node_tree; bs = nt.nodes['Principled BSDF']
    nz = nt.nodes.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = scale; nz.inputs['Detail'].default_value = 6
    tc = nt.nodes.new('ShaderNodeTexCoord'); mp = nt.nodes.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (1, 4, 1)
    nt.links.new(tc.outputs['Object'], mp.inputs['Vector']); nt.links.new(mp.outputs['Vector'], nz.inputs['Vector'])
    bp = nt.nodes.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = ripple
    nt.links.new(nz.outputs['Fac'], bp.inputs['Height']); nt.links.new(bp.outputs['Normal'], bs.inputs['Normal'])
    return m

# ======================================================================= Blok character (imported from the three.js model)
_BLOK_CACHE = {}
def add_blok(pose, loc, rot_z_deg=0.0, height=2.0, hair_radius=None):
    """Import Blok (GLB exported from blok_model.js) and place him. height = total height in scene units.
    Hair line-strands are converted to thin curves so Cycles renders them."""
    import os as _os
    adir = _os.environ.get('BLOK_ASSETS') or _os.path.join(_os.path.dirname(__file__), 'assets')
    blend = _os.path.join(adir, 'blok_%s.blend' % pose)
    if _os.path.exists(blend) and not _os.environ.get('NOCACHE'):           # fast path: append the prepared pose
        with bpy.data.libraries.load(blend, link=False) as (src, dst):
            dst.objects = list(src.objects)
        root = None
        for o in dst.objects:
            if o is None or o.type == 'CAMERA' or o.type == 'LIGHT': continue
            bpy.context.scene.collection.objects.link(o)
            if o.name.startswith('BLOK_ROOT'): root = o
        s0 = root.scale[0]                                                # prepared at height 1.0
        root.location = loc; root.rotation_euler = (0, 0, math.radians(rot_z_deg)); root.scale = (s0 * height,) * 3
        return root
    path = _os.path.join(adir, 'blok_%s.glb' % pose)
    before = set(bpy.data.objects)
    bpy.ops.import_scene.gltf(filepath=path)
    new = [o for o in bpy.data.objects if o not in before]
    root = bpy.data.objects.new('Blok_' + pose, None); bpy.context.scene.collection.objects.link(root)
    for o in new:
        if o.parent is None: o.parent = root
    # measure native height
    import mathutils
    zs = []
    for o in new:
        if o.type == 'MESH' and o.data.vertices:
            mw = o.matrix_world
            vv = o.data.vertices; st = max(1, len(vv) // 200); zs += [(mw @ vv[i].co).z for i in range(0, len(vv), st)]
    native_h = (max(zs) - min(zs)) if zs else 28.0
    s = height / native_h
    root.scale = (s, s, s); root.location = loc; root.rotation_euler = (0, 0, math.radians(rot_z_deg))
    # hair: mesh with only edges -> curve with small bevel
    hm = bpy.data.materials.new('BlokHair'); hm.use_nodes = True; nt = hm.node_tree; nt.nodes.clear()
    hb = nt.nodes.new('ShaderNodeBsdfHairPrincipled'); hb.parametrization = 'MELANIN'
    hb.inputs['Melanin'].default_value = 0.82; hb.inputs['Melanin Redness'].default_value = 0.45; hb.inputs['Roughness'].default_value = 0.35
    ho = nt.nodes.new('ShaderNodeOutputMaterial'); nt.links.new(hb.outputs[0], ho.inputs['Surface'])
    for o in new:
        if o.type == 'MESH' and len(o.data.polygons) == 0 and len(o.data.edges) > 0:
            keep = int(_os.environ.get('HAIRKEEP', 5))          # keep 1 strand in N (18 segments per strand)
            if keep > 1:
                bm = bmesh.new(); bm.from_mesh(o.data); bm.edges.ensure_lookup_table()
                kill = [e for i, e in enumerate(bm.edges) if (i // 18) % keep != 0]
                bmesh.ops.delete(bm, geom=kill, context='EDGES')
                bmesh.ops.delete(bm, geom=[v for v in bm.verts if not v.link_edges], context='VERTS')
                bm.to_mesh(o.data); bm.free()
            bpy.context.view_layer.objects.active = o
            for ob in bpy.context.selected_objects: ob.select_set(False)
            o.select_set(True)
            bpy.ops.object.convert(target='CURVE')
            o.data.bevel_depth = hair_radius if hair_radius else 0.06
            o.data.bevel_resolution = 0
            o.data.materials.clear(); o.data.materials.append(hm)
    return root
