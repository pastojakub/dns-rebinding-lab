import { CATEGORIES } from '@/content/posts';

export function SiteFooter() {
  return (
    <footer className="border-t border-line">
      <div className="mx-auto flex max-w-page flex-col gap-6 px-6 py-10 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="font-display text-xl font-semibold tracking-tight text-ink">Na okraji</p>
          <p className="mt-1 font-mono text-xs text-muted">
            Týždenník o čítaní a pozornosti · od 2019
          </p>
        </div>
        <nav className="flex flex-wrap gap-x-6 gap-y-2 font-mono text-xs uppercase tracking-kicker text-muted">
          {CATEGORIES.map((c) => (
            <span key={c}>{c}</span>
          ))}
          <span>Archív</span>
          <span>O liste</span>
        </nav>
      </div>
    </footer>
  );
}
