import Link from 'next/link';
import { redirect } from 'next/navigation';
import { getForumView } from '@/lib/forum';
import { memberDoorAllows, visitorDoorAllows } from '@/lib/portal-paths';
import { safePortalReturnPath } from '@/lib/portal-auth';
import { EmailLoginForm } from '@/components/portal/EmailLoginForm';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Forum Login', robots: { index: false, follow: false } };

export default async function ForumLoginPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const query = await searchParams;
  const nextPath = safePortalReturnPath(query.next);
  // This door now serves members, registered visitors and the Resources
  // library, not only the forum, so it must honour where the person was
  // actually going. It used to force every sign-in to /forum, which sent a
  // member who had asked for their own dashboard to the wrong place.
  // A registered visitor has no members' area, so they are forwarded by
  // their own, shorter list. Before this they simply sat on a sign-in page
  // they had already passed.
  const view = await getForumView();
  if (view.user) {
    const isVisitor = !view.spaces.includes('MEMBERS');
    const allows = isVisitor ? visitorDoorAllows : memberDoorAllows;
    redirect(allows(nextPath) ? nextPath : isVisitor ? '/account' : '/forum');
  }

  return (
    <div className="membership-surface min-h-[70vh] py-14 md:py-20">
      <div className="container-x max-w-lg">
        <p className="membership-kicker !text-[#96501f]">Private community</p>
        <h1 className="mt-2 text-3xl font-bold">Member sign in</h1>
        <p className="mb-8 mt-3 text-stone-600">
          Members, committee members, administrators and registered visitors sign in with their email address. A code is sent only when you request it here.
        </p>
        <div className="membership-card p-6 sm:p-8">
          <EmailLoginForm portalType="FORUM" nextPath={nextPath} />
          <p className="mt-5 text-xs leading-relaxed text-stone-500">The six-digit code expires after 15 minutes. No forum alerts are sent by email.</p>
        </div>
        <p className="mt-6 text-sm text-stone-600">
          Not registered yet?{' '}
          <Link href="/register" className="font-semibold text-[#96501f] hover:underline">Click here to register</Link>.
          You will be asked for your name and trade, and a code confirms your email.
        </p>
        <Link href="/membership" className="mt-4 inline-block text-sm font-semibold text-[#96501f] hover:underline">Learn about membership</Link>
      </div>
    </div>
  );
}
