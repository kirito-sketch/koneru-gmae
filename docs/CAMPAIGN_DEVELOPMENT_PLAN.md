# Campaign development plan

> **Current direction · 2.1** — Use [Claude’s implementation brief](koneru/CLAUDE-HANDOFF.md) for the next review. Polish Homecoming, connect The Last Well and prepare an isolated English storyboard preview. The full performance belongs at the Level 3 lamp. The earlier audit below describes the baseline.

Written after the Stage 1 audit of repository commit `517ec21` against the campaign bible 2.0, and updated once the first village prototype was playable. Companion documents: [assets](CAMPAIGN_ASSET_TRACKER.md), [village](VILLAGE_ENVIRONMENT_DESIGN.md), [people and dialogue](NPC_AND_DIALOGUE_ARCHITECTURE.md), [progression and saves](LEVEL_PROGRESSION_SYSTEM.md), [water](WATER_MECHANICS_DESIGN.md), [performance](UPDATED_PERFORMANCE_BUDGET.md).

## Where things stand

| Stage | State |
| --- | --- |
| 1. Audit and architecture | Done. These seven documents |
| 2. Vinay's visual reconstruction | Rebuilt from his sheet: head, eyes, hands with fingers, clothing, free satchel. Lifts and lowers with both hands. Waiting for review |
| 3. Village environment and NPC systems | Second version: ambience with captions, Lakshmi lowers her pot, Suri mends rope, Kavya's own head |
| 4. Level 1, Homecoming | Playable from the bus to Kavya's call. Waiting for review |
| 5. [Level 2, The Last Well](LEVEL_02_THE_LAST_WELL.md) | Playable from start to rubbing, connected to Level 1. Waiting for review |
| [Level 3, A Story Nobody Remembers](LEVEL_03_A_STORY_NOBODY_REMEMBERS.md) | Playable from the marker stone to the well after dark, connected to Level 2. Codex's survey puzzle fitted to the shared village. Waiting for review |
| [The Last House](CINEMATIC_STORYBOARD.md) | Plays at Lakshmi Amma's lamp in Level 3. `#legend` stays for looking at it beat by beat |
| Level 4 and combat | Not started, on purpose |
| 6 to 9 | Not started |
| Levels 6 to 15 | Not started, on purpose |

## 1. Already implemented before this stage

- Three.js 0.180 renderer, own shading, baked bounce light for the court, cached shadows, adaptive resolution, three quality settings.
- Chapter system: a chapter loads its own code and files, is built, saved, left and given back to memory. Failed travel leaves the player where he was.
- Vinay: 24 bones, planted feet, walk, run, stairs, jump, push, lever, touch, pick up, kneel, tap.
- Stepwell Court: dry tank, three turning stones (river, lotus, yali), returning water, ending. Puppet film, Telugu and English narration.
- cannon-es physics for pots, stones, crates and bells. Keyboard, mouse, touch. Wanderer and Seeker. Reduced camera motion.
- 60 chapter tests and 54 animation tests.

## 2. Reused in the village, unchanged or nearly so

Renderer, post effects, shadows, chapter loader, Vinay's body and movement, click-to-walk, touch stick, journal, message line, notebook page, footsteps and small sounds, physics, stone and wood shading, sky.

## 3. Rebuilt or extended

| What | Why | How |
| --- | --- | --- |
| Camera | The court is seen from 19 m up. Faces, doors and hills need a camera at shoulder height | A chapter now states its own distance, tilt and turning limits. New: full turn, gentle follow, moving in front of walls, framings for conversations. The court's camera is untouched |
| Collision world | Only square, axis-aligned walls and flat floors | Turned walls and floors, a ground height function, an outer edge, separate walking grids for rooms |
| Path finding | A linear search was too slow for a village-sized grid | A heap. Same paths |
| Sun | One fixed direction | Each chapter sets its own hour |
| Start of the game | New Journey began in the court with the puppet film | New Journey begins on the road in Velaneri. The film waits for Level 3 |
| Saves | One slot | The campaign has its own slot. The court prototype keeps the old one |

One old fault turned up: the contact-shading pass sampled between pixel rows and drew faint lines on nearby ground. The court's high camera hid it. Fixed.

## 4. Missing 3D assets

The tracker lists every one. The largest gaps for the first five levels: field terrain and the second well view (L02), forest path, survey camp and marker stones (L04). For later levels, everything except the court, the twelve GLB prototypes and the village still has to be built.

## 5. Missing character animations

| Who | Missing |
| --- | --- |
| Vinay | Opening a door by hand, fitting map pieces, climbing, wading, boarding a raft, talking gestures. Two-handed lift and lower, hauling, dipping, pouring, clearing and rubbing exist since Level 2 |
| Lakshmi Amma | Gestures while she talks. She kneels, lights the lamp and sits since Level 3 |
| Kavya | Writing notes, measuring |
| Suri | Hauling the rope himself (Vinay does it) |
| Nerali | Everything. She is a puppet and a reflection so far. She needs a full figure by Level 9 |

## 6. Technical limits

- Browser only, one thread for drawing. No GPU in the build machine, so real speed can only be judged on real devices.
- Characters are sculpted from drawings. Most villagers have **one** drawn view, so their backs and far cheeks are completed by the tool. They hold up at walking distance, not in a cinematic close-up.
- No ragdoll, cloth or fluid simulation. Water is a surface with a level and a flow.
- No glTF loader in the game. Props are packed into one small file by `tools/village/props.mjs`, which avoids a dependency.
- Terrain is flat with kerbs and a sunken channel. Hills he can walk on (Level 4) need a real height field in the collision world. The hook is there: `world.terrain(x, z)`.

## 7. Possible performance problems

1. Skinned people. Each full villager is 7,000 triangles. Ten is fine, thirty is not. Bystanders use a 2,600-triangle version.
2. Leaves. Forests of cut-out cards are the main cost on weak graphics chips. Level 4 and 7 need fewer, larger cards and trees that become single cards with distance.
3. Phones have still never been measured.
4. Level 1 and Level 5 share little. Keep leaving one before building the next.

## 8. Where the code, the bible and the brief disagree

| Topic | Disagreement | What I did |
| --- | --- | --- |
| Where Lakshmi Amma stands | `levels.json` says the tea stall. `home.png` and your brief place her at the well | At the well, as painted |
| Her two pots | Data says one is empty. The final scene needs *the* empty pot | He carries the empty one. It is a separate object with its position kept for Level 15 |
| Kavya in Level 1 | Present in the bible's exit line only | She appears when both errands are done |
| Opening film | Code plays it first. Bible: Level 3 | Off in the campaign, still in `#court` |
| `CHAPTERS[0]` is where a journey starts | It was the court | Now the village |
| Level 5 opening text | The court's notebook page tells what Level 1 now shows | Leave it until Stage 8, then cut it |
| Court ending | A girl from the village will hear the water. The new line is Kavya's: "The tank's full. The pot's still empty." | Change in Stage 8 with your approval |
| Nerali's name | The puppet narration never says it. Good. The court asset is called `nerali.webp` | Not shown to players. Nothing to change |
| Level lines in `lines.json` | Marked as proposed | Used word for word. Everything I added is marked in `words.js` and needs your approval |
| Bible says "all levels need building" for the court too | The court is built and tested | Integrate, do not rebuild |

## 9. Recommended sequence

1. **Review this prototype.** Nothing else is worth starting before the look and the camera are agreed.
2. Finish Vinay (Stage 2): a proper head with eyes and profile, hands with fingers, both-hands lift.
3. Second pass on the village: Lakshmi lowering her pot, Suri’s rope, ground litter, more life in the lane.
4. Level 2, The Last Well. It uses the same village and adds the fields, the rope and the first water rule.
5. Level 3 with the puppet film. The house already exists.
6. Level 4, the first terrain with height.
7. Level 5: the court joins the campaign.
8. Review of the first five levels together.

## 10. Is the visual direction feasible?

Yes, at the distance the player sees it. The arrival view matches the painting's composition, palette and scale in real time at about 180,000 triangles. What a browser cannot give is the painting's brushwork up close: the leaf clusters, faces and hands are the weakest parts, and they are where the next art time should go. I would keep the current rule: paint the *surfaces*, build the *shapes*, and never hang a painting behind the player as a set.
