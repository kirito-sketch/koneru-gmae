"""Vinay's movement, checked by number: boots that hold still, clear steps, walls that stop the feet, and the same result at any frame rate.
    python3 tests/animation.py <folder with node_modules>            add a word to run only the checks whose name holds it
It opens #animations, which runs the same body and motion code as the game. Numbers do not judge acting: watch the page for that."""
import json, sys
from harness import Game, Report, deps
R, only = Report(), sys.argv[2] if len(sys.argv) > 2 else ''
def check(name, ok, detail=''):
    if only in name: R(name, ok, detail)
g = Game(deps(), hash='#animations', size=(480, 420)); asked = []; g.page.on('request', lambda r: asked.append(r.url))
g.js("import('/src/review/measure.js').then(m=>{window.MM=m.measure})")
m = lambda id, old=0: g.js(f"(()=>{{review.choose('{id}');const k=review.cache['{id}'];return MM(review.{'was' if old else 'now'},k[{old}],review.world)}})()")
print('  metres a boot slides for every metre he travels (before the rebuild, after)')
for id, most in dict(walk=.05, run=.02, startwalk=.05, startrun=.04, stop=.05, stoprun=.03, pace=.03, left=.05, right=.05, back=.06, backrun=.04, up=.04, down=.04, uneven=.05, wall=.06, jumprun=.02).items():
    a, b = m(id), m(id, 1); print(f"      {id:10} {b['slidePerMetre']:.3f}  {a['slidePerMetre']:.3f}     lowest sole {b['sink'] * 100:5.1f} cm  {a['sink'] * 100:5.1f} cm")
    check(f'{id}: planted boots hold still', a['slidePerMetre'] < most, a['slidePerMetre'])
    if id not in ('up', 'uneven'): check(f'{id}: boots do not sink into the ground', a['sink'] > -.006, a['sink'])
for id in ('idle', 'jump', 'land', 'push', 'lever', 'pick', 'tap'): a = m(id); check(f'{id}: boots hold still', a['slid'] < .02, a['slid'])
check('walk: never both boots off the ground', m('walk')['airborne'] == 0); check('run: has a moment in the air', .2 < m('run')['airborne'] < .6, m('run')['airborne'])
# the wall takes his speed away, so his legs must rest while the key is still held
w = g.js("(()=>{review.choose('wall');const F=review.cache.wall[0].filter(f=>f.t>3&&f.t<3.35);return {speed:Math.max(...F.map(f=>f.speed)),states:[...new Set(F.map(f=>f.state))],steps:F.flatMap(f=>f.steps).length}})()"); check('wall: feet stop running when he is blocked', w['speed'] < .05 and w['steps'] == 0 and w['states'] == ['idle'], w)
# every sound of a step comes from a boot that has just touched down
s = g.js("(()=>{review.choose('walk');const F=review.cache.walk[0];let n=0,bad=0;F.forEach((f,i)=>f.steps.forEach(([s])=>{n++;if(!f.feet[s].on||(i&&F[i-1].feet[s].on))bad++}));return [n,bad]})()"); check('walk: one step sound for each landing, at that moment', s[0] > 10 and s[1] == 0, s)
# the same walk, run, turn and stop at 24, 60 and 144 frames a second
play = lambda fps: g.js(f"""(()=>{{const A=review.now;A.start([0,-20,0]);let n=0;const h=A.hero.step;A.hero.step=()=>{{n++}};const W=t=>t<2?{{x:0,z:1,want:1.9}}:t<4?{{x:0,z:1,want:4.8}}:t<5?{{x:1,z:0,want:1.9}}:{{}};
  for(let i=0;i<6.5*{fps};i++)A.step(1/{fps},W(i/{fps}));A.hero.step=h;return [A.pos.x,A.pos.z,n]}})()""")
a, b, c = play(24), play(60), play(144); check('24, 60 and 144 frames a second end in the same place', all(abs(q[i] - b[i]) < .15 for q in (a, c) for i in (0, 1)), [a, b, c]); check('24, 60 and 144 frames a second take the same steps', max(a[2], b[2], c[2]) - min(a[2], b[2], c[2]) <= 1, [a, b, c])
# he answers quickly
q = g.js("""(()=>{const A=review.now,o={};for(const [n,v] of [['walk',1.9],['run',4.8]]){A.start([0,-20,0]);let t=0;while(A.B.speed<v*.9&&t<3){A.step(1/120,{x:0,z:1,want:v});t+=1/120}o[n]=t;for(let i=0;i<120;i++)A.step(1/120,{x:0,z:1,want:v});const z=A.pos.z;t=0;while(A.B.speed>.05&&t<3){A.step(1/120,{});t+=1/120}o[n+'Stop']=t;o[n+'Slide']=A.pos.z-z}return o})()"""); print('     ', {k: round(v, 2) for k, v in q.items()}); check('walks within a third of a second', q['walk'] < .34, q); check('runs within three quarters of a second', q['run'] < .75, q); check('stops from a run within half a second', q['runStop'] < .6, q)
# bones keep their length and no knee bends the wrong way (the satchel is not a limb: it slides in along its strap when he bends)
b = g.js("""(()=>{let worst=0,knee=9;const N=review.now.hero.mesh.skeleton.bones,ix=n=>N.findIndex(b=>b.name===n),d=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]);for(const id of ['walk','run','back','up','down','kneel','jump','pick','lever']){review.choose(id);const F=review.cache[id][0],first=N.map((b,i)=>{const p=b.name==='bag'?-1:N.indexOf(b.parent);return p<0?0:d(F[0].joints[i],F[0].joints[p])});
  for(const f of F){N.forEach((b,i)=>{const p=(b.name==='bag'?-1:N.indexOf(b.parent));if(p>=0)worst=Math.max(worst,Math.abs(d(f.joints[i],f.joints[p])-first[i]))});const s=Math.sin(f.yaw),c=Math.cos(f.yaw);for(const L of 'LR'){const [h,k,a]=['th','sh','ft'].map(n=>f.joints[ix(n+L)]),u=[k[0]-h[0],k[1]-h[1],k[2]-h[2]],l=[a[0]-k[0],a[1]-k[1],a[2]-k[2]];knee=Math.min(knee,(u[1]*l[2]-u[2]*l[1])*c-(u[0]*l[1]-u[1]*l[0])*s)}}}return {worst,knee}})()"""); check('limbs keep their length', b['worst'] < .001, b); check('knees only bend forwards', b['knee'] > -.002, b)
j = g.js("""(()=>{const o={},N=review.now.hero.mesh.skeleton.bones.length;for(const c of review.CLIPS){review.choose(c.id);const F=review.cache[c.id][0],J=F.map(f=>{const s=Math.sin(f.yaw),k=Math.cos(f.yaw);return f.joints.map(([x,y,z])=>{x-=f.p.x;z-=f.p.z;return [x*k-z*s,y,x*s+z*k]})});let m=0;for(let i=2;i<F.length;i++)for(let n=0;n<N;n++){const [a,b,q]=[J[i][n],J[i-1][n],J[i-2][n]];m=Math.max(m,Math.hypot(a[0]-2*b[0]+q[0],a[1]-2*b[1]+q[1],a[2]-2*b[2]+q[2]))}o[c.id]=m}return o})()"""); print('      largest sudden change of any joint, cm per frame', {k: round(v * 100, 1) for k, v in j.items() if v > .06}); check('no joint snaps from one frame to the next', max(j.values()) < .21, j)
h = g.js("(()=>{const o={};for(const id of ['walk','run']){review.choose(id);const N=review.now.hero.mesh.skeleton.bones.findIndex(b=>b.name==='head'),y=review.cache[id][0].map(f=>f.joints[N][1]);o[id]=Math.max(...y)-Math.min(...y)}return o})()"); print('      head rises and falls', {k: f'{v * 100:.1f} cm' for k, v in h.items()}); check('walk: the head stays steady', h['walk'] < .07, h)
c = g.js("(()=>{const A=review.now;A.start([0,-20,0]);for(let i=0;i<600;i++)A.step(1/60,{x:0,z:1,want:1.9});const t=performance.now();for(let i=0;i<6000;i++)A.hero.update(1/60,{ground:()=>0});return (performance.now()-t)/6000})()"); print(f'      one update of his whole body: {c * 1000:.0f} microseconds on this machine'); check('his movement costs next to nothing', c < .5, c)
check('the review page never loads the court or the game', not any('chapters/court.js' in u or 'src/main.js' in u for u in asked), [u for u in asked if 'court' in u][:3]); check('no errors', not g.errors, g.errors); g.close()
n = Game(deps(), size=(480, 270), options={'skip': 1}); check('normal play never loads the review files', n.js("performance.getEntriesByType('resource').every(r=>!/src\\/review\\//.test(r.name))")); n.close(); R.end()
