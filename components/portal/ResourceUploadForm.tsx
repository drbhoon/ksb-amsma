'use client';

import { useState } from 'react';
import { useFormState, useFormStatus } from 'react-dom';
import { createResource } from '@/app/(marketing)/portal/admin/resources/actions';

function UploadButton() {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending} className="btn-primary disabled:opacity-50">
      {pending ? 'Uploading…' : 'Upload and publish'}
    </button>
  );
}

export function ResourceUploadForm() {
  const [state, action] = useFormState(createResource, {});
  // Videos are linked rather than uploaded, so the form swaps the file field
  // for a link field when Video is chosen.
  const [category, setCategory] = useState('ARTICLE');
  const isVideo = category === 'VIDEO';
  return (
    <form action={action} className="membership-card grid gap-5 p-5 sm:p-7">
      <div>
        <p className="membership-kicker !text-[#96501f]">New public resource</p>
        <h2 className="mt-2 text-2xl font-bold text-[#273d33]">Add a resource</h2>
        <p className="mt-2 text-sm leading-relaxed text-stone-600">
          It appears on the public Resources page immediately. Documents are uploaded as PDFs;
          videos are linked from YouTube or Vimeo.
        </p>
      </div>
      {state.error && <p role="alert" className="border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-800">{state.error}</p>}
      {state.ok && <p className="border border-emerald-300 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">{state.ok}</p>}
      <label className="grid gap-2">
        <span className="text-sm font-bold text-[#273d33]">Document title</span>
        <input name="title" required minLength={3} maxLength={160} className="border border-stone-300 bg-white px-4 py-3 focus:outline-none focus:ring-2 focus:ring-[#c9ad84]" />
      </label>
      <label className="grid gap-2">
        <span className="text-sm font-bold text-[#273d33]">Category</span>
        <select name="category" value={category} onChange={(e) => setCategory(e.target.value)} className="border border-stone-300 bg-white px-4 py-3 focus:outline-none focus:ring-2 focus:ring-[#c9ad84]">
          <option value="ARTICLE">Article</option>
          <option value="EBOOK">E-book</option>
          <option value="VIDEO">Video (linked)</option>
          <option value="REGULATION">Regulation</option>
          <option value="GOVT_LETTER">Government letter</option>
          <option value="CIRCULAR">Circular</option>
          <option value="PRESENTATION">Presentation</option>
          <option value="OTHER">Other document</option>
        </select>
      </label>
      <label className="grid gap-2">
        <span className="text-sm font-bold text-[#273d33]">Summary <span className="font-normal text-stone-500">(optional)</span></span>
        <textarea name="description" rows={3} maxLength={800} className="border border-stone-300 bg-white px-4 py-3 focus:outline-none focus:ring-2 focus:ring-[#c9ad84]" />
      </label>
      {isVideo ? (
        <label className="grid gap-2">
          <span className="text-sm font-bold text-[#273d33]">Video link</span>
          <input
            name="videoUrl"
            type="url"
            required
            placeholder="https://www.youtube.com/watch?v=…"
            className="border border-stone-300 bg-white px-4 py-3 focus:outline-none focus:ring-2 focus:ring-[#c9ad84]"
          />
          <span className="text-xs text-stone-500">
            YouTube or Vimeo only. Upload the video there first, then paste the link — nothing is stored on the site.
          </span>
        </label>
      ) : (
        <label className="grid gap-2">
          <span className="text-sm font-bold text-[#273d33]">PDF file</span>
          <input name="file" type="file" required accept="application/pdf,.pdf" className="border border-dashed border-stone-400 bg-white px-4 py-5 text-sm file:mr-4 file:rounded-full file:border-0 file:bg-[#273d33] file:px-4 file:py-2 file:font-bold file:text-white" />
          <span className="text-xs text-stone-500">PDF only. Maximum 15 MB.</span>
        </label>
      )}
      <div><UploadButton /></div>
    </form>
  );
}
