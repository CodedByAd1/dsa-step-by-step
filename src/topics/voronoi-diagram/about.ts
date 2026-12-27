import type { About } from '../../engine/types.ts'

export const about: About = {
  idea: 'It divides the plane into areas, and each area belongs to the point that is nearest.',
  picture: 'There are several schools in a town, and each child goes to the nearest one. Colour the town by school, and you have drawn a Voronoi diagram.',
  how: [
    'Give the whole map to the first point.',
    'Take the nearest other point. Draw the line exactly in the middle between the two. Beyond it, the other point is nearer, so cut that part off.',
    'Do the same with the next points, always the nearest first.',
    'If the next point is more than twice as far away as the farthest corner of the area, stop. Neither it nor any later one can cut off anything.',
    'Repeat this for every point. The areas fit together exactly.',
  ],
  cost: [
    { name: 'This version', value: 'O(n² log n)', why: 'For each of n points, the others are sorted by distance. Usually only a few of them cut the area.' },
    { name: 'Fortune’s sweep', value: 'O(n log n)', why: 'It draws all areas at once with a sweep line. This is the best possible time.' },
    { name: 'Size of the diagram', value: 'O(n)', why: 'An area has fewer than 6 sides on average, however many points there are.' },
  ],
  use: ['Which hospital, shop or phone tower is nearest to each place?', 'Finding the best place for a new shop: a corner of the diagram that is far from all others.', 'Drawing natural patterns, such as cells or cracked earth.'],
  avoid: ['Only one question about the nearest point. Just measure all distances, or use a K-D tree.', 'Distances along streets. The diagram uses straight lines.'],
  optimized: 'There is no separate version. The usual fast way is to build the Delaunay triangulation, and to connect the middle points of the circles around neighbouring triangles. Those are the corners of the Voronoi diagram.',
}
