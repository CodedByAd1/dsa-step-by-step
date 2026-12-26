import type { About } from '../../engine/types.ts'

export const about: About = {
  idea: 'Split points in half by x, then by y, then by x again, so that whole areas can be skipped in a search.',
  picture: 'You are looking for the nearest tea stall on a map. If you already know one 200 m away and the river is 500 m away, you can ignore everything across the river without checking it.',
  how: [
    'Sort the points by x and split at the middle one. That point becomes the root.',
    'Split each half by y in the same way, then by x again, and so on. In three dimensions the order is x, y, z.',
    'To find the nearest point, walk down to the side where the target is and remember the closest point so far.',
    'On the way back up, look across a splitting line only if it is closer than the best point found.',
  ],
  cost: [
    { name: 'Build', value: 'O(n log² n)', why: 'The readable version sorts at every level. Finding the middle without sorting gives O(n log n).' },
    { name: 'Nearest point, average', value: 'O(log n)', why: 'Most parts are skipped when points are spread out and there are few dimensions.' },
    { name: 'Nearest point, worst', value: 'O(n)', why: 'If the target is about equally far from many points, little can be skipped.' },
    { name: 'Space', value: 'O(n)', why: 'One node for each point.' },
  ],
  use: ['Finding the closest place on a map, or the closest colour in a palette.', 'The points have 2 or 3 coordinates and rarely change.'],
  avoid: ['The points have many coordinates, about 20 or more. Almost nothing gets skipped, so checking every point is just as fast.', 'Points are added and removed all the time, because the tree becomes unbalanced.'],
  optimized: 'The C++ version finds each middle point without sorting, keeps the tree inside the array itself, and compares squared distances. Python’s standard library cannot find a middle element without sorting, so only the readable version is shown for it.',
}
