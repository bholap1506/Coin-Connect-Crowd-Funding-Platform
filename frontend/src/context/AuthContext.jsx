import { createContext, useCallback, useEffect, useMemo, useState } from "react";
import * as authService from "../services/authService";
import { clearToken, getToken, isTokenExpired, setToken } from "../utils/tokenUtils";

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(Boolean(getToken()));

  const logout = useCallback(() => {
    clearToken();
    setUser(null);
  }, []);

  useEffect(() => {
    const token = getToken();
    if (!token || isTokenExpired(token)) {
      clearToken();
      setLoading(false);
      return;
    }
    authService
      .getMe()
      .then((res) => setUser(res.data))
      .catch(() => clearToken())
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    window.addEventListener("auth:expired", logout);
    return () => window.removeEventListener("auth:expired", logout);
  }, [logout]);

  const value = useMemo(
    () => ({
      user,
      loading,
      isAuthenticated: Boolean(user),
      hasRole: (role) => Boolean(user?.roles?.includes(role)),
      login: async (email, password) => {
        const { data } = await authService.login(email, password);
        setToken(data.token);
        setUser(data.user);
        return data.user;
      },
      register: async (form) => {
        const { data } = await authService.register(form);
        setToken(data.token);
        setUser(data.user);
        return data.user;
      },
      logout,
    }),
    [user, loading, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
