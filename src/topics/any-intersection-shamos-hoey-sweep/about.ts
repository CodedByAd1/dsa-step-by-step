import type { About } from '../../engine/types.ts'

export const about: About = {
  idea: 'A sweep line moves over the picture and compares only lines that are neighbours on it.',
  picture: 'A scanner moves over a drawing of cables. At each moment it sees the cables one above the other. Two cables can only touch if they are next to each other just before that.',
  how: [
    'Sort all ends of the lines from left to right. These are the stops. This method is by Shamos and Hoey.',
    'Move an upright sweep line from stop to stop. Keep a list of the lines that it touches, from bottom to top.',
    'Where a line begins, put it into the list, and check it with the line above and the line below.',
    'Where a line ends, take it out. The lines above and below it are neighbours now, so check these two.',
    'As soon as two lines meet, stop. If the sweep line reaches the end, no two lines meet.',
  ],
  cost: [
    { name: 'Time', value: 'O(n log n)', why: 'Sorting 2n ends. At each stop, a balanced tree finds the neighbours in O(log n).' },
    { name: 'Checked pairs', value: 'at most 3n', why: 'Two for each beginning and one for each end, and not all n(n − 1)/2.' },
    { name: 'Space', value: 'O(n)', why: 'The stops, and the lines on the sweep line.' },
  ],
  use: ['Checking whether a shape is drawn correctly, without sides that cross.', 'Checking a plan of wires or pipes for a clash.'],
  avoid: ['Finding all crossings. This method stops at the first one. The Bentley–Ottmann sweep goes on.', 'Very few lines. Then checking all pairs is simpler and just as fast.'],
  optimized: 'There is no separate version. The C++ program uses a balanced tree (set). In Python, a sorted list is used: finding the place is quick, and moving the rest of the list is slow only for very many lines.',
}
