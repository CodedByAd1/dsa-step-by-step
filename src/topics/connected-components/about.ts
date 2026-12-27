import type { About } from '../../engine/types.ts'

export const about: About = {
  idea: 'Split a graph into its separate parts. Inside a part, every node can reach every other one.',
  picture: 'Think of islands. Start at one house and paint every house you can walk to in blue. If a house is still unpainted, it is on another island, so begin again there with a new colour.',
  how: [
    'Take a node that has no number yet, and give it a new number.',
    'Search from there, and give the same number to everything you can reach.',
    'When nothing new is reached, that part is complete.',
    'Go on with the next node without a number.',
  ],
  cost: [
    { name: 'Time', value: 'O(V + E)', why: 'V is the number of nodes and E the number of edges. All searches together visit every node once and look at each edge twice.' },
    { name: 'Space', value: 'O(V)', why: 'A number for each node, and the stack.' },
  ],
  use: [
    'You want to know which computers, people or pixels hang together.',
    'You need a quick answer to “can a reach b?” for many pairs. Afterwards you only compare two numbers.',
  ],
  avoid: [
    'Edges are still being added. Disjoint sets can keep up with that.',
    'The edges have a direction. Then you need strongly connected components.',
  ],
  optimized: 'One pass over the graph is already the best possible. If the edges come one at a time, use disjoint sets, which have a page of their own.',
}
