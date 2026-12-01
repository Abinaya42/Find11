const INVITE_URL_CODE_RE = /\/(?:join|lobby)\/([A-Za-z]{6})/i;

/**
 * Extracts and normalizes a 6-letter uppercase room code from either
 * raw user input or a pasted invite URL (e.g. https://find11-2.onrender.com/join/QWERTY).
 */
export function extractRoomCodeInput(raw: string): string {
  const value = (raw || '').trim();
  const urlMatch = value.match(INVITE_URL_CODE_RE);
  if (urlMatch && urlMatch[1]) {
    return urlMatch[1].toUpperCase();
  }
  return value.toUpperCase().replace(/[^A-Z]/g, '').slice(0, 6);
}
