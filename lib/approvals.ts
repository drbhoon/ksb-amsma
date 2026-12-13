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
  /** Where it lives, for an admin who wants the surrounding context. */
  href: string | null;
};

const SPACE_PATHS: Record<string, string> = { PUBLIC: 'public', MEMBERS: 'members', COMMITTEE: 'committee' };

const SPACE_LABELS: Record<string, string> = {
  PUBLIC: 'open discussion', MEMBERS: "members' discussion", COMMITTEE: 'committee discussion',
};

const who = (u: { name: string; email: string } | null) => ({
  submittedBy: u?.name ?? 'Unknown',
  submittedEmail: u?.email ?? null,
});

export async function listPending(): Promise<PendingItem[]> {
  const [resources, events, awards, posts, topics, replies, comments] = await Promise.all([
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
    prisma.forumTopic.findMany({
      where: { status: 'PENDING', isDeleted: false },
      include: {
        author: { select: { name: true, email: true } },
        posts: { orderBy: { createdAt: 'asc' }, take: 1, select: { body: true } },
      },
      orderBy: { createdAt: 'asc' },
    }),
    // A reply inside a topic that is itself waiting is covered by approving
    // the topic, so it is not listed twice.
    prisma.forumPost.findMany({
      where: { status: 'PENDING', isDeleted: false, topic: { status: 'PUBLISHED' } },
      include: {
        author: { select: { name: true, email: true } },
        topic: { select: { title: true, space: true } },
      },
      orderBy: { createdAt: 'asc' },
    }),
    prisma.blogComment.findMany({
      where: { status: 'PENDING' },
      include: {
        author: { select: { name: true, email: true } },
        post: { select: { title: true, slug: true } },
      },
      orderBy: { createdAt: 'asc' },
    }),
  ]);

  const items: PendingItem[] = [
    ...resources.map((r) => ({
      kind: 'RESOURCE' as const, id: r.id, title: r.title, summary: r.description,
      detail: null, ...who(r.submittedBy), submittedAt: r.createdAt,
      fileId: r.file?.id ?? null, fileName: r.file?.filename ?? null, videoUrl: r.videoUrl,
      extra: r.category.replace(/_/g, ' ').toLowerCase(), href: null,
    })),
    ...events.map((e) => ({
      kind: 'EVENT' as const, id: e.id, title: e.title, summary: e.summary,
      detail: e.description, ...who(e.submittedBy), submittedAt: e.createdAt,
      fileId: e.attachment?.id ?? null, fileName: e.attachment?.filename ?? null, videoUrl: null,
      extra: `${e.location} · ${e.startDate.toLocaleDateString('en-IN')}`, href: null,
    })),
    ...awards.map((a) => ({
      kind: 'AWARD' as const, id: a.id, title: a.title, summary: a.description,
      detail: null, ...who(a.submittedBy), submittedAt: a.createdAt,
      fileId: a.file?.id ?? null, fileName: a.file?.filename ?? null, videoUrl: a.videoUrl,
      extra: a.category.replace(/_/g, ' ').toLowerCase(), href: null,
    })),
    ...posts.map((p) => ({
      kind: 'BLOG' as const, id: p.id, title: p.title, summary: p.excerpt,
      detail: p.body, ...who(p.submittedBy), submittedAt: p.createdAt,
      fileId: null, fileName: null, videoUrl: null, extra: null, href: null,
    })),
    ...topics.map((t) => ({
      kind: 'FORUM_TOPIC' as const, id: t.id, title: t.title, summary: null,
      detail: t.posts[0]?.body ?? null, ...who(t.author), submittedAt: t.createdAt,
      fileId: null, fileName: null, videoUrl: null, extra: SPACE_LABELS[t.space], href: `/forum/${SPACE_PATHS[t.space]}/${t.id}`,
    })),
    ...replies.map((r) => ({
      kind: 'FORUM_POST' as const, id: r.id, title: `Reply in “${r.topic.title}”`, summary: null,
      detail: r.body, ...who(r.author), submittedAt: r.createdAt,
      fileId: null, fileName: null, videoUrl: null, extra: SPACE_LABELS[r.topic.space], href: `/forum/${SPACE_PATHS[r.topic.space]}/${r.topicId}`,
    })),
    ...comments.map((c) => ({
      kind: 'COMMENT' as const, id: c.id, title: `Comment on “${c.post.title}”`, summary: null,
      detail: c.body, ...who(c.author), submittedAt: c.createdAt,
      fileId: null, fileName: null, videoUrl: null, extra: null, href: `/blog/${c.post.slug}`,
    })),
  ];

  return items.sort((a, b) => a.submittedAt.getTime() - b.submittedAt.getTime());
}

export async function countPending(): Promise<number> {
  const counts = await Promise.all([
    prisma.publication.count({ where: { status: 'PENDING' } }),
    prisma.event.count({ where: { status: 'PENDING' } }),
    prisma.award.count({ where: { status: 'PENDING' } }),
    prisma.blogPost.count({ where: { status: 'PENDING' } }),
    prisma.forumTopic.count({ where: { status: 'PENDING', isDeleted: false } }),
    prisma.forumPost.count({ where: { status: 'PENDING', isDeleted: false, topic: { status: 'PUBLISHED' } } }),
    prisma.blogComment.count({ where: { status: 'PENDING' } }),
  ]);
  return counts.reduce((total, n) => total + n, 0);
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
  const [topics, comments] = await Promise.all([
    prisma.forumTopic.findMany({ where: { authorId: userId, isDeleted: false }, orderBy: { createdAt: 'desc' }, take: 25 }),
    prisma.blogComment.findMany({
      where: { authorId: userId }, orderBy: { createdAt: 'desc' }, take: 25,
      include: { post: { select: { title: true } } },
    }),
  ]);
  return [
    ...resources.map((r) => ({ kind: 'RESOURCE' as const, id: r.id, title: r.title, status: r.status, at: r.createdAt, note: r.reviewNote })),
    ...events.map((e) => ({ kind: 'EVENT' as const, id: e.id, title: e.title, status: e.status, at: e.createdAt, note: e.reviewNote })),
    ...awards.map((a) => ({ kind: 'AWARD' as const, id: a.id, title: a.title, status: a.status, at: a.createdAt, note: a.reviewNote })),
    ...posts.map((p) => ({ kind: 'BLOG' as const, id: p.id, title: p.title, status: p.status, at: p.createdAt, note: p.reviewNote })),
    ...topics.map((t) => ({ kind: 'FORUM_TOPIC' as const, id: t.id, title: t.title, status: t.status, at: t.createdAt, note: t.reviewNote })),
    ...comments.map((c) => ({ kind: 'COMMENT' as const, id: c.id, title: `Comment on “${c.post.title}”`, status: c.status, at: c.createdAt, note: c.reviewNote })),
  ].sort((x, y) => y.at.getTime() - x.at.getTime());
}
