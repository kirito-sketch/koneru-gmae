// An interactive illustrated memory, loaded only by the diary test.
// Progress is stored as booleans so existing chapter saves can restore every beat.
const faces=['Hill','Well','House'];
const engravings=[
  '<path d="M6 58L35 13L60 58M43 32L51 23L67 58H6M24 30L35 36L44 30"/>',
  '<ellipse cx="36" cy="34" rx="25" ry="8"/><path d="M11 34V54Q36 68 61 54V34M21 33V14H51V33M36 14V27M28 22H44"/>',
  '<path d="M7 35L36 12L65 35ZM15 35V60H57V35M30 60V42H43V60"/>'
];
const route=[2,1,0];
const beats=['guard','return','lesson','desk','page','wall','stairs','passage','ticket'];
const keys=beats.map(k=>'past_'+k);
export const beat=seen=>beats.find((_,i)=>!seen[keys[i]]);
const portrait=new URL('../../../assets/village/raghava.webp',import.meta.url).href;
const css=`
#rd{position:fixed;inset:0;z-index:80;overflow:auto;pointer-events:auto;background:radial-gradient(ellipse at 44% 27%,#453020,#201914 56%,#100e0e);font:18px/1.4 Georgia,serif;color:#fff0ce;text-align:center;display:flex;padding:18px;box-sizing:border-box;touch-action:manipulation}
#rd article{margin:auto;width:min(830px,100%);padding-block:8px}
#rd h1{font:normal clamp(29px,5.6vw,52px)/1.1 Georgia,serif;margin:9px 0 15px;color:#ffefce;letter-spacing:-.03em}
#rd small{font:600 11px/1.6 system-ui;letter-spacing:.22em;text-transform:uppercase;color:#e3b473}
#rd p{max-width:560px;margin:12px auto;font:clamp(17px,2.2vw,21px)/1.4 Georgia,serif;text-wrap:balance}
#rd button{font:17px Georgia,serif;color:#ffedc8;border:1px solid #997345;background:#3b2a20;border-radius:5px;min-height:46px;padding:8px 16px;margin:4px;cursor:pointer}
#rd button:focus-visible,#rd button:hover{outline:2px solid #ffd991;outline-offset:2px}
#rd .picked{color:#182c2c;background:#acd1ba}
#rd .art{position:relative;width:min(100%,72vh);margin:auto;isolation:isolate;overflow:hidden;border-radius:4px;box-shadow:0 12px 28px #0f070892}
#rd svg{width:100%;height:auto;display:block}
#rd .seal{width:clamp(76px,20vw,106px);padding:5px 6px 10px}
#rd .reply{font:15px/1.4 system-ui;color:#efc98e;min-height:24px;margin:12px auto 4px}
#rd .light{position:absolute;inset:0;pointer-events:none;background:radial-gradient(circle at var(--lamp,16%) 51%,transparent 2%,#140e09a8 16%,#100d0cfa 34%)}
#rd .lantern{width:min(100%,480px);display:block;margin:12px auto;accent-color:#e7b762;height:40px;touch-action:pan-y}
#rd .book{display:flex;align-items:center;justify-content:center;gap:5%;padding:5%;background:repeating-linear-gradient(0deg,#75452613 0px 1px,transparent 1px 5px),linear-gradient(110deg,#a87c46,#f4d7a1 52%,#d2a464);color:#48240f;font-style:italic;text-align:left}
#rd .book img{width:26%;transform:rotate(-5deg);border:5px solid #edd5ad;box-shadow:2px 4px 8px #47290580}
#rd .book div{width:57%;font:italic clamp(16px,2.4vw,24px)/1.4 Georgia}
#rd .book b{font:600 10px system-ui;letter-spacing:.16em;display:block;margin-bottom:8px}
#rd .skip{background:none;border:0;font:13px system-ui;color:#cead82;text-decoration:underline;margin:6px 0 0}
@media(max-height:480px){#rd{padding:5px}#rd .art{width:min(56vh,90%)}#rd h1{font-size:23px;margin:2px auto}#rd p{margin:5px auto;font-size:16px}#rd .seal{width:70px}#rd .book{padding:2%;width:65%}}
`;
function picture(content){
  return '<svg viewBox="0 0 640 258" aria-hidden="true"><defs><linearGradient id="paper" x2=".24" y2="1"><stop stop-color="#fee1a3"/><stop offset="1" stop-color="#b16b3f"/></linearGradient><pattern id="grain" width="11" height="8" patternUnits="userSpaceOnUse"><path d="M2 2h4M7 6h2" stroke="#713411" opacity=".14"/></pattern></defs><rect width="640" height="258" fill="url(#paper)"/>'+content+'<rect width="640" height="258" fill="url(#grain)"/></svg>';
}
function practice(right) {
  // The tip is on the side the player must cover.
  const a=right?494:144;
  return picture(`<circle cx="334" cy="115" r="94" fill="#ffebb0"/>
  <path fill="#ab7247" d="M0 145L140 64L261 157L407 103L463 137L600 45L640 80V249H0"/>
  <path fill="#74462e" d="M0 200L65 151L165 175L277 135L493 191L595 118L640 144V240H0"/>
  <path fill="#322424" d="M0 0H640V17H0ZM0 0H73L92 36H76V201H91V222H0ZM640 0H567L548 36H564V201H549V222H640ZM0 217H640V258H0Z"/>
  <g fill="#35251f"><path d="M268 231L283 119Q318 96 353 119L381 234Z"/><circle cx="317" cy="83" r="31"/><path d="M290 92Q317 122 345 90Q339 124 317 129Q295 122 290 92" fill="#ede0b3"/>
  <path d="M291 129L252 173L307 161M349 129L387 173L335 144" fill="none" stroke="#35251f" stroke-width="22" stroke-linecap="round"/></g>
  <path d="M286 72Q292 40 325 50Q347 52 349 80L335 66Q316 76 286 72" fill="#efe1b3"/>
  <g stroke="#e8c889" stroke-width="3" fill="none"><circle cx="305" cy="84" r="8"/><circle cx="330" cy="84" r="8"/><path d="M313 84H322M284 128L344 218"/></g>
  <path d="M${640-a} 247L${a} 45" stroke="#432111" stroke-width="13" stroke-linecap="round"/><path d="M${640-a} 243L${a} 41" stroke="#ba7739" stroke-width="3"/>
  <circle cx="${a}" cy="45" r="10" fill="#ffeab2" stroke="#9c3b1d" stroke-width="4"/>`);
}
function wall(open) {
  return picture(`<g fill="#482d21"><path d="M0 0H640V258H0Z"/>${[0,1,2,3,4,5].map(i=>'<rect y="15" width="86" height="234" x="'+(i*106+12)+'" fill="#915534"/>').join('')}</g>
  ${open?'<path fill="#181619" d="M206 258V98A114 88 0 0 1 434 98V258Z"/><path d="M196 258L304 113H336L444 258" fill="#67432b"/><path d="M222 228H418M246 199H394M265 173H375M281 151H359M297 130H343" stroke="#d5a569" stroke-width="6"/>':
    engravings.map((v,i)=>'<g transform="translate('+(102+i*171)+' 84) scale(1.25)" stroke="#ffe6ae" stroke-width="4" fill="none">'+v+'</g>').join('')}`);
}
function mural(){
  return picture(`<path fill="#784326" d="M0 198L115 43L240 180L294 118L390 207L525 122L640 209V258H0"/>
  <path d="M0 234Q60 195 122 218T280 213T411 189T522 160" stroke="#aad5c6" stroke-width="8" fill="none"/>
  <g transform="translate(399 62) scale(1.7)" fill="none" stroke="#40281f" stroke-width="4">${engravings[1]}</g>
  <g fill="#a4311c">${[436,460,484].map(x=>'<circle cx="'+x+'" cy="83" r="8"/>').join('')}</g>
  <path d="M10 21H630M10 239H630" stroke="#492c18" stroke-width="4"/>`);
}
export function openDiary(G,depart) {
  const seen=G.state.village.seen, box=document.createElement('section');
  box.id='rd'; box.setAttribute('role','dialog'); box.setAttribute('aria-label','Raghava’s diary');
  let active=true, controls=[], seq=[], light=16, asking=false;
  function gone(){active=false;box.remove();}
  function leave(){if(!active)return; gone();G.talk.endSheet();depart();}
  function pass(){
    if(!active)return;
    seen[keys[beats.indexOf(beat(seen))]]=true;G.save();
    if(!beat(seen))return leave();
    draw();
  }
  function skip(){
    if(!asking){asking=true;draw();return;}
    for(const k of keys)seen[k]=true;
    seen.skippedMemory=true;G.save();leave();
  }
  function draw(){
    seq=[];controls=[];box.replaceChildren();
    const el=(tag,parent,copy,cls)=>{const e=document.createElement(tag);if(copy)e.textContent=copy;if(cls)e.className=cls;parent.append(e);return e;};
    el('style',box,css);
    const page=el('article',box), k=beat(seen);
    const header=(when,title)=>{el('small',page,when);el('h1',page,title);};
    const art=picture=>{const e=el('div',page,'','art');e.innerHTML=picture;return e;};
    const line=t=>el('p',page,t);
    const reply=()=>{const p=el('p',page,'','reply');p.setAttribute('aria-live','polite');return p;};
    function btn(label,go,cls){
      const b=el('button',page,label,cls); b.type='button'; b.onclick=()=>{if(active&&controls.includes(b))go(b);};
      controls.push(b);return b;
    }
    function book(who,words){
      const m=el('div',page,'','art book'), img=el('img',m);img.src=portrait;img.alt='Raghava';
      const text=el('div',m);el('b',text,who);el('span',text,words);
    }
    if(asking){
      header('Skip the prologue?','The next stop is Velaneri');
      line('Grandfather is missing. His diary led to a hidden passage and a drawing of a well marked with three dots.');
      btn('Keep playing',()=>{asking=false;draw();});btn('Go to Velaneri',skip);
    }else if(k==='guard'||k==='return'){
      const right=k==='return';
      header('Vinay, age nine  ·  The courtyard',right?'One more, little fox.':'Watch the tip.');
      art(practice(right));
      line(right?'“Good. Now I change hands. Which side will you guard?”':'“Grandfather, when can I come on a dig?”  “When you can stop this stick.”');
      const p=reply(); p.textContent='Cover the side where the tip shines.';
      ['Guard left','Guard right'].forEach((label,i)=>btn(label,()=>{
        if(i===Number(right)){G.snd.knock(.3);pass();}
        else p.textContent='“You’re watching my hands. Look where the stick ends.”';
      }));
    }else if(k==='lesson'||k==='wall'){
      const adult=k==='wall', order=adult?[...route].reverse():route;
      header(adult?'Present day  ·  Behind the bookcase':'That afternoon  ·  The wooden chest',adult?'The same three carvings':'His second test');
      art(wall(false));
      line(adult?'The diary reads, “We left home, drew water and climbed the hill. Now walk me home.”':'“Tell me our walk in pictures. We left home, drew water, then climbed the hill.”');
      const p=reply();p.textContent=adult?'Press the carvings in the order of the return journey.':'Press the carvings in the order of the walk.';
      const seals=faces.map((name,i)=>{
        const b=btn(name,()=>{
          if(i!==order[seq.length]){
            seq=[];seals.forEach(a=>a.className='seal');
            p.textContent=adult?'The latch slips back. Where did the walk end?':'“From the beginning, Vinay. Where do we wake up?”';return;
          }
          G.snd.knock(.35);seq.push(i);b.className='seal picked';p.textContent=seq.map(j=>faces[j]).join('  ·  ');
          if(seq.length===3)pass();
        },'seal');
        b.innerHTML='<svg viewBox="0 0 72 72" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="3">'+engravings[i]+'</svg>'+name;
        return b;
      });
    }else if(k==='desk'){
      header('Years later  ·  The family house','The drawer that stuck');
      book('VINAY','Growing up, I heard a hundred stories about him finding water under a schoolyard. I wanted to be him.');
      line('Grandfather has been missing for twelve days. I pulled his desk drawer right out. His diary was taped underneath.');
      btn('Open his diary',()=>{G.snd.paper();pass();});
    }else if(k==='page'){
      header('The last entry','For my little fox');
      book('RAGHAVA','You always said you’d follow me. If my chair is still empty, look behind the bookcase. Remember our walk?');
      line('A pressed neem leaf marks the page. Three little dots. Our signal through the bedroom wall.');
      btn('Slide the bookcase aside',()=>{G.snd.creak();pass();});
    }else if(k==='stairs'){
      header('The family house','The wall moves');
      art(wall(true));line('Cool air brushes my knees. There were steps under our house all this time.');
      btn('Take the lamp downstairs',pass);
    }else if(k==='passage'){
      header('Beneath the house','Follow the painted channel');
      const surface=art(mural()), shade=el('div',surface,'','light');
      line('“When you lose the water, look for our three dots.”');
      const slider=el('input',page,'','lantern');slider.type='range';slider.min=0;slider.max=100;slider.value=light;
      slider.setAttribute('aria-label','Move the lamp across the mural');controls.push(slider);
      const p=reply(), found=btn('Examine the well',pass);
      const move=()=>{
        light=Number(slider.value);shade.style.cssText='--lamp:'+light+'%';
        found.disabled=Math.abs(light-72)>9;
        p.textContent=found.disabled?'Move the lamp with the slider or arrow keys.':'Three red dots, just above the well.';
      };
      slider.oninput=move;move();
    }else{
      header('Tucked into the stone','A ticket to Velaneri');
      book('RAGHAVA','Find the village well. Knock three times. If it answers, get my field notebook from the house with the blue door.');
      line('I know those knocks. They mean “I can hear you.”');
      btn('Take the bus',pass);
    }
    if(!asking&&k!=='ticket')btn('Skip prologue',skip,'skip');
    controls[0].focus();
  }
  const next=()=>{if(controls.includes(document.activeElement)&&document.activeElement.type!=='range')document.activeElement.click();};
  G.talk.sheet({gone,close:()=>{asking=!asking;draw();},next,key(e){
    const b=document.activeElement;
    if(b?.type==='range' && /^Arrow/.test(e.code)){
      e.preventDefault();b.value=Math.min(100,Math.max(0,Number(b.value)+(/Left|Down/.test(e.code)?-4:4)));b.oninput();return;
    }
    e.preventDefault();
    if(e.repeat)return;
    if(e.code==='Escape'){asking=!asking;draw();return;}
    if(['KeyE','Enter','Space'].includes(e.code))return next();
    if(/Arrow|Tab|Key[ADWS]/.test(e.code)){
      const list=controls.filter(x=>!x.disabled), d=/Left|Up|KeyA|KeyW/.test(e.code)||e.shiftKey?-1:1;
      list[(list.indexOf(b)+d+list.length)%list.length].focus();
    }
  }});
  document.body.append(box);draw();
}
