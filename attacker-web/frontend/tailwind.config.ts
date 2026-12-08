import type { Config } from 'tailwindcss';

/*
 * Design tokens live in one place (app/globals.css :root) and are referenced
 * here as CSS variables, so every component shares the same palette, type and
 * spacing. Nothing is styled inline.
 *
 * Editorial, print-inspired: a warm cream page, deep charcoal ink, one muted
 * terracotta accent used sparingly, an expressive serif for display and a
 * humanist sans for reading.
 */
const config: Config = {
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}', './content/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        paper: 'var(--paper)',
        ink: 'var(--ink)',
        muted: 'var(--muted)',
        line: 'var(--line)',
        card: 'var(--card)',
        accent: 'var(--accent)',
      },
      fontFamily: {
        display: ['var(--font-display)', 'Georgia', 'serif'],
        sans: ['var(--font-sans)', 'system-ui', 'sans-serif'],
        mono: ['var(--font-mono)', 'monospace'],
      },
      maxWidth: {
        measure: '68ch',
        page: '72rem',
      },
      letterSpacing: {
        kicker: '0.14em',
      },
    },
  },
  plugins: [],
};

export default config;
