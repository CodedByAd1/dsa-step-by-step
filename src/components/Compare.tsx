'use client'
import { use, useCallback, useMemo, useState } from 'react'
import { groups, topics } from '../data/registry.ts'
import type { Box, Frame, Topic } from '../engine/types.ts'
import { Controls } from './Controls.tsx'
import { InputPanel } from './Inputs.tsx'
import { loadTopic } from './loaders.ts'
import { Stage } from './Stage.tsx'
import { usePlayback } from './usePlayback.ts'
import { useSmall } from './useSmall.ts'

const nameOf = (slug: string) => topics.find(t => t.slug === slug)!.name

export function Compare() {
  const group = groups[0] // shortcut: one group exists so far, add a group picker with the second
  const [slugs, setSlugs] = useState([group.slugs[0], group.slugs[1]])
  const pair = [use(loadTopic(slugs[0])), use(loadTopic(slugs[1]))]
  const small = useSmall()
  const [input, setInput] = useState(pair[0].start)
  const runs = useMemo(() => pair.map(t => t.run(input)), [pair[0], pair[1], input])
  const play = usePlayback(Math.max(...runs.map(r => r.length)))
  const most: Record<string, number> = {}
  for (const run of runs) for (const [k, n] of Object.entries(run.at(-1)!.counts)) most[k] = Math.max(most[k] ?? 1, n)
  const restart = (next: any) => {
    setInput(next)
    play.restart(true)
  }

  return (
    <section className="compare" aria-label="Comparison">
      <InputPanel topic={pair[0]} value={input} onChange={restart} max={small ? pair[0].input.phoneMax : pair[0].input.max} />
      <div className="pair">{pair.map((topic, side) => (
        <Side
          key={side} topic={topic} run={runs[side]} at={play.at} glide={play.glide} playing={play.playing} most={most}
          picker={
            <select aria-label={side ? 'Second algorithm' : 'First algorithm'} value={slugs[side]} onChange={e => {
              const next = slugs.slice()
              // Choosing the one already on the other side swaps them.
              if (e.target.value === slugs[1 - side]) next[1 - side] = slugs[side]
              next[side] = e.target.value
              setSlugs(next)
              play.restart(false)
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
