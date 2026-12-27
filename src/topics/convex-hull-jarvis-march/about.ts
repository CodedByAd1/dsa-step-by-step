import type { About } from '../../engine/types.ts'

export const about: About = {
  idea: 'Wrap a string around the points, and look for the next corner again and again.',
  picture: 'You wrap a present. The paper goes from one corner to the next, always as tight as possible, until you are back where you began. So the method is also called gift wrapping.',
  how: [
    'Begin with the leftmost point. It is a corner of the hull for sure.',
    'To find the next corner, take any other point as the best one so far.',
    'Compare it with every point. If a point lies to the right of the string to the best one, it is the new best one.',
    'After all points were compared, nothing lies to the right any more. The best one is the next corner.',
    'Go on from there. When the next corner is the first one, the hull is closed.',
  ],
  cost: [
    { name: 'Time', value: 'O(n · h)', why: 'For each of the h corners, all n points are checked once.' },
    { name: 'Worst case', value: 'O(n²)', why: 'If all points lie on a circle, every point is a corner.' },
    { name: 'Space', value: 'O(h)', why: 'Only the corners are kept. Nothing is sorted.' },
  ],
  use: ['A hull with very few corners.', 'Points in space. There, the paper folds from edge to edge.', 'When a short and simple program matters.'],
  avoid: ['Many corners. Graham scan always needs only O(n log n).'],
  optimized: 'There is no separate version. Chan’s algorithm builds small hulls with Graham scan and wraps the paper around those. That takes O(n log h), which is the best possible time.',
}
