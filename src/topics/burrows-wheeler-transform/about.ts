import type { About } from '../../engine/types.ts'

export const about: About = {
  idea: 'Mix the letters of a text so that equal ones come together, in a way that can be undone.',
  picture: 'In English text, “he” often has a T in front of it. If you sort all the places where “he” begins, the letters in front of them form a long row of Ts. The transform does this for every letter at once.',
  how: [
    'Put an end mark behind the text, and write down every rotation of it, one in each row.',
    'Sort the rows.',
    'Read the last letter of each row from top to bottom. That is the result.',
    'To undo it, sort the result to get the first column. Then jump: each last letter stands right before the first letter of its row.',
  ],
  cost: [
    { name: 'Time', value: 'O(n² log n)', why: 'Sorting n rows, where comparing two rows can take n letters.' },
    { name: 'Time, optimized', value: 'O(n log² n)', why: 'Only the starting places are sorted, first by 1 letter, then by 2, 4, 8 and so on.' },
    { name: 'Undoing it', value: 'O(n)', why: 'With counting sort for the letters. Then one jump for each letter.' },
    { name: 'Space', value: 'O(n²)', why: 'For all the rows. The optimized version needs only O(n).' },
  ],
  use: ['The program bzip2, before run-length and Huffman coding.', 'Searching in very long texts, such as DNA.'],
  avoid: ['On its own it saves nothing. The result has the same letters, only in a better order for the next step.'],
  optimized: 'Does not copy the text n times. It sorts the numbers of the starting places instead, in the same way as a suffix array.',
}
