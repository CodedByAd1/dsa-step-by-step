import type { About } from '../../engine/types.ts'

export const about: About = {
  idea: 'Every place holds a list. Keys that collide go into the same list.',
  picture: 'Every house has one letter box, but it can hold many letters. To find yours, you look only through the letters in your own box.',
  how: [
    'The hash function gives the place: key mod m.',
    'To search, go through the list at this place.',
    'To insert, search first. If the key is not there, add it to the list.',
    'To delete, take the key out of its list. No other key moves.',
  ],
  cost: [
    { name: 'Average time', value: 'O(1 + n/m)', why: 'n/m is the average length of a list. If the table grows with the keys, this stays small.' },
    { name: 'Worst time', value: 'O(n)', why: 'All keys are in one list.' },
    { name: 'Extra space', value: 'O(n + m)', why: 'There is a link for each key and one for each place.' },
  ],
  use: ['You do not know how many keys will come. The table can hold more keys than places.', 'Keys are deleted often.'],
  avoid: ['Memory is short. Every key needs a link.', 'Speed matters most. Keys in a list are spread over the memory, and reading them takes longer.'],
  optimized: 'There is none here. To keep it fast, let the table grow when it gets full. The page about rehashing shows how.',
}
