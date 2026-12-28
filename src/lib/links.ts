/** Turns a link to another page's file, such as "./backend.md#data", into its address. */
export function resolveHref(file: string, href: string): string {
  const match = /^(?![a-z][a-z\d+.-]*:|\/|#)([^#]+\.md)(#.*)?$/i.exec(href);
  if (!match) return href;
  // The host is only there so URL can work out "../".
  const { pathname } = new URL(match[1] ?? '', `http://docs/${file}`);
  return `${pathname.replace(/\.md$/, '').replace(/\/index$/, '') || '/'}${match[2] ?? ''}`;
}

/** Where to go after signing in. Only addresses on this site are allowed. */
export const safeNext = (next: string | undefined) =>
  next && /^\/(?![/\\])/.test(next) ? next : '/';
