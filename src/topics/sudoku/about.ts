import type { About } from '../../engine/types.ts'

export const about: About = {
  idea: 'Fill in what is certain. When nothing is, guess, and take everything back if the guess was wrong.',
  picture: 'You solve a puzzle in pencil. When you are not sure, you put a small mark and guess. If you get into trouble later, you rub everything out up to that mark and try the other digit.',
  how: [
    'For each empty field, find the digits that are not yet in its row, its column or its block.',
    'Take the field with the fewest such digits. Often there is only one, and then it is certain.',
    'If there are more, try the first one and go on.',
    'If some field has no digit left, the last guess was wrong. Erase everything since then and try the next digit.',
  ],
  cost: [
    { name: 'Time', value: 'O(9 to the power e)', why: 'Up to 9 digits for each of the e empty fields. Choosing the field with the fewest digits makes real puzzles fast, with few or no wrong guesses.' },
    { name: 'Space', value: 'O(e)', why: 'One call for each field that was filled in.' },
  ],
  use: ['Solving sudokus and similar puzzles with rules.', 'Checking that a new puzzle has only one solution.'],
  avoid: ['Learning tricks for people. The computer needs none, because it does not mind guessing.'],
  optimized: 'Stores the used digits of each row, column and block as bits of a number. The digits that fit are then found with one calculation, and not by looking at 20 fields.',
}
