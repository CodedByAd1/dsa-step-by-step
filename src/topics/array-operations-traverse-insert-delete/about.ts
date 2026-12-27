import type { About } from '../../engine/types.ts'

export const about: About = {
  idea: 'Values stand side by side. Reading any place is instant, but inserting means moving others.',
  picture: 'Think of people sitting in a row of numbered chairs, with no empty chair between them. To seat someone in the middle, everybody after that chair must move one to the right. When someone leaves, they all move back.',
  how: [
    'Traverse: go from place 0 to the last filled place and visit each value once.',
    'Insert: move the values from the end back to the chosen place one step to the right. Then write the new value into the gap.',
    'Delete: take the value out, then move each later value one step to the left.',
    'Keep a count of the filled places. It tells where the end is, and when the array is full.',
  ],
  cost: [
    { name: 'Read or change one place', value: 'O(1)', why: 'The computer can work out where any place is, so it goes straight there.' },
    { name: 'Traverse', value: 'O(n)', why: 'Each value is visited once.' },
    { name: 'Insert or delete', value: 'O(n)', why: 'In the worst case, at the front, every value has to move. At the end, none does.' },
    { name: 'Extra space', value: 'O(1)', why: 'Values only move inside the array.' },
  ],
  use: ['Lists that are read often and changed rarely.', 'Tables, pictures and sound, where a place number is all you need.', 'As the base of stacks, queues, heaps and hash tables.'],
  avoid: ['Values are often added or removed at the front or in the middle. A linked list avoids the moving.', 'The final size is unknown. Then use a list that can grow, such as list in Python or vector in C++.'],
  optimized: 'There is no separate version. The moving cannot be avoided if the order must stay the same. If the order does not matter, a value can be deleted in one step by putting the last value into its place.',
}
