# Graphics audit and visual benchmark

24 December 2026. Baseline `753ce8b`, work on `development` only. Open the game with `#look` to judge everything here yourself. How the pieces are made, and the artwork wanted from ChatGPT, are in `ART_PIPELINE.md`.

## The answer first

The village looked low-poly for two separate reasons, and one of them was a fault, not an art problem.

1. **The released game cuts its own picture down and never gives it back.** On an Apple M4 MacBook, set to High, the village was drawn at 953 x 546 with thinned leaves and simplified stones, then stretched over a 1654 x 947 window on a double-density screen. The machine was not slow. The browser was showing 30 frames a second, as browsers do to save battery, and our rule took that for a struggling graphics chip.
2. **The shapes really were boxes.** Kerbs, roofs, trunk and well were bent primitives with a tiled picture. No light or colour setting hides that.

Fixing the first makes every level sharper at no cost in art. The second needs carved and baked shapes, which we can make here for nothing.

## What was compared

| | What changes | Nothing else changes |
|---|---|---|
| A | The released village | 0 of 518,400 pixels differ from the untouched commit in each of three views, people hidden, after switching through B, C and D and back |
| B | Fixed number of pixels, chosen in the panel. Full or thin leaves chosen separately | Same shapes, same count of draws and triangles |
| C | B, plus the ground of the walk to the well | |
| D | C, plus ten pieces, each with its own switch | Same camera, clock, weather and light settings |

The new sky is a piece of its own, so it can be judged apart from the shapes. There is no new colour grade.

## Measured

Apple M4 MacBook, Chrome, High, window 1654 x 947 at 2x, the same 26 second walk three times after one to warm up. Frame times are middle and 95%.

| | Drawn at | Leaves | Draws | Triangles | Walk 1 | Walk 2 | Walk 3 | Frames over 25 ms |
|---|---|---|---|---|---|---|---|---|
| A | 953 x 546 | thin | 79 | 123k | 33.3 / 34.3 | 16.7 / 17.7 | 16.7 / 17.6 | 769, 69, 0 |
| B | 2026 x 1160 | full | 98 | 168k | 16.7 / 17.6 | 16.7 / 17.6 | 16.7 / 17.5 | 0, 0, 0 |
| C | 2026 x 1160 | full | 100 | 189k | 16.7 / 16.9 | 16.7 / 17.2 | 16.7 / 17.7 | 0, 0, 0 |
| D | 2026 x 1160 | full | 115 | 232k | 16.7 / 17.7 | 16.7 / 17.6 | 16.7 / 17.6 | 0, 0, 0 |

One picture, timed on the graphics chip itself, so a browser cap cannot hide anything:

| | A | B | C | D |
|---|---|---|---|---|
| Arrival | 3.0 ms | 6.2 ms | 14.3 ms | 8.3 ms |
| Well | 2.4 ms | 7.6 ms | 8.9 ms | 8.6 ms |

D costs more than C by definition, so the 14.3 for C at the arrival is a stray reading, most likely the first use of a new shader. It was not repeated. The rest say D takes about 8.5 of the 16.7 ms available.

The browser was holding the page to 30 at the start of the run and stopped partway through walk 2 of A. A kept its low resolution afterwards. That is the fault, caught in the act.

**Not measured:** any phone or tablet, Windows, other browsers, and D with the browser cap on for a whole run. No phone was available. At 390 x 844 on Low, D would draw 139k to 158k triangles where the release draws 102k to 116k (counted in software, not timed). It needs a real mid-range phone before D is allowed on Low.

**Download:** the review adds 1.5 MB, fetched only by `#look`. Normal play fetches none of it, and an automatic check holds that. If D is adopted, that 1.5 MB joins the village's first download, inside your 2 MB threshold. It could replace older files, which I have not counted as a saving.

## Our earlier decisions, honestly

| Question you asked | Answer |
|---|---|
| Optimised too aggressively? | Yes. The quality rule only goes down. It measured frames, not work, and I trusted it because averages looked good |
| Resolution reduced without need? | Yes, on your own machine, by a factor of about four in pixels |
| Correct lighting? | Half. The stepwell court has traced bounce light. The village never did, so shade under an eave was as bright as open ground |
| Procedural buildings limiting? | The layout is fine. The surfaces were the limit. Tiles laid one by one by rule look better than either a tiled picture or a hand model |
| Too much mathematical geometry? | Yes, for anything within ten metres of the player |
| Would another workflow be better? | Yes: carve, lighten, bake. Blender runs here as a plain Python module, free. I had not looked for it before today |
| Techniques that add little? | I tested each by neutralising it in D. Bloom changes the noon picture by less than 1 step in 255 on average, so it should be the first to go on a weak phone. Light shafts change it by 3 to 5 and contact shade by 2 to 2.5, and both stay. Depth blur is already off in the village |
| Performance measured at the cost of the picture? | Yes. Reports gave frames a second without the size drawn. `#look` and its table always show both |
| Character generation limiting? | Yes, and it is now the clearest weakness. Suri at three-quarter view is good. In profile his face is flat, the neck joins hard, and the shawl is fused to the shirt. The women in the queue share one head shape |

## Muse's research, checked against the code

**Agree, and the benchmark confirms it:** keep the engine. No more post effects. One slice first. Broken-up ground, colour in unity, varied silhouettes, contact between things and earth, leaves and clutter with a reason. Judge by screenshots. A light kit made in Blender.

**Disagree or correct:**

| Claim | What the code says |
|---|---|
| KONERU has baked indirect light, don't add it | Only the court. The village had none. Adding it was one of the largest single gains |
| Adaptive resolution is a strength | It is the largest fault on this page |
| Verified from the repository | Its wall advice describes the court's masonry, which the village does not use |
| AI 3D generators for props | Not needed, not free, and they bring licence and clean-up work. Everything here was carved by script |
| Blender MCP | Not needed. It drives a Blender window by running any code it is given, and Blender's own page warns there are no guards. The Python module gives the same power without a server, add-on or window |
| Install the Three.js skill packs | Declined. They teach general Three.js use. Nothing on our list failed for lack of that, and you asked for no blind installs |
| 25 or more clutter objects in view | Not followed as a number. Three empty pots by polished stone say more than 25 baskets, and the player must still tell what can be used |

**Not covered by Muse, and important:** the resolution fault, tracing light and then lifting the shade, masks drawn from the level plan, letting earth climb each object, thinning which leaves cast shadows, and light copies that share one picture.

Standing still, D also shimmers less than the release: 0.53 against 0.79 steps of 255 from one frame to the next.

## What each piece is worth

| Piece | Verdict | Why |
|---|---|---|
| Fixed resolution, or the corrected rule | **Keep, first** | Costs no art and improves all three levels |
| Laid clay tiles, broken edge | **Keep** | Removes the strongest repeating pattern in the picture |
| Carved neem and leaf sprays | **Keep** | The largest shape on screen, and its shade now falls in patches |
| Bounce light | **Keep, with a lift for faces** | Ties people, walls and ground into one place. 110 KB. It leaves faces under the awning too dark |
| Hand-dressed kerbs and slabs | **Keep** | The channel now reads as something people built |
| Leaves in the dry channel | **Keep** | You can see where water ran |
| Well, rope wear, polished stone | **Keep** | Shows use without a word |
| Worn ground | **Keep, tune** | Tracks lead to the well. The path edge is still a little soft and pale in full sun |
| Warm sky, dusty palms and grass | **Keep, tune** | Harmony is better. The granite hill is still the weakest large shape |
| Limewash stains on houses | **Keep** | Breaks up the flat walls and ages them by weather, not by noise |
| Muggu | **Keep, move** | True to place, but from the bus stop it is only a pale patch. It belongs where the player passes |
| Mud brick under the platform's stripes | **Discard** | It does not belong on painted stone. Keep the stains, drop the scars there |
| Painted shadows under props | **Not built** | The existing contact pass, the bounce light and the creeping earth already ground things. A fourth layer would double up |

## Still wrong

1. **Heads and hands.** See above. The next real step needs drawn head sheets.
2. **Faces in shade got darker.** Under the tea stall awning Suri reads worse in D than in the release, because the traced shade also falls on people. Faces need a small light of their own, the way a film lights them. This must be solved before D goes into normal play.
3. **The two pots that can be lifted** still have the old bright bands. I left them, because they stand out as usable and Level 3 depends on the crooked join.
4. **The slice ends.** Raghava's plinth, the tea stall floor, the platform and everything beyond about 15 m are old work. Beside the new stones they look plainer than before.
5. **Distant trees** are the same four cards.
6. **Leaves seen very close** show that they are flat.
7. **The evening** shares the new shapes, but its light was not traced again. The grid is turned down as the sun goes.

## What I cannot do well

I can carve stone, wood, clay and plants by rule, and check them by eye. I cannot sculpt a convincing face that way, and I would not trust myself to draw Telugu lettering. I can look at stills closely, but I judge movement from frames, not by feel, so your hands on `#look` matter.

## The corrected quality rule

It waits in `src/engine.js` and runs only when chosen in `#look`. When frames run slow it tries up to three smaller sizes. If none of them helps, that is the screen's own beat, so it goes back to the full picture and remembers. After a quiet stretch it tries the better picture again, waiting longer each time it fails.

| Simulated machine | Released rule ends at | Corrected rule ends at |
|---|---|---|
| Fast, held to 30 a second | 0.47 | 1.00 |
| Fast, 60 a second | 1.00 | 1.00 |
| Needs a smaller picture | 0.74 | 0.74 |
| One slow half minute | 0.74 | 1.00 |
| Far too slow | 0.47 | 0.64, moving between 0.50 and 0.74 |

These are simulations. It has not been run on a real slow device.

## Recommendation

1. **Approve the corrected quality rule for normal play.** It is small, and it is the best value on this page.
2. **Approve D as the look of the village**, with the changes noted above, faces in shade first.
3. **The single next experiment: one head.** Lakshmi Amma, carved and baked from a drawn turnaround, tried on the rig she already has, with a switch in `#look`. If it works, the other heads follow. If it fails, we learn that before building twelve more levels around these people.
4. Then finish the village to its edges, and re-trace the evening.

Nothing here touches Level 4 or combat.

## Sources

Browsers holding pages to 30 a second: [WebKit bug 215745](https://www2.webkit.org/show_bug.cgi?id=215745) (iPhone, low power mode), [CSS-Tricks](https://css-tricks.com/?p=358206) (Safari on a MacBook on battery). Blender's warning about its MCP server: [blender.org](https://www.blender.org/?p=96198). Baked light on the web in a small download: [Belle Oaks, a 13 MB district](https://discourse.threejs.org/t/belle-oaks-an-8-gb-district-rebuilt-as-a-13-mb-3d-map-with-baked-light/97586).
