import type { About } from '../../engine/types.ts'

export const about: About = {
  idea: 'It connects points to triangles that are as far from thin and pointed as possible.',
  picture: 'You stretch cloth over tent poles of different heights. Long thin pieces look wrong and tear, so you join each pole with those close to it.',
  how: [
    'Every three points have exactly one circle through them. The rule is: no other point may lie inside the circle around a triangle.',
    'Begin with one triangle, and add the other points one by one. This way is called Bowyer–Watson.',
    'Find all triangles whose circle contains the new point. They break the rule, so remove them. They always leave a single hole.',
    'Connect the new point with all corners of the hole. All new triangles obey the rule.',
    'If the point lies outside, connect it also with the parts of the border that it can see.',
  ],
  cost: [
    { name: 'This version', value: 'O(n²)', why: 'For each new point, all triangles are checked. There are about 2n of them.' },
    { name: 'Best methods', value: 'O(n log n)', why: 'Divide and conquer, a sweep line, or a search that walks to the right triangle.' },
    { name: 'Triangles', value: 'fewer than 2n', why: 'With h points on the border, there are 2n − 2 − h of them.' },
  ],
  use: ['Drawing hills from measured heights, on maps and in games.', 'Dividing a part into small pieces to calculate how it bends.', 'Finding the nearest neighbour of every point: it is always connected to it.'],
  avoid: ['Triangles that must follow given lines, such as roads. This needs the constrained version.', 'Four points on one circle have two right answers. Do not rely on getting a certain one.'],
  optimized: 'There is no separate version. Add the points in random order, and find the first broken triangle by walking from the last one towards the new point. Then only the neighbours have to be checked, and the usual time is O(n log n).',
}
