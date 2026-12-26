import type { About } from '../../engine/types.ts'

export const about: About = {
  idea: 'Keep a polynomial as a linked list with one node for each term, and add two of them in a single walk.',
  picture: 'You add two shopping bills that are both sorted by item. Where both list the same item, you add the amounts. Where only one lists it, you copy the line.',
  how: [
    'Each node holds a coefficient, which is the number in front, and an exponent, which is the power of x. The highest power comes first.',
    'Look at the front terms of both lists. If one power is higher, that term has no partner, so copy it to the sum.',
    'If the powers are equal, add the coefficients. If the result is 0, the term disappears, so no node is made.',
    'Move on in every list that gave a term, until both lists are finished.',
  ],
  cost: [
    { name: 'Time', value: 'O(n + m)', why: 'Each term is read once. n and m are the numbers of terms.' },
    { name: 'Space', value: 'O(n + m)', why: 'The sum can have as many terms as both polynomials together.' },
  ],
  use: ['Most powers are missing, as in x¹⁰⁰ + 1. The list has two nodes, while an array would need 101 places.', 'The number of terms changes while you work.'],
  avoid: ['Nearly every power is present. An array with one place for each power is simpler and quicker.', 'You need the coefficient of one power quickly. An array gives it in one step.'],
  optimized: 'There is no separate version. Every term has to be read at least once, and this method reads each of them exactly once.',
}
