import type { About } from '../../engine/types.ts'

export const about: About = {
  idea: 'Find out how much can flow through a network from the source to the sink. Search for a path with free space, fill it, and repeat.',
  picture: 'Water flows through pipes of different width. As long as there is any way with room left, send more along it. If a pipe was used badly, some water can be sent back and led another way.',
  how: [
    'Begin with no flow at all.',
    'Search for a path from the source to the sink on which every edge has free space.',
    'The narrowest place decides how much more can flow. Send that much along the whole path.',
    'The path may also go against an edge that carries something. That takes back a part of its flow.',
    'If there is no path left, the flow is the largest possible.',
  ],
  cost: [
    { name: 'Time', value: 'O(E · F)', why: 'F is the maximum flow. Each path takes O(E) to find, and may add only 1.' },
    { name: 'Space', value: 'O(V + E)', why: 'The network and the free space on each edge.' },
  ],
  use: [
    'You need the most that can pass through roads, pipes or cables.',
    'The capacities are small whole numbers.',
    'You want to find the bottleneck. The full edges at the end show the smallest cut.',
  ],
  avoid: [
    'The capacities are large. A bad choice of paths can take millions of rounds. Use Edmonds-Karp or Dinic.',
    'The capacities are not whole numbers. Then it may even never stop.',
  ],
  optimized: 'The optimized versions choose the paths more cleverly. Edmonds-Karp and Dinic’s algorithm have pages of their own, and you can compare them side by side.',
}
