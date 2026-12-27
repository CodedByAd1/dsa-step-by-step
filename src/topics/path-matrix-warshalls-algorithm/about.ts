import type { About } from '../../engine/types.ts'

export const about: About = {
  idea: 'Find out for every pair of nodes whether there is any path from one to the other.',
  picture: 'You want to know which cities can be reached by train. First you only know the direct lines. Then you allow changing trains in Agra, then also in Bhopal, and so on, until you may change anywhere.',
  how: [
    'Start with the adjacency matrix. It shows all paths with a single edge.',
    'Choose a node k. Paths may now also go through k.',
    'If i can reach k, then i can reach everything that k can reach. So join row k into row i with OR.',
    'Do this for every node k. Then the matrix shows all paths.',
  ],
  cost: [
    { name: 'Time', value: 'O(V³)', why: 'For each of the V middle nodes, all V rows with V cells are checked.' },
    { name: 'Space', value: 'O(V²)', why: 'One matrix is enough, because it can be changed in place.' },
  ],
  use: [
    'You need the answer for all pairs, such as which tasks depend on which others.',
    'The graph is small, or has very many edges.',
  ],
  avoid: [
    'You only need the paths from one node. A single search takes O(V + E).',
    'You need the lengths of the paths. Floyd-Warshall gives them with the same three loops.',
  ],
  optimized: 'Each row is stored as bits, so one OR joins 64 columns at once. The number of steps still grows as V³, but it runs up to 64 times as fast.',
}
