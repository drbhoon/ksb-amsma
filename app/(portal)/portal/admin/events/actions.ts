'use server';

import { formText } from '@/lib/form-text';

import { revalidatePath } from 'next/cache';
import { getCurrentPortalUser } from '@/lib/portal-auth';
import { prisma } from '@/lib/db';
import { storePdfUpload } from '@/lib/uploads';
import { statusForNew } from '@/lib/contributions';

export type EventActionState = { error?: string; ok?: string };

async function requireAdmin() {
  const user = await getCurrentPortalUser();
  if (!user || user.role !== 'ADMIN' || user.isTest) throw new Error('Admin access is required.');
  return user;
}

/** Members and committee members may announce an event; an admin releases it. */
async function requireContributor() {
  const user = await getCurrentPortalUser();
  if (!user || user.isTest) throw new Error('Sign in first.');
  if (!['ADMIN', 'COMMITTEE', 'MEMBER'].includes(user.role)) throw new Error('You cannot add events.');
  return user;
}

function slugify(title: string): string {
  return title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60) || 'event';
}

export async function createEvent(_previous: EventActionState, formData: FormData): Promise<EventActionState> {
  const user = await requireContributor();
  const status = statusForNew(user.role, 'EVENT');

  const title = formText(formData.get('title'));
  const summary = formText(formData.get('summary'));
  const description = formText(formData.get('description'));
  const location = formText(formData.get('location'));
  const startRaw = String(formData.get('startDate') || '');
  const endRaw = String(formData.get('endDate') || '');

  if (title.length < 3) return { error: 'Enter an event name with at least three characters.' };
  if (!location) return { error: 'Enter where the event is being held.' };
  if (!startRaw) return { error: 'Enter the start date.' };
  if (summary.length > 400) return { error: 'Keep the summary below 400 characters.' };
  if (description.length > 6000) return { error: 'Keep the details below 6000 characters.' };

  const startDate = new Date(startRaw);
  if (Number.isNaN(startDate.getTime())) return { error: 'The start date is not a valid date.' };
  // A single-day event needs no end date; it ends when it starts.
  const endDate = endRaw ? new Date(endRaw) : startDate;
  if (Number.isNaN(endDate.getTime())) return { error: 'The end date is not a valid date.' };
  if (endDate < startDate) return { error: 'The end date falls before the start date.' };

  // The brochure is optional: an event can be announced before one exists.
  let attachmentId: string | null = null;
  const brochure = formData.get('brochure') as File | null;
  if (brochure && brochure.size > 0) {
    const upload = await storePdfUpload(brochure, user.email);
    if (!upload.ok) return { error: `Brochure: ${upload.error}` };
    attachmentId = upload.fileId;
  }

  let slug = slugify(title);
  if (await prisma.event.findUnique({ where: { slug }, select: { id: true } })) {
    slug = `${slug}-${Date.now().toString(36).slice(-4)}`;
  }

  try {
    await prisma.event.create({
      data: {
        slug,
        title,
        summary: summary || null,
        description: description || summary || title,
        location,
        startDate,
        endDate,
        attachmentId,
        status,
        submittedById: user.id,
      },
    });
  } catch (error) {
    if (attachmentId) await prisma.storedFile.delete({ where: { id: attachmentId } }).catch(() => {});
    throw error;
  }

  revalidatePath('/events');
  revalidatePath('/portal/admin/events');
  revalidatePath('/portal/admin/approvals');
  revalidatePath('/portal/submit');
  return {
    ok: status === 'PUBLISHED'
      ? `“${title}” is now on the public Events page.`
      : `“${title}” has gone to the Secretariat for approval.`,
  };
}

export async function toggleEvent(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get('id') || '');
  const item = await prisma.event.findUnique({ where: { id }, select: { status: true } });
  if (!item) return;
  await prisma.event.update({ where: { id }, data: { status: item.status === 'PUBLISHED' ? 'DRAFT' : 'PUBLISHED' } });
  revalidatePath('/events');
  revalidatePath('/portal/admin/events');
}

export async function deleteEvent(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get('id') || '');
  const item = await prisma.event.findUnique({ where: { id }, select: { attachmentId: true } });
  if (!item) return;
  await prisma.event.delete({ where: { id } });
  if (item.attachmentId) await prisma.storedFile.delete({ where: { id: item.attachmentId } }).catch(() => {});
  revalidatePath('/events');
  revalidatePath('/portal/admin/events');
}
