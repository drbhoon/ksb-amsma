import { redirect } from 'next/navigation';
import { getCurrentPortalUser } from '@/lib/portal-auth';
import { prisma } from '@/lib/db';
import { LogoutButton } from '@/components/portal/LogoutButton';
import { AdminPortalNav } from '@/components/portal/AdminPortalNav';
import { BlogPostForm } from '@/components/portal/BlogPostForm';
import { BlogActions } from '@/components/portal/BlogActions';
import { deleteBlogPost, toggleBlogPost } from './actions';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Blog' };

export default async function AdminBlogPage() {
  const user = await getCurrentPortalUser();
  if (!user) redirect('/portal/admin/login?next=/portal/admin/blog');
  // The blog is open to the whole committee, not only admins.
  if (user.role !== 'ADMIN' && user.role !== 'COMMITTEE') redirect('/portal');
  if (user.isTest) redirect('/portal/test');

  const isAdmin = user.role === 'ADMIN';

  // A committee member sees their own posts; an admin sees everyone's.
  const posts = await prisma.blogPost.findMany({
    where: isAdmin ? {} : { authorUserId: user.id },
    orderBy: { publishedAt: 'desc' },
    include: { authorUser: { select: { name: true } } },
  });

  return (
    <div className="membership-surface min-h-screen py-10 md:py-14">
      <div className="container-x">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-stone-300 pb-6">
          <div>
            <p className="membership-kicker !text-[#96501f]">Committee</p>
            <h1 className="mt-2 text-3xl font-bold">AMSMA blog</h1>
            <p className="mt-2 text-stone-600">Signed in as {user.name}</p>
          </div>
          <LogoutButton />
        </div>
        {isAdmin && <AdminPortalNav current="blog" />}

        <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] lg:items-start">
          <BlogPostForm authorName={user.name} />
          <section>
            <div className="mb-4">
              <p className="membership-kicker !text-[#96501f]">{isAdmin ? 'All posts' : 'Your posts'}</p>
              <h2 className="mt-2 text-2xl font-bold text-[#273d33]">
                {posts.length} {posts.length === 1 ? 'post' : 'posts'}
              </h2>
            </div>

            {posts.length === 0 ? (
              <p className="membership-card p-5 text-sm text-stone-600">
                Nothing written yet. The public Blog page stays empty until the first post is published.
              </p>
            ) : (
              <div className="grid gap-4">
                {posts.map((post) => (
                  <article key={post.id} className="membership-card p-5">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-bold uppercase tracking-[.08em] text-[#96501f]">
                          {post.publishedAt.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                          {isAdmin && (post.authorUser?.name || post.author) ? ` · ${post.authorUser?.name ?? post.author}` : ''}
                        </p>
                        <h3 className="mt-1 font-bold text-[#273d33]">
                          {post.isPublished ? (
                            <a href={`/blog/${post.slug}`} target="_blank" rel="noopener noreferrer" className="hover:underline">
                              {post.title}
                            </a>
                          ) : post.title}
                        </h3>
                      </div>
                      <span className={post.isPublished
                        ? 'rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-800'
                        : 'rounded-full bg-stone-200 px-3 py-1 text-xs font-bold text-stone-600'}>
                        {post.isPublished ? 'Published' : 'Draft'}
                      </span>
                    </div>

                    {post.excerpt && <p className="mt-3 text-sm leading-relaxed text-stone-600">{post.excerpt}</p>}

                    <BlogActions
                      id={post.id}
                      title={post.title}
                      isPublished={post.isPublished}
                      toggleAction={toggleBlogPost}
                      deleteAction={deleteBlogPost}
                    />
                  </article>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
