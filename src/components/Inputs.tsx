'use client'
import { type FormEvent, type ReactNode, useState, useSyncExternalStore } from 'react'
import { type GraphInput, graph, numbers, type Order, pickInt, points, shuffle } from '../engine/random.ts'
import { parseGraph, parseNumbers } from '../engine/parse.ts'
import type { Topic } from '../engine/types.ts'
import type { Op, TreeInput } from '../topics/avl-tree/algo.ts'
import type { KdInput } from '../topics/k-d-tree/algo.ts'
import type { Words } from '../topics/longest-common-subsequence/algo.ts'

interface Props<I> { value: I; onChange: (next: I) => void; min: number; max: number; heading: ReactNode }

const submit = (run: () => void) => (e: FormEvent) => {
  e.preventDefault()
  // On a phone this closes the keyboard, which would otherwise cover the picture.
  if (matchMedia('(pointer: coarse)').matches) (document.activeElement as HTMLElement).blur()
  run()
}
const Problem = ({ text }: { text: string }) => <p className="problem" role="alert">{text}</p>

function Size({ label, value, min, max, onChange }: { label: string; value: number; min: number; max: number; onChange: (n: number) => void }) {
  return (
    <label className="size">
      {label} <b>{value}</b>
      <input type="range" min={min} max={max} value={Math.min(value, max)} onChange={e => onChange(Number(e.target.value))} />
    </label>
  )
}

export function NumbersInput({ value, onChange, min, max, heading }: Props<number[]>) {
  const [text, setText] = useState(value.join(', '))
  const [problem, setProblem] = useState('')
  const [order, setOrder] = useState<Order>('random')
  const [shown, setShown] = useState(value)
  // The list can change from outside too: Compare shortens it for a picture with less room.
  if (value !== shown) {
    setShown(value)
    setText(value.join(', '))
    setProblem('')
  }
  const make = (n: number, o: Order) => {
    const next = numbers(n, o)
    setOrder(o)
    onChange(next)
  }
  const orders: [Order, string][] = [['random', 'Random'], ['nearly', 'Nearly sorted'], ['reversed', 'Reversed'], ['repeats', 'Many repeats']]
  return (
    <>
      <div className="choose">
        {heading}
        <form className="row" onSubmit={submit(() => {
          const next = parseNumbers(text, min, max)
          setProblem(typeof next === 'string' ? next : '')
          if (typeof next !== 'string') onChange(next)
        })}>
          <label className="grow">Your numbers
            <input value={text} onChange={e => setText(e.target.value)} inputMode="text" autoComplete="off" />
          </label>
          <button type="submit">Use these</button>
        </form>
        <Problem text={problem} />
      </div>
      <div className="extras">
        <fieldset className="chips"><legend>Or generate</legend>
          {orders.map(([o, name]) => <button type="button" key={o} onClick={() => make(Math.min(value.length, max), o)}>{name}</button>)}
        </fieldset>
        <Size label="How many" value={value.length} min={min} max={max} onChange={n => make(n, order)} />
      </div>
    </>
  )
}

const keysOf = (ops: Op[]) => {
  const keys = new Set<number>()
  for (const [op, k] of ops) op === 'insert' ? keys.add(k) : op === 'delete' && keys.delete(k)
  return keys
}

function KeysInput({ value, onChange, max, heading }: Props<TreeInput>) {
  const [text, setText] = useState("48")
  const [problem, setProblem] = useState('')
  const [size, setSize] = useState(9)
  const { ops } = value
  const act = (op: Op[0]) => {
    const key = Number(text)
    if (!/^\d{1,2}$/.test(text.trim()) || key < 1) return setProblem('Enter a whole number from 1 to 99.')
    const keys = keysOf(ops)
    if (op === 'insert' && keys.size >= max && !keys.has(key)) return setProblem(`The tree is full at ${max} keys. Delete one first.`)
    setProblem('')
    // Searches change nothing, so old ones are dropped to keep replays short.
    onChange({ ops: [...ops.filter(o => o[0] !== 'search'), [op, key]] })
  }
  const make = (n: number) => {
    setSize(n)
    setProblem('')
    onChange({ ops: shuffle(Array.from({ length: 99 }, (_, i) => i + 1)).slice(0, n).map((k): Op => ['insert', k]) })
  }
  return (
    <>
      <div className="choose">
        {heading}
        <form className="row" onSubmit={submit(() => act('insert'))}>
          <label>Key<input className="short" value={text} onChange={e => setText(e.target.value)} inputMode="numeric" autoComplete="off" /></label>
          <button type="submit">Insert</button>
          <button type="button" onClick={() => act('delete')}>Delete</button>
          <button type="button" onClick={() => act('search')}>Search</button>
        </form>
        <Problem text={problem} />
      </div>
      <div className="extras">
        <div className="chips">
          <button type="button" disabled={!ops.length} onClick={() => onChange({ ops: ops.slice(0, -1) })}>Undo last</button>
          <button type="button" disabled={!ops.length} onClick={() => onChange({ ops: [] })}>Clear</button>
          <button type="button" onClick={() => make(size)}>Random tree</button>
        </div>
        <Size label="Keys in a random tree" value={size} min={1} max={max} onChange={make} />
      </div>
    </>
  )
}

function EdgesInput({ value, onChange, max, heading }: Props<GraphInput>) {
  const [text, setText] = useState(value.edges.map(e => e.join(' ')).join('\n'))
  const [problem, setProblem] = useState('')
  const make = (n: number) => {
    const next = graph(n)
    setText(next.edges.map(e => e.join(' ')).join('\n'))
    setProblem('')
    onChange(next)
  }
  return (
    <>
      <div className="choose">
        {heading}
        <div className="row">
          <label>Start from
            <select value={value.start} onChange={e => onChange({ ...value, start: e.target.value })}>
              {value.nodes.map(n => <option key={n.id}>{n.id}</option>)}
            </select>
          </label>
          <button type="button" onClick={() => make(Math.min(value.nodes.length, max))}>New random graph</button>
        </div>
      </div>
      <div className="extras">
        <Size label="Nodes" value={value.nodes.length} min={2} max={max} onChange={make} />
        <details>
          <summary>Type your own graph</summary>
          <form onSubmit={submit(() => {
            const next = parseGraph(text, max)
            setProblem(typeof next === 'string' ? next : '')
            if (typeof next !== 'string') onChange(next)
          })}>
            <label>One edge on each line: two nodes, then the length
              <textarea rows={6} value={text} onChange={e => setText(e.target.value)} spellCheck={false} />
            </label>
            <Problem text={problem} />
            <button type="submit">Use this graph</button>
          </form>
        </details>
      </div>
    </>
  )
}

const PAIRS = [['STONE', 'LONGEST'], ['RAIPUR', 'RAIL'], ['PLANET', 'PLATE'], ['STREAM', 'MASTER'], ['CODING', 'DOING'], ['GRAPH', 'GAP']]

function WordsInput({ value, onChange, max, heading }: Props<Words>) {
  const [words, setWords] = useState(value)
  const [problem, setProblem] = useState('')
  const use = (w: Words) => {
    const next = { x: w.x.trim().toUpperCase(), y: w.y.trim().toUpperCase() }
    setWords(next)
    if (![next.x, next.y].every(s => /^[A-Z0-9]+$/.test(s) && s.length <= max)) return setProblem(`Use 1 to ${max} letters or digits in each word.`)
    setProblem('')
    onChange(next)
  }
  return (
    <>
      <div className="choose">
        {heading}
        <form className="row" onSubmit={submit(() => use(words))}>
          <label className="grow">First word<input value={words.x} onChange={e => setWords({ ...words, x: e.target.value })} autoComplete="off" autoCapitalize="characters" spellCheck={false} /></label>
          <label className="grow">Second word<input value={words.y} onChange={e => setWords({ ...words, y: e.target.value })} autoComplete="off" autoCapitalize="characters" spellCheck={false} /></label>
          <button type="submit">Use these</button>
        </form>
        <Problem text={problem} />
      </div>
      <div className="extras">
        <button type="button" onClick={() => {
          const [x, y] = PAIRS[(PAIRS.findIndex(p => p[0] === words.x) + 1) % PAIRS.length]
          use({ x, y })
        }}>Try another pair</button>
      </div>
    </>
  )
}

function PointsInput({ value, onChange, max, heading }: Props<KdInput>) {
  const { dims, query } = value
  const [at, setAt] = useState(['60', '45', '50'])
  const [problem, setProblem] = useState('')
  const make = (n: number, d = dims) => {
    setProblem('')
    onChange({ points: points(n, d), dims: d, query: null })
  }
  const read = (use: (p: number[]) => void) => {
    const p = at.slice(0, dims).map(Number)
    if (!at.slice(0, dims).every(v => /^\d{1,3}$/.test(v.trim())) || p.some(v => v > 100)) return setProblem('Use whole numbers from 0 to 100.')
    setProblem('')
    use(p)
  }
  return (
    <>
      <div className="choose">
        {heading}
        <form className="row" onSubmit={submit(() => read(p => onChange({ ...value, query: p })))}>
          {['x', 'y', 'z'].slice(0, dims).map((axis, k) => (
            <label key={axis}>{axis}<input className="short" value={at[k]} onChange={e => setAt(at.map((v, i) => (i === k ? e.target.value : v)))} inputMode="numeric" autoComplete="off" /></label>
          ))}
          <button type="submit">Find nearest</button>
          <button type="button" onClick={() => read(p => value.points.length >= max ? setProblem(`There is room for ${max} points.`) : onChange({ ...value, points: [...value.points, p], query: null }))}>Add point</button>
        </form>
        <Problem text={problem} />
      </div>
      <div className="extras">
        <div className="chips">
          <button type="button" onClick={() => onChange({ ...value, query: Array.from({ length: dims }, () => pickInt(3, 97)) })}>Random spot</button>
          <button type="button" onClick={() => make(Math.min(value.points.length, max))}>New points</button>
          {query && <button type="button" onClick={() => onChange({ ...value, query: null })}>Show the build</button>}
        </div>
        <label>Space
          <select value={dims} onChange={e => make(Math.min(value.points.length, max), Number(e.target.value) as KdInput['dims'])}>
            <option value={2}>2D plane</option>
            <option value={3}>3D cube</option>
          </select>
        </label>
        <Size label="Points" value={value.points.length} min={1} max={max} onChange={make} />
      </div>
    </>
  )
}

const panels = { numbers: NumbersInput, tree: KeysInput, graph: EdgesInput, words: WordsInput, points: PointsInput } as const

const never = () => () => {}

export function InputPanel({ topic, value, onChange, max, hint }: { topic: Topic; value: any; onChange: (next: any) => void; max: number; hint?: string }) {
  const Panel = panels[topic.input.kind] as (p: Props<any>) => ReactNode
  // Until the page has started, a press on Insert would make the browser reload it and lose what was typed.
  const started = useSyncExternalStore(never, () => true, () => false)
  const heading = <div className="ask"><h2>Try your own</h2>{hint && <p>{hint}</p>}</div>
  return <div className="inputs" inert={!started}><Panel value={value} onChange={onChange} min={topic.input.min} max={max} heading={heading} /></div>
}
