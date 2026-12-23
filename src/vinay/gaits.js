// How Vinay walks, runs and stands, written as key poses. Nothing in here is a sine wave.
// A stride runs from 0 to 1. It starts when the LEFT heel touches the ground; the right heel follows at 0.5.
// Angles are degrees. Forward swings of arms are negative, as the bones see them. The right side reads the same keys half a stride later.
import { track } from '../theatre/timeline.js';

const loop = keys => { const f = track([...keys.map(([t, v]) => [t - 1, v]), ...keys, ...keys.map(([t, v]) => [t + 1, v])]); return t => f(t - Math.floor(t)); };
const every = (o, f) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, f(v)]));

// how far one full stride (two steps) carries him at each speed, and for what share of it each boot is on the ground
export const stride = track([[0, .72], [.6, 1.02], [1.2, 1.32], [1.75, 1.42], [2.4, 1.78], [3.2, 2.36], [4.0, 2.92], [4.8, 3.42], [6.2, 4.0]]);
export const duty = track([[0, .72], [1.0, .63], [1.75, .59], [2.4, .53], [3.2, .40], [4.0, .325], [4.8, .29], [6.2, .26]]);

export const WALK = {
  body: every({
    //      heel strike   weight comes on   passing      heel lifts     other heel
    up: [[0, -.036], [.09, -.050], [.27, -.026], [.40, -.026], [.5, -.036], [.59, -.050], [.77, -.026], [.90, -.026]],
    side: [[.02, -.006], [.24, .027], [.52, .006], [.74, -.027]],
    yaw: [[0, -7], [.25, 1], [.5, 7], [.75, -1]], roll: [[.04, 0], [.15, 3.6], [.34, 1.2], [.54, 0], [.65, -3.6], [.84, -1.2]], tilt: [[0, 3.2], [.12, 4.2], [.3, 2.4], [.5, 3.2], [.62, 4.2], [.8, 2.4]],
    spineYaw: [[.03, 5], [.28, 0], [.53, -5], [.78, 0]], chestYaw: [[.05, 7.5], [.30, 0], [.55, -7.5], [.80, 0]], chestRoll: [[.18, -2.6], [.42, 0], [.68, 2.6], [.92, 0]], bend: [[.1, 2.2], [.3, .8], [.6, 2.2], [.8, .8]],
  }, loop),
  arm: every({ // of the left arm: back when the left foot is forward
    swing: [[.03, 21], [.28, 0], [.53, -19], [.78, 3]], out: [[.03, 1], [.28, -1], [.53, 2], [.78, -1]], elbow: [[.05, -10], [.30, -17], [.57, -34], [.80, -21]], wrist: [[.08, 4], [.38, -6], [.62, 3], [.88, -3]], shoulder: [[.05, 3], [.55, -4]], twist: [[.05, 4], [.55, -10]] }, loop),
  // of one boot: positive lifts the toes, negative the heel. stand: 0 heel strike .. 1 push-off. swing: 0 push-off .. 1 heel strike
  stand: track([[0, 18], [.15, 0], [.56, 0], [.78, -15], [.91, -34], [1, -53]]), swing: track([[0, -53], [.13, -58], [.45, -12], [.74, 13], [1, 18]]), carry: track([[0, 0], [.18, .10], [.5, .55], [.82, .965], [1, 1]]), clear: track([[0, 0], [.28, .034], [.55, .026], [.80, .020], [1, 0]]), front: .455, wide: .088, curl: 24,
};
export const RUN = {
  body: every({
    //      foot lands    knee takes it      drives up      in the air
    up: [[0, -.050], [.09, -.079], [.21, -.036], [.36, .022], [.47, -.036], [.5, -.050], [.59, -.079], [.71, -.036], [.86, .022], [.97, -.036]],
    side: [[.06, .004], [.16, .013], [.56, -.004], [.66, -.013]], yaw: [[.0, -10], [.25, 1], [.5, 10], [.75, -1]], roll: [[.09, 3.6], [.33, 0], [.59, -3.6], [.83, 0]], tilt: [[0, 8.5], [.10, 11], [.33, 7.5], [.5, 8.5], [.60, 11], [.83, 7.5]],
    spineYaw: [[.02, 8], [.27, 0], [.52, -8], [.77, 0]], chestYaw: [[.03, 11], [.28, 0], [.53, -11], [.78, 0]], chestRoll: [[.1, -3], [.35, 0], [.6, 3], [.85, 0]], bend: [[.10, 8], [.33, 4], [.60, 8], [.83, 4]],
  }, loop),
  arm: every({ swing: [[.02, 40], [.26, 6], [.52, -30], [.77, 4]], out: [[.02, 8], [.27, 3], [.52, -2], [.77, 3]], elbow: [[.03, -78], [.28, -84], [.53, -103], [.78, -90]], wrist: [[.1, 6], [.6, -4]], shoulder: [[.04, 6], [.54, -6]], twist: [[.04, 4], [.54, -26]] }, loop),
  stand: track([[0, 7], [.18, 0], [.48, 0], [.78, -22], [1, -52]]), swing: track([[0, -52], [.25, -70], [.55, -34], [.85, 6], [1, 7]]), carry: track([[0, 0], [.10, -.07], [.30, .10], [.56, .62], [.85, 1.07], [1, 1]]), clear: track([[0, 0], [.22, .15], [.42, .25], [.68, .15], [.88, .045], [1, 0]]), front: .40, wide: .062, curl: 64,
};
// Standing: weight settles on one leg, stays, and changes over. Breath and an occasional look. The loop is 26 seconds.
export const IDLE = { length: 26, body: every({
  side: [[0, .040], [8.2, .043], [9.6, -.038], [17.6, -.041], [19.2, .004], [22.4, .004], [23.8, .040], [26, .040]], up: [[0, -.017], [8.2, -.019], [8.9, -.008], [9.7, -.018], [17.6, -.017], [18.4, -.008], [19.3, -.009], [23.2, -.007], [24, -.017], [26, -.017]],
  roll: [[0, 4.6], [8.2, 4.9], [9.7, -4.4], [17.6, -4.7], [19.3, 0], [22.6, 0], [24, 4.6], [26, 4.6]], yaw: [[0, 2], [8.2, 2], [9.8, -2.5], [17.6, -2.5], [19.4, 0], [24, 2], [26, 2]], chestRoll: [[0, -5.4], [8.3, -5.6], [9.9, 5.2], [17.8, 5.4], [19.5, 0], [24.2, -5.4], [26, -5.4]],
  look: [[0, 0], [3.6, 0], [4.3, 17], [6.4, 18], [7.2, 2], [12.4, 0], [13.2, -21], [15.8, -19], [16.7, 0], [20.4, 0], [21.0, 8], [22.6, 7], [23.4, 0], [26, 0]], nod: [[0, 2], [4.3, 0], [7.2, 3], [13.2, -3], [16.7, 2], [20.6, 11], [22.6, 10], [23.6, 2], [26, 2]], hands: [[0, 0], [9.8, 1], [18, 1], [20, 0], [26, 0]] }, k => track(k)) };
