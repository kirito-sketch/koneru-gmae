// One active voice and a small cache. Exact line matching keeps edits from playing stale dialogue.
import bank from './lines-en.js';
const labels = {'Lakshmi Amma':'lakshmi', Kavya:'kavya', Suri:'suri', Vinay:'vinay', 'Tea stall':'tea', Neighbour:'neighbour'};
export function makeSpeech(G, base) {
  let generation = 0, request, active;
  const cache = new Map();
  function stop() {
    generation++;
    request?.abort(); request = null;
    if (active) {
      const {node, gain, C} = active;
      gain.gain.setTargetAtTime(0,C.currentTime,.009);
      node.stop(C.currentTime+.045);
      active = null;
    }
  }
  const enabled = () => G.playing && !document.hidden && G.opt.voice === 'English' && G.snd.on;
  async function line(who, text) {
    stop();
    const id = bank[who]?.[text];
    if (!id || !enabled()) return;
    const tag = generation;
    G.snd.start();
    const {C,out} = G.snd.graph();
    if (!C) return;
    const live = () => tag===generation && enabled();
    try {
      let audio = cache.get(id);
      if (!audio) {
        request = new AbortController();
        const response = await fetch(base+'assets/speech/'+id+'.mp3',{signal:request.signal});
        if (!response.ok || !live()) return;
        audio = await C.decodeAudioData(await response.arrayBuffer());
        if (!live()) return;
        if (cache.size >= 5) cache.delete(cache.keys().next().value);
        cache.set(id,audio);
      }
      request = null;
      const node = C.createBufferSource(), gain = C.createGain();
      gain.gain.value = .94; node.buffer = audio;
      node.connect(gain).connect(out);
      node.onended = () => { node.disconnect(); gain.disconnect(); if(active?.node === node) active=null; };
      active = {node,gain,C}; node.start();
    } catch (error) {
      if(live() && error.name !== 'AbortError') console.warn('Using text for '+id);
    }
  }
  function aside(text) {
    const ix = text?.indexOf(': ');
    const who = ix>0 && labels[text.slice(0,ix)];
    if (who && !G.talk?.on) return line(who,text.slice(ix+2));
  }
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();});
  return {line, aside, stop};
}
