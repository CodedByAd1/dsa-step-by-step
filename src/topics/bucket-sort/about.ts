import type { About } from '../../engine/types.ts'

export const about: About = {
  idea: 'Share the numbers between buckets by size, sort each small bucket, and join the buckets.',
  picture: 'A post office sorts letters by area first. Each area gets a small pile, and a small pile is quick to put in order. Then the piles are stacked in the order of the areas.',
  how: [
    'Divide the range between the smallest and largest number into equal parts, one bucket for each.',
    'Drop each number in the bucket for its part of the range.',
    'Sort each bucket with insertion sort, which is fast for a few numbers.',
    'Empty the buckets in order. Every number in one bucket is smaller than every number in the next.',
  ],
  cost: [
    { name: 'Best time', value: 'O(n + k)', why: 'k is the number of buckets. The numbers are spread evenly, so each bucket holds only a few.' },
    { name: 'Average time', value: 'O(n + k)', why: 'This holds when the numbers are spread evenly and there are about as many buckets as numbers.' },
    { name: 'Worst time', value: 'O(n²)', why: 'All numbers fall into one bucket, so it is just insertion sort.' },
    { name: 'Extra space', value: 'O(n + k)', why: 'The buckets hold all the numbers.' },
  ],
  use: ['The numbers are spread evenly over a known range.', 'You sort decimal numbers, which counting sort and radix sort cannot handle directly.'],
  avoid: ['Most numbers are close together with a few far away. One bucket then gets nearly everything.'],
  optimized: 'There is no separate version. What matters is the number of buckets: this code uses one for every two numbers, which keeps each bucket short. The picture stops at 10 buckets so that they fit on a phone.',
}
