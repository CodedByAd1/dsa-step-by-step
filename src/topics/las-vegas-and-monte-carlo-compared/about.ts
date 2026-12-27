import type { About } from '../../engine/types.ts'

export const about: About = {
  idea: 'Las Vegas is always right, but its time is luck. Monte Carlo is always fast, but its answer is luck.',
  picture: 'You look for your key. One way: search until you have it, however long it takes. The other way: search for five minutes, then leave without it. The first is a Las Vegas method, the second is a Monte Carlo method.',
  how: [
    'Both kinds of algorithm use random numbers to decide what to do next.',
    'A Las Vegas algorithm checks its answer and stops only when it is right. So only its running time is random.',
    'A Monte Carlo algorithm stops after a fixed amount of work. So its time is known, but its answer may be wrong.',
    'Run a Monte Carlo algorithm again and again to make a mistake less likely. If one run misses half the time, ten runs all miss only once in 1024 times.',
    'With a limit on its time, a Las Vegas algorithm becomes a Monte Carlo algorithm. The other way works if you can check an answer quickly.',
  ],
  cost: [
    { name: 'Las Vegas, expected', value: 'O(n / p)', why: 'With p prizes in n boxes, a pick wins with chance p/n. So it takes n/p picks on average.' },
    { name: 'Las Vegas, worst', value: 'no limit', why: 'It could be unlucky again and again, although long runs are very rare.' },
    { name: 'Monte Carlo', value: 'O(k)', why: 'It never opens more than k boxes.' },
    { name: 'Monte Carlo, chance of a miss', value: '(1 - p/n)^k', why: 'All k picks have to miss.' },
  ],
  use: ['Las Vegas: Randomized quick sort and Randomized select. They are always right.', 'Monte Carlo: the Miller-Rabin primality test, Karger\'s minimum cut and Estimating pi.'],
  avoid: ['Monte Carlo where a mistake is dangerous and nobody checks the answer.', 'Las Vegas where the answer must be there in time, such as in the brakes of a car.'],
  optimized: 'There is no separate version. Opening the boxes in a shuffled order would never open a box twice, but then the two methods would be harder to compare.',
}
