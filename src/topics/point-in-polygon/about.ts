import type { About } from '../../engine/types.ts'

export const about: About = {
  idea: 'Walk straight ahead and count the walls. An odd number means that you began inside.',
  picture: 'You wake up in a maze with your eyes covered. You walk straight until you are far away, and count the walls you pass through. One, three or five walls: you were inside.',
  how: [
    'Draw a line from the point straight to the right.',
    'Go through all sides of the shape. A side can only be crossed if one end lies above this line and the other end does not.',
    'Use the turning direction to find out whether the side is on the right of the point. If yes, count it.',
    'Each side leads from outside to inside, or back. So an odd number means inside, and an even number means outside.',
    'If the point lies exactly on a side, say so at once. This program counts it as inside.',
  ],
  cost: [
    { name: 'Time', value: 'O(n)', why: 'Each of the n sides is looked at once.' },
    { name: 'Space', value: 'O(1)', why: 'Only a yes or no that changes at each side.' },
  ],
  use: ['Did the user click on this country on the map?', 'Is the delivery address in our area?', 'Games: is the player standing in the lake?'],
  avoid: ['Very many points for the same map. Prepare the map once, as in point location.', 'A shape without any dents. There, a binary search over the corners takes only O(log n).'],
  optimized: 'There is no separate version. For many points, first compare with the rectangle around the shape. Most points outside are sorted out at once.',
}
