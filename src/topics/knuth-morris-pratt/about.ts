import type { About } from '../../engine/types.ts'

export const about: About = {
  idea: 'When a letter differs, use what already matched to move the word further, and never go back in the text.',
  picture: 'You wait for the tune “la la do” on the radio. You hear “la la la”. You do not start from zero: the last two notes “la la” can already be the beginning of the tune, so you only wait for “do”.',
  how: [
    'First study the word. For each letter, count how many letters at the end so far are also the beginning of the word.',
    'Go through the text and count how many letters match.',
    'If the next letter differs, the table says how many of the matched letters can be kept. Move the word so that these stand below the text again.',
    'When all letters match, the word is found. Look into the table once more to go on.',
  ],
  cost: [
    { name: 'Time', value: 'O(n + m)', why: 'The place in the text never moves back, and each mismatch gives up at least one matched letter. So there are at most 2n comparisons.' },
    { name: 'Space', value: 'O(m)', why: 'The table has one number for each letter of the word.' },
  ],
  use: ['Texts with many repeats, such as DNA or bits.', 'Data that arrives as a stream, because nothing has to be read twice.'],
  avoid: ['Normal text with a long word. Boyer-Moore can skip most letters there.'],
  optimized: 'There is no separate version. It already looks at each letter of the text at most twice.',
}
