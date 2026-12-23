# Koneru (కోనేరు)

A small playable adventure in the browser. A river used to live in this temple court. Find out why she left, and bring her home.

You guide an explorer through a ruined South Indian stepwell court, read the carvings, turn three pillars, pull a brass lever and watch the water come back.

## Run it

There is no build step. Any static server works:

```
npx serve .
```

Then open the address it prints. Opening `index.html` straight from the folder will not work, because browsers block modules loaded from `file://`.

## Put it online

**Vercel:** import this repository, choose "Other" as the framework, leave the build command empty and deploy.
**GitHub Pages:** Settings, Pages, deploy from the `main` branch, root folder.

## Controls

| | |
|---|---|
| Walk | Click the ground, or W A S D |
| Run, jump | Shift, Space |
| Use | E, or click the object |
| Journal, pause | I, Esc |
| Look, zoom | Drag, scroll |
| Throw a stone | Click the water |

On a phone, use the stick or tap the ground.

## What is where

| File | What it does |
|---|---|
| `index.html`, `style.css` | Menus, panels and lettering |
| `src/main.js` | Loading, menus, controls, camera, puzzle |
| `src/story.js` | The opening, told with leather shadow puppets |
| `src/place.js` | The court: stone, vines, trees, valley, and where you can walk |
| `src/kit.js` | Shared materials, including stone, moss, wet edges and bounce light |
| `src/water.js` | Ripple simulation, refraction and traced reflections |
| `src/shadow.js` | Sun shadows, still and moving |
| `src/post.js` | Contact shade, light shafts, bloom, soft focus, colour |
| `src/physics.js` | Pots, stones, crates, bells, splashes |
| `src/hero.js`, `src/hero-mesh.js` | The explorer and how he moves |
| `src/sound.js` | All sound, made in code |

## How the light works

Sunlight is live, with a shadow map. Bounced light is ray traced ahead of time: `tools/bake/bake.py` opens the game, exports about 700,000 triangles, traces rays through them and stores the result in `assets/light_*.png`. Run it again after moving walls or trees:

```
python3 tools/bake/bake.py <folder that contains node_modules with three@0.180.0 and cannon-es@0.20.0>
```

`tools/art` holds the scripts that sculpted the explorer and lifted the carvings and plants from the concept sheets. To run them, put the four sheets in `tools/art/sheets` as `hero.png`, `props.png`, `plants.png` and `ruins.png`, and run them from inside `tools/art`.

## Keeping it smooth

The target is 60 frames a second with room to spare. While loading, the game times itself on the visitor's machine and picks a resolution it can hold, then steps down further if frames start dropping. Two hidden pages help when changing things:

- add `#record` to the address to run a scripted minute of play and list every slow frame
- add `#parts` to see what each effect costs on that machine

On an Apple M4 at 1654 x 947, a frame went from 18.4 ms to 6.6 ms. The rules that got it there: shadows of things that never move are drawn once (`src/shadow.js`), only what moves is redrawn, soft effects are worked out small, no live SVG filters in the interface, and everything is prepared behind the loading screen.

## Credits

Built with [three.js](https://threejs.org) and [cannon-es](https://github.com/pmndrs/cannon-es), both MIT. Fonts: Macondo and Noto Sans, plus Caesar Dressing and Akaya Telivigala for the painted logo (`tools/logo`), all under the SIL Open Font License (`assets/fonts/OFL.txt`).

The kingdom and the river's story are invented. Stepped temple tanks, palm leaf books, the yali and tholu bommalata puppet theatre are real.
