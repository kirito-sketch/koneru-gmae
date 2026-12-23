# KONERU · The Forgotten Waters

**Campaign edition 2.0** · [40-page bible](../KONERU-Game-Bible.pdf) · [Text edition](CAMPAIGN.md) · [Claude handoff](CLAUDE-HANDOFF.md)

A village asks for water. The player helps carry a pot, hears a story and follows a dry channel into the forest. The existing playable Stepwell Court becomes the fifth stop in the proposed campaign. The return to the same street in Level 15 shows what changed.

![Vinay arriving in Velaneri, with a dry irrigation channel and people waiting at the village well](new/home.png)

## Where to start

Read the [level briefs](data/levels.json) in sequence. Each contains an arrival, objective, solution, recovery, checkpoint and destination. [Dialogue](data/lines.json) is proposed English copy. Keep the existing English and Telugu recordings. The older [court captions](court.en.json) describe the early 43-second plan and are retained for historical context. Follow the actual narration timing.

The court is the only playable story location at this handoff. All 15 campaign levels require either implementation or integration. The artwork includes story and puzzle spoilers.

| Act | Levels | Setting | PDF pages |
| --- | --- | --- | --- |
| I · The Dying Village | 01–03 | Bus stop, well and Lakshmi’s puppet story | 07–09 |
| II · The Forgotten River | 04–06 | Forest trail, stepwell and cistern | 10–12 |
| III · The River Awakens | 07–09 | Pillars, aqueduct and mirror shrine | 13–15 |
| IV · The Kingdom Beneath | 10–12 | Sembaneri, expedition and the Gilt King | 16–18 |
| V · The Last Promise | 13–15 | Distribution chambers and the return home | 19–21 |

## Art and models

[Original sheets](reference/) · [New campaign art](new/) · [GLBs](glb/) · [Model guide](PROPS.md) · [Node and triangle data](data/props.json) · [Source scripts](source/)

The art stays in documentation. Prepare lighter derivatives for play and load assets by active location. The 12 GLBs are prototype meshes with vertex colours. Add interaction, sound, physics and water in the game. The four portraits and four new puppet figures are sheet artwork and still need separating. Earlier Cheruvu lettering and costume studies are historical references.

![Preview of twelve props rendered from the GLBs](props-preview.png)

### Art index

| Bible pages | Reference | Edition |
| --- | --- | --- |
| 1, 15 | [First conversation at the mirror shrine](new/echo.png) | New |
| 2, 7, 23 | [Arrival in Velaneri before restoration](new/home.png) | New |
| 2, 21, 23 | [Velaneri after irrigation](new/return.png) | New |
| 3 | [Opening puppets • Nerali, the boy king, Aadhirai and the elder king](reference/puppets/nerali-boy-king-aadhirai-elder-king.png) | Original |
| 4 | [Nerali’s reflection in the restored tank](reference/locations/nerali-at-the-tank.png) | Original |
| 5 | [Rear view of Nerali, middle-aged king, carrier and receiver](new/puppet.png) | New |
| 6 | [Dialogue sheet with Lakshmi, Suri, Kavya and Vinay](new/portraits.png) | New |
| 8 | [Village kit with bus, tea stall, house, well, pots and rill](new/kit.png) | New |
| 9 | [Raghava’s survey desk](new/desk.png) | New |
| 10 | [Abandoned field camp and sight line](new/camp.png) | New |
| 11 | [Stepped court • early composition, start with a dry tank](reference/locations/stepwell-court.png) | Original |
| 12 | [Cistern with raft, gate and isolated pool](new/under.png) | New |
| 13 | [Forest of Pillars and channel junction](new/jungle.png) | New |
| 14 | [Hanging aqueduct and bridge](new/gorge.png) | New |
| 16 | [Workshop and modern pump in Sembaneri](new/town.png) | New |
| 17 | [Excavation and memory of the breach](new/dig.png) | New |
| 18, 32 | [Gilt King and the royal works](new/engine.png) | New |
| 19 | [Twelve hydraulic, puzzle and story prop concepts](new/mechanisms.png) | New |
| 20, 40 | [Last pot overflowing at the village spout](new/last.png) | New |
| 22 | [Walking staff, sceptre, four pillar signs, palm leaves and repaired pot](reference/weapons/staff-sceptre-signs-and-relics.png) | Original |
| 24 | [Vinay P. • field archaeologist, preserve the current khaki outfit](reference/characters/vinay-p.png) | Original |
| 25 | [Nerali • river goddess, seen after her name returns](reference/characters/nerali.png) | Original |
| 26 | [Kavya • engineer tracking the flow to the last house](reference/characters/kavya.png) | Original |
| 26 | [Raghava • Vinay’s grandfather](reference/characters/raghava.png) | Original |
| 27 | [Lakshmi Amma, Suri, Nitya and Mahesh • left to right](reference/npcs/lakshmi-amma-suri-nitya-mahesh.png) | Original |
| 28 | [Aadhirai • builder of the steps](reference/characters/aadhirai.png) | Original |
| 28 | [Kandan • apprentice who tests the landings](reference/characters/kandan.png) | Original |
| 29 | [Varadan • keeper of records](reference/antagonists/varadan.png) | Original |
| 29 | [Veyaran and the Gilt King • living ruler and brass effigy](reference/antagonists/veyaran-and-gilt-king.png) | Original |
| 30 | [Dev • expedition memory, twenty years earlier](reference/antagonists/dev-raman-first-expedition.png) | Original |
| 30 | [Dr. Dev Raman • modern rival](reference/antagonists/dev-raman.png) | Original |
| 31 | [Ila, Maran, Senan and the gate attendant • left to right](reference/npcs/ila-maran-senan-gate-attendant.png) | Original |
| 33 | [Foliage • banyan, palms, reeds, rocks and lotus](reference/environments/banyan-lotus-reeds-rocks.png) | Original |
| 33 | [Architectural modules • pillars, steps, shrine and walls](reference/environments/temple-stone-stairs-shrine.png) | Original |
| 34 | [Cheruvu • early reservoir and expedition studies](reference/locations/cheruvu-reservoir-early-concept.png) | Original |
| 34 | [Mechanisms • sluice, pool, water channel, journal and lever](reference/props/pillars-sluice-channel-pool-lever-journal.png) | Original |

## Verification

Run `python3 docs/koneru/verify.py` from the repo root. The [art manifest](manifest.json) keeps the existing array format and primary page field. The [campaign manifest](campaign-manifest.json) covers the PDF, art, meshes, scripts, dialogue, instructions and preview, using paths relative to this directory. These files are unpacked for direct use. A separate ZIP download is unnecessary.
