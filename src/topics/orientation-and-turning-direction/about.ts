import type { About } from '../../engine/types.ts'

export const about: About = {
  idea: 'One short calculation tells whether three points make a left turn, a right turn or none.',
  picture: 'You walk from the bus stop to the bakery and then on to your college. At the bakery you turn left, turn right, or go straight on. The calculation finds this out from the map alone.',
  how: [
    'Take the way from A to B, and the way from A to C, each as “so far right, so far up”.',
    'Multiply crosswise: right of the first by up of the second, and up of the first by right of the second.',
    'Subtract the second product from the first. This number is called the cross product.',
    'Above 0 means a left turn, below 0 a right turn, and exactly 0 means that all three points lie on one line.',
    'Without its sign, the number is twice the area of the triangle A, B, C.',
  ],
  cost: [
    { name: 'Time', value: 'O(1)', why: 'Two multiplications and five subtractions, for any points.' },
    { name: 'Space', value: 'O(1)', why: 'Only a few numbers are kept.' },
  ],
  use: ['Almost every algorithm about points and lines: convex hulls, crossing lines, triangles.', 'Asking on which side of a road a house stands.', 'Finding the area of a shape from its corners.'],
  avoid: ['Points with rounded decimal numbers that lie almost on one line. The result may then have the wrong sign. With whole numbers it is always exact.', 'Questions about the angle itself. The sign only tells left or right.'],
  optimized: 'There is no faster way. Just avoid slopes and angles: they need a division, and an upright line would divide by 0.',
}
