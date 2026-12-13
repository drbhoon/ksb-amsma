'use client';

import { useEffect, useRef, useState } from 'react';
import { useFormState, useFormStatus } from 'react-dom';
import { updateCommitteeMember, type CommitteeFormState } from '@/app/(portal)/portal/admin/committee/actions';
import { useKeepTyping } from '@/components/useKeepTyping';

type Member = {
  id: string;
  name: string;
  role: string;
  title: string;
  email: string;
  displayOrder: number;
  showOnWebsite: boolean;
  photoUrl: string | null;
};

function SaveButton() {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending} className="rounded-full bg-[#273d33] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#365447] disabled:opacity-60">
      {pending ? 'Saving…' : 'Save'}
    </button>
  );
}

export function CommitteeMemberForm({ member, roles }: { member: Member; roles: { value: string; label: string }[] }) {
  const [state, action] = useFormState<CommitteeFormState, FormData>(updateCommitteeMember, {});
  const formRef = useKeepTyping(state);

  // Clear only the file input after a successful save: the text fields hold
  // the saved values and should stay, but leaving a chosen file in place
  // invites uploading the same photograph twice.
  const [fileKey, setFileKey] = useState(0);
  const handled = useRef<unknown>(null);
  useEffect(() => {
    if (state.ok && handled.current !== state) {
      handled.current = state;
      setFileKey((key) => key + 1);
    }
  }, [state]);

  const errors = state.fieldErrors || {};
  const inputClass = 'w-full border border-stone-300 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#c9ad84]';

  return (
    <form ref={formRef} action={action} className="membership-card p-5">
      <input type="hidden" name="id" value={member.id} />

      <div className="flex flex-wrap items-start gap-5">
        {member.photoUrl ? (
          <img src={member.photoUrl} alt="" width={96} height={96} className="h-24 w-24 flex-none rounded-full object-cover" />
        ) : (
          <span className="flex h-24 w-24 flex-none items-center justify-center rounded-full bg-[#e9e0cf] text-xl font-bold text-[#273d33]">
            {member.name.replace(/[^A-Za-z ]/g, '').trim().split(/\s+/).slice(0, 2).map((w) => w[0]).join('')}
          </span>
        )}

        <div className="grid min-w-[16rem] flex-1 gap-3 sm:grid-cols-2">
          <label className="sm:col-span-2 text-sm">
            <span className="font-bold text-[#273d33]">Name, as it appears on the website</span>
            <input name="name" defaultValue={member.name} maxLength={120} className={`mt-1 ${inputClass}`} />
            {errors.name && <span className="mt-1 block text-xs font-bold text-red-700">{errors.name}</span>}
          </label>

          <label className="text-sm">
            <span className="font-bold text-[#273d33]">Office</span>
            <select name="role" defaultValue={member.role} className={`mt-1 ${inputClass}`}>
              {roles.map((role) => <option key={role.value} value={role.value}>{role.label}</option>)}
            </select>
          </label>

          <label className="text-sm">
            <span className="font-bold text-[#273d33]">Position on the page</span>
            <input name="displayOrder" type="number" min={1} max={999} defaultValue={member.displayOrder} className={`mt-1 ${inputClass}`} />
            {errors.displayOrder && <span className="mt-1 block text-xs font-bold text-red-700">{errors.displayOrder}</span>}
          </label>

          <label className="sm:col-span-2 text-sm">
            <span className="font-bold text-[#273d33]">Organisation or honours <span className="font-normal text-stone-500">(shown under the office)</span></span>
            <input name="title" defaultValue={member.title} maxLength={160} className={`mt-1 ${inputClass}`} />
          </label>

          <label className="sm:col-span-2 text-sm">
            <span className="font-bold text-[#273d33]">Replace the photograph <span className="font-normal text-stone-500">(optional — JPEG, PNG or WebP, square looks best)</span></span>
            <input key={fileKey} name="photo" type="file" accept="image/jpeg,image/png,image/webp" className={`mt-1 ${inputClass}`} />
            {errors.photo && <span className="mt-1 block text-xs font-bold text-red-700">{errors.photo}</span>}
          </label>

          <label className="sm:col-span-2 flex items-center gap-2 text-sm">
            <input name="showOnWebsite" type="checkbox" defaultChecked={member.showOnWebsite} className="h-4 w-4" />
            <span>Show on the public committee page</span>
          </label>

          <p className="sm:col-span-2 text-xs text-stone-500">
            Sign-in address: <strong>{member.email}</strong>. This is their identity for committee review links and cannot be changed here.
          </p>
        </div>
      </div>

      {state.error && <p role="alert" className="mt-4 border border-red-300 bg-red-50 px-4 py-2 text-sm font-bold text-red-800">{state.error}</p>}
      {state.ok && <p role="status" className="mt-4 border border-emerald-300 bg-emerald-50 px-4 py-2 text-sm font-bold text-emerald-800">{state.ok}</p>}

      <div className="mt-4 flex justify-end"><SaveButton /></div>
    </form>
  );
}
