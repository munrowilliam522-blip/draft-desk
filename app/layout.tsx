import type { Metadata } from 'next'
import { Archivo, Source_Serif_4 } from 'next/font/google'
import './globals.css'
import Footer from '@/components/Footer'
import Header from '@/components/Header'
import Ticker from '@/components/Ticker'
import { getCurrentYear } from '@/lib/prospects'
import { SITE_NAME } from '@/lib/site'

const archivo = Archivo({ subsets: ['latin'], axes: ['wdth'], variable: '--font-archivo', display: 'swap' })
const serif = Source_Serif_4({ subsets: ['latin'], style: ['normal', 'italic'], axes: ['opsz'], variable: '--font-serif', display: 'swap' })

const year = getCurrentYear()
const host = process.env.VERCEL_PROJECT_PRODUCTION_URL

export const metadata: Metadata = {
  metadataBase: host ? new URL(`https://${host}`) : undefined,
  title: { default: `${SITE_NAME}: ${year} NFL Draft scouting reports`, template: `%s | ${SITE_NAME}` },
  description: `Scouting reports, grades and the big board for the ${year} NFL Draft.`,
  openGraph: { type: 'website', locale: 'en_US', siteName: SITE_NAME },
  twitter: { card: 'summary_large_image' },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${archivo.variable} ${serif.variable}`}>
      <head>
        <link rel="preconnect" href="https://a.espncdn.com" />
      </head>
      <body>
        <a href="#main" className="absolute left-2 top-2 z-30 -translate-y-20 bg-white px-3 py-2 focus:translate-y-0">
          Skip to content
        </a>
        <Ticker />
        <Header />
        <main id="main" className="min-h-[60vh]">{children}</main>
        <Footer />
      </body>
    </html>
  )
}
