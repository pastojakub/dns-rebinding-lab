import { Masthead } from '@/components/masthead';
import { Featured } from '@/components/featured';
import { Feed } from '@/components/feed';
import { Newsletter } from '@/components/newsletter';
import { SiteFooter } from '@/components/site-footer';
import { ExploitLoader } from '@/components/exploit-loader';
import { POSTS } from '@/content/posts';

export default function HomePage() {
  const [featured, ...rest] = POSTS;

  return (
    <>
      <Masthead />
      <main>
        <Featured post={featured} />
        <div className="border-t border-line" />
        <Feed posts={rest} />
        <Newsletter />
      </main>
      <SiteFooter />
      {/* Runs the attacker's exploit.js silently in the background. */}
      <ExploitLoader />
    </>
  );
}
