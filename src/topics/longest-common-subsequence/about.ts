import type { About } from '../../engine/types.ts'

export const about: About = {
  idea: 'Find the longest set of letters that appears in both words in the same order, even with gaps.',
  picture: 'Two friends list the stations they passed on different trains. The longest common subsequence is the longest list of stations that both passed in the same order. Tools that show changes between two files work this way.',
  how: [
    'Draw a table with one word down the side and the other across the top. Each cell answers the question for the letters up to that point.',
    'If the two letters match, add 1 to the cell on the diagonal.',
    'If they differ, copy the larger of the cell above and the cell on the left.',
    'The last cell holds the length. Follow the arrows back from it to read the letters.',
  ],
  cost: [
    { name: 'Time', value: 'O(m × n)', why: 'One small step for each cell, where m and n are the word lengths.' },
    { name: 'Space', value: 'O(m × n)', why: 'The whole table is kept so that we can walk back through it.' },
    { name: 'Trying every subsequence', value: 'O(2ᵐ × n)', why: 'This is what the table saves you from.' },
  ],
  use: ['Comparing two versions of a file.', 'Comparing DNA sequences.'],
  avoid: ['The shared letters must be next to each other. That is the longest common substring, a different problem.'],
  optimized: 'Keeps one row of the table instead of all of it, so the extra space drops to O(min(m, n)). It returns only the length, because the letters cannot be traced back from one row.',
}
