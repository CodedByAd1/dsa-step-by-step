import type { About } from '../../engine/types.ts'

export const about: About = {
  idea: 'If a place is taken, try 1, 4, 9 and 16 places further on. This jumps out of crowded blocks.',
  picture: 'The seats around you in the cinema are all taken. So you do not try the next one, but look further and further away.',
  how: [
    'Start at place key mod m.',
    'If it is taken, try the places 1, 4, 9 and so on after it, always counted from the start.',
    'A search follows the same places until it finds the key or an empty place.',
    'A deleted key leaves a mark.',
  ],
  cost: [
    { name: 'Average time', value: 'O(1)', why: 'This holds while the table is at most half full.' },
    { name: 'Worst time', value: 'O(n)', why: 'Keys with the same start try the same places. This is called secondary clustering.' },
    { name: 'Extra space', value: 'O(m)', why: 'The keys are in the table itself.' },
  ],
  use: ['Linear probing makes long blocks with your keys.', 'm is a prime number and the table is at most half full. Then a free place is always found.'],
  avoid: ['The table must get nearly full. The tries reach only about half of the places, so inserting can fail although there is room.'],
  optimized: 'There is none. You can save the multiplication, because the jumps grow by 1, 3, 5, 7 and so on, but on a modern computer that makes no difference.',
}
