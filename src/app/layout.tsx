import type { Metadata, Viewport } from 'next'
import Link from 'next/link'
import { ThemeToggle } from '../components/ThemeToggle.tsx'
import './globals.css'

export const metadata: Metadata = {
  title: { default: 'DSA Visualizer, CSE NIT Raipur', template: '%s | DSA Visualizer, CSE NIT Raipur' },
  description: 'Step-by-step pictures of data structures and algorithms for students of Computer Science and Engineering at NIT Raipur.',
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
              <img src="/emblem.webp" alt="" width="46" height="50" />
              <span><strong>DSA Visualizer</strong><span className="wide">Computer Science &amp; Engineering, NIT Raipur</span><span className="narrow">CSE, NIT Raipur</span></span>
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
            <p><strong>Department of Computer Science &amp; Engineering</strong><br />National Institute of Technology Raipur</p>
            <p>A student project. It is not the department’s official website, which is at <a href="https://www.nitrr.ac.in/aboutcse.php">nitrr.ac.in</a>.</p>
          </div>
        </footer>
      </body>
    </html>
  )
}
