import type { About } from '../../engine/types.ts'

export const about: About = {
  idea: 'Find the closest pair of each half, then look only at a narrow strip in the middle.',
  picture: 'Two teachers each look for the two children standing closest together in their half of the yard. After that, they only need to look along the line between the halves.',
  how: [
    'Sort the points from left to right, and cut them into two halves.',
    'Find the closest pair of each half in the same way. For three points or fewer, just measure all pairs.',
    'Take the smaller distance of the two, and call it d.',
    'A closer pair must have one point in each half. So both points are less than d away from the border: they lie in a strip.',
    'Go through the strip from bottom to top. Measure a point only with those less than d above it. There are never more than a few.',
  ],
  cost: [
    { name: 'Time', value: 'O(n log² n)', why: 'About log n levels, and on each level the strips are sorted by height. The optimized version needs only O(n log n).' },
    { name: 'Checking all pairs', value: 'O(n²)', why: 'For 1000 points, that is almost 500 000 pairs.' },
    { name: 'Space', value: 'O(n)', why: 'The sorted points and the strip.' },
  ],
  use: ['Air traffic: which two planes are closest to each other?', 'Finding two entries in a data set that are almost the same.'],
  avoid: ['Only a few points. Measuring all pairs is simpler.', 'The nearest neighbour of one given point. A K-D tree answers that.'],
  optimized: 'Each call also returns its points sorted by height. Two such lists are merged in one pass, as in Merge sort. So the strip is in order already, and nothing is sorted again.',
}
