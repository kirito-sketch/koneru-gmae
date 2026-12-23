# Animation system

No new dependency, no recorded clips, no downloads. Two small systems share one set of timing tools (`src/theatre/timeline.js`).

## Puppets, `src/theatre/`

A scene is a pure function of time: ask for second 14.9 and the same picture comes back, however fast the computer is. That is why it can be scrubbed, filmed and kept with the voice.

| File | Job |
| --- | --- |
| `timeline.js` | `track` eases through hand-set keys without overshoot. `footfalls` moves a foot only between its planted spots. `sway` lets hair and cloth lag behind the body |
| `rig.js` | Poses the pieces, keeps joints within limits, solves an arm or leg to reach a point |
| `promise.js` | Scenes 1 and 2: every pose, step, blink and camera key, in seconds of the English recording |
| `stage.js`, `props.js` | Cloth, lamp, shadows, throne, columns |

The Telugu recording runs at a different pace. `CUES` pairs the same moments in both recordings and the scene is stretched between them, so gestures land on the words in either language. Reduced Motion removes camera moves, flicker and parallax and keeps the acting.

## Vinay, `src/vinay/`

| File | Job |
| --- | --- |
| `body.js` | Where he is. Speed, momentum, turning, walls, jumping. No drawing |
| `gaits.js` | Hand-keyed poses for walk, run and idle: hips, spine, arms and the roll of the boot |
| `solve.js` | Bends a leg or arm so its end reaches a point |
| `motion.js` | Plants the boots and builds the pose on top of them |

Each frame:

1. `body.js` moves him.
2. `motion.js` looks at how far he **really** moved. That drives the stride, so a wall stops his legs.
3. A planted boot stays at its spot in the world. When its time is up it lifts and travels to the next foothold: where his hips will be, on the ground that is really there. If a boot would hang over a stair edge, the foothold slides to where it fits.
4. The hips can only be as high as the planted legs are long.
5. The legs are solved to the boots. Heel strike rolls over the heel, push-off rolls over the ball and bends the toes.
6. Spine, arms and head come from the authored keys. The head stays level and turns first.
7. A boot that touches down calls `hero.step`. That is the only source of step sounds and dust.

Sudden changes (a stop, a turn, a landing) never snap: the boot or arm keeps its place and the difference fades out in about a tenth to a quarter of a second.

### Pace

| | Before | Now |
| --- | ---: | ---: |
| Walk | 3.9 m/s | 1.9 m/s |
| Run (Shift, stick pushed fully, or a click more than 4.5 m away) | 6.2 m/s, clicks 6.0 | 4.8 m/s |
| Steps, walking / running | the same as flat ground | 0.95 / 1.9 m/s, one tread at a time |
| Time to reach 90% of walk / run | under 0.2 s | 0.26 / 0.61 s |
| Stop from walk / run | about 0.2 s | 0.26 / 0.53 s |

All of these are four numbers in `body.js`.

## Review pages

`#intro` and `#animations` load only when asked for, never load the game, and never read or write a save or an option. `#animations` plays the same `body.js` and `motion.js` as the game; a clip there is a list of instructions to him, not a recording. The old skeleton and code are kept in `src/review/` for comparison only.

## Tests

`python3 tests/animation.py <folder with node_modules>` checks boots that slide or sink, feet that stop at a wall, one sound per landing, the same result at 24, 60 and 144 frames a second, response time, limb length, knees, sudden jumps, and that normal play never loads review files. Numbers do not judge acting. Watch the pages for that.
