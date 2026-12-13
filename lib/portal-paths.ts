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
  return path === '/account' || path === '/resources' || path.startsWith('/portal/submit');
}
