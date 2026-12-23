// Coordinates are in the survey's viewBox. The three marks point up the ridge.
export const fork = [410, 275];
export const clue = 'Find the banyan growing out of a split rock on the hill above Velaneri.';
export function fresh() {
  return { opened: false, x: 153, y: 280, turn: 3, pin: false, aligned: false,
    heard: false, outcome: '', marked: false, second: 0, done: false, asked: false };
}
export function clean(raw = {}) {
  const r = raw || {}, s = fresh();
  s.opened = !!r.opened;
  s.pin = !!r.pin || !!r.aligned;
  if (s.pin) [s.x, s.y] = fork;
  else if (Number.isFinite(r.x) && Number.isFinite(r.y)) move(s, r.x, r.y);
  s.turn = Number.isInteger(r.turn) && r.turn >= 0 && r.turn < 8 ? r.turn : 3;
  s.aligned = !!r.aligned && s.turn === 0;
  s.asked = s.aligned && !!r.asked;
  s.heard = s.asked && !!r.heard;
  s.outcome = s.heard ? (r.outcome === 'seen' ? 'seen' : 'skipped') : '';
  s.second = s.asked && Number.isFinite(r.second) && r.second >= 0 && r.second < 96.8 ? r.second : 0;
  s.marked = s.heard && !!r.marked;
  s.done = s.marked && !!r.done;
  return s;
}
export function move(s,x,y) {
  if (s.pin) return;
  s.x = Math.max(100, Math.min(660,x));
  s.y = Math.max(110, Math.min(362,y));
}
export function pin(s) {
  if (Math.hypot(s.x - fork[0], s.y - fork[1]) > 33) return false;
  s.pin = true; [s.x,s.y] = fork; return true;
}
export function turn(s,direction) {
  if (!s.aligned) s.turn = (s.turn + direction + 8) % 8;
}
export function trace(s) {
  if (!s.pin || s.turn !== 0) return false;
  s.aligned = true; return true;
}
export function definition(village) {
  return { id:'survey', name:'A Story Nobody Remembers', files:village.files,
    load: () => import('./chapter.js'), fresh, clean, finished:s=>s.done,
    status:s=>s.done?'Path marked.':s.opened?'In progress.':'Not started.',
    picture:'assets/survey/desk.jpg', card:['Level 3','A Story Nobody Remembers','Raghava’s house, Velaneri'] };
}
