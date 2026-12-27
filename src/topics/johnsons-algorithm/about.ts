import type { About } from '../../engine/types.ts'

export const about: About = {
  idea: 'Find the shortest distance between every two nodes by running Dijkstra from each one, after a trick that removes all negative lengths.',
  picture: 'Give every place a height. Going down gets a bit longer and going up a bit shorter, so that no road is negative any more. Each trip between the same two places changes by the same amount, so the best one stays the best.',
  how: [
    'Give each node the height 0, and lower the heights with Bellman-Ford until no edge can lower one any more.',
    'New length of an edge from u to v = old length + height of u − height of v. It is never negative.',
    'Run Dijkstra from every node with the new lengths.',
    'Undo the change: subtract the height of the start and add the height of the end.',
  ],
  cost: [
    { name: 'Time', value: 'O(V · E log V)', why: 'V is the number of nodes and E the number of edges. Dijkstra with a heap runs once from every node. Bellman-Ford adds only O(V · E).' },
    { name: 'Space', value: 'O(V²)', why: 'The table of results. The rest needs O(V + E).' },
  ],
  use: [
    'You need all pairs in a large graph with few edges, and some lengths are negative.',
  ],
  avoid: [
    'The graph is small or has very many edges. Floyd-Warshall is shorter and just as fast.',
    'No length is negative. Then run Dijkstra from each node and leave out the trick.',
  ],
  optimized: 'The method itself is the optimization. With few edges it beats Floyd-Warshall, which always needs V³ steps.',
}
