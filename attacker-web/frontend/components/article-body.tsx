import type { Block } from '@/content/posts';
import { EditorialFigure } from '@/components/editorial-figure';

export function ArticleBody({ blocks }: { blocks: Block[] }) {
  return (
    <div className="prose-editorial font-sans text-ink">
      {blocks.map((block, i) => {
        switch (block.kind) {
          case 'p':
            // Only the opening paragraph carries the drop cap (handled in CSS
            // via :first-of-type), so keep the first <p> first in the flow.
            return <p key={i}>{block.text}</p>;
          case 'h2':
            return (
              <h2
                key={i}
                className="mt-12 font-display text-2xl font-semibold tracking-tight text-ink"
              >
                {block.text}
              </h2>
            );
          case 'quote':
            return (
              <blockquote key={i} className="my-10 border-l-2 border-accent pl-6">
                <p className="font-display text-2xl italic leading-snug text-ink">{block.text}</p>
                {block.cite ? (
                  <cite className="mt-2 block font-mono text-xs not-italic uppercase tracking-kicker text-muted">
                    {block.cite}
                  </cite>
                ) : null}
              </blockquote>
            );
          case 'code':
            return (
              <pre
                key={i}
                className="my-8 overflow-x-auto rounded-sm border border-line bg-card px-5 py-4 font-mono text-sm leading-relaxed text-ink"
              >
                <code>{block.code}</code>
              </pre>
            );
          case 'figure':
            return <EditorialFigure key={i} caption={block.caption} />;
          default:
            return null;
        }
      })}
    </div>
  );
}
