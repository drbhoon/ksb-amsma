'use server';

import { revalidatePath } from 'next/cache';
import { prisma } from '@/lib/db';
import { getCurrentPortalUser } from '@/lib/portal-auth';
import { formText } from '@/lib/form-text';
import { statusForNew } from '@/lib/contributions';

export type CommentState = { error?: string; ok?: string };

/**
 * Leave a comment on a blog post.
 *
 * Open to anyone with an account - a registered visitor included. A
 * committee member's or admin's comment appears at once; everyone else's
 * waits for the Secretariat.
 */
export async function createBlogComment(_previous: CommentState, formData: FormData): Promise<CommentState> {
  const user = await getCurrentPortalUser();
  if (!user || user.isTest) return { error: 'Sign in to comment.' };
  if (user.forumPostingSuspended) return { error: 'Your posting access is paused. Please contact AMSMA.' };

  const slug = String(formData.get('slug') || '');
  const body = formText(formData.get('body'));
  if (body.length < 2) return { error: 'Write a comment first.' };
  if (body.length > 4000) return { error: 'Keep your comment below 4,000 characters.' };

  const post = await prisma.blogPost.findUnique({ where: { slug }, select: { id: true, status: true } });
  if (!post || post.status !== 'PUBLISHED') return { error: 'This post is not open for comments.' };

  const recent = await prisma.blogComment.count({
    where: { authorId: user.id, createdAt: { gte: new Date(Date.now() - 60 * 1000) } },
  });
  if (recent >= 5) return { error: 'Please wait a moment before commenting again.' };

  // A committee member or admin writes freely; everyone else is read first.
  const status = user.role === 'ADMIN' || user.role === 'COMMITTEE'
    ? 'PUBLISHED'
    : statusForNew(user.role, 'BLOG') === 'PUBLISHED' ? 'PUBLISHED' : 'PENDING';

  await prisma.blogComment.create({ data: { postId: post.id, authorId: user.id, body, status } });

  revalidatePath(`/blog/${slug}`);
  revalidatePath('/portal/admin/approvals');
  return {
    ok: status === 'PUBLISHED'
      ? 'Your comment is published.'
      : 'Thank you. Your comment has gone to the Secretariat and appears once it is released.',
  };
}
