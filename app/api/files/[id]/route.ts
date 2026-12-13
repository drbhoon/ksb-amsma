import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { getResourceAccess } from '@/lib/member-access';
import { getCurrentPortalUser } from '@/lib/portal-auth';

/**
 * Serve an uploaded document.
 *
 * Every reference to a stored file goes through this route, so if the bytes
 * ever move to object storage only this file changes.
 *
 * Who may read a file is decided by what the file is attached to, not by the
 * file itself:
 *
 *   - a Resources-library document  -> members, committee and admins only
 *   - an award on the public page   -> anyone
 *   - an event brochure             -> anyone
 *   - anything still awaiting       -> the admin reviewing it, and no one else
 *   - anything else (applications)  -> unchanged
 *
 * The awaiting case matters: before this, a member could upload a document,
 * and its PDF was on an open URL the moment it was uploaded - before anyone
 * had agreed to publish it.
 *
 * PDFs and images render inline; everything else downloads, so a .docx does not
 * dump binary into the browser window.
 */
const INLINE_TYPES = ['application/pdf', 'image/png', 'image/jpeg', 'image/webp', 'image/gif', 'image/svg+xml'];

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const file = await prisma.storedFile.findUnique({
    where: { id },
    include: {
      publications: { select: { status: true }, take: 1 },
      awards: { select: { status: true }, take: 1 },
      eventAttachments: { select: { status: true }, take: 1 },
    },
  });
  if (!file) return NextResponse.json({ error: 'Not found' }, { status: 404 });

  const publication = file.publications[0];
  const award = file.awards[0];
  const event = file.eventAttachments[0];
  const owner = publication ?? award ?? event;

  // Only an approved item is readable by the people its page is for.
  const live = !owner || owner.status === 'PUBLISHED';
  const membersOnly = Boolean(publication);

  let allowed: boolean;
  if (!live) {
    // Still waiting, hidden or turned down: the admin reviewing it, only.
    const user = await getCurrentPortalUser();
    allowed = Boolean(user && user.role === 'ADMIN' && !user.isTest);
  } else if (membersOnly) {
    allowed = Boolean(await getResourceAccess());
  } else {
    allowed = true;
  }

  if (!allowed) {
    // 404 rather than 403: whether a particular document exists is itself
    // something these pages do not tell people who cannot open it.
    return NextResponse.json({ error: 'Not found' }, { status: 404 });
  }

  const disposition = INLINE_TYPES.includes(file.mimeType) ? 'inline' : 'attachment';
  // Quote the filename and strip quotes/newlines so a crafted name cannot
  // inject extra header directives.
  const safeName = file.filename.replace(/["\r\n]/g, '');
  const isPublic = live && !membersOnly;

  return new NextResponse(new Uint8Array(file.data), {
    headers: {
      'Content-Type': file.mimeType,
      'Content-Length': String(file.sizeBytes),
      'Content-Disposition': `${disposition}; filename="${safeName}"`,
      // A restricted document must never sit in a shared cache, or the next
      // anonymous reader is handed it. Public files stay immutable: the id is
      // content-addressed by row and never reused.
      'Cache-Control': isPublic ? 'public, max-age=31536000, immutable' : 'private, no-store',
    },
  });
}
