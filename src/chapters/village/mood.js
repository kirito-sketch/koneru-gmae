// The light over Velaneri: a parched late morning, with the sun high on the right and dust in the air.
import * as THREE from 'three';
import { U } from '../../kit.js';
const c = (r, g, b) => new THREE.Color(r, g, b);
const NOON = { zen: c(.20, .44, .74), hor: c(.92, .86, .76), haze: c(.56, .68, .82), sun: c(1.05, .86, .62), gi: c(1.62, 1.44, 1.36), key: c(1.06, .88, .66) };
export function daylight(sun, P, shafts = 1) {
  U.uZen.value.copy(NOON.zen); U.uHor.value.copy(NOON.hor); U.uHaze.value.copy(NOON.haze); U.uSunCol.value.copy(NOON.sun); U.uGiT.value.copy(NOON.gi); sun.color.copy(NOON.key);
  for (let i = 0; i < 3; i++) U.uLamp.value[i].w = 0; sun.intensity = 5.2; U.uFogD.value = .0012; P.dry.value = .55; P.eve.value = 0; P.shaft.value = shafts * .9; P.blur.value = 0;
}
// Indoors the sun is shut out: a little light from the window, and grandfather's lamp.
export function indoors(sun, P, room, t) { daylight(sun, P, 0); sun.intensity = 0; U.uGiT.value.setRGB(.92, .80, .70); U.uFogD.value = 0; P.dry.value = .35; const f = 1 + .05 * Math.sin(t * 9) + .04 * Math.sin(t * 23.7), [wx, , wz] = room.window, [dx, , dz] = room.desk; U.uLamp.value[0].set(wx - .3, 1.75, wz + .75, 7.5); U.uLampC.value[0].setRGB(1.0, .84, .64); U.uLamp.value[1].set(dx - .62, 1.12, dz - .05, 1.7 * f); U.uLampC.value[1].setRGB(1.0, .52, .18); U.uLamp.value[2].set(room.door[0] + .7, 1.6, room.door[2], 3.0); U.uLampC.value[2].setRGB(.75, .82, .95); }
