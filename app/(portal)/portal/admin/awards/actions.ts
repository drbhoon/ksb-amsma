'use server';

import { formText } from '@/lib/form-text';
import { revalidatePath } from 'next/cache';
import { getCurrentPortalUser } from '@/lib/portal-auth';
import { prisma } from '@/lib/db';
import { storePdfUpload } from '@/lib/uploads';
import { parseHostedVideoUrl } from '@/lib/video-url';
import { statusForNew } from '@/lib/contributions';

export type AwardActionState = { error?: string; ok?: string };

const CATEGORIES = new Set(['ANNOUNCEMENT', 'NOMINATION_FORM', 'WINNERS', 'CITATION', 'PHOTOGRAPH', 'VIDEO', 'OTHER']);

/**
 * Awards works exactly like Resources - a PDF or a hosted video link - with
 * one difference: the Awards page is public, so these files are not gated.
 */
async function requireUploader() {
  const user = await getCurrentPortalUser();
  if (!user || user.isTest) throw new Error('Sign in first.');
  if (!['ADMIN', 'COMMITTEE', 'MEMBER'].includes(user.role)) throw new Error('You cannot upload awards.');
  return user;
}

export async function createAward(_previous: AwardActionState, formData: FormData): Promise<AwardActionState> {
  const user = await requireUploader();
  const title = formText(formData.get('title'));
  const description = formText(formData.get('description'));
  const requested = String(formData.get('category') || 'OTHER');
  const category = CATEGORIES.has(requested) ? requested : 'OTHER';
  const status = statusForNew(user.role, 'AWARD');

  if (title.length < 3) return { error: 'Enter a title with at least three characters.' };
  if (description.length > 800) return { error: 'Keep the summary below 800 characters.' };

  const held = status !== 'PUBLISHED';
  const done = held
    ? `“${title}” has gone to the Secretariat for approval.`
    : `“${title}” is now on the public Awards page.`;

  if (category === 'VIDEO') {
    const video = parseHostedVideoUrl(String(formData.get('videoUrl') || ''));
    if (!video.ok) return { error: video.error };
    await prisma.award.create({
      data: { title, description: description || null, category: category as never, videoUrl: video.url,
        status, submittedById: user.id },
    });
    revalidatePath('/awards');
    revalidatePath('/portal/admin/awards');
    revalidatePath('/portal/admin/approvals');
    return { ok: done };
  }

  const upload = await storePdfUpload(formData.get('file') as File | null, user.email);
  if (!upload.ok) return { error: upload.error };

  try {
    await prisma.award.create({
      data: { title, description: description || null, category: category as never,
        fileId: upload.fileId, status, submittedById: user.id },
    });
  } catch (error) {
    await prisma.storedFile.delete({ where: { id: upload.fileId } }).catch(() => {});
    throw error;
  }

  revalidatePath('/awards');
  revalidatePath('/portal/admin/awards');
  revalidatePath('/portal/admin/approvals');
  return { ok: done };
}

async function requireAdmin() {
  const user = await getCurrentPortalUser();
  if (!user || user.role !== 'ADMIN' || user.isTest) throw new Error('Admin access is required.');
  return user;
}

export async function toggleAward(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get('id') || '');
  const item = await prisma.award.findUnique({ where: { id }, select: { status: true } });
  if (!item) return;
  await prisma.award.update({ where: { id }, data: { status: item.status === 'PUBLISHED' ? 'DRAFT' : 'PUBLISHED' } });
  revalidatePath('/awards');
  revalidatePath('/portal/admin/awards');
}

export async function deleteAward(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get('id') || '');
  const item = await prisma.award.findUnique({ where: { id }, select: { fileId: true } });
  if (!item) return;
  await prisma.award.delete({ where: { id } });
  if (item.fileId) await prisma.storedFile.delete({ where: { id: item.fileId } }).catch(() => {});
  revalidatePath('/awards');
  revalidatePath('/portal/admin/awards');
}
