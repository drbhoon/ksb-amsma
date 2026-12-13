'use client';

import { useEffect, useRef, useState } from 'react';

import { useFormState, useFormStatus } from 'react-dom';
import { createBlogPost } from '@/app/(portal)/portal/admin/blog/actions';
import { CountedInput, CountedTextarea } from './fields';
import { useKeepTyping } from '@/components/useKeepTyping';

function SaveButton({ held }: { held: boolean }) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending} className="btn-primary disabled:opacity-50">
      {pending ? 'Saving…' : held ? 'Send for approval' : 'Save post'}
    </button>
  );
}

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

export function BlogPostForm({ authorName, held = false }: { authorName: string; held?: boolean }) {
  const [state, action] = useFormState(createBlogPost, {});
  const formRef = useKeepTyping(state);
  const formKey = useResetOnSuccess(state);
  const field = 'border border-stone-300 bg-white px-4 py-3 focus:outline-none focus:ring-2 focus:ring-[#c9ad84]';
  const label = 'text-sm font-bold text-[#273d33]';

  return (
    <form key={formKey} ref={formRef} action={action} className="membership-card grid gap-5 p-5 sm:p-7">
      <div>
        <p className="membership-kicker !text-[#96501f]">New post</p>
        <h2 className="mt-2 text-2xl font-bold text-[#273d33]">Write a post</h2>
        <p className="mt-2 text-sm leading-relaxed text-stone-600">
          {held
            ? `Sent under your name, ${authorName}, for the Secretariat to read before it appears.`
            : `Published under your name, ${authorName}. Save it as a draft first if you would rather read it over.`}
        </p>
      </div>

      {state.error && <p role="alert" className="border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-800">{state.error}</p>}
      {state.ok && <p className="border border-emerald-300 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">{state.ok}</p>}

      <CountedInput name="title" label="Title" required minLength={3} maxLength={160} />

      <CountedTextarea name="excerpt" label="Summary" optional limit={400} rows={2} hint="One or two lines shown on the Blog listing." />

      <CountedTextarea name="body" label="Post" required minLength={40} limit={40000} rows={14} hint="Plain text. Leave a blank line between paragraphs." />

      {!held && (
        <label className="flex items-start gap-3 text-sm text-stone-700">
          <input type="checkbox" name="publish" defaultChecked className="mt-1 h-4 w-4" />
          <span>Publish straight away. Untick to keep it as a draft only you and the admins can see.</span>
        </label>
      )}

      <div><SaveButton held={held} /></div>
    </form>
  );
}
