// Node integration harness. Real chapter logic, geometry and navigation, no GPU or sound.
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import * as T from 'three';
const diary=process.argv.includes('--diary');
globalThis.location={hash:diary?'#diary':'#journey'};
const noop=()=>{};
const noopApi = o=>new Proxy(o,{get:(a,k)=> k in a?a[k]:noop});
const gradient=()=>({addColorStop:noop});
const els={}, element=tag=>({tag,tagName:tag.toUpperCase(),
  querySelector:()=>({}),querySelectorAll:()=>[],replaceChildren(){this.children=[];},
  contains(e){return e===this||this.children.some(child=>child.contains(e));},children:[],style:{},classList:noopApi({}),dataset:{},setAttribute:noop,
  append(...nodes){this.children.push(...nodes);for (const node of nodes) node.isConnected=true;},focus(){document.activeElement=this;},
  click(){if(!this.disabled)this.onclick?.();},remove(){this.isConnected=false; document.body.children=document.body.children.filter(x=>x!==this);},
  getContext:()=>noopApi({createLinearGradient:gradient,createRadialGradient:gradient,measureText:()=>({width:40})})});
globalThis.document={createElement:element,head:element('head'),body:element('body')};
globalThis.Path2D=class {}; globalThis.window={__still:true};globalThis.cancelAnimationFrame=noop;
globalThis.fetch=async u=>new Response(await readFile(new URL(u)));
T.TextureLoader.prototype.loadAsync=async()=>new T.Texture();
T.TextureLoader.prototype.load=(url,on)=>{const m=new T.Texture();on?.(m);return m;};
const {makeWorld}=await import('../src/world.js');
const {makePlayer}=await import('../src/player.js');
const {makeCamera}=await import('../src/camera.js');
const {pickNear,reachable}=await import('../src/interaction.js');
const {fresh,save,load}=await import('../src/save.js');
const {U}=await import('../src/kit.js');
const {forkResult}=await import('../src/journey.js');
const village=(await import('../src/chapters/village.js')).default;
const well=(await import('../src/chapters/well.js')).default;
const {makeHero}=await import('../src/hero.js');
const store=new Map([['koneru.campaign','unchanged']]);
globalThis.localStorage={setItem:(k,v)=>store.set(k,v),getItem:k=>store.get(k)};
const world=makeWorld(village.stage.world), root=new T.Group();
const files=Object.fromEntries(['leaves','trees','tile','tile_n','wash','wash_n'].map(k=>[k,new T.Texture()]));
const state=fresh(process.argv.includes('--seek')?'seek':'wander'), hero=await makeHero(), notes=[];
let sheet, dialogue, onward=false;
const G={state,hero,playing:true,opt:{},art:{},calm:()=>process.argv.includes('--calm'),body:noopApi({}),
  $:id=>els[id]??=element(id),snd:noopApi({on:false}),ui:noopApi({panel:null,say:t=>notes.push(t)}),
  following:()=>true,onward:()=>{onward=true;},save(){save(state);},
  E:{scene:new T.Scene(),cam:new T.PerspectiveCamera(),rip:{},sun:new T.DirectionalLight(),PU:{focus:{},dry:{},eve:{},blur:{},shaft:{}},H:500,W:900,q:1},
  talk:{stop(){sheet=dialogue=null;},leaf(lines,done){assert.ok(lines.length); done();},get on(){return !!(sheet||dialogue);},sheet(o){sheet=o;},endSheet(){sheet=null;},start(k,o){dialogue=o;}},
};
const P=G.P=makePlayer(G), V=G.V=makeCamera(G);
const stage=await village.stage.build({G,root,world,files,tick:noop});
stage.light=noop; stage.look=noop;
const chapter=async mod=>{
  const own=new T.Group();root.add(own);
  const ch=G.chapter=await mod.level({G,root:own},stage);
  ch.world=world; ch.reset(); ch.restore(); P.calm(); P.set(ch.start.at,ch.start.face); V.home(); return ch;
};
function tick(seconds){
  const dt=1/30;
  for(let i=0;i<Math.round(seconds*30);i++){
    const t=U.uTime.value+=dt,ch=G.chapter;
    const live=!V.cut&&!ch.filming&&!G.talk.on;
    P.before(dt); ch.before(dt,false); P.move(dt,t,live);ch.step(dt,t);V.step(dt,t);
  }
}
function go(x,z){
  P.route(x,z);
  for(let i=0;i<1700&&P.path.length;i++)tick(1/30);
  tick(.5);
}
function use(label){
  const t=pickNear(G.chapter,P.pos,P.face,null);
  assert.equal(t?.t(),label,'At '+P.pos.toArray()+' expected '+label+' got '+t?.t());
  P.look(t);t.f();
}
function choose(label){
  const b=document.body.children.at(-1).children.find(e=>e.textContent===label);
  assert.ok(b,label); b.click();
}
function complete(){
  const d=dialogue; assert.ok(d); dialogue=null; d.closed?.(); d.does?.();
}
const v=await chapter(village);
const block=makeWorld({terrain:()=>0});
const obj={x:0,y:.3,z:1.6,r:1.9,t:()=>true};
const pos=new T.Vector3();
assert.ok(reachable({stage,world:block},pos,obj));
block.block(0,.8,1,.1,.3,0,2);
assert.ok(!reachable({stage,world:block},pos,obj));
const ring={...obj,priority:3},drop={...obj,z:1.3,priority:-3};
assert.equal(pickNear({stage,world:{},things:[drop,ring]},pos,0,drop),ring);
function select(label){
 const page=document.body.children.at(-1).children.at(-1);
 const button=page.children.find(x=>x.tag==='button' && x.textContent===label);
 assert.ok(button && !button.disabled,label);button.click();
}
v.resume(true);
if(diary){select('Skip prologue');select('Keep playing');select('Skip prologue');select('Go to Velaneri');}
tick(1.5);v.next();assert.equal(stage.film,null);
assert.equal(document.body.children.length,0);
Object.assign(state,fresh(state.mode));v.reset();v.restore();
v.resume(true);
if(diary){
  select('Guard right');assert.ok(!state.village.seen.past_guard);
  select('Guard left');select('Guard right');select('Well');select('House');select('Well');select('Hill');
  select('Open his diary');select('Slide the bookcase aside');
  assert.ok(load().village.seen.past_page);
  sheet.gone();sheet=null;Object.assign(state,load());v.reset();v.restore();v.resume(true);
  select('House');assert.ok(!state.village.seen.past_wall);
  select('Hill');select('Well');select('House');select('Take the lamp downstairs');
  const page=document.body.children.at(-1).children.at(-1);
  const find=page.children.find(x=>x.textContent==='Examine the well');
  assert.ok(find.disabled);
  for(let i=0;i<14;i++)sheet.key({code:'ArrowRight',preventDefault:noop});
  select('Examine the well');select('Take the bus');assert.ok(!sheet);
}
tick(1.4);
if(diary){
  assert.equal(stage.film,'bus');tick(3.5);assert.ok(state.village.arrived);
  assert.equal(v.goal().text,'Knock three times at the well.');
  assert.ok(Math.abs(P.face-2.37)<.1);
  tick(14);
  if(state.mode==='wander')assert.equal(els.quest.children.at(-1).textContent,'Walk there');
  else assert.ok(!els.quest?.children.length);
  go(2.75,.24);use('Knock three times');tick(.5);
  assert.equal(!!V.hold,!G.calm());assert.ok(!load().village.seen.signal);
  G.ui.panel='pause';tick(3);G.ui.panel=null;assert.ok(P.busy>2);assert.ok(!state.village.seen.signal);
  tick(3);assert.ok(!V.hold);
  assert.ok(load().village.seen.signal);assert.ok(!state.village.seen.answered);
  Object.assign(state,load());v.reset();v.restore();tick(.4);
  go(2.9,-1.1);use('Raise the bucket');tick(3.5);
  assert.ok(load().village.seen.answered);assert.ok(stage.A.bucket.position.y>1.6);
  go(1.5,-.4);use('Talk to Kavya');complete();tick(1);
  assert.ok(load().village.seen.heard);
  assert.ok(!store.has('koneru.journey'));
  console.log('Bus, diary, resume and reply passed');
}else{
assert.equal(stage.film,'photo');
tick(9);assert.ok(state.village.arrived);assert.equal(document.body.children.length,0);
if(state.mode==='wander'){const helper=els.quest.children.at(-1);
helper.click();tick(.4);assert.ok(P.path.length);helper.click();assert.equal(P.path.length,0);}else assert.ok(!els.quest?.children.length);
go(1.1,2.2);use('Steady the pot');tick(2);
assert.ok(load().village.seen.damp);Object.assign(state,load());v.reset();v.restore();tick(.4);
use('Inspect the grooves');choose('Brush the loose grit');assert.ok(load().village.seen.dust);
sheet.close();assert.ok(!state.village.seen.flow);
use('Inspect the grooves');choose('Clear the dark seam');tick(4);
assert.ok(load().village.seen.flow);use('Ask Lakshmi about the pot');complete();tick(2);
assert.equal(state.village.step,1);
go(17,33.95);tick(2);use('Set the pot by the ring');tick(2);
assert.equal(load().village.step,3);}
assert.equal(store.get('koneru.campaign'),'unchanged');
go(4.4,4.2);assert.equal(pickNear(v,P.pos,P.face,null)?.t(),'Open the blue door');
assert.ok(reachable(v,new T.Vector3(199.7,0,-.75),{x:200.63,y:.9,z:-1.68,r:1.85,t:()=>true}));
use('Open the blue door'); tick(1.2);
go(199.7,-.75); use('Open the notebook'); tick(.7);
assert.ok(load().village.note);
go(198,1.3); use('Go outside'); tick(3); go(1.5,-.4);if(diary)use('Show Kavya the notebook');else{use('Talk to Kavya');complete();}tick(2);
assert.ok(onward); v.leave();
const w=await chapter(well);w.resume(true);tick(3);
if(!diary){go(2.9,-1.1);use('Take the rope');tick(2);complete();use('Haul the bucket');tick(8.3);}else go(2.85,.2);
assert.equal(state.well.pulls,4);assert.equal(load().well.pulls,4);
console.log('Journey through the bucket passed');
tick(3);if(!dialogue)use('Look at the wall behind the bucket');complete();tick(1);
go(2.85,.2);use('Hold the notebook to the wall');
choose('Compare');assert.equal(state.well.matched,false);
choose('Right ›');choose('Right ›');choose('Compare');assert.ok(load().well.matched);
tick(2);
go(2.55,-.75);use('Dip the cup');tick(2);
go(1.75,-1.75);use('Pour the cup');tick(2.2);
assert.equal(load().well.cup,2);assert.equal(state.well.ran,false);assert.ok(!V.cut);
go(2.45,-2.75);use('Lift the spare board');tick(2);
go(.75,-2.75);use('Slide the board into the field slot');tick(2);
go(.8,-1.7);use('Open the lane gate');tick(2);
go(1.8,-2.55);use('Take the next sample');tick(1);
use('Pour the cup');tick(3);w.next();tick(.3);
assert.ok(state.well.ran);
assert.deepEqual([forkResult(0,false),forkResult(0,true),forkResult(2,false),forkResult(2,true)],['leak','split','shut','right']);
console.log('Notebook, failed pour, retry and successful diversion passed');

// A successful pour is evidence. The player still has to identify the intake.
tick(3);
assert.ok(!dialogue && !state.well.lip);
go(.7,-3.62); use('Examine the field channel'); tick(1);
go(.7,-2.1); use('Examine the village channel'); tick(1);
assert.ok(load().well.seen.field && load().well.seen.lane && !state.well.lip);
go(2.62,-3.35); use('Examine the buried channel'); complete();tick(5.5);
assert.ok(state.well.lip);
go(10.4,-6.3);tick(2);use('Clear the weeds');tick(2.2);
use('Take a rubbing');sheet.close();assert.ok(!state.well.feederRubbing);
use('Take a rubbing');for(let i=0;i<12 && sheet;i++) sheet.next();
assert.ok(load().well.feederRubbing);tick(1.5);
if(!dialogue) { const p=stage.kavya.root.position;go(p.x,p.z);use('Show Kavya the rubbing'); }
onward=false;complete();tick(4.5);
assert.ok(onward && load().well.done);w.leave();
console.log('Inlet discovery, charcoal retry and Level 3 handoff passed');
const survey=(await import('../src/chapters/survey.js')).default;
const ch=await chapter(survey);ch.resume(true);tick(1);
go(4.4,4.2);use('Open the blue door');tick(1.3);
go(201.1,.1);use('Open the box marked ASK VINAY');tick(2);
go(199.7,-.75);use('Lay the survey on the desk');tick(1.6);
const map=ch.panel;
assert.equal(map.page,'fit');
const key=code=>sheet.key({code,preventDefault:noop});
key('KeyE');assert.ok(!state.survey.pin);
assert.equal(map.page,'fit');
for(let i=0;i<18;i++)map.nudge(1,0);
key('KeyE');assert.ok(load().survey.pin);
map.go();assert.ok(!state.survey.aligned);
key('Escape');tick(.4);use('Go back to the survey');
for(let i=0;i<3;i++)key('ArrowLeft');
map.go();map.close();tick(.8);
assert.ok(load().survey.aligned);
assert.equal(ch.goal().text,'Take the survey outside.');
go(198,1.3);use('Go outside');tick(1.6);
go(17,34.9);use('Show Lakshmi Amma the survey');complete();
const {ASIDE:a,LAMP:l}=ch.jump;
go(a[0]-.6,a[1]+.7);use('Take the brass lamp');tick(2);
go(l[0]-.7,l[1]+.6);use('Set the lamp down');tick(4);
use('Sit down by the lamp');tick(3);
assert.ok(load().survey.lit);
console.log('Rubbing alignment, desk and lamp passed');
// Resume after the existing theatre callback. No audio or cinematic renderer in this harness.
for (const outcome of ['skipped','seen']) {
  Object.assign(state.survey,{heard:true,outcome,marked:false,told:false,done:false});
  ch.reset();ch.restore();ch.jump.returned();
  assert.equal(map.page,'route');map.choose('slope');map.choose('tank');assert.ok(!state.survey.marked);
  map.choose('rock');map.close();tick(1);complete();assert.ok(load().survey.told);
  go(2,.7);use('Talk to Kavya');complete();tick(6);
  assert.ok(load().survey.done && load().survey.outcome===outcome);
}
console.log('Both post-legend states and final conversation passed',state.mode);
