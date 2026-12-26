import type { About } from '../../engine/types.ts'

export const about: About = {
  idea: 'A queue that is open at both ends. You can add and remove at the front and at the rear.',
  picture: 'A train with a door at each end: people get on and off at either one. The people in the middle have to wait until one of the doors is free.',
  how: [
    'Keep the values in a circular array, with front for the first place and count for how many there are.',
    'Adding at the rear and removing at the front work as in a circular queue.',
    'Adding at the front moves front back by one. Before place 0 comes the last place, because the array is a circle.',
    'Removing at the rear reads the value at (front + count - 1) mod size, and takes one from count.',
    'Two limited kinds have names of their own. An input-restricted deque adds at one end only, and an output-restricted deque removes at one end only.',
  ],
  cost: [
    { name: 'Add front or rear', value: 'O(1)', why: 'Both places come from one small calculation.' },
    { name: 'Remove front or rear', value: 'O(1)', why: 'No value moves.' },
    { name: 'Space', value: 'O(size)', why: 'The array is set aside from the start, and its places are used again.' },
  ],
  use: ['You need a stack and a queue in one.', 'A window slides along a list, and you want the largest value in it at every moment.'],
  avoid: ['You only use one end, or one end for each job. A stack or a queue says that more clearly.', 'You add and remove in the middle. A linked list does that better.'],
  optimized: 'There is no separate version, because each operation already takes a fixed number of steps. In real programs, use collections.deque in Python or std::deque in C++. They grow when they are full.',
}
