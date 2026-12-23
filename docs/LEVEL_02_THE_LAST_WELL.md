# Level 2, The Last Well

Playable from the end of Level 1, from an older finished save, or from Chapters. It happens in the same village, which stays standing while the level changes. Waiting for your review.

## What the player does

| Step | He learns | Saved as |
| --- | --- | --- |
| Hauls the bucket, four pulls, three knots | The water has dropped a hand below last Tuesday's knot | `pulls` 0 to 4 |
| Looks behind the bucket | Three cuts in the wall | `cuts` |
| Holds Raghava's notebook to the wall | They match the three dots he drew as a boy | `matched` |
| Asks Suri | One cup is enough to ask the water a question | `said.cup` |
| Pours into the stone fork | A board in the field slot and an open lane gate send it one way | `board` 0 to 2, `gate`, `pours`, `ran` |
| Looks at the wet lip | An older side of the tray, stopped with dust | `lip` |
| Follows Kavya along the feeder | It climbs away from the village | `walked` |
| Clears the weeds, takes a rubbing | The same mark at the far end | `cleared`, `feederRubbing` |
| Shows Kavya | The rest of the water came from the hill. Raghava surveyed it | `done` |

## The fork

| Field slot | Lane gate | What the cup does |
| --- | --- | --- |
| open | shut | Runs out of the side into the weeds |
| open | open | Splits, and neither half gets anywhere |
| board in | shut | Stands in the tray and drains |
| **board in** | **open** | **Runs down the lane with a leaf on it, and wets the old lip on the way** |

The cup can be dipped as often as he likes, the board comes out again and the gate closes again, so nothing can be spent, lost or stuck. A Wanderer hears a hint from Kavya or Suri after about half a minute of standing still or a second wrong pour. A Seeker only sees what the water does.

## From Level 1

- **Continue** on the Level 1 end panel and in Pause, or look behind the bucket at the well. A save that finished Level 1 before Level 2 existed gets the same offer.
- **Keep Exploring** leaves everything open. **Return to Title** and Continue come back to the same spot.
- The change happens in place: the village, people and sounds stay, only the level's own parts are made. He keeps standing where he was.
- If the download or the building fails, the previous level and checkpoint are put back and a panel offers **Try Again**, **Stay Here** and **Return to Title**.
- **Start This Level Again** is in Pause while Level 2 is open. Level 1 is not touched by it.
- The end panel of Level 2 has no Continue. It appears by itself once a next level is registered.

## For Level 3

The survey, its registration and the way from Level 2 to 3 are left for integration review. Everything it needs is already saved:

```js
state.well.feederRubbing   // true from the moment the rubbing is taken. It is never set back except by starting Level 2 again
state.well.done            // true after Kavya has seen it
```

- A chapter definition reads it before anything is loaded: `ready: s => s.well.done` and, inside the level, `G.state.well.feederRubbing`.
- The save is `koneru.campaign` in the browser, field `well`. `clean()` in `src/chapters/index.js` turns anything that is not a true flag into `false`, so an older or damaged save reads as "no rubbing yet", never as an error.
- Add the definition after `well` in `CHAPTERS`. `G.following()` then finds it, and Continue appears in the panel, in Pause and in `END.on` of `src/chapters/well/words.js`. Nothing in Level 2 has to change.
- If it is set in the village, give it `place: 'velaneri'` and default-export `{ stage, level }` like `src/chapters/well.js`. It then starts without rebuilding the street.
- The rubbing's drawing can be shown again with `cutsTexture()` from `src/chapters/village/mark.js`.

## Playing The Last House

`src/theatre/last-house.js` is ready to be called by the level that owns the lamp:

```js
import { playLastHouse } from '../theatre/last-house.js';
const tale = playLastHouse({ canvas, caption, snd: G.snd, voice: 'English', captions: true, calm: G.calm,
  onComplete({ clue }) { /* heard to the end */ },
  onSkip({ clue, at }) { /* left early: put the same clue in the journal */ },
  onCleanup() { /* always last, once: hand the lamp and the camera back */ } });
if (await tale.ready) tale.play();        // also: pause, toggle, seek, replay, skip, set({ voice, captions }), key(event), dispose
```

It fetches its picture, recording and captions only when called, follows the clock of the recording, and keeps time by itself when the sound is off or the recording cannot be fetched. She is not named anywhere in it.

## Words that need your approval

Lines from `docs/koneru/data/lines.json` and the handoff are used word for word and marked `*` in the code. **63 short texts in `src/chapters/well/words.js` are mine**: the rest of the talks with Suri and Kavya, what is said at each knot and each pour, hints, objectives, journal notes and the end panel. In Level 1, 55 more are unmarked, most of them from the first prototype.

## Tests

`tests/well.py`, 116 checks: the way in from new and older saves, a failed download and a level that breaks while opening, all of Level 2 in Wanderer and Seeker with the browser closed and reopened at every stage, every wrong setting of the fork, hints on and off, no story recording fetched, ten trips there and back without anything piling up, and damaged saves.
