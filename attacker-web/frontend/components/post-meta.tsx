import type { Post } from '@/content/posts';

// Shared byline/meta line, so every surface shows it identically.
export function PostMeta({ post, withAuthor = false }: { post: Post; withAuthor?: boolean }) {
  return (
    <p className="font-mono text-xs uppercase tracking-kicker text-muted">
      {withAuthor ? <>{post.author} · </> : null}
      <time dateTime={post.date}>{post.dateLabel}</time> · {post.readingMin} min čítania
    </p>
  );
}
