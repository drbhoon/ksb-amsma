import { prisma } from '@/lib/db';
import { formatBytes } from '@/lib/uploads';
import { AWARD_LABELS } from '@/lib/awards';

export const dynamic = 'force-dynamic';
export const metadata = {
  title: 'Awards',
  description: 'AMSMA awards — announcements, nomination forms, citations and winners.',
};

export default async function AwardsPage() {
  const items = await prisma.award.findMany({
    // A video award has no stored file, so filtering on the file relation
    // alone would hide every one of them.
    where: {
      status: 'PUBLISHED',
      OR: [{ file: { mimeType: 'application/pdf' } }, { videoUrl: { not: null } }],
    },
    orderBy: { publishedAt: 'desc' },
    include: { file: { select: { id: true, sizeBytes: true } } },
  });

  return (
    <>
      <header className="ll-page-hero">
        <div className="ll-page-hero-inner">
          <p className="ll-eyebrow">Recognition</p>
          <h1 className="ll-title">Awards.</h1>
          <p className="ll-lede">
            Announcements, nomination forms, citations and winners of the awards given by the
            Aggregate and M-Sand Manufacturers Association.
          </p>
        </div>
      </header>

      <section className="ll-section ll-alt">
        <div className="ll-section-inner" data-reveal>
          {items.length === 0 ? (
            <div className="membership-card max-w-3xl p-7 sm:p-9">
              <p className="ll-kicker">Awards</p>
              <h2 className="ll-heading mt-2">Awards will appear here.</h2>
              <p className="ll-prose mt-3">
                The Secretariat will publish award announcements, nomination forms and citations
                on this page.
              </p>
            </div>
          ) : (
            <ul className="ll-doc-list">
              {items.map((item) => (
                <li key={item.id} className="ll-doc">
                  <div>
                    <p className="ll-kicker">
                      {AWARD_LABELS[item.category]} ·{' '}
                      {item.publishedAt.toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}
                    </p>
                    <h2 className="ll-heading">
                      <a href={item.videoUrl ?? `/api/files/${item.file?.id}`} target="_blank" rel="noopener noreferrer">
                        {item.title}
                      </a>
                    </h2>
                    {item.description && <p className="ll-prose">{item.description}</p>}
                  </div>
                  {item.videoUrl ? (
                    <a className="ll-button ll-button-solid" href={item.videoUrl} target="_blank" rel="noopener noreferrer">
                      Watch video ↗
                    </a>
                  ) : item.file ? (
                    <a className="ll-button ll-button-solid" href={`/api/files/${item.file.id}`} target="_blank" rel="noopener noreferrer">
                      Open PDF · {formatBytes(item.file.sizeBytes)}
                    </a>
                  ) : null}
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>
    </>
  );
}
