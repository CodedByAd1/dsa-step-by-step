import type { About } from '../../engine/types.ts'

export const about: About = {
  idea: 'Pick k items fairly from a stream, although nobody knows how long it is.',
  picture: 'You stand at a river, and leaves float by. You can hold three leaves. For each new leaf you toss a coin that gets less and less lucky. When the river is empty, every leaf had the same chance to be in your hand.',
  how: [
    'Keep the first k items.',
    'For each later item, count how many came before it. Call this number i.',
    'Draw a random number j from 0 to i.',
    'If j is smaller than k, the new item replaces the one in place j. Otherwise let it go.',
    'At every moment, each item seen so far is in the reservoir with the same chance: k divided by the number of items seen.',
  ],
  cost: [
    { name: 'Time', value: 'O(n)', why: 'One look and at most one random number for each item.' },
    { name: 'Space', value: 'O(k)', why: 'Only the sample is stored, never the whole stream.' },
  ],
  use: ['A random line from a file that is too large for the memory.', 'A fair sample of the visitors of a web page while the day is still going on.'],
  avoid: ['The whole list is in memory and its length is known. Then draw k different places directly.', 'Some items should be more likely than others. That needs a version with weights.'],
  optimized: 'Late items are hardly ever kept, so most random numbers are wasted. The optimized version calculates how many items to skip before the next one is kept. It needs only O(k log(n/k)) random numbers.',
}
