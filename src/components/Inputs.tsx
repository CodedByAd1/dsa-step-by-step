'use client'
import { type FormEvent, type ReactNode, useState, useSyncExternalStore } from 'react'
import { type GraphInput, randomGraph, readGraph, writeGraph } from '../engine/graphs.ts'
import { numbers, type Order, pickInt, points, shuffle } from '../engine/random.ts'
import { parseNumbers } from '../engine/parse.ts'
import type { Action, Op, OpsInput, Topic } from '../engine/types.ts'
import type { Loop } from '../topics/cycle-detection-tortoise-and-hare/algo.ts'
import type { KdInput } from '../topics/k-d-tree/algo.ts'

interface Props<I> { topic: Topic; value: I; onChange: (next: I) => void; min: number; max: number; heading: ReactNode }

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
      {label} <b>{Math.min(value, max)}</b>
      <input type="range" min={min} max={max} value={Math.min(value, max)} onChange={e => onChange(Number(e.target.value))} />
    </label>
  )
}

function NumbersInput({ topic, value, onChange, min, max, heading }: Props<number[]>) {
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
  const orders: [Order, string][] = topic.input.plain ? [['random', 'Random numbers']] : [['random', 'Random'], ['nearly', 'Nearly sorted'], ['reversed', 'Reversed'], ['repeats', 'Many repeats']]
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

function OpsPanel({ topic, value, onChange, max, heading }: Props<OpsInput<any>>) {
  const { word, asks = 'Key', actions, top = 99, second = ['Position', 0, 99], words, full, degree } = topic.ops!
  const fill = actions.find(a => a.adds)!
  // Where only adding needs a key, a fresh one is ready after each press.
  const onlyAdds = actions.every(a => !a.takes || a.adds)
  const random = () => String(pickInt(1, top))
  const [other, low, high] = second
  const [chosen, setChosen] = useState(fill)
  const [key, setKey] = useState(words ? words[0] : String(Math.min(48, top)))
  const [place, setPlace] = useState('2')
  const [problem, setProblem] = useState('')
  const [size, setSize] = useState(Math.min(5, max))
  const { ops } = value
  // Many buttons would push the picture down, so they become one list.
  const many = actions.length > (degree ? 3 : 4)

  const act = ({ op, takes, adds }: Action) => {
    const whole = (text: string, low: number, high: number) => /^\d{1,2}$/.test(text.trim()) && Number(text) >= low && Number(text) <= high
    const typed = words ? key.trim().toLowerCase() : Number(key)
    if (takes && words && !/^[a-z]{1,6}$/.test(String(typed))) return setProblem('Enter a word of 1 to 6 letters, from a to z.')
    if (takes && !words && !whole(key, 1, top)) return setProblem(`Enter a whole number from 1 to ${top} as the ${asks.toLowerCase()}.`)
    if (takes === 'place' && !whole(place, low, high)) return setProblem(low ? `Enter a whole number from ${low} to ${high} as the ${other.toLowerCase()}.` : 'Enter a position, such as 0, 1 or 2.')
    const next: Op<any> = !takes ? [op] : takes === 'key' ? [op, typed] : [op, typed, Number(place)]
    if (adds && full?.(ops, typed, max)) return setProblem(`The ${word} is full at ${max} ${words ? 'words' : 'keys'}. Delete one first.`)
    setProblem('')
    if (onlyAdds && takes) setKey(random())
    const looks = new Set(actions.filter(a => a.looks).map(a => a.op))
    onChange({ ...value, ops: [...ops.filter(o => !looks.has(o[0])), next] })
  }
  const make = (n: number) => {
    setSize(n)
    setProblem('')
    const keys = words ? shuffle(words.slice()).slice(0, n) : top < 99 ? Array.from({ length: n }, () => pickInt(1, top)) : shuffle(Array.from({ length: 99 }, (_, i) => i + 1)).slice(0, n)
    onChange({ ...value, ops: keys.map((k): Op<any> => (fill.takes === 'place' ? [fill.op, k, pickInt(low, high)] : [fill.op, k])) })
  }
  const buttons = many ? [chosen] : actions
  return (
    <>
      <div className="choose">
        {heading}
        <form className="row" onSubmit={submit(() => act(many ? chosen : fill))}>
          {degree && <label>Degree
            <select value={value.degree ?? degree} onChange={e => onChange({ ...value, degree: Number(e.target.value) })}>
              {[3, 4, 5, 6].map(d => <option key={d}>{d}</option>)}
            </select>
          </label>}
          {many && <label className="what">What to do
            <select value={chosen.op} onChange={e => setChosen(actions.find(a => a.op === e.target.value)!)}>
              {actions.map(a => <option key={a.op} value={a.op}>{a.label}</option>)}
            </select>
          </label>}
          <label>{asks}<input className={words ? 'word' : 'short'} value={key} onChange={e => setKey(e.target.value)} disabled={many && !chosen.takes} inputMode={words ? 'text' : 'numeric'} autoComplete="off" autoCapitalize="off" spellCheck={false} /></label>
          {actions.some(a => a.takes === 'place') && <label>{other}<input className="short" value={place} onChange={e => setPlace(e.target.value)} disabled={many && chosen.takes !== 'place'} inputMode="numeric" autoComplete="off" /></label>}
          {buttons.map((a, i) => <button key={a.op} type={i ? 'button' : 'submit'} onClick={i ? () => act(a) : undefined}>{many ? 'Do it' : a.label}</button>)}
        </form>
        <Problem text={problem} />
      </div>
      <div className="extras">
        <div className="chips">
          <button type="button" disabled={!ops.length} onClick={() => onChange({ ...value, ops: ops.slice(0, -1) })}>Undo last</button>
          <button type="button" disabled={!ops.length} onClick={() => onChange({ ...value, ops: [] })}>Clear</button>
          <button type="button" onClick={() => make(size)}>Random {word}</button>
        </div>
        <Size label={`Size of a random ${word}`} value={size} min={1} max={max} onChange={make} />
      </div>
    </>
  )
}

function EdgesInput({ topic, value, onChange, min, max, heading }: Props<GraphInput>) {
  const kind = topic.graph!
  const [text, setText] = useState(() => writeGraph(value, kind))
  const [problem, setProblem] = useState('')
  const show = (next: GraphInput) => {
    setText(writeGraph(next, kind))
    setProblem('')
    onChange(next)
  }
  const make = (n: number) => show(randomGraph(kind, n, !!value.directed))
  const like = kind.number ? `two nodes, then the ${kind.number}` : kind.shape === 'sides' ? 'a letter and a number' : 'two nodes'
  return (
    <>
      <div className="choose">
        {heading}
        <div className="row">
          {(kind.ends ?? []).map((name, k) => {
            const key = k ? 'end' : 'start'
            const other = kind.ends![1] && value[k ? 'start' : 'end']
            return (
              <label key={name}>{name}
                <select value={value[key]} onChange={e => onChange({ ...value, [key]: e.target.value })}>
                  {value.nodes.filter(n => n.id !== other).map(n => <option key={n.id}>{n.id}</option>)}
                </select>
              </label>
            )
          })}
          {kind.directed === 'choice' && <label>Edges
            <select value={value.directed ? 'one' : 'both'} onChange={e => {
              const directed = e.target.value === 'one'
              // Two edges in opposite directions would become the same edge twice.
              const edges = directed ? value.edges : value.edges.filter(([a, b], i) => !value.edges.slice(0, i).some(([p, q]) => p === b && q === a))
              show({ ...value, directed, edges })
            }}>
              <option value="both">go both ways</option>
              <option value="one">go one way</option>
            </select>
          </label>}
          <button type="button" onClick={() => make(Math.min(value.nodes.length, max))}>New random graph</button>
        </div>
      </div>
      <div className="extras">
        <Size label="Nodes" value={value.nodes.length} min={min} max={max} onChange={make} />
        <details>
          <summary>Type your own graph</summary>
          <form onSubmit={submit(() => {
            const next = readGraph(text, max, kind, value)
            if (typeof next === 'string') setProblem(next)
            else show(next)
          })}>
            <label>One edge on each line: {like}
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

function TextInput({ topic, value, onChange, min, max, heading }: Props<unknown>) {
  const { fields, samples, read, show, make, size } = topic.text!
  const [texts, setTexts] = useState(() => show(value))
  const [problem, setProblem] = useState('')
  const [sample, setSample] = useState(0)
  const [shown, setShown] = useState(value)
  const narrow = (i: number) => (samples.every(s => s[i].length <= 3) ? 'short' : samples.every(s => /^[\d ]{1,8}$/.test(s[i])) ? 'word' : undefined)
  // A tap on the picture changes the input too.
  if (value !== shown) {
    setShown(value)
    setTexts(show(value))
    setProblem('')
  }
  const use = (typed: string[]) => {
    const next = read(typed, max)
    setProblem(typeof next === 'string' ? next : '')
    if (typeof next === 'string') return setTexts(typed)
    setTexts(show(next))
    onChange(next)
  }
  // An example that is too long for this screen is left out.
  const fitting = samples.filter(s => typeof read(s, max) !== 'string')
  return (
    <>
      <div className="choose">
        {heading}
        <form className="row" onSubmit={submit(() => use(texts))}>
          {fields.map((field, i) => (typeof field !== 'string' ? (
            <label key={field[0]}>{field[0]}
              <select value={texts[i]} onChange={e => use(texts.map((old, k) => (k === i ? e.target.value : old)))}>
                {field[1].map(choice => <option key={choice}>{choice}</option>)}
              </select>
            </label>
          ) : (
            // A field for a few small numbers leaves the room to the list beside it.
            <label className={narrow(i) ? undefined : 'grow'} key={field}>{field}
              <input className={narrow(i)} value={texts[i]} onChange={e => setTexts(texts.map((old, k) => (k === i ? e.target.value : old)))} autoComplete="off" autoCapitalize="off" spellCheck={false} />
            </label>
          )))}
          <button type="submit">Use {fields.filter(f => typeof f === 'string').length > 1 ? 'these' : 'this'}</button>
        </form>
        <Problem text={problem} />
      </div>
      <div className="extras">
        <button type="button" onClick={() => {
          const next = (sample + 1) % fitting.length
          setSample(next)
          use(fitting[next])
        }}>Try another example</button>
        {make && <button type="button" onClick={() => onChange(make(Math.min(size!(value), max)))}>Random</button>}
        {make && max > min && <Size label="How many" value={size!(value)} min={min} max={max} onChange={n => onChange(make(n))} />}
      </div>
    </>
  )
}

function LoopInput({ value, onChange, min, max, heading }: Props<Loop>) {
  const { n, back } = value
  const letter = (i: number) => String.fromCharCode(65 + i)
  return (
    <>
      <div className="choose">
        {heading}
        <div className="row">
          <label>The last node, {letter(n - 1)}, points at
            <select value={back ?? ''} onChange={e => onChange({ n, back: e.target.value === '' ? null : Number(e.target.value) })}>
              <option value="">null, so no loop</option>
              {Array.from({ length: n }, (_, i) => <option key={i} value={i}>{letter(i)}</option>)}
            </select>
          </label>
          <button type="button" onClick={() => onChange({ n, back: pickInt(0, n - 1) })}>Random loop</button>
        </div>
      </div>
      <div className="extras">
        <Size label="Nodes" value={n} min={min} max={max} onChange={k => onChange({ n: k, back: back !== null && back >= k ? k - 1 : back })} />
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

const panels = { numbers: NumbersInput, ops: OpsPanel, graph: EdgesInput, text: TextInput, points: PointsInput, loop: LoopInput } as const

const never = () => () => {}

export function InputPanel({ topic, value, onChange, max, hint }: { topic: Topic; value: any; onChange: (next: any) => void; max: number; hint?: string }) {
  const Panel = panels[topic.input.kind] as (p: Props<any>) => ReactNode
  // Until the page has started, a press on Insert would make the browser reload it and lose what was typed.
  const started = useSyncExternalStore(never, () => true, () => false)
  const heading = <div className="ask"><h2>Try your own</h2>{hint && <p>{hint}</p>}</div>
  return <div className="inputs" inert={!started}><Panel topic={topic} value={value} onChange={onChange} min={topic.input.min} max={max} heading={heading} /></div>
}
