import { PrismaClient, CommitteeRole } from '@prisma/client';
import { COMMITTEE_MEMBERS } from '../config/committee-members';

const prisma = new PrismaClient();

const roleMap: Record<string, CommitteeRole> = {
  'Founder Patron': 'FOUNDER_PATRON',
  'Founder President': 'FOUNDER_PRESIDENT',
  'First President': 'FIRST_PRESIDENT',
  'Vice President': 'VICE_PRESIDENT',
  'Secretary': 'SECRETARY',
  'Treasurer': 'TREASURER',
  'Founder Member': 'FOUNDER_MEMBER',
  'Committee Member': 'COMMITTEE_MEMBER',
};

async function main() {
  console.log('🌱 Seeding committee members...');
  for (const member of COMMITTEE_MEMBERS) {
    const role = roleMap[member.role];
    if (!role) throw new Error(`Unknown committee role: ${member.role}`);
    const email = member.email.toLowerCase().trim();
    // This runs on EVERY boot (scripts/start.sh). So it may only create a
    // missing office bearer and keep identity in step - it must NOT write
    // name, role, title, photograph, order or visibility, because those are
    // the admin's to edit at /portal/admin/committee and an update here would
    // silently undo their work on the next deploy.
    const committeeMember = await prisma.committeeMember.upsert({
      where: { slug: member.slug },
      update: { email, canApproveApplications: member.canApproveApplications, isTest: false },
      create: {
        slug: member.slug, name: member.name, email, role, title: member.title,
        canApproveApplications: member.canApproveApplications, isTest: false,
        photoPath: member.photoPath ?? null, displayOrder: member.displayOrder, showOnWebsite: true,
      },
    });
    // Matched on the email address, not on committeeMemberId.
    //
    // The link is ON DELETE SET NULL, so removing a committee row leaves its
    // portal account behind with a null link. Keyed on the link, the upsert
    // then found nothing, tried to create a second account with the same
    // address, and died on the unique index - which fails the boot seed, and
    // start.sh warns that a failed seed stops applications being submitted.
    // The address is the identity, so match on it and repair the link.
    //
    // The display name follows the register, not the config, so renaming
    // somebody on the committee page renames them in the portal too.
    // An office bearer who has also been granted admin keeps it. Some people
    // are both - the Vice President is also the site administrator - and
    // writing COMMITTEE unconditionally would quietly demote them on the next
    // deploy, taking their admin access away with no trace of why.
    const current = await prisma.portalUser.findUnique({ where: { email }, select: { role: true } });
    const portalRole = current?.role === 'ADMIN' ? 'ADMIN' : 'COMMITTEE';
    await prisma.portalUser.upsert({
      where: { email },
      update: {
        name: committeeMember.name, role: portalRole, active: true,
        passwordHash: null, committeeMemberId: committeeMember.id,
      },
      create: { email, name: committeeMember.name, role: 'COMMITTEE', committeeMemberId: committeeMember.id },
    });
  }

  const adminEmail = (process.env.PORTAL_ADMIN_EMAIL || 'admin@amsma.in').toLowerCase().trim();
  const adminName = process.env.PORTAL_ADMIN_NAME || 'AMSMA Administrator';
  // Retire a stand-alone admin account left behind when PORTAL_ADMIN_EMAIL is
  // changed - the default admin@amsma.in, say. An admin promoted from the
  // Managing Committee at /portal/admin/access is a deliberate act by a person
  // and must survive every deploy: committeeMemberId is what tells them apart,
  // because that page can only promote somebody already on the register.
  await prisma.portalUser.updateMany({
    where: { role: 'ADMIN', email: { not: adminEmail }, committeeMemberId: null },
    data: { active: false },
  });
  // If the administrator is also on the Managing Committee - the Vice
  // President may well be the person running the site - their real name wins.
  // Since Stage 5 the committee page reads from the register, so renaming them
  // "AMSMA Administrator" here would put that on the public page.
  const adminOnCommittee = await prisma.committeeMember.findUnique({
    where: { email: adminEmail },
    select: { name: true },
  });
  await prisma.portalUser.upsert({
    where: { email: adminEmail },
    update: { name: adminOnCommittee?.name ?? adminName, role: 'ADMIN', active: true, isTest: false },
    create: { email: adminEmail, name: adminOnCommittee?.name ?? adminName, role: 'ADMIN', isTest: false },
  });

  console.log('✓ Committee and admin access ready. No test accounts or emails were created.');
}

main()
  .catch((error) => {
    console.error('Seed failed:', error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
