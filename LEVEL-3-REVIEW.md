# Level 3 · A Story Nobody Remembers

This playable review branches from development at 54c1633. Serve the repository root as usual and open /#survey. Choose Begin Level 3 and Wanderer for guided play or Seeker for an unaided solve. The preview assumes Vinay has earned the feeder rubbing in The Last Well.

## Walkthrough

1. At Raghava’s desk press E or tap the interaction. Drag the translucent rubbing or use the arrows. Pin the fork, rotate until the cuts follow the feeder and trace the channel. A wrong turn leaves the pin in place.
2. Leave the study. Follow the dry channel to Lakshmi Amma at the last house. Show her the survey, then use the lamp. Wanderer also offers guided walking.
3. Listen to The Last House or read along. The ten illustrated stills are temporary. Mark the tree growing from split rock. The journal keeps the clue even if the story is skipped.
4. Meet Kavya at the well. The review ends here. No live Level 2 or Level 4 transition is enabled.

## Integration after review

- src/chapters/survey/state.js exports definition(village). The survey reuses the village, house and actors. The staged village state in chapter.js is a fixture. Replace it with real Level 1 and 2 continuity and gate entry on feederRubbing.
- Reconcile src/main.js, src/save.js and src/chapters/index.js with the latest development changes by hand. These hooks isolate #survey and its koneru.review.survey and koneru.review.options keys. Keep koneru.campaign and the archived #court slot separate. Do not ship preview save routing as campaign logic.
- In src/chapters/survey/telling.js, tell(main,s,G,save,finish) returns a cleanup function. Preserve s.second and call finish('seen') or finish('skipped') once. Use the reviewed performance here after approval. The preview uses compressed images in assets/survey and fetches the English MP3, captions and cues from docs/koneru on demand. Package production media under runtime assets before release.
- The checkpoints are aligned, heard, marked and done. Record completion after Kavya, then carry the marked survey into Level 4. Keep the goddess unnamed through Level 4.
- Run python3 tests/survey.py with the same Playwright dependencies as tests/village.py. Include both hint modes, resume, skip, failed alignment and isolation in future integration checks. Physical phone performance and final art are pending review.
