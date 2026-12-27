import type { About } from '../../engine/types.ts'

export const about: About = {
  idea: 'Find the weak spots of a network: the nodes and the edges whose loss would split it into pieces.',
  picture: 'Some villages hang on one single bridge. If it breaks, they are cut off. Villages with a second road are safe. The method checks for each road whether there is another way round.',
  how: [
    'Do a depth-first search and number the nodes in the order of the visits.',
    'Remember for each node how far back it can get by another way. That is its low number.',
    'If the low number of v is larger than the number of u, the edge from u to v is a bridge.',
    'If it is at least as large, u is a cut node. The node where the search began is one only if two or more branches hang on it.',
  ],
  cost: [
    { name: 'Time', value: 'O(V + E)', why: 'V is the number of nodes and E the number of edges. It is one depth-first search. Removing each node in turn and searching again would take O(V(V + E)).' },
    { name: 'Space', value: 'O(V)', why: 'Two numbers for each node, and the way back.' },
  ],
  use: [
    'You plan a computer, road or power network and want to know what must not fail.',
    'You want to split a problem into parts that hang together only at single points.',
  ],
  avoid: [
    'Edges have a direction. This method is for edges that go both ways.',
  ],
  optimized: 'One search is the best possible, because every edge has to be seen. If two nodes may be joined twice, remember the edge you came by and not the node.',
}
