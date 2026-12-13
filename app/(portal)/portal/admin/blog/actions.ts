'use server';

import { formText } from '@/lib/form-text';

import { revalidatePath } from 'next/cache';
import { getCurrentPortalUser } from '@/lib/portal-auth';
import { prisma } from '@/lib/db';
import { statusForNew } from '@/lib/contributions';

export type BlogActionState = { error?: string; ok?: string };

/**
 * The blog is open to the whole Managing Committee, not just admins: a
 * committee member writes and publishes their own posts. Admins can act on
 * anyone's, so a post can be taken down when its author is unavailable.
 */
async function requireWriter() {
  const user = await getCurrentPortalUser();
  if (!user || user.isTest) throw new Error('Sign in to write a post.');
  // A committee member writes freely; a member's post waits for an admin.
  if (!['ADMIN', 'COMMITTEE', 'MEMBER'].includes(user.role)) throw new Error('Only members and committee members can write posts.');
  return user;
}

/** A writer may act on their own post; an admin on any. */
async function postIEditable(id: string) {
  const user = await requireWriter();
  const post = await prisma.blogPost.findUnique({
    where: { id },
    select: { id: true, authorUserId: true, status: true, coverImageId: true },
  });
  if (!post) return null;
  if (user.role !== 'ADMIN' && post.authorUserId !== user.id) {
    throw new Error('You can only change your own posts.');
  }
  return post;
}

function slugify(title: string): string {
  return title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60) || 'post';
}

export async function createBlogPost(_previous: BlogActionState, formData: FormData): Promise<BlogActionState> {
  const user = await requireWriter();

  const title = formText(formData.get('title'));
  const excerpt = formText(formData.get('excerpt'));
  const body = formText(formData.get('body'));
  const publishNow = formData.get('publish') === 'on';
  // A member has no page on which to manage drafts, so a draft of theirs
  // would be written and then unreachable. Their post always goes to the
  // Secretariat; the draft option belongs to those who can come back to it.
  const status = user.role === 'MEMBER'
    ? 'PENDING'
    : publishNow ? statusForNew(user.role, 'BLOG') : 'DRAFT';

  if (title.length < 3) return { error: 'Enter a title with at least three characters.' };
  if (body.length < 40) return { error: 'The post is too short to publish. Write at least a few sentences.' };
  if (excerpt.length > 400) return { error: 'Keep the summary below 400 characters.' };
  if (body.length > 40000) return { error: 'This post is very long. Keep it below 40,000 characters.' };

  let slug = slugify(title);
  if (await prisma.blogPost.findUnique({ where: { slug }, select: { id: true } })) {
    slug = `${slug}-${Date.now().toString(36).slice(-4)}`;
  }

  await prisma.blogPost.create({
    data: {
      slug,
      title,
      excerpt: excerpt || null,
      body,
      author: user.name,
      authorUserId: user.id,
      status,
      submittedById: user.id,
    },
  });

  revalidatePath('/blog');
  revalidatePath('/portal/admin/blog');
  revalidatePath('/portal/admin/approvals');
  revalidatePath('/portal/submit');
  return {
    ok: status === 'PUBLISHED' ? `“${title}” is now live on the Blog.`
      : status === 'PENDING' ? `“${title}” has gone to the Secretariat for approval.`
      : `“${title}” is saved as a draft.`,
  };
}

export async function toggleBlogPost(formData: FormData) {
  const user = await requireWriter();
  if (user.role === 'MEMBER') throw new Error('An admin releases member posts.');
  const post = await postIEditable(String(formData.get('id') || ''));
  if (!post) return;
  await prisma.blogPost.update({ where: { id: post.id }, data: { status: post.status === 'PUBLISHED' ? 'DRAFT' : 'PUBLISHED' } });
  revalidatePath('/blog');
  revalidatePath('/portal/admin/blog');
}

export async function deleteBlogPost(formData: FormData) {
  const post = await postIEditable(String(formData.get('id') || ''));
  if (!post) return;
  await prisma.blogPost.delete({ where: { id: post.id } });
  if (post.coverImageId) await prisma.storedFile.delete({ where: { id: post.coverImageId } }).catch(() => {});
  revalidatePath('/blog');
  revalidatePath('/portal/admin/blog');
}
