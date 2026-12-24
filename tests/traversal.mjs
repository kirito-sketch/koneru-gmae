// Run from the repo root with the game's Three.js dependency installed.
// Real player, camera, body, world and village geometry. No rendering or audio.
import assert from 'node:assert/strict';
import * as T from 'three';
import { readFile } from 'node:fs/promises';
import { makeWorld } from '../src/world.js';
import { makePlayer } from '../src/player.js';
import { makeCamera } from '../src/camera.js';
import stage from '../src/chapters/village/stage.js';
import { buildVillage } from '../src/chapters/village/place.js';
import { START, LEDGE, WELL, HOUSES } from '../src/chapters/village/plan.js';

let checks = 0;
function check(pass, message) { assert.ok(pass, message); checks++; }
const noop = () => {};
const flat = () => makeWorld({ terrain: () => 0 });
function game(world, fps, start = [0, 0, 0]) {
  const G = {
    E: { scene: new T.Scene(), cam: new T.PerspectiveCamera(), W: 1280, H: 720, PU: { focus: {} } },
    hero: { root: new T.Group(), reset: noop, update: noop, land: noop },
    snd: { jump: noop }, playing: true, calm: () => false,
    chapter: { world, phys: { puff: noop }, view: { round: true, follow: .9, look: [0, 1.38, 0], yaw: 0, pit: .13, dist: 5.2 } },
  };
  const P = G.P = makePlayer(G), V = G.V = makeCamera(G);
  P.set(start, Math.PI); V.home();
  let time = 0;
  function run(seconds, until = () => false) {
    let path = 0, peak = P.pos.y;
    for (let i = 0; i < Math.round(fps * seconds); i++) {
      const old = P.pos.clone();
      P.before(1 / fps); P.move(1 / fps, time, true); V.step(1 / fps, time);
      time += 1 / fps; path += old.distanceTo(P.pos); peak = Math.max(peak, P.pos.y);
      if (until()) break;
    }
    return { path, peak };
  }
  return { G, P, V, run };
}

for (const fps of [30, 60, 120]) {
  for (const [key, x, z] of [['KeyD',1,0], ['KeyA',-1,0], ['KeyW',0,-1], ['KeyS',0,1], ['diagonal',1,-1], ['stick',1,0]]) {
    const { P, run } = game(flat(), fps);
    if (key === 'stick') P.stick = [.8, 0];
    else if (key === 'diagonal') P.key.KeyW = P.key.KeyD = true;
    else P.key[key] = true;
    const { path } = run(5);
    const progress = (P.pos.x*x + P.pos.z*z) / Math.hypot(x,z);
    check(path > 8 && progress >= .95 * path, fps + ' ' + key + ' straight travel');
    if (key === 'KeyD') console.log(fps, 'Hz, D distance / displacement', path.toFixed(2), progress.toFixed(2));
  }
  {
    const { P, V, run } = game(flat(), fps);
    P.path = [[18,0,0]]; run(1);
    check(Math.abs(V.yaw) > .2, 'route follows');
    P.key.KeyW = true; V.turn(100, 0); const yaw = V.yaw; run(2);
    check(!P.path.length && V.yaw === yaw, 'manual turn overrides route');
    P.cap = 1.32; P.jump = .14; run(.3);
    check(!P.air && P.speed <= 1.32, 'no jumping when loaded');
  }
  for (const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]]) {
    const w = flat(); w.deck(0,0,3,3,.12,.575);
    const { P, run } = game(w, fps, [-dx*2.3,0,-dz*2.3]);
    P.stick = [dx*.8,dz*.8]; run(1.4);
    check(P.pos.y < .01 && Math.hypot(P.pos.x,P.pos.z)>1.5, 'cannot walk through raised deck');
    P.jump = .14; run(.85);
    check(!P.air && Math.abs(P.pos.y-.575)<.001, 'jump onto deck from '+[dx,dz]+' at '+fps+' '+P.pos.toArray());
    run(3);
    check(!P.air && Math.abs(P.pos.y)<.001, 'descend to floor');
  }
  {
    const w = flat(); w.deck(1.5,0,2,2,0,1.1);
    const { P,run } = game(w,fps); P.key.KeyD = true; P.jump = .14;
    const {peak} = run(1.5);
    check(peak > .8 && peak < .86 && P.pos.x < .5 && !P.air, 'no upward snap to tall deck');
  }
  {
    const w = flat(); w.block(0,0,4,4,0,1.95,3);
    const { P, run } = game(w,fps); P.jump = .14;
    const { peak } = run(1);
    check(peak <= .301 && peak > .28 && !P.air, 'low ceiling');
  }
  {
    const w = flat(); w.wall(.9,1,-10,10);
    const { P, run } = game(w,fps); P.key.KeyD = P.key.KeyS = P.key.ShiftLeft = true;
    run(.45); P.jump = .14; run(.9);
    check(P.pos.x <= .601 && P.pos.z > 2, 'wall slide without tunnelling');
  }
  {
    const w = flat(); w.block(1,0,.08,4,0,-1,.7);
    const { P,run } = game(w,fps); P.key.KeyD = P.key.ShiftLeft = true;
    run(.65); P.jump = .14; run(1.3);
    check(P.pos.x < .67, 'untagged obstacles are solid');
  }
}

// Village construction reads local props and draws decorative textures on canvas.
globalThis.document = { createElement: () => ({ getContext: () => new Proxy({}, { get: () => noop }) }) };
globalThis.fetch = async u => new Response(await readFile(new URL(u)));
const world = makeWorld(stage.world);
const textures = Object.fromEntries(['leaves','trees','tile','tile_n','wash','wash_n'].map(k => [k,new T.Texture()]));
const A = await buildVillage(new T.Group(), {}, textures, async () => {}, world);
for (const x of [-2.5,2.4]) {
  const [a,b] = A.stall(x,HOUSES[1].d/2+2.9);
  check(world.blocked(a,b,.18) && world.airBlocked(a,b,.7), 'stall post');
}
const { P,run } = game(world, 30, START);
for (const [x,z] of [[1.1,2.2], LEDGE, [4.4,4.2], [1.5,-.4]]) {
  P.route(x,z); run(55, () => !P.path.length); run(.4);
  const distance = Math.hypot(P.pos.x-x,P.pos.z-z);
  console.log('Village target',x,z,'distance', distance.toFixed(2));
  check(distance < 1.2, 'reach village target');
}
check(world.blocked(...WELL,.575), 'well interior solid');
for (const fps of [30,60,120]) {
  const stairs = game(world,fps,[3.2,0,4.2]);
  stairs.P.key.KeyD = true; stairs.run(2.5);
  check(stairs.P.pos.x > 4.3 && stairs.P.pos.x < 5 && stairs.P.pos.y > .25, 'blue door steps '+stairs.P.pos.toArray());
  stairs.P.key.KeyD = false; stairs.P.key.KeyA = true; stairs.run(1.25);
  check(stairs.P.pos.y < .02 && !stairs.P.air, 'back down steps');
  const [x,z] = A.stall(0,HOUSES[1].d/2+1.55);
  const roof = game(world,fps,[x,.18,z]);
  roof.P.jump = .14;
  check(roof.run(1).peak <= .501 && !roof.P.air, 'jump under stall roof');
  check(world.airBlocked(x,z,.65), 'cannot jump sideways through stall roof');
  const well = game(world,fps,[WELL[0],0,WELL[1]+3.1]);
  well.P.key.KeyW = true;
  well.run(.8);
  well.P.jump = .14;
  well.run(.85);
  check(!well.P.air && Math.abs(well.P.pos.y-.575)<.001, 'well landing '+well.P.pos.toArray());
  well.run(1.3);
  check(well.P.pos.z >= WELL[1]+1.46, 'stay outside the well');
}
console.log(checks,'checks passed');
