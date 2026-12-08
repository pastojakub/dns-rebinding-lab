import type { ReactNode } from 'react';
import type { Metadata } from 'next';
import { Playfair_Display, Source_Sans_3, IBM_Plex_Mono } from 'next/font/google';
import './globals.css';

// Self-hosted at build time by Next — no runtime font CDN.
// Expressive serif for display, a humanist sans for reading, mono for code.
const display = Playfair_Display({
  subsets: ['latin', 'latin-ext'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-display',
  display: 'swap',
});

const sans = Source_Sans_3({
  subsets: ['latin', 'latin-ext'],
  weight: ['400', '600'],
  variable: '--font-sans',
  display: 'swap',
});

const mono = IBM_Plex_Mono({
  subsets: ['latin', 'latin-ext'],
  weight: ['400'],
  variable: '--font-mono',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Na okraji — týždenník o čítaní a pozornosti',
  description:
    'Pomalý týždenník o čítaní, pozornosti a nástrojoch, ktoré vydržia. Jeden text týždenne, nič viac.',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="sk" className={`${display.variable} ${sans.variable} ${mono.variable}`}>
      <body>{children}</body>
    </html>
  );
}
