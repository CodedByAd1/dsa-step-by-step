import type { About } from '../../engine/types.ts'

export const about: About = {
  idea: 'Change a whole range at once: pin a note to a few nodes, and hand it down only when needed.',
  picture: 'The head of a school announces 5 extra marks for everybody. Nobody writes them into every report at once. A note goes to each class teacher, and a report is corrected only when somebody asks for it.',
  how: [
    'Go down from the top node, as for a question.',
    'If a node lies completely inside the range, correct its sum at once: size × number. Then pin a note to it, and stop.',
    'The nodes below do not know about the change yet. The note stands for that work.',
    'Whenever you later need to go below a node with a note, first hand the note down to its two halves.',
    'On the way back up, each node adds up its halves again.',
  ],
  cost: [
    { name: 'Changing a range', value: 'O(log n)', why: 'The range is put together from a few nodes on each level. The nodes below them are not touched.' },
    { name: 'A question', value: 'O(log n)', why: 'Handing down a note takes constant time in each visited node.' },
    { name: 'Space', value: 'O(n)', why: 'A sum and a note for each node.' },
  ],
  use: ['Changes that affect many places at once, such as a raise for everybody in a department.', 'Questions and changes for ranges, in any order.'],
  avoid: ['Only single numbers change. The plain segment tree is simpler.', 'All changes come first, and then all questions. Then a list of differences and one pass is enough.'],
  optimized: 'There is no separate version. Putting off work is the improvement: without the notes, a change would take O(n).',
}
