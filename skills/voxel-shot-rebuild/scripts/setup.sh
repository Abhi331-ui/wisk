#!/usr/bin/env bash
# One-time setup for voxel-shot-rebuild.
# Usage: bash setup.sh <workdir>
# Creates <workdir>/bl (Python venv with Blender's bpy), <workdir>/blok (Blok exported + prepared poses),
# copies the kit (vox.py + tools) to <workdir>/kit, and renders a smoke test.
set -euo pipefail
SK="$(cd "$(dirname "$0")/.." && pwd)"
W="${1:?usage: setup.sh <workdir>}"; mkdir -p "$W"; W="$(cd "$W" && pwd)"

echo "== system libraries Blender needs (EGL/GL/X) =="
if ! ldconfig -p | grep -q libEGL.so.1; then
  (apt-get install -y -q libegl1 libgl1 libxkbcommon0 libsm6 libxi6 libxrender1 libxxf86vm1 libxfixes3 >/dev/null 2>&1 \
   || (apt-get update -q >/dev/null 2>&1 && apt-get install -y -q libegl1 libgl1 libxkbcommon0 libsm6 libxi6 libxrender1 libxxf86vm1 libxfixes3 >/dev/null 2>&1)) \
   || echo "!! could not install EGL libs automatically; install libegl1 libgl1 manually"
fi

echo "== Blender as a Python module (bpy needs Python 3.13 for bpy 5.x) =="
PY=""; for c in python3.13 python3; do command -v $c >/dev/null && $c -c 'import sys; exit(0 if sys.version_info[:2]==(3,13) else 1)' 2>/dev/null && PY=$c && break; done
[ -z "$PY" ] && { echo "!! need python3.13 for bpy 5.x"; exit 1; }
[ -x "$W/bl/bin/python" ] || $PY -m venv "$W/bl"
"$W/bl/bin/pip" install -q bpy pillow numpy 2>&1 | grep -v notice || true
"$W/bl/bin/python" -c "import bpy; print('bpy', bpy.app.version_string)"

echo "== kit =="
mkdir -p "$W/kit" && cp "$SK"/scripts/*.py "$W/kit/"

echo "== Blok character (three.js model -> GLB -> prepared .blend per pose) =="
mkdir -p "$W/blok/assets"; cp "$SK"/assets/blok/* "$W/blok/"
( cd "$W/blok" && [ -d node_modules/three ] || npm i -s three@0.170.0 >/dev/null 2>&1 )
if [ ! -f "$W/blok/assets/blok_neutral.glb" ]; then
  ( cd "$W/blok" && NODE_PATH="$(npm root -g)" node export_blok.js "$W/blok" "$W/blok/assets" )
fi
if [ ! -f "$W/blok/assets/blok_neutral.blend" ]; then
  echo "   (preparing 6 poses: ~2 min each, one time only)"
  VOX_DIR="$W/kit" BLOK_ASSETS="$W/blok/assets" "$W/bl/bin/python" "$W/blok/prep_blok.py" 2>&1 | grep -E "saved|Error" || true
fi

echo "== smoke test render =="
cat > "$W/kit/_smoke.py" <<'PY'
import sys, os; sys.path.insert(0, os.path.dirname(__file__))
from vox import *
reset(res=200, samples=8)
L = lambda h: srgb2lin(hexc(h))
world_split([(0.0, L('#202030')), (1.0, L('#6080c0'))], L('#8090b0'), 1.5)
B = Boxes(); B.add(mat_color('g', '#808080', 0.8), -20, -20, -1, 20, 20, 0)
block_text(B, mat_color('t', '#ffffff', 0.4, emit=2), 'OK', (0, 4, 0.5), cell=0.6); B.build()
add_blok('neutral', (0, 0, 0), 0, height=2.0)
camera((0, -9, 2.5), (0, 0, 1.6), lens=35); render(sys.argv[-1])
PY
BLOK_ASSETS="$W/blok/assets" "$W/bl/bin/python" "$W/kit/_smoke.py" -- "$W/smoke.png" >/dev/null 2>&1 && echo "OK -> $W/smoke.png" || echo "!! smoke test failed (run it without >/dev/null to see why)"
cat <<EOF

Ready. Render a shot with:
  BLOK_ASSETS=$W/blok/assets $W/bl/bin/python <shot.py> -- <out.png>
Kit modules live in $W/kit (add it to sys.path in shot scripts).
EOF
