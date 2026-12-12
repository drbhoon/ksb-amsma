import Link from 'next/link';

export function AdminPortalNav({ current }: { current: 'applications' | 'members' | 'resources' | 'events' | 'blog' | 'forum' | 'access' }) {
  const links = [
    { href: '/portal/admin', label: 'Membership applications', key: 'applications' },
    { href: '/portal/admin/members', label: 'Approved members', key: 'members' },
    { href: '/portal/admin/resources', label: 'Resources', key: 'resources' },
    { href: '/portal/admin/events', label: 'Events', key: 'events' },
    { href: '/portal/admin/blog', label: 'Blog', key: 'blog' },
    { href: '/portal/admin/forum', label: 'Forum moderation', key: 'forum' },
    { href: '/portal/admin/access', label: 'Admin access', key: 'access' },
  ] as const;

  return (
    <nav className="mt-6 flex flex-wrap gap-2" aria-label="Admin sections">
      {links.map((link) => (
        <Link
          key={link.key}
          href={link.href}
          aria-current={current === link.key ? 'page' : undefined}
          className={current === link.key
            ? 'rounded-full bg-[#273d33] px-5 py-2.5 text-sm font-bold text-white'
            : 'rounded-full border border-stone-300 bg-white px-5 py-2.5 text-sm font-bold text-[#273d33] transition hover:border-[#c9ad84] hover:bg-[#f8f2e7]'}
        >
          {link.label}
        </Link>
      ))}
    </nav>
  );
}
