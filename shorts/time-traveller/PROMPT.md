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

## 4. Camera: one continuous oner, low angle, moving in depth
1. **No cuts at all.** The world is a real 2.5D space: every scene sits at its own spot on a ground map. The spots are spread **forward and sideways**, not in one line:
   - the time portal
   - the Paris street
   - the hotel meeting room
   - the scrapyard
   - the train station
   - Poisson's walk of shame
   - the second hotel
   - the police chase
   - the portal again

   The Eiffel Tower stands far away on the horizon the whole time and grows as we travel toward it.
2. **The camera moves front and back as well as sideways.** It dollies **forward** through space (passing lamps, doorways and buildings, with real perspective), **pulls back** to reveal, and swings sideways and around to the next spot.
3. **Every beat starts from a distance.** The camera is far back and wide, then sways forward toward the characters: a slow dolly-in with a gentle side-to-side sway and a slight roll, like a floating crane. It ends close on their faces as the key word lands.
4. **Low angle throughout.** The camera stays at knee height looking slightly up:
   - the horizon is low in the frame
   - characters, buildings and the tower loom over the lens
   - lots of night sky is visible above them
5. **Moving between beats.** The camera pulls back, then glides and turns to the next spot, then pushes in again. The Time Traveller flies along beside it.
6. **Timing.** The camera arrives on the first word of each beat, using the voiceover's word timestamps.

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
2. A 2.5D world with perspective projection: billboards on a ground plane, with the camera's position, heading, roll and sway animated along one smooth path.
3. QA with contact sheets and a freeze check before delivery.
