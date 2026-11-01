import type { Metadata, Viewport } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'PRABUDDH AI — Knowledge, science, equality, and reason',
  description: 'PRABUDDH AI — a thoughtful assistant for knowledge, science, equality, and reason.',
  manifest: '/manifest.webmanifest',
  icons: { icon: '/prabuddh-ai.png', apple: '/prabuddh-ai.png' },
}

export const viewport: Viewport = { themeColor: '#080b16', width: 'device-width', initialScale: 1, userScalable: false }

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <html lang="en"><body>{children}</body></html> }
