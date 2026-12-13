import Link from 'next/link';
import type { ForumSpace } from '@prisma/client';
import { LogoutButton } from '@/components/portal/LogoutButton';
import { FORUM_SPACES, forumSpacePath } from '@/lib/forum';

/**
 * The frame around every forum page.
 *
 * The open space is readable by people who are not signed in, so this must
 * work with no user at all: it then offers a way in rather than a way out.
 */
export function ForumShell({
  title, eyebrow, userName, spaces, postingSuspended, held, children,
}: {
  title: string;
  eyebrow: string;
  userName: string | null;
  spaces: ForumSpace[];
  postingSuspended: boolean;
  held: boolean;
  children: React.ReactNode;
}) {
  return (
    <div className="membership-surface min-h-[70vh] py-10 md:py-14">
      <div className="container-x">
        <div className="flex flex-wrap items-end justify-between gap-5 border-b border-stone-300 pb-6">
          <div>
            <p className="membership-kicker !text-[#96501f]">{eyebrow}</p>
            <h1 className="mt-2 text-3xl font-bold text-[#273d33] md:text-4xl">{title}</h1>
            <p className="mt-2 text-sm text-stone-600">
              {userName ? `Signed in as ${userName}` : 'You are reading the open discussion. Sign in to join it.'}
            </p>
          </div>
          {userName ? <LogoutButton /> : (
            <Link href="/forum/login?next=/forum/public" className="btn-primary">Sign in</Link>
          )}
        </div>

        <nav className="my-6 flex flex-wrap gap-4 text-sm font-bold text-[#273d33]" aria-label="Forum navigation">
          <Link href="/forum" className="hover:underline">Forum home</Link>
          {spaces.map((space) => (
            <Link key={space} href={`/forum/${forumSpacePath(space)}`} className="hover:underline">
              {FORUM_SPACES[forumSpacePath(space) as keyof typeof FORUM_SPACES].title}
            </Link>
          ))}
          {!userName && <Link href="/register" className="hover:underline text-[#96501f]">Register to post</Link>}
        </nav>

        {postingSuspended && (
          <p className="mb-7 border border-amber-300 bg-amber-50 px-4 py-3 text-sm font-semibold text-amber-900">
            Your forum posting access is paused. You can still read discussions. Contact AMSMA if you need help.
          </p>
        )}
        {held && (
          <p className="mb-7 border border-[#c9ad84] bg-[#f8f2e7] px-4 py-3 text-sm text-[#273d33]">
            What you post here is read by the Secretariat before it appears. You will see your own
            contributions marked as waiting until they are released.
          </p>
        )}
        {children}
      </div>
    </div>
  );
}
