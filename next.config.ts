import type { NextConfig } from 'next'

// Plain files with no server, so the site runs on Vercel or on any college web server.
const config: NextConfig = { output: 'export', images: { unoptimized: true } }
export default config
