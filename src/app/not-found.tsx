import Link from 'next/link'

export default function NotFound() {
  return (
    <div className="wrap page">
      <h1>This page does not exist</h1>
      <p className="lead">The address may be misspelled. <Link prefetch={false} href="/#topics">See all topics</Link></p>
    </div>
  )
}
