import type { About } from '../../engine/types.ts'

export const about: About = {
  idea: 'A line of values in an array. New ones join at the back and leave from the front, so the first one in is the first one out.',
  picture: 'People wait at a ticket window. New people join at the back, and the person at the front is served first. Here the line never moves up: the window moves along the line instead.',
  how: [
    'front is the place of the first value, and rear is the place of the last. An empty queue starts with front 0 and rear -1.',
    'Enqueue adds a value: move rear on by one, and write the value there.',
    'Dequeue takes a value: read the one at front, and move front on by one.',
    'Both variables only move forward. When rear reaches the end, the queue is full, even if the places at the start are empty.',
  ],
  cost: [
    { name: 'Enqueue', value: 'O(1)', why: 'One value is written at rear.' },
    { name: 'Dequeue', value: 'O(1)', why: 'Only front changes, and no value moves.' },
    { name: 'Peek', value: 'O(1)', why: 'front says exactly where to look.' },
    { name: 'Space', value: 'O(size)', why: 'Each place is used only once, so the array must have room for every value that ever joins.' },
  ],
  use: ['To learn how a queue works before you meet the circular one.', 'A fixed number of values joins in total, as in breadth-first search, where each node joins once.'],
  avoid: ['The queue runs for a long time. It will run out of places, so use a circular queue.', 'You need the newest value first. That is a stack.'],
  optimized: 'There is no separate version. The better version of this idea is the circular queue, which has its own page. It joins the end of the array to the start, so no place is lost.',
}
