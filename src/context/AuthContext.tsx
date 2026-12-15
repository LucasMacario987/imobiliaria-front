import { createContext, useContext, useState, useEffect, type ReactNode } from 'react';
import axios from 'axios';
import {
  AUTH_STORAGE_KEY,
  PREFIX_STORAGE_KEY,
  buildBasicToken,
} from '../services/api';

interface AuthState {
  username: string;
  token: string;
}

interface AuthContextType {
  user: string | null;
  isAuthenticated: boolean;
  loading: boolean;
  login: (username: string, password: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [auth, setAuth] = useState<AuthState | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const stored = localStorage.getItem(AUTH_STORAGE_KEY);
    if (stored) {
      try {
        const parsed = JSON.parse(stored) as AuthState;
        if (parsed.username && parsed.token) {
          setAuth(parsed);
        }
      } catch {
        localStorage.removeItem(AUTH_STORAGE_KEY);
      }
    }
    setLoading(false);
  }, []);

  async function login(username: string, password: string) {
    const token = buildBasicToken(username.trim(), password);
    const headers = { Authorization: `Basic ${token}` };

    try {
      await axios.get('http://localhost:8080/clientes', { headers });
      localStorage.setItem(PREFIX_STORAGE_KEY, '');
    } catch (err) {
      if (axios.isAxiosError(err) && err.response?.status === 404) {
        await axios.get('http://localhost:8080/api/clientes', { headers });
        localStorage.setItem(PREFIX_STORAGE_KEY, '/api');
      } else {
        throw err;
      }
    }

    const nextAuth: AuthState = { username: username.trim(), token };
    localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(nextAuth));
    setAuth(nextAuth);
  }

  function logout() {
    localStorage.removeItem(AUTH_STORAGE_KEY);
    setAuth(null);
  }

  return (
    <AuthContext.Provider
      value={{
        user: auth?.username ?? null,
        isAuthenticated: Boolean(auth?.token),
        loading,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth deve ser usado dentro de um AuthProvider');
  }
  return context;
}