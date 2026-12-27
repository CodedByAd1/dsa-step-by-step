import type { About } from '../../engine/types.ts'

export const about: About = {
  idea: 'If a place is taken, jump on by a step that a second hash function works out from the key.',
  picture: 'Two people want the same seat. One tries every 3rd seat after it, the other every 5th. So they do not meet again and again.',
  how: [
    'The first hash function gives the start: key mod m.',
    'The second gives the step: 7 - key mod 7. It is never 0.',
    'If a place is taken, go one step further. After the last place comes the first.',
    'A search follows the same places. A deleted key leaves a mark.',
  ],
  cost: [
    { name: 'Average time', value: 'O(1)', why: 'At half full a search for a missing key needs about 2 tries.' },
    { name: 'Worst time', value: 'O(n)', why: 'All places may have to be tried.' },
    { name: 'Extra space', value: 'O(m)', why: 'The keys are in the table itself.' },
  ],
  use: ['The table gets rather full. It needs the fewest tries of the three kinds of probing.', 'm is a prime number. Then the tries reach every place.'],
  avoid: ['Tries are cheap but jumping in memory is slow. Then linear probing is faster in practice.'],
  optimized: 'There is none. The second hash function is worked out once for each search, and not once for each try, and that is all there is to save.',
}
