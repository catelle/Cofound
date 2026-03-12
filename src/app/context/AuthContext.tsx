import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import type { BackendUser } from '../types/currentUser';
import { API_BASE_URL, AUTH_TOKEN_STORAGE_KEY, parseErrorMessage } from '../lib/api';

type AuthActionResult = {
  ok: boolean;
  message?: string;
};

type AuthContextValue = {
  token: string;
  user: BackendUser | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<AuthActionResult>;
  register: (name: string, email: string, password: string) => Promise<AuthActionResult>;
  logout: () => void;
  refreshUser: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

function clearKnownTokens() {
  if (typeof window === 'undefined') {
    return;
  }

  ['authToken', 'token', 'accessToken', 'jwt', 'jwtToken'].forEach((key) =>
    window.localStorage.removeItem(key),
  );
}

function getStoredToken() {
  if (typeof window === 'undefined') {
    return '';
  }

  return window.localStorage.getItem(AUTH_TOKEN_STORAGE_KEY) || '';
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string>(() => getStoredToken());
  const [user, setUser] = useState<BackendUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const saveToken = (nextToken: string) => {
    if (typeof window !== 'undefined') {
      clearKnownTokens();
      window.localStorage.setItem(AUTH_TOKEN_STORAGE_KEY, nextToken);
    }

    setToken(nextToken);
  };

  const logout = () => {
    clearKnownTokens();
    setToken('');
    setUser(null);
  };

  const refreshUser = async () => {
    const activeToken = token || getStoredToken();

    if (!activeToken) {
      setUser(null);
      return;
    }

    const response = await fetch(`${API_BASE_URL}/api/users/me`, {
      headers: {
        Authorization: `Bearer ${activeToken}`,
      },
    });

    if (!response.ok) {
      logout();
      return;
    }

    const payload = await response.json();
    setUser((payload?.user as BackendUser) || null);
  };

  useEffect(() => {
    let cancelled = false;

    const bootstrap = async () => {
      const existingToken = getStoredToken();

      if (!existingToken) {
        if (!cancelled) {
          setIsLoading(false);
        }
        return;
      }

      setToken(existingToken);

      try {
        const response = await fetch(`${API_BASE_URL}/api/users/me`, {
          headers: {
            Authorization: `Bearer ${existingToken}`,
          },
        });

        if (!response.ok) {
          logout();
          return;
        }

        const payload = await response.json();

        if (!cancelled) {
          setUser((payload?.user as BackendUser) || null);
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    };

    bootstrap().catch(() => {
      if (!cancelled) {
        setIsLoading(false);
      }
    });

    return () => {
      cancelled = true;
    };
  }, []);

  const login = async (email: string, password: string): Promise<AuthActionResult> => {
    const response = await fetch(`${API_BASE_URL}/api/auth/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        email,
        password,
      }),
    });

    const payload = await response.json().catch(() => null);

    if (!response.ok) {
      return {
        ok: false,
        message: parseErrorMessage(payload, 'Login failed. Please verify your credentials.'),
      };
    }

    const nextToken = typeof payload?.token === 'string' ? payload.token : '';

    if (!nextToken) {
      return {
        ok: false,
        message: 'Authentication token missing in server response.',
      };
    }

    saveToken(nextToken);
    setUser((payload?.user as BackendUser) || null);

    return { ok: true };
  };

  const register = async (
    name: string,
    email: string,
    password: string,
  ): Promise<AuthActionResult> => {
    const response = await fetch(`${API_BASE_URL}/api/auth/register`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        name,
        email,
        password,
      }),
    });

    const payload = await response.json().catch(() => null);

    if (!response.ok) {
      return {
        ok: false,
        message: parseErrorMessage(payload, 'Registration failed. Please check your inputs.'),
      };
    }

    const nextToken = typeof payload?.token === 'string' ? payload.token : '';

    if (!nextToken) {
      return {
        ok: false,
        message: 'Authentication token missing in server response.',
      };
    }

    saveToken(nextToken);
    setUser((payload?.user as BackendUser) || null);

    return { ok: true };
  };

  const value = useMemo<AuthContextValue>(
    () => ({
      token,
      user,
      isLoading,
      isAuthenticated: Boolean(token),
      login,
      register,
      logout,
      refreshUser,
    }),
    [token, user, isLoading],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error('useAuth must be used within AuthProvider.');
  }

  return context;
}
