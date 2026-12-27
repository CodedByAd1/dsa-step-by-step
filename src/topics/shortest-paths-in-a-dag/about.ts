import type { About } from '../../engine/types.ts'

export const about: About = {
  idea: 'Without cycles, shortest paths are easy: handle the nodes in topological order, and each one is final when its turn comes.',
  picture: 'A river flows downhill and never back. If you measure every stretch from the spring to the sea in this order, you know the shortest way to a place before you go on from it.',
  how: [
    'Put the nodes in topological order, so that every edge goes from an earlier to a later one.',
    'Set the distance of the start to 0 and all others to infinity.',
    'Take the nodes in this order. For each edge from u to v, check if going through u is shorter.',
    'After the last node all distances are final.',
  ],
  cost: [
    { name: 'Time', value: 'O(V + E)', why: 'V is the number of nodes and E the number of edges. Sorting and the pass over the edges both touch each edge once.' },
    { name: 'Space', value: 'O(V)', why: 'The order and the distances.' },
  ],
  use: [
    'Plans in which tasks follow each other. With the signs turned round, it finds the longest chain, the critical path.',
    'Lengths may be negative. That is no problem here.',
  ],
  avoid: [
    'The graph has a cycle. Use Dijkstra, or Bellman-Ford with negative lengths.',
  ],
  optimized: 'This is already faster than Dijkstra, because the order is known and no heap is needed. Each edge has to be read once, so it cannot be done in less.',
}
