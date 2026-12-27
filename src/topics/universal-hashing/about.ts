import type { About } from '../../engine/types.ts'

export const about: About = {
  idea: 'Choose the hash function itself at random. Then nobody can know which keys collide.',
  picture: 'If a guard always goes the same way, a thief can plan for it. If the guard throws dice each evening, no plan works.',
  how: [
    'Take a prime number p that is larger than every key.',
    'Choose a from 1 to p - 1 and b from 0 to p - 1 at random.',
    'The place of a key is ((a × key + b) mod p) mod m.',
    'Keep a and b as long as the table exists. Otherwise the keys could not be found again.',
  ],
  cost: [
    { name: 'Two keys collide', value: 'at most 1/m', why: 'This is the chance over all choices of a and b, for any two different keys.' },
    { name: 'Search, expected', value: 'O(1 + n/m)', why: 'No list of keys is always bad.' },
    { name: 'Search, worst', value: 'O(n)', why: 'An unlucky choice is possible, but very unlikely. Then choose again.' },
  ],
  use: ['Other people choose the keys, for example on a website.', 'You need a promise about the average that holds for every input.'],
  avoid: ['The keys are harmless and known. A fixed rule is a little faster.'],
  optimized: 'There is none. The function is one multiplication, one addition and two divisions.',
}
