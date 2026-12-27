import type { About } from '../../engine/types.ts'

export const about: About = {
  idea: 'Put each thing into the first bin that still has enough room.',
  picture: 'You load boxes into vans that stand in a row. Take a box, walk along the row, and put it into the first van where it fits. If it fits nowhere, call another van.',
  how: [
    'Take the things one after the other.',
    'Look at the open bins from the first to the last.',
    'Put the thing into the first bin with enough room.',
    'If it fits into none of them, open a new bin.',
    'All bins except perhaps one are more than half full at the end. Otherwise the things of the later bin would have gone into the earlier one.',
  ],
  cost: [
    { name: 'Time', value: 'O(n²)', why: 'For each thing we may have to look at all open bins.' },
    { name: 'Number of bins', value: 'at most 1.7 × fewest', why: 'It was proved that first fit is never worse than that.' },
    { name: 'Largest things first', value: 'at most 11/9 × fewest + 6/9', why: 'Small things fill the gaps at the end. So this is better in most cases.' },
    { name: 'The fewest bins', value: 'NP-hard', why: 'No quick method is known that always finds them.' },
  ],
  use: ['Loading vans, cutting pipes and boards from long pieces, or saving files on disks.', 'Things that come one by one, and must be packed at once. First fit never has to look ahead.'],
  avoid: ['All things are known before. Then take the largest ones first.', 'The things have a width and a height. That is a different, harder problem.'],
  optimized: 'The optimized version takes the largest things first. A tree over the bins knows the most free room in each part. So the first bin that fits is found in O(log n), and the total time is O(n log n).',
}
