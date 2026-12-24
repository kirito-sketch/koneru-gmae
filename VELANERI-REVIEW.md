# Velaneri · Arrival, speech and visual review

Based on development at 390fa98. Keep this branch separate until playtesting. The campaign and court save formats are unchanged.

## What to try

Start New Journey. The bus brakes before the sliding panel opens. Vinay begins in the recessed step well, descends two steps, clears the panel and turns towards the well. Skip once during the approach and once on the stairs. The destination should be the same. Try portrait as well as landscape.

Talk to Lakshmi Amma, interrupt a line and return. Try Suri, Kavya, the tea seller and the queue. Test English, Voices Off and Sound Off. Listen for overlap at the lamp. The supplied Last House recording is unchanged. The separately distributed offline file includes a Hear the cast menu and isolated saves for review. The repository build instead loads MP3s one line at a time.

## Dialogue

Six fictional roles, English speech generated with Sound. 92 of 103 distinct speaker and text pairs across the three levels have clips. These are draft performances. Please check pronunciation, accent and continuity, especially the neighbour’s last line. The other 11 Lakshmi Amma lines are listed in tests/voice-gaps.json and fall back to readable text. The additional recording was blocked. Menu choices, objectives, unspoken journal entries and environmental captions stay silent.

src/lines-en.js maps exact text to assets/speech. Spoken dialogue and named remarks use one active channel and up to five decoded clips. A change of line cancels any pending request. Keep the old legend and court audio separate. Update the lookup and coverage test alongside dialogue edits.

## Art and cost

The two-step doorway, handrails and window highlights use the existing merged bus surfaces. One moving panel masks Vinay before he steps down. The village uses vertex colour gradients, thin painted eave bands, softer normal maps and clearer warm/cool separation. Near characters use a bounded pass over smooth normals at load time. Their silhouettes, bones and triangle counts stay the same. The bus and facade details add some geometry. Recheck Low calls, triangles and startup on real hardware.

## Checks

Run node tests/arrival-speech.mjs from the root with Node 22+. It checks trajectory and clearance at 20/30/60/120 Hz, the exact set of known gaps, files, interruption, mute, hidden document and download failure. Audio playback tests use a simulated audio graph. Run the existing browser suites and check both hint modes, a full Levels 1–3 walkthrough with audio and #court before promotion. Browser playthrough and device timing are pending for this patch.
