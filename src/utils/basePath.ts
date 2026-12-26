/**
 * Normalizes a Vite base path so it always starts and ends with "/".
 * Examples:
 *   "" | "/"        -> "/"
 *   "votesphere"    -> "/votesphere/"
 *   "/votesphere"   -> "/votesphere/"
 *   "/votesphere/"  -> "/votesphere/"
 */
export function normalizeBasePath(rawBase?: string): string {
  const trimmed = (rawBase ?? '').trim();
  if (!trimmed || trimmed === '/') {
    return '/';
  }
  const withLeading = trimmed.startsWith('/') ? trimmed : `/${trimmed}`;
  return withLeading.endsWith('/') ? withLeading : `${withLeading}/`;
}
