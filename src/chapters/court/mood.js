// Three moods of light over one baked court: parched noon, water returned, and the last gold before dusk.
import * as THREE from 'three';
import { U } from '../../kit.js';
const c = (r, g, b) => new THREE.Color(r, g, b), k = (a, b, d, dry, eve, out) => out.copy(b).lerp(a, dry).lerp(d, eve);
const T = { zen: [c(.26, .40, .62), c(.10, .30, .70), c(.13, .15, .40)], hor: [c(.80, .76, .64), c(.52, .72, .86), c(1.00, .50, .26)], haze: [c(.72, .62, .46), c(.47, .66, .76), c(.66, .42, .36)], sun: [c(1.0, .84, .64), c(1.0, .82, .60), c(1.35, .58, .22)], gi: [c(1.10, 1.00, .84), c(1, 1, 1), c(.95, .80, .96)], key: [c(1.02, .87, .68), c(1, .85, .66), c(1.02, .60, .32)] };
export function mood(sun, P, dry, eve, shafts = 1) {
  k(...T.zen, dry, eve, U.uZen.value); k(...T.hor, dry, eve, U.uHor.value); k(...T.haze, dry, eve, U.uHaze.value); k(...T.sun, dry, eve, U.uSunCol.value); k(...T.gi, dry, eve, U.uGiT.value); k(...T.key, dry, eve, sun.color);
  sun.intensity = 4.5 + dry * .3 - eve * .5; U.uFogD.value = .0031 + dry * .0022 + eve * .0008; P.dry.value = dry; P.eve.value = eve; P.shaft.value = shafts * (1 + dry * .5 + eve * .5);
}
