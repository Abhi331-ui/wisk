# Brief: "The Strangest Marathon Ever" (1904 Olympics)

## The ask
Make a 45–55 s vertical (1080×1920) animated short about the 1904 St. Louis Olympic marathon, a true story. It must be funnier and more cinematic than the last two videos:
- **One continuous camera move (a "oner")**: no cuts at all. The camera starts in the sky, swoops down to the start line, travels along the whole race route with the runners, and cranes back up to the sky at the end.
- **Good character animation**: real run cycles (knees lift, arms pump, body bobs and leans), wobbling, napping, being carried, celebrating. Never a frozen pose.
- **Warm cinematic lighting with a soft glow on everything**: late-summer golden sun, god rays, glowing dust in the air, a warm colour grade and a soft bloom pass over the whole frame.
- **Same realistic character style** as the Spaghetti Tree cast (shaded, proportioned people, expressive faces).
- **Voiceover in the "Mike – Animation, Explainers & Gaming" voice** (ElevenLabs v4, excited), with every gag landing on its line using word-level timestamps.

## Script (12 beats; each beat = one sentence the camera arrives for)
1. August 30th, 1904. The Olympic marathon in St. Louis.
2. It was ninety degrees, the roads were pure dust, and there was only one water stop!
3. Fred Lorz got tired after nine miles, so he hopped into a car!
4. Thomas Hicks got a drink from his trainers: egg whites, brandy, and a little rat poison!
5. Félix Carvajal ran in street clothes, stopped to eat some apples, and took a nap!
6. Len Tau got chased a mile off course by wild dogs!
7. Then Lorz's car broke down, so he jogged into the stadium and crossed the line first!
8. The crowd went wild, until someone noticed.
9. Banned!
10. Hicks was half carried to the finish, and won the gold!
11. And Carvajal, after his nap, still finished fourth!
12. The strangest marathon in Olympic history. A true story!

## The oner (one world, one camera path)
A single long world laid out left to right along the race road. The camera follows a smooth spline through one keyframe per beat, with eased speed and never stopping:
1. High in a golden sky with clouds, descend onto the stadium start line (crowd in the stands, runners lined up).
2. Starter's pistol fires; the pack runs off down a dusty country road past the lone water well. Camera tracks with them.
3. An open 1904 motor car with a goggled driver overtakes; Lorz waves from the back seat.
4. Roadside: two trainers in bowler hats hand Hicks a bottle; he drinks, turns green and wobbles.
5. An apple orchard: Carvajal snoozes under a tree with an apple core, "Z" bubbles floating up.
6. Len Tau sprints off the road into a field, three dogs chasing.
7. The car broken down and steaming; Lorz jogs on into the stadium and breaks the finish tape.
8. Crowd erupts with confetti, then everyone freezes as an official points.
9. A big red NO stamp slams over Lorz; camera punches in.
10. Two trainers carry a dazed Hicks across the line, legs dangling; gold sparkle.
11. Carvajal jogs in yawning; a "4" card goes up.
12. Camera cranes up into a glowing sunset sky.

## Look
- Palette: dusty golds, warm creams, sage-green fields, sunset orange, deep shadow browns.
- Light: sun low on the right; god rays fanning across the frame; floating glowing dust motes; soft-light warm grade; full-frame bloom (blurred bright copy screened at about 35% opacity); gentle vignette.
- Characters: realistic-style cast (shaded skin and cloth, real hands, expressive faces); 1904 costume (singlets, knee shorts, bowler hats, long skirts and parasols in the crowd).
- Captions: one bold line per beat at the top, safe margins, never over a face.

## Tech
HyperFrames composition; everything drawn in canvas as a pure function of time (no randomness at render); the camera spline and all character actions keyed to the voiceover's word timestamps; synthesized ragtime-style music and sound effects ducked under the voice; QA with snapshots plus a freeze check on the final MP4.
