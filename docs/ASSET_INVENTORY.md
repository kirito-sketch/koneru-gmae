# Asset inventory · original court prototype

> **Historical plan.** The status, chapter order and page references below belong to the earlier court edition. For current design work use the [campaign bible 2.0](KONERU-Game-Bible.pdf), [asset index](koneru/README.md) and [15 level briefs](koneru/data/levels.json). The existing court maps to L05.

Status words: **reuse** as it is, **adapt** something we have, **make** something new.

## Running game assets

| Asset | Sent | Used for | Next use |
| --- | ---: | --- | --- |
| `stone`, `earth`, `wood`, `bark`, `grass` (colour and surface) | 3,656 KB | Everything built in code | Reuse in all chapters. The two grass files are 1,491 KB alone and can shrink |
| `light_a`, `light_d` | 524 KB | Baked bounce light for the court | One new pair for each chapter |
| `plants.webp` | 292 KB | Bush, palm, fern, reeds, leaves, tree crowns | Reuse in the forest |
| `hero-mesh.js`, `hero.webp` | 419 KB | Vinay | Adapt |
| `carvings`, `carvings_h` | 252 KB | Four signs, elephant, rosette, beast | Adapt: repaint the four signs |
| `journal`, `logo`, two fonts | 94 KB | Interface | Reuse |
| `page.webp` | 0 | Nothing loads it | Candidate for the leaf viewer |

## Code-built parts that can be reused

| Part | In | Forest | Sembaneri |
| --- | --- | --- | --- |
| Block walls, posts, floors, stairs | `masonry.js` | Broken walls, landings | Street, houses, gate room |
| Carved column | `masonry.js` | The grove, standing and fallen | Gate room |
| Arch niche and guardian | `masonry.js` | Half buried | Gate |
| Turning pillar logic and stone feedback | `chapters/court.js` | Channel elbows | Channel blocks |
| Sluice gate and lever | `chapters/court/place.js` | None | Lower gate, bypass |
| Banyan roots, vines, leaves | `chapters/court/place.js` | A new arrangement of the same roots | Reeds and hanging roots |
| Water, falls, ripples | `water.js` | Narrow channels | Street that floods in three stages |
| Memory glow | `chapters/court/place.js` | Kandan's hand | Gate attendant, final echo |
| Pots, crates, bells | `physics.js` | Bell frame | Stacks of pots |

## Reference sheets

All 20 match the manifest. The PNG files total 38.9 MB and must never be loaded by the game.

Thirteen sheets have a soft, partly see-through background with stray colour hidden in it. Art scripts must place them on a neutral backdrop first, or red and yellow fringes appear.

| Sheet | What it gives | Notes from viewing it |
| --- | --- | --- |
| Vinay P. | Front, side, back, three-quarter | Identical to the sheet the current model was sculpted from |
| Nerali | Four views | Hair to the thigh, dripping. White lily, teal cloth, copper bangles, red pot |
| Aadhirai, Kandan, Varadan | Four views each | Draped cloth. Legs are mostly hidden, so walking would need a different rig |
| Raghava, Dev, younger Dev, Kavya | Four views each | Same build and pose as Vinay, so his method applies best here |
| Veyaran and the Gilt King | King front and back, effigy front only | Effigy: hollow eyes, eight-ray chest sun, layered shoulder plates, red-lined drape |
| Villagers and the dig | One view each | Lakshmi Amma, Suri, Nitya, Mahesh |
| Last street | One view each | Ila, Maran, Senan, gate attendant |
| Four puppets | Side view, jointed at shoulder and elbow | Ready to redraw as cut leather. Aadhirai has a red headcloth here and none on her sheet |
| Signs and objects | River, lotus, yali, sun, staff, sceptre, leaves, pot | The four signs here take priority over all other art |
| Architecture, foliage, mechanisms | Same sheets the court was built from | Middle animal on the mechanisms sheet is the old placeholder |
| Stepped court | Target composition | Shows water; the bible says start dry |
| Nerali at the tank | Cover painting at dusk | Best reference for the name reveal |
| Cheruvu board | Drained reservoir, water wheel, forest bridge | Mood for chapters 2 and 3. Ignore its logo and labels |

## Cast: how each person appears

Follows the "smallest browser version" on pages 6 to 20 of the bible.

| Person | Form in the game | Work |
| --- | --- | --- |
| Vinay | Playable 3D | Adapt model, add a gripping hand, make new movements |
| Gilt King | 3D effigy, fixed in place, jointed arm and fingers | Make in code from lathed and carved parts |
| Nerali | Puppet, then one still reflection after her name | Make puppet and one painted image from her sheet |
| Boy king, old king, Aadhirai | Puppets | Make |
| Kandan | Leaf text, a still hand making a rubbing | Make one image |
| Varadan | Inscribed order and seal | Make one carving |
| Raghava | Notebook, taps, a pale sleeve and hand in the final echo | Make one still sequence |
| Dev, younger Dev | Signed map, report, correction. A dark sleeve and buckle in the echo | Shares that sequence |
| Kavya | Arrival line, field notes, messages | Text |
| Lakshmi Amma, Suri, Nitya, Mahesh | Bell and rubbing, gauge, sketch, stop notice | Four props with text |
| Ila, Maran, Senan | Repaired pot, dry cup, clay copy of the list | Three props with text |
| Gate attendant | One glowing figure, a single gesture | Make, simple shape, no face |

If you later want more people in 3D, Raghava, Dev and Kavya are the most practical. Vinay's model costs 419 KB and 26,000 triangles, so a lighter version of about 9,000 triangles would be the target.

## Objects and places to make

| Chapter | New items |
| --- | --- |
| Court | Inscribed panel with both names, brass sun, three-arch memory, dry tank bed, dried lily pads, notebook drawing with three dots |
| Forest | Three stone elbows on short channels, spill trays, bell frame, house frieze with one house rubbed out, last landing with hollow, copper rubbing, survey map, closed work route |
| Sembaneri | Street with five house fronts, roofs in still water, Ila's workshop, pumps and hoses, two record plates, wall of women passing pots, gate room, register, bypass control, last-house window |
| Duel | Staff, sceptre, floor warning, three pins, health marks |

## Rebuilding the art

`tools/art/` expects four source sheets that are not in the repository. They now are, under other names: `hero.png` is `characters/vinay-p.png`, `props.png` is the mechanisms sheet, `plants.png` is the foliage sheet, and `ruins.png` is the architecture sheet. The scripts should point at `docs/koneru/reference/` in the first art pass.
