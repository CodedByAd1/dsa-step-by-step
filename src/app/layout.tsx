import type { Metadata, Viewport } from 'next'
import Link from 'next/link'
import { ThemeToggle } from '../components/ThemeToggle.tsx'
import './globals.css'

export const metadata: Metadata = {
  title: { default: 'DSA Visualizer', template: '%s | DSA Visualizer' },
  description: 'Step-by-step pictures of data structures and algorithms for students of computer science.',
}
export const viewport: Viewport = { themeColor: '#053c5e' }

// Runs before anything is drawn, so a dark page never flashes white.
const theme = `document.documentElement.dataset.theme=localStorage.theme||(matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light')`

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: theme }} /></head>
      <body>
        <a className="skip" href="#content">Skip to content</a>
        <header className="top">
          <div className="wrap">
            <Link prefetch={false} href="/" className="brand">
              <span><strong>DSA Visualizer</strong><span>Data structures and algorithms</span></span>
            </Link>
            <nav aria-label="Main">
              <Link prefetch={false} href="/#topics">Topics</Link>
              <Link prefetch={false} href="/compare">Compare</Link>
              <ThemeToggle />
            </nav>
          </div>
        </header>
        <main id="content">{children}</main>
        <footer className="bottom">
          <div className="wrap">
            <p><strong>DSA Visualizer</strong><br />A student project for learning data structures and algorithms.</p>
          </div>
        </footer>
      </body>
    </html>
  )
}
