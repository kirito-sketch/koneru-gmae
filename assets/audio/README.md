# KONERU · Court sound sources

[court.mp3](court.mp3) is a mono audio sprite for the Web Audio mixer. Its cue map lives in [foley.js](../../src/foley.js). The game requests it only after a player gesture with sound enabled. The original procedural effects remain available if the file cannot load.

## Recordings

Found through [Openverse](https://openverse.org/). Each linked Freesound page lists [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/). These are excerpts of the high-quality MP3 previews, trimmed, filtered, level matched and mixed to mono at 24 kHz. The grove and stream have equal-power crossfades.

| Cue | Recording | Creator |
|---|---|---|
| step1 | [Footsteps Stone (1).wav](https://freesound.org/people/Wdomino/sounds/517118/) | Wdomino |
| step2 | [Footsteps Stone (6).wav](https://freesound.org/people/Wdomino/sounds/517137/) | Wdomino |
| step3 | [Footsteps Stone (11).wav](https://freesound.org/people/Wdomino/sounds/517124/) | Wdomino |
| step4 | [Footsteps Stone (8).wav](https://freesound.org/people/Wdomino/sounds/517135/) | Wdomino |
| pillar | [Stone,Block,Drag,Wood,Grind.wav](https://freesound.org/people/Mediaman57/sounds/347149/) | Mediaman57 |
| gate | [stone door close.wav](https://freesound.org/people/patchytherat/sounds/530987/) | patchytherat |
| pot | [Clay Pottery Drop ’n’ Break](https://freesound.org/people/Kinoton/sounds/399080/) | Kinoton |
| water | [Water splash 5.wav](https://freesound.org/people/deleted_user_2104797/sounds/164596/) | deleted_user_2104797 |
| wood | [Wood Knock](https://freesound.org/people/Mrguff/sounds/369710/) | Mrguff |
| bell | [1ring](https://freesound.org/people/iluppai/sounds/148849/) | iluppai |
| leaf | [Page Turn 02.wav](https://freesound.org/people/MATRIXXX_/sounds/397549/) | MATRIXXX_ |
| grove | [Nux Vomica Flower Shower - 1005NuxVomica.wav](https://freesound.org/people/Calcuttan/sounds/680167/) | Calcuttan |
| stream | [Water, small stream](https://freesound.org/people/peridactyloptrix/sounds/197705/) | peridactyloptrix |

## Designed cue and mix

The echo is a trimmed rendering of the water/plop design from [Earshot 1.0.0](https://github.com/Leonxlnx/earshot). The hall plays it at the first touch of the pool. [Real SFX](https://github.com/Clipwing/skills/tree/main/skills/real-sfx) arrival and level measurements informed the edits. These tools run offline during production. The game needs neither tool at runtime.

The flute, drone, birds, tuned puzzle notes, drum pulses and fallback sounds are synthesized locally in [sound.js](../../src/sound.js). The bell is a sound-design reference, not a reconstruction of a specific historical instrument.

## Narration

[story-en.mp3](story-en.mp3) and [story-te.mp3](story-te.mp3) are edits of two multi-speaker voice recordings supplied by the project owner. Pauses inside sentences were shortened, pauses between scenes were set to match the puppets, and the pitch jumps between phrases were evened out. No words were added. Check the usage terms of the voice tool they were made with before a public release.
