import crypto from 'crypto';
import { cookies } from 'next/headers';
import { prisma } from './db';
import { generateToken } from './tokens';

const SESSION_COOKIE = 'amsma_portal_session';

/**
 * How long one sign-in lasts.
 *
 * It was 12 hours, which meant a fresh six-digit code almost every visit.
 * Committee members look in once a week or less, so that was pure friction
 * for no real gain: the code itself is the security boundary, and a stolen
 * session can be ended at any time by setting the portal user inactive.
 * A month is the working default; PORTAL_SESSION_DAYS overrides it.
 *
 * The month is a month of SILENCE, not a month from signing in. Every time a
 * session is used it is pushed a month further out, so somebody who visits
 * weekly is never asked for a code again. Only an account left untouched for
 * a whole month has to sign in afresh.
 *
 * That is why the cookie outlives the session. The database row is the only
 * authority on whether a session is alive; the cookie is just the bearer
 * token, and renewing the row cannot rewrite a cookie already in the browser
 * (a page render may not set cookies). So the cookie is written far enough
 * ahead that it never expires first, and the row decides. Signing out deletes
 * the row, which makes the surviving cookie worthless.
 */
const SESSION_DAYS = (() => {
  const configured = Number(process.env.PORTAL_SESSION_DAYS);
  return Number.isFinite(configured) && configured > 0 && configured <= 365
    ? configured
    : 30;
})();

const DAY_MS = 24 * 60 * 60 * 1000;

/** Browsers cap a cookie's life at 400 days; ask for the cap. */
const COOKIE_DAYS = 400;

function tokenHash(token: string): string {
  return crypto.createHash('sha256').update(token).digest('hex');
}

export async function createPortalSession(userId: string): Promise<void> {
  const token = generateToken();
  const expiresAt = new Date(Date.now() + SESSION_DAYS * DAY_MS);
  await prisma.$transaction([
    prisma.portalSession.create({
      data: { userId, tokenHash: tokenHash(token), expiresAt },
    }),
    prisma.portalUser.update({
      where: { id: userId },
      data: { lastLoginAt: new Date() },
    }),
  ]);
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    expires: new Date(Date.now() + COOKIE_DAYS * DAY_MS),
  });
}

export async function clearPortalSession(): Promise<void> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;
  if (token) {
    await prisma.portalSession.deleteMany({ where: { tokenHash: tokenHash(token) } });
  }
  cookieStore.set(SESSION_COOKIE, '', { httpOnly: true, path: '/', expires: new Date(0) });
}

export async function getCurrentPortalUser() {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token) return null;
  const session = await prisma.portalSession.findUnique({
    where: { tokenHash: tokenHash(token) },
    include: { user: { include: { committeeMember: true } } },
  });
  if (!session || session.expiresAt <= new Date() || !session.user.active) {
    return null;
  }

  // Push the expiry back out to a full month from now. Guarded so that this
  // costs one write a day per session however many times a page calls this,
  // and wrapped so that a database hiccup can never sign anybody out.
  const renewFrom = new Date(Date.now() + (SESSION_DAYS - 1) * DAY_MS);
  if (session.expiresAt < renewFrom) {
    try {
      await prisma.portalSession.updateMany({
        where: { id: session.id, expiresAt: { lt: renewFrom } },
        data: { expiresAt: new Date(Date.now() + SESSION_DAYS * DAY_MS) },
      });
    } catch {
      // Keep the user signed in regardless.
    }
  }

  return session.user;
}

export function safePortalReturnPath(value: string | null | undefined): string {
  if (!value || !value.startsWith('/') || value.startsWith('//')) return '/portal';
  return value;
}

/**
 * Where a signed-in person belongs.
 *
 * Four login pages and the verify route each carried their own copy of this
 * expression, so every change to it had to be made five times. One place now.
 */
export function portalHome(user: { role: string; isTest: boolean }): string {
  if (user.isTest) return '/portal/test';
  switch (user.role) {
    case 'ADMIN': return '/portal/admin';
    case 'MEMBER': return '/account';
    case 'VISITOR': return '/account';
    default: return '/portal';
  }
}
