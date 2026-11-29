/**
 * Prefix internal paths with Astro's configured BASE_URL so links and assets
 * resolve identically on localhost, custom domains, and GitHub Pages subpaths.
 */
export function withBase(path: string): string {
  if (!path) return import.meta.env.BASE_URL || '/';
  if (/^(https?:|mailto:|tel:|#)/i.test(path)) return path;

  const base = (import.meta.env.BASE_URL || '/').replace(/\/+$/, '');
  const cleanPath = path.startsWith('/') ? path : `/${path}`;
  return base ? `${base}${cleanPath}` : cleanPath;
}
