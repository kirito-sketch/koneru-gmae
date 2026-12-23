# KONERU • GLB prototypes

These twelve coloured meshes use metres, glTF 2.0, +Y up and no external textures. See props-preview.png for an actual Blender render and data/props.json for names, dimensions in use, triangle counts and levels. Models are prototypes for placement and interaction. Author final finishes, collision, effects, sound, animation timing and save logic in the project. The painted concept sheets show the intended finish.

## Three.js example

Serve the unpacked directory over HTTP. This example assumes the game's import map includes three/addons/ and a module in the unpacked directory. Use the same Three.js version as the game. Load assets when entering the relevant scene.

```js
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { makeControls } from './source/prop-motion.mjs'

const loader = new GLTFLoader()
const { scene: sluice } = await loader.loadAsync(new URL('./glb/sluice.glb', import.meta.url).href)
chapterRoot.add(sluice)
const lift = makeControls(sluice, 'sluice')
lift(0)  // closed
lift(1)  // open. Animate an eased fraction between these values in the existing update loop.
```

Bind once, before restoring a saved state. Call setters with absolute progress. A quarter-turn on elbow is 1. Consecutive turns use 2, 3, 4. Mirror spans -1 to 1. The wheel takes 0 to 1 for one revolution. The bucket moves down with 0 to 1. Animate the rope end separately when lowering it. The staff grip is its own node origin. Reset the node's local position when parenting it to a hand socket.

For the raft, move its collision proxy and visible mesh together. Keep the pot fill, channel surface, mirror image and journal UI separate. Match the channel sections end to end at 2 m intervals. Reuse the same geometry on long runs. Keep explicit resource ownership when cloning and releasing a level.

## Regenerate the meshes

The included Blender 4.3 scripts clear the active file. Run only in a fresh background process from this package root. They overwrite the exported assets and preview. Work on a copy.

```
blender -b -t 4 -P source/props.py
blender -b -t 4 -P source/preview.py
```

The preview script reimports every GLB. Node names, vertex colour presence and geometry are checked during generation and import. The supplied interaction helper was checked against the exported node names and transforms with Three.js r180. Full gameplay integration and mobile profiling are still needed.
