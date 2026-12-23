# Performance budget

## Baseline

### Speed, Apple M4 laptop, 1654 x 947 window, High

| | Result |
| --- | ---: |
| One frame, court (`#parts`) | 6.6 ms |
| Limit for 60 frames a second | 16.7 ms |
| Slow frames in a scripted minute (`#record`) | 0 |
| Longest gap | 19 ms |
| Render scale chosen by the game | 1.22 |

These were measured on version `a0d709d`. The game code has not changed since, only documents.

**Not measured: any phone or mid-range laptop.** This is the largest unknown in the plan. Please run `#record` and `#parts` on a phone before Phase 1 ends.

### What is drawn, by view

Counted at 1280 x 720, all passes included.

| View | Draw calls | Triangles |
| --- | ---: | ---: |
| Arrival | 107 | 416,500 |
| Shrine | 82 | 360,400 |
| Gate and lever | 100 | 410,300 |
| Pillars | 127 | 424,200 |
| Hall | 91 | 367,500 |
| After the river returns | 127 | 424,200 |

### Where the triangles are

| Part | Triangles |
| --- | ---: |
| Stone | 193,300 |
| Ground | 64,200 |
| Plants | 47,500 |
| Vinay | 26,000 |
| Banyan | 19,300 |
| Lilies and lotus | 16,500 |
| Pots | 12,700 |
| Everything else | about 58,000 |

### First visit download

About **5.7 MB** including three.js and cannon-es, estimated from compressed file sizes.

| Group | Size |
| --- | ---: |
| Surface textures | 3.6 MB |
| Baked light | 0.5 MB |
| three.js and cannon-es | 0.5 MB |
| Vinay | 0.4 MB |
| Plants and carvings | 0.5 MB |
| Code, interface, fonts | 0.2 MB |

Shared textures take about 82 MB of graphics memory, which matters on phones.

## Targets

| | High | Medium | Low (phone fallback) |
| --- | ---: | ---: | ---: |
| Frame time, 95th percentile | 16.7 ms | 16.7 ms | 33.3 ms |
| Draw calls | 150 | 130 | 100 |
| Triangles | 450,000 | 300,000 | 150,000 |
| Screen density cap | 1.6 | 1.6 | 1.25 |
| Moving loose pieces | 12 | 12 | 8 |

On the M4, no view should go above 11 ms. That leaves room for slower machines.

**The Low target is not met today.** Low only reduces resolution and light shafts, and still draws about 420,000 triangles. A real Low tier needs:

1. Ground from 64,000 to about 6,000 triangles
2. Plain blocks in place of bevelled ones beyond arm's reach
3. A 9,000 triangle Vinay
4. Fewer plants and lily petals

The ground change helps every tier and has no visible cost.

## Download budget

| | Budget |
| --- | ---: |
| Court, first visit | 6.5 MB, hard limit 10 MB |
| Story pass alone | +250 KB |
| Forest | +1.5 MB |
| Sembaneri | +2.5 MB |
| Staff and Gilt King | +0.5 MB, hard limit 2 MB |

Shrinking the two grass textures (1.5 MB together) pays for most of the forest.

## Biggest risks

| Risk | Why | Answer |
| --- | --- | --- |
| Phones are unmeasured | The stone shader and full-screen effects are heavy on small chips | Measure early, then build the Low tier |
| Water in Sembaneri | A whole street of reflective water covers more of the screen than any court view | One surface, reflections off on Low, level animated in three stages |
| Forest leaves | Many overlapping see-through leaves are slow on phones | Solid cores with few leaf cards, still foliage on Low |
| Memory growing between chapters | Nothing is disposed of today | Chapter contract, and a three-visit test |
| Freezes when something new appears | Each new material must be prepared. This caused earlier freezes of up to 167 ms | Prepare everything behind the loading screen, including the effigy after the choice |
| Load time for three chapters | Each needs its own light data and shadow drawing | Load on entry only |

## If a frame runs late

Reduce in this order: particles and render resolution, distant plants, reflections, live shadows.

Never reduce: baked light, the attack warning, pillar faces, text contrast, input response.

## Routine

Run `#record` and `#parts` before and after each step, on the same machine and window size, and add the result here. A step is not finished if any phase shows a frame over 25 ms on the M4.

| Date | Version | Machine | Frame | Slow frames | Notes |
| --- | --- | --- | ---: | ---: | --- |
| 2026-12-23 | `a0d709d` | Apple M4 | 6.6 ms | 0 | Baseline |
