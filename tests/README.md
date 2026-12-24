# Tests

They open the real game in headless Chrome and need no build step.

```sh
pip install playwright
mkdir -p /tmp/koneru-deps && npm i --prefix /tmp/koneru-deps three@0.180.0 cannon-es@0.20.0
python3 tests/chapters.py /tmp/koneru-deps            # chapter changes, positions, saves
python3 tests/chapters.py /tmp/koneru-deps stairs     # only tests whose name contains "stairs"
python3 tests/village.py /tmp/koneru-deps             # Level 1
python3 tests/well.py /tmp/koneru-deps                # Level 2, and the way into it
python3 tests/survey.py /tmp/koneru-deps              # Level 3, and the way into it
python3 tests/campaign.py /tmp/koneru-deps            # Levels 1, 2 and 3 in one sitting, both modes
python3 tests/look.py /tmp/koneru-deps                # the picture review: four versions, isolated saves, nothing of it in normal play
python3 tests/legend.py /tmp/koneru-deps              # the puppet performance on its own
python3 tools/startup.py /tmp/koneru-deps --check     # the list of startup files in index.html is still right
python3 tests/animation.py /tmp/koneru-deps           # boots, steps, walls, frame rates, no snapping
```

Chrome is expected at `/usr/bin/google-chrome`. Set `CHROME` to use another path. The exit code is 0 only when everything passes.
