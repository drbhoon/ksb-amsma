import Link from 'next/link';
import { redirect } from 'next/navigation';
import { getCurrentPortalUser, portalHome } from '@/lib/portal-auth';
import { prisma } from '@/lib/db';
import { MEMBERSHIP_TIERS } from '@/config/membership';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'My account', robots: { index: false, follow: false } };

const inWords = (value: Date) =>
  value.toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' });

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="grid gap-1 sm:grid-cols-[170px_1fr] sm:gap-4">
      <dt className="text-sm font-bold text-[#273d33]">{label}</dt>
      <dd className="text-sm text-stone-700">{children}</dd>
    </div>
  );
}

export default async function AccountPage() {
  const user = await getCurrentPortalUser();
  if (!user) redirect('/forum/login?next=/account');
  if (user.role === 'ADMIN' || user.role === 'COMMITTEE') redirect(portalHome(user));

  if (user.role === 'MEMBER') return <MemberDashboard userId={user.id} memberId={user.memberId} />;
  return <VisitorAccount userId={user.id} name={user.name} email={user.email} joined={user.createdAt} />;
}

/* ---------------------------------------------------------------- member */

async function MemberDashboard({ userId, memberId }: { userId: string; memberId: string | null }) {
  const member = memberId ? await prisma.member.findUnique({ where: { id: memberId } }) : null;

  if (!member) {
    // A MEMBER account with no membership behind it. Say so rather than
    // rendering an empty dashboard that looks broken.
    return (
      <div className="amsma-portal-page">
        <p className="membership-kicker !text-[#96501f]">My membership</p>
        <h1 className="amsma-portal-title">My membership</h1>
        <div className="membership-card mt-6 max-w-2xl p-5 sm:p-7">
          <p className="text-sm leading-relaxed text-stone-700">
            Your sign-in works, but no membership record is linked to it. The Secretariat can
            put this right — please write to{' '}
            <a href="mailto:info@amsma.in" className="font-semibold text-[#96501f] hover:underline">info@amsma.in</a>.
          </p>
        </div>
      </div>
    );
  }

  const daysLeft = Math.ceil((member.expiresAt.getTime() - Date.now()) / 86400000);
  const lapsed = daysLeft <= 0;
  const expiringSoon = !lapsed && daysLeft <= 60;
  const suspended = member.status !== 'ACTIVE';
  const openLibrary = !lapsed && !suspended;

  return (
    <div className="amsma-portal-page">
      <p className="membership-kicker !text-[#96501f]">My membership</p>
      <h1 className="amsma-portal-title">{member.organizationName}</h1>

      {(lapsed || suspended || expiringSoon) && (
        <div
          role="status"
          className={`mt-5 max-w-3xl border px-5 py-4 text-sm ${
            lapsed || suspended
              ? 'border-red-300 bg-red-50 text-red-900'
              : 'border-[#c9ad84] bg-[#f8f2e7] text-[#273d33]'
          }`}
        >
          {suspended
            ? `This membership is marked ${member.status.toLowerCase()}. The Resources library and the members’ forum are closed until it is restored — please write to the Secretariat.`
            : lapsed
            ? `This membership lapsed on ${inWords(member.expiresAt)}. The Resources library and the members’ forum are closed until it is renewed.`
            : `This membership expires on ${inWords(member.expiresAt)} — ${daysLeft} ${daysLeft === 1 ? 'day' : 'days'} from today. The Secretariat will write to you about renewal.`}
        </div>
      )}

      <div className="membership-card mt-6 max-w-3xl p-5 sm:p-7">
        <dl className="grid gap-4">
          <Row label="Membership number"><strong className="text-[#273d33]">{member.memberNo}</strong></Row>
          <Row label="Category">{MEMBERSHIP_TIERS[member.tier]?.label ?? member.tier}</Row>
          <Row label="Status">
            <span className={member.status === 'ACTIVE' && !lapsed
              ? 'rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-800'
              : 'rounded-full bg-stone-200 px-3 py-1 text-xs font-bold text-stone-700'}>
              {lapsed && member.status === 'ACTIVE' ? 'LAPSED' : member.status}
            </span>
          </Row>
          <Row label="Admitted">{inWords(member.admittedAt)}</Row>
          <Row label="Subscription until">{inWords(member.expiresAt)}</Row>
          <Row label="Contact">{member.contactName}</Row>
          <Row label="Email">{member.email}</Row>
          <Row label="Telephone">{member.phone}</Row>
          <Row label="Address">{member.address}, {member.city}, {member.state}</Row>
          <Row label="PAN">{member.pan}</Row>
          {member.gstNumber && <Row label="GST">{member.gstNumber}</Row>}
          {member.crushingCapacityMtMonth != null && (
            <Row label="Crushing capacity">{member.crushingCapacityMtMonth.toLocaleString('en-IN')} MT a month</Row>
          )}
        </dl>
        <p className="mt-6 border-t border-stone-200 pt-5 text-sm text-stone-600">
          To correct anything here, write to{' '}
          <a href="mailto:info@amsma.in" className="font-semibold text-[#96501f] hover:underline">info@amsma.in</a>.
          You stay signed in for a month at a time.
        </p>
      </div>

      <div className="membership-card mt-6 max-w-3xl p-5 sm:p-7">
        <h2 className="text-lg font-bold text-[#273d33]">Your membership opens</h2>
        <ul className="mt-4 grid gap-3">
          <li className="flex flex-wrap items-baseline justify-between gap-3 border-b border-stone-100 pb-3">
            <span className="text-sm text-stone-700"><strong className="text-[#273d33]">Resources</strong> — publications, regulations, circulars and technical guidance</span>
            {openLibrary
              ? <Link href="/resources" className="text-sm font-bold text-[#96501f] hover:underline">Open the library ↗</Link>
              : <span className="text-sm text-stone-500">Closed</span>}
          </li>
          <li className="flex flex-wrap items-baseline justify-between gap-3 border-b border-stone-100 pb-3">
            <span className="text-sm text-stone-700"><strong className="text-[#273d33]">Members’ forum</strong> — discussion among members and the committee</span>
            {openLibrary
              ? <Link href="/forum" className="text-sm font-bold text-[#96501f] hover:underline">Open the forum ↗</Link>
              : <span className="text-sm text-stone-500">Closed</span>}
          </li>
          <li className="flex flex-wrap items-baseline justify-between gap-3">
            <span className="text-sm text-stone-700"><strong className="text-[#273d33]">Events</strong> — meets, the AGM and association gatherings</span>
            <Link href="/events" className="text-sm font-bold text-[#96501f] hover:underline">See what is coming ↗</Link>
          </li>
        </ul>
      </div>
    </div>
  );
}

/* --------------------------------------------------------------- visitor */

async function VisitorAccount(
  { userId, name, email, joined }: { userId: string; name: string; email: string; joined: Date }
) {
  const profile = await prisma.visitorProfile.findUnique({ where: { userId } });

  return (
    <div className="amsma-portal-page">
      <p className="membership-kicker !text-[#96501f]">My account</p>
      <h1 className="amsma-portal-title">My details</h1>

      <div className="membership-card mt-6 max-w-2xl p-5 sm:p-7">
        <dl className="grid gap-4">
          <Row label="Name">{name}</Row>
          <Row label="Email">{email}</Row>
          <Row label="Profession">{profile?.profession || '—'}</Row>
          <Row label="Organisation">{profile?.organisation || '—'}</Row>
          <Row label="Registered">{inWords(joined)}</Row>
          {profile?.interest && (
            <Row label="Your interest"><span className="whitespace-pre-line">{profile.interest}</span></Row>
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
          the Resources library, the members&apos; forum and a vote.
        </p>
        <p className="mt-4">
          <Link href="/membership" className="btn-primary">Apply for membership</Link>
        </p>
      </div>
    </div>
  );
}
