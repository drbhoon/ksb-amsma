import Link from 'next/link';
import { notFound } from 'next/navigation';
import { prisma } from '@/lib/db';
import { getForumView, parseForumSpace } from '@/lib/forum';
import { ForumShell } from '@/components/forum/ForumShell';
import { ReplyForm } from '@/components/forum/ForumForms';
import { ModerationAction } from '@/components/forum/ModerationAction';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Discussion' };

export default async function ForumTopicPage({ params, searchParams }: { params: Promise<{ space: string; id: string }>; searchParams: Promise<{ page?: string }> }) {
  const { space: slug, id } = await params;
  const space = parseForumSpace(slug);
  if (!space) notFound();
  const view = await getForumView();
  if (!view.spaces.includes(space)) notFound();

  const topic = await prisma.forumTopic.findUnique({
    where: { id },
    select: { title: true, space: true, isTest: true, isClosed: true, status: true, isDeleted: true, isPinned: true, authorId: true, reviewNote: true },
  });
  if (!topic || topic.space !== space || topic.isTest !== view.isTest) notFound();

  const isAuthor = Boolean(view.user && view.user.id === topic.authorId);
  const readable = topic.status === 'PUBLISHED'
    ? !topic.isDeleted || view.isModerator
    : view.isModerator || (isAuthor && topic.status === 'PENDING');
  if (!readable) notFound();

  const requestedPage = Number((await searchParams).page || '1');
  const page = Number.isSafeInteger(requestedPage) && requestedPage > 0 ? Math.min(requestedPage, 1000) : 1;
  const pageSize = 30;

  // A moderator sees everything; everyone else sees what is released, plus
  // their own replies still waiting.
  const where = view.isModerator
    ? { topicId: id }
    : {
        topicId: id, isDeleted: false,
        ...(view.user
          ? { OR: [{ status: 'PUBLISHED' as const }, { status: 'PENDING' as const, authorId: view.user.id }] }
          : { status: 'PUBLISHED' as const }),
      };

  const [total, posts] = await Promise.all([
    prisma.forumPost.count({ where }),
    prisma.forumPost.findMany({
      where, orderBy: { createdAt: 'asc' }, skip: (page - 1) * pageSize, take: pageSize,
      include: { author: { select: { id: true, name: true, role: true, isTest: true, forumPostingSuspended: true } } },
    }),
  ]);

  const eyebrow = space === 'COMMITTEE' ? 'Committee discussion' : space === 'PUBLIC' ? 'Open discussion' : 'Member discussion';
  const mayPost = view.postableSpaces.includes(space);

  return (
    <ForumShell
      title={topic.title}
      eyebrow={eyebrow}
      userName={view.user?.name ?? null}
      spaces={view.spaces}
      postingSuspended={Boolean(view.user?.forumPostingSuspended)}
      held={view.held && mayPost}
    >
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <Link href={`/forum/${slug}`} className="text-sm font-bold text-[#96501f] hover:underline">← All {slug} discussions</Link>
        <div className="flex flex-wrap items-center gap-3">
          {topic.isClosed && <span className="rounded-full bg-stone-200 px-3 py-1 text-xs font-bold text-stone-600">Closed</span>}
          {topic.status === 'PENDING' && <span className="rounded-full bg-[#f3e2c7] px-3 py-1 text-xs font-bold text-[#96501f]">Waiting for approval</span>}
          {topic.status === 'REJECTED' && <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-amber-800">Hidden</span>}
          {topic.isDeleted && <span className="rounded-full bg-red-100 px-3 py-1 text-xs font-bold text-red-800">Removed</span>}
          {topic.isPinned && <span className="rounded-full bg-[#f8f2e7] px-3 py-1 text-xs font-bold text-[#96501f]">Pinned</span>}
          {view.isModerator && <>
            <ModerationAction target="topic" id={id} action={topic.isClosed ? 'open' : 'close'} label={topic.isClosed ? 'Reopen topic' : 'Close topic'} />
            <ModerationAction target="topic" id={id} action={topic.isPinned ? 'unpin' : 'pin'} label={topic.isPinned ? 'Unpin topic' : 'Pin topic'} />
            <ModerationAction target="topic" id={id} action={topic.status === 'PUBLISHED' ? 'hide' : 'show'} label={topic.status === 'PUBLISHED' ? 'Hide topic' : 'Show topic'} />
            <ModerationAction target="topic" id={id} action={topic.isDeleted ? 'restore' : 'delete'} label={topic.isDeleted ? 'Restore topic' : 'Remove topic'} danger={!topic.isDeleted} />
          </>}
        </div>
      </div>

      {isAuthor && topic.status === 'PENDING' && (
        <p className="mb-6 border border-[#c9ad84] bg-[#f8f2e7] px-4 py-3 text-sm text-[#273d33]">
          Only you and the Secretariat can see this discussion. It appears to everybody else once it is released.
        </p>
      )}
      {isAuthor && topic.status === 'REJECTED' && topic.reviewNote && (
        <p className="mb-6 border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-900">
          The Secretariat has not published this: {topic.reviewNote}
        </p>
      )}

      <ol className="grid gap-4">
        {posts.map((post, index) => (
          <li key={post.id} className={`membership-card p-5 sm:p-7 ${post.status !== 'PUBLISHED' || post.isDeleted ? 'opacity-65' : ''}`}>
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-stone-200 pb-3">
              <div>
                <p className="font-bold text-[#273d33]">
                  {post.author.name}
                  {post.author.isTest ? ' · Test member' : post.author.role === 'ADMIN' ? ' · Admin' : post.author.role === 'COMMITTEE' ? ' · Committee' : ''}
                </p>
                <p className="mt-1 text-xs text-stone-500">
                  {post.createdAt.toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Kolkata' })} IST
                  {post.status === 'PENDING' && ' · waiting for approval'}
                </p>
              </div>
              {view.isModerator && <div className="flex flex-wrap gap-3">
                <ModerationAction target="post" id={post.id} action={post.status === 'PUBLISHED' ? 'hide' : 'show'} label={post.status === 'PUBLISHED' ? 'Hide post' : 'Show post'} />
                {(post.isDeleted || page !== 1 || index !== 0) && <ModerationAction target="post" id={post.id} action={post.isDeleted ? 'restore' : 'delete'} label={post.isDeleted ? 'Restore post' : 'Remove post'} danger={!post.isDeleted} />}
                {(post.author.role === 'MEMBER' || post.author.role === 'VISITOR' || post.author.isTest) && <ModerationAction target="user" id={post.author.id} action={post.author.forumPostingSuspended ? 'unsuspend' : 'suspend'} label={post.author.forumPostingSuspended ? 'Allow posting' : 'Pause posting'} danger={!post.author.forumPostingSuspended} />}
              </div>}
            </div>
            <p className="mt-4 whitespace-pre-wrap break-words leading-relaxed text-[#273d33]">
              {post.isDeleted ? 'This post was removed by an administrator.'
                : post.status === 'REJECTED' && !view.isModerator ? 'This post is hidden.'
                : post.body}
            </p>
          </li>
        ))}
      </ol>

      {total > pageSize && <nav aria-label="Reply pages" className="mt-7 flex gap-5 text-sm font-bold text-[#273d33]">
        {page > 1 && <Link href={`/forum/${slug}/${id}?page=${page - 1}`} className="hover:underline">Previous</Link>}
        <span>Page {page} of {Math.ceil(total / pageSize)}</span>
        {page * pageSize < total && <Link href={`/forum/${slug}/${id}?page=${page + 1}`} className="hover:underline">Next</Link>}
      </nav>}

      {!topic.isClosed && topic.status === 'PUBLISHED' && !topic.isDeleted && mayPost && <ReplyForm topicId={id} held={view.held} />}
      {!view.user && space === 'PUBLIC' && !topic.isClosed && topic.status === 'PUBLISHED' && (
        <p className="mt-8 border border-[#c9ad84] bg-[#f8f2e7] px-4 py-4 text-sm text-[#273d33]">
          <Link className="font-bold text-[#96501f] hover:underline" href={`/forum/login?next=/forum/${slug}/${id}`}>Sign in</Link>
          {' '}or{' '}
          <Link className="font-bold text-[#96501f] hover:underline" href="/register">register</Link>
          {' '}to join this discussion.
        </p>
      )}
    </ForumShell>
  );
}
