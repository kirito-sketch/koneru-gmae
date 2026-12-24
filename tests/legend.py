"""The Last House: the isolated puppet preview.  python3 tests/legend.py <folder with node_modules>"""
from harness import *
import re
D = deps(); check = Report(); WANT = ('last-house', 'legend', 'house.js')

print('kept out of the game')
g = Game(D, classic=False); asked = []; g.page.on('request', lambda r: asked.append(r.url)); g.open(); check('nothing of the tale is fetched at startup', not [u for u in asked if any(w in u for w in WANT)], [u for u in asked if any(w in u for w in WANT)]); before = g.stored(); g.close()
text = open(ROOT + 'assets/audio/last-house.vtt', encoding='utf8').read() + ''.join(open(ROOT + 'src/' + f, encoding='utf8').read() for f in ('theatre/house.js', 'theatre/last-house.js', 'review/legend.js')); check('she is not named', not re.search('nerali', text, re.I))

print('the preview')
g = Game(D, hash='#legend', fast=False, size=(960, 640)); J = g.js
check('opens without errors', not g.errors, g.errors); check('30 captions', J('review.tale.cues.length') == 30, J('review.tale.cues.length')); check('captions in order, none overlapping', J('review.tale.cues.every((c,i,a)=>c.b>c.a&&(!i||c.a>=a[i-1].b-.001))')); check('last caption inside the recording', J('review.tale.cues.at(-1).b<=review.tale.duration'))
check('writes no save', g.stored() is None and g.stored('koneru.campaign') is None)
for t, words in ((11.6, 'last house'), (39.5, 'every house'), (50, 'goddess'), (92.5, 'which house')): J(f'review.T.seek({t})'); check(f'caption at {t} s', words in J('review.P.cap.textContent'), J('review.P.cap.textContent'))
J('review.see.caps=false;review.tale.set({captions:false})'); check('captions can be turned off', J('review.P.cap.textContent') == ''); J('review.see.caps=true;review.tale.set({captions:true});review.T.seek(20);review.T.play(true)'); g.page.wait_for_function('review.tale.audible', timeout=20000); g.page.wait_for_timeout(1500)
a = J('[review.tale.time,review.T.t]'); check('plays from where it was, on the recording', 21 < a[0] < 24 and abs(a[0] - a[1]) < .4, a); J('review.T.play(false)'); g.page.wait_for_timeout(400); a = J('review.tale.time'); g.page.wait_for_timeout(500); check('pause holds the picture and the voice', J('review.tale.time') == a and not J('review.tale.audible'))
J('review.say.set("Off");review.T.play(true)'); g.page.wait_for_timeout(1600); b = J('review.tale.time'); check('without sound a timer carries it', b > a + .6 and not J('review.tale.audible'), [a, b]); J('review.T.play(false)')

print('called by a level')
CALL = 'window.log=[];window.c2=document.createElement("canvas");c2.style.cssText="position:fixed;inset:0;width:640px;height:360px;z-index:50";window.p2=document.createElement("p");document.body.append(c2,p2);import("/src/theatre/last-house.js").then(m=>{window.tale2=m.playLastHouse({canvas:c2,caption:p2,voice:"Off",onComplete:r=>log.push(["complete",r.clue]),onSkip:r=>log.push(["skip",r.clue,r.at]),onCleanup:()=>log.push(["cleanup"])});return tale2.ready})'
J(CALL); check('waits to be played', not J('tale2.playing') and J('p2.textContent') == ''); J('tale2.play()'); g.page.wait_for_timeout(700); J('tale2.skip()'); log = J('log'); check('skip answers once, then cleans up', [x[0] for x in log] == ['skip', 'cleanup'], log); check('the way on is not lost', 'split rock' in log[0][1]); J('tale2.skip();tale2.dispose();tale2.play()'); check('nothing answers twice', len(J('log')) == 2 and not J('tale2.playing')); check('pictures and words are cleared', J('c2.width===1&&p2.textContent===""'))
J(CALL); J('tale2.seek(96.2);tale2.play()'); g.page.wait_for_function('log.length>=2', timeout=15000); log = J('log'); check('hearing it out answers complete, then cleanup', [x[0] for x in log] == ['complete', 'cleanup'], log); check('the same clue either way', 'split rock' in log[0][1])
J(CALL); J('tale2.play();void 0'); J('tale2.dispose()'); check('a level can close it with neither answer', [x[0] for x in J('log')] == ['cleanup'], J('log'))
J('document.querySelectorAll("button").forEach(b=>b.textContent==="Play as in the game"&&b.click())'); g.page.wait_for_function('review.trial?.playing', timeout=15000); g.page.keyboard.press('Space'); check('Space pauses', not J('review.trial.playing')); g.page.keyboard.press('Escape'); check('Escape skips', J('review.log.length') == 2, J('review.log'))
g.blocked.add('last-house.mp3'); g.open('#legend'); J('review.T.play(true)'); g.page.wait_for_timeout(1500); check('still plays when the recording cannot be fetched', J('review.tale.time') > .4 and not J('review.tale.audible') and J('review.P.cap.textContent') is not None); check('no script errors', not g.errors, g.errors); g.close()
check.end()
