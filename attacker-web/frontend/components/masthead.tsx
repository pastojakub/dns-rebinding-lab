import Link from 'next/link';
import { CATEGORIES } from '@/content/posts';

export function Masthead() {
  return (
    <header className="border-b border-line">
      <div className="mx-auto max-w-page px-6">
        <div className="flex items-center justify-between py-3 font-mono text-xs text-muted">
          <span>Ročník VII</span>
          <span>Týždenník</span>
        </div>

        <div className="border-t border-line py-10 text-center">
          <Link href="/" className="inline-block">
            <h1 className="font-display text-5xl font-semibold tracking-tight text-ink sm:text-6xl">
              Na okraji
            </h1>
          </Link>
          <p className="mx-auto mt-3 max-w-measure font-display text-lg italic text-muted">
            Pomalý týždenník o čítaní, pozornosti a nástrojoch, ktoré vydržia
          </p>
        </div>

        <nav className="flex flex-wrap items-center justify-center gap-x-7 gap-y-2 border-t border-line py-3 font-mono text-xs uppercase tracking-kicker">
          <Link href="#najnovsie" className="text-ink">
            Všetko
          </Link>
          {CATEGORIES.map((c) => (
            <Link key={c} href="#najnovsie" className="text-muted transition-colors hover:text-accent">
              {c}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}
