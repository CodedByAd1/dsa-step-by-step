import type { About } from '../../engine/types.ts'

export const about: About = {
  idea: 'A segment tree that makes a node only when something is written into it.',
  picture: 'A post office could prepare a shelf for every possible address of the country, and most would stay empty. It is better to put up a shelf when the first letter for a street arrives.',
  how: [
    'Begin with one node for all places. Every place holds 0.',
    'To add a number, go down to its place. Make each missing node on the way, and let its sum grow.',
    'A question works as in any segment tree.',
    'If a node is missing, nothing was ever added there. It counts as 0, and the search stops.',
  ],
  cost: [
    { name: 'Adding or asking', value: 'O(log m)', why: 'The tree has log m levels for m places. For a billion places, that is only 30.' },
    { name: 'Space', value: 'O(q log m)', why: 'Each of the q added numbers makes at most one node per level.' },
  ],
  use: ['A huge range of places with few numbers in it, such as times in milliseconds.', 'The numbers arrive one by one, so that their places are not known in advance.'],
  avoid: ['All places are known from the beginning. Number them 1, 2, 3 … and use a plain segment tree, which is faster.', 'A small range. A list is simpler than nodes with links.'],
  optimized: 'There is no separate version. Making nodes only when they are needed is the improvement over the plain segment tree.',
}
