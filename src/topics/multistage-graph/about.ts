import type { About } from '../../engine/types.ts'

export const about: About = {
  idea: 'Find the cheapest way through a graph whose nodes stand in stages, one stage after the other.',
  picture: 'You travel through four regions and stay in one city in each. Someone who already knows the cheapest way from each city of the next region tells you the prices. You only add the cost of one more ride and choose the smallest.',
  how: [
    'The nodes stand in columns, called stages. Every arrow leads from one stage to the next.',
    'Start at the end, where the cost is 0, and go back one stage at a time.',
    'For each node, look at every arrow: its cost, plus the cost that is written at the next node. Keep the smallest sum, and remember where it leads.',
    'When the first node is reached, its number is the answer. Follow the remembered nodes to the end.',
  ],
  cost: [
    { name: 'Time', value: 'O(V + E)', why: 'Each node and each edge is looked at once. V is the number of nodes, E the number of edges.' },
    { name: 'Space', value: 'O(V)', why: 'One cost and one next node for each node.' },
  ],
  use: ['Plans with fixed steps, such as making a product on one machine after another.', 'Choosing how much to spend in each month of a project.'],
  avoid: ['Arrows skip stages or go back. For a graph without cycles, use shortest paths in a DAG. For others, use Dijkstra.'],
  optimized: 'Each edge is looked at only once, and every edge could be the important one. So there is nothing left to save.',
}
