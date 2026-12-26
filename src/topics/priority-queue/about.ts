import type { About } from '../../engine/types.ts'

export const about: About = {
  idea: 'A queue where the most urgent value leaves first, no matter when it arrived.',
  picture: 'In a hospital, a patient with a heart attack is seen before someone with a cut finger who came earlier. Two patients with the same problem are seen in the order in which they came.',
  how: [
    'Every value has a priority. Here a smaller number is more urgent, so priority 1 leaves before priority 5.',
    'Keep the values in a linked list that is always sorted by priority.',
    'To insert, walk past everyone who is at least as urgent, and join the list there. Values with equal priority then keep the order in which they came.',
    'To remove, take the first node. It is always the most urgent one.',
  ],
  cost: [
    { name: 'Insert', value: 'O(n)', why: 'You may have to walk past every value.' },
    { name: 'Remove first', value: 'O(1)', why: 'The most urgent value is always at the front.' },
    { name: 'Peek', value: 'O(1)', why: 'front leads straight to it.' },
    { name: 'Insert, with a heap', value: 'O(log n)', why: 'The optimized version keeps a heap. Removing then takes O(log n) as well.' },
    { name: 'Space', value: 'O(n)', why: 'One node for each value.' },
  ],
  use: ['An operating system chooses which program runs next.', 'Dijkstra’s method always needs the nearest node next.'],
  avoid: ['Everyone is equally important. A plain queue is quicker.', 'The queue is long and changes often. Then use the heap version.'],
  optimized: 'The optimized version uses the heap that comes with the language. Inserting and removing both take O(log n) steps. A number that counts arrivals keeps values with equal priority in order, because a heap alone does not.',
}
