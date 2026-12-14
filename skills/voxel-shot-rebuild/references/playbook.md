# Playbook — how a shot gets to "exact"

These are the lessons from building the first shots of this pipeline, including what the person asking for the work
rejected and why. Read the whole file once before your first shot.

## Contents
1. What "exact" means to the user
2. Study the reference frame (before writing any code)
3. Solve the camera from the frame
4. Build order and scale
5. Lighting recipes that matched
6. The recheck loop
7. Matching colour by numbers
8. Known traps (bugs that cost hours)
9. Performance budget

---

## 1. What "exact" means to the user

The user judges side by side against the reference frame. What they reject immediately:
- **Wrong lighting mood** (e.g. a blue-tinted city when the reference is neutral slate; washed-out pink haze when the
  reference has deep shadows). Lighting is the first thing they notice — get it right before adding detail.
- **Visible artefacts** — a black hole in the city, a hard edge on a fog box, scrambled letters. One artefact makes
  the whole frame "trash" to them, no matter how good the rest is.
- **Missing detail classes** — if the reference has boats with window strips, railings and wakes, a plain box boat
  reads as lazy. Inventory every detail class in the reference and model each one.
- **Wrong framing** — text cut off at the frame edge, the subject too big or too small, the horizon in the wrong place.

What they accept: small colour drift, slightly different building placement, our own character and words
instead of the reference's. Story text always replaces the reference text in the same physical form
(window lights, LED wall, block letters on roofs, wall pixels...).

**Never send a frame you have not rechecked region by region.** The user explicitly asked: "take your time, recheck every
time, then send." Sending an unchecked frame costs more trust than taking longer.

## 2. Study the reference frame (before writing any code)

1. Extract the frame at full resolution (`extract_ref.sh <video> <dir> <t>`).
2. Zoom into 5–8 regions (`zoom.py`): each building type, the focal object (LED wall, letters), vehicles, ground/road,
   sky + horizon, and every light source.
3. Write a **detail inventory** — one line per element: shape, colour, material, light behaviour. Example (shot 2):
   - end building: grid of large square windows behind thick dark-brown mullions; each window white, salmon or dark
   - LED panel: dark brown with a visible block grid; letters = textured deep-orange lava blocks, small flames on top
   - left tower: tan stone brick, flush windows, protruding cream floor slabs, flames sitting on slabs, wall lamp, blade sign
   - cars: boxy minivans — dark window band, pillars, door seam, white wheel blocks, big pink rear light panel
   - road: glossy warm asphalt, thick orange lane lines
   - grade: orange/peach, cream highlights, dark-brown blacks
4. Note what the camera sees: horizon height (% of frame), vanishing point, where specific objects sit.

## 3. Solve the camera from the frame

Guessing the camera wastes many iterations. Measure instead (normalized device coords: y_ndc = 2·(y_px/H) − 1 etc.):

- **Horizon / vanishing point** → pitch. Horizon at the frame centre = level camera. Below centre = tilted up.
- **Ground lines** (lane lines, shorelines) at the bottom edge and at a known object: for a level camera, a ground
  point at lateral offset d and distance D projects to x_ndc = f·d/D, y_ndc = −f·h/D, with f = 1/tan(hfov/2).
  - bottom edge (y_ndc = −1) is at D = f·h → **lateral offset of lines = x_ndc_bottom · h**.
  - a character of known height H standing at y_ndc_feet with screen height s_ndc → **h = H · |y_feet_ndc| / s_ndc**.
- **Heads below the vanishing point** ⇒ camera higher than the heads. Vehicle roofs below the VP ⇒ camera higher than roofs.
- Aerial shots: put the horizon and the shoreline at their measured percentages, then choose height + pitch + lens to satisfy
  both (shot 1: horizon 35%, shore 68%, 35 mm → camera 200 high, pitched 8.9° down).

Worked example (shot 2): lines at the bottom corners (x_ndc ±0.89), character feet at 79% and head at 55% of the frame →
camera height ≈ 2.2, lane lines at ±2.0, lens 16.5 mm, pitch ~3°. Before measuring, ten guesses had all been wrong.

## 4. Build order and scale

1 unit = 1 block. Build in this order and test-render after each step:
1. Camera + ground + horizon + sky (check the composition against the reference immediately).
2. The focal element (LED wall / letters / landmark) at the measured size and position.
3. Big masses (buildings, mountains, water) with the right silhouettes.
4. Lighting and atmosphere (section 5).
5. Detail classes from the inventory, near-camera first (they're what the eye reads).
6. Character, last, at the measured size.

Scale rules that mattered: windows ≈ 2×2.2 blocks on near facades; city blocks ~100×90 with 12–14 street gaps;
floors 4 blocks; vehicles ~2.6 wide, 7 long, 2.7 tall; letters made of 1.1–1.7-unit cells for walls, 5+ for rooftop giants.
Keep the near zone detailed (shopfronts, awnings, balconies, AC units, antennas, cars, lamps) and simplify with distance.

## 5. Lighting recipes that matched

- **Blue-hour aerial (shot 1):** `world_split` — sunset gradient seen by camera + glossy rays, diffuse light from a flat
  slate colour (#4e4e64, strength ~5.5). Windows: warm white, lit_p ≈ 0.12, emit ≈ 3.6. Three-layer fog:
  near-black navy mist from the mountains down to the far edge of the city, a thin grey-lavender glow band where
  the city emerges, a faint neutral veil over the whole city. Water reflects the dark upper sky (not the fill light).
- **Night fire street (shot 2):** very dim warm ambient (#7a4422, 0.9), exposure +0.6, fire = clusters of emissive
  cubes (cream core → orange → deep orange edge) + faint emissive glow volume + point lights scaled by fire size.
  Barely any haze (dense haze turns everything pink and flat). LED letters: textured lava with LOW emission (~0.45)
  so the texture stays visible.
- **Daylight skyline:** one strong warm sun (~8), sky gradient for fill, almost no haze, exposure +0.35. Giant rooftop
  letters: thin (depth 0.45), slightly emissive white so they read against grey buildings.
- **Interior:** soft area light from the camera side + small warm practical (lamp cube with emission + small point light).

Over-bright emission is the most common failure: emissive things should be judged by the recheck sheet, not by intuition.

## 6. The recheck loop

After every test render:
1. `recheck.py ref.png ours.png sheet.png <3–4 region boxes>` and view the sheet.
2. Write the mismatches as a numbered list, biggest first (lighting/framing before detail).
3. Fix the top 2–4 in one edit, re-render, repeat. Shot 2 took 13 passes; that is normal.
4. Only when the sheet shows no glaring mismatch: render the final (720 px, 96–128 spp), recheck the final too
   (finals reveal things low-res tests hide — e.g. a fire covering a letter), then send.

## 7. Matching colour by numbers

Eyeballing colour fails for haze and for a whole city. Measure:
- `profile.py ref ours --rows <band> --cols <band>` for horizontal bands (fog, sky, water). Sweep one parameter at a time
  (positions of fog layers, densities, emissions) through env vars and keep the lowest TOTAL ABS ERROR.
  Shot 1 fog: 1266 → 342.
- `regionstats.py ref ours <boxes>` for areas with many objects (a city): match median wall colour, its 25th/75th
  percentiles, lit-window fraction and colour, and the red/white/blue wall shares. Fix with the ambient colour first,
  then the wall palette, then lit_p.
- After changing one thing, re-measure the other (changing the city palette shifted the fog band).

## 8. Known traps (bugs that cost hours)

- **Pixel textures rendered black:** image buffers must be float + Linear colourspace and fed linear values
  (`pixel_image` does this). Packing/sRGB caused double gamma and ate the alpha. Keep masks in a *separate* image,
  never in alpha.
- **Loop variable shadowing:** a nested loop reused `bx`, shifting every later building and leaving a black empty
  strip in the city. Use unique names in nested placement loops; when something is missing, render a top-down debug view
  (`camera((x,y,2600),(x,y+0.1,0),lens=14)`) and count geometry per strip.
- **Haze box edges:** a uniform volume shows a hard top line. Use `top=` (height fade) and size boxes to the region.
- **Fill light leaking into reflections:** use `world_split` (glossy rays see the real sky) or water looks milky.
- **Text off-frame / occluded:** after any camera change, re-check that every letter is visible and nothing
  (fire, buildings) covers it.
- **Character never loads / takes 10 min:** use the prepared `.blend` poses (setup.sh), not the GLB. Blender's
  `vertices[::n]` slicing isn't supported — index explicitly.
- **Blok scale:** prepared poses are stored at height 1.0; `add_blok(height=...)` multiplies.
- **Blender 5 compositor:** glare settings are node *inputs* (`gl.inputs['Type'].default_value = 'Bloom'`), and the
  tree is `scene.compositing_node_group`.
- **Long renders hit the 10-min foreground limit:** run finals in the background and poll.

## 9. Performance budget (4-core CPU, no GPU)

Test: 360–480 px, 16–24 spp → 10–60 s. Final: 720 px, 128 spp → 2–5 min. A 1440 px detail crop: ~10 min (background it).
Volumes are the slowest element; keep haze boxes tight. Batch geometry with `Boxes` — thousands of separate objects
make scene build slower than the render.
