import Link from 'next/link';
import { notFound } from 'next/navigation';
import { prisma } from '@/lib/db';
import { FORUM_SPACES, getForumView, parseForumSpace, forumSpacePath } from '@/lib/forum';
import { ForumShell } from '@/components/forum/ForumShell';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Forum Discussions' };

export default async function ForumSpacePage({ params, searchParams }: { params: Promise<{ space: string }>; searchParams: Promise<{ page?: string }> }) {
  const { space: slug } = await params;
  const space = parseForumSpace(slug);
  if (!space) notFound();
  const view = await getForumView();
  // A space this reader may not open is simply not there, rather than an
  // invitation to sign in as somebody else.
  if (!view.spaces.includes(space)) notFound();

  const requestedPage = Number((await searchParams).page || '1');
  const page = Number.isSafeInteger(requestedPage) && requestedPage > 0 ? Math.min(requestedPage, 1000) : 1;
  const pageSize = 20;

  // Someone who has started a topic that is still waiting sees their own,
  // marked as waiting. Without that they post and nothing appears.
  const where = {
    space, isDeleted: false, isTest: view.isTest,
    ...(view.user
      ? { OR: [{ status: 'PUBLISHED' as const }, { status: 'PENDING' as const, authorId: view.user.id }] }
      : { status: 'PUBLISHED' as const }),
  };

  const [total, topics] = await Promise.all([
    prisma.forumTopic.count({ where }),
    prisma.forumTopic.findMany({
      where, orderBy: [{ isPinned: 'desc' }, { updatedAt: 'desc' }], skip: (page - 1) * pageSize, take: pageSize,
      include: { author: { select: { name: true } }, _count: { select: { posts: { where: { status: 'PUBLISHED', isDeleted: false } } } } },
    }),
  ]);

  const label = FORUM_SPACES[forumSpacePath(space) as keyof typeof FORUM_SPACES];
  const mayPost = view.postableSpaces.includes(space);

  return (
    <ForumShell
      title={label.title}
      eyebrow={space === 'PUBLIC' ? 'Open discussion' : 'Private forum'}
      userName={view.user?.name ?? null}
      spaces={view.spaces}
      postingSuspended={Boolean(view.user?.forumPostingSuspended)}
      held={view.held && mayPost}
    >
      <div className="mb-7 flex flex-wrap items-center justify-between gap-4">
        <p className="max-w-2xl text-stone-600">{label.description}</p>
        {mayPost ? (
          <Link href={`/forum/new?space=${slug}`} className="btn-primary">Start a discussion</Link>
        ) : !view.user && space === 'PUBLIC' ? (
          <Link href="/register" className="btn-primary">Register to post</Link>
        ) : null}
      </div>
      {topics.length === 0 ? (
        <div className="membership-card p-7 text-stone-600">No discussions here yet.</div>
      ) : (
        <ul className="grid gap-3">
          {topics.map((topic) => (
            <li key={topic.id} className="membership-card p-5 sm:p-6">
              <h2 className="text-xl font-bold text-[#273d33]">
                <Link href={`/forum/${slug}/${topic.id}`} className="hover:underline">{topic.isPinned ? 'Pinned · ' : ''}{topic.title}</Link>
              </h2>
              <p className="mt-2 text-sm text-stone-600">
                {topic.author.name} · {topic.updatedAt.toLocaleDateString('en-IN')} · {Math.max(0, topic._count.posts - 1)} replies{topic.isClosed ? ' · Closed' : ''}
                {topic.status === 'PENDING' && (
                  <span className="ml-2 rounded-full bg-[#f3e2c7] px-2 py-0.5 text-xs font-bold text-[#96501f]">Waiting for approval</span>
                )}
              </p>
            </li>
          ))}
        </ul>
      )}
      {total > pageSize && <nav aria-label="Discussion pages" className="mt-7 flex gap-5 text-sm font-bold text-[#273d33]">
        {page > 1 && <Link href={`/forum/${slug}?page=${page - 1}`} className="hover:underline">Previous</Link>}
        <span>Page {page} of {Math.ceil(total / pageSize)}</span>
        {page * pageSize < total && <Link href={`/forum/${slug}?page=${page + 1}`} className="hover:underline">Next</Link>}
      </nav>}
    </ForumShell>
  );
}
