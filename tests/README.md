# Tests

They open the real game in headless Chrome and need no build step.

```sh
pip install playwright
mkdir -p /tmp/koneru-deps && npm i --prefix /tmp/koneru-deps three@0.180.0 cannon-es@0.20.0
python3 tests/chapters.py /tmp/koneru-deps            # chapter changes, positions, saves
python3 tests/chapters.py /tmp/koneru-deps stairs     # only tests whose name contains "stairs"
python3 tests/animation.py /tmp/koneru-deps           # boots, steps, walls, frame rates, no snapping
```

Chrome is expected at `/usr/bin/google-chrome`. Set `CHROME` to use another path. The exit code is 0 only when everything passes.
