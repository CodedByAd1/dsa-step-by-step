import type { About } from '../../engine/types.ts'

export const about: About = {
  idea: 'Cut the plane again and again, then skip every part that the window does not reach.',
  picture: 'You look for all shops in one district. You do not walk through the whole city: whole quarters that lie elsewhere are left out at once, and a quarter that lies completely inside is taken as a whole.',
  how: [
    'Prepare: cut the points at the middle one from left to right. Then cut both halves at their middle point from bottom to top, and go on by turns. This is a K-D tree.',
    'Every node of the tree belongs to a rectangle of the plane. For a window, begin at the root.',
    'If the window does not touch the rectangle, skip it with all of its points.',
    'If the rectangle lies completely in the window, take all of its points without checking.',
    'Otherwise check the point of the node, and go on to both children.',
  ],
  cost: [
    { name: 'Building', value: 'O(n log n)', why: 'About log n levels. This version sorts on each of them, which adds one more log n.' },
    { name: 'A question', value: 'O(√n + k)', why: 'Only parts that a side of the window runs through need checking, and there are about √n of them. The k points found are read out.' },
    { name: 'Space', value: 'O(n)', why: 'One node for each point.' },
  ],
  use: ['Maps: show all restaurants on this part of the screen.', 'Databases: all people aged 20 to 30 with a salary from 40 to 60.', 'Little memory, but many questions.'],
  avoid: ['Questions that must be answered as fast as possible. A range tree needs more memory, but only O(log² n + k).', 'More than about 10 directions. Almost every part then has to be checked.'],
  optimized: 'There is no separate version. The middle point can be found without sorting, by quickselect (nth_element in C++), which the C++ program does. So building takes only O(n log n).',
}
