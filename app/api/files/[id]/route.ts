import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { getResourceAccess } from '@/lib/member-access';

/**
 * Serve an uploaded document.
 *
 * Every reference to a stored file goes through this route, so if the bytes
 * ever move to object storage only this file changes.
 *
 * A file attached to a publication is a Resources-library document, and the
 * library is now members-only: gating the page but leaving the PDF on an open
 * URL would mean anyone who was ever sent a link keeps it for good, and search
 * engines index the files. Event brochures and blog cover images belong to
 * public pages and stay public.
 *
 * PDFs and images render inline; everything else downloads, so a .docx does not
 * dump binary into the browser window.
 */
const INLINE_TYPES = ['application/pdf', 'image/png', 'image/jpeg', 'image/webp', 'image/gif', 'image/svg+xml'];

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const file = await prisma.storedFile.findUnique({
    where: { id },
    include: { publications: { select: { id: true }, take: 1 } },
  });
  if (!file) return NextResponse.json({ error: 'Not found' }, { status: 404 });

  const isLibraryDocument = file.publications.length > 0;
  if (isLibraryDocument && !(await getResourceAccess())) {
    // 404 rather than 403: whether a particular document exists is itself
    // something the library does not tell people who cannot open it.
    return NextResponse.json({ error: 'Not found' }, { status: 404 });
  }

  const disposition = INLINE_TYPES.includes(file.mimeType) ? 'inline' : 'attachment';
  // Quote the filename and strip quotes/newlines so a crafted name cannot
  // inject extra header directives.
  const safeName = file.filename.replace(/["\r\n]/g, '');

  return new NextResponse(new Uint8Array(file.data), {
    headers: {
      'Content-Type': file.mimeType,
      'Content-Length': String(file.sizeBytes),
      'Content-Disposition': `${disposition}; filename="${safeName}"`,
      // A members-only document must never sit in a shared cache, or the next
      // anonymous reader is handed it. Public files stay immutable: the id is
      // content-addressed by row and never reused.
      'Cache-Control': isLibraryDocument
        ? 'private, no-store'
        : 'public, max-age=31536000, immutable',
    },
  });
}
