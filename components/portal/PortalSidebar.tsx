'use client';

import Link from 'next/link';
import { usePathname, useSearchParams } from 'next/navigation';

export type SidebarItem = {
  href: string;
  label: string;
  external?: boolean;
  /** A count worth noticing, such as the number of submissions waiting. */
  badge?: number;
};
export type SidebarGroup = { heading: string; items: SidebarItem[] };

/**
 * Navigation for the signed-in area.
 *
 * It lists only what the signed-in role may actually open. Before this, the
 * admin sections were pill tabs inside the page body, directly beneath the
 * public site header — whose RESOURCES, EVENTS and BLOG links mean something
 * else entirely. One mis-click left the portal with no way back.
 */
export function PortalSidebar({ groups }: { groups: SidebarGroup[] }) {
  const pathname = usePathname();
  const search = useSearchParams();

  const isCurrent = (href: string) => {
    // Contribute uses one page with ?what=…, so the query decides which of
    // its entries is the current one.
    const [path, query] = href.split('?');
    if (query) {
      const want = new URLSearchParams(query).get('what');
      return pathname === path && (search.get('what') ?? 'resource') === want;
    }
    if (pathname === '/portal/submit' && path === '/portal/submit') return true;
    return href === '/portal' || href === '/portal/admin'
      ? pathname === href
      : pathname === href || pathname.startsWith(`${href}/`);
  };

  return (
    <nav className="amsma-portal-nav" aria-label="Portal sections">
      {groups.map((group) => (
        <div key={group.heading} className="amsma-portal-navgroup">
          <p className="amsma-portal-navheading">{group.heading}</p>
          <ul>
            {group.items.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  aria-current={!item.external && isCurrent(item.href) ? 'page' : undefined}
                  className={!item.external && isCurrent(item.href) ? 'is-current' : undefined}
                >
                  {item.label}
                  {item.external && <span aria-hidden="true"> ↗</span>}
                  {typeof item.badge === 'number' && item.badge > 0 && (
                    <span className="amsma-portal-badge" aria-label={`${item.badge} waiting`}>{item.badge}</span>
                  )}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </nav>
  );
}
