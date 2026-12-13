import { notFound } from 'next/navigation';
import Link from 'next/link';
import { prisma } from '@/lib/db';
import { getCurrentPortalUser } from '@/lib/portal-auth';
import { BlogCommentForm } from '@/components/marketing/BlogComments';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = await prisma.blogPost.findUnique({ where: { slug } });
  if (!post) return { title: 'Not found' };
  return { title: post.title, description: post.excerpt ?? undefined };
}

export default async function BlogPostPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = await prisma.blogPost.findUnique({
    where: { slug },
    include: { coverImage: { select: { id: true } } },
  });

  // Drafts stay invisible to the public even if the URL is known.
  if (!post || post.status !== 'PUBLISHED') notFound();

  const user = await getCurrentPortalUser();
  const signedIn = Boolean(user && !user.isTest);
  const commentsHeld = Boolean(user && user.role !== 'ADMIN' && user.role !== 'COMMITTEE');

  // Released comments, plus the reader's own that are still waiting - so a
  // person who has just commented can see that it arrived.
  const comments = await prisma.blogComment.findMany({
    where: {
      postId: post.id,
      ...(user
        ? { OR: [{ status: 'PUBLISHED' as const }, { status: 'PENDING' as const, authorId: user.id }] }
        : { status: 'PUBLISHED' as const }),
    },
    orderBy: { createdAt: 'asc' },
    include: { author: { select: { id: true, name: true, role: true } } },
    take: 200,
  });

  return (
    <>
      <header className="ll-page-hero">
        <div className="ll-page-hero-inner">
          <p className="ll-eyebrow">
            {post.author ? `${post.author} · ` : ''}
            {post.publishedAt.toLocaleDateString('en-IN', {
              day: 'numeric', month: 'long', year: 'numeric',
            })}
          </p>
          <h1 className="ll-title">{post.title}</h1>
          {post.excerpt && <p className="ll-lede">{post.excerpt}</p>}
        </div>
      </header>

      <section className="ll-section ll-alt">
        <div className="ll-section-inner" data-reveal>
          {post.coverImage && (
            /* eslint-disable-next-line @next/next/no-img-element */
            <img
              src={`/api/files/${post.coverImage.id}`}
              alt=""
              className="ll-post-cover"
              loading="lazy"
            />
          )}
          <div className="ll-prose ll-post-body">
            {/* Body is plain text from the admin form. Split on blank lines so
                paragraphs render, and never inject HTML - React escapes it. */}
            {post.body.split(/\n\s*\n/).map((para, i) => (
              <p key={i}>{para}</p>
            ))}
          </div>
          <div className="ll-button-row">
            <Link className="ll-button" href="/blog">All posts</Link>
          </div>

          <section className="ll-comments" aria-labelledby="comments-heading">
            <h2 id="comments-heading" className="ll-heading">
              {comments.length === 0 ? 'Comments' : `${comments.length} comment${comments.length === 1 ? '' : 's'}`}
            </h2>

            {comments.length === 0 ? (
              <p className="ll-prose">No comments yet.</p>
            ) : (
              <ul className="ll-comment-list">
                {comments.map((c) => (
                  <li key={c.id} className={`membership-card p-5 ${c.status === 'PENDING' ? 'opacity-70' : ''}`}>
                    <p className="text-sm font-bold text-[#273d33]">
                      {c.author.name}
                      {c.author.role === 'ADMIN' ? ' · AMSMA' : c.author.role === 'COMMITTEE' ? ' · Committee' : ''}
                      <span className="ml-2 font-normal text-xs text-stone-500">
                        {c.createdAt.toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}
                      </span>
                      {c.status === 'PENDING' && (
                        <span className="ml-2 rounded-full bg-[#f3e2c7] px-2 py-0.5 text-xs font-bold text-[#96501f]">
                          Waiting for approval — only you can see this
                        </span>
                      )}
                    </p>
                    <p className="mt-2 whitespace-pre-wrap break-words text-sm leading-relaxed text-[#273d33]">{c.body}</p>
                  </li>
                ))}
              </ul>
            )}

            {signedIn ? (
              <BlogCommentForm slug={slug} held={commentsHeld} />
            ) : (
              <p className="ll-prose mt-5">
                <Link className="font-bold text-[#96501f] hover:underline" href={`/forum/login?next=/blog/${slug}`}>Sign in</Link>
                {' '}or{' '}
                <Link className="font-bold text-[#96501f] hover:underline" href="/register">register</Link>
                {' '}to leave a comment.
              </p>
            )}
          </section>
        </div>
      </section>
    </>
  );
}
