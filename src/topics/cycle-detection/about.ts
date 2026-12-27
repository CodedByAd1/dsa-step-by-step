import type { About } from '../../engine/types.ts'

export const about: About = {
  idea: 'Find out whether you can walk through a graph and come back to where you began, without using an edge twice.',
  picture: 'You explore a park and leave a mark at every crossing. If you come to a marked crossing along a new way, you have walked in a circle.',
  how: [
    'Do a depth-first search and mark every node you visit.',
    'Edges both ways: if a new edge leads to a marked node, there is a cycle. The edge you just came by does not count.',
    'Edges one way: a marked node is not enough. It must also be on the path that brought you here.',
    'If every node is finished without such a meeting, there is no cycle.',
  ],
  cost: [
    { name: 'Time', value: 'O(V + E)', why: 'V is the number of nodes and E the number of edges. It is one depth-first search. If edges go both ways, it even stops after at most V edges.' },
    { name: 'Space', value: 'O(V)', why: 'The marks and the path.' },
  ],
  use: [
    'You want to know if tasks wait for each other in a circle, or if a program is stuck in a deadlock.',
    'You need to be sure that a graph is a tree.',
  ],
  avoid: [
    'You look for the shortest cycle, or for all cycles. That needs other methods.',
  ],
  optimized: 'The search stops at the first cycle, so there is nothing to gain. For edges that are added one at a time, disjoint sets find the first cycle at once.',
}
