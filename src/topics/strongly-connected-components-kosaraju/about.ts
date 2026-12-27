import type { About } from '../../engine/types.ts'

export const about: About = {
  idea: 'With one-way edges, find the groups in which everybody can reach everybody, with two searches.',
  picture: 'A town has only one-way streets. Two places belong together if you can drive from one to the other and also back. If you turn all signs round, these groups stay the same, but the ways between the groups are now blocked.',
  how: [
    'Do a depth-first search over the whole graph, and note each node when it is finished.',
    'Turn all edges round.',
    'Take the nodes in reverse order: the last finished one first.',
    'Search from each node that has no group yet. Everything new it reaches forms one group.',
  ],
  cost: [
    { name: 'Time', value: 'O(V + E)', why: 'V is the number of nodes and E the number of edges. Two searches, and one pass to turn the edges round.' },
    { name: 'Space', value: 'O(V + E)', why: 'The turned graph needs as much room as the first one.' },
  ],
  use: [
    'You want to find groups of web pages, or parts of a program that all call each other.',
    'You want a method that is easy to remember and to explain.',
  ],
  avoid: [
    'Memory is short. Tarjan’s algorithm needs one search and no turned graph.',
    'Edges go both ways. Then simple connected components are enough.',
  ],
  optimized: 'The optimized idea is Tarjan’s algorithm. It finds the same groups in a single search, and has a page of its own where you can compare the two.',
}
