import type { Tone, Topic } from '../../engine/types.ts'
import { plural, recorder } from '../../engine/record.ts'
import { drawSquares, field, rowsOf, squareAt, type Squares } from '../../engine/squares.ts'

/** Each text is a row of the maze, where # is a wall and . is free. */
export type Maze = string[]
const ways: [string, number, number][] = [['down', 1, 0], ['right', 0, 1], ['up', -1, 0], ['left', 0, -1]]

function run(maze: Maze) {
  const [n, m] = [maze.length, maze[0].length]
  const path: [number, number][] = [[0, 0]]
  const dead = new Set<string>()
  let over = false
  const on = (r: number, c: number) => path.some(p => p[0] === r && p[1] === c)
  const { step, counts, frames } = recorder(['Steps forward', 'Steps back'], (): Squares => ({
    named: true,
    path: path.slice(),
    rows: [],
    cells: maze.map((row, r) => [...row].map((x, c) => {
      const here = path.at(-1)!
      const tone: Tone = x === '#' ? 'black' : over && on(r, c) ? 'done' : here[0] === r && here[1] === c ? 'look' : on(r, c) ? 'focus' : dead.has(`${r},${c}`) ? 'red' : 'dim'
      return { tone, text: !r && !c ? 'S' : r === n - 1 && c === m - 1 ? 'E' : undefined }
    })),
  }))
  step(0, `A rat stands at S and wants to get to E. Dark fields are walls. It always tries down first, then right, up and left.`)
  const go = (): boolean => {
    const [r, c] = path.at(-1)!
    if (r === n - 1 && c === m - 1) return true
    let came = ''
    for (const [name, dr, dc] of ways) {
      const [a, b] = [r + dr, c + dc]
      if (maze[a]?.[b] !== '.' || on(a, b) || dead.has(`${a},${b}`)) continue
      path.push([a, b])
      counts['Steps forward']++
      step(5, `${came ? `Back at ${field(r, c)}, try the next way: ` : `From ${field(r, c)} `}go ${name} to ${field(a, b)}.`)
      if (go()) return true
      dead.add(`${a},${b}`)
      path.pop()
      counts['Steps back']++
      came = name
      step(7, `${field(a, b)} has no way on: only walls and fields where the rat has been. Mark it, and go back to ${field(r, c)}.`)
    }
    return false
  }
  over = go()
  if (over) step(1, `The rat is at E. The way has ${plural(path.length - 1, 'step')}. ${counts['Steps back'] ? `It also went ${plural(counts['Steps back'], 'step')} forward and back for nothing.` : ''} This may not be the shortest way.`)
  else step(8, `The rat is back at S, and every field it could reach was tried. The walls close off E, so there is no way.`)
  return frames
}

const topic: Topic<Maze, Squares> = {
  slug: 'rat-in-a-maze',
  title: 'Rat in a maze',
  input: { kind: 'text', min: 2, max: 8, phoneMax: 8 },
  text: {
    fields: ['Rows of the maze: # is a wall, . is free'],
    samples: [
      ['...#. / .#.#. / .#... / .###. / ...#.'], ['.... / .##. / ..#. / #...'], ['.#... / .#.#. / .#.#. / .#.#. / ...#.'],
      ['...#.... / .#...##. / .#.#.... / ...#.##. / ##.#.#.. / ...#.#.# / .#...#.. / .#.#....'], ['...... / .####. / .#.... / .#.### / .#.... / .####.'], ['..#. / .#.. / ...# / .#..'],
    ],
    read([text], max) {
      const rows = rowsOf(text)
      const odd = rows.findIndex(r => !/^[.#]+$/.test(r))
      if (odd >= 0) return `Row ${odd + 1} may only have # for a wall and . for a free field, such as ..#.`
      const wrong = rows.findIndex(r => r.length !== rows[0].length)
      if (wrong > 0) return `Row ${wrong + 1} has ${plural(rows[wrong].length, 'field')}, but the first row has ${rows[0].length}.`
      if (rows.length > max || rows[0].length > max || rows.length < 2 || rows[0].length < 2) return `Use 2 to ${max} rows of 2 to ${max} fields.`
      return rows[0][0] === '#' || rows.at(-1)!.at(-1) === '#' ? 'The first field and the last field must be free.' : rows
    },
    show: maze => [maze.join(' / ')],
  },
  start: ['...#.', '.#.#.', '.#...', '.###.', '...#.'],
  legend: [['look', 'The rat'], ['focus', 'Its way'], ['red', 'Dead end'], ['done', 'Way out']],
  pseudo: [
    'walk(field)',
    '  if the field is the exit, return true',
    '  mark the field as visited',
    '  for each way: down, right, up, left',
    '    if the next field is free and new',
    '      go there',
    '      if walk(next field), return true',
    '      go back',
    '  return false',
  ],
  tall: true,
  run,
  draw: drawSquares,
  tap(maze, state, box, x, y) {
    const hit = squareAt(state, box, x, y)
    if (!hit) return null
    const [r, c] = hit
    if (r + c === 0 || (r === maze.length - 1 && c === maze[0].length - 1)) return null
    return maze.map((row, i) => (i === r ? row.slice(0, c) + (row[c] === '#' ? '.' : '#') + row.slice(c + 1) : row))
  },
  tapHint: 'Tap a field to set a wall.',
}
export default topic
