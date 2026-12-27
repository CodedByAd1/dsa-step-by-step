import type { Tone, Topic } from '../../engine/types.ts'
import { type Boards, drawBoards } from '../../engine/boards.ts'
import { type Jobs, jobsText } from '../../engine/jobs.ts'
import { names } from '../../engine/network.ts'
import { plural, recorder } from '../../engine/record.ts'
import { letter } from '../../engine/table.ts'

function run(jobs: Jobs) {
  let order = jobs.map(([deadline, profit], i) => ({ name: letter(i), deadline, profit }))
  const hours = Math.max(...jobs.map(j => j[0]))
  const slots: (string | null)[] = Array(hours).fill(null)
  const tones: Record<string, Tone> = {}
  let at = -1
  const { step, counts, frames } = recorder(['Profit', 'Hours checked'], (): Boards => ({
    ways: [[
      [{
        id: 'jobs', rows: ['profit', 'deadline'], cols: order.map(j => j.name), keys: order.map(j => j.name),
        cells: [order.map(j => ({ text: String(j.profit), tone: tones[j.name] ?? 'idle' })), order.map(j => ({ text: String(j.deadline), tone: tones[j.name] ?? 'idle' }))],
      }],
      [{ id: 'hours', title: 'the job for each hour', cols: slots.map((_, h) => String(h + 1)), cells: [slots.map((job, h) => (h === at ? { text: job ?? '', tone: job ? (tones[job] === 'move' ? 'move' : 'red') : 'look' } : job ? { text: job, tone: 'done' as const } : { text: '', open: true }))] }],
    ]],
  }))
  step(0, `Each of these ${plural(jobs.length, 'job')} takes one hour. It only pays if it is done by its deadline, counted in hours. Which jobs bring the most?`)
  order = [...order].sort((a, b) => b.profit - a.profit)
  step(1, `Sort the jobs by profit, the highest first. ${order[0].name} leads with ${order[0].profit}. There are ${plural(hours, 'hour')}, because no deadline is later.`)
  for (const j of order) {
    tones[j.name] = 'look'
    let done = false
    for (let h = j.deadline - 1; h >= 0; h--) {
      at = h
      counts['Hours checked']++
      if (slots[h]) {
        step(4, `${j.name} has to be done by hour ${j.deadline}. Hour ${h + 1} already belongs to ${slots[h]}. ${h ? 'Try one hour earlier.' : 'There is no earlier hour.'}`)
        continue
      }
      slots[h] = j.name
      tones[j.name] = 'move'
      counts.Profit += j.profit
      done = true
      step(5, `Hour ${h + 1} is free. Do ${j.name} there and earn ${j.profit}. ${h ? 'As late as possible, so that the early hours stay free for urgent jobs.' : 'It is the only hour left for it.'}`)
      break
    }
    at = -1
    tones[j.name] = done ? 'done' : 'dim'
    if (!done) step(6, `No hour up to ${j.deadline} is free, so ${j.name} is left out. The jobs already there all pay at least as much.`)
  }
  step(7, `Do ${names(slots.filter(s => s !== null))}. Together they bring ${counts.Profit}, and no other choice brings more.`)
  return frames
}

const topic: Topic<Jobs, Boards> = {
  slug: 'job-sequencing-with-deadlines-greedy',
  title: 'Greedy',
  input: { kind: 'text', min: 1, max: 10, phoneMax: 7, pairMax: 6 },
  text: jobsText,
  start: [[2, 60], [1, 100], [3, 20], [2, 40], [1, 20]],
  legend: [['look', 'Being checked'], ['red', 'Hour is taken'], ['done', 'Will be done'], ['dim', 'Left out']],
  pseudo: [
    'jobSequencing(jobs)',
    '  sort the jobs by profit, highest first',
    '  for each job',
    '    for hour = deadline down to 1',
    '      if the hour is taken, go on',
    '      else do the job in this hour, stop',
    '    if no hour was free, leave the job out',
    '  return the hours',
  ],
  run,
  draw: drawBoards,
}
export default topic
