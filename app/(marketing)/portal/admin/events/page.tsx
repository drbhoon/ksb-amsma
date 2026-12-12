import { redirect } from 'next/navigation';
import { getCurrentPortalUser } from '@/lib/portal-auth';
import { prisma } from '@/lib/db';
import { formatBytes } from '@/lib/uploads';
import { LogoutButton } from '@/components/portal/LogoutButton';
import { AdminPortalNav } from '@/components/portal/AdminPortalNav';
import { EventForm } from '@/components/portal/EventForm';
import { EventActions } from '@/components/portal/EventActions';
import { deleteEvent, toggleEvent } from './actions';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Events' };

function formatRange(start: Date, end: Date) {
  const d = (x: Date) => x.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
  return start.toDateString() === end.toDateString() ? d(start) : `${d(start)} – ${d(end)}`;
}

export default async function AdminEventsPage() {
  const user = await getCurrentPortalUser();
  if (!user) redirect('/portal/admin/login?next=/portal/admin/events');
  if (user.role !== 'ADMIN') redirect('/portal');
  if (user.isTest) redirect('/portal/test');

  const items = await prisma.event.findMany({
    orderBy: { startDate: 'desc' },
    include: { attachment: { select: { id: true, filename: true, sizeBytes: true } } },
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
        <AdminPortalNav current="events" />

        <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] lg:items-start">
          <EventForm />
          <section>
            <div className="mb-4 flex items-end justify-between gap-4">
              <div>
                <p className="membership-kicker !text-[#96501f]">Programme</p>
                <h2 className="mt-2 text-2xl font-bold text-[#273d33]">
                  {items.length} {items.length === 1 ? 'event' : 'events'}
                </h2>
              </div>
            </div>

            {items.length === 0 ? (
              <p className="membership-card p-5 text-sm text-stone-600">
                Nothing announced yet. The public Events page stays empty until the first one is added.
              </p>
            ) : (
              <div className="grid gap-4">
                {items.map((item) => (
                  <article key={item.id} className="membership-card p-5">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-bold uppercase tracking-[.08em] text-[#96501f]">
                          {formatRange(item.startDate, item.endDate)}
                        </p>
                        <h3 className="mt-1 font-bold text-[#273d33]">{item.title}</h3>
                        <p className="mt-1 break-words text-xs text-stone-500">{item.location}</p>
                      </div>
                      <span className={item.isPublic
                        ? 'rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-800'
                        : 'rounded-full bg-stone-200 px-3 py-1 text-xs font-bold text-stone-600'}>
                        {item.isPublic ? 'Public' : 'Hidden'}
                      </span>
                    </div>

                    {item.summary && <p className="mt-3 text-sm leading-relaxed text-stone-600">{item.summary}</p>}

                    {item.attachment && (
                      <div className="mt-4">
                        <a
                          href={`/api/files/${item.attachment.id}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-[#96501f] hover:underline"
                        >
                          Brochure · {formatBytes(item.attachment.sizeBytes)}
                        </a>
                      </div>
                    )}

                    <EventActions
                      id={item.id}
                      title={item.title}
                      isPublic={item.isPublic}
                      toggleAction={toggleEvent}
                      deleteAction={deleteEvent}
                    />
                  </article>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
