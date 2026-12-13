'use client';

import { useFormState, useFormStatus } from 'react-dom';
import { setAdminRole } from '@/app/(portal)/portal/admin/access/actions';
import { useKeepTyping } from '@/components/useKeepTyping';

function Button({ label }: { label: string }) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending} className="text-sm font-bold text-[#273d33] hover:underline disabled:opacity-50">
      {pending ? 'Saving…' : label}
    </button>
  );
}

export function AccessControls({
  people,
}: {
  people: Array<{ id: string; name: string; email: string; role: string; isCommittee: boolean }>;
}) {
  const [state, action] = useFormState(setAdminRole, {});
  const formRef = useKeepTyping(state);

  return (
    <div className="grid gap-4">
      {state.error && <p role="alert" className="border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-800">{state.error}</p>}
      {state.ok && <p className="border border-emerald-300 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">{state.ok}</p>}

      {people.map((person) => (
        <article key={person.id} className="membership-card flex flex-wrap items-center justify-between gap-4 p-5">
          <div className="min-w-0 flex-1">
            <h3 className="font-bold text-[#273d33]">{person.name}</h3>
            <p className="break-words text-xs text-stone-500">
              {person.email}
              {!person.isCommittee && ' · not on the Managing Committee'}
            </p>
          </div>
          <span className={person.role === 'ADMIN'
            ? 'rounded-full bg-[#273d33] px-3 py-1 text-xs font-bold text-white'
            : 'rounded-full bg-stone-200 px-3 py-1 text-xs font-bold text-stone-700'}>
            {person.role === 'ADMIN' ? 'Admin' : 'Committee'}
          </span>
          <form ref={formRef} action={action}>
            <input type="hidden" name="userId" value={person.id} />
            <input type="hidden" name="role" value={person.role === 'ADMIN' ? 'COMMITTEE' : 'ADMIN'} />
            <Button label={person.role === 'ADMIN' ? 'Remove admin rights' : 'Make admin'} />
          </form>
        </article>
      ))}
    </div>
  );
}
