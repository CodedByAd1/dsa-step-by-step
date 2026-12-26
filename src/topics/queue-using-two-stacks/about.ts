import type { About } from '../../engine/types.ts'

export const about: About = {
  idea: 'Build a queue from two stacks. One takes new values in, and the other lets old values out.',
  picture: 'New letters land on a pile, so the oldest is at the bottom. Turn the whole pile over once, and the oldest is on top. You can then take letters in the right order until that pile is empty.',
  how: [
    'Enqueue pushes the value on to the in stack. That is all it does.',
    'Dequeue pops from the out stack, whose top value has waited longest.',
    'If the out stack is empty, first move everything from the in stack to it, one value at a time. This turns the order round.',
    'If the out stack is not empty, nothing may be moved. The values in it are older than all those in the in stack.',
  ],
  cost: [
    { name: 'Enqueue', value: 'O(1)', why: 'One push.' },
    { name: 'Dequeue, worst', value: 'O(n)', why: 'Sometimes all the values have to be moved.' },
    { name: 'Dequeue, on average', value: 'O(1)', why: 'Each value is moved only once in its life, so a long series of operations stays cheap. This is called amortized cost.' },
    { name: 'Space', value: 'O(n)', why: 'Each value is in one stack at a time.' },
  ],
  use: ['Only stacks are available, as in some languages without changeable data.', 'To see why an operation that is sometimes slow can still be quick on average.'],
  avoid: ['Every single dequeue must be quick. Use a circular queue.', 'An ordinary queue is available. It is simpler.'],
  optimized: 'There is no separate version. The trick is already in the readable one: values are moved only when the out stack is empty. Moving them back and forth on every dequeue would cost O(n) each time.',
}
