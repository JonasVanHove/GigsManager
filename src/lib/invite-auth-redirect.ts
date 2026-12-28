export function getInviteAuthAccountUrl(token: string, code: string): string {
  const returnTo = token
    ? `/join?token=${encodeURIComponent(token)}`
    : `/join?code=${encodeURIComponent(code)}`;
  return `/?auth=1&next=${encodeURIComponent(returnTo)}`;
}

export function getAuthSignupEmailRedirect(returnTo: string, origin: string): string {
  const safeReturnTo =
    returnTo.startsWith("/") && !returnTo.startsWith("//") ? returnTo : "/app";
  return new URL(safeReturnTo, origin).toString();
}
