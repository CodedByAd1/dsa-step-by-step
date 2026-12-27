import type { About } from '../../engine/types.ts'

export const about: About = {
  idea: 'If the same letter comes many times in a row, write it once, with a number in front.',
  picture: 'You read a knitting pattern to a friend. You do not say “white, white, white, white, red”. You say “four white, one red”. Your friend can still knit exactly the same row.',
  how: [
    'Read the first letter and begin to count.',
    'As long as the next letter is the same, count on.',
    'When another letter comes, write the count and the letter, and begin a new run.',
    'To read it back, write each letter as often as its number says.',
  ],
  cost: [
    { name: 'Time', value: 'O(n)', why: 'Each letter is read once, for writing and for reading back.' },
    { name: 'Space', value: 'O(1)', why: 'Only the letter and its count are kept. The result can be written out at once.' },
    { name: 'Worst size', value: 'twice the text', why: 'If no letter repeats, each one gets a 1 in front of it.' },
  ],
  use: ['Simple pictures with large areas of one colour, such as fax pages and icons.', 'After the Burrows-Wheeler transform, which brings equal letters together.'],
  avoid: ['Normal text in a language. Letters rarely come more than twice in a row, so the result is longer than the text.'],
  optimized: 'There is no separate version. Real programs only write a count where a run is long enough to save something.',
}
