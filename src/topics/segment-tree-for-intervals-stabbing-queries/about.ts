import type { About } from '../../engine/types.ts'

export const about: About = {
  idea: 'Write each interval into a few nodes of a tree. One way down then finds all that contain a place.',
  picture: 'A teacher is free from Monday to Wednesday morning. Instead of marking every hour, you write the name on “Monday”, on “Tuesday” and on “Wednesday morning”. To see who is free on Tuesday at 10, you read the notes for the week, for the day, for the morning and for that hour.',
  how: [
    'Build a tree of nodes over all places, as in a segment tree.',
    'To store an interval, begin at the top. If a node lies completely inside it, write its name there and stop. If a node only touches it, go on to both halves.',
    'So each interval stands in at most two nodes per level.',
    'For a question, go from the top down to the place, and collect the names in all nodes on the way.',
  ],
  cost: [
    { name: 'Storing one', value: 'O(log m)', why: 'At most two nodes on each level take the name. There are m places.' },
    { name: 'A question', value: 'O(log m + k)', why: 'One node on each level, and the k names that are found.' },
    { name: 'Space', value: 'O(m + n log m)', why: 'Each of the n names is written up to 2 log m times.' },
  ],
  use: ['Many questions such as “who is busy at this time?” for intervals that are known.', 'Computer graphics and geometry: which edges does a line cross?'],
  avoid: ['Little memory. An interval tree stores each interval only once.', 'You ask for all intervals that touch another interval. An interval tree can do that too.'],
  optimized: 'There is no separate version. If the places are large or not whole numbers, sort all ends first and number them 1, 2, 3 … Then the tree needs only about 4n nodes.',
}
