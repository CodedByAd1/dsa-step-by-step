import type { About } from '../../engine/types.ts'

export const about: About = {
  idea: 'Can the variables get values so that the whole formula becomes true?',
  picture: 'You plan a party. Anna comes only without Ben. Ben or Carl must bring the music. Can all wishes come true at once? Each wish is a clause, and each guest is a variable: here or not here.',
  how: [
    'A literal is a variable, such as A, or its opposite ¬A. A clause joins literals with “or”. The formula joins clauses with “and”.',
    'So the formula is true if every clause has at least one true literal. In 3-SAT, each clause has three literals.',
    'Give the first variable the value true, and look at the clauses.',
    'If a clause has only false literals, this is a dead end. Go back, and try the other value.',
    'If all clauses are true, the formula is satisfied. Otherwise go on with the next variable.',
  ],
  cost: [
    { name: 'Solving, worst case', value: 'O(2ⁿ · m)', why: 'n variables have 2ⁿ settings, and each step looks at m clauses. No method is known that is quick for every formula.' },
    { name: 'Checking given values', value: 'O(m)', why: 'Read each clause once. That is why SAT is in NP.' },
    { name: '2-SAT', value: 'O(n + m)', why: 'With only two literals in each clause, there is a quick method with strongly connected components.' },
  ],
  use: ['Planning, testing of computer chips, and solving puzzles such as Sudoku. Write the rules as clauses, and let a SAT solver work.', 'Showing that a problem is hard: SAT was the first problem that was proved to be NP-complete.'],
  avoid: ['The rules are about large numbers or sizes. Other methods fit better.', 'All clauses have two literals. Use the quick method for 2-SAT.'],
  optimized: 'The optimized version uses a rule by Davis, Putnam, Logemann and Loveland. If a clause has only one literal left, this literal must be true, so nothing has to be guessed. Often one such value forces the next one. Modern SAT solvers grew out of this idea.',
}
