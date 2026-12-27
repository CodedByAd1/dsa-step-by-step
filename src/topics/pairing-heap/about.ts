import type { About } from '../../engine/types.ts'

export const about: About = {
  idea: 'A single tree and a single trick: link two trees, so that the larger root becomes a child of the smaller one.',
  picture: 'A tournament without a plan. Each new player meets the champion once. When the champion retires, the players they beat meet in pairs, and then the winners play one after the other, until one is left.',
  how: [
    'No parent is larger than its children, and a node can have any number of children.',
    'Insert: link the heap with a tree of one key. This is one comparison.',
    'Lower a key: cut the node off with everything below it, and link it with the root.',
    'Remove the smallest: take the root out. Its children are trees now. Link them in pairs from left to right. Then go back from right to left and link everything into one tree.',
    'The first walk is what makes it fast: it halves the number of trees, so the next root has fewer children.',
  ],
  cost: [
    { name: 'Look at the smallest', value: 'O(1)', why: 'It is always at the root.' },
    { name: 'Insert, merge', value: 'O(1)', why: 'Each is one link.' },
    { name: 'Remove smallest', value: 'O(log n) amortized', why: 'One removal can meet n children, but the pairs make the next ones cheaper.' },
    { name: 'Lower a key', value: 'O(log n) amortized', why: 'It is a cut and one link, so it is very fast. Its exact amortized cost is still not known: it is more than O(1), and below O(log n).' },
    { name: 'Space', value: 'O(n)', why: 'A few links for each key.' },
  ],
  use: ['You need to lower keys or join heaps in a real program. It is short, and usually faster than a Fibonacci heap.'],
  avoid: ['Every single operation must be quick. A removal can take O(n).', 'You only insert and remove. A heap in a list is hard to beat.'],
  optimized: 'Stores the children as a linked list and not as a list of their own. A node is then cut off in O(1), even if its parent has very many children.',
}
