import type { About } from '../../engine/types.ts'

export const about: About = {
  idea: 'For data with many features: each node looks only at the few that tell its vectors apart.',
  picture: 'A doctor does not ask all hundred questions. The first few sort patients into groups. Within a group that all have fever, asking about fever again is useless, so the next question is another one.',
  how: [
    'Put the features in order, with the most important ones first.',
    'In a group of vectors, pass over all features that are the same for everybody.',
    'Use the first feature that differs, and cut the group where its largest gap is. Each part becomes a child.',
    'To find the most similar vector, a few features already show how far away a group must be at least.',
    'If that is not nearer than the best one so far, skip the whole group without reading its other features.',
  ],
  cost: [
    { name: 'A search', value: 'about O(d log n), at worst O(n·d)', why: 'n vectors with d features. How much is skipped depends on the data. If all vectors are about equally far away, everything is read.' },
    { name: 'Building', value: 'O(d · n log n)', why: 'If the groups are cut fairly evenly.' },
    { name: 'Space', value: 'O(n·d)', why: 'The vectors themselves, and a small node for each group.' },
  ],
  use: ['Pictures, sounds or texts that are described by dozens of numbers, when you look for similar ones.', 'Data in which a few features matter much more than the others.'],
  avoid: ['Points with two or three coordinates. A K-D tree or an R-tree is simpler.', 'Features that are all equally important and do not depend on each other. Hardly anything can be skipped.'],
  optimized: 'There is no separate version. This is a simplified TV-tree. The full one, by Lin, Jagadish and Faloutsos, has many children per node like a B-tree, and lets vectors come and go.',
}
