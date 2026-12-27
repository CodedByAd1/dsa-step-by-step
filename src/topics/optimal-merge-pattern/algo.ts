import type { Topic } from '../../engine/types.ts'
import { drawJoins, joinAll, type JoinState } from '../../engine/joins.ts'
import { parseNumbers } from '../../engine/parse.ts'
import { pickInt } from '../../engine/random.ts'
import { plural, recorder } from '../../engine/record.ts'
import { letter } from '../../engine/table.ts'

function run(sizes: number[]) {
  const t = joinAll(sizes.map((weight, i) => ({ name: letter(i), weight })))
  let made = 0
  let lit: string[] = []
  let fresh = ''
  const { step, counts, frames } = recorder(['Records moved'], (): JoinState => t.look(made, j => (j.id === fresh ? 'move' : lit.includes(j.id) ? 'look' : j.kids ? 'done' : 'idle'), [
    { name: 'still to merge, smallest first', items: t.waiting(made).map(j => ({ id: `w${j.id}`, text: String(j.weight), tone: lit.includes(j.id) ? 'look' : j.id === fresh ? 'move' : 'idle' })), room: sizes.length, chars: 3 },
  ]))
  step(0, `Here are ${sizes.length} sorted files with their sizes. Merging two files moves every record in both. In which order should we merge them, so that the least is moved?`)
  for (const j of t.joins) {
    const [a, b] = j.kids!
    lit = [a.id, b.id]
    fresh = ''
    step(2, `The two smallest files have ${a.weight} and ${plural(b.weight, 'record')}.${made ? '' : ' Merge small files early, because their records will be moved again later.'}`)
    made++
    fresh = j.id
    lit = []
    counts['Records moved'] += j.weight
    step(3, `Merge them into one file of ${a.weight} + ${b.weight} = ${j.weight}. So far ${counts['Records moved']} records were moved.`)
  }
  fresh = ''
  step(5, `One file is left. In all, ${counts['Records moved']} records were moved. That is ${t.joins.map(j => j.weight).join(' + ')}, and no other order needs fewer.`)
  return frames
}

const topic: Topic<number[], JoinState> = {
  slug: 'optimal-merge-pattern',
  title: 'Optimal merge pattern',
  input: { kind: 'text', min: 2, max: 12, phoneMax: 8 },
  text: {
    fields: ['Sizes of your files'],
    samples: [['20 30 10 5 30'], ['2 3 5 7 9 13'], ['10 10 10 10'], ['40 1 2 3 30 25'], ['5 10 15']],
    read: ([text], max) => parseNumbers(text, 2, max),
    show: a => [a.join(' ')],
    make: n => Array.from({ length: n }, () => pickInt(1, 40)),
    size: a => a.length,
  },
  start: [20, 30, 10, 5, 30],
  legend: [['look', 'The two smallest'], ['move', 'Just merged'], ['done', 'Merged file']],
  pseudo: [
    'optimalMerge(files)',
    '  while more than one file is left',
    '    a, b = the two smallest files',
    '    merge them into one file of size a + b',
    '    cost = cost + a + b',
    '  return cost',
  ],
  tall: true,
  run,
  draw: drawJoins,
}
export default topic
