import type { PortalRole, ContentStatus } from '@prisma/client';

/**
 * Who may contribute what, and whether it waits for an admin.
 *
 * Dr Bhoon, 13 December: "A committee member can start a chat and blog post
 * without approval. He needs approval only for upload." So a committee
 * member writes freely and is held only when putting a FILE on the site -
 * a resource, an event or an award. An ordinary member is held on
 * everything. An admin publishes directly.
 *
 * Every rule lives here rather than in the four actions, so the matrix can
 * be read in one place and cannot drift apart between them.
 */
export type ContributionKind = 'RESOURCE' | 'EVENT' | 'AWARD' | 'BLOG' | 'FORUM_TOPIC' | 'FORUM_POST' | 'COMMENT';

export const KIND_LABELS: Record<ContributionKind, string> = {
  RESOURCE: 'Resource',
  EVENT: 'Event',
  AWARD: 'Award',
  BLOG: 'Blog post',
  FORUM_TOPIC: 'Forum discussion',
  FORUM_POST: 'Forum reply',
  COMMENT: 'Blog comment',
};

export function mayContribute(role: PortalRole, kind: ContributionKind): boolean {
  if (role === 'ADMIN' || role === 'COMMITTEE') return true;
  if (role === 'MEMBER') return true;
  return false; // VISITOR contributes nothing until the public forum opens.
}

/** The status a newly created item takes, given who made it. */
export function statusForNew(role: PortalRole, kind: ContributionKind): ContentStatus {
  if (role === 'ADMIN') return 'PUBLISHED';
  if (role === 'COMMITTEE' && kind === 'BLOG') return 'PUBLISHED';
  return 'PENDING';
}

/** Plain English for the person filling the form in. */
export function submissionNotice(role: PortalRole, kind: ContributionKind): string {
  const status = statusForNew(role, kind);
  if (status === 'PUBLISHED') return 'This appears on the site immediately.';
  return 'This goes to the Secretariat for approval. You will see it listed below as waiting, and it appears on the site once an admin releases it.';
}

export const STATUS_LABELS: Record<ContentStatus, string> = {
  DRAFT: 'Draft',
  PENDING: 'Waiting for approval',
  PUBLISHED: 'Published',
  REJECTED: 'Not accepted',
};

export const STATUS_CLASS: Record<ContentStatus, string> = {
  DRAFT: 'rounded-full bg-stone-200 px-3 py-1 text-xs font-bold text-stone-700',
  PENDING: 'rounded-full bg-[#f3e2c7] px-3 py-1 text-xs font-bold text-[#96501f]',
  PUBLISHED: 'rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-800',
  REJECTED: 'rounded-full bg-red-100 px-3 py-1 text-xs font-bold text-red-800',
};
