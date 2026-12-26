import type { About } from '../../engine/types.ts'

export const about: About = {
  idea: 'Send two walkers along the list at different speeds. If they ever meet, the list runs in a circle.',
  picture: 'Two runners start together. On a straight road the fast one simply reaches the end. On a round track the fast one comes up behind the slow one and passes them again.',
  how: [
    'Start slow and fast at the first node. Each turn, slow follows one link and fast follows two.',
    'If fast reaches null, the list ends, so there is no loop.',
    'If they meet, there is a loop. Inside it, fast gets one step closer on every turn, so it cannot jump over slow.',
    'To find where the loop starts, send one walker from the head and one from the meeting place, both one step at a time. They meet exactly at the start of the loop.',
  ],
  cost: [
    { name: 'Time', value: 'O(n)', why: 'slow never goes round the loop more than once before they meet.' },
    { name: 'Extra space', value: 'O(1)', why: 'Two variables, and no list of visited nodes.' },
  ],
  use: ['A mistake in a program may have joined the end of a list to its middle.', 'Any rule that leads from one value to the next, such as a number generator, when you want to know where it starts to repeat.'],
  avoid: ['Memory is not a problem and you want the simplest code. A set of visited nodes also works.', 'The list is circular on purpose. Then you already know the answer.'],
  optimized: 'The optimized version is Brent’s method. Only one walker moves, and the other waits and jumps to it from time to time. It usually follows fewer links, and it finds the length of the loop directly.',
}
