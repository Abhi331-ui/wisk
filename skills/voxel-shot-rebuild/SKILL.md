---
name: voxel-shot-rebuild
description: Rebuild shots from a reference voxel / blocky 3D video (Minecraft-style or Roblox-style edits, music videos, story-time shorts) as near-exact Blender Cycles renders with an original blocky character (Blok) and the user's own story text placed in the world. Matches camera, lighting, fog, buildings, vehicles and props to the reference frame by measurement and repeated side-by-side rechecks. Use this whenever someone uploads or links a blocky/voxel video or frame and wants "the same shot", "exactly like this", a storyboard in that style, a Blender recreation of a block-world scene, or story/news text built into a voxel world (window lights, LED walls, rooftop letters) — even if they don't say Blender or voxel.
---

# Voxel shot rebuild

Turn a frame of a reference voxel video into the same shot, rendered in Blender Cycles, with the user's story in it.
The bar is the user's eye comparing both frames side by side: same camera, same light, same mood, same density of
detail, no artefacts. Our character (Blok) and our words replace theirs; everything else should match.

Everything here was learned the hard way: the first attempts looked "okay" to us and "trash" to the user, because
they skipped measurement and rechecking. Follow the loop; it is what makes the result look exact.

## Before you start

1. **Setup (once per machine):** `bash <skill>/scripts/setup.sh <workdir>`. It installs Blender as a Python module
   (`bpy`, Python 3.13), prepares Blok's six poses, copies the kit to `<workdir>/kit`, and renders a smoke test.
   Render any shot with `KIT=<workdir>/kit BLOK_ASSETS=<workdir>/blok/assets <workdir>/bl/bin/python shot.py -- out.png`.
2. **Read** `references/playbook.md` (lessons, recipes, traps) and skim `references/kit_api.md`.
   Open `references/examples/` for complete working shots (aerial blue-hour city; night fire street with an LED wall).
3. **Ownership:** reproduce *shots* (camera, light, layout, mood), not someone else's IP. Use Blok and original
   models/textures, never copied Minecraft/Roblox characters, skins, logos or texture packs. Brand signs in the reference become
   our own (e.g. "puffin." → "PIZZA.").

## The workflow (per shot)

### 1. Study the reference: no code yet
- `scripts/extract_ref.sh <video> <dir> <t1> <t2> ...` gives contact sheets, scene cuts and full-res frames.
  For transitions, use `scripts/strip.sh` (frame-by-frame strip).
- `scripts/zoom.py <frame> <dir> name=x0,y0,x1,y1 ...` zooms into every region.
- Write a **detail inventory**: one line per element (shape, colour, material, light). Also note the
  horizon %, the vanishing point, and where key objects sit. Examples are in the playbook, §2.

### 2. Solve the camera by measurement
Don't guess. Use horizon/VP for pitch, ground lines and a known-height character for camera height and lens
(formulas and a worked example in the playbook, §3). Put every camera number behind `E('NAME', default)` so you can sweep it.

### 3. Build in order, test-rendering after each step
Camera + ground + sky → focal element (the story text in its physical form) → big masses → lighting/atmosphere →
detail classes from the inventory (near-camera first) → Blok last. Use `Boxes` for all geometry and
`block_text` for words. Start from the closest example script rather than a blank file.

### 4. Recheck loop: after every render
```
python scripts/recheck.py ref.png ours.png sheet.png x0,y0,x1,y1 ...   # 3–4 regions, 720-px coords
```
Look at the sheet. List the mismatches, biggest first (lighting and framing before detail). Fix 2–4 per pass, re-render.
For haze/sky/water use `scripts/profile.py`; for a dense area (a city) use `scripts/regionstats.py`, and
match the numbers (playbook §7). Expect 8–15 passes for a good shot.

### 5. Final render, final recheck, then send
720 px, 96–128 spp (run long renders in the background). Recheck the final itself; finals reveal things low-res
tests hide. Then build the deliverable with `scripts/compare_sheet.py` ("REFERENCE" | "OURS" | optionally
"OURS + story text") and send it.

## Reporting to the user

Send one shot at a time, only after it passed the recheck. With it, say in plain words:
- what now matches (camera, light, the focal element, the detail classes)
- what still differs, honestly, as a short numbered list. The user trusts this list; never call a shot exact when it isn't.
- what's next.

Keep it short and concrete; the user reads the image first. If they mark a problem on a screenshot, find the cause
(often geometry or a bug, not lighting; see playbook §8) before tweaking parameters.

## Story text placement

The reference's words are physical objects in the world; ours must be too, in the same form and position:
lit windows on a tower, an LED/lava wall, giant block letters on rooftops, pixel letters on a bedroom wall,
blocks laid on the ground seen from above, cloud letters, fairy-light letters. Size and place them so every
letter is fully visible in frame and nothing covers it. Check this on every recheck.

## Files
- `scripts/setup.sh`: one-time install + Blok preparation + smoke test
- `scripts/vox.py`: the kit (scene, lights, fog, voxel geometry batching, block font, facades, water, Blok import)
- `scripts/extract_ref.sh`, `strip.sh`, `zoom.py`: study the reference
- `scripts/recheck.py`, `profile.py`, `regionstats.py`: compare and measure
- `scripts/compare_sheet.py`: the deliverable side-by-side
- `references/playbook.md`: lessons, camera solving, lighting recipes, traps, performance
- `references/kit_api.md`: kit reference
- `references/prompt_pack.md`: text prompts for AI image/video tools in the same look (when the user asks for prompts)
- `references/examples/`: complete shot scripts that passed the user's review
- `assets/blok/`: Blok's source model (three.js) and exporters, used by setup.sh
