"""Level 1, Homecoming: both orders of the two errands, walking away from a talk, reloading at every stage, and the two save slots.
    python3 tests/village.py <folder with node_modules>"""
from harness import Game, Report, near, deps
D, R = deps(), Report(); DONE_COURT = dict(v=2, mode='seek', chapter='court', at=[1.0, 0, 6.0], spots={}, court=dict(opened=True, leaves=[1, 1, 0], hall=True, shrine=False, turn=[3, 1, 1], pulls=2, done=False, card=0, named=False))

class Village(Game):
    def __init__(self, save=None, **k):
        init = k.pop('init', ''); 
        if save is not None: init += 'if(!sessionStorage.v){sessionStorage.v=1;localStorage.setItem("koneru.campaign",%r)}' % save
        super().__init__(D, classic=False, init=init, **k)
    def N(self, n=30): self.js(f'for(let i=0;i<{n};i++)koneru.step(1/30)')
    @property
    def s(self): return self.js('JSON.parse(JSON.stringify(koneru.state.village))')
    def kept(self): return __import__('json').loads(self.stored('koneru.campaign') or 'null')
    def go(self, x, z, n=1500): self.js(f'(()=>{{const P=koneru.G.P;P.route({x},{z});for(let i=0;i<{n}&&P.path.length;i++)koneru.step(1/30)}})()'); self.N(8)
    def prompt(self): return self.js('koneru.G.P.near&&koneru.G.P.near.t()')
    def use(self, want): 
        got = self.prompt(); ok = got == want
        if ok: self.js('(()=>{const t=koneru.G.P.near;koneru.G.P.look(t);t.f()})()')
        return ok or print('      prompt was', got, 'at', self.pos())
    def line(self): return self.js('koneru.G.talk.on?koneru.G.talk.line:null')
    def nxt(self, n=1): [self.js('koneru.G.talk.next()') for _ in range(n)]
    def begin(self): self.js('koneru.click.wander()'); self.N(150)
    # ---- the errands
    def pot(self):
        self.go(1.1, 2.2); a = self.use(self.prompt() if self.prompt() in ('Talk to Lakshmi Amma', 'Go on talking') else 'Talk to Lakshmi Amma'); [self.nxt() for _ in range(3) if self.line() != 'ask']; self.js('koneru.G.talk.pick("help")'); self.nxt(); self.N(40); b = self.s['step'] == 1; self.follow(); self.go(16.4, 33.4); self.N(20); c = self.use('Set the pot by the ring'); self.N(60); return a and b and c and self.s['step'] == 3
    def follow(self):
        for x, z in self.js('koneru.G.chapter.jump.way.filter((_,i)=>i%25==12).map(q=>[q[0],q[1]])'): self.go(x + .5, z)
    def note(self):
        self.go(4.4, 4.2); a = self.use('Open the blue door'); self.N(40); b = self.js('koneru.G.chapter.inside'); self.go(199.7, -.75); c = self.use('Open the notebook'); self.nxt(); self.N(20); d = self.s['note']; self.go(198.0, 1.3); e = self.use('Go outside'); self.N(40); return a and b and c and d and e and not self.js('koneru.G.chapter.inside')
    def end(self):
        self.N(70); a = self.s['called']; self.go(1.5, -.4); b = self.use('Talk to Kavya'); self.nxt(3); self.N(175); return a and b and self.s['done'] and self.js('koneru.G.ui.panel') == 'level'

print('first visit'); g = Village(); R('starts in the village', g.js('koneru.G.chapter.id') == 'village'); R('no Continue without a save', g.js('mAgain.hidden')); R('the first prototype is offered', not g.js('mCourt.hidden') and g.js('mCourt.textContent') == 'The Stepwell Court')
g.js('koneru.click.wander()'); g.N(20); R('the bus arrives first', g.js('koneru.G.chapter.filming')); R('he cannot walk while it does', not g.js('koneru.G.P.near')); g.N(125); R('control within six seconds', not g.js('koneru.G.chapter.filming')); R('standing where the painting has him', near(g.pos(), [-2.35, 0, 7.05], .15), g.pos()); R('both errands offered', 'Lakshmi' in g.js('task.textContent') and 'blue door' in g.js('task.textContent'))
print('walking away from a talk'); g.go(1.1, 2.2); g.use('Talk to Lakshmi Amma'); g.nxt(); R('second line', g.line() == 'two'); g.js('koneru.G.talk.leave()'); g.N(10); R('he can leave', g.line() is None and g.s['step'] == 0); R('she remembers', g.prompt() == 'Go on talking', g.prompt()); g.page.reload(); g.ready(); g.js('koneru.click.again()'); g.N(70); g.use('Go on talking'); R('and after a reload too', g.line() == 'two', g.line())
g.nxt(2); g.js('koneru.G.talk.pick("queue")'); g.nxt(); R('a question returns to the choice', g.line() == 'ask'); R('the asked one is marked', g.js('tkPick.querySelectorAll(".done").length') == 1); g.js('koneru.G.talk.leave()'); g.N(10)
print('pot first'); g.go(-2, 6); R('the pot reaches the last house', g.pot(), g.s); R('exactly two of her pots', g.js('koneru.G.chapter.pots.own.filter(p=>p.parent&&p.visible).length') == 2); p = g.js('koneru.G.chapter.pots.own[0].position.toArray()'); R('at the ring', near(p, [17.0, .06, 33.95], .02), p); g.N(300); R('talk at her door', g.go(17.2, 35.4) or g.use('Talk to Lakshmi Amma')); g.nxt(2); R('she says which door, because he has not been', g.line() == 'nest' and (g.nxt() or g.line() == 'door'), g.line()); g.nxt(); R('Kavya has not called yet', not g.s['called']); R('the notebook', g.note(), g.s); R('Kavya calls, and the level ends', g.end(), g.s)
R('the way on is offered, and it exists', not g.js('lvNext.hidden') and g.js('lvNext.textContent') == 'Continue to The Last Well'); g.js('koneru.click.resume()'); g.N(10); R('he can keep exploring', g.js('koneru.st.on') and not g.js('koneru.G.ui.panel')); g.js('koneru.click.title()'); R('chapters now listed', not g.js('mChap.hidden')); q = g.kept()['village']; R('saved as finished', q['done'] and q['step'] == 3); g.page.reload(); g.ready(); g.js('koneru.click.again()'); g.N(30); p2 = g.js('koneru.G.chapter.pots.own[0].getWorldPosition(new koneru.THREE.Vector3()).toArray()'); R('the pot is where he left it', near(p, p2, .01), p2); R('nothing calls again', not g.js('koneru.G.talk.on') and g.s['done'])
print('new journey'); g.js('koneru.click.title();koneru.click.seek()'); g.N(150); s = g.s; R('starts over', s['step'] == 0 and not s['note'] and not s['done'] and s['said'] == {}); R('Seeker is kept', g.js('koneru.state.mode') == 'seek'); R('her pots are back at the well', g.js('koneru.G.chapter.pots.own.every(p=>p.parent!==koneru.hero.root)&&koneru.G.chapter.pots.own[0].position.x<3')); g.close()

print('notebook first'); g = Village(); g.begin(); R('the notebook', g.note(), g.s); R('Kavya waits for the pot', not g.s['called']); R('one errand left', 'Lakshmi' in g.js('task.textContent')); R('the pot', g.pot(), g.s); g.N(120); R('Kavya calls from far off', g.s['called']); R('the level ends', g.end(), g.s); R('no errors', not g.errors, g.errors); g.close()

print('stopping half way'); g = Village(); g.begin(); g.go(1.1, 2.2); g.use('Talk to Lakshmi Amma'); g.nxt(3); g.js('koneru.G.talk.pick("help")'); g.nxt(); g.N(40); R('he is slower with the pot', g.js('koneru.G.P.cap') == 1.32); g.go(3.2, 9.4); g.js('koneru.G.save()'); at = g.pos(); w = g.s['walked']; g.page.reload(); g.ready(); g.js('koneru.click.again()'); g.N(5); R('reload: still carrying', g.s['step'] == 1 and g.js('koneru.G.chapter.pots.own[0].parent===koneru.hero.root')); R('in the same place', near(g.pos(), at, .3), (g.pos(), at)); R('she has not gone back', g.s['walked'] >= w - .05)
g.go(4.0, 4.2); R('no door with full hands', g.use('The blue door') and not g.js('koneru.G.chapter.inside')); g.go(5.2, 17.0); g.N(45); R('he may set it down', g.use('Set the pot down')); g.N(30); s = g.s; R('it stands there', s['step'] == 2 and near(g.js('koneru.G.chapter.pots.own[0].position.toArray()'), s['pot'], .02)); g.go(2.6, 6.5); g.js('koneru.G.save()'); g.page.reload(); g.ready(); g.js('koneru.click.again()'); g.N(10); R('reload: still there', near(g.js('koneru.G.chapter.pots.own[0].position.toArray()'), s['pot'], .02)); g.go(s['pot'][0] - .6, s['pot'][2] - .6); R('and can be picked up', g.use('Pick the pot up')); g.N(30); g.follow(); g.go(16.4, 33.4); R('and delivered', g.use('Set the pot by the ring')); g.N(60); R('one pot, not two', g.js('(()=>{const g=koneru.G.chapter.pots.own[0].geometry;let n=0;koneru.scene.traverse(o=>{if(o.geometry===g)n++});return n})()') == 1 and g.s['step'] == 3 and g.s['pot'] is None)
print('indoors'); g.go(4.4, 4.2); g.use('Open the blue door'); g.N(40); g.js('koneru.G.save()'); g.page.reload(); g.ready(); g.js('koneru.click.again()'); g.N(10); R('reload inside the house', g.js('koneru.G.chapter.inside') and g.js('koneru.G.chapter.room.g.visible') and g.pos()[0] > 190); g.close()

print('two saves'); import json; g = Game(D, save=DONE_COURT, classic=False); R('an old court save does not start the campaign', g.js('koneru.G.chapter.id') == 'village' and g.js('mAgain.hidden')); g.js('koneru.click.wander()'); g.js('for(let i=0;i<150;i++)koneru.step(1/30);koneru.G.save()'); R('a new journey leaves it alone', json.loads(g.stored()) == DONE_COURT); R('and keeps its own', json.loads(g.stored('koneru.campaign'))['chapter'] == 'village'); g.open('#court'); R('#court opens the first prototype', g.js('koneru.G.chapter.id') == 'court' and not g.js('mAgain.hidden')); g.js('koneru.click.again();for(let i=0;i<20;i++)koneru.step(1/30)'); R('with its progress', g.js('koneru.state.court.leaves.join()') == '1,1,0' and g.js('koneru.state.mode') == 'seek'); R('and a way back', g.js('mCourt.textContent') == 'Back to the Village'); g.open(''); R('the village is still there', g.js('koneru.G.chapter.id') == 'village' and not g.js('mAgain.hidden')); g.close()

print('leaving and coming back'); g = Village(); n = g.js('''(async()=>{const m=await import('./src/chapters/index.js'),k=koneru;m.CHAPTERS.push({id:'yard',name:'yard',load:()=>import('./src/chapters/yard.js'),files:{},fresh:()=>({opened:false,visits:0}),clean:c=>c,status:()=>'',finished:()=>false});k.state.yard={opened:false,visits:0};k.state.village.arrived=true;k.play();const out=[],go=id=>new Promise(r=>k.travel(id,()=>{k.play();r()}));for(let i=0;i<3;i++){await go('yard');await go('village');for(let j=0;j<10;j++)k.step(.03);k.draw();out.push([k.R.info.memory.geometries,k.R.info.memory.textures,k.R.info.programs.length].join())}return out})()'''); R('nothing piles up on the graphics chip', len(set(n)) == 1, n); g.close()

print('odd saves'); 
for name, v in (('damaged', '{"v":2,"village":{"step":9,"pot":[1],"walked":"x","seen":4,"said":{"pot":7}},"at":[null,0,1]}'), ('empty', '{}'), ('not a save', '[1,2]'), ('garbage', '{{{')):
    g = Village(save=v); g.js('koneru.play()'); g.N(30); R(name, not g.errors and g.js('Number.isFinite(koneru.pos.x)'), g.errors); g.close()
R.end()
