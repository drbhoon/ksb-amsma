import Link from 'next/link';
import { prisma } from '@/lib/db';
import { getForumView, FORUM_SPACES, forumSpacePath } from '@/lib/forum';
import { ForumShell } from '@/components/forum/ForumShell';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Forum' };

const KICKER: Record<string, string> = { PUBLIC: 'Open to all', MEMBERS: 'Members', COMMITTEE: 'Committee' };

export default async function ForumPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const view = await getForumView();
  const query = (await searchParams).q?.trim().slice(0, 100) || '';

  // Only released topics are listed, whoever is reading: a moderator reviews
  // what is waiting in the approvals queue, not by stumbling on it here.
  const visible = { space: { in: view.spaces }, status: 'PUBLISHED' as const, isDeleted: false, isTest: view.isTest };
  const withCounts = {
    author: { select: { name: true } },
    _count: { select: { posts: { where: { status: 'PUBLISHED' as const, isDeleted: false } } } },
  };

  const [recent, results] = await Promise.all([
    prisma.forumTopic.findMany({
      where: visible, orderBy: [{ isPinned: 'desc' }, { updatedAt: 'desc' }], take: 8, include: withCounts,
    }),
    query ? prisma.forumTopic.findMany({
      where: {
        ...visible,
        OR: [
          { title: { contains: query, mode: 'insensitive' } },
          { posts: { some: { body: { contains: query, mode: 'insensitive' }, status: 'PUBLISHED', isDeleted: false } } },
        ],
      },
      orderBy: [{ isPinned: 'desc' }, { updatedAt: 'desc' }], take: 50, include: withCounts,
    }) : Promise.resolve([]),
  ]);

  return (
    <ForumShell
      title="Discussion forum"
      eyebrow="AMSMA community"
      userName={view.user?.name ?? null}
      spaces={view.spaces}
      postingSuspended={Boolean(view.user?.forumPostingSuspended)}
      held={view.held && view.postableSpaces.length > 0}
    >
      <p className="mb-8 max-w-3xl text-stone-600">
        The open discussion is there for anyone with an interest in the industry. Members also have
        a space of their own.
      </p>

      <div className="grid gap-4 md:grid-cols-2">
        {view.spaces.map((space) => {
          const key = forumSpacePath(space) as keyof typeof FORUM_SPACES;
          return (
            <Link key={space} href={`/forum/${key}`} className="membership-card p-6 transition hover:border-[#c9ad84] hover:bg-[#f8f2e7]">
              <p className="membership-kicker !text-[#96501f]">{KICKER[space]}</p>
              <h2 className="mt-2 text-2xl font-bold text-[#273d33]">{FORUM_SPACES[key].title}</h2>
              <p className="mt-2 text-sm text-stone-600">{FORUM_SPACES[key].description}</p>
            </Link>
          );
        })}
        {!view.spaces.includes('MEMBERS') && (
          <div className="membership-card border-dashed p-6">
            <p className="membership-kicker !text-[#96501f]">Members only</p>
            <h2 className="mt-2 text-2xl font-bold text-[#273d33]">{FORUM_SPACES.members.title}</h2>
            <p className="mt-2 text-sm text-stone-600">
              A space for AMSMA members in good standing.{' '}
              <Link className="font-bold text-[#96501f] hover:underline" href="/membership">Become a member →</Link>
            </p>
          </div>
        )}
      </div>

      <form action="/forum" method="get" role="search" className="mt-10 flex flex-col gap-3 sm:flex-row">
        <label htmlFor="forum-search" className="sr-only">Search discussions</label>
        <input id="forum-search" name="q" type="search" defaultValue={query} maxLength={100} placeholder="Search discussions" className="min-w-0 flex-1 border border-stone-300 bg-white px-4 py-3 focus:outline-none focus:ring-2 focus:ring-[#c9ad84]" />
        <button type="submit" className="btn-primary">Search</button>
      </form>

      <section className="mt-10">
        <h2 className="mb-4 text-2xl font-bold text-[#273d33]">{query ? `Search results for “${query}”` : 'Recent discussions'}</h2>
        {(query ? results : recent).length === 0 ? (
          <p className="membership-card p-6 text-stone-600">{query ? 'No discussions match this search.' : 'There are no discussions yet.'}</p>
        ) : (
          <ul className="grid gap-3">
            {(query ? results : recent).map((topic) => (
              <li key={topic.id} className="membership-card p-5">
                <p className="membership-kicker !text-[#96501f]">{KICKER[topic.space]}{topic.isPinned ? ' · Pinned' : ''}</p>
                <h3 className="mt-1 text-lg font-bold text-[#273d33]">
                  <Link className="hover:underline" href={`/forum/${forumSpacePath(topic.space)}/${topic.id}`}>{topic.title}</Link>
                </h3>
                <p className="mt-2 text-xs text-stone-600">{topic.author.name} · {topic.updatedAt.toLocaleDateString('en-IN')} · {Math.max(0, topic._count.posts - 1)} replies</p>
              </li>
            ))}
          </ul>
        )}
      </section>
    </ForumShell>
  );
}
