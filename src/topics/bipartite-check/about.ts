import type { About } from '../../engine/types.ts'

export const about: About = {
  idea: 'Try to split the nodes into two sides, so that every edge goes from one side to the other.',
  picture: 'You seat guests at two tables. People who do not get along must sit apart. Seat one person, then everybody they dislike at the other table, and so on. If two enemies end up at one table, it cannot be done.',
  how: [
    'Colour the first node blue.',
    'Give all its neighbours the other colour, then their neighbours the first one again.',
    'If an edge joins two nodes of the same colour, the graph is not bipartite.',
    'If all edges are fine, the two colours are the two sides.',
  ],
  cost: [
    { name: 'Time', value: 'O(V + E)', why: 'V is the number of nodes and E the number of edges. It is one breadth-first search.' },
    { name: 'Space', value: 'O(V)', why: 'A colour for each node, and the queue.' },
  ],
  use: [
    'You want to match two groups, such as students and projects. The graph has to be bipartite for that.',
    'You want to know whether a graph has a cycle with an odd number of edges. It has one exactly when this check fails.',
  ],
  avoid: [
    'You need three or more colours. That problem is far harder, and no fast method is known.',
  ],
  optimized: 'One search is already the best possible. Each edge has to be looked at once, because any of them could break the rule.',
}
