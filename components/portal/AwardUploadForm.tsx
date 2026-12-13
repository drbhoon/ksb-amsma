'use client';

import { createAward } from '@/app/(portal)/portal/admin/awards/actions';
import { DocumentUploadForm, AWARD_CATEGORIES } from './DocumentUploadForm';

export function AwardUploadForm({ notice, held = false }: { notice?: string; held?: boolean } = {}) {
  return (
    <DocumentUploadForm
      action={createAward}
      kicker="New award"
      heading="Add an award"
      blurb="It appears on the public Awards page. Documents are uploaded as PDFs; videos are linked from YouTube or Vimeo."
      categories={AWARD_CATEGORIES}
      notice={notice}
      submitLabel={held ? 'Send for approval' : 'Upload and publish'}
    />
  );
}
