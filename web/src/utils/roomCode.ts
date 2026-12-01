const PATH_ROOM_CODE_RE = /\/(?:join|lobby|room|invite|game)\/([A-Za-z]{6})(?:[/?#]|$)/i;
const QUERY_ROOM_CODE_RE = /(?:^|[?&])(?:join|room|code)=([A-Za-z]{6})(?:[&#]|$)/i;

/**
 * Extracts and normalizes a 6-letter uppercase room code from either
 * raw user input or a pasted invite URL (path or query-param format).
 */
export function extractRoomCodeInput(raw: string): string {
  const value = (raw || '').trim();
  const queryMatch = value.match(QUERY_ROOM_CODE_RE);
  if (queryMatch && queryMatch[1]) {
    return queryMatch[1].toUpperCase();
  }
  const pathMatch = value.match(PATH_ROOM_CODE_RE);
  if (pathMatch && pathMatch[1]) {
    return pathMatch[1].toUpperCase();
  }
  return value.toUpperCase().replace(/[^A-Z]/g, '').slice(0, 6);
}

/**
 * Extracts a valid 6-letter room code from a router pathname and search string.
 */
export function extractRoomCodeFromLocation(pathname: string, search: string): string {
  try {
    const params = new URLSearchParams(search || '');
    const candidate = params.get('join') || params.get('room') || params.get('code') || '';
    const cleanedQuery = candidate.trim().toUpperCase();
    if (/^[A-Z]{6}$/.test(cleanedQuery)) {
      return cleanedQuery;
    }

    const redirectParam = params.get('redirect');
    if (redirectParam) {
      const fromRedirect = extractRoomCodeInput(decodeURIComponent(redirectParam));
      if (/^[A-Z]{6}$/.test(fromRedirect)) {
        return fromRedirect;
      }
    }
  } catch {
    // ignore malformed URLSearchParams
  }

  const pathMatch = (pathname || '').match(/^\/(?:join|lobby|room|invite|game)\/([A-Za-z]{6})(?:\/|$)/i);
  if (pathMatch && pathMatch[1]) {
    return pathMatch[1].toUpperCase();
  }

  return '';
}
