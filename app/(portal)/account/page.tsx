import Link from 'next/link';
import { redirect } from 'next/navigation';
import { getCurrentPortalUser } from '@/lib/portal-auth';
import { prisma } from '@/lib/db';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'My details', robots: { index: false, follow: false } };

export default async function AccountPage() {
  const user = await getCurrentPortalUser();
  if (!user) redirect('/forum/login?next=/account');
  if (user.role !== 'VISITOR') {
    redirect(user.role === 'ADMIN' ? '/portal/admin' : user.role === 'MEMBER' ? '/forum' : '/portal');
  }

  const profile = await prisma.visitorProfile.findUnique({ where: { userId: user.id } });

  const rows: Array<[string, string]> = [
    ['Name', user.name],
    ['Email', user.email],
    ['Profession', profile?.profession || '—'],
    ['Organisation', profile?.organisation || '—'],
    ['Registered', user.createdAt.toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })],
  ];

  return (
    <div className="amsma-portal-page">
      <p className="membership-kicker !text-[#96501f]">My account</p>
      <h1 className="amsma-portal-title">My details</h1>

      <div className="membership-card mt-6 max-w-2xl p-5 sm:p-7">
        <dl className="grid gap-4">
          {rows.map(([label, value]) => (
            <div key={label} className="grid gap-1 sm:grid-cols-[160px_1fr] sm:gap-4">
              <dt className="text-sm font-bold text-[#273d33]">{label}</dt>
              <dd className="text-sm text-stone-700">{value}</dd>
            </div>
          ))}
          {profile?.interest && (
            <div className="grid gap-1 sm:grid-cols-[160px_1fr] sm:gap-4">
              <dt className="text-sm font-bold text-[#273d33]">Your interest</dt>
              <dd className="whitespace-pre-line text-sm text-stone-700">{profile.interest}</dd>
            </div>
          )}
        </dl>
        <p className="mt-6 border-t border-stone-200 pt-5 text-sm text-stone-600">
          You stay signed in for a month at a time. To change any of this, write to{' '}
          <a href="mailto:info@amsma.in" className="font-semibold text-[#96501f] hover:underline">info@amsma.in</a>.
        </p>
      </div>

      <div className="membership-card mt-6 max-w-2xl p-5 sm:p-7">
        <h2 className="text-lg font-bold text-[#273d33]">What you can do</h2>
        <p className="mt-2 text-sm leading-relaxed text-stone-600">
          Registering identifies you to the Association. It does not make you a member:
          membership is admitted by the Managing Committee under the Memorandum, and brings
          the forum, the members&apos; resources and a vote.
        </p>
        <p className="mt-4">
          <Link href="/membership" className="btn-primary">Apply for membership</Link>
        </p>
      </div>
    </div>
  );
}
