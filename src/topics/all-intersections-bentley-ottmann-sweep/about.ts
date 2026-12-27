import type { About } from '../../engine/types.ts'

export const about: About = {
  idea: 'A sweep line that also stops at each crossing, where two lines change places.',
  picture: 'Watch a race from the side. The runners are in some order. Whenever one passes another, those two change places, and only runners next to each other can pass.',
  how: [
    'Begin as in the search for any crossing: sort all ends, and keep the lines under the sweep line from bottom to top. This method is by Bentley and Ottmann.',
    'Check only neighbours. If they cross further on, the crossing becomes a new stop.',
    'Where a line begins, check it with both neighbours. Where one ends, check the two lines that become neighbours.',
    'At a crossing, report it, let the two lines change places, and check their new neighbours.',
    'When there are no more stops, all crossings have been found, from left to right.',
  ],
  cost: [
    { name: 'Time', value: 'O((n + k) log n)', why: 'There are 2n ends and k crossings. Each stop needs a few steps in a heap and in a balanced tree.' },
    { name: 'Checking all pairs', value: 'O(n²)', why: 'Better only if almost all lines cross each other.' },
    { name: 'Space', value: 'O(n + k)', why: 'The stops still to come, and the pairs that were checked.' },
  ],
  use: ['Laying two maps on top of each other, for example roads and rivers.', 'Finding all places where wires cross on a circuit board.'],
  avoid: ['Lines of which almost every pair crosses. Then k is about n²/2, and checking all pairs is faster.', 'Upright lines, or three lines through one point, unless the program is extended. This version expects that there are none.'],
  optimized: 'There is no separate version. For large inputs, keep the lines under the sweep line in a balanced tree and not in a list. The Python program uses exact fractions, because a rounded crossing could end up in the wrong order.',
}
