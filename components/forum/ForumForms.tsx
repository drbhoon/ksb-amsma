'use client';

import { useFormState, useFormStatus } from 'react-dom';
import { createForumReply, createForumTopic } from '@/app/(marketing)/forum/actions';
import { useKeepTyping } from '@/components/useKeepTyping';

function Submit({ label }: { label: string }) {
  const { pending } = useFormStatus();
  return <button type="submit" disabled={pending} className="btn-primary disabled:opacity-50">{pending ? 'Posting…' : label}</button>;
}

export function NewTopicForm({ space, isPublic, held }: { space: 'public' | 'members' | 'committee'; isPublic: boolean; held: boolean }) {
  const [state, action] = useFormState(createForumTopic, {});
  const formRef = useKeepTyping(state);
  return (
    <form ref={formRef} action={action} className="membership-card grid gap-5 p-6 sm:p-8">
      <input type="hidden" name="space" value={space} />
      {state.error && <p role="alert" className="border border-red-300 bg-red-50 p-3 text-sm text-red-800">{state.error}</p>}
      <label className="grid gap-2 text-sm font-bold text-[#273d33]">
        Topic title
        <input name="title" required minLength={5} maxLength={160} className="border border-stone-300 bg-white px-4 py-3 font-normal focus:outline-none focus:ring-2 focus:ring-[#c9ad84]" />
      </label>
      <label className="grid gap-2 text-sm font-bold text-[#273d33]">
        Your message
        <textarea name="body" required minLength={10} maxLength={10000} rows={8} className="border border-stone-300 bg-white px-4 py-3 font-normal focus:outline-none focus:ring-2 focus:ring-[#c9ad84]" />
      </label>
      <p className="text-xs text-stone-600">
        {isPublic
          ? 'Anyone can read the open discussion, including people who are not signed in. Do not share private details or personal data.'
          : 'Only authorised members of this area can read your post. Do not share private applicant details or personal data.'}
        {held && ' The Secretariat reads what you write before it appears.'}
      </p>
      <div><Submit label={held ? 'Send for approval' : 'Start discussion'} /></div>
    </form>
  );
}

export function ReplyForm({ topicId, held = false }: { topicId: string; held?: boolean }) {
  const [state, action] = useFormState(createForumReply, {});
  const formRef = useKeepTyping(state);
  return (
    <form ref={formRef} action={action} className="membership-card mt-8 grid gap-4 p-6 sm:p-8">
      <h2 className="text-xl font-bold text-[#273d33]">Reply to this discussion</h2>
      <input type="hidden" name="topicId" value={topicId} />
      {state.error && <p role="alert" className="border border-red-300 bg-red-50 p-3 text-sm text-red-800">{state.error}</p>}
      <label className="sr-only" htmlFor="forum-reply">Your reply</label>
      <textarea id="forum-reply" name="body" required minLength={2} maxLength={10000} rows={5} placeholder="Share a useful response…" className="border border-stone-300 bg-white px-4 py-3 focus:outline-none focus:ring-2 focus:ring-[#c9ad84]" />
      {held && <p className="text-xs text-stone-600">The Secretariat reads your reply before it appears to others.</p>}
      <div><Submit label={held ? 'Send for approval' : 'Post reply'} /></div>
    </form>
  );
}
