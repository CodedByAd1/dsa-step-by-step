'use client'
import { startTransition, use, useCallback, useMemo, useState } from 'react'
import { groups, topics } from '../data/registry.ts'
import { roomFor, shorten } from '../engine/record.ts'
import type { Box, Frame, Topic } from '../engine/types.ts'
import { Controls } from './Controls.tsx'
import { InputPanel } from './Inputs.tsx'
import { loadTopic } from './loaders.ts'
import { Stage } from './Stage.tsx'
import { usePlayback } from './usePlayback.ts'
import { useSmall } from './useSmall.ts'

const nameOf = (slug: string) => topics.find(t => t.slug === slug)!.name

export function Compare() {
  const [group, setGroup] = useState(groups[0])
  return (
    <>
      <header className="title">
        <h1>Compare two algorithms</h1>
        <p className="lead">Both get the same input and move one step at a time, so the one that finishes first needed fewer steps.</p>
        <label className="kind">What to compare
          <select value={group.name} onChange={e => {
            const next = groups.find(g => g.name === e.target.value)!
            startTransition(() => setGroup(next))
          }}>
            {groups.map(g => <option key={g.name}>{g.name}</option>)}
          </select>
        </label>
      </header>
      <Pair key={group.name} group={group} />
    </>
  )
}

function Pair({ group }: { group: typeof groups[number] }) {
  const [slugs, setSlugs] = useState<string[]>(group.first)
  const pair = [use(loadTopic(slugs[0])), use(loadTopic(slugs[1]))]
  const small = useSmall()
  const [chosen, setInput] = useState(group.start ?? pair[0].start)
  // Two trees with a degree get the same one, so that the comparison is fair.
  const usual = pair[0].ops?.degree ?? pair[1].ops?.degree
  const degree = usual && (chosen.degree ?? usual)
  // Some pictures have room for fewer numbers than others, and both sides must get the same list.
  const max = Math.min(...pair.map(t => roomFor(t, degree, small ? t.input.phoneMax : t.input.pairMax ?? t.input.max)))
  const input = useMemo(() => shorten(pair[0], degree ? { ...chosen, degree } : chosen, max), [pair[0], chosen, degree, max])
  const runs = useMemo(() => pair.map(t => t.run(input)), [pair[0], pair[1], input])
  // Only operations that both sides know.
  const [{ ops }, other] = pair
  // One side may ask for more than the other, such as a sorted list.
  const left = other.text?.strict ? other : group.graph ? { ...pair[0], graph: group.graph } : ops ? { ...pair[0], ops: { ...ops, degree, actions: ops.actions.filter(a => other.ops!.actions.some(b => b.op === a.op)) } } : pair[0]
  const play = usePlayback(Math.max(...runs.map(r => r.length)))
  const most: Record<string, number> = {}
  for (const run of runs) for (const [k, n] of Object.entries(run.at(-1)!.counts)) most[k] = Math.max(most[k] ?? 1, n)
  const restart = (next: any) => {
    setInput(next)
    play.restart(true)
  }

  return (
    <section className="compare" aria-label="Comparison">
      <InputPanel topic={left} value={input} onChange={restart} max={max} />
      <div className="pair">{pair.map((topic, side) => (
        <Side
          key={side} topic={topic} run={runs[side]} at={play.at} glide={play.glide} playing={play.playing} most={most}
          picker={
            <select aria-label={side ? 'Second algorithm' : 'First algorithm'} value={slugs[side]} onChange={e => {
              const next = slugs.slice()
              // Choosing the one already on the other side swaps them.
              if (e.target.value === slugs[1 - side]) next[1 - side] = slugs[side]
              next[side] = e.target.value
              // The page stays as it is while the other algorithm downloads.
              startTransition(() => {
                setSlugs(next)
                play.restart(false)
              })
            }}>
              {group.slugs.map(s => <option key={s} value={s}>{nameOf(s)}</option>)}
            </select>
          }
        />
      ))}</div>
      <div className="dock"><Controls play={play} /></div>
    </section>
  )
}

function Side({ topic, run, at, glide, playing, most, picker }: {
  topic: Topic; run: Frame<any>[]; at: number; glide: number; playing: boolean; most: Record<string, number>; picker: React.ReactNode
}) {
  const over = at >= run.length - 1
  const { state, note, counts } = run[Math.min(at, run.length - 1)]
  const draw = useCallback((box: Box) => topic.draw(state, box), [topic, state])
  return (
    <div className="contender">
      <div className="heading">{picker}<span>{over ? `Finished at step ${run.length}` : `Step ${at + 1} of ${run.length}`}</span></div>
      <Stage draw={draw} glide={glide} label={`${topic.title}. ${note}`} />
      <dl className="meters">
        {Object.entries(counts).map(([name, n]) => (
          <div key={name}><dt>{name}</dt><dd>{n}</dd><i style={{ width: `${(n / most[name]) * 100}%` }} /></div>
        ))}
      </dl>
      <p className="note" aria-live={playing ? 'off' : 'polite'}>{note}</p>
    </div>
  )
}
