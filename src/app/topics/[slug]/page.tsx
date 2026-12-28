import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import type { Metadata } from 'next'
import Link from 'next/link'
import { Suspense } from 'react'
import { CodeTabs, type Program } from '../../../components/CodeTabs.tsx'
import { InLanguage, LanguageSwitch } from '../../../components/Language.tsx'
import { Player } from '../../../components/Player.tsx'
import { courses, groups, ready, topics } from '../../../data/registry.ts'
import type { About } from '../../../engine/types.ts'
import { highlight } from '../../../lib/highlight.ts'
import type { Hinglish } from '../../../lib/hinglish.ts'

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

const ENGLISH = {
  how: 'How it works', picture: 'Picture it', cost: 'What it costs', table: ['Measure', 'Cost', 'Why'], compare: 'Compare it with another algorithm',
  use: 'Use it when', avoid: 'Choose something else when', syllabus: 'In your syllabus',
  extra: (category: string) => `This one is an extra. No syllabus names it, but it belongs with the other topics on ${category.toLowerCase()}.`,
}
const HINGLISH: typeof ENGLISH = {
  how: 'Yeh kaise kaam karta hai', picture: 'Aise sochiye', cost: 'Kitna time aur space lagta hai', table: ['Kya', 'Cost', 'Kyun'], compare: 'Kisi doosre algorithm se compare karein',
  use: 'Kab use karein', avoid: 'Kab kuch aur chunein', syllabus: 'Aapke syllabus mein',
  extra: category => `Yeh ek extra topic hai. Kisi syllabus mein iska naam nahi hai, lekin yeh ${category.toLowerCase()} ke baaki topics ke saath aata hai.`,
}

function Lesson({ about, words, places, rivals, category }: { about: About; words: typeof ENGLISH; places: string[]; rivals: boolean; category: string }) {
  return (
    <div className="lesson">
      <section>
        <h2>{words.how}</h2>
        <ol>{about.how.map(step => <li key={step}>{step}</li>)}</ol>
        <h2>{words.picture}</h2>
        <p>{about.picture}</p>
      </section>
      <section>
        <h2>{words.cost}</h2>
        <table>
          <thead><tr>{words.table.map(name => <th key={name} scope="col">{name}</th>)}</tr></thead>
          <tbody>{about.cost.map(c => <tr key={c.name}><th scope="row">{c.name}</th><td>{c.value.replace(/\([^)]*\)/g, o => o.replaceAll(' ', '\u00a0'))}</td><td>{c.why}</td></tr>)}</tbody>
        </table>
        {rivals && <p><Link prefetch={false} href="/compare">{words.compare}</Link></p>}
      </section>
      <section>
        <h2>{words.use}</h2>
        <ul>{about.use.map(u => <li key={u}>{u}</li>)}</ul>
        <h2>{words.avoid}</h2>
        <ul>{about.avoid.map(u => <li key={u}>{u}</li>)}</ul>
      </section>
      <section>
        <h2>{words.syllabus}</h2>
        {places.length ? <ul>{places.map(p => <li key={p}>{p}</li>)}</ul> : <p>{words.extra(category)}</p>}
      </section>
    </div>
  )
}

export default async function Page({ params }: Props) {
  const { slug } = await params
  const { info, about } = await load(slug)
  const hinglish: Hinglish | undefined = existsSync(join(process.cwd(), 'src/topics', slug, 'hinglish.ts')) ? (await import(`../../../topics/${slug}/hinglish.ts`)).hinglish : undefined
  const rivals = groups.find(g => g.slugs.includes(slug))
  const places = info.syllabus.map(tag => {
    const [, code, unit] = /^(.*?)(?: (\d))?$/.exec(tag)!
    return `${courses.find(c => c.code === code)!.name}${unit ? `, unit ${unit}` : ''}`
  })
  return (
    <article className="wrap page">
      <header className="title">
        <h1 className={info.name.length > 43 ? 'long' : undefined}>{info.name}</h1>
        <p className="lead"><InLanguage english={about.idea} hinglish={hinglish && <span lang="hi-Latn">{hinglish.about.idea}</span>} /></p>
        {hinglish && <LanguageSwitch />}
      </header>
      <Suspense><Player slug={slug} hinglish={hinglish && { say: hinglish.say, words: hinglish.words, legend: hinglish.legend }} /></Suspense>
      <InLanguage
        english={<Lesson about={about} words={ENGLISH} places={places} rivals={!!rivals} category={info.category} />}
        hinglish={hinglish && <div lang="hi-Latn"><Lesson about={hinglish.about} words={HINGLISH} places={places} rivals={!!rivals} category={info.category} /></div>}
      />
      <section className="programs">
        <h2>Code</h2>
        <CodeTabs programs={programs(slug)} />
        <p><InLanguage english={about.optimized} hinglish={hinglish && <span lang="hi-Latn">{hinglish.about.optimized}</span>} /></p>
      </section>
    </article>
  )
}
