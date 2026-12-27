import type { About } from '../../engine/types.ts'

export const about: About = {
  idea: 'Each point cuts the plane into four quarters. A search looks only into quarters it needs.',
  picture: 'You look for a street on a folded map. First you decide: top or bottom, left or right? Then you unfold only that quarter, and ask the same question again.',
  how: [
    'The first point is the root. It cuts the plane into top left, top right, bottom left and bottom right.',
    'A new point goes into the quarter where it lies. If there is a point already, ask it the same question, until a quarter is free.',
    'To find all points in a window, begin at the root and check its point.',
    'Go on only into quarters that the window reaches. All others are skipped with everything in them.',
  ],
  cost: [
    { name: 'Inserting', value: 'O(log n), at worst O(n)', why: 'One step per level. If the points arrive in a bad order, such as along a line, the tree becomes a chain.' },
    { name: 'Searching a window', value: 'O(√n + k), at worst O(n)', why: 'In a well-balanced tree, the border of the window crosses about √n quarters. The k points inside are listed too.' },
    { name: 'Space', value: 'O(n)', why: 'One node for each point, with four links.' },
  ],
  use: ['Points on a map, to which new ones are added all the time.', 'Games: which figures are close enough to meet?'],
  avoid: ['More than two or three directions. With 10 of them, each node would have 1024 children. A K-D tree always has two.', 'Points that must be removed often. The points below have to be inserted again.'],
  optimized: 'There is no separate version. If all points are known, insert them in random order. That makes a long chain very unlikely.',
}
