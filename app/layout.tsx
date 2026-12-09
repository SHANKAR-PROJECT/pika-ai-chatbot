import type { Metadata, Viewport } from 'next'
import { Noto_Emoji, Noto_Sans_Devanagari } from 'next/font/google'
import './globals.css'

const notoSansDevanagari = Noto_Sans_Devanagari({ subsets: ['latin', 'devanagari'], variable: '--font-devanagari' })
const notoEmoji = Noto_Emoji({ subsets: ['emoji'], variable: '--font-emoji' })

export const metadata: Metadata = {
  title: 'Lisa Babu — Your AI companion',
  description: 'Chat with Lisa Babu, your warm and caring AI companion.',
  manifest: '/manifest.webmanifest',
  icons: { icon: '/lisa-babu.png', apple: '/lisa-babu.png' },
}

export const viewport: Viewport = { themeColor: '#080b16', width: 'device-width', initialScale: 1 }

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <html lang="en" className="bg-background"><body className={`${notoSansDevanagari.variable} ${notoEmoji.variable} font-sans`}>{children}</body></html> }
