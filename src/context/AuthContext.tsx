import { createContext, useContext, useMemo, useState, type ReactNode } from 'react';

export type User = { name: string; email: string };
type AuthValue = {
  user: User | null;
  register: (name: string, email: string, password: string) => Promise<void>;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
};
const AuthContext = createContext<AuthValue | undefined>(undefined);
const USERS_KEY = 'nyayaai-users';
const SESSION_KEY = 'nyayaai-session';

function readUsers(): Array<User & { password: string }> {
  try { return JSON.parse(localStorage.getItem(USERS_KEY) || '[]'); } catch { return []; }
}
export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(() => {
    try { return JSON.parse(localStorage.getItem(SESSION_KEY) || 'null'); } catch { return null; }
  });
  const register = async (name: string, email: string, password: string) => {
    const users = readUsers();
    const normalized = email.trim().toLowerCase();
    if (!name.trim() || !normalized || password.length < 6) throw new Error('Enter a name, a valid email and a password of at least 6 characters.');
    if (users.some(u => u.email === normalized)) throw new Error('An account with this email already exists. Please login.');
    users.push({ name: name.trim(), email: normalized, password });
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
    // Registration creates the account; the user then signs in on the Login page.
  };
  const login = async (email: string, password: string) => {
    const normalized = email.trim().toLowerCase();
    const found = readUsers().find(u => u.email === normalized && u.password === password);
    if (!found) throw new Error('Invalid email or password.');
    const next = { name: found.name, email: found.email };
    localStorage.setItem(SESSION_KEY, JSON.stringify(next));
    setUser(next);
  };
  const logout = () => {
    localStorage.removeItem(SESSION_KEY);
    localStorage.removeItem('nyayaai-language');
    setUser(null);
  };
  const value = useMemo(() => ({ user, register, login, logout }), [user]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
export function useAuth() {
  const value = useContext(AuthContext);
  if (!value) throw new Error('useAuth must be used within AuthProvider');
  return value;
}
