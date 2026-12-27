import type { About } from '../../engine/types.ts'

export const about: About = {
  idea: 'Find both in each half of the list, then compare only those.',
  picture: 'In a sports club, two groups each find their shortest and their tallest player. To know this for the whole club, only the two shortest and the two tallest have to be compared.',
  how: [
    'One number is the smallest and the largest at once.',
    'For two numbers, one comparison is enough.',
    'Cut a longer part into two halves and find both answers for each half.',
    'Compare the two smallest numbers, and then the two largest.',
  ],
  cost: [
    { name: 'Time', value: 'O(n)', why: 'Every number is used once, and joining two halves takes two comparisons.' },
    { name: 'Comparisons', value: '3n/2 - 2', why: 'This is exact if n is a power of 2. Looking for both one after the other takes 2n - 2.' },
    { name: 'Extra space', value: 'O(log n)', why: 'The calls wait for each other, at most log n deep.' },
  ],
  use: ['You want to learn divide and conquer. It is a clear first example.', 'Comparing two things is slow.'],
  avoid: ['You need speed in a real program. The calls cost more time than the comparisons they save.'],
  optimized: 'It takes the numbers in pairs from left to right. The smaller one of a pair can only be the minimum and the larger one only the maximum. That also takes about 3n/2 comparisons, but needs no recursion and no extra memory.',
}
