import { redirect } from 'next/navigation';
import { getCurrentPortalUser } from '@/lib/portal-auth';
import { listPending } from '@/lib/approvals';
import { KIND_LABELS } from '@/lib/contributions';
import { ApprovalDecision } from '@/components/portal/ApprovalDecision';
import { approveSubmission, rejectSubmission } from './actions';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Approvals' };

export default async function ApprovalsPage() {
  const user = await getCurrentPortalUser();
  if (!user) redirect('/portal/admin/login?next=/portal/admin/approvals');
  if (user.role !== 'ADMIN') redirect('/portal');
  if (user.isTest) redirect('/portal/test');

  const pending = await listPending();

  return (
    <div className="amsma-portal-page">
      <p className="membership-kicker !text-[#96501f]">Membership</p>
      <h1 className="amsma-portal-title">Approvals</h1>
      <p className="mt-3 max-w-2xl text-sm leading-relaxed text-stone-600">
        Everything members and committee members have sent in, oldest first. Nothing here is on
        the site yet. Committee blog posts, forum messages and comments are not listed: they publish directly.
      </p>

      {pending.length === 0 ? (
        <div className="membership-card mt-6 max-w-3xl p-7 text-stone-600">
          Nothing is waiting. Anything submitted will appear here.
        </div>
      ) : (
        <ul className="mt-6 grid max-w-4xl gap-5">
          {pending.map((item) => (
            <li key={`${item.kind}-${item.id}`} className="membership-card p-5 sm:p-6">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="membership-kicker !text-[#96501f]">
                    {KIND_LABELS[item.kind]}
                    {item.extra ? ` · ${item.extra}` : ''}
                  </p>
                  <h2 className="mt-1 text-xl font-bold text-[#273d33]">{item.title}</h2>
                  <p className="mt-1 text-sm text-stone-500">
                    Sent by {item.submittedBy}
                    {item.submittedEmail && (
                      <> · <a className="text-[#96501f] hover:underline" href={`mailto:${item.submittedEmail}`}>{item.submittedEmail}</a></>
                    )}
                    {' · '}
                    {item.submittedAt.toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Kolkata' })}
                  </p>
                </div>
                <span className="rounded-full bg-[#f3e2c7] px-3 py-1 text-xs font-bold text-[#96501f]">Waiting</span>
              </div>

              {item.summary && <p className="mt-3 text-sm leading-relaxed text-stone-700">{item.summary}</p>}
              {item.detail && (
                // A short message - most forum replies and comments - is shown
                // outright. Making a moderator expand two lines before they can
                // judge them would slow the queue to a crawl.
                item.detail.length <= 500 ? (
                  <p className="mt-3 whitespace-pre-line border-l-2 border-stone-200 pl-4 text-sm leading-relaxed text-stone-700">
                    {item.detail}
                  </p>
                ) : (
                  <details className="mt-3">
                    <summary className="cursor-pointer text-sm font-bold text-[#96501f]">Read it in full</summary>
                    <p className="mt-2 whitespace-pre-line border-l-2 border-stone-200 pl-4 text-sm leading-relaxed text-stone-700">
                      {item.detail}
                    </p>
                  </details>
                )
              )}
              {item.fileId && (
                <p className="mt-3 text-sm">
                  <a className="font-bold text-[#96501f] hover:underline" href={`/api/files/${item.fileId}`} target="_blank" rel="noopener noreferrer">
                    Open the attached file ({item.fileName}) ↗
                  </a>
                </p>
              )}
              {item.href && (
                <p className="mt-3 text-sm">
                  <a className="font-bold text-[#96501f] hover:underline" href={item.href} target="_blank" rel="noopener noreferrer">
                    See it where it was written ↗
                  </a>
                </p>
              )}
              {item.videoUrl && (
                <p className="mt-3 text-sm">
                  <a className="font-bold text-[#96501f] hover:underline" href={item.videoUrl} target="_blank" rel="noopener noreferrer">
                    Watch the linked video ↗
                  </a>
                </p>
              )}

              <ApprovalDecision
                kind={item.kind}
                id={item.id}
                title={item.title}
                approveAction={approveSubmission}
                rejectAction={rejectSubmission}
              />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
