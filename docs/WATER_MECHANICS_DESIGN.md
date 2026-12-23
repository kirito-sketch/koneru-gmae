# Water

Nothing here is built for the campaign yet, except the dry channel. This is the plan, so that Level 2 starts from a decision instead of an experiment.

## Principle

Water is a **network with rules**, not a simulation. Every pool, channel and gate is a node with a level. Each frame the levels move towards where the rules send them. The same input always gives the same result, so puzzles can be tested, saved and reset.

```
source -> channel -> gate -> pool -> outlet
node: { level, min, max, area }     link: { from, to, width, open 0..1, sill }
flow = width * open * max(0, from.level - max(to.level, sill))
```

Rules for every puzzle: water only runs downhill, a closed gate holds, what goes in comes out, and it settles within a few seconds. A wrong setting drains back. Nothing can be left unsolvable.

## What exists

| | Where | Reuse |
| --- | --- | --- |
| Water surface with depth, foam, ripples | `src/water.js` | Pools, tank, cistern |
| Rising tank, greening land | Court | Levels 5, 6, 15 |
| Water sound that follows the flow | `src/sound.js`, `src/foley.js` | Everywhere |
| Dry channel, 40 m | Village | Fill it for Levels 2 and 15 |
| GLB channel, sluice, elbow, wheel, raft, mirror | `koneru/glb` | Levels 2 to 14 |

## What is needed

| Part | First level | Notes |
| --- | --- | --- |
| Channel surface with a moving front | 2 | A strip along a line. A front travels and wets the bed behind it. One draw call a channel |
| The network itself | 2, small | About 150 lines, no drawing, tested on its own |
| Sluice gate | 2 | Lifts 0 to 0.57 m. The rack sound exists |
| Wet earth and stone | 2 | The court's shader already does this |
| Floating raft | 6 | Follows a pool level. One box collider |
| Turning elbow | 7 | Quarter turns, saved as a number |
| Counterweight | 8 | Two linked levels |
| Balancing outlets | 14 | The network with three goals |

## Building up

Level 2 teaches one rule (water stops where the channel is broken). Level 6 adds height. Level 7 adds direction. Level 8 adds weight. Level 14 asks for all of them. The river, lotus and yali puzzle stays in the court only.

## Cost

Channel strips: one draw call and under 1,000 triangles each. Pools: the existing surface. Only the open level's network runs.
