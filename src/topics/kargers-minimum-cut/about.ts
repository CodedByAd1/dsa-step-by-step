import type { About } from '../../engine/types.ts'

export const about: About = {
  idea: 'Join nodes along random edges until two groups are left. A small cut is likely to survive.',
  picture: 'Two groups of friends know each other well, but only two bridges lead from one group to the other. If people shake hands at random, most handshakes happen inside a group. So the two groups form by themselves.',
  how: [
    'At the start, each node is a group of its own.',
    'Choose a random edge between two different groups, and join these groups. This is called contracting the edge.',
    'Go on until only two groups are left. The edges between them are the cut.',
    'One round often fails, because it may contract an edge of the best cut.',
    'So repeat the whole thing many times, and keep the smallest cut.',
  ],
  cost: [
    { name: 'Time of one round', value: 'O(n + m)', why: 'Shuffle the m edges once, and join groups along them with union-find. That takes almost constant time for each edge.' },
    { name: 'Chance that one round is right', value: 'at least 2 / (n(n - 1))', why: 'The best cut has few edges compared to all others, so each step probably misses it.' },
    { name: 'Rounds needed', value: 'O(n² log n)', why: 'Then all rounds together fail with a chance of at most 1/n.' },
  ],
  use: ['Finding the weakest place of a network: which few cables would split it?', 'Splitting a picture or a group of people into two parts that belong together.'],
  avoid: ['Edges with very different weights. Then choose heavy edges more often, or use the method of Stoer and Wagner.', 'You need the smallest cut between two given nodes. Use a maximum flow.'],
  optimized: 'Karger and Stein noticed that mistakes mostly happen near the end, when few groups are left. So run the first part once, and repeat only the end: at about n/√2 groups, go on twice in different ways. This finds the best cut in O(n² log³ n) with a high chance.',
}
