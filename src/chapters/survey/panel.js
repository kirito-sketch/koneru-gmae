import { move, pin, turn, trace, clue } from './state.js';
import { surveySVG } from './map.js';
import { css } from './style.js';
import { tell } from './telling.js';

export function panel(G,me,save) {
  const host = document.createElement('div');
  const shadow=host.attachShadow({mode:'open'});
  shadow.innerHTML = '<style>'+css+'</style><dialog aria-label="Raghava’s survey"><main></main></dialog>';
  document.body.append(host);
  const $ = q=>shadow.querySelector(q), dialog=$('dialog'), main=$('main');
  const summary='The king prayed beneath the banyan. A spring burst through the rock. He promised the goddess a house with steps, then stole her water. '+clue;
  const hint=()=>G.state.mode==='wander';
  const button=(id,label,primary=false)=>'<button id="'+id+'" class="'+(primary?'primary':'')+'">'+label+'</button>';
  let cleanup=null;
  function clear() {cleanup?.(); cleanup=null; main.replaceChildren();}
  function close(){
    if(!dialog.open) return;
    clear();dialog.close(); G.opening.reading=false;G.snd.hush(false);
    window.removeEventListener('keydown',keys,true);
    G.$('view').focus({preventScroll:true});
    save();
  }
  dialog.oncancel=e=>{e.preventDefault();close();};
  function keys(e){
    e.stopImmediatePropagation();
    if(e.code==='Escape'){e.preventDefault();close();return;}
    const s=me(),delta={ArrowRight:[20,0],ArrowLeft:[-20,0],ArrowDown:[0,20],ArrowUp:[0,-20]}[e.code];
    if(!$('#apply')||s.aligned)return;
    if(e.code==='KeyR'){e.preventDefault();turn(s,e.shiftKey?-1:1); redraw();save();}
    if(delta){
      e.preventDefault();
      if(!s.pin) move(s,s.x+delta[0],s.y+delta[1]);
      else turn(s,delta[0]+delta[1]>0?1:-1);
      redraw();save();
    }
  }
  function redraw(){
    const s=me();
    $('#rubbing').setAttribute('transform',`translate(${s.x} ${s.y}) rotate(${s.turn*45})`);
    $('#rubbing').setAttribute('opacity',s.aligned?'0.46':'1');
    if(s.aligned) $('#pot').setAttribute('visibility','visible');
    if(s.marked) $('#route').setAttribute('visibility','visible');
  }
  function open(page){
    clear();
    const s=me();
    if(!dialog.open){
      G.P.calm();G.opening.reading=true;G.ui.quiet();G.snd.paper();
      dialog.showModal();window.addEventListener('keydown',keys,true);
    }
    if(page==='story'){
      G.snd.hush(true);
      cleanup=tell(main,s,G,save, (outcome)=>{
        s.heard=true;s.outcome=outcome;s.second=0;G.snd.hush(false);
        save();G.ui.newNote();open('route');
      });
      return;
    }
    if(page==='lamp'){
      main.innerHTML='<small>Velaneri &nbsp; • &nbsp; At dusk</small><h1>The Last House</h1><p id="lamp">“Move the lamp a little closer, Vinay. Let me show you where that line goes.”</p><nav>'+button('close','Later')+button('tell',s.second?'Resume the tale':'Light the lamp',true)+'</nav>';
      $('#close').onclick=close;
      $('#tell').onclick=()=>open('story');$('#tell').focus();return;
    }
    const route=page==='route', solved=s.aligned;
    const note=route?(s.marked?'Lakshmi Amma: “Your grandfather went looking for those steps too.”':s.outcome==='seen'?'Which tree did the sage describe? Mark it on the survey.':summary+' Mark it on the survey.'):
      solved?'A pot on a hill without a well. What did they carry up there?':
      s.pin?'The fork is pinned. Turn the rubbing until the three cuts match.':'Slide the rubbing over the fork in the old feeder.';
    main.innerHTML='<small>Velaneri &nbsp; / &nbsp; Survey 13</small><h1>'+(route?'A path through the trees':'Raghava’s survey')+'</h1><div class="sheet">'+surveySVG+'</div><p role="status" id="msg">'+note+'</p><nav>'+
      button('close',s.marked?(s.done?'Close map':'Find Kavya'):solved&&!route?'Leave the desk':'Put away',solved&&!route)+
      (route?button('tell','Hear the tale again'):solved?'':button('ccw','↶ Left')+button('cw','↷ Right')+button('apply',s.pin?'Trace the path':'Pin the fork',true))+
      (hint()&&!solved?button('hint','Hint'):'')+'</nav>';
    $('#close').onclick=()=>{close();if(s.marked&&!s.done)G.ui.say('Meet Kavya at the well.',4);};
    redraw();
    const say=v=>$('#msg').textContent=v;
    if(route) {
      $('#tell').onclick=()=>{s.second=0;open('story');};
      if(!s.marked) {
        const places=[[163,96,'Tamarind on the slope','A single stone. The sage spoke of a split rock.'],
          [635,301,'Banyan at the well','A banyan, yes. But the well is down in the village.'],
          [489,84,'Banyan on the split rock','']];
        for(const [x,y,name,error] of places){
          const b=document.createElement('button');b.setAttribute('aria-label',name);
          b.style.left=x/7.6+'%';b.style.top=y/4.7+'%';$('.sheet').append(b);
          b.onclick=()=>{if(error){say(error);G.snd.knock(.2);return;}
            s.marked=true;save();G.snd.memory();G.ui.newNote();open('route');};
        }
      }
      $('#close').focus();return;
    }
    if(solved){$('#close').focus();return;}
    const rotate=d=>{turn(s,d);redraw();G.snd.tick();save();};
    $('#cw').onclick=()=>rotate(1);$('#ccw').onclick=()=>rotate(-1);
    if($('#hint')) $('#hint').onclick=()=>say(s.pin?'The dots should climb towards the ridge. Turn the long edge up and right.':'Tap the red ring where the three blue channels meet. Then pin the fork.');
    const svg=$('svg');
    let drag=null;
    const xy=e=>new DOMPoint(e.clientX,e.clientY).matrixTransform(svg.getScreenCTM().inverse());
    svg.onpointerdown=e=>{
      if(s.pin||drag)return;
      const p=xy(e),grab=e.target.closest('#rubbing');
      drag={id:e.pointerId,x:grab?p.x-s.x:0,y:grab?p.y-s.y:0};
      svg.setPointerCapture(e.pointerId);svg.onpointermove(e);
    };
    svg.onpointermove=e=>{
      if(drag?.id!==e.pointerId)return;
      const p=xy(e);move(s,p.x-drag.x,p.y-drag.y);redraw();
    };
    svg.onlostpointercapture=()=>{drag=null;save();};
    $('#apply').onclick=()=>{
      if(!s.pin) {
        if(!pin(s)){say('The fork is still showing through. Move the brass pin over it.');G.snd.knock(.3);return;}
        G.snd.note(1);save();open('survey');return;
      }
      if(!trace(s)){say('The three cuts don’t line up. The pin will hold while you turn the paper.');G.snd.knock(.3);return;}
      G.snd.memory();save();G.ui.newNote();open('survey');
    };
    $('#apply').focus();
  }
  return {open,close,summary,dispose(){close();host.remove();}};
}
