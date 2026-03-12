const TOKEN_KEYS = ['authToken', 'token', 'accessToken', 'jwt', 'jwtToken'];

export function getAuthToken() {
  if (typeof window === 'undefined') {
    return '';
  }

  for (const key of TOKEN_KEYS) {
    const value = window.localStorage.getItem(key);
    if (value && value.trim()) {
      return value.trim();
    }
  }

  const envToken = import.meta.env.VITE_AUTH_TOKEN;
  return typeof envToken === 'string' ? envToken.trim() : '';
}
