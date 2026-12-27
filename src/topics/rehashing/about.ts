import type { About } from '../../engine/types.ts'

export const about: About = {
  idea: 'When the table gets too full, make a larger one and put every key in again.',
  picture: 'A family has outgrown its flat. They move to one with twice the rooms, and everybody gets a new room. It is a lot of work, but it does not happen often.',
  how: [
    'Keep track of how full the table is: keys divided by places.',
    'If a new key would make it fuller than 0.7, take a new table. Its size is the first prime number from twice the old size on.',
    'Work out the place of every key again, because it depends on the size of the table.',
    'Then insert the new key.',
  ],
  cost: [
    { name: 'Insert, average', value: 'O(1)', why: 'Most inserts are quick. A slow one pays for many quick ones before it.' },
    { name: 'Insert, worst', value: 'O(n)', why: 'Every key has to move.' },
    { name: 'Search, average', value: 'O(1)', why: 'The table never gets too full.' },
    { name: 'Extra space', value: 'O(n)', why: 'While the keys move, both tables exist.' },
  ],
  use: ['You do not know how many keys will come. Dictionaries in Python and other languages work like this.'],
  avoid: ['No single insert may be slow. Move a few keys with every insert, or use extendible hashing.', 'You know the number of keys. Make the table large enough at once.'],
  optimized: 'There is none. If you know how many keys will come, choose the size at the start. Then no key ever has to move.',
}
