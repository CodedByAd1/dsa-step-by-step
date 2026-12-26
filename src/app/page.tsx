import Link from 'next/link'
import { Picture } from '../components/Picture.tsx'
import { Skyline } from '../components/Skyline.tsx'
import { TopicBrowser } from '../components/TopicBrowser.tsx'
import { featured } from '../data/registry.ts'
import type { About, Topic } from '../engine/types.ts'

const box = { w: 360, h: 230 }

export default async function Home() {
  const tiles = await Promise.all(featured.map(async slug => {
    const topic: Topic = (await import(`../topics/${slug}/algo.ts`)).default
    const { about } = (await import(`../topics/${slug}/about.ts`)) as { about: About }
    // A moment well into the run shows what the topic is about better than its first step.
    const moment = slug === 'merge-sort' ? 0.86 : slug === 'radix-sort' ? 0.22 : 0.62
    const frames = topic.run(slug === 'k-d-tree' ? { ...topic.start, query: [68, 47] } : topic.start)
    const frame = frames[Math.floor(frames.length * moment)]
    return { slug, title: topic.title, idea: about.idea, shapes: topic.draw(frame.state, box) }
  }))
  return (
    <>
      <Skyline />
      <section className="wrap tiles">
        <h2>Ready to try</h2>
        <ul>
          {tiles.map(t => (
            <li key={t.slug}>
              <Picture shapes={t.shapes} box={box} />
              <h3><Link prefetch={false} href={`/topics/${t.slug}`}>{t.title}</Link></h3>
              <p>{t.idea}</p>
            </li>
          ))}
        </ul>
        <p className="versus">Not sure which algorithm is better? <Link prefetch={false} href="/compare">Run two on the same numbers</Link> and count the work each one does.</p>
      </section>
      <TopicBrowser />
    </>
  )
}
