import type { About } from '../../engine/types.ts'

export const about: About = {
  idea: 'Sort by the ones digit, then by the tens, and so on. After the leftmost digit, the whole list is sorted.',
  picture: 'You sort a pile of numbered tickets with ten trays. First drop each ticket in the tray for its last digit and collect the trays in order. Then do the same with the first digit. The pile is sorted, and you never compared two tickets.',
  how: [
    'Look at the ones digit. Drop every number in the bucket for that digit.',
    'Empty the buckets in order from 0 to 9. In each bucket, the first number in is the first one out.',
    'Do the same with the tens digit, then the hundreds, until every digit is used.',
    'Numbers with the same tens digit keep the order of their ones digits. That is why it works.',
  ],
  cost: [
    { name: 'Time, always', value: 'O(d (n + b))', why: 'd is the number of digits and b the number of buckets, here 10. Each digit needs one pass.' },
    { name: 'Extra space', value: 'O(n + b)', why: 'The buckets hold all the numbers.' },
    { name: 'Comparisons', value: '0', why: 'It never compares two numbers with each other.' },
  ],
  use: ['You have many whole numbers, or codes of a fixed length such as PIN codes.', 'Equal items must keep their order.'],
  avoid: ['The keys are long and the list is short.', 'The numbers are not whole, or you can only compare them.'],
  optimized: 'Works with 256 buckets, so it handles 8 bits per pass, and uses counting sort to place the numbers in one spare list without growing any buckets. Both versions expect numbers that are 0 or more.',
}
