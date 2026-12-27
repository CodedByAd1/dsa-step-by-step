import type { About } from '../../engine/types.ts'

export const about: About = {
  idea: 'Join all nodes with the least total length. In each round, every group chooses its shortest edge outwards, and all of them are added at once.',
  picture: 'Many villages want to be joined by roads. Every village builds the shortest road to another one, all in the same summer. Joined villages then act as one, and build again next summer.',
  how: [
    'Let every node be a group of its own.',
    'For each group, find the shortest edge that leads out of it.',
    'Add all these edges at once, and join the groups at their ends.',
    'Repeat until one group is left. Each round at least halves the number of groups.',
  ],
  cost: [
    { name: 'Time', value: 'O(E log V)', why: 'V is the number of nodes and E the number of edges. There are at most log₂ V rounds, and each one looks at all edges.' },
    { name: 'Space', value: 'O(V)', why: 'A group and a chosen edge for each node.' },
  ],
  use: [
    'You want to join all places with as little cable, pipe or road as possible.',
    'Many computers or processors work together. Every group can search on its own.',
  ],
  avoid: [
    'Edges of equal length without a fixed rule for choosing. Two groups could then choose edges that close a cycle.',
  ],
  optimized: 'The program is written to be easy to read. With disjoint sets for the groups, joining gets faster and every round really takes only O(E).',
}
