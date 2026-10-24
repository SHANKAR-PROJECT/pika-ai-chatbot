import type { Metadata, Viewport } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Pika AI — Your personal intelligence',
  description: 'A thoughtful, capable AI companion powered by Groq.',
  manifest: '/manifest.webmanifest',
  icons: { icon: '/pika-logo.png', apple: '/pika-logo.png' },
}

export const viewport: Viewport = { themeColor: '#080b16', width: 'device-width', initialScale: 1, userScalable: false }

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <html lang="en"><body>{children}</body></html> }
