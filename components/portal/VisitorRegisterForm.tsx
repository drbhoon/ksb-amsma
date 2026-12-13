'use client';

import { FormEvent, useState } from 'react';
import { PROFESSIONS } from '@/lib/professions';
import { submittedLength } from './fields';

const FIELD = 'w-full border border-stone-300 bg-white px-4 py-3 outline-none focus:border-[#96501f] focus:ring-2 focus:ring-[#c9ad84]/40';
const LABEL = 'mb-2 block text-sm font-semibold text-[#273d33]';
const INTEREST_LIMIT = 400;

export function VisitorRegisterForm() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [profession, setProfession] = useState('');
  const [organisation, setOrganisation] = useState('');
  const [interest, setInterest] = useState('');

  const [code, setCode] = useState('');
  const [sent, setSent] = useState(false);
  const [known, setKnown] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const interestLeft = INTEREST_LIMIT - submittedLength(interest);

  async function register(event?: FormEvent) {
    event?.preventDefault();
    setBusy(true);
    setError('');
    const response = await fetch('/api/portal/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email, profession, organisation: organisation || undefined, interest: interest || undefined }),
    });
    const data = await response.json();
    setBusy(false);
    if (!response.ok) { setError(data.error || 'Registration could not be completed.'); return; }
    setKnown(Boolean(data.alreadyRegistered));
    setMessage(data.message);
    setSent(true);
  }

  async function verify(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError('');
    const response = await fetch('/api/portal/auth/verify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, code }),
    });
    const data = await response.json();
    setBusy(false);
    if (!response.ok) { setError(data.error || 'The code could not be verified.'); return; }
    window.location.assign(data.next);
  }

  if (sent) {
    return (
      <form onSubmit={verify} className="space-y-5">
        <p className="border border-[#c9ad84] bg-[#f8f2e7] p-3 text-sm text-[#273d33]">{message}</p>
        {known && (
          <p className="border border-stone-300 bg-white p-3 text-sm text-stone-700">
            This address is already on our records, so the code simply signs you in.
          </p>
        )}
        <div>
          <label htmlFor="register-code" className={LABEL}>Six-digit code</label>
          <input
            id="register-code" inputMode="numeric" pattern="[0-9]{6}" maxLength={6} required
            autoComplete="one-time-code" value={code}
            onChange={(event) => setCode(event.target.value.replace(/\D/g, ''))}
            className={`${FIELD} text-center text-2xl font-bold tracking-[.3em]`}
          />
        </div>
        {error && <p role="alert" className="border border-red-300 bg-red-50 p-3 text-sm text-red-800">{error}</p>}
        <button type="submit" disabled={busy || code.length !== 6} className="btn-primary w-full justify-center disabled:cursor-wait disabled:opacity-60">
          {busy ? 'Checking…' : 'Confirm and sign in'}
        </button>
        <div className="flex flex-wrap justify-between gap-3 text-sm">
          <button type="button" className="font-semibold text-[#96501f] hover:underline"
            onClick={() => { setSent(false); setCode(''); setError(''); setMessage(''); }}>
            Change my details
          </button>
          <button type="button" disabled={busy} className="font-semibold text-[#96501f] hover:underline disabled:opacity-50"
            onClick={() => register()}>
            Send a new code
          </button>
        </div>
      </form>
    );
  }

  return (
    <form onSubmit={register} className="space-y-5">
      <div>
        <label htmlFor="register-name" className={LABEL}>Your name</label>
        <input id="register-name" required minLength={2} maxLength={120} autoComplete="name"
          value={name} onChange={(e) => setName(e.target.value)} className={FIELD} />
      </div>

      <div>
        <label htmlFor="register-profession" className={LABEL}>Profession</label>
        <select id="register-profession" required value={profession}
          onChange={(e) => setProfession(e.target.value)} className={FIELD}>
          <option value="" disabled>Choose one…</option>
          {PROFESSIONS.map((item) => <option key={item} value={item}>{item}</option>)}
        </select>
      </div>

      <div>
        <label htmlFor="register-org" className={LABEL}>
          Organisation <span className="font-normal text-stone-500">(optional)</span>
        </label>
        <input id="register-org" maxLength={180} autoComplete="organization"
          value={organisation} onChange={(e) => setOrganisation(e.target.value)} className={FIELD} />
      </div>

      <div>
        <div className="flex items-baseline justify-between gap-3">
          <label htmlFor="register-interest" className={LABEL}>
            Your interest in AMSMA <span className="font-normal text-stone-500">(optional)</span>
          </label>
          <span aria-live="polite" className={`mb-2 text-xs tabular-nums ${interestLeft <= 40 ? 'font-bold text-[#96501f]' : 'text-stone-500'}`}>
            {interestLeft} characters left
          </span>
        </div>
        <textarea id="register-interest" rows={3} value={interest}
          onChange={(e) => {
            let next = e.target.value;
            while (next.length > 0 && submittedLength(next) > INTEREST_LIMIT) next = next.slice(0, -1);
            setInterest(next);
          }}
          className={FIELD} />
      </div>

      <div>
        <label htmlFor="register-email" className={LABEL}>Email address</label>
        <input id="register-email" type="email" required maxLength={254} autoComplete="email"
          value={email} onChange={(e) => setEmail(e.target.value)} className={FIELD} />
        <p className="mt-2 text-xs text-stone-500">
          A six-digit code is sent here to confirm the address. There is no password to remember,
          and one sign-in lasts a month.
        </p>
      </div>

      {error && <p role="alert" className="border border-red-300 bg-red-50 p-3 text-sm text-red-800">{error}</p>}

      <button type="submit" disabled={busy} className="btn-primary w-full justify-center disabled:cursor-wait disabled:opacity-60">
        {busy ? 'Sending…' : 'Register and send my code'}
      </button>
    </form>
  );
}
