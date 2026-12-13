"""One-time prep: import each Blok pose GLB, thin + convert hair to curves, save as assets/blok_<pose>.blend (fast to append)."""
import sys, os; sys.path.insert(0, os.path.dirname(__file__))
import bpy
from vox import reset, add_blok
for pose in ['neutral', 'shocked', 'laughing', 'serious', 'curious', 'facepalm']:
    reset(res=64, samples=1)
    os.environ['NOCACHE'] = '1'
    root = add_blok(pose, (0, 0, 0), 0, height=1.0, hair_radius=0.004)
    root.name = 'BLOK_ROOT'
    bpy.ops.wm.save_as_mainfile(filepath=os.path.join(os.path.dirname(__file__), 'assets', 'blok_%s.blend' % pose))
    print('saved', pose)
