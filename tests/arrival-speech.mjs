// Run with Node 22+ from the repository root. No graphics driver or external packages required.
import * as survey from '../src/chapters/survey/words.js';
import assert from 'node:assert/strict';
import { statSync, readFileSync } from 'node:fs';
import { START, FACE } from '../src/chapters/village/plan.js';
import { pose, appear, depart, brake, end, stop, busMotion, exitPose, lateral, stepHeight } from '../src/chapters/village/arrival.js';
import { makeSpeech } from '../src/speech.js';
import bank from '../src/lines-en.js';
import * as home from '../src/chapters/village/words.js';
import * as well from '../src/chapters/well/words.js';
for(const fps of [20,30,60,120]) {
  let last=0, lastY=1;
  for(let i=0;i<=6*fps;i++){
    const t=i/fps, [d,v]=busMotion(t), {x,y,z,face}=exitPose(t), b=pose(d);
    assert(d>=last && v>=0); last=d;
    if(t>=brake&&t<=depart)assert.equal(d,stop);
    if(t<appear)continue;
    assert(y<=lastY && y>=0);lastY=y;
    if(t<=depart) assert(lateral(x,z)<0);
    if(t>=depart) {
      const side=(x-b.x)*Math.cos(b.h)-(z-b.z)*Math.sin(b.h);
      const along=(x-b.x)*Math.sin(b.h)+(z-b.z)*Math.cos(b.h);
      if(Math.abs(along)<4.35)assert(-side>1.55);
    }
    if(t>=end){assert.deepEqual([x,y,z],START);assert.equal(face,FACE);}
  }
}
for(const t of [appear,2.4,3.1]){const q=exitPose(t);assert(Math.abs(stepHeight(q.x,q.z)-q.y)<.02);}
console.log('Bus, steps and departure clearance passed at four frame rates.');
const labels={'Lakshmi Amma':'lakshmi', Kavya:'kavya', Suri:'suri', Vinay:'vinay', 'Tea stall':'tea', Neighbour:'neighbour'};
const all=new Set(), missing=new Set();
const expected=JSON.parse(readFileSync(new URL('./voice-gaps.json',import.meta.url)));
function walk(o){
  if(!o || typeof o!=='object')return;
  if(o.who && o.en) check(o.who,o.en);
  if(o.en && o.en.includes(': ')){const k=o.en.indexOf(': '), who=labels[o.en.slice(0,k)];if(who)check(who,o.en.slice(k+2));}
  Object.values(o).forEach(walk);
}
function check(who,line){const id=bank[who]?.[line];if(!id)missing.add(who+' '+line);else all.add(id);}
walk([home.TALKS({note:true,said:{}}),home.TALKS({note:false,said:{}}),home.SAY,well.TALKS,well.SAY,survey.TALKS,survey.SAY]);
for(const id of Object.values(bank).flatMap(o=>Object.values(o)))assert(statSync('assets/speech/'+id+'.mp3').size>1000);
assert.deepEqual(missing,new Set(expected.map(([k,v])=>k+' '+v)));
console.log(missing.size,'known text-only lines');
console.log(all.size,'distinct spoken lines in Levels 1-3 covered.');
let played=0,stopped=0,fetched=0;
const C={currentTime:1,createBufferSource:()=>({connect(){return this;},start(){played++},stop(){stopped++}}),createGain:()=>({gain:{setTargetAtTime(){}}}),decodeAudioData:async()=>({})};
globalThis.document={hidden:false,addEventListener(){}};
const G={playing:true,opt:{voice:'English'},snd:{on:true,start(){},graph(){return {C,out:{}}}}};
globalThis.fetch=async url=>{fetched++;return {ok:true,arrayBuffer:async()=>new ArrayBuffer(2)}};
const voice=makeSpeech(G,'');
assert.equal(fetched,0);
const a=voice.line('lakshmi',home.TALKS({said:{}}).pot.lines.boy.en);
await voice.line('vinay',home.TALKS({said:{}}).pot.lines.two.en);await a;assert.equal(played,1);
await voice.aside(home.SAY.call.en);assert.equal(played,2);assert.equal(stopped,1);
voice.stop();G.opt.voice='Off';await voice.aside(home.SAY.call.en);assert.equal(played,2);
G.opt.voice='English';G.snd.on=false;await voice.aside(home.SAY.call.en);assert.equal(played,2);
G.snd.on=true;document.hidden=true;await voice.aside(home.SAY.call.en);assert.equal(played,2);
document.hidden=false;fetch=async()=>({ok:false});await voice.aside(home.SAY.tea.en);assert.equal(played,2);
console.log('Passed interruption, late request, voice off, sound off, hidden tab and missing clip.');
