import type { About } from '../../engine/types.ts'

export const about: About = {
  idea: 'Always take the set that adds the most new numbers.',
  picture: 'You need a team in which every language is spoken by somebody. First hire the person who speaks the most languages. Then hire the person who adds the most new ones. Go on until no language is missing.',
  how: [
    'At the start, all numbers are missing.',
    'Count for each set how many missing numbers it holds.',
    'Take the set with the most, and cross out its numbers.',
    'Count again, because the other sets have fewer new numbers now.',
    'Stop when nothing is missing.',
  ],
  cost: [
    { name: 'Time', value: 'O(k · t)', why: 'k sets are chosen, and each time all sets are counted again. t is the size of all sets together.' },
    { name: 'Number of sets', value: 'at most (ln n + 1) × best', why: 'For n = 100 numbers this is at most 5.6 times the best, and usually much closer.' },
    { name: 'The fewest sets, by trying', value: 'O(2^m · t)', why: 'The problem is NP-hard. m sets have 2^m groups.' },
  ],
  use: ['Placing fire stations or phone masts, so that every village is reached.', 'Choosing as few tests as possible that find all known mistakes.'],
  avoid: ['A few sets only. Then try all groups, and find the best one.', 'You hope for a quick method that is always much better. It was shown that none exists unless P = NP.'],
  optimized: 'Do not count all sets again in each round. Keep a list of the sets that hold each number. When a number is covered, only these sets lose one new number. So all counting together takes O(t).',
}
