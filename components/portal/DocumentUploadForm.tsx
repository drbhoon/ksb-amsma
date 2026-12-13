'use client';

import { useState, useEffect, useRef } from 'react';
import { useFormState, useFormStatus } from 'react-dom';
import { CountedInput, CountedTextarea } from './fields';
import { useKeepTyping } from '@/components/useKeepTyping';

export type UploadState = { error?: string; ok?: string };
export type UploadAction = (previous: UploadState, formData: FormData) => Promise<UploadState>;

function UploadButton({ label }: { label: string }) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending} className="btn-primary disabled:opacity-50">
      {pending ? 'Uploading…' : label}
    </button>
  );
}

/**
 * One upload form, used by Resources and by Awards.
 *
 * The two are deliberately identical in behaviour - a PDF or a hosted video
 * link, a title and a summary - so they share a component rather than a
 * copy that would drift. Only the wording, the categories and the action
 * differ.
 */
/**
 * Clear the form after a SUCCESSFUL submission, and only then.
 *
 * Re-keying remounts the fields, which resets both the counted inputs and
 * the native file input, so a second click cannot send a duplicate. It must
 * never fire on an error: wiping what someone had typed because the server
 * rejected it is the very fault this form was built to cure.
 */
function useResetOnSuccess(state: { ok?: string }) {
  const [formKey, setFormKey] = useState(0);
  const handled = useRef<unknown>(null);
  useEffect(() => {
    if (state.ok && handled.current !== state) {
      handled.current = state;
      setFormKey((k) => k + 1);
    }
  }, [state]);
  return formKey;
}

export function DocumentUploadForm({
  action, kicker, heading, blurb, categories, videoValue = 'VIDEO',
  submitLabel = 'Upload and publish', notice,
}: {
  action: UploadAction;
  kicker: string;
  heading: string;
  blurb: string;
  categories: Array<{ value: string; label: string }>;
  videoValue?: string;
  submitLabel?: string;
  notice?: string;
}) {
  const [state, formAction] = useFormState(action, {});
  const formRef = useKeepTyping(state);
  const formKey = useResetOnSuccess(state);
  const [category, setCategory] = useState(categories[0]?.value ?? 'OTHER');
  const isVideo = category === videoValue;

  return (
    <form key={formKey} ref={formRef} action={formAction} className="membership-card grid gap-5 p-5 sm:p-7">
      <div>
        <p className="membership-kicker !text-[#96501f]">{kicker}</p>
        <h2 className="mt-2 text-2xl font-bold text-[#273d33]">{heading}</h2>
        <p className="mt-2 text-sm leading-relaxed text-stone-600">{blurb}</p>
      </div>

      {notice && (
        <p className="border border-[#c9ad84] bg-[#f8f2e7] px-4 py-3 text-sm text-[#273d33]">{notice}</p>
      )}
      {state.error && <p role="alert" className="border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-800">{state.error}</p>}
      {state.ok && <p className="border border-emerald-300 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">{state.ok}</p>}

      <CountedInput name="title" label="Title" required minLength={3} maxLength={160} />

      <label className="grid gap-2">
        <span className="text-sm font-bold text-[#273d33]">Category</span>
        <select
          name="category" value={category} onChange={(e) => setCategory(e.target.value)}
          className="border border-stone-300 bg-white px-4 py-3 focus:outline-none focus:ring-2 focus:ring-[#c9ad84]"
        >
          {categories.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
        </select>
      </label>

      <CountedTextarea name="description" label="Summary" optional limit={800} rows={3} />

      {isVideo ? (
        <label className="grid gap-2">
          <span className="text-sm font-bold text-[#273d33]">Video link</span>
          <input
            name="videoUrl" type="url" required placeholder="https://www.youtube.com/watch?v=…"
            className="border border-stone-300 bg-white px-4 py-3 focus:outline-none focus:ring-2 focus:ring-[#c9ad84]"
          />
          <span className="text-xs text-stone-500">
            YouTube or Vimeo only. Upload the video there first, then paste the link — nothing is stored on the site.
          </span>
        </label>
      ) : (
        <label className="grid gap-2">
          <span className="text-sm font-bold text-[#273d33]">PDF file</span>
          <input
            name="file" type="file" required accept="application/pdf,.pdf"
            className="border border-dashed border-stone-400 bg-white px-4 py-5 text-sm file:mr-4 file:rounded-full file:border-0 file:bg-[#273d33] file:px-4 file:py-2 file:font-bold file:text-white"
          />
          <span className="text-xs text-stone-500">PDF only. Maximum 15 MB.</span>
        </label>
      )}

      <div><UploadButton label={submitLabel} /></div>
    </form>
  );
}

export const RESOURCE_CATEGORIES = [
  { value: 'ARTICLE', label: 'Article' },
  { value: 'EBOOK', label: 'E-book' },
  { value: 'VIDEO', label: 'Video (linked)' },
  { value: 'REGULATION', label: 'Regulation' },
  { value: 'GOVT_LETTER', label: 'Government letter' },
  { value: 'CIRCULAR', label: 'Circular' },
  { value: 'PRESENTATION', label: 'Presentation' },
  { value: 'OTHER', label: 'Other document' },
];

export const AWARD_CATEGORIES = [
  { value: 'ANNOUNCEMENT', label: 'Award announcement' },
  { value: 'NOMINATION_FORM', label: 'Nomination form' },
  { value: 'WINNERS', label: 'Winners' },
  { value: 'CITATION', label: 'Citation' },
  { value: 'PHOTOGRAPH', label: 'Photographs' },
  { value: 'VIDEO', label: 'Video (linked)' },
  { value: 'OTHER', label: 'Other document' },
];
