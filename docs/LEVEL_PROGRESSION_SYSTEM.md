# Progression, checkpoints and saves

## Two games in one address

| Address | What opens | Save slot |
| --- | --- | --- |
| plain | The campaign, starting in Velaneri | `koneru.campaign` |
| `#court` | The first Stepwell Court prototype, exactly as it was | `koneru.save` (the old one) |

Each title screen has a button to the other. Neither reads or writes the other's save, so older saves stay usable and the court stays a regression reference.

## Order of levels

`src/chapters/index.js` lists the levels that exist. Only those can be reached. An entry says how to load it, its files, what a new save holds, how to repair a damaged save, when it is finished, and the loading card (level, name, line, picture).

A level ends with a panel. **Continue** appears only if the next level is in the list, here and in Pause. Otherwise the panel says it is not built yet. **Keep exploring** and **Return to title** are always there. A finished level appears under Chapters and can be played again on purpose.

**Rule for all levels:** no locked doors that look open, no menu entry that leads nowhere, no percentage that is not a real count of loaded files.

## Levels that share a place

Levels 1 and 2 are both in `velaneri`. The place is a **stage** (`src/chapters/village/stage.js`): street, people, sounds, room, camera and fades. A level is only what happens there. Going from one to the next keeps the stage and swaps the level, about one second on a desktop, and he stays where he stands.

If anything fails, before or while the next level is made, the previous level is put back from the same checkpoint and the panel **The Way Is Closed** offers Try Again, Stay Here and Return to Title. Try Again asks for the code anew, because browsers remember a failed module.

## Level 2 and what Level 3 can read

See [Level 2](LEVEL_02_THE_LAST_WELL.md#for-level-3): `state.well.feederRubbing` and `state.well.done`.

## Level 1 as a state machine

| Saved | Meaning |
| --- | --- |
| `arrived` | The bus has gone. It never comes back |
| `step` | 0 not met, 1 carrying, 2 set down on the way, 3 at the last door |
| `pot` | Where he set it down, if he did |
| `walked` | How far along the lane Lakshmi Amma has got |
| `note` | The notebook has been read |
| `called`, `done` | Kavya has called. The level is over |
| `said`, `seen` | Conversations and small discoveries |

Pot and notebook can be done in either order. Both done: Kavya calls. There is one pot object, moved between hands, ground and ring, so it cannot be duplicated. Its final place is the constant `LEDGE`, for Level 15.

## When it saves

On every action above, on leaving a conversation, on going through a door, on pausing to the title, and every four seconds while walking.

## Tests

`tests/well.py`, 116 checks, for Level 2 and the way into it. `tests/village.py`, 62 checks: both orders, leaving and resuming a talk, reloading while talking, carrying, set down, indoors and finished, a new journey, both save slots, four damaged saves, and three visits without anything piling up in graphics memory. The court's 60 and the 54 movement checks still run as before.

## Across levels (from Level 2)

Things that must survive from level to level go in one shared place, `state.kept`: the notebook pages, the empty pot, what Nerali has been told. Not needed yet, so not built yet.
