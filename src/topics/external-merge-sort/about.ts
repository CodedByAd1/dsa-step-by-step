import type { About } from '../../engine/types.ts'

export const about: About = {
  idea: 'Sort a file that does not fit in memory: sort one memory-full at a time, then merge the sorted pieces.',
  picture: 'You must sort ten thousand answer sheets, but your desk holds only a hundred. Sort a hundred at a time and put each pile on the floor. Then take the top sheet of each pile, and keep moving the smallest one to the finished pile.',
  how: [
    'Read as many numbers as memory can hold. Sort them and write them to the disk. This sorted piece is called a run.',
    'Repeat until the whole file has become runs.',
    'Read only the front of each run into memory. Write the smallest number to the output, and read the next one from the run it came from.',
    'If there are more runs than memory can merge at once, merge them in groups, and repeat with the longer runs.',
  ],
  cost: [
    { name: 'Time in memory', value: 'O(n log n)', why: 'It is a merge sort, so it compares about as often.' },
    { name: 'Passes over the file', value: 'O(log(n / M))', why: 'M is how many numbers fit in memory. One pass makes n / M runs, and each merge pass joins M − 1 of them into one.' },
    { name: 'Memory', value: 'O(M)', why: 'You choose M. The file can be any size.' },
    { name: 'Space on the disk', value: 'O(n)', why: 'The runs are a second copy of the file.' },
  ],
  use: ['The data is larger than memory, such as a database table or a log of many gigabytes.'],
  avoid: ['The data fits in memory. An ordinary sort is much faster.'],
  optimized: 'Keeps the front numbers in a min-heap, so finding the smallest of k runs takes O(log k) steps and not k. The picture reads one number at a time. Real programs read a block of thousands, because each trip to the disk is slow.',
}
