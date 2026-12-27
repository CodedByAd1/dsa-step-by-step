import type { About } from '../../engine/types.ts'

export const about: About = {
  idea: 'Make missing roads twice as long. A cheap tour then uses only real edges.',
  picture: 'You want to ride through all stations of a city by metro, without walking. Tell a route planner that each metro ride costs 1, and each walk costs 2. If the best trip through 6 stations costs 6, no walk was needed.',
  how: [
    'A Hamiltonian cycle is a round trip along the edges that visits every node exactly once.',
    'Give every edge of the graph the length 1.',
    'Join all other pairs of nodes, too, but with length 2.',
    'Ask for the shortest round trip through all n nodes. It always has n roads.',
    'If its length is n, all its roads have length 1. So it uses only real edges, and it is a Hamiltonian cycle.',
    'If it is longer, every round trip needs at least one missing edge. So there is no Hamiltonian cycle.',
  ],
  cost: [
    { name: 'Making the roads', value: 'O(n²)', why: 'Look at every two nodes once.' },
    { name: 'Finding the shortest tour by trying', value: 'O(n!)', why: 'From the first town there are (n - 1)! orders for the others.' },
  ],
  use: ['It shows that the travelling salesman problem is NP-hard, because Hamiltonian cycle is.', 'You can find a Hamiltonian cycle with a program that finds short tours.'],
  avoid: ['A tour that is almost the shortest is not enough here. Length n + 1 already means that an edge is missing.', 'Small graphs. The page Hamiltonian cycle shows a direct search with backtracking.'],
  optimized: 'There is no optimized version. The step from one problem to the other is quick already, and finding the shortest tour stays hard.',
}
