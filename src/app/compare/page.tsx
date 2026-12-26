import type { Metadata } from 'next'
import { Suspense } from 'react'
import { Compare } from '../../components/Compare.tsx'

export const metadata: Metadata = { title: 'Compare two algorithms' }

export default function Page() {
  return <div className="wrap page"><Suspense><Compare /></Suspense></div>
}
