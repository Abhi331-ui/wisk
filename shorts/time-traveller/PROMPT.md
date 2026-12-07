# Brief: The Time Traveller, Episode 1: "The Man Who Sold the Eiffel Tower"

## 1. The ask
Make a 9:16 vertical animated short (1080x1920, about 50 s) about a real incident. A glowing narrator, the Time Traveller, jumps back in time and shows the viewer what actually happened, live, as it happens around him.

## 2. The hero: the Time Traveller (already built in `hero.js`)
1. 2D illustrated figure with a round head.
2. Muscular V-shaped chest with pecs and abs, plus big shoulders and biceps.
3. Thin stick arms and legs with round hands.
4. A white glow over his whole body.
5. Small dot eyes, single-line eyebrows, a big expressive mouth.
6. He talks to camera, points at the action, reacts (shocked, laughing, facepalm), and walks or floats through every scene.

## 3. The other characters
Flat 2D period people from 1925 (suits, bowler hats, moustaches, police kepis). They are drawn in colour with no glow, so the glowing hero always stands out. Nobody but the viewer can see him.

## 4. Camera: one continuous oner, low angle, always moving
1. **No cuts at all.** The whole story is one long world laid out left to right, in this order:
   - the time portal in the night sky
   - a Paris street with the Eiffel Tower
   - inside the Hôtel de Crillon meeting room
   - André Poisson's scrapyard
   - the train station
   - the second meeting
   - the police
   - the portal again
2. **Every beat starts from a distance.** The camera starts wide and far away, then sways in toward the characters: a slow dolly-in with a gentle side-to-side sway, like a crane floating in. It ends close on their faces as the key word lands.
3. **Low angle throughout.** The camera sits near the ground looking up:
   - the horizon is low in the frame
   - the floor is a thin strip
   - characters and the Eiffel Tower tower over the lens
   - lots of sky, ceilings and lamps are visible above them
4. **Moving between beats.** The camera never jumps. It pulls back and glides sideways along the world, with layered parallax (far skyline slow, buildings medium, lamps and foreground fast). It then swoops down and into the next spot while the Time Traveller walks or floats along with it.
5. **Timing.** The camera arrives on the first word of each beat, using the voiceover's word timestamps.

## 5. Look
1. Night-time Paris in deep blues and purples.
2. Warm glowing street lamps and windows.
3. A sparkling Eiffel Tower.
4. A soft bloom glow over the whole frame and a gentle vignette.
5. A swirling cyan time portal with particles.

## 6. Script (11 beats, Mike voice, excited)
1. Hey! I'm the Time Traveller, and today we're jumping to Paris, 1925!
2. Look, that's Victor Lustig. A con man with a crazy plan.
3. He pretends to be a government official, and invites six scrap metal dealers to a fancy hotel.
4. Then he tells them a secret. The Eiffel Tower costs too much to fix, so the government will sell it, for scrap!
5. And the dealers believe him!
6. One dealer, André Poisson, wants it so badly, he even pays Lustig a bribe to win!
7. Lustig grabs the money, and runs off on a train.
8. And Poisson? He's so embarrassed, he never tells the police!
9. So later, Lustig comes back, and tries to sell the Eiffel Tower again!
10. But this time, a dealer goes straight to the police, and Lustig escapes just in time.
11. The man who sold the Eiffel Tower, twice! A true story. See you on the next time jump!

## 7. Audio and captions
1. Synthesized 1920s jazz bed, ducked under the voice.
2. Sound effects: portal whoosh, clinking glasses, cash, train whistle, police whistle.
3. Bold word-synced captions at the top, with the current word highlighted in gold.

## 8. Tech
1. HyperFrames composition, drawn on canvas as a pure function of time (no randomness at render).
2. One world-space camera spline with sway and a low-angle horizon.
3. QA with contact sheets and a freeze check before delivery.
