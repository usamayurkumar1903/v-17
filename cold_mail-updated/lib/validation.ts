// ─── URL Validation Utilities ────────────────────────────────────────────────

/**
 * Validates that a string is a proper absolute URL (http/https).
 */
export function isValidUrl(value: string): boolean {
  try {
    const url = new URL(value.trim());
    return url.protocol === 'http:' || url.protocol === 'https:';
  } catch {
    return false;
  }
}

/**
 * Cleans and normalises LinkedIn URLs from various paste formats:
 *
 * 1. Safety/redirect wrappers:
 *    https://www.linkedin.com/safety/go/?url=https%3A%2F%2Fwww.linkedin.com%2Fin%2Fjohndoe
 *    → https://www.linkedin.com/in/johndoe
 *
 * 2. Contact-info overlay suffix:
 *    https://linkedin.com/in/johndoe/overlay/contact-info/
 *    → https://linkedin.com/in/johndoe
 *
 * 3. Trailing slashes stripped so the validation regex matches cleanly.
 */
export function cleanLinkedInUrl(url: string): string {
  let cleaned = url.trim();

  // Case 1: safety redirect — extract the real URL from the ?url= query param
  try {
    const parsed = new URL(cleaned);
    if (parsed.pathname.includes('/safety/go')) {
      const inner = parsed.searchParams.get('url');
      if (inner) {
        cleaned = decodeURIComponent(inner).trim();
      }
    }
  } catch {
    // not a valid URL yet — proceed with string cleaning below
  }

  // Case 2: strip /overlay/contact-info and any trailing path segments after the handle
  // Keep only up to: scheme://[www.]linkedin.com/(in|pub)/handle
  const profileMatch = cleaned.match(
    /^(https?:\/\/(?:www\.)?linkedin\.com\/(?:in|pub)\/[a-zA-Z0-9\-_%]+)/
  );
  if (profileMatch) {
    return profileMatch[1];
  }

  // Fallback: just strip trailing slash
  return cleaned.replace(/\/$/, '');
}

/**
 * Validates LinkedIn profile URLs.
 * Accepts:
 *   https://linkedin.com/in/<handle>
 *   https://www.linkedin.com/in/<handle>
 *   https://linkedin.com/pub/<handle>
 *   https://www.linkedin.com/pub/<handle>
 * Returns true for empty (optional field).
 */
export function isValidLinkedInUrl(value: string): boolean {
  if (!value || !value.trim()) return true;
  const cleaned = cleanLinkedInUrl(value.trim());
  const pattern = /^https?:\/\/(www\.)?linkedin\.com\/(in|pub)\/[a-zA-Z0-9\-_%]+\/?$/;
  return pattern.test(cleaned);
}

/**
 * Validates a portfolio / project link.
 * Accepts any valid http/https URL.
 * Empty string is valid (optional field).
 */
export function isValidPortfolioUrl(value: string): boolean {
  if (!value || !value.trim()) return true;
  return isValidUrl(value.trim());
}

/**
 * Ensures a URL is absolute with a scheme.
 * If the user typed "linkedin.com/..." we add https://.
 */
export function normaliseUrl(url: string): string {
  if (!url) return url;
  if (/^https?:\/\//i.test(url)) return url;
  return `https://${url}`;
}
