import type { About } from '../../engine/types.ts'

export const about: About = {
  idea: 'Join all nodes with the least total length. Go through the edges from short to long, and take each one that does not close a cycle.',
  picture: 'Lay out all your cables, sorted by length. Take the shortest first. Skip a cable if its two houses already have a connection.',
  how: [
    'Sort all edges by length.',
    'Let every node be a group of its own.',
    'Take the next edge. If its ends are in different groups, add it and join the two groups.',
    'If both ends are in the same group, skip it. It would close a cycle.',
    'Stop when only one group is left.',
  ],
  cost: [
    { name: 'Time', value: 'O(E log E)', why: 'Sorting the E edges takes the most time. Finding and joining groups is almost free.' },
    { name: 'Space', value: 'O(V + E)', why: 'The sorted edges, and a group for each node.' },
  ],
  use: [
    'You want to join all places with as little cable, pipe or road as possible.',
    'The graph has few edges, or they are already sorted.',
    'You want to split points into clusters: stop early, when the wished number of groups is left.',
  ],
  avoid: [
    'Nearly every pair of nodes is joined. Prim’s algorithm does not have to sort all those edges.',
  ],
  optimized: 'The groups are kept as disjoint sets with shortened ways, so asking for a group takes almost constant time. They have a page of their own.',
}
