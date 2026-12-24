"""Opens the real game in headless Chrome for the tests. Needs Playwright and a folder whose node_modules holds
three@0.180.0 and cannon-es@0.20.0:  npm i three@0.180.0 cannon-es@0.20.0"""
import json, mimetypes, os, sys
from playwright.sync_api import sync_playwright
ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')) + '/'
ARGS = ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--no-sandbox', '--autoplay-policy=no-user-gesture-required']
READY = 'document.body.classList.contains("loaded")'

class Game:
    """One browser page. fast=True stops the frame loop, so a test steps time itself with N(frames)."""
    def __init__(self, deps, save=None, options=None, hash='', rooms=False, fast=True, size=(480, 270), init='', classic=True):
        self.deps, self.blocked, self.errors = deps.rstrip('/') + '/node_modules/', set(), []
        self.pw = sync_playwright().start(); self.browser = self.pw.chromium.launch(executable_path=os.environ.get('CHROME', '/usr/bin/google-chrome'), args=ARGS)
        self.page = self.browser.new_page(viewport={'width': size[0], 'height': size[1]}); self.page.set_default_timeout(120000); self.page.route('**/*', self.serve)
        self.page.on('pageerror', lambda e: self.errors.append(str(e)))
        first = 'if(!sessionStorage.seeded){sessionStorage.seeded=1;' + (f'localStorage.setItem("koneru.save",{json.dumps(save if isinstance(save, str) else json.dumps(save))});' if save is not None else '') + (f'localStorage.setItem("koneru.options",{json.dumps(json.dumps(options))});' if options else '') + '}'
        self.page.add_init_script('if(location.protocol==="http:"){' + ('window.__still=1;' if fast else '') + ('window.__rooms=1;' if rooms else '') + ('window.__classic=1;' if classic else '') + first + init + '}'); self.open(hash)
    def open(self, hash=''):
        self.page.goto('about:blank'); self.page.goto('http://k.test/' + hash); self.ready()
    def ready(self):
        self.page.wait_for_function(READY); self.js('window.N=n=>{for(let i=0;i<n;i++)koneru.step(.05)};void 0')
    def serve(self, route):
        u = route.request.url; path = u.split('?')[0].split('#')[0]
        if any(b in u for b in self.blocked): return route.abort()
        if path.startswith('http://k.test/'): f = ROOT + (path[14:] or 'index.html')
        elif 'npm/three@0.180.0/' in u: f = self.deps + 'three/' + path.split('three@0.180.0/')[1]
        elif 'npm/cannon-es@0.20.0/' in u: f = self.deps + 'cannon-es/' + path.split('cannon-es@0.20.0/')[1]
        else: return route.abort()
        if not os.path.exists(f): return route.fulfill(status=404, body='')
        route.fulfill(body=open(f, 'rb').read(), content_type=mimetypes.guess_type(f)[0] or 'application/octet-stream')
    def js(self, code): return self.page.evaluate(code)
    def stored(self, key='koneru.save'): return self.js(f'localStorage.getItem("{key}")')
    def save(self): return json.loads(self.stored() or 'null')
    def pos(self): return [round(v, 2) for v in self.js('koneru.pos.toArray()')]
    def close(self): self.browser.close(); self.pw.stop()

HOMECOMING = dict(opened=True, arrived=True, step=3, note=True, called=True, done=True, walked=60)
LAST_WELL = dict(opened=True, pulls=4, cuts=True, matched=True, board=2, gate=True, pours=3, ran=True, lip=True, walked=20, cleared=True, feederRubbing=True, done=True, seen=dict(start=True))
class Campaign(Game):
    """The campaign, played with the player's own actions. go() walks, use() presses the key on the prompt he should see, talk() listens to the end."""
    def __init__(self, save, options=None, **k): super().__init__(deps(), classic=False, init=('if(!sessionStorage.v){sessionStorage.v=1;localStorage.setItem("koneru.campaign",%s)};' % json.dumps(json.dumps(save) if not isinstance(save, str) else save) if save is not None else '') + k.pop('init', ''), options=dict(dict(gfx='Low', motion='Full', sound=False, voice='English'), **(options or {})), **k)
    def N(self, t): self.js(f'for(let i=0;i<{round(t * 30)};i++)koneru.step(1/30)')
    def part(self, n): return self.js(f'JSON.parse(JSON.stringify(koneru.state["{n}"]))')
    prompt = property(lambda self: self.js('koneru.G.P.near&&koneru.G.P.near.t()')); said = property(lambda self: self.js('say.textContent')); task = property(lambda self: self.js('task.textContent')); panel = property(lambda self: self.js('koneru.G.ui.panel')); id = property(lambda self: self.js('koneru.G.chapter.id'))
    def go(self, x, z): self.js(f'(()=>{{const P=koneru.G.P;P.route({x},{z});for(let i=0;i<1900&&P.path.length;i++)koneru.step(1/30)}})()'); self.N(.4)
    def use(self, want, t=0):
        got = self.prompt
        if got != want: print('      wanted', want, 'but the prompt was', got, 'at', self.pos()); return False
        self.js('(()=>{const t=koneru.G.P.near;koneru.G.P.look(t);t.f()})()'); self.N(t); return True
    def talk(self, n=20):
        out = []
        for _ in range(n):
            if not self.js('!!koneru.G.talk.id'): break
            out.append(self.js('tkName.textContent+": "+tkLine.textContent')); self.js('koneru.G.talk.next()')
        self.N(.5); return out
    def play_on(self, t=3.4): self.js('koneru.click.again()'); self.N(t)
    def again(self, t=3.4): self.js('koneru.G.save()'); self.page.reload(); self.ready(); self.play_on(t)                         # close the browser and come back
    def move(self, how='koneru.G.onward()', to='well'): self.js(f'new Promise((r,x)=>{{{how};const t=Date.now(),f=()=>{{if(koneru.G.chapter?.id==="{to}"&&!koneru.G.moving)r(1);else Date.now()-t>60000?x("too long"):setTimeout(f,40)}};f()}})')
    def until(self, what, s=40): self.page.wait_for_function(what, timeout=s * 1000)
    def stored_campaign(self): return json.loads(self.stored('koneru.campaign'))

class Report:
    def __init__(self): self.failed = 0; self.count = 0
    def __call__(self, name, ok, detail=''):
        self.count += 1; self.failed += not ok; print(('  pass  ' if ok else '  FAIL  ') + name + ('' if ok else f'   {detail}'), flush=True)
    def end(self): print(f'\n{self.count - self.failed} of {self.count} passed'); sys.exit(1 if self.failed else 0)

def near(a, b, r=.35): return len(a) == len(b) and all(abs(x - y) <= r for x, y in zip(a, b))
def deps():
    if len(sys.argv) < 2: sys.exit('Usage: python3 ' + sys.argv[0] + ' <folder with node_modules>')
    return sys.argv[1]
