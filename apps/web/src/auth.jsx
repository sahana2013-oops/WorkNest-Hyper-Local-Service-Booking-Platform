import { createContext, useContext, useState } from 'react';
const Ctx = createContext(null);
export const useAuth = () => useContext(Ctx);
export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => { try { return JSON.parse(localStorage.getItem('wn_user')); } catch { return null; } });
  const login = ({ token, user }) => { localStorage.setItem('wn_token', token); localStorage.setItem('wn_user', JSON.stringify(user)); setUser(user); };
  const logout = () => { localStorage.removeItem('wn_token'); localStorage.removeItem('wn_user'); setUser(null); };
  return <Ctx.Provider value={{ user, login, logout }}>{children}</Ctx.Provider>;
}
