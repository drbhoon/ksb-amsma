/**
 * Read a text field exactly as the person typed it.
 *
 * A browser sends every line break in a textarea as CRLF, whatever was
 * actually typed. Counting those two characters against a limit that the box
 * enforced in single characters rejected text that looked well inside the
 * limit - the complaint was a summary bounced for being over 800 characters
 * when the box had stopped accepting input at 800. Normalising here means the
 * stored text has plain line breaks and the server's count can never exceed
 * the count the person watched while typing.
 */
export function formText(value: FormDataEntryValue | null): string {
  return String(value ?? '').replace(/\r\n|\r/g, '\n').trim();
}
