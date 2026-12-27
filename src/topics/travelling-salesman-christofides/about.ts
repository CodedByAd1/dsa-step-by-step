import type { About } from '../../engine/types.ts'

export const about: About = {
  idea: 'Take the shortest tree, and add a few roads so that you can walk it in one go.',
  picture: 'Can you draw a figure in one line, without lifting the pen? That works if an even number of lines meet at each point. So add a few short lines between the odd points, and then draw everything in one go.',
  how: [
    'Find a minimum spanning tree of the towns.',
    'Find all towns with an odd number of roads. There is always an even number of such towns.',
    'Join them in pairs, so that the pairs are as short as possible in total. This is a minimum matching.',
    'Now every town has an even number of roads. So a walk exists that uses each road exactly once and comes back.',
    'Follow this walk, but leave out towns that you have visited before.',
    'The tree is shorter than the shortest tour, and the pairs have at most half its length. So the result is less than 1.5 times as long.',
  ],
  cost: [
    { name: 'Time', value: 'O(n³)', why: 'The shortest pairs take the most time, with Edmonds\' blossom algorithm. All other steps are quicker.' },
    { name: 'Length of the tour', value: 'less than 1.5 × shortest', why: 'One tree and at most half a tour for the pairs.' },
    { name: 'Time of the code here', value: 'O(2^k · k + n²)', why: 'It finds the shortest pairs of the k odd towns by trying. That is simple, but good only for about 20 odd towns.' },
  ],
  use: ['You need a tour with a guarantee. For more than 40 years, no better limit was known for this problem.', 'A good start that is then improved by swapping roads.'],
  avoid: ['Lengths where a detour can be shorter than the direct way. Then the limit is lost.', 'Only a rough tour is needed. The method with only the spanning tree is much simpler.'],
  optimized: 'There is no separate version. For many towns, replace the search for the shortest pairs by the blossom algorithm, which takes O(n³). It is long, so real programs take it from a library.',
}
