import type { About } from '../../engine/types.ts'

export const about: About = {
  idea: 'Take the farthest point of each side as a corner, and forget all points in the triangle.',
  picture: 'You plan a fence around some trees. First you put up a post at the far left and the far right. Then you add a post at the farthest tree, and all trees in between are safely inside.',
  how: [
    'The leftmost and the rightmost point are corners. The line between them parts the others into two groups.',
    'For one group, find the point that is farthest from the line. It is a corner too.',
    'It makes a triangle with the line. All points in this triangle cannot be corners, so forget them.',
    'What is left lies outside of the two new sides. Do the same for each of them.',
    'If no point lies outside of a side, this side belongs to the hull.',
  ],
  cost: [
    { name: 'Usual time', value: 'O(n log n)', why: 'As in Quicksort, the groups get smaller quickly. Often most points fall into the first triangles.' },
    { name: 'Worst case', value: 'O(n²)', why: 'If each farthest point leaves all others on the same side, a round removes only one point.' },
    { name: 'Space', value: 'O(n)', why: 'The groups of points that are still outside.' },
  ],
  use: ['Many points of which most lie far inside.', 'Points in space. The well-known program Qhull works this way.'],
  avoid: ['When a guaranteed time matters. Graham scan never needs more than O(n log n).'],
  optimized: 'There is no separate version. To save memory, the points can be moved within one array, just as in Quicksort, so that no new lists are needed.',
}
