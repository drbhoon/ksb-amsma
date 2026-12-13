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
  if (kind === 'RESOURCE') await prisma.publication.update({ where: { id }, data });
  else if (kind === 'EVENT') await prisma.event.update({ where: { id }, data: { status, reviewedById: adminId, reviewedAt: new Date(), reviewNote: note || null } });
  else if (kind === 'AWARD') await prisma.award.update({ where: { id }, data });
  else await prisma.blogPost.update({ where: { id }, data });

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
