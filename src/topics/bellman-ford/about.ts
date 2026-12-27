import type { About } from '../../engine/types.ts'

export const about: About = {
  idea: 'Find the shortest paths from one node, even if some lengths are negative, by checking all edges again and again.',
  picture: 'A rumour about cheaper ways goes round. In each round, every road passes on the best price known at its beginning. After enough rounds, no one has anything new to tell.',
  how: [
    'Give the start a distance of 0 and every other node a distance of infinity.',
    'Check every edge. If going through u makes v closer, write down the new distance.',
    'Repeat this for V − 1 rounds, or stop as soon as a round changes nothing.',
    'If one more round would still change something, there is a negative cycle, and no shortest path exists.',
  ],
  cost: [
    { name: 'Time', value: 'O(V · E)', why: 'V is the number of nodes and E the number of edges. There are at most V rounds, and each one checks all edges.' },
    { name: 'Best case', value: 'O(E)', why: 'If the edges stand in a lucky order, the second round changes nothing and we can stop.' },
    { name: 'Space', value: 'O(V)', why: 'Only the distances.' },
  ],
  use: [
    'Some lengths are negative, such as money that comes in and goes out.',
    'You want to find a negative cycle, for example in exchange rates.',
    'Each node knows only its neighbours, as routers in a network do.',
  ],
  avoid: [
    'No length is negative. Dijkstra is much faster.',
    'The graph has no cycles. Then one pass in topological order is enough.',
  ],
  optimized: 'Only nodes whose distance has changed go into a queue, and only their edges are checked again. The worst case stays the same, but it is usually much faster.',
}
