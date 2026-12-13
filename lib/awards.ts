import type { AwardCategory } from '@prisma/client';

export const AWARD_LABELS: Record<AwardCategory, string> = {
  ANNOUNCEMENT: 'Award announcement',
  NOMINATION_FORM: 'Nomination form',
  WINNERS: 'Winners',
  CITATION: 'Citation',
  PHOTOGRAPH: 'Photographs',
  VIDEO: 'Video',
  OTHER: 'Document',
};
