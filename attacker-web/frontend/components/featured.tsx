import Link from 'next/link';
import type { Post } from '@/content/posts';
import { PostMeta } from '@/components/post-meta';

export function Featured({ post }: { post: Post }) {
  return (
    <section className="mx-auto max-w-page px-6 py-14">
      <p className="font-mono text-xs uppercase tracking-kicker text-accent">
        Vybrané · {post.category}
      </p>

      <Link href={`/clanok/${post.slug}`} className="group mt-4 block">
        <h2 className="font-display text-4xl font-semibold leading-[1.1] tracking-tight text-ink transition-colors group-hover:text-accent sm:text-5xl">
          {post.title}
        </h2>
      </Link>

      <div className="mt-6 grid gap-8 sm:grid-cols-[1fr_auto] sm:items-end">
        <p className="max-w-measure font-display text-xl italic leading-relaxed text-ink">
          {post.dek}
        </p>
        <div className="sm:text-right">
          <PostMeta post={post} withAuthor />
          <Link
            href={`/clanok/${post.slug}`}
            className="mt-3 inline-block border-b border-accent pb-0.5 font-mono text-xs uppercase tracking-kicker text-accent"
          >
            Čítať text
          </Link>
        </div>
      </div>
    </section>
  );
}
