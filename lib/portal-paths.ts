/**
 * Where the member door is allowed to send someone after they sign in.
 *
 * This list used to be written out three times - in the login page, in the
 * challenge, and in the verify route - and each time a new members' page was
 * added, one of the three was forgotten and the person was dumped somewhere
 * else. It is now in one place.
 */
export function memberDoorAllows(path: string): boolean {
  if (path.startsWith('/forum')) return path !== '/forum/login';
  if (path.startsWith('/blog')) return true; // signing in to leave a comment
  return path === '/account' || path === '/resources' || path.startsWith('/portal/submit');
}

/**
 * The same, for a registered visitor, who has neither the library nor the
 * members' forum. Without this a visitor who signed in from a discussion or
 * a blog post was dropped on their account page, having lost their place.
 */
export function visitorDoorAllows(path: string): boolean {
  if (path === '/forum' || path.startsWith('/forum/public')) return true;
  if (path.startsWith('/blog')) return true;
  return path === '/account';
}
