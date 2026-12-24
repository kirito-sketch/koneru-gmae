<h1 align="center">KONERU &nbsp;·&nbsp; కోనేరు</h1>

<p align="center">
  <strong>The Forgotten Waters</strong><br>
  A short, single-player 3D adventure in your browser.
</p>

<p align="center">
  <a href="#play-locally">Play locally</a> &nbsp; · &nbsp;
  <a href="#controls">Controls</a> &nbsp; · &nbsp;
  <a href="#art-and-story">Art and story</a> &nbsp; · &nbsp;
  <a href="#inside-the-game">Inside the game</a>
</p>

![Concept art of the river goddess reflected in the water of the stepped temple tank](docs/koneru/reference/locations/nerali-at-the-tank.png)

<p align="center"><em>“Build me a house with steps,” she said, “and I will stay.”</em></p>

For a hundred years, no well in the kingdom ran dry. Then the king carved his own name over the river’s. By morning she was gone, and nobody remembered what to call her.

The steps are still there. The tank below them is dry.

Explore a ruined South Indian temple court beneath a banyan tree. Climb to the old hall and touch the one pool that still holds water. What you see there might help you turn three carved pillars, pull the brass lever and bring the river home. Three palm-leaf pages tell the rest of the story, if you can find them.

## Play locally

With [Node.js](https://nodejs.org/) and Git installed, run these commands in a terminal.

```sh
git clone https://github.com/kirito-sketch/koneru-gmae.git
cd koneru-gmae
npx serve .
```

Open the local address printed in the terminal and choose **New Journey**. The game runs without a build step. Use the server because the browser loads JavaScript modules over HTTP. The first load needs an internet connection for three.js and cannon-es.

| Choose your path | How clues work |
| --- | --- |
| **Wanderer** | Get hints when you need them and see what each stone depicts. |
| **Seeker** | Read the carvings and follow the clues without extra hints. |

Progress is saved in the browser. Choose **Continue** on the same device, browser and local address to return. Under **Options** you can adjust sound, narration (English, Telugu or off), graphics and camera motion. Saves from earlier versions still load.

## Controls

| Action | Keyboard and mouse |
| --- | --- |
| Walk | Click the ground, use the arrow keys or press <kbd>W</kbd> <kbd>A</kbd> <kbd>S</kbd> <kbd>D</kbd> |
| Run / jump | Hold <kbd>Shift</kbd> while moving / press <kbd>Space</kbd> |
| Look / zoom | Drag / scroll |
| Interact | Click an object or press <kbd>E</kbd> nearby |
| Throw a stone | Click the water |
| Journal / pause | <kbd>I</kbd> / <kbd>Esc</kbd> |

**On a touchscreen**, tap the ground or use the stick to move. Drag to look around, pinch to zoom and tap an object or its prompt to interact.

## Art and story

**Playable today** · Explore the Stepwell Court, watch the narrated shadow play, find three optional manuscripts and solve the pillar puzzle. Stay to explore after the river returns.

**Level 1 prototype** · The game now opens in Velaneri: the bus leaves, Lakshmi Amma has two pots, and grandfather's door is blue. See the [campaign plan](docs/CAMPAIGN_DEVELOPMENT_PLAN.md). The Stepwell Court is on the title screen and at `#court`.

**Campaign 2.1** · Vinay carries an empty pot to the last house in Velaneri. In Level 3, Lakshmi Amma tells how a king crossed the world in search of water, only to find the spring above his own village. The split rock in her story guides Vinay to the court in Level 5. The campaign spans 15 planned levels. Levels 1 to 3 can be played as one journey: [Level 2](docs/LEVEL_02_THE_LAST_WELL.md), [Level 3](docs/LEVEL_03_A_STORY_NOBODY_REMEMBERS.md).

[English narration](docs/koneru/audio/KONERU-The-Last-House.mp3) · [Script](docs/koneru/audio/Script.txt) · [Puppet storyboard](docs/CINEMATIC_STORYBOARD.md) · [2.1 update ZIP](docs/koneru/KONERU-English-Story-2.1.zip)

[Read the illustrated game bible](docs/KONERU-Game-Bible.pdf) · [Browse the art and models](docs/koneru/) · [Development handoff](docs/koneru/CLAUDE-HANDOFF.md)

![Concept painting of Vinay arriving in the village beside the dry channel](docs/koneru/new/home.png)

<details>
<summary><strong>Explore the five acts and production materials</strong> · Story and puzzle spoilers</summary>

The puppet performance draws on the leather shadow theatre of Andhra, *tholu bommalata*. The kingdom and river are fictional. In the expanded story, Lakshmi Amma shares the tale in the village courtyard.

![Four additional painted puppets for the river’s departure, the king’s middle age and the pot handoff](docs/koneru/new/puppet.png)

| Material | Contents |
| --- | --- |
| [Illustrated bible](docs/KONERU-Game-Bible.pdf) · [Text edition](docs/koneru/CAMPAIGN.md) | 41 pages covering the five acts, characters and puzzle solutions |
| [Levels](docs/koneru/data/levels.json) · [Dialogue](docs/koneru/data/lines.json) | 15 level briefs across six environment groups |
| [New paintings](docs/koneru/new/) · [Original art](docs/koneru/reference/) | 37 visual references with [page numbers and checksums](docs/koneru/manifest.json) |
| [3D previews](docs/koneru/props-preview.png) · [GLB files](docs/koneru/glb/) | 12 prototype props with [usage notes](docs/koneru/PROPS.md) and [source files](docs/koneru/source/) |

The running game uses [assets/](assets/). Design references and new prototype models live in documentation until integrated. Validate the campaign pack with `python3 docs/koneru/verify.py`.

</details>

## Inside the game

The court is built in JavaScript, stone by stone. Bounced sunlight is calculated in advance, while the moving shadows and water respond as you play. The browser synthesizes the birds, drums and a bamboo flute in raga Mohana. [Recorded sounds](assets/audio/README.md) bring the footsteps, bells and flowing water to life. A single 319 KiB audio file loads after a player gesture with sound enabled. If the file is unavailable, the procedural effects take over. The narration is one 407 KiB file per language and loads only when the opening plays.

<details>
<summary><strong>Find your way around the source</strong></summary>

| Area | Files |
| --- | --- |
| Menus, panels and lettering | [index.html](index.html) · [style.css](style.css) · [ui.js](src/ui.js) |
| Start-up and moving between chapters | [main.js](src/main.js) · [files.js](src/files.js) |
| Renderer, quality and clean-up | [engine.js](src/engine.js) |
| The list of chapters | [chapters/index.js](src/chapters/index.js) |
| Level 1, the village | [village.js](src/chapters/village.js) · [village/](src/chapters/village/) |
| People and conversations | [people.js](src/people.js) · [talk.js](src/talk.js) |
| Current court puzzle, building, ending and light | [court.js](src/chapters/court.js) · [court/](src/chapters/court/) |
| Vinay: control, model, movement | [player.js](src/player.js) · [hero.js](src/hero.js) · [hero-mesh.js](src/hero-mesh.js) · [vinay/](src/vinay/) |
| Controls and camera | [input.js](src/input.js) · [camera.js](src/camera.js) |
| Floors, walls and path finding | [world.js](src/world.js) |
| Every line of story text | [text.js](src/text.js) |
| Shadow-puppet opening and narration | [opening.js](src/opening.js) · [story.js](src/story.js) · [theatre/](src/theatre/) · [voice.js](src/voice.js) |
| Review pages for animation | [review/](src/review/) |
| Saves, including older ones | [save.js](src/save.js) |
| Stonework, materials, sky | [masonry.js](src/masonry.js) · [kit.js](src/kit.js) · [air.js](src/air.js) |
| Ripples, refraction and reflections | [water.js](src/water.js) |
| Shadows, light shafts, bloom and colour | [shadow.js](src/shadow.js) · [post.js](src/post.js) |
| Leaving out stone nobody can see | [seen.js](src/seen.js) |
| Pots, stones, crates, bells and splashes | [physics.js](src/physics.js) |
| Sound and music | [sound.js](src/sound.js) · [foley.js](src/foley.js) |
| Frame timing and effect costs | [bench.js](src/bench.js) |

How the animation works is in the [animation system](docs/ANIMATION_SYSTEM.md) and [character rigs](docs/CHARACTER_RIG.md). Villagers and dialogue are in [people and dialogue](docs/NPC_AND_DIALOGUE_ARCHITECTURE.md). How to add a chapter is in the [architecture notes](docs/TECHNICAL_ARCHITECTURE.md#adding-a-chapter).

</details>

<details>
<summary><strong>Profile the browser build</strong></summary>

The game targets 60 fps. It measures frame times while loading, picks a starting resolution and can reduce it during play. Static shadows are cached. Moving objects update separately, and soft effects run at a lower resolution.

Append a fragment to the local game URL to start a diagnostic run.

| Fragment | Test |
| --- | --- |
| `#intro` | Watch the opening scene by scene and frame by frame, with skeletons, timing marks and the first version for comparison. |
| `#animations` | Watch every movement Vinay has from any side, step through it, compare it with the first version, or drive him around a test floor. |
| `#look` | The visual benchmark. Stand in one place and switch between the released picture (A), fixed resolution (B), new ground (C) and new art (D), piece by piece. Its progress is separate from your journey. See `docs/GRAPHICS_AUDIT.md`. |
| `#legend` | Watch The Last House, the English puppet performance of Level 3, beat by beat or as the game plays it. |
| `#court` | Open the first prototype, the Stepwell Court on its own, with its own save. |
| `#measure` | Levels 1, 2 and 3 play themselves for about four minutes, then show what it cost on this device. Works on phones. |
| `#measure-load` | Show where the time went between opening the address and being ready. Open it twice to compare a first and a second visit. |
| `#record` | Run two scripted minutes of play, ending included, and list slow frames with the action taking place. |
| `#parts` | Measure the cost of individual effects on the current device. |
| `#rooms` | Add a bare test yard to the Chapters list, to test moving between places. Progress is not saved. |

An earlier project benchmark on an Apple M4 at 1654 × 947 recorded a change from 18.4 ms to 6.6 ms per frame. Use a fresh run on the target device when comparing changes. These pages never touch your saved game. The latest numbers are in the [performance budget](docs/PERFORMANCE_BUDGET.md).

</details>

<details>
<summary><strong>Rebuild the lighting and art</strong></summary>

After moving walls or trees, rerun [the light baker](tools/bake/bake.py). It opens the game in a headless browser, exports the scene geometry, traces indirect light and writes `assets/light_*.png`.

The baker needs Playwright, NumPy, SciPy, OpenCV and GCC. Pass the directory containing `node_modules/` with `three@0.180.0` and `cannon-es@0.20.0`.

```sh
python3 tools/bake/bake.py /path/to/dependency-folder
```

Then rerun [the hidden-face finder](tools/cull/cull.py), always last. It looks at the court from every place the camera can reach and writes `assets/seen.json`. If the geometry has changed since, the game notices and draws everything.

```sh
python3 tools/cull/cull.py /path/to/dependency-folder 3200
```

The art scripts in `tools/art/` use four source sheets in `tools/art/sheets/` named `hero.png`, `props.png`, `plants.png` and `ruins.png`. Run the scripts from `tools/art/`. `rig.py` adds Vinay's skeleton and can be run alone. The shadow puppets are cut by [their own tools](tools/puppets/), and the painted title has its [logo tools](tools/logo/).

</details>

<details>
<summary><strong>Deploy a static copy</strong></summary>

- **Vercel** — Import the repository, select **Other** as the framework preset and leave the build command empty.
- **GitHub Pages** — Under **Settings → Pages**, choose **Deploy from a branch**, then select **main** and **/(root)**.

</details>

## Credits

Built with [three.js](https://threejs.org/) and [cannon-es](https://github.com/pmndrs/cannon-es), both MIT licensed. The lettering uses Macondo, Noto Sans, Caesar Dressing and Akaya Telivigala under the [SIL Open Font License](assets/fonts/OFL.txt).
