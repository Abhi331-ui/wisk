# vox.py — kit API

Import in a shot script:
```python
import sys, os, math, random; sys.path.insert(0, os.environ.get('KIT', '<workdir>/kit'))
from vox import *
L = lambda h: srgb2lin(hexc(h))          # hex sRGB -> linear tuple (all colour inputs below accept hex strings)
E = lambda k, d: float(os.environ.get(k, d))   # every tunable number goes through E() so you can sweep it from the shell
```
Units: **1 unit = 1 block ≈ 1 m**. Z is up. Most shots look along +Y.

## Scene / render
| call | what it does |
|---|---|
| `reset(res, samples, exposure, look='AgX - Punchy')` | empty scene, Cycles CPU, OIDN denoise, AgX view. Use res 360–480 / 16–24 spp for tests, 720 / 96–128 for finals |
| `camera(loc, look_at, lens, fstop=None, focus=None)` | camera aimed at a point; DOF optional. `clip_end` is 30000 |
| `bloom(strength, threshold, size)` | compositor Bloom glare (Blender 5 node API) |
| `render(path)` | write PNG |

## World / light
| call | notes |
|---|---|
| `sky_gradient(stops, strength)` | stops = `[(pos, rgb)]`, pos 0..1 with **0.5 = horizon** (fac = 0.5+sin(elevation)/2) |
| `world_split(stops, light_rgb, light_strength, bg_strength)` | camera **and glossy rays** see the gradient sky; diffuse light comes from a flat colour. This is the "blue hour" trick: sunset in the sky, soft cool light on buildings, water reflects the real sky |
| `sun(rot_deg, energy, rgb, angle)` / `point(...)` / `area(...)` / `spot_light(...)` | standard lamps |
| `haze(density, rgb, size=1, emit=0, top=None)` | volume box; set `.location`/`.scale` after. `top=h` fades density to 0 at height h (no visible box edge). Positive `emit` = glowing smog; `rgb='#000'` with high density = black mist that swallows distance |

## Geometry
| call | notes |
|---|---|
| `B = Boxes(); B.add(mat, x0,y0,z0, x1,y1,z1); B.build()` | batches thousands of boxes into one mesh per material — use for everything voxel |
| `block_text(B, mat, 'TEXT\nLINE2', origin, cell, depth, plane='XZ'/'XY', gap)` | 5x7 pixel font made of blocks. XZ = standing, readable from −Y. XY = lying on the ground, readable from above. Supports A–Z (no J/Q/V/X), 0–5, $ ? , . = ! and space — check `GL` before using a new character |
| `glyph_cells(text)` | the cells, if you need to place text on another plane |

## Materials
| call | notes |
|---|---|
| `mat_color(name, hex, rough, metal, emit=0, emit_color=None)` | plain PBR; emit>0 for lamps, neon, lit windows |
| `mat_pixel(name, img, rough, scale)` | box-projected, nearest-filter pixel texture (1 tile per `scale` units). Returns `(mat, node_tree, tex, bsdf, mapping)` |
| `pixel_image(name, arr)` | HxWx4 float **linear** array → float image, Linear colourspace (already handled — don't change) |
| `noise_tile(base, cols, amt, n, seed)` | speckled 16x16 tile (pass linear colours: `L('#...')`) |
| `mat_facade(name, kind, wall, frame, glass, lit_colors, lit_p, emit, cell, seed, glass_rough)` | building facade: one window bay per `cell` units, kinds `square/strip/office/brick`, random lit windows with per-window colour and brightness. lit_p=0, emit=0 for daytime |
| `mat_water(name, hex, rough, ripple, scale)` | glossy water with noise-bump ripples |

## Character
`add_blok(pose, loc, rot_z_deg, height)` — poses: neutral, shocked, laughing, serious, curious, facepalm.
Faces −Y at rot 0 (toward a camera placed at −Y). Needs `BLOK_ASSETS` set (setup.sh prints it).
Loads prepared `.blend` files in ~1 s; never load the raw 108 MB GLBs in a shot.
