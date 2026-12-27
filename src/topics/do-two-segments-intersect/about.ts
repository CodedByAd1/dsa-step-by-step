import type { About } from '../../engine/types.ts'

export const about: About = {
  idea: 'Two lines cross if the ends of each one lie on different sides of the other one.',
  picture: 'Two friends stand on different sides of a road. If the road is long enough, one must cross it to visit the other. If both stand on the same side, nobody has to cross.',
  how: [
    'Look along the first line, from A to B. Use the turning direction to find out on which side C lies, and on which side D lies.',
    'Look along the second line, from C to D, and do the same for A and B.',
    'If C and D are on different sides, and A and B are too, the lines cross.',
    'If a turn is 0, that point lies on the endless line. If it is also between the two ends, the lines touch there.',
    'In all other cases, the lines do not meet.',
  ],
  cost: [
    { name: 'Time', value: 'O(1)', why: 'At most four turning directions and four checks of “is it between?”.' },
    { name: 'Space', value: 'O(1)', why: 'Only four numbers are kept.' },
  ],
  use: ['Games: does the bullet hit the wall?', 'Maps: does the planned road cross the river?', 'As a building block for sweep lines and for cutting shapes.'],
  avoid: ['Many lines at once. Checking all pairs takes O(n²), and a sweep line is much faster.', 'Endless lines. They always meet, unless they are parallel.'],
  optimized: 'There is no separate version. With many lines, first compare the rectangles around them. If the rectangles do not meet, the lines cannot meet either.',
}
