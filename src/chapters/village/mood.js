// The light over Velaneri: a parched late morning, with the sun high on the right and dust in the air. Level 3 begins when the shadows are long and ends after dark.
import * as THREE from 'three';
import { U, smooth } from '../../kit.js';
const c = (r, g, b) => new THREE.Color(r, g, b);
const NOON = { zen: c(.115, .415, .84), hor: c(1.02, .82, .64), haze: c(.36, .57, .80), sun: c(1.14, .84, .58), gi: c(1.52, 1.38, 1.45), key: c(1.12, .82, .58), power: 5.2, fog: .0019, dry: .15, eve: 0, shaft: .9, dusk: 0 };
// the same evening at four moments: the long shadows, the last of the sun, the blue after it, and dark
const EVENING = [[0, { zen: c(.17, .36, .68), hor: c(1.30, .84, .50), haze: c(.62, .55, .55), sun: c(1.50, .84, .42), gi: c(1.42, 1.17, 1.06), key: c(1.25, .74, .40), power: 5.0, fog: .0022, dry: .24, eve: .30, shaft: 1, dusk: .15 }],
  [.45, { zen: c(.15, .24, .50), hor: c(1.42, .68, .32), haze: c(.62, .42, .40), sun: c(1.35, .54, .20), gi: c(1.12, .92, .96), key: c(1.22, .54, .23), power: 3.6, fog: .0028, dry: .16, eve: .75, shaft: .9, dusk: .6 }],
  [.72, { zen: c(.075, .115, .27), hor: c(.72, .36, .30), haze: c(.25, .20, .29), sun: c(.30, .10, .05), gi: c(.78, .73, .94), key: c(.62, .38, .42), power: .9, fog: .0030, dry: .06, eve: 1, shaft: .2, dusk: 1 }],
  [1, { zen: c(.026, .043, .115), hor: c(.13, .12, .20), haze: c(.055, .062, .115), sun: c(0, 0, 0), gi: c(.70, .76, 1.04), key: c(.34, .46, .80), power: .42, fog: .0026, dry: 0, eve: 1, shaft: 0, dusk: 1 }]];
function put(sun, P, m, shafts) { U.uZen.value.copy(m.zen); U.uHor.value.copy(m.hor); U.uHaze.value.copy(m.haze); U.uSunCol.value.copy(m.sun); U.uGiT.value.copy(m.gi); sun.color.copy(m.key); for (let i = 0; i < 4; i++) U.uLamp.value[i].w = 0; sun.intensity = m.power; U.uFogD.value = m.fog; U.uDusk.value = m.dusk; P.dry.value = m.dry; P.eve.value = m.eve; P.shaft.value = shafts * m.shaft; P.blur.value = 0; }
export const daylight = (sun, P, shafts = 1) => put(sun, P, NOON, shafts);
const now = Object.fromEntries(Object.entries(NOON).map(([k, v]) => [k, v.isColor ? v.clone() : v]));
// how far the evening has come: 0 long shadows, 1 dark
export function evening(sun, P, k, shafts = 1) { let i = 0; while (i < EVENING.length - 2 && k > EVENING[i + 1][0]) i++; const [a, A] = EVENING[i], [b, B] = EVENING[i + 1], t = smooth(a, b, k); for (const n in A) A[n].isColor ? now[n].copy(A[n]).lerp(B[n], t) : now[n] = A[n] + (B[n] - A[n]) * t; put(sun, P, now, shafts); }
// Indoors the sun is shut out: a little light from the window, and grandfather's lamp. eve: how far the evening has come outside
export function indoors(sun, P, room, t, eve = 0) { daylight(sun, P, 0); sun.intensity = 0; const day = 1 - eve; U.uGiT.value.setRGB(.92 - .34 * eve, .80 - .22 * eve, .70 - .02 * eve); U.uFogD.value = 0; P.dry.value = .35 * day; P.eve.value = eve; const f = 1 + .05 * Math.sin(t * 9) + .04 * Math.sin(t * 23.7), [wx, , wz] = room.window, [dx, , dz] = room.desk; U.uLamp.value[0].set(wx - .3, 1.75, wz + .75, 7.5 - 5.2 * eve); U.uLampC.value[0].setRGB(1.0 - .2 * eve, .84 - .36 * eve, .64 - .30 * eve); U.uLamp.value[1].set(dx - .62, 1.12, dz - .05, (1.7 + 1.9 * eve) * f); U.uLampC.value[1].setRGB(1.0, .52, .18); U.uLamp.value[2].set(room.door[0] + .7, 1.6, room.door[2], 3.0 - 2.2 * eve); U.uLampC.value[2].setRGB(.75, .82, .95); }
