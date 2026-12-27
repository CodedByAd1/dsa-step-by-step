import type { About } from '../../engine/types.ts'

export const about: About = {
  idea: 'P is quick to solve. NP is quick to check. NP-hard is at least as hard as all of NP.',
  picture: 'A large jigsaw puzzle takes days to solve. But one look is enough to see that a finished puzzle is right. Are there puzzles that are always slow to solve, although they are quick to check? That is the question whether P and NP are the same.',
  how: [
    'All these problems ask for yes or no. “Quick” means polynomial time: n, n² or n³ steps, but not 2ⁿ.',
    'P holds the problems that can be solved quickly.',
    'NP holds the problems where a given answer for “yes” can be checked quickly. All of P is in NP, too.',
    'A problem is NP-hard if every problem in NP can be turned into it quickly. This is called a reduction.',
    'A problem is NP-complete if it is NP-hard and also in NP. These are the hardest problems in NP.',
    'If only one NP-complete problem could be solved quickly, all of NP could be. Then P and NP would be the same.',
  ],
  cost: [
    { name: 'Checking an answer (Subset sum)', value: 'O(n)', why: 'Add the chosen numbers once, and compare the sum.' },
    { name: 'Solving by trying everything', value: 'O(2ⁿ)', why: 'Each number is taken or not. For 60 numbers these are more than a billion times a billion tries.' },
  ],
  use: ['You cannot find a quick method for a problem. If it is NP-hard, probably nobody can.', 'Then use a good but not perfect answer, small inputs, or branch and bound.'],
  avoid: ['“NP” does not mean “not polynomial”. It means that a computer which guesses right could solve it quickly.', 'NP-hard does not mean that every input is slow. Many real inputs are solved quickly.'],
  optimized: 'There is no optimized version. The code shows the difference on one example: Subset sum is quick to check, but solving it here means trying all groups of numbers.',
}
