import type { About } from '../../engine/types.ts'

export const about: About = {
  idea: 'Count the fewest letters to add, remove or replace to turn one word into another.',
  picture: 'You type “recieve” and the phone offers “receive”. It looks for real words that are only a few changes away from what you typed. The number of changes is the edit distance, also called the Levenshtein distance.',
  how: [
    'Draw a table with one word down the side and the other across the top. Each cell answers the question for the letters up to that point.',
    'Turning a word into nothing means removing every letter. Making a word from nothing means adding every letter. This fills the first column and the first row.',
    'If the two letters match, copy the cell on the diagonal. No change is needed.',
    'If they differ, take the smallest of three neighbours and add 1. The diagonal means replace, above means remove, and left means add.',
    'The last cell is the answer. Walk back from it to see the changes.',
  ],
  cost: [
    { name: 'Time', value: 'O(m × n)', why: 'One small step for each cell, where m and n are the word lengths.' },
    { name: 'Space', value: 'O(m × n)', why: 'The whole table is kept, so that we can walk back through it.' },
  ],
  use: ['Spell checking and search boxes that forgive typing mistakes.', 'Comparing DNA, where letters are changed, added or lost.'],
  avoid: ['Two swapped letters should count as one change. Here they count as two.', 'Very long texts. Comparing them line by line is faster.'],
  optimized: 'Keeps one row instead of the whole table, so the extra space drops to O(min(m, n)). It returns only the number of changes.',
}
