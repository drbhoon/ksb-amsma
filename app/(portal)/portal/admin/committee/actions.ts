'use server';

import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { prisma } from '@/lib/db';
import { getCurrentPortalUser } from '@/lib/portal-auth';
import { recordAudit } from '@/lib/audit';
import { storeUpload } from '@/lib/uploads';
import { COMMITTEE_ROLE_LABELS, refreshCommitteeRegister } from '@/lib/committee';
import type { CommitteeRole } from '@prisma/client';

export type CommitteeFormState = { error?: string; ok?: string; fieldErrors?: Record<string, string> };

const ROLES = Object.keys(COMMITTEE_ROLE_LABELS) as [CommitteeRole, ...CommitteeRole[]];

const schema = z.object({
  id: z.string().min(1),
  name: z.string().trim().min(2, 'Give the full name as it should appear on the website.').max(120),
  role: z.enum(ROLES),
  title: z.string().trim().max(160).default(''),
  displayOrder: z.coerce.number().int().min(1, 'Position must be 1 or more.').max(999),
  showOnWebsite: z.boolean(),
});

/** Photographs are shown at 600x600 on the page; anything larger is wasted bytes. */
const PHOTO_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_PHOTO_BYTES = 4 * 1024 * 1024;

export async function updateCommitteeMember(
  _prev: CommitteeFormState,
  formData: FormData
): Promise<CommitteeFormState> {
  const admin = await getCurrentPortalUser();
  if (!admin || admin.role !== 'ADMIN' || admin.isTest) throw new Error('Admin access is required.');

  const parsed = schema.safeParse({
    id: formData.get('id'),
    name: formData.get('name'),
    role: formData.get('role'),
    title: formData.get('title') ?? '',
    displayOrder: formData.get('displayOrder'),
    showOnWebsite: formData.get('showOnWebsite') === 'on',
  });

  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] ?? 'form');
      if (!fieldErrors[key]) fieldErrors[key] = issue.message;
    }
    return { error: 'Some details need correcting.', fieldErrors };
  }

  const existing = await prisma.committeeMember.findUnique({
    where: { id: parsed.data.id },
    select: { id: true, name: true, isTest: true, photoFileId: true },
  });
  if (!existing || existing.isTest) return { error: 'That committee member no longer exists.' };

  // The photograph is optional on every save: leaving the field empty keeps
  // the current picture rather than clearing it.
  let photoFileId: string | undefined;
  const photo = formData.get('photo');
  if (photo instanceof File && photo.size > 0) {
    if (!PHOTO_TYPES.includes(photo.type)) {
      return { error: 'The photograph must be a JPEG, PNG or WebP image.', fieldErrors: { photo: 'Not an image file.' } };
    }
    if (photo.size > MAX_PHOTO_BYTES) {
      return {
        error: `That photograph is ${(photo.size / 1024 / 1024).toFixed(1)} MB. Keep it under ${MAX_PHOTO_BYTES / 1024 / 1024} MB.`,
        fieldErrors: { photo: 'Too large.' },
      };
    }
    const stored = await storeUpload(photo, admin.email);
    if (!stored.ok) return { error: stored.error, fieldErrors: { photo: stored.error } };
    photoFileId = stored.fileId;
  }

  const updated = await prisma.committeeMember.update({
    where: { id: existing.id },
    data: {
      name: parsed.data.name,
      role: parsed.data.role,
      title: parsed.data.title,
      displayOrder: parsed.data.displayOrder,
      showOnWebsite: parsed.data.showOnWebsite,
      ...(photoFileId ? { photoFileId } : {}),
    },
    select: { id: true, name: true, portalUser: { select: { id: true } } },
  });

  // One register, one spelling: the portal account follows the page.
  if (updated.portalUser) {
    await prisma.portalUser.update({ where: { id: updated.portalUser.id }, data: { name: updated.name } });
  }

  // An old photograph is nobody else's: drop the bytes rather than leave them
  // in the database for ever.
  if (photoFileId && existing.photoFileId) {
    await prisma.storedFile.delete({ where: { id: existing.photoFileId } }).catch(() => undefined);
  }

  await recordAudit({
    event: 'COMMITTEE_EDIT',
    actorUserId: admin.id,
    details: { memberId: existing.id, was: existing.name, now: updated.name, photoReplaced: Boolean(photoFileId) },
  });

  refreshCommitteeRegister();
  revalidatePath('/committee');
  revalidatePath('/portal/admin/committee');
  return { ok: `${updated.name} updated. The committee page has been refreshed.` };
}
