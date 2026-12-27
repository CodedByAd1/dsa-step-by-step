import type { About } from '../../engine/types.ts'

export const about: About = {
  idea: 'List every order in which a few things can stand in a row.',
  picture: 'Three friends line up for a photo, and you want a picture of every order. Keep the first friend in place while the others change. Then the next friend moves to the front.',
  how: [
    'Put any letter in the first place.',
    'Fill the next place with a letter that is not in the row yet, and go on like this.',
    'When the row is full, write it down.',
    'Take the last letter out again and try the next one there. When all were tried, go back one more place.',
  ],
  cost: [
    { name: 'Time', value: 'O(n × n!)', why: 'There are n! orders, and writing one down takes n steps.' },
    { name: 'Space', value: 'O(n)', why: 'One row, if each order is used and then forgotten. Keeping all of them needs much more.' },
  ],
  use: ['Trying all orders of a few things, such as four or five stops of a trip.', 'As a pattern for other searches: choose, go deeper, undo.'],
  avoid: ['More than about 10 things. 10! is 3.6 million, and 15! is more than a million million.'],
  optimized: 'This is Heap’s algorithm, named after B. R. Heap. It gets each order from the one before with one swap, needs no recursion, and hands them out one by one instead of storing them.',
}
