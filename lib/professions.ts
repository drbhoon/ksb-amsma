/**
 * The registration dropdown.
 *
 * Kept in a module of its own with no imports: the registration form is a
 * client component, and importing this from anywhere that touches the
 * database or next/headers drags the whole server chain into the browser
 * bundle - which fails the build outright.
 */
export const PROFESSIONS = [
  'Aggregate or M-Sand manufacturer',
  'Quarry owner or operator',
  'Ready-mix concrete producer',
  'Builder or developer',
  'Civil contractor',
  'Consulting engineer',
  'Architect',
  'Government official',
  'Academic or researcher',
  'Student',
  'Plant and machinery supplier',
  'Trader or dealer',
  'Journalist',
  'Other',
] as const;

export type Profession = (typeof PROFESSIONS)[number];
