# Velaneri

Used in Levels 1, 2, 3 and 15. The primary reference is `koneru/new/home.png`; Level 15 is `new/return.png`.

## Scale

The painting's perspective was measured from Vinay (1.8 m) and rebuilt in metres. All positions live in one file, `src/chapters/village/plan.js`.

| | |
| --- | --- |
| Arrival view | Eye at (0, 1.92, 14.2), looking at (0, 1.67, 7), 35 degree lens. `MARK` in the code. Level 15 must use the same one |
| Vinay at arrival | (-2.35, 0, 7.05), facing north |
| Road | 4.7 m wide, curving north-west |
| Dry channel | 0.84 m bed, stone kerbs 0.26 m high, bed 0.18 m below the road, five slab bridges |
| Well | Platform 5.2 m across and 0.58 m high. One step on the road side |
| Raghava's house | 7.2 by 5.0 m, blue door at the top of three steps, 5 m from the well |
| Last house | About 40 m along the lane, about 30 seconds with a pot |
| Walkable area | About 40 by 60 m, closed by the field wall, hedges and a soft edge |

## Layout

Bus stop and road to the west, the neem and the well in the middle, Raghava's house on the right of the well, tea stall behind, the lane running south-east beside the channel to the last house. The player can see the blue door, the well and the queue from the first second, so the goal needs no arrow.

## Surfaces

Painted by `tools/village/paint.py`: clay tiles with a normal map, limewash with peeling and its normal map, one leaf sheet (neem, palmyra, bougainvillea, stubble, grass, weeds, thatch, bananas, the white floor-line on the red dado) and one tree sheet. Shaders add dirt rising from the ground, faded paint on the doors, and the mix of road, verge and field earth.

## Light

Late morning in a dry May. Sun high from the right and slightly ahead, so shade falls towards the player and the neem throws broken light over the well and road. Haze blue with distance, warm near the horizon. Indoors the sun is off: light from the window, the door and the lamp.

## Raghava's room

A separate small room in the same chapter, entered through a short fade. Desk, notebook, his photograph, maps, leaf books, lamp, bookcase, cartons ready to go, the chair with his towel. The view in the window is the real village, drawn once from where the window is.

## Later changes to the same place

| Level | Change |
| --- | --- |
| 2 | Bucket, rope and three cuts behind it. Fields west of the road open up |
| 3 | Dusk light. The room at night, the lamp, the cloth for the shadow play |
| 15 | Water in the channel, green verges, fuller neem, people back, the pot at the ring filled |

`uLife` and the ground shader already support drying and greening, as in the court.
