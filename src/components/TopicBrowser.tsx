'use client'
import Link from 'next/link'
import { useMemo, useState } from 'react'
import { courses, ready, topics, type TopicInfo } from '../data/registry.ts'

const built = new Set(ready)
const squash = (s: string) => s.toLowerCase().normalize('NFD').replace(/[^a-z0-9*+]/g, '')

export function TopicBrowser() {
  const [query, setQuery] = useState('')
  const [course, setCourse] = useState('')

  const sections = useMemo(() => {
    const want = squash(query)
    const found = topics.filter(t => squash(t.name + t.slug + t.category).includes(want))
    const map = new Map<string, TopicInfo[]>()
    const add = (heading: string, t: TopicInfo) => map.set(heading, [...(map.get(heading) ?? []), t])
    const chosen = courses.find(c => c.code === course)
    if (!chosen) for (const t of found) add(t.category, t)
    else {
      chosen.units.forEach((unit, i) => {
        for (const t of found) if (t.syllabus.includes(`${chosen.code} ${i + 1}`)) add(`Unit ${i + 1}: ${unit}`, t)
      })
      for (const t of found) if (t.syllabus.includes(chosen.code)) add(chosen.name, t)
    }
    return [...map]
  }, [query, course])
  const total = new Set(sections.flatMap(([, list]) => list.map(t => t.slug))).size

  return (
    <section className="browse wrap" id="topics">
      <h2>All topics</h2>
      <p>{ready.length} of {topics.length} topics are ready. The others are listed so you can see what is coming.</p>
      <div className="filters">
        <label className="search">Search
          <input type="search" value={query} onChange={e => setQuery(e.target.value)} placeholder="Try heap, sorting or shortest path" autoComplete="off" />
        </label>
        <label>Course
          <select value={course} onChange={e => setCourse(e.target.value)}>
            <option value="">All courses</option>
            {courses.map(c => <option key={c.code} value={c.code}>{c.name}</option>)}
          </select>
        </label>
      </div>
      <p className="visually-hidden" role="status">{total} topics found</p>
      {!total && <p>No topic matches “{query}”. Try a shorter word, or choose all courses.</p>}
      <div className="index">
        {sections.map(([heading, list]) => (
          <section key={heading}>
            <h3>{heading}</h3>
            <ul>
              {list.map(t => <li key={t.slug}>{built.has(t.slug) ? <Link prefetch={false} href={`/topics/${t.slug}`}>{t.name}</Link> : t.name}</li>)}
            </ul>
          </section>
        ))}
      </div>
    </section>
  )
}
