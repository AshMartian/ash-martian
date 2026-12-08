export type SiteRoute = { name: 'home' } | { name: 'journal' } | { name: 'project'; slug: string };

function decodeSlug(value: string): string {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}

export function parseRoute(pathname: string): SiteRoute {
  const path = pathname.length > 1 && pathname.endsWith('/') ? pathname.slice(0, -1) : pathname;
  if (path === '/projects') return { name: 'journal' };
  if (path.startsWith('/projects/')) {
    return { name: 'project', slug: decodeSlug(path.slice('/projects/'.length)) };
  }
  return { name: 'home' };
}
