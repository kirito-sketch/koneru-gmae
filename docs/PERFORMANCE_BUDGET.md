# Performance budget

## After the animation prototype

Apple M4, 1654 x 891 window, High, through the hosted preview. `#record`, two minutes, opening and ending included.

| | Before | After |
| --- | ---: | ---: |
| Slow frames, over 25 ms | 0 | 0 |
| Longest gap | 18 ms | 18 ms |
| Render scale chosen by the game | 1.26 | 1.26 |
| Game logic, a frame | not recorded | 0.05 ms |
| Opening, script time a frame | not recorded | 1.1 ms |
| Court, same view: draw calls and triangles | 127 and 274,569 | 127 and 274,569 |
| Vinay: triangles / bones | 12,500 / 17 | 12,500 / 24 |
| Vinay's movement, a frame (test machine) | not recorded | about 0.02 ms |
| Own files loaded, unpacked (excluding narration) | 4.36 MB | 4.66 MB |

- **The opening is heavier to draw.** Without a graphics chip, one frame of scenes 1 and 2 takes about 35 ms, against 13 ms for the old version. On the Mac it holds 60 frames a second. A weak phone could notice it. **Phones are still not measured.** Both review pages now show frames per second, so `#intro` on a phone gives the answer.
- The extra 0.3 MB is mostly the two new puppet pictures. The old sheet is still loaded for scenes 3 to 6.
- `#intro` and `#animations` add nothing to normal play. A test checks this.
- Never put a `modulepreload` before the import map in `index.html`. In Chrome it held the start back by more than a minute.

## After Phase 1

Apple M4, 1654 x 891 window, High, through the hosted preview.

| | Before | After Phase 1 |
| --- | ---: | ---: |
| One frame, court (`#parts`) | 6.6 ms at scale 1.22 | 6.6 ms at scale 1.26, and 5.8 ms at 1.06 in a second run |
| Slow frames, over 25 ms (`#record`) | 0 in one minute | 0 in two minutes, including the whole ending |
| Longest gap | 19 ms | 18 ms |
| Triangles, High | 360,400 to 424,200 | 229,300 to 271,600 |
| Triangles, Low | the same as High | 158,300 to 195,300 |
| First visit, own files | 5.5 MB | 5.0 MB with sound and one narration |

The game scale is picked while loading and differs a little from run to run, so compare frame times together with their scale.

| View, 1280 x 720 | Before | High | Low | Draw calls, High / Low |
| --- | ---: | ---: | ---: | ---: |
| Arrival | 416,500 | 266,700 | 192,600 | 97 / 95 |
| Shrine | 360,400 | 229,300 | 158,300 | 90 / 88 |
| Gate and lever | 410,300 | 264,500 | 187,700 | 99 / 97 |
| Pillars | 424,200 | 271,600 | 195,300 | 123 / 121 |
| Hall | 367,500 | 241,400 | 167,400 | 98 / 96 |

Counted in the dry court. After the river returns, High adds up to 5 draw calls and almost no triangles.

What changed:

1. Faces that no playable camera can see are left out (`tools/cull/cull.py`). Stone went from 142,700 to 108,400 faces, the banyan from 19,300 to 10,600.
2. Stone is split into areas, so what is behind the camera is skipped.
3. Vinay has 12,500 triangles, down from 26,000. Flat ground has fewer cuts.
4. Low uses plain blocks and draws the worn joints in the shader instead.
5. Everything is sent to the graphics chip while loading. Before this, the first wide evening view caused a 66 ms stutter.

**Low is still above its 150,000 target.** The rest is mostly plants, pots and carved figures. Cutting those is visible, so it should wait for phone numbers. **Phones are still not measured.**


## Baseline, before Phase 1

### Speed, Apple M4 laptop, 1654 x 947 window, High

| | Result |
| --- | ---: |
| One frame, court (`#parts`) | 6.6 ms |
| Limit for 60 frames a second | 16.7 ms |
| Slow frames in a scripted minute (`#record`) | 0 |
| Longest gap | 19 ms |
| Render scale chosen by the game | 1.22 |

These were measured on version `a0d709d`. The game code has not changed since, only documents.

**Not measured: any phone or mid-range laptop.** This is the largest unknown in the plan. Please run `#record` and `#parts` on a phone.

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

**The Low triangle target is not met yet.** See the top of this page. The original list, of which 1 to 3 are done in part:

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
| 2026-12-23 | Phase 1, first run | Apple M4 | 6.6 ms | 2 | 66 ms stutter as evening fell |
| 2026-12-23 | Phase 1, final | Apple M4 | 5.8 ms | 0 | Stutter fixed. Scale 1.06 in `#parts`, 1.26 in `#record` |
