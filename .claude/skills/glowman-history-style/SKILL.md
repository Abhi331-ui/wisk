---
name: glowman-history-style
description: House style for the user's 2D time-travel history videos — a glowing white muscular round-head narrator with stick limbs visits real incidents and shows what actually happened. Use for every new video in this series (any request like "make a video about <historical event>", "next time-travel episode", "glow man video"), together with the hyperframes skill.
---

# Glow-Man Time Travel — house style

The reference pilot is `videos/pompeii-pilot/` (index.html is the canonical example of every pattern below). Copy it as the starting point for each new episode instead of starting blank.

## Non-negotiables (this is what makes it look like the series)

1. **The character rig is fixed.** Use `assets/hero.js` + `assets/hero.css` exactly. Never redraw the character, never switch to AI-generated characters, never add realistic shading. `makeHero(el, {device:true})` = narrator (cyan wrist time-device). Locals = same rig at scale 0.55–0.65 with `{sash:<earth tone>, belt:"#5a3420"}`.
2. **Dark worlds, glowing people.** Backgrounds are flat vector silhouettes in dark moody palettes (see `assets/DESIGN.md`). Never put the hero on a light background.
3. **The narrator is on screen in every scene, reacting.** Expressions via `heroFace(tl, sel, mouth, t, [browL, browR, browY])`. Mouths: smile grin open shock flat worry sad.
4. **Feet placement.** Host element is 300×600 with transform-origin at the feet: `top = feetY - 600`. Keep feet at y≈940–980 so captions (bottom 26px) sit under them.

## Episode formula (~45–60 s, 6 scenes)

1. **Hook** — portal opens, hero arrives, title "PLACE · YEAR", the *popular belief* shown as a textbook / headline.
2. **The twist** — the real evidence (artifact, document, date) with a stamp/year, hero shocked, popular belief crossed out with a red X. Ends with "let's go see what really happened" + device tap → portal iris.
3. **Arrival / inciting event** — locals going about life, then the event hits (flash + camera shake), one big on-screen number.
4. **Escalation** — consequences, locals react (run, hide, stay), one short label.
5. **Climax** — the deadliest/decisive moment, hero worried, taps device.
6. **Aftermath** — quiet, desaturated, big title card + a date range, hero steps back into portal, fade out.

Script rules: one sentence per beat, plain words, every on-screen fact must be real and sourced; state the myth, then the evidence, then the event.

## Pipeline

1. Write `script.txt` as `s1|line` … `s6|line`.
2. Narration: `python3 assets/tts.py script.txt am_michael 0.95` (Kokoro, free; needs `pip install kokoro-onnx soundfile` and the model in `~/.cache/hyperframes/tts`, fetched by one `npx hyperframes tts` run). ElevenLabs voices can replace it for a richer narrator.
3. Scene length = clip length + ~0.6 s; narration starts 0.3 s into each scene. Mix narration + sfx into `audio/mix.wav` with ffmpeg (see pilot's history for the adelay/amix recipe).
4. Captions: chunk lines with `|`, wrap keywords in `<b>` (yellow).
5. Bundle GSAP locally (`assets/gsap.min.js`) — the render browser cannot reach cdn.jsdelivr.net in this environment. Embed Permanent Marker via @font-face from `assets/`.
6. GSAP gotcha: any `fromTo` placed later in the timeline needs `immediateRender: false`, or it applies its start state at t=0 (this washed out the first pilot draft).
7. Verify with `npx hyperframes snapshot --at <times> --describe false .` (fast), then `npx hyperframes render --quality standard`.
