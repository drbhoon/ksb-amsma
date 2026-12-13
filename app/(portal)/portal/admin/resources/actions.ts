'use server';

import { formText } from '@/lib/form-text';

import { revalidatePath } from 'next/cache';
import { getCurrentPortalUser } from '@/lib/portal-auth';
import { prisma } from '@/lib/db';
import { storePdfUpload } from '@/lib/uploads';
import { statusForNew } from '@/lib/contributions';

const done = (status: string, title: string) =>
  status === 'PUBLISHED'
    ? `“${title}” is now in the Resources library.`
    : `“${title}” has gone to the Secretariat for approval.`;
import { parseHostedVideoUrl } from '@/lib/video-url';

export type ResourceActionState = { error?: string; ok?: string };

const CATEGORIES = new Set(['ARTICLE', 'EBOOK', 'VIDEO', 'REGULATION', 'GOVT_LETTER', 'CIRCULAR', 'PRESENTATION', 'OTHER']);

async function requireAdmin() {
  const user = await getCurrentPortalUser();
  if (!user || user.role !== 'ADMIN' || user.isTest) throw new Error('Admin access is required.');
  return user;
}

/** Members and committee members may offer a document; an admin releases it. */
async function requireContributor() {
  const user = await getCurrentPortalUser();
  if (!user || user.isTest) throw new Error('Sign in first.');
  if (!['ADMIN', 'COMMITTEE', 'MEMBER'].includes(user.role)) throw new Error('You cannot upload resources.');
  return user;
}

export async function createResource(_previous: ResourceActionState, formData: FormData): Promise<ResourceActionState> {
  const user = await requireContributor();
  const status = statusForNew(user.role, 'RESOURCE');
  const title = formText(formData.get('title'));
  const description = formText(formData.get('description'));
  const requestedCategory = String(formData.get('category') || 'OTHER');
  const category = CATEGORIES.has(requestedCategory) ? requestedCategory : 'OTHER';

  if (title.length < 3) return { error: 'Enter a title with at least three characters.' };
  if (description.length > 800) return { error: 'Keep the summary below 800 characters.' };

  // Videos are linked; everything else is an uploaded document.
  if (category === 'VIDEO') {
    const video = parseHostedVideoUrl(String(formData.get('videoUrl') || ''));
    if (!video.ok) return { error: video.error };
    await prisma.publication.create({
      data: { title, description: description || null, category: category as never, videoUrl: video.url, status, submittedById: user.id },
    });
    revalidatePath('/resources');
    revalidatePath('/portal/admin/resources');
    revalidatePath('/portal/admin/approvals');
    revalidatePath('/portal/submit');
    return { ok: done(status, title) };
  }

  const upload = await storePdfUpload(formData.get('file') as File | null, user.email);
  if (!upload.ok) return { error: upload.error };

  try {
    await prisma.publication.create({
      data: {
        title,
        description: description || null,
        category: category as never,
        fileId: upload.fileId,
        status,
        submittedById: user.id,
      },
    });
  } catch (error) {
    await prisma.storedFile.delete({ where: { id: upload.fileId } }).catch(() => {});
    throw error;
  }

  revalidatePath('/resources');
  revalidatePath('/portal/admin/resources');
  return { ok: `“${title}” is now public.` };
}

export async function toggleResource(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get('id') || '');
  const item = await prisma.publication.findUnique({ where: { id }, select: { status: true } });
  if (!item) return;
  await prisma.publication.update({ where: { id }, data: { status: item.status === 'PUBLISHED' ? 'DRAFT' : 'PUBLISHED' } });
  revalidatePath('/resources');
  revalidatePath('/portal/admin/resources');
}

export async function deleteResource(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get('id') || '');
  const item = await prisma.publication.findUnique({ where: { id }, select: { fileId: true } });
  if (!item) return;
  await prisma.publication.delete({ where: { id } });
  // A linked video has no stored file to clean up.
  if (item.fileId) await prisma.storedFile.delete({ where: { id: item.fileId } }).catch(() => {});
  revalidatePath('/resources');
  revalidatePath('/portal/admin/resources');
}
