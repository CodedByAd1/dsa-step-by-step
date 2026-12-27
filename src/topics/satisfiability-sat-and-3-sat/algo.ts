import type { Tone, Topic } from '../../engine/types.ts'
import { type Clause, not, randomClauses, readClauses, shown, spoken, variables, writeClauses } from '../../engine/formula.ts'
import { names } from '../../engine/network.ts'
import { plural } from '../../engine/record.ts'
import { drawSearch, type Search, searcher } from '../../engine/search.ts'

function run(clauses: Clause[]) {
  const vars = variables(clauses)
  const wide = Math.max(...clauses.map(c => c.length))
  /** The literals that are true now. */
  let yes: string[] = []
  const isTrue = (c: Clause) => c.some(l => yes.includes(l))
  const isFalse = (c: Clause) => c.every(l => yes.includes(not(l)))
  const { step, counts, nodes, add, light, end } = searcher(['Choices tried', 'Dead ends'], () => [{
    id: 'c', title: 'each row needs one true letter', rows: clauses.map((_, i) => String(i + 1)),
    cells: clauses.map(c => Array.from({ length: wide }, (_, k) => {
      const l = c[k]
      if (!l) return { text: '', tone: 'sheet' as Tone }
      return { text: shown(l), tone: (yes.includes(l) ? 'done' : isFalse(c) ? 'red' : yes.includes(not(l)) ? 'dim' : 'idle') as Tone }
    })),
  }])
  const values = () => names(yes.map(l => (l[0] === '-' ? `${l[1]} = false` : `${l} = true`)))
  const root = add('?', -1, 'focus')
  light(0)
  step(0, `Can this formula become true? ¬ means “not”. Every one of the ${plural(clauses.length, 'clause')} needs at least one true literal. ${plural(vars.length, 'variable')} ${vars.length === 1 ? 'has' : 'have'} ${2 ** vars.length} settings.`)
  function attempt(k: number, parent: number): boolean {
    for (const l of [vars[k], not(vars[k])]) {
      yes = [...yes.slice(0, k), l]
      const node = add(shown(l), parent, 'look')
      light(node.id)
      counts['Choices tried']++
      const value = `${vars[k]} = ${l === vars[k] ? 'true' : 'false'}`
      const dead = clauses.findIndex(isFalse)
      const again = l !== vars[k] ? 'Go back, and try' : 'Try'
      if (dead >= 0) {
        counts['Dead ends']++
        node.tone = 'red'
        step(2, `${again} ${value}. Now clause ${dead + 1}, ${spoken(clauses[dead])}, has no literal left that could be true. This is a dead end.`)
        continue
      }
      if (clauses.every(isTrue)) {
        node.tone = 'done'
        const free = vars.slice(k + 1)
        step(3, `${again} ${value}. Now every clause has a true literal. The formula is true with ${values()}.${free.length ? ` ${names(free)} can be anything.` : ''}`)
        return true
      }
      const open = clauses.filter(c => !isTrue(c)).length
      step(l === vars[k] ? 5 : 6, `${again} ${value}. ${open === 1 ? 'One clause still needs' : `${open} clauses still need`} a true literal, and each can still get one. Go on with ${vars[k + 1]}.`)
      node.tone = 'focus'
      if (attempt(k + 1, node.id)) return true
      node.tone = 'red'
      yes = yes.slice(0, k)
    }
    return false
  }
  if (attempt(0, root.id)) {
    for (const n of nodes) if (n.way) n.tone = 'done'
    step(3, `The formula can be satisfied. Finding the values took ${plural(counts['Choices tried'], 'try').replace('trys', 'tries')}, but checking them takes only one look at each clause.`)
  } else {
    root.tone = 'red'
    yes = []
    light(0)
    step(6, `Both values of ${vars[0]} failed, so the formula can never become true. The dead ends saved us from trying all ${2 ** vars.length} settings one by one.`)
  }
  return end()
}

const topic: Topic<Clause[], Search> = {
  slug: 'satisfiability-sat-and-3-sat',
  title: 'Satisfiability: SAT and 3-SAT',
  input: { kind: 'text', min: 1, max: 8, phoneMax: 6 },
  text: {
    fields: ['Clauses, with - for “not”: A B -C / -A C'],
    samples: [
      ['-A -B / -A B -C / A C / -B -C D / -C -D'],
      ['A B / -A B / A -B / -A -B'],
      ['A B C / -A -B C / A -B -C / -A B -C'],
      ['A / -A B / -B C / -C D'],
      ['-A -B -C / -A -B C / -A B -C / -A B C / A -B D / A B -D / -C -D / C D'],
    ],
    read: ([text], max) => readClauses(text, 1, max, 4),
    show: clauses => [writeClauses(clauses)],
    make: n => randomClauses(n, n < 3 ? 3 : 4),
    size: clauses => clauses.length,
  },
  start: [['-A', '-B'], ['-A', 'B', '-C'], ['A', 'C'], ['-B', '-C', 'D'], ['-C', '-D']],
  legend: [['look', 'New choice'], ['focus', 'Chosen'], ['done', 'True'], ['red', 'Dead end']],
  pseudo: [
    'solve(formula, chosen values)',
    '  // each value may decide some clauses',
    '  if a clause is false, return false',
    '  if all clauses are true, return true',
    '  x = the next variable without a value',
    '  if solve(formula, x = true), return true',
    '  return solve(formula, x = false)',
  ],
  tall: true,
  run,
  draw: drawSearch,
}
export default topic
