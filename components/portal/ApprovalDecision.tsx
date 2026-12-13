'use client';

import { useState } from 'react';

/**
 * Approve or reject, with an optional note back to the person who sent it.
 *
 * Rejecting asks for a reason before it will go through: "not accepted"
 * with no word of why is the kind of thing that makes people stop
 * contributing.
 */
export function ApprovalDecision({
  kind, id, title, approveAction, rejectAction,
}: {
  kind: string; id: string; title: string;
  approveAction: (data: FormData) => Promise<void>;
  rejectAction: (data: FormData) => Promise<void>;
}) {
  const [rejecting, setRejecting] = useState(false);
  const [note, setNote] = useState('');

  if (rejecting) {
    return (
      <form action={rejectAction} className="mt-4 grid gap-3 border-t border-stone-200 pt-4">
        <input type="hidden" name="kind" value={kind} />
        <input type="hidden" name="id" value={id} />
        <label className="grid gap-2">
          <span className="text-sm font-bold text-[#273d33]">Why is “{title}” not accepted?</span>
          <textarea
            name="note" rows={2} required minLength={5} maxLength={500} value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="The person who sent it will see this."
            className="border border-stone-300 bg-white px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#c9ad84]"
          />
        </label>
        <div className="flex flex-wrap gap-4 text-sm font-bold">
          <button type="submit" className="text-red-700 hover:underline" disabled={note.trim().length < 5}>
            Confirm rejection
          </button>
          <button type="button" className="text-stone-600 hover:underline" onClick={() => setRejecting(false)}>
            Cancel
          </button>
        </div>
      </form>
    );
  }

  return (
    <div className="mt-4 flex flex-wrap items-center gap-4 border-t border-stone-200 pt-4 text-sm font-bold">
      <form action={approveAction}>
        <input type="hidden" name="kind" value={kind} />
        <input type="hidden" name="id" value={id} />
        <button type="submit" className="rounded-full bg-[#273d33] px-5 py-2 text-white hover:bg-[#365447]">
          Approve and publish
        </button>
      </form>
      <button type="button" className="text-red-700 hover:underline" onClick={() => setRejecting(true)}>
        Reject
      </button>
    </div>
  );
}
