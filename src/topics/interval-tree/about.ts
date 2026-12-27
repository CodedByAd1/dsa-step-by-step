import type { About } from '../../engine/types.ts'

export const about: About = {
  idea: 'A search tree of intervals. Each node knows the latest end below it, so whole parts are skipped.',
  picture: 'You look for a shop that is still open at 9 in the evening. A sign at a side street says “the last one here closes at 8”. You need not walk into that street at all.',
  how: [
    'Keep the intervals in a search tree, sorted by where they begin.',
    'Each node also stores the latest end of all intervals in its part of the tree.',
    'If this latest end comes before the place you look for, skip the whole part.',
    'If a node begins after the place, all nodes to its right begin even later. Skip them too.',
  ],
  cost: [
    { name: 'Building', value: 'O(n log n)', why: 'For sorting the intervals.' },
    { name: 'A question', value: 'O(k log n)', why: 'Every visited part of the tree leads to one of the k answers, or is left after one step. Finding just one takes O(log n).' },
    { name: 'Space', value: 'O(n)', why: 'One node for each interval, with one extra number.' },
  ],
  use: ['Calendars: which meetings take place at this time?', 'Intervals that come and go. Built on a balanced tree such as the red-black tree, adding and removing take O(log n).'],
  avoid: ['Only a handful of intervals. Checking all of them is just as fast.', 'You ask very often and memory does not matter. The segment tree for intervals finds k answers in O(log n + k).'],
  optimized: 'There is no separate version. To find all intervals that touch another one from a to b, compare the latest end with a, and the beginnings with b. The rest stays the same.',
}
