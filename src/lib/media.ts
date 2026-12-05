const BACKEND_ORIGIN = (
  process.env.NEXT_PUBLIC_API_URL?.replace(/\/api(\/v1)?\/?$/, '') ||
  'https://sak.yetzo.com'
).replace(/\/$/, '');

const LOCAL_CATEGORY_FALLBACKS: Array<[string, string]> = [
  ['ac', '/images/ac-service.jpg'],
  ['cool', '/images/ac-service.jpg'],
  ['appliance', '/images/ac-service.jpg'],
  ['clean', '/images/cleaning.jpg'],
  ['maid', '/images/cleaning.jpg'],
  ['cook', '/images/cleaning.jpg'],
  ['pest', '/images/cleaning.jpg'],
  ['paint', '/images/cleaning.jpg'],
  ['plumb', '/images/plumbing.jpg'],
  ['water', '/images/plumbing.jpg'],
  ['electr', '/images/electrical.jpg'],
  ['carpen', '/images/electrical.jpg'],
  ['vehicle', '/images/mechanic.jpg'],
  ['car', '/images/mechanic.jpg'],
  ['bike', '/images/mechanic.jpg'],
  ['mov', '/images/mechanic.jpg'],
];

export function getLocalFallbackImage(hint?: string | null): string {
  const key = (hint || '').toLowerCase();
  for (const [needle, path] of LOCAL_CATEGORY_FALLBACKS) {
    if (key.includes(needle)) return path;
  }
  return '/images/cleaning.jpg';
}

/**
 * Normalizes API image URLs so relative paths (/media/..., catalog/..., /assets/images/...)
 * and http:// URLs always resolve cleanly in both SSR and browser views.
 */
export function resolveMediaUrl(raw?: string | null, fallback?: string | null): string {
  const normalizeSingle = (input?: string | null): string | null => {
    if (!input) return null;
    const val = String(input).trim();
    if (!val || val === 'null' || val === 'undefined') return null;

    if (val.startsWith('/assets/images/')) {
      return '/images/' + val.slice('/assets/images/'.length);
    }
    if (val.startsWith('/images/')) {
      return val;
    }
    if (val.startsWith('http://') || val.startsWith('https://')) {
      return val.replace(/^http:\/\/sak\.yetzo\.com/i, 'https://sak.yetzo.com');
    }
    if (val.startsWith('/media/')) {
      return `${BACKEND_ORIGIN}${val}`;
    }
    if (val.startsWith('media/')) {
      return `${BACKEND_ORIGIN}/${val}`;
    }
    if (val.startsWith('catalog/')) {
      return `${BACKEND_ORIGIN}/media/${val}`;
    }
    if (val.startsWith('/')) {
      return `${BACKEND_ORIGIN}${val}`;
    }
    return `${BACKEND_ORIGIN}/media/${val}`;
  };

  return normalizeSingle(raw) || normalizeSingle(fallback) || '/images/cleaning.jpg';
}
