# KONERU • From the bus stop to the river

Work on `development` in `kirito-sketch/koneru-gmae`. Use the campaign edition of [the illustrated bible](../KONERU-Game-Bible.pdf) as the story authority. Refer to [the text edition](CAMPAIGN.md), [levels](data/levels.json), [dialogue](data/lines.json), [the art index](README.md) and [the GLB guide](PROPS.md). Earlier chapter numbers in technical documents describe the existing court prototype. Keep its code and save data intact. Run `python3 docs/koneru/verify.py` before using the art. Leave other people's changes in place.

## First review • the village

Read the five level briefs on pages 7–11. Inspect the current chapter registry, travel, saves, controller, camera, loading, dialogue, narration and accessibility code. Identify which components can be reused. Then build a playable L01, with the smallest supporting systems needed to reach the well at L02. Keep the current court independently playable. Do not merge or deploy.

1. **Arrive.** Start a new campaign at the dust of the departing bus. Give control quickly. Match new/home.png. Establish the dry rill, neem, well, tea stall, pots, blue door, power lines and hills. Find a camera position that can be used again in the restored village. Use new/return.png to plan continuity. Keep the restoration hidden until L15.
2. **Meet Lakshmi Amma.** Let the player see the queue, speak with her, help carry a pot and set it down at the last house. Show the speaker, allow a question or exit and resume safely. Use the four portraits in new/portraits.png as references. Let touch and keyboard players act without precision timing.
3. **Visit Raghava’s house.** Find the notebook, three dots and a family memory. Consult new/desk.png. Accept either route through the two objectives. Save on each action. Re-entering cannot duplicate a pot or reset a conversation.
4. **Find Kavya.** Once both objectives are complete, let Kavya call Vinay back to the well. Make the transition clear. If the well puzzle is still unavailable, end the preview with an honest message and Keep exploring. Do not strand the player, send them to the test yard or show a dead Continue button.
5. **Show the work.** Supply a playable preview and a short recording, including the reverse order, reload and a walk past the dry channel. Run existing tests and add regression coverage for this path, existing court saves, chapter position, failed travel and new journeys. Report measured transfer, frame times, memory and scene counts with device details. Identify untested devices. Stop for review before expanding.

## The next four levels after review

- **L02**. Use Suri’s rope and a cup of water to trace the feeder. Close the field slot and open the lane. Save the rubbing.
- **L03**. Align the rubbing to the map. Play the puppet performance in Lakshmi’s courtyard when the player asks about the marks. Keep English and Telugu recordings, their distinct timings, Skip, Replay, captions and Reduced Motion. Separate the missing painted figures in new/puppet.png into articulated pieces. A skipped story must still yield the route. Keep Nerali’s name hidden.
- **L04**. Trace the landings and survey camp through the forest to the first view of the tank. Offer a route without precision jumping. Keep the butterfly secondary to the physical clues.
- **L05**. Adapt the existing dry court. Look towards the gate and read river, lotus, yali from left to right. Test only on lever pull. All leaves remain optional. Preserve the name reveal, three knocks and reflection. End with Kavya’s report of the empty pot. Let players stay or follow the water once the cistern exists.

## Boundaries

- Preserve Vinay’s development rig and movement, the puppet rig, camera accessibility, journal, old court save key, narration, test modes and both hint modes. Maintain the public court as a regression reference. Make a separate campaign slot for existing players. Keep the original game playable during development.
- Stay with Three.js, cannon-es and the existing browser architecture. Use one active level, stable IDs and level-specific checkpoints. Reuse the chapter loader, including its rollback on failure. Keep the old world frozen while obtaining the next files. Tear down before constructing the next scene. Use a lightweight transition for stages sharing the village.
- Keep full-size documentation art and answer data out of the runtime. Copy only selected optimised assets. Add colliders, attachment poses and sounds to GLB prototypes. Use baked light, static shadows, instancing and scripted water states. Use no paid services or credits.
- Nerali earns and returns trust through choices, reflections and physical actions. No trust meter. Save the first direct conversation for L09. Leave the remaining levels, boss and combat for later review.
