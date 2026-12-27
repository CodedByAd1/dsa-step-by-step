import type { About } from '../../engine/types.ts'

export const about: About = {
  idea: 'Cut the map into upright strips, then find the strip and the place in it by binary search.',
  picture: 'A library sorts its books by shelf, and on each shelf by height. To find the place for a book, you first choose the shelf, and then only look at the books on it.',
  how: [
    'Prepare the map once: draw an upright line through the end of every line. This cuts the map into strips, or slabs.',
    'In a strip, no line begins or ends, and none cross. So sort the lines of each strip from bottom to top.',
    'To locate a point, find its strip with a binary search over the borders.',
    'Then find the point between the lines of the strip with a second binary search. The turning direction tells whether the point is above or below a line.',
    'The lines just below and just above the point tell which region it is in.',
  ],
  cost: [
    { name: 'A question', value: 'O(log n)', why: 'Two binary searches, one over the strips and one over the lines in a strip.' },
    { name: 'Preparing', value: 'O(n² log n)', why: 'Up to 2n strips, and the lines of each one are sorted.' },
    { name: 'Space', value: 'O(n²)', why: 'A long line is stored in every strip that it passes through.' },
  ],
  use: ['A map that does not change, and very many questions: “in which district is this phone?”', 'Clicking on a region in a drawing program.'],
  avoid: ['Large maps with long lines. A trapezoidal map gives the same speed with only O(n) memory.', 'A single question. Checking each region with point in polygon is enough.'],
  optimized: 'There is no separate version. A trapezoidal map draws its upright lines only up to the next line above and below. It is built by adding the lines in random order, and needs O(n) space and about O(log n) for a question.',
}
