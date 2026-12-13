import { redirect } from 'next/navigation';
import { getCurrentPortalUser } from '@/lib/portal-auth';
import { listMySubmissions } from '@/lib/approvals';
import { KIND_LABELS, STATUS_CLASS, STATUS_LABELS, statusForNew, submissionNotice } from '@/lib/contributions';
import { getResourceAccess } from '@/lib/member-access';
import { ResourceUploadForm } from '@/components/portal/ResourceUploadForm';
import { AwardUploadForm } from '@/components/portal/AwardUploadForm';
import { EventForm } from '@/components/portal/EventForm';
import { BlogPostForm } from '@/components/portal/BlogPostForm';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Contribute' };

/**
 * What a member or committee member is choosing between lives in the left
 * sidebar, not in a row of tabs across the page: that is the house rule for
 * every app here, and the admin pages already work that way.
 */
const KINDS = { resource: 'RESOURCE', award: 'AWARD', event: 'EVENT', blog: 'BLOG' } as const;

export default async function SubmitPage({ searchParams }: { searchParams: { what?: string } }) {
  const user = await getCurrentPortalUser();
  if (!user) redirect('/forum/login?next=/portal/submit');
  if (user.isTest) redirect('/portal/test');
  if (user.role === 'VISITOR') redirect('/account');
  if (user.role === 'ADMIN') redirect('/portal/admin/approvals');

  // A lapsed member keeps their account but stops being able to contribute:
  // the library and the forum are already closed to them.
  if (user.role === 'MEMBER' && !(await getResourceAccess())) {
    return (
      <div className="amsma-portal-page">
        <p className="membership-kicker !text-[#96501f]">Contribute</p>
        <h1 className="amsma-portal-title">Contribute</h1>
        <div className="membership-card mt-6 max-w-2xl p-7">
          <p className="text-stone-700">
            Contributing is open to members in good standing. Your membership is not current, so
            this is closed for now.
          </p>
          <p className="mt-4 text-sm">
            <a className="font-bold text-[#96501f] hover:underline" href="/account">Go to my membership →</a>
          </p>
        </div>
      </div>
    );
  }

  const key = (searchParams.what ?? 'resource') as keyof typeof KINDS;
  const kind = KINDS[key] ?? 'RESOURCE';
  const mine = await listMySubmissions(user.id);
  const notice = submissionNotice(user.role, kind);
  const held = statusForNew(user.role, kind) !== 'PUBLISHED';

  return (
    <div className="amsma-portal-page">
      <p className="membership-kicker !text-[#96501f]">Contribute</p>
      <h1 className="amsma-portal-title">{KIND_LABELS[kind]}</h1>
      <p className="mt-3 max-w-2xl text-sm leading-relaxed text-stone-600">
        {user.role === 'COMMITTEE'
          ? 'Your blog posts go live straight away. Resources, awards and events are released by the Secretariat.'
          : 'The Secretariat releases what you send. Pick what you want to contribute from the menu on the left.'}
      </p>

      <div className="mt-6 grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.85fr)] lg:items-start">
        <div>
          {kind === 'RESOURCE' && <ResourceUploadForm notice={notice} held={held} />}
          {kind === 'AWARD' && <AwardUploadForm notice={notice} held={held} />}
          {kind === 'EVENT' && (
            <>
              <p className="mb-4 border border-[#c9ad84] bg-[#f8f2e7] px-4 py-3 text-sm text-[#273d33]">{notice}</p>
              <EventForm held={held} />
            </>
          )}
          {kind === 'BLOG' && (
            <>
              <p className="mb-4 border border-[#c9ad84] bg-[#f8f2e7] px-4 py-3 text-sm text-[#273d33]">{notice}</p>
              <BlogPostForm authorName={user.name} held={held} />
            </>
          )}
        </div>

        <section>
          <p className="membership-kicker !text-[#96501f]">Your submissions</p>
          <h2 className="mt-2 text-2xl font-bold text-[#273d33]">
            {mine.length === 0 ? 'Nothing yet' : `${mine.length} sent`}
          </h2>
          {mine.length === 0 ? (
            <p className="mt-3 text-sm text-stone-600">Anything you send will be listed here with its progress.</p>
          ) : (
            <ul className="mt-4 grid gap-3">
              {mine.map((item) => (
                <li key={`${item.kind}-${item.id}`} className="membership-card p-4">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="membership-kicker !text-[#96501f]">
                        {KIND_LABELS[item.kind]} · {item.at.toLocaleDateString('en-IN')}
                      </p>
                      <h3 className="mt-1 font-bold text-[#273d33]">{item.title}</h3>
                    </div>
                    <span className={STATUS_CLASS[item.status]}>{STATUS_LABELS[item.status]}</span>
                  </div>
                  {item.status === 'REJECTED' && item.note && (
                    <p className="mt-2 border-l-2 border-red-300 pl-3 text-sm text-stone-700">{item.note}</p>
                  )}
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
