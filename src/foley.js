// Seconds in assets/audio/court.mp3. See assets/audio/README.md for sources.
// Silent guards around one-shots, circular guards around both loop boundaries.
const cues = {
  step1: [0.192, .33], step2: [.738, .31], step3: [1.264, .30], step4: [1.780, .34],
  pillar: [2.336, .49], gate: [3.042, 1.79], pot: [5.048, 1.63], water: [6.894, .93],
  wood: [8.040, .53], bell: [8.786, 2.48], leaf: [11.482, .68], echo: [12.378, 1.36],
  grove: [13.954, 9.5], stream: [23.670, 8.75]
};

export function makeFoley(ctx, master, reverb, onReady) {
  let bank, requested = false, playing = 0, lastStep = -1;
  let grove, stream, inCourt = false, flow = 0, still = 0;
  const recent = new Map();

  function loop(name) {
    const [offset, length] = cues[name];
    const src = ctx.createBufferSource(), gain = ctx.createGain();
    src.buffer = bank;
    src.loop = true;
    src.loopStart = offset;
    src.loopEnd = offset + length;
    gain.gain.value = 0;
    src.connect(gain).connect(master);
    src.start(0, offset);
    return gain.gain;
  }

  function ambience() {
    if (!bank) return;
    if (inCourt && !grove) grove = loop('grove');
    if (inCourt && flow > 0 && !stream) stream = loop('stream');
    const now = ctx.currentTime;
    grove?.setTargetAtTime(inCourt ? (.20 + .06 * flow) * (1 - still) : 0, now, still ? .5 : 1.2);
    stream?.setTargetAtTime(inCourt ? .47 * flow : 0, now, .32);
  }

  async function load() {
    if (requested) return;
    requested = true;
    try {
      const response = await fetch(new URL('../assets/audio/court.mp3', import.meta.url));
      if (!response.ok) throw new Error('HTTP ' + response.status);
      const decoded = await ctx.decodeAudioData(await response.arrayBuffer());
      if (decoded.duration < 32.42 || decoded.duration > 32.75) throw new Error('Unexpected cue bank length');
      bank = decoded;
    } catch (err) {
      console.warn('Koneru is using procedural effects for this session.', err);
      return;
    }
    ambience();
    onReady();
  }

  // A false result asks sound.js for the procedural version. A throttled
  // collision is handled silently so falling debris cannot flood the mixer.
  function hit(name, volume, speed = 1, room = .12, wait = 0) {
    if (!bank) return false;
    const now = ctx.currentTime;
    if (playing >= 14 || (!wait && now - (recent.get(name) ?? -1) < .05)) return true;
    if (!wait) recent.set(name, now);
    const [offset, length] = cues[name];
    const src = ctx.createBufferSource(), gain = ctx.createGain();
    src.buffer = bank;
    src.playbackRate.value = speed;
    gain.gain.value = volume;
    src.connect(gain).connect(master);
    const send = ctx.createGain();
    send.gain.value = room;
    gain.connect(send).connect(reverb);
    playing++;
    src.onended = () => { playing--; src.disconnect(); gain.disconnect(); send.disconnect(); };
    src.start(now + wait, offset, length);
    return true;
  }

  return {
    load, hit,
    court(active) { inCourt = active; ambience(); },
    water(v) {
      if (Math.abs(flow - v) < .01 && v !== 0 && v !== 1) return;
      if (flow !== v) { flow = v; ambience(); }
    },
    hush(v) { still = v; ambience(); },
    get ready() { return !!bank; },
    step(run) {
      lastStep = (lastStep + 1 + Math.floor(Math.random() * 3)) % 4;
      const level = [.18, .15, .17, .23][lastStep];
      return hit('step' + (lastStep + 1), level * (run ? 1.45 : 1), .94 + Math.random() * .12, .07);
    }
  };
}
