export const API_BASE_URL =
  (typeof import.meta !== 'undefined' && import.meta.env?.VITE_API_BASE_URL) ||
  'http://localhost:5000';

export const AUTH_TOKEN_STORAGE_KEY = 'authToken';

export function parseErrorMessage(payload: unknown, fallback: string) {
  if (
    payload &&
    typeof payload === 'object' &&
    'details' in payload &&
    Array.isArray((payload as { details?: unknown }).details)
  ) {
    const firstDetail = (payload as { details: Array<{ message?: unknown }> }).details[0];
    if (firstDetail && typeof firstDetail.message === 'string' && firstDetail.message.trim()) {
      return firstDetail.message;
    }
  }

  if (
    payload &&
    typeof payload === 'object' &&
    'message' in payload &&
    typeof (payload as { message?: unknown }).message === 'string'
  ) {
    return (payload as { message: string }).message;
  }

  return fallback;
}
