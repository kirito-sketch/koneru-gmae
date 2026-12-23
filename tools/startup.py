"""Rewrites the list at the top of index.html that asks for everything the village needs in one go.
python3 tools/startup.py <folder with node_modules>        run it after adding, renaming or dropping a file the campaign loads at the start
python3 tools/startup.py <folder> --check                  only says whether the list is still right (the tests do this)"""
import os, re, sys
sys.argv, ROOT = sys.argv, os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')) + '/'
sys.path.insert(0, ROOT + 'tests'); from harness import Game
MARK = re.compile(r'(<!-- startup:.*?-->)<script>.*?</script>(<!-- /startup -->)', re.S)

def wanted(deps):
    """What the campaign really asks for between opening the page and being ready, with the list switched off."""
    g = Game(deps, classic=False, hash='#measure-load', size=(320, 200), init='window.__nolist=1;'); r = g.js('performance.getEntriesByType("resource").filter(r=>r.responseEnd<=koneru.G.marks.ready).map(r=>[r.name.replace("http://k.test/",""),r.initiatorType])'); g.close(); html = open(ROOT + 'index.html', encoding='utf8').read()
    js = sorted({u for u, t in r if u.endswith('.js')}); js = [u for u in js if u != 'src/main.js']; img = sorted({u for u, t in r if t == 'img' and f'src="{u}"' not in html}); data = sorted({u for u, t in r if t == 'fetch' and u.endswith('.json')}); return js, img, data
def script(js, img, data):
    cdn = 'https://cdn.jsdelivr.net/npm/'; short = lambda l: ' '.join(u.replace(cdn, '*') for u in l)
    return ("<script>if (!window.__nolist && !/^#(court|intro|animations|legend)/.test(location.hash)) for (const [rel, as, list] of [['modulepreload', '', '" + short(js) + "'], ['preload', 'fetch', '" + short(data) + "'], ['preload', 'image', '" + short(img) + "']]) for (const u of list.split(' ')) { const l = document.createElement('link'); l.rel = rel; if (as) { l.as = as; l.crossOrigin = 'anonymous'; } l.href = u.replace('*', '" + cdn + "'); document.head.append(l); }</script>")
if __name__ == '__main__':
    html = open(ROOT + 'index.html', encoding='utf8').read(); new = MARK.sub(lambda m: m[1] + script(*wanted(sys.argv[1])) + m[2], html)
    if '--check' in sys.argv: print('the startup list is right' if new == html else 'the startup list is out of date: run tools/startup.py'); sys.exit(new != html)
    open(ROOT + 'index.html', 'w', encoding='utf8').write(new); print(len(new) - len(html), 'characters added')
