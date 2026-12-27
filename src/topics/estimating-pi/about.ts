import type { About } from '../../engine/types.ts'

export const about: About = {
  idea: 'Throw darts at a square, and count how many land in the circle. Their share tells you pi.',
  picture: 'It rains on a square yard with a quarter circle painted on it. After a while, count the drops. The larger the painted part, the more drops hit it. So the drops measure its area for you.',
  how: [
    'Take a square with sides of length 1, and draw a quarter of a circle with radius 1 into it. Its area is pi / 4.',
    'Choose a random place in the square: two random numbers x and y from 0 to 1.',
    'The place is inside the circle if x² + y² is less than or equal to 1.',
    'Do this n times. The share of places inside comes close to the area pi / 4.',
    'So 4 times this share is a guess for pi.',
  ],
  cost: [
    { name: 'Time', value: 'O(n)', why: 'Each dart takes the same few steps.' },
    { name: 'Space', value: 'O(1)', why: 'Only the count is kept, not the darts.' },
    { name: 'Typical error', value: 'about 1.6 / √n', why: 'For half the error you need four times as many darts, and for a tenth of it 100 times as many.' },
  ],
  use: ['Finding areas and volumes of shapes that no formula describes.', 'Weather, prices and queues: play the future many times with random numbers, and look at the average.'],
  avoid: ['Pi itself. Exact formulas give millions of digits in a second. Here it only shows the idea.', 'You need many correct digits. The error shrinks very slowly.'],
  optimized: 'There is no separate version. The method always needs about 100 times the darts for one more digit.',
}
