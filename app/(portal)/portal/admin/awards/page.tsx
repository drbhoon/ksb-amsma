import { redirect } from 'next/navigation';
import { getCurrentPortalUser } from '@/lib/portal-auth';
import { prisma } from '@/lib/db';
import { formatBytes } from '@/lib/uploads';
import { AwardUploadForm } from '@/components/portal/AwardUploadForm';
import { ResourceActions } from '@/components/portal/ResourceActions';
import { STATUS_CLASS, STATUS_LABELS } from '@/lib/contributions';
import { AWARD_LABELS } from '@/lib/awards';
import { deleteAward, toggleAward } from './actions';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Awards' };

export default async function AdminAwardsPage() {
  const user = await getCurrentPortalUser();
  if (!user) redirect('/portal/admin/login?next=/portal/admin/awards');
  if (user.role !== 'ADMIN') redirect('/portal');
  if (user.isTest) redirect('/portal/test');

  const items = await prisma.award.findMany({
    orderBy: { publishedAt: 'desc' },
    include: { file: { select: { id: true, filename: true, sizeBytes: true } } },
  });

  return (
    <div className="amsma-portal-page">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-stone-300 pb-6">
        <div>
          <p className="membership-kicker !text-[#96501f]">Content</p>
          <h1 className="mt-2 text-3xl font-bold">Awards</h1>
        </div>
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] lg:items-start">
        <AwardUploadForm />
        <section>
          <div className="mb-4 flex items-end justify-between gap-4">
            <div>
              <p className="membership-kicker !text-[#96501f]">Awards library</p>
              <h2 className="mt-2 text-2xl font-bold text-[#273d33]">
                {items.length} {items.length === 1 ? 'item' : 'items'}
              </h2>
            </div>
            <a href="/awards" target="_blank" rel="noopener noreferrer" className="text-sm font-bold text-[#96501f] hover:underline">View public page</a>
          </div>
          {items.length === 0 ? (
            <div className="membership-card p-7 text-stone-600">Nothing has been added to Awards yet.</div>
          ) : (
            <ul className="grid gap-4">
              {items.map((item) => (
                <li key={item.id} className="membership-card p-5">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="membership-kicker !text-[#96501f]">
                        {AWARD_LABELS[item.category]} · {item.publishedAt.toLocaleDateString('en-IN')}
                      </p>
                      <h3 className="mt-1 text-lg font-bold text-[#273d33]">{item.title}</h3>
                      {item.description && <p className="mt-1 text-sm text-stone-600">{item.description}</p>}
                      {item.videoUrl && (
                        <a href={item.videoUrl} target="_blank" rel="noopener noreferrer" className="mt-1 block text-sm text-[#96501f] hover:underline">
                          {item.videoUrl}
                        </a>
                      )}
                      {item.file && (
                        <a href={`/api/files/${item.file.id}`} target="_blank" rel="noopener noreferrer" className="mt-1 block text-sm text-[#96501f] hover:underline">
                          {item.file.filename} · {formatBytes(item.file.sizeBytes)}
                        </a>
                      )}
                    </div>
                    <span className={STATUS_CLASS[item.status]}>{STATUS_LABELS[item.status]}</span>
                  </div>
                  <ResourceActions
                    id={item.id}
                    title={item.title}
                    isPublished={item.status === 'PUBLISHED'}
                    toggleAction={toggleAward}
                    deleteAction={deleteAward}
                  />
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
