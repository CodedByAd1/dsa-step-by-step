'use client'
import dynamic from 'next/dynamic'
import { type KeyboardEvent, use, useCallback, useMemo, useRef, useState } from 'react'
import { pseudoOf, roomFor, shorten } from '../engine/record.ts'
import type { Box, Topic } from '../engine/types.ts'
import { type Hinglish, translator } from '../lib/hinglish.ts'
import { Controls } from './Controls.tsx'
import { InputPanel } from './Inputs.tsx'
import { useHinglish } from './Language.tsx'
import { loadTopic } from './loaders.ts'
import { Pseudo } from './Pseudo.tsx'
import { Stage } from './Stage.tsx'
import { usePlayback } from './usePlayback.ts'
import { useSmall } from './useSmall.ts'
import { useReader, useVoiceSwitch } from './useVoice.ts'

// Three.js is large, so it is downloaded only when someone picks the 3D cube.
const Cube = dynamic(() => import('./Cube.tsx'), { ssr: false })

export function Player({ slug, hinglish }: { slug: string; hinglish?: Omit<Hinglish, 'about'> }) {
  const topic: Topic = use(loadTopic(slug))
  const small = useSmall()
  const section = useRef<HTMLElement>(null)
  const [chosen, setInput] = useState(topic.start)
  const usual = small ? topic.input.phoneMax : topic.input.max
  const degree = topic.ops?.degree && (chosen.degree ?? topic.ops.degree)
  const max = degree ? roomFor(topic, degree, usual) : usual
  const input = useMemo(() => (degree ? shorten(topic, chosen, max) : chosen), [topic, chosen, degree, max])
  const chose = useHinglish()
  const lang = chose && hinglish ? 'hi-Latn' : undefined
  const steps = useMemo(() => topic.run(input), [topic, input])
  const frames = useMemo(() => {
    if (!lang) return steps
    const put = translator(hinglish!)
    return steps.map(s => ({ ...s, note: put(s.note) }))
  }, [steps, lang, hinglish])
  const pseudo = useMemo(() => pseudoOf(topic, input), [topic, input])
  // The voice is on trial on one page.
  const voice = useVoiceSwitch(slug === 'avl-tree')
  const play = usePlayback(frames.length, 1, voice.on)
  useReader({ hindi: !!lang, on: voice.on, tapped: voice.tapped, frames, at: play.at, playing: play.playing, speed: play.speed, next: play.next })
  const { state, note, line, counts } = frames[play.at]
  const draw = useCallback((box: Box) => topic.draw(state, box), [topic, state])
  const change = (next: any) => {
    setInput(next)
    play.restart(true)
  }

  function keys(e: KeyboardEvent) {
    if ((e.target as HTMLElement).closest('input, textarea, select')) return
    const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key]
    if (step) {
      e.preventDefault()
      play.go(play.at + step)
    }
  }

  return (
    <section className={topic.tall ? 'player tall' : 'player'} ref={section} onKeyDown={keys} aria-label={`${topic.title} animation`}>
      <InputPanel topic={topic} value={input} onChange={change} max={max} hint={input.dims === 3 ? undefined : topic.tapHint} />
      <div className="left">
        <p className="note" lang={lang} aria-live={play.playing || voice.on ? 'off' : 'polite'}>{note}</p>
        <Stage
          draw={draw}
          glide={play.glide}
          label={`Picture of this step. ${note}`}
          onTap={topic.tap && ((x, y, box) => {
            const next = topic.tap!(input, state, box, x, y)
            if (next) change(next)
          })}
        >
          {slug === 'k-d-tree' && input.dims === 3 && <Cube state={state} />}
        </Stage>
        <ul className="legend">
          {topic.legend.map(([tone, text], i) => <li key={tone}><i style={{ background: `var(--${tone})`, borderColor: `var(--edge-${tone}, var(--${tone}))` }} />{lang ? <span lang={lang}>{hinglish!.legend[i]}</span> : text}</li>)}
        </ul>
        <div className="dock">
          <Controls play={play} voice={voice} />
          <button type="button" className="classroom" onClick={() => (document.fullscreenElement ? document.exitFullscreen() : section.current!.requestFullscreen())}>Classroom view</button>
        </div>
      </div>
      <div className="side">
        <Pseudo lines={pseudo} current={line} />
        <dl className="counts">
          {Object.entries(counts).map(([name, n]) => <div key={name}><dt>{name}</dt><dd>{n}</dd></div>)}
        </dl>
      </div>
    </section>
  )
}
