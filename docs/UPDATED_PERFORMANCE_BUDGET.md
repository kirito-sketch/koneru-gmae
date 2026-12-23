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

## What has not been measured

- **Frame rate on a real graphics chip.** Chrome on the Mac was not reachable while this was built. The page is ready: open the preview with `#measure` at the end of the address. It plays the level by itself for about a minute and a half and shows a table.
- **Any phone.** Same page, same table.

No claim of 60 or 30 frames a second is made for the village until one of those tables exists.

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
