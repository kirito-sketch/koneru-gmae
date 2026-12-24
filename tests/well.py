"""Level 2, The Last Well, and the way into it from Level 1, played with the player's own actions.
python3 tests/well.py <folder with node_modules>"""
from harness import *
D = deps(); R = Report(); HOME = dict(arrived=True, opened=True, step=3, note=True, called=True, done=True, walked=60)

class Well(Game):
    def __init__(self, save, **k): super().__init__(D, classic=False, init='if(!sessionStorage.v){sessionStorage.v=1;localStorage.setItem("koneru.campaign",%s)}' % json.dumps(json.dumps(save) if not isinstance(save, str) else save) + k.pop('init', ''), options=dict(gfx='Low', motion='Full', sound=False, voice='English'), **k)
    def N(self, t): self.js(f'for(let i=0;i<{round(t * 30)};i++)koneru.step(1/30)')
    s = property(lambda self: self.js('JSON.parse(JSON.stringify(koneru.state.well))'))
    prompt = property(lambda self: self.js('koneru.G.P.near&&koneru.G.P.near.t()')); said = property(lambda self: self.js('say.textContent')); task = property(lambda self: self.js('task.textContent')); panel = property(lambda self: self.js('koneru.G.ui.panel')); id = property(lambda self: self.js('koneru.G.chapter.id'))
    def go(self, x, z): self.js(f'(()=>{{const P=koneru.G.P;P.route({x},{z});for(let i=0;i<1500&&P.path.length;i++)koneru.step(1/30)}})()'); self.N(.4)
    def use(self, want, t=0):
        got = self.prompt
        if got != want: print('      wanted', want, 'but the prompt was', got, 'at', self.pos()); return False
        self.js('(()=>{const t=koneru.G.P.near;koneru.G.P.look(t);t.f()})()'); self.N(t); return True
    def talk(self, n=14):
        for _ in range(n):
            if not self.js('koneru.G.talk.on'): break
            self.js('koneru.G.talk.next()')
        self.N(.5)
    def play_on(self): self.js('koneru.click.again()'); self.N(.4)
    def again(self): self.js('koneru.G.save()'); self.page.reload(); self.ready(); self.play_on()                                 # close the browser and come back
    def move(self, how='koneru.G.onward()', to='well'): self.js(f'new Promise((r,x)=>{{{how};const t=Date.now(),f=()=>{{if(koneru.G.chapter?.id==="{to}"&&!koneru.G.moving)r(1);else Date.now()-t>60000?x("too long"):setTimeout(f,40)}};f()}})')

def at_well(well=None, at=(1.6, .575, -.4), mode='wander', **k):
    g = Well(dict(v=2, mode=mode, chapter='well', at=list(at), spots=dict(well=list(at)), village=HOME, well=dict(dict(opened=True), **(well or {}))), **k); g.play_on(); return g
STAGE = dict(rope=dict(pulls=4), cuts=dict(pulls=4, cuts=True), matched=dict(pulls=4, cuts=True, matched=True, said=dict(suri=dict(at=None, asked=[], over=True), cup=dict(at=None, asked=[], over=True)), seen=dict(start=True, cup=True))); STAGE['ran'] = dict(STAGE['matched'], board=2, gate=True, pours=3, ran=True)

print('from Level 1'); g = Well(dict(v=2, mode='seek', chapter='village', at=[1.6, .575, -.4], village=HOME)); keep = g.js('JSON.stringify(koneru.state.village)'); g.play_on(); R('an older finished save offers the next level', g.js('koneru.G.following().id') == 'well'); g.js('koneru.G.ui.open("pause")'); R('in the pause menu, by name', g.js('!pNext.hidden&&pNext.textContent').startswith('Continue to The Last Well'), g.js('pNext.textContent')); g.js('koneru.G.ui.shut()'); was = g.pos(); objects = g.js('koneru.G.chapter.world!=null'); g.move(); R('the level opens', g.id == 'well'); R('he is where he was', near(g.pos(), was, .4), (was, g.pos())); R('hints stay as chosen', g.js('koneru.state.mode') == 'seek'); R('Level 1 is untouched', g.js('JSON.stringify(koneru.state.village)') == keep); R('the save says so', json.loads(g.stored('koneru.campaign'))['chapter'] == 'well'); R('and the court save is not made', g.stored() is None); g.N(4); R('there is something to do', len(g.task) > 5, g.task); g.close()
g = Well(dict(v=2, mode='wander', chapter='village', at=[3, 0, 9], village=dict(HOME, step=2, done=False))); g.play_on(); R('an unfinished Level 1 offers nothing', g.js('koneru.G.following()') is None); g.js('koneru.G.ui.open("pause")'); R('no button either', g.js('pNext.hidden')); g.close()

print('a failed download'); g = Well(dict(v=2, mode='wander', chapter='village', at=[2.9, 0, 9.4], village=HOME)); g.play_on(); was = g.pos(); g.blocked.add('/well.js'); g.js('new Promise(r=>{koneru.G.onward();const f=()=>koneru.G.ui.panel==="lost"?r(1):setTimeout(f,40);f()})'); R('says so', 'The Last Well could not be reached' in g.js('lostText.textContent')); R('he is where he was', g.id == 'village' and near(g.pos(), was, .1), g.pos()); R('the save is as before', json.loads(g.stored('koneru.campaign'))['chapter'] == 'village'); g.js('koneru.click.resume()'); g.N(1); g.go(3.4, 10.5); R('and he can walk on', near(g.pos(), [3.4, g.pos()[1], 10.5], .5), g.pos()); g.js('new Promise(r=>{koneru.G.onward();const f=()=>koneru.G.ui.panel==="lost"?r(1):setTimeout(f,40);f()})'); g.blocked.clear(); g.move('koneru.click.retry()'); R('Try Again opens it', g.id == 'well' and not g.panel); g.close()
g = Well(dict(v=2, mode='wander', chapter='village', at=[2.9, 0, 9.4], village=HOME)); g.play_on(); g.js('(async()=>{const m=(await import("./src/chapters/well.js")).default,real=m.level;let n=0;m.level=async(...a)=>{if(!n++){await real(...a);throw Error("test")}return real(...a)}})()'); g.js('new Promise(r=>{koneru.G.onward();const f=()=>koneru.G.ui.panel==="lost"?r(1):setTimeout(f,40);f()})'); R('a level that breaks while opening is taken back', g.id == 'village' and near(g.pos(), [2.9, 0, 9.4], .3) and json.loads(g.stored('koneru.campaign'))['chapter'] == 'village'); g.js('koneru.click.resume()'); g.N(1); g.move('koneru.G.onward()'); R('and can be opened after that', g.id == 'well'); g.close()

for mode in ('wander', 'seek'):
    print('all of Level 2,', mode); g = at_well(mode=mode); g.N(3.5); checks = []
    g.go(2.9, -1.1); R('the rope', g.use('Take the rope', 1.9)); g.talk(); g.again(); R('reload with a slack rope', g.s['pulls'] == 0 and not g.js('koneru.G.moving')); g.go(2.9, -1.1); g.use('Take the rope', 1.9); g.talk()
    for i in range(2): R(f'pull {i + 1}', g.use('Pull', 1.9))
    g.again(); R('reload half way up keeps the pulls', g.s['pulls'] == 2); g.go(2.9, -1.1); g.use(g.prompt, 1.9)
    while g.s['pulls'] < 4 and g.prompt == 'Pull': g.use('Pull', 1.9)
    R('the bucket is up', g.s['pulls'] == 4); g.again(); R('reload with the bucket up', g.s['pulls'] == 4); g.N(4)
    if not g.js('koneru.G.talk.on') and not g.s['cuts']: g.use('Look at the wall behind the bucket', .5)
    g.talk(); R('the cuts are read', g.s['cuts']); g.again(); R('reload with the cuts found', g.s['cuts'] and not g.s['matched']); g.go(1.1, -.3) if not g.prompt else None
    if g.prompt != 'Hold the notebook to the wall': g.go(2.0, -.6)
    R('the notebook', g.use('Hold the notebook to the wall', 9)); R('matches', g.s['matched']); g.again(); R('reload after the match', g.s['matched'])
    for _ in range(6):
        if g.s['said'].get('cup', {}).get('over'): break
        g.go(5.0, -2.6); g.N(1.5); (g.prompt or '').startswith('Talk') and g.use(g.prompt, .3); g.talk()
    R('Suri explains the cup', g.s['said'].get('cup', {}).get('over'), g.s['said'])
    def pour(t=5.5): g.go(2.55, -.75); a = g.use('Dip the cup', 1.7); g.go(1.75, -1.75); return a and g.use('Pour the cup', t)
    R('first pour', pour()); R('it leaks away', not g.s['ran'] and g.s['pours'] == 1, g.s); R('the game says what was seen', 'weeds' in g.said, g.said)
    g.go(2.45, -2.75); R('lift the board', g.use('Lift the spare board', 2)); g.again(); R('reload with the board', g.s['board'] in (0, 1), g.s['board'])
    if g.s['board'] == 0: g.go(2.45, -2.75); g.use('Lift the spare board', 2)
    g.go(.75, -2.75); R('slide it in', g.use('Slide the board into the field slot', 2.2)); R('second pour', pour()); R('still not the way', not g.s['ran']); g.again(); R('reload in the middle of the puzzle', g.s['board'] == 2 and not g.s['gate'] and g.s['pours'] == 2, g.s)
    g.go(.8, -1.7); R('open the lane gate', g.use('Open the lane gate', 2)); R('third pour', pour(16)); R('the water runs', g.s['ran']); g.again(); R('reload after the run', g.s['ran']); g.N(3)
    if not g.js('koneru.G.talk.on') and not g.s['lip']: g.go(1.7, -2.2); g.use('Look at the wet lip', .5)
    g.talk(); g.N(8); R('the lip is read', g.s['lip']); g.go(4.4, -3.1); g.N(2); g.go(7.5, -5.2); g.N(2); g.go(10.4, -6.3); g.N(5); R('Kavya leads him there', g.s['walked'] > 3, g.s['walked']); g.again(); g.N(3)
    R('clear the weeds', g.use('Clear the weeds', 3.5)); g.again(); R('reload with the stone bare', g.s['cleared']); g.N(3); R('take a rubbing', g.use('Take a rubbing', .4)); n = 0
    while g.js('rub.className') and n < 12: g.js('koneru.G.talk.next()'); g.N(.1); n += 1
    R('feederRubbing is kept', g.s['feederRubbing'] and json.loads(g.stored('koneru.campaign'))['well']['feederRubbing'] is True); g.again(); R('reload with the rubbing', g.s['feederRubbing'] and not g.s['done']); g.N(3)
    if not g.js('koneru.G.talk.on'): g.go(9.6, -5.9); g.use('Show Kavya the rubbing', .5)
    g.talk(); g.N(9); R('the level is done', g.s['done']); R('and says so', g.panel == 'level', g.panel); R('the way on is offered by name', g.js('!lvNext.hidden&&lvNext.textContent') == 'Continue to A Story Nobody Remembers'); g.js('koneru.click.resume()'); g.N(1); R('keep exploring', not g.panel and g.js('koneru.G.playing')); at = g.pos(); g.go(6, -3); R('he walks', not near(g.pos(), at, .5)); at = g.pos(); g.js('koneru.click.title()'); g.play_on(); R('through the title and back', g.id == 'well' and g.s['done'] and near(g.pos(), at, .3), (at, g.pos())); g.js('koneru.click.afresh()'); g.N(.5); R('start this level again', g.s['pulls'] == 0 and not g.s['done'] and g.js('koneru.state.village.done')); R('no errors', not g.errors, g.errors); g.close()

print('the fork forgives'); g = at_well(STAGE['matched'], at=(2.6, .575, -.95))
def pour(t=5.5): g.go(2.55, -.75); a = g.use('Dip the cup', 1.7); g.go(1.75, -1.75); return a and g.use('Pour the cup', t)
g.go(.8, -1.7); g.use('Open the lane gate', 2); R('open gate, no board', pour() and not g.s['ran']); g.go(.8, -1.7); R('the gate closes again', g.prompt == 'Close the lane gate', g.prompt); g.use('Close the lane gate', 2); g.go(2.45, -2.75); g.use('Lift the spare board', 2); g.go(.75, -2.75); g.use('Slide the board into the field slot', 2.2); R('board, gate shut', pour() and not g.s['ran']); g.go(.6, -3.5); R('the board comes out again', (g.prompt or '').startswith('Lift') or 'board' in (g.prompt or ''), g.prompt); R('nothing can be lost', all(pour() for _ in range(3)) and g.s['pours'] == 5, g.s['pours']); R('nothing is stuck', not g.js('koneru.G.moving') and not g.errors); g.close()

print('hints'); g = at_well(STAGE['matched'], at=(2.6, .575, -.95)); g.N(2); g.js('new MutationObserver(()=>window.heard=(window.heard||"")+"|"+say.textContent).observe(say,{childList:true,subtree:true,characterData:true});window.heard=""'); g.N(45); a = g.js('heard'); g.close(); g = at_well(STAGE['matched'], at=(2.6, .575, -.95), mode='seek'); g.N(2); g.js('new MutationObserver(()=>window.heard=(window.heard||"")+"|"+say.textContent).observe(say,{childList:true,subtree:true,characterData:true});window.heard=""'); g.N(45); R('Wanderer gets one after a while', 'Kavya:' in a or 'Suri:' in a, a); R('Seeker does not', 'Kavya:' not in g.js('heard') and 'Suri:' not in g.js('heard'), g.js('heard')); g.close()

print('sound and words'); asked = []; g = at_well(init=''); g.page.on('request', lambda r: asked.append(r.url)); g.page.reload(); g.ready(); g.js('koneru.click.sound()'); g.play_on(); g.N(4); g.page.wait_for_timeout(2500); R('no story recording is fetched', not [u for u in asked if '/audio/story' in u or 'last-house' in u], [u for u in asked if '/audio/' in u]); R('captions are on at first', g.js('koneru.G.opt.captions') != 'Off'); g.js('koneru.G.chapter.jump&&0;koneru.click.caps()'); R('and can be turned off', g.js('koneru.G.opt.captions') == 'Off'); g.close()

print('ten trips'); g = Well(dict(v=2, mode='wander', chapter='village', at=[2.9, 0, 9.4], village=HOME)); g.play_on(); seen = []
for i in range(10):
    g.move('koneru.travel("well",()=>koneru.play())'); g.N(.5); g.js('koneru.draw()'); a = g.js('[koneru.R.info.memory.geometries,koneru.R.info.memory.textures,koneru.R.info.programs.length]'); g.move('koneru.travel("village",()=>koneru.play())', 'village'); g.N(.5); g.js('koneru.draw()'); seen.append(a + g.js('[koneru.R.info.memory.geometries,koneru.R.info.memory.textures,koneru.R.info.programs.length]'))
R('nothing piles up over ten trips there and back', seen[1] == seen[-1] or all(x[k] <= seen[2][k] for x in seen[3:] for k in range(6)), seen); R('no errors', not g.errors, g.errors); g.close()

print('odd saves')
for name, w in (('damaged', dict(pulls=99, cup='x', board=7, said=4, seen=[], ran=1, done='yes')), ('nothing', None), ('list', [1, 2])): g = Well(dict(v=2, chapter='well', at=[None, 0, 0], village=HOME, well=w)); g.play_on(); g.N(1); R(name, not g.errors and g.js('Number.isFinite(koneru.pos.x)'), g.errors); g.close()
R.end()
