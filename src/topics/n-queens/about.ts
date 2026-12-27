import type { About } from '../../engine/types.ts'

export const about: About = {
  idea: 'Put n queens on a board so that none attacks another. If you get stuck, take the last one back.',
  picture: 'You seat guests at a table, and some of them do not get along. You seat one after another. If nobody fits on the next chair, you ask the last guest to move, instead of sending everybody home.',
  how: [
    'Work row by row, because two queens can never share a row.',
    'Put a queen on the first field of the row that no queen above attacks.',
    'If a row has no safe field, the choice before it was wrong. Go back one row and move that queen on.',
    'When the last row has a queen, the puzzle is solved.',
  ],
  cost: [
    { name: 'Time', value: 'O(n!)', why: 'n choices in the first row, at most n − 1 in the second, and so on. Most of them are ruled out early.' },
    { name: 'Space', value: 'O(n)', why: 'One column for each row.' },
  ],
  use: ['Learning backtracking: build a solution step by step, and undo the last step when it cannot work.', 'Similar puzzles in which every choice limits the next ones, such as timetables.'],
  avoid: ['You need just one solution for a large n. There are formulas that give it directly.'],
  optimized: 'Counts all solutions. The attacked columns and diagonals are bits of three numbers, so all safe fields of a row are found with one calculation.',
}
