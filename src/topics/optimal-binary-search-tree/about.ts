import type { About } from '../../engine/types.ts'

export const about: About = {
  idea: 'Build the search tree that needs the fewest looks, when some keys are searched more often.',
  picture: 'In a shop, the things that people ask for most are kept near the counter. This tree does the same. Popular keys stand near the top, and rare keys may stand deeper. A balanced tree treats all keys alike, so it can be slower here.',
  how: [
    'Finding a key on level 1 takes one look, on level 2 two looks, and so on. Multiply by how often the key is searched, and add everything up.',
    'Each cell of the table holds the cheapest tree for a run of keys. Try each key of the run as the root.',
    'The keys to the left of the root form one smaller tree, and the keys to the right form another. Both are already in the table.',
    'Putting a root on top moves both parts one level down, so every search in the run costs one more look. That is why the total is added.',
    'Remember the best root of each run, and build the tree from them.',
  ],
  cost: [
    { name: 'Time', value: 'O(n³)', why: 'About n²/2 runs of keys, and up to n roots for each of them.' },
    { name: 'Space', value: 'O(n²)', why: 'A table for the costs and one for the roots.' },
    { name: 'One search', value: 'fewest on average', why: 'No other search tree does better for these numbers of searches.' },
  ],
  use: ['The keys do not change, and you know how often each one is needed.', 'Dictionaries and fixed word lists.'],
  avoid: ['Keys are added or removed often. Use an AVL or red-black tree.', 'You do not know how often keys are searched. A splay tree adapts by itself.'],
  optimized: 'Uses a rule found by Donald Knuth: the best root of a run lies between the best roots of the two runs that are one key shorter. So far fewer roots are tried, and the time drops to O(n²).',
}
