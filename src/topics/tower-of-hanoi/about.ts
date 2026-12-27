import type { About } from '../../engine/types.ts'

export const about: About = {
  idea: 'Move a tower of discs to another peg, one disc at a time, and never a larger disc onto a smaller one.',
  picture: 'A manager has to move a tower of 5 discs. They ask a helper to move the top 4 out of the way, move the largest disc alone, and ask the helper to put the 4 back on top. The helper does the same with 3. Nobody has to see the whole plan.',
  how: [
    'To move k discs, the largest one must get free. So first bring the k − 1 smaller ones to the spare peg.',
    'Move the largest disc to its goal. It never has to move again.',
    'Bring the k − 1 smaller discs from the spare peg on top of it.',
    'The first and the last part are the same problem with one disc fewer. With no disc left, there is nothing to do.',
  ],
  cost: [
    { name: 'Time', value: 'O(2ⁿ)', why: 'Exactly 2ⁿ − 1 moves. No method can do it with fewer.' },
    { name: 'Space', value: 'O(n)', why: 'At most n calls with a disc to move wait on the call stack.' },
  ],
  use: ['Learning recursion: a hard puzzle solved in three lines.', 'A pattern for changing backup discs, called the Tower of Hanoi scheme.'],
  avoid: ['There are many discs. The number of moves doubles with each one, so 30 discs already need more than a billion moves.'],
  optimized: 'There is no separate version. All 2ⁿ − 1 moves are needed, so no program can be much faster. Loops without recursion exist, but they are harder to understand.',
}
