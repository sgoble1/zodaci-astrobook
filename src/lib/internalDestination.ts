/** Return links stay on this application, never an external or malformed URL. */
export function internalDestination(value: string | null | undefined, fallback = '/dashboard'): string {
  // eslint-disable-next-line no-control-regex -- control characters are rejected on purpose
  if (!value || !value.startsWith('/') || value.startsWith('//') || /[\\\u0000-\u0020]/.test(value)) return fallback;
  try {
    const decoded = decodeURIComponent(value);
    // eslint-disable-next-line no-control-regex -- control characters are rejected on purpose
    if (decoded.startsWith('//') || /[\\\u0000-\u0020]/.test(decoded)) return fallback;
    const url = new URL(value, 'https://zodaci.invalid');
    return url.origin === 'https://zodaci.invalid' ? `${url.pathname}${url.search}${url.hash}` : fallback;
  } catch { return fallback; }
}