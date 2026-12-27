import type { About } from '../../engine/types.ts'

export const about: About = {
  idea: 'Prepare a table that knows the answer for every letter. Then read the text once, without going back.',
  picture: 'Think of a board game. You stand on field 0. Each letter you draw tells you to which field you go, and a card on each field lists all the moves. When you reach the last field, the word is complete.',
  how: [
    'The state is the number of letters of the word that match at the moment.',
    'For every state and every letter, find the longest beginning of the word that fits at the end. Its length is the next state.',
    'Start in state 0. For each letter of the text, look up the next state.',
    'Whenever the last state is reached, the word ends at this letter.',
  ],
  cost: [
    { name: 'Searching', value: 'O(n)', why: 'One look into the table for each letter of the text. Nothing is ever compared twice.' },
    { name: 'Preparing', value: 'O(m³ × k)', why: 'For m states and k letters, the simple way tries up to m sizes and compares up to m letters each time.' },
    { name: 'Preparing, optimized', value: 'O(m × k)', why: 'Each row is a copy of an earlier row with one change.' },
    { name: 'Space', value: 'O(m × k)', why: 'The table has one entry for each state and letter.' },
  ],
  use: ['Searching for the same word in many texts, or in a stream that cannot be read twice.', 'Regular expressions, which are turned into the same kind of table.'],
  avoid: ['The alphabet is huge, or the word is used only once. Then Knuth-Morris-Pratt needs a much smaller table.'],
  optimized: 'Builds the table faster. If the next letter does not fit, we would be in the same place as without the first letter, and that row is already filled in.',
}
