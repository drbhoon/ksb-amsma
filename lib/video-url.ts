/**
 * Accept a YouTube or Vimeo link, and nothing else.
 *
 * A video is linked, never uploaded: a 50 MB file in Postgres is about ten
 * times a typical PDF and would not stream - the whole file would download
 * before it played. Restricting the host means the page embeds a known
 * player rather than whatever a pasted URL points at.
 *
 * Shared by Resources and Awards so the rule cannot drift between them.
 */
export function parseHostedVideoUrl(raw: string): { ok: true; url: string } | { ok: false; error: string } {
  const value = raw.trim();
  if (!value) return { ok: false, error: 'Paste the YouTube or Vimeo link for this video.' };
  let parsed: URL;
  try { parsed = new URL(/^https?:\/\//i.test(value) ? value : `https://${value}`); }
  catch { return { ok: false, error: 'That does not look like a web link. Copy the address from the video page.' }; }

  const host = parsed.hostname.replace(/^www\./, '').toLowerCase();
  const allowed = ['youtube.com', 'youtu.be', 'm.youtube.com', 'vimeo.com', 'player.vimeo.com'];
  if (!allowed.includes(host)) {
    return { ok: false, error: 'Only YouTube and Vimeo links are accepted. Upload the video there first, then paste the link here.' };
  }
  return { ok: true, url: parsed.toString() };
}
