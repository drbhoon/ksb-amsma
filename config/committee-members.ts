/**
 * AMSMA Managing Committee — the FIRST-RUN register and the governance
 * constants. It is no longer what the public committee page reads.
 *
 * Since Stage 5 the live register is the CommitteeMember table, and the
 * committee page is driven from it so that an admin can edit it at
 * /portal/admin/committee. The names, roles, titles, photographs and ordering
 * below are used ONLY when a slug is missing from the database: the seed runs
 * on every boot and must not overwrite an admin's edits. Change somebody's
 * name here and nothing happens to a database that already holds them — edit
 * them in the admin page instead.
 *
 * What this file still governs, because the admin cannot edit it:
 *   - email                  (identity: sign-in and committee review links)
 *   - canApproveApplications (quorum)
 *   - APPROVAL_QUORUM        (governance)
 *
 * Used by:
 *   - prisma/seed.ts        (creates missing committee rows and portal accounts)
 *   - lib/approval-workflow.ts, lib/email.ts (quorum only)
 *
 * The committee email addresses below were approved by the user.
 * Do not replace them with older addresses recovered from another branch or file.
 * Email delivery remains controlled separately by the fail-safe settings in
 * lib/email.ts.
 */

export type CommitteeRole =
  | 'Founder Patron'
  | 'Founder President'
  | 'First President'
  | 'Vice President'
  | 'Secretary'
  | 'Treasurer'
  | 'Founder Member'
  | 'Committee Member';

export interface CommitteeMember {
  slug: string;                 // URL slug for /committee/[slug] (Phase 2)
  initials: string;             // shown on placeholder card
  name: string;
  role: CommitteeRole;
  title: string;                // e.g. "Director, IIT Patna"
  email: string;                // server-only approved email address
  canApproveApplications: boolean; // set false to skip a member from approval quorum
  photoPath?: string;           // first-run only; the admin can replace the photograph
  displayOrder: number;         // first-run only; the admin can reorder the page
}

export const COMMITTEE_MEMBERS: CommitteeMember[] = [
  {
    slug: 'trilok-nath-singh',
    initials: 'TN',
    name: 'Dr. Trilok Nath Singh',
    role: 'Founder Patron',
    title: 'Director, IIT Patna',
    email: 'tnsiitb@gmail.com',
    canApproveApplications: true,
    photoPath: '/assets/committee/trilok-nath-singh.jpg',
    displayOrder: 1,
  },
  {
    slug: 'ramesh-bhatawdekar',
    initials: 'RB',
    name: 'Dr. Ramesh M. Bhatawdekar',
    role: 'Founder President',
    title: 'Consultant, Aggregates & Mining',
    email: 'rmbhatawdekar@gmail.com',
    canApproveApplications: true,
    photoPath: '/assets/committee/ramesh-murlidhar-bhatawdekar.jpg',
    displayOrder: 2,
  },
  {
    slug: 'susheel-kumar',
    initials: 'BK',
    name: 'Mr. B.R.V. Susheel Kumar',
    role: 'First President',
    title: 'Mines Department, Telangana',
    email: 'basavarajususheel@gmail.com',
    canApproveApplications: true,
    photoPath: '/assets/committee/brv-susheel-kumar.jpg',
    displayOrder: 3,
  },
  {
    slug: 'karnail-singh-bhoon',
    initials: 'KB',
    name: 'Dr. Karnail Singh Bhoon',
    role: 'Vice President',
    title: 'COTO, RDC Concrete (India) Ltd.',
    email: 'ksbhoon@rdc.in',
    canApproveApplications: true,
    photoPath: '/assets/committee/karnail-singh-bhoon.jpg',
    displayOrder: 4,
  },
  {
    slug: 'anil-kumar-banchhor',
    initials: 'AB',
    name: 'Mr. Anil Kumar Banchhor',
    role: 'Founder Member',
    title: 'MD & CEO, RDC Concrete (I) Ltd.',
    email: 'anil@rdc.in',
    canApproveApplications: true,
    photoPath: '/assets/committee/anil-kumar-banchhor.jpg',
    displayOrder: 5,
  },
  {
    slug: 'rahul-ralegaonkar',
    initials: 'RR',
    name: 'Prof. Rahul V. Ralegaonkar',
    role: 'Founder Member',
    title: 'Professor, VNIT Nagpur',
    email: 'rvralegaonkar@civ.vnit.ac.in',
    canApproveApplications: true,
    photoPath: '/assets/committee/rahul-vasant-ralegaonkar.jpg',
    displayOrder: 6,
  },
  {
    slug: 'srikant-annavarapu',
    initials: 'SA',
    name: 'Mr. Srikant Annavarapu',
    role: 'Founder Member',
    title: 'MD, Master Geotech Services',
    email: 'mgsrikant@gmail.com',
    canApproveApplications: true,
    photoPath: '/assets/committee/srikant-annavarapu.jpg',
    displayOrder: 7,
  },
  {
    slug: 'rudra-mohan-sahu',
    initials: 'RS',
    name: 'Mr. Rudra Mohan Sahu',
    role: 'Secretary',
    title: 'Jagannath Stones',
    email: 'rudra.sahu@jagannathstones.com',
    canApproveApplications: true,
    photoPath: '/assets/committee/rudra-mohan-sahu.jpg',
    displayOrder: 8,
  },
  {
    slug: 'anil-kapoor',
    initials: 'AK',
    name: 'Lt Gen Dr Anil Kapoor',
    role: 'Committee Member',
    title: 'AVSM, VSM, PhD (Retired)',
    email: 'anilkapoor2012@yahoo.co.in',
    canApproveApplications: true,
    photoPath: '/assets/committee/anil-kapoor.png',
    displayOrder: 9,
  },
];

/** Committee members eligible to vote on applications */
export const APPROVERS = COMMITTEE_MEMBERS.filter((m) => m.canApproveApplications);

/** Interim governance setting: 5 approvals from the eligible committee. */
export const APPROVAL_QUORUM = 5;

/** Number of rejections that mathematically block approval */
export const REJECTION_THRESHOLD = APPROVERS.length - APPROVAL_QUORUM + 1;
