import type { About } from '../../engine/types.ts'

export const about: About = {
  idea: 'A hash function turns a key into a place number, so a dictionary can find it at once.',
  picture: 'In a cloakroom your coat hangs at the hook with your number. Nobody goes through all the coats. A hash function works out the number of the hook from the key itself.',
  how: [
    'A dictionary stores a value for each key, and can insert, search and delete.',
    'Division: divide the key by the number of places and take the rest.',
    'Multiplication: multiply the key by 0.618, keep what is after the point, and multiply that by the number of places.',
    'Mid-square: multiply the key by itself and take digits from the middle.',
    'Folding: cut the key into parts and add them.',
    'Two keys can get the same place. This is a collision, and the next pages show what to do then.',
  ],
  cost: [
    { name: 'Working out a place', value: 'O(1)', why: 'It takes a few calculations, however many keys there are.' },
    { name: 'Search, average', value: 'O(1)', why: 'If the keys are spread well, a place holds only few of them.' },
    { name: 'Search, worst', value: 'O(n)', why: 'All keys may land in the same place.' },
  ],
  use: ['Division: simple and fast. Choose a prime number of places.', 'Multiplication: works with any number of places, also with powers of 2.', 'Mid-square and folding: all digits of a long key should count.'],
  avoid: ['Division with 100 places, if many keys end in the same two digits.', 'Folding, if keys often have the same digits in another order.', 'You need the keys in sorted order. Use a search tree.'],
  optimized: 'There is none. Each of the four functions is one short calculation. The program also shows a small dictionary that uses them.',
}
