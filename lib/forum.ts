import 'server-only';

import { getCurrentPortalUser } from './portal-auth';
import { prisma } from './db';
import type { ForumSpace, PortalRole } from '@prisma/client';

export const FORUM_SPACES = {
  public: {
    value: 'PUBLIC',
    title: 'Open discussion',
    description: 'Open to everyone. Anyone may read; registered visitors and members may post.',
  },
  members: {
    value: 'MEMBERS',
    title: 'Member discussions',
    description: 'Ideas, questions and practical knowledge for active AMSMA members.',
  },
  committee: {
    value: 'COMMITTEE',
    title: 'Committee discussions',
    description: 'Private discussions for the Managing Committee and AMSMA administration.',
  },
} as const;

export function parseForumSpace(value: string): ForumSpace | null {
  if (value === 'public') return 'PUBLIC';
  if (value === 'members') return 'MEMBERS';
  if (value === 'committee') return 'COMMITTEE';
  return null;
}

export function forumSpacePath(value: ForumSpace): string {
  if (value === 'COMMITTEE') return 'committee';
  if (value === 'PUBLIC') return 'public';
  return 'members';
}

export type ForumView = {
  /** Null when nobody is signed in: the open space is still readable. */
  user: { id: string; name: string; role: PortalRole; forumPostingSuspended: boolean } | null;
  /** Every space this reader may open. Always includes PUBLIC. */
  spaces: ForumSpace[];
  isModerator: boolean;
  /** Spaces this reader may write in. Empty when signed out. */
  postableSpaces: ForumSpace[];
  /** True when what they write waits for an admin. */
  held: boolean;
  isTest: boolean;
};

/**
 * What the person in front of us may read and write in the forum.
 *
 * The open space is readable by anyone, signed in or not, so this must not
 * refuse an anonymous reader - it narrows what they see instead. Membership
 * is re-checked here on every page and every write rather than trusted from
 * the session, because a subscription can lapse between the two.
 */
export async function getForumView(): Promise<ForumView> {
  const anonymous: ForumView = {
    user: null, spaces: ['PUBLIC'], isModerator: false,
    postableSpaces: [], held: false, isTest: false,
  };

  const user = await getCurrentPortalUser();
  if (!user || user.isTest) return anonymous;

  const self = {
    id: user.id, name: user.name, role: user.role,
    forumPostingSuspended: user.forumPostingSuspended,
  };
  const mayPost = !user.forumPostingSuspended;

  if (user.role === 'ADMIN' || user.role === 'COMMITTEE') {
    const spaces: ForumSpace[] = ['PUBLIC', 'MEMBERS', 'COMMITTEE'];
    return {
      user: self, spaces, isModerator: user.role === 'ADMIN',
      postableSpaces: mayPost ? spaces : [], held: false, isTest: false,
    };
  }

  // A member in good standing also gets the members' space. A lapsed one, and
  // a registered visitor, keep the open space only - the same line the
  // library and the dashboard already draw.
  let inGoodStanding = false;
  if (user.role === 'MEMBER' && user.memberId) {
    const member = await prisma.member.findUnique({
      where: { id: user.memberId },
      select: { status: true, expiresAt: true, email: true },
    });
    inGoodStanding = Boolean(
      member && member.status === 'ACTIVE' && member.expiresAt > new Date() &&
      member.email.toLowerCase() === user.email.toLowerCase(),
    );
  }

  const spaces: ForumSpace[] = inGoodStanding ? ['PUBLIC', 'MEMBERS'] : ['PUBLIC'];
  return {
    user: self, spaces, isModerator: false,
    postableSpaces: mayPost ? spaces : [],
    // Everything a member or a registered visitor writes waits for an admin.
    held: true,
    isTest: false,
  };
}

/**
 * The members'-area gate, unchanged in meaning: true only for someone
 * entitled to the private spaces. The sign-in pages use it to decide whether
 * a person is already through the door.
 */
export async function getForumAccess() {
  const view = await getForumView();
  if (!view.user || !view.spaces.includes('MEMBERS')) return null;
  return view;
}
