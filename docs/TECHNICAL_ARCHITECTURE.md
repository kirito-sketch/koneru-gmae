# Technical architecture

Keeps the stack: JavaScript modules, three.js 0.180, cannon-es 0.20, WebGL 2, Web Audio, no build step, static hosting. No new dependencies are planned.

## How it works now

The engine and the chapters are separate since step 2 of the plan. Shared parts are built once and last the whole visit. A chapter is built when it is entered and thrown away when it is left.

```
src/
  main.js        start-up, moving between chapters, frame loop
  engine.js      renderer, sun, effects, picture quality, clean-up of a chapter
  files.js       downloads: shared pictures once, a chapter's own files with the chapter
  world.js       floors, walls and path finding, one object per chapter
  player.js      Vinay in the world: paths, prompts
  vinay/         how he moves: body.js, gaits.js, motion.js, solve.js
  theatre/       the rebuilt shadow-puppet scenes
  review/        #intro and #animations, loaded only when asked for
  camera.js      following, staged shots
  input.js       keys, pointer, stick. Listeners are added once
  ui.js          messages, panels, options, journal
  opening.js     puppet opening and the notebook page
  masonry.js     walls, floors, stairs, columns, guardians, carved panels
  air.js         sky, birds, drifting seeds
  save.js        versioned save, older saves, storage check
  hero.js  story.js  sound.js  foley.js  voice.js  text.js  kit.js
  water.js  shadow.js  post.js  physics.js  seen.js  bench.js
  chapters/
    index.js     the list of chapters, their files and what each one saves
    court.js     Chapter 1: puzzle, clues, journal, per-frame logic
    court/       place.js (the building), ending.js, mood.js
    yard.js      a bare test yard, only with #rooms
```

### Adding a chapter

1. Add an entry to `chapters/index.js`: `id`, `name`, `load`, `files`, `fresh`, `clean`, `status`, `finished`
2. Write `chapters/<id>.js`, which exports `world` (path grid, floor heights, shaded ground, water) and `build(ctx)`
3. `build` receives `G` (everything shared), `root` (add all objects here), `world`, `files`, `tick` (loading text) and `later` (a timer that dies with the chapter)
4. It returns:

| Needed | What it is |
| --- | --- |
| `phys`, `things`, `moving` | Loose objects, what can be used, and what casts a moving shadow |
| `start`, `title`, `view`, `looks` | Where he begins, the menu view, how the camera follows, and views to prepare while loading |
| `reset()`, `restore()` | Put the place back to its first state, then apply the save |
| `resume()`, `welcome(first)` | Take over the camera if a scene was left half way, and the first words |
| `goal()`, `journal(add, signs)` | Objective line and journal entries |
| `before(dt)`, `step(dt, t)` | Each frame, before and after Vinay moves |
| `thin(on, share)`, `settle(whole)`, `leave()` | Lower detail, final trimming, clean-up beyond `root` |
| `film`, `next`, `filming`, `sketch`, `near`, `showAll` | Optional: own camera, cards, opening view, foreground leaves, hidden effects to prepare |

Rules that keep chapters apart: never add to the scene directly, never use a bare `setTimeout`, never add a listener on `window`, and put any shared shader value that the chapter changes in the `neutral()` list in `kit.js`.

Tank area, bed height, ripple area, shore, the spread of green, still-shadow area and light grid are now set by each chapter. They used to be written into the shaders.

### Changing chapter

1. Fade to the loading screen and stop the frame loop
2. Download the next chapter's code and files. If that fails, he stays where he was and the game says so
3. Remove the old chapter: timers, sounds, objects, pictures, ripples
4. Build the new one, draw its still shadows and prepare its shaders
5. Measure speed again, since each place has its own cost
6. Fade in where he last stood in that chapter

### Tested

- 23 views and states of the court, from the title to the evening, are pixel-identical to the approved Phase 1 build with the same random seed
- Four round trips between the court and the test yard: objects, textures, shader programs, page elements and listeners return to the same count every time. JavaScript memory levels off near 42 MB
- Leaving during a hall memory: none of its words arrive in the next place
- A failed download, a reload inside another chapter, playing a finished chapter again, and New Journey from another chapter

## Save format

```js
{ v: 2, mode: 'wander' | 'seek', chapter: 'court', at: [x, y, z],
  spots: { court: [x, y, z] },   // where he stood in chapters he has left
  court:     { opened, leaves: [0, 0, 0], hall, shrine, turn: [3, 3, 1], pulls, done, named },
  forest:    { turn: [0, 0, 0], done, map, rubbing, bell, sketch },
  sembaneri: { records, gate, echo, copied, sent, done, pot } }
```

- Same storage key as today. A save without `v` is read as version 1 and converted
- An old save with aligned pillars and no lever pull keeps its pillar positions
- Pillar values and list lengths are checked before use. Bad values fall back to the start of that chapter
- Saves happen on discoveries, settled turns and completion, plus position every few seconds
- If storage is blocked, the game runs for the session and the menu says so
- "New Journey" warns before replacing a save
- Progress for a chapter this version does not know is carried along untouched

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

He is posed by code, not by recorded clips: planted boots, solved legs and hand-keyed poses. See [ANIMATION_SYSTEM.md](ANIMATION_SYSTEM.md).

| Needed | Approach |
| --- | --- |
| Holding a staff | A second, closed right hand, because his hands have one curl bone each, not separate fingers. The staff attaches to the hand bone |
| Strike, side-step, hurt | Three short poses with clear start, contact and return |
| Kneel, examine, tap on wood | Kneel pose with the feet planted on the ground height below |

## Checks to automate

- All 64 pillar settings: exactly one opens the gate, and only by the lever
- All 64 forest settings: exactly one reaches the last house. Tested on paper already, and it is true
- Double-pulling the lever plays the ending once
- Skip the opening, miss every leaf, solve directly: the name and its meaning still appear
- Reload during the ending: the wet court and the name are offered again
- Enter and leave each chapter three times: geometry, texture and listener counts stay level
- No console errors or missing files
