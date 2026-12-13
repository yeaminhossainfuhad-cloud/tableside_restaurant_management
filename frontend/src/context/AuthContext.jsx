import { createContext, useCallback, useContext, useEffect, useState } from "react";
import api from "../api";

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(!!localStorage.getItem("token"));

  useEffect(() => {
    if (!localStorage.getItem("token")) return;
    api.get("/me/").then((r) => setUser(r.data)).catch(() => {}).finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    const expired = () => setUser(null);
    window.addEventListener("auth:expired", expired);
    return () => window.removeEventListener("auth:expired", expired);
  }, []);

  const authenticate = async (path, payload) => {
    const { data } = await api.post(path, payload);
    localStorage.setItem("token", data.token);
    setUser(data.user);
    return data.user;
  };

  const login = (payload) => authenticate("/login/", payload);
  const register = (payload) => authenticate("/register/", payload);

  const logout = useCallback(async () => {
    try { await api.post("/logout/"); } catch { /* token may already be invalid */ }
    localStorage.removeItem("token");
    setUser(null);
  }, []);

  const isStaffRole = !!user && ["admin", "staff"].includes(user.role);

  return (
    <AuthContext.Provider value={{ user, setUser, loading, login, register, logout, isStaffRole }}>
      {children}
    </AuthContext.Provider>
  );
}
