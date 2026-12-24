# KONERU • Gameplay preview

Start a static server at the repository root and open the branch build with `/#journey`. Reload if switching from another hash. Choose New Journey. The URL without the hash uses the original chapter scripts' story path. The interaction and collision improvements apply to both. The prototype saves to koneru.journey and koneru.journey.options. The original campaign, #look and #court slots stay separate.

## First session

1. The moving bus cuts to Kavya’s Tuesday view of the well, drawn from the village itself with a temporary high waterline. It cuts back to Vinay getting off. Skip reaches the same starting point.
2. Approach the repaired pot. Steady it, inspect the damp trace, and compare two grooves. The gritty side can be tried first. Closing the inspection and returning retains the observation. A leaf follows the trickle.
3. Ask Lakshmi Amma about the pot. Accept her request. Bring it to the stone ring. In this iteration Vinay carries the pot along the lane himself. Wanderer offers optional, interruptible walking to the objective. Manual steering takes over. Seeker retains the objective and interaction labels, without the route button or delayed guidance.
4. The notebook can be found before or after the delivery. Each clue enters the journal. After the conversation with Kavya, Level 2 opens on the same village stage. Existing Level 2 progress is retained.
5. Take the rope. Start hauling once. Move away to release at the next knot. Each completed knot is saved. Compare the page with the stone by sliding the dots and confirming. Use Tab or arrows to select buttons, Enter or E to activate, Escape to leave, or tap directly.
6. Pour into the fork. Failed attempts keep the gate and board configuration. A replacement sample is available by the tray. The animation of Suri bringing it is not part of this build. After a successful pour, inspect the three channel mouths by moving to them or tapping. The two outlets leave distinct journal entries. Examining the buried inlet starts Kavya’s discovery. You can find the inlet first.
7. Walk uphill to the stone, clear the weeds and make a rubbing. Cancelling leaves the stone available. Share the rubbing with Kavya to enter Level 3 on the same stage.
8. Open the labelled box in the blue house. Slide the rubbing onto the survey, pin it, turn and trace. You can close and return with the pin in place. Follow the lane to the lamp, hear or skip the tale, mark the tree and return to the well. There is no Level 4 in this preview.

### Playtest questions

Watch a newcomer after the first correct pour. Can they tell which way the water went? Can they find the intake without a hint? If they walk directly uphill, check whether they noticed the inspection prompts. At the desk, watch whether they understand what should line up before prompting them. Record how many players voluntarily continue from the map to the lamp.

## Checks and handoff

Run from the repo root with the existing Three.js and cannon-es dependencies available.

- `node tests/journey.mjs` exercises chapter code and the real village geometry with simulated UI, dialogue completions, texture loading and sound. It verifies the photo skip, arrival, optional route cancellation, reach and priority, saved damp clue, wrong groove, delivery, house, desk, onward callback, rope, notebook, failed pour, retry and successful flow. It continues through both outlet observations, the intake, the rubbing, the survey, lamp lighting and the final conversation. It instantiates the next chapter directly after checking each onward callback. It simulates both saved outcomes of the story. Playback is outside this test.
- `node tests/journey.mjs --seek` repeats that route with assisted walking disabled.
- `node tests/traversal.mjs` checks movement and collision.
- `node tests/arrival-speech.mjs` checks the arrival and existing voice coverage.

The real browser transition, touch gestures, readability on small screens, camera framing, hand contact, animation timing, and performance still require a rendered review. Repeat in both modes. Try book first, reload mid-carry and mid-haul, try both alternate fork outcomes, then finish the survey. Test the unchanged campaign without the hash too.

For visual integration, retain the gameplay checks in src/chapters/village/things.js for the desk and chair heights. The new actions reuse lift, carry, touch, haul and pour. No new voice files. Keep the source of truth for chapter state in the existing village and well saves. No main merge without review.
