import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import type { Metadata } from 'next'
import Link from 'next/link'
import { Suspense } from 'react'
import { CodeTabs, type Program } from '../../../components/CodeTabs.tsx'
import { Player } from '../../../components/Player.tsx'
import { courses, groups, ready, topics } from '../../../data/registry.ts'
import type { About } from '../../../engine/types.ts'
import { highlight } from '../../../lib/highlight.ts'

type Props = { params: Promise<{ slug: string }> }
export const dynamicParams = false
export const generateStaticParams = () => ready.map(slug => ({ slug }))

const load = async (slug: string) => ({
  info: topics.find(t => t.slug === slug)!,
  about: (await import(`../../../topics/${slug}/about.ts`)).about as About,
})

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { info, about } = await load((await params).slug)
  return { title: info.name, description: about.idea }
}

/** The files the tests run are the files students see. */
function programs(slug: string): Program[] {
  const list: Program[] = []
  for (const [language, ext] of [['Python', 'py'], ['C++', 'cpp']] as const) {
    for (const version of ['Readable', 'Optimized'] as const) {
      const file = join(process.cwd(), 'src/topics', slug, `${version.toLowerCase()}.${ext}`)
      if (existsSync(file)) list.push({ language, version, html: highlight(readFileSync(file, 'utf8').trimEnd(), ext) })
    }
  }
  return list
}

export default async function Page({ params }: Props) {
  const { slug } = await params
  const { info, about } = await load(slug)
  const rivals = groups.find(g => g.slugs.includes(slug))
  const places = info.syllabus.map(tag => {
    const [, code, unit] = /^(.*?)(?: (\d))?$/.exec(tag)!
    return `${courses.find(c => c.code === code)!.name}${unit ? `, unit ${unit}` : ''}`
  })
  return (
    <article className="wrap page">
      <header className="title">
        <h1 className={info.name.length > 43 ? 'long' : undefined}>{info.name}</h1>
        <p className="lead">{about.idea}</p>
      </header>
      <Suspense><Player slug={slug} /></Suspense>
      <div className="lesson">
        <section>
          <h2>How it works</h2>
          <ol>{about.how.map(step => <li key={step}>{step}</li>)}</ol>
          <h2>Picture it</h2>
          <p>{about.picture}</p>
        </section>
        <section>
          <h2>What it costs</h2>
          <table>
            <thead><tr><th scope="col">Measure</th><th scope="col">Cost</th><th scope="col">Why</th></tr></thead>
            <tbody>{about.cost.map(c => <tr key={c.name}><th scope="row">{c.name}</th><td>{c.value.replace(/\([^)]*\)/g, o => o.replaceAll(' ', '\u00a0'))}</td><td>{c.why}</td></tr>)}</tbody>
          </table>
          {rivals && <p><Link prefetch={false} href="/compare">Compare it with another algorithm</Link></p>}
        </section>
        <section>
          <h2>Use it when</h2>
          <ul>{about.use.map(u => <li key={u}>{u}</li>)}</ul>
          <h2>Choose something else when</h2>
          <ul>{about.avoid.map(u => <li key={u}>{u}</li>)}</ul>
        </section>
        <section>
          <h2>In your syllabus</h2>
          {places.length ? <ul>{places.map(p => <li key={p}>{p}</li>)}</ul> : <p>This one is an extra. No syllabus names it, but it belongs with the other topics on {info.category.toLowerCase()}.</p>}
        </section>
      </div>
      <section className="programs">
        <h2>Code</h2>
        <CodeTabs programs={programs(slug)} />
        <p>{about.optimized}</p>
      </section>
    </article>
  )
}
