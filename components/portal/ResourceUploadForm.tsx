'use client';

import { createResource } from '@/app/(portal)/portal/admin/resources/actions';
import { DocumentUploadForm, RESOURCE_CATEGORIES } from './DocumentUploadForm';

export function ResourceUploadForm({ notice, held = false }: { notice?: string; held?: boolean } = {}) {
  return (
    <DocumentUploadForm
      action={createResource}
      kicker="New resource"
      heading="Add a resource"
      blurb="It appears in the members' Resources library. Documents are uploaded as PDFs; videos are linked from YouTube or Vimeo."
      categories={RESOURCE_CATEGORIES}
      notice={notice}
      submitLabel={held ? 'Send for approval' : 'Upload and publish'}
    />
  );
}
