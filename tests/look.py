"""The picture review, #look: four versions of the same village, kept apart from a real journey.   python3 tests/look.py <folder with node_modules>"""
import json, sys; from harness import *
ok = bad = 0
def check(n, v):
    global ok, bad; ok += bool(v); bad += not v; print(('  ok   ' if v else '  FAIL ') + n)
real = dict(v=2, mode='seek', chapter='village', at=[-1, 0, 5], village=dict(HOMECOMING), well=dict(opened=True), survey={}); opts = dict(gfx='Low', motion='Full', sound=False, voice='Off')
g = Game(sys.argv[1], classic=False, hash='#look', init='if(!sessionStorage.v){sessionStorage.v=1;localStorage.setItem("koneru.campaign",%s);localStorage.setItem("koneru.options",%s)};' % (json.dumps(json.dumps(real)), json.dumps(json.dumps(opts)))); g.page.wait_for_function('window.koneru&&koneru.look', timeout=200000)
before = [g.stored('koneru.campaign'), g.stored('koneru.options')]; facts = lambda: g.js('koneru.look.facts()')
check('opens at the bus stop, in the released version', g.js('koneru.look.S.build') == 'A' and g.pos()[0] == -2.35 and g.js('koneru.G.playing'))
check('it starts its own journey, not the real one', not g.js('koneru.state.well.opened') and g.js('koneru.G.opt.gfx') == 'High')
g.js('koneru.G.E.draw()'); a = facts(); shown = 'PIECES'
g.js('koneru.look.build("B");koneru.G.E.draw()'); b = facts(); check('B draws the same scene as A', (a['calls'], a['tris']) == (b['calls'], b['tris'])); g.js('koneru.G.E.auto=.5;for(let i=0;i<400;i++)koneru.G.E.watch(60);koneru.G.E.size()'); check('nothing lowers the resolution in B', facts()['scale'] == b['scale'] and facts()['thin'] == b['thin'])
g.js('koneru.look.build("A");for(let i=0;i<60;i++)koneru.G.E.watch(60)'); low = facts()['auto']; g.js('for(let i=0;i<3000;i++)koneru.G.E.watch(8)'); check('the released rule drops it and never gives it back (recorded, not fixed)', low < 1 and facts()['auto'] == low); g.js('koneru.look.S.auto=1;koneru.G.E.auto=1;koneru.G.E.size()')
g.js('koneru.look.build("C");koneru.G.E.draw()'); on = g.js('koneru.look.D.on'); check('C adds the ground and nothing else', on['earth'] and on['litter'] and not any(on.get(k) for k in ('stones', 'neem', 'roofs', 'well', 'light', 'walls', 'door', 'far', 'sky')))
g.js('koneru.look.build("D");koneru.G.E.draw()'); d = facts(); check('D switches every piece on', all(g.js('koneru.look.D.on').values())); check(f'D stays under 300,000 triangles and 140 draws ({d["tris"]}, {d["calls"]})', d['tris'] < 300000 and d['calls'] < 140)
for n in g.js('koneru.look.PIECES.map(p=>p[0])'): g.js(f'koneru.look.off("{n}");koneru.G.E.draw()'); on = g.js('koneru.look.D.on'); check(f'{n} comes off alone', not on[n] and sum(on.values()) == len(on) - 1)
g.js('koneru.look.off();koneru.look.build("A");koneru.G.E.draw()'); z = facts(); check('back in A everything old is back', (a['calls'], a['tris']) == (z['calls'], z['tris']) and g.js('koneru.U.uGOn.value') == 0)
g.js('koneru.look.build("D")'); g.js('koneru.G.P.route(1.1,2.2);for(let i=0;i<400&&koneru.G.P.path.length;i++)koneru.step(1/30);for(let i=0;i<20;i++)koneru.step(1/30)'); check('he can walk to the well and talk in D', g.js('koneru.G.P.near&&koneru.G.P.near.t()') in ('Talk to Lakshmi Amma', 'Talk to her', 'Speak to Lakshmi Amma') or bool(g.js('koneru.G.P.near')))
def lift(): g.js('koneru.G.chapter.jump.help();for(let i=0;i<90;i++)koneru.step(1/30)'); return g.js('koneru.G.chapter.pots.own.some(p=>p.parent!==koneru.look.D.parts.well.parent)')
check('the pot can still be lifted', lift())
g.js('koneru.look.walk.start();for(let i=0;i<900;i++){koneru.step(1/30);koneru.look.walk.tick()}'); check('the repeatable walk ends by itself at the queue', not g.js('koneru.look.walk.on') and abs(g.pos()[0] - 2.35) < .6 and abs(g.pos()[2] - 3.05) < .6)
g.js('koneru.look.view("Lamp, Level 3").then(()=>1)'); check('the lamp view opens Level 3 in the same dressed village', g.js('koneru.G.chapter.id') == 'survey' and g.js('koneru.look.D.alive') and g.js('koneru.look.D.on.stones')); g.js('koneru.G.save()')
check('the real journey and its options are untouched', [g.stored('koneru.campaign'), g.stored('koneru.options')] == before); check('the review keeps its own', bool(g.stored('koneru.look')))
check('no errors', not g.errors); print(g.errors[:3]); g.open(''); names = g.js('performance.getEntriesByType("resource").map(r=>r.name).filter(n=>/\\/look\\/|review\\/look/.test(n))'); check('normal play downloads nothing of the review', names == []); check('normal play finds the real journey', g.js('koneru.state.well.opened') and g.js('koneru.state.mode') == 'seek'); g.close(); print(ok, 'passed,', bad, 'failed'); sys.exit(bool(bad))
