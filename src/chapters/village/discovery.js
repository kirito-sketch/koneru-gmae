import { drawCuts } from './mark.js';

// The chapter owns each sheet. Leaving, replaying or closing releases all handlers.
function panel(G, title, text) {
  const box = document.createElement('section');
  box.setAttribute('role','dialog'); box.setAttribute('aria-label',title);
  box.style.cssText = 'position:fixed;left:50%;bottom:5%;transform:translateX(-50%);width:min(440px,92vw);max-height:89dvh;overflow:auto;box-sizing:border-box;padding:18px;background:#211910f7;color:#fff1ce;border:1px solid #ba9050;border-radius:12px;box-shadow:0 10px 40px #12090088;text-align:center;z-index:30;font:17px/1.35 Georgia,serif;pointer-events:auto';
  const make = (tag, value) => { const e = document.createElement(tag); e.textContent=value; box.append(e); return e; };
  make('strong',title).style.color='#f5c777';
  const copy = make('p',text); copy.style.margin='8px auto'; copy.setAttribute('aria-live','polite');
  const canvas=make('canvas',''); canvas.width=640; canvas.height=238;
  canvas.style.cssText='width:100%;max-height:29dvh;object-fit:contain;margin:8px auto';
  const c=canvas.getContext('2d'), buttons=[];
  let alive=true;
  function gone() { alive=false; box.remove(); }
  function close() { if (!alive) return; gone(); G.talk.endSheet(); }
  function button(label,fn) {
    const b=make('button',label);
    b.style.cssText='display:inline-block;border:1px solid #b89158;border-radius:6px;color:#fff2d3;padding:6px 12px;min-height:44px;margin:4px;background:#43321f;font:16px Georgia,serif';
    b.onfocus=()=>b.style.outline='2px solid #ffe49b'; b.onblur=()=>b.style.outline='';
    b.onclick=()=>{ if (alive) fn(); }; buttons.push(b); return b;
  }
  function open() {
    button('Back',close);
    const next=()=>{ if (buttons.includes(document.activeElement)) document.activeElement.click(); };
    G.talk.sheet({ gone, close, next, key(e) {
      e.preventDefault();
      if (e.repeat) return;
      if (e.code==='Escape') return close();
      if (['Enter','Space','KeyE'].includes(e.code)) return next();
      let dir=/Left|Up|KeyA|KeyW/.test(e.code)||e.shiftKey ? -1:1;
      if (/Arrow|Tab|Key[ASDW]/.test(e.code)) {
        const usable=buttons.filter(b=>!b.disabled);
        usable[(usable.indexOf(document.activeElement)+dir+usable.length)%usable.length].focus();
      }
    } });
    document.body.append(box); buttons[0].focus();
  }
  return { c,copy,button,open,close };
}

export function grooves(G, seen, choose) {
  const {c,copy,button,open,close}=panel(G,'Under the pot','The pot is dry inside. Two grooves run beneath it. Which one still carries water?');
  c.fillStyle='#b48b61'; c.fillRect(0,0,640,238);
  const line=(path,width,color)=>{ c.strokeStyle=color; c.lineWidth=width; c.lineCap='round'; c.stroke(new Path2D(path)); };
  for(let i=0;i<350;i++){c.fillStyle=i%2?'#8b63484d':'#fff2c133';c.fillRect((i*59)%640,(i*i*13)%238,2+i%8,2);}
  const a='M320 0 Q340 96 235 107 T55 222', b='M320 0 Q320 96 420 130 T574 232';
  for (const path of [a,b]) { line(path,49,'#e7bc83'); line(path,40,'#735136'); }
  line(a,29,'#bc8b54'); line(b,30,'#394b48'); line(b,5,'#93cac0');
  c.fillStyle='#f3d19d';
  for(let i=0;i<24;i++) c.fillRect(118+i*5,101+Math.sin(i*.6)*9+(24-i)*1.8,6,4);
  for(const [x,y] of [[414,121],[455,139],[503,169]]) {
    c.beginPath(); c.ellipse(x,y,10,6,.5,0,Math.PI*2); c.fillStyle='#bce6df'; c.fill();
  }
  const dry=button('Brush the loose grit',()=>{ choose(false); reveal(); wet.focus(); });
  const wet=button('Clear the dark seam',()=>{ close(); choose(true); });
  function reveal(){ dry.disabled=true; dry.style.opacity='.45'; copy.textContent='The grit falls away as dry dust. Beads cling to the other groove.'; line(a,21,'#926137'); }
  open(); if(seen.dust) { reveal(); wet.focus(); }
}

export function compare(G, done) {
  const {c,copy,button,open,close}=panel(G,'Raghava’s notebook','Slide the three pencil dots onto the cuts in the stone.');
  let offset=-2;
  function draw() {
    c.fillStyle='#ceb184'; c.fillRect(0,0,640,238);
    c.save(); c.translate(140,0); drawCuts(c,360,238); c.restore();
    c.fillStyle='#165665'; c.strokeStyle='#fff4bd'; c.lineWidth=3;
    for(const [x,y] of [[-.285,-.11],[.02,.135],[.29,-.17]]) {
      c.beginPath(); c.arc(320+x*357+offset*47,119+y*357*.9,10,0,Math.PI*2); c.fill(); c.stroke();
    }
    copy.textContent=offset===0?'All three dots meet the cuts.':(G.state.mode==='seek'?'Line up the dots with the cuts.':'Slide the dots '+(offset<0?'right':'left')+' to line up the marks.');
  }
  button('‹ Left',()=>{offset=Math.max(-3,offset-1); draw();});
  const right=button('Right ›',()=>{offset=Math.min(3,offset+1); draw();});
  button('Compare',()=>{ if(offset!==0){copy.textContent='The middle dot misses its cut. Slide the page and try again.';return;} close(); done(); });
  draw(); open(); right.focus();
}

// A still framed from the actual well, with the old waterline restored only in this shot.
export function memoryFrame() {
  const frame=document.createElement('aside');
  frame.style.cssText='position:fixed;inset:5%;pointer-events:none;border:5px solid #f7e4bf;box-shadow:0 0 0 100vmax #120e0cc4;display:flex;align-items:flex-end;justify-content:center;z-index:3';
  const caption=document.createElement('div');
  caption.style.cssText='background:#f7e4bf;color:#312213;padding:12px 18px;text-align:center;font:clamp(16px,2.5vw,25px) Georgia,serif';
  caption.textContent='Kavya  ·  Tuesday     “Vinay, the well was full. Look at it when you get off the bus.”';
  frame.append(caption);
  return frame;
}

// Optional assistance lives with the objective. It never completes the interaction.
export function routeButton(G, current) {
  const b=document.createElement('button');
  b.style.cssText='pointer-events:auto;grid-column:2;justify-self:start;padding:0 14px;min-height:44px;margin-top:5px;font-size:16px;color:#ffebba;background:#21180dd9;border:1px solid #ddbd78;border-radius:8px';
  let walking=false, name='', route=null;
  function hide(){ b.remove(); walking=false; }
  function refresh() {
    const goal=current();
    if (!goal || G.state.mode==='seek' || !G.playing || G.talk.on || G.ui.panel || G.chapter.filming || G.V.cut) return hide();
    const [title,,x,z]=goal, p=G.P;
    if (x===undefined || (!walking && Math.hypot(p.pos.x-x,p.pos.z-z)<1.65)) return hide();
    if (walking && name!==title && p.path===route) p.halt();
    if (name!==title || !p.path.length || route!==p.path) walking=false;
    name=title;
    const label=walking?'Stop walking':'Walk there';
    if(b.textContent!==label) b.textContent=label;
    if(!b.isConnected) G.$('quest').append(b);
  }
  b.onclick=()=>{
    const goal=current();
    if(!goal || goal[0]!==name || G.P.busy>0 || G.P.air || G.talk.on || G.ui.panel || G.V.cut || G.moving) return;
    G.P.halt();
    if(!walking) {
      G.P.route(goal[2],goal[3]);
      if (!G.P.path.length) G.ui.say(goal[1],4);
    }
    route=G.P.path; walking=!!route.length; G.$('view').focus(); refresh();
  };
  return {hide,refresh};
}
