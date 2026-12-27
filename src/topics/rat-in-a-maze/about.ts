import type { About } from '../../engine/types.ts'

export const about: About = {
  idea: 'Find a way through a maze. At each dead end, go back to the last crossing and try another way.',
  picture: 'You walk through a maze with a piece of chalk. You mark every field you step on. If you cannot go on without stepping on a mark or into a wall, you go back until there is another way.',
  how: [
    'Start in the top left corner and mark the field.',
    'Try the four ways in a fixed order: down, right, up, left.',
    'Go to the first field that is neither a wall nor marked.',
    'If there is none, go back one field and try its next way.',
    'Stop at the exit, or when you are back at the start with nothing left to try.',
  ],
  cost: [
    { name: 'Time', value: 'O(n × m)', why: 'Every field is marked when the rat gets there, so it is entered at most once.' },
    { name: 'Space', value: 'O(n × m)', why: 'A mark for each field, and the way back.' },
  ],
  use: ['Any way out is good enough.', 'Learning how backtracking and depth-first search belong together. This is the same method on a grid.'],
  avoid: ['You need the shortest way. Breadth-first search finds it.'],
  optimized: 'There is no separate version. Without marks, the rat would walk through the same fields again and again, and a large maze would take forever.',
}
