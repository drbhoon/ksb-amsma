'use client';

import { useFormState, useFormStatus } from 'react-dom';
import { addMember } from '@/app/(portal)/portal/admin/members/actions';
import { useKeepTyping } from '@/components/useKeepTyping';

function SubmitButton() { const { pending } = useFormStatus(); return <button type="submit" disabled={pending} className="btn-primary disabled:opacity-50">{pending ? 'Adding…' : 'Add approved member'}</button>; }

export function MemberAdminForm() {
  const [state, action] = useFormState(addMember, {});
  const formRef = useKeepTyping(state);
  const today = new Date(); const nextYear = new Date(today); nextYear.setFullYear(nextYear.getFullYear() + 1);
  const dateValue = (date: Date) => date.toISOString().slice(0, 10);
  const inputClass = 'border border-stone-300 bg-white px-4 py-3 focus:outline-none focus:ring-2 focus:ring-[#c9ad84]';
  const errors = state.fieldErrors || {};
  const errorFor = (name: string) => errors[name];
  // This used to be a collapsed <details>. A control that is present but
  // hidden reads as a missing feature, so it is simply open.
  return <section className="membership-card mt-6 p-5 sm:p-7"><h3 className="text-lg font-bold text-[#273d33]">Add an approved member</h3>
    <form ref={formRef} action={action} className="mt-6 grid gap-5 md:grid-cols-2">
      {state.error && <div role="alert" className="border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-800 md:col-span-2">
        <p className="font-bold">{state.error}</p>
        {Object.keys(errors).length > 0 && <ul className="mt-2 list-disc space-y-1 pl-5">{Object.entries(errors).map(([field, message]) => <li key={field}>{message}</li>)}</ul>}
      </div>}
      {state.ok && <p className="border border-emerald-300 bg-emerald-50 px-4 py-3 text-sm text-emerald-800 md:col-span-2">{state.ok}</p>}
      <Field label="Organisation" error={errorFor('organizationName')}><input name="organizationName" required maxLength={180} className={inputClass} /></Field>
      <Field label="Contact name" error={errorFor('contactName')}><input name="contactName" required maxLength={120} className={inputClass} /></Field>
      <Field label="Email" error={errorFor('email')}><input name="email" type="email" required maxLength={254} className={inputClass} /></Field>
      <Field label="Phone" error={errorFor('phone')}><input name="phone" type="tel" required maxLength={30} className={inputClass} /></Field>
      <Field label="Membership category" error={errorFor('tier')}><select name="tier" className={inputClass}><option value="ORDINARY_REGULAR">Ordinary Member</option><option value="ORDINARY_LARGE">Ordinary Member (Large Capacity)</option><option value="INSTITUTIONAL">Institutional / Educational Member</option><option value="ASSOCIATE">Associate Member</option></select></Field>
      <Field label="Crushing capacity MT/month" optional error={errorFor('crushingCapacityMtMonth')}><input name="crushingCapacityMtMonth" type="number" min={1} className={inputClass} /></Field>
      <Field label="Complete address" error={errorFor('address')}><input name="address" required maxLength={300} className={inputClass} /></Field>
      <Field label="City" error={errorFor('city')}><input name="city" required maxLength={100} className={inputClass} /></Field>
      <Field label="State" error={errorFor('state')}><input name="state" required maxLength={100} className={inputClass} /></Field>
      <Field label="PAN" error={errorFor('pan')}><input name="pan" required maxLength={20} className={inputClass} /></Field>
      <Field label="GST number" optional error={errorFor('gstNumber')}><input name="gstNumber" maxLength={30} className={inputClass} /></Field><div className="hidden md:block" />
      <Field label="Admission date" error={errorFor('admittedAt')}><input name="admittedAt" type="date" required defaultValue={dateValue(today)} className={inputClass} /></Field>
      <Field label="Expiry date" error={errorFor('expiresAt')}><input name="expiresAt" type="date" required defaultValue={dateValue(nextYear)} className={inputClass} /></Field>
      <div className="md:col-span-2"><SubmitButton /></div>
    </form></section>;
}

function Field({ label, optional, error, children }: { label: string; optional?: boolean; error?: string; children: React.ReactNode }) {
  return <label className="grid gap-2">
    <span className="text-sm font-bold text-[#273d33]">{label}{optional && <span className="font-normal text-stone-500"> (optional)</span>}</span>
    {children}
    {error && <span className="text-sm font-semibold text-red-700">{error}</span>}
  </label>;
}
