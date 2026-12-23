# Performance budget for the campaign

Targets from the brief: desktop 60 frames a second, phones 30, Low near 150,000 visible triangles and 100 draw calls, first download under 10 MB compressed.

## Low and High, before and after

Drawn by the real game at 1280 x 720. Triangles include the moving shadows, which draw nearby people twice. *Before* is commit `69e287d`, the first village prototype.

| View | Low before: calls, triangles | Low now | High before | High now |
| --- | ---: | ---: | ---: | ---: |
| Arrival | 65, **173,221** | 91, **132,193** | 70, 179,945 | 96, 177,517 |
| At the well | 58, 147,531 | 70, 84,909 | 63, 154,255 | 75, 118,033 |
| In the lane | 43, 130,755 | 48, 62,037 | 47, 134,879 | 52, 87,929 |
| Last house, looking back | 96, **176,031** | 98, **134,984** | 102, 185,355 | 104, 182,908 |
| Raghava's room | 47, 48,291 | 51, 44,919 | 49, 52,411 | 53, 49,053 |
| The stone fork (Level 2) | | 85, 103,357 | | 90, 145,190 |

**Every Low view is now under 150,000 triangles and 100 draw calls**, with Level 2 and the fuller Vinay added. What made the difference:

- Kerbs, plinths and rubble walls were a quarter of the village. On Low each stone loses the 32 slivers of its worn edge and the shader draws the joint instead, the way the court already does it. Faces and hands are untouched.
- Stonework and roofs are split into areas, so what is behind the camera is skipped. Undersides that lie on the ground are dropped. This helps High too.
- The flock far off was 26 draw calls. It is one now.

| | |
| --- | --- |
| Own files for the first load | 5.3 MB, plus about 0.5 MB of Three.js and cannon-es |
| New in it | Vinay 0.5 MB, Kavya's head 0.1 MB. The old Vinay, the shadow theatre's code and the tale are not in it |
| Fetched for Level 2 | 0.1 MB of code. No new pictures |
| Fetched for The Last House, only when played | 2.2 MB: recording 1.6, puppets 0.5, captions |
| Graphics memory after ten trips between Levels 1 and 2 | The same as after the second |

## Loading

`#measure-load` shows where the time goes. The wait was almost entirely one file leading to the next: page, code, more code, pictures, then Vinay, then the villagers. `index.html` now asks for all of it at once. `tools/startup.py` writes that list and the tests check it.

**Emulated networks**, same machine, empty browser store against a second visit. "Last file" is when the last needed file has arrived; drawing is left out because this machine has no graphics chip.

| Network | Before: first visit | Now: first visit | Before: second visit | Now: second visit |
| --- | ---: | ---: | ---: | ---: |
| 20 Mbit/s, 60 ms | 4.9 s | **3.5 s** | 1.0 s | **0.2 s** |
| 9 Mbit/s, 150 ms | 9.7 s | **7.7 s** | 0.9 s | **0.2 s** |

**The hosted preview on the Mac** (Apple M4, Chrome):

| | Ready after |
| --- | ---: |
| Prototype, first visit ever | 17.9 s |
| This version before the change, a third of the files already in the browser | 11.6 s |
| After the change, a similar share, then half of them, already in the browser | **4.1 s, 2.9 s** |
| Second visit before, now | 2.1 s, **1.4 s** |

A completely empty first visit of the new version has not been measured on the Mac, because its browser had already kept part of the files. Shaders take 0.1 to 0.2 s there, building the village 0.1 to 0.2 s, so nothing but the network is left to gain.

## On a real graphics chip

Apple M4, Chrome, window 1654 x 947 at 2x, High, scale 1.22, through the private preview. The game played Levels 1 and 2 by itself (`#measure`).

| | Middle | 95% | Longest | Over 25 ms |
| --- | ---: | ---: | ---: | ---: |
| Title, bus, well, talking | 16.7 ms | 18.2 | 19 | 0 |
| Lifting and carrying the pot | 16.7 | 18.0 | 19 | 0 |
| Running back, the room, looking round | 16.7 | 18.3 | 19 | 0 |
| On to The Last Well, in 2.0 s | 16.7 | 18.4 | 67 | 1 |
| At the stone fork | 16.7 | 17.9 | 19 | 0 |
| The water runs | 16.7 | 18.1 | 19 | 0 |
| **All 4,351 frames** | **16.7** | **18.1** | **67** | **1** |

- **Desktop target met on this Mac: 60 frames a second through both levels.** The one slow frame is the change of level, behind its card.
- "Setting it down" recorded no frames in this run: the browser window was covered at that moment and stopped drawing.
- Game logic 0.27 ms a frame. Script memory 56 MB at the title, 49 MB after the run.

## What has not been measured

- **Any phone.** Open the preview with `#measure` at the end of the address, hold still for about two minutes, and send a screenshot of the table. No claim of 30 frames a second is made until then.
- Any other computer.

## Budgets for the next levels

| | Low | High |
| --- | ---: | ---: |
| Visible triangles | 150,000 | 260,000 |
| Draw calls | 100 | 130 |
| Full villagers in view | 3 | 6 |
| Lighter villagers in view | 5 | 10 |
| Files of one level | 3 MB | 3 MB |
| Pictures of one level | 12 MB on the chip | 30 MB |

## Rules

1. One level at a time. Its code, files, shapes, pictures and skeletons go when it goes. The test counts them.
2. No reference painting loads at startup, except the one small loading picture of the level being opened.
3. Resting people cast a shadow that is drawn once. Only those who move are redrawn.
4. People far from the camera are not updated.
5. Trees beyond 40 m are single cards that face the viewer.
6. The bar on the loading screen counts files that have arrived. It never pretends.

## Compromises made

- On Low the kerbs have straight edges, and distant trees, grass and two bystanders are missing.
- Villagers are sculpted at 7,000 triangles and bystanders at 2,600, not film quality.
- No baked bounce light in the village. The sky lights the shade evenly. Baking it, as in the court, would add about 0.5 MB and is worth trying after the look is approved.
- The window in Raghava's room shows one still view of the village, drawn when he walks in.
