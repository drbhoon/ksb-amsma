import Link from 'next/link';
import type { PortalRole } from '@prisma/client';
import { getCurrentPortalUser } from '@/lib/portal-auth';
import { getResourceAccess } from '@/lib/member-access';
import { LogoutButton } from '@/components/portal/LogoutButton';
import { PortalSidebar, type SidebarGroup } from '@/components/portal/PortalSidebar';
import { countPending } from '@/lib/approvals';

/**
 * Contribute is one page with ?what=…, so each thing a member may send in
 * gets its own sidebar entry rather than a row of tabs in the page body.
 */
const CONTRIBUTE: SidebarGroup = {
  heading: 'Contribute',
  items: [
    { href: '/portal/submit?what=resource', label: 'Resource document' },
    { href: '/portal/submit?what=award', label: 'Award' },
    { href: '/portal/submit?what=event', label: 'Event' },
    { href: '/portal/submit?what=blog', label: 'Blog post' },
  ],
};

/**
 * The signed-in area has its own shell. It deliberately does NOT use the
 * public site header: that header's RESOURCES, EVENTS and BLOG links sat
 * directly above admin tabs of the same name, and the public pages they lead
 * to carry no link back, so one click stranded the user outside the portal.
 *
 * Here there is exactly one way out — "Back to public site" — and the left
 * sidebar lists only the sections this role may open.
 */
function groupsFor(role: PortalRole, libraryOpen = true, waiting = 0): SidebarGroup[] {
  if (role === 'ADMIN') {
    return [
      {
        heading: 'Membership',
        items: [
          { href: '/portal/admin', label: 'Applications' },
          { href: '/portal/admin/members', label: 'Approved members' },
          { href: '/portal/admin/approvals', label: 'Approvals', badge: waiting },
        ],
      },
      {
        heading: 'Content',
        items: [
          { href: '/portal/admin/resources', label: 'Resources' },
          { href: '/portal/admin/awards', label: 'Awards' },
          { href: '/portal/admin/events', label: 'Events' },
          { href: '/portal/admin/blog', label: 'Blog' },
          { href: '/portal/admin/forum', label: 'Forum moderation' },
        ],
      },
      {
        heading: 'Administration',
        items: [
          { href: '/portal/admin/committee', label: 'Managing Committee' },
          { href: '/portal/admin/access', label: 'Admin access' },
        ],
      },
    ];
  }

  if (role === 'COMMITTEE') {
    // Before this, a committee member had no navigation at all: nothing linked
    // them to the blog they are entitled to write, and the blog page itself
    // rendered its tab bar for admins only.
    return [
      {
        heading: 'Committee',
        items: [
          { href: '/portal', label: 'My application reviews' },
          { href: '/portal/admin/blog', label: 'Write a blog post' },
        ],
      },
      CONTRIBUTE,
      {
        heading: 'Members’ area',
        items: [
          { href: '/forum', label: 'Forum', external: true },
          { href: '/resources', label: 'Resources', external: true },
        ],
      },
    ];
  }

  if (role === 'VISITOR') {
    // A registered visitor is not a member. They can read everything the
    // public can read; the forum and the members' resources are not theirs
    // yet, so this sidebar does not pretend otherwise.
    return [
      {
        heading: 'My account',
        items: [
          { href: '/account', label: 'My details' },
        ],
      },
      {
        heading: 'Browse',
        items: [
          { href: '/blog', label: 'Blog', external: true },
          { href: '/events', label: 'Events', external: true },
          { href: '/awards', label: 'Awards', external: true },
          { href: '/forum/public', label: 'Open discussion', external: true },
          { href: '/membership', label: 'Become a member', external: true },
        ],
      },
    ];
  }

  // MEMBER. A lapsed or suspended membership is not offered the library and
  // the members' forum: the dashboard already says they are closed, and a
  // sidebar that still linked to them would be contradicting it.
  return [
    {
      heading: 'My membership',
      items: [
        { href: '/account', label: 'My membership' },
      ],
    },
    ...(libraryOpen ? [CONTRIBUTE] : []),
    {
      heading: libraryOpen ? 'Members’ area' : 'Browse',
      items: [
        ...(libraryOpen
          ? [
              { href: '/resources', label: 'Resources', external: true },
              { href: '/forum', label: 'Forum', external: true },
            ]
          : []),
        { href: '/events', label: 'Events', external: true },
        { href: '/awards', label: 'Awards', external: true },
        ...(libraryOpen ? [] : [{ href: '/forum/public', label: 'Open discussion', external: true }]),
      ],
    },
  ];
}

const roleLabel: Record<string, string> = {
  ADMIN: 'Administrator',
  COMMITTEE: 'Managing Committee',
  MEMBER: 'Member',
  VISITOR: 'Registered visitor',
};

export default async function PortalLayout({ children }: { children: React.ReactNode }) {
  const user = await getCurrentPortalUser();

  // Not signed in: render the page alone and let it redirect to its own login.
  if (!user) return <>{children}</>;

  const libraryOpen = user.role !== 'MEMBER' || Boolean(await getResourceAccess());
  // Only an admin acts on the queue, so only an admin pays for the count.
  const waiting = user.role === 'ADMIN' ? await countPending() : 0;

  return (
    <div className="amsma-portal">
      <header className="amsma-portal-bar">
        <Link href={user.role === 'VISITOR' ? '/account' : '/portal'} className="amsma-portal-brand">
          <img src="/assets/brand/AMSMA_QuarryStrata_Option3_Primary.svg" alt="" width="96" height="91" />
          <span>
            <strong>AMSMA</strong>
            <em>{roleLabel[user.role] || 'Portal'}</em>
          </span>
        </Link>
        <div className="amsma-portal-barside">
          <Link href="/" className="amsma-portal-exit">← Back to public site</Link>
          <span className="amsma-portal-who">{user.name}</span>
          <LogoutButton className="amsma-portal-signout" />
        </div>
      </header>

      <div className="amsma-portal-body">
        <aside className="amsma-portal-aside">
          <PortalSidebar groups={groupsFor(user.role, libraryOpen, waiting)} />
        </aside>
        <main className="amsma-portal-main">{children}</main>
      </div>
    </div>
  );
}
