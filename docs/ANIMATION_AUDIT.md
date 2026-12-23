# Animation audit

What was wrong with the opening and with Vinay's movement, why, and what replaced it. "Before" is the approved version on `main` (`375be5b`). Both versions can be watched side by side at `#intro` (Version: Before) and `#animations` (Version: Side by side).

## The opening

### What was visible

- Nerali and the boy king slid and bobbed. Nothing looked like weight on a foot.
- The boy faced away from the woman he was meant to notice, and a cushion hid his waist.
- Hair and arms looked stuck on. One arm moved, everything else was a flat picture.
- Small figures stood far apart in an empty frame.

### Why

| Cause | Detail |
| --- | --- |
| One picture per puppet | Each figure was a single cutout with one loose arm or head. No hips, knees, elbows or second arm existed to animate |
| No overlap at the joints | The cut stopped at the edge of the paint, so any larger turn would have opened a gap |
| Legs drawn as lines | The walking legs were strokes, not leather, and were not tied to distance travelled |
| Sine waves for acting | Bobbing, breathing and swaying ran on constant sines. Nothing started, held or stopped |
| No link to the voice | Poses were spread evenly over each scene, not placed on the words |

### What replaced it

Scenes 1 and 2 are rebuilt with jointed puppets, planted steps and timing placed on the narration. See [CHARACTER_RIG.md](CHARACTER_RIG.md), [ANIMATION_SYSTEM.md](ANIMATION_SYSTEM.md) and [CINEMATIC_STORYBOARD.md](CINEMATIC_STORYBOARD.md). **Scenes 3 to 6 are still the first version.**

## Vinay

### What was visible

- "Walking" looked like a jog. His boots skated over the floor and sank into it.
- He started and stopped at once, and turned on the spot like a chess piece.
- On steps his boots cut through the stone. Against a wall he kept running on the spot.

### Why

| Cause | Measured |
| --- | --- |
| Walking speed was inside the run blend | The run began to mix in at 2.7 m/s. Keys walked at 3.9, so a "walk" was already 71% run. Click-to-walk used 6.0 |
| Legs were posed forwards from the hip with sine waves | No boot was ever fixed to a spot. It slid 0.57 m for every metre walked and 0.36 m running |
| Hip height was a formula, not a result of the legs | Soles sank 3.9 to 4.8 cm on flat ground, up to 15 cm on steps |
| Animation followed the wished speed | A wall stopped the body, not the legs |
| Direction changed instantly | The body snapped to the new heading, so there was no momentum to show |
| 17 bones | No separate head, collar bones, toes or fingers. Shoulders creased, boots bent in the middle, the head turned with the neck |

### What was measured after

`python3 tests/animation.py <folder with node_modules>` prints these on every run.

| | Before | After |
| --- | ---: | ---: |
| Boot slide per metre, walk | 0.565 m | 0.010 m |
| Boot slide per metre, run | 0.360 m | 0.004 m |
| Boot slide per metre, turning round | 0.547 m | 0.016 m |
| Boot slide per metre, up steps | 0.916 m | 0.017 m |
| Sole below flat ground | 3.9 to 4.8 cm | 0 |
| Sole below a step | 15 cm | 3 cm, for a few frames going up |
| Steps taken against a wall | keeps running | stops |

### Options considered

| Option | Verdict |
| --- | --- |
| Keep forward posing, tune the numbers | Cannot stop sliding: nothing ties a boot to the floor |
| Recorded clips with `AnimationMixer` | Needs clips made or bought for this exact body, a download for each, and still slides and floats on steps without foot solving on top |
| Clips plus full-body solver library | New dependency, more weight, no clear gain at this camera distance |
| **Authored key poses plus planted boots and leg solving** | Chosen. No download, no dependency, about 0.02 ms a frame, works on any ground |

## What stays weak

- **The model.** Seen from the side his face is flat, the hair has no volume and the satchel picture is stretched. The paint is projected from four drawings, so the areas between them smear. It matters in close-ups, not at game distance. Part of the full character polish.
- **Interactions.** Kneel, touch, pick up, push, lever and tap now have planted feet and hands that reach a point, but they are not acted and do not follow the exact object. They belong to the interaction stage.
- **Nerali is painted from the side only**, so she cannot turn towards the viewer without new artwork.
