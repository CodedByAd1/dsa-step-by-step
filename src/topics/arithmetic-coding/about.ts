import type { About } from '../../engine/types.ts'

export const about: About = {
  idea: 'Turn a whole text into one number between 0 and 1. Common letters make it only a little longer.',
  picture: 'Think of a street with houses, where each letter owns a part. Your first letter tells you which part to enter. Inside it is a smaller street with the same order of letters, and your second letter tells you where to turn next. The exact spot where you stop names the whole text.',
  how: [
    'Split the line from 0 to 1 into parts, one for each letter. A letter that comes often gets a large part.',
    'For the first letter, keep only its part of the line.',
    'Split that part in the same way, and keep the piece of the next letter. Go on like this.',
    'At the end, any number in the last piece stands for the text. Choose a short one.',
  ],
  cost: [
    { name: 'Time', value: 'O(n)', why: 'Two short calculations for each letter.' },
    { name: 'Space', value: 'O(k)', why: 'One part for each of the k different letters.' },
  ],
  use: ['JPEG 2000 pictures and modern video, such as H.264.', 'Texts where one letter is very common. Huffman coding must spend at least one bit on it, this method can spend less.'],
  avoid: ['Speed matters more than size. Huffman coding is simpler and faster.', 'You have to jump into the middle of the data. It can only be read from the beginning.'],
  optimized: 'There is no separate version here. Real programs work with whole numbers and write out digits as soon as they are certain, so texts of any length fit.',
}
