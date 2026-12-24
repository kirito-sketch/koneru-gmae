// Every word of Level 2. Lines marked * are the campaign's own (docs/koneru/data). The rest were written for the prototype and still need approval.
// `hint` lines are only ever said to a Wanderer. A Seeker sees what the water did and nothing more.
export const TALKS = {
  suri: { start: 'slow', lines: {
    slow: { who: 'suri', en: 'Pull slowly. You’ll hear the bottom before you feel it.', to: 'knots' },          // *
    knots: { who: 'vinay', en: 'What are the knots for?', to: 'tuesday' },
    tuesday: { who: 'suri', en: 'I tied that knot where the water was last Tuesday.', to: 'hand' },            // *
    hand: { who: 'vinay', en: 'It’s hanging a hand below the rim.' } } },
  cuts: { start: 'look', lines: {
    look: { who: 'kavya', en: 'Look at the wall behind the bucket. Does that cut look familiar?', does2: 'point', to: 'three' },   // *
    three: { who: 'vinay', en: 'There are three of them. Give me a piece of paper.', does: 'seen' } } },       // *
  cup: { start: 'ask', lines: {
    ask: { who: 'suri', en: 'Water remembers its way. Pour a cup into that stone fork.', to: 'what' },
    what: { who: 'vinay', en: 'And if it goes nowhere?', to: 'told' },
    told: { who: 'suri', en: 'Then we know something’s blocking its way. Try again.', does: 'cup' } } },
  lip: { start: 'went', lines: {
    went: { who: 'kavya', en: 'One cup, and it knew the way.', to: 'side' },
    side: { who: 'vinay', en: 'That’s how it leaves. What’s this side for? The lip is wet.', to: 'older' },
    older: { who: 'kavya', en: 'Look closely, Vinay. Someone carved this channel long before they built the well.', does: 'dust' } } },
  survey: { start: 'pot', lines: {
    pot: { who: 'kavya', en: 'The same mark at both ends. But a cup of water won’t fill anybody’s pot.', to: 'climb' },
    climb: { who: 'vinay', en: 'So the rest of it came from up there.', to: 'survey' },
    survey: { who: 'kavya', en: 'Your grandfather walked that hill with a tripod. Show me his survey. It’s still in the house.', does: 'done' } } } };
export const SAY = {
  start: { en: 'Kavya: It’s down there again. Suri lets nobody else touch the rope.' },
  knots: [{ en: 'Suri: That one’s Tuesday.' }, { en: 'Suri: That one’s Diwali.' }, { en: 'Suri: August. We danced at that one.' }, { en: 'Suri: And that’s what she gives. A few cups, if you’re polite.' }],
  match: { en: 'Vinay: I was nine when I drew these. How are they here?' },
  cup: { en: 'A cup of water. Everyone in the queue watched it go.' },
  leak: { en: 'It ran straight out of the side and into the weeds.' }, split: { en: 'It went both ways, and neither half got anywhere.' }, shut: { en: 'It stood in the tray and shook. Then the stone drank it.' }, right: { en: 'The leaf turned once, and went.' },
  hint: { leak: { en: 'Kavya: There’s a slot there, cut for a board. Somebody’s lost the board.' }, split: { en: 'Kavya: One cup can’t feed two channels. Shut the field side.' }, shut: { en: 'Kavya: Now it can’t get out at all. Try the lane gate.' }, leakGate: { en: 'Kavya: Both sides are open. The field takes the most of it.' },
    rope: { en: 'Suri: Come round to the rope. I’ll hold the end.' }, wall: { en: 'Kavya: The wall behind the bucket. Look now, while it’s wet.' }, book: { en: 'Kavya: Hold your notebook up beside it.' }, dip: { en: 'Suri: The cup’s on the rim, by the bucket.' }, pour: { en: 'Suri: Into the fork. The round stone, there.' }, feeder: { en: 'Kavya: It goes behind the neem. Come on.' }, weeds: { en: 'Kavya: There’s a stone here, under all this.' }, rub: { en: 'Kavya: Paper and charcoal. You must have some in that bag.' } },
  boardUp: { en: 'It fits the slot. It was made for it.' }, set: { en: 'He stood the cup on the edge of the tray.' },
  feeder: [{ en: 'Kavya: We used to jump along these. We thought it was a goat wall.' }, { en: 'Vinay: It climbs. A hand in every ten steps, the whole way.' }],
  // what the village makes of it, before the water has run and after
  tea: [{ en: 'Tea stall: If that cup comes back full, I’ll put the kettle on.' }, { en: 'Tea stall: One cup, and nobody’s looked at my shelves since.' }], women: [{ en: 'Neighbour: He’s pouring it on the ground. Raghava’s boy, all right.' }, { en: 'Neighbour: It went by itself. Did you see? Nobody showed it.' }], lakshmi: [{ en: 'Lakshmi Amma: You’re at the well with Suri? Don’t let him teach you knots.' }, { en: 'Lakshmi Amma: They say your cup ran the right way. Mine always came last, you know.' }], suri: { en: 'Suri: Go on, then. The rope will keep.' } };
export const GOALS = { rope: { en: 'Raise the bucket.' }, wall: { en: 'Look at the wall behind the bucket.' }, match: { en: 'Compare the cuts with grandfather’s notebook.' }, cup: { en: 'Find out where the water goes. Ask Suri how.' }, pour: { en: 'Pour a test cup into the stone fork.' }, lip: { en: 'Look at the wet lip of the tray.' }, feeder: { en: 'Follow the old feeder uphill.' }, weeds: { en: 'Clear the weeds from the stone.' }, rub: { en: 'Take a rubbing of the mark.' }, talk: { en: 'Show Kavya the rubbing.' }, done: { en: 'The rubbing is in your journal. Raghava’s survey is in the house.' } };
export const JOURNAL = { cuts: [{ en: 'Three cuts' }, { en: 'Cut into the wall of the well, behind the bucket. They stand the way my three dots stand.' }], fork: [{ en: 'The stone fork' }, { en: 'Board in the field slot, lane gate up. Then one cup finds its way down the lane.' }], rubbing: [{ en: 'The rubbing' }, { en: 'I took it from the stone where the old feeder leaves the village. Three cuts, and a channel that forks. The feeder climbs. Whatever filled it was uphill.' }] };
export const RUB = { title: { en: 'Rub the charcoal over the paper' }, how: { en: 'Drag across the page, or press' }, done: { en: 'Three cuts, and under them a channel that forks.' } };
export const END = { title: { en: 'The Last Well' }, text: { en: 'The rubbing is yours. Raghava’s survey is somewhere behind the blue door.' } };
