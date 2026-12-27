import type { About } from '../../engine/types.ts'

export const about: About = {
  idea: 'Visit the points in order around a corner, and take back every corner that bends inwards.',
  picture: 'Hammer nails into a board and put a rubber band around all of them. It touches only the outer nails. This shape is called the convex hull.',
  how: [
    'Begin with the lowest point. It is a corner of the hull for sure.',
    'Sort all other points by the angle under which this point sees them.',
    'Go through them in this order, and put each one on a stack.',
    'Before that, look at the last two points on the stack and the new one. If they do not turn left, the last point lies inside or on a straight side, so take it off. Repeat this.',
    'After the last point, the stack holds the corners, in order around the hull.',
  ],
  cost: [
    { name: 'Time', value: 'O(n log n)', why: 'The sorting. After that, each point is put on the stack once and taken off at most once.' },
    { name: 'Space', value: 'O(n)', why: 'The sorted points and the stack.' },
  ],
  use: ['Finding the outline of a group of points, for example of a herd with GPS collars.', 'Collision checks in games: the hull is much simpler than the real shape.', 'When a guaranteed time matters.'],
  avoid: ['Very few corners among many points. Jarvis march or Quickhull may be faster.', 'Points in space. The idea with the angle works only in the plane.'],
  optimized: 'This version is called Andrew’s monotone chain. It sorts by x and not by angle, and builds the lower and the upper half with the same loop. That is simpler, faster and has no special first point.',
}
