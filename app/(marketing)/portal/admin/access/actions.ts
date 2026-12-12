'use server';

import { revalidatePath } from 'next/cache';
import { getCurrentPortalUser } from '@/lib/portal-auth';
import { prisma } from '@/lib/db';

export type AccessActionState = { error?: string; ok?: string };

async function requireAdmin() {
  const user = await getCurrentPortalUser();
  if (!user || user.role !== 'ADMIN' || user.isTest) throw new Error('Admin access is required.');
  return user;
}

/**
 * Promote a committee member to admin, or step one back down to committee.
 *
 * Two guards that matter:
 *  - only people who are already on the Managing Committee can be made admin,
 *    so ordinary members can never be promoted by mistake;
 *  - the last remaining admin cannot be demoted, which would lock everyone out
 *    of the dashboard with no way back in.
 */
export async function setAdminRole(_previous: AccessActionState, formData: FormData): Promise<AccessActionState> {
  const actor = await requireAdmin();
  const userId = String(formData.get('userId') || '');
  const makeAdmin = String(formData.get('role') || '') === 'ADMIN';

  const target = await prisma.portalUser.findUnique({
    where: { id: userId },
    select: { id: true, name: true, role: true, active: true, committeeMemberId: true },
  });
  if (!target) return { error: 'That person was not found.' };
  if (!target.active) return { error: `${target.name}'s account is not active.` };

  if (makeAdmin) {
    if (!target.committeeMemberId) {
      return { error: `${target.name} is not on the Managing Committee. Only committee members can be given admin rights.` };
    }
    if (target.role === 'ADMIN') return { ok: `${target.name} already has admin rights.` };
    await prisma.portalUser.update({ where: { id: target.id }, data: { role: 'ADMIN' } });
    revalidatePath('/portal/admin/access');
    return { ok: `${target.name} can now administer the site.` };
  }

  if (target.id === actor.id) {
    return { error: 'You cannot remove your own admin rights. Ask another admin to do it.' };
  }
  const adminCount = await prisma.portalUser.count({ where: { role: 'ADMIN', active: true } });
  if (adminCount <= 1) {
    return { error: 'This is the only admin left. Give someone else admin rights first.' };
  }

  await prisma.portalUser.update({ where: { id: target.id }, data: { role: 'COMMITTEE' } });
  revalidatePath('/portal/admin/access');
  return { ok: `${target.name} is back to committee access.` };
}
