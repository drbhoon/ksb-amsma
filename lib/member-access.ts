import { prisma } from './db';
import { getCurrentPortalUser } from './portal-auth';

/**
 * Who may open the Resources library.
 *
 * Resources became a membership benefit rather than a public page. Gating
 * only the page would be decoration: every document is served by
 * /api/files/[id], so that route applies this same rule to any file that
 * belongs to a publication. Event brochures and blog cover images stay
 * public, because those pages are public.
 *
 * A member's subscription is checked, not just their role. An expired or
 * suspended membership loses the library until it is renewed, which is the
 * point of making it a benefit.
 */
export type MemberAccess = {
  user: Awaited<ReturnType<typeof getCurrentPortalUser>>;
  member: { memberNo: string; tier: string; expiresAt: Date; organizationName: string } | null;
};

export async function getResourceAccess(): Promise<MemberAccess | null> {
  const user = await getCurrentPortalUser();
  if (!user || user.isTest) return null;

  if (user.role === 'ADMIN' || user.role === 'COMMITTEE') return { user, member: null };
  if (user.role !== 'MEMBER' || !user.memberId) return null;

  const member = await prisma.member.findUnique({
    where: { id: user.memberId },
    select: { memberNo: true, tier: true, expiresAt: true, status: true, organizationName: true, email: true },
  });
  if (!member || member.status !== 'ACTIVE' || member.expiresAt <= new Date()) return null;
  if (member.email.toLowerCase() !== user.email.toLowerCase()) return null;

  return { user, member };
}

/** The membership behind a signed-in member, for their own dashboard. */
export async function getMyMembership() {
  const user = await getCurrentPortalUser();
  if (!user || user.role !== 'MEMBER' || !user.memberId) return null;
  return prisma.member.findUnique({ where: { id: user.memberId } });
}
