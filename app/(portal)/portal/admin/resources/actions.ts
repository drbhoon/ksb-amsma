'use server';

import { formText } from '@/lib/form-text';

import { revalidatePath } from 'next/cache';
import { getCurrentPortalUser } from '@/lib/portal-auth';
import { prisma } from '@/lib/db';
import { storePdfUpload } from '@/lib/uploads';

export type ResourceActionState = { error?: string; ok?: string };

const CATEGORIES = new Set(['ARTICLE', 'EBOOK', 'VIDEO', 'REGULATION', 'GOVT_LETTER', 'CIRCULAR', 'PRESENTATION', 'OTHER']);

/**
 * A video resource is a link, never an upload. A 50 MB file in Postgres is
 * roughly ten times a typical PDF and would not stream - the whole file would
 * download before it played. Only YouTube and Vimeo are accepted, so the page
 * embeds a known player rather than whatever a pasted URL points at.
 */
function parseVideoUrl(raw: string): { ok: true; url: string } | { ok: false; error: string } {
  const value = raw.trim();
  if (!value) return { ok: false, error: 'Paste the YouTube or Vimeo link for this video.' };
  let parsed: URL;
  try { parsed = new URL(/^https?:\/\//i.test(value) ? value : `https://${value}`); }
  catch { return { ok: false, error: 'That does not look like a web link. Copy the address from the video page.' }; }

  const host = parsed.hostname.replace(/^www\./, '').toLowerCase();
  const allowed = ['youtube.com', 'youtu.be', 'm.youtube.com', 'vimeo.com', 'player.vimeo.com'];
  if (!allowed.includes(host)) {
    return { ok: false, error: 'Only YouTube and Vimeo links are accepted. Upload the video there first, then paste the link here.' };
  }
  return { ok: true, url: parsed.toString() };
}

async function requireAdmin() {
  const user = await getCurrentPortalUser();
  if (!user || user.role !== 'ADMIN' || user.isTest) throw new Error('Admin access is required.');
  return user;
}

export async function createResource(_previous: ResourceActionState, formData: FormData): Promise<ResourceActionState> {
  const user = await requireAdmin();
  const title = formText(formData.get('title'));
  const description = formText(formData.get('description'));
  const requestedCategory = String(formData.get('category') || 'OTHER');
  const category = CATEGORIES.has(requestedCategory) ? requestedCategory : 'OTHER';

  if (title.length < 3) return { error: 'Enter a title with at least three characters.' };
  if (description.length > 800) return { error: 'Keep the summary below 800 characters.' };

  // Videos are linked; everything else is an uploaded document.
  if (category === 'VIDEO') {
    const video = parseVideoUrl(String(formData.get('videoUrl') || ''));
    if (!video.ok) return { error: video.error };
    await prisma.publication.create({
      data: { title, description: description || null, category: category as never, videoUrl: video.url, isPublished: true },
    });
    revalidatePath('/resources');
    revalidatePath('/portal/admin/resources');
    return { ok: `“${title}” is now public.` };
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
        isPublished: true,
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
  const item = await prisma.publication.findUnique({ where: { id }, select: { isPublished: true } });
  if (!item) return;
  await prisma.publication.update({ where: { id }, data: { isPublished: !item.isPublished } });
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
