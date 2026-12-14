/**
 * Resolves static public asset URLs safely across root hosting (`/`),
 * Hostinger subdirectories (`/kazan/`), and local Vite dev (`localhost:5173`).
 */
export function assetUrl(path: string): string {
  const base = import.meta.env.BASE_URL || './';
  const normalizedBase = base.endsWith('/') ? base : `${base}/`;
  const cleanPath = path.replace(/^\/+/, '');
  return `${normalizedBase}${cleanPath}`;
}
