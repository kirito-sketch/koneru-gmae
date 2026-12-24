// Every word spoken in Velaneri. `en` is what is shown now. A `te` beside it is used when Telugu is chosen, so nothing else has to change.
// Lines marked * are the campaign's own (docs/koneru/data/lines.json). The rest were written for the prototype and still need approval.
export const NAMES = { lakshmi: { en: 'Lakshmi Amma' }, vinay: { en: 'Vinay' }, kavya: { en: 'Kavya' }, suri: { en: 'Suri' } };
// What is said can depend on what he has already done (s: the village's part of the save), so nobody sends him for a book he is holding.
export const TALKS = s => ({
  pot: { start: 'boy', ask: 'ask', lines: {
    boy: { who: 'lakshmi', en: 'You’re Raghava’s boy. You used to fit inside this pot.', to: 'two' },          // *
    two: { who: 'vinay', en: 'Why have you brought two?', to: 'case' },                                        // *
    case: { who: 'lakshmi', en: 'One for the walk here. One in case there’s water.', to: 'ask' },              // *
    ask: { who: 'lakshmi', en: 'There’s a little left in mine. That one’s empty. Mind the crack.', pick: [['queue', { en: 'How long have you waited?' }], s.note ? ['been', { en: 'I’ve just been in his house.' }] : ['house', { en: 'Is his house still open?' }], ['help', { en: 'Let me carry the empty one.' }]] },   // *
    queue: { who: 'lakshmi', en: 'Since before the crows woke. The pots stand in line for us. They have better knees.', to: 'ask', once: true },
    house: { who: 'lakshmi', en: 'The blue door, there. They’ve packed everything but his desk. Nobody wants to be the one.', to: 'ask', once: true },
    been: { who: 'lakshmi', en: 'Then you’ve seen the desk. They’ve packed everything else. Nobody wants to be the one.', to: 'ask', once: true },
    help: { who: 'lakshmi', en: 'Put your bag down, boy. Pick up the other end.', does: 'help' } } },           // *
  home: { start: 'here', lines: {
    here: { who: 'lakshmi', en: 'There, by the ring. We used to put a bowl under it to catch the overflow.', to: 'why' },     // *
    why: { who: 'vinay', en: 'How long since you needed the bowl?', to: 'nest' },                              // *
    nest: { who: 'lakshmi', en: 'Long enough for a sparrow to build a nest in it.', to: s.note ? 'book' : 'door' },           // *
    door: { who: 'lakshmi', en: 'Your grandfather’s door is the blue one.' },                                  // *
    book: { who: 'lakshmi', en: 'You found his book, then.' } } },                                             // *
  suri: { start: !s.said.suri?.over ? 'bus' : s.step >= 3 ? 'carried' : 'again', lines: {
    again: { who: 'suri', en: 'Still here. So is the rope.' },
    carried: { who: 'suri', en: 'You carried it the whole lane. She’ll have told everyone by noon.' },
    bus: { who: 'suri', en: 'Yours was the last bus in. The one at dusk only goes out.', to: 'you' },
    you: { who: 'vinay', en: 'And you? Will you be on it?', to: 'rope' },
    rope: { who: 'suri', en: 'When the rope is too short for the water. I’ve two arm’s lengths left.' } } },
  well: { start: 'late', lines: {
    late: { who: 'kavya', en: 'You carried a pot. I saw. She has never let me carry one.', to: 'what' },
    what: { who: 'vinay', en: 'What did you want to show me?', to: 'down' },
    down: { who: 'kavya', en: 'Behind the bucket. Open your notebook, Vinay.', does: 'done' } } } });           // *
export const SAY = {
  start: { en: 'Velaneri. The bus had gone before the dust came down.' },
  walk: [{ en: 'Lakshmi Amma: Mind that slab. It rocks.' }, { en: 'Lakshmi Amma: This ran all year when your mother was small.' }, { en: 'Lakshmi Amma: The water reached us last. So it tasted best.' }, { en: 'Lakshmi Amma: Mine is the one at the end. It always was.' }],
  drop: { en: 'He set the pot down. Empty, and still he was careful.' }, wait: { en: 'Lakshmi Amma: I’m in no hurry. Neither is the pot.' },
  call: { en: 'Kavya: Vinay! Come to the well. Quickly!' }, tea: { en: 'Tea stall: No tea today. You can’t make it out of dust.' }, photo: { en: 'Raghava. Everyone in the family tells it the same way: one morning he went to look for water.' }, window: { en: 'From his chair he could see the well. He must have watched it drop.' }, boxes: { en: 'The labels are in his mother’s handwriting. KITCHEN. KITCHEN. ASK VINAY.' }, clink: { en: 'Clay on stone, over by the well. Someone is lifting a pot alone.' }, stay: { en: 'His hands are full. The pot comes first.' }, edge: { en: 'The road out can wait.' }, women: { en: 'Neighbour: We’re after the green pot. Don’t touch the order.' } };
export const PAGE = [{ en: 'His notebook, open where he left it. Three stones in a dry court.' }, { en: 'Underneath, three crooked dots. I made those. I was nine.' }, { en: 'Our signal. Three taps on the wall meant “I can hear you.”' }];
export const GOALS = { both: { en: 'Help Lakshmi Amma at the well. Find the house with the blue door.' }, door: { en: 'Find the house with the blue door.' }, pot: { en: 'Help Lakshmi Amma at the well.' }, carry: { en: 'Carry the empty pot to the last house.' }, lift: { en: 'Pick the pot up again.' }, desk: { en: 'Look at grandfather’s desk.' }, out: { en: 'Go back out to the well.' }, well: { en: 'Kavya is calling from the well.' }, done: { en: 'Homecoming is finished. The well has more to show you.' } };
export const JOURNAL = { pot: [{ en: 'The last house' }, { en: 'I set the empty pot by the ring at Lakshmi Amma’s door. She says water always reached her last.' }], photo: [{ en: 'Three taps' }, { en: 'We tapped on the wall between our rooms. Three taps: I can hear you. He never missed one until the day he did.' }] };
export const END = { title: { en: 'Homecoming' }, text: { en: 'Three cuts in the wall of the well. Three dots in your grandfather’s notebook. Your place is saved.' } };
// sounds put into words
export const CAPS = { crow: { en: 'A crow calls' }, wings: { en: 'Wings' }, bicycle: { en: 'A bicycle bell, down the lane' }, clay: { en: 'Clay on stone' }, rope: { en: 'Rope creaks on wood' }, leaves: { en: 'Wind in the neem leaves' }, knock: { en: 'Three taps' }, drip: { en: 'Water, far down' }, bucket: { en: 'The bucket strikes the wall of the well' }, crickets: { en: 'Crickets' }, bus: { en: 'A bus pulls away, far down the road' }, wick: { en: 'The wick catches' } };
