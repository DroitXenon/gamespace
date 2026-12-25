/** Whether this is the one account that may open games. Unset means nobody may. */
export function isHostEmail(email: string | undefined, expected: string | undefined) {
  const wanted = expected?.trim().toLowerCase();
  return Boolean(wanted) && email?.trim().toLowerCase() === wanted;
}
