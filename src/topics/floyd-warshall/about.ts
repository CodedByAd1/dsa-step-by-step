import type { About } from '../../engine/types.ts'

export const about: About = {
  idea: 'Find the shortest distance between every two nodes with three short loops.',
  picture: 'You have a table of flight prices. First only direct flights count. Then you allow a stop in Delhi, then also one in Mumbai, and so on. Each time you write down every trip that became cheaper.',
  how: [
    'Fill a table with the lengths of the edges, 0 from a node to itself, and infinity where there is no edge.',
    'Choose a node k. Trips may now also stop at k.',
    'For every pair i and j, check if going from i to k and then to j is shorter. If so, write it down.',
    'Do this for every k. Then the table is final.',
  ],
  cost: [
    { name: 'Time', value: 'O(V³)', why: 'Three loops over all V nodes, one inside the other.' },
    { name: 'Space', value: 'O(V²)', why: 'One table with a cell for each pair.' },
  ],
  use: [
    'You need the distances between all pairs, and the graph is small or has very many edges.',
    'Some lengths are negative. A number below 0 on the diagonal shows a negative cycle.',
  ],
  avoid: [
    'You only need the distances from one node. Use Dijkstra or Bellman-Ford.',
    'The graph is large and has few edges. Johnson’s algorithm is faster.',
  ],
  optimized: 'The loops are already as short as they can be. The order matters: the stop k has to be the outermost loop, or the result is wrong.',
}
