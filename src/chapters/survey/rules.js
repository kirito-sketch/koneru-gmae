// The puzzle on grandfather's desk, without any picture: where the rubbing lies, how it is turned, and what counts as right.
// Coordinates are those of the drawing in map.js, 760 by 470.
import { SURVEY_FORK } from '../index.js';
export const FORK = SURVEY_FORK, SIZE = [760, 470], REACH = 33, BASE = -24;            // BASE: how the stone's own mark leans on the survey, in degrees
export function move(s, x, y) { if (s.pin) return; s.x = Math.max(100, Math.min(660, x)); s.y = Math.max(96, Math.min(374, y)); }
// the brass pin holds once it stands over the fork
export function pin(s) { if (Math.hypot(s.x - FORK[0], s.y - FORK[1]) > REACH) return false; s.pin = true; [s.x, s.y] = FORK; return true; }
export function turn(s, d) { if (!s.aligned) s.turn = (s.turn + d + 8) % 8; }
export function trace(s) { if (!s.pin || s.turn !== 0) return false; s.aligned = true; return true; }
// three trees he drew with care. Only one grows out of a split rock
export const TREES = { slope: [163, 104], tank: [628, 306], rock: [496, 92] };
