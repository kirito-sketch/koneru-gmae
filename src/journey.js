// Reversible prototype with its own local progress. Reload after changing the hash.
export const arrival = /^#diary\b/.test(globalThis.location?.hash || '');
export const journey = arrival || /^#journey\b/.test(globalThis.location?.hash || '');

export function traceChoice(seen, lane) {
  if (seen.flow) return 'done';
  if (!lane) { seen.dust = true; return 'dust'; }
  seen.flow = true;
  return 'flow';
}

export function guideFor(s, inside) {
  if (s.done) return null;
  if (inside) return s.note ? ['Step back outside.', 'Use the door behind you.'] :
    ['Look at the desk.', 'Open the notebook on Raghava’s desk.'];
  if (s.called) return ['Meet Kavya at the well.', 'Look for her on the far side of the well.', 1.5,-.4];
  if (s.step === 1) return ['Follow the lane to the last house.', 'Set the pot in the round mark by the last door.',17,33.95];
  if (s.step === 2) return ['Pick up the repaired pot.', 'It is where you set it down.',s.pot[0],s.pot[2]];
  if (s.step >= 3) return s.note ? ['Return to the well.', 'Kavya is waiting by the well.',1.5,-.4] :
    ['Find Raghava’s blue door.', 'Follow the lane back. Look for the steps opposite the well.',4.4,4.2];
  if (s.seen.flow) return ['Ask Lakshmi about the pot.', 'Speak to her beside the damp stone.',1.55,1.95];
  if (s.seen.damp) return ['Where did the water come from?', 'Inspect the two grooves under the pot.',1.62,1.5];
  return ['Help Lakshmi Amma at the well.', 'Look for the woman with two clay pots.',1.1,2.2];
}

export function forkResult(board, gate) {
  return board === 2 ? (gate ? 'right' : 'shut') : (gate ? 'split' : 'leak');
}
