import { type CSSProperties, useEffect, useMemo, useRef } from 'react'
import { colour } from '../lib/pseudo.ts'

export function Pseudo({ lines, current }: { lines: string[]; current: number }) {
  const list = useRef<HTMLOListElement>(null)
  const coloured = useMemo(() => colour(lines), [lines])
  // Long pseudocode scrolls inside its own box to keep the current line in view. The page itself never moves.
  useEffect(() => {
    const box = list.current!
    const line = box.children[current] as HTMLElement | undefined
    if (!line) return
    const above = line.offsetTop < box.scrollTop
    const below = line.offsetTop + line.offsetHeight > box.scrollTop + box.clientHeight
    if (above || below) box.scrollTop = line.offsetTop - box.clientHeight / 3
  }, [current])
  return (
    <div className="pseudo">
      <h2>Pseudocode</h2>
      <ol ref={list} tabIndex={0} aria-label="Pseudocode">
        {coloured.map((tokens, i) => (
          <li key={i} className={/^\w/.test(lines[i]) ? 'head' : undefined} aria-current={i === current ? 'step' : undefined} style={{ '--in': lines[i].search(/\S|$/) + 4 } as CSSProperties}>
            {tokens.map(([text, kind], k) => (kind ? <span key={k} className={kind}>{text}</span> : text))}
          </li>
        ))}
      </ol>
    </div>
  )
}
