import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Masthead } from '@/components/masthead';
import { SiteFooter } from '@/components/site-footer';
import { Newsletter } from '@/components/newsletter';
import { ArticleBody } from '@/components/article-body';
import { PostMeta } from '@/components/post-meta';
import { POSTS, getPost } from '@/content/posts';

// Pre-render every article at build time (required for static export).
export function generateStaticParams() {
  return POSTS.map((p) => ({ slug: p.slug }));
}

export default function ArticlePage({ params }: { params: { slug: string } }) {
  const post = getPost(params.slug);
  if (!post) notFound();

  return (
    <>
      <Masthead />
      <main>
        <article className="mx-auto max-w-measure px-6 py-14">
          <Link
            href="/"
            className="font-mono text-xs uppercase tracking-kicker text-muted transition-colors hover:text-accent"
          >
            ← Na okraji
          </Link>

          <p className="mt-10 font-mono text-xs uppercase tracking-kicker text-accent">
            {post.category}
          </p>
          <h1 className="mt-4 font-display text-4xl font-semibold leading-[1.1] tracking-tight text-ink sm:text-5xl">
            {post.title}
          </h1>
          <p className="mt-5 font-display text-xl italic leading-relaxed text-ink">{post.dek}</p>
          <div className="mt-5 border-y border-line py-3">
            <PostMeta post={post} withAuthor />
          </div>

          <div className="mt-10">
            <ArticleBody blocks={post.body} />
          </div>
        </article>

        <div className="border-t border-line" />
        <Newsletter />
      </main>
      <SiteFooter />
    </>
  );
}
