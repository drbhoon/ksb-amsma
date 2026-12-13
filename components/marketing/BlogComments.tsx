'use client';

import { useEffect, useRef, useState } from 'react';
import { useFormState, useFormStatus } from 'react-dom';
import { createBlogComment } from '@/app/(marketing)/blog/comments-actions';
import { useKeepTyping } from '@/components/useKeepTyping';

function Submit({ held }: { held: boolean }) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending} className="btn-primary disabled:opacity-50">
      {pending ? 'Sending…' : held ? 'Send for approval' : 'Post comment'}
    </button>
  );
}

/**
 * The comment box. Clears only after a comment actually goes through, so a
 * rejected one does not cost the writer what they typed.
 */
export function BlogCommentForm({ slug, held }: { slug: string; held: boolean }) {
  const [state, action] = useFormState(createBlogComment, {});
  const formRef = useKeepTyping(state);
  const [formKey, setFormKey] = useState(0);
  const handled = useRef<unknown>(null);
  useEffect(() => {
    if (state.ok && handled.current !== state) { handled.current = state; setFormKey((k) => k + 1); }
  }, [state]);

  return (
    <form key={formKey} ref={formRef} action={action} className="membership-card mt-6 grid gap-4 p-5 sm:p-7">
      <input type="hidden" name="slug" value={slug} />
      <label className="grid gap-2 text-sm font-bold text-[#273d33]" htmlFor="comment-body">
        Leave a comment
        <textarea
          id="comment-body" name="body" required minLength={2} maxLength={4000} rows={4}
          placeholder="Share your view…"
          className="border border-stone-300 bg-white px-4 py-3 font-normal focus:outline-none focus:ring-2 focus:ring-[#c9ad84]"
        />
      </label>
      {state.error && <p role="alert" className="border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-800">{state.error}</p>}
      {state.ok && <p className="border border-emerald-300 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">{state.ok}</p>}
      {held && <p className="text-xs text-stone-600">The Secretariat reads comments before they appear.</p>}
      <div><Submit held={held} /></div>
    </form>
  );
}
