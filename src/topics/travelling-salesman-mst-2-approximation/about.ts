import type { About } from '../../engine/types.ts'

export const about: About = {
  idea: 'Join the towns by a shortest tree, walk around it, and skip towns you know.',
  picture: 'You explore a cave by keeping one hand on the wall. So you walk through each passage twice, and see every room. Then you do it again, but dig straight to the next new room. That is never longer.',
  how: [
    'Find a minimum spanning tree: the shortest network of roads that joins all towns.',
    'Walk around this tree. Each road is used twice.',
    'Visit the towns in the order in which this walk reaches them first. This is the preorder of the tree.',
    'Go straight from each town to the next one. Straight ways are never longer than detours.',
    'The shortest tour is longer than the tree, because it becomes a tree without one of its roads. So our tour is less than twice the shortest one.',
  ],
  cost: [
    { name: 'Time', value: 'O(n²)', why: 'Prim\'s algorithm looks at each pair of towns once. The walk around the tree takes O(n).' },
    { name: 'Length of the tour', value: 'less than 2 × shortest', why: 'The walk around the tree is twice the tree, and the tree is shorter than any tour.' },
    { name: 'The shortest tour', value: 'O(2ⁿ · n²)', why: 'With the method of Held and Karp. For 50 towns this is hopeless.' },
  ],
  use: ['A quick first tour for hundreds of towns, which is then improved.', 'Drilling machines and robots that have to visit many places.'],
  avoid: ['Lengths where a detour can be shorter than the direct way. Then the limit of 2 is lost.', 'You need a better limit. Use the method of Christofides, which is at most 1.5 times the shortest tour.'],
  optimized: 'There is no separate version. For points in a plane, a tree in O(n log n) is possible with a Delaunay triangulation.',
}
