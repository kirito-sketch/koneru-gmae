# Performance budget for the campaign

Targets from the brief: desktop 60 frames a second, phones 30, Low near 150,000 visible triangles and 100 draw calls, first download under 10 MB compressed.

## Levels 1 to 3, before and after Level 3

*Before* is commit `ff7b3b2`, Levels 1 and 2. *Now* is the integrated campaign, drawn by the real game at 1280 x 720 from the same places. The later hours are Level 3's.

| View | Low before: calls, triangles | Low, late afternoon | Low, after dark | High before | High, late afternoon | High, after dark |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Arrival | 91, 132,193 | 96, 134,991 | 94, 131,321 | 96, 177,517 | 102, 182,915 | 96, 174,041 |
| At the well | 70, 84,909 | 71, 80,285 | 69, 73,745 | 75, 118,033 | 75, 110,809 | 71, 104,265 |
| In the lane | 48, 62,037 | 60, 74,431 | 59, 74,891 | 52, 87,929 | 64, 100,323 | 61, 100,779 |
| Last house, looking back | 98, 134,984 | 93, 127,561 | 93, 128,867 | 104, 182,908 | 99, 175,485 | 95, 171,587 |
| Raghava's room | 51, 44,919 | 55, 45,019 | 54, 45,479 | 53, 49,053 | 57, 49,153 | 56, 49,613 |
| The stone fork | 85, 103,357 | 97, 117,729 | 95, 114,059 | 90, 145,190 | 102, 159,562 | 97, 153,288 |
| The courtyard (new) | | 55, 70,068 | 54, 70,528 | | 59, 90,973 | 56, 91,429 |

**Every Low view stays under 150,000 triangles and 100 draw calls.** The afternoon counts were taken before the unlit lamps and windows were hidden by day, which saves two or three more calls.

**On a real graphics chip**, Apple M4, Chrome, 1654 x 947 at 2x, High, scale 1.22, through the private preview, `#measure`:

| | Before, Levels 1 and 2 | Now, Levels 1 to 3 |
| --- | ---: | ---: |
| Frames | 4,351 | 8,598 |
| Middle, 95% | 16.7 ms, 18.1 ms | 16.7 ms, 18.1 ms |
| Over 25 ms | 1 | 4 |
| Longest | 67 ms, on the way into Level 2 | 300 ms, on the way into Level 3, behind its card |
| Into Level 2 | 2.0 s | 1.2 s |
| Game logic a frame | 0.27 ms | 0.19 ms |
| Script memory at the title, at the end | 56 MB, 49 MB | 47 MB, 49 MB |

The other three slow frames: 50 ms once while running in Level 1, 150 ms when the survey is unrolled for the first time, and one more on the way into Level 3. Dusk, the lamp, the shadow play and the walk after dark had none. "Lifting the pot" recorded no frames in this run because the window was covered for a moment.

| Loading | Before | Now |
| --- | ---: | ---: |
| First load, own files | 5.3 MB | 5.3 MB |
| Fetched for Level 3 | | 0.1 MB of code. No new pictures or models |
| Fetched when he sits down by the lamp, and not before | | 2.2 MB: recording, puppets, captions, theatre code |
| Mac, second visit | 1.4 s | 1.9 s, of which 0.7 s waiting for the host's first byte |
| Mac, first opening after the preview was updated | 2.9 to 4.1 s | **17.5 s**, of which 13.3 s for page and scripts although only 0.8 MB came over the network |

The slow first opening came right after the update and did not repeat. I have one measurement of it and no explanation beyond the host still preparing the new files, so it stays on the list of open points.

Ten trips between Levels 2 and 3, and hearing the story four times, leave the same number of shapes, pictures, programs, colliders and page elements behind as the second time.

# Levels 1 and 2, as measured before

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

- **Any phone.** Open the preview with `#measure` at the end of the address, hold still for about four minutes, and send a screenshot of the table. No claim of 30 frames a second is made until then.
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
