import type { About } from '../../engine/types.ts'

export const about: About = {
  idea: 'Pair up two groups so that as many as possible get a partner. Improve many pairs in every round, along the shortest paths.',
  picture: 'In the simple method, one student after another asks around. Here all students without a project ask at the same time, and all swaps that do not get in each other’s way are done at once.',
  how: [
    'Search from everybody on the left who has no partner, all at once, level by level.',
    'Stop at the first level where somebody free on the right is found.',
    'Find as many paths of this length as possible that share no node.',
    'Swap the pairs along each path. Each one gives one pair more.',
    'Repeat until no free one on the right can be reached.',
  ],
  cost: [
    { name: 'Time', value: 'O(E √V)', why: 'V is the number of nodes and E the number of edges. About √V rounds are enough, and each one takes O(E).' },
    { name: 'Space', value: 'O(V)', why: 'The partners and the levels.' },
  ],
  use: [
    'You need the largest matching between two big groups.',
  ],
  avoid: [
    'The groups are small. The simple method is shorter and fast enough.',
    'Some pairs are better than others. Then you need the Hungarian method.',
  ],
  optimized: 'Many paths in one round are the optimization. The simple method finds only one path with each search.',
}
