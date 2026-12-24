# Level 3, A Story Nobody Remembers

Playable from the end of Level 2, from an older finished save, or from Chapters. It happens in the same village, from late afternoon until after dark. Waiting for your review.

## What the player does

| Step | He learns | Saved as |
| --- | --- | --- |
| Walks back from the marker stone to the blue door | Raghava walked the hill and drew it | `opened` |
| Opens the box marked ASK VINAY | A rolled survey, tied with red thread | `found` |
| Lays it on the desk, slides the rubbing over it, pins the fork | Where the marker stone stands on the map | `x`, `y`, `pin` |
| Turns the rubbing until the cuts lie on the cuts | One arm of the feeder climbs. There is a pot drawn by the hill, and no well | `turn`, `aligned` |
| Walks down the lane as evening comes on, shows Lakshmi Amma | She knows the turn. Her mother drew it in flour | `asked` |
| Fetches the brass lamp, sets it in the courtyard, sits down | She lights it | `lamp` 0 to 2, `lit` |
| Hears **The Last House**, or leaves it early | A king, a banyan, a split rock, a house with steps | `second`, `heard`, `outcome` |
| Marks one of three trees on the survey | Only one grows out of a split rock | `marked` |
| Talks to Lakshmi Amma, then to Kavya and Suri at the well | He went looking for those steps too. The forest path, at first light | `told`, `done` |

The end panel has **Keep Exploring** and **Return to Title**. There is no button to Level 4, because there is no Level 4.

## What came from the review branch, and what changed

Read in full: `preview/level-3-survey` at `58d4e67`. The branch was not merged. Its puzzle was fitted to the shared village.

| Kept | Changed | Why |
| --- | --- | --- |
| The rules: coordinates, the fork at (410, 275), a pin that catches within 33 units, eight turns of 45°, a trace that needs both | `src/chapters/survey/rules.js`, without any page content in it | Testable by itself |
| Dragging, arrow keys, R to turn, a pin that holds while the paper turns, the pot that appears, three trees with a reason for each wrong one | Ordinary page content in the game's own lettering, over the live desk | One look, works with the talk system, keys and saves already there |
| The survey as the centre of the level | Drawn again in code. Its roads, houses, well and channel are plotted from `village/plan.js`, the numbers the 3D village is built from | He can recognise the street he has just walked |
| The rubbing with a forked line | Now the very picture from Level 2, laid on as charcoal | See below |
| Saved position in the story | Every three seconds, and on pause, leaving and closing | |
| | Its village fixture, review save slot, storyboard player and four pictures (1.1 MB) are not used | The real Level 2, the real save, the finished theatre and the real desk take their place |
| "Kavya gave me a rubbing" | Vinay: "Three cuts, and a channel that forks. It's on the stone behind the neem." | He made it himself |

## One mark, four places

`src/chapters/village/mark.js` holds the only drawing of the three cuts. The wall of the well, the marker stone, the rubbing and the survey are all drawn from it, and they stand as the three dots in the notebook stand.

**One addition to Level 2:** the marker stone, and so the rubbing, now also shows the channel dividing below the cuts. Without it the rubbing could only match three marks, and the map needs a fork to be pinned to.

## The evening

`evening(k)` in `village/mood.js` runs from 0, long shadows, to 1, dark. It follows what he has done and comes on as he walks the lane, so nobody has to wait for it. The village is not built twice. What changes:

- colour and strength of the sun, sky, haze and shade; clouds take the colour of the hour; stars; less colour after dark
- the sun stands low in the west, so the shadows of the walls are drawn once more when the level begins
- windows and door lamps come on one after another, and two households put theirs out again. Only the four nearest to him cast light
- the queue goes home, the tea stall empties to one man, the crows roost, the wind drops, crickets begin, the dusk bus is heard leaving

Raghava's room darkens with it, and its lamp takes over from the window.

## From the lamp to the theatre and back

She kneels and holds a taper to the wick. He goes down on one knee with his hands on it. The evening finishes falling, the camera goes in to the flame, and the flame of the shadow theatre takes over at the same height on the screen and nearly the same size. At the end the theatre's lamp becomes the real one again, she is sitting on her step, and the camera draws back.

| Control | Key | What it does |
| --- | --- | --- |
| Pause, Resume | Space, or press the picture | |
| Mute | M | The captions carry on. Unmuting picks the voice up where the story is |
| Subtitles | C | On at first |
| Start again | R | |
| Skip | Enter | Counts as heard. The clue goes in the journal and the survey asks for the tree |
| Leave the lamp | Esc | Back to the courtyard. The second is kept, and he can sit down again |

- Reduced Motion cuts to the flame instead of moving in, and the theatre plays its calm version.
- With sound or narration off it plays with captions alone. The campaign tells it in English or in silence, never in a second language.
- If the pictures cannot be fetched: **Try again**, or **Read it in a few words**. If only the recording is missing, it plays with its words. If the theatre's code is missing, he is put back in the courtyard and can sit down again.
- While it covers the window, the village behind it is not drawn.
- Afterwards it can be heard again from Lakshmi Amma, without changing anything.
- Nothing of it is asked for before he sits down. Two tests watch the network for that.

She is not named in it, in the captions, the journal or any line.

## Connection to Level 2

Offered when `state.well.done` and `state.well.feederRubbing` are both true: on the end panel, in Pause, in Chapters, and by Kavya at the marker stone. He keeps standing where he stood, even inside the house. The village object is the same one before and after, which a test checks. If the download fails or the level breaks while it is made, Level 2 is put back and **Try Again** is offered.

What he did in Level 2 stays done: the board is in its slot, the lane gate is up, the old feeder is clear, the cup stands by the tray, the channel is still damp.

## Words that need your approval

The lines marked `*` in `src/chapters/survey/words.js` are the campaign's own and are used word for word: "I know that turn…", "What did he want with a map of a dry ditch?", "Dry? We used to lose our slippers in it. Fetch me that lamp.", "Your grandfather went looking for those steps too." and "I'll stay by the gauges. You take the map." The other 99 short texts there are mine: the rest of the talks, hints, objectives, what the survey answers, journal notes, buttons and the end panel.

Your four revisions are in Level 2 exactly as written.

## Tests

`tests/survey.py`, 178 checks. `tests/campaign.py`, 40 checks: Levels 1, 2 and 3 in one sitting from New Journey, in both modes, without a reload.
