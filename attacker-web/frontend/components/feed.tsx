import Link from 'next/link';
import type { Post } from '@/content/posts';
import { PostMeta } from '@/components/post-meta';

export function Feed({ posts }: { posts: Post[] }) {
  return (
    <section id="najnovsie" className="mx-auto max-w-page px-6 py-14">
      <h2 className="border-b border-ink pb-3 font-mono text-xs uppercase tracking-kicker text-ink">
        Najnovšie
      </h2>

      <div className="divide-y divide-line">
        {posts.map((post) => (
          <article key={post.slug} className="grid gap-5 py-8 sm:grid-cols-[8rem_1fr] sm:gap-10">
            <div className="pt-1">
              <PostMeta post={post} />
              <p className="mt-2 font-mono text-xs uppercase tracking-kicker text-accent">
                {post.category}
              </p>
            </div>
            <div>
              <Link href={`/clanok/${post.slug}`} className="group block">
                <h3 className="font-display text-2xl font-semibold leading-snug tracking-tight text-ink transition-colors group-hover:text-accent">
                  {post.title}
                </h3>
              </Link>
              <p className="mt-2 max-w-measure leading-relaxed text-muted">{post.dek}</p>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
