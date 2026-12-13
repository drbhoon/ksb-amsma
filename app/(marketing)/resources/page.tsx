import Link from 'next/link';
import { prisma } from '@/lib/db';
import { formatBytes } from '@/lib/uploads';
import { getResourceAccess } from '@/lib/member-access';

export const dynamic = 'force-dynamic';
export const metadata = {
  title: 'Resources',
  description: 'The AMSMA document library — publications, regulations, circulars and technical guidance for members.',
  robots: { index: false, follow: false },
};

const CATEGORY_LABELS: Record<string, string> = {
  EBOOK: 'E-book',
  VIDEO: 'Video',
  ARTICLE: 'Article',
  REGULATION: 'Regulation',
  GOVT_LETTER: 'Government letter',
  CIRCULAR: 'Circular',
  PRESENTATION: 'Presentation',
  OTHER: 'Document',
};

/**
 * The library is a membership benefit, so this page is a door for everyone
 * else rather than a locked gate: it says plainly what is inside, who may
 * open it, and offers both ways forward - sign in, or apply.
 */
function LockedLibrary({ signedIn }: { signedIn: boolean }) {
  return (
    <>
      <header className="ll-page-hero">
        <div className="ll-page-hero-inner">
          <p className="ll-eyebrow">Members’ library</p>
          <h1 className="ll-title">Resources.</h1>
          <p className="ll-lede">
            Publications, industry guidance, government letters, regulations and circulars,
            collected for AMSMA members.
          </p>
        </div>
      </header>

      <section className="ll-section ll-alt">
        <div className="ll-section-inner">
          <div className="membership-card max-w-3xl p-7 sm:p-9">
            <p className="ll-kicker">Members only</p>
            <h2 className="ll-heading mt-2">This library is for AMSMA members.</h2>
            <p className="ll-prose mt-3">
              {signedIn
                ? 'Your account does not carry a current membership. The library opens to members whose subscription is active; if you believe this is wrong, write to the Secretariat.'
                : 'Members and Managing Committee members sign in with their email address — a six-digit code, no password.'}
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              {!signedIn && <Link className="ll-button ll-button-solid" href="/forum/login?next=/resources">Sign in</Link>}
              <Link className="ll-button" href="/membership">Become a member</Link>
              <a className="ll-button" href="mailto:info@amsma.in">Write to the Secretariat</a>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

export default async function ResourcesPage() {
  const access = await getResourceAccess();
  if (!access) {
    const { getCurrentPortalUser } = await import('@/lib/portal-auth');
    return <LockedLibrary signedIn={Boolean(await getCurrentPortalUser())} />;
  }

  const items = await prisma.publication.findMany({
    // A video resource has no stored file, so filtering on the file relation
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
          <p className="ll-eyebrow">Members’ library</p>
          <h1 className="ll-title">Resources.</h1>
          <p className="ll-lede">
            AMSMA publications, industry guidance, government letters, regulations and circulars.
            This library is open to you as {access.member ? `a member — ${access.member.organizationName}` : 'an office bearer of the Association'}.
          </p>
          {/* This page uses the public shell, so the member's own sidebar is
              not here. Without this they would have to go round by the header. */}
          <p className="mt-5">
            <Link
              href={access.member ? '/account' : access.user?.role === 'ADMIN' ? '/portal/admin' : '/portal'}
              className="text-sm font-bold text-[#96501f] hover:underline"
            >
              ← Back to my area
            </Link>
          </p>
        </div>
      </header>

      <section className="ll-section ll-alt">
        <div className="ll-section-inner" data-reveal>
          {items.length === 0 ? (
            <div className="membership-card max-w-3xl p-7 sm:p-9">
              <p className="ll-kicker">Document library</p>
              <h2 className="ll-heading mt-2">Resources will appear here.</h2>
              <p className="ll-prose mt-3">
                The Secretariat will publish approved public documents in this library.
              </p>
            </div>
          ) : (
            <ul className="ll-doc-list">
              {items.map((item) => (
                <li key={item.id} className="ll-doc">
                  <div>
                    <p className="ll-kicker">
                      {CATEGORY_LABELS[item.category] ?? 'Document'} ·{' '}
                      {item.publishedAt.toLocaleDateString('en-IN', {
                        day: 'numeric', month: 'long', year: 'numeric',
                      })}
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
                    <a
                      className="ll-button ll-button-solid"
                      href={`/api/files/${item.file.id}`}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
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
