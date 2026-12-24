import { openDiary, beat } from './diary.js';
import { smooth } from '../../kit.js';
import { WELL } from './plan.js';
import { makeRope, PULL } from '../well/props.js';
import { routeButton } from './discovery.js';

export function trail(G,S,own,finish) {
  const {state,P,V,hero,ui,snd}=G, {A,kavya,life}=S;
  const rope=makeRope(own,A.bucket), s=()=>state.village, flags=()=>s().seen;
  const wheel={x:WELL[0],y:2.5,z:WELL[1]};
  let action='', time=0, idle=0, hinted=false;
  const view=[[3.77,1.6,.24],-1.85,.24,4.3];
  function goal(){
    if(s().done) return null;
    if(!flags().signal) return ['Knock three times at the well.', 'Tap the stone beside Kavya.',2.75,.24];
    if(!flags().answered) return ['Pull up the bucket.', 'Go around to the far side of the pulley.',2.9,-1.1];
    if(!flags().heard) return ['Ask Kavya what she heard.', 'Kavya is beside the well.',1.5,-.4];
    if(S.inside) return s().note ? ['Take the notebook outside.', 'Go back through the door.'] :
      ['Check Grandfather’s notebook.', 'Look on the desk.'];
    if(!s().note) return ['Find the house with the blue door.', 'Grandfather’s house faces the well.',4.4,4.2];
    return ['Show Kavya the notebook.', 'Meet her beside the well.',1.5,-.4];
  }
  const help=routeButton(G,()=>!action && idle>9 ? goal() : null);
  function commit(){ idle=0; hinted=false; ui.goal(); G.save(); }
  function start(k){
    action=k; time=0; P.halt(); S.busy=true; P.busy=k==='catch'?2.65:3.05;
    P.look(wheel);
    if(!G.calm()) V.hold=view;
    if(k==='catch'){
      hero.carry(1,false,'rope'); hero.reach('haul'); life.rope(wheel,1,1.35);
    } else hero.tap();
  }
  function end(){
    if(V.hold===view) V.hold=null;
    action=''; P.busy=0; S.busy=false; commit();
  }
  function hand(){
    const {R,L}=hero.hands;
    if(!R||!L) return null;
    const [x,y,z]=R[1]>L[1]?R:L, c=Math.cos(P.face), n=Math.sin(P.face);
    return [P.pos.x+x*c+z*n,P.pos.y+y,P.pos.z-x*n+z*c];
  }
  function render(){
    let height=flags().answered?4*PULL:5.35;
    let rim=flags().answered?1:0, grip=null;
    if(action==='catch'){
      height+=.64*smooth(.25,.79,time)+.65*smooth(.99,1.42,time);
      if(time<1.48) grip=hand();
      rim=smooth(1.55,2.4,time);
    }else if(action==='answer' && !G.calm()){
      for(const pulse of [1.62,2,2.38]) height+=.18*Math.max(0,1-Math.abs(time-pulse)/.13);
    }
    life.wheel=-height/.14;
    rope.set(height,grip,rim);
  }
  function update(dt){
    if(!G.playing || ui.panel || S.film || G.talk.on){
      if(action && ui.panel) P.busy=Math.max(P.busy,(action==='catch'?2.65:3.05)-time);
      help.hide(); return;
    }
    if(!s().arrived) return;
    const was=time; time+=dt;
    const hit=t=>was<t && time>=t;
    if(action==='catch'){
      if(hit(1.48)) hero.carry(0);
      if(time>=2.65){
        flags().answered=true; snd.knock(.5); ui.say('A cup of water. That’s all.',4);
        ui.newNote(); end();
      }
    }else if(action==='answer'){
      if(hit(.34)){ snd.knocks(true); ui.say('I can hear you.',1.2); }
      if(hit(1.5)){ snd.knocks(false); kavya.M.reach('point'); ui.say('Three knocks answer from below. The rope jumps.',4); }
      if(time>=3.05){ flags().signal=true; end(); }
    }else if(!S.busy && !V.cut && !s().done){
      idle+=dt;
      if(!hinted && idle>13 && state.mode!=='seek'){
        const [,hint,x,z]=goal(); ui.say(hint,4);
        if(x!==undefined && !P.path.length) P.point([x,z],1);
        hinted=true;
      }
    }
    render(); help.refresh();
  }
  function ask(){
    if(s().note) return finish();
    S.chat('signal',kavya,{signal:{start:'water',lines:{
      water:{who:'kavya',en:'That’s all we drew today. One cup for the whole queue.',to:'heard'},
      heard:{who:'vinay',en:'Kavya, who knocked back?',to:'first'},
      first:{who:'kavya',en:'The last person who got an answer was your grandfather.',to:'book'},
      book:{who:'vinay',en:'His diary says he left a field notebook here.',to:'door'},
      door:{who:'kavya',en:'Blue door, across the lane. It’s still on his desk.',does:'go'}
    }}},s().said,{does(){ flags().heard=true; commit(); }});
  }
  const things=[
    {x:3.87,y:1.2,z:-.78,r:1.85,priority:3,t:S.out(()=>flags().signal && !flags().answered && 'Raise the bucket'),f:()=>start('catch')},
    {x:2.85,y:1,z:.35,r:1.72,priority:3,t:S.out(()=>!flags().signal && 'Knock three times'),f:()=>start('answer')},
    S.npc(kavya,2.6,()=>!s().done && flags().answered && (s().note?'Show Kavya the notebook':!flags().heard && 'Talk to Kavya'),ask),
    ...S.common(()=>false).map(o=>{
      const show=o.t;
      return {...o,t:()=>flags().heard && show()};
    }),
    {x:2.75,y:.6,z:.55,r:2.1,t:S.out(()=>s().done && G.following() && 'Look behind the bucket'),f:()=>G.onward()}
  ];
  return {things,goal,update,moving:[A.bucket,...rope.all],
    begin(arrive){ if(!beat(flags())) return false; openDiary(G,arrive); return true; },
    landed(){ kavya.M.tap(); ui.say('The well from his drawing. Three taps.',4); },
    reset(){ action=''; idle=time=0; hinted=false; if(V.hold===view) V.hold=null; help.hide(); hero.carry(0,true); },
    restore(){ A.rope.visible=false; render(); },
    leave(){ if(V.hold===view) V.hold=null; help.hide(); life.wheel=0; A.rope.visible=true; A.bucket.position.set(WELL[0],A.bucketY,WELL[1]+.02); A.bucket.rotation.set(0,0,0); }
  };
}
