import { prisma } from './db';
import type { ContributionKind } from './contributions';

/**
 * Everything waiting for an admin, from one place.
 *
 * Four tables hold contributions, so without this the queue, the sidebar
 * badge and any future reminder would each carry their own copy of "what
 * counts as waiting" and drift apart.
 */
export type PendingItem = {
  kind: ContributionKind;
  id: string;
  title: string;
  summary: string | null;
  detail: string | null;
  submittedBy: string;
  submittedEmail: string | null;
  submittedAt: Date;
  fileId: string | null;
  fileName: string | null;
  videoUrl: string | null;
  extra: string | null;
};

const who = (u: { name: string; email: string } | null) => ({
  submittedBy: u?.name ?? 'Unknown',
  submittedEmail: u?.email ?? null,
});

export async function listPending(): Promise<PendingItem[]> {
  const [resources, events, awards, posts] = await Promise.all([
    prisma.publication.findMany({
      where: { status: 'PENDING' },
      include: { submittedBy: { select: { name: true, email: true } }, file: { select: { id: true, filename: true } } },
      orderBy: { createdAt: 'asc' },
    }),
    prisma.event.findMany({
      where: { status: 'PENDING' },
      include: { submittedBy: { select: { name: true, email: true } }, attachment: { select: { id: true, filename: true } } },
      orderBy: { createdAt: 'asc' },
    }),
    prisma.award.findMany({
      where: { status: 'PENDING' },
      include: { submittedBy: { select: { name: true, email: true } }, file: { select: { id: true, filename: true } } },
      orderBy: { createdAt: 'asc' },
    }),
    prisma.blogPost.findMany({
      where: { status: 'PENDING' },
      include: { submittedBy: { select: { name: true, email: true } } },
      orderBy: { createdAt: 'asc' },
    }),
  ]);

  const items: PendingItem[] = [
    ...resources.map((r) => ({
      kind: 'RESOURCE' as const, id: r.id, title: r.title, summary: r.description,
      detail: null, ...who(r.submittedBy), submittedAt: r.createdAt,
      fileId: r.file?.id ?? null, fileName: r.file?.filename ?? null, videoUrl: r.videoUrl,
      extra: r.category.replace(/_/g, ' ').toLowerCase(),
    })),
    ...events.map((e) => ({
      kind: 'EVENT' as const, id: e.id, title: e.title, summary: e.summary,
      detail: e.description, ...who(e.submittedBy), submittedAt: e.createdAt,
      fileId: e.attachment?.id ?? null, fileName: e.attachment?.filename ?? null, videoUrl: null,
      extra: `${e.location} · ${e.startDate.toLocaleDateString('en-IN')}`,
    })),
    ...awards.map((a) => ({
      kind: 'AWARD' as const, id: a.id, title: a.title, summary: a.description,
      detail: null, ...who(a.submittedBy), submittedAt: a.createdAt,
      fileId: a.file?.id ?? null, fileName: a.file?.filename ?? null, videoUrl: a.videoUrl,
      extra: a.category.replace(/_/g, ' ').toLowerCase(),
    })),
    ...posts.map((p) => ({
      kind: 'BLOG' as const, id: p.id, title: p.title, summary: p.excerpt,
      detail: p.body, ...who(p.submittedBy), submittedAt: p.createdAt,
      fileId: null, fileName: null, videoUrl: null, extra: null,
    })),
  ];

  return items.sort((a, b) => a.submittedAt.getTime() - b.submittedAt.getTime());
}

export async function countPending(): Promise<number> {
  const [a, b, c, d] = await Promise.all([
    prisma.publication.count({ where: { status: 'PENDING' } }),
    prisma.event.count({ where: { status: 'PENDING' } }),
    prisma.award.count({ where: { status: 'PENDING' } }),
    prisma.blogPost.count({ where: { status: 'PENDING' } }),
  ]);
  return a + b + c + d;
}

/** What a member or committee member has sent in, whatever became of it. */
export async function listMySubmissions(userId: string) {
  const [resources, events, awards, posts] = await Promise.all([
    prisma.publication.findMany({ where: { submittedById: userId }, orderBy: { createdAt: 'desc' }, take: 25 }),
    prisma.event.findMany({ where: { submittedById: userId }, orderBy: { createdAt: 'desc' }, take: 25 }),
    prisma.award.findMany({ where: { submittedById: userId }, orderBy: { createdAt: 'desc' }, take: 25 }),
    prisma.blogPost.findMany({
      where: { OR: [{ submittedById: userId }, { authorUserId: userId }] },
      orderBy: { createdAt: 'desc' }, take: 25,
    }),
  ]);
  return [
    ...resources.map((r) => ({ kind: 'RESOURCE' as const, id: r.id, title: r.title, status: r.status, at: r.createdAt, note: r.reviewNote })),
    ...events.map((e) => ({ kind: 'EVENT' as const, id: e.id, title: e.title, status: e.status, at: e.createdAt, note: e.reviewNote })),
    ...awards.map((a) => ({ kind: 'AWARD' as const, id: a.id, title: a.title, status: a.status, at: a.createdAt, note: a.reviewNote })),
    ...posts.map((p) => ({ kind: 'BLOG' as const, id: p.id, title: p.title, status: p.status, at: p.createdAt, note: p.reviewNote })),
  ].sort((x, y) => y.at.getTime() - x.at.getTime());
}
