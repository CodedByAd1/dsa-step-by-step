import type { About } from '../../engine/types.ts'

export const about: About = {
  idea: 'Colour the nodes so that no two neighbours look alike, with as few colours as possible.',
  picture: 'Think of a map. Two countries with a common border must have different colours, so that you can tell them apart. You colour one country after another, and rub the last one out if you get stuck.',
  how: [
    'Allow only one colour at first.',
    'Go through the nodes one by one. Give each the first colour that no neighbour has.',
    'If all allowed colours are next to a node, go back to the node before it and give that one another colour.',
    'If nothing works, allow one more colour and start again. The first number that works is the smallest.',
  ],
  cost: [
    { name: 'Time', value: 'O(n × mⁿ)', why: 'Up to m colours for each of the n nodes. No fast method is known for three or more colours.' },
    { name: 'Space', value: 'O(n)', why: 'One colour for each node.' },
  ],
  use: ['Timetables: lectures with the same students need different hours, so hours are the colours.', 'Giving radio stations frequencies, or variables of a program places in the processor.'],
  avoid: ['Large graphs. Give each node the first free colour and never go back: it is fast, and often only a little worse.', 'You only want to know if two colours are enough. The bipartite check answers that in one pass.'],
  optimized: 'There is no separate version. The program already saves work by trying only one new colour at a time, because colours that nobody uses yet are all the same.',
}
