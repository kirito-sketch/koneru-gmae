# People and dialogue

## People

| File | Job |
| --- | --- |
| `tools/village/people.py` | Sculpts a villager from a character sheet: shape, weights, and a two-sided picture |
| `src/people.js` | Loads a villager, dresses them, makes them stand, look, walk and sit |
| `src/vinay/motion.js` | The same planted-foot movement Vinay uses, now with a style: arm rest, stride length |
| `src/hair.js` | Vinay's curls, Kavya's braid, Lakshmi Amma's bun |

**One skeleton.** All people use Vinay's 24 bones with their own joint positions, so any movement written for him works for them.

**From one drawing.** Head, trunk, arms and feet are rounded out separately and joined. A three-quarter drawing is sculpted as drawn, then turned to face front. The far cheek mirrors the near one. Kavya's sheet has front, side and back, so hers are real.

**Cheap by design.** No planning, no wandering. Idle, look, breathe, and one authored path. People update only within 18 to 30 m of the camera. Bystanders share a lighter shape in other colours.

| Behaviour asked for | State |
| --- | --- |
| Idle | Yes. Weight shifts, small steps, breath |
| Looking towards Vinay | Yes. Eyes stay level, head first, then the feet turn |
| Simple authored activity | Partly. Lakshmi Amma bends to her pots, walks him home and waits when he falls behind. Kavya beckons. Regulars sit at the stall. **Missing:** Suri’s rope |
| Conversation triggers | Yes |
| Portraits and names | Yes, from the supplied portrait sheet |
| Player-paced lines | Yes. Enter, E, Space, click or tap |
| Optional questions | Yes. An asked question is dimmed, never removed |
| Leaving and resuming | Yes. Escape leaves. She continues at the same line, also after a reload |
| Context | Yes. What people say depends on the errands |
| Reactions to the environment | Started in Level 2: the queue, the tea stall, Suri and Kavya comment on the pour. More in Level 15 |

## Dialogue

A conversation is data in the chapter's `words.js`:

```js
pot: { start: 'boy', lines: {
  boy: { who: 'lakshmi', en: 'You’re Raghava’s boy. ...', to: 'two' },
  ask: { who: 'lakshmi', en: '...', pick: [['queue', { en: 'How long have you waited?' }], ['help', { en: 'Let me carry one.' }]] },
  help: { who: 'lakshmi', en: 'Put your bag down, boy. ...', does: 'help' } } }
```

- `to` goes on, `pick` offers questions, `does` hands a result back to the level.
- `src/talk.js` shows it. It knows nothing about any level.
- The place in a talk and the questions asked are stored in the level's save under `said`.

**Telugu later.** Add `te` beside `en`. The panel picks it when Telugu is chosen. Names, objectives, journal notes and messages use the same shape. The brush font has no Telugu letters, so headings will need Akaya Telivigala, which the title already uses.

**No voice.** Nothing plays under the lines, and there is a hook (`speaks`) for later.

## Adding a villager

1. Add an entry with joint positions to `WHO` in `people.py` and run it.
2. `makePerson(await loadPerson('name'), { style })`, then `stand(x, y, z, angle)`.
3. Add the talk to `words.js` and a thing with a prompt to the level.
