import type { About } from '../../engine/types.ts'

export const about: About = {
  idea: 'The same binary tree can be stored in two ways: in an array, where the place of a node shows who its children are, or as nodes that hold links to their children.',
  picture: 'Seats in a cinema against a treasure hunt. With numbered seats you can work out where to go. In a treasure hunt, each place holds a note that says where the next one is.',
  how: [
    'In the array, the root is at place 0. The children of the node at place i are at places 2i + 1 and 2i + 2.',
    'The parent of the node at place i is at place (i − 1) / 2, rounded down. So you can also walk up without any links.',
    'A missing node still takes up its place in the array. If the tree has gaps, those places are wasted.',
    'As linked nodes, each node holds its key and two links. A missing child is a null link. Nothing is wasted, but you can only walk down.',
  ],
  cost: [
    { name: 'Find a child', value: 'O(1)', why: 'One small sum in the array, or one link in a node.' },
    { name: 'Find the parent', value: 'O(1)', why: 'Only in the array. Linked nodes need an extra link for this.' },
    { name: 'Array space', value: 'O(2^h)', why: 'h is the number of levels. A complete tree wastes nothing, but a tree that is one long chain wastes almost everything.' },
    { name: 'Linked space', value: 'O(n)', why: 'One key and two links for each node.' },
  ],
  use: ['Use the array for complete trees, such as a heap.', 'Use linked nodes when the tree changes its shape often, such as a search tree.'],
  avoid: ['Avoid the array when the tree is thin and deep. A chain of 20 nodes needs over a million places.', 'Avoid linked nodes when memory is very tight. The two links can be larger than the key.'],
  optimized: 'Both forms already reach a child in one step. Pick the one that fits the shape of your tree, so there is no separate optimized version.',
}
