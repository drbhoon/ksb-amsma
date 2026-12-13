import { NextResponse } from 'next/server';
import { z } from 'zod';
import { registerVisitor } from '@/lib/visitors';
import { PROFESSIONS } from '@/lib/professions';
import { createVisitorLoginChallenge } from '@/lib/portal-login';
import { sendPortalLogin } from '@/lib/email';
import { recordAudit } from '@/lib/audit';

const schema = z.object({
  name: z.string().trim().min(2).max(120),
  email: z.string().trim().email().max(254),
  profession: z.enum(PROFESSIONS),
  organisation: z.string().trim().max(180).optional(),
  interest: z.string().trim().max(400).optional(),
});

export async function POST(request: Request) {
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: 'Check the form: your name, a valid email and your profession are needed.' }, { status: 400 });
  }

  const registered = await registerVisitor(parsed.data);
  if (!registered.ok) return NextResponse.json({ error: registered.error }, { status: 400 });

  // Registering and signing in are one step: the code that proves the address
  // is the same code that signs them in, so nobody has to do this twice.
  const challenge = await createVisitorLoginChallenge(registered.email);
  if (challenge) {
    await sendPortalLogin({
      email: challenge.user.email,
      code: challenge.code,
      role: challenge.user.role,
      expiresAt: challenge.expiresAt,
    });
    await recordAudit({ actorUserId: challenge.user.id, event: 'EMAIL_LOGIN_REQUESTED' });
  }

  return NextResponse.json({
    success: true,
    alreadyRegistered: registered.alreadyRegistered,
    message: `A six-digit code is on its way to ${registered.email}. It expires in 15 minutes.`,
  });
}
