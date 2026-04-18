import type { Metadata, Viewport } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import { Providers } from '@/components/shared/providers'
import { Toaster } from '@/components/ui/toaster'

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
})

export const metadata: Metadata = {
  title: {
    default: 'Train AI — Athlete Intelligence Platform',
    template: '%s | Train AI',
  },
  description:
    'The intelligence layer for sports learning, player development, and decision training. Film in. Sports IQ out.',
  keywords: [
    'sports training',
    'athlete development',
    'football IQ',
    'sports intelligence',
    'player development',
    'coach platform',
  ],
  authors: [{ name: 'Train AI' }],
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: process.env.NEXT_PUBLIC_APP_URL,
    title: 'Train AI — Athlete Intelligence Platform',
    description: 'Film in. Sports IQ out.',
    siteName: 'Train AI',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Train AI',
    description: 'Film in. Sports IQ out.',
  },
  robots: {
    index: true,
    follow: true,
  },
}

export const viewport: Viewport = {
  themeColor: '#0a0c12',
  width: 'device-width',
  initialScale: 1,
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className={`${inter.variable} dark`} suppressHydrationWarning>
      <body className="min-h-screen bg-charcoal-950 antialiased">
        <Providers>
          {children}
          <Toaster />
        </Providers>
      </body>
    </html>
  )
}
