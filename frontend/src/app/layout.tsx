import type { Metadata } from 'next'
import { Fraunces, Inter } from 'next/font/google'
import './globals.css'

const fraunces = Fraunces({
  subsets: ['latin'],
  variable: '--font-display',
  style: ['normal', 'italic'],
  weight: ['400', '500', '600'],
  display: 'swap',
})

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-sans',
  weight: ['400', '500', '600', '700'],
  display: 'swap',
})

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL

export const metadata: Metadata = {
  ...(siteUrl ? { metadataBase: new URL(siteUrl) } : {}),
  icons: {
    icon: '/images/logo-mark.png',
  },
  title: {
    default: 'Diamond Hill Resort | A little closer to nature',
    template: '%s | Diamond Hill Resort',
  },
  description:
    'Diamond Hill Resort in Kondhavale, Maharashtra — a riverside escape with room stays, camping, and nature experiences near Koyna.',
  openGraph: {
    title: 'Diamond Hill Resort | A little closer to nature',
    description:
      'A riverside escape with room stays, camping, and nature experiences near Koyna, Maharashtra.',
    type: 'website',
    ...(siteUrl ? { url: siteUrl } : {}),
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Diamond Hill Resort | A little closer to nature',
    description:
      'A riverside escape with room stays, camping, and nature experiences near Koyna, Maharashtra.',
  },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${fraunces.variable} ${inter.variable}`}>
      <body className="font-sans antialiased">{children}</body>
    </html>
  )
}
