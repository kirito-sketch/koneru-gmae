# How KONERU's pictures are made

Written after the visual benchmark of 24 December 2026. It covers what worked in `#look`, so that later levels can use the same steps. Nothing here costs money, and nothing here is in normal play yet.

## The method in one paragraph

Carve a heavy shape in Blender, paint it point by point, make a light copy, and bake what the light copy lost into two pictures (colour with shade, and normals). Place many light copies by hand-written rules in the game. Trace the bounce light once with our own path tracer and store it as a small grid. Paint masks from the level plan, so wear appears where people really walk. Look at the running game, compare it with the painting, fix the largest difference, repeat.

## Tools

| Tool | Version | Licence | Cost | Used for |
|---|---|---|---|---|
| Blender as a Python module (`pip install bpy`) | 5.3.1 | GPL. What you make with it is yours | ₹0 | Carving, light copies, unwrapping, Cycles baking |
| numpy, scipy, OpenCV, cairocffi | current | BSD, BSD, Apache 2, BSD | ₹0 | Masks, painted tiles, marks, WebP files |
| `tools/bake/bake.c` | ours | ours | ₹0 | Bounce light grid |
| Playwright with Chrome | as in `tests/` | Apache 2 | ₹0 | Fixed-camera stills and the repeatable walk |

No third-party art is used. Every shape, picture and mark in `assets/look` was made here for KONERU.

## Making the pieces again

Run from `tools/look`. `W` is any working folder, `D` a folder whose `node_modules` holds three 0.180.0 and cannon-es 0.20.0.

```
pip install bpy cairocffi opencv-python-headless scipy
python3 stones.py W     # 12 kerb stones, 2 bridge slabs, light copies      about 2 min
python3 neem.py W       # trunk, limbs, twigs, and where leaves hang        about 25 s
python3 leaves.py W     # two neem sprays, modelled leaflet by leaflet      about 10 s
python3 well.py W       # wall, frame, water pot, clay tile                 about 30 s
python3 ground.py       # wear, loose earth and leaf masks, earth tile      about 10 s
python3 pack.py W       # everything into assets/look
python3 light.py D      # opens #look, exports it, traces the light         about 1 min
python3 view.py W/well.json W/well.npy out.png wall,frame                   # look at a piece alone
```

`light.py` comes last, because it lights whatever the village holds at that moment. Run it again after moving anything large.

## Rules that earned their place

1. **Carve at true size.** A square slab stretched to 1.9 m looked like a plank. Shapes may be scaled by about a third in one direction, no more.
2. **Hide finished pieces while baking the next.** Otherwise they shade each other and the stone comes out almost black.
3. **Shade goes into the colour picture**, at about 60%. One picture less to fetch, and it survives on Low.
4. **Earth climbs what stands in it.** The last 15 cm of every baked surface blends towards the ground colour. This does more for grounding than the screen-space contact pass, and costs nothing.
5. **Trace light honestly, then lift the shade.** The traced answer was right and too dark. `light.py` raises shade to the power .38 and keeps its colour at 55%. The painting keeps shade light and warm, so we do too.
6. **Leaves ignore the light grid**, and brighten when seen against the sun. Inside a crown the grid is nearly black.
7. **Two leaf sprays in five cast shadows.** That is what leaves patches of sun on the ground.
8. **Wear follows the plan.** Bus tracks come from the bus's own path, the footpath from the walk to the queue, leaves from the shade of the tree. No even scatter anywhere.
9. **Few hues, close together.** Five stone colours, four clays, one straw. Variation is in value, not hue.
10. **New detail has its own dice.** `dress.js` never touches the village's random sequence, which is how version A stays identical to the release.
11. **A light copy for Low and for distance**, made from the same picture (62 triangles a stone instead of 190).

## Limits to hold

These are for one view in the village. Change them only with a measurement on real hardware.

| | Released | Benchmark (D) | Limit |
|---|---|---|---|
| Triangles, High | 183,000 | 247,000 | 300,000 |
| Draws | 102 | 120 | 140 |
| New download, as sent | | 1.5 MB | 2 MB a level |
| Largest picture | 2048 x 1024 | 1024 x 1280 | 2048 a side |

## The loop

1. `#look`, stand at one of the six fixed views.
2. Capture. In the workspace: fixed seed, fixed clock, motion reduced.
3. Put it beside `assets/village/load.webp` at the same size.
4. Name the largest difference in one sentence. Fix only that.
5. After two failed tries, change the technique, not the numbers.
6. Every few rounds, watch the 26 second walk for crawling, floating and clipping.
7. `python3 tests/look.py D` before each commit.

## Taking this to a new level

Block out with the current procedural pieces until the level plays well. Then, in this order, because each step changes what the next one needs: ground masks, stone, the one large landmark, roofs, light grid, sky and distance, small marks. Reuse stones, tiles, pots and sprays before making new ones. Each chapter loads only its own light grid and landmark.

---

# Artwork needed from ChatGPT

All of this fits inside your existing ChatGPT subscription. Nothing here should be generated with paid credits. I use these as sources for painted surfaces or as drawings to model from. None is shown in the game as a flat picture of a place.

**For every file:** PNG, the largest size it offers, no text, no signature, no border. Name files as below. Attach `docs/koneru/new/home.png` to each request and begin with: *"Match the painting style, brushwork and colours of the attached picture."*

## 1. Faces and heads (most needed)

The villagers' heads are now the weakest thing on screen. I need flat, evenly lit drawings to paint from. Four files: `head_lakshmi.png`, `head_suri.png`, `head_kavya.png`, `head_vinay.png`. Shape 3:2.

> Character head turnaround sheet for a 3D modeller. One person shown five times in a row at exactly the same size and eye level: front, three-quarter left, left profile, back, three-quarter right. Neutral expression, mouth closed, eyes open looking straight ahead. Completely even flat light, no cast shadows, no rim light. Head and neck to the collarbone only. Plain mid grey background. Painterly stylised realism with soft, clearly shaped features, visible brushwork, not photographic, not cartoon.
> **Lakshmi Amma:** Telugu village woman of about 68, grey hair parted in the middle and tied in a low bun, small red kumkum dot, gold nose stud on both sides, deep smile lines, kind and tired eyes, dark brown skin.
> **Suri:** Telugu man of about 38, short black wavy hair, thick moustache, strong nose, light stubble, sun-darkened brown skin, slightly amused eyes.
> **Kavya:** Telugu woman of about 24, long black hair in one plait over the shoulder, small black bindi, small gold studs, round face, bright alert eyes, medium brown skin.
> **Vinay:** Telugu man of about 27, thick curly black hair, clean shaven, thoughtful eyes, medium brown skin.

## 2. Expressions

`face_lakshmi_moods.png` and the same for Suri and Kavya. Shape 3:2.

> The same person as in the attached head sheet, front view only, six times in a two by three grid at identical size and position: neutral, gentle smile, worried, speaking with mouth half open, eyes closed, surprised. Flat even light, plain mid grey background, same painterly style.

## 3. Surfaces that repeat

Square, four files: `wall_lime.png`, `wood_blue.png`, `earth_red.png`, `cloth_cotton.png`.

> Seamless tileable texture, seen straight on, perfectly flat even light, no shadows from outside the surface, no perspective, no objects. Hand-painted game texture with visible broad brush strokes and quiet areas for the eye to rest. The left edge continues into the right edge and the top into the bottom.
> **wall_lime:** old white limewash on a South Indian village house, warm cream, faint grey rain streaks, a few hairline cracks, two small places where plaster has fallen and mud brick shows.
> **wood_blue:** vertical wooden door planks painted peacock blue many years ago, paint worn to bare wood along edges.
> **earth_red:** dry packed red-brown village earth, soft dabs of lighter dust, very few small pebbles, no cracks, no plants.
> **cloth_cotton:** handwoven off-white cotton with a thin maroon border along the bottom edge.

## 4. Plants on a plain ground

`plants_dry.png`, shape 3:2.

> Sheet of eight separate plant pieces for a game, evenly spaced, not touching, each seen straight from the side, on a flat pure magenta background (#FF00FF). Flat soft light from above. Dry season in Andhra Pradesh: a clump of dry yellow grass, a low thorny weed, a tulasi plant, a young neem shoot, a branch of pink bougainvillea, a palmyra fan leaf, a dead palmyra fan leaf, a tuft of rice stubble. Painterly, dusty muted olive and straw colours, no bright green.

## 5. Skies

Three files, widest shape available: `sky_noon.png`, `sky_dusk.png`, `sky_night.png`.

> Wide painted sky only, no land, no trees, no birds, no sun disc. Horizon exactly at the bottom edge. Painterly game skybox with broad soft brush strokes.
> **noon:** hot dry late morning, dusty cream near the horizon rising to muted blue, a few heaped clouds with warm cream tops and mauve-grey undersides, mostly empty towards the top.
> **dusk:** the same sky after sunset, band of deep orange at the horizon, violet and slate blue above.
> **night:** deep indigo, faint warm haze at the horizon, scattered small stars, one long thin cloud.

## 6. Village marks

`marks.png`, square.

> Sheet of nine separate flat designs for game decals, white or coloured paint on a flat pure magenta background (#FF00FF), seen exactly from above or straight on, not touching. Three different traditional Telugu muggu patterns made of dots and curved lines, one large, two small. A row of turmeric dots with kumkum centres. A pair of small painted footprints. A faded red band with a white zigzag edge. A water stain. A hand print in white lime. A rubbed oval of dust.

Please leave out written signs. Image tools misspell Telugu, so I will set real Telugu text from words you approve.

## 7. Things to model from

`props_stall.png` and `props_house.png`, shape 3:2.

> Model sheet for a 3D artist: six objects, each drawn twice, straight front view and straight side view, same scale, flat light, plain mid grey background, thin clean edges, painterly style.
> **stall:** brass tea kettle on a clay stove, glass jars of biscuits, stack of small tea glasses, wooden bench, hanging bunch of bananas, old bicycle.
> **house:** string cot, woven winnowing tray, stack of firewood, brass water pot, clay grain jar, hurricane lantern.

## 8. The village restored

`restored_home.png`, shape 16:9. I need this before Level 15, not now.

> The same place, same camera and same buildings as the attached picture, years later, after the water has returned: clear water running in the stone channel, green paddy on the left, fresh limewash, full well, people working and children playing, marigolds by the doors, neem in new leaf, late golden afternoon. Keep every building, tree, pole and the hill exactly where it is.
