# Technical architecture

Keeps the stack: JavaScript modules, three.js 0.180, cannon-es 0.20, WebGL 2, Web Audio, no build step, static hosting. No new dependencies are planned.

## How it works now

| Module | Role | Limits for a second place |
| --- | --- | --- |
| `main.js` | Loading, menus, story text, saves, input, path finding, camera, puzzle, frame loop | Everything shares one scope. Input listeners are never removed |
| `place.js` | Builds the court | Exports one shared set of floors and walls. Puzzle and scenery are mixed |
| `kit.js` | Materials, stone shader, builder | The wet-stone shader has the court's pool edges written into it |
| `water.js` | Ripples, refraction, reflection | One fixed pool area and outline |
| `shadow.js` | Still and moving shadows | Still map is sized and centred for the court |
| `physics.js` | Pots, stones, bells, dust | Placement and pool shape are written in. No way to dispose of it |
| `post.js` | Contact shade, light shafts, bloom, final colour | Reusable as it is |
| `hero.js` | Vinay | Reusable. No finger bones and no held object |
| `story.js` | Puppet theatre | Timing and scenes are one block |
| `sound.js` | All sound | Reusable. Needs a way to stop a chapter's sounds |

Path finding uses a fixed 80 by 80 grid placed over the court.

## Proposed structure

```
src/
  main.js          start-up and chapter switching only
  engine.js        renderer, quality, frame loop
  world.js         floors, walls, path finding (one object per chapter)
  input.js         keys, pointer, stick, touch buttons
  camera.js        follow, shots, limits
  hero.js          Vinay, movements, held staff
  ui.js            prompts, panels, journal, objective
  cards.js         story cards the player advances
  save.js          versioned save, migration, storage check
  text/en.js       every line of story text
  kit.js place.js water.js shadow.js post.js physics.js sound.js story.js
  chapters/
    court.js  forest.js  sembaneri.js
  effigy.js        the Gilt King, loaded only when chosen
assets/
  shared/  court/  forest/  sembaneri/
```

`place.js` keeps the masonry and planting functions. The court's own layout moves to `chapters/court.js`.

### Chapter contract

```js
export default {
  id: 'forest',
  assets: [...],                 // fetched on entry
  async build(ctx) {},           // returns world, things, water, shadow bounds, light grid
  start(state) {},               // place Vinay, restore progress
  step(dt, t) {},
  dispose() {}                   // geometry, textures, bodies, listeners, sound nodes
}
```

Shared for the whole visit: renderer, materials, shared textures, Vinay, sound, interface. Everything else belongs to the chapter and leaves with it.

Values now written into shaders become inputs set by each chapter: pool outline and level, ripple area, still-shadow area and light grid bounds.

### Changing chapter

1. Save, fade out, stop the frame loop
2. Dispose of the old chapter and check that memory counts return to the starting level
3. Load, build, draw the still shadows, prepare shaders behind the loading screen
4. Measure speed again, since each place has its own cost
5. Fade in at the checkpoint

## Save format

```js
{ v: 2, mode: 'wander' | 'seek', chapter: 'court', at: [x, y, z],
  court:     { opened, leaves: [0, 0, 0], hall, shrine, turn: [3, 3, 1], pulls, done, named },
  forest:    { turn: [0, 0, 0], done, map, rubbing, bell, sketch },
  sembaneri: { records, gate, echo, copied, sent, done, pot } }
```

- Same storage key as today. A save without `v` is read as version 1 and converted
- An old save with aligned pillars and no lever pull keeps its pillar positions
- Pillar values and list lengths are checked before use. Bad values fall back to the start of that chapter
- Saves happen on discoveries, settled turns and completion, plus position every few seconds
- If storage is blocked, the game runs for the session and the menu says so
- "New Journey" asks before replacing a save, which it does not do today

## The court puzzle

- Pillars stay free until the lever is pulled
- `pull()` ignores presses while a stone is moving or after success. It reads the three faces in fixed gate order, left to right
- Wrong: a short wooden sound, a small movement, faces stay as they are, and the pull is counted for Wanderer hints
- Right: completion is saved once, then the gate, water, lotuses and cards play. The cards never wait on the animation

## Water in the court

The lower pools need to start empty. The water level is already an input to the stone shader, so it can rise. Work needed: let water, buoyancy, thrown stones and lily pads follow that level, dress the bed with damp marks and dried pads, and fill in stages when the gate opens. The light bake leaves water out, so it does not need to be redone for this.

Before the river returns, thrown stones will knock on dry stone. Ripples arrive with the river.

## Combat

One opponent, one place, no physics and no navigation.

```
wait -> warn (1.2 s) -> sweep (0.3 s) -> open (2.0 s) -> rest -> warn
                                         three hits -> yield
```

| Part | Design |
| --- | --- |
| Effigy | Fixed on its plinth. One jointed arm, three fingers, a chest sun that tilts. Poses are blended, not simulated |
| Aim | Locks when the warning starts |
| Hit test | One angle and distance check, once per sweep |
| Player | F to strike, Q to step aside. Both keys are free today. The strike lands only in range while the sun is loose |
| Health | Three marks. A hit costs one, returns Vinay to safe footing and protects him for one second |
| Pins | Each hit removes one for this attempt. Three hits open the passage |
| Defeat | Back to the choice with full health and all clues. The player can change route |
| Touch | Two large buttons, shown only here |
| Suspended | Thrown stones and other prompts |
| Clear warning | Raised arm, floor outline and drum together, so it never depends on colour or sound alone |

The carving route uses the same stone-turning code and the same final call, `release()`. Either route sets one saved flag, so the story after the gate cannot differ.

`effigy.js` and its art load only when the player takes the staff. The still figure used on the carving route comes with the chapter.

## Vinay's movements

He is posed by code, not by recorded clips, so new movements are new blended poses.

| Needed | Approach |
| --- | --- |
| Holding a staff | A second, closed right hand, because his hands have no finger bones. The staff attaches to the hand bone |
| Strike, side-step, hurt | Three short poses with clear start, contact and return |
| Kneel, examine, tap on wood | Kneel pose with the feet planted on the ground height below |
| Better start, stop and turn | Weight shift and a planted foot |

## Checks to automate

- All 64 pillar settings: exactly one opens the gate, and only by the lever
- All 64 forest settings: exactly one reaches the last house. Tested on paper already, and it is true
- Double-pulling the lever plays the ending once
- Skip the opening, miss every leaf, solve directly: the name and its meaning still appear
- Reload during the ending: the wet court and the name are offered again
- Enter and leave each chapter three times: geometry, texture and listener counts stay level
- No console errors or missing files
