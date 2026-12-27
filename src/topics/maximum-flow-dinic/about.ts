import type { About } from '../../engine/types.ts'

export const about: About = {
  idea: 'Find the maximum flow in phases. One search numbers the levels, and then many paths are filled before searching again.',
  picture: 'Imagine a stadium with rows. In each phase you may only climb from one row to the next higher one, never sideways or back. Fill all stairs in this way, then number the rows again.',
  how: [
    'Use breadth-first search to give each node a level: its fewest steps from the source.',
    'Find paths that go up exactly one level with each edge, and fill them.',
    'Remember dead ends, so that they are not tried again in this phase.',
    'If no such path is left, number the levels again.',
    'If the sink gets no level, the flow is the largest possible.',
  ],
  cost: [
    { name: 'Time', value: 'O(V² · E)', why: 'V is the number of nodes and E the number of edges. There are at most V phases, because the sink gets further away each time. Each phase takes O(V · E).' },
    { name: 'Every capacity is 1', value: 'O(E √V)', why: 'This holds for bipartite matching. There it does the same as Hopcroft-Karp.' },
    { name: 'Space', value: 'O(V + E)', why: 'The network and a level for each node.' },
  ],
  use: [
    'You need the maximum flow in a large network. In practice it is one of the fastest methods.',
  ],
  avoid: [
    'The network is tiny. Edmonds-Karp is shorter and good enough.',
  ],
  optimized: 'Levels and remembered dead ends are the optimization. In the program, “next” keeps for each node the edge to try next, so no edge is tried twice in one phase.',
}
