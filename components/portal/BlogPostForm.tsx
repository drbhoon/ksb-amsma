'use client';

import { useFormState, useFormStatus } from 'react-dom';
import { createBlogPost } from '@/app/(marketing)/portal/admin/blog/actions';

function SaveButton() {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending} className="btn-primary disabled:opacity-50">
      {pending ? 'Saving…' : 'Save post'}
    </button>
  );
}

export function BlogPostForm({ authorName }: { authorName: string }) {
  const [state, action] = useFormState(createBlogPost, {});
  const field = 'border border-stone-300 bg-white px-4 py-3 focus:outline-none focus:ring-2 focus:ring-[#c9ad84]';
  const label = 'text-sm font-bold text-[#273d33]';

  return (
    <form action={action} className="membership-card grid gap-5 p-5 sm:p-7">
      <div>
        <p className="membership-kicker !text-[#96501f]">New post</p>
        <h2 className="mt-2 text-2xl font-bold text-[#273d33]">Write a post</h2>
        <p className="mt-2 text-sm leading-relaxed text-stone-600">
          Published under your name, {authorName}. Save it as a draft first if you would rather read it over.
        </p>
      </div>

      {state.error && <p role="alert" className="border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-800">{state.error}</p>}
      {state.ok && <p className="border border-emerald-300 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">{state.ok}</p>}

      <label className="grid gap-2">
        <span className={label}>Title</span>
        <input name="title" required minLength={3} maxLength={160} className={field} />
      </label>

      <label className="grid gap-2">
        <span className={label}>Summary <span className="font-normal text-stone-500">(optional)</span></span>
        <textarea name="excerpt" rows={2} maxLength={400} className={field} placeholder="One or two lines shown on the Blog listing." />
      </label>

      <label className="grid gap-2">
        <span className={label}>Post</span>
        <textarea name="body" rows={14} required minLength={40} maxLength={40000} className={field} placeholder="Leave a blank line between paragraphs." />
        <span className="text-xs text-stone-500">Plain text. Leave a blank line between paragraphs.</span>
      </label>

      <label className="flex items-start gap-3 text-sm text-stone-700">
        <input type="checkbox" name="publish" defaultChecked className="mt-1 h-4 w-4" />
        <span>Publish straight away. Untick to keep it as a draft only you and the admins can see.</span>
      </label>

      <div><SaveButton /></div>
    </form>
  );
}
