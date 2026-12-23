// The light over Velaneri: a parched late morning, with the sun high on the right and dust in the air.
import * as THREE from 'three';
import { U } from '../../kit.js';
const c = (r, g, b) => new THREE.Color(r, g, b);
const NOON = { zen: c(.20, .44, .74), hor: c(.92, .86, .76), haze: c(.62, .70, .78), sun: c(1.05, .86, .62), gi: c(1.62, 1.44, 1.36), key: c(1.06, .88, .66) };
export function daylight(sun, P, shafts = 1) {
  U.uZen.value.copy(NOON.zen); U.uHor.value.copy(NOON.hor); U.uHaze.value.copy(NOON.haze); U.uSunCol.value.copy(NOON.sun); U.uGiT.value.copy(NOON.gi); sun.color.copy(NOON.key);
  sun.intensity = 5.2; U.uFogD.value = .0016; P.dry.value = .55; P.eve.value = 0; P.shaft.value = shafts * .9;
}
