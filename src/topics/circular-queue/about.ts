import type { About } from '../../engine/types.ts'

export const about: About = {
  idea: 'A queue in an array whose end is joined to its start, so that every place can be used again.',
  picture: 'Chairs stand in a circle round a table. When someone leaves, their chair is free for a newcomer later. The queue slowly moves round the table and never runs out of chairs while one is empty.',
  how: [
    'front is the place of the first value, and count says how many values there are.',
    'After the last place comes place 0. The remainder, mod, does this: (7 + 1) mod 8 = 0.',
    'Enqueue writes at (front + count) mod size, and adds one to count.',
    'Dequeue reads the value at front, moves front on by one with mod, and takes one from count.',
    'The queue is empty when count is 0 and full when count equals size. With only front and rear, those two cases would look the same.',
  ],
  cost: [
    { name: 'Enqueue', value: 'O(1)', why: 'One small calculation gives the place.' },
    { name: 'Dequeue', value: 'O(1)', why: 'Only front and count change.' },
    { name: 'Peek', value: 'O(1)', why: 'front says exactly where to look.' },
    { name: 'Space', value: 'O(size)', why: 'The array is set aside from the start, but every place is used again and again.' },
  ],
  use: ['Data arrives and leaves all the time: a keyboard, a printer, sound or video.', 'You know the most that can wait at once.'],
  avoid: ['There is no limit you can name. Use a linked list.', 'Values must leave in order of importance. That is a priority queue.'],
  optimized: 'There is no separate version. It is itself the improved form of the queue in an array. In real programs, use the ready-made ones: collections.deque in Python, or std::queue in C++.',
}
