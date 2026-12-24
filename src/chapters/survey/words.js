// Every word of Level 3. Lines marked * are the campaign's own (docs/koneru/data). The rest were written for the prototype and still need approval.
// The woman of the spring has no name here, and will not have one before Level 5.
export const TALKS = {
  // before the map has been read, she can only tell him what she needs
  early: { start: 'news', lines: {
    news: { who: 'lakshmi', en: 'One cup, and the whole street has heard of it. What have you got there?', to: 'show' },
    show: { who: 'vinay', en: 'Three cuts, and a channel that forks. It’s on the stone behind the neem.', to: 'map' },
    map: { who: 'lakshmi', en: 'Paper from a stone. Bring me the ground it goes with. Your grandfather had it all drawn.' } } },
  lamp: { start: 'pot', lines: {
    pot: { who: 'vinay', en: 'He drew a pot beside this hill. There’s no well up there. What did people carry?', to: 'turn' },
    turn: { who: 'lakshmi', en: 'I know that turn. My mother used to draw it in flour.', to: 'ditch' },          // *
    ditch: { who: 'vinay', en: 'What did he want with a map of a dry ditch?', to: 'fetch' },                   // *
    fetch: { who: 'lakshmi', en: 'Dry? We used to lose our slippers in it. Fetch me that lamp.', does: 'asked' } } },   // *
  steps: { start: 'steps', lines: {
    steps: { who: 'lakshmi', en: 'Your grandfather went looking for those steps too.', to: 'and' },             // *
    and: { who: 'vinay', en: 'Did he find them?', to: 'back' },
    back: { who: 'lakshmi', en: 'He never came back to say. Go and tell Kavya. That girl won’t sleep till she knows.', does: 'told' } } },
  kavya: { start: 'who', lines: {
    who: { who: 'kavya', en: 'I could see the lamp from here. Was it the one about the king?', to: 'rock' },
    rock: { who: 'vinay', en: 'There’s a banyan on that hill, growing out of a split rock. The old feeder starts under it.', to: 'light' },
    light: { who: 'kavya', en: 'That’s forest now. You can’t walk it in the dark. First light, then.', to: 'gauges' },
    gauges: { who: 'kavya', en: 'I’ll stay by the gauges. You take the map.', to: 'last' },                     // *
    last: { who: 'vinay', en: 'If the water comes, look at the last house first.', to: 'rope' },
    rope: { who: 'suri', en: 'And take this. It’s too short for my well. It may be long enough for a hill.', does: 'done' } } } };
export const SAY = {
  start: { en: 'Kavya: Go on, find his survey. I’ll be at the well.' },
  box: { en: 'ASK VINAY. Inside, one roll of paper, tied with red thread.' }, desk: { en: 'It needs a flat place. The desk is clear.' }, folded: { en: 'He rolled up the survey and put it in his bag.' },
  dusk: { en: 'The dusk bus went out half empty. Nobody waved.' }, take: { en: 'The brass is still warm from the wall.' }, set: { en: 'Lakshmi Amma: There. Out of the wind.' }, keep: { en: 'His hands are full. The lamp comes first.' },
  after: { en: 'The lamp was still burning.' }, clue: { en: 'A king, a banyan, a split rock, a house with steps. It’s all in the journal.' },
  suri: [{ en: 'Suri: That cup went further than I’ve been all year.' }, { en: 'Suri: Lamp’s lit at the last house. Haven’t seen that since my wedding.' }],
  kavya: [{ en: 'Kavya: The blue door, remember? He never threw a map away.' }, { en: 'Kavya: Show that pot to Lakshmi Amma. She’s older than most of the walls.' }, { en: 'Kavya: Go on, she’s waiting. I’ll be here.' }],
  women: [{ en: 'Neighbour: We poured another cup after you. It went the same way.' }, { en: 'Neighbour: My mother called this the talking stone. I thought she was teasing.' }],
  tea: [{ en: 'Tea stall: They’re all saying it. Raghava’s boy made the ditch run.' }, { en: 'Tea stall: Closed. Go and sit by the lamp.' }],
  hint: { door: { en: 'Kavya: The survey, Vinay. Behind the blue door.' }, box: { en: 'One of those boxes has his name on it.' }, desk: { en: 'The desk by the window is the only clear table in the house.' }, lakshmi: { en: 'Lakshmi Amma has lived at the end of the lane longer than anyone.' }, fetch: { en: 'Lakshmi Amma: By the door, boy. The brass one.' }, set: { en: 'Lakshmi Amma: Here in the middle, where we can both see.' }, sit: { en: 'Lakshmi Amma: Sit. It isn’t a story for standing up.' }, mark: { en: 'Lakshmi Amma: Look at your map again.' }, kavya: { en: 'Kavya is still at the well. There’s a lantern beside her.' } } };
export const GOALS = { house: { en: 'Go back to Raghava’s house. Find his survey.' }, box: { en: 'Find grandfather’s survey among his things.' }, desk: { en: 'Lay the survey on the desk, and the rubbing on top.' }, lakshmi: { en: 'Ask Lakshmi Amma what people carried up the hill.' }, fetch: { en: 'Fetch the brass lamp from beside her door.' }, set: { en: 'Set the lamp down in the courtyard.' }, sit: { en: 'Sit with Lakshmi Amma by the lamp.' }, mark: { en: 'Mark the place from the story on the survey.' }, tell: { en: 'Show Lakshmi Amma what you marked.' }, kavya: { en: 'Take the news to Kavya at the well.' }, done: { en: 'At first light, the forest path. Tonight the village is yours to walk.' } };
export const JOURNAL = { survey: [{ en: 'Grandfather’s survey' }, { en: 'It was in the box marked ASK VINAY. Nº 13, Velaneri, drawn on foot.' }], hill: [{ en: 'A pot on a hill' }, { en: 'The rubbing fits where the old feeder divides. One arm climbs. He drew a pot beside the hill, and no well.' }], tale: [{ en: 'The Last House' }, { en: 'A king prayed beneath the banyan growing from a split rock. A spring opened. He built the woman of the spring a house with steps. When he covered her name and took the water, she left. Find the split rock above the village.' }], marked: [{ en: 'The split rock' }, { en: 'Find the banyan growing out of a split rock, on the hill above Velaneri. It’s ringed in red on the survey.' }] };
export const MAP = { alt: { en: 'Raghava’s survey of Velaneri. The old feeder divides at a red ring beside three red cuts. One arm goes to the village, one to a tank, and one climbs towards a hill.' },
  slide: { en: 'Slide the rubbing over the fork in the old feeder.' }, turn: { en: 'The fork is pinned. Turn the rubbing until the three cuts lie on the three cuts.' }, missed: { en: 'There’s no fork under the pin. The marks don’t meet here.' }, wrong: { en: 'The cuts don’t line up. The pin will hold while you turn the paper.' }, first: { en: 'It slips when you turn it. It needs a pin first.' },
  found: { en: 'One arm climbs to a hill. He drew a pot there, and no well. Who carries a pot up a hill with no well?' }, which: { en: 'Which tree was it? Mark it on the survey.' }, told: { en: 'A king prayed under a banyan that grew from a split rock. Mark it on the survey.' }, done: { en: 'The banyan on the split rock. The old feeder starts under it.' },
  no: { slope: { en: 'One stone, and it’s whole. In the story the rock was split.' }, tank: { en: 'A banyan, yes. But it stands by the tank, on flat ground, and there’s no rock.' } }, trees: { slope: { en: 'A tamarind beside a round stone, on the western slope' }, tank: { en: 'A banyan beside the tank' }, rock: { en: 'A banyan growing out of a split rock, on the hill' } },
  hints: { slide: { en: 'Look for the red ring, where three blue channels meet. Put the brass pin on it.' }, turn: { en: 'The longest arm of the fork climbs up and to the right.' }, route: { en: 'The rock is in two halves, and the roots come down between them.' } },
  away: { en: 'Put it away' }, pin: { en: 'Pin the fork' }, trace: { en: 'Trace the path' }, left: { en: 'Turn left' }, right: { en: 'Turn right' }, hint: { en: 'Hint' }, take: { en: 'Roll it up' }, roll: { en: 'Roll it up' } };
export const TALE = { pause: { en: 'Pause' }, resume: { en: 'Resume' }, replay: { en: 'Start again' }, skip: { en: 'Skip' }, sound: { en: 'Mute' }, unmute: { en: 'Unmute' }, captions: { en: 'Subtitles' }, leave: { en: 'Leave the lamp' }, wait: { en: 'The cloth is being hung.' }, lost: { en: 'The tale could not be fetched. Check your connection and try again, or read it in a few words.' }, again: { en: 'Try again' }, read: { en: 'Read it in a few words' }, held: { en: 'She waits.' } };
export const END = { title: { en: 'A Story Nobody Remembers' }, text: { en: 'The survey is marked and the rope is packed. At first light, the forest path. Your place is saved, and the village stays open.' } };
