import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import api, { TOKEN_KEY, setUnauthorizedHandler } from "../api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [ready, setReady] = useState(false);
  const [aiEnabled, setAiEnabled] = useState(false);

  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY);
    setUser(null);
  }, []);

  useEffect(() => {
    // Whether the server has AI features configured (hides AI buttons otherwise).
    api
      .get("/ai/status")
      .then((res) => setAiEnabled(Boolean(res.data.enabled)))
      .catch(() => setAiEnabled(false));
  }, []);

  useEffect(() => {
    setUnauthorizedHandler(logout);
    if (!localStorage.getItem(TOKEN_KEY)) {
      setReady(true);
      return;
    }
    api
      .get("/auth/me")
      .then((res) => setUser(res.data.user))
      .catch(() => logout())
      .finally(() => setReady(true));
  }, [logout]);

  const handleAuth = (res) => {
    localStorage.setItem(TOKEN_KEY, res.data.token);
    setUser(res.data.user);
    return res.data.user;
  };

  const login = useCallback((email, password) => api.post("/auth/login", { email, password }).then(handleAuth), []);
  const register = useCallback(
    (name, email, password) => api.post("/auth/register", { name, email, password }).then(handleAuth),
    []
  );
  const updateProfile = useCallback(
    (fields) =>
      api.put("/auth/me", fields).then((res) => {
        setUser(res.data.user);
        return res.data.user;
      }),
    []
  );

  const value = useMemo(
    () => ({ user, ready, aiEnabled, login, register, logout, updateProfile }),
    [user, ready, aiEnabled, login, register, logout, updateProfile]
  );
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
