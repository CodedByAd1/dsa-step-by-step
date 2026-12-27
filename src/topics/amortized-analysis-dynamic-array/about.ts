import type { About } from '../../engine/types.ts'

export const about: About = {
  idea: 'A full array moves to one that is twice as large. This is costly, but it happens rarely.',
  picture: 'A family grows and moves to a larger flat. If the new flat has only one room more, they soon have to move again. If it is twice as large, they can stay for a long time.',
  how: [
    'An append puts the item into the next free place. This costs 1.',
    'If no place is free, make a new array that is twice as large, and copy all items. Then append.',
    'Pay 3 for each append. One coin is for the append itself.',
    'The two other coins are saved. When the array is full, the savings are enough to copy all items.',
    'If the array grows by a fixed number of places, the savings run out, because the copies get larger and larger.',
  ],
  cost: [
    { name: 'One append, worst case', value: 'O(n)', why: 'All items are copied.' },
    { name: 'One append, amortized, twice as large', value: 'O(1)', why: 'n appends cost less than 3n together.' },
    { name: 'One append, amortized, fixed growth', value: 'O(n)', why: 'n appends cost about n² / 4 together, if 2 places are added each time.' },
    { name: 'Space', value: 'O(n)', why: 'After growing, nearly half of the places can be empty.' },
  ],
  use: ['Lists in Python, vector in C++ and ArrayList in Java all work like this.', 'Hash tables, which also grow by a factor when they are too full.'],
  avoid: ['A single slow append would do harm, as in a live control. Reserve enough places before.', 'You know the size in advance. Then make the array large enough at once.'],
  optimized: 'There is no optimized version. The code compares both ways to grow.',
}
