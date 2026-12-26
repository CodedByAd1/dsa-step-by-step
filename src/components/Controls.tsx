'use client'
import { type Playback, SPEEDS } from './usePlayback.ts'

const ICONS = {
  start: 'M6 5v14M19 5 9 12l10 7z',
  back: 'M17 5 7 12l10 7z',
  next: 'M7 5l10 7-10 7z',
  play: 'M7 4l13 8-13 8z',
  pause: 'M8 5v14M16 5v14',
}
export function Icon({ name }: { name: keyof typeof ICONS }) {
  return <svg className="icon" viewBox="0 0 24 24" aria-hidden="true"><path d={ICONS[name]} /></svg>
}

export function Controls({ play }: { play: Playback }) {
  const { at, last } = play
  return (
    <div className="controls" role="group" aria-label="Playback">
      <label className="scrub">
        <span className="visually-hidden">Step</span>
        <input type="range" min={0} max={last} value={at} onChange={e => play.go(Number(e.target.value))} aria-valuetext={`Step ${at + 1} of ${last + 1}`} />
        <output>{at + 1} of {last + 1}</output>
      </label>
      <div className="buttons">
        <button type="button" onClick={() => play.go(0)} disabled={at === 0} aria-label="Back to the start"><Icon name="start" /></button>
        <button type="button" onClick={() => play.go(at - 1)} disabled={at === 0} aria-label="Step back"><Icon name="back" /></button>
        <button type="button" className="play" onClick={play.toggle}>
          <Icon name={play.playing ? 'pause' : 'play'} />
          {play.playing ? 'Pause' : at === last ? 'Replay' : 'Play'}
        </button>
        <button type="button" onClick={() => play.go(at + 1)} disabled={at === last} aria-label="Step forward"><Icon name="next" /></button>
        <label className="speed">
          <span className="visually-hidden">Speed</span>
          <select value={play.speed} onChange={e => play.setSpeed(Number(e.target.value))}>
            {SPEEDS.map(s => <option key={s} value={s}>{s}×</option>)}
          </select>
        </label>
      </div>
    </div>
  )
}
