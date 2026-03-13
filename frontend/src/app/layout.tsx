import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'WEB ELF — Jouw professionele website. Op maat gebouwd.',
  description: 'Eén keer een website op maat laten bouwen. Je krijgt een persoonlijke preview-link op webelf.nl — pas als jij akkoord geeft gaat hij live op jouw domein.',
  keywords: 'website laten maken, website ZZP, website kleine ondernemer, website Nederland, website België',
  openGraph: {
    title: 'WEB ELF — Professionele websites voor ondernemers',
    description: 'Eén keer €49 voor jouw website op maat. Hosting vanaf €9,50/mnd. Maandelijks opzegbaar.',
    url: 'https://webelf.nl',
    siteName: 'WEB ELF',
    locale: 'nl_NL',
    type: 'website',
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="nl">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,600;0,700;1,400;1,600&family=Cabinet+Grotesk:wght@300;400;500;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>{children}</body>
    </html>
  )
}
