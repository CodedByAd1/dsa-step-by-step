import type { Metadata } from 'next'
import { Suspense } from 'react'
import { Compare } from '../../components/Compare.tsx'

export const metadata: Metadata = { title: 'Compare two algorithms' }

export default function Page() {
  return (
    <div className="wrap page">
      <header className="title">
        <h1>Compare two algorithms</h1>
        <p className="lead">Both get the same numbers and move one step at a time, so the one that finishes first needed fewer steps.</p>
      </header>
      <Suspense><Compare /></Suspense>
    </div>
  )
}
