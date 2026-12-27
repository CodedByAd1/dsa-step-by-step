import type { About } from '../../engine/types.ts'

export const about: About = {
  idea: 'Count how often each value appears. The counts tell you where every number goes.',
  picture: 'A teacher has marks out of 20 for a whole class. The teacher makes a tally: how many got 0, how many got 1, and so on. From the tally, it is clear which places in the sorted list each mark takes.',
  how: [
    'Make a count for each possible value, all starting at 0.',
    'Go through the list once and add 1 to the count of each number.',
    'Add up the counts from left to right. Each count now says how many numbers are less than or equal to that value.',
    'Go through the list from the end. The count of a number is its position. Put it there and take 1 off the count.',
  ],
  cost: [
    { name: 'Time, always', value: 'O(n + k)', why: 'k is the size of the range of values. It goes over the list twice and over the counts once.' },
    { name: 'Extra space', value: 'O(n + k)', why: 'It needs the counts and a second list.' },
    { name: 'Comparisons', value: '0', why: 'It never compares two numbers with each other, so the O(n log n) limit does not apply.' },
  ],
  use: ['The values are whole numbers in a small range, such as marks or ages.', 'Equal items must keep their order. Going from last to first makes sure of that.'],
  avoid: ['The range is much larger than the list. Sorting 10 phone numbers would need billions of counts.', 'The values are not whole numbers.'],
  optimized: 'Writes each value back as many times as it was counted. It needs no second list and no running totals, but it works only for plain numbers, not for records that carry other data.',
}
