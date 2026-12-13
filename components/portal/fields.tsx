'use client';

import { useState } from 'react';

const INPUT =
  'border border-stone-300 bg-white px-4 py-3 focus:outline-none focus:ring-2 focus:ring-[#c9ad84]';

/**
 * How many characters the SERVER will see.
 *
 * A browser counts a line break in a textarea as one character for
 * `maxLength`, but sends it as CRLF - two characters - when the form is
 * submitted. So text that the box accepted as 795 characters arrived as 812
 * and was rejected, after the typing was done, with "Keep the summary below
 * 800 characters". Counting the way the server counts is the whole fix: the
 * limit is now reached at the same moment on both sides.
 */
export function submittedLength(value: string): number {
  return value.replace(/\r\n|\r|\n/g, '\r\n').length;
}

export function Label({ children, optional }: { children: React.ReactNode; optional?: boolean }) {
  return (
    <span className="text-sm font-bold text-[#273d33]">
      {children}
      {optional && <span className="font-normal text-stone-500"> (optional)</span>}
    </span>
  );
}

/**
 * A text box that shows how much room is left and refuses to go past it.
 *
 * It is controlled, which also fixes the second half of the same complaint:
 * React clears an uncontrolled form once a server action returns, so every
 * rejected submission used to wipe everything that had been typed. Holding
 * the value in state means a rejection leaves the work on screen.
 */
export function CountedTextarea({
  name, limit, rows = 3, label, optional, defaultValue = '', hint, required, minLength,
}: {
  name: string; limit: number; rows?: number; label: string;
  optional?: boolean; defaultValue?: string; hint?: string;
  required?: boolean; minLength?: number;
}) {
  const [value, setValue] = useState(defaultValue);
  const used = submittedLength(value);
  const left = limit - used;
  const near = left <= Math.max(20, Math.round(limit * 0.1));

  return (
    <label className="grid gap-2">
      <span className="flex items-baseline justify-between gap-3">
        <Label optional={optional}>{label}</Label>
        <span
          aria-live="polite"
          className={`text-xs tabular-nums ${near ? 'font-bold text-[#96501f]' : 'text-stone-500'}`}
        >
          {left >= 0 ? `${left} characters left` : `${-left} too many`}
        </span>
      </span>
      <textarea
        name={name}
        rows={rows}
        required={required}
        minLength={minLength}
        value={value}
        onChange={(event) => {
          const next = event.target.value;
          // Trim to the limit as the server counts it, so a paste that is too
          // long is cut here rather than rejected after the Upload button.
          if (submittedLength(next) <= limit) { setValue(next); return; }
          let cut = next;
          while (cut.length > 0 && submittedLength(cut) > limit) cut = cut.slice(0, -1);
          setValue(cut);
        }}
        className={INPUT}
      />
      {hint && <span className="text-xs text-stone-500">{hint}</span>}
    </label>
  );
}

/** Controlled single-line field, so a rejected submission keeps what was typed. */
export function CountedInput({
  name, label, optional, required, minLength, maxLength, type = 'text',
  defaultValue = '', placeholder, hint,
}: {
  name: string; label: string; optional?: boolean; required?: boolean;
  minLength?: number; maxLength?: number; type?: string;
  defaultValue?: string; placeholder?: string; hint?: string;
}) {
  const [value, setValue] = useState(defaultValue);
  return (
    <label className="grid gap-2">
      <Label optional={optional}>{label}</Label>
      <input
        name={name} type={type} required={required} minLength={minLength} maxLength={maxLength}
        placeholder={placeholder} value={value}
        onChange={(event) => setValue(event.target.value)} className={INPUT}
      />
      {hint && <span className="text-xs text-stone-500">{hint}</span>}
    </label>
  );
}
