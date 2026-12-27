import type { About } from '../../engine/types.ts'

export const about: About = {
  idea: 'A graph is a set of things and the links between them. These are the words for talking about graphs.',
  picture: 'Look at a map of cities and roads. The cities are the nodes, the roads are the edges, and the number on a road sign is the weight.',
  how: [
    'Nodes are the things. Edges join two of them.',
    'Two nodes with an edge between them are neighbours. The number of edges at a node is its degree.',
    'A path is a walk without repeats. A cycle is a walk back to its beginning.',
    'A graph is connected if there is a path between any two nodes.',
    'Edges may have a direction, a weight, or both. A multigraph may have several edges between the same two nodes.',
  ],
  cost: [
    { name: 'Most edges, simple graph', value: 'V(V − 1) / 2', why: 'Each of the V nodes can be joined to V − 1 others, and every edge is counted from both ends.' },
    { name: 'Sum of all degrees', value: '2E', why: 'Each edge adds 1 to the degree at each of its two ends.' },
  ],
  use: [
    'Things have links to each other: roads, web pages, friends, tasks that wait for other tasks.',
    'The question is about reaching, ordering, joining or the shortest way.',
  ],
  avoid: [
    'The links form a simple line or a family tree. A list or a tree is easier to handle.',
  ],
  optimized: 'There is nothing to speed up here. The program checks each term straight from its definition, so that you can read what it means.',
}
