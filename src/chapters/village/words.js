// Every word spoken in Velaneri. `en` is what is shown now. A `te` beside it is used when Telugu is chosen, so nothing else has to change.
// Lines marked * are the campaign's own (docs/koneru/data/lines.json). The rest were written for the prototype and still need approval.
export const NAMES = { lakshmi: { en: 'Lakshmi Amma' }, vinay: { en: 'Vinay' }, kavya: { en: 'Kavya' }, suri: { en: 'Suri' } };
export const TALKS = {
  pot: { start: 'boy', ask: 'ask', lines: {
    boy: { who: 'lakshmi', en: 'You’re Raghava’s boy. You used to fit inside this pot.', to: 'two' },          // *
    two: { who: 'vinay', en: 'Why have you brought two?', to: 'case' },                                        // *
    case: { who: 'lakshmi', en: 'One for the walk here. One in case there’s water.', to: 'ask' },              // *
    ask: { who: 'lakshmi', en: 'There was a little, for one. The other came for the walk. Now they both go home.', pick: [['queue', { en: 'How long have you waited?' }], ['house', { en: 'Is his house still open?' }], ['help', { en: 'Let me carry one.' }]] },
    queue: { who: 'lakshmi', en: 'Since before the crows woke. The pots stand in line for us. They have better knees.', to: 'ask', once: true },
    house: { who: 'lakshmi', en: 'The blue door, there. They’ve packed everything but his desk. Nobody wants to be the one.', to: 'ask', once: true },
    help: { who: 'lakshmi', en: 'Put your bag down, boy. Pick up the other end.', does: 'help' } } },           // *
  home: { start: 'here', lines: {
    here: { who: 'lakshmi', en: 'There, by the ring. Forty years, and it has never once stood here full.', to: 'why' },
    why: { who: 'vinay', en: 'Then why do you keep the place?', to: 'end' },
    end: { who: 'lakshmi', en: 'Somebody has to be the last house. Go on. Your grandfather’s door won’t open itself.' } } },
  suri: { start: 'bus', lines: {
    bus: { who: 'suri', en: 'That was the last bus till dusk. After dusk it only goes the other way.', to: 'you' },
    you: { who: 'vinay', en: 'And you? Are you leaving too?', to: 'rope' },
    rope: { who: 'suri', en: 'When the rope is too short for the water. I’ve two arm’s lengths left.' } } },
  well: { start: 'late', lines: {
    late: { who: 'kavya', en: 'You carried a pot. I saw. She has never let me carry one.', to: 'what' },
    what: { who: 'vinay', en: 'What did you want to show me?', to: 'down' },
    down: { who: 'kavya', en: 'Down there, behind the bucket. Get your notebook.', does: 'done' } } } };
export const SAY = {
  start: { en: 'Velaneri. The bus had gone before the dust came down.' },
  walk: [{ en: 'Lakshmi Amma: Mind that slab. It rocks.' }, { en: 'Lakshmi Amma: This ran all year when your mother was small.' }, { en: 'Lakshmi Amma: The water reached us last. So it tasted best.' }, { en: 'Lakshmi Amma: Mine is the one at the end. It always was.' }],
  drop: { en: 'He set the pot down. Empty, and still he was careful.' }, wait: { en: 'Lakshmi Amma: I’m in no hurry. Neither is the pot.' },
  call: { en: 'Kavya: Vinay! Come to the well. Quickly!' }, tea: { en: 'Tea stall: No tea today. You can’t make it out of dust.' }, photo: { en: 'Raghava. Everyone in the family tells it the same way: one morning he went to look for water.' }, window: { en: 'From his chair he could see the well. He must have watched it drop.' }, boxes: { en: 'The labels are in his mother’s handwriting. KITCHEN. KITCHEN. ASK VINAY.' }, clink: { en: 'Clay on stone, over by the well. Someone is lifting a pot alone.' }, stay: { en: 'His hands are full. The pot comes first.' }, edge: { en: 'The road out can wait.' }, women: { en: 'Neighbour: We’re after the green pot. Don’t touch the order.' } };
export const PAGE = [{ en: 'His notebook, open where he left it. Three stones in a dry court.' }, { en: 'Underneath, three crooked dots. I made those. I was nine.' }, { en: 'Our signal. Three taps on the wall meant “I can hear you.”' }];
export const GOALS = { both: { en: 'Help Lakshmi Amma at the well. Find the house with the blue door.' }, door: { en: 'Find the house with the blue door.' }, pot: { en: 'Help Lakshmi Amma at the well.' }, carry: { en: 'Carry the pot to the last house.' }, lift: { en: 'Pick the pot up again.' }, desk: { en: 'Look at grandfather’s desk.' }, out: { en: 'Go back out to the well.' }, well: { en: 'Kavya is calling from the well.' }, done: { en: 'Homecoming is finished. The village is yours to walk.' } };
export const JOURNAL = { pot: [{ en: 'The last house' }, { en: 'I set the empty pot by the ring at Lakshmi Amma’s door. She says water always reached her last.' }], photo: [{ en: 'Three taps' }, { en: 'We tapped on the wall between our rooms. Three taps: I can hear you. He never missed one until the day he did.' }] };
export const END = { title: { en: 'Homecoming' }, text: { en: 'This is as far as the prototype goes. The next level, The Last Well, isn’t built yet. Your place is saved, and the village stays open.' } };
