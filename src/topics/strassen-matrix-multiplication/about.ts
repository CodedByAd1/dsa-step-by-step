import type { About } from '../../engine/types.ts'

export const about: About = {
  idea: 'Multiply matrices in quarters, but with seven products instead of eight. A few extra additions make up for the missing one.',
  picture: 'Washing up eight pots takes long, and drying is quick. If a trick lets you wash only seven pots and dry a few more, you gain. With pots inside pots, the saving repeats at every level.',
  how: [
    'Cut A, B and the answer C into quarters.',
    'Add and subtract some quarters, and multiply the results. This gives the seven products M1 to M7.',
    'Each quarter of C is a sum or difference of some of these products. All parts that do not belong there cancel out.',
    'The seven products are worked out in the same way, down to single numbers.',
  ],
  cost: [
    { name: 'Time', value: 'O(n^2.81)', why: 'Seven products of half the size: T(n) = 7 T(n/2) + O(n²). The power is log₂ 7.' },
    { name: 'Standard method', value: 'O(n³)', why: 'For n = 1024 that is about 1074 million multiplications. Strassen needs about 282 million.' },
    { name: 'Space', value: 'O(n²)', why: 'For the quarters, the sums and the seven products.' },
  ],
  use: ['Very large matrices full of numbers.', 'As the first proof, in 1969, that n³ is not the limit.'],
  avoid: ['The matrices are small. The many additions cost more than the saved product.', 'Exact decimals matter, because rounding errors grow a little faster than in the standard method.', 'Most numbers are zero.'],
  optimized: 'Switches to the standard method as soon as a piece is 64 × 64 or smaller, which is where the additions stop paying. It also fills up with zeros, so it works for every shape.',
}
