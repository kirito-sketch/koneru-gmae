# Performance budget for the campaign

Targets from the brief: desktop 60 frames a second, phones 30, Low near 150,000 visible triangles and 100 draw calls, first download under 10 MB compressed.

## What has been measured for Level 1

Drawn by the real game at 1280 x 720. Triangles include the moving shadows, which draw nearby people twice.

| View | Low: calls | Low: triangles | High: calls | High: triangles |
| --- | ---: | ---: | ---: | ---: |
| Arrival | 65 | LOWA | 70 | HIGHA |
| At the well | 58 | LOWB | 63 | HIGHB |
| In the lane | 43 | LOWC | 47 | HIGHC |
| Last house, looking back | 96 | LOWD | 102 | HIGHD |
| Raghava's room | 47 | LOWE | 49 | HIGHE |
| *Stepwell Court, for comparison* | | | *127* | *274,569* |

- **Draw calls meet the Low target everywhere.**
- **Triangles on Low miss it in two views** by about 10 percent. Kerbs and rubble walls are a quarter of the village (52,000). They are built stone by stone; a coarser set for Low is the next saving.

| | |
| --- | --- |
| Own files for the first load, compressed | DOWNLOAD |
| Three.js and cannon-es from the network | about 0.35 MB more |
| Of that, the village | 1.8 MB: people 0.8, leaves 0.4, loading picture 0.2, the rest 0.4 |
| Graphics memory after three visits | 83 shapes, 56 pictures, the same each time |
| Drawn without any graphics chip, compared with the court | SOFT |

The leak check found nine small pictures left behind per visit (the villagers' bones). Fixed, and now a test.

## On a real graphics chip

Apple M4, Chrome, window 1654 x 947 at 2x, High, through the private preview. The game played Level 1 by itself (`#measure`).

| | Middle | 95% | Longest | Over 25 ms |
| --- | ---: | ---: | ---: | ---: |
| Title | 16.7 ms | 17.6 | 18 | 0 |
| Bus arrives | 16.7 | 17.6 | 18 | 0 |
| Walk to the well | 16.7 | 17.6 | 18 | 0 |
| Talking | 16.7 | 17.6 | 18 | 0 |
| Carrying, lane | 16.7 | 17.6 | 18 | 0 |
| Running back | 16.7 | 17.6 | 49 | 1 |
| Raghava's room | 16.7 | 17.6 | 18 | 0 |
| Looking round | 16.7 | 17.6 | 18 | 0 |
| **All 4,357 frames** | **16.7** | **17.6** | **49** | **1** |

- **Desktop target met on this Mac: 60 frames a second.** The one slow frame is most likely the search for a path across the whole village after a click.
- The game chose a render scale of 1.22 by itself. Game logic takes 0.28 ms a frame.
- Script memory 46 MB at the title, 49 MB after the run.
- First visit ready after 17.9 s, second visit in under 5 s. The first wait is download and preparing about 66 shaders. Worth reducing: fewer shader variants is the first thing to try.

## What has not been measured

- **Any phone.** Open the preview with `#measure` at the end of the address, hold still for about a minute and a half, and send a screenshot of the table. No claim of 30 frames a second is made until then.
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

- Villagers are sculpted at 7,000 triangles and bystanders at 2,600, not film quality.
- No baked bounce light in the village. The sky lights the shade evenly. Baking it, as in the court, would add about 0.5 MB and is worth trying after the look is approved.
- The window in Raghava's room shows one still view of the village, drawn when he walks in.
