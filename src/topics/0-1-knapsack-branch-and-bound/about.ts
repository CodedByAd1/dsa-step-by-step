import type { About } from '../../engine/types.ts'

export const about: About = {
  idea: 'Decide about one item after another, and drop every choice that can no longer become the best.',
  picture: 'You look for the cheapest flight. As soon as you have one for 5,000 rupees, you do not read on when the first half of another trip already costs 6,000. Its final price does not matter, it cannot be better.',
  how: [
    'Sort the items by their value per kg.',
    'Each node of the tree is a bag. Its two children take the next item or leave it out.',
    'For each node, compute a bound: the value if the rest of the bag could be filled with pieces of items. No real choice can beat it.',
    'Always go on with the open node that has the highest bound.',
    'Close every node whose bound is not higher than the best bag found so far. When no node is open, that bag is the answer.',
  ],
  cost: [
    { name: 'Worst time', value: 'O(2ⁿ × n)', why: 'If the bounds never help, all choices are looked at.' },
    { name: 'Usual time', value: 'much less', why: 'Good bounds close most of the tree near the top.' },
    { name: 'Space', value: 'O(2ⁿ)', why: 'All open nodes are kept. In practice there are far fewer.' },
  ],
  use: ['Large bags, for which a table would have millions of columns.', 'Weights that are not whole numbers.'],
  avoid: ['A small bag and many items. The table of dynamic programming then has a sure limit of O(n × size).'],
  optimized: 'There is no separate version. The program already starts with the best items and always takes the highest bound first.',
}
