import village from '../village.js';
import { U } from '../../kit.js';
import { NAMES } from '../village/words.js';
import { clue } from './state.js';
import { panel } from './panel.js';

export default {
  world: village.world,
  async build(ctx) {
    const {G} = ctx, {state,ui,snd,P} = G;
    const me = () => state.survey;
    // A read-through view gives the village its post-delivery pose without
    // changing any saved Homecoming progress. Both chapters own their teardown.
    const pose = {step:3, note:true, done:true, arrived:true, called:true,
      seen:{}, said:{}, walked:0, pot:null};
    const local = Object.create(G);
    local.state = {village:pose, get at(){return state.at || start;}};
    const start = [199.4,0,-.66];
    const ch = await village.build({...ctx,G:local});
    const {room,folk,things} = ch;
    const save = () => { G.save(); ui.goal(); };
    const book = panel(G, me, save);
    const talk = (key,lines,after) => {
      const data = {};
      lines.forEach(([who,en],i)=>{data[i]={who,en,...(i+1===lines.length?{does:'finish'}:{to:String(i+1)})};});
      G.talk.start(key,{names:NAMES,talk:{start:'0',lines:data},mem:{},does:after});
    };
    const finish = () => {
      me().done = true; save(); snd.home();
      G.$('lvName').textContent='A Story Nobody Remembers';
      G.$('lvText').textContent='Level 3 complete. The forest path is marked in your journal. The next chapter is outside this preview.';
      G.$('lvNext').hidden=true; ui.open('level');
    };
    function ask() {
      if (me().heard) return book.open('route');
      if (me().asked) return book.open('lamp');
      talk('survey',[
        ['vinay','There’s a pot beside this hill. What did people carry up there?'],
        ['lakshmi','I know that turn. My mother used to draw it in flour.'],
        ['vinay','What did he want with a map of a dry ditch?'],
        ['lakshmi','Dry? We used to lose our slippers in it. Fetch me that lamp.']
      ],()=>{me().asked = true;save();book.open('lamp');});
    }
    const led = folk.lakshmi.root.position;
    const near = (v,r,t,f) => ({get x(){return v.x;},get z(){return v.z;},get y(){return v.y;},r,t,f});
    const byDesk = {x:room.desk[0],y:room.desk[1],z:room.desk[2]};
    // Retain only the two independent doorway actions. Check coordinates rather
    // than array order so new interactions can be added in Homecoming.
    const doors = things.filter(o => (o.x===room.door[0] && o.z===room.door[2]) || (o.x===5 && o.z===4.2));
    if (doors.length!==2) throw Error('Survey needs both village doorway actions');
    things.splice(0,things.length,...doors,
      near(byDesk,2.25,()=>ch.inside && ch.fade===1 && (me().aligned?'Read the survey':'Lay out the rubbing'),()=>book.open(me().heard?'route':'survey')),
      near(led,2.8,()=>!ch.inside && (me().aligned?'Show Lakshmi Amma the map':'Ask about the rubbing'),()=>{
        if(!me().aligned) ui.say('Lakshmi Amma: Spread it out on your grandfather’s desk first.',5);
        else ask();
      }),
      near(folk.kavya.root.position,2.5,()=>!ch.inside && 'Talk to Kavya',()=>{
        if(!me().marked) return ui.say(me().aligned?'Kavya: Follow the dry channel to the last house.':'Kavya: Try that rubbing against his survey. The blue door, remember?',5);
        talk('departure',[['kavya','I’ll stay by the gauges. You take the map.'],['vinay','If the water comes, check the last house first.']],finish);
      })
    );
    // Optional route assistance uses the same collision-aware path as click to walk.
    const guide=document.createElement('button');
    guide.id='surveyWalk';
    guide.style.cssText='grid-column:2;justify-self:start;pointer-events:auto;font:18px Macondo;color:#ffe5a5;background:#1d100bd9;padding:5px 13px;margin-top:5px;border:1px solid #e7b86b88;border-radius:5px';
    G.$('quest').append(guide);
    const target=()=>ch.inside ? (me().aligned?[198,1.3,'Walk to the door']:[199.7,-.75,'Walk to the desk']) :
      !me().aligned ? [4.4,4.2,'Walk to the blue door'] : me().marked ? [1.5,-.4,'Walk to Kavya'] : [17.2,35.4,'Walk to Lakshmi'];
    guide.onclick=()=>{
      if(!G.playing || G.ui.panel || G.talk.on || ch.fade!==1) return;
      const [x,z]=target();
      P.after=null;P.route(x,z);P.point([x,z],P.pos.y);G.$('view').focus();
    };
    const {step,leave,reset,welcome} = ch;
    ch.start={at:start,face:2.1};
    ch.welcome = first => {
      welcome(first);
      if(first) ui.say('The Last Well • Kavya gave me a rubbing of the three cuts. I brought it home.',5);
    };
    ch.goal = () => {
      const s=me();
      return {title:'A Story Nobody Remembers', done:s.done, text:s.done?'The path is marked.':
        s.marked?'Meet Kavya at the well.':s.heard?'Mark the hill on the survey with Lakshmi.':
        s.aligned?(ch.inside?'Go outside. Find Lakshmi at the last house.':'Follow the dry channel to Lakshmi at the last house.'):
        ch.inside?'Fit the rubbing to the survey on the desk.':'Return to the house with the blue door.'};
    };
    ch.journal = add => {
      add('The Last Well','A fork in the old feeder and three cuts on its rim. The rubbing is in my pocket.');
      if(me().aligned) add('Raghava’s survey','The three dots climb uphill. Why take a water pot to a hill without a well?');
      if(me().heard) add('The Last House',book.summary);
      if(me().marked) add('At first light',clue);
      return '';
    };
    ch.step=(dt,t)=>{
      step(dt,t);
      const [x,z,label]=target();
      guide.hidden=state.mode==='seek'||!G.playing||!!ui.panel||G.talk.on||P.path.length>0||me().done||Math.hypot(x-P.pos.x,z-P.pos.z)<.75;
      if(!guide.hidden && guide.textContent!==label)guide.textContent=label;
      if(!ch.inside && me().aligned && !me().marked) {
        G.E.PU.eve.value=.64; U.uZen.value.setRGB(.16,.21,.40); U.uHor.value.setRGB(1.16,.60,.32);
        U.uGiT.value.setRGB(1.15,.81,.66); G.E.sun.intensity=3.75;
      }
    };
    ch.reset=()=>{book.close();reset();};
    ch.leave=()=>{guide.remove();book.dispose();leave();};
    return ch;
  }
};
