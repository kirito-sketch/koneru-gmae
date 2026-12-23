# Development plan · original court prototype

> **Historical plan.** The status, chapter order and page references below belong to the earlier court edition. For current design work use the [campaign bible 2.0](KONERU-Game-Bible.pdf), [asset index](koneru/README.md) and [15 level briefs](koneru/data/levels.json). The existing court maps to L05.

**Status:** Phase 1 is approved and on `main`. The chapter system (step 2 in section 5) is built on `development` and waiting for review. No Chapter 2 content exists yet. Sections 1 to 4 describe the game before Phase 1.

The chapter system delivered: engine and court separated, chapters that load on entry and clean up on exit, a saved position in each, a Chapters list on the title screen once one is finished, and a bare test yard behind `#rooms`.

Phase 1 delivered: the dry tank and the river's return, the new puppet opening with recorded narration in English and Telugu, the notebook arrival, new leaves, shrine and hall memory, Wanderer hints, the lever as the only test, the inscription and Nerali's name, her brief reflection, the three knocks, six closing cards, version 2 saves, the sound branch, and a lighter court.

Still open from Phase 1: phone speed, a listen to the narration by a person, and Low at 150,000 triangles.

Read for this plan: all 32 pages of the game bible, the captions file, the manifest, all 20 reference sheets (each checked against its checksum), and every file in `src/`, `tools/`, `index.html` and `style.css`.

Related documents: [assets](ASSET_INVENTORY.md) · [architecture](TECHNICAL_ARCHITECTURE.md) · [progression](GAMEPLAY_PROGRESSION.md) · [performance](PERFORMANCE_BUDGET.md)

## 1. The game in short

A river named Nerali kept her word for a hundred years, until an old king carved his name over hers. She left and everyone forgot her name. Vinay P., 29, returns to Velaneri on the day his family is leaving, because Kavya has sent him a picture of three stones his grandfather once drew.

- **Chapter 1, the court.** He reads three signs, turns three stones and calls the river home. The water brings back her name, and three knocks on wood bring back a childhood signal: "I can hear you."
- **Chapter 2, the Forest of Pillars.** The tank is full but the thirteenth house is still dry. He follows an old channel and finds a survey map that Dev Raman signed twenty years ago.
- **Chapter 3, Sembaneri.** In a drowned street he passes the brass king, sees what really happened to his grandfather Raghava, sends the evidence, and lets the water reach the last house.

The court is a complete story on its own. Chapters 2 and 3 carry out the promise the king broke. The heart of the game is remembering a name, not finding treasure.

## 2. What works today

| Area | State |
| --- | --- |
| Court | One full location, built in code, with ray-traced bounce light prepared in advance |
| Puzzle | Three pillars, one lever. Of 64 combinations exactly one is accepted |
| Story | 43 second puppet opening, 3 leaves, shrine verse, hall memory, one ending panel |
| Vinay | Skinned 3D model with walk, run, jump, land, turn, reach, pick up and pull |
| Physics | Pots break, stones and crates move, bells swing, pebbles make ripples |
| Interface | Loading, menu, Continue, two modes, options, journal, pause, ending |
| Sound | All generated: birds, water, stone, drums, flute, bells |
| Saving | Position, clues, pillars, leaves, completion |
| Touch | Stick, tap to walk, drag, pinch. There is no jump button |
| Speed | 6.6 ms a frame on an Apple M4, no slow frames in a scripted minute |

## 3. What is missing

**Chapter 1**
- New opening words and three new puppet scenes: the boy king, Aadhirai, and the king ageing
- Vinay's arrival text, new leaves, shrine and memory text
- The six-part ending with Nerali's name, its meaning and the three knocks
- The king's name and brass sun above the gate. The ending needs them, and today the gate shows only rosettes
- A dry tank at the start
- The Wanderer hint steps, a memory that can be replayed, and an ending that survives a reload

**Everything after it**
- Chapters 2 and 3: places, puzzles, records, echoes and ending
- Chapter loading, transitions, checkpoints and chapter selection
- The staff, the Gilt King, health marks and the carving route
- Vinay's staff, side-step, strike, hurt and kneel movements

## 4. Conflicts found

### The game and the bible

| # | Bible | Game today | Proposal |
| --- | --- | --- | --- |
| 1 | The tank starts dry and the hall holds the only blue water (p. 9) | The lower pools are full from the first second | **Drain them.** They fill when the gate opens, which makes the ending far stronger |
| 2 | Only the lever ends the puzzle (p. 10) | The pillars lock when aligned, the camera shows the lever and a message says so, even in Seeker | Keep pillars free until the lever is pulled |
| 3 | Three arches, one sign each (p. 8) | The memory shows four arches with signs floating beside them | Rebuild with three arches |
| 4 | Both modes can replay the memory (p. 10) | It plays once | Make it repeatable |
| 5 | Use the yali, river and sun on p. 10 | Older signs: four waves, a twelve-ray sun, the placeholder animal | Repaint the four signs from p. 10 |
| 6 | Aadhirai is a woman (p. 11) | The puppet builder is a man and leaf 2 says "he" | New puppet and new text |
| 7 | A reload mid-ending offers the name again (p. 30) | A reload skips the ending | Save whether the name was read |
| 8 | Say so if saving is unavailable (p. 30) | Fails silently | One line on the menu |
| 9 | About 12 loose pieces at most (p. 31) | Up to 6 pebbles, and 6 pieces for each of 12 pots | Pool and cap them |

### The build brief and the bible

| # | Brief | Bible | Proposal |
| --- | --- | --- | --- |
| 10 | Build all three chapters and combat | Court first; the rest is optional and separate | Build everything, in the bible's order. The court always stands alone |
| 11 | Create all listed characters | Most should be notes, silhouettes, puppets or still images | Follow the bible. Vinay and the Gilt King are the moving 3D figures |
| 12 | Final confrontation with Dev Raman | He answers in a written correction after seeing the evidence (pp. 16, 24) | Written, with his pumps falling silent. No fight |
| 13 | Raghava is listed as present-day | He died twenty years ago (p. 15) | He appears only in the notebook, taps and the final echo |
| 14 | The carving route comes with combat, after Sembaneri | Build the non-combat path first (p. 32) | Move it into the Sembaneri phase |
| 15 | Vinay returns to investigate a disappearance | He comes for one last visit after Kavya's picture (p. 6) | Use the bible |

### Inside the bible

| # | Issue | Proposal |
| --- | --- | --- |
| 16 | The sceptre is short with a sun head on p. 10, and a tall ball-topped staff on p. 13 | Use p. 10, since it takes priority |
| 17 | An empty bell frame appears in the forest (p. 22), Ila's street (p. 24) and beside the staff (p. 21) | Two frames: one in the forest as a clue, one in Sembaneri where the staff rests |
| 18 | The boy king has bare feet that miss the floor (pp. 3, 5), but the puppet sheet shows an adult in curled shoes | A smaller, barefoot version |

## 5. Recommended order

I suggest one change to the brief: split the engine into chapters **before** polishing Vinay. The court, camera, physics and water currently assume there is only one place, and doing this later would mean redoing work.

| Step | Brief phase | Contents | Size | Done when |
| --- | --- | --- | --- | --- |
| 1 | 1 | Story, dry tank, inscription, name reveal, ending, hints, save v2 | Medium | The bible's first acceptance test passes: skip the opening, miss every leaf, and still see the name, its meaning and the girl |
| 2 | 3 | Engine split, chapter loading, transitions, checkpoints, chapter select | Large | The court plays identically and can be left and re-entered three times without growing |
| 3 | 2 | Vinay's look and movement, close detail, interaction feedback | Medium | Side by side with the sheet, and all new movements work on stairs |
| 4 | 4 | Forest of Pillars, with a rough version tested first | Large | The one correct route works, and records save themselves |
| 5 | 5 | Sembaneri, carving route, records, final echo, last water puzzle | Largest | The whole story can be finished without combat |
| 6 | 6 | Staff and Gilt King | Medium | Readable on a phone, both routes open the same gate |
| 7 | 7 | Cinematics, sound, credits, full tests, documents | Medium | A clean run from start to end on desktop and phone |

Each step is a set of small commits on `development`. `main` only moves when you approve a step.

## 6. What I cannot do directly

- **Hand-made character art.** I can sculpt from a turnaround sheet, as I did for Vinay. I cannot match a trained character artist on faces, fingers or moving cloth.
- **Motion capture.** All movement is written by hand. It can be good, but it will not feel like a studio game.
- **The Gilt King from every side.** There is only one drawing of him. The back would be my interpretation.
- **Paid 3D generation.** Higgsfield has 2.04 credits left. The plan does not depend on it.
- **Real phones.** I can test the layout and touch logic, but speed needs your device. `#record` and `#parts` print the numbers.
- **Cultural review.** The bible asks for Telugu speakers and cultural advisers to check wording and costume (p. 32). That needs people.

## 7. Decisions needed

1. **Drain the tank at the start?** Recommended. It changes the look of the opening view.
2. **Remove the automatic "unlocked" moment**, so the lever is the test? Recommended.
3. **Two moving 3D figures** (Vinay and the Gilt King), with everyone else shown through puppets, echoes, notes and still scenes? Recommended.
4. **The order in section 5**, with the chapter system before character polish?
