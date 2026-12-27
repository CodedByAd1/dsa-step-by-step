import type { About } from '../../engine/types.ts'

export const about: About = {
  idea: 'A tree in which no parent is larger than its children, so the smallest key is always at the root. The tree lives in a plain list.',
  picture: 'In an office, no boss is older than the people who work for them. Then the person at the very top is the youngest of all. But two people in different teams tell you nothing about each other.',
  how: [
    'The tree is filled level by level, from left to right, so it has no gaps and fits in a list. The children of position i are at 2i + 1 and 2i + 2, and its parent is at (i − 1) / 2, rounded down.',
    'Insert: put the key at the end of the list. While it is smaller than its parent, swap the two.',
    'Remove the smallest: take the root out and move the last key there. While a child is smaller, swap it with its smaller child.',
    'Lower a key: write the smaller number, then move it up in the same way as a new key.',
  ],
  cost: [
    { name: 'Look at the smallest', value: 'O(1)', why: 'It is always at the root.' },
    { name: 'Insert, lower a key', value: 'O(log n)', why: 'The key goes up at most one step for each level. Finding the key to lower takes longer, unless the program remembers its place.' },
    { name: 'Insert, on average', value: 'O(1)', why: 'With keys in random order, most new keys stay near the bottom.' },
    { name: 'Remove smallest', value: 'O(log n)', why: 'The key goes down at most one step for each level, with 2 comparisons on each.' },
    { name: 'Space', value: 'O(n)', why: 'Only the keys. No links are stored.' },
  ],
  use: ['You always need the smallest item next, such as the most urgent job or the closest place on a map.', 'You want a fast and simple priority queue. This is the usual choice.'],
  avoid: ['You need to search for other keys, or list them in order. Use a search tree.', 'You often join two heaps. That takes O(n) here. Use a leftist or pairing heap.'],
  optimized: 'The C++ version moves a gap and not a pair of keys, so each level costs one write. It also remembers the place of every key, so lowering one needs no search. The Python version uses the built-in heapq.',
}
