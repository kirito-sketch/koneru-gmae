# KONERU 2.1 · Claude handoff

Fetch the latest `origin/development` in `kirito-sketch/koneru-gmae` and preserve local work. Read this handoff and run `python3 docs/koneru/verify.py` from the repository root. The complete update is already unpacked here. Use the checked-in files directly. Keep the ZIP as a portable copy.

## Start here

- [Illustrated game bible](../KONERU-Game-Bible.pdf) and [searchable campaign](CAMPAIGN.md). Read pages 3–5, 7–11 and 41 first.
- [Level briefs](data/levels.json), [dialogue](data/lines.json) and [existing assets](README.md).
- [English MP3](audio/KONERU-The-Last-House.mp3), [WAV master](audio/KONERU-The-Last-House.wav), [captions](audio/KONERU-The-Last-House.vtt), [transcript](audio/Script.txt) and [scene timing](data/scene-cues.json).
- [New puppet artwork](new/legend.png), [cast](reference/puppets/nerali-boy-king-aadhirai-elder-king.png), [earlier additions](new/puppet.png) and [storyboard](../CINEMATIC_STORYBOARD.md).

New Journey stays in Velaneri. Use the 96.8-second English recording in the Level 3 courtyard. The earlier performance belongs to the separate `#court` prototype. Keep the WAV, ZIP and reference art out of the game’s startup downloads.

## Current instructions

Continue on development. Keep the village opening and lower camera for this iteration. Final sign-off on the camera, character quality, new dialogue and mix is still pending. Preserve other contributors’ work. Do not merge into main, spend paid credits or add paid dependencies.

Read the English Story 2.1 files in this directory alongside the existing campaign assets. Check your current branch and diff before editing. Use the new PDF, CAMPAIGN.md and level data for story and progression. Use the MP3, VTT and scene cues for timing. Keep the campaign documents and manifest current as implementation progresses. Keep the earlier art, GLBs and legacy court files. Do not remove other assets or load the documentation at runtime.

### 1. Finish the Homecoming pass

Keep the bus, neem tree, tea stall, blue door, last doorstep and lower follow camera. Show the same walk on desktop and a narrow phone viewport. Check the roofline, Vinay obscuring the well, an overhead branch blocking the camera, the doorway transition and the dialogue panel covering a speaker. Keep Reduced Motion and touch controls. Show a before and after in motion.

Finish Vinay’s side profile, eyes, curls, hand shapes, sleeves, satchel and two-handed lift. Preserve the planted gait. Show shoulder and wrist alignment, contact on the pot rim, clear fingers and a body that takes the weight before moving. Improve villagers at conversational distance. Focus on Lakshmi lowering the pot, Suri’s rope and Kavya indicating the marks. Keep the painting’s warm earth and cool granite distance.

### 2. Edit the conversation in src/chapters/village/words.js

Keep the starred lines. Keep the humour about knees, the labels on the boxes and “The water reached us last. So it tasted best.” Leave room for silence. Use short English text for village conversation. The only new recorded speech supplied is Lakshmi’s tale.

Use these edits and check the timing in both errand orders.

- Lakshmi, after the two-pot joke — “There’s a little left in mine. That one’s empty. Mind the crack.”
- At the last doorstep — “There, by the ring. We used to put a bowl under it to catch the overflow.”
- Vinay — “How long since you needed the bowl?”
- Lakshmi — “Long enough for a sparrow to build a nest in it.”
- If Vinay still needs the notebook, add “Your grandfather’s door is the blue one.” If he already read it, say “You found his book, then.” Make the optional house question respect that state too.
- Keep the carry prompt consistent with what the hands actually do. Keep Vinay’s pot empty on the ring until water reaches it late in the game. The other pot holds a little for the walk.
- Kavya’s last line — “Behind the bucket. Open your notebook, Vinay.” Do not send him to fetch a book he already has. Briefly show the three cuts and matching dots, without solving the next puzzle.
- Clarify the loading card and Suri’s bus line. The arriving bus is the last one coming in. The dusk bus goes out.

### 3. Give the village a sound of its own

Keep the bus sound. Add sparse crows, wind through neem leaves, a bicycle bell down the lane, clay touching stone, rope against wood and a quieter room behind the blue door. No constant music or flowing-water ambience in the dry village. Caption important sounds and provide visible cues. Respect mute. Stop and dispose of all village loops on exit. Use existing Web Audio or properly licensed local sounds with attribution.

### 4. Connect Level 1 to Level 2, The Last Well

Register the actual destination before showing Continue. step >= 3 and note make Kavya call. The final conversation sets done. Preserve that difference and migrate older completed Homecoming saves without repeating the errands. Keep koneru.campaign separate from the old #court save, koneru.save.

After the well shot, show Continue to The Last Well, Keep exploring and Return to title. Offer the same route again at the well or in Pause. Carry the pot position and notebook forward. Keep the player beside Kavya. No title detour, replayed bus or duplicate NPCs. Show a lightweight loading card during real work, without a fake timer. Reuse village resources where practical. Keep one active simulation. Restore the previous checkpoint if loading fails and offer Retry.

Build the Level 2 puzzle from page 8. Raise the bucket, reveal the three cuts, compare the notebook, pour one test cup into the stone fork, block the field escape with a board and open the lane gate. Show an actual trickle and a moving leaf. Let the player recover freely from both outlets closed or open. Make the old feeder visible. Save the rubbing. One cup cannot cure the drought. End with Kavya asking for Raghava’s survey. Keep Wanderer hints separate from Seeker. No dead Continue button for an unbuilt Level 3.

### 5. Prepare the new English-only legend

Keep New Journey in present-day Velaneri. No opening movie at boot. Check the New Journey handler in src/main.js and the loader in src/voice.js. Avoid requesting either old story track in the campaign. Leave the independent #court archive intact. Use English or Off for campaign narration and keep readable English captions available with sound off. Never fetch a second language for this tale.

Prepare an isolated, on-demand review of The Last House using the new MP3, 30 WebVTT cues and ten visual beats in the update. Add it to the existing review tools without losing the previous comparison. This is a storyboard and audio preview only for this checkpoint. The completed scene belongs at the Level 3 courtyard lamp after the map puzzle.

Lakshmi is the storyteller. The girl, king, sage and goddess all belong to her telling. The king searches the world. A sage sends him home to pray under a banyan growing out of split rock. Show a blue seam in the aquifer, a crack opening, the spring bursting out and the goddess rising from it. Hold the child’s empty pot in the same composition as Lakshmi’s. The goddess grants water for every house and asks for a home with steps. He fills the girl’s pot first. A century later he erases the goddess’s name and diverts the water. End on the last house in our lane.

Use the new sheet as a drawing reference. Reuse the earlier painted cast. The girl, sage, kneeling king and tree need separated artwork and joint overlap. Keep the Tholu Bommalata silhouette and articulation. The world journey can use scrolling silhouettes, without new 3D maps. Use the audio clock with pause, replay, captions, scrubbing and a timed fallback when muted. On skip, leave the split rock clue in the journal. The new recorded performance replaces the old throne-room meeting for campaign purposes. No goddess name in subtitles, UI, journal, dialogue or readable carving until Level 5.

Later, the split rock leads Vinay into the forest in Level 4. The court’s river, lotus, yali puzzle and lever reveal her name in Level 5. Friendship grows through the water puzzles. The final payoff is the pot at the same doorstep. Do not build Levels 3–15 or combat in this pass.

### 6. Show the results and stop for review

Profile cold and warm start separately. Check actual network, shader compilation and first control. Compare Low arrival and last-house views against 173,221 and 176,031 triangles in the existing report. Aim for 150,000 and about 100 calls. Start with distant kerbs, masonry and hidden faces. Keep faces and hands readable. Report desktop and physical phone separately. Phone numbers remain pending if no real device is available. Continue other work.

Run the existing village, chapter and animation suites. Add repeatable tests for both errand orders, interrupted conversation, loading older finished saves, keeping exploration open, returning via the title, failed transition and retry, Level 2 checkpoints, puzzle resets, mute, subtitles, old court isolation and ten trips without rising resources. Verify via a network trace that Level 1 fetches no story recording.

Send the development commit, playable preview, an uninterrupted Level 1 to Level 2 video with sound, lower camera comparison, English storyboard preview, measured results, tests and unresolved issues. Stop for review before merging or building the next full level.
