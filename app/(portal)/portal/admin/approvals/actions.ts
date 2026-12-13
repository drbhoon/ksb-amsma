'use server';

import { revalidatePath } from 'next/cache';
import { getCurrentPortalUser } from '@/lib/portal-auth';
import { prisma } from '@/lib/db';
import { formText } from '@/lib/form-text';
import type { ContributionKind } from '@/lib/contributions';

async function requireAdmin() {
  const user = await getCurrentPortalUser();
  if (!user || user.role !== 'ADMIN' || user.isTest) throw new Error('Admin access is required.');
  return user;
}

const PATHS: Record<ContributionKind, string[]> = {
  RESOURCE: ['/resources', '/portal/admin/resources'],
  EVENT: ['/events', '/portal/admin/events'],
  AWARD: ['/awards', '/portal/admin/awards'],
  BLOG: ['/blog', '/portal/admin/blog'],
  FORUM_TOPIC: ['/forum'],
  FORUM_POST: ['/forum'],
  COMMENT: ['/blog'],
};

async function setStatus(kind: ContributionKind, id: string, status: 'PUBLISHED' | 'REJECTED', note: string, adminId: string) {
  const data = {
    status,
    reviewedById: adminId,
    reviewedAt: new Date(),
    reviewNote: note || null,
    // Date the item from when it was released, not from when it was drafted,
    // so an approval that took a week does not appear a week old.
    ...(status === 'PUBLISHED' ? { publishedAt: new Date() } : {}),
  };
  // publishedAt only exists on the three dated kinds; the rest take the
  // plain review fields.
  const review = { status, reviewedById: adminId, reviewedAt: new Date(), reviewNote: note || null };

  if (kind === 'RESOURCE') await prisma.publication.update({ where: { id }, data });
  else if (kind === 'EVENT') await prisma.event.update({ where: { id }, data: review });
  else if (kind === 'AWARD') await prisma.award.update({ where: { id }, data });
  else if (kind === 'BLOG') await prisma.blogPost.update({ where: { id }, data });
  else if (kind === 'COMMENT') await prisma.blogComment.update({ where: { id }, data: review });
  else if (kind === 'FORUM_POST') {
    const post = await prisma.forumPost.update({ where: { id }, data: review, select: { topicId: true } });
    // Releasing a reply is what makes the discussion newly active.
    if (status === 'PUBLISHED') {
      await prisma.forumTopic.update({ where: { id: post.topicId }, data: { updatedAt: new Date() } });
    }
  } else if (kind === 'FORUM_TOPIC') {
    // Approving a discussion releases the message it was started with:
    // a topic with no visible post would be an empty page.
    await prisma.$transaction([
      prisma.forumTopic.update({ where: { id }, data: { ...review, updatedAt: new Date() } }),
      prisma.forumPost.updateMany({ where: { topicId: id, status: 'PENDING' }, data: review }),
    ]);
  }

  for (const path of [...PATHS[kind], '/portal/admin/approvals', '/portal/submit']) revalidatePath(path);
}

export async function approveSubmission(formData: FormData) {
  const admin = await requireAdmin();
  const kind = String(formData.get('kind') || '') as ContributionKind;
  const id = String(formData.get('id') || '');
  if (!id || !(kind in PATHS)) return;
  await setStatus(kind, id, 'PUBLISHED', formText(formData.get('note')), admin.id);
}

export async function rejectSubmission(formData: FormData) {
  const admin = await requireAdmin();
  const kind = String(formData.get('kind') || '') as ContributionKind;
  const id = String(formData.get('id') || '');
  if (!id || !(kind in PATHS)) return;
  await setStatus(kind, id, 'REJECTED', formText(formData.get('note')), admin.id);
}
