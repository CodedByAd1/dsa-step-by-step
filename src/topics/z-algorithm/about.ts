import type { About } from '../../engine/types.ts'

export const about: About = {
  idea: 'For each place, count how many letters from there on are the same as the beginning of the text.',
  picture: 'A song has a chorus that comes again and again. Once you know that lines 20 to 30 are the same as lines 1 to 11, you do not have to listen to them again. What you wrote down about line 5 also holds for line 24.',
  how: [
    'Put the word in front of the text, with a sign between them that is in neither.',
    'For each place, count how many letters are the same as at the very beginning.',
    'Remember the copy of the beginning that reaches furthest to the right. A place inside it has a twin in the beginning, and its number is already known.',
    'Only letters behind that copy have to be compared. Where the number is as large as the word, the word is found.',
  ],
  cost: [
    { name: 'Time', value: 'O(n + m)', why: 'Each equal comparison moves the right end further, and each place has at most one that differs.' },
    { name: 'Space', value: 'O(n + m)', why: 'One number for each letter of both.' },
  ],
  use: ['Finding a word, as an easier program than Knuth-Morris-Pratt.', 'Finding out whether a text is made of one part that repeats.'],
  avoid: ['The text is a stream or does not fit into memory. All the numbers are kept.'],
  optimized: 'There is no separate version. To save memory, the numbers for the text can be dropped as soon as they are used, because only those of the word are looked up.',
}
