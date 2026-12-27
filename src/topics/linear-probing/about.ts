import type { About } from '../../engine/types.ts'

export const about: About = {
  idea: 'If a place is taken, try the next one, and the next, until one is free.',
  picture: 'In a cinema your seat is taken, so you sit down in the next free one. A friend who looks for you starts at your seat and goes on from there.',
  how: [
    'Start at place key mod m.',
    'If another key is there, try the next place. After the last place comes the first.',
    'A search ends when it finds the key or an empty place.',
    'A deleted key leaves a mark, so that later searches do not stop too early.',
  ],
  cost: [
    { name: 'Average time', value: 'O(1)', why: 'This holds while the table is not too full. At half full a search for a missing key needs about 2.5 tries.' },
    { name: 'Worst time', value: 'O(n)', why: 'Taken places grow together into long blocks. This is called primary clustering.' },
    { name: 'Extra space', value: 'O(m)', why: 'The keys are in the table itself, without links.' },
  ],
  use: ['You want the fastest table in practice. Places next to each other are read quickly.', 'The table stays below about 70% full.'],
  avoid: ['The table gets nearly full. Then the blocks become very long.', 'Many keys give places close to each other.'],
  optimized: 'It leaves no marks. When a key is deleted, later keys of the block move back into the gap. So searches stay short, also after many deletions.',
}
