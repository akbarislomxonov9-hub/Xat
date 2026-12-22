import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import {
  loginUserRequest,
  logoutUserRequest,
  registerUserRequest,
  updateUserProfileRequest,
  type AuthUser,
} from './api';

interface AuthContextValue {
  user: AuthUser | null;
  authToken: string | null;
  login: (email: string, password: string) => Promise<AuthUser>;
  register: (name: string, email: string, password: string) => Promise<AuthUser>;
  logout: () => Promise<void>;
  updateName: (name: string) => Promise<AuthUser>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  // Held strictly in React memory (never persisted in localStorage/sessionStorage).
  const [user, setUser] = useState<AuthUser | null>(null);
  const [authToken, setAuthToken] = useState<string | null>(null);

  const login = useCallback(async (email: string, password: string) => {
    const res = await loginUserRequest({ email, password });
    setAuthToken(res.token);
    setUser(res.user);
    return res.user;
  }, []);

  const register = useCallback(async (name: string, email: string, password: string) => {
    const res = await registerUserRequest({ name, email, password });
    setAuthToken(res.token);
    setUser(res.user);
    return res.user;
  }, []);

  const logout = useCallback(async () => {
    if (authToken) {
      try {
        await logoutUserRequest(authToken);
      } catch {
        // Non-blocking logout
      }
    }
    setAuthToken(null);
    setUser(null);
  }, [authToken]);

  const updateName = useCallback(
    async (name: string) => {
      if (!authToken) throw new Error('Iltimos, hisobingizga kiring.');
      const nextUser = await updateUserProfileRequest(authToken, name);
      setUser(nextUser);
      return nextUser;
    },
    [authToken]
  );

  const value = useMemo<AuthContextValue>(
    () => ({ user, authToken, login, register, logout, updateName }),
    [user, authToken, login, register, logout, updateName]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    return {
      user: null,
      authToken: null,
      login: async () => {
        throw new Error('Auth provider topilmadi.');
      },
      register: async () => {
        throw new Error('Auth provider topilmadi.');
      },
      logout: async () => {},
      updateName: async () => {
        throw new Error('Auth provider topilmadi.');
      },
    };
  }
  return ctx;
}
