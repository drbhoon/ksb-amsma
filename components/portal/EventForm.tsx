'use client';

import { useEffect, useRef, useState } from 'react';

import { useFormState, useFormStatus } from 'react-dom';
import { createEvent } from '@/app/(portal)/portal/admin/events/actions';
import { CountedInput, CountedTextarea } from './fields';
import { useKeepTyping } from '@/components/useKeepTyping';

function SaveButton({ held }: { held: boolean }) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending} className="btn-primary disabled:opacity-50">
      {pending ? 'Saving…' : held ? 'Send for approval' : 'Publish event'}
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

export function EventForm({ held = false }: { held?: boolean } = {}) {
  const [state, action] = useFormState(createEvent, {});
  const formRef = useKeepTyping(state);
  const formKey = useResetOnSuccess(state);
  const field = 'border border-stone-300 bg-white px-4 py-3 focus:outline-none focus:ring-2 focus:ring-[#c9ad84]';
  const label = 'text-sm font-bold text-[#273d33]';

  return (
    <form key={formKey} ref={formRef} action={action} className="membership-card grid gap-5 p-5 sm:p-7">
      <div>
        <p className="membership-kicker !text-[#96501f]">New event</p>
        <h2 className="mt-2 text-2xl font-bold text-[#273d33]">Announce a meet</h2>
        <p className="mt-2 text-sm leading-relaxed text-stone-600">
          {held
            ? 'Once the Secretariat releases it, it appears on the public Events page under Upcoming or Past by its dates.'
            : 'It appears on the public Events page immediately, under Upcoming or Past by its dates.'}
        </p>
      </div>

      {state.error && <p role="alert" className="border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-800">{state.error}</p>}
      {state.ok && <p className="border border-emerald-300 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">{state.ok}</p>}

      <CountedInput name="title" label="Name of the event" required minLength={3} maxLength={160} placeholder="First Annual General Meeting" />

      <div className="grid gap-5 sm:grid-cols-2">
        <label className="grid gap-2">
          <span className={label}>Starts</span>
          <input name="startDate" type="date" required className={field} />
        </label>
        <label className="grid gap-2">
          <span className={label}>Ends <span className="font-normal text-stone-500">(optional)</span></span>
          <input name="endDate" type="date" className={field} />
          <span className="text-xs text-stone-500">Leave blank for a single-day event.</span>
        </label>
      </div>

      <CountedInput name="location" label="Venue" required maxLength={200} placeholder="Hotel Sahara Star, Mumbai" />

      <CountedTextarea name="summary" label="Summary" required limit={400} rows={2} hint="One or two lines shown on the Events listing." />

      <CountedTextarea name="description" label="Details of the event" required limit={6000} rows={7} hint="Agenda, who should attend, how to register, contact for queries." />

      <label className="grid gap-2">
        <span className={label}>Event brochure <span className="font-normal text-stone-500">(optional)</span></span>
        <input name="brochure" type="file" accept="application/pdf,.pdf" className="border border-dashed border-stone-400 bg-white px-4 py-5 text-sm file:mr-4 file:rounded-full file:border-0 file:bg-[#273d33] file:px-4 file:py-2 file:font-bold file:text-white" />
        <span className="text-xs text-stone-500">PDF only. Maximum 15 MB.</span>
      </label>

      <div><SaveButton held={held} /></div>
    </form>
  );
}
