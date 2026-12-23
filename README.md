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

## Credits

Built with [three.js](https://threejs.org) and [cannon-es](https://github.com/pmndrs/cannon-es), both MIT. Fonts: Caesar Dressing, Macondo, Akaya Telivigala and Noto Sans, under the SIL Open Font License (`assets/fonts/OFL.txt`).

The kingdom and the river's story are invented. Stepped temple tanks, palm leaf books, the yali and tholu bommalata puppet theatre are real.
