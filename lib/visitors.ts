import { prisma } from './db';
import { normalizePortalEmail } from './portal-login';

export { PROFESSIONS } from './professions';
import { PROFESSIONS } from './professions';

export type RegistrationInput = {
  name: string;
  email: string;
  profession: string;
  organisation?: string;
  interest?: string;
};

export type RegistrationResult =
  | { ok: true; userId: string; email: string; alreadyRegistered: boolean }
  | { ok: false; error: string };

/**
 * Create the visitor, or recognise one who is already here.
 *
 * Someone who registers twice is not an error worth a red message: they are
 * simply signing in, so the second registration refreshes what they told us
 * and sends a code. An address that already belongs to an administrator,
 * committee member or admitted member is left exactly as it is - registering
 * must never quietly demote an officer of the Association to a visitor.
 */
export async function registerVisitor(input: RegistrationInput): Promise<RegistrationResult> {
  const email = normalizePortalEmail(input.email);
  const name = input.name.trim();
  const profession = input.profession.trim();
  const organisation = input.organisation?.trim() || null;
  const interest = input.interest?.trim() || null;

  if (name.length < 2) return { ok: false, error: 'Enter your name.' };
  if (name.length > 120) return { ok: false, error: 'That name is too long.' };
  if (!/^[^@\s]+@[^@\s.]+\.[^@\s]+$/.test(email)) return { ok: false, error: 'Enter a valid email address.' };
  if (!(PROFESSIONS as readonly string[]).includes(profession)) {
    return { ok: false, error: 'Choose your profession from the list.' };
  }
  if (organisation && organisation.length > 180) return { ok: false, error: 'That organisation name is too long.' };
  if (interest && interest.length > 400) return { ok: false, error: 'Keep your interest below 400 characters.' };

  const existing = await prisma.portalUser.findUnique({ where: { email } });

  if (existing && existing.role !== 'VISITOR') {
    // Already known to the Association in a stronger capacity. Say so plainly
    // rather than pretending to register them again.
    return {
      ok: true,
      userId: existing.id,
      email,
      alreadyRegistered: true,
    };
  }

  if (existing && !existing.active) {
    return { ok: false, error: 'This email address cannot be registered. Please write to info@amsma.in.' };
  }

  const user = await prisma.portalUser.upsert({
    where: { email },
    create: { email, name, role: 'VISITOR' },
    update: { name },
  });

  await prisma.visitorProfile.upsert({
    where: { userId: user.id },
    create: { userId: user.id, profession, organisation, interest },
    update: { profession, organisation, interest },
  });

  return { ok: true, userId: user.id, email, alreadyRegistered: Boolean(existing) };
}
