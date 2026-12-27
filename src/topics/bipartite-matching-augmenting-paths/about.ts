import type { About } from '../../engine/types.ts'

export const about: About = {
  idea: 'Pair up two groups so that as many as possible get a partner. If somebody finds nobody free, ask others to change partners.',
  picture: 'Students choose projects. If Asha wants a project that Ravi already has, she asks Ravi to take another one he likes. He may ask somebody else in turn. If the last one finds a free project, everybody moves.',
  how: [
    'Take the next person on the left.',
    'Go through everybody they fit with. If one is free, make the pair.',
    'If not, ask the partner of that one to look for somebody else, in the same way.',
    'If this works, everybody on the way moves, and there is one pair more.',
    'If nobody can move, the person stays alone. Go on with the next one.',
  ],
  cost: [
    { name: 'Time', value: 'O(V · E)', why: 'V is the number of nodes and E the number of edges. Each person on the left starts one search, and a search looks at each edge at most once.' },
    { name: 'Space', value: 'O(V)', why: 'The partners, and who was asked already.' },
  ],
  use: [
    'Jobs and workers, students and projects, taxis and passengers, when a pair either fits or does not.',
  ],
  avoid: [
    'The groups are very large. Hopcroft-Karp is faster.',
    'Some pairs are better than others. Then you need the Hungarian method.',
  ],
  optimized: 'The optimized version finds many paths in one round. It is called Hopcroft-Karp and has a page of its own.',
}
