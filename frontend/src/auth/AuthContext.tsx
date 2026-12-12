import { createContext, ReactNode, useContext, useMemo, useState } from 'react';
import { Api, createApi, Session } from '../api/client';

const STORAGE_KEY = 'session';

interface Auth {
  session: Session | null;
  api: Api;
  signIn: (session: Session) => void;
  signOut: () => void;
}

const AuthContext = createContext<Auth | null>(null);

function storedSession(): Session | null {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null');
  } catch {
    return null;
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState(storedSession);

  const value = useMemo<Auth>(() => {
    const signIn = (next: Session) => {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      setSession(next);
    };
    const signOut = () => {
      localStorage.removeItem(STORAGE_KEY);
      setSession(null);
    };
    return { session, signIn, signOut, api: createApi({ token: session?.token, onUnauthorized: signOut }) };
  }, [session]);

  return <AuthContext value={value}>{children}</AuthContext>;
}

export function useAuth() {
  const auth = useContext(AuthContext);
  if (!auth) throw new Error('useAuth must be used inside AuthProvider');
  return auth;
}
