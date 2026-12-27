import type { Topic } from '../../engine/types.ts'
import { type Jobs, jobsText } from '../../engine/jobs.ts'
import { names } from '../../engine/network.ts'
import { plural } from '../../engine/record.ts'
import { drawSearch, type Search, searcher } from '../../engine/search.ts'
import { letter } from '../../engine/table.ts'

interface Spot { id: number; level: number; lost: number; most: number; took: boolean[] }

function run(jobs: Jobs) {
  const list = jobs.map(([deadline, profit], i) => ({ name: letter(i), deadline, profit })).sort((a, b) => b.profit - a.profit)
  const n = list.length
  const all = list.reduce((p, j) => p + j.profit, 0)
  const chosen = (took: boolean[]) => list.filter((_, i) => took[i]).sort((a, b) => a.deadline - b.deadline)
  const late = (took: boolean[]) => chosen(took).find((j, i) => j.deadline <= i)
  let shown: Spot | null = null
  let bad = false
  let best: Spot | null = null
  const s = searcher(['Tree nodes', 'Profit'], () => [{
    id: 'jobs', title: shown ? `lost so far: ${shown.lost}` : 'the jobs',
    cols: list.map(j => j.name), rows: ['profit', 'deadline'],
    cells: [list.map(j => String(j.profit)), list.map(j => String(j.deadline))].map(row => row.map((text, i) => ({
      text, tone: shown?.took[i] === undefined ? 'idle' as const : shown.took[i] ? (bad ? 'red' as const : 'done' as const) : 'dim' as const,
    }))),
  }])
  const { step, counts, add, light, nodes } = s
  const rest = (level: number) => list.slice(level).reduce((p, j) => p + j.profit, 0)
  step(0, `Each job takes one hour, and only pays if it is done by its deadline. Which jobs should be left out, so that the least profit is lost? Sort them by profit first.`)
  const root: Spot = { id: add('', -1, 'look', '0').id, level: 0, lost: 0, most: all, took: [] }
  best = shown = root
  let live = [root]
  counts['Tree nodes']++
  step(1, `Nothing is decided and nothing is lost yet. At worst, all jobs are left out, which loses ${all}. The number under a node says what is lost for certain.`)
  for (;;) {
    const good = live.filter(q => q.lost < best!.most)
    if (!good.length) break
    const q = good.reduce((a, b) => (b.lost < a.lost || (b.lost === a.lost && b.level > a.level) ? b : a))
    live = live.filter(x => x !== q)
    shown = q
    bad = false
    light(q.id)
    nodes[q.id].tone = 'look'
    const job = list[q.level]
    step(3, `${good.length > 1 ? `Of the ${good.length} open nodes, take the one that has lost the least, ${q.lost}.` : `Only one node is open. It has lost ${q.lost}.`} Decide about ${job.name}: profit ${job.profit}, deadline ${job.deadline}.`)
    for (const take of [true, false]) {
      const took = [...q.took, take]
      const lost = q.lost + (take ? 0 : job.profit)
      const kid: Spot = { id: 0, level: q.level + 1, lost, most: lost + rest(q.level + 1), took }
      const stuck = take && late(took)
      const node = add(`${take ? '+' : '−'}${job.name}`, q.id, 'move', stuck ? undefined : String(lost))
      kid.id = node.id
      counts['Tree nodes']++
      shown = kid
      bad = !!stuck
      light(node.id)
      if (stuck) {
        node.tone = 'red'
        const due = chosen(took).filter(j => j.deadline <= stuck.deadline)
        step(5, `Do ${job.name}: then ${names(due.map(j => j.name))} all have to be done by hour ${stuck.deadline}, and that is ${plural(due.length, 'job')} for ${plural(stuck.deadline, 'hour')}. Not possible, so close it.`)
        continue
      }
      const better = kid.most < best.most
      const closed = !better && lost >= best.most
      if (better) {
        if (nodes[best.id].tone === 'done') nodes[best.id].tone = 'idle'
        best = kid
        counts.Profit = all - kid.most
      }
      step(better ? 6 : 7, `${take ? `Do ${job.name}: ${lost} is lost so far.` : `Leave ${job.name} out: ${q.lost ? `${q.lost} + ${job.profit} = ` : ''}${lost} is lost.`} ${better
        ? `${rest(kid.level) ? `Even without all later jobs, only ${kid.most} would be lost.` : 'Every job is decided.'} That is the best so far.`
        : closed ? `We already know a way that loses only ${best.most}, so close it.` : 'It stays open.'}`)
      node.tone = closed ? 'red' : 'idle'
      if (!closed) live.push(kid)
    }
    bad = false
    nodes[q.id].tone = 'dim'
    if (best !== root) nodes[best.id].tone = 'done'
    const out = live.filter(x => x !== best && x.lost >= best!.most)
    if (out.length) {
      out.forEach(x => { nodes[x.id].tone = 'red' })
      live = live.filter(x => !out.includes(x))
      shown = best
      light(best.id)
      step(7, `The best way so far loses ${best.most}. ${out.length > 1 ? `${out.length} open nodes have lost at least that much, so close them.` : `One open node has already lost ${out[0].lost}, so close it.`}`)
    }
  }
  shown = best
  light(best.id)
  nodes[best.id].tone = 'done'
  const jobsDone = chosen(best.took).map(j => j.name)
  step(8, `No open node can lose less than ${best.most}. So do ${names(jobsDone)}, in this order. They bring ${all} − ${best.most} = ${all - best.most}. Only ${plural(counts['Tree nodes'], 'node')} of ${2 ** (n + 1) - 1} had to be looked at.`)
  return s.end()
}

const topic: Topic<Jobs, Search> = {
  slug: 'job-sequencing-with-deadlines-branch-and-bound',
  title: 'Branch and bound',
  input: { kind: 'text', min: 1, max: 6, phoneMax: 5 },
  text: jobsText,
  start: [[2, 60], [1, 100], [3, 20], [2, 40], [1, 20]],
  legend: [['idle', 'Open'], ['look', 'Being split'], ['move', 'New'], ['red', 'Closed'], ['done', 'Best so far']],
  pseudo: [
    'jobSequencing(jobs)',
    '  open = {nothing decided}, best = all lost',
    '  while an open node has lost < best',
    '    q = open node that has lost the least',
    '    for both: do the next job, or not',
    '      if a deadline is missed, close it',
    '      best = min(best, lost + all the rest)',
    '      if its lost >= best, close it',
    '  return the jobs of the best node',
  ],
  tall: true,
  run,
  draw: drawSearch,
}
export default topic
