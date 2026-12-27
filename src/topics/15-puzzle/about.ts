import type { About } from '../../engine/types.ts'

export const about: About = {
  idea: 'Slide numbered tiles into order with the fewest moves, always going on with the most promising board.',
  picture: 'You look for the way out of a large building. At each step you estimate for all open doors how far the exit still is, and go through the one where the way so far plus the estimate is shortest.',
  how: [
    'From each board, up to four tiles can slide into the gap. Each slide gives a new board.',
    'The cost of a board is the number of moves so far, plus the number of tiles that are not in place. Each of those needs at least one more move.',
    'Always go on with the open board that has the smallest cost.',
    'When all tiles are in place, no open board has a smaller cost, so there is no shorter solution.',
  ],
  cost: [
    { name: 'Time and space', value: 'grows very fast', why: 'There are about 10 million million solvable boards, and the hardest need 80 moves. Every open board is kept in memory.' },
    { name: 'One step', value: 'O(log k)', why: 'The k open boards lie in a heap, which gives out the one with the smallest cost.' },
  ],
  use: ['Learning branch and bound on something you can touch.', 'As a test for estimates: the better the estimate, the smaller the tree.'],
  avoid: ['Boards that are far from the goal, with this simple estimate. Use the optimized version.', 'Half of all boards. They can never be solved, which a short check shows.'],
  optimized: 'Counts for each tile how many rows and columns it is away from its goal, which is a much better estimate. It also keeps only one way in memory, and searches again with a higher limit if that was not enough.',
}
