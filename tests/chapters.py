"""Chapter changes, saved positions and old saves.  python3 tests/chapters.py <folder with node_modules> [name filter]"""
import json, sys
from harness import Game, Report, deps, near
D, ok, ONLY = deps(), Report(), sys.argv[2] if len(sys.argv) > 2 else ''
COURT = dict(opened=True, leaves=[1, 0, 0], hall=True, shrine=False, turn=[2, 3, 1], pulls=1, done=False, card=0, named=False)
DONE = dict(COURT, turn=[0, 1, 2], done=True, card=5, named=True, leaves=[1, 1, 0])
START, HALL, STAIR, STEP = [-4.6, -3, 14.6], [-13.0, 1.5, 2.2], [-4.4, -1.5, 8.7], [-4.5, -2.1, 10.05]
def save(court=COURT, at=None, **k): return dict(v=2, mode='wander', chapter='court', at=at, court=court, **k)
def sit(g, p): g.js(f'koneru.pos.set({p[0]},{p[1]},{p[2]});koneru.G.V.clearCut();N(6)')
def go(g, id): g.js(f'koneru.travel("{id}").then(()=>N(20))')
def title(g): g.js('koneru.click.title();N(4)')
def pick(g, id): # through the real Chapters menu
    g.js('koneru.click.chapters()'); g.js(f'new Promise(r=>{{document.querySelector("#chapList [data-id={id}]").click();const t=setInterval(()=>{{if(!koneru.G.moving&&koneru.G.chapter?.id==="{id}"&&koneru.st.on){{clearInterval(t);r()}}}},30)}})'); g.js('N(20)')
tests = {}
def test(f): tests[f.__name__] = f; return f

@test
def through_the_title_menu():
    "The reported bug: court, move, title, yard, title, court"
    g = Game(D, hash='#rooms'); g.js('koneru.reset(false);koneru.play();N(80)'); sit(g, HALL); at = g.pos(); title(g); pick(g, 'yard'); ok('reached the yard', g.js('koneru.G.chapter.id') == 'yard'); title(g); pick(g, 'court')
    ok('back in the court where he stood', near(g.pos(), at), [g.pos(), at]); g.close()
@test
def direct():
    g = Game(D, save(at=HALL), rooms=True); g.js('koneru.play();N(60)'); ok('starts at the saved place', near(g.pos(), HALL), g.pos()); go(g, 'yard'); sit(g, [-1, 0, 1]); y = g.pos(); go(g, 'court'); ok('court position kept', near(g.pos(), HALL), g.pos()); go(g, 'yard'); ok('yard position kept', near(g.pos(), y), g.pos()); g.close()
@test
def unfinished_chapter():
    g = Game(D, save(at=HALL), rooms=True); g.js('koneru.play();N(60)'); title(g); pick(g, 'yard'); title(g); pick(g, 'court'); c = g.js('koneru.state.court'); ok('stones, leaves and clues unchanged', c['turn'] == [2, 3, 1] and c['leaves'] == [1, 0, 0] and c['hall'], c); ok('and the position', near(g.pos(), HALL), g.pos()); g.close()
@test
def replay_finished():
    g = Game(D, save(DONE, HALL), rooms=True); g.js('koneru.play();N(60)'); go(g, 'yard'); title(g); pick(g, 'court'); c = g.js('koneru.state.court'); ok('court starts again dry', not c['done'] and c['leaves'] == [0, 0, 0] and g.js('koneru.U.uWY.value') < -5, c); ok('from its first position', near(g.pos(), START), g.pos()); ok('the yard is still remembered', g.js('koneru.state.yard.opened') is True); g.close()
@test
def reload_after_change():
    g = Game(D, save(at=HALL), rooms=True); g.js('koneru.play();N(60)'); go(g, 'yard'); sit(g, [-1.5, 0, 1.2]); g.js('koneru.G.save()'); g.open(); ok('opens in the yard', g.js('koneru.G.chapter.id') == 'yard'); ok('where he stood', near(g.pos(), [-1.5, 0, 1.2]), g.pos()); g.js('koneru.play();N(10)'); go(g, 'court'); ok('court position survived the reload', near(g.pos(), HALL), g.pos()); g.close()
@test
def new_journey():
    g = Game(D, save(DONE, HALL), rooms=True); g.js('koneru.play();N(60)'); go(g, 'yard'); title(g); g.js('koneru.click.seek()'); g.page.wait_for_function('koneru.G.opening.telling'); g.js('koneru.endStory();koneru.arrive();N(120)'); s = g.js('koneru.state')
    ok('begins in the court, in the chosen mode', s['chapter'] == 'court' and s['mode'] == 'seek'); ok('at the first position', near(g.pos(), START), g.pos()); ok('with nothing left over', not s['court']['done'] and s['court']['leaves'] == [0, 0, 0] and 'yard' not in s['spots'], s['spots']); g.close()
@test
def stairs_and_heights():
    g = Game(D, save(at=STAIR), rooms=True); g.js('koneru.play();N(60)')
    for name, p in (('half-way landing', STAIR), ('a stair', STEP), ('the raised hall', HALL), ('the lower path', START)):
        sit(g, p); g.js('N(20)'); a = g.pos(); title(g); pick(g, 'yard'); title(g); pick(g, 'court'); g.js('N(20)'); ok('returns to ' + name, near(g.pos(), a, .12), [g.pos(), a])
    sit(g, HALL); g.js('koneru.G.P.jump=.14;N(4)'); up = g.pos(); go(g, 'yard'); go(g, 'court'); g.js('N(40)'); ok('left in mid-jump, lands on the same floor', up[1] > 1.6 and abs(g.pos()[1] - 1.5) < .05, [up, g.pos()]); g.close()
@test
def repeated():
    g = Game(D, save(at=HALL), rooms=True); g.js('koneru.play();N(60)'); mem = []
    for i in range(4): go(g, 'yard'); go(g, 'court'); g.js('koneru.draw()'); mem.append(tuple(g.js('[koneru.R.info.memory.geometries,koneru.R.info.memory.textures,koneru.R.info.programs.length,document.getElementsByTagName("*").length]')))
    ok('nothing piles up over four round trips', len(set(mem)) == 1, mem); ok('position does not drift', near(g.pos(), HALL, .05), g.pos()); g.close()
@test
def during_the_ending():
    g = Game(D, save(dict(COURT, turn=[0, 1, 2]), [7.9, 0, -1.6]), rooms=True, init='window.__real=setTimeout;'); g.js('koneru.play();N(60);window.setTimeout=(f,d)=>{f();return 0};koneru.act.lever();window.setTimeout=__real;N(60)'); ok('the river film is playing', g.js('koneru.end.filming')); go(g, 'yard'); g.js('N(60)'); ok('the yard has its own camera and light', not g.js('koneru.G.chapter.filming') and not g.js('document.body.classList.contains("film")')); go(g, 'court'); ok('the ending is offered again', g.js('koneru.end.on') and g.js('koneru.state.court.done')); ok('and the tank is full', g.js('koneru.U.uWY.value') == -2)
    g.js('for(let i=0;i<30&&koneru.end.on;i++){N(130);koneru.end.next()}'); ok('it can be finished', g.js('koneru.state.court.named')); g.close()
@test
def during_an_interaction():
    g = Game(D, save(at=[-13.6, 1.5, 1.8]), rooms=True, fast=False); g.js('koneru.play()'); g.page.wait_for_timeout(2200); g.js('koneru.act.mem()'); g.page.wait_for_timeout(500); g.js('koneru.travel("yard").then(()=>1)'); said = []
    for _ in range(12): g.page.wait_for_timeout(700); said.append(g.js('document.getElementById("say").textContent'))
    ok('words from the court do not follow him', all('Test yard' in s for s in said), said); g.js('koneru.travel("court").then(()=>1)'); g.page.wait_for_timeout(1500); ok('he is back at the pool and can walk', near(g.pos(), [-13.6, 1.5, 1.8], .5) and g.js('koneru.G.P.busy') < .5, g.pos()); g.close()
@test
def failed_download():
    for where in ('playing', 'title'):
        g = Game(D, save(at=HALL), rooms=True); g.js('koneru.play();N(60)'); g.blocked.add('yard.js')
        if where == 'title': title(g)
        g.js('koneru.travel("yard").then(()=>N(4))'); ok(f'stays in the court ({where})', g.js('koneru.G.chapter.id') == 'court' and g.js('koneru.state.chapter') == 'court' and near(g.pos(), HALL), g.pos()); ok(f'and says so ({where})', 'could not be reached' in g.js('document.getElementById("say").textContent') and g.js('getComputedStyle(document.getElementById("say")).visibility!=="hidden"')); ok(f'screen returns ({where})', g.js('document.body.classList.contains("play")') == (where == 'playing') and g.js('document.body.classList.contains("loaded")')); g.close()
@test
def old_and_broken_saves():
    v1 = dict(mem=True, verse=False, set=False, done=False, turn=[2, 3, 1], pages=[0, 2], seek=True, p=[-3, 0, 2])
    for name, s, want in [('version 1', v1, lambda g, c: near(g.pos(), [-3, 0, 2]) and c['leaves'] == [1, 0, 1] and g.js('koneru.state.mode') == 'seek'),
        ('version 1, finished', dict(v1, done=True, verse=True, turn=[0, 1, 2]), lambda g, c: c['done'] and g.js('koneru.end.on')),
        ('version 2 without spots', save(at=HALL), lambda g, c: near(g.pos(), HALL)),
        ('version 2, in another chapter, without spots', dict(save(at=[-1, 0, 1]), chapter='yard', yard=dict(opened=True, visits=1)), lambda g, c: g.js('koneru.G.chapter.id') == 'yard' and near(g.pos(), [-1, 0, 1])),
        ('at and spots disagree: at is newer', save(at=HALL, spots=dict(court=START)), lambda g, c: near(g.pos(), HALL)),
        ('position inside the tank', save(at=[14, -4, 5]), lambda g, c: near(g.pos(), START)),
        ('position is nonsense', save(at=['a', None, 3]), lambda g, c: near(g.pos(), START)),
        ('spots are nonsense', save(at=HALL, spots=dict(court='x', yard=[1])), lambda g, c: near(g.pos(), HALL)),
        ('odd values', dict(v=2, mode='x', at=[1, 'a'], court=dict(turn=[9, 1], leaves='no', card=99)), lambda g, c: c['turn'] == [3, 3, 1] and c['leaves'] == [0, 0, 0]),
        ('court entry missing', dict(v=2, mode='wander', chapter='court', at=HALL), lambda g, c: not c['done'] and near(g.pos(), HALL)),
        ('cut off half way', '{"v":2,"mode":"wan', lambda g, c: not c['done'] and near(g.pos(), START)), ('a list', '[1,2]', lambda g, c: not c['done']), ('null', 'null', lambda g, c: not c['done'])]:
        g = Game(D, s, rooms=True); g.js('koneru.play();N(4)'); c = g.js('koneru.state.court'); ok(name, bool(want(g, c)) and not g.errors, [g.pos(), c, g.errors]); g.close()
@test
def unknown_chapter_kept():
    g = Game(D, save(at=HALL, forest=dict(turn=[1, 2, 3], map=True))); g.js('koneru.play();N(10);koneru.G.save()'); ok('progress from a newer version is not lost', g.save().get('forest') == dict(turn=[1, 2, 3], map=True)); g.close()
@test
def developer_modes_leave_no_trace():
    from harness import READY
    for h in ('#rooms', '#parts', '#record', '#intro', '#animations'):
        s, o = json.dumps(save(at=HALL)), dict(sound=False, voice='Off', gfx='Low', motion='Reduced'); g = Game(D, s, o, hash=h, fast=h != '#record')
        if h in ('#rooms', '#parts'): g.js('koneru.play();N(20);koneru.G.save();koneru.click.sound();koneru.click.title();koneru.reset(true);koneru.play();N(100)')
        else: g.page.wait_for_timeout(9000)
        ok(h + ' leaves the save alone', g.stored() == s, g.stored()); ok(h + ' leaves the options alone', json.loads(g.stored('koneru.options')) == o, g.stored('koneru.options')); g.close()

for name, f in tests.items():
    if ONLY in name: print(name.replace('_', ' ')); f()
ok.end()
