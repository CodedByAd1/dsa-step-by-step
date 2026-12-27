import type { About } from '../../engine/types.ts'

export const about: About = {
  idea: 'Move a knight over the whole board, so that it stands on every field exactly once.',
  picture: 'A postman visits houses that are hard to reach. The wise one goes first to the house that has only one road left, because later there may be none.',
  how: [
    'Start on any field and mark it.',
    'Look at all free fields that the knight can reach.',
    'For each of them, count how many ways go on from there.',
    'Go to the field with the fewest ways on. This is the rule of Warnsdorff, from 1823.',
    'If the knight is stuck too early, take moves back and try the next field.',
  ],
  cost: [
    { name: 'With the rule', value: 'about O(n²)', why: 'The knight almost never gets stuck, so there is little more than one move for each of the n² fields.' },
    { name: 'Without it', value: 'O(8 to the power n²)', why: 'Up to 8 choices for each field. Even on a board with 8 rows this can take millions of moves.' },
    { name: 'Space', value: 'O(n²)', why: 'A number for each field.' },
  ],
  use: ['Learning how a good order of choices saves almost all the work of backtracking.', 'As an example of a Hamiltonian path, which is hard to find in other graphs.'],
  avoid: ['Boards with 3 or 4 rows. There is no tour, and with 5 or 7 rows only from fields of the corner’s colour.'],
  optimized: 'There is no separate version. The rule is the improvement. Where two fields are equally good, the order decides, and the animation uses one that never gets stuck.',
}
