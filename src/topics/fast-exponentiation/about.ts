import type { About } from '../../engine/types.ts'

export const about: About = {
  idea: 'Work out a power with few multiplications, by squaring again and again and using only the squares that are needed.',
  picture: 'Fold a sheet of paper in half, again and again. After 10 folds it has 1024 layers, though you folded only 10 times. Squaring is like folding: each step doubles the power.',
  how: [
    'Write the power n in binary. For example, 13 is 1101, which means 8 + 4 + 1.',
    'Start with the base and square it again and again. This gives the powers 1, 2, 4, 8 and so on.',
    'Read the bits of n from right to left. Where a bit is 1, multiply the result by the current square.',
    'When no bits are left, the result is ready.',
  ],
  cost: [
    { name: 'Time', value: 'O(log n)', why: 'At most two multiplications for each bit of n.' },
    { name: 'One by one', value: 'O(n)', why: 'That is n − 1 multiplications. For a power of 1000 it is 999 against 15.' },
    { name: 'Space', value: 'O(1)', why: 'Only the result and the current square are kept.' },
  ],
  use: ['Encryption, where powers have hundreds of digits. There, only the rest of a division is kept after each step.', 'Raising a matrix to a power, which gives Fibonacci numbers very quickly.'],
  avoid: ['The power is only 2 or 3. Then simply multiply.', 'The answer does not fit into the number type. In C++ a long long overflows quickly.'],
  optimized: 'There is no separate version, because O(log n) steps are already very few. For encryption, take the rest of a division after each multiplication, so that the numbers stay short. Python does this with pow(base, n, m).',
}
