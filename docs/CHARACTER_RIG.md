# Character rigs

## Shadow puppets

`tools/puppets/` cuts the painted sheet into leather pieces and writes `assets/puppets/nerali.webp`, `boy.webp` and `src/theatre/puppets.js`. Run `python3 tools/puppets/build.py`. Nothing is drawn by hand afterwards, so the art can be changed and rebuilt.

- Every piece carries spare leather past its joint, painted from its own surroundings, so a joint can bend without a gap.
- Rods and hands holding them were painted out. Hidden parts (upper arm behind the hair, waist behind the pot) were painted in from the same sheet.
- Each joint has a pin, a layer order and a limit in degrees. The rig will not turn past the limit.

| Nerali | Boy king |
| --- | --- |
| Skirt (root), torso, head, front and back hair, near and far arm in two parts, near and far shin with foot | Waist (root), torso, head, shawl, both arms in two parts, both legs in two parts with feet, waist cloth |

Review: `#intro`, then Skeleton, Joints, Joint names or Bounds. The pose buttons hold single poses for a still look.

## Vinay, current

Rebuilt from his turnaround sheet by `python3 tools/vinay/build.py`, which writes `assets/vinay.json` and `vinay.webp`: head with profile, eyelids and brows, curls, sleeves, belt, boots, a free satchel and hands with a thumb and two-part fingers. 11,936 triangles, 1,652 for shadows. **28 bones**: the 24 below plus finger ends and thumbs. `tests/animation.py` measures the soles of this shape: 0.7 cm of slide for each metre walked, 54 of 54 checks.

Work poses live in `src/vinay/motion.js`: `WORK` (lift, lower, haul, dip, pour, raise, press, brush, point, tie) says where the hands go and how far he bends, `HOLDS` (pot, rope, board, cup, coil) how he carries a thing. For a lift he bends, closes his hands on it, takes the weight and only then stands. When he bends, the satchel slides in along its strap; the check on limb lengths leaves that one bone out.

## Vinay, first version

Kept in `src/hero-mesh.js` for the comparison in `#animations`.


The shape is unchanged: 6,252 points and 12,500 triangles, sculpted by `tools/art/build.py`. The skeleton and the skin weights are now a separate step, `python3 tools/art/rig.py`, which reads the shape and writes both back into `src/hero-mesh.js`. It can be run alone and always gives the same result.

```
hips
  spine > chest > neck > head
                  collar L/R > upper arm > forearm > hand > fingers
  thigh L/R > shin > foot > toes
  satchel
```

| | Before | Now |
| --- | --- | --- |
| Bones | 17 | 24: added head, collar bones, fingers, toes |
| Joint places | On the painted outline | Inside the limb, where the real joint would be |
| Shoulders | Arm and chest shared one hard line | Collar bone carries the shoulder, weights spread along the surface |
| Boots | One piece | Bend at the ball, so he can push off |
| Satchel | Swung freely, and part of the hand was glued to it | Own bone, short heavy swing, hand is free |

Each point follows at most four bones and the weights add up to exactly one. Bones never stretch: a test checks every limb in nine movements.

Not added: separate fingers (one curl bone per hand is enough at game distance) and an eye or jaw rig (his face is one painting).
