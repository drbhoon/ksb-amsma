import { unstable_cache, updateTag } from 'next/cache';
import { prisma } from '@/lib/db';
import type { CommitteeRole } from '@prisma/client';

/**
 * The Managing Committee register.
 *
 * One register, read from the database, so the public page and the portal can
 * never drift apart on how somebody's name is spelt. Before Stage 5 the public
 * page carried its own hand-written list and five of the nine names were
 * written differently there than in the register that sends the committee
 * their review emails.
 */

export const COMMITTEE_ROLE_LABELS: Record<CommitteeRole, string> = {
  FOUNDER_PATRON: 'Founder Patron',
  FOUNDER_PRESIDENT: 'Founder President',
  FIRST_PRESIDENT: 'First President',
  VICE_PRESIDENT: 'Vice President',
  SECRETARY: 'Secretary',
  TREASURER: 'Treasurer',
  FOUNDER_MEMBER: 'Founder Member',
  COMMITTEE_MEMBER: 'Committee Member',
};

export function committeeRoleLabel(role: CommitteeRole): string {
  return COMMITTEE_ROLE_LABELS[role] ?? 'Committee Member';
}

export type PublicCommitteeMember = {
  slug: string;
  name: string;
  roleLabel: string;
  title: string;
  photoUrl: string | null;
};

/**
 * An uploaded photograph wins over the one shipped with the site, so replacing
 * somebody's picture does not mean a deploy.
 */
export function committeePhotoUrl(member: { photoFileId: string | null; photoPath: string | null }): string | null {
  if (member.photoFileId) return `/api/files/${member.photoFileId}`;
  return member.photoPath;
}

export const COMMITTEE_CACHE_TAG = 'committee-register';

/**
 * Everyone the Association shows on its committee page, in the admin's order.
 *
 * Cached rather than prerendered. The page cannot be built into static HTML
 * any more - that would need a database connection during `next build`, which
 * means the deploy depends on reaching the production database before the app
 * has even started. So the page renders per request and this query is cached
 * instead: one read an hour at worst, and the admin's save drops the tag so an
 * edit appears at once.
 */
export const listPublicCommittee = unstable_cache(
  async (): Promise<PublicCommitteeMember[]> => {
  const rows = await prisma.committeeMember.findMany({
    where: { isTest: false, showOnWebsite: true },
    orderBy: [{ displayOrder: 'asc' }, { createdAt: 'asc' }],
    select: { slug: true, name: true, role: true, title: true, photoPath: true, photoFileId: true },
  });
  return rows.map((row) => ({
    slug: row.slug,
    name: row.name,
    roleLabel: committeeRoleLabel(row.role),
    title: row.title,
    photoUrl: committeePhotoUrl(row),
  }));
  },
  ['public-committee'],
  { tags: [COMMITTEE_CACHE_TAG], revalidate: 3600 }
);

/**
 * Called from the admin's save, so the public page shows the edit immediately.
 *
 * updateTag, not revalidateTag: in Next 16 revalidateTag marks the entry stale
 * and lets the old value be served once more while it refreshes, so an admin
 * could save, open the page and still see the name they had just changed.
 * updateTag expires it there and then, which is what read-your-own-writes
 * needs. It may only be called from a Server Action, which is where this runs.
 */
export function refreshCommitteeRegister() {
  updateTag(COMMITTEE_CACHE_TAG);
}

/** The whole register, shown to an admin - hidden people included. */
export function listCommitteeForAdmin() {
  return prisma.committeeMember.findMany({
    where: { isTest: false },
    orderBy: [{ displayOrder: 'asc' }, { createdAt: 'asc' }],
    include: { portalUser: { select: { active: true, lastLoginAt: true } } },
  });
}
