# Campaign asset tracker

References are under `docs/koneru/`. Triangles for existing things are counted or closely estimated from the game; for missing things they are budgets. No paid service was used for anything here, and none is planned.

Production methods: **Sculpt** is `tools/village/people.py`. **Paint** is `tools/village/paint.py`. **Code** is geometry built by the level. **GLB** is one of the twelve supplied prototypes.

## People

| Asset | Reference | Level | Exists | How it is made | Triangles | Textures | Movement | Reused | Status |
| --- | --- | --- | --- | --- | ---: | --- | --- | --- | --- |
| Vinay | characters/vinay-p | all | Yes | Lofted from the sheet, `tools/vinay/build.py` | 11,936, far 1,652 | vinay.webp | 28 bones, full set, two-handed work | all levels | Rebuilt. Waiting for review |
| Lakshmi Amma | npcs/lakshmi…, new/portraits | 1 2 3 15 | Yes | Sculpted, one view | 7,000 | one sheet | stand, look, bend, walk, carry, lower, kneel, light a lamp, sit | bystanders | Done |
| Suri | npcs/lakshmi…, new/portraits | 1 2 15 | Yes | Sculpted, one view | 7,000 | one sheet | stand, look, coil and tie rope | bystanders | Done. One drawing, so his profile is the weakest view |
| Kavya | characters/kavya, new/portraits | 1 2 3 4 5 11 15 | Yes | Sculpted, three views | 7,000 | body + own head sheet | stand, look, point, walk | all levels | Done. Head rebuilt from her front and side drawing |
| Bystanders (6) | as above | 1 2 3 15 | Yes | Lighter shape, other colours | 2,600 each | shared | sit, breathe, look | all village levels | Done, first version |
| Raghava | characters/raghava | 11 | Photograph only | Sculpt | 7,000 | one sheet | sit, knock | 1 | Missing |
| Nerali | characters/nerali | 5 to 15 | Puppet and reflection | Sculpt, water skin | 9,000 | one sheet | full set, wet hair | all later levels | Missing |
| Aadhirai, Kandan | characters/… | 7 9 10 | Puppet (Aadhirai) | Sculpt or puppet | 7,000 | one each | memory scenes | 7 9 10 | Missing |
| Nitya, Mahesh | npcs/lakshmi… | 11 | No | Sculpt, one view | 2,600 | one each | stand | 11 | Missing |
| Dev, Varadan, Veyaran, Gilt King | antagonists/… | 4 10 11 12 | Puppet (king) | Sculpt | 7,000 | one each | per level |  | Missing |
| Ila, Maran, Senan, gate attendant | npcs/ila… | 10 | No | Lighter shape | 2,600 | one each | stand | 10 | Missing |

## Velaneri

| Asset | Reference | Level | Exists | How it is made | Triangles | Textures | Movement | Reused | Status |
| --- | --- | --- | --- | --- | ---: | --- | --- | --- | --- |
| Ground, road, yard, fields | new/home | 1 2 3 15 | Yes | Code + painted mix | 10,100 | shared earth |  | 4 | Done, first version |
| Dry channel | new/home, new/kit | 1 2 15 | Yes | Built stone by stone. GLB channel used for scale | 51,800 with walls and plinths | shared stone |  | 4 7 14 | Done, first version |
| Houses (10) | new/home, new/kit | 1 2 3 15 | Yes | Code: plinth, limewash, dado, tiled roof | 30,000 for all ten | tile, wash + normals | door | 10 (other finish) | Done, first version. Doors open by fade only |
| Tea stall | new/home, new/kit | 1 2 15 | Yes | Code | 6,000 | shared |  |  | Done, first version |
| Well | new/home, new/kit, GLB | 1 2 15 | Yes | GLB, new plaster and frame colours | 1,404 + platform | wash | bucket node ready |  | Done, first version. Rope wheel detail to do |
| Neem | new/home | 1 2 3 15 | Yes | Trunk and limbs in code, painted leaf cards | 12,700 | leaf sheet | wind | 4 | Done, first version |
| Palms, bougainvillea, grass, stubble | new/home | 1 2 15 | Yes | Painted cards | 3,600 | leaf sheet | wind | 4 | Done, first version |
| Distant trees, hedges | new/home | 1 2 4 15 | Yes | Painted cards that turn to the viewer | 1,000 | tree sheet |  | 4 8 | Done, first version |
| Granite hills | new/home | 1 2 4 15 | Yes | Code | 12,000 | shared noise |  | 4 8 | Done, first version |
| Bus | new/home, new/kit | 1 | Yes | Code | 3,300 | colour only | wheels, dust |  | Done, first version |
| Water pots, milk cans | new/kit, GLB | 1 6 14 15 | Yes | GLB pot, colour variants. Pale seam on hers | 600 each | colour only | carried | all pot scenes | Done, first version |
| Raghava’s room | new/desk | 1 3 | Yes | Code + GLB journal | 10,400 | shared | lamp flicker | 3 | Done. Darkens with the evening in Level 3 |
| Power poles and wires | new/home | 1 2 15 | Yes | Code | 900 |  |  |  | Done, first version |
| Loading picture | new/home | 1 | Yes | Painting at 1280 px, 192 KB |  | one | slow drift |  | Done |

## Supplied GLB prototypes not used yet

| Asset | Reference | Level | Exists | How it is made | Triangles | Textures | Movement | Reused | Status |
| --- | --- | --- | --- | --- | ---: | --- | --- | --- | --- |
| Sluice | GLB, mechanisms | 2 6 8 13 14 | Prototype | GLB + finish + collider | 452 | shared stone | lift 0 to 0.57 m |  | Not used yet |
| Elbow | GLB | 7 12 | Prototype | same | 696 |  | quarter turns |  | Not used yet |
| Wheel | GLB | 8 11 13 | Prototype | same | 352 |  | turn |  | Not used yet |
| Waystone | GLB | 4 7 9 | Prototype | same | 288 |  |  |  | Not used yet |
| Mirror | GLB | 9 | Prototype | same | 372 | reflection | tilt |  | Not used yet |
| Staff | GLB | 12 | Prototype | same | 768 |  | hand |  | Not used yet |
| Sun seal | GLB | 5 12 13 | Prototype | same | 608 |  |  |  | Not used yet |
| Raft | GLB | 6 | Prototype | same | 248 |  | floats |  | Not used yet |

## Places and props by level

| Asset | Reference | Level | Exists | How it is made | Triangles | Textures | Movement | Reused | Status |
| --- | --- | --- | --- | --- | ---: | --- | --- | --- | --- |
| Stone fork, feeder, marker, three cuts | new/kit, bible 8 | 2 | Yes | Code | 6,400 | shared | water front, weeds, gate, board |  | Done. The fields are still the ones of Level 1 |
| Rope, knots, coil, turning wheel | new/kit | 2 | Yes | Code, wheel cut from the well GLB | 900 |  | hauling | 8 | Done |
| Rubbing | bible 8 | 2 | Yes | Drawn by code | 0 (interface) | none | rub by dragging or pressing | 3 11 | Done |
| Raghava's survey | new/desk, Codex's prototype | 3 | Yes | Drawn by code from `village/plan.js`, `survey/map.js` | 0 (interface), 144 on the desk | none | rubbing slides, pins, turns; line and ring ink themselves | 4 11 | Done |
| Survey roll, on his bag or in his hand | new/desk | 3 | Yes | Code | 400 | colour only | follows the bag | 4 | Done |
| Brass lamp, flames | new/puppet | 3 | Yes | Code; the flame has the theatre's shape | 1,300 | none | carried, flickers | 4 11 | Done |
| Cloth on its line | new/puppet | 3 | Yes | Code | 1,000 | none | moves a little |  | Done |
| Door lamps, lit windows, lantern | new/home | 3 | Yes | Code, one mesh each | 1,900 | none | come on one by one | 15 | Done |
| Puppet film | [Storyboard](CINEMATIC_STORYBOARD.md), new/legend, new/puppet, puppets/… | 3 | Yes | Canvas, `src/theatre/house.js` | 0 | puppet sheets | 10 beats | `playLastHouse()` | Done. Plays at the lamp, controls in `survey/tale.js` |
| Girl, sage, praying king and spring | [new/legend.png](koneru/new/legend.png) | 3 | Yes | `tools/puppets/legend.py` | 0 | legend.webp, 341 KB | 20 jointed pieces | 4 landmark | Cut, hidden parts painted in, pinned |
| Upland path, forest, streambed | new/camp, new/jungle | 4 7 | No | Height field, painted trees | 120,000 | new forest sheet | wind | 7 | Missing |
| Survey camp | new/camp | 4 | No | Code | 12,000 | cloth |  | 11 | Missing |
| Stepwell court | locations/stepwell-court | 5 6 | Yes | Code, baked light | 274,000 in view | own | pillars, water | 6 | Done. Low quality needs trimming |
| Lower cistern | new/under | 6 | No | Court stone kit | 90,000 | shared | water levels |  | Missing |
| Bell landing | new/jungle | 7 | Bell | Court kit + forest | 100,000 | shared | bell |  | Missing |
| Gorge, bridge, aqueduct | new/gorge | 8 | No | Height field + stone kit | 130,000 | shared | counterweight | 9 | Missing |
| Mirror court, falls | new/echo | 9 | No | Stone kit | 110,000 | shared | mirrors, falls |  | Missing |
| Potter’s street | new/town | 10 | No | Village house kit, ruined | 120,000 | shared |  | 11 | Missing |
| The breach, dig | new/dig | 11 | No | Same street, changed | 110,000 | shared |  |  | Missing |
| Guard chamber, headworks | new/engine, new/mechanisms | 12 13 | No | Stone kit + GLB machines | 120,000 | bronze | machines | 13 14 | Missing |
| Dividing bowl | new/last | 14 | No | Stone kit | 60,000 | shared | outlets |  | Missing |
| Restored village | new/return | 15 | Base exists | Water, greenery, people | as Level 1 + 15,000 | green mix | water |  | Missing |

## Sound

| Asset | Reference | Level | Exists | How it is made | Triangles | Textures | Movement | Reused | Status |
| --- | --- | --- | --- | --- | ---: | --- | --- | --- | --- |
| Footsteps, clay, wood, stone, water, birds |  | all | Yes | Public domain recordings + browser synthesis |  |  |  | all | Done |
| Bus engine |  | 1 | Yes | Browser synthesis |  |  |  |  | Done, first version |
| Village ambience: leaves, crows, bicycle, rope, clay |  | 1 2 15 | Yes | Made in the browser, no recordings, nothing to credit |  |  |  |  | Done, with captions. Voices and a radio not planned until there are recordings |
| The Last House · English | [Voice and captions](koneru/audio/), [cues](koneru/data/scene-cues.json) | 3 | Supplied | MP3, WAV master and WebVTT | | | 96.8 s | | Synchronised in the preview, fetched only when it plays. Existing English and Telugu tracks stay with #court |

## The twelve GLB files

All were loaded and measured in Three.js. They are in metres with y up, coloured by vertex, without textures or colliders. Pot, well and journal are in the game, repacked by `tools/village/props.mjs` into one 91 KB file, so no glTF loader ships. The channel model fits a straight 2 m run; the painted channel curves, so the village builds its own to the same section.
