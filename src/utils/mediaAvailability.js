const mediaAvailabilityCache = new Map();

/**
 * Checks build-time optional media manifest first (avoiding unnecessary 404 HEAD requests on Vercel),
 * then falls back to a lightweight HEAD check if dynamically served.
 */
export async function checkMediaAvailable(url, expectedPrefix) {
  if (!url) return false;
  if (
    typeof __AVAILABLE_OPTIONAL_MEDIA__ !== 'undefined' &&
    Array.isArray(__AVAILABLE_OPTIONAL_MEDIA__) &&
    (url.startsWith('/audio/') || url.startsWith('/videos/')) &&
    !__AVAILABLE_OPTIONAL_MEDIA__.includes(url)
  ) {
    return false;
  }
  if (typeof fetch !== 'function') return false;
  if (mediaAvailabilityCache.has(url)) {
    return mediaAvailabilityCache.get(url);
  }
  try {
    const res = await fetch(url, { method: 'HEAD' });
    const type = res.headers.get('content-type') || '';
    const available = res.ok && (!expectedPrefix || type.startsWith(expectedPrefix));
    mediaAvailabilityCache.set(url, available);
    return available;
  } catch {
    mediaAvailabilityCache.set(url, false);
    return false;
  }
}

