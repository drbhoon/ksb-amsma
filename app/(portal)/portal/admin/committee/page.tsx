import { redirect } from 'next/navigation';
import { getCurrentPortalUser } from '@/lib/portal-auth';
import { listCommitteeForAdmin, committeePhotoUrl, COMMITTEE_ROLE_LABELS } from '@/lib/committee';
import { CommitteeMemberForm } from '@/components/portal/CommitteeMemberForm';

export const metadata = { title: 'Managing Committee' };
export const dynamic = 'force-dynamic';

const ROLES = Object.entries(COMMITTEE_ROLE_LABELS).map(([value, label]) => ({ value, label }));

export default async function AdminCommitteePage() {
  const user = await getCurrentPortalUser();
  if (!user || user.role !== 'ADMIN' || user.isTest) redirect('/portal/admin/login?next=/portal/admin/committee');

  const members = await listCommitteeForAdmin();
  const shown = members.filter((member) => member.showOnWebsite).length;

  return (
    <div className="amsma-portal-page">
      <div className="border-b border-stone-300 pb-6">
        <p className="membership-kicker !text-[#96501f]">Governance</p>
        <h1 className="mt-2 text-3xl font-bold">Managing Committee</h1>
        <p className="mt-3 max-w-3xl text-sm leading-relaxed text-stone-600">
          This is the Association&apos;s one register of office bearers. It is what the public{' '}
          <a href="/committee" className="font-bold text-[#96501f] hover:underline">Managing Committee page</a>{' '}
          shows and what the portal calls each person, so a name corrected here is corrected everywhere.
          Saving refreshes the public page immediately.
        </p>
        <p className="mt-3 text-sm text-stone-600">
          {members.length} on the register · {shown} shown on the website
        </p>
      </div>

      <div className="mt-8 grid gap-5">
        {members.map((member) => (
          <CommitteeMemberForm
            key={member.id}
            roles={ROLES}
            member={{
              id: member.id,
              name: member.name,
              role: member.role,
              title: member.title,
              email: member.email,
              displayOrder: member.displayOrder,
              showOnWebsite: member.showOnWebsite,
              photoUrl: committeePhotoUrl(member),
            }}
          />
        ))}
      </div>

      <p className="mt-8 max-w-3xl text-xs leading-relaxed text-stone-500">
        Sign-in addresses and who may vote on membership applications are governance settings and are
        not edited here. Admitting somebody to the Managing Committee, or removing them, follows the
        Memorandum and needs a developer to add them to the register.
      </p>
    </div>
  );
}
