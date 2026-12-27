import type { About } from '../../engine/types.ts'

export const about: About = {
  idea: 'A recursive program has a recursive running time. Unroll it until you see a formula.',
  picture: 'You ask how many people stand in front of you. The person before you says “one more than for me”, and asks the next one. Follow the row to the front, and you can say the number at once.',
  how: [
    'Write down the time T(n) with the time of the smaller calls. For merge sort this is T(n) = 2T(n/2) + n.',
    'Iteration: replace the smaller T by the same rule, again and again. After a few lines you see a pattern.',
    'Stop when only T(1) is left. This tells you the number of rounds.',
    'Add up everything. The result is a formula without T.',
    'Substitution: guess a formula, and suppose that it is right for smaller inputs. Put it into the rule.',
    'If the same formula comes out for n, the guess was right. This is a proof by induction.',
  ],
  cost: [
    { name: 'T(n) = T(n/2) + 1', value: 'O(log n)', why: 'Binary search: one step for each halving.' },
    { name: 'T(n) = 2T(n/2) + n', value: 'O(n log n)', why: 'Merge sort: n steps in each of log n rounds.' },
    { name: 'T(n) = T(n - 1) + n', value: 'O(n²)', why: 'Quick sort with bad luck: n + (n - 1) + … + 1 steps.' },
    { name: 'T(n) = 2T(n - 1) + 1', value: 'O(2ⁿ)', why: 'Tower of Hanoi: each disc doubles the work.' },
  ],
  use: ['Finding the running time of any recursive method.', 'Proving that a guess is really right, and not only close.'],
  avoid: ['The rule has the form aT(n/b) + n^k. Then the Master theorem gives the answer at once.', 'Dropping constants in the middle of a proof by substitution. The formula must come out exactly.'],
  optimized: 'There is no optimized version. The code follows the rules step by step, and compares the results with the formulas.',
}
