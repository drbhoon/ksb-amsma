import { redirect } from 'next/navigation';
import { getCurrentPortalUser } from '@/lib/portal-auth';
import { prisma } from '@/lib/db';
import { LogoutButton } from '@/components/portal/LogoutButton';
import { AdminPortalNav } from '@/components/portal/AdminPortalNav';
import { AccessControls } from '@/components/portal/AccessControls';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Admin access' };

export default async function AdminAccessPage() {
  const user = await getCurrentPortalUser();
  if (!user) redirect('/portal/admin/login?next=/portal/admin/access');
  if (user.role !== 'ADMIN') redirect('/portal');
  if (user.isTest) redirect('/portal/test');

  // Committee members can be promoted; existing admins must also be listed even
  // when they are not on the committee (the seeded AMSMA Administrator is one),
  // otherwise the page would not show who currently holds admin rights.
  const people = await prisma.portalUser.findMany({
    where: {
      active: true,
      isTest: false,
      OR: [{ committeeMemberId: { not: null } }, { role: 'ADMIN' }],
    },
    orderBy: [{ role: 'asc' }, { name: 'asc' }],
    select: { id: true, name: true, email: true, role: true, committeeMemberId: true },
  });

  return (
    <div className="membership-surface min-h-screen py-10 md:py-14">
      <div className="container-x">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-stone-300 pb-6">
          <div>
            <p className="membership-kicker !text-[#96501f]">Access controlled</p>
            <h1 className="mt-2 text-3xl font-bold">AMSMA admin dashboard</h1>
            <p className="mt-2 text-stone-600">Signed in as {user.name}</p>
          </div>
          <LogoutButton />
        </div>
        <AdminPortalNav current="access" />

        <div className="mt-8 max-w-3xl">
          <p className="membership-kicker !text-[#96501f]">Who can administer the site</p>
          <h2 className="mt-2 text-2xl font-bold text-[#273d33]">Managing Committee</h2>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-stone-600">
            Admins can publish resources and events, moderate the forum, and decide membership
            applications. Every committee member can already write blog posts without being an admin.
            The last remaining admin cannot be stepped down, so the dashboard can never be locked.
          </p>

          <div className="mt-6">
            {people.length === 0 ? (
              <p className="membership-card p-5 text-sm text-stone-600">
                No committee members have portal accounts yet.
              </p>
            ) : (
              <AccessControls
                people={people.map((p) => ({
                  id: p.id, name: p.name, email: p.email, role: p.role, isCommittee: Boolean(p.committeeMemberId),
                }))}
              />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
