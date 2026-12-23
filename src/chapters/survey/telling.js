// Illustrated listening cut. The finished puppet film can replace this one module.
const plates={
 girl:['legend',0,213], sage:['legend',218,346], prayer:['legend',566,278], spring:['legend',844,416],
 river:['cast',0,279], boy:['cast',300,278], builder:['cast',584,310], elder:['cast',895,365],
 back:['puppet',15,286], grown:['puppet',314,258], carrier:['puppet',599,298], friend:['puppet',903,345]
};
const acts=[['girl','boy'],['boy'],['sage','boy'],['prayer','spring'],['prayer','spring','river'],
 ['girl','prayer','river'],['builder','grown','carrier','friend'],['elder'],['back'],['girl']];
const path='docs/koneru/';
const sound=path+'audio/KONERU-The-Last-House';
const seconds=v=>v.split(':').reduce((n,x)=>n*60+Number(x),0);
export function tell(main,s,G,save,finish) {
  const $=q=>main.querySelector(q);
  main.innerHTML='<small id="scene">Lakshmi Amma</small><div id="stage"></div><p id="caption" aria-live="polite">Lighting the lamp…</p><input aria-label="Story position" type="range" min="0" max="96.8" step=".1"><nav><button id="pause">Pause</button><button id="sound">Mute</button><button id="skip">Skip story</button></nav>';
  const audio=new Audio(), ctrl=new AbortController(), slider=$('input');
  let active=true,playing=true,silent=!(G.opt.sound && G.opt.voice!=='Off'), tick=0, cut=-1, captions=[], scenes=[], saved=s.second, time=s.second, prev=performance.now();
  const voice=()=>{if(!silent)audio.play().catch(()=>{if(active&&playing) useText();});};
  function useText(){silent=true;audio.pause();$('#sound').textContent='Read along';$('#sound').disabled=true;}
  function end(how){if(!active)return;active=false;finish(how);}
  function render(){
    const i=scenes.findLastIndex(c=>time>=c.start);
    if(i<0)return;
    if(cut!==i){
      cut=i;
      $('#scene').textContent='Lakshmi Amma   •   '+scenes[i].title;
      $('#stage').innerHTML=acts[i].map(name=>{
        const [sheet,x,w]=plates[name],h=sheet==='legend'?420:537;
        const pct=Math.min(.88,.86*1.72/(acts[i].length*w/h));
        const faceLeft=(name==='boy' && i!==1) || name==='river' || name==='elder';
        return `<i aria-hidden="true" style="transform:scaleX(${faceLeft?-1:1});filter:${sheet==='cast'?'brightness(1.36) contrast(1.18)':'none'};height:${pct*100}%;aspect-ratio:${w}/${h};background-image:url(assets/survey/${sheet}.jpg);background-position:${100*x/(1260-w)}% 100%"></i>`;
      }).join('');
    }
    const line=captions.find(c=>time>=c.start && time<c.end)?.line||'';
    if($('#caption').textContent!==line)$('#caption').textContent=line;
    slider.value=time;
  }
  function clock(now){
    if(!active)return;
    if(playing&&scenes.length) {
      time=silent?time+(now-prev)/1000:audio.currentTime;
      if(time>=96.8||(!silent&&audio.ended)){end('seen');return;}
      s.second=time;
      if(Math.abs(time-saved)>3){saved=time;save();}
      render();
    }
    prev=now;tick=requestAnimationFrame(clock);
  }
  function pause(){
    playing=!playing;prev=performance.now();
    if(playing)voice();else {audio.pause();save();}
    $('#pause').textContent=playing?'Pause':'Resume';
  }
  function hidden(){if(document.hidden&&playing)pause();}
  document.addEventListener('visibilitychange',hidden);
  $('#pause').onclick=pause;$('#pause').focus();
  $('#skip').onclick=()=>end('skipped');
  $('#sound').hidden=silent;
  $('#sound').onclick=()=>{audio.muted=!audio.muted;$('#sound').textContent=audio.muted?'Unmute':'Mute';};
  slider.value=time;
  slider.oninput=()=>{time=s.second=Number(slider.value);if(!silent)audio.currentTime=time;render();};
  if(!silent){audio.onerror=()=>{if(active)useText();};audio.src=sound+'.mp3';audio.currentTime=time;voice();}
  async function get(url){
    const response=await fetch(url,{signal:ctrl.signal});
    if(!response.ok)throw Error('Story unavailable');
    return response.text();
  }
  Promise.all([get(path+'data/scene-cues.json'),get(sound+'.vtt')]).then(([data,vtt])=>{
    if(!active)return;
    captions=vtt.trim().split(/\r?\n\r?\n/).slice(1).map(block=>{
      const [,range,...words]=block.split(/\r?\n/),[start,end]=range.split(' --> ').map(seconds);
      return {start,end,line:words.join('\n')};
    });
    scenes=JSON.parse(data).scenes;prev=performance.now();render();
  }).catch(()=>{if(active){audio.pause();playing=false;$('#caption').textContent='The tale could not load. Skip to read the clue or close and try again.';$('#pause').disabled=true;}});
  tick=requestAnimationFrame(clock);
  return ()=>{active=false;cancelAnimationFrame(tick);ctrl.abort();audio.onerror=null;audio.pause();audio.removeAttribute('src');audio.load();document.removeEventListener('visibilitychange',hidden);};
}
