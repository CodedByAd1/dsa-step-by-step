import type { About } from '../../engine/types.ts'

export const about: About = {
  idea: 'Cut a picture into four parts, again and again, until each part has only one colour.',
  picture: 'You describe a flag on the phone. You do not list every thread. You say “the whole left half is green”, and go into detail only where the colours change.',
  how: [
    'Look at the whole square. If all of its pixels have the same colour, keep it as one block.',
    'If not, cut it into four equal parts, and do the same with each of them.',
    'The blocks are the leaves of a tree in which every other node has four children.',
    'To read one pixel, go down the tree: top or bottom, left or right?',
  ],
  cost: [
    { name: 'Building', value: 'O(n²)', why: 'A picture of n × n pixels. Each pixel is read once, if four equal blocks are put together on the way up.' },
    { name: 'Reading a pixel', value: 'O(log n)', why: 'Each step halves the side of the square.' },
    { name: 'Space', value: 'O(number of blocks)', why: 'Few blocks for pictures with large areas of one colour. At worst, one for each pixel.' },
  ],
  use: ['Pictures and maps with large areas of one colour.', 'Joining, turning or comparing such pictures without unpacking them.'],
  avoid: ['Photographs, in which almost every pixel is different. The tree would be larger than the picture.'],
  optimized: 'There is no separate version. The program already works from the pixels upwards. Checking each square for one colour first, as the animation does for clarity, would read every pixel log n times.',
}
