'use client';

import { useEffect, useRef } from 'react';

/**
 * Keep what somebody typed when the server rejects the form.
 *
 * React 19 clears an uncontrolled <form action={…}> once the action returns.
 * That is wanted after a successful save - it stops a second click sending
 * the same thing twice - but after a validation error it throws the person's
 * work away. Somebody writing a considered forum post who mistyped the title
 * lost the whole post.
 *
 * So the values are snapshotted as the form is submitted and written back
 * afterwards if the answer was an error. Only then: on success the form is
 * left cleared, as before.
 *
 * File inputs are deliberately not restored - a browser will not let a page
 * set one, and the upload forms tell the person to choose the file again.
 */
export function useKeepTyping(state: { error?: string; ok?: string }) {
  const formRef = useRef<HTMLFormElement>(null);
  const typed = useRef<Array<[string, string | boolean]>>([]);
  const lastSeen = useRef<unknown>(state);

  useEffect(() => {
    const form = formRef.current;
    if (!form) return;
    const capture = () => {
      typed.current = [];
      for (const element of Array.from(form.elements)) {
        const field = element as HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement;
        if (!field.name || field.name.startsWith('$')) continue;
        if (field instanceof HTMLInputElement) {
          if (field.type === 'file') continue;
          if (field.type === 'checkbox' || field.type === 'radio') {
            typed.current.push([field.name, field.checked]);
            continue;
          }
        }
        typed.current.push([field.name, field.value]);
      }
    };
    // Capture on the way down, before React takes the submission over.
    form.addEventListener('submit', capture, true);
    return () => form.removeEventListener('submit', capture, true);
  }, []);

  useEffect(() => {
    if (lastSeen.current === state) return;
    lastSeen.current = state;
    const form = formRef.current;
    if (!form || !state.error || typed.current.length === 0) return;

    const restore = () => {
      for (const [name, value] of typed.current) {
        const field = form.elements.namedItem(name);
        if (!field || field instanceof RadioNodeList) continue;
        if (field instanceof HTMLInputElement && (field.type === 'checkbox' || field.type === 'radio')) {
          field.checked = Boolean(value);
        } else if (
          field instanceof HTMLInputElement ||
          field instanceof HTMLTextAreaElement ||
          field instanceof HTMLSelectElement
        ) {
          field.value = String(value);
        }
      }
    };

    // React schedules its reset itself, and it lands after this effect, so a
    // single write here is simply overwritten. Writing again on the next
    // frame puts the person's text back after the reset has happened. Doing
    // both is harmless: the second write sets the same values as the first.
    restore();
    const frame = requestAnimationFrame(restore);
    const timer = setTimeout(restore, 60);
    return () => { cancelAnimationFrame(frame); clearTimeout(timer); };
  }, [state]);

  return formRef;
}
